import { useSyncExternalStore } from 'react';
import { speak } from '../audio/speech';
import { pick } from '../lib/hebrew';
import { PHRASES } from '../data/phrases';
import { getState } from './store';

export type OwlMood = 'idle' | 'wave' | 'happy' | 'encourage' | 'think';
export interface OwlState {
  text: string | null;
  mood: OwlMood;
  key: number;
}

let owl: OwlState = { text: null, mood: 'idle', key: 0 };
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

/** Make the owl say something (speech bubble + optional voice). */
export function owlSay(text: string, mood: OwlMood = 'happy', opts: { speak?: boolean; ms?: number } = {}) {
  clearTimeout(hideTimer);
  set({ text, mood, key: owl.key + 1 });
  if (opts.speak !== false && getState().settings.owlSpeaks) void speak(text);
  hideTimer = setTimeout(() => set({ ...owl, text: null, mood: 'idle' }), opts.ms ?? 3200);
}

export const owlPraise = () => owlSay(pick(PHRASES.success), 'happy');
export const owlEncourage = () => owlSay(pick(PHRASES.gentle), 'encourage');
export const owlClear = () => {
  clearTimeout(hideTimer);
  set({ ...owl, text: null, mood: 'idle' });
};
