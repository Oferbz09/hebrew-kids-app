/**
 * Story types + authoring helpers.
 *
 * Every story is a small plot: a start, a problem (`plot[0]` = page index) and a way out
 * (`plot[1]` = page index), then an ending. Page checks (`ask`) are written by hand so the
 * question always matches the text on that page; pages without one use a "tap the word" check.
 */
import type { VowelId } from './nikud';

export type SceneId =
  | 'garden' | 'park' | 'sea' | 'night' | 'home' | 'school' | 'farm' | 'desert'
  | 'forest' | 'rain' | 'party' | 'sky' | 'moon' | 'space';

export interface StoryAsk {
  question: string;
  options: { text: string; correct: boolean }[];
}
export interface StoryPage {
  text: string;
  actors: string[];
  scene?: SceneId;
  /** hand-written comprehension check for this page (the answer is on the page) */
  ask?: StoryAsk;
}
export interface StoryQuiz {
  question: string;
  options: { text: string; correct: boolean }[];
}
export interface Story {
  id: string;
  title: string;
  cover: string;
  level: 1 | 2 | 3;
  scene: SceneId;
  pages: StoryPage[];
  quiz: StoryQuiz;
  series?: string;
  chapter?: number;
  /** nikud this story promises to stay inside (sight words are exempt); audited */
  nikud?: VowelId[];
  /** [problem page, solution page] (0-based) */
  plot: [number, number];
}
export interface Series {
  id: string;
  title: string;
  cover: string;
  group: string;
  variant?: string;
}

/** A page: text, who is in the picture, optional scene and optional hand-written check. */
export const P = (text: string, actors: string[], scene?: SceneId, ask?: StoryAsk): StoryPage => ({ text, actors, scene, ask });
/** A two-option question: the right answer first, then one wrong one. */
export const Q = (question: string, correct: string, wrong: string): StoryQuiz => ({
  question,
  options: [
    { text: correct, correct: true },
    { text: wrong, correct: false },
  ],
});
export const K = (question: string, correct: string, wrong: string): StoryAsk => Q(question, correct, wrong);

export const KP: VowelId[] = ['kamatz', 'patach'];
export const KPH: VowelId[] = ['kamatz', 'patach', 'hirik'];
export const KPU: VowelId[] = ['kamatz', 'patach', 'shuruk', 'holam'];

type Meta = Pick<Story, 'id' | 'title' | 'cover' | 'level' | 'scene' | 'plot'> & Partial<Pick<Story, 'series' | 'chapter' | 'nikud'>>;
/** Build a story from its meta, pages and final quiz. */
export const ST = (meta: Meta, pages: StoryPage[], quiz: StoryQuiz): Story => ({ ...meta, pages, quiz });
