/* The card of a town, top and bottom, and the story of its politics.   node tests/town-card.js save.txt out.png */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = new Set(), shots = [];
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(1500);
  const clip = { x: 870, y: 100, width: 410, height: 700 }, take = async full => { await p.waitForTimeout(400); shots.push((await p.screenshot(full ? {} : { clip })).toString('base64')); };
  await p.locator('.sign').click(); await take();
  for (let i = 0; i < 2; i++) { await p.evaluate(() => { const s = document.querySelector('.scroll.card.town'); s.scrollTop += s.clientHeight * 0.92; }); await take(); }
  const n = await p.evaluate(() => G.S.towns.length); if (n > 1) { await p.getByRole('tab', { name: 'Others' }).click(); await take(); await p.locator('.ties button').first().click(); await take(); }
  await p.keyboard.press('l'); await p.waitForTimeout(200); await take();
  await p.setViewportSize({ width: 2100, height: 710 }); await p.setContent('<body style="margin:0;background:#777;display:flex;gap:8px">' + shots.map(s => '<img src="data:image/png;base64,' + s + '">').join('') + '</body>'); await p.waitForTimeout(200); await p.screenshot({ path: out });
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
