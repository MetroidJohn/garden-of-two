/* Walks the view out of the garden into the country around it.   node tests/around.js out-prefix seed= years= */
'use strict';
const { chromium } = require('playwright'), path = require('path');
const [prefix, ...rest] = process.argv.slice(2), o = { seed: 3, years: 3, w: 1280, h: 800 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(600);
  await p.evaluate(o => { G.newWorld({ seed: o.seed * 7919 }); const loud = G.emit; let quiet = true; G.emit = function (t, d) { if (!quiet || t === 'loaded' || t === 'game' || t === 'ground' || t === 'trod') loud.call(G, t, d); }; G.game.start({ her: 'Wren', him: 'Ash' }); for (let i = 0; i < o.years * 3840 + 300; i++) G.tick(); quiet = false; G.S.map.seen.fill(1); G.P.discover(165, 30, 34); G.P.discover(72, 100, 40); G.P.discover(72, -30, 40); G.emit('loaded'); document.getElementById('ui').style.display = 'none'; }, o);
  await p.waitForTimeout(400);
  for (const [n, x, y, z] of [['east', 146, 34, 2], ['south', 72, 80, 2], ['north', 72, -2, 2], ['wide', 140, 50, 1]]) {
    await p.evaluate(([x, y, z]) => { G.view.goTo(x, y, { ms: 1, zoom: z }); G.view.stats.worst = 0; }, [x, y, z]); await p.waitForTimeout(1500);
    await p.screenshot({ path: prefix + '-' + n + '.png' }); console.log(n, await p.evaluate(() => 'usually ' + G.view.stats.ms.toFixed(1) + ' ms a frame, at worst ' + G.view.stats.worst.toFixed(0)));
  }
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
