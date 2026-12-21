#!/usr/bin/env node
/**
 * End-to-end verification of The Requirements Draw.
 *
 * Runs the real built index.html in Chrome through:
 * landing → guide → lever pull → card eject → bilingual scratch hints →
 * bilingual answer flip → next draw → persistence → reset → keyboard →
 * 40-card exhaustion → mobile touch → reduced motion → offline file.
 *
 * Usage: npm install && npm test
 */
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const chromePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const html = await readFile(join(root, 'index.html'));
const server = http.createServer((request, response) => {
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(html);
});
await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
const url = 'http://127.0.0.1:' + server.address().port + '/';

const failures = [];
const consoleErrors = [];
const shots = [];

function check(condition, message) {
  if (condition) {
    console.log('  ✓ ' + message);
  } else {
    failures.push(message);
    console.error('  ✗ ' + message);
  }
}

async function shot(page, name) {
  const path = join(root, '.artifacts', name + '.png');
  await page.screenshot({ path });
  shots.push(name);
  console.log('    · screenshot ' + name);
}

async function waitReady(page) {
  await page.waitForSelector('body[data-ready="true"]', { timeout: 8000 });
  await page.waitForTimeout(350);
}

async function deckCount(page) {
  return Number((await page.locator('#deckCount').textContent()).trim());
}

async function waitOverlay(page) {
  await page.waitForSelector('#overlay.is-open', { timeout: 10000 });
  await page.waitForSelector('#overlay.is-settled', { timeout: 5000 });
  await page.waitForTimeout(350);
}

async function closeOverlay(page) {
  await page.waitForFunction(() => !document.querySelector('#overlay').classList.contains('is-open'), { timeout: 5000 });
  await page.waitForTimeout(320);
}

function watch(page, label) {
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(label + ' console: ' + message.text());
  });
  page.on('pageerror', error => consoleErrors.push(label + ' pageerror: ' + error.message));
}

let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--disable-gpu', '--no-first-run']
  });

  /* ------------------------------------------------------------
     Desktop — the full interaction
     ------------------------------------------------------------ */
  console.log('\nDesktop · 1440 × 900');
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  watch(page, 'desktop');
  await page.goto(url, { waitUntil: 'load' });
  await waitReady(page);

  check(await deckCount(page) === 0, 'deck starts at 0 / 40');
  check((await page.locator('#deckTotal').textContent()).trim() === '40', 'deck total is 40');
  check(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    'no horizontal overflow at 1440px'
  );
  const machineBox = await page.locator('#machineEl').boundingBox();
  const leverBox = await page.locator('#lever').boundingBox();
  check(Boolean(machineBox && leverBox), 'machine and lever are rendered');
  check(leverBox.x + leverBox.width <= 1441, 'lever stays inside the viewport');
  check(machineBox.height > 400, 'machine has hero presence (' + Math.round(machineBox.height) + 'px tall)');
  await shot(page, '01-desktop-landing');

  await page.locator('#guideButton').click();
  await page.waitForTimeout(350);
  check(await page.locator('#guide').evaluate(node => node.open), 'field guide opens');
  check((await page.locator('#guideBankTitle').textContent()).includes('EquipLend'), 'field guide is populated from the bank');
  await shot(page, '01b-desktop-guide');
  await page.locator('#guideCta').click();
  await page.waitForTimeout(300);
  check(!(await page.locator('#guide').evaluate(node => node.open)), 'field guide closes');

  await page.locator('#lever').click();
  await page.waitForTimeout(700);
  check(
    await page.locator('#machineEl').evaluate(node => node.classList.contains('is-busy')),
    'machine locks while the reels spin'
  );
  await shot(page, '02-desktop-spinning');

  await page.waitForSelector('#overlay.is-open', { timeout: 10000 });
  await page.waitForTimeout(230);
  await shot(page, '02b-desktop-eject');
  await page.waitForSelector('#overlay.is-settled', { timeout: 5000 });
  await page.waitForTimeout(350);
  check(await page.locator('#overlay').getAttribute('role') === 'dialog', 'overlay is a dialog');
  check(await page.locator('#overlay').getAttribute('aria-modal') === 'true', 'overlay is modal');
  const cardId = await page.locator('#overlay').getAttribute('data-card');
  check(/^Q\d{2}$/.test(cardId || ''), 'card id is well formed: ' + cardId);
  const suffix = (cardId || 'Q00').slice(1);
  const reelValues = await page.locator('.reel').evaluateAll(nodes => nodes.map(node => node.dataset.value));
  check(
    JSON.stringify(reelValues) === JSON.stringify(['Q', suffix[0], suffix[1]]),
    'reels encode the drawn card (' + reelValues.join(' ') + ')'
  );
  check(await deckCount(page) === 1, 'deck count advanced to 1');
  const questionEn = (await page.locator('#cardQuestionEn').textContent()).trim();
  const questionRu = (await page.locator('#cardQuestionRu').textContent()).trim();
  check(questionEn.length > 40, 'English question is present (' + questionEn.length + ' chars)');
  check(questionRu.length > 40, 'Russian question is present (' + questionRu.length + ' chars)');
  check(/[Ѐ-ӿ]/.test(questionRu), 'Russian question contains Cyrillic');
  check((await page.locator('#cardBasisText').textContent()).trim().length > 3, 'source basis is present in both-language form');
  check(
    await page.evaluate(() => document.querySelector('#overlay').contains(document.activeElement)),
    'focus moved into the dialog'
  );
  check(
    await page.evaluate(() => document.activeElement !== document.body),
    'dialog focus is on an interactive element'
  );
  await shot(page, '03-desktop-card');

  const hintText = (await page.locator('#hintText0').textContent()).trim();
  check(hintText.length > 20, 'hint copy is present before scratching');
  check(/[Ѐ-ӿ]/.test(hintText) && /[A-Za-z]/.test(hintText), 'hint content is bilingual');
  const canvas = page.locator('.scratch[data-hint="0"] .scratch__canvas');
  await canvas.scrollIntoViewIfNeeded();
  const canvasBox = await canvas.boundingBox();
  check(Boolean(canvasBox && canvasBox.width > 100), 'scratch foil is laid out');
  await page.mouse.move(canvasBox.x + canvasBox.width * 0.08, canvasBox.y + canvasBox.height * 0.25);
  await page.mouse.down();
  for (let row = 0; row < 4; row += 1) {
    const y = canvasBox.y + 10 + ((canvasBox.height - 20) * row) / 3;
    await page.mouse.move(canvasBox.x + canvasBox.width * 0.08, y, { steps: 4 });
    await page.mouse.move(canvasBox.x + canvasBox.width * 0.92, y, { steps: 18 });
  }
  await page.mouse.up();
  await page.waitForSelector('.scratch[data-hint="0"].is-revealed', { timeout: 4500 });
  check(
    await page.locator('.scratch[data-hint="0"]').evaluate(node => node.classList.contains('is-revealed')),
    'scratching opens the first hint'
  );
  await shot(page, '04-desktop-hint');

  const secondCanvas = page.locator('.scratch[data-hint="1"] .scratch__canvas');
  await secondCanvas.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('.scratch[data-hint="1"].is-revealed', { timeout: 2500 });
  await page.waitForTimeout(140);
  check(
    await page.locator('.scratch[data-hint="1"]').evaluate(node => node.classList.contains('is-revealed')),
    'Enter on the foil reveals the second hint'
  );
  check(
    await page.evaluate(() => document.activeElement.id) === 'flipButton',
    'focus moves to the reveal-answer button after a keyboard hint'
  );

  await page.locator('#flipButton').click();
  await page.waitForTimeout(1350);
  check(
    await page.locator('#overlay').evaluate(node => node.classList.contains('is-flipped')),
    'card flips to the answer side'
  );
  check(
    await page.locator('#faceFront').evaluate(node => node.inert === true),
    'question face is inert after the flip'
  );
  const answerEn = (await page.locator('#answerEn').textContent()).trim();
  const answerRu = (await page.locator('#answerRu').textContent()).trim();
  check(answerEn.length > 60, 'English model answer is present (' + answerEn.length + ' chars)');
  check(answerRu.length > 60, 'Russian model answer is present (' + answerRu.length + ' chars)');
  check(/[Ѐ-ӿ]/.test(answerRu), 'Russian model answer contains Cyrillic');
  const answerTitle = (await page.locator('#answerTitle').textContent()).trim();
  check(/[Ѐ-ӿ]/.test(answerTitle) && /[A-Za-z]/.test(answerTitle), 'answer header shows the bilingual topic');
  check((await page.locator('#answerSourceText').textContent()).trim().length > 3, 'answer side retains the source basis');
  await shot(page, '05-desktop-answer');

  await page.locator('#nextBack').click();
  await page.waitForFunction(() => !document.querySelector('#overlay').classList.contains('is-open'), { timeout: 5000 });
  await waitOverlay(page);
  const secondId = await page.locator('#overlay').getAttribute('data-card');
  check(secondId !== cardId, 'next draw produces a different card');
  check(await deckCount(page) === 2, 'deck count advanced to 2');
  await page.keyboard.press('Escape');
  await closeOverlay(page);
  check(
    !(await page.locator('#overlay').evaluate(node => node.classList.contains('is-open'))),
    'Escape closes the card'
  );

  await page.reload({ waitUntil: 'load' });
  await waitReady(page);
  check(await deckCount(page) === 2, 'deck progress survives a reload');

  await page.locator('#resetButton').click();
  await page.locator('#resetButton').click();
  await page.waitForTimeout(400);
  check(await deckCount(page) === 0, 'two-click reset returns the deck to 0');

  await page.locator('#lever').dblclick({ delay: 40 });
  await waitOverlay(page);
  check(await deckCount(page) === 1, 'rapid double-click draws exactly one card');
  await page.keyboard.press('Escape');
  await closeOverlay(page);

  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
  await page.keyboard.press('Space');
  await waitOverlay(page);
  check(await deckCount(page) === 2, 'Space draws a card when focus is not on a control');
  await page.keyboard.press('Escape');
  await closeOverlay(page);

  await page.locator('#soundButton').click();
  check(
    await page.locator('#soundButton').evaluate(node => node.classList.contains('is-muted')),
    'sound can be muted'
  );
  await page.reload({ waitUntil: 'load' });
  await waitReady(page);
  check(
    await page.locator('#soundButton').evaluate(node => node.classList.contains('is-muted')),
    'mute preference survives a reload'
  );
  await page.locator('#soundButton').click();

  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('equiplend.deck.v2'));
    saved.cursor = 39;
    localStorage.setItem('equiplend.deck.v2', JSON.stringify(saved));
  });
  await page.reload({ waitUntil: 'load' });
  await waitReady(page);
  check(await deckCount(page) === 39, 'deck can be prepared at 39 / 40');

  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
  await page.keyboard.press('Space');
  await waitOverlay(page);
  check(await deckCount(page) === 40, 'the last card reaches 40 / 40');
  await page.keyboard.press('Escape');
  await closeOverlay(page);

  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
  await page.keyboard.press('Space');
  await page.waitForTimeout(500);
  const toast = await page.locator('#toast').textContent();
  check(/deck complete/i.test(toast), 'exhausted deck announces a reshuffle');
  await waitOverlay(page);
  check(await deckCount(page) === 1, 'exhausted deck restarts at 1 / 40');
  await page.keyboard.press('Escape');
  await closeOverlay(page);

  await context.close();

  /* ------------------------------------------------------------
     Mobile — 390 × 844, touch
     ------------------------------------------------------------ */
  console.log('\nMobile · 390 × 844');
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });
  const mp = await mobile.newPage();
  watch(mp, 'mobile');
  await mp.goto(url, { waitUntil: 'load' });
  await waitReady(mp);
  check(
    await mp.evaluate(() => window.innerWidth <= 391),
    'mobile layout viewport is 390px (not zoomed out)'
  );
  check(
    await mp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    'no horizontal overflow on mobile'
  );
  const mobileLever = await mp.locator('#lever').boundingBox();
  check(mobileLever && mobileLever.x + mobileLever.width <= 391, 'lever fits the mobile viewport');
  await shot(mp, '06-mobile-landing');

  await mp.locator('#jewelButton').tap();
  await waitOverlay(mp);
  const mobileQuestionEn = (await mp.locator('#cardQuestionEn').textContent()).trim();
  const mobileQuestionRu = (await mp.locator('#cardQuestionRu').textContent()).trim();
  check(mobileQuestionEn.length > 40 && mobileQuestionRu.length > 40, 'mobile card shows both languages');
  const mobileSerial = await mp.locator('#cardSerial').boundingBox();
  const mobileClose = await mp.locator('#closeButton').boundingBox();
  check(Boolean(mobileSerial && mobileClose), 'mobile card meta and close button are rendered');
  check(
    mobileSerial.x + mobileSerial.width < mobileClose.x,
    'card serial clears the close button on mobile'
  );
  const mobileFlip = await mp.locator('#flipButton').boundingBox();
  check(Boolean(mobileFlip), 'mobile card actions are rendered');
  check(mobileFlip.y + mobileFlip.height <= 845, 'primary action is inside the mobile viewport');
  check(
    await mp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    'open card does not create horizontal overflow'
  );
  await shot(mp, '07-mobile-card');

  const touchCanvas = mp.locator('.scratch[data-hint="0"] .scratch__canvas');
  await touchCanvas.scrollIntoViewIfNeeded();
  const touchBox = await touchCanvas.boundingBox();
  const cdp = await mobile.newCDPSession(mp);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: touchBox.x + 16, y: touchBox.y + touchBox.height * 0.3, id: 1 }]
  });
  for (let row = 0; row < 3; row += 1) {
    const y = touchBox.y + 10 + ((touchBox.height - 20) * row) / 2;
    for (let step = 1; step <= 6; step += 1) {
      const x = touchBox.x + 16 + ((touchBox.width - 32) * step) / 6;
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y, id: 1 }]
      });
      await mp.waitForTimeout(22);
    }
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await mp.waitForSelector('.scratch[data-hint="0"].is-revealed', { timeout: 4500 });
  check(
    await mp.locator('.scratch[data-hint="0"]').evaluate(node => node.classList.contains('is-revealed')),
    'touch scratching opens the first hint on mobile'
  );
  await shot(mp, '07b-mobile-hint');

  await mp.locator('#flipButton').tap();
  await mp.waitForTimeout(1300);
  check(
    await mp.locator('#overlay').evaluate(node => node.classList.contains('is-flipped')),
    'mobile card flips to the answer'
  );
  await shot(mp, '08-mobile-answer');
  await mp.locator('#closeButton').tap();
  await closeOverlay(mp);
  check(
    !(await mp.locator('#overlay').evaluate(node => node.classList.contains('is-open'))),
    'mobile close button dismisses the card'
  );
  await mobile.close();

  /* ------------------------------------------------------------
     Reduced motion — alternate animation path
     ------------------------------------------------------------ */
  console.log('\nReduced motion · 1280 × 800');
  const reduced = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce'
  });
  const rp = await reduced.newPage();
  watch(rp, 'reduced');
  await rp.goto(url, { waitUntil: 'load' });
  await waitReady(rp);
  check(
    await rp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    'no horizontal overflow at 1280px'
  );
  await rp.locator('#jewelButton').click();
  await waitOverlay(rp);
  check(
    await rp.locator('#overlay').evaluate(node => node.classList.contains('is-open')),
    'reduced-motion path still draws a card'
  );
  await shot(rp, '09-reduced-motion');
  await rp.keyboard.press('Escape');
  await closeOverlay(rp);
  await reduced.close();

  /* ------------------------------------------------------------
     Offline — open index.html directly, no server
     ------------------------------------------------------------ */
  console.log('\nOffline · file://');
  const offline = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const op = await offline.newPage();
  watch(op, 'offline');
  await op.goto(pathToFileURL(join(root, 'index.html')).href, { waitUntil: 'load' });
  await waitReady(op);
  check(await deckCount(op) === 0, 'boots from a local file with a fresh deck');
  await op.locator('#jewelButton').click();
  await waitOverlay(op);
  check(
    await op.locator('#overlay').evaluate(node => node.classList.contains('is-open')),
    'draws a card without a server'
  );
  await op.keyboard.press('Escape');
  await closeOverlay(op);
  await offline.close();

  /* ------------------------------------------------------------
     Result
     ------------------------------------------------------------ */
  check(consoleErrors.length === 0, 'no browser console errors' + (consoleErrors.length ? ': ' + consoleErrors.join(' | ') : ''));

  console.log('\n' + shots.length + ' screenshots written to .artifacts/');
  if (failures.length) {
    console.error('\nFAILED — ' + failures.length + ' check(s):');
    failures.forEach(failure => console.error('  · ' + failure));
    process.exitCode = 1;
  } else {
    console.log('\nPASS — all checks succeeded.');
  }
} catch (error) {
  console.error('\nFATAL', error);
  process.exitCode = 2;
} finally {
  if (browser) await browser.close().catch(() => {});
  await new Promise(resolveClose => server.close(resolveClose));
}
