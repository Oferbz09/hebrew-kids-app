/**
 * What the mascot says – fully vocalized, in three forms:
 * girl (addressing a girl), boy (addressing a boy), neutral (gender-neutral wording).
 * A plain string means the same text fits everyone.
 * The owl herself is female ("אֲנִי שְׂמֵחָה").
 */
import { MASCOT } from '../config';
import type { Gender } from '../state/store';

export type Gendered = string | { girl: string; boy: string; neutral: string };
const g = (girl: string, boy: string, neutral: string): Gendered => ({ girl, boy, neutral });

export const PHRASES = {
  greet: [`שָׁלוֹם! אֲנִי ${MASCOT.name}!`],
  homeHint: ['מָה נִלְמַד הַיּוֹם?'],
  letsLearn: [g('בּוֹאִי נִלְמַד יַחַד!', 'בּוֹא נִלְמַד יַחַד!', 'בּוֹאוּ נִלְמַד יַחַד!')],
  letsWrite: [g('בּוֹאִי נִכְתֹּב', 'בּוֹא נִכְתֹּב', 'בּוֹאוּ נִכְתֹּב')],
  success: [
    'כָּל הַכָּבוֹד!',
    'מְצֻיָּן!',
    'יָפֶה מְאוֹד!',
    'נָכוֹן!',
    'וָואוּ! אֵיזֶה יֹפִי!',
    g('אַתְּ אַלּוּפָה!', 'אַתָּה אַלּוּף!', 'אֵיזוֹ הַצְלָחָה!'),
    g('הִצְלַחְתְּ!', 'הִצְלַחְתָּ!', 'הַצְלָחָה!'),
  ],
  gentle: [
    'כִּמְעַט! נְנַסֶּה שׁוּב?',
    'טָעֻיּוֹת עוֹזְרוֹת לִלְמֹד!',
    g('לֹא נוֹרָא, נַסִּי שׁוּב!', 'לֹא נוֹרָא, נַסֵּה שׁוּב!', 'לֹא נוֹרָא, עוֹד נִסָּיוֹן!'),
    g('אֲנִי אִתָּךְ, נְנַסֶּה יַחַד!', 'אֲנִי אִתְּךָ, נְנַסֶּה יַחַד!', 'נְנַסֶּה יַחַד!'),
    g('עוֹד פַּעַם, אַתְּ יְכוֹלָה!', 'עוֹד פַּעַם, אַתָּה יָכוֹל!', 'עוֹד פַּעַם, זֶה יַצְלִיחַ!'),
  ],
  roundDone: [
    g('סִיַּמְתְּ! קִבַּלְתְּ כּוֹכָבִים!', 'סִיַּמְתָּ! קִבַּלְתָּ כּוֹכָבִים!', 'סִבּוּב שָׁלֵם! הִנֵּה כּוֹכָבִים!'),
    g('אֲנִי כָּל כָּךְ גֵּאָה בָּךְ!', 'אֲנִי כָּל כָּךְ גֵּאָה בְּךָ!', 'אֵיזֶה יֹפִי שֶׁל עֲבוֹדָה!'),
    g('אַתְּ כּוֹכֶבֶת!', 'אַתָּה כּוֹכָב!', 'כָּל הַכָּבוֹד!'),
  ],
  traceStart: ['מַתְחִילִים בַּנְּקֻדָּה הַיְּרֻקָּה'],
  traceOff: ['נִשָּׁאֲרִים עַל הַקַּו', 'מַתְחִילִים בַּנְּקֻדָּה הַיְּרֻקָּה'],
  traceStroke: ['יָפֶה! עַכְשָׁו הַקַּו הַבָּא', 'מְצֻיָּן! מַמְשִׁיכִים'],
  storyDone: ['אֵיזֶה סִפּוּר יָפֶה!', g('קָרָאת סִפּוּר שָׁלֵם!', 'קָרָאתָ סִפּוּר שָׁלֵם!', 'עוֹד סִפּוּר שָׁלֵם!')],
  chapterUnlocked: ['פֶּרֶק חָדָשׁ נִפְתַּח!'],
  sticker: [g('קִבַּלְתְּ מַדְבֵּקָה חֲדָשָׁה!', 'קִבַּלְתָּ מַדְבֵּקָה חֲדָשָׁה!', 'מַדְבֵּקָה חֲדָשָׁה!')],
  levelUp: [g('עָלִית שָׁלָב!', 'עָלִיתָ שָׁלָב!', 'שָׁלָב חָדָשׁ!')],
  findIt: ['אֵיפֹה זֶה?'],
  howPrizes: ['כָּל כּוֹכָב מְקָרֵב מַדְבֵּקָה!'],
} satisfies Record<string, Gendered[]>;

export type PhraseKey = keyof typeof PHRASES;

export const resolve = (p: Gendered, gender: Gender) => (typeof p === 'string' ? p : p[gender]);

/** Every distinct phrase text (all genders) – used by the audio generator & content check. */
export const allPhraseTexts = (): string[] =>
  [...new Set(Object.values(PHRASES).flatMap((list) => list.flatMap((p) => (typeof p === 'string' ? [p] : [p.girl, p.boy, p.neutral]))))];
