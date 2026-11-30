# לומדים עם פופה 🦉 — Hebrew reading & writing for 1st grade

A kid-friendly, RTL, mobile/tablet-first PWA for learning Hebrew letters, nikud,
reading and writing. Companion mascot: **פּוּפָּה הַיַּנְשׁוּפָה** (Pupa the owl).

React 19 + TypeScript + Vite 8, no backend — progress & settings live in `localStorage`.

## Run

```bash
npm install
npm run dev            # http://localhost:5173  (add --host to open from a tablet on the LAN)
npm run build          # type-check + production build into dist/ (PWA service worker included)
npm run preview        # serve dist/ on http://localhost:4173
npm run check-content  # QA report for every word/story: detected nikud + spelling warnings
npm run e2e            # Playwright end-to-end run (needs `npm run preview` running) + screenshots
```

`base: './'` is set in `vite.config.ts`, so `dist/` works from any sub-path / static host
(Netlify, Vercel, GitHub Pages, S3…). On a tablet use *Add to Home Screen* to install it.

## Single-file release (double-click, no server)

```bash
npm run build:single   # → ../hebrew-kids-app-release/hebrew-kids-app.html (~0.5 MB)
npm run e2e:single     # opens it via file:// in headless Chromium and plays through it
```

Everything (JS, CSS, Rubik/Varela Round fonts, the owl image) is inlined; pictures are emoji, so no image
files are needed. The PWA/service worker is disabled in this mode (`--mode single`, see `vite.config.ts`),
routing is hash-based, and progress is kept in `localStorage` for the `file://` origin — so keep opening the
same file path in the same browser to keep progress. Recorded audio in single-file mode must be bundled via
`src/audio/recordings.ts` (runtime `manifest.json` loading is skipped on `file://`).

## GitHub Pages

`docs/index.html` is the single-file build (self-contained, no service worker, relative/hash routing), so it
works from a repo subpath like `https://<user>.github.io/hebrew-kids-app/`. Enable Pages with
*Settings → Pages → Deploy from a branch → `main` / `/docs`*. Refresh it with:

```bash
npm run build:single && cp ../hebrew-kids-app-release/hebrew-kids-app.html docs/index.html
```

## What's inside

| Section | Route | Notes |
|---|---|---|
| Home | `#/` | Pupa greets, 6 big tiles, active-nikud chips, parent button (long-press 1.2s) |
| Letters | `#/letters`, `#/letters/ב` | 22 letters + ך ם ן ף ץ, hear name, example word + picture, **guided tracing** (green start dot, direction arrow, stroke order, gentle hints, 1–3 stars) |
| Sounds & nikud | `#/nikud` | letter × selected vowels grid, tap to hear; nikud filter editable |
| Stories | `#/stories`, `#/stories/:id` | 22 fully-vocalized stories, auto-tagged by nikud; "only my nikud" filter (falls back to closest); read-along with word highlighting; tap any word to hear it |
| Games | `#/games/:id` | `bubbles` (pop the syllable/letter), `memory` (word ↔ picture), `catch` (basket catches falling letters), `picture` (picture ↔ word), `letter` (missing letter), `nikud` (choose the right nikud), `sentence` (missing word in a sentence) |
| Rewards | `#/rewards` | stars, 30 stickers (one per 10 ⭐), progress meter |
| Map | `#/map` | winding progress path: letters (tracing stars) + nikud stations (levels 1–3) |
| Parent | `#/parent` | nikud filter & presets, voice on/off, SFX, speech rate, TTS voice check, stats, reset progress |

**No failing, ever:** a wrong answer fades/wobbles, Pupa encourages, the child tries again.
Every game has a 🔄 restart button and ends with a celebration (confetti + stars).

**Nikud filter:** stored in `settings.vowels`. Every generator (`src/lib/content.ts`,
`src/games/quizzes.tsx`, `src/games/pools.ts`) uses it. When too few items match exactly,
the closest items (fewest extra vowels) are added so games never run dry.

## Project structure

```
src/
  config.ts            ← mascot name, app title, star/level tuning
  data/
    letters.ts         ← letters, names, example words, tracing stroke paths
    nikud.ts           ← vowel definitions (name, mark, color)
    words.ts           ← word bank (word + emoji + category)  — 125 words
    stories.ts         ← story bank (pages of emoji + vocalized text) — 22 stories
    phrases.ts         ← what Pupa says (success / gentle / greetings …)
    stickers.ts        ← sticker collection
  lib/
    hebrew.ts          ← nikud parsing: clusters, units (handles וֹ / וּ matres), vowel detection
    content.ts         ← filtering words/stories/sentences/syllables by selected nikud
    router.ts, confetti.ts
  audio/
    speech.ts          ← recorded file → Web Speech he-IL → silent fallback
    recordings.ts      ← static recordings map (import mp3s here)
    sfx.ts             ← synthesized sound effects (Web Audio, no files)
  state/
    store.ts           ← settings + progress (localStorage, useSyncExternalStore), reward events
    owl.ts             ← mascot speech-bubble state: owlSay / owlPraise / owlEncourage
  components/          ← Mascot, OwlDock, Tracer, NikudChips, TopBar, RewardLayer, RoundComplete
  screens/             ← Home, Letters, LetterDetail, Nikud, Stories, StoryReader, Games, Rewards, MapScreen, Parent
  games/               ← BubblePop, Memory, Catch, Quiz (generic) + quizzes.tsx (generators)
scripts/
  check-content.ts     ← content QA
  e2e.mjs              ← Playwright run + screenshots
```

## Adding content

* **Word:** add `['מִלָּה', '🧩']` to the right category in `src/data/words.ts`. Nikud tags are computed
  automatically. It immediately appears in memory, picture, missing-letter & choose-nikud games.
* **Story:** append to `STORIES` in `src/data/stories.ts` (`id`, `title`, `cover`, `level`, `pages`).
  Vowel tags are computed automatically, so the "only my nikud" filter stays accurate.
  Sentences with ≥3 words are reused by the *missing word* game.
* **Mascot:** name/short name in `src/config.ts` (`MASCOT`), image in `src/assets/mascot-owl.webp`,
  phrases in `src/data/phrases.ts` (feminine speaker addressing a girl — change wording if needed).
* **Tracing paths:** `strokes` in `letters.ts` are SVG paths in a 100×100 box (top line y=18,
  baseline y=84, descenders to y=98). Order = stroke order; first point = start dot.
* After editing run `npm run check-content` – it prints every item with its detected nikud and warns about
  a letter without a vowel, ש without shin/sin dot, a missing dagesh in word-initial בגדכפת, duplicates, etc.

Unicode tip: write nikud in the usual order (letter, dagesh, vowel). Tooling compares with `normalize()`.

## Audio

`speak(text)` (`src/audio/speech.ts`) tries, in order:
1. a **recording** for that exact vocalized text — either bundled (`src/audio/recordings.ts`) or listed
   at runtime in `public/audio/manifest.json` (`{ "שָׁלוֹם": "shalom.mp3" }`, files in `public/audio/`);
2. the browser's **Web Speech API** with a `he-IL` voice (rate configurable in parent settings);
3. silence with a natural pause (games stay fully playable; text is always shown).

Syllables are spoken through a TTS-friendly spelling (`syllableSpeech`, e.g. `בָּה` for `בָּ`) while the
recording key stays the displayed syllable, so drop-in recordings like `"בָּ": "ba.mp3"` just work.

**Voice availability:** iPad/iPhone (Safari) ships Hebrew voices (Carmit) — may need downloading in
Settings → Accessibility → Spoken Content → Voices → Hebrew. Android Chrome uses Google TTS (install the Hebrew
voice data if missing). Desktop Chrome on Linux has no Hebrew voice. TTS engines don't always honor nikud
and single syllables can sound odd — recorded audio is the real fix for syllables/letter sounds.

## Fonts

Bundled via `@fontsource` (works offline): **Varela Round** for UI, **Rubik** for all vocalized text
(clear, large nikud). Change in `src/index.css` (`--font-ui`, `--font-nikud`).
