/**
 * Central app configuration. Change the mascot's name / phrases here.
 * All child-facing text is fully vocalized (with nikud).
 */
export const MASCOT = {
  /** Display name with nikud (shown in the speech bubble / home screen). */
  name: 'פּוּפָּה הַיַּנְשׁוּפָה',
  /** Short name (used in titles). */
  shortName: 'פּוּפָּה',
  /** Image lives in src/assets – replace the file to change the look. */
};

export const APP_TITLE = 'לוֹמְדִים עִם פּוּפָּה';

/** How many stars are needed to unlock the next sticker. */
export const STARS_PER_STICKER = 10;

/** Stars granted when a game round is completed. */
export const STARS_PER_ROUND = 3;
/** Stars granted for finishing a story. */
export const STARS_PER_STORY = 2;

/** Stars awarded the first time a letter or nikud lesson is finished. */
export const STARS_PER_LESSON = 3;

/** XP thresholds for nikud levels 1..3 (correct answers containing that vowel). */
export const NIKUD_LEVEL_XP = [8, 20, 40];

/**
 * Difficulty per level (level comes from the child's age, or is set in parent settings):
 * 1 = age 5-6, 2 = age 7, 3 = age 8-9.
 */
export const DIFFICULTY = {
  1: { quizLength: 6, memoryPairs: 4, bubbleGoal: 6, bubbleSpeed: 1, catchGoal: 5, catchSpeed: 0.8 },
  2: { quizLength: 8, memoryPairs: 6, bubbleGoal: 8, bubbleSpeed: 1.2, catchGoal: 6, catchSpeed: 1 },
  3: { quizLength: 10, memoryPairs: 8, bubbleGoal: 10, bubbleSpeed: 1.45, catchGoal: 8, catchSpeed: 1.3 },
} as const;
