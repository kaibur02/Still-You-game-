// Plays "still, you" from title to ending in headless Chromium, saving screenshots at key moments
// and a video of the whole run. This is how the images in docs/media were made.
//
//   npm run build && npx vite preview --port 4173 &
//   npm install --no-save playwright-core
//   node tools/capture-demo.mjs http://localhost:4173/ /tmp/still-you-capture
//
// Set CHROMIUM to your Chromium or Chrome binary if it is not /usr/bin/chromium.
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const [base, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, recordVideo: { dir: `${out}/video`, size: { width: 1600, height: 900 } } });
const page = await context.newPage();
const sleep = (ms) => page.waitForTimeout(ms);
const shot = async (name) => { await page.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };

await page.goto(base, { waitUntil: 'networkidle' });
await sleep(2500);
await shot('title');
await page.click('button[data-start="true"]');
await sleep(2500);

const taken = new Set();
let lastScene = '';
for (let step = 0; step < 2500; step++) {
  const state = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const stage = q('[aria-label="still, you — Story Stage"]');
    return {
      ending: !!q('[aria-label^="Ending:"]'),
      explore: !!q('[aria-label="Room exploration controls"]'),
      choice: !!q('[aria-label="Emotional choice"]'),
      reconstruct: !!q('[aria-label="Memory Reconstruction"]'),
      unvisited: [...document.querySelectorAll('button[aria-label^="Inspect"]')].filter(b => !b.getAttribute('aria-label').includes('(examined)')).length,
      act: (document.body.innerText.match(/Act [IVX]+ · [^\n]+/) || [''])[0],
      advance: q('[aria-label="Advance story"]') ? 'advance' : q('[aria-label="Reveal full line"]') ? 'reveal' : '',
      hasStage: !!stage,
    };
  });
  if (state.ending) { await sleep(3500); await shot('ending'); break; }
  if (state.act && state.act !== lastScene) {
    lastScene = state.act;
    await page.keyboard.press('Space'); // reveal the first line in full
    await sleep(1600);
    const name = 'act-' + state.act.split(' · ')[0].replace(/\s+/g, '').toLowerCase();
    if (!taken.has(name)) { taken.add(name); await shot(name); }
    continue;
  }
  if (state.reconstruct) {
    if (!taken.has('reconstruct')) { taken.add('reconstruct'); await sleep(1500); await shot('reconstruct'); }
    const done = await page.evaluate(() => {
      const root = document.querySelector('[aria-label="Memory Reconstruction"]');
      const card = root.querySelector('button[aria-pressed="false"]');
      if (card) { card.click(); return 'card'; }
      return 'all';
    });
    await sleep(1400);
    if (done === 'all') {
      if (!taken.has('reconstruct-done')) { taken.add('reconstruct-done'); await shot('reconstruct-done'); }
      await page.locator('[aria-label="Memory Reconstruction"] button:not([aria-pressed])').last().click();
      await sleep(1500);
    }
    continue;
  }
  if (state.choice) {
    if (!taken.has('choice')) { taken.add('choice'); await sleep(1500); await shot('choice'); }
    await page.locator('[aria-label="Emotional choice"] button').first().click();
    await sleep(1200);
    continue;
  }
  if (state.explore) {
    if (state.unvisited > 0) {
      if (!taken.has('explore')) { taken.add('explore'); await sleep(2000); await shot('explore'); }
      const target = page.locator('button[aria-label^="Inspect"]:not([aria-label*="(examined)"])').first();
      await target.click();
      await sleep(2200);
      if (!taken.has('clue')) { taken.add('clue'); await page.keyboard.press('Space'); await sleep(1500); await shot('clue'); }
      continue;
    }
    await page.locator('[aria-label="Room exploration controls"] button').first().click();
    await sleep(1500);
    continue;
  }
  await page.keyboard.press('Space');
  await sleep(state.advance === 'reveal' ? 250 : 450);
}
await context.close();
await browser.close();
