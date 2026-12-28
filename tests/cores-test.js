/* One world on several cores: js/50-together.js, js/helper.js, design/CORES.md.   node tests/cores-test.js [part=text,same,events,field,twice,broken,save] [world=w1] [from=file]
   Helpers are worker threads here (tests/crew-node.js) and run the same js/helper.js as in the page. At the beginning of every span each copy counts its world into one number, and all have to agree. */
'use strict';
const assert = require('assert'), crew = require('./crew-node.js'), G = crew.logic(), o = { part: 'text,same,events,field,twice,broken,save', world: 'w1' }; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); if (i > 0) o[a.slice(0, i)] = a.slice(i + 1); });
const PART = {}, only = o.part.split(','), T = G._.together, start = (w, flow) => { G.unpack(crew.world(w)); G.S.flow = flow || 1; while (!G._.canPart()) G.tick(); }, cpu = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1000; };
const copyOf = () => { const w = G._.atOnce(G._.written()); return JSON.parse(JSON.stringify(w.parts)).reduce((a, x) => (a.parts.push(x), a), { parts: [], rows: w.rows.map(r => r.slice()), focus: w.focus }); };

/* Where two worlds differ, for whoever has to find out why. */
const LEFT = /^(map|nodes|animals|stock|projects|known|shelved|sky|tick|rng|next|woeRng)$/, apart = (a, b) => { const out = [], go = (x, y, p) => { if (out.length > 7 || x === y || (x !== x && y !== y)) return; if (!x || !y || typeof x !== 'object' || typeof y !== 'object' || (Array.isArray(x) && x.length !== y.length)) { const w = v => String(JSON.stringify(v)).slice(0, 90); out.push(p + ': ' + w(x) + ' | ' + w(y)); return; } new Set(Object.keys(x).concat(Object.keys(y))).forEach(k => go(x[k], y[k], p + '.' + k)); }; Object.keys(Object.assign({}, a, b)).forEach(k => { if (!LEFT.test(k)) go(a[k], b[k], k); }); return out; };
/* The difference, and putting it on another world, with everything a world has in it. */
PART.text = () => {
  start(o.world); const A = G.S; G._.atOnce(G._.remember()); const ma = T.memory(); G._.readWritten(copyOf()); const B = G.S, name = G.sameness(); G._.atOnce(G._.remember()); const mb = T.memory(); G.S = A; T.swap(ma); assert.strictEqual(G.sameness(), name, 'written and read, it is the same world'); G.emit('loaded'); G.enterTown(A.towns[0]);
  const both = what => { T.swap(ma); G.S = A; const q = G._.atOnce(G._.changes(true)); G.agreed(); const h = G.sameness(); T.swap(mb); G.S = B; G._.atOnce(G._.adding(JSON.parse(q.text))); G.agreed(); B.tick = A.tick; const same = G.sameness() === h; if (!same) { const x = {}, y = {}; G.sameness(y); G.S = A; G.sameness(x); console.log(what + ': ' + Object.keys(Object.assign({}, x, y)).filter(k => x[k] !== y[k]).join(', ') + '\n   ' + apart(A, B).join('\n   ')); } T.swap(ma); G.S = A; assert(same, what + ': not the same world'); return q.text; };
  assert.strictEqual(both('nothing'), '[]', 'nothing has changed, and nothing is told');
  const S = A, p = S.people[3], L = S.towns[1]; /* by hand, one of everything */
  p.need.food += 0.123456789012345; both('a number'); p.brandnew = { a: [1, 2, { b: 3 }], c: null, d: 'x\u2019"' }; both('something new'); delete p.brandnew; both('something gone'); p.kids.push(4711); both('one more in a short list'); p.kids.pop(); both('one less');
  S.people.push(S.people.shift()); both('another order'); const gone = S.builds.splice(5, 2); both('two gone from the middle'); S.builds.unshift(gone[0]); both('one at the beginning'); S.builds.sort((a, b) => b.id - a.id); both('sorted'); S.builds.push(Object.assign({}, gone[1], { id: 999001, more: [[1, 2], [3]] })); both('one at the end');
  L.map.seen[100] ^= 1; L.map.wear.fill(7, 500, 900); both('the land'); S.log.push({ t: S.tick, kind: 'note', text: 'One more.', who: [], what: null, big: false }); S.log.splice(0, 1); both('the chronicle'); S.log = S.log.filter((e, i) => i % 3); both('a shorter chronicle'); p.act = p.act ? null : { type: 'idle', steps: [['pose', 'stand', 6]], i: 0, n: 0 }; both('doing something else'); p.act = { type: 'idle', label: 'x', steps: [['pose', 'sit', 9]], i: 0, n: 0, set: { a: undefined } }; both('and something else again');
  S.fresh1 = { deep: { deeper: [] } }; S.fresh2 = [1, 2]; both('something the world never had'); delete S.fresh1; S.fresh2 = { now: 'a thing' }; both('and not anymore'); L.stock = Object.assign({}, L.stock, { stick: 3.5 }); both('a list copied and put back'); delete L.map; { const m = B.towns[1].map, c = {}; for (const k in m) c[k] = ArrayBuffer.isView(m[k]) ? m[k].slice() : Array.isArray(m[k]) ? m[k].slice() : m[k]; L.map = c; } /* arrays of its own: two worlds that share one would change each other */ both('the same again');
  let kb = 0, t = cpu(); for (let d = 0; d < 6; d++) { for (let i = 0; i < 480; i++) G.tick(); kb += both('day ' + (d + 1)).length; } console.log('text: 20 kinds of change by hand and six days as they come, ' + Math.round(kb / 6144) + ' KB a day, ' + S.people.length + ' people.');
};
/* Whoever lives what: after every span all copies have the same world, and hardly anything was done twice. */
PART.same = async () => {
  for (const [w, helpers, flow, span, spans, steps] of [[o.world, 3, 1, 480, 5], [o.world, 2, 1, 120, 9], ['f7', 2, G.C.LEAP, 480, 7], [o.world, 3, 1, 60, 11, 8]]) {
    G.C.STEPS = steps || 1;                                                     /* a long day: several steps for each tick */
    start(w, flow); const before = G._.clashed, t0 = G.S.tick, c = crew.start(helpers, { span, check: true }); await crew.spans(c, spans); await crew.stop(c); assert(!c.crew.broken, c.crew.broken); assert(!c.crew.odd, c.crew.odd); assert(G.S.tick % span === span - 1, 'a span ends where it should');
    const n = G._.clashed - before; assert(n <= spans * (flow > 1 ? 3 : 2), n + ' things were done by two copies in ' + spans + ' spans'); console.log('same: ' + w + ', ' + helpers + ' helpers, ' + spans + ' spans of ' + span + ' ticks, ' + (flow > 1 ? 'years flying by' : 'day by day') + ': the same world every time, ' + n + ' clashes.');
  }
};
/* A war with a siege, births and deaths, people who move, new towns, disasters, fights in the street, in the middle of a span. */
PART.events = async () => {
  const seen = {}, count = k => { seen[k] = (seen[k] || 0) + 1; }; let clashes = 0, days = 0;
  for (const [w, spans, flow, set] of [['f1', 14, G.C.LEAP], ['f7', 8, 1, S => { S.woeAt = undefined; const t = S.towns[2]; G._woes && G._woes.begin ? G._woes.begin('flood', t, { force: 4 }) : 0; }], ['w66', 10, G.C.LEAP]]) {
    start(w, flow); const S = G.S; if (set) set(S); const t0 = S.tick, was = { people: new Set(S.people.map(p => p.id)), gone: S.gone.length, towns: S.towns.length }, c = crew.start(2, { check: true, before: () => { S.frays.forEach(() => count('street fights')); S.trips.forEach(t => { if (t.why === 'war') count('bands on the way or fighting'); if (t.to && t.st === 'stay') count('guests'); if (t.why === 'settle') count('settlers'); }); (S.woe || []).forEach(() => count('disasters')); } });
    await crew.spans(c, spans); await crew.stop(c); assert(!c.crew.broken, c.crew.broken); assert(!c.crew.odd, w + ': ' + c.crew.odd); S.people.forEach(p => { if (!was.people.has(p.id)) count('born'); }); for (let i = was.gone; i < S.gone.length; i++) count('died'); for (let i = was.towns; i < S.towns.length; i++) count('towns founded'); clashes += G._.clashed; G._.clashed = 0; days += spans;
    S.people.forEach(p => { assert(G.byId(S.towns, p.town), p.name + ' lives nowhere'); if (p.at) assert(G.trip(p.at), p.name + ' is on a journey that does not exist'); ['food', 'joy', 'rest', 'water'].forEach(k => assert(p.need[k] >= 0 && p.need[k] <= 100, p.name + ': ' + k + ' ' + p.need[k])); }); const ids = new Set(); S.people.concat(S.gone, S.builds, S.trips).forEach(x => { assert(!ids.has(x.id), 'the number ' + x.id + ' was given twice'); ids.add(x.id); }); G.pack();
  }
  console.log('events: ' + Object.keys(seen).map(k => seen[k] + ' ' + k).join(', ') + ', in ' + days + ' days; ' + clashes + ' clashes, always the same world.');
};
/* A band that is seen from a tower and met on the road: js/49-meeting.js. Nobody may be in two places, whoever lives which town. */
PART.field = async () => {
  const seen = {}, on = e => { seen[e.what] = (seen[e.what] || 0) + 1; }; let odd = 0, days = 0; G.on('field', on);
  for (const [w, from, to] of [['y91b', 'The Garden', 'Goldmead'], ['f7', 'Windhollow', 'Newhearth'], ['y91a', 'The Garden', 'Farlight']]) {
    start(w, 1); const S = G.S, a = S.towns.find(t => t.name === from), b = S.towns.find(t => t.name === to), tie = G.tie(a, b); Object.keys(S.ties).forEach(k => { S.ties[k].war = null; }); if (!tie.row) G.politics.quarrel(tie, 'goat', { a: from, b: to }, 0.5); G.politics.war.declare(tie, a, b, 'x'); tie.war.next = S.tick; b.tactic = { k: 'road', by: 0, name: '', until: S.tick + 9999 };
    [a, b].forEach(t => S.builds.push({ id: G.id(), k: 'watchtower', x: t.camp.x + 6, y: t.camp.y + 5, w: 2, h: 2, tick: S.tick, by: null, v: 0.5, state: 0, town: t.id })); G.buildsChanged(); const c = crew.start(2, { span: 120, check: true }); await crew.spans(c, 26); await crew.stop(c); assert(!c.crew.broken, c.crew.broken); assert(!c.crew.odd, w + ': ' + c.crew.odd); days += 6.5;
    const at = {}; S.trips.forEach(t => { if (!t.inn) t.crew.forEach(id => { assert(!at[id], (G.person(id) || {}).name + ' is on two journeys'); at[id] = t.id; }); }); S.people.forEach(p => { if (p.at) assert(at[p.id] === p.at, p.name + ' is on a journey, and not among those who are'); }); G.pack();
  }
  const l = Object.keys(seen); assert(seen.news && seen.out && seen.over, 'nobody was met: ' + JSON.stringify(seen)); console.log('field: ' + l.map(k => k + ' ' + seen[k]).join(', ') + ', in ' + days + ' days, always the same world.');
};
/* The same towns in the same hands give the same world, however fast each core is. */
PART.twice = async () => {
  const fixed = (copies) => { const out = Array.from({ length: copies }, () => ({})), g = G._.groups(); g.page.forEach(id => { out[0][id] = 1; }); g.rest.forEach((ids, i) => ids.forEach(id => { out[1 + i % (copies - 1)][id] = 1; })); return out; }, got = [];
  for (let i = 0; i < 2; i++) { start(o.world, i ? 1 : 1); const c = crew.start(2, { shares: fixed }); await crew.spans(c, 4); await crew.stop(c); got.push(G.sameness()); } assert.strictEqual(got[0], got[1], 'twice the same, and two different worlds'); console.log('twice: the same people in the same hands live the same four days twice.');
};
/* A helper that dies in the middle of a day, and one that says nothing anymore. */
PART.broken = async () => {
  for (const how of ['die', 'hang']) {
    start(o.world); const t0 = G.S.tick, c = crew.start(2, {}); await crew.spans(c, 2); const n = G.S.people.length, day = Math.floor(G.S.tick / 480), was = c.crew.hear; let done = false; c.patience = 1500; c.crew.hear = (i, m) => { if (i === 1 && !done) return; was(i, m); }; c.workers[0].postMessage({ do: how }); await crew.spans(c, 2); done = true;
    assert(c.crew.broken, 'nobody has noticed'); assert(!G.mine, 'the page has everything again'); assert(G.S.tick % 480 === 479 && Math.floor(G.S.tick / 480) === day + 1, 'the day was lived to its end: ' + G.S.tick % 480); await crew.stop(c); for (let i = 0; i < 700; i++) G.tick(); assert(G.S.people.length >= n - 3); console.log('broken: a helper that ' + (how === 'die' ? 'dies' : 'says nothing anymore') + ' (' + c.crew.broken + '), and everybody goes on living on one core.');
  }
};
/* Kept while helpers are at work, opened again, and carried on. */
PART.save = async () => {
  start(o.world); const c = crew.start(2, { check: true }); let text = null; await crew.spans(c, 3, c => { if (c.spans === 2) text = G.pack(); }); await crew.stop(c); assert(!c.crew.odd, c.crew.odd); const t = G.S.tick; G.unpack(text); assert.strictEqual(G.S.tick, t - 480); assert(!G.mine && G.idStep === 1); for (let i = 0; i < 600; i++) G.tick();
  const d = crew.start(1, { check: true }); await crew.spans(d, 2); let mid = 0; d.crew.rest = false; await crew.stop(d); assert(!d.crew.odd, d.crew.odd); console.log('save: kept between two days, opened again, and shared out once more.');
};
(async () => { for (const k of Object.keys(PART)) if (only.includes(k)) await PART[k](); console.log('Many cores, one world.'); process.exit(0); })().catch(e => { console.error(e.stack.split('\n').slice(0, 5).join('\n')); process.exit(1); });
