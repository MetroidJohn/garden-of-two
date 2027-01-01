/* At Weeks feet go three times with every tick, and hunger and the clock once. node tests/weeks-test.js */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), J = path.join(__dirname, '../js'); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f)); G.strict = true; G.C.STEPS = 8;
const text = fs.readFileSync(path.join(process.env.WORLDS || path.join(__dirname, 'worlds'), 'f7.txt'), 'utf8'), run = flow => {
  const q = JSON.parse(text); G.unpack(typeof q === 'string' ? q : text); G.S.flow = flow; let way = 0, n = 0, beast = 0, bn = 0; const t0 = G.S.tick; while (G.S.tick < t0 + 2 * 480) { const was = new Map(G.S.people.concat(G.S.animals).map(p => [p, [p.x, p.y, p.pose]])); G.tick(); was.forEach((a, p) => { if (p.at) return; const d = G.dist(p.x, p.y, a[0], a[1]); if (d > 9 || !d) return; if (p.need) { if (/walk|carry/.test(p.pose) && /walk|carry/.test(a[2])) { way += d; n++; } } else { beast += d; bn++; } }); }
  return { walk: way / n, beast: bn ? beast / bn : 0, ticks: G.S.tick - t0 };
};
const fast = run(7), leap = run(G.C.LEAP); console.log(`tiles in a tick: at Weeks ${fast.walk.toFixed(2)}, on a journey ${leap.walk.toFixed(2)}; animals ${fast.beast.toFixed(2)} and ${leap.beast.toFixed(2)}`); assert(fast.walk > leap.walk * 2.3 && fast.walk < leap.walk * 3.6, 'three strides'); console.log('All good.');
