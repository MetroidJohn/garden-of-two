/* Lives a world for some years without a screen and keeps it as a file.   node tests/make-save.js out.txt years=60 seed=3 [flow=1] */
'use strict';
const fs = require('fs'), path = require('path'), [out, ...rest] = process.argv.slice(2), o = { years: 60, seed: 3 }; rest.forEach(a => { const [k, v] = a.split('='); o[k] = +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' });
G.S.flow = o.flow || G.C.LEAP; while (G.cal() < o.years * G.C.YEAR * G.C.DAY) G.tick();
const text = JSON.stringify(G.pack()); fs.writeFileSync(out, text);
console.log(G.stamp(), G.S.people.length + ' people', Object.keys(G.S.known).length + ' known', Math.round(text.length / 1024) + ' KB');
