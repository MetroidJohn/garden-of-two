/* A world with several towns in the real page: panels, flying between towns, travelers up close.   node tests/towns-page.js save.txt out-prefix */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, prefix] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(500);
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(1500);
  const say = async n => { await p.screenshot({ path: prefix + '-' + n + '.png' }); console.log(n, await p.evaluate(() => { const w = G.view.where(); return G.town(G.focus).name + ', at ' + Math.round(w.x) + ',' + Math.round(w.y) + ', ' + (G.far.on ? 'far' : 'near') + ', ' + G.view.stats.ms.toFixed(1) + ' ms'; })); };
  await p.keyboard.press('p'); await p.waitForTimeout(500); await say('people');
  const names = await p.evaluate(() => G.S.towns.map(t => t.name)); console.log('towns:', names.join(', '), '| travelers:', await p.evaluate(() => G.S.trips.map(t => t.why + ' ' + t.k + ' ' + t.st).join('; ')));
  await p.evaluate(() => { const t = G.S.towns[1], o = G.P.originOf(t.id); G.focusTown(t.id); G.view.flyTo(o.x + t.camp.x, o.y + t.camp.y); }); await p.waitForTimeout(700); await say('flying'); await p.waitForTimeout(4200); await say('town2');
  const got = await p.evaluate(() => { for (let i = 0; i < 9000; i++) { const t = G.S.trips.find(t => (t.st === 'out' || t.st === 'back') && t.k === 'walk' && t.crew.length && !t.camp && G.darkness() < 0.1 && t.i > 0); if (t) { G.view.follow(t.id); return t.title; } G.tick(); } return null; });
  await p.waitForTimeout(5000); console.log('following', got); await say('walkers');
  const ship = await p.evaluate(() => { for (let i = 0; i < 16000; i++) { const t = G.S.trips.find(t => t.sea && (t.st === 'out' || t.st === 'back') && t.i > 0 && G.darkness() < 0.1); if (t) { G.view.follow(t.id); return t.title + ' by ' + t.k; } G.tick(); } return null; });
  await p.waitForTimeout(5000); console.log('at sea', ship); await say('ship');
  const port = await p.evaluate(() => { const b = G.S.builds.find(b => b.k === 'harbor'); if (!b) return null; const o = G.P.originOf(b.town); G.focusTown(b.town); G.view.flyTo(o.x + b.x + 2, o.y + b.y + 1); return G.town(b.town).name; }); await p.waitForTimeout(5000); console.log('harbor of', port); await say('harbor');
  await p.evaluate(() => { for (let i = 0; i < 6; i++) G.view.zoomBy(-1); }); for (let i = 0; i < 4; i++) { await p.waitForTimeout(700); await p.evaluate(() => G.view.zoomBy(-1)); } await p.waitForTimeout(1500); await say('map');
  await p.keyboard.press('l'); await p.waitForTimeout(300); await p.getByRole('button', { name: 'Places' }).first().click(); await p.waitForTimeout(500); await say('places');
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
