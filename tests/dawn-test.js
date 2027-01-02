/* The first morning: two couples, both expecting before anything else is done, nobody ever wanders in, and the families find each other.   node tests/dawn-test.js */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert');
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
require('./land-shim.js'); G.strict = true; const C = G.C;
for (const steps of [1, 8]) for (let seed = 1; seed <= 12; seed++) {
  C.STEPS = steps; G.newWorld({ seed: seed * 31 }); const S = G.S, all = S.people.slice(), other = [];
  assert.strictEqual(all.length, 4); assert.strictEqual(all.filter(p => p.sex === 'f').length, 2); assert.strictEqual(new Set(all.map(p => p.name)).size, 4); all.forEach(p => assert.strictEqual(G.person(p.mate).mate, p.id));
  assert(G.dist(S.dawn[0].x, S.dawn[0].y, S.dawn[1].x, S.dawn[1].y) > 3, 'a place for each couple');
  for (let i = 0; i < C.DAY && G.S.dawn; i++) { G.tick(); all.forEach(p => { if (G.S.dawn && G.S.dawn.some(d => d.f === p.id || d.m === p.id) && p.act && p.act.type !== 'moment') other.push(p.act.label); }); if (i === 3) { const t = G.pack(); G.unpack(t); assert.strictEqual(G.pack(), t, 'saved in the middle of it'); again(all); } }
  assert(!G.S.dawn, 'it does not end'); assert.strictEqual(G.date().days, 0, 'on the first day'); assert.deepStrictEqual(other, [], 'first of all');
  G.S.people.filter(p => p.sex === 'f').forEach(w => { assert(w.preg, w.name + ' is expecting'); assert.strictEqual(w.preg.dad, w.mate); });
}
function again(all) { all.splice(0, all.length, ...G.S.people); }
/* On a journey, or when something comes between, it has happened by the next morning. */
C.STEPS = 1; G.newWorld({ seed: 5 }); { const S = G.S; S.dawn.forEach(d => { d.n = -1e9; }); while (G.date().days < 2) G.tick(); assert(!S.dawn && S.people.filter(p => p.preg).length === 2, 'later'); }
/* Who may marry whom. */
{ G.newWorld({ seed: 9 }); const S = G.S, [a, b, c, d] = S.people, kid = (m, f, sex, age) => G.newPerson({ mom: m, dad: f, sex, age, from: 'born' });
  const a1 = kid(a, b, 'f', 60), a2 = kid(a, b, 'm', 60), c1 = kid(c, d, 'm', 60), c2 = kid(c, d, 'f', 60); assert(G.related(a1, a2)); assert(!G.related(a1, c1)); assert(G.related(a, a2));
  const g1 = kid(a1, c1, 'f', 40), g2 = kid(c2, a2, 'm', 40), g3 = kid(a1, c1, 'm', 38); assert(!G.related(g1, g2), 'grandchildren of the first four have nobody else'); assert(G.related(g1, g3)); assert(G.related(g1, a2), 'an uncle'); assert(G.related(g1, a));
  const e1 = kid(g1, g2, 'f', 20), e2 = kid(g1, g2, 'm', 19); assert(G.related(e1, e2)); assert(G.related(e1, g3), 'an uncle'); }
/* Forty years: nobody from nowhere, and more people than before. */
{ G.newWorld({ seed: 7919 }); const S = G.S; S.flow = C.LEAP; S.brisk = 1; while (G.date().year < 26) G.tick(); const l = S.people.concat(S.gone); assert(!l.some(p => p.from === 'traveler'), 'somebody wandered in'); assert(S.people.length >= 14, 'only ' + S.people.length);
  console.log(S.people.length + ' people in Year 26, ' + S.people.filter(p => p.sex === 'f').length + ' of them women and girls, and nobody from nowhere.'); }
console.log('All good.');
