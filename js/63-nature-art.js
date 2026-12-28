/* Garden of Two — growing things: trees, bushes and small plants, through the four seasons.
   Every plant has four looks, chosen by o.v. All of them do their own outline and snow, because twigs, bees and fallen leaves
   are drawn on top of the outline, and snow lies on a bare bough in its own way.
   First the shared helpers (leaves, wood, snow, fruit), then one G.defNode for each plant. */
(function () {
  'use strict';
  var H = G.hash;

  /* A definition for G.defNode. draw gets the look (0 to 3) and the season (0 spring to 3 winter) as plain numbers. */
  function plant(sw, sh, draw, flat) {
    return {
      sw: sw, sh: sh, line: false, snow: false, flat: !!flat,
      draw: function (px, o) { draw(px, Math.max(0, Math.min(3, Math.floor(o.v * 4))), o.season, o); }
    };
  }
  /* The first part of a list: how much is left to take. */
  function some(list, full) { return list.slice(0, Math.round(list.length * full)); }
  /* Mirrors clumps or spots, [x, y, ...], around mid. Light always comes from the left, so finished pictures are never flipped. */
  function mirror(list, mid) { return list.map(function (c) { return [2 * mid - c[0]].concat(c.slice(1)); }); }
  /* Rows drawn with 1, 2, 3... take their colours from key. */
  function paint(rows, key) { return rows.map(function (r) { return r.replace(/[1-9]/g, function (d) { return key[d - 1]; }); }); }

  /* ================================================================== leaves */
  /* Five letters from deep shade to sparkle. */
  var SPRING = 'fghij', SUMMER = 'fgghi', ORANGE = 'btuvx', RED = 'pqruv', GOLD = 'tuvxX', RUSSET = 'abtuv', TURNING = 'ghvxX';
  /* One step into the shade, for wood that stands under leaves. */
  var DARKER = { w: '2', 1: '3', 2: '4', 3: '4', 4: '5', 5: 'K', E: 'd', e: 'c', d: 'b', c: 'b', b: 'a' };

  /* Light from the upper left on a round thing; u and v run from -1 to 1 across it. */
  function light(u, v) { return -0.46 * u - 0.66 * v + 0.6 * Math.sqrt(1 - Math.min(1, u * u + v * v)); }

  /* How the leaf at this pixel bends the light. Leaves, w by h, are little discs on a jittered grid, upper ones lying over
     lower ones; the lower right rim of each is in shade. */
  function leaf(x, y, seed, w, h) {
    var row = Math.floor(y / h), best = 1e9, out = 0, r, c, n, X, Y, u, v, d;
    for (r = row - 1; r <= row + 1; r++) for (n = -1; n < 2; n++) {
      c = Math.floor((x - (r & 1 ? w / 2 : 0)) / w) + n;
      X = (c + 0.5) * w + (r & 1 ? w / 2 : 0) + (H(c, r, seed) - 0.5) * w * 0.55;
      Y = (r + 0.5) * h + (H(r, c, seed + 1) - 0.5) * h * 0.6;
      u = (x - X) / (w * 0.66); v = (y - Y) / (h * 0.78); d = u * u + v * v;
      if (d < 1.15 && Y < best) { best = Y; out = (d > 0.62 && u + v > 0.2 ? -0.4 : 0.06) + (H(c, r, seed + 2) - 0.5) * 0.28; }
    }
    return out;
  }

  /* A crown is a pile of round clumps, the ones at the back first: [[x, y, rx, ry, ramp], ...]. Each pixel gets a tone from
     1 to 5: partly from its place on the clump, partly from its place in the whole crown, and partly from the leaf it falls on,
     so that the edges between tones are leaf shaped.
     o: {ramps: [five letters each], seed, leaf: [w, h] size of one leaf, under: depth of the shade along the bottom} */
  function crown(px, clumps, o) {
    var W = px.w, N = W * px.h, next = [1, -1, W, -W], size = o.leaf || [5, 4], under = o.under === undefined ? 2 : o.under;
    var tone = new Uint8Array(N), ramp = new Uint8Array(N), q, x, y, i, n, d;
    function reach(pick, at, by) { return pick.apply(null, clumps.map(function (c) { return c[at] + by * c[at + 2]; })); }
    var x0 = reach(Math.min, 0, -1), x1 = reach(Math.max, 0, 1), y0 = reach(Math.min, 1, -1), y1 = reach(Math.max, 1, 1);

    /* One clump: a round body with tufts of leaves all along its edge. */
    function clump(c, seed) {
      var cx = c[0], cy = c[1], rx = c[2], ry = c[3], shape = new G.Px(W, px.h).oval(cx, cy, rx - 2.2, ry - 2.2, 'x'), own = new Uint8Array(N);
      var n = Math.max(5, Math.round(Math.PI * (rx + ry) / 6.4)), a, s, pass, same;
      for (i = 0; i < n; i++) {
        a = H(seed, 1, 2) * 6.28 + (i + (H(i, seed, 4) - 0.5) * 0.3) * 6.2832 / n;
        shape.disc(Math.round(cx + Math.cos(a) * (rx - 2.3)), Math.round(cy + Math.sin(a) * (ry - 2.3)), 2.3, 'x');
      }
      for (q = W + 1; q < N; q++) if (shape.d[q] === 'x' && q % W > 0 && q % W < W - 1) {
        x = q % W; y = (q - x) / W;
        s = 0.65 * light((x - cx) / rx * 0.95, (y - cy) / ry * 0.95) + 0.35 * light((2 * x - x0 - x1) / (x1 - x0), (2 * y - y0 - y1) / (y1 - y0)) +
          leaf(x, y, seed, size[0], size[1]);
        own[q] = s > 0.88 ? 5 : s > 0.55 ? 4 : s > 0.1 ? 3 : s > -0.3 ? 2 : 1;
      }
      for (pass = 0; pass < 2; pass++) for (q = W; q < N - W; q++) if (own[q]) {                    // no lonely pixels: one unlike all its neighbours joins them
        same = next.map(function (d) { return own[q + d]; });
        if (same.indexOf(own[q]) < 0) { same = same.filter(Boolean).sort(); if (same.length) own[q] = same[same.length >> 1]; }
      }
      return own;
    }

    clumps.forEach(function (c, i) {
      var own = clump(c, (o.seed || 0) + i * 17), shaded = {};
      for (q = 0; q < N; q++) if (own[q]) next.forEach(function (d) {                                // what lies right behind it falls into its shade
        d += q; if (tone[d] && !own[d] && !shaded[d]) { shaded[d] = 1; tone[d] = Math.max(1, tone[d] - 2); }
      });
      for (q = 0; q < N; q++) if (own[q]) { tone[q] = own[q]; ramp[q] = c[4] || 0; }
    });
    for (x = 0; x < W; x++) for (y = px.h - 1; y > (y0 + y1) / 2; y--) if (tone[y * W + x]) {        // the lowest leaves of all are in shade
      n = under + (H(x >> 1, 3, o.seed) < 0.5 ? 1 : 0);
      for (i = 0; i < n; i++) { q = (y - i) * W + x; if (tone[q]) tone[q] = Math.max(1, tone[q] - 1); }
      break;
    }
    for (q = N - W - 1; q >= 0; q--) if (tone[q] && !tone[q + W] && DARKER[px.d[q + W]]) {           // and so is the wood just beneath them
      n = H(q % W, 4, o.seed) < 0.5 ? 3 : 2;
      for (i = 1; i <= n; i++) { d = q + i * W; if (d < N && !tone[d] && DARKER[px.d[d]]) px.d[d] = DARKER[px.d[d]]; }
    }
    for (q = 0; q < N; q++) if (tone[q]) px.d[q] = o.ramps[ramp[q]][tone[q] - 1];
  }

  /* ================================================================== wood */
  /* A limb is [width at its start, at its end, [x, y], [x, y], ...]: it tapers and is lit from the upper left. wood is four letters,
     dark to light. Returns the points along its middle. */
  var THICK = [[0, 0], [0.4, 0.8], [0.5, 1.2], [0.9, 2.4]], THIN = [null, [0, 0], [0.3, 1], [0.6, 2]];    // for each letter: [shift to the light, thinner by]
  function limb(px, l, wood) {
    var pts = l.slice(2), steps = [], i, k, n, a, b;
    for (i = 1; i < pts.length; i++) {
      a = pts[i - 1]; b = pts[i]; n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2));
      for (k = i > 1 ? 1 : 0; k <= n; k++) steps.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    [0, 1, 2, 3].forEach(function (c) {
      steps.forEach(function (s, i) {
        var w = l[0] + (l[1] - l[0]) * i / (steps.length - 1 || 1), how = (w >= 3.4 ? THICK : THIN)[c], z;
        if (!how || w < [0, 0, 1.6, 2.6][c]) return;
        w = Math.max(1, w - how[1]); z = Math.max(1, Math.round(w));
        px.rect(Math.round(s[0] - w / 2 - how[0] + 0.01), Math.round(s[1] - w / 2 - how[0] + 0.01), z, z, wood[c]);
      });
    });
    return steps;
  }
  function limbs(px, list, wood) { list.forEach(function (l) { limb(px, l, wood); }); }
  /* Applies move to every point of a list of limbs. */
  function moved(list, move) { return list.map(function (l, n) { return l.slice(0, 2).concat(l.slice(2).map(function (p, i) { return move(p[0], p[1], i, n); })); }); }
  /* One hand-drawn set of limbs gives several trees: mirrored around mid, and nudged a little. */
  function vary(list, mid, flip, seed, much) {
    return moved(list, function (x, y, i, n) {
      if (i) { x += Math.round((H(i, seed + n, 1) - 0.5) * much); y += Math.round((H(i, seed + n, 2) - 0.5) * much * 0.7); }
      return [flip ? 2 * mid - x : x, y];
    });
  }

  /* A tree without leaves, in the snow. The limbs are drawn by hand; the fine twigs grow from them on their own and stop before
     they touch each other. o: {wood, twig: length, up: how strongly twigs turn to the sky, floor: rows at the foot without snow,
     over(): draws what covers the foot of the limbs}. Returns places along the limbs where fruit can hang. */
  function bare(px, list, o, seed) {
    var r = G.seeded(seed), W = px.w, starts = [], places = [], busy, x, y;
    list.forEach(function (l) {
      var steps = limb(px, l, o.wood), n = steps.length - 1, side = r() < 0.5 ? 1 : -1, end = steps[n], a, t, i;
      function heading(i) { var p = steps[i], q = steps[Math.max(0, i - 4)]; return Math.atan2(p[0] - q[0], q[1] - p[1]); }
      a = heading(n);                                                                               // three twigs at the end, more to the left and right on the way
      starts.unshift([end[0], end[1], a + 0.1, 1], [end[0], end[1], a - 0.7, 0.8], [end[0], end[1], a + 0.8, 0.8]);
      for (t = 0.4; t < 1; t += 5 / n * (0.8 + r() * 0.4)) {
        i = Math.round(t * n); starts.push([steps[i][0], steps[i][1], heading(i) + side * (0.8 + r() * 0.35), 0.8 + r() * 0.5]); side = -side;
      }
      [0.95, 0.7, 0.5].forEach(function (t) { var p = steps[Math.round(t * n)]; places.push([Math.round(p[0]), Math.round(p[1])]); });
    });
    if (o.over) o.over();
    drift(px, seed, px.h - (o.floor || 6));
    px.outline(); busy = px.clone();
    function twig(x, y, a, len, forks) {
      var trail = [], X, Y, i, p, q, m;
      function mine(X, Y) { return trail.some(function (t) { return t[0] === X && t[1] === Y; }); }
      for (i = 0; i < len + 3 && trail.length < len; i++) {
        a = (a + (r() - 0.5) * 0.3) * (1 - (o.up || 0.02)); x += Math.sin(a); y -= Math.cos(a); X = Math.round(x); Y = Math.round(y);
        if (X < 1 || Y < 2 || X >= W - 1) break;
        if (busy.get(X, Y) !== '.') { if (trail.length) break; continue; }                          // still on the limb it springs from
        for (m = 0, q = -1; q < 2; q++) for (p = -1; p < 2; p++) if (busy.get(X + p, Y + q) === 'T' && !mine(X + p, Y + q)) m = 1;
        if (m) break;
        trail.push([X, Y]);
      }
      if (trail.length < 2) return;
      trail.forEach(function (t) { px.set(t[0], t[1], o.wood[0]); busy.set(t[0], t[1], 'P'); });     // P: a parent, which its own side twigs may touch
      if (forks && trail.length > 3) { m = trail[trail.length >> 1]; twig(m[0], m[1], a + 0.95, len * 0.7, 0); twig(m[0], m[1], a - 0.95, len * 0.6, 0); }
      trail.forEach(function (t) { busy.set(t[0], t[1], 'T'); });
    }
    starts.forEach(function (s) { twig(s[0], s[1], s[2], s[3] * (o.twig || 5), 1); });
    for (y = 1; y < px.h; y++) for (x = 0; x < W; x++) {
      if (busy.get(x, y) === 'T' && px.get(x, y - 1) === '.' && H(x >> 2, y >> 1, seed) < 0.4) px.set(x, y - 1, 'w');
    }
    return places;
  }

  /* ================================================================== snow */
  /* On limbs and stumps, wherever they are flat enough to hold it: on top of thin ones, and white along the upper side of
     thick ones. Call before the outline. */
  function drift(px, seed, floor) {
    var old = px.clone(), x, y, thick, hold;
    function top(x, y) { return old.get(x, y) !== '.' && old.get(x, y - 1) === '.'; }
    function near(d) { return top(x + d, y) || top(x + d, y - 1) || top(x + d, y + 1); }
    for (y = 3; y < floor; y++) for (x = 1; x < px.w - 1; x++) if (top(x, y)) {
      for (thick = 1; thick < 7 && old.get(x, y + thick) !== '.'; thick++);
      hold = top(x - 1, y) || top(x + 1, y) ? 0.92 : near(1) && near(-1) ? 0.72 : near(1) || near(-1) ? 0.3 : 0;
      if (H(x >> 2, y >> 2, seed) >= hold) continue;
      if (thick < 4) { px.set(x, y - 1, 'w'); continue; }
      px.set(x, y, 'w');
      if (thick > 5) px.set(x, y + 1, H(x, y, seed) < 0.75 ? 'O' : 'w');
      if (hold > 0.9 && H(x >> 1, y, seed + 2) < 0.7) px.set(x, y - 1, 'w');
    }
  }
  /* A little heap of it over the foot of a plant, from x0 to x1 on row y. */
  function snowfoot(px, x0, x1, y) {
    for (var x = x0, i, h; x <= x1; x++) {
      h = Math.round(1.5 * Math.sin((x - x0 + 0.5) / (x1 - x0 + 1) * Math.PI) + (H(x >> 1, y, 3) - 0.4) * 1.4);
      for (i = 0; i <= h; i++) px.set(x, y - i, i === 0 && x > x0 + 2 ? 'O' : 'w');
    }
  }

  /* ================================================================== fruit, and things on the ground */
  /* Stamps fruits at [x, y], each with a little shade on the leaves beneath it, or with a dark ring all round. */
  function hang(px, spots, rows, shade, ring) {
    var around = ring ? [[1, 1], [1, 0], [0, 1], [-1, 0], [0, -1]] : [[1, 1]];
    spots.forEach(function (s) {
      if (shade) rows.forEach(function (r, j) {
        r.split('').forEach(function (c, i) {
          if (c !== '.') around.forEach(function (d) { var x = s[0] + i + d[0], y = s[1] + j + d[1]; if (!/[.k]/.test(px.get(x, y))) px.set(x, y, shade); });
        });
      });
      px.stamp(s[0], s[1], rows);
    });
  }
  /* The same on a bare tree: up to n fruits, each under a bough with room beneath it, and with an outline of its own. */
  function hangBare(px, places, n, rows) {
    var free = px.clone();
    places.forEach(function (p) {
      var x = p[0], y = p[1], room = 0, i, f; if (n < 1 || x < 4 || x > px.w - 5) return;
      while (free.get(x, y) !== '.' && y < p[1] + 5) y++;
      for (i = 0; i < 20; i++) if (free.get(x - 1 + i % 4, y + 1 + (i >> 2)) === '.') room++;
      if (room < 17) return;
      f = new G.Px(px.w, px.h).stamp(x - 1, y, rows).outline(); n--;
      f.d.forEach(function (c, i) { if (c !== '.') { if (c !== 'k' || px.d[i] === '.' || px.d[i] === 'w') px.d[i] = c; free.d[i] = 'x'; } });
    });
  }
  /* Loose leaves on the ground, drawn after the outline so that they lie flat. */
  function litter(px, spots, cols, seed) {
    spots.forEach(function (s, i) {
      var c = cols[Math.floor(H(i, seed, 8) * cols.length)]; if (px.get(s[0], s[1]) !== '.') return;
      px.set(s[0], s[1], c); if (H(i, seed, 9) < 0.6 && px.get(s[0] + 1, s[1]) === '.') px.set(s[0] + 1, s[1], c);
    });
  }
  /* Dead sticks on the ground, free to pick up: [x, y, 1 when it leans the other way] */
  function sticks(px, list) { list.forEach(function (s) { px.stamp(s[0], s[1], s[2] ? ['.d...', 'adcb.', '.aacc', '...aa'] : ['...d.', '.bcda', 'ccaa.', 'aa...']); }); }

  /* ================================================================== the old tree
     The landmark of the garden: a trunk like a twisted rope, roots that snake over the ground, a hollow, hanging vines. */
  var OLD = {
    clumps: [
      [35, 10, 12, 8], [22, 13, 11, 8, 1], [49, 14, 11, 8], [12, 21, 9, 8, 1], [59, 22, 8, 8], [29, 20, 11, 8], [45, 21, 11, 8, 2], [9, 31, 7, 7],
      [61, 32, 7, 7, 2], [19, 30, 10, 8, 1], [52, 31, 9, 8], [35, 28, 11, 7, 1], [11, 40, 8, 6], [59, 41, 8, 6, 2], [23, 38, 8, 5], [47, 38, 8, 5, 2]],
    leaves: [[SPRING, SPRING, SPRING], [SUMMER, SUMMER, SUMMER], [ORANGE, GOLD, RED]],
    fork: [[7, 3, [32, 50], [26, 43], [16, 38]], [7, 3, [38, 50], [45, 44], [56, 39]], [5, 3, [35, 49], [36, 34]]],
    roots: [[6, 1.4, [26, 62], [18, 68], [10, 69], [4, 73]], [6, 1.4, [44, 62], [51, 68], [59, 69], [65, 73]]],
    toes: [[5, 1.6, [30, 65], [24, 71], [16, 73]], [5, 1.6, [40, 65], [46, 71], [54, 73]], [5, 2.2, [36, 64], [35, 70], [32, 73]]],
    limbs: [
      [7, 2, [32, 50], [25, 43], [16, 38], [8, 37]], [3, 1, [20, 40], [14, 31], [8, 26]], [6, 1.4, [33, 48], [28, 36], [21, 25], [18, 14]],
      [3, 1, [25, 31], [31, 22], [29, 11]], [5, 1.2, [35, 48], [38, 34], [36, 22], [40, 9]], [6, 1.4, [38, 48], [46, 36], [51, 25], [56, 14]],
      [3, 1, [49, 30], [44, 21], [47, 11]], [7, 2, [38, 50], [47, 43], [55, 39], [63, 38]], [3, 1, [52, 40], [58, 32], [62, 25]]],
    hollow: ['.bba.', 'bakkb', 'akkkb', 'akkkc', 'akkkd', 'bakcd', '.cdd.'],
    vines: [[8, 46, 6], [15, 45, 9], [21, 42, 5], [49, 42, 6], [55, 46, 8], [62, 46, 5]],                 // [x, y, length]
    moss: [[27, 58], [26, 60], [24, 63], [21, 65], [28, 56], [17, 67], [29, 61], [44, 66], [48, 68], [31, 67], [53, 69]],
    tufts: [[4, 68], [12, 74], [27, 74], [44, 74], [58, 74], [66, 69], [1, 74], [68, 74]],
    daisies: [[7, 64], [21, 74], [50, 74], [62, 66], [36, 74]],
    drifts: [[1, 14], [17, 30], [39, 51], [55, 68]],
    sticks: [[60, 63], [2, 62, 1], [55, 72]]
  };
  /* Ridges wind round the trunk; dark is how many rows at the top lie in the shade of the crown. */
  function oldTrunk(px, dark) {
    for (var y = 46; y <= 68; y++) {
      var t = (y - 46) / 22, mid = 35.5 + Math.sin(y * 0.16) * 0.9, half = 7 + 3.2 * Math.pow(1 - t, 3) + 8.5 * Math.pow(t, 3.2);
      for (var x = Math.ceil(mid - half); x <= mid + half; x++) {
        var u = (x - mid) / half, s = 0.42 - 0.62 * u + 0.42 * Math.sin((u + 0.25 * Math.sin(y * 0.09)) * 9 + y * 0.13) - Math.max(0, 46 + dark - y) * 0.13;
        px.set(x, y, 'abcde'[s > 0.95 ? 4 : s > 0.52 ? 3 : s > 0.08 ? 2 : s > -0.38 ? 1 : 0]);
      }
    }
  }
  /* What grows and lies between the roots; drawn after the outline. */
  function oldGround(px, k, se, full) {
    function free(x, y, rows) { rows.forEach(function (r, j) { r.split('').forEach(function (c, i) { if (c !== '.' && px.get(x + i, y + j) === '.') px.set(x + i, y + j, c); }); }); }
    if (se < 3) OLD.tufts.forEach(function (t, i) { free(t[0] - 1, t[1] - 2, paint([i & 1 ? '3..3' : '...3', '231.', '.12.'], ['hgi', 'gfh', 'dcv'][se])); });
    if (se < 2) OLD.daisies.forEach(function (d, i) { free(d[0] - 1, d[1] - 1, paint(['.1.', '1x1', '.2.'], [i & 1 && !se ? 'CC' : 'ww', 'w1'][se])); });
    if (se === 2) for (var i = 0; i < 34; i++) {
      var x = 1 + Math.floor(H(i, k, 1) * 67), y = 66 + Math.floor(H(i, k, 2) * 9), c = 'vuxrvt'[i % 6];
      if (px.get(x, y) === '.' && px.get(x + 1, y) === '.') px.set(x, y, c).set(x + 1, y, c);
    }
    if (se === 3) OLD.drifts.forEach(function (d) { snowfoot(px, d[0], d[1], 75); });
    sticks(px, some(OLD.sticks, full));
  }
  G.defNode('oldtree', plant(70, 76, function (px, k, se, o) {
    function foot() {
      limbs(px, OLD.roots, 'abcd'); oldTrunk(px, se === 3 ? 0 : 7); limbs(px, OLD.toes, 'abcd');
      px.stamp(36, 54, OLD.hollow);
      if (se < 3) OLD.moss.forEach(function (m, i) { px.stamp(m[0], m[1], [['h', 'h'], ['ih', 'hg'], ['g', 'h']][i % 3]); });
    }
    if (se === 3) bare(px, vary(OLD.limbs, 35, k & 1, 30 + k, 3), { wood: 'abcd', twig: 6, floor: 6, over: foot }, 30 + k);
    else {
      px.oval(35, 39, 23, 8, 'ffa'[se]); limbs(px, OLD.fork, 'aabc');                                  // the dark inside of the crown, and the limbs that vanish into it
      foot();
      crown(px, OLD.clumps, { ramps: OLD.leaves[se], seed: 21 + k * 5 });
      px.outline();
      OLD.vines.forEach(function (v, i) {
        for (var j = 0; j < v[2]; j++) { px.set(v[0], v[1] + j, 'ggt'[se]); if (j % 3 === 1) px.set(v[0] + (i + j & 1 ? 1 : -1), v[1] + j, 'hhu'[se]); }
      });
    }
    oldGround(px, k, se, o.full);
  }));

  /* ================================================================== oak
     The commonest tree, so its four looks differ in build: round, broad on a thick trunk, tall and slim, and one with a low side bough. */
  var OAK = {
    trunks: [
      [11, [
        '...abbba....', '...bccba....', '...dcbba....', '...dccba....', '...dcbba....', '...dccba....', '...dcbbba...',
        '...dccbba...', '..ddcbcbba..', '..dccbcbba..', '.ddcbccbbba.', '.dcbaccbabba', 'dcb..dcb..ba']],
      [10, [
        '...aabbbaa....', '...bccbbbba...', '...dccbcbba...', '...dccbcbba...', '...dcbbcbba...', '...dcbccbba...', '..ddcbccbbba..',
        '..dccbcbbbba..', '..dccbcbcbba..', '.ddcbbcbcbbba.', '.dccbccbbcbba.', 'ddcbaccbabcbba', 'dcb..dcb..bbba']],
      [12, [
        '..abba....', '..dcba....', '..dcba....', '..dcbb....', '..dcba....', '..dcba....', '..dccba...',
        '..dcbba...', '.ddcbba...', '.dccbbba..', '.dcbcbba..', 'ddcbacbba.', 'dcb.dcb.ba']]],
    looks: [                                                                                        // seed, wide and high shape the bare winter crown
      { trunk: 0, clumps: [[17, 10, 8, 6], [10, 12, 6, 6], [24, 12, 6, 6], [8, 18, 5, 5], [26, 18, 5, 5], [17, 16, 8, 7], [12, 22, 6, 5], [22, 22, 6, 5]],
        leaves: [SPRING, SUMMER, ORANGE], sticks: [[27, 35]], seed: 51, wide: 1, high: 1 },
      { trunk: 1, clumps: [[17, 11, 9, 6], [9, 14, 7, 6], [26, 14, 6, 6], [5, 19, 4, 5], [28, 19, 4, 5], [17, 17, 9, 6], [10, 22, 7, 5], [24, 22, 7, 5]],
        leaves: [SPRING, 'fghhi', RED], sticks: [[1, 34, 1]], seed: 66, wide: 1.12, high: 0.84 },
      { trunk: 2, clumps: [[17, 7, 7, 6], [11, 12, 6, 6], [23, 11, 6, 6], [17, 15, 7, 6], [9, 18, 5, 5], [25, 18, 5, 5], [13, 22, 6, 5], [21, 22, 6, 5]],
        leaves: ['fgghj', SUMMER, GOLD], sticks: [[25, 32], [3, 35, 1]], seed: 54, wide: 0.9, high: 1.08 },
      { trunk: 0, clumps: [[14, 8, 8, 6], [7, 13, 6, 6], [21, 12, 6, 6], [14, 15, 8, 6], [8, 19, 6, 5], [18, 20, 6, 4]],
        leaves: [SPRING, SUMMER, RUSSET], sticks: [[4, 33, 1]], seed: 67, wide: 1, high: 1,
        side: [[25, 19, 5, 4], [28, 21, 4, 4]], bough: [2.6, 1.6, [18, 29], [22, 26], [27, 24]] }],
    limbs: [
      [3, 1, [16, 28], [12, 24], [8, 22], [6, 20]], [2.2, 1, [13, 24], [11, 18], [8, 14]], [3, 1, [17, 27], [16, 20], [18, 14], [16, 9]],
      [3, 1, [19, 28], [23, 24], [27, 23], [29, 20]], [2.4, 1, [21, 25], [24, 18], [25, 13], [27, 10]]],
    litter: [[4, 37], [8, 38], [26, 37], [29, 38], [6, 35], [24, 38], [1, 38], [31, 36]],
    stump: [
      '....ddeed.....',
      '..deEEEEeed...',
      '.cEEeddeEEed..',
      '.deEeEEdeEec..',
      '.cdeEeeEEecb..',
      '.dcddeeddcbb..',
      '.dcccccbcbba..',
      'ddcbccbcbbba..',
      'dccbccbcbbbaa.',
      'cb..dcb..bbba.']
  };
  /* The model for all trees (design/ART.md): a trunk set by hand, a crown of round clumps, four pictures of the wind. */
  var OAK_TRUNK = ['..bcd....bcb....acb.', '..bccd...bcb...acb..', '...bccd..bcba..acb..', '....bccd.bcbabacb...', '.....bccdbccbabb....', '......bccdcccbba....', '......bcddccbbba....', '......bcedccbaba....', '......bcedcbkaba....', '......bccdccbaba....', '......bccddccbba....', '.....bbccdeccbbba...', '....bccbcdedcbcbba..', '...bccbbcdcbcbbcbba.', '.bbccb.bccb.bcb.bcba', '.bb....bb...bb....aa'];
  var OAK_CROWN = [[21, 15.5, 13.5, 11, -0.4], [24.5, 6.5, 9, 5.5, 0.06], [13, 8.5, 8, 5.5, 0.06], [33.5, 11, 6.5, 5.5, -0.02], [22, 13, 6.5, 4.5, 0.02], [6, 15.5, 4.5, 4.5, 0.02], [36, 17.5, 4, 4.5, -0.1], [13, 16.5, 6.5, 4.5, 0.03], [29, 17.5, 6.5, 4.5, -0.03], [21, 20, 6.5, 4.5, 0], [35, 23, 4, 3.5, -0.12], [10.5, 23, 6.5, 3.8, -0.04], [30, 24, 5.5, 3.8, -0.08], [22, 26.5, 6.5, 3, -0.1]];
  G.defNode('oak', { sw: 44, sh: 48, gusts: 4, line: false, snow: false, draw: function (px, o) {
    var k = Math.min(3, Math.floor(o.v * 4)), se = o.season, x, y, flat = [1, 0.92, 1.04, 0.96][k], tall = [1, 1.06, 0.94, 1][k], turn = k % 2 ? -1 : 1;
    if (o.cut) { px.stamp(13, 34, ['..eEEEed..', '.eEddddEd.', '.eEdeeEdc.', '.cedddecb.', '.bccccccb.', '.bcdcbcba.', '.bcdcbcba.', 'bbcdccbbba', 'bcc.bcb.ba']); if (se === 3) px.rect(14, 35, 8, 2, 'w').rect(15, 37, 6, 1, '1'); px.contour(); return; }
    px.stamp(11, 30, turn < 0 ? OAK_TRUNK.map(function (r) { return r.split('').reverse().join(''); }) : OAK_TRUNK);
    if (se === 3) { var q = new G.Px(34, 40), l = OAK.looks[k]; bare(q, moved(vary(OAK.limbs, 17, l.seed & 1, l.seed, 2.4), function (x, y) { return [17 + (x - 17) * l.wide, 28 + (y - 28) * l.high]; }), { wood: 'abcd' }, l.seed); px.blit(q, 5, 4); return; }
    for (y = 30; y < 35; y++) for (x = 0; x < 44; x++) if (px.get(x, y) !== '.' && y < 33 + (x % 3)) px.shadeAt(x, y);
    px.leaves(OAK_CROWN.map(function (c) { return [21 + (c[0] - 21) * flat * turn, 27 + (c[1] - 27) * tall, c[2] * flat, c[3] * tall, c[4]]; }), 60 + k * 7, se === 2 ? ['VWtuv', 'pqtuv', 'bctvx', 'VWtJx'][k] : se === 0 ? 'ghiij' : 'fghij', G._.brush.wind(o.wind, 61));
    for (y = 27; y < 34; y++) for (x = 14; x < 30; x++) if (px.get(x, y) === '.' && 'abcd'.indexOf(px.get(x, y + 1)) >= 0) px.set(x, y, se === 2 ? 'V' : 'f');     // no daylight between the boughs
    px.contour(); sticks(px, some([[8, 44], [33, 45], [29, 46], [12, 46]], o.full));
  } });

  /* ================================================================== pine */
  var PINE = {
    skirts: [                                                                                       // [x, top, hem, half width], from the lowest up
      [[12, 24, 32, 10], [12, 17, 26, 9], [12, 10, 19, 7], [12, 2, 12, 5]],
      [[12, 25, 32, 10], [12, 19, 27, 8], [12, 13, 21, 7], [12, 8, 15, 5], [12, 2, 9, 3]],
      [[12, 25, 32, 8], [12, 18, 26, 7], [12, 12, 20, 5], [12, 7, 14, 3]],
      [[12, 25, 32, 11], [13, 19, 27, 9], [12, 13, 22, 8], [12, 7, 16, 6], [12, 2, 10, 4]]],
    trunk: ['..abba...', '..dcbb...', '..dccb...', '..dcbb...', '..dccbb..', '.dcbcbba.', '.cb.cb.b.'],
    cones: [[6, 27], [15, 20], [10, 13], [17, 28]],
    stump: [
      '...eEEEe....',
      '.eEEedeEEe..',
      '.dEeddEeEc..',
      '.ceEEEEecb..',
      '.dcceeccbb..',
      '.dcbccbcba..',
      '.dccbccbba..',
      'dccbcbbcbba.',
      'cb.dcb..bba.']
  };
  /* A stack of skirts of needles. Each is dark where it comes out from under the skirt above and bright at its left tips.
     With snow, the flat of each skirt is white and only the hem stays green. */
  function needles(px, skirts, ramp, snow, seed) {
    skirts.forEach(function (a, n) {
      var cx = a[0], top = a[1], bot = a[2], hw = a[3], above = skirts[n + 1], from = above ? above[2] : top, x, y, u, bough, hem, t, v, s, q, c;
      for (x = -hw; x <= hw; x++) {
        u = x / hw; bough = (Math.abs(x) + (x < 0 ? 1 : 2) + n) & 3;                                  // each tooth of the hem is one bough, four pixels wide
        hem = bot + [0, 1, 1, 0][bough] - Math.round((1 - Math.abs(u)) * 1.5);
        if (Math.abs(x) >= hw - 1) hem = bot + (Math.abs(x) === hw ? 0 : 1);
        for (y = top; y <= hem; y++) {
          t = (y - top) / (bot - top); if (Math.abs(x) > (hw + 0.4) * Math.pow(t, above ? 0.8 : 0.95) + 0.3) continue;
          q = H(x < 0 ? x + y : x - y + 90, seed + n, 3) - 0.5;                                      // needles run down and outwards
          v = above ? (y - from) / (hem - from + 0.01) : 0.35 + t * 0.6;                            // 0 where it comes into sight, 1 at the hem
          s = -0.4 * u + 1.05 * v - 0.5 + q * 0.18 + (x < 0 ? [-0.5, 0, 0.18, 0.05] : [0.05, 0.18, 0, -0.5])[bough] * v - (y === hem ? (u < -0.3 ? 0.1 : 0.4) : 0);
          c = ramp[s > 0.62 ? 4 : s > 0.28 ? 3 : s > 0 ? 2 : s > -0.42 ? 1 : 0];
          if (snow && y < hem - (H(x, n, seed) < 0.5 ? 1 : 0) && v > 0.3 + q * 0.3) c = u > 0.5 + q * 0.5 ? 'o' : u > 0.1 + q * 0.5 ? 'O' : 'w';
          px.set(cx + x, y, c);
        }
      }
    });
  }
  G.defNode('pine', plant(25, 39, function (px, k, se, o) {
    if (o.cut) { px.stamp(6, 29, PINE.stump); if (se === 3) drift(px, k, 36); px.outline(); return; }
    px.stamp(8, 31, PINE.trunk);
    needles(px, PINE.skirts[k], ['ffghj', 'ffghi', 'ffghh', 'ffghh'][se], se === 3, k * 5 + 2);
    if (se < 3) hang(px, PINE.cones.slice(0, se * 2), ['dc', 'cb', 'cb'], 'f');
    if (o.full > 0.3) px.set(10, 34, 'u').set(10, 35, 'x');                                          // beads of resin on the bark
    if (o.full > 0.6) px.set(12, 33, 'v').set(12, 34, 'u');
    px.outline();
  }));

  /* ================================================================== apple tree */
  var APPLE = {
    fruit: ['.a..', '.rr.', 'rSrq', 'rrrq', '.qq.'],
    leaves: [['gCBww', 'hCBBw', 'gCBww', 'gACBw'], [SUMMER, SUMMER, SUMMER, SUMMER], [GOLD, ORANGE, TURNING, GOLD]],        // in spring it is all blossom
    crowns: [
      [[15, 7, 8, 6], [8, 10, 6, 6], [22, 10, 6, 6], [15, 13, 8, 6], [7, 16, 5, 5], [23, 16, 5, 5], [15, 18, 7, 4]],
      [[14, 7, 8, 6], [21, 9, 7, 6], [7, 12, 5, 6], [14, 14, 7, 6], [22, 16, 6, 5], [9, 18, 6, 4]]],
    spots: [
      [[4, 9], [18, 7], [12, 11], [22, 13], [8, 15], [17, 16], [11, 4]],
      [[9, 4], [20, 10], [5, 13], [13, 12], [18, 4], [10, 17], [21, 16]]],
    trunk: [
      '..ab...ab...',
      '..cba.abb...',
      '...cbabb....',
      '...dcbba....',
      '....dcba....',
      '....dcba....',
      '....dcbb....',
      '...ddcbb....',
      '...dccbba...',
      '..ddcbcba...',
      '.ddcbccbba..',
      '.dcbacb.bba.'],
    limbs: [
      [[2.6, 1, [14, 23], [10, 18], [5, 15]], [1.7, 1, [10, 18], [8, 12], [10, 7]], [2.4, 1, [15, 22], [16, 15], [15, 7]],
        [2.6, 1, [16, 23], [20, 18], [25, 16]], [1.7, 1, [20, 18], [23, 11], [21, 7]]],
      [[2.6, 1, [14, 23], [10, 19], [5, 18]], [1.8, 1, [11, 20], [8, 13], [5, 10]], [2.2, 1, [14, 21], [13, 14], [14, 7]],
        [2.6, 1, [16, 23], [20, 17], [20, 10]], [1.8, 1, [19, 19], [25, 15], [26, 11]]]],
    litter: [[5, 29], [8, 30], [22, 29], [25, 30], [3, 30]]
  };
  G.defNode('appletree', plant(30, 32, function (px, k, se, o) {
    var shape = APPLE.crowns[k >> 1], spots = APPLE.spots[k >> 1];
    px.stamp(9, 19, APPLE.trunk);
    if (se === 3) { hangBare(px, bare(px, vary(APPLE.limbs[k >> 1], 15, k & 1, 7 + k, 2), { wood: 'abcd' }, 7 + k), Math.round(o.full * 5), APPLE.fruit); return; }
    crown(px, k & 1 ? mirror(shape, 15) : shape, { ramps: [APPLE.leaves[se][k]], seed: 5 + k * 9, leaf: [4, 3] });
    px.outline();
    hang(px, some(k & 1 ? mirror(spots, 13) : spots, o.full), APPLE.fruit, 'gft'[se]);
    if (se === 0) litter(px, APPLE.litter.concat([[6, 27]]), 'wBwC', k);                              // fallen petals
    if (se === 2) litter(px, APPLE.litter.concat([[21, 27]]), 'uvtr', k);
  }));

  /* ================================================================== fig tree: low and broad, smooth pale stems, big leaves */
  var FIG = {
    fruit: ['.h..', '.zz.', 'zAzy', 'zzzy', '.yy.'],
    leaves: [[SPRING, SPRING, SPRING, SPRING], [SUMMER, SUMMER, SUMMER, SUMMER], [ORANGE, GOLD, ORANGE, 'ghdvx']],
    crowns: [
      [[16, 7, 9, 6], [8, 10, 7, 6], [24, 10, 7, 6], [6, 15, 5, 5], [25, 16, 5, 5], [16, 14, 8, 5]],
      [[14, 7, 9, 6], [23, 8, 7, 6], [7, 12, 6, 6], [25, 14, 5, 6], [16, 14, 8, 5], [9, 17, 5, 4]]],
    spots: [
      [[5, 14], [20, 13], [11, 10], [25, 9], [14, 15], [8, 5], [18, 5]],
      [[6, 9], [18, 12], [24, 15], [11, 14], [15, 5], [23, 7], [5, 16]]],
    foot: ['..4343433...', '.443434343..', '.43.434.543.'],
    stems: [
      [[3, 1.6, [13, 29], [12, 24], [8, 19], [6, 13]], [2.6, 1.4, [18, 29], [20, 24], [24, 19], [27, 13]], [3.4, 1.6, [16, 29], [15, 22], [17, 16], [15, 9]]],
      [[3.2, 1.6, [14, 29], [11, 23], [9, 17], [10, 10]], [2.8, 1.4, [18, 29], [21, 23], [26, 18], [27, 12]], [2.8, 1.4, [16, 28], [17, 21], [18, 14], [20, 8]]]],
    boughs: [[1.8, 1.4, [9, 20], [5, 18], [3, 14]], [1.8, 1.4, [16, 17], [21, 13], [21, 8]], [1.8, 1.4, [23, 20], [28, 19], [29, 15]]]      // seen in winter only
  };
  G.defNode('figtree', plant(32, 32, function (px, k, se, o) {
    var shape = FIG.crowns[k >> 1], spots = FIG.spots[k >> 1], stems = vary(FIG.stems[k >> 1], 16, k & 1, 3 + k, 1.6);
    px.stamp(10, 27, FIG.foot);
    if (se === 3) {
      stems = stems.concat(vary(FIG.boughs, 16, k & 1, k, 1));
      hangBare(px, bare(px, stems, { wood: '5432', twig: 3, up: 0.1 }, 7 + k), Math.round(o.full * 5), FIG.fruit);
      return;
    }
    limbs(px, stems, '5432');
    crown(px, k & 1 ? mirror(shape, 16) : shape, { ramps: [FIG.leaves[se][k]], seed: 3 + k * 7, leaf: [7, 5] });
    px.outline();
    hang(px, some(k & 1 ? mirror(spots, 14) : spots, o.full), FIG.fruit, 'ffb'[se]);
  }));

  /* ================================================================== hazel: many slender stems from one root, broad light leaves */
  var HAZEL = {
    nut: ['.jj.', 'jiih', 'dedc', 'dccb', '.cb.'],
    leaves: [[SPRING, SPRING, SPRING, SPRING], ['fghhi', 'fghhi', 'fghhi', 'fghhi'], [GOLD, GOLD, ORANGE, TURNING]],
    crowns: [
      [[14, 7, 7, 6], [8, 9, 6, 6], [20, 9, 6, 6], [14, 12, 7, 5], [6, 14, 4, 4], [22, 14, 4, 4], [14, 15, 6, 4]],
      [[12, 7, 7, 6], [20, 8, 6, 6], [7, 12, 5, 5], [21, 13, 5, 5], [14, 12, 6, 5], [11, 15, 6, 4]]],
    stems: [
      [[1.8, 1, [12, 28], [10, 24], [6, 18], [4, 12]], [1.8, 1, [13, 28], [12, 22], [10, 15], [10, 8]],
        [1.8, 1, [15, 28], [16, 22], [17, 15], [16, 7]], [1.8, 1, [16, 28], [19, 23], [22, 18], [24, 12]]],
      [[1.8, 1, [12, 28], [9, 23], [6, 17], [5, 11]], [1.8, 1, [14, 28], [13, 21], [13, 14], [12, 6]],
        [1.8, 1, [15, 28], [18, 22], [19, 15], [20, 8]], [1.5, 1, [16, 28], [21, 24], [24, 18], [25, 13]]]],
    spots: [[[5, 10], [18, 8], [12, 12], [10, 4], [20, 14]], [[6, 5], [17, 11], [5, 13], [11, 9], [18, 4]]],
    catkins: [[5, 14], [11, 17], [20, 16], [23, 12], [16, 11]],
    litter: [[4, 28], [6, 27], [23, 28], [25, 27], [2, 27]]
  };
  G.defNode('hazel', plant(28, 30, function (px, k, se, o) {
    var shape = HAZEL.crowns[k >> 1], spots = HAZEL.spots[k >> 1], stems = vary(HAZEL.stems[k >> 1], 14, k & 1, 9 + k, 1.4);
    function foot() { px.rect(9, 29, 11, 1, '.').set(13, 28, '.').set(16, 28, '.').set(10, 28, 'c').set(18, 28, 'b'); }
    if (se === 3) {
      bare(px, stems, { wood: 'abcd', twig: 6, up: 0.08, floor: 4, over: foot }, 12 + k).filter(function (p, i) {
        return i % 3 < 2 && px.get(p[0], p[1] + 3) !== 'b' && p[0] > 3 && p[0] < 24;
      }).forEach(function (p) { px.stamp(p[0] + (p[0] < 14 ? -2 : 2), p[1] + 1, ['x', 'v', 'u']); });          // catkins, out long before the leaves
      return;
    }
    limbs(px, stems, 'abcd'); foot();
    crown(px, k & 1 ? mirror(shape, 14) : shape, { ramps: [HAZEL.leaves[se][k]], seed: 8 + k * 7, leaf: [6, 5] });
    px.outline();
    if (se === 0) hang(px, HAZEL.catkins, ['x', 'v', 'v'], 'g');
    hang(px, some(k & 1 ? mirror(spots, 12) : spots, o.full), HAZEL.nut, 'gft'[se], se < 2);
    if (se === 2) litter(px, HAZEL.litter, 'vxu', k);
  }));

  /* ================================================================== berry bush */
  var BERRY = {
    leaves: [[SPRING, SPRING, SPRING, SPRING], [SUMMER, SUMMER, SUMMER, SUMMER], [ORANGE, RED, GOLD, ORANGE]],
    crowns: [
      [[12, 6, 6, 5], [6, 9, 5, 5], [16, 9, 5, 5], [6, 13, 5, 4], [16, 13, 5, 4], [11, 14, 7, 3], [11, 10, 6, 5]],
      [[8, 6, 5, 4], [14, 7, 6, 5], [5, 11, 4, 5], [17, 12, 4, 5], [11, 14, 7, 3], [10, 11, 6, 5]]],
    canes: [[1.6, 1, [9, 17], [6, 12], [4, 9]], [1.6, 1, [11, 17], [10, 10], [9, 5]], [1.6, 1, [13, 17], [16, 12], [18, 8]], [1.4, 1, [12, 16], [14, 9], [13, 5]]],
    blossom: [[6, 7], [11, 7], [16, 6], [13, 10], [7, 11], [15, 14], [10, 4], [2, 11]],
    spots: [[4, 8], [13, 5], [9, 9], [15, 11], [7, 4], [4, 13], [12, 13], [17, 8], [8, 13]],
    red: ['sr', 'rq'], purple: ['Az', 'zy']
  };
  G.defNode('berrybush', plant(22, 19, function (px, k, se, o) {
    var shape = BERRY.crowns[k >> 1];
    if (se === 3) { bare(px, vary(BERRY.canes, 11, k & 1, k, 1), { wood: 'abcd', twig: 4, floor: 3 }, 4 + k); snowfoot(px, 5, 16, 18); }
    else {
      crown(px, k & 1 ? mirror(shape, 11) : shape, { ramps: [BERRY.leaves[se][k]], seed: 4 + k * 7, leaf: [3, 3], under: 1 });
      px.outline();
    }
    if (se === 0) BERRY.blossom.forEach(function (b, i) { if (px.get(b[0], b[1]) !== '.') px.stamp(b[0] - 1, b[1] - 1, i & 1 ? ['.w.', 'wxw', '.w.'] : ['w.', '1w']); });
    some(BERRY.spots, o.full).forEach(function (s, i) {                                              // mostly red on some bushes, mostly purple on others
      hang(px, [s], (k & 1) === (i % 3 === 2 ? 1 : 0) ? BERRY.red : BERRY.purple, se === 3 ? null : 'ffb'[se]);
    });
  }));

  /* ================================================================== bee tree: a gnarled old tree with a golden nest under its bough */
  var HIVE = {
    leaves: [[SPRING, SPRING, SPRING, SPRING], [SUMMER, SUMMER, SUMMER, SUMMER], [RUSSET, ORANGE, GOLD, RED]],
    crowns: [
      [[15, 7, 8, 6], [7, 9, 5, 5], [24, 9, 7, 6], [12, 13, 7, 4], [20, 13, 6, 4]],
      [[13, 7, 8, 6], [22, 8, 7, 6], [6, 11, 4, 4], [28, 11, 4, 4], [16, 12, 8, 5]]],
    limbs: [[3, 1.8, [13, 22], [20, 18], [30, 16]], [2.6, 1, [11, 16], [8, 11], [5, 5]], [2.6, 1, [13, 16], [15, 9], [14, 4]], [1.8, 1, [21, 17], [23, 10], [26, 6]]],
    bee: ['.OO.', 'vkvk', '.vk.'],
    nest: [
      '...xvu...',
      '..Xxvvut.',
      '.uuvvuut.',
      '.Xxxvvvut',
      'Xxxvvvvut',
      'uuvkkvuut',
      'Xxvkkavut',
      '.uuvvuut.',
      '.Xxxvvut.',
      '..xvvut..',
      '...uut...'],
    trunk: [
      '....cdccbbba....',
      '....dccbbcba....',
      '....dcbbccba....',
      '.....dcbcbba....',
      '.....dccbcba....',
      '.....cdcbbba....',
      '....bcdccbba....',
      '....cdccbbba....',
      '....dccbaaba....',
      '....dcbakkcb....',
      '....dcbakkdb....',
      '....dccbccdb....',
      '....ddccccba....',
      '....dcbccbba....',
      '...ddcbbcbba....',
      '...dccbcccba....',
      '...dcbbcbbbba...',
      '..ddcbccbcbba...',
      '..dccbcbbccbba..',
      '.ddcbbcbacbbba..',
      'ddcb.dcba.cbbba.',
      'cb...cb....bb.ba']
  };
  G.defNode('hive', plant(36, 37, function (px, k, se, o) {
    var left = k & 1, nestX = left ? 6 : 21, shape = HIVE.crowns[k >> 1], nest = new G.Px(px.w, px.h).stamp(nestX, 18, HIVE.nest);     // the nest hangs on either side
    var boughs = moved(HIVE.limbs, function (x, y) { return [left ? 35 - x : x, y]; });
    function foot() { px.stamp(left ? 14 : 3, 14, HIVE.trunk); }
    if (se === 3) bare(px, boughs, { wood: 'abcd', floor: 8, over: foot }, 5 + k);
    else {
      limb(px, boughs[0], 'abcd'); foot();
      crown(px, left ? mirror(shape, 17.5) : shape, { ramps: [HIVE.leaves[se][k]], seed: 6 + k * 7 });
      px.outline();
    }
    if (o.full < 0.2) nest.swap({ X: 'v', x: 'u', v: 'u', u: 't', t: 'b' });
    if (o.full > 0.6) nest.stamp(nestX + 3, 28, ['x.', 'v.', 'x.', 'v.']);                            // honey running over
    if (se === 3) nest.rect(nestX + 2, 18, 5, 1, 'w');
    px.blit(nest.outline(), 0, 0);
    if (se < 3 && !o.still) px.stamp(left ? 1 : 31, 21, HIVE.bee).stamp(left ? 4 : 28, 31, HIVE.bee);             // in winter the bees stay in
  }));

  /* ================================================================== rubber tree: tall, smooth and pale, glossy leaves, a cup for the milk */
  var RUBBER = {
    crowns: [
      [[14, 6, 8, 5], [7, 8, 5, 5], [20, 10, 4, 5], [6, 13, 4, 3], [13, 12, 7, 4]],
      [[12, 6, 7, 5], [18, 8, 6, 5], [6, 11, 4, 4], [14, 12, 7, 4], [20, 13, 4, 3]]],
    foot: ['..21223..', '..212234.', '.2123233.', '21.23.334']
  };
  G.defNode('rubbertree', plant(26, 38, function (px, k, se, o) {
    var shape = RUBBER.crowns[k >> 1], milk = o.full > 0.3, d = px.d, i;
    limbs(px, [[2, 1.4, [13, 18], [8, 12]], [2, 1.4, [13, 18], [19, 12]], [4.6, 3.4, [13, 34], [k & 1 ? 12 : 14, 24], [13, 14]]], '4321');
    px.stamp(9, 32, RUBBER.foot).rect(12, 19, 2, 1, '3').rect(13, 24, 2, 1, '3').rect(12, 31, 2, 1, '3');           // faint rings in the bark
    crown(px, k & 1 ? mirror(shape, 13) : shape, { ramps: [se & 1 ? SUMMER : SPRING], seed: 6 + k * 7, leaf: [6, 4] });
    for (i = 0; i < d.length; i++) if (/[ij]/.test(d[i]) && d[i - 1] === d[i] && d[i + 1] === d[i] && H(i, k, 9) < 0.3) d[i] = 'O';     // glossy leaves catch the light
    px.line(11, 22, 15, 25, 'c').line(11, 23, 15, 26, milk ? 'w' : '4');                               // the cut, and the milk running down it
    if (milk) px.set(15, 27, 'w');
    if (se === 3) px.snow(2);
    px.outline();
    px.blit(new G.Px(px.w, px.h).stamp(13, 28, [o.full > 0.6 ? 'dwwwb' : 'daaab', 'dcccb', '.cbb.']).outline(), 0, 0);
  }));

  /* ================================================================== small plants
     These can be walked through, and most are thinner than their outline would be. So they get a soft line of dark green or dark
     straw in place of ink, and none at the tips. Only what stands in the way, trees and bushes, is drawn in black. */
  var LINE = 'ggbb', BLADES = ['ghij', 'ghij', 'cvxXh', 'bcde'];                                      // by season
  function soften(px, c) {
    var old = px.clone(), x, y, n, i;
    for (y = 0; y < px.h; y++) for (x = 0; x < px.w; x++) if (old.get(x, y) === '.') {
      for (n = 0, i = 0; i < 9; i++) if (i !== 4 && old.get(x - 1 + i % 3, y - 1 + (i / 3 | 0)) !== '.') n++;
      if (n > 2) px.set(x, y, c);
    }
  }
  /* Blades of grass, each arched from its foot over a bend to its tip: [foot x, y, bend x, y, tip x, y]. Two pixels wide, lit on the
     left, thin at the tip. cols: dark edge, base, light, tip, and, if given, base near the foot (autumn grass is still green there).
     share draws them shorter. */
  function tuft(px, list, cols, share) {
    list.forEach(function (b) {
      var len = share === undefined ? 1 : share, last = '', i, t, X, Y;
      function curve(c) { return Math.round((1 - t) * (1 - t) * b[c] + 2 * t * (1 - t) * (b[c] + (b[c + 2] - b[c]) * len) + t * t * (b[c] + (b[c + 4] - b[c]) * len)); }
      for (i = 0; i <= 40; i++) {
        t = i / 40; X = curve(0); Y = curve(1);
        if (X + ',' + Y === last) continue; last = X + ',' + Y;
        if (t < 0.72) px.set(X + 1, Y, cols[0]);
        px.set(X, Y, t > 0.8 ? cols[3] : t < 0.35 ? cols[4] || cols[1] : cols[2]);
      }
    });
  }
  /* The same blades leaning the other way, in a picture w wide. */
  function turned(list, w) { return list.map(function (b) { return b.map(function (n, i) { return i & 1 ? n : w - n; }); }); }

  /* ------------------------------------------------------------------ tall grass */
  var GRASS = [
    [[8, 14, 5, 9, 3, 4], [11, 14, 14, 8, 15, 3], [7, 14, 4, 11, 1, 10], [12, 14, 15, 11, 18, 10], [9, 15, 9, 7, 10, 1], [7, 15, 7, 10, 6, 7], [11, 15, 12, 11, 13, 7]],
    [[8, 14, 6, 8, 6, 2], [11, 14, 13, 7, 12, 1], [7, 14, 3, 10, 1, 7], [12, 14, 15, 9, 17, 5], [9, 15, 8, 10, 9, 5], [12, 15, 14, 12, 16, 11], [7, 15, 5, 13, 3, 12]]];
  var DRY = [[5, 15, 4, 10, 1, 8], [8, 15, 8, 8, 6, 4], [11, 15, 12, 9, 15, 6], [14, 15, 15, 12, 18, 11]];            // what is left of it in winter
  G.defNode('tallgrass', plant(20, 17, function (px, k, se, o) {
    var share = [0.35, 0.65, 0.85, 1][Math.round(o.full * 3)] * (se ? 1 : 0.85), list = se === 3 ? DRY : GRASS[k & 1];
    if (k & 2) list = turned(list, 19);
    if (se === 3) { tuft(px, list, k & 1 ? 'bcde' : 'bdeE', 0.55 + 0.45 * o.full); snowfoot(px, 3, 16, 16); return; }
    tuft(px, list, BLADES[se], share);
    soften(px, LINE[se]);
    if (se) some([list[0], list[1], list[4]], o.full).forEach(function (b) {                         // seed heads on the tall ones
      px.stamp(Math.round(b[0] + (b[4] - b[0]) * share) - 1, Math.round(b[1] + (b[5] - b[1]) * share), paint(['.1', '12', '12', '.2'], ['', 'Ed', 'dt'][se]));
    });
  }));

  /* ------------------------------------------------------------------ reeds: long blades and brown heads */
  var REEDS = {
    heads: [[[9, 2], [14, 4], [4, 6], [17, 10]], [[12, 2], [6, 3], [9, 7], [2, 9]], [[8, 2], [13, 5], [4, 7], [16, 8]], [[10, 2], [5, 4], [15, 5], [2, 9]]],
    back: [[9, 21, 6, 13, 2, 9], [12, 21, 15, 13, 19, 9], [8, 21, 4, 17, 1, 16], [12, 21, 16, 17, 19, 16]],
    front: [[10, 22, 8, 14, 7, 8], [11, 22, 13, 15, 13, 10], [8, 22, 7, 18, 4, 14], [12, 22, 14, 18, 16, 14]],
    winter: [[7, 22, 5, 15, 1, 13], [14, 22, 15, 14, 19, 11]]
  };
  G.defNode('reeds', plant(21, 24, function (px, k, se, o) {
    var cols = BLADES[se], heads = some(REEDS.heads[k], o.full), share = 0.45 + 0.55 * o.full;
    if (se === 3) {
      tuft(px, REEDS.winter, cols, share);
      heads.forEach(function (h) { px.line(10 + (h[0] - 9.5) * 0.8, 22, h[0] + 1, h[1] + 6, 'c'); });
      heads.forEach(function (h) { px.stamp(h[0], h[1], ['.d', 'ww', 'dc', 'cb', 'cb', 'cb', 'ba']); });
      snowfoot(px, 4, 17, 23);
      return;
    }
    tuft(px, REEDS.back, cols, share);
    heads.forEach(function (h) { var x = 10 + (h[0] - 9.5) * 0.45; px.line(x + 1, 21, h[0] + 1, h[1] + 6, cols[0]).line(x, 21, h[0], h[1] + 6, cols[1]); });
    tuft(px, REEDS.front, cols, share);
    soften(px, LINE[se]);
    heads.forEach(function (h) { px.stamp(h[0], h[1], ['.d', '.d', 'dc', 'dc', 'cb', 'cb', 'cb', 'ba']); });
  }));

  /* ------------------------------------------------------------------ flax and wild grain: two rows of heads on a stand of stems */
  /* [x, y] of each head. The list runs from the last to be picked to the first, so that what is left stays spread out. */
  var ROWS = [
    [[4, 2], [11, 2], [7, 1], [5, 5], [9, 6], [1, 6], [13, 5]], [[5, 1], [12, 1], [8, 2], [6, 6], [10, 5], [2, 5], [14, 6]],
    [[10, 1], [4, 2], [7, 2], [12, 4], [8, 6], [2, 5], [5, 7]], [[6, 1], [12, 2], [9, 1], [7, 6], [3, 5], [11, 6], [1, 3]]];
  /* y is the row of the ground. Returns the heads that are left. */
  function stand(px, k, se, full, y) {
    var heads = ROWS[k], left = some(heads, full), n = left.length, cols = BLADES[se];
    if (n) tuft(px, [[6, y - 1, 4, y - 4, 2, y - 5], [12, y - 1, 14, y - 4, 16, y - 5]], cols);
    heads.forEach(function (h, i) {
      var x = h[0] + 1, foot = 9 + (x - 9) * 0.55, low = y - (Math.abs(x - 9) > 3 ? 1 : 0), cut = i >= n;
      var tx = cut ? foot + (x - foot) * 0.3 : x, ty = cut ? y - 4 + (i & 1) : h[1] + 3;
      px.line(foot + 1, low, tx + 1, ty + 1, cols[0]).line(foot, low, tx, ty, cols[1 + i % 2]);
      if (cut) px.set(tx, ty, cols[3]);                                                              // the pale end of a cut stem
    });
    tuft(px, n ? [[8, y, 7, y - 3, 5, y - 5], [11, y, 12, y - 3, 14, y - 5]] : [[8, y, 6, y - 1, 4, y - 2], [11, y, 13, y - 1, 15, y - 3]], cols);
    soften(px, LINE[se]);
    return left;
  }
  /* The few thin stalks that outlast the winter, each with a cap of snow on its head and a dead leaf. */
  function outlast(px, k, full, y, head) {
    some([[6, 1], [14, 3], [10, 5], [2, 4]], full).forEach(function (h, i) {
      var x = k & 1 ? 15 - h[0] : h[0], top = h[1] + (k >> 1), foot = 9 + (x - 8) * 0.8, side = i & 1 ? 1 : -1, low = y - 4 - i % 2;
      px.line(foot, y, x + 1, top + 3, 'c').set(foot, low, 'c').set(foot + side, low - 1, 'd').set(foot + 2 * side, low, 'd');
      px.stamp(x, top, head);
    });
    snowfoot(px, 2, 15, y + 1);
  }
  G.defNode('flaxpatch', plant(18, 17, function (px, k, se, o) {
    var bud = ['.n.', '.i.', '.h.'], bloom = ['oon', 'oxn', 'nmm'], pod = ['.d.', 'dct', '.tb'];
    if (se === 3) { outlast(px, k, o.full, 15, ['.w.', 'wdb', 'dcb', '.b.']); return; }
    stand(px, k, se, o.full, 15).forEach(function (h, i) { px.stamp(h[0], h[1], se === 0 && i % 3 === 2 ? bud : se < 2 || i % 3 === 0 ? bloom : pod); });
  }));
  G.defNode('wildgrain', plant(18, 19, function (px, k, se, o) {
    var ear = ['.1.', '122', '213', '123', '223', '.3.'];
    if (se === 3) { outlast(px, k, o.full, 17, ['.w.', 'wed', 'edc', 'dec', 'edc', '.c.']); return; }
    stand(px, k, se, o.full, 17).forEach(function (h) { px.stamp(h[0], h[1], paint(ear, ['xih', 'xvi', 'Xvu'][se])); });
  }));

  /* ------------------------------------------------------------------ wild roots: broad leaves, and round shoulders above the soil */
  var ROOT = {
    spots: [[1, 3, 1], [11, 3, 2], [6, 5, 0]],                                                       // [x, y, how many are left when this one is gone]
    leaves: [
      ['...33....', '.3.332.3.', '33.322.32', '332322322', '.3323221.', '..32221..', '...211...'],
      ['..3...3..', '.332.332.', '.3323322.', '333232221', '.3232221.', '..22221..', '...211...']],
    root: ['.123.', '11223', '12233', '.233.'], kinds: ['vut', 'Eed', 'vut', 'Azy']
  };
  G.defNode('rootpatch', plant(22, 17, function (px, k, se, o) {
    var n = Math.round(o.full * 3);
    px.oval(10.5, 14, 8, 1.4, 'b').rect(4, 13, 13, 1, 'c');
    ROOT.spots.forEach(function (t, i) {
      if (t[2] >= n) { px.rect(t[0] + 3, t[1] + 9, 3, 1, 'a').set(t[0] + 6, t[1] + 9, 'd'); return; }  // only a hole where it was dug
      px.stamp(t[0], t[1] + (se === 3 ? 2 : 0), paint(ROOT.leaves[(k + i) & 1].slice(0, se === 3 ? 5 : 7), ['ghi', 'fgh', 'cdv', 'bcd'][se]));
      px.stamp(t[0] + 2, t[1] + 7, paint(ROOT.root, ROOT.kinds[k]));
    });
    soften(px, LINE[se]);
    if (se === 3) px.rect(3, 14, 4, 1, 'w').rect(13, 15, 5, 1, 'w').rect(7, 15, 3, 1, 'O');
  }, true));

  /* ------------------------------------------------------------------ mushrooms: cep, birch bolete, chanterelle, russula */
  var CAPS = {                                                                                      // 1 to 4 the cap, 5 its underside, 6 and 7 the stalk
    big: ['..2233..', '.2122334', '21223334', '22233344', '.544445.', '..667...', '..667...', '..6677..', '..6777..'],
    mid: ['.223.', '21234', '22344', '.555.', '.667.', '.667.'],
    small: ['.22.', '2134', '.55.', '.67.', '.67.'],
    funnel: ['2.112.3', '2211233', '.21223.', '..123..', '..123..', '..223..', '..223..']
  };
  var FUNGI = [
    ['EdcbaEe', ['big', 6, 3], ['mid', 1, 7], ['small', 13, 8]], ['Suttaee', ['big', 3, 3], ['mid', 11, 6], ['small', 1, 8]],
    ['XvutuEe', ['funnel', 5, 5], ['funnel', 10, 6], ['small', 1, 8]], ['SrqpaEe', ['big', 7, 3], ['small', 3, 6], ['mid', 1, 7]]];
  G.defNode('mushrooms', plant(18, 14, function (px, k, se, o) {
    px.oval(8.5, 12, 7, 1, 'fgbb'[se]);
    some(FUNGI[k].slice(1), o.full).reverse().forEach(function (m) { px.stamp(m[1], m[2], paint(CAPS[m[0]], FUNGI[k][0])); });
    if (o.full < 0.2) px.stamp(8, 10, ['ee', 'Ee']);                                                 // only a cut stalk is left
    px.outline('a');
    px.set(4, 12, 'ihuw'[se]).set(5, 11, 'ihuw'[se]).set(13, 12, 'ihvw'[se]).set(12, 12, 'ihvw'[se]);
    if (se === 3) { px.snow(1); snowfoot(px, 3, 14, 13); }
  }, true));

  /* ------------------------------------------------------------------ herbs: small cushions of leaves. Lavender, chamomile, sage, wort */
  /* leaf: one little leaf, 1 its lit side, 2 its shaded side. cols: gaps, then shaded, middle, light and sparkling leaves, by season
     (in winter the lit leaves carry snow). */
  var HERBS = [
    { leaf: ['1.', '12', '.2'], cols: ['gghij', 'gghij', 'gghde', 'gghOw'], tip: ['.B', 'BA', 'Az', 'zA', '.z'], spots: [[9, 1], [4, 2], [14, 3], [6, 4], [12, 5]] },
    { leaf: ['1.1', '.2.'], cols: ['gghij', 'gghij', 'gghdx', 'gghOw'], tip: ['.w.', 'wxw', '.w1'], spots: [[8, 1], [3, 4], [14, 4], [6, 6], [11, 7]] },
    { leaf: ['111', '122', '.2.'], cols: ['ghiiH', 'ghiiH', 'gFhHe', 'ghiOw'], tip: ['.B', 'oA', 'nz'], spots: [[10, 1], [5, 2], [14, 4], [2, 6], [8, 4]] },
    { leaf: ['11', '22'], cols: ['gghij', 'gghij', 'ghtdv', 'gghOw'], tip: ['.x', 'xv', 'vu'], spots: [[7, 1], [12, 2], [3, 3], [10, 4], [16, 5]] }];
  G.defNode('herbs', plant(20, 16, function (px, k, se, o) {
    var herb = HERBS[k], c = herb.cols[se], picked = o.full < 0.2, low = picked ? 3 : se === 3 ? 1 : 0, wide = picked ? 5.4 : 8.4;
    var tips = some(herb.spots, o.full), step = herb.leaf[0].length + 1, i, j, x, y, s, t, half;
    tips.forEach(function (s) { px.line(s[0], s[1] + 2, 9.5 + (s[0] - 9) * 0.6, 11, c[1]); });
    px.oval(9.5, 11 + low / 2, wide - 0.4, 4 - low / 2, c[0]);
    for (j = 0, y = 5 + low; y < 13; j++, y += 2) {                                                  // rows of leaves, lit from the upper left
      half = wide * Math.sqrt(1 - Math.pow((y - 11.5 - low / 3) / (7.4 - low), 2)); if (!(half > 1)) continue;
      for (x = -half + (j & 1 ? step / 2 : 0), i = 0; x < half - 1; x += step, i++) {
        s = 1.9 - x / 8 * 0.9 - (y - 5) / 7 * 0.9 + (H(i, j, k) - 0.5) * 0.9; t = s > 2.2 ? 3 : s > 1.3 ? 2 : s > 0.5 ? 1 : 0;
        px.stamp(Math.round(9.2 + x), y + (H(j, i, k) < 0.3 ? 1 : 0), paint(herb.leaf, [c[Math.min(4, t + 2)], c[t + 1]]));
      }
    }
    soften(px, LINE[se]);
    tips.forEach(function (s) { px.stamp(s[0], s[1], se === 3 ? ['.w', 'dc', '.b'] : herb.tip); });     // in winter only dry stalks
    if (se === 3) snowfoot(px, 3, 16, 15);
  }, true));

  /* ------------------------------------------------------------------ flowers */
  var BLOOMS = {
    daisy: ['.1.1.', '11111', '.1x1.', '11211', '.2.2.'],
    poppy: ['.11.1', '11112', '11k22', '.222.'],
    star: ['.1.', '1x2', '.2.'],
    bell: ['.11.', '1112', '1222', '2.2.'],
    snowdrop: ['.hh', '.w.', 'ww1', '.1.']
  };
  var BEDS = [                                                                                      // two kinds of flower for each look and season; winter has snowdrops
    [['poppy', 'rq', 'daisy', 'w1'], ['poppy', 'rq', 'daisy', 'w1'], ['daisy', 'ut', 'star', 'vu']],
    [['bell', 'CA', 'star', 'Bz'], ['daisy', 'CA', 'star', 'Bz'], ['daisy', 'Az', 'star', 'BA']],
    [['bell', 'xv', 'star', 'w2'], ['daisy', 'vu', 'star', 'xv'], ['daisy', 'vu', 'star', 'rq']],
    [['bell', 'nm', 'star', 'w2'], ['daisy', 'on', 'star', 'w2'], ['daisy', 'rq', 'star', 'xv']]];
  var FLOWERS = {
    spots: [
      [[7, 1], [1, 5], [13, 3], [5, 8], [11, 8]], [[4, 2], [11, 1], [1, 8], [14, 6], [7, 7]],
      [[8, 2], [2, 3], [13, 5], [4, 9], [10, 8]], [[5, 1], [12, 2], [1, 6], [8, 6], [14, 8]]],
    leaves: [
      [6, 14, 4, 11, 2, 9], [13, 14, 15, 11, 17, 9], [8, 14, 7, 10, 6, 7], [11, 14, 12, 10, 13, 7], [10, 15, 10, 11, 10, 9],
      [6, 15, 4, 13, 3, 12], [13, 15, 15, 13, 16, 12], [8, 15, 7, 13, 7, 11], [12, 15, 12, 13, 13, 11]]
  };
  G.defNode('flowers', plant(20, 17, function (px, k, se, o) {
    var bed = se === 3 ? ['snowdrop', '2', 'snowdrop', '2'] : BEDS[k][se], spots = some(FLOWERS.spots[k], o.full);
    spots.forEach(function (s) { px.line(s[0] + 1, s[1] + 3, 9.5 + (s[0] - 8) * 0.7, 13, 'h'); });
    tuft(px, FLOWERS.leaves, ['ghij', 'ghij', 'ghid', 'fghi'][se], se === 3 ? 0.7 : 1);
    spots.forEach(function (s, i) { var b = (i & 1) * 2; px.stamp(s[0], s[1], paint(BLOOMS[bed[b]], bed[b + 1])); });
    soften(px, 'g');
    if (se === 3) snowfoot(px, 4, 15, 16);
  }, true));
  /* ================================================================== plants of warm countries (design/MORE.md): cotton, coffee, and the vine that spice grows on */
  /* One thing with a dark line of its own, laid over the picture. */
  function on(px, x, y, rows, line) { var q = new G.Px(px.w, px.h).stamp(x, y, rows); px.blit(q.outline(line), 0, 0); }
  var COTTON = {
    leaves: [SPRING, SUMMER, RUSSET],
    crowns: [
      [[12, 8, 5, 4], [6, 11, 4, 4], [18, 11, 4, 4], [12, 14, 8, 4]],
      [[8, 8, 4, 4], [16, 9, 5, 4], [5, 13, 4, 3], [19, 14, 4, 3], [12, 13, 7, 5]]],
    canes: [[1.8, 1, [10, 20], [7, 13], [4, 8]], [1.8, 1, [12, 20], [11, 12], [10, 4]], [1.8, 1, [14, 20], [17, 13], [20, 8]], [1.4, 1, [13, 18], [15, 11], [15, 5]]],
    bolls: [[9, 2], [1, 8], [17, 7], [11, 9], [6, 14], [16, 13], [4, 4], [14, 4]],
    boll: ['.w.w.', 'wwwww', 'w1w11', '.1c1.', '..b..'], bud: ['.x.', 'xXv', '.i.']
  };
  G.defNode('cottonbush', plant(24, 21, function (px, k, se, o) {
    var shape = COTTON.crowns[k >> 1];
    if (se === 3) { limbs(px, vary(COTTON.canes, 12, k & 1, k, 1), 'abcd'); px.outline(); [[4, 9], [19, 10], [13, 12]].forEach(function (s) { px.stamp(s[0], s[1], ['.c.', 'dcb', '.b.']); }); snowfoot(px, 6, 17, 20); }
    else { limbs(px, [[2, 1.4, [10, 20], [9, 14]], [2, 1.4, [14, 20], [15, 14]]], 'abcc'); crown(px, k & 1 ? mirror(shape, 12) : shape, { ramps: [COTTON.leaves[se]], seed: 3 + k * 5, leaf: [4, 3], under: 1 }); px.outline(); }
    if (se === 0) [[7, 6], [15, 5], [19, 12], [10, 11]].forEach(function (s) { px.stamp(s[0], s[1], COTTON.bud); });
    some(COTTON.bolls, o.full).forEach(function (s) { on(px, (k & 1 ? 19 - s[0] : s[0]), s[1], COTTON.boll, se === 2 || se === 3 ? 'a' : 'f'); });
  }));

  var COFFEE = {
    leaves: ['fghij', 'fgghj', 'fgghi', 'fgghi'],
    crowns: [
      [[12, 6, 6, 5], [6, 10, 5, 5], [18, 10, 5, 5], [12, 14, 8, 5]],
      [[9, 6, 5, 5], [16, 7, 5, 5], [5, 12, 4, 5], [19, 13, 4, 5], [12, 13, 7, 5]]],
    spots: [[6, 6], [14, 4], [10, 10], [18, 9], [4, 11], [14, 14], [8, 15], [19, 14], [11, 6]],
    ripe: ['sr.', 'rqs', '.rq'], green: ['ji.', 'ihx', '.vu']
  };
  G.defNode('coffeebush', plant(24, 25, function (px, k, se, o) {
    var shape = COFFEE.crowns[k >> 1]; if (k & 1) shape = mirror(shape, 12);
    limbs(px, [[2, 1.6, [9, 24], [10, 16]], [2.4, 1.8, [12, 24], [12, 15]], [2, 1.6, [15, 24], [14, 16]]], 'abcd');
    crown(px, shape, { ramps: [COFFEE.leaves[se]], seed: 9 + k * 4, leaf: [5, 3], under: 2 }); if (se === 3) px.snow(2); px.outline();
    if (se === 0) [[4, 8], [11, 3], [17, 6], [9, 12], [20, 12], [14, 10]].forEach(function (s) { px.stamp(s[0], s[1], ['.w.', 'wXw', '.w.']); });
    some(COFFEE.spots, o.full).forEach(function (s, i) { hang(px, [k & 1 ? [21 - s[0], s[1]] : s], (i + k) % 4 === 3 ? COFFEE.green : COFFEE.ripe, 'f', true); });
    if (se === 3) snowfoot(px, 6, 18, 24);
  }));

  var VINE = {
    leaf: [['ii.ii', 'jihhg', 'ihihg', '.hhg.', '..g..'], ['.ihh.', 'jiihg', 'ihhhg', 'hhgg.', 'g....'], ['.iih.', 'iihhg', 'ihihg', '.hhgg', '....g']],
    places: [[8, 1, 0], [3, 5, 1], [13, 6, 2], [7, 9, 0], [2, 13, 1], [14, 13, 2], [8, 17, 0], [4, 21, 1], [13, 20, 2]],
    strands: [[5, 9], [16, 10], [11, 13], [4, 17], [17, 17], [9, 21], [13, 24]],
    colors: ['srq', 'xvu', '4Kk', 'srq']
  };
  /* A pole or a dead tree, whatever was there first, and the vine that has made it its own. */
  G.defNode('spicevine', plant(22, 32, function (px, k, se, o) {
    var tint = [{ i: 'j', h: 'i', g: 'h' }, {}, { i: 'i', j: 'x' }, { j: 'w', i: 'h', h: 'g', g: 'f' }][se], y;
    limbs(px, k & 1 ? [[4, 3, [11, 31], [11, 14], [12, 3]], [2, 1, [12, 15], [17, 9]]] : [[3.4, 2.6, [10, 31], [11, 14], [10, 2]]], 'abcd'); px.outline();
    for (y = 4; y < 29; y++) px.set(10.5 + Math.sin(y * 0.55 + k) * 2.6, y, y & 1 ? 'h' : 'g');
    VINE.places.forEach(function (p, i) { var q; if (o.full < 0.2 && i % 4 === 3) return; q = new G.Px(22, 32).stamp((k & 1 ? 16 - p[0] : p[0]), p[1], VINE.leaf[p[2] ? 3 - p[2] === 1 === !(k & 1) ? 2 : 1 : 0]).swap(tint); if (se === 3) q.snow(1); px.blit(q.outline('f'), 0, 0); });
    some(VINE.strands, o.full).forEach(function (s, i) { var c = VINE.colors[(i + k) % 4]; on(px, k & 1 ? 20 - s[0] : s[0], s[1], [c[1] + '.', c[0] + c[2], c[1] + c[1], c[0] + c[2], c[1] + c[2], '.' + c[2]], se === 3 ? 'k' : 'f'); });
    if (se === 0) [[7, 6], [15, 12], [5, 19]].forEach(function (s) { px.stamp(s[0], s[1], ['X', 'X', 'x', 'x']); });
    if (se === 3) snowfoot(px, 6, 15, 31); else px.stamp(6, 29, paint(['1..2...1', '21.21.12'], ['hg', 'hg', 'dc'][se]));
  }));
  /* The tools of this file, for js/63-young-art.js. */
  G._.plantKit = { plant: plant, crown: crown, limb: limb, limbs: limbs, bare: bare, drift: drift, snowfoot: snowfoot, needles: needles, tuft: tuft, soften: soften, mirror: mirror, litter: litter, SPRING: SPRING, SUMMER: SUMMER, ORANGE: ORANGE, RED: RED, GOLD: GOLD, RUSSET: RUSSET };
})();
