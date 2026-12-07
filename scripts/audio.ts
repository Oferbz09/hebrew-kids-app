/**
 * Natural-voice pipeline (ElevenLabs, generated in batches, cached – never regenerated).
 *
 *   npx tsx scripts/audio.ts plan [maxChars]     → audio-src/batches.json (only items not recorded yet)
 *   npx tsx scripts/audio.ts ingest <batchId> <status.json>
 *        status.json = creative_get_flow_run_status result of the batch's transcription (forced alignment);
 *        it contains the source mp3 url and per-word times. The batch audio is cut into one mp3 per item.
 *   npx tsx scripts/audio.ts manifest            → src/audio/manifest.gen.ts
 *
 * Batch prompt = items on separate lines; the alignment's word list maps 1:1 to prompt tokens.
 */
import fs from 'node:fs';
import { RETIRED_AUDIO_KEYS } from '../src/audio/retired';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { audioItems } from './audio-items';
import { audioKey } from '../src/lib/audioKey';

export const VOICE = { id: 's0T0DT6EAPeX57MQpn3I', name: 'Danit - Natural Israeli Hebrew', model: 'eleven_v3' };
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public/audio');
const CACHE = path.join(ROOT, 'audio-src/cache.json');
const BATCHES = path.join(ROOT, 'audio-src/batches.json');
/** v3 reads a newline-separated list at a calm, child-friendly pace with natural pauses */
const SEP = '\n\n';

interface CacheEntry { file: string; speech: string; voice: string; model: string; dur: number; words?: number[] }
type Cache = Record<string, CacheEntry>; // by audioKey(speech)
const loadCache = (): Cache => (fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {});
const saveCache = (c: Cache) => fs.writeFileSync(CACHE, JSON.stringify(Object.fromEntries(Object.entries(c).sort()), null, 1) + '\n');
const fileFor = (speech: string) => crypto.createHash('sha1').update(`${VOICE.id}|${speech}`).digest('hex').slice(0, 12) + '.mp3';
/** what is actually sent: end every item with punctuation so each gets a natural, final intonation */
const said = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : s.trim() + '.');

function plan(maxChars = 2200) {
  const cache = loadCache();
  const todo = audioItems().filter((i) => !cache[audioKey(i.speech)]);
  // group by kind so a batch has a consistent reading style
  const order = ['letter', 'vowel', 'syllable', 'word', 'phrase', 'sentence', 'page'];
  todo.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  const batches: { id: string; kind: string; items: string[]; prompt: string }[] = [];
  let cur: string[] = [];
  let len = 0;
  let kind = '';
  const flush = () => {
    if (!cur.length) return;
    batches.push({ id: `b${String(batches.length + 1).padStart(2, '0')}`, kind, items: cur, prompt: cur.map(said).join(SEP) });
    cur = [];
    len = 0;
  };
  for (const it of todo) {
    const grp = it.kind === 'page' || it.kind === 'sentence' ? 'story' : it.kind === 'phrase' ? 'phrase' : 'short';
    if (cur.length && (grp !== kind || len + it.speech.length > maxChars || cur.length >= (grp === "short" ? 40 : 45))) flush();
    kind = grp;
    cur.push(it.speech);
    len += it.speech.length + 2;
  }
  flush();
  fs.writeFileSync(BATCHES, JSON.stringify(batches, null, 1));
  const chars = batches.reduce((a, b) => a + b.prompt.length, 0);
  console.log(`${todo.length} items to record in ${batches.length} batches (~${chars} chars).`);
  for (const b of batches) console.log(`  ${b.id} ${b.kind.padEnd(6)} ${b.items.length} items, ${b.prompt.length} chars`);
}

interface Word { text: string; start: number; end: number; type?: string }

function ingest(batchId: string, statusPath: string) {
  const batch = (JSON.parse(fs.readFileSync(BATCHES, 'utf8')) as { id: string; items: string[]; prompt: string }[]).find((b) => b.id === batchId);
  if (!batch) throw new Error(`no batch ${batchId}`);
  const raw = fs.readFileSync(statusPath, 'utf8');
  const status = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  // either the transcription/alignment status (has word times) or the plain generation status (just the mp3)
  const tr = status.transcripts?.[0];
  const gen = status.generations?.find((g: { modality?: string; content_url?: string }) => g.modality === 'audio' && g.content_url);
  const url: string = tr?.source?.url ?? gen?.content_url;
  if (!url) throw new Error('no audio url in status file (not finished yet?)');
  const tokens = batch.prompt.split(/\s+/);
  const words: Word[] | null = tr ? tr.words.filter((w: Word) => (w.type ?? 'word') === 'word') : null;
  if (words && words.length !== tokens.length) throw new Error(`alignment has ${words.length} words, prompt has ${tokens.length}`);
  const tmp = path.join(ROOT, 'audio-src/tmp');
  fs.mkdirSync(tmp, { recursive: true });
  const src = path.join(tmp, `${batchId}.mp3`);
  if (!fs.existsSync(src)) execFileSync('curl', ['-sSf', '-o', src, url]);
  const total = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).toString());
  // aligned words per item (the alignment is only roughly timed, but maps words → items exactly)
  const spans: (Word[] | null)[] = [];
  let k = 0;
  for (const item of batch.items) {
    const n = said(item).split(/\s+/).length;
    spans.push(words ? words.slice(k, k + n) : null);
    for (let j = 0; j < n && words; j++) {
      if (words[k + j].text.replace(/[^\u05D0-\u05EA]/g, '') !== tokens[k + j].replace(/[^\u05D0-\u05EA]/g, '')) throw new Error(`token mismatch at ${k + j}: ${words[k + j].text} vs ${tokens[k + j]}`);
    }
    k += n;
  }
  // real speech regions from the audio itself; the N-1 longest pauses are the item boundaries
  const N = batch.items.length;
  let regions: [number, number][] = [];
  search: for (const noise of [-42, -36, -32]) {
    for (const d of [0.3, 0.22, 0.15]) {
      regions = speechRegions(src, total, d, noise);
      if (regions.length >= N) break search;
    }
  }
  if (regions.length < N) throw new Error(`only ${regions.length} speech regions for ${N} items – regenerate this batch`);
  const gaps = regions.slice(1).map((r, i) => ({ i, len: r[0] - regions[i][1] }));
  const cuts = new Set(gaps.sort((a, b) => b.len - a.len).slice(0, N - 1).map((g) => g.i));
  const groups: [number, number][] = [];
  let gs = regions[0][0];
  regions.forEach((r, i) => {
    if (cuts.has(i) || i === regions.length - 1) {
      groups.push([gs, r[1]]);
      if (i + 1 < regions.length) gs = regions[i + 1][0];
    }
  });
  const cache = loadCache();
  fs.mkdirSync(OUT, { recursive: true });
  const rates: number[] = [];
  groups.forEach(([gStart, gEnd], i) => {
    const speech = batch.items[i];
    const prevEnd = i > 0 ? groups[i - 1][1] : 0;
    const nextStart = i < N - 1 ? groups[i + 1][0] : total;
    const start = Math.max((prevEnd + gStart) / 2, gStart - 0.12, 0);
    const end = Math.min((gEnd + nextStart) / 2, gEnd + 0.22, total);
    const file = fileFor(speech);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', start.toFixed(3), '-to', end.toFixed(3), '-i', src,
      '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse', '-ac', '1', '-ar', '24000', '-b:a', '40k', path.join(OUT, file)]);
    const entry: CacheEntry = { file, speech, voice: VOICE.id, model: VOICE.model, dur: +(end - start).toFixed(3) };
    const ws = spans[i];
    const nWords = said(speech).split(/\s+/).length;
    if (!ws && nWords > 1) entry.words = estimateWords(src, said(speech), gStart, gEnd).map((t) => +(t - start).toFixed(3));
    else if (ws && ws.length > 1) {
      // map the aligned word times linearly onto the real speech span of this item
      const a0 = ws[0].start, a1 = Math.max(ws.at(-1)!.end, a0 + 0.01);
      const map = (t: number) => +(gStart - start + ((t - a0) / (a1 - a0)) * (gEnd - gStart)).toFixed(3);
      entry.words = [...ws.map((w) => map(w.start)), map(a1)];
    }
    cache[audioKey(speech)] = entry;
    rates.push((gEnd - gStart) / Math.max(1, speech.replace(/[^\u05D0-\u05EA]/g, '').length));
  });
  // sanity: seconds per letter should be roughly uniform within a batch
  const med = [...rates].sort((a, b) => a - b)[Math.floor(rates.length / 2)];
  rates.forEach((r, i) => {
    if (r > med * 2.6 || r < med / 2.6) console.warn(`  ⚠️ ${batchId} item ${i} "${batch.items[i]}" has an unusual length (${(r / med).toFixed(2)}× median) – check by ear`);
  });
  saveCache(cache);
  console.log(`✓ ${batchId}: ${spans.length} clips (batch ${total.toFixed(1)}s)`);
}

/**
 * Word start times (+ end) inside one item without an aligner: the item's real speech segments
 * (pauses removed) are shared between the words by their letter count.
 */
function estimateWords(src: string, text: string, from: number, to: number): number[] {
  const log = execFileSync('sh', ['-c', `ffmpeg -hide_banner -ss ${from} -to ${to} -i "${src}" -af silencedetect=noise=-40dB:d=0.12 -f null - 2>&1`]).toString();
  const sil = [...log.matchAll(/silence_(start|end): ([\d.]+)/g)].map((m) => [m[1], +m[2]] as const);
  const segs: [number, number][] = [];
  let cur = 0;
  let inSpeech = true;
  for (const [kind, t] of sil) {
    if (kind === 'start' && inSpeech) { if (t - cur > 0.03) segs.push([cur, t]); inSpeech = false; }
    else if (kind === 'end') { cur = t; inSpeech = true; }
  }
  if (inSpeech && to - from - cur > 0.03) segs.push([cur, to - from]);
  if (!segs.length) segs.push([0, to - from]);
  const speechLen = segs.reduce((a, [x, y]) => a + y - x, 0);
  const at = (d: number) => { // speech-time → clip time
    for (const [x, y] of segs) { if (d <= y - x) return from + x + d; d -= y - x; }
    return to;
  };
  const w = text.split(/\s+/).map((x) => x.replace(/[^\u05D0-\u05EA]/g, '').length + 0.6);
  const sum = w.reduce((a, b) => a + b, 0);
  const out: number[] = [];
  let acc = 0;
  for (const x of w) { out.push(at((acc / sum) * speechLen + (acc ? 0.001 : 0))); acc += x; }
  out.push(at(speechLen));
  return out;
}

function speechRegions(file: string, total: number, minSilence: number, noise = -42): [number, number][] {
  const log = execFileSync('sh', ['-c', `ffmpeg -hide_banner -i "${file}" -af silencedetect=noise=${noise}dB:d=${minSilence} -f null - 2>&1`]).toString();
  const sil = [...log.matchAll(/silence_(start|end): ([\d.]+)/g)].map((m) => [m[1], +m[2]] as const);
  const regions: [number, number][] = [];
  let cur = 0;
  let inSpeech = true;
  for (const [kind, t] of sil) {
    if (kind === 'start' && inSpeech) {
      if (t - cur > 0.05) regions.push([cur, t]);
      inSpeech = false;
    } else if (kind === 'end') {
      cur = t;
      inSpeech = true;
    }
  }
  if (inSpeech && total - cur > 0.05) regions.push([cur, total]);
  return regions;
}

function manifest() {
  const cache = loadCache();
  const files: Record<string, string> = {};
  const words: Record<string, number[]> = {};
  let missing = 0;
  for (const it of audioItems()) {
    const e = cache[audioKey(it.speech)];
    if (!e) { missing++; continue; }
    if (RETIRED_AUDIO_KEYS.has(audioKey(it.speech))) continue; // retired (e.g. old mascot name) → Web Speech fallback
    for (const k of it.keys) {
      files[k] = e.file;
      if (it.timings && e.words) words[k] = e.words;
    }
  }
  const sorted = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(path.join(ROOT, 'src/audio/manifest.gen.ts'),
    `// generated by scripts/audio.ts – do not edit (voice: ${VOICE.name}, ${VOICE.model})\n` +
    `/** audioKey(text) → file under public/audio/ */\nexport const AUDIO_FILES: Record<string, string> = ${JSON.stringify(sorted(files), null, 1)};\n` +
    `/** audioKey(text) → start time (s) of every word, plus the end of the last word */\nexport const AUDIO_WORDS: Record<string, number[]> = ${JSON.stringify(sorted(words))};\n`);
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(sorted(files), null, 1) + '\n');
  // remove orphaned files
  const used = new Set(Object.values(cache).map((e) => e.file));
  for (const f of fs.existsSync(OUT) ? fs.readdirSync(OUT) : []) if (f.endsWith('.mp3') && !used.has(f)) fs.unlinkSync(path.join(OUT, f));
  console.log(`manifest: ${Object.keys(files).length} keys → ${new Set(Object.values(files)).size} files; ${missing} items not recorded yet (Web Speech fallback).`);
}

/** ingest every finished generation in a (multi-session) status file, matched to its batch by prompt */
function ingestAll(statusPath: string) {
  const raw = fs.readFileSync(statusPath, 'utf8');
  const status = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  const batches = JSON.parse(fs.readFileSync(BATCHES, 'utf8')) as { id: string; prompt: string }[];
  const tmp = path.join(ROOT, 'audio-src/tmp');
  // audio-src/sessions.txt: "<batchId> <sessionId>" lines (the session id is part of the content url)
  const sessions = new Map(fs.readFileSync(path.join(ROOT, 'audio-src/sessions.txt'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/).reverse() as [string, string]));
  const done = new Set(Object.values(loadCache()).map((e) => e.speech));
  for (const g of status.generations ?? []) {
    const sid = String(g.content_url ?? '').match(/content_generation\/([^/]+)\//)?.[1];
    const b = batches.find((x) => x.id === (sid && sessions.get(sid))) ?? batches.find((x) => g.prompt && x.prompt.startsWith(String(g.prompt).trim()));
    if (b && (b as unknown as { items: string[] }).items.every((it) => done.has(it))) continue;
    if (!b) { console.warn(`  ? generation ${g.id} matches no batch`); continue; }
    if (g.status !== 'completed' || !g.content_url) { console.warn(`  … ${b.id}: ${g.status}`); continue; }
    const f = path.join(tmp, `gen-${b.id}.json`);
    fs.writeFileSync(f, JSON.stringify({ generations: [{ modality: 'audio', content_url: g.content_url }] }));
    try { ingest(b.id, f); } catch (e) { console.error(`  ✗ ${b.id}: ${(e as Error).message}`); }
  }
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'plan') plan(a ? +a : undefined);
else if (cmd === 'ingest-all') ingestAll(a);
else if (cmd === 'ingest') ingest(a, b);
else if (cmd === 'manifest') manifest();
else console.log('usage: plan | ingest <batchId> <status.json> | manifest');
