/* What lies under the ground, and how people dig for it (design/GROUND.md, part 1).   node tests/ground-test.js [seed=3] [cpu=45] [pictures=10] [from=save.txt years=4]
   Ten places in words and as small pictures, a town from its first stone to its first mine, a save in the middle of the digging, nobody left inside, and
   whether everything the contract promises is there. With from= an older world is opened instead, and one sees how soon somebody begins to dig. */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { seed: 3, cpu: 45, pictures: 10, years: 4 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = k === 'from' ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const c0 = process.cpuUsage(), used = () => { const c = process.cpuUsage(c0); return (c.user + c.system) / 1e6; }, bad = new Set(), check = s => { if (/undefined|NaN|\{|\}|  |\u2014|null|\[object/.test(s)) bad.add(s.slice(0, 200)); };
G.on('log', e => { if (e.kind === 'dig') check(e.text); }); G.on('thought', e => check(e.text + ' ' + e.then));
G.newWorld({ seed: o.seed * 7919, her: 'Wren', him: 'Ash' });
const ITEMS = Object.keys(G.BELOW), say = l => l.slice(0, 7).map(q => `${G.oreWord(q.item)} ${q.n} from row ${q.row}`).join(', ');

/* ---- the contract: names and shapes ---- */
'earth clay gravel stone hard flint coal copper tin iron gold salt gem oil water cave bone lost'.split(' ').forEach(k => { const c = G.CELL[k]; assert(c && c.name && c.hard >= 1 && c.hard <= 6 && c.gives, 'a cell is missing: ' + k); Object.keys(c.gives).forEach(i => assert(G.RAW[i], k + ' gives ' + i)); });
'quarry mine windlass mine_lamp mine_cart mine_pump blasting oil_well rock_drill salted_fish gem_ring'.split(' ').forEach(k => { const i = G.INV[k]; assert(i && i.spark && i.does && i.how && i.when && i.dig, 'an invention is missing something: ' + k); });
['cellAt', 'isDug', 'belowOf', 'knownBelow', 'leftFor', 'mineAt', 'minesOf', 'mineWords'].forEach(k => assert(typeof G[k] === 'function', 'G.' + k));
function shape(m) {
  ['id', 'k', 'build', 'town', 'x', 'y', 'name', 'by', 'byName', 'since', 'w', 'h', 'dug', 'depth', 'gear', 'water', 'inside', 'taken', 'finds', 'story', 'fell', 'shut'].forEach(k => assert(m[k] !== undefined, m.name + ' has no ' + k));
  assert(m.w === 28 && m.h === (m.k === 'quarry' ? 6 : 40) && m.dug.length <= m.h * 5); assert(m.depth === Math.max(...G.dugCells(m).map(c => c[1] + 1)), 'depth of ' + m.name);
  G.dugCells(m).forEach(([x, y]) => assert(G.isDug(m, x, y) && G.cellAt(m, x, y))); check(G.mineWords(m)); m.story.concat(m.finds.map(f => ({ text: f.words }))).forEach(s => check(s.text)); assert(m.story.every(s => s.text && s.t >= 0));
}

if (o.from) {
  G.unpack(fs.readFileSync(o.from, 'utf8').replace(/^"(.*)"$/s, m => JSON.parse(m))); const S = G.S, start = G.cal(), at = () => ((G.cal() - start) / G.C.DAY / G.C.YEAR).toFixed(1), was = S.towns.map(t => { G.enterTown(t); return `${t.name}: stone ${G.leftFor(t, 'stone').open} within reach${G.howFar(t, 'stone') ? ', the nearest ' + G.howFar(t, 'stone') + ' steps away' : ''}, copper ${G.leftFor(t, 'copper_ore').open}, tin ${G.leftFor(t, 'tin_ore').open}, iron ${G.leftFor(t, 'iron_ore').open}, coal ${G.leftFor(t, 'coal').open}`; });
  console.log(`${path.basename(o.from)}: ${G.stamp()}, ${S.people.length} people\n  ` + was.join('\n  ')); G.on('mine', e => { if (e.what === 'opened') console.log(`  after ${at()} years: ${e.mine.k} ${e.mine.name} in ${e.town.name}. ${G.mineWords(e.mine)}`); });
  S.flow = o.flow || G.C.LEAP; const end = G.inYears(o.years); while (G.cal() < end && used() < o.cpu) G.tick(); S.mines.forEach(shape); inside(); console.log(`  ${at()} years later: ${S.mines.length} places, ${used().toFixed(0)} s. ` + ([...bad].join('\n') || 'All words filled in.')); process.exit(bad.size ? 1 : 0);
}

/* ---- ten places ---- */
{
  const t = G.S.towns[0], lands = [t], seen = {};
  for (let i = 0; lands.length < 5 && i < 60; i++) { const cx = 3 + i * 11 % 180, cy = -30 + i * 7 % 60, l = G.P.piece(cx, cy), dry = l.t.reduce((n, k) => n + (k !== 5 && k !== 6 ? 1 : 0), 0); if (dry > 7000) lands.push({ id: 9000 + i, name: `land ${cx}, ${cy}`, cx, cy, camp: { x: 72, y: 40 }, nodes: l.nodes, map: { w: 144, h: 80, t: l.t } }); }
  const spots = []; lands.forEach(l => { const b = G._.landBelow(l); assert(b.has.length >= 4 && b.has.length <= 6, 'some places have everything, or nothing'); seen[l.name] = b.has.join(' '); [[14, -14], [-20, 12]].forEach(d => spots.push([l, G.lookBelow(l, l.camp.x + d[0], l.camp.y + d[1])])); console.log(`${l.name}: ${Object.entries(b.share).filter(q => q[1] > 0.08).map(q => q[0] + ' ' + Math.round(q[1] * 100)).join(', ')} percent. Below: ${b.has.join(', ')}. ${say(G.belowOf(l))}`); });
  assert(new Set(Object.values(seen)).size > 2, 'it is the same everywhere');
  const c1 = process.hrtime.bigint(); let n = 0; for (let k = 0; k < 300; k++) for (let i = 0; i < 1120; i++) n += G.cellAt(spots[0][1], i % 28, i / 28 | 0) ? 1 : 0; const ns = Number(process.hrtime.bigint() - c1) / 336000; assert(n === 336000);
  for (let r = 0; r < Math.min(o.pictures, spots.length); r += 5) { const p = spots.slice(r, r + 5).map(s => G._.sketchBelow(s[1], 24)); console.log(''); for (let y = 0; y < 24; y++) console.log(p.map(q => q[y]).join('  ')); }
  const again = spots.map(s => G._.sketchBelow(s[1]).join('')); G.emit('loaded'); assert.deepStrictEqual(spots.map(s => G._.sketchBelow(G.lookBelow(s[0], s[1].x, s[1].y)).join('')), again, 'it must be the same every time');
  console.log(`\n.earth ~clay :gravel -rock #hard f flint C coal c copper t tin i iron G gold S salt * crystal O oil w water o hollow B bone ? lost.  A look at one cell: ${ns.toFixed(0)} ns.`);
}

/* ---- from the first stone to the first mine, and nobody forgotten inside ---- */
const S = G.S, first = {}, since = {}; let longest = 0, below = 0, most = 0, saved = null; S.flow = G.C.LEAP;
G.on('new', e => { if (G.INV[e.id] && G.INV[e.id].dig && !first[e.id]) first[e.id] = G.stamp(); });
function inside() {
  G.S.people.forEach(p => { const m = p.in && G.mineAt(p.in); if (m) assert(p.act && p.act.dig && m.inside.some(e => e.id === p.id), p.name + ' sits in ' + m.name + ' and does nothing'); });
  G.S.mines.forEach(m => m.inside.forEach(e => { const p = G.byId(G.S.people, e.id); assert(p && p.in === m.build, 'somebody is on the list of ' + m.name + ' and is not there'); assert(e.cx >= 0 && e.cx < 28 && e.cy >= 0 && e.cy < 40); }));
}
while (used() < o.cpu && !(first.mine && G.date().year > 45 && saved)) {
  G.tick();
  if (S.tick % 5 === 0) { inside(); const now = {}; S.mines.forEach(m => { m.inside.forEach(e => { now[e.id] = 1; below++; if (since[e.id] === undefined) since[e.id] = S.tick; longest = Math.max(longest, S.tick - since[e.id]); }); most = Math.max(most, m.inside.length); }); for (const k in since) if (!now[k]) delete since[k]; }
  if (!saved && first.mine && S.mines.some(m => m.inside.some(e => e.st === 'dig' && m.k === 'mine'))) {                   // somebody has the pick in the wall right now
    const text = G.pack(), look = () => JSON.stringify([G.S.mines, G.S.people.map(p => [p.id, p.in, p.act, p.carry]), G.S.nodes.filter(n => n.k === 'digging')], (k, v) => typeof v === 'number' && v % 1 ? Math.round(v * 1000) / 1000 : v), a = look(), pic = S.mines.map(m => G._.sketchBelow(m).join('\n')).join('\n'), who = S.mines.reduce((l, m) => l.concat(m.inside.map(e => e.id)), []);
    G.unpack(text); assert.strictEqual(look(), a, 'the save has lost something'); assert.strictEqual(G.S.mines.map(m => G._.sketchBelow(m).join('\n')).join('\n'), pic); assert.strictEqual(G.pack(), text);
    const t0 = G.S.tick; while (G.S.tick < t0 + 700) G.tick(); inside(); who.forEach(id => { const p = G.byId(G.S.people, id); assert(!p || !p.in || !G.mineAt(p.in) || G.S.tick - t0 < 760); }); saved = `${G.stamp(t0)}, ${who.length} inside, ${(JSON.stringify(G.S.mines).length / 1024).toFixed(1)} KB of ${(text.length / 1024).toFixed(0)}`;
    G.unpack(text); Object.assign(S, G.S); G.S = S; G.emit('loaded');
  }
}
S.mines.forEach(shape); assert(longest < 480 * 1.6, 'somebody was inside for ' + longest + ' ticks');
S.towns.forEach(t => { G.enterTown(t); ITEMS.forEach(i => { const l = G.leftFor(t, i); assert(l.open >= 0 && l.below >= 0); }); G.knownBelow(t).forEach(q => assert(G.RAW[q.item] && q.n > 0 && q.row >= 0)); G.minesOf(t).forEach(m => { assert(G.mineAt(m.build) === m || m.shut); const n = G.mineNode(m); assert(m.shut || n && n.k === 'digging'); if (n && n.have.stone >= 1 && !m.stuck && !m.air && !m.inside.length && G.reach(m).have.stone >= 1) { const h = m.taken.stone; const got = G.takeFrom(n, 'stone', 1); assert(got === 1, 'no stone from ' + JSON.stringify([m.name, m.k, h, m.depth, m.gear, m.wood, m.owed, m.need, m.stuck, m.air, m.water, m.shut, n.have, G.S.stock.log, G.S.stock.stick, G.S.stock.cord])); } }); });
/* ---- what holds it up was a tree: without wood nobody sensible goes on, somebody asks for it, and with wood the work goes on ---- */
{
  const m = S.mines.filter(q => q.k === 'mine' && !q.shut && !q.stuck && !(q.air > G.cal()))[0], t = m && G.town(m.town); let said = 'no mine yet';
  if (m) {
    G.enterTown(t); const n = G.mineNode(m), keep = S.stock.log || 0, was = m.wood; assert(m.wood >= 6, 'a mine without a single post'); m.owed.log = 3.2; m.dare = 0; S.stock.log = 0; S.sky.until = S.tick + 9999; G.takeFrom(n, 'stone', 1);
    assert(!Object.keys(n.have).some(k => n.have[k] > (m.loose[k] || 0) + (G.overHas ? G.overHas(m, k) : 0)), 'they go in although nothing holds it up'); /* through a gallery one may still go to the next mine */ assert(G.digNeeds(t).log >= 3); G.S.tick += 20; G.minesTick(); assert(G.jobs().some(j => j.k === 'gather' && j.id === 'log') || !G.gettable('log'), 'nobody goes for wood');
    S.stock.log = 5; G.S.tick += 20; G.jobs(); assert(m.owed.log < 1.5 && m.wood === was + 3 && S.stock.log === 2, 'the posts were not paid for'); S.stock.log = keep; m.wood = was; said = `${m.wood.toFixed(0)} logs for ${m.heap} cells in ${m.name}`;
    if (!S.stock.log) delete S.stock.log;
  }
  console.log(`\nWood: ${said}. Waiting without it, going on with it: right.`);
}
console.log(`\nFirst: ${Object.keys(first).map(k => k + ' ' + first[k]).join('; ') || 'nobody has dug'}. Now ${G.stamp()}, ${S.people.length} people, ${used().toFixed(0)} s.`);
S.mines.forEach(m => console.log(`  ${G.cap(m.name)} in ${G.town(m.town).name}, since year ${G.date(m.since).year}, begun by ${m.byName}: ${G.mineWords(m)} ${m.story.length} lines, last: ${m.story[m.story.length - 1].text}`));
const deep = S.mines.filter(m => m.k === 'mine').sort((a, b) => b.depth - a.depth)[0]; if (deep) console.log('\n' + G._.sketchBelow(deep, Math.min(40, deep.depth + 3)).join('\n'));
console.log(`\nUp to ${most} at once, the longest stay ${(longest / 480).toFixed(2)} days. Saved in the middle of it: ${saved || 'no chance yet'}. ${[...bad].join('\n') || 'All words filled in.'}`); assert(!bad.size);
