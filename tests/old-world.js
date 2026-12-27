/* Opens a kept world in the real page, photographs it by day and night and measures how fast it runs.   node tests/old-world.js save.txt out-prefix w= h= zoom= */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [save, prefix, ...rest] = process.argv.slice(2), o = { w: 1280, h: 800, zoom: 0 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(600);
  const t = await p.evaluate(s => { const a = performance.now(); G.newWorld({ seed: 1 }); G.unpack(JSON.parse(s)); const copy = G.game.exportText(); G.game.importText(copy); return Math.round(performance.now() - a); }, fs.readFileSync(save, 'utf8')); await p.waitForTimeout(2500);
  await p.evaluate(z => { if (z) { const c = G.S.map.camp; G.view.goTo(c.x, c.y, { zoom: z }); } }, o.zoom); await p.waitForTimeout(1200);
  await p.screenshot({ path: prefix + '-1.png' });
  const speeds = {}; for (const v of [1, 10, 30]) { await p.evaluate(v => G.game.setSpeed(v), v); speeds[v] = await p.evaluate(() => new Promise(done => { let n = 0; const t0 = performance.now(), k0 = G.S.tick; (function f() { n++; if (performance.now() - t0 > 3500) done(Math.round(n / 3.5) + ' frames and ' + Math.round((G.S.tick - k0) / 3.5) + ' ticks a second'); else requestAnimationFrame(f); })(); })); }
  await p.screenshot({ path: prefix + '-2.png' });
  console.log('Loads in ' + t + ' ms.', JSON.stringify(speeds), await p.evaluate(() => G.stamp() + ', ' + G.S.people.length + ' people'), [...errors].join('\n') || 'no errors'); await b.close();
})();
