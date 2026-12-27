/* Saves and opens a world on every step of a war and lives on: nothing may break, nobody may be left with a spear in hand or stay a guest forever.
   node tests/war-save.js save-with-a-fight.txt [years=6] */
'use strict';
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '../js'), [file, ...rest] = process.argv.slice(2), o = { years: 6 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
G.newWorld({ seed: 1 }); G.unpack(JSON.parse(fs.readFileSync(file, 'utf8')));
const bad = new Set(), seen = {}; let saves = 0; G.on('war', e => { seen[e.what] = (seen[e.what] || 0) + 1; });
const fresh = () => { const a = G.pack(); G.unpack(a); const b = G.pack(); saves++; if (a !== b) { const x = JSON.parse(a), y = JSON.parse(b); for (const k in x) if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) bad.add('changes when opened: ' + k); } };
const end = G.S.tick + o.years * 3840;
while (G.S.tick < end) {
  G.tick(); const S = G.S, fight = S.trips.some(t => t.fight && !t.fight.over);
  if (S.tick % (fight ? 17 : 311) === 0) fresh();
  if (S.tick % 97 === 0) S.people.forEach(p => {
    const t = p.at || p.guest || p.leaving; if (t && !G.trip(t)) bad.add(p.name + ' waits for a journey that is over');
    if (p.armed && !S.trips.some(q => q.why === 'war' && (q.crew.indexOf(p.id) >= 0 || (q.fight && q.fight.d.indexOf(p.id) >= 0)))) bad.add(p.name + ' is still armed');
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) bad.add(p.name + ' is nowhere');
  });
}
console.log(`${saves} saves over ${o.years} years, seen ${JSON.stringify(seen)}, ${G.S.people.length} people, wars so far: ${G.S.wars.map(w => w.name).join(', ') || 'none'}`); console.log([...bad].join('\n') || 'All good.'); process.exitCode = bad.size ? 1 : 0;
