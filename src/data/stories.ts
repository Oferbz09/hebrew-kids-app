/**
 * Story bank. Each story is a list of pages; each page has an emoji
 * "illustration" and one or more fully vocalized sentences.
 * The nikud a story uses is detected automatically (lib/content.ts),
 * so the nikud filter always stays accurate. Optionally set `level` (1-3)
 * to control ordering.
 */
export interface StoryPage {
  emoji: string;
  text: string;
}
export interface Story {
  id: string;
  title: string;
  cover: string;
  level: 1 | 2 | 3;
  pages: StoryPage[];
}

export const STORIES: Story[] = [
  // ---------- level 1: kamatz + patach only ----------
  {
    id: 'abba-ba', title: 'אַבָּא בָּא', cover: '👨', level: 1,
    pages: [
      { emoji: '👨', text: 'אַבָּא בָּא.' },
      { emoji: '🏡', text: 'אַבָּא בָּא לַגַּן.' },
      { emoji: '☀️', text: 'בַּגַּן חַם.' },
      { emoji: '👧', text: 'דָּנָה רָצָה.' },
      { emoji: '🎵', text: 'אַבָּא שָׁר.' },
      { emoji: '😊', text: 'אַבָּא שָׂמַח!' },
    ],
  },
  {
    id: 'hadag', title: 'הַדָּג הַקָּטָן', cover: '🐟', level: 1,
    pages: [
      { emoji: '🌊', text: 'דָּג שָׁט בַּיָּם.' },
      { emoji: '🐟', text: 'הַדָּג קָטָן.' },
      { emoji: '💦', text: 'הַדָּג קָפַץ!' },
      { emoji: '☀️', text: 'בַּיָּם חַם.' },
      { emoji: '😊', text: 'הַדָּג שָׂמַח.' },
    ],
  },
  {
    id: 'ma-basal', title: 'מָה בַּסַּל?', cover: '🧺', level: 1,
    pages: [
      { emoji: '👴', text: 'סַבָּא בָּא.' },
      { emoji: '🧺', text: 'מָה בַּסַּל?' },
      { emoji: '🍌', text: 'בַּסַּל בָּנָנָה.' },
      { emoji: '🌴', text: 'בַּסַּל גַּם תָּמָר.' },
      { emoji: '👧', text: 'דָּנָה רָצָה לַסַּל!' },
    ],
  },
  {
    id: 'doda', title: 'שָׁלוֹם, דּוֹד!', cover: '🥛', level: 1,
    pages: [
      { emoji: '👨', text: 'דּוֹד בָּא.' },
      { emoji: '👋', text: 'שָׁלוֹם, דּוֹד!' },
      { emoji: '🥛', text: 'דּוֹד נָתַן כּוֹס חָלָב.' },
      { emoji: '❄️', text: 'חָלָב קַר.' },
      { emoji: '🙏', text: 'תּוֹדָה, דּוֹד!' },
      { emoji: '😊', text: 'דּוֹד שָׂמַח.' },
    ],
  },
  {
    id: 'hasus', title: 'הַסּוּס', cover: '🐴', level: 1,
    pages: [
      { emoji: '🐴', text: 'סוּס רָץ.' },
      { emoji: '🏡', text: 'הַסּוּס בָּא לַגַּן.' },
      { emoji: '🍓', text: 'בַּגַּן תּוּת.' },
      { emoji: '😋', text: 'הַסּוּס אָכַל תּוּת.' },
      { emoji: '💤', text: 'הַסּוּס נָח.' },
      { emoji: '⏰', text: 'קוּם, סוּס! קוּם!' },
    ],
  },
  {
    id: 'tsav-bagan', title: 'צָב בַּגַּן', cover: '🐢', level: 1,
    pages: [
      { emoji: '🐢', text: 'צָב בָּא.' },
      { emoji: '🏡', text: 'צָב בַּגַּן.' },
      { emoji: '🤏', text: 'הַצָּב קָטָן.' },
      { emoji: '🥬', text: 'הַצָּב אָכַל.' },
      { emoji: '😋', text: 'הַצָּב שָׂבַע.' },
      { emoji: '💤', text: 'הַצָּב נָח.' },
    ],
  },
  {
    id: 'hagamal', title: 'הַגָּמָל', cover: '🐫', level: 1,
    pages: [
      { emoji: '🐫', text: 'גָּמָל בָּא.' },
      { emoji: '🏃', text: 'הַגָּמָל רָץ.' },
      { emoji: '☀️', text: 'לַגָּמָל חַם.' },
      { emoji: '💧', text: 'הַגָּמָל שָׁתָה.' },
      { emoji: '💤', text: 'הַגָּמָל נָח.' },
      { emoji: '👧', text: 'דָּנָה עַל הַגָּמָל!' },
    ],
  },
  // ---------- level 1-2: adding hirik ----------
  {
    id: 'hapil', title: 'הַפִּיל', cover: '🐘', level: 1,
    pages: [
      { emoji: '🐘', text: 'פִּיל בַּגַּן.' },
      { emoji: '💧', text: 'הַפִּיל שָׁתָה מַיִם.' },
      { emoji: '🧊', text: 'הַמַּיִם קָרִים.' },
      { emoji: '👧', text: 'דִּינָה בָּאָה.' },
      { emoji: '🎵', text: 'דִּינָה שָׁרָה לַפִּיל.' },
      { emoji: '😊', text: 'הַפִּיל שָׂמַח!' },
    ],
  },
  {
    id: 'michal-bayam', title: 'מִיכַל בַּיָּם', cover: '🏖️', level: 1,
    pages: [
      { emoji: '🏖️', text: 'מִיכַל בַּיָּם.' },
      { emoji: '☀️', text: 'הַיָּם חַם.' },
      { emoji: '🌊', text: 'גַּלִּים בָּאִים.' },
      { emoji: '🏊‍♀️', text: 'מִיכַל שָׁטָה.' },
      { emoji: '👨', text: 'מִי בָּא? אַבָּא בָּא!' },
      { emoji: '🎶', text: 'אַבָּא שָׁר, מִיכַל שָׁרָה.' },
    ],
  },
  // ---------- level 2: tsere + segol ----------
  {
    id: 'erez', title: 'אֶרֶז וְהַכֶּלֶב', cover: '🐕', level: 2,
    pages: [
      { emoji: '👦', text: 'אֶרֶז בַּגַּן.' },
      { emoji: '🐕', text: 'אֶרֶז רָאָה כֶּלֶב.' },
      { emoji: '🗯️', text: 'הַכֶּלֶב נָבַח: הַב!' },
      { emoji: '🪵', text: 'אֶרֶז זָרַק מַקֵּל.' },
      { emoji: '🏃', text: 'הַכֶּלֶב רָץ אֶל הַמַּקֵּל.' },
      { emoji: '🌟', text: 'אֵיזֶה כֶּלֶב חָכָם!' },
    ],
  },
  {
    id: 'ela', title: 'הַכֶּלֶב שֶׁל אֵלָה', cover: '🐶', level: 2,
    pages: [
      { emoji: '👧', text: 'אֵלָה בַּגַּן.' },
      { emoji: '🐶', text: 'הַכֶּלֶב שֶׁל אֵלָה בַּגַּן.' },
      { emoji: '🏃', text: 'הַכֶּלֶב רָץ.' },
      { emoji: '🗯️', text: 'הַכֶּלֶב נָבַח: הַב הַב!' },
      { emoji: '💧', text: 'אֵלָה מֵבִיאָה מַיִם.' },
      { emoji: '🥣', text: 'הַכֶּלֶב שָׁתָה.' },
      { emoji: '💖', text: 'אֵיזֶה כֶּלֶב חָמַד!' },
    ],
  },
  {
    id: 'hashemesh', title: 'הַשֶּׁמֶשׁ', cover: '☀️', level: 2,
    pages: [
      { emoji: '☀️', text: 'שֶׁמֶשׁ בַּשָּׁמַיִם.' },
      { emoji: '🔥', text: 'הַשֶּׁמֶשׁ חַמָּה.' },
      { emoji: '👦', text: 'גִּיל יָצָא לֶחָצֵר.' },
      { emoji: '🌸', text: 'גִּיל רָאָה פֶּרַח.' },
      { emoji: '🌷', text: 'הַפֶּרַח יָפֶה.' },
      { emoji: '💧', text: 'גִּיל שָׁתָה מַיִם קָרִים.' },
      { emoji: '😄', text: 'גִּיל שָׂמֵחַ!' },
    ],
  },
  // ---------- level 2: holam / shuruk ----------
  {
    id: 'hakof', title: 'הַקּוֹף', cover: '🐒', level: 2,
    pages: [
      { emoji: '🌳', text: 'קוֹף עַל הָעֵץ.' },
      { emoji: '🍌', text: 'הַקּוֹף אוֹכֵל בָּנָנָה.' },
      { emoji: '🐒', text: 'הוֹפּ! הוֹפּ! הַקּוֹף קוֹפֵץ.' },
      { emoji: '😂', text: 'הַקּוֹף צוֹחֵק.' },
      { emoji: '👋', text: 'שָׁלוֹם, קוֹף!' },
    ],
  },
  {
    id: 'hatapuach', title: 'הַתַּפּוּחַ', cover: '🍎', level: 2,
    pages: [
      { emoji: '🍎', text: 'תַּפּוּחַ אָדֹם עַל הָעֵץ.' },
      { emoji: '👦', text: 'נוֹעָם רוֹצֶה אֶת הַתַּפּוּחַ.' },
      { emoji: '🌳', text: 'הָעֵץ גָּבוֹהַּ.' },
      { emoji: '🦘', text: 'נוֹעָם קוֹפֵץ.' },
      { emoji: '💥', text: 'בּוּם! הַתַּפּוּחַ נָפַל.' },
      { emoji: '😋', text: 'נוֹעָם אוֹכֵל אֶת הַתַּפּוּחַ.' },
      { emoji: '🍯', text: 'הַתַּפּוּחַ מָתוֹק!' },
    ],
  },
  // ---------- level 3: all nikud including shva ----------
  {
    id: 'yom-huledet', title: 'יוֹם הֻלֶּדֶת', cover: '🎂', level: 3,
    pages: [
      { emoji: '🎉', text: 'הַיּוֹם יוֹם הֻלֶּדֶת שֶׁל מִיָּה.' },
      { emoji: '🎂', text: 'יֵשׁ עוּגָה גְּדוֹלָה.' },
      { emoji: '🕯️', text: 'עַל הָעוּגָה שִׁשָּׁה נֵרוֹת.' },
      { emoji: '🎶', text: 'כֻּלָּם שָׁרִים: הַיּוֹם יוֹם הֻלֶּדֶת!' },
      { emoji: '🌬️', text: 'מִיָּה מְכַבָּה אֶת הַנֵּרוֹת.' },
      { emoji: '🥳', text: 'מַזָּל טוֹב, מִיָּה!' },
    ],
  },
  {
    id: 'hageshem', title: 'הַגֶּשֶׁם', cover: '🌧️', level: 3,
    pages: [
      { emoji: '🌧️', text: 'יוֹרֵד גֶּשֶׁם.' },
      { emoji: '💧', text: 'טִיף, טִיף, טִיף.' },
      { emoji: '🧥', text: 'עוֹמֶר לוֹבֵשׁ מְעִיל.' },
      { emoji: '☂️', text: 'עוֹמֶר לוֹקֵחַ מִטְרִיָּה.' },
      { emoji: '💦', text: 'עוֹמֶר קוֹפֵץ בַּשְּׁלוּלִית.' },
      { emoji: '🌈', text: 'אַחֲרֵי הַגֶּשֶׁם יֵשׁ קֶשֶׁת!' },
    ],
  },
  {
    id: 'mitzi', title: 'הֶחָתוּל מִיצִי', cover: '🐱', level: 3,
    pages: [
      { emoji: '👧', text: 'לְנוֹגָה יֵשׁ חָתוּל.' },
      { emoji: '🐱', text: 'שֵׁם הֶחָתוּל: מִיצִי.' },
      { emoji: '🥛', text: 'מִיצִי אוֹהֵב חָלָב.' },
      { emoji: '😴', text: 'מִיצִי יָשֵׁן עַל הַכָּרִית.' },
      { emoji: '🗯️', text: 'מִיצִי עוֹשֶׂה: מְיָאוּ!' },
      { emoji: '🤗', text: 'נוֹגָה מְלַטֶּפֶת אֶת מִיצִי.' },
    ],
  },
  {
    id: 'savta-garden', title: 'הַגַּן שֶׁל סַבְתָּא', cover: '👵', level: 3,
    pages: [
      { emoji: '👵', text: 'לְסַבְתָּא יֵשׁ גַּן גָּדוֹל.' },
      { emoji: '🍅', text: 'בַּגַּן יֵשׁ עַגְבָנִיּוֹת וּמְלָפְפוֹנִים.' },
      { emoji: '🌷', text: 'אֲנִי וְסַבְתָּא מַשְׁקוֹת אֶת הַפְּרָחִים.' },
      { emoji: '🐝', text: 'דְּבוֹרָה עָפָה מִפֶּרַח לְפֶרַח.' },
      { emoji: '🤗', text: 'סַבְתָּא מְחַבֶּקֶת אוֹתִי.' },
    ],
  },
  {
    id: 'parpar', title: 'הַפַּרְפַּר', cover: '🦋', level: 3,
    pages: [
      { emoji: '🦋', text: 'פַּרְפַּר קָטָן עָף.' },
      { emoji: '🌈', text: 'הַפַּרְפַּר צִבְעוֹנִי.' },
      { emoji: '🌸', text: 'הוּא נָח עַל פֶּרַח.' },
      { emoji: '👧', text: 'רוֹנִי רוֹאָה אֶת הַפַּרְפַּר.' },
      { emoji: '🤫', text: 'רוֹנִי לוֹחֶשֶׁת: שָׁלוֹם, פַּרְפַּר!' },
      { emoji: '☁️', text: 'הַפַּרְפַּר עָף לַשָּׁמַיִם.' },
    ],
  },
  {
    id: 'school', title: 'בְּבֵית הַסֵּפֶר', cover: '🏫', level: 3,
    pages: [
      { emoji: '🏫', text: 'הַיּוֹם אֲנִי הוֹלֶכֶת לְבֵית הַסֵּפֶר.' },
      { emoji: '🎒', text: 'יֵשׁ לִי יַלְקוּט חָדָשׁ.' },
      { emoji: '👫', text: 'בַּכִּתָּה יֵשׁ הַרְבֵּה יְלָדִים.' },
      { emoji: '👩‍🏫', text: 'הַמּוֹרָה אוֹמֶרֶת: בֹּקֶר טוֹב!' },
      { emoji: '🔤', text: 'אֲנִי לוֹמֶדֶת אוֹתִיּוֹת.' },
      { emoji: '📖', text: 'אֲנִי כְּבָר יוֹדַעַת לִקְרֹא!' },
    ],
  },
  {
    id: 'tortoise', title: 'הַצָּב וְהָאַרְנָב', cover: '🐢', level: 3,
    pages: [
      { emoji: '🏁', text: 'צָב וְאַרְנָב עוֹשִׂים מֵרוֹץ.' },
      { emoji: '🐇', text: 'הָאַרְנָב רָץ מַהֵר.' },
      { emoji: '🐢', text: 'הַצָּב הוֹלֵךְ לְאַט.' },
      { emoji: '😴', text: 'הָאַרְנָב עָיֵף וְנִרְדָּם.' },
      { emoji: '🐢', text: 'הַצָּב מַמְשִׁיךְ לָלֶכֶת.' },
      { emoji: '🏆', text: 'הַצָּב מַגִּיעַ רִאשׁוֹן!' },
    ],
  },
  {
    id: 'good-night', title: 'לַיְלָה טוֹב', cover: '🌙', level: 3,
    pages: [
      { emoji: '🌇', text: 'הַשֶּׁמֶשׁ שׁוֹקַעַת.' },
      { emoji: '🌙', text: 'בַּשָּׁמַיִם יֵשׁ יָרֵחַ וְכוֹכָבִים.' },
      { emoji: '🛏️', text: 'אֲנִי בַּמִּטָּה.' },
      { emoji: '📖', text: 'אִמָּא מְסַפֶּרֶת לִי סִפּוּר.' },
      { emoji: '😘', text: 'אַבָּא נוֹתֵן לִי נְשִׁיקָה.' },
      { emoji: '💤', text: 'לַיְלָה טוֹב!' },
    ],
  },
];
