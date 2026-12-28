/* Ways under the ground (design/GROUND.md, part 5): two mines that grow together, the way under a wall in a war, a way out, and neighbors who meet.
   node tests/under-test.js from=save-with-several-towns.txt [part=mines|war|out|meet] [tries=8] [cpu=50]. Without from: only the two mines, in a new world. */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { part: '', tries: 8, cpu: 50 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' || k === 'part' || k === 'save' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const c0 = process.cpuUsage(), used = () => { const c = process.cpuUsage(c0); return (c.user + c.system) / 1e6; }, bad = new Set(), seen = {}, say = []; let saves = 0;
const check = s => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object/.test(s)) bad.add(s.slice(0, 220)); };
G.on('log', e => { check(e.text); if (o.show && /dig|war/.test(e.kind)) say.push(G.stamp(e.t) + ' ' + e.text); }); G.on('thought', e => check(e.text)); G.on('under', e => { seen[e.what] = (seen[e.what] || 0) + 1; });
const fresh = () => { const a = G.pack(); G.unpack(a); const b = G.pack(); saves++; if (a !== b) { const x = JSON.parse(a), y = JSON.parse(b), k = Object.keys(x).filter(q => JSON.stringify(x[q]) !== JSON.stringify(y[q]))[0], d = (u, v, w) => { if (u && v && typeof u === 'object') { for (const q of Object.keys(Object.assign({}, u, v))) if (JSON.stringify(u[q]) !== JSON.stringify(v[q])) return d(u[q] === undefined ? 'nothing' : u[q], v[q] === undefined ? 'nothing' : v[q], w + '.' + q); } return w + ': ' + JSON.stringify(u).slice(0, 60) + ' became ' + JSON.stringify(v).slice(0, 60); }; bad.add('a save is not the same when it is opened again: ' + d(x[k], y[k], k)); } };
/* nobody may be anywhere they cannot get out of */
function sound() {
  const S = G.S; S.people.forEach(p => { const m = p.in && G.mineAt(p.in); if (m && !(p.act && p.act.dig && m.inside.some(e => e.id === p.id))) bad.add(p.name + ' is in ' + m.name + ' for no reason'); if (!Number.isFinite(p.x + p.y)) bad.add(p.name + ' is nowhere'); const t = p.at || p.guest || p.leaving; if (t && !G.trip(t)) bad.add(p.name + ' waits for a journey that is over'); });
  S.galleries.forEach(g => { if (!(g.done >= 0 && g.done <= 1 && g.len >= 3) || (g.open && g.done < 1)) bad.add('a gallery is not well: ' + JSON.stringify(g).slice(0, 150)); g.story.forEach(s => check(s.text)); }); S.mines.forEach(m => check(G.mineWords(m)));
}
function until(test, days, step) { const end = G.S.tick + days * 480; while (G.S.tick < end && !test() && used() < o.cpu) { G.tick(); if (G.S.tick % 60 === 0) sound(); if (step && G.S.tick % step === 0) fresh(); if (o.at === G.S.tick) fs.writeFileSync(o.save, G.pack()); } return test(); }
const open = f => G.unpack(fs.readFileSync(f, 'utf8').replace(/^"[\s\S]*"$/, m => JSON.parse(m)));

/* ---- two mines of one town ---- */
if (!o.part || o.part === 'mines') {
  G.newWorld({ seed: 4 * 7919, her: 'Wren', him: 'Ash' }); let S = G.S, t = S.towns[0]; S.flow = G.C.LEAP; for (let i = 0; i < 9; i++) G.newPerson({ sex: i % 2 ? 'm' : 'f', age: 22 + i, x: t.camp.x + i % 3, y: t.camp.y + 2, from: 'traveler' }).lessons = 0;
  G.folkChanged(); G.enterTown(t); 'rock_knife hand_axe cord basket campfire fire_drill stone_axe stone_pick kiln crucible smelter copper mine quarry bronze bronze_tools iron iron_tools'.split(' ').forEach(k => { G.S.known[k] = { tick: 1, by: S.people[0].id, byName: 'Wren', n: 1 }; }); Object.assign(G.S.stock, { stone_pick: 3, bronze_tools: 2, basket: 3, stick: 60, log: 40, cord: 20, fruit: 60 }); G.knowledgeChanged();
  G.reveal(t.camp.x, t.camp.y, 46); const at = [], v = S.nodes.filter(n => G.NODE[n.k].vein).sort((a, b) => G.dist(a.x, a.y, t.camp.x, t.camp.y) - G.dist(b.x, b.y, t.camp.x, t.camp.y));
  for (const n of v) { if (at.length > 1) break; const q = G.freeSpot(3, 2, { on: 'land', near: { x: at.length ? at[0].x + 33 : n.x - 1, y: at.length ? at[0].y : n.y - 2 }, id: 'mine' }); if (q && (!at.length || G.dist(q.x, q.y, at[0].x, at[0].y) > 14)) { at.push(q); S.builds.push({ id: G.id(), k: 'mine', x: q.x, y: q.y, w: 3, h: 2, tick: S.tick, by: S.people[0].id, v: 0.5, state: 0, town: t.id }); G.buildsChanged(); } }
  G.diggingDaily(t); assert(S.mines.length === 2, 'no two mines to begin with'); const [m, n] = S.mines, right = n.x > m.x; for (let x = 14; right ? x < 27 : x > 0; x += right ? 1 : -1) { G.digCell(m, x, 3); G.digCell(n, 27 - x, 3); } for (let y = 0; y < 4; y++) { G.digCell(m, 14, y); G.digCell(n, 14, y); }
  G.enterTown(t); let g = G._.growTogether(t); assert(g && !g.open && g.a === m.id && g.b === n.id || g && g.b === m.id, 'they do not find each other'); const steps = g.len, a0 = m.name + ', ' + n.name; m.water = 6; const id = g.id;
  G.S.nextIdea = G.S.towns[0].nextIdea = 1e12; const ok = until(() => { g = G._.galleryOf(id); G.S.stock.fruit = 60; return g && g.open; }, 90, 191); assert(ok, 'they did not get through: ' + JSON.stringify(g)); assert(g.knock && g.wood >= 1, 'nobody knocked, or it cost nothing'); const [x, y] = G.S.mines; assert((x.water === null) !== (y.water === null) || x.water === null, 'the water did not run anywhere');
  /* somebody goes in on one side and comes out on the other */
  S = G.S; t = S.towns[0]; let over = 0; const item = ['copper_ore', 'iron_ore', 'coal', 'tin_ore', 'gold', 'flint'].filter(k => !(G.reach(x).have[k] > 0) !== !(G.reach(y).have[k] > 0))[0];
  if (item) { const from = G.reach(x).have[item] > 0 ? y : x, to = from === x ? y : x, p = S.people.filter(q => G.age(q) > 18)[0], q0 = to.inside.length; G.enterTown(t); G.release(p); G.minesOf(t).forEach(q => { q.air = 0; q.owed = {}; q.due = null; }); S.tick += 480 - S.tick % 480 + 60; G.diggingDaily(t); const node = G.mineNode(from); assert(node.have[item] >= 1, 'the entrance does not know what is over there');
    p.x = p.px = from.x + 0.5; p.y = p.py = from.y + 0.5; p.carry = null; p.need.food = p.need.water = p.need.rest = 100; p.act = { type: 'gather', label: 'x', steps: [['pick', node.id, item, 2, 'stone_pick']], i: 0, n: 0, node: node.id, skill: 'gather' }; until(() => { if (to.inside.some(e => e.id === p.id)) over = 1; return !p.in && over && p.carry; }, 1.6); assert(over && p.carry && p.carry.id === item && G.dist(p.x, p.y, to.x + 0.5, to.y + 0.5) < 9, 'nobody came out on the other side'); }
  if (o.save) fs.writeFileSync(o.save, G.pack());
  console.log(`Two mines: ${a0}, ${steps} steps apart, through after ${((g.open - g.since) / 480).toFixed(0)} lived days with ${g.wood} logs. ${item ? 'In at one, out at the other with ' + item + '. ' : ''}${G.mineWords(x)}`);
}

/* ---- a war against a town with a wall ---- */
function enemies() {                                                        // two towns at war, the second behind a wall, and a band on its way
  open(o.from); const S = G.S; S.flow = G.C.LEAP; let best = null; const able = t => S.people.filter(p => p.town === t.id && !p.at && !p.guest && G.age(p) >= 18 && G.age(p) < 52 && !p.preg && !p.sick && p.from !== 'garden'), big = t => able(t).length;
  for (const a of S.towns) for (const b of S.towns) { if (a === b || big(a) < 6 || big(b) < 5) continue; const r = G.roadTo(a, b); if (r && (!best || r.len < best.r.len)) best = { a, b, r }; } if (!best) throw new Error('this world has no two towns of some size'); const { a, b } = best, tie = G.tie(a, b);
  Object.keys(S.ties).forEach(k => { S.ties[k].war = null; }); S.trips.filter(t => t.why === 'war').forEach(t => { t.until = 0; }); tie.row = { id: 'ore', text: 'x', heat: 80, deep: 0.5, since: S.tick, n: { a: a.name, b: b.name, ore: 'iron' } }; tie.war = { id: G.id(), name: 'the Iron War', base: 'Iron War', by: a.id, since: S.tick, next: S.tick, turn: a.id, fights: [], tired: { [a.id]: 0, [b.id]: 0 }, lost: { [a.id]: 0, [b.id]: 0 }, hurt: { [a.id]: 0, [b.id]: 0 }, sent: S.tick, sly: true }; tie.closed = true;
  ['stone_pick', 'cord', 'hand_axe'].forEach(k => { if (a.known && !a.known[k]) a.known[k] = { tick: 1, by: 0, byName: 'x', n: 1 }; }); G.enterTown(b); for (let i = 0; i < 4; i++) { const s = G.freeSpot(4, 1, { on: 'edge', id: 'palisade' }) || G.freeSpot(4, 1, { on: 'land', id: 'palisade' }); if (s) S.builds.push({ id: G.id(), k: 'palisade', x: s.x, y: s.y, w: s.w || 4, h: s.h || 1, tick: S.tick, by: 0, v: 0.5, state: 0, town: b.id }); G.buildsChanged(); }
  const crew = able(a).slice(0, 5); const t = G.sendBand(a, b, crew, { k: 'war', war: tie.war.id }); crew.forEach(p => { p.armed = { w: 'stick', s: 0, h: 0, p: 0.5 }; }); assert(t, 'no way there'); return { a, b, t, tie, people: S.people.length };
}
if (o.from && (!o.part || o.part === 'war')) {
  const how = {}, days = []; let n = 0, up = {}, dead = 0, i = 0;
  for (; i < o.tries && used() < o.cpu - 6; i++) {
    const w = enemies(), tid = w.t.id, war = w.tie.war.id; G.S.rng = (i * 7919 + 13) | 0; let g = null, res = '-', arrived = 0; const before = G.S.people.length, key = Math.min(w.a.id, w.b.id) + '|' + Math.max(w.a.id, w.b.id);
    if (o.save) G.on('under', e => { if (e.what === 'up' && !o.saved) { o.saved = 1; const n = G.S.tick + 22; o.at = n; } });
    until(() => { const t = G.trip(tid); g = G.S.galleries.filter(q => q.k === 'siege' && q.trip === tid)[0] || g; if (g && !arrived) arrived = G.S.tick; if (t && t.fight && t.fight.over) { res = (t.fight.below || 'over the wall') + ', ' + ({ a: 'got through', d: 'thrown back' }[t.fight.won] || 'nobody won'); return true; } return !t || (g && g.shut && t.st !== 'out' && !t.fight); }, 40, i < 3 ? 97 : 0);
    assert(g, 'they did not dig'); if (res === '-') res = g.how === 'dig' ? 'met below' : g.how === 'water' ? 'flooded' : g.how === 'sit' ? 'looked into a ring of faces' : 'fell in'; how[res] = (how[res] || 0) + 1; days.push((g.shut || G.S.tick) - g.since); n++;
    until(() => !G.trip(tid), 30, 0); if (G.trip(tid)) bad.add('the band never came home'); G.S.people.forEach(p => { if (p.armed && !G.S.trips.some(q => q.why === 'war')) bad.add(p.name + ' is still armed'); if (p.guest && !G.trip(p.guest)) bad.add(p.name + ' is a guest forever'); }); dead += G.S.gone.filter(q => /way under/.test(q.why)).length;
  }
  console.log(`A wall: ${n} times under it, ${(days.reduce((a, b) => a + b, 0) / 480 / n).toFixed(1)} lived days each. ${Object.entries(how).map(q => q[0] + ' ' + q[1]).join('; ')}. Dead in the tunnel: ${dead}.`);
}

/* ---- a way out ---- */
if (o.from && (!o.part || o.part === 'out') && used() < o.cpu - 5) {
  const w = enemies(), tid = w.t.id; w.tie.war.sly = 0; G.enterTown(w.b); let g = G._.digEscape(w.b); assert(g, 'no way out to be found'); const id = g.id; w.t.since = G.S.tick; g.done = 0.6; g.next = 0; G.S.trips.splice(G.S.trips.indexOf(w.t), 1); w.t.crew.forEach(q => { const p = G.byId(G.S.people, q); p.leaving = null; delete p.armed; });
  until(() => { g = G._.galleryOf(id); const b = G.town(w.b.id); b.stock.log = Math.max(6, b.stock.log || 0); return g.open; }, 40, 173); assert(g.open, 'the way out was never finished ' + JSON.stringify(g)); const kids = G.S.people.filter(p => p.town === w.b.id && (G.age(p) < 13 || G.age(p) >= 58)).length;
  const a = G.town(w.a.id), b = G.town(w.b.id), crew = G.S.people.filter(p => p.town === a.id && !p.at && !p.guest && G.age(p) >= 18 && G.age(p) < 52 && !p.preg && !p.sick && p.from !== 'garden').slice(0, 5), t = G.sendBand(a, b, crew, { k: 'war', war: G.tie(a, b).war ? G.tie(a, b).war.id : 0 }); crew.forEach(p => { p.armed = { w: 'stick', s: 0, h: 0, p: 0.5 }; }); let out = 0;
  until(() => { const q = G.trip(t.id); G.S.people.forEach(p => { if (p.town === b.id && p.act && p.act.steps.some(s => s[0] === 'under' && s[2] === 'out') && p.act.i > 2) p.gotOut = 1; }); return !q || q.fight && q.fight.over; }, 40, 0); out = G.S.people.filter(p => p.gotOut).length; G.S.people.forEach(p => { delete p.gotOut; }); until(() => false, 1.5, 0);
  assert(!G.S.people.some(p => p.act && p.act.steps.some(s => s[0] === 'under' && s[2] === 'out')), 'somebody is still down there'); console.log(`A way out: ${g.len} steps, ${g.wood} logs, ${g.who.length} know of it. Of ${kids} small and old ones ${out} went out by it, and all came home again.`);
}

/* ---- neighbors in the dark ---- */
if (o.from && (!o.part || o.part === 'meet') && used() < o.cpu - 3) {
  open(o.from); const S = G.S, [a, b] = S.towns, mk = (t, x) => { const q = { id: G.id(), k: 'mine', build: 0, town: t.id, cx: t.cx || 0, cy: t.cy || 0, x, y: 30, name: 'Test ' + x, by: 0, byName: 'x', since: 1, w: 28, h: 40, dug: '', depth: 0, gear: {}, water: null, inside: [], taken: {}, loose: {}, heap: 0, finds: [], story: [], fell: [], shut: null, rows: 12, hard: 4, next: 0, saw: {}, wood: 6, owed: {} }; for (let y = 0; y < 5; y++) G.digCell(q, 14, y); return q; };
  [70, 30].forEach(warm => { const tie = G.tie(a, b); tie.war = null; tie.row = null; tie.closed = false; tie.warmth = warm; const g = G._.meetUnder(mk(a, 40), mk(b, 60), { ax: 26, ay: 3, bx: 1, by: 3, len: 5 }); assert(g && (warm > 50 ? g.open : g.shut)); console.log(`Neighbors, ${warm > 50 ? 'friends' : 'no friends'}: ${g.story[0].text}`); });
}
sound(); say.forEach(s => console.log('  ' + s)); console.log(`${saves} saves on the way, seen ${JSON.stringify(seen)}, ${used().toFixed(0)} s. ${[...bad].join('\n') || 'All good.'}`); process.exitCode = bad.size ? 1 : 0;
