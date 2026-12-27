/* Zooms out step by step from the garden to the stars and photographs every stop.   node tests/far.js out-prefix seed= years= */
'use strict';
const { chromium } = require('playwright'), path = require('path');
const [prefix, ...rest] = process.argv.slice(2), o = { seed: 3, years: 3, w: 1280, h: 800 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(600);
  await p.evaluate(o => { G.newWorld({ seed: o.seed * 7919 }); const loud = G.emit; let quiet = true; G.emit = function (t, d) { if (!quiet || t === 'loaded' || t === 'game' || t === 'ground' || t === 'trod') loud.call(G, t, d); }; G.game.start({ her: 'Wren', him: 'Ash' }); for (let i = 0; i < o.years * 3840 + (o.tick || 100); i++) G.tick(); quiet = false; if (o.bare) document.getElementById('ui').style.visibility = 'hidden'; if (o.bare) G.view.setMargins({}); for (let a = 0; a < 40; a++) G.P.discover(72 + Math.cos(a / 3) * a * 14, -40 - a * 18, 30); G.emit('loaded'); }, o);
  await p.waitForTimeout(1500); await p.evaluate(() => { while (G.view.cam.zoom > 1.01) { G.view.zoomBy(-1); break; } });
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { if (!G.far.on && G.view.cam.zoom > 1.01) G.view.zoomBy(-1); }); await p.waitForTimeout(350); }
  let n = 0;
  for (let i = 0; i < 8; i++) {
    await p.evaluate(() => G.view.zoomBy(-1)); await p.waitForTimeout(i > 4 ? 1900 : 1700);
    const f = await p.evaluate(() => new Promise(done => { let n = 0, worst = 0, last = performance.now(); const t0 = last; (function g() { const t = performance.now(); worst = Math.max(worst, t - last); last = t; if (t - t0 > 800) done(Math.round(n / 0.8) + ' frames a second, longest ' + Math.round(worst) + ' ms'); else { n++; requestAnimationFrame(g); } })(); }));
    await p.screenshot({ path: prefix + '-' + n + '.png' }); console.log(n++, await p.evaluate(() => G.far.on ? 'tiles per pixel ' + G.far.eye.s.toFixed(3) : 'close up'), f);
  }
  await p.mouse.move(500, 400); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(500 + i * 18, 400 + i * 4); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(900); await p.screenshot({ path: prefix + '-spun.png' });
  await p.evaluate(() => G.view.home()); await p.waitForTimeout(3800); await p.screenshot({ path: prefix + '-home.png' }); console.log('back home:', await p.evaluate(() => [G.far.on, G.view.cam.x.toFixed(1), G.view.cam.y.toFixed(1), G.view.cam.zoom].join(', ')));
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
