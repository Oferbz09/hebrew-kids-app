/**
 * מִלִּים מוּכָּרוֹת – "sight words", like the school reading method.
 * Short, very frequent function words that a child learns as whole words.
 * They may appear in any story whatever nikud the parent selected (the practice filter
 * ignores them), because natural Hebrew is impossible without them.
 */
export interface SightWord {
  word: string;
  /** short gloss for parents */
  gloss: string;
}

export const SIGHT_WORDS: SightWord[] = [
  { word: 'אֲנִי', gloss: 'I' },
  { word: 'אַתָּה', gloss: 'you (m.)' },
  { word: 'אַתְּ', gloss: 'you (f.)' },
  { word: 'הוּא', gloss: 'he / it' },
  { word: 'הִיא', gloss: 'she / it' },
  { word: 'אֲנַחְנוּ', gloss: 'we' },
  { word: 'הֵם', gloss: 'they (m.)' },
  { word: 'הֵן', gloss: 'they (f.)' },
  { word: 'זֶה', gloss: 'this (m.)' },
  { word: 'זֹאת', gloss: 'this (f.)' },
  { word: 'לֹא', gloss: 'no / not' },
  { word: 'כֵּן', gloss: 'yes' },
  { word: 'גַּם', gloss: 'also' },
  { word: 'יֵשׁ', gloss: 'there is' },
  { word: 'אֵין', gloss: 'there is no' },
  { word: 'שֶׁל', gloss: 'of' },
  { word: 'אֶל', gloss: 'to' },
  { word: 'אֶת', gloss: '(object marker)' },
  { word: 'עִם', gloss: 'with' },
  { word: 'עַל', gloss: 'on' },
  { word: 'מִי', gloss: 'who' },
  { word: 'מָה', gloss: 'what' },
  { word: 'אֵיפֹה', gloss: 'where' },
  { word: 'לָמָּה', gloss: 'why' },
  { word: 'הִנֵּה', gloss: 'here is' },
  { word: 'טוֹב', gloss: 'good' },
  { word: 'כָּל', gloss: 'all / every' },
  { word: 'אוֹ', gloss: 'or' },
  { word: 'כִּי', gloss: 'because' },
  { word: 'אֲבָל', gloss: 'but' },
  { word: 'רַק', gloss: 'only' },
  { word: 'עוֹד', gloss: 'more / again' },
  { word: 'אָז', gloss: 'then' },
  { word: 'פֹּה', gloss: 'here' },
  { word: 'שָׁם', gloss: 'there' },
  { word: 'מְאֹד', gloss: 'very' },
  { word: 'מְאוֹד', gloss: 'very' },
  { word: 'לִי', gloss: 'to me' },
  { word: 'לוֹ', gloss: 'to him' },
  { word: 'לָהּ', gloss: 'to her' },
  { word: 'אִם', gloss: 'if' },
  { word: 'כָּךְ', gloss: 'like this' },
  { word: 'עַכְשָׁו', gloss: 'now' },
];
