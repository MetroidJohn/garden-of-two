/* Garden of Two — buildings, part 8: the figures people make of what they believe in, first a whittled stick, in the end white stone with gold.
   All of them were thought up here, out of the stories in js/47-faith.js, and belong to no faith outside this world. */
(function () {
  'use strict';
  var hash = G.hash, TAU = Math.PI * 2, W = 46, H = 84, MID = 22.5, TINY = false;        // TINY: at the size of the first drawings, for the small pictures on cards

  /* ================================================================ modeling
     A figure is modeled first and gets its material afterwards. On a sheet the digits are steps of light, 0 in the full light to 6 in the deepest
     fold; letters are colors of the palette, as everywhere. Every form is given in a measure of its own (its feet on row 45, its middle
     at 15.5) and is made larger or smaller for the four stages. */
  var STUFF = {                                      // from light to dark, then the line between two parts: on the side of the light, and away from it
    wood: ['Eeddcba', 'ba'], clay: ['QJJttWV', 'Va'], bone: ['wwUUEed', 'dc'], straw: ['XEEeedc', 'cb'],
    stone: ['w112345', '45'], ochre: ['EeeJttW', 'WV'], moss: ['jiihhgf', 'gf'], red: ['ssrrqqp', 'qp'],
    bronze: ['XxJJtWV', 'Va'], rubbed: ['wXXxvut', 'tW'], patina: ['OHHFFDf', 'Df'],
    white: ['wU12345', '45'], gold: ['wXxxvut', 'tW'],
    hide: ['edccbba', 'ba'], blue: ['OOonnml', 'ml'], drift: ['w1ed3cb', 'cb'], leaf0: ['Xjjiihg', 'hg'], leaf1: ['jiihhgf', 'gf'], leaf2: ['Xxvuutb', 'tb'], leaf3: ['ihhggff', 'ff']
  };
  var GRAIN = {                                      // what the surface does with the light
    wood: function (c, x, y) { return c + (hash(x * 5, y >> 2, 3) < 0.2 ? 1 : 0); },
    stone: function (c, x, y) { var r = hash(x >> 1, y >> 1, 5); return c + (r < 0.08 ? 1 : r > 0.95 ? -1 : 0); },
    moss: function (c, x, y) { return hash(x >> 1, y, 6) < 0.16 ? '12345'.charAt(G.clamp(c, 0, 4)) : c; },
    bronze: function (c, x, y) { var r = hash(x >> 1, y >> 1, 9); return c > 3 && r < 0.3 ? (c === 4 ? 'F' : c === 5 ? 'D' : 'f') : c; }          // green in the folds, where nobody touches it
  };
  /* For every stage: the row its feet stand on, how wide and how tall it is. */
  var FOOT = [67.5, 69, 67, 67], WIDE = [1.5, 0.96, 1.16, 1.42], TALL = [1.5, 0.74, 1.0, 1.42];
  var spare = [];
  /* A sheet that knows which part of it was painted. */
  class Sheet extends G.Px {
    constructor(w, h) { super(w, h); this.none(); }
    none() { this.x0 = this.w; this.y0 = this.h; this.x1 = this.y1 = -1; return this; }
    set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; this.d[y * this.w + x] = c; if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; return this; }
  }
  function sheet(stage) { var i = spare.findIndex(function (s) { return s.w === W && s.h === H; }), p = i < 0 ? new Sheet(W, H) : spare.splice(i, 1)[0]; p.foot = TINY ? 45 : FOOT[stage]; p.wide = TINY ? 1 : WIDE[stage]; p.tall = TINY ? 1 : TALL[stage]; p.k = (p.wide + p.tall) / 2; return p; }
  function X(p, x) { return MID + (x - 15.5) * p.wide; }
  function Y(p, y) { return p.foot - (45 - y) * p.tall; }
  function area(p, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) p.set(x, y, c); } }
  function round(p, cx, cy, r, paint) { area(p, Math.floor(cx - r - 1), Math.floor(cy - r - 1), Math.ceil(r) * 2 + 3, Math.ceil(r) * 2 + 3, paint); }
  function box(p, x, y, w, h, c) { var a = Math.round(X(p, x)), b = Math.round(Y(p, y)); return p.rect(a, b, Math.max(1, Math.round(X(p, x + w)) - a), Math.max(1, Math.round(Y(p, y + h)) - b), c); }
  function step(v) { return '0123456'.charAt(G.clamp(Math.round(v), 0, 6)); }
  /* How much light a surface gets that is turned this way; the light comes from the top left. */
  function lit(nx, ny) { return (0.9 + 0.5 * nx + 0.62 * ny - 0.6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) * 3.3; }
  /* more: steps darker, or a function (x, y, u, v) that gives those steps, or a color, or null to leave the pixel out. */
  function put(p, x, y, v, more, a, b) { var m = typeof more === 'function' ? more(x, y, a, b) : more || 0; if (m !== null) p.set(x, y, typeof m === 'string' ? m : step(v + m)); }

  /* A head, a lap, a loaf. more gets how far right and how far down on it, from -1 to 1. */
  function ball(p, cx, cy, rx, ry, more) {
    cx = X(p, cx); cy = Y(p, cy); rx *= p.wide; ry *= p.tall;
    for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) {
      var a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) put(p, x, y, lit(a * 0.92, b * 0.92), more, a, b);
    }
  }
  /* A turned or draped form: [[row, left, right], ...] from the top down. more gets how far around (-1..1) and the row in the measure above. */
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
    var w = TAU / 5, r, nx, ny; cx = X(p, cx); cy = Y(p, cy); R *= p.k; r = R * 0.46; nx = r * Math.sin(w / 2); ny = r * Math.cos(w / 2);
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
    if (!rows) return; var x = Math.round(X(p, cx) - (rows[0].length - 1) / 2), y = Math.round(Y(p, cy) - (rows.length - 1) / 2);
    rows.forEach(function (r, j) { p.stamp(x + (lean ? Math.round(lean * (rows.length - 1 - j)) : 0), y + j, [r]); });
  }
  /* An ear of grain, its tip at (cx, y0), long: how many pairs of grains, leaning by lean; s its size. */
  function ear(m, B, cx, y0, lean, long, s) {
    var i; m.add(B, function (p) { limb(p, [[cx, y0], [cx - lean * long * 2.6 * s, y0 + long * 2.3 * s + 1]], 0.7 * s, 0.6 * s, 3); });
    for (i = long - 1; i >= 0; i--) (function (i) { [-1, 1].forEach(function (k) { m.add(B, function (p) { ball(p, cx - lean * i * 2.6 * s + k * 1.35 * s, y0 + 1.4 * s + i * 2.3 * s, 1.5 * s, 1.9 * s, k > 0 ? 0.8 : 0); }); }); })(i);
    m.add(B, function (p) { ball(p, cx + lean * 1.6 * s, y0 - 0.6 * s, 1.1 * s, 2 * s); });
  }
  /* A figure in the making: every part goes on with its own material and a thin line where it lies over another. d is how fine its details are, 1 to 3; s its stage, for the faces. */
  function model(stage) {
    var q = new G.Px(W, H);
    function add(stuff, paint, line, smooth) {
      var p = sheet(stage), s = STUFF[stuff], g = smooth ? null : GRAIN[stuff], x, y, c, i, edge = [], l = line === undefined ? s[1] : line, x0, x1, y0, y1;
      paint(p); if (p.x1 < 0) { spare.push(p); return; } x0 = Math.max(0, p.x0 - 1); x1 = Math.min(W - 1, p.x1 + 1); y0 = Math.max(0, p.y0 - 1); y1 = Math.min(H - 1, p.y1 + 1);
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
        i = y * W + x; c = p.d[i];
        if (c === '.') { if (l && q.d[i] !== '.' && (p.get(x + 1, y) !== '.' || p.get(x, y + 1) !== '.' || p.get(x - 1, y) !== '.' || p.get(x, y - 1) !== '.')) edge.push([i, p.get(x + 1, y) !== '.' || p.get(x, y + 1) !== '.' ? l[0] : l[1] || l[0]]); }
        else if (c >= '0' && c <= '6') { c = +c; if (g) c = g(c, x, y); p.d[i] = typeof c === 'string' ? c : s[0].charAt(G.clamp(c, 0, 6)); }
      }
      edge.forEach(function (e) { q.d[e[0]] = e[1]; });
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = y * W + x; if (p.d[i] !== '.') { q.d[i] = p.d[i]; p.d[i] = '.'; } }
      if (spare.length < 6) spare.push(p.none());
    }
    /* Real fire in a bowl, w wide and h high in the measure of the figure. It is laid on last, when the snow has fallen and after the dark line, and it burns: js/65-builds-1.js. */
    function burn(x, y, w, h) { var p = sheet(stage); m.fire = { x: X(p, x), y: Math.round(Y(p, y)), w: Math.max(5, w * p.wide), h: h * p.tall }; spare.push(p); }
    var m = { q: q, add: add, burn: burn, fire: null, d: TINY ? 1 : Math.min(3, stage + 1), s: stage }; return m;
  }

  /* ---- surfaces ---- */
  function bark(x, y) { var n = (x + Math.round(Math.sin(y * 0.4) * 1.1) + 40) % 5; return n === 0 && hash(x, y >> 2, 17) < 0.8 ? 2.3 : n === 1 ? -0.5 : n === 4 && hash(x, y >> 3, 18) < 0.4 ? 1 : 0; }
  function folds(n, from) { return function (x, y, u, v) { var k = Math.cos((u * 0.5 + 0.5) * n * TAU + Math.sin(v * 0.2) * 0.5); return v < from ? 0 : k > 0.72 ? 2 : k < -0.6 ? -0.5 : 0; }; }
  /* Combed hair on a round head, parted at `at` (-1..1), hanging lower the farther from the parting. */
  function hair(at, high, slope) { return function (x, y, a, b) { var d = a - at; return b > high + Math.abs(d) * slope ? null : strands(d, b); }; }
  function strands(a, b) { var k = Math.sin(a * 10 + b * 1.6); return k > 0.42 ? 2.5 : k < -0.7 ? 0.4 : 1.2; }

  /* Faces: for rough stone, for bronze, for the finest. */
  var CALM = [['6..6', '.66.'], ['66.66', '.....', '..4..', '.....', '..66.'], ['66..66', '...4..', '...4..', '......', '..66..'], ['6.6..6.6', '.6....6.', '....4...', '....4...', '...44...', '........', '..6666..']];
  var OPEN = [['6..6', '6..6'], ['6..6', '6..6', '....', '.66.'], ['6...6', '6...6', '.....', '6...6', '.666.'], ['66...66', '66...66', '66...66', '.......', '6.....6', '.66666.']];
  var SUNNY = [['66..66', '......', '.6..6.', '..66..'], ['6..6.6..6', '.66...66.', '....4....', '.6.....6.', '..66666..'], ['6...6..6...6', '.666.44.666.', '......4.....', '.....44.....', '............', '.6........6.', '..66666666..'], ['6....6...6....6', '66..66...66..66', '.6666..4..6666.', '.......4.......', '.......4.......', '......44.......', '...............', '.6...........6.', '.66.........66.', '..66666666666..', '....5555555....']];
  var SLEEPY = [['66.....', '....66.', '.......', '.66....'], ['66..66......', '.6666...6..6', '........6666', '....4.......', '.6..6.......', '..66........'], ['6....6..........', '66..66..........', '.6666.....6....6', '......4...66..66', '.....44....6666.', '................', '...6...6........', '...66666........'], ['6......6..............', '66....66..............', '.666666......6......6.', '..6666.......66....66.', '......4.......666666..', '......4........6666...', '.....44...............', '......................', '....6.....6...........', '....66...66...........', '.....66666............']];
  var BROWS = [['6..6'], ['66.66', '..4..'], ['66..66', '...4..', '...4..'], ['66...66', '.6...6.', '.......', '...4...', '...4...', '..44...']];

  /* ================================================================ the ten figures. A is their material, B what matters most in it, L leaves, hair and feathers */
  var FIG = {};
  FIG.tree = function (m, A, B, L) {
    var d = m.d;
    function ring(n, rx, ry, len, cy, wide) { for (var i = 0; i < n; i++) (function (t) { m.add(L, function (p) { leaf(p, 15.5 + Math.sin(t) * rx, cy - Math.cos(t) * ry, t, len, wide || 2.2); }); })(-2.15 + 4.3 * i / (n - 1)); }
    m.add(L, function (p) { ball(p, 15.5, 14, 9, 6, 2); });
    ring(d === 3 ? 11 : 9, 8.6, 6, 5.8, 14.5); ring(d === 3 ? 8 : 6, 5.2, 3.4, 6, 15); ring(d === 3 ? 4 : 3, 2, 1, 6, 16);
    [[-1, 10.5, 7.5], [1, 20.5, 23.5]].forEach(function (k) { m.add(A, function (p) {      // arms that are branches
      limb(p, [[k[1], 31], [k[2] - k[0], 29], [k[2] + k[0] * 2.2, 22]], 1.9, 1.2, function (x, y) { return (x + y * 2) % 7 < 2 ? 1.2 : 0; });
      limb(p, [[k[2] + k[0] * 2, 23], [k[2] + k[0] * 4, 18]], 1, 0.6); limb(p, [[k[2] + k[0] * 2, 23], [k[2] + k[0], 17]], 1, 0.6);
    }); });
    m.add(A, function (p) { tube(p, [[26, 12, 19], [29, 9, 22], [34, 9.5, 21.5], [39, 10, 21], [43, 8.5, 22.5], [46, 7, 24]], bark); });
    [[[11.5, 40.5], [9.5, 43.5], [6, 45], [2, 47]], [[19.5, 40.5], [21.5, 43.5], [25, 45], [29, 47]], [[13, 44], [11, 48]], [[18, 44], [20, 48]]].forEach(function (r) { m.add(A, function (p) { limb(p, r, 1.9, 0.9); }); });
    [[9.5, 28, 3.5], [21.5, 28, -3.5], [12.5, 29, 3.3], [18.5, 29, -3.3], [15.5, 29, 3.14]].forEach(function (l) { m.add(L, function (p) { leaf(p, l[0], l[1], l[2], 6, 2.3); }); });      // a cape of leaves
    m.add(A, function (p) { ball(p, 15.5, 21, 4.7, 5.4); mark(p, 15.5, 22.2, CALM[m.s]); }, undefined, true);
  };
  FIG.star = function (m, A, B, L) {
    var d = m.d;
    m.add(A, function (p) { tube(p, [[20, 14, 19], [24, 12, 21], [34, 12, 22], [45, 10, 25]], folds(3, 22)); });
    m.add(A, function (p) { tube(p, [[19, 14, 18], [22, 12, 20], [27, 13, 18], [32, 12, 18], [38, 11, 19], [45, 9, 21]], folds(3, 28)); });
    m.add(B, function (p) { tube(p, [[30, 12, 18], [31, 12, 18]]); if (d === 3) limb(p, [[17, 31], [18, 38]], 0.8, 0.7); });
    m.add(A, function (p) { limb(p, [[13, 23], [8, 19], [6, 11]], 1.8, 1.3); });
    m.add(A, function (p) { ball(p, 5.8, 9, 1.9, 1.9); limb(p, [[6.6, 9], [7.2, 3]], 0.75, 0.6); limb(p, [[7.4, 9.6], [9.2, 7.6]], 0.7, 0.6); if (d === 3) { limb(p, [[4.8, 8.6], [4.2, 6.8]], 0.7, 0.6); limb(p, [[5.6, 8.2], [5.2, 6.2]], 0.7, 0.6); } });      // it points with the whole arm
    m.add(A, function (p) { limb(p, [[19, 23], [22, 28], [17, 31]], 1.6, 1.2); });
    m.add(B, function (p) { star(p, 17, 12, 7.6, -0.2); });
  };
  FIG.moon = function (m, A, B, L) {                 // she sits on a stool and leans her cheek against a moon as tall as herself
    var h = L === 'patina' ? L : A, comb = hair(-0.3, -0.3, 0.65);
    m.add(A, function (p) { limb(p, [[23, 40], [25, 45.2]], 1.4, 1.1, 1); limb(p, [[14, 41], [13, 45.2]], 1.4, 1.1); });
    m.add(A, function (p) { tube(p, [[39, 11, 28], [41, 11, 28]], 0.8); });
    m.add(h, function (p) { limb(p, [[21, 12], [26, 17], [26.6, 25], [25, 32]], 3, 1.6, function (x, y, t, e) { return strands(e * 1.2, t * 3); }); });
    m.add(A, function (p) { ball(p, 19, 27.5, 7.6, 8.4); });
    m.add(A, function (p) { ball(p, 18, 36, 10, 6); tube(p, [[36, 6.5, 18], [40, 6, 17], [43, 5.5, 16]], folds(3, 37)); });
    m.add(A, function (p) { ball(p, 6.6, 44.2, 2.6, 1.6); ball(p, 11.6, 44.2, 2.6, 1.6); });
    m.add(B, function (p) { crescent(p, 11, 22.5, 10.6, 5, -2, 8.6); });
    m.add(A, function (p) { ball(p, 16.6, 14.6, 5, 5.4); mark(p, 15.4, 15.8, CALM[m.s]); }, undefined, true);
    m.add(h, function (p) { ball(p, 17.4, 13.6, 5.8, 5.8, comb); });
    m.add(A, function (p) { limb(p, [[21, 23.6], [16, 29], [6.4, 29.4]], 2.1, 1.5); });
  };
  FIG.sun = function (m, A, B, L) {
    var n = 4, i;
    m.add(A, function (p) { tube(p, [[27, 12, 19], [45, 11, 20]], function (x, y, u) { return Math.abs(Math.sin(u * 7)) < 0.25 ? 1.2 : 0; }); });
    m.add(B, function (p) { tube(p, [[31, 11, 20], [32, 11, 20]]); tube(p, [[41, 10, 21], [42, 10, 21]]); });
    for (i = -n; i <= n; i++) (function (i) { m.add(B, function (p) { ray(p, 15.5, 16.5, 9.2, 8.6, i * 0.49, i % 2 ? 3.8 : 5.4, 2.7); }); })(i);
    m.add(B, function (p) { ball(p, 15.5, 16.5, 9.7, 9); });
    m.add(A, function (p) { ball(p, 15.5, 16.5, 8.8, 8.1); mark(p, 15.5, 17.4, SUNNY[m.s]); }, undefined, true);
    m.add(A, function (p) { tube(p, [[24, 6, 25], [26, 8, 23], [28, 12, 19]]); });
  };
  FIG.river = function (m, A, B, L) {
    [[[16, 15], [19, 23], [21, 31], [24.5, 36], [28.4, 35], [28.4, 31.5]], [[17, 11], [21, 16], [21, 23], [23.5, 28], [27.4, 28], [28.4, 24.5]], [[14, 7], [19, 7], [23, 11], [23.6, 16], [26.4, 19], [28.4, 15.5]]].forEach(function (h) { m.add(L, function (p) { limb(p, h, 2.6, 1, function (x, y, t, e) { return e < 0.3 ? 1.6 : 0; }); }); });      // hair that runs like water and curls like waves
    m.add(L, function (p) { limb(p, [[20, 43], [25, 44.6], [29, 42]], 2, 0.9); limb(p, [[12, 43], [6, 44.6], [2.4, 42]], 2, 0.9); });
    m.add(A, function (p) { tube(p, [[19, 12.5, 16.5], [22, 10, 19.5], [28, 12, 19], [33, 10.5, 20], [39, 10, 21.5], [45, 7, 24.5]], function (x, y, u, v) { return v > 31 ? (Math.sin((v + Math.sin(x * 0.4) * 1.5) * 1.5) > 0.45 ? 1.5 : -0.2) : 0; }); });
    m.add(A, function (p) { ball(p, 13.5, 13, 4.7, 5.1); mark(p, 12.6, 14.2, CALM[m.s]); }, undefined, true);
    m.add(L, function (p) { limb(p, [[13.5, 8], [17.5, 10], [18.5, 15]], 1.8, 1.2, 0.6); limb(p, [[13.5, 8], [9.5, 9], [8.5, 12]], 1.4, 0.8, 0.6); });
    m.add(A, function (p) { limb(p, [[19, 22.5], [21.4, 28], [16, 31.5], [9, 32]], 1.7, 1.3); });
    fish(m, B, 6.2, 25, 1);
    m.add(A, function (p) { limb(p, [[11.4, 22.5], [11.8, 27], [6.4, 28]], 1.7, 1.2); });
  };
  /* A fish on its tail, looking up. */
  function fish(m, B, x, y, k) {
    var big = m.d === 3 && k > 0.8;
    m.add(B, function (p) { leaf(p, x + 0.4 * k, y + 6 * k, 3.75, 7 * k, 2 * k, 1); leaf(p, x + 0.4 * k, y + 6 * k, 2.5, 7 * k, 2 * k, 1.6); if (k > 0.8) leaf(p, x - 2, y + 3, -0.7, 5, 1.6, 0.6); });
    m.add(B, function (p) { ball(p, x, y - 0.5, 3.9 * k, 8.6 * k, function (px, py, a, b) { return Math.abs(b + 0.42 - a * a * 0.25) < (big ? 0.07 : 0.1) ? 2.6 : b > -0.3 && k > 0.5 && (px + (py & 1) * 2) % 4 === 0 ? 1.3 : 0; }); mark(p, x - k, y - 5.6 * k, big ? ['.X', 'kk', 'kk'] : ['k']); });
  }
  FIG.flame = function (m, A, B, L) {
    m.add(A, function (p) { limb(p, [[10, 34], [6, 28], [7.5, 21]], 2, 1.5); limb(p, [[21, 34], [25, 28], [23.5, 21]], 2, 1.5); });
    m.add(A, function (p) { tube(p, [[31, 12, 19], [34, 10, 21], [38, 10, 21], [45, 8, 23]], folds(4, 38)); });
    m.add(B, function (p) { tube(p, [[37, 10, 21], [38, 10, 21]]); });
    m.add(A, function (p) { ball(p, 15.5, 28.5, 5.8, 5.6, function (x, y, a, b) { return strands(a, b) * 0.7 + 0.4; }); });
    m.add(A, function (p) { ball(p, 15.5, 29.4, 4.4, 4.1); mark(p, 15.5, 29.6, OPEN[m.s === 3 ? 2 : m.s === 2 ? 1 : 0]); }, undefined, true);
    m.add(B, function (p) { bowl(p, 15.5, 17, 10.5, 6.4); });
    m.burn(15.5, 17, 15, 14);
  };
  FIG.hand = function (m, A, B, L) {
    m.add(A, function (p) { tube(p, [[35, 10, 20], [39, 11, 20], [45, 9, 22]]); });
    [[[[20.5, 26], [22.5, 19], [23.8, 14]], 2, 1.7], [[[17.5, 25], [18.5, 15], [19, 9]], 2.1, 1.8], [[[14, 25], [14, 14], [14, 7]], 2.2, 1.9], [[[10.5, 26], [9.5, 17], [8.7, 11]], 2.1, 1.8]].forEach(function (f) { m.add(A, function (p) { limb(p, f[0], f[1], f[2], function (x, y, t, e) { return Math.abs(t - 0.52) < 0.04 ? 1.4 : 0; }); }); });
    m.add(A, function (p) { ball(p, 15.3, 29.5, 7.4, 8); limb(p, [[10, 33], [5, 28], [3.4, 22]], 2.6, 1.8); });
    palm(m, B, 15.4, 30, 0.46); m.add(B, function (p) { tube(p, [[40, 10, 21], [42, 10, 21]]); });
    [[-1, 11], [1, 20]].forEach(function (k) { m.add(L, function (p) { leaf(p, k[1], 46.4, k[0] * 1.05, 8, 2.2); }); });
  };
  /* A small hand, laid on something or held up. */
  function palm(m, B, x, y, k) { m.add(B, function (p) { [[-4.6, -7, -4.2], [-1.4, -10, -1.3], [1.8, -9.4, 1.5], [4.8, -6, 4]].forEach(function (f) { limb(p, [[x + f[2] * k * 0.8, y], [x + f[0] * k, y + f[1] * k]], 1.5 * k, 1.3 * k); }); limb(p, [[x - 3 * k, y + 3 * k], [x - 8 * k, y - 1.5 * k]], 1.6 * k, 1.3 * k); ball(p, x, y + 1.6 * k, 5.4 * k, 5 * k); }); }
  FIG.dream = function (m, A, B, L) {                // a great head asleep on a striped pillow, and a moth that came down on it
    var h = L === 'patina' ? L : A;
    m.add(A, function (p) { tube(p, [[42, 6, 25], [45, 5, 26]], 1); });
    m.add(A, function (p) { limb(p, [[5.6, 38.6], [25.4, 38.6]], 3.8, 3.8, function (x) { return x % 6 < 2 ? 1.3 : 0; }); });
    [2.2, 28.8].forEach(function (x) { m.add(B, function (p) { limb(p, [[x, 38], [x, 42]], 1.3, 1); }); });
    m.add(h, function (p) { limb(p, [[23.6, 22], [26.6, 27], [26, 33], [27.4, 38], [26.6, 44.5]], 3, 1.2, function (x, y, t, e) { return e < 0.35 ? 2.4 : 1.1; }); });
    m.add(A, function (p) { ball(p, 15.2, 28, 10, 9.4); mark(p, 14.6, 30.4, SLEEPY[m.s]); }, undefined, true);
    m.add(h, function (p) { ball(p, 15.4, 26.8, 10.6, 10.2, hair(-0.2, -0.56, 0.5)); });
    moth(m, B, 15.5, 13, 1);
  };
  /* A moth, or a butterfly, its wings open; k is its size. */
  function moth(m, B, x, y, k) {
    m.add(B, function (p) {
      limb(p, [[x + 1.5 * k, y + 1 * k], [x + 7.5 * k, y - 4 * k]], 2 * k, 3.6 * k); limb(p, [[x - 1.5 * k, y + 1 * k], [x - 7.5 * k, y - 4 * k]], 2 * k, 3.6 * k); limb(p, [[x + 1.5 * k, y + 2 * k], [x + 5.5 * k, y + 3 * k]], 1.5 * k, 2.4 * k); limb(p, [[x - 1.5 * k, y + 2 * k], [x - 5.5 * k, y + 3 * k]], 1.5 * k, 2.4 * k);
      if (k > 0.8 && m.d === 3) [-7.4, 7.4].forEach(function (u) { var a = Math.round(X(p, x + u)), b = Math.round(Y(p, y - 4)); p.rect(a - 1, b - 1, 3, 3, '5').set(a, b, '0'); });
    });
    m.add(B, function (p) { limb(p, [[x, y - 4 * k], [x, y + 5 * k]], 1.4 * k, 1.1 * k, 1); if (k > 0.5) { limb(p, [[x - 0.5 * k, y - 5 * k], [x - 3.5 * k, y - 8 * k]], 0.5 * k, 0.5 * k, 2); limb(p, [[x + 0.5 * k, y - 5 * k], [x + 3.5 * k, y - 8 * k]], 0.5 * k, 0.5 * k, 2); } });
  }
  FIG.grain = function (m, A, B, L) {
    var d = m.d;
    function stalks(x) { var k = (x + 40) % 4; return k === 0 ? 2.6 : k === 1 ? -0.6 : k === 2 ? 0.2 : 0.8; }
    [[4.6, 9.4, -0.62], [26.4, 9.4, 0.62], [9.4, 5, -0.36], [21.6, 5, 0.36], [15.5, 3.2, 0]].forEach(function (e) { ear(m, B, e[0], e[1], e[2], d === 3 ? 5 : 4, 1); });
    m.add(B, function (p) { tube(p, [[33, 12.5, 18.5], [36, 10, 21], [41, 6, 25], [46, 3.5, 27.5]], stalks); var low = Math.round(Y(p, 46)); for (var x = 0; x < W; x++) for (var y = low - 1; y <= low; y++) if (p.get(x, y) !== '.' && hash(x, y, 8) < 0.42) p.set(x, y, '.'); });
    m.add(A, function (p) { tube(p, [[24, 13, 18], [27, 9.5, 21.5], [31, 11, 20], [34, 12, 19]]); });
    m.add(A, function (p) { ball(p, 15.5, 20.5, 5, 5.2); mark(p, 15.5, 21.6, OPEN[m.s]); }, undefined, true);
    m.add(A, function (p) { tube(p, [[33, 11, 20], [34, 11, 20]], 0.5); limb(p, [[17, 34], [19, 39]], 1, 0.8, 1); limb(p, [[15, 34], [13, 38]], 1, 0.8); });
    m.add(B, function (p) { ball(p, 15.5, 29, 4.4, 3.4, function (x, y) { return (x + y) % 5 === 0 && y < Y(p, 28.6) ? 1.6 : 0; }); });
    m.add(A, function (p) { limb(p, [[10, 27], [8, 31], [13, 32]], 1.8, 1.3); limb(p, [[21, 27], [23, 31], [18, 32]], 1.8, 1.3); });
  };
  FIG.bird = function (m, A, B, L) {
    function feathers(list) { list.forEach(function (f) { m.add(L, function (p) { leaf(p, f[0], f[1], f[2], f[3], 1.9); }); }); }
    m.add(A, function (p) { tube(p, [[32, 13, 18], [45, 11, 20]], bark); });
    m.add(A, function (p) { limb(p, [[12, 41], [8, 39], [6, 35]], 1.5, 1); }); m.add(L === A ? B : L, function (p) { leaf(p, 6, 36, -0.4, 5, 1.7); });
    feathers([[8, 7, 0.1, 5], [8.5, 9, 0.45, 7], [9, 12, 0.75, 8], [11, 16, 1, 8]]); m.add(A, function (p) { limb(p, [[13, 21], [9, 14], [8, 5]], 2.4, 1.1, function (x, y, t, e) { return m.d === 3 && Math.sin(t * 26) > 0.6 ? 0.9 : 0; }); });
    m.add(L, function (p) { leaf(p, 18, 26, 1.8, 12, 1.9); }); m.add(L, function (p) { leaf(p, 18, 27, 2.1, 11, 1.9); });
    m.add(A, function (p) { ball(p, 14.5, 25.5, 6.8, 5.8, function (x, y, a, b) { return b > -0.1 && a < 0.5 && (x + (y >> 1) * 2) % 5 === 0 && y % 2 ? 1.2 : 0; }); });
    m.add(A, function (p) { ball(p, 9.5, 20, 4.6, 4.6); }, undefined, true);
    m.add(B, function (p) { leaf(p, 6.8, 20.2, -1.75, 5.4, 1.7); });
    m.add(B, function (p) { [[9.6, 16, 9.4, 12.4], [11.2, 16.2, 13, 12.2], [12.6, 17.4, 16.6, 14.6]].forEach(function (c) { limb(p, [[c[0], c[1]], [c[2], c[3]]], 0.75, 0.55, 2); }); });
    m.add(A, function (p) { mark(p, 8, 19, m.s === 3 ? ['.00', '66.', '66.', '66.'] : m.s === 2 ? ['.0', '66', '66'] : ['6', '6']); }, '');
    feathers([[24, 8, 0.75, 6], [22.5, 10, 1.05, 7.5], [21, 12, 1.35, 8], [19.5, 15, 1.6, 8], [18, 18, 1.85, 7.5], [17, 21, 2.05, 6.5]]); m.add(A, function (p) { limb(p, [[16, 23], [19, 15], [25, 7]], 2.4, 1.1, function (x, y, t) { return m.d === 3 && Math.sin(t * 26) > 0.6 ? 0.9 : 0; }); });
    m.add(B, function (p) { [[12.6, 30], [16, 30]].forEach(function (c) { limb(p, [[c[0], c[1]], [c[0], 32.6]], 0.7, 0.8); limb(p, [[c[0] - 1, 33], [c[0] + 0.8, 33]], 0.7, 0.6); }); });
  };

  /* ================================================================ the woman or the man who began it, with the sign of what they believed; k: how large the sign is */
  function sign(m, A, B, L, theme, x, y, o, k) {
    k = k || 1;
    if (theme === 'tree') {
      m.add(A, function (p) { limb(p, [[x, y - 2 * k], [x, y + 7 * k]], 0.8, 0.8, 1); });
      [[1.5, 5, -1.3], [1.5, 5, 1.3], [1.5, 0.5, -0.95], [1.5, 0.5, 0.95], [0, -0.5, 0]].slice(k < 0.6 ? 2 : 0).forEach(function (l) { m.add(L, function (p) { leaf(p, x, y + l[1] * k, l[2], 5.8 * k, 2 * k); }); });
    } else if (theme === 'star') m.add(B, function (p) { star(p, x, y, 6.2 * k, -0.15); });
    else if (theme === 'moon') m.add(B, function (p) { crescent(p, x, y, 6 * k, 2.4 * k, -2.8 * k, 4.9 * k); });
    else if (theme === 'sun') { m.add(B, function (p) { for (var i = 0; i < 8; i++) { var t = i * Math.PI / 4 + 0.2, z = p.wide / p.tall; limb(p, [[x + Math.sin(t) * 3.4 * k, y - Math.cos(t) * 3.4 * k * z], [x + Math.sin(t) * 5.9 * k, y - Math.cos(t) * 5.9 * k * z]], k, 0.7 * k, i > 1 && i < 6 ? 2 : 0); } }); m.add(B, function (p) { ball(p, x, y, 3.7 * k, 3.7 * k * p.wide / p.tall); if (m.s === 3) mark(p, x, y, ['6.6', '...', '666']); }); }
    else if (theme === 'flame') { m.add(B, function (p) { bowl(p, x, y + 2 * k, 5.2 * k, 5 * k); }); m.burn(x, y + 2 * k, 8 * k, 10 * k); }
    else if (theme === 'grain') { [-1, 1].forEach(function (s) { m.add(B, function (p) { leaf(p, x, y + 6.5 * k, s * 0.75, 6.5 * k, 1.3 * k, 1.4); }); }); ear(m, B, x, y - 5.4 * k, 0, 4, 0.9 * k); }
    else if (theme === 'river') fish(m, B, x, y - 0.5 * k, 0.74 * k);
    else if (theme === 'bird') {
      m.add(B, function (p) { leaf(p, x + 2 * k, y + 3.5 * k, 1.25, 6 * k, 1.5 * k, 1); }); m.add(B, function (p) { ball(p, x + 0.8 * k, y + 3.4 * k, 3.8 * k, 3 * k); });
      m.add(B, function (p) { ball(p, x - 2.6 * k, y + 0.4 * k, 2.5 * k, 2.6 * k); leaf(p, x - 4 * k, y + 0.8 * k, -1.7, 3.4 * k, 0.9 * k); mark(p, x - 3 * k, y, ['k']); }); m.add(B, function (p) { leaf(p, x + 0.6 * k, y + 4 * k, 0.32, 9 * k, 2.6 * k); });
    } else if (theme === 'dream') moth(m, B, x, y + 1.6 * k, 0.6 * k); else palm(m, B, x, y + 2.6 * k, 0.66 * k);
  }
  /* A head in its hair, the face a little turned to what the hand holds up. */
  function head(m, A, h, x, y, rx, ry, dy, face) {
    m.add(h, function (p) { ball(p, 18.7, 14, 6, 6.3, function (px, py, a, b) { return strands(a + 0.2, b); }); });
    m.add(A, function (p) { ball(p, x, y, rx, ry); mark(p, x - 0.4, y + dy, face); }, undefined, true);
  }
  var WHO = {};
  WHO.f = function (m, A, B, L, o, theme) {
    var h = L === 'patina' ? L : A;
    m.add(A, function (p) { ball(p, 16, 44.2, 2.2, 1.7); ball(p, 21.5, 44.2, 2.2, 1.7); });
    m.add(A, function (p) { limb(p, [[23.5, 25], [27.6, 29.5], [23.5, 33]], 1.8, 1.4); });                                 // a hand on her hip
    m.add(A, function (p) { tube(p, [[21, 15, 22], [24, 12.5, 24.5], [31, 14, 23], [35, 13, 24], [43, 10, 27]], folds(4, 34)); });
    m.add(B, function (p) { tube(p, [[32, 13.5, 23.5], [33, 13.5, 23.5]]); if (m.s === 3) tube(p, [[42, 10.4, 26.6], [42.4, 10.3, 26.7]]); });
    m.add(A, function (p) { tube(p, [[34, 15.5, 21], [41, 14.5, 22]], folds(1.5, 35)); });
    head(m, A, h, 17.4, 15.4, 4.6, 5, 1, CALM[m.s]);
    m.add(h, function (p) { limb(p, [[23.6, 14], [24.2, 19], [22.6, 24], [22.8, 29]], 1.9, 1.3, function (x, y) { return y % 4 === 0 ? 2.8 : y % 4 === 2 ? 0.4 : 1; }); });      // a braid
    m.add(B, function (p) { ball(p, 22.8, 29.6, 1.3, 1.3); });
    m.add(A, function (p) { limb(p, [[13.5, 25.5], [9, 27.5], [6.4, 21]], 1.9, 1.4); });
    sign(m, A, B, L, theme, 6.3, 12.5, o);
  };
  WHO.m = function (m, A, B, L, o, theme) {
    m.add(A, function (p) { limb(p, [[24, 25], [27.8, 30], [24, 33]], 1.9, 1.5); });
    m.add(A, function (p) { tube(p, [[35, 14, 18], [43, 14, 17.5]]); tube(p, [[35, 19.5, 23.5], [43, 19.5, 23]], 0.5); });
    m.add(A, function (p) { ball(p, 15.2, 43.8, 2.6, 2.1, 0.8); ball(p, 21.6, 43.8, 2.6, 2.1, 1.2); });                            // boots
    m.add(A, function (p) { tube(p, [[21, 14.5, 22.5], [24, 12, 25], [32, 13.5, 23.5], [38, 12, 25]], folds(3, 34)); box(p, 18, 22, 0.8, 4, '5'); });
    m.add(B, function (p) { tube(p, [[32, 13, 24], [33, 13, 24]]); if (m.s === 3) { limb(p, [[18.4, 33.6], [17.4, 38]], 0.8, 0.7); tube(p, [[37.4, 12.1, 24.9], [38, 12, 25]]); } });
    head(m, A, A, 16.8, 14.6, 4.8, 4.6, m.s === 3 ? -0.4 : 0, BROWS[m.s]);
    m.add(A, function (p) { ball(p, 17, 18.2, 4.9, 4, function (x, y, a, b) { return b < -0.3 + 0.35 * Math.cos(a * 7) ? null : strands(a, b); }); });      // a beard
    m.add(A, function (p) { limb(p, [[13.5, 25.5], [9, 27.5], [6.4, 21]], 2, 1.5); });
    sign(m, A, B, L, theme, 6.3, 12.5, o);
  };

  /* ================================================================ the first ones, small and clumsy, in whatever was lying about. Their feet stand on row 54 */
  var SMALL = {
    tree: function (m, o) {                          // a forked branch with a face, and leaves tied on
      var g = 'leaf' + o.season;
      m.add('wood', function (p) { limb(p, [[14.5, 50], [11, 53.4]], 1.2, 0.7); limb(p, [[16.5, 50], [20, 53.4]], 1.2, 0.7); });
      m.add('wood', function (p) { limb(p, [[14.5, 46], [11, 43], [9.8, 40.5]], 1, 0.7); limb(p, [[16.5, 46], [20, 43], [21.2, 40.5]], 1, 0.7); });
      m.add('wood', function (p) { tube(p, [[46, 14, 17], [49, 13.6, 17.4], [53.6, 13.5, 17.5]], bark); });
      [[12.5, 42, -0.5], [18.5, 42, 0.5], [15.5, 42, 0], [9.5, 43.5, -1.5], [21.5, 43.5, 1.5], [9.8, 41.5, -0.6], [21.2, 41.5, 0.6]].forEach(function (l) { m.add(g, function (p) { leaf(p, l[0], l[1], l[2], 4, 1.4); }); });
      m.add('wood', function (p) { ball(p, 15.5, 46, 2.9, 3); mark(p, 15.5, 46.5, TINY ? ['6..6', '....', '.66.'] : ['6...6', '6...6', '.....', '.666.']); }, undefined, true);
      m.add('straw', function (p) { tube(p, [[49.2, 13.4, 17.6], [49.8, 13.4, 17.6]]); });
    },
    star: function (m) {                             // a bone in a scrap of hide, and a star on top of it
      m.add('bone', function (p) { tube(p, [[45, 15, 16], [53.6, 15, 16]]); });
      m.add('hide', function (p) { tube(p, [[47, 14, 17], [49, 13.6, 17.4], [52, 12, 19]], folds(2, 49)); box(p, 14, 49, 4, 0.8, 'E'); });
      m.add('bone', function (p) { star(p, 15.5, 43.4, 4.9, -0.14); if (!TINY) mark(p, 15.4, 43.8, ['6..6', '....', '.66.']); });
    },
    moon: function (m) {                             // a lump of clay with a moon of bone to lean on
      m.add('clay', function (p) { ball(p, 17.4, 48.4, 4.6, 3.8); });
      m.add('hide', function (p) { limb(p, [[18.6, 41], [20.6, 44], [20.4, 47.6]], 1.5, 1, 1); });
      m.add('bone', function (p) { crescent(p, 12.6, 46, 5.2, 2.6, -0.8, 4.2); });
      m.add('clay', function (p) { ball(p, 16.4, 42.6, 2.9, 2.8); mark(p, 15.8, 43.2, TINY ? ['6.6'] : ['66.66', '.....', '..6..']); }, undefined, true);
      m.add('hide', function (p) { ball(p, 17, 41.8, 3.1, 2.7, hair(-0.2, -0.2, 0.7)); });
      m.add('clay', function (p) { limb(p, [[17, 47], [14, 48.6], [10.4, 48.2]], 0.9, 0.8); });
    },
    sun: function (m) {                              // a lump of clay with twigs in it
      m.add('wood', function (p) { tube(p, [[47, 15, 16], [53.6, 15, 16]], bark); });
      [-2, -1.33, -0.66, 0, 0.66, 1.33, 2].forEach(function (t) { m.add('wood', function (p) { limb(p, [[15.5 + Math.sin(t) * 3, 45 - Math.cos(t) * 3], [15.5 + Math.sin(t) * 6.2, 45 - Math.cos(t) * 5.8]], 0.7, 0.6, t > 0.7 ? 2 : 0); }); });
      m.add('clay', function (p) { ball(p, 15.5, 45, 4.4, 3.9); mark(p, 15.5, 45.5, TINY ? ['66..66', '......', '.6..6.', '..66..'] : ['66...66', '66...66', '.......', '6.....6', '.66666.']); }, undefined, true);
    },
    river: function (m) {                            // a peg of driftwood with blue reed for hair, and a fish of bone
      m.add('blue', function (p) { limb(p, [[14, 41], [18, 41.4], [19.4, 44.4], [19, 47.4], [21.4, 50], [24, 48.4]], 1.6, 0.8, function (x, y, t, e) { return e < 0.35 ? 1.4 : 0; }); });
      m.add('wood', function (p) { tube(p, [[45, 13, 17], [48, 12.6, 17.6], [51, 11.6, 18.6]], function (x, y, u, v) { return v > 48 && (x + (y & 1) * 2) % 5 === 0 ? 1.6 : 0; }); }, undefined, true);
      m.add('wood', function (p) { ball(p, 14.6, 43.4, 3, 2.9); mark(p, 14, 43.8, TINY ? ['6.6'] : ['66.66', '.....', '..66.']); }, undefined, true);
      m.add('blue', function (p) { limb(p, [[12, 42], [13.6, 40.4], [17, 41.4]], 1.1, 1.1); }); fish(m, 'bone', 10.4, 47.4, 0.36);
    },
    flame: function (m) {
      m.add('clay', function (p) { limb(p, [[13, 49.5], [11.4, 47], [12.4, 44]], 1, 0.8); limb(p, [[18, 49.5], [19.6, 47], [18.6, 44]], 1, 0.8); });
      m.add('clay', function (p) { tube(p, [[47, 14, 17], [51, 12, 19]], folds(2, 48)); });
      m.add('clay', function (p) { ball(p, 15.5, 46.6, 2.5, 2.4); mark(p, 15.5, 46.8, TINY ? ['6.6'] : ['6..6', '....', '.66.']); }, undefined, true);
      m.add('clay', function (p) { bowl(p, 15.5, 42, 4.9, 2.9); }); m.burn(15.5, 42, 6.4, TINY ? 4 : 6);
    },
    hand: function (m) {
      m.add('clay', function (p) { tube(p, [[50, 13.6, 17.4], [53.6, 13, 18]]); });
      [[[18.4, 47], [19.6, 43.6]], [[16.8, 46], [17.3, 41.6]], [[14.7, 46], [14.6, 41]], [[12.8, 47], [12, 42.6]]].forEach(function (f) { m.add('clay', function (p) { limb(p, f, 1.2, 1); }); });
      m.add('clay', function (p) { ball(p, 15.6, 48.6, 3.8, 3.4); limb(p, [[13, 50], [10, 47.4], [9.4, 45.8]], 1.2, 0.9); mark(p, 15.6, 49, TINY ? ['q.q', 'qqq', 'qqq'] : ['q.q..', 'q.q.q', 'qqqqq', 'rqqqq', '.qqq.']); });
    },
    dream: function (m) {                            // a sleeper of clay on a pillow of moss, and a winged seed that came down on it
      m.add('leaf1', function (p) { ball(p, 15.5, 50, 7, 2.2, function (x, y) { return hash(x, y, 4) < 0.3 ? 1.5 : 0; }); });
      m.add('straw', function (p) { ball(p, 16.2, 46.2, 5.2, 4, function (x, y) { return x % 3 ? 1.4 : 0.2; }); limb(p, [[20.4, 46], [21.4, 49], [22.4, 51]], 1.2, 0.8, 1.4); });
      m.add('clay', function (p) { ball(p, 15, 47.2, 4.7, 3.7); mark(p, 14.8, 48, SLEEPY[TINY ? 0 : 1]); }, undefined, true);
      m.add('bone', function (p) { leaf(p, 15.5, 42.4, -1, 6, 1.4); leaf(p, 15.5, 42.4, 1, 6, 1.4); box(p, 15, 41, 1.6, 2, 'c'); });
    },
    grain: function (m) {                            // a doll of straw
      [[11, 39.4, -0.4], [15.5, 37.6, 0], [20, 39.4, 0.4]].forEach(function (e) { ear(m, 'gold', e[0], e[1], e[2], 3, 0.62); });
      m.add('straw', function (p) { limb(p, [[13.5, 47], [10.5, 49.5]], 1.1, 0.8); limb(p, [[17.5, 47], [20.5, 49.5]], 1.1, 0.8, 1); });
      m.add('straw', function (p) { tube(p, [[46, 13.6, 17.4], [48, 14.6, 16.4], [51, 12, 19], [53.6, 11, 20]], function (x) { return x % 3 ? 0.8 : -0.4; }); });
      m.add('straw', function (p) { ball(p, 15.5, 44.4, 2.6, 2.5); mark(p, 15.5, 44.6, TINY ? ['6..6'] : ['6...6', '6...6']); }, undefined, true);
      m.add('red', function (p) { box(p, 13.8, 48, 3.8, 0.9, '3'); box(p, 16.6, 48.8, 0.8, 2, '3'); }, '');
    },
    bird: function (m) {                             // whittled, with real feathers for wings
      m.add('wood', function (p) { tube(p, [[48, 15, 16], [53.6, 15, 16]]); limb(p, [[16, 52], [19, 49.5]], 0.7, 0.6); });
      m.add('bone', function (p) { leaf(p, 14, 46, -0.4, 6.4, 1.5); }); m.add('drift', function (p) { leaf(p, 17, 47, 1.85, 5, 1.3); });
      m.add('wood', function (p) { ball(p, 15.2, 46.6, 3.6, 2.4); });
      m.add('wood', function (p) { ball(p, 12, 44.6, 2.2, 2.1); mark(p, 11.2, 44.2, TINY ? ['a'] : ['aa', 'aa']); box(p, 9, 44.2, 1.4, 1.2, 'v'); }, undefined, true);
      m.add('bone', function (p) { leaf(p, 16, 46.6, 0.7, 7.6, 1.6); });
    }
  };
  SMALL.f = SMALL.m = function (m, o, theme, who) {
    if (who === 'f') m.add('wood', function (p) { tube(p, [[47, 14.4, 18.6], [49, 14.2, 18.8], [51, 12.6, 20.4]], bark); });
    else m.add('wood', function (p) { tube(p, [[47, 13.8, 19.2], [50, 14, 19], [51, 14, 19]]); box(p, 16, 50.4, 1, 1, '6'); box(p, 14, 49, 5.4, 0.8, 'E'); });
    if (who === 'f') m.add('hide', function (p) { limb(p, [[18.6, 43], [20.4, 45], [20, 49]], 1, 0.8, 2); });
    m.add('wood', function (p) { ball(p, 16.5, 44, 3, 2.9); mark(p, 16, 44.5, TINY ? ['6.6'] : ['6..6', '6..6']); if (who === 'm') { box(p, 15, 45.8, 3, 0.9, '5'); box(p, 15.7, 46.6, 1.4, 0.9, '5'); } }, undefined, true);
    m.add('hide', function (p) { ball(p, 16.6, 43.2, 3.5, 3.1, who === 'f' ? hair(-0.2, -0.35, 0.7) : function (x, y, a, b) { return b > -0.35 ? null : 1; }); }, undefined, true);
    m.add('wood', function (p) { limb(p, [[14.4, 48.4], [11.6, 48.4], [10.6, 46]], 0.9, 0.7); });
    sign(m, 'wood', theme === 'river' ? 'blue' : theme === 'hand' ? 'red' : theme === 'sun' || theme === 'grain' ? 'gold' : theme === 'flame' ? 'clay' : 'bone', 'leaf' + o.season, theme, 9.8, 42.6, o, 0.42);
  };

  /* ================================================================ what they stand on */
  /* The band that is cut into the plinth of a bronze, eight wide and four high: what the people of that faith would think of first. */
  var BAND = {
    tree: ['.##...##', '####.###', '.##.###.', '..#..#..'], star: ['#.....#.', '...#....', '.#....#.', '....#...'], moon: ['.##..##.', '##..####', '##..####', '.##..##.'], sun: ['...##...', '.######.', '.######.', '########'],
    river: ['..##....', '.#..#..#', '#....##.', '........'], flame: ['..#...#.', '.##..##.', '.###.###', '.##..##.'], hand: ['#.#.....', '###.#.#.', '.#..###.', '.....#..'], dream: ['........', '#...#...', '.###..##', '........'],
    grain: ['#...#...', '##.##...', '.###..#.', '..#..###'], bird: ['#...#...', '.#.#....', '..#..#.#', '......#.']
  };
  function grass(px, x0, x1, y, o) {                 // blades that stand in front of a foot, a few of them move
    var c = [['j', 'i', 'h'], ['j', 'i', 'g'], ['e', 'd', 'h'], ['w', '1', '2']][o.season] || ['i', 'h', 'g'], by = [0, 0, 0, 1, 1, 1, 0, 0][(o.frame || 0) >> 1 & 7];
    for (var x = x0; x <= x1; x++) { var r = hash(x, y, 21), n = r < 0.2 ? 4 : r < 0.42 ? 3 : r < 0.72 ? 2 : r < 0.86 ? 1 : 0; for (var j = 0; j < n; j++) px.set(x + (j > 1 && r < 0.3 ? by : 0), y - j, c[j === n - 1 && n > 2 ? 0 : j ? 1 : 2]); }
  }
  function base(o, stage, theme, ground) {
    var m = model(3), low = H - 2;
    if (stage === 3) {
      [[11, 34, 68], [7, 38, 73], [3, 42, 78]].forEach(function (s, k) {
        m.add('white', function (p) { p.rect(s[0], s[2], s[1] - s[0] + 1, 2, '0').rect(s[0], s[2] + 1, s[1] - s[0] + 1, 1, '3'); area(p, s[0], s[2] + 2, s[1] - s[0] + 1, 3, function (x, y) { return step(3 + (x - s[0]) / (s[1] - s[0]) * 1.8 + (y === s[2] + 4 ? 0.8 : 0) + ((x + k * 5) % 13 === 0 ? 1 : 0)); }); });
      });
      m.add('gold', function (p) { p.rect(11, 71, 24, 1, '2').rect(11, 71, 8, 1, '1').rect(28, 71, 7, 1, '4'); [9, 36].forEach(function (x) { p.rect(x, 75, 1, 2, '2'); }); }, '');
    } else if (stage === 2) {
      m.add('stone', function (p) {
        area(p, 6, 68, 34, low - 67, function (x, y) {
          var a = Math.abs(x - 22.5), j = y - 68, w = j < 2 ? 15 : j < 3 ? 13.5 : j < 11 ? 12 : j < 12 ? 13.5 : 15.6, s = x > 30 ? 1 : x < 13 ? -0.4 : 0; if (a > w) return null;
          if (j > 4 && j < 9 && BAND[theme][j - 5].charAt((x - 11) & 7) === '#') return step(4.4 + s * 0.6);
          return step((j === 0 || j === 11 || j === 12 ? 0.6 : j === 2 || j === 14 ? 3.6 : j === 4 || j === 9 ? 3 : 1.8) + s);
        });
      }, undefined, true);
    } else if (stage === 1) {
      m.add('stone', function (p) {
        area(p, 9, 67, 27, low - 66, function (x, y) { var i = x - 9, u = (x - 22.5) / 13.4, top = 68 + (Math.abs(u) > 0.8 ? 2 : 0) + Math.round(hash(i >> 2, 1, 6) * 1.6), l = -u * 1.4 - (y - 74) * 0.12, chip = (i < 2 && y > 80) || (i > 24 && (y < 72 || y > 80)); return y < top || chip ? null : step((y < top + 3 ? 0.7 : 2.6 - l) + (hash(i >> 2, y >> 2, 3) < 0.16 ? 0.8 : 0)); });
        p.line(17, 72, 19, 76, '5').line(19, 76, 18, 79, '5').line(28, 74, 31, 78, '5').line(18, 72, 20, 76, '1').line(29, 74, 32, 78, '2');
      });
      m.add('moss', function (p) { area(p, 10, 76, 10, 6, function (x, y) { return hash(x, y >> 1, 4) < (y - 75) * 0.13 - (x - 10) * 0.05 ? step(1.4 + (y - 76) * 0.6) : null; }); }, '');
    } else if (ground) area(m.q, 12, 79, 22, 4, function (x, y) { var a = (x - 22.5) / 10.4, b = (y - 81) / 2.2; return a * a + b * b > 1 ? null : y < 80 ? 'P' : hash(x >> 1, y, 3) < 0.3 ? 'T' : 'R'; });
    else m.add('stone', function (p) { area(p, 9, 77, 27, 6, function (x, y) { var a = (x - 22.5) / 13.2, b = (y - 79.6) / 3; if (Math.pow(Math.abs(a), 3) + Math.pow(Math.abs(b), 3) > 1) return null; return y < 79 ? step(0.6 + (x > 28 ? 0.8 : 0) + (hash(x >> 1, y, 5) < 0.14 ? 1 : 0)) : step(3 + (x - 12) * 0.07 + (y > 81 ? 1 : 0)); }); });
    if (o.season === 3) snowed(m.q, null, stage === 3); return m.q.outline();
  }

  /* ================================================================ what people have laid at its feet, one thing more for every step */
  var GIFTS = [                                      // each with its place in the row
    [1, ['...A...B..', '..AyA.ByB.', '.A.A.A.B..', 'AyAhBhAyA.', '.AhiByBh..', '..ghhBhg..', '...grrg...', '...hgih...', '..h..g.h..']],
    [34, ['....zz.....', '..rrzAz....', '.rSrzzrvx..', '.rrqrSrxv..', 'JJttttttWWV', '.JttttWWVV.', '..tttWWV...', '...VWVV....']],
    [10, ['...wSw...', '.wSsSsSw.', 'wSsSsSsSt', 'sSsSsSsst', '.ssSsSst.', '..tsSst..', '...ttt...']],
    [25, ['...eEEe...', '..EdEdEd..', '.eEdEdEdc.', 'eEdEdEddcb', '.dddcdccb.', 'hihihhihhg']],
    [19, ['..w1...', '..w1...', '..w1...', '..U1...', '..w2...', 'JJttWW.', 'JttttWV', '.VWWVV.']]
  ];
  var PETAL = [{ A: 'C', B: 'B', y: 'x' }, { A: 'r', B: 'A', y: 'x' }, { A: 'u', B: 'q', y: 'x' }, { A: 'h', B: 'i', y: 'r' }];
  function gifts(px, o, n, stage, ground) {
    var i, l = [ground ? 17 : 14, 10, 10, 11][stage], r = 45 - l, y = [74, 72, 72, 69][stage], x, f = o.frame || 0, t = f / 16 * TAU * 2, low = H - 1;
    if (n > 5 && o.state !== 2) {                    // a ribbon, tied around what it stands on, its ends in the wind
      for (x = l; x <= r; x++) for (i = 0; i < 2; i++) if (px.get(x, y + i) !== '.' && px.get(x, y + i) !== 'k') px.set(x, y + i, x > r - 7 ? (i ? 'p' : 'q') : i ? 'q' : x < l + 6 ? 's' : 'r');
      G._.lay(px, function (p) { x = r - 5; [[0.7, 0.8, 10], [1, 0.35, 9]].forEach(function (q, k) { for (i = 0; i < q[2]; i++) { var c = Math.cos(t - i * 0.6 + k); p.set(x + 1 + i * q[0], y + 1 + i * q[1] + Math.sin(t - i * 0.6 + k) * 1.2 * i / q[2], c > 0.3 ? 's' : c < -0.4 ? 'q' : 'r').set(x + 1 + i * q[0], y + 2 + i * q[1] + Math.sin(t - i * 0.6 + k) * 1.2 * i / q[2], c > 0.3 ? 'r' : 'q'); } }); p.stamp(x - 4, y - 2, ['sr..rr.', 'srrrsrq', 'rrrsrqq', 'rq.r.qq', '.q...q.']); });
    }
    for (i = 0; i < Math.min(n, 5); i++) if (o.state !== 2 || GIFTS[i][0] < 12) (function (g, i) {        // next to one that fell there are only flowers and shells
      G._.lay(px, function (p) { p.stamp(g[0], low - g[1].length, g[1]); if (!i) p.swap(PETAL[o.season] || PETAL[1]); if (o.season === 3 && i && i < 4) p.snow(1); });
    })(GIFTS[i], i);
    if (n > 4 && o.state !== 2) { if (o.night) warm(px, 21.5, 74, 9); var up = [0, 0, 1, 0, 0, -1, 0, 0][f & 7]; px.set(21, 74, 'u').set(21, 73, 'x').set(22, 73, 'x').set(21, 72, 'X').set(22, 72, 'x').set(21 + (up > 0 ? 1 : 0), 71, 'x').set(21 + up, 70, f % 3 ? 'v' : 'x'); }
    if (n > 2 && stage > 1 && o.state !== 2) px.steam(37, low - 9, 11, f & 15, 16, 2);       // the bowl on the right smokes a little: they burn herbs in it
  }

  /* ================================================================ toppled: it broke, the lower part still stands, the rest lies in front on its side */
  function crack(p, x, n, seed) {                    // from the top edge in column x downward
    for (var y = 0, i, r; y < H && p.get(x, y) === '.'; y++);
    for (i = 0; i < n; i++) { if (p.get(x, y) !== '.') p.set(x, y, 'k'); r = hash(i, seed, 13); if (r < 0.34) x++; else if (r > 0.66) x--; if (r < 0.2 || r > 0.8 || (r > 0.34 && r < 0.66)) y++; }
  }
  var BREAK = { tree: [26, 34], star: [21, 30], moon: [23, 35], sun: [27, 31], river: [22, 37], flame: [35, 37], hand: [28, 34], dream: [35, 37], grain: [25, 33], bird: [31, 34], f: [24, 32], m: [24, 32] };      // where the upper part ends and the lower one begins
  function fallen(px, q, f, o) {
    var stage = f.stage, lie = new G.Px(W, H), stand = new G.Px(W, H), b = BREAK[f.who || f.theme], foot = FOOT[stage], cut = stage ? foot - (45 - b[0]) * TALL[stage] : H, stump = stage ? foot - (45 - b[1]) * TALL[stage] : H, low = H - 2;
    var long = [27, 21, 26, 31][stage], high = [22, 20, 25, 29][stage], top, left = W, right = 0, x, y, c, sink;
    function edge(x) { return hash(x >> 1, stage, 12) * 4 - 2; }
    top = Math.max(Math.floor(q.d.findIndex(function (c) { return c !== '.'; }) / W), Math.ceil(cut) - long);
    for (y = top; y < H; y++) for (x = 0; x < W; x++) if (q.get(x, y) !== '.' && y < cut + edge(x)) { left = Math.min(left, x); right = Math.max(right, x); }
    sink = Math.max(0, right - left + 1 - high);
    for (y = top; y < H; y++) for (x = 0; x < W; x++) {
      c = q.get(x, y); if (c === '.') continue;
      if (y > stump + edge(x)) stand.set(x, y, c); else if (y < cut + edge(x) && low + sink - right + x <= low) lie.set(W - 3 - y + top, low + sink - right + x, c);
    }
    crack(stand, 19, 12 + stage * 3, 2); crack(lie, 38, 20 + stage * 6, 5); crack(lie, W - 3 - Math.round(long * 0.62), 14 + stage * 6, 8);
    if (stage) [[1, low - 2, ['.001.', '00123', '12334']], [8, low - 1, ['012', '134']], [13, low - 1, ['.01.', '0123']], [5, low, ['012']]].forEach(function (r) { stand.stamp(r[0], r[1], r[2].map(function (row) { return row.replace(/\d/g, function (n) { return STUFF[['', 'stone', 'bronze', 'white'][stage]][0].charAt(+n + 1); }); })); });
    if (o.season === 3) { snowed(stand); snowed(lie); }
    px.blit(stand.outline(), 0, 0); px.blit(lie.outline(), 0, 0);
  }

  /* Snow on every ledge that is at least two wide, but not where a fire keeps it away. */
  function snowed(q, fire, deep) {
    var up = [], x, y, i, n;
    for (y = 1; y < H; y++) for (x = 0; x < W; x = n + 1) {
      for (n = x; n < W && q.get(n, y) !== '.' && q.get(n, y - 1) === '.'; n++);
      if (n - x > 1) for (i = x; i < n; i++) if (!fire || Math.hypot(i - fire.x, y - fire.y) > fire.h * 0.8 + 3) up.push([i, y, hash(i >> 1, y, 14), n - x]);
    }
    up.forEach(function (u) { var d = (deep ? 2 : 1) + (u[2] < 0.5 ? 1 : 0) + (u[3] > 6 ? 1 : 0); for (i = 0; i < d; i++) if (q.get(u[0], u[1] + i) !== '.') q.set(u[0], u[1] + i, i === d - 1 && d > 1 ? 'O' : u[0] > MID + 8 ? '1' : 'w'); });
    return q;
  }
  /* At night whatever is near a fire takes its color. */
  var WARM = { w: 'X', U: 'X', 1: 'X', 2: 'x', 3: 'J', 4: 't', 5: 'W', E: 'X', e: 'x', d: 'v', c: 'J', b: 't', J: 'v', t: 'J', W: 't', o: 'x', n: 'd', O: 'X', r: 'u', q: 'r', Z: 'J', Y: 'x' };
  function warm(q, cx, cy, r) { round(q, cx, cy, r, function (x, y) { var d = Math.hypot(x - cx, y - cy) / r, c = q.get(x, y); return c !== '.' && d < 0.6 + 0.3 * hash(x >> 1, y >> 1, 15) ? WARM[c] || null : null; }); }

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
  /* What stands still about it: the base and the figure with their line, where its fire burns and where its metal glints. Kept, because sixteen pictures of a moving one have it in common. */
  var kept = new Map();
  function still(f, o) {
    var key = [f.theme, f.stage, f.who, o.season, o.night ? 1 : 0, o.state === 2 ? 1 : 0].join(), s = kept.get(key), m, x, y, best = -1, v; if (s) return s; if (kept.size > 30) kept.clear();
    m = figure(f, o); s = { base: base(o, f.stage, f.theme, f.ground), fire: m.fire, raw: null, q: null, glint: null };
    if (o.state === 2) s.raw = m.q; else {
      if (f.stage > 1) for (y = 4; y < 62; y++) for (x = 4; x < 40; x++) if ((m.q.get(x, y) === 'X' || m.q.get(x, y) === 'w') && 'Xxw'.includes(m.q.get(x + 1, y)) && 'Xxv'.includes(m.q.get(x, y + 1))) { v = hash(x, y, 77) - y * 0.004; if (v > best) { best = v; s.glint = [x, y]; } }
      if (o.season === 3) snowed(m.q, m.fire); if (o.night && m.fire) warm(m.q, m.fire.x, m.fire.y, m.fire.h + 9); s.q = m.q.outline();
    }
    kept.set(key, s); return s;
  }
  G.defBuild('idol', { sw: W, sh: H, frames: 16, ms: 130, line: false, snow: false, lights: [], draw: function (px, o) {
    var f = known(o.look), s = still(f, o), k = o.frame || 0; px.blit(s.base, 0, 0);
    if (o.state === 2) fallen(px, s.raw, f, o); else { px.blit(s.q, 0, 0); if (s.fire && !(o.b && o.b.dim)) G._.blaze(px, s.fire.x, s.fire.y, s.fire.w, s.fire.h, k & 7, 8, 3, f.stage ? 2 : 1); if (s.glint && k > 10 && k < 14) px.star(s.glint[0], s.glint[1], k - 10); }
    if (f.ground) grass(px, 13, 32, H - 2, o); else if (f.stage < 2) grass(px, 9, 37, H - 1, o);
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
    var f = known(look), key = [f.theme, f.stage, f.who || ''].join(), pic = G.art._idol[key], m, p, q, x, y, was = [W, H, MID];
    if (pic) return pic;
    pic = new G.Px(16, 16);
    if (!f.stage) {                                  // the small ones fit in as they are
      try { W = 32; H = 56; MID = 15.5; TINY = true; m = figure(f, { season: 1, frame: 0, state: 0 }); if (m.fire) G._.blaze(m.q, m.fire.x, m.fire.y, 5, 5, 2, 8, 3, 0); for (y = 0; y < 14; y++) for (x = 0; x < 14; x++) pic.set(x + 1, y + 1, m.q.get(x + 9, y + 39)); } finally { W = was[0]; H = was[1]; MID = was[2]; TINY = false; }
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

  /* Where one shines at night, as [x, y, radius in tiles] like the lights of other buildings: its bowl of fire, the candle somebody has put down. */
  G._.idolLights = function (look, state) {
    var f = known(look), l = [], r;
    if (state === 2) return l;
    r = (f.theme === 'flame') && still(f, { season: 1, frame: 0, state: 0, night: false }).fire;
    if (r) l.push([Math.round(r.x), Math.round(r.y - r.h * 0.5), 1.3 + r.h * 0.07]);
    if (f.gifts > 4) l.push([21, 72, 1.1]);
    return l;
  };
})();
