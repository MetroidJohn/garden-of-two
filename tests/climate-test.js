/* Climate, weather and the line around the planet (js/21-climate.js).
   node tests/climate-test.js                          a year of seasons, warmth and weather for towns at ten latitudes, and everything that must hold
   node tests/climate-test.js live=years [secs=40]      the same towns with people in them, years flying by; live=days: day after day
   node tests/climate-test.js old=save.txt [secs=20]    a world from before there was weather of its own
   node tests/climate-test.js cross=1                   a ship that goes over the line */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), { world } = require('./climate-world.js'), o = { secs: 40, seed: 5 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(+v) ? v : +v; });
const C = G.C, K = G._.climate, LATS = [0, 6, -9, 20, -24.5, 30, -38, 46, 54, -57], KINDS = ['clear', 'cloud', 'rain', 'storm', 'snow', 'blizzard', 'fog', 'heat', 'wind'], bad = new Set();
const check = s => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object|!/.test(s)) bad.add(s.slice(0, 220)); }, pad = (s, n) => String(s).padEnd(n), num = (v, n) => String(v).padStart(n);

function table() {
  const S = world({ seed: o.seed, lats: LATS, people: 2, eras: 4 }), towns = S.towns.slice().sort((a, b) => G.climateOf(b).lat - G.climateOf(a).lat), rows = new Map(); S.flow = 1;
  while (S.tick % C.DAY) S.tick++; G.turnPage(); S.tick = Math.ceil(S.tick / C.DAY) * C.DAY;
  while (G.date().year < 2 || G.date().day > 1) { S.tick += C.DAY; }                                                     // on the first day of a year
  S.people.length = 0; G.folkChanged(); S.towns.forEach(t => { t.sky = { kind: 'clear', until: 0 }; });
  for (let i = 0; i < C.YEAR * C.DAY; i++) {
    if (i) S.tick++; if (S.tick % C.DAY === 0) G.turnPage(); G.skies(); if (S.tick % 24) continue;
    towns.forEach(t => {
      G.enterTown(t); const d = G.date(), m = Math.floor((d.day - 1) / C.YEAR * 12), r = rows.get(t) || { w: Array.from({ length: 12 }, () => [0, 0]), s: Array(12).fill(null), k: {}, n: 0, snow: 0, damp: 0 }; rows.set(t, r);
      if (d.t > 100 && d.t < 300) { r.w[m][0] += G.warmth(t); r.w[m][1]++; } if (r.s[m] === null && d.day - 1 >= (m + 0.5) / 12 * C.YEAR) r.s[m] = G.climateOf(t).zone === 'equator' ? (G.wetNow(t) ? 'w' : 'd') : 'SUAW'[d.season];
      r.k[t.sky.kind] = (r.k[t.sky.kind] || 0) + 1; r.n++; if (t.air.white) r.snow++; r.damp += t.air.damp;
    });
  }
  console.log('A year, month by month. S spring, U summer, A autumn, W winter, w wet, d dry; how warm the days are, 0 to 100; how the time is spent under each sky, in percent.\n');
  console.log(pad('town', 15) + num('lat', 6) + '  ' + pad('zone', 8) + num('winter', 6) + '  ' + pad('seasons', 13) + pad('warmth', 37) + KINDS.map(k => num(k.slice(0, 5), 6)).join('') + num('snow', 7) + num('damp', 6));
  towns.forEach(t => { const c = G.climateOf(t), r = rows.get(t); console.log(pad(t.name, 15) + num(c.lat, 6) + '  ' + pad(c.zone, 8) + num(c.winter, 6) + '  ' + pad(r.s.join(''), 13) + r.w.map(q => num(Math.round(q[0] / q[1]), 3)).join('') + ' ' + KINDS.map(k => num(((r.k[k] || 0) / r.n * 100).toFixed(1), 6)).join('') + num((r.snow / r.n * 100).toFixed(0) + '%', 7) + num(Math.round(r.damp / r.n), 6)); check(G.climateWords(t)); });
  console.log(''); [0, 1, 4, 5, 7, 9].forEach(i => { const t = towns[i]; if (t) console.log(pad(t.name, 14), G.climateWords(t)); });
  const kind = (t, k) => (rows.get(t).k[k] || 0) / rows.get(t).n, home = S.towns[0], z = q => towns.filter(t => G.climateOf(t).zone === q);
  z('equator').forEach(t => { assert(!/[SUAW]/.test(rows.get(t).s.join('')), 'no winter at the line'); assert(kind(t, 'snow') + kind(t, 'blizzard') === 0, 'no snow at the line'); });
  z('cold').forEach(t => assert((rows.get(t).s.join('').match(/W/g) || []).length >= 5, 'a long winter near the ice')); assert.strictEqual(rows.get(home).s.join(''), 'SSSUUUAAAWWW');
  const wet = t => ['rain', 'storm', 'snow', 'blizzard'].reduce((n, k) => n + kind(t, k), 0); assert(wet(home) > 0.08 && wet(home) < 0.24 && kind(home, 'clear') > 0.5, 'the garden keeps its kind of weather');
}

/* The garden's year must be the calendar's, to the day, whether every day is lived or eight of a year; and half a year apart in the south. */
function calendar() {
  const S = world({ seed: 3, lats: [-38, 2, 58], people: 2, eras: 2 }), [home, south, line, north] = S.towns, quarter = c => Math.min(3, Math.floor((c + 1e-6 - Math.floor((c + 1e-6) / C.YEAR) * C.YEAR) * 4 / C.YEAR)); let days = 0, turned = 0, last = 0, winters = 0;
  for (const flow of [1, C.LEAP, 7, C.LEAP, 1]) { S.flow = flow; for (let i = 0; i < 700; i++) {
    S.tick = (Math.floor(S.tick / C.DAY) + 1) * C.DAY; G.turnPage(); const d = Math.floor(S.tick / C.DAY), a = G.calDay(d - 1), b = G.calDay(d); days++;
    G.enterTown(home); const t = G.today(), q = quarter(b); assert.strictEqual(G.date().season, q); assert.strictEqual(t.newSeason, Math.floor(a * 4 / C.YEAR + 1e-6) !== Math.floor(b * 4 / C.YEAR + 1e-6)); if (t.newSeason) turned++; if (t.lastOfSeason) last++;
    const f = (b + 1e-6) / C.YEAR % 1; G.enterTown(south); assert.strictEqual(G.date().season, Math.min(3, Math.floor((f + 0.5) % 1 * 4))); G.enterTown(line); assert(G.date().season < 2); G.enterTown(north); if (G.date().season === 3) winters++;
    G.enterTown(home); assert.strictEqual(G.today().newSeason, t.newSeason); assert.strictEqual(G.date().season, q);
  } }
  assert(Math.abs(turned - last) < 3); assert(winters / days > 0.44 && winters / days < 0.56); console.log('\nThe garden keeps the calendar\u2019s seasons to the day (' + days + ' days, ' + turned + ' turns), the south is half a year away, the far north has winter for ' + Math.round(winters / days * 100) + ' percent of the year.');
}

/* What one town has today its neighbor in the east may have tomorrow, and not the other way round. */
function fronts() {
  world({ seed: 11, lats: [], people: 2 }); const day = C.DAY, far = 528, a = [], east = [], west = [], same = []; for (let i = 0; i < 4000; i++) { const x = 3000 + i % 7 * 2900, y = -300 + i % 5 * 300, t = i * 131; a.push(K.press(x, y, t)); east.push(K.press(x + far, y, t + day)); west.push(K.press(x - far, y, t + day)); same.push(K.press(x + far, y, t)); }
  const like = (p, q) => { const m = l => l.reduce((n, v) => n + v, 0) / l.length, u = m(p), v = m(q); let s = 0, x = 0, y = 0; for (let i = 0; i < p.length; i++) { s += (p[i] - u) * (q[i] - v); x += (p[i] - u) ** 2; y += (q[i] - v) ** 2; } return s / Math.sqrt(x * y); };
  const r = [like(a, east), like(a, west), like(a, same)]; console.log('How much tomorrow in the east is like today here: ' + r[0].toFixed(2) + '. In the west: ' + r[1].toFixed(2) + '. The east on the same day: ' + r[2].toFixed(2) + '.'); assert(r[0] > 0.6 && r[0] > r[1] + 0.3 && r[0] > r[2] + 0.2);
}

/* A world that is saved and opened again has the same weather as one that was left running, and so has the one that was never saved. */
function saving() {
  world({ seed: 8, lats: [3, 50], people: 3, eras: 3 }); for (let i = 0; i < 700; i++) G.tick(); const text = G.pack(), run = () => { const l = []; for (let i = 0; i < 1900; i++) { G.tick(); if (i % 10 === 0) l.push(G.S.towns.map(t => t.sky.kind + t.air.damp + t.air.snow + t.air.slow).join()); } return l; };
  const before = JSON.stringify(G.S.towns.map(t => [t.sky, t.air])), first = run(); G.unpack(text); assert.strictEqual(JSON.stringify(G.S.towns.map(t => [t.sky, t.air])), before); assert.strictEqual(G.S.sky, G.town(G.focus).sky, 'S.sky is that of the town in view'); assert.deepStrictEqual(run(), first); console.log('Saved, opened again and left running: the same weather in all ' + G.S.towns.length + ' towns, tick by tick.');
  /* somebody who knows nothing about towns clears the sky for something to be seen up there */
  G.S.sky = { kind: 'clear', until: G.S.tick + 200 }; for (let i = 0; i < 150; i++) { G.tick(); assert(G.S.towns.every(t => t.sky.kind === 'clear')); } G._.setSky(G.S.towns[1], 'storm', 120); for (let i = 0; i < 60; i++) G.tick(); assert.strictEqual(G.S.towns[1].sky.kind, 'storm'); console.log('A sky set from outside holds, for one town or for all.');
}

/* People in these places: do they get by, what do they say, does every word come out right? */
function listen() { G.on('log', e => check(e.text)); G.on('thought', e => check(e.text + ' ' + e.then)); }
function live(S) {
  const t0 = Date.now(), n = {}, acts = {}, food = {}, said = []; let talks = {}, seen = 0; const start = G.stamp(), born = S.people.length;
  while (Date.now() - t0 < o.secs * 1000) {
    G.tick(); if (S.tick % 40) continue;
    S.people.forEach(p => { if (p.at || G.age(p) < 12) return; const f = food[p.town] || (food[p.town] = [0, 0, 0]); f[0] += p.need.food; f[1]++; if (p.need.food < 10) f[2]++; if (p.act && /^(shelter|shade)$/.test(p.act.type)) acts[p.act.type] = (acts[p.act.type] || 0) + 1; if (p.say && p.say.text) check(p.say.text); });
    const p = S.people[S.tick / 40 % S.people.length | 0]; if (p) { G.enterTown(G.townOf(p)); check(G.thought(p)); G.enterTown(G.town(G.focus)); }
  }
  S.talks.forEach(t => { talks[t.topic] = (talks[t.topic] || 0) + 1; t.lines.forEach(l => check(l[1])); });
  console.log(start + ' to ' + G.stamp() + ', ' + born + ' people then, ' + S.people.length + ' now, ' + S.gone.length + ' died: ' + S.gone.map(g => g.why).reduce((m, w) => { m[w] = (m[w] || 0) + 1; return m; }, []) ? start + ' to ' + G.stamp() + ', ' + born + ' people then, ' + S.people.length + ' now, ' + S.gone.length + ' died.' : '');
  S.towns.forEach(t => { const f = food[t.id] || [0, 1, 0], c = G.climateOf(t); let stock = 0; for (const k in t.stock) { const it = G.item(k); if (it && it.food) stock += it.food * t.stock[k]; } console.log('  ' + pad(t.name, 14) + num(c.lat, 6) + '  ' + pad(c.zone, 8) + num(S.people.filter(p => p.town === t.id).length, 3) + ' people, fed ' + num(Math.round(f[0] / f[1]), 3) + ' of 100, starving ' + (f[2] / f[1] * 100).toFixed(1) + ' percent of the time, stores ' + Math.round(stock)); });
  const w = S.log.filter(e => e.kind === 'sky'); console.log('  the chronicle on the weather, ' + w.length + ' entries of ' + S.log.length + ':'); w.slice(-(o.show || 14)).forEach(e => console.log('    ' + pad(G.stamp(e.t), 17) + pad(e.what || '', 9) + e.text));
  console.log('  sheltering and resting in the shade: ' + JSON.stringify(acts) + '. Talk: ' + JSON.stringify(talks));
}

/* A ship from a town in the north to a shore in the south. */
function cross() {
  const S = world({ seed: o.seed, lats: [12, 8], people: 6, eras: 5, known: ['harbor', 'ship', 'lantern'] }), L = G.EQUATOR, t = S.towns[1]; let shore = null, sea = null; listen();
  for (let x = 0; x < G.P.W && !shore; x += 240) if (G.P.sea(x, L - 200) && G.P.sea(x, L + 200)) { sea = x; shore = { x, y: L + 420 }; } G.enterTown(t); const crew = G.folk().filter(p => G.age(p) >= 16).slice(0, 3);
  for (let k = 0; k < 2; k++) {
    const trip = { id: G.id(), k: 'ship', why: 'explore', home: t.id, to: null, crew: crew.map(p => p.id), st: 'out', exit: { x: 5, y: 5, w: 1, h: 1 }, legs: [{ sea: true, len: 900, pts: [sea, L - 420, sea, shore.y] }], leg: 0, i: 0, x: sea, y: L - 420, ship: null, cargo: {}, since: S.tick, until: 0, title: 'A test', goal: shore, sea: true, face: 1, news: [], len: 900 };
    crew.forEach(p => { p.at = trip.id; p.act = null; p.in = null; }); S.trips.push(trip); G.folkChanged(); let n = 0; while (S.trips.indexOf(trip) >= 0 && n++ < 9000) { G.tick(); if (trip.y > L && !trip.told2) { trip.told2 = 1; console.log(G.stamp(), 'tick of the day ' + G.date().t + ': over the line, ' + trip.over); } }
  }
  assert(S.line && S.line.name, 'the line has a name now'); assert(S.lands.some(l => l.kind === 'line')); console.log(JSON.stringify(S.line)); S.log.filter(e => e.what === 'line' || e.kind === 'voyage').forEach(e => console.log(G.stamp(e.t), e.text)); S.thoughts.filter(e => e.icon === 'ui_sun').forEach(e => console.log('  thought: ' + e.name + ': ' + e.text)); console.log('Crew: ' + crew.map(p => p.name + ' ' + (p.lined ? 'has been there' : 'has not')).join(', ') + '. ' + G.climateWords(t));
}

if (o.old) { let t = JSON.parse(fs.readFileSync(o.old, 'utf8')); listen(); G.unpack(typeof t === 'string' ? t : JSON.stringify(t)); const S = G.S; console.log(path.basename(o.old) + ': ' + G.stamp() + ', ' + S.towns.map(q => q.name + ' (' + G.climateOf(q).zone + ', ' + G.seasonWord(q).toLowerCase() + ', ' + q.sky.kind + ')').join(', ')); S.flow = o.flow || C.LEAP; live(S); }
else if (o.live) { const S = world({ seed: o.seed, lats: o.lats ? String(o.lats).split(',').map(Number) : LATS.slice(0, 4).concat([-38, 46, 56]), people: 6, eras: 4 }); listen(); S.flow = o.live === 'days' ? 1 : C.LEAP; live(S); }
else if (o.cross) cross();
else { table(); calendar(); fronts(); saving(); }
if (bad.size) { console.log('\nWords that did not come out right:'); [...bad].slice(0, 12).forEach(s => console.log('  ' + s)); process.exitCode = 1; } else console.log('\nAll words filled in.');
