/* People, stores, voices, thoughts, faith and the menu, side by side.   node tests/more-shots.js out.png years= */
'use strict';
const { chromium } = require('playwright'), path = require('path');
const [out, ...rest] = process.argv.slice(2), o = { years: 12, seed: 404 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(+v) ? v : +v; });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = new Set(), shots = [];
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForTimeout(600);
  await p.evaluate(o => { G.newWorld({ seed: o.seed }); const loud = G.emit; let quiet = true; G.emit = function (t, d) { if (!quiet || t === 'loaded' || t === 'game' || t === 'ground') loud.call(G, t, d); }; G.game.start({ her: 'Wren', him: 'Ash' }); for (let i = 0; i < o.years * 3840 - 200; i++) G.tick(); quiet = false; G.emit('loaded'); G.game.setSpeed(0); }, o);
  const clip = { x: 870, y: 100, width: 410, height: 700 }, take = async () => { await p.waitForTimeout(450); shots.push((await p.screenshot({ clip })).toString('base64')); };
  const close = () => p.evaluate(() => { const c = [...document.querySelectorAll('#ui button')].find(e => /close/i.test(e.getAttribute('aria-label') || '') && e.offsetParent); if (c) c.click(); });
  for (const k of ['p', 'g', 'l']) { await close(); await p.keyboard.press(k); await take(); }
  for (const n of ['Voices', 'Thoughts']) { await p.getByRole('button', { name: n }).or(p.getByRole('tab', { name: n })).first().click(); await take(); }
  await close(); await p.getByText('Menu', { exact: true }).first().click(); await p.waitForTimeout(500); const menu = (await p.screenshot()).toString('base64');
  await p.setViewportSize({ width: 2100, height: 1530 }); await p.setContent('<body style="margin:0;background:#777;display:flex;flex-wrap:wrap;gap:8px">' + shots.map(s => '<img src="data:image/png;base64,' + s + '">').join('') + '<img src="data:image/png;base64,' + menu + '"></body>'); await p.waitForTimeout(200); await p.screenshot({ path: out });
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
