/* Looking up, and turning all the way around, at many hours and on many days: nothing in the sky may be missing behind one's back.   node tests/sky-around.js [seed=35062520] [out.png] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), assert = require('assert'), o = { seed: 35062520 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); if (v) o[k] = +v; else o.out = a; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + path.join(__dirname, '../index.html')); await p.waitForFunction(() => window.G && G.game && G.view && G.S); await p.waitForTimeout(500);
  await p.evaluate(seed => { G.newWorld({ seed }); G.game.state = 'playing'; G.game.speed = 0; G.emit('game'); G.view.skyView(true); const f = G.sky.frame; G.sky.frame = function (...a) { window.seen = a; return f.apply(this, a); }; }, o.seed); await p.waitForFunction(() => window.seen);
  const r = await p.evaluate(() => {
    const F = G.sky, a = window.seen, bad = {}, t0 = performance.now(); let n = 0;
    for (let day = 0; performance.now() - t0 < 30000; day++) { G.S.tick = day * G.C.DAY + (day * 97 + 40) % G.C.DAY; G.S.cal = [[G.S.tick, day * 5 * G.C.DAY + G.S.tick % G.C.DAY, 1]];
      for (let k = 0; k < 40; k++) { F.face((k + day % 7 / 7) / 40 * Math.PI * 2); try { F.frame(a[0], a[1], a[2], 2500, a[4], a[5], false); n++; } catch (e) { bad[e.message + ' ' + (e.stack.split('\n')[1] || '').trim().replace(/\(.*js\//, '(')] = 1; } } }
    return { n, bad: Object.keys(bad) };
  });
  console.log(r.n + ' pictures, all the way around.'); if (o.out) await p.screenshot({ path: o.out }); console.log(r.bad.concat(errors).join('\n') || 'no errors'); await b.close(); assert(r.n > 500 && !r.bad.length && !errors.length);
})().catch(e => { console.error(e.message); process.exit(1); });
