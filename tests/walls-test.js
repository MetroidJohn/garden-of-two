/* An old wall comes down when a new one stands beside it. node tests/walls-test.js */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), J = path.join(__dirname, '../js'); for (const f of fs.readdirSync(J).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(J, f)); G.strict = true;
const text = fs.readFileSync(path.join(process.env.WORLDS || path.join(__dirname, 'worlds'), 'f7.txt'), 'utf8'), q = JSON.parse(text); G.unpack(typeof q === 'string' ? q : text); const S = G.S, DAY = 480, t = S.towns.slice().sort((a, b) => G.houses(b).length - G.houses(a).length)[0]; G.focus = t.id; G.enterTown(t); S.noWar = true;
const WALL = b => b.town === t.id && (/^(wall|post|gate)_/.test(b.k) || b.k === 'palisade'), walls = () => S.builds.filter(WALL), c = t.camp; S.builds = S.builds.filter(b => !WALL(b)); G.buildsChanged();
/* a ring of r tiles around the fire: free places only, so nobody is walled in */
const ring = (r, kind, done) => { const parts = [], w = { id: G.id(), k: 'wall', town: t.id, name: 'a wall around the town', by: G.folk()[0].id, byName: G.folk()[0].name, text: '', since: S.tick, moved: S.tick, state: done === 1 ? 'done' : 'building', friends: [], hands: {}, parts, finished: done === 1 ? S.tick : null, m: kind, want: 50, note: '' };
  for (let i = -r; i <= r; i += 3) [[i, -r], [i, r], [-r, i], [r, i]].forEach(([x, y]) => { const q = { k: 'wall_' + kind + '1', x: c.x + x, y: c.y + y, w: 1, h: 1, done: 0, build: null }; if (parts.some(p => p.x === q.x && p.y === q.y)) return; parts.push(q); });
  parts.forEach((q, i) => { if (i / parts.length < done) { const b = { id: G.id(), k: q.k, x: q.x, y: q.y, w: 1, h: 1, town: t.id, tick: S.tick, by: w.by, work: w.id, state: 0, v: 0.5 }; S.builds.push(b); q.build = b.id; q.done = 1; } }); S.works.push(w); G.buildsChanged(); return w; };
const live = (days, until) => { for (const end = S.tick + days * DAY; S.tick < end && !(until && until());) G.tick(); G.enterTown(t); };
assert(G.INV || true); if (!S.works) S.works = [];
/* one wall alone stays */
const old = ring(13, 'w', 1), n = walls().length; assert(n > 12); live(1.2); assert.strictEqual(walls().filter(b => b.doomed).length, 0, 'the only wall is not touched');
/* a wider one is begun: the old one protects them until half of it stands */
const wide = ring(17, 's', 0.3), mine = b => old.parts.some(q => q.build === b.id); live(1.2); assert.strictEqual(walls().filter(b => b.doomed && mine(b)).length, 0, 'not before half of the new one stands');
wide.parts.forEach((q, i) => { if (!q.done) { const b = { id: G.id(), k: q.k, x: q.x, y: q.y, w: 1, h: 1, town: t.id, tick: S.tick, by: wide.by, work: wide.id, state: 0, v: 0.5 }; S.builds.push(b); q.build = b.id; q.done = 1; } }); wide.state = 'done'; wide.finished = S.tick;
S.builds.push({ id: G.id(), k: 'palisade', x: c.x + 15, y: c.y + 5, w: 1, h: 4, town: t.id, tick: S.tick, by: wide.by, state: 0, v: 0.5 }, { id: G.id(), k: 'post_w', x: c.x - 15, y: c.y + 5, w: 1, h: 1, town: t.id, tick: S.tick, by: wide.by, state: 0, v: 0.5 }); G.buildsChanged();
const logs = () => (t.stock.log || 0) + (t.stock.stick || 0), had = logs(), fresh = walls().filter(b => wide.parts.some(q => q.build === b.id)).length; let most = 0; live(45, () => { const l = walls(); most = Math.max(most, l.filter(b => b.doomed).length); return l.every(b => wide.parts.some(q => q.build === b.id)); });
const left = walls().filter(b => !wide.parts.some(q => q.build === b.id)); assert.strictEqual(left.length, 0, 'still there: ' + left.map(b => b.k + (b.doomed ? ' (marked)' : '')).join(', ')); assert(walls().length >= fresh - 1, 'the new one stays'); assert(most <= 5, 'not the whole town at once: ' + most);
console.log(`${n} stretches of the old wall, a palisade and a loose post came down, at most ${most} at a time; the new wall has ${walls().length}. All good.`);
