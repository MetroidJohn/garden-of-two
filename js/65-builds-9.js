/* Garden of Two — buildings, part 9: the pieces of great works (js/49-works.js): a wall around a town with posts, towers and gates, a paved square, young trees, flower beds, lights,
   a tower, a monument, a statue of somebody, a great hall, steps to the water, a fountain, milestones.
   Pieces come in different lengths and have to join without a seam, so most of them set the size of their picture themselves. Everything is also drawn unfinished. */
(function () {
  'use strict';
  var hash = G.hash;
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  function tone(row, v) { return row[G.clamp(Math.round(v), 0, row.length - 1)]; }
  /* One thing on its own sheet, with snow on it and a dark line around it, laid over the picture. */
  function layer(px, o, snow, draw, line) { var p = new G.Px(px.w, px.h); draw(p); if (snow && o.season === 3) p.snow(snow); px.blit(p.outline(line), 0, 0); }
  function size(px, w, h) { px.w = w; px.h = h; px.d = new Array(w * h).fill('.'); }
  /* Grass, or snow, where something meets the ground. */
  function foot(px, o, x0, w, y, seed) { area(px, x0, y, w, 3, function (x, y1) { var r = hash(x >> 1, y1, seed || 4); if (y1 === y + 2 && r < 0.4) return null; return o.season === 3 ? (r < 0.5 ? 'w' : r < 0.8 ? 'O' : null) : r < 0.24 ? (o.season === 2 ? 'd' : 'h') : r < 0.45 ? (o.season === 2 ? 'c' : 'g') : r < 0.72 ? 'b' : null; }); }
  /* Laid stone: rows of blocks whose joints sit differently in every row and meet again after 16 pixels, so that pieces join. shade: 0 in the light, more in the shade. */
  var JOINTS = [[0, 9], [5, 12], [2, 10], [7, 14]];
  function stone(x, y, high, shade, seed) {
    var row = Math.floor(y / high), j = JOINTS[((row % 4) + 4) % 4], u = ((x % 16) + 16) % 16, block = Math.floor(x / 16) * 2 + (u >= j[1] ? 1 : u >= j[0] ? 0 : -1), at = u === j[0] || u === j[1], in1 = y - row * high;
    if (in1 === high - 1 || at) return tone('3445', shade); return tone('w12334', 2 + shade + (in1 === 0 ? -1 : 0) + (hash(block, row, seed || 6) < 0.2 ? 1 : hash(block, row, 9) < 0.14 ? -1 : 0));
  }
  /* A trunk with a sharpened end, w wide, from top down to bottom. */
  function trunk(p, x, top, w, bottom, seed) {
    var y; for (y = 0; y < w; y++) { var half = y / 2; area(p, x, top + y, w, 1, function (cx) { var u = cx - x - (w - 1) / 2; return Math.abs(u) > half ? null : u < -0.4 ? 'E' : u < 0.6 ? 'e' : 'd'; }); }
    area(p, x, top + w, w, bottom - top - w, function (cx, cy) { var u = (cx - x) / (w - 1) * 4; return hash(seed * 7 + (cy >> 2), 2, 61) < 0.07 && u > 0.5 && u < 3.2 ? 'b' : tone('edccb', u + (hash(seed, cy >> 1, 9) < 0.2 ? 1 : 0)); });
  }
  function rope(p, x0, x1, y) { for (var x = x0; x < x1; x++) p.set(x, y, x % 4 === 3 ? 'e' : 'E').set(x, y + 1, x % 4 === 1 ? 'c' : 'd'); }

  /* ================================================================ a wooden wall */
  var SPOT = [0, 6, 11], WIDE = [5, 4, 4];                                   // three trunks to a tile
  function woodWall(px, o) {
    var w = o.w || 4, n = w * 3, done = o.raw ? o.done : 1, X = (o.b ? o.b.x : 0) * 3, i; size(px, w * 16, 36);
    layer(px, o, 2, function (p) {
      for (i = 0; i < n; i++) {
        var post = (X + i) % 3 === 0; if (post ? i / 3 / w >= done * 2.2 : (i + 1) / n > (done - 0.3) / 0.7) continue;       // every third trunk first
        trunk(p, (i / 3 | 0) * 16 + SPOT[i % 3], 5 + Math.round(hash(X + i, 3, 5) * 4) - (post ? 1 : 0), WIDE[i % 3], 34, X + i);
      }
      if (done >= 0.45) rope(p, 0, w * 16 * Math.min(1, done * 1.1), 15); if (done >= 0.8) rope(p, 0, w * 16, 26);
    });
    foot(px, o, 0, w * 16, 33);
  }
  function woodSide(px, o) {                                                // the same running away from us: one trunk behind the other
    var h = o.h || 3, n = h * 3, done = o.raw ? o.done : 1, Y = (o.b ? o.b.y : 0) * 3, i; size(px, 20, h * 16 + 28);
    for (i = 0; i < n; i++) (function (i) {
      var post = (Y + i) % 3 === 0; if (post ? i / 3 / h >= done * 2.2 : (i + 1) / n > (done - 0.3) / 0.7) return;
      layer(px, o, 1, function (p) {                                       // blunter than from the front, or the points would run into each other
        var top = 3 + Math.round(i * 5.33) + (hash(Y + i, 3, 5) < 0.3 ? 1 : 0), y;
        for (y = 0; y < 3; y++) area(p, 8 - y, top + y, 4 + y * 2, 1, function (x) { return x < 9 ? 'E' : x < 12 ? 'e' : 'd'; });
        area(p, 6, top + 3, 8, 22, function (x, y1) { return hash(Y + i + (y1 >> 2), x, 6) < 0.05 ? 'b' : tone('edddccbb', x - 6 + (hash(Y + i, y1 >> 1, 9) < 0.2 ? 1 : 0)); });
        if (i > n - 3) [9, 18].forEach(function (d) { rope(p, 5, 15, top + d); });
      });
    })(i);
    if (done >= 1) foot(px, o, 4, 12, h * 16 + 24);
  }
  function woodPost(px, o) {                                                // where two stretches meet: a thick one between two others
    var done = o.raw ? o.done : 1, seed = o.b ? o.b.x * 5 + o.b.y : 3; size(px, 20, 46);
    if (done > 0.7) layer(px, o, 1, function (p) { trunk(p, 2, 15 + (seed & 1), 4, 44, seed); trunk(p, 14, 14 + (seed & 2), 4, 44, seed + 1); });
    layer(px, o, 1, function (p) {
      var top = 3 + Math.round((1 - Math.min(1, done * 1.6)) * 30), y; for (y = 0; y < 6; y++) area(p, 5, top + y, 10, 1, function (x) { var u = x - 9.5; return Math.abs(u) > y * 0.9 ? null : u < -1 ? 'E' : u < 1.6 ? 'e' : 'd'; });
      area(p, 5, top + 6, 10, 38 - top, function (x, y) { return hash(seed + (y >> 2), x, 3) < 0.05 ? 'b' : tone('eedddccbb', (x - 5) + (hash(seed, y >> 1, 9) < 0.18 ? 1 : 0)); });
      if (done > 0.8) [[18, 5], [31, 4]].forEach(function (q) { area(p, 4, q[0], 12, q[1], function (x, y) { return (x + y * 2) % 5 === 0 ? 'c' : y === q[0] + q[1] - 1 ? 'd' : (x + y) % 3 ? 'E' : 'e'; }); });
    });
    foot(px, o, 2, 16, 43);
  }

  /* ================================================================ a stone wall: courses of stone, a walk along the top, and teeth to stand behind */
  function teeth(p, x0, x1, y, X) { for (var x = x0; x < x1; x++) { var u = (((x + X) % 8) + 8) % 8; if (u > 4) continue; for (var j = 0; j < 6; j++) p.set(x, y + j, j < 2 ? (u === 4 ? '2' : '1') : j === 2 ? 'w' : u === 0 ? '2' : u === 4 ? '4' : '3'); } }
  function stoneWall(px, o) {
    var w = o.w || 4, W = w * 16, X = (o.b ? o.b.x : 0) * 16, done = o.raw ? o.done : 1; size(px, W, 38);
    layer(px, o, 2, function (p) {
      area(p, 0, 7, W, 6, function (x, y) { return y === 12 ? '1' : (x + X + (y & 2) * 3) % 11 === 0 ? '4' : hash((x + X) >> 2, y >> 1, 12) < 0.22 ? '3' : '2'; });
      area(p, 0, 13, W, 23, function (x, y) { return y === 13 ? '3' : stone(x + X, y - 14, 5, (y > 30 ? 1 : 0), 6); }); teeth(p, 0, W, 4, X);
      if (done < 1) cut(p, done, 7, 36, X);
    });
    if (done >= 1 && o.season !== 3) moss(px, X, W, 28);
    foot(px, o, 0, W, 35);
    if (done < 1) works(px, o, done, W, 36);
  }
  function moss(px, X, W, y0) { area(px, 0, y0, W, 7, function (x, y) { var c = px.get(x, y); return /[1234]/.test(c) && hash((x + X) >> 1, y, 88) < (y - y0) * 0.035 ? (hash(x + X, y, 2) < 0.5 ? 'g' : 'h') : null; }); }
  /* Everything above a ragged line is not there yet. */
  function cut(p, done, top, bottom, seed) { for (var x = 0; x < p.w; x++) { var y1 = bottom - Math.round((bottom - top) * done) + Math.round((hash((x + seed) >> 3, 1, 71) - 0.5) * 5 * (done < 0.95 ? 1 : 0)), y; for (y = 0; y < Math.min(bottom - 1, y1); y++) p.d[y * p.w + x] = '.'; } }
  /* What lies around while something is being built: two poles, a plank between them, and what is going to be used next. */
  function works(px, o, done, W, base) {
    if (done > 0.12 && done < 0.97) layer(px, o, 0, function (p) { var top = Math.max(3, base - 30 - Math.round(done * 4)); [3, W - 6].forEach(function (x) { p.rect(x, top, 1, base - top, 'e').rect(x + 1, top, 1, base - top, 'c'); }); p.rect(1, base - 12 - Math.round(done * 9), W - 3, 2, 'd').rect(1, base - 11 - Math.round(done * 9), W - 3, 1, 'b'); }, 'k');
    if (done < 0.75) layer(px, o, 0, function (p) { var n = done < 0.4 ? 4 : 2, i; for (i = 0; i < n; i++) { var x = 5 + i * 6 - (i > 2 ? 15 : 0), y = base - 4 - (i > 2 ? 4 : 0); if (o.wood) p.rect(x, y, 6, 4, 'd').rect(x, y, 6, 1, 'E').rect(x + 5, y, 1, 4, 'e').set(x + 5, y + 2, 'c'); else p.rect(x, y, 5, 4, '2').rect(x, y, 5, 1, '1').rect(x, y + 3, 5, 1, '4'); } });
  }
  function stoneSide(px, o) {                                               // seen along its back: the walk on top, teeth on both sides, and a face only at the near end
    var h = o.h || 3, L = h * 16, Y = (o.b ? o.b.y : 0) * 16, done = o.raw ? o.done : 1, H = L + 27; size(px, 20, H);
    layer(px, o, 0, function (p) {
      area(p, 3, 3, 14, L + 3, function (x, y) { return x < 5 ? '1' : x > 14 ? '3' : (y + Y + (x > 9 ? 5 : 0)) % 10 === 0 ? '4' : x === 9 ? ((y + Y) % 10 < 5 ? '3' : '4') : hash(x >> 2, (y + Y) >> 2, 12) < 0.25 ? '3' : '2'; });
      area(p, 3, L + 6, 14, 20, function (x, y) { return y === L + 6 ? '1' : stone(x + 3, y - L - 7, 5, x > 13 ? 1 : 0, 6); });
      for (var y = 4; y < L + 6; y++) { var u = (((y + Y) % 8) + 8) % 8; if (u < 5) { p.set(2, y, u < 2 ? 'w' : '1').set(3, y, u < 2 ? 'w' : '2').set(4, y, u < 2 ? '1' : '3').set(15, y, u < 2 ? 'w' : '2').set(16, y, u < 2 ? '1' : '3').set(17, y, u < 2 ? '1' : '4'); if (u === 4) p.rect(2, y, 3, 1, '4').rect(15, y, 3, 1, '5'); } }
      if (o.season === 3) area(p, 2, 4, 16, L + 3, function (x, y) { return p.get(x, y) !== '.' && hash(x >> 1, (y + Y) >> 1, 33) < 0.78 ? (x < 10 ? 'w' : 'O') : null; });
      if (done < 1) for (var x = 0; x < p.w; x++) for (y = 0; y < H; y++) { var from = Math.floor(y - (y > L + 5 ? 0 : 0)); if (from < (1 - done) * (L + 20) + hash(x >> 2, 4, 5) * 6 && y < H - 2) p.d[y * p.w + x] = '.'; }
    });
    if (done >= 1) area(px, 3, 0, 14, 3, function (x, y) { return y < 2 ? '.' : px.get(x, y) === 'k' ? (o.season === 3 ? 'O' : '4') : null; });          // no dark line across the walk where the next piece begins
    foot(px, o, 3, 14, H - 3); if (done < 0.85) { var q = new G.Px(20, 34); works(q, o, done, 20, 32); px.blit(q, 0, H - 34); }
  }
  function stonePost(px, o) {
    var done = o.raw ? o.done : 1, X = o.b ? o.b.x * 16 + 5 : 0, gate = o.state === 1; size(px, 24, 52);
    layer(px, o, 2, function (p) {
      area(p, 2, 9, 20, 6, function (x, y) { return hash((x + X) >> 2, y >> 1, 12) < 0.25 ? '3' : '2'; });
      area(p, 2, 15, 20, 35, function (x, y) { return y === 15 ? '1' : y === 16 ? '4' : stone(x + X, y - 16, 5, (x < 5 ? -1 : x > 18 ? 2 : x > 14 ? 1 : 0), 6); });
      [[1, 5], [9, 5], [17, 6]].forEach(function (q, i) { area(p, q[0], 8, q[1], 8, function (x, y) { return y < 10 ? (i === 2 && x > 19 ? '2' : 'w') : y === 10 ? '1' : tone('123', (x - q[0]) / 2) }); });
      p.rect(11, 24, 2, 7, 'k').rect(10, 24, 1, 7, '4').rect(13, 24, 1, 7, '1');
      if (done < 1) cut(p, done, 9, 50, X);
    });
    if (done >= 1 && o.season !== 3) moss(px, X, 24, 42);
    if (done >= 1 && gate) {                                                // the two beside a gate carry a flag, and a light at night
      layer(px, o, 0, function (p) { p.rect(12, 1, 1, 9, 'c'); p.stamp(13, 1, (o.frame & 1) ? ['qrr.', 'qrrr', 'qrr.'] : ['qrrr', 'qrr.', 'q...']); });
      if (o.night) px.stamp(9, 33, ['..v...', '.vXx..', '.xXv..', '..vc..', '..b...', '..b...']); else px.stamp(9, 34, ['..kk..', '..cb..', '..b...', '..b...']);
    }
    foot(px, o, 2, 20, 49); if (done < 1) works(px, o, done, 24, 50);
  }

  /* ================================================================ gates */
  function woodGate(px, o) {
    var W = (o.w || 2) * 16, done = o.raw ? o.done : 1; size(px, W, 46); if (done < 0.3) { works(px, Object.assign({ wood: 1 }, o), done, W, 43); return; }
    if (done > 0.7) [[0, 1], [W - 6, 0]].forEach(function (q) { layer(px, o, 0, function (p) { area(p, q[0], 18 + (q[1] ? 0 : 1), 6, 26, function (x, y) { return (y - 18) % 11 < 2 ? 'b' : (x - q[0]) % 3 === 2 ? 'b' : q[1] ? 'd' : 'c'; }); }); });          // both doors stand open
    layer(px, o, 1, function (p) {                                          // a trunk laid across, tied to the posts on both sides
      area(p, 0, 10, W, 6, function (x, y) { return y === 10 ? 'E' : y === 15 ? 'b' : hash(x >> 2, y, 7) < 0.14 ? 'b' : tone('eddcc', y - 10); });
      [2, W - 5].forEach(function (x) { area(p, x, 9, 4, 8, function (x1, y) { return y % 2 ? 'E' : 'd'; }); });
    });
    if (done > 0.8) layer(px, o, 1, function (p) { for (var i = 0; i < W / 8; i++) trunk(p, 1 + i * 8, 2 + (i % 2) * 2, 5, 10, i + 3); });
    if (done >= 1) layer(px, o, 0, function (p) { p.rect(W / 2 - 1, 16, 1, 2, 'E'); p.stamp(W / 2 - 3, 18, o.night ? ['.kk.', 'vXXv', 'xwwx', 'vXXv', '.bb.'] : ['.kk.', 'bExb', 'bxeb', 'bExb', '.bb.']); });          // a lantern hangs in the middle
  }
  function stoneGate(px, o) {
    var W = (o.w || 2) * 16, X = (o.b ? o.b.x : 0) * 16, done = o.raw ? o.done : 1, c = (W - 1) / 2, r = W / 2 - 2; size(px, W, 50);
    layer(px, o, 2, function (p) {
      area(p, 0, 8, W, 6, function (x, y) { return hash((x + X) >> 2, y >> 1, 12) < 0.25 ? '3' : '2'; });
      area(p, 0, 14, W, 34, function (x, y) {
        var dx = (x - c) / r, dy = (y - 32) / 13, d = Math.sqrt(dx * dx + Math.min(0, dy) * Math.min(0, dy)), a; if (d < 0.84 && !(y < 14)) return null;
        if (d < 1.02 && y > 16) { a = Math.floor((Math.atan2(Math.min(0, dy), dx) + 3.2) * 3.2); return y > 32 ? ((y - 32) % 5 === 4 ? '4' : dx < 0 ? '1' : '2') : a % 2 ? '1' : 'w'; } return y === 14 ? '1' : stone(x + X, y - 14, 5, 0, 6);
      }); teeth(p, 0, W, 5, X);
      if (done < 1) cut(p, done, 8, 48, X);
    });
    if (done >= 1) { area(px, 3, 19, W - 6, 12, function (x, y) { var dx = (x - c) / r, dy = (y - 32) / 13, d = Math.sqrt(dx * dx + dy * dy); return px.get(x, y) === '.' && d > 0.62 && y < 27 ? 'K' : null; }); layer(px, o, 0, function (p) { p.stamp(Math.floor(c) - 2, 15, ['.xxx.', 'xvXvx', 'xXwXx', 'xvXvx', '.xxx.']); }); }
    else works(px, o, done, W, 47);
  }
  /* A gate in a wall that runs away from us: the way through is seen from above, so only its ground is drawn. The towers on both sides do the rest. */
  function sideGate(px, o) {
    var h = o.h || 3, H = h * 16, wood = /_w/.test(o.raw ? o.what : o.b ? o.b.k : ''), done = o.raw ? o.done : 1; size(px, 18, H);
    area(px, 0, 1, 18, H - 2, function (x, y) {
      if (y / H > done + 0.05) return null; var e = Math.min(x, 17 - x) + hash(1, y >> 1, 5) * 2.4, end = Math.min(y, H - 1 - y); if (e < 1.4 || end < 2 + hash(x >> 1, 2, 5) * 3) return null;
      var u = (x + (y >> 2 & 1) * 4) % 8, laid = hash((x + (y >> 2 & 1) * 4) >> 3, y >> 2, 6) < 0.42; if (o.season === 3) return laid && y % 4 !== 3 && u ? '1' : hash(x >> 1, y >> 1, 8) < 0.5 ? 'O' : null;
      if (wood && end < 6) return end === 5 ? 'b' : end === 2 ? 'E' : 'd'; return laid && y % 4 !== 3 && u ? (y % 4 === 0 ? '1' : u === 7 ? '3' : '2') : hash(x, y >> 1, 9) < 0.16 ? 'b' : hash(x >> 1, y, 4) < 0.2 ? 'd' : 'c';
    });
  }

  /* ================================================================ things in the middle of a town */
  /* Flat stones in rings around the fire. The pattern is measured from the middle of the square, so that the pieces join. */
  function paving(px, o) {
    var w = (o.w || 2) * 16, h = (o.h || 2) * 16, at = (o.b && o.b.o) || [0, 0], done = o.raw ? o.done : 1; size(px, w, h);
    area(px, 0, 0, w, h, function (x, y) {
      var X = x + at[0] * 16 - 8, Y = (y + at[1] * 16 - 8) * 1.18, d = Math.sqrt(X * X + Y * Y), ring = Math.floor(d / 7), n = Math.max(5, Math.round(ring * 6.2832 * 7 / 9)), a = (Math.atan2(Y, X) / 6.2832 + 0.5) * n + (ring & 1) * 0.5, i = Math.floor(a), in1 = d - ring * 7, side = (a - i) * (ring * 6.2832 * 7 / n);
      if (hash(i, ring, 3) > done * 1.05) return o.season === 3 ? null : hash(x, y, 4) < 0.3 ? 'c' : 'd';
      if (in1 < 1 || side < 1) return o.season === 3 ? 'O' : hash(x, y, 5) < 0.25 ? 'g' : 'c'; var warm = ring % 4 === 2, v = hash(i, ring, 7);
      if (o.season === 3 && hash(x >> 1, y >> 1, 21) < 0.42) return hash(x >> 2, y >> 2, 3) < 0.6 ? 'w' : 'O';
      return warm ? (in1 < 2 ? 'E' : v < 0.35 ? 'd' : v > 0.8 ? 'E' : 'e') : in1 < 2 && v > 0.25 ? '1' : v < 0.25 ? '3' : v > 0.82 ? '1' : '2';
    });
  }
  var LEAFY = [['j', 'i', 'h', 'g'], ['i', 'h', 'h', 'g'], ['x', 'v', 'u', 't'], null];
  function sapling(px, o) {
    var n = Math.min(2, o.state || 0), c = LEAFY[o.season], top = [16, 11, 6][n], x, i; size(px, 20, 34);
    layer(px, o, 1, function (p) { p.rect(13, 13, 2, 19, 'd').rect(14, 13, 1, 19, 'b').rect(13, 12, 2, 1, 'E'); }, 'k');                     // the stake, and the cord that holds it
    layer(px, o, 0, function (p) { p.rect(9, top + 4, 2, 28 - top, 'c').rect(9, top + 4, 1, 28 - top, 'd'); if (n) p.line(9, top + 9, 6, top + 6, 'c').line(10, top + 7, 13, top + 4, 'b'); p.rect(9, 19, 6, 1, 'E').rect(10, 20, 4, 1, 'd'); });
    if (c) layer(px, o, 0, function (p) { [[10, top + 1, 3 + n], [7, top + 4, 2 + n], [13, top + 4, 2 + n]].slice(0, n ? 3 : 1).forEach(function (q, k) { p.disc(q[0], q[1], q[2], c[2]).disc(q[0] - 0.6, q[1] - 0.7, q[2] - 1.2, c[1]); p.set(q[0] - 1, q[1] - 1, c[0]).set(q[0] + 1, q[1] + 1, c[3]); }); if (o.season === 0) for (i = 0; i < 4 + n * 3; i++) { x = 5 + Math.floor(hash(i, 1, 9) * 11); p.get(x, top + 1 + i % 6) !== '.' && p.set(x, top + 1 + i % 6, i % 2 ? 'B' : 'w'); } }, 'f');
    else layer(px, o, 1, function (p) { p.line(10, top + 5, 10, top, 'c').line(10, top + 3, 7, top, 'c').line(10, top + 4, 13, top + 1, 'b'); });
    area(px, 5, 30, 11, 3, function (x, y) { return Math.abs(x - 10) > 5 - (y === 32 ? 2 : 0) ? null : o.season === 3 && y === 30 ? 'w' : (x + y) % 3 ? 'b' : 'c'; });
  }
  /* A bed with a rim of stones. What is in bloom changes with the season and from bed to bed. */
  var BLOOMS = [['CBx', 'wXx', 'xXv', 'BAx', 'rsx', 'onw'], ['rqx', 'xvt', 'CBw', 'AzX', 'wXv', 'mnx'], ['uvx', 'qrx', 'AzB', 'xvt', 'tuX', 'pqs'], []];
  function flowerbed(px, o) {
    var done = o.raw ? o.done : 1, n = (o.state || 0) % 6, c = BLOOMS[o.season][n], i, x, y; size(px, 34, 24);
    layer(px, o, 0, function (p) {
      p.oval(16.5, 16, 14.5, 5.5, 'b'); area(p, 1, 10, 32, 13, function (x, y) { var u = (x - 16.5) / 14.5, v = (y - 16) / 5.5, d = u * u + v * v; if (d > 1.02) return null; return d > 0.74 ? (Math.floor(Math.atan2(v, u) * 5.2 + 20) % 2 ? (y > 16 ? '3' : '2') : y > 16 ? '2' : '1') : hash(x >> 1, y, 3) < 0.25 ? 'a' : hash(x, y, 4) < 0.12 ? 'c' : 'b'; });
    }, 'a');
    if (o.season === 3) { area(px, 4, 11, 26, 9, function (x, y) { return /[bac]/.test(px.get(x, y)) && hash(x >> 1, y >> 1, 6) < 0.6 ? 'w' : null; }); for (i = 0; i < 5; i++) px.rect(8 + i * 4, 11 + (i % 2) * 2, 1, 3, 'c'); return; }
    for (i = 0; i < 17 * done; i++) (function (i) {
      x = 5 + (i * 7) % 23; y = 11 + Math.floor(i / 17 * 7) + (i % 3 === 0 ? 1 : 0); var tall = 4 + (i * 5 + n) % 4, f = c[hash(i, n, 5) < 0.55 ? 0 : 1];
      layer(px, o, 0, function (p) { p.rect(x, y - tall + 2, 1, tall, 'g').set(x - 1, y, 'h').set(x + 1, y - 1, 'i'); if (n % 3 === 1) p.rect(x - 1, y - tall, 3, 2, f).set(x, y - tall - 1, f).set(x, y - tall + 1, c[2]); else if (n % 3 === 2) p.rect(x, y - tall - 2, 1, 5, f).set(x + 1, y - tall, f).set(x - 1, y - tall + 1, f).set(x, y - tall - 2, c[2]); else p.rect(x - 1, y - tall, 3, 1, f).rect(x, y - tall - 1, 1, 3, f).set(x, y - tall, c[2]); }, 'f');
    })(i);
  }
  function seat(px, o) {
    var done = o.raw ? o.done : 1; size(px, 34, 28);
    if (done > 0.6) layer(px, o, 1, function (p) { [4, 28].forEach(function (x) { p.rect(x, 3, 2, 20, 'd').rect(x + 1, 3, 1, 20, 'b'); }); for (var x = 4; x < 30; x++) { var y = 3 - Math.round(Math.sin((x - 4) / 25 * Math.PI) * 2); p.set(x, y, 'e').set(x, y + 1, 'c'); } });          // a small arch over it
    if (done > 0.6 && o.season < 3) for (var i = 0; i < 26; i++) { var u = hash(i, 2, 8), x = i < 8 ? 3 + (i % 3) : i < 16 ? 27 + (i % 3) : 4 + Math.floor(u * 25), y = i < 16 ? 3 + (i % 8) * 2 : 1 + (i % 3); px.set(x, y, 'g').set(x + 1, y, 'h'); if (i % 3 === 0) px.set(x, y, o.season === 2 ? 'v' : 'C').set(x + 1, y - 1, o.season === 2 ? 'u' : 'B'); }
    layer(px, o, 1, function (p) {
      area(p, 7, 10, 20, 3, function (x, y) { return y === 10 ? 'E' : y === 12 ? 'c' : 'd'; }); area(p, 6, 17, 22, 3, function (x, y) { return y === 17 ? 'E' : y === 19 ? 'c' : hash(x >> 2, 1, 2) < 0.3 ? 'd' : 'e'; }); [[8, 13, 4], [24, 13, 4], [7, 20, 5], [25, 20, 5]].forEach(function (q) { p.rect(q[0], q[1], 2, q[2], 'c').rect(q[0], q[1], 1, q[2], 'd'); });
    }); foot(px, o, 5, 24, 25);
  }
  function torchPost(px, o) {
    var done = o.raw ? o.done : 1; size(px, 16, 36); var top = 11 + Math.round((1 - done) * 16);
    layer(px, o, 0, function (p) { p.rect(7, top, 3, 34 - top, 'd').rect(9, top, 1, 34 - top, 'b').rect(7, top, 1, 34 - top, 'e').rect(5, 31, 7, 3, '3').rect(5, 31, 7, 1, '1'); if (done > 0.8) p.rect(5, 9, 7, 3, 'b').rect(5, 9, 7, 1, 'd').rect(6, 12, 5, 1, 'E'); });
    if (done >= 1) layer(px, o, 0, function (p) { p.stamp(5, 1, [['...r...', '..rr...', '..rur..', '.ruvur.', '.uvxvu.', '.uvXvu.', '..vXv..', '..uvu..'], ['....r..', '...rr..', '..ruur.', '.ruvvu.', '.uvXvr.', '.uvXvu.', '..vXv..', '..uvu..'], ['..r....', '..rr...', '.rvur..', '.uvvur.', '.rvxvu.', '.uvXvu.', '..vXv..', '..uvu..']][o.frame % 3]); }, 'p');
  }

  /* ---- a tower, one floor after the other. state: how many floors stand, less one; 8 more when it is finished ---- */
  function towerBody(p, o, floors, whole, wood) {
    var H = 24, base = p.h - 4, f, top;
    for (f = 0; f < floors; f++) (function (f) {
      top = base - (f + 1) * H; var in1 = Math.min(3, f), x0 = 4 + in1, w = 32 - in1 * 2;
      if (wood) {
        [x0, x0 + w - 4].forEach(function (x, k) { area(p, x, top, 4, H, function (cx) { return tone('edcb', cx - x + (k ? 0.6 : 0)); }); });
        p.line(x0 + 4, top + H - 3, x0 + w - 5, top + 3, 'c').line(x0 + 4, top + H - 2, x0 + w - 5, top + 4, 'b').line(x0 + 4, top + 3, x0 + w - 5, top + H - 3, 'd').line(x0 + 4, top + 4, x0 + w - 5, top + H - 2, 'b');
        area(p, x0 - 1, top, w + 2, 4, function (x, y) { return y === top ? 'E' : y === top + 3 ? 'b' : x % 6 === 5 ? 'b' : 'd'; }); p.rect(17, top + 4, 1, H - 4, 'e').rect(22, top + 4, 1, H - 4, 'c'); for (var y = top + 6; y < top + H; y += 4) p.rect(18, y, 4, 1, 'E');
      } else {
        area(p, x0, top, w, H, function (x, y) { return stone(x + f * 5, y - top + f * 24, 5, (x < x0 + 4 ? -1 : x > x0 + w - 5 ? 2 : x > x0 + w - 11 ? 1 : 0), 6 + f); }); area(p, x0 - 1, top, w + 2, 2, function (x, y) { return y === top ? 'w' : '3'; });
        if (f) { p.rect(18, top + 8, 4, 8, 'k').rect(18, top + 7, 4, 1, '1').rect(17, top + 8, 1, 8, '4').rect(22, top + 8, 1, 8, '1'); if (o.night) p.rect(18, top + 9, 4, 6, 'v').rect(19, top + 10, 2, 4, 'X'); } else { p.rect(16, top + 11, 8, 13, 'b').rect(17, top + 10, 6, 1, 'b').rect(17, top + 12, 6, 12, 'a'); for (y = 0; y < 3; y++) p.rect(17 + y * 2, top + 12, 1, 12, 'c'); p.rect(15, top + 10, 1, 14, '4').rect(24, top + 10, 1, 14, '1').set(22, top + 18, 'x'); }
      }
    })(f);
    if (!whole) return; top = base - floors * H;
    if (wood) {                                                             // a railed platform under a roof of straw
      area(p, 3, top - 3, 34, 4, function (x, y) { return y === top - 3 ? 'E' : y === top ? 'b' : 'd'; }); p.rect(3, top - 11, 34, 1, 'E').rect(3, top - 10, 34, 1, 'c'); for (f = 4; f < 37; f += 5) p.rect(f, top - 10, 1, 8, 'd').rect(f + 1, top - 10, 1, 8, 'b'); [6, 32].forEach(function (x) { p.rect(x, top - 21, 2, 11, 'd').rect(x + 1, top - 21, 1, 11, 'b'); });
      area(p, 8, top - 20, 24, 9, function (x, y) { return p.get(x, y) === '.' ? (o.night ? (y > top - 16 ? 'u' : 'a') : 'a') : null; }); area(p, 1, top - 34, 38, 15, function (x, y) { var v = (y - top + 34) / 14, half = 2 + v * 17; return Math.abs(x - 19.5) > half ? null : (y - top + 34) % 5 === 4 ? 'c' : tone('XEeedd', 1 + (x - 19.5 + half) / half * 1.8 + (hash(x, y >> 1, 3) < 0.3 ? 1 : 0)); });
    } else {                                                                // a parapet, and a pointed roof of tiles over it
      area(p, 3, top - 7, 34, 8, function (x, y) { return y > top - 3 ? (y === top ? '4' : '2') : ((x - 3) % 7) < 5 ? (y < top - 5 ? 'w' : '2') : null; }); [8, 30].forEach(function (x) { p.rect(x, top - 18, 2, 15, '2').rect(x + 1, top - 18, 1, 15, '4'); });
      area(p, 10, top - 17, 20, 12, function () { return o.night ? 'u' : 'a'; }); area(p, 2, top - 38, 36, 21, function (x, y) { var v = (y - top + 38) / 20, half = 1 + v * v * 6 + v * 10.5, row = (y - top + 38) % 5; return Math.abs(x - 19.5) > half ? null : row === 4 ? 'p' : (x + (Math.floor((y - top + 38) / 5) & 1) * 2) % 4 === 3 ? 'p' : tone('srqqp', (x - 19.5 + half) / half * 2 + (row === 0 ? -0.6 : 0)); });
    }
  }
  function tower(wood) {
    return function (px, o) {
      var s = o.state || 0, whole = s >= 8, n = (s & 7) + 1, raw = o.raw; size(px, 40, n * 24 + (whole ? 48 : 12));
      layer(px, o, whole ? 2 : 1, function (p) { towerBody(p, o, n, whole, wood); if (raw) { var top = p.h - 4 - n * 24; cut(p, o.done, top - 2, top + 24, 3); } });
      if (whole) layer(px, o, 0, function (p) { var f = o.frame & 1; p.rect(19, 4, 1, 8, 'a'); p.stamp(20, 4, f ? ['xvu.', 'xxvu', 'xvu.'] : ['xxvu', 'xvu.', 'x...']); });
      foot(px, o, 3, 34, px.h - 4); if (raw) { var q = new G.Px(40, 40); works(q, Object.assign({ wood: wood }, o), o.done, 40, 38); px.blit(q, 0, px.h - 40); layer(px, o, 0, function (p) { var y = p.h - 4 - (n - 1) * 24 - Math.round(o.done * 20); p.rect(1, y, 38, 2, 'd').rect(1, y + 1, 38, 1, 'b'); }); }
    };
  }

  /* ---- a monument: one block on top of the other, every one with a sign of its own ---- */
  var SIGNS = [['.555.', '5...5', '5.5.5', '5.55.', '5....'], ['..5..', '5.5.5', '.555.', '5.5.5', '..5..'], ['5.5.5', '55555', '.555.', '.555.', '..5..'], ['.5.5.', '5.5.5', '5...5', '.5.5.', '..5..'], ['..5..', '.5.5.', '5...5', '.....', '55555']];
  function monument(px, o) {
    var s = o.state || 0, whole = s >= 8, n = (s & 7) + 1, raw = o.raw, base; size(px, 38, 24 + n * 15 + (whole ? 14 : 2)); base = px.h - 4;
    layer(px, o, 1, function (p) {
      [[3, 32, 5], [6, 26, 4]].forEach(function (q, i) { var y = base - (i ? 9 : 5); area(p, q[0], y, q[1], q[2], function (x, y1) { return y1 === y ? 'w' : y1 === y + q[2] - 1 ? '4' : x > q[0] + q[1] - 5 ? '3' : (x + i * 5) % 9 === 0 ? '4' : '2'; }); });
      for (var f = 0; f < n; f++) (function (f) { var w = 20 - f * 2, x0 = 19 - w / 2, y0 = base - 9 - (f + 1) * 15; area(p, x0, y0, w, 15, function (x, y) { return y === y0 + 14 ? '5' : y === y0 ? 'w' : tone('w12234', (x - x0) / w * 5 + (hash(x >> 1, y >> 1, f + 5) < 0.12 ? 1 : 0)); }); p.stamp(16, y0 + 5, SIGNS[f % 5]); })(f);
      if (whole) { var y0 = base - 9 - n * 15, w = 20 - n * 2 + 2; for (var y = 0; y < 11; y++) area(p, 19 - w / 2, y0 - y, w, 1, function (x) { var u = x - 18.5; return Math.abs(u) > w / 2 * (1 - y / 11) ? null : u < -1 ? 'X' : u < 1.5 ? 'x' : u < 3 ? 'v' : 'u'; }); }
      if (raw) cut(p, o.done, base - 9 - n * 15, base - 9 - (n - 1) * 15 + (n > 1 ? 0 : 9), 5);
    });
    if (o.season !== 3 && !raw) layer(px, o, 0, function (p) { p.stamp(4, base - 5, ['.hC.', 'ixhh', 'hhgh']).stamp(29, base - 5, ['.Bh.', 'hhxi', 'ghhh']); }, 'f');
    foot(px, o, 3, 32, base); if (raw) { var q = new G.Px(38, 36); works(q, o, o.done, 38, 33); px.blit(q, 0, px.h - 36); }
  }
  function marker(px, o) {
    var k = Math.floor((o.v || 0) * 3.99), done = o.raw ? o.done : 1; size(px, 16, 26);
    layer(px, o, 1, function (p) { area(p, 3, 3, 10, 20, function (x, y) { var u = (x - 7.5 - (k - 1.5) * (23 - y) * 0.03), half = 4.6 - Math.max(0, 7 - y) * [0.9, 0.5, 1.1, 0.7][k]; return Math.abs(u) > half || (k === 1 && y < 5) ? null : tone('w12334', (u + half) / half * 2.2 + (hash(x >> 1, y >> 1, k + 3) < 0.18 ? 1 : 0)); }); p.stamp(6, 10, [['555', '5.5', '555'], ['5.5', '...', '5.5'], ['.5.', '5.5', '.5.'], ['555', '..5', '.55']][k]); if (done < 1) cut(p, done, 3, 23, 2); });
    foot(px, o, 2, 12, 22);
  }

  /* ---- somebody, in stone or in wood, on a block. The picture is made from the person: their hair, their clothes, the way they stand ---- */
  var RAMP = { s: 'k5433221ww', w: 'kabbccddeE' };
  function carved(px, ramp) { px.d = px.d.map(function (c) { var q; if (c === '.' || c === 'k') return c; q = G.rgb(c); return ramp[Math.min(9, 1 + Math.floor((q[0] * 0.32 + q[1] * 0.52 + q[2] * 0.16) / 255 * 8.6))]; }); return px; }
  function likeness(f, m) {
    var p; if (f && f.beast && G.art.animals[f.beast]) p = G._.animalPx(f.beast, { frame: 0, season: 1 });
    else p = G._.personPx ? G._.personPx({ id: 0, sex: (f && f.sex) || 'f', look: (f && f.look) || { skin: 1, hair: 6, style: 0, eyes: 0, beard: 0, dye: 7 }, wear: { id: (f && f.wear) || 'woven_clothes', since: 0 }, head: (f && f.head) || null, feet: 'sandals', trait: {}, need: {} }, { dir: 0, pose: 'stand', stage: f && f.old === 2 ? 'elder' : 'adult', frame: 0 }) : new G.Px(24, 24).rect(8, 4, 8, 18, '2');
    return carved(p, RAMP[m]);
  }
  function figure(m) {
    return function (px, o) {
      var f = o.b && o.b.figure, s = o.raw ? (o.b && o.b.state) || 0 : (o.state || 0), stage = o.raw ? s % 8 + o.done : s >= 8 ? 9 : s + 1, c = m === 's' ? 'w12345' : 'EedcbA'.replace('A', 'a'), q = likeness(f, m), left, i, w; size(px, 26, 40); left = Math.round((26 - q.w) / 2);
      layer(px, o, 0, function (p) { area(p, 5, 29, 16, 7, function (x, y) { return y === 29 ? c[0] : y === 35 ? c[4] : tone(c.slice(1), (x - 5) / 6); }); area(p, 4, 35, 18, 2, function (x, y) { return y === 35 ? c[1] : c[3]; }); });
      if (stage >= 9 || stage >= 2.4) px.blit(o.season === 3 ? q.snow(1) : q, left, 29 - q.h + (q.h > 20 ? 1 : 0));
      else {                                                                // first a rough block, then the head comes out of it
        w = 14; layer(px, o, 0, function (p) { area(p, 6, 8, w, 21, function (x, y) { return (x + y * 3) % 7 === 0 ? c[4] : tone(c, (x - 6) / w * 4 + (hash(x >> 1, y >> 1, 4) < 0.3 ? 1 : 0)); }); if (stage < 1) cut(p, Math.max(0.2, stage), 8, 29, 4); });
        if (stage > 1.2) { i = Math.round(8 + (stage - 1.2) * 14); area(px, 5, 6, 16, i - 4, function (x, y) { px.d[y * px.w + x] = '.'; return null; }); for (var y = 0; y < i - 4 && y < q.h; y++) for (var x = 0; x < q.w; x++) { var k = q.get(x, y); if (k !== '.') px.set(left + x, 29 - q.h + (q.h > 20 ? 1 : 0) + y, k); } }
      }
      if (stage >= 9 && o.season !== 3) layer(px, o, 0, function (p) { p.stamp(5, 33, ['.h..C.h..hB.', 'hxhihhihhxhh', '.g.hh.gh.g..']); }, 'f'); foot(px, o, 4, 18, 37);
      if (o.raw && stage < 9) layer(px, o, 0, function (p) { p.rect(23, 20, 1, 17, 'e').rect(24, 20, 1, 17, 'b').rect(1, 26, 1, 11, 'e').rect(2, 26, 1, 11, 'b'); });
    };
  }

  /* ================================================================ a great hall, bay by bay. state 0 the left end, 1 in between, 2 the right end */
  function hall(wood) {
    return function (px, o) {
      var W = 32, s = o.state || 0, X = (o.b ? o.b.x : 0) * 16, done = o.raw ? o.done : 1, x0 = s === 0 ? 4 : 0, x1 = s === 2 ? W - 5 : W - 1, door = s === 1, base = 66, i; size(px, W, 70);
      layer(px, o, 0, function (p) {
        area(p, x0, 40, x1 - x0 + 1, 27, function (x, y) {                   // the long wall
          if (!wood) return y > 57 ? stone(x + X, y - 57, 5, 1, 6) : y === 57 ? '1' : (y - 40) % 4 === 3 || (x + X + ((y - 40) >> 2) * 4) % 8 === 0 ? 'b' : tone('srtt', y < 43 ? 2 : hash((x + X + ((y - 40) >> 2) * 4) >> 3, y >> 2, 5) * 2.2);
          return y > 60 ? stone(x + X, y - 60, 4, 1, 6) : y < 43 ? 'c' : hash((x + X) >> 1, y >> 1, 8) < 0.14 ? 'd' : y < 46 ? 'd' : 'e';
        });
        if (wood) for (i = 0; i < W; i += 16) { var q = i === 0 && s === 0 ? x0 : i; p.rect(q, 40, 3, 26, 'c').rect(q, 40, 1, 26, 'd').rect(q + 2, 40, 1, 26, 'b'); if (!door) p.line(q + 3, 58, q + 10, 45, 'c').line(q + 3, 59, q + 10, 46, 'b'); }
        if (s === 2) p.rect(x1 - 2, 40, 3, 26, wood ? 'b' : '3');
        if (door) { area(p, 8, 44, 16, 22, function (x, y) { var u = (x - 15.5) / 8, v = Math.max(0, 50 - y) / 7, d = Math.sqrt(u * u + v * v); return d > 1 ? null : d > 0.82 || x === 15 ? 'b' : o.night ? ((x + y) % 5 ? 'v' : 'x') : (x - 8) % 4 === 1 ? 'a' : 'c'; }); if (!o.night) p.set(13, 57, 'x').set(17, 57, 'x'); }
        else [8, 21].forEach(function (x, k) { if (wood ? k !== 0 || s !== 0 || true : true) { area(p, x, 47, 6, 9, function (a, y) { var u = (a - x - 2.5) / 3; return Math.sqrt(u * u + Math.pow(Math.max(0, 50 - y) / 3.4, 2)) > 1.05 ? null : a === x + 2 || y === 51 ? 'b' : o.night ? (y > 53 ? 'v' : 'X') : (a + y) % 5 < 2 ? 'O' : 'o'; }); p.rect(x - 1, 56, 8, 1, wood ? 'E' : '1').rect(x - 1, 57, 8, 1, wood ? 'c' : '3'); } });
      });
      layer(px, o, 0, function (p) {                                         // the roof hangs over it, and its ridge runs along the whole length
        var a = s === 0 ? 0 : -1, b = s === 2 ? W - 1 : W;
        area(p, Math.max(0, a), 9, W, 34, function (x, y) {
          if (s === 0 && x < 3 - (y - 9) * 0.06 || s === 2 && x > W - 4 + (y - 9) * 0.06) return null; var row = (y - 9), u = (x + X);
          if (wood) { var ring = Math.floor(row / 8), in1 = row - ring * 8 + Math.round((hash(u >> 1, ring, 3) - 0.5) * 3); if (row > 31 && hash(u, 1, 8) < 0.35) return null; return in1 >= 7 ? 'c' : in1 <= 0 && ring ? 'b' : tone('XEeedd', 1 + row / 14 + (hash(u >> 1, ring, 4) < 0.25 ? 1 : 0)); }
          var r = row >> 2, k = (u + (r & 1) * 2) % 4, j = row % 4; return row > 32 ? 'p' : j === 3 ? (k === 0 || k === 3 ? 'p' : 'q') : k === 3 ? 'p' : j === 0 && k < 2 ? 's' : hash(u >> 2, r, 5) < 0.14 ? 's' : 'r';
        });
        area(p, 0, 6, W, 5, function (x, y) { if (s === 0 && x < 3 || s === 2 && x > W - 4) return null; return wood ? (y === 6 ? 'e' : (x + X) % 5 === 0 ? 'E' : y === 10 ? 'b' : 'd') : y === 6 ? '1' : y === 10 ? '4' : (x + X) % 8 === 0 ? '4' : '2'; });
        if (s === 0) p.line(3, 5, 0, 41, wood ? 'c' : '3').line(4, 5, 1, 41, wood ? 'E' : '1'); if (s === 2) p.line(W - 4, 5, W - 1, 41, wood ? 'b' : '4').line(W - 5, 5, W - 2, 41, wood ? 'd' : '2');
        if (o.season === 3) area(p, 0, 6, W, 30, function (x, y) { return p.get(x, y) !== '.' && y < 24 + hash((x + X) >> 2, 1, 4) * 9 ? (y > 21 + hash((x + X) >> 2, 1, 4) * 9 ? 'O' : 'w') : null; });
      });
      if (wood && s !== 1) layer(px, o, 1, function (p) { var x = s ? W - 5 : 4; p.line(x - 3, 8, x + 3, 1, 'd').line(x - 3, 1, x + 3, 8, 'e').set(x + 3, 1, 'E').set(x - 3, 1, 'E'); });          // crossed boards at the gable
      if (!wood && s !== 1) layer(px, o, 1, function (p) { var x = s ? W - 9 : 5; p.rect(x, 1, 5, 9, 't').rect(x, 1, 5, 2, '2').rect(x + 1, 1, 3, 1, 'k').rect(x + 4, 3, 1, 7, 'b'); });
      if (done < 1) { cut(px, done, 6, base, X); works(px, Object.assign({ wood: wood }, o), done, W, base); }
      foot(px, o, x0, x1 - x0 + 1, 67);
    };
  }

  /* ================================================================ water */
  /* Steps into the water. d (state & 3): which way they lead, 0 toward us, 1 away from us, 2 to the left, 3 to the right; 4 and 8: the first and the last piece, with a low wall. */
  function steps(px, o) {
    var s = o.state || 0, d = s & 3, W = 32, H = 32, done = o.raw ? o.done : 1; size(px, W, H);
    area(px, 0, 0, W, H, function (x, y) {
      var a = d === 0 ? y : d === 1 ? H - 1 - y : d === 2 ? W - 1 - x : x, b = d < 2 ? x : y, n, in1; if (a / 32 > done * 1.05) return null;      // a: how far down, b: along the shore
      if (a < 13) return (a + 1) % 7 === 0 || (b + (Math.floor(a / 7) & 1) * 5) % 10 === 0 ? '4' : o.season === 3 && hash(x >> 1, y >> 1, 9) < 0.4 ? 'w' : hash(Math.floor(b / 10), Math.floor(a / 7), 3) < 0.3 ? '3' : a % 7 === 0 ? '1' : '2';
      n = Math.floor((a - 13) / 5); in1 = (a - 13) % 5; if (n > 3) return null;
      if (n < 2) return d === 1 ? (in1 === 4 ? '1' : in1 === 0 ? '4' : '2') : in1 === 0 ? 'w' : in1 < 3 ? tone('123', n + (hash(b >> 3, n, 5) < 0.3 ? 1 : 0)) : '4';                        // dry steps
      if (n === 3 && hash(b >> 1, a, 6) < 0.45) return null; return in1 === 0 ? 'O' : in1 < 3 ? (n === 2 ? 'o' : 'n') : n === 2 ? 'n' : 'm';                  // and steps under water
    });
    if (done >= 1) [[4, 0], [8, 1]].forEach(function (q) { if (!(s & q[0])) return; layer(px, o, 1, function (p) { var at = q[1] ? 27 : 0; if (d < 2) area(p, at + (q[1] ? 0 : 1), d === 0 ? 1 : 8, 4, 22, function (x, y) { return (y - 1) % 11 < 3 ? '1' : x % 4 === 3 ? '4' : '2'; }); else area(p, d === 2 ? 9 : 1, at + (q[1] ? -1 : 1), 22, 4, function (x, y) { return (y - at) < 2 ? '1' : x % 6 === 5 ? '5' : '3'; }); }); });
  }
  function pool(p, o, rx, ry, cy, wet) {
    p.oval(18.5, cy, rx, ry, '2'); area(p, 0, 0, p.w, p.h, function (x, y) { var u = (x - 18.5) / rx, v = (y - cy) / ry, d = u * u + v * v; if (d > 1.02) return y > cy && y < cy + ry + 6 && Math.abs(u) <= 1 && (y - cy - 5) / ry < Math.sqrt(1 - u * u) ? stone(x + 3, y, 4, u > 0.4 ? 1 : 0, 3) : null; return d > 0.72 ? (Math.floor(Math.atan2(v, u) * 4 + 20) % 2 ? '1' : 'w') : !wet ? (d > 0.5 ? '4' : '3') : d > 0.55 && v < 0 ? 'l' : (x + y * 3 + (o.frame || 0) * 3) % 13 === 0 && o.season !== 3 ? 'O' : hash((x + (o.frame || 0)) >> 2, y, 5) < 0.3 ? 'o' : 'n'; });
  }
  function basin(px, o) {
    var s = o.state || 0, whole = s >= 8 || !o.raw; size(px, 38, 36);
    layer(px, o, 0, function (p) { pool(p, o, 15, 7.5, 18, whole && !o.raw); if (o.raw && s < 1) cut(p, o.done, 10, 34, 2); });
    if (whole && !o.raw) { layer(px, o, 0, function (p) { p.stamp(26, 4, ['..e...', '.e.e..', 'EeeeE.', 'dakab.', 'EdcdE.', 'dcdcb.', '.ccb..']); }); if (o.season < 3) layer(px, o, 0, function (p) { p.stamp(7, 5, (o.frame & 1) ? ['.nn..', 'xnnn.', '.wnnl', '..c..'] : ['.....', '.nn..', 'xnnnl', '..c..']); }); }
    foot(px, o, 5, 28, 32); if (o.raw) works(px, o, o.done, 38, 33);
  }
  function fountain(px, o) {
    var s = o.state || 0, whole = s >= 8 && !o.raw, n = s & 7, f = o.frame % 4, i; size(px, 38, 52);
    layer(px, o, 0, function (p) { pool(p, o, 16, 8, 34, whole); if (o.raw && n < 1) cut(p, o.done, 24, 50, 2); });
    if (n > 0 || whole) layer(px, o, 1, function (p) {                      // a pillar with a bowl
      area(p, 16, 16, 6, 19, function (x, y) { return tone('w1234', x - 16 + (y % 6 === 5 ? 1 : 0)); }); if (n > 1 || whole || (o.raw && o.done > 0.5)) { area(p, 9, 13, 20, 7, function (x, y) { var u = (x - 18.5) / 9.6; return Math.abs(u) > 1 - (y - 13) * 0.09 ? null : y < 15 ? 'w' : tone('1234', 1 + u * 1.4 + (y > 17 ? 1 : 0)); }); if (whole && o.season !== 3) p.rect(11, 14, 16, 1, 'O'); p.rect(17, 7, 4, 6, '2').rect(17, 7, 1, 6, 'w').rect(20, 7, 1, 6, '4').rect(16, 6, 6, 2, '1'); }
    });
    if (whole && o.season !== 3) {                                          // four pictures of the same water
      [-1, 1].forEach(function (d) { for (i = 0; i < 11; i++) { var t = i / 10, x = 18.5 + d * (1 + t * 9), y = 6 - Math.sin(t * Math.PI * 0.9) * 5 + t * 8; if ((i + f) % 4 !== 3) px.set(x, y, i % 3 ? 'O' : 'w').set(x, y + 1, 'o'); } for (i = 0; i < 9; i++) { var y1 = 17 + i * 1.7, x1 = 18.5 + d * (10.4 + (i % 2) * 0.6); if ((i + f) % 3) px.set(x1, y1, (i + f) % 2 ? 'O' : 'o').set(x1 + d, y1 + 1, 'o'); } for (i = 0; i < 3; i++) px.set(18.5 + d * (8 + ((i * 3 + f * 2) % 7)), 33 + i, 'w'); });
      px.rect(18, 2 + (f & 1), 2, 4, 'O').set(18, 1 + (f & 1), 'w').set(19 + (f & 1), 0 + (f >> 1), 'O');
    } else if (whole) layer(px, o, 0, function (p) { [[10, 20, 6], [14, 20, 4], [23, 20, 5], [27, 20, 7]].forEach(function (q) { p.rect(q[0], q[1], 1, q[2], 'O').set(q[0], q[1] + q[2], 'o'); }); }, 'n');          // in winter it stands still, and is just as beautiful
    foot(px, o, 4, 30, 48); if (o.raw) works(px, o, o.done, 38, 49);
  }
  function milestone(px, o) {
    var done = o.raw ? o.done : 1; size(px, 14, 20);
    layer(px, o, 1, function (p) { area(p, 3, 3, 8, 15, function (x, y) { return (y < 5 && (x < 4 || x > 9)) || (y < 4 && (x < 5 || x > 8)) ? null : tone('w1234', (x - 3) / 7 * 3 + (hash(x, y >> 1, 4) < 0.14 ? 1 : 0)); }); p.stamp(5, 7, ['5555', '....', '5555', '....', '55..']); if (done < 1) cut(p, done, 3, 18, 1); });
    foot(px, o, 2, 10, 17); if (o.raw && done > 0.1) area(px, 0, 17, 14, 3, function (x, y) { return hash(x, y, 3) < 0.3 ? '2' : null; });
  }

  /* ================================================================ all of them. Their names begin with w_, so that every one is drawn for its own building and in its own size */
  var ART = {
    w_wood: woodWall, w_woodside: woodSide, w_woodpost: woodPost, w_woodgate: woodGate, w_stone: stoneWall, w_stoneside: stoneSide, w_stonepost: stonePost, w_stonegate: stoneGate, w_way: sideGate, w_paving: paving, w_sapling: sapling, w_flowerbed: flowerbed, w_seat: seat, w_torch: torchPost,
    w_towerw: tower(true), w_towers: tower(false), w_monument: monument, w_marker: marker, w_figurew: figure('w'), w_figures: figure('s'), w_hallw: hall(true), w_halls: hall(false), w_steps: steps, w_basin: basin, w_fountain: fountain, w_milestone: milestone
  }, FRAMES = { w_stonepost: 2, w_torch: 3, w_towerw: 2, w_towers: 2, w_basin: 2, w_fountain: 4 }, LIGHTS = { w_torch: [[8, 6, 2.4]], w_woodgate: [[16, 20, 1.6]], w_hallw: [[16, 54, 2.2]], w_halls: [[16, 54, 2.2]], w_gatelight: [[12, 35, 1.8]] };
  Object.keys(ART).forEach(function (k) { G.defBuild(k, { sw: 32, sh: 32, frames: FRAMES[k] || 1, line: false, snow: false, lights: LIGHTS[k] || [], draw: ART[k] }); });
  G.defBuild('w_gatepost', { sw: 24, sh: 52, frames: 2, line: false, snow: false, lights: LIGHTS.w_gatelight, draw: stonePost });
  function artOf(k, b) {
    var up = b.h > b.w; if (/^wall_w/.test(k)) return up || (b.d === 1 && b.w === 1) ? 'w_woodside' : 'w_wood'; if (/^wall_s/.test(k)) return up || (b.d === 1 && b.w === 1) ? 'w_stoneside' : 'w_stone';
    if (/^gate_/.test(k)) return b.s === 'e' || b.s === 'w' || up ? 'w_way' : k === 'gate_w' ? 'w_woodgate' : 'w_stonegate'; if (/^pave_/.test(k)) return 'w_paving';
    return { post_w: 'w_woodpost', post_s: b.state === 1 ? 'w_gatepost' : 'w_stonepost', sapling: 'w_sapling', flowerbed: 'w_flowerbed', garden_seat: 'w_seat', torch_post: 'w_torch', tower_w: 'w_towerw', tower_s: 'w_towers', monument: 'w_monument', marker: 'w_marker', figure_w: 'w_figurew', figure_s: 'w_figures', hall_w: 'w_hallw', hall_s: 'w_halls', steps: 'w_steps', basin: 'w_basin', fountain: 'w_fountain', milestone: 'w_milestone' }[k] || null;
  }
  var look = G._.buildLook, site = G.art.builds.site, plain = site.draw;
  G._.buildLook = function (b) { return (G.PART && G.PART[b.k] && artOf(b.k, b)) || look(b); };
  /* A piece that is being built looks like itself, only less of it. */
  site.draw = function (px, o) { var k = G.PART && G.PART[o.what] && artOf(o.what, o.b || { w: o.w, h: o.h }), d = k && (ART[k] || stonePost); if (!d) { plain(px, o); return; } d(px, Object.assign({}, o, { raw: 1, m: /_w$/.test(o.what) ? 'w' : 's', wood: /_w\d?$/.test(o.what) })); };
  /* People walk over these, so they are drawn before everything that stands. js/70-view.js asks. */
  G._.liesFlat = function (b) { var k = b.k === 'site' ? b.what : b.k, q = G.PART && G.PART[k]; return !!q && (/^pave_|^steps$|^flowerbed$/.test(k) || (!!q.gate && artOf(k, b) === 'w_way')); };

  /* ================================================================ the same things small, for lists and cards: 14 x 14 inside 16 x 16 */
  function small(id, draw) { G.defIcon(id, function () { var p = new G.Px(16, 16); draw(p); return p; }); }
  function smallWall(wood) { return function (p) { var i, x; if (wood) for (i = 0; i < 4; i++) trunk(p, 1 + i * 4 - (i > 2 ? 1 : 0), 2 + (i % 2), 3, 14, i + 2); else { area(p, 1, 5, 14, 9, function (x, y) { return stone(x + 2, y - 5, 3, 0, 6); }); for (x = 1; x < 15; x++) if ((x - 1) % 5 < 3) p.rect(x, 2, 1, 3, (x - 1) % 5 === 0 ? 'w' : '1'); } if (wood) { rope(p, 1, 15, 6); rope(p, 1, 15, 11); } }; }
  [1, 2, 3, 4].forEach(function (n) { small('wall_w' + n, smallWall(true)); small('wall_s' + n, smallWall(false)); });
  small('post_w', function (p) { trunk(p, 5, 1, 6, 15, 3); area(p, 4, 7, 8, 2, function (x, y) { return (x + y) % 3 ? 'E' : 'd'; }); });
  small('post_s', function (p) { area(p, 3, 5, 10, 10, function (x, y) { return stone(x, y - 5, 4, x > 9 ? 1 : 0, 6); }); [2, 6, 11].forEach(function (x) { p.rect(x, 1, 3, 4, '1').rect(x, 1, 3, 1, 'w'); }); p.rect(7, 8, 2, 4, 'k'); });
  small('gate_w', function (p) { trunk(p, 1, 1, 3, 15, 2); trunk(p, 12, 1, 3, 15, 5); p.rect(3, 4, 10, 3, 'd').rect(3, 4, 10, 1, 'E').rect(3, 6, 10, 1, 'b').rect(7, 7, 2, 3, 'x').rect(7, 7, 2, 1, 'b'); });
  small('gate_s', function (p) { area(p, 1, 3, 14, 12, function (x, y) { var u = (x - 7.5) / 4.4, v = Math.max(0, 10 - y) / 4.2, d = Math.sqrt(u * u + v * v); return d < 0.8 ? null : d < 1.1 ? 'w' : stone(x, y - 3, 4, 0, 6); }); for (var x = 1; x < 15; x++) if ((x - 1) % 5 < 3) p.rect(x, 1, 1, 2, '1'); });
  [[3, 2], [2, 2], [3, 1], [2, 1], [1, 2], [1, 1]].forEach(function (q) { small('pave_' + q[0] + q[1], function (p) { area(p, 1, 3, 14, 11, function (x, y) { var X = x - 7.5, Y = (y - 8) * 1.4, d = Math.sqrt(X * X + Y * Y), r = Math.floor(d / 2.9), a = (Math.atan2(Y, X) / 6.2832 + 0.5) * (3 + r * 4) + (r & 1) * 0.5; return d > 8 ? null : d - r * 2.9 < 0.9 && r ? '4' : r === 1 ? 'e' : hash(Math.floor(a), r, 4) < 0.35 ? '3' : hash(Math.floor(a), r, 7) < 0.4 ? '1' : '2'; }); }); });
  small('sapling', function (p) { p.rect(11, 3, 1, 12, 'd').rect(7, 7, 2, 7, 'c').rect(7, 7, 1, 7, 'd').rect(8, 9, 4, 1, 'E').disc(7, 5, 3, 'h').disc(6, 4, 1, 'i').set(9, 7, 'g').set(5, 4, 'j').rect(4, 14, 8, 1, 'b'); });
  small('flowerbed', function (p) { p.oval(7.5, 12, 6.5, 2.5, '1').oval(7.5, 11.7, 5, 1.6, 'b'); [[3, 7, 'r'], [6, 4, 'x'], [9, 6, 'C'], [12, 5, 'A']].forEach(function (q) { p.rect(q[0], q[1], 1, 11 - q[1], 'g').set(q[0] + 1, 9, 'h').rect(q[0] - 1, q[1], 3, 1, q[2]).rect(q[0], q[1] - 1, 1, 3, q[2]).set(q[0], q[1], 'X'); }); });
  small('garden_seat', function (p) { p.rect(2, 4, 12, 3, 'd').rect(2, 4, 12, 1, 'E').rect(1, 9, 14, 3, 'e').rect(1, 11, 14, 1, 'c').rect(3, 7, 1, 2, 'c').rect(12, 7, 1, 2, 'c').rect(2, 12, 2, 3, 'c').rect(12, 12, 2, 3, 'b'); });
  small('torch_post', function (p) { p.rect(7, 7, 2, 7, 'd').rect(8, 7, 1, 7, 'b').rect(5, 13, 6, 2, '3').rect(5, 13, 6, 1, '1').rect(6, 6, 4, 1, 'b').stamp(5, 1, ['..r...', '.ruu..', '.uvxu.', '.uXxu.', '..vv..']); });
  small('lamp_post', function (p) { p.rect(4, 2, 2, 12, 'd').rect(5, 2, 1, 12, 'b').rect(4, 2, 8, 1, 'e').rect(2, 13, 6, 2, '3').rect(2, 13, 6, 1, '1').rect(9, 3, 4, 1, '5').rect(9, 4, 4, 4, 'x').rect(10, 5, 2, 2, 'w').rect(9, 8, 4, 1, '5'); });
  small('tower_w', function (p) { p.line(5, 7, 3, 14, 'd').line(10, 7, 12, 14, 'c').line(5, 13, 10, 8, 'b').line(5, 8, 10, 13, 'b').rect(3, 6, 10, 2, 'd').rect(3, 6, 10, 1, 'E'); for (var y = 0; y < 4; y++) p.rect(7 - y, 1 + y, 2 + y * 2, 1, y ? 'e' : 'E').set(8 + y, 1 + y, 'c'); p.rect(5, 5, 6, 1, 'a'); });
  small('tower_s', function (p) { area(p, 5, 6, 6, 9, function (x, y) { return stone(x + 2, y - 6, 3, x > 8 ? 1 : 0, 6); }); p.rect(7, 11, 2, 4, 'a').rect(4, 5, 8, 1, 'w'); for (var y = 0; y < 4; y++) p.rect(7 - y, 1 + y, 2 + y * 2, 1, 'r').set(8 + y, 1 + y, 'p').set(7 - y, 1 + y, 's'); });
  small('monument', function (p) { p.rect(2, 12, 12, 3, '2').rect(2, 12, 12, 1, 'w').rect(2, 14, 12, 1, '4'); area(p, 5, 4, 6, 8, function (x, y) { return y === 7 ? '4' : tone('w123', (x - 5) * 0.7); }); p.rect(6, 3, 4, 1, 'v').rect(7, 1, 2, 2, 'x').set(6, 3, 'X'); });
  small('marker', function (p) { area(p, 5, 2, 6, 12, function (x, y) { return y < 4 && (x < 6 || x > 9) ? null : tone('w123', (x - 5) * 0.7); }); p.stamp(6, 6, ['555', '5.5', '555']).rect(3, 14, 10, 1, 'h'); });
  ['w', 's'].forEach(function (m) { small('figure_' + m, function (p) { var c = m === 's' ? 'w1234' : 'Eedcb'; p.disc(7.5, 4, 2.6, c[1]).set(6, 3, c[0]).rect(5, 7, 5, 4, c[2]).rect(5, 7, 2, 4, c[1]).set(6, 5, c[4]).set(9, 5, c[4]).rect(3, 11, 9, 4, c[2]).rect(3, 11, 9, 1, c[0]).rect(3, 14, 9, 1, c[4]); });
    small('hall_' + m, function (p) { area(p, 2, 8, 12, 6, function (x, y) { return m === 'w' ? (x % 4 === 2 ? 'c' : 'e') : y > 11 ? '3' : (x + y) % 3 ? 't' : 's'; }); p.rect(7, 10, 2, 4, 'a'); area(p, 1, 2, 14, 7, function (x, y) { return m === 'w' ? (y === 2 ? 'E' : y % 3 === 2 ? 'c' : tone('Eed', x / 6)) : y === 2 ? '1' : y % 2 ? ((x + (y >> 1)) % 3 === 2 ? 'p' : 'r') : 'q'; }); }); });
  small('steps', function (p) { for (var i = 0; i < 4; i++) p.rect(1 + i, 2 + i * 3, 14 - i * 2, 1, i < 3 ? 'w' : 'O').rect(1 + i, 3 + i * 3, 14 - i * 2, 2, i < 3 ? '2' : 'n'); p.rect(1, 13, 14, 2, 'n').rect(3, 13, 4, 1, 'O'); });
  small('basin', function (p) { p.oval(7.5, 8, 6.4, 3, '1').rect(2, 9, 12, 3, '3').oval(7.5, 12, 5.4, 2, '3').oval(7.5, 8, 4.8, 1.8, 'n').rect(5, 7, 3, 1, 'O'); });
  small('fountain', function (p) { p.oval(7.5, 11, 6.4, 2.6, '1').oval(7.5, 13, 5.6, 1.6, '3').oval(7.5, 11, 4.8, 1.5, 'n').rect(7, 5, 2, 6, '2').rect(5, 5, 6, 1, 'w'); [[4, 6], [3, 8], [11, 6], [12, 8], [5, 2], [10, 2], [7, 1], [8, 2]].forEach(function (q) { p.set(q[0], q[1], 'O').set(q[0], q[1] + 1, 'o'); }); });
  small('milestone', function (p) { area(p, 4, 3, 8, 11, function (x, y) { return y < 5 && (x < 5 || x > 10) ? null : tone('w123', (x - 4) / 2.3); }); p.rect(6, 6, 4, 1, '5').rect(6, 8, 4, 1, '5').rect(6, 10, 2, 1, '5').rect(2, 14, 12, 1, 'h'); });
})();
/* Garden of Two — buildings, part 9: the pieces of great works (js/49-works.js): a wall around a town with posts, towers and gates, a paved square, young trees, flower beds, lights,
   a tower, a monument, a statue of somebody, a great hall, steps to the water, a fountain, milestones; and all of them small, for lists and cards.
   Pieces come in different lengths and have to join without a seam: what is on them depends on their place in the world (X, Y), not on the picture, and most of them set the size of their picture themselves.
   Everything is also drawn unfinished: o.raw is 1 and o.done says how much of it stands. */
(function () {
  'use strict';
  const B = G._.brush, hash = G.hash, noise = B.noise, clamp = B.clamp, lay = G._.lay, TAU = B.TAU, kind = o => Math.min(3, Math.floor((o.v || 0) * 4));
  const size = (px, w, h) => { px.w = w; px.h = h; px.d = new Array(w * h).fill('.'); px.dim = null; return px; };
  const STONE = 'w12345Ik', st = n => STONE[n < 0 ? 0 : n > 7 ? 7 : Math.round(n)];

  /* ================================================================ what several of them are made of */
  /* Grass where something meets the ground: a tuft here and there, in the colors of the season, now and then with a flower. It belongs to the place, so it goes on from piece to piece. thick: 0 to 1. */
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.'], ['.i.', 'ihi', '.g.'], ['...j...', '.i.h.i.', 'jhi.hih', '.ihghh.', '..ggg..']], TURN = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  const tuft = (px, o, x, y, n) => { const m = TURN[o.season], t = TUFTS[n % 5]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); return px; };
  const BUDS = ['w', 'x', 'C', 'A', 'r'];
  function sod(px, o, X, W, y, thick, seed, x0) {
    seed = seed || 1; x0 = x0 || 0; for (let c = Math.floor(X / 8) - 1; c <= Math.ceil((X + W) / 8); c++) { const r = hash(c, seed, 41); if (r > (thick || 0.4) || (x0 && (c * 8 < X || c * 8 > X + W - 8))) continue; const x = x0 + c * 8 - X + Math.floor(hash(c, seed, 42) * 8), n = Math.floor(hash(c, seed, 43) * 5); tuft(px, o, x, y - (r < 0.1 ? 1 : 0), n); if (o.season < 2 && r < 0.09) px.set(x, y - 5, BUDS[Math.floor(hash(c, seed, 44) * 5)]).set(x, y - 4, 'h'); }
    return px;
  }
  /* Laid stone that runs on from one piece into the next. Two blocks to a tile in every course, now and then a long one. Gives for every pixel of a course [which block, how far from its left end, how far from its right end]. */
  function coursed(X, W, r, seed) {
    const at = [], out = []; for (let c = Math.floor(X / 16) - 2; c * 16 <= X + W + 16; c++) { const a = c * 16 + (r & 1 ? 5 : 1) + Math.floor(hash(c, r, seed) * 3); at.push(a); if (hash(c, r, seed + 2) > 0.16) at.push(a + 7 + Math.floor(hash(c, r, seed + 1) * 2.4)); }
    for (let x = X, k = 0; x < X + W; x++) { while (at[k + 1] <= x) k++; out.push([at[k], x - at[k], at[k + 1] - 1 - x]); } return out;
  }
  /* x0, y0, w, h: where; X: the place of x0 in the world. o: ch how high a course is (5), row the number of the first one, seed, lev 2 in the light, 3 in half light, 4 in the shade, or a function (x, y), old: how many are mossy or cracked. */
  function masonry(px, x0, y0, w, h, X, o) {
    o = o || {}; const ch = o.ch || 5, seed = o.seed || 6, lev = o.lev === undefined ? 2 : o.lev; let l;
    for (let j = 0; j < h; j++) {
      const v = j % ch, r = (o.row || 0) + Math.floor(j / ch); if (v === 0) l = coursed(X, w, r, seed);
      for (let i = 0; i < w; i++) {
        const [id, u, e] = l[i], L = typeof lev === 'function' ? lev(x0 + i, y0 + j) : lev, d = hash(id, r, seed + 3), dark = d < 0.24 ? 1 : 0;
        px.set(x0 + i, y0 + j, st(L + (v === ch - 1 ? (e === 0 ? 3 : 2) : e === 0 ? 2 : v === 0 || u === 0 ? dark - 1 : e === 1 || (v === ch - 2 && hash(id + i, r, 9) < 0.3) ? 1 : dark)));
      }
    }
    return px;
  }
  /* What time does to a wall: lichen, moss that comes up from the ground, a crack, ivy. One tile in ten or so has something of its own. */
  const CRACK = ['5....', '.5...', '.55..', '..5..', '..5.5', '...55'], IVY = { 0: 'jihg', 1: 'jihg', 2: 'vurq', 3: null };
  function age(px, o, X, W, y0, y1, seed) {
    for (let c = Math.floor(X / 16) - 1; c * 16 <= X + W; c++) {
      const r = hash(c, seed, 51), x = c * 16 - X + 3 + Math.floor(hash(c, seed, 52) * 9), y = y0 + 1 + Math.floor(hash(c, seed, 53) * (y1 - y0 - 10));
      if (r < 0.07) CRACK.forEach((l, j) => { for (let i = 0; i < 5; i++) if (l[i] === '5' && /[1234]/.test(px.get(x + i, y + j))) px.set(x + i, y + j, '5'); });
      else if (r < 0.15) [[0, 0, 'v'], [1, 0, 'e'], [0, 1, 'u'], [3, 2, 'v'], [-2, 3, 'e']].forEach(q => { if (/[123]/.test(px.get(x + q[0], y + q[1]))) px.set(x + q[0], y + q[1], q[2]); });
      else if (r > 0.9) ivy(px, o, x, y1, y1 - y0 - 1 - Math.floor(hash(c, seed, 54) * 7), c * 7 + seed);
    }
    if (o.season !== 3) for (let i = 0; i < W; i++) { const n = noise((X + i) / 5, 3, seed) * 5 - 1.5; for (let j = 0; j < n; j++) if (/[2345]/.test(px.get(i, y1 - j)) && hash(X + i, j, seed) < 0.75) px.set(i, y1 - j, j < 1 ? 'g' : hash(X + i, j, 3) < 0.5 ? 'h' : 'g'); }
    return px;
  }
  /* Ivy from its root at (x, y), h high, with its own shade on the wall behind it. In winter only the stems are left. */
  function ivy(px, o, x, y, h, seed) {
    const t = IVY[o.season], l = []; for (let j = 0; j < h; j++) { const a = x + Math.round(Math.sin(j * 0.45 + seed) * 1.6), w = t ? 1.6 + 2.2 * noise(j / 3, 1, seed) * (1 - j / h * 0.5) : 0; l.push([a, y - j]); for (let i = -Math.round(w); i <= w && t; i++) l.push([a + i, y - j, hash(i, j, seed)]); }
    l.forEach(q => { if (q[2] === undefined) { if (px.get(q[0], q[1]) !== '.') px.set(q[0], q[1], 'b'); } }); if (!t) return px;
    l.forEach(q => { if (q[2] !== undefined && q[2] < 0.86 && px.get(q[0] + 1, q[1] + 1) !== '.') px.shadeAt(q[0] + 1, q[1] + 1); });
    l.forEach(q => { if (q[2] !== undefined && q[2] < 0.86 && px.get(q[0], q[1]) !== '.') px.set(q[0], q[1], t[q[2] < 0.12 ? 0 : q[2] < 0.36 ? 1 : q[2] < 0.66 ? 2 : 3]); }); return px;
  }

  /* A lamp or a torch on whatever is near it at night: warm right beside it, a little lighter farther away. */
  function shine(px, cx, cy, r) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.2); x <= cx + r * 1.2; x++) { const d = Math.hypot((x - cx) / 1.2, y - cy) / r + ((x + y) & 1) * 0.06, c = px.get(x, y); if (c === '.' || d > 1) continue; px.set(x, y, d < 0.42 ? B.WARM[c] || c : B.LIT[c] || c); } return px; }

  /* ---- unfinished: what stands so far, the earth dug up where the rest will come, poles and planks to stand on, and what is going to be used next ---- */
  const LOGS = ['...EEEEEEEEEEEE.', '..EddddcddddddEe', '..ecccccbcccccec', '.EEEEEEEEEEEEbbb', 'EddcdddddddddEe.', 'eccccccbcccccec.', '.bbbbbbbbbbbbbb.'], CUBES = ['....1111111.....', '....1222223.....', '....1222234.....', '....4444445.....', '1111111.1111111.', '12222231122222 3'.replace(' ', '3'), '1222234.1222234.', '1222234.1222234.', '4444445.4444445.'];
  function trench(px, o, x0, w, base) { const cold = o.season === 3; for (let x = x0; x < x0 + w; x++) for (let j = -4; j <= 1; j++) { const r = noise((x + (o.b ? o.b.x * 16 : 0)) / 5, j / 2, 13), e = Math.min(x - x0, x0 + w - 1 - x); if (j === -4 && r < 0.6 || j === 1 && r < 0.4 || e < 2 && w < px.w && r < 0.5) continue; px.set(x, base + j, r > 0.72 ? (cold ? 'w' : 'P') : j < -2 ? 'R' : j < 0 ? 'T' : '@'); } return px; }
  function pegs(px, x0, x1, base) { px.rect(x0, base - 6, 2, 7, 'd').rect(x0 + 1, base - 5, 1, 6, 'b').rect(x1, base - 6, 2, 7, 'd').rect(x1 + 1, base - 5, 1, 6, 'b'); for (let x = x0 + 2; x < x1; x++) px.set(x, base - 5 + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 1.4), x % 3 ? 'E' : 'e'); return px; }
  function pile(px, o, x, base) { return lay(px, q => q.stamp(x, base - (o.wood ? 6 : 8), o.wood ? LOGS : CUBES)); }
  /* Two poles and planks between them, high: how far up somebody has to stand, with a ladder leaning against it. */
  function scaffold(px, o, x0, x1, base, high) {
    const y = Math.max(8, base - high), top = Math.max(2, y - 9); lay(px, q => { for (let x = x0 + 1; x < x1; x += Math.max(12, Math.floor((x1 - x0 - 3) / Math.max(1, Math.round((x1 - x0) / 18))))) q.rect(x, top, 1, base - top, 'e').rect(x + 1, top + 1, 1, base - top - 1, 'b'); });
    lay(px, q => { q.rect(x0 - 1 < 0 ? 0 : x0 - 1, y, x1 - x0 + 3, 1, 'E').rect(x0 - 1 < 0 ? 0 : x0 - 1, y + 1, x1 - x0 + 3, 2, 'c'); for (let x = x0 + 5; x < x1; x += 9) q.set(x, y + 1, 'b').set(x, y + 2, 'b'); if (base - y > 14) q.rect(x0, y + 12, x1 - x0, 1, 'd').rect(x0, y + 13, x1 - x0, 1, 'b'); });
    if (base - y > 9) lay(px, q => { const a = x1 - 9, n = base - y; for (let j = -3; j < n; j++) { const l = Math.round((n - j) * 0.16); q.set(a - l + 5, y + j, 'e').set(a - l, y + j, 'd'); if ((j + 30) % 4 === 0) q.rect(a - l + 1, y + j, 4, 1, 'E'); } }); return px;
  }
  /* From a finished picture to a half finished one: what lies above the last course is taken away again. step: how high a course is. free: no poles in front of it. */
  function rise(px, o, how) {
    how = how || {}; const W = px.w, H = px.h, done = clamp(o.done || 0, 0, 1), base = H - 2, step = how.step || 5, was = px.d.slice(), X = o.b ? o.b.x * 16 : 0; let first = was.findIndex(c => c !== '.'), low = W, right = 0, x, y;
    if (first < 0) return px; first = Math.max(Math.floor(first / W), how.top || 0); for (let i = 0; i < was.length; i++) if (was[i] !== '.') { low = Math.min(low, i % W); right = Math.max(right, i % W); }
    if (how.side) { const L = o.h * 16, down = Math.round((1 - done) * 26), hash1 = (o.b ? o.b.y : 0) * 16; px.clear(); for (y = 0; y < L; y++) for (x = 2; x < W - 2; x++) { const r = noise(x / 5, (hash1 + y) / 4, 13); if (r > 0.25 || (x > 3 && x < W - 4)) px.set(x, H - L - 2 + y, r > 0.7 ? 'P' : r > 0.4 ? 'R' : 'T'); } if (done > 0.12) for (y = down; y < H; y++) for (x = 0; x < W; x++) if (was[(y - down) * W + x] !== '.' && y <= base) px.set(x, y, was[(y - down) * W + x]); if (done < 0.85) pile(px, o, 2, base + 1); return px; }
    const full = base - first, courses = Math.ceil(full / step) + 1; px.clear(); if (done < 0.6 && !how.dry) trench(px, o, low, right - low + 1, base);
    const cut = []; for (x = 0; x < W; x++) { const lag = done > 0.97 ? 0 : hash(Math.floor((X + x + 3) / 9), 1, 71) * 1.7 * Math.min(1, done * 6); cut.push(base - Math.round(clamp(done * courses - lag, 0, courses)) * step + 1); }
    for (x = 0; x < W; x++) for (y = Math.max(0, cut[x]); y < H; y++) if (was[y * W + x] !== '.') px.d[y * W + x] = was[y * W + x];
    for (x = 0; x < W; x++) { y = cut[x]; if (y > first + 2 && y < H && px.get(x, y) !== '.') { px.set(x, y, B.LIT[px.get(x, y)] || px.get(x, y)); if (y > 0) px.set(x, y - 1, 'I'); } }
    const high = Math.round(done * full); if (!how.free && W > 13) { if (done > 0.14 && done < 0.96) scaffold(px, o, Math.max(0, low), Math.min(W - 2, right), base, Math.min(high + 2, full - 4)); if (done < 0.8 && W >= 28 && !how.dry) pile(px, o, done < 0.4 ? W - 18 : 1, base + 1); } if (done < 0.2) pegs(px, low, right - 1, base); return px;
  }

  /* ================================================================ a wall of stone: courses of blocks on a rough foot, a walk along the top, and teeth to stand behind */
  /* One tooth, ten wide, nine high: its top in the light, then its face. */
  function tooth(px, x, y, id, cold) {
    const j0 = 3 + Math.floor(hash(id, 2, 61) * 4), low = hash(id, 3, 61) < 0.08 ? 3 : 0;                    // a few have lost their upper stones
    for (let j = low; j < 9; j++) for (let i = 0; i < 10; i++) {
      if (low && j === low && (i < 2 || i === 6)) continue; let c; const v = j - low;
      if (v < 2) c = v === 0 ? (i > 7 ? '1' : 'w') : i === 9 ? '3' : hash(id * 10 + i, 1, 62) < 0.3 ? 'w' : '1';
      else c = i === 9 ? '4' : j === 5 ? (i === 8 ? '5' : '4') : i === (j < 5 ? j0 : j0 + (j0 < 5 ? 3 : -3)) ? '4' : j === 2 || j === 6 || i === 0 ? '1' : i === 8 || j === 8 ? '3' : '2';
      px.set(x + i, y + j, c);
    }
    if (cold) { for (let i = 0; i < 10; i++) { px.set(x + i, y + low - 1, i > 0 && i < 9 ? 'w' : '.').set(x + i, y + low, 'w').set(x + i, y + low + 1, i > 7 ? '2' : hash(id * 10 + i, 4, 62) < 0.45 ? 'O' : 'w'); } if (!low) px.set(x + 3, y + 2, 'w').set(x + 4, y + 2, 'O'); } return px;
  }
  /* Is there a post on the left of a piece (or above it)? It stands out over its tile, so whatever begins beside it leaves room for it and lies in its shadow. */
  const POST = /^post_/;
  function after(o, up) { const b = o.b, l = b && G.S && G.S.builds; if (!l) return false; for (let i = 0; i < l.length; i++) { const q = l[i]; if ((up ? q.x === b.x && q.y === b.y - 1 : q.y === b.y && q.x === b.x - 1) && POST.test(q.k === 'site' ? '' : q.k)) return true; } return false; }
  function stoneWall(px, o) {
    const w = o.w || 4, W = w * 16, X = (o.b ? o.b.x : 0) * 16, cold = o.season === 3, post = after(o); size(px, W, 40); let i, x;
    for (x = 0; x < W; x++) { const s = B.mod(X + x, 16) < 1 ? 1 : 0; px.set(x, 7, cold ? 'w' : '2').set(x, 8, cold ? 'O' : '4').set(x, 9, s ? 'I' : '5').set(x, 10, cold ? '2' : s ? 'I' : '5').set(x, 11, cold ? '1' : '4').set(x, 12, cold ? 'w' : '1'); }        // the walk behind the teeth
    for (i = 0; i < w; i++) tooth(px, i * 16 + 3, 4, (X >> 4) + i, cold);
    masonry(px, 0, 15, W, 15, X, { seed: 6 });
    for (x = 0; x < W; x++) px.set(x, 13, 'w').set(x, 14, B.mod(X + x, 13) === 0 ? '4' : '2'); px.shade(0, 15, W, 2);
    masonry(px, 0, 30, W, 8, X + 5, { ch: 8, row: 40, seed: 21 }); for (x = 0; x < W; x++) if (px.get(x, 30) !== '4') px.set(x, 30, cold ? 'w' : '1');          // the foot stands out by a little: rough boulders, one row of them
    px.shade(0, 36, W, 2); age(px, o, X, W, 16, 37, 7); if (post) px.shade(0, 7, 9, 31);
    if (cold) for (x = 0; x < W; x++) { px.set(x, 13, 'w'); if (noise((X + x) / 4, 2, 9) > 0.45) px.set(x, 14, 'O'); if (noise((X + x) / 5, 5, 9) > 0.3) px.set(x, 31, 'O'); }
    px.contour(); for (x = 0; x < W; x++) if (px.get(x, 38) === '.' || px.get(x, 38) === 'I') px.set(x, 38, hash(X + x, 1, 5) < 0.75 ? 'I' : '.');
    if (post) for (i = 0; i < 40; i++) for (x = 0; x < (i > 28 ? 5 : 3); x++) px.set(x, i, '.'); sod(px, o, X, W, 39, 0.55, 3);
  }
  /* The same running away from us: the walk from above between its two rows of teeth, and a face only at the near end, where the next piece or a tower hides it. */
  function stoneSide(px, o) {
    const h = o.h || 3, L = h * 16, Y = (o.b ? o.b.y : 0) * 16, cold = o.season === 3; size(px, 20, L + 29); let x, y;
    for (y = 0; y < L + 7; y++) for (x = 5; x < 15; x++) { const v = Y + y, r = Math.floor((v + (x > 9 ? 4 : 0)) / 8), e = B.mod(v + (x > 9 ? 4 : 0), 8), d = hash(r, x > 9 ? 1 : 0, 31); px.set(x, y, cold && noise(x / 4, v / 6, 8) > 0.34 ? (noise(x / 4, v / 6, 8) > 0.45 ? 'w' : 'O') : e === 7 || x === 9 ? '4' : e === 0 && d > 0.3 ? '1' : d < 0.25 ? '3' : '2'); }
    px.shade(5, 0, 3, L + 7);
    [[1, 0], [15, 1]].forEach(([a, k]) => { for (y = 0; y < L + 7; y++) { const u = B.mod(Y + y + 13, 16), id = Math.floor((Y + y + 13) / 16); for (let i = 0; i < 4; i++) { const top = u < 9; let c = top ? (i === 3 ? (k ? '2' : '1') : u === 0 || i === 0 ? 'w' : k && i > 1 ? '1' : hash(id * 9 + u, i + k * 4, 6) < 0.25 ? '1' : 'w') : u === 9 ? '1' : u === 15 ? '4' : u === 12 ? '4' : i === 3 ? '4' : i === 0 ? '1' : k ? '3' : '2'; if (cold && top) c = i === 3 ? 'O' : 'w'; px.set(a + i, y, c); } } });
    masonry(px, 1, L + 7, 18, 14, 3, { seed: 6 }); masonry(px, 1, L + 21, 18, 6, 5, { ch: 6, row: 40, seed: 21 }); px.rect(1, L + 5, 18, 1, 'w').rect(1, L + 6, 18, 1, '2').shade(1, L + 7, 18, 2); px.shade(16, L + 7, 3, 20);
    if (after(o, 1)) px.shade(1, 0, 18, 3); px.contour(); sod(px, o, 3, 16, L + 28, 0.7, 5);
  }

  /* ================================================================ round things: a tower, a pedestal, a basin */
  /* Around a round wall: how light the stone is whose middle lies at s, -1 on the left to 1 on the right. */
  const turnLight = s => s < -0.84 ? 2.8 : s < -0.2 ? 2 : s < 0.34 ? 2.9 : s < 0.74 ? 3.9 : 4.6;
  /* Laid stone around a body: from the rim at y0 to the foot at y1, half as wide as rx; both hang ry lower in the middle. o: ch, seed, tones, row; paint(s, t, x, y) may answer with a color of its own. */
  function drum(px, cx, y0, y1, rx, ry, o) {
    o = o || {}; const ch = o.ch || 5, seed = o.seed || 8, bw = o.bw || 8, tones = o.tones || STONE, add = o.lev || 0;
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const s = (x - cx) / (rx + 0.2), sag = ry * Math.sqrt(1 - s * s), arc = (Math.asin(s) / Math.PI + 0.5) * Math.PI * rx, slope = Math.sqrt(1 - s * s);
      for (let y = Math.round(y0 + sag); y <= Math.round(y1 + sag); y++) {
        const t = y - Math.round(y0 + sag), c = o.paint && o.paint(s, t, x, y); if (c) { px.set(x, y, c); continue; } const r = Math.floor(t / ch) + (o.row || 0), v = t % ch, a = arc + (r & 1 ? bw / 2 : 0) + hash(r, 1, seed) * 3, id = Math.floor(a / bw), u = a - id * bw, mid = ((id + 0.5) * bw - (r & 1 ? bw / 2 : 0) - hash(r, 1, seed) * 3) / (Math.PI * rx) - 0.5;
        const L = turnLight(Math.sin(clamp(mid, -0.5, 0.5) * Math.PI)) + add, d = hash(id, r, seed + 1), step = Math.max(0.3, slope); px.set(x, y, tones[clamp(Math.round(L + (v === ch - 1 || u > bw - 1 / step * 0.75 ? 1.6 : v === 0 || u < 1 / step * 0.6 ? -1 : d < 0.2 ? 0.7 : 0)), 0, 7)]);
      }
    }
    return px;
  }
  /* A crown of teeth around the top of a tower: first the ones at the back, seen from inside, then the walk, then the ones in front. y: where its rim is in the middle of the round. inside(px): what stands between them. */
  function crown(px, cx, y, rx, ry, cold, inside, n) {
    n = n || 10; const up = 6, at = a => B.mod(a / TAU * n + 0.25, 1) < 0.62; let x, j;
    for (x = Math.ceil(cx - rx); x <= cx + rx; x++) { const s = (x - cx) / (rx + 0.2), r = Math.sqrt(1 - s * s), yb = Math.round(y - ry * r), yf = Math.round(y + ry * r), a = -Math.acos(s); for (j = yb; j <= yf; j++) px.set(x, j, s > 0.2 && j > y ? '4' : '5'); if (at(a)) for (j = 0; j < up; j++) px.set(x, yb - up + j, j < 1 ? 'w' : j < 2 ? '1' : s < -0.5 ? '5' : s > 0.4 ? '2' : '4'); px.set(x, yb, cold ? 'w' : '3'); }
    if (inside) inside(px);
    for (x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const s = (x - cx) / (rx + 0.2), r = Math.sqrt(1 - s * s), yf = Math.round(y + ry * r), a = Math.acos(s), L = turnLight(s), t = at(a), next = !at(a - 0.09) || x + 1 > cx + rx; for (j = t ? yf - up : yf; j <= yf + 4; j++) { const top = j - (t ? yf - up : yf); px.set(x, j, top < 2 ? (cold ? (top ? 'O' : 'w') : top === 0 ? (s > 0.6 ? '2' : 'w') : s > 0.5 ? '3' : '1') : t && next ? st(L + 1.6) : j === yf ? st(L + 1) : st(L - (top === 2 ? 0.6 : 0))); }
    }
    return px;
  }
  /* A pointed roof on something round, laid in rings: its tip at (cx, y0), its edge rx wide at y1 and ry lower in the middle. ramp: six tones, dark to light. */
  function cone(px, cx, y0, y1, rx, ry, ramp, seed, cold) {
    ramp = B.RAMP[ramp] || ramp; const rings = Math.max(3, Math.round((y1 - y0) / 4.4)); let x, y, i, s, t, c;
    for (y = y0; y <= y1 + ry; y++) for (x = Math.floor(cx - rx); x <= cx + rx; x++) {
      for (t = (y - y0 + 0.5) / (y1 - y0 + ry), i = 0; i < 6; i++) { s = clamp((x - cx) / (Math.max(t, 0.03) * rx), -1, 1); c = Math.sqrt(1 - s * s); t = (y - y0 + 0.5) / (y1 - y0 + ry * c); } if (Math.abs(x - cx) > t * rx + 0.45 || t > 1.01) continue;
      const f = t * rings, ring = Math.min(rings - 1, Math.floor(f)), v = (f - ring) * (y1 - y0) / rings, many = Math.max(4, Math.round((ring + 1) * rx * Math.PI / rings / 4.4)), a = (Math.asin(s) / Math.PI + 0.5) * many + (ring & 1) * 0.5, id = Math.floor(a), u = a - id, d = hash(id, ring, seed);
      let L = s < -0.7 ? 3 : s < 0.05 ? 4 : s < 0.5 ? 3 : s < 0.82 ? 2 : 1; if (v < 1) L -= 2; else if (u > 1 - 1.1 / Math.max(1.2, rx * t * c * Math.PI / many)) L -= 1; else if (d < 0.22) L -= 1; else if (d > 0.86 || v > (y1 - y0) / rings - 1.2) L += 1;
      const lie = cold && f < rings - 0.9 - noise((x + 40) / 4, 1, seed) * 1.6; px.set(x, y, lie ? (s > 0.55 ? '2' : s > 0.15 ? '1' : noise(x / 5, y / 4, seed) < 0.3 ? 'O' : 'w') : ramp[clamp(L, 0, 5)]);
    }
    return px;
  }

  /* ---- a round tower where two stretches of wall meet. state 1: one of the two beside a gate, with a roof, a flag and a torch; low ones beside a gate that leads to the side, or nobody would see who comes in ---- */
  const ROOFS = ['tile', 'blue', 'tile', 'teal'];
  function stonePost(px, o, how) {
    const gate = how > 0, low = how === 2, H = low ? 58 : gate ? 92 : 62, cold = o.season === 3, base = H - 2, cx = 13.5, top = low ? 22 : gate ? 46 : 16, b = o.b, seed = b ? b.x * 3 + b.y : 4; size(px, 28, H);
    lay(px, q => {
      drum(q, cx, base - 9, base - 4, 11.8, 2.6, { ch: 8, seed: seed + 3, bw: 9, row: 2 }); drum(q, cx, top + 6, base - 10, 10.4, 2.6, { seed: seed });
      for (let x = 3; x <= 24; x++) { const s = (x - cx) / 10.6; if (Math.abs(s) > 1) continue; const y = Math.round(top + 6 + 2.6 * Math.sqrt(1 - s * s)); for (let j = 0; j < 4; j++) { const k = (x + 1) % 4 < 2; q.set(x, y + j, k && j < 3 ? (s < 0.2 ? '1' : s < 0.6 ? '3' : '4') : j < 3 ? 'I' : B.SHADE[q.get(x, y + j)] || '5'); } }          // the stones the crown rests on
    });
    lay(px, q => crown(q, cx, top, 12.4, 3.2, cold, how === 1 ? p => lay(p, z => cone(z, cx, 13, top - 2, 10.4, 3, ROOFS[(b && b.town || 0) % 4], 5, cold)) : null));
    if (how === 1) lay(px, q => q.rect(13, 4, 1, 11, 'e').rect(14, 4, 1, 11, 'b').rect(13, 12, 2, 2, 'x').set(14, 13, 'u')); if (low) lay(px, q => q.rect(13, 4, 1, 20, 'e').rect(14, 4, 1, 20, 'b').set(13, 3, 'x'));
    const y = top + (low ? 14 : 17); if (!low) { px.rect(12, y, 3, 9, '5').rect(13, y + 1, 1, 7, o.night ? 'x' : 'k').rect(12, y, 1, 9, '4').rect(15, y, 1, 9, '1').rect(12, y - 1, 4, 1, '1'); if (o.night) px.set(13, y + 1, 'v').set(13, y + 7, 'v'); }          // a slit to look through, lit at night
    if (gate) { const t = low ? y + 5 : y + 17; px.rect(13, t, 2, 6, 'b').rect(13, t, 1, 6, 'd').rect(12, t + 2, 4, 1, 'I').rect(12, t - 1, 4, 1, '4'); if (o.night) shine(px, 13.5, t - 3, 11); }
    if (hash(seed, 5, 5) < 0.4 && !gate) ivy(px, o, 7, base, 18 + Math.floor(hash(seed, 6, 5) * 12), seed); for (let x = 1; x < 27; x++) { const s = (x - cx) / 11.8; if (Math.abs(s) < 1 && o.season !== 3 && hash(x, seed, 7) < 0.5) { const f = Math.round(base - 4 + 2.6 * Math.sqrt(1 - s * s)); px.set(x, f, 'g'); if (hash(x, seed, 8) < 0.4) px.set(x, f - 1, 'h'); } }
    sod(px, o, seed * 8, 28, H - 1, 0.6, 6);
  }
  const FLAG = 'aVtvxX';
  const TORCH = [['..x..', '.xXu.', '.xXv.', 'uXXv.', '.uvu.'], ['...x.', '.uXx.', 'uxXv.', '.vXXu', '.uvu.'], ['.x...', '.xXu.', '.vXxu', 'uXXv.', '.uvu.'], ['..u..', '.xXx.', 'uxXv.', 'uvXv.', '.uvu.']];

  /* ---- the gate between two of them: an arch as high as a cart with hay, both doors open, the grating drawn up, and a sun over it ---- */
  const SUN = ['...x...', '.x.x.x.', '..xXv..', 'xxXwvvu', '..vvu..', '.v.u.u.', '...u...'];
  function stoneGate(px, o) {
    const W = (o.w || 2) * 16, X = (o.b ? o.b.x : 0) * 16, cold = o.season === 3, H = 62, base = H - 2, mid = (W - 1) / 2, r = W / 2 - 5, spring = base - 32 + Math.round(r), left = after(o) ? 3 : 0; size(px, W, H); let x, y;
    const far = (x, y, k) => Math.hypot(x - mid, Math.min(0, y - spring)) - (r + k);                         // how far outside of the opening
    lay(px, q => {
      for (x = 0; x < W; x++) q.set(x, 9, cold ? 'w' : '2').set(x, 10, '4').rect(x, 11, 1, 3, cold ? '2' : '5').set(x, 14, cold ? 'w' : '1'); for (x = 0; x < W / 16; x++) tooth(q, x * 16 + 3, 6, (X >> 4) + x, cold);
      masonry(q, 0, 17, W, base - 17, X, { seed: 6 }); for (x = 0; x < W; x++) q.set(x, 15, 'w').set(x, 16, '2'); q.shade(0, 17, W, 2);
      for (y = 17; y < base; y++) for (x = 0; x < W; x++) { const d = far(x, y, 0), a = Math.atan2(Math.min(0, y - spring), x - mid), k = y > spring ? Math.floor((y - spring) / 5) : Math.floor((a + Math.PI) / Math.PI * 11), edge = y > spring ? (y - spring) % 5 === 4 : B.mod((a + Math.PI) / Math.PI * 11, 1) > 0.78;
        if (d > 3.4 && d <= 4.6 && y <= spring) q.shadeAt(x, y); if (d <= 3.4 && d > -0.4) q.set(x, y, edge ? '4' : d > 2.4 ? 'w' : k % 2 ? '1' : '2'); else if (d <= -0.4) q.set(x, y, '.'); }
      q.rect(mid - 2, 25, 6, 5, '1').rect(mid - 2, 25, 6, 1, 'w').rect(mid + 3, 26, 1, 4, '3').rect(mid - 1, 30, 4, 1, '4');       // the stone that holds it all
    });
    /* inside: its thickness on the right, in the light, and the grating */
    for (y = 20; y < base; y++) for (x = 0; x < W; x++) { const d = far(x, y, 0); if (d > -0.4) continue; const up = far(x, y - 4, 0) > -0.4 && y - 4 <= spring, rim = far(x + 2, y, 0) > -0.4 && x > mid, lee = far(x - 1.6, y, 0) > -0.4 && x < mid; if (up) px.set(x, y, 'k'); else if (rim) px.set(x, y, (y - spring) % 5 === 4 ? '4' : '2'); else if (lee) px.set(x, y, '5'); }
    for (x = Math.ceil(mid - r) + 3; x < mid + r - 1; x += 4) { let y0 = 20; while (px.get(x, y0) !== 'k' && y0 < 50) y0++; for (y = y0; px.get(x, y) === 'k'; y++) px.set(x, y, '4'); px.set(x, y, '3').set(x, y + 1, '2'); }
    /* both doors, folded back behind the arch */
    [[mid - r + 1, 0], [mid + r - 5, 1]].forEach(([a, k]) => { a = Math.round(a) + (k ? -1 : 1); for (y = spring - 3; y < base - 1; y++) for (x = 0; x < 4; x++) if (px.get(a + x, y) === '.') px.set(a + x, y, (y - spring) % 9 === 1 ? '4' : (y - spring) % 9 === 2 ? 'I' : (k ? 'cbcb' : 'babb')[x]); });
    px.stamp(Math.round(mid) - 4, 18, SUN.map(l => l)); if (o.night) shine(px, mid - 0.5, 21, 6);
    for (y = 0; y < H; y++) for (x = 0; x < left; x++) px.set(x, y, '.'); if (left) px.shade(3, 9, 4, spring - 14);
    sod(px, o, X, 7, H - 1, 0.5, 3);
  }
  /* A gate that leads to the side: the way through is seen from above, so only its ground is drawn, worn by feet and wheels. The towers above and below it do the rest. */
  function sideGate(px, o) {
    const h = o.h || 3, H = h * 16, wood = /_w/.test(o.raw ? o.what : o.b ? o.b.k : ''), cold = o.season === 3; size(px, 24, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < 24; x++) {
      const e = Math.min(x, 23 - x) + noise(y / 4, x < 12 ? 1 : 2, 5) * 4 - 1.4; if (e < 0) continue; const rut = Math.abs(y - H * 0.4) < 1.5 || Math.abs(y - H * 0.7) < 1.5, r = Math.floor(y / 5), v = y % 5, u = B.mod(x + (r & 1 ? 4 : 0) + Math.floor(hash(r, 1, 5) * 3), 8), id = Math.floor((x + (r & 1 ? 4 : 0) + Math.floor(hash(r, 1, 5) * 3)) / 8), d = hash(id, r, 6);
      let c; if (wood) { const p = Math.floor(x / 4), q = x % 4; c = q === 3 ? 'a' : q === 0 ? 'd' : hash(p * 3 + q, y >> 2, 7) < 0.2 ? 'b' : 'c'; if (rut && q < 3) c = 'b'; } else c = d < 0.14 ? (hash(x, y, 4) < 0.3 ? 'P' : 'R') : v === 4 || u === 7 ? (d > 0.6 ? 'T' : '4') : v === 0 || u === 0 ? '1' : d < 0.4 ? '3' : '2'; if (!wood && rut) c = B.SHADE[c] || c;
      if (e < 1.2 && hash(x, y, 9) < 0.5) c = cold ? 'w' : 'T'; if (cold && noise(x / 5, y / 4, 8) > 0.42) c = noise(x / 5, y / 4, 8) > 0.5 ? 'w' : 'O'; px.set(x, y, c);
    }
  }

  /* ================================================================ a wall of wood: whole trunks, sharpened, three to a tile, held by a rail and a rope that weaves between them */
  const FOREST = { 0: 'jihg', 1: 'jihg', 2: 'xvut', 3: 'w1O2' };
  /* One trunk from its point at top down to foot, w wide: pale where the ax went, bark below, light from the left. new: put in last week, instead of one that had rotted. */
  function stake(q, x, top, foot, w, seed, cold, fresh) {
    const mid = (w - 1) / 2, r = hash(seed, 1, 5), bark = fresh ? 'Eeedc' : r < 0.3 ? 'dccba' : r > 0.8 ? 'eddcb' : 'edccb', tip = Math.max(4, Math.round(w * 0.9));
    for (let y = top; y <= foot; y++) { const d = y - top, half = d < tip ? 0.45 + d * (mid / (tip - 0.8)) : mid + 0.01; for (let i = 0; i < w; i++) { if (Math.abs(i - mid) > half) continue; const t = Math.floor(i / w * 5), n = hash(i + seed * 9, y >> 2, 6); q.set(x + i, y, d < tip ? (i < mid - 0.4 ? 'E' : i < mid + w * 0.2 ? 'e' : 'd') : d === tip || (d === tip + 1 && i % 3 === 1) ? 'b' : n < 0.14 ? bark[Math.min(4, t + 1)] : n > 0.93 && t ? bark[t - 1] : bark[t]); } }
    if (hash(seed, 7, 5) < 0.2 && w > 4) { const k = top + tip + 6 + Math.floor(hash(seed, 8, 5) * 12); q.set(x + 1, k, 'b').set(x + 2, k - 1, 'b').set(x + 2, k, 'a').set(x + 3, k, 'b').set(x + 2, k + 1, 'c'); }      // a knot
    if (cold) { q.set(x + Math.floor(mid), top, 'w').set(x + Math.floor(mid), top + 1, 'w').set(x + Math.floor(mid) - 1, top + 1, 'w').rect(x + 1, top + 2, Math.max(1, Math.floor(mid)), 1, 'w').set(x + 1 + Math.floor(mid), top + 2, 'O').set(x, top + 4, 'O'); } return q;
  }
  const lash = (px, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px.set(x + i, y + j, i === w - 1 ? 'c' : (i + j * 2) % 3 === 0 ? 'd' : j === 0 ? 'E' : (i + j) % 2 ? 'E' : 'e'); return px; };        // cord, wound around several times
  const AT = [0, 5, 11], WIDE = [5, 6, 5], tipOf = n => 4 + Math.round(hash(n, 3, 5) * 4.4) - (n % 3 === 1 ? 1 : 0), DISK = ['srqp', 'onml', 'HFDf', 'xvut'];
  /* What hangs on one tile in ten: a painted shield, a horn, nothing on all the others. */
  function shield(px, x, y, t) { lay(px, q => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j); if (d < 5.4) q.set(x + i, y + j, d > 4.2 ? (i + j < 0 ? '2' : '4') : d < 1.6 ? (i + j < 0 ? '1' : '3') : i * j > 0 ? (i < 0 ? t[0] : t[1]) : i < 0 ? 'U' : 'Y'); } }, 0, 0, px.w, px.h); return px; }
  function woodWall(px, o) {
    const w = o.w || 4, W = w * 16, x0 = o.b ? o.b.x : 0, X = x0 * 16, cold = o.season === 3; size(px, W, 40); let i, x; if (o.raw) return woodRow(px, o, w, x0);
    for (i = 0; i < w * 3; i++) { const n = x0 * 3 + i; stake(px, (i / 3 | 0) * 16 + AT[i % 3], tipOf(n), 38, WIDE[i % 3], n, cold, hash(n, 9, 5) < 0.06); }
    for (i = 0; i < w * 3; i++) { const a = (i / 3 | 0) * 16 + AT[i % 3] + WIDE[i % 3] - 1, t = tipOf(x0 * 3 + i) + 5; for (let y = Math.max(t, tipOf(x0 * 3 + i + 1) + 4); y < 38; y++) if (px.get(a, y) !== 'a') px.set(a, y, y % 7 === 3 ? 'k' : 'a'); }
    /* the rail, tied to one trunk of every three */
    for (x = 0; x < W; x++) { const u = X + x, k = hash(u >> 2, 2, 7); px.set(x, 14, cold ? 'w' : k < 0.25 ? 'd' : 'e').set(x, 15, k > 0.8 ? 'd' : 'c').set(x, 16, 'b').shadeAt(x, 17); }
    for (i = 0; i < w; i++) { const k = Math.floor(hash(x0 + i, 4, 7) * 3); lash(px, i * 16 + AT[k] + 1, 12, 3, 7); }
    /* the rope: in front of one trunk, behind the next */
    for (x = 0; x < W; x++) { const u = X + x, c = B.mod(u, 16), t = c < 5 ? 0 : c < 11 ? 1 : 2, n = Math.floor(u / 16) * 3 + t; if (n & 1) { if (c === AT[t] + WIDE[t] - 1 || c === AT[t]) px.set(x, 28, 'd').set(x, 29, 'c'); continue; } const v = (u + 400) % 4; px.set(x, 27, v === 0 ? 'd' : 'E').set(x, 28, v === 1 ? 'c' : 'e').set(x, 29, v === 2 ? 'b' : 'd').shadeAt(x, 30); if (cold && v < 2) px.set(x, 27, 'w'); }
    px.contour(); for (i = -1; i <= w; i++) { const r = hash(x0 + i, 11, 7), a = i * 16 + 8; if (r < 0.06) shield(px, a, 21, DISK[Math.floor(hash(x0 + i, 12, 7) * 4)]); else if (r > 0.93) ivy(px, o, a, 38, 20 + Math.floor(hash(x0 + i, 13, 7) * 9), x0 + i); }
    for (x = 0; x < W; x++) { const r = noise((X + x) / 4, 2, 11); px.set(x, 38, cold ? (r < 0.6 ? 'w' : 'O') : r < 0.4 ? '@' : 'T'); if (r > 0.62) px.set(x, 37, cold ? 'w' : 'T'); if (r > 0.8 && !cold) px.set(x, 36, 'R'); } sod(px, o, X, W, 39, 0.6, 8);
  }
  /* Half finished: every third trunk first, so that all can see where it is going, then the ones between them, at last what ties them together. */
  const there = (o, i, n) => i % 3 === 0 ? i / n < o.done * 2.4 : (i + 1) / n < (o.done - 0.35) / 0.6;
  function woodRow(px, o, w, x0) {
    const W = w * 16, cold = o.season === 3; let i, x; trench(px, o, 0, W, 38); if (o.done < 0.3) pegs(px, 1, W - 3, 38);
    lay(px, q => { for (i = 0; i < w * 3; i++) if (there(o, i, w * 3)) stake(q, (i / 3 | 0) * 16 + AT[i % 3], tipOf(x0 * 3 + i), 38, WIDE[i % 3], x0 * 3 + i, cold); }); if (o.done > 0.5) lay(px, q => { for (x = 0; x < W * Math.min(1, o.done * 1.3 - 0.3); x++) q.set(x, 14, 'e').set(x, 15, 'c').set(x, 16, 'b'); });
    if (o.done < 0.85) pile(px, Object.assign({}, o, { wood: 1 }), w > 1 ? W - 17 : 0, 39); return px;
  }
  /* The same running away from us: one trunk behind the other, and the two rails that hold them. */
  function woodSide(px, o) {
    const h = o.h || 3, y0 = o.b ? o.b.y : 0, L = h * 16, cold = o.season === 3; size(px, 20, L + 28); let i, y;
    if (o.raw) for (i = 0; i < L; i++) for (let x = 4; x < 16; x++) if (noise(x / 4, (y0 * 16 + i) / 4, 13) > 0.3) px.set(x, i + 26, noise(x / 4, (y0 * 16 + i) / 4, 13) > 0.66 ? 'R' : 'T');
    if (!o.raw || o.done > 0.8) for (y = 6; y < L + 6; y++) { const k = hash((y0 * 16 + y) >> 2, 5, 7); px.set(2, y, cold ? 'w' : k < 0.3 ? 'd' : 'e').set(3, y, 'c'); }
    for (i = 0; i < h * 2; i++) {
      if (o.raw && !(i % 3 === 0 ? i / h / 2 < o.done * 2.4 : (i + 1) / h / 2 < (o.done - 0.3) / 0.6)) continue;
      const n = y0 * 2 + i + 700, at = i * 8, lean = (n & 1) ? 1 : 0, top = at + Math.round(hash(n, 3, 5) * 2), foot = at + 33, r = hash(n, 1, 5), bark = hash(n, 9, 5) < 0.07 ? 'Eeeddcccbb' : r < 0.35 ? 'ddcccbbbba' : 'edddcccbba';
      lay(px, q => { for (y = 0; y <= foot - top; y++) for (let x = 0; x < 10; x++) { const half = y < 5 ? [1.6, 2.6, 3.5, 4.3, 4.8][y] : 5; if (Math.abs(x - 4.5) > half) continue; q.set(4 + lean + x, y, cold && y < 3 ? (x < 6 ? 'w' : 'O') : y < 5 ? (x < 3 ? 'E' : x < 5 ? 'e' : x < 8 ? 'd' : 'c') : y === 5 ? 'b' : hash(n * 11 + x, y >> 2, 6) < 0.15 ? 'b' : bark[x]); } }, 0, top, 20, Math.min(foot - top + 2, L + 28 - top));
    }
    if (o.raw && o.done < 0.8) return pile(px, Object.assign({}, o, { wood: 1 }), 1, L + 27);
    for (y = 7; y < L + 7; y++) { const k = hash((y0 * 16 + y) >> 2, 6, 7); px.set(16, y, cold ? 'w' : k < 0.3 ? 'c' : 'd').set(17, y, 'b').set(18, y, 'a'); if (px.get(2, y) !== '.') px.set(1, y, 'a'); }
    for (i = 0; i < h; i++) { y = i * 16 + 6 + Math.floor(hash(y0 + i, 7, 7) * 6); lash(px, 1, y, 4, 4); lash(px, 15, y + 1, 4, 4); }
    y = L + 17; lash(px, 4, y, 11, 3); for (i = 3; i < 16; i++) px.set(i, L + 26, cold ? 'w' : i % 3 ? 'T' : '@'); sod(px, o, 3, 16, L + 27, 0.8, 9);
  }
  /* ---- where two stretches meet: the thickest trunk of all. how 1: one of the two beside a gate, carved into two animals, one standing on the other, with a basket of fire on top; 2: a low one beside a gate that leads to the side ---- */
  const OWL = ['.cb......cb.', '.edc....dcb.', '.EeddccddcB.'.replace('B', 'b'), 'eEEedccdEedb', 'eEkEedcEkEcb', 'eEEEeuvEEedb', '.eeedvudddcb', '.edEdEdcdccb', 'edEdEdedcdcb', 'eeEdEdEdcdca', '.edEdedcdcb.'], BEAR = ['.dd......cc.', 'ecbd....cabb', 'edddccccccbb', 'ewkddddcwkbb', 'ekkddddckkbb', 'eddEEEEEccbb', 'edEEkkkEEcbb', 'edEEEkEEEcbb', '.dEEVVVEecb.', 'edUcEEEcUcbb', 'eddccccccbbb'];
  function woodPost(px, o, how) {
    const cold = o.season === 3, H = how === 1 ? 66 : how === 2 ? 48 : 52, base = H - 2, b = o.b, seed = b ? b.x * 5 + b.y : 3; size(px, 18, H); let j;
    if (!how) {
      lay(px, q => { stake(q, 1, 16 + (seed & 1), base, 5, seed, cold); stake(q, 12, 15 + (seed & 2), base, 5, seed + 1, cold); }); lay(px, q => stake(q, 3, 3, base, 12, seed + 2, cold));
      lay(px, q => { lash(q, 2, 21, 14, 4); lash(q, 2, 35, 14, 4); });
    } else {
      const top = how === 1 ? 12 : 10, two = how === 1; lay(px, q => { stake(q, 0, base - 34 + (seed & 1), base, 5, seed + 5, cold); stake(q, 13, base - 33 - (seed & 1), base, 5, seed + 6, cold); }); lay(px, q => { for (let y = top; y <= base; y++) for (let i = 0; i < 12; i++) q.set(3 + i, y, hash(i, y >> 2, seed) < 0.12 ? 'b' : 'eedddcccccba'[i]); });
      const cutTo = o.raw ? top + Math.round((o.done - 0.35) * 60) : 99, some = (y, l) => l.filter((_, i) => y + i < cutTo); lay(px, q => q.stamp(3, top + 1, some(top + 1, OWL))); if (two) lay(px, q => q.stamp(3, top + 16, some(top + 16, BEAR))); const c = ['r', 'q', 'x'];
      [top + 13, two ? top + 28 : top + 17].forEach(y => { if (y > cutTo) return; for (let i = 0; i < 12; i++) { px.set(3 + i, y, i > 8 ? c[1] : c[0]).set(3 + i, y + 1, i % 3 === 1 ? 'U' : i > 8 ? c[1] : c[0]).set(3 + i, y + 2, i > 8 ? 'p' : c[1]); } });          // painted rings
      if (cutTo > top + 40) lay(px, q => { q.rect(4, top - 4, 10, 1, '4').rect(3, top - 6, 12, 2, '5').rect(3, top - 6, 12, 1, '3'); for (j = 4; j < 14; j += 3) q.rect(j, top - 6, 1, 4, '2'); q.rect(6, top - 2, 6, 2, '5').rect(6, top - 2, 6, 1, '4'); }); if (!o.night && !o.raw) px.rect(5, top - 7, 8, 1, 'a').set(6, top - 7, 'b').set(10, top - 7, 'b'); if (cold && !o.raw) px.rect(4, top - 7, 9, 1, 'w'); if (o.night) shine(px, 8.5, top - 4, 16);
    }
    for (j = 1; j < 17; j++) px.set(j, base, cold ? 'w' : j % 3 ? 'T' : '@').set(j, base - 1, hash(j, seed, 4) < 0.4 ? (cold ? 'w' : 'T') : px.get(j, base - 1)); sod(px, o, seed * 8, 18, H - 1, 0.7, 4);
  }
  /* ---- the gate between two of them: a beam from post to post under a little roof, both doors open, a lantern, and a wreath that somebody changes with the season ---- */
  const WREATH = [['.hiCi.', 'iBh.hi', 'h....x', 'ix..hi', '.hiwh.'], ['.hiih.', 'ihh.hi', 'ig..gi', 'hi.xih', '.hrih.'], ['.vuxe.', 'exh.uv', 'u....e', 'vE.xux', '.uevt.'], ['.ghhg.', 'hrg.hr', 'g....g', 'hg.rgh', '.ghrg.']];
  function woodGate(px, o) {
    const w = (o.w || 2) * 16, W = w + 8, H = 66, base = H - 2, cold = o.season === 3; size(px, W, H); let x, y;
    [[5, 0], [W - 11, 1]].forEach(([a, k]) => lay(px, q => { for (y = 33; y < base; y++) for (x = 0; x < 6; x++) q.set(a + x, y, (k ? 'cbcbcb' : 'dbcbcb')[x]); for (const v of [38, 55]) q.rect(a, v, 6, 2, 'c').rect(a, v, 6, 1, 'd').rect(k ? a + 3 : a, v, 3, 2, '4').rect(k ? a + 3 : a, v, 3, 1, '3'); for (x = 0; x < 6; x++) q.set(a + (k ? 5 - x : x), 53 - x * 2, 'd').set(a + (k ? 5 - x : x), 52 - x * 2, 'd').set(a + (k ? 5 - x : x), 54 - x * 2, 'b'); }));
    lay(px, q => { for (y = 0; y < 8; y++) { q.set(4 + y, 40 - y, 'd').set(4 + y, 41 - y, 'c').set(4 + y, 42 - y, 'a').set(W - 5 - y, 40 - y, 'c').set(W - 5 - y, 41 - y, 'b').set(W - 5 - y, 42 - y, 'a'); } });
    lay(px, q => { for (x = 0; x < W; x++) q.set(x, 27, hash(x >> 2, 3, 7) < 0.25 ? 'd' : 'e').rect(x, 28, 1, 2, hash(x >> 2, 4, 7) < 0.2 ? 'b' : 'c').set(x, 30, 'c').set(x, 31, 'b').set(x, 32, 'a'); lash(q, 1, 26, 4, 7); lash(q, W - 5, 26, 4, 7); for (x = 8; x < W - 6; x += 7) q.rect(x, 21, 2, 6, 'c').rect(x, 21, 1, 6, 'd'); });
    /* its roof */
    const L = y => 5 - Math.round((y - 7) * 0.22), R = y => W - 1 - L(y), roof = (x, y) => x >= L(y) && x <= R(y) && y >= 7 && y <= 21;
    lay(px, q => { q.tiles(0, 7, W, 21, roof, 'shingle', 61); for (y = 7; y <= 21; y++) q.set(L(y), y, 'e').set(R(y), y, 'a'); if (cold) q.snowed(0, 7, W, 21, roof, 12); q.rect(5, 5, W - 10, 2, 'c').rect(5, 5, W - 10, 1, cold ? 'w' : 'e'); for (x = 2; x < W - 2; x++) q.set(x, 22, cold && x % 5 < 3 ? 'O' : 'b'); });
    px.shade(4, 27, W - 8, 2); [[4, 0], [W - 5, 1]].forEach(([a, k]) => lay(px, q => { for (y = 0; y < 6; y++) q.set(a + (k ? -3 + y : 3 - y) + (k ? 1 : -1), 6 - y, k ? 'c' : 'e').set(a + (k ? 2 - y : y - 2), 6 - y, k ? 'b' : 'd'); }));
    px.stamp((W >> 1) - 3, 25, WREATH[o.season]); if (o.night) shine(px, W / 2, 36, 12); sod(px, o, 2, 8, H - 1, 0.6, 3);
  }

  /* ================================================================ things in the middle of a town */
  /* Flat stones in rings around the fire, a star of light and dark ones in the middle. The pattern is measured from the middle of the square; a stone is drawn whole by the piece its lower end lies in, so that the pieces join and the
     square has an edge of stones and not of tiles. Every fourth ring is of sandstone, and one stone in thirty has the paw of a dog in it that came by when the clay was wet. */
  const PAVE = { g: 'w1234', s: 'EQPRT', d: '234 5'.replace(' ', '5') };
  function paving(px, o) {
    const w = (o.w || 2) * 16, h = (o.h || 2) * 16, at = (o.b && o.b.o) || [0, 0], done = o.raw ? o.done : 1, cold = o.season === 3, M = 8, W = w + 2 * M, H = h + M, X0 = at[0] * 16 - 8 - M, Y0 = at[1] * 16 - 8 - M; size(px, W, H);
    const all = (G.S && G.S.builds || []).filter(q => q.o && /^pave_/.test(q.k === 'site' ? q.what : q.k) && (!o.b || q.town === o.b.town)), R = all.length ? Math.min(...[0, 1].map(k => (Math.max(...all.map(q => q.o[k] + (k ? q.h : q.w))) - 0.5) * 16 * (k ? 1.18 : 1))) + 5 : 999;      // beyond this the stones lie farther apart, until there is only meadow
    const ids = new Int32Array((W + 2) * (H + 2)).fill(-1), info = new Map(), put = (n, make) => { let q = info.get(n); if (!q) { q = make(); const x = q.x - X0 - M, y = q.y - Y0 - M; q.mine = x >= 0 && x < w && y >= 0 && y < h; info.set(n, q); } return q; };
    for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
      const u = x + X0 + 0.5, v = (y + Y0 + 0.5) * 1.18, d = Math.hypot(u, v), a = Math.atan2(v, u) / TAU + 0.5; let n, q, out = false;
      if (d < 21) { const k = a * 16 % 16, i = Math.floor(k), ray = i % 2 ? 1 - (k - i) : k - i, reach = i % 4 === 0 || i % 4 === 3 ? 21 : 15, edge = 6 + (reach - 6) * ray; if (d < 6) n = 1; else n = d < edge ? 10 + i : 40 + Math.floor(a * 8); q = put(n, () => { const m = n === 1 ? 0 : 12, b = n === 1 ? 0 : ((n < 40 ? (i + 0.5) / 16 : (Math.floor(a * 8) + 0.5) / 8) - 0.5) * TAU; return { x: Math.cos(b) * m, y: Math.sin(b) * m / 1.18 + 7, k: n === 1 ? 's' : n < 40 ? (i % 2 ? 's' : 'd') : 'g', r: 0.5, star: 1 }; }); out = x < M || x >= M + w || y < M; }
      else { const e = (d - 21) / 8, ring = Math.floor(e), c = (ring + 0.5) * 8 + 21, many = Math.round(c * TAU / 11), t = a * many + (ring & 1) * 0.5 + hash(ring, 5, 3), i = Math.floor(t) % many; n = 100 + ring * 200 + i; q = put(n, () => { const b = ((i + 0.5 - (ring & 1) * 0.5 - hash(ring, 5, 3)) / many - 0.5) * TAU; return { x: Math.cos(b) * c, y: Math.sin(b) * c / 1.18 + 5, k: ring % 4 === 2 ? 's' : 'g', r: hash(i, ring, 7), off: c > R && hash(i, ring, 15) < 0.3 + (c - R) / 30, in: hash(i, ring, 9), cx: Math.cos(b) * c, cy: Math.sin(b) * c / 1.18 }; }); }
      ids[(y + 1) * (W + 2) + x + 1] = (q.star ? !out : q.mine && !q.off) ? n : -n - 2;
    }
    const id = (x, y) => ids[(y + 1) * (W + 2) + x + 1];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = id(x, y); if (n < 0) continue; const q = info.get(n), same = (a, b) => { const m = id(x + a, y + b); return m === n || m === -n - 2; }, gone = q.r > done * 1.05, u = x + X0, v = y + Y0, r = hash(u, v, 5);
      const joint = !same(0, 1) || !same(1, 0), lit = !joint && (!same(0, -1) || !same(-1, 0)), low = !joint && ((y + 2 <= H && !same(0, 2)) || (x + 2 <= W && !same(2, 0))), t = PAVE[q.k]; let c;
      if (gone) c = r < 0.2 ? 'R' : noise(u / 5, v / 4, 3) > 0.6 ? 'P' : 'T'; else if (joint) c = q.star ? (q.k === 's' ? 'T' : '5') : cold ? 'O' : noise(u / 9, v / 7, 4) > 0.62 ? (r < 0.4 ? 'M' : 'N') : r < 0.2 ? '@' : 'T';
      else { const b = q.star ? 2 : q.r < 0.2 ? 3 : q.r > 0.84 ? 1 : 2; c = t[clamp(lit ? b - 1 : low ? b + 1 : b, 0, 4)]; if (q.in > 0.97 && !q.star) { const a = Math.round(u - q.cx), e = Math.round(v - q.cy); if ((a === 0 && (e === 0 || e === 1)) || (a === 1 && e === 1) || (a === -1 && e === 1) || (Math.abs(a) === 1 && e === -1) || (Math.abs(a) === 2 && e === 0)) c = t[Math.min(4, b + 2)]; } else if (q.in < 0.03 && Math.round(u - q.cx + (v - q.cy) * 0.6) === 0) c = t[Math.min(4, b + 2)]; }
      if (cold && !q.star && noise(u / 7, v / 5, 6) > 0.6) c = noise(u / 7, v / 5, 6) < 0.64 ? 'O' : noise(u / 4, v / 3, 8) > 0.7 ? '1' : 'w'; px.set(x, y, c);
    }
    if (o.season === 2 || o.season === 0) for (let k = 0; k < w * h / 220; k++) { const x = M + Math.floor(hash(k, at[0], 91) * w), y = M + Math.floor(hash(k, at[1], 92) * (h - 2)), c = o.season === 2 ? 'uvrt'[k & 3] : 'BwBC'[k & 3]; if (hash(k, at[0] + at[1], 93) < 0.45 && px.get(x, y) !== '.') { px.set(x, y, c); if (o.season === 2) px.set(x + 1, y, 'uvrt'[(k + 1) & 3]); } }
    if (o.raw && done < 0.9) { if (w > 16) pile(px, { wood: 0 }, W - 26, H - 1); else px.stamp(12, H - 9, ['1111111', '1222223', '1222234', '4444445', '1111111', '1222223', '1222234', '4444445']); }
  }

  /* ================================================================ water in the middle of a town */
  /* A round pool: the front of its wall, high rows of it, a rim of laid stones, and what is in it. cx, cy: the middle of the rim. o: rings: [[x, y, how far apart they are], ...] where something falls in; dry; ice. f of 8. */
  function pool(px, cx, cy, rx, ry, high, f, o) {
    const cold = o.ice, ix = rx - 3.2, iy = ry - 2.2, t = f / 8; drum(px, cx, cy, cy + high, rx, ry, { ch: 4, seed: 31, bw: 9 }); const foot = Math.ceil(cy + high + ry);
    for (let y = Math.floor(cy - ry); y <= foot; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / (rx + 0.2), v = (y - cy) / (ry + 0.2), d = u * u + v * v, a = (x - cx) / (ix + 0.2), b = (y - cy) / (iy + 0.2), e = a * a + b * b; if (d > 1) continue;
      if (e > 1) { const k = B.mod((Math.atan2(v, u) / TAU + 0.5) * Math.round(rx * 0.9), 1); px.set(x, y, k < 0.1 ? '4' : cold ? (d > 0.9 && v > 0 ? 'O' : 'w') : d > 0.93 && v > 0 ? '2' : u + v * 1.4 > 0.9 ? '2' : k < 0.5 || u + v < 0 ? 'w' : '1'); continue; }
      const w = b - 0.42, in2 = a * a + (w / 1.02) * (w / 1.02); if (b < 0 && a * a + (b + 0.5) * (b + 0.5) > 1.05 && Math.hypot(a, (y - 3 - cy) / iy) > 1) { px.set(x, y, a > 0.3 ? '4' : '5'); continue; }          // the wall inside, at the back
      if (o.dry) { px.set(x, y, in2 > 0.8 ? '4' : hash(x >> 2, y >> 1, 5) < 0.25 ? '4' : '3'); continue; }
      let c = Math.hypot(a, (y - 5 - cy) / iy) > 1 && b < 0 ? 'l' : Math.hypot(a, (y - 6 - cy) / iy) > 1 && b < 0 ? 'm' : e > 0.86 ? 'm' : 'n'; if (cold) c = c === 'l' ? 'o' : noise(x / 5, y / 2.4, 5) > 0.5 ? 'w' : (x + y * 2) % 19 === 0 ? 'o' : 'O';
      else { for (const q of o.rings || []) { const r = Math.hypot(x - q[0], (y - q[1]) * (ix / iy)), k = B.mod(r / q[2] - t * (q[3] || 1), 1); if (r > q[4]) continue; if (k > 0.72) c = c === 'l' ? 'm' : r < q[4] * 0.45 ? 'O' : 'o'; else if (k > 0.5 && c === 'n' && r > 5) c = 'm'; } if (o.night && noise(x / 3, y / 1.4 + t * 2, 9) > 0.78) c = 'x'; } px.set(x, y, c);
    }
    return px;
  }
  /* A stone bowl from the side, its rim rx wide, ry deep, the water in it, and its belly running down to a stem. */
  function bowlOf(px, cx, cy, rx, ry, deep, f, o) {
    for (let j = 0; j <= deep; j++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) { const s = (x - cx) / rx, w = Math.sqrt(1 - Math.pow(j / (deep + 1.5), 1.7)); if (Math.abs(s) > w) continue; const y = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - s * s / (w * w))) + j); px.set(x, y, st(turnLight(s / w) + (j < 1 ? -1 : j > deep - 2 ? 1 : 0))); }
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / (rx + 0.2), v = (y - cy) / (ry + 0.2), d = u * u + v * v; if (d > 1) continue; const e = Math.pow((x - cx) / (rx - 1.6), 2) + Math.pow((y - cy) / Math.max(0.8, ry - 1), 2); px.set(x, y, e > 1 ? (o.ice ? 'w' : u > 0.6 ? '1' : 'w') : o.dry ? '4' : o.ice ? (hash(x, y, 3) < 0.4 ? 'O' : 'w') : B.mod(x - f, 5) < 2 ? 'O' : v < -0.2 ? 'n' : 'o'); }
    return px;
  }
  /* Water that runs down from (x, y) to y1: f of 8, one pixel wide or two. */
  const run = (px, x, y, y1, f, w, seed) => { for (let j = y; j <= y1; j++) for (let i = 0; i < w; i++) { const t = B.mod(j - f - (seed || 0) * 3 - i * 3, 8); px.set(x + i, j, t < 2 ? 'w' : t < 4 ? 'O' : t < 7 ? 'o' : 'n'); } };
  const FISH = ['..tW..', '.tJtW.', 'HJetVk', 'tJetWV', 'tJtWWV', 'HtJWVV', '.tWWV.', '.HtV..', 'tJ.WV.', 'J...W.'];
  /* The fountain at a moment f of 8. Water leaps from the mouth of a copper fish, runs from bowl to bowl and makes rings in the pool. In winter it stands still, and is just as beautiful. */
  function fountain(px, o, f, leap) {
    const s = o.state || 0, whole = s >= 8 && !o.raw, cold = o.season === 3, at = o.raw ? (s & 7) + clamp(o.done, 0, 1) : whole ? 3 : s + 1, cx = 21.5, dry = !whole, q = { dry, ice: cold && whole, night: o.night, rings: [[cx, 47, 7, 1, 17]] }; size(px, 44, 68); f = f || 0; let i;
    const storey = (from, draw) => { const part = clamp(at - from, 0, 1); if (part <= 0) return; const p = new G.Px(44, 68); draw(p); p.contour(); if (part < 1) rise(p, Object.assign({}, o, { done: part }), { free: 1, dry: from > 0 }); px.blit(p, 0, 0); };
    storey(0, p => pool(p, cx, 47, 20, 9.6, 8, f, q));
    storey(1, p => { drum(p, cx, 45, 50, 6, 2, { ch: 6, seed: 5, lev: -0.3 }); for (let y = 31; y < 47; y++) for (let x = -4; x <= 4; x++) { const w = y < 33 || y > 44 ? 4.4 : y === 38 || y === 39 ? 4 : 3; if (Math.abs(x + 0.5) > w) continue; p.set(cx + x + 0.5, y, st(turnLight((x + 0.5) / w) + (y === 33 || y === 40 || y === 44 ? 1.4 : (x & 1) && w < 4 ? 0.8 : 0))); } bowlOf(p, cx, 27, 12, 3.8, 6, f, q); });
    storey(2, p => { for (let y = 16; y < 27; y++) for (let x = -2; x <= 2; x++) p.set(cx + x + 0.5, y, st(2 + x * 0.7 + (y % 4 === 3 ? 1 : 0))); bowlOf(p, cx, 16, 6, 2, 3, f, q); });
    if (at >= 3) lay(px, p => p.stamp(19, 6, FISH));
    if (whole && !cold) {
      const land = []; [-0.97, -0.72, -0.42, -0.1, 0.24, 0.55, 0.8, 0.98].forEach((u, k) => { const r = Math.sqrt(1 - u * u), x = Math.round(cx + 12 * u - (u > 0 ? 0.5 : 0)), y0 = Math.round(27 + 3.8 * r), y1 = Math.round(46 + 5.6 * r); if (k !== 3 && k !== 4 || true) run(px, x, y0, y1, f, k % 3 === 1 ? 2 : 1, k); land.push([x, y1]); });
      [-0.9, -0.3, 0.4, 0.95].forEach((u, k) => run(px, Math.round(cx + 6 * u), Math.round(16 + 2 * Math.sqrt(1 - u * u)), 26 + (k & 1), f, 1, k + 3));
      land.forEach(([x, y], k) => { const a = (f + k * 3) % 8; px.set(x - 1, y + 1, 'w').set(x, y + 1, 'O').set(x + 1, y + 1, a < 4 ? 'w' : 'O'); if (a < 3) px.set(x - 2 - (a >> 1), y - a, 'w').set(x + 2 + (a >> 1), y - 1 - a, 'O'); });
      if (leap) { const up = [0, 1, 1, 2, 1, 1, 0, 0][f]; for (i = 0; i < 6 + up; i++) px.set(21, 6 - i + 1, i > 4 + up ? 'O' : (i + f) % 4 < 2 ? 'w' : 'O').set(22, 6 - i + 2, (i + f) % 3 ? 'O' : 'o'); [-1, 1].forEach(d => { for (i = 0; i < 15; i++) { const k = i / 14, x = cx + d * (0.6 + k * 10), y = 1 - up + 1.4 * Math.abs(k * 4 - 1) * (k < 0.25 ? 0.4 : 1) + k * k * 20; if (B.mod(i * 2 - f, 8) < 6) px.set(x, y, B.mod(i * 2 - f, 8) < 2 ? 'w' : 'O').set(x, y + 1, 'o'); } }); if (f % 4 < 2) px.set(16 + f, 2 + (f >> 1), 'w').set(28 - f, 3 - (f >> 2), 'O'); }
    } else if (whole) lay(px, p => { for (i = 0; i < 9; i++) { const u = -0.96 + i * 0.24, r = Math.sqrt(1 - u * u), x = Math.round(cx + 12 * u), y0 = Math.round(28 + 3.8 * r), n = 4 + Math.floor(hash(i, 2, 5) * 9); for (let j = 0; j < n; j++) p.set(x, y0 + j, j < 1 ? 'w' : j > n - 2 ? 'o' : 'O'); if (i % 2) for (let j = 0; j < n - 3; j++) p.set(x + 1, y0 + j, j < 1 ? 'w' : 'O'); } [[-0.8, 5], [-0.2, 4], [0.5, 6], [0.95, 3]].forEach(([u, n]) => { for (let j = 0; j < n; j++) p.set(cx + 6 * u, 18 + j, j > n - 2 ? 'o' : 'O'); }); p.rect(20, 5, 3, 1, 'w').rect(21, 2, 1, 4, 'O').set(20, 4, 'O').set(22, 3, 'O'); });
    if (!o.raw) sod(px, o, 8, 32, 67, 0.6, 5, 7); return px;
  }

  /* ================================================================ what grows, and where one sits between it */
  /* The heads of flowers: letters stand for the tones of a color, light to dark: a b c, and the heart d. */
  const HEAD = { daisy: ['.a.', 'adb', '.b.'], tulip: ['a.b', 'aab', 'abb', '.b.'], spike: ['.a.', '.b.', 'ab.', '.bc', 'ab.', '.bc'], rose: ['.aa.', 'abcb', 'acbc', '.cc.'], sun: ['.a.a.', 'abbba', '.bdd.', 'abddb', '.a.b.'], iris: ['a.a', 'abb', '.d.'], ball: ['.aa.', 'aabb', 'abbc', '.bc.'], corn: ['a.b', '.ab', 'b.a'] };
  const TINT = { red: 'srqx', pink: 'BCqx', white: 'ww1x', gold: 'Xxvt', orange: 'xvut', violet: 'BAzx', blue: 'onmx', deep: 'Azyx', cream: 'XUEv', rust: 'vutX' };
  const BLOOM = [                                                              // six beds, three seasons: [what stands behind, what stands in front], each as shape and color
    [['tulip red', 'tulip gold'], ['rose red', 'rose pink'], ['ball orange', 'daisy rust']], [['iris gold', 'daisy white'], ['sun gold', 'daisy white'], ['ball gold', 'daisy orange']], [['spike blue', 'daisy pink'], ['spike violet', 'daisy white'], ['daisy violet', 'daisy pink']],
    [['daisy pink', 'daisy white'], ['daisy white', 'corn blue'], ['ball rust', 'pumpkin']], [['tulip white', 'tulip pink'], ['corn blue', 'rose cream'], ['spike rust', 'ball red']], [['iris violet', 'iris gold'], ['rose pink', 'spike blue'], ['daisy gold', 'daisy violet']]];
  const PUMPKIN = ['...hg...', '..vuh...', '.xvvutu.', 'xvuvuttu', 'vvuvuutt', '.vuutut.'], PEBBLE = [['.111.', '11222', '12223', '.334.'], ['.11.', '1123', '1223', '.34.'], ['.1112.', '112223', '122233', '.3344.']];
  /* A clump of them: a fan of blades with the flowers standing out of it, by: how far the wind bends it. low: a cushion close to the ground. */
  function clump(px, x, y, what, spots, by, season) {
    const [shape, tint] = what.split(' '), t = TINT[tint], l = HEAD[shape], w = l[0].length; px.tuft(x, y, by, shape === 'tulip' ? 0.9 : 1, season === 2 ? 'hije' : 'hijg');
    spots.forEach(([dx, h]) => { const bend = Math.round(by * 0.8); for (let j = 0; j < h; j++) px.set(x + dx + Math.round(bend * j / h), y - j, j < 2 ? 'g' : 'h'); if (h > 5) px.set(x + dx + 1, y - 2, 'i').set(x + dx + 2, y - 3, 'i'); l.forEach((r, j) => { for (let i = 0; i < w; i++) if (r[i] !== '.') px.set(x + dx + bend - (w >> 1) + i, y - h - l.length + 2 + j, t['abcd'.indexOf(r[i])]); }); }); return px;
  }
  const CLUMPS = [[9, 17, 0], [19, 16, 0], [28, 17, 0], [5, 21, 1], [13, 22, 1], [23, 22, 1], [31, 21, 1]], FAN = [[[-3, 5], [3, 6], [0, 8]], [[-3, 6], [1, 8], [4, 5]], [[-4, 4], [-1, 7], [3, 6]]], CUSHION = [[[-3, 2], [2, 3], [-1, 5]], [[-2, 4], [3, 3], [0, 2]], [[-3, 3], [0, 5], [3, 2]]], LOOSE = [1, 3, 5];      // LOOSE: those that sway. The still picture leaves them out only because they are drawn in front of it
  function bedFlowers(px, o, list, by) { const n = (o.state || 0) % 6, c = BLOOM[n][Math.min(2, o.season)]; list.forEach(i => { const [x, y, front] = CLUMPS[i], what = c[front]; if (what === 'pumpkin') { if (i % 2 === 0) { lay(px, p => p.stamp(x - 4, y - 5, PUMPKIN)); return; } clump(px, x, y, 'daisy orange', CUSHION[i % 3], by, 2); return; } clump(px, x, y, what, (front ? CUSHION : FAN)[(i + n) % 3], by, o.season); }); return px; }
  function flowerbed(px, o) {
    const cold = o.season === 3, done = o.raw ? o.done : 1, n = (o.state || 0) % 6, cx = 18, cy = 19; size(px, 37, 30); let i;
    for (let y = 11; y < 28; y++) for (let x = 2; x < 35; x++) { const u = (x - cx) / 15.6, v = (y - cy) / 6.8, r = noise(x / 5, y / 2.5, n + 3); if (u * u + v * v > 1) continue; px.set(x, y, cold ? (r > 0.7 ? 'T' : r > 0.62 ? 'O' : 'w') : r > 0.66 ? 'T' : '@'); }
    const rim = []; for (i = 0; i < 21; i++) { const a = i / 21 * TAU; rim.push([cx + Math.cos(a) * 15.6, cy + Math.sin(a) * 7, i]); } const stones = (from, to) => rim.filter(q => q[1] >= from && q[1] < to && hash(q[2], n, 6) < done * 1.6).sort((a, b) => a[1] - b[1]).forEach(q => lay(px, p => { const s = PEBBLE[(q[2] * 5 + n) % 3]; p.stamp(Math.round(q[0] - s[0].length / 2), Math.round(q[1] - 2), cold ? [s[0].replace(/[12]/g, 'w'), s[1].replace(/[12]/g, 'w').replace('3', 'O')].concat(s.slice(2)) : s); }));
    stones(0, cy); if (!cold && done > 0.3) for (let x = 6; x < 31; x++) { const u = (x - cx) / 14, h = Math.round(2 + 2 * noise(x / 3, 1, n)); for (let j = 0; j < h; j++) px.set(x, Math.round(cy + 5.4 * Math.sqrt(Math.max(0, 1 - u * u))) - j - 1, j === h - 1 ? 'h' : 'g'); }
    if (cold) [[10, 19, 0], [18, 16, 1], [26, 19, 2], [14, 23, 3], [23, 23, 4]].forEach(([x, y, k]) => { if ((k + n) % 3 === 0) lay(px, p => p.stamp(x - 3, y - 7, ['...w...', '..wwO..', '..ghg..', '.wwhrg.', 'wOghggg', 'hrghgrf', '.gfgff.'])); else lay(px, p => p.rect(x, y - 5, 1, 6, 'c').set(x - 1, y - 4, 'c').set(x - 2, y - 5, 'd').set(x + 1, y - 5, 'c').set(x + 2, y - 6, 'd').set(x, y - 6, 'w').set(x - 2, y - 6, 'w')); });
    else bedFlowers(px, o, CLUMPS.map((_, i) => i).filter(i => (o.raw || LOOSE.indexOf(i) < 0) && i / CLUMPS.length < (done - 0.3) / 0.6), 0);
    stones(cy, 99); if (o.raw && done < 0.6) lay(px, p => p.rect(27, 6, 1, 14, 'e').rect(28, 6, 1, 14, 'c').rect(26, 5, 4, 1, 'E').rect(26, 18, 4, 3, '3').rect(26, 18, 4, 1, '1').rect(27, 21, 2, 2, '4'));
  }
  const FLY = [['a..a', 'ab.b', '.kb.'], ['.a..', '.ab.', '.k..'], ['a..a', 'ab.b', '.kb.'], ['....', 'ab.b', 'bkba']], GAIT = [0, 0, 0, 1, 1, 1, 1, 0];
  /* A butterfly or a bee on its rounds over the flowers, n moments long. */
  function flutter(px, f, n, cx, cy, rx, ry, v) { const t = f / n * TAU, x = cx + rx * Math.sin(t) + 2 * Math.sin(3 * t), y = cy + ry * Math.sin(2 * t + 1), c = [['w', '1'], ['x', 'v'], ['B', 'C'], ['o', 'n']][v & 3]; FLY[f % 4].forEach((r, j) => { for (let i = 0; i < 4; i++) if (r[i] !== '.') px.set(x + i - 1, y + j - 1, r[i] === 'a' ? c[0] : r[i] === 'b' ? c[1] : 'k'); }); return px; }

  /* ---- a garden seat: a bench with a back under an arch of laths that roses have climbed, a cushion on it, and most days somebody's cat ---- */
  function seat(px, o) {
    const cold = o.season === 3, done = o.raw ? o.done : 1; size(px, 42, 52); let i, y;
    if (done > 0.5) lay(px, q => { [[3, 0], [33, 1]].forEach(([x, k]) => { q.rect(x, 12, 1, 37, 'e').rect(x + 1, 12, 1, 37, 'c').rect(x + 4, 12, 1, 37, k ? 'c' : 'd').rect(x + 5, 12, 1, 37, 'b'); for (y = 15; y < 47; y += 5) q.rect(x + 1, y, 4, 1, 'd').rect(x + 1, y + 1, 4, 1, 'b'); }); for (let x = 2; x < 40; x++) { const u = (x - 20.5) / 18.5, h = Math.round(12 - 8 * Math.sqrt(Math.max(0, 1 - u * u))); q.set(x, h, 'e').set(x, h + 1, 'c').set(x, h + 4, 'd').set(x, h + 5, 'b'); if (x % 4 === 0) q.rect(x, h + 2, 1, 2, 'c'); } });
    lay(px, q => { for (y = 0; y < 3; y++) q.rect(9, 24 + y * 4, 24, 3, 'd').rect(9, 24 + y * 4, 24, 1, 'E').rect(9, 26 + y * 4, 24, 1, 'c'); [10, 20, 30].forEach(x => q.rect(x, 22, 2, 16, 'd').rect(x + 1, 22, 1, 16, 'b').set(x, 22, 'E')); }); px.shade(9, 34, 24, 3);
    lay(px, q => { [9, 31].forEach(x => q.rect(x, 40, 2, 9, 'c').rect(x + 1, 40, 1, 9, 'a')); q.rect(12, 39, 19, 6, 'a').rect(7, 36, 28, 1, 'E').rect(7, 37, 28, 1, 'e').rect(7, 38, 28, 1, 'd').rect(7, 39, 28, 1, 'b'); [8, 32].forEach(x => q.rect(x, 30, 2, 6, 'd').rect(x + 1, 30, 1, 6, 'b').rect(x - 1, 29, 4, 1, 'E')); });
    for (let x = 12; x < 31; x++) for (y = 40; y < 45; y++) if (px.get(x, y) === 'a') px.set(x, y, '.'); const c = ['rq', 'nm', 'vu', 'HF'][kind(o)]; lay(px, q => q.rect(24, 34, 7, 2, c[0]).rect(24, 33, 6, 1, c[0]).rect(24, 35, 7, 1, c[1]).set(30, 34, c[1]).set(25, 33, 'w').set(27, 33, 'w'));
    if (cold) { px.rect(7, 35, 16, 1, 'w').rect(9, 23, 24, 1, 'w'); for (let x = 2; x < 40; x++) { const u = (x - 20.5) / 18.5, h = Math.round(12 - 8 * Math.sqrt(Math.max(0, 1 - u * u))); if (done > 0.5) px.set(x, h, 'w').set(x, h - 1, 'w'); } }
    if (done > 0.8) { const t = ['fghij', 'fghij', 'WtuvX', null][o.season], R = [[4, 40, 3.2, 4], [5, 30, 3.6, 5], [4, 20, 3.8, 5], [7, 11, 4.4, 4], [14, 6, 5, 3.4], [23, 5, 5, 3.2], [31, 8, 4.4, 3.8], [36, 15, 3.6, 5], [37, 26, 3.2, 5], [37, 38, 3, 4]]; if (t) { lay(px, q => q.leaves(R, 7 + kind(o), t)); R.forEach(([x, y0], k) => { for (i = 0; i < 3; i++) { const a = Math.round(x + (hash(k, i, 5) - 0.5) * 6), b = Math.round(y0 + (hash(k, i, 6) - 0.5) * 7), p = o.season === 2 ? ['r', 'q'] : k % 3 ? ['B', 'C'] : ['w', 'B']; if (o.season === 2 && i) continue; if (px.get(a, b) !== '.' && px.get(a + 1, b) !== '.') px.set(a, b, p[0]).set(a + 1, b, p[1]).set(a, b + 1, p[1]).set(a + 1, b + 1, o.season === 2 ? 'p' : 'q').set(a, b, 'w'); } }); } else R.forEach(([x, y0], k) => px.line(x, y0 + 4, x + (k & 1 ? 1 : -1), y0 - 4, 'b')); }
    sod(px, o, 3, 38, 51, 0.7, 12);
  }
  const CATNAP = [['..........', '...ddde...', '.eddcddde.', 'keeddcddcd', 'eedddddcdc', '.dddcddd.c'], ['..........', '...dddd...', '.eddcddde.', 'keedddddcd', 'eeddddddc.', '.dddcddddc'], ['.t...t....', '.dcddc....', '.kddkdded.', '.eEEddcddd', '..eedddcdc', '..edddcd.c']];

  /* ---- a torch on a post, that somebody lights every evening ---- */
  function torchPost(px, o) {
    const done = o.raw ? o.done : 1, cold = o.season === 3, n = kind(o); size(px, 18, 46); const top = 18 + Math.round((1 - done) * 18);
    lay(px, q => { for (let y = top; y < 43; y++) for (let i = 0; i < 4; i++) q.set(7 + i, y, hash(y >> 2, i, n) < 0.16 ? 'b' : 'edcb'[i]); q.stamp(4, 38, ['..1112....', '.112223...', '112223412.', '1223342233', '2333453344', '.4455I444.']); if (cold) q.rect(6, 38, 4, 1, 'w'); });
    if (done > 0.7) lay(px, q => { q.rect(6, 23, 6, 3, 'e').rect(6, 24, 6, 1, 'E').rect(11, 23, 1, 3, 'c').rect(4, 14, 10, 1, '3').rect(4, 15, 10, 1, '5').rect(5, 16, 8, 2, '5').rect(5, 16, 3, 2, '4').rect(6, 18, 6, 1, 'I').rect(4, 14, 3, 1, '1'); [4, 13].forEach(x => q.rect(x, 12, 1, 2, '4')); });
    if (done >= 1) { if (o.night) shine(px, 8.5, 14, 15); px.rect(5, 13, 8, 1, 'b').coals(6, 13, 6, o.frame || 0); G._.blaze(px, 8.5, 12, o.night ? 9 : 7, o.night ? 10 : 6, o.frame || 0, 8, 2 + n, 1); } if (!cold) sod(px, o, n * 24 + 8, 18, 45, 0.7, 2);
  }

  /* ---- a young tree, tied to its stake. state: how many years it has had ---- */
  const LEAFY = ['fghij', 'fghij', 'WtuvX'], wind = [0, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0];
  function crownOf(px, o, w) {
    const n = Math.min(2, o.state || 0), v = kind(o), t = LEAFY[o.season], by = w > 1 ? 1 : 0;
    if (!n) { [[12, 9, 0], [10, 13, -1], [14, 14, 1], [9, 17, -1], [15, 18, 1], [10, 21, -1]].forEach(([x, y, d], k) => lay(px, q => q.stamp(x - 2 + (k < 3 ? by : 0), y - 1, d ? (d < 0 ? ['.ab.', 'abbc', '.cc.'] : ['.ab.', 'abbc', '..cd']).map(r => (d < 0 ? r : r.split('').reverse().join('')).replace(/[abcd]/g, c => t[4 - 'abcd'.indexOf(c)])) : ['.a.', 'abc', 'bbc', '.c.'].map(r => r.replace(/[abc]/g, c => t[4 - 'abc'.indexOf(c)]))))); return px; }
    const B1 = n === 1 ? [[12, 12, 5, 4.6], [7.5, 17, 4, 3.6], [16.5, 16, 4, 3.6], [12, 18.5, 4.4, 3]] : [[12, 8.5, 6, 5.2], [6.5, 14.5, 5, 4.8], [17.6, 13.5, 5.2, 4.6], [12, 17, 6.4, 4.2]];
    lay(px, q => q.leaves(B1, 3 + v, t, B.wind(w, 3))); if (o.season === 0) for (let i = 0; i < 8 + n * 5; i++) { const b = B1[i % 4], x = Math.round(b[0] + (hash(i, v, 5) - 0.5) * b[2] * 1.8), y = Math.round(b[1] + (hash(i, v, 6) - 0.6) * b[3] * 1.7); if (px.get(x, y) !== '.' && px.get(x + 1, y + 1) !== '.') px.set(x, y, 'w').set(x + 1, y, 'B').set(x, y + 1, 'C'); }
    else if (n === 2) for (let i = 0; i < 5; i++) { const b = B1[i % 4], x = Math.round(b[0] + (hash(i, v, 7) - 0.5) * 6), y = Math.round(b[1] + hash(i, v, 8) * 3); if (px.get(x, y) !== '.') px.set(x, y, 's').set(x + 1, y, 'r').set(x, y + 1, 'r').set(x + 1, y + 1, 'q'); } return px;
  }
  function sapling(px, o) {
    const n = Math.min(2, o.state || 0), cold = o.season === 3, top = [10, 12, 9][n]; size(px, 25, 44); if (o.raw && o.done < 0.5) { trench(px, o, 5, 14, 42); if (o.done > 0.2) lay(px, q => q.rect(17, 16, 1, 26, 'e').rect(18, 16, 1, 26, 'c')); return; }
    for (let x = 5; x < 20; x++) for (let j = 0; j < 4; j++) { const u = (x - 12) / 7.4; if (Math.abs(u) + (j === 3 || j === 0 ? 0.35 : 0) < 1) px.set(x, 39 + j, cold ? (j ? 'O' : 'w') : j === 0 ? 'R' : noise(x / 3, j, 5) > 0.6 ? 'R' : 'T'); }
    lay(px, q => { for (let y = 18; y < 42; y++) q.set(19 - Math.round((y - 18) * 0.09), y, y < 19 ? 'E' : 'e').set(20 - Math.round((y - 18) * 0.09), y, y < 19 ? 'e' : 'c'); });        // the stake, a little askew
    lay(px, q => { for (let y = top + 4; y < 41; y++) q.set(12, y, n ? 'c' : 'h').set(13, y, n ? 'a' : 'g'); if (n) q.line(12, top + 13, 8, top + 8, 'c').line(13, top + 11, 17, top + 7, 'b'); if (n === 2) q.rect(11, 28, 1, 13, 'd').set(10, 41, 'c').set(11, 41, 'd').set(14, 41, 'b').set(12, 41, 'c').set(13, 41, 'b'); if (!n) q.rect(12, 34, 1, 7, 'c').rect(13, 34, 1, 7, 'b'); if (cold) { q.line(12, top + 7, 9, top + 1, 'c').line(13, top + 6, 16, top, 'b').line(12, top + 5, 12, top - 3, 'c').set(9, top, 'w').set(16, top - 1, 'w').set(12, top - 4, 'w'); if (n) q.set(8, top + 7, 'w').set(17, top + 6, 'w'); } });
    px.set(14, 27, 'E').set(15, 26, 'e').set(16, 26, 'E').set(17, 25, 'e').set(12, 27, 'E').set(13, 28, 'e').set(12, 29, 'd').set(14, 29, 'e').set(15, 28, 'd').set(16, 28, 'e').set(17, 27, 'd').set(18, 25, 'E').set(19, 26, 'E').set(18, 27, 'd'); if (!cold) crownOf(px, o, 0); sod(px, o, kind(o) * 24, 25, 43, 0.6, 6);
  }

  /* ---- a stone for every year they have worked on something, each with a sign of its own, and a ribbon on some of them ---- */
  const SIGNS = [['.5555..', '5....5.', '5.55..5', '5.5.5.5', '5..5..5', '.5...5.', '..555..'], ['5..5..5', '.5...5.', '..555..', '5.5.5.5', '..555..', '.5...5.', '5..5..5'], ['..5....', '5.5.5..', '5.5.5.5', '5.5.5.5', '5555555', '.55555.', '..555..'], ['.......', '.5555.5', '5.5..55', '5....5.', '5....55', '.5555.5', '.......']];
  function marker(px, o) {
    const k = kind(o), cold = o.season === 3; size(px, 22, 38);
    lay(px, q => { for (let y = 3; y < 36; y++) for (let x = 2; x < 20; x++) { const lean = (k - 1.5) * (35 - y) * 0.035, u = x - 10.5 - lean, half = 6.4 + (y - 20) * 0.05 - Math.max(0, 10 - y) * [0.75, 0.35, 1, 0.6][k] - (k === 1 && y < 6 ? 2 : 0) + (noise(y / 5, k, 7) - 0.5) * 1.6; if (Math.abs(u) > half) continue; const s = u / half, r = noise(x / 3, y / 4, k + 9); q.set(x, y, st((s < -0.72 ? 1 : s < 0.1 ? 2 : s < 0.62 ? 3 : 4) + (r > 0.72 ? 1 : r < 0.2 ? -1 : 0) + (y > 32 ? 1 : 0))); } });
    const x0 = 7, cut = (i, j) => SIGNS[k][j] && SIGNS[k][j][i] === '5'; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (cut(i, j)) px.set(x0 + i, 12 + j, '5'); else if (cut(i - 1, j - 1) && /[234]/.test(px.get(x0 + i, 12 + j))) px.set(x0 + i, 12 + j, '1');
    [[6, 26, 'h'], [7, 27, 'i'], [6, 28, 'g'], [15, 21, 'v'], [16, 22, 'e']].forEach(q => { if (px.get(q[0], q[1]) !== '.' && !cold) px.set(q[0], q[1], q[2]); }); if (cold) for (let x = 2; x < 20; x++) { let y = 0; while (y < 20 && !/[w1234]/.test(px.get(x, y))) y++; if (y < 14) px.set(x, y, 'w').set(x, y + 1, x % 3 ? 'w' : 'O').set(x, y - 1, 'w'); }
    if (k === 0 || k === 3) { const c = k ? 'on' : 'sr'; for (let x = 3; x < 19; x++) if (px.get(x, 22) !== '.' && px.get(x - 1, 22) !== '.') px.set(x, 22, c[0]).set(x, 23, c[1]).set(x, 24, k ? 'm' : 'q'); } sod(px, o, k * 24, 22, 37, 0.8, 7);
  }
  function milestone(px, o) {
    const cold = o.season === 3, k = kind(o); size(px, 20, 32);
    lay(px, q => { q.rect(2, 26, 16, 4, '3').rect(2, 26, 16, 1, '1').rect(2, 29, 16, 1, '5').rect(14, 27, 4, 2, '4'); for (let y = 3; y < 26; y++) for (let x = 4; x < 16; x++) { const u = x - 9.5, half = y < 9 ? Math.sqrt(Math.max(0, 36 - (9 - y) * (9 - y))) : 6; if (Math.abs(u) > half) continue; const s = u / 6; q.set(x, y, st((s < -0.7 || (y < 9 && Math.hypot(u, 9 - y) > 5 && u < 1) ? 1 : s < 0.2 ? 2 : s < 0.7 ? 3 : 4) + (hash(x >> 1, y >> 1, k + 3) < 0.12 ? 1 : 0))); } });
    /* an arrow along the road, and a notch for every hour of walking */
    ['...5...', '...55..', '555555.', '...55..', '...5...'].forEach((l, j) => { for (let i = 0; i < 7; i++) if (l[i] === '5') px.set(k & 1 ? 6 + i : 12 - i, 8 + j, '5'); }); for (let i = 0; i < 2 + k; i++) px.rect(6 + i * 2 - (i > 3 ? 8 : 0), 16 + (i > 3 ? 5 : 0), 1, 4, '5').rect(7 + i * 2 - (i > 3 ? 8 : 0), 16 + (i > 3 ? 5 : 0), 1, 4, '1');
    if (cold) { for (let x = 4; x < 16; x++) { let y = 0; while (y < 12 && px.get(x, y) === '.') y++; px.set(x, y, 'w').set(x, y + 1, 'w').set(x, y + 2, x % 3 ? px.get(x, y + 2) : 'O'); } px.rect(2, 26, 3, 1, 'w').rect(15, 26, 3, 1, 'w'); } else [[5, 24, 'h'], [6, 25, 'g'], [5, 25, 'i'], [14, 11, 'v'], [15, 12, 'e']].forEach(q => px.set(q[0], q[1], q[2])); sod(px, o, k * 24 + 5, 20, 31, 0.8, 5);
  }
  /* The small ones that live on stones and are in no hurry. */
  const SNAIL = ['..JJt....', '.JtVWt.E.', '.tVJVW.EE', '.WtWVedEk', 'eEEEEEee.'];
  /* ---- a basin that somebody fills every morning, and birds and children empty again ---- */
  function basin(px, o, f, busy) {
    const s = o.state || 0, whole = s >= 8 && !o.raw, cold = o.season === 3; size(px, 42, 44); f = f || 0; const p = new G.Px(42, 44); pool(p, 20.5, 20, 19, 9, 9, f, { dry: !whole, ice: cold && whole, night: o.night, rings: busy ? [[13, 19, 6, 1, 9]] : [[27, 21, 8, 1, 7]] }); p.contour(); if (o.raw) rise(p, Object.assign({}, o, { done: s ? 0.55 + o.done * 0.45 : o.done * 0.55 }), { free: 1 }); px.blit(p, 0, 0);
    if (whole) lay(px, q => { q.stamp(28, 25, ['..4444..', '.4....4.', 'eEEEEeed', 'ellnnmmb', 'dccdcdcb', '4333334I', 'dcdcdccb', '4333334I', '.dccccb.']); if (cold) q.rect(29, 27, 5, 1, 'w'); }); if (!o.raw) sod(px, o, 8, 32, 43, 0.6, 7, 6); return px;
  }

  /* ================================================================ a tower, one floor after the other. state: how many floors stand, less one; 8 more when it is finished */
  /* Somebody, as large as everybody else, as far as they are seen: in a tower, behind a rail. */
  const FOLK = [{ sex: 'f', hair: 4, dye: 3, skin: 1, style: 2 }, { sex: 'm', hair: 5, dye: 1, skin: 1, style: 1 }, { sex: 'm', hair: 6, dye: 5, skin: 2, style: 3 }, { sex: 'f', hair: 3, dye: 6, skin: 3, style: 4 }];
  G._.extra = G._.extra || function (n, o) { const q = FOLK[n & 3]; return G._.personPx({ id: 900 + n, sex: q.sex, look: { skin: q.skin, hair: q.hair, style: q.style, eyes: 0, beard: 0, dye: q.dye }, wear: { id: o.wear || 'dyed_clothes', since: 0 }, trait: {}, need: {} }, Object.assign({ move: 'stand', dir: 0, stage: 'adult' }, o)); };
  /* A roof of three planes on something with eight sides: from its tip at (cx, y0) down to y1, rx to each side there. */
  function spire(px, cx, y0, y1, rx, ramp, seed, cold) {
    ramp = B.RAMP[ramp] || ramp; const half = y => 0.8 + Math.pow((y - y0) / (y1 - y0), 1.12) * rx;
    for (let y = y0; y <= y1; y++) for (let x = Math.ceil(cx - half(y)); x <= cx + half(y); x++) { const u = (x - cx) / half(y), face = u < -0.46 ? 0 : u < 0.46 ? 1 : 2, row = Math.floor((y1 - y) / 4), v = (y1 - y) % 4, k = B.mod(x + (row & 1) * 2 + face, 4), r = hash(Math.floor((x + (row & 1) * 2 + face) / 4), row, seed + face); let i = [4, 3, 2][face]; if (v === 3) i -= 2; else if (k === 3) i -= 1; else if (v === 0) i += 1; else if (r < 0.2) i -= 1; if (Math.abs(Math.abs(u) - 0.46) * half(y) < 0.5) i = u < 0 ? 5 : i - 1; const lie = cold && y < y1 - 3 - noise(x / 4, 2, seed) * 5; px.set(x, y, lie ? (face === 2 ? '2' : face ? (r < 0.3 ? 'O' : 'w') : 'w') : ramp[clamp(i, 0, 5)]); }
    return px;
  }
  const STOREY = 18, GROUND = 27, TOP = 50, halfAt = f => 15 - Math.min(3, f) * 0.9;
  function stoneFloor(p, o, f, base) {
    const cx = 22, hw = Math.round(halfAt(f)), h = f ? STOREY : GROUND, y0 = base - h, night = o.night, cold = o.season === 3, L = x => x < cx - hw + 7 ? 1.5 : x < cx + hw - 7 ? 2 : 3.4;
    masonry(p, cx - hw, y0, hw * 2, h, 40 + f * 7 - hw, { seed: 9 + f, row: f * 4, ch: f ? 4 : 5, lev: L }); for (let y = y0; y < base; y++) { p.set(cx - hw + 7, y, y % 4 ? '1' : '2').set(cx + hw - 7, y, y % 4 ? '3' : '4'); }
    p.rect(cx - hw - 1, y0, hw * 2 + 2, 1, 'w').rect(cx - hw - 1, y0 + 1, hw * 2 + 2, 1, '2').rect(cx + hw - 7, y0, 8, 1, '2').rect(cx + hw - 7, y0 + 1, 8, 1, '4'); p.shade(cx - hw, y0 + 2, hw * 2, 1); if (cold) p.rect(cx - hw - 1, y0, hw * 2 + 1, 1, 'w');
    if (f) { const y = y0 + 5, two = f % 2; p.rect(cx - (two ? 5 : 3), y - 1, two ? 10 : 6, 10, '1').rect(cx - (two ? 5 : 3), y - 1, two ? 10 : 6, 1, 'w'); (two ? [[-4, 3], [1, 3]] : [[-2, 4]]).forEach(([a, w]) => { p.pane(cx + a, y, w, 8, night); p.set(cx + a, y, two ? '1' : '2').set(cx + a + w - 1, y, '2'); }); p.rect(cx - (two ? 6 : 4), y + 9, two ? 12 : 8, 1, cold ? 'w' : '1').rect(cx - (two ? 6 : 4), y + 10, two ? 12 : 8, 1, '4'); [cx - hw + 3, cx + hw - 4].forEach((x, k) => p.rect(x, y + 1, 1, 6, night ? 'v' : 'k').set(x + (k ? -1 : 1), y + 1, k ? '4' : '1')); }
    else { p.rect(cx - 7, base - 25, 14, 24, '1').rect(cx + 6, base - 24, 1, 23, '3'); p.door(cx - 6, base - 25, 13, 24, { arch: 1, ramp: 'dcb', lit: night, step: false }); for (let x = -8; x < 8; x++) { const h1 = Math.round(Math.sqrt(Math.max(0, 1 - x * x / 64)) * 3); p.set(cx + x, base - 25 - h1 + 1, 'w').set(cx + x, base - 24 - h1 + 1, '2'); } p.rect(cx - 9, base - 1, 18, 2, '1').rect(cx - 9, base, 18, 1, '3').rect(cx - 11, base + 1, 22, 1, '2').rect(cx - 11, base + 2, 22, 1, '4'); [cx - hw + 3, cx + hw - 4].forEach(x => p.rect(x, base - 17, 1, 7, night ? 'v' : 'k')); if (cold) p.rect(cx - 9, base - 1, 4, 1, 'w').rect(cx + 5, base - 1, 4, 1, 'w'); }
  }
  /* What crowns it: a gallery on brackets, an open room behind arches, the roof. y: the upper edge of the last floor. */
  function stoneTop(px, o, y) {
    const cx = 22, night = o.night, cold = o.season === 3, n = kind(o); lay(px, p => { if (night) p.rect(cx - 11, y - 21, 22, 13, 'V').rect(cx - 6, y - 19, 13, 11, 'W').rect(cx - 3, y - 17, 7, 9, 'u'); p.rect(cx - 1, y - 21, 3, 13, '4').rect(cx + 1, y - 21, 1, 13, '5'); p.rect(cx - 11, y - 11, 22, 3, night ? 'W' : '4').rect(cx - 11, y - 11, 22, 1, night ? 't' : '3').rect(cx - 11, y - 21, 22, 1, 'I'); });
    lay(px, p => { [-13, 10].forEach((a, k) => { for (let j = 0; j < 17; j++) for (let i = 0; i < 4; i++) p.set(cx + a + i, y - 21 + j, k ? '2345'[i] : 'w123'[i]); for (let i = 0; i < 4; i++) p.rect(k ? cx + a - 1 - i : cx + a + 4 + i, y - 21, 1, 4 - i, k ? '4' : '2'); }); });
    lay(px, p => { p.rect(cx - 18, y - 9, 36, 9, '2'); masonry(p, cx - 18, y - 8, 36, 8, 7, { ch: 4, seed: 12, lev: x => x < cx - 10 ? 1.5 : x < cx + 10 ? 2 : 3.4 }); p.rect(cx - 19, y - 9, 38, 1, cold ? 'w' : 'w').rect(cx + 10, y - 9, 9, 1, cold ? 'w' : '2'); for (let x = cx - 17; x < cx + 17; x += 5) p.rect(x, y, 3, 1, x > cx + 9 ? '3' : '1').rect(x, y + 1, 3, 1, x > cx + 9 ? '4' : '2').rect(x + 1, y + 2, 2, 1, x > cx + 9 ? '5' : '3'); });
    lay(px, p => { spire(p, cx, y - 45, y - 21, 17, ['tile', 'blue', 'teal', 'tile'][(o.b && o.b.town || n) % 4], 17, cold); p.rect(cx - 17, y - 20, 35, 1, 'I'); }); lay(px, p => p.rect(cx, y - 55 + 4, 1, 8, 'e').rect(cx + 1, y - 51, 1, 8, 'b').set(cx, y - 52, 'x'));
  }
  /* Timbers: a frame on four legs, a stair that turns on every floor, a rail around each. */
  const plank = (p, x0, x1, y, h, t) => { t = t || 'edcb'; for (let x = x0; x <= x1; x++) for (let j = 0; j < h; j++) p.set(x, y + j, j === 0 ? t[hash(x >> 2, y, 7) < 0.25 ? 1 : 0] : j === h - 1 ? t[3] : hash(x >> 2, y + j, 8) < 0.22 ? t[3] : t[2]); return p; };
  function woodFloor(p, o, f, base) {
    const cx = 22, hw = Math.round(halfAt(f)) + 1, h = f ? STOREY : GROUND, y0 = base - h, cold = o.season === 3; let j, k;
    lay(p, q => { q.rect(cx - hw + 5, y0 + 3, 2, h - 3, 'b').rect(cx + hw - 7, y0 + 3, 2, h - 3, 'a'); for (j = 0; j <= 14; j++) { const x = Math.round(B.lerp(cx - hw + 5, cx + hw - 7, j / 14)), a = Math.round(B.lerp(y0 + 4, base - 3, j / 14)); q.set(x, a, 'b').set(x, a + 1, 'a'); const c = Math.round(B.lerp(base - 3, y0 + 4, j / 14)); q.set(x, c, 'b').set(x, c + 1, 'a'); } });
    /* the stair, up to the right on one floor and to the left on the next */
    lay(p, q => { const up = f & 1, n = Math.floor((h - 4) / 3); for (j = 0; j <= n; j++) { const x = Math.round(B.lerp(up ? cx + hw - 11 : cx - hw + 8, up ? cx - hw + 7 : cx + hw - 10, j / n)), y = base - 2 - j * 3; q.rect(x, y, 4, 1, cold ? 'w' : 'E').rect(x, y + 1, 4, 1, 'c').set(x + (up ? 0 : 3), y - 1, 'd'); q.set(x + 1, y - 7, 'd').set(x + 2, y - 7, 'd').set(x + 1 + (up ? -1 : 1), y - 8, 'd'); if (j % 2) q.rect(x + 1, y - 6, 1, 6, 'c'); } });
    lay(p, q => { [cx - hw, cx + hw - 4].forEach((x, i) => { for (let y = y0; y < base; y++) for (k = 0; k < 4; k++) q.set(x + k, y, hash(y >> 2, x + k, 6) < 0.14 ? 'b' : i ? 'dcba'[k] : 'edcb'[k]); }); plank(q, cx - hw - 2, cx + hw + 1, y0, 4); });
    [cx - hw - 1, cx + hw - 4].forEach(x => lash(p, x, y0 + 4, 5, 3)); if (cold) for (let x = cx - hw - 2; x <= cx + hw + 1; x++) p.set(x, y0, 'w');
  }
  function woodTop(px, o, y) {
    const cx = 22, night = o.night, cold = o.season === 3, n = kind(o), R = x => Math.abs(x - cx), roof = (x, a) => a >= y - 42 && a <= y - 21 && R(x) <= 3 + (a - y + 42) * 0.74; if (night) px.rect(cx - 12, y - 21, 24, 13, 'V').rect(cx - 7, y - 19, 14, 11, 'W').rect(cx - 3, y - 17, 6, 7, 'u');
    lay(px, q => { [[cx - 13, 'edb'], [cx + 11, 'cba']].forEach(([x, t]) => { for (let a = y - 22; a < y; a++) for (let i = 0; i < 3; i++) q.set(x + i, a, t[i]); }); for (let i = 0; i < 5; i++) q.set(cx - 10 + i, y - 16 - i, 'd').set(cx - 10 + i, y - 15 - i, 'b').set(cx + 10 - i, y - 16 - i, 'c').set(cx + 10 - i, y - 15 - i, 'a'); });
    lay(px, q => { plank(q, cx - 19, cx + 18, y - 1, 4); for (let x = cx - 17; x < cx + 18; x += 5) q.rect(x, y - 10, 2, 9, 'd').rect(x + 1, y - 10, 1, 9, 'b'); plank(q, cx - 19, cx + 18, y - 11, 2, 'Eddb'); plank(q, cx - 18, cx + 17, y - 6, 2, 'dccb'); if (cold) q.rect(cx - 18, y - 12, 34, 1, 'w'); });
    lay(px, q => { if (n & 1) q.tiles(0, y - 42, 43, y - 21, roof, 'shingle', 31); else q.thatch(0, y - 42, 43, y - 21, roof, 31); for (let a = y - 42; a <= y - 21; a++) for (let x = cx + 3 + Math.round((a - y + 42) * 0.3); x < 44; x++) if (roof(x, a)) q.shadeAt(x, a); if (cold) q.snowed(0, y - 42, 43, y - 21, roof, 9); for (let x = cx - 18; x < cx + 19; x++) q.set(x, y - 20, 'a'); q.rect(cx - 3, y - 44, 7, 2, 'd').rect(cx - 3, y - 44, 7, 1, cold ? 'w' : 'E').rect(cx, y - 52, 1, 8, 'e').rect(cx + 1, y - 52, 1, 8, 'b').set(cx, y - 53, 'x'); });
  }
  function tower(wood) {
    const floorOf = wood ? woodFloor : stoneFloor, topOf = wood ? woodTop : stoneTop;
    return (px, o) => {
      const s = o.state || 0, whole = s >= 8 && !o.raw, n = (s & 7) + 1, stand = o.raw ? n - 1 : n, high = GROUND + (n - 1) * STOREY, H = high + (whole ? 54 : 24) + 3, base = H - 4; size(px, 44, H); const at = f => base - (f ? GROUND + (f - 1) * STOREY : 0);
      if (!wood) lay(px, q => { for (let x = 5; x < 39; x++) for (let j = 0; j < 4; j++) if ((x > 6 && x < 37) || j > 1) q.set(x, base - 2 + j, x < 12 ? '1' : x < 31 ? '2' : '4'); }); else lay(px, q => { [6, 32].forEach(x => q.rect(x, base - 1, 7, 3, '3').rect(x, base - 1, 7, 1, '1').rect(x + 5, base, 2, 2, '4')); });
      for (let f = 0; f < stand; f++) if (wood) floorOf(px, o, f, at(f)); else lay(px, q => floorOf(q, o, f, at(f)));
      if (o.raw) { const f = n - 1, h = f ? STOREY : GROUND, q = new G.Px(44, h + 24); if (wood) floorOf(q, o, f, q.h - 2); else { floorOf(q, o, f, q.h - 2); q.contour(); } rise(q, Object.assign({}, o, { wood }), { dry: f > 0, step: 4 }); px.blit(q, 0, at(f) - q.h + 2); } if (whole) topOf(px, o, at(n - 1) - (n > 1 ? STOREY : GROUND));
      if (whole && !wood && o.season !== 3) ivy(px, o, 9, base, 24 + kind(o) * 5, kind(o)); sod(px, o, 8, 36, H - 1, 0.6, 3, 4);
    };
  }

  /* ================================================================ a monument: one block on top of the other, every one with a sign of its own, a cap of gold when it is finished */
  const RELIEF = SIGNS.concat([['...5...', '..555..', '.55555.', '..555..', '.55555.', '5555555', '...5...'], ['5.....5', '.5...5.', '..5.5..', '...5...', '..5.5..', '.5...5.', '5.....5']]);
  function monument(px, o) {
    const s = o.state || 0, whole = s >= 8 && !o.raw, n = (s & 7) + 1, cold = o.season === 3, B1 = 18, H = 30 + n * B1 + (whole ? 14 : 4) + (o.raw ? 8 : 0), base = H - 3, cx = 20; size(px, 42, H); const wide = f => 13 - f * 1.1;
    const step = (p, x0, w, y, h) => { for (let j = 0; j < h; j++) for (let x = x0; x < x0 + w; x++) p.set(x, y + j, j === 0 ? (cold ? 'w' : x > x0 + w - 7 ? '2' : 'w') : x > x0 + w - 7 ? (j === h - 1 ? '5' : '4') : j === h - 1 ? '4' : B.mod(x * 3 + y, 23) < 2 ? '4' : j === 1 ? '1' : '2'); };
    lay(px, p => { step(p, 1, 40, base - 5, 6); step(p, 5, 32, base - 10, 5); step(p, 8, 26, base - 14, 4); });
    const block = (p, f, y1) => { const w = wide(f), w2 = wide(f + 1), y0 = y1 - B1; for (let y = y0; y < y1; y++) { const h = B.lerp(w2, w, (y - y0) / B1), side = 5 - f * 0.4, L = cx - h + 1, R = cx + h; for (let x = Math.round(L); x <= Math.round(R); x++) { const right = x > R - side, r = noise(x / 3, y / 3, f + 5); p.set(x, y, y === y1 - 1 ? (right ? 'I' : '4') : y === y0 ? (right ? '2' : 'w') : right ? (x > R - 1 ? '5' : r > 0.7 ? '5' : '4') : x < L + 1.5 ? 'w' : r > 0.74 ? '3' : r < 0.18 ? '1' : '2'); } } const sg = RELIEF[f % 6], x0 = Math.round(cx - 5.5 - f * 0.3); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const c = (a, b) => sg[b] && sg[b][a] === '5'; if (c(i, j)) p.set(x0 + i, y0 + 6 + j, '5'); else if (c(i - 1, j - 1)) p.set(x0 + i, y0 + 6 + j, '1'); } if (cold) p.rect(Math.round(cx - w2), y0, 5, 1, 'w'); };
    for (let f = 0; f < (o.raw ? n - 1 : n); f++) lay(px, p => block(p, f, base - 14 - f * B1)); if (o.raw) { const f = n - 1, q = new G.Px(42, B1 + 12); block(q, f, q.h - 2); q.contour(); rise(q, o, { dry: 1, step: 6 }); px.blit(q, 0, base - 14 - f * B1 - q.h + 2); }
    if (whole) lay(px, p => { const y1 = base - 14 - n * B1, w = wide(n); for (let j = 0; j < 12; j++) { const h = w * (1 - j / 12) + 0.4; for (let x = Math.round(cx - h + 1); x <= Math.round(cx + h); x++) p.set(x, y1 - 1 - j, x > cx + h * 0.35 ? (x > cx + h * 0.7 ? 't' : 'u') : x < cx - h * 0.4 ? 'X' : j % 4 === 3 ? 'v' : 'x'); } });
    if (!o.raw) { if (!cold) { lay(px, p => p.stamp(2, base - 9, ['.iBh..', 'iCxCih', 'hiChgh', '.ghg..'])); lay(px, p => p.stamp(33, base - 8, ['.hwi.', 'iwxwh', 'hiwgh', '.gh..'])); } lay(px, p => { [[11, 4], [16, 5], [27, 4]].forEach(([x, h]) => p.rect(x, base - 10 - h, 2, h, 'U').rect(x + 1, base - 10 - h, 1, h, 'Y')); }); } sod(px, o, 11, 42, H - 1, 0.6, 9);
  }

  /* ================================================================ somebody, in stone or in wood, on a block. The picture is made from the person: their hair, their clothes, the way they stand */
  const CARVE = { s: 'I55443322111w', w: 'aabbccdddeeEX' };
  function carved(q, m) {                                                      // light stays light: every tone becomes one of the ramp, edges are lit once more from the top left, and the line is drawn anew
    const p = new G.Px(q.w, q.h), out = new G.Px(q.w, q.h), r = CARVE[m], lum = c => { const a = G.rgb(c); return (a[0] * 0.32 + a[1] * 0.52 + a[2] * 0.16) / 255; }, free = (x, y) => q.get(x, y) === '.' || !x || !y || x === q.w - 1 || y === q.h - 1; let lo = 1, hi = 0;
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.get(x, y); if (c === '.' || (lum(c) < 0.36 && (free(x - 1, y) || free(x + 1, y) || free(x, y - 1) || free(x, y + 1)))) continue; p.set(x, y, c); const l = lum(c); if (l > 0.14) { lo = Math.min(lo, l); hi = Math.max(hi, l); } }
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = p.get(x, y); if (c === '.') continue; const l = clamp((lum(c) - lo) / Math.max(0.3, hi - lo), 0, 1), up = p.get(x, y - 1), left = p.get(x - 1, y), down = p.get(x, y + 1), right = p.get(x + 1, y); let n = lum(c) < 0.14 ? 2 : 4 + l * 5; if (up === '.' || left === '.') n += 1.6; if (right === '.' || down === '.') n -= 2; if (up !== '.' && lum(up) > lum(c) + 0.12) n -= 1; out.set(x, y, r[clamp(Math.round(n), 0, 12)]); } out.contour(); out.fx = q.fx; out.fy = q.fy; return out;
  }
  function likeness(f, m) {
    let p; if (f && f.beast && G.art.animals[f.beast]) { p = G._.animalPx(f.beast, { frame: 0, season: 1 }); p.fx = p.w >> 1; p.fy = p.h - 1; }
    else p = G._.personPx({ id: 0, sex: (f && f.sex) || 'f', look: (f && f.look) || { skin: 1, hair: 6, style: 0, eyes: 0, beard: 0, dye: 7 }, wear: { id: (f && f.wear) || 'woven_clothes', since: 0 }, head: (f && f.head) || null, feet: 'sandals', trait: {}, need: {} }, { dir: 0, move: 'stand', stage: f && f.old === 2 ? 'elder' : 'adult', frame: 0 });
    return carved(p, m);
  }
  function figure(m) {
    return (px, o) => {
      const s = (o.state || 0) & 7, stage = o.raw ? s + o.done : o.state >= 8 ? 9 : s + 1, cold = o.season === 3, H = 56, base = H - 2, wood = m === 'w', seat = base - 14, q = likeness(o.b && o.b.figure, m), W = 40; size(px, W, H); const x0 = 20 - q.fx, y0 = seat + 1 - q.fy, c = wood ? 'EEedcba' : 'w12345I';
      /* the block: a plinth, and a band of leaves cut into it */
      lay(px, p => { for (let y = seat - 1; y <= base; y++) for (let x = 9; x < 31; x++) { const top = y < seat + 2, foot = y > base - 4; if (!top && !foot && (x < 11 || x > 28)) continue; const s1 = (x - 9) / 22; p.set(x, y, y === seat - 1 || y === base - 3 ? (cold ? 'w' : s1 > 0.8 ? c[2] : c[0]) : y === seat + 1 || y === base ? c[5] : y === seat + 2 ? c[4] : s1 > 0.78 ? c[4] : s1 < 0.12 ? c[1] : hash(x >> 2, y >> 1, 5) < 0.18 ? c[3] : c[2]); } for (let x = 13; x < 27; x += 4) p.set(x, seat + 5, c[4]).set(x + 1, seat + 4, c[4]).set(x + 2, seat + 5, c[4]).set(x + 1, seat + 6, c[1]).set(x + 1, seat + 7, c[4]); });
      const put = (a, b) => { for (let y = a; y < b; y++) for (let x = 0; x < q.w; x++) { const k = q.get(x, y); if (k !== '.') px.set(x0 + x, y0 + y, k); } };
      if (stage >= 2.4) { px.shade(12, seat - 1, 17, 1); if (cold) for (let x = 0; x < q.w; x++) { let y = 0; while (y < q.h && q.get(x, y) === '.') y++; if (y < q.h * 0.4) { q.set(x, y, 'w'); if (y < q.h * 0.3) q.set(x, y + 1, 'w'); } } put(0, q.h); }
      else { const free = clamp((stage - 1) / 1.4, 0, 1), cut = Math.round(q.h * free); lay(px, p => { const top = seat - Math.round((stage < 1 ? 0.25 + stage * 0.75 : 1) * 30) + (stage > 1 ? cut : 0); for (let y = top; y < seat; y++) for (let x = 12; x < 28; x++) { if (y < top + 2 && (x < 14 - (y - top) || x > 25)) continue; const r = noise(x / 3, y / 3, 7), s1 = (x - 12) / 16; p.set(x, y, c[clamp(Math.round((s1 < 0.12 ? 1 : s1 < 0.55 ? 2 : s1 < 0.85 ? 3 : 4) + (r > 0.7 ? 1 : r < 0.2 ? -1 : 0) + (y === top ? -1 : 0)), 0, 6)]); } }); if (cut) put(0, cut + 1); }       // first a rough block, then the head comes out of it
      if (o.raw) { lay(px, p => { [6, 33].forEach(x => p.rect(x, 16, 1, base - 15, 'e').rect(x + 1, 16, 1, base - 15, 'c')); p.rect(4, 38, 5, 1, 'E').rect(4, 39, 5, 1, 'c').rect(31, 38, 5, 1, 'E').rect(31, 39, 5, 1, 'c'); p.stamp(31, base - 5, ['.333...', '.445...', '..d....', '..d.1.2', '..c1221']); }); for (let i = 0; i < 9; i++) px.set(5 + hash(i, 2, 3) * 30, base - hash(i, 3, 3) * 2, wood ? 'E' : '1'); }
      else if (!cold) { lay(px, p => p.stamp(8, base - 5, ['..C...B.', '.CxCiBxB', 'ihChhiBh', '.ghhghg.'])); } sod(px, o, m === 's' ? 8 : 32, 24, H - 1, 0.7, 8, 8);
    };
  }

  /* ================================================================ a great hall, bay by bay. state 0 the left end, 1 in between, 2 the right end. The first bay in between has the door; where there is none, the left end has it */
  function hasDoor(b) { const l = G.S && G.S.builds || [], k = b.k === 'site' ? b.what : b.k, by = dx => l.find(q => q.y === b.y && q.x === b.x + dx * 2 && (q.k === 'site' ? q.what : q.k) === k), s = (b.state || 0) & 3; if (s === 2) return false; const q = by(s ? -1 : 1); return s ? !q || (q.state || 0) === 0 : !!q && (q.state || 0) === 2; }
  /* A head carved on the end of the ridge. */
  const HORSE = ['...ed...', '..eedc..', '.eeddcb.', 'eekdddcb', 'EEedddcb', '.e.eddca', '...eddcb', '...eddca', '..Eeddcb', '..eedddc'];
  const CREST = ['srq', 'nml', 'xvt', 'HFD'];
  function hall(wood, door) {
    return (px, o) => {
      const s = (o.state || 0) & 3, W = 32, H = 92, X = (o.b ? o.b.x : 0) * 16, cold = o.season === 3, night = o.night, left = s === 0, right = s === 2, base = H - 3, y1 = 56, x0 = left ? 3 : 0, x1 = right ? W - 4 : W - 1, c = CREST[(o.b && o.b.town || 0) % 4]; size(px, W, H); let x, y, i;
      /* the long wall */
      if (wood) {
        for (x = x0; x <= x1; x++) for (y = y1; y < base - 5; y++) { const u = X + x, k = B.mod(u, 4), n = Math.floor(u / 4), t = hash(n, 1, 5); px.set(x, y, k === 3 ? 'a' : hash(n * 3 + k, y >> 2, 6) < 0.16 ? 'b' : k === 0 ? 'd' : t < 0.3 ? 'b' : 'c'); }
        px.shade(x0, y1, x1 - x0 + 1, 5); for (x = x0; x <= x1; x++) px.set(x, y1 + 7, 'e').set(x, y1 + 8, c[1]).set(x, y1 + 9, B.mod(X + x, 6) < 3 ? c[0] : 'E').set(x, y1 + 10, B.mod(X + x, 6) < 3 ? c[1] : 'e').set(x, y1 + 11, c[2]).set(x, y1 + 12, 'a');       // a painted band
        [0, 16].forEach(a => { if (a < x0) a = x0; px.post(a, y1, base - 6, 3, 'dcb').set(a, y1 + 4, 'e'); }); if (right) px.post(x1 - 2, y1, base - 6, 3, 'cba');
      } else {
        px.bricks(-B.mod(X, 96), y1, x1, base - 6, 5); if (left) px.rect(0, y1, 3, 40, '.'); for (x = x0; x <= x1; x++) { px.set(x, y1 + 7, '1').set(x, y1 + 8, '3'); } px.shade(x0, y1, x1 - x0 + 1, 5);
        [left ? 3 : 0, right ? W - 8 : -9].forEach(a => { if (a < -5) return; for (y = y1; y < base - 5; y++) { const k = Math.floor((y - y1) / 4) & 1, w = k ? 5 : 4; for (i = 0; i < w; i++) if (a + i >= x0 && a + i <= x1) px.set(a + (right && a > 9 ? 4 - i : i), y, (y - y1) % 4 === 3 ? '4' : right && a > 9 ? (i > 2 ? '2' : '3') : i === w - 1 ? '3' : '1'); } });
      }
      if (right) px.shade(x1 - 1, y1, 2, base - y1 - 5); masonry(px, 0, base - 5, W, 6, X, { ch: 6, row: 40, seed: 21 }); if (left) px.rect(0, base - 6, 2, 8, '.'); if (right) px.rect(W - 2, base - 6, 2, 8, '.'); for (x = left ? 2 : 0; x < (right ? W - 2 : W); x++) px.set(x, base - 6, cold ? 'w' : '1');
      if (cold && wood) for (x = x0; x <= x1; x++) if (hash((X + x) >> 1, 7, 5) < 0.4) px.set(x, base - 7, 'w');
      /* windows, or the door under its own gable */
      if (!door) (left ? [[18, 9]] : right ? [[5, 9]] : [[4, 9], [19, 9]]).forEach(([a, w], k) => { if (wood) { px.rect(a - 1, y1 + 11, w + 2, 12, 'c').rect(a - 1, y1 + 11, w + 2, 1, 'e').window(a, y1 + 12, w, 10, { panes: 2, bars: 1, lit: night, sill: false, shutters: null }); px.rect(a - 2, y1 + 23, w + 4, 1, cold ? 'w' : 'e').rect(a - 2, y1 + 24, w + 4, 1, 'b'); } else { px.rect(a - 1, y1 + 10, w + 2, 15, '1').rect(a + w, y1 + 11, 1, 14, '3'); px.pane(a, y1 + 11, w, 14, night); for (y = 0; y < 3; y++) for (i = 0; i < 3 - y; i++) px.set(a + i, y1 + 11 + y, i === 2 - y ? '1' : 'W').set(a + w - 1 - i, y1 + 11 + y, i === 2 - y ? '3' : 'W'); px.rect(a + 4, y1 + 11, 1, 14, '2').rect(a, y1 + 17, w, 1, '2').rect(a - 1, y1 + 9, w + 2, 1, 'w').rect(a - 2, y1 + 25, w + 4, 1, cold ? 'w' : '1').rect(a - 2, y1 + 26, w + 4, 1, '4'); } });
      if (left && !door || right) lay(px, q => { if (wood) q.stamp(left ? 8 : 18, base - 14, ['..deeeeed..', '.eEbbbbbcc.', '4333333445I', 'edcdccdcbca', 'Edcdccdcbca', '4333333445I', 'edcdccdcbca', 'edcdccdcbca', '4333333445I', '.dcdccbcba.', '..bbbbbaa..']); else q.rect(left ? 5 : 16, base - 9, 12, 1, 'E').rect(left ? 5 : 16, base - 8, 12, 2, 'd').rect(left ? 5 : 16, base - 7, 12, 1, 'b').rect(left ? 7 : 18, base - 6, 2, 6, 'c').rect(left ? 14 : 25, base - 6, 2, 6, 'b'); });       // a barrel, a bench
      /* the roof, its whole plane, and the ridge along it */
      const roof = (a, b) => b >= 16 && b <= y1 + 1 && a >= (left ? 4 - Math.round((b - 16) * 0.09) : 0) && a <= (right ? W - 5 + Math.round((b - 16) * 0.09) : W - 1), dy = wood ? y1 + 1 : y1;
      const top = new G.Px(W, H); if (wood) { top.thatch(0, 16, W - 1, dy, roof, 40 + B.mod(X, 7)); if (cold) top.snowed(0, 14, W - 1, dy, roof, 6 + (B.mod(X >> 5, 3))); }
      else { top.tiles(-B.mod(X, 160), 16, W - 1, dy, roof, (o.b && o.b.town || 0) % 2 ? 'slate' : 'tile', 44); if (cold) { for (x = 0; x < W; x++) { const n = noise((X + x) / 5, 2, 9), end = dy - Math.round(2 + n * 5); for (y = 16; y <= end; y++) if (roof(x, y)) top.set(x, y, y === end ? '2' : y > end - 2 ? 'O' : noise((X + x) / 9, y / 5, 12) > 0.62 ? '1' : 'w'); } } }
      for (x = 0; x < W; x++) if (roof(x, 20)) { if (wood) { top.set(x, 12, cold ? 'w' : 'E').set(x, 13, cold ? 'w' : 'e').set(x, 14, B.mod(X + x, 8) < 2 ? 'b' : 'd').set(x, 15, 'c').set(x, 16, 'a'); if (B.mod(X + x, 8) < 2) top.set(x, 13, 'c').set(x, 17, 'c').set(x, 18, 'c').set(x, 19, 'b'); } else top.set(x, 13, cold ? 'w' : '1').set(x, 14, B.mod(X + x, 6) === 0 ? '4' : '2').set(x, 15, '4'); }
      for (y = 13; y <= dy; y++) { if (left) { const a = 4 - Math.round((y - 16) * 0.09); top.set(a - 1, y, wood ? 'E' : '1').set(a, y, wood ? 'd' : '2').set(a + 1, y, wood ? 'b' : '4'); } if (right) { const a = W - 5 + Math.round((y - 16) * 0.09); top.set(a - 1, y, wood ? 'd' : '3').set(a, y, wood ? 'c' : '3').set(a + 1, y, wood ? 'a' : '5'); } }
      top.contour(); for (x = 0; x < W; x++) if (px.get(x, dy + 1) !== '.' || roof(x, dy)) { if (top.get(x, dy + 1) !== '.') top.set(x, dy + 1, wood ? 'b' : 'a'); } px.blit(top, 0, 0);
      if (wood && right) lay(px, q => { for (y = 0; y < 5; y++) q.rect(5, 9 + y, 11, 1, y % 2 ? 'k' : 'c'); for (y = 0; y < 5; y++) q.rect(3 - (y >> 1), 5 + y, 15 + (y >> 1) * 2, 1, cold ? 'w' : 'eeddc'[y]); });           // where the smoke goes out
      if (!wood && (left || right)) lay(px, q => { const a = left ? 8 : 16; q.bricks(a, 5, a + 7, 20, 3).rect(a + 6, 5, 2, 16, 'V').rect(a - 1, 3, 10, 3, '2').rect(a - 1, 3, 10, 1, cold ? 'w' : '1').rect(a + 7, 4, 2, 2, '4').rect(a + 1, 3, 6, 1, 'I'); });
      if (wood && (left || right)) lay(px, q => { const h = HORSE.map(r => left ? r : r.split('').reverse().join('')); q.stamp(left ? 0 : W - 8, 4, right ? h.map(r => r.replace(/[eEd]/g, m => ({ E: 'd', e: 'c', d: 'c' })[m])) : h); });
      if (door) {
        const a = 9, cx = 15.5; for (y = 0; y < 14; y++) for (x = Math.ceil(cx - 14 + 0); x <= cx + 14; x++) if (Math.abs(x - cx) < 13) px.shadeAt(x + 3, y1 - 6 + y);
        lay(px, q => { for (y = 34; y < base; y++) for (x = 4; x < 28; x++) { if (Math.abs(x - cx) > (y - 32) * 0.92) continue; if (wood) q.set(x, y, x % 4 === 3 ? 'b' : x % 4 === 0 ? 'e' : 'd'); else q.set(x, y, y % 4 === 3 ? '4' : B.mod(x + (Math.floor(y / 4) & 1) * 3, 7) === 0 ? '4' : x > 24 ? '3' : y % 4 === 0 ? '1' : '2'); } if (wood) q.shade(5, 46, 23, 3); });
        if (wood) { [[5, 'edc'], [24, 'dcb']].forEach(([b, t]) => { for (y = 52; y < base; y++) for (i = 0; i < 3; i++) px.set(b + i, y, (y - 52) % 9 === 4 ? c[i] : (y - 52) % 9 === 5 ? c[Math.min(2, i + 1)] : t[i]); }); }
        px.door(a, base - 28, 14, 27, { arch: 1, ramp: wood ? 'dcb' : ['srq', 'onm', 'HFD', 'xvt'][(o.b && o.b.town || 0) % 4], frame: wood ? 'edb' : '134', lit: night, step: false }); px.rect(a - 2, base - 1, 18, 1, '1').rect(a - 3, base, 20, 2, '2').rect(a - 3, base + 1, 20, 1, '4');
        lay(px, q => { q.disc(cx, 45, 4.4, c[1]).disc(cx - 0.5, 44.5, 3.2, c[0]); q.stamp(12, 41, SUN); }); if (night) shine(px, cx, 60, 6);
        lay(px, q => { for (y = 0; y < 17; y++) { const h = Math.round(y * 0.92); for (i = 0; i < 4; i++) { q.set(cx - 0.5 - h - i + 1, 30 + y, cold ? (i > 1 ? 'w' : 'O') : (wood ? 'dEec' : 'tJtV')[i]).set(cx + 0.5 + h + i - 1, 30 + y, cold ? (i > 1 ? 'w' : '1') : wood ? 'bcdb'[i] : 'aWtV'[i]); } } q.rect(cx - 1.5, 27, 4, 3, wood ? 'e' : '1').rect(cx - 0.5, 23, 2, 4, wood ? 'd' : 'x').set(cx + 0.5, 24, wood ? 'b' : 'u'); });
      }
      if (o.raw) return; sod(px, o, X, door ? 7 : W, H - 1, 0.5, 5); if (door) sod(px, o, X + 24, 7, H - 1, 0.7, 5, 25);
    };
  }

  /* ================================================================ steps into the water. d (state & 3): which way they lead, 0 toward us, 1 away from us, 2 to the left, 3 to the right; 4 and 8: the first and the last piece, with a low wall and a pot of flowers */
  function stepAt(o, x, y, f) {
    const d = (o.state || 0) & 3, a = d === 0 ? y : d === 1 ? 31 - y : d === 2 ? 31 - x : x, b = (d < 2 ? x : y) + (o.b ? (d < 2 ? o.b.x : o.b.y) * 16 : 0), cold = o.season === 3; if (a < 11) { const r = Math.floor(a / 6), u = B.mod(b + (r & 1) * 5, 11), id = Math.floor((b + (r & 1) * 5) / 11), v = a % 6, h = hash(id, r, 3); return cold && noise(b / 5, a / 3, 7) > 0.55 ? 'w' : v === 5 || u === 10 ? '4' : v === 0 || u === 0 ? '1' : h < 0.25 ? '3' : h > 0.85 ? '1' : '2'; }
    const n = Math.floor((a - 11) / 5), v = (a - 11) % 5, joint = B.mod(b + n * 7, 17) === 0, lap = f === undefined ? 0 : Math.round(1.6 * Math.sin((f / 8 + b / 34) * TAU)), wet = a - lap > 23;
    /* toward us one sees the front of every step, away from us only its tread */
    const front = d === 0 ? (v < 2 ? 0 : 1) : d === 1 ? (v < 1 ? 1 : 0) : v < 1 ? 1 : 0; let c = joint ? '4' : front ? (d === 0 ? (v === 4 ? '5' : v === 2 ? '3' : '4') : '4') : v === (d === 0 ? 0 : 4) ? 'w' : hash(b >> 3, n, 5) < 0.3 ? '2' : '1'; if (cold && !front && !wet && noise(b / 4, n, 9) > 0.4) c = 'w';
    if (!wet) return a - lap > 21 ? (front ? '5' : '3') : c; if (a - lap < 25) return B.mod(b + (f || 0), 7) < 5 ? 'w' : 'O'; if (n >= 4 && hash(b >> 1, a, 6) < 0.4) return null; return front ? (n > 3 ? 'l' : 'm') : B.mod(b * 2 + a * 3 + (f || 0) * 3, 23) < 3 ? 'O' : n > 3 ? 'm' : 'n';
  }
  function steps(px, o, f) {
    const s = o.state || 0, d = s & 3, done = o.raw ? o.done : 1; size(px, 32, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const a = d === 0 ? y : d === 1 ? 31 - y : d === 2 ? 31 - x : x; if (a / 32 > done * 1.05) { if (o.raw && a < 18 && noise(x / 4, y / 3, 13) > 0.3) px.set(x, y, noise(x / 4, y / 3, 13) > 0.66 ? 'R' : 'T'); continue; } const c = stepAt(o, x, y, f); if (c) px.set(x, y, c); }
    if (done >= 1) [[4, 0], [8, 1]].forEach(([bit, k]) => { if (!(s & bit)) return; lay(px, p => { const cold = o.season === 3, at = k ? 25 : 1; if (d < 2) { for (let y = d ? 9 : 4; y < (d ? 31 : 26); y++) for (let x = 0; x < 6; x++) p.set(at + x, y, x === 5 ? '4' : y % 9 === (d ? 8 : 7) ? '4' : x === 0 ? 'w' : cold && x < 4 ? 'w' : x > 3 ? '2' : '1'); for (let x = 0; x < 6; x++) for (let j = 0; j < 4; j++) p.set(at + x, (d ? 27 : 26) + j, j === 3 ? '5' : x === 5 ? '5' : x === 0 ? '2' : '3'); } else { const y0 = k ? 21 : 2, a0 = d === 2 ? 5 : 1; for (let x = 0; x < 26; x++) for (let j = 0; j < 9; j++) p.set(a0 + x, y0 + j, j < 4 ? (j === 0 ? 'w' : x % 9 === 8 ? '4' : cold ? 'w' : '1') : j === 4 ? '2' : j === 8 ? '5' : x % 9 === 8 ? '5' : x % 9 === 0 ? '2' : '3'); } });
      const [x, y] = d < 2 ? [k ? 24 : 0, d ? 22 : 0] : [d === 2 ? 22 : 1, k ? 15 : -3]; lay(px, p => { p.stamp(x, y + 5, ['tJJttW..', '.VWWWV..', '.JtttW..', '.JttWV..', '..tWV...']); p.stamp(x, y, [[['..Cx.B..', '.iBCiCi.', 'hiihhigh', '.hghhg..', '........']], [['..r..x..', '.irxiri.', 'hiihhigh', '.hghhg..', '........']], [['..v..u..', '.exuevu.', 'dedcdecd', '.cdccd..', '........']], [['...w....', '..wwO...', '.whgwg..', 'whghgfw.', '........']]][o.season][0]); }); });
    if (o.raw && done < 0.8) lay(px, p => p.stamp(12, 1, ['1111111', '1222223', '1222234', '4444445'])); return px;
  }
  /* ================================================================ all of them. Their names begin with w_, so that every one is drawn for its own building and in its own size */
  const flag = (x, y) => ({ x, y, w: 14, h: 13, n: 8, ms: 150, draw(px, f) { px.flag(0, 4, 11, 6, f, 8, FLAG); } }), torch = (x, y) => ({ x, y, w: 5, h: 8, n: 4, ms: 110, when: 'night', draw(px, f) { px.stamp(0, 2, TORCH[f]); } });
  const bowl = (x, y) => ({ x, y, w: 14, h: 15, n: 8, ms: 105, when: 'night', draw(px, f) { G._.blaze(px, 6, 13, 9, 9, f, 8, 3, 1); } });
  /* Somebody small with wings comes by, looks around, pecks at something and is gone again. t: back, wing, breast, belly. One piece in four has such a friend. */
  const PERCH = [['...aa.', '..akav', '.bacc.', 'bbad..', 'a.d...', '..i.i.'], ['......', '......', 'a.aaa.', 'bbadka', '.bdccv', '..i.i.'], ['..aa..', '.vkaa.', '..ccab', '...dbb', '....da', '..i.i.'], ['b....b', 'bb..bb', '.baab.', '.aakav', '..dc..', '......']];
  const guest = (x, y, t) => ({ x, y, w: 10, h: 11, n: 24, ms: 300, when: q => !q.night, draw(px, f, o) {
    if (kind(o) !== 1 || f > 10) return; const c = t[0] === 'w' ? { a: '1', b: '2', c: 'w', d: 'w', v: 'u', i: 's', k: 'k' } : { a: 'c', b: 'b', c: 'r', d: 'E', v: 'v', i: 'b', k: 'k' }, l = PERCH[f === 0 || f === 10 ? 3 : f === 3 || f === 7 ? 2 : f === 5 || f === 6 ? 1 : 0].map(r => r.replace(/[abcdvik]/g, q => c[q])); lay(px, q => q.stamp(2, f === 0 || f === 10 ? 1 : 4, l)); } });
  const topFlag = (x, y) => ({ x, y, w: 16, h: 14, n: 8, ms: 150, draw(px, f, o) { if (o.state >= 8) px.flag(0, 4, 13, 7, f, 8, ['pqrsS', 'aVuvx', 'lmnoO', 'fDFHO'][kind(o)]); } });
  /* Whoever keeps watch up there: walks to one side, looks out for a long time, and back. Only what is seen above the rail, h high, and between the columns. */
  const watcher = (h, columns) => ({ x: 9, y: 32, w: 27, h, n: 24, ms: 260, draw(px, f, o) {
    if (!(o.state >= 8)) return; const at = [0, 1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0][f], go = f < 6 || (f > 12 && f < 18), q = G._.extra(kind(o), { move: go ? 'walk' : 'think', dir: go ? (f < 6 ? 3 : 2) : f < 13 ? 3 : 0, frame: f & 7 }); px.blit(q, 8 + Math.round(at * 1.7) - q.fx, 31 - q.fy);
    columns.forEach(c => { for (let y = 0; y < h; y++) for (let x = c - 9; x < c - 4; x++) px.set(x, y, '.'); }); } });
  /* A bay of the hall and what moves on it: the door, a banner beside it, whoever sits behind the windows, the smoke at the far end. */
  const bay = (wood, door) => ({ sw: 32, sh: 92, draw: hall(wood, door), rise: { step: 4 }, lights: door ? [[15, 72, 2.6]] : [[9, 74, 1.7], [23, 74, 1.7]], parts: door ? [
    { x: 9, y: 61, w: 15, h: 28, n: 4, when: 'door', draw(px, f, o) { px.door(0, 0, 14, 27, { arch: 1, ramp: wood ? 'dcb' : 'srq', frame: wood ? 'edb' : '134', lit: o.night, step: false, open: f }); } },
    { x: 0, y: 63, w: 8, h: 22, n: 10, ms: 210, draw(px, f, o) { const c = ['srqpp', 'onmll', 'xvutV', 'HFDff'][kind(o)]; for (let j = 0; j < 17; j++) { const a = Math.round(0.8 * Math.sin((f / 10 - j / 12) * TAU) * j / 16); for (let i = 0; i < 4; i++) if (j < 15 || (i !== 1 && i !== 2)) px.set(2 + i + a, 3 + j, j === 5 || j === 6 ? 'x' : c[clamp(i + (Math.sin((f / 10 - j / 12) * TAU) > 0.4 ? 0 : 1) - 1, 0, 3)]); } px.contour().rect(1, 2, 6, 1, 'e').set(1, 2, 'x').set(6, 2, 'c'); } }
  ] : [
    { x: 0, y: 66, w: 32, h: 16, n: 16, ms: 210, when: 'home', draw(px, f, o) { const s = o.state & 3, y = wood ? 2 : 1, h = wood ? 8 : 14; (s === 0 ? [18] : s === 2 ? [5] : [4, 19]).forEach((x, k) => { const at = wood ? x + 1 : x, w = wood ? 7 : 9; px.somebody(at, y, w, h, (f + k * 5) % 16, 16, o.night, 2 + k + s); px.rect(x + 4, y, 1, h, wood ? 'c' : '2').rect(at, y + (wood ? 4 : 6), w, 1, wood ? 'c' : '2'); }); } },
    { x: 0, y: -16, w: 32, h: 24, n: 12, ms: 190, when: 'home', draw(px, f, o) { if ((o.state & 3) === 2) px.smoke(wood ? 10 : 19, 20, f, 12, { puffs: 4, high: 18, far: 9, size: 2.4 }); } }
  ] });
  const ART = {
    w_stone: { draw: stoneWall, parts: [guest(4, -4, 'wwOO')] }, w_stoneside: { draw: stoneSide, rise: { side: 1 } }, w_stonepost: { draw: stonePost }, w_way: { draw: sideGate, rise: 0 },
    w_gatepost: { draw: (px, o) => stonePost(px, o, 1), lights: [[13, 76, 2]], parts: [flag(14, 0), torch(11, 71)] }, w_gatelow: { draw: (px, o) => stonePost(px, o, 2), lights: [[13, 38, 2]], parts: [flag(14, 0), torch(11, 33)] },
    w_paving: { draw: paving, rise: 0 },
    w_fountain: { sw: 44, sh: 68, draw: (px, o) => fountain(px, o, 0), rise: 0, parts: [{ x: 0, y: 0, w: 44, h: 68, n: 8, ms: 95, when: q => q.season !== 3, draw(px, f, o) { if (o.state >= 8) fountain(px, o, f, true); } }] },
    w_flowerbed: { sw: 37, sh: 30, draw: flowerbed, rise: 0, parts: [{ x: 0, y: 0, w: 37, h: 30, n: 8, ms: 230, when: q => q.season !== 3, draw(px, f, o) { bedFlowers(px, o, LOOSE, GAIT[f]);  } }, { x: 0, y: -8, w: 37, h: 26, n: 24, ms: 130, when: q => !q.night && q.season < 2, draw(px, f, o) { flutter(px, f, 24, 18, 12, 13, 6, (o.state || 0)); } }] },
    w_seat: { sw: 42, sh: 52, draw: seat, rise: 0, parts: [{ x: 11, y: 29, w: 12, h: 8, n: 16, ms: 340, when: q => !q.night, draw(px, f, o) { if (kind(o) !== 3) lay(px, q => { q.stamp(1, 1, CATNAP[f > 11 && f < 15 ? 2 : f % 6 < 3 ? 0 : 1]); if (kind(o) === 1) q.swap({ d: '2', e: '1', c: '3' }); if (kind(o) === 2) q.swap({ d: 'J', e: 'S', c: 't' }); }); } }, { x: 0, y: 0, w: 42, h: 30, n: 24, ms: 140, when: q => !q.night && q.season < 2, draw(px, f, o) { flutter(px, f, 24, 20, 13, 14, 6, kind(o) + 1); } }] },
    w_torch: { sw: 18, sh: 46, frames: 8, ms: 105, draw: torchPost, rise: 0, lights: [[8, 9, 2.6]] },
    w_sapling: { sw: 25, sh: 44, draw: sapling, rise: 0, parts: [{ x: 0, y: 0, w: 25, h: 30, n: 12, ms: 170, when: q => q.season !== 3, draw(px, f, o) { if (wind[f]) crownOf(px, o, wind[f]); } }] },
    w_marker: { sw: 22, sh: 38, draw: marker, rise: { free: 1 }, parts: [{ x: 14, y: 22, w: 8, h: 13, n: 8, ms: 170, draw(px, f, o) { const k = kind(o); if (k !== 0 && k !== 3) return; const c = k ? 'onm' : 'srq'; for (let j = 0; j < 9; j++) { const a = Math.round(1 + 1.4 * Math.sin((f / 8 - j / 9) * TAU) * j / 8 + j * 0.22); px.set(a, j, c[j & 1 ? 1 : 0]).set(a + 1, j, c[1]).set(a + 2, j, c[2]); } } }] },
    w_milestone: { sw: 20, sh: 32, draw: milestone, rise: { free: 1 }, parts: [{ x: 1, y: 1, w: 18, h: 28, n: 24, ms: 900, when: q => q.season !== 3, draw(px, f, o) { const k = kind(o); if (k === 2) return; if (f < 9) lay(px, q => q.stamp(1 + f, 20, SNAIL)); } }] },
    w_basin: { sw: 42, sh: 44, draw: (px, o) => basin(px, o, 0), rise: 0, parts: [{ x: 0, y: 0, w: 42, h: 44, n: 8, ms: 150, when: q => q.season !== 3, draw(px, f, o) { if (o.state >= 8) basin(px, o, f, !o.night); } }, { x: 6, y: 8, w: 14, h: 12, n: 8, ms: 150, when: q => q.season !== 3 && !q.night, draw(px, f) { const up = f % 4 < 2; lay(px, q => q.stamp(3, 4, up ? ['.b.nn.b', '.bnkn..', 'vnnnbb.', '.wwnnb.'] : ['..nn...', '.nkn..b', 'vnnnnb.', '.wwnnb.'])); [[1, 3], [11, 2], [0, 6], [12, 5]].forEach(([x, y], i) => { const a = (f + i * 2) % 8; if (a < 4) px.set(x + (i & 1 ? a >> 1 : -(a >> 1)) + 1, y + a - 1, a < 2 ? 'w' : 'O'); }); } }] },
    w_towers: { sw: 44, sh: 110, draw: tower(false), rise: 0, lights: [[22, 45, 2]], parts: [topFlag(23, 0), watcher(12, [8, 31])] }, w_towerw: { sw: 44, sh: 110, draw: tower(true), rise: 0, lights: [[22, 42, 2]], parts: [topFlag(23, 0), watcher(10, [])] },
    w_monument: { sw: 42, sh: 90, draw: monument, rise: 0, parts: [{ x: 9, y: 0, w: 22, h: 18, n: 24, ms: 120, draw(px, f, o) { if (!(o.state >= 8)) return; px.star(10, 8, f - 2).star(6, 12, f - 13); if (f > 4 && f < 9) px.set(9 + f - 5, 6 + f - 5, 'w').set(8 + f - 5, 7 + f - 5, 'X'); } }] }, w_figurew: { sw: 40, sh: 56, draw: figure('w'), rise: 0, parts: [guest(17, 2, 'ccrr')] }, w_figures: { sw: 40, sh: 56, draw: figure('s'), rise: 0, parts: [guest(17, 2, 'wwOO')] },
    w_hallw: bay(true, false), w_halls: bay(false, false), w_halldoorw: bay(true, true), w_halldoors: bay(false, true), w_steps: { sw: 32, sh: 32, draw: (px, o) => steps(px, o), rise: 0, parts: [{ x: 0, y: 0, w: 32, h: 32, n: 8, ms: 210, draw(px, f, o) { const d = (o.state || 0) & 3; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const a = d === 0 ? y : d === 1 ? 31 - y : d === 2 ? 31 - x : x; if (a < 20) continue; if (d < 2 && ((o.state & 4 && x < 8) || (o.state & 8 && x > 23)) || d > 1 && ((o.state & 4 && y < 12) || (o.state & 8 && y > 19))) continue; const c = stepAt(o, x, y, f); if (c) px.set(x, y, c); } } }] },
    w_stonegate: { draw: stoneGate }, w_wood: { draw: woodWall, rise: 0, parts: [guest(6, 5, 'ccrr')] }, w_woodside: { draw: woodSide, rise: 0 }, w_woodpost: { draw: woodPost, rise: { free: 1 } },
    w_carved: { draw: (px, o) => woodPost(px, o, 1), rise: 0, lights: [[8, 5, 2.4]], parts: [bowl(2, -8)] }, w_carvedlow: { draw: (px, o) => woodPost(px, o, 2), rise: 0, lights: [[8, 3, 2]], parts: [bowl(2, -10)] },
    w_woodgate: { draw: woodGate, lights: [[20, 38, 2.2]], parts: [{ x: 15, y: 31, w: 10, h: 12, n: 8, ms: 220, draw(px, f, o) { const s = [0, 0, 1, 1, 1, 0, 0, -1][f]; px.set(4, 0, 'I').set(5, 0, 'I').set(4 + (s > 0 ? 1 : 0), 1, 'I'); lay(px, q => q.stamp(3 + s, 2, o.night ? ['.44.', '4333', 'IxXI', 'IXwI', 'IvxI', '4555'] : ['.44.', '4333', 'I2oI', 'IonI', 'InmI', '4555'])); } }] }
  };
  Object.keys(ART).forEach(k => G.defBuild(k, Object.assign({ sw: 32, sh: 32, line: false, snow: false }, ART[k])));
  /* Does the gate beside a tower lead to the side? */
  const sides = new Map(); let sidesOf = null, sidesN = -1;
  function toSide(b) {
    const l = G.S && G.S.builds; if (!l) return false; if (sidesOf !== l || sidesN !== l.length) { sides.clear(); sidesOf = l; sidesN = l.length; }
    let s = sides.get(b.id); if (s === undefined) sides.set(b.id, s = l.some(q => q.x === b.x && q.h > q.w && (q.y + q.h === b.y || q.y === b.y + 1) && /^gate_/.test(q.k === 'site' ? q.what : q.k))); return s;
  }
  /* Which bay of a hall has the door? */
  const doors = new Map(); let doorsOf = null, doorsN = -1;
  function withDoor(b) { const l = G.S && G.S.builds; if (!l) return hasDoor(b); if (doorsOf !== l || doorsN !== l.length) { doors.clear(); doorsOf = l; doorsN = l.length; } let s = doors.get(b.id); if (s === undefined) doors.set(b.id, s = hasDoor(b)); return s; }
  const site = G.art.builds.site, plain = site.draw, before = G._.buildLook;
  G._.buildLook = b => { const k = b.k; if (k === 'hall_w' || k === 'hall_s') return (withDoor(b) ? 'w_halldoor' : 'w_hall') + k.slice(5); if (k === 'post_s') return b.state === 1 ? (toSide(b) ? 'w_gatelow' : 'w_gatepost') : 'w_stonepost'; if (k === 'post_w') return b.state === 1 ? (toSide(b) ? 'w_carvedlow' : 'w_carved') : 'w_woodpost'; return before(b); };
  site.draw = (px, o) => { const b = o.b || { w: o.w, h: o.h }, k = G.PART && G.PART[o.what] ? G._.buildLook(Object.assign({}, b, { k: o.what })) : null; if (!k || !ART[k]) { plain(px, o); return; } const a = ART[k], q = Object.assign({}, o, { raw: 1, night: false, wood: /_w\d?$/.test(o.what) }); a.draw(px, q); if (a.rise !== 0) rise(px, q, a.rise); };
})();
