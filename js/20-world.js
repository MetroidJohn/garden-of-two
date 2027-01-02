/* Garden of Two — the land: walking on it, what grows, who roams, where a village can stand, and how it is all made.

   The world is a globe. Going east long enough brings you home from the west; north and south end in ice. So nothing in here ever
   adds one to an x and hopes for the best: every tile knows its eight neighbors, and the last column's eastern neighbor is the first.

   What is saved is plain data: G.S.map, G.S.nodes and G.S.animals. Everything private in here (the walking grid, which
   pieces of land hang together, where each thing grows) only answers questions quickly. It is worked out again whenever
   a world is loaded or the land changes. Tiles are always given as whole numbers: {x: 10, y: 8} is the tile whose middle
   is (10.5, 8.5). */
G.T = { GRASS: 0, MEADOW: 1, WOODS: 2, SAND: 3, GRAVEL: 4, SHALLOW: 5, DEEP: 6, CLIFF: 7, HEDGE: 8, GARDEN: 9, ICE: 10, DRY: 11, JUNGLE: 12, SEA: 13 };

/* Every town lives on a land of its own, with its own walking grid. So everything below is made once per town, and G.path, G.tileAt and all the
   others always speak for the town whose turn it is. G.useLand(n) changes that; only G.enterTown (js/40-mind.js) calls it. */
(function (world) {
  'use strict';
  var lands = [], here = null;
  function land(n) { if (!lands[n]) { lands[n] = Object.create(G); world(lands[n]); } return lands[n]; }
  here = land(0);
  Object.keys(here).forEach(function (k) {
    var n = here[k].length; G[k] = n === 0 ? function () { return here[k](); } : n === 1 ? function (a) { return here[k](a); } : n === 2 ? function (a, b) { return here[k](a, b); } : n === 3 ? function (a, b, c) { return here[k](a, b, c); }
      : n === 4 ? function (a, b, c, d) { return here[k](a, b, c, d); } : function () { return here[k].apply(here, arguments); };
  });
  /* What is asked hundreds of times in every tick goes there without looking it up first. */
  var stand, sides, pace, tread, reveal, tile, wear, node, path, nearest, any, water, byNumber, animals, coast, steps, over;
  function point() { over = here.across; stand = here.canStand; sides = here.sides; pace = here.paceAt; tread = here.tread; reveal = here.reveal; tile = here.tileAt; wear = here.wearAt; node = here.nodeAt; path = here.path; nearest = here.nearestNode; any = here.anyNode; water = here.waterNear; byNumber = here.nodeById; animals = here.animalsTick; coast = here.coast; steps = here.stepsTo; G._.beasts = here.beastLegs(); }
  G.canStand = function (x, y) { return stand(x, y); }; G.sides = function (x, y) { return sides(x, y); }; G.paceAt = function (x, y) { return pace(x, y); }; G.tread = function (x, y) { return tread(x, y); };
  G.reveal = function (x, y, r) { return reveal(x, y, r); }; G.tileAt = function (x, y) { return tile(x, y); }; G.wearAt = function (x, y) { return wear(x, y); }; G.nodeAt = function (x, y) { return node(x, y); };
  G.path = function (x, y, goal, opt) { return path(x, y, goal, opt); }; G.nearestNode = function (item, x, y, opt) { return nearest(item, x, y, opt); }; G.anyNode = function (item, x, y) { return any(item, x, y); }; G.waterNear = function (x, y, opt) { return water(x, y, opt); };
  G.nodeById = function (id) { return byNumber(id); }; G.animalsTick = function () { return animals(); }; G.coast = function () { return coast(); }; G.stepsTo = function (x, y) { return steps(x, y); };
  G.across = function (x, y) { return over(x, y); };
  point(); G.useLand = function (n) { here = land(n); point(); };
})(function (G) {
  'use strict';
  var C = G.C, T = G.T;

  /* ================================================================ the walking grid
     Tiles are numbered row by row, as in the map's own arrays. One number more, N, stands for "off the map": always blocked. */
  var PACE = [1, 1, 0.9, 0.9, 0.95, 0.45, 0, 0, 0, 1, 0.6, 0.95, 0.8, 0];            // by ground kind; 0 cannot be walked on
  var DIRT = 90, STONE = 254, ROAD = 255;                                    // wear from which a trail shows, and what is laid
  var PLANT = 0.35;                                                          // people step around flowers if it costs next to nothing
  var FLAT = { field: 1.2, leaf_bed: 2, story_circle: 0.7, bridge: 0, water_channel: 0.4 };   // can be walked over, and how much people would rather not
  var POST = { lamp: 1, pole: 1 };                                           // thin: people step around them, but nobody is ever shut in by one

  var S = null, map = null;                                                  // the world these grids belong to
  var W = 0, H = 0, N = 0, next, colOf, rowOf;                               // map size; the eight neighbors, column and row of every tile
  var cost, foot, nodeAt, region;                                            // time to cross a tile, 0 is blocked; what is built on it; node number + 1; piece of land
  var dist, mark, from, heapF, heapI, gapX, gapY, heapN = 0, round = 0, reached = 0;
  var SIDE = [0, 0, 0, 0, 0, 1, 0, 1], DOWN = [0, 0, 0, 0, 2, 2, 3, 3];      // neighbors: east west south north, then the corners between: which two sides each lies between
  var fastest = 1, version = 0, stale = true, labeled = false, labels = 0, regions = [], byItem = {}, nodeCount = -1, buildCount = -1;          // labels: counts how often the pieces of land have got new numbers

  function allocate(w, h) {
    var x, y, k;
    W = w; H = h; N = w * h; round = 0;
    cost = new Float32Array(N + 1); foot = new Uint8Array(N + 1); nodeAt = new Int16Array(N + 1); region = new Int16Array(N + 1);
    dist = new Float32Array(N + 1); mark = new Int32Array(N + 1); from = new Int32Array(N + 1); gapX = new Float32Array(w); gapY = new Float32Array(h);
    heapF = new Float32Array(N * 8); heapI = new Int32Array(N * 8);
    next = new Int32Array((N + 1) * 8).fill(N); colOf = new Int16Array(N + 1); rowOf = new Int16Array(N + 1);
    for (y = 0, k = 0; y < h; y++) for (x = 0; x < w; x++, k++) {
      colOf[k] = x; rowOf[k] = y;
      next.set([at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1), at(x + 1, y + 1), at(x - 1, y + 1), at(x + 1, y - 1), at(x - 1, y - 1)], k * 8);
    }
  }
  function wrap(x) { return C.ROUND ? (x < 0 ? x + W : x >= W ? x - W : x) : x < 0 ? 0 : x >= W ? W - 1 : x; }
  function at(x, y) { x = Math.floor(x); y = Math.floor(y); return y < 0 || y >= H || !C.ROUND && (x < 0 || x >= W) ? N : y * W + (x < 0 ? x + W : x >= W ? x - W : x); }
  function spot(k) { return { x: colOf[k], y: rowOf[k] }; }
  function wet(t) { return t === T.SHALLOW || t === T.DEEP; }
  function wetAt(k) { return k < N && wet(map.t[k]); }

  function paceOf(t, wear) {
    if (PACE[t] === 0 || t === T.SHALLOW) return PACE[t];
    return wear === ROAD ? 1.6 : wear === STONE ? 1.45 : wear >= DIRT ? 1.25 : PACE[t];
  }
  function crossing(k) { var p = paceOf(map.t[k], map.wear[k]); return p ? 1 / p : 0; }                    // time to cross open ground

  /* Call after anything on the land changes. The work waits until somebody asks. */
  G.refreshGrid = function () { stale = true; };
  G.on('loaded', G.refreshGrid); G.on('patched', G.refreshGrid);           // patched: other copies of the world have told what they have done, js/50-together.js
  function ready() {
    if (stale || S !== G.S || map !== G.S.map || S.nodes.length !== nodeCount || S.builds.length !== buildCount && !elsewhere()) rebuild();
  }
  /* Something has been built or taken down, but nothing of it on this land: then all of it is still right. Only how long a walk takes may be a step or two off where a path has been trodden since (trod), and that is made good
     in the morning, or as soon as anything else changes here. */
  var fresh = false, trod = false, ours = [];
  function elsewhere() {
    var l, i; if (!fresh) return false; l = mine(); if (l.length !== ours.length) return false; for (i = 0; i < l.length; i++) if (l[i] !== ours[i]) return false;
    buildCount = S.builds.length; shore = undefined; return true;
  }
  /* The buildings and the people of this land. */
  function mine() { var t = G.hereTown && G.hereTown(); return t ? S.builds.filter(function (b) { return b.town === undefined || b.town === t.id; }) : S.builds; }
  function people() { return G.folk && G.hereTown && G.hereTown() ? G.folk() : S.people; }

  function rebuild() {
    var k, n;
    S = G.S; map = S.map; stale = trod = false; labeled = false; version++;
    if (map.w !== W || map.h !== H) allocate(map.w, map.h);
    foot.fill(0); nodeAt.fill(0); fastest = 1;
    for (k = 0; k < N; k++) { cost[k] = crossing(k); if (cost[k] && cost[k] < fastest) fastest = cost[k]; }
    ours = mine().slice(); fresh = true; ours.forEach(stand);
    if (G.tunnelGrid) G.tunnelGrid(function (x, y) { k = at(x, y); if (k < N) { cost[k] = 0.95; foot[k] = 4; } });          // ways inside the mountain: js/25-passes.js
    clearBuiltOver();
    for (byItem = {}, n = 0; n < S.nodes.length; n++) grow(S.nodes[n], n + 1);
    nodeCount = S.nodes.length; buildCount = S.builds.length;
  }
  function stand(b) {                                                        // put one building on the grid
    var id = b.k === 'site' ? b.what : b.k, flat = flatness(id), x, y, k;
    for (y = 0; y < (b.h || 1); y++) for (x = 0; x < (b.w || 1); x++) {
      k = at(b.x + x, b.y + y);
      if (k === N) continue;
      if (POST[id] || (G.PART && G.PART[id] && G.PART[id].thin)) { foot[k] = 3; if (cost[k]) cost[k] += 3; continue; }
      foot[k] = flat === undefined ? 1 : 2;
      if (id === 'bridge') { if (b.k === 'bridge') cost[k] = 0.8; } else if (flat === undefined) cost[k] = 0; else if (cost[k]) cost[k] += flat;
    }
  }
  function flatness(id) { return FLAT[id] !== undefined ? FLAT[id] : G.PART && G.PART[id] ? G.PART[id].flat : undefined; }          // the pieces of great works (js/49-works.js) say it themselves
  function clearBuiltOver() {                                                // whatever grew under a new building is gone
    var a = S.nodes, i, n = 0;
    for (i = 0; i < a.length; i++) if (!foot[at(a[i].x, a[i].y)]) a[n++] = a[i]; else showsNew(a[i].x, a[i].y);
    a.length = n;
  }
  function grow(n, number) {
    var def = G.NODE[n.k], k = at(n.x, n.y), item;
    if (!def || k === N) return;
    nodeAt[k] = number;
    if (def.solid) { cost[k] = 0; if (n.k === 'oldtree') { nodeAt[k + 1] = number; cost[k + 1] = 0; } }
    else if (cost[k]) cost[k] += PLANT;
    for (item in def.gives) (byItem[item] || (byItem[item] = [])).push(n);
  }

  /* Pieces of land that hang together. Stepping diagonally needs both sides free, so four directions are enough here. */
  function label() {
    if (labeled) return;
    var k, j, d, n, m, id = 0, stack = from;                                 // `from` is only needed inside a search, so it can hold the stack
    region.fill(0); regions = [0]; labeled = true; labels++;
    for (k = 0; k < N; k++) {
      if (cost[k] === 0 || region[k]) continue;
      region[k] = ++id; regions[id] = 0; n = 0; stack[n++] = k;
      while (n) {
        j = stack[--n]; regions[id]++;
        for (d = j * 8, m = d + 4; d < m; d++) if (cost[next[d]] > 0 && !region[next[d]]) { region[next[d]] = id; stack[n++] = next[d]; }
      }
    }
  }
  /* The tile somebody is on, or the nearest free one if a wall has gone up around them. -1 if there is none. */
  function footing(x, y) {
    var k = at(x, G.clamp(y, 0, H - 0.01)), home, r, dx, dy, j, d, best = -1, bd = 1e9;
    if (cost[k] > 0) return k;
    home = homeland();
    for (r = 1; r < 9 && best < 0; r++) for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) {
      j = at(colOf[k] + dx, rowOf[k] + dy); d = dx * dx + dy * dy + (region[j] === home ? 0 : 1000);
      if (cost[j] > 0 && d < bd) { bd = d; best = j; }
    }
    return best;
  }
  function homeland() {                                                      // the piece of land the village stands on
    label();
    var c = map.camp, r, dx, dy, k;
    for (r = 0; r < 7; r++) for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) {
      k = at(c.x + dx, c.y + dy);
      if (cost[k] > 0 && regions[region[k]] > 60) return region[k];
    }
    return 1;
  }

  G.canStand = function (x, y) { ready(); return cost[at(x, y)] > 0; };
  /* What is around a tile, in one number: 1 east, 2 west, 4 south, 8 north can be stood on; 16 it is a trail; 32 a cliff stands beside it. js/47-ways.js asks this for every step of a way. */
  G.sides = function (x, y) {
    ready(); var k = at(x, y), b = k * 8, e, w, s, n; if (k === N) return 0; e = next[b]; w = next[b + 1]; s = next[b + 2]; n = next[b + 3];
    return (cost[e] > 0 ? 1 : 0) | (cost[w] > 0 ? 2 : 0) | (cost[s] > 0 ? 4 : 0) | (cost[n] > 0 ? 8 : 0) | (map.wear[k] >= DIRT ? 16 : 0) | (map.t[n] === T.CLIFF || map.t[e] === T.CLIFF || map.t[w] === T.CLIFF ? 32 : 0);
  };
  G.paceAt = function (x, y) {
    ready();
    var k = at(x, y);
    if (k === N) return 1;
    return foot[k] === 2 && wetAt(k) ? 1.25 : paceOf(map.t[k], map.wear[k]) || 1;                          // 1.25 on the planks of the bridge
  };

  /* ================================================================ finding the way
     A* with a binary heap. Marks from earlier searches are told apart by their number, so nothing is ever wiped. */
  function push(i, f) {
    var k = heapN++, p;
    while (k > 0) { p = (k - 1) >> 1; if (heapF[p] <= f) break; heapF[k] = heapF[p]; heapI[k] = heapI[p]; k = p; }
    heapF[k] = f; heapI[k] = i;
  }
  function pop() {
    var top = heapI[0], f = heapF[--heapN], i = heapI[heapN], k = 0, c = 1;
    while (c < heapN) {
      if (c + 1 < heapN && heapF[c + 1] < heapF[c]) c++;
      if (heapF[c] >= f) break;
      heapF[k] = heapF[c]; heapI[k] = heapI[c]; k = c; c = 2 * k + 1;
    }
    heapF[k] = f; heapI[k] = i;
    return top;
  }
  var CORNER = 1.1;                 // people would rather stand beside a thing than at its corner, if that is one step away

  /* How far every column and row is from a rectangle grown by `near`, the short way round. */
  function aim(x, y, w, h, near) {
    var i, d, mx = x + (w - 1) / 2, my = y + (h - 1) / 2, rx = (w - 1) / 2 + near, ry = (h - 1) / 2 + near;
    for (i = 0; i < W; i++) { d = Math.abs(i - mx); if (C.ROUND && d > W / 2) d = W - d; gapX[i] = d > rx ? d - rx : 0; }
    for (i = 0; i < H; i++) { d = Math.abs(i - my); gapY[i] = d > ry ? d - ry : 0; }
  }
  /* How one person sees the land today: a sheet of soft patches, 64 x 64 tiles and without a seam (js/47-ways.js). Open ground is a little dearer here and cheaper there, trails hardly at all; bridges, fields, gates and fords stay what they are. */
  var sway = null, swayX = 0, swayY = 0;
  function felt(k, c) { if (foot[k] || c > 2.1) return c; var s = sway[((rowOf[k] + swayY) & 63) * 64 + ((colOf[k] + swayX) & 63)]; return c > 0.85 ? c * s : c * (0.85 + 0.15 * s); }
  /* From a tile to a rectangle, or to within `near` of it. Gives the tile where the way ends (the way itself is in `from`,
     its length in `reached`), or -1. Stops once the way would be longer than `limit`. */
  function seek(start, x, y, w, h, near, limit, cap) {
    var i, j, d, b, c, g, half, dx, dy, spent = 0, done, lead = Math.max(fastest, sway === null ? 0.72 : 0.8), x0 = wrap(x - near), x1 = wrap(x + w - 1 + near), y0 = y - near, y1 = y + h - 1 + near;
    aim(x, y, w, h, near);
    round += 2; done = round + 1; heapN = 0;
    dist[start] = 0; mark[start] = round; from[start] = -1; push(start, 0);
    while (heapN) {
      i = pop();
      if (i > N) { i -= N + 1; reached = dist[i]; return i; }                // a corner of the goal, since no side of it was closer
      if (mark[i] === done) continue;
      mark[i] = done; g = dist[i];
      if (gapX[colOf[i]] === 0 && gapY[rowOf[i]] === 0) {
        if (near !== 1 || !((colOf[i] === x0 || colOf[i] === x1) && (rowOf[i] === y0 || rowOf[i] === y1))) { reached = g; return i; }
        push(i + N + 1, g + CORNER);
      }
      if (++spent > cap) return -1;
      half = (sway === null ? cost[i] : felt(i, cost[i])) * 0.5; b = i * 8;
      for (d = 0; d < 8; d++) {
        j = next[b + d]; c = cost[j];
        if (c === 0 || mark[j] === done || (d > 3 && (cost[next[b + SIDE[d]]] === 0 || cost[next[b + DOWN[d]]] === 0))) continue;      // never cut a corner
        if (sway !== null) c = felt(j, c);
        c = g + (half + c * 0.5) * (d > 3 ? 1.41421356 : 1);
        if (mark[j] === round && c >= dist[j]) continue;
        mark[j] = round; dist[j] = c; from[j] = i;
        dx = gapX[colOf[j]]; dy = gapY[rowOf[j]];
        c += (dx > dy ? dx + 0.41421356 * dy : dy + 0.41421356 * dx) * lead * 1.001;
        if (c <= limit) push(j, c);
      }
    }
    return -1;
  }
  /* Is any tile of this rectangle, or within `near` of it, on this piece of land? */
  function touches(x, y, w, h, near, home) {
    for (var j = y - near; j < y + h + near; j++) for (var i = x - near; i < x + w + near; i++) if (region[at(i, j)] === home) return true;
    return false;
  }

  G.path = function (x0, y0, goal, opt) {
    ready(); label();
    var x = Math.floor(goal.x), y = Math.floor(goal.y), w = goal.w || 1, h = goal.h || 1, near = goal.near || 0, start = footing(x0, y0), end, out, n, i, stuck;
    if (start < 0 || !touches(x, y, w, h, near, region[start])) return null;
    stuck = start !== at(x0, G.clamp(y0, 0, H - 0.01));                       // walled in: the first step is out
    if (!stuck && within(start, x, y, w, h, near)) return [];
    if (opt && opt.as) { sway = opt.as.sheet; swayX = opt.as.x; swayY = opt.as.y; }
    end = seek(start, x, y, w, h, near, 1e9, (opt && opt.max) || N); sway = null;
    if (end < 0) return null;
    for (n = stuck ? 1 : 0, i = end; i !== start; i = from[i]) n++;
    out = new Array(n * 2);
    for (i = end; n > 0; i = from[i]) { n--; out[n * 2] = colOf[i]; out[n * 2 + 1] = rowOf[i]; }
    return out;
  };
  /* What js/42-boats.js asks about this land and its water: G.water().path(...) and so on. One name for all of it, because the engine keeps only so many names of G at hand. */
  var boating = {}; G.water = function () { return boating; };
  /* How long somebody walks on a way that G.path has given, from (x, y): 1 for every tile of open grass. */
  boating.cost = function (x, y, r) {
    ready(); var a = at(x, y), n = 0, i, b; for (i = 0; i < r.length; i += 2) { b = at(r[i], r[i + 1]); n += (cost[a] + cost[b]) * (colOf[a] !== colOf[b] && rowOf[a] !== rowOf[b] ? 0.70710678 : 0.5); a = b; } return n;
  };

  /* ================================================================ by boat
     Water that hangs together has a number, like the pieces of land, and for each of them is known on which pieces of land one can step out of a boat. Boats lie in the water themselves and are in nobody's way; a harbor, a fish trap
     or a bridge is. All of it is only worked out for whoever asks, and that is js/42-boats.js, in a town that has a boat. */
  var lakeAt = null, lakeFor = -1, lakeSum = 0, lakeOf = null, edges = [], banks = [], homeFor = -1, homeIs = 0, HULLS = { canoe: 1, sailboat: 1, ship: 1 }, rowD = null, rowM = null, rowF = null, rowRound = 0;
  function sound() {
    label(); if (lakeFor === labels && lakeAt && lakeAt.length === N + 1) return; lakeFor = labels;
    var k, j, d, m, n, i, id = 0, sum = 7, stack = from, hull = null; ours.forEach(function (b) { if (HULLS[b.k === 'site' ? b.what : b.k]) { hull = hull || new Set(); for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) hull.add(at(b.x + x, b.y + y)); } });
    for (k = 0; k < N; k++) if ((m = map.t[k]) === T.SHALLOW || m === T.DEEP) { if (!foot[k] || (hull !== null && hull.has(k))) sum = (sum * 31 + k) | 0; }
    if (sum !== lakeSum || lakeOf !== map || !lakeAt || lakeAt.length !== N + 1) {                                    // the water itself is not the same as the last time
      if (!lakeAt || lakeAt.length !== N + 1) lakeAt = new Int16Array(N + 1); lakeAt.fill(0); edges = [null]; lakeSum = sum; lakeOf = map; var floats = function (k) { return wetAt(k) && (!foot[k] || (hull !== null && hull.has(k))); };
      for (k = 0; k < N; k++) {
        if (lakeAt[k] || !floats(k)) continue; lakeAt[k] = ++id; edges[id] = new Set(); n = 0; stack[n++] = k;
        while (n) { j = stack[--n]; for (d = j * 8, m = d + 4; d < m; d++) { i = next[d]; if (i === N) continue; if (map.t[i] !== T.DEEP) edges[id].add(i); if (!lakeAt[i] && floats(i)) { lakeAt[i] = id; stack[n++] = i; } } }
      }
    }
    banks = edges.map(function (l) { var s; if (!l) return null; s = new Set(); l.forEach(function (k) { if (cost[k] > 0 && region[k]) s.add(region[k]); }); return s; });
  }
  boating.count = function () { ready(); label(); return labels; };             // another number as soon as anything has changed about where one can walk
  function homeNow() { label(); if (homeFor !== labels) { homeIs = homeland(); homeFor = labels; } return homeIs; }
  /* The piece of land somebody is on, if one can only get there from the village by boat: its number, and 0 for everybody else. */
  G.across = function (x, y) {
    ready(); var home = homeNow(), k = footing(x, y), r = k < 0 ? 0 : region[k], i; if (!r || r === home) return 0; sound();
    for (i = 1; i < banks.length; i++) if (banks[i].has(r) && banks[i].has(home)) return r; return 0;
  };
  /* How much land there is that one can only get to by boat, in tiles. (x, y): only what a boat that lies there can get to. */
  boating.landAcross = function (x, y) {
    ready(); var home = homeNow(), done = new Set([home]), n = 0, only, i; sound(); only = x === undefined ? 0 : lakeAt[at(x, y)]; if (only === 0 && x !== undefined) return 0;
    for (i = 1; i < banks.length; i++) if ((!only || i === only) && banks[i].has(home)) banks[i].forEach(function (r) { if (!done.has(r)) { done.add(r); if (regions[r] >= ISLE) n += regions[r]; } }); return n;
  };
  /* And how much there is that lies close by as the crow flies and takes half a day on foot, because there is water in between. */
  boating.landAround = function () {
    ready(); var walk = walkFromCamp(), s = footing(map.camp.x, map.camp.y), n = 0, k, d; if (s < 0) return 0; for (k = 0; k < N; k++) if (walk[k] > 45 && walk[k] < 1e8 && (d = line(s, colOf[k], rowOf[k])) < 44 && walk[k] > 1.8 * d + 18) n++; return n;
  };
  var ISLE = 40;                                                             // a sandbank is not worth getting wet for
  /* Can one step out of a boat that lies at (bx, by) onto this piece of land? Without a number: onto the one the village stands on. */
  boating.meets = function (bx, by, land) { ready(); sound(); var b = banks[lakeAt[at(bx, by)]]; return !!b && b.has(land || homeNow()); };
  /* Does somebody at (x, y) only have to walk to step into a boat that fills this rectangle of water? */
  boating.beside = function (x, y, bx, by, w, h) { ready(); label(); var k = footing(x, y); return k >= 0 && touches(bx, by, w, h, 1, region[k]); };
  /* The water nearest to (x, y) that one can put a boat into, seen from where one stands, and from which one gets to the village as well: {x, y: where to stand, wx, wy: the water}, or null. */
  boating.launch = function (x, y) {
    ready(); sound(); var s = footing(x, y), home = homeNow(), r = s < 0 ? 0 : region[s], k, d, j, best = -1, wet = -1, bd = 1e9, g; if (!r) return null;
    for (k = 0; k < N; k++) if (region[k] === r && !wetAt(k)) for (d = 0; d < 4; d++) { j = next[k * 8 + d]; if (lakeAt[j] && banks[lakeAt[j]].has(home) && !foot[j] && (g = line(s, colOf[k], rowOf[k])) < bd) { bd = g; best = k; wet = j; } }
    return best < 0 ? null : { x: colOf[best], y: rowOf[best], wx: colOf[wet], wy: rowOf[wet] };
  };
  /* The fastest way from a boat at (bx, by) to a rectangle, or to within `near` of it: over the water, out of the boat wherever that makes the whole way shortest, and on by foot. o.v: how many tiles the boat makes while somebody
     walks one on grass, o.out: how long it takes to get out, o.limit: longer than that is of no use. Gives {way: the tiles of water, land: where they step out, cost: all of it, foot: how much of that is walking}, or null. */
  boating.path = function (bx, by, goal, o) {
    ready(); sound();                                                        // lead: a little greedy, which costs hardly ever a step and saves a third of the time
    var L = N + 1, x = Math.floor(goal.x), y = Math.floor(goal.y), w = goal.w || 1, h = goal.h || 1, near = goal.near || 0, s = at(bx, by), slow = 1 / o.v, out = o.out || 0, limit = o.limit || 1e9, lead = Math.min(fastest, slow) * 1.15, there = false, x0 = wrap(x - near), x1 = wrap(x + w - 1 + near), y0 = y - near, y1 = y + h - 1 + near, done, i = -1, j, k, b, d, c, g, way, land;
    if (s === N || !lakeAt[s]) return null; banks[lakeAt[s]].forEach(function (r) { if (!there && touches(x, y, w, h, near, r)) there = true; }); if (!there) return null;
    if (!rowD || rowD.length !== 2 * L) { rowD = new Float32Array(2 * L); rowM = new Int32Array(2 * L); rowF = new Int32Array(2 * L); rowRound = 0; }
    aim(x, y, w, h, near); rowRound += 2; done = rowRound + 1; heapN = 0;
    function to(j, c, i) { var dx, dy, f, q = j < L ? j : j - L; if (rowM[j] === done || (rowM[j] === rowRound && c >= rowD[j])) return; dx = gapX[colOf[q]]; dy = gapY[rowOf[q]]; f = c + (dx > dy ? dx + 0.41421356 * dy : dy + 0.41421356 * dx) * lead; if (f > limit) return; rowM[j] = rowRound; rowD[j] = c; rowF[j] = i; push(j, f); }
    to(s + L, 0, -1);                                                        // a tile twice: j is somebody on foot, j + L somebody in the boat
    while (heapN) {
      i = pop(); if (i >= 2 * L) { i -= 2 * L; break; } if (rowM[i] === done) continue; rowM[i] = done; g = rowD[i];
      if (i < L) {
        if (gapX[colOf[i]] === 0 && gapY[rowOf[i]] === 0) { if (near !== 1 || !((colOf[i] === x0 || colOf[i] === x1) && (rowOf[i] === y0 || rowOf[i] === y1))) break; push(i + 2 * L, g + CORNER); }
        for (b = i * 8, d = 0; d < 8; d++) { j = next[b + d]; if (cost[j] > 0 && (d < 4 || (cost[next[b + SIDE[d]]] > 0 && cost[next[b + DOWN[d]]] > 0))) to(j, g + (cost[i] + cost[j]) * (d > 3 ? 0.70710678 : 0.5), i); }
      } else for (k = i - L, b = k * 8, d = 0; d < 8; d++) {
        j = next[b + d]; if (lakeAt[j] && (d < 4 || (lakeAt[next[b + SIDE[d]]] && lakeAt[next[b + DOWN[d]]]))) to(j + L, g + slow * (d > 3 ? 1.41421356 : 1) * (map.t[j] === T.SHALLOW ? 1.2 : 1), i);
        if (d < 4 && cost[j] > 0) to(j, g + out + cost[j] + (wetAt(j) ? 1 : 0), i);          // rather onto dry ground
      }
      i = -1;
    }
    if (i < 0 || i >= L) return null; c = rowD[i]; for (land = i; rowF[land] < L; land = rowF[land]); way = []; for (j = rowF[land]; j >= 0; j = rowF[j]) way.unshift(colOf[j - L], rowOf[j - L]);
    return { way: way, land: [colOf[land], rowOf[land]], cost: c, foot: c - rowD[land] };
  };
  /* Something to be had on the other side, for somebody with a boat at (bx, by): {node, d: how far from the boat as the crow flies}, or null. */
  boating.node = function (item, bx, by, skip, any) {                        // any: is there any at all?
    ready(); var list = byItem[item], b, home, s, best = null, bd = 1e9, i, q, d, r; if (!list) return null; sound(); b = banks[lakeAt[at(bx, by)]]; if (!b || b.size < 2) return null; home = homeNow(); s = at(bx, by);
    for (i = 0; i < list.length; i++) { q = list[i]; if (!(q.have[item] >= 1) || !map.seen[q.y * W + q.x]) continue; if (any) { if (shoreOf(q.x, q.y, b, home)) return true; continue; } if (skipped(skip, q.id) || (d = line(s, q.x, q.y)) >= bd) continue; r = shoreOf(q.x, q.y, b, home); if (r) { bd = d; best = q; } }
    return best && { node: best, d: bd };
  };
  function shoreOf(x, y, b, home) { var i, j, r, got = 0; for (j = y - 1; j <= y + 1; j++) for (i = x - 1; i <= x + 1; i++) { r = region[at(i, j)]; if (r === home) return 0; if (r && regions[r] >= ISLE && b.has(r)) got = r; } return got; }
  /* Where the other side has not been looked at yet: the edge of what is known there, near the boat first. */
  boating.edge = function (bx, by, any) {                                    // any: is there something left at all?
    ready(); sound(); var b = banks[lakeAt[at(bx, by)]], home = homeNow(), s = at(bx, by), best = -1, bs = 1e9, k, n, d; if (!b || b.size < 2) return null;
    for (k = 0; k < N; k++) { if (region[k] === home || !region[k] || !map.seen[k] || regions[region[k]] < ISLE || !b.has(region[k]) || !(n = unseenBeside(k))) continue; if (any) return true; d = line(s, colOf[k], rowOf[k]) - n * 0.4 + (map.t[k] === T.SHALLOW ? 8 : 0) + G.hash(colOf[k], rowOf[k], S.tick) * 4; if (d < bs) { bs = d; best = k; } }
    return best < 0 ? null : spot(best);
  };
  function within(k, x, y, w, h, near) {
    return Math.abs(G.dx(x + (w - 1) / 2, colOf[k])) <= (w - 1) / 2 + near && Math.abs(rowOf[k] - y - (h - 1) / 2) <= (h - 1) / 2 + near;
  }

  /* How long the walk is from the nearest of some tiles to every tile there is. `who` remembers which one it was. */
  function walkAll(starts, out, who) {
    var i, j, d, b, c, half, done;
    out.fill(1e9); heapN = 0; round += 2; done = round + 1;
    for (i = 0; i < starts.length; i++) if (cost[starts[i]] > 0) { out[starts[i]] = 0; if (who) who[starts[i]] = starts[i]; push(starts[i], 0); }
    while (heapN) {
      i = pop();
      if (mark[i] === done) continue;
      mark[i] = done; half = cost[i] * 0.5; b = i * 8;
      for (d = 0; d < 8; d++) {
        j = next[b + d]; c = cost[j];
        if (c === 0 || mark[j] === done || (d > 3 && (cost[next[b + SIDE[d]]] === 0 || cost[next[b + DOWN[d]]] === 0))) continue;
        c = out[i] + (half + c * 0.5) * (d > 3 ? 1.41421356 : 1);
        if (c >= out[j]) continue;
        out[j] = c; if (who) who[j] = who[i];
        push(j, c);
      }
    }
    return out;
  }
  var campWalk = null, campWalkFor = -1;
  function walkFromCamp() {                                                  // worked out once after each change to the land
    if (campWalkFor !== version || !campWalk || campWalk.length !== N + 1) { campWalk = walkAll([footing(map.camp.x, map.camp.y)], campWalk && campWalk.length === N + 1 ? campWalk : new Float32Array(N + 1), null); campWalkFor = version; }
    return campWalk;
  }

  G.stepsTo = function (x, y) { ready(); return walkFromCamp()[at(x, y)]; };  // from the fire, on foot

  /* ================================================================ finding things */
  function skipped(skip, id) { return !!skip && !!(skip.has ? skip.has(id) : Array.isArray(skip) ? skip.indexOf(id) >= 0 : skip[id]); }
  function line(k, x, y) { var dx = Math.abs(colOf[k] - x), dy = Math.abs(rowOf[k] - y); if (dx > W / 2) dx = W - dx; return dx > dy ? dx + 0.4142 * dy : dy + 0.4142 * dx; }     // steps as the crow flies

  /* The nearest by walking, not by crow's flight: a bush across the river is not near. The closest in a straight line is tried
     first and is nearly always right. If its way turns out long, look outward step by step until something is in reach. */
  var picks = [], wanted = null, wantedPick = null, wantRound = 0;
  G.nearestNode = function (item, x, y, opt) {
    ready(); label();
    var list = byItem[item], start = list ? footing(x, y) : -1, skip = opt && opt.skip, home, i, n, q, d, best = null, bd = 1e9;
    if (start < 0) return null;
    home = region[start]; picks.length = 0;
    for (i = 0, n = list.length; i < n; i++) {
      q = list[i];
      if (!(q.have[item] >= 1) || !map.seen[q.y * W + q.x] || skipped(skip, q.id)) continue;
      picks.push(q); d = line(start, q.x, q.y);
      if (d < bd && touches(q.x, q.y, 1, 1, 1, home)) { bd = d; best = q; }
    }
    if (!best) return null;
    if (seek(start, best.x, best.y, 1, 1, 1, bd * 1.25 + 2.5, N) >= 0) return best;
    return lookOutward(start) || best;
  };
  /* Is there any at all, seen and on this side of the water? The same question without asking which is the nearest, and that is what takes the time. */
  G.anyNode = function (item, x, y) {
    ready(); label(); var list = byItem[item], start = list ? footing(x, y) : -1, home, i, q; if (start < 0) return false;
    for (home = region[start], i = 0; i < list.length; i++) { q = list[i]; if (q.have[item] >= 1 && map.seen[q.y * W + q.x] && line(start, q.x, q.y) < 1e9 && touches(q.x, q.y, 1, 1, 1, home)) return true; }
    return false;
  };
  function lookOutward(start) {
    var i, j, d, b, c, half, done, g;
    if (!wanted || wanted.length !== N + 1) { wanted = new Int32Array(N + 1); wantedPick = new Int32Array(N + 1); }
    wantRound++;
    for (i = 0; i < picks.length; i++) { j = at(picks[i].x, picks[i].y); wanted[j] = wantRound; wantedPick[j] = i; }          // two things may share a tile, so remember which one was meant
    round += 2; done = round + 1; heapN = 0; dist[start] = 0; mark[start] = round; push(start, 0);
    while (heapN) {
      i = pop(); b = i * 8;
      if (mark[i] === done) continue;
      mark[i] = done;
      if (wanted[i] === wantRound) return picks[wantedPick[i]];
      for (d = 0; d < 8; d++) if (wanted[next[b + d]] === wantRound) return picks[wantedPick[next[b + d]]];
      for (d = 0, half = cost[i] * 0.5; d < 8; d++) {
        j = next[b + d]; c = cost[j];
        if (c === 0 || mark[j] === done || (d > 3 && (cost[next[b + SIDE[d]]] === 0 || cost[next[b + DOWN[d]]] === 0))) continue;
        g = dist[i] + (half + c * 0.5) * (d > 3 ? 1.41421356 : 1);
        if (mark[j] === round && g >= dist[j]) continue;
        mark[j] = round; dist[j] = g; push(j, g);
      }
    }
    return null;
  }

  /* Where to drink: dry ground beside water, or beside a well. The walk from everywhere to the nearest such tile is worked out
     once after each change to the land, so asking is only a lookup. `opt.wade` asks for a tile in the water, to splash in. */
  var drinkFor = -1, drinkWalk = null, drinkAt = null, shores = [];
  function drinks() {
    if (drinkFor === version && drinkWalk && drinkWalk.length === N + 1) return;
    if (!drinkWalk || drinkWalk.length !== N + 1) { drinkWalk = new Float32Array(N + 1); drinkAt = new Int32Array(N + 1); }
    shores.length = 0; drinkFor = version;
    for (var k = 0, d; k < N; k++) if (cost[k] > 0 && !wetAt(k) && !foot[k]) for (d = 0; d < 4; d++) if (wetAt(next[k * 8 + d])) { shores.push(k); break; }
    mine().forEach(function (b) { if (b.k === 'well' || (G.PART && G.PART[b.k] && G.PART[b.k].water)) for (var y = -1; y <= b.h; y++) for (var x = -1; x <= b.w; x++) if (cost[at(b.x + x, b.y + y)] > 0) shores.push(at(b.x + x, b.y + y)); });
    walkAll(shores, drinkWalk, drinkAt);
  }
  G.waterNear = function (x, y, opt) {
    ready(); drinks(); label();
    var k = footing(x, y), j, d, i, bd = 1e9, out, first = -1;
    if (k < 0) return null;
    if (wetAt(k)) j = k; else if (drinkWalk[k] < 1e9) j = drinkAt[k]; else return null;
    if (!map.seen[j]) {                                                      // nobody knows of that water yet: the nearest they have seen, unless that is so far away that whoever is thirsty rather looks around
      out = region[k]; for (i = 0; i < shores.length; i++) { if (map.seen[shores[i]] === 0 || region[shores[i]] !== out) continue; d = line(k, colOf[shores[i]], rowOf[shores[i]]); if (d < bd) { bd = d; first = shores[i]; } }
      if (first >= 0 && bd < drinkWalk[k] * 1.25 + 20) j = first;
    }
    if (opt && opt.wade) for (d = 0; d < 4; d++) if (wetAt(next[j * 8 + d]) && cost[next[j * 8 + d]] > 0) { j = next[j * 8 + d]; break; }
    out = spot(j); out.dir = 0;
    for (d = 0; d < 4; d++) if (wetAt(next[j * 8 + d]) || foot[next[j * 8 + d]] === 1) { out.dir = [3, 2, 0, 1][d]; break; }                   // which way to face
    return out;
  };

  /* ================================================================ getting to know the land */
  var looked = null, lookedOf = null;                                        // from here, everything within this many tiles has been seen
  G.reveal = function (x, y, r) {
    ready();
    if (lookedOf !== map) { looked = new Uint8Array(N + 1); lookedOf = map; }
    var k = at(x, G.clamp(y, 0, H - 0.01)), cx = colOf[k], cy = rowOf[k], far = r + 5, near2 = (r + 0.5) * (r + 0.5), far2 = (far + 0.5) * (far + 0.5), n = 0, dx, dy, d, j, t;
    if (looked[k] >= r) return 0;
    looked[k] = r;
    for (dy = Math.max(-cy, -far); dy <= far && cy + dy < H; dy++) for (dx = -far; dx <= far; dx++) {
      d = dx * dx + dy * dy; if (d > far2) continue; j = at(cx + dx, cy + dy); if (j === N || map.seen[j]) continue; t = map.t[j];
      if (d > near2 && t !== T.CLIFF && t !== T.DEEP) continue;                                      // mountains and open water show from further off
      map.seen[j] = 1; n++; showsNew(colOf[j], cy + dy);
      G.emit('ground', { x: colOf[j], y: cy + dy });
    }
    if (G.P && (cx < r + 3 || cy < r + 3 || cx > W - r - 4 || cy > H - r - 4)) G.P.discover((map.cx || 0) * W + cx, (map.cy || 0) * H + cy, r + 3);           // and a little of the lands next door
    return n;
  };
  /* Where to go and look next: the edge of what is known, near the explorer and near home first, dry feet preferred. */
  G.frontier = function (x, y) {
    ready(); label();
    var here = footing(x, y), home, c = map.camp, best = -1, bs = 1e9, k, n, s;
    if (here < 0) return null;
    home = region[here];
    for (k = 0; k < N; k++) {
      if (region[k] !== home || !map.seen[k] || !(n = unseenBeside(k))) continue;
      s = line(k, colOf[here], rowOf[here]) + line(k, c.x, c.y) * 0.8 - n * 0.4 + (map.t[k] === T.SHALLOW ? 8 : map.t[k] === T.ICE ? 12 : 0) + G.hash(colOf[k], rowOf[k], S.tick) * 4;
      if (s < bs) { bs = s; best = k; }
    }
    return best < 0 ? null : spot(best);
  };
  function unseenBeside(k) { for (var d = k * 8, m = d + 8, n = 0; d < m; d++) if (next[d] < N && !map.seen[next[d]]) n++; return n; }

  /* Travelers come out of the distance: dry land a long walk away, on any side of the village. */
  G.entrySpot = function () {
    ready();
    var walk = walkFromCamp(), list = [], far, k;
    for (far = 48; !list.length && far > 6; far -= 8) for (k = 0; k < N; k++) if (walk[k] > far && walk[k] < far + 22 && !wetAt(k) && map.t[k] !== T.ICE && !foot[k] && !nodeAt[k]) list.push(k);
    return list.length ? spot(G.pick(list)) : { x: map.camp.x, y: map.camp.y + 6 };
  };

  /* Where people leave this land when they set out in a direction, {x, y}: about as far as one can walk that way. */
  G.exitTo = function (dx, dy) {
    ready();
    var walk = walkFromCamp(), c = map.camp, len = Math.sqrt(dx * dx + dy * dy) || 1, k, s, best = -1, top = 5;
    for (k = 0; k < N; k++) {
      if (walk[k] > 150 || (foot[k] && foot[k] !== 4) || wetAt(k) || !(cost[k] > 0)) continue;
      s = ((colOf[k] - c.x) * dx + (rowOf[k] - c.y) * dy) / len - walk[k] * 0.12; if (s > top) { top = s; best = k; }
    }
    return best < 0 ? G.entrySpot() : spot(best);
  };
  /* Where somebody who comes from outside at (x, y) first sets foot on this land: a spot at the edge from which one can walk to the fire, not far from there, and rather a little farther along the edge
     than once around the lake. Whoever comes out of a mountain or off a ship begins right where they are. {x, y}, or null. */
  G.stepIn = function (x, y) {
    ready();
    var walk = walkFromCamp(), k, i, j, d, best = -1, top = 1e9, rim = Math.min(x, y, W - 1 - x, H - 1 - y) < 4;
    for (k = 0; k < N; k++) {
      if (walk[k] > 260 || (foot[k] && foot[k] !== 4) || wetAt(k) || !(cost[k] > 0)) continue; i = colOf[k]; j = rowOf[k]; if (rim && Math.min(i, j, W - 1 - i, H - 1 - j) > 1) continue;
      d = Math.sqrt((i - x) * (i - x) + (j - y) * (j - y)); if (d > 42) continue; if (rim) d += walk[k] * 0.45; if (d < top) { top = d; best = k; }
    }
    return best < 0 ? null : spot(best);
  };

  /* ================================================================ taking and growing back */
  var ANY_SEASON = { stone: 1, flint: 1, clay: 1, sand: 1, shell: 1, copper_ore: 1, tin_ore: 1, coal: 1, iron_ore: 1, gold: 1, oil: 1 };
  /* A bush or a patch of grass that has burned comes up again from its root after 32 days that were lived, and not before half a year has gone by on the calendar. A tree never does: G.springsUp in js/26-nature.js and js/27-woods.js. */
  function regrown(n) { var k = G.law && G.law('trees') ? 0.5 : 1; if (G.springsUp && !G.springsUp(n)) return false; return S.tick - n.cut >= 32 * C.DAY * k && G.since(n.cut) >= 0.55 * k; }
  function cents(v) { return Math.round(v * 100) / 100; }

  /* What a rock or a vein holds before anybody has touched it. No two are the same, and none of them ever grows back. */
  G.held = function (n, item) { var def = G.NODE[n.k], g = def && def.gives[item]; return !g ? 0 : def.once ? Math.max(1, Math.round(g.max * (0.6 + 0.8 * (n.v || 0)))) : g.max; };
  function drained(n) { for (var k in n.have) if (n.have[k] >= 1) return false; return true; }
  G.takeFrom = function (node, item, n) {
    if (G.loadOf && node && G.NODE[node.k] && G.NODE[node.k].once) n = G.loadOf(n, item);              // laws about how much one takes at a time: js/49-scarce.js
    var has = node && !node.cut ? node.have[item] || 0 : 0, got = Math.min(Math.floor(has + 0.001), Math.floor(n)), def = node && G.NODE[node.k], k;
    if (!(got > 0)) return 0;
    node.have[item] = cents(has - got); showsNew(node.x, node.y);
    if (item === 'log' && def && def.fells && node.have.log < 1) {
      node.cut = Math.max(1, G.S.tick); if (G.treeFelled) G.treeFelled(node);          // for good: js/27-woods.js
      for (k in node.have) node.have[k] = 0;
      G.fx('leaf', node.x + 0.5, node.y - 0.5);
    }
    if (def && def.once && drained(node)) {
      G.fx('puff', node.x + 0.5, node.y + 0.2); G.emit('drained', { node: node, item: item, town: G.hereTown ? G.hereTown() : null });
      if (def.vein) node.out = Math.max(1, G.S.tick); else G.removeNode(node.id);
    } else if (def && !def.once && !node.cut && node.have[item] < 1 && G._.pickedBare) G._.pickedBare(node, item, def);          // the last one: a tree rests now, and what is taken with its root is gone. js/28-gone.js
    return got;
  };
  G.growNodes = function () {
    ready();
    var s = G.date().season, open = [1, 1.2, 1, 0.25][s], walled = s === 3 ? 0.7 : open, fish = s === 3 ? 0.6 : open, i, n, def, k, g, f, was, kept, rest = G.customs && G.customs('spare').length > 0, home = G.hereTown ? G.hereTown() : null, fill = null;
    if (home && !home.finite) {                                                 // worlds from before stone could run out: everything is full once more, and then never again
      home.finite = 1; for (i = 0; i < S.nodes.length; i++) if ((def = G.NODE[S.nodes[i].k]) && def.once && !S.nodes[i].out) for (k in def.gives) S.nodes[i].have[k] = G.held(S.nodes[i], k);
    }
    for (i = 0; i < S.nodes.length; i++) {
      n = S.nodes[i]; def = G.NODE[n.k];
      if (!i && G.growing) { g = G.growing(); open = g[0]; walled = g[1]; fish = g[2]; }                     // before the first plant: by the climate and the rain of this town
      if (!i) fill = G.fills ? G.fills(home) : null;
      if (!def) continue;
      if (n.young && G.shoots) { G.shoots(n, def, inGarden(n.x, n.y) ? walled : open); continue; }              // not grown yet: js/26-nature.js
      if (n.empty) continue;                                                      // a nest without birds
      if (n.cut) {
        if (regrown(n)) { n.cut = 0; for (k in def.gives) n.have[k] = def.gives[k].grow ? 0 : def.gives[k].max; showsNew(n.x, n.y); }
        continue;
      }
      for (k in def.gives) {
        g = def.gives[k];
        if (!g.grow || n.have[k] >= g.max) continue; kept = rest && G.custom('spare', undefined, k) ? 1.6 : 1;      // what is left alone for a season is there in plenty afterward
        f = ANY_SEASON[k] ? 1 : k === 'fish' ? fish : inGarden(n.x, n.y) ? walled : open;
        if (fill) f *= fill[n.y * W + n.x];                                       // good soil, and bees
        if (def.whole) f *= def.stock ? 0.1 + 0.9 * G.clamp((n.have[k] || 0) / g.max, 0, 1) : 0.4 + 0.6 * G.clamp((n.have[k] || 0) / g.max, 0, 1); else if (def.solid && n.have[k] >= 1) f *= 1.25;          // the less is left, the longer it takes; and a tree that has not been picked bare carries a little more
        was = n.have[k] || 0; n.have[k] = cents(Math.min(g.max, was + (g.year ? g.year * G.today().passed / C.YEAR : g.grow * f * kept))); showsNew(n.x, n.y);
        if (was < 0 && n.have[k] >= 0) n.have[k] = Math.max(n.have[k], cents(g.max * 0.7));          // it has rested long enough, and carries again: js/28-gone.js
      }
    }
  };
  function inGarden(x, y) { var g = map.garden, dx = G.dx(g.x, x) / (g.rx + 0.7), dy = (y - g.y) / (g.ry + 0.7); return dx * dx + dy * dy <= 1; }

  /* ================================================================ trails
     Feet make paths, and paths draw feet, so a few good ones grow instead of a trampled plain: a tile never turns to dirt if that
     would make a square of four, and the more trails there are, the quicker the little used ones grow over. */
  var STEP_WEAR = 4;
  /* Would this tile and three around it make a square of tiles worn at least this much? */
  function blot(k, worn) {
    function w(d) { return map.wear[next[k * 8 + d]] >= worn; }
    var e = w(0), l = w(1), s = w(2), n = w(3);
    return (s && ((e && w(4)) || (l && w(5)))) || (n && ((e && w(6)) || (l && w(7))));
  }
  function retread(k) {
    trod = true;
    if (cost[k] > 0 && !foot[k]) cost[k] = crossing(k) + (nodeAt[k] ? PLANT : 0);
    if (cost[k] > 0 && cost[k] < fastest) fastest = cost[k];
    showsNew(colOf[k], rowOf[k]);
    G.emit('ground', { x: colOf[k], y: rowOf[k] });
  }
  G.tread = function (x, y) {
    ready();
    var k = at(x, y), w = map.wear[k];
    if (k === N || w >= 250 || wetAt(k) || map.t[k] === T.ICE || nodeAt[k] || foot[k]) return;
    if (w < DIRT && w + STEP_WEAR >= DIRT && blot(k, DIRT)) { map.wear[k] = DIRT - 8; return; }
    map.wear[k] = Math.min(250, w + STEP_WEAR);
    if (w < DIRT && map.wear[k] >= DIRT) retread(k);
  };
  /* Many hooves in one place: grass becomes earth, whether it makes a path or not. js/29-herds.js */
  G.trample = function (x, y) {
    ready(); var k = at(x, y), w = map.wear[k]; if (k === N || w >= DIRT + 24 || wetAt(k) || map.t[k] === T.ICE || nodeAt[k] || foot[k]) return;
    map.wear[k] = Math.min(DIRT + 24, w + 34); if (w < DIRT && map.wear[k] >= DIRT) retread(k);
  };
  G.fadePaths = function () {
    ready();
    var wear = map.wear, n = 0, k, w, v, fade;
    for (k = 0; k < N; k++) if (wear[k] >= DIRT && wear[k] < STONE) n++;
    fade = 0.02 * Math.max(1, n / (90 + 5 * people().length));               // more trails than a village this size needs: they fade faster
    for (k = 0; k < N; k++) {
      w = wear[k];
      if (!w || w >= STONE) continue;
      v = Math.max(0, Math.floor(w - 2 - w * fade)); wear[k] = v;
      if (w >= DIRT && v < DIRT) retread(k);
    }
    if (trod) stale = true;
  };
  /* Lay stone or road on the busiest trails, spreading out from the camp so that it all connects. Returns how many were laid. */
  G.pave = function (n, kind) {
    ready();
    var to = kind === 'road' ? ROAD : STONE, laid = 0, c = map.camp, state = new Uint8Array(N + 1), edge = [], i, k, b, d, dx, dy, s, top;
    function offer(k) { if (k < N && !state[k] && pavable(k)) { state[k] = 1; edge.push(k); } }
    for (dy = -4; dy <= 4; dy++) for (dx = -4; dx <= 4; dx++) offer(at(c.x + dx, c.y + dy));
    while (laid < n && edge.length) {
      for (b = 0, top = -1e9, i = 0; i < edge.length; i++) { s = Math.min(250, map.wear[edge[i]]) - line(edge[i], c.x, c.y) * 4; if (s > top) { top = s; b = i; } }
      k = edge[b]; edge.splice(b, 1);
      if (map.wear[k] < to) {
        if (blot(k, to)) continue;                                           // keep a way a way, not a parking lot
        map.wear[k] = to; laid++; retread(k);
      }
      for (d = 0; d < 8; d++) offer(next[k * 8 + d]);
    }
    return laid;
  };
  function pavable(k) { return map.wear[k] >= 50 && !wetAt(k) && !foot[k] && !nodeAt[k]; }

  /* ================================================================ where to build
     Every place that is free is given marks for what people care about: near the fire but not on top of it, beside a trail, homes
     in small groups, fields together out in the open, workshops close by, trees and flowers left alone. The best one wins, as
     long as nobody and nothing is cut off by it. */
  var FARM = { field: 1, pen: 1, water_channel: 1, windmill: 1 };
  var OUTER = { standing_stones: 1, airplane: 1, rocket: 1, wind_turbine: 1, solar_panel: 1, steam_train: 1, generator: 1, balloon: 1 };
  var WAY = {                                                                // how far to walk from the fire, and how much nearer or further matters
    home: [9, 0.3, 0.32], work: [7, 0.4, 0.42], farm: [20, 1.1, 0.3], outer: [22, 0.9, 0.25], rest: [18, 0.6, 0.3]
  };
  var hard, hardSum, blockedSum, trail;                                      // may not be built on; both as running sums, so any rectangle is four lookups

  function roleOf(id, far) {
    var it = id && G.item(id);
    return id === 'memorial' ? 'rest' : FARM[id] ? 'farm' : OUTER[id] ? 'outer' : it && it.kind === 'home' ? 'home' : far ? 'outer' : 'work';
  }

  G.freeSpot = function (w, h, opt) {
    ready(); label(); opt = opt || {};
    if (opt.on === 'river') return bridgeSpot();
    if (POST[opt.id]) return postSpot(opt.near || map.camp);
    if (opt.on === 'edge') return edgeSpot(w, h, opt.id);
    if (opt.on === 'shore' || opt.on === 'water') return waterSpot(w, h, opt);
    if (opt.on === 'coast' || opt.on === 'sea') {
      var port = mine().filter(function (b) { return b.k === 'harbor'; })[0];
      return waterSpot(w, h, { on: opt.on === 'sea' ? 'water' : 'shore', salt: true, id: opt.id, near: port ? { x: port.x + 1, y: port.y + 1 } : G.coast() || map.camp });
    }
    var c = map.camp, near = opt.near, ask = { w: w, h: h, role: roleOf(opt.id, opt.far), id: opt.id, near: near && G.dist(near.x, near.y, c.x, c.y) > 3 ? near : null }, pass, s;
    judge(ask);
    if (opt.exact && near && holds(near.x, near.y, ask, 2) && keepsWay(near.x, near.y, w, h, opt.id)) return { x: near.x, y: near.y };
    for (pass = 0; pass < 4; pass++) if ((s = bestSpot(ask, pass))) return s;
    return null;
  };

  function judge(ask) {
    var k, x, y, c = map.camp;
    if (!hard || hard.length !== N + 1) { hard = new Uint8Array(N + 1); hardSum = new Int32Array(N + 1); blockedSum = new Int32Array(N + 1); trail = new Uint8Array(N + 1); }
    for (k = 0; k < N; k++) hard[k] = cost[k] === 0 || wetAt(k) || map.t[k] === T.ICE || !map.seen[k] || map.wear[k] >= STONE || besideWater(k) ? 1 : 0;
    mine().forEach(function (b) { forbid(b.x - 1, b.y - 1, b.x + (b.w || 1), b.y + (b.h || 1)); });          // a tile between any two buildings
    if (G.worksKeep) G.worksKeep().forEach(function (q) { forbid(q.x - 1, q.y - 1, q.x + q.w, q.y + q.h); });          // and where a wall or an avenue is going to stand
    forbid(c.x - 2, c.y - 2, c.x + 2, c.y + 2);
    gatesOf().forEach(function (g) {                                         // the gates, and the way from each to the fire
      var dx = g.side === 'e' ? 1 : g.side === 'w' ? -1 : 0, dy = g.side === 's' ? 1 : g.side === 'n' ? -1 : 0, n = Math.max(Math.abs(g.x - c.x), Math.abs(g.y - c.y)), j, px, py;
      for (j = 0; j <= n; j++) { px = Math.round(g.x + (c.x - g.x) * j / n); py = Math.round(g.y + (c.y - g.y) * j / n); forbid(px - 1, py - 1, px + 1, py + 1); }
      forbid(g.x - 2 + Math.min(0, dx * 3), g.y - 2 + Math.min(0, dy * 3), g.x + 2 + Math.max(0, dx * 3), g.y + 2 + Math.max(0, dy * 3));
    });
    if (map.bridgeSpot) forbid(map.bridgeSpot.x - 4, map.bridgeSpot.y - 1, map.bridgeSpot.x + 7, map.bridgeSpot.y + 2);
    (map.fords || []).forEach(function (f) { forbid(f.x - 6, f.y - 2, f.x + 6, f.y + 2); });
    if (G.woeKeep) G.woeKeep().forEach(function (q) { forbid(q.x, q.y, q.x + q.w - 1, q.y + q.h - 1); });          // where the river has been too often: js/22-disasters.js
    for (y = 0, k = 0; y < H; y++) for (x = 0; x < W; x++, k++) {
      hardSum[k] = hard[k] + (x ? hardSum[k - 1] : 0) + (y ? hardSum[k - W] : 0) - (x && y ? hardSum[k - W - 1] : 0);
      blockedSum[k] = (cost[k] === 0 ? 1 : 0) + (x ? blockedSum[k - 1] : 0) + (y ? blockedSum[k - W] : 0) - (x && y ? blockedSum[k - W - 1] : 0);
    }
    findTrails(); ask.walk = walkFromCamp(); ask.thin = scarce();
    ask.others = mine().filter(function (b) { return !POST[b.k] && !(G.PART && G.PART[b.k]); }).map(function (b) { return { x: b.x, y: b.y, w: b.w || 1, h: b.h || 1, role: roleOf(b.k === 'site' ? b.what : b.k), k: b.k }; });
    ask.inside = ask.others.filter(function (b) { return b.k !== 'stock' && b.k !== 'campfire' && inGarden(b.x + b.w / 2 - 0.5, b.y + b.h / 2 - 0.5); }).length;
  }
  function besideWater(k) { for (var d = k * 8, m = d + 8; d < m; d++) if (wetAt(next[d])) return true; return false; }
  function forbid(x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) hard[at(x, y)] = 1; }
  function total(sum, x, y, w, h) {
    if (x < 0) return total(sum, x + W, y, -x, h) + total(sum, 0, y, w + x, h);                                 // across the seam: two halves
    if (x + w > W) return total(sum, x, y, W - x, h) + total(sum, 0, y, x + w - W, h);
    var x1 = x + w - 1, y1 = Math.min(H - 1, y + h - 1);
    y = Math.max(0, y);
    return sum[y1 * W + x1] - (x ? sum[y1 * W + x - 1] : 0) - (y ? sum[(y - 1) * W + x1] : 0) + (x && y ? sum[(y - 1) * W + x - 1] : 0);
  }
  /* The gates as the map gives them, or, for a map that does not say, the middle of each side of the garden. */
  function gatesOf() {
    var g = map.garden;
    return map.gates || [{ x: g.x, y: g.y - g.ry - 1, side: 'n' }, { x: g.x + g.rx + 1, y: g.y, side: 'e' }, { x: g.x, y: g.y + g.ry + 1, side: 's' }, { x: g.x - g.rx - 1, y: g.y, side: 'w' }].map(function (q) { return { x: Math.round(q.x), y: Math.round(q.y), side: q.side }; });
  }
  function findTrails() {                                                    // steps to the nearest trail, up to 9
    var q = [], n, k, d, j;
    trail.fill(9);
    for (k = 0; k < N; k++) if (cost[k] > 0 && map.wear[k] >= 60) { trail[k] = 0; q.push(k); }
    for (n = 0; n < q.length; n++) { k = q[n]; if (trail[k] < 8) for (d = 0; d < 8; d++) { j = next[k * 8 + d]; if (cost[j] > 0 && trail[j] === 9) { trail[j] = trail[k] + 1; q.push(j); } } }
  }
  /* Kinds of plant of which so few are left near home that none should be dug up. */
  function scarce() {
    var n = {}, out = {}, k, c = map.camp;
    S.nodes.forEach(function (q) { if (!G.NODE[q.k] || G.NODE[q.k].solid) return; n[q.k] = n[q.k] || 0; if (G.dist(q.x, q.y, c.x, c.y) < 20) n[q.k]++; });
    for (k in n) if (n[k] < 4) out[k] = 1;
    return out;
  }

  /* Can something this size stand here? 0 wants free ground all round, 1 lets a tree or two stand close, 2 and 3 whatever leaves people their ways. */
  function holds(x, y, ask, pass) {
    if (x < 0 || y < 1 || x + ask.w > W || y + ask.h > H - 1 || total(hardSum, x, y, ask.w, ask.h)) return false;
    var close = pass < 2 ? total(blockedSum, x - 1, y - 1, ask.w + 2, ask.h + 2) : 0;
    return pass === 0 ? close === 0 : close <= 2;
  }
  /* The sixteen best, best first; of two that are just as good the one farther up. Asking how the neighbors are takes the longest, so it is only asked where a place could still be among the best with the best of neighbors. */
  var spotK = null, spotS = null;
  function bestSpot(ask, pass) {
    var top = [], n = 0, x, y, s, i, q, k, cap = (ask.role === 'farm' || ask.role === 'rest' ? 6 : 4) + 0.81, first = [], done;
    if (!spotK || spotK.length !== N + 1) { spotK = new Int32Array(N + 1); spotS = new Float64Array(N + 1); }
    for (y = 1; y < H - ask.h; y++) for (x = 0; x <= W - ask.w; x++) {
      if (!holds(x, y, ask, pass)) continue; s = marks(x, y, ask); if (s < -1e6) continue;
      spotK[n] = y * W + x; spotS[n] = s; if (first.length < 16 || s > spotS[first[15]]) { for (i = first.length; i > 0 && spotS[first[i - 1]] < s; ) i--; first.splice(i, 0, n); if (first.length > 16) first.pop(); } n++;
    }
    function look(i) {
      var k = spotK[i], x = k % W, y = (k - x) / W, s = spotS[i] + company(x, y, ask) + (G.hash(x, y, (S.seed | 0) + 13) - 0.5) * 1.6 - (pass ? total(blockedSum, x - 1, y - 1, ask.w + 2, ask.h + 2) * 1.5 : 0), j = top.length;
      if (s < -1e6) return; while (j > 0 && (top[j - 1][0] < s || top[j - 1][0] === s && top[j - 1][3] > k)) j--; if (j < 16) { top.splice(j, 0, [s, x, y, k]); if (top.length > 16) top.pop(); }
    }
    for (i = 0; i < first.length; i++) look(first[i]); done = new Set(first);
    for (i = 0; i < n; i++) if ((top.length < 16 || spotS[i] + cap >= top[15][0]) && !done.has(i)) look(i);
    for (i = 0; i < top.length; i++) { q = top[i]; if ((pass < 3 && q[0] < -28) || !keepsWay(q[1], q[2], ask.w, ask.h, ask.id)) continue; return { x: q[1], y: q[2] }; }
    return null;
  }
  /* What a place is worth without its neighbors. */
  function marks(x, y, ask) {
    var w = ask.w, h = ask.h, role = ask.role, mx = x + w / 2, my = y + h / 2, front = at(x + (w >> 1), y + h), way = ask.walk[front], rule = WAY[role], s = 0, i, j, k, n, d, home = inGarden(mx - 0.5, my - 0.5);
    if (way > 1e8) way = Math.min(ask.walk[at(x + (w >> 1), y - 1)], ask.walk[at(x - 1, y)], ask.walk[at(x + w, y)]);
    if (way > 1e8) return -1e9;                                              // nobody could walk there
    if (ask.near) s -= G.dist(mx, my, ask.near.x, ask.near.y) * 0.9 + way * 0.04; else s -= way < rule[0] ? (rule[0] - way) * rule[1] : (way - rule[0]) * rule[2];
    if (home) s += role === 'farm' || role === 'outer' || role === 'rest' || w * h > 6 ? -24 : 5 - ask.inside * 1.1;
    d = trail[front]; s += (d < 2 ? 3 : d < 4 ? 3 - (d - 1) * 0.8 : d > 7 ? -1 : 0) * (role === 'farm' ? 0.4 : 1);
    for (j = y; j < y + h; j++) for (i = x; i < x + w; i++) {
      k = at(i, j); n = map.t[k];
      s -= n === T.WOODS ? 0.6 : n === T.SAND ? 0.8 : n === T.GRAVEL || n === T.DRY ? 0.4 : role === 'farm' && n === T.MEADOW ? -0.3 : 0;
      if (map.wear[k] >= DIRT) s -= 2.5;
      n = nodeAt[k]; if (n) s -= ask.thin[S.nodes[n - 1].k] ? 8 : home ? 1.6 : 0.5;
    }
    s -= total(blockedSum, x, y + h, w, 2) * 0.7 + total(blockedSum, x - 2, y - 2, w + 4, h + 4) * 0.25;
    return s;
  }
  /* Neighbors: which are welcome, and how close. */
  function company(x, y, ask) {
    var kin = 0, kins = 0, rest = 0, close = 0, i, b, g, even, role = ask.role;
    for (i = 0; i < ask.others.length; i++) {
      b = ask.others[i];
      g = Math.max(Math.abs(G.dx(x + ask.w / 2, b.x + b.w / 2)) - (ask.w + b.w) / 2, Math.abs(y + ask.h / 2 - b.y - b.h / 2) - (ask.h + b.h) / 2);     // free tiles between the two
      if (g > 6) continue;
      if (g <= 3) close++;
      even = x === b.x || y === b.y || y + ask.h === b.y + b.h ? 1 : 0;      // lined up with it
      if (b.role === role) {
        kins++;
        kin += role === 'home' ? (g < 2 ? -0.5 : g < 4 ? 2 : 1) + even * 0.4 : role === 'farm' ? (g < 2 ? 3 : g < 4 ? 1.5 : 0.5) + even * 1.5 : role === 'rest' ? (g < 2 ? 4 : g < 3 ? 2 : 0) + even : g < 2 ? 0 : g < 4 ? 1.2 : 0.5;
      } else rest -= (g < 2 ? 0.8 : 0) + ((role === 'farm' || b.role === 'farm') && g < 3 ? 1.2 : 0) + ((role === 'rest' || b.role === 'rest') && g < 4 ? 1.5 : 0);
    }
    return Math.min(kin, role === 'farm' || role === 'rest' ? 6 : 4) - (role === 'home' ? Math.max(0, kins - 5) * 2 : role === 'work' ? Math.max(0, kins - 6) * 1.2 : 0) + rest - Math.max(0, close - 5);
  }

  /* With this built, can everybody still get everywhere they could before? */
  function keepsWay(x, y, w, h, id) {
    if (flatness(id) !== undefined) return true;
    var i, j, d, n, m, count = 0, stack = from, under = 0, home = homeland(), start = -1, c = map.camp;
    round += 2;
    for (j = y; j < y + h; j++) for (i = x; i < x + w; i++) { d = at(i, j); mark[d] = round; if (region[d] === home) under++; }
    for (n = 0; n < 9 && start < 0; n++) for (j = -n; j <= n && start < 0; j++) for (i = -n; i <= n; i++) { d = at(c.x + i, c.y + j); if (region[d] === home && mark[d] !== round) { start = d; break; } }
    if (start < 0) return false;
    n = 1; stack[0] = start; mark[start] = round;
    while (n) { i = stack[--n]; count++; for (d = i * 8, m = d + 4; d < m; d++) { j = next[d]; if (cost[j] > 0 && mark[j] !== round) { mark[j] = round; stack[n++] = j; } } }
    return count === regions[home] - under;
  }

  /* If something solid stood here, how many tiles could nobody reach anymore? Very many, if somebody is standing on one of them or a building has its only door there.
     js/49-works.js asks before every piece of a wall. */
  G.cutsOff = function (x, y, w, h) {
    ready(); label();
    var i, j, d, n, m, count = 0, stack = from, under = 0, home = homeland(), start = -1, c = map.camp, lost;
    round += 2;
    for (j = y; j < y + h; j++) for (i = x; i < x + w; i++) { d = at(i, j); mark[d] = round; if (region[d] === home) under++; }
    for (n = 0; n < 9 && start < 0; n++) for (j = -n; j <= n && start < 0; j++) for (i = -n; i <= n; i++) { d = at(c.x + i, c.y + j); if (region[d] === home && mark[d] !== round) { start = d; break; } }
    if (start < 0) return 1e6;
    n = 1; stack[0] = start; mark[start] = round + 1;
    while (n) { i = stack[--n]; count++; for (d = i * 8, m = d + 4; d < m; d++) { j = next[d]; if (cost[j] > 0 && mark[j] < round) { mark[j] = round + 1; stack[n++] = j; } } }
    lost = regions[home] - under - count; if (!lost) return 0;
    if (people().some(function (p) { var k = at(p.x, p.y); return region[k] === home && mark[k] < round; })) return 1e6;
    return mine().some(function (b) {
      var had = false, has = false, u, v, k; if (POST[b.k]) return false;
      for (v = -1; v <= b.h; v++) for (u = -1; u <= b.w; u++) { k = at(b.x + u, b.y + v); if (region[k] !== home) continue; had = true; if (mark[k] === round + 1) has = true; }
      return had && !has;
    }) ? 1e6 : lost;
  };
  /* Stone or road on exactly these tiles: [x, y, x, y, ...]. */
  G.layOn = function (tiles, kind) { ready(); for (var i = 0, k; i < tiles.length; i += 2) { k = at(tiles[i], tiles[i + 1]); if (k === N || wetAt(k)) continue; map.wear[k] = Math.max(map.wear[k], kind === 'road' ? ROAD : STONE); retread(k); } };

  /* ---- special places ---- */
  /* At the edge of town, on the side a danger comes from (js/49-war.js knows which): walls in a row across the way with a gap for the road, and whatever
     looks out over them right behind. */
  function edgeSpot(w, h, id) {
    var c = map.camp, d = (G.dangerFrom && G.dangerFrom()) || { x: 1, y: 0.2 }, len = Math.sqrt(d.x * d.x + d.y * d.y) || 1, ux = d.x / len, uy = d.y / len, side = Math.abs(ux) > Math.abs(uy), wall = id === 'palisade', far = 9, x, y, i, j, k, p, q, s, top = [], home = homeland(), walls = mine().filter(function (b) { return (b.k === 'site' ? b.what : b.k) === 'palisade'; }), ok;
    if (side && wall) { w = 1; h = 3; }                                          // a fence that runs north and south
    if (side) { ux = ux < 0 ? -1 : 1; uy = 0; } else { uy = uy < 0 ? -1 : 1; ux = 0; }
    mine().forEach(function (b) { var k = b.k === 'site' ? b.what : b.k, e = G.item(k); if ((e && e.on) || k === 'field' || k === 'memorial' || k === 'pen') return; p = (b.x + b.w / 2 - c.x) * ux + (b.y + b.h / 2 - c.y) * uy; q = Math.abs((b.x + b.w / 2 - c.x) * uy) + Math.abs((b.y + b.h / 2 - c.y) * ux); if (q < 15 && p > far && p < 27) far = p; });
    far += wall ? 4 : 1.5;
    for (y = 2; y < H - h - 1; y++) for (x = 1; x < W - w - 1; x++) {
      p = (x + w / 2 - c.x) * ux + (y + h / 2 - c.y) * uy; q = (x + w / 2 - c.x) * uy + (y + h / 2 - c.y) * ux;
      if (Math.abs(p - far) > 6 || Math.abs(q) > 20 || (wall && Math.abs(q) < (side ? h : w) / 2 + 1)) continue;
      for (ok = true, s = -Math.abs(p - far) * 1.6 - Math.abs(q) * 0.55, j = y; j < y + h && ok; j++) for (i = x; i < x + w; i++) {
        k = at(i, j); if (!(cost[k] > 0) || foot[k] || wetAt(k) || map.t[k] === T.ICE || !map.seen[k] || region[k] !== home || map.wear[k] >= STONE) { ok = false; break; }
        if (map.wear[k] >= DIRT) s -= 3; if (nodeAt[k]) s -= 0.6;
      }
      if (!ok) continue;
      if (wall) walls.forEach(function (b) { if (side ? Math.abs(b.x - x) < 3 && b.x !== x && Math.abs(b.y - y) < h : Math.abs(b.y - y) === 1 && Math.abs(b.x - x) < w) ok = false; else if (side ? b.x === x && Math.abs(b.y - y) === h : b.y === y && Math.abs(b.x - x) === w) s += 5; });
      if (ok) top.push([s, x, y]);
    }
    top.sort(function (a, b) { return b[0] - a[0]; });
    for (i = 0; i < Math.min(14, top.length); i++) if (keepsWay(top[i][1], top[i][2], w, h, id)) return { x: top[i][1], y: top[i][2], w: w, h: h };
    return null;
  }
  function bridgeSpot() {
    var b = map.bridgeSpot;
    return b && !mine().some(function (q) { return q.x < b.x + 4 && q.x + q.w > b.x && q.y < b.y + 2 && q.y + q.h > b.y; }) ? { x: b.x, y: b.y } : null;
  }
  function postSpot(near) {                                                  // a lamp or a pole: beside a trail, not on it, never two together
    var best = null, top = -1e9, dx, dy, k, s, d, home = homeland(), posts = mine().filter(function (b) { return POST[b.k] || b.k === 'torch_post'; });
    for (dy = -7; dy <= 7; dy++) for (dx = -7; dx <= 7; dx++) {
      k = at(near.x + dx, near.y + dy);
      if (region[k] !== home || foot[k] || nodeAt[k] || wetAt(k) || map.wear[k] >= DIRT || !map.seen[k]) continue;
      s = -Math.sqrt(dx * dx + dy * dy);
      for (d = 0; d < 4; d++) if (cost[next[k * 8 + d]] > 0 && map.wear[next[k * 8 + d]] >= DIRT) { s += 3; break; }
      posts.forEach(function (b) { s -= Math.max(0, 6 - G.dist(colOf[k], rowOf[k], b.x, b.y)) * 2; });
      if (s > top) { top = s; best = spot(k); }
    }
    return best;
  }
  /* At the water's edge ('shore'), or on the water with one side against land people can reach ('water'). Never in a ford, never in the garden pool. */
  function waterSpot(w, h, opt) {
    var near = opt.near || map.camp, all = [], x, y, i, s, over = null;
    walkFromCamp(); if ((opt.id === 'canoe' || opt.id === 'sailboat') && boating.landAcross()) over = banks.map(function (b, i) { return i > 0 && b.has(homeNow()) && Array.from(b).some(function (r) { return r !== homeNow() && regions[r] >= ISLE; }); });          // on the water that has another side, and not in the duck pond
    for (y = 1; y < H - h; y++) for (x = 0; x <= W - w; x++) {
      if (over !== null && !over[lakeAt[y * W + x]]) continue; s = berth(x, y, w, h, opt.on === 'water');
      if (s === null || (opt.salt && !bySea(x, y, w, h))) continue;
      if (opt.exact && x === near.x && y === near.y) s = 1e6;
      all.push([s - G.dist(x, y, near.x, near.y) * 0.4 + G.hash(x, y, S.seed | 0) * 2, x, y]);
    }
    all.sort(function (a, b) { return b[0] - a[0]; });
    for (i = 0; i < Math.min(all.length, 40); i++) if (keepsWay(all[i][1], all[i][2], w, h, opt.id)) return { x: all[i][1], y: all[i][2] };
    return null;
  }
  function berth(x, y, w, h, afloat) {                                       // how good a mooring, or null if it is none
    var b = map.bridgeSpot, home = homeland(), land = 1e9, open = 0, i, j, k, d, q;
    if (!map.seen[at(x, y)] || wetAt(at(x, y)) !== afloat || inGarden(x, y) || (b && x < b.x + 6 && x + w > b.x - 2 && y < b.y + 4 && y + h > b.y - 2)) return null;
    if ((map.fords || []).some(function (f) { return Math.abs(G.dx(x, f.x)) < 6 && Math.abs(y - f.y) < 4; })) return null;
    for (j = y; j < y + h; j++) for (i = x; i < x + w; i++) {
      k = at(i, j); q = nodeAt[k] && S.nodes[nodeAt[k] - 1];
      if (!map.seen[k] || foot[k] || besideBuilding(k) || (q && (G.NODE[q.k].solid || q.k === 'fishing')) || wetAt(k) !== afloat || (!afloat && region[k] !== home)) return null;
      for (d = 0; d < 4; d++) { q = next[k * 8 + d]; if (afloat ? region[q] === home && !wetAt(q) : wetAt(q)) { open++; land = Math.min(land, campWalk[afloat ? q : k]); } }
    }
    return open && land < 1e8 ? Math.min(open, 3) - land * 0.3 + (afloat && w * h > 3 && y > map.garden.y + 12 ? 9 : 0) : null;
  }
  /* The open sea: water that goes on past the edge of this land into the planet's seas. Ponds, lakes and rivers are not part of it. */
  var salt = null, saltFor = -1, saltOf = null, saltSum = 0, beach = [], shore, noShoreTill = 0;          // beach: every dry tile beside the open sea
  function sea() {
    var k, q = [], d, j, x, y, sum = 7;
    if (saltFor === version && salt) return salt;
    for (k = 0; k < N; k++) sum = (sum * 31 + map.t[k]) | 0;                  // the land itself is still the same: then so is its sea
    saltFor = version; shore = undefined; if (salt && saltOf === map && saltSum === sum && salt.length === N + 1) return salt;
    salt = new Uint8Array(N + 1); saltOf = map; saltSum = sum; beach = [];
    if (!G.P) return salt;
    for (k = 0; k < N; k++) {
      x = colOf[k]; y = rowOf[k]; if (map.t[k] !== T.DEEP || (x && y && x < W - 1 && y < H - 1)) continue;
      if (G.P.sea((map.cx || 0) * W + x + (x === 0 ? -9 : x === W - 1 ? 9 : 0), (map.cy || 0) * H + y + (y === 0 ? -9 : y === H - 1 ? 9 : 0))) { salt[k] = 1; q.push(k); }
    }
    while (q.length) { k = q.pop(); for (d = 0; d < 4; d++) { j = next[k * 8 + d]; if (j < N && !salt[j] && wetAt(j)) { salt[j] = 1; q.push(j); } } }
    for (k = 0; k < N; k++) if (!wetAt(k)) for (d = 0; d < 4; d++) if (salt[next[k * 8 + d]]) { beach.push(k); break; }
    return salt;
  }
  function bySea(x, y, w, h) { var s = sea(), i, j; for (j = -1; j <= h; j++) for (i = -1; i <= w; i++) if (s[at(x + i, y + j)]) return true; return false; }
  /* The nearest place where people of this town can stand at the open sea, {x, y}, or null while nobody has seen the sea. */
  G.coast = function () {
    ready(); label(); sea();
    if (shore) return shore;
    if (shore === null && S.tick < noShoreTill) return null;
    var k, d, i, best = -1, bd = 1e9, j;
    if (beach.length) walkFromCamp();                                        // far from the sea nobody has to look for a way to it
    for (i = 0; i < beach.length; i++) { k = beach[i]; if (map.seen[k] && cost[k] > 0 && campWalk[k] < bd) for (d = 0; d < 4; d++) { j = next[k * 8 + d]; if (salt[j] && map.seen[j]) { best = k; bd = campWalk[k]; break; } } }
    shore = best < 0 ? null : spot(best); noShoreTill = S.tick + 200;
    return shore;
  };
  function besideBuilding(k) { for (var d = k * 8, m = d + 8; d < m; d++) if (foot[next[d]] === 1 || foot[next[d]] === 2) return true; return false; }

  /* ================================================================ animals
     herd: how many live around the village, and beyond: how many more on the far side of the world. step and run in tiles a tick
     (people walk about 0.2), roam: how far from home, shy: how near people may come, rest: ticks */
  var BEASTS = {
    deer: { herd: 5, beyond: 2, step: 0.045, run: 0.13, roam: 8, shy: 8, rest: 90, wild: 1 }, boar: { herd: 3, beyond: 1, step: 0.04, run: 0.11, roam: 6, shy: 5.2, rest: 100, wild: 2 },
    rabbit: { herd: 7, beyond: 3, step: 0.07, run: 0.14, roam: 5, shy: 6, rest: 55 }, goat: { herd: 4, beyond: 3, step: 0.035, run: 0.11, roam: 6, shy: 5.4, rest: 90, wild: 1 },
    duck: { herd: 4, beyond: 3, step: 0.03, run: 0.08, roam: 5, shy: 4.2, rest: 70, swims: true }, hen: { herd: 0, beyond: 0, step: 0.035, run: 0.08, roam: 3, shy: 0.9, rest: 30 },
    bear: { herd: 0, beyond: 0, step: 0.035, run: 0.2, roam: 9, shy: 0, rest: 130, wild: 2 }, wolf: { herd: 0, beyond: 0, step: 0.055, run: 0.24, roam: 10, shy: 0, rest: 70, wild: 2 }, cougar: { herd: 0, beyond: 0, step: 0.045, run: 0.26, roam: 10, shy: 0, rest: 110, wild: 2 }, snake: { herd: 0, beyond: 0, step: 0.015, run: 0.05, roam: 3, shy: 0, rest: 190, wild: 2 },          // js/29-wild.js
    bird: { herd: 4, beyond: 3, step: 0.17, run: 0.2, roam: 14, shy: 3, rest: 110, flies: true }, butterfly: { herd: 6, beyond: 2, step: 0.05, run: 0.05, roam: 5, shy: 0, rest: 14, flies: true }
  };
  var BEYOND = 42;                                                           // tiles from the camp where the far lands begin, for animals

  G.animalsTick = function () {
    ready(); outN = -1; if (G._.wildTick) G._.wildTick();
    var list = S.animals, now = S.tick, beat = G.beat(), i, k, a, b, tame = G.tame && (!G.customs || G.customs('tame').length > 0);
    for (i = 0; i < list.length; i++) {
      a = list[i]; b = BEASTS[a.k]; a.px = a.x; a.py = a.y;
      if (!b) continue;
      try {
      if (a.hx === undefined) settle(a, a.x, a.y);
      if (b.wild && (b.wild > 1 && (beat + a.id) % 9 === 0 || a.mood !== undefined || a.goal !== undefined || a.next !== undefined) && G._.wildStep && G._.wildStep(a, b)) continue;        // it has something in mind: js/29-wild.js
      if (a.st === 'flee' && !a.run) { bolt(a, b, 5.5); alarm(a, b); }                        // startled by something outside this file, such as a missed shot
      else if (b.shy && !a.run && (beat + a.id) % 5 === 0 && now >= a.calm && !(tame && G.tame(a.k)) && (k = senses(a, b))) { if (k > 0.99) { bolt(a, b, G.range(3.4, b.run > 0.12 ? 7 : 4.6)); alarm(a, b); } else bolt(a, b, G.range(2, 3.4)); }          // from somebody who simply walks up, all of them run, and far
      if (a.st !== 'stand') stride(a, b); else if (now >= a.t) decide(a, b, now);
      } catch (e) { G.fault(e, a.k); settle(a, a.x, a.y); }                    // js/05-faults.js
    }
  };
  /* What an animal keeps in mind: hx, hy home; tx, ty where it is going; t when to think again; run; calm until when it will not shy again. */
  function settle(a, hx, hy) { a.hx = Math.floor(hx); a.hy = Math.floor(hy); a.tx = a.x; a.ty = a.y; a.t = S.tick + G.int(5, 90); a.run = 0; a.calm = 0; a.st = 'stand'; }
  function halt(a, wait) { a.st = 'stand'; a.run = 0; a.t = G.soon(wait); }

  /* May this animal be on this tile? Not in or on anything built, not in the clearing while people are about. */
  function roams(k, b, x, y) {
    var i = at(x, y);
    if (i === N || foot[i]) return false;
    if (b.swims) return wetAt(i);
    if (cost[i] === 0 || wetAt(i)) return false;
    return k === 'hen' || G.dist(x, y, map.camp.x + 0.5, map.camp.y + 0.5) > 6.5 || !people().some(function (p) { return Math.abs(p.x - map.camp.x) < 10 && Math.abs(p.y - map.camp.y) < 10; });
  }
  function clearRun(a, b, x, y) {                                            // nothing in the way of a straight line
    var dx = G.dx(a.x, x), dy = y - a.y, n = Math.ceil(Math.sqrt(dx * dx + dy * dy) * 1.6), i;
    if (b.flies) return roams(a.k, b, x, y);
    for (i = 1; i <= n; i++) if (!roams(a.k, b, G.wrapX(a.x + dx * i / n), a.y + dy * i / n)) return false;
    return n > 0;
  }
  function head(a, b, turn, far) {                                           // set off in a direction, if the way is clear
    var x = G.wrapX(a.x + Math.cos(turn) * far), y = a.y + Math.sin(turn) * far;
    if (!clearRun(a, b, x, y)) return false;
    a.tx = cents(x); a.ty = cents(y); a.st = b.flies ? 'fly' : 'walk';
    return true;
  }
  function decide(a, b, now) {
    var night = G.isNight(), away = G.dist(a.x, a.y, a.hx, a.hy), home, i;
    if (away <= b.roam && G.rnd() < (night ? 0.85 : 0.4)) { if (G.rnd() < 0.5) a.face = -a.face; a.t = G.soon(Math.round(b.rest * G.range(0.4, 1.4) * (night ? 2 : 1))); return; }
    home = Math.atan2(a.hy - a.y, G.dx(a.x, a.hx));
    for (i = 0; i < 6; i++) if (head(a, b, away > b.roam ? home + G.range(-0.5, 0.5) * (1 + i) : G.rnd() * 6.283, G.range(1.2, away > b.roam ? 6 : b.roam * 0.6))) return;
    a.t = G.soon(G.int(10, 30));
  }
  function stride(a, b) {
    var dx = G.dx(a.x, a.tx), dy = a.ty - a.y, d = Math.sqrt(dx * dx + dy * dy), v = a.run ? b.run : b.step, nx, ny;
    if (d <= v) { a.x = a.tx; a.y = a.ty; if (a.run) { a.calm = G.soon(G.int(70, 130)); halt(a, G.int(25, 60)); } else halt(a, Math.round(b.rest * G.range(0.3, 1.2))); return; }
    nx = G.wrapX(a.x + dx / d * v); ny = a.y + dy / d * v;
    if (!b.flies && (Math.floor(nx) !== Math.floor(a.x) || Math.floor(ny) !== Math.floor(a.y)) && !roams(a.k, b, nx, ny) && roams(a.k, b, a.x, a.y)) { halt(a, G.int(5, 20)); return; }
    a.x = nx; a.y = ny;
    if (Math.abs(dx) > 0.15) a.face = dx < 0 ? -1 : 1;
  }
  /* Where everybody is who is out of doors, as two rows of numbers. Nobody walks while the animals have their turn, so it is written down once for all of them, and only if one of them looks up. */
  var outX = new Float64Array(64), outY = new Float64Array(64), outWho = [], outN = -1;
  function outdoors() {
    var l = people(), i, p, n = 0; if (l.length > outX.length) { outX = new Float64Array(l.length * 2); outY = new Float64Array(l.length * 2); }
    for (i = 0; i < l.length; i++) { p = l[i]; if (p.in) continue; outX[n] = p.x; outY[n] = p.y; outWho[n++] = p; } outWho.length = outN = n;
  }
  /* Does it notice anybody? shy: from how far away it notices somebody who simply walks along. Whoever stalks it, bent low and with the wind in the face, gets a good deal closer, and so does whoever stands or sits still.
     0: nobody, 1: somebody who takes no care, in between: a hunter. */
  function sneaks(p) { var a = p.act, s = a && a.steps[a.i], k = s && s[0]; return a && (a.type === 'hunt' || a.hunt) && (k === 'stalk' || k === 'craft' || k === 'do' || k === 'shoot') ? 0.55 - (p.skill.hunt || 0) * 0.0011 : p.pose === 'sit' || p.pose === 'sleep' ? 0.5 : p.pose === 'stand' ? 0.7 : 1; }
  function senses(a, b) {
    if (outN < 0) outdoors(); var far = b.shy * 1.1, i, dx, dy, d, n, t, got = 0, x = a.x, y = a.y; for (i = 0; i < outN; i++) {
      dy = outY[i] - y; if (dy > far || -dy > far) continue; dx = G.dx(x, outX[i]); if (dx > far || -dx > far) continue; d = Math.sqrt(dx * dx + dy * dy); if (d >= far) continue; n = sneaks(outWho[i]);
      if (n < 0.56 && (t = G.hereTown()) && t.nature && t.nature.wind !== undefined) n *= 1 + 0.12 * Math.cos(t.nature.wind - Math.atan2(-dy, -dx)); if (d < b.shy * n) { if (n >= 1) return 1; got = n; }
    }
    return got;
  }
  /* One of them runs, and then all of them do. */
  function alarm(a, b) { var l = S.animals, i, q; if (b.swims || b.flies) return; for (i = 0; i < l.length; i++) { q = l[i]; if (q !== a && q.k === a.k && !q.run && !q.mood && !q.goal && q.hx !== undefined && S.tick >= q.calm && G.dist(a.x, a.y, q.x, q.y) < 6) { bolt(q, b, G.range(3.4, 6)); } } }
  function nearestPerson(a, r) {
    if (outN < 0) outdoors(); var best = -1, bd = r * r, i, dx, dy, d, x = a.x, y = a.y;
    for (i = 0; i < outN; i++) { dy = outY[i] - y; if (dy * dy >= bd) continue; dx = G.dx(x, outX[i]); d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
    return best < 0 ? null : outWho[best];
  }
  /* Off, away from whoever is near. After a run it is out of breath for a while, so a patient hunter can come close. */
  function bolt(a, b, far) {
    var p = nearestPerson(a, 9), turn = p ? Math.atan2(a.y - p.y, G.dx(p.x, a.x)) : G.rnd() * 6.283, side = G.rnd() < 0.5 ? 1 : -1, i;
    a.run = 1;
    for (i = 0; i < 7; i++) if (head(a, b, turn + (i + 1 >> 1) * 0.5 * (i % 2 ? side : -side), i > 4 ? far * 0.6 : far)) { if (!b.flies) a.st = 'flee'; return; }
    if (p && G._.wildCorner && G._.wildCorner(a, p)) return;                 // nowhere to go: js/29-wild.js
    a.calm = G.soon(40); halt(a, 20);
  }

  /* What there is to hunt from here: on known ground, within reach, and not out on deep water. */
  G.huntable = function (x, y) {
    ready(); label();
    var start = footing(x, y), pen = mine().some(function (b) { return b.k === 'pen'; }), list = [], best = null, bc = 1e9, i, a, k;
    if (start < 0) return null;
    for (i = 0; i < S.animals.length; i++) {
      a = S.animals[i]; k = at(a.x, a.y);
      if (!G.GAME[a.k] || (pen && a.k === 'goat') || (G.tame && G.tame(a.k)) || k === N || !map.seen[k] || map.t[k] === T.DEEP || !touches(colOf[k], rowOf[k], 1, 1, 1, region[start])) continue;
      list.push([G.dist(a.x, a.y, x, y), a, k]);
    }
    list.sort(function (p, q) { return p[0] - q[0]; });
    for (i = 0; i < Math.min(5, list.length) && list[i][0] * 0.7 - 1.5 < bc; i++) {                              // the shortest walk, not the shortest line
      k = list[i][2];
      if (seek(start, colOf[k], rowOf[k], 1, 1, 1, bc, N) >= 0 && reached < bc) { bc = reached; best = list[i][1]; }
    }
    return best;
  };

  /* Where each kind likes to live. */
  function suits(k, i) {
    var t = map.t[i], away = line(i, map.camp.x, map.camp.y);
    if (k === 'duck') return t === T.SHALLOW;
    if (cost[i] === 0 || t === T.SHALLOW || t === T.ICE || foot[i] || inGarden(colOf[i], rowOf[i])) return false;
    if (k === 'deer') return away > 13 && (t === T.WOODS || t === T.GRASS) && woodsNear(i);
    if (k === 'boar') return away > 15 && t === T.WOODS;
    if (k === 'bear') return away > 24 && (t === T.WOODS || (t === T.GRAVEL && woodsNear(i)));
    if (k === 'wolf') return away > 27 && (t === T.WOODS || t === T.GRASS || t === T.DRY || t === T.MEADOW);
    if (k === 'cougar') return away > 23 && (t === T.WOODS || t === T.JUNGLE || t === T.GRAVEL || t === T.DRY);
    if (k === 'snake') return away > 14 && (t === T.GRASS || t === T.DRY || t === T.MEADOW || t === T.JUNGLE || t === T.GRAVEL);
    if (k === 'rabbit') return away > 9 && (t === T.GRASS || t === T.MEADOW || t === T.DRY);
    if (k === 'goat') return away > 14 && (t === T.MEADOW || t === T.DRY || t === T.GRAVEL);
    return t !== T.GRAVEL;
  }
  function woodsNear(i) { for (var dy = -4; dy <= 4; dy += 2) for (var dx = -4; dx <= 4; dx += 2) if (map.t[at(colOf[i] + dx, rowOf[i] + dy)] === T.WOODS) return true; return false; }
  /* A place to live: of a few that suit, the one nearest the village, or just any on the far side; not too close to others of its kind. */
  function pickHome(k, tries, beyond) {
    var best = null, top = 1e9, home = homeland(), n, i, s, away;
    for (n = 0; n < 5000 && tries > 0; n++) {
      i = G.int(0, N - 1); away = line(i, map.camp.x, map.camp.y);
      if ((away > BEYOND) !== beyond || !suits(k, i) || region[i] !== home) continue;
      tries--; s = beyond ? 0 : away;
      S.animals.forEach(function (a) { if (a.k === k) s += Math.max(0, 9 - line(i, a.hx, a.hy)) * 3; });
      if (s < top) { top = s; best = i; }
    }
    return best;
  }
  function herdSize(k, beyond) {
    var s = G.date().season;
    if (k === 'hen' && G.beastsOf) return 0;                                 // they are somebody's now: js/29-herds.js
    if (k === 'hen') return beyond ? 0 : Math.min(5, 2 * mine().filter(function (b) { return b.k === 'pen'; }).length);
    return Math.ceil((beyond ? BEASTS[k].beyond : BEASTS[k].herd) * (k === 'butterfly' ? [0.8, 1, 0.5, 0][s] : k === 'bird' && s === 3 ? 0.5 : 1));
  }
  function isBeyond(a) { return G.dist(a.hx, a.hy, map.camp.x, map.camp.y) > BEYOND; }

  G.removeAnimal = function (id) {
    ready();
    var i, a = null;
    for (i = 0; i < S.animals.length; i++) if (S.animals[i].id === id) { a = S.animals.splice(i, 1)[0]; break; }
    if (a && BEASTS[a.k] && BEASTS[a.k].herd) (map.due = map.due || []).push({ k: a.k, at: S.tick + Math.round(C.DAY * G.range(2, 3) * comesBack(a.k)), far: a.hx !== undefined && isBeyond(a) ? 1 : 0 });
    return !!a;
  };
  /* The fewer of them are left on this land, the longer it takes until there is another one. And where the last one has been shot, somebody has to wander in from far away. */
  function comesBack(k) { var n = 0, i, all = BEASTS[k].herd + BEASTS[k].beyond; for (i = 0; i < S.animals.length; i++) if (S.animals[i].k === k) n++; return n ? 1 + 3 * Math.pow(Math.max(0, 1 - n / all), 1.5) : 6; }
  /* Once a day: those who are due come in out of the distance and wander to a place that suits them. */
  G.growAnimals = function () {
    ready(); label();
    var due = map.due = map.due || [], k, far, have, want, i;
    for (k in BEASTS) for (far = 0; far < 2 && BEASTS[k].herd; far++) {          // those with no herd come and go by themselves: js/29-wild.js
      have = S.animals.filter(function (a) { return a.k === k && a.hx !== undefined && isBeyond(a) === !!far; });
      want = herdSize(k, !!far);
      for (i = have.length + due.filter(function (d) { return d.k === k && !d.far === !far; }).length; i < want; i++) due.push({ k: k, at: S.tick + Math.round(C.DAY * (G.GAME[k] ? G.range(1, 2) : G.range(0, 1))), far: far });
      if (!G.GAME[k]) have.slice(want).forEach(function (a) { S.animals.splice(S.animals.indexOf(a), 1); });         // butterflies are gone by winter
    }
    for (i = due.length - 1; i >= 0; i--) if (S.tick >= due[i].at) comeIn(due.splice(i, 1)[0]);
    if (G._.wildDaily) G._.wildDaily(G.hereTown());
  };
  function comeIn(d) {
    var pen = d.k === 'hen' && mine().filter(function (b) { return b.k === 'pen'; })[0], home = pen ? at(pen.x + G.int(0, pen.w - 1), pen.y + pen.h) : pickHome(d.k, 4, !!d.far);
    if (home !== null) newAnimal(d.k, pen ? home : outOfSight(d.k, home), home);
  }
  /* A tile some way off from its new home, on the same side of the water, as far from people and from the camp as can be had. */
  function outOfSight(k, home) {
    var side = sideOf(), best = home, top = -1e9, n, a, r, i, s;
    for (n = 0; n < 90; n++) {
      a = G.rnd() * 6.283; r = G.range(8, 26); i = at(G.wrapX(colOf[home] + Math.cos(a) * r), rowOf[home] + Math.sin(a) * r);
      if (i === N || !roams(k, BEASTS[k], colOf[i], rowOf[i]) || (!BEASTS[k].flies && side[i] !== side[home])) continue;
      s = Math.min(24, line(i, map.camp.x, map.camp.y)) + (map.seen[i] ? 0 : 6) + G.rnd() * 4;
      people().forEach(function (p) { s -= Math.max(0, 14 - G.dist(colOf[i], rowOf[i], p.x, p.y)) * 2; });
      if (s > top) { top = s; best = i; }
    }
    return best;
  }
  /* Which tiles hang together without getting feet wet, and which waters hang together: animals keep to their own. */
  var sides = null, sidesOf = null;
  function sideOf() {
    if (sidesOf === map) return sides;
    var id = 0, k, d, n, q;
    function group(k) { var t = map.t[k]; return wet(t) ? 1 : PACE[t] === 0 ? 2 : 0; }
    sides = new Int16Array(N + 1); sidesOf = map;
    for (k = 0; k < N; k++) if (!sides[k]) {
      sides[k] = ++id; q = [k];
      for (n = 0; n < q.length; n++) for (d = 0; d < 4; d++) { var j = next[q[n] * 8 + d]; if (j < N && !sides[j] && group(j) === group(k)) { sides[j] = id; q.push(j); } }
    }
    return sides;
  }
  function newAnimal(k, where, home) {
    var a = { id: G.id(), k: k, x: colOf[where] + 0.5, y: rowOf[where] + 0.5, px: colOf[where] + 0.5, py: rowOf[where] + 0.5, face: G.rnd() < 0.5 ? -1 : 1, st: 'stand' };
    S.animals.push(a); settle(a, colOf[home], rowOf[home]);
    return a;
  }
  /* For js/29-wild.js: one more of a kind, out of sight and on its way to a place that suits it, or right beside where its mother lives; and how it walks. */
  var legs = {          // one for every land: point() hands out those of the land one is on
    come: function (k, by) { ready(); label(); var h = by ? at(by.hx, by.hy) : pickHome(k, 2, false); return h === null || h === N ? null : newAnimal(k, by ? at(by.x, by.y) : outOfSight(k, h), h); },
    bolt: function (a) { bolt(a, BEASTS[a.k], BEASTS[a.k].swims ? 3 : 7); }, stride: function (a) { stride(a, BEASTS[a.k]); }, rest: halt, near: nearestPerson, kinds: BEASTS
  }; G.beastLegs = function () { return legs; };
  function populate() {
    label();
    for (var k in BEASTS) for (var far = 0; far < 2; far++) for (var i = 0, p; i < herdSize(k, !!far); i++) if ((p = pickHome(k, far ? 2 : i % 2 ? 1 : 5, !!far)) !== null) newAnimal(k, p, p);
  }

  /* ================================================================ making a land
     First the big shapes: mountains, river, lake, woods, meadow and garden on this side of the world; steppe, sea and islands on
     the other; ice at both ends. Then what grows and lies there, in groups, the way nature does it. Then a hard look: is
     everything there, can it be reached on foot, and can one walk all the way around? Whatever is missing is put right.
     L holds a land while it is being made. */
  G.makeMap = function (seed) {
    var cut = !C.ROUND, L, s = G.S;
    C.ROUND = true; if (cut) W = 0;                                          // it is made like a small globe and then laid out flat: a piece of the big one
    L = plan(seed); paint(L); garden(L); crossings(L); hollows(L); tidy(L); joinUp(L); wayRound(L);
    s.map = {
      w: W, h: H, t: L.t, seen: new Uint8Array(N), wear: new Uint8Array(N),
      camp: L.camp, garden: { x: L.gx, y: L.gy, rx: 11.5, ry: 8.5 }, bridgeSpot: L.bridge, gates: L.gates, fords: L.fords, pool: L.pool, lay: L.lay, due: []
    };
    s.nodes = L.nodes; s.animals = []; if (!s.builds) s.builds = [];
    G.refreshGrid(); ready();
    plant(L); complete(L); if (L.lay.up < 0) turnOver(L);
    L.nodes.sort(function (a, b) { return a.y - b.y || a.x - b.x; }).forEach(function (n) { n.id = G.id(); });
    C.ROUND = !cut; if (cut) W = 0;
    G.refreshGrid(); ready();
    wakeUp(L); populate();
    return s.map;
  };

  /* No two worlds begin in the same valley. Where the mountains stand, how close they come and on how many sides the sea lies, all of it comes from the seed:
     up 1: to the north, -1: to the south; range 'wall' all along, 'high' and close by, 'corner' on one side only (side 1 east, -1 west), 'two' with a gap in the middle, 'far' away and not to be seen;
     seas 'both' or 'one', on the side of the woods. js/15-planet.js goes on with it beyond the edge. A world from before has no lay: mountains to the north, two seas. */
  G._.LAYS = ['wall', 'high', 'corner', 'corner', 'two', 'far'];
  function layOf(seed) { var r = G.seeded(seed * 11 + 5); r(); return { up: r() < 0.5 ? 1 : -1, range: G._.LAYS[Math.floor(r() * G._.LAYS.length)], side: r() < 0.5 ? 1 : -1, seas: r() < 0.55 ? 'both' : 'one', woods: 1 }; }
  /* How much of the range stands so many tiles east of the garden, 0 to 1. */
  G.rangeAt = function (lay, dx) { var v; if (lay.range === 'far') return 0; if (lay.range === 'two') return 1 - Math.exp(-sq(dx / 17)); if (lay.range !== 'corner') return 1; v = G.clamp((dx * lay.side + 24) / 46, 0, 1); return v * v * (3 - 2 * v); };
  /* The land is always made with its mountains at the top. In every other world all of it is turned over in the end, with everything that stands on it. */
  function turnOver(L) {
    var m = S.map, x, y, a, b, t; function over(o) { if (o) o.y = H - 1 - o.y; }
    for (y = 0; y < H >> 1; y++) for (x = 0; x < W; x++) { a = y * W + x; b = (H - 1 - y) * W + x; t = m.t[a]; m.t[a] = m.t[b]; m.t[b] = t; }
    L.nodes.forEach(over); over(m.camp); over(m.garden); over(m.pool); (m.fords || []).forEach(over); m.gates.forEach(function (g) { over(g); g.side = g.side === 'n' ? 's' : g.side === 's' ? 'n' : g.side; });
    m.bridgeSpot.y = H - 2 - m.bridgeSpot.y; L.gy = H - 1 - L.gy;                                   // a bridge is two tiles high
  }

  /* Soft, cloudy randomness: about -0.5 to 0.5, changing slowly over roughly `size` tiles, and meeting itself around the world. */
  function clouds(seed) {
    function soft(x, y, n, s) {                                              // n bumps around the whole globe
      x = x / W * n; y = y / W * n;
      var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, i1 = (ix + 1) % n;
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); s += seed * 57;
      var a = G.hash(ix, iy, s), b = G.hash(i1, iy, s), c = G.hash(ix, iy + 1, s), d = G.hash(i1, iy + 1, s);
      return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
    }
    return function (x, y, size, s) { var n = Math.max(3, Math.round(W / size)); return soft(x, y, n, s) * 0.6 + soft(x, y + 31, n * 2, s + 1) * 0.27 + soft(x, y + 47, n * 4, s + 2) * 0.13 - 0.5; };
  }
  function sq(v) { return v * v; }
  function oval(x, y, o) { return Math.sqrt(sq(G.dx(o.x, x) / o.rx) + sq((y - o.y) / o.ry)); }       // 0 in the middle, 1 on the edge
  function kindAt(L, x, y) { var k = at(x, y); return k < N ? L.t[k] : -1; }

  /* Where the big things lie. Walking from the garden toward the woods one comes to the sea; the other way, over the meadow, to the
     steppe; and beyond sea and steppe, home again. The river and the woods each pick a side, so there are four kinds of valley. */
  function plan(seed) {
    if (W !== C.W || H !== C.H) allocate(C.W, C.H);
    seed = Math.abs(Math.floor(seed || 0)) % 1000003;
    var r = G.seeded(seed * 7 + 3), L = { r: r, cloud: clouds(seed), t: new Uint8Array(N), nodes: [] };
    function b(lo, hi) { return lo + r() * (hi - lo); }
    L.between = b;
    L.lay = layOf(seed); L.river = r() < 0.5 ? -1 : 1; L.woods = L.lay.woods = r() < 0.5 ? -1 : 1; L.warm = r() < 0.5 ? -1 : 1;       // -1 west, 1 east
    L.gx = Math.round(W / 2 - L.river * 2.6 + b(-1.2, 1.2)); L.gy = Math.round(b(38.6, 41.4));
    L.camp = { x: L.gx, y: L.gy + 1 };
    L.riverX = L.gx + L.river * 16;
    L.tarn = { x: L.riverX + L.river * b(-9, 9), y: b(8, 9.6), rx: b(2.4, 3.6), ry: b(1.7, 2.3) };
    L.lake = { x: W / 2 - L.warm * b(3, 9), y: b(69.5, 71.5), rx: b(26, 33), ry: b(8.5, 10.5) };
    L.bay = { x: L.lake.x - L.warm * b(16, 26), y: b(61, 65), rx: b(7, 11), ry: b(3.6, 5.4) };
    L.valleys = [[b(24, 54), b(4, 8), b(2.6, 4)], [b(90, 120), b(4, 8), b(2.6, 4)], [b(58, 84), b(1, 5), b(3, 5)]];
    L.lean = b(-0.42, 0.42); L.lean2 = b(-0.42, 0.42); L.lean3 = b(-0.3, 0.3);
    L.sea = { x: around(L, b(63, 69)), y: b(35, 45), rx: b(13, 17), ry: b(18, 23) };
    L.steppe = around(L, -b(52, 56));
    L.flow = flow(L);
    return L;
  }
  function around(L, u) { return ((L.gx + L.woods * Math.round(u)) % W + W) % W; }                   // so many tiles from the garden, toward the woods if above 0
  /* The line the river takes: a smooth curve through a few knots, straight only where the bridge will stand.
     Gives how far every tile is from it. */
  function flow(L) {
    var b = L.between, s = L.river, x0 = L.riverX, gy = L.gy, up = b(-7, 5), low = b(-9, 3), wave = b(0, 6), out = new Float32Array(N).fill(99), line = [], x, y, i, k, d, dy;
    var knots = [[L.tarn.y - 6, L.tarn.x], [L.tarn.y, L.tarn.x], [gy - 21, x0 + s * b(-3, 7)], [gy - 14, x0 + s * up], [gy - 7, x0 + s * b(0.2, 1.8)], [gy - 2, x0], [gy + 3, x0],
      [gy + 8, x0 + s * b(0, 2.2)], [gy + 15, x0 + s * low], [gy + 21, x0 + s * (low * 0.4 + b(-5, 5))], [H - 10, x0 - s * b(0, 9)], [H, x0 - s * 6]];
    function curve(y) {
      for (var i = 1; i < knots.length - 1 && y > knots[i][0]; ) i++;
      var p = knots[i - 1], q = knots[i], o = knots[i - 2] || p, z = knots[i + 1] || q, w = q[0] - p[0], u = (y - p[0]) / w, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * p[1] + (u3 - 2 * u2 + u) * w * (q[1] - o[1]) / (q[0] - o[0]) + (3 * u2 - 2 * u3) * q[1] + (u3 - u2) * w * (z[1] - p[1]) / (z[0] - p[0]);
    }
    for (y = L.tarn.y; y < L.lake.y; y += 0.12) line.push([curve(y) + Math.sin(y / 2.4 + wave) * 1.2 * G.clamp((Math.abs(y - gy - 0.5) - 6) / 6, 0, 1), y]);
    for (y = 0; y < H; y++) for (x = x0 - 32; x < x0 + 32; x++) {
      if (y >= gy - 2 && y <= gy + 3) { out[y * W + x] = Math.abs(x - x0); continue; }
      for (d = 9801, i = Math.max(0, Math.floor((y - 5 - L.tarn.y) / 0.12)), k = Math.min(line.length, i + 84); i < k; i++) { dy = line[i][1] - y; d = Math.min(d, sq(line[i][0] - x) + dy * dy); }
      out[y * W + x] = Math.sqrt(d);
    }
    return out;
  }

  /* The kind of ground at every tile. */
  function paint(L) {
    for (var k = 0; k < N; k++) L.t[k] = groundAt(L, k, colOf[k], rowOf[k]);
  }
  function groundAt(L, k, x, y) {
    var c = L.cloud, u = G.dx(L.gx, x) * L.woods, t = plainAt(L, x, y, u), flow = L.flow[k], tarn = oval(x, y, L.tarn) + c(x, y, 4, 111) * 0.5;
    var rise = crest(L, x, Math.abs(u)) - y + c(x, y, 8, 61) * 9, cold = Math.min(y - 2.6 - c(x, 3, 9, 201) * 7, H - 3.6 - y - c(x, 40, 9, 211) * 7), lake, sea;
    if (rise > 0) t = flow < 2.9 + c(x, y, 4, 121) * 1.6 || tarn < 1.8 ? T.GRAVEL : T.CLIFF;          // the river has cut a gorge one can walk up
    else if (rise > -5 - c(x, y, 8, 71) * 11 || cold < 2.5 + c(x, y, 6, 221) * 7) t = T.GRAVEL;        // foothills, and bare ground before the ice
    if (y > L.gy + 12 && Math.abs(u) < 48) {
      lake = Math.max(1 - sq(oval(x, y, L.lake)), 0.8 - 0.8 * sq(oval(x, y, L.bay))) + c(x, y, 10, 81) * 1.5;
      lake -= Math.max(0, 1.25 - Math.sqrt(sq((x - W / 2 - L.warm * 49) / 17) + sq((y - H + 1) / 14))) * 2.4;       // the warm corner stays dry
      if (lake > 0) t = lake > 0.2 ? T.DEEP : T.SHALLOW; else if (lake > -0.34 - c(x, y, 8, 91) * 1.1) t = T.SAND;
    }
    sea = 1 - sq(oval(x, y, L.sea)) + c(x, y, 13, 181) * 1.5 + c(x, y, 5, 191) * 0.5;
    if (sea > 0) t = sea > 0.17 ? T.DEEP : T.SHALLOW; else if (sea > -0.24 - c(x, y, 9, 231) * 0.9) t = T.SAND;
    if (cold < 0 || y === 0 || y === H - 1) t = T.ICE;
    if (flow < 0.72 || tarn < 0.7) return T.DEEP;
    return (flow < 1.55 || tarn < 1.1) && t !== T.DEEP ? T.SHALLOW : t;
  }
  /* How far down the mountains reach, with valleys cut into them. Beyond woods and meadow the range runs out. */
  function crest(L, x, away) {
    var h = L.valleys.reduce(function (h, v) { return h - v[1] * Math.exp(-sq(G.dx(v[0], x) / v[2])); }, 12.4 + L.cloud(x, 1, 18, 11) * 13 - 12 * sq(G.clamp((away - 38) / 20, 0, 1)));
    if (L.lay.range === 'high') h += 7; return Math.min(h, L.gy - 16) - 34 * (1 - G.rangeAt(L.lay, G.dx(L.gx, x)));
  }
  /* What lies between ice and ice: woods to one side, meadow and then dry steppe to the other, open grass with a few copses in the middle. */
  function plainAt(L, x, y, u) {
    var c = L.cloud, v = y - L.gy, near = Math.sqrt(sq(G.dx(L.gx, x) / 12) + sq(v / 9)), n = c(x, y, 14, 21) * 4.4, dry = (17 - Math.abs(G.dx(L.steppe, x)) + v * L.lean3) / 7 + c(x, y, 12, 241) * 3.6;
    var wood = Math.min((u + v * L.lean - 17) / 9, (51 - u) / 7) + c(x, y, 13, 1) * 4.4, mead = (v * L.lean2 - u - 15.5) / 9 + n;
    if (wood > 0 && wood >= mead && near > 1.35) return wood > 0.4 && c(x, y, 7.5, 41) > 0.2 ? T.GRASS : T.WOODS;
    if (dry > 0) return c(x, y, 6, 251) > 0.24 ? T.GRAVEL : c(x, y, 9, 261) > 0.22 ? T.MEADOW : T.DRY;
    if (mead > 0 && u < 0) return c(x, y, 7, 51) > 0.21 ? T.GRASS : T.MEADOW;
    return near > 1.4 && c(x, y, 6.5, 31) > 0.17 ? T.WOODS : T.GRASS;
  }

  /* The walled garden: its hedge, a gate on every side, and the little pool. */
  function garden(L) {
    var gx = L.gx, gy = L.gy, c = L.cloud, x, y, a, out, hedge = [], turn = L.r() < 0.5 ? -1 : 1;
    for (y = gy - 11; y <= gy + 11; y++) for (x = gx - 14; x <= gx + 14; x++) {
      a = Math.atan2(y - gy, x - gx); out = 1 + c(Math.cos(a) * 9 + 20, Math.sin(a) * 9 + 20, 6, 101) * 0.22;
      if (sq((x - gx) / 11.6) + sq((y - gy) / 8.6) < out * out) L.t[y * W + x] = T.GARDEN; else if (sq((x - gx) / 14.4) + sq((y - gy) / 11.4) < 1) clearLand(L, x, y);
    }
    for (y = gy - 13; y <= gy + 13; y++) for (x = gx - 16; x <= gx + 16; x++) if (L.t[y * W + x] !== T.GARDEN && beside(L, x, y, T.GARDEN)) hedge.push(y * W + x);
    hedge.forEach(function (k) { L.t[k] = T.HEDGE; });
    L.turn = turn;                                                                                 // the north gate is on this side, the old tree on the other
    L.gates = [gate(L, gx + turn * 5, gy, 'n'), gate(L, gx, gy, 'e'), gate(L, gx + Math.round(L.between(-3, 3)), gy, 's'), gate(L, gx, gy, 'w')];
    pool(L);
  }
  function clearLand(L, x, y) { var k = y * W + x, t = L.t[k]; if (wet(t) ? L.flow[k] >= 1.55 : t !== T.MEADOW) L.t[k] = T.GRASS; }
  function beside(L, x, y, kind) {
    for (var d = at(x, y) * 8, m = d + 8; d < m; d++) if (next[d] < N && L.t[next[d]] === kind) return true;
    return false;
  }
  function gate(L, x, y, side) {                                              // three wide, straight through the hedge
    var across = side === 'n' || side === 's', dir = side === 'n' || side === 'w' ? -1 : 1, i, k, px, py, line = 0;
    for (i = -1; i <= 1; i++) for (k = 5; k < 15; k++) {
      px = across ? x + i : x + dir * k; py = across ? y + dir * k : y + i;
      if (L.t[py * W + px] === T.HEDGE) { L.t[py * W + px] = T.GARDEN; if (i === 0) line = k; }
    }
    return across ? { x: x, y: y + dir * line, side: side } : { x: x + dir * line, y: y, side: side };
  }
  function pool(L) {
    var places = [[-7.6, 4.2], [7.6, 4.2], [-L.turn * 8, -3.4]], p = places[Math.floor(L.r() * 3)], x, y, d;
    var o = { x: L.gx + p[0], y: L.gy + p[1], rx: L.between(2.1, 2.6), ry: L.between(1.5, 1.8) };
    for (y = Math.floor(o.y - 3); y <= o.y + 3; y++) for (x = Math.floor(o.x - 4); x <= o.x + 4; x++) {
      d = oval(x, y, o) + L.cloud(x, y, 3, 131) * 0.4;
      if (d < 1 && kindAt(L, x, y) === T.GARDEN && !beside(L, x, y, T.HEDGE)) L.t[y * W + x] = d < 0.35 ? T.DEEP : T.SHALLOW;
    }
    L.pool = { x: Math.round(o.x), y: Math.round(o.y) };
  }

  /* Two places to wade across, one up the river and one down, and the place for a bridge by the garden gate. */
  function crossings(L) {
    var gate = L.gates[L.river > 0 ? 1 : 3], x = L.riverX, y, dx;
    L.bridge = { x: L.river > 0 ? x - 1 : x - 2, y: gate.y };
    for (y = gate.y - 1; y <= gate.y + 2; y++) for (dx = -5; dx <= 5; dx++) if (Math.abs(dx) > 1 && (wet(kindAt(L, x + dx, y)) || kindAt(L, x + dx, y) === T.CLIFF)) L.t[y * W + x + dx] = T.GRASS;
    L.fords = [ford(L, L.gy - 18, L.gy - 10), ford(L, L.gy + 11, L.gy + 19)];
  }
  function ford(L, y0, y1) {
    var best = null, y, x, a, b, k, i, score;
    for (y = y0; y <= y1; y++) {
      for (a = -1, b = -1, x = L.riverX - 30; x < L.riverX + 30; x++) if (L.flow[y * W + x] < 1.55) { if (a < 0) a = x; b = x; }
      score = Math.abs(b - a - 2) * 2 + Math.abs(y - (y0 + y1) / 2) * 0.3;
      for (i = 1; i <= 3; i++) score += (badBank(L, a - i, y) + badBank(L, b + i, y)) * 3;
      if (!best || score < best.score) best = { score: score, y: y, a: a, b: b };
    }
    for (y = best.y - 1; y <= best.y + 1; y++) for (x = best.a - 3; x <= best.b + 3; x++) {
      k = y * W + x;
      if (L.t[k] === T.DEEP || L.flow[k] < 1.55) L.t[k] = T.SHALLOW; else if (wet(L.t[k]) || L.t[k] === T.CLIFF || (L.flow[k] < 2.7 && y === best.y)) L.t[k] = T.SAND;
    }
    return { x: Math.round((best.a + best.b) / 2), y: best.y };
  }
  function badBank(L, x, y) { var t = kindAt(L, x, y); return PACE[t] === 0 || t === T.SHALLOW ? 1 : 0; }

  /* Small surprises further out: ponds, rocky tors, tall mesas and an oasis in the steppe, islands in the sea and one in the lake. */
  function hollows(L) {
    var b = L.between, i, PLAINS = [T.WOODS, T.MEADOW, T.GRASS], p;
    function some(n, kinds, size, rings, salt) { for (var i = 0; i < n; i++) if ((p = lonely(L, size + 3, kinds))) blob(L, { x: p.x, y: p.y, rx: b(size * 0.7, size * 1.1), ry: b(size * 0.5, size * 0.8) }, rings, salt); }
    some(3, PLAINS, 3, [[0.62, T.DEEP], [1.05, T.SHALLOW]], 141);
    some(L.lay.range === 'far' ? 5 : 3, [T.WOODS, T.MEADOW], 3.6, [[0.42, T.CLIFF], [1.05, T.GRAVEL]], 151); if (L.lay.range === 'far') some(3, [T.WOODS, T.MEADOW, T.GRASS], 5.4, [[0.55, T.CLIFF], [1.1, T.GRAVEL]], 151);          // no range, but hills of bare rock
    some(1, [T.DRY], 4.4, [[0.42, T.DEEP], [0.7, T.SHALLOW], [1.25, T.GRASS]], 171);
    some(5, [T.DRY], 3.4, [[0.62, T.CLIFF], [1.12, T.GRAVEL]], 151);
    L.isles = [];
    for (i = 0; i < 2; i++) chain(L, i);
    islet(L);
  }
  function lonely(L, room, kinds) {                                          // a spot far from the garden with nothing but plain land about
    for (var tries = 0; tries < 300; tries++) {
      var x = Math.floor(L.between(0, W)), y = Math.floor(L.between(20, H - 14)), ok = G.dist(x, y, L.camp.x, L.camp.y) > 22 && kinds.indexOf(L.t[y * W + x]) >= 0, dx, dy, t;
      for (dy = -room; dy <= room && ok; dy += 2) for (dx = -room; dx <= room && ok; dx += 2) { t = kindAt(L, G.wrapX(x + Math.round(dx)), Math.round(y + dy)); ok = t === T.GRASS || t === T.MEADOW || t === T.WOODS || t === T.DRY; }
      if (ok) return { x: x, y: y };
    }
    return null;
  }
  function blob(L, o, rings, salt, afloat) {                                 // afloat: only ever drawn over water
    for (var y = Math.floor(o.y - o.ry * 1.7 - 2); y <= o.y + o.ry * 1.7 + 2; y++) for (var x = Math.floor(o.x - o.rx * 1.7 - 2); x <= o.x + o.rx * 1.7 + 2; x++) {
      var k = at(x, y), d = oval(G.wrapX(x), y, o) + L.cloud(G.wrapX(x), y, 4, salt) * 0.55, i;
      if (k < N && y > 0 && y < H - 1 && (!afloat || wet(L.t[k]))) for (i = 0; i < rings.length; i++) if (d < rings[i][0]) { L.t[k] = rings[i][1]; break; }
    }
  }
  /* A string of islands from one shore of the sea to the other, with shallows between them: one can wade across the whole sea. */
  function chain(L, n) {
    var b = L.between, y = Math.round(L.sea.y + (n ? -1 : 1) * b(5, 12)), x0 = 0, x1 = 0, i, steps, last, isle;
    function water(i) { return wet(kindAt(L, G.wrapX(L.sea.x + i), y)); }
    if (!water(0)) return;
    while (x0 > -30 && (water(x0 - 1) || water(x0 - 2))) x0--;
    while (x1 < 30 && (water(x1 + 1) || water(x1 + 2))) x1++;
    if (x1 - x0 < 14) return;
    steps = Math.max(2, Math.round((x1 - x0) / 9)); last = { x: G.wrapX(L.sea.x + x0 - 1), y: y };
    for (i = 1; i <= steps; i++) {
      isle = { x: G.wrapX(L.sea.x + Math.round(x0 + (x1 - x0) * i / (steps + 1))), y: Math.round(y + b(-5, 5)), rx: b(2, 3.6), ry: b(1.6, 2.6) };
      if (!wet(kindAt(L, isle.x, isle.y))) continue;
      blob(L, isle, [[0.6, L.r() < 0.4 ? T.WOODS : T.GRASS], [0.85, T.GRASS], [1.12, T.SAND], [1.55, T.SHALLOW]], 161, true);
      L.isles.push(isle); shoals(L, last, isle); last = isle;
    }
    shoals(L, last, { x: G.wrapX(L.sea.x + x1 + 1), y: y });
  }
  function shoals(L, p, q) {                                                 // a wandering line of shallow water, two tiles wide
    var dx = G.dx(p.x, q.x), dy = q.y - p.y, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2), i, x, y;
    for (i = 0; i <= n; i++) { x = Math.round(p.x + dx * i / n); y = Math.round(p.y + dy * i / n + Math.sin(i * 0.4) * 0.8 * Math.sin(3.14 * i / n)); shoal(L, x, y); shoal(L, x + 1, y); shoal(L, x, y + 1); }
  }
  function shoal(L, x, y) { var k = at(x, y); if (k < N && L.t[k] === T.DEEP) L.t[k] = T.SHALLOW; }
  function islet(L) {
    var land = near(L, function (t) { return !wet(t); }), list = [], x, y, k, p, best = 1e9, q = null;
    for (y = L.gy + 20; y < H - 5; y++) for (x = 44; x < W - 44; x++) if (land[y * W + x] >= 5 && land[y * W + x] <= 7) list.push({ x: x, y: y });
    if (!list.length) return;
    p = list[Math.floor(L.r() * list.length)];
    for (k = 0; k < N; k++) if (land[k] === 0 && L.t[k] !== T.ICE && line(k, p.x, p.y) < best) { best = line(k, p.x, p.y); q = spot(k); }
    blob(L, { x: p.x, y: p.y, rx: L.between(2.2, 3), ry: L.between(1.6, 2.1) }, [[0.75, T.GRASS], [1.05, T.SAND], [1.6, T.SHALLOW]], 161, true);
    if (q) shoals(L, p, q);
  }

  /* How far each tile is from the nearest one of some kind, in steps, up to 40. */
  function near(L, test) {
    var out = new Uint8Array(N + 1).fill(40), q = [], n, k, d;
    for (k = 0; k < N; k++) if (test(L.t[k], k)) { out[k] = 0; q.push(k); }
    for (n = 0; n < q.length; n++) { k = q[n]; if (out[k] < 39) for (d = k * 8; d < k * 8 + 8; d++) if (next[d] < N && out[next[d]] === 40) { out[next[d]] = out[k] + 1; q.push(next[d]); } }
    return out;
  }

  /* Single stray tiles look like mistakes: they take the look of their neighbors. */
  function tidy(L) {
    var pass, was, k, n, i, c, t, best, count;
    function same(a, t) { return a.filter(function (q) { return q === t; }).length; }
    for (pass = 0; pass < 2; pass++) for (was = L.t.slice(), k = W; k < N - W; k++) {
      t = was[k];
      if (t === T.GARDEN || t === T.HEDGE || L.flow[k] < 1.55) continue;
      n = [was[next[k * 8]], was[next[k * 8 + 1]], was[next[k * 8 + 2]], was[next[k * 8 + 3]]];
      if (n.indexOf(t) >= 0) continue;
      for (best = t, count = 0, i = 0; i < 4; i++) { c = same(n, n[i]); if (c > count && n[i] !== T.HEDGE && n[i] !== T.GARDEN) { count = c; best = n[i]; } }
      L.t[k] = best;
    }
  }

  /* Every piece of walkable land must hang together. Scraps are filled in; anything bigger gets a way through. */
  function joinUp(L) {
    for (var pass = 0; pass < 8; pass++) {
      var all = pieces(L), i;
      if (all.list.length < 2) return;
      for (i = 0; i < all.list.length; i++) if (i !== all.main) { if (all.list[i].length < 9) fillIn(L, all.list[i]); else breakThrough(L, all.list[i], all.of, all.main); }
    }
  }
  function pieces(L) {
    var of = new Int16Array(N + 1).fill(-1), list = [], k, q, n, d, j;
    for (k = 0; k < N; k++) if (of[k] < 0 && PACE[L.t[k]] > 0) {
      of[k] = list.length; q = [k];
      for (n = 0; n < q.length; n++) for (d = 0; d < 4; d++) { j = next[q[n] * 8 + d]; if (j < N && of[j] < 0 && PACE[L.t[j]] > 0) { of[j] = list.length; q.push(j); } }
      list.push(q);
    }
    return { of: of, list: list, main: of[L.camp.y * W + L.camp.x] };
  }
  function fillIn(L, scrap) {
    var rock = scrap.some(function (k) { return beside(L, colOf[k], rowOf[k], T.CLIFF); });
    scrap.forEach(function (k) { L.t[k] = rock ? T.CLIFF : T.DEEP; });
  }
  function open(L, k) { if (PACE[L.t[k]] === 0) L.t[k] = L.t[k] === T.DEEP ? T.SHALLOW : T.GRAVEL; }
  function breakThrough(L, land, of, main) {                                 // the shortest way to the rest of the world
    var back = new Int32Array(N + 1).fill(-2), q = land.slice(), n, k, d, j;
    q.forEach(function (k) { back[k] = -1; });
    for (n = 0; n < q.length; n++) {
      k = q[n];
      if (of[k] === main) { for (; k >= 0; k = back[k]) open(L, k); return; }
      for (d = 0; d < 4; d++) { j = next[k * 8 + d]; if (j === N || back[j] !== -2 || L.t[j] === T.HEDGE) continue; back[j] = k; q.push(j); }
    }
  }

  /* All the way around the world: the easiest walk from the camp eastward until it comes home from the west. Whatever is in its way
     (deep water, rock, or a tree that closes a gap) is opened. Counted on a map laid out twice, side by side. */
  function wayRound(L) {
    var w2 = W * 2, best = new Float32Array(w2 * H).fill(1e9), back = new Int32Array(w2 * H).fill(-1), shelves = [], start = L.camp.y * w2 + L.camp.x, goal = start + W, c, n, i, k, d, j, x, y, opened = 0, go = [1, -1, w2, -w2], solid = {};
    L.nodes.forEach(function (q) { if (G.NODE[q.k].solid) { solid[q.y * W + q.x] = q; if (q.k === 'oldtree') solid[q.y * W + q.x + 1] = q; } });
    function toll(k) { var t = L.t[k]; return solid[k] ? 40 : t === T.HEDGE ? 999 : PACE[t] === 0 ? 120 : t === T.ICE ? 3 : t === T.SHALLOW ? 2 : 1; }      // opening something is the last resort
    best[start] = 0; shelves[0] = [start];
    for (c = 0; c < shelves.length && best[goal] > c; c++) for (n = 0; shelves[c] && n < shelves[c].length; n++) {
      i = shelves[c][n]; x = i % w2; y = (i - x) / w2;
      if (best[i] < c) continue;
      for (d = 0; d < 4; d++) {
        j = i + go[d];
        if (j < 0 || j >= best.length || (d === 0 && x === w2 - 1) || (d === 1 && x === 0)) continue;
        k = c + toll(d < 2 ? y * W + (x + go[d]) % W : (y + (d === 2 ? 1 : -1)) * W + x % W);
        if (k < best[j]) { best[j] = k; back[j] = i; (shelves[k] || (shelves[k] = [])).push(j); }
      }
    }
    for (i = goal; i >= 0 && i !== start; i = back[i]) {
      k = Math.floor(i / w2) * W + i % w2 % W;
      if (solid[k]) { remove(L, solid[k]); delete solid[k]; opened++; }
      if (PACE[L.t[k]] === 0) { open(L, k); opened++; }
    }
    return opened;
  }

  /* ---- what grows and lies there ---- */
  function plant(L) {
    survey(L); inTheGarden(L); aroundTheGarden(L); inTheWarmCorner(L); inTheWoods(L); onTheMeadow(L); onTheGrass(L); underTheMountains(L); byTheWater(L); inTheSteppe(L); onTheIslands(L);
  }
  function survey(L) {
    var c = L.camp, b = L.bridge, k;
    L.taken = new Uint8Array(N + 1); L.tight = new Uint8Array(N + 1); L.keep = new Uint8Array(N + 1);        // keep: 1 nothing solid here, 2 nothing at all
    L.toWater = near(L, function (t, k) { return wet(t) && line(k, L.gx, L.gy) > 10; });
    L.toRock = near(L, function (t) { return t === T.CLIFF; });
    L.toHedge = near(L, function (t) { return t === T.HEDGE; });
    L.toOpen = near(L, function (t) { return t !== T.WOODS; });
    L.away = new Uint8Array(N + 1); for (k = 0; k < N; k++) L.away[k] = Math.round(line(k, c.x, c.y));
    L.walk = walkAll([at(c.x, c.y)], new Float32Array(N + 1), null);
    keepClear(L, c.x - 5, c.y - 4, c.x + 5, c.y + 4, 2);
    L.gates.forEach(function (g) {
      var dx = g.side === 'e' ? 1 : g.side === 'w' ? -1 : 0, dy = g.side === 's' ? 1 : g.side === 'n' ? -1 : 0, i, n = 24;
      for (i = 0; i <= n; i++) { var x = Math.round(g.x + (c.x - g.x) * i / n), y = Math.round(g.y + (c.y - g.y) * i / n); keepClear(L, x - 1, y - 1, x + 1, y + 1, 2); }
      for (i = 1; i <= 5; i++) { x = g.x + dx * i; y = g.y + dy * i; keepClear(L, x - 2, y - 2, x + 2, y + 2, 1); keepClear(L, x - (dy ? 1 : 0), y - (dx ? 1 : 0), x + (dy ? 1 : 0), y + (dx ? 1 : 0), 2); }
    });
    keepClear(L, b.x - 4, b.y - 2, b.x + 7, b.y + 3, 1); keepClear(L, b.x - 3, b.y, b.x + 6, b.y + 1, 2);
    L.fords.forEach(function (f) { keepClear(L, f.x - 5, f.y - 2, f.x + 5, f.y + 2, 1); keepClear(L, f.x - 4, f.y - 1, f.x + 4, f.y + 1, 2); });
    for (k = 0; k < N; k++) { if (L.toHedge[k] <= 2 && L.toWater[k] <= 2 && L.keep[k] < 1) L.keep[k] = 1; if (L.t[k] === T.ICE) L.keep[k] = 2; }
  }
  function keepClear(L, x0, y0, x1, y1, how) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) L.keep[at(x, y)] = Math.max(how, L.keep[at(x, y)]); }

  function fits(L, k, i) {
    var def = G.NODE[k], t = L.t[i];
    if (i >= N || rowOf[i] < 1 || rowOf[i] > H - 2 || L.taken[i] || L.keep[i] > (def.solid ? 0 : 1)) return false;
    return def.solid ? !L.tight[i] && PACE[t] > 0 && !wet(t) : def.water ? wet(t) : PACE[t] > 0;
  }
  function put(L, k, i) {
    if (!fits(L, k, i)) return false;
    var def = G.NODE[k], share = L.t[i] === T.GARDEN ? 1 : 0.6 + 0.4 * L.r(), n = { id: 0, k: k, x: colOf[i], y: rowOf[i], v: cents(L.r()), have: {}, cut: 0 }, item;
    for (item in def.gives) n.have[item] = def.once ? G.held(n, item) : def.gives[item].grow ? Math.max(1, Math.round(def.gives[item].max * share)) : def.gives[item].max;
    L.nodes.push(n); L.taken[i] = 1; if (k === 'oldtree') L.taken[i + 1] = 1;
    crowd(L, n);
    return true;
  }
  function crowd(L, n) {                                                     // nothing solid may stand right beside something solid
    if (!G.NODE[n.k].solid) return;
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= (n.k === 'oldtree' ? 2 : 1); dx++) L.tight[at(n.x + dx, n.y + dy)] = 1;
  }
  function remove(L, n) {
    L.nodes.splice(L.nodes.indexOf(n), 1); L.taken[at(n.x, n.y)] = 0; if (n.k === 'oldtree') L.taken[at(n.x + 1, n.y)] = 0;
    L.tight.fill(0); L.nodes.forEach(function (q) { crowd(L, q); });
  }

  /* Tests for places: does this tile of the land suit? */
  function on() { var a = [].slice.call(arguments); return function (L, k) { return a.indexOf(L.t[k]) >= 0; }; }
  var GRASSY = on(T.GRASS, T.MEADOW), WOODY = on(T.WOODS), GOLDEN = on(T.MEADOW), PLAIN = on(T.GRASS), STONY = on(T.GRAVEL), SANDY = on(T.SAND), PARCHED = on(T.DRY), GREEN = on(T.GARDEN), WILD = on(T.GRASS, T.MEADOW, T.WOODS), LAND = on(T.GRASS, T.MEADOW, T.WOODS, T.SAND, T.GRAVEL, T.DRY), WADE = on(T.SHALLOW);
  function both(a, b) { return function (L, k) { return a(L, k) && b(L, k); }; }

  /* A group of one kind, or of several mixed: thick in the middle, looser toward its edge, and usually longer than wide. */
  function patch(L, kinds, x, y, n, size, where) {
    var turn = L.r() * 6.283, long = 1 + L.r() * 0.7, c = Math.cos(turn), s = Math.sin(turn), done = 0, tries = n * 18, u, v, k;
    if (typeof kinds === 'string') kinds = [kinds];
    while (done < n && tries--) {
      u = (L.r() + L.r() - 1) * size * long; v = (L.r() + L.r() - 1) * size / long;
      k = at(Math.round(x + u * c - v * s), Math.round(y + u * s + v * c));
      if ((!where || where(L, k)) && put(L, kinds[Math.floor(L.r() * kinds.length)], k)) done++;
    }
    return done;
  }
  /* Up to n places that pass a test, well apart from one another. */
  function places(L, n, gap, where) {
    var all = [], out = [], k, tries, p;
    for (k = W; k < N - W; k++) if (where(L, k)) all.push(k);
    for (tries = 0; tries < 400 && out.length < n && all.length; tries++) {
      p = all[Math.floor(L.r() * all.length)];
      if (tries % 60 === 59) gap *= 0.75;
      if (out.every(function (q) { return line(p, q.x, q.y) >= gap; })) out.push(spot(p));
    }
    return out;
  }
  function patches(L, kinds, count, n0, n1, size, gap, where, middle) {
    places(L, count, gap, middle || where).forEach(function (p) { patch(L, kinds, p.x, p.y, n0 + Math.floor(L.r() * (n1 - n0 + 1)), size, where); });
  }
  /* The best of all tiles in a box, for things that need a good place more than a random one. */
  function placeBest(L, k, x0, y0, x1, y1, where, score) {
    var best = -1, top = -1e9, x, y, s, i;
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = at(x, y); if (!fits(L, k, i) || !where(L, i)) continue; s = score(colOf[i], y, i) + L.r(); if (s > top) { top = s; best = i; } }
    return best >= 0 && put(L, k, best);
  }
  function mix(L, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(L.r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* The garden feeds two people through the first year, so nothing in here is left to chance. */
  function inTheGarden(L) {
    var gx = L.gx, gy = L.gy, x0 = gx - 12, x1 = gx + 12, y0 = gy - 9, y1 = gy + 9, i;
    put(L, 'oldtree', at(L.turn > 0 ? gx - 3 : gx + 2, gy - 6));
    function byPool(c) { return Math.min(8, G.dist(gx + c[0], gy + c[1], L.pool.x, L.pool.y)); }
    var corners = mix(L, [[-7.5, -4], [7.5, -4], [-7.5, 4.5], [7.5, 4.5]]).sort(function (a, b) { return byPool(b) - byPool(a); });       // the corner by the pool comes last
    function roomy(x, y) { return L.nodes.reduce(function (d, n) { return G.NODE[n.k].solid ? Math.min(d, G.dist(x, y, n.x, n.y)) : d; }, 9); }
    function shore(x, y) { return G.dist(x, y, L.pool.x, L.pool.y) < 4 ? -9 : 0; }
    function tree(k, c) { placeBest(L, k, x0, y0, x1, y1, GREEN, function (x, y) { return Math.min(3.2, roomy(x, y)) * 4 - G.dist(x, y, gx + c[0], gy + c[1]) * 0.9 + shore(x, y); }); }
    for (i = 0; i < 4; i++) tree('figtree', corners[0]);
    for (i = 0; i < 4; i++) tree('appletree', corners[1]);
    for (i = 0; i < 9; i++) placeBest(L, 'berrybush', x0, y0, x1, y1, GREEN, function (x, y, k) { return (L.toHedge[k] === 1 ? 3 : 0) + Math.min(4, roomy(x, y)) * 1.5 + shore(x, y); });
    for (i = 0; i < 6; i++) placeBest(L, 'reeds', L.pool.x - 4, L.pool.y - 3, L.pool.x + 4, L.pool.y + 3, on(T.SHALLOW, T.GARDEN), function (x, y, k) { return L.t[k] === T.SHALLOW ? 3 : beside(L, x, y, T.SHALLOW) ? 1.5 : -9; });
    function bed(k, c, n) { patch(L, k, gx + c[0], gy + c[1], n, 3.4, GREEN); }
    bed('tallgrass', corners[2], 4); bed('flowers', corners[2], 3); bed('flowers', corners[0], 3); bed('herbs', corners[1], 3); bed('tallgrass', corners[3], 3); bed('flowers', [0, -7], 3); bed('herbs', corners[3], 2);
  }

  /* Everything the first ideas need lies within a short walk of the gates, on this side of the river. */
  function aroundTheGarden(L) {
    var c = L.camp, used = [];
    function close(L, k) { return L.keep[k] === 0 && L.toHedge[k] > 1 && L.walk[k] < 21 && G.dist(colOf[k], rowOf[k], c.x, c.y) < 15 && L.t[k] !== T.GARDEN && L.t[k] !== T.SHALLOW; }
    function group(want, build) {                                            // the best free corner for it
      var best = null, top = -1e9, tries, x, y, s;
      for (tries = 0; tries < 500; tries++) {
        x = c.x + Math.round(L.between(-15, 15)); y = c.y + Math.round(L.between(-15, 15));
        if (!close(L, at(x, y))) continue;
        s = want(x - c.x, y - c.y) - L.walk[at(x, y)] * 0.25 + L.r() * 4;
        used.forEach(function (q) { s -= Math.max(0, 8 - G.dist(x, y, q[0], q[1])) * 1.6; });
        if (s > top) { top = s; best = [x, y]; }
      }
      if (best) { used.push(best); build(best[0], best[1]); }
    }
    group(function (dx, dy) { return -dy * 0.5; }, function (x, y) { patch(L, 'rocks', x, y, 4, 3, close); patch(L, 'flintbed', x, y, 3, 2.6, close); });
    group(function (dx) { return dx * L.woods * 0.5; }, function (x, y) { patch(L, 'oak', x, y, 4, 3.4, close); patch(L, 'pine', x, y, 4, 3.6, close); patch(L, 'hazel', x, y, 1, 3, close); });
    group(function (dx) { return -dx * L.woods * 0.5; }, function (x, y) { patch(L, 'wildgrain', x, y, 6, 2.6, close); patch(L, 'tallgrass', x, y, 4, 3.4, close); });
    group(function () { return 0; }, function (x, y) { patch(L, 'rootpatch', x, y, 3, 2, close); patch(L, 'flowers', x, y, 4, 3, close); patch(L, 'berrybush', x, y, 2, 3, close); });
    // the river bank: fish, clay and reeds
    function bank(L, k) { return L.toWater[k] === 1 && L.toHedge[k] > 0 && G.dist(colOf[k], rowOf[k], c.x, c.y) < 16 && L.walk[k] < 24 && !wet(L.t[k]); }
    function edge(L, k) { return L.t[k] === T.SHALLOW && L.flow[k] < 2 && G.dist(colOf[k], rowOf[k], c.x, c.y) < 16 && L.walk[k] < 27; }
    patches(L, 'fishing', 2, 1, 1, 1, 5, edge);
    patches(L, 'claybank', 2, 2, 3, 1.8, 6, bank);
    patches(L, 'reeds', 2, 3, 4, 2, 6, edge);
  }

  function inTheWoods(L) {
    function deep(n) { return function (L, k) { return L.t[k] === T.WOODS && L.toOpen[k] >= n; }; }
    function edge(n) { return function (L, k) { return L.t[k] === T.WOODS && L.toOpen[k] <= n; }; }
    patches(L, 'hive', 8, 1, 1, 1, 10, WOODY, deep(2));
    patches(L, 'hazel', 6, 3, 6, 3.4, 11, function (L, k) { return WILD(L, k) && L.toOpen[k] <= 3; }, edge(2));
    patches(L, 'berrybush', 7, 1, 3, 2.6, 9, WILD, edge(1));
    patches(L, 'mushrooms', 9, 3, 4, 1.7, 7, WOODY, deep(3));
    patches(L, 'herbs', 3, 2, 4, 2, 12, WOODY);
    patches(L, 'nest', 8, 1, 1, 1, 8, WOODY);
    patches(L, 'flowers', 4, 3, 6, 2.4, 9, PLAIN, function (L, k) { return L.t[k] === T.GRASS && L.away[k] > 20 && G.dx(L.gx, colOf[k]) * L.woods > 0; });          // the glades
    mix(L, all(L, WOODY)).forEach(function (k) {
      var deep = Math.min(4, L.toOpen[k]), high = (L.gy - rowOf[k]) / 60 + (L.toRock[k] < 14 ? 0.12 : 0);
      if (L.r() < 0.42 + deep * 0.13) put(L, L.cloud(colOf[k], rowOf[k], 9, 171) + high > 0.02 ? 'pine' : 'oak', k);
    });
  }
  function all(L, where) { var out = [], k; for (k = W; k < N - W; k++) if (where(L, k)) out.push(k); return out; }
  function onTheMeadow(L) {
    patches(L, 'wildgrain', 6, 5, 9, 3, 11, GOLDEN);
    patches(L, 'flaxpatch', 4, 5, 8, 2.6, 13, GOLDEN);
    patches(L, 'flowers', 6, 4, 8, 4, 9, GOLDEN);
    patches(L, 'tallgrass', 6, 4, 7, 3, 9, GRASSY, GOLDEN);
    patches(L, 'rootpatch', 4, 3, 5, 2, 11, GOLDEN);
    patches(L, 'herbs', 5, 3, 4, 2, 11, GOLDEN);
    patches(L, 'oak', 7, 1, 2, 2.6, 9, GOLDEN);
    patches(L, ['appletree', 'berrybush'], 3, 2, 3, 3, 12, GOLDEN);
    patches(L, 'rocks', 3, 1, 3, 2.4, 14, GOLDEN);
  }
  function onTheGrass(L) {
    function out(L, k) { return L.t[k] === T.GRASS && L.toHedge[k] > 2; }
    patches(L, 'tallgrass', 6, 3, 6, 3, 9, out);
    patches(L, 'flowers', 6, 3, 6, 3.4, 9, out);
    patches(L, 'herbs', 2, 2, 3, 2, 12, out);
    patches(L, ['oak', 'oak', 'pine', 'hazel'], 9, 1, 2, 3, 8, out, function (L, k) { return out(L, k) && L.away[k] > 17; });
    patches(L, 'berrybush', 3, 1, 2, 2.4, 12, out);
    patches(L, 'rootpatch', 2, 2, 4, 2, 12, out);
  }
  /* The nearer the peaks, the rarer: rocks and flint lie furthest down, gold in the last corners below the cliffs. */
  function underTheMountains(L) {
    function high(min, max, top) { return function (L, k) { return L.t[k] === T.GRAVEL && L.toRock[k] >= min && L.toRock[k] <= max && rowOf[k] <= top && L.away[k] < 60; }; }
    patches(L, 'goldrock', 5, 1, 1, 1, 12, high(1, 2, 13));
    patches(L, 'ironrock', 5, 1, 2, 2.4, 11, high(1, 3, 17));
    patches(L, 'coalrock', 5, 1, 2, 2.4, 11, high(1, 4, 20));
    patches(L, 'tinrock', 5, 1, 2, 2.4, 11, high(1, 5, 24));
    patches(L, 'copperrock', 6, 1, 2, 2.4, 11, high(2, 9, 30));
    patches(L, 'rocks', 12, 2, 5, 3, 7, STONY);
    patches(L, 'flintbed', 7, 2, 3, 1.8, 11, STONY);
    patches(L, 'pine', 12, 1, 3, 3, 8, on(T.GRAVEL, T.GRASS), STONY);
    patches(L, 'oilseep', 1, 2, 3, 2, 9, high(2, 9, 30));
  }
  function byTheWater(L) {
    function off(L, k) { return L.t[k] === T.SHALLOW && L.toHedge[k] > 4; }
    function south(L, k) { return rowOf[k] > L.gy + 17 && L.away[k] < 45; }
    function lake(L, k) { return off(L, k) && south(L, k) && L.flow[k] > 3; }
    function river(L, k) { return off(L, k) && L.flow[k] < 2 && !south(L, k); }
    function sea(L, k) { return off(L, k) && L.away[k] > 44; }
    function pond(L, k) { return off(L, k) && !south(L, k) && L.flow[k] > 5 && L.away[k] < 60; }
    function edge(L, k) { for (var d = 0; d < 4; d++) if (LAND(L, next[k * 8 + d])) return true; return false; }
    function bank(L, k) { return L.toWater[k] === 1 && LAND(L, k); }
    function beach(L, k) { return L.t[k] === T.SAND && L.toWater[k] <= 2; }
    patches(L, 'fishing', 9, 1, 1, 1, 7, both(lake, edge)); patches(L, 'fishing', 6, 1, 1, 1, 8, both(river, edge)); patches(L, 'fishing', 7, 1, 1, 1, 10, both(sea, edge));
    patches(L, 'reeds', 6, 5, 9, 3, 11, off, lake); patches(L, 'reeds', 5, 3, 5, 2, 10, off, river); patches(L, 'reeds', 3, 3, 5, 2, 10, off, pond); patches(L, 'reeds', 3, 4, 7, 3, 14, off, sea);
    patches(L, 'claybank', 6, 2, 3, 2, 12, bank);
    patches(L, 'sandbar', 9, 2, 4, 2.4, 9, SANDY);
    patches(L, 'shells', 9, 2, 4, 2.4, 9, SANDY, beach);
    patches(L, 'nest', 6, 1, 1, 1, 12, function (L, k) { return LAND(L, k) && L.toWater[k] <= 2 && L.away[k] > 17; });
    patches(L, 'tallgrass', 3, 3, 5, 2.4, 10, function (L, k) { return WILD(L, k) && L.toWater[k] <= 3; });
  }
  function inTheWarmCorner(L) {
    var x = L.gx + L.warm * 34, y = H - 13, p = places(L, 1, 0, function (L, k) { return LAND(L, k) && L.t[k] !== T.GRAVEL && line(k, x, y) < 8 && L.toWater[k] < 9; })[0] || { x: x, y: y };
    patch(L, 'rubbertree', p.x, p.y, 7, 6, LAND); patch(L, 'flowers', p.x, p.y, 5, 6, LAND); patch(L, 'herbs', p.x, p.y, 2, 6, LAND);
  }
  /* Dry and wide: little grows here, but there is stone, oil under the ground, and one green place. */
  function inTheSteppe(L) {
    function mesa(L, k) { return L.toRock[k] <= 2 && L.away[k] > 38 && (L.t[k] === T.GRAVEL || L.t[k] === T.DRY) && rowOf[k] > 16; }
    function oasis(L, k) { return L.t[k] === T.GRASS && L.away[k] > 38 && L.toWater[k] <= 3 && G.dx(L.steppe, colOf[k]) * G.dx(L.steppe, colOf[k]) < 400; }
    patches(L, 'oilseep', 3, 2, 3, 2.4, 12, PARCHED);
    patches(L, 'tallgrass', 9, 3, 5, 3, 9, PARCHED);
    patches(L, 'wildgrain', 3, 3, 6, 3, 12, PARCHED);
    patches(L, 'rootpatch', 3, 2, 4, 2, 12, PARCHED);
    patches(L, 'herbs', 3, 2, 3, 2, 12, PARCHED);
    patches(L, 'flowers', 4, 3, 6, 3.4, 11, PARCHED);
    patches(L, 'hazel', 5, 1, 1, 1, 10, PARCHED);
    patches(L, 'rocks', 7, 1, 4, 2.6, 9, on(T.DRY, T.GRAVEL), mesa);
    patches(L, ['copperrock', 'tinrock', 'ironrock', 'goldrock'], 4, 1, 1, 1.5, 10, on(T.DRY, T.GRAVEL), mesa);
    patches(L, 'flintbed', 2, 2, 3, 2, 14, PARCHED);
    patches(L, ['figtree', 'berrybush'], 1, 3, 4, 3, 9, oasis); patches(L, 'flowers', 1, 3, 4, 3, 9, oasis);
  }
  function onTheIslands(L) {
    L.isles.forEach(function (p) {
      patch(L, L.r() < 0.5 ? 'oak' : 'pine', p.x, p.y, 1 + Math.floor(L.r() * 3), 2, WILD); patch(L, 'nest', p.x, p.y, 1, 2.4, LAND);
      patch(L, L.r() < 0.5 ? 'berrybush' : 'herbs', p.x, p.y, 2, 2.4, WILD); patch(L, 'shells', p.x, p.y, 2, 4, SANDY); patch(L, 'flowers', p.x, p.y, 2, 2.4, WILD);
    });
  }

  /* ---- the hard look ---- */
  var LEAST = { oldtree: 1, berrybush: 9, oak: 40, pine: 30, rocks: 12, reeds: 14, tallgrass: 20, flowers: 20, wildgrain: 14, fishing: 8 };   // everything else: at least 4
  var INSIDE = { figtree: 4, appletree: 4, berrybush: 8, tallgrass: 4, flowers: 4, herbs: 3, reeds: 3 };                                    // in the garden
  var CLOSE = { rocks: 3, flintbed: 2, claybank: 2, oak: 3, pine: 2, reeds: 3, tallgrass: 3, wildgrain: 4, fishing: 1 };                     // within 16 tiles of the camp
  function complete(L) {
    for (var pass = 0, changed = true; changed && pass < 9; pass++) {
      G.refreshGrid(); ready(); label();
      changed = openPockets(L) || (dropLost(L) + supply(L) + wayRound(L)) > 0;
    }
  }
  /* A corner shut in by a tree or a rock: take away one that stands between it and the rest of the world. */
  function openPockets(L) {
    var home = homeland(), shut = [], done = {}, k, d, n;
    for (k = 0; k < N; k++) if (cost[k] > 0 && region[k] !== home && !done[region[k]]) for (d = k * 8; d < k * 8 + 8; d++) {
      n = nodeAt[next[d]] && L.nodes[nodeAt[next[d]] - 1];
      if (n && G.NODE[n.k].solid && n.k !== 'oldtree' && touches(n.x, n.y, 1, 1, 1, home)) { done[region[k]] = 1; if (shut.indexOf(n) < 0) shut.push(n); break; }
    }
    shut.forEach(function (n) { remove(L, n); });
    return shut.length;
  }
  function dropLost(L) {
    var home = homeland(), lost = L.nodes.filter(function (n) { return !touches(n.x, n.y, 1, 1, 1, home); });
    lost.forEach(function (n) { remove(L, n); });
    return lost.length;
  }
  function supply(L) {
    var k, n, added = 0, c = L.camp;
    L.walk = walkAll([at(c.x, c.y)], L.walk, null);
    function steps(i) { return Math.min(L.walk[i], L.walk[next[i * 8]], L.walk[next[i * 8 + 1]], L.walk[next[i * 8 + 2]], L.walk[next[i * 8 + 3]]); }
    function airy(i) { for (var d = i * 8; d < i * 8 + 8; d++) if (L.walk[next[d]] > 1e8) return 0; return 6; }                  // free all round, so it shuts nothing in
    for (k in INSIDE) {
      n = L.nodes.filter(function (q) { return q.k === k && inGarden(q.x, q.y); }).length;
      for (; n < INSIDE[k]; n++) if (placeBest(L, k, L.gx - 12, L.gy - 9, L.gx + 12, L.gy + 9, k === 'reeds' ? on(T.SHALLOW, T.GARDEN) : GREEN, function (x, y, i) { return airy(i) - (k === 'reeds' ? G.dist(x, y, L.pool.x, L.pool.y) : 0); })) added++;
    }
    for (k in CLOSE) {
      n = L.nodes.filter(function (q) { return q.k === k && G.dist(q.x, q.y, c.x, c.y) <= 16 && !inGarden(q.x, q.y); }).length;
      for (; n < CLOSE[k]; n++) if (placeBest(L, k, c.x - 16, c.y - 16, c.x + 16, c.y + 16, function (L, i) { return G.dist(colOf[i], rowOf[i], c.x, c.y) < 15.6 && L.t[i] !== T.GARDEN && !inGarden(colOf[i], rowOf[i]) && steps(i) < 27 && likes(L, k, i); }, function (x, y, i) { return -steps(i) * 0.1; })) added++;
    }
    for (k in G.NODE) {
      if (G.NODE[k].below) continue;                                           // the way into a mine: people make those themselves
      n = L.nodes.filter(function (q) { return q.k === k; }).length;
      if (G.NODE[k].more) n = 99;                                              // these are put where they belong afterward: js/50-things.js
      for (; n < (LEAST[k] || 4); n++) if (placeBest(L, k, 0, 1, W - 1, H - 2, function (L, i) { return steps(i) < 1e8 && L.t[i] !== T.GARDEN && likes(L, k, i); }, function () { return L.r() * 8; })) added++;
    }
    return added;
  }
  /* Where a kind may be put when it has to be put somewhere. */
  function likes(L, k, i) {
    var t = L.t[i];
    if (G.NODE[k].water) return t === T.SHALLOW && L.toHedge[i] > 1;
    if (k === 'reeds') return t === T.SHALLOW;
    if (k === 'claybank' || k === 'shells') return !wet(t) && L.toWater[i] <= 2;
    if (k === 'sandbar') return t === T.SAND;
    if (k === 'hive' || k === 'mushrooms') return t === T.WOODS;
    if (/rock$/.test(k)) return t === T.GRAVEL;
    if (k === 'rubbertree') return LAND(L, i) && rowOf[i] > L.gy + 14 && L.away[i] < 50;
    if (k === 'oilseep') return t === T.DRY || t === T.GRAVEL;
    return LAND(L, i);
  }
  /* The two wake up knowing their garden and what can be seen over the hedge. */
  function wakeUp(L) { for (var k = 0; k < N; k++) if (sq((colOf[k] - L.gx) / 14) + sq((rowOf[k] - L.gy) / 11) <= 1) map.seen[k] = 1; }

  /* ================================================================ reaching the land
     Everybody outside this file reads the land through these, so that it can grow far beyond what fits in one array.
     A chunk is a square of 32 x 32 tiles. */
  var CHUNK = 32, chunks = {}, chunksOf = null, byId = null, byIdOf = null;
  G.tileAt = function (x, y) { ready(); var k = at(x, y); return k < N ? map.t[k] : T.ICE; };
  G.seenAt = function (x, y) { ready(); var k = at(x, y); return k < N && map.seen[k] === 1; };
  G.wearAt = function (x, y) { ready(); var k = at(x, y); return k < N ? map.wear[k] : 0; };
  function chunkKey(x, y) { return Math.floor(y / CHUNK) * 4096 + Math.floor(x / CHUNK); }
  function showsNew(x, y) { var c = chunksOf === map && chunks[chunkKey(x, y)]; if (c) { c.v++; c.old = true; } }
  G._.chunk = function (cx, cy) {
    ready();
    if (chunksOf !== map) { chunks = {}; chunksOf = map; }
    var c = chunks[cy * 4096 + cx], i, x, y, k, n;
    if (c && !c.old && c.count === S.nodes.length) return c;
    if (!c) c = chunks[cy * 4096 + cx] = { cx: cx, cy: cy, t: new Uint8Array(CHUNK * CHUNK), seen: null, full: false, wear: null, nodes: [], v: 1 }; else if (c.count !== S.nodes.length) c.v++;
    var seen = new Uint8Array(CHUNK * CHUNK), wear = new Uint8Array(CHUNK * CHUNK), some = 0, worn = 0;
    for (i = 0, y = cy * CHUNK; y < cy * CHUNK + CHUNK; y++) for (x = cx * CHUNK; x < cx * CHUNK + CHUNK; x++, i++) {
      k = at(x, y); c.t[i] = k < N ? map.t[k] : T.ICE;
      if (k < N && map.seen[k]) { seen[i] = 1; some++; }
      if (k < N && map.wear[k]) { wear[i] = map.wear[k]; worn++; }
    }
    c.seen = some ? seen : null; c.full = some === CHUNK * CHUNK; c.wear = worn ? wear : null; c.old = false; c.count = S.nodes.length;
    for (c.nodes = [], i = 0; i < S.nodes.length; i++) { n = S.nodes[i]; if (Math.floor(n.x / CHUNK) === cx && Math.floor(n.y / CHUNK) === cy) c.nodes.push(n); }
    return c;
  };
  G.nodeAt = function (x, y) { ready(); var k = at(x, y); return k < N && nodeAt[k] ? S.nodes[nodeAt[k] - 1] || null : null; };
  G.nodeById = function (id) {
    ready();
    var n = byIdOf === S ? byId.get(id) : null, i;
    if (n && S.nodes[n[1]] === n[0]) return n[0];
    for (byId = new Map(), byIdOf = S, i = 0; i < S.nodes.length; i++) byId.set(S.nodes[i].id, [S.nodes[i], i]);
    n = byId.get(id);
    return n ? n[0] : null;
  };
  /* Something new grows here: full of what it gives, unless `extra` says otherwise. */
  G.addNode = function (k, x, y, extra) {
    ready();
    var def = G.NODE[k], n, item;
    if (!def) return null;
    n = { id: G.id(), k: k, x: G.wrapX(Math.floor(x)), y: Math.floor(y), v: cents(G.rnd()), have: {}, cut: 0 };
    for (item in def.gives) n.have[item] = G.held(n, item);
    Object.assign(n, extra); if (n.young) for (item in n.have) n.have[item] = 0;
    S.nodes.push(n); stale = true; showsNew(n.x, n.y);
    return n;
  };
  /* What came up and what died in one night (js/26-nature.js). come: [{k, x, y, ...}], go: the nodes themselves. Only the tiles in question are done again: the ways across the land
     and to the water stay as they were worked out, because whoever plants a tree here has made sure that people can walk around it. */
  G.changeNodes = function (come, go) {
    ready();
    var a = S.nodes, out = new Set(go), free = [], i, n = 0, k, item, def;
    for (i = 0; i < a.length; i++) if (!out.has(a[i])) a[n++] = a[i]; else { k = at(a[i].x, a[i].y); if (k < N && !foot[k]) { if (cost[k] === 0) free.push(k); cost[k] = crossing(k); } showsNew(a[i].x, a[i].y); }
    a.length = n;
    come.forEach(function (c) {
      def = G.NODE[c.k]; k = at(c.x, c.y); if (!def || k === N) return;
      n = Object.assign({ id: G.id(), k: c.k, x: c.x, y: c.y, v: cents(G.rnd()), have: {}, cut: 0 }, c); if (!c.have) for (item in def.gives) n.have[item] = 0;
      a.push(n); showsNew(n.x, n.y); if (def.solid) { if (labeled && region[k]) { regions[region[k]]--; region[k] = 0; } cost[k] = 0; } else if (cost[k]) cost[k] = crossing(k) + PLANT;
    });
    for (nodeAt.fill(0), byItem = {}, i = 0; i < a.length; i++) {
      n = a[i]; def = G.NODE[n.k]; k = at(n.x, n.y); if (!def || k === N) continue; nodeAt[k] = i + 1; if (n.k === 'oldtree') nodeAt[k + 1] = i + 1;
      for (item in def.gives) (byItem[item] || (byItem[item] = [])).push(n);
    }
    nodeCount = a.length; free.forEach(openUp);
  };
  /* Where a tree stood one can walk again: this tile belongs to the land around it, and the way to the water is that of the tile next to it. */
  function openUp(k) {
    var d, j, g, best = 1e9; if (!(cost[k] > 0)) return;
    if (labeled) { for (d = 0; d < 4; d++) { j = next[k * 8 + d]; if (!(cost[j] > 0) || !region[j]) continue; if (!region[k]) { region[k] = region[j]; regions[region[j]]++; } else if (region[k] !== region[j]) labeled = false; } if (!region[k]) labeled = false; }
    if (drinkFor === version && drinkWalk) { for (d = 0; d < 4; d++) { j = next[k * 8 + d]; g = drinkWalk[j] + (cost[k] + cost[j]) / 2; if (cost[j] > 0 && g < best) { best = g; drinkWalk[k] = g; drinkAt[k] = drinkAt[j]; } } }
    if (campWalkFor === version && campWalk) { for (best = 1e9, d = 0; d < 4; d++) { j = next[k * 8 + d]; g = campWalk[j] + (cost[k] + cost[j]) / 2; if (cost[j] > 0 && g < best) { best = g; campWalk[k] = g; } } }
  }
  G._.builtOn = function (x, y) { ready(); return foot[at(x, y)] || 0; };       // 0 nothing, 1 a wall, 2 something one can walk over, 3 a post
  G.removeNode = function (id) {
    var n = G.nodeById(id);
    if (!n) return false;
    S.nodes.splice(S.nodes.indexOf(n), 1); stale = true; showsNew(n.x, n.y);
    return true;
  };
  G._.knowsWhere = function (item) { ready(); return (byItem[item] || []).some(function (n) { return map.seen[n.y * W + n.x] === 1; }); };

  /* What has to be saved of the land, small. */
  function squeezed(a) { for (var out = [], i = 0, n; i < a.length; i += n) { for (n = 1; i + n < a.length && a[i + n] === a[i]; ) n++; out.push(a[i].toString(36) + (n > 1 ? '*' + n.toString(36) : '')); } return out.join(' '); }
  /* Most of it is as it was when it was last saved, and then so is what was written down. */
  var squeezedAs = new WeakMap();
  function squeeze(a) {
    var q = squeezedAs.get(a), i = 0; if (q && q.of.length === a.length) { while (i < a.length && a[i] === q.of[i]) i++; if (i === a.length) return q.text; }
    q = { of: a.slice(), text: squeezed(a) }; squeezedAs.set(a, q); return q.text;
  }
  function unsqueeze(s, size) { var a = new Uint8Array(size), i = 0; s.split(' ').forEach(function (t) { var q = t.split('*'), v = parseInt(q[0], 36), n = q[1] ? parseInt(q[1], 36) : 1; while (n--) a[i++] = v; }); return a; }
  G.packLand = function () {
    ready();
    var kinds = Object.keys(G.NODE);
    return { flat: 1, w: W, h: H, t: squeeze(map.t), seen: squeeze(map.seen), wear: squeeze(map.wear), kinds: kinds, nodes: S.nodes.map(function (n) {
      var known = { id: 1, k: 1, x: 1, y: 1, v: 1, have: 1, cut: 1 }, more = {}, any = 0, k;
      for (k in n) if (!known[k]) { more[k] = n[k]; any = 1; }
      return [n.id, kinds.indexOf(n.k), n.x, n.y, n.v, Object.keys(G.NODE[n.k] ? G.NODE[n.k].gives : {}).map(function (i) { return n.have[i] || 0; }), n.cut].concat(any ? [more] : []);
    }) };
  };
  G.unpackLand = function (d) {
    var s = G.S, m = s.map, size = d.w * d.h;
    m.w = d.w; m.h = d.h; m.t = unsqueeze(d.t, size); m.seen = unsqueeze(d.seen, size); m.wear = unsqueeze(d.wear, size);
    s.nodes = d.nodes.filter(function (a) { return G.NODE[d.kinds[a[1]]]; }).map(function (a) {
      var k = d.kinds[a[1]], n = { id: a[0], k: k, x: a[2], y: a[3], v: a[4], have: {}, cut: a[6] };
      Object.keys(G.NODE[k].gives).forEach(function (i, j) { n.have[i] = a[5][j] || 0; });
      return Object.assign(n, a[7]);
    });
    stale = true; map = null;
  };
});
