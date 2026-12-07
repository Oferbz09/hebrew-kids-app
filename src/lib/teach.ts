/**
 * "לַמְּדִי אֶת לוּלוּ" – learning by teaching.
 * Builds a session of 8 rounds. Lulu tries to read a word (or a syllable for beginners).
 * About half the time she reads it right, half the time she makes a *plausible* mistake:
 * a wrong nikud vowel, or a swapped look-alike letter (ב/כ, ד/ר, ה/ח).
 * Everything – target, mistake and spoken options – stays inside the parent's
 * selected letters and nikud. No new content: words come from the existing word bank.
 */
import type { VowelId } from '../data/nikud';
import { activeLetters, syllablesFor, wordsFor } from './content';
import { clusters, fromFinal, shuffle, syllable, syllableSpeech, toFinal, units } from './hebrew';

export const TEACH_ROUNDS = 8;

export interface Reading {
  /** written form (used only for comparing; options are shown as speakers) */
  text: string;
  /** what the voice should say */
  speech: string;
}

export interface TeachRound {
  kind: 'word' | 'syllable';
  /** the big written target */
  target: string;
  emoji?: string;
  /** key stored in Lulu's notebook */
  key: string;
  correct: Reading;
  /** how Lulu reads it aloud */
  lulu: Reading;
  luluCorrect: boolean;
  /** spoken options for "pick the correct reading" (includes the correct one) */
  options: Reading[];
}

/** Look-alike letter pairs. */
const SIMILAR: Record<string, string[]> = {
  ב: ['כ'], כ: ['ב'],
  ד: ['ר'], ר: ['ד'],
  ה: ['ח'], ח: ['ה'],
};

const VOWEL_SOUND: Record<VowelId, string> = {
  kamatz: 'a', patach: 'a', tsere: 'e', segol: 'e', shva: 'e', hirik: 'i', holam: 'o', shuruk: 'u',
};

const finalsAware = (letter: string, isLast: boolean) => (isLast ? toFinal(letter) : letter);

function u_hasVowel(cs: { marks: string }[], i: number): boolean {
  return [...cs[i].marks].some((m) => isVowelMark(m));
}

/** Rebuild a word with one letter (cluster index) swapped for another base letter. */
function swapLetter(word: string, clusterIndex: number, newBase: string): string {
  const cs = clusters(word);
  const c = cs[clusterIndex];
  const isLast = cs.slice(clusterIndex + 1).every((x) => !/[\u05D0-\u05EA]/.test(x.base));
  const base = finalsAware(newBase, isLast && /[ךםןףץ]/.test(c.base));
  return cs.map((x, i) => (i === clusterIndex ? base + x.marks : x.text)).join('');
}

const VOWEL_MARK: Partial<Record<VowelId, string>> = {
  kamatz: '\u05B8', patach: '\u05B7', tsere: '\u05B5', segol: '\u05B6', hirik: '\u05B4', shva: '\u05B0',
};
const isVowelMark = (m: string) => /[\u05B0-\u05BB\u05C7]/.test(m);

/** All mistaken readings of a word that stay within the selection. */
export function wordMistakes(word: string, vowels: VowelId[], letters: string[]): Reading[] {
  const out: Reading[] = [];
  const cs = clusters(word);
  const us = units(word);
  // cluster indexes that belong to a vowel letter (וֹ / וּ), never swapped as consonants
  const materIdx = new Set<number>();
  us.forEach((u) => {
    if (u.mater) materIdx.add(u.index + 1);
  });
  us.forEach((u) => {
    if (!u.vowel || materIdx.has(u.index)) return;
    const next = cs[u.index + 1];
    if (!u.mater && next && next.base === 'י' && !next.marks && u.vowel === 'hirik') return; // י of hirik-male
    if (!u.mater && next && next.base === 'ו' && !next.marks && u.vowel === 'holam') return;
    for (const v of vowels) {
      if (VOWEL_SOUND[v] === VOWEL_SOUND[u.vowel]) continue;
      const c = cs[u.index];
      const dageshOk = 'בכפ'.includes(c.base);
      const keep = [...c.marks].filter((m) => !isVowelMark(m) && !(m === '\u05BC' && !dageshOk)).join('');
      const repl = v === 'holam' ? c.base + keep + 'וֹ' : v === 'shuruk' ? c.base + keep + 'וּ' : c.base + keep + (VOWEL_MARK[v] ?? '');
      const drop = u.mater ? u.index + 1 : -1;
      const text = cs.map((x, i) => (i === u.index ? repl : i === drop ? '' : x.text)).join('');
      if (text !== word) out.push({ text, speech: text });
    }
  });
  // swapped look-alike letter (only if the replacement letter is selected)
  cs.forEach((c, i) => {
    if (materIdx.has(i)) return;
    const base = fromFinal(c.base);
    const isLast = cs.slice(i + 1).every((x) => !/[\u05D0-\u05EA]/.test(x.base));
    if (isLast && base === 'ה' && !u_hasVowel(cs, i)) return; // silent final ה
    for (const alt of SIMILAR[base] ?? []) {
      if (!letters.includes(alt)) continue;
      const text = swapLetter(word, i, alt);
      if (text !== word) out.push({ text, speech: text });
    }
  });
  const uniq = new Map<string, Reading>();
  for (const r of out) if (r.text !== word && !uniq.has(r.text)) uniq.set(r.text, r);
  return [...uniq.values()];
}

/** Mistaken readings of a syllable. */
export function syllableMistakes(letter: string, vowel: VowelId, vowels: VowelId[], letters: string[]): Reading[] {
  const out: Reading[] = [];
  for (const v of vowels) if (VOWEL_SOUND[v] !== VOWEL_SOUND[vowel]) out.push({ text: syllable(letter, v), speech: syllableSpeech(letter, v) });
  for (const alt of SIMILAR[letter] ?? []) if (letters.includes(alt)) out.push({ text: syllable(alt, vowel), speech: syllableSpeech(alt, vowel) });
  return out;
}

/**
 * A session: 8 rounds, no repeated target, about half of Lulu's readings are mistakes
 * (only when a mistake is possible inside the selection).
 */
export function buildTeachSession(vowels: VowelId[], letters = activeLetters()): TeachRound[] {
  const words = wordsFor(vowels, 0, letters);
  type Cand = { kind: 'word' | 'syllable'; target: string; emoji?: string; key: string; correct: Reading; mistakes: Reading[] };
  const cands: Cand[] = words.map((w) => ({
    kind: 'word',
    target: w.word,
    emoji: w.emoji,
    key: w.word,
    correct: { text: w.word, speech: w.word },
    mistakes: wordMistakes(w.word, vowels, letters),
  }));
  // beginners (few readable words): practise letter + nikud syllables
  if (cands.length < TEACH_ROUNDS) {
    for (const s of syllablesFor(vowels, letters)) {
      if (s.vowel === 'shva') continue;
      cands.push({
        kind: 'syllable',
        target: s.text,
        key: `syl:${s.text}`,
        correct: { text: s.text, speech: s.speech },
        mistakes: syllableMistakes(s.letter, s.vowel, vowels, letters),
      });
    }
  }
  const pool = shuffle(cands);
  // prefer rounds where a mistake is possible, but fill with the rest
  const withM = pool.filter((c) => c.mistakes.length);
  const without = pool.filter((c) => !c.mistakes.length);
  const chosen = [...withM, ...without].slice(0, TEACH_ROUNDS);
  // about half mistakes: alternate, starting randomly
  const flags = shuffle(chosen.map((_, i) => i % 2 === 0));
  return shuffle(chosen).map((c, i) => {
    const wantMistake = flags[i] && c.mistakes.length > 0;
    const lulu = wantMistake ? shuffle(c.mistakes)[0] : c.correct;
    const others = shuffle(c.mistakes.filter((m) => m.text !== lulu.text));
    const opts: Reading[] = [c.correct];
    if (wantMistake) opts.push(lulu);
    for (const m of others) if (opts.length < 3 && !opts.some((o) => o.text === m.text)) opts.push(m);
    return {
      kind: c.kind,
      target: c.target,
      emoji: c.emoji,
      key: c.key,
      correct: c.correct,
      lulu,
      luluCorrect: !wantMistake,
      options: shuffle(opts),
    };
  });
}

