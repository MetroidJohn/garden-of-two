/* Living nature (js/26-nature.js): does it spread, grow up, grow old, and stay in balance?
   node tests/nature-test.js                          everything below, on small lands without people, in a few seconds
   node tests/nature-test.js map=1 [seed=3] [years=90] [town=0]   one land as text on the first day and later on, with the numbers of each kind
   node tests/nature-test.js old=save.txt [days=40]   a world from before plants lived */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('assert'), o = { seed: 3, years: 90, days: 40 }; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); o[k] = isNaN(v) ? v : +v; });
for (const f of fs.readdirSync(path.join(__dirname, '../js')).sort()) if (/^([0-4]\d|50)-.*\.js$/.test(f)) require(path.join(__dirname, '../js', f));
const C = G.C, KINDS = ['oak', 'pine', 'hazel', 'appletree', 'figtree', 'berrybush', 'flowers', 'herbs', 'tallgrass', 'wildgrain', 'flaxpatch', 'rootpatch', 'mushrooms', 'reeds', 'hive'], pad = (s, n) => String(s).padEnd(n), num = (v, n) => String(v).padStart(n), bad = [];
const SIGN = { oak: 'O', pine: 'P', hazel: 'H', appletree: 'A', figtree: 'F', rubbertree: 'R', berrybush: 'B', flowers: '*', herbs: '+', tallgrass: '"', wildgrain: 'w', flaxpatch: 'x', rootpatch: 'r', mushrooms: 'm', reeds: '|', hive: '@', oldtree: 'T' };
/* A land without people: only the nights go by. */
function alone(seed) { G.newWorld({ seed: seed * 7919 }); G.S.people.length = 0; G.folkChanged(); G.S.flow = C.LEAP; const t = G.S.towns[0]; night(t, 1); return t; }
function night(t, n) { for (let i = 0; i < n; i++) { G.S.tick = (Math.floor(G.S.tick / C.DAY) + 1) * C.DAY; G.turnPage(); G.enterTown(t); G.growNodes(); G.natureDaily(t); } }
function live(t, years) { const end = G.inYears(years); while (G.cal() < end) night(t, 1); }
function numbers(t) { const n = {}; t.nodes.forEach(q => { const a = n[q.k] || (n[q.k] = [0, 0, 0]); a[q.cut ? 2 : q.young ? 1 : 0]++; }); return n; }
function total(t) { return t.nodes.filter(q => (G.livingKind(q.k) || q.k === 'hive') && !q.cut).length; }
function map(t, x0, y0, x1, y1) {
  const m = t.map, at = {}, out = []; t.nodes.forEach(n => { const s = SIGN[n.k]; if (s) at[n.x + ',' + n.y] = n.down ? '=' : n.cut ? 'u' : n.young ? (/[A-Z]/.test(s) ? s.toLowerCase() : "'") : s; });
  for (let y = y0; y <= y1; y++) { let s = ''; for (let x = x0; x <= x1; x++) { const k = m.t[y * m.w + x]; s += at[x + ',' + y] || (k === 5 || k === 6 ? '~' : k === 7 || k === 8 ? '#' : k === 2 ? ',' : k === 12 ? ';' : k === 1 ? '.' : ' '); } out.push(s); } return out.join('\n');
}

/* ================================================================ one land over the years */
if (o.map) {
  const t = alone(o.seed), rows = [], first = numbers(t), show = y => { console.log(`\nYear ${y}: O oak, P pine, H hazel, A apple, F fig, B berries, small letters are young ones, u a stump, = a fallen trunk, @ bees, * flowers, + herbs, " grass, w grain, x flax, r roots, m mushrooms\n` + map(t, 22, 14, 121, 58)); rows.push([y, numbers(t), total(t), G.beeHomes(t).map(h => Math.round(h.bees)).join(' ')]); };
  show(0); for (let y = 30; y <= o.years; y += 30) { live(t, 30); show(y); }
  console.log('\n' + pad('grown+young', 14) + rows.map(r => num('year ' + r[0], 12)).join('')); KINDS.forEach(k => { if (first[k]) console.log(pad(k, 14) + rows.map(r => { const n = r[1][k] || [0, 0, 0]; return num(n[0] + '+' + n[1] + (n[2] ? ' (' + n[2] + ')' : ''), 12); }).join('')); });
  console.log(pad('all of them', 14) + rows.map(r => num(r[2], 12)).join('')); console.log('bees: ' + rows.map(r => r[3]).join('  |  ')); return;
}

/* ================================================================ a world from before */
if (o.old) {
  let s = fs.readFileSync(o.old, 'utf8'); { const q = JSON.parse(s); if (typeof q === 'string') s = q; } G.unpack(s); const S = G.S, was = S.towns.map(t => t.nodes.length), kb = G.pack().length / 1024; assert(S.towns.every(t => t.nodes.every(n => !n.young)), 'everything that stands there is grown');
  S.flow = o.flow || C.LEAP; const c0 = process.cpuUsage(), end = S.tick + o.days * C.DAY; while (S.tick < end) G.tick(); const u = process.cpuUsage(c0);
  S.towns.forEach((t, i) => { const w = t.nature, h = G.beeHomes(t); console.log(pad(t.name, 16), was[i], '->', t.nodes.length, 'young', t.nodes.filter(n => n.young).length, 'bees', h.map(q => Math.round(q.bees)).join(' '), '|', (G.natureOf(t) || {}).words || ''); if (was[i] && w) assert(t.nodes.length < was[i] * 1.3 && t.nodes.length > was[i] * 0.8, t.name + ': too many or too few'); });
  console.log(G.stamp(), S.people.length + ' people', 'size', Math.round(kb), '->', Math.round(G.pack().length / 1024), 'KB, cpu', ((u.user + u.system) / 1e6).toFixed(1) + ' s'); S.log.filter(e => e.kind === 'nature').forEach(e => console.log(' ', G.stamp(e.t), e.text)); return;
}

/* ================================================================ 1. balance: 90 years with nobody there */
for (const seed of [1, 2, 3, 4]) {
  const t = alone(seed), a = total(t), n0 = numbers(t), size = G.pack().length; let lo = 1, hi = 1, most = 0; for (let y = 0; y < 90; y += 5) { live(t, 5); const r = total(t) / a; lo = Math.min(lo, r); hi = Math.max(hi, r); most = Math.max(most, t.nodes.filter(n => n.young).length); }
  const n1 = numbers(t), g = G.pack().length / size; console.log(`land ${seed}: ${a} plants on the first day, ${total(t)} after 90 years (${(lo * 100).toFixed(0)} to ${(hi * 100).toFixed(0)} percent on the way), up to ${most} young ones, bees in ${G.beeHomes(t).filter(h => h.bees > 0).length} of ${G.beeHomes(t).length} trees, saved size ${((g - 1) * 100).toFixed(1)} percent more`);
  assert(lo > 0.8 && hi < 1.25, 'no desert and no jungle by itself'); KINDS.forEach(k => { if (n0[k] && n0[k][0] > 25) { const r = ((n1[k] || [0, 0])[0] + (n1[k] || [0, 0])[1]) / n0[k][0]; if (r < 0.6 || r > 1.5) bad.push(`land ${seed}: ${k} ${n0[k][0]} -> ${(n1[k] || [0])[0]}`); } });
}

/* ================================================================ 2. a wood that was felled */
function wood(left, seed) {
  const t = alone(seed || 2); let best = null, top = 0; for (let x = 20; x < 124; x += 2) for (let y = 14; y < 66; y += 2) { const c = t.nodes.filter(n => (n.k === 'pine' || n.k === 'oak') && G.dist(n.x, n.y, x, y) < 12).length; if (c > top) { top = c; best = [x, y]; } }
  const [cx, cy] = best, inside = n => G.dist(n.x, n.y, cx, cy) < 12, trees = t.nodes.filter(n => (n.k === 'pine' || n.k === 'oak') && inside(n)); let i = 0; const go = trees.filter(() => i++ % left !== 0 || left === 1); G.enterTown(t); G.changeNodes([], go);          // roots and all
  const count = () => { const l = t.nodes.filter(n => (n.k === 'pine' || n.k === 'oak') && inside(n) && !n.cut); return [l.filter(n => !n.young).length, l.filter(n => n.young).length, l.filter(n => G.dist(n.x, n.y, cx, cy) < 7).length]; }, before = trees.length, after = count(); live(t, 10); const ten = count(); live(t, 10); return { t, cx, cy, before, after, ten, twenty: count() };
}
{
  const all = wood(1), some = wood(8), w = r => `${r.before} trees, ${r.after[0]} left; after 10 years ${r.ten[0]} grown and ${r.ten[1]} young, after 20 years ${r.twenty[0]} grown and ${r.twenty[1]} young, ${r.twenty[2]} of them in the middle`; console.log('\nA wood felled to the last tree, roots and all: ' + w(all) + '.\nThe same with one in eight left standing:       ' + w(some) + '.');
  const box = r => map(r.t, r.cx - 15, r.cy - 12, r.cx + 15, r.cy + 12).split('\n'), l = box(all), m = box(some); console.log(l.map((s, i) => s + '      ' + m[i]).join('\n')); let a = 0, b = 0; for (const s of [1, 3, 4, 5]) { const p = wood(1, s), q = wood(8, s); a += p.twenty[2]; b += q.twenty[2]; console.log(`  land ${s}: ${p.before} trees; felled to the last one ${p.twenty[0]} grown again after 20 years, ${p.twenty[2]} in the middle; with some left ${q.twenty[0]}, ${q.twenty[2]} in the middle`); } assert(b > a * 1.3, 'it comes back faster from those that were left');
}

/* ================================================================ 3. with bees and without */
{
  const t = alone(1), near = t.nodes.filter(n => /appletree|figtree|berrybush/.test(n.k)), h = near[0]; const sum = () => { const f = G.fills(t); return near.reduce((s, n) => s + f[n.y * t.map.w + n.x], 0) / near.length; };
  const at = near.map(n => near.filter(m => G.dist(m.x, m.y, n.x, n.y) < 9).length), c = near[at.indexOf(Math.max(...at))]; let oak = t.nodes.filter(n => n.k === 'oak').sort((a, b) => G.dist(a.x, a.y, c.x, c.y) - G.dist(b.x, b.y, c.x, c.y))[0]; live(t, 2);
  const one = () => { G._.nature.look(t, t.nature, G._.nature.sheets(t)); G._.nature.rates(t, t.nature, G._.nature.sheets(t)); const f = G.fills(t), l = t.nodes.filter(n => /appletree|figtree|berrybush/.test(n.k) && !n.young && !n.cut && G.dist(n.x, n.y, c.x, c.y) < 9); return l.reduce((s, n) => s + f[n.y * t.map.w + n.x], 0) / l.length; };
  G.beeHomes(t).forEach(q => { q.bees = 0; }); const none = one(); G.changeNodes([{ k: 'hive', x: c.x + 2, y: c.y + 2, have: { honey: 0, wax: 0 }, bees: 85 }, { k: 'hive', x: c.x - 3, y: c.y - 2, have: { honey: 0, wax: 0 }, bees: 85 }], []); const with2 = one();
  console.log(`\nFruit trees and berry bushes fill up ${none.toFixed(2)} times as fast without any bees and ${with2.toFixed(2)} times with two strong peoples next door.`); assert(none / with2 > 0.4 && none / with2 < 0.68, 'about half without bees');
}

/* ================================================================ 4. a swarm */
{
  const t = alone(4), w = t.nature; let s = null, year = 0; G.beeHomes(t).forEach(h => { h.bees = 88; }); while (!w.swarm && year++ < 40) { for (let i = 0; i < 8 && !w.swarm; i++) night(t, 1); if (!w.swarm) G.beeHomes(t).forEach(h => { if (h.bees > 0) h.bees = 90; }); }
  s = w.swarm; assert(s, 'a strong people swarms sooner or later'); assert.strictEqual(G.date().season, 1, 'in early summer'); const from = G.beeHomes(t).filter(h => h.x === s.fx && h.y === s.fy)[0], n = G.beeHomes(t).filter(h => h.bees > 0).length; assert(from.bees < 60, 'half of them have left');
  assert(!G.swarmIn(t)); G.S.tick = s.at + 10; assert(G.swarmIn(t) === s, 'it hangs in a tree in the afternoon'); night(t, 1); assert(!w.swarm); const m = G.beeHomes(t).filter(h => h.bees > 0).length, to = s.to && G.beeHomes(t).filter(h => h.queen === Math.floor(G._.nature.years()) && h !== from).length;
  console.log(`\nA swarm of ${s.n} left the tree at ${s.fx},${s.fy} (${Math.round(from.bees)} stayed), hung in one at ${s.x},${s.y} from tick ${s.at % C.DAY} to ${s.until % C.DAY} of the day, and ${s.to ? 'moved into a tree of its own' : 'found no home'}: ${n} peoples before, ${m} after.`); assert(!s.to || m === n + 1);
}

/* ================================================================ 5. saving in the middle */
{
  const t = alone(1); live(t, 12); night(t, 1); const a = G.pack(), nodes = JSON.stringify(t.nodes), back = G.unpack(a); assert.strictEqual(G.pack(), a, 'the same again after loading'); assert.strictEqual(JSON.stringify(G.S.towns[0].nodes), nodes); live(G.S.towns[0], 3); const b = JSON.stringify(G.S.towns[0].nodes.map(n => [n.id, n.k, n.x, n.y])); G.unpack(a); live(G.S.towns[0], 3); assert.strictEqual(JSON.stringify(G.S.towns[0].nodes.map(n => [n.id, n.k, n.x, n.y])), b, 'and it goes on in the same way');
  console.log('\nSaved in the middle and opened again: the same land, and it goes on the same way.');
}

/* ================================================================ 6. slow years and quick ones, the grid, and all the words */
{
  const n = [1, C.LEAP].map(flow => { const t = alone(2); live(t, 1); G.S.flow = flow; night(t, 1); const ids = new Set(t.nodes.map(q => q.id)), from = G.cal(); let came = 0, gone; const end = G.inYears(3); while (G.cal() < end) night(t, 1); came = t.nodes.filter(q => !ids.has(q.id)).length; gone = [...ids].filter(id => !t.nodes.some(q => q.id === id)).length; return [came, gone, G._.nature.years() - from / C.DAY / C.YEAR]; });
  console.log(`\nIn three years lived day by day ${n[0][0]} came up and ${n[0][1]} went; in three that flew by ${n[1][0]} and ${n[1][1]}.`); assert(Math.abs(n[0][0] / n[1][0] - 1) < 0.35, 'the same pace on the calendar');
  const t = alone(3); live(t, 20); const cost = (x, y) => (G.canStand(x, y) ? 1 : 0), before = []; for (let y = 0; y < 80; y++) for (let x = 0; x < 144; x++) before.push(cost(x, y), G.nodeAt(x, y) ? G.nodeAt(x, y).id : 0); const home = G.waterNear(t.camp.x, t.camp.y); G.refreshGrid(); let i = 0; for (let y = 0; y < 80; y++) for (let x = 0; x < 144; x++) { assert.strictEqual(cost(x, y), before[i++], 'the grid is the same as one that is worked out anew'); assert.strictEqual(G.nodeAt(x, y) ? G.nodeAt(x, y).id : 0, before[i++]); } assert(home);
  t.nodes.forEach(n => { const l = G.livingKind(n.k) || n.k === 'hive' || n.k === 'oldtree' ? G.plantWords(n, t) : ['x']; if (!l.length) bad.push('no words for ' + n.k); l.forEach(s => { if (!s || /undefined|NaN|\{|\}|  |null|\u2014|!/.test(s)) bad.push(n.k + ': ' + s); }); }); const seen = {}; t.nodes.forEach(n => { const k = n.k + (n.young ? ' young' : n.down ? ' down' : n.cut ? ' cut' : ''); if (G.livingKind(n.k) && !seen[k]) seen[k] = G.plantWords(n, t).join(' '); else if (n.k === 'hive' && !seen[k]) seen[k] = G.plantWords(n, t).join(' '); });
  console.log(''); Object.keys(seen).slice(0, 40).forEach(k => console.log(pad(k, 18) + seen[k]));
}
console.log(bad.length ? '\nTO LOOK AT:\n' + bad.join('\n') : '\nEverything holds.');
