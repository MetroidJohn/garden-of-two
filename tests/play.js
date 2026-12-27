/* Plays the real game in a real browser and takes pictures.
   node tests/play.js out-prefix [ticks=0] [zoom=3] [w=1280 h=800] [seed=1] [title=1] [tab=...]   */
'use strict';
const { chromium } = require('playwright'), path = require('path');
const [prefix, ...rest] = process.argv.slice(2), o = { ticks: 0, w: 1280, h: 800, zoom: 0 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(+v) ? v : +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = [];
  p.on('pageerror', e => errors.push('page error: ' + e.message + '\n' + (e.stack || '').split('\n').slice(1, 4).join('\n')));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await p.waitForTimeout(1500);
  if (o.title) await p.screenshot({ path: prefix + '-title.png' });
  const t = await p.evaluate(({ ticks, zoom, seed }) => {
    if (seed) { G.newWorld({ seed: seed, her: 'Wren', him: 'Ash' }); }
    const t0 = performance.now();
    G.game.start({ her: 'Wren', him: 'Ash' }); G.game.setSpeed(1);
    for (let i = 0; i < ticks; i++) G.tick();
    if (zoom && G.view) G.view.goTo(G.S.map.camp.x, G.S.map.camp.y, { zoom, ms: 0 });
    return performance.now() - t0;
  }, o);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: prefix + '-play.png' });
  if (o.then) { await p.evaluate(o.then); await p.waitForTimeout(900); await p.screenshot({ path: prefix + '-then.png' }); }
  console.log(await p.evaluate(() => G.stamp() + ', ' + G.S.people.length + ' people, ' + Object.keys(G.S.known).length + ' known'), Math.round(t) + ' ms');
  console.log(errors.length ? [...new Set(errors)].slice(0, 8).join('\n') : 'no errors');
  await b.close();
})();
