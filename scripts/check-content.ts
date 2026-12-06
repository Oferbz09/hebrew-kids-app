/**
 * Content QA: prints the detected nikud of every word/story and flags
 * suspicious spellings (letters with no vowel, ש without dot, missing dagesh…).
 * Run: npm run check-content
 */
import { WORDS } from '../src/data/words';
import { STICKERS } from '../src/data/stickers';
import { SERIES, STORIES } from '../src/data/stories';
import { extraVowels, STORY_ENTRIES } from '../src/lib/content';
import { LETTERS } from '../src/data/letters';
import { allPhraseTexts } from '../src/data/phrases';
import { units, wordVowels, textVowels, clusters, isHebLetter, stripNikud } from '../src/lib/hebrew';
import { inferPageCheck, isBareQuestion, pageWords, sameWord } from '../src/lib/pageCheck';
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
  const all = [s.title, ...s.pages.map((p) => p.text), s.quiz.question, ...s.quiz.options.map((o) => o.text)].join(' ');
  console.log(`${s.cover} ${s.series ? `[${s.series} ${s.chapter}] ` : ''}${s.title} (L${s.level}, ${s.pages.length}p) [${fmt(textVowels(all))}]`);
  if (s.pages.length < 6) warn(`story ${s.id}`, `only ${s.pages.length} pages (want 6–10)`);
  if (s.pages.length > 10) warn(`story ${s.id}`, `${s.pages.length} pages (want at most 10)`);
  if (!s.quiz || s.quiz.options.filter((o) => o.correct).length !== 1) warn(`story ${s.id}`, 'need a quiz with exactly one correct option');
  if (s.quiz && isBareQuestion(s.quiz.question))
    warn(`story ${s.id}`, `chapter quiz is a bare question: "${s.quiz.question}"`);
  for (const t of all.split(/\s+/)) checkWord(t, `story ${s.id}`);
  // scene vs text: a sea story should look like the sea, an elephant should appear as an elephant, etc.
  const joined = s.pages.map((p) => p.text).join(' ');
  for (const [i, page] of s.pages.entries()) {
    const t = page.text;
    const sc = page.scene ?? s.scene;
    const act = page.actors.join(' ');
    const seaWord = t.split(/\s+/).some((raw) => {
      const plain = stripNikud(raw.replace(/[^\u05D0-\u05EA\u0591-\u05C7]/g, ''));
      return plain === 'ים' || plain === 'הים' || plain === 'לים' || plain === 'בים';
    });
    if (seaWord && !['sea', 'sky'].includes(sc))
      warn(`story ${s.id} p${i + 1}`, `mentions the sea but scene is ${sc}`);
    if (/פִּיל/.test(t) && !act.includes('🐘')) warn(`story ${s.id} p${i + 1}`, 'mentions an elephant but the scene has no elephant');
    if (/(^|\s)צָב/.test(t) && !act.includes('🐢') && !/קָרָא|אָמַר|קוֹרֵא|אֵיפֹה|חוֹשֵׁב/.test(t)) warn(`story ${s.id} p${i + 1}`, 'mentions a turtle but the scene has no turtle');
  }
  if (/(דָּנָה|מִיכַל|אִמָּא|רִינָה|תָּמָר|אֵלָה|נוֹעָה)\s+שָׂמַח(?!ָ)/.test(joined) ||
      /(דָּנָה|מִיכַל|אִמָּא|רִינָה|אֵלָה|נוֹעָה)\s+אָכַל(?!ָ)/.test(joined))
    warn(`story ${s.id}`, 'feminine character with a masculine verb (שָׂמַח/אָכַל)');
  const femNames = ['מִיכַל', 'דָּנָה', 'רִינָה', 'אִמָּא', 'פּוּפָּה', 'נִרְיָה', 'תָּמָר', 'אֵלָה', 'נוֹעָה', 'סָבְתָא', 'הַמּוֹרָה', 'יַלְדָּה', 'פִּילָה'];
  const mascVerbs = new Set(['קָם', 'רָץ', 'אָמַר', 'צָחַק', 'רָאָה', 'שָׁתָה', 'יָשַׁב', 'הָלַךְ', 'בָּא', 'נָפַל', 'נָתַן', 'לָקַח', 'שָׂמַח', 'אָכַל', 'שָׁר', 'קָרָא', 'שָׁט', 'בָּכָה', 'חָשַׁב', 'מָצָא', 'נָח', 'קָפַץ', 'שָׂמֵחַ']);
  const mascMayim = new Set(['נָפַל', 'יָרַד', 'בָּא', 'קָם', 'רָץ', 'הָלַךְ', 'אָמַר']);
  for (const [i, page] of s.pages.entries()) {
    const toks = pageWords(page.text);
    for (let k = 0; k < toks.length - 1; k++) {
      if (femNames.includes(toks[k]) && mascVerbs.has(toks[k + 1]))
        warn(`story ${s.id} p${i + 1}`, `feminine "${toks[k]}" with masculine verb "${toks[k + 1]}"`);
      if ((toks[k] === "הַמַּיִם" || toks[k] === "מַיִם") && mascMayim.has(toks[k + 1]))
        warn(`story ${s.id} p${i + 1}`, `plural "מַיִם" with singular verb "${toks[k + 1]}"`);
    }
  }

  for (const [i, page] of s.pages.entries()) {
    const chk = inferPageCheck(page, s, i);
    if (chk.kind === 'tap') {
      if (!pageWords(page.text).some((w) => sameWord(w, chk.word)))
        warn(`story ${s.id} p${i + 1}`, `tap-target "${chk.word}" is not on the page`);
    } else {
      const rights = chk.options.filter((o) => o.correct);
      if (isBareQuestion(chk.question))
        warn(`story ${s.id} p${i + 1}`, `bare/too-short question "${chk.question}"`);
      if (rights.length !== 1) warn(`story ${s.id} p${i + 1}`, 'page question needs exactly one correct option');
      if (chk.options.length < 2 || chk.options.length > 3)
        warn(`story ${s.id} p${i + 1}`, `page question has ${chk.options.length} options (want 2–3)`);
      const pageTokens = pageWords(page.text);
      const storyTokens = s.pages.flatMap((pg) => pageWords(pg.text));
      for (const o of chk.options) {
        if (!storyTokens.some((w) => sameWord(w, o.text)))
          warn(`story ${s.id} p${i + 1}`, `option "${o.text}" is not a word from the story`);
      }
      if (rights[0] && !pageTokens.some((w) => sameWord(w, rights[0].text)))
        warn(`story ${s.id} p${i + 1}`, `correct option "${rights[0].text}" is not on this page`);
    }
  }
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
  if (ch.length < 3 || ch.length > 5) warn(`series ${ser.id}`, `expected 3–5 chapters, found ${ch.length}`);
  const want = Array.from({ length: ch.length }, (_, i) => i + 1).join();
  if (nums.join() !== want) warn(`series ${ser.id}`, `chapters not in order: ${nums.join(',')}`);
  for (const c of ch) {
    for (const [i, page] of c.pages.entries()) {
      const sentences = page.text.split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sentences.length < 1 || sentences.length > 2) warn(`story ${c.id} p${i + 1}`, `${sentences.length} sentences (want 1–2)`);
      const wc = page.text.split(/\s+/).filter(Boolean).length;
      const maxw = c.level === 1 ? 10 : 22;
      if (wc > maxw) warn(`story ${c.id} p${i + 1}`, `long page (${wc} words, level ${c.level} max ${maxw})`);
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

console.log('\n=== Stickers (nikud) ===');
const STICKER_EXPECT: Record<string, string> = {
  'תמנון': 'תְּמָנוּן',
  'עפיפון': 'עֲפִיפוֹן',
  'דולפין': 'דּוֹלְפִין',
  'פרתמשה': 'פָּרַת מֹשֶׁה',
};
const stripAll = (s: string) => stripNikud(s).replace(/[\s־\-]/g, '');
for (const st of STICKERS) {
  if (!st.name.includes(' ') && !st.name.includes('־')) checkWord(st.name, `sticker ${st.emoji}`);
  const key = stripAll(st.name);
  const expect = STICKER_EXPECT[key];
  if (expect && st.name !== expect) warn('sticker', `${st.emoji} "${st.name}" should be "${expect}"`);
  const bank = WORDS.find((w) => stripAll(w.word) === key);
  if (bank && bank.word !== st.name && !st.name.includes(' ')) warn('sticker', `${st.emoji} "${st.name}" differs from word bank "${bank.word}"`);
  console.log(`${st.emoji}  ${st.name}`);
}

console.log('\n=== Nikud-set coverage ===');
const sets: { name: string; sel: string[]; min: number }[] = [
  { name: 'kamatz+patach', sel: ['kamatz', 'patach'], min: 12 },
  { name: 'kamatz+patach+hirik', sel: ['kamatz', 'patach', 'hirik'], min: 20 },
];
for (const { name, sel, min } of sets) {
  const n = STORY_ENTRIES.filter((st) => extraVowels(st.vowels, sel as any) === 0).length;
  console.log(`  ${name}: ${n} stories/chapters`);
  if (n < min) warn('coverage', `${name} has only ${n} (want at least ${min})`);
}
if (STORIES.length < 50) warn('coverage', `only ${STORIES.length} stories/chapters (want at least 50)`);

console.log(`\n${warnings} warning(s).`);
