import { SIGHT_WORDS } from '../data/sightWords';
import type { VowelId } from '../data/nikud';
import { clusters, wordVowels } from './hebrew';

const PUNCT = /[.,!?…:;`"«»״׳–—()]/g;
const CANTILLATION = /[\u0591-\u05AF]/g;

/** Canonical spelling for comparing: no dagesh / cantillation, marks in a fixed order. */
function norm(word: string): string {
  return clusters(word.replace(CANTILLATION, ''))
    .map((c) => c.base + [...c.marks].filter((m) => m !== '\u05BC').sort().join(''))
    .join('');
}

const SIGHT = new Set(SIGHT_WORDS.map((s) => norm(s.word)));

/** A token (punctuation allowed) is one of the known sight words. */
export function isSightWord(token: string): boolean {
  const t = token.replace(PUNCT, '').trim();
  return !!t && SIGHT.has(norm(t));
}

/** Leading conjunction וְ is attached to the next word and is not counted as a new vowel. */
function stripLeadingVav(t: string): string {
  return /^\u05D5\u05B0/.test(t) ? t.replace(/^\u05D5\u05B0/, '') : t;
}

/** Vowels a story/sentence needs from the child's selection: sight words and a leading וְ do not count. */
export function storyVowels(text: string): Set<VowelId> {
  const s = new Set<VowelId>();
  for (const raw of text.split(/\s+/)) {
    const t = stripLeadingVav(raw.replace(PUNCT, '').trim());
    if (!t || isSightWord(t)) continue;
    wordVowels(t).forEach((v) => s.add(v));
  }
  return s;
}

/** The tokens of a text that are sight words (for audits / display). */
export function sightWordsIn(text: string): string[] {
  return text
    .split(/\s+/)
    .map((r) => stripLeadingVav(r.replace(PUNCT, '').trim()))
    .filter((t) => t && isSightWord(t));
}
