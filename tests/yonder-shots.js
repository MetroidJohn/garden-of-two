/* Forty towns, in pictures: the map from every distance, the ball, and the lists.   node tests/yonder-shots.js save.txt out-dir [towns=40] [w=1200] [h=800] [only=map,space,lists] [season=110]
   A saved world with some towns is opened and filled up: people are put where a good place is, near the towns that are there and farther away, some of them far across the sea, and countries are drawn around some of them. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), [save, dir, ...rest] = process.argv.slice(2), o = { towns: 40, w: 1200, h: 800, only: 'map,space,lists', season: 110 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(v) ? v : +v; });
function stage(o) {
  const S = G.S, P = G.P, V = G._voyage, X = G._.settling, first = S.towns.slice(); G.MOST_TOWNS = 60; G.CROWD = 2000; S.tick += 150; S.cal[S.cal.length - 1][1] += o.season; let guard = 0;
  while (S.towns.length < o.towns && guard++ < 400) {
    const h = S.towns[guard % S.towns.length], at = X.wild(h, 1, guard % 5 === 4 ? 2600 : 700); let g = at && at.goal; if (!g) { for (let i = 0; i < 30 && !g; i++) { const a = G.rnd() * 6.28, d = 300 + G.rnd() * (guard % 4 ? 900 : 5000), c = P.land(P.wrap(h.cx * P.CW + Math.cos(a) * d), h.cy * P.CH + Math.sin(a) * d * 0.8); if (!V.clear(c.cx, c.cy) || Math.abs(P.lat(c.cy * P.CH)) > 1.05 || !V.green(c.cx, c.cy)) continue; const q = V.placeIn(c.cx, c.cy); if (q) g = V.goalOf({ cx: c.cx, cy: c.cy, x: q.x, y: q.y }); } if (!g) continue; }
    const crew = []; for (let i = 0, n = 4 + (guard * 7) % 23; i < n; i++) { const p = G.newPerson({ sex: i % 2 ? 'm' : 'f', age: i > 5 ? 4 + (i * 13) % 50 : 20 + i * 3, from: 'traveler', x: h.camp.x, y: h.camp.y }); p.town = h.id; crew.push(p); }
    const t = V.start({ why: 'settle', town: h, crew, road: { exit: { x: h.camp.x, y: h.camp.y, w: 1, h: 1 }, legs: [{ sea: false, len: 1, pts: [g.x - 1, g.y, g.x, g.y] }], len: 1, k: 'walk' }, goal: g, cargo: { berry: 40, stick: 20 } }); t.part = { k: Object.keys(G._.WHYTOWN)[guard % 14], by: crew[0].id, name: crew[0].name, x: { q: crew[1].name, o: 'Ben', b: 'nine', n: 'twenty', w: 'near the river', s: 'the Quiet Ones', i: 'talk, and then talk again', f: 'the Way of the River', x: 'copper', h: 'Ida', l: 'a rule', r: 'the Two Wells', d: 'Olga' } };
    crew.forEach(p => { p.leaving = null; p.at = t.id; }); V.settle(t); const x = S.towns[S.towns.length - 1]; x.founded -= Math.min(x.founded - 10, 480 * (3 + (guard * 11) % 60)); delete x.claim;
  }
  /* some countries: whoever lives close to each other */
  const free = S.towns.filter(t => !t.realm); while (free.length > 14) { const a = free.shift(), near = free.slice().sort((p, q) => P.dist(a.cx * P.CW, a.cy * P.CH, p.cx * P.CW, p.cy * P.CH) - P.dist(a.cx * P.CW, a.cy * P.CH, q.cx * P.CW, q.cy * P.CH)).slice(0, 1 + free.length % 3); near.forEach(q => free.splice(free.indexOf(q), 1)); G._realms.found(a, near, 'treaty'); }
  (S.ruins = S.ruins || []).push({ id: 990001, name: 'Coldspoon', cx: (first[0].cx || 0) + 3, cy: 3, x: 60, y: 40, hue: 3, from: 100, until: S.tick - 480 * 30, how: 'quit', to: first[0].id, toName: first[0].name, why: { k: 'far', text: 'Nothing was wrong at home. They only wanted to see who they are somewhere else.' }, last: ['Alma', 'Ben'], most: 9, builds: [], left: [], spent: 0 });
  G.lands.daily(); G.lands.now(); G.folkChanged(); const nb = document.querySelector('#ui .notes'); if (nb) nb.style.display = 'none'; return S.towns.length + ' towns, ' + S.people.length + ' people, ' + S.realms.filter(r => r.ended === undefined).length + ' countries, colors ' + S.towns.map(t => t.hue).join(' ');
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: o.w, height: o.h } }), errors = new Set(), tag = o.w + '-', shot = async n => { await p.screenshot({ path: path.join(dir, tag + n + '.png') }); console.log(path.join(dir, tag + n + '.png')); }, wait = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => errors.add(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (/error|warn/.test(m.type()) && !/ERR_FILE|Failed to load/.test(m.text())) errors.add(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await wait(500); fs.mkdirSync(dir, { recursive: true });
  await p.evaluate(s => { let o = JSON.parse(s); G.game.importText(typeof o === 'string' ? o : s); G.game.setSpeed(0); }, fs.readFileSync(save, 'utf8')); await wait(800); if (!o.asis) console.log(await p.evaluate(stage, o)); await wait(500);
  const only = o.only.split(',');
  if (only.includes('map') || only.includes('space')) {
    await p.locator('.side .close, .panel button[aria-label^=Close]').first().click({ timeout: 1500 }).catch(() => {}); await p.evaluate(() => { const w = G.view.where(); G.view.follow(null); G.far.open(w.x, w.y, null); }); await wait(1500);
    const c = await p.evaluate(() => { const P = G.P, a = G.S.towns[0], l = G.S.towns.filter(t => P.dist(a.cx * P.CW, a.cy * P.CH, t.cx * P.CW, t.cy * P.CH) < 2500); let x = 0, y = 0; l.forEach(t => { x += P.dx(0, t.cx * P.CW); y += t.cy * P.CH; }); return { x: P.wrap(x / l.length), y: y / l.length }; });
    for (const s of only.includes('map') ? [1, 2, 4, 8] : []) { await p.evaluate(q => G.far.aim(q.x, q.y, q.s, 300), Object.assign({ s }, c)); await wait(3800); await shot('map' + s); }
    if (only.includes('space')) for (const s of [16, 40]) { await p.evaluate(q => G.far.aim(q.x, q.y, q.s, 300), Object.assign({ s }, c)); await wait(3500); await shot('space' + s); }
  }
  if (only.includes('lists')) {
    await p.evaluate(() => { if (G.far && G.far.on && G.far.close) G.far.close(); G.ui.showTowns(); }); await wait(1500); await shot('towns'); await p.locator('#find-town').fill('an').catch(() => {}); await wait(600); await shot('towns-found'); await p.locator('#find-town').fill('').catch(() => {}); await p.getByRole('button', { name: 'By country' }).click({ timeout: 2000 }).catch(e => console.log('no order by country')); await wait(700); await shot('towns-country');
    await p.evaluate(() => G.ui.open('factions')).catch(() => {}); await wait(1500); await shot('factions'); await p.evaluate(() => G.ui.open('town')).catch(() => {}); await wait(1500); await shot('town'); await p.evaluate(() => { const t = G.S.towns[G.S.towns.length - 1]; G.ui.town(t.id); }); await wait(1300); await shot('town-card'); await p.evaluate(() => G.ui.open('people')).catch(() => {}); await wait(1500); await shot('people'); await p.evaluate(() => G.ui.ruin(990001)); await wait(800); await shot('ruin');
  }
  console.log([...errors].join('\n') || 'no errors'); await b.close();
})();
