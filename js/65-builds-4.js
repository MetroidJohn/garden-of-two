/* Garden of Two — buildings, part 4: the electric and modern ages (train, power house, car, airplane, wire pole, movie theater,
   hospital, solar panel, wind turbine, rocket) and ten all-purpose designs for the buildings Claude dreams up. */
(function () {
  'use strict';

  /* ---- color ----
     Every palette letter with its neighbors: deep shade, shade, itself, light, sparkle. A painted sprite is drawn with the
     placeholders in MAIN (first letter of o.paint) and TRIM (second letter), and recolor() puts the real colors in at the end. */
  var MAIN = 'GNMLP', TRIM = 'QVTUW', TONES = {
    k: 'kK543', K: 'kkKyz', 5: 'kK543', 4: 'K5432', 3: '54321', 2: '4321w', 1: '321ww', w: '21www',
    a: 'kKabc', b: 'kabcd', c: 'abcde', d: 'bcdeE', e: 'bdeEw', E: 'deEww',
    f: 'kKfgh', g: 'kfghi', h: 'fghij', i: 'ghijX', j: 'hijXw',
    l: 'kKlmn', m: 'Klmno', n: 'lmnoO', o: 'mnoOw', O: 'noOww', D: 'kfDFH', F: 'fDFHO', H: 'DFHOw',
    p: 'kapqr', q: 'apqrs', r: 'pqrsS', s: 'qrsSw', S: 'rsSEw',
    t: 'abtuv', u: 'btuvx', v: 'tuvxX', x: 'uvxXw', X: 'vxXww',
    y: 'kKyzA', z: 'KyzAB', A: 'yzABw', B: 'zABww', C: 'zACBw'
  };
  /* The five tones of a letter, of M or T for the paint, or of five letters given directly. */
  function tones(c) {
    var t = c === 'M' ? MAIN : c === 'T' ? TRIM : c.length === 5 ? c : TONES[c];
    return { lo2: t[0], lo: t[1], mid: t[2], hi: t[3], hi2: t[4] };
  }
  function recolor(px, paint, usual) {
    var one = paint && TONES[paint[0]] ? paint[0] : usual[0], two = paint && TONES[paint[1]] ? paint[1] : usual[1], map = {}, i;
    if (one === two) two = 'w1xXeEOjB'.indexOf(one) < 0 ? 'E' : 'q';            // the same letter twice would hide every detail
    for (i = 0; i < 5; i++) { map[MAIN[i]] = TONES[one][i]; map[TRIM[i]] = TONES[two][i]; }
    return px.swap(map);
  }

  /* ---- plain shapes ---- */
  /* A panel in the tones of c. edges says which sides catch light (t, l) or fall into shade (r, b); all four unless given. */
  function box(px, x, y, w, h, c, edges) {
    var t = tones(c);
    edges = edges === undefined ? 'tlrb' : edges;
    px.rect(x, y, w, h, t.mid);
    if (edges.indexOf('b') >= 0) px.rect(x, y + h - 1, w, 1, t.lo);
    if (edges.indexOf('r') >= 0) px.rect(x + w - 1, y, 1, h, t.lo);
    if (edges.indexOf('l') >= 0) px.rect(x, y, 1, h, t.hi);
    if (edges.indexOf('t') >= 0) px.rect(x, y, w, 1, t.hi);
  }
  /* A lying tube: a bright line near the top, deep shade at the bottom. */
  function tube(px, x, y, w, h, c) {
    var t = tones(c), ramp = [t.hi, t.hi2, t.hi, t.mid, t.mid, t.mid, t.lo, t.lo], j;
    for (j = 0; j < h; j++) px.rect(x, y + j, w, 1, j === h - 1 ? t.lo2 : ramp[Math.min(7, Math.floor(j / (h - 1) * 8))]);
  }
  /* A standing tube, lit from the left. */
  function column(px, x, y, w, h, c) {
    var t = tones(c), i, f;
    for (i = 0; i < w; i++) { f = (i + 0.5) / w; px.rect(x + i, y, 1, h, f < 0.2 ? t.hi : f < 0.4 ? t.hi2 : f < 0.7 ? t.mid : f < 0.9 ? t.lo : t.lo2); }
  }
  /* The upper half of a ball, or of a squashed one. */
  function dome(px, cx, cy, rx, ry, c) {
    var t = tones(c), x, y, u, v, l;
    for (y = Math.ceil(cy - ry); y <= cy; y++) for (x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      u = (x - cx) / (rx + 0.2); v = (y - cy) / (ry + 0.2);
      if (u * u + v * v > 1) continue;
      l = 0.55 * Math.sqrt(1 - u * u - v * v) - 0.55 * u - 0.6 * v;
      px.set(x, y, l > 0.95 ? t.hi2 : l > 0.78 ? t.hi : l > 0.36 ? t.mid : l > 0.05 ? t.lo : t.lo2);
    }
  }
  /* Openings with a round top: is (i, j) inside one of w x h, and one filled and framed. */
  function inArch(i, j, w, h) {
    var r = w / 2, u = i + 0.5 - r, v = r - j - 0.5;
    return i >= 0 && i < w && j >= 0 && j < h && (v <= 0 || u * u + v * v <= r * r + 0.3);
  }
  function arch(px, x, y, w, h, fill, rim, c) {
    var t = tones(c), i, j;
    for (j = -rim; j < h; j++) for (i = -rim; i < w + rim; i++) {
      if (inArch(i, j, w, h)) px.set(x + i, y + j, fill);
      else if (inArch(i + rim, j + rim, w + rim * 2, h + rim)) px.set(x + i, y + j, i + j < w * 0.35 ? t.hi : i < w * 0.7 ? t.mid : t.lo);
    }
  }

  /* ---- layers ---- */
  /* Deep snow on a sloping roof: a share of every column from the top, with a soft uneven lower edge. */
  function drift(px, share) {
    var x, y, top, h, d, k;
    for (x = 0; x < px.w; x++) {
      for (top = 0; top < px.h && px.get(x, top) === '.';) top++;
      for (h = 0; px.get(x, top + h) !== '.';) h++;
      k = (x % 4) / 4; k = G.hash(x >> 2, 7, 1) * (1 - k) + G.hash((x >> 2) + 1, 7, 1) * k;
      d = Math.min(h, Math.max(2, Math.round(h * share * (0.7 + 0.6 * k))));
      for (y = 0; y < d; y++) px.set(x, top + y, y === d - 1 || (y > 1 && G.hash(x >> 1, y, 3) < 0.12) ? 'O' : 'w');
    }
  }
  /* One piece on its own sheet, with its own snow and ink line, laid over what is there: pieces in front stay crisp.
     snow is a number of rows or, below 1, the share of a sloping roof that lies under deep snow. */
  function part(px, o, snow, draw) {
    var p = new G.Px(px.w, px.h);
    draw(p);
    if (snow && o.season === 3) { if (snow < 1) drift(p, snow); else p.snow(snow); }
    px.blit(p.outline(), 0, 0);
  }
  /* A texture cut to the shape of a polygon. */
  function clad(px, points, texture) {
    var cut = new G.Px(px.w, px.h).poly(points, 'k'), q = new G.Px(px.w, px.h);
    texture(q);
    cut.d.forEach(function (c, i) { if (c !== '.' && q.d[i] !== '.') px.d[i] = q.d[i]; });
  }

  /* ---- textures ---- */
  /* Like px.speckle, but only inside a box. */
  function fleck(px, x, y, w, h, on, c, amount, seed) {
    for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) if (px.get(i, j) === on && G.hash(i, j, seed) < amount) px.set(i, j, c);
  }
  /* Courses of brick, a few of them lighter or darker than the rest. */
  function bricks(px, x, y, w, h, c, seed) {
    var t = tones(c), i, j, row, a, n;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      row = Math.floor(j / 3); a = i + (row % 2 ? 3 : 0); n = G.hash(Math.floor(a / 6), row, seed);
      px.set(x + i, y + j, j % 3 === 2 || a % 6 === 5 ? t.lo : n < 0.14 ? t.lo2 : n > 0.76 ? t.hi : t.mid);
    }
  }
  /* Courses of cut stone laid over whatever is already filled. */
  function ashlar(px, x, y, w, h, c, seed) {
    var t = tones(c), i, j, row, a, n, v;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (px.get(x + i, y + j) !== '.') {
      row = Math.floor(j / 4); a = i + (row % 2 ? 3 : 0); n = G.hash(Math.floor(a / 7), row, seed); v = i / w;
      px.set(x + i, y + j, j % 4 === 3 || a % 7 === 6 ? (v > 0.7 ? t.lo2 : t.lo) :
        v > 0.78 || n < 0.22 ? t.lo : v < 0.16 || (j % 4 === 0 && v < 0.6) ? t.hi : t.mid);
    }
  }
  /* Upright boards, four pixels each, with a dark gap, a lit edge and a little grain. */
  function boards(px, x, y, w, h, c, seed) {
    var t = tones(c), i, j, n;
    for (i = 0; i < w; i++) for (j = 0; j < h; j++) {
      n = G.hash(Math.floor(i / 4), Math.floor((j + G.hash(i, 1, seed) * 9) / 5), seed);
      px.set(x + i, y + j, i % 4 === 3 ? t.lo2 : i % 4 === 0 ? t.hi : n > 0.72 ? t.lo : t.mid);
    }
  }
  /* A roof slope in overlapping slates, from the edge x0..x1 at y down to the longer edge x2..x3 at y2. */
  function slates(px, x0, x1, y, x2, x3, y2, c, seed) {
    var t = tones(c), ramp = [t.hi2, t.hi, t.mid, t.lo], i, j, k, l, r, row, a, n;
    for (j = y; j <= y2; j++) {
      k = (j - y) / (y2 - y); l = Math.round(x0 + (x2 - x0) * k); r = Math.round(x1 + (x3 - x1) * k); row = Math.floor((j - y) / 3);
      for (i = l; i <= r; i++) {
        a = i + (row % 2 ? 2 : 0); n = 0.7 + (i - l) / (r - l) * 1.5 + (G.hash(Math.floor(a / 4), row, seed) - 0.5) * 1.6;
        px.set(i, j, (j - y) % 3 === 2 ? (a % 4 ? t.lo : t.lo2) : a % 4 === 0 ? t.lo : ramp[Math.max(0, Math.min(3, Math.round(n)))]);
      }
    }
  }
  /* A straw cone laid in rings with ragged ends; the eaves hang a little lower in the middle. */
  function cone(px, cx, top, eave, wide, sag, rings, c, seed) {
    var t = tones(c), ramp = [t.lo2, t.lo, t.mid, t.hi, t.hi2], x, y, u, k, h, s, n, ring, below, rag, l;
    for (y = top; y <= eave + sag; y++) for (x = Math.ceil(cx - wide); x <= cx + wide; x++) {
      h = eave - top + sag * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / wide, 2)));
      k = (y - top + 1) / h; u = (x - cx) / (wide * Math.pow(k, 0.92) + 0.4);
      if (Math.abs(u) > 1) continue;
      s = Math.round(u * wide * 0.6); ring = Math.floor(k * rings); below = (k * rings - ring) * h / rings;
      rag = G.hash(s, ring, seed) < 0.5 ? 1 : 0;
      if (ring >= rings) { if (k > 1 + rag / h) continue; ring = rings - 1; below = 5; }
      n = G.hash(s, ring, seed + 1); l = (u < -0.4 ? 3 : u < 0.35 ? 2 : 1.4) + (n < 0.28 ? -1 : n > 0.82 ? 1 : 0);
      if (ring && below < 1 + rag) l = u < 0 ? 1 : 0;                           // each ring shades the one below it
      px.set(x, y, ramp[Math.max(0, Math.min(4, Math.round(l)))]);
    }
  }
  /* Window glass: blue with a slanting glint by day, lamplight at night. */
  function glass(px, x, y, w, h, night, shift) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var d = (i + j + shift) % 11;
      px.set(x + i, y + j, night ? (j === 0 || i === 0 ? 'v' : d === 3 || d === 4 ? 'X' : 'x') : d === 2 || d === 3 ? 'O' : j < h * 0.55 ? 'o' : 'n');
    }
  }
  /* Balls of steam in four sizes; (x, y) is the top left corner. */
  var PUFFS = [['w'], ['ww', 'w1'], ['.ww.', 'www1', 'ww11', '.11.'], ['..ww..', '.wwww.', 'wwwww1', 'wwww11', '.w111.', '..11..']];
  function puff(px, x, y, size) { px.stamp(x, y, PUFFS[size]); }

  /* ================================ the electric age ================================ */

  /* Two positions of each wheel, an eighth of a turn apart. */
  var BIG_WHEEL = [[
    '...12222...',
    '..2ssrrr3..',
    '.2srKrKrq3.',
    '2srKKrKKrq3',
    '2sKKKrKKKq3',
    '2srrrvrrrq4',
    '3rKKKrKKKq4',
    '3rrKKrKKrq4',
    '.3rqKrKqq4.',
    '..3rqqqq4..',
    '...34444...'
  ], [
    '...12222...',
    '..2ssrrr3..',
    '.2srKKKrq3.',
    '2srrKKKrrq3',
    '2sKKrKrKKq3',
    '2sKKKvKKKq4',
    '3rKKrKrKKq4',
    '3rrrKKKrrq4',
    '.3rrKKKqq4.',
    '..3rqqqq4..',
    '...34444...'
  ]], SMALL_WHEEL = [
    ['..222..', '.2srr3.', '2sKrKq3', '2rrvrq4', '3rKrKq4', '.3qqq4.', '..444..'],
    ['..222..', '.2srr3.', '2srKrq3', '2rKvKq4', '3rrKrq4', '.3qqq4.', '..444..']
  ];

  /* state 0 stands under steam, state 1 rolls: then the wheels and rods turn as well */
  G.defBuild('steam_train', {
    sw: 64, sh: 40, frames: 2, smoke: [9, 1], lights: [[2, 16, 1.6], [37, 14, 1.3]],
    draw: function (px, o) {
      var f = o.state === 1 && o.frame ? 1 : 0, rod = f ? 27 : 31, i;
      // gravel, sleepers and the near rail
      px.rect(2, 33, 60, 6, '4').rect(1, 34, 62, 4, '4');
      fleck(px, 1, 33, 62, 6, '4', '3', 0.2, 3);
      for (i = 0; i < 9; i++) box(px, 2 + i * 7, 33, 4, 6, 'c', 'rb');
      px.rect(1, 36, 62, 1, '1').rect(1, 37, 62, 1, '5');
      // dark underside, wheels, rods, cylinder
      px.rect(6, 25, 56, 7, 'K');
      px.stamp(17, 25, BIG_WHEEL[f]).stamp(30, 25, BIG_WHEEL[f]);
      [7, 47, 55].forEach(function (x) { px.stamp(x, 29, SMALL_WHEEL[f]); });
      px.rect(16, 27, 5, 1, '1').rect(16, 28, 5, 1, '4');
      px.rect(21, rod, 16, 1, '1').rect(21, rod + 1, 16, 1, '3').rect(21, rod + 2, 16, 1, '5').set(22, rod + 1, 'w').set(35, rod + 1, 'w');
      tube(px, 7, 24, 9, 5, '3');
      px.rect(7, 25, 1, 3, '1').rect(15, 25, 1, 3, '5');
      // boiler with brass bands, black smokebox with its lamp
      tube(px, 12, 13, 20, 11, 'g');
      [14, 21, 28].forEach(function (x) { tube(px, x, 13, 1, 11, 'v'); });
      tube(px, 5, 13, 8, 11, '4');
      px.set(5, 13, '.').set(5, 23, '.').rect(4, 15, 1, 7, '3').rect(12, 13, 1, 11, '5');
      px.stamp(1, 14, ['.xxx', 'Xvvv', 'Xvvv', '.vvu']);
      // chimney, steam dome, safety valve
      px.rect(7, 4, 5, 9, '5').rect(7, 4, 1, 9, '3').rect(8, 4, 1, 9, '4').rect(6, 12, 7, 1, '4').stamp(5, 2, ['XXXXvvvvv', 'vvvvvvuuu']);
      px.stamp(17, 8, ['.xxx.', 'xxvvu', 'xxvvu', 'vvvvu', 'uuuuu']).stamp(24, 10, ['.xv.', '.xv.', 'uuuu']);
      // running board, cow catcher, buffer beam
      px.rect(4, 23, 40, 1, 'r').rect(4, 24, 40, 1, 'q');
      px.poly([[5, 27], [7, 27], [7, 35], [1, 35]], 'p').line(5, 27, 1, 35, 's').line(6, 27, 4, 35, 'r').rect(1, 35, 6, 1, 'r');
      px.stamp(1, 24, ['12rrrr', '12rrrr', '12qqqq']);
      // cab
      box(px, 31, 8, 13, 16, 'g', 'lr');
      px.rect(31, 8, 13, 1, 'f').rect(33, 10, 9, 7, 'v').rect(33, 17, 9, 1, 'u').frame(33, 19, 9, 4, 'v');
      px.rect(34, 11, 7, 6, o.night ? 'v' : 'K').rect(34, 11, 7, 1, o.night ? 'x' : 'a');
      px.rect(31, 5, 13, 1, '3').rect(29, 6, 17, 1, '4').rect(29, 6, 7, 1, '2').rect(29, 7, 17, 1, '5');
      // tender with its coal
      px.rect(44, 22, 3, 6, 'K').rect(44, 25, 3, 1, '3').poly([[47, 15], [50, 12], [54, 11], [58, 12], [60, 15]], '5');
      fleck(px, 46, 10, 16, 6, '5', 'K', 0.35, 9);
      px.stamp(48, 11, ['.....34....', '..34..5.34.', '.3..43...4.', '...4...34..']);
      box(px, 46, 16, 16, 12, 'g');
      px.frame(48, 18, 12, 8, 'v').rect(48, 25, 12, 1, 'u').rect(59, 19, 1, 6, 'u');
      // steam from the safety valve
      if (o.frame) { puff(px, 26, 6, 1); puff(px, 27, 2, 2); } else { puff(px, 25, 7, 1); puff(px, 27, 3, 2); }
    }
  });

  /* The power house: a great copper coil hums behind the arch, and the wires leave from the roof. */
  G.defBuild('generator', {
    sw: 48, sh: 58, frames: 2, line: false, snow: false, smoke: [41, 1], lights: [[25, 47, 2.4], [42, 46, 1], [7, 41, 0.9]],
    draw: function (px, o) {
      var brick = 'abtrs', x, y, i, a;
      part(px, o, 2, function (p) {                                             // chimney
        bricks(p, 38, 6, 7, 26, brick, 5);
        p.rect(38, 6, 1, 26, 'r').rect(43, 6, 2, 26, 'b').stamp(37, 3, ['wwwwwwwww', 'eeeeeeedd', 'ddddddddd']);
        p.rect(38, 12, 2, 3, 'w').rect(40, 12, 3, 3, 'e').rect(43, 12, 2, 3, 'd');
      });
      part(px, o, 0, function (p) {                                             // arm with glass knobs for the wires
        [4, 11].forEach(function (x) { p.rect(x, 16, 1, 7, 'd').rect(x + 1, 16, 1, 7, 'b'); });
        p.rect(2, 16, 13, 1, 'd').rect(2, 17, 13, 1, 'b').stamp(3, 13, ['O....O....O', 'H....H....H', 'F....F....F']);
      });
      part(px, o, 0.55, function (p) { slates(p, 5, 42, 20, 1, 46, 32, '4', 3); p.rect(5, 20, 38, 1, '2'); });
      part(px, o, 0, function (p) {                                             // long wall
        bricks(p, 2, 33, 44, 24, brick, 1);
        p.rect(2, 33, 44, 2, 'b').rect(2, 35, 1, 20, 'r').rect(44, 35, 2, 20, 'b').rect(2, 55, 44, 1, '2').rect(2, 56, 44, 1, '3');
      });
      part(px, o, 0, function (p) {                                             // door and lamp
        box(p, 4, 45, 7, 12, 'g', 'lr');
        p.rect(3, 44, 9, 1, '1').rect(7, 45, 1, 12, 'f').rect(5, 47, 2, 4, 'f').rect(8, 47, 2, 4, 'f').set(9, 52, 'x');
      });
      part(px, o, 0, function (p) { p.rect(6, 39, 3, 1, '3').rect(6, 40, 3, 2, o.night ? 'X' : 'v'); });
      part(px, o, 0, function (p) {                                             // tall window
        arch(p, 40, 38, 4, 14, 'n', 1, '1');
        for (y = 0; y < 14; y++) for (x = 0; x < 4; x++) if (inArch(x, y, 4, 14)) {
          p.set(40 + x, 38 + y, y % 5 === 4 ? '4' : o.night ? 'vxxx'[y % 5] : (x + y) % 5 === 1 ? 'O' : y < 7 ? 'o' : 'n');
        }
        p.rect(39, 52, 6, 1, 'w');
      });
      part(px, o, 2, function (p) {                                             // front with its gable and coping stones
        clad(p, [[13, 57], [13, 25], [24.5, 13], [36, 25], [36, 57]], function (q) { bricks(q, 13, 12, 24, 45, brick, 2); });
        p.rect(13, 26, 1, 31, 'r').rect(35, 26, 2, 31, 'b').rect(13, 55, 24, 1, '2').rect(13, 56, 24, 1, '3');
        for (x = 0; x < 13; x++) {
          p.rect(12 + x, 25 - x, 1, 2, x < 11 ? 'w' : '1').set(12 + x, 27 - x, 'b');
          p.rect(37 - x, 25 - x, 1, 2, '2').set(37 - x, 27 - x, 'b');
        }
      });
      part(px, o, 0, function (p) {
        p.stamp(20, 20, [
          '...mmm...',
          '.mmnnXml.',
          '.mnnXxml.',
          'mnnXxmmml',
          'mnXxxxxml',
          'mnmmxvmml',
          '.mmxvmml.',
          '.mmvmmll.',
          '...lll...'
        ]);
      });
      arch(px, 16, 34, 18, 23, 'K', 2, '1');
      // the coil: copper ring, windings, the glow in the middle, the iron foot
      px.disc(24.5, 46.5, 8, 'b').disc(24.5, 46.5, 7, 't').disc(24.1, 46.1, 6.4, 'u').disc(23.6, 45.6, 5.4, 's').disc(24.3, 46.3, 5.2, 'u');
      for (i = 0; i < 12; i++) {
        a = (i + 0.5) / 6 * Math.PI; x = Math.cos(a); y = Math.sin(a);
        px.line(24.5 + 3 * x, 46.5 + 3 * y, 24.5 + 6.9 * x, 46.5 + 6.9 * y, x + y > 0 ? 'b' : 't');
      }
      px.disc(24.5, 46.5, 3.3, 'l').disc(24.5, 46.5, 2.6, 'n').disc(24.5, 46.5, o.frame ? 2.2 : 1.6, 'O').disc(24.5, 46.5, o.frame ? 1.2 : 0.8, 'w');
      px.rect(19, 53, 12, 1, '1').rect(19, 54, 12, 1, '3').rect(16, 55, 18, 1, '4').rect(16, 56, 18, 1, '5').rect(18, 54, 3, 2, '4').rect(29, 54, 3, 2, '4');
      if (o.frame) px.stamp(28, 37, ['w...', '.w..', 'wwO.', '..O.', '...O']);
      else px.stamp(17, 37, ['...w', '..w.', '.Oww', '.O..', 'O...']);
    }
  });

  /* Body in the two paint letters, facing left. state 0 is parked, state 1 drives: the wheels turn and it bounces a little. */
  var CAR = [
    '..........LLLLLLLL........',
    '........LLMMMMMMMMMN......',
    '.......LMoOonMoOonMMN.....',
    '.......LoOonnMOonnMMMN....',
    '.......LoonnnMonnnMMMN....',
    '......LMMMMMMMMMMMMMMMN...',
    '..LLLLLTTTTTTTTTTTTTTTV...',
    '.LMMMMMMMMMMMNMMMMMMMMMN..',
    '.LMMNMNMMMMMMNM1MMMMMMMMN.',
    'NMMMNMNMMMMMMNMMMMMMMMMMN.',
    'NMMMMMMMMMMMMNMMMMMMMMMMN.',
    'NMMMMMMMMMMMMNMMMMMMMMMMN.',
    'NMMMMMMMMMMMMMMMMMMMMMMMN.'
  ], TIRE = [
    ['..444..', '.45555.', '45.U.55', '45UwU5K', '55.U.5K', '.55555K', '..5KK..'],
    ['..444..', '.45555.', '45U.U55', '45.w.5K', '55U.U5K', '.55555K', '..5KK..']
  ];
  G.defBuild('car', {
    sw: 28, sh: 23, frames: 2, snow: false,
    draw: function (px, o) {
      var go = o.state === 1, f = go && o.frame ? 1 : 0, y = 6 - f;              // y: the top row of the body
      if (o.v < 0.25) px.stamp(10, y - 4, ['..cc.......', 'Eeeeed.jjh.', 'edddddjiihh', 'edddddiihhg', 'cccccbhhhgg']);      // off on a trip
      px.stamp(1, y, CAR);
      if (o.season === 3 && !go) px.snow(2);
      [7, 20].forEach(function (cx) {                                           // fender and dark wheel well
        px.disc(cx, y + 12, 5, 'N').disc(cx - 0.6, y + 12.4, 4.6, 'L').disc(cx, y + 13, 4, 'K').rect(cx - 5, y + 14, 11, 4, '.');
      });
      px.rect(12, y + 13, 4, 1, 'U').rect(12, y + 14, 4, 1, 'V');
      [4, 17].forEach(function (x) { px.stamp(x, 15, TIRE[f]); });
      px.rect(1, y + 8, 1, 3, o.night && go ? 'X' : 'x').rect(2, y + 8, 1, 2, '1').set(2, y + 10, '3').set(25, y + 9, 'r');
      px.rect(1, y + 13, 2, 1, '2').rect(24, y + 13, 3, 1, '2');
      if (o.night) px.swap({ O: 'n', o: 'm', n: 'l' });
      recolor(px, o.paint, 'rs');
    }
  });

  /* A cloth and wood biplane, facing left. state 0 is parked on its tail skid, state 1 flies with someone at the stick. */
  G.defBuild('airplane', {
    sw: 64, sh: 36, frames: 2, snow: false,
    draw: function (px, o) {
      var fly = o.state === 1, p = new G.Px(64, 36), x, y, top, bot, k;
      // parked, it leans back on its tail skid: columns lie lower towards the tail
      function lean(x) { return fly ? 0 : 1 + (x - 20) * 0.24; }
      // tail fin
      y = Math.round(lean(57));
      px.poly([[50, y + 14], [53, y + 6], [55, y + 4], [59, y + 4], [61, y + 7], [61, y + 17], [56, y + 18]], 'r');
      px.rect(60, y + 7, 2, 10, 'q').rect(59, y + 5, 1, 11, 'q').line(53, y + 6, 51, y + 12, 's').rect(55, y + 4, 3, 1, 's').set(54, y + 5, 's');
      // body: every column goes from light to shade, and the whole thins out towards the tail
      for (x = 14; x <= 60; x++) {
        k = (x - 14) / 46; y = lean(x) - Math.round(lean(x)); top = Math.round(12 + k * k * 3 + y); bot = Math.round(23 - k * 5.5 + y);
        for (y = top; y <= bot; y++) {
          k = (y - top) / (bot - top + 0.01);
          p.set(x, y, k < 0.14 ? 'X' : k < 0.34 ? 'x' : k < 0.68 ? 'v' : k < 0.9 ? 'u' : 't');
        }
      }
      p.rect(43, 15, 1, 4, 'u').rect(48, 15, 1, 4, 'u').rect(49, 14, 12, 1, 's').rect(48, 15, 14, 1, 'r').rect(50, 16, 12, 1, 'p');
      // engine and its exhaust
      '2w223334455'.split('').forEach(function (c, i) { p.rect(i % 10 ? 8 : 9, 13 + i, i % 10 ? 6 : 5, 1, c); });
      p.rect(14, 12, 1, 12, 'b').rect(7, 15, 1, 7, '4').rect(11, 20, 8, 1, '1').rect(11, 21, 9, 1, '5');
      // cockpit, and the pilot with a scarf in the wind when it flies
      if (fly) {
        p.stamp(41, 6, ['.ccc..', 'cddcb.', '3O3cb.', 'SSScb.', 'SSsc..', '.ww1..', 'ccccb.']);
        p.stamp(45, 7, o.frame ? ['......ww', '..wwwww1', 'www111..', '11......'] : ['.....w..', '.wwwwwww', 'www11.11', '11......']);
      }
      p.stamp(47, 12, ['XXXX...', 'xxxxXX.', 'vvxxxxX']).rect(39, 13, 8, 1, 'a').set(39, 12, 'c').line(37, 12, 39, 8, 'o').line(38, 12, 40, 8, 'O');
      // lower wing, wires, struts, upper wing
      p.rect(17, 21, 20, 1, 'X').rect(16, 22, 22, 1, 'x').rect(16, 23, 22, 1, 'v').rect(17, 24, 20, 1, 't');
      p.line(20, 9, 33, 21, '1').line(33, 9, 20, 21, '1');
      [19, 33].forEach(function (x) { p.rect(x, 9, 1, 13, 'd').rect(x + 1, 9, 1, 13, 'b'); });
      p.rect(15, 4, 23, 1, 'X').rect(14, 5, 25, 2, 'x').rect(13, 7, 26, 1, 'v').rect(14, 8, 24, 1, 't').set(13, 6, 'X');
      [20, 26, 32].forEach(function (x) { p.rect(x, 5, 1, 2, 'v'); });
      for (x = 0; x < 64; x++) for (y = 0; y < 36; y++) if (p.get(x, y) !== '.') px.set(x, y + Math.round(lean(x)), p.get(x, y));
      if (!fly) px.line(56, 28, 59, 33, 'c').line(57, 28, 60, 33, 'b').rect(58, 34, 4, 1, '4');
      if (o.season === 3 && !fly) px.snow(2);
      // wheels
      y = fly ? 29 : 31;
      px.line(20, 24, 17, y, 'b').line(26, 25, 19, y, 'c');
      px.stamp(14, y - 3, ['..444..', '.45555.', '45srr55', '45rxr5K', '55rrq5K', '.55555K', '..5KK..']);
      // propeller: a still blade, or two pictures that read as a blur
      y = fly ? 18 : 16; k = o.frame ? 3 : 0;
      if (fly) px.rect(4, y - 6 - k, 1, 13 + 2 * k, '1').rect(5, y - 9 + k, 1, 19 - 2 * k, 'O');
      else px.line(3, y - 8, 5, y, 'd').line(4, y - 8, 6, y, 'c').line(6, y, 8, y + 8, 'c').line(7, y, 9, y + 8, 'b');
      px.stamp(5, y - 1, ['srr', 'rrr', 'qqq']);
    }
  });

  /* A telegraph and power pole: glass knobs on two arms, most with a transformer, and now and then a bird. */
  G.defBuild('pole', {
    sw: 16, sh: 40, snow: false,
    draw: function (px, o) {
      px.rect(5, 37, 6, 1, 'h').rect(4, 38, 8, 1, 'g');
      px.rect(7, 4, 1, 34, 'e').rect(8, 4, 1, 34, 'd').rect(9, 4, 1, 34, 'b').rect(7, 4, 3, 1, 'E');
      px.rect(8, 18, 1, 3, 'c').rect(7, 24, 1, 4, 'd').rect(8, 29, 1, 3, 'c').rect(7, 33, 1, 4, 'd');
      px.line(4, 8, 8, 11, '3').line(12, 8, 9, 11, '4').line(5, 15, 8, 18, '3').line(11, 15, 9, 18, '4');
      [[1, 7, 14], [3, 14, 10]].forEach(function (a) { px.rect(a[0], a[1], a[2], 1, 'd').rect(a[0], a[1], 3, 1, 'e').rect(a[0], a[1] + 1, a[2], 1, 'b'); });
      px.stamp(1, 5, ['O..O......O..O', 'F..F......F..F']).stamp(3, 12, ['O........O', 'F........F']);
      if (o.v < 0.75) px.stamp(10, 19, ['..O.', '1234', '1234', '1234', '1234', '1234', '1234', '5555']);
      if (o.season === 3) px.snow(2);
      if (o.v < 0.25) px.stamp(5, 1, o.season === 3 ? ['.rr...', 'vkrrr.', '.Srrrq'] : ['.nn...', 'vknnn.', '.wnnnm']);
    }
  });

  /* ================================ the modern age ================================ */

  /* The movie theater: a film reel turns above a canopy whose bulbs chase each other. */
  G.defBuild('cinema', {
    sw: 48, sh: 52, frames: 2, line: false, snow: false, lights: [[24, 30, 3], [24, 13, 1.4], [24, 43, 1.8]],
    draw: function (px, o) {
      var i, x, y, a, f = o.frame % 2;
      function bulb(i) { return (i + f) % 2 ? 'X' : o.night ? 'u' : 'v'; }
      part(px, o, 0, function (p) { p.rect(1, 49, 46, 1, '1').rect(1, 50, 46, 1, '3'); });       // stone step
      part(px, o, 2, function (p) {                                             // flat roof and brick wings
        box(p, 3, 13, 42, 6, o.season === 3 ? 'O' : '4', 'tl');
        bricks(p, 2, 19, 44, 15, 'kpqrs', 4);
        box(p, 2, 34, 44, 15, 'q', 'lr');
        p.rect(2, 19, 44, 1, 'w').rect(2, 20, 44, 1, 'e').rect(2, 21, 44, 1, 'p').rect(44, 22, 2, 27, 'p').rect(2, 47, 44, 2, 'p');
      });
      part(px, o, 2, function (p) {                                             // cream front, stepped at the top
        [[16, 2], [13, 5], [10, 9]].forEach(function (s) {
          p.rect(s[0], s[1], 48 - 2 * s[0], 40, 'e').rect(46 - s[0], s[1], 2, 40, 'd').rect(s[0], s[1], 1, 40, 'w').rect(s[0], s[1], 48 - 2 * s[0], 1, 'w');
        });
        [12, 14, 33, 35].forEach(function (x) { p.rect(x, 12, 1, 30, x < 24 ? 'E' : 'd').rect(x + 1, 12, 1, 30, 'c'); });
      });
      part(px, o, 0, function (p) {                                             // the reel, an eighth of a turn between the pictures
        p.disc(23.5, 13.5, 7, '3').disc(23, 13, 6.6, '1').disc(23.6, 13.6, 6.1, '2');
        for (i = 0; i < 4; i++) {
          a = (i + f / 2) / 2 * Math.PI; x = 23 + Math.round(3.8 * Math.cos(a)); y = 13 + Math.round(3.8 * Math.sin(a));
          p.rect(x, y - 1, 2, 4, 'K').rect(x - 1, y, 4, 2, 'K');
        }
        p.stamp(23, 13, ['sr', 'rr']);
      });
      part(px, o, 0, function (p) {                                             // under the canopy: lit doors and two posters
        p.rect(6, 35, 36, 14, 'p').rect(6, 35, 36, 2, 'K').rect(6, 47, 36, 2, 'a');
        [15, 28].forEach(function (x) { box(p, x, 37, 5, 12, 'v', 'lr'); glass(p, x + 1, 38, 3, 10, true, x); });
        [7, 34].forEach(function (x) { box(p, x, 37, 7, 10, 'v', 'tr'); });
        p.stamp(8, 38, ['lllll', 'llXxl', 'lXxll', 'lXxll', 'llXxl', 'lllll', 'lhhll', 'hhghh']);
        p.stamp(35, 38, ['qqqqq', 'rrrrr', 'uvXvu', 'vXwXv', 'mnXnm', 'mkmkm', 'lkmkl', 'ggggg']);
      });
      part(px, o, 1, function (p) {                                             // ticket booth
        box(p, 20, 43, 8, 6, 'r', 'lr');
        p.rect(20, 36, 8, 1, 'x').rect(20, 37, 8, 1, 'u').rect(20, 43, 8, 1, 'x').stamp(23, 45, ['xx', 'xx', 'vv']);
        glass(p, 21, 38, 6, 5, o.night, 1);
      });
      part(px, o, 2, function (p) {                                             // canopy with a board of little pictures
        box(p, 3, 24, 42, 10, 'r', 'trb');
        p.rect(6, 26, 36, 5, 'X').rect(6, 31, 36, 1, 'x');
        for (i = 0; i < 19; i++) p.set(5 + i * 2, 25, bulb(i)).set(5 + i * 2, 32, bulb(i + 1));
        for (i = 0; i < 4; i++) p.set(4, 26 + i * 2, bulb(i)).set(43, 26 + i * 2, bulb(i + 1));
        p.stamp(9, 26, [
          '.qq.qq......n.........u...',
          'qqqqqqq....nn.n......uuu..',
          '.qqqqq....nnn.nn...uuuuuuu',
          '..qqq....mmmmmmmm...uuuuu.',
          '...q......mmmmmm....uu.uu.'
        ]);
      });
    }
  });

  G.defBuild('hospital', {
    sw: 64, sh: 54, line: false, snow: false, lights: [[32, 19, 1.4], [32, 45, 1.8], [11, 36, 1.4], [53, 36, 1.4]],
    draw: function (px, o) {
      function ward(p, x, y, i) {                                               // one window; some rooms sleep at night
        var lit = o.night && G.hash(i, 3, 8) > 0.3;
        p.rect(x - 1, y - 1, 8, 1, '2').rect(x - 1, y + 7, 8, 1, 'w').rect(x - 1, y + 8, 8, 1, '2');
        if (o.night && !lit) p.rect(x, y, 6, 2, 'm').rect(x, y + 2, 6, 5, 'l'); else glass(p, x, y, 6, 7, lit, i * 3);
        p.rect(x + 3, y, 1, 7, '1');
      }
      part(px, o, 2, function (p) {                                             // vents
        box(p, 6, 12, 6, 5, '2', 'tr'); p.rect(7, 14, 3, 1, '4');
        p.rect(51, 11, 1, 6, '2').rect(52, 11, 1, 6, '4').rect(54, 13, 1, 4, '2').rect(55, 13, 1, 4, '4');
      });
      part(px, o, 3, function (p) {                                             // two wings with flat roofs
        p.rect(3, 16, 58, 1, '2').rect(3, 17, 58, 4, '3').rect(2, 21, 60, 1, 'w').rect(2, 22, 60, 1, '2').rect(2, 23, 60, 1, '3');
        p.rect(2, 24, 60, 28, '1').rect(2, 24, 1, 28, 'w').rect(60, 24, 2, 28, '2').rect(43, 24, 2, 26, '2');
        p.rect(2, 36, 60, 1, 'H').rect(2, 37, 60, 1, 'F').rect(2, 50, 60, 1, '2').rect(2, 51, 60, 1, '3');
        [4, 12, 46, 54].forEach(function (x, i) { ward(p, x, 26, i); ward(p, x, 40, i + 6); });
      });
      part(px, o, 3, function (p) {                                             // the tall middle
        p.rect(22, 3, 20, 1, '2').rect(22, 4, 20, 3, '3').rect(21, 7, 22, 45, 'w').rect(21, 8, 22, 2, '2').rect(40, 10, 3, 42, '1').rect(21, 50, 22, 2, '2');
      });
      part(px, o, 0, function (p) {
        p.stamp(26, 14, [
          '..rrr...rrr..',
          '.rssrr.rrrrr.',
          'rsSsrrrrrrrrq',
          'rsssrrrrrrrrq',
          'rsrrrrrrrrrrq',
          '.rrrrrrrrrrq.',
          '..rrrrrrrrq..',
          '...rrrrrrq...',
          '....rrrrq....',
          '.....rrq.....',
          '......q......'
        ]);
      });
      part(px, o, 0, function (p) {                                             // glass doors under a canopy
        box(p, 26, 38, 12, 14, 'F', 'l');
        glass(p, 27, 39, 4, 13, o.night, 2); glass(p, 33, 39, 4, 13, o.night, 5);
        p.rect(30, 45, 1, 3, 'w').rect(33, 45, 1, 3, 'w');
      });
      part(px, o, 2, function (p) { box(p, 23, 32, 18, 4, 'F', 'tb'); p.rect(24, 36, 1, 16, '3').rect(39, 36, 1, 16, '3'); });
      part(px, o, 1, function (p) {                                             // clipped bushes, in flower half the year
        [3, 44].forEach(function (x) { box(p, x, 48, 17, 5, 'h'); p.rect(x + 1, 47, 15, 1, 'i').rect(x, 48, 17, 1, 'h').set(x, 48, 'i'); });
        fleck(p, 1, 47, 62, 6, 'h', 'g', 0.25, 6); fleck(p, 1, 47, 62, 5, 'h', 'i', 0.2, 7);
        if (o.season < 2) fleck(p, 1, 47, 62, 5, 'h', o.season ? 'x' : 'C', 0.14, 8);
      });
    }
  });

  G.defBuild('solar_panel', {
    sw: 32, sh: 20,
    draw: function (px, o) {
      var x, y, u, v, dx, shine = Math.floor(o.v * 4) * 2;
      // stand
      px.rect(7, 14, 1, 4, '2').rect(8, 14, 1, 4, '4').rect(24, 14, 1, 4, '2').rect(25, 14, 1, 4, '4').rect(6, 18, 4, 1, '3').rect(23, 18, 7, 1, '3');
      px.line(27, 6, 28, 17, '4').line(28, 6, 29, 17, '5');
      // the rows shift left on the way down, so that it leans towards the sun
      for (y = 2; y <= 15; y++) for (x = 0, dx = 1 + Math.round((15 - y) * 0.3); x < 26; x++) {
        u = (x - 1) % 6; v = (y - 3) % 4;
        px.set(x + dx, y, y === 2 || x === 0 ? 'w' : y === 15 ? '4' : y === 14 || x === 25 ? '2' :      // frame
          u === 5 || v === 3 || u + v === 0 ? 'n' : u * v === 0 ? 'm' : 'l');                           // cells with a lit edge
      }
      for (y = 4; y <= 12; y++) {                                               // glint of the sun, or a little moonlight
        x = 15 - y + shine;
        px.set(x, y, o.night ? 'm' : 'o').set(x + 1, y, o.night ? 'n' : 'O').set(x + 4, y, o.night ? 'm' : 'o');
      }
    }
  });

  /* Three long blades; four pictures make a third of a turn, which looks like endless turning. */
  G.defBuild('wind_turbine', {
    sw: 44, sh: 82, frames: 4, line: false, snow: false, lights: [[22, 18, 0.7], [22, 69, 0.9]],
    draw: function (px, o) {
      var cx = 22, cy = 23;
      part(px, o, 0, function (p) {
        var x, y, i, w, s;
        for (y = 26; y <= 77; y++) {                                            // tower: a pixel wider every nine rows, left and right in turn
          i = Math.floor((y - 26) / 9); w = 4 + i;
          for (x = 0; x < w; x++) { s = (x + 0.5) / w; p.set(cx - 2 - (i >> 1) + x, y, s < 0.3 ? 'w' : s < 0.62 ? '1' : s < 0.86 ? '2' : '3'); }
        }
        // door, lamp and concrete foot
        p.rect(20, 69, 5, 9, '3').rect(20, 69, 5, 1, '2').rect(21, 70, 3, 8, 'F').rect(21, 70, 1, 8, 'H').set(23, 74, 'x').set(22, 68, o.night ? 'X' : 'v');
        p.rect(14, 78, 16, 1, '1').rect(13, 79, 18, 1, '3').rect(13, 79, 4, 1, '2').rect(13, 80, 18, 1, '4');
        if (o.season === 3) p.rect(14, 78, 6, 1, 'w').rect(25, 78, 5, 1, 'w').rect(13, 79, 3, 1, 'O');
        // housing behind the hub, with a warning light
        box(p, 19, 19, 7, 8, '2', 'lrb');
        p.rect(20, 18, 5, 1, '1').set(22, 17, o.night ? 'r' : 'q');
      });
      part(px, o, 0, function (p) {                                             // blades, measured along (r) and across (s) their direction
        for (var i = 0; i < 3; i++) for (var y = 1; y < 46; y++) for (var x = 1; x < 43; x++) {
          var a = (i / 3 + o.frame / 12) * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), d = Math.sin(a);
          var r = (x - cx) * c + (y - cy) * d, s = (y - cy) * c - (x - cx) * d, half = r < 6 ? 0.9 + (r - 2) * 0.4 : 2.5 * (1 - (r - 6) / 18);
          if (r > 2 && r < 20.6 && s > -0.75 && s < half) p.set(x, y, (r > 14.4 && r < 17.6 ? 'rq' : 'w2')[s > half * 0.4 ? 1 : 0]);
        }
        p.disc(cx, cy, 2.4, '2').disc(cx - 0.5, cy - 0.5, 1.6, 'w').set(cx + 1, cy + 1, '3');
      });
    }
  });

  /* state 0 waits on the pad beside its tower, quite still (the frames of the flame flicker fast), state 1 climbs on its flame:
     nothing of the ground is drawn then */
  var FLAME = [                                                                 // half widths, row by row
    [5, 6, 6, 6, 6, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 1, 1, 0],
    [5, 5, 6, 6, 7, 6, 6, 6, 5, 5, 5, 4, 4, 3, 3, 2, 2, 2, 1, 1, 1, 0, 0]
  ], PORTHOLE = {
    day: ['..333..', '.4oOo3.', '4oOonn2', '4OonnmX', '4onnmm2', '.4nmm2.', '..222..'],
    night: ['..333..', '.4xXx3.', '4xXXXx2', '4XXXxx2', '4xXxxv2', '.4xxv2.', '..222..']
  };
  G.defBuild('rocket', {
    sw: 32, sh: 92, frames: 2, snow: false, lights: [[14, 80, 2.4], [27, 8, 0.8], [14, 40, 0.8]],
    draw: function (px, o) {
      var fly = o.state === 1, f = o.frame % 2, cx = 14, top = fly ? 1 : 16, tall = 60, foot = top + tall, x, y, i, k, half;
      if (fly) {
        FLAME[f].forEach(function (w, i) {
          y = foot + 4 + i;
          px.rect(cx - w, y, w * 2 + 1, 1, 'r');
          if (w > 1) px.rect(cx - w + 1, y, w * 2 - 1, 1, 'u');
          if (w > 2 && i) px.rect(cx - w + 2, y, w * 2 - 3, 1, 'v');
          if (w > 3) px.rect(cx - w + 4, y, w * 2 - 7, 1, 'X');
        });
      } else {
        // launch tower: a lattice with two arms and a warning light
        for (y = 14; y < 84; y++) {
          i = (y - 14) % 14;
          px.set(23, y, 'u').set(30, y, 't').set(23 + (i < 7 ? i : 14 - i), y, i < 7 ? 'v' : 't');
          if (i === 0) px.rect(23, y, 8, 1, 'u');
        }
        px.rect(27, 8, 1, 6, 't').set(27, 7, 'r').rect(23, 13, 8, 1, 'v');
        [34, 55].forEach(function (y) { px.rect(19, y, 5, 1, 'v').rect(19, y + 1, 5, 1, 't'); });
        // concrete pad
        px.rect(2, 83, 28, 1, '1').rect(2, 84, 28, 2, '2').rect(1, 86, 30, 1, '3').rect(1, 87, 30, 4, '4');
        for (x = 2; x < 30; x += 4) px.rect(x, 88, 2, 2, 'v');
      }
      // nozzle and side fins
      px.rect(cx - 3, foot, 7, 1, '3').rect(cx - 4, foot + 1, 9, 2, '4').rect(cx - 4, foot + 1, 2, 2, '2').rect(cx - 4, foot + 3, 9, 1, '5');
      [[-1, 'r', 's', 's'], [1, 'q', 'r', 'p']].forEach(function (s) {
        var d = s[0], fin = [[6, 40], [12, 54], [12, 67], [9, 67], [8, 61], [4, 57]].map(function (q) { return [cx + d * q[0], top + q[1]]; });
        px.poly(fin, s[1]).line(cx + d * 7, top + 42, cx + d * 12, top + 54, s[2]).line(cx + d * 12, top + 55, cx + d * 12, top + 66, s[3]);
      });
      // body: one even curve from the nose to a waist above the nozzle, red at the nose and in two bands
      for (y = 0; y < tall; y++) {
        k = y / tall; half = k < 0.45 ? 7.5 * Math.sin(Math.pow(k / 0.45, 0.8) * Math.PI / 2) : 7.5 - Math.pow((k - 0.45) / 0.55, 2) * 3.5;
        for (x = Math.ceil(cx - half - 0.3); x <= cx + half + 0.3; x++) {
          k = (x - cx) / Math.max(half, 1); i = k < -0.75 ? 1 : k < -0.2 ? 0 : k < 0.25 ? 1 : k < 0.65 ? 2 : 3;
          px.set(x, top + y, (y < 14 || y === 16 || (y > 45 && y < 49) ? 'srqp' : 'w123')[i]);
        }
      }
      px.rect(cx - 7, top + 33, 15, 1, '3').rect(cx - 6, top + 33, 6, 1, '2');
      // round window, hatch, middle fin
      px.stamp(cx - 3, top + 21, PORTHOLE[o.night ? 'night' : 'day']);
      px.stamp(cx - 2, top + 37, ['33333', '31223', '31223', '31253', '31223', '31223']);
      px.rect(cx, top + 48, 1, 19, 'r').rect(cx - 1, top + 50, 1, 17, 's').rect(cx + 1, top + 50, 1, 17, 'p');
      if (!fly) {
        if (o.season === 3) px.snow(2);
        puff(px, 3, 78, 3); puff(px, 19, 81, 1);                                // mist from the cold fuel
      }
    }
  });

  /* ================================ buildings Claude dreams up ================================
     Ten designs that fit almost any idea. Large surfaces take the first paint letter (M), details the second (T); wood,
     stone, glass and leaves keep their own colors. usual is the paint when none is given. */
  function dream(id, usual, def) {
    G.defBuild(id, Object.assign({ sw: 32, sh: 39, line: false, snow: false }, def, {
      draw: function (px, o) { def.draw(px, o); recolor(px, o.paint, usual); }
    }));
  }

  dream('any_hut', 'vr', {
    smoke: [16, 2], lights: [[15, 32, 1.5]],
    draw: function (px, o) {
      part(px, o, 0, function (p) {                                             // round clay wall with painted triangles
        for (var x = 5; x <= 26; x++) {
          var c = x > 21 ? 'V' : 'T', k = Math.abs(x % 4 - 2);
          p.rect(x, 20, 1, x < 7 || x > 24 ? 16 : x < 9 || x > 22 ? 17 : 18, x < 8 ? 'E' : x < 18 ? 'e' : x < 23 ? 'd' : 'c');
          p.set(x, 27, c).set(x, 32, c).rect(x, 29 + k, 1, 3 - k, c);
        }
      });
      part(px, o, 0, function (p) {                                             // doorway with its curtain tied aside
        box(p, 11, 24, 9, 14, 'c', 'tl');
        p.rect(12, 25, 7, 13, o.night ? 'v' : 'a').rect(12, 25, 7, 2, o.night ? 'u' : 'k');
        p.stamp(12, 25, [
          'UTTVTTV',
          'UTTVTV.',
          'UTTVV..',
          'UTTV...',
          'UTV....',
          'UTV....',
          'WUT....',
          'UTV....',
          'UTTV...',
          'UTTV...',
          'UTVTV..',
          'UTVTV..',
          'UTVTV..'
        ]);
      });
      part(px, o, 0.5, function (p) { cone(p, 15.5, 5, 20, 14.5, 3, 3, 'M', 3); });
      part(px, o, 1, function (p) { p.stamp(12, 1, ['...LM...', '..LPMN..', '..LMMN..', '..UTTV..', '.LPMMNN.']); });
      part(px, o, 1, function (p) {                                             // a painted pot, or a basket of apples
        if (o.v < 0.75) p.stamp(24, 31, ['.UTTV.', '..bb..', '.Ssst.', 'sSsttb', 'UTTTTV', 'sstttb', '.ttbb.']);
        else p.stamp(23, 32, ['.sr.rs.', 'srrsrrq', 'eEeEede', 'dcdcdcb', 'cdcdcdb', '.cdcdb.']);
      });
      part(px, o, 1, function (p) { p.stamp(2, 35, ['.22..', '2333.', '34443']); });
    }
  });

  dream('any_house', 'rm', {
    smoke: [25, 2], lights: [[21, 29, 1.4], [10, 31, 1]],
    draw: function (px, o) {
      part(px, o, 1, function (p) { box(p, 23, 5, 5, 11, '3', 'lr'); box(p, 22, 3, 7, 2, '2', 't'); p.rect(24, 8, 2, 1, '4').rect(25, 11, 2, 1, '4'); });
      part(px, o, 0, function (p) {
        p.rect(4, 20, 24, 18, 'E').rect(4, 20, 1, 18, 'w').rect(25, 20, 3, 18, 'e').rect(4, 36, 24, 1, '2').rect(4, 37, 24, 1, '3');
      });
      part(px, o, 0, function (p) {                                             // door
        box(p, 6, 26, 9, 12, 'c'); box(p, 7, 27, 7, 11, 'T', 'lr');
        p.rect(10, 27, 1, 11, 'V').rect(9, 29, 3, 3, o.night ? 'x' : 'o').set(9, 29, o.night ? 'X' : 'O').set(12, 34, 'x');
      });
      part(px, o, 0, function (p) {                                             // window with shutters
        box(p, 16, 26, 11, 6, 'T', 'lr');
        p.set(17, 27, 'V').set(17, 29, 'V').set(25, 28, 'V').set(25, 30, 'V').rect(18, 26, 7, 6, 'w');
        glass(p, 19, 27, 5, 5, o.night, 1); p.rect(21, 27, 1, 5, 'w');
      });
      part(px, o, 1, function (p) {                                             // flower box
        p.rect(17, 33, 9, 1, 'c').rect(17, 34, 9, 1, 'b');
        if (o.season < 3) p.stamp(17, 31, ['.L...M...', 'iMhLiiMLi']); else p.rect(18, 32, 7, 1, 'h');
      });
      part(px, o, 0.55, function (p) { slates(p, 6, 25, 9, 1, 30, 22, 'M', 2); p.rect(6, 9, 20, 1, 'P').rect(1, 23, 30, 1, 'N'); });
      part(px, o, 2, function (p) {                                             // a little window in the roof
        p.poly([[7, 20], [7, 15], [11, 10], [15, 15], [15, 20]], 'E').rect(14, 15, 2, 6, 'e');
        for (var x = 0; x < 5; x++) p.rect(6 + x, 15 - x, 1, 2, 'U').rect(16 - x, 15 - x, 1, 2, 'V');
        p.set(11, 11, 'T').rect(9, 19, 5, 1, 'w'); glass(p, 10, 15, 3, 4, o.night, 1);
      });
    }
  });

  dream('any_tower', 'dq', {
    sh: 54, lights: [[16, 17, 1.8], [15, 47, 1]],
    draw: function (px, o) {
      part(px, o, 0, function (p) { p.rect(9, 24, 14, 10, 'M').rect(8, 34, 16, 10, 'M').rect(7, 44, 18, 9, 'M'); ashlar(p, 5, 25, 22, 28, 'M', 2); });
      part(px, o, 0, function (p) {                                             // door
        arch(p, 13, 42, 6, 11, 'T', 1, '2');
        p.rect(13, 45, 1, 8, 'U').rect(15, 43, 1, 10, 'V').rect(18, 45, 1, 8, 'V').set(17, 48, 'x');
      });
      part(px, o, 0, function (p) { arch(p, 14, 30, 4, 7, o.night ? 'x' : 'K', 1, '2'); });
      part(px, o, 0, function (p) {                                             // lookout with a lantern in it
        p.rect(9, 11, 14, 12, o.night ? 'v' : 'K').rect(9, 11, 14, 3, o.night ? 'u' : 'k');
        [8, 12, 18, 22].forEach(function (x) { p.rect(x, 12, 1, 11, 'L').rect(x + 1, 12, 1, 2, 'M').rect(x + 1, 14, 1, 9, 'N'); });
        p.rect(15, 14, 2, 1, 'v').rect(15, 15, 2, 3, o.night ? 'w' : 'x').rect(15, 18, 2, 1, 'u');
      });
      part(px, o, 2, function (p) {                                             // balcony on its brackets
        box(p, 6, 22, 20, 3, 'M', 'rb'); p.rect(6, 22, 20, 1, 'P');
        for (var x = 7; x < 25; x += 4) p.rect(x, 25, 2, 2, 'N');
      });
      part(px, o, 0.5, function (p) { slates(p, 15, 16, 3, 4, 27, 13, 'T', 5); });
      part(px, o, 0, function (p) { p.stamp(15, 1, ['xx', 'xu']); });
    }
  });

  dream('any_dome', 'ot', {
    sh: 38, lights: [[16, 31, 1.4], [16, 9, 0.8]],
    draw: function (px, o) {
      part(px, o, 0, function (p) {                                             // round wall
        [[3, 'L'], [5, 'P'], [9, 'L'], [12, 'M'], [21, 'N'], [26, 'G']].forEach(function (s) { p.rect(s[0], 24, 29 - s[0], 12, s[1]); });
        p.rect(3, 35, 18, 1, '2').rect(21, 35, 8, 1, '3').rect(4, 36, 24, 1, '3');
      });
      part(px, o, 0.4, function (p) {                                           // ribbed roof
        dome(p, 15.5, 25, 14, 17, 'M');
        [-10, -4, 4, 10].forEach(function (k) {
          for (var y = 9; y <= 25; y++) p.set(15.5 + k * Math.sqrt(Math.max(0, 1 - Math.pow((25 - y) / 17, 2))), y, k < 0 ? 'N' : 'G');
        });
        for (var x = 0; x < 32; x++) if (p.get(x, 17) !== '.') p.set(x, 17, 'PL'.indexOf(p.get(x, 17)) >= 0 ? 'M' : 'N');
      });
      part(px, o, 1, function (p) {
        box(p, 1, 24, 30, 3, 'T', 'tb'); p.rect(26, 25, 5, 1, 'V');
        for (var x = 3; x < 30; x += 4) p.set(x, 25, 'W');
      });
      [4, 22].forEach(function (x) {
        part(px, o, 0, function (p) { p.stamp(x, 28, ['.UTT.', 'UooOT', 'ToOnV', 'TOnnV', '.TVV.']); if (o.night) p.swap({ O: 'X', o: 'x', n: 'v' }); });
      });
      part(px, o, 0, function (p) {                                             // door, half open
        arch(p, 13, 28, 7, 9, o.night ? 'v' : 'K', 1, 'T');
        p.stamp(13, 29, ['.TV', 'TTV', 'UTV', 'UTV', 'UxV', 'UTV', 'UTV', 'UTV']);
      });
      part(px, o, 1, function (p) {                                             // skylight with a gilded tip
        box(p, 13, 6, 6, 3, 'T', 'lr');
        p.rect(14, 5, 4, 1, 'U').rect(14, 7, 4, 2, o.night ? 'x' : 'O').stamp(15, 2, ['Xv', 'vv', 'vv']);
      });
    }
  });

  dream('any_shed', 'rw', {
    sh: 38, lights: [[25, 24, 1.1]],
    draw: function (px, o) {
      part(px, o, 0, function (p) {                                             // barn front
        clad(p, [[3, 37], [3, 19], [6, 11], [12.5, 5], [19, 11], [22, 19], [22, 37]], function (q) { boards(q, 3, 4, 20, 33, 'M', 6); });
        p.rect(3, 36, 20, 1, '4');
      });
      part(px, o, 0, function (p) {                                             // double door, one brace in each leaf
        box(p, 6, 21, 14, 16, 'T', '');
        [7, 14].forEach(function (x) { p.stamp(x, 22, ['NNNNN', 'MMNMM', 'MMNMM', 'MMNMM', 'MMNMM']).rect(x, 28, 5, 1, 'V').rect(x, 29, 5, 7, 'N'); });
        p.line(7, 35, 11, 29, 'T').line(7, 34, 10, 29, 'T').line(14, 29, 18, 35, 'T').line(15, 29, 18, 34, 'T');
        p.rect(13, 22, 1, 15, 'V').rect(19, 22, 1, 15, 'V').rect(6, 36, 14, 1, 'V');
      });
      part(px, o, 0, function (p) { box(p, 9, 11, 7, 7, 'T', 'r'); p.rect(10, 12, 5, 6, 'a').stamp(10, 14, ['..x..', '.xXv.', 'xvxvu', 'vxvuv']); });
      part(px, o, 3, function (p) {                                             // trim along the bent roof
        [[1, 20, 5, 10], [5, 10, 12, 3]].forEach(function (l) {
          for (var y = 0; y < 3; y++) p.line(l[0], l[1] + y, l[2], l[3] + y, 'TTV'[y]).line(25 - l[0], l[1] + y, 25 - l[2], l[3] + y, 'TVV'[y]);
        });
      });
      part(px, o, 1, function (p) {                                             // barrel
        column(p, 24, 28, 6, 8, 'c');
        p.rect(24, 28, 6, 1, 'e').stamp(24, 30, ['224444']).stamp(24, 34, ['224444']);
      });
      part(px, o, 0, function (p) { p.rect(23, 21, 4, 1, '4').rect(24, 22, 3, 3, o.night ? 'X' : 'v').set(24, 22, 'X').rect(24, 25, 3, 1, '4'); });
    }
  });

  dream('any_stall', 'rF', {
    lights: [[24, 18, 1.8]],
    draw: function (px, o) {
      var stripe = 'w1XxeEO'.indexOf((o.paint || 'r')[0]) < 0 ? 'ww112' : 'UTVVQ';     // white stripes, unless the first color is pale itself
      part(px, o, 0, function (p) {                                             // shelf in the shade
        p.rect(4, 12, 24, 16, 'b').rect(4, 12, 24, 4, 'a').rect(4, 20, 24, 1, 'c').rect(4, 21, 24, 1, 'a');
        p.stamp(6, 16, ['.st..HF..xv.', 'sstt.HF.xvvu', 'ssttbFD.vvuu', '.tt..FD..uu.']);
      });
      part(px, o, 0, function (p) { p.stamp(23, 14, ['.4.', '444']).rect(23, 16, 3, 3, o.night ? 'X' : 'v').set(23, 16, 'X').rect(23, 19, 3, 1, '4'); });
      part(px, o, 0, function (p) { [2, 28].forEach(function (x) { p.rect(x, 12, 1, 26, 'e').rect(x + 1, 12, 1, 26, 'c'); }); });
      part(px, o, 0, function (p) {                                             // cloth over the counter
        var x;
        p.rect(3, 27, 26, 11, 'T').rect(25, 28, 4, 10, 'V').rect(3, 27, 26, 1, 'U');
        for (x = 6; x < 28; x += 5) p.rect(x, 28, 1, 10, 'V').rect(x + 1, 29, 1, 9, x < 22 ? 'U' : 'T');
        for (x = 3; x < 29; x++) p.set(x, 35 + (x % 4 < 2 ? 0 : 1), 'M');
      });
      part(px, o, 1, function (p) { p.rect(1, 25, 30, 1, 'E').rect(1, 26, 30, 1, 'e').rect(1, 27, 30, 1, 'c'); });
      [[4, ['.srr.rs.', 'srqrsrrq', 'dedededc', '.cdcdcb.']], [13, ['.eEddeEd', 'eEddeEdc', 'dedededc', '.cdcdcb.']],
        [22, ['.jihjig', 'jihgihg', 'dededec', '.cdcdb.']]].forEach(function (b) { part(px, o, 0, function (p) { p.stamp(b[0], 21, b[1]); }); });
      part(px, o, 2, function (p) {                                             // striped awning with a scalloped edge
        for (var i = 0; i < 30; i++) {
          var c = Math.floor(i / 5) % 2 ? stripe : 'LMNNG', y = i < 2 || i > 27 ? 6 : 5, dim = i > 22 ? 1 : 0;
          p.rect(1 + i, y, 1, 7, c[1 + dim]).set(1 + i, y, c[0]).set(1 + i, 12, c[3]).rect(1 + i, 13, 1, [1, 2, 3, 2, 1][i % 5], c[3 + dim]);
        }
      });
      part(px, o, 1, function (p) { box(p, 11, 1, 10, 7, 'T'); p.stamp(13, 2, ['..bi..', '.MMbM.', 'MLMMMN', 'MMMMMN', '.MMMN.']); });
    }
  });

  /* A stone gate on steps, with a sun disc hanging in it. */
  dream('any_monument', '2v', {
    lights: [[13, 29, 1], [18, 29, 1]],
    draw: function (px, o) {
      part(px, o, 1, function (p) {                                             // two steps
        box(p, 1, 34, 30, 4, 'M'); p.rect(1, 34, 30, 1, 'P').rect(9, 35, 1, 2, 'N').rect(19, 35, 1, 2, 'N').rect(26, 35, 4, 2, 'N');
      });
      part(px, o, 1, function (p) { box(p, 4, 31, 24, 3, 'M'); p.rect(4, 31, 24, 1, 'P').rect(14, 32, 1, 1, 'N').rect(23, 32, 4, 1, 'N'); });
      [6, 21].forEach(function (x) {                                            // pillars with painted feet and heads
        part(px, o, 0, function (p) {
          column(p, x, 12, 5, 19, 'M');
          p.rect(x, 17, 5, 1, 'N').rect(x, 22, 5, 1, 'N').rect(x, 27, 5, 1, 'N');
          [[12, 'UTTTV'], [13, 'TTTVV'], [29, 'UTTTV'], [30, 'TTTVV']].forEach(function (r) { p.stamp(x, r[0], [r[1]]); });
        });
      });
      part(px, o, 2, function (p) {                                             // lintel, stepped at the top
        p.rect(9, 2, 14, 3, 'M').rect(9, 2, 14, 1, 'P').rect(18, 3, 5, 2, 'N');
        box(p, 3, 5, 26, 6, 'M'); p.rect(3, 5, 26, 1, 'P').rect(23, 6, 5, 4, 'N').rect(9, 5, 14, 1, 'N');
        for (var x = 5; x < 27; x++) p.set(x, 7 + Math.abs(x % 4 - 2), x < 22 ? 'T' : 'V');
      });
      part(px, o, 0, function (p) {                                             // the disc on its two cords
        p.rect(13, 11, 1, 6, 'd').rect(18, 11, 1, 6, 'c');
        p.stamp(10, 15, [
          '....UUTT....',
          '..UUTTTTTT..',
          '.UTTVVVVTTV.',
          '.UTVMMMMNTV.',
          'UTVMMTTNNUTV',
          'TTVMTWUVNUTV',
          'TTVMTUTVNUTV',
          'TTVMNVVNNUVV',
          '.TTNNNNNUTV.',
          '.TTTUUUUTVV.',
          '..TTTTTVVV..',
          '....VVVV....'
        ]);
      });
      part(px, o, 1, function (p) {                                             // flowers along the foot
        [1, 25].forEach(function (x) { p.stamp(x, 32, ['.h.T..', 'hTih.h', 'ihhTih', 'hghhhg']); if (o.season === 3) p.swap({ T: 'h' }); });
      });
      if (o.night) [13, 18].forEach(function (x) {                               // people leave candles here at dusk
        part(px, o, 0, function (p) { p.rect(x, 31, 1, 3, 'E').rect(x, 29, 1, 2, 'X'); });
      });
    }
  });

  /* A cottage garden: tall flowers behind a picket fence, and a leafy arch over the way in. */
  dream('any_garden', 'wC', {
    lights: [[16, 12, 1.4]],
    draw: function (px, o) {
      var winter = o.season === 3, stalk = winter ? 'c' : 'i';
      part(px, o, 2, function (p) {                                             // hedge at the back
        p.rect(3, 13, 26, 1, 'h').rect(2, 14, 28, 2, 'h').rect(2, 16, 28, 16, 'g');
        fleck(p, 2, 13, 28, 14, 'g', 'f', 0.22, 2); fleck(p, 2, 13, 28, 14, 'g', 'h', 0.25, 5); fleck(p, 2, 13, 28, 3, 'h', 'i', 0.4, 6);
      });
      px.rect(12, 26, 8, 12, 'e').rect(13, 24, 6, 2, 'd').rect(1, 28, 10, 9, 'h').rect(21, 28, 10, 9, 'h');
      fleck(px, 12, 26, 8, 12, 'e', 'd', 0.25, 3);
      part(px, o, 1, function (p) {                                             // bird bath
        p.rect(12, 20, 8, 1, '1').rect(13, 20, 6, 1, winter ? 'O' : 'o').rect(13, 21, 6, 1, '1');
        p.rect(15, 22, 1, 4, '2').rect(16, 22, 1, 4, '3').rect(14, 26, 4, 1, '3');
      });
      [[2, 19], [6, 15], [22, 16], [26, 20]].forEach(function (b) {             // tall flowers
        px.rect(b[0] + 1, b[1] + 3, 1, 14, stalk).set(b[0], b[1] + 8, stalk).set(b[0] + 2, b[1] + 6, stalk);
        if (!winter) part(px, o, 0, function (p) { p.stamp(b[0], b[1], ['.UT.', 'UTxT', 'TxvV', '.TV.']); });
      });
      part(px, o, 1, function (p) {                                             // picket fence
        [1, 4, 7, 22, 25, 28].forEach(function (x) { p.rect(x, 28, 1, 10, 'L').rect(x + 1, 29, 1, 8, 'M').set(x + 1, 37, 'N'); });
        [1, 22].forEach(function (x) { p.rect(x, 31, 9, 1, 'M').rect(x, 34, 9, 1, 'N'); });
      });
      part(px, o, 0, function (p) { [9, 21].forEach(function (x) { p.rect(x, 9, 1, 29, 'L').rect(x + 1, 9, 1, 29, 'N'); }); });
      part(px, o, 2, function (p) {                                             // leaves and blossoms over the arch
        p.oval(15.5, 11, 9.4, 9, 'g').oval(15, 10.4, 8.6, 8.2, 'h').oval(15.5, 14, 5, 7, '.').rect(5, 13, 22, 9, '.');
        p.rect(7, 12, 5, 4, 'h').rect(7, 16, 4, 1, 'g').rect(20, 12, 5, 6, 'h').rect(21, 18, 3, 2, 'g');
        fleck(p, 5, 1, 22, 20, 'h', 'i', 0.25, 4); fleck(p, 5, 1, 22, 20, 'h', 'g', 0.2, 8);
        if (!winter) [[8, 8], [11, 4], [16, 3], [21, 6], [23, 11], [8, 13], [22, 15]].forEach(function (b) { p.stamp(b[0], b[1], ['WT', 'TV']); });
      });
      part(px, o, 0, function (p) { p.stamp(15, 8, ['4', '4']).rect(14, 10, 3, 3, o.night ? 'X' : 'v').set(14, 10, 'X').rect(14, 13, 3, 1, '4'); });
    }
  });

  /* A cog of eight teeth in two positions, half a tooth apart. */
  var COG = [[
    '......###......',
    '......###......',
    '..##.#####.##..',
    '..###########..',
    '...#########...',
    '..###########..',
    '###############',
    '###############',
    '###############',
    '..###########..',
    '...#########...',
    '..###########..',
    '..##.#####.##..',
    '......###......',
    '......###......'
  ], [
    '....##...##....',
    '....##...##....',
    '...#########...',
    '..###########..',
    '###############',
    '###############',
    '..###########..',
    '..###########..',
    '..###########..',
    '###############',
    '###############',
    '..###########..',
    '...#########...',
    '....##...##....',
    '....##...##....'
  ]];
  dream('any_machine', 'Fv', {
    frames: 2, smoke: [8, 2], lights: [[9, 27, 1.4]],
    draw: function (px, o) {
      var f = o.frame % 2;
      part(px, o, 1, function (p) { column(p, 6, 4, 4, 12, '3'); p.rect(6, 8, 4, 1, 'v').stamp(5, 3, ['111222', '444444']); });
      part(px, o, 1, function (p) {                                             // bent pipe with a brass joint
        p.rect(12, 9, 14, 1, '1').rect(12, 10, 1, 7, '2').rect(13, 10, 12, 1, '3').rect(13, 11, 1, 6, '3').rect(14, 11, 9, 1, '4');
        p.rect(23, 10, 1, 12, '2').rect(24, 10, 1, 12, '3').rect(25, 10, 1, 12, '4').rect(22, 15, 5, 1, 'x').rect(22, 16, 5, 1, 'v');
      });
      part(px, o, 2, function (p) {                                             // riveted body
        p.rect(3, 16, 19, 19, 'N').rect(4, 15, 17, 1, 'P').rect(3, 16, 17, 17, 'P').rect(4, 16, 16, 17, 'L').rect(5, 17, 15, 16, 'M');
        [[6, 18], [18, 18], [6, 31]].forEach(function (r) { p.stamp(r[0], r[1], ['PN', 'N.']); });
      });
      part(px, o, 0, function (p) { box(p, 5, 35, 4, 3, '4', 't'); box(p, 17, 35, 4, 3, '4', 't'); });
      part(px, o, 0, function (p) {                                             // fire behind a round pane
        p.disc(8.5, 26.5, 3.6, 'T').rect(6, 24, 1, 2, 'U').rect(7, 23, 2, 1, 'U').rect(11, 27, 1, 2, 'V').rect(7, 25, 4, 4, 'r');
        p.stamp(7, 25, f ? ['....', '.x..', 'xXxu', 'vXvu'] : ['....', '..v.', 'uvXu', 'vXxv']);
      });
      part(px, o, 0, function (p) { p.stamp(13, 18, ['.www.', 'wwww1', 'wwkw1', 'wwww1', '.111.']).set(f ? 16 : 14, 19, 'r'); });
      part(px, o, 0, function (p) {
        COG[f].forEach(function (row, j) {
          for (var i = 0; i < 15; i++) if (row[i] === '#') p.set(15 + i, 22 + j, i + j < 10 ? 'U' : i + j > 19 ? 'V' : 'T');
        });
        p.stamp(20, 27, ['VVVVV', 'VkkkU', 'Vk2kU', 'VkkkU', 'VUUUU']);
      });
    }
  });

  dream('any_pool', '2F', {
    frames: 2,
    draw: function (px, o) {
      var f = o.frame % 2;
      part(px, o, 2, function (p) { p.poly([[5, 26], [5, 11], [8, 7], [13, 4], [18, 4], [23, 7], [26, 11], [26, 26]], 'M'); ashlar(p, 5, 4, 22, 22, 'M', 3); });
      part(px, o, 0, function (p) {                                             // band of little tiles
        p.rect(7, 12, 18, 1, 'U').rect(7, 13, 18, 2, 'T');
        for (var x = 8; x < 25; x += 3) p.set(x, 13, 'W').set(x + 1, 14, 'V');
      });
      part(px, o, 0, function (p) {                                             // stone rim, then the water
        var i, r, x, y;
        p.oval(15.5, 29.5, 14, 8.6, 'N').oval(15.5, 27.5, 14, 8.4, 'M').oval(14.8, 27, 13, 7.6, 'L').oval(15.5, 27.8, 12.6, 7.4, 'M');
        for (i = 0; i < 14; i++) for (r = 11.4; r < 14; r += 0.5) {             // joints between the stones
          x = 15.5 + r * Math.cos((i + 0.5) / 7 * Math.PI); y = 27.5 + r * 0.6 * Math.sin((i + 0.5) / 7 * Math.PI);
          if (p.get(Math.round(x), Math.round(y)) !== '.') p.set(x, y, 'N');
        }
        p.rect(12, 35, 1, 2, 'G').rect(19, 35, 1, 2, 'G').rect(0, 38, 32, 2, '.');
        if (o.season === 3) p.swap({ L: 'w' });
        p.oval(15.5, 27.5, 11, 6.2, 'l').oval(15.5, 28.3, 10.6, 5.6, 'm').oval(15.5, 28.8, 10, 4.8, 'n');
      });
      px.stamp(7, 26, f ?
        ['...oo.......oo...', '.....oo..OO......', 'oo.........oo..o.', '...OO.....oo..OO.', '......oo.........'] :
        ['....oo...OO......', '..OO.........oo..', '......oo...oo....', 'oo....OO.......o.', '....oo.....oo....']);
      px.stamp(20, 29, ['.iihg.', 'iihhhg', '.hggg.']).stamp(22, 27, ['.W.', 'UTU', '.V.']);
      part(px, o, 0, function (p) { p.stamp(13, 15, ['xxxxx', 'vvvvu', 'vvvvu']); });
      px.rect(14, 18, 1, 9, 'O').rect(15, 18, 2, 9, 'o').rect(f ? 15 : 16, f ? 19 : 21, 1, 4, 'w');
      px.rect(12, 26, 7, 2, 'w').rect(11, 27, 9, 1, 'O').set(f ? 11 : 19, 25, 'O').set(f ? 20 : 12, 25, 'w');
    }
  });
}());
