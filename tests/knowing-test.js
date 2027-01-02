/* Who knows what, how it got there, and whether anybody makes, builds, wears or uses what cannot exist where they live.
   node tests/knowing-test.js seed=1 years=60 [from=save.txt] [flow=1] [limit=55] [save=out.txt] [story=1]      lives a world and tells what every town knows, lacks and has forgotten
   node tests/knowing-test.js from=save.txt parts=1                                                             the parts one by one: who tells whom, moving, loot, forgetting (needs a world with two towns or more)
   node tests/knowing-test.js from=save.txt than=../base [rounds=3] [ticks=3840]                                 CPU time per tick, here and in another copy of the program */
'use strict';
const path = require('path'), fs = require('fs'), o = { seed: 1, years: 60, limit: 55, rounds: 3, ticks: 3840 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = /^(from|save|than|here)$/.test(k) ? v : +v; });
const J = o.here ? path.join(path.resolve(o.here), 'js') : path.join(__dirname, '../js'); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f));
const open = file => { const t = fs.readFileSync(file, 'utf8'), v = JSON.parse(t); G.unpack(typeof v === 'string' ? v : t); };

/* ---- what a tick costs ---- */
if (o.here) {                                                                // one measurement, in a process of its own
  G.newWorld({ seed: 1 }); open(o.from); G.S.flow = G.C.LEAP; G.S.rng ^= (o.rng || 0) * 7919; for (let i = 0; i < 960; i++) G.tick();
  const a = process.cpuUsage(); for (let i = 0; i < o.ticks; i++) G.tick(); const b = process.cpuUsage(a); console.log(((b.user + b.system) / 1000 / o.ticks).toFixed(4) + ' ' + G.S.people.length + ' ' + G.S.towns.length); return;
}
if (o.than) {
  const { execFileSync } = require('child_process'), cost = { here: [], there: [] }; let who = '';
  for (let r = 0; r < o.rounds; r++) [['there', o.than], ['here', path.join(__dirname, '..')]].forEach(([k, dir]) => { const [ms, p, t] = execFileSync(process.execPath, [__filename, 'here=' + dir, 'from=' + o.from, 'rng=' + r, 'ticks=' + o.ticks], { encoding: 'utf8' }).trim().split(' '); cost[k].push(+ms); who = p + ' people in ' + t + ' towns'; });
  const mean = l => l.reduce((a, b) => a + b, 0) / l.length; console.log(`CPU ms per tick with ${who}: there ${mean(cost.there).toFixed(3)} (${cost.there.join(' ')}), here ${mean(cost.here).toFixed(3)} (${cost.here.join(' ')})`);
  if (mean(cost.here) > mean(cost.there) * 1.15) { console.log('It has become slower.'); process.exitCode = 1; } return;
}

/* ---- a world, and somebody who writes down what can be where ---- */
const bad = new Map(), oops = (what, more) => { if (!bad.has(what)) bad.set(what, G.stamp() + ' ' + (more || '')); }, can = new Map(), own = new Map(), moves = { made: 0, again: 0, brought: 0, learned: 0, taken: 0, lost: 0, seen: 0 }, by = {}, lost = [];
const may = t => can.get(t.id) || can.set(t.id, new Set()).get(t.id), name = id => G.nameOf(id).toLowerCase(), HOW = { made: 1, brought: 1, learned: 1, taken: 1 };
G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); G.unpack(G.pack());          // opening a world the first time gives it all its empty lists
if (o.from) {
  const text = fs.readFileSync(o.from, 'utf8'), v = JSON.parse(text), old = typeof v === 'string' ? JSON.parse(v) : v; open(o.from);
  if (old.known) { const all = Object.keys(old.known); G.S.towns.forEach(t => all.forEach(id => { if (!t.known[id]) oops('something was lost when an old world was opened', t.name + ' ' + id); })); all.forEach(id => { if (!G.firstOf(id) || G.firstOf(id).tick !== old.known[id].tick) oops('nobody remembers who was first', id); }); }
}
/* ---- the parts one by one ---- */
if (o.parts) {
  const S = G.S, sure = (what, ok, more) => { console.log((ok ? 'ok    ' : 'WRONG ') + what + (more ? ': ' + more : '')); if (!ok) process.exitCode = 1; }, inside = (t, fn) => { const b = G.hereTown(); G.enterTown(t); const r = fn(); G.enterTown(b); return r; };
  S.flow = G.C.LEAP; for (let i = 0; i < 500; i++) G.tick(); const [A, B] = S.towns, grown = t => S.people.filter(p => p.town === t.id && !p.at && !p.guest && G.age(p) >= 20), tie = G.tie(A, B); tie.closed = false; tie.row = null; tie.war = null; tie.warmth = 70;
  const forget = (t, l) => l.filter(k => { if (!A.known[k]) return false; delete t.known[k]; return true; }), gap = forget(B, ['lyre', 'statue', 'board_game', 'storage_jar', 'bell', 'gold_ring', 'barrel', 'spectacles', 'clock_tower', 'balloon', 'lantern']); inside(B, () => G.knowledgeChanged());
  /* who tells: the same journeys with and without the law */
  const laws = A.rule ? A.rule.laws : (A.rule = { kind: 'council', since: S.tick, head: null, seats: [], laws: [], no: {}, next: G.inYears(9), trust: 60 }).laws, set = l => { A.rule.laws = laws.filter(q => ['secret', 'shut', 'open', 'own', 'books'].indexOf(q.id) < 0).concat(l.map(id => ({ id, tick: S.tick, by: null, name: '' }))); };
  const visits = l => { set(l); const n = { told: 0, hush: 0 }, p = grown(B)[0]; for (let i = 0; i < 400; i++) { const trip = { id: -1, why: 'envoy', home: B.id, to: A.id, crew: [p.id], cargo: {} }; G.guestsAt(trip, A, []); if (trip.eye) n[trip.eye.hush ? 'hush' : 'told']++; } return n; };
  const free = visits([]), secret = visits(['secret']), shut = visits(['shut']); sure('a town that keeps what it knows to itself', secret.told < free.told * 0.2 && secret.hush > 40 && shut.told < free.told * 0.6, JSON.stringify({ free, secret, shut }));
  tie.closed = true; const foe = visits([]); tie.closed = false; sure('towns that do not talk tell each other nothing', foe.told === 0, JSON.stringify(foe)); set([]);
  sure('what a quarrel over a secret is about', (() => { set(['secret']); for (let i = 0; i < 300 && !(tie.row && tie.row.id === 'secret'); i++) { tie.row = null; tie.lastRow = null; const n = {}; if (i > 200) return false; G.politics.quarrel(tie, 'secret', { a: 'x', b: 'y', thing: 'a bell', id: gap[0], to: B.id }); } const text = tie.row.text; tie.row = null; G.emit('peace', { tie, was: 'secret' }); set([]); return /bell/.test(text) && B.known[gap[0]] && B.known[gap[0]].how === 'learned'; })(), name(gap[0]) + ' is known in ' + B.name + ' afterward');
  /* a town only learns what it has the learning for */
  const forge = B.known.forge; delete B.known.forge; sure('no lantern without a forge', G.learnFrom(B, A, 'lantern', 'learned') === null && !B.known.lantern); if (forge) B.known.forge = forge; sure('but with one', !!G.learnFrom(B, A, 'lantern', 'learned') && B.known.lantern.from === A.id && B.known.lantern.n === 0);
  /* somebody moves, and what only they could do goes along */
  const p = grown(A).sort((a, b) => G.age(a) - G.age(b))[0], x = gap.find(k => !B.known[k]); inside(A, () => G.knowingDaily(S.towns[0])); Object.assign(A.known[x], { who: [p.id], tick: S.tick, by: p.id }); S.firsts[x].tick = Math.min(S.firsts[x].tick, S.tick); inside(A, () => G.knowledgeChanged()); G.unpack(G.pack()); let gone = null; G.on('lost', e => { if (e.id === x) gone = e; });
  { const S = G.S, [A, B] = S.towns, q = G.byId(S.people, p.id); sure('only one can do it', G.skillsOf(q).indexOf(x) >= 0, q.name + ': ' + name(x)); q.town = B.id; q.home = null; q.act = null; G.folkChanged(); inside(A, () => G.knowingDaily(A)); const e = B.known[x];
    sure('who moves takes it along', !!e && e.how === 'brought' && e.from === A.id && e.by === q.id, JSON.stringify(e)); sure('and it is missed at home, or somebody had watched', gone ? !A.known[x] && !!A.lost[x] : A.known[x].who.length === 1 && A.known[x].who[0] !== q.id, gone ? S.log.filter(l => l.kind === 'lost').pop().text : 'somebody had watched');
    /* loot is studied */
    const y = gap.find(k => !B.known[k]), z = grown(B)[0]; B.stock[y] = 1; G.backHome({ why: 'war', home: B.id, to: A.id, crew: [z.id], cargo: { [y]: 1 } }, B); const shut = Object.values(S.ties).filter(q => !q.closed); shut.forEach(q => { q.closed = true; }); let days = 0; while (!B.known[y] && days++ < 3000) inside(B, () => G.knowingDaily(B)); shut.forEach(q => { q.closed = false; }); sure('loot is looked at until somebody understands it', B.known[y] && B.known[y].how === 'taken' && B.known[y].from === A.id, name(y) + ' after ' + (days / 8).toFixed(1) + ' years');
    /* the first simple things are nobody's secret, and the last of a foreign thing can break */
    const few = [], n = Object.keys(G.INV).filter(k => A.known[k] && !A.known[k].who); inside(A, () => ['cord', 'campfire', 'basket', 'roast', 'bread', 'hide_coat', 'shoes', 'field', 'hut'].forEach(k => { const e = S.known[k], f = S.firsts[k]; delete S.known[k]; G.firstHere(G.INV[k], grown(A)[0], [], 1); if (S.known[k].who) few.push(k); S.known[k] = e; S.firsts[k] = f; })); sure('fire, cord, food and clothes belong to everybody at once', !few.length && n.length > 50, few.join(' '));
    G.unpack(G.pack()); for (let i = 0; i < 2000; i++) G.tick(); sure('and life goes on', G.S.people.length > 5); }
  return;
}
const S0 = () => G.S; S0().towns.forEach(t => { Object.keys(t.stock).forEach(id => may(t).add(id)); G.S.builds.forEach(b => b.town === t.id && may(t).add(b.k)); });
G.S.people.forEach(p => own.set(p.id, new Set(['leaf', p.wear.id, p.head, p.feet])));
const note = () => G.S.towns.forEach(t => { const m = may(t); for (const id in t.known) m.add(id); }); note();
/* goods arrive with guests, with whoever comes home, and with settlers */
const guests = G.guestsAt, home = G.backHome; G.guestsAt = function (trip, t, got) { got.forEach(id => may(t).add(id)); const n = trip.eye; guests(trip, t, got); if (trip.eye && trip.eye !== n) moves.seen++; }; G.backHome = function (trip, t) { Object.keys(trip.cargo).forEach(id => may(t).add(id)); home(trip, t); };
G.on('town', e => { const t = e.town, h = G.S.towns.find(q => q.id === t.from); Object.keys(t.stock).forEach(id => may(t).add(id)); for (const id in t.known) if (t.known[id].who && t.known[id].who.some(k => (G.person(k) || {}).town !== t.id)) oops('settlers brought what none of them can do', t.name + ' ' + id); if (h) for (const id in h.known) if (h.known[id].who && h.known[id].who.some(k => (G.person(k) || {}).town === t.id)) oops('somebody who left is still counted at home', h.name + ' ' + id); });
G.on('new', e => { note(); if (e.again) moves.again++; else moves.made++; const f = G.firstOf(e.id); if (!f) oops('made, but nobody was first', e.id); if (e.again !== (f.tick !== G.S.tick)) oops('again or not?', e.id); });
G.on('learn', e => { note(); moves[e.how] = (moves[e.how] || 0) + 1; const it = G.item(e.id), k = e.town.known; if (!k[e.id]) oops('learned, and still not known', e.id); if (it.needs.some(q => !k[q]) || (it.at && !k[it.at])) oops('learned without the learning for it', e.town.name + ' ' + e.id); const w = (e.from ? G.S.towns.find(t => t === e.from) ? 'from ' + e.from.name : 'from nowhere' : 'by looking at it') + ' to ' + e.town.name; by[w] = (by[w] || 0) + 1; });
G.on('lost', e => { if (e.what) return; /* somebody in the fog: js/47-ways.js */ moves.lost++; lost.push(G.stamp() + ' ' + e.town.name + ': ' + name(e.id) + ' (' + e.how + ', ' + (G.person(e.who) || {}).name + ')'); const it = G.item(e.id); if (e.town.known[e.id]) oops('forgotten, and still known', e.id); if (it.kind === 'food' || (it.from !== 'them' && (it.era < 2 || it.kind === 'wear')) || /^(field|hut|pot|pen)$/.test(e.id)) oops('a town forgot one of the first simple things', e.id); });
G.on('thought', e => { if (/undefined|NaN|\{|\}|null|\[object/.test(e.text + e.then)) oops('words missing', e.text); }); G.on('log', e => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object/.test(e.text)) oops('words missing', e.text); });

const last = new Map(), sits = {};
function look() {
  const S = G.S;
  S.people.forEach(p => {
    const t = G.town(p.town), m = may(t), mine = own.get(p.id) || own.set(p.id, new Set(['leaf'])).get(p.id); if (p.at) return;
    const trip = p.guest && G.trip(p.guest), h = trip ? may(G.town(trip.home)) : m;
    /* what they came with stays theirs; what they put on here must have been here */
    [p.wear.id, p.head, p.feet].forEach(id => { if (!id || mine.has(id)) return; if (!m.has(id) && !h.has(id) && !(p.from === 'traveler' && S.tick - (p.arrived || 0) < 500)) oops('wears what cannot be there', p.name + ' in ' + t.name + ': ' + id); mine.add(id); });
    if (p.tool && G.INV[p.tool] && !m.has(p.tool) && !h.has(p.tool) && !p.armed) oops('holds what cannot be there', p.name + ' in ' + t.name + ': ' + p.tool + ', ' + (p.act || {}).label);
    const a = p.act; if (!a || last.get(p.id) === a) return; last.set(p.id, a); sits[a.type] = (sits[a.type] || 0) + 1;
    (a.steps || []).forEach(s => {
      const pr = s[0] === 'raise' ? G.byId(t.projects, s[1]) : s[0] === 'do' && (s[1] === 'finish' || s[1] === 'mark') ? G.byId(t.projects, s[2]) : null, id = s[0] === 'do' && s[1] === 'made' ? s[2] : pr && !pr.first ? pr.what : null; if (!id) return;
      if (!t.known[id]) { oops('makes what nobody there knows', p.name + ' in ' + t.name + ': ' + id); return; }
      const at = trip ? G.town(trip.home).known[id] : t.known[id], w = at && at.who; if (w && w.indexOf(p.id) < 0 && !(s[0] === 'raise' && trip && S.people.some(q => q !== p && !q.guest && q.town === t.id && q.act && q.act.project === pr.id && (!t.known[id].who || t.known[id].who.indexOf(q.id) >= 0))) /* a guest lends a hand to somebody of this town who can */ && !(s[0] === 'raise' && S.people.some(q => q !== p && w.indexOf(q.id) >= 0 && q.town === t.id))) oops('makes what only others can', p.name + ' in ' + t.name + ': ' + id + ', ' + s.join(' ') + ', ' + a.label + (pr ? ', idea of ' + (G.person(pr.by) || {}).name : '') + ', who ' + w.map(k => (G.person(k) || {}).name + ((G.person(k) || {}).town === t.id ? '' : ' (elsewhere)')).join(' ') + ', ' + t.known[id].how + ' ' + G.stamp(t.known[id].tick));
      if (trip && !G.knows(G.town(trip.home), id)) oops('a guest makes what is not known at home', p.name + ': ' + id);
    });
  });
  if (S.tick % 240 < 8) S.towns.forEach(t => {
    const m = may(t); for (const id in t.stock) if (!G.RAW[id] && !m.has(id)) oops('in the stores of ' + t.name + ' for no reason', id);
    S.builds.forEach(b => { if (b.town === t.id && !(G.PART && G.PART[b.k]) && b.k !== 'site' && b.k !== 'stock' && !(b.k === 'lamp' ? m.has('lantern') || m.has('light_bulb') : b.k === 'pole' ? m.has('telegraph') : m.has(b.k) || !G.item(b.k))) oops('stands where nobody could build it', t.name + ' ' + b.k); if (b.town === t.id && b.k === 'lamp' && b.state && !m.has('light_bulb')) oops('electric light where nobody knows it', t.name); });
    for (const id in t.known) {
      const e = t.known[id], f = S.firsts[id]; if (!f || !G.item(id) || !HOW[e.how] || !(e.tick <= S.tick) || typeof e.byName !== 'string' || !(e.n >= 0) || (e.how !== 'made' && !G.byId(S.towns, e.from))) oops('a page of the book cannot be read', t.name + ' ' + id + ' ' + JSON.stringify(e)); else if (f.tick > e.tick) oops('known before anybody was first', t.name + ' ' + id);
      if (e.who && (!e.who.length || e.who.some((k, i) => e.who.indexOf(k) !== i))) oops('nobody can do it, or somebody twice', t.name + ' ' + id);
    }
  });
}
const books = () => JSON.stringify([G.S.firsts, G.S.towns.map(t => [t.known, t.odd, t.lost, t.shelved, t.nextIdea, t.nextOwn, G.eraOf(t).id])]); let saves = 0;
function keep() { const a = G.pack(), k = books(); G.unpack(a); const b = G.pack(); saves++; if (a !== b) oops('a saved world is not the same'); if (books() !== k) oops('the books are not the same after opening'); if (JSON.parse(a).known) oops('the book of one town is kept twice'); last.clear(); }

G.S.flow = o.flow || G.C.LEAP; const t0 = Date.now(), end = G.inYears(o.years), start = G.date().year, few = {}; let n = 0, days = 0;
while (G.cal() < end && Date.now() - t0 < o.limit * 1000) {
  G.tick(); if (G.S.tick % 8 === 0) { note(); look(); }
  if (G.S.tick % 480 === 0) { days++; G.S.towns.forEach(t => { for (const id in t.known) if (t.known[id].who) { n++; few[id] = 1; } }); } if (G.S.tick % 5000 === 0) keep();
}
keep();
const S = G.S, all = Object.keys(S.firsts), inv = l => l.filter(k => G.INV[k]).length;
if (o.story) S.log.filter(e => /^(learn|lost)$/.test(e.kind) || (e.kind === 'new' && !e.big) || (e.kind === 'era' && /reached/.test(e.text))).slice(-o.story * 50).forEach(e => console.log(G.stamp(e.t).padEnd(16), e.kind.padEnd(6), e.text));
S.towns.forEach(t => {
  const k = Object.keys(t.known), only = G.onlyHere(t), lacks = all.filter(id => !t.known[id]), rare = k.filter(id => t.known[id].who), show = l => l.length ? l.slice(0, 14).map(name).join(', ') + (l.length > 14 ? ' and ' + (l.length - 14) + ' more' : '') : 'nothing';
  console.log(`\n${t.name}: ${S.people.filter(p => p.town === t.id).length} people, ${G.eraOf(t).name}, knows ${k.length} of ${all.length} (${inv(k)} of ${inv(all)} without those of their own).${S.towns.length > 1 ? `\n   Only here: ${show(only)}.\n   Lacks: ${show(lacks)}.` : ''}\n   Only few can: ${rare.length ? rare.slice(0, 14).map(id => name(id) + ' ' + t.known[id].who.length).join(', ') : 'nothing'}. Standing there and not understood: ${show(Object.keys(t.odd || {}))}. Forgotten: ${show(Object.keys(t.lost || {}))}.`);
});
const best = S.people.map(p => [p, G.skillsOf(p)]).filter(q => q[1].length).sort((a, b) => b[1].length - a[1].length).slice(0, 5);
console.log(`\nWhat only some people can do: ${best.map(([p, l]) => p.name + ' ' + l.map(name).join(', ')).join('; ') || 'nothing'}. On average ${(n / Math.max(1, days)).toFixed(0)} such things at a time.`);
console.log(`On its way: ${JSON.stringify(moves)}; ${Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(q => q.join(' ')).join(', ')}.`);
console.log(`Forgotten: ${lost.join('; ') || 'nothing'}.`);
console.log(`${start} to ${G.stamp()}, ${S.people.length} people, ${S.towns.length} towns, ${all.length} things in the world, ${saves} times saved and opened, ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
if (o.save) fs.writeFileSync(o.save, JSON.stringify(G.pack()));
console.log(bad.size ? [...bad].map(q => 'WRONG: ' + q.join(' | ')).join('\n') : 'Nobody makes, builds, wears or uses what cannot exist there, and saving changes nothing.'); process.exitCode = bad.size ? 1 : 0;
