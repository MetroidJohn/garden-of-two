/* The tab with the page of a town: from day one, and in a world with several towns.   node tests/town-tab.js save.txt out.png */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), assert = require('assert'), [save, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 700 } }), errors = new Set(), shots = [];
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(400);
  await p.evaluate(() => { G.game.start({ her: 'Wren', him: 'Ash' }); G.game.setSpeed(0); }); await p.waitForTimeout(300); await p.keyboard.press('t'); await p.waitForTimeout(500); shots.push((await p.screenshot()).toString('base64')); assert.strictEqual(await p.locator('.town-tab h2.title').innerText(), 'The Garden'); assert.strictEqual(await p.locator('.town-pick').isVisible(), false);
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(900);
  if (!await p.locator('.town-tab').count()) await p.keyboard.press('t'); await p.waitForTimeout(500); const n = await p.locator('.town-pick .pick').count(); console.log(n + ' towns to choose from'); assert(n > 2); shots.push((await p.screenshot()).toString('base64'));
  const name = await p.locator('.town-pick .pick .name').nth(2).innerText(); await p.locator('.town-pick .pick').nth(2).click(); await p.waitForTimeout(2600); assert.strictEqual(await p.locator('.town-tab h2.title').innerText(), name, 'the page did not go along'); assert.strictEqual(await p.evaluate(() => G.town(G.focus).name), name); await p.waitForTimeout(400);
  await p.locator('.town-tab').getByRole('tab', { name: 'Laws' }).click(); await p.waitForTimeout(300); shots.push((await p.screenshot()).toString('base64'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.locator('.sign').click(); await p.waitForTimeout(300); assert.strictEqual(await p.locator('.scroll.card.town h2.title').innerText(), name, 'the sign still works');
  await p.setViewportSize({ width: 1190, height: 356 * 2 }); await p.setContent('<body style="margin:0;background:#777">' + shots.map(s => '<img width="590" src="data:image/png;base64,' + s + '">').join(' ') + '</body>'); await p.waitForTimeout(200); await p.screenshot({ path: out });
  console.log([...errors].join('\n') || 'no errors'); await b.close(); if (errors.size) process.exit(1);
})().catch(e => { console.error(e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
