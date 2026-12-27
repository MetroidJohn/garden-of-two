/* The box where one whispers something, and what becomes of it.   node tests/whisper-page.js save.txt out.png */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), assert = require('assert'), [save, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 760 } }), errors = new Set(), shots = [];
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(400);
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); const q = G.S.people.find(x => x.town === G.focus && !x.at && !x.guest && G.age(x) > 20 && G.age(x) < 45 && !x.sick); window.who = q.id; q.need.food = q.need.water = 90; G.ui.kit.openPerson(q.id); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(900);
  const box = p.locator('.part.night'); await box.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); shots.push((await p.screenshot()).toString('base64')); const ideas = await box.locator('.idea-key').allInnerTexts(); console.log('offered: ' + ideas.join(' | ')); assert.strictEqual(ideas.length, 3);
  for (const text of ['Hello, can you hear me?', 'Get more wood', 'Kill the leader']) {
    await box.locator('input').fill(text); await box.locator('button.main').click(); await p.evaluate(() => G.game.setSpeed(30)); await p.waitForFunction(() => { const q = G.S.people.find(x => x.id === who); return !q || (q.dream && q.dream.state === 'dreamt' && /^(done|no)$/.test(q.dream.st || '')); }, null, { timeout: 25000 }); await p.evaluate(() => G.game.setSpeed(0)); await p.waitForTimeout(250);
    console.log(text + ' -> ' + (await box.locator('.dream').innerText()).replace(/\n+/g, ' / ')); await box.scrollIntoViewIfNeeded(); shots.push((await p.screenshot()).toString('base64'));
  }
  await p.setViewportSize({ width: 1190, height: 386 * 2 }); await p.setContent('<body style="margin:0;background:#777">' + shots.map(s => '<img width="590" src="data:image/png;base64,' + s + '">').join(' ') + '</body>'); await p.waitForTimeout(200); await p.screenshot({ path: out });
  console.log([...errors].join('\n') || 'no errors'); await b.close(); if (errors.size) process.exit(1);
})().catch(e => { console.error(e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
