/* Garden of Two — buildings, part 13: the places people think of once there is a climate, a law, a flood and a neighbor to write to (design/MORE.md).
   A ring to settle it in, a cistern, a dike, a house on stilts, a law stone, a tree nursery, a treadwheel crane, a fish pond, a storm cellar, an ice house, a town hall, a post house,
   a greenhouse, a fire pump, a courthouse, a dam, a siren, a weather radar and a recycling yard. Each one does its own outline and its own snow. */
(function () {
  'use strict';
  var hash = G.hash;

  /* ================================================================ shared helpers */
  function tone(ramp, n) { n = Math.round(n); return ramp.charAt(n < 0 ? 0 : n >= ramp.length ? ramp.length - 1 : n); }
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  /* One thing on its own sheet, with snow on it and a dark line around it, laid over the picture. */
  function layer(px, o, snow, draw, line) { var p = new G.Px(px.w, px.h); draw(p); if (snow && o.season === 3) p.snow(snow); px.blit(line === 0 ? p : p.outline(line), 0, 0); }
  function kind(o) { return Math.max(0, Math.min(3, Math.floor(o.v * 4))); }                              // which of four versions this one is
  function wave(x, step, s) { var i = Math.floor(x / step), f = x / step - i; f = f * f * (3 - 2 * f); return hash(i, 0, s) * (1 - f) + hash(i + 1, 0, s) * f; }
  /* Grass and earth, or snow, where something meets the ground. */
  function foot(px, o, x0, w, y, seed) { area(px, x0, y, w, 3, function (x, y1) { var r = hash(x >> 1, y1, seed || 4); if (px.get(x, y1) !== '.' || (y1 === y + 2 && r < 0.4)) return null; return o.season === 3 ? (r < 0.5 ? 'w' : r < 0.8 ? 'O' : null) : r < 0.24 ? (o.season === 2 ? 'd' : 'h') : r < 0.45 ? (o.season === 2 ? 'c' : 'g') : r < 0.72 ? 'b' : null; }); }

  /* ---- materials: (x, y, level) names the color of one pixel; level 0 stands in the light, 1 is plain, 2 in shade, 3 in deep shade ---- */
  function bond(set, bw) {                                                    // bricks: for each level a plain one, the joint, the odd lighter one
    return function (x, y, lev) {
      var row = Math.floor(y / 3), sx = x + (row & 1 ? bw >> 1 : 0) + bw * 90, j = y - row * 3, c = set[Math.min(3, Math.round(lev))];
      return j === 2 || sx % bw === bw - 1 ? c.charAt(1) : c.charAt(hash(Math.floor(sx / bw), row, 3) < 0.15 ? 2 : 0);
    };
  }
  var brick = bond(['ute', 'tbu', 'bat', 'aKb'], 5);
  function ashlar(ramp, bw, bh) {                                             // dressed stone in courses
    return function (x, y, lev) {
      var row = Math.floor(y / bh), sx = x + (row & 1 ? bw >> 1 : 0) + bw * 90, j = y - row * bh, h = hash(Math.floor(sx / bw), row, 4);
      return tone(ramp, lev + (j === bh - 1 || sx % bw === bw - 1 ? 1 : h > 0.86 ? 0.6 : j === 0 && h < 0.4 ? -1 : 0));
    };
  }
  function plaster(ramp) { return function (x, y, lev) { return tone(ramp, lev + (hash(x >> 1, y >> 1, 6) < 0.06 ? 1 : 0)); }; }
  function pantile(ramp) {                                                    // rows of little rounded clay tiles
    return function (x, y, lev) { var i = (x + 400) % 4, j = ((y % 4) + 4) % 4; return tone(ramp, lev - 1 + (i === 0 ? 1 : i === 3 ? 3 : 2) + (j === 3 ? 1 : j === 0 && i < 2 ? -1 : 0)); };
  }
  function slate(ramp, tw, th) {
    return function (x, y, lev) { var row = Math.floor(y / th), sx = x + (row & 1 ? tw >> 1 : 0) + tw * 90, j = y - row * th; return tone(ramp, lev - 1 + (j === th - 1 || sx % tw === tw - 1 ? 3 : j === 0 && hash(Math.floor(sx / tw), row, 3) < 0.45 ? 1 : 2)); };
  }
  function thatch(x, y, lev) {
    var d = y + Math.floor(hash(x, 0, 5) * 3) + 70, row = Math.floor(d / 6);
    return tone('EEedcb', lev + [0, 1, 1, 2, 3, 3][d % 6] + (hash(x, row, 9) < 0.3 ? 1 : 0) - (hash(x, row, 11) < 0.12 ? 1 : 0));
  }
  function boards(ramp, bw) { return function (x, y, lev) { var i = (x + 400) % bw; return tone(ramp, lev + (i === bw - 1 ? 2 : i === 0 ? 0 : hash(x, y >> 2, 8) < 0.16 ? 2 : 1)); }; }        // upright
  function planks(ramp, bh) { return function (x, y, lev) { var j = ((y % bh) + bh) % bh, row = Math.floor(y / bh); return tone(ramp, lev + (j === bh - 1 ? 2 : j === 0 ? 0 : 1) + (hash(x >> 3, row, 8) < 0.22 ? 1 : 0)); }; }       // lying

  /* ---- shapes ---- */
  /* A flat front wall: shade under the eave, light down the left edge, shade towards the right. */
  function wall(px, x, y, w, h, mat, eave) { area(px, x, y, w, h, function (i, j) { return mat(i, j, j - y < eave - 1 ? 3 : j - y < eave || i - x >= w - 4 ? 2 : i - x < 2 ? 0 : 1); }); }
  /* A roof seen from the front: half(t) is half its width as t runs from 0 at the ridge to 1 at the eave. lie: how much of it is under snow in winter, or 0. */
  function roof(px, o, cx, y0, y1, half, mat, lie) {
    area(px, 0, y0, px.w, y1 - y0 + 1, function (x, y) {
      var a = half((y - y0) / (y1 - y0)), d = x - cx, low = lie && o.season === 3 ? y0 + (y1 - y0) * (lie - 0.2 + 0.4 * wave(x, 5, 10 + lie * 9)) : -99;
      if (Math.abs(d) > a) return null; if (y <= low) return y > low - 1 || d > a - 4 ? 'O' : 'w';
      return mat(x, y - y0, y <= low + 1 ? 3 : d < -a + 3 ? 0 : d > a - 5 ? 2 : 1);
    });
  }
  /* Glass: sky with a slanting glint by day, lamplight at night. arch cuts the upper corners. */
  function pane(px, x, y, w, h, night, arch) {
    area(px, x, y, w, h, function (i, j) { var u = i - x, v = j - y; if (arch && v < arch && (u < arch - v || u > w - 1 - arch + v)) return null; if (night) return v > h * 0.7 ? 'v' : u + v < 3 ? 'X' : 'x'; return (u + v) % 8 < 2 ? 'O' : (u + v) % 8 < 4 ? 'o' : v > h * 0.6 ? 'm' : 'n'; });
  }
  /* Is (x, y) inside an opening with a round top? */
  function arched(x, y, x0, y0, w, h) { var r = w / 2, u = x + 0.5 - x0 - r, v = r - (y - y0) - 0.5; return x >= x0 && x < x0 + w && y >= y0 && y < y0 + h && (v <= 0 || u * u + v * v <= r * r + 0.3); }
  function opening(px, x0, y0, w, h, paint) { area(px, x0, y0, w, h, function (x, y) { return arched(x, y, x0, y0, w, h) ? paint(x, y) : null; }); }
  function door(px, x, y, w, h, ramp, leaves) {
    var mid = x + (w >> 1), y1 = y + (h >> 1) + 1;
    area(px, x, y, w, h, function (i, j) { return leaves === 2 && (i === mid || i === mid - 1) ? ramp.charAt(i === mid ? 0 : 3) : ramp.charAt(i === x ? 0 : i === x + w - 1 || (i - x) % 3 === 2 ? 2 : 1); });
    if (leaves === 2) px.set(mid - 2, y1, 'x').set(mid + 1, y1, 'v'); else px.set(x + w - 2, y1, 'x');
  }
  function pole(px, x, y, w, h, ramp) { area(px, x, y, w, h, function (i) { return tone(ramp, (i - x) * (ramp.length - 1) / Math.max(1, w - 1)); }); }
  /* A clipped shrub that keeps the seasons: blossom, green, gold, snow. */
  function bush(px, cx, cy, rx, ry, season, seed) {
    var ramp = ['jjihg', 'jihgf', 'xvutb', 'hhggf'][season];
    area(px, Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(rx * 2) + 2, Math.ceil(ry * 2) + 2, function (x, y) {
      var u = (x - cx) / rx, v = (y - cy) / ry, h = hash(x, y, seed); if (u * u + v * v > 1.05) return null; if (season === 3 && v < -0.4) return v < -0.7 ? 'w' : 'O'; if (season === 0 && h > 0.86) return u + v < 0 ? 'w' : 'B';
      return tone(ramp, 2 + (u + v) * 1.3 + (h < 0.16 ? -1 : h > 0.84 ? 1 : 0));
    });
  }
  /* A lamp in a small cage. */
  function lamp(px, x, y, night) { px.rect(x, y, 3, 1, '5').rect(x, y + 1, 3, 3, night ? 'x' : 'o').set(x, y + 1, night ? 'X' : 'O').set(x + 1, y + 2, night ? 'w' : 'n').rect(x, y + 4, 3, 1, '4'); }
  function build(id, sw, sh, def, draw) { G.defBuild(id, Object.assign({ sw: sw, sh: sh, line: false, snow: false }, def, { draw: draw })); }

  /* ================================================================ town hall: an arcade below, the great room with its tall windows above, a bell on the roof for calling everybody */
  build('town_hall', 52, 76, { frames: 2, lights: [[11, 50, 1.6], [40, 50, 1.6], [25, 64, 2.2]] }, function (px, o) {
    var n = kind(o), night = o.night, f = o.frame & 1, x, cloth = ['srqp', 'onml', 'HFDf', 'xvut'][n], cream = plaster('wEEed');
    layer(px, o, 0, function (p) {                                            // the flag
      p.rect(25, 1, 1, 11, 'e').rect(26, 1, 1, 11, 'c'); p.set(25, 0, 'x');
      area(p, 27, 2, 11, 6, function (i, j) { var s = Math.round(Math.sin((i - 27) / 2.2 + f * 2.6) * 0.9), v = j - 2 - s; return v < 0 || v > 4 || (i > 35 && (v === 2 || i > 36)) ? null : tone(cloth, 1 + (Math.sin((i - 27) / 2.2 + f * 2.6 + 1) < -0.3 ? 1 : 0) - (v === 0 ? 1 : 0)); });
    });
    layer(px, o, 0, function (p) {                                            // the bell under its little roof
      p.rect(18, 27, 16, 4, '1').rect(18, 27, 16, 1, 'w').rect(31, 28, 3, 3, '2'); area(p, 20, 17, 12, 10, function (i, j) { return arched(i, j, 22, 18, 8, 12) ? (j > 24 ? 'b' : 'a') : i < 22 ? 'w' : i > 29 ? '2' : '1'; });
      p.stamp(23, 19, ['..cb..', '.xvvu.', '.xvuu.', 'xXvuut', '..tb..']); roof(p, o, 25.5, 10, 17, function (t) { return 0.6 + t * 7.4; }, slate('HFDf', 4, 3), 0.75);
    });
    layer(px, o, 0, function (p) { roof(p, o, 25.5, 29, 43, function (t) { return 16.5 + 8 * t; }, pantile('SsrqpK'), 0.62); if (o.season !== 3) p.rect(9, 29, 34, 1, 's'); p.rect(1, 43, 50, 1, 'p'); });
    [10, 36].forEach(function (d) {                                           // two small windows in the roof
      layer(px, o, 0, function (p) { for (var j = 0; j < 4; j++) p.rect(d + 2 - j, 31 + j, 2 + j * 2, 1, o.season === 3 ? 'w' : j ? 'r' : 's').set(d + 3 + j, 31 + j, o.season === 3 ? 'O' : 'p'); p.rect(d, 35, 6, 5, 'E').rect(d + 5, 35, 1, 5, 'd'); pane(p, d + 1, 35, 4, 4, night); });
    });
    layer(px, o, 0, function (p) {
      wall(p, 4, 44, 44, 28, cream, 3); p.rect(3, 43, 46, 1, 'w').rect(3, 44, 46, 1, '2');
      for (x = 45; x < 72; x += 4) p.rect(4, x, 3, 2, 'w').rect(4, x + 2, 2, 2, '1').rect(45, x, 3, 2, '1').rect(46, x + 2, 2, 2, '2');                // cut stones at the corners
      [9, 16, 31, 38].forEach(function (w) { p.rect(w - 1, 46, 6, 11, 'd').rect(w - 1, 46, 6, 1, 'e'); pane(p, w, 47, 4, 9, night, 1); p.rect(w, 51, 4, 1, 'b').rect(w - 1, 56, 6, 1, o.season === 3 ? 'w' : '1').rect(w - 1, 57, 6, 1, 'd'); });
      p.rect(4, 58, 44, 1, 'w').rect(4, 59, 44, 1, '2');
      [[7, 11], [34, 11]].forEach(function (q) {                              // the arcade, with market light behind it
        area(p, q[0] - 1, 60, q[1] + 2, 12, function (i, j) { return arched(i, j, q[0] - 1, 60, q[1] + 2, 13) ? '1' : null; });
        opening(p, q[0], 61, q[1], 11, function (i, j) { return night ? (j > 68 ? 't' : (i - q[0]) % 4 === 3 ? 'a' : 'v') : j > 69 ? 'b' : (i - q[0]) % 4 === 3 ? 'K' : 'a'; });
        p.rect(q[0], 68, q[1], 1, 'd').rect(q[0], 69, q[1], 3, 'c').rect(q[0], 71, q[1], 1, 'b'); for (var i = 0; i < 4; i++) p.set(q[0] + 1 + i * 3, 67, 'rviC'[(i + n) % 4]).set(q[0] + 2 + i * 3, 67, 'qujB'[(i + n) % 4]);
      });
    });
    layer(px, o, 0, function (p) {                                            // the way in, and a balcony over it to speak from
      p.rect(20, 58, 12, 14, 'w').rect(30, 58, 2, 14, '2'); opening(p, 21, 60, 10, 12, function (i) { return night ? (i === 25 || i === 26 ? 'a' : 'x') : 'a'; }); door(p, 21, 63, 10, 9, ['dcba', 'srqp', 'onml', 'HFDf'][n], 2);
      p.rect(22, 45, 8, 12, 'd'); pane(p, 23, 46, 6, 11, night, 2); p.rect(25, 46, 2, 11, 'c');
      p.rect(18, 53, 16, 1, 'w').rect(18, 57, 16, 1, 'w').rect(18, 58, 16, 1, '3'); for (x = 18; x < 34; x++) p.rect(x, 54, 1, 3, x % 3 === 0 ? 'w' : x % 3 === 1 ? '2' : 'K'); if (o.season === 3) p.rect(18, 52, 16, 1, 'w');
      p.rect(23, 53, 6, 5, cloth[1]).rect(23, 53, 1, 5, cloth[0]).rect(28, 53, 1, 5, cloth[2]).rect(23, 53, 6, 1, 'v').rect(24, 58, 4, 1, cloth[1]).rect(25, 59, 2, 1, cloth[2]).stamp(24, 54, ['.xv.', 'xXvu', '.vu.']);
    });
    layer(px, o, 0, function (p) { lamp(p, 16, 60, night); lamp(p, 33, 60, night); }, 'a');
    layer(px, o, 1, function (p) { for (x = 0; x < 2; x++) p.rect(17 - x * 2, 71 + x * 2, 18 + x * 4, 1, 'w').rect(17 - x * 2, 72 + x * 2, 18 + x * 4, 1, '3').rect(32 + x * 2, 71 + x * 2, 3, 1, '1'); });
    layer(px, o, 0, function (p) { bush(p, 8, 72, 4, 2.6, o.season, 3); bush(p, 43, 72, 4, 2.6, o.season, 4); }, 'f'); foot(px, o, 3, 46, 73);
  });

  /* ================================================================ courthouse: a high step, columns, a copper dome gone green, and the scales on top for everybody to see */
  build('courthouse', 52, 66, { lights: [[25, 48, 2.2], [8, 46, 1.2], [43, 46, 1.2]] }, function (px, o) {
    var n = kind(o), night = o.night, lime = ashlar('wE1e2d', 7, 4), x;
    layer(px, o, 1, function (p) { p.stamp(18, 1, ['.......xv.......', '.xXvvvvxvvvvvvu.', '..E....xv....E..', '.E.E...xv...E.E.', '.E.E...vu...E.E.', 'xXvvu..vu..xvvut', '.vut...vu...vut.', '......xvvu......']); });
    layer(px, o, 0, function (p) {                                            // the dome and its ring of small windows
      area(p, 12, 9, 28, 14, function (i, j) { var u = (i - 25.5) / 12, v = (22 - j) / 13, d = u * u + v * v, w = Math.sqrt(Math.max(0.02, 1 - v * v)) * 12, rib = [-0.92, -0.6, -0.2, 0.24, 0.63, 0.93].some(function (r) { return Math.round(25.5 + r * w) === i; }); if (d > 1) return null; if (o.season === 3 && v > 0.42 + 0.3 * wave(i, 4, 3)) return v < 0.56 || u > 0.5 ? 'O' : 'w'; return tone('OHHFFDDf', 2.6 + u * 2.6 - v * 1.4 + (rib ? 1.6 : 0)); });
      wall(p, 14, 22, 24, 7, plaster('wE1e2'), 1); p.rect(13, 22, 26, 1, 'w').rect(13, 23, 26, 1, '3'); for (x = 0; x < 5; x++) { opening(p, 16 + x * 4, 24, 3, 5, function () { return night ? 'x' : 'm'; }); if (!night) p.set(16 + x * 4, 26, 'o'); }
    });
    layer(px, o, 0, function (p) {                                            // brick behind the columns, in their shade
      wall(p, 4, 34, 44, 25, brick, 6); area(p, 4, 34, 44, 25, function (i, j) { return p.get(i, j) === 'u' && j < 44 ? 't' : null; });
      [9, 39].forEach(function (w) { p.rect(w - 1, 40, 6, 14, 'e').rect(w + 4, 40, 1, 14, 'd'); pane(p, w, 41, 4, 12, night, 1); p.rect(w, 46, 4, 1, 'a').rect(w - 1, 53, 6, 1, o.season === 3 ? 'w' : 'E'); });
      p.rect(20, 38, 12, 21, 'E').rect(30, 38, 2, 21, 'd').rect(20, 38, 12, 1, 'w'); pane(p, 22, 40, 8, 5, night); p.rect(25, 40, 2, 5, 'a').rect(22, 45, 8, 1, 'b'); door(p, 22, 46, 8, 13, ['HFDf', 'srqp', 'onml', 'dcba'][n], 2); [48, 53].forEach(function (y) { p.rect(23, y, 2, 3, ['F', 'r', 'n', 'd'][n]).rect(27, y, 2, 3, ['D', 'q', 'm', 'c'][n]); });
    });
    [4, 14, 34, 44].forEach(function (c) {                                    // four round columns, two on each side of the door
      layer(px, o, 0, function (p) { p.rect(c, 35, 4, 24, 'w').rect(c + 1, 37, 1, 20, 'E').rect(c + 2, 35, 1, 24, '2').rect(c + 3, 35, 1, 24, '3').rect(c - 1, 34, 6, 2, 'w').rect(c + 3, 34, 2, 2, '2').rect(c - 1, 57, 6, 2, 'w').rect(c + 3, 57, 2, 2, '2'); }, '4');
    });
    layer(px, o, 1, function (p) {                                            // the long beam they carry, and a low wall along the edge of the roof
      area(p, 2, 29, 48, 6, function (i, j) { return j === 29 || j === 31 ? (i > 44 ? '1' : 'w') : j === 30 ? '3' : j === 34 ? (i % 3 === 0 ? 'w' : '2') : lime(i, j, i > 44 ? 2 : 1); }); p.rect(20, 32, 12, 2, 'v').rect(20, 32, 12, 1, 'x').rect(30, 32, 2, 2, 'u');
    });
    layer(px, o, 0, function (p) {                                            // steps
      for (x = 0; x < 3; x++) { p.rect(3 - x, 58 + x * 2, 46 + x * 2, 1, 'w').rect(3 - x, 59 + x * 2, 46 + x * 2, 1, x === 2 ? '4' : '3').rect(44, 58 + x * 2, 5 + x, 1, '1'); if (o.season === 3) area(p, 3 - x, 58 + x * 2, 46 + x * 2, 2, function (i, j) { return (i < 18 || i > 33) && hash(i >> 1, j, 7) < 0.7 ? 'w' : null; }); }
    });
    [1, 46].forEach(function (c) { layer(px, o, 1, function (p) { p.rect(c, 57, 5, 7, '1').rect(c, 57, 5, 1, 'w').rect(c + 3, 58, 2, 6, '3').rect(c + 1, 60, 2, 2, '2'); }); layer(px, o, 0, function (p) { p.rect(c + 1, 53, 3, 3, night ? 'x' : 'E').set(c + 1, 53, night ? 'X' : 'w').set(c + 3, 55, night ? 'v' : 'd').rect(c + 1, 56, 3, 1, 'c').rect(c + 2, 52, 1, 1, 'c'); }); });
    foot(px, o, 1, 50, 63);
  });

  /* ================================================================ post house: letters, parcels and pigeons that know the way home */
  build('post_house', 42, 52, { frames: 4, lights: [[12, 40, 1.8], [27, 40, 1.4]], smoke: [33, 4] }, function (px, o) {
    var n = kind(o), night = o.night, f = o.frame & 3, winter = o.season === 3, x;
    layer(px, o, 1, function (p) { wall(p, 31, 6, 5, 14, brick, 1); p.rect(30, 5, 7, 2, '2').rect(30, 5, 7, 1, '1').rect(32, 5, 3, 1, 'k'); });
    layer(px, o, 0, function (p) { roof(p, o, 20.5, 9, 27, function (t) { return 13 + 7 * t; }, slate(['OonmlK', 'OonmlK', 'HHFDfK', 'SsrqpK'][n], 5, 4), 0.6); if (!winter) p.rect(8, 9, 26, 1, ['o', 'o', 'H', 's'][n]); });
    layer(px, o, 0, function (p) { wall(p, 4, 28, 34, 21, plaster('XxvEud'.slice(0, 0) + 'XEeedc'), 3); [4, 21, 36].forEach(function (b) { p.rect(b, 28, 2, 21, 'c').rect(b + 1, 28, 1, 21, 'b'); }); p.rect(4, 28, 34, 2, 'c').rect(4, 29, 34, 1, 'b').rect(4, 47, 34, 2, '3').rect(4, 47, 34, 1, '1'); });
    layer(px, o, 0, function (p) {                                            // the gable with the pigeon loft
      for (x = 0; x < 11; x++) p.rect(20 - x, 6 + x, 2 + x * 2, 1, 'E'); p.rect(10, 17, 22, 8, 'E').rect(28, 14, 4, 11, 'e').rect(10, 24, 22, 1, 'd');
      for (x = 0; x < 13; x++) { p.rect(20 - x, 4 + x, 2, 2, winter ? 'w' : x % 3 === 2 ? 'b' : 'c').rect(20 + x, 4 + x, 2, 2, winter ? 'O' : 'b'); }
      [[14, 18], [19, 18], [24, 18], [19, 12]].forEach(function (h, i) { opening(p, h[0], h[1], 4, 5, function (a, b) { return night && i === 1 ? 'u' : b > h[1] + 3 ? 'b' : 'a'; }); p.rect(h[0] - 1, h[1] + 5, 6, 1, 'c'); });
      if (!night) { p.stamp(14, 19, ['.w..', 'uw1.', '.w12']); p.stamp(24, 20 - (f === 1 ? 1 : 0), ['..w.', '.1wu', '21w.']); } else p.stamp(24, 21, ['.11.', '1112']);
    });
    if (!night) layer(px, o, 0, function (p) { var y = 1 + (f === 2 ? 1 : 0); p.stamp(14, y + 6, ['.ww..', 'uw1..', '.w112', '.1122']); if (f !== 3) p.stamp(27, 7, ['..23.', '..32u', '4323.', '.43..']); });       // two of them on the roof
    layer(px, o, 0, function (p) { door(p, 25, 34, 8, 13, ['dcba', 'srqp', 'dcba', 'onml'][n], 1); p.rect(24, 33, 10, 1, 'b').rect(24, 33, 1, 14, 'b').rect(33, 33, 1, 14, 'a'); pane(p, 27, 36, 4, 4, night); p.rect(25, 47, 9, 1, '1'); }, 'a');
    layer(px, o, 0, function (p) { p.rect(6, 32, 13, 9, 'b').rect(6, 32, 13, 1, 'd'); pane(p, 7, 33, 11, 7, night); p.rect(12, 33, 1, 7, 'c').rect(5, 41, 15, 2, 'd').rect(5, 41, 15, 1, winter ? 'w' : 'E').rect(5, 43, 15, 1, 'b'); p.stamp(8, 37, ['www', 'w2w', '1r1']).stamp(14, 36, ['.dd', 'ddc', 'dcc', 'dcb']); }, 'a');       // a counter with a flap that opens to the street
    layer(px, o, 0, function (p) { p.rect(34, 30, 6, 1, '4').rect(39, 30, 1, 2, '4'); p.stamp(34, 32, ['.xvv...', 'xX..v..', 'xv..xvu', 'xXvvvvu', '.vvu.vu']); });           // the horn, so that everybody hears it coming
    layer(px, o, 1, function (p) { p.rect(1, 40, 6, 8, 'r').rect(1, 40, 1, 8, 's').rect(5, 40, 2, 8, 'q').rect(1, 39, 6, 1, 's').rect(2, 42, 4, 1, 'k').rect(2, 44, 4, 2, 'w').set(3, 45, '3').set(4, 45, '3').rect(2, 48, 1, 2, '4').rect(5, 48, 1, 2, '5'); });
    layer(px, o, 1, function (p) { p.stamp(32, 42, ['..EeEed..', '.EeeEeed.', '.dddrddc.', '.EeerEed.', '.EeerEedc', '.dccqccbc'].map(function (r) { return r; })).stamp(18, 44, ['.wE.', 'wEed', 'Eeed', 'eeec', '.dc.']); }); foot(px, o, 3, 36, 49);
  });

  /* ================================================================ greenhouse: summer behind glass. In winter it is the only green thing there is */
  var UNDER_GLASS = [
    ['.ih.', 'ihhg', '.irh', 'ihhg', '.hrg', 'ihhh', 'irhg', '.hhr', 'ihrh', '.ihg', 'hrhg', 'ghhg', 'bccb'],                          // tomatoes up a string
    ['..i.', '.iih', 'ihhg', 'hrhg', 'ihhr', 'rrhg', '.hrg', 'ihhg', '.cb.', '.cb.', '.cb.', 'sttb', '.tb.'],                          // coffee
    ['.ii.', 'ihhg', 'ihuh', 'uvhg', 'ihhg', 'hhuv', '.hhg', '..b.', '..b.', '..b.', '..b.', 'sttb', '.tb.'],                          // oranges
    ['.w..', 'www.', '.wiw', '.iww', 'whhw', 'wwhg', '.whw', 'ihww', 'whhg', '.hcg', '..c.', 'bccb', 'cbbc'],                          // cotton
    ['i.b.', 'hibg', 'ihbr', '.hbr', 'ihbu', 'rhbg', 'r.bh', 'uibg', 'hhbr', '.hbr', 'ihbg', 'hhbg', 'bccb'],                          // pepper
    ['....', '....', '....', '..C.', '.Cxi', 'i.Cg', 'xhig', 'vxhh', 'uihg', 'ihhg', 'jihg', 'hijh', 'bccb']];                         // beans and flowers
  build('greenhouse', 52, 44, { lights: [[11, 28, 2.2], [41, 28, 2.2], [25, 28, 2]] }, function (px, o) {
    var night = o.night, winter = o.season === 3, n = kind(o), x, y;
    function sky(p, x0, y0, w, h) { area(p, x0, y0, w, h, function (i, j) { return night ? ((i + j) % 11 < 2 ? 'w' : j > y0 + h * 0.6 ? 'x' : 'X') : (i + j) % 11 < 2 ? 'w' : (i + j) % 11 < 4 ? 'O' : 'o'; }); }
    function plant(p, x0, k, w) {
      var q = G.Px.rows(UNDER_GLASS[(k + n) % 6]), up = o.season === 0 ? 4 : 0; q.d = q.d.map(function (c, i) { return i < up * 4 ? '.' : c; });
      if (o.season === 0) q.swap({ r: 'C', u: 'w', v: 'x', i: 'j', h: 'i', g: 'h' }); if (night) q.swap({ j: 'i', i: 'h', h: 'g', g: 'f', w: 'E' });
      q.d.forEach(function (c, i) { if (c !== '.' && (i & 3) < (w || 4)) p.set(x0 + (i & 3), 24 + (i >> 2), c); });
    }
    if (o.season === 1) layer(px, o, 0, function (p) { [[9, 4], [36, 4]].forEach(function (q) { p.rect(q[0], q[1], 8, 1, 'w').rect(q[0] - 1, q[1] + 1, 8, 2, night ? 'x' : 'O').rect(q[0] - 1, q[1] + 1, 1, 2, 'w').rect(q[0] + 6, q[1] + 1, 1, 2, '1'); }); });          // in summer the vents stand open
    layer(px, o, 0, function (p) {                                            // the slope of the roof, pane beside pane
      area(p, 1, 6, 50, 16, function (i, j) {
        var t = (j - 6) / 15, l = 7 - t * 5, r = 44 + t * 5, u, k, bar, lie = winter && j < 9 + wave(i, 6, 5) * 4; if (i < l || i > r) return null; if (j === 6 || j === 21) return i > 42 ? '1' : 'w'; if (lie) return j > 8 + wave(i, 6, 5) * 4 || i > 42 ? 'O' : 'w';
        for (k = 1, bar = 0; k < 9; k++) { u = l + (r - l) * k / 9; if (Math.round(u) === i) bar = 1; } if (bar || i < l + 1) return 'w'; if (i > r - 1) return '1'; if (j === 13) return 'O';
        if (night) return j > 16 ? 'v' : (i + j * 2) % 17 < 3 ? 'X' : 'x'; return (i + j * 2) % 23 < 3 ? 'w' : (i + j * 2) % 23 < 6 ? 'O' : j > 16 && hash(i >> 1, j >> 1, 7) < 0.6 ? 'H' : j > 14 && hash(i >> 1, j >> 1, 9) < 0.4 ? 'H' : 'o';
      });
    });
    layer(px, o, 0, function (p) {
      sky(p, 3, 23, 46, 14); [4, 9, 14, 34, 39, 44].forEach(function (q, k) { plant(p, q, k); }); for (x = 3; x < 49; x += 5) p.rect(x, 23, 1, 14, x > 40 ? '1' : 'w'); p.rect(3, 22, 46, 1, 'w').rect(3, 23, 46, 1, '2');
      wall(p, 3, 38, 46, 4, brick, 1); p.rect(2, 37, 48, 1, winter ? 'w' : '1').rect(2, 38, 48, 1, '3');
    });
    layer(px, o, 0, function (p) {                                            // the porch
      sky(p, 18, 17, 16, 24); for (y = 0; y < 9; y++) p.rect(25 - y, 8 + y, 2 + y * 2, 1, night ? 'x' : (y & 3) < 2 ? 'O' : 'o'); for (y = 0; y < 10; y++) p.rect(25 - y, 7 + y, 2, 1, 'w').rect(25 + y, 7 + y, 2, 1, winter ? 'O' : '1'); p.rect(17, 17, 18, 1, 'w').rect(17, 18, 18, 1, '2').rect(25, 10, 2, 7, 'w').rect(17, 17, 2, 25, 'w').rect(33, 17, 2, 25, '1').rect(34, 17, 1, 25, '2');
      plant(p, 20, 2); plant(p, 28, 1); p.rect(25, 19, 2, 23, '1').rect(26, 19, 1, 23, '3').rect(19, 26, 14, 1, 'w').rect(24, 19, 1, 23, 'w').rect(27, 19, 1, 23, 'w').rect(19, 36, 14, 6, 'w').rect(20, 37, 4, 4, '1').rect(28, 37, 4, 4, '1').rect(25, 36, 2, 6, '1').rect(26, 36, 1, 6, '3').set(24, 32, 'v').set(27, 32, 'v'); p.rect(25, 4, 2, 3, 'w').set(25, 3, 'x').set(26, 3, 'v');
    });
    layer(px, o, 0, function (p) {                                            // a pot in front, and a can to water it with
      p.rect(4, 39, 4, 1, 's').rect(4, 40, 4, 2, 't').rect(7, 40, 1, 2, 'b'); if (winter) p.rect(4, 38, 4, 1, 'w'); else p.stamp(3, 35, [['.C.B..', 'CxChi.', '.hihhg', '..hg..'], ['..j...', '.ihvh.', 'ivhhrg', '.hrg..']][n & 1]); p.stamp(43, 36, ['.44..', '4..4.', '2333.', '12334', '22334', '.334.']);
    }); foot(px, o, 2, 48, 41);
  });
  /* ================================================================ a house on stilts: whatever the river does, the beds stay dry. The washing dries on the front */
  var WASH = [['rq', 'nm', 'wE'], ['vu', 'zy', 'FD'], ['FD', 'Eq', 'nm'], ['AB', 'rq', 'xv']];
  build('stilt_house', 44, 60, { frames: 4, lights: [[18, 31, 2.2]], smoke: [31, 4] }, function (px, o) {
    var n = kind(o), night = o.night, f = o.frame & 3, winter = o.season === 3, i, wash = WASH[n], swing = [0, 1, 0, -1][f];
    area(px, 5, 52, 34, 7, function (x, y) { var u = (x - 21.5) / 17, v = (y - 55.5) / 3.4, d = u * u + v * v + (hash(x >> 2, y, 5) - 0.5) * 0.2; return d > 1 ? null : winter ? (d > 0.7 || (x + y) % 9 === 0 ? 'w' : 'O') : d > 0.8 ? 'm' : (x + y * 3 + f * 3) % 17 < 3 ? 'O' : (x + f * 2 + y * 5) % 13 < 4 ? 'o' : 'n'; });      // the ground is wet here
    layer(px, o, 0, function (p) { [[12, 38], [22, 38], [33, 38]].forEach(function (q) { pole(p, q[0], q[1], 2, 15, 'ba'); }); p.line(9, 50, 20, 41, 'a').line(24, 41, 35, 50, 'a'); }, 'k');                  // the poles at the back, in the shade
    layer(px, o, 0, function (p) { [5, 14, 27, 36].forEach(function (x, k) { pole(p, x, 38, 3, 19 + (k === 0 || k === 3 ? 0 : 1), 'dcb'); area(p, x, 38, 3, 4, function (a) { return a === x ? 'b' : 'a'; }); p.rect(x, 52, 3, 1, winter ? 'w' : 'o'); }); });
    layer(px, o, 0, function (p) { wall(p, 7, 20, 30, 17, n & 1 ? planks('edcba', 4) : boards('edcba', 3), 4); });
    layer(px, o, 0, function (p) {                                            // reeds laid thick, held down by two crossed poles at each end
      roof(p, o, 21.5, 5, 24, function (t) { return 11 + 9.6 * Math.pow(t, 0.8) + (t > 0.93 ? hash(Math.floor(t * 40), 1, 2) : 0); }, thatch, 0.62); area(p, 0, 25, 44, 2, function (x, y) { return x > 1 && x < 42 && hash(x, y, 12) < (y === 25 ? 0.7 : 0.25) ? tone('edcb', 1 + hash(x, 3, 3) * 2) : null; }); p.rect(11, 4, 22, 2, winter ? 'w' : 'c'); if (!winter) p.rect(11, 5, 22, 1, 'b');
      [[10, 1], [32, 1]].forEach(function (q) { p.line(q[0] - 3, 6, q[0] + 3, q[1], 'd').line(q[0] + 3, 6, q[0] - 3, q[1], 'e'); });
    });
    layer(px, o, 0, function (p) { p.rect(14, 26, 8, 12, 'b').rect(14, 26, 8, 1, 'd').rect(15, 27, 6, 11, night ? 'v' : 'a'); if (night) p.stamp(16, 30, ['.xX.', 'xXXx', 'vxxv', 'uvvu']); else p.stamp(18, 27, ['.ed', '.ed', 'eed', 'edc', 'eed', 'edc', '.dc', '.ed', '..c']); p.rect(8, 28, 5, 6, 'b'); pane(p, 9, 29, 3, 4, night); p.rect(9, 29, 3, 1, night ? 'x' : 'a'); }, 'a');
    layer(px, o, 1, function (p) { p.rect(2, 36, 40, 1, 'E').rect(2, 37, 40, 2, 'd').rect(2, 39, 40, 1, 'b'); for (i = 4; i < 42; i += 6) p.rect(i, 37, 1, 2, 'c'); p.rect(37, 37, 5, 2, 'c'); });
    layer(px, o, 0, function (p) { [24, 40].forEach(function (x) { p.rect(x, 26, 1, 10, 'd').rect(x + 1, 26, 1, 10, 'b'); }); p.rect(25, 27, 16, 1, 'E').rect(25, 33, 16, 1, 'c'); }, 'a');
    layer(px, o, 0, function (p) {                                            // the washing
      var a = wash[0], b = wash[1], c = wash[2]; function row(x, y, rows, col, amt) { rows.forEach(function (r, j) { for (var k = 0; k < r.length; k++) if (r[k] !== '.') p.set(x + k + Math.round(swing * amt * j / rows.length), y + j, r[k] === '1' ? col[0] : r[k] === '2' ? col[1] : r[k]); }); }
      row(26, 28, ['11.12', '11112', '.112.', '.112.', '.112.', '.122.'], a, 1); row(32, 28, ['111', '1.2', '1.2', '1.2', '1.2', '1.2'], b, 1.6); row(36, 28, ['1112', '1112', '1122'], c, 1); [27, 29, 32, 34, 36, 39].forEach(function (x) { p.set(x, 27, 'w'); });
    }, 'a');
    layer(px, o, 0, function (p) { p.line(15, 38, 12, 57, 'e').line(20, 38, 17, 57, 'd').line(21, 38, 18, 57, 'b'); for (i = 0; i < 5; i++) p.rect(15 - Math.round(i * 0.7), 41 + i * 4, 5, 1, 'E').rect(15 - Math.round(i * 0.7), 42 + i * 4, 5, 1, 'c'); });
    if (n !== 2) layer(px, o, 1, function (p) { p.stamp(24, 50, ['d..............', 'edd..........dd', '.eedcccccccddb.', '..dcccccccccb..', '...bbbbbbbbb...']); p.rect(27, 51, 9, 1, 'a'); }); else layer(px, o, 1, function (p) { p.stamp(28, 48, ['...cddc...', '..c....c..', '.EEEEEEEE.', '.edecedcb.', '.cedcedeb.', '..dcdcdb..']); });       // a boat, tied up just in case, or the day's catch
    [[2, 57], [40, 56]].forEach(function (q, k) { if (winter) return; px.stamp(q[0], q[1] - 6, o.season === 2 ? ['.c.', '.cx', 'xcv', 'xcv', '.vv', 'xvu', '.vu'] : ['.b.', '.bi', 'ibh', 'ihh', '.hg', 'ihg', '.hg']); });
    foot(px, o, 4, 36, 57);
  });

  /* ================================================================ ice house: thick walls, a low door that faces north, and winter kept in straw */
  build('ice_house', 42, 48, { lights: [[31, 26, 1.5]] }, function (px, o) {
    var n = kind(o), night = o.night, winter = o.season === 3;
    layer(px, o, 1, function (p) { p.rect(18, 4, 6, 7, 'c').rect(18, 4, 2, 7, 'd').rect(23, 4, 1, 7, 'b').rect(19, 6, 1, 4, 'a').rect(21, 6, 1, 4, 'a'); p.rect(16, 3, 10, 2, 'e').rect(16, 4, 10, 1, 'c').rect(18, 2, 6, 1, 'E'); });
    layer(px, o, 0, function (p) {
      area(p, 3, 9, 36, 36, function (x, y) {
        var v = (44 - y) / 35, w = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.3))), u = (x - 20.5) / (17.2 * w), lie, a, lev; if (Math.abs(u) > 1 || v > 1) return null; a = Math.asin(u); lev = 0.9 + u * 1.5 - (u < -0.25 && u > -0.8 ? 0.8 : 0) + (v < 0.06 ? 1 : 0); lie = 13 + wave(x, 5, 6) * 9 + u * u * 8;
        if (winter && y < lie) return y > lie - 1.5 || u > 0.6 ? 'O' : 'w'; if (v > 0.74 + 0.07 * wave(x, 3, 9)) return tone('EEedcb', lev + 0.6 + (hash(x, y >> 2, 5) < 0.35 ? 1 : 0) + (v < 0.79 ? 1 : 0));                    // a cap of straw
        return (n === 3 ? bond(['EEw', 'edE', 'dce', 'cbd'], 5) : brick)(Math.round(a * 17 + 60), y, Math.max(0, Math.min(3, lev)));
      });
    });
    layer(px, o, 0, function (p) {                                            // the porch
      for (var y = 0; y < 8; y++) p.rect(20 - y - (y > 3 ? 1 : 0), 19 + y, 2 + y * 2 + (y > 3 ? 2 : 0), 1, winter && y < 5 ? 'w' : y < 2 ? 'E' : 'd').rect(20 + y, 19 + y, 2, 1, winter && y < 5 ? 'O' : 'b'); wall(p, 11, 27, 20, 17, ashlar('w12345', 6, 4), 1);
      opening(p, 14, 26, 14, 18, function (x, y) { return y > 39 ? (hash(x, y, 4) < 0.5 ? 'e' : 'd') : night ? 'l' : 'K'; });
      [[15, 33, 0], [21, 34, 1], [17, 28, 2]].forEach(function (q) { p.stamp(q[0], q[1], ['wwwwO', 'wwOOo', 'OOOon', 'OOoon', 'Ooonn', 'ooonm'].map(function (r) { return q[2] === 2 ? r.replace(/w/g, 'O').replace(/n/g, 'm') : r; })); });
    });
    layer(px, o, 0, function (p) { area(p, 28, 27, 7, 17, function (x, y) { var k = x - 28; return y < 27 + k * 0.4 || y > 43 + k * 0.3 ? null : (y - Math.round(k * 0.35)) % 8 === 3 ? '4' : k % 3 === 2 ? 'b' : k === 0 ? 'e' : 'c'; }); p.set(33, 36, 'x').set(33, 37, 'v'); });          // the thick door stands open
    layer(px, o, 0, function (p) { lamp(p, 30, 22, night); }, 'a');
    layer(px, o, 0, function (p) { p.rect(2, 44, 19, 2, 'd').rect(2, 44, 19, 1, 'E').rect(2, 45, 19, 1, 'b').set(1, 43, 'e').set(1, 44, 'd'); }, 'a');                        // a sledge with what the lake gave
    (winter ? [[3, 36], [11, 36], [7, 29]] : [[5, 36]]).forEach(function (q) { layer(px, o, 0, function (p) { p.stamp(q[0], q[1], ['..wwwwwO', '.wwwwwOo', 'wwwwwOon', 'OOOOOonn', 'OwOOoonm', 'OOOOoonm', 'OOOOoom.', 'oooooo..']); }, 'l'); });
    layer(px, o, 0, function (p) { p.stamp(33, 40, ['...ee', '..Ed.', '.eEEd', 'eEdeE', 'dedec']); }, 'b'); foot(px, o, 3, 35, 45);
  });

  /* ================================================================ storm cellar: a door in a green hump, and everybody fits */
  build('storm_cellar', 38, 32, { lights: [[17, 22, 1.8]] }, function (px, o) {
    var n = kind(o), night = o.night, winter = o.season === 3, grass = ['jihgf', 'ihhgf', 'edhcg', 'wwwOo'][o.season], i;
    layer(px, o, 1, function (p) { p.rect(27, 2, 2, 8, '3').rect(27, 2, 1, 8, '1').rect(26, 1, 4, 1, '2').rect(27, 0, 2, 1, '1'); });
    layer(px, o, 0, function (p) {
      area(p, 1, 3, 36, 27, function (x, y) { var u = (x - 18.5) / 17.7, v = (30 - y) / 25, d = u * u + v * v; if (d > 1 + (hash(x, 2, 4) - 0.7) * 0.08) return null; return tone(grass, 1.3 + u * 1.5 - v * 1.5 + (hash(x, y >> 1, 5) - 0.5) * 1.5); });
      if (!winter) for (i = 0; i < 9; i++) { var a = 3 + i * 4, b = 30 - Math.round(Math.sqrt(1 - Math.pow((a - 18.5) / 17.7, 2)) * 25); p.set(a, b - 1, grass[0]).set(a + 1, b, grass[1]); }
    });
    if (o.season < 2) [[8, 13], [30, 16], [22, 7], [14, 7], [33, 23], [17, 11]].forEach(function (q, k) { px.set(q[0], q[1], 'wxCB'[(k + n) % 4]).set(q[0] + 1, q[1], 'xwBC'[(k + n) % 4]).set(q[0], q[1] + 1, 'g'); });
    layer(px, o, 0, function (p) {                                            // a frame of stone, steps, and somebody's lamp at the bottom of them
      area(p, 9, 14, 20, 16, function (x, y) { return x > 8 + (29 - y) * 0.1 && x < 29 - (29 - y) * 0.1 ? ashlar('w12345', 5, 4)(x, y - 1, x > 25 ? 2 : 1) : null; }); p.rect(10, 14, 18, 1, winter ? 'w' : '1');
      for (i = 0; i < 6; i++) p.rect(12, 17 + i * 2, 13, 1, night ? 'uvvvuutt'[i] : '5543'[Math.min(3, i >> 1)]).rect(12, 18 + i * 2, 13, 1, night ? 'btttbbaa'[i] : 'kkKK54'[i]); if (night) p.stamp(14, 17, ['xXx', 'vXv']);
    });
    layer(px, o, 0, function (p) { area(p, 18, 16, 8, 13, function (x, y) { var k = x - 18; return (y === 18 || y === 26) ? '4' : k % 3 === 2 ? 'b' : k === 0 ? 'E' : y < 18 ? 'e' : 'd'; }); p.line(19, 25, 24, 19, 'c').set(20, 22, '1').set(20, 23, '3'); });          // one half is closed
    layer(px, o, 0, function (p) { area(p, 3, 17, 9, 13, function (x, y) { var k = 11 - x; return y < 17 + k * 0.6 || y > 28 + k * 0.1 ? null : (y - Math.round(k * 0.5)) === 19 || (y - Math.round(k * 0.3)) === 25 ? '3' : k % 3 === 2 ? 'a' : k === 0 ? 'd' : 'c'; }); });                  // the other lies open
    foot(px, o, 2, 34, 29);
  });

  /* ================================================================ cistern: rain from a whole winter under one roof. It is cool in there, and it drips */
  build('cistern', 40, 44, { frames: 6 }, function (px, o) {
    var n = kind(o), f = o.frame % 6, winter = o.season === 3, dome = n & 1 ? 'wwEE1e2' : 'EEeeddc';
    layer(px, o, 1, function (p) { p.rect(16, 5, 8, 5, dome[2]).rect(22, 5, 2, 5, dome[5]).rect(18, 6, 1, 4, 'a').rect(21, 6, 1, 4, 'a'); for (var y = 0; y < 4; y++) p.rect(19 - y, 1 + y, 2 + y * 2, 1, dome[1]).set(20 + y, 1 + y, dome[5]); });
    layer(px, o, 0, function (p) {
      area(p, 2, 8, 36, 22, function (x, y) { var u = (x - 19.5) / 17.6, v = (29 - y) / 20.5, d = u * u + v * v; if (d > 1) return null; if (winter && v > 0.62 + 0.22 * wave(x, 5, 3) - u * u * 0.3) return v < 0.7 + 0.2 * wave(x, 5, 3) - u * u * 0.3 || u > 0.5 ? 'O' : 'w'; return tone(dome, 2.2 + u * 2.7 - v * 1.7 + (hash(x >> 1, y >> 1, 7) < 0.07 ? 1 : 0)); });
      area(p, 2, 30, 36, 11, function (x, y) { return y === 30 ? 'w' : y === 31 ? '3' : ashlar('w12345', 7, 4)(x, y - 32, x < 5 ? 0 : x > 31 ? 2 : 1); });
    });
    layer(px, o, 0, function (p) {                                            // look in: pillars, and the same pillars upside down
      area(p, 7, 12, 26, 26, function (x, y) { return arched(x, y, 7, 12, 26, 27) ? (Math.floor(Math.atan2(y - 25, x - 19.5) * 4 + 20) % 2 || y > 25 && (y >> 2) % 2 ? 'w' : '1') : null; });
      opening(p, 9, 14, 22, 23, function (x, y) {
        var post = (x - 9) % 8 === 5 || (x - 9) % 8 === 6, rib = arched(x, y, 9 + Math.floor((x - 9 + 2) / 8) * 8 - 2, 17, 7, 40); if (y < 25) return post ? ((x - 9) % 8 === 5 ? '3' : '4') : !rib && y > 16 ? '4' : y < 17 ? '5' : 'K';
        var shift = Math.round(Math.sin(y * 1.9 + f * 1.05) * 0.8), back = (x + shift - 9) % 8; if (y === 25) return (x + f) % 7 < 4 ? 'O' : 'o'; if (back === 5 || back === 6) return y > 32 ? 'n' : 'F'; return (x * 2 + y * 5 + f * 4) % 24 < 3 ? 'O' : y < 28 ? 'l' : y < 32 ? 'm' : 'n';
      });
      if (f < 4) p.set(23, 16 + f * 3, 'w').set(23, 17 + f * 3, 'o'); else p.rect(22 - (f - 4) * 2, 27, 3 + (f - 4) * 4, 1, 'w').rect(23 - (f - 4), 28, 1 + (f - 4) * 2, 1, 'O');                                   // one drop after the other
    });
    layer(px, o, 1, function (p) { p.rect(5, 37, 30, 2, '1').rect(5, 37, 30, 1, 'w').rect(5, 39, 30, 2, '3').rect(28, 37, 7, 2, '2'); });
    layer(px, o, 0, function (p) { p.stamp(26, 31, ['..cc..', '.c..c.', 'EeeeEd', 'dabbad', 'EdcdEc', '.dcdc.', '.ccbb.']).line(32, 36, 36, 39, 'E').set(36, 40, 'd'); }, 'a'); foot(px, o, 3, 34, 41);
  });
  /* ================================================================ law stone: what is allowed and what is not, for everybody who can read, and it cannot be argued with */
  build('law_stone', 18, 38, { lights: [[4, 32, 1.1]] }, function (px, o) {
    var pale = kind(o) > 1, c = pale ? 'wwE1ed2' : '2445555', ink = pale ? '3' : 'w', i, y, x;
    layer(px, o, 1, function (p) {
      p.rect(1, 33, 16, 3, '2').rect(1, 33, 16, 1, 'w').rect(1, 35, 16, 1, '4').rect(13, 34, 4, 1, '3').rect(2, 30, 14, 3, '1').rect(2, 30, 14, 1, 'w').rect(12, 31, 4, 2, '3');
      area(p, 3, 2, 12, 28, function (x, y) { var u = (x - 8.5) / 6, v = Math.max(0, 8 - y) / 6.5; return u * u + v * v > 1.02 ? null : tone(c, 1.6 + u * 1.8 + (hash(x >> 1, y >> 2, 6) < 0.12 ? 1 : 0) + (y < 4 ? -1 : 0)); });
      p.rect(4, 14, 10, 1, pale ? 'd' : 'K').rect(4, 28, 10, 1, pale ? 'd' : 'K');
      p.stamp(4, 5, pale ? ['....uv....', '...uxxu...', '....vu....', '.4......4.', '44..34..44', '.444334444', '44......44', '4.4....4.4'] : ['....vx....', '...vXXv...', '....xv....', '.w......2.', 'ww..w1..22', '.www11222.', 'ww......22', 'w.w....2.2']);           // somebody hands it to somebody else, under the sun
      for (y = 16, i = 0; y < 28; y += 2, i++) for (x = 4; x < 14; x++) if ((x + Math.floor(hash(i, 1, 3) * 5)) % (3 + (i & 1)) && !(i === 5 && x > 9)) p.set(x, y, x > 10 ? (pale ? '4' : '2') : ink);
    });
    if (o.season < 3) layer(px, o, 0, function (p) { p.stamp(12, 31, [['.C.B', 'hxhC', '.hi.'], ['.r.x', 'hxhr', '.hi.'], ['.u.v', 'dxdu', '.cd.']][o.season]); }, 'f');
    layer(px, o, 0, function (p) { p.stamp(2, 31, o.night ? ['..x..', '.vXv.', '.uwu.', 'tstbb', '.ttb.'] : ['.....', '..c..', '..k..', 'tstbb', '.ttb.']); }, 'a'); foot(px, o, 1, 16, 35);
  });

  /* ================================================================ a ring of rope and sand to settle it in. People step into it, so it lies flat */
  build('wrestling_ring', 50, 50, { frames: 3, lights: [[5, 7, 2.2], [44, 7, 2.2]] }, function (px, o) {
    var n = kind(o), winter = o.season === 3, i, posts = [], c = [['r', 'q', 'n', 'm'], ['v', 'u', 'A', 'z'], ['r', 'q', 'x', 'v'], ['H', 'F', 'C', 'q']][n];
    area(px, 1, 6, 48, 43, function (x, y) {
      var u = (x - 24.5) / 23, v = (y - 28) / 19.5, d = Math.sqrt(u * u + v * v) + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.05, r = Math.sqrt(u * u + v * v), a; if (d > 1) return null; if (d > 0.93) return winter ? (hash(x >> 1, y, 5) < 0.6 ? 'w' : 'O') : hash(x, y >> 1, 6) < 0.4 ? 'c' : 'd';
      if (winter && d > 0.76 && hash(x >> 1, y >> 1, 9) < (d - 0.7) * 3) return hash(x >> 1, y, 4) < 0.6 ? 'w' : 'O'; if (Math.abs(r - 0.52) < 0.022) return 'w'; if (Math.abs(r - 0.52) < 0.05) return 'd'; if (y > 25 && y < 32 && (x === 20 || x === 29)) return 'w'; if (y > 25 && y < 32 && (x === 21 || x === 30)) return 'd';
      a = hash(x >> 1, y, 8); return Math.floor(r * 23 + Math.atan2(v, u) * 2) % 5 === 0 && a < 0.5 ? 'd' : a < 0.12 ? 'd' : a > 0.8 ? 'E' : v < -0.5 || u < -0.55 ? 'E' : 'e';           // raked round and round, and trampled in the middle
    });
    for (i = 0; i < 12; i++) { var a = (i + 0.5) / 12 * 6.2832; posts.push([Math.round(24.5 + Math.cos(a) * 21.5), Math.round(28 + Math.sin(a) * 18.4), i]); } posts.sort(function (p, q) { return p[1] - q[1]; });
    layer(px, o, 0, function (p) {                                            // two ropes, sagging a little from stick to stick
      posts.slice().sort(function (p, q) { return p[2] - q[2]; }).forEach(function (a, i, all) { var b = all[(i + 1) % 12], k, t; for (k = 0; k <= 24; k++) { t = k / 24; [7, 3].forEach(function (h) { var X = a[0] + (b[0] - a[0]) * t, Y = Math.round(a[1] + (b[1] - a[1]) * t - h + Math.sin(t * Math.PI) * 1.2); p.set(X, Y, k % 3 ? 'E' : 'w').set(X, Y + 1, 'b'); }); } });
    }, 0);
    posts.forEach(function (q) { layer(px, o, 1, function (p) { p.rect(q[0] - 1, q[1] - 8, 2, 10, 'd').rect(q[0], q[1] - 8, 1, 10, 'b').rect(q[0] - 1, q[1] - 8, 2, 1, 'E'); }, 'a'); });
    [[4, 27, 0], [41, 27, 2]].forEach(function (q) { layer(px, o, 0, function (p) { p.rect(q[0], q[1] - 4, 4, 7, c[q[2]]).rect(q[0] + 3, q[1] - 4, 1, 7, c[q[2] + 1]).rect(q[0], q[1] - 4, 4, 1, c[q[2]]).set(q[0] + 1, q[1] + 3, c[q[2]]).set(q[0] + 2, q[1] + 3, c[q[2] + 1]).set(q[0] + 1, q[1] - 2, 'w').set(q[0] + 1, q[1], 'w'); }, 'a'); });          // a cloth for each side
    [4, 43].forEach(function (x, k) {                                         // torches, because it usually happens in the evening
      layer(px, o, 0, function (p) { p.rect(x, 9, 3, 12, 'd').rect(x + 2, 9, 1, 12, 'b').rect(x, 9, 1, 12, 'e').rect(x - 1, 8, 5, 2, 'b').rect(x - 1, 8, 5, 1, 'c'); }, 'a');
      if (o.night) layer(px, o, 0, function (p) { p.stamp(x - 1, 1, [['..r..', '..rr.', '.ruur', '.uvu.', 'uvxvu', 'uxXxu', '.vXv.'], ['.r...', '.rr..', 'ruur.', '.uvur', 'uvxvu', 'uxXxu', '.vXv.'], ['...r.', '.rr..', '.ruur', 'ruvu.', 'uvxvu', 'uxXxu', '.vXv.']][(o.frame + k) % 3]); }, 'p'); else layer(px, o, 0, function (p) { p.rect(x, 6, 3, 2, 'a').set(x + 1, 5, 'a'); }, 'k');
    });
    if (o.season === 2) [[10, 40, 'u'], [38, 43, 'v'], [15, 14, 'r'], [33, 17, 'u'], [27, 45, 'x']].forEach(function (q) { px.set(q[0], q[1], q[2]).set(q[0] + 1, q[1], q[2]); });
  });

  /* ================================================================ fish pond: dinner, swimming in circles. In winter somebody keeps a hole open */
  build('fish_pond', 50, 36, { frames: 16 }, function (px, o) {
    var n = kind(o), f = o.frame & 15, winter = o.season === 3, i, q, w = new G.Px(50, 36), SKINS = [['u', 'v', 'x'], ['w', 'r', 'w'], ['x', 'X', 'x'], ['3', '1', '2'], ['u', 'x', 'w']];
    function inside(x, y) { var u = (x - 24.5) / 23, v = (y - 19) / 14.5; return Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6); }
    function hole(x, y) { var u = (x - 31) / 7.4, v = (y - 21) / 4.4; return u * u + v * v; }
    area(w, 0, 0, 50, 36, function (x, y) {
      var d = inside(x, y), h; if (d > 1) return null; if (winter && hole(x, y) > 1) { h = hash((x + y) >> 2, (x - y) >> 2, 5); return hole(x, y) < 1.4 ? 'w' : (x * 3 + y * 7) % 61 < 2 ? 'o' : (x + y * 2) % 19 < 3 ? 'w' : h < 0.35 ? 'w' : 'O'; }
      if (d > 0.72 && y < 14) return 'l'; if (d > 0.8) return 'm'; h = (x * 2 + y * 7 + f * 3) % 48; return h < 3 ? 'O' : (x + y * 4 + Math.floor(f * 1.5)) % 24 < 3 ? 'o' : d < 0.24 ? 'm' : hash(x >> 2, y >> 1, 5) < 0.2 ? 'm' : 'n';
    });
    for (i = 0; i < 5; i++) {                                                 // each of them has a round of its own
      var ROUND = [[15, 13, 6, 3, 0.1], [32, 13, 8, 3, 0.55], [25, 20, 9, 3, 0.8], [36, 25, 6, 2.4, 0.3], [21, 27, 7, 2, 0.65]][i], way = i & 1 ? -1 : 1, t = (f / 16 + ROUND[4]) * 6.2832 * way, X, Y, left; if (winter) { if (i > 1) break; ROUND = [31, 21, 4, 1.4]; }
      X = Math.round(ROUND[0] + Math.cos(t) * ROUND[2]); Y = Math.round(ROUND[1] + Math.sin(t) * ROUND[3]); left = Math.sin(t) * way > 0; q = SKINS[(i + n) % 5]; w.rect(X - 2, Y + 3, 6, 1, 'l');
      w.stamp(X - 3, Y - 1, (left ? ['.121...', '133313.1', '3k13131.', '.1211..1'] : ['...121.', '1.313331', '.13131k3', '1..1121.']).map(function (r) { return r.replace(/[123]/g, function (d) { return q[d - 1]; }); }));
    }
    if (!winter) [[10, 12], [36, 25], [40, 14], [14, 27]].forEach(function (q, i) { w.stamp(q[0] - 2, q[1] - 1, i & 1 ? ['.ihh.', 'ihhhg', '.hgg.'] : ['.iih.', 'ihgh.', '.hhg.']); if (o.season < 2 && i % 3 === n % 3) w.stamp(q[0] - 1, q[1] - 2, ['.w.', 'CxC', '.C.']); if (o.season === 2 && i > 1) w.swap({}); });
    w.d.forEach(function (c, i) { if (c !== '.' && inside(i % 50, (i / 50) | 0) > 1) w.d[i] = '.'; }); px.blit(w, 0, 0);
    layer(px, o, 0, function (p) {                                            // stones all round the edge
      area(p, 1, 2, 48, 33, function (x, y) { var d = inside(x, y), u = (x - 24.5) / 23, v = (y - 19) / 14.5, a = Math.floor((Math.atan2(v, u) + 3.1416) * 4.6), k = hash(a, 1, 7 + n), at = (Math.atan2(v, u) + 3.1416) * 4.6 - a; if (d < 0.86 || d > 1.3 + k * 0.16) return null; if (at < 0.13) return '4'; return winter && d > 1.02 && y < 20 ? (k < 0.5 ? 'w' : 'O') : tone('w1234', (y < 19 ? 0.4 : 1.2) + (d > 1.16 ? (y > 19 ? 1.2 : -0.6) : 0.6) + k * 1.3); });
    });
    layer(px, o, 1, function (p) { p.rect(4, 26, 13, 5, 'd').rect(4, 26, 13, 1, 'E').rect(4, 30, 13, 1, 'b'); for (i = 6; i < 17; i += 3) p.rect(i, 27, 1, 3, 'c'); p.rect(14, 31, 2, 3, 'b').rect(5, 31, 2, 3, 'b'); }, 'a');           // a few planks to stand on
    if (!winter) layer(px, o, 0, function (p) { var a = o.season === 2 ? ['x', 'v', 'd'] : ['i', 'h', 'g']; [[41, 3], [44, 5], [38, 4], [46, 8]].forEach(function (q, i) { p.line(q[0], q[1] + 8, q[0] + (i & 1 ? 1 : -1), q[1] + 1, a[i % 3]); if (i < 3) p.rect(q[0] + (i & 1 ? 1 : -1), q[1] - 1, 1, 3, 'b'); }); }, o.season === 2 ? 'b' : 'f');
  });

  /* ================================================================ tree nursery: somebody plants what somebody else will sit under */
  build('tree_nursery', 50, 44, {}, function (px, o) {
    var n = kind(o), se = o.season, i, LEAF = [['jihg', 'jihg', 'jjih', 'ihgf'], ['ihgf', 'jihg', 'ihgf', 'hggf'], ['xvut', 'srqp', 'Xxvu', 'hggf'], ['', '', '', 'whgf']][se];
    function earth(y, h) { area(px, 2, y, 46, h, function (x, y1) { var e = Math.min(x - 2, 47 - x) + hash(1, y1, 5) * 2; if (e < 1) return null; if (y1 === y + h - 1) return 'a'; if (se === 3 && hash(x >> 1, y1 >> 1, 3) < 0.55) return y1 === y ? 'w' : 'O'; return y1 === y ? 'c' : hash(x >> 1, y1, 7) < 0.22 ? 'a' : hash(x, y1, 9) < 0.1 ? 'd' : 'b'; }); }
    function young(x, y, h, k, seed) {                                        // one young tree and the stick that holds it up. k: oak, apple, hazel, pine
      var r = h > 15 ? 3.2 : 2.1, top = y - h, c = LEAF[k], j;
      if (h > 15) layer(px, o, 0, function (p) { p.rect(x + 3, top + Math.round(h * 0.4), 1, Math.round(h * 0.6), 'e').set(x + 3, top + Math.round(h * 0.4), 'E'); }, 'a');
      layer(px, o, se === 3 && k < 3 ? 1 : 0, function (p) {
        p.rect(x, top + 3, 1, h - 3, 'd').rect(x + 1, top + 5, 1, h - 5, 'b');
        if (k === 3) { for (j = 0; j < h - 4; j++) { var w = Math.min(h > 15 ? 4 : 3, 0.6 + (j % 4) * 0.7 + j * 0.13); area(p, Math.ceil(x + 0.5 - w), top + j, Math.floor(w * 2), 1, function (a) { return se === 3 && j % 4 < 1 ? 'w' : tone(se === 3 ? 'hggf' : c, (a - x + w) / (w * 2) * 2.4 + (j % 4 === 3 ? 0.7 : 0)); }); } return; }
        if (se === 3) { p.line(x, top + 6, x - 3, top + 2, 'c').line(x + 1, top + 6, x + 3, top + 2, 'b').line(x, top + 4, x, top, 'c'); if (h > 15) p.rect(x - 1, y - 7, 4, 6, 'e').rect(x + 2, y - 7, 1, 6, 'c').rect(x - 1, y - 6, 4, 1, 'b').rect(x - 1, y - 3, 4, 1, 'b'); return; }          // bare, and wrapped in straw against the cold
        p.disc(x + 0.5, top + r, r, c[1]).disc(x - r * 0.6, top + r * 1.8, r * 0.8, c[1]).disc(x + 1 + r * 0.7, top + r * 1.7, r * 0.8, c[1]); area(p, x - 8, top - 2, 18, Math.ceil(r * 4), function (a, b) { if (p.get(a, b) !== c[1]) return null; var u = (a - x - 0.5) / (r * 1.5), v = (b - top - r * 1.3) / (r * 1.4); return tone(c, 1.2 + (u + v) * 1.1 + (hash(a, b >> 1, seed) - 0.5) * 1.4); });
        if (k === 1) for (j = 0; j < 4; j++) { var a = Math.round(x - r + hash(j, seed, 3) * r * 2.4), b = Math.round(top + 1 + hash(j, seed, 4) * r * 2); if (p.get(a, b) !== '.') p.set(a, b, se === 0 ? (j & 1 ? 'w' : 'C') : j < 3 ? 'r' : c[2]); }
      }, se === 3 ? 'a' : se === 2 ? 'a' : 'f'); if (se < 3 && h > 15) px.rect(x, y - 6, 4, 1, 'E'); px.rect(x - 2, y, 6, 1, se === 3 ? 'w' : 'c').rect(x - 1, y - 1, 4, 1, se === 3 ? 'O' : 'd');
    }
    layer(px, o, 1, function (p) { [2, 17, 32, 46].forEach(function (x) { p.rect(x, 10, 2, 11, 'd').rect(x + 1, 10, 1, 11, 'b').rect(x, 10, 2, 1, 'E'); }); p.rect(3, 13, 44, 1, 'E').rect(3, 17, 44, 1, 'e'); }, 'a');
    earth(19, 6); [8, 19, 30, 41].forEach(function (x, i) { young(x, 22, 21 - (hash(i, n, 5) * 3 | 0), (i + n) % 4, i + 3); });
    earth(34, 6); [5, 13, 21, 29].forEach(function (x, i) { young(x, 37, 11 + (hash(i, n, 9) * 4 | 0), (i * 3 + n + 1) % 4, i + 13); });
    layer(px, o, 1, function (p) { p.line(41, 24, 38, 38, 'd').line(42, 24, 39, 38, 'b').rect(40, 23, 4, 1, 'e'); p.stamp(36, 36, ['.232.', '12234', '12234', '.234.', '..3..']); }, 'k');            // a spade, and nuts in a basket for next year
    layer(px, o, 1, function (p) { p.stamp(41, 33, ['..cddc..', '.c....c.', 'EcddcdcE', 'edecedec', 'cedcedeb', '.dcdcdb.'].map(function (r) { return r; })); }, 'a');
    foot(px, o, 3, 44, 41, 7);
  });
  /* ================================================================ dike: earth, stones and patience between a town and its river. Several of them join: G._.joins says on which sides */
  function dike(px, o) {
    var b = o.b, X = (b ? b.x : 0) * 16, W = 48, j = G._.joins ? G._.joins(b) : 0, winter = o.season === 3, turf = ['jihg', 'jihg', 'xedc', 'wwOo'][o.season], i;
    function top(x) { var l = j & 1 ? 99 : x, r = j & 2 ? 99 : W - 1 - x, d = Math.min(l, r); return Math.round(5 + (d < 12 ? Math.pow(1 - d / 12, 2) * 16 : 0) + (wave(x + X, 6, 3) - 0.5) * 1.6); }
    layer(px, o, 0, function (p) {
      area(p, j & 1 ? 0 : 1, 3, W - (j & 1 ? 0 : 1) - (j & 2 ? 0 : 1), 26, function (x, y) {
        var t = top(x), d = y - t, k, r, u, c; if (d < 0) return null; u = x + X;
        if (d < 7) return d === 0 ? turf[0] : d > 1 && d < 4 && hash(u >> 2, 1, 5) < 0.86 ? (winter ? (hash(u >> 1, y, 5) < 0.5 ? '1' : 'O') : d === 2 ? 'e' : 'd') : tone(turf, 1 + (d > 4 ? 1 : 0) + (hash(u, y >> 1, 6) < 0.3 ? 1 : 0));          // grass, and the path along the top
        if (y > 24) return y === 25 ? (u % 9 === 0 ? 'b' : 'E') : y === 28 ? 'b' : u % 9 === 0 ? 'b' : (u + y) % 5 === 0 ? 'c' : 'd';                  // bundles of reed, laid along the foot
        r = Math.floor((y - 12) / 4); k = u + (r & 1 ? 3 : 0) + Math.floor(hash(u >> 4, r, 2) * 2); c = Math.floor(k / 7); if (hash(c, r, 9) < 0.14) return winter ? 'O' : hash(u, y, 4) < 0.3 ? 'h' : 'b';                             // a gap where only clay is
        if ((y - 12) % 4 === 3 || k % 7 === 6) return winter && hash(u >> 1, y, 7) < 0.4 ? 'O' : (y > 20 ? '5' : '4'); return tone('w1233', ((y - 12) % 4) * 0.6 + (k % 7) * 0.22 + hash(c, r, 7) * 1.4 + (y > 20 ? 0.6 : 0));
      });
    }, 'k');
    if (j & 1) px.rect(0, 0, 1, 3, '.'); if (!winter) for (i = 0; i < 7; i++) { var x = 3 + Math.floor(hash(i, X, 7) * 42), y = top(x); if (y > 9) continue; px.stamp(x - 1, y - 2, i % 3 === 0 && o.season < 2 ? ['.C.', '.h.'] : o.season === 2 ? ['e.d', '.e.'] : ['i.h', '.h.']); }
    foot(px, o, 1, 46, 28, 5);
  }
  function dikeSide(px, o) {                                                  // the same, running away from us: grass and a path between two rows of stones
    var b = o.b, H = 48, Y = (b ? b.y : 0) * 16, j = G._.joins ? G._.joins(b) : 0, winter = o.season === 3, turf = ['jihg', 'jihg', 'xedc', 'wwOo'][o.season], y0 = j & 1 ? 12 : 13;
    layer(px, o, 0, function (p) {
      area(p, 1, y0, 24, 62 - y0, function (x, y) {
        var u = x - 12.5, v = y + Y, end = j & 2 ? 0 : Math.max(0, y - 46), up = j & 1 ? 0 : Math.max(0, 17 - y), half = 11.4 + (wave(v, 5, 4) - 0.5) - up * up * 0.35 - (end > 9 ? (end - 9) * 0.45 : 0), a = Math.abs(u), r, k; if (a > half) return null;
        if (end > 1 && end > 3 + Math.sqrt(Math.max(0, 1 - Math.pow(u / 11.5, 2))) * -2) { r = Math.floor(end / 4); k = x + (r & 1 ? 3 : 0); return end > 12 ? (x % 9 === 0 ? 'b' : end === 13 ? 'E' : 'd') : end % 4 === 3 || k % 7 === 6 ? '4' : tone('w1233', (end % 4) * 0.6 + hash(Math.floor(k / 7), r, 7) * 1.6 + (u > 6 ? 1 : 0)); }          // the near end
        if (a < 6.4) return a < 2 + hash(v >> 2, 3, 5) ? (winter ? (hash(x, v >> 1, 5) < 0.5 ? '1' : 'O') : u < 0 ? 'e' : 'd') : tone(turf, 1 + (u > 0 ? 0.7 : -0.4) + (hash(x >> 1, v, 6) < 0.3 ? 1 : 0));
        r = Math.floor(v / 5) + (u > 0 ? 40 : 0); if (((v % 5) + 5) % 5 === 4 || a < 7.2) return a < 7.2 ? turf[3] : '4'; if (hash(r, 2, 9) < 0.12 && hash(x, v, 4) < 0.6) return winter ? 'O' : hash(x, v, 5) < 0.6 ? 'h' : 'b'; return tone('w12344', (u < 0 ? 0 : 2.2) + (((v % 5) + 5) % 5) * 0.3 + hash(r, 3, 7) * 1.4);
      });
    }, 'k');
    if (j & 1) px.rect(0, 0, 26, 13, '.'); if (!(j & 2)) foot(px, o, 3, 20, 60, 5);
  }
  build('dike', 48, 31, {}, dike); build('dike_side', 26, 63, {}, dikeSide);
  /* Which neighbors a piece runs into: 1 on the left or above, 2 on the right or below. */
  G._.joins = function (b) {
    var j = 0, up, list, i, q; if (!b || b.k !== 'dike' || !G.S || !G.S.builds) return b && b.join ? b.join : 0; up = b.h > b.w; list = G.S.builds;
    for (i = 0; i < list.length; i++) { q = list[i]; if (q.k !== 'dike' || q === b) continue; if (up ? q.x < b.x + b.w && q.x + q.w > b.x : q.y < b.y + b.h && q.y + q.h > b.y) { if (up ? q.y + q.h === b.y : q.x + q.w === b.x) j |= 1; if (up ? q.y === b.y + b.h : q.x === b.x + b.w) j |= 2; } }
    return j;
  };

  /* ================================================================ fire pump: four at the handles, one at the hose, everybody else shouting. state 1: at work */
  build('fire_pump', 44, 36, { frames: 4 }, function (px, o) {
    var on = o.state & 1, f = on ? o.frame & 3 : 0, tilt = on ? [3, 1, -3, -1][f] : 1, c = ['srqp', 'srqp', 'onml', 'HFDf'][kind(o)], i;
    layer(px, o, 1, function (p) { for (i = 0; i < 40; i++) { var y = 7 + Math.round((i - 20) / 20 * tilt); p.set(2 + i, y, 'e').set(2 + i, y + 1, 'c'); } [[2, 7 - tilt], [38, 7 + tilt]].forEach(function (q) { p.rect(q[0], q[1] - 1, 4, 1, 'E').rect(q[0], q[1], 4, 2, 'd').rect(q[0], q[1] + 2, 4, 1, 'b'); }); });          // the long handle that goes up and down
    layer(px, o, 0, function (p) { p.rect(15, 9, 2, 9, '2').rect(16, 9, 1, 9, '4').rect(27, 9, 2, 9, '2').rect(28, 9, 1, 9, '4'); });
    layer(px, o, 1, function (p) { area(p, 18, 3, 9, 15, function (x, y) { var u = (x - 22) / 4.4, v = Math.max(0, 7 - y) / 4.5; return u * u + v * v > 1.05 ? null : y === 12 ? 't' : tone('XxvvuctT'.replace('T', 't'), 2.4 + u * 2.8); }); p.rect(20, 1, 5, 2, 'v').rect(20, 1, 2, 1, 'X').rect(24, 2, 1, 1, 't'); });
    layer(px, o, 1, function (p) {
      p.rect(6, 17, 32, 11, c[1]).rect(6, 17, 32, 1, c[0]).rect(6, 17, 1, 11, c[0]).rect(35, 18, 3, 10, c[2]).rect(6, 27, 32, 1, c[3]); p.rect(9, 20, 26, 1, 'x').rect(9, 25, 26, 1, 'v').rect(9, 20, 1, 6, 'x').rect(34, 20, 1, 6, 'v'); p.stamp(19, 20, ['..xv...', '.xXvv..', 'xXwxvu.', '.vxvu..', '..vu...']);
      p.rect(4, 28, 36, 2, 'd').rect(4, 28, 36, 1, 'E').rect(4, 29, 36, 1, 'b');
    });
    [10, 33].forEach(function (x) { layer(px, o, 1, function (p) { area(p, x - 5, 23, 11, 11, function (a, b) { var u = a - x, v = b - 28, d = Math.sqrt(u * u + v * v); return d > 5.4 ? null : d > 4.1 ? (u + v < -2 ? '1' : '3') : d < 1.4 ? 'v' : Math.abs(u) < 0.6 || Math.abs(v) < 0.6 || Math.abs(Math.abs(u) - Math.abs(v)) < 0.6 ? 'e' : 'a'; }); }); });
    layer(px, o, 0, function (p) { p.stamp(17, 27, ['.ccccccc.', 'cdbbbbbdb', 'cbcddccbb', 'cbdkkdbbb', 'cbbccbbab', '.bbaaabb.'].map(function (r) { return r; })); }, 'k');                                    // the hose, rolled up
    if (!on) layer(px, o, 1, function (p) { p.stamp(38, 27, ['.c.c.', 'cdddb', 'cdcbb', 'cdcbb', '.cbb.']); }); else {                     // a bucket, or the water
      layer(px, o, 0, function (p) { p.line(6, 24, 2, 20, 'c').line(6, 25, 2, 21, 'b').rect(1, 17, 2, 4, 'v').set(1, 17, 'X'); }); for (i = 0; i < 15; i++) if ((i + f) % 5) px.set(1 + (i % 3 ? 0 : 1) + (i > 9 ? 1 : 0), 15 - i, i % 2 ? 'O' : 'w').set(2 + (i % 3 ? 0 : 1) + (i > 9 ? 1 : 0), 15 - i, 'o');
    } foot(px, o, 3, 38, 33);
  });
  /* ================================================================ treadwheel crane: one person walks, and a block of stone goes up. It rests at night */
  build('crane', 54, 84, { frames: 16, lights: [[33, 62, 1.6]] }, function (px, o) {
    var night = o.night, winter = o.season === 3, f = night ? 0 : o.frame & 15, up = night ? 0 : (1 - Math.cos(f / 16 * 6.2832)) / 2, turn = up * 1.7, high = Math.round(up * 17), n = kind(o), i, cx = 18.5, cy = 61, R = 15.5;
    layer(px, o, 1, function (p) { p.rect(3, 77, 46, 4, 'd').rect(3, 77, 46, 1, 'E').rect(3, 80, 46, 1, 'b'); [8, 20, 33, 44].forEach(function (x) { p.rect(x, 78, 1, 2, 'c'); }); p.rect(6, 81, 5, 1, '3').rect(40, 81, 5, 1, '3'); });                  // the frame it stands on
    layer(px, o, 0, function (p) {                                            // the boards of the wheel at the back, in the shade
      area(p, 2, 44, 34, 34, function (x, y) { var u = x - cx, v = y - cy, d = Math.sqrt(u * u + v * v), a = Math.atan2(v, u) - turn; if (d > R) return null; if (d < R - 3) return d < R - 4 ? 'a' : 'K'; return Math.floor((a + 40) * 5.1) % 2 ? 'b' : 'c'; });
      p.rect(8, 74, 21, 1, 'd');
    });
    if (!night) (function () {                                                // whoever's turn it is
      var step = f & 1, s = ['qrs', 'mno', 'DFH', 'uvx'][n]; layer(px, o, 0, function (p) { p.stamp(15, 64 + (f & 1), ['..aaa.', '..aSS.', '..SSs.', '.' + s[1] + s[1] + s[1] + 'sS', '.' + s[2] + s[1] + s[1] + '.s', '.' + s[1] + s[1] + s[0] + '..', '.' + s[1] + s[1] + s[0] + '..'].concat(step ? ['.s.s..', 'bb.bb.'] : ['..ss..', '..sS..', '..bb..'])); }, 'k');
    })();
    layer(px, o, 0, function (p) {                                            // rim and spokes in front
      area(p, 1, 43, 36, 36, function (x, y) {
        var u = x - cx, v = y - cy, d = Math.sqrt(u * u + v * v), a = Math.atan2(v, u) - turn, k; if (d > R + 1.2) return null; if (d > R - 1.6) return tone('Eedcb', 1.4 + (u + v) / R * 1.1 + (Math.floor((a + 40) * 2.55) % 4 === 0 && d > R - 0.4 ? 1 : 0)); if (d < 2.4) return d < 1 ? '4' : '2';
        for (k = 0; k < 3; k++) { var s = Math.abs(u * Math.sin(k * 1.0472 + turn) - v * Math.cos(k * 1.0472 + turn)); if (s < 0.75) return (u + v) < 0 ? 'e' : 'c'; } return null;
      });
    }, 'a');
    layer(px, o, 1, function (p) {                                            // the mast, its braces, and the long arm
      p.line(25, 76, 30, 40, 'd').line(26, 76, 31, 40, 'c').line(27, 76, 32, 40, 'b'); p.line(44, 76, 34, 44, 'd').line(45, 76, 35, 44, 'c').line(46, 76, 36, 44, 'b'); p.rect(28, 58, 13, 2, 'd').rect(28, 60, 13, 1, 'b');
      p.rect(30, 18, 5, 40, 'c').rect(30, 18, 1, 40, 'e').rect(31, 18, 1, 40, 'd').rect(34, 18, 1, 40, 'b'); [24, 36, 50].forEach(function (y) { p.rect(30, y, 5, 2, 'E').rect(30, y + 1, 5, 1, 'c'); });
      for (i = 0; i < 5; i++) p.line(8, 40 + i, 47, 5 + i, 'Eddcb'[i]); p.line(33, 38, 41, 16, 'd').line(34, 38, 42, 16, 'b'); p.rect(5, 38, 7, 7, '3').rect(5, 38, 7, 1, '1').rect(5, 38, 1, 7, '2').rect(10, 39, 2, 6, '4').rect(6, 41, 5, 1, 'E').rect(8, 38, 1, 7, 'E');                            // stones tied to the short end hold the balance
    });
    layer(px, o, 0, function (p) { p.line(19, 58, 33, 16, 'E').line(33, 16, 46, 5, 'E'); }, 0);                                                                                              // the rope runs from the wheel over both rollers
    layer(px, o, 0, function (p) { p.disc(33, 16, 2, '2').set(33, 16, '4').disc(46, 6, 2.2, '2').set(46, 6, '4').set(45, 5, 'w').set(32, 15, 'w'); });
    var y = 58 - high; px.rect(48, 7, 1, y - 13, 'E'); for (i = 7; i < y - 6; i += 3) px.set(48, i, 'c');
    layer(px, o, winter ? 1 : 0, function (p) { p.line(48, y - 7, 44, y - 2, 'e').line(48, y - 7, 52, y - 2, 'c'); p.rect(43, y - 2, 10, 9, '2').rect(43, y - 2, 10, 2, 'w').rect(43, y, 2, 7, '1').rect(51, y - 1, 2, 8, '3').rect(43, y + 6, 10, 1, '4').set(46, y + 3, '3').set(49, y + 2, '1').rect(47, y - 2, 1, 9, 'E').set(47, y + 6, 'd'); });
    layer(px, o, 1, function (p) { [[38, 72, 9], [46, 72, 7]].forEach(function (q) { p.rect(q[0], q[1], q[2], 7, '2').rect(q[0], q[1], q[2], 2, '1').rect(q[0], q[1], q[2], 1, 'w').rect(q[0] + q[2] - 2, q[1] + 1, 2, 6, '3').rect(q[0], q[1] + 6, q[2], 1, '4'); }); });          // the next ones wait
    layer(px, o, 0, function (p) { lamp(p, 32, 60, night); }, 'a'); foot(px, o, 3, 48, 81);
  });

  /* ================================================================ dam: the river waits here until it is wanted, and turns on every lamp in town */
  build('dam', 68, 60, { frames: 4, lights: [[8, 18, 1.4], [34, 14, 1.8], [59, 18, 1.4], [56, 47, 2]] }, function (px, o) {
    var f = o.frame & 3, night = o.night, winter = o.season === 3, i, turf = ['jihg', 'ihhg', 'xvdc', 'wwOo'][o.season];
    function wallTop(x) { return 20 - Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((x - 33.5) / 30, 2))) * 3); }                           // it leans back against the water
    area(px, 2, 3, 64, 18, function (x, y) { var d = 3 + Math.abs(x - 33.5) * 0.1 + wave(x, 7, 5) * 2; if (y < d) return null; if (y < d + 1) return 'O'; if (winter && hash((x + y) >> 2, y >> 1, 8) < 0.62) return hash(x >> 2, y, 5) < 0.5 ? 'w' : 'O'; return (x * 3 + y * 9 + f * 9) % 36 < 4 ? 'O' : (x + y * 5 + f * 6) % 24 < 4 ? 'o' : y < 9 ? 'n' : 'm'; });          // the lake it made
    [0, 1].forEach(function (side) {                                          // a hill on each side holds it
      layer(px, o, 0, function (p) {
        area(p, 1, 4, 66, 53, function (x, y) { var k = side ? 66 - x : x - 1, w = 6 + (y - 6) * 0.17 + wave(y + side * 30, 6, 3) * 3 - (y < 9 ? (9 - y) * 1.3 : 0) + (side && y > 36 ? -4 : 0), r, u, out = wave(y + side * 17, 5, 8) * 2.2 + (y < 14 ? (14 - y) * 0.34 : 0) + (y > 50 ? (y - 50) * 0.5 : 0); if (k > w || k < out - 0.6) return null; k -= Math.floor(out); if (y < 14 + wave(x, 4, 7) * 7 || k < 2) return tone(turf, 1 + hash(x >> 1, y >> 1, 6) * 1.8); r = hash(x >> 2, (y + (x >> 1)) >> 2, 4); u = (y + (x >> 1)) % 5 === 4; return u ? '5' : tone(winter ? 'w2334' : '12345', 1 + r * 1.6 + (side ? 0.8 : 0) + (k > w - 1.5 ? 0.6 : 0)); });
      });
    });
    layer(px, o, 0, function (p) {                                            // the wall itself, poured in blocks and streaked by rain
      area(p, 6, 14, 56, 36, function (x, y) { var t = wallTop(x), in1 = 6 + (y - 16) * 0.2, d = y - t; if (d < 5 || x < in1 || x > 67 - in1 - 0.5) return null; var u = (x - 33.5) / 28, j = (x + 100) % 9 === 0 || (y + 2) % 9 === 0; return tone('w1223345', 2 + u * 1.9 + (j ? 1.2 : 0) + (d < 8 ? 1.6 : 0) + (hash(x, 3, 5) < 0.2 && hash(x, y >> 3, 6) < 0.6 ? 0.8 : 0) - (y > 42 ? -0.6 : 0)); });
      for (i = 0; i < 3; i++) { var gx = 14 + i * 13; if (i === 2) gx = 40; p.rect(gx, 25, 9, 6, '4').rect(gx, 25, 9, 1, '5').rect(gx + 1, 26, 7, 5, 'K').rect(gx - 1, 24, 11, 1, 'w'); }
    });
    [15, 28, 41].forEach(function (x, k) {                                    // three gates, and the water that is let go
      if (winter && k !== 1) { layer(px, o, 0, function (p) { [[0, 9], [2, 15], [4, 11], [6, 7]].forEach(function (q) { p.rect(x + q[0], 29, 1, q[1], 'O').set(x + q[0], 29, 'w').set(x + q[0], 28 + q[1], 'o'); }); }, 'n'); return; }          // in winter two of them hang full of ice
      area(px, x, 28, 7, 24, function (a, y) { var s = (y * 2 - f * 6 + Math.floor(hash(a, k, 5) * 12) + 96) % 12; return y < 30 && (a === x || a === x + 6) ? null : s < 5 ? 'w' : s < 9 ? 'O' : a === x + 6 ? 'n' : 'o'; });
    });
    layer(px, o, 0, function (p) {                                            // foam, and the river goes on, a little quieter
      area(p, 8, 47, 52, 11, function (x, y) { var u = (x - 32) / 25, v = (y - 52) / 5.6, d = u * u + v * v, w = hash((x + f * 3) >> 1, (y + f) >> 1, 8), near = Math.min(Math.abs(x - 18.5), Math.abs(x - 31.5), Math.abs(x - 44.5)); if (d > 1 + (hash(x >> 1, 2, 5) - 0.5) * 0.12) return null; if (d > 0.8) return y > 52 ? (hash(x >> 2, 4, 6) < 0.4 ? '3' : '2') : '1'; if (near < 5.5 && y < 53 && w < 0.95 - (y - 47) * 0.12 && !(winter && Math.abs(x - 31.5) > 6)) return w < 0.45 ? 'w' : 'O'; return (x * 2 + y * 5 + f * 5) % 20 < 4 ? 'O' : w < 0.3 ? 'o' : 'n'; });
    });
    layer(px, o, 1, function (p) {                                            // the way along the top, with a rail and a little house in the middle
      for (i = 5; i < 63; i++) { var t = wallTop(i); p.rect(i, t + 1, 1, 4, 'w').set(i, t + 2, '1').set(i, t + 3, '2').set(i, t + 4, '4'); if (i % 4 === 1) p.rect(i, t - 2, 1, 3, '3'); p.set(i, t - 2, '2'); }
    });
    layer(px, o, 0, function (p) { p.rect(28, 7, 12, 12, 'w').rect(37, 7, 3, 12, '2').rect(28, 18, 12, 1, '3'); pane(p, 30, 10, 6, 4, night); p.rect(26, 5, 16, 3, 'F').rect(26, 5, 16, 1, 'H').rect(38, 6, 4, 2, 'D'); if (winter) p.rect(26, 4, 16, 2, 'w'); });
    [7, 58].forEach(function (x) { layer(px, o, 0, function (p) { p.rect(x + 1, 13, 1, 8, '3'); p.rect(x, 11, 3, 3, night ? 'x' : 'O').set(x, 11, night ? 'X' : 'w').rect(x, 10, 3, 1, '4'); }); });
    layer(px, o, 0, function (p) {                                            // and the house where the wheels turn
      p.rect(49, 41, 16, 14, 'E').rect(61, 41, 4, 14, 'd').rect(49, 53, 16, 2, '3'); pane(p, 51, 45, 3, 6, night); pane(p, 56, 45, 3, 6, night); p.rect(61, 46, 3, 7, 'q').rect(63, 46, 1, 7, 'p'); for (i = 0; i < 3; i++) p.rect(48 - (i > 1 ? 1 : 0), 38 + i, 18 + (i > 1 ? 1 : 0), 1, winter ? 'w' : 'srq'[i]); p.rect(47, 41, 19, 1, 'p');
      p.rect(52, 31, 1, 7, '4').rect(58, 31, 1, 7, '4').rect(50, 32, 11, 1, '4'); [50, 52, 58, 60].forEach(function (x) { p.rect(x, 30, 1, 2, 'H'); }); p.stamp(54, 32, ['.xv', 'xv.', 'vXv', '.xv', 'xv.']);
    });
    foot(px, o, 2, 64, 57);
  });

  /* ================================================================ siren. state 1: it means it */
  build('siren', 32, 70, { frames: 4, lights: [[15, 5, 2]] }, function (px, o) {
    var on = o.state & 1, f = o.frame & 3, winter = o.season === 3, i, c = ['1', '2', '3'];
    layer(px, o, 1, function (p) { p.rect(8, 62, 16, 5, '2').rect(8, 62, 16, 1, 'w').rect(8, 63, 2, 4, '1').rect(20, 63, 4, 4, '3').rect(8, 66, 16, 1, '4'); });
    layer(px, o, 0, function (p) { p.rect(14, 9, 4, 53, '2').rect(14, 9, 1, 53, 'w').rect(16, 9, 2, 53, '3').rect(17, 9, 1, 53, '4'); for (i = 28; i < 60; i += 5) p.rect(12, i, 8, 1, '4').set(12, i, '2'); [24, 46].forEach(function (y) { p.rect(14, y, 4, 4, 'r').rect(14, y, 1, 4, 's').rect(16, y, 2, 4, 'q'); }); });
    layer(px, o, 1, function (p) { p.rect(18, 48, 8, 10, 'F').rect(18, 48, 8, 1, 'H').rect(18, 48, 1, 10, 'H').rect(24, 49, 2, 9, 'D').rect(20, 50, 3, 2, on ? (f & 1 ? 'x' : 'r') : 'i'); p.stamp(20, 53, ['.x.', 'xv.', '.xv', '.v.']); });
    layer(px, o, 1, function (p) { p.rect(12, 10, 8, 14, '3').rect(12, 10, 8, 1, '1').rect(12, 10, 1, 14, '2').rect(18, 11, 2, 13, '4'); });                                     // two pairs of horns, left and right
    [[12, 0], [19, 1]].forEach(function (q) {
      [-1, 1].forEach(function (d) { layer(px, o, winter ? 1 : 0, function (p) { for (i = 0; i < 9; i++) { var h = [1, 1, 1.4, 1.8, 2.2, 2.7, 3.3, 4, 4.4][i], X = d < 0 ? 11 - i : 20 + i; area(p, X, Math.round(q[0] + 1 - h), 1, Math.round(h * 2), function (x, y) { return i > 7 ? (y < q[0] ? 's' : 'r') : tone(d < 0 ? 'wX1x2v3' : 'X1x2v34', (y - q[0] - 1 + h) / h * 2.4 + (q[1] ? 0.6 : 0)); }); } }); });
    });
    layer(px, o, 0, function (p) {                                            // the lamp turns
      p.rect(11, 8, 10, 2, '4').rect(11, 8, 10, 1, '2'); area(p, 12, 2, 8, 6, function (x, y) { var u = (x - 15.5) / 4, v = Math.max(0, 5 - y) / 3.6, beam; if (u * u + v * v > 1.02) return null; beam = on || o.night ? Math.abs(u - [-0.6, 0, 0.6, 9][f]) : 9; return beam < 0.2 ? 'w' : beam < 0.5 ? 'S' : u < -0.4 && v > 0 ? 's' : u > 0.4 ? 'q' : 'r'; });
    });
    if (on) [-1, 1].forEach(function (d) { for (i = 0; i < 2; i++) { var r = 2 + ((f + i * 2) % 4) * 1.4, X = d < 0 ? 2 : 29, a; for (a = -5; a <= 5; a++) { var x = X + d * (Math.cos(a / 5) * r - r * 0.3) * 0.6, y = 16 + Math.sin(a / 5) * r * 2.4; if (x >= 0 && x < 32) px.set(x, y, i ? 'r' : 'X'); } } });
    foot(px, o, 7, 18, 67);
  });

  /* ================================================================ weather radar: a dish that never stops looking around, and somebody below who reads what it sees */
  build('weather_radar', 44, 80, { frames: 12, lights: [[13, 66, 2], [22, 34, 1.2]] }, function (px, o) {
    var night = o.night, winter = o.season === 3, f = o.frame % 12, a = f / 12 * 6.2832 + 0.35, c = Math.cos(a), s = Math.sin(a), i;
    layer(px, o, 0, function (p) {                                            // three legs, painted so that nobody flies into them
      for (i = 0; i < 42; i++) { var y = 35 + i, w = 5 + i * 0.27, k = Math.floor(i / 7) & 1; p.rect(Math.round(21.5 - w), y, 2, 1, k ? 'r' : 'w').rect(Math.round(20.5 + w), y, 2, 1, k ? 'q' : '2').set(Math.round(22.5 - w), y, k ? 'q' : '1').set(Math.round(21.5 + w), y, k ? 'p' : '3'); }
      for (i = 0; i < 4; i++) { var y0 = 36 + i * 10, y1 = y0 + 10, w0 = 5 + (y0 - 35) * 0.27, w1 = 5 + (y1 - 35) * 0.27; p.line(21.5 - w0, y0, 20.5 + w1, y1, '3').line(20.5 + w0, y0, 22.5 - w1, y1, '2').rect(Math.round(21.5 - w1), y1, Math.round(w1 * 2), 1, '2').rect(Math.round(21.5 - w1), y1 + 1, Math.round(w1 * 2), 1, '4'); }
    });
    layer(px, o, 1, function (p) { p.rect(12, 32, 20, 3, '2').rect(12, 32, 20, 1, 'w').rect(12, 34, 20, 1, '4'); for (i = 12; i < 32; i += 4) p.rect(i, 27, 1, 5, '3'); p.rect(12, 27, 20, 1, '1'); p.rect(21, 34, 2, 2, night ? 'r' : 'q'); });
    layer(px, o, 0, function (p) { p.rect(19, 21, 6, 11, '3').rect(19, 21, 2, 11, '1').rect(24, 21, 1, 11, '5').rect(18, 28, 8, 4, '2').rect(18, 28, 8, 1, 'w').rect(24, 29, 2, 3, '4'); });
    layer(px, o, winter ? 1 : 0, function (p) {                               // the dish: a wide bowl from the front, a sliver from the side, ribs on the back
      var rx = Math.max(3, 14 * Math.abs(c)), ry = 11.5, cx = 21.5 + s * 2.5, cy = 13;
      if (c <= 0) p.rect(Math.round(21.5 + s * 9 - 2), 12, 4, 3, '4');
      area(p, 3, 1, 38, 25, function (x, y) {
        var u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v, rib; if (d > 1.02) return null;
        if (c > 0) { if (d > 0.84) return u + v < 0 ? 'w' : '2'; if (Math.abs(d - 0.36) < 0.05) return '2'; return tone('43221w', 2.6 + u * 1.7 + v * 1.7 + (1 - d) * 0.4); }
        rib = Math.abs(u) < 0.1 || Math.abs(Math.abs(u) - 0.55) < 0.07 || Math.abs(v) < 0.06; return d > 0.9 ? '3' : tone('w12334', 1.6 + u * 1.5 + v * 1.6 + (rib ? 1.1 : 0));
      });
      if (c > 0) { var hx = Math.round(cx + s * 10), hy = 13; [[-0.6, -0.55], [0.6, -0.5], [0, 0.8]].forEach(function (q) { p.line(cx + q[0] * rx, cy + q[1] * ry, hx, hy, '4'); }); p.rect(hx - 1, hy - 1, 3, 3, 'r').set(hx - 1, hy - 1, 's').set(hx + 1, hy + 1, 'q'); } else p.rect(Math.round(cx - s * 2) - 2, 10, 4, 6, '4').rect(Math.round(cx - s * 2) - 2, 10, 1, 6, '2');
      if (Math.abs(c) < 0.3) { var g = s > 0 ? 1 : -1; p.line(cx, 6, cx + g * 9, 13, '3').line(cx, 20, cx + g * 9, 13, '4').rect(Math.round(cx + g * 9) - 1, 12, 3, 3, 'r'); }
    });
    layer(px, o, 0, function (p) {                                            // the hut
      p.rect(4, 59, 17, 17, 'w').rect(18, 59, 3, 17, '2').rect(4, 74, 17, 2, '3').rect(3, 57, 19, 3, 'm').rect(3, 57, 19, 1, 'n').rect(18, 58, 4, 2, 'l'); if (winter) p.rect(3, 56, 19, 2, 'w'); pane(p, 6, 62, 6, 6, night); p.rect(9, 62, 1, 6, '3').rect(5, 68, 8, 1, '2'); p.rect(14, 63, 4, 11, 'F').rect(14, 63, 1, 11, 'H').set(16, 68, 'x'); p.stamp(6, 64, night ? ['.hi', 'hij'] : ['.gh', 'ghi']);
    });
    layer(px, o, 1, function (p) { p.rect(29, 63, 6, 13, '2').rect(29, 63, 6, 1, 'w').rect(33, 64, 2, 12, '3'); [66, 69, 72].forEach(function (y) { p.rect(30, y, 3, 1, '4'); }); p.set(33, 65, night ? 'i' : 'g'); p.line(35, 70, 38, 75, '5'); });
    foot(px, o, 3, 36, 77);
  });

  /* ================================================================ recycling yard: what was thrown away comes here to be something else */
  build('recycling_yard', 52, 48, { frames: 12, lights: [[8, 12, 1.8], [44, 12, 1.8]] }, function (px, o) {
    var night = o.night, winter = o.season === 3, n = kind(o), f = night ? 0 : o.frame % 12, down = [0, 2, 5, 8, 8, 6, 3, 0, 0, 0, 0, 0][f], has = f > 3 && f < 9, along = [0, 0, 0, 0, 0, 0, 0, 3, 7, 7, 4, 0][f], i, HEAP = ['1234k5', 'HFDOoH', 'rvnxqm'], cut;
    layer(px, o, 1, function (p) {                                            // concrete walls, open to the front
      area(p, 2, 16, 48, 16, function (x, y) { return y === 16 ? 'w' : y === 17 ? '1' : (x - 2) % 16 === 0 || (y - 16) % 8 === 7 ? '4' : tone('23345', 0.4 + (x > 44 ? 1 : 0) + (y > 28 ? 1 : 0) + (hash(x >> 1, y >> 1, 5) < 0.12 ? 1 : 0)); });
      [2, 17, 33, 47].forEach(function (x) { p.rect(x, 14, 3, 24, '2').rect(x, 14, 3, 2, 'w').rect(x + 2, 16, 1, 22, '4').rect(x, 16, 1, 22, '1'); });
    });
    [5, 20, 36].forEach(function (x0, k) {                                    // metal, glass and all the rest, each on its own heap
      layer(px, o, winter ? 1 : 0, function (p) {
        for (i = 0; i < 46; i++) { var t = hash(i, k + n * 3, 4), h = i / 46, x = x0 + 5.5 + (t - 0.5) * 12.5 * (1 - h * 0.72), y = 36 - h * 13 + hash(i, k, 5) * 2, c = HEAP[k].charAt(Math.floor(hash(i, k, 6) * 6)); if (k === 1) p.rect(Math.round(x), Math.round(y) - 1, 1, 3, c).set(Math.round(x) + 1, Math.round(y) + 1, 'D').set(Math.round(x), Math.round(y) - 1, 'O'); else p.rect(Math.round(x), Math.round(y), 2 + (i & 1), 2, c).set(Math.round(x), Math.round(y), k ? 'w' : '1'); }
        if (k === 0) { p.stamp(x0 + 5, 28, ['.2.2.', '23332', '.3k3.', '23332', '.2.2.']); p.stamp(x0, 32, ['1223', 'rwwq', 'rwwq', '2334']); } if (k === 1) p.stamp(x0 + 6, 29, ['.h.', '.i.', 'ihg', 'ihg', 'iwg', 'ihg', 'hgg']); if (k === 2) p.stamp(x0, 30, ['.xx.', 'xvvu', 'xwvu', 'xvvu', '.uu.']);
      });
    });
    layer(px, o, 1, function (p) { p.rect(1, 4, 2, 34, 'v').rect(2, 4, 1, 34, 't').rect(49, 4, 2, 34, 'v').rect(50, 4, 1, 34, 't'); p.rect(1, 3, 50, 3, 'v').rect(1, 3, 50, 1, 'x').rect(1, 5, 50, 1, 't'); for (i = 4; i < 50; i += 6) p.rect(i, 4, 2, 1, 'k'); });          // a bridge on two legs, and a magnet that runs along it
    cut = 8 + along * 2; layer(px, o, 0, function (p) { p.rect(cut - 1, 2, 9, 5, '4').rect(cut - 1, 2, 9, 1, '2').rect(cut + 6, 3, 2, 4, '5').rect(cut, 6, 2, 2, 'k').rect(cut + 5, 6, 2, 2, 'k'); p.rect(cut + 3, 7, 1, 4 + down, '5'); p.rect(cut, 11 + down, 7, 2, 'r').rect(cut, 11 + down, 7, 1, 's').rect(cut - 1, 13 + down, 9, 1, '4'); if (has) p.stamp(cut, 14 + down, ['12.223.', '.3322.4', '..4.3..']); });
    [3, 43].forEach(function (x) { layer(px, o, 0, function (p) { p.rect(x, 9, 6, 1, '4').rect(x + 1, 10, 4, 2, night ? 'X' : 'O').rect(x + 1, 11, 4, 1, night ? 'x' : 'o'); }); });
    layer(px, o, 1, function (p) {                                            // what leaves again: bales, neatly tied
      [[14, 37, 'r', 'q', 's'], [24, 37, '2', '3', '1']].forEach(function (q) { p.rect(q[0], q[1], 9, 8, q[2]).rect(q[0], q[1], 9, 1, q[4]).rect(q[0] + 7, q[1] + 1, 2, 7, q[3]).rect(q[0], q[1] + 7, 9, 1, q[3]); for (i = 0; i < 9; i++) p.set(q[0] + 1 + (i * 4) % 7, q[1] + 1 + (i * 5) % 6, i & 1 ? q[3] : q[4]); p.rect(q[0] + 2, q[1], 1, 8, 'k').rect(q[0] + 6, q[1], 1, 8, 'k'); });
    });
    layer(px, o, 1, function (p) { p.rect(35, 34, 13, 11, 'h').rect(35, 34, 13, 2, 'i').rect(35, 34, 1, 11, 'i').rect(46, 36, 2, 9, 'g').rect(35, 44, 13, 1, 'f'); p.stamp(38, 36, ['..www.w', '.w...ww', 'w...www', '.......', 'www...w', 'ww...w.', 'w.www..']); p.rect(36, 45, 2, 1, '5').rect(45, 45, 2, 1, '5'); });
    layer(px, o, 1, function (p) { p.stamp(5, 37, ['.d....d.', 'dEddddEc', 'cbbbbbbb', 'EddddddE', '.c....b.', '.c....b.', '.c....b.']); p.stamp(6, 34, ['.OH.r', 'oHHDr', 'oHHDq']); });          // a bench to sort on
    foot(px, o, 2, 48, 45);
  });

  /* ================================================================ how they stand in the world */
  build('dike_row', 48, 31, {}, dike);
  var look = G._.buildLook, flat = G._.liesFlat;
  /* A dike is drawn for its own place, so that several of them join; one that runs away from us looks different. */
  G._.buildLook = function (b) { return b.k === 'dike' ? (b.h > b.w ? 'dike_side' : 'dike_row') : look(b); };
  /* People walk on the sand of the ring and along the edge of the pond, so both are drawn before everybody who stands. */
  G._.liesFlat = function (b) { return b.k === 'wrestling_ring' || b.k === 'fish_pond' || (flat ? flat(b) : false); };
})();
/* Garden of Two — buildings, part 13: the places people think of once there is a climate, a law, a flood and a neighbor to write to (design/MORE.md).
   A town hall, a courthouse, a post house, a greenhouse, a dike, a dam, a treadwheel crane, a house on stilts, an ice house, a storm cellar, a cistern, a law stone, a wrestling ring, a fish pond, a tree nursery,
   a fire pump, a siren, a weather radar and a recycling yard. Each one draws its own line and its own snow. */
(function () {
  'use strict';
  const B = G._.brush, hash = G.hash, noise = B.noise, clamp = B.clamp, lay = G._.lay, TAU = B.TAU, kind = o => Math.min(3, Math.floor((o.v || 0) * 4));
  const STONE = 'w12345Ik', st = n => STONE[n < 0 ? 0 : n > 7 ? 7 : Math.round(n)];

  /* ================================================================ what several of them are made of */
  /* Grass where something meets the ground, in the colors of the season. list: [[x, y, which of four tufts], ...] */
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.'], ['...j...', '.i.h.i.', 'jhi.hih', '.ihghh.', '..ggg..']], TURN = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  const grass = (px, o, list) => { list.forEach(([x, y, n]) => { const m = TURN[o.season], t = TUFTS[n & 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); }); return px; };
  /* Light on whatever is near a lamp at night: warm right beside it, a little lighter farther away. */
  const shine = (px, cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.2); x <= cx + r * 1.2; x++) { const d = Math.hypot((x - cx) / 1.2, y - cy) / r + ((x + y) & 1) * 0.06, c = px.get(x, y); if (c !== '.' && d <= 1) px.set(x, y, d < 0.42 ? B.WARM[c] || c : B.LIT[c] || c); } return px; };
  /* A round column with its foot and its head, w wide. */
  function column(px, x, y0, y1, w, t) { t = t || 'w1124'; for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) px.set(x + i, y, t[Math.min(4, Math.floor(i / w * 5))]); return px.rect(x - 1, y0, w + 2, 1, 'w').rect(x - 1, y0 + 1, w + 2, 1, '2').rect(x + w, y0, 1, 2, '3').rect(x - 1, y1 - 1, w + 2, 1, '1').rect(x - 1, y1, w + 2, 1, '3').rect(x + w, y1 - 1, 1, 2, '4'); }
  /* A flight of steps toward us, n of them, h high each, wider from step to step. y: the top of the first. swept: in winter somebody has cleared the middle. */
  function stairs(px, x0, x1, y, n, h, by, cold) { for (let k = 0; k < n; k++) { const a = x0 - k * by, b = x1 + k * by; for (let x = a; x <= b; x++) for (let j = 0; j < h; j++) { const snow = cold && j < h - 1 && (x < a + (x1 - x0) * 0.2 || x > b - (x1 - x0) * 0.2) && noise(x / 3, k, 7) > 0.25; px.set(x, y + k * h + j, snow ? (j ? 'O' : 'w') : j === 0 ? 'w' : j === h - 1 ? (k === n - 1 ? '5' : '4') : x > b - 4 ? '4' : B.mod(x * 3 + k * 7, 31) < 2 ? '4' : '2'); } } return px; }
  /* A row of small turned posts under a rail. */
  function balusters(px, x0, x1, y, h, cold) { for (let x = x0; x <= x1; x++) { const k = (x - x0) % 3; for (let j = 2; j < h - 1; j++) px.set(x, y + j, k === 0 ? 'w' : k === 1 ? '2' : '5'); px.set(x, y, 'w').set(x, y + 1, '2').set(x, y + h - 1, '1').set(x, y + h, '3'); } if (cold) px.rect(x0, y - 1, x1 - x0 + 1, 1, 'w'); return px; }
  /* A tall window with a round top, w x h on the outside, in a frame of stone; sill below it. */
  function archWindow(px, x, y, w, h, lit, t, cold) {
    t = t || 'w13'; const r = w / 2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i + 0.5 - r, v = r - j - 0.5, d = v > 0 ? Math.hypot(u, v) : Math.abs(u); if (d > r) continue; if (d > r - 1.1) { px.set(x + i, y + j, u + (v > 0 ? -v : 0) < 0 ? t[0] : t[2]); continue; } const g = i + j; px.set(x + i, y + j, lit ? (g < 5 ? 'X' : j > h * 0.72 ? 'v' : 'x') : j < r - 1 || i === 1 ? 'l' : g % 11 === 6 || g % 11 === 7 ? 'o' : g % 11 === 9 ? 'n' : 'm'); }
    for (let j = 1; j < h; j++) if (w > 6) px.set(x + Math.floor(r) - (w % 2 ? 0 : 1), y + j, lit ? 't' : t[1]); for (let k = 1; k * 5 + r < h - 1; k++) px.rect(x + 1, Math.round(y + r) + k * 5 - 2, w - 2, 1, lit ? 't' : t[1]); return px.rect(x - 1, y + h, w + 2, 1, cold ? 'w' : t[0]).rect(x - 1, y + h + 1, w + 2, 1, t[2]);
  }
  /* The face of a clock, r wide, with a ring of gold. at: where its hands are, 0 to 12. */
  function clock(px, cx, cy, r, at, lit) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue; px.set(cx + x, cy + y, d > r - 0.8 ? (x + y < -1 ? 'x' : x + y > 2 ? 't' : 'v') : lit ? (d > r - 2 ? 'x' : 'X') : d > r - 1.9 && x + y > 1 ? '1' : 'w'); }
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([a, b]) => px.set(cx + a * (r - 2), cy + b * (r - 2), '4')); const m = (at % 1) * TAU, h = at / 12 * TAU; for (let i = 0; i <= r - 2; i++) px.set(cx + Math.sin(m) * i, cy - Math.cos(m) * i, 'I'); for (let i = 0; i <= r - 3.6; i++) px.set(cx + Math.sin(h) * i, cy - Math.cos(h) * i, 'q'); return px.set(cx, cy, 'I');
  }
  /* A dome in ribs, its lower edge at y, rx to each side and h high. ramp: six tones, dark to light. */
  function dome(px, cx, y, rx, h, ramp, cold, seed) { ramp = B.RAMP[ramp] || ramp; for (let j = 0; j <= h; j++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) { const v = j / (h + 0.6), w = Math.sqrt(1 - v * v) * rx, u = (x - cx) / Math.max(0.5, w); if (Math.abs(u) > 1.02) continue; const a = Math.asin(clamp(u, -1, 1)) / Math.PI + 0.5, k = B.mod(a * 9, 1), lie = cold && v > 0.4 + noise(x / 3, 1, seed || 3) * 0.25; let i = u < -0.75 ? 3 : u < 0 ? 4 : u < 0.5 ? 3 : u < 0.85 ? 2 : 1; if (k < 0.16) i += 1; else if (k > 0.86) i -= 1; if (j < 2) i -= 1; px.set(x, y - j, lie ? (u > 0.6 ? '2' : u > 0.2 ? '1' : 'w') : ramp[clamp(i, 0, 5)]); } return px; }
  /* A clipped bush in a pot. */
  const POT = ['tJJttW', '.VWWV.', '.JttW.', '.tWWV.', '..VV..'];
  const potted = (px, o, x, y, r) => { lay(px, q => q.stamp(x - 3, y - 4, POT)); if (o.season === 3) lay(px, q => q.leaves([[x, y - 5 - r, r, r]], 5, 'ffghh').rect(x - 2, y - 5 - r * 2, 4, 1, 'w').rect(x - 3, y - 4 - r * 2, 5, 1, 'w').set(x + 2, y - 4 - r * 2, 'O')); else lay(px, q => q.leaves([[x, y - 5 - r, r, r]], 5, o.season === 2 ? 'fghie' : 'fghij')); return px; };
  /* Somebody, as large as everybody else, for whoever stands on a balcony, in a wheel or behind a counter. n: which of four. */
  const FOLK = [{ sex: 'f', hair: 4, dye: 3, skin: 1, style: 2 }, { sex: 'm', hair: 2, dye: 1, skin: 1, style: 1, beard: 1 }, { sex: 'm', hair: 6, dye: 5, skin: 2, style: 3, beard: 1 }, { sex: 'f', hair: 3, dye: 6, skin: 3, style: 4 }];
  const extra = G._.extra = (n, o) => { const q = FOLK[n & 3]; return G._.personPx({ id: 900 + n, sex: q.sex, look: { skin: q.skin, hair: q.hair, style: q.style, eyes: 0, beard: q.beard || 0, dye: q.dye }, wear: { id: o.wear || 'dyed_clothes', since: 0 }, tool: o.tool, trait: {}, need: {} }, Object.assign({ move: 'stand', dir: 0, stage: 'adult' }, o)); };
  /* A pigeon: 0 looks, 1 pecks, 2 struts, 3 takes off. */
  const PIGEON = [['..44..', '.wkv..', '.FD...', '45544.', '.II554', '..s...'], ['......', '......', '..554.', '.5II54', 'FD455.', 'vk..s.'], ['...44.', '..wkv.', '.DF5..', '45545.', '4II55.', '.s....'], ['I..I..', '45.I5.', '.45I54', '..FD4k', '455I..', '......']], pigeon = (px, x, y, k, white) => lay(px, q => { q.stamp(x, y, PIGEON[k]); if (white) q.swap({ 4: 'w', 5: '1', I: '3', F: 'w', D: '2' }); });

  /* ================================================================ the town hall: a wide stair, a balcony on four columns, tall windows, and over everything a clock, a bell and a flag */
  const HALL = { roof: ['tile', 'blue', 'teal', 'slate'], cloth: ['srq', 'onm', 'HFD', 'xvt'], door: ['srq', 'onm', 'HFD', 'dcb'], flag: ['pqrsS', 'lmnoO', 'fDFHO', 'tuvxX'] };
  function townHall(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, ramp = B.RAMP[HALL.roof[n]], cloth = HALL.cloth[n]; let x, y;
    /* the main house: two floors of plaster between corners of cut stone */
    px.plaster(5, 58, 54, 48, 0, 3 + n); for (y = 58; y < 104; y++) { const k = Math.floor((y - 58) / 4) & 1; for (x = 0; x < (k ? 5 : 4); x++) px.set(5 + x, y, (y - 58) % 4 === 3 ? '3' : x === (k ? 4 : 3) ? '2' : x === 0 ? 'w' : '1').set(58 - x, y, (y - 58) % 4 === 3 ? '4' : x === 0 ? '4' : x === (k ? 4 : 3) ? '2' : '3'); }
    px.rect(4, 80, 56, 1, 'w').rect(4, 81, 56, 1, '1').rect(4, 82, 56, 1, '3').shade(5, 83, 54, 1); px.stones(4, 101, 59, 107, 4, 21).rect(4, 100, 56, 1, '1');
    [[11, 0], [46, 1]].forEach(([a, k]) => { archWindow(px, a, 85, 8, 14, night, 'w13', cold); px.rect(a - 1, 62, 10, 16, '1').rect(a - 1, 62, 10, 1, 'w').rect(a + 8, 63, 1, 15, '3').window(a, 63, 8, 14, { panes: 2, bars: 2, lit: night, frame: '123', sill: false }); if (cold) px.rect(a - 1, 78, 10, 1, 'w').rect(a - 1, 79, 10, 1, '2'); else px.flowerbox(a - 1, 78, 10, 7 + k + n, 0); });
    px.shade(5, 58, 54, 3);
    /* the roof in its whole plane, with two small dormers */
    const L = y => 13 - Math.round((y - 38) * 0.62), roof = (a, b) => a >= L(b) && a <= 63 - L(b); lay(px, q => { q.tiles(0, 38, 63, 56, roof, ramp, 31); for (x = L(38); x <= 63 - L(38); x++) q.set(x, 37, ramp[x % 6 ? 5 : 3]).set(x, 38, ramp[2]); for (y = 39; y < 57; y++) q.set(L(y), y, ramp[5]).set(63 - L(y), y, ramp[1]); if (cold) q.snowed(0, 37, 63, 56, roof, 5 + n); q.rect(3, 57, 58, 1, cold ? 'w' : '1').rect(3, 58, 58, 1, '3'); });
    [[10, 0], [48, 1]].forEach(([a]) => lay(px, q => { q.rect(a, 46, 7, 9, 'U').rect(a + 6, 47, 1, 8, 'Z').window(a + 1, 47, 5, 7, { panes: 1, lit: night, frame: '123', sill: false }); for (y = 0; y < 4; y++) q.rect(a + 3 - y, 42 + y, 1 + y * 2, 1, cold ? 'w' : ramp[4]).set(a + 3 + y, 42 + y, cold ? '1' : ramp[2]); q.rect(a - 1, 46, 9, 1, cold ? 'w' : ramp[1]); }));
    /* the shadow of the tower and of the middle part */
    for (y = 40; y < 57; y++) px.shade(43, y, 3 + ((y - 40) >> 2), 1); for (y = 60; y < 100; y++) px.shade(45, y, 5, 1);
    /* the tower: clock, bell, dome */
    lay(px, q => { q.plaster(22, 32, 20, 20, 0, 11); for (y = 32; y < 50; y++) q.set(22, y, 'w').set(23, y, y % 4 === 3 ? '2' : '1').set(24, y, y % 4 === 3 ? '3' : '1').set(41, y, '4').set(40, y, y % 4 === 3 ? '4' : '3').set(39, y, y % 4 === 3 ? '3' : '2'); q.rect(20, 30, 24, 1, cold ? 'w' : 'w').rect(20, 31, 24, 1, '1').rect(20, 32, 24, 1, '3').shade(22, 33, 20, 1); });
    clock(px, 32, 40, 6, 10.17, night);
    lay(px, q => { q.rect(23, 18, 18, 12, night ? 'V' : 'k'); if (night) q.rect(27, 20, 10, 10, 'W').rect(29, 22, 6, 6, 'u'); q.rect(23, 28, 18, 2, '2').rect(23, 28, 18, 1, '1'); [23, 29, 34, 39].forEach((a, k) => { q.rect(a, 18, 2, 10, k > 2 ? '3' : 'w').rect(a + 1, 18, 1, 10, k > 2 ? '4' : '2'); }); q.rect(22, 17, 20, 1, 'w').rect(22, 18, 20, 1, '3'); });
    lay(px, q => { dome(q, 31.5, 16, 10, 8, ramp, cold); q.rect(30, 5, 4, 3, 'x').rect(32, 6, 2, 2, 'v').rect(31, 4, 2, 1, 'X'); }); lay(px, q => q.rect(31, 0, 1, 5, 'e').rect(32, 0, 1, 5, 'b'));
    /* the middle part stands forward: a gable with a wreath of gold, a window as high as a door, and the balcony */
    lay(px, q => { q.plaster(19, 56, 26, 27, 0, 8).rect(19, 56, 2, 27, 'w').rect(43, 56, 2, 27, '2'); for (y = 0; y < 10; y++) { const h = Math.round(1 + y * 1.55); q.rect(32 - h, 47 + y, h * 2, 1, y > 2 ? 'U' : '1'); for (x = 0; x < 3; x++) q.set(31 - h - x + 1, 47 + y, cold ? 'w' : 'w12'[x === 0 ? 2 : x === 1 ? 1 : 0]).set(32 + h + x - 1, 47 + y, cold ? '1' : x === 0 ? '2' : '3'); } q.rect(16, 57, 32, 1, 'w').rect(16, 58, 32, 1, '2').rect(16, 59, 32, 1, '4'); });
    px.stamp(29, 50, ['.ixxi.', 'ixvvxi', 'hv..vh', '.hvvh.']).rect(25, 60, 14, 23, '1').rect(25, 60, 14, 1, 'w').rect(38, 61, 1, 22, '3').window(26, 61, 12, 21, { panes: 2, bars: 2, lit: night, frame: '123', sill: false }); [[20, 0], [40, 1]].forEach(([a, k]) => { for (y = 61; y < 78; y++) for (x = 0; x < 4; x++) if (y < 76 || (x > 0 && x < 3) || (y < 77)) px.set(a + x, y, y === 61 ? 'x' : y === 67 || y === 71 ? 'x' : cloth[Math.min(2, x + (k ? 1 : 0) - (x > 2 ? 1 : 0))]); });       // cloth in the colors of the house
    /* the way in, dark behind the columns */
    px.rect(18, 83, 28, 24, 'Z'); px.shade(18, 83, 28, 24); px.rect(24, 82, 16, 25, '1').rect(39, 83, 1, 24, '3').door(25, 82, 14, 25, { arch: 1, ramp: HALL.door[n], lit: night, step: false }); px.shade(18, 83, 28, 4);
    lay(px, q => { q.rect(15, 80, 34, 1, 'w').rect(15, 81, 34, 1, '1').rect(15, 82, 34, 1, '3'); balusters(q, 16, 47, 73, 7, cold); q.rect(15, 72, 3, 9, '1').rect(15, 72, 3, 1, 'w').rect(17, 73, 1, 8, '3').rect(46, 72, 3, 9, '2').rect(46, 72, 3, 1, 'w').rect(48, 73, 1, 8, '4'); });
    [17, 42].forEach(a => lay(px, q => column(q, a, 83, 106, 4))); [22, 38].forEach((a, k) => lay(px, q => column(q, a - (k ? 0 : 0), 83, 106, 3)));
    [[14, 0], [49, 1]].forEach(([a]) => { px.rect(a, 86, 1, 2, '5'); if (night) shine(px, a, 91, 8); px.lantern(a - 2, 88, night); });
    lay(px, q => stairs(q, 14, 49, 107, 3, 3, 3, cold)); [[9, 0], [54, 1]].forEach(([a]) => potted(px, o, a, 114, 4));
    grass(px, o, [[4, 115, 1], [60, 115, 2]]);
  }

  /* ================================================================ the courthouse: a high stair, six columns, a gable with the scales in it, a copper dome gone green, and on top of it the scales themselves, that never quite come to rest */
  const COURT = { door: ['dcb', 'HFD', 'srq', 'onm'], dome: ['teal', 'teal', 'blue', 'gold'] };
  /* A pair of scales in gold, tip: how far they lean, -2 to 2. */
  function scales(px, cx, y, tip) { lay(px, q => { q.rect(cx, y, 1, 14, 'x').rect(cx + 1, y, 1, 14, 't').set(cx, y - 1, 'X').set(cx + 1, y - 1, 'v').rect(cx - 2, y + 13, 6, 1, 'v').rect(cx - 3, y + 14, 8, 1, 'u'); for (let i = -8; i <= 9; i++) q.set(cx + i, y + 2 + Math.round(tip * i / 8), i < 0 ? 'X' : i > 5 ? 'v' : 'x').set(cx + i, y + 3 + Math.round(tip * i / 8), 'u'); [[-8, -tip], [9, tip]].forEach(([a, d]) => { const b = y + 3 + d; q.set(cx + a, b + 1, 'e').set(cx + a - 1, b + 2, 'e').set(cx + a + 1, b + 2, 'c').set(cx + a - 2, b + 3, 'e').set(cx + a + 2, b + 3, 'c').rect(cx + a - 3, b + 4, 7, 1, 'x').rect(cx + a - 2, b + 5, 5, 1, 'u'); }); }); return px; }
  function courthouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, brick = (x, y, w, h) => { px.bricks(x, y, x + w - 1, y + h - 1, 5 + n); return px; }; let x, y;
    /* the house behind: brick in two wings with a tall window each */
    brick(5, 50, 54, 32); px.stones(4, 78, 59, 82, 5, 3).rect(4, 47, 56, 1, cold ? 'w' : 'w').rect(4, 48, 56, 1, '1').rect(4, 49, 56, 1, '3').shade(5, 50, 54, 2); for (y = 50; y < 78; y++) { const k = Math.floor((y - 50) / 4) & 1; for (x = 0; x < (k ? 4 : 3); x++) px.set(5 + x, y, (y - 50) % 4 === 3 ? '3' : x ? '1' : 'w').set(58 - x, y, (y - 50) % 4 === 3 ? '4' : x ? '3' : '4'); }
    balusters(px, 5, 58, 42, 5, cold);
    /* the drum and the dome */
    lay(px, q => { for (y = 34; y < 45; y++) for (x = 17; x < 47; x++) { const u = (x - 31.5) / 15; q.set(x, y, y === 34 ? (u > 0.5 ? '1' : 'w') : y === 35 ? '3' : st((u < -0.7 ? 0.6 : u < 0.1 ? 1 : u < 0.6 ? 2 : 3))); } for (let k = 0; k < 6; k++) { const a = 19 + k * 5 - (k > 2 ? 1 : 0) + (k > 4 ? 0 : 0); q.rect(a, 37, 3, 7, night ? 'x' : 'm').rect(a, 37, 3, 1, night ? 'v' : 'l').set(a, 38, night ? 'X' : 'o').set(a, 39, night ? 'w' : 'o'); } });
    lay(px, q => { dome(q, 31.5, 33, 15, 14, COURT.dome[n], cold, 4); q.rect(28, 16, 8, 3, '1').rect(28, 16, 8, 1, 'w').rect(33, 17, 3, 2, '3').rect(29, 19, 6, 1, '4'); });
    /* the porch: dark behind six columns, the door, the gable with its picture */
    px.rect(13, 55, 38, 28, 'Z'); px.shade(13, 55, 38, 28); [[16, 0], [42, 1]].forEach(([a]) => archWindow(px, a, 60, 6, 15, night, '234', false)); px.rect(25, 56, 14, 26, '1').rect(38, 57, 1, 25, '3').door(26, 56, 12, 26, { ramp: COURT.door[n], lit: night, step: false, pane: true }); px.shade(13, 55, 38, 5);
    for (y = 52; y < 79; y++) px.shade(53, y, 4, 1);
    lay(px, q => { q.rect(9, 48, 46, 7, '1').rect(9, 48, 46, 1, 'w').rect(9, 50, 46, 1, '2').rect(9, 54, 46, 1, '3').rect(50, 49, 5, 6, '3'); for (x = 11; x < 50; x += 4) q.set(x, 52, '3').set(x + 1, 52, '3'); for (y = 0; y < 14; y++) { const h = 1 + y * 1.75; for (x = Math.ceil(31.5 - h); x <= 31.5 + h; x++) { const e = h - Math.abs(x - 31.5); q.set(x, 35 + y, e < 1.4 ? (x < 32 ? (cold ? 'w' : 'w') : cold ? 'w' : '2') : e < 3 ? (x < 32 ? (cold ? 'w' : '1') : '3') : y > 11 ? '1' : ['D', 'l', 'D', 'p'][n]); } } });
    lay(px, q => q.stamp(26, 41, ['.....xv....', '.xXxxxvvvu.', '.x...xv..u.', 'xXv..xv.xvu', '.v..xXvu.u.'].map(r => r))); px.set(31, 40, 'X');
    [11, 17, 23, 38, 44, 50].forEach((a, k) => lay(px, q => column(q, a, 55, 82, 3, k > 4 ? '12234' : 'w1124')));
    lay(px, q => stairs(q, 9, 54, 83, 4, 3, 2, cold));
    /* what stands on both sides of the stair: a block of stone with a bowl of light on it */
    [[1, 0], [55, 1]].forEach(([a, k]) => { lay(px, q => q.rect(a, 80, 8, 14, k ? '2' : '1').rect(a, 80, 8, 1, 'w').rect(a, 81, 8, 1, '1').rect(a + 6, 82, 2, 12, k ? '4' : '3').rect(a + 1, 84, 4, 6, k ? '3' : '2').rect(a + 1, 84, 4, 1, '4').rect(a, 93, 8, 1, '4')); if (night) shine(px, a + 3.5, 74, 10); lay(px, q => q.rect(a + 2, 77, 4, 3, '4').rect(a + 2, 77, 1, 3, '2').rect(a, 75, 8, 2, 't').rect(a, 75, 3, 2, 'J').rect(a + 6, 75, 2, 2, 'V')); if (!night) px.rect(a + 1, 74, 6, 1, cold ? 'w' : 'a'); });
    scales(px, 31, 2, 0); grass(px, o, [[2, 95, 2], [61, 95, 1]]);
  }

  /* ================================================================ the post house: a counter to the street, pigeons that know the way home under the gable, a horn over the door, and a horse that waits for the next bag */
  const POST = { roof: ['blue', 'slate', 'teal', 'tile'], door: ['dcb', 'srq', 'HFD', 'onm'] }, HORN = ['.xvv....', 'xX..v...', 'xv..vxvu', '.xXvvvvu', '..vuu.vu'];
  function hole(px, x, y, lit) { return px.rect(x, y, 4, 5, 'k').set(x, y, 'c').set(x + 3, y, 'c').rect(x, y + 3, 4, 2, lit ? 'u' : 'a').rect(x - 1, y + 5, 6, 1, 'E').rect(x - 1, y + 6, 6, 1, 'b'); }
  function postHouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night, ramp = B.RAMP[POST.roof[n]]; let x, y, i;
    /* below: a wall of field stones with the counter, the door and the place of the horse */
    px.rubble(4, 54, 46, 82, 11 + n); px.post(4, 54, 81, 2, 'dcb').post(45, 54, 81, 2, 'cba'); px.rect(33, 58, 12, 24, 'k').rect(33, 74, 12, 8, 'a'); for (y = 58; y < 82; y++) px.set(32, y, 'd').set(33, y, 'b').set(44, y, 'c'); px.rect(32, 57, 14, 1, 'e').rect(32, 58, 14, 1, 'c'); if (night) px.rect(34, 59, 10, 3, 'V');
    px.rect(5, 60, 14, 13, 'c').rect(5, 60, 14, 1, 'e').rect(6, 61, 12, 11, night ? 'v' : 'a').rect(6, 61, 12, 2, night ? 'u' : 'k'); [[7, 64, 'w'], [9, 65, 'Y'], [13, 64, 'e'], [15, 65, 'w']].forEach(q => px.rect(q[0], q[1], 2, 3, q[2])); px.rect(6, 68, 12, 1, 'c').rect(6, 69, 12, 3, night ? 't' : 'b');       // pigeonholes for letters at the back
    px.door(20, 56, 12, 25, { ramp: POST.door[n], lit: night, step: false, pane: false }); px.rect(19, 81, 14, 1, '1').rect(19, 82, 14, 1, '3'); px.shade(4, 54, 43, 3);
    /* the roof in its whole plane */
    const L = b => 5 - Math.round((b - 20) * 0.2), roof = (a, b) => a >= L(b) && a <= 50 - L(b); lay(px, q => { q.tiles(0, 20, 50, 51, roof, ramp, 23); for (x = 5; x < 46; x++) q.set(x, 19, ramp[x % 6 ? 5 : 3]).set(x, 20, ramp[2]); for (y = 21; y < 52; y++) q.set(L(y), y, ramp[5]).set(50 - L(y), y, ramp[1]); if (cold) q.snowed(0, 19, 50, 51, roof, 6 + n); q.rect(0, 52, 51, 1, cold ? '1' : 'c').rect(0, 53, 51, 1, 'a'); });
    for (y = 22; y < 50; y++) for (x = 0; x < 5; x++) if (roof(41 + x, y) && y > 26 + x) px.shadeAt(41 + x, y);
    lay(px, q => { q.stones(38, 8, 45, 24, 3, 5).rect(43, 8, 3, 17, '4').rect(37, 6, 10, 3, '2').rect(37, 6, 10, 1, cold ? 'w' : '1').rect(45, 7, 2, 2, '4').rect(39, 6, 6, 1, 'I'); });
    /* the gable stands forward on the ends of its beams: plaster, timber, and the holes of the pigeons */
    lay(px, q => { for (y = 10; y < 52; y++) for (x = 10; x < 41; x++) if (Math.abs(x - 25) <= (y - 9.4) * 0.95) q.set(x, y, noise(x / 6, y / 4, n) > 0.8 ? 'Y' : 'U'); q.rect(10, 50, 31, 4, 'c'); for (x = 10; x < 41; x++) q.set(x, 50, 'e').set(x, 53, 'a'); for (x = 12; x < 40; x += 5) q.rect(x, 51, 2, 2, 'd'); });
    px.post(10, 28, 49, 2).post(39, 28, 49, 2, 'cba').rail(12, 38, 36, 2).post(24, 37, 49, 2).brace(13, 48, 22, 39).brace(37, 48, 28, 39); hole(px, 23, 20, night); [15, 23, 31].forEach(a => hole(px, a, 28, night && a > 20)); px.shade(12, 38, 28, 1);
    lay(px, q => { for (y = 0; y < 19; y++) for (i = 0; i < 5; i++) { const h = Math.round(y * 0.96); q.set(25 - h - i + 1, 9 + y, cold ? (i > 1 ? 'w' : 'O') : i === 4 ? ramp[5] : i === 3 ? ramp[4] : i === 2 ? ramp[y % 4 ? 3 : 1] : i ? 'c' : 'a').set(25 + h + i, 9 + y, cold ? (i > 1 ? '1' : '2') : i === 4 ? ramp[1] : i === 3 ? ramp[2] : i === 2 ? ramp[y % 4 ? 2 : 0] : i ? 'b' : 'a'); } }); px.rect(24, 6, 3, 4, 'c').rect(24, 6, 1, 4, 'd').rect(24, 6, 3, 1, cold ? 'w' : 'e');
    /* the flap over the counter, the board one leans on, letters, a parcel; the red box for whoever comes at night */
    lay(px, q => { for (y = 0; y < 5; y++) for (x = 0; x < 17; x++) q.set(4 + x - (y >> 1), 57 + y, x % 6 < 3 ? (y === 4 ? 'q' : 'r') : y === 4 ? '1' : 'w'); if (cold) q.rect(4, 56, 16, 1, 'w'); }); px.shade(6, 62, 12, 2);
    lay(px, q => { q.rect(3, 73, 17, 1, cold ? 'w' : 'E').rect(3, 74, 17, 1, 'd').rect(3, 75, 17, 1, 'b').rect(5, 76, 1, 4, 'c').rect(17, 76, 1, 4, 'b'); }); px.rect(5, 72, 4, 1, 'w').rect(6, 71, 4, 1, '1').set(7, 72, 'r');
    lay(px, q => { q.rect(1, 70, 7, 12, 'r').rect(1, 70, 2, 12, 's').rect(6, 70, 2, 12, 'q').rect(0, 68, 9, 2, 'r').rect(0, 68, 4, 1, 's').rect(1, 67, 7, 1, 's').rect(2, 72, 4, 1, 'k').rect(2, 75, 4, 3, 'U').rect(2, 75, 4, 1, 'w').set(3, 76, 'r').set(4, 76, 'r'); if (cold) q.rect(1, 66, 6, 1, 'w'); });
    lay(px, q => { q.stamp(11, 75, ['EEEqEEEd', 'eeeqeeec', 'qqqqqqqp', 'eeeqeeec', 'eeeqeeec', 'dddpdddb', 'cccpcccb']); });
    px.rect(31, 55, 1, 3, 'I').rect(28, 55, 4, 1, 'I'); grass(px, o, [[3, 83, 2], [24, 83, 2], [46, 83, 1]]);
  }

  /* ================================================================ the greenhouse: summer behind glass. In winter it is the only green thing there is */
  const CROP = [                                                               // up a string: tomatoes, oranges, cotton, pepper, vines, flowers
    { t: 'jihg', f: ['s', 'r', 'q'] }, { t: 'jihg', f: ['x', 'v', 'u'] }, { t: 'jihg', f: ['w', 'w', '2'] }, { t: 'ihgf', f: ['r', 'q', 'p'] }, { t: 'jihg', f: ['A', 'z', 'y'] }, { t: 'jihg', f: ['B', 'C', 'q'] }];
  function crop(px, x, y, h, k, o, sway) { const c = CROP[k % 6], young = o.season === 0; for (let j = 0; j < h; j++) { const a = x + Math.round(Math.sin(j * 0.8 + k) * 0.8) + (sway && j > h * 0.5 ? sway : 0); px.set(a, y - j, 'g'); if (j % 3 === 1 && j < h - 1) { const d = (j / 3 | 0) & 1 ? 1 : -1; px.set(a + d, y - j, c.t[1]).set(a + d * 2, y - j - 1, c.t[0]).set(a + d * 2, y - j, c.t[2]).set(a + d, y - j - 1, c.t[1]).set(a - d, y - j - 1, c.t[2]); if (j > 3 && !(young && j > 6) && hash(j, k, 5) < 0.75) px.set(a - d, y - j, c.f[0]).set(a - d + (d > 0 ? -1 : 1), y - j, c.f[1]).set(a - d, y - j + 1, c.f[1]).set(a - d + (d > 0 ? -1 : 1), y - j + 1, c.f[2]); } } return px.set(x, y - h, c.t[0]).set(x + 1, y - h + 1, c.t[1]).set(x - 1, y - h + 1, c.t[1]); }
  const GLASSY = { day: 'nooO', night: 'uvxX' };
  function greenhouse(px, o) {
    const n = kind(o), cold = o.season === 3, night = o.night; let x, y, k;
    /* what is inside, seen through the panes: air, plants in their rows, the path in the middle */
    px.rect(4, 34, 56, 28, night ? 'x' : 'O'); for (y = 34; y < 62; y++) for (x = 4; x < 60; x++) { const d = B.mod(x + y, 19); px.set(x, y, night ? (y > 52 ? 'v' : d < 3 ? 'X' : 'x') : d < 3 ? 'w' : y > 50 ? 'H' : d < 9 ? 'O' : 'o'); }
    for (x = 4; x < 60; x++) { const h = Math.round(4 + 4 * noise(x / 4, 1, n + 3)); for (y = 0; y < h; y++) px.set(x, 61 - y, 'gghi'[Math.min(3, Math.floor(y * 4 / h))]); } [8, 14, 20, 42, 48, 55].forEach((a, i) => crop(px, a, 60, 17 + (i * 5 + n) % 6, i + n, o));
    /* the frame of the wall, on bricks */
    lay(px, q => { q.bricks(3, 62, 60, 68, 4).rect(2, 61, 60, 1, cold ? 'w' : '1').rect(2, 62, 60, 1, '3'); for (x = 3; x < 61; x += 8) q.rect(x, 33, 1, 28, x > 50 ? '2' : 'w').rect(x + 1, 33, 1, 28, x > 50 ? '4' : '2'); });
    for (x = 3; x < 61; x += 8) px.rect(x, 33, 1, 28, x > 50 ? '1' : 'w').rect(x + 1, 33, 1, 28, x > 50 ? '3' : '2'); px.rect(3, 46, 58, 1, '1');
    /* the slope of glass */
    const L = b => 9 - Math.round((b - 12) * 0.36), roof = (a, b) => a >= L(b) && a <= 63 - L(b); lay(px, q => {
      for (y = 12; y < 33; y++) for (x = 0; x < 64; x++) if (roof(x, y)) { const t = (y - 12) / 21, d = B.mod(x + y * 2, 27), g = noise(x / 5, y / 4, n + 9); q.set(x, y, night ? (d < 3 ? 'X' : y > 26 ? 'v' : 'x') : d < 4 ? 'w' : d < 6 ? 'O' : t > 0.55 && g > 0.55 ? 'H' : t > 0.7 && g > 0.4 ? 'F' : t < 0.3 ? 'O' : 'o'); }
      for (k = 0; k <= 8; k++) for (y = 12; y < 33; y++) { const a = Math.round(B.lerp(L(y), 63 - L(y), k / 8)); q.set(a, y, k > 6 ? '2' : 'w'); if (k < 8) q.set(a + 1, y, k > 5 ? '4' : '3'); } for (y of [18, 25]) for (x = L(y); x <= 63 - L(y); x++) q.set(x, y, x > 52 ? '2' : '1');
      if (cold) for (x = 0; x < 64; x++) { const end = 14 + Math.round(9 * noise(x / 7, 1, 5)); for (y = 11; y <= end; y++) if (roof(x, y) || y === 11 && roof(x, 12)) q.set(x, y, y === end ? 'O' : 'w'); } for (x = L(12); x <= 63 - L(12); x++) q.set(x, 10, cold ? 'w' : 'w').set(x, 11, '2'); q.rect(1, 33, 62, 1, cold ? 'w' : 'w').rect(1, 34, 62, 1, '3'); });
    for (let a = 12; a < 53; a += 9) lay(px, q => q.rect(a, 7, 1, 3, 'w').set(a, 6, 'x'));
    if (!night) px.shade(4, 35, 56, 1);
    /* the porch stands forward, its door of glass */
    lay(px, q => { for (y = 0; y < 14; y++) { const h = 1 + y; for (x = 32 - h; x < 32 + h; x++) q.set(x, 15 + y, night ? (x + y & 7 ? 'x' : 'X') : B.mod(x + y, 9) < 3 ? 'O' : 'o'); q.set(32 - h - 1, 15 + y, 'w').set(32 - h, 15 + y, cold ? 'w' : '1').set(32 + h, 15 + y, '3').set(32 + h - 1, 15 + y, '2'); } q.rect(18, 29, 28, 1, 'w').rect(18, 30, 28, 1, '2').rect(18, 31, 28, 1, '4'); q.rect(31, 19, 2, 10, 'w').rect(32, 19, 1, 10, '2'); q.rect(20, 32, 24, 37, night ? 'x' : 'o'); for (y = 32; y < 69; y++) for (x = 20; x < 44; x++) if (B.mod(x + y, 17) < 3) q.set(x, y, night ? 'X' : 'w'); });
    crop(px, 23, 67, 24, 4 + n, o); crop(px, 41, 67, 22, 1 + n, o); px.rect(19, 32, 2, 37, 'w').rect(21, 32, 1, 37, '2').rect(43, 32, 2, 37, '2').rect(44, 32, 1, 37, '4').rect(25, 32, 1, 37, '1').rect(39, 32, 1, 37, '3'); glassDoor(px, 26, 38, 13, 31, 0, night); px.rect(26, 37, 13, 1, 'w').rect(21, 36, 23, 1, '1').rect(24, 69, 17, 1, '1').rect(24, 70, 17, 1, '3');
    /* a barrel under the gutter, a can, pots that are waiting for spring */
    lay(px, q => q.stamp(5, 58, ['..444444..', '.4mnnooml.', '4333333445', 'edcdccdcba', 'Edcdccdcba', '4333333445', 'edcdccdcba', 'edcdccdcba', '4333333445', '.dcdccbba.'])); if (cold) px.rect(8, 59, 6, 1, 'w'); lay(px, q => q.stamp(50, 61, ['.44.....', '4..4..2.', '4333.23.', '1223423.', '12234...', '12234...', '.334....']));
    grass(px, o, [[4, 70, 2], [48, 70, 1], [60, 70, 0]]);
  }
  /* A door of panes in a white frame, open 0 to 3. */
  function glassDoor(px, x, y, w, h, open, lit) { const lw = [w, Math.round(w * 0.66), Math.round(w * 0.36), 2][open]; px.rect(x, y, w, h, lit ? 'x' : 'g'); if (open) { px.rect(x, y, w, 4, lit ? 'v' : 'f'); for (let j = 4; j < h; j += 3) px.set(x + w - 3, y + j, 'i').set(x + w - 4, y + j + 1, 'h'); px.rect(x, y + h - 5, w, 5, lit ? 'u' : 'R'); } for (let j = 0; j < h; j++) for (let i = 0; i < lw; i++) { const edge = i === 0 || i === lw - 1 || j === 0 || j === h - 1 || (j % 9 === 8 && lw > 3) || (i === lw >> 1 && !open); px.set(x + i, y + j, edge ? (i === lw - 1 && lw > 2 ? '3' : 'w') : lit ? 'X' : B.mod(i + j, 9) < 2 ? 'w' : 'O'); } if (!open) px.set(x + w - 3, y + (h >> 1) + 2, 'v').set(x + w - 3, y + (h >> 1) + 3, 't'); return px; }

  /* ================================================================ dike: earth, stones and patience between a town and its river. Several of them join, G._.joins says on which sides; what is on them depends on their place in the world, so nothing repeats */
  const TURF = [['j', 'L', 'G', 'M'], ['j', 'L', 'G', 'M'], ['E', 'e', 'P', 'R'], ['w', 'w', '1', 'O']];
  /* Field stones on a slope: what color lies at (u, y), u in the world, v how far down the slope. */
  function pitched(u, v, cold) { const r = Math.floor(v / 6), k = u + (r & 1 ? 4 : 0) + Math.floor(hash(Math.floor(u / 16), r, 2) * 2), c = Math.floor(k / 8), a = B.mod(k, 8), b = v % 6, d = hash(c, r, 7), round = (b === 0 && (a === 0 || a === 6)) || (b === 4 && a === 6); if (hash(c, r, 9) < 0.08) return cold ? 'O' : b === 5 ? '@' : hash(u, v, 4) < 0.4 ? 'h' : 'g'; if (b === 5 || a === 7 || round) return cold && hash(u >> 1, v, 7) < 0.3 ? 'O' : noise(u / 9, v / 5, 6) > 0.6 && !cold ? 'g' : '5'; const n = (d < 0.25 ? 1 : 0) + (b === 0 || a === 0 ? 0 : b === 4 || a === 6 ? 2 : 1); return cold && b === 0 ? 'w' : '12345'[n]; }
  function dikeRow(px, o) {
    const b = o.b, X = (b ? b.x : 0) * 16, W = 48, j = G._.joins ? G._.joins(b) : 0, cold = o.season === 3, turf = TURF[o.season], H = 42, base = 39; let x, y, i; const drop = x => { const d = Math.min(j & 1 ? 99 : x - 1, j & 2 ? 99 : W - 2 - x); return d < 14 ? Math.pow(1 - Math.max(0, d) / 14, 2) * 22 : 0; }, top = x => Math.round(5 + drop(x) + (noise((x + X) / 7, 1, 3) - 0.5) * 2);
    lay(px, q => { for (x = j & 1 ? 0 : 1; x < (j & 2 ? W : W - 1); x++) { const t = top(x), u = x + X, deep = 10 - Math.min(4, drop(x) * 0.2); for (y = t; y < base; y++) { const d = y - t; let c;
      if (d < deep) c = d === 0 ? turf[0] : d > 2 && d < 7 && noise(u / 5, d / 2, 5) > 0.24 ? (cold ? (noise(u / 6, d / 2, 8) > 0.5 ? '1' : 'O') : d === 3 ? 'Q' : noise(u / 4, d, 8) > 0.66 ? 'R' : 'P') : d > deep - 2 ? turf[3] : turf[noise(u / 4, d / 2, 9) > 0.62 ? 1 : 2];
      else if (d < deep + 1.5) c = cold ? '2' : 'N'; else if (y > base - 6) { const e = y - base + 6, k = B.mod(u, 11); c = k === 0 || k === 1 ? 'b' : e === 0 ? (cold ? 'w' : 'E') : e === 5 ? 'a' : hash(u, e, 5) < 0.25 ? 'c' : e < 3 ? 'e' : 'd'; } else c = pitched(u, y - 15, cold); q.set(x, y, c); } } });
    for (x = 0; x < W; x++) if (px.get(x, base - 7) !== '.') px.shadeAt(x, base - 7);
    /* somebody has rammed in a board with stripes, to see how high the river comes; a few sandbags; both only here and there */
    const mark = hash(X, 3, 21); if (mark < 0.3 && drop(24) === 0) lay(px, q => { for (y = 10; y < 34; y++) q.rect(22, y, 4, 1, Math.floor(y / 4) & 1 ? 'r' : 'w').set(25, y, Math.floor(y / 4) & 1 ? 'q' : '2'); if (cold) q.rect(22, 9, 4, 1, 'w'); }); else if (mark > 0.7) lay(px, q => { [[13, 32], [22, 32], [17, 28]].forEach(([a, c]) => q.stamp(a, c, ['.EEeeed.', 'EeeedeeB'.replace('B', 'c'), 'eedeeedc', '.dddccc.'])); if (cold) q.rect(18, 28, 5, 1, 'w'); });
    for (i = 0; i < 4; i++) { x = 4 + Math.floor(hash(i, X, 7) * 40); if (drop(x) < 3) grass(px, o, [[x, top(x) + 1, i + (X >> 4)]]); if (!cold && o.season < 2 && i < 2 && drop(x) < 3) px.set(x + 1, top(x) - 3, 'wxCA'[(X / 16 + i) & 3]); } grass(px, o, [[6 + hash(X, 1, 8) * 8, 40, 0], [30 + hash(X, 2, 8) * 10, 40, 2]]);
  }
  /* The same running away from us: the path between two strips of grass, and the stones on both sides. */
  function dikeSide(px, o) {
    const b = o.b, L = 48, Y = (b ? b.y : 0) * 16, j = G._.joins ? G._.joins(b) : 0, cold = o.season === 3, turf = TURF[o.season], H = L + 26, W = 34, cx = 16.5; let x, y;
    lay(px, q => { for (y = 0; y < H - 2; y++) { const v = y + Y, end = Math.max(0, y - L - 2), up = j & 1 ? 0 : Math.max(0, 11 - y), half = 15 + (noise(v / 6, 1, 4) - 0.5) * 1.6 - up * up * 0.09 - (end > 16 ? (end - 16) * 0.4 : 0); for (x = 0; x < W; x++) { const u = x - cx, a = Math.abs(u); if (a > half || y < (j & 1 ? 0 : 2)) continue; let c;
      if (end && end > 4 - Math.sqrt(Math.max(0, 1 - Math.pow(u / 15, 2))) * 4) { const e = y - (H - 8); c = e >= 0 ? (B.mod(x, 11) < 2 ? 'b' : e === 0 ? (cold ? 'w' : 'E') : e > 4 ? 'a' : hash(x, e, 5) < 0.25 ? 'c' : e < 3 ? 'e' : 'd') : pitched(x + 3, end + 4, cold); if (u > 10) c = B.SHADE[c] || c; }
      else if (a < 9) { const g = noise(x / 3, v / 5, 5); c = a < 3.4 + noise(v / 5, 2, 6) * 1.6 ? (cold ? (g > 0.5 ? '1' : 'O') : u < -2.4 ? 'Q' : g > 0.66 ? 'R' : 'P') : turf[u < -6 ? 1 : g > 0.62 ? 1 : u > 6 ? 3 : 2]; }
      else if (a < 10) c = u < 0 ? turf[0] : cold ? '2' : 'N'; else { const r = Math.floor(v / 7), k = B.mod(v, 7), h = hash(r, u < 0 ? 1 : 2, 7), n = (u < 0 ? 0 : 1) + (h < 0.3 ? 1 : 0) + (k === 0 ? 0 : 1); c = k === 6 || (a > half - 1 && k > 4) ? '5' : cold && u < 0 && k < 3 ? 'w' : '12345'[n]; if (hash(r, u < 0 ? 3 : 4, 9) < 0.12 && !cold) c = k & 1 ? 'g' : 'h'; } q.set(x, y, c); } } });
    if (j & 1) for (x = 0; x < W; x++) if (px.get(x, 0) !== '.' && px.get(x, 1) !== '.') px.set(x, 0, px.get(x, 1)); for (let i = 0; i < 5; i++) { y = 6 + Math.floor(hash(i, Y, 7) * 40); grass(px, o, [[cx + (i & 1 ? 7 : -7) + hash(i, Y, 8) * 2, y, i]]); } if (!(j & 2)) grass(px, o, [[5, H - 1, 2], [27, H - 1, 1]]);
  }

  /* ================================================================ the dam: the river waits here until it is wanted, falls through three gates, and turns on every lamp in town */
  const GATES = [18, 32, 46], crest = x => 31 - Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((x - 38) / 34, 2))) * 5);
  function lake(px, f, o) { const cold = o.season === 3; for (let y = 5; y < 30; y++) for (let x = 6; x < 71; x++) { if (y >= crest(x) - 1 || y < 6 + Math.abs(x - 38) * 0.09 + noise(x / 6, 1, 5) * 2) continue; const v = noise(x / 7 + 0.4 * Math.sin(f / 8 * TAU), y / 2.2, 4), d = B.mod(x + y * 7 - f * 2.5, 20); px.set(x, y, cold && noise(x / 8, y / 4, 6) > 0.4 ? (noise(x / 4, y / 2, 8) > 0.6 ? 'O' : 'w') : d < 3 && v > 0.45 ? (y > 14 ? 'O' : 'o') : y < 11 ? 'o' : v > 0.6 ? 'm' : 'n'); } return px; }
  /* What comes down, at a moment f of 8. */
  function spill(px, f, o) {
    const cold = o.season === 3; GATES.forEach((x, k) => { if (cold && k !== 1) return; for (let y = 47; y < 74; y++) for (let i = 0; i < 9; i++) { const w = y < 50 ? 1 : 0; if (i < w || i > 8 - w) continue; const t = B.mod(y * 1.4 - f * 1.5 * 1 - Math.floor(hash(i, k, 5) * 12), 12); px.set(x + i - 1, y, t < 4 ? 'w' : t < 8 ? 'O' : i === 8 || t > 10.4 ? 'n' : 'o'); } });
    for (let y = 69; y < 86; y++) for (let x = 7; x < 58; x++) { const u = (x - 32) / 25, v = (y - 77) / 8.6, d = u * u + v * v; if (d > 1 + (noise(x / 4, 1, 6) - 0.5) * 0.16) continue; const near = Math.min(...GATES.map((g, k) => cold && k !== 1 ? 99 : Math.abs(x - g - 3))), w = hash((x + f * 3) >> 1, (y + f * 5) >> 1, 8), foam = near < 7 && y < 80 && w < 1 - (y - 70) * 0.09; px.set(x, y, foam ? (w < 0.5 ? 'w' : 'O') : cold && near > 14 ? (d > 0.7 ? '1' : 'O') : B.mod(x * 2 + y * 5 - f * 2.5, 20) < 3 ? 'O' : noise(x / 6, y / 2 - f / 4, 3) > 0.6 ? 'm' : d > 0.8 ? 'm' : 'n'); }
    return px;
  }
  function dam(px, o) {
    const cold = o.season === 3, night = o.night, turf = TURF[o.season]; let x, y, i; lake(px, 0, o);
    /* a hill on each side holds it: turf above, rock below, firs that were there before */
    [0, 1].forEach(k => lay(px, q => { for (y = 3; y < 85; y++) for (x = 0; x < 76; x++) { const a = k ? 75 - x : x, w = 9 + (y - 8) * 0.11 + noise(y / 7, k, 3) * 4 - (y < 12 ? (12 - y) * 1.1 : 0) + (k && y > 52 ? -5 : 0), out = 1 + noise(y / 6, k, 8) * 2.4 + (y < 16 ? (16 - y) * 0.3 : 0) + (y > 76 ? (y - 76) * 0.6 : 0); if (a < out || a > w) continue; const g = y < 20 + noise(x / 5, k, 7) * 9 || a < out + 2; q.set(x, y, g ? turf[noise(x / 3, y / 3, 6) > 0.6 ? 1 : a > w - 1.5 ? 3 : 2] : (() => { const r = Math.floor((y + x * 0.6) / 6), v = Math.floor(y + x * 0.6) % 6, d = noise(x / 4, y / 5, 9 + k); return v === 5 ? '5' : v === 0 && d > 0.3 ? (cold ? 'w' : k ? '2' : '1') : st((k ? 3 : 2) + (d > 0.6 ? 1 : 0) + (hash(r, k, 3) < 0.3 ? 1 : 0)); })()); } }));
    [[5, 20, 15], [70, 23, 17], [3, 38, 11]].forEach(([a, b, h]) => lay(px, q => { q.rect(a, b - 1, 1, 3, 'b'); for (let j = 0; j < h; j++) { const w = Math.min(5, 0.6 + (j % 4) * 0.8 + j * 0.17); for (i = Math.ceil(a - w); i <= a + w; i++) q.set(i, b - h + j, cold && j % 4 < 2 && i <= a ? 'w' : i < a - w * 0.3 ? 'h' : i < a + w * 0.4 ? 'g' : 'f'); } }));
    /* the wall: poured in blocks, leaning back, dark where water has run for years */
    lay(px, q => { for (y = 24; y < 76; y++) for (x = 7; x < 69; x++) { const t = crest(x), d = y - t, in1 = 8 + (y - 28) * 0.13; if (d < 6 || x < in1 || x > 75 - in1) continue; const u = (x - 38) / 30, seam = B.mod(x + 4, 14) === 0 || (y + 3) % 10 === 0, stain = noise(x / 2, 3, 5) > 0.7 && noise(x / 2, y / 14, 6) > 0.4; q.set(x, y, st(1.5 + (u > 0.5 ? 1.6 : u > 0 ? 0.8 : 0) + (seam ? 1.2 : 0) + (stain ? 1 : 0) + (d < 9 ? 1.6 : 0) + (noise(x / 9, y / 7, 7) > 0.7 ? -0.7 : 0))); } });
    GATES.forEach((g, k) => { px.rect(g - 3, 40, 13, 9, '1').rect(g - 3, 40, 13, 1, 'w').rect(g + 9, 41, 1, 8, '4').rect(g - 2, 41, 11, 8, 'k').rect(g - 2, 41, 11, 2, 'I').rect(g - 2, 43, 11, 2, '4').rect(g - 2, 43, 11, 1, '3'); for (i = 0; i < 11; i += 5) px.rect(g - 2 + i, 41, 1, 4, '2'); });
    if (!cold) spill(px, 0, o); else { spill(px, 0, o); [0, 2].forEach(k => lay(px, q => { [[0, 14], [2, 21], [4, 17], [6, 23], [8, 12]].forEach(([a, h]) => { for (let j = 0; j < h; j++) q.set(GATES[k] - 1 + a, 46 + j, j < 1 ? 'w' : j > h - 3 ? 'o' : 'O').set(GATES[k] + a, 46 + j, j < h - 4 ? 'w' : '.'); }); })); }
    /* the way along the top, its rail, and the little house of whoever minds the gates */
    lay(px, q => { for (x = 6; x < 70; x++) { const t = crest(x); q.set(x, t, cold ? 'w' : 'w').set(x, t + 1, '1').set(x, t + 2, B.mod(x, 9) ? '2' : '3').set(x, t + 3, '1').set(x, t + 4, '3').set(x, t + 5, '4'); } }); lay(px, q => { for (x = 7; x < 69; x++) { const t = crest(x); q.set(x, t - 3, x < 50 ? '2' : '3'); if (x % 5 === 2) q.rect(x, t - 3, 1, 6, x < 50 ? '1' : '3'); } });
    lay(px, q => { q.rect(30, 9, 16, 18, 'U').rect(42, 9, 4, 18, 'Z').rect(30, 25, 16, 2, '3').window(32, 13, 8, 7, { panes: 2, lit: night, frame: '123', sill: false }).rect(28, 6, 20, 4, 'F').rect(28, 6, 20, 1, cold ? 'w' : 'H').rect(43, 7, 5, 3, 'D').rect(28, 9, 20, 1, 'f'); if (cold) q.rect(28, 5, 19, 2, 'w'); });
    [[12, 0], [63, 1]].forEach(([a]) => { const t = crest(a); lay(px, q => q.rect(a, t - 12, 1, 12, '3').rect(a + 1, t - 12, 1, 12, '5').rect(a - 1, t - 14, 4, 1, '4')); px.rect(a - 1, t - 13, 4, 3, night ? 'x' : 'o').set(a - 1, t - 13, night ? 'w' : 'O').rect(a - 1, t - 10, 4, 1, '4'); });
    /* the house where the wheels turn */
    lay(px, q => { q.plaster(53, 62, 21, 23, 2, 4).rect(70, 62, 4, 23, 'Z').rect(53, 81, 21, 4, '3').rect(53, 81, 21, 1, '1').rect(53, 84, 21, 1, '5'); for (i = 0; i < 6; i++) q.rect(52 - (i >> 1), 56 + i, 23 + (i >> 1) * 2 - (i > 3 ? 1 : 0), 1, cold && i < 5 ? 'w' : 'JttWWV'[i]); q.rect(51, 61, 25, 1, 'a'); q.rect(55, 65, 13, 13, '4').rect(55, 65, 13, 1, '2').rect(56, 66, 11, 11, night ? 'u' : 'I'); });
    turbine(px, 61, 71, 0, night); lay(px, q => { [[56, 0], [63, 1], [70, 0]].forEach(([a]) => q.rect(a, 48, 1, 8, '4').rect(a - 1, 46, 3, 1, 'H').rect(a - 1, 48, 3, 1, 'H').set(a, 45, '1').set(a, 47, '1')); }); px.line(57, 46, 62, 47, '5').line(64, 47, 69, 46, '5').line(71, 46, 75, 44, '5'); grass(px, o, [[4, 86, 0], [48, 87, 2], [72, 87, 1]]);
  }
  /* A wheel of blades behind the large window. turn: 0 to 1. */
  function turbine(px, cx, cy, turn, lit) { for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y); if (d > 5.4) continue; const a = B.mod((Math.atan2(y, x) / TAU - turn) * 8 + d * 0.1, 1); px.set(cx + x, cy + y, d < 1.5 ? (x + y < 0 ? 'x' : 'u') : a < 0.45 ? (lit ? 'x' : x + y < 0 ? '1' : '2') : a < 0.62 ? (lit ? 't' : '4') : lit ? 'V' : 'k'); } return px; }

  /* ================================================================ the treadwheel crane: one person walks, and a block of stone goes up */
  const CR = { cx: 24, cy: 92, r: 20, tx: 57, ty: 14 };
  function treadwheel(px, dx, dy, turn, walker) {
    const cx = CR.cx - dx, cy = CR.cy - dy, R = CR.r; let x, y, k;
    for (y = Math.floor(cy - R); y <= cy + R; y++) for (x = Math.floor(cx - R); x <= cx + R; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v); if (d > R - 1.5) continue; const a = B.mod((Math.atan2(v, u) / TAU - turn) * 24, 1); px.set(x, y, d > R - 5 ? (a < 0.2 ? 'a' : a < 0.4 ? (v > 0 ? 'd' : 'c') : v > 0 ? 'c' : 'b') : noise(x / 5, y / 4, 6) > 0.7 ? '@' : 'a'); }          // the boards one walks on, and the dark behind
    if (walker) walker(px, cx, cy);
    lay(px, q => { for (y = Math.floor(cy - R - 1); y <= cy + R + 1; y++) for (x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d <= R + 0.3 && d > R - 2.4) { const a = B.mod((Math.atan2(v, u) / TAU - turn) * 8, 1); q.set(x, y, a < 0.05 && d > R - 1.4 ? 'b' : l > 0.5 ? 'E' : l > -0.2 ? 'e' : l > -0.7 ? 'd' : 'c'); } } });
    for (k = 0; k < 4; k++) { const a = (turn + k / 8) * TAU, c = Math.cos(a), s = Math.sin(a); for (let t = -R + 2.5; t < R - 2; t += 0.5) { px.set(cx + c * t, cy + s * t, 'd'); px.set(cx + c * t + (Math.abs(s) > 0.7 ? 1 : 0), cy + s * t + (Math.abs(s) > 0.7 ? 0 : 1), 'b'); } } lay(px, q => q.disc(cx, cy, 2.4, '3').set(cx - 1, cy - 1, '1').set(cx, cy, 'I').set(cx + 1, cy + 1, '4')); return px;
  }
  function hanging(px, x, y0, y, sway, cold) { const X = Math.round(x + sway); for (let j = y0; j < y; j++) { const a = Math.round(x + sway * (j - y0) / Math.max(1, y - y0)); px.set(a, j, (j & 3) === 1 ? 'c' : 'E').set(a + 1, j, 'b'); } px.line(X, y, X - 5, y + 6, 'E').line(X + 1, y, X + 6, y + 6, 'c'); lay(px, q => { q.rect(X - 6, y + 6, 14, 11, '2').rect(X - 6, y + 6, 14, 2, cold ? 'w' : 'w').rect(X - 6, y + 7, 14, 1, '1').rect(X - 6, y + 8, 1, 9, '1').rect(X + 6, y + 7, 2, 10, '4').rect(X - 6, y + 16, 14, 1, '5').rect(X - 3, y + 11, 2, 1, '3').rect(X + 2, y + 13, 3, 1, '3').rect(X - 3, y + 6, 2, 11, 'E').rect(X - 2, y + 6, 1, 11, 'd').rect(X + 3, y + 6, 2, 11, 'e').rect(X + 4, y + 6, 1, 11, 'c'); }); return px; }
  function crane(px, o) {
    const cold = o.season === 3, night = o.night; let i, y; const beam = (q, x0, y0, x1, y1, w, t) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) for (let i = 0; i < w; i++) { const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0), x = Math.round(B.lerp(x0, x1, k / n)), y = Math.round(B.lerp(y0, y1, k / n)); q.set(x + (steep ? i : 0), y + (steep ? 0 : i), hash(k >> 2, i, 6) < 0.16 ? t[t.length - 1] : t[Math.min(t.length - 1, Math.floor(i * t.length / w))]); } };
    lay(px, q => { for (i = 2; i < 58; i++) q.set(i, 111, cold && i % 7 ? 'w' : 'E').set(i, 112, 'd').set(i, 113, i % 8 === 3 ? 'b' : 'd').set(i, 114, 'c').set(i, 115, 'a'); [[4, 1], [46, 1]].forEach(([a]) => q.rect(a, 115, 9, 2, '3').rect(a, 115, 9, 1, '1')); });
    /* legs at the back, the mast, the long arm with its basket of stones at the short end */
    lay(px, q => { beam(q, 50, 111, 42, 66, 4, 'cba'); beam(q, 6, 111, 20, 88, 3, 'cba'); }); treadwheel(px, 0, 0, 0.03, null);
    lay(px, q => { beam(q, 40, 111, 40, 26, 6, 'edcb'); [34, 58, 84, 100].forEach(b => { for (let j = 0; j < 4; j++) for (i = -1; i < 7; i++) q.set(40 + i, b + j, (i + j) % 3 ? 'E' : 'd'); }); q.rect(39, 24, 8, 3, '3').rect(39, 24, 8, 1, cold ? 'w' : '1').rect(45, 25, 2, 2, '5'); });
    lay(px, q => { beam(q, 11, 58, CR.tx, CR.ty, 5, 'Eedcb'); beam(q, 42, 52, 53, 20, 3, 'dcb'); if (cold) for (i = 0; i <= 44; i++) q.set(12 + i, 57 - Math.round(i * 0.97), 'w'); }); lay(px, q => { q.rect(6, 57, 13, 11, 'c'); for (i = 0; i < 13; i++) for (y = 57; y < 68; y++) q.set(6 + i, y, (i + (y >> 1)) % 4 === 0 ? 'b' : y % 3 === 0 ? 'e' : 'd'); q.rect(6, 57, 13, 1, 'E').rect(6, 67, 13, 1, 'a'); q.stamp(6, 52, ['...112...12..', '.1122231223..', '12223342223..', '.2233.33344..', '.............'].map(r => r)); });
    /* the rope from the axle over both rollers */
    px.line(CR.cx + 1, CR.cy - 3, 41, 36, 'E').line(41, 36, CR.tx, CR.ty, 'e'); [[41, 35], [CR.tx, CR.ty]].forEach(([a, b]) => lay(px, q => q.disc(a, b, 3, '3').disc(a - 0.5, b - 0.5, 1.8, '2').set(a, b, 'I').set(a - 2, b - 1, 'w'))); px.rect(CR.tx + 2, CR.ty + 2, 1, 6, 'E');
    /* the next blocks, a mallet, a lamp */
    lay(px, q => { [[47, 102, 11], [51, 94, 9]].forEach(([a, b, w]) => q.rect(a, b, w, 8, '2').rect(a, b, w, 1, cold ? 'w' : 'w').rect(a, b + 1, w, 1, '1').rect(a + w - 2, b + 1, 2, 7, '4').rect(a, b + 7, w, 1, '5')); q.rect(48, 110, 3, 1, 'd'); }); if (night) shine(px, 38, 78, 9); px.rect(36, 73, 5, 1, 'I').lantern(35, 74, night); grass(px, o, [[3, 117, 0], [32, 117, 2], [57, 117, 1]]);
  }

  /* ================================================================ all of them, and what moves on them */
  const look = G._.buildLook;
  const def = (id, sw, sh, draw, more) => G.defBuild(id, Object.assign({ sw, sh, line: false, snow: false, draw }, more));
  def('town_hall', 64, 116, townHall, { lights: [[32, 95, 2.8], [15, 91, 1.6], [50, 91, 1.6], [32, 41, 1.4]], parts: [
    B.doorPart(25, 82, 14, 25, q => ({ arch: 1, ramp: HALL.door[kind(q)], step: false })),
    { x: 33, y: -4, w: 17, h: 15, n: 8, ms: 150, draw(px, f, o) { px.flag(0, 5, 14, 7, f, 8, HALL.flag[kind(o)]); } },
    /* the bell swings, and the hands of the clock go around */
    { x: 27, y: 18, w: 11, h: 11, n: 12, ms: 130, draw(px, f) { const s = Math.round(1.6 * Math.sin(f / 12 * TAU)); px.rect(5, 0, 1, 2, '4'); lay(px, q => q.stamp(2 + s, 2, ['..xv..', '.xXvu.', '.xvvu.', 'xXvvut', '..kt..'])); } },
    { x: 26, y: 34, w: 13, h: 13, n: 12, ms: 1700, draw(px, f, o) { clock(px, 6, 6, 6, 10 + f / 12, o.night); px.set(6, 12, '.').set(5, 12, '.').set(7, 12, '.'); } },
    /* somebody has something to say to everybody */
    { x: 20, y: 48, w: 24, h: 25, n: 14, ms: 180, when: 'use', draw(px, f, o) { const q = extra(kind(o), { move: 'talk_both', frame: f % 7 }); px.blit(q, 12 - q.fx, 31 - q.fy); } },
    { x: 11, y: 64, w: 43, h: 12, n: 16, ms: 260, when: 'home', draw(px, f, o) { px.somebody(1, 0, 6, 12, f, 16, o.night, 1).somebody(36, 0, 6, 12, (f + 7) % 16, 16, o.night, 2); [4, 39].forEach(x => px.rect(x - 1, 0, 1, 12, '2')); [4, 8].forEach(y => px.rect(1, y, 6, 1, '2').rect(36, y, 6, 1, '2')); } },
    { x: 16, y: 103, w: 34, h: 12, n: 16, ms: 260, when: 'day', draw(px, f) { pigeon(px, 2 + (f > 7 ? 3 : 0), 5, [0, 1, 1, 0, 1, 0, 2, 2, 0, 1, 1, 0, 0, 2, 2, 2][f]); pigeon(px, 24, 1, [0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0][f], true); } }
  ] });
  const bowlFire = (x, y, w) => ({ x, y, w: w + 6, h: 16, n: 8, ms: 105, when: 'night', draw(px, f) { G._.blaze(px, (w + 5) / 2, 14, w, 9, f, 8, 4, 1); } });
  def('courthouse', 64, 96, courthouse, { lights: [[5, 72, 2.4], [58, 72, 2.4], [32, 70, 2.4], [32, 40, 1.4]], parts: [
    B.doorPart(26, 56, 12, 26, q => ({ ramp: COURT.door[kind(q)], step: false })),
    { x: 18, y: -4, w: 28, h: 23, n: 12, ms: 240, draw(px, f) { scales(px, 13, 6, [0, 1, 1, 2, 2, 1, 0, -1, -1, -2, -1, 0][f]); } }, bowlFire(-2, 60, 6), bowlFire(52, 60, 6),
    /* somebody goes through their papers once more */
    { x: 40, y: 52, w: 20, h: 34, n: 9, ms: 280, when: 'home', draw(px, f, o) { const q = extra(kind(o) + 1, { move: 'read', frame: f }); px.blit(q, 9 - q.fx, 33 - q.fy); } },
    { x: 14, y: 84, w: 36, h: 11, n: 16, ms: 250, when: 'day', draw(px, f) { pigeon(px, 3 + [0, 0, 1, 2, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0][f], 4, [0, 0, 2, 2, 2, 0, 1, 1, 0, 1, 2, 2, 0, 1, 0, 1][f]); pigeon(px, 27, 1, [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1][f]); } }
  ] });
  def('post_house', 51, 84, postHouse, { lights: [[12, 66, 2], [38, 66, 1.4]], smoke: [42, 5], parts: [
    B.doorPart(20, 56, 12, 25, q => ({ ramp: POST.door[kind(q)], step: false, pane: false })),
    /* the horse looks out, chews and nods */
    { x: 33, y: 58, w: 12, h: 24, n: 16, ms: 260, draw(px, f, o) { const a = G._.beastPic && G._.beastPic('horse', { dir: 0, frame: 0, pose: 'stand', bred: 2, halter: 1, coat: [{}, { base: 'white', spots: 'none' }, { base: 'black', spots: 'none' }, {}][kind(o)] }), y = [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0][f]; if (a) px.blit(a.px, 6 - Math.round(a.ax), 1 + y); lay(px, q => { q.rect(-1, 17, 14, 7, 'd'); for (let x = 0; x < 12; x += 3) q.rect(x, 17, 1, 7, 'b'); q.rect(-1, 17, 14, 1, 'E').rect(-1, 20, 14, 2, 'c').rect(-1, 20, 14, 1, 'e'); }); } },
    { x: 24, y: 55, w: 12, h: 10, n: 12, ms: 170, draw(px, f) { const s = Math.round(Math.sin(f / 12 * TAU)); px.set(5, 0, 'I').set(5, 1, 'I'); lay(px, q => q.stamp(1 + s, 2, HORN)); } },
    /* somebody sorts letters behind the counter */
    { x: 6, y: 62, w: 12, h: 10, n: 8, ms: 200, when: 'use', draw(px, f, o) { const q = extra(kind(o) + 2, { move: 'talk', frame: f }); px.blit(q, 6 - q.fx, 31 - q.fy); px.rect(1 + (f >> 1), 7, 4, 3, 'w').rect(1 + (f >> 1), 7, 4, 1, 'U').set(4 + (f >> 1), 8, 'r'); } },
    /* pigeons: one at home, one that has just come back with news */
    { x: 12, y: 24, w: 28, h: 12, n: 24, ms: 230, when: 'day', draw(px, f) { px.set(16, 6 + (f % 7 === 3 ? 1 : 0), 'w').rect(16, 7, 2, 2, '1').set(15, 7, 'u'); if (f < 14) pigeon(px, f < 2 ? 22 - f * 2 : 19, f < 2 ? 0 : 3, f < 2 || f > 12 ? 3 : [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0][f - 2] || 0, true); } },
    { x: 24, y: -4, w: 12, h: 9, n: 20, ms: 280, when: 'day', draw(px, f) { pigeon(px, 1 + [0, 0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][f], 2, [0, 0, 2, 2, 2, 0, 0, 1, 0, 2, 2, 0, 1, 0, 1, 1, 0, 0, 0, 0][f]); } }
  ] });
  def('greenhouse', 64, 71, greenhouse, { lights: [[14, 48, 2.4], [50, 48, 2.4], [32, 50, 2.4]], parts: [
    { x: 26, y: 38, w: 13, h: 31, n: 4, when: 'door', draw(px, f, o) { if (f) glassDoor(px, 0, 0, 13, 31, f, o.night); } },
    /* drops run down the panes, each at its own pace */
    { x: 4, y: 12, w: 56, h: 48, n: 16, ms: 140, draw(px, f, o) { [[5, 0, 24], [11, 7, 20], [17, 3, 10], [38, 9, 18], [45, 2, 24], [51, 12, 20], [30, 5, 9], [24, 11, 5]].forEach(([x, at, len], i) => { const t = (f + at) % 16; if (t > 11) return; const y = 5 + Math.round(t * t * 0.09 * len / 6) + (i % 3) * 4 + (x > 14 && x < 42 ? -4 : 14); px.set(x, y, 'w').set(x, y + 1, o.night ? 'w' : 'O').set(x, y + 2, o.night ? 'u' : 'n'); }); } },
    /* somebody waters what grows there */
    { x: 40, y: 35, w: 20, h: 27, n: 8, ms: 180, when: 'use', draw(px, f, o) { const q = extra(kind(o), { move: 'pour', dir: 3, frame: f }); px.blit(q, 7 - q.fx, 29 - q.fy); for (let y = 0; y < 27; y++) { px.set(11, y, 'w').set(12, y, '3').set(3, y, 'w').set(4, y, '3'); } px.rect(0, 11, 20, 1, '1'); } },
    { x: 8, y: 0, w: 48, h: 13, n: 14, ms: 180, when: q => q.season === 3, draw(px, f) { px.steam(12, 12, 10, f, 14, 1).steam(34, 12, 9, f, 14, 3); } },
    { x: 6, y: 34, w: 52, h: 24, n: 24, ms: 130, when: q => !q.night && q.season < 3, draw(px, f) { const t = f / 24 * TAU, x = 10 + 5 * Math.sin(t), y = 12 + 7 * Math.sin(2 * t); px.set(x, y, 'x').set(x + 1, y, 'k').set(x, y - 1, f & 1 ? 'w' : '1'); } }
  ] });
  /* Grass and flowers on the dike, and a wagtail that lives there. */
  const breeze = (x, y, w, h, list) => ({ x, y, w, h, n: 8, ms: 240, draw(px, f, o) { const by = [0, 0, 0, 1, 1, 1, 1, 0][f]; if (o.season !== 3) list.forEach(([a, b], i) => { if (hash(i, Math.floor(o.v * 4), 5) < 0.6) px.set(a + by, b - 3, o.season === 2 ? 'E' : 'wxBC'[(i + Math.floor(o.v * 4)) & 3]).set(a + (by && 1), b - 2, 'h').set(a, b - 1, 'h').set(a + 1, b - 1, 'i').set(a, b, 'g'); }); } });
  const wagtail = (x, y) => ({ x, y, w: 14, h: 10, n: 24, ms: 210, when: q => !q.night, draw(px, f, o) { if (kind(o) !== 2 || f > 15) return; const at = [0, 0, 1, 2, 3, 3, 3, 4, 5, 6, 6, 6, 5, 4, 2, 0][f]; lay(px, q => q.stamp(1 + at, 2 + (f === 0 || f === 15 ? -1 : 0), f % 5 === 4 ? ['.......', '.....II', '..233wk', '.2331w.', 'I..5.5.'] : ['.....I.', '....Iwk', 'I.233w.', '.I2331.', '...5.5.'])); } });
  const DIKE = { parts: [breeze(4, 0, 42, 14, [[6, 12], [17, 9], [27, 10], [37, 12]]), wagtail(18, -2)] }; def('dike', 48, 42, dikeRow, DIKE); def('dike_row', 48, 42, dikeRow, DIKE); def('dike_side', 34, 74, dikeSide, { parts: [breeze(0, 0, 34, 60, [[9, 14], [25, 24], [8, 38], [24, 50]]), wagtail(8, 20)] });
  def('dam', 76, 88, dam, { lights: [[13, 20, 1.6], [64, 20, 1.6], [38, 16, 1.8], [61, 71, 2.4]], parts: [
    { x: 0, y: 0, w: 76, h: 34, n: 8, ms: 210, draw(px, f, o) { const q = new G.Px(76, 34), was = still(o); lake(q, f, o); for (let i = 0; i < px.d.length; i++) if (q.d[i] !== '.' && 'mnoOw'.includes(was.d[i])) px.d[i] = q.d[i]; } },
    { x: 0, y: 46, w: 76, h: 41, n: 8, ms: 85, draw(px, f, o) { const q = new G.Px(76, 88); spill(q, f, o); for (let y = 0; y < 41; y++) for (let x = 0; x < 53; x++) { const c = q.get(x, y + 46); if (c !== '.' && !(o.season === 3 && y < 27 && (x < 28 || x > 42))) px.set(x, y, c); } for (let i = 0; i < 5; i++) { const t = (f / 8 + i / 5) % 1; px.puff(20 + i * 7 + t * 3, 24 - t * 9, 1.8 * (1 - t), 'wwO'); } } },
    /* the wheel hums, and somebody goes along the top to see that all is well */
    { x: 55, y: 65, w: 13, h: 13, n: 8, ms: 60, fast: true, draw(px, f, o) { px.rect(0, 0, 13, 13, '4').rect(0, 0, 13, 1, '2').rect(1, 1, 11, 11, o.night ? 'u' : 'I'); turbine(px, 6, 6, f / 64, o.night); } },
    { x: 46, y: -6, w: 24, h: 34, n: 32, ms: 190, when: q => !q.night, draw(px, f, o) { const go = f < 11 || (f > 15 && f < 27), at = f < 11 ? f : f < 16 ? 11 : f < 27 ? 27 - f : 0, q = extra(kind(o) + 1, go ? { move: 'walk', dir: f < 11 ? 3 : 2, frame: f & 7 } : { move: 'think', dir: 0, frame: f & 7 }), x = 6 + at; px.blit(q, x - q.fx, 33 - q.fy); for (let i = 0; i < 24; i++) { const t = crest(46 + i) + 6; for (let y = t - 2; y < 34; y++) px.set(i, y, '.'); if (px.get(i, t - 3) !== '.') px.set(i, t - 3, '2'); if ((46 + i) % 5 === 2) for (let y = t - 3; y < t; y++) if (px.get(i, y) !== '.') px.set(i, y, '1'); } } }
  ] });
  const kept = {}; function still(o) { const k = o.season + (o.night ? 4 : 0); if (!kept[k]) { const q = new G.Px(76, 88); dam(q, o); kept[k] = q; } return kept[k]; }
  /* Up, a rest, down again: both parts of the crane count the same moments. */
  const LIFT = Array.from({ length: 32 }, (_, f) => f < 14 ? (1 - Math.cos(f / 14 * Math.PI)) / 2 : f < 17 ? 1 : f < 30 ? (1 + Math.cos((f - 16) / 14 * Math.PI)) / 2 : 0), walks = q => q.use && !q.night;
  def('crane', 66, 118, crane, { lights: [[37, 78, 1.8]], parts: [
    { x: 2, y: 70, w: 45, h: 44, n: 32, ms: 150, when: walks, draw(px, f, o) { const up = f < 15, go = up || (f > 16 && f < 30), step = up ? f : 30 - f; treadwheel(px, 2, 70, 0.03 + step / 32, (q, cx, cy) => { const p = extra(kind(o), { move: go ? 'walk' : 'stand', dir: 3, frame: step & 7 }); q.blit(p, Math.round(cx + 1) - p.fx, Math.round(cy + CR.r - 4) - p.fy); }); for (let y = 0; y < 44; y++) for (let x = 38; x < 45; x++) px.set(x, y, '.'); } },
    { x: 46, y: 14, w: 20, h: 100, n: 32, ms: 150, when: walks, draw(px, f, o) { hanging(px, 12, 3, Math.round(80 - 42 * LIFT[f]), Math.sin(f / 32 * TAU * 3) * 1.2, o.season === 3); } },
    { x: 46, y: 14, w: 20, h: 100, n: 12, ms: 260, when: q => !walks(q), draw(px, f, o) { hanging(px, 12, 3, 58, Math.sin(f / 12 * TAU) * 1.3, o.season === 3); } }
  ] });
  /* ================================================================ how they stand in the world */
  /* Which neighbors a piece of dike runs into: 1 on the left or above, 2 on the right or below. */
  G._.joins = b => {
    if (!b || b.k !== 'dike' || !G.S || !G.S.builds) return b && b.join ? b.join : 0; const up = b.h > b.w, list = G.S.builds; let j = 0;
    for (let i = 0; i < list.length; i++) { const q = list[i]; if (q.k !== 'dike' || q === b) continue; if (up ? q.x < b.x + b.w && q.x + q.w > b.x : q.y < b.y + b.h && q.y + q.h > b.y) { if (up ? q.y + q.h === b.y : q.x + q.w === b.x) j |= 1; if (up ? q.y === b.y + b.h : q.x === b.x + b.w) j |= 2; } } return j;
  };
  /* A dike is drawn for its own place, so that several of them join; one that runs away from us looks different. */
  G._.buildLook = b => b.k === 'dike' ? (b.h > b.w ? 'dike_side' : 'dike_row') : look(b);
  /* People walk on the sand of the ring and along the edge of the pond, so both are drawn before everybody who stands. */
  const flat = G._.liesFlat; G._.liesFlat = b => b.k === 'wrestling_ring' || b.k === 'fish_pond' || (flat ? flat(b) : false);
})();
