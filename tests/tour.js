/* Opens the real game, lets some years pass, and photographs every panel.   node tests/tour.js out-prefix years=9 w=1280 h=800 */
'use strict';
const { chromium } = require('playwright'), path = require('path');
const [prefix, ...rest] = process.argv.slice(2), o = { years: 9, w: 1280, h: 800, seed: 7919 };
rest.forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(+v) ? v : +v; });

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set();
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n')[1]));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await p.waitForTimeout(700);
  await p.evaluate(o => {
    G.newWorld({ seed: o.seed });
    const loud = G.emit; let quiet = true;
    G.emit = function (t, d) { if (!quiet || t === 'loaded' || t === 'game' || t === 'ground') loud.call(G, t, d); };
    G.game.start({ her: 'Wren', him: 'Ash' });
    for (let i = 0; i < o.years * 3840 - 300; i++) G.tick();
    quiet = false; G.emit('loaded');
  }, o);
  const shot = async n => { await p.waitForTimeout(650); await p.screenshot({ path: prefix + '-' + n + '.png' }); };
  await shot('play');
  const name = await p.evaluate(() => { const q = G.S.people.find(x => x.made.length > 2 && G.age(x) > 20) || G.S.people[0]; G.emit('pick', { type: 'person', id: q.id }); return q.name; });
  await shot('person');
  await p.evaluate(() => {
    const s = [...document.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 60 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.clientHeight - a.clientHeight)[0];
    if (s) s.scrollTop = s.clientHeight * 0.95;
  });
  await shot('person2');
  for (const [key, n] of [['i', 'inventions'], ['p', 'people'], ['g', 'stores'], ['l', 'story']]) {
    await p.evaluate(() => { const c = [...document.querySelectorAll('#ui button')].find(e => /close/i.test(e.getAttribute('aria-label') || '') && e.offsetParent); if (c) c.click(); });
    await p.keyboard.press(key); await shot(n);
    if (key === 'i') {
      for (const e of await p.$$('#ui button')) { const t = (await e.innerText()).trim(); if (/Basket/.test(t) && /Year/.test(t)) { await e.click(); break; } }
      await shot('item');
    }
  }
  console.log(name, await p.evaluate(() => G.stamp() + ', people ' + G.S.people.length + ', known ' + Object.keys(G.S.known).length));
  console.log([...errors].join('\n') || 'no errors');
  await b.close();
})();
