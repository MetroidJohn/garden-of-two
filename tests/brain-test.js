/* The people's minds: does a network learn, keep, and inherit what it should?   node tests/brain-test.js */
'use strict';
const path = require('path'), assert = require('assert');
for (const f of ['00-core', '10-catalog', '35-brain']) require(path.join(__dirname, '../js', f + '.js'));
require('./fixture.js'); G.fixture();
G.S.trials = [];
const B = G._.brain, S = G.S, [wren, ash] = S.people;
const thing = id => G.INV[id];
/* 1. it learns: carrying things turn out to help, music does not */
let w = B.mind(wren);
wren.bother = { carry: 80, joy: 70 };
const xBasket = B.look(wren, thing('basket'), 1), xFlute = B.look(wren, thing('bone_flute'), 1);
const before = [B.think(w, xBasket), B.think(w, xFlute)];
for (let i = 0; i < 25; i++) { B.learn(w, xBasket, 0.95, 0.22); B.learn(w, xFlute, 0.1, 0.22); }
const after = [B.think(w, xBasket), B.think(w, xFlute)];
console.log('basket', before[0].toFixed(2), '->', after[0].toFixed(2), '  flute', before[1].toFixed(2), '->', after[1].toFixed(2));
assert(after[0] > 0.8 && after[1] < 0.3, 'learning moves the answer to what really happened');
/* it carries over to something alike that it never tried */
const xSledge = B.look(wren, thing('sledge'), 1); console.log('sledge, never tried:', B.think(w, xSledge).toFixed(2));
/* 2. it survives being saved */
G.packMinds(); const text = wren.brain, w2 = B.unpack(text, 30);
console.log('saved mind:', text.length, 'characters; difference after loading', Math.abs(B.think(w2, xBasket) - after[0]).toFixed(3));
assert(Math.abs(B.think(w2, xBasket) - after[0]) < 0.08);
/* 3. children take after their parents, but not exactly */
const near = (a, b) => { let d = 0, n = Math.min(B.cellsOf(a), B.cellsOf(b)) * B.IN; for (let i = 0; i < n; i++) d += Math.abs(a[i] - b[i]); return d / n; };       // minds can differ in size: compare the cells both have
let toParents = 0, toStranger = 0, n = 0;
for (let i = 0; i < 60; i++) {
  const kid = Object.assign({}, S.people[2], { id: 9000 + i, brain: null }), m = B.mind(kid), o = Object.assign({}, S.people[7], { id: 9500 + i, brain: null, mom: null, dad: null }), s = B.mind(o);
  toParents += Math.min(near(m, B.mind(wren)), near(m, B.mind(ash))); toStranger += Math.min(near(m, s), 9); n++;
}
console.log('distance to nearer parent', (toParents / n).toFixed(3), ' to a stranger', (toStranger / n).toFixed(3));
assert(toParents < toStranger);
/* 4. it is quick */
const t0 = process.hrtime.bigint(); for (let i = 0; i < 100000; i++) B.think(w, xBasket); console.log('one thought:', (Number(process.hrtime.bigint() - t0) / 1e5 / 1000).toFixed(2), 'microseconds');
/* 5. picking: with carry worn down hard, carrying things should win most of the time in a fresh mind too */
let c = 0;
for (let k = 0; k < 40; k++) { const fresh = Object.assign({}, S.people[7], { id: 9999 + k, brain: null, mom: null, dad: null, bother: { carry: 90, joy: 15 } }); for (let i = 0; i < 25; i++) if (G.brainPick(fresh, [{ it: thing('sledge'), far: 1, w: 1 }, { it: thing('drum'), far: 1, w: 1 }, { it: thing('standing_stones'), far: 1, w: 1 }]).it.id === 'sledge') c++; }
console.log('forty fresh minds worn down by carrying pick the sledge', (c / 10).toFixed(0) + '% of the time');
assert(c > 480);
console.log(G.mind(wren));
console.log('All good.');
