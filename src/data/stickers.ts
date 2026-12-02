/** Sticker prizes – one unlocked every STARS_PER_STICKER stars. */
export interface Sticker {
  emoji: string;
  name: string;
}

export const STICKERS: Sticker[] = [
  { emoji: '🦄', name: 'חַד־קֶרֶן' },
  { emoji: '🌈', name: 'קֶשֶׁת' },
  { emoji: '🐬', name: 'דּוּלְפִין' },
  { emoji: '🦋', name: 'פַּרְפַּר' },
  { emoji: '🍭', name: 'סוּכָּרִיָּה' },
  { emoji: '🌻', name: 'חַמָּנִית' },
  { emoji: '🐞', name: 'פַּרַּת מֹשֶׁה' },
  { emoji: '🎀', name: 'סֶרֶט' },
  { emoji: '🧁', name: 'קַפְּקֵיק' },
  { emoji: '🐼', name: 'פַּנְדָּה' },
  { emoji: '🚀', name: 'חָלָלִית' },
  { emoji: '🎠', name: 'קָרוּסֵלָה' },
  { emoji: '🐙', name: 'תַּמָּנוּן' },
  { emoji: '🍉', name: 'אֲבַטִּיחַ' },
  { emoji: '🦊', name: 'שׁוּעָל' },
  { emoji: '🪁', name: 'עוּפִיפוֹן' },
  { emoji: '🐢', name: 'צָב' },
  { emoji: '🌟', name: 'כּוֹכָב' },
  { emoji: '🎨', name: 'צְבָעִים' },
  { emoji: '🦖', name: 'דִּינוֹזָאוּר' },
  { emoji: '🐨', name: 'קוֹאָלָה' },
  { emoji: '🍩', name: 'דוֹנַט' },
  { emoji: '🎪', name: 'קִרְקָס' },
  { emoji: '🐳', name: 'לִוְיָתָן' },
  { emoji: '🌸', name: 'פֶּרַח' },
  { emoji: '🦒', name: 'גִּירָפָה' },
  { emoji: '🍓', name: 'תּוּת' },
  { emoji: '🐧', name: 'פִּינְגְּוִין' },
  { emoji: '🎈', name: 'בַּלּוֹן' },
  { emoji: '👑', name: 'כֶּתֶר' },
];

export const stickerNeed = (index: number, per = 10) => (index + 1) * per;
