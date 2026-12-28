/* Garden of Two — the land itself: meadows, woods, sand, water, the hedge, the mountains, ice, paths, and the mist over unseen land.
   The land is worked out once, as one ink number per pixel, and every ink has a color for each season. So the four seasons are the same place to the pixel, and a change of season
   only swaps colors. Only tiles that changed are worked out again.
   Every pixel depends on nothing but its place and the tiles near it, so pieces painted one by one always join. That holds for whole lands too: every pattern repeats after one land, up
   and down as well as sideways, and the painter knows the tiles past the edges. So any two lands of the planet, painted at different times, fit together without a seam.
   How it looks: large quiet patches one tone apart, blades thick in some places and none at all in others, light from the top left, and whatever is lower than the grass lies in its shadow.
   What moves on it (foam, light on the water, wind in the grass) is in js/71-land-view.js. */
(function () {
  'use strict';
  var GRASS = 0, MEADOW = 1, WOODS = 2, SAND = 3, GRAVEL = 4, SHALLOW = 5, DEEP = 6, CLIFF = 7, HEDGE = 8, GARDEN = 9, ICE = 10, DRY = 11, JUNGLE = 12, NONE = 255;
  var hash = G.hash;

  /* ================================================================ inks
     One number for four palette letters: spring, summer, autumn and winter. '.' lets what lies below show. There are two boxes with 255 inks each: ink() for the ground and the paths,
     dot() for the small things on it. own: a name, if two things that look alike have to be told apart. */
  function box() { var n = 1, by = {}, f = function (four, own) {
    var key = four + (own || ''), s, c; if (by[key]) return by[key]; if (n > 255) throw new Error('No room for the ink ' + key);
    for (s = 0; s < 4; s++) if (four[s] !== '.') { c = G.rgb(four[s]); f.colors[s][n] = rgba(c[0], c[1], c[2]); }
    return (by[key] = n++); };
    f.colors = [0, 1, 2, 3].map(function () { return new Uint32Array(256); }); f.count = function () { return n; }; return f; }
  function rgba(r, g, b) { return (255 << 24 | b << 16 | g << 8 | r) >>> 0; }
  var ink = box(), dot = box();
  /* Every kind of ground has ten half tones, 0 deep shade, 3 to 7 the ground itself, 9 a glint. UP and DOWN lead one whole tone up and down, TIP to the tip of a blade that grows there.
     TALL: ink of something that stands high, over which no path is painted. */
  var UP = new Uint8Array(256), DOWN = new Uint8Array(256), TIP = new Uint8Array(256), TALL = new Uint8Array(256), TONES = [], BASE = [];
  function tones(k, spring, summer, autumn, winter, cuts) {
    var l = [], i, name = 'tone' + k; for (i = 0; i < 10; i++) l.push(ink(spring[i] + summer[i] + autumn[i] + winter[i], name));
    for (i = 0; i < 10; i++) { UP[l[i]] = TIP[l[i]] = l[Math.min(9, Math.max(l.lastIndexOf(l[i]) + 1, l.indexOf(l[i]) + 2))]; DOWN[l[i]] = l[Math.max(0, Math.min(l.indexOf(l[i]) - 1, l.lastIndexOf(l[i]) - 2))]; }
    TONES[k] = l; BASE[k] = land(l, cuts); return l;
  }
  /* cuts: up to which value of the patches (-128 to 127) each half tone goes: [[-60, 3], [-24, 4], ...] */
  function land(l, cuts) { var b = new Uint8Array(256), v, i; for (v = 0; v < 256; v++) { for (i = 0; i < cuts.length - 1 && v - 128 >= cuts[i][0]; i++); b[v] = l[cuts[i][1]]; } return b; }

  /* ================================================================ chance: 64 x 64 plain random numbers, 0..255, always the same */
  var dice = new Uint8Array(4096).map(function () { return this() * 256; }, G.seeded(21));
  function die(x, y) { return dice[(y & 63) << 6 | (x & 63)]; }
  /* How far every column of pixels is pushed up or down where two tones meet: that makes the edge of a patch look like blades. */
  var PUSH = new Uint8Array(64).map(function (v, x) { return hash(x, 3, 9) * 2.99; });
  function divisor(n, size) {                             // the size nearest to the wanted one that goes into n without a rest
    for (var d = 0; ; d++) { if (n % (size + d) === 0) return size + d; if (size - d > 1 && n % (size - d) === 0) return size - d; }
  }

  /* ================================================================ smooth noise, -127..127 for every pixel of a land of w x h tiles
     It closes up in both directions, every row carries on RIM pixels past both ends, and four rows more follow the last one. Worked out once for all painters, in steps of a millisecond or two.
       bendX, bendY   push the borders between two kinds of ground about
       patch          the large quiet patches: longer than high, and slanting a little to the right, as one sees a meadow from above and in front
       drift          where something grows thickly and where nothing grows at all
       grain          fine and lying: wear in a path, layers in rock
       swell          the same, a little larger: light on water */
  var RIM = 48, noises = {};
  function noiseOf(w, h) {
    var key = w + 'x' + h, PW = w * 16, PH = h * 16, ROW = PW + 2 * RIM, steps = [], o = noises[key]; if (o) return o;
    /* Knots on a net of tw x th pixels that repeats, each with a slope of its own; the slopes are blended in between. */
    function net(tw, th, q, seed) {
      var cw = divisor(tw, q[0]), ch = divisor(th, q[1]), cols = tw / cw + 1, rows = th / ch + 1, sx = new Float32Array(cols * rows), sy = new Float32Array(cols * rows), i, a;
      function ease(n) { var e = new Float32Array(n), a; for (var i = 0; i < n; i++) { a = (i + 0.5) / n; e[i] = a * a * a * (a * (a * 6 - 15) + 10); } return e; }
      for (i = 0; i < sx.length; i++) { a = hash(i % cols % (cols - 1), ((i / cols) | 0) % (rows - 1), seed) * 6.2832; sx[i] = Math.cos(a) * q[2]; sy[i] = Math.sin(a) * q[2]; }
      return { w: cw, h: ch, cols: cols, sx: sx, sy: sy, ex: ease(cw), ey: ease(ch) };
    }
    function addRow(p, y, row, o, wide) {
      var sx = p.sx, sy = p.sy, s = p.w, inv = 1 / s, ex = p.ex, j = (y / p.h) | 0, up = (y - j * p.h + 0.5) / p.h, t = p.ey[y - j * p.h], a = j * p.cols, b = a + p.cols, e, u, v, r0, r1, end = o + wide;
      var l1 = sx[a] + (sx[b] - sx[a]) * t, l0 = sy[a] * up + (sy[b] * (up - 1) - sy[a] * up) * t;
      while (o < end) {
        a++; b++; r1 = sx[a] + (sx[b] - sx[a]) * t; r0 = sy[a] * up + (sy[b] * (up - 1) - sy[a] * up) * t;
        for (e = 0; e < s; e++, o++) { u = (e + 0.5) * inv; v = l0 + l1 * u; row[o] += v + (r0 + r1 * (u - 1) - v) * ex[e]; }
        l0 = r0; l1 = r1;
      }
    }
    /* small: nets that repeat after tw x th pixels, slanting if tilt is set. large: nets as large as the land. Each is [width, height, weight]. */
    function field(seed, gain, tw, th, tilt, small, large) {
      var out = new Int8Array(ROW * (PH + 4)), tile = new Float32Array(tw * th), l0 = small.map(function (q, n) { return net(tw, th, q, seed * 16 + n); }), l1 = (large || []).map(function (q, n) { return net(PW, PH, q, seed * 16 + 8 + n); }), cut = [], y, s;
      for (s = 0; tilt && s <= th; s++) cut.push(Math.min(PW, Math.max(0, Math.ceil((s - 0.5) * PW / th)))); if (tilt) cut.push(PW);
      for (y = 0; y < th; y += 32) steps.push(function (y0) { for (var y = y0; y < Math.min(th, y0 + 32); y++) l0.forEach(function (p) { addRow(p, y, tile, y * tw, tw); }); }.bind(null, y));
      for (y = 0; y < PH; y += 64) steps.push(function (y0) {
        var row = new Float32Array(PW), y, x, s, r, i, v, end; for (y = y0; y < Math.min(PH, y0 + 64); y++) {
          row.fill(0); l1.forEach(function (p) { addRow(p, y, row, 0, PW); });
          if (tilt) for (s = 0; s <= th; s++) { r = y % th - s; if (r < 0) r += th; r *= tw; for (x = cut[s], end = cut[s + 1]; x < end; x++) row[x] += tile[r + x]; }
          else for (x = 0, r = y % th * tw; x < PW; x += tw) for (i = 0; i < tw; i++) row[x + i] += tile[r + i];
          for (x = 0, i = y * ROW + RIM; x < PW; x++) { v = row[x] * gain; out[i + x] = v > 127 ? 127 : v < -127 ? -127 : v; }
          out.copyWithin(i - RIM, i + PW - RIM, i + PW); out.copyWithin(i + PW, i, i + RIM); if (y < 4) out.copyWithin((PH + y) * ROW, y * ROW, y * ROW + ROW);
        }
        if (y >= PH) tile = null;
      }.bind(null, y));
      return out;
    }
    /* A zigzag with random corners about gap pixels apart, 0..1, that starts over after a quarter of a land. */
    function zigzag(gap, seed) {
      var turn = PW / 4, n = turn / divisor(turn, gap), z = { gap: turn / n, n: n, turn: turn, at: new Float32Array(n + 2), v: new Float32Array(n + 2) }, k;
      for (k = 0; k < n + 2; k++) { z.at[k] = (k + 0.2 + 0.6 * hash(k % n, seed, 90)) * z.gap; z.v[k] = (k % n & 1 ? 0.6 : 0) + 0.4 * hash(k % n, seed, 91); } return z;
    }
    /* A net of random cells about cw x ch pixels in size. */
    function mesh(cw, ch, seed) {
      var cols = PW / divisor(PW, cw), rows = PH / divisor(PH, ch), g = { w: PW / cols, h: PH / rows, cols: cols, rows: rows, x: new Float32Array(cols * rows), y: new Float32Array(cols * rows) }, i;
      for (i = 0; i < g.x.length; i++) { g.x[i] = (0.12 + 0.76 * hash(i % cols, (i / cols) | 0, seed)) * g.w; g.y[i] = (0.12 + 0.76 * hash(i % cols, (i / cols) | 0, seed + 1)) * g.h; } return g;
    }
    o = noises[key] = { PW: PW, PH: PH, ROW: ROW, steps: steps, next: 0 };
    o.bendX = field(1, 192, PW / 2, PH / 2, false, [[32, 32, 1], [16, 16, 0.62], [8, 8, 0.4]]); o.bendY = field(2, 192, PW / 2, PH / 2, false, [[32, 32, 1], [16, 16, 0.62], [8, 8, 0.4]]);
    o.patch = field(3, 150, PW, PH / 2, true, [[48, 20, 1], [96, 40, 0.75], [16, 8, 0.32]], [[192, 128, 0.7]]); o.drift = field(4, 170, PW, PH / 2, true, [[64, 32, 1], [32, 16, 0.7]]);
    o.grain = field(5, 170, 256, 256, false, [[32, 4, 1], [8, 4, 0.5], [8, 2, 0.3]]);          /* 256 goes into the width of a land and into its height: it may be read sideways as well */
    o.swell = field(6, 175, 256, 256, false, [[32, 8, 1], [16, 8, 0.5]]);
    o.chips = zigzag(8, 7); o.floe = zigzag(32, 8); o.crag = zigzag(24, 1); o.chink = zigzag(12, 2); o.pillar = zigzag(9, 4); o.mud = mesh(12, 10, 41); o.rifts = mesh(64, 44, 43); o.slabs = mesh(8, 7, 45);
    PEAKS.forEach(function (q, l) { for (var i = 0; i < 4; i++) steps.push(peakOf.bind(null, l, i)); }); return o;
  }
  /* zig(z, u) reads a zigzag and leaves its slope in slope. u is always x plus or minus 0.45 y, because then it starts over at the lower edge of a land as well. */
  var slope = 0, near2 = { id: 0, t: 0 };                 // near2: which stretch of the zigzag it is, and where in it
  function zig(z, u) {
    var k; u %= z.turn; if (u < 0) u += z.turn; k = (u / z.gap) | 0; if (k >= z.n) k = z.n - 1;
    if (u < z.at[k]) { if (k) k--; else { k = z.n - 1; u += z.turn; } }
    slope = (z.v[k + 1] - z.v[k]) / (z.at[k + 1] - z.at[k]); near2.id = k; near2.t = (u - z.at[k]) / (z.at[k + 1] - z.at[k]); return z.v[k] + slope * (u - z.at[k]);
  }
  /* cells(g, x, y) says how far a pixel is from the border between its two nearest middles, and leaves the place of the nearest one in near0. */
  var near0 = { dx: 0, dy: 0, d: 0, id: 0 };
  function cells(g, x, y) {
    var cx = Math.floor(x / g.w), cy = Math.floor(y / g.h), u, v, a, b, i, dx, dy, q, best = 1e9, next = 1e9;
    for (v = cy - 1; v <= cy + 1; v++) for (u = cx - 1; u <= cx + 1; u++) {
      a = u < 0 ? u + g.cols : u >= g.cols ? u - g.cols : u; b = v < 0 ? v + g.rows : v >= g.rows ? v - g.rows : v; i = b * g.cols + a;
      dx = x - g.x[i] - u * g.w; dy = y - g.y[i] - v * g.h; q = dx * dx + dy * dy;
      if (q < best) { next = best; best = q; near0.id = i; near0.dx = dx; near0.dy = dy; } else if (q < next) next = q;
    }
    near0.d = Math.sqrt(best); return Math.sqrt(next) - near0.d;
  }

  /* ================================================================ the kinds of ground */
  /* How high it grows: 0 water, 1 bare ground, above that something that hangs over whatever is lower. */
  var TURF = []; TURF[SHALLOW] = TURF[DEEP] = 0; TURF[SAND] = TURF[GRAVEL] = TURF[DRY] = 1; TURF[ICE] = 2; TURF[WOODS] = 3; TURF[GRASS] = TURF[GARDEN] = 4; TURF[MEADOW] = 4; TURF[JUNGLE] = 5;
  var EVEN = [[-58, 3], [-26, 4], [24, 5], [52, 6], [999, 7]];
  tones(GRASS, 'gNNMGGLLjj', 'gNNMMGGLLj', 'gNNNMMGGLx', '422O11wwww', EVEN);
  tones(MEADOW, 'gNMMGLLLjj', 'gNMMGLLLjx', '@TRRPPQQeE', '422O11wwww', EVEN);
  tones(WOODS, 'ffggNNNMMG', 'fffggNNNMG', 'fffggNNNMG', '4322O1111w', EVEN);
  tones(JUNGLE, 'fffgghhhij', 'fffgghhhij', 'fffgghhhij', 'fffgghhhij', EVEN);
  tones(DRY, '@TTRRPPPQE', '@TTRRPPPQE', '@TTRRPPPQE', '422O11wwww', EVEN);
  tones(SAND, 'bTRPPQQQEX', 'bTRPPQQQEX', 'bTRPPQQQEX', '422O11wwww', EVEN);
  tones(GRAVEL, 'I543ZZYYYU', 'I543ZZYYYU', 'I543ZZYYYU', '543221111w', [[-76, 3], [-26, 4], [24, 5], [52, 6], [999, 7]]);
  tones(ICE, 'noooO11www', 'noooO11www', 'noooO11www', 'noooO11www', EVEN);
  /* The garden is the same meadow, only lighter: nobody has ever gone hungry in it. */
  TONES[GARDEN] = TONES[GRASS]; BASE[GARDEN] = land(TONES[GRASS], [[-74, 4], [-8, 5], [40, 6], [999, 7]]);

  /* In autumn the blades are the first to turn: gold tips over a meadow that is still green. */
  TONES[GRASS].forEach(function (c, i, l) { if (i > 2 && i < 8) TIP[c] = ink('GLLjj'[i - 3] + 'GGLLj'[i - 3] + 'RPeex'[i - 3] + 'w', 'tip' + i); });
  var MOLD = [ink('@@@3'), ink('TTT2')];          // the bed of old leaves in a wood
  /* Blades: h a tip, one tone lighter than what it grows on, l a foot, one tone darker. */
  var BLADES = [['h.', 'l.'], ['h..h', '.lh.', '..l.'], ['.h.', 'hl.', '.lh', '..l'], ['h..', 'lh.', '.l.'], ['..h', 'h.l', 'lh.', '.l.']].map(function (q) { var l = []; q.forEach(function (r, y) { r.split('').forEach(function (c, x) { if (c !== '.') l.push(x, y, c === 'h' ? 1 : 0); }); }); return l; });
  var GROWS = []; GROWS[GRASS] = 6; GROWS[GARDEN] = 14; GROWS[MEADOW] = -30; GROWS[WOODS] = 24; GROWS[JUNGLE] = -10;          // from which drift on there are blades

  var CRACK = [ink('TTT1'), ink('QQQw')];                 // dried up mud
  /* Trodden earth has tones of its own. */
  var EARTH = 13; TURF[EARTH] = 1; tones(EARTH, '@TTRRPPQQE', '@TTRRPPQQE', '@TTRRPPQQE', '54ZZZ22211', EVEN);

  /* ================================================================ small things: a drawing, and for every letter in it the color in spring, summer, autumn and winter */
  function thing(rows, legend, ink) {
    var px = []; rows.forEach(function (r, y) { r.split('').forEach(function (c, x) { if (c !== '.') px.push(x, y, (ink || dot)(legend[c])); }); }); return px;
  }
  function things(list, legend, ink) { return list.map(function (r) { return thing(r, legend, ink); }); }
  function grown(px, legend) { var l = []; px.d.forEach(function (c, i) { if (c !== '.') l.push(i % px.w, (i / px.w) | 0, dot(legend[c])); }); return l; }
  /* Tufts come from the brush that paints them everywhere else. In autumn they are straw, in winter a few dry stalks look out of the snow. */
  var TUFT = { g: 'ggN2', h: 'hhR.', L: 'LLPc', j: 'jjxd' }, TUFTS = [0.6, 0.72, 0.86, 1].map(function (s) { return grown(new G.Px(13, 9).tuft(6, 8, 0, s), TUFT); }).concat(things([['a..b', '.ab.', '.aa.'], ['b...a', '.a.b.', '..aa.'], ['..b.b', 'a.aa.', '.aaa.']], { a: 'hhRc', b: 'jLxd' }));
  function flowers(a, b, c) {                             // heads in two colors with a dark side, on stalks of their own
    var l = { a: a, b: b, c: c, h: 'hhR.', g: 'ggN.' };
    return [thing(['.a.', 'aba', '.c.', '.h.', 'hg.'], l), thing(['a.a..', '.b...', 'a.c..', '.hab.', '.hcc.', '..gh.'], l), thing(['ab', 'ac', '.h'], l), thing(['....a.', '.a.aba', 'aba.c.', '.c..h.', '.h.hg.', '..gg..'], l), thing(['ab', '.c'], l), thing(['.a...', 'aba.a', '.c.ac', '.h.h.'], l)];
  }
  var BLOOMS = [flowers('ww1.', 'xxv.', '222.'), flowers('CCs.', 'XXv.', 'qqq.'), flowers('xxv.', 'vvu.', 'uut.'), flowers('AAz.', 'BBA.', 'zzy.')];
  var POPPIES = flowers('.r..', '.s..', '.q..').concat(flowers('nn..', 'oo..', 'mm..'));
  /* What only one season has: leaves that have come down together, the first flowers under trees that are still bare, and snow the wind has heaped up. */
  var HEAPS = [['a...b.', '..c..a', 'b.a...', '...c.b'], ['.a..b...', 'c..a..c.', '..b...a.', '.a..c...'], ['..b.a...', '.a.cc.b.', 'c..ab...', '..b...a.', '....c...'], ['a.b..', '.c.a.', 'b..c.']].map(function (r) { return thing(r, { a: '..t.', b: '..J.', c: '..u.' }); }).concat([['..a.b..', 'b..c..a', '.a..b..', '...a..c'], ['b..a.', '.c.b.', 'a...c', '..b..']].map(function (r) { return thing(r, { a: '..v.', b: '..t.', c: '..r.' }); }));
  var EARLY = things([['a.a..', '.b..a', 'a..a.', '.a.b.'], ['.a...a', 'a.b.a.', '.a..b.', '..a...'], ['a..a', '.b..', 'a.ba']], { a: 'w...', b: 'h...' }).concat(things([['a..a.', '.b.a.', 'a..b.', '..a..'], ['.a.a..', 'a.b..a', '..a.b.']], { a: 'n...', b: 'h...' }));
  var DRIFTS = things([['...aaaaa....', '.aaaabbbbaa.', 'bbbbbbbbbbbb', '.cc.cccccc..'], ['..aaaa...', 'aabbbbba.', 'bbbbbbbbb', '..ccccc..'], ['....aaa.....', '..aabbbaaaa.', 'bbbbbbbbbbbb', '...ccccccc..'], ['.aaaa.', 'bbbbbb', '..ccc.']], { a: '...w', b: '...1', c: '...2' });
  var LITTER = [thing(['ab', '.b'], { a: 'RRJ2', b: 'TTt3' }), thing(['.ab', 'aa.'], { a: 'TTv2', b: '@@u3' }), thing(['aab', '.b.'], { a: 'ccu3', b: 'bbW4' }), thing(['ab'], { a: 'ddx.', b: 'ccv.' }), thing(['a..b', '.ab.'], { a: 'bbt3', b: 'ccJ2' }), thing(['....b', '.aab.', 'bb...'], { a: 'ccc3', b: 'bbb4' }), thing(['.a', 'ab', 'b.'], { a: 'MMr1', b: 'NNq2' }), thing(['a..', '.ab', 'ab.'], { a: 'RRu.', b: 'TTW.' })];
  var FERN = { a: 'iiJc', b: 'hhtc', c: 'ggW3', d: 'ffV4' }, FERNS = things([['...a...a..', '.a.ba.ab.a', '..babbbab.', 'aabbcbbbaa', '..bcbccbb.', '.b.dccd.b.', 'b...dd...b'], ['..a...a.', 'a.ba.ab.', '.babbba.', 'abbcbbba', '.bccccb.', 'b..dd..b'], ['.a..a..', '..bab.a', 'abbcba.', '.bcdcb.', 'b.dd..b']], FERN);
  var FOREST = [thing(['.aa..', 'abac.', 'aacc.', '.de..', '.ee..'], { a: 'rrr4', b: 'www3', c: 'qqq4', d: 'EEE3', e: 'ZZZ4' }), thing(['.aab.', 'aabbc', '.de..', '.ee.f'], { a: 'ddd3', b: 'ccc4', c: 'bbb4', d: 'EEE3', e: 'ZZZ4', f: 'ggg.' }), thing(['.....a..', 'a..ab...', '.abc....', 'abc.bc..', 'c.....c.'], { a: 'ddd1', b: 'ccc3', c: 'aaa4' }), thing(['...aab....', 'aabcccaa..', 'bcd..dcbaa', 'd......dcb'], { a: 'ddd1', b: 'ccc3', c: 'bbb4', d: 'fff3' }), thing(['..aab..', '.aabbc.', 'eabbccd', 'eebccdd', '.fffff.'], { a: '222w', b: '333w', c: '4441', d: '5553', e: 'iiJw', f: 'fff3' })];
  var REEDS = [thing(['..a...', '.ab.a.', '.bb.b.', 'cb.cb.', '.ccbc.'], { a: 'jjxd', b: 'iiQc', c: 'ggR2' }), thing(['.a..a', '.b.ab', '.bcb.', 'bccb.'], { a: 'jjxd', b: 'hhQc', c: 'ggR2' })];
  var LILIES = [thing(['..aaa...', '.aaabb..', 'aabbbbc.', 'abb.bcc.', '.bbccc..'], { a: 'iij.', b: 'hhi.', c: 'ggh.' }), thing(['.aab.', 'aabbc', '.bcc.'], { a: 'iij.', b: 'hhi.', c: 'ggh.' }), thing(['..B....', '.BCB...', '.aCab..', 'aabbbbc', '.bbbcc.'], { a: 'iij.', b: 'hhi.', c: 'ggh.', B: '.B..', C: '.C..' }), thing(['.ab...', 'abbc..', '.cc.ab', '...abc'], { a: 'iij.', b: 'hhi.', c: 'ggh.' })];
  var STEPS = things([['..ab..', '.abbc.', 'abbccd', 'obccdo', '.oooo.'], ['.aabb.', 'abbbcc', 'bbccdd', 'ocddoo', '..oo..'], ['.ab.', 'abcd', 'occo']], { a: '111w', b: '222w', c: '333O', d: '4443', o: 'oooO' }), SUNK = things([['.aaa..', 'aaaaa.', '..aaa.'], ['aa..', 'aaa.', '.aaa'], ['.aa.', 'aaaa']], { a: 'mmmm' });
  var FLOES = things([['..aaa..', '.aaaaab', 'aaaaabb', 'cbbbbcc', '.cccc..'], ['.aa.', 'aaab', 'cbbc'], ['aaaa.', '.aaab', '.cbbc']], { a: 'wwww', b: 'OOOO', c: 'oooo' });
  var LEAFY = { a: 'jjjj', b: 'iiii', c: 'hhhh', d: 'gggg', e: 'ffff' }, LUSH = things([
    ['....aa....aa...', '..aabbc.aabbc..', '.abbbbdabbbbcd.', '.bbbbcdbbbbccd.', '..cbccdecbccd..', 'aa.dcdeedccd...', 'abbc.deee.daab.', 'bbbbcdeeedabbbd', '.cbccd.ee.bbccd', '..ddd..e...ddd.'],
    ['...a.......a...', '.a.ba.a.a.ab.a.', '.bababbabbabac.', 'a.bbdbbabbdbb.a', 'bb.bddbbbddb.bc', '.bbc.bdbdb.bcd.', 'b...bcedecc...d', '..bc..ded..cd..', '.c.....e.....d.'],
    ['.....aab.......', '.aab.bbbc.aab..', 'abbbcbbccabbbc.', 'bbbccdccdbbbccd', '.bccdeddedbccd.', '..dde.eee.ddd..', '...aabeaab.....', '..abbbcbbbc....', '..bbccdbccd....', '...ddd..dd.....'],
    ['..a....a....', 'a.ba.ab..a..', 'bbabbabbab..', '.bcbbdbcbbc.', 'a.bcdedcb.ab', 'bbbcdedcbbbc', '.cc.dee.cc..']], LEAFY), SPROUT = things([['a..a.', '.bab.', 'bcdcb', '.ddd.'], ['.a..a', 'a.ab.', '.bcdc'], ['ab.', 'bcd', '.d.']], LEAFY).concat(things([['a..a', '.ab.', 'bcb.', '.cc.'], ['.a..a', 'a.ab.', '.bcbc']], { a: 'HHHH', b: 'FFFF', c: 'DDDD' }));
  var EXOTIC = [thing(['.a.a.', 'abcba', '.bcb.', 'd.b.d', '.ded.'], { a: 'CCCC', b: 'rrrr', c: 'xxxx', d: 'iiii', e: 'gggg' }), thing(['a.a', 'bcb', '.b.', 'ded'], { a: 'BBBB', b: 'AAAA', c: 'xxxx', d: 'iiii', e: 'gggg' })];
  var STEPPE = [0.6, 0.75, 0.9].map(function (s) { return grown(new G.Px(13, 9).tuft(6, 8, 0, s), { g: 'bbb2', h: 'dcc.', L: 'eddc', j: 'LEEd' }); }).concat(things([['.a...', 'a.ab.', '.bab.', '.bbb.'], ['..a', 'a.b', '.bb']], { a: 'eeed', b: 'cccb' }));
  var CHIPS = [thing(['ab.', 'bcd', 'ee.'], { a: 'EEEw', b: 'QQQ1', c: 'RRR2', d: 'TTT3', e: 'TTT3' }), thing(['.aab.', 'abbcc', 'bccdd', '.eee.'], { a: 'EEEw', b: 'QQQw', c: 'RRR2', d: 'TTT3', e: '@@@4' }), thing(['ab', 'cc'], { a: 'QQQw', b: 'RRR2', c: 'TTT3' })];
  var ROCK3 = { a: '111w', b: '222w', c: '3331', d: '4443', e: '5554' }, ROCKS = things([['ab.', 'bcd', '.de'], ['.ab.', 'abcd', 'bcdd', '.eee'], ['ab', 'de'], ['..aab..', '.abbcd.', 'abbccdd', 'bbccdde', '.eeeee.'], ['.aab.', 'abbcd', 'bccdd', '.eee.'], ['ab..ab', 'cd..de', 'e.....']], ROCK3), PEBBLES = ROCKS.slice(0, 3);
  var SHELLS = [thing(['.aa.', 'abab', '.cc.'], { a: 'www.', b: 'SSS.', c: 'TTT.' }), thing(['..a..', 'aabaa', '.aba.', '.a.a.'], { a: 'sss.', b: 'rrr.' }), thing(['ab', 'bc'], { a: 'www.', b: 'YYY.', c: 'TTT.' }), thing(['.aab.', 'bb..b'], { a: 'ddd3', b: 'bbb4' }), thing(['a.b..b', '.ab.a.'], { a: 'ggg.', b: 'DDD.' })];
  var LUMPS = things([['...aab...', '.aabbbcc.', 'abbbbccdd', 'bbbccccdd', 'bcccdddde', '.eeeeeee.'], ['..aab..', '.abbbcc.', 'abbbccdd', 'bbcccdde', 'cccddde.', '.eeee...'], ['.aab...', 'abbcd...', 'bbccd.ab', 'bccddbcd', '.eeeedde'], ['...ab...', '..abbc..', '.abbbcd.', 'abbbccdd', 'bbbcccdd', 'bccccdde', '.eeeeee.']], ROCK3);
  var CRESTS = things([['.aaaaa', 'b.....'], ['aaaa', '..bb'], ['.aaa.', 'b...b']], { a: 'wwww', b: 'oooo' });
  /* A clump of the tall meadow: green in spring, going to seed in summer, straw in autumn, buried in winter. The first three are thin ones for the edges. */
  var HAYS = [['.a.....', '.b..a..', '.cb.b..', '..cbc..', '..dcd..'], ['....a..', '.a..b..', '.b.bc..', '.cbc...', '.dcd...'], ['..a....', '..b..a.', '.bc.b..', '..cbc..', '..ccd..'], ['..a....a', '.bb..bb.', '.bcb.cb.', 'bccbbbcb', 'cdbcbdbc', '.ddcddd.'], ['a....a..', 'bb..bb..', '.cb.cbb.', 'bccbbccb', 'ccdcccdc', '.dddcdd.'], ['...a...a', '..bb..bb', 'b.cb.bc.', 'cbcbccbb', 'cdcccdcc', '.dcddcd.']];
  function clumps(a, b, c, d) { return HAYS.map(function (r, i) { return thing(r, { a: a + (i % 3 ? '.' : 'd'), b: b + '.', c: c + (i % 3 ? '.' : 'c'), d: d + (i % 3 ? '.' : '2') }); }); }          // in winter only one in three is still to be seen
  var HAY = clumps('jjx', 'LLE', 'GGe', 'MMd'), STRAW = clumps('xEE', 'eee', 'ddd', 'ccc');
  /* One bush of the hedge: rows of clumps, with their own dark line below and to the right. Its foot is at 0, 0. */
  var BUSH = [11, 12, 13, 14, 15].map(function (seed) {
    var p = new G.Px(24, 24), l = []; p.leaves([[12, 16.5, 8.4, 5, 0.1], [7.5, 13, 5, 5, 0.1], [16, 13.5, 5.4, 5, 0.04], [11.5, 8.5, 6.6, 5, 0.1]], seed);
    p.d.forEach(function (c, i) { if (c === '.') return; var x = i % 24, y = (i / 24) | 0, up = y < 11 || p.get(x, y - 1) === '.'; l.push(x - 12, y - 21, ink({ f: 'ffaf', g: 'ggVg', h: up ? 'hhWO' : 'hhWh', i: 'iitw', j: 'jjJw' }[c])); });
    p.outline().d.forEach(function (c, i) { var x = i % 24, y = (i / 24) | 0; if (c !== '.' && !l.some(function (v, n) { return n % 3 === 0 && v === x - 12 && l[n + 1] === y - 21; }) && y > 12) l.push(x - 12, y - 21, ink('ffaf')); });
    return l;
  });
  [].concat.apply([], BUSH).forEach(function (c, i) { if (i % 3 === 2) TALL[c] = 1; });
  var ROSES = [thing(['.ab.', 'abac', '.bc.'], { a: 'BBrw', b: 'CCq1', c: 'qqpO' }, ink), thing(['.a.', 'abc', '.c.'], { a: 'CCrw', b: 'XXsw', c: 'qqqO' }, ink), thing(['ab', 'bc'], { a: 'BBsw', b: 'CCrw', c: 'qqqO' }, ink), thing(['wa', 'ab'], { w: 'wwrw', a: 'BBiw', b: 'CChO' }, ink)];

  /* ================================================================ water, banks, paths */
  var SEA = { foam: ink('OOOw'), film: ink('oooO'), pale: ink('ooo1'), shoal: ink('nnnn'), deep: ink('mmmm'), abyss: ink('llll'), dim: ink('mmmm'), dimmer: ink('llll'), glint: ink('oooo'), gleam: ink('nnnn'), glow: ink('mmmm'), wet: ink('RRR2'), damp: ink('PPP1') };
  var FACE = [[ink('TTT2'), ink('RRR1'), ink('PPPw')], [ink('@@@3'), ink('TTT2'), ink('RRR1')], [ink('aaa4'), ink('@@@3'), ink('TTT2')]], CHIP = ink('222w');          // the face of a bank: lit, half lit, in shade; foot, middle, upper part
  var CLIFFICE = [ink('nnnn'), ink('oooo'), ink('OOOO'), ink('wwww')];
  var THIN = [0, 100, 58, 26, 0, 0, 0], SLAB = [ink('www1'), ink('111w'), ink('2221'), ink('3332'), ink('4443')], JOINT = ink('TTT4'), TAR = [ink('5554'), ink('4443'), ink('3332'), ink('222w'), ink('YYYU'), ink('III5')];
  var DENTS = [thing(['aab.', 'cddc'], { a: 'QQQ1', b: 'PPP1', c: 'RRRZ', d: 'TTTZ' }, ink), thing(['aab', 'dd.'], { a: 'QQQ1', b: 'RRRZ', d: 'TTTZ' }, ink)].concat(things([['ab.', 'bcc', 'de.'], ['.ab', 'bcc', '.de'], ['abb', 'ccd', '.ee'], ['bc', 'de']], { a: '111w', b: '222w', c: '3331', d: '4443', e: '5554' }, ink)).concat([thing(['.aaa', 'aa..'], { a: 'QQQ1' }, ink), thing(['aaa.', '..aaa'], { a: 'RRRZ' }, ink)]);          // stones and wear in a path

  /* ================================================================ mountains */
  var ALP = 14, STONES = 15; tones(ALP, 'fgNNMMMGGL', 'fgNNMMMGGL', 'fgNNMRMGPQ', '4322O11www', EVEN); tones(STONES, '5544333221', '5544333221', '5544333221', '43322O11ww', EVEN);
  /* Six tones of rock, dark to light. [0] the face, dusted with snow in winter, [1] an edge or a ledge on which the snow stays, then for the peaks [2] snow all year, [3] not in summer, [4] only in spring, [5] grass. */
  var ROCK = [null].concat([['I5', 'I5', '4', '4', 'f4'], ['54', '53', '3', '3', 'g4'], ['43', '42', '2', '2', 'N3'], ['32', '31', 'O', 'O', 'N2'], ['21', '2w', '1', '1', 'M1'], ['1w', '1w', 'w', 'w', 'Gw']].map(function (q) {
    var r = q[0][0], w = q[0][1], e = q[1], s = q[2]; return [ink(r + r + r + w), ink(e[0] + e[0] + e[0] + e[1]), ink(s + s + s + s), ink(s + r + s + s), ink(s + r + r + s), ink(q[4][0] + q[4][0] + q[4][0] + q[4][1])]; }));
  var FALLS = [ink('wwwO'), ink('OOOw'), ink('ooow'), ink('nnnO')];
  ROCK.concat([TONES[ALP], TONES[STONES], FALLS]).forEach(function (l) { if (l) l.forEach(function (c) { TALL[c] = 1; }); });
  /* A peak is a cone with a light and a dark side and a ridge between them that zigzags down, more cones behind it for the shoulders and in front of it for the spurs. */
  function makePeak(seed, W, H) {
    var w = Math.round(W * 1.36) + 8, h = H + 2, d = new Uint8Array(w * h), mid = Math.round(w / 2), dice = 0, list = [], i, side, x, y, n, f, sl, sr, back; function rnd() { return hash(seed, dice++, 401); }
    function wander(step, amp, grow) { var p = [0], i; for (i = 1; i < 60; i++) p.push((rnd() - 0.5) * 2 * (amp + grow * i * step)); return function (t) { var k = Math.max(0, t / step), a = Math.floor(k); return p[a] + (p[a + 1] - p[a]) * (k - a); }; }
    function zigzag(step, amp, grow) { var at = [0], v = [0], s = rnd() < 0.5 ? 1 : -1, t = 0, i; for (i = 1; i < 40; i++) { t += step * (0.6 + rnd() * 0.9); at.push(t); v.push(s * (amp + grow * t) * (0.5 + rnd() * 0.7)); s = -s; } return function (q) { var i = 0; while (at[i + 1] < q) i++; return v[i] + (v[i + 1] - v[i]) * (q - at[i]) / (at[i + 1] - at[i]); }; }
    function cone(cx, top, sl, sr, lean, lit, dark, big) {
      var jl = wander(5, 1, 0.012), jr = wander(5, 1, 0.012), jl2 = wander(2, 0.8, 0), jr2 = wander(2, 0.8, 0), rg = zigzag(big ? 9 : 6, big ? 2.5 : 1.5, big ? 0.11 : 0.09), soft = zigzag(7, 2, 0.05), cut = zigzag(8, 2, 0.07), blunt = H < 40 ? 1 + rnd() * 2.5 : 0.4 + rnd() * 1.2, x, y, t, g, L, R, M, wide, u, c;
      for (y = top; y < h; y++) {
        t = y - top + 0.6; g = (0.66 + 0.46 * t / H) * Math.min(1, 0.7 + t / 22); L = cx - blunt - sl * t * g + jl(t) + jl2(t); R = cx + blunt + sr * t * g + jr(t) + jr2(t); M = cx + lean * t + rg(t); wide = R - L;
        for (x = Math.max(0, Math.ceil(L)); x <= R && x < w; x++) {
          if (x < M) { u = (M - x) / Math.max(1, M - L); c = u > 0.55 + soft(t) / Math.max(12, wide * 0.5) && x - L > 1.2 ? lit - 1 : lit; } else { u = (x - M) / Math.max(1, R - M); c = u < 0.45 + cut(t) / Math.max(12, wide * 0.5) && R - x > 1 ? dark : dark - 1; }
          d[y * w + x] = Math.max(1, Math.min(6, c));
        }
      }
    }
    sl = W / H * (0.42 + rnd() * 0.12); sr = W / H * (0.42 + rnd() * 0.12); back = H > 40 ? 2 + (rnd() * 2 | 0) : 1;
    for (i = 0; i < back; i++) { side = (i + seed) % 2 ? 1 : -1; y = Math.round(H * (0.2 + 0.34 * rnd())); cone(mid + side * (side < 0 ? sl : sr) * y * (0.95 + rnd() * 0.5), y, sl * 0.8, sr * 0.8, (rnd() - 0.4) * 0.3, side < 0 ? 6 : 5, side < 0 ? 4 : 3, false); }
    cone(mid, 1, sl, sr, (rnd() - 0.35) * 0.22, 6, 4, true);
    for (i = 0, n = Math.round(3 + W / 20); i < n; i++) { side = i % 2 ? 1 : -1; f = 0.32 + 0.58 * ((i + rnd() * 0.8) / n); y = Math.round(H * f); list.push([mid + side * (side < 0 ? sl : sr) * y * 0.8 * (0.2 + rnd() * 0.75), y, side]); }
    list.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) { cone(q[0], q[1], 0.6 + rnd() * 0.35, 0.6 + rnd() * 0.35, (rnd() - 0.4) * 0.3, q[2] < 0 ? 6 : 5, q[2] < 0 ? 4 : 3, false); });
    /* Its foot is round, as one sees it from above and in front, with a ragged edge and grass that has climbed up a little. */
    f = wander(6, 2.4, 0); for (x = 0; x < w; x++) {
      i = Math.abs(x - mid) / (w * 0.42); back = h - W * 0.2 * (1 - Math.sqrt(Math.max(0, 1 - i * i))) - 2 - f(x) - 2 * hash(x >> 1, seed, 10); side = back - (H < 40 ? 2 : 4) - 7 * hash(x >> 2, seed, 9);
      for (y = 0; y < h; y++) if ((n = d[y * w + x])) {
        if (y > back) { d[y * w + x] = 0; continue; } i = y / H + (hash(x >> 1, seed, 8) - 0.5) * 0.12; i = H < 40 ? 0 : i < 0.27 ? 2 : i < 0.34 ? 3 : i < 0.42 ? 4 : 0;
        if (y > side && n > 2 && hash(x >> 1, y >> 1, seed) < 0.7) i = 5; d[y * w + x] = ROCK[n][i];
      }
    }
    return { w: w, h: h, d: d, mid: mid };
  }
  /* The width of each family of peaks, and then its members, made when they are first needed. */
  var PEAKS = [[30, 24], [46, 38], [68, 56], [94, 78], [128, 108]].map(function (q) { return Object.assign([q[0], q[1], null, null], { kin: [] }); });
  function peakOf(l, n) { var q = PEAKS[l]; return q.kin[n] || (q.kin[n] = makePeak(l * 10 + n + 1, q[0], q[1])); }

  /* ================================================================ mist: 256 x 256 pixels of puffs that repeat. up: how far a puff stands out there, tone: 1 where its round back catches the light */
  var PUFF = null;
  function blow() {
    var r = G.seeded(5), n, cx, cy, rx, ry, x, y, u, v, z, o, l, up = new Float32Array(65536), tone = new Uint8Array(65536);
    for (n = 0; n < 210; n++) {
      cx = r() * 256; cy = r() * 256; rx = 8 + r() * r() * 19; ry = rx * 0.7; l = r() * 2;
      for (y = Math.floor(cy - ry); y <= cy + ry; y++) for (x = Math.floor(cx - rx); x <= cx + rx; x++) {
        u = (x - cx) / rx; v = (y - cy) / ry; z = 1 - u * u - v * v; if (z <= 0) continue; z = Math.sqrt(z); o = (y & 255) << 8 | (x & 255); if (z * 13 + l <= up[o]) continue;
        up[o] = z * 13 + l; tone[o] = (u + 0.3) * (u + 0.3) + (v + 0.42) * (v + 0.42) < 0.3 ? 1 : 0;
      }
    }
    PUFF = { up: up, tone: tone };
  }
  function haze(hex, a) { return (a << 24 | parseInt(hex.slice(5, 7), 16) << 16 | parseInt(hex.slice(3, 5), 16) << 8 | parseInt(hex.slice(1, 3), 16)) >>> 0; }
  /* The banks, the outermost first: from where on, where in the puffs, and its colors: plain, on the back of a puff, along the edge towards the light. */
  var BANKS = [[2, 0, 0, 90, '#b3b9cd', '#b3b9cd', '#dfe1ea'], [8, 131, 77, 170, '#858ca8', '#858ca8', '#b3b9cd'], [14, 90, 150, 235, '#5b6084', '#646a8e', '#858ca8'], [21, 40, 20, 255, '#3b4668', '#414e70', '#56638a'], [28, 190, 110, 255, '#273a50', '#2b4056', '#38506a'],
    [34, 70, 200, 255, '#172b36', '#192e3a', '#203a48'], [41, 10, 60, 255, '#12262c', '#15292f', '#193137']].map(function (b) { return { from: b[0], x: b[1], y: b[2], tones: [haze(b[4], b[3]), haze(b[5], b[3]), haze(b[6], Math.min(255, b[3] + 20))] }; });

  /* ================================================================ what is known of a land, whoever paints it
     way: how worn every tile is in the picture, 0 not at all, 1 grass that a few feet have bent, 2 to 4 a path, wider and wider, 5 laid stones, 6 road. told: the tiles where that has changed, one after the other. */
  var walked = new WeakMap(), WORN = [0, 34, 90, 140, 210, 254, 255], PATH = 2, STONE = 5, ROAD = 6;
  function wayOf(wear) { for (var k = 6; wear < WORN[k]; k--); return k; }
  function walksOf(m) { var q = walked.get(m), i; if (!q) { q = { way: new Uint8Array(m.w * m.h), told: [], era: 0 }; for (i = 0; m.wear && i < q.way.length; i++) q.way[i] = wayOf(m.wear[i]); walked.set(m, q); } return q; }
  function sort0(w) { return w < PATH ? 0 : w < STONE ? 1 : w; }          // the game says so whenever this changes
  /* Between a trail and a broad way it says nothing. So whoever shows a land asks now and then: the tiles between x0, y0 and x1, y1 that look different now, at most n of them. Feet wear a path down
     slowly and time heals it slowly: it has to heal a little farther than it was worn before it looks narrower again, or it would go back and forth every day. */
  function tend(m, x0, y0, x1, y1, n) {
    var q = walked.get(m), x, y, i, w, k, l = []; if (!q || !m.wear) return l; if (q.told.length > 6000) { q.told = []; q.era++; }
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
      i = y * m.w + x; w = m.wear[i]; k = q.way[i]; if (!w && !k || k > 4) continue; while (k < 4 && w >= WORN[k + 1]) k++; while (k > 0 && w < WORN[k] - (k === PATH ? 0 : 14)) k--;
      if (k !== q.way[i] && sort0(k) === sort0(q.way[i])) { q.way[i] = k; q.told.push(i); l.push({ x: x, y: y }); if (l.length >= n) return l; }
    }
    return l;
  }
  /* What moves on the water: a number for every pixel that does, 0 for all others, in squares of 256 x 256, and only where there is water. js/71-land-view.js gives every number a color, another one
     every moment:   1 to 128  a beach: 8 * (how far out, 0 to 15, the waterline is 6) + 8 stretches of it, one after the other      129 to 144  foam at a bank, 8 * (0 or 1) + 8 stretches
     145 to 160  a streak on a river, shallow, and which part of it passes now      161 to 176  the same on deep water      177, 193, 209 and up  light on still water: shallow, deep, very deep */
  var moving = new WeakMap(), EDGE = 256;
  function codesOf(m) { var q = moving.get(m); if (!q) moving.set(m, q = { cols: Math.ceil(m.w * 16 / EDGE), rows: Math.ceil(m.h * 16 / EDGE), parts: [], news: [] }); return q; }
  /* The blade of grass that belongs to a square of BW x BH pixels, for the wind that goes through it: where it stands, on what kind of ground, luck 0 to 1 (low where the grass is thick), light 0 or 1, and
     on dry land whether there is any grass at all. Nothing where a path, a border or something high is. It is always the same object that comes back. */
  var BW = 9, BH = 5, blade0 = { x: 0, y: 0, kind: 0, luck: 0, light: 0, grass: true };
  function blade(m, a, b) {
    var r = die(a, b), x = a * BW + (b & 1) * 4 + (r & 3), y = b * BH + ((r >> 2) % 3), w = m.w, tx = x >> 4, ty = y >> 4, t = m.t, i = ty * w + tx, k = t[i], N, v; if (GROWS[k] === undefined && k !== DRY && k !== SAND || tx < 1 || ty < 1 || tx >= w - 1 || ty >= m.h - 1) return null;
    if (t[i - ((x & 15) < 7 ? 1 : 0)] !== k || t[i + ((x & 15) > 6 ? 1 : 0)] !== k || t[i - ((y & 15) < 7 ? w : 0)] !== k || t[i + ((y & 15) > 7 ? w : 0)] !== k) return null; v = walked.get(m); if (v && v.way[i]) return null;
    N = noiseOf(w, m.h); if (N.next < N.steps.length) return null; i = y * N.ROW + RIM + x; v = N.drift[i]; blade0.x = x; blade0.y = y; blade0.kind = k; blade0.light = r >> 5 & 1; blade0.grass = k !== DRY || v + (N.bendX[i] >> 1) > 34; blade0.luck = die(a + 5, b + 9) / 256 + (k === DRY || k === SAND ? 0.3 : v < GROWS[k] ? 0.4 : 0); return blade0;
  }

G._.makeGround = function () {
  var W = 0, H = 0, PW = 0, PH = 0, ROW = 0;              // the land in tiles and in pixels
  var N = null, bendX, bendY, patch, drift, grain, swell;          // its noise
  function spot(x, y) {                                   // where the noise for a pixel lies
    if (y < 0) y += PH; else if (y >= PH) y -= PH;
    if (x < -RIM) x += PW; else if (x >= PW + RIM) x -= PW;
    return y * ROW + RIM + x;
  }

  /* ---- what has been worked out so far ---- */
  var land, bits, ways;                                   // per pixel: ink of the ground, of small things on it, of paths
  var map = null, cuts, oldT, way, stale, staleWay, codes;       // per tile: what the picture was made from, and whether it is out of date
  var R = 14, P, wide, soil, wet, calm, high, rocky, ford, down, open, beach;      // per tile with a rim of R tiles of the neighbors all round: see survey()
  /* The block being worked out: at most 256 x 256 pixels and 32 more all round. bx, by is the map pixel in its corner. */
  var PAD = 32, SPAN = 256 + 2 * PAD, bx = 0, by = 0;
  var kind = new Uint8Array(SPAN * SPAN), shore = new Uint8Array(SPAN * SPAN), near = new Uint8Array(SPAN * SPAN), whose = new Uint8Array(SPAN * SPAN), run = new Uint8Array(SPAN * SPAN), flow = new Uint8Array(SPAN * SPAN), over = new Uint8Array(SPAN * SPAN), deep = new Int16Array(SPAN * SPAN);

  var known = new Map();
  function setUp(w, h) {
    W = w; H = h; PW = w * 16; PH = h * 16; P = w + 2 * R; N = noiseOf(w, h); ROW = N.ROW; bendX = N.bendX; bendY = N.bendY; patch = N.patch; drift = N.drift; grain = N.grain; swell = N.swell;
    land = new Uint8Array(PW * PH); bits = new Uint8Array(PW * PH); ways = new Uint8Array(PW * PH); map = null; known.clear();
  }
  function noise(end) { while (N.next < N.steps.length) { N.steps[N.next++](); if (end && performance.now() > end) return N.next === N.steps.length; } return true; }
  /* Turns to another land. What has been found out about the last thirty or so is kept: only the pixels, which are large, belong to one land at a time. */
  function turnTo(m) {
    var a = W * H, n = (W + 2 * R) * (H + 2 * R), k = known.get(m), old = null;
    if (here) here.used = ++turns;
    if (!k) {
      k = { oldT: new Uint8Array(a), stale: new Uint8Array(a), staleWay: new Uint8Array(a), wide: new Uint8Array(n), soil: new Uint8Array(n), wet: new Uint8Array(n), calm: new Uint8Array(n), high: new Float32Array(n), rocky: new Uint8Array(n), ford: new Uint8Array(n), down: new Float32Array(n), open: new Uint8Array(n), beach: new Float32Array(n), tops: [], step: 0, row: 0, cuts: m.cuts, dug: G.P && G.P.cuts, used: 0, heard: 0, era: 0 };
      k.oldT.set(m.t); known.set(m, k);
      if (known.size > 32) { known.forEach(function (q, key) { if (q !== k && (!old || q.used < known.get(old).used)) old = key; }); known.delete(old); }
    }
    k.used = ++turns; map = m; cuts = k.cuts; oldT = k.oldT; way = walksOf(m).way; stale = k.stale; staleWay = k.staleWay; wide = k.wide; soil = k.soil; wet = k.wet; calm = k.calm; high = k.high; rocky = k.rocky; ford = k.ford; down = k.down; open = k.open; beach = k.beach; codes = codesOf(m); summits = k.tops; here = k;
  }
  var here = null, turns = 0, pixelsOf = null;
  function idx(x, y) { return (y + R) * P + x + R; }
  function tileAt(x, y) { return x < -R || y < -R || x >= W + R || y >= H + R ? NONE : wide[(y + R) * P + x + R]; }
  function wayAt(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? 0 : way[y * W + x]; }

  /* Compares the map with the one painted last, and marks whatever looks different now. */
  function look(m) {
    var i, k, x, y, box = null, all = false, q;           // box: where the ground itself has changed
    if (m.w !== W || m.h !== H) setUp(m.w, m.h);
    if (m !== map) turnTo(m);
    q = walksOf(m); if (pixelsOf !== m) { pixelsOf = m; stale.fill(1); staleWay.fill(1); here.heard = q.told.length; here.era = q.era; }
    if (G.P && here.dug !== G.P.cuts) { all = !!(G.P.cutNear && G.P.cutNear(m, R, here.dug)); here.dug = G.P.cuts; }       // somebody dug in the country around it
    if (!m.wild || m.cuts !== cuts) for (cuts = here.cuts = m.cuts, i = 0; i < oldT.length; i++) {          // where nobody lives nothing changes, unless somebody digs a pass out there
      if (m.t[i] !== oldT[i]) {
        oldT[i] = m.t[i]; mark(stale, i, 9); mark(staleWay, i, 9); x = i % W; y = (i / W) | 0;
        if (!box) box = [x, y, x, y]; else { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
      }
      if (m.wild || !m.wear) continue;
      k = m.wear[i]; k = k < 90 ? 0 : k < 254 ? 1 : k - 249; if (k !== sort0(way[i])) { way[i] = wayOf(m.wear[i]); q.told.push(i); }
    }
    if (here.era !== q.era) { staleWay.fill(1); here.heard = 0; here.era = q.era; }
    while (here.heard < q.told.length) mark(staleWay, q.told[here.heard++], 1);
    if (here.step < 5 || all || box) survey(here.step < 5 || all ? null : box, here.step < 5 && !all && !box);
  }
  function mark(list, i, r) {
    for (var y = Math.max(0, ((i / W) | 0) - r); y <= Math.min(H - 1, ((i / W) | 0) + r); y++) for (var x = Math.max(0, i % W - r); x <= Math.min(W - 1, i % W + r); x++) list[y * W + x] = 1;
  }

  /* Ahead of time, a few milliseconds at a go: finds out about a land what has to be known before it can be painted. True when nothing is missing. */
  function ready(m, end) {
    var was = map, k = known.get(m), done;
    if (m.w !== W || m.h !== H) { if (W) return true; setUp(m.w, m.h); }
    if (k && k.step === 5) return true;
    if (!noise(end)) return false;
    turnTo(m); done = surveyOn(end); if (was && was !== m) turnTo(was);
    return done;
  }

  /* The map as the painter needs it, with the neighbors' tiles all round: soil is the kind of dry ground, NONE under water, hedge and rock.
     calm tiles have only their own kind around them, beach is how much of what lies around a tile is sand, 0 to 1. wet: 1 shallow, 2 deep, 3 deep with nothing but deep water for two tiles around. */
  function survey(box, goOn) { if (!goOn) here.step = here.row = 0; surveyOn(0, box); }
  function surveyOn(end, box) {                           // in five rounds, row by row, until the time is up; with a box only as far as a change in there can be felt
    var x, y, i, k, q, same, sand, tall = H + 2 * R, a = box ? box[0] + R - 9 : 0, b = box ? box[1] + R - 9 : 0, c = box ? box[2] + R + 10 : P, d = box ? box[3] + R + 10 : tall;
    for (; here.step < 5; here.step++, here.row = 0) {
      if (here.step === 3 && !here.row) summits = here.tops = [];
      for (; (y = here.row) < (here.step === 3 ? PH / 32 + 10 : here.step === 4 ? 1 : tall); here.row++) {
        if (end && performance.now() > end) return false;
        if (here.step < 3 && (y < b || y >= d)) continue;
        if (here.step === 0) for (x = a; x < c; x++) {
          k = x >= R && y >= R && x < W + R && y < H + R ? oldT[(y - R) * W + x - R] : G.P ? G.P.beyond(map, x - R, y - R) : oldT[G.clamp(y - R, 0, H - 1) * W + G.clamp(x - R, 0, W - 1)];
          i = y * P + x; wide[i] = k;
          wet[i] = k === SHALLOW ? 1 : k === DEEP ? 2 : 0;
          soil[i] = k >= SHALLOW && k <= HEDGE ? NONE : k > JUNGLE ? GRASS : k;
        } else if (here.step === 1) { if (y > 0 && y < tall - 1) for (x = Math.max(1, a); x < Math.min(P - 1, c); x++) {
          i = y * P + x; same = 1; sand = 0;
          for (q = 0; q < 9; q++) { k = i + q % 3 - 1 + (((q / 3) | 0) - 1) * P; if (soil[k] !== soil[i] || wet[k] !== wet[i]) same = 0; if (soil[k] === SAND) sand++; else if (!wet[k]) sand -= 1.4; }
          beach[i] = sand > 2 ? 1 : sand > 0 ? sand / 2 : 0;
          calm[i] = same && !(soil[i] === NONE && !wet[i]) ? 1 : 0;
          ford[i] = wet[i] === 1 && (crossing(x - R, y - R, 1, 0) || crossing(x - R, y - R, 0, 1)) ? 1 : 0;
        } } else if (here.step === 2) climb(y - R, a - R, c - R); else if (here.step === 3) raise(y - 5); else fall();
      }
    }
    return true;
  }
  /* True where people can wade from bank to bank: a short run of shallows with deep water close by on one side. */
  function crossing(x, y, dx, dy) {
    var a = 0, b = 0, n, s;
    while (a < 6 && tileAt(x - dx * (a + 1), y - dy * (a + 1)) === SHALLOW) a++;
    while (b < 6 && tileAt(x + dx * (b + 1), y + dy * (b + 1)) === SHALLOW) b++;
    if (a + b > 5 || tileAt(x - dx * (a + 1), y - dy * (a + 1)) === DEEP || tileAt(x + dx * (b + 1), y + dy * (b + 1)) === DEEP) return false;
    for (n = -a; n <= b; n++) for (s = -3; s <= 3; s++) if (tileAt(x + dx * n + dy * s, y + dy * n + dx * s) === DEEP) return true;
    return false;
  }
  /* Which way the rivers run: how far it is from every tile of water down to the next lake or sea, in tiles; without one it is the lowest place the river reaches in sight. open: 1 on lakes
     and seas, 2 far out on them. */
  function fall() {
    var n = down.length, i, x, y, k, q = [], head, a, b, c, best, tall = H + 2 * R, AT = [1, -1, P, -P, P + 1, P - 1, 1 - P, -1 - P];
    function span(i, d, room) { for (var a = 0; a < 8 && a < room && wet[i + d * (a + 1)]; a++); return a; }
    down.fill(1e6); open.fill(0);
    for (i = 0; i < n; i++) if (wet[i]) { x = i % P; y = (i / P) | 0; if (Math.min(span(i, 1, P - 1 - x) + span(i, -1, x), span(i, P, tall - 1 - y) + span(i, -P, y)) > 6) { open[i] = 1; down[i] = 0; q.push(i); } }
    for (i = 0; i < n; i++) if (open[i] && wet[i] === 2) { x = i % P; y = (i / P) | 0; if (x > 2 && y > 2 && x < P - 3 && y < tall - 3 && wet[i - 3] === 2 && wet[i + 3] === 2 && wet[i - 3 * P] === 2 && wet[i + 3 * P] === 2) open[i] = 2; }
    function spread() {
      for (head = 0; head < q.length; head++) { i = q[head]; x = i % P; y = (i / P) | 0; for (k = 0; k < 8; k++) { a = i + AT[k]; if (a < 0 || a >= n || Math.abs(a % P - x) > 1 || !wet[a]) continue; b = down[i] + (k < 4 ? 1 : 1.414); if (b < down[a] - 0.01) { down[a] = b; q.push(a); } } }
    }
    spread();
    for (c = n - 1; c >= 0; c--) if (wet[c] && down[c] > 9e5) {                                     // it reaches neither: a river that leaves the picture, or a pond, and that one lies still
      down[c] = 0; q = [c]; spread(); var x0 = P, x1 = 0, y0 = tall, y1 = 0; q.forEach(function (i) { x0 = Math.min(x0, i % P); x1 = Math.max(x1, i % P); y0 = Math.min(y0, i / P | 0); y1 = Math.max(y1, i / P | 0); });
      if (x0 > 0 && y0 > 0 && x1 < P - 1 && y1 < tall - 1 && x1 - x0 < 13 && y1 - y0 < 13) q.forEach(function (i) { open[i] = 1; });
    }
    for (c = 0; c < 2; c++) { q = []; for (i = P; i < n - P; i++) if (down[i] > 9e5) { for (best = 0, a = 0, k = 0; k < 8; k++) if (down[i + AT[k]] < 9e5) { best += down[i + AT[k]]; a++; } if (a) q.push(i, best / a); } for (i = 0; i < q.length; i += 2) down[q[i]] = q[i + 1]; }          // and a little way up the banks, so that it can be read between the tiles
  }
  function touches(x, y, k) { for (var n = 0; n < 9; n++) if (tileAt(x + n % 3 - 1, y + ((n / 3) | 0) - 1) === k) return true; return false; }
  /* Asks about every tile under a rectangle of pixels and one more all round. */
  function anyTile(x0, y0, x1, y1, test) {
    for (var y = (y0 >> 4) - 1; y <= (y1 >> 4) + 1; y++) for (var x = (x0 >> 4) - 1; x <= (x1 >> 4) + 1; x++) if (test(x, y)) return true;
    return false;
  }

  /* ---- which kind of ground each pixel shows ----
     A pixel looks at the four nearest tiles from a spot nudged by smooth noise, and the nearest kinds share it out between them.
     So borders bend, corners are round, and no tile ever shows as a square. Ice breaks off in sharp corners instead. */
  var BEND = 6.5 / 127, share = new Float32Array(16);
  function sort(x0, y0, x1, y1) {
    var x, y, i, t, end, k;
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x = end) {
      end = Math.min((x | 15) + 1, x1); i = (y - by) * SPAN + x - bx; t = idx(x >> 4, y >> 4);
      if (calm[t]) { k = wet[t] ? wet[t] + 4 : soil[t]; kind.fill(k, i, i + end - x); }
      else for (; x < end; x++, i++) kind[i] = kindAt(x, y);
    }
  }
  /* What reaches out in tongues where drift is high, and what where it is low. */
  var SWAY = []; SWAY[GRASS] = -0.0044; SWAY[GARDEN] = -0.003; SWAY[MEADOW] = 0.003; SWAY[WOODS] = 0.005; SWAY[JUNGLE] = 0.005; SWAY[SAND] = -0.0022; SWAY[GRAVEL] = 0.0026; SWAY[DRY] = 0.0016; SWAY[ICE] = 0;
  function kindAt(x, y) {                                 // also for a pixel up to R - 2 tiles past the edge
    var n = spot(x, y), u = (x - 7.5 + bendX[n] * BEND) / 16 + R, v = (y - 7.5 + bendY[n] * BEND) / 16 + R, cx = u | 0, cy = v | 0, q = cy * P + cx, a = soil[q], b = soil[q + 1], c = soil[q + P], d = soil[q + P + 1], half = 0.5, k, best, fx, fy, w0, w1, w2, w3;
    if (a !== NONE && a === b && b === c && c === d) return a;
    fx = u - cx; fy = v - cy; w3 = fx * fy; w1 = fx - w3; w2 = fy - w3; w0 = 1 - fx - fy + w3;
    if (a === ICE || b === ICE || c === ICE || d === ICE) {
      best = (a === ICE ? w0 : 0) + (b === ICE ? w1 : 0) + (c === ICE ? w2 : 0) + (d === ICE ? w3 : 0);
      if (best + 0.3 * zig(N.chips, x + y * 0.45) + 0.3 * zig(N.floe, x - y * 0.45) > 0.8) return ICE;
      half = (1 - best) / 2;
    }
    if ((wet[q] ? w0 : 0) + (wet[q + 1] ? w1 : 0) + (wet[q + P] ? w2 : 0) + (wet[q + P + 1] ? w3 : 0) > half)
      return (wet[q] > 1 ? w0 : 0) + (wet[q + 1] > 1 ? w1 : 0) + (wet[q + P] > 1 ? w2 : 0) + (wet[q + P + 1] > 1 ? w3 : 0) > half * (0.84 + Math.max(-0.7, Math.min(0.7, drift[n] * 0.006 + (bendY[n] + bendX[n]) * 0.0055))) ? DEEP : SHALLOW;
    if (a === b && b === c && c === d) return GRASS;
    share[a & 15] = share[b & 15] = share[c & 15] = share[d & 15] = 0;
    share[a & 15] += w0; share[b & 15] += w1; share[c & 15] += w2; share[d & 15] += w3; w0 = drift[n];
    if (a !== NONE) share[a] += w0 * SWAY[a]; if (b !== NONE && b !== a) share[b] += w0 * SWAY[b]; if (c !== NONE && c !== a && c !== b) share[c] += w0 * SWAY[c]; if (d !== NONE && d !== a && d !== b && d !== c) share[d] += w0 * SWAY[d];
    share[ICE] = 0; best = -1; k = GRASS;
    if (a !== NONE) { k = a; best = share[a]; }
    if (b !== NONE && share[b] > best) { k = b; best = share[b]; }
    if (c !== NONE && share[c] > best) { k = c; best = share[c]; }
    if (d !== NONE && share[d] > best) k = d;
    return k;
  }
  function isWet(k) { return k === SHALLOW || k === DEEP; }

  /* How far each pixel is from the waterline, in thirds of a pixel, up to 96 (32 pixels), on both sides, and in whose: what lies on the other side of it there. */
  var FAR = 96;
  function shores(x0, y0, x1, y1) {
    var x, y, i, d, w, n, tx, ty, some = 0, w1 = x1 - x0, o, s;
    for (ty = (y0 >> 4) - 1; ty <= (y1 >> 4) + 1; ty++) for (tx = (x0 >> 4) - 1; tx <= (x1 >> 4) + 1; tx++) some |= wet[idx(tx, ty)] ? 1 : 2;
    if (some !== 3) { for (y = y0; y < y1; y++) { i = (y - by) * SPAN + x0 - bx; shore.fill(FAR, i, i + w1); } return false; }
    for (y = y0; y < y1; y++) for (x = 0, i = (y - by) * SPAN + x0 - bx; x < w1; x++, i++) {
      d = FAR; w = kind[i] === SHALLOW || kind[i] === DEEP; o = i;
      if (x) { s = i - 1; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 3 : 3; if (n < d) { d = n; o = s; } }
      if (y > y0) {
        s = i - SPAN; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 3 : 3; if (n < d) { d = n; o = s; }
        if (x) { s--; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 4 : 4; if (n < d) { d = n; o = s; } s++; }
        if (x + 1 < w1) { s++; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 4 : 4; if (n < d) { d = n; o = s; } }
      }
      shore[i] = d; whose[i] = o === i ? NONE : (kind[o] === SHALLOW || kind[o] === DEEP) === w ? whose[o] : kind[o];
    }
    for (y = y1 - 1; y >= y0; y--) for (x = w1 - 1, i = (y - by) * SPAN + x1 - 1 - bx; x >= 0; x--, i--) {
      d = shore[i]; w = kind[i] === SHALLOW || kind[i] === DEEP; o = i;
      if (x + 1 < w1) { s = i + 1; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 3 : 3; if (n < d) { d = n; o = s; } }
      if (y + 1 < y1) {
        s = i + SPAN; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 3 : 3; if (n < d) { d = n; o = s; }
        if (x + 1 < w1) { s++; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 4 : 4; if (n < d) { d = n; o = s; } s--; }
        if (x) { s--; n = (kind[s] === SHALLOW || kind[s] === DEEP) === w ? shore[s] + 4 : 4; if (n < d) { d = n; o = s; } }
      }
      if (o !== i) { shore[i] = d; whose[i] = (kind[o] === SHALLOW || kind[o] === DEEP) === w ? whose[o] : kind[o]; }
    }
    return true;
  }

  /* ---- the ground itself ---- */
  function cover(x0, y0, x1, y1, coast) {
    var x, y, i, n, o, k, t, b, end;
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x = end) {
      end = Math.min((x | 15) + 1, x1); i = (y - by) * SPAN + x - bx; n = y * ROW + RIM + x; o = y * PW + x; t = idx(x >> 4, y >> 4); k = kind[i]; bits.fill(0, o, o + end - x); if (coast || wet[t]) flow.fill(0, i, i + end - x);
      if (calm[t] && !wet[t]) {                             // quiet ground
        if (TURF[k] > 3) for (b = BASE[k]; x < end; x++, n++, o++) land[o] = b[patch[n + PUSH[x & 63] * ROW] + 128];
        else for (; x < end; x++, n++, o++) land[o] = plain(k, x, y, n);
      } else for (; x < end; x++, i++, n++, o++) {
        k = kind[i]; land[o] = k === SHALLOW || k === DEEP ? water(x, y, i, n) : (coast && shore[i] < 40 && bank(k, x, i, n)) || edge(k, x, i) || plain(k, x, y, n);
      }
    }
  }
  /* What a kind of ground looks like far from any other. */
  function plain(k, x, y, n) {
    var v = patch[n + (TURF[k] > 2 ? PUSH[x & 63] * ROW : 0)], w, s;
    if (k === WOODS) return drift[n + PUSH[(x + 21) & 63] * ROW] + (swell[n] >> 2) < -42 ? MOLD[v < -20 ? 0 : 1] : BASE[k][v + 128];          // last year's leaves lie in beds
    if (k === SAND) {                                      // ripples where the wind has combed it
if (drift[n] > 8 && swell[n] > -40 && v < 40) { w = (y + (drift[n] * 0.07 | 0) + (bendX[n] >> 5) + 72) % 6; if (w < 2) return TONES[SAND][w ? 7 : v < -26 ? 2 : 4]; }
      return BASE[k][v + 128];
    }
    if (k === ICE && drift[n] > 20) {                      // long cracks where it has moved
      s = cells(N.rifts, x + (bendX[n] >> 4), y + (bendY[n] >> 4)); if (s < 0.8) return TONES[ICE][0]; if (s < 1.7) return TONES[ICE][2]; if (s < 2.7 && near0.dy > 0) return TONES[ICE][9];
    }
    if (k === GRAVEL && v > -58 && (grain[n] > 86 || grain[n] < -86)) return TONES[k][grain[n] > 0 ? 7 : 3];          // splinters
    if (k === DRY && v < -14 && drift[n] < 20) {           // dried up mud: plates with a light upper edge
      s = cells(N.mud, x, y); w = v < -40 ? 1.35 : v < -26 ? 0.9 : 0.5; if (s < w) return CRACK[0]; if (s < 2.1 && v < -26 && near0.dy < 0) return CRACK[1];
    }
    return BASE[k][v + 128];
  }
  /* Where two kinds meet: what grows higher hangs over the lower ground with a dark lip, throws its shadow there, and grows up over it in blades. */
  var REACH = '0130021014200120310001320102410013100210030141000210013200100312'.split('').map(Number);
  function edge(k, x, i) {
    var r = TURF[k], l = TONES[k], a = TURF[kind[i - SPAN]], b = TURF[kind[i + SPAN]], j, n = REACH[x & 63], q;
    if (r === 1) {
      if (a > 1) return l[1];
      if (TURF[kind[i - 2 * SPAN]] > 1) return l[2];
      if (TURF[kind[i - 1]] > 1) return l[2];
      for (j = 1; j <= n; j++) { q = kind[i + j * SPAN]; if (TURF[q] > 2) return TONES[q][j === n ? 7 : 5]; }
      return 0;
    }
    if (b === 1) return l[1];
    if (TURF[kind[i + 2 * SPAN]] === 1 && n > 1) return l[2];
    if (TURF[kind[i + 1]] === 1) return l[2];
    if (a === 1) return l[n & 1 ? 8 : 7];
    if (TURF[kind[i - 1]] === 1) return l[7];
    if (r > b + 1 && b > 1) return l[2];
    for (j = 1; j <= n; j++) { q = kind[i + j * SPAN]; if (TURF[q] > r + 1) return TONES[q][j === n ? 7 : 5]; }
    return 0;
  }

  /* ---- water and its banks. The land is a hand higher than the water: seen from the front, a bank north of it shows its face, a bank south of it only the grass that hangs over ---- */
  function below(i) { return isWet(kind[i]); }
  function bank(k, x, i, n) {
    var d = shore[i], l = TONES[k], z, s, h, tall, q;
    if (k === SAND) {
      s = 5 - ((d - 1) / 3 | 0); if (s >= 0) flow[i] = 1 + 8 * s + ((bendX[n] + 128) >> 5);
      return d < 10 ? SEA.wet : d < 20 + (bendX[n] >> 4) ? SEA.damp : 0;
    }
    if (k === ICE) {                                       // it breaks off in a clean edge
      for (z = 1; z < 7; z++) if (below(i + z * SPAN)) break;
      return z < 7 ? CLIFFICE[z < 2 ? 0 : z < 4 ? 1 : z < 6 ? 2 : 3] : below(i + 1) || below(i + 2) ? CLIFFICE[1] : below(i - 1) || below(i - SPAN) ? CLIFFICE[3] : 0;
    }
    tall = TURF[k] > 1; h = (tall ? 5 : 3) + ((bendX[n] + 40) >> 6) + (REACH[(x >> 1) & 63] & 1);
    for (z = 1; z <= h + 2; z++) if (below(i + z * SPAN)) break;
    if (z <= h) {
      s = i + (z - 1) * SPAN; q = below(s - 3) ? 0 : below(s + 3) ? 2 : 1; s = z === 1 ? 0 : z < h - 1 ? 1 : 2;
      if (grain[n] > 48 && s < 2) s++; else if (grain[n] < -52 && s) s--;
      return die(x, z + 9) < 9 ? CHIP : FACE[q][s];
    }
    if (z === h + 1) return tall ? l[1] : l[2];
    if (z === h + 2 && tall && REACH[x & 63]) return l[2];
    if (below(i + 1)) return tall ? l[1] : FACE[2][1];
    if (below(i - 1)) return tall ? l[7] : FACE[0][2];
    if (below(i - SPAN)) return l[REACH[x & 63] & 1 ? 8 : 6];
    return 0;
  }
  function between(l, x, y) {                              // a value that is known for every tile, read at a pixel
    var u = (x - 7.5) / 16 + R, v = (y - 7.5) / 16 + R, a = (v | 0) * P + (u | 0), fx = u - (u | 0), fy = v - (v | 0); return (l[a] * (1 - fx) + l[a + 1] * fx) * (1 - fy) + (l[a + P] * (1 - fx) + l[a + P + 1] * fx) * fy;
  }
  function water(x, y, i, n) {
    var d = shore[i], w = whose[i], deep = kind[i] === DEEP, j, s, t = idx(x >> 4, y >> 4), u, v, a, fx, fy, far;
    if (w === SAND && d < 46) {                            // a beach: the sand goes on under the water
      s = (d - 1) / 3 | 0; if (s < 10) { flow[i] = 49 + 8 * s + ((bendX[n] + 128) >> 5); if (s < 1) return SEA.foam; if (s < 2) return SEA.film; }
      if (d < 9 + 14 * between(beach, x, y) + (bendX[n] >> 3) + (bendY[n] >> 4)) return SEA.pale;
    } else if (d < 40 && w !== NONE) {
      for (j = 1; j < 5; j++) if (!below(i - j * SPAN)) return deep || j === 1 ? SEA.dimmer : SEA.dim;
      if (!below(i - 1) || !below(i - 2) || !below(i - 2 * SPAN - 2)) return deep ? SEA.dimmer : SEA.dim;
      if (!below(i + SPAN)) return SEA.dim;
      for (j = 1; j < REACH[x & 63]; j++) if (!below(i + j * SPAN)) return TONES[kind[i + j * SPAN]][j === REACH[x & 63] - 1 ? 7 : 5];
      if (d < 7) { flow[i] = 129 + (d < 4 ? 0 : 8) + ((bendX[n] + 128) >> 5); if (d < 4) return SEA.pale; }
    }
    if (!open[t]) {                                        // a river: streaks that follow the banks, one behind the other
      s = d / 3 | 0; if (s % 3 === 1 && d < 84) {
        far = between(down, x, y) * 16;
        u = Math.floor(far / 3) + dice[s * 67 & 4095]; if (dice[(u >> 4) * 53 + s * 17 & 4095] < 130) { flow[i] = (deep ? 161 : 145) + (u & 15); if ((u & 15) < 3) return deep ? SEA.gleam : SEA.glint; }
      }
      return deep ? SEA.deep : SEA.shoal;
    }
    s = (swell[n] + 128) >> 4; a = false;
    if (deep && patch[n] > 10) { u = (x - 7.5) / 16 + R; v = (y - 7.5) / 16 + R; a = (v | 0) * P + (u | 0); fx = u - (u | 0); fy = v - (v | 0); a = (open[a] > 1 ? (1 - fx) * (1 - fy) : 0) + (open[a + 1] > 1 ? fx * (1 - fy) : 0) + (open[a + P] > 1 ? (1 - fx) * fy : 0) + (open[a + P + 1] > 1 ? fx * fy : 0); a = patch[n] + (bendX[n] >> 3) > 130 - 86 * a; }
    if (grain[n] > (deep ? 8 : -8) && drift[n] > -44) { flow[i] = (a ? 209 : deep ? 193 : 177) + s; if (s === 8) return a ? SEA.glow : deep ? SEA.gleam : SEA.glint; }
    return a ? SEA.abyss : deep ? SEA.deep : SEA.shoal;
  }

  /* ---- blades of grass: thick where drift is high, none at all elsewhere ---- */
  function turf(x0, y0, x1, y1) {
    var a, b, x, y, u, v, i, k, r, g, q, n, l, c;
    for (b = Math.floor(y0 / BH) - 1; b * BH < y1; b++) for (a = Math.floor(x0 / BW) - 1; a * BW < x1 + 4; a++) {
      r = die(a, b); x = a * BW + (b & 1) * 4 + (r & 3); y = b * BH + ((r >> 2) % 3); if (y < 0 || y + 4 >= PH) continue;
      i = (y - by) * SPAN + x - bx; k = kind[i]; g = GROWS[k]; if (g === undefined || kind[i + 3] !== k || kind[i + 3 * SPAN + 1] !== k || shore[i] < 30) continue;
      v = drift[y * ROW + RIM + x]; if (v < g) continue;
      q = BLADES[v < g + 16 ? 0 : 1 + ((r >> 4) & 3)]; c = BASE[k][patch[spot(x + 1, y + 1)] + 128];
      for (n = 0; n < q.length; n += 3) { u = x + q[n]; v = y + q[n + 1]; if (u >= x0 && u < x1 && v >= y0 && v < y1 && kind[(v - by) * SPAN + u - bx] === k) land[v * PW + u] = q[n + 2] ? TIP[c] : DOWN[c]; }
    }
  }

  /* ---- small things that grow and lie about ---- */
  function pick(list, r) { return list[(r * list.length) >> 8]; }
  /* Garden flowers grow in loose beds of one color each, more of them along the hedge, few where the camp will be. Returns the color of the bed at a spot, or -1. */
  function bed(x, y) {
    var a = Math.floor(x / 32), b = Math.floor(y / 24), u, v, cx, cy, r, camp = map.camp || { x: -9, y: -9 };
    for (v = b - 1; v <= b + 1; v++) for (u = a - 1; u <= a + 1; u++) {
      cx = (u + 0.2 + 0.6 * hash(u, v, 81)) * 32; cy = (v + 0.2 + 0.6 * hash(u, v, 82)) * 24;
      r = touches(cx >> 4, cy >> 4, HEDGE) ? 0.85 : Math.abs(cx / 16 - camp.x - 0.5) < 4.5 && Math.abs(cy / 16 - camp.y - 0.5) < 4 ? 0.12 : 0.42;
      if (hash(u, v, 83) > r) continue;
      cx = (x - cx) / (9 + 9 * hash(u, v, 84)); cy = (y - cy) / (6 + 6 * hash(u, v, 85));
      if (cx * cx + cy * cy < 1) return (hash(u, v, 86) * 4) | 0;
    }
    return -1;
  }
  /* What grows or lies at a spot, or nothing. v: how thickly things grow here, r and q: dice 0..255, w: another slow noise. */
  function growth(k, v, r, q, w, x, y) {
    var c; switch (k) {
      case GARDEN: if (r > 70 && r < 78) return pick(DRIFTS, q); if (r > 100 && r < (w > 0 ? 150 : 108)) return pick(HEAPS, q); c = bed(x, y); if (c >= 0) return r < 225 ? pick(BLOOMS[c], q) : pick(TUFTS, q); return r < 14 ? pick(BLOOMS[q & 3], q) : r > (v > 10 ? 236 : 250) ? pick(TUFTS, q) : null;
      case GRASS: return r < (v > 12 ? 34 : 7) ? pick(TUFTS, q) : r > 70 && r < 82 ? pick(DRIFTS, q) : r > 100 && r < (w > 0 ? 164 : 112) ? pick(HEAPS, q) : r > (v > 40 ? 236 : 251) ? pick(BLOOMS[w > 0 ? 0 : 2], q) : r > 186 && r < 190 ? pick(PEBBLES, q >> 1) : null;
      case MEADOW: return r > 244 && v < 20 ? pick(POPPIES, q) : r > 70 && r < 80 ? pick(DRIFTS, q) : null;
      case WOODS: return r < (v < -34 ? 170 : w > 10 ? 80 : 30) ? pick(LITTER, q) : r > 236 ? pick(FERNS, q) : r > 229 ? pick(FOREST, q) : r > 174 && r < (w > 0 ? 228 : 186) ? pick(HEAPS, q) : r > 80 && r < 130 && w < -20 ? pick(EARLY, q) : null;
      case JUNGLE: return v > 18 ? (r < 190 ? pick(LUSH, q) : r > 246 ? pick(EXOTIC, q) : null) : r < 26 ? pick(SPROUT, q) : r > 252 ? pick(EXOTIC, q) : r > 246 ? pick(FOREST, q | 128) : null;
      case DRY: return r < (v > 0 ? 70 : 16) ? pick(STEPPE, q) : r > 238 ? pick(CHIPS, q) : r > 90 && r < 100 ? pick(DRIFTS, q) : null;
      case GRAVEL: return r < (v > 34 ? 150 : v > 0 ? 40 : 10) ? pick(ROCKS, q) : r > 244 ? pick(TUFTS, q) : r > 160 && r < 168 ? pick(DRIFTS, q) : null;
      case SAND: return r > 247 ? pick(SHELLS, q) : null;
      case ICE: return r < 20 ? pick(CRESTS, q) : null;
    }
    return null;
  }
  /* What lies in the water: stones where people can wade across, water lilies in quiet corners, ice from the north, dark stones on the bottom near the banks. */
  function afloat(x, y, i, n, k, r, q) {
    var t = idx(x >> 4, y >> 4), d = shore[i]; if (!below(i + 7) || !below(i + 5 * SPAN) || !below(i + 5 * SPAN + 7)) return null;
    if (ford[t] && d > 8 && r < 110) return pick(STEPS, q);
    for (var j = 0, cold = false; j < 9; j++) if (wide[t + (j % 3 - 1) * 3 + (((j / 3) | 0) - 1) * 3 * P] === ICE) cold = true; if (cold) return d > 12 && r < 56 ? pick(FLOES, q) : null;
    if (k === SHALLOW && open[t] && beach[t] < 0.3 && d > 12 && d < 80 && drift[n] > 14 && r < 150) return pick(LILIES, q);
    return k === SHALLOW && d > 9 && d < 40 && whose[i] !== SAND && r > 226 ? pick(SUNK, q) : null;
  }
  function put(px, x, y, x0, y0, x1, y1, test) {
    for (var n = 0, a, b; n < px.length; n += 3) { a = x + px[n]; b = y + px[n + 1]; if (a >= x0 && a < x1 && b >= y0 && b < y1 && (!test || test((b - by) * SPAN + a - bx))) bits[b * PW + a] = px[n + 2]; }
  }
  function dry(i) { return !isWet(kind[i]); }
  var CW = 12, CH = 10;
  function sow(x0, y0, x1, y1, coast) {
    var a, b, x, y, i, n, k, t, r, q, e;
    for (b = Math.floor((y0 - 16) / CH); b * CH < y1 + 2; b++) for (a = Math.floor((x0 - 16) / CW); a * CW < x1 + 2; a++) {
      r = die(a + 17, b + 5); q = die(a + 40, b + 31); x = a * CW + die(a + 3, b + 11) % CW; y = b * CH + die(a + 29, b + 47) % CH; if (y < 0 || y + 10 >= PH) continue;
      i = (y - by) * SPAN + x - bx; n = spot(x, y); k = kind[i];
      if (isWet(k)) { t = afloat(x, y, i, n, k, r, q); if (t) put(t, x, y, x0, y0, x1, y1, below); continue; } if (coast && shore[i] < 30) { if (TURF[k] > 2 && shore[i] > 9 && r < 60 && !below(i + 9 * SPAN)) put(pick(REEDS, q), x, y - 2, x0, y0, x1, y1, dry); continue; }
      if (rocky[idx(x >> 4, y >> 4)]) { if (r < 70 && k !== ICE) put(pick(r < 34 ? LUMPS : ROCKS, q), x, y, x0, y0, x1, y1); continue; }          /* what has come down from the rock */
      e = kind[i + 9]; if (e === k) e = kind[i + 7 * SPAN + 4]; if (e !== k) continue;
      t = growth(k, drift[n], r, q, bendX[n], x, y); if (t) put(t, x, y, x0, y0, x1, y1);
    }
  }
  /* A tall meadow, or the straw of dry land: clumps in rows, the ones in front over the ones behind. */
  function hay(x0, y0, x1, y1) {
    var a, b, x, y, i, n, v, q, k;
    for (b = Math.floor((y0 - 12) / 5); b * 5 < y1; b++) for (a = Math.floor((x0 - 12) / 9); a * 9 < x1 + 4; a++) {
      q = die(a + 9, b + 21); x = a * 9 + (b & 1) * 4 + (q & 1); y = b * 5 + ((q >> 2) & 1); if (y < 0 || y + 9 >= PH) continue;
      i = (y + 6 - by) * SPAN + x + 3 - bx; k = kind[i]; if (k !== MEADOW && k !== DRY || kind[i + 4] !== k || kind[i - 4] !== k || kind[i - 5 * SPAN] !== k || shore[i] < 24) continue; n = spot(x + 3, y + 6);
      v = drift[n] + (bendX[n] >> 1) - (k === DRY ? 34 : 14); if (v < 0) continue; put((k === DRY ? STRAW : HAY)[(v < 12 ? 0 : 3) + (q >> 4) % 3], x, y, x0, y0, x1, y1);
    }
  }

  /* ---- shapes that run from tile to tile ----
     Writes into near how far each pixel is from the line between two points, 20 to the pixel, 255 for far away, and into run which way the line goes: 0 across, 1 up and down, 2 aslant.
     e0 and e1 are added at its two ends: the line gets thinner by that much. Where two lines meet, the corner between them is filled a little, as feet do it. */
  var MELT = 90;
  function rod(x0, y0, x1, y1, ax, ay, zx, zy, r, e0, e1, melt) {
    var a = Math.max(x0, Math.floor(Math.min(ax, zx) - r)), b = Math.max(y0, Math.floor(Math.min(ay, zy) - r)), c = Math.min(x1, Math.ceil(Math.max(ax, zx) + r)), d = Math.min(y1, Math.ceil(Math.max(ay, zy) + r));
    var dx = zx - ax, dy = zy - ay, len = dx * dx + dy * dy || 1, x, y, i, t, u, v, n, m, h, way = Math.abs(dy) > 2 * Math.abs(dx) ? 1 : Math.abs(dx) > 2 * Math.abs(dy) ? 0 : 2;
    for (y = b; y < d; y++) for (x = a, i = (y - by) * SPAN + a - bx; x < c; x++, i++) {
      u = x + 0.5 - ax; v = y + 0.5 - ay; t = (u * dx + v * dy) / len; t = t < 0 ? 0 : t > 1 ? 1 : t; u -= dx * t; v -= dy * t;
      n = Math.sqrt(u * u + v * v) * 20 + e0 + (e1 - e0) * t; m = near[i]; if (n >= 255) continue;
      h = melt ? MELT - Math.abs(m - n) : 0; if (n < m) { run[i] = way; m = n; } if (h > 0) { m -= h * h / MELT * 0.25; if (m < 0) m = 0; } near[i] = m;
    }
  }
  /* Joins every tile that passes the test to its neighbors, diagonally only where no straight way round exists. A tile between two others is crossed from border to border instead of
     through its middle, which turns staircases into smooth slopes. thin(x, y): how much thinner than the widest the line is on a tile. */
  var AROUND = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
  function web(x0, y0, x1, y1, r, test, mark, thin, melt) {
    var tx, ty, cx, cy, n, at = [], ends, a, y, e, f;
    for (y = y0; y < y1; y++) near.fill(255, (y - by) * SPAN + x0 - bx, (y - by) * SPAN + x1 - bx);
    for (ty = (y0 >> 4) - 1; ty <= (y1 >> 4) + 1; ty++) for (tx = (x0 >> 4) - 1; tx <= (x1 >> 4) + 1; tx++) if (test(tx, ty)) {
      cx = tx * 16 + 8; cy = ty * 16 + 8; ends = []; e = thin ? thin(tx, ty) : 0;
      for (n = 0; n < 8; n++) {
        a = AROUND[n]; at[n] = test(tx + a[0], ty + a[1]);
        if (at[n] && (n < 4 || !(test(tx + a[0], ty) || test(tx, ty + a[1])))) ends.push([cx + a[0] * 8, cy + a[1] * 8, thin ? (e + thin(tx + a[0], ty + a[1])) / 2 : 0]);
      }
      if (ends.length === 2) rod(x0, y0, x1, y1, ends[0][0], ends[0][1], ends[1][0], ends[1][1], r, ends[0][2], ends[1][2], melt);
      else { rod(x0, y0, x1, y1, cx, cy, cx, cy, r, e, e, melt); for (n = 0; n < ends.length; n++) rod(x0, y0, x1, y1, cx, cy, ends[n][0], ends[n][1], r, e, ends[n][2], melt); }
      if (at[0] && at[1] && at[4]) for (n = 4, f = e; n < 16; n += 4) rod(x0, y0, x1, y1, cx, cy + n, cx + 16, cy + n, r, f, f, melt);
      if (mark && ends.length === 2 && !(at[0] && at[1] && at[4])) mark(ends);
    }
  }

  /* ---- paths: 1 grass that a few feet have bent, 2 to 4 trodden earth, wider the more people walk there, 5 laid stones, 6 road. They lie a hand lower than the meadow ---- */
  function isPath(x, y) { return wayAt(x, y) >= PATH; }
  function isTrod(x, y) { return wayAt(x, y) > 0; }
  function isBent(x, y) { return wayAt(x, y) === 1; }
  function isSlab(x, y) { return wayAt(x, y) === STONE; }
  function isRoad(x, y) { return wayAt(x, y) === ROAD; }
  function thinAt(x, y) { return THIN[wayAt(x, y)]; }
  function trail(x0, y0, x1, y1) {
    var M = 10, a = x0 - M, b = y0 - M, c = x1 + M, d = y1 + M, x, y, i, n, o, k, v, l, up, t = TONES[EARTH], q;
    for (y = y0; y < y1; y++) ways.fill(0, y * PW + x0, y * PW + x1);
    if (!anyTile(x0, y0, x1, y1, wayAt)) return;
    if (anyTile(x0, y0, x1, y1, isBent)) {                 // here and there the ground shows through
      web(x0, y0, x1, y1, 10, isTrod, null, function (x, y) { return wayAt(x, y) === 1 ? 0 : 60; });
      for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, n = y * ROW + RIM + x0, o = y * PW + x0; x < x1; x++, i++, n++, o++) if (near[i] < 160) {
        k = kind[i]; if (isWet(k) || TALL[land[o]]) continue; v = (swell[n] + grain[n] >> 1) + (bendY[n] >> 2) - (near[i] >> 2) + 22;
        if (v > 32) ways[o] = t[v > 50 ? 5 : 3]; else if (v > 18 && TURF[k] > 1) ways[o] = TONES[k][3];
      }
    }
    if (!anyTile(x0, y0, x1, y1, isPath)) return;
    web(a, b, c, d, 13, isPath, null, thinAt, true);
    for (y = b; y < d; y++) for (x = a, i = (y - by) * SPAN + a - bx, n = spot(a, y); x < c; x++, i++, n++) near[i] = near[i] + bendX[n] * 0.26 + (die(x >> 1, y >> 1) >> 4) < 146 ? near[i] < 60 ? 2 : 1 : 0;       // 2 the middle, 1 the rest
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0, n = y * ROW + RIM + x0; x < x1; x++, i++, o++, n++) {
      k = kind[i]; if (k === SHALLOW || k === DEEP || TALL[land[o]]) continue; l = TONES[k]; up = TURF[k] > 1;
      if (near[i]) {
        v = run[i] ? grain[(x & 255) * ROW + RIM + (y & 255)] : 0; v = (run[i] === 0 ? grain[n] : run[i] === 1 ? v : (v + grain[n]) >> 1) + (bendY[n] >> 2); q = v > 26 ? 7 : v < -46 ? 3 : 5; if (near[i] === 2 && q === 5 && v > 10) q = 7;
        if (k === DRY) q = q === 3 ? 5 : v > 64 ? 9 : 7;          /* on dry land it is the smooth, pale stripe */
        if (!near[i - SPAN]) q = up || k === DRY ? 1 : 2; else if (!near[i - 2 * SPAN]) q = 3; else if (!near[i - 1]) q = up || k === DRY ? 2 : 3; else if (!near[i + SPAN]) q = up ? 3 : 9; else if (!near[i + 1]) q = up ? 4 : 8; else if (q === 7 && (!near[i - 3 * SPAN] || !near[i + 2 * SPAN] || !near[i - 2] || !near[i + 2])) q = 5;
        ways[o] = up && !near[i + SPAN] && die(x, y) < 76 ? l[7] : t[q];
      } else if (up) {
        if (near[i + SPAN]) ways[o] = l[die(x, y + 5) < 150 ? 2 : 1]; else if (near[i + 2 * SPAN]) { if (die(x, y + 9) < 100) ways[o] = l[7]; }
        else if (near[i - SPAN]) ways[o] = l[die(x, y + 13) < 140 ? 7 : 5]; else if (near[i + 1]) ways[o] = l[3]; else if (near[i - 1]) ways[o] = l[6];
      }
    }
    for (b = Math.floor(y0 / 10) - 1; b * 10 < y1; b++) for (a = Math.floor(x0 / 12) - 1; a * 12 < x1; a++) {
      n = die(a + 3, b); x = a * 12 + (n & 7); y = b * 10 + ((n >> 3) & 7); i = (y - by) * SPAN + x - bx;
      if (n > 150 || !near[i] || !near[i + 4] || !near[i + 3 * SPAN] || !near[i + 3 * SPAN + 4] || !near[i - 2 * SPAN]) continue; v = die(b, a); k = v & 7; dent(DENTS[k < 3 ? v >> 3 & 1 : k < 5 ? 2 + (v >> 3 & 3) : 6 + (v >> 3 & 1)], x, y);          // now and then a stone, more often only wear
    }
    function dent(px, x, y) { for (var n = 0, u, v; n < px.length; n += 3) { u = x + px[n]; v = y + px[n + 1]; if (u >= x0 && v >= y0 && u < x1 && v < y1) ways[v * PW + u] = px[n + 2]; } }
    if (anyTile(x0, y0, x1, y1, isSlab)) flags(x0, y0, x1, y1);
    if (anyTile(x0, y0, x1, y1, isRoad)) road(x0, y0, x1, y1);
  }
  function flags(x0, y0, x1, y1) {                        // flat stones, each laid whole or not at all, light at their upper left edge, and moss in some of the joints
    var x, y, i, o, s, d, r, at;
    web(x0 - 16, y0 - 16, x1 + 16, y1 + 16, 9, isSlab);
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0; x < x1; x++, i++, o++) if (near[i] < 255) {
      s = cells(N.slabs, x, y); if (near[(Math.floor(y - near0.dy) - by) * SPAN + Math.floor(x - near0.dx) - bx] > 158) continue;
      d = near0.dx + near0.dy * 1.3; r = die(near0.id, 3); at = r > 214 ? 1 : r > 84 ? 2 : 3;
      ways[o] = s < 1.15 || near0.d > 6 ? (die(x >> 2, y >> 2) > 190 && TURF[kind[i]] > 1 ? TONES[GRASS][die(x, y) > 90 ? 2 : 4] : JOINT) : s < 2.5 || near0.d > 4.9 ? SLAB[d < 0 ? Math.max(0, at - 1) : at + 1] : r % 5 === 0 && (near0.dx + 9 | 0) === (near0.dy * 0.4 + 9 | 0) ? SLAB[at + 1] : SLAB[at];
    }
  }
  function road(x0, y0, x1, y1) {                         // tar between curbs, a little lighter where the wheels run, and a broken line down the middle
    var x, y, i, o, n, v, dashes = [];
    web(x0 - 3, y0 - 3, x1 + 3, y1 + 3, 9, isRoad, function (e) { dashes.push(e); });
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0, n = y * ROW + RIM + x0; x < x1; x++, i++, o++, n++) if ((v = near[i]) < 156) {
      if (v > 132) { ways[o] = TAR[(run[i] === 1 ? y : x) % 7 === 0 ? 2 : near[i - SPAN] >= 156 || near[i - 1] >= 156 ? 3 : 2]; continue; }
      ways[o] = near[i - SPAN] > 132 || near[i - 2 * SPAN] > 132 && near[i - SPAN] > 112 ? TAR[5] : v > 46 && v < 84 && grain[n] > -30 ? TAR[1] : grain[n] > 66 ? TAR[1] : TAR[0];
    }
    dashes.forEach(function (e) {
      var dx = e[1][0] - e[0][0], dy = e[1][1] - e[0][1], len = Math.sqrt(dx * dx + dy * dy), n, s, px, py;
      dx /= len; dy /= len;
      for (s = 0; s < 2; s++) for (n = 0; n < 3.6; n += 0.5) {
        px = e[s][0] + dx * n * (s ? -1 : 1); py = e[s][1] + dy * n * (s ? -1 : 1);
        for (y = Math.floor(py - 0.5); y <= py; y++) for (x = Math.floor(px - 0.5); x <= px; x++) if (x >= x0 && y >= y0 && x < x1 && y < y1 && die(x + 7, y) > 26) ways[y * PW + x] = TAR[4];
      }
    });
  }

  /* ---- the hedge: bushes that have grown into each other, in flower, twice as high as they are deep. They are painted by the brush that paints all leaves ---- */
  function isHedge(x, y) { return tileAt(x, y) === HEDGE; }
  function hedge(x0, y0, x1, y1) {
    var M = 24, a = x0 - M, b = y0 - 10, c = x1 + M, d = y1 + M, x, y, u, v, i, n, q, r, l, o, cols = PW / 8, rows = PH / 5;
    if (!anyTile(a, b, c, d, isHedge)) return;
    web(a, b, c, d, 12, isHedge); for (y = y0 - 8; y < y1; y++) over.fill(0, (y - by) * SPAN + x0 - 8 - bx, (y - by) * SPAN + x1 - bx);
    for (v = Math.floor(b / 5); v * 5 < d; v++) for (u = Math.floor(a / 8); u * 8 < c; u++) {
      q = (u + cols) % cols; r = (v + rows) % rows; n = hash(q, r, 61) * 4096 | 0; x = u * 8 + (v & 1) * 4 + (n & 3); y = v * 5 + ((n >> 2) & 1); if (x < a || y < b || x >= c || y >= d) continue;
      if (near[(y - by) * SPAN + x - bx] > 88) continue;
      l = BUSH[(n >> 3) % BUSH.length]; for (i = 0; i < l.length; i += 3) { q = x + l[i]; r = y + l[i + 1]; if (q >= x0 - 8 && r >= y0 - 8 && q < x1 && r < y1) over[(r - by) * SPAN + q - bx] = l[i + 2]; }
      if ((n >> 6) % 7 < 3) { l = ROSES[(n >> 9) % ROSES.length]; o = -12 + ((n >> 5) & 7); for (i = 0; i < l.length; i += 3) { q = x + l[i] - 5 + (n >> 7) % 8; r = y + l[i + 1] + o; if (q >= x0 - 8 && r >= y0 - 8 && q < x1 && r < y1 && over[(r - by) * SPAN + q - bx]) over[(r - by) * SPAN + q - bx] = l[i + 2]; } }
    }
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0; x < x1; x++, i++, o++) {
      if (over[i]) { land[o] = over[i]; bits[o] = 0; flow[i] = 0; }
      else if (over[i - SPAN] || over[i - 2 * SPAN - 1] || over[i - 3 * SPAN - 3] || over[i - 2 * SPAN - 4]) { if (!isWet(kind[i])) land[o] = TONES[kind[i]][2]; bits[o] = 0; }
    }
  }

  /* ---- the mountains ----
     A steep wall at the foot, an alp on top of it, farther in a second wall, and on the alps the peaks, the larger the farther they stand from the edge. Seen from the front, height moves
     things up the screen, so every column is walked from the south and nearer rock hides what lies behind it. Whatever ends to the north gets lower there, so that it never hides more than a
     step or two of the ground behind. deep: how far to the south (in pixels) the thing stands that a pixel of the picture shows. */
  var summits = [], WALL = 26, STEP = 22, INNER = 58;     // the two walls, and how many pixels into the mountains the second one stands
  /* high: how many tiles deep inside the mountains a tile lies, below 0 outside them. rocky: rock here or next to here. */
  function climb(y, x0, x1) {
    var x, i, k, dx, dy, d, rock, r;
    for (x = x0; x < x1; x++) {
      i = idx(x, y); rock = tileAt(x, y) === CLIFF; rocky[i] = touches(x, y, CLIFF) ? 1 : 0; d = rock ? 7 : 2.5; r = rock ? 6 : 2;
      if (rocky[i]) for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) if (dx * dx + dy * dy < d * d) { k = tileAt(x + dx, y + dy); if (k !== NONE && (k === CLIFF) !== rock) d = Math.sqrt(dx * dx + dy * dy); }
      high[i] = rock ? d - 0.5 : 0.5 - d;
    }
  }
  function depthAt(x, y) {                                // pixels into the mountains
    var i = spot(x, y), u = (x - 7.5 + bendX[i] * BEND) / 16 + R, v = (y - 7.5 + bendY[i] * BEND) / 16 + R, cx = u | 0, cy = v | 0, q = cy * P + cx, fx = u - cx, fy = v - cy;
    return 16 * ((high[q] * (1 - fx) + high[q + 1] * fx) * (1 - fy) + (high[q + P] * (1 - fx) + high[q + P + 1] * fx) * fy);
  }
  /* Corners in the edge of the rock, 0 to 10 pixels. lean: how fast they grow to the right. */
  var lean = 0;
  function corners(x, y) { var b = 7 * zig(N.crag, x + y * 0.45); lean = 7 * slope; b += 2.4 * zig(N.chink, x - y * 0.45); lean += 2.4 * slope; return b; }
  function rockAt(x, y) { var t = idx(x >> 4, y >> 4); return rocky[t] ? high[t] > 2.6 || depthAt(x, y) > corners(x, y) : false; }
  /* Where the peaks stand: [x, y, foot in the picture, peak]. The same ones come again in every land, but only stand where there is rock. */
  function raise(b) {
    var A = 48, B = 32, NA = PW / A, NB = PH / B, a, p, q, x, y, d, h, n, s, room, l;
    for (a = -4; a < NA + 4; a++) {
      p = (a + NA) % NA; q = (b + NB) % NB; x = Math.floor((a + 0.1 + 0.8 * hash(p, q, 95)) * A); y = Math.floor((b + 0.1 + 0.8 * hash(p, q, 96)) * B);
      if (!rocky[idx(x >> 4, y >> 4)]) continue; noise(); d = depthAt(x, y); if (d < 16 || (q & 1) !== (p & 1) && drift[spot(x, y)] < -8) continue;
      for (n = y; n > y - 170 && depthAt(x, Math.max(n, -12 * 16)) > 0; n -= 4);
      h = d > INNER + 8 ? WALL + STEP : WALL; room = Math.min(d * 1.5 + 10, (y - n + 14 - h) * 1.2); s = hash(p, q, 97); l = PEAKS.length - 1; while (l > 0 && PEAKS[l][0] > room) l--; if (PEAKS[l][0] > room) continue;
      if (s > 0.45 && l) l--; if (s > 0.8 && l) l--; if (l > 2 && drift[spot(x, y)] < -30) l = 1;
      summits.push([x, y, y - h, peakOf(l, hash(p, q, 98) * PEAKS[l].length | 0)]);
    }
  }
  function mountains(x0, y0, x1, y1) {
    var x, y, i, j, o, n, t, k, s, line, foot, edge, wall, h, z, c, side, pil, w, second, fall, u, v, top, hangs, seenEnd, TALLEST = WALL + STEP + 14;
    if (!anyTile(x0 - 8, y0 - 16, x1, y1 + 130 + TALLEST, function (x, y) { return rocky[idx(x, y)]; })) return;
    for (y = y0; y < y1; y++) deep.fill(-1, (y - by) * SPAN + x0 - bx, (y - by) * SPAN + x1 - bx);
    for (x = x0; x < x1; x++) {
      line = 1e9; foot = 0; y = y1 + TALLEST; second = seenEnd = false;
      if (rockAt(x, y)) { foot = y + 999; edge = y & ~3; wall = WALL; fall = false; second = high[idx(x >> 4, y >> 4)] > 2.6 && depthAt(x, y) - INNER > 1.1 * corners(x, y + 40) ? foot : false; line = y - WALL - STEP; }          // it goes on below what is painted here
      for (; y >= y0 - 1; y--) {
        t = idx(x >> 4, y >> 4); if (!rocky[t]) { y &= ~15; if (y < line) line = y; foot = 0; continue; }
        if (!rockAt(x, y)) {
          if (foot || y + 1 < line) { foot = 0; if (y + 1 < line) line = y + 1; }
          if (y < y1 && y >= y0 && line > y) { if (rockAt(x, y - 1) || rockAt(x - 5, y - 2) || rockAt(x - 9, y - 4)) { i = (y - by) * SPAN + x - bx; if (!isWet(kind[i])) { land[y * PW + x] = TONES[kind[i]][rockAt(x, y - 1) ? 1 : 2]; bits[y * PW + x] = 0; } } }
          continue;
        }
        if (!foot) {                                       // the foot of a wall: thin rocks are low, wide ones high
          foot = y; edge = y & ~3; seenEnd = false; s = depthAt(x + 2, y) - depthAt(x - 2, y); corners(x, y); side = s / 4 - lean; w = zig(N.pillar, x + y * 0.45); pil = near2.id; u = near2.t;
          for (n = y & ~3; n > y - 48 && rockAt(x, n); n -= 4); wall = Math.min(WALL + (hash(pil, 1, 88) * 5 | 0), 8 + (y - n) * 0.5 | 0); fall = isWet(under(x, y)) && isWet(under(x - 7, y)) && isWet(under(x + 7, y)); second = false;
        }
        while (!seenEnd && edge > y - 60) if (rockAt(x, edge)) edge -= 4; else { seenEnd = true; while (edge < y && !rockAt(x, edge + 1)) edge++; }
        h = Math.min(foot - y > 24 ? Math.min(wall, WALL) : wall, y - edge + 2); if (high[t] > 2.6 && depthAt(x, y) - INNER > 1.1 * corners(x, y + 40)) { if (!second) { second = y; line = Math.min(line, y - h + 1); s = depthAt(x + 2, y) - depthAt(x - 2, y); side = s / 4 - lean * 1.1; zig(N.pillar, x + y * 0.45); pil = near2.id; u = near2.t; } h = Math.min(WALL + STEP, y - edge + 2); } else second = false;
        top = y - h; if (line > y + 1) line = y + 1; if (top >= line) continue;
        k = line - top > 3; if (k) { n = spot(x, y); hangs = drift[n] + (bendX[n] >> 2) > 4; }          // a wall, not the top of the rock
        for (s = Math.min(line, y1) - 1; s >= top && s >= y0; s--) {
          z = y - s; o = s * PW + x; i = (s - by) * SPAN + x - bx; bits[o] = 0; flow[i] = 0; deep[i] = k ? (second ? second : foot) : y;
          if (fall && !second && y > foot - 10) { c = (z + die(x, 9)) & 15; flow[i] = 225 + (c & 15); land[o] = z < 3 ? SEA.foam : FALLS[c >> 2]; }
          else if (k) { c = h - z - 1; n = REACH[(x + 9) & 63]; land[o] = c <= n && c < 3 && hangs ? TONES[ALP][c === n ? 4 : 6 - c] : cliff(z - (second ? WALL : 0), h - (second ? WALL : 0), side, u, pil, x, s); }
          else land[o] = seenEnd && y - edge <= (second ? WALL + STEP : Math.min(wall, WALL)) ? ROCK[y - edge < (second ? WALL + STEP : Math.min(wall, WALL)) ? 5 : 3][1] : high[t] < 1.3 && !rockAt(x + 2, y) ? ROCK[rockAt(x + 1, y) ? 3 : 2][1] : high[t] < 1.3 && !rockAt(x - 2, y) ? ROCK[rockAt(x - 1, y) ? 5 : 6][1] : alp(x, y, s, second ? y > second - 5 : y > foot - 5);
        }
        line = top;
      }
    }
    for (j = 0; j < summits.length; j++) {
      n = summits[j]; k = n[3]; v = n[2] - k.h; u = n[0] - k.mid; if (u >= x1 || u + k.w <= x0 || v >= y1 || n[2] <= y0) continue;
      for (y = Math.max(y0, v); y < Math.min(y1, n[2]); y++) for (x = Math.max(x0, u), i = (y - by) * SPAN + x - bx, o = y * PW + x, s = (y - v) * k.w + x - u; x < Math.min(x1, u + k.w); x++, i++, o++, s++) if (k.d[s] && deep[i] < n[1]) { land[o] = k.d[s]; bits[o] = 0; flow[i] = 0; deep[i] = n[1]; }
    }
  }
  /* The face of a wall, z pixels up of h. side: above 0 it looks to the left, into the light. u: where in its pillar, 0 to 1, pil: which one. */
  function cliff(z, h, side, u, pil, x, y) {
    var t = side > 0.22 ? 5 : side > 0 ? 4 : side > -0.24 ? 3 : 2, r = hash(pil, 2, 88), a = 5 + (r * (h - 8) | 0), b = a + 7 + (hash(pil, 3, 88) * 6 | 0);
    if (z >= h - 1) return ROCK[Math.min(6, t + 2)][1]; if (z >= h - 2) return ROCK[Math.min(6, t + 1)][1];
    if (z === a || z === b && b < h - 4) return ROCK[Math.max(1, t - 2)][0]; if (z === a - 1 || z === b - 1 && b < h - 4) return ROCK[Math.min(6, t + 1)][1];
    if (u < 0.16) t++; else if (u > 0.86) t -= 2; else if (u > 0.62 || r > 0.7) t--;
    if (z < 5 + (r * 4)) t--; return ROCK[Math.max(1, Math.min(6, t))][0];
  }
  /* The ground on top of the rock: turf where drift is high, bare stone elsewhere, and a light edge in front. */
  function alp(x, y, s, front) {
    var n = spot(x, y), v = patch[n + PUSH[x & 63] * ROW < patch.length ? n + PUSH[x & 63] * ROW : n]; if (front) return TONES[STONES][7];
    return BASE[drift[n] + (bendX[n] >> 2) > -12 ? ALP : STONES][v + 128];
  }
  function under(x, y) { return kindAt(x, y + 3); }       // the ground at the foot of a wall

  /* ---- the mist over unseen land ----
     Banks of cloud, one behind the other, every one made of round puffs with a light side and a dark one. The farther from what is known, the darker and the calmer. The first bank is only half there:
     one sees the ground through it, in whole pixels. */
  var bankAt = new Uint8Array(0);
  function veil(ctx, x0, y0, x1, y1, m) {
    var w = (x1 - x0) * 16, im = ctx.createImageData(w, (y1 - y0) * 16), out = new Uint32Array(im.data.buffer), far = [], tx, ty, x, y, o, t, u, v, fx, fy, a, d, q, qw = x1 - x0 + 2, dx, dy, k, p;
    function hidden(x, y) { return !(x >= 0 && y >= 0 && x < W && y < H ? m.seen[y * W + x] : G.P ? G.P.seenBeyond(m, x, y) : m.seen[G.clamp(y, 0, H - 1) * W + G.clamp(x, 0, W - 1)]); }
    if (bankAt.length < (w + 2) * ((y1 - y0) * 16 + 3)) bankAt = new Uint8Array((w + 2) * ((y1 - y0) * 16 + 3));
    for (ty = y0 - 1; ty <= y1; ty++) for (tx = x0 - 1; tx <= x1; tx++) {           // how many tiles from the edge of what is known, at most 2.5
      a = hidden(tx, ty); d = 3;
      for (dy = -2; dy <= 2; dy++) for (dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy < d * d && hidden(tx + dx, ty + dy) !== a) d = Math.sqrt(dx * dx + dy * dy);
      far.push(a ? d - 0.5 : 0.5 - d);
    }
    if (Math.max.apply(null, far) * 16 < -15) { im.blank = true; ctx.putImageData(im, x0 * 16, y0 * 16); return; }          // clear sky over all of it: js/69-sheets.js
    for (y = y0 * 16 - 3, o = 0; y < y1 * 16; y++) for (x = x0 * 16 - 2; x < x1 * 16; x++, o++) {          // first which bank lies at every pixel, two more to the left and three more above
      u = (x - x0 * 16 + 8.5) / 16; v = (y - y0 * 16 + 8.5) / 16; tx = u | 0; ty = v | 0; fx = u - tx; fy = v - ty; q = ty * qw + tx; bankAt[o] = 0;
      t = 16 * ((far[q] * (1 - fx) + far[q + 1] * fx) * (1 - fy) + (far[q + qw] * (1 - fx) + far[q + qw + 1] * fx) * fy); if (t < -15) continue;
      for (k = BANKS.length - 1; k >= 0; k--) if (t + PUFF.up[((y + BANKS[k].y) & 255) << 8 | ((x + BANKS[k].x) & 255)] > BANKS[k].from + 3) { bankAt[o] = k + 1; break; }
    }
    for (y = 0, p = 0; y < (y1 - y0) * 16; y++) for (x = 0, o = (y + 3) * (w + 2) + 2; x < w; x++, o++, p++) if ((k = bankAt[o])) { a = BANKS[k - 1]; out[p] = a.tones[bankAt[o - 3 * (w + 2) - 2] < k ? 2 : PUFF.tone[((y0 * 16 + y + a.y) & 255) << 8 | ((x0 * 16 + x + a.x) & 255)]]; }
    ctx.putImageData(im, x0 * 16, y0 * 16);
  }
  function fog(ctx, x0, y0, x1, y1, m) {
    m = m || G.S.map; if (m.w !== W || m.h !== H) setUp(m.w, m.h); if (!PUFF) blow();
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1); if (x1 > x0 && y1 > y0) veil(ctx, x0, y0, x1, y1, m);
  }

  /* ---- working out and painting ---- */
  function isTall(x, y) { x = tileAt(x, y); return x === MEADOW || x === DRY; }
  function build(tx0, ty0, tx1, ty1, whole) {             // tiles; at most 16 x 16
    var x0 = tx0 * 16, y0 = ty0 * 16, x1 = tx1 * 16, y1 = ty1 * 16, y, coast, M = whole ? 30 : 2;
    bx = x0 - PAD; by = y0 - PAD; noise();
    sort(x0 - M, y0 - M, x1 + M, y1 + M);
    if (whole) { coast = shores(x0 - 30, y0 - 30, x1 + 30, y1 + 30); cover(x0, y0, x1, y1, coast); turf(x0, y0, x1, y1); if (anyTile(x0, y0, x1, y1, isTall)) hay(x0, y0, x1, y1); sow(x0, y0, x1, y1, coast); hedge(x0, y0, x1, y1); mountains(x0, y0, x1, y1); }
    trail(x0, y0, x1, y1); if (whole) tell(x0, y0, x1, y1, coast);
    for (y = ty0; y < ty1; y++) { if (whole) stale.fill(0, y * W + tx0, y * W + tx1); staleWay.fill(0, y * W + tx0, y * W + tx1); }
  }
  /* Puts down what moves on the water here, for js/71-land-view.js. */
  function tell(x0, y0, x1, y1, coast) {
    var a, b, x, y, i, o, q, part, some, u0, v0, u1, v1, n; if (!coast && !isWet(kind[(y0 - by) * SPAN + x0 - bx])) { for (b = y0 >> 8; b <= (y1 - 1) >> 8; b++) for (a = x0 >> 8; a <= (x1 - 1) >> 8; a++) if (codes.parts[b * codes.cols + a]) wipe(codes.parts[n = b * codes.cols + a], n); if (!anyTile(x0, y0, x1 - 1, y1 - 1, function (x, y) { return wet[idx(x, y)]; })) return; }
    for (b = y0 >> 8; b <= (y1 - 1) >> 8; b++) for (a = x0 >> 8; a <= (x1 - 1) >> 8; a++) {
      n = b * codes.cols + a; part = codes.parts[n]; some = !!part; u0 = Math.max(x0, a << 8); v0 = Math.max(y0, b << 8); u1 = Math.min(x1, (a + 1) << 8); v1 = Math.min(y1, (b + 1) << 8);
      for (y = v0; y < v1; y++) for (x = u0, i = (y - by) * SPAN + x - bx, o = y * PW + x; x < u1; x++, i++, o++) { q = bits[o] || ways[o] || !isWet(kind[i]) && kind[i] !== SAND ? 0 : flow[i]; if (q && !some) { part = codes.parts[n] = new Uint8Array(EDGE * EDGE); some = true; } if (some) part[(y & 255) << 8 | (x & 255)] = q; }
      if (some) codes.news[n] = (codes.news[n] || 0) + 1;
    }
    function wipe(part, n) { for (var y = Math.max(y0, (n / codes.cols | 0) << 8); y < Math.min(y1, ((n / codes.cols | 0) + 1) << 8); y++) for (var x = Math.max(x0, n % codes.cols << 8); x < Math.min(x1, (n % codes.cols + 1) << 8); x++) part[(y & 255) << 8 | (x & 255)] = 0; codes.news[n]++; }
  }
  function refresh(x0, y0, x1, y1) {                      // works out whatever is out of date in a block of tiles, in one go
    var x, y, a = x1, b = y1, c = 0, d = 0, whole = false;
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) if (stale[y * W + x] || staleWay[y * W + x]) {
      if (stale[y * W + x]) whole = true;
      if (x < a) a = x; if (x >= c) c = x + 1; if (y < b) b = y; if (y >= d) d = y + 1;
    }
    if (c) build(a, b, c, d, whole);
  }
  function lay(ctx, season, x0, y0, x1, y1) {
    var x, y, o = 0, i, w = (x1 - x0) * 16, im, out, lut = ink.colors[season], small = dot.colors[season];
    for (y = y0; y < y1; y += 16) for (x = x0; x < x1; x += 16) refresh(x, y, Math.min(x + 16, x1), Math.min(y + 16, y1));
    im = ctx.createImageData(w, (y1 - y0) * 16); out = new Uint32Array(im.data.buffer);
    for (y = y0 * 16; y < y1 * 16; y++) for (x = 0, i = y * PW + x0 * 16; x < w; x++, i++) out[o++] = lut[ways[i]] || small[bits[i]] || lut[land[i]];
    ctx.putImageData(im, x0 * 16, y0 * 16);
  }
  /* Paints a block of tiles of a land (the village's own if none is given) at its place on a sheet the size of that land. */
  function paint(ctx, season, x0, y0, x1, y1, m) {
    look(m || G.S.map); x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
    if (x1 > x0 && y1 > y0) lay(ctx, season, x0, y0, x1, y1);
  }

  return { paint: paint, fog: fog, ready: ready, shimmer: function () {}, inks: function () { return [ink.count(), dot.count()]; } };
};
G.ground = G._.makeGround();
  G.ground.codes = codesOf; G.ground.tend = tend; G.ground.blade = blade; G.ground.BW = BW; G.ground.BH = BH; G.ground.worn = function (m, x, y) { return walksOf(m).way[y * m.w + x]; };
})();
