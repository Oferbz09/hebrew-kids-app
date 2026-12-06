/**
 * Phonetic respellings for the Web Speech fallback only.
 * Recorded clips still key off the original Hebrew text.
 * Used when a short word is consistently misread (e.g. טַס → "tus").
 */
const EXACT: Record<string, string> = {
  'טַס': 'טַאס',
  'טָס': 'טַאס',
  'טָסָה': 'טַאסָה',
  'טַסָּה': 'טַאסָה',
  'טַסִּים': 'טַאסִים',
  'דָּג': 'דַאג',
  'דַּג': 'דַאג',
  'דָּגָה': 'דַאגָה',
  'סַב': 'סַאב',
  'תַּם': 'תַאם',
  'תָּם': 'תַאם',
  'טַל': 'טַאל',
  'טַב': 'טַאב',
  'צָב': 'צַאב',
  'חַם': 'חַאם',
  'רַב': 'רַאב',
  'רָץ': 'רַאץ',
  'רָצָה': 'רַאצָה',
  'קַם': 'קַאם',
  'קָם': 'קַאם',
  'קָמָה': 'קַאמָה',
  'בָּא': 'בַא',
  'בָּאָה': 'בַאָה',
  'דָּן': 'דַאן',
  'דָּנָה': 'דַאנָה',
  'דָּנִי': 'דַאנִי',
  'גַּל': 'גַאל',
  'יָם': 'יַאם',
  'יָד': 'יַאד',
  'סַל': 'סַאל',
  'גַּן': 'גַאן',
};

/** Apply known overrides to a phrase, word by word (punctuation kept). */
export function speechPronunciation(text: string): string {
  return text.replace(/[^\s.,!?;:]+/g, (tok) => {
    const punct = tok.match(/^[^\u05D0-\u05EA]*|[^\u05D0-\u05EAa-zA-Z]*$/g) ?? [];
    const core = tok.replace(/^[^\u05D0-\u05EA]+|[^\u05D0-\u05EAa-zA-Z]+$/g, '');
    const spoken = EXACT[core];
    if (!spoken) return tok;
    const lead = punct[0] && !/[\u05D0-\u05EA]/.test(punct[0]) ? punct[0] : '';
    const trail = punct.length > 1 ? punct[punct.length - 1] : '';
    return `${lead}${spoken}${trail}`;
  });
}

export const PRONUNCIATION_OVERRIDES = EXACT;
