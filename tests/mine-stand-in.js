/* A stand-in for js/24-ground.js, for tests of the view into the ground only: cells from a seed, and mines that somebody seems to have dug.
   Exactly the names and shapes of design/GROUND.md. Whatever is there already is left alone. In Node: require it after js/60-art.js. In a page: as a script. */
(function () {
  'use strict';
  var hash = G.hash, W = 28, plans = {};
  function smooth(x, s, wide) { var i = Math.floor(x / wide), f = x / wide - i; f = f * f * (3 - 2 * f); return hash(i, s, 3) * (1 - f) + hash(i + 1, s, 3) * f; }
  var CELL = {
    earth: ['Earth', 1, 'earth'], clay: ['Clay', 1, 'clay'], gravel: ['Gravel', 2, 'gravel'], stone: ['Stone', 3, 'stone'], hard: ['Very hard rock', 5, 'stone'], flint: ['Flint', 3, 'flint'], coal: ['Coal', 2, 'coal'], copper: ['Copper ore', 3, 'copper_ore'],
    tin: ['Tin ore', 3, 'tin_ore'], iron: ['Iron ore', 4, 'iron_ore'], gold: ['Gold', 4, 'gold'], salt: ['Salt', 2, 'salt'], gem: ['Gems', 6, 'gem'], oil: ['Oil', 1, 'oil'], water: ['Water', 1, null], cave: ['A hollow', 1, null], bone: ['An old bone', 2, 'bone'], lost: ['Something lost', 1, null]
  };
  if (!G.CELL) { G.CELL = {}; Object.keys(CELL).forEach(function (k) { var c = CELL[k], g = {}; if (c[2] && c[2] !== 'earth') g[c[2]] = 1; G.CELL[k] = { name: c[0], hard: c[1], gives: g }; }); }

  /* Where everything lies under one place: worked out once from its seed. */
  function planOf(m) {
    var key = (m.seed || m.id) + ':' + (m.kindOf || '') + m.h, p = plans[key], s = (m.seed || m.id) * 31 + 7, kind = m.kindOf || 'hill', x, y, i, n, r = G.seeded(s);
    if (p) return p; p = plans[key] = [];
    for (y = 0; y < Math.max(m.h, 40); y++) for (x = 0; x < W; x++) {
      var d = y + (smooth(x, s, 6) - 0.5) * 3.2, c = d < 1.7 ? 'earth' : d < 3 + smooth(x, s + 1, 7) * 1.4 ? (kind === 'dry' ? 'gravel' : 'clay') : d < 5 + smooth(x, s + 2, 5) * 2 ? 'gravel' : d < 19 + smooth(x, s + 3, 8) * 6 ? 'stone' : 'hard';
      p.push(c);
    }
    function set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < Math.max(m.h, 40)) p[y * W + x] = c; }
    function seam(c, y0, lean, thick, from, to) { for (var x = from; x <= to; x++) for (var j = 0; j < thick; j++) if (hash(x, j, s + 5) > 0.08) set(x, y0 + x * lean + (smooth(x, s + 9, 5) - 0.5) * 1.6 + j, c); }
    function vein(c, x, y, n) { while (n--) { set(x, y, c); if (r() < 0.45) set(x + 1, y, c); x += r() < 0.4 ? -1 : r() < 0.6 ? 1 : 0; y += r() < 0.75 ? 1 : 0; } }
    if (kind !== 'dry') seam('coal', 8, 0.12, 2, 9, 27); seam('coal', 20, 0.1, 1, 0, 19); seam('flint', 6, -0.05, 1, 0, 8);
    vein('copper', 9, 5, 9); vein('copper', 17, 12, 7); vein('tin', 20, 7, 6); vein('iron', 5, 11, 9); vein('iron', 15, 17, 6); vein('gold', 8, 18, 5); vein('gold', 21, 25, 6);
    seam('salt', 15, 0, 2, 19, 26); if (kind === 'dry') { seam('oil', 14, 0, 3, 8, 20); }
    for (i = 0; i < 5; i++) set(4 + r() * 20, 22 + r() * 14, 'gem'); set(9, 23, 'gem'); set(10, 23, 'gem');
    for (y = 11; y < 14; y++) for (x = 21; x < 25; x++) if (hash(x, y, s) > 0.18) set(x, y, 'cave');
    [[9, 14], [10, 14], [11, 14]].forEach(function (q) { set(q[0], q[1], 'bone'); }); set(15, 3, 'lost'); set(3, 7, 'lost'); set(25, 19, 'water'); set(26, 19, 'water'); set(25, 20, 'water'); set(2, 16, 'water');
    return p;
  }
  if (!G.cellAt) G.cellAt = function (m, cx, cy) { return cx < 0 || cy < 0 || cx >= m.w || cy >= m.h ? null : planOf(m)[cy * W + cx]; };
  function pack(bits) { var s = '', i, j, n; for (i = 0; i < bits.length; i += 6) { for (n = 0, j = 0; j < 6; j++) if (bits[i + j]) n |= 1 << j; s += String.fromCharCode(48 + n); } return s; }
  if (!G.isDug) G.isDug = function (m, cx, cy) { var i = cy * m.w + cx; return cx >= 0 && cy >= 0 && cx < m.w && cy < m.h && !!((m.dug.charCodeAt(Math.floor(i / 6)) - 48) >> i % 6 & 1); };

  /* Tunnels the way people dig them: a shaft, galleries to both sides, a vein followed until it ends. depth: rows; share: how far along they are. */
  G.standInMine = function (o) {
    var m = Object.assign({ id: 901, k: 'mine', build: 0, town: 1, x: 10, y: 10, name: 'The Long Hole', by: 0, byName: 'Mila', since: 480 * 300, w: W, h: 40, dug: '', depth: 0, gear: { props: true, ladder: true, windlass: true, lamp: true, cart: true, pump: false, bird: false },
      water: null, inside: [], taken: { stone: 214, coal: 96, copper_ore: 41, clay: 18, tin_ore: 9 }, finds: [], story: [], fell: [] }, o), bits = [], r = G.seeded((m.seed || m.id) * 13 + 5), x, y, i, deep = o.depth || 14, at = 13;
    if (m.k === 'quarry') m.h = 6; if (m.k === 'well') m.gear = o.gear || {};
    for (i = 0; i < W * m.h; i++) bits[i] = 0;
    function dig(x, y) { if (x > 0 && x < W - 1 && y >= 0 && y < m.h) { bits[y * W + x] = 1; m.depth = Math.max(m.depth, y + 1); } }
    if (m.k === 'quarry') for (y = 0; y < Math.min(deep, 6); y++) for (x = 14 - (o.wide || 9) + Math.round(y * 1.3) + (hash(y, 1, m.id) < 0.4 ? 1 : 0); x <= 14 + (o.wide || 9) - Math.round(y * 1.5); x++) dig(x, y);
    else if (m.k === 'well') for (y = 0; y < deep; y++) dig(at, y);
    else {
      for (y = 0; y < deep; y++) dig(at, y);
      (o.levels || [[3, 2, 3], [6, 6, 2], [9, 3, 9], [13, 7, 6], [17, 3, 10], [20, 8, 4], [24, 5, 8], [28, 4, 4], [33, 9, 3]]).forEach(function (l) {
        if (l[0] >= deep) return; var drift = l[0];
        for (i = 1; i <= l[1]; i++) { dig(at - i, drift); if (r() < 0.12 && i > 2 && i < l[1] - 1) dig(at - i, ++drift); } drift = l[0];
        for (i = 1; i <= l[2]; i++) { dig(at + i, drift); if (r() < 0.12 && i > 2 && i < l[2] - 1) dig(at + i, ++drift); }
      });
      (o.rooms || [[17, 8, 4, 2], [7, 12, 3, 2]]).forEach(function (q) { for (y = 0; y < q[3]; y++) for (x = 0; x < q[2]; x++) if (q[1] + y < deep) dig(q[0] + x, q[1] + y); });
      var ores = { coal: 1, copper: 1, tin: 1, iron: 1, gold: 1, salt: 1, cave: 1 };
      for (i = 0; i < (o.follow === undefined ? 5 : o.follow); i++) for (y = 1; y < Math.min(deep + 1, m.h); y++) for (x = 1; x < W - 1; x++) if (!bits[y * W + x] && ores[G.cellAt(m, x, y)] && hash(x, y, 77) < 0.42 && (bits[y * W + x - 1] || bits[y * W + x + 1] || (hash(x, y, 78) < 0.4 && bits[(y - 1) * W + x]))) dig(x, y);
    }
    (m.fell || []).forEach(function (f) { bits[f.cy * W + f.cx] = 0; });
    m.dug = pack(bits); m.bits = undefined;
    if (o.people) {                                          // everybody somewhere with a floor under their feet and a wall to hit
      var spots = [];
      for (y = 1; y < m.depth; y++) for (x = 1; x < W - 1; x++) if (G.isDug(m, x, y) && !G.isDug(m, x, y + 1) && x !== at && (!G.isDug(m, x - 1, y) || !G.isDug(m, x + 1, y)) && (m.water === null || y < m.water)) spots.push([x, y]);
      m.inside = o.people.map(function (p, i) { var q = spots[Math.floor((i + 0.5) / o.people.length * spots.length)] || [at, 1], c = [[-1, 0], [1, 0], [0, 1]].map(function (d) { return G.cellAt(m, q[0] + d[0], q[1] + d[1]); }).map(function (k) { return Object.keys((G.CELL[k] || { gives: {} }).gives)[0]; }).filter(Boolean)[0]; return { id: p.id, cx: q[0], cy: q[1], item: c || 'stone' }; });
    }
    return m;
  };
  if (!G.mineAt) G.mineAt = function (id) { return ((G.S && G.S.mines) || []).filter(function (m) { return m.build === id; })[0] || null; };
  if (!G.minesOf) G.minesOf = function (t) { return ((G.S && G.S.mines) || []).filter(function (m) { return m.town === (t && t.id !== undefined ? t.id : t); }); };
  if (!G.mineWords) G.mineWords = function (m) { return 'Fourteen down, eleven across. Coal, a little copper, and it drips.'; };
})();
