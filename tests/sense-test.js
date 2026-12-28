/* The second network, for living with others: does it follow what somebody holds to be right, learn from how things turn out, pass it on, and survive being saved?   node tests/sense-test.js [save.txt] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert');
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
G.newWorld({ seed: 5 }); const S = G.S, B = G._.sense, folk = []; for (let i = 0; i < 60; i++) folk.push(G.newPerson({ sex: i % 2 ? 'f' : 'm', age: 20 + i % 40, from: 'traveler', x: 90, y: 70 }));
G.folkChanged(); folk.forEach(p => { G.idealsOf(p); p.bother = {}; });
const about = (p, it, by) => G.standsBehind(p, { it, by });
/* 1. what somebody holds to be right decides most of it */
let yes = 0, no = 0, ny = 0, nn = 0; folk.forEach(p => { const v = p.ideal.own; if (v < -35) { yes += about(p, { own: -1 }); ny++; } if (v > 35) { no += about(p, { own: -1 }); nn++; } });
console.log(`a law for sharing: ${(yes / ny).toFixed(2)} from the ${ny} who hold with sharing, ${(no / nn).toFixed(2)} from the ${nn} who hold with what is mine`); assert(yes / ny > no / nn + 0.2);
/* 2. a friend is listened to, a stranger less */
const p = folk.find(q => Math.abs(q.ideal.earth) < 12) || folk[0], q = folk[7]; p.bond[q.id] = 0; const cold = about(p, { earth: 1 }, q); p.bond[q.id] = 90; const warm = about(p, { earth: 1 }, q); console.log(`asked by a stranger ${cold.toFixed(2)}, by a friend ${warm.toFixed(2)}`); assert(warm > cold);
/* 3. anger, strength and kindness */
const hot = r => G.wouldFight(r, { heat: 90, by: q }), calm = r => G.wouldFight(r, { heat: 10, by: q }), kind = folk.slice().sort((a, b) => b.trait.kind - a.trait.kind), hard = folk.slice().sort((a, b) => b.trait.hardy - b.trait.kind - a.trait.hardy + a.trait.kind);
const m = (l, f) => l.slice(0, 10).reduce((n, r) => n + f(r), 0) / 10; console.log(`would fight: the ten kindest ${m(kind, hot).toFixed(2)} when angry, the ten hardest ${m(hard, hot).toFixed(2)} when angry and ${m(hard, calm).toFixed(2)} when calm. Would make up: ${m(kind, r => G.wouldMakeUp(r, { heat: 60, by: q })).toFixed(2)} and ${m(hard, r => G.wouldMakeUp(r, { heat: 60, by: q })).toFixed(2)}`);
assert(m(hard, hot) > m(kind, hot) + 0.15 && m(hard, hot) > m(hard, calm) + 0.15 && m(kind, r => G.wouldMakeUp(r, { heat: 60, by: q })) > m(hard, r => G.wouldMakeUp(r, { heat: 60, by: q })));
/* 4. it learns: whoever has lived badly under order three times trusts it less, and other things as before. Every mind is different, so it is the middle of many that counts. */
const w = B.sense(p), x = B.regard(p, { it: { free: -1 } }); { let less = 0, side = 0, n = 0; folk.slice(0, 40).forEach(r => { const wr = B.sense(r), xr = B.regard(r, { it: { free: -1 } }), other = about(r, { new: 1 }), was = about(r, { free: -1 }); if (was < 0.2) return; for (let i = 0; i < 3; i++) B.lesson(wr, xr, 0, 0.1, 5, 0.2); n++; less += was - about(r, { free: -1 }); side += Math.abs(about(r, { new: 1 }) - other); });
  console.log(`order, after three bad years: ${(less / n).toFixed(2)} less on average for ${n} people; what they think of change has moved by ${(side / n).toFixed(2)}`); assert(n > 8 && less / n > 0.14 && side / n < 0.12, 'they do not learn, or they learn the wrong thing'); }
/* 5. it is kept in a save, and quick */
const now = about(p, { free: -1 }); G.packMinds(); const kept = B.unpack(p.sense, 30); assert(Math.abs(B.think(kept, B.regard(p, { it: { free: -1 } }), 0) - now) < 0.06); const t0 = process.hrtime.bigint(); for (let i = 0; i < 50000; i++) B.think(w, x, 0); console.log(`${p.sense.length} characters in a save, one thought takes ${(Number(process.hrtime.bigint() - t0) / 5e4 / 1000).toFixed(2)} microseconds`);
const near = (a, b) => { let d = 0, n = Math.min(B.cells(a), B.cells(b)) * B.IN; for (let i = 0; i < n; i++) d += Math.abs(a[i] - b[i]); return d / n; }, mom = folk.find(r => r.sex === 'f'), dad = folk.find(r => r.sex === 'm'); let own = 0, far = 0; for (let i = 0; i < 30; i++) { const c = { id: 9000 + i, mom: mom.id, dad: dad.id, trait: mom.trait }, s = B.sense(c); own += Math.min(near(s, B.sense(mom)), near(s, B.sense(dad))); far += near(s, B.sense(folk[20 + i])); } console.log(`distance to the nearer parent ${(own / 30).toFixed(3)}, to a stranger ${(far / 30).toFixed(3)}`); assert(own < far);
/* 6. and in a living world */
if (process.argv[2]) {
  let t = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); G.unpack(typeof t === 'string' ? t : JSON.stringify(t)); G.S.flow = G.C.LEAP; const end = G.inYears(14), t1 = Date.now(); while (G.cal() < end && Date.now() - t1 < 45000) G.tick();
  const l = G.S.people.filter(r => r.judged), d = l.map(r => G.learnedOf(r)); console.log(`${G.S.people.length} people, ${l.length} have looked back at something, ${(l.reduce((n, r) => n + r.judged, 0) / Math.max(1, l.length)).toFixed(1)} times on average; ${(G.S.verdicts || []).length} moments wait to be judged.`);
  d.slice(0, 6).forEach((r, i) => console.log(`  ${l[i].name}, ${Math.round(G.age(l[i]))}: has come to trust "${G.IDEALS[r.likes.k][r.likes.dir > 0 ? 0 : 1].text}" (${r.likes.n.toFixed(2)}), mistrusts "${G.IDEALS[r.mistrusts.k][r.mistrusts.dir > 0 ? 0 : 1].text}" (${r.mistrusts.n.toFixed(2)})`));
  G.S.thoughts.filter(e => /Looks back|no longer have|vote/.test(e.text)).slice(-5).forEach(e => console.log('  ' + e.name + ': ' + e.text + ' ' + e.then));
}
console.log('All good.');
