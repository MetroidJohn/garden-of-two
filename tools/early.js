/* the first weeks, day by day: node tools/early.js js <seed> [days=60] */
const path = require('path'), fs = require('fs'), J = path.resolve(process.argv[2]), D = +(process.argv[4] || 60); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
G.newWorld({ seed: process.argv[3] * 7919, her: 'Wren', him: 'Ash' }); G.S.flow = 1; const got = []; G.on('new', e => { const id = e.id || (e.it && e.it.id); if (id) got.push((G.S.tick / 480).toFixed(1) + ' ' + id); }); let hungry = 0, n = 0; const c0 = process.cpuUsage().user;
while (G.S.tick < D * 480 && process.cpuUsage().user - c0 < 40e6) { G.tick(); if (G.S.tick % 60 === 0) G.S.people.forEach(p => { n++; if (p.need.food < 20) hungry++; }); }
console.log(`seed ${process.argv[3]}, day ${(G.S.tick / 480).toFixed(0)}: ${G.S.people.length} people, ${Object.keys(G.S.known).length} things, hungry ${(hungry / n * 100).toFixed(1)}% | ` + got.join(', '));
