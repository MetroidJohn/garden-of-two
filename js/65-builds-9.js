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
