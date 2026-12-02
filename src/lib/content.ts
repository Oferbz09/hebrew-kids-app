import { BASE_LETTERS } from '../data/letters';
import type { VowelId } from '../data/nikud';
import { SERIES, STORIES, type Series, type Story } from '../data/stories';
import { WORDS, type WordItem } from '../data/words';
import { fromFinal, syllable, syllableSpeech, textVowels, wordVowels, stripNikud } from './hebrew';
import { getState } from '../state/store';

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

/** Letters of a word (finals folded to base) that are NOT among the active practice letters. */
export const inactiveLetters = (w: WordEntry, letters: string[]) =>
  [...new Set([...w.plain].map(fromFinal))].filter((l) => !letters.includes(l)).length;

/**
 * Words for the active practice set. Exact = only selected nikud AND only active letters.
 * If fewer than `min`, the closest words are added (fewest extra vowels, then fewest other letters).
 */
export function wordsFor(selected: VowelId[], min = 8, letters: string[] = getState().settings.letters): WordEntry[] {
  const score = (w: WordEntry) => extraVowels(w.vowels, selected) * 10 + inactiveLetters(w, letters);
  const exact = WORD_ENTRIES.filter((w) => score(w) === 0);
  if (exact.length >= min) return exact;
  const rest = WORD_ENTRIES.filter((w) => !exact.includes(w))
    .filter((w) => [...w.vowels].some((v) => selected.includes(v)))
    .sort((a, b) => score(a) - score(b));
  return [...exact, ...rest.slice(0, min - exact.length)];
}

/** Short (non-serial) stories, filtered/sorted by the selected nikud. */
export function storiesFor(selected: VowelId[]): { exact: StoryEntry[]; close: StoryEntry[] } {
  const sorted = STORY_ENTRIES.filter((s) => !s.series).sort(
    (a, b) => extraVowels(a.vowels, selected) - extraVowels(b.vowels, selected) || a.level - b.level,
  );
  return {
    exact: sorted.filter((s) => extraVowels(s.vowels, selected) === 0),
    close: sorted.filter((s) => extraVowels(s.vowels, selected) > 0),
  };
}

/** Active practice letters (all letters if fewer than 2 are selected). */
export function activeLetters(): string[] {
  const l = getState().settings.letters;
  return l.length >= 2 ? l : BASE_LETTERS.map((x) => x.id);
}

export interface Syllable {
  text: string;
  speech: string;
  letter: string;
  vowel: VowelId;
}
export function syllablesFor(selected: VowelId[], letters = activeLetters()): Syllable[] {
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
  const seen = new Set<string>();
  const all: Sentence[] = STORIES.flatMap((s) =>
    s.pages.flatMap((p) =>
      p.text
        .split(/(?<=[.!?])\s+/)
        .filter((t) => {
          const n = t.split(/\s+/).length;
          if (n < 3 || n > 7 || /[:–]/.test(t) || seen.has(t)) return false;
          seen.add(t);
          return true;
        })
        .map((t) => ({ text: t, emoji: p.actors[0], vowels: textVowels(t) })),
    ),
  );
  const sorted = all.sort((a, b) => extraVowels(a.vowels, selected) - extraVowels(b.vowels, selected));
  const exact = sorted.filter((s) => extraVowels(s.vowels, selected) === 0);
  return exact.length >= min ? exact : sorted.slice(0, Math.max(min, exact.length));
}

export interface SeriesEntry extends Series {
  chapters: StoryEntry[];
  vowels: Set<VowelId>;
  level: 1 | 2 | 3;
}
export const SERIES_ENTRIES: SeriesEntry[] = SERIES.map((se) => {
  const chapters = STORY_ENTRIES.filter((s) => s.series === se.id).sort((a, b) => (a.chapter ?? 0) - (b.chapter ?? 0));
  const vowels = new Set<VowelId>(chapters.flatMap((c) => [...c.vowels]));
  return { ...se, chapters, vowels, level: Math.max(...chapters.map((c) => c.level)) as 1 | 2 | 3 };
});
export const seriesOf = (story: Story) => SERIES_ENTRIES.find((s) => s.id === story.series);

/**
 * One entry per series group – the variant that best fits the selected nikud
 * (no extra vowels first, then the richest telling that still fits).
 * `fits` = the chosen variant uses only selected nikud.
 */
export function seriesFor(selected: VowelId[]): { entry: SeriesEntry; variants: SeriesEntry[]; fits: boolean }[] {
  const groups = [...new Set(SERIES_ENTRIES.map((s) => s.group))];
  return groups
    .map((g) => {
      const variants = SERIES_ENTRIES.filter((s) => s.group === g);
      const best = [...variants].sort(
        (a, b) => extraVowels(a.vowels, selected) - extraVowels(b.vowels, selected) || b.vowels.size - a.vowels.size,
      )[0];
      return { entry: best, variants, fits: extraVowels(best.vowels, selected) === 0 };
    })
    .sort((a, b) => Number(b.fits) - Number(a.fits) || extraVowels(a.entry.vowels, selected) - extraVowels(b.entry.vowels, selected) || a.entry.level - b.entry.level);
}
