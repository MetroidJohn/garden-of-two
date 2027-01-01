/* Whose voice it is, at night: the first two go and do what they are told, their children nearly as much, and in the end it is only a dream again (js/49-voice.js).   node tests/voice-test.js [part=fade,wall,others,old,late] */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = {}; process.argv.slice(2).forEach(a => { const i = a.indexOf('='); o[a.slice(0, i)] = a.slice(i + 1); });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
G.strict = true; const DAY = G.C.DAY, part = k => !o.part || o.part.split(',').includes(k), sway = p => +G._.sway(p).toFixed(3), bad = new Set();
const words = s => { if (/undefined|NaN|\{|\}|  |\u2014|!|\[object|\bnull\b/.test(s)) bad.add(s); }; G.on('thought', e => words(e.text)); G.on('dream', e => { const d = e.p.dream; if (d) { words(d.did || ''); words(d.reply || ''); } });
const begin = (seed, day) => { G.newWorld({ seed: seed * 7919, her: 'Wren', him: 'Ash' }); while (G.S.tick < day * DAY + 200) G.tick(); return G.S.people; };
const until = (days, ok) => { const end = G.S.tick + days * DAY, t0 = G.S.tick; while (G.S.tick < end && !ok()) G.tick(); return ok() ? (G.S.tick - t0) / DAY : null; };
const told = (p, text) => { const n = G.S.log.length; G.sendDream(p, text); return n; };

if (part('fade')) {
  const [her, him] = begin(3, 1), S = G.S, line = [], c = S.towns[0].camp; let a = her, b = him;
  for (let i = 1; i < 12; i++) { const kid = G.newPerson({ mom: a.id, dad: b.id, sex: i % 2 ? 'f' : 'm', age: 20, x: c.x, y: c.y }); assert.strictEqual(kid.gen, i); line.push(kid); a = b = kid; }
  const far = G.newPerson({ from: 'traveler', age: 30, sex: 'f', x: c.x, y: c.y }), all = [her].concat(line).map(sway); console.log('year 1, generation by generation: ' + all.join(' ') + '; a stranger: ' + sway(far));
  assert.strictEqual(all[0], 1); all.forEach((n, i) => assert(!i || n < all[i - 1], 'less with every generation')); assert(all[1] > 0.6 && all[3] > 0.25 && all[9] < 0.12 && sway(far) < 0.3);
  G.S.voice = { since: S.tick, k: 1 }; const real = G.since, quiet = [0, 5, 16, 40, 80].map(y => { G.since = () => y; return [sway(her), sway(line[0])]; }); G.since = real; console.log('after 0, 5, 16, 40 and 80 silent years: ' + quiet.map(q => q.join('/')).join(' '));
  quiet.forEach((q, i) => assert(!i || (q[0] < quiet[i - 1][0] && q[1] < quiet[i - 1][1]), 'silence lets it fade')); assert(quiet[2][0] > 0.5 && quiet[4][1] < 0.3);
  S.voice.k = 0.4; const low = sway(line[1]); G.sendDream(her, 'Hello'); const spoken = sway(line[1]); G._.cameTrue(); assert(spoken > low && sway(line[1]) > spoken, 'speaking helps, and what came true helps more');
  const said = [her].concat(line).map(p => G._.swayWords(p)); said.forEach(words); assert(new Set(said.map(s => s.replace(/Wren|\b[A-Z]\w+\b/g, ''))).size >= 4); console.log(said[0] + ' ... ' + said[11]);
}
if (part('wall')) for (const [seed, day] of [[1, 3], [2, 60], [5, 200]]) {
  const p = begin(seed, day)[1], n = told(p, 'Build a wall'), w = () => G.S.works.filter(x => x.by === p.id)[0], dreamt = until(2, () => p.dream.state === 'dreamt'), first = until(14, () => w() && w().parts.some(q => q.done >= 1)); let low = 0, all = 0;
  assert(w().vow && first !== null, 'something stands after two weeks'); const text = G.pack(), id = p.id; G.unpack(text); assert.strictEqual(G.pack(), text, 'saved in the middle of it');
  const end = G.S.tick + 20 * DAY; while (G.S.tick < end) { G.tick(); G.S.people.forEach(q => { all++; if (q.need.food < 12 || q.need.water < 12) low++; }); }
  const x = G.S.works.filter(q => q.by === id)[0], stands = x.parts.filter(q => q.done >= 1).length; console.log('seed ' + seed + ', day ' + day + ': the first piece ' + (dreamt + first).toFixed(1) + ' days after the note, ' + stands + ' of ' + x.parts.length + ' three weeks later. Very hungry or thirsty ' + (low / all * 100).toFixed(1) + '% of the time. ' + G.S.log.slice(n).filter(e => e.kind === 'work').map(e => e.text).join(' '));
  assert(stands >= 5); assert(low / all < 0.08); assert([1, 2].every(k => G.S.people.length >= 2)); assert.strictEqual(G.S.gone.length, 0, 'nobody has died of it'); G.S.log.forEach(e => words(e.text)); words(G._.swayWords(G.S.people[0]));
}
if (part('others')) {
  const p = begin(2, 20)[1]; told(p, 'Build a boat'); const t = until(40, () => G.built('canoe').length > 0); console.log('a boat after ' + (t && t.toFixed(1)) + ' days'); assert(t !== null);
  told(p, 'Stop building the wall'); const q = begin(2, 20)[1]; told(q, 'Build a wall'); until(3, () => q.dream.state === 'dreamt'); const w = G.S.works[0]; assert(w.vow); told(q, 'Stop building the wall'); until(3, () => q.dream.state === 'dreamt'); assert(!w.vow, 'the voice can take it back');
  /* The same note, a thousand times, to somebody who believes and to somebody who does not. */
  const S = G.S, o2 = G.newTown('Elsewhere', { x: 10, y: 10 }), yes = k => { let n = 0; const real = G._.sway; G._.sway = () => k; for (let i = 0; i < 300; i++) { S.causes = []; q.dreamt = null; if (G.takeToHeart(q, { k: 'war', to: o2.id, toName: 'Elsewhere' }, 'Attack them')) n++; } G._.sway = real; return n / 300; }, y0 = yes(0), y1 = yes(1); console.log('a war takes root: ' + y0.toFixed(2) + ' with somebody of today, ' + y1.toFixed(2) + ' with the first two'); assert(y1 > y0 + 0.1 && y1 > 0.9);
}
if (part('old')) for (const f of ['y91b.txt', 'w5.txt']) {
  const text = fs.readFileSync(path.join(__dirname, 'worlds', f), 'utf8'), s = JSON.parse(text); G.unpack(typeof s === 'string' ? s : text); const l = G.S.people.map(sway), top = Math.max(...l); assert(l.every(n => n >= 0 && n <= 1)); G.S.people.forEach(p => words(G._.swayWords(p)));
  console.log(f + ': ' + G.stamp() + ', ' + l.length + ' people, the voice weighs ' + Math.min(...l) + ' to ' + top); const p = G.S.people.filter(q => G.age(q) > 20 && !q.at && !q.guest)[0]; G.sendDream(p, 'Build a wall around the town'); for (let i = 0; i < DAY; i++) G.tick(); const a = G.pack(); G.unpack(a); assert.strictEqual(G.pack(), a);
}
bad.forEach(s => console.log('X text: ' + s)); assert.strictEqual(bad.size, 0); console.log('All good.');
