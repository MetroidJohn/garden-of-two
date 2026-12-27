/* Garden of Two — buildings, part 5: the places people make for what they believe, a ring of stones and later a hall of brick.
   Everything on them (ribbons, rings, waves, teeth, flowers, fire) was thought up here and belongs to no faith outside this world. */
(function () {
  'use strict';
  var hash = G.hash;
  function kind(o) { return Math.min(3, Math.floor(o.v * 4)); }       // four looks of each building, as the cache keeps them
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  /* One piece on its own sheet, with its own snow and its own dark line, laid over what is already there. */
  function part(px, o, snow, draw, line) {
    var p = new G.Px(px.w, px.h);
    draw(p);
    if (snow && o.season === 3) p.snow(snow);
    px.blit(p.outline(line), 0, 0);
  }
  function build(id, def) { G.defBuild(id, Object.assign({ line: false, snow: false }, def)); }

  /* A faith brings its own two colours, any two letters. Their shade and light are the neighbours in these rows, dark to light. */
  var ROW = ['K54321w', 'abcdeEw', 'fghijX', 'lmnoOw', 'DFHO', 'pqrsSw', 'btuvxXw', 'KyzABw', 'qCB'];
  function near(c, n) {
    for (var i = 0, at; i < ROW.length; i++) if ((at = ROW[i].indexOf(c)) >= 0) return ROW[i].charAt(G.clamp(at + n, 0, ROW[i].length - 1));
    return c;
  }
  /* Rows drawn with A (first colour), a (its shade), Z (its light) and B, b, Y (the second), put into the colours of a faith. */
  function dyed(rows, paint) {
    var m = { A: paint[0], a: near(paint[0], -1), Z: near(paint[0], 1), B: paint[1], b: near(paint[1], -1), Y: near(paint[1], 1) };
    return recolour(rows, m);
  }
  function recolour(rows, map) { return map ? rows.map(function (r) { return r.replace(/./g, function (c) { return map[c] || c; }); }) : rows; }

  /* ---- shrine: a ring of standing stones, painted and tied with ribbon, round a flat one with flowers and shells ---- */
  var STONE = {
    tall: ['.....w1.', '...w1123', '.w111223', 'w1112223', '11122233', '11122234', '11222334', '12222334', '12222334', '12222234', '11222334', '12222434', '12223434', '12222344', '12223344', '12223344', '22233344', '22333444'],
    broad: ['.w11..', 'w11122', '111223', '112223', '112233', '112234', '122334', '122434', '122334', '222344', '223444'],
    lean: ['...w1.', '..w112', '.w1122', 'w11223', '112233', '112233', '122234', '122334', '124334', '122344', '122344', '222344', '233444'],
    low: ['.w1..', 'w112.', '11223', '12223', '12233', '12234', '22334', '23344'],
    lump: ['..w11.', '.w1122', 'w11223', '112233', '122234', '122334', '223444'],
    flat: ['..w11..', '.w11222', 'w112233', '1222334', '.233444'],
    round: ['..w1..', '.w1122', 'w11223', '122334', '.23344']
  };
  var TABLE = ['...111111111111111..', '.1122222222222222233', '11222222322222222233', '12222222222222223333', '11122222222222222333', '.1111111111111122233', '.3344444444444444455', '..444544445544444555'];
  /* What is painted on the tall stone: a ring round a dot, waves, peaks, a curl. */
  var MARK = [['.BBB.', 'B...B', 'B.B.B', 'B...B', '.BBB.'], ['.BB..', 'B..BB', '.....', '.BB..', 'B..BB'], ['..B..', '.B.B.', 'B...B', '..B..', '.B.B.', 'B...B'], ['.BBB.', '....B', '.BB.B', 'B...B', '.BBB.']];
  var DOTS = ['B.B', '...', 'B.B', '...', 'B.B'], SNAKE = ['.A..', '..A.', '..A.', '.A..', 'A...', 'A...', '.A..'];
  var KNOT = ['.AA..', 'AaAAA', 'AA.aA', '.A...', '.a...'];
  /* A garland for the flat stone. Flowers of the season: spring blossom, summer colours, autumn leaves and berries, and in winter
     evergreen twigs with red berries. */
  var GARLAND = ['..C...w...B...', '.CxC.wxw.BxB..', 'hiChAiwihCiBhi', '.ghihgAhghighg'];
  var BLOOM = [null, null, { C: 'u', B: 'r', A: 'v', w: 'x', x: 't', i: 'd', h: 'c', g: 'b' }, { C: 'h', B: 'h', A: 'r', w: 'i', x: 'r', i: 'h', h: 'g', g: 'f' }];
  var SUMMER = [null, { C: 'v', B: 'w', A: 'x', w: 'o' }, { C: 'r', B: 'x', A: 'w', w: 'w' }, { C: 'o', B: 'A', A: 'n', w: 'w' }];
  var SHELL = ['.wS.', 'wSsS', '.ss.'];
  build('shrine', { sw: 36, sh: 40, lights: [[14, 25, 1.6]], draw: function (px, o) {
    var n = kind(o), s = o.season, winter = s === 3, paint = o.paint || 'rx', flip = n % 2;
    var grass = winter ? 'wwO' : s === 2 ? 'Edc' : 'jih';
    area(px, 1, 14, 34, 26, function (x, y) {                          // trodden earth inside the ring, and the path that leads up to it
      var a = (x - 17.5) / 12.4, b = (y - 27) / 9.4, d = a * a + b * b + (hash(x >> 1, y, 5 + n) - 0.5) * 0.3;
      var w = Math.abs(x - 17.5 + Math.sin(y * 0.8 + n)) - (3.6 + (y - 33) * 0.3) + (hash(y, x >> 1, 6) - 0.5) * 1.4;
      var edge = y > 32 ? Math.min(d > 1 ? 9 : d > 0.84 ? 1 : 0, w > 0 ? 9 : w > -1.2 ? 1 : 0) : d > 1 ? 9 : d > 0.8 ? 1 : 0;
      return edge === 9 ? null : edge ? (winter ? 'w' : 'c') : hash(x >> 1, y, 8) < 0.12 ? 'c' : hash(x, y, 9) < 0.06 ? 'e' : 'd';
    });
    function stone(name, x, foot, marks) {
      var r = STONE[name], w = r[0].length, y = foot - r.length + 1, i, h;
      part(px, o, 2, function (p) { p.stamp(x, y, r); if (marks) marks(p, x, y); });
      for (i = x - 1; i <= x + w; i++) {                                // it stands in the grass, or in a little drift
        h = hash(i, foot, 3);
        px.set(i, foot + 1, h < 0.4 ? grass[1] : grass[2]);
        if (h > 0.45) px.set(i, foot, grass[h > 0.8 ? 0 : 1]);
        if (h > 0.9 && !winter) px.set(i, foot - 1, grass[1]);
      }
    }
    function dots(p, x, y) { p.stamp(x + 1, y + 3, dyed(DOTS, paint)); }
    function snake(p, x, y) { p.stamp(x + 1, y + 4, dyed(SNAKE, paint)); }
    if (flip) stone('lean', 5, 19, snake); else stone('broad', 5, 19, dots);
    stone('tall', 14, 18, function (p, x, y) { p.stamp(x + 1, y + 9, dyed(MARK[n], paint)).stamp(x, y + 5, dyed(['ZAAAAAaa', 'Aaaaaaaa'], paint)); });
    part(px, o, 0, function (p) { p.stamp(flip ? 11 : 21, 6, flip ? dyed(['..AA.', 'ZAAaA', 'Aa.AA', '...A.', '...a.'], paint) : dyed(KNOT, paint)); });
    if (flip) stone('broad', 25, 19, dots); else stone('lean', 25, 19, snake);
    stone(flip ? 'lump' : 'low', 1, 28); stone(flip ? 'low' : 'lump', flip ? 30 : 29, 28);
    part(px, o, 0, function (p) { p.stamp(8, 23, TABLE); });
    part(px, o, 0, function (p) { p.stamp(11, 21, recolour(GARLAND, BLOOM[s] || (s === 1 ? SUMMER[n] : null))); }, 'f');
    part(px, o, 0, function (p) { p.stamp(21, 25, SHELL); }, 'b');
    part(px, o, 0, function (p) { p.stamp(11, 26, ['sttttb', '.ttbb.']); if (o.night) p.stamp(12, 22, ['..x.', '.vx.', 'vxXv', '.xv.']); }, 'a');
    stone('flat', 3, 36); stone('round', 26, 36);
  } });

  /* ---- temple: a wide hall of clay brick with a flat roof, two thick columns and two bowls of fire ---- */
  var FIRE = [['.....r...', '....rr...', '....rr...', '...rrr...', '.r.rurr..', '.r.ruur..', '.rrruvur.', '.ruuvvurr', 'ruuvxvvur', 'ruvxxxvvu', 'uvxXXXxvu', '.vxXXXxv.'],
    ['...r.....', '...rr....', '...rrr...', '..rrur...', '..ruur.r.', '..ruvurr.', '.rruvvur.', '.ruvvxuur', 'ruvvxxvur', 'uvvxXxxvu', 'uvxXXXxvu', '.vxXXXxv.']];
  var BOWL = ['sSssssstttb', 'asSsssstttb', '.assssttbb.', '..asstttb..', '....tbb....', '...sttbb...'];
  /* Clay brick in running bond; lev 0 stands in the light, 1 in half shade, 2 in the shade of the porch. */
  function brick(x, y, lev, seed) {
    var row = Math.floor(y / 3), i = x + (row & 1) * 2 + 50, n = hash(Math.floor(i / 5), row, seed);
    return y % 3 === 2 || i % 5 === 4 ? 'dcb'.charAt(lev) : n < 0.14 ? 'stb'.charAt(lev) : n > 0.86 ? 'bba'.charAt(lev) : 'ttb'.charAt(lev);
  }
  /* The painted edge of the roof, five rows high: teeth, lozenges, waves or slanting stripes. True where the first colour goes. */
  var PATTERN = [
    function (x, d) { return Math.abs((x + 1) % 6 - 3) <= d * 0.6; },
    function (x, d) { return Math.abs((x + 0.5) % 8 - 4) <= 3.6 - Math.abs(d - 2) * 1.5; },
    function (x, d) { return d > 1.9 + Math.sin((x + 0.5) / 8 * Math.PI * 2) * 1.6; },
    function (x, d) { return (x + d) % 6 < 3; }
  ];
  build('temple', { sw: 50, sh: 64, frames: 2, lights: [[7, 11, 1.7], [42, 11, 1.7], [25, 45, 2.6]], draw: function (px, o) {
    var n = kind(o), s = o.season, winter = s === 3, night = o.night, paint = o.paint || 'rv', one = paint[0], two = paint[1], i;
    var ONE = [near(one, 1), near(one, 1), one, one, near(one, -1), near(one, -2)], TWO = [near(two, 1), two, two, two, near(two, -1), near(two, -2)];
    part(px, o, 0, function (p) { area(p, 11, 28, 28, 24, function (x, y) { return y < 30 ? 'a' : brick(x, y, 2, 3); }); });          // the porch wall
    part(px, o, 0, function (p) {                                       // the doorway, a curtain drawn to each side, a lamp inside
      p.rect(19, 33, 12, 18, 'c').rect(19, 33, 12, 2, 'd').rect(19, 33, 12, 1, 'e');
      area(p, 20, 35, 10, 16, function (x, y) {
        var d = Math.sqrt((x - 24.5) * (x - 24.5) + (y - 46) * (y - 46) * 0.4);
        return night ? (d < 3 ? 'X' : d < 5 ? 'x' : 'v') : y < 37 ? 'k' : y > 48 ? 'b' : 'a';
      });
      p.rect(24, 35, 2, 3, 'b').stamp(23, 38, night ? ['.xx.', 'xXXx', '.xx.'] : ['.tt.', 'txvb', '.tb.']);
      [[20, 0], [28, 1]].forEach(function (c) { p.rect(c[0], 35, 2, 13, two).rect(c[0] + 1 - c[1], 35, 1, 13, near(two, -1)); });
    });
    [2, 38].forEach(function (x0) {                                     // brick wings with a painted band
      part(px, o, 0, function (p) {
        area(p, x0, 28, 10, 23, function (x, y) {
          var lev = y < 31 ? 2 : x > 44 ? 1 : 0, d = y - 38, z = (x0 < 9 ? x - 2 : 47 - x) % 4;
          if (d < 0 || d > 5) return brick(x, y, lev, 5 + n);
          return d === 0 || d === 5 ? (lev ? 'e' : 'E') : near(d === 1 + (z === 1 || z === 3 ? 1 : z === 2 ? 2 : 0) ? two : one, -lev);
        });
        p.rect(x0, 48, 10, 3, '3').rect(x0, 48, 10, 1, '1').rect(x0, 50, 10, 1, '4');
      });
    });
    part(px, o, 0, function (p) {                                       // broad steps: treads of pale stone on brick
      [[5, 51], [4, 54], [2, 57], [1, 60]].forEach(function (a, k) {
        var x0 = a[0], w = 50 - x0 * 2;
        area(p, x0, a[1], w, 3, function (x, y) {
          var j = y - a[1], lit = night && Math.abs(x - 24.5) < 6 + k * 2.2 - j;
          if (j === 2) return (x + k * 3) % 6 === 0 ? 'a' : x > x0 + w - 7 ? 'b' : 't';
          if (winter && Math.abs(x - 24.5) > 9 + k + hash(x >> 1, k, 4) * 5) return j ? 'O' : 'w';
          return lit ? (j ? 'x' : 'X') : j ? '2' : '1';
        });
      });
    });
    [12, 32].forEach(function (x) {                                     // two thick columns, their feet in the first colour
      part(px, o, 0, function (p) {
        for (i = 0; i < 6; i++) p.rect(x + i, 32, 1, 18, 'EEeedc'[i]).rect(x + i, 42, 1, 8, ONE[i]).rect(x + i, 41, 1, 1, TWO[i]).rect(x + i, 34, 1, 1, TWO[i]);
        p.rect(x - 1, 30, 8, 2, 'd').rect(x - 1, 30, 8, 1, 'e').rect(x + 5, 30, 2, 2, 'c').rect(x - 1, 49, 8, 2, '2').rect(x - 1, 49, 8, 1, '1').rect(x + 5, 49, 2, 2, '3');
        if (night) p.rect(x < 20 ? x + 5 : x, 34, 1, 15, 'x');           // the light from the door
      });
    });
    if (n % 2) [3, 41].forEach(function (x, k) {                        // shrubs in clay pots
      var leaf = [{ h: 'h', i: 'i', j: 'B', g: 'g' }, null, { j: 'x', i: 'v', h: 'u', g: 't' }, { j: 'w', i: 'w', h: 'h', g: 'g' }][s];
      part(px, o, 0, function (p) { p.stamp(x, 43, recolour(['..jih.', '.jiihg', 'jihihg', 'iihhhg', '.hhgg.'], leaf)); }, 'f');
      part(px, o, 0, function (p) { p.stamp(x, 48, ['sssttb', '.sttb.', '.sttb.', '.ttbb.']); });
    });
    part(px, o, 0, function (p) {                                       // the roof, flat and wide, seen from above, and its painted edge
      area(p, 3, 13, 44, 9, function (x, y) {
        return y === 13 ? 'c' : y === 14 ? 'd' : hash(x >> 1, y, 4 + n) < 0.1 ? 'd' : 'e';
      });
      p.rect(2, 13, 1, 9, 'E').rect(47, 13, 1, 9, 'd').rect(2, 12, 46, 1, 'E');
      p.rect(1, 21, 48, 2, 'E').rect(1, 22, 48, 1, 'e').rect(40, 21, 9, 1, 'e').rect(40, 22, 9, 1, 'd');
      area(p, 1, 23, 48, 5, function (x, y) { return near(PATTERN[n](x, y - 23) ? one : two, x > 40 ? -1 : 0); });
      p.rect(1, 28, 48, 1, 'c');
      if (winter) area(p, 1, 12, 48, 12, function (x, y) {              // snow, melted round the fires
        var e = (hash(x >> 1, y >> 1, 7) - 0.5) * 1.6, d = Math.min(Math.abs(x - 7), Math.abs(x - 42)) * 0.95 - Math.max(0, y - 16) * 0.35 + e;
        if (d < 7.5 || y > 22 + (hash(x >> 1, 2, 9) < 0.4 ? 1 : 0)) return null;
        return d < 8.6 || y > 21 ? 'O' : 'w';
      });
    });
    [3, 38].forEach(function (x, k) {
      part(px, o, 0, function (p) { p.stamp(x, 2, FIRE[(o.frame + k) % 2]); });
      part(px, o, 0, function (p) { p.stamp(x - 1, 14, BOWL); });
    });
  } });
})();
