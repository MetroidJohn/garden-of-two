/* Garden of Two — the planet. It takes 40 days to walk around: 190 lands of 144 x 80 tiles side by side, 171 from pole to pole.
   Nobody ever makes or keeps all of it. Any tile can be worked out at any moment from the world's seed, always the same, so a piece of the
   planet only comes into being where somebody looks or lives. The garden is one of the lands; the country around grows out of its edges.

   Places on the planet are tiles: x from 0 to P.W (then it starts over), y from P.TOP (north pole) to P.TOP + P.H. The garden's own land is
   0..143, 0..79, so its tiles have the same numbers on the planet as at home. A land is named by its column and row: {cx, cy}. */
(function () {
  'use strict';
  var GRASS = 0, MEADOW = 1, WOODS = 2, SAND = 3, GRAVEL = 4, SHALLOW = 5, DEEP = 6, CLIFF = 7, ICE = 10, DRY = 11, JUNGLE = 12;
  var P = G.P = { CW: 144, CH: 80, NX: 190, NY: 171, ROW: 49, STEP: 684, WALK: 9.12, PATCH: 8 };       // STEP: tiles walked in a day, WALK: how many times as far as in the days when the planet was 365 days around; ROW: lands north of the garden
  P.W = P.CW * P.NX; P.H = P.CH * P.NY; P.TOP = -P.ROW * P.CH;
  var TAU = Math.PI * 2, W = P.W, H = P.H, TOP = P.TOP;

  P.wrap = function (x) { x %= W; return x < 0 ? x + W : x; };
  P.dx = function (from, to) { var d = (to - from) % W; return d > W / 2 ? d - W : d < -W / 2 ? d + W : d; };
  P.dist = function (ax, ay, bx, by) { var dx = P.dx(ax, bx), dy = by - ay; return Math.sqrt(dx * dx + dy * dy); };
  P.land = function (x, y) { return { cx: Math.floor(P.wrap(x) / P.CW), cy: G.clamp(Math.floor(y / P.CH), -P.ROW, P.NY - P.ROW - 1) }; };
  P.lat = function (y) { return (0.5 - (y - TOP) / H) * Math.PI; };                          // pi/2 at the north pole
  P.lon = function (x) { return x / W * TAU; };
  P.at = function (lon, lat) { return { x: P.wrap(lon / TAU * W), y: (0.5 - lat / Math.PI) * H + TOP }; };

  /* ================================================================ smooth chance
     Noise is read on a ball, not on a flat sheet, so that there is no seam and nothing is pinched at the poles. */
  function die(x, y, z, s) {
    var h = Math.imul(x, 0x9E3779B1) ^ Math.imul(y, 0x85EBCA77) ^ Math.imul(z, 0xC2B2AE3D) ^ Math.imul(s, 0x27D4EB2F);
    h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D); h = Math.imul(h ^ (h >>> 12), 0x297A2D39);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  }
  /* Whoever works out one tile after the other asks for the same corners of the net again and again: they are kept in two small tables, by where they
     lie. A table only ever saves work. Whether something is found in it or worked out anew, the number is the same to the last digit. */
  var SPOTS = 16383, at3 = new Int32Array((SPOTS + 1) * 4), net3 = new Float64Array((SPOTS + 1) * 8), at2 = new Int32Array((SPOTS + 1) * 4), net2 = new Float64Array((SPOTS + 1) * 4);
  at3.fill(0x7fffffff); at2.fill(0x7fffffff);
  function last(h) { h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D); h = Math.imul(h ^ (h >>> 12), 0x297A2D39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; }        // the second half of die()
  function soft3(x, y, z, s) {                                               // 0..1
    var ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), u = x - ix, v = y - iy, w = z - iz, a, c, e, g;
    var hx = Math.imul(ix, 0x9E3779B1), hy = Math.imul(iy, 0x85EBCA77), hz = Math.imul(iz, 0xC2B2AE3D), hs = Math.imul(s, 0x27D4EB2F), k = hx ^ hy ^ hz ^ hs, o, q, X, Y, Z;
    k = (k ^ (k >>> 14)) & SPOTS; o = k << 2; k <<= 3;
    if (at3[o] !== ix || at3[o + 1] !== iy || at3[o + 2] !== iz || at3[o + 3] !== s) {
      at3[o] = ix; at3[o + 1] = iy; at3[o + 2] = iz; at3[o + 3] = s; X = (hx + 0x9E3779B1) | 0; Y = (hy + 0x85EBCA77) | 0; Z = (hz + 0xC2B2AE3D) | 0;
      q = hz ^ hs; net3[k] = last(hx ^ hy ^ q); net3[k + 1] = last(X ^ hy ^ q); net3[k + 2] = last(hx ^ Y ^ q); net3[k + 3] = last(X ^ Y ^ q);
      q = Z ^ hs; net3[k + 4] = last(hx ^ hy ^ q); net3[k + 5] = last(X ^ hy ^ q); net3[k + 6] = last(hx ^ Y ^ q); net3[k + 7] = last(X ^ Y ^ q);
    }
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); a = net3[k]; c = net3[k + 2]; e = net3[k + 4]; g = net3[k + 6];
    a += (net3[k + 1] - a) * u; c += (net3[k + 3] - c) * u; e += (net3[k + 5] - e) * u; g += (net3[k + 7] - g) * u; a += (c - a) * v; e += (g - e) * v;
    return a + (e - a) * w;
  }
  function soft2(x, y, n, s) {                                               // the same on the flat, for small things; x meets itself after n
    var ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy, a, c, k = Math.imul(ix, 0x9E3779B1) ^ Math.imul(iy, 0x85EBCA77) ^ Math.imul(s, 0x27D4EB2F), o, i0, i1;
    k = (k ^ (k >>> 14)) & SPOTS; o = k << 2;
    if (at2[o] !== ix || at2[o + 1] !== iy || at2[o + 2] !== n || at2[o + 3] !== s) {
      at2[o] = ix; at2[o + 1] = iy; at2[o + 2] = n; at2[o + 3] = s; i0 = ((ix % n) + n) % n; i1 = (((ix + 1) % n) + n) % n;
      net2[o] = die(i0, iy, 7, s); net2[o + 1] = die(i1, iy, 7, s); net2[o + 2] = die(i0, iy + 1, 7, s); net2[o + 3] = die(i1, iy + 1, 7, s);
    }
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); a = net2[o]; c = net2[o + 2];
    a += (net2[o + 1] - a) * u; c += (net2[o + 3] - c) * u;
    return a + (c - a) * v;
  }
  /* Small patches about size tiles wide, -0.5 to 0.5. Two nets, slanted to either side and bent, share the work, so that no patch looks like a square. */
  var BEND = TAU * 41 / W;
  function patch(x, y, size, s) {
    var bend = 40 * Math.sin(x * BEND + s), n = Math.max(3, Math.round(W / size));
    size = W / n;                                                            // a whole number of patches goes once around
    return (soft2((x + y * 0.5) / size, (y + bend) / size, n, s) + soft2((x - y * 0.58) / size + 0.37, (y - bend) / size + 0.61, n, s + 1000) - 1) * 0.68;
  }
  /* Layers of noise on the ball, from bumps of `from` tiles down to `to` tiles. About -0.5 to 0.5. */
  var px = 0, py = 0, pz = 0;                                                // the spot on the ball that is being worked on
  var lons = new Float64Array(2048 * 3).fill(NaN), latOf = NaN, latCos = 0, latSin = 0;                        // the same few columns and rows come again and again, too
  function aim(x, y) {
    var k = ((x * 2) & 2047) * 3, lon, lat;
    if (lons[k] !== x) { lons[k] = x; lon = P.lon(x); lons[k + 1] = Math.cos(lon); lons[k + 2] = Math.sin(lon); }
    if (latOf !== y) { latOf = y; lat = P.lat(y); latCos = Math.cos(lat); latSin = Math.sin(lat); }
    px = latCos * lons[k + 1]; py = latCos * lons[k + 2]; pz = latSin;
  }
  function layers(from, to, keep, s) {
    var f = W / TAU / from, end = W / TAU / to, a = 1, sum = 0, all = 0;
    for (; f <= end || !all; f *= 2.03, a *= keep, s++) { sum += (soft3(px * f + 17.3, py * f + 5.9, pz * f + 11.1, s) - 0.5) * a; all += a; }
    return sum / all;
  }

  /* ================================================================ what lies where */
  var home = null, seed = 1;                                                 // the garden's own land, and the seed all else comes from
  var lift = 0;                                                              // how much the garden's part of the planet had to be raised out of the sea
  var OLD = { up: 1, range: 'wall', side: 1, seas: 'both', woods: 1 }, lay = OLD;          // where the garden's mountains and seas lie: js/20-world.js, layOf
  P.home = function (map, s, same) {
    var i, sum = 0, a;
    if (same && map === home) return;
    home = P.home.map = map; lay = map.lay || OLD; seed = (s | 0) & 0xffff; lands = {}; order = []; cache = {}; lift = 0;
    for (i = 0; i < 24; i++) { a = i / 24 * TAU; sum += height(P.wrap(72 + Math.cos(a) * (1300 + i % 3 * 500)), 40 + Math.sin(a) * (1300 + i % 3 * 500), 400); }
    lift = G.clamp(0.13 - sum / 24, 0.08, 0.9); spotX.fill(-1); thaw();
  };
  /* The garden was made with ice at both ends, as if the world stopped there. It does not: the north is mountains, the south is shore and meadow. */
  function thaw() {
    var x, y, i, n;
    for (y = 0; y < P.CH; y++) for (x = 0; x < P.CW; x++) { i = y * P.CW + x; if (home.t[i] === ICE) { n = lay.up > 0 ? y : P.CH - 1 - y; if (n < 16 && (!G.rangeAt || G.rangeAt(lay, P.dx(72, x)) > 0.55)) { home.t[i] = CLIFF; continue; } if (n >= 16 && n < 60) continue; n = patch(x, y, 9, seed + 8); home.t[i] = n > 0.12 ? GRAVEL : n > -0.12 ? GRASS : n > -0.25 ? MEADOW : WOODS; } }
  }
  function near(a, b, v) { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  /* Height above the sea, -1 to 1, with bumps down to `fine` tiles. Leaves how mountainous it is in `rough`. */
  var rough = 0;
  function height(x, y, fine, flat) {
    var s = seed * 31, lat = Math.abs(P.lat(y)) / (Math.PI / 2), h, dx, dy, d, w, sea, r, shut;
    aim(x, y);
    h = layers(5200, Math.max(fine, 9), 0.56, s + 1) * 2.5 + 0.015;
    if (!flat) {                                                            // flat: nobody wants to know about mountains, only how high it is. Out at sea there are none, and nobody has to look
      r = h > -0.02 ? 1 - Math.abs(layers(1500, Math.max(fine, 60), 0.5, s + 40)) * 7.5 : 0;       // long ridges where this noise crosses its middle
      rough = r > 0 ? r * near(-0.02, 0.22, h) * near(-0.12, 0.1, layers(3800, 1500, 0.5, s + 60)) : 0;
    }
    h += (near(0.86, 1, lat) - near(0.62, 0.8, lat) * 0.1) * 0.5;               // land under the ice at both poles, and open water before it
    /* Around the garden: a sea to the east and one to the west, land to the north and the south. */
    dx = P.dx(72, x); dy = (y - 40) * lay.up; d = Math.sqrt(dx * dx + dy * dy); shut = lay.seas === 'one' ? near(30, 110, -dx * lay.woods) : 0;          // dy: below 0 is where the mountains are; shut: 1 where no sea is
    if (d < 4200) {                                                          // all of it on a large continent, and the way out to the oceans open
      w = Math.abs(dx); sea = (1 - near(0.16, 0.6, Math.abs(dy) / Math.max(90, w) + layers(1000, Math.max(fine, 9), 0.66, s + 30) * 2.1 * near(60, 700, w))) * near(60, 260, w) * (1 - shut);
      h += lift * (1 - near(900, 3600, d)) * (1 - sea); h -= sea * 0.34 * (1 - near(1500, 4200, d));
    }
    if (d < 1100) {
      w = 1 - near(150, 1100, d); r = layers(300, Math.max(fine, 9), 0.6, s + 20);
      sea = Math.abs(dy) - 36 - Math.max(0, Math.abs(dx) - 76) * 0.3 + r * 3.4 * (14 + 0.55 * Math.max(0, d - 70)) + shut * (110 + Math.max(0, Math.abs(dx) - 76) * 0.5);           // two seas that open to the sides, or one, with ragged coasts
      h += (G.clamp(sea / 240, -0.3, 0.26) + r * 0.1 - h) * w;
      if (!flat && dy < -20 && Math.abs(dx) < 520) rough = Math.max(rough, (lay.range === 'far' ? near(-160, -330, dy) * near(-620, -430, dy) : near(-300, -60, dy) * (G.rangeAt ? G.rangeAt(lay, dx) : 1)) * near(520, 120, Math.abs(dx)) * (0.72 + layers(90, Math.max(fine, 20), 0.6, s + 25) * 1.5) * near(-0.01, 0.05, h));       // the mountains the river comes from
    }
    return h;
  }
  /* The kind of ground at a tile. step says how closely one looks: 1 for walking on it, more for maps, which skip what is too small to see. */
  var lastH = 0;
  function ground(x, y, step) {
    var s = seed * 31, h = lastH = height(x, y, step * 2), up = rough, lat = Math.abs(P.lat(y)) / (Math.PI / 2), warm, wetness, n, v, river;
    n = step < 12 ? patch(x, y, 11, s + 90) * 0.6 + patch(x, y, 4.3, s + 91) * 0.4 : 0;           // raggedness
    if (step < 5) h += n * 0.012;
    warm = 1 - lat * 1.12 - Math.max(0, h) * 0.18 - up * 0.12 + (step < 40 ? patch(x, y, 210, s + 92) * 0.09 : 0) + n * 0.04;       // 1 at the equator, below 0 in the ice
    if (h < 0) {
      if (warm < -0.02) return ICE;                                          // frozen sea
      return h > -0.012 - 0.01 * (n + 0.5) ? SHALLOW : DEEP;
    }
    v = up + n * 0.16; river = Math.max(Math.abs(P.dx(72, x)), Math.abs(y - 40));
    if (v > 0.74) return CLIFF;
    if (warm < 0.04) return ICE;
    if (h < 0.012 + n * 0.012) return warm < 0.2 ? GRAVEL : SAND;
    wetness = layers(2600, Math.max(step * 2, 120), 0.5, s + 70) * 2.4 + n * 0.12 - 0.42 * Math.max(0, 1 - Math.abs(lat - 0.27) / 0.13) + 0.3 * Math.max(0, 1 - lat / 0.16);      // dry belts beside the equator, rain on it
    if (river < 1400) wetness += (0.04 + n * 0.1 - wetness) * (1 - near(300, 1400, river));          // and mild country around the garden
    if (step < 5 && up < 0.5 && wetness > -0.5) {                              // rivers follow the lines where a slow noise crosses its middle
      river = Math.abs(patch(x + n * 9, y + n * 9, 260, s + 80) + patch(x, y, 70, s + 81) * 0.3 + patch(x, y, 23, s + 82) * 0.07);
      if (river < 0.0085) return patch(x, y, 17, s + 83) > 0.27 ? SHALLOW : DEEP;
      if (river < 0.014) return SHALLOW;
      if (river < 0.02 && n > 0) return SAND;
    }
    if (v > 0.55) return GRAVEL;
    if (warm < 0.13) return n > 0.1 ? GRAVEL : wetness > 0.1 ? WOODS : n < -0.12 ? ICE : GRAVEL;     // tundra
    if (warm > 0.62) {                                                       // the warm belt
      if (wetness < -0.36) return n > 0.22 ? DRY : SAND;                      // desert
      if (wetness < -0.02) return n > 0.24 ? GRASS : DRY;
      return wetness > 0.16 + n * 0.3 ? JUNGLE : n > 0 ? MEADOW : GRASS;
    }
    if (wetness < -0.38) return n > 0.2 ? SAND : DRY;
    if (wetness < -0.16) return n > 0.12 ? MEADOW : DRY;
    v = wetness + (step < 30 ? patch(x, y, 46, s + 84) * 0.9 : 0) + n * 0.35;
    return v > (warm < 0.3 ? 0.02 : 0.2) ? WOODS : v < -0.22 ? MEADOW : GRASS;
  }

  /* One tile of the planet as it really is. Close to the garden's land the country first goes on as it was at the edge. */
  P.tile = function (x, y) {
    x = P.wrap(Math.floor(x)); y = Math.floor(y);
    var hx = x > W / 2 ? x - W : x, ex, ey, d, n, k;
    if (y < TOP || y >= TOP + H) return ICE;
    if (G.dugGround && (k = G.dugGround(x, y)) !== undefined) return k;      // cut open by somebody: js/25-passes.js
    if (home && hx > -48 && hx < P.CW + 48 && y > -48 && y < P.CH + 48) {
      lastH = NaN;                                                           // the garden has no height of its own
      if (hx >= 0 && hx < P.CW && y >= 0 && y < P.CH) return home.t[y * P.CW + hx];
      ex = G.clamp(hx, 0, P.CW - 1); ey = G.clamp(y, 0, P.CH - 1); d = Math.sqrt((hx - ex) * (hx - ex) + (y - ey) * (y - ey));
      if (d < 2 + 24 * (patch(x, y, 12, seed + 5) + 0.42)) {
        n = 3 + d * 1.5; ex = G.clamp(Math.round(hx + patch(x, y, 15, seed + 6) * n), 0, P.CW - 1); ey = G.clamp(Math.round(y + patch(x, y, 15, seed + 7) * n), 0, P.CH - 1);
        k = home.t[ey * P.CW + ex]; if (k === GRAVEL && G.cutAt && G.cutAt(ex, ey)) k = CLIFF;         // a pass that was dug to the edge of the land does not go on by itself
        return k === 8 || k === 9 ? GRASS : k;
      }
    }
    n = (Math.imul(x, 73) ^ Math.imul(y, 1021)) & 8191; if (spotX[n] === x && spotY[n] === y) { lastH = spotH[n]; rough = spotR[n]; return spotK[n]; }          // asked about again: whoever walks there does so ten times a second
    k = ground(x, y, 1); spotX[n] = x; spotY[n] = y; spotH[n] = lastH; spotR[n] = rough; spotK[n] = k; return k;
  };
  var spotX = new Int32Array(8192).fill(-1), spotY = new Int32Array(8192), spotK = new Uint8Array(8192), spotH = new Float64Array(8192), spotR = new Float64Array(8192);
  /* The broad kind of land, for maps and for the view from space: step is how many tiles one dot stands for. */
  G.landAt = function (x, y, step) {
    if (y < TOP || y >= TOP + H) return ICE;
    return ground(P.wrap(x), y, step || 8);
  };
  /* How high a place stands, for the shading of maps. */
  P.height = function (x, y, step) { var h = height(P.wrap(x), y, step * 2); return h + rough * 0.5; };
  P.lastHeight = function () { return lastH + rough * 0.5; };                  // of the tile that was asked about last
  P.soft = soft3;
  /* The town that stands on a land, or null. */
  P.townAt = function (cx, cy) { for (var i = 0, t = G.S.towns; t && i < t.length; i++) if ((t[i].cx || 0) === cx && (t[i].cy || 0) === cy) return t[i]; return null; };
  /* The corner of a town's land on the planet. */
  P.originOf = function (id) { var t = G.S && G.S.towns, i; for (i = 0; t && i < t.length; i++) if (t[i].id === id) return { x: (t[i].cx || 0) * P.CW, y: (t[i].cy || 0) * P.CH }; return { x: 0, y: 0 }; };
  /* Is this the open sea (or a big lake)? Rivers and ponds do not count. */
  P.sea = function (x, y) { return y > TOP && y < TOP + H && height(P.wrap(x), y, 24, true) < -0.004; };
  /* On which side of the nearest river: above or below 0, and 0 in the middle of the water. The same lines as in ground(). js/49-lands.js asks. */
  P.bank = function (x, y) {
    x = P.wrap(x); var s = seed * 31, n = patch(x, y, 11, s + 90) * 0.6 + patch(x, y, 4.3, s + 91) * 0.4;
    return patch(x + n * 9, y + n * 9, 260, s + 80) + patch(x, y, 70, s + 81) * 0.3 + patch(x, y, 23, s + 82) * 0.07;
  };

  /* ================================================================ one land: its ground, and what grows and lies on it */
  var GROWS = {};                                                            // per kind of ground: [what, how many per 1000 tiles, how much it keeps to clumps]
  GROWS[GRASS] = [['oak', 9, 0.7], ['berrybush', 7, 0.5], ['flowers', 9, 0.8], ['tallgrass', 12, 0.8], ['appletree', 3, 0.7], ['hazel', 4, 0.4], ['herbs', 5, 0.5], ['rocks', 3, 0.3], ['nest', 1.5, 0], ['rootpatch', 4, 0.6], ['figtree', 1.2, 0.5], ['flintbed', 1.2, 0.3]];
  GROWS[MEADOW] = [['wildgrain', 16, 0.9], ['flaxpatch', 8, 0.9], ['tallgrass', 16, 0.8], ['flowers', 16, 0.8], ['herbs', 5, 0.5], ['nest', 2, 0], ['rootpatch', 4, 0.6], ['hazel', 1.5, 0.3], ['rocks', 2, 0.3]];
  GROWS[WOODS] = [['oak', 62, 0.35], ['pine', 58, 0.6], ['hazel', 9, 0.4], ['mushrooms', 9, 0.7], ['berrybush', 7, 0.5], ['hive', 1.4, 0], ['herbs', 4, 0.5], ['rocks', 3, 0.3]];
  GROWS[SAND] = [['shells', 4, 0.6], ['sandbar', 6, 0.7], ['rocks', 1.5, 0.3]];
  GROWS[GRAVEL] = [['rocks', 24, 0.5], ['flintbed', 6, 0.6], ['copperrock', 4, 0.9], ['ironrock', 5, 0.9], ['coalrock', 4.5, 0.9], ['tinrock', 2.4, 0.9], ['goldrock', 1, 0.9], ['pine', 7, 0.6]];
  GROWS[DRY] = [['rocks', 8, 0.5], ['tallgrass', 9, 0.8], ['wildgrain', 4, 0.9], ['oilseep', 0.9, 0.6], ['flintbed', 2.5, 0.5], ['rootpatch', 4, 0.6], ['ironrock', 1, 0.9], ['copperrock', 1, 0.9]];
  GROWS[JUNGLE] = [['rubbertree', 24, 0.5], ['figtree', 26, 0.4], ['oak', 26, 0.4], ['flowers', 16, 0.6], ['mushrooms', 6, 0.6], ['herbs', 9, 0.5], ['hive', 1.6, 0], ['tallgrass', 12, 0.6]];
  GROWS[ICE] = [['rocks', 1.4, 0.6]];
  GROWS[SHALLOW] = [['reeds', 70, 0.8], ['fishing', 5, 0]];
  GROWS[DEEP] = [['fishing', 1.6, 0]];
  var BANKS = [['claybank', 16, 0.7], ['shells', 7, 0.6]];                     // on dry ground right beside water

  var lands = {}, order = [];
  /* A land by its column and row: {cx, cy, x, y: its corner on the planet, w, h, t: its tiles, nodes, beyond(x, y): the tile there, also past its edges}. */
  P.piece = function (cx, cy, made) {
    cx = ((cx % P.NX) + P.NX) % P.NX;
    var name = cx + ',' + cy, l = lands[name];
    if (l) { l.used = ++clock; return l; }
    if (order.length > 14) { order.sort(function (a, b) { return a.used - b.used; }); delete lands[order.shift().name]; }
    l = lands[name] = make(cx, cy, made); l.name = name; l.used = ++clock; order.push(l);
    return l;
  };
  /* A land that somebody is about to ask for, made a few rows at a time. */
  P.pieceOn = function* (cx, cy) {
    cx = ((cx % P.NX) + P.NX) % P.NX; var name = cx + ',' + cy, was = home, t, x, y; if (lands[name]) return; t = new Uint8Array(P.CW * P.CH);
    for (y = 0; y < P.CH; y++) { for (x = 0; x < P.CW; x++) t[y * P.CW + x] = P.tile(cx * P.CW + x, cy * P.CH + y); if (y % 12 === 11) yield; }
    if (home === was && !lands[name]) P.piece(cx, cy, t);
  };
  /* The same for whoever only looks: js/70-view.js. These are kept apart and more of them, so that looking around never changes what the world itself has at hand.
     With `end` it is made a few rows at a time until that moment, and the answer is null as long as it is not there. */
  var seenLands = new Map(), halves = new Map();                              // halves: those that are not done yet, several at a time
  P.look = function (cx, cy, end) {
    cx = ((cx % P.NX) + P.NX) % P.NX;
    var name = cx + ',' + cy, l = seenLands.get(name), half = halves.get(name), x, y, old;
    if (l && l.home === home) { l.used = ++clock; return l; }
    if (!half || half.home !== home) { if (halves.size > 12) halves.clear(); halves.set(name, half = { name: name, home: home, t: lands[name] ? lands[name].t.slice() : new Uint8Array(P.CW * P.CH), y: lands[name] ? P.CH : 0 }); }
    for (; half.y < P.CH; half.y++) { if (end && performance.now() > end) return null; for (x = 0, y = half.y; x < P.CW; x++) half.t[y * P.CW + x] = P.tile(cx * P.CW + x, cy * P.CH + y); }
    l = make(cx, cy, half.t); l.name = name; l.used = ++clock; l.home = home; halves.delete(name); seenLands.set(name, l);
    if (seenLands.size > 60) { seenLands.forEach(function (q) { if (!old || q.used < old.used) old = q; }); seenLands.delete(old.name); }
    return l;
  };
  /* Has anybody ever set foot on it? If not, nobody needs to know what it is like. */
  P.trodden = function (cx, cy) { return !!(G.S.trod && G.S.trod[(((cx % P.NX) + P.NX) % P.NX) + ',' + cy]); };
  /* Has anybody dug in the country around a land, no further than r tiles from its edge, since `from`? For js/64-ground.js. */
  var cutList = []; P.cuts = 0;
  P.cutNear = function (m, r, from) {
    var x0 = (m.cx || 0) * P.CW, y0 = (m.cy || 0) * P.CH, i, u, v;
    for (i = from || 0; i < cutList.length; i++) { u = P.dx(P.wrap(x0 - r), cutList[i][0]) - r; v = cutList[i][1] - y0; if (u < m.w + r && u >= -r && v >= -r && v < m.h + r && (u < 0 || v < 0 || u >= m.w || v >= m.h)) return true; }
    return false;
  };
  /* One tile has changed for good, because somebody dug there. Lands that are kept in mind are mended, and remember where. */
  P.patch = function (x, y, kind) { var i, l, u, v, all = order.concat(Array.from(seenLands.values())); P.cuts = cutList.push([P.wrap(x), y]); halves.clear(); for (i = 0; i < all.length; i++) { l = all[i]; u = P.dx(l.x, P.wrap(x)); v = y - l.y; if (u < 0 || v < 0 || u >= l.w || v >= l.h) continue; l.t[v * l.w + u] = kind; l.cuts = (l.cuts || 0) + 1; l.cut = (l.cut || []).slice(-9); l.cut.push([u, v]); } };
  var clock = 0;
  function make(cx, cy, made) {
    var x0 = cx * P.CW, y0 = cy * P.CH, w = P.CW, h = P.CH, t = made || new Uint8Array(w * h), x, y, rim = {}, l, grown = null, RIM = 16, round = null;
    if (!made) for (y = 0; y < h; y++) for (x = 0; x < w; x++) t[y * w + x] = P.tile(x0 + x, y0 + y);
    l = { cx: cx, cy: cy, x: x0, y: y0, w: w, h: h, t: t, wear: null, wild: true };
    Object.defineProperty(l, 'nodes', { get: function () { return grown || (grown = plants(l)); } });        // what grows there is only worked out when somebody looks
    l.beyond = function (x, y) {
      var q;
      if (x >= 0 && y >= 0 && x < w && y < h) return t[y * w + x];
      if (x >= -RIM && y >= -RIM && x < w + RIM && y < h + RIM && (x | 0) === x && (y | 0) === y) {       // close to the edge, where most of the questions are
        if (!round) round = new Uint8Array((w + 2 * RIM) * (h + 2 * RIM)).fill(255);
        q = (y + RIM) * (w + 2 * RIM) + x + RIM; return round[q] === 255 ? (round[q] = P.tile(x0 + x, y0 + y)) : round[q];
      }
      q = x + ',' + y; return rim[q] === undefined ? (rim[q] = P.tile(x0 + x, y0 + y)) : rim[q];
    };
    return l;
  }
  function most(list) { return (list.most = list.reduce(function (n, q) { return n + q[1] * (q[2] ? 1 + q[2] * 1.8 : 1); }, 0) * 1.0001 + 0.001); }       // more than this many of 1000 tiles never bear anything
  function plants(l) {
    var x0 = l.x, y0 = l.y, w = l.w, h = l.h, t = l.t, out = [], x, y, k, list, i, d, r, c, wet;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      k = t[y * w + x]; r = die(x0 + x, y0 + y, 3, seed + 11) * 1000; list = GROWS[k]; wet = k === SHALLOW || k === DEEP;
      if (k === SHALLOW && !(l.beyond(x - 1, y) < SHALLOW || l.beyond(x + 1, y) < SHALLOW || l.beyond(x, y - 1) < SHALLOW || l.beyond(x, y + 1) < SHALLOW)) list = GROWS[DEEP];
      else if (!wet && (l.beyond(x - 1, y) === SHALLOW || l.beyond(x + 1, y) === SHALLOW || l.beyond(x, y + 1) === SHALLOW) && die(x0 + x, y0 + y, 4, seed) < 0.6) list = BANKS;
      if (!list || r >= (list.most || most(list))) continue;                   // on most tiles nothing can grow, whatever the patches say
      for (i = 0; i < list.length; i++) {
        c = list[i][2]; d = list[i][1] * (c ? 1 - c + c * 2.6 * near(0.05, 0.3, patch(x0 + x, y0 + y, 9 + i * 1.7, seed + 200 + i * 7 + k * 31)) + c * 0.2 : 1);
        if (r < d) { out.push({ id: -1, k: list[i][0], x: x, y: y, v: Math.round(die(x0 + x, y0 + y, 5, seed) * 100) / 100, have: null, cut: 0 }); break; }
        r -= d;
      }
    }
    out = spread(l, out); return G.alsoGrows ? G.alsoGrows(l, out) : out;          // and what has been added since: js/50-things.js
  }
  /* Trees and rocks need a little room around them; the later one gives way. */
  function spread(l, all) {
    var taken = new Uint8Array(l.w * l.h), out = [], i, n, a, b, r, ok, solid;
    for (i = 0; i < all.length; i++) {
      n = all[i]; solid = G.NODE[n.k] && G.NODE[n.k].solid; r = solid ? 1 : 0; ok = !taken[n.y * l.w + n.x];
      for (b = -r; b <= r && ok; b++) for (a = -r; a <= r; a++) if (n.x + a >= 0 && n.x + a < l.w && n.y + b >= 0 && n.y + b < l.h && taken[(n.y + b) * l.w + n.x + a] === 2) { ok = false; break; }
      if (!ok) continue;
      taken[n.y * l.w + n.x] = solid ? 2 : 1; out.push(n);
      n.have = {}; for (a in G.NODE[n.k].gives) n.have[a] = G.NODE[n.k].gives[a].max;
    }
    return out;
  }

  /* ================================================================ who has been where
     The garden's land remembers every tile somebody has seen. Everywhere else it is enough to remember squares of 8 x 8 tiles.
     S.trod: {"cx,cy": 180 zeros and ones packed into 45 hexadecimal digits}. */
  var PX = P.CW / P.PATCH, PY = P.CH / P.PATCH, cache = {};
  function bitsOf(name) {
    var s, b, i;
    if (cache.of !== G.S) cache = { of: G.S };
    if (cache[name]) return cache[name];
    b = cache[name] = new Uint8Array(PX * PY); s = G.S.trod && G.S.trod[name];
    if (s) for (i = 0; i < b.length; i++) b[i] = parseInt(s[i >> 2], 16) >> (i & 3) & 1;
    return b;
  }
  P.been = function (x, y) {                                                 // has anybody seen this tile of the planet?
    x = P.wrap(Math.floor(x)); y = Math.floor(y);
    if (home && x < P.CW && y >= 0 && y < P.CH) return home.seen[y * P.CW + x] === 1;
    var cx = Math.floor(x / P.CW), cy = Math.floor(y / P.CH), name = cx + ',' + cy, t = P.townAt && P.townAt(cx, cy);
    if (t && t.map) return t.map.seen[(y - cy * P.CH) * P.CW + x - cx * P.CW] === 1;
    if (!G.S.trod || !G.S.trod[name]) return false;
    return bitsOf(name)[((y - cy * P.CH) >> 3) * PX + ((x - cx * P.CW) >> 3)] === 1;
  };
  /* The same for a spot of `size` tiles: has anybody been in the lands around it? Good enough for the view from space. */
  P.beenNear = function (x, y, size) {
    var cx = Math.floor(P.wrap(x) / P.CW), cy = Math.floor(y / P.CH), t = G.S.trod;
    if (cx === 0 && cy === 0) return true;
    if (!t || !t[cx + ',' + cy]) return false;
    return size > 60 || P.been(x, y) || P.been(x + 12, y + 12) || P.been(x - 12, y - 12);
  };
  /* Somebody can see r tiles around them from here. Returns how many squares were new. */
  P.discover = function (x, y, r) {
    var n = 0, a, b, cx, cy, name, bits, i, tx, ty, news = {}, s, k;
    G.S.trod = G.S.trod || {};
    for (b = Math.floor((y - r) / 8); b <= Math.floor((y + r) / 8); b++) for (a = Math.floor((x - r) / 8); a <= Math.floor((x + r) / 8); a++) {
      if ((a * 8 + 4 - x) * (a * 8 + 4 - x) + (b * 8 + 4 - y) * (b * 8 + 4 - y) > (r + 3) * (r + 3)) continue;
      tx = P.wrap(a * 8); ty = b * 8; if (ty < TOP || ty >= TOP + H) continue;
      cx = Math.floor(tx / P.CW); cy = Math.floor(ty / P.CH); name = cx + ',' + cy; bits = bitsOf(name); i = ((ty - cy * P.CH) >> 3) * PX + ((tx - cx * P.CW) >> 3);
      if (!bits[i]) { bits[i] = 1; n++; news[name] = bits; }
    }
    for (name in news) { for (s = '', i = 0; i < news[name].length; i += 4) { k = 0; for (a = 0; a < 4; a++) if (news[name][i + a]) k |= 1 << a; s += k.toString(16); } G.S.trod[name] = s; G.emit('trod', { name: name }); }
    return n;
  };
  /* What lies past the edge of a land, and whether anybody has seen it. A village's land knows its place by cx and cy; the garden's is 0, 0. */
  P.beyond = function (map, x, y) { return map.beyond ? map.beyond(x, y) : P.tile((map.cx || 0) * P.CW + x, (map.cy || 0) * P.CH + y); };
  P.seenBeyond = function (map, x, y) { return P.been((map.cx || 0) * P.CW + x, (map.cy || 0) * P.CH + y); };
  /* The tiles of a wild land that somebody has seen, made from the squares. */
  P.seenIn = function (l) {
    var bits = bitsOf(l.name), x, y;
    if (!l.seen) l.seen = new Uint8Array(l.w * l.h);
    for (y = 0; y < l.h; y++) for (x = 0; x < l.w; x++) l.seen[y * l.w + x] = bits[(y >> 3) * PX + (x >> 3)];
    return l.seen;
  };
  /* How much of the planet is known, 0..1. */
  P.known = function () { var n = 0, k, i, b, t = G.S.trod || {}; for (k in t) { b = bitsOf(k); for (i = 0; i < b.length; i++) n += b[i]; } return (n + 180) / (PX * PY * P.NX * P.NY); };
})();
