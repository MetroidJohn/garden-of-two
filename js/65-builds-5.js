/* Garden of Two — buildings, part 5: the places people make for what they believe, a ring of stones and later a hall of brick.
   Everything on them (ribbons, rings, waves, teeth, flowers, fire) was thought up here and belongs to no faith outside this world. */
(function () {
  'use strict';
  var hash = G.hash;
  function kind(o) { return Math.min(3, Math.floor(o.v * 4)); }       // four looks of each building, as the cache keeps them
  function lay(px, draw) { return G._.lay(px, draw); }                 // a piece with its own colored line, laid over what is there (js/65-builds-1.js)
  function build(id, def) { G.defBuild(id, Object.assign({ line: false, snow: false }, def)); }
  /* A faith brings its own two colors, any two letters. Their shade and light are the neighbors in these rows, dark to light. */
  var ROW = ['kI54321w', 'abcdeEw', 'fghijX', 'lmnoOw', 'fDFHO', 'pqrsSw', 'btuvxXw', 'yzABw', 'qCB', 'aVWtJe'];
  function near(c, n) {
    for (var i = 0, at; i < ROW.length; i++) if ((at = ROW[i].indexOf(c)) >= 0) return ROW[i].charAt(G.clamp(at + n, 0, ROW[i].length - 1));
    return c;
  }
  function ramp(c) { return [near(c, 2), near(c, 1), c, near(c, -1), near(c, -2)].join(''); }        // five tones of a color, light to dark

  /* ================================================================ the shrine: a ring of standing stones around a flat one with what people have brought */
  var RIBBON = ['rx', 'nw', 'Fx', 'zv'];
  /* What is painted on the tall stone, nine wide: a ring around a dot, waves, peaks, a curl. */
  var MARK = [['..BBBBB..', '.B.....B.', 'B..BBB..B', 'B.B...B.B', 'B.B.B.B.B', 'B.B...B.B', 'B..BBB..B', '.B.....B.', '..BBBBB..'], ['.BB...BB.', 'B..B.B..B', '....B....', '.........', '.BB...BB.', 'B..B.B..B', '....B....', '.........', '.BB...BB.'], ['....B....', '...B.B...', '..B...B..', '.B..B..B.', 'B..B.B..B', '..B...B..', '.B..B..B.', 'B..B.B..B', '..B...B..'], ['..BBBB...', '.B....B..', 'B..BB..B.', 'B.B..B..B', 'B.B.BB..B', 'B..B....B', '.B.....B.', '..BBBBB..', '.........']];
  /* One standing stone, its foot at row foot: w wide, h high, leaning by lean; it is rounded or broken off slantwise at the top. */
  function menhir(px, o, x0, foot, w, h, lean, seed, slant) {
    var B = G._.brush, winter = o.season === 3; lay(px, function (p) {
      for (var j = 0; j < h; j++) {
        var t = j / h, y = foot - h + 1 + j, half = w / 2 * (t < 0.22 ? 0.52 + 0.48 * Math.sqrt(t / 0.22) : 1 + (t - 0.22) * 0.12), mid = x0 + lean * (1 - t) + Math.sin(t * 4 + seed) * 0.5; for (var x = Math.round(mid - half); x <= Math.round(mid + half); x++) {
          var u = (x - mid) / half; if (slant && j < (u * slant + 1) * w * 0.22) continue; var g = B.noise(x / 3.4 + seed * 3, y / 5, 21) - 0.5, l = -u * 0.85 - t * 0.35 + 0.2 + g * 0.55;
          p.set(x, y, u > 0.74 ? (t > 0.5 ? '5' : '4') : l > 0.78 ? 'w' : l > 0.3 ? '1' : l > -0.3 ? '2' : l > -0.74 ? '3' : '4');
        }
      }
      for (var c = 0; c < 2; c++) { var cx = x0 + (hash(c, seed, 4) - 0.4) * w * 0.7, cy = foot - h * (0.25 + 0.4 * hash(c, seed, 5)); for (var k = 0; k < 4; k++) if (p.get(Math.round(cx), Math.round(cy + k)) !== '.') p.set(cx, cy + k, '4').set(cx + 1, cy + k, '1'); }
      if (winter) p.snow(3); else for (k = 0; k < 7; k++) { var a = Math.round(x0 + (hash(k, seed, 7) - 0.62) * w), b = foot - 1 - Math.floor(hash(k, seed, 8) * 4); if (p.get(a, b) !== '.') p.set(a, b, k % 3 ? 'h' : 'i').set(a, b + 1, 'g'); }
    });
  }
  /* What has been laid on the flat stone, by the season: blossom, summer flowers, leaves and berries, evergreen. */
  var POSIES = [['.C...B...w.', 'CxC.BxB.wxw', 'hCihiBhihwi', '.ghghihghg.'], ['.r...x...A.', 'rxr.xux.AxA', 'hrihixhihAi', '.ghghihghg.'], ['.u...v...t.', 'urrvvurttut', 'cuvctvucrtc', '.bcbtcbtcb.'], ['.h.r...h.r.', 'hihhr.hihhg', 'ghihgrghihg', '.gfg.gfghg.']];
  function flame(px, x, y, f) { px.set(x, y, 'u').set(x, y - 1, 'x').set(x, y - 2, 'X').set(x + (f % 4 === 1 ? 1 : f % 4 === 3 ? -1 : 0), y - 3, f % 2 ? 'x' : 'v'); return px; }
  build('shrine', { sw: 44, sh: 62, lights: [[22, 42, 2.2]], draw: function (px, o) {
    var n = kind(o), s = o.season, winter = s === 3, paint = o.paint || RIBBON[n], B = G._.brush, x, y, i, one = ramp(paint[0]), two = ramp(paint[1]), side = n % 2 ? -1 : 1;
    /* trodden earth inside the ring, and the path that leads up to it */
    for (y = 26; y < 62; y++) for (x = 1; x < 43; x++) {
      var d = Math.hypot((x - 21.5) / 20, (y - 43) / 15) + (B.noise(x / 4, y / 3, 5 + n) - 0.5) * 0.2, w = Math.abs(x - 21.5 + Math.sin(y * 0.5) * 1.2) / (5 + (y - 50) * 0.24), g = B.noise(x / 5, y / 3, 8); if (y > 50 && w < 1) d = Math.min(d, w); if (d > 1) continue;
      px.set(x, y, d > 0.88 ? (winter ? '1' : 'T') : winter && g > 0.66 ? '1' : g > 0.7 ? 'P' : g < 0.24 ? 'T' : hash(x, y, 9) < 0.03 ? '3' : 'R');
    }
    menhir(px, o, 21.5 - 14 * side, 36, 9, 27, 2 * side, 3 + n, 0.7); menhir(px, o, 21.5 + 14 * side, 35, 8, 20, -2.4 * side, 5 + n);
    [[21.5 - 13.4 * side, 21, 0], [21.5 + 13.4 * side, 23, 1]].forEach(function (q) { for (i = 0; i < 4; i++) { y = q[1] + i * 3; x = Math.round(q[0] + (q[2] ? Math.sin(i * 1.6) * 1.6 : 0)); if (q[2]) px.rect(x, y, 2, 2, two[i > 2 ? 4 : 3]); else px.rect(x - 1, y, 1 + i % 2, 1, one[3]).rect(x + 1 + i % 2, y, 1, 1, one[3]); } });
    /* the tall one: painted, a ribbon around it */
    menhir(px, o, 21, 39, 12, 40, 1.2, 9 + n, 0.6); MARK[n].forEach(function (r, j) { for (i = 0; i < 9; i++) if (r[i] === 'B' && px.get(17 + i, 8 + j) !== '.') px.set(17 + i, 8 + j, one[i > 6 ? 3 : 2]); });
    lay(px, function (p) { for (x = 15; x < 28; x++) { y = 21 + Math.round(1.3 * Math.sin((x - 15) / 12 * 3.14)); p.set(x, y, one[x < 18 ? 1 : 2]).set(x, y + 1, one[x > 24 ? 4 : 3]); } });
    /* the low ones in front, and the table */
    lay(px, function (p) { [[3, 46, 3], [35, 46, 1], [8, 55, 4], [32, 55, 0]].forEach(function (q, k) { p.stamp(q[0], q[1], ['..1122..', '.1w12233', '11222234', '12223344', '22333445', '.344455.'].slice(0, q[2] > 2 ? 6 : 5).map(function (r) { return k % 2 ? r.slice(0, 7) : r; })); }); if (winter) p.snow(1); });
    px.shadeOval(23, 50, 11, 2.6);
    lay(px, function (p) { p.rect(14, 44, 4, 6, '3').rect(14, 44, 1, 6, '2').rect(26, 44, 4, 6, '4').rect(26, 44, 1, 6, '3'); for (y = 39; y < 46; y++) for (x = 10; x < 35; x++) { d = Math.pow(Math.abs((x - 22) / 12), 3) + Math.pow(Math.abs((y - 41.5) / 3.4), 3); if (y < 45 && d <= 1) p.set(x, y, y < 40 ? 'w' : B.noise(x / 3, y / 2, 7) > 0.66 ? '2' : x > 30 ? '2' : '1'); else if (y > 42 && Math.abs(x - 22) < 11.6 && p.get(x, y) === '.') p.set(x, y, '4'); } p.rect(11, 44, 22, 1, '3').rect(11, 45, 22, 1, '5'); if (winter) p.rect(12, 39, 20, 1, 'w'); });
    lay(px, function (p) { p.stamp(12, 37, POSIES[s] || POSIES[1]); }); lay(px, function (p) { p.stamp(24, 38, ['.wSw.', 'wSsSw', '.sst.']); }); lay(px, function (p) { p.stamp(28, 38, ['JttttW', '.tttW.', '..tW..']); }); px.rect(29, 38, 4, 1, o.night ? 'x' : 'V');
    if (o.night) { px.glow(22, 40, 8); flame(px, 30, 37, 0); }
    if (!winter) { px.tuft(4, 40, 0, 0.7).tuft(39, 41, 0, 0.8).tuft(12, 60, 0, 0.6); px.posy(35, 60, B.rows([['.B.', 'BxB'], ['.w.', 'wvw'], ['.C.', 'CxC'], ['.x.', 'xux']][n]), [[-2, 4], [2, 5]], 0); }
  }, parts: [
    /* the ends of the ribbon fly; from the bowl rises a thread of smoke, and at night the flame in it */
    { x: 21, y: 18, w: 18, h: 20, n: 12, ms: 150, draw: function (px, f, o) { var paint = o.paint || RIBBON[kind(o)], one = ramp(paint[0]), t = f / 12 * 6.2832; lay(px, function (p) { [[9, 0.95, 0.75], [11, 0.42, 1.05]].forEach(function (q, k) { for (var i = 0; i < q[0]; i++) { var u = i / q[0], x = 3 + i * q[1] + Math.sin(t - i * 0.5 + k) * 1.3 * u, y = 6 + i * q[2] + Math.cos(t - i * 0.5 + k) * 0.8 * u, c = Math.cos(t - i * 0.7 + k); p.set(x, y, one[c > 0.4 ? 1 : c < -0.4 ? 3 : 2]).set(x + 1, y, one[c > 0.3 ? 2 : 3]); } }); p.rect(1, 4, 4, 3, one[2]).rect(1, 4, 4, 1, one[1]).rect(4, 5, 1, 2, one[4]); }); } },
    { x: 24, y: 18, w: 14, h: 20, n: 12, ms: 170, draw: function (px, f, o) { px.steam(6, 16, 15, f, 12, 1); if (o.night) flame(px, 6, 19, f); } },
    { x: 8, y: 32, w: 28, h: 10, n: 12, ms: 190, when: 'use', draw: function (px, f) { for (var i = 0; i < 5; i++) { var a = (f / 12 + i * 0.21) % 1; if (a < 0.8) px.set(3 + i * 5 + Math.sin(a * 6 + i) * 1.6, 9 - a * 10, a < 0.3 ? 'X' : a < 0.6 ? 'x' : 'v'); } } }
  ] });

  /* ================================================================ the temple: broad steps, two thick columns, a hall of clay brick with a painted band, and on its roof two bowls of fire */
  var CLOTH = ['rv', 'mx', 'Dv', 'zx'];
  /* The painted band, seven rows high: teeth, lozenges, waves or slanting stripes. True where the first color goes. */
  var PATTERN = [
    function (x, d) { return Math.abs((x + 2) % 8 - 4) <= d * 0.62; },
    function (x, d) { return Math.abs((x + 0.5) % 10 - 5) <= 4.4 - Math.abs(d - 3) * 1.4; },
    function (x, d) { return d > 2.9 + Math.sin((x + 0.5) / 10 * Math.PI * 2) * 2.2; },
    function (x, d) { return (x + d) % 8 < 4; }
  ];
  function banner(px, x, y, h, one, two, f, n, seed) {                 // a long cloth with a round sign, its lower end in two points
    for (var j = 0; j < h; j++) { var by = Math.round(Math.pow(j / h, 1.4) * 1.5 * Math.sin((f / n - j / 24 + seed) * 6.2832)); for (var i = 0; i < 7; i++) { if (j > h - 4 && Math.abs(i - 3) < j - h + 4) continue; var c = Math.sin((f / n - j / 15 + i / 8 + seed) * 6.2832), k = 2 + (c > 0.5 ? -1 : c < -0.6 ? 1 : 0), d = Math.hypot(i - 3, j - 9); px.set(x + i + by, y + j, (d < 3.2 && d > 1.6) || (d < 0.8) || j === 1 || j === h - 6 ? two[k] : one[k]); } }
    return px;
  }
  /* The curtain in the doorway, drawn a little to each side, or by whoever goes in: open 0 to 3. */
  function curtain(px, x, y, w, h, one, two, open, night) {
    var half = w / 2, wide = [half - 1.5, half * 0.6, half * 0.36, 1.6][open], i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var e = Math.min(i, w - 1 - i), belly = open ? 0 : Math.round(1.6 * Math.sin(j / h * 3.1)); px.set(x + i, y + j, e < wide - belly ? (e < wide - belly - 1 ? (i % 3 === 1 ? one[2] : i % 3 ? one[3] : one[1]) : two[j % 4 ? 2 : 1]) : night ? (j < 3 ? 'u' : j < h * 0.4 ? 'v' : 'x') : j < 3 ? 'k' : j > h - 6 ? 'b' : 'a'); }
    return px;
  }
  function bowlof(px, x, y) { lay(px, function (p) { p.stamp(x, y, ['JJtttttttWWV', 'aJttttttWWVa', '.JtttttWWVV.', '..JtttWWVV..', '...VWWWVV...', '....tWV.....', '...JttWVV...', '..JJtttWWVV.']); }); px.rect(x + 1, y, 10, 1, 'q').rect(x + 2, y, 8, 1, 'u').rect(x + 4, y, 4, 1, 'x'); return px; }
  build('temple', { sw: 60, sh: 86, lights: [[9, 10, 1.9], [50, 10, 1.9], [30, 58, 2.8]], draw: function (px, o) {
    var n = kind(o), s = o.season, winter = s === 3, night = o.night, paint = o.paint || CLOTH[n], one = ramp(paint[0]), two = ramp(paint[1]), B = G._.brush, x, y, i;
    var CLAYBRICK = ['bWtJee', 'aVWtJe', 'bWtJee', 'aVWtJJ'][n];
    /* the upper hall, set back, with its small windows */
    lay(px, function (p) { p.bricks(14, 12, 45, 28, 4 + n, CLAYBRICK).rect(12, 9, 36, 3, 'Q').rect(12, 9, 36, 1, winter ? 'w' : 'E').rect(12, 11, 36, 1, 'd'); for (x = 12; x < 48; x++) if (x % 6 < 3) p.rect(x, 7, 1, 2, winter ? 'w' : x % 6 ? 'Q' : 'E'); for (y = 12; y < 29; y++) p.shadeAt(44, y).shadeAt(45, y); p.shade(14, 12, 32, 2); [18, 27, 36].forEach(function (x) { p.rect(x, 16, 6, 7, 'd').rect(x + 1, 17, 4, 6, night ? 'x' : 'k').rect(x + 1, 17, 4, 1, night ? 'u' : 'k').rect(x, 23, 6, 1, 'E'); }); });
    /* the roof in front of it: a plane of beaten clay with a rim */
    lay(px, function (p) { p.rect(2, 24, 56, 11, 'P'); for (y = 25; y < 33; y++) for (x = 3; x < 57; x++) { i = B.noise(x / 6, y / 2, 5); p.set(x, y, winter ? (i > 0.64 ? '1' : 'w') : i > 0.7 ? 'Q' : i < 0.24 ? 'R' : 'P'); } p.rect(2, 24, 56, 1, 'R').rect(1, 33, 58, 2, 'E').rect(1, 34, 58, 1, 'e').rect(50, 33, 9, 2, 'e').shade(14, 25, 33, 2).shadePoly([[46, 25], [52, 25], [47, 32], [46, 32]]); });
    /* the hall */
    lay(px, function (p) {
      p.bricks(3, 42, 56, 70, 3 + n, CLAYBRICK); for (y = 35; y < 42; y++) for (x = 2; x < 58; x++) { i = (PATTERN[n](x, y - 35) ? one : two)[x > 48 ? 3 : 2]; p.set(x, y, y === 35 ? near(i, 1) : i); } p.rect(1, 42, 58, 1, 'E').rect(1, 43, 58, 1, 'c').shade(3, 44, 54, 4);
      p.rect(14, 44, 32, 26, 'a').bricks(15, 44, 44, 69, 7, 'kabbVW').shade(15, 44, 30, 6); p.rect(3, 66, 54, 4, '3').rect(3, 66, 54, 1, '1').rect(3, 69, 54, 1, '5'); [10, 22, 37, 49].forEach(function (x) { p.rect(x, 67, 1, 2, '4'); });
      p.rect(20, 46, 20, 25, 'Q').rect(20, 46, 20, 1, 'E').rect(38, 47, 2, 24, 'R').rect(21, 47, 18, 1, two[2]).rect(21, 48, 18, 1, 'R'); curtain(p, 23, 49, 14, 22, one, two, 0, night);
    });
    [[5, 46], [48, 46]].forEach(function (q, k) { lay(px, function (p) { p.rect(q[0] - 1, q[1] - 1, 9, 1, 'e').set(q[0] - 1, q[1], 'c').set(q[0] + 7, q[1], 'c'); banner(p, q[0], q[1], 18, one, two, 0, 12, k * 0.4); }); });
    /* two columns that stand forward, painted at the foot */
    [14, 40].forEach(function (x) { px.shade(x + 6, 46, 3, 24); lay(px, function (p) { var c = 'EQQPRT'; for (i = 0; i < 6; i++) p.rect(x + i, 46, 1, 26, c[i]).rect(x + i, 61, 1, 8, one[Math.min(4, 1 + (i >> 1))]).rect(x + i, 60, 1, 1, two[Math.min(4, 1 + (i >> 1))]).rect(x + i, 49, 1, 1, two[Math.min(4, 1 + (i >> 1))]); p.rect(x - 2, 43, 10, 3, 'Q').rect(x - 2, 43, 10, 1, 'E').rect(x - 2, 45, 10, 1, 'R').rect(x + 6, 44, 2, 2, 'R').rect(x - 1, 71, 8, 3, '2').rect(x - 1, 71, 8, 1, '1').rect(x + 5, 72, 2, 2, '4'); }); });
    /* the steps */
    [[9, 72], [6, 75], [4, 78], [2, 81]].forEach(function (a, k) { lay(px, function (p) { var w = 60 - a[0] * 2; p.rect(a[0], a[1], w, 2, '1').rect(a[0], a[1] + 1, w, 1, '2').rect(a[0], a[1] + 2, w, 2, '4').rect(a[0] + w - 6, a[1], 6, 2, '2'); for (x = a[0] + 5 + k * 3; x < a[0] + w - 3; x += 11) p.rect(x, a[1] + 1, 1, 2, '3'); if (winter) for (x = a[0]; x < a[0] + w; x++) if (Math.abs(x - 29.5) > 9 + hash(x >> 1, k, 4) * 6) p.rect(x, a[1], 1, 2, 'w'); if (night) p.rect(23 - k, a[1], 14 + k * 2, 1, 'X').rect(24 - k, a[1] + 1, 12 + k * 2, 1, 'x'); }); });
    for (y = 72; y < 85; y++) px.set(29 + (y % 3 === 0 ? 0 : 1), y, px.get(29, y) === '4' ? '4' : px.get(30, y));
    /* bowls of fire on the corners, clay pots or shrubs beside the steps */
    bowlof(px, 3, 17); bowlof(px, 45, 17); [9, 51].forEach(function (x) { G._.blaze(px, x, 16, 5, 6, 0, 8, 3, 0); }); if (night) { px.glow(9, 18, 7); px.glow(51, 18, 7); }
    [[1, 70], [50, 70]].forEach(function (q, k) { lay(px, function (p) { if (n % 2) p.leaves([[q[0] + 4, q[1] - 1, 4, 3.6, 0], [q[0] + 5, q[1] - 5, 2.6, 2.6, 0.04]], 5 + k, winter ? 'gh12w' : s === 2 ? 'gVWtu' : 'fghij'); p.stamp(q[0], q[1] + 2, ['.JtttWV.', '..VVVV..', '.JtttWV.', 'JtttttWV', 'JtxtxtxV', '.ttttWV.', '..tWWV..']); if (winter && n % 2 === 0) p.rect(q[0] + 1, q[1] + 2, 6, 1, 'w'); }); });
  }, parts: [
    { x: 23, y: 49, w: 14, h: 22, n: 4, when: 'door', draw: function (px, f, o) { var paint = o.paint || CLOTH[kind(o)]; curtain(px, 0, 0, 14, 22, ramp(paint[0]), ramp(paint[1]), f, o.night); } },
    { x: 0, y: 0, w: 60, h: 19, n: 8, ms: 105, draw: function (px, f) { G._.blaze(px, 9, 17, 10, 13, f, 8, 3, 2); G._.blaze(px, 51, 17, 10, 13, f + 3, 8, 5, 2); } },
    { x: 3, y: 45, w: 54, h: 22, n: 12, ms: 170, draw: function (px, f, o) { var paint = o.paint || CLOTH[kind(o)], one = ramp(paint[0]), two = ramp(paint[1]); lay(px, function (p) { banner(p, 2, 1, 18, one, two, f, 12, 0); }); lay(px, function (p) { banner(p, 45, 1, 18, one, two, f, 12, 0.4); }); } },
    /* while they are together in there, smoke of herbs comes out under the lintel */
    { x: 22, y: 30, w: 22, h: 24, n: 12, ms: 180, when: 'use', draw: function (px, f, o) { px.smoke(8, 21, f, 12, { puffs: 4, high: 19, far: 4, size: 2.4, tones: 'w1' + (o.night ? 'x' : '2') }); } }
  ] });
})();
