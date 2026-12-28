/* Garden of Two — living nature. Plants are young, spread, stand in each other's light, grow old and die; bees go from flower to flower, and what they visit bears more.
   design/NATURE.md is the contract. js/20-world.js keeps the plants themselves (S.nodes), lets them fill up again and knows the walking grid; this file decides what comes up and what goes.

   Everything here is counted on the calendar, so a wood takes as long to come back in a year that is lived day by day as in one that flies by. Every third night when time flies, and
   every sixth in slow years, a town's land is gone over in one pass: who is old, who has grown up, where a seed has fallen, how the bees are. There is room for only so many: every spot carries about
   what it carried on the first day, so a clearing closes, a wood does not become a jungle, and where everything has been felled nothing comes back but from the edge.

   Saved with a town, t.nature: at (tick) when it began to live, id: whatever has a smaller number stood there already, all: how many of each kind there were, part: the same for each of six parts of the land, room: how many trees, bushes, low
   plants and reeds each spot of 8 x 8 tiles carries, soil and bees: what was usual, wind, wise: they leave some trees standing, swarm: bees on the move, light: where an old tree fell, told.
   On a plant: young (tick when it came up, gone once it is grown), down (an old tree that fell by itself, lying there). On a bee tree and a beehive (skep): bees 0..100, queen (the year she
   came), swarmed. S.sown: [[id, year], ...], one line a year: how old a plant is follows from its number, so nothing has to be kept for each of them. */
(function () {
  'use strict';
  var C = G.C, T = G.T, YEAR = C.YEAR, TAU = Math.PI * 2, CELL = 8, STEP = 6, LONG = 100, FAR = 14;

  /* ================================================================ the kinds
     up: years until it is grown; old: about how old it gets, in years; room: whose place it takes, 0 trees, 1 bushes, 2 low plants, 3 reeds. on: the ground it likes, 0..1.
     by: how it spreads, in shares: roots and runners, falling beside the old one, wind, birds and animals, water. sun: what shade takes from it (1 all, below 0: it likes shade).
     bees: whether it needs them; feeds: what it is worth to them. */
  function on(o) { var a = []; for (var k in o) a[T[k]] = o[k]; return a; }
  var KIND = {
    oak: { up: 12, old: 210, room: 0, on: on({ WOODS: 1, JUNGLE: 0.6, GRASS: 0.35, MEADOW: 0.1, GARDEN: 0.2 }), by: [0, 0.45, 0, 0.55, 0], sun: 0.35, bees: 0, feeds: 0 },
    pine: { up: 10, old: 150, room: 0, on: on({ WOODS: 1, GRAVEL: 0.35, GRASS: 0.12, SAND: 0.08 }), by: [0, 0, 1, 0, 0], sun: 0.75, bees: 0, feeds: 0 },
    hazel: { up: 6, old: 95, room: 0, on: on({ WOODS: 0.6, GRASS: 0.5, MEADOW: 0.2, GARDEN: 0.5 }), by: [0.35, 0, 0, 0.65, 0], sun: 0.2, bees: 0, feeds: 0.2 },
    appletree: { up: 8, old: 70, room: 0, on: on({ GRASS: 0.8, GARDEN: 1, MEADOW: 0.4, WOODS: 0.08 }), by: [0, 0.3, 0, 0.7, 0], sun: 0.6, bees: 1, feeds: 1.4 },
    figtree: { up: 8, old: 90, room: 0, on: on({ JUNGLE: 1, GARDEN: 1, GRASS: 0.4, MEADOW: 0.1 }), by: [0, 0.2, 0, 0.8, 0], sun: 0.4, bees: 1, feeds: 0.7 },
    rubbertree: { up: 9, old: 90, room: 0, on: on({ JUNGLE: 1, WOODS: 0.3, GRASS: 0.2 }), by: [0, 0.8, 0, 0.2, 0], sun: 0.3, bees: 0, feeds: 0.3 },
    berrybush: { up: 2, old: 24, room: 1, on: on({ WOODS: 0.8, GRASS: 0.8, GARDEN: 1, MEADOW: 0.35, JUNGLE: 0.4 }), by: [0.55, 0, 0, 0.45, 0], sun: 0.5, bees: 1, feeds: 0.7 },
    flowers: { up: 0.25, old: 7, room: 2, on: on({ MEADOW: 1, GARDEN: 1, JUNGLE: 0.8, GRASS: 0.7, WOODS: 0.25 }), by: [0.2, 0, 0.7, 0, 0.1], sun: 0.8, bees: 1, feeds: 1 },
    herbs: { up: 0.3, old: 8, room: 2, on: on({ MEADOW: 0.7, GRASS: 0.7, GARDEN: 0.8, WOODS: 0.6, JUNGLE: 1 }), by: [0.5, 0, 0, 0.5, 0], sun: 0.4, bees: 1, feeds: 0.8 },
    flaxpatch: { up: 0.3, old: 6, room: 2, on: on({ MEADOW: 1, GRASS: 0.25 }), by: [0.3, 0, 0.7, 0, 0], sun: 0.9, bees: 1, feeds: 0.8 },
    wildgrain: { up: 0.3, old: 6, room: 2, on: on({ MEADOW: 1, DRY: 0.5, GRASS: 0.25 }), by: [0.3, 0, 0.7, 0, 0], sun: 0.9, bees: 0, feeds: 0 },
    tallgrass: { up: 0.25, old: 9, room: 2, on: on({ MEADOW: 1, GRASS: 0.9, DRY: 0.8, JUNGLE: 0.6 }), by: [0.6, 0, 0.4, 0, 0], sun: 0.8, bees: 0, feeds: 0 },
    rootpatch: { up: 0.6, old: 9, room: 2, on: on({ GRASS: 1, MEADOW: 1, DRY: 1, WOODS: 0.3, GARDEN: 0.5 }), by: [0.8, 0, 0, 0.2, 0], sun: 0.6, bees: 0, feeds: 0.1 },
    mushrooms: { up: 0.15, old: 5, room: 2, on: on({ WOODS: 1, JUNGLE: 0.8, GRASS: 0.05 }), by: [0.85, 0, 0.15, 0, 0], sun: -0.7, bees: 0, feeds: 0 },
    reeds: { up: 0.6, old: 16, room: 3, on: on({ SHALLOW: 1 }), by: [0.7, 0, 0, 0, 0.3], sun: 0.1, bees: 0, feeds: 0 }
  };
  var TREE = { oak: 1, pine: 1, hazel: 1, appletree: 1, figtree: 1, rubbertree: 1, hive: 1, oldtree: 1 }, DEAD = { nest: 1, claybank: 1, sandbar: 1, shells: 1, fishing: 1, oldtree: 1, hive: 1 };
  var others = {};
  /* What other files bring that grows (js/13-more-items.js: a cotton bush, a spice vine) lives as well: like a bush, on the kind of ground its parent stands on. */
  function kind(k) {
    var d, i, q; if (KIND[k]) return KIND[k]; if (DEAD[k]) return null; if (others[k] !== undefined) return others[k];
    d = G.NODE[k]; q = null; if (d && !d.once && !d.water && !d.vein) for (i in d.gives) if (d.gives[i].grow > 0) q = { up: 2, old: 22, room: d.solid ? 1 : 2, on: null, by: [0.5, 0, 0, 0.5, 0], sun: 0.5, bees: 1, feeds: 0.6 };
    return (others[k] = q);
  }
  G.livingKind = kind;
  var OFTEN = [0.6, 3, 3.6, 3];                                               // seeds and shoots of one grown plant in a year that land anywhere at all, by room. Nearly all of them find the place taken

  /* ================================================================ time and age */
  function years() { return G.cal() / (C.DAY * YEAR); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function wild(t) { t = t || G.hereTown(); return t && t.nature; }
  function sow() { var S = G.S, l = S.sown || (S.sown = []), y = years(); if (!l.length || y - l[l.length - 1][1] >= 1) l.push([S.next, r2(y)]); }
  function sownIn(id) { var l = G.S.sown || [], a = 0, b = l.length - 1, m; if (b < 0) return years(); while (a < b) { m = (a + b + 1) >> 1; if (l[m][0] <= id) a = m; else b = m - 1; } return l[a][1]; }
  function lifeOf(n, q) { return (q || kind(n.k) || KIND.oak).old * (0.72 + 0.56 * G.hash(n.id, 1, 71)) * (n.planted && q && q.room === 2 ? 2.2 : 1); }          // what somebody has planted is looked after
  /* In years. What stood there at the beginning was of any age. */
  G._.ageOfPlant = function (n, t) {
    var w = wild(t), q; if (n.young) return Math.max(0, G.since(n.young)); if (!w) return 0;
    if (n.id >= w.id) return Math.max(0, years() - sownIn(n.id));
    q = kind(n.k) || KIND.oak; return Math.max(0, years() - w.y - (w.fresh ? 1 : 0) + G.hash(n.id, 2, 71) * lifeOf(n, q) * 0.97);          // in the first year of a new world nothing dies
  };
  function growsFor(n) { var q = kind(n.k) || KIND.oak; return q.up * (1.3 - 0.55 * soil(n.x, n.y)) * (0.9 + 0.2 * G.hash(n.id, 3, 71)); }
  /* How far a young one has come, 0..1. */
  G._.grownBy = function (n) { return !n.young ? 1 : G.clamp(G.since(n.young) / growsFor(n), 0, 1); };
  /* 0 grown, 1 only just up, 2 small, 3 nearly there. For js/70-view.js. */
  G.youngSize = function (n) { var g; if (!n.young) return 0; g = G._.grownBy(n); return g < 0.25 ? 1 : g < 0.62 ? 2 : 3; };
  /* js/20-world.js: does it come up again from its root? A bush does, and grass that has burned. A tree does not, whoever or whatever has laid it down: only a seed grows, or one that somebody plants. */
  G.springsUp = function (n) { var q = kind(n.k); return !!q && q.room > 0 && !n.down; };
  /* What a young one gives: nothing at first, later a little. No logs before it is a tree. Grass, herbs and whatever else is taken with its root is too small to be worth bending down for until it is grown. */
  G.shoots = function (n, def, open) {
    var g = G._.grownBy(n), k, q, top; if (g < 0.45 || n.cut) return;
    for (k in def.gives) { q = def.gives[k]; if (!q.grow) continue; top = def.whole ? 0.9 : q.max * (g - 0.35) * 0.62; if ((n.have[k] || 0) < top) n.have[k] = r2(Math.min(top, (n.have[k] || 0) + q.grow * open * 0.5)); }
  };

  /* ================================================================ what is worked out again whenever it is needed: one set of sheets for the land of each town */
  var mem = {};
  G.on('loaded', function () { mem = {}; }); G.on('patched', function (e) { for (var k in mem) if (!e.mine[k]) delete mem[k]; });
  function sheets(t) {
    var M = mem[t.id], m = t.map, N, i, w;
    if (M && M.map === m) return M;
    N = m.w * m.h; M = mem[t.id] = { map: m, W: m.w, H: m.h, N: N, cw: Math.ceil(m.w / CELL), n: [], cap: null, of: {}, now: 0, trees: [], feeds: [], homes: [], spared: null,
      who: new Uint8Array(N), hard: new Uint8Array(N), shade: new Uint8Array(N), end: new Map(), fence: new Uint8Array(N), earth: null, visit: new Float32Array(N), fill: null };
    M.cells = M.cw * Math.ceil(m.h / CELL); for (i = 0; i < 4; i++) M.n.push(new Float32Array(M.cells)); M.shut = new Float32Array(M.cells);
    w = t.nature; if (w && w.room) M.cap = unroom(w.room, M.cells); return M;
  }
  function cellOf(M, x, y) { return (y >> 3) * M.cw + (x >> 3); }
  function partOf(M, x, y) { return Math.min(2, Math.floor(x * 3 / M.W)) + (y * 2 >= M.H ? 3 : 0); }
  /* All there is of one kind: how many here, in each part of the land, and the grown ones themselves. */
  function one(M, k) { return M.of[k] || (M.of[k] = { q: kind(k), solid: !!(G.NODE[k] && G.NODE[k].solid), tree: !!TREE[k], all: 0, part: [0, 0, 0, 0, 0, 0], kin: [] }); }
  function count(M, o, x, y, n) { o.part[partOf(M, x, y)] += n; o.all += n; }

  /* ---- the soil: 0 bare rock, 1 the best there is. From the ground, water nearby, leaves that fall, ash, and what people take out of it. ---- */
  var EARTH = on({ GRASS: 0.5, MEADOW: 0.6, WOODS: 0.58, SAND: 0.14, GRAVEL: 0.2, SHALLOW: 0.55, DEEP: 0.4, CLIFF: 0.05, HEDGE: 0.6, GARDEN: 0.72, ICE: 0.04, DRY: 0.25, JUNGLE: 0.56, SEA: 0.2 });
  function earthOf(M) {
    var e = M.earth, W = M.W, H = M.H, t = M.map.t, x, y, i, a, b, k; if (e) return e; e = M.earth = new Float32Array(M.N);
    for (y = 0, i = 0; y < H; y++) for (x = 0; x < W; x++, i++) e[i] = (EARTH[t[i]] || 0) + (G.hash(x >> 2, y >> 2, 77) - 0.5) * 0.09 + (G.hash(x, y, 78) - 0.5) * 0.05;
    for (y = 0, i = 0; y < H; y++) for (x = 0; x < W; x++, i++) if (t[i] === T.SHALLOW || t[i] === T.DEEP) for (b = Math.max(0, y - 2); b <= Math.min(H - 1, y + 2); b++) for (a = Math.max(0, x - 2); a <= Math.min(W - 1, x + 2); a++) {
      k = b * W + a; if (t[k] !== T.SHALLOW && t[k] !== T.DEEP && e[k] < 1 && t[k] !== T.CLIFF) e[k] += Math.abs(a - x) < 2 && Math.abs(b - y) < 2 ? 0.045 : 0.012;
    }
    for (i = 0; i < M.N; i++) e[i] = Math.min(EARTH[t[i]] + 0.2, e[i]);
    return e;
  }
  function soil(x, y) {
    var t = G.hereTown(), M, i, v, e, now; if (!t || !t.map) return 0.5; x = Math.floor(x); y = Math.floor(y); M = sheets(t); if (x < 0 || y < 0 || x >= M.W || y >= M.H) return 0.5;
    i = y * M.W + x; v = earthOf(M)[i] + Math.min(3, M.shade[i]) * 0.03; e = t.earth;
    if (e) {
      now = G.cal(); if (e.rich && now < e.rich) v += 0.13; if (e.ash) v -= 0.3 * e.ash.n;
      if (M.burnt) v += M.burnt[i];                                             // black at first, and rich a little later
    }
    return G.clamp(v, 0, 1);
  }
  G._.soilAt = function (x, y) {
    var b, v = soil(x, y), l = G.built ? G.built('field') : [], i; for (i = 0; i < l.length; i++) { b = l[i]; if (x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h) v -= 0.24 * (b.tired || 0); } return G.clamp(v, 0, 1);
  };
  G._.soilWords = function (v) { return v < 0.2 ? 'hardly any soil' : v < 0.38 ? 'thin soil' : v < 0.56 ? 'fair soil' : v < 0.7 ? 'good soil' : 'dark, rich soil'; };
  /* A field that is sown every year gets tired; one that lies fallow, or where the animals stand close by, rests. js/40-mind.js asks when the harvest comes in. */
  G.fieldGives = function (b) {
    var v = earthHere(b), pens = G.built('pen').some(function (q) { return G.dist(q.x + 2, q.y + 1, b.x + 1, b.y + 1) < 9; }), k;
    k = (1.06 - 0.15 * (b.tired || 0)) * (1 + 0.45 * (v - 0.56)) * (0.97 + 0.06 * G._.beesAt(b.x + 1, b.y)); if (!b.state) b.tired = r2((b.tired || 0) * 0.9 + (pens ? 0.05 : 0.1)); return G.clamp(k, 0.8, 1.2);
  };
  function earthHere(b) { return (soil(b.x, b.y) + soil(b.x + b.w - 1, b.y + b.h - 1)) / 2; }

  /* ================================================================ the first day of a land that lives */
  function begin(t) {
    var S = G.S, M = sheets(t), w, i, n, q, g, c, tiles = [], had = [[], [], [], []], sum = [0, 0, 0, 0], r, v, k;
    w = t.nature = { at: S.tick, y: r2(years()), id: S.next, fresh: S.tick - (t.founded || 0) < C.DAY * 3 ? 1 : 0, due: 0, all: {}, part: {}, room: '', soil: 0.5, bees: 1, wind: r2(G.hash(t.id, 5, 71) * TAU), told: {}, light: [] };
    M.cap = [0, 1, 2, 3].map(function () { return new Float32Array(M.cells); });
    for (i = 0; i < M.N; i++) tiles[M.map.t[i]] = (tiles[M.map.t[i]] || 0) + 1;
    t.nodes.forEach(function (n) {
      q = kind(n.k); if (n.k === 'hive') { if (n.bees === undefined) n.bees = Math.round(60 + 26 * G.hash(n.id, 4, 71)); r = 0; } else if (!q) return; else { r = q.room; w.all[n.k] = (w.all[n.k] || 0) + 1; (w.part[n.k] || (w.part[n.k] = [0, 0, 0, 0, 0, 0]))[partOf(M, n.x, n.y)]++; }
      g = M.map.t[n.y * M.W + n.x]; had[r][g] = (had[r][g] || 0) + 1; sum[r]++; M.cap[r][cellOf(M, n.x, n.y)] += 0.6;
    });
    for (i = 0; i < M.N; i++) { g = M.map.t[i]; c = cellOf(M, i % M.W, (i - i % M.W) / M.W); for (r = 0; r < 4; r++) if (had[r][g]) M.cap[r][c] += 0.4 * had[r][g] / tiles[g]; }
    w.room = asRoom(M.cap); M.cap = unroom(w.room, M.cells);
    look(t, w, M); for (v = 0, k = 0, i = 0; i < t.nodes.length; i++) { n = t.nodes[i]; if (kind(n.k) && near(t, n.x, n.y) < 26) { v += soil(n.x, n.y); k++; } } if (k) w.soil = r2(v / k);          // around the houses the ground was as good as it was: only what changes counts
    for (v = 0, k = 0, i = 0; i < t.nodes.length; i++) { n = t.nodes[i]; if (near(t, n.x, n.y) < 26 && (q = kind(n.k)) && q.bees && q.room !== 2) { v += helped(M, n.y * M.W + n.x); k++; } } w.bees = r2(G.clamp((k ? v / k : 1) * 1.12, 0.62, 1));          // whatever bees there were in the beginning is what people are used to, or nearly
    w.trees = treesNear(t, M); w.hives = M.homes.filter(function (h) { return !h.skep; }).length; return w;
  }
  function near(t, x, y) { return G.dist(x, y, t.camp.x, t.camp.y); }
  /* 4 x 180 numbers in half steps, as letters, runs of the same one shortened. */
  function asRoom(cap) { return cap.map(function (a) { var s = '', i, n, v; for (i = 0; i < a.length; i += n) { v = Math.min(35, Math.round(a[i] * 2)); for (n = 1; i + n < a.length && n < 35 && Math.min(35, Math.round(a[i + n] * 2)) === v; ) n++; s += n > 3 ? '*' + n.toString(36) + v.toString(36) : v.toString(36).repeat(n); } return s; }).join('|'); }
  function unroom(s, size) { return s.split('|').map(function (a) { var out = new Float32Array(size), i, k = 0, n, v; for (i = 0; i < a.length; i++) { n = 1; if (a[i] === '*') { n = parseInt(a[i + 1], 36); i += 2; } v = parseInt(a[i], 36) / 2; while (n--) out[k++] = v; } return out; }); }

  /* ================================================================ one look over the land: who stands where, where it is shady, what has to stay free, where the bees are */
  function look(t, w, M) {
    var a = t.nodes, m = M.map, W = M.W, i, n, q, k, x, y, b, c, l, o;
    for (i = 0; i < 4; i++) M.n[i].fill(0); M.who.fill(0); M.hard.fill(0); M.shade.fill(0); M.shut.fill(0); M.of = {}; M.now = years(); M.trees = []; M.feeds = []; M.homes = [];
    for (i = 0; i < a.length; i++) {
      n = a[i]; k = n.y * W + n.x; o = M.of[n.k] || one(M, n.k); q = o.q; M.who[k] = 1; if (o.solid) M.hard[k] = 1; if (n.k === 'oldtree' && n.x + 1 < W) { M.who[k + 1] = M.hard[k + 1] = 1; }
      if (n.k === 'hive') M.homes.push(n); if (n.cut) { if (q && G.springsUp(n)) { count(M, o, n.x, n.y, 1); M.n[q.room][cellOf(M, n.x, n.y)] += 1; } continue; }
      if (o.tree && !n.young) { M.trees.push(n); b = Math.min(W - 1, n.x + 2); c = Math.min(M.H - 1, n.y + 2); l = Math.max(0, n.x - 2); for (y = Math.max(0, n.y - 2); y <= c; y++) for (x = l, k = y * W + l; x <= b; x++, k++) M.shade[k]++; }
      if (n.k === 'hive') { M.n[0][cellOf(M, n.x, n.y)] += 1; continue; } if (!q) continue;
      b = n.young ? 0.6 : 1; count(M, o, n.x, n.y, b); if (!tended(n, q)) M.n[q.room][cellOf(M, n.x, n.y)] += b;
      if (!n.young) { o.kin.push(n); if (q.feeds) M.feeds.push(n.x, n.y, q.feeds); }
    }
    l = G.S.builds; for (i = 0; i < l.length; i++) { b = l[i]; if (b.town !== t.id) continue; if (b.k === 'skep') M.homes.push(b); c = b.k === 'field' && b.state ? 0.7 * (b.w || 1) : b.k === 'flowerbed' ? 2 : 0; if (c) M.feeds.push(b.x + 1, b.y, c); }
    M.torn = null; if (w && w.torn) for (k in w.torn) { b = tornNow(w.torn[k]); if (b < 0.2) { delete w.torn[k]; continue; } if (!M.torn) M.torn = [null, null, new Float32Array(M.cells), new Float32Array(M.cells)]; if (M.torn[k & 3]) M.torn[k & 3][k >> 2] = b; }
    M.burnt = null; l = (t.earth && t.earth.scars) || []; for (i = 0; i < l.length; i++) if (l[i].k === 'burnt' && l[i].p) { if (!M.burnt) M.burnt = new Float32Array(M.N); b = G.since(l[i].t) < 0.6 ? -0.2 : 0.14; for (c = 0; c < l[i].p.length; c += 2) for (y = Math.max(0, l[i].p[c + 1] - 2); y <= Math.min(M.H - 1, l[i].p[c + 1] + 2); y++) for (x = Math.max(0, l[i].p[c] - 2); x <= Math.min(W - 1, l[i].p[c] + 2); x++) M.burnt[y * W + x] = b; }
    flights(M); M.seen = G.S.tick;
  }
  /* Where a patch has been taken with its roots the ground is open, and it does not close by itself in a summer: for some years that spot of 8 x 8 tiles carries one patch less of that sort. w.torn: {spot * 4 + room: [how many, the year]}.
     Whoever digs and sows there closes it at once: js/49-tending.js. */
  var HEAL = 4.5;
  function tornNow(e) { return e[0] * Math.exp(-Math.max(0, years() - e[1]) / HEAL); }
  G._.torn = function (t, k, x, y, n) {
    var w = wild(t), q = kind(k), c, v; if (!w || !w.part || !q || q.room < 2 || !t.map) return 0; c = cellOf(sheets(t), x, y) * 4 + q.room; v = w.torn && w.torn[c] ? tornNow(w.torn[c]) : 0; if (!n) return v;
    v = G.clamp(v + n, 0, 12); if (v < 0.2) { if (w.torn) delete w.torn[c]; } else (w.torn || (w.torn = {}))[c] = [r2(v), r2(years())]; return v;
  };
  /* What somebody has planted by the houses is looked after, and does not have to fight for its place with what grows wild. */
  function tended(n, q) { return n.planted && q.room === 2; }
  /* Where people walk and live nothing comes up. 1: no tree here, 2: nothing at all. */
  function fence(t, M) {
    var F = M.fence, W = M.W, H = M.H, i, b, l = G.S.builds, c = t.camp, x, y;
    function ring(x0, y0, x1, y1, v) { for (var y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (var x = Math.max(0, x0), k = y * W + x; x <= Math.min(W - 1, x1); x++, k++) if (F[k] < v) F[k] = v; }
    F.fill(0); M.shut.fill(0); ring(c.x - 5, c.y - 5, c.x + 5, c.y + 5, 1); ring(c.x - 3, c.y - 3, c.x + 3, c.y + 3, 2);
    for (i = 0; i < l.length; i++) {
      b = l[i]; if (b.town !== t.id) continue; x = b.x + (b.w || 1) - 1; y = b.y + (b.h || 1) - 1; ring(b.x - 2, b.y - 2, x + 2, y + 3, 1); ring(b.x, b.y, x, b.k === 'memorial' || b.k === 'skep' ? y : y + 2, 2);
      for (y = b.y; y < b.y + (b.h || 1); y++) for (x = b.x; x < b.x + (b.w || 1); x++) if (x >= 0 && y >= 0 && x < W && y < H) M.shut[cellOf(M, x, y)] += 1 / 64;
    }
    G.folk().forEach(function (p) { if (!p.in) ring(Math.floor(p.x) - 1, Math.floor(p.y) - 1, Math.floor(p.x) + 1, Math.floor(p.y) + 1, 2); });
  }

  /* ================================================================ seeds and shoots */
  /* Where one of them lands: [x, y]. */
  function landing(t, w, M, n, q) {
    var r = G.rnd(), s = q.by, a, d, i, o, solid = q.room < 2, l;
    if ((r -= s[0]) < 0) { d = solid ? 2 + (G.rnd() < 0.3 ? 1 : 0) : G.rnd() < 0.75 ? 1 : 2; a = G.rnd() * TAU; return [Math.round(n.x + Math.cos(a) * d), Math.round(n.y + Math.sin(a) * d)]; }
    if ((r -= s[1]) < 0) { d = 2 + G.rnd() * 2.6; a = G.rnd() * TAU; return [Math.round(n.x + Math.cos(a) * d), Math.round(n.y + Math.sin(a) * d)]; }
    if ((r -= s[2]) < 0) {                                                     // mostly to where the wind goes, and now and then far away
      a = w.wind + (G.rnd() + G.rnd() + G.rnd() - 1.5) * 1.5 + (G.rnd() < 0.16 ? Math.PI : 0); d = G.rnd() < (q.room ? 0.07 : 0.03) ? 9 + G.rnd() * 26 : (q.room ? 1 : 2) - Math.log(1 - G.rnd() * 0.97) * (q.room ? 1.9 : 1.6);
      return [Math.round(n.x + Math.cos(a) * d), Math.round(n.y + Math.sin(a) * d)];
    }
    if ((r -= s[3]) < 0) {
      r = G.rnd();
      if (r < 0.2 && t.animals && t.animals.length) { l = G.pick(t.animals); if (G.dist(l.x, l.y, n.x, n.y) < 22) return [Math.floor(l.x) + G.int(-2, 2), Math.floor(l.y) + G.int(-2, 2)]; }          // in somebody's fur
      if (r < 0.62) for (i = 0; i < 4 && M.trees.length; i++) { o = G.pick(M.trees); if (G.dist(o.x, o.y, n.x, n.y) < 17) return [o.x + G.int(-3, 3), o.y + G.int(-2, 3)]; }                        // where birds sit
      if (r > 0.93 && near(t, n.x, n.y) < 26) { a = G.rnd() * TAU; d = 6 + G.rnd() * 7; return [Math.round(t.camp.x + Math.cos(a) * d), Math.round(t.camp.y + Math.sin(a) * d * 0.8)]; }            // somebody threw away a core
      a = G.rnd() * TAU; d = 2 + G.rnd() * 7; return [Math.round(n.x + Math.cos(a) * d), Math.round(n.y + Math.sin(a) * d)];
    }
    d = G.rnd() < 0.3 ? 3 : 1; return [n.x + G.int(-4, 4) * d, n.y + G.int(-1, 6) * d];          // down the river, some of them a good way, to a bank where none are left
  }
  /* How many of them a spot has room for: a whole number, some more and some less than the average, and not the same for ever, so that thickets and patches wander. Where trees are
     missing there is light for the small ones. Bushes are few, and only their number in each part of the land counts. */
  function holds(M, room, c) {
    var v, h = G.hash(c, room, 79); if (room === 1) return Math.max(2, Math.ceil(M.cap[1][c] * 1.5)); v = M.cap[room][c] * (1 - Math.min(0.9, M.shut[c])) * (room === 2 ? 1.12 : 1.04) + (room === 2 ? Math.max(0, M.cap[0][c] - M.n[0][c]) * 0.22 : 0); if (M.torn && M.torn[room]) v = Math.max(0, v - M.torn[room][c]);
    return Math.floor(v + G.hash(c, room, 80 + Math.floor(M.now / 22 + h)));
  }
  /* Can something come up here, and how gladly? 0..1. */
  function takes(t, w, M, k, q, x, y, ground) {
    var W = M.W, i, a, b, j, g, r, c, v, sh, n; if (x < 1 || y < 1 || x > W - 2 || y > M.H - 2) return 0;
    i = y * W + x; g = M.map.t[i]; v = q.on ? q.on[g] || 0 : 0; if (g === ground) v = Math.max(v, 0.8); if (!v || M.who[i] || M.fence[i] > (q.room < 2 ? 0 : 1)) return 0;
    if (M.map.wear[i] >= 40) return 0; c = cellOf(M, x, y); r = holds(M, q.room, c) - M.n[q.room][c]; if (r <= 0) return 0;
    sh = M.shade[i]; n = 0;
    for (b = -1; b <= 1; b++) for (a = -1; a <= 1; a++) { j = i + b * W + a; if (q.room < 2) { if (M.hard[j] || M.map.wear[j] >= 90 || M.map.t[j] === T.SHALLOW || M.map.t[j] === T.DEEP || M.map.t[j] === T.CLIFF || M.map.t[j] === T.HEDGE || M.map.t[j] === T.SEA) return 0; } else n += M.who[j]; }
    if (n > 5 || (q.room < 2 && !G.canStand(x, y))) return 0;
    c = partOf(M, x, y); a = one(M, k).part[c] / Math.max(0.6, w.part[k] ? w.part[k][c] : 0);          // of what has become rare in this part of the land more comes up, of what there is plenty of less
    v *= Math.min(1, r * 0.8) * (a < 1 ? Math.min(q.old > 100 ? 1.6 : 6, 1 / Math.pow(a + 0.01, 1.5)) : Math.max(0.03, 1 - (a - 1) * [4, 7, 2.5, 3][q.room]));
    v *= k === 'berrybush' ? (sh === 0 ? 0.6 : sh < 3 ? 1 : sh < 5 ? 0.5 : 0.2) : q.sun < 0 ? 0.25 + 0.25 * Math.min(3, sh) : 1 - q.sun * Math.min(1, sh / 4);                  // the most berries grow at the edge
    return v * (0.6 + 0.8 * soil(x, y)) * (q.bees ? 0.55 + 0.6 * visits(M, i) : 1);
  }
  function comeUp(M, come, k, x, y, more) { var q = kind(k), i = y * M.W + x; come.push(Object.assign({ k: k, x: x, y: y, young: G.S.tick }, more)); M.who[i] = 1; if (G.NODE[k].solid) M.hard[i] = 1; M.n[q.room][cellOf(M, x, y)] += 0.6; count(M, one(M, k), x, y, 0.6); }
  function spread(t, w, M, dt, come) {
    var s = G.date().season, z = G.climateOf ? G.climateOf(t).zone : '', part = (z === 'equator' ? 1 : [1.9, 1.3, 0.75, 0.05][s]) * G.clamp(years() - w.y, 0.12, 1), k, q, l, a, i, n, at, some, tries = 0;
    for (k in w.all) {
      q = kind(k); if (!q) continue; l = one(M, k).kin; some = one(M, k).all;
      a = some / w.all[k]; if (!l.length || a < (q.old > 100 ? 0.12 : 0.6)) { if (w.all[k] > 3 && G.rnd() < dt * (q.old > 100 ? 0.3 : 1.6 * (1 - a)) * part) fromAfar(t, w, M, k, q, come); if (!l.length) continue; }          // nearly gone here, but not in the land next door
      a = l.length * OFTEN[q.room] * dt * part * G.clamp(Math.pow(w.all[k] / Math.max(1, some), 1.5), 0.3, q.old > 100 ? 1.2 : 4); a = Math.min(260, Math.floor(a) + (G.rnd() < a % 1 ? 1 : 0));
      for (i = 0; i < a; i++) { n = l[Math.floor(G.rnd() * l.length)]; at = landing(t, w, M, n, q); tries++; if (G.rnd() < takes(t, w, M, k, q, at[0], at[1], M.map.t[n.y * M.W + n.x])) comeUp(M, come, k, at[0], at[1]); }
    }
    return tries;
  }
  /* A bird from over the hill, or a storm: somewhere on ground that suits it a single one comes up. */
  function fromAfar(t, w, M, k, q, come) { var i, x, y; if (!q.on) return; for (i = 0; i < 60; i++) { x = G.int(2, M.W - 3); y = G.int(2, M.H - 3); if (takes(t, w, M, k, q, x, y) > 0.3) { comeUp(M, come, k, x, y); return; } } }

  /* What grows where people live, and nobody has planted it. */
  function byPeople(t, w, M, dt, come) {
    var S = G.S, l, b, at, i, x, y, k;
    function beside(b, k, r) { for (i = 0; i < 14; i++) { x = b.x + G.int(-r, (b.w || 1) - 1 + r); y = b.y + G.int(-r, (b.h || 1) - 1 + r); if (x < 1 || y < 1 || x > M.W - 2 || y > M.H - 2) continue; at = y * M.W + x; if (!M.who[at] && M.fence[at] < 2 && M.map.wear[at] < 40 && kind(k).on[M.map.t[at]] && G.canStand(x, y)) { comeUp(M, come, k, x, y); return true; } } return false; }
    l = G.built('memorial'); if (l.length && G.rnd() < dt * Math.min(0.5, 0.05 * l.length)) { b = G.pick(l); if (beside(b, 'flowers', 1)) tell(t, w, 'grave', 9, GRAVE, {}); }
    l = G.built('granary').concat(G.built('field')); if (l.length && (S.found.grain || S.known.field) && G.rnd() < dt * 0.35) beside(G.pick(l), 'wildgrain', 3);
    l = w.light; for (i = l.length - 1; i >= 0; i--) if (years() - l[i][2] > 8) l.splice(i, 1);                     // where an old tree has fallen: years of light
    for (i = 0; i < l.length; i++) if (G.rnd() < dt * 0.8) { k = G.pick(['mushrooms', 'flowers', 'mushrooms', 'oak', 'berrybush']); x = l[i][0] + G.int(-2, 2); y = l[i][1] + G.int(-2, 2); at = y * M.W + x; if (one(M, k).kin.length && x > 1 && y > 1 && x < M.W - 2 && y < M.H - 2 && !M.who[at] && !M.fence[at] && (kind(k).room > 1 || takes(t, w, M, k, kind(k), x, y) > 0) && kind(k).on[M.map.t[at]]) comeUp(M, come, k, x, y); }
  }

  /* ================================================================ growing up, growing old */
  function turn(t, w, M, dt, go) {
    var a = t.nodes, i, n, q, age, sh, k, d, S = G.S, y = years();
    function gone(n) { var i = n.y * M.W + n.x, r = kind(n.k) ? kind(n.k).room : 0; go.push(n); M.who[i] = M.hard[i] = 0; if (!n.cut) { if (!tended(n, kind(n.k))) M.n[r][cellOf(M, n.x, n.y)] -= n.young ? 0.6 : 1; count(M, one(M, n.k), n.x, n.y, n.young ? -0.6 : -1); } }
    for (i = 0; i < a.length; i++) {
      n = a[i]; q = kind(n.k);
      if (n.cut && n.young) { gone(n); continue; }                              // a young one that burned, or that the wind broke, is gone
      if (n.cut && (q || n.k === 'hive')) { if (!G.springsUp(n) && G.since(n.cut) > (G.stumpYears ? G.stumpYears(n) : n.down ? 7 : 5) * (0.8 + 0.4 * G.hash(n.id, 6, 71))) gone(n); if (n.k === 'hive') n.bees = 0; continue; }          // what is left of it crumbles
      if (!q) continue; sh = M.shade[n.y * M.W + n.x];
      if (n.young) {
        if (G._.grownBy(n) >= 1) { delete n.young; for (k in G.NODE[n.k].gives) { d = G.NODE[n.k].gives[k]; if (!d.grow) n.have[k] = d.max; } }
        else if (q.room < 2 && G.rnd() < dt * (0.03 + (q.sun > 0.7 && sh > 3 ? 0.3 : 0) + Math.max(0, M.n[q.room][cellOf(M, n.x, n.y)] / Math.max(0.5, M.cap[q.room][cellOf(M, n.x, n.y)]) - 1.25) * 0.5)) gone(n);          // too dark, too close
        continue;
      }
      d = M.end.get(n.id); if (d === undefined) M.end.set(n.id, d = y - G._.ageOfPlant(n, t) + lifeOf(n, q));          // the year in which it will have grown old
      if (y < d && !(q.room === 2 && q.sun > 0.6 && sh > 4 && y > d - 0.55 * q.old)) continue;                      // grass under dense trees does not last
      age = G._.ageOfPlant(n, t);
      if (q.room) { gone(n); continue; }
      n.cut = Math.max(1, S.tick); n.down = 1; for (k in n.have) n.have[k] = 0; delete n.planted; w.light.push([n.x, n.y, r2(y)]); if (w.light.length > 14) w.light.shift(); w.fell = { k: n.k, x: n.x, y: n.y, t: S.tick, age: Math.round(age) };
      if (near(t, n.x, n.y) < 30 && age > 40) { tell(t, w, 'fell', 7, FELL, { age: age < 95 ? 'nearly a hundred' : age < 145 ? 'more than a hundred' : age < 195 ? 'more than a hundred and fifty' : 'two hundred', tree: low(G.NODE[n.k].name) }); G.emit('treefall', { town: t, node: n }); }
    }
  }

  /* ================================================================ bees */
  function skep(h) { return h.k === 'skep'; }
  function helped(M, i) { return 0.52 + 0.68 * Math.min(1, visits(M, i) + 0.12); }
  function visits(M, i) { var v = M.visit[i]; return v ? v / (v + 0.55) : 0; }                    // without bees about half of what it could be
  /* How often they come by, 0..1, on every tile. The nearer and the stronger the people, the more. */
  var ring = null;
  function flights(M) {
    var v = M.visit, W = M.W, i, h, s, x, y, d, x0, x1, y1, k; v.fill(0); if (!ring) for (ring = new Float32Array(29 * 29), y = -FAR; y <= FAR; y++) for (x = -FAR; x <= FAR; x++) { d = Math.sqrt(x * x + y * y); ring[(y + FAR) * 29 + x + FAR] = d < 15 ? 1 - d / 16 : 0; }
    for (i = 0; i < M.homes.length; i++) {
      h = M.homes[i]; s = (h.cut ? 0 : h.bees || 0) / 100; if (s < 0.03) continue;
      x0 = Math.max(0, h.x - FAR); x1 = Math.min(W - 1, h.x + FAR); y1 = Math.min(M.H - 1, h.y + FAR); for (y = Math.max(0, h.y - FAR); y <= y1; y++) for (x = x0, k = y * W + x0, d = (y - h.y + FAR) * 29 + x0 - h.x + FAR; x <= x1; x++, k++, d++) v[k] += s * ring[d];
    }
  }
  /* How often bees come to a spot of the town one is in, 0..1. */
  G._.beesAt = function (x, y) { var t = G.hereTown(), w = wild(t), M; if (!w) return 0.5; M = sheets(t); if (!M.seen) look(t, w, M); x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= M.W || y >= M.H ? 0 : visits(M, y * M.W + x); };
  /* Every people of bees in a town: bee trees and baskets. */
  G.beeHomes = function (t) { var w = wild(t), l = (t && t.nodes || []).filter(function (n) { return n.k === 'hive' && !n.cut; }); return !w ? [] : l.concat(G.S.builds.filter(function (b) { return b.k === 'skep' && b.town === t.id; })); };
  function gap(a, b) { var dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); return dx > dy ? dx + 0.4 * dy : dy + 0.4 * dx; }
  /* What there is for them to live on around here: apple blossom, flowers, a field of beans, and who else is after it. */
  function forage(M, h) { var f = M.feeds, s = 0, i, d, dx, dy, o; for (i = 0; i < f.length; i += 3) { dx = Math.abs(f[i] - h.x); if (dx > FAR) continue; dy = Math.abs(f[i + 1] - h.y); if (dy > FAR) continue; d = dx > dy ? dx + 0.4 * dy : dy + 0.4 * dx; if (d < 15) s += f[i + 2] * (1 - d / 16); } for (o = 1, i = 0; i < M.homes.length; i++) if (M.homes[i] !== h && (d = gap(M.homes[i], h)) < 15) o += (M.homes[i].bees || 0) / 100 * (1 - d / 16) * 0.8; return s / o; }
  function hum(t, w, M, dt, come, go) {
    var c = G.climateOf ? G.climateOf(t) : { w: 0.5 }, cold = c.w === undefined ? 0.5 : c.w, s = G.date().season, line = c.zone === 'equator', year = Math.floor(years()), i, h, b, top, l = M.homes, live = 0, bare;
    for (i = 0; i < l.length; i++) {
      h = l[i]; if (h.cut) { h.bees = 0; continue; } b = h.bees || 0; if (!b) continue; live++; top = forage(M, h); top = 100 * top / (top + 2); if (t.air && t.air.dry) top *= 0.6;
      bare = s === 3 && !skep(h) && !((h.have || {}).honey >= 1);              // winter, and somebody has taken all of it
      if (s < 3) b += (top - b) * (1 - Math.exp(-dt * (top > b ? 2.8 : 1.4))); else b -= b * (1 - Math.exp(-dt * 0.95 * (0.3 + 1.3 * cold) * (skep(h) ? 0.8 : 1) * (bare ? 2.2 : 1)));
      if (G.rnd() < dt * (b < 14 ? 0.5 : b < 28 ? 0.1 : 0.018) * (bare ? 5 : 1)) { h.bees = 0; delete h.queen; h.quiet = G.S.tick; live--; if (near(t, h.x, h.y) < 26 || skep(h)) { w.lost = r2(years()); tell(t, w, 'dead', 12, DEAD_HIVE, {}, { what: 'honey' }); } continue; }
      if (b > 70 && !w.swarm && h.swarmed !== year && (line ? G.wetNow(t) : s === 1) && G.rnd() < 1 - Math.pow(0.5, dt / 0.25)) { leave(t, w, M, h); b *= 0.52; h.swarmed = h.queen = year; }
      if (h.queen !== undefined && year - h.queen > 2 && G.rnd() < dt * 0.6) h.queen = year;          // a queen gets four or five years old, and then they raise another
      h.bees = r2(b);
    }
    if (!live && !w.swarm && s < 3 && M.feeds.length > 24 && G.rnd() < dt * 0.12) { h = newHome(t, w, M, { x: t.camp.x, y: t.camp.y, afar: 1 }); if (h) moveIn(t, w, h, 30, come, go); }          // from beyond the hills
  }
  /* Half of them set out with the old queen, hang in a tree for an afternoon, and look for a place of their own. */
  function leave(t, w, M, h) {
    var S = G.S, near1 = M.trees.filter(function (o) { var d = gap(o, h); return o !== h && d > 1 && d < 10 && !o.cut; }), o = near1.length ? G.pick(near1) : h, to = newHome(t, w, M, h), i, at = S.tick - G.date().t + 130 + G.int(0, 50);
    w.swarm = { x: o.x, y: o.y, fx: h.x, fy: h.y, at: at, until: at + 120 + G.int(0, 40), to: to ? to.id : 0, n: Math.round((h.bees || 60) * 0.48), saw: [] }; w.swarms = (w.swarms || 0) + 1;
    if (near(t, o.x, o.y) < 30) { i = S.swarmed ? 0 : 1; if (tell(t, w, 'swarm', i ? 0 : 9, i ? FIRST_SWARM : SWARM, {}, { what: 'honey', big: !!i })) S.swarmed = 1; } G.emit('swarm', { town: t, swarm: w.swarm });
  }
  /* An empty basket nearby, a hollow tree that others have left, or an old oak with a hole in it. */
  function newHome(t, w, M, h) {
    var best = null, top = 0, i, o, d, s, most = Math.round((w.hives || 1) * 1.25) + 2, hollow = 0;
    function homely(o) { var f = forage(M, o); return f / (f + 4); }                     // they look for flowers first
    function far(o) { return M.homes.every(function (q) { return q === o || !(q.bees > 0) || gap(q, o) > 6; }); }
    for (i = 0; i < M.homes.length; i++) { o = M.homes[i]; if (!skep(o)) hollow++; if (o === h || o.bees > 0 || o.cut) continue; d = gap(o, h); s = d < 40 ? (skep(o) ? 4 : 2.5) * (1 - d / 50) * (0.6 + G.rnd() * 0.8) * (0.25 + homely(o)) : 0; if (s > top) { top = s; best = o; } }
    if (hollow < most) for (i = 0; i < 40 && M.trees.length; i++) { o = G.pick(M.trees); if (o.k !== 'oak' || o.planted || M.fence[o.y * M.W + o.x]) continue; d = gap(o, h); if (d < 7 || d > (h.afar ? 60 : 34) || !far(o) || G._.ageOfPlant(o, t) < 60) continue; s = 1.4 * (1 - d / 70) * (0.6 + G.rnd() * 0.8) * (0.25 + homely(o)); if (s > top) { top = s; best = o; } }
    return best;
  }
  function moveIn(t, w, o, n, come, go) {
    if (o.k === 'oak') { go.push(o); come.push({ k: 'hive', x: o.x, y: o.y, v: o.v, have: { honey: 0, wax: 0 }, bees: n, queen: Math.floor(years()) }); } else { o.bees = n; o.queen = Math.floor(years()); delete o.quiet; if (skep(o)) o.honey = o.honey || 0; }
  }
  function settle(t, w, come, go) {
    var s = w.swarm, o = s.caught ? G.byId(G.S.builds, s.caught) : (s.to && (G.byId(t.nodes, s.to) || G.byId(G.S.builds, s.to))) || null; delete w.swarm; if (!o || o.cut || o.bees > 0) return;
    moveIn(t, w, o, Math.max(20, s.n - 6), come, go); if (skep(o) && !s.caught) tell(t, w, 'moved', 14, MOVED_IN, {}, { what: 'skep' });
  }
  /* What is in the bee trees and in the baskets belongs to the bees. Whoever takes it all leaves them weaker, and in a slow year less so with every spoon. */
  var take = G.takeFrom;
  G.takeFrom = function (n, item, k) { var got = take(n, item, k); if (got && n.k === 'hive' && item === 'honey' && n.bees) n.bees = r2(Math.max(3, n.bees - got * (n.have.honey < 1 ? 3.2 : 1.6) * Math.pow(G.share(), 0.85))); return got; };
  function baskets(t) { var s = G.date().season; G.built('skep').forEach(function (b) { if (b.bees > 8) b.honey = r2(Math.min(4, (b.honey || 0) + b.bees / 70 * [0.5, 0.75, 0.45, 0][s])); }); }

  /* ================================================================ the night in which all of it happens */
  /* How quickly everything fills up again, on every tile where something grows: js/20-world.js, growNodes. */
  function rates(t, w, M) {
    var f = M.fill || (M.fill = new Float32Array(M.N)), a = t.nodes, ease = w.fresh ? G.clamp(years() - w.y, 0, 1) : 1, i, n, q, k, v; f.fill(1);          // the first year of a new world is as it always was
    for (i = 0; i < a.length; i++) {
      n = a[i]; k = n.y * M.W + n.x; if (n.k === 'hive') v = 0.12 + (n.bees || 0) / 80; else { q = kind(n.k); if (!q) continue; v = (1 + 0.6 * (soil(n.x, n.y) - w.soil)) * (q.bees ? helped(M, k) / w.bees : 1); }
      f[k] = 1 + (G.clamp(v, 0, 1.55) - 1) * (n.k === 'hive' ? 1 : ease);
    }
  }
  G.fills = function (t) { var w = wild(t), M; if (!w) return null; M = sheets(t); if (!M.fill) { if (!M.seen) look(t, w, M); rates(t, w, M); } return M.fill; };
  /* js/50-sim.js calls this for every town in the small hours, after everything has filled up. */
  G.natureDaily = function (t) {
    var w = t.nature, M, dt, come = [], go = []; if (!t.map || !t.nodes || !t.camp) return; sow(); if (!w || !w.part) { begin(t); return; }
    M = sheets(t); baskets(t); if (w.swarm && G.S.tick > w.swarm.until) settle(t, w, come, go); dt = G.today().passed;
    w.due = r2(w.due + dt); if (w.due < (dt > 20 ? LONG : STEP)) { if (come.length || go.length) G.changeNodes(come, go); return; }
    dt = w.due / YEAR; w.due = 0; if (come.length || go.length) { G.changeNodes(come, go); come = []; go = []; }
    look(t, w, M); fence(t, M); turn(t, w, M, dt, go); hum(t, w, M, dt, come, go); spread(t, w, M, dt, come); byPeople(t, w, M, dt, come); lodgers(t, w); G.built('field').forEach(function (b) { if (!b.state && b.tired) b.tired = r2(Math.max(0, b.tired - dt * 0.4)); });
    if (come.length || go.length) G.changeNodes(come, go); rates(t, w, M); spare(t, w, M); if (w.told.look === undefined || years() - w.told.look > 0.3) { w.told.look = r2(years()); news(t, w, M); } w.wind = r2((w.wind + (G.rnd() - 0.5) * 0.5 * dt * 8 + TAU) % TAU);
  };
  function treesNear(t, M) { var n = 0, i, l = M.trees; for (i = 0; i < l.length; i++) if (near(t, l[i].x, l[i].y) < 20) n++; return n; }
  /* A house in which nobody has lived for years: something green comes up through the floor. */
  function lodgers(t, w) {
    var S = G.S, y = years(), l = S.builds, i, b, it, full = {}; S.people.forEach(function (p) { if (p.home) full[p.home] = 1; });
    for (i = 0; i < l.length; i++) { b = l[i]; if (b.town !== t.id || b.k === 'site' || b.doomed) continue; it = G.item(b.k); if (!it || !it.beds || !(it.rest > 2)) continue; if (full[b.id]) { if (b.bare !== undefined) delete b.bare; continue; } if (b.bare === undefined) b.bare = r2(y); else if (y - b.bare > 6) tell(t, w, 'birch', 25, BIRCH, { house: low(it.name) }, { what: b.k }); }
  }
  /* 0 lived in, 1 to 3: how far what grows in there has come. */
  G.overgrown = function (b) { var y; if (b.bare === undefined) return 0; y = years() - b.bare; return y < 3 ? 0 : y < 6 ? 1 : y < 11 ? 2 : 3; };

  /* ================================================================ leaving some of them standing
     Where the wood has moved back once, or where a law says so, the last two or three of a kind on every spot are left alone as long as there are others. */
  function spare(t, w, M) {
    var by = {}, i, n, k, c, l = M.trees; M.spared = new Set(); if (!w.wise && !(G.law && G.law('trees', t))) return;
    for (i = 0; i < l.length; i++) { n = l[i]; if (!G.NODE[n.k].fells) continue; c = cellOf(M, n.x, n.y) + n.k; (by[c] || (by[c] = [])).push(n.id); }
    for (k in by) if (by[k].length <= (/pine$/.test(k) ? 3 : 2)) by[k].forEach(function (id) { M.spared.add(id); });
  }
  G.spareTrees = function (busy) { var t = G.hereTown(), w = wild(t), M; if (!w) return busy; M = sheets(t); if (!M.spared) { if (!M.seen) look(t, w, M); spare(t, w, M); } return !M.spared.size ? busy : { has: function (id) { return !!busy[id] || M.spared.has(id); } }; };

  /* ================================================================ what they tell about it. Kind 'nature' in the chronicle, never more than one sentence in a year or two */
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function tell(t, w, key, wait, list, slots, more) {
    var y = years(), text, S = G.S, all = S.natureTold || (S.natureTold = {}), i; more = more || {}; if (!G.ownFolk().length || (w.told[key] !== undefined && y - w.told[key] < wait)) return false;
    if (!more.big && ((w.last !== undefined && y - w.last < 1.7) || (all.last !== undefined && y - all.last < 0.7) || (all[key] && y - all[key][0] < wait / 3))) return false;          // with eight towns there would be a great deal of falling trees
    i = Math.floor(G.rnd() * list.length); if (all[key] && all[key][1] === i) i = (i + 1) % list.length; all[key] = [r2(y), i]; w.told[key] = w.last = all.last = r2(y); slots.town = t.name.replace(/^The /, 'the '); text = list[i].replace(/\{(\w+)\}/g, function (m, k) { return slots[k] === undefined ? '' : slots[k]; }); G.log('nature', G.cap(text), { who: more.who || [], what: more.what || null, big: !!more.big }); return true;
  }
  var FELL = ['The old {tree} came down in the night, in no wind at all. It was {age} years old, and it had held up its share of birds.', 'An old {tree} near {town} has fallen. It lies there with its roots in the air, and there is a great deal of sky where it used to be.', 'Nobody touched it, and nobody was near. The {tree} was {age} years old, and one evening it lay down.'],
    FIRST_SWARM = ['Half of the bees have left home. They hang in a tree near {town}, thousands of them in one dark drop, and the whole tree hums. Nobody has done any work since noon.', 'Something dark and humming hangs in a tree near {town}. It is made of bees. They have come away with their old queen and are looking for somewhere to live.'],
    SWARM = ['The bees are on the move again near {town}. A tree hummed all afternoon, and toward evening it was only a tree.', 'A swarm hung over the path to {town} today. People went the long way around, and quietly.', 'The old queen has moved out and taken half of the house with her. Somewhere near {town} a hollow oak has new tenants.'],
    DEAD_HIVE = ['The bee tree near {town} has gone quiet. The comb is still there, dry and light, and nobody lives in it.', 'No bees came out of their tree near {town} this year. Somebody put an ear to the bark and shook their head.', 'One people of bees less near {town}. People say it was the winter, and look at their honey pots.'],
    QUIET = ['It is a spring without bees in {town}. The apple trees are white, and nothing hums in them.', 'Everything is in flower around {town}, and it is as quiet as snow. There will not be many apples.', 'Somebody in {town} remarked that they had not been stung all year. It took them a while to see what that means.'],
    BACK = ['The edge of the wood has moved back. From {town} one now has to walk for a log, and one sees the hills. From now on the last old ones on every spot are left standing.', 'Where the wood was, near {town}, there are stumps and light. They have agreed to leave a few of the old trees, so that the young ones know where they belong.', 'It takes an hour now from {town} to the first tree worth cutting. Somebody counted the ones that are left, and after that they put the axes away for a while.'],
    CLOSER = ['The wood has come closer to {town}. Nobody asked it to. There are young trees where the children used to run races.', 'Year after year the trees have taken a step toward {town}. The owls can be heard from bed now.', 'There are more trees around {town} than anybody remembers. The old ones say it is a good sign, and that somebody should do something about it.'],
    LAST_PINE = ['There is one pine left near {town}. People have begun to say \u201cat the pine\u201d when they arrange to meet.', 'The last pine near {town} stands all by itself now. A pine does not grow again from its stump, and everybody looks at it a little guiltily.'],
    PINES = ['There are young pines again near {town}. Their seeds came with the wind, from trees that nobody had thought of cutting.', 'Small pines are standing in rows that nobody made, all on the side of {town} that the wind blows to.'],
    ORCHARD = ['There are apple trees outside {town} that nobody planted. Somebody must have thrown away a great many cores there, over the years.', 'An orchard has come up near {town} by itself. Three generations sat there and ate apples, and this is what became of it.', 'Nobody can say who planted the apple trees near {town}. The birds are not telling.'],
    GRAVE = ['Flowers have come up on a grave in {town}. Nobody planted them, and nobody pulls them out.', 'Something is flowering on one of the graves in {town}. The seed must have come with the wind. People choose to think otherwise.'],
    BIRCH = ['Nobody has lived in the old {house} in {town} for years. There is a birch in the kitchen now, and it is doing well.', 'In {town} there is an old {house} with a tree in it. It came in through the window as a seed and will go out through the roof.', 'The empty {house} in {town} has a birch in the kitchen. Children say good morning to it.'],
    MOVED_IN = ['A swarm has moved into an empty basket in {town}, all by itself. The one who wove it is walking about as if they had been introduced.', 'There are bees in the new basket in {town}. They looked at it for an afternoon and took it.'],
    KEEPER = ['{p} knows the bees by now, and they seem to know {p}. When something hums in {town}, people send for {him}.', 'If you want honey in {town}, you ask {p}. {He} goes up to the baskets slowly, talking the whole time, and is hardly ever stung.', '{p} has become the one who looks after the bees in {town}. {He} smells of smoke, and children follow {him} at a safe distance.'],
    CAUGHT = ['{p} shook a whole swarm out of a tree and into a basket, and carried it home at arm\u2019s length. It stayed.', 'There was a swarm in a tree near {town}, and {p} went and fetched it, with a basket, a lot of smoke and very slow steps.'];
  function news(t, w, M) {
    var s = G.date().season, now = treesNear(t, M), p, i, l, v = 0, k = 0, n;
    if (w.trees > 9 && now < w.trees * 0.5 && !w.wise) { w.wise = 1; tell(t, w, 'back', 0, BACK, {}, { big: true, what: 'log' }); } else if (w.trees > 9 && now > w.trees * 1.3) tell(t, w, 'closer', 30, CLOSER, {});
    if ((w.all.pine || 0) > 5) { l = one(M, 'pine').kin; for (p = 0, i = 0; i < l.length; i++) if (near(t, l[i].x, l[i].y) < 28) p++; if (w.pines === undefined) w.pines = p; if (p === 1 && w.pines > 3) { if (tell(t, w, 'pine', 20, LAST_PINE, {})) w.pines = 1; } else if (p > 5 && w.pines === 1) { if (tell(t, w, 'pines', 20, PINES, {})) w.pines = p; } }
    if (s === 0 || w.quiet === undefined) { for (i = 0; i < t.nodes.length; i++) { n = t.nodes[i]; if ((n.k === 'appletree' || n.k === 'figtree' || n.k === 'berrybush') && near(t, n.x, n.y) < 26) { v += visits(M, n.y * M.W + n.x); k++; } } v = k ? v / k : 0; if (w.quiet === undefined) w.quiet = r2(v); else if (v < 0.1 && w.quiet > 0.25) { if (tell(t, w, 'quiet', 10, QUIET, {})) w.quiet = r2(v); } else if (v > 0.25) w.quiet = r2(v); }
    if (!w.told.orchard) { l = one(M, 'appletree').kin.filter(function (q) { return q.id >= w.id && !q.planted && near(t, q.x, q.y) < 34; }); if (l.length > 2 && l.some(function (a) { return l.filter(function (b) { return gap(a, b) < 8; }).length > 2; })) tell(t, w, 'orchard', 40, ORCHARD, {}, { what: 'fruit' }); }
  }

  /* ================================================================ people and bees */
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more); }
  function person(id) { return G.byId(G.S.people, id); }
  function him(p) { return p.sex === 'f' ? 'her' : 'him'; }
  function he(p) { return p.sex === 'f' ? 'she' : 'he'; }
  function plain(f) { return G.pick(f); }
  /* The swarm that hangs somewhere near a town right now, or null. */
  G.swarmIn = function (t) { var w = wild(t), s = w && w.swarm; return s && G.S.tick >= s.at && G.S.tick <= s.until ? s : null; };
  function openSpot(x, y, r) { for (var i = 0, a, b; i < 14; i++) { a = Math.floor(x + G.range(-r, r + 1)); b = Math.floor(y + G.range(-r, r + 1)); if (G.canStand(a, b)) return { x: a, y: b }; } return null; }
  /* js/40-mind.js asks when somebody decides what to do next: {u: how much they want to, ...an act}, or null, as nearly always. */
  G.natureAct = function (p) {
    var t = G.hereTown(), w = wild(t), s, a = G.age(p), b, d, h, l, now = G.date().t; if (!w || now < 40 || now > C.DUSK - 30 || p.sick || p.carry || p.need.food < 34 || p.need.water < 34) return null;
    s = G.swarmIn(t);
    if (s && G.dist(p.x, p.y, s.x, s.y) < 30) {
      if (a >= 15 && a < 72 && !s.hand && G.S.tick < s.until - 50 && (b = G.built('skep').filter(function (q) { return !(q.bees > 0); })[0]) && (!w.keeper || !person(w.keeper.id) || w.keeper.id === p.id || G.chance(0.1))) {
        s.hand = p.id; return Object.assign(act('swarm', 'Fetching a swarm with a basket', [['go', s.x, s.y, 1, 1, 1], ['craft', 34, 'torch'], ['do', 'bees', 'shake'], ['go', b.x, b.y, b.w, b.h, 1], ['craft', 14, 'skep'], ['do', 'bees', 'caught', b.id]], { skill: 'farm' }), { u: 104 });
      }
      if (a >= 5 && s.saw.length < 7 && s.saw.indexOf(p.id) < 0 && G.chance(0.25)) { s.saw.push(p.id); d = openSpot(s.x, s.y + 1, 4); return d && Object.assign(act('swarm', 'Looking at the swarm from a safe distance', [['go', d.x, d.y, 1, 1, 0], ['pose', 'think', 44], ['do', 'bees', 'watched']]), { u: 84 }); }
    }
    /* Honey without smoke. Everybody tries it once. */
    if (!(G.S.stock.torch >= 1) && a >= 8 && a < 60 && !p.stung && G.date().season < 3 && (w.sting === undefined || (years() - w.sting > 1.3 && G.S.tick - w.stungAt > C.DAY * 9)) && G.rnd() < 0.05 * (0.3 + p.trait.curious) * (p.need.food < 70 ? 2 : 1)) {
      l = t.nodes.filter(function (n) { return n.k === 'hive' && n.bees > 34 && !n.cut && G.dist(n.x, n.y, p.x, p.y) < 26 && G.seenAt(n.x, n.y); }); h = l.length ? G.pick(l) : null; if (!h) return null; d = openSpot(t.camp.x, t.camp.y, 4); w.sting = r2(years()); w.stungAt = G.S.tick;
      return d && Object.assign(act('swarm', 'Reaching into a bee tree', [['go', h.x, h.y, 1, 1, 1], ['pose', 'work', 18], ['do', 'bees', 'stung'], ['go', d.x, d.y, 1, 1, 0], ['pose', 'sit', 26]]), { u: 90 });
    }
    return null;
  };
  var OUCH = ['It hummed, and I put my hand in. That was the whole mistake.', 'They were in my hair. They were in my ears.', 'I only wanted a little of it.'], STUNG = ['Put a hand into a bee tree, came home faster than anybody has ever run, and could not see out of one eye for two days.', 'Was stung eleven times today, and still says that it smelled wonderful in there.', 'Has learned what the humming means. Will not take honey again without something to calm them.', 'Reached into a hollow tree for honey. Ran all the way to the water, and stayed in it.'],
    WATCHED = ['Watched the bees hang in their tree. They were so many that they moved like one animal.', 'Stood under the swarm longer than anybody else dared to. It was like listening to the inside of something.', 'Looked at the swarm and thought about moving out.'],
    SOFT = ['Talked to the bees while looking into the basket. They like to be told what is going on.', 'Took some honey out of the basket and left them more than half.', 'Stood by the baskets for a while after the work was done. It hums in one\u2019s chest.'];
  /* The end of a step in js/40-mind.js: ['do', 'bees', what, id]. 1 done, -1 give up. */
  G.beesDo = function (p, a, s) {
    var t = G.hereTown(), w = wild(t), b, q; if (!w) return -1;
    if (s[2] === 'stung') { p.stung = G.S.tick; p.health = Math.max(20, p.health - 4); p.need.joy = Math.max(0, p.need.joy - 6); p.say = { icon: 'ui_bee', text: G.pick(OUCH), until: G.soon(60), kind: 'say' }; G.fx('puff', p.x, p.y - 0.6); G.noteFeeling(p, 'stung', 'ui_bee', G.pick(STUNG)); G.bother(p, 'craft', 6); w.stings = (w.stings || 0) + 1; return 1; }
    if (s[2] === 'watched') { p.need.joy = Math.min(100, p.need.joy + 12); if (G.wonder) G.wonder(p, 'bees', 2); G.noteFeeling(p, 'swarm', 'ui_bee', G.pick(WATCHED)); return 1; }
    if (s[2] === 'shake') { if (!w.swarm || G.S.tick > w.swarm.until) return -1; G.fx('puff', w.swarm.x + 0.5, w.swarm.y - 0.6); p.tool = 'skep'; w.swarm.until = Math.max(w.swarm.until, G.S.tick + 90); w.swarm.held = p.id; return 1; }
    b = G.byId(G.S.builds, s[3]); if (!b) return -1;
    if (s[2] === 'caught') { if (!w.swarm || w.swarm.held !== p.id || b.bees > 0) return -1; b.bees = Math.max(24, w.swarm.n - 4); b.queen = Math.floor(years()); b.honey = b.honey || 0; delete w.swarm; known(t, w, p, 2); tell(t, w, 'caught', 8, CAUGHT, { p: p.name }, { who: [p.id], what: 'skep' }); return 1; }
    b.tended = G.date().days; q = Math.min(3, Math.floor(b.honey || 0)); if (!q) return 1; b.honey = r2(b.honey - q); p.carry = { id: 'honey', n: q, also: { wax: 1 } }; p.need.joy = Math.min(100, p.need.joy + 5); if (p.skill) p.skill.farm = Math.min(100, (p.skill.farm || 0) + 0.4 * Math.max(0.05, G.share()));
    if (G.chance(0.12)) G.noteFeeling(p, 'bees', 'ui_bee', G.pick(SOFT)); known(t, w, p, 1); return 1;
  };
  /* Somebody gets known for it. */
  function known(t, w, p, n) {
    if (!w.keeper || !person(w.keeper.id) || person(w.keeper.id).town !== t.id) w.keeper = { id: p.id, n: 0, name: p.name };
    if (w.keeper.id === p.id) { w.keeper.n = r2(w.keeper.n + n); if (w.keeper.n >= 6 && !w.keeper.told && tell(t, w, 'keeper', 4, KEEPER, { p: p.name, him: him(p), He: G.cap(he(p)) }, { who: [p.id], what: 'skep' })) w.keeper.told = 1; }
    else w.keeper.n = r2(w.keeper.n - 0.4 * n) <= 0 ? 0 : r2(w.keeper.n - 0.4 * n), w.keeper.n || (w.keeper = { id: p.id, n: n, name: p.name });
  }
  G._.beekeeper = function (t) { var w = wild(t), p = w && w.keeper && w.keeper.n >= 3 && person(w.keeper.id); return p && p.town === t.id ? p : null; };
  /* The others leave the baskets to whoever has begun to look after them, as long as that one is around. */
  G.leavesBees = function (p) { var w = wild(), q = w && w.keeper && person(w.keeper.id); return !!q && q !== p && q.town === p.town && !q.at && !q.sick && G.age(q) < 78 && G.hash(p.id, G.date().days, 94) < 0.9; };
  /* Looking after the baskets, when there is something in them. js/40-mind.js, section 7. */
  G.beeJobs = function (t, jobs, taken) { G.built('skep').forEach(function (b) { if (b.bees > 0 && (b.honey || 0) >= 2 && (b.tended || 0) < G.date().days - 1 && G.S.stock.torch >= 1 && !taken(b.id)) jobs.push({ k: 'bees', build: b.id, u: 40 }); }); };
  /* One basket for every twelve people, near the fields, as long as there is something for them to fly to. */
  G.beePlan = function (t, pop) {
    var w = wild(t), l = G.built('skep'), p; if (!w || !l.length || l.length >= Math.min(6, Math.ceil(pop / 12)) || l.some(function (b) { return !(b.bees > 0); }) || !G.rare(0.22)) return null; p = G._.beekeeper(t);
    return { why: p ? p.name + ' wants one more basket for the bees.' : 'One basket of bees is not enough for all these apple trees.', by: p || null };
  };
  /* A new basket does not stay empty for long if there are bees around: somebody carries over a piece of comb with a few hundred of them on it. */
  function settleIn(t, first) { var l = G.beeHomes(t).filter(function (h) { return !skep(h) && h.bees > 45; }), b = G.S.builds.filter(function (q) { return q.k === 'skep' && q.town === t.id && !(q.bees > 0); }).pop(), h, c = t.camp; if (!b || !l.length) return; h = l.sort(function (x, y) { return G.dist(x.x, x.y, c.x, c.y) - G.dist(y.x, y.y, c.x, c.y); })[0]; if (G.dist(h.x, h.y, b.x, b.y) > 55) return; h.bees = r2(h.bees - 20); b.bees = first ? 40 : 30; b.queen = Math.floor(years()); b.honey = 1; }
  G.beesBuilt = function (b) { var t = b && b.k === 'skep' && G.town(b.town); if (b && b.k === 'skep' && b.bees === undefined) b.bees = 0; if (t && t.nature && !(b.bees > 0)) { if (G.built('skep').length < 2) settleIn(t, 1); else if (G.chance(0.6)) settleIn(t, 0); } };

  /* ================================================================ for the cards (js/90-ui.js) and for talk */
  var HOW = {
    oak: 'Its acorns fall close by. Jays carry some of them off, bury them, and forget where.', pine: 'Its seeds fly with the wind in late summer, mostly a few steps, now and then over a hill.', hazel: 'It sends up shoots beside itself, and mice forget its nuts all over the place.',
    appletree: 'Birds and people eat its apples and leave the seeds wherever they happen to be.', figtree: 'Birds carry its seeds around, and drop them where they sit.', rubbertree: 'Its pods burst with a bang and throw the seeds a few steps.', berrybush: 'It walks: its roots send up new bushes. Birds carry the seeds farther.',
    flowers: 'Their seeds fly with the wind, and settle where there is light.', herbs: 'They creep along under the ground, and birds do the rest.', flaxpatch: 'It sows itself, a step or two downwind.', wildgrain: 'It sows itself, a step or two downwind.', tallgrass: 'It creeps along with its roots and sends its seeds after the wind.',
    rootpatch: 'What is left in the ground comes up again beside it.', mushrooms: 'Under the ground they are one long thread. What one sees is only the hats.', reeds: 'They creep along the bank with their roots, and pieces of them float down the river and take hold.', oldtree: 'It has never had a seedling. There is only one of it.'
  };
  function spelled(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function yearsWord(v) { var n = Math.round(v); return v < 0.12 ? 'a few days' : v < 0.3 ? 'a season' : v < 0.75 ? 'half a year' : n <= 1 ? 'a year' : n < 13 ? spelled(n) + ' years' : (n > 40 ? Math.round(n / 10) * 10 : n) + ' years'; }
  /* What there is to say about a plant, a stump or a bee tree: a list of sentences, the first one about now. */
  G.plantWords = function (n, t) {
    var w, q = kind(n.k), out = [], age, y, v, l, i, d, tree = TREE[n.k], name = low(G.NODE[n.k].name), left, who; t = t || G.hereTown(); w = wild(t); if (n.k === 'hive') return hiveWords(n, t); if (n.k === 'oldtree') return [HOW.oldtree]; if (!q) return out;
    if (n.cut && n.young) return ['It was still young, and it is broken.'];
    if (n.down) return ['It fell by itself, old and tired of standing. Mushrooms, flowers and young trees like it here now, in the light.'];
    if (n.cut) { d = !G.springsUp(n); return [n.burnt ? (d ? 'Burnt down to the root. The ash is good for whatever comes up here next.' : 'Burnt down to the root. It will come up again from there, and the ash is good for it.') : d ? 'Only a stump now, ' + yearsWord(G.since(n.cut)) + ' old. Nothing grows again from it. A new one has to come from a seed, or from somebody with a spade.' : 'Only a stump now, but this one sprouts again.'].concat(n.k === 'pine' ? [youngPines(t, n)] : []).filter(Boolean); }
    age = w ? G._.ageOfPlant(n, t) : 0; who = n.planted && G.person ? G.person(n.planted) : null; y = yearsWord(age);
    if (n.young) { left = growsFor(n) - age; out.push((who ? who.name + ' planted it' : 'It came up') + (age < 0.12 ? ' only just now' : ' ' + y + ' ago') + (who ? '. ' : ', and nobody planted it. ') + (tree ? 'It will be a tree in ' + (left < 0.8 ? 'less than a year' : 'about ' + yearsWord(left)) + '.' : left < 0.4 ? 'It will be grown before long.' : 'It is still small.')); }
    else if (w) out.push(n.id < w.id && w.fresh && tree ? 'About ' + y + ' old. It stood here before anybody came.' : who ? who.name + ' planted it, ' + (age < 0.7 ? 'not long ago' : 'about ' + y + ' ago') + '.' : tree || q.room === 1 ? 'About ' + y + ' old' + (age > lifeOf(n, q) * 0.85 ? ', and that is old for one of its kind.' : '.') : age < 0.7 ? 'It came up here this year.' : 'It has been here for about ' + y + '.');
    v = G._.leftWords ? G._.leftWords(n) : ''; if (v) out.splice(1, 0, v); if (HOW[n.k]) out.push(HOW[n.k]); if (!w) return out;          // how much is left of it, when it is not much: js/28-gone.js
    l = 0; for (i = 0; i < t.nodes.length; i++) { d = t.nodes[i]; if (d.k === n.k && d.young && d !== n && Math.abs(d.x - n.x) < 6 && Math.abs(d.y - n.y) < 6) l++; }
    v = G._.soilWords(G._.soilAt(n.x, n.y)); out.push('It stands in ' + v + (l && !n.young ? ', with ' + (l === 1 ? 'a young one' : spelled(l) + ' young ones') + ' beside it.' : '.'));
    if (q.bees) { v = G._.beesAt(n.x, n.y); out.push(v > 0.5 ? 'Bees come here all day long, and it bears the more for it.' : v > 0.2 ? 'Now and then a bee comes by.' : 'Hardly a bee comes here. With them it would bear about twice as much.'); }
    return out;
  };
  function youngPines(t, n) { var l = t.nodes.filter(function (o) { return o.k === 'pine' && o.young && G.dist(o.x, o.y, n.x, n.y) < 7; }).length; return l ? (l === 1 ? 'A young one is' : G.cap(spelled(l)) + ' young ones are') + ' already standing around it.' : ''; }
  function meals(h, t) { var n = {}, l = t.nodes, i, q, k; for (i = 0; i < l.length; i++) { q = kind(l[i].k); if (q && q.feeds > 0.3 && !l[i].young && !l[i].cut && gap(l[i], h) < 15) n[l[i].k] = (n[l[i].k] || 0) + q.feeds; } G.S.builds.forEach(function (b) { if (b.town === t.id && b.k === 'field' && gap(b, h) < 15) n.field = (n.field || 0) + 0.7; }); k = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 3);
    return k.map(function (id) { return { flowers: 'flowers', herbs: 'herbs', appletree: 'apple blossom', figtree: 'fig trees', berrybush: 'berry bushes', flaxpatch: 'flax', field: 'the fields' }[id] || low((G.NODE[id] || {}).name || id); }); }
  function hiveWords(h, t) {
    var b = Math.round(h.bees || 0), out = [], l = h.cut ? [] : meals(h, t), w = wild(t), i; if (h.cut) return ['Only a stump now. The bees are gone.']; if (h.bees === undefined) return out;
    out.push(b < 1 ? (skep(h) ? 'An empty basket. A swarm that is looking for a home might take it.' : 'Nobody lives here now. The comb is dry, and a swarm that is looking for a home might take it.') : b > 72 ? 'A strong people. It hums from the first light to the last.' : b > 48 ? 'They are doing well.' : b > 26 ? 'Not many of them, but busy.' : 'Only a handful is left, and they may not see another spring.');
    if (b) { out.push((l.length ? 'They live from ' + G.list(l) + ', as far as they can fly.' : 'There is hardly anything in flower around here, and they have to fly far.')); i = h.queen === undefined ? null : Math.floor(years()) - h.queen; if (i !== null) out.push(i < 1 ? 'Their queen is new this year.' : 'Their queen came ' + (i === 1 ? 'last year' : spelled(i) + ' years ago') + '.'); if (h.swarmed === Math.floor(years())) out.push('Half of them moved out this summer.'); }
    if (skep(h)) { if (b && h.honey >= 1) out.push('There is honey in it.'); i = G._.beekeeper(t); if (i) out.push(i.name + ' looks after it.'); } return out;
  }
  /* For the card of a beehive that somebody made, and for the card of a town. */
  G.hiveWords = function (b) { var t = G.town(b.town); return t && wild(t) ? hiveWords(b, t) : []; };
  G.natureOf = function (t) {
    var w = wild(t), l, now, live, s; if (!w || !w.trees) return null; now = 0; l = t.nodes; l.forEach(function (n) { if (TREE[n.k] && !n.young && !n.cut && near(t, n.x, n.y) < 20) now++; }); live = G.beeHomes(t).filter(function (h) { return h.bees > 0; }).length;
    s = w.trees < 12 ? 'There were never many trees around here.' : now > w.trees * 1.2 ? 'The wood has come closer over the years.' : now < w.trees * 0.6 ? 'The wood has moved back from here.' : 'The wood stands about where it always stood.'; return { trees: now, before: w.trees, hives: live, words: s + ' ' + (live ? 'Bees live in ' + spelled(live) + (live === 1 ? ' place' : ' places') + ' around it.' : 'There are no bees around it.') };
  };
  /* js/45-talk.js: something to say about it, or null. */
  G.natureTalk = function (p, q) {
    var t = G.hereTown(), w = wild(t), S = G.S, s, r = G.rnd(); if (!w) return null; s = w.swarm;
    if (p.stung && S.tick - p.stung < C.DAY * 3 && r < 0.8) return { topic: 'stung', w: 12, slots: {}, after: function () { if (q.need) q.need.joy = Math.min(100, q.need.joy + 5); } };
    if (s && S.tick >= s.at && r < 0.6) return { topic: 'swarm', w: 9, slots: {} };
    if (w.fell && S.tick - w.fell.t < C.DAY * 3 && near(t, w.fell.x, w.fell.y) < 30 && r < 0.5) return { topic: 'treefall', w: 7, slots: {} };
    if (r < 0.1 && G.date().season < 2) { s = w.told.quiet !== undefined && years() - w.told.quiet < 1.2; if (s) return { topic: 'nobees', w: 8, slots: {} }; if (w.quiet > 0.2) return { topic: 'bees', w: 5, slots: {} }; }
    if (r > 0.92 && G.date().season < 3) return { topic: 'sprout', w: 5, slots: {} };
    return null;
  };
  /* For tests: the numbers of a town. */
  G._.nature = { sheets: sheets, look: look, begin: begin, kinds: KIND, forage: forage, years: years, lifeOf: lifeOf, leave: leave, settle: settle, hum: hum, rates: rates, tell: tell, takes: takes, fence: fence };
})();
