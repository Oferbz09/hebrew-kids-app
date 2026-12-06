import { activeLetters, wordsFor, type WordEntry } from './content';
import { clusters, fromFinal, isHebLetter, sample, shuffle, stripNikud } from './hebrew';
import type { VowelId } from '../data/nikud';
import { getState } from '../state/store';

export interface WordFindRound {
  kind: 'word';
  word: string;
  emoji: string;
  parts: { text: string; base: string; ok: boolean }[];
}

export interface LetterFindRound {
  kind: 'letters';
  options: string[];
  correct: string;
}

export type LetterFindItem = WordFindRound | LetterFindRound;

/** Short words (or letter tiles) for "find this letter", using only the parent's letters and nikud. */
export function letterFindRounds(letterId: string, n = 4): LetterFindItem[] {
  const { settings } = getState();
  const act = activeLetters();
  const target = fromFinal(letterId);
  const words = wordsFor(settings.vowels, 8, act).filter((w) => [...w.plain].some((ch) => fromFinal(ch) === target));
  const picked = sample(words, Math.min(n, words.length));
  const rounds: LetterFindItem[] = picked.map((w) => wordRound(w, target, letterId));
  while (rounds.length < n) {
    const letters = letterTileRound(letterId, act);
    if (!letters) break;
    rounds.push(letters);
  }
  return rounds;
}

function wordRound(w: WordEntry, target: string, letterId: string): WordFindRound {
  const parts = clusters(w.word)
    .filter((c) => isHebLetter(c.base))
    .map((c) => ({
      text: c.text,
      base: c.base,
      ok: fromFinal(c.base) === target || c.base === letterId,
    }));
  return { kind: 'word', word: w.word, emoji: w.emoji, parts };
}

function letterTileRound(letterId: string, act: string[]): LetterFindRound | null {
  const correct = fromFinal(letterId);
  const pool = act.filter((l) => l !== correct);
  if (!pool.length) return null;
  const distract = sample(pool, Math.min(3, pool.length));
  return { kind: 'letters', options: shuffle([correct, ...distract]), correct };
}

/** Short words that use this nikud, and only the parent's letters + selected nikud. */
export function wordsWithNikud(vowel: VowelId, n = 3): WordEntry[] {
  const { settings } = getState();
  const act = activeLetters();
  const pool = wordsFor(settings.vowels, 8, act).filter(
    (w) => w.vowels.has(vowel) && stripNikud(w.word).length >= 2 && stripNikud(w.word).length <= 6,
  );
  return sample(pool, Math.min(n, pool.length));
}
