import type { VowelId } from '../data/nikud';
import { VOWEL_BY_ID } from '../data/nikud';

/** Hebrew points & accents (combining marks) */
const MARK_RE = /[\u0591-\u05C7]/;
export const isMark = (ch: string) => MARK_RE.test(ch);
export const isHebLetter = (ch: string) => /[\u05D0-\u05EA]/.test(ch);

export const DAGESH = '\u05BC';
export const SHIN_DOT = '\u05C1';
export const SIN_DOT = '\u05C2';
const HOLAM = '\u05B9';
const HOLAM_HASER_VAV = '\u05BA';

const POINT_TO_VOWEL: Record<string, VowelId> = {
  '\u05B0': 'shva',
  '\u05B1': 'segol', // hataf segol
  '\u05B2': 'patach', // hataf patach
  '\u05B3': 'kamatz', // hataf kamatz
  '\u05B4': 'hirik',
  '\u05B5': 'tsere',
  '\u05B6': 'segol',
  '\u05B7': 'patach',
  '\u05B8': 'kamatz',
  '\u05C7': 'kamatz', // kamatz katan
  '\u05B9': 'holam',
  '\u05BA': 'holam',
  '\u05BB': 'shuruk', // kubutz
};

export interface Cluster {
  /** base letter (or other char such as punctuation) */
  base: string;
  /** combining marks following the base */
  marks: string;
  /** full text = base + marks */
  text: string;
}

/** Split text into grapheme-like clusters: base char + following Hebrew marks. */
export function clusters(text: string): Cluster[] {
  const out: Cluster[] = [];
  for (const ch of text) {
    if (isMark(ch) && out.length) {
      const last = out[out.length - 1];
      last.marks += ch;
      last.text += ch;
    } else {
      out.push({ base: ch, marks: '', text: ch });
    }
  }
  return out;
}

export const stripNikud = (text: string) => [...text].filter((c) => !isMark(c)).join('');

/** Vowel point (not dagesh / shin dot) of a cluster, if any. */
export function pointVowel(c: Cluster): VowelId | null {
  for (const m of c.marks) if (POINT_TO_VOWEL[m]) return POINT_TO_VOWEL[m];
  return null;
}

/**
 * A "unit" = a consonant with its vowel. For holam-male (וֹ) and shuruk (וּ)
 * the vav belongs to the previous consonant and is stored in `mater`.
 */
export interface Unit {
  cluster: Cluster;
  vowel: VowelId | null;
  /** vav cluster carrying holam/shuruk for this consonant (e.g. "וֹ") */
  mater?: Cluster;
  /** index of the cluster in the word's cluster list */
  index: number;
}

export function units(word: string): Unit[] {
  const cs = clusters(word);
  const out: Unit[] = [];
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (!isHebLetter(c.base)) continue;
    const prev = out[out.length - 1];
    const prevAdjacent = prev && prev.index === i - 1 && !prev.mater;
    if (c.base === 'ו') {
      const hasHolam = c.marks.includes(HOLAM) || c.marks.includes(HOLAM_HASER_VAV);
      const marksNoDagesh = c.marks.replace(DAGESH, '');
      const isShuruk = c.marks.includes(DAGESH) && marksNoDagesh === '';
      if (hasHolam && prevAdjacent && prev.vowel === null) {
        prev.vowel = 'holam';
        prev.mater = c;
        continue;
      }
      if (isShuruk) {
        if (prevAdjacent && prev.vowel === null) {
          prev.vowel = 'shuruk';
          prev.mater = c;
          continue;
        }
        // word-initial וּ (or after a vowel) – the vav itself is the vowel
        out.push({ cluster: c, vowel: 'shuruk', index: i });
        continue;
      }
    }
    out.push({ cluster: c, vowel: pointVowel(c), index: i });
  }
  return out;
}

/** Vowels used in a single word. Silent shva at the end of a word is ignored. */
export function wordVowels(word: string): Set<VowelId> {
  const us = units(word);
  const s = new Set<VowelId>();
  us.forEach((u, i) => {
    if (!u.vowel) return;
    if (u.vowel === 'shva' && i === us.length - 1) return; // final silent shva (ךְ, תְּ)
    s.add(u.vowel);
  });
  return s;
}

/** Vowels used in a text (all words). */
export function textVowels(text: string): Set<VowelId> {
  const s = new Set<VowelId>();
  for (const w of text.split(/\s+/)) wordVowels(w).forEach((v) => s.add(v));
  return s;
}

const FINALS: Record<string, string> = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' };
const UNFINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
export const toFinal = (l: string) => FINALS[l] ?? l;
export const fromFinal = (l: string) => UNFINALS[l] ?? l;

/** Letters that take a dagesh kal when taught as a syllable (בּ כּ פּ). */
const DAGESH_LETTERS = new Set(['ב', 'כ', 'פ']);

/** Consonant with its first-grade default marks (dagesh for בכפ, dot for שׁ). */
export function consonant(letter: string): string {
  if (letter === 'ש') return 'שׁ';
  if (DAGESH_LETTERS.has(letter)) return letter + DAGESH;
  return letter;
}

/** Build a displayable syllable: consonant + vowel (e.g. "בָּ", "בּוֹ", "בּוּ"). */
export function syllable(letter: string, vowel: VowelId, kubutz = false): string {
  const c = consonant(letter);
  if (vowel === 'holam') return c + 'וֹ';
  if (vowel === 'shuruk') return kubutz ? c + '\u05BB' : c + 'וּ';
  return c + VOWEL_BY_ID[vowel].mark;
}

/** A TTS-friendly spelling of a syllable (adds a mater so engines say a vowel). */
export function syllableSpeech(letter: string, vowel: VowelId): string {
  const c = consonant(letter);
  switch (vowel) {
    case 'kamatz':
    case 'patach':
      return c + VOWEL_BY_ID[vowel].mark + 'ה';
    case 'tsere':
    case 'segol':
      return c + VOWEL_BY_ID[vowel].mark + 'ה';
    case 'hirik':
      return c + '\u05B4' + 'י';
    case 'holam':
      return c + 'וֹ';
    case 'shuruk':
      return c + 'וּ';
    case 'shva':
      return c + '\u05B6'; // vocal shva sounds like a short "e"
  }
}

/** Replace the consonant's vowel in a unit with another vowel; returns the unit's text. */
export function unitWithVowel(u: Unit, vowel: VowelId | null): string {
  const nonVowelMarks = [...u.cluster.marks].filter((m) => !POINT_TO_VOWEL[m]).join('');
  const base = u.cluster.base + nonVowelMarks;
  if (vowel === null) return base;
  if (vowel === 'holam') return base + 'וֹ';
  if (vowel === 'shuruk') return base + 'וּ';
  return base + VOWEL_BY_ID[vowel].mark;
}

/** Text of a unit as it appears in the word (cluster + mater). */
export const unitText = (u: Unit) => u.cluster.text + (u.mater?.text ?? '');

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
export const sample = <T,>(arr: T[], n: number): T[] => shuffle(arr).slice(0, n);
