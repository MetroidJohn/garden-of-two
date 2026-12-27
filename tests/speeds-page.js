/* Do the speeds keep their word? At 3x everything one sees must happen three times as fast as at 1x: the days, the feet, the hands, animals, cars and ships.
     node tests/speeds-page.js [world=tests/worlds/y91b.txt] [secs=24] [page=folder of another copy] [show=1]
   The page gets a clock of its own, sixty pictures a second, whatever else the computer is doing. */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const o = {}; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
const ROOT = path.resolve(o.page || path.join(__dirname, '..')), world = path.resolve(o.world || path.join(__dirname, 'worlds', 'y91b.txt')), secs = +(o.secs || 24);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 800 } }), er = new Set(), bad = []; p.on('pageerror', e => er.add(e.message));
  await p.addInitScript(() => {
    let l = [], t = 1000; window.requestAnimationFrame = f => { l.push(f); return l.length; }; performance.now = () => t;
    window.picture = ms => { t += ms; const q = l; l = []; q.forEach(f => f(t)); };
  });
  await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(700); await p.evaluate(() => { for (let i = 0; i < 10; i++) picture(16.667); });
  const saved = fs.readFileSync(world, 'utf8'), out = {};
  for (const n of [1, 3, 10, 30]) {
    out[n] = await p.evaluate(([s, n, secs]) => {
      let w = JSON.parse(s); G.game.importText(typeof w === 'string' ? w : s); G.game.setSpeed(0); for (let i = 0; i < 30; i++) picture(16.667);
      while (G.S.tick % 480 !== 70) G.tick(); G.game.setSpeed(n); const K = G.view.kit, last = new Map(), sum = { walk: 0, walkT: 0, legs: 0, beast: 0, beastT: 0, beastLegs: 0, car: 0, carT: 0, road: 0, roadT: 0 }, t0 = G.S.tick, all = Math.round(secs / Math.min(n, 10) * 60) + 60;
      const beat0 = K.beat ? K.beat(560, 54) : 0; for (let i = 0; i < all; i++) {
        G.S.builds.forEach(q => { if (q.town === G.focus && /^(car|airplane|balloon)$/.test(q.k)) q.state = 1; }); picture(16.667); const L = K.probe ? K.probe() : null;
        K.folk.forEach((r, id) => { const q = last.get(id), P = r.p, go = P.pose === 'walk' || P.pose === 'carry'; if (q && go && q.go && r.out) { const d = Math.hypot(r.x - q.x, r.y - q.y); if (d < 200) { sum.walk += d / 16; sum.walkT += 1 / 60; if (r.leg !== undefined && Math.floor(r.leg) !== q.leg) sum.legs++; } } last.set(id, { x: r.x, y: r.y, go: go, leg: Math.floor(r.leg) }); });
        if (L) { L.beasts.forEach(r => { const k = 'a' + r.id, q = last.get(k); if (q && r.goes && q.goes) { sum.beast += Math.hypot(r.x - q.x, r.y - q.y) / 16; sum.beastT += 1 / 60; const leg = Math.floor((K.clock.life + r.off) / 170); if (leg !== q.leg) sum.beastLegs++; } last.set(k, { x: r.x, y: r.y, goes: r.goes, leg: Math.floor((K.clock.life + r.off) / 170) }); });
          L.cars.forEach(r => { const k = 'c' + r.id, q = last.get(k); if (q && r.on && q.on && r.t >= q.t) { sum.car += r.t - q.t; sum.carT += 1 / 60; } last.set(k, r); }); }
      }
      return { ticks: (G.S.tick - t0) / (all / 60), walk: sum.walk / sum.walkT, walkers: sum.walkT, legs: sum.legs / sum.walkT, work: K.probe && K.probe().beats ? (K.probe().beats[560].n - beat0) / (all / 60) : NaN, beast: sum.beast / sum.beastT, beastLegs: sum.beastLegs / sum.beastT, car: sum.car / sum.carT / 1000, cars: sum.carT };
    }, [saved, n, secs]);
  }
  const f = x => x === undefined || !isFinite(x) ? '     -' : x.toFixed(2).padStart(6), row = (name, k) => { console.log(name.padEnd(44) + [1, 3, 10, 30].map(n => f(out[n][k]) + ' (' + (out[n][k] / out[1][k]).toFixed(2).padStart(5) + 'x)').join('  ')); };
  console.log(''.padEnd(44) + ['1x', '3x', '10x', '30x'].map(s => s.padStart(9)).join('       ')); row('steps of time in a second', 'ticks'); row('people walk, tiles in a second', 'walk'); row('their legs, pictures in a second', 'legs'); row('blows of a hammer in a second', 'work'); row('animals walk, tiles in a second', 'beast'); row('their legs, pictures in a second', 'beastLegs'); row('cars and planes, seconds of a lap in a second', 'car');
  const like = (k, n, want, slack, what) => { const r = out[n][k] / out[1][k]; if (isFinite(r) && Math.abs(r / want - 1) > slack) bad.push(what + ' at ' + n + 'x: ' + r.toFixed(2) + ' times as fast as at 1x, should be ' + want); };
  [3, 10, 30].forEach(n => { like('ticks', n, n, 0.06, 'time'); like('walk', n, n, n === 30 ? 0.18 : 0.12, 'walking'); /* at 30x they turn corners between two pictures, and only the straight line is measured */ like('car', n, n, 0.06, 'cars'); }); like('legs', 3, 3, 0.12, 'legs'); like('work', 3, 3, 0.02, 'hands'); like('work', 10, 10, 0.05, 'hands'); like('beastLegs', 3, 3, 0.3, 'legs of animals');
  if (out[1].legs !== undefined && isFinite(out[1].legs)) [10, 30].forEach(n => { if (!(out[n].legs > out[3].legs * 0.98)) bad.push('legs at ' + n + 'x are slower than at 3x'); if (out[n].legs > 39) bad.push('legs at ' + n + 'x change their picture more than 39 times a second'); });
  er.forEach(e => bad.push('page error: ' + e)); console.log(bad.length ? bad.join('\n') + '\n' + bad.length + ' things are wrong.' : 'The speeds keep their word.'); await b.close(); process.exit(bad.length ? 1 : 0);
})();
