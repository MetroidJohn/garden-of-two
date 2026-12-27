/* A busy moment: many inventions, ideas and stuck people at once, the edge of the land, and an old hut coming down.   node tests/crowd.js out-prefix w= h= years= */
'use strict';
const { chromium } = require('playwright'), path = require('path');
const [prefix, ...rest] = process.argv.slice(2), o = { years: 14, w: 1280, h: 800, seed: 77 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(+v) ? v : +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(600);
  await p.evaluate(o => {
    G.newWorld({ seed: o.seed }); const loud = G.emit; let quiet = true; G.emit = function (t, d) { if (!quiet || t === 'loaded' || t === 'game' || t === 'ground') loud.call(G, t, d); };
    G.game.start({ her: 'Wren', him: 'Ash' }); for (let i = 0; i < o.years * 3840; i++) G.tick(); quiet = false; G.emit('loaded');
  }, o);
  await p.waitForTimeout(500); await p.evaluate(() => G.game.setSpeed(30)); await p.waitForTimeout(6000); await p.screenshot({ path: prefix + '-fast.png' });
  await p.evaluate(() => { G.game.setSpeed(0); ['iron', 'glass', 'paper'].forEach((id, i) => G.emit('new', { what: id, by: G.S.people[i], id, person: G.S.people[i] })); }); 
  await p.evaluate(() => { const b = G.S.builds.filter(b => /hut|lean_to|brick_house/.test(b.k)); b.forEach((q, i) => { q.wreck = [0.2, 0.45, 0.7, 0.9][i % 4]; }); if (b[0]) G.view.goTo(b[0].x + 1, b[0].y + 1); }); await p.waitForTimeout(1200); await p.screenshot({ path: prefix + '-wreck.png' });
  await p.evaluate(() => { G.S.map.seen.fill(1); G.emit('loaded'); G.view.goTo(141, 40); }); await p.waitForTimeout(1500); await p.screenshot({ path: prefix + '-edge.png' });
  console.log(await p.evaluate(() => G.stamp() + ', people ' + G.S.people.length + ', known ' + Object.keys(G.S.known).length), [...errors].join('\n') || 'no errors'); await b.close();
})();
