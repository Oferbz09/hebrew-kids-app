/**
 * End-to-end smoke test + screenshots (Playwright, headless Chromium).
 *   npm run build && npx vite preview --port 4173 &   then:   npm run e2e
 * Screenshots go to ../hebrew-kids-app-shots (override with SHOTS_DIR).
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:4173/';
const SHOTS = process.env.SHOTS_DIR ?? path.resolve('../hebrew-kids-app-shots');
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1, hasTouch: false, locale: 'he-IL' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const shot = (name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
const go = async (hash) => {
  await page.evaluate((h) => { window.location.hash = '/' + h; }, hash);
  await page.waitForFunction((h) => location.hash.replace(/^#\/?/, '') === h, hash);
  await page.waitForTimeout(350);
};
const ok = (cond, msg) => { if (!cond) throw new Error('FAILED: ' + msg); console.log('✓', msg); };
const stars = async () => +(await page.locator('[data-testid=star-count]').first().innerText());
const audioReqs = [];
page.on('request', (r) => /\/audio\/[^/]+\.mp3/.test(r.url()) && audioReqs.push(r.url()));
/** pass the parent gate (simple addition) if it is shown */
const passGate = async () => {
  await page.waitForTimeout(300);
  if (await page.locator('[data-testid=parent-gate]').count()) {
    const ans = await page.locator('[data-testid=gate-question]').getAttribute('data-answer');
    await page.locator('[data-testid=gate-option]', { hasText: new RegExp(`^${ans}$`) }).click();
    await page.waitForTimeout(300);
  }
};

await page.goto(BASE);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(800);
// ---- first launch: onboarding (name, gender, age)
ok(await page.locator('[data-testid=onboarding]').isVisible(), 'onboarding: shown on first launch');
await shot('00-onboarding');
ok(await page.locator('[data-testid=onboarding-done]').isDisabled(), 'onboarding: needs gender + age first');
await page.fill('[data-testid=profile-name]', 'נוֹגָה');
await page.click('[data-testid=gender-girl]');
await page.click('[data-testid=age-6]');
await page.click('[data-testid=onboarding-done]');
await page.waitForTimeout(1200);
await shot('01-home');
ok(await page.locator('.speech').isVisible(), 'home: owl greets with speech bubble');
ok((await page.locator('.speech').innerText()).includes('נוֹגָה'), 'home: greeting uses the child\'s name');
ok(await page.locator('[data-testid=parent-btn]').isVisible(), 'home: settings gear is visible');
ok(await page.locator('[data-testid=practice-btn]').isVisible(), 'home: "what we practice" badge is visible');

// ---- letters + tracing
await page.click('[data-testid=tile-letters]');
await page.waitForTimeout(600);
ok((await page.locator('.letter-tile').count()) === 27, 'letters: 27 letters (22 + 5 finals)');
await shot('02-letters');
await page.click('[data-testid="letter-ב"]');
await page.waitForTimeout(600);
await shot('03-letter-learn');
ok(await page.locator('[data-testid=letter-detail]').isVisible(), 'letter: detail screen opened');
ok(await page.locator('[data-testid=tab-trace]').isVisible(), 'letter: a single write button is shown');
ok((await page.locator('.tabs .tab').count()) === 0, 'letter: no duplicate write tab at the top');
ok((await page.locator('[data-testid=tab-trace]').count()) === 1, 'letter: write appears only once');
await page.click('[data-testid=tab-trace]');
await page.waitForTimeout(500);

async function traceAll() {
  const n = await page.locator('.stroke-guide').count();
  for (let i = 0; i < n; i++) {
    const pts = await page.evaluate((i) => {
      const p = document.querySelectorAll('.stroke-guide')[i];
      const svg = p.ownerSVGElement;
      const m = svg.getScreenCTM();
      const len = p.getTotalLength();
      const out = [];
      for (let k = 0; k <= 50; k++) {
        const q = p.getPointAtLength((len * k) / 50);
        out.push({ x: q.x * m.a + m.e, y: q.y * m.d + m.f });
      }
      return out;
    }, i);
    await page.mouse.move(pts[0].x, pts[0].y);
    await page.mouse.down();
    for (const p of pts) await page.mouse.move(p.x, p.y, { steps: 2 });
    await page.mouse.up();
    await page.waitForTimeout(250);
  }
}
// first: a wrong start (gentle feedback, nothing breaks)
const box = await page.locator('[data-testid=tracer]').boundingBox();
await page.mouse.click(box.x + 20, box.y + box.height - 20);
await page.waitForTimeout(300);
ok(await page.locator('[data-testid=owl-speech]').isVisible(), 'tracing: gentle hint when starting off the green dot');
ok(audioReqs.length > 0, `audio: natural recordings are played (${audioReqs.length} mp3 requests so far)`);
await page.locator('.stroke-guide').first().evaluate(() => 0);
// draw half of the first stroke and show it
const s0 = await page.evaluate(() => {
  const p = document.querySelector('.stroke-guide'); const m = p.ownerSVGElement.getScreenCTM(); const len = p.getTotalLength();
  return Array.from({ length: 20 }, (_, k) => { const q = p.getPointAtLength((len * k) / 40); return { x: q.x * m.a + m.e, y: q.y * m.d + m.f }; });
});
await page.mouse.move(s0[0].x, s0[0].y); await page.mouse.down();
for (const p of s0) await page.mouse.move(p.x, p.y, { steps: 2 });
await shot('04-tracing-in-progress');
await page.mouse.up();
await page.waitForTimeout(300);
const before = await stars();
await traceAll();
await page.waitForTimeout(600);
ok((await page.locator('[data-testid=tracer]').getAttribute('data-finished')) === '1', 'tracing: letter ב completed');
await shot('05-tracing-done');
ok(await page.locator('[data-testid=lesson-dots]').isVisible(), 'letter: step dots are shown');
ok(await page.locator('[data-testid=lesson-next]:not([disabled])').isVisible(), 'letter: next is enabled after writing');
await page.click('[data-testid=lesson-next]');
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=lesson-find]').isVisible(), 'letter: find step opens after writing');
ok((await page.locator('[data-testid=option-speaker]').count()) === 0, 'letter find: no speakers on options');
for (let i = 0; i < 16 && !(await page.locator('[data-testid=lesson-complete]').count()); i++) {
  const next = page.locator('[data-testid=lesson-next]:not([disabled])');
  const hit = page.locator('[data-testid=option][data-correct="1"]').first();
  if (await hit.count()) {
    await hit.click();
    await page.waitForTimeout(350);
  } else if (await next.count()) {
    await next.click();
    await page.waitForTimeout(400);
  } else {
    break;
  }
}
ok(await page.locator('[data-testid=lesson-complete]').isVisible(), 'letter: lesson completes with a stamp');
ok(await page.locator('[data-testid=letter-stamp]').isVisible(), 'letter: completion stamp is shown');
ok((await stars()) > before, 'letter: stars awarded when the lesson is finished');
// trace a 3-stroke letter too
await go('letters/' + encodeURIComponent('א'));
await page.click('[data-testid=tab-trace]');
await page.waitForTimeout(400);
await traceAll();
await page.waitForTimeout(400);
ok((await page.locator('[data-testid=tracer]').getAttribute('data-finished')) === '1', 'tracing: letter א (3 strokes) completed');

// ---- practice setup (parent-gated): add חיריק + חולם
await go('practice');
await passGate();
ok(await page.locator('[data-testid=letter-toggles]').isVisible(), 'practice: setup screen behind the parent gate');
await page.click('[data-vowel=hirik]');
await page.click('[data-vowel=holam]');
await shot('05b-practice');
// ---- nikud
await go('nikud');
await page.waitForTimeout(300);
ok((await page.locator('text=לְשַׂחֵק').count()) === 0, 'nikud: no "play" button on the learning screen');
ok((await page.locator('[data-testid=nikud-card]').count()) === 4, 'nikud: filter adds vowels (4 lesson cards)');
ok((await page.locator('[data-testid=nikud-hint]').count()) === 1, 'nikud: a short hint invites the child into a lesson');
await page.click('[data-testid=nikud-card][data-vowel=kamatz]');
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=nikud-lesson]').isVisible(), 'nikud: a selected vowel opens its lesson');
ok(await page.locator('[data-testid=lesson-dots]').isVisible(), 'nikud: step dots are shown');
await page.click('[data-testid=lesson-next]');
await page.waitForTimeout(300);
ok(await page.locator('[data-testid=nikud-build]').isVisible(), 'nikud: build step opens');
await page.click('[data-testid="strip-ל"]');
await page.waitForTimeout(300);
await shot('06-nikud');
ok((await page.locator('[data-testid=syl-kamatz]').innerText()).trim() === 'לָ', 'nikud: ל + kamatz builds לָ');
ok((await page.locator('[data-testid=owl-speech]').count()) === 0, 'nikud: building a syllable does not make the owl comment');
ok((await page.locator('[data-testid=option-speaker]').count()) === 0, 'nikud: no option speakers');
// back to kamatz+patach for the filter test; only the first 10 letters
await go('practice');
await passGate();
await page.click('[data-vowel=hirik]');
await page.click('[data-vowel=holam]');
await page.click('[data-testid=letters-preset-first10]');
await go('nikud');
ok((await page.locator('[data-vowel=tsere]').count()) === 0 && (await page.locator('[data-vowel=segol]').count()) === 0, 'nikud: unselected vowels are not shown');
ok((await page.locator('[data-testid=nikud-card]').count()) === 2, 'nikud: only the two selected vowels are listed');
await page.click('[data-testid=nikud-card][data-vowel=kamatz]');
await page.click('[data-testid=lesson-next]');
await page.waitForTimeout(300);
ok((await page.locator('[data-testid^=strip-]').count()) === 10, 'practice: letter selection limits the nikud build step to 10 letters');
await go('letters');
ok((await page.locator('.letter-tile').count()) <= 15, 'letters: grid follows the selected practice letters');
await go('practice');
await passGate();
await page.click('[data-testid=letters-preset-all]');

// ---- stories (filter)
await go('stories');
await page.waitForTimeout(400);
await shot('07-stories');
const exactCards = page.locator('[data-testid=story-grid] .story-card');
const nExact = await exactCards.count();
ok(nExact >= 3, `stories: ${nExact} stories use only קמץ+פתח`);
const badgeTexts = await exactCards.locator('.vowel-dot').allInnerTexts();
ok(badgeTexts.every((t) => ['בָּ', 'בַּ'].map((x) => x.normalize()).includes(t.normalize())), 'stories: filtered stories contain only the selected nikud');
await page.locator('[data-testid=only-mine] input').uncheck();
ok((await exactCards.count()) >= 15, `stories: full bank has ${await exactCards.count()} stories`);
await page.locator('[data-testid=only-mine] input').check();
// series: only the kamatz+patach telling fits
const seriesCards = page.locator('[data-testid=series-grid] .series-card');
ok((await seriesCards.count()) >= 1 && (await page.locator('[data-testid=series-tsav]').count()) === 1, 'stories: the קמץ+פתח series is offered');
await page.locator('[data-testid=only-mine] input').uncheck();
ok((await seriesCards.count()) >= 6, `stories: ${await seriesCards.count()} serialized stories in the bank`);
await page.locator('[data-testid=only-mine] input').check();
await page.click('[data-testid=series-tsav]');
await page.waitForTimeout(400);
ok((await page.locator('[data-testid=chapter-list] .chapter-card').count()) === 3, 'series: 3 chapters');
ok(await page.locator('[data-testid=variant-switch]').isVisible(), 'series: nikud variants of the same plot');
await shot('07b-series');
await page.click('[data-testid=chapter-1]');
await page.waitForTimeout(500);
ok(await page.locator('[data-testid=scene]').isVisible(), 'story: illustrated scene');
ok(await page.locator('[data-testid=story-next]').isDisabled(), 'story: next is disabled until the page check is passed');
ok(await page.locator('[data-testid=story-listen]').isVisible(), 'story: listen button sits with the text');
ok((await page.locator('[data-testid=story-controls] [data-testid=story-listen]').count()) === 0, 'story: play is not in the nav row');
ok(await page.locator('[data-testid=story-check]').isVisible(), 'story: a light per-page check is shown');
ok(await page.locator('[data-testid=story-q-speak]').isVisible(), 'story: the question has a replay speaker');
const checkPrompt = (await page.locator('[data-testid=story-check] .story-check-prompt').first().innerText()).replace(/\s+/g, ' ').trim();
ok(!/^(מי|מה|איפה)\s*\??$/.test(checkPrompt), 'story: the page question is a full sentence, not a bare מי?');
ok(!(await page.locator('[data-testid=story-check-option] [data-testid=story-q-speak]').count()), 'story: options themselves have no speaker');
const textDisplay = await page.locator('[data-testid=story-text]').evaluate((el) => getComputedStyle(el).display);
ok(textDisplay !== 'flex', 'story: page text is normal readable text, not word pills');
const passPage = async () => {
  const chk = page.locator('[data-testid=story-check]');
  if ((await chk.getAttribute('data-ready')) === '1') return;
  if (await page.locator('[data-testid=story-check-correct]').count()) {
    await page.locator('[data-testid=story-check-option]').first().click().catch(() => {});
    await page.waitForTimeout(80);
    ok((await page.locator('[data-testid=story-done]').count()) === 0, 'story: a wrong page-check answer does not finish the chapter');
    ok(await page.locator('[data-testid=story-next]').isDisabled(), 'story: next stays disabled after a wrong page-check answer');
    await page.click('[data-testid=story-check-correct]');
  } else {
    const words = page.locator('[data-testid=story-word]');
    if (await words.count()) {
      await words.first().click();
      await page.waitForTimeout(80);
    }
    if (await page.locator('[data-testid=story-next]').isDisabled()) {
      await page.click('[data-testid=story-word-target]');
    }
  }
  await page.waitForTimeout(150);
};
await passPage();
ok(!(await page.locator('[data-testid=story-next]').isDisabled()), 'story: next enables after the page check');
await shot('08-story-reader');
ok((await page.locator('[data-testid=story-done]').count()) === 0, 'story: skipping ahead does not award a reward');
let guard = 0;
while (!(await page.locator('[data-testid=story-quiz]').count()) && guard++ < 20) {
  ok(!(await page.locator('[data-testid=story-next]').isDisabled()), 'story: next is enabled after the page check');
  await page.click('[data-testid=story-next]');
  await page.waitForTimeout(250);
  if (!(await page.locator('[data-testid=story-quiz]').count())) await passPage();
}
ok(await page.locator('[data-testid=story-quiz]').isVisible(), 'story: a comprehension question follows the last page');
ok(await page.locator('[data-testid=story-quiz] [data-testid=story-q-speak]').isVisible(), 'quiz: the question has a replay speaker');
const quizPrompt = (await page.locator('.story-quiz-q').innerText()).replace(/\s+/g, ' ').trim();
ok(!/^(מי|מה|איפה)\s*\??$/.test(quizPrompt), 'quiz: the chapter question is a full sentence, not a bare מי?');
if (await page.locator('[data-testid=story-quiz-option]').count()) {
  await page.locator('[data-testid=story-quiz-option]').first().click();
  await page.waitForTimeout(300);
  ok((await page.locator('[data-testid=story-done]').count()) === 0, 'story: a wrong quiz answer does not complete the chapter');
}
await page.click('[data-testid=story-quiz-correct]');
await page.waitForTimeout(500);
ok(await page.locator('[data-testid=story-done]').isVisible(), 'story: finished → celebration');
await shot('08b-story-done');
ok(await page.locator('[data-testid=next-chapter]').isVisible(), 'story: next chapter offered');
await page.click('[data-testid=next-chapter]');
await page.waitForTimeout(500);
ok(page.url().includes('tsav-2'), 'story: chapter 2 opens');
ok(await page.locator('[data-testid=story-text]').isVisible(), 'story: chapter 2 shows the first page (not the previous celebration)');
ok((await page.locator('[data-testid=story-done]').count()) === 0, 'story: celebration is cleared on the next chapter');
// resume mid-story instead of restarting from page 1
await passPage();
ok(!(await page.locator('[data-testid=story-next]').isDisabled()), 'story: chapter 2 page 1 can be completed');
await page.click('[data-testid=story-next]');
await page.waitForTimeout(300);
await passPage();
const midDots = await page.locator('.page-dots .dot.on').evaluateAll((els) => els.length);
ok(midDots === 1, 'story: moved on from the first page before leaving');
await go('');
await page.waitForTimeout(300);
await go('stories/tsav-2');
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=story-text]').isVisible(), 'story: coming back keeps the reader open');
ok(!(await page.locator('[data-testid=story-next]').isDisabled()), 'story: resumed mid-chapter with the page already checked');
ok(await page.locator('[data-testid=story-restart]').isVisible(), 'story: a restart option is available');
await page.click('[data-testid=story-restart]');
await page.waitForTimeout(300);
ok(await page.locator('[data-testid=story-next]').isDisabled(), 'story: restart returns to an unchecked first page');


// add חיריק so option-filter tests use a 3-vowel set (still a subset of all nikud)
await go('practice');
await passGate();
await page.click('[data-vowel=hirik]');

// ---- quiz games
await go('games');
await shot('09-games');
for (const g of ['picture', 'letter', 'nikud', 'sentence']) {
  await go('games/' + g);
  await page.locator('[data-testid=option]').first().waitFor({ state: 'visible', timeout: 10000 });
  ok((await page.locator('[data-testid=prompt-speaker]').count()) === 0, `${g}: no speaker that would read the answer before a choice`);
  ok((await page.locator('[data-testid=option-speaker]').count()) === 0, `${g}: no speaker on answer options (would reveal the answer)`);
  // options may only use the selected nikud (kamatz, patach, hirik) – never pad with others
  const optTexts = await page.locator('[data-testid=option]').allInnerTexts();
  const forbidden = /[\u05B0\u05B1\u05B5\u05B6\u05B9\u05BA\u05BB]/; // shva, hataf-segol, tsere, segol, holam, kubutz (hataf patach/kamatz allowed)
  ok(optTexts.every((t) => !forbidden.test(t)), `${g}: option nikud stays in the selected set (${optTexts.join(' / ')})`);
  if (g === 'picture' && (await page.locator('[data-testid=picture-prompt]').count()) >= 1) {
    const correct = (await page.locator('[data-testid=option][data-correct="1"]').innerText()).trim();
    const prompt = (await page.locator('[data-testid=quiz-prompt]').innerText()).replace('🔊', '').trim();
    ok(!prompt.includes(correct) && (await page.locator('[data-testid=quiz-prompt] .quiz-word').count()) === 0,
      'picture: the answer word is not written next to the picture');
  }
  if (g === 'nikud') {
    const gap = (await page.locator('[data-testid=quiz-gap]').innerText()).trim();
    const correct = (await page.locator('[data-testid=option][data-correct="1"]').innerText()).trim();
    ok(gap.length > 0 && gap !== correct, 'nikud: the highlighted letter does not already show the correct nikud');
    ok(optTexts.length >= 2 && optTexts.length <= 3, `nikud: ${optTexts.length} options from the 3 selected vowels (no padding)`);
  }
  // one wrong answer first → gentle, no fail
  await page.locator('[data-testid=option][data-correct="0"]').first().click();
  await page.waitForTimeout(300);
  ok((await page.locator('.option.wrong').count()) === 1, `${g}: wrong answer is gently marked, game continues`);
  if (g === 'picture' && (await page.locator('[data-testid=picture-prompt]').count()) >= 1) {
    ok((await page.locator('[data-testid=quiz-prompt] .quiz-word').count()) === 0, 'picture: the word stays hidden after a wrong try');
  }
  await shot(`10-game-${g}`);
  for (let q = 0; q < 12 && !(await page.locator('[data-testid=round-complete]').count()); q++) {
    await page.locator('[data-testid=option][data-correct="1"]').click();
    await page.waitForTimeout(2100);
  }
  ok(await page.locator('[data-testid=round-complete]').isVisible(), `${g}: round completed`);
}
await shot('11-round-complete');
await page.click('[data-testid=again]');
await page.waitForTimeout(400);
ok((await page.locator('[data-testid=option]').count()) >= 3, 'quiz: restart works');

// ---- new games (listen / odd / spell / find)
await go('games/listen');
await page.locator('[data-testid=option]').first().waitFor({ state: 'visible', timeout: 10000 });
ok(await page.locator('[data-testid=prompt-speaker]').count() >= 1, 'listen: speaker is available (listening game)');
ok((await page.locator('[data-testid=option-speaker]').count()) === 0, 'listen: no speakers on options');
await page.locator('[data-testid=option][data-correct="0"]').first().click();
await page.waitForTimeout(300);
ok((await page.locator('.option.wrong').count()) === 1, 'listen: wrong answer is gentle');
for (let q = 0; q < 12 && !(await page.locator('[data-testid=round-complete]').count()); q++) {
  await page.locator('[data-testid=option][data-correct="1"]').click();
  await page.waitForTimeout(2100);
}
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'listen: round completed');

await go('games/odd');
await page.locator('[data-testid=option]').first().waitFor({ state: 'visible', timeout: 10000 });
ok((await page.locator('[data-testid=option-speaker]').count()) === 0, 'odd: no option speakers');
for (let q = 0; q < 12 && !(await page.locator('[data-testid=round-complete]').count()); q++) {
  await page.locator('[data-testid=option][data-correct="1"]').click();
  await page.waitForTimeout(2100);
}
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'odd: round completed');

await go('games/spell');
await page.locator('[data-testid=option]').first().waitFor({ state: 'visible', timeout: 10000 });
ok((await page.locator('[data-testid=spell-picture]').count()) >= 1, 'spell: picture prompt, word is built by the child');
ok((await page.locator('[data-testid=quiz-prompt] .quiz-word').count()) === 0, 'spell: target word is hidden until solved');
for (let q = 0; q < 40 && !(await page.locator('[data-testid=round-complete]').count()); q++) {
  const tile = page.locator('[data-testid=option][data-correct="1"]:not([disabled])').first();
  if (!(await tile.count())) break;
  await tile.click();
  await page.waitForTimeout(400);
  if (await page.locator('[data-testid=quiz-prompt][data-solved="1"]').count()) await page.waitForTimeout(1800);
}
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'spell: round completed');

await go('games/find');
await page.locator('[data-testid=option]').first().waitFor({ state: 'visible', timeout: 10000 });
ok(await page.locator('[data-testid=prompt-speaker]').count() >= 1, 'find: instruction speaker only');
ok((await page.locator('[data-testid=option-speaker]').count()) === 0, 'find: no speakers on letters');
await page.locator('[data-testid=option][data-correct="0"]').first().click();
await page.waitForTimeout(300);
ok((await page.locator('.option.wrong').count()) === 1, 'find: wrong letter is gentle');
for (let q = 0; q < 12 && !(await page.locator('[data-testid=round-complete]').count()); q++) {
  await page.locator('[data-testid=option][data-correct="1"]').first().click();
  await page.waitForTimeout(2100);
}
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'find: round completed');

// ---- bubbles
await go('games/bubbles');
await page.waitForTimeout(2500);
await shot('12-game-bubbles');
for (let t = 0; t < 120 && !(await page.locator('[data-testid=round-complete]').count()); t++) {
  const target = await page.locator('.target-text').innerText().catch(() => null);
  const popped = await page.evaluate((target) => {
    const b = [...document.querySelectorAll('[data-testid=bubble]')].find((el) => el.dataset.text === target && !el.classList.contains('pop'));
    if (!b) return false;
    b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    return true;
  }, target);
  await page.waitForTimeout(popped ? 450 : 400);
}
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'bubbles: popped all targets → celebration');

// ---- memory
await go('games/memory');
await page.waitForTimeout(500);
await page.locator('[data-testid=mem-card]').nth(0).click();
await page.waitForTimeout(500);
await shot('13-game-memory');
await page.waitForTimeout(1200);
const pairs = await page.locator('[data-testid=mem-card]').evaluateAll((els) => els.map((e) => e.dataset.pair));
const done = new Set();
for (let i = 0; i < pairs.length; i++) {
  if (done.has(pairs[i])) continue;
  const j = pairs.findIndex((p, k) => k !== i && p === pairs[i]);
  await page.locator('[data-testid=mem-card]').nth(i).click();
  await page.waitForTimeout(150);
  await page.locator('[data-testid=mem-card]').nth(j).click();
  await page.waitForTimeout(700);
  done.add(pairs[i]);
}
await page.waitForTimeout(900);
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'memory: all pairs matched → celebration');

// ---- catch
await go('games/catch');
await page.waitForTimeout(2500);
await shot('14-game-catch');
const field = await page.locator('[data-testid=catch-field]').boundingBox();
for (let t = 0; t < 600 && !(await page.locator('[data-testid=round-complete]').count()); t++) {
  const target = await page.locator('.target-text').innerText().catch(() => null);
  const x = await page.evaluate((target) => {
    const ds = [...document.querySelectorAll('.drop')].filter((d) => d.dataset.text === target);
    ds.sort((a, b) => parseFloat(b.style.top) - parseFloat(a.style.top));
    return ds.length ? parseFloat(ds[0].style.left) : null;
  }, target);
  if (x !== null) await page.mouse.move(field.x + (field.width * x) / 100, field.y + field.height / 2);
  await page.waitForTimeout(100);
}
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'catch: caught all targets → celebration');

// ---- rewards / map / parent
await go('rewards');
await page.waitForTimeout(700);
const st = await stars();
ok(st >= 20, `rewards: ${st} stars collected`);
ok((await page.locator('.sticker.have').count()) >= 2, 'rewards: stickers unlocked');
ok(await page.locator('[data-testid=prize-progress]').isVisible(), 'rewards: progress toward the next prize is visible');
ok(await page.locator('[data-testid=how-prizes]').isVisible(), 'rewards: how-to-earn is available');
await page.click('[data-testid=how-prizes]');
await page.waitForTimeout(300);
ok(await page.locator('[data-testid=how-prizes-box]').isVisible(), 'rewards: prize explanation opens');
ok((await page.locator('[data-testid=sticker-0] [class*=sticker-label]').count()) + (await page.locator('.sticker-label').count()) >= 1, 'rewards: locked stickers show a requirement');
await shot('15-rewards');
await go('map');
await page.waitForTimeout(600);
ok((await page.locator('[data-testid=map-node]').count()) >= 27, 'map: progress path rendered');
await shot('16-map');
await page.locator('[data-testid=map-node]').first().click({ force: true });
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=letter-detail]').isVisible(), 'map: tapping a letter node opens the letter screen');
ok(await page.locator('[data-testid=tab-trace]').isVisible(), 'map: the letter screen has one write button');
await page.click('[data-testid=topbar-back]');
await page.waitForTimeout(400);
ok((await page.locator('[data-testid=map-node]').count()) >= 27, 'map: back from a letter returns to the map');
await go('');
await page.waitForTimeout(400);
await page.click('[data-testid=parent-btn]');
await page.waitForTimeout(300);
ok(page.url().includes('#/parent'), 'parent: gear opens settings');
await passGate();
ok((await page.locator('[data-testid=profile-summary]').innerText()).includes('נוֹגָה'), 'parent: profile shown');
ok(await page.locator('[data-testid=about]').isVisible(), 'parent: about section');
ok((await page.locator('[data-testid=tts-status]').innerText()).includes('הקלטות'), 'parent: natural recordings reported');
ok(await page.locator('[data-testid=prizes-help]').isVisible(), 'parent: prize system is explained');
await shot('17-parent');
await page.click('[data-testid=difficulty-3]');
ok((await page.evaluate(() => JSON.parse(localStorage.getItem('hebrew-kids-app:v1')).settings.difficulty)) === 3, 'parent: difficulty saved');
await page.click('[data-testid=difficulty-auto]');
await page.click('[data-testid=reset]');
await page.click('[data-testid=reset-confirm]');
await page.waitForTimeout(300);
ok((await stars()) === 0, 'parent: reset progress works');

// persistence
await page.reload();
await page.waitForTimeout(500);
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('hebrew-kids-app:v1')).settings.vowels);
ok(Array.isArray(saved) && saved.length >= 1, 'settings persisted in localStorage: ' + saved.join(','));

// phone-size home shot
await page.setViewportSize({ width: 390, height: 844 });
await go('');
await page.waitForTimeout(800);
await shot('18-home-phone');
// sticky header: content scrolls *under* an opaque top bar (no overlap)
for (const [hash, name] of [['stories', '19-stories-phone'], ['games', '20-games-phone'], ['nikud', '21-nikud-phone']]) {
  await go(hash);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(400);
  const bar = await page.locator('.topbar').boundingBox();
  const hit = await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.topbar'), { x: bar.x + bar.width / 2, y: bar.y + bar.height / 2 });
  const bg = await page.locator('.topbar').evaluate((el) => getComputedStyle(el).backgroundColor);
  ok(bar.y >= -1 && hit && bg !== 'rgba(0, 0, 0, 0)', `${hash}: top bar stays on top while scrolling (phone)`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok(!overflow, `${hash}: no horizontal overflow at 390px`);
  if (hash === 'nikud') {
    const last = await page.locator('[data-testid=nikud-card]').last().boundingBox();
    const dock = await page.locator('[data-testid=owl-dock]').boundingBox();
    ok(last && dock && last.y + last.height <= dock.y + 2, 'nikud: owl dock does not cover the last lesson card');
  }
  await shot(name);
}
await go('stories/tsav-1');
await page.waitForTimeout(400);
await shot('21b-story-reader-phone');
const sceneBox = await page.locator('[data-testid=scene]').boundingBox();
const storyDock = await page.locator('[data-testid=owl-dock]').boundingBox();
const navBox = await page.locator('[data-testid=story-controls]').boundingBox();
const prevBox = await page.locator('[data-testid=story-prev]').boundingBox();
const nextBox = await page.locator('[data-testid=story-next]').boundingBox();
ok(sceneBox && sceneBox.height >= 150, 'story phone: illustration uses a healthy share of the screen');
ok(sceneBox && storyDock && sceneBox.y + sceneBox.height <= storyDock.y + 2, 'story phone: owl dock does not cover the illustration');
ok(navBox && storyDock && navBox.y + navBox.height <= storyDock.y + 2, 'story phone: owl dock does not cover the nav');
ok(prevBox && nextBox && Math.abs(prevBox.width - nextBox.width) <= 2 && Math.abs(prevBox.height - nextBox.height) <= 2 && Math.abs(prevBox.y - nextBox.y) <= 2, 'story phone: back and next are the same size and aligned');
const storyGlyphs = await page.evaluate(() => {
  const a = document.querySelector('[data-testid=story-prev] .arrow-icon')?.getBoundingClientRect();
  const b = document.querySelector('[data-testid=story-next] .arrow-icon')?.getBoundingClientRect();
  return a && b ? { aw: a.width, ah: a.height, bw: b.width, bh: b.height } : null;
});
ok(storyGlyphs && Math.abs(storyGlyphs.aw - storyGlyphs.bw) < 0.5 && Math.abs(storyGlyphs.ah - storyGlyphs.bh) < 0.5, 'story phone: back and next arrow glyphs are the same size');

const checkLetterLayout = async (label) => {
  const mid = (await page.evaluate(() => document.documentElement.clientWidth)) / 2;
  const title = await page.locator('.topbar-title').boundingBox();
  const write = await page.locator('[data-testid=tab-trace]').boundingBox();
  const example = await page.locator('.example-card').boundingBox();
  const nav = await page.locator('[data-testid=letter-nav]').boundingBox();
  const prev = await page.locator('[data-testid=prev-letter]').boundingBox();
  const next = await page.locator('[data-testid=next-letter]').boundingBox();
  const dock = await page.locator('[data-testid=owl-dock]').boundingBox();
  ok(title && Math.abs(title.x + title.width / 2 - mid) < 8, `${label}: header title is centered`);
  ok(write && dock && write.y + write.height <= dock.y + 2, `${label}: owl does not cover the write button`);
  ok(example && dock && example.y + example.height <= dock.y + 2, `${label}: owl does not cover the example word`);
  ok(nav && dock && nav.y + nav.height <= dock.y + 2, `${label}: owl does not cover letter prev/next`);
  ok(prev && next && Math.abs(prev.width - next.width) <= 2 && Math.abs(prev.height - next.height) <= 2 && Math.abs(prev.y - next.y) <= 2, `${label}: prev/next are the same size and aligned`);
  ok(prev && next && Math.min(prev.x, next.x) > 40, `${label}: prev/next are inset, not at the screen edges`);
  const navMid = (prev.x + prev.width / 2 + next.x + next.width / 2) / 2;
  ok(Math.abs(navMid - mid) < 16, `${label}: prev/next are centered`);
  const glyphs = await page.evaluate(() => {
    const a = document.querySelector('[data-testid=prev-letter] .arrow-icon')?.getBoundingClientRect();
    const b = document.querySelector('[data-testid=next-letter] .arrow-icon')?.getBoundingClientRect();
    return a && b ? { aw: a.width, ah: a.height, bw: b.width, bh: b.height } : null;
  });
  ok(glyphs && Math.abs(glyphs.aw - glyphs.bw) < 0.5 && Math.abs(glyphs.ah - glyphs.bh) < 0.5, `${label}: prev/next arrow glyphs are the same size`);
};

ok(await page.locator('[data-testid=story-listen]').isVisible(), 'story phone: labelled listen button is visible with the text');

await go('letters/' + encodeURIComponent('א'));
await page.waitForTimeout(400);
ok((await page.locator('.tabs .tab').count()) === 0, 'letter phone: no top write tab');
await checkLetterLayout('letter phone');
await shot('letter-detail-phone-390');

// compact phone 360×640 + tablet 820×1180: no overflow, gear reachable, owl dock reserved
for (const [w, h, label] of [[360, 640, 'small-phone'], [820, 1180, 'tablet']]) {
  await page.setViewportSize({ width: w, height: h });
  await go('');
  await page.waitForTimeout(400);
  ok(await page.locator('[data-testid=parent-btn]').isVisible(), `${label}: parent button visible`);
  const pb = await page.locator('[data-testid=parent-btn]').boundingBox();
  ok(pb && pb.width >= 48 && pb.height >= 48, `${label}: parent button is at least 48px`);
  ok((await page.locator('[data-testid^=tile-]').count()) === 6, `${label}: 6 home tiles`);
  const lastTile = await page.locator('[data-testid^=tile-]').last().boundingBox();
  ok(lastTile && lastTile.y + lastTile.height <= h + 8, `${label}: home tiles fit in the viewport`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok(!overflow, `${label}: home has no horizontal overflow`);
  await shot(`home-${label}`);
  await go('stories/tsav-1');
  await page.waitForTimeout(300);
  const overflowStory = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok(!overflowStory, `${label}: story reader has no horizontal overflow`);
  const navB = await page.locator('[data-testid=story-controls]').boundingBox();
  const dockB = await page.locator('[data-testid=owl-dock]').boundingBox();
  const listenB = await page.locator('[data-testid=story-listen]').boundingBox();
  ok(navB && dockB && navB.y + navB.height <= dockB.y + 2, `${label}: owl dock does not cover story nav`);
  ok(listenB && !await page.locator('[data-testid=story-controls] [data-testid=story-listen]').count(), `${label}: listen stays with the text`);
  await shot(`story-reader-${label}`);

  if (label === 'small-phone') {
    await go('nikud');
    await page.waitForTimeout(300);
    await page.locator('[data-testid=nikud-card]').last().scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const last = await page.locator('[data-testid=nikud-card]').last().boundingBox();
    const dock = await page.locator('[data-testid=owl-dock]').boundingBox();
    ok(last && dock && last.y + last.height <= dock.y + 2, 'nikud small-phone: owl dock does not cover the last lesson card');
    await page.click('[data-testid=nikud-card][data-vowel=kamatz]');
    await page.waitForTimeout(400);
    await page.click('[data-testid=nikud-hear-sound]');
    await page.waitForTimeout(300);
    ok((await page.locator('[data-testid=owl-speech]').count()) === 0, 'nikud small-phone: tapping a sound does not make the owl comment');
    await shot('nikud-small-phone');
  }

  await go('letters/' + encodeURIComponent('א'));
  await page.waitForTimeout(300);
  const overflowLetter = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok(!overflowLetter, `${label}: letter detail has no horizontal overflow`);
  await checkLetterLayout(`letter ${label}`);
  await shot(`letter-detail-${label}`);
}


await page.setViewportSize({ width: 390, height: 844 });
await go('games/picture');
await page.locator('[data-testid=option]').first().waitFor({ state: 'visible', timeout: 10000 });
const covered = await page.evaluate(() => {
  const opt = document.querySelector('[data-testid=option]');
  const r = opt.getBoundingClientRect();
  const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return el?.closest('.owl-dock') ? true : el?.closest('[data-testid=option], .option-wrap, .quiz-options') ? false : 'unknown:' + (el?.className || el?.tagName);
});
ok(covered === false, 'owl dock does not cover quiz answers (' + covered + ')');
const dock = await page.locator('[data-testid=owl-dock]').boundingBox();
ok(dock && dock.y + 4 >= 844 - 160, 'owl dock sits in the reserved bottom area');


// ---- teach Lulu ("לַמְּדִי אֶת לוּלוּ")
await page.setViewportSize({ width: 390, height: 844 });
await go('');
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=teach-entry]').isVisible(), 'teach: prominent entry on the home screen');
await page.click('[data-testid=teach-entry]');
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=teach-screen]').isVisible(), 'teach: screen opens');
ok((await page.locator('[data-testid=owl-dock]').count()) === 0, 'teach: no second mascot dock (Lulu is on the stage)');
await page.click('[data-testid=teach-start]');
await page.waitForTimeout(500);
const teachWords = [];
let sawCorrect = false;
let sawMistake = false;
for (let r = 0; r < 8; r++) {
  const scr = page.locator('[data-testid=teach-screen]');
  await page.locator('[data-testid=teach-judge]').waitFor({ state: 'visible', timeout: 8000 });
  const word = (await page.locator('[data-testid=teach-word]').innerText()).trim();
  teachWords.push(word);
  const lulu = await scr.getAttribute('data-lulu');
  if (lulu === 'correct') {
    sawCorrect = true;
    await page.click('[data-testid=teach-correct]');
  } else {
    sawMistake = true;
    await page.click('[data-testid=teach-wrong]');
    await page.locator('[data-testid=teach-options]').waitFor({ state: 'visible', timeout: 5000 });
    const opts = page.locator('[data-testid=teach-option]');
    ok((await opts.count()) >= 2 && (await opts.count()) <= 3, `teach: mistake round offers 2–3 spoken options (${await opts.count()})`);
    ok((await opts.allInnerTexts()).every((s) => !/[\u05D0-\u05EA]/.test(s)), 'teach: options are speakers, not written words');
    await page.locator('[data-testid=teach-option][data-correct="1"]').click();
  }
  // wait for the next round or the end
  await page.waitForFunction(
    (prev) => {
      const s = document.querySelector('[data-testid=teach-screen]');
      return s && (s.getAttribute('data-phase') === 'done' || Number(s.getAttribute('data-round')) !== prev);
    },
    r,
    { timeout: 10000 },
  );
}
ok(new Set(teachWords).size === teachWords.length, 'teach: no repeated word in a session');
ok(sawCorrect && sawMistake, `teach: session mixes correct and mistaken readings (correct=${sawCorrect}, mistake=${sawMistake})`);
ok(await page.locator('[data-testid=teach-done]').isVisible(), 'teach: session ends after 8 rounds');
const nb = await page.locator('[data-testid=teach-notebook]').innerText();
ok(/לִמַּדְתְּ אוֹתִי/.test(nb), 'teach: notebook shows how many words the child taught Lulu (' + nb.trim() + ')');
const taughtSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('hebrew-kids-app:v1') || '{}').progress?.taught?.length ?? 0);
ok(taughtSaved > 0, `teach: notebook is persisted in localStorage (${taughtSaved})`);

const real = errors.filter((e) => !/speech|favicon/i.test(e));
ok(real.length === 0, 'no console/page errors' + (real.length ? ': ' + real.join(' | ') : ''));
await browser.close();
console.log('\nALL E2E CHECKS PASSED');
