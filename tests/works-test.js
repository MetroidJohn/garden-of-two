/* Great works that begin with a dream.   node tests/works-test.js                 what notes mean, a young world, every kind of work, a poor town (about half a minute)
   node tests/works-test.js from=save.txt years=5 [towns=2] [flow=1] [limit=50] [pick=3] ["notes=a wall;a tower"] [log=1]            what becomes of notes in a world that has been kept */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { seed: 4, first: 4, years: 5, limit: 40, towns: 1, pick: 0 };
process.argv.slice(2).forEach(a => { const i = a.indexOf('='), v = a.slice(i + 1); o[a.slice(0, i)] = isNaN(+v) || v === '' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const load = text => { const q = JSON.parse(text); G.unpack(typeof q === 'string' ? q : text); }, sum = l => l.reduce((a, b) => a + b, 0);

/* ---------------------------------------------------------------- what is always true */
const bad = new Set(), wrong = new Set(), t0 = Date.now();
G.on('thought', e => words(e.text + ' ' + (e.then || ''))); G.on('work', e => words(e.work.name));
function words(s) { if (/undefined|NaN|\{|\}|  |\u2014|!|\[object|\bnull\b/.test(s)) bad.add(s.slice(0, 160)); }
/* Whatever a piece is made of has really been carried there from the stores. */
let pieces = 0; const complete = G._.pieceDone;
G._.pieceDone = function (pr, p) { const it = G.item(pr.what); if (!G.testing) { pieces++; for (const k in it.uses) if (!((pr.have || {})[k] >= it.uses[k])) wrong.add(pr.what + ' was finished with ' + ((pr.have || {})[k] || 0) + ' of ' + it.uses[k] + ' ' + k); } return complete(pr, p); };
function invariants() {
  const S = G.S, seen = {};
  (S.works || []).forEach(w => {
    if (w.k !== 'more') (w.parts || []).forEach((q, i) => {
      if (q.done >= 1 && !q.build && !/sapling|^dig$/.test(q.k)) wrong.add(w.name + ': piece ' + i + ' (' + q.k + ') is done, but stands nowhere');
      if (q.build && !w.finished) { const l = S.builds.filter(b => b.id === q.build); if (l.length > 1) wrong.add(w.name + ': piece ' + i + ' stands ' + l.length + ' times'); if (seen[q.build]) wrong.add(w.name + ': two pieces are the same building'); seen[q.build] = 1; }
    });
    if (w.state === 'building') { const l = S.projects.filter(q => q.work === w.id); l.forEach(q => { if (!w.parts[q.part]) wrong.add(w.name + ': works on a piece that does not exist'); if (q.site && S.builds.filter(b => b.id === q.site).length !== 1) wrong.add(w.name + ': a site is missing'); }); if (new Set(l.map(q => q.part)).size !== l.length) wrong.add(w.name + ': two jobs for one piece'); }
  });
  S.projects.forEach(q => { if (q.work && !S.works.some(w => w.id === q.work && w.state === 'building')) wrong.add('a job without its work: ' + q.what); });
  for (const t of S.towns) for (const k in t.stock || {}) if (t.stock[k] < 0) wrong.add('less than nothing of ' + k);
}
/* Everybody can get to the middle of their town, and the middle to the edge of the land. */
function trapped() {
  const S = G.S, l = [];
  S.towns.forEach(t => { const w = (S.works || []).some(q => q.town === t.id && q.parts && q.parts.length); if (!w) return; G.enterTown(t); const c = t.camp;
    G.folk().forEach(p => { if (!p.in && !p.at && G.canStand(p.x, p.y) && G.path(p.x, p.y, { x: c.x - 2, y: c.y - 2, w: 5, h: 5, near: 1 }) === null) l.push(p.name + ' in ' + t.name); }); });
  return l;
}
/* Saved and loaded: the same world, and it lives on. */
function kept() { const a = JSON.stringify(G.pack()); load(a); const b = JSON.stringify(G.pack()); if (a !== b) { let i = 0; while (a[i] === b[i]) i++; wrong.add('not the same after loading: ' + a.slice(Math.max(0, i - 60), i + 40) + ' <> ' + b.slice(Math.max(0, i - 60), i + 40)); } }

/* ---------------------------------------------------------------- 1. what notes mean */
const NOTES = { wall: ['build a wall around the town', 'biuld a wal aroud teh town', 'please protect the village with a fence', 'fortify the town', 'I think a wall would help against the wolves', 'WALL!!!', 'put up a fence around the village so the boars stay out'],
  square: ['We need a town square where everyone can meet', 'pave the middle of the village'], avenue: ['plant trees along the path', 'more trees'], orchard: ['apple trees would be nice', 'plant an orchard'], garden: ['plant some flowers', 'Wouldnt it be lovely to have a garden full of roses', 'make a park'],
  lamps: ['put lamps along the road', 'light up the streets at night'], tower: ['a tower to see far', 'build a tower so high you can touch the clouds', 'build a castle', 'build a treehouse'], monument: ['build a monument so nobody forgets', 'build a pyramid', 'build a giant spoon'], statue: ['you should make a big statue of Wren', 'make a statue of yourself', 'a statue of a goat'],
  hall: ['build a great hall for everybody', 'a house where we can all sit together', 'build a stadium'], steps: ['stone steps down to the water', 'make a swimming pool'], road: ['id like a road to the river', 'a path to the next town'], fountain: ['how about a fountain in the square?', 'foutain'],
  'more school': ['build a school next to the river'], 'more bridge': ['you need a bridge'], 'more well': ['another well please'], 'more granary': ['build a barn for all that grain'], 'more home': ['make more houses', 'houses!'], any: ['build something big'], 'stop wall': ['stop building the wall'],
  nothing: ['be kind to each other', 'go to the MOON!', 'make friends with the others', 'you are a tower of strength', 'the garden is pretty', 'fix the wall of your hut', 'build trust', 'cut down the old tree', 'make soup'] };
function meaning() {
  let n = 0, miss = 0; const p = G.S.people[0]; for (const want in NOTES) for (const s of NOTES[want]) {
    const w = G.readWish(s, p), got = !w ? 'nothing' : (w.stop ? 'stop ' : '') + w.k + (w.what ? ' ' + w.what : ''), ok = want === 'nothing' ? !w : got.indexOf(want) >= 0; n++; if (!ok) miss++;
    console.log((ok ? '  ' : 'X ') + s.padEnd(62) + got + (w && w.odd ? ' (nearest thing to a ' + w.odd + ')' : ''));
  }
  assert.strictEqual(miss, 0, miss + ' of ' + n + ' notes misunderstood'); console.log(n + ' notes understood\n');
}

/* ---------------------------------------------------------------- 2. notes, and the years after */
const WISHES = 'build a wall around the town;make a statue of Wren;a tower to see far;plant flowers by the water;build a bridge;a road to the river;build a school;a fountain;pave a square;you need lamps at night';
function dream(list) {
  const S = G.S, given = [], towns = S.towns.slice().sort((a, b) => S.people.filter(p => p.town === b.id).length - S.people.filter(p => p.town === a.id).length).slice(0, o.towns);
  list.split(';').forEach((text, i) => { const t = towns[i % towns.length], l = S.people.filter(p => p.town === t.id && !p.at && !p.guest && G.age(p) >= 16 && !given.some(g => g.id === p.id)), p = l[(i * 5 + o.pick) % (l.length || 1)]; if (p && G.sendDream(p, text)) given.push({ id: p.id, name: p.name, town: t.name, text, at: G.cal() }); });
  return given;
}
function live(years, limit, saves) {
  const end = G.inYears(years), t1 = Date.now(); let n = 0, seen = G.S.log.length, stuck = {}, next = 500; while (G.cal() < end && Date.now() - t1 < limit * 1000) {
    G.tick(); n++; const S = G.S; if (S.log.length !== seen) { S.log.slice(Math.min(seen, S.log.length)).forEach(e => { if (e.kind === 'work' || e.kind === 'note') words(e.text); if (o.log && e.kind === 'work') console.log('    ' + G.stamp(e.t) + '  ' + e.text); }); seen = S.log.length; }
    if (n >= next) { next += 700; invariants(); const l = trapped(); l.forEach(k => { stuck[k] = (stuck[k] || 0) + 1; if (stuck[k] > 2) wrong.add('shut in or out: ' + k); }); Object.keys(stuck).forEach(k => { if (!l.includes(k)) delete stuck[k]; }); if (saves && n % 3 === 0) { kept(); seen = G.S.log.length; } }
  }
  invariants(); return n;
}
function table(given) {
  let done = 0; const S = G.S; given.forEach(g => {
    const l = (S.works || []).filter(w => w.by === g.id && w.text === g.text.slice(0, 140)), w = l[l.length - 1]; if (!w) { console.log('  ' + g.text.padEnd(32) + g.name.padEnd(9) + 'has not dreamed of it yet, or it joined another wish'); return; }
    const p = w.parts || [], st = w.finished !== null ? 'done' : w.state, yr = t => ((t - w.since) / 1).toFixed(0); if (w.finished !== null || w.state === 'building') done++;
    console.log('  ' + g.text.padEnd(32) + g.name.padEnd(9) + (w.k + (w.what ? ' ' + w.what : '')).padEnd(14) + (st + (w.alone ? ', alone' : '')).padEnd(18) + (p.length ? sum(p.map(q => q.done >= 1 ? 1 : 0)) + '/' + p.length + ' pieces' : w.note || '').padEnd(16) + (w.refused ? 'refused ' + w.refused + ' times' : '') + (w.heir ? ' goes on under ' + (G.person(w.heir) || {}).name : ''));
  });
  console.log('  ' + done + ' of ' + given.length + ' built or being built. ' + G.S.people.length + ' people, ' + Object.keys(G.S.known).length + ' inventions, ' + pieces + ' pieces finished\n'); return done;
}

/* ---------------------------------------------------------------- 3. every kind of work, piece by piece, with somebody trying to get home after each of them */
function everything(m) {
  const S = G.S, t = S.towns[0], c = t.camp; G.testing = 1; G.enterTown(t); let shut = 0, n = 0; const out = [], folk = G.folk().filter(p => G.age(p) >= 14);
  ['build a wall around the town', 'a town square', 'an avenue of trees', 'an orchard', 'a flower garden', 'lamps along the paths', 'a tall tower', 'a big monument', 'a statue of Wren', 'a great hall', 'steps at the water', 'a road to the river', 'a fountain'].forEach((text, i) => {
    const p = folk[i % folk.length], w = G._.wishFromDream(p, text); assert(w, text); w.m = m; w.state = 'building'; w.began = S.tick; w.alone = 0; w.parts = G._works.planFor(w); const all = w.parts.length; let guard = 0; if (!all) { out.push(w.k + ' has no place'); G._works.end(w, 'room', true); return; }
    while (w.state === 'building' && guard++ < 600 && w.parts.some(q => q.done < 1)) {
      w.next = 0; let pr = S.projects.filter(q => q.work === w.id)[0]; if (!pr) { G._works.next(w, p); pr = S.projects.filter(q => q.work === w.id)[0]; } if (!pr) break; if (!G.workStart(p, pr, {})) { guard += 3; continue; }
      const q = w.parts[pr.part]; if (!q) continue; if (!q.build || q.done < 1) { const old = S.builds.find(b => b.id === q.build), b = old || { id: G.id(), k: 'site', what: pr.what, x: q.x, y: q.y, w: q.w, h: q.h, done: 0, tick: S.tick, by: p.id, v: 0.5, state: 0, town: t.id }; if (!old) S.builds.push(b); pr.site = b.id; G.workMarked(pr, b); G.buildsChanged(); G._.pieceDone(pr, p); n++; }
      G.folk().forEach(z => { if (!z.in && G.canStand(z.x, z.y) && G.path(z.x, z.y, { x: c.x - 2, y: c.y - 2, w: 5, h: 5, near: 1 }) === null) shut++; });
    }
    out.push(w.k + ' ' + w.parts.filter(q => q.done >= 1).length + '/' + w.parts.length);
  });
  G.testing = 0; invariants(); console.log('in ' + (m === 'w' ? 'wood' : 'stone') + ', ' + n + ' pieces: ' + out.join(', ') + '\n  shut in or out: ' + shut + ' times\n'); assert.strictEqual(shut, 0);
}

/* ---------------------------------------------------------------- */
if (o.from) { load(fs.readFileSync(o.from, 'utf8')); G.S.flow = o.flow || G.C.LEAP; console.log(G.stamp() + ', ' + G.S.people.length + ' people'); const l = dream(o.notes || WISHES), n = live(o.years, o.limit, o.saves); console.log('\n' + G.stamp() + ' after ' + n + ' ticks'); table(l); if (o.keep) fs.writeFileSync(o.keep, JSON.stringify(G.pack())); }
else {
  G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); meaning(); G.S.flow = G.C.LEAP;
  while (G.cal() < G.C.YEAR * G.C.DAY * o.first && G.cal() < 1e9) G.tick(); console.log('a young world, ' + G.stamp() + ', ' + G.S.people.length + ' people'); const l = dream(o.notes || WISHES); live(o.years, o.limit * 0.5, true); console.log(G.stamp()); table(l);
  /* The same town with a dozen more people and everything one needs to know, first in wood and then in stone. */
  const young = JSON.stringify(G.pack()); ['w', 's'].forEach(m => { load(young); const S = G.S, t = S.towns[0], c = t.camp; G.enterTown(t); G._works.end && S.works.slice().forEach(w => { if (w.finished === null) G._works.end(w, 'faded', true); }); while (G.folk().length < 14) { const p = G.newPerson({ sex: G.folk().length % 2 ? 'f' : 'm', age: 20 + G.folk().length, x: c.x + 1, y: c.y + 2, town: t.id }); if (S.people.indexOf(p) < 0) S.people.push(p); } everything(m); });
  /* Nothing in the stores, no know-how to speak of, two people. */
  G.newWorld({ seed: 5 * 7919, her: 'Wren', him: 'Ash' }); G.S.flow = G.C.LEAP; const p = G.S.people[0]; for (let i = 0; i < 900; i++) G.tick(); const w = G._.wishFromDream(p, 'build a wall around the town'); assert(w); w.state = 'agreed'; w.next = 0; for (const k in G.S.stock) if (!(G.RAW[k] || {}).food) G.S.stock[k] = 0; live(2, 8, true); console.log('two people who said yes to a wall: ' + w.k + ', ' + (G.S.works.find(q => q.id === w.id) || w).state + ', ' + ((G.S.works.find(q => q.id === w.id) || w).note || 'nothing in the way') + ', ' + G.S.people.length + ' people');
}
wrong.forEach(s => console.log('X ' + s)); bad.forEach(s => console.log('X text: ' + s));
assert.strictEqual(wrong.size + bad.size, 0); console.log('All good. ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
