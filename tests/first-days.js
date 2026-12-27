/* What the first two people do, act by act.   node tests/first-days.js [seed] [days] */
'use strict';
const path = require('path'), fs = require('fs');
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
require('./land-shim.js');
const seed = +(process.argv[2] || 7919), days = +(process.argv[3] || 2);
G.newWorld({ seed, her: 'Wren', him: 'Ash' });
const last = {};
G.on('log', e => console.log(`        ${String(G.S.tick).padStart(5)} * ${e.text}`));
while (G.S.tick < days * G.C.DAY) {
  G.tick();
  for (const p of G.S.people) { const l = p.act ? p.act.label : '-'; if (last[p.id] !== l) { last[p.id] = l; const n = p.need, b = G.bothers(p).slice(0, 3).map(x => x.want + ' ' + x.level).join(', '); console.log(`${String(G.S.tick).padStart(5)} t${String(G.S.tick % 480).padStart(3)} ${p.name.padEnd(5)} ${l.padEnd(44)} at ${p.x.toFixed(0)},${p.y.toFixed(0)}  food ${n.food.toFixed(0)} water ${n.water.toFixed(0)} rest ${n.rest.toFixed(0)} warm ${n.warm.toFixed(0)} comp ${n.company.toFixed(0)} joy ${n.joy.toFixed(0)}  [${b}]`); } }
}
