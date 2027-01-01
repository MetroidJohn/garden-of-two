/* Buildings wear out, and nobody mends one before only 15 in a hundred are left. node tests/upkeep-test.js */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), J = path.join(__dirname, '../js'); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
G.strict = true; const text = fs.readFileSync(path.join(process.env.WORLDS || path.join(__dirname, 'worlds'), 'f7.txt'), 'utf8'), open = () => { let q = JSON.parse(text); G.unpack(typeof q === 'string' ? q : text); }, DAY = G.C.DAY; open();
const S = () => G.S, kept = S().builds.filter(G._.keeps); assert(kept.length > 20); assert(kept.every(b => G._.fit(b) > 0.149), 'an old world does not fall apart on the day of the update');
const spread = kept.filter(b => G._.fit(b) < 0.5).length; assert(spread > 0 && spread < kept.length, 'and not everything is equally old'); console.log(kept.length + ' buildings, ' + spread + ' of them more than half worn.');
/* nobody touches what is above the mark */
const t = S().towns.slice().sort((a, b) => G.houses(b).length - G.houses(a).length)[0]; G.focus = t.id; G.enterTown(t); S().builds.forEach(b => { b.good = G.cal(); });
let n = 0, last = ''; const step = days => { for (const end = S().tick + days * DAY; S().tick < end;) { G.tick(); S().people.forEach(p => { if (p.act && p.act.type === 'mend') { n++; last = p.name + ': ' + p.act.label; } }); } }; S().builds.forEach(b => { if (!b.hurt) b.good = G.cal() - 0.7 * G._.lasts(b) * DAY * G.C.YEAR; }); S().builds.forEach(b => { delete b.hurt; }); S().woe = []; S().people.forEach(p => { if (p.act && p.act.type === 'mend') G.release(p); }); step(1); assert.strictEqual(n, 0, 'at 30 in a hundred nobody mends. ' + last); console.log('At 30 in a hundred nobody mends anything.');
/* below it somebody does, with material, and altogether */
G.enterTown(t); const b = G.houses(t).filter(q => G._.keeps(q) && G.item(q.k).beds && S().people.some(p => p.home === q.id))[0]; b.good = G.cal() - 0.86 * G._.lasts(b) * DAY * G.C.YEAR; const before = Object.keys(G.item(b.k).uses).join(); Object.keys(G.item(b.k).uses).forEach(k => { const id = G.either(k)[0]; t.stock[id] = (t.stock[id] || 0) + 30; });
let d = 0; while (d < 12 && !(G._.fit(b) > 0.9)) { step(1); d++; } assert(n > 0 && G._.fit(b) > 0.9, 'it is mended, and to the full: ' + G._.fit(b)); assert(b.low === undefined && b.mat === undefined && b.mended); console.log(G.the(b.k) + ' (' + before + ') was mended to the full within ' + d + ' days.');
/* what has been broken counts as worn, and is saved like everything else */
b.hurt = 2; assert(G._.fit(b) <= 0.15); assert(/falling apart/.test(G._.fitWords(b))); delete b.hurt; const good = b.good, id = b.id, pack = G.pack(); G.unpack(typeof pack === 'string' ? pack : JSON.stringify(pack)); assert.strictEqual(G.byId(G.S.builds, id).good, good); assert(G.S.kept);
/* gunpowder comes after swords */
assert(G.INV.gunpowder.needs.includes('sword')); console.log('All good.');
