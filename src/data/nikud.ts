/**
 * Vowel (nikud) definitions.
 * `mark` is the Unicode combining point. For holam/shuruk the common
 * first-grade form uses the vav (וֹ / וּ) – see `syllable()` in lib/hebrew.ts.
 */
export type VowelId =
  | 'kamatz'
  | 'patach'
  | 'tsere'
  | 'segol'
  | 'hirik'
  | 'holam'
  | 'shuruk'
  | 'shva';

export interface Vowel {
  id: VowelId;
  /** Vocalized name for display / speech */
  name: string;
  /** Combining mark (or marks) placed on a letter */
  mark: string;
  /** Sound family – used to group & to build TTS-friendly text */
  sound: 'a' | 'e' | 'i' | 'o' | 'u' | 'shva';
  color: string;
}

export const VOWELS: Vowel[] = [
  { id: 'kamatz', name: 'קָמָץ', mark: '\u05B8', sound: 'a', color: '#ff7a59' },
  { id: 'patach', name: 'פַּתָּח', mark: '\u05B7', sound: 'a', color: '#ffb347' },
  { id: 'tsere', name: 'צֵירֵי', mark: '\u05B5', sound: 'e', color: '#4cc9f0' },
  { id: 'segol', name: 'סֶגּוֹל', mark: '\u05B6', sound: 'e', color: '#4895ef' },
  { id: 'hirik', name: 'חִירִיק', mark: '\u05B4', sound: 'i', color: '#b5179e' },
  { id: 'holam', name: 'חוֹלָם', mark: '\u05B9', sound: 'o', color: '#43aa8b' },
  { id: 'shuruk', name: 'שׁוּרוּק / קֻבּוּץ', mark: '\u05BB', sound: 'u', color: '#f72585' },
  { id: 'shva', name: 'שְׁוָא', mark: '\u05B0', sound: 'shva', color: '#7209b7' },
];

export const VOWEL_BY_ID: Record<VowelId, Vowel> = Object.fromEntries(
  VOWELS.map((v) => [v.id, v]),
) as Record<VowelId, Vowel>;

export const ALL_VOWEL_IDS: VowelId[] = VOWELS.map((v) => v.id);
