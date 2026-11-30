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

/** XP thresholds for nikud levels 1..3 (correct answers containing that vowel). */
export const NIKUD_LEVEL_XP = [8, 20, 40];

/** Number of questions in one quiz-style round. */
export const QUIZ_ROUND_LENGTH = 8;
