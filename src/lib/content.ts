import { BASE_LETTERS } from '../data/letters';
import type { VowelId } from '../data/nikud';
import { STORIES, type Story } from '../data/stories';
import { WORDS, type WordItem } from '../data/words';
import { syllable, syllableSpeech, textVowels, wordVowels, stripNikud } from './hebrew';

export interface WordEntry extends WordItem {
  vowels: Set<VowelId>;
  plain: string;
}
export const WORD_ENTRIES: WordEntry[] = WORDS.map((w) => ({
  ...w,
  vowels: wordVowels(w.word),
  plain: stripNikud(w.word),
}));

export interface StoryEntry extends Story {
  vowels: Set<VowelId>;
}
export const STORY_ENTRIES: StoryEntry[] = STORIES.map((s) => ({
  ...s,
  vowels: textVowels([s.title, ...s.pages.map((p) => p.text)].join(' ')),
}));

/** How many of the item's vowels are NOT in the selection (0 = perfect match). */
export const extraVowels = (vs: Set<VowelId>, selected: VowelId[]) =>
  [...vs].filter((v) => !selected.includes(v)).length;

/**
 * Words that use only the selected nikud. If fewer than `min`, the closest
 * words (fewest extra vowels, sharing at least one selected vowel) are added.
 */
export function wordsFor(selected: VowelId[], min = 8): WordEntry[] {
  const exact = WORD_ENTRIES.filter((w) => extraVowels(w.vowels, selected) === 0);
  if (exact.length >= min) return exact;
  const rest = WORD_ENTRIES.filter((w) => !exact.includes(w))
    .filter((w) => [...w.vowels].some((v) => selected.includes(v)))
    .sort((a, b) => extraVowels(a.vowels, selected) - extraVowels(b.vowels, selected));
  return [...exact, ...rest.slice(0, min - exact.length)];
}

export function storiesFor(selected: VowelId[]): { exact: StoryEntry[]; close: StoryEntry[] } {
  const sorted = [...STORY_ENTRIES].sort(
    (a, b) => extraVowels(a.vowels, selected) - extraVowels(b.vowels, selected) || a.level - b.level,
  );
  return {
    exact: sorted.filter((s) => extraVowels(s.vowels, selected) === 0),
    close: sorted.filter((s) => extraVowels(s.vowels, selected) > 0),
  };
}

export interface Syllable {
  text: string;
  speech: string;
  letter: string;
  vowel: VowelId;
}
export function syllablesFor(selected: VowelId[], letters = BASE_LETTERS.map((l) => l.id)): Syllable[] {
  const out: Syllable[] = [];
  for (const letter of letters)
    for (const v of selected)
      out.push({ text: syllable(letter, v), speech: syllableSpeech(letter, v), letter, vowel: v });
  return out;
}

export interface Sentence {
  text: string;
  emoji: string;
  vowels: Set<VowelId>;
}
/** Sentences (from the stories) with at least 3 words, filtered by nikud when possible. */
export function sentencesFor(selected: VowelId[], min = 6): Sentence[] {
  const all: Sentence[] = STORIES.flatMap((s) =>
    s.pages
      .filter((p) => p.text.split(/\s+/).length >= 3)
      .map((p) => ({ text: p.text, emoji: p.emoji, vowels: textVowels(p.text) })),
  );
  const sorted = all.sort((a, b) => extraVowels(a.vowels, selected) - extraVowels(b.vowels, selected));
  const exact = sorted.filter((s) => extraVowels(s.vowels, selected) === 0);
  return exact.length >= min ? exact : sorted.slice(0, Math.max(min, exact.length));
}
