/**
 * Light per-page reading checks: either "tap this word" or a 2–3 option
 * question whose answers are taken from the same story (so nikud stays in-set).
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

const STOP_PLAIN = new Set([
  'ו', 'עם', 'על', 'אל', 'של', 'את', 'או', 'גם', 'כי', 'אם', 'לא', 'כן',
  'זה', 'זו', 'זאת', 'הוא', 'היא', 'הם', 'הן', 'יש', 'אין', 'כל', 'כך',
  'פה', 'שם', 'אז', 'רק', 'מה', 'מי', 'בין', 'אני', 'אתה', 'את', 'אנחנו',
  'הם', 'הן', 'לו', 'לה', 'לי', 'בא', 'באה', 'קם', 'קמה',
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

/** Place-word groups: any form on a page can be asked against a form from another group in the same story. */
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

function plain(w: string): string {
  return stripNikud(cleanToken(w));
}

function placeGroupIndex(word: string): number {
  const p = plain(word);
  return PLACE_GROUPS.findIndex((g) => g.some((x) => plain(x) === p));
}

function findPlace(words: string[]): { word: string; group: number } | null {
  for (const w of words) {
    const g = placeGroupIndex(w);
    if (g >= 0) return { word: w, group: g };
  }
  return null;
}

const NOT_A_NAME = new Set([
  'חם', 'קר', 'חםחם', 'קטן', 'גדול', 'יפה', 'טוב', 'הרבה', 'שם', 'פה',
  'עפר', 'מים', 'יום', 'לילה', 'אור', 'צל', 'רק', 'גם', 'כל', 'ככה',
]);

function tooSimilar(a: string, b: string): boolean {
  const na = plain(a).replace(/^ה/, '');
  const nb = plain(b).replace(/^ה/, '');
  if (!na || !nb) return false;
  if (na === nb) return true;
  return na.startsWith(nb) || nb.startsWith(na);
}

/** Sentence subjects and title tokens that look like character names. */
function storyNames(story: Story): string[] {
  const counts = new Map<string, { word: string; n: number }>();
  const consider = (raw: string) => {
    const w = cleanToken(raw);
    if (!w || isStop(w) || placeGroupIndex(w) >= 0) return;
    if (plain(w).length < 2 || NOT_A_NAME.has(plain(w))) return;
    const k = plain(w);
    const cur = counts.get(k);
    if (cur) cur.n += 1;
    else counts.set(k, { word: w, n: 1 });
  };
  for (const raw of pageWords(story.title)) consider(raw);
  for (const p of story.pages) {
    for (const sent of p.text.split(/(?<=[.!?])\s+/)) {
      const first = pageWords(sent)[0];
      if (first) consider(first);
    }
  }
  const titlePlain = new Set(pageWords(story.title).map(plain));
  const out: string[] = [];
  for (const [k, v] of counts) {
    if (v.n >= 2 || titlePlain.has(k)) out.push(v.word);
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

/**
 * A stable, light check for this page. Even pages prefer "tap the word";
 * odd pages try a short who/where question, then fall back to a tap.
 */
export function inferPageCheck(page: StoryPage, story: Story, pageIndex: number): PageCheck {
  const authored = (page as StoryPage & { check?: PageCheck }).check;
  if (authored) return authored;

  const tap: PageCheck = { kind: 'tap', word: pickTapWord(page.text, pageIndex) };
  if (pageIndex % 2 === 0) return tap;

  const words = pageWords(page.text);
  const otherWords = story.pages
    .filter((_, i) => i !== pageIndex)
    .flatMap((p) => pageWords(p.text));

  const herePlace = findPlace(words);
  if (herePlace) {
    const otherPlaces = otherWords.filter((w) => {
      const g = placeGroupIndex(w);
      return g >= 0 && g !== herePlace.group;
    });
    if (otherPlaces.length) {
      const opts = optionsOf(herePlace.word, otherPlaces);
      if (opts.length >= 2) return { kind: 'ask', question: 'אֵיפֹה?', options: opts };
    }
  }

  const names = storyNames(story);
  const hereName = words.find((w) => names.some((n) => sameWord(n, w)));
  if (hereName) {
    const otherNames = names.filter((n) => !sameWord(n, hereName) && otherWords.some((w) => sameWord(w, n)));
    const opts = optionsOf(hereName, otherNames);
    if (opts.length >= 2) return { kind: 'ask', question: 'מִי?', options: opts };
  }

  return tap;
}
