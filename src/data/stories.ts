/**
 * Story bank (aggregator).
 *
 * - SERIES: serialized stories with chapters (a series can come in several nikud variants).
 * - Short stories: one-chapter readers.
 *
 * Every story is a real mini-plot (start → problem → way out → ending) written by hand in
 * natural, grammatical, fully vocalized Hebrew. Levels differ clearly:
 *   L1 – sentences of 2–4 words (rarely 5), 6–8 short pages
 *   L2 – sentences of 4–7 words, two sentences per page
 *   L3 – sentences of 6–11 words with connectors (כִּי / אֲבָל / אַחֲרֵי), a fuller plot
 * Sight words (src/data/sightWords.ts) may appear whatever nikud is selected.
 * Page checks are hand-written (`ask`) so a question always matches its page.
 * Content rules are enforced by scripts/check-content.ts.
 */
export type { SceneId, StoryAsk, StoryPage, StoryQuiz, Story, Series } from './storyKit';
import type { Series, Story } from './storyKit';
import { L1A } from './stories/l1a';
import { L1B } from './stories/l1b';
import { L2 } from './stories/l2';
import { L3 } from './stories/l3';

export const SERIES: Series[] = [
  { id: 'tsav', title: 'הַצָּב הַקָּטָן', cover: '🐢', group: 'tsav', variant: 'קָמָץ וּפַתָּח' },
  { id: 'tsav-plus', title: 'הַצָּב הַקָּטָן', cover: '🐢', group: 'tsav', variant: 'כָּל הַנִּקּוּד' },
  { id: 'pili', title: 'פִּילִי', cover: '🐘', group: 'pili' },
  { id: 'koko', title: 'קוֹקוֹ הַקּוֹף', cover: '🐒', group: 'koko' },
  { id: 'boni', title: 'בּוֹנִי הַכֶּלֶב', cover: '🐶', group: 'boni' },
  { id: 'pupa', title: 'פּוּפָּה הַיַּנְשׁוּפָה', cover: '🦉', group: 'pupa' },
  { id: 'moon', title: 'הַמַּסָּע לַיָּרֵחַ', cover: '🚀', group: 'moon' },
  { id: 'dana', title: 'דָּנָה וְאַבָּא', cover: '👧', group: 'dana' },
  { id: 'saba', title: 'סַבָּא וְהַסַּל', cover: '👴', group: 'saba' },
  { id: 'mayim', title: 'מִיכַל בַּיָּם', cover: '🌊', group: 'mayim' },
  { id: 'sus', title: 'הַסּוּס שֶׁל רָם', cover: '🐴', group: 'sus' },
];

export const STORIES: Story[] = [...L1A, ...L1B, ...L2, ...L3];
