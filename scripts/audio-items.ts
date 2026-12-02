/**
 * Every text the app can speak → the items to record.
 * One item = one recording (`speech` is what the voice reads) that can serve several keys
 * (e.g. בָּ and בַּ sound the same; the bare letter ב plays the letter name בֵּית).
 */
import { LETTERS } from '../src/data/letters';
import { VOWELS, type VowelId } from '../src/data/nikud';
import { WORDS } from '../src/data/words';
import { STORIES } from '../src/data/stories';
import { allPhraseTexts } from '../src/data/phrases';
import { MASCOT } from '../src/config';
import { syllable, syllableSpeech } from '../src/lib/hebrew';
import { sentencesFor } from '../src/lib/content';
import { audioKey } from '../src/lib/audioKey';

export interface AudioItem {
  speech: string;
  keys: string[];
  kind: 'letter' | 'vowel' | 'syllable' | 'word' | 'page' | 'sentence' | 'phrase';
  /** store per-word timings (read-along highlight / tap a word) */
  timings?: boolean;
}

/** syllables that sound the same share one recording */
const SOUND: Record<VowelId, string> = {
  kamatz: 'a', patach: 'a', tsere: 'e', segol: 'e', shva: 'e', hirik: 'i', holam: 'o', shuruk: 'u',
};
const SOUND_SPEECH_VOWEL: Record<string, VowelId> = { a: 'kamatz', e: 'tsere', i: 'hirik', o: 'holam', u: 'shuruk' };

export function audioItems(): AudioItem[] {
  const items = new Map<string, AudioItem>();
  const add = (speech: string, kind: AudioItem['kind'], keys: string[] = [speech], timings = false) => {
    const k = audioKey(speech);
    const cur = items.get(k);
    if (cur) {
      for (const x of keys.map(audioKey)) if (!cur.keys.includes(x)) cur.keys.push(x);
      cur.timings ||= timings;
    } else items.set(k, { speech, kind, keys: [...new Set(keys.map(audioKey))], timings });
  };

  for (const l of LETTERS) {
    add(l.name, 'letter', [l.name, ...(l.isFinal ? [] : [l.id])]);
    add(l.example.word, 'word');
  }
  for (const v of VOWELS) add(v.name, 'vowel');
  for (const l of LETTERS.filter((x) => !x.isFinal)) {
    const groups = new Map<string, string[]>();
    for (const v of VOWELS) {
      const s = SOUND[v.id];
      groups.set(s, [...(groups.get(s) ?? []), syllable(l.id, v.id)]);
    }
    for (const [s, keys] of groups) add(syllableSpeech(l.id, SOUND_SPEECH_VOWEL[s]), 'syllable', keys);
  }
  for (const w of WORDS) add(w.word, 'word');
  for (const p of allPhraseTexts()) add(p, 'phrase');
  add(`שָׁלוֹם! אֲנִי ${MASCOT.name}!`, 'phrase');
  add('שָׁלוֹם! בּוֹאוּ נִקְרָא יַחַד.', 'phrase');
  for (const s of STORIES) for (const p of s.pages) add(p.text, 'page', [p.text], true);
  const all: VowelId[] = VOWELS.map((v) => v.id);
  for (const s of sentencesFor(all, 0)) add(s.text, 'sentence', [s.text], true);
  return [...items.values()];
}
