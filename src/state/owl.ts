import { useSyncExternalStore } from 'react';
import { speak } from '../audio/speech';
import { pick } from '../lib/hebrew';
import { PHRASES, resolve, type PhraseKey } from '../data/phrases';
import { getState } from './store';

export type OwlMood = 'idle' | 'wave' | 'happy' | 'encourage' | 'think' | 'confused';
export interface OwlState {
  text: string | null;
  mood: OwlMood;
  key: number;
  /** last thing said on this screen – repeated when the owl is tapped */
  last: { text: string; speech: string } | null;
}

let owl: OwlState = { text: null, mood: 'idle', key: 0, last: null };
const listeners = new Set<() => void>();
let hideTimer: ReturnType<typeof setTimeout> | undefined;

function set(next: OwlState) {
  owl = next;
  listeners.forEach((l) => l());
}

export function useOwl(): OwlState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => owl,
  );
}

/**
 * Make the owl say something (speech bubble + voice).
 * `text` is the vocalized phrase (also the recording key); `withName` optionally prefixes the child's name
 * in the bubble (and in the synthesized voice when no recording exists).
 */
export function owlSay(text: string, mood: OwlMood = 'happy', opts: { speak?: boolean; ms?: number; withName?: boolean } = {}) {
  clearTimeout(hideTimer);
  const name = getState().profile.name.trim();
  const shown = opts.withName && name ? `${name}, ${text}` : text;
  set({ text: shown, mood, key: owl.key + 1, last: { text, speech: shown } });
  if (opts.speak !== false && getState().settings.owlSpeaks) void speak(text, { speechText: shown });
  hideTimer = setTimeout(() => set({ ...owl, text: null, mood: 'idle' }), opts.ms ?? 3200);
}

/** A phrase from the bank in the right gender form. */
export function phrase(key: PhraseKey): string {
  return resolve(pick(PHRASES[key] as never[]), getState().profile.gender);
}
export function phraseFirst(key: PhraseKey): string {
  return resolve(PHRASES[key][0], getState().profile.gender);
}

let praiseCount = 0;
export const owlPraise = () => owlSay(phrase('success'), 'happy', { withName: ++praiseCount % 4 === 0 });
export const owlEncourage = () => owlSay(phrase('gentle'), 'encourage');

/** Tap on the owl: a short wiggle and – if there is one – repeat what she said last on this screen. */
export function owlTap() {
  clearTimeout(hideTimer);
  const last = owl.last;
  set({ ...owl, mood: 'encourage', key: owl.key + 1, text: last?.speech ?? null });
  if (last && getState().settings.owlSpeaks) void speak(last.text, { speechText: last.speech });
  hideTimer = setTimeout(() => set({ ...owl, text: null, mood: 'idle' }), 2500);
}

/** Called on every screen change: hide the bubble and forget the screen's context. */
export const owlClear = () => {
  clearTimeout(hideTimer);
  set({ ...owl, text: null, mood: 'idle', last: null });
};
