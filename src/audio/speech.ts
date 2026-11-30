import { RECORDINGS } from './recordings';

/**
 * Audio layer: recorded file → Web Speech API (he-IL) → silent fallback.
 * All functions are safe to call even when speech is unavailable.
 */

let manifest: Record<string, string> = {};
let manifestLoaded = false;
export async function loadAudioManifest() {
  if (manifestLoaded) return;
  manifestLoaded = true;
  if (__SINGLE_FILE__ || location.protocol === 'file:') return; // no fetch on file:// – use RECORDINGS instead
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}audio/manifest.json`, { cache: 'no-cache' });
    if (res.ok) manifest = await res.json();
  } catch {
    /* offline / missing – fine */
  }
}

const norm = (t: string) => t.trim().replace(/[.,!?:]+$/g, '');

function recordingFor(text: string): string | null {
  const k = norm(text);
  if (RECORDINGS[k]) return RECORDINGS[k];
  if (RECORDINGS[text]) return RECORDINGS[text];
  const f = manifest[k] ?? manifest[text];
  return f ? `${import.meta.env.BASE_URL}audio/${f}` : null;
}

const synth: SpeechSynthesis | null =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

let hebrewVoice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  if (!synth) return;
  const voices = synth.getVoices();
  hebrewVoice =
    voices.find((v) => v.lang === 'he-IL' && /google/i.test(v.name)) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith('he')) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith('iw')) ||
    null;
}
if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

export function speechStatus() {
  pickVoice();
  return {
    supported: !!synth,
    hebrewVoice: hebrewVoice ? `${hebrewVoice.name} (${hebrewVoice.lang})` : null,
    voices: synth ? synth.getVoices().filter((v) => /^(he|iw)/i.test(v.lang)).map((v) => v.name) : [],
  };
}

let rate = 0.85;
let enabled = true;
export function configureSpeech(opts: { rate?: number; enabled?: boolean }) {
  if (opts.rate !== undefined) rate = opts.rate;
  if (opts.enabled !== undefined) enabled = opts.enabled;
}

let currentAudio: HTMLAudioElement | null = null;
export function stopSpeaking() {
  synth?.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

/** Estimated duration used when nothing can actually be spoken. */
const estimate = (text: string) => 400 + [...text].filter((c) => /[\u05D0-\u05EA]/.test(c)).length * 110;

/**
 * Speak a text. Resolves when finished (or after an estimate when silent).
 * `speechText` lets you pass a TTS-friendly spelling while the recording key stays `text`.
 */
export function speak(text: string, opts: { speechText?: string; interrupt?: boolean } = {}): Promise<void> {
  if (opts.interrupt !== false) stopSpeaking();
  if (!enabled) return wait(estimate(text) / 2);
  const rec = recordingFor(text);
  if (rec) {
    return new Promise((resolve) => {
      const a = new Audio(rec);
      currentAudio = a;
      a.onended = () => resolve();
      a.onerror = () => resolve(ttsSpeak(opts.speechText ?? text));
      a.play().catch(() => resolve(ttsSpeak(opts.speechText ?? text)));
    });
  }
  return ttsSpeak(opts.speechText ?? text);
}

function ttsSpeak(text: string): Promise<void> {
  if (!synth) return wait(estimate(text));
  pickVoice();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'he-IL';
    if (hebrewVoice) u.voice = hebrewVoice;
    u.rate = rate;
    u.pitch = 1.1;
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    const t0 = Date.now();
    u.onend = () => {
      // engines without a Hebrew voice may "finish" instantly – keep the pacing natural
      const left = estimate(text) * 0.6 - (Date.now() - t0);
      if (left > 0) setTimeout(finish, left);
      else finish();
    };
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') finish();
      else setTimeout(finish, Math.max(0, estimate(text) - (Date.now() - t0)));
    };
    // safety net – some engines never fire onend
    setTimeout(finish, estimate(text) * 2.5 + 1500);
    synth.speak(u);
  });
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
