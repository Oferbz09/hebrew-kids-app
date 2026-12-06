/**
 * Verifies the single-file release by opening it via file:// (no server).
 *   npm run build:single && npm run e2e:single
 */
import { chromium } from 'playwright';
import path from 'node:path';
import fs from 'node:fs';

const FILE = path.resolve(process.env.SINGLE_FILE ?? '../hebrew-kids-app-release/hebrew-kids-app.html');
const URL = 'file://' + FILE;
const SHOTS = path.resolve('../hebrew-kids-app-shots');
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, locale: 'he-IL' });
const page = await ctx.newPage();
const errors = [];
const external = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('request', (r) => { const u = r.url(); if (!u.startsWith('data:') && !u.startsWith('blob:') && u.split('#')[0] !== URL) external.push(u); });

const ok = (c, m) => { if (!c) throw new Error('FAILED: ' + m); console.log('✓', m); };
const go = async (h) => {
  await page.evaluate((hash) => { window.location.hash = '/' + hash; }, h);
  await page.waitForFunction((hash) => location.hash.replace(/^#\/?/, '') === hash, h);
  await page.waitForTimeout(350);
};
const stars = async () => +(await page.locator('[data-testid=star-count]').first().innerText());

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(800);
ok(await page.locator('[data-testid=onboarding]').isVisible(), 'onboarding: shown on first launch');
await page.fill('[data-testid=profile-name]', 'תּוֹם');
await page.click('[data-testid=gender-boy]');
await page.click('[data-testid=age-6]');
await page.click('[data-testid=onboarding-done]');
await page.waitForTimeout(800);
ok(await page.locator('[data-testid=tile-letters]').isVisible(), 'home renders from file://');
ok(await page.locator('img.owl').evaluate((i) => i.complete && i.naturalWidth > 0 && i.src.startsWith('data:')), 'owl image inlined & loaded');
ok(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('40px Rubik', 'בָּ') && [...document.fonts].some((f) => f.family.includes('Rubik') && f.status === 'loaded'); }), 'Rubik (nikud font) loaded from inline data');
ok(await page.evaluate(() => !navigator.serviceWorker?.controller), 'no service worker in single-file mode');
await page.screenshot({ path: path.join(SHOTS, '20-single-file-home.png') });

// letters + tracing
await page.click('[data-testid=tile-letters]');
await page.waitForTimeout(400);
ok((await page.locator('.letter-tile').count()) === 27, 'letters screen (27 letters)');
await page.click('[data-testid="letter-ג"]');
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=letter-detail]').isVisible(), 'letter: detail screen opened');
ok((await page.locator('.tabs .tab').count()) === 0, 'letter: no duplicate write tab');
ok(await page.locator('[data-testid=tab-trace]').isVisible(), 'letter: a single write button is shown');
await page.click('[data-testid=tab-trace]');
await page.waitForTimeout(400);
const n = await page.locator('.stroke-guide').count();
for (let i = 0; i < n; i++) {
  const pts = await page.evaluate((i) => {
    const p = document.querySelectorAll('.stroke-guide')[i]; const m = p.ownerSVGElement.getScreenCTM(); const len = p.getTotalLength();
    return Array.from({ length: 51 }, (_, k) => { const q = p.getPointAtLength((len * k) / 50); return { x: q.x * m.a + m.e, y: q.y * m.d + m.f }; });
  }, i);
  await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down();
  for (const p of pts) await page.mouse.move(p.x, p.y, { steps: 2 });
  await page.mouse.up(); await page.waitForTimeout(250);
}
await page.waitForTimeout(400);
ok((await page.locator('[data-testid=tracer]').getAttribute('data-finished')) === '1', 'tracing letter ג completed');
await page.click('[data-testid=lesson-next]');
await page.waitForTimeout(300);
for (let i = 0; i < 16 && !(await page.locator('[data-testid=lesson-complete]').count()); i++) {
  const next = page.locator('[data-testid=lesson-next]:not([disabled])');
  const hit = page.locator('[data-testid=option][data-correct="1"]').first();
  if (await hit.count()) {
    await hit.click();
    await page.waitForTimeout(300);
  } else if (await next.count()) {
    await next.click();
    await page.waitForTimeout(300);
  } else break;
}
ok(await page.locator('[data-testid=lesson-complete]').isVisible(), 'letter lesson completed');
ok((await stars()) >= 1, 'stars awarded for the letter lesson');

// nikud: list + lesson, no owl comment on a sound
await go('nikud');
ok((await page.locator('[data-testid=nikud-hint]').count()) === 1, 'nikud: hint invites the child into a lesson');
ok((await page.locator('[data-testid=nikud-card]').count()) >= 2, 'nikud: selected vowels are listed as lessons');
await page.click('[data-testid=nikud-card][data-vowel=kamatz]');
await page.waitForTimeout(400);
await page.click('[data-testid=nikud-hear-sound]');
await page.waitForTimeout(300);
ok((await page.locator('[data-testid=owl-speech]').count()) === 0, 'nikud: tapping a sound does not make the owl comment');

// story
await go('stories');
await page.locator('[data-testid=story-grid] .story-card').first().click();
await page.waitForTimeout(400);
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
ok((await page.locator('[data-testid=story-done]').count()) === 0, 'story: cannot skip to a reward');
for (let g = 0; g < 20 && !(await page.locator('[data-testid=story-quiz]').count()); g++) {
  await page.click('[data-testid=story-next]');
  await page.waitForTimeout(200);
  if (!(await page.locator('[data-testid=story-quiz]').count())) await passPage();
}
ok(await page.locator('[data-testid=story-quiz]').isVisible(), 'story: comprehension question before the reward');
ok(await page.locator('[data-testid=story-quiz] [data-testid=story-q-speak]').isVisible(), 'quiz: the question has a replay speaker');
const quizPrompt = (await page.locator('.story-quiz-q').innerText()).replace(/\s+/g, ' ').trim();
ok(!/^(מי|מה|איפה)\s*\??$/.test(quizPrompt), 'quiz: the chapter question is a full sentence, not a bare מי?');
await page.click('[data-testid=story-quiz-correct]');
await page.waitForTimeout(400);
ok(await page.locator('[data-testid=story-done]').isVisible(), 'story finished');
await page.click('[data-testid=story-restart]');
await page.waitForTimeout(300);
ok(await page.locator('[data-testid=story-text]').isVisible(), 'story: restart from the celebration returns to page 1');
ok(await page.locator('[data-testid=story-next]').isDisabled(), 'story: restart after finishing requires the page check again');
await passPage();
await go('stories');
await page.waitForTimeout(250);
await page.locator('[data-testid=story-grid] .story-card').first().click();
await page.waitForTimeout(400);
ok(!(await page.locator('[data-testid=story-next]').isDisabled()), 'story: leaving and returning mid-page keeps the check');

// game 1: picture ↔ word
await go('games/picture');
await page.locator('[data-testid=option]').first().waitFor({ state: 'visible', timeout: 10000 });
ok((await page.locator('[data-testid=prompt-speaker]').count()) === 0, 'picture: no speaker that would read the word before a choice');
ok((await page.locator('[data-testid=option-speaker]').count()) === 0, 'picture: no option speakers that could reveal the answer');
if ((await page.locator('[data-testid=picture-prompt]').count()) >= 1) {
  const correct = (await page.locator('[data-testid=option][data-correct="1"]').innerText()).trim();
  const prompt = (await page.locator('[data-testid=quiz-prompt]').innerText()).replace('🔊', '').trim();
  ok(!prompt.includes(correct) && (await page.locator('[data-testid=quiz-prompt] .quiz-word').count()) === 0,
    'picture: the answer word is not written next to the picture');
}

await page.locator('[data-testid=option][data-correct="0"]').first().click();
await page.waitForTimeout(250);
ok((await page.locator('.option.wrong').count()) === 1, 'picture game: gentle wrong answer');
for (let q = 0; q < 12 && !(await page.locator('[data-testid=round-complete]').count()); q++) {
  await page.locator('[data-testid=option][data-correct="1"]').click(); await page.waitForTimeout(2100);
}
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'picture game round completed');

// game 2: memory
await go('games/memory');
await page.waitForTimeout(400);
const pairs = await page.locator('[data-testid=mem-card]').evaluateAll((els) => els.map((e) => e.dataset.pair));
const done = new Set();
for (let i = 0; i < pairs.length; i++) {
  if (done.has(pairs[i])) continue;
  const j = pairs.findIndex((p, k) => k !== i && p === pairs[i]);
  await page.locator('[data-testid=mem-card]').nth(i).click(); await page.waitForTimeout(150);
  await page.locator('[data-testid=mem-card]').nth(j).click(); await page.waitForTimeout(700);
  done.add(pairs[i]);
}
await page.waitForTimeout(900);
ok(await page.locator('[data-testid=round-complete]').isVisible(), 'memory game completed');

// rewards
await go('rewards');
await page.waitForTimeout(500);
const before = await stars();
ok(before >= 8, `rewards shows ${before} stars`);
await page.screenshot({ path: path.join(SHOTS, '21-single-file-rewards.png') });

// persistence across reload (and a fresh page load of the file)
await page.reload();
await page.waitForTimeout(600);
ok((await stars()) === before, `stars persist after reload (${before})`);
const page2 = await ctx.newPage();
await page2.goto(URL + '#/letters');
await page2.waitForTimeout(600);
ok(await page2.locator('[data-testid="letter-ג"] .mini-stars').innerText().then((t) => t.includes('★')), 'letter progress persists in a new tab');

const unexpected = external.filter((u) => !/^file:/.test(u) || !/\/audio\/[^/]+\.(mp3|json)$/.test(u));
ok(unexpected.length === 0, 'no remote network requests' + (unexpected.length ? ': ' + unexpected.join(', ') : ''));

ok(errors.length === 0, 'no console/page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
console.log('\nSINGLE-FILE E2E PASSED');
