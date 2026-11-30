/**
 * Recorded audio overrides.
 *
 * Any text spoken by the app is looked up here first (exact vocalized text).
 * If found, the recorded file is played instead of the browser's TTS voice.
 *
 * Two ways to add recordings:
 *  1. Static: import the file and add it to RECORDINGS below (bundled by Vite).
 *       import shalom from './files/shalom.mp3';
 *       export const RECORDINGS = { 'שָׁלוֹם': shalom };
 *  2. Runtime: drop files in /public/audio and list them in
 *     /public/audio/manifest.json  →  { "שָׁלוֹם": "shalom.mp3" }
 *     (no rebuild needed for the mapping; paths are relative to /audio/).
 */
export const RECORDINGS: Record<string, string> = {};
