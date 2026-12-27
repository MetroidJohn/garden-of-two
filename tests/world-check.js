/* Is every land complete, can all of it be reached on foot, and can one walk all the way around the world? It keeps its own walking
   grid, so it does not trust the one in js/20-world.js.
   node tests/world-check.js [how many seeds, 240] [first seed, 1]            exits with an error if anything is missing anywhere */
'use strict';
const path = require('path'), js = process.env.GAME || path.join(__dirname, '../js');
for (const f of ['00-core.js', '10-catalog.js']) require(path.join(js, f));
require(path.resolve(process.env.WORLD || path.join(js, '20-world.js')));
const T = G.T, W = G.C.W, H = G.C.H, many = +(process.argv[2] || 240), first = +(process.argv[3] || 1);
const NEED = { oldtree: 1, figtree: 3, appletree: 3, berrybush: 7 }, CLOSE = ['rocks', 'flintbed', 'claybank', 'oak', 'pine', 'reeds', 'tallgrass', 'wildgrain', 'fishing'];
const bad = [], stats = { nodes: [], ms: [], walk: {}, kinds: {}, round: [], animals: {} };
const wrap = x => (x % W + W) % W, at = (x, y) => y * W + wrap(x), isWet = t => t === T.SHALLOW || t === T.DEEP;

function newWorld(seed) { G.S = { v: 1, seed, rng: seed | 0, tick: 0, next: 1, builds: [], people: [], nodes: [], animals: [], custom: {}, known: {} }; G.makeMap(seed); G.emit('loaded'); return G.S; }
function walls(S, more) {
  const m = S.map, shut = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) if ([T.DEEP, T.CLIFF, T.HEDGE].includes(m.t[i])) shut[i] = 1;
  for (const n of S.nodes) if (G.NODE[n.k].solid) { shut[at(n.x, n.y)] = 1; if (n.k === 'oldtree') shut[at(n.x + 1, n.y)] = 1; }
  for (const [x, y] of more || []) shut[at(x, y)] = 1;
  return shut;
}
function flood(S, more) {
  const shut = walls(S, more), seen = new Uint8Array(W * H), stack = [at(S.map.camp.x, S.map.camp.y)]; let n = 0;
  while (stack.length) { const k = stack.pop(); if (shut[k] || seen[k]) continue; seen[k] = 1; n++; const x = k % W, y = (k - x) / W; stack.push(at(x + 1, y), at(x - 1, y)); if (y) stack.push(k - W); if (y < H - 1) stack.push(k + W); }
  seen.count = n; seen.shut = shut; return seen;
}
const around = (seen, x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (y + b >= 0 && y + b < H && seen[at(x + a, y + b)]) return true; return false; };
/* The shortest walk from the camp eastward that comes home from the west, on a map unrolled three times over; ice only counts when told to. */
function roundTheWorld(S, ice) {
  const shut = walls(S), w3 = W * 3, c = S.map.camp, start = c.y * w3 + c.x + W / 2, back = new Int32Array(w3 * H).fill(-1), q = [start]; back[start] = start;
  for (let n = 0; n < q.length; n++) {
    const k = q[n], x = k % w3, y = (k - x) / w3;
    if (k === start + W) { const way = []; for (let i = k; i !== start; i = back[i]) way.push([i % w3 - W / 2, Math.floor(i / w3)]); return way.reverse(); }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * w3 + X; if (X < 0 || Y < 0 || X >= w3 || Y >= H || back[j] >= 0) continue; const t = at(X - W / 2, Y); if (shut[t] || (!ice && S.map.t[t] === T.ICE)) continue; back[j] = k; q.push(j); }
  }
  return null;
}
function checkSteps(p, x, y, say, what) {                                      // every step to a free neighbor, no corner cut
  for (let i = 0; i < p.length; i += 2) { const dx = G.dx(x, p[i]), dy = p[i + 1] - y; if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (!dx && !dy) || !G.canStand(p[i], p[i + 1]) || p[i] < 0 || p[i] >= W || (dx && dy && (!G.canStand(p[i], y) || !G.canStand(x, p[i + 1])))) { say(`a bad step ${what} at ${p[i]},${p[i + 1]}`); return; } x = p[i]; y = p[i + 1]; }
}

for (let seed = first; seed < first + many; seed++) {
  const t0 = process.hrtime.bigint(), S = newWorld(seed), ms = Number(process.hrtime.bigint() - t0) / 1e6, m = S.map, c = m.camp, g = m.garden, say = t => bad.push(`seed ${seed}: ${t}`);
  stats.ms.push(ms); stats.nodes.push(S.nodes.length);
  const seen = flood(S), kind = (x, y) => m.t[at(x, y)], count = {}, inside = n => (G.dx(g.x, n.x) / (g.rx + 0.7)) ** 2 + ((n.y - g.y) / (g.ry + 0.7)) ** 2 <= 1;
  if (!seen[at(c.x, c.y)]) say('the camp itself is blocked');
  // everything there, and everything within reach
  for (const n of S.nodes) {
    if (!around(seen, n.x, n.y)) say(`${n.k} at ${n.x},${n.y} cannot be reached`);
    count[n.k] = (count[n.k] || 0) + 1;
    const t = kind(n.x, n.y); if (G.NODE[n.k].water ? !isWet(t) : [T.DEEP, T.CLIFF, T.HEDGE, T.ICE].includes(t)) say(`${n.k} stands on the wrong ground`);
    if (n.k === 'oldtree' && n.x + 2 > W) say('the old tree straddles the seam');
  }
  for (const k in G.NODE) { if (G.NODE[k].below) continue; const n = count[k] || 0; if (n < (NEED[k] || 3)) say(`only ${n} ${k}`); (stats.kinds[k] = stats.kinds[k] || []).push(n); }
  if (S.nodes.length < 1050 || S.nodes.length > 1500) say(`${S.nodes.length} nodes`);
  let lost = 0; for (let i = 0; i < W * H; i++) if (!seen[i] && !seen.shut[i]) lost++;
  if (lost) say(`${lost} walkable tiles are cut off`);
  const taken = new Map(); for (const n of S.nodes) { if (taken.has(at(n.x, n.y))) say('two nodes on one tile'); taken.set(at(n.x, n.y), n); }
  for (const n of S.nodes) if (G.NODE[n.k].solid) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const o = (a || b) && taken.get(at(n.x + a, n.y + b)); if (o && G.NODE[o.k].solid) say(`${n.k} and ${o.k} stand too close at ${n.x},${n.y}`); }
  // the garden
  const own = {}; S.nodes.filter(inside).forEach(n => own[n.k] = (own[n.k] || 0) + 1);
  for (const [k, n] of [['oldtree', 1], ['figtree', 3], ['appletree', 3], ['berrybush', 7], ['tallgrass', 3], ['flowers', 3], ['herbs', 2], ['reeds', 2]]) if ((own[k] || 0) < n) say(`the garden has ${own[k] || 0} ${k}`);
  for (const n of S.nodes) if (Math.abs(n.x - c.x) <= 4 && Math.abs(n.y - c.y) <= 4) say(`${n.k} in the clearing`);
  for (let y = c.y - 4; y <= c.y + 4; y++) for (let x = c.x - 4; x <= c.x + 4; x++) if (kind(x, y) !== T.GARDEN) say(`the clearing is not open at ${x},${y}`);
  if (Math.abs(c.x - W / 2) > 6) say('the camp is not near the middle');
  const w = G.waterNear(c.x, c.y); if (!w || G.path(c.x, c.y, { x: w.x, y: w.y }).length > 28) say('no water close by');
  // the hedge holds, except at its four gates, three wide
  const plug = [];
  for (const q of m.gates) for (let i = -1; i <= 1; i++) { const across = q.side === 'n' || q.side === 's'; for (let k = -2; k <= 2; k++) plug.push(across ? [q.x + i, q.y + k] : [q.x + k, q.y + i]); if (!seen[across ? at(q.x + i, q.y) : at(q.x, q.y + i)]) say(`the ${q.side} gate is not open`); }
  if (m.gates.length !== 4) say('not four gates'); if (flood(S, plug).count > 330) say('the hedge leaks');
  // the river: each ford alone is enough, and the bridge spans it
  const b = m.bridgeSpot, way = Math.sign(b.x - c.x), beyond = [b.x + (way > 0 ? 6 : -3), b.y];
  if (m.fords.length < 2) say('fewer than two fords');
  m.fords.forEach((f, i) => { const all = []; m.fords.forEach((o, j) => { if (j !== i) for (let y = o.y - 3; y <= o.y + 3; y++) for (let x = o.x - 9; x <= o.x + 9; x++) if (kind(x, y) === T.SHALLOW) all.push([x, y]); }); if (!flood(S, all)[at(...beyond)]) say(`ford ${i + 1} alone does not reach the far bank`); });
  for (let y = b.y; y < b.y + 2; y++) { let wet = 0; for (let x = b.x; x < b.x + 4; x++) if (isWet(kind(x, y))) wet++; if (wet < 3) say('the bridge spot has no river under it'); if (!seen[at(b.x - 1, y)] || !seen[at(b.x + 4, y)]) say('an end of the bridge spot cannot be reached'); }
  const trip = () => { const p = G.path(c.x, c.y, { x: beyond[0], y: beyond[1] }); if (!p) return 1e9; let s = 0; for (let i = 0; i < p.length; i += 2) s += 1 / G.paceAt(p[i], p[i + 1]); return s; };
  const before = trip(); S.builds.push({ id: 1, k: 'bridge', x: b.x, y: b.y, w: 4, h: 2 }); G.refreshGrid(); const after = trip(); S.builds.pop(); G.refreshGrid();
  if (before > 1e8 || after > 1e8) say('no way over the river'); else if (after > before - 5) say(`the bridge does not help (${before.toFixed(0)} before, ${after.toFixed(0)} after)`);
  if (G.dist(b.x + 2, b.y, c.x, c.y) > 20) say('the bridge spot is far from the camp');
  // the first year: close by, and a short walk
  for (const k of CLOSE) {
    const near = S.nodes.filter(n => n.k === k && !inside(n) && G.dist(n.x, n.y, c.x, c.y) <= 16), steps = near.map(n => { const p = G.path(c.x, c.y, { x: n.x, y: n.y, near: 1 }); return p ? p.length / 2 : 999; }).sort((p, q) => p - q);
    if (!near.length) say(`no ${k} within 16 tiles`); else if (steps[0] > 27) say(`the nearest ${k} is ${steps[0]} steps away`);
    (stats.walk[k] = stats.walk[k] || []).push(steps[0] || 999);
  }
  // the globe: ice at both ends, steppe and sea on the far side, and a way all around that comes home from the other side
  for (let x = 0; x < W; x++) if (kind(x, 0) !== T.ICE || kind(x, H - 1) !== T.ICE) { say('a pole is not ice'); break; }
  let dry = 0, sea = 0; for (let k = 0; k < W * H; k++) { const far = Math.abs(G.dx(c.x, k % W)) > 40; if (far && m.t[k] === T.DRY) dry++; if (far && m.t[k] === T.DEEP) sea++; }
  if (dry < 250) say(`hardly any steppe (${dry})`); if (sea < 200) say(`hardly any sea (${sea})`);
  if (!S.nodes.some(n => n.k === 'oilseep' && kind(n.x, n.y) === T.DRY)) say('no oil in the steppe');
  const loop = G.C.ROUND ? roundTheWorld(S, false) : null;                    // only while this land was a small globe of its own; now it is a piece of a large planet: js/15-planet.js
  if (!G.C.ROUND) ; else if (!loop) say('one cannot walk around the world' + (roundTheWorld(S, true) ? ' except over the ice' : '')); else {
    stats.round.push(loop.length);
    let x = c.x, y = c.y, turn = 0;                                            // now walk it with G.path, from one point on that way to the next
    for (let i = 24; ; i += 24) { const q = loop[Math.min(i, loop.length - 1)], p = G.path(x, y, { x: wrap(q[0]), y: q[1] }); if (!p) { say('G.path loses its way around the world'); break; } checkSteps(p, x, y, say, 'on the way around'); for (let j = 0; j < p.length; j += 2) { turn += G.dx(x, p[j]); x = p[j]; y = p[j + 1]; } if (i >= loop.length - 1) break; }
    if (turn !== W) say(`the walk around the world turned ${turn} tiles, not ${W}`);
  }
  // paths over the seam are as short as anywhere else
  let tried = G.C.ROUND ? 0 : 9; for (let y = 6; y < H - 6 && tried < 4; y += 3) if (seen[at(W - 3, y)] && seen[at(2, y)]) { const p = G.path(W - 3, y, { x: 2, y }), q = G.path(2, y, { x: W - 3, y, near: 1 }); if (!p || !q) say('no path over the seam'); else { tried++; checkSteps(p, W - 3, y, say, 'over the seam'); checkSteps(q, 2, y, say, 'over the seam'); if (p.length / 2 > 60) say(`a path of ${p.length / 2} steps for 5 tiles over the seam`); } }
  if (!tried) say('nothing to test at the seam');
  for (const a of S.animals) { stats.animals[a.k] = (stats.animals[a.k] || 0) + 1; if (!around(seen, Math.floor(a.x), Math.floor(a.y))) say(`${a.k} out of reach`); }
}
const lays = {}; for (let s = first; s < first + many; s++) { G.makeMap(s); const l = G.S.map.lay, k = `${l.up > 0 ? 'north' : 'south'} ${l.range}`; lays[k] = (lays[k] || 0) + 1; } console.log('mountains: ' + Object.keys(lays).sort().map(k => k + ' ' + lays[k]).join(', '));
const mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1], top = a => Math.max(...a), low = a => Math.min(...a);
console.log(`${many} lands: ${low(stats.nodes)} to ${top(stats.nodes)} nodes (middle ${mid(stats.nodes)}), made in ${mid(stats.ms).toFixed(0)} ms (slowest ${top(stats.ms).toFixed(0)})`);
console.log('fewest and middle of each kind: ' + Object.keys(stats.kinds).map(k => `${k} ${low(stats.kinds[k])}/${mid(stats.kinds[k])}`).join(', '));
console.log('steps from camp to the nearest, middle and worst: ' + CLOSE.map(k => `${k} ${mid(stats.walk[k])}/${top(stats.walk[k])}`).join(', '));
if (stats.round.length) console.log(`around the world on foot, without the ice: ${low(stats.round)} to ${top(stats.round)} steps (middle ${mid(stats.round)})`);
console.log('animals on average: ' + Object.keys(stats.animals).map(k => `${k} ${(stats.animals[k] / many).toFixed(1)}`).join(', '));
if (bad.length) { console.log(bad.length + ' problem(s):'); bad.slice(0, +(process.env.SHOW || 40)).forEach(b => console.log('  ' + b)); process.exitCode = 1; } else console.log('No problems.');
