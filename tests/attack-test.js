/* One attack on a town, watched tick by tick with days lived one after the other: from the morning on which the weapons are taken down to the evening on which they all hang there again.
   node tests/attack-test.js [world=path/y91a.txt] [from="The Garden"] [to=Windhollow] [rng=0] [saves=1] [rush=1] [show=1]
   Nobody may move more than a step or two at a time, appear or vanish anywhere but at the edge of the land, or have a weapon that was not taken out of a store; no weapon may get lost; both towns always have the
   people who live there; every moment of it can be saved and opened again (saves=1); and if years begin to fly in the middle of it, everybody is still where they belong afterward (rush=1). */
'use strict';
const path = require('path'), fs = require('fs'), J = path.join(__dirname, '../js'), o = { world: path.join(__dirname, 'worlds/y91a.txt'), from: 'The Garden', to: 'Windhollow', rng: 0, saves: 0, rush: 0, show: 0, days: 14 };
process.argv.slice(2).forEach(a => { const i = a.indexOf('='), k = a.slice(0, i), v = a.slice(i + 1); o[k] = /^(world|from|to)$/.test(k) ? v : +v; });
for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
const C = G.C, bad = new Map(), fail = (k, s) => { if (!bad.has(k)) bad.set(k, []); bad.get(k).push(`${G.stamp()} ${G.date().t}: ${s}`); };
const ARMS = ['musket', 'sword', 'bow', 'stone_spear', 'wooden_spear', 'shield', 'helmet'], text = fs.readFileSync(o.world, 'utf8'), open = x => { const q = JSON.parse(x); G.unpack(typeof q === 'string' ? q : x); };
const town = n => G.S.towns.find(t => t.name === n), band = () => G.S.trips.find(t => t.why === 'war' && t.word && !t.word.side && t.word.k === 'war');
const near = (p, b, n) => Math.max(Math.abs(G.dx(p.x, b.x + (b.w || 1) / 2)), Math.abs(p.y - b.y - 0.5)) <= n;
/* All weapons there are: in every store, in every hand, on every cart. */
function weapons() {
  const n = {}, add = (id, k) => { if (ARMS.indexOf(id) >= 0) n[id] = (n[id] || 0) + k; };
  G.S.towns.forEach(t => { for (const k in t.stock) add(k, t.stock[k]); (t.projects || []).forEach(q => { for (const k in q.have) add(k, q.have[k]); }); });
  G.S.people.forEach(p => { if (p.gear) for (const s in p.gear) if (s !== 'of') add(p.gear[s], 1); for (const k in p.own || {}) add(k, p.own[k]); if (p.carry && p.carry.id) add(p.carry.id, p.carry.n); });
  G.S.trips.forEach(t => { for (const k in t.cargo) add(k, t.cargo[k]); for (const k in t.load || {}) { const p = G.byId(G.S.people, +k); if (!p || p.at || !p.carry || p.carry.id !== t.load[k].id) add(t.load[k].id, t.load[k].n); } }); return n;
}
/* The same, one line for every place where some lie. */
function places() {
  const l = []; G.S.towns.forEach(t => { ARMS.forEach(k => { if (t.stock[k]) l.push(`${t.name} ${k} ${t.stock[k]}`); }); (t.projects || []).forEach(q => ARMS.forEach(k => { if ((q.have || {})[k]) l.push(`for ${q.what} in ${t.name}: ${k}`); })); });
  G.S.people.forEach(p => { for (const q in p.gear || {}) if (ARMS.indexOf(p.gear[q]) >= 0) l.push(`${p.name} ${q} ${p.gear[q]}`); for (const k in p.own || {}) if (ARMS.indexOf(k) >= 0) l.push(`${p.name} owns ${p.own[k]} ${k}`); }); G.S.trips.forEach(t => { for (const k in t.cargo) if (ARMS.indexOf(k) >= 0) l.push(`cargo ${t.why} ${t.cargo[k]} ${k}`); }); return l;
}
const same = (a, b) => ARMS.filter(k => (a[k] || 0) !== (b[k] || 0)).map(k => `${k} ${a[k] || 0} > ${b[k] || 0}`);
function war(from, to) {
  const S = G.S, a = town(from), b = town(to), tie = G.tie(a, b), l = S.people.filter(p => p.town === a.id && !p.at && !p.guest && G.age(p) >= 18), by = l[0]; S.league = null; G.noMarch = () => false;
  const r = G.callWar(a, b, tie, { id: -5, by: by.id, byName: by.name, with: l.map(p => p.id), since: S.tick - 4800 }, true); if (r !== 'war') { console.log(`${from} cannot march on ${to} in this world.`); process.exit(2); }
}
G.newWorld({ seed: 1 }); open(text); G.S.flow = 1; if (o.rng) G.S.rng ^= o.rng * 7919; war(o.from, o.to);
let made = 0; const addStock = G.addStock, seen = [], kept = {}; const hung = new Set(); G.on('gear', e => { if (e.what === 'put' && ARMS.indexOf(e.id) >= 0) hung.add(e.p.id); });          // whoever has a bow again because they are out hunting has hung the other one back before
G.on('war', e => seen.push(e.what + (e.won !== undefined ? ':' + e.won : '')));
let worst = 0, slowest = 0, ticks = 0, phase = '', phases = [], on = false, home = 0, arms = weapons(), crafts = 0, walkers = new Set(), saves = 0, armedAt = 0, t0 = Date.now(), lay = places();
const state = t => !t ? 'none' : t.st + (t.wait ? ' waiting' : '') + (t.tail ? ' tail' : '') + (t.off ? ' off' : '') + (t.inn ? ' inn' : '') + (t.fight ? ' ' + (t.fight.step ? t.fight.step + (t.fight.seen ? ' seen' : '') : t.fight.over ? 'over' : 'blows') : '');
let begun = 0;                                    /* the days count from the morning on which they set out, and the weapons from the moment before */
while (ticks < begun + o.days * C.DAY || (!on && ticks < 40 * C.DAY)) {
  if (!on) { arms = weapons(); lay = places(); }
  const S = G.S, was = new Map(S.people.map(p => [p.id, { x: p.x, y: p.y, town: p.town, at: p.at, in: p.in, armed: p.armed ? p.armed.w : null, hand: p.gear && p.gear.hand, home: G.homeTown(p).id, act: p.act && p.act.type, p }])), worn = JSON.stringify(S.worn || {}), stock = {}; S.towns.forEach(t => { stock[t.id] = Object.assign({}, t.stock); });
  const t1 = process.hrtime.bigint(); G.tick(); const ms = Number(process.hrtime.bigint() - t1) / 1e6; ticks++;
  const t = band(), st = state(t); if (t) { if (!on) begun = ticks; on = true; slowest = Math.max(slowest, ms); }
  if (st !== phase) { phase = st; phases.push(`${G.date().t} ${st}`); if (o.show) console.log(G.stamp(), G.date().t, st); if (on && t && (o.saves || o.rush)) { const x = G.pack(); if (!kept[st]) kept[st] = x; if (o.saves) { G.unpack(x); if (G.pack() !== x) fail('save', 'changes when opened: ' + st); saves++; } } }
  if (on) {
    const A = town(o.from), B = town(o.to);
    G.S.people.forEach(p => {
      const q = was.get(p.id), T = p.guest && G.trip(p.guest); if (!q) return;
      if (q.home !== G.homeTown(p).id && !G.S.log.slice(-6).some(e => (e.who || []).indexOf(p.id) >= 0)) fail('home', `${p.name} belongs to ${G.homeTown(p).name} all of a sudden`);
      if ((p.town === A.id || p.town === B.id || q.town === B.id) && !p.at && !q.at && p.town === q.town && !q.in && !p.in && t) { const d = Math.hypot(G.dx(q.x, p.x), p.y - q.y); if (d > 2.7 && !G.under(p.x, p.y, G.town(p.town)) && !(p.act && /dig|mine/.test(p.act.type))) fail('jump', `${p.name} ${d.toFixed(1)} tiles, ${q.act} > ${p.act && p.act.type}`); else worst = Math.max(worst, d); }
      const trip = G.S.trips.find(x => x.why === 'war' && x.crew.indexOf(p.id) >= 0);
      if (trip && !q.at && p.at === trip.id) { const e = trip.exit; walkers.add(p.id); if (!near(q, e, 6)) fail('vanish', `${p.name} at ${q.x.toFixed(0)},${q.y.toFixed(0)}, and the edge is at ${e.x},${e.y}`); }
      if (trip && q.at === trip.id && !p.at) { const m = G.town(p.town).map; if (!near(p, trip.exit, 2)) fail('appear', `${p.name} in the middle of nowhere`); if (!trip.climb && !(G._.passHere && (G.enterTown(G.town(p.town)), [-2, -1, 0, 1, 2].some(i => [-2, -1, 0, 1, 2].some(j => G._.passHere(Math.floor(p.x) + i, Math.floor(p.y) + j))))) && p.x > 6 && p.y > 6 && p.x < m.w - 6 && p.y < m.h - 6) fail('appear', `${p.name} at ${p.x.toFixed(0)},${p.y.toFixed(0)}, far from the edge`); if (p.town !== trip.home && !p.guest) fail('guest', `${p.name} counts as one of ${G.town(p.town).name}`); }
      if (p.armed && !q.armed && !(trip && trip.word.k === 'guard')) { armedAt++; const T2 = G.homeTown(p), w = p.armed.w, piles = G.S.builds.filter(b => b.town === p.town && b.k === 'stock'); if (w !== 'stick' && q.hand !== w && !(piles.some(b => near(p, b, 3)) && (stock[T2.id][w] || 0) - (T2.stock[w] || 0) === 1)) { const n = G.S.people.filter(x => x.armed && x.armed.w === w && !(was.get(x.id) || {}).armed).length; if (!piles.some(b => near(p, b, 3)) || (stock[T2.id][w] || 0) - (T2.stock[w] || 0) < 1) fail('arms', `${p.name} has ${w} out of nowhere at ${p.x.toFixed(0)},${p.y.toFixed(0)} (${n})`); } }
    });
    const now = weapons(), diff = same(arms, now), own = diff.length && lay.filter(x => places().indexOf(x) < 0).every(x => / owns /.test(x));          // what is somebody's own wears out at home, war or no war
    if (diff.length && !own && !G.S.people.some(p => (was.get(p.id) || {}).act === 'make' && (!p.act || p.act.type !== 'make' || p.act.n < 2)) && worn === JSON.stringify(G.S.worn || {})) fail('weapons', diff.join(', ') + ' in state ' + st + ', gone: ' + lay.filter(x => places().indexOf(x) < 0).join(', ') + ', new: ' + places().filter(x => lay.indexOf(x) < 0).join(', ') + ', ' + G.S.log.slice(-2).map(e => e.text.slice(0, 90)).join(' / ')); arms = now; lay = places();
    G.S.towns.forEach(x => { G.enterTown(x); if (G.ownFolk().some(p => G.homeTown(p) !== x)) fail('count', 'somebody else is counted in ' + x.name); }); G.enterTown(G.town(G.focus));
    if (G.S.towns.reduce((n, x) => n + G.peopleOf(x).length, 0) !== G.S.people.length) fail('count', 'the towns together do not have as many people as the world');
    if (!t) { if (++home === 200) break; }
  }
}
const S = G.S, left = S.people.filter(p => p.armed); if (left.length && !S.trips.some(t => t.why === 'war')) fail('after', left.map(p => p.name).join(', ') + ' still armed'); if (!home) fail('after', 'they are not home yet, but ' + phase);
S.people.forEach(p => { if (walkers.has(p.id) && !hung.has(p.id) && !S.trips.some(t => t.why === 'war' && t.crew.indexOf(p.id) >= 0) && p.gear && ARMS.indexOf(p.gear.hand) >= 0 && !(p.gear.of && p.gear.of.hand)) fail('after', p.name + ' still has ' + p.gear.hand); if ((p.guest || p.at || p.leaving) && !G.trip(p.guest || p.at || p.leaving)) fail('after', p.name + ' waits for a journey that is over'); });
console.log(`${path.basename(o.world)} ${o.from} > ${o.to}, rng ${o.rng}: ${ticks} ticks in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${seen.join(' ')}; ${walkers.size} people went, ${armedAt} weapons taken, longest step ${worst.toFixed(2)} tiles, slowest tick ${slowest.toFixed(0)} ms, ${saves} saves`);
console.log('  ' + phases.join(' | '));
/* And now the same moments once more, but from there on years fly by. */
if (o.rush) Object.keys(kept).forEach(k => {
  open(kept[k]); const T = G.S, before = weapons(), n = T.people.length; T.flow = C.LEAP; T.noWar = false; let i = 0; made = 0; for (; i < 7 * C.DAY && G.S.trips.some(t => t.why === 'war'); i++) G.tick(); for (let j = 0; j < 260; j++) G.tick();
  const w = G.S.people.filter(p => p.armed && !G.S.trips.some(t => t.why === 'war')).map(p => p.name), g = G.S.people.filter(p => (p.guest || p.at || p.leaving) && !G.trip(p.guest || p.at || p.leaving)).map(p => p.name), d = same(before, weapons());
  if (w.length) fail('rush', `from "${k}": ${w.join(', ')} still armed`); if (g.length) fail('rush', `from "${k}": ${g.join(', ')} nowhere`); if (G.S.trips.some(t => t.why === 'war' && t.word.k !== 'guard' && (t.inn || (t.tail && t.tail.length)))) fail('rush', `from "${k}": still on the way in`);
  console.log(`  years fly by from "${k}": home after ${(i / C.DAY).toFixed(1)} days, ${G.S.people.length - n} people more, weapons ${d.join(', ') || 'as before'}`);
});
bad.forEach((l, k) => console.log('  ' + k + ' ' + l.length + ' times: ' + l.slice(0, 5).join(' || '))); console.log(bad.size ? 'NOT RIGHT.' : 'All good.'); process.exitCode = bad.size ? 1 : 0;
