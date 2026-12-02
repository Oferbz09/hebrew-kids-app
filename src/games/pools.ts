import { BASE_LETTERS, LETTER_BY_ID } from '../data/letters';
import type { VowelId } from '../data/nikud';
import { activeLetters, syllablesFor } from '../lib/content';
import { pick } from '../lib/hebrew';

/** An item shown in bubble/catch games: a letter or a syllable. */
export interface Token {
  text: string;
  speech: string;
  vowel?: VowelId;
  letter: string;
}
export type TokenMode = 'syllables' | 'letters';

export function tokensFor(mode: TokenMode, vowels: VowelId[]): Token[] {
  if (mode === 'letters') {
    const act = activeLetters();
    return BASE_LETTERS.filter((l) => act.includes(l.id)).map((l) => ({ text: l.id, speech: l.name, letter: l.id }));
  }
  return syllablesFor(vowels).map((s) => ({ text: s.text, speech: s.speech, vowel: s.vowel, letter: s.letter }));
}

/** A distractor that is "interesting": same letter or same vowel as the target when possible. */
export function distractor(target: Token, all: Token[]): Token {
  const others = all.filter((t) => t.text !== target.text);
  const r = Math.random();
  const sameLetter = others.filter((t) => t.letter === target.letter);
  const sameVowel = others.filter((t) => t.vowel && t.vowel === target.vowel);
  if (r < 0.4 && sameLetter.length) return pick(sameLetter);
  if (r < 0.75 && sameVowel.length) return pick(sameVowel);
  return pick(others);
}

export const letterName = (l: string) => LETTER_BY_ID[l]?.name ?? l;
