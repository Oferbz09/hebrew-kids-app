/**
 * Content QA: prints the detected nikud of every word/story and flags
 * suspicious spellings (letters with no vowel, ש without dot, missing dagesh…).
 * Run: npm run check-content
 */
import { WORDS } from '../src/data/words';
import { STORIES } from '../src/data/stories';
import { LETTERS } from '../src/data/letters';
import { PHRASES } from '../src/data/phrases';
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
  console.log(`${s.cover} ${s.title} (L${s.level}) [${fmt(textVowels(all))}]`);
  for (const t of all.split(/\s+/)) checkWord(t, `story ${s.id}`);
}

console.log(`\n=== Letters (${LETTERS.length}) / phrases ===`);
for (const l of LETTERS) {
  checkWord(l.name.split(' ')[0], `letter ${l.id}`);
  checkWord(l.example.word, `letter ${l.id}`);
  if (!stripNikud(l.example.word).includes(l.id) && !l.isFinal) warn(`letter ${l.id}`, `example ${l.example.word} doesn't contain the letter`);
  if (l.isFinal && !stripNikud(l.example.word).endsWith(l.id)) warn(`letter ${l.id}`, `example ${l.example.word} doesn't end with final letter`);
}
for (const list of Object.values(PHRASES)) for (const p of list) for (const t of p.split(/\s+/)) checkWord(t, 'phrase');

void isHebLetter;
console.log(`\n${warnings} warning(s).`);
