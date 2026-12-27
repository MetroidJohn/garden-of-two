/* How a planet fills with towns. A world is lived for hundreds of years, in pieces of a minute, and every ten years somebody counts: how many towns and people, who founded them and why, which of them
   were given up, how many children were born, how long people went hungry, and what a moment of it costs.
     node tools/towns.js <file> years=<until this year> [seed=1] [from=world.txt] [secs=50] [towns=40] [people=700] [js=folder with other scripts]      goes on where <file> stopped; ends well once it is there
     node tools/towns.js <file> tell=1                                                                                                                only tells what has been counted so far
   <file>.txt is the world, <file>.json the numbers. For a long one: until node tools/towns.js w1 years=160 seed=1; do :; done */
'use strict';
const path = require('path'), fs = require('fs'), file = process.argv[2], o = { years: 160, seed: 1, secs: 50, towns: 40, people: 700, js: path.join(__dirname, '../js') }; process.argv.slice(3).forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(v) ? v : +v; });
const J = path.resolve(o.js); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
const W = file + '.txt', N = file + '.json', C = G.C, open = f => { const t = fs.readFileSync(f, 'utf8'), q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); };
let R = fs.existsSync(N) ? JSON.parse(fs.readFileSync(N, 'utf8')) : { seed: o.seed, rows: [], now: null, tale: [], cpu: 0 };
const fresh = () => ({ births: 0, deaths: 0, why: {}, over: {}, ticks: 0, cpu: 0, hungry: 0, looks: 0, young: 0, youngLooks: 0, starved: 0, trips: {}, gb: 0, gd: 0, gl: 0, gh: 0, gn: 0 }), year = () => G.date().year;
if (!o.tell) {
  G.MOST_TOWNS = o.towns; G.CROWD = o.people; if (G.limits) G.limits(o.towns, o.people);
  if (fs.existsSync(W)) open(W); else if (o.from) open(o.from); else G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' });
  G.S.flow = C.LEAP; let q = R.now = R.now || fresh(); const c0 = process.cpuUsage().user, cpu = () => (process.cpuUsage().user - c0) / 1e6, start = R.cpu; let mark = 0;
  const first = p => !!p && p.town === G.S.towns[0].id; G.on('birth', e => { q.births++; if (first(e.p)) q.gb++; }); G.on('death', e => { q.deaths++; if (first(e.p || e.rec)) q.gd++; if (/hung|starv/i.test((e && e.why) || '')) q.starved++; });
  G.on('voyage', e => { if (e.what === 'leave') q.trips[e.ship.why] = (q.trips[e.ship.why] || 0) + 1; });
  G.on('town', e => { if (e.what && e.what !== 'founded') return; const t = e.town, k = t.why ? t.why.k : t.left ? t.left.k : 'plain'; q.why[k] = (q.why[k] || 0) + 1; const h = G.town(t.from), P = G.P; R.tale.push([year(), 'founded', t.name, k, h ? h.name : '', G.S.people.filter(p => p.town === t.id).length, Math.round(h ? P.dist((h.cx || 0) * P.CW, (h.cy || 0) * P.CH, t.cx * P.CW, t.cy * P.CH) : 0)]); });
  G.on('townover', e => { q.over[e.how] = (q.over[e.how] || 0) + 1; R.tale.push([year(), 'over', e.name, e.how, '', Math.round(e.years)]); });
  const row = () => { const S = G.S, n = {}; S.people.forEach(p => { n[p.town] = (n[p.town] || 0) + 1; }); const l = S.towns.map(t => n[t.id] || 0).sort((a, b) => a - b), F = S.firsts || S.known; q.cpu += cpu() - mark; mark = cpu(); return Object.assign(q, { year: year(), towns: S.towns.length, people: S.people.length, sizes: l, things: Object.keys(F).filter(k => G.INV[k]).length, sites: (S.sites || []).length, kids: S.people.filter(p => G.age(p) < 18).length, pairs: S.people.filter(p => p.mate).length / 2 }); };
  /* The first years of every town: how many they are after one year, three, six and twelve, how many beds they have, what is in their bowls, and how much they doubt. */
  const young = () => { const S = G.S, Y = R.young = R.young || {}; S.towns.forEach((t, i) => { if (!i) return; const y = G.since(t.founded), k = [1, 3, 6, 12].filter(a => y >= a && y < a + 2).pop(), m = Y[t.id] = Y[t.id] || {}; if (!k || m[k]) return; const l = S.people.filter(p => p.town === t.id && !p.guest); let beds = 0; S.builds.forEach(b => { const it = b.town === t.id && b.k !== 'site' && G.item(b.k); if (it && it.beds) beds += it.beds; }); m[k] = [l.length, beds, Math.round(l.reduce((a, p) => a + p.need.food, 0) / Math.max(1, l.length)), t.care ? Math.round(t.care.d) : 0]; }); };
  let last = R.last || Math.floor(year() / 10) * 10;
  while (year() < o.years + (R.rows.length ? 0 : 0) && cpu() < o.secs) {
    for (let i = 0; i < 240; i++) { G.tick(); if (i % 24 === 0) { const T = {}; G.S.towns.forEach(t => { T[t.id] = G.since(t.founded) < 3 && t !== G.S.towns[0]; }); G.S.people.forEach(p => { if (p.at) return; const h = p.need.food < 18 ? 1 : 0; q.looks++; q.hungry += h; if (first(p)) { q.gl++; q.gh += h; } if (T[p.town]) { q.youngLooks++; q.young += h; } }); } }
    young(); q.ticks += 240; if (year() >= last + 10) { last = Math.floor(year() / 10) * 10; R.rows.push(row()); q = R.now = fresh(); }
  }
  q.cpu += cpu() - mark; R.last = last; R.cpu = start + cpu(); R.year = year(); G.packMinds && G.packMinds(); const t = G.pack(), raw = typeof t === 'string' ? t : JSON.stringify(t); R.kb = Math.round(raw.length / 1024); fs.writeFileSync(W, raw); fs.writeFileSync(N, JSON.stringify(R));
  if (year() < o.years) { console.log(`year ${year()}, ${G.S.people.length} people, ${G.S.towns.length} towns, ${Math.round(R.cpu)} s`); process.exit(3); }
}
{
  const f = (x, d) => (+x).toFixed(d === undefined ? 1 : d), pad = (s, n) => String(s).padStart(n), list = m => Object.entries(m).sort((a, b) => b[1] - a[1]).map(e => e[0] + ' ' + e[1]).join(' ');
  console.log(`seed ${R.seed}, year ${R.year}, ${Math.round(R.cpu)} s of work, ${R.kb} KB\nyear towns people  small mid large  kids  born died  hungry(new)  ms/tick  things sites  founded | given up | journeys`);
  R.rows.forEach(r => { const l = r.sizes; console.log(`${pad(r.year, 4)} ${pad(r.towns, 5)} ${pad(r.people, 6)}  ${pad(l[0], 5)} ${pad(l[l.length >> 1], 3)} ${pad(l[l.length - 1], 5)} ${pad(r.kids, 5)} ${pad(r.births, 5)} ${pad(r.deaths, 4)}  ${pad(f(r.hungry / Math.max(1, r.looks) * 24, 2), 6)}(${f(r.young / Math.max(1, r.youngLooks) * 24, 2)})  ${pad(f(r.cpu / Math.max(1, r.ticks) * 1000, 2), 6)}  ${pad(r.things, 6)} ${pad(r.sites, 5)}  ${list(r.why) || '-'} | ${list(r.over) || '-'} | ${list(r.trips)}`); });
  if (R.young) console.log('new towns after some years (people, beds, food, doubts): ' + [1, 3, 6, 12].map(k => { const l = Object.values(R.young).map(m => m[k]).filter(Boolean); return k + ' (' + l.length + ' towns): ' + [0, 1, 2, 3].map(i => f(l.reduce((a, q) => a + q[i], 0) / Math.max(1, l.length), 0)).join(' '); }).join('; '));
  if (o.garden) { const s = R.rows.reduce((m, r) => { ['gb', 'gd', 'gl', 'gh', 'births', 'deaths'].forEach(k => { m[k] = (m[k] || 0) + (r[k] || 0); }); return m; }, {}); console.log(`the garden: ${s.gb} births and ${s.gd} deaths, ${f(s.gl / Math.max(1, 160 * 8 * (R.year - 1) / 8), 1)} people on average, hungry ${f(s.gh / Math.max(1, s.gl) * 24, 2)} hours a day; in all ${s.births} births, ${s.deaths} deaths, ${R.rows.length ? R.rows[R.rows.length - 1].things : 0} things`); }
  if (o.tale) R.tale.forEach(q => console.log('  ' + q.join(', ')));
}
