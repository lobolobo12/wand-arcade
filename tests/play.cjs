// Run from the repository root with Playwright and Chromium installed.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const url = new URL(process.argv[2] || 'index.html', pathToFileURL(path.resolve('index.html'))).href;
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.setDefaultTimeout(5000);
    await page.goto(url);
    const click = (sel) => page.locator(sel).click();
    for (const [width, height] of [
      [320, 640],
      [360, 800],
      [412, 892],
      [844, 390],
      [800, 1010],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height });
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'overflow ' + width,
      );
    }
    await click('#sound');
    await click('#scores');
    await click('#open0');
    await click('#start');
    await page.waitForFunction(() => field.score >= 1);
    await page.keyboard.down('ArrowLeft');
    await page.waitForFunction(() => field.hat < 0.3);
    await page.keyboard.up('ArrowLeft');
    await click('#pause');
    const before = await page.evaluate(() => field.clock);
    await page.waitForTimeout(100);
    assert.equal(before, await page.evaluate(() => field.clock));
    await click('#resume');
    async function endRound() {
      await page.evaluate(() => {
        field.clock = games[game].secs - 0.01;
      });
      await page.waitForSelector('#again');
      await click('#leave');
    }
    await endRound();
    await page.reload();
    assert(await page.evaluate(() => best[0] >= 1 && !sounds));
    await page.setViewportSize({ width: 390, height: 844 });
    const open = async (i) => {
      await page.locator('.card').nth(i).tap();
      await click('#start');
      await page.waitForFunction(() => field?.running);
    };
    await open(1);
    const box = await page.locator('#board').boundingBox();
    const paths = () => page.evaluate(() => field.runePoints());
    for (const [x, y] of await paths()) await page.touchscreen.tap(box.x + x, box.y + y);
    assert.equal(await page.evaluate(() => field.score), 0);
    for (let n = 0; n < 3; n++) {
      await page.waitForFunction(() => field.clock >= field.next);
      const points = await paths();
      for (const [i, [x, y]] of points.entries()) {
        await page.mouse.move(box.x + x, box.y + y, { steps: 5 });
        if (!i) await page.mouse.down();
      }
      await page.mouse.up();
      assert.equal(await page.evaluate(() => field.score), n + 1);
    }
    await endRound();
    await open(2);
    await page.waitForFunction(() => field.items.length);
    const [x, y] = await page.evaluate(() => [
      field.items[0].x * field.width,
      field.items[0].y * field.height,
    ]);
    await page.touchscreen.tap(box.x + x, box.y + y);
    assert.equal(await page.evaluate(() => field.score), 1);
    await endRound();
    await click('#lab');
    const area = await page.locator('#canvas').boundingBox();
    await page.touchscreen.tap(area.x + 100, area.y + 100);
    assert.equal(await page.locator('#completed').innerText(), '1/5');
    await page.selectOption('#repeat', '3');
    await page.selectOption('#add', 'sound');
    await page.locator('#stack button[title="Move up"]').last().click();
    await click('#code');
    assert.match(await page.locator('pre').innerText(), /play\("Chirp"\)/);
    await click('#ok');
    await page.locator('#canvas').tap();
    assert.equal(await page.locator('#completed').innerText(), '2/5');
    await click('#missions');
    await click('#ok');
    await page.reload();
    await click('#lab');
    assert.equal(await page.locator('#repeat').inputValue(), '3');
    await click('#reset');
    await click('#home');
    await page.addInitScript(() => {
      window.ArcadeBluetooth = {
        connect() {
          setTimeout(() => window.wandEvent('connected'), 35);
        },
        disconnect() {},
        feedback() {},
      };
    });
    await page.reload();
    await click('#connect');
    await click('#pair');
    await page.waitForSelector('#capture');
    await page.evaluate(() => {
      for (const pose of [
        [0, 0, 1024, 0],
        [280, 0, 984, 0],
        [0, 280, 984, 0],
      ]) {
        window.wandEvent('motion', pose);
        window.wandEvent('button', true);
        window.wandEvent('button', false);
      }
      for (let i = 0; i < 8; i++) window.wandEvent('motion', [-280, 0, -984, 0]);
    });
    assert(await page.evaluate(() => wand.x > 0.81 && wand.x < 0.87 && wand.y > 0.47 && wand.y < 0.53));
    await page.locator('#sensitivity').fill('40');
    assert.equal(await page.locator('#gain').innerText(), '40%');
    await click('#defaults');
    await click('#done');
    await open(0);
    assert(await page.evaluate(() => field.hat > 0.75));
    await page.evaluate(() => window.wandEvent('lost'));
    assert.equal(await page.evaluate(() => field.running), false);
    await click('#leave');
    assert.deepEqual(errors, []);
    console.log('Passed layout, all games, persistence, Spell Lab and simulated Android wand tests:', url);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
