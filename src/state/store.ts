import { useSyncExternalStore } from 'react';
import { NIKUD_LEVEL_XP, STARS_PER_STICKER } from '../config';
import { ALL_VOWEL_IDS, type VowelId } from '../data/nikud';
import { STICKERS } from '../data/stickers';
import { BASE_LETTERS } from '../data/letters';

export type Gender = 'girl' | 'boy' | 'neutral';
export type Level = 1 | 2 | 3;

export interface Profile {
  name: string;
  gender: Gender;
  age: number; // 5-9
  /** false until the first-launch setup was completed */
  onboarded: boolean;
}

export interface Settings {
  /** nikud selected for practice – all exercises respect it */
  vowels: VowelId[];
  /** base letters selected for practice (games/exercises prefer these) */
  letters: string[];
  /** 'auto' = derived from the child's age */
  difficulty: 'auto' | Level;
  speechRate: number;
  /** all spoken audio (letters, words, stories); off = silent app */
  voice: boolean;
  owlSpeaks: boolean;
  sfx: boolean;
}

export interface Progress {
  stars: number;
  stickers: number; // count unlocked (STICKERS[0..n-1])
  /** best tracing result per letter (0-3 stars) */
  letters: Record<string, number>;
  /** xp per vowel (correct answers that used it) */
  nikudXp: Partial<Record<VowelId, number>>;
  /** best lesson result per nikud (0-3 stars), shown as a stamp on the map */
  nikudLessons: Partial<Record<VowelId, number>>;
  storiesRead: string[];
  gamesPlayed: Record<string, number>;
  /** in-progress reader: page + completed page checks, so leaving mid-story can resume */
  storyCursor: Record<string, { page: number; ready: number[]; phase?: 'read' | 'quiz' }>;
  /** "לַמְּדִי אֶת לוּלוּ": words / syllables the child taught Lulu (her reading notebook) */
  taught?: string[];
}

export interface AppState {
  version: 2;
  profile: Profile;
  settings: Settings;
  progress: Progress;
}

const KEY = 'hebrew-kids-app:v1';

const ALL_LETTERS = BASE_LETTERS.map((l) => l.id);

const defaultState = (): AppState => ({
  version: 2,
  profile: { name: '', gender: 'neutral', age: 6, onboarded: false },
  settings: {
    vowels: ['kamatz', 'patach'],
    letters: ALL_LETTERS,
    difficulty: 'auto',
    speechRate: 0.85,
    voice: true,
    owlSpeaks: true,
    sfx: true,
  },
  progress: { stars: 0, stickers: 0, letters: {}, nikudXp: {}, nikudLessons: {}, storiesRead: [], gamesPlayed: {}, storyCursor: {} },
});

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const d = defaultState();
    // v1 → v2 migration: v1 had no `version`/`profile` and no settings.letters/difficulty.
    // Progress (stars, stickers, letters, nikud xp, stories, games) is kept as-is.
    const vowels = (parsed.settings?.vowels ?? d.settings.vowels).filter((v) => ALL_VOWEL_IDS.includes(v));
    const letters = (parsed.settings?.letters ?? ALL_LETTERS).filter((l) => ALL_LETTERS.includes(l));
    const progress = { ...d.progress, ...parsed.progress, nikudLessons: { ...d.progress.nikudLessons, ...(parsed.progress?.nikudLessons ?? {}) }, storyCursor: { ...d.progress.storyCursor, ...(parsed.progress?.storyCursor ?? {}) } };
    const profile = { ...d.profile, ...parsed.profile };
    // Returning v1 users (progress already saved, no profile yet) skip first-launch
    // onboarding so their stars and settings stay; they can fill the profile later.
    if (!parsed.profile && (progress.stars > 0 || Object.keys(progress.letters).length || progress.storiesRead.length)) {
      profile.onboarded = true;
    }
    return {
      version: 2,
      profile,
      settings: {
        ...d.settings,
        ...parsed.settings,
        vowels: vowels.length ? vowels : d.settings.vowels,
        letters: letters.length >= 2 ? letters : ALL_LETTERS,
      },
      progress,
    };
  } catch {
    return defaultState();
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();
type RewardListener = (e: RewardEvent) => void;
const rewardListeners = new Set<RewardListener>();

export type RewardEvent =
  | { type: 'stars'; amount: number }
  | { type: 'sticker'; sticker: string; name: string }
  | { type: 'level'; label: string; level: number };

function set(next: AppState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode */
  }
  listeners.forEach((l) => l());
}

const emit = (e: RewardEvent) => rewardListeners.forEach((l) => l(e));
export const onReward = (l: RewardListener) => {
  rewardListeners.add(l);
  return () => void rewardListeners.delete(l);
};

export function useAppState(): AppState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => state,
  );
}
export const getState = () => state;

/** Level derived from age: 5-6 → 1, 7 → 2, 8-9 → 3 (unless overridden in settings). */
export const ageLevel = (age: number): Level => (age <= 6 ? 1 : age === 7 ? 2 : 3);
export const childLevel = (s: AppState = state): Level =>
  s.settings.difficulty === 'auto' ? ageLevel(s.profile.age) : s.settings.difficulty;

export const nikudLevel = (xp = 0) => NIKUD_LEVEL_XP.filter((t) => xp >= t).length;

export const actions = {
  updateProfile(patch: Partial<Profile>) {
    set({ ...state, profile: { ...state.profile, ...patch } });
  },
  updateSettings(patch: Partial<Settings>) {
    set({ ...state, settings: { ...state.settings, ...patch } });
  },
  addStars(amount: number) {
    const stars = state.progress.stars + amount;
    const unlockedShould = Math.min(STICKERS.length, Math.floor(stars / STARS_PER_STICKER));
    const prevStickers = state.progress.stickers;
    set({ ...state, progress: { ...state.progress, stars, stickers: Math.max(prevStickers, unlockedShould) } });
    emit({ type: 'stars', amount });
    for (let i = prevStickers; i < unlockedShould; i++) emit({ type: 'sticker', sticker: STICKERS[i].emoji, name: STICKERS[i].name });
  },
  recordLetter(letter: string, stars: number) {
    const prev = state.progress.letters[letter] ?? 0;
    set({ ...state, progress: { ...state.progress, letters: { ...state.progress.letters, [letter]: Math.max(prev, stars) } } });
  },
  recordNikudLesson(vowel: VowelId, stars: number) {
    const prev = state.progress.nikudLessons[vowel] ?? 0;
    set({
      ...state,
      progress: { ...state.progress, nikudLessons: { ...state.progress.nikudLessons, [vowel]: Math.max(prev, stars) } },
    });
  },
  addNikudXp(vowels: Iterable<VowelId>, amount = 1) {
    const xp = { ...state.progress.nikudXp };
    const levelUps: { v: VowelId; level: number }[] = [];
    for (const v of new Set(vowels)) {
      const before = nikudLevel(xp[v]);
      xp[v] = (xp[v] ?? 0) + amount;
      const after = nikudLevel(xp[v]);
      if (after > before) levelUps.push({ v, level: after });
    }
    set({ ...state, progress: { ...state.progress, nikudXp: xp } });
    levelUps.forEach((l) => emit({ type: 'level', label: l.v, level: l.level }));
  },
  markStory(id: string) {
    if (state.progress.storiesRead.includes(id)) return;
    set({ ...state, progress: { ...state.progress, storiesRead: [...state.progress.storiesRead, id] } });
  },
  saveStoryCursor(id: string, cursor: { page: number; ready: number[]; phase?: 'read' | 'quiz' }) {
    set({ ...state, progress: { ...state.progress, storyCursor: { ...state.progress.storyCursor, [id]: cursor } } });
  },
  clearStoryCursor(id: string) {
    const storyCursor = { ...state.progress.storyCursor };
    delete storyCursor[id];
    set({ ...state, progress: { ...state.progress, storyCursor } });
  },
  recordGame(id: string) {
    const g = state.progress.gamesPlayed;
    set({ ...state, progress: { ...state.progress, gamesPlayed: { ...g, [id]: (g[id] ?? 0) + 1 } } });
  },
  /** Adds newly taught items to Lulu's notebook; returns how many were new. */
  recordTaught(keys: string[]): number {
    const prev = state.progress.taught ?? [];
    const fresh = [...new Set(keys)].filter((k) => !prev.includes(k));
    if (fresh.length) set({ ...state, progress: { ...state.progress, taught: [...prev, ...fresh] } });
    return fresh.length;
  },
  resetProgress() {
    set({ ...state, progress: defaultState().progress });
  },
};
