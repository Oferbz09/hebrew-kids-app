/**
 * Light per-page reading checks: a hand-written 2-option question about the page
 * (`page.ask`, audited so the answer is on the page), or a "tap this word" check.
 * Nothing is inferred from the text any more, so a question can never be nonsense.
 */
import type { Story, StoryPage } from '../data/storyKit';
import { stripNikud } from './hebrew';
import { isSightWord } from './sight';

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
  return p.length <= 1 || STOP_PLAIN.has(p) || isSightWord(word);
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

/** The page's check: its hand-written question, otherwise tap a meaningful word. */
export function inferPageCheck(page: StoryPage, _story: Story, pageIndex: number): PageCheck {
  if (page.ask) return { kind: 'ask', question: page.ask.question, options: page.ask.options };
  return { kind: 'tap', word: pickTapWord(page.text, pageIndex) };
}
