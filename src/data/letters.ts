/**
 * The Hebrew alphabet (22 letters + 5 final forms).
 *
 * `strokes` are SVG path strings in a 100×100 box used for the tracing
 * exercise (print letters, "כְּתַב דְּפוּס"). Each string is one stroke,
 * drawn in order, starting at the path's first point.
 * Guide lines: top ≈ y18, baseline ≈ y84, descender ≈ y98, ascender (ל) ≈ y6.
 */
export interface Letter {
  id: string; // the letter itself, e.g. "ב"
  name: string; // vocalized letter name
  isFinal?: boolean;
  example: { word: string; emoji: string };
  strokes: string[];
}

export const LETTERS: Letter[] = [
  { id: 'א', name: 'אָלֶף', example: { word: 'אַרְיֵה', emoji: '🦁' },
    strokes: ['M28 18 L74 84', 'M72 18 Q72 44 54 50', 'M46 54 Q28 58 28 84'] },
  { id: 'ב', name: 'בֵּית', example: { word: 'בָּנָנָה', emoji: '🍌' },
    strokes: ['M24 18 H68 Q78 18 78 28 V80', 'M88 82 H16'] },
  { id: 'ג', name: 'גִּימֶל', example: { word: 'גָּמָל', emoji: '🐫' },
    strokes: ['M40 18 H56 Q64 18 64 28 V84', 'M64 58 L40 84'] },
  { id: 'ד', name: 'דָּלֶת', example: { word: 'דָּג', emoji: '🐟' },
    strokes: ['M18 20 H84', 'M70 20 V84'] },
  { id: 'ה', name: 'הֵא', example: { word: 'הַר', emoji: '⛰️' },
    strokes: ['M20 18 H70 Q80 18 80 28 V84', 'M28 42 V84'] },
  { id: 'ו', name: 'וָו', example: { word: 'וֶרֶד', emoji: '🌹' },
    strokes: ['M42 20 Q56 16 58 28 V84'] },
  { id: 'ז', name: 'זַיִן', example: { word: 'זֶבְּרָה', emoji: '🦓' },
    strokes: ['M30 20 H70', 'M52 20 V84'] },
  { id: 'ח', name: 'חֵית', example: { word: 'חָתוּל', emoji: '🐱' },
    strokes: ['M22 18 H70 Q80 18 80 28 V84', 'M26 18 V84'] },
  { id: 'ט', name: 'טֵית', example: { word: 'טַוָּס', emoji: '🦚' },
    strokes: ['M48 42 Q50 22 66 22 Q78 24 78 40 V72 Q78 84 66 84 H34 Q22 84 22 72 V20'] },
  { id: 'י', name: 'יוֹד', example: { word: 'יָד', emoji: '✋' },
    strokes: ['M42 20 Q58 16 58 30 Q58 42 46 50'] },
  { id: 'כ', name: 'כַּף', example: { word: 'כֶּלֶב', emoji: '🐶' },
    strokes: ['M22 18 H62 Q80 18 80 36 V66 Q80 84 62 84 H22'] },
  { id: 'ך', name: 'כַּף סוֹפִית', isFinal: true, example: { word: 'מֶלֶךְ', emoji: '🤴' },
    strokes: ['M22 18 H68 Q78 18 78 28 V98'] },
  { id: 'ל', name: 'לָמֶד', example: { word: 'לִימוֹן', emoji: '🍋' },
    strokes: ['M28 6 V34 H68 Q80 34 76 46 L58 84'] },
  { id: 'מ', name: 'מֵם', example: { word: 'מַיִם', emoji: '💧' },
    strokes: ['M22 18 L32 30 V84', 'M36 34 Q50 18 68 18 Q80 18 80 30 V84 H32'] },
  { id: 'ם', name: 'מֵם סוֹפִית', isFinal: true, example: { word: 'יָם', emoji: '🌊' },
    strokes: ['M22 18 H70 Q80 18 80 28 V74 Q80 84 70 84 H22 V18'] },
  { id: 'נ', name: 'נוּן', example: { word: 'נָחָשׁ', emoji: '🐍' },
    strokes: ['M40 18 H54 Q64 18 64 28 V84 H30'] },
  { id: 'ן', name: 'נוּן סוֹפִית', isFinal: true, example: { word: 'בָּלוֹן', emoji: '🎈' },
    strokes: ['M42 18 H56 V98'] },
  { id: 'ס', name: 'סָמֶךְ', example: { word: 'סוּס', emoji: '🐴' },
    strokes: ['M22 18 H70 Q80 18 80 30 V64 Q80 84 58 84 H44 Q22 84 22 64 V18'] },
  { id: 'ע', name: 'עַיִן', example: { word: 'עַכְבָּר', emoji: '🐭' },
    strokes: ['M74 18 L66 68 Q60 84 24 86', 'M26 18 L50 62'] },
  { id: 'פ', name: 'פֵּא', example: { word: 'פִּיל', emoji: '🐘' },
    strokes: ['M22 18 H62 Q80 18 80 36 V66 Q80 84 62 84 H22', 'M34 18 V42 H52'] },
  { id: 'ף', name: 'פֵּא סוֹפִית', isFinal: true, example: { word: 'אַף', emoji: '👃' },
    strokes: ['M22 18 H66 Q78 18 78 28 V98', 'M34 18 V42 H52'] },
  { id: 'צ', name: 'צָדִי', example: { word: 'צָב', emoji: '🐢' },
    strokes: ['M74 18 Q74 44 54 52', 'M26 18 L66 72 Q70 84 58 84 H20'] },
  { id: 'ץ', name: 'צָדִי סוֹפִית', isFinal: true, example: { word: 'עֵץ', emoji: '🌳' },
    strokes: ['M28 18 Q34 40 54 50', 'M72 18 Q74 46 56 56 V98'] },
  { id: 'ק', name: 'קוֹף', example: { word: 'קוֹף', emoji: '🐒' },
    strokes: ['M22 18 H68 Q80 18 80 32 Q80 54 62 62', 'M28 36 V98'] },
  { id: 'ר', name: 'רֵישׁ', example: { word: 'רַכֶּבֶת', emoji: '🚂' },
    strokes: ['M20 18 H66 Q78 18 78 30 V84'] },
  { id: 'ש', name: 'שִׁין', example: { word: 'שֶׁמֶשׁ', emoji: '☀️' },
    strokes: ['M78 18 V70 Q78 84 64 84 H36 Q22 84 22 70 V18', 'M50 18 V62'] },
  { id: 'ת', name: 'תָּו', example: { word: 'תַּפּוּחַ', emoji: '🍎' },
    strokes: ['M18 18 H70 Q80 18 80 28 V84', 'M32 18 V80 Q32 84 24 84'] },
];

/** Base letters (no final forms) – used for syllables / nikud practice. */
export const BASE_LETTERS = LETTERS.filter((l) => !l.isFinal);

export const LETTER_BY_ID: Record<string, Letter> = Object.fromEntries(
  LETTERS.map((l) => [l.id, l]),
);
