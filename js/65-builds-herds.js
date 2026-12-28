/* Garden of Two — buildings for animals: a stable with two half doors for looking out of, a hay barn that is fuller in autumn than in spring, a trough, and the fence of a pasture, which can be
   of any size because it grows with the herd. A pen that has real animals in it is drawn as such a pasture, in two pictures: what is behind them (G._.paddock.back) and the fence in front.
   js/79-herds-view.js puts the animals in between. Without them a pen looks as it always did (js/65-builds-2.js). */
(function () {
  'use strict';
  var hash = G.hash;
  function tone(ramp, n) { n = Math.round(n); return ramp.charAt(n < 0 ? 0 : n >= ramp.length ? ramp.length - 1 : n); }
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  /* One thing on its own sheet, with snow on it and a dark line around it, laid over the picture. */
  function layer(px, o, snow, draw, line) { var p = new G.Px(px.w, px.h); draw(p); if (snow && o.season === 3) p.snow(snow); px.blit(line === 0 ? p : p.outline(line), 0, 0); }
  function kind(o) { return Math.max(0, Math.min(3, Math.floor(o.v * 4))); }
  function build(id, sw, sh, def, draw) { G.defBuild(id, Object.assign({ sw: sw, sh: sh, line: false, snow: false }, def, { draw: draw })); }
  function boards(ramp, bw) { return function (x, y, lev) { var i = (x + 400) % bw; return tone(ramp, lev + (i === bw - 1 ? 2 : i === 0 ? 0 : hash(x, y >> 2, 8) < 0.16 ? 2 : 1)); }; }        // upright
  function planks(ramp, bh) { return function (x, y, lev) { var j = ((y % bh) + bh) % bh, row = Math.floor(y / bh); return tone(ramp, lev + (j === bh - 1 ? 2 : j === 0 ? 0 : 1) + (hash(x >> 3, row, 8) < 0.22 ? 1 : 0)); }; }       // lying
  function thatch(x, y, lev) { var d = y + Math.floor(hash(x, 0, 5) * 3) + 70, row = Math.floor(d / 6); return tone('EEedcb', lev + [0, 1, 1, 2, 3, 3][d % 6] + (hash(x, row, 9) < 0.3 ? 1 : 0) - (hash(x, row, 11) < 0.12 ? 1 : 0)); }
  function shingle(x, y, lev) { var row = Math.floor(y / 4), sx = x + (row & 1 ? 2 : 0) + 400, j = y - row * 4; return tone('edcba', lev + (j === 3 || sx % 5 === 4 ? 2 : j === 0 ? 0 : 1) + (hash(Math.floor(sx / 5), row, 3) < 0.3 ? 1 : 0)); }
  function wave(x, step, s) { var i = Math.floor(x / step), f = x / step - i; f = f * f * (3 - 2 * f); return hash(i, 0, s) * (1 - f) + hash(i + 1, 0, s) * f; }
  /* A long roof seen from the front, x0 to x1 at the ridge and x2 to x3 at the eave. In winter snow lies on its upper part. */
  function slope(px, o, x0, x1, y0, x2, x3, y1, mat) {
    area(px, Math.min(x0, x2), y0, Math.max(x1, x3) - Math.min(x0, x2) + 1, y1 - y0 + 1, function (x, y) {
      var f = (y - y0) / (y1 - y0), a = x0 + (x2 - x0) * f, b = x1 + (x3 - x1) * f, low = o.season === 3 ? y0 + (y1 - y0) * (0.5 + 0.34 * wave(x, 6, 10)) : -99; if (x < a || x > b) return null; if (y <= low) return y > low - 1 || x > b - 4 ? 'O' : 'w';
      return mat(x, y - y0, y <= low + 1 ? 3 : x < a + 3 ? 0 : x > b - 5 ? 2 : 1);
    });
  }
  function post(p, x, y, w, h) { p.rect(x, y, w, h, 'c').rect(x, y, 1, h, 'd').rect(x + w - 1, y, 1, h, 'b').rect(x, y, w - 1, 1, 'E').set(x + w - 1, y, 'e'); }
  function straw(p, x, y, w, seed) { for (var i = 0; i < w; i++) { if (hash(i, 1, seed) < 0.75) p.set(x + i, y, 'xvde'[Math.floor(hash(i, 2, seed) * 4)]); if (hash(i, 3, seed) < 0.35) p.set(x + i, y - 1, 'xe'[i & 1]); } }
  var TUFTS = ['hgih', 'hgih', 'dcde', 'wOwO'];
  function tuft(px, o, x, y) { var t = TUFTS[o.season]; [[0, 0, 0], [1, -1, 2], [1, 0, 1], [2, 0, 0], [3, -1, 3], [3, 0, 1], [4, 0, 0]].forEach(function (q) { if (px.get(x + q[0], y + q[1]) === '.') px.set(x + q[0], y + q[1], t[q[2]]); }); }

  /* ================================================================ stable: a long room, a floor that slopes, two doors that open in halves. Where somebody looks out: G._.stableDoors, in pixels of the picture */
  G._.stableDoors = [[13, 50], [51, 50]];
  build('stable', 66, 66, { lights: [[32, 44, 1.8]] }, function (px, o) {
    var n = kind(o), night = o.night, wall = boards(['edcba', 'dcbaK', 'edcba', 'dcbaK'][n], 4), roof = n & 1 ? shingle : thatch, x;
    layer(px, o, 0, function (p) {
      area(p, 3, 33, 60, 29, function (x, y) { return wall(x, y, y < 36 ? 3 : y < 38 || x > 57 ? 2 : x < 5 ? 0 : 1); });
      area(p, 3, 58, 60, 5, function (x, y) { var r = y > 60 ? 1 : 0, sx = x + r * 3, h = hash(Math.floor(sx / 6), r, 4); return y === 60 || sx % 6 === 5 ? '5' : tone('1234', (y === 58 || y === 61 ? 0 : 1) + (h > 0.7 ? 1 : 0) + (x > 57 ? 1 : 0)); });          // a low wall of field stones
      [3, 22, 41, 60].forEach(function (i) { post(p, i, 34, 3, 28); });
    });
    G._.stableDoors.forEach(function (d, i) {                                   // the upper half stands open, and it is dark and warm in there
      layer(px, o, 0, function (p) {
        p.rect(d[0] - 7, 38, 14, 25, 'c').rect(d[0] - 7, 38, 1, 25, 'e').rect(d[0] - 7, 38, 14, 1, 'e').rect(d[0] + 6, 39, 1, 24, 'b'); p.rect(d[0] - 6, 39, 12, 12, night ? 't' : 'a').rect(d[0] - 6, 39, 12, 3, night ? 'b' : 'K'); if (night) p.rect(d[0] - 4, 43, 8, 6, 'u').rect(d[0] - 2, 44, 4, 4, 'v'); else straw(p, d[0] - 6, 50, 12, 5 + i);
        area(p, d[0] - 6, 51, 12, 12, function (x, y) { return planks('edcb', 4)(x, y - 51, x > d[0] + 3 ? 1 : 0); }); for (x = 0; x < 10; x++) p.set(d[0] - 5 + x, 61 - x, 'b').set(d[0] - 5 + x, 60 - x, 'e'); p.rect(d[0] - 6, 51, 12, 1, 'E').set(d[0] + 4, 56, '1').set(d[0] + 4, 57, '4');
      });
    });
    layer(px, o, 0, function (p) {                                            // between them the rack, and a horseshoe above it, open to the top
      p.rect(26, 45, 13, 2, 'd').rect(26, 45, 13, 1, 'e'); area(p, 26, 47, 13, 8, function (x, y) { return (x - 26) % 3 === 0 ? 'c' : hash(x, y, 6) < 0.4 ? 'x' : hash(x, y, 7) < 0.4 ? 'v' : 'e'; }); p.rect(26, 55, 13, 1, 'c').rect(27, 56, 11, 1, 'b'); straw(p, 27, 45, 11, 3);
    });
    layer(px, o, 0, function (p) { p.stamp(30, 37, ['3...4', '3...4', '23.45', '.234.']); }, 'a');
    layer(px, o, 0, function (p) { slope(p, o, 6, 59, 13, 1, 64, 35, roof); if (o.season !== 3) p.rect(6, 13, 54, 1, n & 1 ? 'e' : 'E'); for (x = 1; x < 65; x++) if (hash(x, 2, 6) < 0.5 && !(n & 1)) p.set(x, 36, x > 56 ? 'b' : 'c'); });
    layer(px, o, 1, function (p) { p.rect(5, 11, 56, 2, 'c').rect(5, 11, 56, 1, 'd').set(5, 11, 'E').set(5, 12, 'd').set(60, 12, 'b'); });
    layer(px, o, 0, function (p) { p.rect(22, 41, 3, 1, '5').rect(22, 42, 3, 3, night ? 'x' : 'o').set(23, 43, night ? 'w' : 'O').rect(22, 45, 3, 1, '4'); });
    layer(px, o, 0, function (p) { p.stamp(41, 57, ['4...4', '3nnn4', '23334', '.234.']); });       // a bucket
    [6, 28, 36, 60].forEach(function (i, j) { tuft(px, o, (i + n * 3 + j) % 60 + 1, 64); });
  });

  /* ================================================================ hay barn: posts, a high roof, and July inside. How much of it goes with the season, or with state 1 to 3 */
  build('hay_barn', 54, 70, { frames: 1 }, function (px, o) {
    var n = kind(o), full = o.state ? Math.min(3, o.state) : [1, 2, 3, 2][o.season], top = [58, 50, 40, 30][full & 3], back = boards('cbaaK', 4), front = boards(n & 1 ? 'edcba' : 'dcbaK', 4), x, y;
    layer(px, o, 0, function (p) {
      area(p, 5, 26, 44, 41, function (x, y) { var g = y < 44 ? Math.max(0, (44 - y) * 1.1 - 2) : 0; return x < 5 + g * 0.2 || x > 48 - g * 0.2 ? null : back(x, y, y < 40 ? 2 : 1); });       // the far wall in the dark
    });
    if (full) layer(px, o, 0, function (p) {                                  // the hay, in layers, with a hollow where they have been taking it from
      area(p, 8, top - 4, 38, 67 - top + 4, function (x, y) { var u = (x - 27) / 19, h = top + 9 * Math.pow(Math.abs(u), 2.4) + (hash(x, 1, 7) - 0.5) * 2.4 + (x > 30 && x < 41 ? 5 : 0); if (y < h) return null; var d = y - h, r = hash((x + Math.floor(y * 0.6)) >> 1, y, 8), lay1 = (y + Math.floor(hash(x >> 2, 0, 3) * 3)) % 7 === 0; if (d < 1.5) return r < 0.6 ? 'X' : 'x'; if (x > 41 || y > 64) return r < 0.5 ? 'd' : 'c'; if (lay1) return r < 0.6 ? 'd' : 'c'; return r < 0.34 ? 'x' : r < 0.62 ? 'e' : r < 0.84 ? 'v' : 'd'; });
    }, 'a');
    layer(px, o, 0, function (p) { straw(p, 9, 67, 36, 4); if (full < 2) straw(p, 12, 66, 26, 6); }, 0);
    layer(px, o, 0, function (p) { [4, 46].forEach(function (i) { post(p, i, 32, 4, 36); }); p.line(8, 44, 15, 34, 'd').line(8, 45, 15, 35, 'b').line(45, 44, 38, 34, 'd').line(45, 45, 38, 35, 'b'); });
    layer(px, o, 0, function (p) {                                            // the gable, boarded, with an opening to throw it in through
      area(p, 3, 10, 48, 24, function (x, y) { var half = y < 22 ? 4 + (y - 8) * 1.05 : 18.7 + (y - 22) * 0.45; return Math.abs(x - 26.5) > half ? null : front(x, y, y > 31 ? 3 : x > 38 ? 2 : 1); }); p.rect(4, 32, 46, 2, 'd').rect(4, 32, 46, 1, 'e').rect(4, 33, 46, 1, 'b');
      p.rect(21, 16, 12, 12, 'd').rect(21, 16, 12, 1, 'e').rect(22, 17, 10, 11, 'a'); if (full > 1) area(p, 22, 21, 10, 7, function (x, y) { return y < 22 + hash(x, 0, 2) * 2 ? null : hash(x >> 1, y, 3) < 0.4 ? 'x' : hash(x, y, 4) < 0.5 ? 'e' : 'v'; }); p.rect(26, 7, 2, 6, 'c').rect(26, 7, 1, 6, 'e');
    });
    layer(px, o, 0, function (p) {                                            // the roof: two pitches on each side
      for (y = 4; y < 37; y++) for (x = 0; x < 54; x++) { var a = Math.abs(x - 26.5), h = a < 14 ? 5 + a * 0.98 : 18.7 + (a - 14) * 1.5, d = y - h; if (a > 26 || d < 0 || d > 5.2) continue; p.set(x, y, o.season === 3 && d < 3 ? (d > 1.8 ? 'O' : 'w') : thatch(x, Math.round(d) + 1, x < 26 ? 0 : 1)); }
    });
    layer(px, o, 0, function (p) { p.rect(44, 38, 1, 29, 'e').rect(49, 38, 1, 29, 'c'); for (y = 41; y < 66; y += 5) p.rect(45, y, 4, 1, 'd').rect(45, y + 1, 4, 1, 'b'); });      // the ladder children are not allowed on
    layer(px, o, 0, function (p) { p.line(11, 66, 14, 45, 'd').line(12, 66, 15, 45, 'b').stamp(11, 39, ['4..4..4', '4..4..4', '4..4..4', '4444444', '...4...', '...4...']); });
    [2, 20, 44].forEach(function (i, j) { tuft(px, o, i + n + j, 69); });
  });

  /* ================================================================ trough: half a trunk, and somebody has been here before you */
  build('trough', 32, 18, { frames: 2 }, function (px, o) {
    var f = o.frame & 1, ice = o.season === 3; layer(px, o, 0, function (p) { [5, 23].forEach(function (x) { p.rect(x, 12, 4, 4, 'b').rect(x, 12, 1, 4, 'c'); }); });
    layer(px, o, 0, function (p) {
      p.rect(2, 5, 28, 9, 'c').rect(3, 14, 26, 1, 'b').rect(2, 5, 28, 1, 'e').rect(2, 9, 28, 1, 'd').rect(27, 6, 3, 8, 'b'); area(p, 4, 6, 24, 3, function (x, y) { return ice ? (hash(x, y, 2) < 0.3 ? 'w' : 'O') : y === 6 ? 'm' : (x + f * 4 + y * 3) % 9 < 2 ? 'O' : 'n'; });
      for (var i = 0; i < 9; i++) p.set(4 + Math.floor(hash(i, 1, 3) * 22), 10 + Math.floor(hash(i, 2, 3) * 4), i & 1 ? 'd' : 'b'); p.stamp(2, 9, ['Ee', 'ed', 'dc', 'cb']);
    });
    tuft(px, o, 3, 17); tuft(px, o, 26, 17);
  });

  /* ================================================================ the fence of a pasture. style 0: split rails, 1: woven hazel, 2: painted boards */
  function fencePost(p, x, y, h, s) { if (s === 2) p.rect(x, y, 4, h, 'w').rect(x + 3, y, 1, h, '2').rect(x, y + h - 1, 4, 1, '2').rect(x + 1, y - 1, 2, 1, 'w'); else { post(p, x, y, 4, h); p.stamp(x, y, ['eEEe', 'eeed']).rect(x + 1, y + 6, 1, 2, 'b'); } }
  function rails(p, x0, x1, base, s, seed) {
    var x, y, i, n = Math.floor(x0 / 14); if (s === 1) { for (y = base - 10; y < base - 1; y++) for (x = x0; x < x1; x++) { i = (y - base + 10) >> 1; p.set(x, y, ((x + i * 4) >> 2) % 2 ? ((y - base) & 1 ? 'b' : 'c') : (y - base) & 1 ? 'c' : hash(x >> 2, i, seed) < 0.3 ? 'E' : 'e'); } return; }
    [10, 4].forEach(function (up, k) { y = base - up - (s ? 0 : hash(n, k, seed) < 0.35 ? 1 : 0); for (x = x0; x < x1; x++) { if (s === 2) p.set(x, y, 'w').set(x, y + 1, '1').set(x, y + 2, '3'); else p.set(x, y, hash(x >> 2, n + k * 9, seed) < 0.2 ? 'd' : 'e').set(x, y + 1, hash(x >> 2, n + k * 9, seed + 2) < 0.3 ? 'c' : 'd').set(x, y + 2, 'b'); } });
  }
  function postsAt(w) { var n = Math.max(2, Math.round((w - 6) / 14)), l = [], i; for (i = 0; i <= n; i++) l.push(Math.round(1 + (w - 6) * i / n)); return l; }
  function run(p, w, base, s, seed, gate) { var l = postsAt(w), i, g = gate ? Math.floor(l.length / 2) - 1 : -1; for (i = 0; i + 1 < l.length; i++) if (i !== g) rails(p, l[i] + 2, l[i + 1] + 2, base, s, seed + i); l.forEach(function (x) { fencePost(p, x, base - 12, 13, s); }); return g < 0 ? null : [l[g], l[g + 1]]; }
  var RACK = ['..x.Ex.xv.x...', '.xExvxExdvxEx.', 'xvExvxdvxExvde', 'd.d.d.d.d.d.dc', 'dxdvdxdedvdxdc', 'd.d.d.d.d.d.dc', '.dddddddddddc.', '..b........b..', '..b........b..'], TROUGH = ['.eeeeeeeeeeeee.', 'eonnnonnnnnonmd', 'edmnnnnonnnmmcb', '.dddccccccccbb.', '..cbbbbbbbbbb..'];
  function styleOf(b, o) { return b && b.fence !== undefined ? b.fence : o.v > 0.62 ? 1 : 0; }
  /* The picture is b.w tiles wide and b.h tiles high and a little more: 2 pixels at each side. */
  G._.paddock = {
    size: function (w, h) { return { w: w * 16 + 4, h: h * 16 + 4 }; },
    back: function (w, h, o) {
      var q = G._.paddock.size(w, h), px = new G.Px(q.w, q.h), s = styleOf(o.b, o), seed = Math.floor(o.v * 90) + 3, y, i, n;
      layer(px, o, 1, function (p) { run(p, q.w, 14, s, seed); });
      [1, q.w - 5].forEach(function (x) { layer(px, o, 1, function (p) { n = Math.max(1, Math.round((q.h - 34) / 21)); for (y = 14; y < q.h - 13; y++) { if (s === 1) p.set(x + 1, y, y % 4 < 2 ? 'e' : 'c').set(x + 2, y, y % 4 < 2 ? 'c' : 'b'); else p.set(x + 1, y, s ? 'w' : 'd').set(x + 2, y, s ? '2' : 'b'); } for (i = 1; i <= n; i++) fencePost(p, x, Math.round(14 + (q.h - 28) * i / (n + 1)) - 6, 11, s); }); });
      if (o.empty) return px;
      layer(px, o, 1, function (p) { p.stamp(Math.round(q.w * 0.62), 12, TROUGH); if (o.season === 3) p.rect(Math.round(q.w * 0.62) + 2, 13, 11, 2, 'O'); }); layer(px, o, 1, function (p) { if (o.hay !== 0) p.stamp(8, 8, RACK); else p.stamp(8, 11, RACK.slice(3).map(function (r) { return r.replace(/[xvE]/g, '.'); })); });
      return px;
    },
    front: function (w, h, o) {
      var q = G._.paddock.size(w, h), px = new G.Px(q.w, q.h), s = styleOf(o.b, o), seed = Math.floor(o.v * 90) + 5, g, i;
      layer(px, o, 1, function (p) { g = run(p, q.w, q.h - 2, s, seed, true); });
      if (g && o.b && !o.night) layer(px, o, 1, function (p) { var y = q.h - 17, c = s === 2 ? 'w12' : 'edb'; for (i = 0; i < 3; i++) p.rect(g[0] + 5, y + i * 4, 5, 1, c[0]).rect(g[0] + 5, y + 1 + i * 4, 5, 1, c[1]); p.rect(g[0] + 9, y - 1, 2, 12, c[1]).rect(g[0] + 9, y - 1, 1, 12, c[0]); });          // by day the gate stands open
      else if (g) layer(px, o, 1, function (p) { var y = q.h - 13, c = s === 2 ? 'w12' : 'edb'; [0, 4, 8].forEach(function (j) { p.rect(g[0] + 5, y + j, g[1] - g[0] - 6, 1, c[0]).rect(g[0] + 5, y + j + 1, g[1] - g[0] - 6, 1, c[1]); }); p.line(g[0] + 5, y + 9, g[1] - 2, y, c[0]).line(g[0] + 5, y + 10, g[1] - 2, y + 1, c[2]); });
      for (i = 0; i < w; i++) tuft(px, o, Math.floor(4 + i * 16 + hash(i, 1, seed) * 9), q.h - 1); return px;
    },
    /* Earth they have trodden and grazed bare: level 0 to 3. The picture reaches m tiles beyond the fence on every side. */
    bare: function (w, h, level, season, seed) {
      var m = 2, W = (w + m * 2) * 16, H = (h + m * 2) * 16, px = new G.Px(W, H), x, y, dx, dy, d, n, r, reach = [3, 9, 17, 27][level], c = [['c', 'd', 'b', 'h', 'i'], ['c', 'd', 'b', 'h', 'i'], ['c', 'd', 'b', 'd', 'e'], ['c', '2', 'b', 'O', 'w']][season];
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        dx = Math.max(m * 16 + 3 - x, 0, x - (W - m * 16 - 4)); dy = Math.max(m * 16 + 10 - y, 0, y - (H - m * 16 - 3)); d = Math.sqrt(dx * dx + dy * dy * 1.3) / reach; n = wave2(x, y, 9, seed) * 0.75 + wave2(x, y, 4, seed + 3) * 0.35; r = hash(x, y, seed + 5);
        if (d === 0) d = level > 1 ? 0 : 0.42 - level * 0.2; d += (n - 0.55) * (level > 1 && d === 0 ? 0.8 : 1.5); if (d > 0.95) continue; if (d > 0.68) { if (wave2(x, y, 3, seed + 7) > 0.34 + (d - 0.68) * 1.9) px.set(x, y, r < 0.14 ? c[3] : c[0]); continue; }
        px.set(x, y, r < 0.05 ? c[2] : r < 0.13 ? c[1] : d > 0.5 && r > 0.82 ? c[3] : wave2(x, y, 13, seed + 9) > 0.62 && r < 0.6 ? c[1] : c[0]);
      }
      return px;
    }
  };
  function wave2(x, y, s, seed) { var i = Math.floor(x / s), j = Math.floor(y / s), f = x / s - i, g = y / s - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hash(i, j, seed) * (1 - f) + hash(i + 1, j, seed) * f) * (1 - g) + (hash(i, j + 1, seed) * (1 - f) + hash(i + 1, j + 1, seed) * f) * g; }
  function sized(px, q) { px.w = q.w; px.h = q.h; px.d = new Array(q.w * q.h).fill('.'); return px; }
  /* A pasture on a card or in a catalog shows all of it; in the world only the fence in front, because the rest lies behind the animals. */
  build('pasture', 100, 68, {}, function (px, o) { var w = o.w || 6, h = o.h || 4; sized(px, G._.paddock.size(w, h)); if (!(o.b && G._.paddock.live)) px.blit(G._.paddock.back(w, h, o), 0, 0); px.blit(G._.paddock.front(w, h, o), 0, 0); });
  G.art.builds.paddock = G.art.builds.pasture;
  /* With real animals in the world, no pen shows painted ones. */
  var look = G._.buildLook; G._.buildLook = function (b) { return b.k === 'pen' && G._.paddock.live && G.S && G.S.beasts ? 'paddock' : look(b); };
})();
