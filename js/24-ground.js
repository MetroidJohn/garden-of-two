/* Garden of Two — what lies under the ground.

   Nobody put it there and nobody can see it from above. Every land of the planet has a list of what is buried in it: seams of coal, veins of ore that
   wind downward, lenses of salt, pockets of oil, hollows, and the bones of things that were here first. The list is worked out from the seed of the
   planet and from the country above it, always the same, so it is never saved. A mine or a quarry is a slice through that: 28 cells across and up to 40 deep.
   What is saved is only which cells are gone (S.mines, design/GROUND.md).

   No land has everything. At least two of the eight things people go to war for are missing under every one of them.

     G.cellAt(m, cx, cy)   what lies there. Row 0 is right below the grass. One lookup in a table that is made once for every mine
     G.isDug(m, cx, cy)    is it gone?
     G.reach(m)            what can be got at from the tunnels as they are now
     G.digCell(m, cx, cy)  takes one cell out
   Who digs, where and why is in js/41-digging.js. */
(function () {
  'use strict';
  var W = 28, H = 40, MID = 14, N = W * H, CW = 144, CH = 80;                 // MID: the column of the shaft, right below the entrance
  function cell(name, hard, gives) { return { name: name, hard: hard, gives: gives || {} }; }
  G.CELL = {
    earth: cell('Earth', 1), clay: cell('Clay', 1, { clay: 3 }), gravel: cell('Gravel', 1, { stone: 1 }), stone: cell('Rock', 3, { stone: 3 }), hard: cell('Very hard rock', 5, { stone: 2 }), flint: cell('Flint', 3, { flint: 3 }),
    coal: cell('Coal', 2, { coal: 3 }), copper: cell('Copper ore', 3, { copper_ore: 2 }), tin: cell('Tin ore', 3, { tin_ore: 2 }), iron: cell('Iron ore', 4, { iron_ore: 2 }), gold: cell('Gold', 4, { gold: 1 }),
    salt: cell('Rock salt', 2, { salt: 3 }), gem: cell('Crystals', 5, { gem: 1 }), oil: cell('Oil', 1, { oil: 4 }), water: cell('Water', 1), cave: cell('A hollow', 1), bone: cell('A very old bone', 3), lost: cell('Something somebody lost', 1)
  };
  var IDS = Object.keys(G.CELL), NO = {}, CELL_OF = {}; IDS.forEach(function (k, i) { NO[k] = i; });
  ['clay', 'flint', 'coal', 'salt', 'gem', 'oil', 'gold'].forEach(function (k) { CELL_OF[k] = k; }); CELL_OF.stone = 'stone'; CELL_OF.copper_ore = 'copper'; CELL_OF.tin_ore = 'tin'; CELL_OF.iron_ore = 'iron';
  G.BELOW = CELL_OF;                                                           // the raw materials that can be dug for, and the cell each comes in
  G.MINE = { W: W, H: H, MID: MID, PIT: 6 };
  var EARTH = NO.earth, CLAY = NO.clay, GRAVEL = NO.gravel, STONE = NO.stone, HARD = NO.hard, CAVE = NO.cave, GEM = NO.gem, WATER = NO.water;

  /* ================================================================ chance that never changes */
  function hash(x, y, s) { return G.hash(x, y, s); }
  function soft(x, y, s) {
    var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a, b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    a = hash(i, j, s); a += (hash(i + 1, j, s) - a) * u; b = hash(i, j + 1, s); b += (hash(i + 1, j + 1, s) - b) * u; return a + (b - a) * v;
  }

  /* ================================================================ one land: what is buried in it
     ORES: how much each thing likes the country above it, [anywhere, hills, plains, woods, dry land, water nearby, ice]. */
  var ORES = {
    copper: [0.35, 1.2, 0, 0.1, 0.5, 0, 0.1], tin: [0.1, 1, 0, 0.3, 0.1, 0.1, 0.1], iron: [0.4, 0.8, 0.1, 0.3, 0.4, 0.1, 0.2], coal: [0.25, 0.3, 0.75, 0.5, 0, 0.2, 0.2],
    gold: [0.05, 0.9, 0, 0, 0.2, 0.5, 0], salt: [0.15, 0, 0.6, 0, 1.1, 0.1, 0], gem: [0.05, 0.9, 0, 0.3, 0.1, 0, 0.3], oil: [0.05, 0, 0.15, 0, 1.4, 0.1, 0.5]
  };
  /* How the bodies of ore lie: how many in a land, first and last row they begin in, how long they are, and how far to either side they can still be met. */
  var VEINS = { copper: [15, 3, 13, 9, 20, 6], tin: [10, 4, 15, 6, 14, 5], iron: [15, 4, 18, 9, 22, 6], gold: [8, 13, 30, 3, 8, 5] };
  var NODES = { copperrock: 'copper', tinrock: 'tin', ironrock: 'iron', goldrock: 'gold', coalrock: 'coal', oilseep: 'oil' };
  var lands = {}, landsOf = null, tables = new WeakMap(), reaches = new WeakMap();
  function forget() { lands = {}; landsOf = G.S; tables = new WeakMap(); reaches = new WeakMap(); }
  G.on('loaded', forget);

  function townOn(cx, cy) { var l = (G.S && G.S.towns) || [], i; for (i = 0; i < l.length; i++) if ((l[i].cx || 0) === cx && (l[i].cy || 0) === cy) return l[i]; return null; }
  function land(cx, cy) {
    if (landsOf !== G.S) forget();
    var key = cx + ',' + cy; return lands[key] || (lands[key] = bury(cx, cy));
  }
  function bury(cx, cy) {
    var t = townOn(cx, cy), piece = t && t.map ? null : G.P ? G.P.piece(((cx % G.P.NX) + G.P.NX) % G.P.NX, cy) : null, map = t && t.map ? t.map : piece || G.S.map, w = map.w || CW, h = map.h || CH, tiles = map.t, s = Math.imul((G.S.seed | 0) + 17, 7919) ^ Math.imul(cx + 1000, 92821) ^ Math.imul(cy + 1000, 68917);
    var l = { cx: cx, cy: cy, s: s, w: w, h: h, bodies: [], seams: [], has: {}, share: null, gw: Math.ceil(w / 4) + 1, gh: Math.ceil(h / 4) + 1 }, r = G.seeded(s), sum = [1, 0, 0, 0, 0, 0, 0], all = 0, gx, gy, i, j, k, n, a, b, x, y, v, list, o;
    /* how stony and how wet the country is, in squares of 4 x 4 tiles, a little blurred */
    l.rock = new Float32Array(l.gw * l.gh); l.wet = new Float32Array(l.gw * l.gh);
    var rock = new Float32Array(l.gw * l.gh), wet = new Float32Array(l.gw * l.gh);
    for (gy = 0; gy < l.gh; gy++) for (gx = 0; gx < l.gw; gx++) for (i = 0; i < 4; i++) {
      x = Math.min(w - 1, gx * 4 + (i & 1) * 2); y = Math.min(h - 1, gy * 4 + (i >> 1) * 2); k = tiles[y * w + x]; all++;
      sum[k === 4 || k === 7 ? 1 : k === 0 || k === 1 || k === 8 || k === 9 ? 2 : k === 2 || k === 12 ? 3 : k === 11 || k === 3 ? 4 : k === 5 || k === 6 ? 5 : 6]++;
      rock[gy * l.gw + gx] += k === 7 || k === 4 ? 0.25 : k === 11 ? 0.12 : 0; wet[gy * l.gw + gx] += k === 5 || k === 6 ? 0.25 : 0;
    }
    for (gy = 0; gy < l.gh; gy++) for (gx = 0; gx < l.gw; gx++) {
      for (a = b = n = 0, j = -2; j <= 2; j++) for (i = -2; i <= 2; i++) if (gx + i >= 0 && gy + j >= 0 && gx + i < l.gw && gy + j < l.gh) { v = i || j ? Math.abs(i) === 2 || Math.abs(j) === 2 ? 0.35 : 0.8 : 1.4; n += v; a += rock[(gy + j) * l.gw + gx + i] * v; b += wet[(gy + j) * l.gw + gx + i] * v; }
      l.rock[gy * l.gw + gx] = a / n; l.wet[gy * l.gw + gx] = b / n;
    }
    l.share = { hill: sum[1] / all, plain: sum[2] / all, wood: sum[3] / all, dry: sum[4] / all, wet: sum[5] / all, ice: sum[6] / all };
    /* what is there at all: the four to six things that suit this country best */
    list = Object.keys(ORES).map(function (id) { var q = ORES[id], m = q[0], c; for (c = 1; c < 7; c++) m += q[c] * Math.min(1, sum[c] / all * 1.8); return [m + r() * 0.75, id]; }).sort(function (p, q) { return q[0] - p[0]; });
    n = 4 + (r() < 0.6 ? 1 : 0) + (r() < 0.25 ? 1 : 0); list.slice(0, n).forEach(function (q) { l.has[q[1]] = q[0]; });
    function likes(id, x, y) { var q = ORES[id], g = l.rock[Math.min(l.gh - 1, y >> 2) * l.gw + Math.min(l.gw - 1, x >> 2)]; return q[1] * g + (q[2] + q[3] + q[4] * 0.7) * (1 - g); }
    function place(id, tries) { var best = null, top = -9, px, py, u; while (tries--) { px = 2 + Math.floor(r() * (w - 4)); py = 2 + Math.floor(r() * (h - 4)); u = likes(id, px, py) + r() * 0.3; if (u > top) { top = u; best = [px, py]; } } return best; }
    for (k in VEINS) if (l.has[k]) for (o = VEINS[k], i = 0, n = o[0]; i < n; i++) { a = place(k, 5); l.bodies.push({ k: k, how: 'vein', x: a[0], y: a[1], row: Math.round(o[1] + r() * (o[2] - o[1])), len: Math.round(o[3] + r() * (o[4] - o[3])), r: o[5], lean: r() < 0.5 ? -1 : 1, fat: 0.25 + r() * 0.35, s: Math.floor(r() * 1e9) }); }
    if (l.has.coal) for (n = 2 + (r() < 0.6 ? 1 : 0), i = 0; i < n; i++) l.seams.push({ row: 7 + i * 9 + r() * 6, dx: (r() - 0.5) * 0.24, dy: (r() - 0.5) * 0.3, thick: 1 + r() * 1.1, s: s + 40 + i });
    if (l.has.salt) for (i = 0; i < 6; i++) { a = place('salt', 4); l.bodies.push({ k: 'salt', how: 'lens', x: a[0], y: a[1], row: 9 + r() * 14, rx: 7 + r() * 9, ry: 1.3 + r() * 1.7, r: 13, s: Math.floor(r() * 1e9) }); }
    if (l.has.oil) for (i = 0; i < 7; i++) { a = place('oil', 4); l.bodies.push({ k: 'oil', how: 'lens', x: a[0], y: a[1], row: 20 + r() * 13, rx: 4 + r() * 5, ry: 1.2 + r() * 1.5, r: 9, s: Math.floor(r() * 1e9) }); }
    if (l.has.gem) for (i = 0; i < 16; i++) { a = place('gem', 4); l.bodies.push({ k: 'gem', how: 'vein', x: a[0], y: a[1], row: 21 + Math.floor(r() * 16), len: 2 + Math.floor(r() * 3), r: 5, lean: r() < 0.5 ? -1 : 1, fat: 0.4, s: Math.floor(r() * 1e9) }); }
    for (i = 0; i < 13; i++) l.bodies.push({ k: 'cave', how: 'lens', x: Math.floor(r() * w), y: Math.floor(r() * h), row: 7 + r() * 25, rx: 1.6 + r() * 2.6, ry: 0.8 + r() * 1.1, r: 5, bright: r() < (l.has.gem ? 0.75 : 0.3), s: Math.floor(r() * 1e9) });
    for (i = 0; i < 11; i++) l.bodies.push({ k: 'bone', how: 'bone', x: Math.floor(r() * w), y: Math.floor(r() * h), row: 4 + Math.floor(r() * 12), len: 4 + Math.floor(r() * 3), r: 3, lean: r() < 0.5 ? -1 : 1, s: Math.floor(r() * 1e9) });
    /* What shows on the surface goes on below. Under some of it there is almost nothing: a pocket, and then rock again. Without a town, nobody has looked. */
    ((t ? t.nodes : piece && piece.nodes) || []).forEach(function (q) {
      var id = NODES[q.k], z, deep; if (!id) return; z = Math.floor(hash(q.x, q.y, s + IDS.indexOf(id)) * 1e9); deep = l.has[id] ? 0.45 + (z % 97) / 97 * 0.7 : 0.12 + (z % 89) / 89 * 0.2;
      if (id === 'coal') l.bodies.push({ k: id, how: 'seam', x: q.x, y: q.y, row: 1, len: Math.round(6 + deep * 14), r: 6, lean: z & 1 ? 1 : -1, thick: 1 + (z >> 3) % 2, s: z, vein: true });
      else if (id === 'oil') l.bodies.push({ k: id, how: 'lens', x: q.x, y: q.y, row: 13 + z % 12, rx: 2 + deep * 6, ry: 0.7 + deep * 1.7, r: 9, s: z, vein: true });
      else { v = VEINS[id]; l.bodies.push({ k: id, how: 'vein', x: q.x, y: q.y, row: 1, len: Math.max(3, Math.round(v[4] * 1.15 * deep)), r: v[5], lean: z & 1 ? 1 : -1, fat: 0.2 + (z % 41) / 100, s: z, vein: true }); }
    });
    return l;
  }
  /* The same for a town: {hill, plain, wood, dry, wet, ice}: shares of the country, and which things lie below it at all. */
  G._.landBelow = function (t) { var l = land(t.cx || 0, t.cy || 0); return { share: l.share, has: Object.keys(l.has) }; };
  function between(grid, l, x, y) {
    x = G.clamp(x / 4 - 0.25, 0, l.gw - 1.001); y = G.clamp(y / 4 - 0.25, 0, l.gh - 1.001);
    var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = j * l.gw + i, a = grid[k] + (grid[k + 1] - grid[k]) * u, b = grid[k + l.gw] + (grid[k + l.gw + 1] - grid[k + l.gw]) * u; return a + (b - a) * v;
  }
  /* How many rows of earth, clay and gravel lie on the rock at one spot. Here and there the rock comes up by itself, also under grass. */
  var soil = { earth: 0, clay: 0, gravel: 0, rock: 0 };
  function cover(l, x, y) {
    var g = between(l.rock, l, x, y), w = between(l.wet, l, x, y), up = soft(x / 13, y / 11, l.s + 1), a = soft(x / 6.5, y / 9, l.s + 2), b = soft(x / 8, y / 9, l.s + 3), c = soft(x / 5, y / 7, l.s + 4);
    g = Math.min(1, g * 1.35 + (up > 0.66 ? (up - 0.66) * 3.4 : 0));
    soil.earth = Math.max(g > 0.75 && a < 0.5 ? 0 : 1, Math.round(0.5 + (1 - g) * 2.4 + a * 1.7 - 0.6)); soil.clay = Math.round((1 - g) * (b * 2.3 + w * 3)); soil.gravel = Math.round(c * (0.5 + (1 - g) * 0.9 + w * 2.4)); soil.rock = soil.earth + soil.clay + soil.gravel;
    return soil;
  }

  /* ================================================================ one slice of it */
  function slice(l, x0, y) {
    var c = new Uint8Array(N), i, j, x, k, o, hard, n = 0, b, d;
    for (i = 0; i < W; i++) {
      x = x0 + i; o = cover(l, x, y);
      for (j = 0; j < H; j++) {
        k = j < o.earth ? EARTH : j < o.earth + o.clay ? CLAY : j < o.rock ? GRAVEL : STONE;
        if (k === STONE) { hard = soft(x / 3.7, j / 2.6 + y * 0.37, l.s + 5); if (hard > 0.83 - j * 0.0085) k = HARD; else if (j < 11 && hash(x, j * 7 + (y >> 1), l.s + 6) < 0.035) k = NO.flint; }
        c[j * W + i] = k;
      }
    }
    function put(px, row, id, over) { px = Math.round(px) - x0; row = Math.round(row); if (px < 0 || px >= W || row < 1 || row >= H) return; if (over && c[row * W + px] !== over) return; c[row * W + px] = id; n++; }
    l.seams.forEach(function (q) {
      for (i = 0; i < W; i++) { x = x0 + i; if (soft(x / 19, y / 17, q.s) < 0.44) continue; d = q.row + q.dx * (x - 72) + q.dy * (y - 40) + (soft(x / 6, y / 6, q.s + 9) - 0.5) * 1.6; if (d < 4 || d > H - 2) continue; for (j = 0; j < q.thick; j++) put(x, d + j, NO.coal); }
    });
    for (b = 0; b < l.bodies.length; b++) {
      o = l.bodies[b]; d = y - o.y; if (Math.abs(d) > o.r || Math.abs(o.x - x0 - W / 2) > W / 2 + 26) continue;
      draw(o, d, put, c, x0);
    }
    /* water stands somewhere, and here and there it runs */
    k = level(l, x0 + MID, y);
    for (i = 0; i < W; i++) if (hash(x0 + i >> 1, y >> 1, l.s + 7) < 0.13) { j = k + Math.floor(hash(x0 + i >> 1, y >> 1, l.s + 8) * 4) - 1; put(x0 + i, j, WATER, STONE); }
    for (i = 1; i < W - 1; i++) if (hash(x0 + i, y >> 1, l.s + 9) < 0.03) { j = 1 + Math.floor(hash(x0 + i, y, l.s + 10) * 3); if (c[j * W + i] <= GRAVEL) c[j * W + i] = NO.lost; }
    return c;
  }
  function draw(o, d, put, c, x0) {
    var r = G.seeded(o.s), id = NO[o.k], x = o.x + d * (o.lean || 1) * 0.5, row = o.row, n, i, j, rx, ry, q;
    if (o.how === 'vein') {
      n = Math.round(o.len * (1 - Math.abs(d) / (o.r + 1.5))); row += o.vein ? Math.min(3, Math.abs(d) >> 1) : 0; if (n < 2) return;
      while (n > 0) { put(x, row, id); n--; if (r() < o.fat) { put(x + 1, row, id); n -= 0.5; } if (r() < 0.6) row++; else x += r() < 0.76 ? o.lean : -o.lean; }
    } else if (o.how === 'seam') {
      n = Math.round(o.len * (1 - Math.abs(d) / (o.r + 2)));
      for (i = 0; i < n; i++) { for (j = 0; j < o.thick; j++) put(o.x + i * o.lean, row + i * 0.42 + j, id); if (i < 2) put(o.x - o.lean * (i + 1), row, id); }
    } else if (o.how === 'lens') {
      q = 1 - Math.abs(d) / (o.r + 1); rx = o.rx * (0.4 + 0.6 * q); ry = o.ry * (0.35 + 0.65 * q); x = o.x; if (row - ry > H) return;
      for (j = -Math.ceil(ry); j <= Math.ceil(ry); j++) for (i = -Math.ceil(rx); i <= Math.ceil(rx); i++) if (i * i / (rx * rx) + j * j / (ry * ry) <= 1 + (hash(i, j, o.s) - 0.5) * 0.35) put(x + i, row + j, id);
      if (o.bright) for (i = -Math.ceil(rx) - 1; i <= Math.ceil(rx) + 1; i++) for (j = -Math.ceil(ry) - 1; j <= Math.ceil(ry) + 1; j++) if (hash(i, j, o.s + 3) < 0.3) {
        q = Math.round(row + j) * W + Math.round(x + i) - x0; if (Math.round(x + i) - x0 < 1 || Math.round(x + i) - x0 > W - 2 || Math.round(row + j) < 2 || Math.round(row + j) > H - 2) continue;
        if (c[q] !== CAVE && (c[q - 1] === CAVE || c[q + 1] === CAVE || c[q - W] === CAVE || c[q + W] === CAVE)) c[q] = GEM;
      }
    } else for (i = 0; i < o.len; i++) put(o.x + i, row + (i * 0.35 * o.lean), id);                             // a bone, lying as it fell
  }
  /* The row from which everything stands under water, unless somebody pumps. */
  function level(l, x, y) {
    var w = between(l.wet, l, x, y), g = between(l.rock, l, x, y), s = l.share;
    return Math.round(G.clamp(17 + s.dry * 13 + g * 7 - Math.min(1, w * 3) * 9 + (soft(x / 30, y / 26, l.s + 11) - 0.5) * 11, 8, 34));
  }
  function homeOf(m) { var t; if (m.cx !== undefined) return land(m.cx, m.cy); t = G.S.towns ? G.byId(G.S.towns, m.town) || G.S.towns[0] : {}; return land(t.cx || 0, t.cy || 0); }
  function table(m) { var c; if (landsOf !== G.S) forget(); c = tables.get(m); if (!c) tables.set(m, c = slice(homeOf(m), m.x - MID, m.y)); return c; }
  var lastMine = null, lastTable = null;
  function cells(m) { if (m !== lastMine || landsOf !== G.S) { lastTable = table(m); lastMine = m; } return lastTable; }
  function fallen(m, x, y) { for (var i = 0, f = m.fell; f && i < f.length; i++) if (f[i].cx === x && f[i].cy === y) return true; return false; }
  G.cellAt = function (m, cx, cy) {
    if (cx < 0 || cy < 0 || cx >= m.w || cy >= m.h) return null;
    return m.fell && m.fell.length && fallen(m, cx, cy) ? 'gravel' : IDS[cells(m)[cy * W + cx]];
  };
  G.waterRow = function (m) { return level(homeOf(m), m.x, m.y); };
  /* A slice for looking at a place before anybody digs there. */
  G.lookBelow = function (t, x, y) { return { k: 'mine', town: t.id, cx: t.cx || 0, cy: t.cy || 0, x: x, y: y, w: W, h: H, dug: '', fell: [] }; };
  /* How many cells of one kind lie under a place, down to a row and so many columns to either side of the shaft. */
  var sums = new WeakMap();                                                  // counted once for every mine: what lies in the ground stays there
  G.cellsBelow = function (m, kind, rows, wide) {
    var id = NO[kind], c, q, k, n; if (m.id === undefined || id === undefined) return below(m, id, rows, wide); c = cells(m); q = sums.get(c); if (!q) sums.set(c, q = {}); k = (id * 1000 + Math.min(rows, H)) * 1000 + wide; n = q[k]; return n === undefined ? (q[k] = below(m, id, rows, wide)) : n;
  };
  function below(m, id, rows, wide) { var c = cells(m), n = 0, i, j; for (j = 0; j < Math.min(rows, H); j++) for (i = Math.max(1, MID - wide); i <= Math.min(W - 2, MID + wide); i++) if (c[j * W + i] === id) n++; return n; }
  /* How much rock a pit at this spot would lay open: quick, for choosing among hundreds of spots. */
  G.pitBelow = function (t, x, y, rows) { var l = land(t.cx || 0, t.cy || 0), n = 0, i, o; for (i = -12; i <= 12; i += 2) { o = cover(l, x + i, y); n += Math.max(0, Math.min(rows, 14 - Math.abs(i)) - o.rock) * 2; } return n; };
  /* The bodies of ore of one kind that begin not too deep, for those who can read the signs. */
  G.bodiesOf = function (t, kind, rows) { return land(t.cx || 0, t.cy || 0).bodies.filter(function (o) { return o.k === kind && o.row < rows; }).map(function (o) { return { x: Math.round(o.x), y: o.y, row: Math.round(o.row), vein: !!o.vein }; }); };

  /* ================================================================ which cells are gone: one bit for each, six to a letter, five letters to a row */
  G.isDug = function (m, cx, cy) { return cx >= 0 && cx < m.w && cy >= 0 && cy < m.h && ((m.dug.charCodeAt(cy * 5 + (cx / 6 | 0)) - 48) >> cx % 6 & 1) === 1; };
  function setDug(m, cx, cy, on) {
    var i = cy * 5 + (cx / 6 | 0), v; while (m.dug.length < (cy + 1) * 5) m.dug += '0';
    v = m.dug.charCodeAt(i) - 48; v = on ? v | 1 << cx % 6 : v & ~(1 << cx % 6); m.dug = m.dug.slice(0, i) + String.fromCharCode(48 + v) + m.dug.slice(i + 1);
  }
  G.dugCells = function (m) { var out = [], x, y; for (y = 0; y * 5 < m.dug.length; y++) for (x = 0; x < W; x++) if (G.isDug(m, x, y)) out.push([x, y]); return out; };

  /* ================================================================ what can be got at
     In a mine: whatever lies beside a tunnel that hangs together with the shaft, above the water, no deeper than their gear goes (m.rows) and no harder than
     their tools (m.hard). In a quarry: whatever has open sky above it and the walls left as steps.
     { dist: how far from the entrance each open cell is, -1 for the others; edge: [[cx, cy, kind, may], ...]; have: {item: n};
       more: {item: 1}, rest: {item: n} what a quarry still holds further in } */
  var DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
  /* What is in the walls changes only when somebody digs, what lies ready changes all the time. */
  function withReady(m, r) { var k; r.have = Object.assign({}, r.wall); for (k in m.loose) if (m.loose[k] > 0) r.have[k] = (r.have[k] || 0) + m.loose[k]; return r; }
  function walls(m) { var r = reaches.get(m); return r && r.dug === m.dug && r.rows === m.rows && r.hard === m.hard && r.water === m.water && r.fell === (m.fell ? m.fell.length : 0) && r.shut === (m.shut || 0) && landsOf === G.S ? r : null; }          // as they were worked out the last time, if nobody has dug since
  G.reach = function (m) {
    var r = walls(m); if (r) return withReady(m, r);
    var c = cells(m), dist = new Int16Array(N).fill(-1), seen = new Uint8Array(N), q = [], i, j, d, x, y, k, a, b, pit = m.k === 'quarry', rows = Math.min(m.rows || 6, m.h), dry = m.water === null || m.water === undefined ? H : m.water;
    r = { dug: m.dug, rows: m.rows, hard: m.hard, water: m.water, fell: m.fell ? m.fell.length : 0, shut: m.shut || 0, dist: dist, edge: [], have: {}, more: {}, rest: {}, open: 0, left: W, right: 0 };
    function give(kind) { for (var g in G.CELL[kind].gives) r.have[g] = (r.have[g] || 0) + G.CELL[kind].gives[g]; }
    if (pit) {
      for (y = 0; y < rows; y++) for (x = 1; x < W - 1; x++) {
        if (G.isDug(m, x, y)) { dist[y * W + x] = y; r.open++; r.left = Math.min(r.left, x); r.right = Math.max(r.right, x); continue; }
        if (x < 1 + y || x > W - 2 - y) continue; k = IDS[c[y * W + x]]; for (a in G.CELL[k].gives) r.rest[a] = (r.rest[a] || 0) + G.CELL[k].gives[a]; if (G.CELL[k].hard > (m.hard || 3)) continue;
        if (y === 0 ? G.isDug(m, x - 1, 0) || G.isDug(m, x + 1, 0) : G.isDug(m, x - 1, y - 1) && G.isDug(m, x, y - 1) && G.isDug(m, x + 1, y - 1)) { r.edge.push([x, y, k, true]); give(k); } else for (a in G.CELL[k].gives) r.more[a] = 1;
      }
    } else {
      if (G.isDug(m, MID, 0)) { dist[MID] = 0; q.push(MID); }
      for (i = 0; i < q.length; i++) {
        j = q[i]; x = j % W; y = (j - x) / W; r.open++; r.left = Math.min(r.left, x); r.right = Math.max(r.right, x);
        for (d = 0; d < 4; d++) {
          a = x + DX[d]; b = y + DY[d]; if (a < 0 || b < 0 || a >= W || b >= m.h) continue; k = b * W + a;
          if (G.isDug(m, a, b)) { if (dist[k] < 0 && b < dry) { dist[k] = dist[j] + 1; q.push(k); } continue; }
          if (seen[k]) continue; seen[k] = 1; r.edge.push([a, b, fallen(m, a, b) ? 'gravel' : IDS[c[k]], a > 0 && a < W - 1 && b > 0 && b < rows && b < dry && G.CELL[IDS[c[k]]].hard <= (m.hard || 3)]);
        }
      }
      r.edge.forEach(function (e) { if (e[3] && e[2] !== 'stone' && e[2] !== 'gravel' && e[2] !== 'hard' && e[2] !== 'clay') give(e[2]); });          // walls are left standing: rock comes up only on the way to something else
    }
    r.wall = r.have; reaches.set(m, r); return withReady(m, r);
  };
  /* The way from the entrance to a cell that is open, or to an open one beside it: [[cx, cy], ...]. */
  G.wayDown = function (m, cx, cy) {
    var r = G.reach(m), out = [], d, a, b, best, k; if (m.k === 'quarry') { for (b = 0, a = MID; b < cy; b++) { a += a < cx ? 1 : a > cx ? -1 : 0; out.push([a, b]); } while (a !== cx && out.length < 40) { a += a < cx ? 1 : -1; if (Math.abs(a - cx) || G.isDug(m, a, Math.max(0, cy - 1))) out.push([a, Math.max(0, cy - 1)]); } return out.length ? out : [[MID, 0]]; }
    if (r.dist[cy * W + cx] < 0) { for (best = 1e9, d = 0; d < 4; d++) { a = cx + DX[d]; b = cy + DY[d]; if (a < 0 || b < 0 || a >= W || b >= m.h) continue; k = r.dist[b * W + a]; if (k >= 0 && k < best) { best = k; out[0] = [a, b]; } } if (!out.length) return null; cx = out[0][0]; cy = out[0][1]; } else out = [[cx, cy]];
    for (k = r.dist[cy * W + cx]; k > 0; k--) for (d = 0; d < 4; d++) { a = cx + DX[d]; b = cy + DY[d]; if (a >= 0 && b >= 0 && a < W && b < m.h && r.dist[b * W + a] === k - 1) { cx = a; cy = b; out.unshift([a, b]); break; } }
    return out;
  };
  /* Takes one cell out. What it gave is put down beside the entrance (m.loose), and all else goes on the heap. on: the thing they were after. Returns the kind of cell. */
  G.digCell = function (m, cx, cy, on) {
    var k = G.cellAt(m, cx, cy), g, n, i; if (!k || G.isDug(m, cx, cy)) return null;
    if (m.fell) for (i = m.fell.length - 1; i >= 0; i--) if (m.fell[i].cx === cx && m.fell[i].cy === cy) m.fell.splice(i, 1);
    setDug(m, cx, cy, true); m.depth = Math.max(m.depth || 0, cy + 1); m.heap = (m.heap || 0) + (k === 'cave' ? 0 : 1); m.loose = m.loose || {}; m.taken = m.taken || {};
    for (g in G.CELL[k].gives) {
      n = G.CELL[k].gives[g]; if (m.k !== 'quarry' && g === 'stone' && on !== 'stone') n = k === 'stone' && G.hash(cx, cy, 91) < 0.45 ? 1 : 0;       // most of what comes up on the way to something else is rubble
      if (!n || (g === 'stone' && m.k !== 'quarry' && (m.loose.stone || 0) >= 30)) continue;
      m.loose[g] = (m.loose[g] || 0) + n; m.taken[g] = (m.taken[g] || 0) + n;
    }
    return k;
  };
  /* A cell comes down again. Whatever was in it is long gone: it is rubble now. */
  G.fillCell = function (m, cx, cy) { if (!G.isDug(m, cx, cy)) return false; setDug(m, cx, cy, false); (m.fell = m.fell || []).push({ cx: cx, cy: cy, t: G.S.tick }); return true; };

  /* ================================================================ asking about it */
  G.mineAt = function (id) { var l = (G.S && G.S.mines) || [], i; for (i = 0; i < l.length; i++) if (l[i].build === id) return l[i]; return null; };
  G.minesOf = function (t) { var l = (G.S && G.S.mines) || [], out = [], i; for (i = 0; i < l.length; i++) if (l[i].town === t.id) out.push(l[i]); return out; };
  G.mineNode = function (m) { var t = G.byId(G.S.towns, m.town), l = (t && t.nodes) || [], i; for (i = l.length - 1; i >= 0; i--) if (l[i].k === 'digging' && l[i].mine === m.id) return l[i]; return null; };
  /* All that lies under the country around a town, as if somebody cut a slice through it every few steps. For balance and tests: nobody there knows it. */
  G.belowOf = function (t) {
    var l = land(t.cx || 0, t.cy || 0), sum, x, y, c, i, k, g; if (l.sum) return l.sum; sum = {};
    for (y = t.camp.y - 36; y <= t.camp.y + 36; y += 12) for (x = t.camp.x - 42; x <= t.camp.x + 42; x += W) {
      if (y < 3 || y > l.h - 3 || x < 12 || x > l.w - 12) continue; c = slice(l, x - MID, y);
      for (i = 0; i < N; i++) { k = IDS[c[i]]; for (g in G.CELL[k].gives) { if (!sum[g]) sum[g] = { item: g, n: 0, row: 99 }; sum[g].n += G.CELL[k].gives[g]; sum[g].row = Math.min(sum[g].row, Math.floor(i / W)); } }
    }
    return (l.sum = Object.keys(sum).map(function (q) { return sum[q]; }).sort(function (a, b) { return b.n - a.n; }));
  };
  /* What people know of it: what can be seen from the tunnels, and what shows on the surface. */
  G.knownBelow = function (t) {
    var sum = {}; function add(item, n, row) { if (!sum[item]) sum[item] = { item: item, n: 0, row: row }; sum[item].n += n; sum[item].row = Math.min(sum[item].row, row); }
    G.minesOf(t).forEach(function (m) { if (m.shut) return; var r = G.reach(m), k; r.edge.forEach(function (e) { for (var g in G.CELL[e[2]].gives) add(g, G.CELL[e[2]].gives[g], e[1]); }); for (k in m.loose) if (m.loose[k] > 0) add(k, m.loose[k], 0); });
    (t.nodes || []).forEach(function (n) { var d = G.NODE[n.k], g; if (!d || !d.vein || (t.map && !t.map.seen[n.y * t.map.w + n.x])) return; for (g in n.have) if (n.have[g] >= 1) add(g, Math.floor(n.have[g]), 0); });
    return Object.keys(sum).map(function (k) { return sum[k]; }).sort(function (a, b) { return b.n - a.n; });
  };
  /* What a town can still get: in the open within reach of its feet, and from the cells it can see in its mines. */
  var REACH = G.MINE.REACH = 30, open = new WeakMap();
  function around(t) {
    var o = open.get(t), S = G.S, c, m; if (o && S.tick - o.at < 40 && S.tick >= o.at) return o; c = t.camp; m = t.map; o = { at: S.tick, n: {}, far: {} };
    for (var l = t.nodes || [], seen = m && m.seen, w = m && m.w, i = 0, n, d, k; i < l.length; i++) {
      n = l[i]; if (n.cut || seen && !seen[n.y * w + n.x] || n.k === 'digging' || !G.NODE[n.k]) continue; d = -1;
      for (k in n.have) if (n.have[k] >= 1) { if (d < 0) d = G.dist(n.x, n.y, c.x, c.y); if (d <= REACH) o.n[k] = (o.n[k] || 0) + Math.floor(n.have[k]); if (o.far[k] === undefined || d < o.far[k]) o.far[k] = d; }
    }
    open.set(t, o); return o;
  }
  G.leftFor = function (t, item) {
    var o = around(t), n = 0, l = (G.S && G.S.mines) || [], i, m, r; for (i = 0; i < l.length; i++) { m = l[i]; if (m.town !== t.id || m.shut) continue; r = walls(m); n += r ? (r.wall[item] || 0) + (m.loose && m.loose[item] > 0 ? m.loose[item] : 0) : G.reach(m).have[item] || 0; }
    return { open: o.n[item] || 0, below: n };
  };
  /* How many steps it is to the nearest of it that lies in the open, or null when they know of none. */
  G.howFar = function (t, item) { var d = around(t).far[item]; return d === undefined ? null : Math.round(d); };

  /* ================================================================ and saying it */
  var ONES = 'no,one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen'.split(','), TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  G.inWords = function (n) { n = Math.round(n); return n < 20 ? ONES[Math.max(0, n)] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : String(n); };
  var ORE_WORD = { copper_ore: 'copper', tin_ore: 'tin', iron_ore: 'iron', gem: 'crystals', gold: 'gold', salt: 'salt', oil: 'oil', flint: 'flint', stone: 'good stone' };
  G.oreWord = function (item) { return ORE_WORD[item] || G.nameOf(item, 2).toLowerCase(); };
  /* "Fourteen down, eleven across. Coal, a little copper, and it drips." */
  G.mineWords = function (m) {
    var r = G.reach(m), l = [], w, k, deep = m.depth || 0, wide = Math.max(1, r.right - r.left + 1), wet = m.water !== null && m.water !== undefined, s;
    if (m.k === 'well') return G.cap(G.inWords(deep)) + ' down. ' + (r.have.oil ? r.have.oil > 60 ? 'Oil, and plenty of it.' : r.have.oil > 15 ? 'Oil, and it still comes.' : 'Oil, the last of it.' : 'Dry.');
    s = G.cap(G.inWords(deep)) + ' down, ' + G.inWords(wide) + ' across. '; if (m.shut) return s + 'Nobody goes in anymore.';
    for (k in r.have) if (r.have[k] > 0 && (m.k === 'quarry' || k !== 'stone' && k !== 'clay')) l.push([r.have[k], k]);
    l.sort(function (a, b) { return b[0] - a[0]; }); l = l.slice(0, 3).map(function (q) { return (q[0] < 5 && q[1] !== 'gem' ? 'a little ' : q[0] > 40 ? 'plenty of ' : '') + G.oreWord(q[1]).replace('good stone', q[0] < 5 || q[0] > 40 ? 'stone' : 'good stone'); });
    w = wet ? 'and the bottom stands under water' : m.k !== 'quarry' && deep + 3 > G.waterRow(m) ? 'and it drips' : '';
    k = m.k === 'mine' ? Math.round((m.wood || 0) / 3) : 0; k = k > 4 ? ' ' + G.cap(G.inWords(k)) + ' trees hold it up.' : ''; if (m.k === 'mine' && G.galleryWords) k += G.galleryWords(m);                     // a tree gives three logs
    if (!l.length) return s + (m.k === 'quarry' ? 'Nothing but earth so far' : 'Nothing but rock so far') + (w ? ', ' + w : '') + '.' + k;
    return s + G.cap(w ? l.join(', ') + ', ' + w : G.list(l)) + '.' + k;
  };
  /* For tests, and for whoever likes to look at letters: the slice as rows of signs. Small dots: gone. */
  var SIGN = { earth: '.', clay: '~', gravel: ':', stone: '-', hard: '#', flint: 'f', coal: 'C', copper: 'c', tin: 't', iron: 'i', gold: 'G', salt: 'S', gem: '*', oil: 'O', water: 'w', cave: 'o', bone: 'B', lost: '?' };
  G._.sketchBelow = function (m, rows) { var out = [], x, y, s; for (y = 0; y < Math.min(rows || m.h, m.h); y++) { for (s = '', x = 0; x < m.w; x++) s += G.isDug(m, x, y) ? ' ' : SIGN[G.cellAt(m, x, y)]; out.push(s); } return out; };
})();
