/* World sprites: the later ages. School, library, bridge, canoe, sailboat, windmill, clock tower, star tower,
   printing press, steam engine and hot-air balloon. */
(function () {
  'use strict';
  var H = G.hash;

  /* ---- materials ----
     A ramp is a string of palette letters from light to dark. A material is a function (x, y, level) that names the color of one
     pixel: level 0 stands in the light, 1 is plain, 2 in shade, 3 in deep shade. Shapes choose the level, materials the pattern. */
  function tone(ramp, i) { i = Math.round(i); return ramp.charAt(i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i); }

  var BRICK = ['utt', 'tbu', 'bat', 'aKb'];                // for each level: brick, mortar, the odd lighter brick
  function brick(x, y, lev) {
    var row = Math.floor(y / 3), sx = x + (row & 1 ? 2 : 0) + 500, j = y - row * 3, set = BRICK[Math.min(3, lev)];
    if (j === 2 || sx % 5 === 4) return set.charAt(1);
    return set.charAt(j === 0 && H(Math.floor(sx / 5), row, 3) < 0.16 ? 2 : 0);
  }
  function blocks(ramp, bw, bh) {                          // dressed stone in courses
    return function (x, y, lev) {
      var row = Math.floor(y / bh), sx = x + (row & 1 ? bw >> 1 : 0) + bw * 90, j = y - row * bh, h = H(Math.floor(sx / bw), row, 4);
      return tone(ramp, lev - 1 + (j === bh - 1 || sx % bw === bw - 1 ? 2 : h > 0.85 ? 1.6 : j === 0 && h < 0.45 ? 0 : 1));
    };
  }
  function slates(ramp, tw, th) {                          // overlapping slates, some catching the light on their top edge
    return function (x, y, lev) {
      var row = Math.floor(y / th), sx = x + (row & 1 ? tw >> 1 : 0) + tw * 90, j = y - row * th;
      return tone(ramp, lev - 1 + (j === th - 1 || sx % tw === tw - 1 ? 3 : j === 0 && H(Math.floor(sx / tw), row, 3) < 0.4 ? 1 : 2));
    };
  }
  function pantiles(x, y, lev) {                           // curved clay tiles, rows of little rounded ribs
    var i = (x + 400) % 4, j = y % 5;
    return tone('sutba', lev - 1 + (i === 0 ? 1 : i === 3 ? 3 : 2) + (j === 4 ? 1 : j === 0 && i < 2 ? -0.6 : 0));
  }
  function straw(x, y, lev) {                              // thatch: courses of stalks with uneven ends, each course shading the next
    var d = y + Math.floor(H(x, 0, 5) * 3) + 70, row = Math.floor(d / 7);
    return tone('EEedcb', lev + [0, 1, 1, 1, 2, 3, 3][d % 7] + (H(x, row, 9) < 0.3 ? 1 : 0) - (H(x, row, 11) < 0.12 ? 1 : 0));
  }
  function limewash(x, y, lev) {                           // white plaster with a few stones showing through
    var row = Math.floor(y / 4), sx = x + (row & 1 ? 3 : 0) + 700, i = sx % 7, j = y - row * 4;
    return tone('w1234', lev + (H(Math.floor(sx / 7), row, 6) < 0.3 && (j === 3 && i < 6 || i === 5 && j > 0) ? 1 : 0));
  }

  /* ---- shapes ---- */
  function kind(o) { return Math.floor(o.v * 4) & 3; }     // four gentle varieties of every building
  function each(px, x0, y0, x1, y1, f) {                   // both ends included; f(x, y) gives a letter, or nothing to leave the pixel alone
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var c = f(x, y); if (c) px.set(x, y, c); }
  }
  function wave(x, seed) {                                 // a soft wave between 0 and 1, for edges that should not be straight
    var i = Math.floor(x / 5), t = x / 5 - i;
    return H(i, 1, seed) * (1 - t) + H(i + 1, 1, seed) * t;
  }
  /* A flat front wall: shadow under the eave, light down the left edge, shade towards the right. */
  function wall(px, x, y, w, h, mat, eave) {
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      return mat(i, j, j - y < eave - 1 ? 3 : j - y < eave || i - x >= w - 4 ? 2 : i - x < 2 ? 0 : 1);
    });
  }
  /* A roof seen from the front. half(t) is half its width as t runs from 0 at the ridge to 1 at the eave. drift is 0, or in winter a
     number that shapes the edge of the deep snow lying on it. */
  function roof(px, cx, y0, y1, half, mat, drift) {
    each(px, 0, y0, px.w - 1, y1, function (x, y) {
      var a = half((y - y0) / (y1 - y0)), d = x - cx, low = drift ? y0 + (y1 - y0) * (0.4 + 0.42 * wave(x, drift)) : -9;
      if (Math.abs(d) > a) return null;
      if (y <= low) return y > low - 1 || d > a - 4 ? 'O' : 'w';
      return mat(x, y - y0, y <= low + 1 ? 3 : d < -a + 3 ? 0 : d > a - 5 ? 2 : 1);
    });
  }
  function ledge(px, x, y, w) {                            // snow along a sill or a cornice
    px.rect(x, y, w, 1, 'w');
    for (var i = 0; i < w; i++) if (H(x + i, y, 31) < 0.45) px.set(x + i, y + 1, 'O');
  }
  /* Glass. In daylight it is blue with a glint, at night lamps shine through it. */
  function pane(px, x, y, w, h, night, arch) {
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      var u = i - x, v = j - y;
      if (arch && v === 0 && (u === 0 || u === w - 1)) return null;
      if (night) return v > h * 0.7 ? 'v' : u + v < 3 ? 'X' : 'x';
      return u + v < 2 ? 'O' : u + v < 4 ? 'o' : v > h * 0.6 ? 'm' : 'n';
    });
  }
  var PAINT = ['dcba', 'HFDf', 'dcba', 'srqp'];            // doors: plain wood, green, plain wood, red
  function door(px, x, y, w, h, ramp, leaves) {            // planks under a small arch, in one leaf or two
    var mid = x + (w >> 1), y1 = y + (h >> 1);
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      if (j === y && (i === x || i === x + w - 1)) return null;
      if (leaves === 2 && (i === mid || i === mid - 1)) return ramp.charAt(i === mid ? 0 : 3);
      return ramp.charAt(i === x ? 0 : i === x + w - 1 || (i - x) % 3 === 2 ? 2 : 1);
    });
    if (leaves === 2) px.set(mid - 2, y1, 'x').set(mid + 1, y1, 'v'); else px.set(x + w - 2, y1, 'x');
  }
  function post(px, x, y, w, h, ramp) {                    // a round pole, light on the left and dark on the right
    each(px, x, y, x + w - 1, y + h - 1, function (i) { return tone(ramp, (i - x) * (ramp.length - 1) / Math.max(1, w - 1)); });
  }
  /* A clipped shrub that keeps the seasons: blossom, green, gold, snow. */
  function bush(px, cx, cy, rx, ry, season, seed) {
    var ramp = ['jjihg', 'jihgf', 'xvutb', 'hhggf'][season];
    each(px, Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), function (x, y) {
      var u = (x - cx) / rx, v = (y - cy) / ry, h = H(x, y, seed);
      if (u * u + v * v > 1.05) return null;
      if (season === 3 && v < -0.4) return v < -0.7 ? 'w' : 'O';
      if (season === 0 && h > 0.86) return u + v < 0 ? 'w' : 'B';
      return tone(ramp, 2 + (u + v) * 1.3 + (h < 0.16 ? -1 : h > 0.84 ? 1 : 0));
    });
  }
  /* Ivy climbing a wall: green, red in autumn, bare stems in winter. */
  function ivy(px, x, y, w, h, season) {
    var ramp = ['jihg', 'ihgf', 'srqp', 'cbba'][season], bare = season === 3;
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      var t = (j - y) / h, edge = Math.abs(i - x - w / 2 + 0.5) / (w / 2);
      if (H(i, j, 21) > (bare ? 0.1 : 0.45) + t * (bare ? 0.35 : 0.9) - edge * 0.35) return null;
      return tone(ramp, H(i >> 1, j >> 1, 5) * 2.4 + (i - x) / w);
    });
  }
  /* Set a boat, drawn on its own sheet, down on the water at row `line`. It rides a pixel lower in every second frame; under it lie a
     dark reflection and light dashes that slide along the hull. */
  function afloat(px, boat, line, x0, x1, o) {
    var f = o.frame & 1;
    if (o.season === 3) boat.snow(1);
    px.blit(boat, 0, f).rect(0, line, px.w, px.h - line, '.');
    px.outline();
    each(px, x0, line, x1, line + 2, function (x, y) {
      var k = y - line, h = (x * 2 + k * 5 + f * 5) % 13;
      if (k > 0 && (x < x0 + k * 3 || x > x1 - k * 3)) return null;
      return k === 0 ? (h < 5 ? 'w' : 'O') : k === 1 ? (h < 4 ? 'O' : 'l') : h < 6 ? 'm' : null;
    });
  }
  /* Four windmill sails on one hub. Every pixel asks where it lies along (u) and across (v) the nearest arm, so the slanted frames
     stay as crisp as the upright one. */
  function sails(w, h, cx, cy, r, turn) {
    var p = new G.Px(w, h);
    each(p, 0, 0, w - 1, h - 1, function (x, y) {
      for (var k = 0; k < 4; k++) {
        var a = turn + k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if (u > 0 && u < r && Math.abs(v) <= 0.95) return v < 0 ? 'd' : 'b';                               // the arm
        if (u > 5.5 && u < r - 0.5 && v > 0.9 && v < 7.2) return v > 6.2 ? 'c' : (u - 5.5) % 5.5 < 1 ? 'd' : v < 3.4 ? 'w' : 'E';   // canvas in its frame
      }
      return null;
    });
    return p;
  }
  function sheet(px, x, y, print) {                        // fresh from the press: printed lines, a red flower or a small landscape
    px.rect(x, y, 5, 7, 'w').rect(x + 4, y + 1, 1, 6, '1').rect(x, y + 6, 5, 1, '1').set(x + 2, y - 1, 'u');
    px.stamp(x + 1, y + 1, [['333', '...', '333', '...', '33.'], ['rrq', 'rxq', 'rrq', '...', '333'], ['333', '33.', '...', 'FFD', 'FHD']][print]);
  }

  /* ---- school: an open hall under a straw roof, with a big clay tablet to learn from ---- */
  G.defBuild('school', { sw: 50, sh: 48, snow: false, lights: [[25, 32, 2.4]], draw: function (px, o) {
    var winter = o.season === 3, flip = kind(o) & 1, beads = flip ? 36 : 6, shelf = flip ? 6 : 36, x;
    // the hall: a reed wall at the back, an earth floor, a brick step in front
    each(px, 4, 23, 45, 37, function (x, y) { return y < 27 || y === 37 || (x + 1) % 4 === 0 ? 'a' : o.night ? 'c' : 'b'; });
    each(px, 3, 38, 46, 44, function (x, y) { return y === 38 || x > 38 || H(x >> 1, y, 4) < 0.16 ? 'c' : 'd'; });
    each(px, 2, 44, 47, 46, function (x, y) { return y === 44 ? (x > 40 ? 't' : 'u') : brick(x, y - 45, x > 40 ? 2 : 1); });
    // the tablet in its frame: a sun, a fish and water
    px.rect(16, 25, 18, 13, 'c').rect(16, 25, 18, 1, 'd').rect(33, 26, 1, 12, 'b').rect(17, 26, 16, 11, 'E').rect(17, 36, 16, 1, 'e').rect(32, 26, 1, 11, 'e');
    px.stamp(17, 27, [
      '.t.t....DDD.....',
      '..u....DDDDD.D..',
      'tuuut.DDEDDDDD..',
      '..u....DDDDD.D..',
      '.t.t....DDD.....',
      '................',
      '..mm..mm..mm..m.',
      '.m..mm..mm..mm..']);
    // a counting frame, and a shelf with tablets and a pot of reed pens
    px.stamp(beads, 26, ['eddddddc', 'dsraasrc', 'drqaarqc', 'daaaaaac', 'dxvxvaac', 'dvuvuaac', 'daaaaaac', 'dHFaaHFc', 'dFDaaFDc', 'dccccccb', '.b....b.']);
    px.stamp(shelf, 26, ['.e.d....', '.eed....', '.suu.EEe', '.uut.Ebe', '.utt.EEe', 'eeeeeeed', 'bbbbbbbb', '........', 'EEe.EEe.', 'EeedEeed']);
    // log benches
    [7, 20, 33].forEach(function (x) { px.rect(x, 40, 9, 1, 'E').set(x + 9, 40, 'e').rect(x, 41, 10, 1, 'c').rect(x + 1, 42, 8, 1, 'b').rect(x + 1, 43, 2, 1, 'b').rect(x + 7, 43, 2, 1, 'b'); });
    post(px, 14, 23, 2, 15, 'dc'); post(px, 34, 23, 2, 15, 'cb');
    post(px, 3, 23, 3, 22, 'edb'); post(px, 44, 23, 3, 22, 'dcb');
    // the roof, its fringe, and a ridge trimmed into points
    roof(px, 24.5, 2, 22, function (t) { return 12.5 + 11 * Math.pow(t, 0.62); }, straw, winter ? 4 : 0);
    for (x = 1; x < 49; x++) if (H(x, 1, 8) < 0.6) px.set(x, 23, winter && H(x, 2, 8) < 0.3 ? 'O' : x > 42 ? 'b' : 'c');
    if (!winter) each(px, 11, 1, 38, 7, function (x, y) {
      var e = (x - 11) % 7, low = 5 + Math.min(2, e, 6 - e);
      if (y > low || y === 1 && (x < 13 || x > 36)) return null;
      return y === low || (x + y) % 7 === 0 || (x - y + 70) % 7 === 0 ? 'c' : x > 33 ? 'd' : y < 3 ? 'E' : 'e';
    });
  } });

  /* ---- library: a brick hall with a pale portico and an open book over the door ---- */
  G.defBuild('library', { sw: 50, sh: 56, snow: false, lights: [[25, 40, 1.8], [6, 35, 1.2], [44, 35, 1.2]], draw: function (px, o) {
    var winter = o.season === 3, i, y, a, owl;
    wall(px, 2, 21, 46, 31, brick, 3);
    px.rect(2, 48, 46, 4, '3').rect(2, 48, 46, 1, '1').rect(38, 48, 10, 4, '4').rect(38, 48, 10, 1, '2');
    [4, 42].forEach(function (x) {                         // side windows
      var c = x < 9 ? '1' : '2';
      px.rect(x - 1, 28, 6, 14, c).rect(x, 27, 4, 1, c).rect(x - 1, 42, 6, 1, x < 9 ? 'w' : '1');
      pane(px, x, 28, 4, 13, o.night, true);
      px.rect(x, 34, 4, 1, 'a');
      if (winter) ledge(px, x - 1, 41, 6);
    });
    roof(px, 24.5, 1, 21, function (t) { return 13 + 10.5 * t; }, slates('2345K', 5, 4), winter ? 10 : 0);
    if (!winter) px.rect(12, 1, 26, 1, '2');
    px.rect(1, 21, 48, 1, '5');
    // portico: the wall behind the columns lies in shade
    each(px, 9, 24, 40, 48, function (x, y) { return y < 28 ? 'a' : brick(x, y, 2); });
    px.rect(19, 31, 12, 17, '2').rect(20, 30, 10, 1, '2');
    pane(px, 21, 32, 8, 4, o.night, true);
    door(px, 21, 36, 8, 12, PAINT[kind(o)], 2);
    px.rect(24, 32, 1, 4, 'a').rect(21, 36, 8, 1, 'a');
    [10, 16, 31, 37].forEach(function (x) {                // columns
      px.rect(x, 25, 3, 22, 'w').rect(x + 1, 25, 1, 22, '1').rect(x + 2, 25, 1, 22, '3');
      px.rect(x - 1, 24, 5, 2, 'w').rect(x + 3, 24, 1, 2, '2').rect(x - 1, 26, 5, 1, '4').rect(x, 26, 1, 1, '1').rect(x - 1, 46, 5, 2, 'w').rect(x + 2, 46, 2, 2, '2');
    });
    // gable with the book
    for (y = 8; y < 21; y++) {
      a = Math.round((y - 7) * 1.36);
      px.rect(24 - a, y, a * 2 + 2, 1, '5').rect(25 - a, y, a * 2, 1, y < 12 ? '3' : 'm').rect(25 - a, y, Math.min(a, 3), 1, 'w').rect(25 + a - Math.min(a, 3), y, Math.min(a, 3), 1, '2');
      if (y > 11) px.set(28 - a, y, 'l').set(21 + a, y, 'l');
    }
    // a small stone owl keeps watch; it is drawn darker on snow
    owl = G.Px.rows([
      '5.5..5.5',
      '5w5555w5',
      '5wwwwww5',
      '5wkwwk25',
      '5w1vv125',
      '.512225.',
      '.552255.']);
    px.blit(winter ? owl.swap({ w: '2', 1: '2', 2: '3' }) : owl, 21, 2);
    px.rect(6, 20, 28, 1, 'w').rect(34, 20, 10, 1, '1').rect(7, 21, 27, 2, '1').rect(34, 21, 9, 2, '2').rect(8, 23, 34, 1, '3');
    px.stamp(20, 13, [
      '..ww..ww..',
      '.www22www.',
      'w33w32w33w',
      'wwww32wwww',
      'w33w32w33w',
      'wwww32wwww',
      'vvvvaavvvu']);
    for (i = 0; i < 3; i++) px.rect(8 - i * 2, 48 + i * 2, 28 + i * 3, 1, 'w').rect(36 + i, 48 + i * 2, 6 + i, 1, '1').rect(8 - i * 2, 49 + i * 2, 34 + i * 4, 1, i ? '3' : '4');
    bush(px, 4, 48, 3.4, 4.6, o.season, 3); bush(px, 45, 48, 3.4, 4.6, o.season, 4);
  } });

  /* ---- bridge: pale planks laid across long beams, bowed in the middle, log posts and a lashed rail ---- */
  G.defBuild('bridge', { sw: 68, sh: 44, snow: false, line: false, draw: function (px, o) {
    var posts = [4, 18, 32, 46, 60], snow = o.season === 3;
    /* Everything is measured from the bowed line of the deck: t is the height as it would be on a flat bridge. */
    function arch(x) { var u = (x - 33.5) / 33; return Math.round(3.4 * (1 - u * u)); }
    function bowed(t0, t1, f) { each(px, 1, 1, 66, 42, function (x, y) { var t = y + arch(x); return t < t0 || t > t1 ? null : f(x, t); }); }
    function top(x) { return snow ? 'w' : x < 40 ? 'e' : 'd'; }             // the upper side of a log
    [17, 46].forEach(function (x) { post(px, x, 36, 5, 7, 'cbaa'); });      // piles
    bowed(16, 42, function (x, t) {
      var n = Math.floor((x + 1) / 4), i = (x + 1) % 4, far = t < 19;
      if (t > 36) return t === 37 ? top(x) : 'cbacb'.charAt(t - 38);        // the kerb log and the beam under it
      if (i === 3) return far || x > 50 ? 'b' : 'c';
      if (snow && H(x >> 1, t >> 1, 6) < (Math.abs(t - 28) - 3) * 0.09) return far ? 'O' : 'w';
      if (i === 1 && (t === 21 || t === 34)) return 'b';                    // pegs
      return tone('Eedc', H(n, 1, 2) * 0.9 + (x - 26) / 45 + (far ? 1.6 : 0) + (H(x, t >> 2, 7) < 0.1 ? 1 : 0) - (i === 0 ? 0.6 : 0));   // the bow turns its left half to the light
    });
    // far posts, short near posts, the hand rail, and cord round every joint
    posts.forEach(function (x) {
      var a = arch(x + 2);
      post(px, x, 7 - a, 4, 12, 'dcba'); post(px, x, 32 - a, 4, 11, 'dcba');
      px.rect(x, 32 - a, 4, 1, top(x)).rect(x, 19 - a, 4, 1, 'b');
    });
    bowed(8, 10, function (x, t) { return t === 8 ? top(x) : t === 9 ? 'c' : 'a'; });
    posts.forEach(function (x) { px.rect(x, 6 - arch(x + 2), 4, 1, top(x)).stamp(x, 7 - arch(x + 2), ['EaEa', 'aEaE', 'EaEa', 'aaaa']); });
    px.outline();
  } });

  /* ---- canoe: one log, hollowed by fire and adze, with its paddle ---- */
  G.defBuild('canoe', { sw: 34, sh: 22, frames: 2, line: false, snow: false, draw: function (px, o) {
    var boat = new G.Px(px.w, px.h), x, y, u, a, far, near, low;
    boat.line(16, 12, 22, 6, 'e').line(17, 12, 23, 6, 'c');                 // the paddle leans out over the far side
    boat.stamp(21, 1, ['....EEd', '...EEdd', '..EEddc', '.EEddc.', '.Eddc..', '.edc...']);
    for (x = 1; x <= 32; x++) {
      u = (x - 16.5) / 16; a = Math.abs(u);
      far = 9 - 4 * Math.pow(a, 2.6); near = Math.round(far + 4 * Math.pow(Math.max(0, 1 - a * a * 1.15), 0.6)); far = Math.round(far); low = Math.round(19.6 - 10 * Math.pow(a, 5));
      for (y = far; y <= low; y++) boat.set(x, y, y === far ? (a > 0.86 ? 'e' : 'd') : y < near ? (y === far + 1 ? 'b' : 'a') : y === near ? (u < 0.45 ? 'E' : 'e') : tone('ddccbba', (y - near) * 0.9 + u * 1.4));
    }
    [[5, 13], [9, 15], [13, 14], [18, 15], [22, 14], [26, 15]].forEach(function (p, i) { boat.rect(p[0], p[1], 3, 1, i < 3 ? 'e' : 'c').rect(p[0] + 1, p[1] + 1, 3, 1, i < 3 ? 'c' : 'b'); });   // adze marks
    boat.rect(9, 9, 2, 4, 'e').rect(10, 9, 1, 4, 'c').rect(23, 9, 2, 4, 'd').rect(24, 9, 1, 4, 'b');      // two cross seats
    afloat(px, boat, 19, 3, 30, o);
  } });

  /* ---- sailboat: planks lapped over each other, one striped square sail, a barrel and a basket of apples on board ---- */
  G.defBuild('sailboat', { sw: 50, sh: 60, frames: 2, line: false, snow: false, lights: [[41, 14, 1.4]], draw: function (px, o) {
    var boat = new G.Px(px.w, px.h), f = o.frame & 1, dye = ['srrqqp', 'HFFDDf', 'srrqqp', 'xvvuut'][kind(o)], x, y, u, a, rim, low, i, rope;
    post(boat, 25, 3, 2, 41, 'db');
    each(boat, 5, 11, 42, 38, function (x, y) {            // the sail bellies out towards the bow, a little more in every second frame
      var v = (y - 11) / 25, belly = Math.sin(v * Math.PI) * (3.6 + f * 0.9), left = 11 - belly, right = 38.4 - belly * 0.35, u = (x - left) / (right - left);
      var foot = 36 - Math.round(4 * Math.sin(Math.max(0, Math.min(1, (x - 9) / 30)) * Math.PI)), pale = Math.floor(u * 6.999) & 1;
      if (y > foot || u < 0 || u > 1) return null;
      if (y === foot || y === 18 && x % 4 === 1) return pale ? 'd' : tone(dye, 4 + u);                    // hem, and a row of reef points
      return pale ? tone('wwEedc', u * 2.6 + v * 1.6 - 0.2) : tone(dye, u * 2.8 + v * 1.6 - 0.3);
    });
    boat.rect(8, 9, 34, 2, 'c').rect(8, 9, 34, 1, 'e').rect(30, 9, 12, 1, 'd').rect(30, 10, 12, 1, 'b').rect(24, 8, 4, 4, 'E').rect(26, 8, 2, 4, 'd');
    boat.stamp(13, f ? 2 : 3, f ? ['.......xxxx', '..xxxxvvvv.', 'xvvvvvuu...', '.vuu.......'] : ['.xx........', 'vvvxxxx....', '.uvvvvvxxxx', '.....uuvvvv']);
    boat.stamp(39, 11, o.night ? ['.43.', '3XX4', '3Xx4', '3xv4', '4444'] : ['.43.', '3Oo4', '3on4', '3nm4', '4445']);   // a lantern on the yard
    boat.stamp(14, 38, ['.dddc.', 'edddcb', '333444', 'eddccb', 'eddccb', '333444', 'eddccb']);
    boat.stamp(31, 39, ['.rq.rq.', 'rsrrsrq', 'EeEeEed', 'edecedc', 'decedcb', 'edecedc']);
    for (x = 2; x <= 47; x++) {                            // hull: a pale rim, then planks
      u = (x - 24.5) / 22.5; a = Math.abs(u);
      rim = Math.round(44.4 - 4.5 * u * u - 9 * Math.pow(a, 9)); low = Math.round(58 - 17 * Math.pow(a, 6));
      for (y = rim - 1; y <= low; y++) boat.set(x, y, y < rim ? 'b' : y === rim ? (u < 0.5 ? 'E' : 'e') : y === rim + 1 ? 'c' : (y - rim) % 4 === 1 ? 'a' : tone('ddccb', ((y - rim) % 4 === 0 ? 1 : 0) + (y - rim) * 0.12 + u * 1.2 + 0.7));
    }
    afloat(px, boat, 56, 5, 44, o);
    rope = new G.Px(px.w, px.h).line(24, 6, 4, 34, 'a').line(28, 6, 46, 34, 'a');                         // stays, thin, and behind everything
    for (i = 0; i < rope.d.length; i++) if (px.d[i] === '.') px.d[i] = rope.d[i];
  } });

  /* ---- windmill: a whitewashed tower on a stone foot, a wooden gallery, four canvas sails ---- */
  G.defBuild('windmill', { sw: 52, sh: 80, frames: 4, line: false, snow: false, lights: [[26, 52, 1.5], [26, 68, 1.2]], draw: function (px, o) {
    var cx = 25.5, cy = 25.5, winter = o.season === 3, s, i;
    function side(u) { return u < -0.5 ? 0 : u < 0.2 ? 1 : u < 0.68 ? 2 : 3; }
    each(px, 6, 26, 46, 62, function (x, y) { var u = (x - cx) / (8.6 + 4 * (y - 26) / 36); return Math.abs(u) > 1 ? null : limewash(x, y, side(u) - 0.3); });
    each(px, 6, 60, 46, 78, function (x, y) { var u = (x - cx) / (y > 76 ? 15.6 : 14.6); return Math.abs(u) > 1 ? null : blocks('123455', 7, 4)(x, y, y < 62 ? 3 : side(u)); });
    // cap: boards bent over a frame, on a stone ring
    each(px, 10, 10, 41, 27, function (x, y) {
      var u = (x - cx) / 12.4, v = (y - 26) / 15.5;
      if (u * u + v * v > 1) return null;
      if (winter && v < -0.5 + 0.25 * wave(x, 5)) return u > 0.3 ? 'O' : 'w';
      return tone('sutba', 2.3 + u * 1.5 + v * 0.9 + ((x + (y > 19 ? 1 : 0)) % 4 === 0 ? 1 : 0));
    });
    px.rect(14, 27, 24, 1, 'd').rect(14, 28, 24, 1, 'b').rect(16, 29, 20, 1, '3').rect(16, 29, 6, 1, '2').rect(30, 29, 6, 1, '4');
    // a glazed door on to the gallery
    px.rect(21, 45, 9, 12, '3').rect(22, 44, 7, 1, '2').rect(21, 45, 1, 12, '1'); pane(px, 22, 45, 7, 12, o.night, true); px.rect(25, 45, 1, 12, 'a').rect(22, 50, 7, 1, 'a');
    px.rect(8, 51, 36, 1, 'e').rect(32, 51, 12, 1, 'd').rect(8, 52, 36, 1, 'd').rect(32, 52, 12, 1, 'c').rect(8, 57, 36, 1, 'e').rect(8, 58, 36, 1, 'c').rect(8, 59, 36, 1, 'a');
    for (i = 0; i < 8; i++) px.rect(8 + i * 5, 53, 1, 4, i < 5 ? 'd' : 'b');
    if (winter) { ledge(px, 8, 51, 36); ledge(px, 8, 57, 13); ledge(px, 31, 57, 13); }
    // the way in, two sacks of flour, a worn millstone
    px.rect(20, 65, 12, 14, '1').rect(21, 64, 10, 1, '1').rect(30, 65, 2, 14, '3'); door(px, 22, 65, 8, 14, PAINT[kind(o)], 1);
    [[32, 72], [37, 71]].forEach(function (p) { px.stamp(p[0], p[1], ['..Ed..', '..cb..', '.EEed.', 'EwEEed', 'EEEEec', 'EEEeed', '.eeddc']); });
    px.stamp(9, 68, [
      '...5555....',
      '..5w1123...',
      '.5w1122335.',
      '5w11222333.',
      '51122k2334.',
      '5112kkk334.',
      '51222k2344.',
      '.5222233445',
      '.533333445.',
      '..53334455.',
      '...55555...']);
    // the sails throw a soft shadow on the tower, and turn against the clock
    s = sails(px.w, px.h, cx, cy, 24, -o.frame * Math.PI / 8);
    each(px, 0, 26, px.w - 1, 50, function (x, y) { i = 'w1234'.indexOf(px.get(x, y)); return i >= 0 && s.get(x - 2, y - 3) !== '.' ? 'w12345'.charAt(i + 1) : null; });
    if (winter) s.snow(1);
    px.outline().blit(s.outline(), 0, 0).disc(cx, cy, 2.6, 'a').disc(cx, cy, 1.8, 'c').set(25, 25, 'e').set(26, 26, 'b');
  } });

  /* ---- clock tower: red brick with pale corners, a bell, a big white face and a green copper spire ---- */
  G.defBuild('clock_tower', { sw: 36, sh: 88, snow: false, lights: [[18, 50, 2.4], [18, 68, 1]], draw: function (px, o) {
    var i, a, k = kind(o), winter = o.season === 3, cx = 17.5, cy = 50.5;
    wall(px, 6, 27, 24, 59, brick, 2);
    for (i = 0; i < 19; i++) {                             // corner stones, long and short in turn
      a = i & 1 ? 2 : 4;
      px.rect(6, 27 + i * 3, a, 2, 'E').rect(6, 29 + i * 3, a, 1, 'd').rect(30 - a, 27 + i * 3, a, 2, 'd').rect(30 - a, 29 + i * 3, a, 1, 'c');
    }
    // the bell in its arch
    px.rect(12, 30, 12, 9, 'e').rect(13, 29, 10, 1, 'E').rect(14, 28, 8, 1, 'E').rect(12, 30, 1, 9, 'E').rect(23, 30, 1, 9, 'd');
    px.rect(13, 31, 10, 8, 'a').rect(14, 30, 8, 1, 'a').rect(15, 29, 6, 1, 'a');
    px.stamp(14, 30, ['bbbccbbb', '...vu...', '..xvut..', '.xXvvut.', '.xvvvut.', 'xvvvvutt', 'tuuttttb', '...vt...', '...tb...']);
    // stone bands
    [26, 39, 61].forEach(function (y) {
      px.rect(4, y, 28, 1, 'w').rect(27, y, 5, 1, 'E').rect(4, y + 1, 28, 1, 'e').rect(27, y + 1, 5, 1, 'd').rect(5, y + 2, 26, 1, 'c');
      if (winter) ledge(px, 4, y, 28);
    });
    // clock: a gold ring that shades the bricks beside it, a white face, ten past ten
    each(px, 7, 40, 28, 61, function (x, y) {
      var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy), l = dx + dy;
      if (d > 9.1) return d <= 10 && l > 2 ? 'a' : null;
      if (d > 7.6) return l < -8 ? 'X' : l < -2 ? 'x' : l < 8 ? 'v' : 'u';
      return o.night ? (d > 6.7 ? 'x' : 'X') : d > 6.7 ? (l < 0 ? '2' : '1') : 'w';
    });
    [[17, 44], [18, 44], [17, 57], [18, 57], [11, 50], [11, 51], [24, 50], [24, 51]].forEach(function (p) { px.set(p[0], p[1], '5'); });
    [[14, 45], [21, 45], [12, 47], [23, 47], [12, 54], [23, 54], [14, 56], [21, 56]].forEach(function (p) { px.set(p[0], p[1], '3'); });
    px.line(17, 50, 14, 48, 'k').line(17, 51, 14, 49, 'k').line(18, 50, 22, 46, 'k').line(18, 51, 21, 48, 'k').rect(17, 50, 2, 2, 'q');
    // window, plinth, door
    px.rect(14, 65, 8, 5, 'e').rect(15, 64, 6, 1, 'E').rect(13, 70, 10, 1, winter ? 'w' : 'E').rect(21, 65, 1, 5, 'd');
    pane(px, 16, 65, 4, 5, o.night, true);
    each(px, 4, 80, 31, 86, function (x, y) { return blocks('w1234', 7, 3)(x, y - 80, x < 8 ? 0 : x > 27 ? 3 : 1.6); });
    px.rect(12, 74, 12, 11, 'e').rect(13, 73, 10, 1, 'e').rect(14, 72, 8, 1, 'E').rect(12, 74, 1, 11, 'E').rect(23, 74, 1, 11, 'd');
    door(px, 14, 74, 8, 11, PAINT[k], 2);
    px.rect(11, 85, 14, 1, 'w').rect(11, 86, 14, 1, '3');
    if (k & 1) ivy(px, k === 1 ? 6 : 24, 64, 5, 16, o.season);
    // spire
    roof(px, cx, 6, 25, function (t) { return 0.5 + 14 * (0.75 * t + 0.25 * t * t * t); }, slates('OHFDf', 4, 3), winter ? 10 : 0);
    px.rect(3, 25, 30, 1, 'D').rect(3, 25, 9, 1, 'F');
    px.stamp(15, 1, ['.xxvv.', 'xXxvvu', 'xxvvuu', 'vvvuut', '.uutt.', '..dc..']); if (winter) px.rect(16, 1, 4, 1, 'w');   // a gilded ball
  } });

  /* ---- star tower: a round stone tower with a starry blue dome and a bronze telescope looking out of it ---- */
  G.defBuild('star_tower', { sw: 46, sh: 78, snow: false, lights: [[22, 47, 1.6], [30, 18, 1.5]], draw: function (px, o) {
    var cx = 21.5, winter = o.season === 3, i, j, w;
    function side(u) { return u < -0.86 ? 1 : u < -0.3 ? 0 : u < 0.3 ? 1 : u < 0.74 ? 2 : 3; }
    /* A round wall seen from a little above: every course sags in the middle. */
    function drum(y0, y1, r, f) {
      each(px, Math.ceil(cx - r), y0, Math.floor(cx + r), y1 + 3, function (x, y) {
        var u = (x - cx) / r, sag = Math.round(2.6 * (1 - Math.sqrt(1 - u * u)));
        return y + sag > y1 + 3 ? null : f(x, y + sag, side(u));
      });
    }
    function star(x, y, c) { px.set(x, y - 1, c).set(x - 1, y, c).set(x + 1, y, c).set(x, y + 1, c).set(x, y, 'X'); }
    drum(33, 71, 12, function (x, y, l) { return y < 38 ? tone('dccb', l) : blocks('wEedcb', 7, 4)(x, y, l); });
    drum(70, 73, 14, blocks('w12345', 7, 4));
    // door, steps, window
    px.rect(17, 60, 9, 15, 'e').rect(18, 59, 7, 1, 'E'); door(px, 18, 61, 7, 13, ['onml', 'srqp', 'onml', 'HFDf'][kind(o)], 1);
    px.rect(16, 74, 11, 1, 'w').rect(15, 75, 13, 1, '2').rect(15, 76, 13, 1, '4');
    px.rect(18, 43, 7, 11, 'e').rect(19, 42, 5, 1, 'E').rect(17, 53, 9, 1, winter ? 'w' : 'E'); pane(px, 19, 43, 5, 10, o.night, true); px.rect(21, 43, 1, 10, 'a').rect(19, 47, 5, 1, 'a');
    // stone gallery, a band of stars, the dome
    drum(28, 30, 16, function (x, y, l) { return winter && y < 30 ? 'w' : tone('wEedcb', l + (y > 31 ? 2 : y > 30 ? 1 : 0)); });
    drum(20, 26, 13.4, function (x, y, l) { return y > 27 ? tone('Xxvut', l + 0.5) : tone('nmmll', l + 0.4); });
    each(px, 7, 5, 36, 22, function (x, y) {
      var u = (x - cx) / 13.4, v = (y - 20) / 13.6, d = u * u + v * v, low = 20 + 2.6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > low || Math.abs(u) > 1 || y < 20 && d > 1) return null;
      return y > low - 1 ? tone('Xxvut', side(u) + 0.5) : tone('Oonmml', 4.6 + u * 2.4 + v * 3);
    });
    star(11, 24, 'x'); star(18, 25, 'v'); star(25, 25, 'v'); star(32, 24, 'v'); star(13, winter ? 17 : 15, 'x'); if (!winter) star(19, 11, 'x'); px.set(9, 18, 'O').set(17, 18, 'O');
    if (winter) each(px, 7, 5, 24, 16, function (x, y) { return px.get(x, y) === '.' || y > 9 + Math.abs(x - 21) * 0.4 + wave(x, 8) * 2 ? null : y > 8 + Math.abs(x - 21) * 0.4 + wave(x, 8) * 2 ? 'O' : 'w'; });
    // the open slit, lamplight inside at night, and the telescope
    px.poly([[23, 7], [27, 8], [33, 17], [33, 22], [28, 22], [26, 14]], o.night ? 't' : 'K');
    if (o.night) px.poly([[27, 13], [30, 13], [33, 19], [33, 22], [29, 22]], 'v');
    px.line(23, 7, 26, 13, 'o').line(26, 13, 28, 22, 'n');
    for (i = 0; i < 13; i++) {                             // drawn in slanting slices, a brass ring at each joint
      w = i < 5 ? 3 : i < 10 ? 4 : 5;
      for (j = 0; j < w; j++) px.set(27 + i + j, 19 - i + j, tone(i === 5 || i === 10 ? 'wXxvu' : 'xvdcb', j * 4 / (w - 1))).set(28 + i + j, 19 - i + j, tone(i === 5 || i === 10 ? 'Xxvut' : 'vdccb', j * 4 / (w - 1)));
    }
    px.line(40, 6, 44, 10, 'o').line(41, 6, 44, 9, 'O');   // its lens
  } });

  /* ---- printing press: an open workshop, the wooden screw press at work and fresh sheets pegged up to dry ---- */
  G.defBuild('printing_press', { sw: 50, sh: 48, snow: false, lights: [[25, 30, 2.4]], draw: function (px, o) {
    var winter = o.season === 3, flip = kind(o) & 1, i;
    // the room: a plank wall at the back, a plank floor
    each(px, 4, 18, 45, 41, function (x, y) { return y < 21 ? 'K' : (x + 2) % 6 === 0 ? (o.night ? 'a' : 'K') : o.night ? 'b' : 'a'; });
    each(px, 2, 41, 47, 46, function (x, y) { return y === 41 ? 'a' : y === 46 || y === 43 || (x + (y > 43 ? 6 : 0)) % 13 === 0 ? 'b' : (y === 42 || y === 44) && x < 38 ? 'd' : 'c'; });
    // press: two cheeks and a head, the iron screw, a brass nut with its long bar, the platen, a sheet on the bed
    px.stamp(6, 20, [
      '.EEEEEEeeeeeeeeed...',
      '.eeddddddddddddcc...',
      '.dccccccccccccccb...',
      '.bbbbbbbbbbbbbbba...',
      '..edb.w12345.dcb....',
      '..edb.345555.dcb....',
      '..edb.w12345.dcb....',
      '..edb.345555.dcb....',
      '..edb.w12345.dcb....',
      '..edbXxvvvvtadcb....',
      '..edbxvvEEeeeeeeeeEE',
      '..edbuutdddddcccccee',
      '..edb.345555.dcb....',
      '..edEEeeeeeeddcb....',
      '..eddccccccccbcb....',
      '..edbbbbbbbbbacb....',
      '..edb........dcb....',
      '..edbwwwwwwwwdcb....',
      '.EEEEEEEeeeeeeeed...',
      '.dccccccccccccccb...',
      '..edb........dcb....',
      '..edb........dcb....',
      '.eeddb......ddccb...']);
    // paper on two lines
    px.line(27, 21, 35, 22, 'e').line(35, 22, 43, 21, 'e').line(27, 31, 43, 31, 'e');
    sheet(px, 27, 22, 0); sheet(px, 33, 23, flip ? 1 : 2); sheet(px, 39, 22, 0); sheet(px, 29, 32, flip ? 2 : 1); sheet(px, 36, 32, 0);
    post(px, 3, 18, 3, 28, 'edb'); post(px, 44, 18, 3, 28, 'dcb');
    // roof and ridge
    roof(px, 24.5, 3, 18, function (t) { return 16.5 + 7 * t; }, pantiles, winter ? 2 : 0);
    px.rect(8, 1, 34, 2, 'u').rect(8, 1, 34, 1, 's').rect(34, 1, 8, 2, 't').rect(1, 19, 48, 1, 'b');
    for (i = 0; i < 6; i++) px.set(12 + i * 5, 1, 't').set(12 + i * 5, 2, 'b');
    if (winter) px.rect(8, 1, 34, 2, 'w');
  } });

  /* ---- steam engine: an iron boiler over a brick firebox, a copper-crowned chimney and a big red flywheel ---- */
  G.defBuild('steam_engine', { sw: 58, sh: 54, frames: 4, snow: false, smoke: [10, 3], lights: [[19, 41, 2.2]], draw: function (px, o) {
    var cx = 43, cy = 32, turn = o.frame * Math.PI / 2, paint = kind(o) === 3 ? 'HFFDDf' : 'srrqqp';
    var pinx = Math.round(cx + Math.cos(turn) * 6), piny = Math.round(cy + Math.sin(turn) * 6), head = 34 + Math.round(Math.cos(turn) * 4), i;
    // brick bed with a stone top
    wall(px, 2, 45, 54, 8, brick, 0);
    px.rect(1, 44, 56, 1, '1').rect(1, 45, 56, 1, '3').rect(46, 44, 11, 1, '2').rect(46, 45, 11, 1, '4');
    // chimney
    each(px, 6, 7, 13, 26, function (x, y) { return tone('2344555K', x - 6 + (y === 8 ? 1 : 0)); });
    each(px, 4, 2, 15, 7, function (x, y) { return y === 2 || y === 7 ? tone('Xxvut', (x - 4) * 0.4) : y === 3 ? 'a' : (x < 5 || x > 14) && y > 4 ? null : tone('Ssuutttb', (x - 4) * 0.7); });
    px.rect(5, 22, 10, 2, '4').rect(5, 22, 3, 1, '2').rect(13, 22, 2, 2, '5');
    // brick firebox, and over it the boiler: a cylinder on its side with brass bands and rivets
    each(px, 3, 36, 35, 43, function (x, y) { return brick(x, y, x < 5 ? 0 : x > 31 ? 2 : 1); });
    each(px, 4, 24, 35, 39, function (x, y) {
      var v = (y - 31.5) / 8;
      if ((x === 4 || x === 35) && (y < 26 || y > 37)) return null;
      return x === 11 || x === 24 || x === 32 ? tone('xXxvvuttbb', (v + 1) * 4.6) : tone('32122334445555KK', (v + 1) * 7.6);
    });
    for (i = 0; i < 5; i++) px.set(6, 26 + i * 3, i < 3 ? '1' : '3').set(34, 26 + i * 3, i < 3 ? '2' : '4');
    px.stamp(13, 36, ['...43334...', '..4kkkkk5..', '.4kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '43333333345']);
    px.stamp(15, 38, [['...r...', '.r.ur.r', '.urvu.u', 'ruvxvru', 'uvxXxvu', 'vxXwXxv'], ['.r...r.', '.u.r.ur', 'ruru.vu', 'uvuvrvu', 'vxvxvxv', 'xXwXXwx']][o.frame & 1]);
    px.stamp(24, 46, ['....K4k.....', '..k43k5k4K..', '.k4k5Kk3k5k.', 'eddddddddddc', 'dcccbccccccb', 'cccccccbcccb', 'bbbbbbbbbbba']);   // a box of coal
    // steam dome and pressure gauge
    each(px, 16, 14, 21, 24, function (x, y) { return (x === 16 || x === 21) && y < 16 ? null : y === 19 ? tone('Xxvvut', x - 16) : tone('sSsuut', x - 16 + (y > 22 ? 1 : 0)); });
    px.rect(15, 23, 8, 1, 't').rect(18, 12, 2, 2, 'v').set(18, 12, 'X');
    px.stamp(25, 29, ['.xvv.', 'xwwrv', 'vwkwv', 'vwwwu', '.uuu.']);
    // flywheel: five spokes and a quarter turn a frame, so the eye sees the spokes creep on while the crank really goes round
    each(px, cx - 13, cy - 13, cx + 13, cy + 13, function (x, y) {
      var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy), l = (dx + dy) / (d || 1), s, a;
      if (d > 12.4) return null;
      if (d > 9.6) return tone(paint, d > 11.4 ? 2.4 + l * 2 : d < 10.4 ? 3.4 - l * 1.6 : 1.6 + l * 1.4);
      for (s = 0; s < 5; s++) { a = turn + s * Math.PI * 0.4; if (dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 0.95) return paint.charAt(l < 0 ? 1 : 3); }
      return 'a';
    });
    px.stamp(cx - 2, cy - 2, ['.xvv.', 'xXxvu', 'vxvut', 'vvutt', '.uut.']);
    if (o.season === 3) px.snow(2);                        // before the moving rods, or the snow would jump about
    // cylinder, crosshead and connecting rod
    px.rect(28, 21, head - 28, 2, '1').rect(28, 22, head - 28, 1, '3');
    px.line(head, 21, pinx, piny - 1, 'k').line(head, 23, pinx, piny + 1, 'k').line(head, 22, pinx, piny, 'w').line(head + 1, 22, pinx + 1, piny, '2');
    px.rect(head - 1, 20, 3, 4, '4').rect(head - 1, 20, 2, 1, '2').rect(pinx - 1, piny - 1, 3, 3, '3').set(pinx - 1, piny - 1, 'w').set(pinx, piny, '1');
    each(px, 22, 18, 29, 24, function (x, y) { return x === 22 || x === 29 ? tone('Xxvvutt', y - 18) : tone('2123445', y - 18); });
  } });

  /* ---- balloon: red and yellow gores, a wicker basket, a small fire under the mouth; state 0 tied to its pegs, 1 flying ---- */
  G.defBuild('balloon', { sw: 48, sh: 80, frames: 2, line: false, snow: false, lights: [[24, 58, 2.8]], draw: function (px, o) {
    var cx = 23.5, fly = o.state === 1, f = o.frame & 1, trim = ['OonmlK', 'OHFDfK', 'OonmlK', 'wBAzyK'][kind(o)];
    function half(y) { return y < 23 ? 22.4 * Math.sqrt(1 - Math.pow((23 - y) / 22, 2)) : 22.4 - 17.4 * Math.pow((y - 23) / 32, 1.65); }
    if (!fly) { px.rect(2, 74, 3, 5, 'c').rect(2, 74, 1, 4, 'e').rect(4, 74, 1, 5, 'b').rect(43, 74, 3, 5, 'c').rect(43, 74, 1, 4, 'd').rect(45, 74, 1, 5, 'b'); }
    each(px, 0, 1, 47, 55, function (x, y) {
      var u = (x - cx) / half(y), l, ring;
      if (!(Math.abs(u) <= 1)) return null;
      l = Math.cos(Math.asin(u) + 0.6) * 0.75 + (24 - y) / 24 * 0.4;       // light from the top left
      if (o.night) l += Math.max(0, (y - 34) / 21) * 1.1 * (1 - u * u);    // the fire shines through the cloth
      ring = y - 2 * Math.sqrt(1 - u * u);                                 // the bands bend round the balloon
      if (ring < 3.5 || ring > 48) return tone(trim, 3.4 - l * 2.4);
      if (ring < 4.5 || ring > 47) return tone('wXxvu', 2.6 - l * 1.8);
      return Math.floor((Math.asin(u) / Math.PI + 0.5) * 7) % 2 ? tone('Xxvut', 3.2 - l * 2.6) : tone('Ssrqp', 3.4 - l * 2.4);
    });
    // fire, its bowl, and the ropes that carry the basket
    px.line(18, 56, 17, 65, 'e').line(29, 56, 30, 65, 'c');
    px.rect(21, 62, 6, 2, 't').rect(21, 62, 3, 1, 'u').rect(22, 64, 4, 1, 'b');
    px.stamp(21, fly ? 54 : 56, (fly ? [['..xx..', '..Xx..', '.xXXx.', '.xXXv.', 'uxXXvu', 'uvXXvu', '.uvvu.'], ['...x..', '.xXx..', '.xXXx.', 'uxXXv.', 'uxXXvu', 'uvXXvu', '.uvvu.']] : [['......', '..xx..', '.vXx..', '.vXXv.', '.uXvu.'], ['......', '..x...', '..Xxv.', '.vXXv.', '.uvXu.']])[f]);
    each(px, 16, 65, 31, 76, function (x, y) {
      var w = (x + (y >> 1) * 2) % 4;                      // wicker
      if (y < 67) return y === 65 ? (x < 26 ? 'E' : 'e') : x < 26 ? 'd' : 'c';
      if (x < 17 || x > 30 || y === 76 && (x < 18 || x > 29)) return null;
      if (y > 74) return x < 27 ? 'c' : 'b';
      return x > 27 ? (w < 2 ? 'c' : 'b') : w < 2 ? (x < 19 ? 'E' : 'e') : y & 1 ? 'c' : 'd';
    });
    if (o.season === 3 && !fly) px.snow(2);
    px.outline();
    if (!fly) px.line(17, 58, 5, 74, 'b').line(30, 58, 42, 74, 'b').set(4, 73, 'E').set(43, 73, 'E');     // thin ropes, so after the outline
  } });
})();
