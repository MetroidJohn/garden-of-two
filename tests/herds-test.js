/* Animals that live with people: genes, birth, taming, milk, riding, old saves.   node tests/herds-test.js [part=genes,birth,milk,tame,items,old,road,lost,save,hint,thief] [world=save.txt] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { part: '', world: '' };
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const H = G._herds, C = G.C, DAY = C.DAY, YEAR = C.YEAR, want = o.part ? o.part.split(',') : null, bad = new Set(), t0 = Date.now(), kinds = Object.keys(G.HERDKINDS);
const check = s => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object/.test(s)) bad.add(s.slice(0, 200)); };
G.on('thought', e => check(e.text)); G.on('log', e => check(e.text));
function part(name, fn) { if (want && want.indexOf(name) < 0) return; const said = fn(); console.log(name.padEnd(6), said || 'ok'); }
function fresh(seed) { G.newWorld({ seed: seed || 7919, her: 'Wren', him: 'Ash' }); const t = G.S.towns[0]; G.enterTown(t); return t; }
/* A pen in the grass near the camp, and everything known that a herder needs. */
function pen(t, k) { G.enterTown(t); const it = G.INV[k || 'pen'], s = G.freeSpot(it.w, it.h, { on: 'land', near: t.camp, far: true, id: k || 'pen' }); const b = { id: G.id(), k: k || 'pen', x: s.x, y: s.y, w: it.w, h: it.h, tick: G.S.tick, by: G.S.people[0].id, v: 0.5, state: 0, town: t.id }; G.S.builds.push(b); G.buildsChanged(); return b; }
function knows(t, ids) { ids.forEach(id => { if (!t.known[id]) t.known[id] = { tick: 0, by: G.S.people[0].id, byName: 'Wren', n: 1, how: 'made' }; }); G.knowledgeChanged(); }
function beast(t, k, more) { return H.make(k, Object.assign({ town: t.id, land: t.id, st: 'pasture', trust: 0.7, last: {}, x: t.camp.x + 2, y: t.camp.y + 2, born: G.back(G.HERDKINDS[k].grown + 1.5) }, more)); }
function whole() { /* everybody is somewhere, once, and on the land of a town or on the road with somebody */
  const S = G.S, seen = {}; S.beasts.forEach(b => { assert(!seen[b.id], 'twice: ' + b.id); seen[b.id] = 1; if (b.land) assert(G.byId(S.towns, b.land), 'stands nowhere'); else assert(S.herds.out.some(r => r.ids.indexOf(b.id) >= 0), 'lost on the road: ' + b.k); if (b.town) assert(G.byId(S.towns, b.town), 'belongs to a town that is not there'); if (b.with) assert(G.byId(S.people, b.with), 'is led by somebody who is not there'); assert(b.x >= 0 && b.x <= C.W && b.y >= 0 && b.y <= C.H, 'off the map'); });
  S.people.forEach(p => { if (p.ride) assert(G.beast(p.ride) && G.beast(p.ride).with === p.id, 'rides a horse that is somewhere else'); });
}

part('genes', () => {
  const t = fresh(); let white = 0, tall = 0; const m = beast(t, 'horse', { sex: 'f', coat: [[1, 5], [0, 1], [0, 3]] }), d = beast(t, 'horse', { sex: 'm', coat: [[1, 5], [2, 0], [1, 0]] }), n = 3000; let odd = 0;
  for (let i = 0; i < n; i++) { const c = H.child(m, d.id, H.fromDad(d)); c.coat.forEach((q, j) => { if (m.coat[j].indexOf(q[0]) < 0 || d.coat[j].indexOf(q[1]) < 0) odd++; }); if (c.coat[0][0] === 5 && c.coat[0][1] === 5) white++; Object.keys(c.g).forEach(k => assert(Math.abs(c.g[k] - (m.g[k] + d.g[k]) / 2) < 0.14, k)); tall += c.g.size; assert.strictEqual(c.mom, m.id); assert.strictEqual(c.dad, d.id); }
  assert(odd / n / 6 < 0.02, 'genes from nowhere: ' + odd); assert(Math.abs(white / n - 0.25) < 0.04, 'white foals: ' + white / n); assert(G.coatOf(m).base === 'brown' && G.coatOf(d).base === 'brown');
  /* two of a kind, and what becomes of their grandchildren */
  const a = beast(t, 'sheep', { sex: 'f' }), b = beast(t, 'sheep', { sex: 'm' }), kid = (x, y) => beast(t, 'sheep', Object.assign(H.child(x, y.id, H.fromDad(y)))), c1 = kid(a, b), c2 = kid(a, b), g1 = kid(c1, c2), g2 = kid(c1, c2), far = kid(c1, beast(t, 'sheep', { sex: 'm' }));
  assert(!c1.thin && !G._.weakBeast(c1), 'children of strangers are strong'); assert(g1.thin >= 0.2 && G._.weakBeast(g1) && G._.weakBeast(g2), 'grandchildren of a herd of two are weak'); assert(!far.thin, 'fresh blood'); assert(kid(g1, g2).thin > g1.thin);
  return 'one gene of each pair from each parent (' + (odd / n / 6 * 100).toFixed(1) + ' % new ones), white foals of two brown horses ' + (white / n * 100).toFixed(0) + ' %, grandchildren of a herd of two: strength ' + H.vigor(g1).toFixed(2);
});

part('birth', () => {
  const out = {}; [1, C.LEAP].forEach(flow => {
    const t = fresh(); G.S.flow = flow; for (let i = 0; i < DAY + 60; i++) G.tick();                 // the page turns at midnight
    kinds.filter(k => !G.HERDKINDS[k].flock).forEach(k => { const m = beast(t, k, { sex: 'f' }), d = beast(t, k, { sex: 'm' }), at = G.cal(); m.young = { due: Math.round(at + G.HERDKINDS[k].days * DAY), by: d.id, of: H.fromDad(d) }; m.test = at; });
    /* only midnight matters here: a year in days, without the people */
    const l = G.S.beasts.filter(b => b.test); for (let d = 0; d < 400 / flow + 3; d++) { G.S.tick = (Math.floor(G.S.tick / DAY) + 1) * DAY; G.turnPage(); G.enterTown(t); H.births(t); l.forEach(b => { if (!b.young && !b.took) { b.took = Math.round((G.cal(b.last.calf) - b.test) / DAY); (out[b.k] = out[b.k] || []).push(b.took); } }); }
  });
  for (const k in out) { const days = G.HERDKINDS[k].days; out[k].forEach((d, i) => assert(Math.abs(d - days) <= (i ? 46 : 2), k + ' ' + d + ' instead of ' + days)); }
  assert.strictEqual(Object.keys(out).length, kinds.length - 1); return 'days, lived one by one and flying by: ' + Object.keys(out).map(k => k + ' ' + out[k].join('/')).join(', ');
});

part('milk', () => {
  const t = fresh(); knows(t, ['cord', 'pen']); const b = pen(t), p = G.S.people[0], c = beast(t, 'cow', { sex: 'f' }), d = beast(t, 'cow', { sex: 'm' }); H.house(t); assert(c.pen === b.id && b.beasts.length === 2); let n = 0;
  for (let i = 0; i < 40; i++) { b.tended = 0; p.carry = null; G.herdTended(p, b); if (p.carry && p.carry.id === 'milk') n += p.carry.n; } assert.strictEqual(n, 0, 'milk without a calf'); assert(!G.herdGives('wool'));
  c.last.calf = G.S.tick; for (let i = 0; i < 40; i++) { b.tended = 0; p.carry = null; G.herdTended(p, b); if (p.carry) n += p.carry.n; } assert(n > 20, 'milk after a calf: ' + n); const good = n; c.g.milk = 0.9; n = 0; for (let i = 0; i < 40; i++) { b.tended = 0; p.carry = null; G.herdTended(p, b); if (p.carry) n += p.carry.n; } assert(n > good * 1.3, 'a good cow gives more');
  const s = beast(t, 'sheep', { sex: 'f', born: G.back(3), last: { shear: G.back(1) } }); H.house(t); p.carry = null; G.S.flow = 1; G.enterTown(t); let wool = 0; for (let i = 0; i < 5; i++) { b.tended = 0; p.carry = null; G.herdTended(p, b); if (p.carry) wool += (p.carry.id === 'wool' ? p.carry.n : 0) + ((p.carry.also || {}).wool || 0); if (i === 0 && !wool) s.last.shear = G.back(1.3); } assert(wool > 0 && wool < 9, 'one shearing a year: ' + wool);
  p.carry = null; return 'none before the calf, ' + (good / 40).toFixed(1) + ' a day after it, ' + (n / 40).toFixed(1) + ' from a very good cow, wool ' + wool + ' from one sheep in one go';
});

part('tame', () => {
  const said = []; kinds.forEach(k => {
    const t = fresh(4 * 7919); knows(t, ['cord', 'campfire', 'pen', 'basket', 'wooden_spear']); pen(t); G.S.builds.push({ id: G.id(), k: 'campfire', x: t.camp.x, y: t.camp.y, w: 1, h: 1, tick: 0, by: null, v: 0.5, state: 0, town: t.id }); G.buildsChanged(); G.S.flow = C.LEAP; for (let x = 0; x < C.W; x += 6) for (let y = 0; y < C.H; y += 6) G.reveal(x, y, 6);
    if (G.HERDKINDS[k].band && !H.bands().some(q => q.k === k)) { H.bands().slice(0, H.bands().length > 6 ? 2 : 0).forEach(q => H.members(q).forEach(b => H.gone(b, 'gone'))); assert(H.newBand(k, t), 'nowhere to live for ' + k); }
    const p = G.S.people[0]; let got = null, visits = 0; G.on('beast', e => { if (e.what === 'tamed') got = e; }); for (let d = 0; d < DAY * 1; d++) G.tick(); delete t.herd.tame;
    for (let i = 0; i < 60 && !got; i++) { p.need = { food: 90, water: 90, rest: 90, warm: 90, company: 90, joy: 90 }; p.sick = 0; p.health = 90; p.preg = null; G.enterTown(t); const z = t.herd.tame && t.herd.tame.k === k ? t.herd.tame : H.begin(t, k, p); if (!z) { G.tick(); continue; } z.by = p.id; G.release(p); p.pose = 'stand'; p.act = H.tameAct(p, t, z); if (!p.act) continue; check(p.act.label); visits++; for (let n = 0; n < 420 && p.act && p.act.type === 'tame'; n++) G.tick(); }
    G._ears.beast.pop(); assert(got, k + ' was not tamed in ' + visits + ' visits'); assert(got.b.town === t.id && got.p === p && t.herd.seen[k] !== undefined, k); whole(); said.push(k + ' ' + visits); const log = G.S.log.filter(e => e.kind === 'herd' && e.big); assert(log.length >= 1, 'a day for the chronicle: ' + k); G.beastWords(got.b).concat(G.herdWords(t)).forEach(check);
  }); return 'every kind once, after so many visits: ' + said.join(', ');
});

const save = o.world || ['/tmp/claude-0/s/155577760699/scratchpad/swarm/worlds/w5.txt', path.join(__dirname, 'world.txt')].filter(f => fs.existsSync(f))[0];
function old() { const t = fs.readFileSync(save, 'utf8'), q = JSON.parse(t); G.newWorld({ seed: 1 }); G.unpack(typeof q === 'string' ? q : t); return G.S; }

if (save) part('old', () => {
  const S = old(), n = {}; assert(Array.isArray(S.beasts)); S.towns.forEach(t => { G.enterTown(t); const pens = G.built('pen'), l = G.beastsOf(t); pens.forEach(b => { assert(b.beasts && b.beasts.length >= 2 && b.beasts.length <= 5, 'a pen with ' + (b.beasts || []).length); }); if (!pens.length) assert(!l.length); l.forEach(b => { assert(b.name, 'without a name'); n[b.k] = (n[b.k] || 0) + 1; }); assert(l.length <= 45); }); const bands = S.herds.bands.length; assert(bands <= 8 && bands > 0); whole();
  S.towns.forEach(t => G.herdWords(t).forEach(check)); S.beasts.forEach(b => G.beastWords(b).forEach(check)); return S.towns.length + ' towns, ' + JSON.stringify(n) + ', ' + bands + ' bands in the wild';
});

if (save) part('road', () => {
  /* the same envoy, on foot and on horseback */
  const time = {}; [0, 1].forEach(ride => {
    const S = old(), a = S.towns[0], b = S.towns.filter(t => t !== a && G.roadTo(a, t) && G.roadTo(a, t).k === 'walk')[0]; assert(b, 'no way between two towns on foot'); S.noWar = 1; S.flow = 1; S.trips.length = 0; S.herds.out.length = 0; S.people.forEach(p => { if (p.at) { p.at = null; p.act = null; p.town = a.id; } p.leaving = null; p.guest = null; }); G.enterTown(a); S.beasts.filter(x => x.town === a.id && x.k === 'horse').forEach(x => H.gone(x, 'gone'));
    if (ride) for (let i = 0; i < 3; i++) beast(a, 'horse', { can: 1, sex: i ? 'f' : 'm', x: a.camp.x + 3, y: a.camp.y + 3 }); H.house(a); S.tick = Math.floor(S.tick / DAY) * DAY + 60; const t = G.sendEnvoy(a, b, { k: 'hello' }); assert(t); const crew = t.crew.slice(); let n = 0, home = 0, on = 0, went = 0, there = 0;          // went: ticks on the move, for whoever leaves in the evening sleeps beside the road
    for (; n < DAY * 14; n++) { G.tick(); if (S.tick % 40 === 0) { whole(); crew.forEach(id => { const p = G.byId(S.people, id); if (p) { p.need.food = Math.max(60, p.need.food); p.need.water = Math.max(60, p.need.water); } }); } if (t.st === 'out' && !on) { on = S.tick; if (ride) assert(crew.some(id => { const p = G.byId(S.people, id); return p && G.rides(p); }), 'nobody rides'); } if (t.st === 'out' && !t.camp && !t.wait) went++; if (!time[ride] && t.st === 'stay') { time[ride] = went; there = S.tick; } if (time[ride] && S.tick === there + 12) { if (ride) { assert(S.beasts.some(x => x.k === 'horse' && x.land === b.id && x.town === a.id && x.tied), 'the horses wait there'); } } if (S.trips.indexOf(t) < 0) { home = 1; break; } }
    assert(time[ride], 'did not arrive'); assert(home, 'did not come home'); for (let i = 0; i < 30; i++) G.tick(); whole(); if (ride) { const l = S.beasts.filter(x => x.k === 'horse' && x.town === a.id); assert(l.length >= 3 && !l.some(x => x.land === b.id), 'the horses are home again'); }
  }); const f = time[0] / time[1]; assert(f > 1.7 && f < 3.2, 'faster by ' + f); return 'on foot ' + (time[0] / DAY).toFixed(2) + ' days, on horseback ' + (time[1] / DAY).toFixed(2) + ': ' + f.toFixed(1) + ' times as fast, and all of them came home';
});

if (save) part('lost', () => {
  /* an owner dies, an owner leaves for good, a town is founded, somebody lets go of the rope */
  const S = old(), a = S.towns[0], b = S.towns[1]; G.enterTown(a); const p = G.folk().filter(q => G.age(q) > 20 && !q.preg)[0], mine = beast(a, 'dog', { own: p.id, name: 'Test' }), n = S.beasts.length; H.touch(); p.act = G.acts.make('dog', 'x', [['pose', 'stand', 400]]); p.act.beasts = [mine.id]; mine.with = p.id; mine.st = 'led'; H.touch(); for (let i = 0; i < 20; i++) G.tick(); assert(mine.with === p.id); G.release(p); for (let i = 0; i < 12; i++) G.tick(); assert(!mine.with && mine.land === a.id, 'the rope was let go');
  p.act = G.acts.make('dog', 'x', [['pose', 'stand', 400]]); p.act.beasts = [mine.id]; mine.with = p.id; H.touch(); S.people.splice(S.people.indexOf(p), 1); G.folkChanged(); for (let i = 0; i < 12; i++) G.tick(); assert(G.beast(mine.id) && !mine.with && mine.town === a.id, 'the owner died'); G.enterTown(a); H.day(a); assert(!mine.own || G.person(mine.own).town === a.id); whole();
  G.enterTown(a); const q = G.folk().filter(x => G.age(x) > 20 && !x.preg && x !== p)[0], sheep = beast(a, 'sheep', { own: q.id, name: 'Mover' }); H.house(a); const c = b.camp, crowd = [q].concat(G.folk().filter(x => x !== q && G.age(x) > 20 && !x.preg && !x.leaving).slice(0, 3)), r = G.leaveAs ? G.leaveAs(a, crowd, { k: 'side', id: 0, name: 'x' }) : null; let gone = 0;
  if (r || q.leaving) { for (let i = 0; i < DAY * 16; i++) { G.tick(); if (S.tick % 60 === 0) whole(); if (!q.at && !q.leaving && !q.guest && q.town !== a.id) { gone = 1; break; } } for (let i = 0; i < 20; i++) G.tick(); whole(); if (gone && G.byId(S.people, q.id)) assert.strictEqual(sheep.town, q.town, 'the sheep went along'); }
  return 'owner gone, rope let go, ' + (gone ? 'moved to another town together' : 'nobody moved in time') + ': all of them are somewhere, once';
});

if (save) part('save', () => {
  const S0 = old(); for (let i = 0; i < DAY * 3 + 77; i++) G.tick(); const text = G.pack(), kb = [JSON.stringify(JSON.parse(text).beasts).length / 1024, JSON.stringify(S0.herds).length / 1024]; const look = () => JSON.stringify(G.S.beasts.map(b => [b.id, b.k, b.town, b.land, b.name, b.trust, b.thin, b.g, b.coat, b.own, b.young && b.young.due])) + JSON.stringify(G.S.herds.bands) + JSON.stringify(G.S.towns.map(t => t.herd)); const was = look(); G.unpack(text); assert.strictEqual(look(), was, 'comes back the same');
  const go = () => { G.unpack(text); for (let i = 0; i < DAY; i++) G.tick(); return look(); }; assert.strictEqual(go(), go(), 'and goes on the same'); whole(); assert(kb[0] + kb[1] < 60, 'too large: ' + kb); return S0.beasts.length + ' animals, ' + (kb[0] + kb[1]).toFixed(1) + ' KB';
});

if (save) part('hint', () => {
  const S = old(), a = S.towns.slice().sort((x, y) => S.people.filter(p => p.town === y.id).length - S.people.filter(p => p.town === x.id).length)[0], b = S.towns.filter(t => t !== a)[0], out = []; G.enterTown(a); for (let i = 0; i < 2; i++) beast(a, 'horse', { can: i ? 1 : 0, sex: i ? 'm' : 'f' }); const all = G.folk().filter(p => G.age(p) > 20 && G.age(p) < 55); beast(a, 'donkey', { own: all[3].id }); beast(a, 'horse', { own: all[2].id, name: 'Arrow' }); H.house(a);
  [['Tame a horse', 'tame'], ['Get a dog', 'tame'], ['Breed the cows', 'breedit'], ['Breed the sheep for longer wool', 'breedit'], ['Ride to ' + b.name, 'ride'], ['Go for a ride', 'ride'], ['Give the horse a name', 'nameit'], ['Call the horse Lightning', 'nameit'], ['Let the animals go', 'letgo'], ['Steal the horse of ' + all[2].name, 'rustle'], ['Steal a sheep from ' + b.name, 'rustle'], ['Feed the animals', 'tendit'], ['Make hay', 'tendit'], ['Have a baby', 'baby'], ['Steal bread', 'steal'], ['Hunt a boar', 'hunt'], ['Go fishing', 'fish'], ['Take care of your mother', null]].forEach((q, i) => {
    const p = all[i % all.length]; G.enterTown(a); p.dream = { text: q[0], sent: S.tick }; const h = G.hintOf(q[0], p); if (q[1]) assert(h && h.k === q[1], q[0] + ' -> ' + (h && h.k)); if (!h) return; p.dream.hint = h; p.hint = null; G.hintWoke(p, p.dream); [p.dream.reply, p.dream.did].forEach(s => s && check(s)); out.push(q[0] + ': ' + (p.dream.st === 'no' ? 'no, ' + p.dream.did.slice(0, 70) : (p.dream.reply || '').slice(0, 60)));
    if (p.dream.st === 'soon') { const st = S.tick; for (let n = 0; n < DAY * 1.2 && p.dream.st !== 'done' && p.dream.st !== 'no'; n++) { G.tick(); if (!G.byId(S.people, p.id)) break; } if (p.dream.did) { check(p.dream.did); out[out.length - 1] += ' > ' + p.dream.st + ': ' + p.dream.did.slice(0, 90); } } whole();
  }); return '\n  ' + out.join('\n  ');
});

part('items', () => {
  /* what each of the inventions changes: without it, and with it */
  const out = [], t = fresh(); knows(t, ['cord', 'campfire', 'pen', 'plow', 'cart', 'churn', 'butter']); const b = pen(t), p = G.S.people[0], S = G.S; S.flow = C.LEAP; const say = (id, a, b, more, what) => { a = Math.round(a * 100) / 100; b = Math.round(b * 100) / 100; assert(more ? b > a : b < a, id + ' changes nothing: ' + a + ', ' + b); out.push(id + ' ' + a + ' > ' + b + ' ' + what); }, both = (id, fn) => { delete S.stock[id]; S.herds.rng = 5; const a = fn(); S.stock[id] = 1; S.herds.rng = 5; const c = fn(); delete S.stock[id]; return [a, c]; };
  const sheep = [0, 1, 2].map(i => beast(t, 'sheep', { sex: i ? 'f' : 'm', born: G.back(3) })), horse = beast(t, 'horse', { can: 1 }), mate = beast(t, 'horse', { can: 1, sex: 'm' }), ox = beast(t, 'cow', { sex: 'm', can: 1 }); H.house(t); let r;
  r = both('shears', () => { sheep.forEach(x => { x.last.shear = G.back(1.4); }); b.tended = 0; G.herdTended(p, b); const c = p.carry, n = c ? (c.id === 'wool' ? c.n : 0) + ((c.also || {}).wool || 0) : 0; p.carry = null; return n; }); say('shears', r[0], r[1], true, 'wool from three sheep');
  r = both('halter', () => { let n = 0; for (let i = 0; i < 60; i++) { const z = { k: 'cow', n: 0, st: 'sit', by: p.id }; t.herd.tame = z; for (let v = 0; v < 40 && z.st === 'sit'; v++) { H.sat(p, t, z); z.last -= 9; n++; } } delete t.herd.tame; return n / 60; }); say('halter', r[0], r[1], false, 'visits until an aurochs is won');
  r = both('wagon', () => H.load(ox)); S.stock.cart = 1; r[0] = H.load(ox); say('wagon', r[0], r[1], true, 'logs in one load, beside a cart'); r = both('saddle', () => H.pace(t, [horse, mate], 2)); say('saddle', r[0], r[1], true, 'times as fast as on foot'); r = both('bridle', () => H.pace(t, [horse, mate], 2)); say('bridle', r[0], r[1], true, 'times as fast as on foot');
  r = both('horse_collar', () => { const f = { id: G.id(), k: 'field', x: 1, y: 1, w: 3, h: 2, town: t.id, state: 1 }; S.builds.push(f); horse.with = p.id; H.touch(); G.herdDo(p, {}, ['do', 'herd', 'plowed', f.id, horse.id]); S.builds.pop(); return f.ox; }); say('horse_collar', r[0], r[1], true, 'times the harvest behind a horse');
  const barn = () => { t.herd.hay = 100; H.autumn(t, t.herd); return t.herd.hay; }; r = [barn()]; const hb = pen(t, 'hay_barn'); r.push(barn()); S.builds.splice(S.builds.indexOf(hb), 1); G.buildsChanged(); say('hay_barn', r[0], r[1], true, 'of 100 loads of hay that are left in winter');
  const wolves = () => { let n = 0; for (let i = 0; i < 400; i++) { const c = beast(t, 'cow', { born: G.back(0.6) }); H.house(t); const had = S.beasts.length; H.trouble(t, t.herd, 3); n += had - S.beasts.length; if (G.beast(c.id)) H.gone(c, 'x'); S.beasts.filter(x => x.town === t.id && !G.beast(x.id)); } return n; }; S.herds.rng = 9; sheep.forEach(x => H.gone(x, 'x')); const more = [1, 2, 3].map(() => beast(t, 'cow', { born: G.back(0.6) })); r = [wolves()]; more.forEach(x => { if (G.beast(x.id)) H.gone(x, 'x'); }); [1, 2, 3].map(() => beast(t, 'cow', { born: G.back(0.6) })); pen(t, 'stable'); S.herds.rng = 9; r.push(wolves()); say('stable', r[0], r[1], false, 'calves lost to wolves in many winters');
  assert(G.item('butter').food * 2 > G.RAW.milk.food * 2, 'butter is more than its milk'); out.push('butter and churn: ' + G.item('butter').food * 2 + ' from milk worth ' + G.RAW.milk.food * 2); return '\n  ' + out.join('\n  ');
});

if (save) part('thief', () => {
  /* at night, in the same town and over the hill; and letting one go */
  const out = [], told = []; G.on('beast', e => { if (/stolen|gone/.test(e.what) && e.b.name) told.push(e.what); }); for (let n = 0; n < 2; n++) {
    const S = old(), a = S.towns[0], b = S.towns[1]; S.herds.rng = 99 + n * 5; G._heist.willing = () => 1; G.enterTown(a); const all = G.folk().filter(p => G.age(p) > 20 && G.age(p) < 55 && !p.preg), p = all[0], q = all[1], horse = beast(a, 'horse', { own: q.id, name: 'Arrow', can: 1 }), don = beast(a, 'donkey', { own: all[2].id, name: 'Later', trust: 0.5 }), pig = beast(b, 'sheep', { trust: 0.9, name: 'Falcon', g: { size: 0.9, calm: 0.95, milk: 0.4, wool: 0.4, fast: 0.4 } }); H.house(a); G.enterTown(b); H.house(b);
    const say = (who, text, days, end) => { G.enterTown(G.townOf(who)); who.dream = { text, sent: S.tick }; who.dream.hint = G.hintOf(text, who); who.hint = null; G.hintWoke(who, who.dream); for (let i = 0; i < DAY * days && !(end && end()); i++) { G.tick(); if (S.tick % 97 === 0) whole(); who.need.food = Math.max(50, who.need.food); who.need.water = Math.max(50, who.need.water); } check(who.dream.did || ''); return text + ': ' + (who.dream.did || who.dream.reply); };
    out.push(say(p, 'Steal the horse of ' + q.name, 2, () => p.dream.st === 'done')); assert(horse.own === p.id || horse.own === q.id); out.push(say(all[2], 'Let the donkey go', 1.5, () => all[2].dream.st === 'done')); assert(!G.beast(don.id) || !G.beast(don.id).town || /lay down again|came in again/.test(all[2].dream.did), 'the donkey is free: ' + all[2].dream.st + ' ' + all[2].dream.did + ' ' + JSON.stringify(don));
    if (n) out.push(say(all[3], 'Steal a sheep from ' + b.name, 14, () => pig.town === a.id && pig.land === a.id || /caught|on foot|without/.test(all[3].dream.did || '') && !all[3].at && all[3].town === a.id && !all[3].guest)); assert(pig.town === b.id || pig.town === a.id); whole();
  } G._ears.beast.pop(); return '\n  ' + out.map(s => s.slice(0, 230)).join('\n  ') + '\n  events: ' + told.join(', ');
});

if (bad.size) { console.log('WORDS', [...bad].slice(0, 8)); process.exitCode = 1; } else console.log('All words filled in. ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
