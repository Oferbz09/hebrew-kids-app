/**
 * Content QA: prints the detected nikud of every word/story and flags
 * suspicious spellings (letters with no vowel, ש without dot, missing dagesh…).
 * Run: npm run check-content
 */
import { WORDS } from '../src/data/words';
import { SERIES, STORIES } from '../src/data/stories';
import { LETTERS } from '../src/data/letters';
import { allPhraseTexts } from '../src/data/phrases';
import { units, wordVowels, textVowels, clusters, isHebLetter, stripNikud } from '../src/lib/hebrew';
import { VOWEL_BY_ID } from '../src/data/nikud';

const MATRES = new Set(['א', 'ה', 'ו', 'י']);
const BGDKPT = new Set(['ב', 'ג', 'ד', 'כ', 'פ', 'ת']);
let warnings = 0;
const warn = (where: string, msg: string) => {
  warnings++;
  console.log(`  ⚠️  ${where}: ${msg}`);
};

function checkWord(w: string, where: string) {
  const token = w.replace(/[^\u05D0-\u05EA\u0591-\u05C7]/g, '');
  if (!token) return;
  const cs = clusters(token);
  cs.forEach((c, i) => {
    if (c.base === 'ש' && !/[\u05C1\u05C2]/.test(c.marks)) warn(where, `"${token}" – ש בלי נקודה (שׁ/שׂ)`);
    const vowelCount = [...c.marks].filter((m) => /[\u05B0-\u05BB\u05C7]/.test(m) && m !== '\u05BA').length;
    if (vowelCount > 1) warn(where, `"${token}" – יותר מתנועה אחת על ${c.base}`);
    if (i === 0 && BGDKPT.has(c.base) && !c.marks.includes('\u05BC')) warn(where, `"${token}" – ${c.base} בתחילת מילה בלי דגש`);
  });
  const us = units(token);
  us.forEach((u, i) => {
    if (u.vowel) return;
    const last = i === us.length - 1;
    if (last) return;
    if (MATRES.has(u.cluster.base)) return;
    warn(where, `"${token}" – לאות ${u.cluster.base} אין ניקוד`);
  });
}

const fmt = (s: Set<string>) => [...s].map((v) => VOWEL_BY_ID[v as keyof typeof VOWEL_BY_ID].name).join(', ');

console.log(`\n=== Words (${WORDS.length}) ===`);
const seen = new Set<string>();
for (const w of WORDS) {
  if (seen.has(w.word)) warn('words', `כפילות: ${w.word}`);
  seen.add(w.word);
  checkWord(w.word, `word ${w.word}`);
  console.log(`${w.emoji}  ${w.word.padEnd(14)} ${stripNikud(w.word).padEnd(10)} [${fmt(wordVowels(w.word))}]`);
}

console.log(`\n=== Stories (${STORIES.length}) ===`);
for (const s of STORIES) {
  const all = [s.title, ...s.pages.map((p) => p.text)].join(' ');
  console.log(`${s.cover} ${s.series ? `[${s.series} ${s.chapter}] ` : ''}${s.title} (L${s.level}, ${s.pages.length}p) [${fmt(textVowels(all))}]`);
  if (s.pages.length < 6) warn(`story ${s.id}`, `only ${s.pages.length} pages (want 6–10)`);
  if (s.pages.length > 10) warn(`story ${s.id}`, `${s.pages.length} pages (want at most 10)`);
  for (const t of all.split(/\s+/)) checkWord(t, `story ${s.id}`);
}

console.log(`\n=== Letters (${LETTERS.length}) / phrases ===`);
for (const l of LETTERS) {
  checkWord(l.name.split(' ')[0], `letter ${l.id}`);
  checkWord(l.example.word, `letter ${l.id}`);
  if (!stripNikud(l.example.word).includes(l.id) && !l.isFinal) warn(`letter ${l.id}`, `example ${l.example.word} doesn't contain the letter`);
  if (l.isFinal && !stripNikud(l.example.word).endsWith(l.id)) warn(`letter ${l.id}`, `example ${l.example.word} doesn't end with final letter`);
}
for (const p of allPhraseTexts()) for (const t of p.split(/\s+/)) checkWord(t, 'phrase');

console.log(`\n=== Series (${SERIES.length}) ===`);
for (const ser of SERIES) {
  const ch = STORIES.filter((s) => s.series === ser.id).sort((a, b) => (a.chapter ?? 0) - (b.chapter ?? 0));
  const nums = ch.map((c) => c.chapter ?? 0);
  console.log(`${ser.cover} ${ser.title} — ${ch.length} chapters [${nums.join(', ')}]`);
  if (ch.length !== 3) warn(`series ${ser.id}`, `expected 3 chapters, found ${ch.length}`);
  if (nums.join() !== '1,2,3') warn(`series ${ser.id}`, `chapters not in order 1,2,3: ${nums.join(',')}`);
  for (const c of ch) {
    for (const [i, page] of c.pages.entries()) {
      const sentences = page.text.split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sentences.length < 1 || sentences.length > 2) warn(`story ${c.id} p${i + 1}`, `${sentences.length} sentences (want 1–2)`);
      const wc = page.text.split(/\s+/).filter(Boolean).length;
      if (wc > 16) warn(`story ${c.id} p${i + 1}`, `long page (${wc} words)`);
    }
  }
}

// same consonants, different nikud between the word bank and a story token
console.log('\n=== Spelling consistency (word bank vs stories) ===');
const byPlain = new Map<string, string>();
for (const w of WORDS) byPlain.set(stripNikud(w.word), w.word);
const reported = new Set<string>();
for (const s of STORIES) {
  for (const page of s.pages) {
    for (const raw of page.text.split(/\s+/)) {
      const token = raw.replace(/[^\u05D0-\u05EA\u0591-\u05C7]/g, '');
      const plain = stripNikud(token);
      const bank = byPlain.get(plain);
      if (plain.length <= 2) continue; // short homographs like פֶּה / פֹּה
      if (bank && bank !== token && !reported.has(plain)) {
        reported.add(plain);
        warn('spelling', `סיפור "${token}" מול מאגר "${bank}"`);
      }
    }
  }
}

void isHebLetter;
console.log(`\n${warnings} warning(s).`);
