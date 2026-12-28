/* Do minds grow with their society, and do towns come to think differently?   node tests/culture-test.js seed=1 years=60 | from=save.txt years=20 */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 1, years: 60, limit: 50 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
if (o.from) { const t = JSON.parse(fs.readFileSync(o.from, 'utf8')); G.unpack(typeof t === 'string' ? t : JSON.stringify(t)); } else G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); G.S.flow = G.C.LEAP;
const end = G.inYears(o.years), t0 = Date.now(), S = G.S; let next = G.cal(); const say = q => `${G.IDEALS[q.k][q.dir > 0 ? 0 : 1].text} (${q.n > 0 ? '+' : ''}${q.n})`;
function look() {
  console.log(`${G.stamp()}: ${S.people.length} people, ${S.towns.length} towns`); const by = {}; S.people.forEach(p => { const k = Math.floor((G.date().year - G.age(p)) / 10) * 10, a = G._.brain.cellsOf(G._.brain.mind(p)), b = G._.sense.cells(G._.sense.sense(p)); by[k] = by[k] || [0, 0, 0]; by[k][0] += a; by[k][1] += b; by[k][2]++; });
  console.log('  cells by year of birth: ' + Object.keys(by).sort((a, b) => a - b).map(k => `${k < 0 ? 'before' : k + 's'} ${(by[k][0] / by[k][2]).toFixed(1)} + ${(by[k][1] / by[k][2]).toFixed(1)}`).join(', '));
  S.towns.forEach(t => { const c = G.cultureOf(t); if (c) console.log(`  ${t.name}: how much there is to deal with ${G._.complexity(t).toFixed(2)}, ${c.cells} cells each, ${c.judged} looks back; trusts ${say(c.likes)}, mistrusts ${say(c.mistrusts)}`); });
  if (S.towns.length > 1) console.log('  minds apart: ' + S.towns.slice(1).map(t => t.name + ' ' + G.mindsApart(S.towns[0], t).toFixed(2)).join(', '));
}
while (G.cal() < end && Date.now() - t0 < o.limit * 1000) { if (G.cal() >= next) { look(); next = G.cal() + 20 * G.C.YEAR * G.C.DAY; } G.tick(); } look();
const text = G.pack(), probe = S.people.slice(0, 12).map(p => [p.id, G.standsBehind(p, { it: { own: 1 } })]); G.unpack(text); probe.forEach(q => { const p = G.byId(G.S.people, q[0]); if (Math.abs(G.standsBehind(p, { it: { own: 1 } }) - q[1]) > 0.08) throw new Error('a mind came back different: ' + p.name); }); console.log('Minds of any size come back from a save as they were. ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
