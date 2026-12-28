/* Do people live the same lives when several cores live their towns? The same worlds with and without helpers, side by side.
     node tools/cores-balance.js [worlds=w66,f1,s2] [years=8] [helpers=0,2] [limit=50: seconds of the processor for each run]
   Births, deaths, food, what is known, towns and quarrels should stay within what two seeds differ by; look at the sum, not at one world. */
'use strict';
const crew = require('../tests/crew-node.js'), { spawnSync } = require('child_process'), o = { worlds: 'w66,f1,s2', years: 8, helpers: '0,2', limit: 50 }; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); if (i > 0) o[a.slice(0, i)] = a.slice(i + 1); });
const KEYS = ['years', 'people', 'born', 'died', 'food', 'fed', 'joy', 'health', 'towns', 'firsts', 'known', 'log', 'quarrels', 'wars', 'journeys', 'deals', 'builds', 'beasts', 'clashes'];
if (o.one) one(o.one, +o.n).then(r => { console.log('@' + JSON.stringify(r)); process.exit(0); }); else {
  const list = o.helpers.split(','), sum = {}; list.forEach(h => { sum[h] = {}; });
  for (const w of o.worlds.split(',')) for (const h of list) {
    const r = spawnSync(process.execPath, [__filename, 'one=' + w, 'n=' + h, 'years=' + o.years, 'limit=' + o.limit], { encoding: 'utf8', maxBuffer: 1e8 }), l = (r.stdout.match(/@(\{.*\})/) || [])[1]; if (!l) { console.log(w, h, 'failed', (r.stderr || r.stdout).slice(-600)); process.exitCode = 1; continue; }
    const q = JSON.parse(l); console.log(w.padEnd(6), h + ' helpers', KEYS.map(k => k + ' ' + q[k]).join(', ')); KEYS.forEach(k => { sum[h][k] = (sum[h][k] || 0) + q[k]; });
  }
  console.log('all together'); KEYS.forEach(k => console.log('  ' + k.padEnd(10) + list.map(h => (Math.round(sum[h][k] * 10) / 10 + '').padStart(10) + (h === list[0] || !sum[list[0]][k] ? '        ' : (' (' + Math.round(sum[h][k] / sum[list[0]][k] * 100 - 100) + ' %)').padStart(8))).join(''))); process.exit();
}
async function one(name, n) {
  const G = crew.logic(); G.unpack(crew.world(name)); while (!G._.canPart()) G.tick(); const S = G.S; S.flow = G.C.LEAP; const t0 = S.tick, y0 = G.cal() / G.C.DAY / G.C.YEAR, first = Object.keys(S.firsts || {}).length, trips = new Set(), quarrels = new Set(), deals = new Set(), acc = { n: 0, food: 0, fed: 0, joy: 0, health: 0, people: 0 }, c0 = process.cpuUsage(), log = {}; let logs = 0, seen = S.tick;
  const cpu = () => { const c = process.cpuUsage(c0); return (c.user + c.system) / 1e6; }, year = () => G.cal() / G.C.DAY / G.C.YEAR - y0;
  const look = () => {
    let f = 0; S.towns.forEach(t => { for (const k in t.stock) { const it = G.item(k); if (it && it.food) f += it.food * t.stock[k]; } }); acc.n++; acc.food += f / S.people.length; acc.people += S.people.length; S.people.forEach(p => { acc.fed += p.need.food / S.people.length; acc.joy += p.need.joy / S.people.length; acc.health += p.health / S.people.length; });
    S.trips.forEach(t => trips.add(t.id)); S.grudges.forEach(g => quarrels.add(g.id)); (S.deals || []).forEach(d => { if (d.t > t0 || d.at > t0) deals.add(d.id); }); S.log.forEach(e => { if (e.t > seen) logs++; }); seen = S.tick;
  };
  if (n) { const c = crew.start(n, {}); while (year() < +o.years && cpu() < +o.limit * (n + 1)) { await crew.spans(c, 1); look(); if (c.crew.broken) throw new Error(c.crew.broken); } await crew.stop(c); } else while (year() < +o.years && cpu() < +o.limit) { do G.tick(); while (S.tick % 480 !== 479); look(); }
  const all = S.people.concat(S.gone); return { years: Math.round(year() * 10) / 10, people: Math.round(acc.people / acc.n * 10) / 10, born: all.filter(p => p.born > t0).length, died: S.gone.filter(p => p.died > t0).length, food: Math.round(acc.food / acc.n), fed: Math.round(acc.fed / acc.n * 10) / 10, joy: Math.round(acc.joy / acc.n * 10) / 10, health: Math.round(acc.health / acc.n * 10) / 10,
    towns: S.towns.length, firsts: Object.keys(S.firsts || {}).length - first, known: S.towns.reduce((a, t) => a + Object.keys(t.known).length, 0), log: logs, quarrels: quarrels.size, wars: S.wars.filter(w => w.since > t0).length, journeys: trips.size, deals: deals.size, builds: S.builds.length, beasts: (S.beasts || []).length, clashes: G._.clashed };
}
