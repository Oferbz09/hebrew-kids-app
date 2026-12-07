/**
 * Recordings that must not play any more, keyed by audioKey(text).
 * The mascot was renamed from פּוּפָּה הַיַּנְשׁוּפָה to לוּלוּ הַשׁוּעָלָה; the old greeting
 * recording says the old name, so it is ignored and the line falls back to Web Speech
 * with the new text. (Re-recording is a later, separate step.)
 */
export const RETIRED_AUDIO_KEYS: ReadonlySet<string> = new Set([
  'שָׁלוֹם! אֲנִי פּוּפָּה הַיַּנְשׁוּפָה',
]);
