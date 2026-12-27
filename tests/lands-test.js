/* Whose land is whose: js/49-lands.js. Every town owns the place it stands on, a land grows slowly and with its people, a country is one land, nothing is claimed twice, and all of it comes out
   the same after loading and at every speed of time.   node tests/lands-test.js [from=save.txt] [seed=5] [map=1]      without a saved world: one with six towns that nobody has lived in */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 5 }; process.argv.slice(2).forEach(a => { const i = a.indexOf('='), k = a.slice(0, i); o[k] = k === 'from' ? a.slice(i + 1) : +a.slice(i + 1); });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const P = G.P, L = G.lands, C = G.C, bad = [], must = (ok, what) => { if (!ok) bad.push(what); }, open = t => { const q = JSON.parse(t); G.unpack(typeof q === 'string' ? q : t); }, ms = fn => { const a = performance.now(); fn(); return performance.now() - a; };

/* ---- a world with several towns ---- */
function people(t, n) { for (let i = 0; i < n; i++) { const p = G.newPerson({ name: 'P' + G.S.next, sex: i & 1 ? 'f' : 'm', age: 24, x: t.camp.x, y: t.camp.y }); p.town = t.id; } }
function made() {
  G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); const S = G.S; S.tick = C.DAY * 560; S.cal = [[0, 0, C.LEAP]];          // seventy years later
  [[2, -4], [-3, -4], [-1, 5], [4, 4], [-6, 1]].forEach(([cx, cy], i) => {
    const at = P.wrap(cx * P.CW + 72), px = Math.floor(at / P.CW); let l, x, y, k = 0, s = null;
    for (; k < 40 && !s; k++) { l = P.piece((px + (k >> 3)) % P.NX, cy); x = 20 + (k * 37) % 100; y = 14 + (k * 23) % 50; if ([0, 1, 2].indexOf(l.t[y * l.w + x]) >= 0) s = { x, y }; } if (!s) return;
    const map = { w: l.w, h: l.h, t: l.t.slice(), seen: new Uint8Array(l.w * l.h), wear: new Uint8Array(l.w * l.h), camp: s, garden: { x: s.x, y: s.y, rx: 7, ry: 5 }, bridgeSpot: null, gates: [], fords: [], due: [], cx: l.cx, cy };
    const t = G.newTown(['Mossgate', 'Farlight', 'Reedwater', 'Goldmead', 'Clayhill'][i], s, {}, []); Object.assign(t, { cx: l.cx, cy, map, animals: [], nodes: [], founded: C.DAY * 60 * i }); people(t, 6 + i * 4);
  });
  people(S.towns[0], 18); if (!S.realms) S.realms = []; if (!S.blocs) S.blocs = []; const [a, b, c] = S.towns; S.realms.push({ id: G.id(), name: 'the Land of Garden and Moss', seat: a.id, towns: [a.id, b.id, c.id], since: C.DAY * 300, how: 'treaty', color: 1, was: [], story: [] }); [a, b, c].forEach(t => { t.realm = S.realms[0].id; });
  G.enterTown(a); G.emit('loaded');
}
if (o.from) open(fs.readFileSync(o.from, 'utf8')); else made();
const S0 = () => G.S, town = id => G.byId(G.S.towns, id), flat = q => q.grids().map(g => [g.x0, g.y0, g.w, g.h, Buffer.from(g.own).toString('base64'), Buffer.from(g.two).toString('base64')].join()).join('|');
/* Days go by without anybody living them. */
function days(n, flow) { const S = G.S; for (let i = 0; i < n; i++) { S.flow = flow; S.tick += C.DAY; G.turnPage(); L.daily(); } }
const calNow = () => Math.floor(G.calDay(Math.floor(G.S.tick / C.DAY)) + 1e-6);

/* ---- how long it takes ---- */
const first = ms(() => L.now()); let q = L.now(), worst = 0, slices = 0; G.emit('loaded'); { let m = null; while (!m) { worst = Math.max(worst, ms(() => { m = L.work(4, 0); })); if (++slices > 5000) break; } }
const again = ms(() => { days(1, 1); L.now(); }); q = L.now();
console.log(`${q.towns.length} towns, ${q.lands.length} lands. All of it at once ${first.toFixed(0)} ms, or ${slices} slices of 4 ms, the longest ${worst.toFixed(1)}; a day later ${again.toFixed(1)} ms`);

/* ---- every town owns the place it stands on, and every place has one owner ---- */
const n = {}; G.S.people.forEach(p => { if (!p.guest) n[p.town] = (n[p.town] || 0) + 1; });
G.S.towns.forEach(t => { const r = L.at((t.cx || 0) * P.CW + t.camp.x + 0.5, (t.cy || 0) * P.CH + t.camp.y + 0.5); must(!n[t.id] || (r && r.town === t && r.sure > 0), t.name + ' does not own the place it stands on'); must(!r || r.land.towns.some(i => q.towns[i].t === r.town), t.name + ' lies in somebody else\u2019s land'); });
const list = q.list(), keys = new Set(list.map(l => l.land.key)), all = []; list.forEach(l => l.towns.forEach(t => { must(all.indexOf(t) < 0, t.name + ' is in two lands'); all.push(t); }));
must(keys.size === list.length, 'a land is in the list twice'); must(all.length === q.towns.length, 'a town is missing in the list'); let owned = 0; q.grids().forEach(g => g.own.forEach((v, i) => { if (v && !g.sea[i]) owned++; must(v <= q.towns.length, 'a place of nobody we know'); must(!v || g.two[i] !== v, 'somebody argues with himself'); }));
must(owned === list.reduce((s, l) => s + l.size, 0), 'the lands together are not what is claimed');
list.forEach(l => console.log(`  ${l.land.name}${l.land.realm ? '' : ' (alone)'}: ${l.towns.length} towns, ${l.people} people, ${l.size} squares, ${G.REALM_INK[l.land.color].join('')}`));

/* ---- a country is one land with one color ---- */
(G.S.realms || []).filter(r => r.ended === undefined).forEach(r => { const mine = q.lands.filter(l => l.realm === r); must(mine.length === 1 && mine[0].color === r.color && mine[0].towns.length === r.towns.length, r.name + ' is not one land'); });
must(new Set(G.S.towns.map(t => t.hue)).size === Math.min(10, G.S.towns.length), 'two towns have the same color of their own');

/* ---- the same after loading ---- */
const was = flat(L.now()), text = G.pack(), hues = G.S.towns.map(t => t.hue).join(); open(text); const kept = G.pack(); must(flat(L.now()) === was, 'not the same after loading'); must(G.S.towns.map(t => t.hue).join() === hues, 'a town has another color after loading'); L.map.list(); L.at(300, 200); must(G.pack() === kept, 'looking at it has changed the world');

/* ---- the same at every speed: twelve years day by day, or in leaps, up to the same day ---- */
const end = calNow() + 12 * C.YEAR; days(12 * C.YEAR, 1); const slow = JSON.stringify(G.S.towns.map(t => t.claim)), slowMap = flat(L.now()); must(calNow() === end, 'lost count of the days');
open(text); let leaps = 0; while (calNow() + C.LEAP + 1 < end) { days(1, C.LEAP); leaps++; } while (calNow() < end) days(1, 1);
must(JSON.stringify(G.S.towns.map(t => t.claim)) === slow, 'not the same at every speed'); must(flat(L.now()) === slowMap, 'the map is not the same at every speed'); console.log(`  twelve years in ${12 * C.YEAR} days or in ${leaps} leaps: ${JSON.stringify(G.S.towns.map(t => t.claim)) === slow ? 'the same' : 'NOT the same'}`);

/* ---- it grows with people, and never from one day to the next ---- */
open(text); const id = G.S.towns.slice().sort((a, b) => (n[a.id] || 0) - (n[b.id] || 0)).filter(t => n[t.id])[0].id, sizeOf = () => { const m = L.now(); m.list(); return m.size[m.of[id].i]; };
days(300, C.LEAP / 4); const same = L.reach(town(id)), small = sizeOf(); open(text); people(town(id), 40); let last = L.reach(town(id)), a0 = sizeOf(), most = 0, jump = 0;
for (let i = 0; i < 300; i++) { const at = calNow(); days(1, C.LEAP / 4); const r = L.reach(town(id)), a = sizeOf(), d = calNow() - at; most = Math.max(most, Math.abs(r - last) / d); jump = Math.max(jump, Math.abs(a - a0) / d / Math.sqrt(a0 + 10)); last = r; a0 = a; }
must(last > same * 1.4 && a0 > small, town(id).name + ' does not grow with its people: ' + same.toFixed(0) + ' to ' + last.toFixed(0)); must(most < 0.12 && jump < 0.5, 'the land jumps: ' + most.toFixed(3) + ' tiles, ' + jump.toFixed(2));
console.log(`  ${town(id).name}: forty more people, and in ${Math.round(300 * C.LEAP / 4 / C.YEAR)} years it reaches ${last.toFixed(0)} tiles instead of ${same.toFixed(0)}, ${a0} squares instead of ${small}. Never more than ${most.toFixed(3)} tiles in a day`);
G.S.people = G.S.people.filter(p => p.town !== id || p.id % 5 === 0); G.folkChanged(); last = L.reach(town(id)); days(1, 1); must(Math.abs(L.reach(town(id)) - last) < 0.2, 'half the town left, and the border jumped'); days(40, C.LEAP); must(L.reach(town(id)) < last * 0.9, 'nobody is left, and it still claims all of it');

/* ---- a town that leaves takes its land along; at war both sides claim the border ---- */
open(text); const r = (G.S.realms || []).filter(r => r.ended === undefined && r.towns.length > 1)[0];
if (r) {
  const go = town(r.towns.filter(i => i !== r.seat)[0]); q = L.now(); const own1 = q.list().filter(l => l.land.realm === r)[0].size, his = q.size[q.of[go.id].i], cells = q.grids().map(g => Buffer.from(g.own).toString('base64')).join();
  r.towns.splice(r.towns.indexOf(go.id), 1); go.realm = null; q = L.now(); const l = q.list(), left = l.filter(x => x.land.realm === r)[0], alone = l.filter(x => x.land.key === 'town' + go.id)[0];
  must(alone && alone.size === his && left && left.size === own1 - his && alone.land.quiet && alone.land.color === go.hue, go.name + ' left without its land'); must(q.grids().map(g => Buffer.from(g.own).toString('base64')).join() === cells, 'somebody else\u2019s border moved when ' + go.name + ' left');
  console.log(`  ${go.name} leaves ${r.name} and takes ${his} of ${own1} squares along`);
  const foe = town(r.seat), k = Math.min(foe.id, go.id) + '|' + Math.max(foe.id, go.id), tie = G.S.ties[k] || (G.S.ties[k] = { a: Math.min(foe.id, go.id), b: Math.max(foe.id, go.id), warmth: 20, pacts: [] }); tie.war = { id: 1, name: 'x', by: go.id, since: G.S.tick - C.DAY * 400, fights: [] };
  q = L.now(); must(q.war(q.of[foe.id].land, q.of[go.id].land) && q.war(q.of[go.id].land, q.of[foe.id].land), 'a war without a red border'); let both = 0; q.grids().forEach(g => g.two.forEach(v => { if (v) both++; })); console.log(`  at war: both sides claim ${both} squares`);
}
/* ---- a lost war costs land, a won one brings some, and a road helps both ---- */
{
  const after = change => { open(text); const [a, b] = G.S.towns.filter(t => n[t.id]); change(a, b); days(30, C.LEAP); return [L.reach(a), L.reach(b)]; }, plain = after(() => {}), war = after((a, b) => { (G.S.wars = G.S.wars || []).push({ id: 1, name: 'x', a: a.id, b: b.id, by: a.id, since: G.S.tick - 9999, until: G.S.tick, fights: 2, lost: {}, won: a.id }); });
  const road = after((a, b) => { const k = Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id); G.S.ties[k] = { a: Math.min(a.id, b.id), b: Math.max(a.id, b.id), warmth: 60, pacts: (G.S.ties[k] ? G.S.ties[k].pacts : []).filter(p => p.id !== 'road').concat({ id: 'road', tick: G.S.tick }), paved: G.S.tick }; });
  must(war[0] > plain[0] && war[1] < plain[1], 'the war has not moved the border'); must(road[0] > plain[0] * 0.99 && road[1] > plain[1] * 0.99, 'a road has made a land smaller'); console.log(`  four years after a war: the one who won reaches ${war[0].toFixed(0)} tiles instead of ${plain[0].toFixed(0)}, the other one ${war[1].toFixed(0)} instead of ${plain[1].toFixed(0)}`);
}
if (o.map) { open(text); q = L.now(); q.grids().forEach(g => { for (let y = 0; y < g.h; y += 3) { let l = ''; for (let x = 0; x < g.w; x += 2) { const i = y * g.w + x; l += g.sea[i] ? '~' : g.own[i] ? 'ABCDEFGHIJ'[g.own[i] - 1] : '.'; } console.log(l); } }); }
console.log(bad.length ? 'NOT RIGHT: ' + [...new Set(bad)].slice(0, 12).join('\n  ') : 'All right.'); process.exit(bad.length ? 1 : 0);
