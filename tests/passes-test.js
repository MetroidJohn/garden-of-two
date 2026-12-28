/* Ways through the mountains.   node tests/passes-test.js [seed=5] [years=7]          notes, one tile, a pass and a tunnel in a young world from the wish to the first traveler, a landslide, a stretch day by day (about 40 s)
   node tests/passes-test.js from=save.txt town=Stillwater years=5 [kind=tunnel] [flow=1] [limit=50] [keep=out.txt]      the same near a town of a world that has been kept: does it need a way, and what becomes of it */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { seed: 5, years: 7, limit: 20 };
process.argv.slice(2).forEach(a => { const i = a.indexOf('='), v = a.slice(i + 1); o[a.slice(0, i)] = isNaN(+v) || v === '' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const load = text => { const q = JSON.parse(text); G.unpack(typeof q === 'string' ? q : text); }, P = G.P, X = G._.passes, t0 = Date.now(), wrong = new Set(), bad = new Set();
const words = s => { if (/undefined|NaN|\{|\}|  |\u2014|!|\[object|\bnull\b/.test(s)) bad.add(s.slice(0, 180)); };
G.on('thought', e => words(e.text + ' ' + (e.then || '')));

/* ---- what has to be true all the time ---- */
function invariants() {
  const S = G.S; (S.passes || []).forEach(q => {
    q.tiles.forEach(c => {
      const dug = c[2] === 1, own = X.owner(c[0], c[1]), k = P.tile(c[0], c[1]);
      if (c[2] !== 3 && k !== (dug && q.k === 'pass' ? G.T.GRAVEL : G.T.CLIFF)) wrong.add(q.name + ': tile ' + c + ' looks like ' + k);
      if (G.cutAt(c[0], c[1]) !== dug) wrong.add(q.name + ': cutAt is wrong at ' + c); if (G.passAt(c[0], c[1]) !== q) wrong.add(q.name + ': passAt is wrong at ' + c);
      if (own) { G.enterTown(own); const x = P.dx(P.wrap((own.cx || 0) * P.CW), c[0]), y = c[1] - (own.cy || 0) * P.CH; if (c[2] === 1 && !G.canStand(x, y)) wrong.add(q.name + ': one cannot walk at ' + c); if (c[2] === 0 && G.canStand(x, y)) wrong.add(q.name + ': one can walk through the rock at ' + c); }
    });
    if (q.done && !q.shut && X.left(q)) wrong.add(q.name + ' is open, but not dug'); const w = G.workById(q.work); if (w && w.state === 'building' && !q.again && w.parts.filter(z => z.k === 'dig' && z.done < 1).length !== X.left(q)) wrong.add(q.name + ': the plan and the rock do not agree');
  });
  S.people.forEach(p => { if (!p.at && G.town(p.town) && !(p.x >= 0 && p.x <= P.CW && p.y >= 0 && p.y <= P.CH)) wrong.add(p.name + ' is nowhere'); });
}
function kept() { const a = JSON.stringify(G.pack()); load(a); const b = JSON.stringify(G.pack()); if (a !== b) { let i = 0; while (a[i] === b[i]) i++; wrong.add('not the same after loading: ' + a.slice(Math.max(0, i - 60), i + 40) + ' <> ' + b.slice(Math.max(0, i - 60), i + 40)); } }
function live(years, limit, saves, until) {
  const end = G.inYears(years), t1 = Date.now(); let n = 0, seen = G.S.log.length, next = 400, dug = 0, last = ''; G.S.log.length;
  while (G.cal() < end && Date.now() - t1 < limit * 1000) {
    G.tick(); n++; const S = G.S; if (S.log.length !== seen) { S.log.slice(Math.min(seen, S.log.length)).forEach(e => { if (e.kind === 'work') { words(e.text); if ((S.passes || []).some(q => e.text.toLowerCase().includes(q.name.toLowerCase())) || /mountain|rock/.test(e.text)) console.log('    ' + G.stamp(e.t) + '  ' + e.text); } }); seen = S.log.length; }
    if (n >= next) { next += 900; invariants(); if (saves) { kept(); seen = G.S.log.length; } if (until && until()) break; }
  }
  invariants(); return n;
}
const say = q => '  ' + G.cap(q.name) + ', a ' + q.k + ' from ' + q.ends[0] + ' to ' + q.ends[1] + ': ' + G._.passWords(q);

/* ---- 1. notes ---- */
const NOTES = { pass: ['make a pass through the mountains', 'cut a way through the hills', 'blast a hole through the rock', 'build a road over the mountain', 'dig trough the montain', 'a passage through the cliffs would be nice', 'move the mountain away'], tunnel: ['dig a tunnel through the mountain', 'tunnel!', 'we should dig under the mountain', 'you need a tunnel to the other side'], 'stop tunnel': ['dont dig a tunnel'], other: ['dig a well', 'walk over the hills', 'look at the mountain', 'dig a mine in the mountain', 'the rock is pretty', 'climb the mountain'] };
function notes() { let n = 0; for (const want in NOTES) for (const s of NOTES[want]) { const w = G.readWish(s, G.S.people[0]), got = !w ? 'other' : (w.stop ? 'stop ' : '') + (/^(pass|tunnel)$/.test(w.k) ? w.k : 'other'); n++; if (got !== want) wrong.add('"' + s + '" was read as ' + got); } console.log(n + ' notes about mountains read'); }

/* ---- 2. a pass and a tunnel near a town ---- */
function grow(first) { G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' }); G.S.flow = G.C.LEAP; while (G.cal() < G.C.YEAR * G.C.DAY * first) G.tick(); const t = G.S.towns[0], c = t.camp; G.enterTown(t); while (G.folk().length < 13) { const p = G.newPerson({ sex: G.folk().length % 2 ? 'f' : 'm', age: 19 + G.folk().length, x: c.x + 1, y: c.y + 2 }); p.town = t.id; if (G.S.people.indexOf(p) < 0) G.S.people.push(p); if (G.folkChanged) G.folkChanged(); }
  ['hand_axe', 'cord', 'basket', 'torch', 'stone_axe', 'stone_pick', 'lean_to', 'lever'].forEach(k => { if (!t.known[k]) t.known[k] = { tick: G.S.tick, by: t.id, byName: 'Wren', n: 1, how: 'own' }; }); t.stock.stone_pick = 3; t.stock.log = 20; t.stock.stick = 30; return t; }          // a town that has picks
function wish(t, text) {
  G.enterTown(t); const p = G.folk().filter(p => G.age(p) >= 18 && G.age(p) < 50 && !G.workOf(p))[0], w = G._.wishFromDream(p, text); assert(w, text); console.log('  "' + text + '", ' + p.name + ' in ' + t.name + ': ' + w.name + (w.line ? ', ' + w.line.rock + ' steps of rock' : '')); return w;
}
if (o.from) {
  load(fs.readFileSync(o.from, 'utf8')); G.S.flow = o.flow || G.C.LEAP; const t = G.S.towns.filter(t => t.name === o.town)[0] || G.S.towns[0], need = X.needOf(t); console.log(G.stamp() + ', ' + G.S.people.length + ' people. ' + t.name + (need ? ' would save ' + Math.round(need.save) + ' steps on the way to ' + (need.to ? need.to.name : 'the stones') : ' does not need a way through the mountains'));
  const w = o.kind || !need ? wish(t, 'dig a ' + (o.kind || 'tunnel') + ' through the mountain') : (G.enterTown(t), G.wishFromNeed(G.folk().filter(p => G.age(p) >= 18 && G.age(p) < 50 && !G.workOf(p) && !p.at)[0], need.line.k, { to: need.to ? { town: need.to.id, name: need.to.name } : null, need: { to: need.to && need.to.id }, line: need.line }, 'Looked at the mountain.')); const id = w.id; w.ripe = 90; w.want = 90;
  const n = live(o.years, 50, o.saves); console.log(G.stamp() + ' after ' + n + ' ticks, ' + G.S.people.length + ' people. The wish: ' + (G.workById(id) || {}).state); G.S.passes.forEach(q => console.log(say(q))); if (o.keep) fs.writeFileSync(o.keep, JSON.stringify(G.pack()));
} else {
  let t = grow(8); notes(); const young = JSON.stringify(G.pack());
  for (const text of ['make a pass through the mountains', 'dig a tunnel through the mountain']) {
    load(young); t = G.S.towns[0]; const w = wish(t, text), id = w.id, l = w.line, stone = t.stock.stone || 0; if (!l) { wrong.add('no place found for ' + text); continue; } G.enterTown(t); const c = t.camp, q0 = { x: l.b[0], y: l.b[1] }, before = l.b[1] >= 0 ? G.stepsTo(q0.x, q0.y) : Infinity;
    w.state = 'agreed'; w.next = 0; w.want = 95; const n = live(o.years, o.limit, true, () => G.S.passes[0] && G.S.passes[0].used), q = G.S.passes[0]; if (!q) { wrong.add('nothing was begun: ' + text + ' ' + G.workById(id).note); continue; }
    console.log(G.stamp() + ' after ' + n + ' ticks\n' + say(q)); if (!q.done) { console.log('  (not finished in this time)'); continue; } if (q.shut) { console.log('  (buried again, by the mountain itself)'); continue; } if (q.stone < 3 * q.tiles.filter(c => c[2] === 1).length) wrong.add('too little stone came out');
    /* The roof of a tunnel is held by logs out of the stores, and somebody has to see something in there. A pass needs neither. */
    const dug = q.tiles.filter(c => c[2] === 1).length; if (q.k === 'pass' ? q.logs || q.lamps : Math.abs((q.logs || 0) - dug * 0.4) > 1.5) wrong.add(q.name + ': ' + (q.logs || 0) + ' logs and ' + (q.lamps || 0) + ' lamps for ' + dug + ' steps');
    G.enterTown(G.S.towns[0]); const top = q.tiles.filter(c => c[1] >= 0 && c[0] < P.CW && c[2] === 1).pop(); assert(G.stepsTo(top[0], top[1]) < 400, 'one can walk in from the fire'); if (q.k === 'tunnel') assert(G.under(top[0], top[1], G.S.towns[0]), 'and is inside the mountain');
    /* A landslide, and what people do about it. */
    assert(G._.buryPass(q, 3)); assert(X.left(q) === 3 && q.shut); invariants(); kept(); const m = live(4, o.limit * 0.6, true, () => !G.S.passes[0].shut), z = G.S.passes[0]; console.log('  buried, and after ' + m + ' ticks ' + (z.shut ? z.left ? 'given up' : 'still shut' : 'open again'));
  }
  { /* No wood, no way further in. */
    load(young); t = G.S.towns[0]; G.enterTown(t); const w = wish(t, 'dig a tunnel through the mountain'), p = G.person(w.by); w.state = 'building'; w.began = w.moved = G.S.tick; w.m = 'w'; w.parts = G.passParts(w); w.parts[0].done = 1; const q = G._.passBegin(w, p); G.S.stock.log = 0; G.S.cal; q.next = [0, 0];
    const none = X.dig(q, 0, 9999, t, p), note = w.note; G.S.stock.log = 5; q.next = [0, 0]; const some = X.dig(q, 0, 9999, t, p); if (none || note !== 'props' || !some || G.S.stock.log !== 4) wrong.add('props: ' + JSON.stringify([none, note, some, G.S.stock.log])); else console.log('  without a log nobody goes further in; with one they do, and it is gone from the stores');
  }
  /* Day by day: hands enough, but it still takes its time. */
  load(young); G.S.flow = 1; const w = wish(G.S.towns[0], 'dig a tunnel through the mountain'); w.state = 'agreed'; w.next = 0; w.want = 95; const from = G.cal(); live(0.12, o.limit * 0.6, true); const q = G.S.passes[0], days = (G.cal() - from) / G.C.DAY; console.log(q ? say(q) + ' That took ' + Math.round(days) + ' days.' : '  not begun after ' + Math.round(days) + ' days: ' + G.workById(w.id).note); if (q && q.dug > days / 1.2) wrong.add('dug too fast day by day');
}
wrong.forEach(s => console.log('X ' + s)); bad.forEach(s => console.log('X text: ' + s)); assert.strictEqual(wrong.size + bad.size, 0); console.log('All good. ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
