/* A long day: eight steps for every tick of the clock (js/00-core.js: G.C.STEPS). People get more done, need no more than on a short one, sleep at night, nothing stands still, and a world saved in the middle
   of a tick goes on the same way.   node tests/longday-test.js [world=tests/worlds/w5.txt] [days=3] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { world: path.join(__dirname, 'worlds/w5.txt'), days: 3 }; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const TEXT = fs.readFileSync(o.world, 'utf8'), open = () => { const q = JSON.parse(TEXT); G.unpack(typeof q === 'string' ? q : TEXT); G.S.flow = 1; G.C.STEPS = 1; while (G.S.tick % 480) G.tick(); }, grown = () => G.S.people.filter(p => !p.at && G.age(p) >= 14);
function live(steps, days) {
  open(); G.C.STEPS = steps; const S = G.S, was = new Map(), r = { begun: 0, made: 0, food: 0, rest: 0, joy: 0, n: 0, night: 0, asleep: 0, stands: 0, walked: 0, steps: 0 }, f = () => { r.made++; }; G.on('made', f); const end = S.tick + 480 * days, last = new Map(), still = new Map(); let t = S.tick, whole = 0;
  while (S.tick < end) {
    G.tick(); r.steps++; assert(S.tick > t && S.tick - t <= 1, 'the clock goes on, never by more than a tick'); if (S.tick % 1 === 0) whole++; t = S.tick;
    if (r.steps % steps) continue; const h = G.date().t; grown().forEach(p => {
      if (last.get(p.id) !== p.act) { last.set(p.id, p.act); r.begun++; } r.food += p.need.food; r.rest += p.need.rest; r.joy += p.need.joy; r.n++; if (h > 400 || h < 10) { r.night++; if (p.pose === 'sleep') r.asleep++; }
      const q = still.get(p.id), moved = !q || Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y) > 0.3 || q[2] !== p.act || p.pose === 'sleep' || (p.act && q[4] !== p.act.i); if (moved) still.set(p.id, [p.x, p.y, p.act, S.tick, p.act && p.act.i]); else r.stands = Math.max(r.stands, S.tick - q[3]);
    });
  }
  G._ears.made.splice(G._ears.made.indexOf(f), 1); assert.strictEqual(whole, 480 * days, 'every tick of the clock strikes once'); assert.strictEqual(r.steps, 480 * days * steps); const n = grown().length * days; ['begun', 'made'].forEach(k => { r[k] /= n; }); ['food', 'rest', 'joy'].forEach(k => { r[k] /= r.n; }); r.asleep /= r.night; return r;
}
const a = live(1, +o.days), b = live(8, +o.days), f = (r, k, d) => r[k].toFixed(d === undefined ? 1 : d);
console.log(`a short day: ${f(a, 'begun')} things begun, ${f(a, 'made', 2)} made by everybody, food ${f(a, 'food', 0)}, rest ${f(a, 'rest', 0)}, joy ${f(a, 'joy', 0)}, asleep at night ${(a.asleep * 100).toFixed(0)} %`); console.log(`a long day:  ${f(b, 'begun')} things begun, ${f(b, 'made', 2)} made by everybody, food ${f(b, 'food', 0)}, rest ${f(b, 'rest', 0)}, joy ${f(b, 'joy', 0)}, asleep at night ${(b.asleep * 100).toFixed(0)} %, nobody at one thing for more than ${b.stands.toFixed(0)} ticks`);
assert(b.begun > a.begun * 1.7, 'people do more in a long day'); assert(b.made > a.made * 1.5, 'and make more'); assert(b.food > a.food - 3 && b.rest > a.rest - 3 && b.joy > a.joy - 3, 'and are no worse off'); assert(b.asleep > 0.7 && b.asleep > a.asleep - 0.1, 'and sleep at night');
/* saved between two ticks of the clock: everybody is where they were (a save keeps three decimals), and life goes on from there */
open(); G.C.STEPS = 8; for (let i = 0; i < 1003; i++) G.tick(); assert(G.S.tick % 1, 'in the middle of a tick'); const r3 = v => Math.round(v * 1000) / 1000, look = () => JSON.stringify([G.S.tick, G.S.people.map(p => [p.id, p.town, r3(p.x), r3(p.y), p.act && p.act.type, p.act && p.act.i, Math.round(p.need.food)]), G.S.trips.map(t => [t.id, t.st, r3(t.x)])]), was = look(); G.unpack(G.pack()); assert.strictEqual(look(), was, 'saved in the middle of a tick');
G.S.flow = 1; const n0 = G.S.people.length; for (let i = 0; i < 1500; i++) G.tick(); assert(Math.abs(G.S.people.length - n0) < 4 && G.S.people.every(p => p.x === p.x && p.need.food >= 0), 'and life goes on');
/* the length of a day is changed while one is lived, and years begin to fly */
[4, 16, 1, 8].forEach(n => { G.C.STEPS = n; const t = G.S.tick; for (let i = 0; i < 40; i++) G.tick(); assert(G.S.tick > t); }); G.S.flow = G.C.LEAP; const t = Math.floor(G.S.tick); G.tick(); assert.strictEqual(G.S.tick, t + 1, 'when years fly by, a step is a tick'); console.log('saved in the middle of a tick, and the length of the day changed on the way: all is well.');
