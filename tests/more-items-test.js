/* The later inventions (js/13-more-items.js, js/50-things.js): each of them is made once from its parts by somebody in a real town, and then measured, with it and without it.
   node tests/more-items-test.js [seed=3] [years=14] [only=dike,coins]      Exit code 1 if one cannot be made, changes nothing, or has a hole in its sentences. */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 3, years: 14 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'only' ? v.split(',') : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const NEW = Object.keys(G.INV).filter(k => G.INV[k].more), X = G._.things, wrong = [], oops = s => { wrong.push(s); }, DAY = G.C.DAY;
G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); const S = G.S, A = S.towns[0]; S.flow = G.C.LEAP;
while (G.cal() < o.years * G.C.YEAR * DAY) G.tick();

/* ---- words ---- */
const hole = (s, who) => { if (!s || /undefined|NaN|\{|\}|\u2014|\u2013|null|\[object|!|  /.test(s)) oops(who + ' has a hole in it: ' + s); };
NEW.forEach(k => {
  const i = G.INV[k]; ['spark', 'does', 'how', 'when', 'name'].forEach(f => hole(i[f], k + '.' + f)); if (i.spark.length > 170 || i.does.length > 120 || i.how.length > 330) oops(k + ': too long, ' + [i.spark.length, i.does.length, i.how.length]);
  if (!X.wish[k]) oops(k + ' is never thought of'); if (!X.why[k] || X.why[k].length < 2) oops(k + ' has no reasons'); else X.why[k].forEach(s => hole(s.replace(/\{n\}/g, 'Wren'), k + '.why')); hole(G.firstLine(i, S.people[0]), k + '.first'); hole(G.an(k) + ' ' + G.the(k), k);
});
/* every list of sentences in the file, with the names it may use filled in */
const text = fs.readFileSync(path.join(__dirname, '../js/50-things.js'), 'utf8'); (text.match(/'(?:[^'\\\n]|\\.)*\{(?:t|n|a|b|w|l|x|q|make)\}(?:[^'\\\n]|\\.)*'/g) || []).forEach(s => hole(s.slice(1, -1).replace(/\{(t|n|a|b|w|l|x|q|his|make)\}/g, 'Wren'), 'a line'));

/* ---- every one of them, made from its parts ---- */
const old = Object.keys(G.INV).filter(k => !G.INV[k].more && !G.INV[k].war), know = (t, id) => { if (!t.known[id]) t.known[id] = { tick: S.tick, by: S.people[0].id, byName: S.people[0].name, n: 1, how: 'made' }; };
G.enterTown(A); old.forEach(k => know(A, k)); S.calm = true; const put = (k, x, y) => { const it = G.item(k), s = x === undefined ? G.freeSpot(it.w, it.h, { on: 'land', near: A.camp, id: k }) : { x, y }; if (s) S.builds.push({ id: G.id(), k, x: s.x, y: s.y, w: it.w, h: it.h, tick: S.tick, by: null, v: 0.5, state: 0, town: A.id }); G.buildsChanged(); return S.builds[S.builds.length - 1]; };
/* nothing of all this has ever been heard of */
const off = id => { S.towns.forEach(t => { delete t.stock[id]; delete t.known[id]; }); S.projects.filter(q => q.what === id).forEach(q => { S.builds = S.builds.filter(b => b.id !== q.site); }); G.setProjects(S.projects.filter(q => q.what !== id)); if (G.INV[id].w) S.builds = S.builds.filter(b => b.k !== id); G.buildsChanged(); G.knowledgeChanged(); X.look();
  S.towns.forEach(t => { if (!t.map || t.name === 'Farside') return; delete t.known.toy; t.stock.stick = (t.stock.stick || 0) + 1; G.enterTown(t); G.learnFrom(t, null, 'toy', 'learned', S.people.filter(p => p.town === t.id)[0]); }); G.enterTown(A); };          // js/38-knowing.js looks into its book again when something is learned
NEW.forEach(off); S.people.forEach(q => { if (q.idea) q.idea = null; if (q.act && q.act.type === 'think') G.release(q); }); A.nextMore = 1e15;          // and nobody thinks of it before it is their turn
['campfire', 'kiln', 'smelter', 'forge', 'printing_press'].forEach(k => { if (!G.built(k).length) put(k); }); G.knowledgeChanged(); G.reveal(A.camp.x, A.camp.y, 60);
const grown = () => S.people.filter(p => p.town === A.id && !p.at && !p.guest && G.age(p) >= 15 && !p.sick), from = S.tick, made = {}; G.on('new', e => { if (e.town === A && made[e.id] === undefined && G.INV[e.id] && G.INV[e.id].more) made[e.id] = { by: e.by.name, t: S.tick }; });
let turn = 0; const waiting = NEW.slice().sort((a, b) => G.INV[a].era - G.INV[b].era), begun = {};
function begin(id) {
  const it = G.INV[id], p = grown()[turn++ % grown().length]; let pr; G.enterTown(A); G.canCook && it.with.concat(it.needs).forEach(k => { if (G.INV[k] && !G.INV[k].w) S.stock[k] = Math.max(S.stock[k] || 0, 2); if (G.INV[k] && !G.INV[k].more) know(A, k); });
  for (const k in it.uses) G.addStock(G.either(k)[0], it.uses[k]); G.haveIdea(p, id, it.want, null); pr = S.projects.filter(q => q.what === id)[0]; if (!pr) { oops(id + ' was not begun'); return; }
  for (const k in it.uses) if ((pr.have[k] || 0) < it.uses[k]) pr.have[k] = it.uses[k]; begun[id] = S.tick;
}
for (let i = 0; i < 24 * DAY && (waiting.length || NEW.some(k => !made[k])); i++) { if (waiting.length && S.tick % 40 === 0 && S.tick % DAY < 300 && S.projects.filter(q => q.first).length < 12) begin(waiting.shift()); G.tick(); }
NEW.forEach(k => { if (!made[k]) oops(k + ' was not made' + (begun[k] ? '' : ', and not even begun')); });
if (Object.keys(made).length) console.log(`${Object.keys(made).length} of ${NEW.length} made from their parts by ${new Set(Object.values(made).map(m => m.by)).size} people of ${A.name} in ${Math.round((Math.max(...Object.values(made).map(m => m.t)) - from) / DAY)} days.`);

/* ---- with it and without it ---- */
while (G.date().season !== 1 || S.tick % DAY !== 120) G.tick();                 // a summer morning
G.enterTown(A); S.calm = false; A.rule = A.rule || { kind: 'elders', since: S.tick, head: null, seats: [], laws: [], no: {}, next: G.inYears(9), trust: 60 };
const on = (id, n) => { const it = G.INV[id]; if (it.w) for (let i = 0; i < (n || 1); i++) put(id, 4 + i * 5, 4); else S.towns.forEach(t => { t.stock[id] = 5; }); know(A, id); G.knowledgeChanged(); X.look(); };
NEW.forEach(off);
let P, p, men, hut; const fresh = () => { G.enterTown(A); P = grown().filter(q => !q.preg && !q.leaving); men = P.filter(q => q.sex === 'm').length > 1 ? P.filter(q => q.sex === 'm') : P.filter(q => q.sex === 'f'); p = P[0]; const pairs = men.flatMap(a => men.map(b => [a, b])).filter(([a, b]) => a !== b && !G.related(a, b) && G.age(a) > 17 && G.age(b) > 17 && G.age(a) < 50 && G.age(b) < 50); if (pairs.length) men = pairs[0]; if (!hut || !G.byId(S.builds, hut.id)) hut = put('brick_house', 30, 30); };
const B = { id: G.id(), name: 'Farside', x: 60, y: 40, camp: { x: 60, y: 40 }, stock: {}, projects: [], known: Object.assign({}, A.known), shelved: {}, map: A.map, nodes: A.nodes, animals: [], founded: S.tick, cx: 5, cy: 0, sown: 1, odd: {} };
const two = fn => () => { S.towns.push(B); X.look(); G.enterTown(A); try { return fn(G.tie(A, B, 80)); } finally { S.towns.splice(S.towns.indexOf(B), 1); G.enterTown(A); delete S.ties[Object.keys(S.ties).filter(k => k.split('|').includes(String(B.id)))[0]]; } };
const times = n => Array.from({ length: n }, (_, i) => i), woe = (k, plan, more) => { const w = Object.assign({ id: 1, k, town: A.id, from: S.tick, at: S.tick + 100, dur: 300, force: 3, st: 'on', plan, dead: [], hurt: 0 }, more); G.emit('woe', { woe: w, what: 'begins' }); return w; };
const harm = k => woe(k, times(40).map(i => [S.tick + 100 + i, 'who', p.id])).plan.length, hits = (k, b, more) => woe(k, times(40).map(i => [S.tick + 100 + i, 'house', b.id, 3]), more).plan.reduce((n, e) => n + e[3], 0), notice = k => { const w = { id: 2, k, town: A.id, at: S.tick + 100, st: 'signs', plan: [] }; G.emit('woe', { woe: w, what: 'signs' }); return w.at - S.tick; };
const tended = k => { const b = G.built(k)[0]; if (!b) return 0; p.carry = null; X.done.tended(p, {}, ['do', 'thing', 'tended', b.id]); const c = p.carry; p.carry = null; return c ? c.n + Object.values(c.also || {}).reduce((x, y) => x + y, 0) : 0; }, quarrel = plan => { const g = G._feuds.begin(men[0], men[1], 60, 'said', {}, A); g.plan = plan; g.at = S.tick + 60; return g; }, done = g => { S.grudges.splice(S.grudges.indexOf(g), 1); };
const joy = (q, n) => { q.need.joy = n; return q; }, best = () => Math.max(...Object.keys(A.known).map(G.item).filter(i => i && i.food && (!i.more || i.id === 'spiced_stew' && S.stock.spiced_stew)).map(i => i.food + (i.joy || 0)));
/* what: what is counted, more: true if more of it is better, fn: how */
const M = {
  ice_skates: ['speed in deep snow, of 100', true, () => { A.air.snow = 1; A.sky = { kind: 'snow', until: S.tick + 500 }; A.air.k = 'clear'; G.skies(); A.air.snow = 1; A.air.k = 'clear'; G.skies(); return Math.round(A.air.slow * 100); }],
  wrestling_ring: ['of 40 planned fights, how many still take place', false, () => {
    const n = times(40).filter(() => { const g = quarrel('blows'); X.quarrels(A); const hit = g.plan === 'blows'; done(g); A.bout = null; return hit; }).length; if (!G.hasThing(A, 'wrestling_ring')) return n;
    const were = A.bouts || 0; for (let d = 0; d < 12 && (A.bouts || 0) === were; d++) { while (S.tick % DAY !== 14) G.tick(); fresh(); const g = quarrel('blows'); X.quarrels(A); while (S.tick % DAY < 340) { const h = g.heat, b = A.bouts || 0; G.tick(); if ((A.bouts || 0) > b && A.bout.g === g.id && S.grudges.includes(g) && g.heat > Math.max(4.1, h - 10)) oops('they are as angry after the ring as before: ' + JSON.stringify([h, g.heat, g.why, g.n && g.n.k, g.plan, g.fights])); } if (S.grudges.includes(g)) done(g); }          // and for once all the way: somebody really steps into it
    if ((A.bouts || 0) === were) oops('nobody ever stepped into the ring'); G.enterTown(A); return n; }],
  incense: ['joy after a gathering, from 40', true, () => { const was = S.rites; S.rites = []; joy(p, 40); G.atRite(p); S.rites = was; return p.need.joy; }],
  cistern: ['growth of a field in a drought, of 100', true, () => { A.air.damp = 4; return Math.round(G.fieldAir() * 100); }],
  dike: ['houses hit by a flood, of 40 hits', false, () => hits('flood', hut, { high: 6 }) / 3, 2],
  stilt_house: ['hits by a flood on one house', false, () => { hut.k = G.built('stilt_house').length ? 'stilt_house' : 'brick_house'; const n = hits('flood', hut, { high: 6 }) / 3; hut.k = 'brick_house'; return n; }],
  scales: ['of 40 quarrels about what was paid, how many go on', false, two(tie => times(40).filter(() => { tie.row = null; tie.closed = false; tie.warmth = 80; G.politics.quarrel(tie, 'debt', { a: 'the Garden', b: 'Farside', thing: 'a pot' }); return tie.row; }).length)],
  seal: ['heat of a quarrel after ten days, from 60, between towns that promised each other something', false, two(tie => { tie.pacts = [{ id: 'peace', tick: S.tick }]; tie.row = { id: 'goat', heat: 60, deep: 0, since: S.tick, n: {} }; times(10).forEach(() => X.between(tie)); return Math.round(tie.row.heat); })],
  calendar: ['growth of a field in a day, of 100', true, () => { A.air.damp = 50; return Math.round(G.fieldAir() * 100); }],
  law_stone: ['how right it feels to break a law, -100 to 100', false, () => Math.round(P.reduce((n, q) => n + G.rightFor(q, 'law', null), 0) / P.length * 100)],
  gold_pan: ['gold washed in three years', true, () => { const n = A.washed || 0; A.panAt = 0; times(24 * DAY).forEach(() => G.tick()); G.enterTown(A); return (A.washed || 0) - n; }],
  tree_nursery: ['days of growing for a felled tree in ten days', true, () => { const n = A.nodes.filter(q => q.k === 'oak')[0]; n.cut = S.tick - 10 * DAY; times(10).forEach(() => X.planted(A)); const d = Math.round((S.tick - n.cut) / DAY); n.cut = 0; return d; }],
  coins: ['what the traders of another town carry home when they have nothing to give', true, two(() => { A.stock.nut = 40; if (A.stock.coins) B.stock.coins = 5; X.look(); const trip = { id: -5, why: 'trade', home: B.id, to: A.id, crew: [p.id], cargo: {} }; G.guestsAt(trip, A, []); return Object.values(trip.cargo).reduce((x, y) => x + y, 0); })],
  mortar: ['damage to one brick house in 40 earthquakes', false, () => { hut.firm = S.stock.mortar ? 1 : 0; return hits('quake', hut); }],
  crane: ['time to build a brick house, of 100', false, () => Math.round(100 / (1 + G.helpsBuild({ first: true }, G.INV.brick_house)))],
  level: ['time to dig a water channel, of 100', false, () => Math.round(100 / (1 + G.helpsBuild({ first: true }, G.INV.water_channel)))],
  quake_jar: ['people hurt by an earthquake, of 40', false, () => harm('quake')],
  fish_pond: ['fish a day from beside the house', true, () => tended('fish_pond')],
  storm_cellar: ['people hurt by a twister, of 40', false, () => harm('twister')],
  astrolabe: ['speed of a ship in fog, of 100', true, () => Math.round(100 * G.wayAir({ id: 1, home: A.id, sea: true, k: 'sailboat', over: 'fog', x: 72, y: 40, crew: [], legs: [] }))],
  ice_house: ['food that spoils in summer, of 100', false, () => { while (G.date().season !== 1) G.tick(); G.enterTown(A); return Math.round(G.keeps() * 100); }],
  town_hall: ['how content they are with who decides, when there are more of them than that works for', true, () => { const r = G.RULE[A.rule.kind], was = r.room; r.room = 6; const n = P.reduce((x, q) => x + G.approves(q, A), 0) / P.length; r.room = was; return Math.round(n); }],
  post_house: ['friendship with another town after a year, from 80', true, two(tie => { tie.warmth = 80; if (G.built('post_house').length) S.builds.push(Object.assign({}, G.built('post_house')[0], { id: G.id(), town: B.id })); X.look(); times(8).forEach(() => { tie.warmth += (50 - tie.warmth) * 0.011; X.between(tie); }); S.builds = S.builds.filter(b => b.town !== B.id); return Math.round(tie.warmth * 10) / 10; })],
  coffee: ['how awake somebody is after supper, from 50', true, () => { p.need.rest = 50; G.tasted(p, S.stock.coffee ? ['bread', 'coffee'] : ['bread']); return p.need.rest; }],
  spiced_stew: ['the best meal they know: food and joy', true, best],
  umbrella: ['how warm it is outside in the rain', true, () => { if (G.takeGear && (S.stock.umbrella || 0) >= 1) G.takeGear(p, 'umbrella'); S.sky.kind = 'rain'; p.pose = 'stand'; return Math.round(G.airOn(p, null, null)); }],
  thermometer: ['days of a fever', false, () => { p.sick = S.tick + 3 * DAY; delete p.fever; if (S.stock.thermometer) X.nurse(A); const n = (p.sick - S.tick) / DAY; p.sick = 0; return n; }],
  barometer: ['ticks between the first sign of a storm and the storm', true, () => notice('storm')],
  lightning_rod: ['houses hit by lightning in 5000 thunderstorms', false, () => { const n = A.bolts || 0; times(5000).forEach(() => X.bolt(A)); S.builds.forEach(b => { delete b.hurt; delete b.hurtBy; }); return (A.bolts || 0) - n; }],
  greenhouse: ['armfuls a day from under glass', true, () => tended('greenhouse')],
  fire_pump: ['ticks until a fire is out', false, () => woe('fire', times(40).map(i => [S.tick + 100 + i * 15, 'char', 1]), { dur: 600, burns: [], roofs: [] }).dur],
  newspaper: ['how far a speech moves somebody', true, () => { p.ideal = p.ideal || {}; G.idealsOf(p).open = 0; G.sway(p, 'open', 10); return G.idealsOf(p).open; }],
  courthouse: ['of 40 planned fights, how many still take place', false, () => times(40).filter(() => { const g = quarrel('blows'); X.quarrels(A); const n = g.plan === 'blows'; done(g); return n; }).length],
  encyclopedia: ['of 12 things only one person could make, how many are lost when that person dies', false, () => { const l = ['lyre', 'statue', 'bell', 'gold_ring', 'board_game', 'storage_jar', 'spectacles', 'feather_bed', 'candle', 'drum', 'camera', 'balloon']; l.forEach(k => { delete A.known[k]; if (!G.gettable(G.either(Object.keys(G.INV[k].uses)[0])[0])) know(A, k); else G.learnFrom(A, null, k, 'learned', p); if (A.known[k]) A.known[k].who = [p.id]; }); G.emit('death', { p }); const n = l.filter(k => !A.known[k]).length; l.forEach(k => know(A, k)); G.knowledgeChanged(); return n; }],
  dam: ['how high the river comes, in steps', false, () => woe('flood', [], { high: 6 }).high],
  siren: ['people hurt by a great wave, of 40', false, () => harm('wave')],
  weather_radar: ['ticks between the first sign of a twister and the twister', true, () => notice('twister')],
  recycling_yard: ['metal, glass and plastic a day from old things', true, () => { S.stock.copper_axe = 3; S.stock.bronze_knife = 3; return times(5).reduce(n => n + tended('recycling_yard'), 0) / 5; }],
  air_conditioner: ['people awake in a hot night', false, () => { const n = A.awake || 0, was = P.map(q => [q.act, q.pose]); A.hot = G.date().days; P.forEach(q => { q.pose = 'sleep'; q.act = { type: 'sleep', label: 'Asleep', steps: [['sleep']], i: 0, n: 5 }; }); for (let k = 0; k < 4 && (A.awake || 0) === n; k++) G.thingsTick(G.C.NIGHT + 58); P.forEach((q, i) => { [q.act, q.pose] = was[i]; }); return (A.awake || 0) - n; }]
};
NEW.forEach(id => {
  if (o.only && !o.only.includes(id)) return; const m = M[id]; if (!m) { if (!(G.HERDITEMS || []).includes(id)) oops(id + ' is not measured'); return; }
  let a, b; try { NEW.forEach(k => { if (A.known[k] || A.stock[k] || S.projects.some(q => q.what === k)) off(k); }); fresh(); const r = S.rng; a = m[2](); on(id, m[3]); fresh(); S.rng = r; b = m[2](); off(id); } catch (e) { oops(id + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]); return; }
  a = Math.round(a * 100) / 100; b = Math.round(b * 100) / 100; if (!(m[1] ? b > a : b < a)) oops(`${id} changes nothing: ${a} without, ${b} with`); console.log(`${id.padEnd(16)} ${String(a).padStart(6)} without  ${String(b).padStart(6)} with   ${m[0]}`);
});
/* ---- some of them nobody thinks of before it has happened, and nobody after the last one who saw it is gone ---- */
fresh(); [['quake_jar', 'quake'], ['storm_cellar', 'twister'], ['fire_pump', 'fire'], ['dike', 'flood']].forEach(([id, k]) => {
  if (o.only) return; A.saw = {}; const a = X.wish[id](A); woe(k, []); const b = X.wish[id](A), all = S.people; S.people = all.filter(q => G.age(q) < 5); const c = X.wish[id](A); S.people = all; delete A.saw[k];
  if (!(b > a) && !(a > 0 && (S.woes || []).length) || (/quake|cellar/.test(id) && a !== 0 && !(S.woes || []).length) || c >= b) oops(`${id} is not remembered: ${a}, ${b} after a ${k}, ${c} when nobody is left who saw it`);
});
S.log.concat(S.thoughts).forEach(e => { hole((e.text || '-') + ' ' + (e.then || ''), 'the chronicle'); });
console.log(wrong.length ? wrong.length + ' problem(s):\n  ' + wrong.slice(0, 20).join('\n  ') : `No problems: ${NEW.length} inventions.`); process.exitCode = wrong.length ? 1 : 0;
