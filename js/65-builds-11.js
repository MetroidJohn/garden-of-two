/* Garden of Two — buildings, part 11: where people go down into the ground. A pit that gets wider and deeper, a frame over a shaft that becomes a winding tower,
   the house of the pump, a derrick and the nodding pump that comes after it, and beside each of them the heap of what nobody wanted.
   o.look = {stage 0..2, heap 0..4, gear: {lamp, cart, windlass, pump ...}} says how far they have come (js/41-digging.js writes it into b.look). Without it a middling one is drawn. */
(function () {
  'use strict';
  var hash = G.hash;
  function each(px, x0, y0, x1, y1, paint) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  function tone(row, v) { return row.charAt(G.clamp(Math.round(v), 0, row.length - 1)); }
  function part(px, draw, line) { var p = new G.Px(px.w, px.h); draw(p); px.blit(line === false ? p : p.outline(line), 0, 0); }
  /* Timber, lit from the left and from above. */
  function post(p, x, y0, y1, w) { each(p, x, y0, x + (w || 4) - 1, y1, function (u, y) { var k = u - x; return (w || 4) > 3 && k === 0 && hash(y >> 2, x, 3) < 0.35 ? 'E' : hash(u, y >> 2, 5) < 0.16 ? 'b' : ((w || 4) > 3 ? 'edcb' : 'dcb').charAt(k); }); }
  function bar(p, x0, x1, y, h) { each(p, x0, y, x1, y + (h || 3) - 1, function (x, v) { return x === x0 ? 'E' : hash(x >> 2, v, 7) < 0.14 ? 'b' : ((h || 3) > 3 ? 'edcb' : 'edb').charAt(v - y); }); }
  function strut(p, x0, y0, x1, y1, w) { var i, n = w || 3; for (i = 0; i < n; i++) p.line(x0 + i, y0, x1 + i, y1, 'dcb'.charAt(Math.floor(i * 3 / n))); }
  function lookOf(o, stage) { var l = o.look || {}; return { stage: G.clamp(l.stage === undefined ? stage : l.stage + 1, 1, 3), heap: l.heap === undefined || l.heap === null ? 2 : G.clamp(l.heap, 0, 4), gear: l.gear || { lamp: true }, k: l }; }

  /* What came up and was of no use. n: 0 (nothing yet) to 4. ore: a letter or two that show what they dig for. */
  function heap(px, cx, foot, n, seed) {
    if (!n) return; var r = [0, 6, 9, 12, 15][n], h = [0, 5, 8, 12, 16][n];
    part(px, function (p) {
      each(p, Math.floor(cx - r - 1), foot - h, Math.ceil(cx + r + 1), foot, function (x, y) {
        var u = (x - cx) / r, top = foot - h * (1 - Math.pow(Math.abs(u), 1.5)) + (hash(x >> 1, seed, 9) - 0.5) * 2.4, v; if (Math.abs(u) > 1 || y < top) return null;
        v = 2.1 + u * 1.5 + (y - top) / h * 1.1 + (hash(x >> 1, y >> 1, seed) - 0.5) * 1.8; return hash(x >> 1, y >> 1, seed + 1) < 0.2 ? tone('12344', v) : tone('edcbba', v);
      });
      for (var i = 0; i < n * 2; i++) { var a = (hash(i, seed, 11) - 0.5) * 1.5, x = Math.round(cx + a * r), y = Math.round(foot - h * (1 - Math.pow(Math.abs(a), 1.5)) * hash(i, seed, 12)) - 2; p.stamp(x - 1, Math.min(foot - 2, y), [['.12', '234', '345'], ['12.', '234'], ['.w1.', '1233', '3445']][i % 3]); }
    });
  }
  function lantern(px, x, y, night) { part(px, function (p) { p.stamp(x, y, night ? ['..4..', '.343.', '.xXx.', '.XwX.', '.vxv.', '.454.'] : ['..4..', '.343.', '.O1o.', '.1on.', '.on2.', '.454.']); }); }
  function torch(px, x, y, night) { px.rect(x, y, 2, 7, 'c').rect(x, y, 1, 7, 'd').rect(x - 1, y, 4, 2, 'b'); if (night) px.stamp(x - 2, y - 7, ['...x..', '..xXx.', '.xXXv.', '.vXXv.', '.uvvu.', '..uu..']); else px.rect(x - 1, y - 1, 4, 1, 'K'); }
  function lamp(px, x, y, o, l) { if (l.gear.lamp) lantern(px, x - 2, y, o.night); else torch(px, x, y + 2, o.night); }
  function tufts(px, list, o) { var c = [['i', 'h', 'g'], ['i', 'h', 'g'], ['d', 'c', 'b'], ['w', '1', '2']][o.season]; list.forEach(function (q) { px.set(q[0], q[1], c[0]).set(q[0] + 1, q[1] - 1, c[0]).set(q[0] + 1, q[1], c[1]).set(q[0] + 2, q[1], c[2]).set(q[0] + 3, q[1] - 1, c[1]); }); }
  /* A cart on its rails, full or not. */
  function cart(px, x, foot, load) {
    part(px, function (p) {
      if (load) p.stamp(x + 1, foot - 11, load === 2 ? ['...K5kK.....', '.kK3KkK5kK..'] : ['...12.34....', '.23413122e..']);
      p.stamp(x, foot - 9, ['eeddddddddcc', 'dcccccccccca', '3dcbcbcbcba5', '.cbbbbbbbba.', '.4cbbbbbba5.', '..4444455...']); p.stamp(x + 1, foot - 3, ['.45...45..', '4325.4325.', '3w45.3w45.', '.45...45..']);
    });
  }
  function rails(px, x0, x1, y) { for (var x = x0; x <= x1; x++) { px.set(x, y, x % 7 === 2 ? 'w' : '2').set(x, y + 1, x % 4 < 2 ? 'b' : 'K'); } }

  /* ================================================================ the pit, seen from above. Three sizes in one place of 4 x 3 */
  G.defBuild('quarry', { sw: 68, sh: 54, snow: false, line: false, lights: [], draw: function (px, o) {
    var l = lookOf(o, 2), s = l.stage, cx = [0, 30, 32, 34][s], cy = [0, 34, 31, 28][s], rx = [0, 17, 24, 31][s], ry = [0, 9, 13, 18][s], n = s + 1, i, seed = Math.floor((o.v || 0) * 7);
    function inside(x, y, k, down) { var a = rx - k * (s > 2 ? 6.6 : 7.4), b = ry - k * (s > 2 ? 3.7 : 4), u = (x - cx - k * 0.6) / a, v = (y - cy - k * 2.6 - (down || 0)) / b, w = (hash(Math.floor((Math.atan2(v, u) + 4) * 3), k, seed) - 0.5) * 0.13; return Math.pow(Math.abs(u), 2.5) + Math.pow(Math.abs(v), 2.5) <= 1 + w; }
    /* the trampled rim */
    part(px, function (p) { each(p, 0, 0, 67, 52, function (x, y) { var u = (x - cx) / (rx + 3), v = (y - cy) / (ry + 3); if (Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), 2.4) > 1 + (hash(x >> 2, y >> 1, seed) - 0.5) * 0.12) return null; return hash(x, y, 4) < 0.1 ? 'b' : hash(x >> 1, y, 5) < 0.18 ? 'e' : y < cy ? 'd' : 'c'; }); }, 'a');
    for (i = 0; i < n; i++) (function (k) {                   // each step: the wall behind it, then its floor
      var hi = [5, 6, 6, 5][k] + (s > 2 ? 1 : 0);
      each(px, 0, 0, 67, 53, function (x, y) {
        var u, v, deep; if (!inside(x, y, k)) return null; if (!inside(x, y - 1, k)) return 'k';
        u = (x - cx) / rx; if (inside(x, y, k, hi)) { deep = k * 0.7; v = 1 + deep + u * -0.5 + (hash(x >> 1, y, 21) < 0.16 ? 1 : 0) - (hash(x, y, 22) < 0.06 ? 1 : 0); if (!inside(x, y, k, hi + 1)) return k ? '5' : 'a'; return k === 0 ? tone('eddccb', v) : tone(['', 'w112233', '1223344', '3344555'][k], v + 0.4); }
        v = 1.9 - u * 1.3 + (x % 5 === (y >> 1) % 5 ? 1.2 : 0) + (hash(x >> 1, y >> 2, 23) - 0.5) * 1.6; return k === 0 ? tone('dccbba', v) : tone(['', '233445', '34455K', '455KKk'][k], v);
      });
    })(i);
    /* the ladder from step to step, blocks that are cut, wedges in a row */
    if (s > 1) part(px, function (p) { var x = cx - Math.round(rx * 0.62), y = cy - Math.round(ry * 0.2); for (i = 0; i < 13; i++) { p.set(x + (i >> 1), y + i, 'e').set(x + 5 + (i >> 1), y + i, 'd'); if (i % 3 === 1) p.rect(x + 1 + (i >> 1), y + i, 4, 1, 'c'); } });
    [[0.1, 0.42], [0.42, 0.22], [-0.2, 0.62]].slice(0, s).forEach(function (q, j) { part(px, function (p) { var x = cx + Math.round(rx * q[0]), y = cy + Math.round(ry * q[1]); p.stamp(x, y - 3, j % 2 ? ['.ww11.', 'w11122', '222334', '233344'] : ['ww1122', '2223343', '2233445', '.33445.']); }); });
    if (s > 2) {                                               // an arm with a rope that lifts the blocks
      part(px, function (p) { strut(p, 57, 48, 57, 12, 3); strut(p, 57, 14, 34, 5, 2); strut(p, 57, 24, 46, 10, 2); p.rect(55, 46, 7, 3, 'c').rect(55, 46, 7, 1, 'e'); p.rect(35, 6, 1, 14, 'e'); p.stamp(32, 20, ['.4334.', 'w11223', '122334', '233445']); });
    }
    heap(px, s === 1 ? 57 : s === 2 ? 60 : 13, 52, l.heap, 31 + seed);
    if (s === 1) { px.line(45, 47, 50, 34, 'd').line(46, 47, 51, 34, 'b'); part(px, function (p) { p.stamp(38, 44, ['.dedede.', 'ecdcdcdb', 'dcbcbcba', '.cbcbcb.', '..bbab..']); }); }
    if (s !== 3) part(px, function (p) { p.rect(s === 2 ? 5 : 9, 34, 2, 14, 'c').rect(s === 2 ? 5 : 9, 34, 1, 14, 'e'); }); lamp(px, s === 3 ? 60 : s === 2 ? 5 : 9, s === 3 ? 28 : 28, o, l);
    tufts(px, s === 1 ? [[4, 50], [32, 51], [20, 20]] : s === 2 ? [[2, 51], [44, 51], [54, 15]] : [[32, 52], [46, 51]], o);
    if (o.season === 3) each(px, 0, 0, 67, 53, function (x, y) { var c = px.get(x, y); if (c === '.' || c === 'k') return null; if (!inside(x, y, 0) && hash(x >> 1, y >> 1, 41) < 0.72) return hash(x, y, 42) < 0.2 ? 'O' : 'w'; return /[eE1w]/.test(c) && hash(x >> 1, y, 43) < 0.5 ? 'w' : null; });
  } });

  /* ================================================================ the shaft: a frame, then a windlass under a roof, then a tower with a wheel. Foot of 3 x 2 */
  function mouth(px, x, y, w) {                                // a dark hole with planks around it
    part(px, function (p) { p.oval(x + w / 2, y + 4, w / 2 + 8, 5.6, 'c'); each(p, x - 9, y - 2, x + w + 9, y + 10, function (u, v) { var c = p.get(u, v); return c === '.' ? null : hash(u, v, 51) < 0.16 ? 'b' : hash(u >> 1, v, 52) < 0.14 ? 'd' : null; }); }, 'a');
    part(px, function (p) { p.rect(x - 2, y - 1, w + 4, 9, 'd').rect(x - 2, y - 1, w + 4, 1, 'e').rect(x - 2, y + 6, w + 4, 2, 'c').rect(x - 2, y + 7, w + 4, 1, 'b'); p.set(x + 4, y + 6, 'b').set(x + w - 4, y + 6, 'b').rect(x, y + 1, w, 5, 'k').rect(x, y + 1, w, 1, 'K'); });
  }
  function ladder(px, x, y0, y1) { part(px, function (p) { p.rect(x, y0, 1, y1 - y0, 'e').rect(x + 6, y0, 1, y1 - y0, 'd'); for (var y = y0 + 2; y < y1; y += 3) p.rect(x + 1, y, 5, 1, 'c'); }); }
  function wheel(px, cx, cy, r, turn, paint) {
    part(px, function (p) {
      each(p, cx - r, cy - r, cx + r, cy + r, function (x, y) {
        var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy), a, s, l = (dx + dy) / (d || 1); if (d > r + 0.3) return null; if (d > r - 2) return tone(paint, (d > r - 0.8 ? 1.4 : 2.6) + l); if (d < 1.6) return d < 1 ? 'x' : 'v';
        for (s = 0; s < 3; s++) { a = turn + s * Math.PI / 3; if (Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 0.75) return l < 0 ? '2' : '4'; } return null;
      });
    });
  }
  G.defBuild('mine', { sw: 72, sh: 72, frames: 4, shaftOf: function () { return 27; }, snow: false, line: false, lights: [[11, 46, 2.2]], draw: function (px, o) {
    var l = lookOf(o, 2), s = l.stage, f = o.frame & 3, seed = Math.floor((o.v || 0) * 9), snow = o.season === 3, dy = [[0, -4], [3, 0], [0, 4], [-3, 0]][f], g = l.gear;
    heap(px, s === 3 ? 60 : 56, 69, l.heap, 61 + seed); if (s === 1 && l.heap > 2) heap(px, 46, 70, 1, 65);
    mouth(px, 18, 60, 18);
    if (s === 1) {
      part(px, function (p) { post(p, 13, 36, 66); post(p, 37, 36, 66); }); part(px, function (p) { strut(p, 17, 46, 23, 39, 2); strut(p, 35, 46, 29, 39, 2); });
      part(px, function (p) { bar(p, 9, 44, 33, 4); p.rect(13, 32, 4, 1, 'b').rect(37, 32, 4, 1, 'b'); }); ladder(px, 19, 50, 64);
      px.rect(31, 37, 1, 14, 'e').set(31, 36, 'd').rect(30, 34, 3, 4, 'E').rect(30, 35, 3, 1, 'c'); part(px, function (p) { p.stamp(28, 50, ['.e...e.', '.dEdEd.', 'dcdcdcb', 'cbcbcba', '.bbbab.']); });
      if (snow) px.snow(2);
    } else if (s === 2) {
      part(px, function (p) { post(p, 12, 30, 66); post(p, 38, 30, 66); });
      /* the roof: split planks on both sides of a ridge */
      part(px, function (p) { each(p, 3, 14, 50, 36, function (x, y) { var u = Math.abs(x - 26.5), d = y - 16 - u * 0.52, k = Math.floor(x / 4); if (d < 0 || d > 8.4 + (hash(k, 3, 71) < 0.4 ? 1 : 0)) return null; return d < 1 ? (x < 27 ? 'E' : 'e') : d > 7.4 ? 'a' : x % 4 === 3 ? (x < 27 ? 'c' : 'b') : tone('Eeddcb', (x < 27 ? 0.9 : 2.7) + (hash(k, 1, 72) - 0.5) * 1.5 + d * 0.16); }); p.rect(23, 14, 8, 3, 'd').rect(23, 14, 8, 1, 'E').rect(23, 16, 8, 1, 'b'); });
      if (snow) px.snow(2); ladder(px, 19, 52, 64);
      /* the drum with its rope, and the crank going round */
      part(px, function (p) { each(p, 15, 42, 38, 47, function (x, y) { return x > 24 && x < 34 ? ((x + f) % 2 ? 'E' : 'd') : tone('edccba', y - 42 + ((x + f * 2) % 8 === 0 ? 1 : 0)); }); });
      part(px, function (p) { p.rect(42, 44, 3, 2, '3').line(44, 45, 45 + dy[0], 45 + dy[1], '2').rect(45 + dy[0], 44 + dy[1], 4, 2, 'd').rect(45 + dy[0], 45 + dy[1], 4, 1, 'b'); });
      px.rect(30, 48, 1, 5 + (f === 1 || f === 2 ? 1 : 0), 'e'); part(px, function (p) { p.stamp(27, 53 + (f === 1 || f === 2 ? 1 : 0), ['..333..', '.3...3.', '.dcccb.', '.34445.', '.cbbba.', '..bba..']); });
    } else {
      /* the tower: four legs that lean together, a long stay against the pull, the wheel on top */
      part(px, function (p) { strut(p, 31, 18, 55, 66, 4); strut(p, 41, 38, 33, 52, 2); });
      part(px, function (p) { strut(p, 9, 66, 20, 18, 4); strut(p, 41, 66, 30, 18, 4); }); part(px, function (p) { strut(p, 15, 50, 34, 34, 2); strut(p, 34, 50, 17, 34, 2); bar(p, 12, 41, 50, 3); bar(p, 16, 37, 33, 3); });
      part(px, function (p) { bar(p, 15, 40, 17, 4); p.rect(22, 14, 3, 3, 'c').rect(31, 14, 3, 3, 'b'); }); if (snow) px.snow(2);
      wheel(px, 27, 11, 9, f * Math.PI / 12, 'srqqp'); px.line(35, 14, 58, 62, 'k').rect(27, 21, 1, 42, '2').rect(28, 21, 1, 42, 'k');
      if (g.cart || !o.look) { rails(px, 30, 70, 69); cart(px, 41 + (f > 1 ? 1 : 0), 69, l.heap % 2 ? 1 : 2); } ladder(px, 17, 54, 64);
    }
    if (g.pump) part(px, function (p) { p.stamp(1, 57, ['uu......', 'tuuuu...', '.tttuu..', '...tuu..', '...tuuu.', '...ttuu.', '...ttuu.', '...ttuu.', '...ttuu.']); p.rect(0, 59, 1, 9, f & 1 ? 'o' : 'O').rect(1, 60, 1, 9, 'n'); });
    lamp(px, s === 3 ? 13 : 11, s === 3 ? 43 : 41, o, l);
    tufts(px, [[3, 70], [48, 71], [32, 71]], o);
  } });

  /* ================================================================ the house of the pump: a beam that nods over the wall, a fire under a boiler, and water running off. Foot of 2 x 2 */
  G.defBuild('mine_pump', { sw: 56, sh: 58, frames: 4, snow: false, line: false, smoke: [43, 2], lights: [[31, 45, 2.4]], draw: function (px, o) {
    var f = o.frame & 3, tip = [-3, 0, 3, 0][f], snow = o.season === 3, x;
    part(px, function (p) { each(p, 39, 3, 46, 30, function (x, y) { var row = Math.floor(y / 3), u = x - 39 + (row % 2 ? 2 : 0); return y < 5 ? tone('eedc', (x - 39) / 2) : y % 3 === 2 ? 'b' : u % 4 === 3 ? 'b' : tone('surttb', (x - 39) * 0.75 + (hash(u >> 2, row, 81) - 0.5)); }); });
    /* walls of cut stone, an arched door with the fire behind it */
    part(px, function (p) { each(p, 18, 28, 50, 55, function (x, y) { var row = Math.floor((y - 28) / 4), u = x + (row % 2) * 4; return (y - 28) % 4 === 3 ? '5' : u % 8 === 7 ? '5' : tone('w12334', 1.6 + (hash(u >> 3, row, 82) - 0.5) * 2 + (x - 18) / 17 + ((y - 28) % 4 === 0 ? -0.7 : 0)); }); });
    part(px, function (p) { each(p, 14, 18, 53, 29, function (x, y) { var low = 18 + Math.abs(x - 34) * 0.52; if (y < low || (y > 27 && (x < 16 || x > 51))) return null; return y < low + 1 ? '2' : (y + (x >> 2)) % 4 === 0 ? '5' : tone('23445', (x - 14) / 11 + (hash(x >> 2, y >> 1, 83) - 0.5)); }); });
    if (snow) px.snow(2);
    part(px, function (p) { p.stamp(26, 39, ['...33344...', '..3kkkkk5..', '.3kkkkkkk5.', '.3kkkkkkk5.', '3kkkkkkkkk5', '3kkkkkkkkk5', '3kkkkkkkkk5', '3kkkkkkkkk5', '3kkkkkkkkk5', '3kkkkkkkkk5']); p.rect(25, 49, 13, 7, 'k').rect(25, 49, 1, 7, '3').rect(37, 49, 1, 7, '5'); });
    px.stamp(28, 47, [['..r..r.', '.ruu.ur', 'ruvvuvu', 'uvxXxvu', 'vxXwXxv', 'xXwwwXx', 'kKkKkKk'], ['...r...', 'r.ruu.r', 'uruvvru', 'uvvxxvu', 'vxXXXxv', 'xXwwwXx', 'KkKkKkK']][f & 1]);
    part(px, function (p) { p.stamp(43, 38, ['.443.', '4x' + (o.night ? 'X' : 'O') + 'x3', '4v' + (o.night ? 'x' : 'o') + 'v3', '44433', '4v' + (o.night ? 'x' : 'n') + 'v3', '.333.']); });
    /* the beam, its chain, and the column that goes down to the water */
    part(px, function (p) { for (x = 3; x < 36; x++) { var y = Math.round(20 + tip * (x - 20) / -17); p.rect(x, y - 2, 1, 4, 'd').set(x, y - 2, x % 9 === 4 ? '2' : 'e').set(x, y + 1, 'b'); if (x % 9 === 4) p.rect(x, y - 1, 1, 3, '4'); } p.stamp(18, 15, ['.xv.', 'xXvu', 'vvut', '.ut.']); });
    part(px, function (p) { var y = Math.round(20 + tip); p.rect(1, y - 3, 3, 9, 'c').rect(1, y - 3, 1, 9, 'e'); for (var j = y + 6; j < 44; j++) p.set(2, j, j % 2 ? '2' : '4'); });
    part(px, function (p) { each(p, 0, 42, 7, 55, function (x, y) { return y === 42 || y === 48 ? tone('Xxvvut', x) : tone('ssuuttbb', x); }); p.stamp(7, 45, ['uuuu.', 'tttuu', '...tu']); });
    px.stamp(10, 48, [['Oo', 'on', 'Oo', 'on'], ['oO', 'no', 'oO', 'no']][f & 1]); part(px, function (p) { p.stamp(8, 51, ['e.......d', 'dOoOoOoOc', 'cnononomb', '.cbbbbbb.']); }); px.stamp(9, 52, f & 1 ? ['oOooOoO'] : ['OoOoOoo']);
    tufts(px, [[20, 57], [50, 57]], o);
  } });

  /* ================================================================ the oil well: a derrick of poles, later the iron horse that nods all day. Foot of 2 x 2 */
  function barrel(px, x, y) { part(px, function (p) { p.stamp(x, y, ['.4333.', '4kKzk5', 'dcccbb', '233345', 'dcccbb', 'dccbba', '233345', '.cbba.']); }); }
  G.defBuild('oil_well', { sw: 52, sh: 66, frames: 6, shaftOf: function (l) { return l && l.stage > 0 ? 7 : 21; }, snow: false, line: false, lights: [[41, 45, 2.2]], draw: function (px, o) {
    var l = lookOf(o, 1), s = l.stage, f = o.frame % 6, snow = o.season === 3, a = Math.sin(f / 6 * Math.PI * 2), nod, x, y;
    part(px, function (p) { p.oval(23, 61, 21, 3.6, 'b'); each(p, 0, 56, 50, 65, function (x, y) { return p.get(x, y) === '.' ? null : hash(x, y, 91) < 0.2 ? 'K' : hash(x >> 1, y, 92) < 0.2 ? 'a' : null; }); }, 'a');
    if (s === 1) {
      part(px, function (p) { strut(p, 5, 61, 16, 6, 3); strut(p, 34, 61, 23, 6, 3); });
      part(px, function (p) { for (var i = 0; i < 4; i++) { var y0 = 58 - i * 13, y1 = y0 - 13, w0 = 14 - i * 2.7, w1 = 14 - (i + 1) * 2.7; p.line(20 - w0, y0, 21 + w1, y1, 'c').line(21 + w0, y0, 20 - w1, y1, 'd'); bar(p, Math.round(20 - w1), Math.round(22 + w1), y1, 2); } });
      part(px, function (p) { p.rect(14, 4, 14, 3, 'd').rect(14, 4, 14, 1, 'E').rect(14, 6, 14, 1, 'b'); p.stamp(18, 0, ['.434.', '43w34', '.454.']); }); if (snow) px.snow(2);
      y = Math.round(3 + 3 * a); px.rect(20, 7, 1, 40 + y, 'e').rect(21, 7, 1, 40 + y, 'k'); part(px, function (p) { p.rect(19, 46 + y, 3, 8 - y, '3').rect(19, 46 + y, 1, 8 - y, '1').rect(16, 54, 9, 5, '4').rect(16, 54, 9, 1, '2').rect(16, 54, 1, 5, '3'); });
      barrel(px, 38, 53); barrel(px, 32, 56); if (l.heap > 1) barrel(px, 44, 57);
    } else {
      nod = Math.round(a * 4);
      part(px, function (p) { strut(p, 13 + 14, 59, 27 + 3, 30, 3); strut(p, 38, 59, 32, 30, 3); p.rect(28, 46, 10, 2, '3'); }, 'k'); part(px, function (p) { p.rect(6, 58, 42, 4, '3').rect(6, 58, 42, 1, '1').rect(6, 61, 42, 1, '5'); });
      if (snow) px.snow(2);
      /* crank and weight at the back, the beam over the saddle, the horse's head in front */
      wheel(px, 43, 50, 5, f / 6 * Math.PI * 2, '23455'); part(px, function (p) { var c = f / 6 * Math.PI * 2, wx = 43 + Math.cos(c) * 3, wy = 50 + Math.sin(c) * 3; p.line(wx, wy, 45, 27 - nod * 0.8, '2').line(wx + 1, wy, 46, 27 - nod * 0.8, '4'); });
      part(px, function (p) { for (x = 13; x < 48; x++) { y = Math.round(28 + nod * (31 - x) / 16); p.rect(x, y - 2, 1, 4, 'q').set(x, y - 2, 's').set(x, y - 1, 'r').set(x, y + 1, 'p'); } p.stamp(29, 25, ['.343.', '3w345', '34455', '.555.']); });
      part(px, function (p) { y = Math.round(28 + nod * 1.1); p.stamp(5, y - 8, ['.....sr..', '...ssrrq.', '..srrrrqp', '.srrrrqqp', '.srrrqqqp', 'srrrqqqpp', 'srrrqqqp.', '.srrqqqp.', '.srrrqqp.', '..srrqqp.', '...srqp..', '....qp...']); });
      px.rect(6, Math.round(29 + nod * 1.1), 1, Math.round(24 - nod * 1.1), '1').rect(7, Math.round(31 + nod * 1.1), 1, Math.round(22 - nod * 1.1), '5'); part(px, function (p) { p.rect(4, 52, 6, 7, '3').rect(4, 52, 1, 7, '1').rect(9, 52, 1, 7, '5').rect(3, 54, 8, 2, 'v').rect(3, 55, 8, 1, 'u').rect(10, 57, 5, 2, '4'); });
      barrel(px, 17, 54);
    }
    part(px, function (p) { p.rect(s === 1 ? 43 : 48, 40, 2, 21, 'c').rect(s === 1 ? 43 : 48, 40, 1, 21, 'e'); }); if (s === 1) lamp(px, 43, 40, o, l); else lantern(px, 46, 41, o.night);
    tufts(px, [[1, 64], [36, 65]], o);
  } });

  /* The place in front of the way in, where people take what has come up: trampled earth, chips, a basket that is never quite empty. */
  G.defNode('digging', { sw: 18, sh: 11, flat: true, snow: false, line: false, draw: function (px, o) {
    each(px, 0, 2, 17, 10, function (x, y) { var u = (x - 8.5) / 9, v = (y - 6.5) / 4; if (u * u + v * v > 0.86 + (hash(x >> 1, y, 95) - 0.5) * 0.5) return null; return hash(x, y, 96) < 0.2 ? 'b' : hash(x >> 1, y, 97) < 0.3 ? 'd' : 'c'; });
    part(px, function (p) { p.stamp(3, 7, ['.w1.', '1233']).stamp(12, 5, ['12', '34']); if (o.full > 0.05) p.stamp(6, 2, ['.1w32.', 'e22d3d', 'dedecb', 'cbcbcb', '.bbba.']); });
    if (o.season === 3) px.speckle('c', 'w', 0.5, 98).speckle('d', 'O', 0.4, 99);
  } });

  /* Where the light is, for the picture of each stage. */
  G._.mineLights = function (k, look) {
    var s = look && look.stage !== undefined ? look.stage + 1 : k === 'oil_well' ? 1 : 2;
    return k === 'mine' ? [[s === 3 ? 13 : 11, s === 3 ? 46 : 44, 2.2]] : k === 'quarry' ? [[s === 3 ? 60 : s === 2 ? 6 : 10, s === 3 ? 31 : 33, 2.2]] : k === 'oil_well' ? [[s === 1 ? 43 : 48, 45, 2.2]] : null;
  };
  var KINDS = { quarry: 1, mine: 1, oil_well: 1 };
  /* How a place looks: what js/41-digging.js has written down in b.look, or else worked out from what has been dug there. */
  G._.mineLook = function (b, m) {
    var g, n = 0, i, c, wide; if (!b || !KINDS[b.k]) return null; if (b.look) return b.look;
    m = m || (G.mineAt && G.mineAt(b.id)); if (!m) return null; g = m.gear || {};
    for (i = 0; i < m.dug.length; i++) for (c = m.dug.charCodeAt(i); c; c &= c - 1) n++;
    wide = 0; if (m.k === 'quarry' && G.isDug) for (i = 0; i < m.w; i++) if (G.isDug(m, i, 0)) wide++;
    n = m.heap !== undefined ? m.heap : m.taken && m.taken.earth !== undefined ? m.taken.earth : G.isDug ? count(m) : n;
    return { stage: m.k === 'quarry' ? (m.depth > 4 || wide > 15 ? 2 : m.depth > 2 || wide > 8 ? 1 : 0) : m.k === 'well' || b.k === 'oil_well' ? (g.pump || g.drill ? 1 : 0) : g.cart || g.pump || g.drill || m.depth > 20 ? 2 : g.windlass ? 1 : 0, heap: n < 4 ? 0 : n < 16 ? 1 : n < 45 ? 2 : n < 100 ? 3 : 4, gear: { lamp: !!g.lamp, cart: !!g.cart, pump: !!g.pump } };
  };
  function count(m) { for (var y = 0, n = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) if (G.isDug(m, x, y)) n++; return n; }
  /* What stands at the edge of a pit when one looks at it from the side: a heap, a few blocks, later an arm to lift them. For js/76-mine-view.js. */
  G._.mineTop = function (k, look, season) {
    var px = new G.Px(74, 50), l = lookOf({ look: look }, 2), foot = 48;
    heap(px, 18, foot, Math.max(1, l.heap), 97); part(px, function (p) { p.stamp(36, foot - 7, ['.ww1111..', 'w11112223', '222223334', '122222334', '122223344', '222233445', '.33334455']); if (l.stage > 1) p.stamp(39, foot - 13, ['ww111..', '1112223', '2222334', '2223344', '.334455']); });
    if (l.stage > 1) part(px, function (p) { strut(p, 53, foot, 53, 12, 3); strut(p, 53, 14, 68, 5, 2); strut(p, 54, 24, 62, 10, 2); strut(p, 47, foot, 53, 34, 2); p.rect(50, foot - 2, 10, 3, 'c').rect(50, foot - 2, 10, 1, 'e'); p.rect(68, 7, 1, 20, 'e'); p.stamp(65, 27, ['.4334.', 'w11223', '122334', '233445', '.3445.']); });
    if (season === 3) px.snow(2); return px;
  };
})();
