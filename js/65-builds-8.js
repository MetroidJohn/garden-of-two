/* Garden of Two — buildings, part 8: the figures people make of what they believe in, first a whittled stick, in the end white stone with gold.
   All of them were thought up here, out of the stories in js/47-faith.js, and belong to no faith outside this world. */
(function () {
  'use strict';
  var hash = G.hash, W = 32, H = 56;

  /* ================================================================ modelling
     A figure is modelled first and gets its material afterwards. On a sheet the digits are steps of light, 0 in the full light to 6 in the deepest
     fold; letters are colours of the palette, as everywhere. Every form is given in the measure of the finest stage (its feet on row 45, its middle
     at 15.5) and shrinks and grows broader for the earlier ones. */
  var STUFF = {                                      // from light to dark, then the line between two parts: on the side of the light, and away from it
    wood: ['Eeddcba', 'ba'], clay: ['edddtba', 'ba'], bone: ['wwEEedc', 'dc'], straw: ['XxEeedc', 'dc'],
    stone: ['w122345', '45'], ochre: ['Eeeddcb', 'cb'], moss: ['jiihhgf', '5f'], red: ['ssrrqqp', 'qp'],
    bronze: ['xvddcba', 'ba'], rubbed: ['XXxxvuc', 'cb'], patina: ['OHHFFDf', 'Df'],
    white: ['ww12344', '34'], gold: ['XXxvvut', 'ut'],
    hide: ['edccbba', 'ba'], blue: ['Oonnmml', 'ml'], drift: ['E1ed3cb', 'cb'], leaf0: ['Xjjiihg', 'hg'], leaf1: ['jiihhgf', 'gf'], leaf2: ['Xxvuutb', 'tb'], leaf3: ['ihhggff', 'ff']
  };
  var GRAIN = {                                      // what the surface does with the light
    wood: function (c, x, y) { return c + (hash(x * 5, y >> 2, 3) < 0.2 ? 1 : 0); },
    stone: function (c, x, y) { var r = hash(x >> 1, y >> 1, 5); return c + (r < 0.13 ? 1 : r > 0.92 ? -1 : 0); },
    moss: function (c, x, y) { return hash(x >> 1, y, 6) < 0.25 ? '12345'.charAt(G.clamp(c, 0, 4)) : c; },
    bronze: function (c, x, y) { var r = hash(x, y >> 1, 9); return c > 3 && r < 0.62 ? (c === 4 ? 'F' : c === 5 ? 'D' : 'f') : c === 3 && r < 0.1 ? 'F' : c; }
  };
  var FOOT = [45, 46, 44, 45], WIDE = [1, 0.62, 0.8, 1], TALL = [1, 0.46, 0.7, 1];      // for every stage: the row its feet stand on, and its size against the finest
  function sheet(stage) { var p = new G.Px(W, H); p.foot = FOOT[stage]; p.wide = WIDE[stage]; p.tall = TALL[stage]; p.k = (p.wide + p.tall) / 2; return p; }
  function X(p, x) { return 15.5 + (x - 15.5) * p.wide; }
  function Y(p, y) { return p.foot - (45 - y) * p.tall; }
  function area(p, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) p.set(x, y, c); } }
  function round(p, cx, cy, r, paint) { area(p, Math.floor(cx - r - 1), Math.floor(cy - r - 1), Math.ceil(r) * 2 + 3, Math.ceil(r) * 2 + 3, paint); }
  function step(v) { return '0123456'.charAt(G.clamp(Math.round(v), 0, 6)); }
  /* How much light a surface gets that is turned this way; the light comes from the top left. */
  function lit(nx, ny) { return (0.9 + 0.5 * nx + 0.62 * ny - 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) * 3.3; }
  /* more: steps darker, or a function (x, y, u, v) that gives those steps, or a colour, or null to leave the pixel out. */
  function put(p, x, y, v, more, a, b) { var m = typeof more === 'function' ? more(x, y, a, b) : more || 0; if (m !== null) p.set(x, y, typeof m === 'string' ? m : step(v + m)); }

  /* A head, a lap, a loaf. more gets how far right and how far down on it, from -1 to 1. */
  function ball(p, cx, cy, rx, ry, more) {
    cx = X(p, cx); cy = Y(p, cy); rx *= p.wide; ry *= p.tall;
    for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) {
      var a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) put(p, x, y, lit(a * 0.92, b * 0.92), more, a, b);
    }
  }
  /* A turned or draped form: [[row, left, right], ...] from the top down. more gets how far round (-1..1) and the row in the measure of the finest stage. */
  function tube(p, prof, more) {
    prof = prof.map(function (q) { return [Math.round(Y(p, q[0])), X(p, q[1]), X(p, q[2])]; });
    for (var i = 0; i + 1 < prof.length; i++) {
      var a = prof[i], b = prof[i + 1], n = Math.max(1, b[0] - a[0]), flare = ((b[2] - b[1]) - (a[2] - a[1])) / 2 / n;
      for (var y = a[0]; y < b[0] + (i + 2 === prof.length ? 1 : 0); y++) {
        var t = (y - a[0]) / n, l = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
        for (var x = Math.round(l); x <= Math.round(r); x++) { var u = r > l ? G.clamp((x - l) / (r - l) * 2 - 1, -1, 1) : 0; put(p, x, y, lit(u * 0.92, G.clamp(-flare * 0.45, -0.5, 0.5)), more, u, 45 - (p.foot - y) / p.tall); }
      }
    }
  }
  /* An arm, a finger, a branch: round all along its way, r0 thick at the start and r1 at the end. */
  function limb(p, pts, r0, r1, more) {
    pts = pts.map(function (q) { return [X(p, q[0]), Y(p, q[1])]; }); r0 = Math.max(r0 * p.k, 0.72); r1 = Math.max(r1 * p.k, 0.6);
    var len = [0], i, x, y, best, kx, ky, dx, dy, t, d, r, at, all, xs = pts.map(function (q) { return q[0]; }), ys = pts.map(function (q) { return q[1]; }), m = Math.max(r0, r1) + 1;
    for (i = 1; i < pts.length; i++) len[i] = len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    all = len[len.length - 1] || 1;
    for (y = Math.floor(Math.min.apply(0, ys) - m); y <= Math.max.apply(0, ys) + m; y++) for (x = Math.floor(Math.min.apply(0, xs) - m); x <= Math.max.apply(0, xs) + m; x++) {
      for (best = null, i = 1; i < pts.length; i++) {
        dx = pts[i][0] - pts[i - 1][0]; dy = pts[i][1] - pts[i - 1][1]; t = G.clamp(((x - pts[i - 1][0]) * dx + (y - pts[i - 1][1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        kx = x - pts[i - 1][0] - dx * t; ky = y - pts[i - 1][1] - dy * t; d = Math.hypot(kx, ky); at = (len[i - 1] + (len[i] - len[i - 1]) * t) / all; r = r0 + (r1 - r0) * at;
        if (d <= r && (!best || d / r < best[0])) best = [d / r, kx / r, ky / r, at];
      }
      if (best) put(p, x, y, lit(best[1] * 0.85, best[2] * 0.85), more, best[3], best[0]);
    }
  }
  /* A star of five folded points, so that it looks cut and not painted. */
  function star(p, cx, cy, R, turn, more) {
    var w = Math.PI * 2 / 5, r, nx, ny; cx = X(p, cx); cy = Y(p, cy); R *= p.k; r = R * 0.46; nx = r * Math.sin(w / 2); ny = r * Math.cos(w / 2);
    round(p, cx, cy, R, function (x, y) {
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), t = Math.atan2(dx, -dy) - turn, k = t / w - Math.round(t / w), a = Math.abs(k) * w, way;
      if (nx * (d * Math.cos(a) - R) - (ny - R) * d * Math.sin(a) > 0.35 * R) return null;
      way = Math.round(t / w) * w + turn + (k < 0 ? -1 : 1) * 1.25; put(p, x, y, lit(Math.sin(way) * 0.72, -Math.cos(way) * 0.72), more, k, d / R); return null;
    });
  }
  /* A moon that is thin: what is left of one disc when another is taken out of it. */
  function crescent(p, cx, cy, R, ox, oy, r, more) {
    cx = X(p, cx); cy = Y(p, cy); R *= p.k; ox *= p.k; oy *= p.k; r *= p.k;
    round(p, cx, cy, R, function (x, y) {
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 0.01, e = Math.hypot(dx - ox, dy - oy); if (d > R || e < r) return null;
      var u = G.clamp((e - r) / (R - r + Math.hypot(ox, oy)) * 2.2 - 1, -1, 1); put(p, x, y, lit(dx / d * u * 0.8, dy / d * u * 0.8), more, dx / R, dy / R); return null;
    });
  }
  /* One ray of a sun, a cut wedge that stands on the rim of an oval. */
  function ray(p, cx, cy, rx, ry, turn, len, wide, more) {
    var dx = Math.sin(turn), dy = -Math.cos(turn), bx, by; cx = X(p, cx); cy = Y(p, cy); bx = cx + rx * p.wide * dx; by = cy + ry * p.tall * dy; len *= p.k; wide = Math.max(1, wide * p.k);
    round(p, bx, by, len + 2, function (x, y) {
      var s = (x - bx) * dx + (y - by) * dy, t = (x - bx) * -dy + (y - by) * dx, k = t < 0 ? -1 : 1; if (s < -2 || s > len || Math.abs(t) > wide * (1 - Math.max(0, s) / (len + 0.6)) + 0.1) return null;
      put(p, x, y, lit(-dy * k * 0.7, dx * k * 0.7), more, s, t); return null;
    });
  }
  /* A leaf or a feather: pointed at both ends, folded along the middle. */
  function leaf(p, x0, y0, turn, len, wide, more) {
    var dx = Math.sin(turn), dy = -Math.cos(turn); x0 = X(p, x0); y0 = Y(p, y0); len *= p.k; wide = Math.max(1, wide * p.k);
    round(p, x0, y0, len, function (x, y) {
      var s = (x - x0) * dx + (y - y0) * dy, t = (x - x0) * -dy + (y - y0) * dx, k = s / len, w = t < -0.3 ? -1 : 1; if (k < -0.05 || k > 1.02 || Math.abs(t) > wide * Math.sin(Math.PI * Math.pow(G.clamp(k, 0.04, 0.97), 0.8)) + 0.12) return null;
      put(p, x, y, lit(-dy * w * 0.62, dx * w * 0.62), more, k, t); return null;
    });
  }
  /* An open bowl, seen from the front, its rim on row y0. */
  function bowl(p, cx, y0, rx, ry) {
    cx = X(p, cx); y0 = Math.round(Y(p, y0)); rx *= p.wide; ry *= p.tall;
    area(p, Math.floor(cx - rx), y0, Math.ceil(rx * 2) + 1, Math.ceil(ry) + 1, function (x, y) { var a = (x - cx) / rx, b = (y - y0) / ry; return a * a + b * b > 1 ? null : y === y0 ? '0' : step(lit(a * 0.9, b * 0.7) + (y === y0 + 1 ? 1.5 : 0)); });
  }
  /* Rows that were drawn by hand, their middle at a point of the figure. */
  function mark(p, cx, cy, rows, lean) {
    var x = Math.round(X(p, cx) - (rows[0].length - 1) / 2), y = Math.round(Y(p, cy) - (rows.length - 1) / 2);
    rows.forEach(function (r, j) { p.stamp(x + (lean ? Math.round(lean * (rows.length - 1 - j)) : 0), y + j, [r]); });
  }
  /* A figure in the making: every part goes on with its own material and a thin line where it lies over another. d is how fine its details are, 1 to 3. */
  function model(stage) {
    var q = new G.Px(W, H);
    function add(stuff, paint, line, smooth) {
      var p = sheet(stage), s = STUFF[stuff], g = smooth ? null : GRAIN[stuff], x, y, c, i, edge = [], l = line === undefined ? s[1] : line;
      paint(p);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        i = y * W + x; c = p.d[i];
        if (c === '.') { if (l && q.d[i] !== '.' && (p.get(x + 1, y) !== '.' || p.get(x, y + 1) !== '.' || p.get(x - 1, y) !== '.' || p.get(x, y - 1) !== '.')) edge.push([i, p.get(x + 1, y) !== '.' || p.get(x, y + 1) !== '.' ? l[0] : l[1] || l[0]]); }
        else if (c >= '0' && c <= '6') { c = +c; if (g) c = g(c, x, y); p.d[i] = typeof c === 'string' ? c : s[0].charAt(G.clamp(c, 0, 6)); }
      }
      edge.forEach(function (e) { q.d[e[0]] = e[1]; });
      q.blit(p, 0, 0);
    }
    /* Real fire in a bowl. It is laid on last, when the snow has fallen and before the dark line. */
    function burn(x, y, rows) { var p = sheet(stage); m.fire = { x: Math.round(X(p, x) - (rows[0].length - 1) / 2), y: Math.round(Y(p, y)) - rows.length + 1, rows: rows }; }
    var m = { q: q, add: add, burn: burn, fire: null, d: stage || 1 };
    return m;
  }

  /* ---- surfaces ---- */
  function bark(x, y) { var n = (x + Math.round(Math.sin(y * 0.5) * 0.8) + 40) % 4; return n === 0 && hash(x, y >> 2, 17) < 0.8 ? 2.3 : n === 1 ? -0.5 : 0; }
  function folds(n, from) { return function (x, y, u, v) { var k = Math.cos((u * 0.5 + 0.5) * n * Math.PI * 2); return v < from ? 0 : k > 0.72 ? 2 : k < -0.6 ? -0.5 : 0; }; }
  /* Combed hair on a round head, parted at `at` (-1..1), hanging lower the farther from the parting. */
  function hair(at, high, slope) { return function (x, y, a, b) { var d = a - at; return b > high + Math.abs(d) * slope ? null : strands(d, b); }; }
  function strands(a, b) { return Math.sin(a * 8 + b * 1.5) > 0.3 ? 2.4 : 1.1; }

  /* Faces, for the finest stage, for bronze and for rough stone. */
  var CALM = [null, ['6.6'], ['66.66', '.....', '..4..', '.....', '..66.'], ['66..66', '...4..', '...4..', '......', '..66..']];
  var OPEN = [null, ['6.6'], ['6..6', '6..6', '....', '.66.'], ['6...6', '6...6', '.....', '6...6', '.666.']];
  var EAR = [null, ['.0.', '013', '.2.', '013', '.4.'], ['.0..', '0113', '.24.', '0113', '.24.', '0113', '.24.', '.55.'], ['.0..', '.01.', '0113', '.24.', '0113', '.24.', '0113', '.24.', '0113', '.24.', '.55.']];
  var FIRE = {
    1: [['...r...', '..rr.r.', '.rruur.', 'ruuvvur', 'ruvxxvu', '.uxXxv.'], ['...r...', '.r.rr..', '.ruurr.', 'ruvvuur', 'uvxxvur', '.vxXxu.']],
    2: [['....r.....', '...rr.....', '...rrr.r..', '.r.rur.r..', '.rruuurrr.', '.ruuvvuur.', 'ruuvxxvuur', 'ruvxXXxvur', '.uvxXXxvu.'], ['.....r....', '....rr....', '..r.rrr...', '..r.rur.r.', '.rrruuurr.', '.ruuvvuur.', 'ruuvxxvuur', 'ruvxXXxvur', '.uvxXXxvu.']],
    3: [['......r......', '.....rr......', '.....rrr..r..', '..r..rrr.....', '..rr.rur..r..', '..rrruurr.rr.', '.rrruuvur.rr.', '.ruuuvvuurur.', '.ruvvvxvvuur.', 'ruuvxxxxvvuur', 'ruvvxXXxxvvur', 'ruvxXXXXXxvur', '.uvxXwwXXxvu.'],
      ['.......r.....', '......rr.....', '..r..rrr.....', '.....rrrr..r.', '..r..rurr....', '.rr.rruurr.r.', '.rr.ruvuurrr.', '.ruruuvvuuur.', '.ruuvvxvvvur.', 'ruuvvxxxxvuur', 'ruvvxxXXxvvur', 'ruvxXXXXXxvur', '.uvxXXwwXxvu.']]
  };

  /* ================================================================ the ten figures. A is their material, B what matters most in it, L leaves, hair and feathers */
  var FIG = {};
  FIG.tree = function (m, A, B, L) {
    var d = m.d;
    function ring(n, rx, ry, len, cy, wide) { for (var i = 0; i < n; i++) (function (t) { m.add(L, function (p) { leaf(p, 15.5 + Math.sin(t) * rx, cy - Math.cos(t) * ry, t, len, wide || 2.2); }); })(-2.15 + 4.3 * i / (n - 1)); }
    m.add(L, function (p) { ball(p, 15.5, 14, 9, 6, 2); });
    if (d === 1) { ring(7, 7, 4.5, 8, 14.5, 3.6); ring(4, 2.5, 2, 8, 16, 3.4); }
    else { ring(d === 3 ? 11 : 9, 8.6, 6, 5.8, 14.5); ring(d === 3 ? 8 : 6, 5.2, 3.4, 6, 15); ring(d === 3 ? 4 : 3, 2, 1, 6, 16); }
    [[-1, 10.5, 7.5], [1, 20.5, 23.5]].forEach(function (k) { m.add(A, function (p) {      // arms that are branches
      limb(p, [[k[1], 31], [k[2] - k[0], 29], [k[2] + k[0] * 2.2, 22]], 1.9, 1.2, d === 1 ? 0 : function (x, y) { return (x + y * 2) % 5 === 0 ? 1.5 : 0; });
      if (d > 1) { limb(p, [[k[2] + k[0] * 2, 23], [k[2] + k[0] * 4, 18]], 1, 0.6); limb(p, [[k[2] + k[0] * 2, 23], [k[2] + k[0], 17]], 1, 0.6); }
    }); });
    m.add(A, function (p) { tube(p, [[26, 12, 19], [29, 9, 22], [34, 9.5, 21.5], [39, 10, 21], [43, 8.5, 22.5], [46, 7, 24]], bark); }, undefined, d === 1);
    [[[11.5, 40.5], [9.5, 43.5], [6, 45], [2, 47]], [[19.5, 40.5], [21.5, 43.5], [25, 45], [29, 47]], [[13, 44], [11, 48.6]], [[18, 44], [20, 48.6]]].slice(0, d === 1 ? 2 : 4).forEach(function (r) { m.add(A, function (p) { limb(p, r, 1.9, 0.9); }); });
    if (d > 1) [[9.5, 28, 3.5], [21.5, 28, -3.5], [12.5, 29, 3.3], [18.5, 29, -3.3], [15.5, 29, 3.14]].forEach(function (l) { m.add(L, function (p) { leaf(p, l[0], l[1], l[2], 6, 2.3); }); });      // a cape of leaves
    m.add(A, function (p) { ball(p, 15.5, 21, 4.5, 5.3); mark(p, 15.5, d === 1 ? 20 : 22.5, CALM[d]); }, undefined, true);
  };
  FIG.star = function (m, A, B, L) {
    var d = m.d;
    m.add(A, function (p) { tube(p, [[20, 14, 19], [24, 12, 21], [34, 12, 22], [45, 10, 25]], folds(3, 22)); });
    m.add(A, function (p) { tube(p, [[19, 14, 18], [22, 12, 20], [27, 13, 18], [32, 12, 18], [38, 11, 19], [45, 9, 21]], folds(3, 28)); });
    if (d > 1) m.add(B, function (p) { tube(p, [[30, 12, 18], [31, 12, 18]]); });
    m.add(A, function (p) { limb(p, [[13, 23], [8, 19], [6, 10]], 1.7, 1.2); mark(p, 5.2, 7, [null, ['01', '12'], ['..1', '0.1', '012', '.12'], ['...01', '..012', '0.012', '01112', '.1123']][d]); });      // it points with the whole hand
    m.add(A, function (p) { limb(p, [[19, 23], [22, 28], [17, 31]], 1.6, 1.2); });
    m.add(B, function (p) { star(p, 17, 12, 7.6, -0.2); });
  };
  FIG.moon = function (m, A, B, L) {                 // she sits on a stool and leans her cheek against a moon as tall as herself
    var d = m.d, h = L === 'patina' ? L : A, comb = hair(-0.3, -0.3, 0.65);
    m.add(A, function (p) { limb(p, [[23, 40], [25, 45.4]], 1.4, 1.1, 1); limb(p, [[14, 41], [13, 45.4]], 1.4, 1.1); });
    m.add(A, function (p) { tube(p, [[39, 11, 28], [41, 11, 28]], 0.8); });
    m.add(h, function (p) { limb(p, [[21, 12], [26, 17], [26.6, 25], [25, 32]], 3, 1.6, function (x, y, t, e) { return d === 1 ? 2.2 : strands(e * 1.2, t * 3); }); }, undefined, d === 1);
    m.add(A, function (p) { ball(p, 19, 27.5, 7.6, 8.4); });
    m.add(A, function (p) { ball(p, 18, 36, 10, 6); tube(p, [[36, 6.5, 18], [40, 6, 17], [43, 5.5, 16]], folds(3, 37)); });
    m.add(A, function (p) { ball(p, 6.6, 44.4, 2.6, 1.5); ball(p, 11.6, 44.4, 2.6, 1.5); });
    m.add(B, function (p) { crescent(p, 11, 22.5, 10.6, 5, -2, 8.6); });
    m.add(A, function (p) { ball(p, 16.6, 14.6, 5, 5.4); mark(p, 15.6, 16, CALM[d]); }, undefined, true);
    m.add(h, function (p) { ball(p, 17.4, 13.6, 5.8, 5.8, function (x, y, a, b) { return d === 1 ? (b > -0.3 && a < 0.35 ? null : 2.2) : comb(x, y, a, b); }); }, undefined, d === 1);
    m.add(A, function (p) { limb(p, [[21, 23.6], [16, 29], [6.4, 29.4]], 2.1, 1.5); });
  };
  FIG.sun = function (m, A, B, L) {
    var d = m.d, n = d === 1 ? 3 : 4, k = d === 1 ? 0.84 : 1, i;
    m.add(A, function (p) { tube(p, [[27, 12, 19], [45, 11, 20]]); });
    m.add(B, function (p) { tube(p, [[31, 11, 20], [32, 11, 20]]); if (d > 1) tube(p, [[41, 10, 21], [42, 10, 21]]); });
    for (i = -n; i <= n; i++) (function (i) { m.add(B, function (p) { ray(p, 15.5, 16.5, 9.2 * k, 8.6 * k, i * (d === 1 ? 0.62 : 0.49), d === 1 ? 7 : i % 2 ? 3.8 : 5.4, d === 1 ? 3.4 : 2.7); }); })(i);
    m.add(B, function (p) { ball(p, 15.5, 16.5, 9.7 * k, 9 * k); });
    m.add(A, function (p) { ball(p, 15.5, 16.5, 8.8 * k, 8.1); mark(p, 15.5, 17.4, [null, ['66.66', '.....', '6...6', '.666.'], ['6..6.6..6', '.66...66.', '....4....', '.6.....6.', '..66666..'], ['6...6..6...6', '.666.44.666.', '......4.....', '.....44.....', '............', '.6........6.', '..66666666..']][d]); }, undefined, true);
    m.add(A, function (p) { tube(p, [[24, 6, 25], [26, 8, 23], [28, 12, 19]]); });
  };
  FIG.river = function (m, A, B, L) {
    var d = m.d;
    (d === 1 ? [[[17, 18], [21, 30], [25, 36], [28.6, 33]], [[14, 8], [21, 9], [23, 17], [25.4, 22], [28.6, 18.5]]]
      : [[[16, 15], [19, 23], [21, 31], [24.5, 36], [28.4, 35], [28.4, 31.5]], [[17, 11], [21, 16], [21, 23], [23.5, 28], [27.4, 28], [28.4, 24.5]], [[14, 7], [19, 7], [23, 11], [23.6, 16], [26.4, 19], [28.4, 15.5]]]
    ).forEach(function (h) { m.add(L, function (p) { limb(p, h, d === 1 ? 3.8 : 2.6, d === 1 ? 1.4 : 1, function (x, y, t, e) { return d === 1 ? 1.9 : e < 0.3 ? 1.6 : 0; }); }, undefined, d === 1); });      // hair that runs like water and curls like waves
    m.add(L, function (p) { limb(p, [[20, 43], [25, 45], [29, 42]], 2, 0.9); limb(p, [[12, 43], [6, 45], [2.4, 42]], 2, 0.9); });
    m.add(A, function (p) { tube(p, [[19, 12.5, 16.5], [22, 10, 19.5], [28, 12, 19], [33, 10.5, 20], [39, 10, 21.5], [45, 7, 24.5]], function (x, y, u, v) { return v > 31 ? (Math.sin((y + Math.sin(x * 0.55) * 1.7) * 1.5) > 0.45 ? 1.5 : -0.2) : 0; }); });
    m.add(A, function (p) { ball(p, 13.5, 13, 4.5, 5); mark(p, 12.8, 14.5, CALM[d]); }, undefined, true);
    m.add(L, function (p) { if (d === 1) limb(p, [[10.5, 8.6], [17.5, 8.6], [19, 14]], 1.6, 1.6, 1.9); else { limb(p, [[13.5, 8], [17.5, 10], [18.5, 15]], 1.8, 1.2, 0.6); limb(p, [[13.5, 8], [9.5, 9], [8.5, 12]], 1.4, 0.8, 0.6); } }, undefined, d === 1);
    m.add(A, function (p) { limb(p, [[19, 22.5], [21.4, 28], [16, 31.5], [9, 32]], 1.7, 1.3); });
    fish(m, B, 6.2, 25, 1);
    m.add(A, function (p) { limb(p, [[11.4, 22.5], [11.8, 27], [6.4, 28]], 1.7, 1.2); });
  };
  /* A fish on its tail, looking up. */
  function fish(m, B, x, y, k) {
    var big = m.d === 3 && k > 0.8;
    m.add(B, function (p) { leaf(p, x + 0.4 * k, y + 6 * k, 3.75, 7 * k, 2, 1); leaf(p, x + 0.4 * k, y + 6 * k, 2.5, 7 * k, 2, 1.6); if (k > 0.8) leaf(p, x - 2, y + 3, -0.7, 5, 1.6, 0.6); });
    m.add(B, function (p) { ball(p, x, y - 0.5, 3.9 * k, 8.6 * k, function (px, py, a, b) { return Math.abs(b + 0.42 - a * a * 0.25) < (big ? 0.07 : 0.1) ? 2.6 : b > -0.3 && (px + (py & 1) * 2) % 4 === 0 ? 1.3 : 0; }); mark(p, x - k, y - 5.6 * k, big ? ['kX', 'kk'] : ['k']); });
  }
  FIG.flame = function (m, A, B, L, o) {
    var d = m.d, f = FIRE[d][o.frame & 1];
    m.add(A, function (p) { limb(p, [[10, 34], [6, 28], [7.5, 21]], 2, 1.5); limb(p, [[21, 34], [25, 28], [23.5, 21]], 2, 1.5); });
    m.add(A, function (p) { tube(p, [[31, 12, 19], [34, 10, 21], [38, 10, 21], [45, 8, 23]], folds(4, 38)); });
    if (d > 1) m.add(B, function (p) { tube(p, [[37, 10, 21], [38, 10, 21]]); });
    m.add(A, function (p) { ball(p, 15.5, 28.5, 5.8, 5.6, 1); });
    m.add(A, function (p) { ball(p, 15.5, 29.4, 4.2, 4); mark(p, 15.5, 29.5, [null, ['6..6'], ['6..6', '....', '.66.'], ['6..6', '6..6', '....', '.66.']][d]); }, undefined, true);
    m.add(B, function (p) { bowl(p, 15.5, 17, 10.5, 6.4); });
    m.burn(15.5, 17, f);
  };
  FIG.hand = function (m, A, B, L) {
    var d = m.d;
    m.add(A, function (p) { tube(p, [[35, 10, 20], [39, 11, 20], [45, 9, 22]]); });
    [[[[20.5, 26], [22.5, 19], [23.8, 14]], 2, 1.7], [[[17.5, 25], [18.5, 15], [19, 9]], 2.1, 1.8], [[[14, 25], [14, 14], [14, 7]], 2.2, 1.9], [[[10.5, 26], [9.5, 17], [8.7, 11]], 2.1, 1.8]].forEach(function (f) { m.add(A, function (p) { limb(p, f[0], f[1], f[2]); }); });
    m.add(A, function (p) { ball(p, 15.3, 29.5, 7.4, 8); limb(p, [[10, 33], [5, 28], [3.4, 22]], 2.6, 1.8); });
    m.add(B, function (p) { tube(p, [[40, 10, 21], [42, 10, 21]]); mark(p, 15.4, 29, [null, ['1.1', '111', '111'], ['1.1.', '1.11', '1111', '.12.'], ['..0.0..', '..0.0.1', '0.0.1.1', '0.11111', '.111112', '.11122.', '..222..']][d]); });
    [[-1, 11], [1, 20]].forEach(function (k) { m.add(L, function (p) { leaf(p, k[1], 47, k[0] * 1.05, 8, 2.2); }); });
  };
  FIG.dream = function (m, A, B, L) {                // a great head asleep on a striped pillow, and a moth that came down on it
    var d = m.d, h = L === 'patina' ? L : A;
    m.add(A, function (p) { tube(p, [[42, 6, 25], [45, 5, 26]], 1); });
    m.add(A, function (p) { limb(p, [[5.6, 38.6], [25.4, 38.6]], 3.8, 3.8, function (x) { return d > 1 && x % 4 === 1 ? 1.4 : 0; }); });
    [2.2, 28.8].forEach(function (x) { m.add(B, function (p) { limb(p, [[x, 38], [x, 42]], 1.3, 1); }); });
    m.add(h, function (p) { limb(p, [[23.6, 22], [26.6, 27], [26, 33], [27.4, 38], [26.6, 44.5]], 3, 1.2, function (x, y, t, e) { return e < 0.35 ? 2.4 : 1.1; }); });
    m.add(A, function (p) {
      ball(p, 15.2, 28, 10, 9.4);
      mark(p, 14.6, 30.4, [null, ['66.....', '....66.', '.......', '.66....'], ['66..66......', '.6666...6..6', '........6666', '....4.......', '.6..6.......', '..66........'], ['6....6..........', '66..66..........', '.6666.....6....6', '......4...66..66', '.....44....6666.', '................', '...6...6........', '...66666........']][d]);
    }, undefined, true);
    m.add(h, function (p) { ball(p, 15.4, 26.8, 10.6, 10.2, hair(-0.2, -0.56, 0.5)); });
    m.add(B, function (p) { limb(p, [[17, 14], [23, 9]], 2, 3.6); limb(p, [[14, 14], [8, 9]], 2, 3.6); limb(p, [[17, 15], [21, 16]], 1.5, 2.4); limb(p, [[14, 15], [10, 16]], 1.5, 2.4); if (d === 3) p.rect(7, 8, 2, 2, '5').rect(23, 8, 2, 2, '5'); });
    m.add(B, function (p) { limb(p, [[15.5, 9], [15.5, 18]], 1.4, 1.1, 1); if (d > 1) { limb(p, [[15, 8], [12, 5]], 0.5, 0.5, 2); limb(p, [[16, 8], [19, 5]], 0.5, 0.5, 2); } });
  };
  FIG.grain = function (m, A, B, L) {
    var d = m.d;
    function stalks(x, y, u) { var k = Math.round(15.5 + u * 9 * WIDE[d] + 40) % 3; return k === 0 ? 2.6 : k === 1 ? -0.6 : 0.6; }
    [[10, 13.5, -0.8], [21, 13.5, 0.8], [12, 10.5, -0.42], [19, 10.5, 0.42], [15.5, 9, 0]].forEach(function (e) {
      m.add(B, function (p) { limb(p, [[15.5 + (e[0] - 15.5) * 0.7, 19], [e[0], e[1] + 5]], 0.9, 0.8, 3); });
      m.add(B, function (p) { mark(p, e[0], e[1], EAR[d], e[2]); });
    });
    m.add(B, function (p) { tube(p, [[33, 12.5, 18.5], [36, 10, 21], [41, 6, 25], [46, 3.5, 27.5]], stalks); area(p, 0, 0, W, H, function (x, y) { if (y === Math.round(Y(p, 46)) && hash(x, 2, 8) < 0.45) p.set(x, y, '.'); return null; }); });
    m.add(A, function (p) { tube(p, [[24, 13, 18], [27, 9.5, 21.5], [31, 11, 20], [34, 12, 19]]); });
    m.add(A, function (p) { ball(p, 15.5, 20.5, 5, 5.2); mark(p, 15.5, 22, OPEN[d]); }, undefined, true);
    m.add(A, function (p) { tube(p, [[33, 11, 20], [34, 11, 20]], 0.5); if (d > 1) { limb(p, [[17, 34], [19, 39]], 1, 0.8, 1); limb(p, [[15, 34], [13, 38]], 1, 0.8); } });
    m.add(B, function (p) { ball(p, 15.5, 29, 4.4, 3.4, function (x, y) { return (x + y) % 4 === 0 && y < 28 ? 1.6 : 0; }); });
    m.add(A, function (p) { limb(p, [[10, 27], [8, 31], [13, 32]], 1.8, 1.3); limb(p, [[21, 27], [23, 31], [18, 32]], 1.8, 1.3); });
  };
  FIG.bird = function (m, A, B, L) {
    var d = m.d;
    function feathers(list) { list.forEach(function (f) { m.add(L, function (p) { leaf(p, f[0], f[1], f[2], f[3], 1.9); }); }); }
    m.add(A, function (p) { tube(p, [[32, 13, 18], [45, 11, 20]], bark); });
    if (d > 1) { m.add(A, function (p) { limb(p, [[12, 41], [8, 39], [6, 35]], 1.5, 1); }); m.add(L === A ? B : L, function (p) { leaf(p, 6, 36, -0.4, 5, 1.7); }); }
    if (d === 1) m.add(A, function (p) { leaf(p, 15.5, 24, 0.02, 21, 4.2, 1.2); });
    else { feathers([[8, 7, 0.1, 5], [8.5, 9, 0.45, 7], [9, 12, 0.75, 8], [11, 16, 1, 8]]); m.add(A, function (p) { limb(p, [[13, 21], [9, 14], [8, 5]], 2.4, 1.1); }); }
    m.add(L, function (p) { leaf(p, 18, 26, 1.8, 12, d === 1 ? 2.6 : 1.9); }); if (d > 1) m.add(L, function (p) { leaf(p, 18, 27, 2.1, 11, 1.9); });
    m.add(A, function (p) { ball(p, 14.5, 25.5, 6.8, 5.8); });
    m.add(A, function (p) { ball(p, 9.5, 20, 4.6, 4.6); }, undefined, true);
    m.add(B, function (p) { mark(p, d === 1 ? 2.6 : 4, 19.5, [null, ['01', '.1'], ['00.', '.12', '.1.'], ['.00.', '0112', '..1.', '.12.']][d]); });
    if (d > 1) m.add(B, function (p) { [[9.6, 16, 9.4, 12.4], [11.2, 16.2, 13, 12.2], [12.6, 17.4, 16.6, 14.6]].forEach(function (c) { limb(p, [[c[0], c[1]], [c[2], c[3]]], 0.7, 0.5, 2); }); });
    m.add(A, function (p) { mark(p, 8, 19, d === 3 ? ['.0', '66', '66'] : ['6']); }, '');
    if (d === 1) m.add(A, function (p) { leaf(p, 16, 26, 0.92, 22, 4.8); });
    else { feathers([[24, 8, 0.75, 6], [22.5, 10, 1.05, 7.5], [21, 12, 1.35, 8], [19.5, 15, 1.6, 8], [18, 18, 1.85, 7.5], [17, 21, 2.05, 6.5]]); m.add(A, function (p) { limb(p, [[16, 23], [19, 15], [25, 7]], 2.4, 1.1); }); }
    m.add(B, function (p) { mark(p, 14, 31, d === 1 ? ['1.1'] : ['1..1', '1..1']); }, '');
  };

  /* ================================================================ the woman or the man who began it, with the sign of what they believed */
  var SIGN = {
    dream: [null, ['1.3.2', '11322', '16362', '.1.3.'], ['11.3.3.22', '1111.2223', '161133263', '.1113223.', '.11.3.33.', '.1..3..3.'], ['11..3.3..22', '1111.3.2223', '16111322263', '11611322623', '.1111322333', '.111.3.233.', '.11..3..33.']],
    hand: [null, ['1.1.', '111.', '1111', '.12.'], ['..1.1..', '1.1.12.', '1.1112.', '.11112.', '.11122.', '..122..'], ['...1.1...', '...1.1.2.', '1..1.1.2.', '11.11112.', '.1111112.', '.1111122.', '..11222..', '...222...']]
  };
  function sign(m, A, B, L, theme, x, y, o) {
    var d = m.d, f;
    if (theme === 'tree') {
      m.add(A, function (p) { limb(p, [[x, y - 2], [x, y + 7]], 0.8, 0.8, 1); });
      [[1.5, 5, -1.3], [1.5, 5, 1.3], [1.5, 0.5, -0.95], [1.5, 0.5, 0.95], [0, -0.5, 0]].slice(d === 1 ? 2 : 0).forEach(function (l) { m.add(L, function (p) { leaf(p, x, y + l[1], l[2], d === 1 ? 6.4 : 5.6, 1.9); }); });
    } else if (theme === 'star') m.add(B, function (p) { star(p, x, y, 6.2, -0.15); });
    else if (theme === 'moon') m.add(B, function (p) { crescent(p, x, y, 6, 2.4, -2.8, 4.9); });
    else if (theme === 'sun') { m.add(B, function (p) { for (var i = 0; i < 8; i++) { var t = i * Math.PI / 4 + 0.2; limb(p, [[x + Math.sin(t) * 3.4, y - Math.cos(t) * 3.4 * p.wide / p.tall], [x + Math.sin(t) * 5.8, y - Math.cos(t) * 5.8 * p.wide / p.tall]], 1, 0.7, i > 1 && i < 6 ? 2 : 0); } }); m.add(B, function (p) { ball(p, x, y, 3.7, 3.7 * p.wide / p.tall); }); }
    else if (theme === 'flame') { f = FIRE[1][o.frame & 1]; m.add(B, function (p) { bowl(p, x, y + 2, 5.2, 5); }); m.burn(x, y + 2, d === 1 ? f.slice(1) : f); }
    else if (theme === 'grain') { [-1, 1].forEach(function (k) { m.add(B, function (p) { leaf(p, x, y + 6.5, k * 0.75, 6.5, 1.3, 1.4); }); }); m.add(B, function (p) { limb(p, [[x, y + 4], [x, y + 7]], 0.8, 0.8, 2); mark(p, x, y - 1.5, d === 1 ? EAR[1] : EAR[d].slice(0, d === 3 ? 11 : 8), 0.12); }); }
    else if (theme === 'river') fish(m, B, x, y - 0.5, d === 1 ? 0.8 : 0.72);
    else if (theme === 'bird') {
      m.add(B, function (p) { leaf(p, x + 2, y + 3.5, 1.25, 6, 1.5, 1); });
      m.add(B, function (p) { ball(p, x + 0.8, y + 3.4, 3.8, 3); });
      m.add(B, function (p) { ball(p, x - 2.6, y + 0.4, 2.5, 2.6); mark(p, x - 5.6, y + 0.8, ['1']); mark(p, x - 3, y, ['k']); });
      m.add(B, function (p) { leaf(p, x + 0.6, y + 4, 0.32, 9, 2.6); });
    } else m.add(B, function (p) { mark(p, x, y + 1.6, SIGN[theme][d]); });
  }
  /* A head in its hair, the face a little turned to what the hand holds up. */
  function head(m, A, h, x, y, rx, ry, dy, face) {
    m.add(h, function (p) { ball(p, 18.7, 14, 6, 6.3, function (px, py, a, b) { return strands(a + 0.2, b); }); });
    m.add(A, function (p) { ball(p, x, y, rx, ry); mark(p, x - 0.4, y + dy, face); }, undefined, true);
  }
  var WHO = {};
  WHO.f = function (m, A, B, L, o, theme) {
    var d = m.d, h = L === 'patina' ? L : A;
    m.add(A, function (p) { ball(p, 16, 44.4, 2.2, 1.6); ball(p, 21.5, 44.4, 2.2, 1.6); });
    m.add(A, function (p) { limb(p, [[23.5, 25], [27.6, 29.5], [23.5, 33]], 1.8, 1.4); });                                 // a hand on her hip
    m.add(A, function (p) { tube(p, [[21, 15, 22], [24, 12.5, 24.5], [31, 14, 23], [35, 13, 24], [43, 10, 27]], folds(4, 34)); });
    m.add(B, function (p) { tube(p, [[32, 13.5, 23.5], [33, 13.5, 23.5]]); });
    if (d > 1) m.add(A, function (p) { tube(p, [[34, 15.5, 21], [41, 14.5, 22]]); });
    head(m, A, h, 17.4, 15.4, 4.4, 4.8, 1.3, CALM[d]);
    m.add(h, function (p) { limb(p, [[23.6, 14], [24.2, 19], [22.6, 24], [22.8, 29]], 1.9, 1.3, function (x, y) { return y % 3 === 0 ? 2.8 : 0.9; }); });      // a braid
    if (d > 1) m.add(B, function (p) { mark(p, 22.8, 29.4, ['11', '23']); });
    m.add(A, function (p) { limb(p, [[13.5, 25.5], [9, 27.5], [6.4, 21]], 1.9, 1.4); });
    sign(m, A, B, L, theme, 6.3, 12.5, o);
  };
  WHO.m = function (m, A, B, L, o, theme) {
    var d = m.d;
    m.add(A, function (p) { limb(p, [[24, 25], [27.8, 30], [24, 33]], 1.9, 1.5); });
    m.add(A, function (p) { tube(p, [[35, 14, 18], [43, 14, 17.5]]); tube(p, [[35, 19.5, 23.5], [43, 19.5, 23]], 0.5); });
    m.add(A, function (p) { ball(p, 15.2, 44, 2.6, 2, 0.8); ball(p, 21.6, 44, 2.6, 2, 1.2); });                            // boots
    m.add(A, function (p) { tube(p, [[21, 14.5, 22.5], [24, 12, 25], [32, 13.5, 23.5], [38, 12, 25]], folds(3, 34)); if (d === 3) p.rect(18, 22, 1, 4, '5'); });
    m.add(B, function (p) { tube(p, [[32, 13, 24], [33, 13, 24]]); });
    head(m, A, A, 16.8, 14.6, 4.6, 4.4, d === 3 ? -0.2 : 0, [null, ['6.6'], ['66.66', '..4..'], ['66..66', '...4..', '...4..']][d]);
    m.add(A, function (p) { ball(p, 17, 18.2, 4.7, 3.8, function (x, y, a, b) { return b < -0.3 + 0.35 * Math.cos(a * 7) ? null : strands(a, b); }); });      // a beard
    m.add(A, function (p) { limb(p, [[13.5, 25.5], [9, 27.5], [6.4, 21]], 2, 1.5); });
    sign(m, A, B, L, theme, 6.3, 12.5, o);
  };

  /* ================================================================ the first ones, small and clumsy, in whatever was lying about. Here a pixel is a pixel */
  var SMALL = {
    tree: function (m, o) {                          // a forked branch with a face, and leaves tied on
      var g = 'leaf' + o.season;
      m.add('wood', function (p) { limb(p, [[14.5, 50], [11, 53.5]], 1.2, 0.7); limb(p, [[16.5, 50], [20, 53.5]], 1.2, 0.7); });
      m.add('wood', function (p) { limb(p, [[14.5, 46], [11, 43], [9.8, 40.5]], 1, 0.7); limb(p, [[16.5, 46], [20, 43], [21.2, 40.5]], 1, 0.7); });
      m.add('wood', function (p) { tube(p, [[46, 14, 17], [49, 13.6, 17.4], [54, 13.5, 17.5]], bark); });
      [[12.5, 42, -0.5], [18.5, 42, 0.5], [15.5, 42, 0], [9.5, 43.5, -1.5], [21.5, 43.5, 1.5], [9.8, 41.5, -0.6], [21.2, 41.5, 0.6]].forEach(function (l) { m.add(g, function (p) { leaf(p, l[0], l[1], l[2], 4, 1.4); }); });
      m.add('wood', function (p) { ball(p, 15.5, 46, 2.9, 3); mark(p, 15.5, 46.5, ['6..6', '....', '.66.']); }, undefined, true);
    },
    star: function (m) {                             // a bone in a scrap of hide, and a star on top of it
      m.add('bone', function (p) { tube(p, [[45, 15, 16], [54, 15, 16]]); });
      m.add('hide', function (p) { tube(p, [[47, 14, 17], [49, 13.6, 17.4], [52, 12, 19]]); p.rect(14, 49, 4, 1, 'E'); mark(p, 15, 52.5, ['.3..4.5']); });
      m.add('bone', function (p) { star(p, 15.5, 43.4, 4.9, -0.14); });
    },
    moon: function (m) {                             // a lump of clay with a moon of bone to lean on
      m.add('clay', function (p) { ball(p, 17.4, 48.4, 4.6, 3.8); });
      m.add('hide', function (p) { limb(p, [[18.6, 41], [20.6, 44], [20.4, 47.6]], 1.5, 1, 1); });
      m.add('bone', function (p) { crescent(p, 12.6, 46, 5.2, 2.6, -0.8, 4.2); });
      m.add('clay', function (p) { ball(p, 16.4, 42.6, 2.9, 2.8); mark(p, 15.8, 43.2, ['6.6']); }, undefined, true);
      m.add('hide', function (p) { ball(p, 17, 41.8, 3.1, 2.7, hair(-0.2, -0.2, 0.7)); });
      m.add('clay', function (p) { limb(p, [[17, 47], [14, 48.6], [10.4, 48.2]], 0.9, 0.8); });
    },
    sun: function (m) {                              // a lump of clay with twigs in it
      m.add('wood', function (p) { tube(p, [[47, 15, 16], [54, 15, 16]]); });
      [-2, -1.33, -0.66, 0, 0.66, 1.33, 2].forEach(function (t) { m.add('wood', function (p) { limb(p, [[15.5 + Math.sin(t) * 3, 45 - Math.cos(t) * 3], [15.5 + Math.sin(t) * 6.2, 45 - Math.cos(t) * 5.8]], 0.7, 0.6, t > 0.7 ? 2 : 0); }); });
      m.add('clay', function (p) { ball(p, 15.5, 45, 4.4, 3.9); mark(p, 15.5, 45.5, ['66..66', '......', '.6..6.', '..66..']); }, undefined, true);
    },
    river: function (m) {                            // a peg of driftwood with blue reed for hair, and a fish of bone
      m.add('blue', function (p) { limb(p, [[14, 41], [18, 41.4], [19.4, 44.4], [19, 47.4], [21.4, 50], [24, 48.4]], 1.6, 0.8); });
      m.add('wood', function (p) { tube(p, [[45, 13, 17], [48, 12.6, 17.6], [51, 11.6, 18.6]], function (x, y) { return y > 48 && (x + (y & 1) * 2) % 4 === 0 ? 1.6 : 0; }); }, undefined, true);
      m.add('wood', function (p) { ball(p, 14.6, 43.4, 3, 2.9); mark(p, 14, 43.8, ['6.6']); }, undefined, true);
      m.add('blue', function (p) { limb(p, [[12, 42], [13.6, 40.4], [17, 41.4]], 1.1, 1.1); });
      m.add('bone', function (p) { mark(p, 10.6, 47, ['.0.', '061', '011', '011', '.1.', '1.2']); });
    },
    flame: function (m, o) {
      var f = [['..r..', '.rur.', '.uxr.', 'uvXvu'], ['..r..', '.rr..', '.rxu.', 'uvXvu']][o.frame & 1];
      m.add('clay', function (p) { limb(p, [[13, 49.5], [11.4, 47], [12.4, 44]], 1, 0.8); limb(p, [[18, 49.5], [19.6, 47], [18.6, 44]], 1, 0.8); });
      m.add('clay', function (p) { tube(p, [[47, 14, 17], [51, 12, 19]]); });
      m.add('clay', function (p) { ball(p, 15.5, 46.6, 2.4, 2.3); mark(p, 15.5, 46.8, ['6.6']); }, undefined, true);
      m.add('clay', function (p) { bowl(p, 15.5, 42, 4.9, 2.9); });
      m.burn(15.5, 42, f);
    },
    hand: function (m) {
      m.add('clay', function (p) { tube(p, [[50, 13.6, 17.4], [54, 13, 18]]); });
      [[[18.4, 47], [19.6, 43.6]], [[16.8, 46], [17.3, 41.6]], [[14.7, 46], [14.6, 41]], [[12.8, 47], [12, 42.6]]].forEach(function (f) { m.add('clay', function (p) { limb(p, f, 1.2, 1); }); });
      m.add('clay', function (p) { ball(p, 15.6, 48.6, 3.8, 3.4); limb(p, [[13, 50], [10, 47.4], [9.4, 45.8]], 1.2, 0.9); mark(p, 15.6, 49, ['q.q', 'qqq', 'qqq']); });
    },
    dream: function (m) {                            // a sleeper of clay on a pillow of moss, and a winged seed that came down on it
      m.add('leaf1', function (p) { ball(p, 15.5, 50, 7, 2.2, function (x, y) { return hash(x, y, 4) < 0.3 ? 1.5 : 0; }); });
      m.add('straw', function (p) { ball(p, 16.2, 46.2, 5.2, 4, function (x, y) { return x % 2 ? 1.6 : 0.4; }); limb(p, [[20.4, 46], [21.4, 49], [22.4, 51]], 1.2, 0.8, 1.4); });
      m.add('clay', function (p) { ball(p, 15, 47.2, 4.7, 3.7); mark(p, 14.8, 48, ['66.....', '....66.', '.......', '.66....']); }, undefined, true);
      m.add('bone', function (p) { leaf(p, 15.5, 42.4, -1, 6, 1.4); leaf(p, 15.5, 42.4, 1, 6, 1.4); p.rect(15, 41, 2, 2, 'c'); });
    },
    grain: function (m) {                            // a doll of straw
      m.add('straw', function (p) { [[12.5, 40, -0.5], [15.5, 39, 0], [18.5, 40, 0.5]].forEach(function (e) { limb(p, [[15.5, 44], [e[0], e[1] + 2]], 0.7, 0.7, 2); }); });
      [[12, 41, -0.5], [15.5, 39.8, 0], [19, 41, 0.5]].forEach(function (e) { m.add('gold', function (p) { mark(p, e[0], e[1], ['.1.', '103', '.3.', '103'], e[2]); }); });
      m.add('straw', function (p) { limb(p, [[13.5, 47], [10.5, 49.5]], 1.1, 0.8); limb(p, [[17.5, 47], [20.5, 49.5]], 1.1, 0.8, 1); });
      m.add('straw', function (p) { tube(p, [[46, 13.6, 17.4], [48, 14.6, 16.4], [51, 12, 19], [54, 11, 20]], function (x) { return x % 2 ? 1.3 : -0.4; }); });
      m.add('straw', function (p) { ball(p, 15.5, 44.4, 2.5, 2.4); mark(p, 15.5, 44.6, ['6..6']); }, undefined, true);
      m.add('red', function (p) { p.rect(14, 48, 4, 1, '3').rect(17, 49, 1, 2, '3'); }, '');
    },
    bird: function (m) {                             // whittled, with real feathers for wings
      m.add('wood', function (p) { tube(p, [[48, 15, 16], [54, 15, 16]]); limb(p, [[16, 52], [19, 49.5]], 0.7, 0.6); });
      m.add('bone', function (p) { leaf(p, 14, 46, -0.4, 6.4, 1.5); });
      m.add('drift', function (p) { leaf(p, 17, 47, 1.85, 5, 1.3); });
      m.add('wood', function (p) { ball(p, 15.2, 46.6, 3.6, 2.4); });
      m.add('wood', function (p) { ball(p, 12, 44.6, 2.2, 2.1); p.set(11, 44, 'a').set(9, 45, 'v').set(9, 44, 'v'); }, undefined, true);
      m.add('bone', function (p) { leaf(p, 16, 46.6, 0.7, 7.6, 1.6); });
    }
  };
  var TOKEN = {                                      // what a small wooden founder holds up
    tree: ['.i.h.', 'jihig', '.igh.', '..c..'], star: ['..w..', 'wwEEe', '.EEe.', '.e.d.'], moon: ['.wE..', 'wE..e', 'EEeed', '.eed.'], sun: ['v.x.v', '.xxv.', 'xxvvu', '.vvu.', 'v.u.t'], river: ['o..oo.', 'oooon.', '.nnnkn', 'n..nn.'], flame: [['..r..', '.ru..', '.uxr.', 'uxXxu'], ['..r..', '..ur.', '.rxu.', 'uxXxu']],
    hand: ['r.r..', 'rrrr.', 'rrrrq', '.rrq.'], dream: ['EE.EE', 'EwbwE', '.EbE.', '.e.e.'], grain: ['.x.x.', 'xvxvx', '.vxv.', 'x.x.x', '..d..'], bird: ['..ww.', '..wE.', 'vwEEE', '.EEe.']
  };
  SMALL.f = SMALL.m = function (m, o, theme, who) {
    var t = TOKEN[theme];
    if (who === 'f') m.add('wood', function (p) { tube(p, [[47, 14.4, 18.6], [49, 14.2, 18.8], [51, 12.6, 20.4]], bark); });
    else m.add('wood', function (p) { tube(p, [[47, 13.8, 19.2], [50, 14, 19], [51, 14, 19]]); p.rect(16, 51, 1, 1, '6').rect(14, 49, 6, 1, 'E'); });
    if (who === 'f') m.add('hide', function (p) { limb(p, [[18.6, 43], [20.4, 45], [20, 49]], 1, 0.8, 2); });
    m.add('wood', function (p) { ball(p, 16.5, 44, 3, 2.9); mark(p, 16, 44.5, ['6.6']); if (who === 'm') p.rect(15, 46, 3, 1, '5').rect(16, 47, 1, 1, '5'); }, undefined, true);
    m.add('hide', function (p) { ball(p, 16.6, 43.2, 3.5, 3.1, who === 'f' ? hair(-0.2, -0.35, 0.7) : function (x, y, a, b) { return b > -0.35 ? null : 1; }); }, undefined, true);
    m.add('wood', function (p) { limb(p, [[14.4, 48.4], [11.6, 48.4], [10.6, 46]], 0.9, 0.7); });
    if (theme === 'flame') { m.add('clay', function (p) { p.stamp(8, 45, ['sttb.']); }); m.burn(9.6, 44, t[o.frame & 1]); } else m.add('bone', function (p) { p.stamp(8, 46 - t.length, t); });
  };

  /* ================================================================ what they stand on */
  /* The band that is cut into the plinth of a bronze, eight wide and four high: what the people of that faith would think of first. */
  var BAND = {
    tree: ['.##...##', '####.###', '.##.###.', '..#..#..'], star: ['#.....#.', '...#....', '.#....#.', '....#...'], moon: ['.##..##.', '##..####', '##..####', '.##..##.'], sun: ['...##...', '.######.', '.######.', '########'],
    river: ['..##....', '.#..#..#', '#....##.', '........'], flame: ['..#...#.', '.##..##.', '.###.###', '.##..##.'], hand: ['#.#.....', '###.#.#.', '.#..###.', '.....#..'], dream: ['........', '#...#...', '.###..##', '........'],
    grain: ['#...#...', '##.##...', '.###..#.', '..#..###'], bird: ['#...#...', '.#.#....', '..#..#.#', '......#.']
  };
  function grass(px, x0, x1, y, o) {                 // blades that stand in front of a foot
    var c = [['j', 'i', 'h'], ['i', 'h', 'g'], ['e', 'd', 'h'], ['w', 'O', 'w']][o.season] || ['i', 'h', 'g'];
    for (var x = x0; x <= x1; x++) { var r = hash(x, y, 21); if (r < 0.62) px.set(x, y, c[r < 0.16 ? 0 : r < 0.36 ? 1 : 2]); if (r < 0.26) px.set(x, y - 1, c[r < 0.1 ? 0 : 1]); }
  }
  function base(px, o, stage, theme, ground) {
    var m = model(3);
    if (stage === 3) {
      [[8, 23, 46], [5, 26, 49], [2, 29, 52]].forEach(function (s) {
        m.add('white', function (p) { p.rect(s[0], s[2], s[1] - s[0] + 1, 1, '0'); area(p, s[0], s[2] + 1, s[1] - s[0] + 1, 2, function (x, y) { return step(2.6 + (x - s[0]) / (s[1] - s[0]) * 2.2); }); });
      });
      m.add('gold', function (p) { p.rect(8, 47, 16, 1, '2').rect(18, 47, 6, 1, '4'); }, '');
    } else if (stage === 2) {
      m.add('stone', function (p) {
        area(p, 4, 45, 24, 10, function (x, y) {
          var a = Math.abs(x - 15.5), w = y < 47 ? 10 : y < 52 ? 8 : y < 53 ? 9 : 11, s = x > 20 ? 1 : 0; if (a > w) return null;
          if (y > 46 && y < 51 && BAND[theme][y - 47].charAt((x - 8) & 7) === '#') return step(4.6 + s * 0.6);
          return step((y === 45 || y === 52 || y === 53 ? 1 : y === 46 || y === 54 ? 3.4 : 2) + s);
        });
      }, undefined, true);
    } else if (stage === 1) {
      m.add('stone', function (p) {
        var top = [48, 47, 47, 47, 46, 46, 46, 46, 47, 47, 46, 46, 46, 46, 47, 47, 47, 48];
        area(p, 7, 46, 18, 9, function (x, y) { var i = x - 7, chip = (i === 0 && y > 52) || (i === 17 && (y < 49 || y > 53)); return y < top[i] || chip ? null : step((y < top[i] + 2 ? 0.8 : y > 52 ? 3.4 : 2.4) + (x > 19 ? 1 : 0) + (hash(x >> 2, y >> 1, 3) < 0.2 ? 1 : 0)); });
        p.line(12, 49, 13, 52, '5').line(19, 51, 21, 53, '5');
      });
    } else if (ground) area(px, 10, 53, 12, 2, function (x, y) { var a = (x - 15.5) / 6; return a * a + (y - 54) * (y - 54) * 0.4 > 1 ? null : hash(x, y, 3) < 0.3 ? 'c' : 'b'; });
    else m.add('stone', function (p) { p.stamp(8, 51, ['...011112222....', '.01111122222334.', '0112222222333344', '.33444444444555.']); });
    if (o.season === 3) snowed(m.q, null, stage === 3);
    px.blit(m.q.outline(), 0, 0);
  }

  /* ================================================================ what people have laid at its feet, one thing more for every step */
  var GIFTS = [                                      // each with its place in the row
    [1, ['.A.B.', 'AyByB', '.AhB.', '.ghg.']], [24, ['..q.r.', '.rSrqr', 'eddddc', '.dccb.']], [7, ['.wS..', 'wSsSw', '.ssEd']], [19, ['.vd..', 'vEdE.', 'dEdcc', '.ccb.']], [14, ['.x.', '.X.', '.u.', '.w.', 'stb']]
  ];
  var PETAL = [{ A: 'C', B: 'B', y: 'x' }, { A: 'r', B: 'A', y: 'x' }, { A: 'u', B: 'q', y: 'x' }, { A: 'h', B: 'i', y: 'r' }];
  function gifts(px, o, n, stage, ground) {
    var i, p = new G.Px(W, H), q, l = [ground ? 13 : 11, 7, 8, 8][stage], r = 31 - l, y = [49, 49, 46, 48][stage], x;
    if (n > 5 && o.state !== 2) {                    // a ribbon, tied round what it stands on
      for (x = l; x <= r; x++) if (px.get(x, y) !== '.' && px.get(x, y) !== 'k') px.set(x, y, x > r - 6 ? 'q' : 'r');
      if (stage) { q = new G.Px(W, H); q.stamp(r - 7, y - 2, ['sr...rr', 'rsr.rrq', '.rrsrq.', '..rrq..', '.sr.rq.', '.r...q.']); px.blit(q.outline('p'), 0, 0); }
      else px.stamp(16, y, ['srq.', 'r.rq', 'r..q']);
    }
    for (i = 0; i < Math.min(n, 5); i++) if (o.state !== 2 || GIFTS[i][0] < 12) {      // next to one that fell there are only flowers and shells
      q = new G.Px(W, H); q.stamp(GIFTS[i][0], 55 - GIFTS[i][1].length, GIFTS[i][1]);
      if (!i) q.swap(PETAL[o.season] || PETAL[1]); else if (i === 4 && o.frame & 1) q.set(15, 50, '.').set(14, 51, 'x').set(15, 51, 'x');
      p.blit(q, 0, 0);
    }
    if (o.night && n > 4 && o.state !== 2) { warm(px, 15, 50, 7); p.set(15, 49, 'u').set(14, 51, 'x').set(16, 51, 'x'); }
    px.blit(p.outline('a'), 0, 0);
  }

  /* ================================================================ toppled: it broke, the lower part still stands, the rest lies in front on its side */
  function crack(p, x, n, seed) {                    // from the top edge in column x downward
    for (var y = 0, i, r; y < H && p.get(x, y) === '.'; y++);
    for (i = 0; i < n; i++) { if (p.get(x, y) !== '.') p.set(x, y, 'k'); r = hash(i, seed, 13); if (r < 0.34) x++; else if (r > 0.66) x--; if (r < 0.2 || r > 0.8 || (r > 0.34 && r < 0.66)) y++; }
  }
  var BREAK = { tree: [26, 34], star: [21, 30], moon: [23, 35], sun: [27, 31], river: [22, 37], flame: [35, 37], hand: [28, 34], dream: [35, 37], grain: [25, 33], bird: [31, 34], f: [24, 32], m: [24, 32] };      // where the upper part ends and the lower one begins
  function fallen(px, q, f, o) {
    var stage = f.stage, lie = new G.Px(W, H), stand = new G.Px(W, H), b = BREAK[f.who || f.theme], foot = FOOT[stage], cut = stage ? foot - (45 - b[0]) * TALL[stage] : H, stump = stage ? foot - (45 - b[1]) * TALL[stage] : H;
    var long = [18, 13, 17, 21][stage], high = [15, 13, 17, 20][stage], top, left = W, right = 0, x, y, c, sink;
    function edge(x) { return hash(x >> 1, stage, 12) * 3 - 1.5; }
    top = Math.max(Math.floor(q.d.findIndex(function (c) { return c !== '.'; }) / W), Math.ceil(cut) - long);
    for (y = top; y < H; y++) for (x = 0; x < W; x++) if (q.get(x, y) !== '.' && y < cut + edge(x)) { left = Math.min(left, x); right = Math.max(right, x); }
    sink = Math.max(0, right - left + 1 - high);
    for (y = top; y < H; y++) for (x = 0; x < W; x++) {
      c = q.get(x, y); if (c === '.') continue;
      if (y > stump + edge(x)) stand.set(x, y, c); else if (y < cut + edge(x) && 54 + sink - right + x <= 54) lie.set(30 - y + top, 54 + sink - right + x, c);
    }
    crack(stand, 13, 8 + stage * 2, 2); crack(lie, 26, 14 + stage * 4, 5); crack(lie, 30 - Math.round(long * 0.62), 10 + stage * 4, 8);
    if (stage) [[1, 53, ['.01.', '0123']], [6, 53, ['01', '13']], [9, 54, ['0123']]].forEach(function (r) { stand.stamp(r[0], r[1], r[2].map(function (row) { return row.replace(/\d/g, function (n) { return STUFF[['', 'stone', 'bronze', 'white'][stage]][0].charAt(+n + 1); }); })); });
    if (o.season === 3) { snowed(stand); snowed(lie); }
    px.blit(stand.outline(), 0, 0); px.blit(lie.outline(), 0, 0);
  }

  /* A little snow on every ledge that is at least two wide, but not where a fire keeps it away. */
  function snowed(q, fire, deep) {
    var up = [], x, y, i, n;
    for (y = 1; y < H; y++) for (x = 0; x < W; x = n + 1) {
      for (n = x; n < W && q.get(n, y) !== '.' && q.get(n, y - 1) === '.'; n++);
      if (n - x > 1) for (i = x; i < n; i++) if (!fire || Math.hypot(i - fire.x - fire.rows[0].length / 2, y - fire.y - fire.rows.length) > fire.rows.length + 1) up.push([i, y, hash(i, y, 14)]);
    }
    up.forEach(function (u) { q.set(u[0], u[1], 'w'); if (u[2] < 0.75 && q.get(u[0], u[1] + 1) !== '.') q.set(u[0], u[1] + 1, u[2] < (deep ? 0.6 : 0.3) ? 'w' : 'O'); if (deep && u[2] < 0.45 && q.get(u[0], u[1] + 2) !== '.') q.set(u[0], u[1] + 2, 'O'); });
    return q;
  }
  /* At night whatever is near a fire takes its colour. */
  var WARM = { w: 'X', 1: 'X', 2: 'x', 3: 'd', 4: 'c', 5: 'b', E: 'X', e: 'x', d: 'v', c: 'd', b: 'c', o: 'x', n: 'd', O: 'X', r: 'u', q: 'r' };
  function warm(q, cx, cy, r) { round(q, cx, cy, r, function (x, y) { var d = Math.hypot(x - cx, y - cy) / r, c = q.get(x, y); return c !== '.' && d < 0.55 + 0.45 * hash(x >> 1, y >> 1, 15) ? WARM[c] || null : null; }); }
  function kindle(q, f, o) {
    if (!f) return;
    if (o.night) warm(q, f.x + f.rows[0].length / 2 - 0.5, f.y + f.rows.length, f.rows.length + 6);
    q.stamp(f.x, f.y, o.night ? f.rows.map(function (r) { return r.replace(/[ruvx]/g, function (c) { return { r: 'u', u: 'v', v: 'x', x: 'X' }[c]; }).replace(/^(\.*)u/, '$1r').replace(/u(\.*)$/, 'r$1'); }) : f.rows);
  }

  /* What is known about an idol, with whatever is missing filled in, and the materials that go with it; and the figure itself, without its base. */
  function known(look) {
    look = look || {};
    var theme = FIG[look.theme] ? look.theme : 'tree', stage = G.clamp(look.stage | 0, 0, 3), who = WHO[look.who] ? look.who : null, A = ['wood', 'stone', 'bronze', 'white'][stage];
    return {
      theme: theme, stage: stage, who: who, gifts: look.gifts | 0, ground: !stage && !who && /tree|star|sun|hand|grain|bird/.test(theme),
      A: A, B: ['bone', theme === 'hand' ? 'red' : 'ochre', 'rubbed', 'gold'][stage], L: stage === 2 ? 'patina' : theme !== 'tree' ? A : stage === 3 ? 'gold' : 'moss'
    };
  }
  function figure(f, o) {
    var m = model(f.stage);
    if (f.stage) (f.who ? WHO[f.who] : FIG[f.theme])(m, f.A, f.B, f.L, o, f.theme); else SMALL[f.who || f.theme](m, o, f.theme, f.who);
    return m;
  }
  G.defBuild('idol', { sw: W, sh: H, frames: 2, line: false, snow: false, lights: [], draw: function (px, o) {
    var f = known(o.look), m = figure(f, o);
    base(px, o, f.stage, f.theme, f.ground);
    if (o.state === 2) fallen(px, m.q, f, o);
    else {
      if (o.season === 3) snowed(m.q, m.fire);
      kindle(m.q, m.fire, o); px.blit(m.q.outline(), 0, 0);
    }
    if (f.ground) grass(px, 9, 22, 54, o); else if (f.stage < 2) grass(px, 6, 25, 55, o);
    gifts(px, o, f.gifts, f.stage, f.ground);
  } });

  /* ================================================================ a small picture of the same idol for cards and lists: its head, or what tells most about it
     Rows of 14: 0 to 6 the material, a to g what matters most, n to t leaves, hair and feathers, all from light to dark; capitals are fire. */
  var CARD = {
    tree: ['.....no.......', '..nn.noo.oo...', '.noonnopnoopp.', '.nopnoopooqpq.', 'nnoqnopqoopqq.', 'noopqnoopqoppq', '.oqq0011q2oqq.', 'nop0111123opqq', '.pq0111123qpq.', '..q5511553.q..', '...0112123....', '...0112223....', '....15523.....', '...nnopopq....'],
    star: ['......aa......', '......aac.....', '.....aabcc....', '.....aabcc....', 'aaaaaaabccccdd', '.abbbaabccddd.', '..abbbabcdde..', '...abbbcdde...', '...abbcccde...', '..aabbccdcde..', '..abb.2..ded..', '..b..0123..e..', '...00111223...', '..0011122334..'],
    moon: ['.........122..', '....2323.233..', '...232323333..', '..23011323.33.', 'a.20111132.3b.', 'a.301111233.b.', 'ab35511553.bc.', 'aab0112123.bc.', 'aabb01122.bcd.', '.aabb553.bccd.', '.aaabbbbbbccd.', '..aabbbbbccd..', '...abbbcccd...', '.....cddd.....'],
    sun: ['......ab......', '..a...ab...b..', '...aabbbbbc...', '...b001112c...', '..b00111122c..', '..b01111122d..', 'aab66112662dcc', 'bbb01114122dcd', '..b61111226d..', '..c16666662d..', '...c112223d...', '...bccccddd...', '..b..3344..d..', '.....2334.....'],
    river: ['....nnnnoo....', '..nnooooopp...', '.nno0112poopp.', '.no01111qpoopq', '.o001111qopopq', '..66116612qpoo', '..0114112.qpop', '..0111112pqopo', '...16612.oqpoo', 'ab..112..po.qp', 'kabb112233op.q', 'aabc0111223qp.', '.bb01112223q..', 'b.c0111222333.'],
    flame: ['......R.......', '.....RR..R....', '....RRUR......', '...RRUVURR....', '...RUVYVUR....', '..RUVYZYVUR...', 'aaaaaaaaaaaaab', '.bbbbbbccccccd', '..abbbcccccdd.', '.01.bccdd..23.', '.01.012233.23.', '.012011122323.', '..0106116223..', '...0011122....'],
    hand: ['......01......', '...01.01.12...', '...01.01.12...', '...01.01.12.12', '...01.01.12.12', '...01.01.12.23', '01.01101112123', '01101d1d1e1223', '.0111ddde1223.', '.0011ddee1223.', '..0011de11223.', '...011111223..', '....01122233..', '....bbbccdd...'],
    dream: ['.aa...e.e..bb.', '.aaab..e..bbc.', '.aeaabbebbceb.', '..aabbbdbbbc..', '...33abdbc44..', '..2343434434..', '.234011233434.', '.340111122244.', '2306116111224.', '230166116226.4', '.3011111166234', '.2301111112234', '..23016612234.', '.0111111222334'],
    grain: ['......ab......', '.a....ab....b.', '.ab..aabc..bc.', 'aabc..bc..abcd', '.bc..aabc..cd.', '.aabc.bc.abcd.', '..bc.aabc.cd..', '..dab.ee.bcd..', '...01111223...', '...06111623...', '...06111623...', '...01111223...', '....166622....', '..aabbabbccd..'],
    bird: ['..........01..', '.........0112.', '........01122.', '...b...011122.', '....b0.011223.', '..0111.011223.', '.a1611101122..', 'aab111110122..', '..b01111112233', '...01111112.33', '...0111122...3', '....122233....', '......b.b.....', '....33344455..'],
    f: ['....344434....', '...34434345...', '..3443434455..', '..4340011455..', '..4000111245..', '..3001111235..', '..0061161125..', '..0061161125..', '..0111111245..', '...016611245..', '....11122.345.', '..0011222.345.', '.00111112.45..', '.001111122bb..'],
    m: ['....344434....', '...34434345...', '..3443344455..', '..3400011245..', '..4001111235..', '..0061161124..', '..0061161124..', '..0111111235..', '..3410023445..', '..3443343455..', '...344343455..', '....343445....', '..00133312233.', '.0011111122233']
  };
  var CARDSIGN = {
    tree: ['..n..', '.noo.', 'noopp', '.o5q.', '..5..'], star: ['..a..', 'aabbc', '.abc.', '.b.d.'], moon: ['.aa..', 'aa...', 'ab..c', 'abbc.', '.bc..'], sun: ['a.b.c', '.abb.', 'abbcd', '.bcd.', 'c.d.e'], river: ['.ab.', 'akbc', 'abbc', '.bc.', 'b..d'],
    flame: ['..R..', '.RUR.', 'RUYUR', 'UYZYU', 'abbcd'], hand: ['a.a.', 'a.ab', 'abbb', '.bbc', '.bc.'], dream: ['a.e.b', 'aaebc', 'afefc', '.b.c.'], grain: ['..a..', '.abc.', '..e..', '.abc.', '..e..', 'b.e.d'], bird: ['...a.', 'aa.ab', 'kabbc', '.bbcd', '..c..']
  };
  G.art._idol = {};
  G._.idolPic = function (look) {
    var f = known(look), key = [f.theme, f.stage, f.who || ''].join(), pic = G.art._idol[key], m, p, q, x, y;
    if (pic) return pic;
    pic = new G.Px(16, 16);
    if (!f.stage) {                                  // the small ones fit in as they are
      m = figure(f, { season: 1, frame: 0, state: 0 }); kindle(m.q, m.fire, {});
      for (y = 0; y < 14; y++) for (x = 0; x < 14; x++) pic.set(x + 1, y + 1, m.q.get(x + 9, y + 39));
    } else {
      p = new G.Px(16, 16).stamp(1, 1, CARD[f.who || f.theme]);
      if (f.who) { q = new G.Px(16, 16).stamp(1, 15 - CARDSIGN[f.theme].length, CARDSIGN[f.theme]); p.blit(q.outline(), 0, 0); }
      p.d.forEach(function (c, i) {
        var a = '0123456'.indexOf(c), b = 'abcdefg'.indexOf(c), l = 'nopqrst'.indexOf(c), z = 'RUVYZ'.indexOf(c);
        pic.d[i] = a >= 0 ? STUFF[f.A][0][a] : b >= 0 ? STUFF[f.B][0][b] : l >= 0 ? STUFF[f.L][0][f.L === f.A ? Math.min(6, l + 2) : l] : z >= 0 ? 'ruvxX'[z] : c;
      });
    }
    return (G.art._idol[key] = pic.outline());
  };

  /* Where one shines at night, as [x, y, radius in tiles] like the lights of other buildings: its bowl of fire, the lamp somebody has put down. */
  G._.idolLights = function (look, state) {
    var f = known(look), l = [], r;
    if (state === 2) return l;
    r = f.theme === 'flame' && figure(f, { season: 1, frame: 0, state: 0 }).fire;
    if (r) l.push([r.x + r.rows[0].length / 2, r.y + r.rows.length / 2, 1.2 + r.rows.length * 0.1]);
    if (f.gifts > 4) l.push([15, 50, 1]);
    return l;
  };
})();
