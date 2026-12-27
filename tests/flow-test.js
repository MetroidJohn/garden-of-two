/* Time flies and slows down again and again, with saving in between: the calendar may never run backward, nobody may get younger, and a saved world must come back the same.
   node tests/flow-test.js [save.txt] [days=400] [seed=1] */
'use strict';
const path = require('path'), fs = require('fs'), o = { days: 400, seed: 1 }, rest = process.argv.slice(2), file = rest.find(a => !/=/.test(a)); rest.filter(a => /=/.test(a)).forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); if (file) G.unpack(JSON.parse(fs.readFileSync(file, 'utf8')));
const bad = new Set(), dice = G.seeded(o.seed * 31), FLOW = [1, 1, 7, G.C.LEAP], seen = {}; let last = G.cal(), change = 0, ages = new Map(), saves = 0, from = G.stamp(), seasons = 0; G.on('season', () => seasons++);
const first = Math.floor(G.S.tick / 480), end = G.S.tick + o.days * 480;
while (G.S.tick < end) {
  G.tick(); const now = G.cal(); if (!(now > last)) bad.add('the calendar stood still or ran back at ' + G.stamp()); last = now;
  if (G.S.tick % 480 === 40) {
    if (--change <= 0) { G.S.flow = FLOW[Math.floor(dice() * FLOW.length)]; change = 2 + Math.floor(dice() * 25); seen[G.S.flow] = (seen[G.S.flow] || 0) + 1; }
    G.S.people.forEach(p => { const a = G.age(p), b = ages.get(p.id); if (!(a >= 0) || (b !== undefined && a < b)) bad.add(p.name + ' got younger: ' + b + ' to ' + a); ages.set(p.id, a); if (p.preg && p.preg.due - now > 480 * 280) bad.add(p.name + ' has been expecting for too long'); });
    if (G.S.tick % (480 * 9) === 40) { const a = G.pack(); G.unpack(a); if (G.pack() !== a) bad.add('changes when opened, ' + G.stamp()); saves++; }
  }
}
const S = G.S; console.log(`${from} to ${G.stamp()} in ${Math.floor(S.tick / 480) - first} lived days, ${S.cal.length} stretches of time ${JSON.stringify(seen)}, ${seasons} new seasons, ${saves} saves, ${S.people.length} people, ${Object.keys(S.known).length} inventions, ${S.faiths.length} faiths`);
console.log([...bad].slice(0, 8).join('\n') || 'All good.'); process.exitCode = bad.size ? 1 : 0;
