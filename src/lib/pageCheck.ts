/**
 * Light per-page reading checks: "tap this word", or a 2–3 option question
 * whose answers are taken from the same story (so nikud stays in-set).
 * Questions are always a full natural Hebrew sentence, never a bare "מִי?".
 */
import type { Story, StoryPage } from '../data/stories';
import { stripNikud } from './hebrew';

export type PageCheck =
  | { kind: 'tap'; word: string }
  | { kind: 'ask'; question: string; options: { text: string; correct: boolean }[] };

const PUNCT = /[.,!?…:;`"«»״׳–—]/g;

export function cleanToken(raw: string): string {
  return raw.replace(PUNCT, '').trim();
}

export function pageWords(text: string): string[] {
  return text.split(/\s+/).map(cleanToken).filter(Boolean);
}

export function sameWord(a: string, b: string): boolean {
  return stripNikud(cleanToken(a)) === stripNikud(cleanToken(b));
}

export function promptOf(check: PageCheck): string {
  if (check.kind === 'tap') return `לִחְצוּ עַל הַמִּלָּה ${check.word}`;
  return check.question;
}

/** True for a bare question-word with nothing after it ("מִי?", "מָה?", "אֵיפֹה?"). */
export function isBareQuestion(question: string): boolean {
  const words = question.replace(/[?؟]/g, ' ').split(/\s+/).map(cleanToken).filter(Boolean);
  if (words.length < 2) return true;
  const only = words.map((w) => stripNikud(w));
  return only.every((w) => w === 'מי' || w === 'מה' || w === 'איפה' || w === 'אן' || w === 'לאן');
}

const STOP_PLAIN = new Set([
  'ו', 'עם', 'על', 'אל', 'של', 'את', 'או', 'גם', 'כי', 'אם', 'לא', 'כן',
  'זה', 'זו', 'זאת', 'הוא', 'היא', 'הם', 'הן', 'יש', 'אין', 'כל', 'כך',
  'פה', 'שם', 'אז', 'רק', 'מה', 'מי', 'בין', 'אני', 'אתה', 'את', 'אנחנו',
  'לו', 'לה', 'לי', 'בא', 'באה', 'קם', 'קמה',
]);

function isStop(word: string): boolean {
  const p = stripNikud(word);
  return p.length <= 1 || STOP_PLAIN.has(p);
}

export function pickTapWord(text: string, salt = 0): string {
  const words = pageWords(text);
  const content = words.filter((w) => !isStop(w));
  const pool = content.length ? content : words;
  const unique: string[] = [];
  for (const w of pool) if (!unique.some((u) => sameWord(u, w))) unique.push(w);
  unique.sort((a, b) => stripNikud(b).length - stripNikud(a).length || a.localeCompare(b, 'he'));
  const longest = stripNikud(unique[0] ?? '').length;
  const prefer = unique.filter((w) => stripNikud(w).length >= Math.max(3, longest - 1));
  const use = prefer.length ? prefer : unique;
  return use[Math.abs(salt) % use.length];
}

const PLACE_GROUPS: string[][] = [
  ['לַגַּן', 'בַּגַּן', 'הַגַּן', 'גַּן', 'לגן', 'בגן'],
  ['לַיָּם', 'בַּיָּם', 'הַיָּם', 'יָם', 'לַיָם'],
  ['לַבַּיִת', 'בַּבַּיִת', 'הַבַּיִת', 'בַּיִת', 'הַבַּית'],
  ['לַיַּעַר', 'בַּיַּעַר', 'הַיַּעַר', 'יַעַר'],
  ['לַפַּרְק', 'בַּפַּרְק', 'הַפַּרְק', 'פַּרְק'],
  ['לַחוֹף', 'בַּחוֹף', 'הַחוֹף', 'חוֹף'],
  ['לַכִּתָּה', 'בַּכִּתָּה', 'הַכִּתָּה', 'כִּתָּה'],
  ['לַיָּרֵחַ', 'בַּיָּרֵחַ', 'הַיָּרֵחַ', 'יָרֵחַ'],
  ['בַּמַּיִם', 'הַמַּיִם', 'מַיִם', 'לַמַּיִם'],
  ['בַּגֶּשֶׁם', 'הַגֶּשֶׁם', 'גֶּשֶׁם'],
  ['בַּמִּטְבָּח', 'הַמִּטְבָּח', 'מִטְבָּח'],
  ['בָּרְחוֹב', 'הָרְחוֹב', 'רְחוֹב'],
];

const VERBS = new Set([
  'קָם', 'קָמָה', 'רָץ', 'רָצָה', 'אָמַר', 'אָמְרָה', 'צָחַק', 'צָחֲקָה',
  'רָאָה', 'רָאֲתָה', 'שָׁתָה', 'שָׁתְתָה', 'יָשַׁב', 'יָשְׁבָה', 'הָלַךְ', 'הָלְכָה',
  'בָּא', 'בָּאָה', 'נָפַל', 'נָפְלָה', 'נָתַן', 'נָתְנָה', 'לָקַח', 'לָקְחָה',
  'שָׂמַח', 'שָׂמְחָה', 'אָכַל', 'אָכְלָה', 'שָׁר', 'שָׁרָה', 'קָרָא', 'קָרְאָה',
  'שָׁט', 'שָׁטָה', 'בָּכָה', 'בָּכְתָה', 'חָשַׁב', 'מָצָא', 'מָצְאָה', 'נָח', 'נָחָה',
  'קָפַץ', 'קָפְצָה', 'שָׁאַב', 'שָׁאֲבָה', 'הִתִּיז', 'הִתִּיזָה', 'שָׁאַל', 'שָׁאֲלָה',
  'טָעַם', 'טָעֲמָה', 'עָמַד', 'עָמְדָה', 'בָּרַח', 'בָּרְחָה', 'זָרַק', 'זָרְקָה',
  'תָּפַס', 'תָּפְסָה', 'עָף', 'עָפָה', 'יָצָא', 'יָצְאָה', 'לָמַד', 'לָמְדָה',
  'פָּגַשׁ', 'פָּגְשָׁה', 'חִכָּה', 'הֵבִיא', 'הֵבִיאָה', 'שָׁתַל', 'שָׁתְלָה',
  'פָּתַח', 'פָּתְחָה', 'סָגַר', 'סָגְרָה', 'רָקַד', 'רָקְדָה', 'צָלַל', 'צָלְלָה',
  'אָהַב', 'אָהֲבָה',
]);

const OBJECT_VERBS = new Set([
  'אָכַל', 'אָכְלָה', 'נָתַן', 'נָתְנָה', 'מָצָא', 'מָצְאָה', 'רָאָה', 'רָאֲתָה',
  'הִתִּיז', 'הִתִּיזָה', 'שָׁתָה', 'שָׁתְתָה', 'שָׁאַב', 'טָעַם', 'טָעֲמָה',
  'לָקַח', 'לָקְחָה', 'הֵבִיא', 'הֵבִיאָה', 'זָרַק', 'זָרְקָה', 'תָּפַס', 'תָּפְסָה',
  'שָׁתַל', 'שָׁתְלָה',
]);

const CHARACTERS = new Set(
  [
    'גל', 'מיכל', 'דנה', 'אבא', 'אמא', 'סבא', 'סבתא', 'פילי', 'פיל', 'הפיל', 'פילה',
    'צב', 'הצב', 'קוקו', 'קוף', 'הקוף', 'בוני', 'כלב', 'הכלב', 'לולו', 'רם', 'דני',
    'גיל', 'נועם', 'נועה', 'רינה', 'אלה', 'נריה', 'דוד', 'הדוד', 'עומר', 'דן',
    'ארז', 'מצי', 'מיצי', 'פרה', 'הפרה', 'סוס', 'הסוס', 'גמל', 'הגמל', 'דג', 'הדג',
    'פרפר', 'הפרפר', 'קיפוד', 'הקיפוד', 'ארנב', 'הארנב', 'מורה', 'המורה', 'ילד',
    'הילד', 'ילדה', 'הילדה', 'שירה', 'פלפל', 'זוזו', 'נעם', 'רם',
  ],
);

function plain(w: string): string {
  return stripNikud(cleanToken(w));
}

function stem(w: string): string {
  return plain(w).replace(/^[הבלכמו]/, '');
}

const ALIASES: string[][] = [
  ['קוקו', 'קוף'],
  ['פילי', 'פיל', 'פילה'],
  ['בוני', 'כלב'],
  ['מצי', 'מיצי', 'חתול'],
  ['גל', 'הגל'],
];

function aliasesOf(w: string): Set<string> {
  const p = plain(w).replace(/^ה/, '');
  const set = new Set([p, stem(w)]);
  for (const group of ALIASES) {
    if (group.some((x) => x === p || x === stem(w))) group.forEach((x) => set.add(x));
  }
  return set;
}

function tooSimilar(a: string, b: string): boolean {
  const aa = aliasesOf(a);
  const bb = aliasesOf(b);
  for (const x of aa) if (bb.has(x)) return true;
  const na = stem(a);
  const nb = stem(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  // only treat as similar when one full stem is a real prefix of the other (פילי/פיל)
  if (na.length >= 2 && nb.length >= 2 && (na.startsWith(nb) || nb.startsWith(na))) return true;
  return false;
}

function placeGroupIndex(word: string): number {
  const p = plain(word);
  return PLACE_GROUPS.findIndex((g) => g.some((x) => plain(x) === p));
}

function isLocative(word: string): boolean {
  const p = plain(word);
  if (placeGroupIndex(word) < 0) return false;
  return p.startsWith('ב') || p.startsWith('ל');
}

function findPlace(words: string[]): { word: string; group: number } | null {
  for (const w of words) {
    const g = placeGroupIndex(w);
    if (g >= 0 && isLocative(w)) return { word: w, group: g };
  }
  return null;
}

function isCharacter(word: string): boolean {
  const p = plain(word);
  return CHARACTERS.has(p) || CHARACTERS.has(p.replace(/^ה/, ''));
}

function isVerb(word: string): boolean {
  return VERBS.has(cleanToken(word));
}

const TIME_PLAIN = new Set(['שבת', 'השבת', 'בשבת', 'אז', 'היום', 'מחר', 'פעם']);
const ADJ_PLAIN = new Set(['קטן', 'קטנה', 'גדול', 'גדולה', 'יפה', 'חם', 'חמה', 'קר', 'קרה', 'טוב', 'טובה']);

function isPrefixed(word: string): boolean {
  return /^[בלמ]/.test(plain(word));
}

function isGoodObject(word: string): boolean {
  if (!word || isCharacter(word) || isVerb(word) || isStop(word) || isLocative(word) || placeGroupIndex(word) >= 0) return false;
  if (isPrefixed(word)) return false;
  const p = plain(word);
  if (TIME_PLAIN.has(p) || ADJ_PLAIN.has(p)) return false;
  return stripNikud(word).length >= 2;
}


/** Recurring animate subjects (title + sentence-initial characters). */
function storyNames(story: Story): string[] {
  const found: string[] = [];
  const add = (raw: string) => {
    const w = cleanToken(raw);
    if (!w || !isCharacter(w)) return;
    if (!found.some((x) => sameWord(x, w) || tooSimilar(x, w))) found.push(w);
  };
  for (const raw of pageWords(story.title)) add(raw);
  for (const p of story.pages) {
    for (const sent of p.text.split(/(?<=[.!?])\s+/)) {
      const first = pageWords(sent)[0];
      if (first) add(first);
    }
  }
  return found;
}

type Clause = { subject: string; verb: string; rest: string };

function clausesOf(text: string, names: string[]): Clause[] {
  const out: Clause[] = [];
  for (const sent of text.split(/(?<=[.!?])\s+/)) {
    const toks = pageWords(sent);
    for (let i = 0; i < toks.length - 1; i++) {
      const subj = toks[i];
      const verb = toks[i + 1];
      if (!isVerb(verb)) continue;
      if (!names.some((n) => sameWord(n, subj) || tooSimilar(n, subj)) && !isCharacter(subj)) continue;
      let restToks = toks.slice(i + 2).filter((tok) => !isStop(tok) && !isVerb(tok) && !sameWord(tok, verb));
      if (restToks[0] && isCharacter(restToks[0])) restToks = [];
      if (restToks.length > 2) restToks = restToks.slice(0, 2);
      out.push({ subject: subj, verb, rest: restToks.join(' ') });
    }
  }
  return out;
}

function optionsOf(correct: string, distractors: string[], max = 3): { text: string; correct: boolean }[] {
  const opts = [{ text: correct, correct: true }];
  for (const d of distractors) {
    if (opts.some((o) => sameWord(o.text, d) || tooSimilar(o.text, d))) continue;
    opts.push({ text: d, correct: false });
    if (opts.length >= max) break;
  }
  return opts;
}

function whoQuestion(c: Clause): string {
  const rest = pageWords(c.rest).filter((w) => isLocative(w) || placeGroupIndex(w) >= 0 && /^[בל]/.test(plain(w)));
  return rest.length ? `מִי ${c.verb} ${rest.join(' ')}?` : `מִי ${c.verb}?`;
}

function whatQuestion(c: Clause): string {
  return `מָה ${c.verb} ${c.subject}?`.replace(/\s+/g, ' ');
}

/**
 * A stable, light check for this page. Even pages prefer "tap the word";
 * odd pages try a full who/where/what question, then fall back to a tap.
 */
export function inferPageCheck(page: StoryPage, story: Story, pageIndex: number): PageCheck {
  const authored = (page as StoryPage & { check?: PageCheck }).check;
  if (authored) return authored;

  const tap: PageCheck = { kind: 'tap', word: pickTapWord(page.text, pageIndex) };
  if (pageIndex % 2 === 0) return tap;

  const words = pageWords(page.text);
  const names = storyNames(story);
  const otherWords = story.pages.filter((_, i) => i !== pageIndex).flatMap((p) => pageWords(p.text));
  const clauses = clausesOf(page.text, names);
  const allPageClauses = clauses;

  // WHAT: a unique object of an action on this page
  for (const c of allPageClauses) {
    if (!OBJECT_VERBS.has(c.verb) || !c.rest) continue;
    const obj = pageWords(c.rest).find((w) => isGoodObject(w));
    if (!obj) continue;
    const otherObjs = allPageClauses
      .filter((x) => x !== c && OBJECT_VERBS.has(x.verb))
      .map((x) => pageWords(x.rest).find((w) => isGoodObject(w)))
      .filter((w): w is string => !!w);
    if (otherObjs.some((w) => sameWord(w, obj) || tooSimilar(w, obj))) continue;
    const storyObjects = story.pages
      .flatMap((p) => clausesOf(p.text, names))
      .filter((x) => OBJECT_VERBS.has(x.verb) && x.rest)
      .map((x) => pageWords(x.rest).find((w) => isGoodObject(w)))
      .filter((w): w is string => !!w && !sameWord(w, obj) && !tooSimilar(w, obj));
    const opts = optionsOf(obj, storyObjects);
    if (opts.length >= 2 && !isBareQuestion(whatQuestion(c))) {
      return { kind: 'ask', question: whatQuestion(c), options: opts };
    }
  }

  // WHO: a verb (optionally with complement) done by only one character on this page
  for (const c of allPageClauses) {
    const rivals = allPageClauses.filter(
      (x) => x.verb === c.verb && !sameWord(x.subject, c.subject) && !tooSimilar(x.subject, c.subject),
    );
    if (rivals.length) continue;
    const otherNames = names.filter((n) => isCharacter(n) && !sameWord(n, c.subject) && !tooSimilar(n, c.subject) && otherWords.some((w) => sameWord(w, n) || tooSimilar(w, n)));
    const opts = optionsOf(c.subject, otherNames);
    const q = whoQuestion(c);
    if (opts.length >= 2 && !isBareQuestion(q)) return { kind: 'ask', question: q, options: opts };
  }

  // WHERE: "אֵיפֹה NAME?" when this page has a unique place for that name
  const herePlace = findPlace(words);
  const hereName = words.find((w) => isCharacter(w) && names.some((n) => sameWord(n, w) || tooSimilar(n, w)));
  if (herePlace && hereName) {
    const otherPlaces = otherWords.filter((w) => {
      if (!isLocative(w)) return false;
      const g = placeGroupIndex(w);
      return g >= 0 && g !== herePlace.group;
    });
    const opts = optionsOf(herePlace.word, otherPlaces);
    const q = `אֵיפֹה ${hereName}?`;
    if (opts.length >= 2 && !isBareQuestion(q)) return { kind: 'ask', question: q, options: opts };
  }

  return tap;
}
