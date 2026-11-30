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
const go = async (hash) => { await page.goto(BASE + '#/' + hash); await page.waitForTimeout(500); };
const ok = (cond, msg) => { if (!cond) throw new Error('FAILED: ' + msg); console.log('✓', msg); };
const stars = async () => +(await page.locator('[data-testid=star-count]').first().innerText());

await page.goto(BASE);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(1200);
await shot('01-home');
ok(await page.locator('.speech').isVisible(), 'home: owl greets with speech bubble');

// ---- letters + tracing
await page.click('[data-testid=tile-letters]');
await page.waitForTimeout(600);
ok((await page.locator('.letter-tile').count()) === 27, 'letters: 27 letters (22 + 5 finals)');
await shot('02-letters');
await page.click('[data-testid="letter-ב"]');
await page.waitForTimeout(600);
await shot('03-letter-learn');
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
ok(await page.locator('.speech').isVisible(), 'tracing: gentle hint when starting off the green dot');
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
ok((await stars()) > before, 'tracing: stars awarded');
// trace a 3-stroke letter too
await go('letters/' + encodeURIComponent('א'));
await page.click('[data-testid=tab-trace]');
await page.waitForTimeout(400);
await traceAll();
await page.waitForTimeout(400);
ok((await page.locator('[data-testid=tracer]').getAttribute('data-finished')) === '1', 'tracing: letter א (3 strokes) completed');

// ---- nikud
await go('nikud');
await page.click('[data-vowel=hirik]');
await page.click('[data-vowel=holam]');
await page.waitForTimeout(300);
ok((await page.locator('.syllable-card').count()) === 4, 'nikud: filter adds vowels (4 cards)');
await page.click('[data-testid="strip-ל"]');
await page.click('[data-testid=syl-kamatz]');
await page.waitForTimeout(400);
await shot('06-nikud');
const syls = await page.locator('.syl').allInnerTexts();
ok(syls.join(' ') === 'לָ לַ לִ לוֹ', 'nikud: syllables for ל = ' + syls.join(' '));
// back to kamatz+patach for the filter test
await page.click('[data-vowel=hirik]');
await page.click('[data-vowel=holam]');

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
await exactCards.first().click();
await page.waitForTimeout(500);
await page.locator('[data-testid=story-word]').nth(1).click();
await page.waitForTimeout(150);
ok((await page.locator('.word.hl').count()) === 1, 'story: tapped word is highlighted');
await page.click('[data-testid=read-along]');
await page.waitForTimeout(300);
await shot('08-story-reader');
let guard = 0;
while (!(await page.locator('[data-testid=story-done]').count()) && guard++ < 15) {
  await page.click('[data-testid=story-next]');
  await page.waitForTimeout(250);
}
await page.waitForTimeout(500);
ok(await page.locator('[data-testid=story-done]').isVisible(), 'story: finished → celebration');

// ---- quiz games
await go('games');
await shot('09-games');
for (const g of ['picture', 'letter', 'nikud', 'sentence']) {
  await go('games/' + g);
  await page.waitForTimeout(400);
  // one wrong answer first → gentle, no fail
  await page.locator('[data-testid=option][data-correct="0"]').first().click();
  await page.waitForTimeout(300);
  ok((await page.locator('.option.wrong').count()) === 1, `${g}: wrong answer is gently marked, game continues`);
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
await shot('15-rewards');
await go('map');
await page.waitForTimeout(600);
ok((await page.locator('[data-testid=map-node]').count()) > 30, 'map: progress path rendered');
await shot('16-map');
await go('');
await page.waitForTimeout(400);
const pb = await page.locator('[data-testid=parent-btn]').boundingBox();
await page.mouse.move(pb.x + 10, pb.y + 10);
await page.mouse.down();
await page.waitForTimeout(1500);
await page.mouse.up();
await page.waitForTimeout(500);
ok(page.url().includes('#/parent'), 'parent: long-press opens settings');
await shot('17-parent');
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

const real = errors.filter((e) => !/speech|favicon/i.test(e));
ok(real.length === 0, 'no console/page errors' + (real.length ? ': ' + real.join(' | ') : ''));
await browser.close();
console.log('\nALL E2E CHECKS PASSED');
