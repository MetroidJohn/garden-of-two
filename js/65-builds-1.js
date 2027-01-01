/* Garden of Two — buildings, part 1: homes and gathering places, from a bed of leaves to a house of glass, and the site where any of them goes up. */
(function () {
  var hash = G.hash;
  function kind(o) { return Math.min(3, Math.floor(o.v * 4)); }       // which of four versions of a building this one is

  /* ================================================================ what several pictures of this file are made of */
  /* A piece on a sheet of its own, with the colored line around it, laid over what is already there: lay(px, function (p) { p.stamp(...); }). x, y, w, h: a smaller sheet and where it goes.
     Sheets are used again and know which part of them was painted, so that a roof of forty leaves does not take forty times as long. */
  class Sheet extends G.Px {
    constructor(w, h) { super(w, h); this.none(); }
    none() { this.x0 = this.w; this.y0 = this.h; this.x1 = this.y1 = -1; this.dim = null; return this; }
    set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; this.d[y * this.w + x] = c; if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; return this; }
  }
  var spare = [];
  function lay(px, draw, x, y, w, h) {
    w = w || px.w; h = h || px.h; var at = spare.findIndex(function (s) { return s.w === w && s.h === h; }), q = at < 0 ? new Sheet(w, h) : spare.splice(at, 1)[0], i, j, x0, y0, small; draw(q);
    if (q.x1 >= 0) {
      x0 = Math.max(0, q.x0 - 1); y0 = Math.max(0, q.y0 - 1); small = new G.Px(Math.min(w - 1, q.x1 + 1) - x0 + 1, Math.min(h - 1, q.y1 + 1) - y0 + 1);
      for (j = 0; j < small.h; j++) for (i = 0; i < small.w; i++) { small.d[j * small.w + i] = q.d[(y0 + j) * w + x0 + i]; q.d[(y0 + j) * w + x0 + i] = '.'; } px.blit(small.contour(), (x || 0) + x0, (y || 0) + y0);
    }
    if (spare.length < 12) spare.push(q.none()); return px;
  }
  G._.lay = lay;
  /* A fire with weight: tongues that lean, wave and part, one shape inside the other, hottest low in the middle. cx: its middle, y0: its lowest row, w wide, h high when it is calm; f of n frames; licks: how many flames break loose (2).
     Every fire in the files of homes, faiths and figures is this one. */
  function blaze(px, cx, y0, w, h, f, n, seed, licks, tones) {
    var T = tones || 'ruvxXw', TAU = 6.2832, t = f / n, R = Math.ceil(w * 0.62) + 2, H = Math.ceil(h * 1.3), S = 2 * R + 1, many = w > 14 ? 5 : w > 9 ? 4 : w > 6 ? 3 : 2, l = [], m = new Float32Array(S * (H + 2)), i, x, y, k = 8 / Math.max(5, w * 0.5), run, d; seed = seed || 1;
    for (i = 0; i < many; i++) { var u = (i / (many - 1) - 0.5) * 2, a = (i * 0.38 + hash(i, seed, 1) * 0.3) % 1, side = 1 - Math.abs(u); l.push({ x: u * w * (many < 3 ? 0.17 : 0.32), w: w * (many < 3 ? 0.34 : 0.2 + 0.1 * side), h: h * (0.5 + 0.5 * side) * (0.84 + 0.2 * Math.sin(TAU * (t + a)) + 0.07 * Math.sin(TAU * (2 * t + a * 3))), a: a }); }
    for (y = 0; y <= H; y++) for (x = -R; x <= R; x++) for (i = 0; i < many; i++) {
      var q = l[i], s = y / q.h; if (s > 1) continue;
      if (Math.abs(x - q.x * (1 - s * 0.35) - w * 0.144 * Math.pow(s, 1.1) * Math.sin(TAU * (y / (h * 0.9) - t + q.a))) <= q.w * (s < 0.25 ? 0.8 + 0.8 * s : Math.pow((1 - s) / 0.75, 0.75)) + 0.25) { m[y * S + x + R] = 1; break; }
    }
    function at(x, y) { return x < -R || x > R || y > H ? 0 : m[y * S + x + R]; }
    for (y = H; y >= 0; y--) for (x = -R; x <= R; x++) if (at(x, y)) m[y * S + x + R] = Math.max(1, Math.min(at(x, y + 1) + 0.78, at(x - 1, y + 1) + 0.9, at(x + 1, y + 1) + 0.9));       // how deep inside the flame
    for (y = 0; y <= H; y++) { for (run = 0, x = -R; x <= R; x++) { i = y * S + x + R; run = m[i] ? run + 1 : 0; m[i] = Math.min(m[i], run); } for (run = 0, x = R; x >= -R; x--) { i = y * S + x + R; run = m[i] ? run + 1 : 0; m[i] = Math.min(m[i], run); } }
    for (y = 0; y <= H; y++) for (x = -R; x <= R; x++) if (m[y * S + x + R]) { d = (m[y * S + x + R] - 1) * k; px.set(cx + x, y0 - y, T[d < 0.5 ? (y > h * 0.62 || y < 1 ? 0 : 1) : d < 1.15 ? 1 : d < 2.5 ? 2 : d < 4.6 ? 3 : d < 7 ? 4 : 5]); }
    for (i = 0; i < (licks === undefined ? 2 : licks); i++) { d = (t + i / 2 + hash(i, seed, 5)) % 1; if (d > 0.62) continue; y = Math.round(h * (0.84 + d * 0.7)); x = Math.round(w * 0.16 * Math.sin(TAU * (y / h - t) + i * 2) + (hash(i, seed, 6) - 0.5) * w * 0.4); if (d < 0.2) px.set(cx + x, y0 - y, T[2]).set(cx + x, y0 - y + 1, T[1]).set(cx + x, y0 - y + 2, T[1]); else px.set(cx + x, y0 - y, T[d < 0.4 ? 1 : 0]); }
    return px;
  }
  G._.blaze = blaze;
  /* Round stones as they come out of a river, and the end of a log that looks at us. */
  var STONES = [['..1112..', '.1w12223', '11122233', '12222334', '22333344', '.334445.'], ['..112..', '.1w1223', '1112233', '1222334', '2233344', '.34445.'], ['.1112.', '1w1223', '112233', '122334', '.3444.'], ['..1122.', '.111223', '1w12233', '1122334', '1222334', '2333445', '.34455.'], ['.112..', '11223.', '122334', '.3344.']];
  var LOGEND = ['.ddd.', 'deEed', 'dEbed', 'deeec', '.dcc.'];
  /* Things that stand around: clay pots, baskets, a sack, a barrel, a crate. */
  var POT = ['...JttWV...', '..aJJtWWa..', '...JttWV...', '..JttttWV..', '.JJttttWWV.', 'JetttttWWVV', 'JJxtxtxWxVV', 'JttttttWWVV', '.JtttttWWV.', '.VttttWWVV.', '..VWWWWVV..'];
  var JAR = ['...VWWV...', '..JttWWV..', '..VVVVVV..', '...JtWV...', '.W.JtWV.V.', 'W.JttWWV.V', 'W.JttWWV.V', '.JJtttWWV.', '.JetttWWV.', '.JvXvXuvV.', '.JuvXvuuV.', '..JttWWV..', '..JttWWV..', '...tWWV...', '...VVVV...'];
  var BASKET = ['....rr.zz....', '..rrSrqzAy...', '.rSrrqzAzzyr.', 'erreqqyzyrSre', 'eEEeeeeeeeddc', '.dbedbedbecb.', '.bedbedbedbc.', '.dbedbedbecb.', '.bedbedbedba.', '..cdccdccbb..'];
  var CORN = BASKET.slice(4), FULL = { fruit: BASKET.slice(0, 4), grain: ['....vx.v.....', '..vxXvxvxv...', '.vxvxXvxvvxv.', 'evvxvvxvxvvue'], roots: ['...h.i...i...', '..hi.ih.ih...', '.ushiuisuust.', 'esuutsuuttuue'], nuts: ['.............', '....dcdc.....', '..dcedcdcb...', 'ecdcbdcecdbbe'], cloth: ['....nnmm.....', '..wwnnmmrrq..', '.w1wnmmlrrqq.', 'ew11nmmlrqqpe'] };
  var SACK = ['...E..e....', '...eEEd....', '....qq.....', '...EUed....', '..EUeeed...', '.EUUEeeedc.', '.EUEeeeedc.', 'EUEEeeeeddc', 'EUEeeeeeddc', 'EEeeeeeedcc', '.eeeeeeddc.', '..ddddcccc.'];
  var BARREL = ['..deeeeed..', '.eEbbbbbcc.', '.deccccbbc.', '4333333445I', 'edcdccdcbca', 'Edcdccdcbca', 'Edcdccdcbca', '4333333445I', 'edcdccdcbca', 'edcdccdcbca', '4333333445I', '.dcdccbcba.', '..bbbbbaa..'];
  var CRATE = ['.EEEEEEEEEEEE.', 'eeeeeeeeeeeeed', 'EdddddddddddEc', 'EEeeeeeeeeeEdb', 'EddccccccccEdb', 'EdcedcccccbEdb', 'EdbbedbbbbbEdb', 'EdcccedccccEdb', 'EdccccedcccEdb', 'EdbbbbbedbbEdb', 'EEeeeeeeeeeEdb', 'dddddddddddddb', '.cbbbbbbbbbbb.'];
  var BUCKET = ['.4444.', '4....I', 'eEEEed', 'bllmlb', 'edcdcb', '43334I', 'edcdcb', '.dccb.'];
  /* One leaf from its stalk at (x, y): turn 0 points up, 0.25 to the right; len long, wide at its widest; one half in the light, one in the shade, a rib between them. tones: rib, light, plain, dark. */
  function blade(px, x, y, turn, len, wide, tones) {
    var a = turn * 6.2832, dx = Math.sin(a), dy = -Math.cos(a), R = Math.ceil(len) + 1; tones = tones || 'jihg';
    for (var v = Math.floor(y - R); v <= y + R; v++) for (var u = Math.floor(x - R); u <= x + R; u++) {
      var s = ((u - x) * dx + (v - y) * dy) / len, t = (u - x) * -dy + (v - y) * dx, half = wide * Math.sin(Math.PI * Math.pow(G.clamp(s, 0.02, 0.98), 0.75)); if (s < 0 || s > 1 || Math.abs(t) > half + 0.15) continue;
      var up = (t < 0 ? 1 : -1) * (dx * 0.95 - dy * 0.2 > 0 ? 1 : -1) * (Math.abs(dx) + 0.3 > 0 ? 1 : 1), rib = Math.abs(t) < 0.5; px.set(u, v, rib ? tones[s > 0.86 ? 1 : 0] : Math.abs(t) > half - 0.8 && up < 0 ? tones[3] : up > 0 ? tones[1] : tones[2]);
    }
    return px;
  }
  /* The green of leaves somebody picked, for every season: fresh, deep, gold, brown. n: one leaf's own lot. */
  function leafy(season, n) { return season === 3 ? (n < 0.5 ? 'edcb' : 'dcba') : season === 2 ? (n < 0.3 ? 'jihg' : n < 0.65 ? 'Xxvt' : 'xvuW') : season === 0 ? (n < 0.6 ? 'jjih' : 'jihg') : n < 0.62 ? 'jihg' : 'ihhg'; }
  /* A frond of fern from its root: turn as above, bend: how far it curls over. */
  function fern(px, x, y, turn, len, bend, tones) {
    var a = turn * 6.2832, i, j, n = Math.round(len * 1.4), b, w, c, d;
    for (i = 0; i <= n; i++) { b = a + bend * i / n; c = Math.cos(b); d = Math.sin(b); x += d / 1.4; y -= c / 1.4; w = 3.4 * Math.sin(Math.PI * Math.min(1, 0.16 + i / n * 0.84)) * (i % 3 === 2 ? 0.45 : 1); for (j = 0.6; j <= w; j += 0.6) { px.set(x - c * j + d * j * 0.7, y - d * j - c * j * 0.7, tones[j > w - 1 ? 1 : 2]); px.set(x + c * j + d * j * 0.7, y + d * j - c * j * 0.7, tones[j > w - 1 ? 2 : 3]); } px.set(x, y, tones[0]); }
    return px;
  }
  /* A cone of straw laid in rings, in the hand of px.thatch: its tip at (cx, y0), the eaves rx wide at y1 and hanging ry lower in the middle. dark: how many steps darker all of it is. inside(x, y): only there. */
  function straws(px, cx, y0, y1, rx, ry, rings, seed, o) {
    o = o || {}; var ramp = o.ramp || 'abcdeE', x, y, t, s, c, i, step, ring, u, below, left, a, b;
    for (y = y0; y <= y1 + ry + 3; y++) for (x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      for (t = (y - y0) / (y1 - y0 + ry), i = 0; i < 8; i++) { s = G.clamp((x - cx) / (Math.max(t, 0.02) * rx), -1, 1); c = Math.sqrt(1 - s * s); t = (y - y0) / (y1 - y0 + ry * c); }       // how far down the cone, how far around it
      if (Math.abs(x - cx) > t * rx + 0.6 || (o.inside && !o.inside(x, y))) continue;
      step = (y1 - y0 + ry * c) / rings; ring = Math.min(rings - 1, Math.floor(t * rings)); u = Math.floor((Math.asin(s) / Math.PI + 0.5) * Math.PI * rx * (ring + 0.8) / rings / 1.3);
      below = (t * rings - ring) * step; left = step - below + Math.round(hash(u >> 1, ring, seed) * 2 + hash(u, ring, seed + 4)) - 2;
      if (left < 0) { if (ring === rings - 1) continue; ring++; below = -left; left = step; }
      a = hash(u, ring, seed + 1); b = hash(u, y >> 1, seed + 9); i = a < 0.28 ? 2 : a > 0.72 ? 4 : 3;
      if (ring && below < 1.1) i = a < 0.5 ? 0 : 1; else if (ring && below < 2.1) i = Math.max(1, i - 1); else if (left < 1.2) i++; else if (left < 3.4 && b > 0.76) i++; else if (below < 4 && b < 0.2) i--;
      px.set(x, y, ramp[G.clamp(i - (s > 0.86 ? 2 : s > 0.36 ? 1 : 0), 0, 5)]);
    }
    return px;
  }
  /* Snow on such a cone: thick, its edge round, thinner on the side away from the light. */
  function whitecone(px, cx, y0, y1, rx, ry, seed) {
    for (var x = Math.floor(cx - rx); x <= cx + rx; x++) { var s = (x - cx) / rx, top = y0 + Math.abs(s) * (y1 - y0), end = y1 + ry * Math.sqrt(Math.max(0, 1 - s * s)) - 4 - Math.round(G._.brush.noise(x / 4, 1, seed) * 6); for (var y = Math.floor(top) - 1; y <= end; y++) if (px.get(x, y) !== '.') { var n = G._.brush.noise(x / 6, y / 7, seed + 2), r = (x - cx) / Math.max(4, (y - y0) * rx / (y1 - y0)); px.set(x, y, y > end - 1 ? '2' : y > end - 2 ? 'O' : r > 0.55 ? (n > 0.5 ? '2' : '1') : n > 0.62 || r > 0.3 ? '1' : n < 0.22 ? 'O' : 'w'); } }
    return px;
  }
  /* The round wall of a hut: light(-1 to 1 around it, row) gives the letter; its foot hangs ry lower in the middle. */
  function drum(px, cx, y0, y1, rx, ry, light) { for (var x = Math.ceil(cx - rx); x <= cx + rx; x++) { var s = (x - cx) / rx, foot = Math.round(y1 + ry * Math.sqrt(Math.max(0, 1 - s * s))); for (var y = y0; y <= foot; y++) { var c = light(s, y, foot - y, x); if (c) px.set(x, y, c); } } return px; }


  /* ---- the shared pile: a leaf with a few sticks in the first days, a tidy store under an awning in the end ---- */
  var AWNING = [['r', 'q', 'p', 'w', '1', '2'], ['n', 'm', 'l', 'w', '1', '2'], ['v', 'u', 't', 'U', 'Y', 'Z'], ['F', 'D', 'f', 'w', '1', '2']];
  function basket(px, x, y, what) { lay(px, function (p) { p.stamp(x, y - 10, FULL[what].concat(CORN)); }); }
  G.defBuild('stock', { sw: 44, sh: 46, line: false, snow: false, draw: function (px, o) {
    var s = o.season, st = o.state, n = kind(o), winter = s === 3, i, x, y;
    function put(rows, x, foot) { lay(px, function (p) { p.stamp(x, foot - rows.length, rows); if (winter) p.snow(1); }); }
    if (st < 2) {                                                      // two great round leaves keep things off the ground
      [[29, 38.4, 13, 5.4, s === 2 ? 'Xxvut' : 'jhhgf'], [14.5, 38, 13.4, 6, 'ihgff']].forEach(function (q, k) { lay(px, function (p) {
        var c = s === 3 ? 'edcba' : q[4]; for (y = 30; y < 46; y++) for (x = 1; x < 44; x++) { var u = (x - q[0]) / q[2], v = (y - q[1]) / q[3], d = Math.hypot(u, v), a = Math.atan2(v, u) / 6.2832 * 9 + 0.3 + k * 0.4, w = Math.abs(a - Math.round(a)); if (d > 1 - 0.09 * Math.pow(1 - 2 * w, 2) || (k && Math.abs(v) < 0.09 && u < -0.2) || (!k && Math.abs(v) < 0.09 && u > 0.3)) continue; p.set(x, y, w * d < 0.09 && d > 0.12 ? c[1] : d > 0.84 ? (u * 0.6 + v < -0.2 ? c[1] : c[3]) : u * 0.5 + v > 0.42 ? c[3] : c[2]); } if (winter) p.snow(1);
      }); });
      px.shadeOval(21, 38, st ? 16 : 10, 2.4);
    } else lay(px, function (p) {                                      // a mat of reeds, then a floor of boards on stones
      if (st === 2) for (y = 35; y < 45; y++) for (x = 2; x < 42; x++) p.set(x, y, x % 8 === 4 ? 'c' : (y + (x / 8 | 0)) % 2 ? 'e' : hash(x >> 2, y, 4) < 0.3 ? 'd' : 'E');
      else { p.planks(2, 33, 40, 9, { size: 3, dir: 'h', seed: 5 }).rect(2, 42, 40, 1, 'b').rect(2, 43, 40, 1, 'a'); [4, 20, 36].forEach(function (x) { p.rect(x, 42, 5, 3, '3').rect(x, 42, 5, 1, '1').rect(x + 4, 43, 1, 2, '5'); }); }
    });
    if (st === 0) {
      lay(px, function (p) { p.limb([[9, 38], [22, 33]], 2, 'dcb').limb([[8, 34], [21, 39]], 2, 'edb').limb([[12, 40], [25, 37]], 2, 'dcb').set(16, 33, 'i').set(17, 32, 'h'); });
      lay(px, function (p) { p.stamp(25, 33, ['...b....', '..ri.zz.', '.rSrzAzy', 'rrrqzzzy', 'rrqq.yy.', '.qq.....']).stamp(31, 38, ['.dc.', 'dedb', '.cb.']); });
    } else if (st === 1) {
      lay(px, function (p) { for (i = 0; i < 9; i++) p.limb([[22 + hash(i, 1, 6) * 3, 38 - i], [36 + hash(i, 2, 6) * 4, 39 - i + hash(i, 3, 6) * 2]], 2, ['dcb', 'edb', 'cba'][i % 3]); p.rect(29, 30, 1, 9, 'E').rect(30, 30, 1, 9, 'd'); });
      basket(px, 6, 40, ['fruit', 'nuts', 'roots', 'fruit'][n]); lay(px, function (p) { p.stamp(20, 37, STONES[2]).stamp(25, 39, STONES[4]); }); lay(px, function (p) { p.stamp(33, 38, ['..hh.', '.zAz.', 'zAzzy', '.zyy.']); });
    } else if (st === 2) {
      lay(px, function (p) { [[2, 32], [8, 32], [14, 32], [5, 27], [11, 27], [8, 22]].forEach(function (q) { p.stamp(q[0], q[1], LOGEND); }); if (winter) p.snow(1); });
      put(JAR, 21, 37); put(POT, 30, 37); basket(px, 5, 44, ['fruit', 'roots', 'grain', 'fruit'][n]); basket(px, 19, 44, ['grain', 'fruit', 'nuts', 'roots'][n]); lay(px, function (p) { p.stamp(33, 38, STONES[1]); });
    } else {                                                          // the store: posts and beam, a shelf at the back, what is needed most in front
      px.rect(4, 14, 36, 20, 'k'); px.planks(5, 14, 34, 20, { size: 4, ramp: 'kaab', seed: 9 }); px.shade(5, 14, 34, 5);
      lay(px, function (p) { p.rect(4, 24, 36, 1, 'd').rect(4, 25, 36, 1, 'b'); }); [[6, 'J'], [13, 'P'], [20, 'S'], [28, 'P'], [34, 'J']].forEach(function (q, i) { lay(px, function (p) { p.stamp(q[0], 24 - 7, q[1] === 'J' ? ['.WV.', 'JtWV', 'JtWV', 'eXvV', 'JtWV', '.tW.', '.VV.'] : q[1] === 'P' ? ['......', '.JtWV.', '..VV..', '.JtWV.', 'JttWWV', 'JtxxWV', '.tWWV.'] : ['.......', '..EUe..', '..rrq..', '.EUeed.', 'EUeeedc', 'EEeeedc', '.eeedc.']); }); });
      put(CRATE, 4, 38); put(SACK, 17, 38); put(BARREL, 28, 38); basket(px, 2, 44, ['fruit', 'roots', 'grain', 'cloth'][n]); basket(px, 15, 45, ['grain', 'fruit', 'nuts', 'roots'][n]); basket(px, 28, 44, ['roots', 'cloth', 'fruit', 'grain'][n]);
      lay(px, function (p) { [2, 40].forEach(function (x) { p.rect(x, 12, 2, 32, 'd').rect(x + 1, 12, 1, 32, 'b').set(x, 26, 'a').set(x + 1, 36, 'a'); }); });
      lay(px, function (p) { awning(p, 0, 3, 0, n, winter); }); px.shade(4, 17, 36, 2);
    }
    if (!winter) { px.tuft(3, 44, 0, 0.6); if (st < 3) px.tuft(39, 44, 0, 0.7); }
  }, parts: [
    { x: 0, y: 3, w: 44, h: 18, n: 8, ms: 190, draw: function (px, f, o) { if (o.state === 3) lay(px, function (p) { awning(p, 0, 0, f, kind(o), o.season === 3); }); } },
    /* a mouse that lives off it, or, in the first days, a finch that takes its share */
    { x: 2, y: 30, w: 40, h: 16, n: 24, ms: 170, when: function (q) { return !q.night; }, draw: function (px, f, o) {
      if (o.state === 0) { var up = [0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0][f], x = f < 12 ? 4 : 6; lay(px, function (p) { p.stamp(x, 6 + (f === 12 ? -2 : 0), up ? ROBIN[1] : ROBIN[0]); if (kind(o) % 2) p.swap({ u: 'x', v: 't', c: 'h', b: 'g' }); }); return; }
      if (f > 15) return; var run = f < 3 ? f * 3 : f < 7 ? 9 : f < 10 ? 9 + (f - 6) * 3 : f < 13 ? 18 : 18 + (f - 12) * 3, up2 = f > 3 && f < 7 || f > 10 && f < 13; lay(px, function (p) { if (o.state === 3) p.rect(0, 0, 0, 0, '.'); p.stamp(run, up2 ? 10 : 12, up2 ? ['.C..', '3w3.', 'C23.', '.223', '.2.2'] : ['...C..', 'C2232.', '.2.2.2']); }); } }
  ] });
  /* Cloth in stripes over the store, seen from above, with a scalloped edge that lifts in the wind. */
  function awning(px, x0, y0, f, n, winter) {
    var c = AWNING[n], x, y; for (x = 0; x < 42; x++) { var top = Math.round(Math.max(0, 6 - x) * 0.4 + Math.max(0, x - 35) * 0.4), i = Math.floor(x / 6) % 2 * 3, k = x % 6, by = Math.round(0.9 * Math.sin((f / 8 - x / 21) * 6.2832)), drop = 13 + by + (k === 0 || k === 5 ? -1 : k > 1 && k < 4 ? 1 : 0); for (y = top; y < drop; y++) { var t = y < 9 ? (y < 2 ? 0 : k === 5 ? 1 : 0) : y === 9 ? 2 : k > 3 ? 2 : 1; if (x > 35) t = Math.min(2, t + 1); px.set(x0 + 1 + x, y0 + y, winter && y < 7 + G._.brush.noise(x / 4, 2, 8) * 3 ? (y > 7 ? 'O' : x > 35 ? '1' : 'w') : c[i + t]); } }
    return px;
  }

  /* The first bed: a nest of leaves and fern around two hollows of dry grass. Whoever sleeps lies in full view, their feet three rows above the lower edge: the middle stays free. */
  G.defBuild('leaf_bed', { sw: 44, sh: 34, line: false, snow: false, draw: function (px, o) {
    var s = o.season, n = kind(o), i, x, y, a, l = [], straw = new G.Px(44, 34);
    for (i = 0; i < 22; i++) { a = i / 22; l.push([21.5 + Math.sin(a * 6.2832) * (12 + hash(i, n, 4)), 17 - Math.cos(a * 6.2832) * (6.8 + hash(i, n, 5)), a + (hash(i, n, 1) - 0.5) * 0.07, 6.3 + hash(i, n, 2) * 1.3 - Math.abs(Math.cos(a * 6.2832)) * 0.6, 2.4 + hash(i, n, 3) * 0.6, hash(i, n, 6)]); }
    l.sort(function (p, q) { return p[1] - q[1]; }).forEach(function (q, k) { lay(px, function (p) { if (k % 5 === 2) fern(p, q[0], q[1], q[2], 9, (q[2] < 0.5 ? 1 : -1) * 0.7, leafy(s, 0.8 * q[5])); else blade(p, q[0], q[1], q[2], q[3], q[4], leafy(s, q[5])); if (s === 3 && q[1] < 20) p.snow(1); }); });
    /* dry grass, laid round and round and crossing, a little pressed down where two people lie */
    straw.oval(21.5, 17, 14.4, 8.8, 'e');
    for (i = 0; i < 84; i++) {
      a = hash(i, n, 14) * 6.2832; var r = 0.96 * Math.sqrt(hash(i, n, 15)), way = Math.atan2(Math.cos(a) * 0.62, -Math.sin(a)) + (hash(i, n, 16) - 0.5) * 0.9, len = 2.4 + hash(i, n, 18) * 2.6; x = 21.5 + Math.cos(a) * r * 14; y = 17 + Math.sin(a) * r * 8.4;
      straw.line(x - Math.cos(way) * len, y - Math.sin(way) * len * 0.8, x + Math.cos(way) * len, y + Math.sin(way) * len * 0.8, i < 30 ? 'd' : i < 42 ? 'c' : i < 58 ? 'd' : 'E');
    }
    for (y = 6; y < 28; y++) for (x = 5; x < 39; x++) { var d = Math.hypot((x - 21.5) / 14.4, (y - 17) / 8.8), h = Math.min(Math.hypot((x - 13.8) / 6, (y - 17.5) / 7.4), Math.hypot((x - 29.6) / 6, (y - 17.5) / 7.4)); if ((d > 0.76 && y < 15) || (h > 0.84 && h < 1.08 && y > 11 && (x < 14 || (x > 20 && x < 30)))) straw.shadeAt(x, y); }
    px.blit(straw, 0, 0);
    l.filter(function (q) { return q[1] > 20; }).forEach(function (q, k) { if (k % 2) lay(px, function (p) { blade(p, q[0] - (q[0] - 21.5) * 0.1, q[1] + 1, q[2], 5.6, q[4] - 0.4, leafy(s, q[5] * 0.7)); }); });
    if (s < 2) [[5, 10], [36, 9], [34, 24]].slice(0, s ? 2 : 3).forEach(function (f, i) { var c = ['w', 'C', 'B', 'x'][(n + i) % 4]; px.stamp(f[0], f[1], ['.' + c + '.', c + 'v' + c, '.' + c + '.']); });
  }, parts: [
    /* a few tips that tremble, and a beetle that walks along the edge when it is warm */
    { x: 0, y: 0, w: 44, h: 34, n: 8, ms: 230, draw: function (px, f, o) { var by = [0, 0.012, 0.026, 0.03, 0.018, 0.004, -0.008, -0.006][f]; [[9, 9, 0.86], [34, 9, 0.12], [8, 23, 0.7], [36, 23, 0.3]].forEach(function (q, i) { lay(px, function (p) { blade(p, q[0], q[1], q[2] + by * (i % 2 ? 1 : -1), 6.4, 2, leafy(o.season, i * 0.24)); }); }); } },
    { x: 8, y: 24, w: 28, h: 6, n: 16, ms: 320, when: function (q) { return !q.night && q.season !== 3; }, draw: function (px, f) { var x = f < 8 ? 2 + f * 3 : 23 - (f - 8) * 3, y = 3 - Math.round(2 * Math.abs(x - 13) / 11); px.set(x, y, 'r').set(x + 1, y, f % 2 ? 'q' : 'r').set(f < 8 ? x + 2 : x - 1, y, 'k'); } }
  ] });

  /* The campfire. state (G._.fireLook in js/49-fire.js): 0 it burns, 3 it burns low, with little wood left, 2 only embers that breathe under the ash, 1 cold ash. */
  G.defBuild('campfire', { sw: 28, sh: 42, frames: 8, ms: 110, line: false, snow: false, lights: [[14, 28, 3]], smoke: [14, 14], draw: function (px, o) {
    var cold = o.state === 1, low = o.state === 3, red = o.state === 2, f = o.frame + 2, n = kind(o), set = n % 2 ? [[4, 5, 24], [2, 11, 22], [4, 17, 24], [3, 0, 27], [1, 20, 26]] : [[2, 4, 23], [4, 11, 22], [2, 17, 23], [1, 1, 27], [3, 20, 27]];
    function ring(l) { l.forEach(function (q) { lay(px, function (p) { p.stamp(q[1], q[2], STONES[q[0]]); if (cold && o.season === 3) p.snow(1); }); }); }
    function logs(from) {                                              // two logs that lie with their thick ends outside, and burn where they meet
      lay(px, function (p) { p.limb([[22, 34], [22 - from, 34 - from * 0.62]], 5, 'cba').limb([[5, 34], [5 + from, 34 - from * 0.62]], 5, 'dcb').stamp(20, 32, LOGEND).stamp(3, 32, LOGEND); if (cold && o.season === 3) p.snow(1); });
    }
    px.oval(13.5, 31, 10, 6, 'a'); ring(set);
    for (var y = 27; y <= 35; y++) for (var x = 6; x <= 21; x++) {     // embers that breathe, or pale ash
      var d = (x - 13.5) * (x - 13.5) / 62 + (y - 31) * (y - 31) / 17, p = hash(x, y, 3); if (d > 1) continue;
      if (red && hash(x >> 1, y, 6) < 0.34 + d * 0.3) { px.set(x, y, '55443'[G.clamp(Math.floor((1 - d) * 3 + p * 2.4), 0, 4)]); continue; }          // ash has begun to cover them
      px.set(x, y, cold ? '554332221w'[G.clamp(Math.floor((1 - d) * 7 + p * 3.4 - (y < 29 ? 2 : 0)), 0, 9)] : 'apqruvxx'[G.clamp(Math.floor((1 - d) * (red ? 2.6 : 3.4) + p * (red ? 1.8 : 2.2) + (red ? 0.9 : 0.5) * Math.sin((f / 8 + p) * 6.283)), 0, 7)]);
    }
    if (cold) { px.line(9, 31, 16, 28, '5').line(9, 32, 16, 29, 'k').line(12, 30, 18, 32, 'I').line(12, 31, 18, 33, 'k').set(16, 28, '4').set(18, 27, 'k').set(17, 28, 'k'); logs(4); for (y = 27; y < 36; y++) for (x = 9; x <= 18; x++) px.set(x, y, { a: 'k', b: 'k', c: 'I', d: '4' }[px.get(x, y)] || px.get(x, y)); ring([[0, 6, 35], [1, 14, 35]]); return; }
    if (red) {                                                          // what is left of the logs: black, with a red edge that goes and comes
      px.glow(13.5, 31, 5); logs(4); for (y = 27; y < 36; y++) for (x = 9; x <= 18; x++) px.set(x, y, { a: 'k', b: 'k', c: 'a', d: 'p' }[px.get(x, y)] || px.get(x, y)); [[9, 32], [11, 31], [12, 33], [15, 31], [16, 33], [18, 32], [13, 30], [14, 34]].forEach(function (q, i) { px.set(q[0], q[1], 'kpqruvrq'[(i * 3 + f) % 8]); }); ring([[0, 6, 35], [1, 14, 35]]); return;
    }
    if (low) { px.glow(13.5, 30, 6); logs(9); blaze(px, 13.5, 31, 9, 11, f, 8, 3 + n, 1); logs(6); [[12, 30], [13, 31], [15, 30], [16, 31], [11, 31], [14, 31]].forEach(function (q, i) { px.set(q[0], q[1], 'karqkvkr'[(i * 3 + (f >> 1)) % 8]); }); blaze(px, 14.5, 33, 5, 5, f + 3, 8, 7, 0, 'uuvxXw'); ring([[0, 6, 35], [1, 14, 35]]); px.lit(10, 35, 7, 1, 1, '12'); return; }
    px.glow(13.5, 28, 7.5); logs(12); blaze(px, 13.5, 31, 15, 23, f, 8, 3 + n); logs(6);
    [[12, 29], [11, 30], [13, 30], [15, 29], [16, 30], [14, 31], [12, 31], [10, 31], [17, 31], [13, 28], [14, 28]].forEach(function (q, i) { px.set(q[0], q[1], 'kaurkavkru'[(i * 3 + (f >> 1)) % 10]); });
    blaze(px, 13.5, 33, 8, 9, f + 3, 8, 7, 0, 'uuvxXw'); ring([[0, 6, 35], [1, 14, 35]]); px.lit(9, 35, 9, 1, 1, '12');
  }, parts: [
    /* sparks that go up, and from a fire that went out one last thread of smoke */
    { x: 4, y: 0, w: 20, h: 28, n: 12, ms: 100, draw: function (px, f, o) { if (o.state === 1 || o.state === 2) { px.steam(9, 26, o.state === 1 ? 17 : 13, f, 12, 2); return; } for (var i = 0; i < (o.state ? 2 : 4); i++) { var a = (f / 12 + i * 0.27) % 1, x = 9 + (i - 1.5) * 2.2 + Math.sin(a * 7 + i * 2) * 2.6 * a, y = 20 - a * 20; if (a < 0.86) px.set(x, y, a < 0.3 ? 'x' : a < 0.6 ? 'v' : 'u'); } } }
  ] });

  /* The lean-to: poles that lean on a ridge between two forked posts, leaves, bark or hides over them, and the open side toward us, where people sleep in full view on a fur (their feet five rows above the lower edge, one a quarter from the left, one a quarter from the right). */
  G.defBuild('lean_to', { sw: 46, sh: 58, line: false, snow: false, lights: [[22, 40, 2.2]], smoke: [22, 8], draw: function (px, o) {
    var s = o.season, n = kind(o), winter = s === 3, B = G._.brush, x, y, i, r, q;
    /* inside: poles that come down to the ground behind, light between them; the floor widens toward us */
    px.poly([[4, 24], [40, 24], [40, 54], [4, 54]], 'k').poly([[6, 24], [38, 24], [35, 41], [9, 41]], 'f'); for (i = 0; i < 9; i++) { x = 7 + i * 3.8; r = 10 + i * 3.1; px.line(x, 24, r, 40, i % 3 === 1 ? 'c' : 'b').line(x + 1, 24, r + 1, 40, 'a').line(x + 2, 24, r + 2, 40, 'k'); if (hash(i, n, 2) < 0.6) { q = 0.4 + hash(i, n, 3) * 0.5; px.set(x - 1 + (r - x) * q, 24 + 16 * q, winter ? '1' : 'i').set(x - 1 + (r - x) * q, 25 + 16 * q, winter ? '2' : 'h'); } }
    for (y = 40; y <= 57; y++) for (x = 0; x < 46; x++) { var half = 13 + (y - 40) * 0.62 + (y > 54 ? (54 - y) * 2.4 : 0), g = B.noise(x / 4, y / 2, 5), e = half - Math.abs(x - 22.5) + (hash(x >> 1, y >> 1, 6) - 0.5) * 2; if (e < 0) continue; px.set(x, y, e < 1.3 && y > 48 ? 'T' : y < 42 ? 'a' : g > 0.7 ? 'P' : g < 0.24 ? 'T' : 'R'); }
    for (i = 0; i < 12; i++) { x = 7 + hash(i, n, 9) * 32; y = 43 + hash(i, n, 10) * 13; if (Math.abs(x - 22.5) > 10 || y > 54) blade(px, x, y, hash(i, n, 7), 4.4, 1.6, leafy(s, hash(i, n, 6))); }
    lay(px, function (p) { p.stamp(18, 39, ['.12...23.', '1223.2344', '2344.3445']); }); px.rect(21, 41, 4, 2, o.night ? 'u' : '4').rect(22, 41, 2, 1, o.night ? 'x' : '3'); if (o.night) px.glow(22, 37, 11);
    var fur = ['JtWV', '', 'w123', 'Eedc'][n], legs = [[-13, -4], [13, -4], [-15, 4], [15, 4], [0, -6.4]], rug = new G.Px(46, 58);      // the fur they lie on, or a mat of reeds
    if (n === 1) for (y = 45; y < 56; y++) for (x = 14 - Math.round((y - 45) * 0.6); x < 32 + Math.round((y - 45) * 0.6); x++) rug.set(x, y, x % 6 === 2 ? 'c' : (y + (x / 6 | 0)) % 2 ? 'e' : hash(x >> 2, y, 4) < 0.3 ? 'd' : 'E');
    else for (y = 41; y < 57; y++) for (x = 5; x < 41; x++) { var u = x - 22.5, v = y - 49.5, w = Math.min(u * u / 160 + v * v / 24, Math.min.apply(null, legs.map(function (l) { return Math.hypot((u - l[0]) / 3.6, (v - l[1]) / 1.6) + 0.2; }))) + (hash(x >> 1, y, 12 + n) - 0.5) * 0.24; if (w > 1) continue; r = hash((x + y) >> 2, y, 13); rug.set(x, y, fur[G.clamp((w > 0.74 ? (v < 0 ? 0 : 2) : v > 2.4 ? 2 : 1) + (r < 0.2 ? 1 : r > 0.78 ? -1 : 0), 0, 3)]); }
    for (y = 41; y < 57; y++) for (x = 4; x < 42; x++) if (rug.get(x, y) === '.' && rug.get(x, y - 1) !== '.') px.set(x, y, '@'); px.blit(rug, 0, 0);
    /* the posts: young trees with a fork at the top */
    [[4, 57], [38, 57]].forEach(function (a, k) { lay(px, function (p) { p.limb([[a[0] + 1, 25], [a[0] + (k ? 2 : 0), a[1] - 2]], 3, 'dcb').limb([[a[0] + 1, 25], [a[0] - 2, 19]], 2, 'dcb').limb([[a[0] + 1, 25], [a[0] + 4, 19]], 2, 'dcb').set(a[0] + 1, 36, 'a').set(a[0], 45, 'b').set(a[0] + 1, 46, 'a').set(a[0] - 2, 18, 'E').set(a[0] + 4, 18, 'E'); }); });
    /* the poles behind the ridge stick out above it */
    [[8, 5, 11, 20], [15, 3, 16, 20], [22, 5, 22, 20], [28, 2, 27, 20], [35, 5, 33, 20]].forEach(function (a, i) { lay(px, function (p) { p.limb([[a[0], a[1]], [a[2], a[3]]], 2, 'dcb').set(a[0], a[1] - 1, 'E'); }); });
    /* the cover */
    if (n === 3) lay(px, function (p) {                                // three hides, sewn together
      var hides = [['E', 'U', 'e', 'd', 'c'], ['d', 'e', 'c', 'b', 'b'], ['1', 'w', '2', '3', '4']];
      for (x = 2; x <= 43; x++) { var k = x < 15 ? 0 : x < 30 ? 1 : 2, h = hides[k], low = 26 + Math.round(2.4 * Math.sin(x * 0.42 + 1) + hash(x >> 1, 3, 4) * 2 + (x > 13 && x < 17 ? -3 : 0) + (x > 28 && x < 32 ? -3 : 0)), top = 9 + Math.round(1.5 * Math.sin(x * 0.3)); for (y = top; y <= low; y++) { r = B.noise(x / 3.4, y / 3.2, 21 + k); var c = y < top + 1 ? h[0] : r > 0.66 ? h[k === 1 ? 1 : 3] : r < 0.2 ? h[2] : h[k === 1 ? 0 : k ? 0 : 2]; if (y > low - 2) c = h[3]; if (x === 14 || x === 29) c = y % 3 ? 'a' : 'E'; p.set(x, y, c); } }
      for (x = 2; x <= 43; x++) for (y = 22; y < 24; y++) if (p.get(x, y) !== '.') p.shadeAt(x, y); if (winter) p.snow(4);
    });
    else for (r = 0; r < 4; r++) for (i = 0; i < 9 - r % 2; i++) {     // leaves like tiles, the upper ones over the lower ones: big ones, bark, pine
      x = 5 + i * 4.45 + (r % 2) * 2.2 + (hash(i, r, 31 + n) - 0.5) * 1.4; y = [20, 15.5, 11, 7][r] + hash(i, r, 32 + n) * 1.4; q = hash(i, r, 33 + n);
      lay(px, function (p) { if (n === 1) { var t = q < 0.4 ? 'dcba' : q < 0.8 ? 'edcb' : '3dca'; for (var v = 0; v < 8; v++) for (var u = -2; u < 4; u++) if (!(v === 7 && hash(u + i, r, 5) < 0.5)) p.set(x + u, y + v, t[u === -2 ? 0 : u === 3 ? 3 : v === 7 ? 2 : hash(u + i * 5, v >> 1, 6 + r) < 0.3 ? 2 : 1]); } else if (n === 2) fern(p, x, y - 3, 0.5 + (q - 0.5) * 0.16, 9, (q - 0.5) * 0.9, q < 0.5 ? 'jihg' : 'ihgf'); else blade(p, x, y - 1, 0.5 + (hash(i, r, 34) - 0.5) * 0.12, 9.6, 2.9, leafy(s, q)); if (winter && r > 1) p.snow(3); });
    }
    if (winter) for (x = 3; x <= 42; x++) { y = 8; while (y < 26 && px.get(x, y) === '.') y++; for (i = 0; i < 4 + B.noise(x / 4, 1, 7) * 5; i++) if (px.get(x, y + i) !== '.') px.set(x, y + i, x > 34 ? '1' : 'w'); px.set(x, y + i, 'O'); }
    /* the ridge, tied to the forks */
    lay(px, function (p) { p.rect(0, 23, 1, 2, 'E').rect(1, 22, 5, 1, 'd').rect(1, 23, 5, 1, 'c').rect(1, 24, 5, 1, 'b').rect(37, 22, 7, 1, 'd').rect(37, 23, 7, 1, 'c').rect(37, 24, 7, 1, 'b').rect(44, 23, 1, 2, 'E'); [[4, 21], [38, 21]].forEach(function (a) { p.rect(a[0], a[1], 1, 5, 'E').rect(a[0] + 2, a[1], 1, 5, 'e').rect(a[0] + 1, a[1] + 1, 1, 4, 'd'); }); });
    for (x = 6; x <= 37; x++) { y = 32; while (y > 20 && 'fkab'.includes(px.get(x, y))) y--; for (i = 1; i < 3; i++) px.shadeAt(x, y + i); }
    if (!winter) { px.tuft(3, 56, 0, 0.8).tuft(42, 56, 0, 0.7); }
  }, parts: [
    /* at night a little fire burns at the far end, between those who sleep */
    { x: 15, y: 28, w: 16, h: 15, n: 8, ms: 110, when: 'night', draw: function (px, f) { blaze(px, 7.5, 13, 6, 9, f, 8, 2, 1); } },
    /* a hide that hangs over the ridge and moves in the draft, and a string of shells and feathers */
    { x: 27, y: 18, w: 12, h: 21, n: 12, ms: 170, draw: function (px, f, o) { var t = f / 12 * 6.2832, n = kind(o), c = ['EUed', 'dcba', 'edcb', 'JtWV'][n], x, y; lay(px, function (p) { for (y = 0; y < 17; y++) { var by = Math.round(Math.pow(y / 16, 1.4) * (0.6 + 1.1 * Math.sin(t - y / 9))); for (x = 0; x < 8; x++) { if (y > 13 && hash(x, 2, 8 + n) < (y - 13) * 0.28) continue; var k = Math.sin(x * 1.1 - t + y * 0.12); p.set(2 + x + by, 1 + y, G._.brush.noise(x / 3, y / 4, 14 + n) > 0.62 && n !== 3 ? c[k > 0 ? 2 : 3] : n === 3 && (y === 10 || y === 12) ? 'E' : c[k > 0.55 ? 0 : k > -0.5 ? 1 : 2]); } } if (o.season === 3) p.rect(2, 1, 8, 1, 'w'); }); } },
    { x: 8, y: 24, w: 7, h: 14, n: 10, ms: 220, draw: function (px, f) { var by = [0, 1, 1, 0, 0, -1, -1, -1, 0, 0][f]; px.line(3, 0, 3 + Math.round(by / 2), 8, 'e'); lay(px, function (p) { p.stamp(2, 3, ['wS', 'Ss']).stamp(2 + by, 7, ['w1', '.2']).stamp(2 + by, 9, ['q.', 'rq', '.r', '.q']); }); } }
  ] });

  /* The round hut: clay on woven sticks, a cone of straw, a hood over the door that stands forward on two forked posts. */
  var CLAY = 'QPRT@';
  /* What is painted on the clay: a band with dots, a zigzag, hands. */
  var PAINTED = [function (i, d) { return d === 0 || d === 4 ? 'W' : d === 2 && i % 3 ? 'U' : d > 0 && d < 4 ? 't' : null; }, function (i, d) { return d === 5 || (d >= 0 && d < 4 && d === [3, 2, 1, 0, 1, 2][i % 6]) ? 'U' : null; }, function (i, d) { return ('.W.W..,.W.W.W,WWWWWW,WWWWW.,.WWWW.,..WW..'.split(',')[d] || '')[i % 9] === 'W' ? 'W' : null; }, function () { return null; }];
  /* The hide in the door, in four kinds (spotted, woven, linen, bearskin): how far it is drawn aside, 0 to 3. */
  function hide(px, x, y, w, h, open, night, n) {
    var i, j, c, wide = [w, Math.round(w * 0.74), Math.round(w * 0.46), 4][open], tones = ['EUed', 'JtWV', 'wUYZ', 'dcba'][n];
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) px.set(x + i, y + j, night ? (j < 3 ? 't' : j > h - 5 ? 'u' : i < 3 ? 'v' : 'x') : j < 3 ? 'k' : j > h - 5 ? 'b' : 'a');
    for (i = 0; i < wide; i++) {
      var end = h - 2 - (i % 6 < 2 ? 0 : 1) - Math.round(hash(i, 3, 8 + n) * 1.4) - (open && i > wide - 3 ? 2 : 0);
      for (j = 0; j < end; j++) {
        var in_ = open ? Math.round(1.6 * Math.sin(j / h * 3.1)) : 0, f = (i * (open ? 1.7 : 1) + (j > h * 0.55 ? 1 : 0)) % 7; if (i >= wide - in_ && i > 2) continue; c = f < 1 ? 1 : f < 4 ? 0 : f < 5.4 ? 2 : 3; if (n && f < 4) c = f < 1 ? 0 : 1;
        if (n === 0 && G._.brush.noise((x + i * 1.2) / 3.4 + 2, (j + 1) / 5, 33) > 0.6) c = f > 5.4 ? 'b' : f < 4 ? 'c' : 'b'; else if (n === 1 && (j === 5 || j === h - 8 || j === h - 6)) c = f > 4 ? 'd' : 'E'; else if (n === 1 && j === h - 7) c = i % 3 ? 'F' : 'E'; else if (n === 2 && j === h - 6) c = f > 4 ? 'm' : 'n'; else if (n === 3 && hash(i, j >> 1, 5) < 0.3) c = Math.min(3, c + 1);
        px.set(x + i, y + j, typeof c === 'string' ? c : tones[c]);
      }
    }
    for (i = 0; i < w; i += 4) px.set(x + i, y, 'E'); return px;
  }
  /* What hangs under the eaves to dry, and swings a little: herbs, fish, corn, a gourd. */
  var HUNG = [['.b.', 'gig', 'hih', 'ghg', '.C.'], ['.b.', '12.', '232', '.23', '2.3'], ['.b.', 'vxv', 'xvx', 'vxu', '.v.'], ['.b.', '.i.', 'jih', 'iih', '.h.']];
  /* A hen: standing, stretching, picking; she looks to the left. */
  var HEN = [['..r.......', '.rww....1.', 'vkww...ww1', '.rwwwwwww1', '..wwwwww1.', '..1wwww11.', '...1112...', '...v.v....', '..vv.vv...'], ['..........', '..........', '..r....11.', '.rww.www11', 'vkwwwwww1.', '..wwwww11.', '...1112...', '...v.v....', '..vv.vv...'], ['..........', '.......1..', '......www1', '...wwwwww1', '..wwwwww1.', '.wwwww11..', '.kw1112...', 'vr.v.v....', '..vv.vv...']];
  var BROWN = { w: 'd', 1: 'c', 2: 'b' }, ROBIN = [['..cc..', '.ckcc.', 'vuucc.', '.uuccb', '..1cbb', '..a.a.'], ['......', '..cc..', '.ckccb', 'vuuccb', '.u1cb.', '..a.a.']];
  G.defBuild('hut', { sw: 60, sh: 78, line: false, snow: false, lights: [[21, 62, 2.4], [38, 57, 1.5]], smoke: [29, 4], draw: function (px, o) {
    var n = kind(o), winter = o.season === 3, night = o.night, B = G._.brush, x, y, i;
    lay(px, function (p) {
      drum(p, 29.5, 38, 65, 21, 7, function (s, y, up, x) {
        var c = s < -0.9 ? 2 : s < -0.2 ? 0 : s < 0.32 ? 1 : s < 0.78 ? 2 : 3, d = 12 - up, g = B.noise(x / 5, y / 4, 11 + n), m = PAINTED[n](x + 5, d); if (up < 4) c++; if (g > 0.74) c++; else if (g < 0.2 && c) c--;
        return m && x > 31 ? (s > 0.55 ? { U: 'Y', W: 'V', t: 'W' }[m] : m) : CLAY[Math.min(4, c)];
      });
      if (n === 3) for (y = 0; y < 5; y++) for (x = 0; x < 7; x++) if (Math.abs(x - 3) + Math.abs(y - 2) < 5) p.set(38 + x, 62 + y, (x + (y & 1) * 2) % 4 < 2 ? (y % 2 ? 'b' : 'c') : 'a');      // where the clay fell off, the woven sticks
      for (i = 0; i < 9; i++) { x = 9 + i * 5; y = 65 + 7 * Math.sqrt(Math.max(0, 1 - Math.pow((x + 2 - 29.5) / 21, 2))); p.stamp(x, Math.round(y) - 2, [['.12.', '1233', '2344'], ['.11.', '1223', '3345']][i % 2]); }        // stones at its foot
      p.rect(33, 50, 9, 9, 'b').rect(34, 51, 7, 7, night ? 'x' : 'k').rect(34, 51, 7, 1, night ? 'u' : 'k').rect(37, 51, 1, 7, 'c').rect(33, 50, 9, 1, 'd').rect(33, 59, 9, 1, winter ? 'w' : 'e'); if (night) p.set(35, 52, 'w').set(36, 53, 'X').set(39, 52, 'X');
      for (x = 8; x <= 51; x++) for (y = 38; y < 44 + 6 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 29.5) / 21, 2))); y++) p.shadeAt(x, y); p.shade(27, 48, 6, 24);
    });
    lay(px, function (p) {
      straws(p, 29.5, 5, 38, 28.5, 7, 5, 4 + n, { ramp: ['abcdeE', 'aTcdeQ', 'abcdeE', 'aTRdeE'][n] });
      if (n === 3 && !winter) [[7, 35, 5], [10, 32, 4], [14, 37, 6], [21, 39, 3], [16, 29, 3], [40, 38, 5]].forEach(function (a) { p.rect(a[0], a[1], a[2], 1, 'i').rect(a[0] - 1, a[1] + 1, a[2] + 2, 1, 'h').rect(a[0], a[1] + 2, a[2] - 1, 1, 'g'); });
      if (winter) { whitecone(p, 29.5, 5, 38, 28.5, 7, 6 + n); for (i = 1; i < 4; i++) for (x = -20; x <= 20; x++) { var r = 28.5 * (i + 0.4) / 5, s = x / r; if (Math.abs(s) < 0.8 && hash(x >> 2, i, 5) < 0.62) { y = Math.round(5 + (33 + 7 * Math.sqrt(1 - s * s)) * (i + 0.4) / 5); if (p.get(29 + x, y) === 'w') p.set(29 + x, y, 'O'); } } }
    });
    lay(px, function (p) { p.stamp(25, 1, winter ? ['...w.w...', '..wwww1..', '...e1c...', '...qrp...', '..eEdcb..'] : ['...E..d..', '.e.eEd...', '...edc.d.', '...qrp...', '..eEdcb..']); });
    /* the hood: what stands forward, with its shadow on wall and roof */
    px.shadePoly([[22, 30], [34, 43], [34, 48], [30, 48]]);
    lay(px, function (p) { hide(p, 15, 48, 13, 26, 0, night, n); });
    lay(px, function (p) { p.rect(12, 46, 3, 30, 'c').rect(12, 46, 1, 30, 'd').rect(14, 46, 1, 30, 'b').rect(28, 46, 3, 30, 'c').rect(28, 46, 1, 30, 'd').rect(30, 46, 1, 30, 'a').set(13, 55, 'b').set(13, 66, 'b').set(29, 60, 'b').set(29, 70, 'b').rect(12, 56, 3, 1, 'E').rect(28, 56, 3, 1, 'E').rect(12, 57, 3, 1, 'd').rect(28, 57, 3, 1, 'd'); });
    lay(px, function (p) {
      for (x = 9; x <= 34; x++) { var top = 32 + Math.round(Math.abs(x - 21.5) * 0.92), right = x > 21; for (y = top; y < top + 9 + hash(x >> 1, 1, 7) * 2; y++) { i = y - top; var a = hash(x, y >> 2, 8 + n); p.set(x, y, winter && i < 5 + hash(x >> 2, 2, 9) * 2 ? (right ? (i < 2 ? 'w' : '1') : 'w') : 'abcdeE'[G.clamp((i < 1 ? 5 : i > 7 ? 4 : i === 4 ? 1 : i === 5 ? 2 : a < 0.3 ? 2 : a > 0.7 ? 4 : 3) - (right ? 1 : 0), 0, 5)]); } }
      for (x = 13; x <= 30; x++) p.set(x, 45, 'd').set(x, 46, 'c').set(x, 47, 'a');
    });
    px.shade(15, 48, 13, 3);
    /* what stands beside it */
    if (n === 0) lay(px, function (p) { p.stamp(47, 64, POT); }); if (n === 1) lay(px, function (p) { [[44, 71], [50, 71], [47, 66], [54, 72]].forEach(function (a) { p.stamp(a[0], a[1], LOGEND); }); if (winter) p.snow(1); });
    if (n === 2) lay(px, function (p) { p.stamp(45, 66, BASKET); }); if (n === 3) { lay(px, function (p) { p.stamp(46, 64, POT); p.rect(44, 75, 14, 1, 'k'); }); px.rect(46, 75, 11, 1, 'u').rect(48, 75, 3, 1, 'x').rect(54, 75, 2, 1, 'v'); }
    if (!winter) { px.tuft(8, 74, 0, 0.7); px.tuft(35, 76, 0, 0.6); }
  }, parts: [
    { x: 15, y: 48, w: 14, h: 26, n: 4, when: 'door', draw: function (px, f, o) { hide(px, 0, 0, 13, 26, f, o.night, kind(o)); px.shade(0, 0, 13, 3); } },
    { x: 34, y: 51, w: 7, h: 7, n: 10, ms: 300, when: 'home', draw: function (px, f, o) { if (o.night) px.pane(0, 0, 7, 7, true); px.somebody(0, 0, 7, 7, f, 10, o.night, 1).rect(3, 0, 1, 7, 'c'); } },
    { x: 42, y: 45, w: 12, h: 9, n: 10, ms: 210, draw: function (px, f, o) { var by = [0, 0, 1, 1, 1, 0, 0, 0, -1, 0][f], n = kind(o), i; for (i = 0; i < 2; i++) { var q = HUNG[(n + i) % 4]; lay(px, function (p) { p.stamp(1 + i * 5, 1 + (1 - i), q.slice(0, 2)).stamp(1 + i * 5 + (i ? -by : by), 3 + (1 - i), q.slice(2)); }); } } },
    /* by day a hen picks at the door, a robin sits on the firewood, or a pot simmers on a few embers */
    { x: 30, y: 60, w: 30, h: 18, n: 20, ms: 190, when: function (q) { return !q.night && q.season !== 3; }, draw: function (px, f, o) {
      var n = kind(o); if (n === 3) { px.steam(20, 4, 5, f % 10, 10, 1).steam(23, 3, 4, (f + 4) % 10, 10, 2); return; } if (n === 1) { lay(px, function (p) { p.stamp([18, 18, 18, 18, 18, 18, 17, 16, 16, 16, 16, 16, 16, 16, 16, 16, 17, 18, 18, 18][f], f === 6 || f === 16 ? -1 : 0, ROBIN[[0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0][f]]); }); return; }
      var x = [6, 6, 6, 5, 4, 3, 2, 2, 2, 2, 2, 2, 2, 2, 3, 4, 5, 6, 6, 6][f], k = [0, 0, 1, 1, 0, 1, 0, 2, 2, 0, 2, 2, 1, 0, 0, 1, 0, 0, 2, 2][f], hen = new G.Px(12, 11).stamp(1, 1, HEN[k]); if (n === 2) hen.swap(BROWN); px.blit((f > 13 && f < 18 ? hen.flip() : hen).contour(), x, 7);
    } }
  ] });

  /* ---- the brick house: one floor and a room under a wide roof, a dormer where bedding hangs out to air, a small roof over the door, a dog on the mat ---- */
  var BH = { roof: ['slate', 'tile', 'shingle', 'tile'], door: ['srq', 'HFD', 'onm', 'jih'], shutters: ['12Z', 'HFD', 'xvt', 'onm'], brick: ['aVWttJ', 'aVWttJ', 'aVWtJe', 'kaVWWt'], bed: [['p', 'q', 'r', 's', 'S'], ['l', 'm', 'n', 'o', 'O'], ['f', 'D', 'F', 'H', 'O'], ['b', 't', 'v', 'x', 'X']] };
  /* A gable that looks at us, its tip at (cx, y0), half wide on each side, with its two roof planes: the left one in the light. deep: rows of tiles one sees of them. */
  function gable(p, cx, y0, half, deep, ramp, slope, winter, seed) {
    for (var x = -half; x <= half; x++) { var top = y0 + Math.floor(Math.abs(x) * slope), left = x <= 0; for (var d = 0; d < deep + 3; d++) { var y = top - deep + d, r = hash((d + (Math.abs(x) >> 2) * 2) >> 2, Math.abs(x) >> 2, seed); p.set(cx + x, y, d >= deep ? (left ? 'Edb' : 'cba')[d - deep] : winter && d < deep - 1 - hash(x >> 1, 1, seed) * 2 ? (left ? 'w' : '1') : ramp[(left ? 3 : 1) + (Math.abs(x) % 4 === 3 ? 1 : 0) + (r > 0.7 ? 1 : 0) - (Math.abs(x) % 4 === 0 ? 1 : 0)]); } }
    return p;
  }
  var DOG = [['................', '...bb...........', '..dbbcdeeee.....', '.dkdbbdeeeeed...', 'kdddbbddeeeedd..', 'wwwddbdddeeeddd.', '.wwwdddddddddddc', '..ddww.ddwwddccc'], ['................', '................', '...bb.eeeee.....', '..dbbcdeeeeed...', '.dkdbbddeeeedd..', 'kdddbbdddeeeddd.', 'wwwwdddddddddddc', '..ddww.ddwwddccc'], ['..b...b.........', '..bdddb.........', '..dkdkd.........', '..ddddd..eee....', '..wwkwwdeeeeed..', '...wwwddeeeeedd.', '...dddddddddddd.', '..ddww.ddwwdddcc']];
  G.defBuild('brick_house', { sw: 60, sh: 78, line: false, snow: false, lights: [[17, 58, 2.4], [38, 60, 1.6], [17, 30, 1.4]], smoke: [41, 2], draw: function (px, o) {
    var n = kind(o), winter = o.season === 3, night = o.night, B = G._.brush, ramp = B.RAMP[BH.roof[n]], x, y, i;
    function L(y) { return 8 - Math.round((y - 11) * 7 / 32); } function R(y) { return 45 + Math.round((y - 11) * 7 / 32); } function roof(x, y) { return x >= L(y) && x <= R(y); }
    lay(px, function (p) {
      p.bricks(4, 42, 49, 70, 5 + n, BH.brick[n]); for (y = 42; y < 70; y += 6) [[4, 4], [46, 3]].forEach(function (q, k) { p.rect(q[0], y, q[1], 3, k ? '3' : '1').rect(q[0], y + 2, q[1], 1, k ? '5' : '3').rect(q[0] + (k ? -1 : 0), y + 3, q[1] - 1, 3, k ? '3' : '2').rect(q[0] + (k ? -1 : 0), y + 5, q[1] - 1, 1, k ? '5' : '4'); });      // corners of cut stone
      p.stones(3, 70, 50, 76, 4, 62).rect(3, 70, 48, 1, winter ? 'w' : '1');
      for (x = 8; x < 27; x++) p.set(x, 47, x % 3 ? 'J' : 'V').set(x, 48, x % 3 ? 't' : 'V').set(x, 49, 'V'); p.window(10, 50, 14, 15, { panes: 2, bars: 1, lit: night, frame: 'w12', shutters: BH.shutters[n], sill: false });
      if (winter) p.rect(9, 65, 16, 1, 'w').rect(9, 66, 16, 1, '2').rect(9, 67, 16, 1, '4'); else p.flowerbox(9, 65, 16, 21 + n, 0);
      p.door(32, 49, 13, 25, { ramp: BH.door[n], frame: 'w12', lit: night, arch: true, step: false }).shade(4, 44, 46, 4);
      p.rect(48, 44, 1, 26, '2').rect(49, 44, 1, 26, '4').rect(47, 52, 3, 1, '5').rect(47, 63, 3, 1, '5');
    });
    lay(px, function (p) { p.rect(29, 74, 19, 3, '2').rect(29, 74, 19, 1, winter ? 'w' : '1').rect(29, 76, 19, 1, '4').rect(47, 75, 1, 2, '4').set(36, 75, '3').set(42, 75, '3'); });
    lay(px, function (p) {
      p.tiles(1, 11, 52, 42, roof, ramp, 31 + n); for (x = 8; x <= 45; x++) p.set(x, 10, ramp[x % 6 ? 5 : 3]).set(x, 11, ramp[x % 6 ? 3 : 1]); for (y = 12; y <= 42; y++) p.set(L(y), y, ramp[4]).set(R(y), y, ramp[1]).set(R(y) - 1, y, ramp[2]);
      if (winter) p.snowed(1, 10, 52, 42, roof, 3 + n); else if (n === 2) [[3, 39, 5], [6, 36, 3], [44, 40, 5], [41, 38, 3]].forEach(function (q) { p.rect(q[0], q[1], q[2], 1, 'i').rect(q[0], q[1] + 1, q[2] + 1, 1, 'g'); });
      for (x = 1; x <= 52; x++) p.set(x, 43, winter ? '1' : '2').set(x, 44, '4');
      p.shadePoly([[17, 14], [30, 28], [30, 41], [26, 41]]); p.shadePoly([[45, 12], [51, 20], [45, 20]]);
    });
    lay(px, function (p) { p.rect(10, 24, 15, 16, n === 3 ? 'U' : BH.brick[n][3]); p.bricks(10, 24, 24, 39, 9, BH.brick[n]); p.window(12, 26, 11, 11, { panes: 2, lit: night, frame: 'w12', sill: false }).rect(11, 37, 13, 1, winter ? 'w' : '1').rect(11, 38, 13, 1, '3'); gable(p, 17, 17, 10, 6, ramp, 0.9, winter, 7); for (x = 8; x < 27; x++) for (y = 0; y < 2; y++) p.shadeAt(x, 20 + Math.floor(Math.abs(x - 17) * 0.9) + y); });
    lay(px, function (p) { p.bricks(37, 6, 45, 20, 3, BH.brick[n]); for (y = 6; y < 21; y++) p.shadeAt(44, y).shadeAt(45, y); p.rect(36, 4, 11, 2, '2').rect(36, 4, 11, 1, winter ? 'w' : '1').rect(45, 4, 2, 2, '4').rect(38, 2, 3, 2, 't').rect(42, 2, 3, 2, 'W').set(38, 2, 'J').rect(39, 2, 1, 1, 'k').rect(43, 2, 1, 1, 'k'); });
    px.shadePoly([[27, 48], [50, 48], [52, 51], [29, 51]]);
    lay(px, function (p) { gable(p, 38, 41, 11, 5, ramp, 0.55, winter, 17); for (x = -8; x <= 8; x++) for (y = 43 + Math.floor(Math.abs(x) * 0.55) + 1; y < 49; y++) p.set(38 + x, y, y > 46 ? (y === 47 ? 'w' : '2') : 'U'); p.rect(36, 44, 5, 1, 'Y').rect(28, 48, 2, 6, '1').rect(29, 48, 1, 7, '3').rect(47, 48, 2, 6, '2').rect(48, 48, 1, 7, '4'); });
    if (n % 2 === 0) lay(px, function (p) { p.stamp(48, 63, BARREL); p.rect(50, 64, 6, 1, winter ? 'O' : 'n').rect(51, 64, 2, 1, 'O'); }); else lay(px, function (p) { p.stamp(50, 70, ['.JttWV.', '.JttWV.', 'JJttWVV', '.JttWV.', '.ttWWV.', '..tWV..']); });
    if (!winter) { px.tuft(4, 76, 0, 0.7); px.posy(27, 75, B.rows([['.C.', 'CxC'], ['.w.', 'wvw'], ['.r.', 'rxr'], ['.A.', 'AxA']][n]), [[-2, 5], [2, 6]], 0); }
  }, parts: [
    G._.brush.doorPart(32, 49, 13, 25, function (o) { return { ramp: BH.door[kind(o)], frame: 'w12', arch: true, step: false }; }),
    { x: 11, y: 51, w: 12, h: 13, n: 16, ms: 280, when: 'home', draw: function (px, f, o) { px.somebody(0, 0, 12, 13, f, 16, o.night, 2).rect(6, 0, 1, 13, '1').rect(0, 6, 12, 1, '1'); } },
    /* bedding out of the window of the dormer, on dry warm days */
    { x: 10, y: 35, w: 18, h: 18, n: 12, ms: 190, when: function (q) { return !q.night && q.season !== 3; }, draw: function (px, f, o) { px.cloth(2, 2, Array(9).fill('aawwaaawwaaa').concat(['wwwwwwwwwwww', 'aawwaaawwaaa']), { a: BH.bed[kind(o)], w: ['3', '2', '1', 'w', 'w'] }, f, 12, 0.5); } },
    /* the dog sleeps by the door; now and then it looks who is coming */
    { x: 10, y: 66, w: 21, h: 12, n: 24, ms: 260, when: 'day', draw: function (px, f, o) { var k = f < 14 ? (f % 6 < 3 ? 0 : 1) : f < 21 ? 2 : 0, tail = k === 2 ? (f & 1) * 2 : 0; px.rect(1, 9, 19, 2, kind(o) % 2 ? 'W' : 'm').rect(1, 9, 19, 1, kind(o) % 2 ? 't' : 'n').rect(1, 11, 19, 1, 'k'); lay(px, function (p) { p.stamp(2, 1, DOG[k]).set(18, 7 - tail, 'd').set(18, 6 - tail, 'c'); if (kind(o) % 2) p.swap({ d: '1', e: 'w', c: '3' }); }); } },
    { x: 48, y: 57, w: 10, h: 15, n: 10, ms: 260, when: function (q) { return q.season !== 3; }, draw: function (px, f, o) { if (kind(o) % 2 === 0) return; var by = [0, 0, 0.6, 1, 1.4, 1, 0.6, 0, -0.6, 0][f]; px.line(5, 13, 5 + by, 4, 'h'); [[4, 10, -1], [6, 8, 1]].forEach(function (q) { px.set(q[0], q[1], 'h').set(q[0] + q[2], q[1] - 1, 'i').set(q[0] + q[2] * 2, q[1], 'g'); }); lay(px, function (p) { p.stamp(3 + Math.round(by), 1, ['.vxv.', 'vxxxv', 'xtabx', 'vxbxu', '.uvu.']); }); } }
  ] });

  /* The model for all houses (design/ART.md): a gabled front part that stands forward, a back part with the door, roofs with a whole plane to be seen, and five things that move. */
  var TH = { roof: ['tile', 'slate', 'tile', 'shingle'], door: ['HFD', 'srq', 'onm', 'xvt'], shutters: ['HFD', 'onm', 'jhg', 'srq'] };
  function gableEdge(x) { return 17 + Math.floor(1.5 * (x <= 17 ? 17 - x : x - 18)); }                 // the front edge of the gable above column x
  G.defBuild('timber_house', { sw: 60, sh: 82, snow: false, lights: [[17, 62, 2.6], [46, 42, 2]], smoke: [46, 3], draw: function (px, o) {
    var n = kind(o), winter = o.season === 3, B = G._.brush, ramp = B.RAMP[TH.roof[n]], yF = gableEdge, x, y, d;
    /* the back part: wall, door, a window under its own eaves */
    px.rect(32, 35, 24, 41, 'U').post(32, 35, 69, 2).post(38, 38, 46, 2).post(54, 35, 69, 2).post(38, 49, 69, 2).rail(32, 55, 46, 3);
    px.window(41, 37, 11, 9, { panes: 2, lit: o.night, sill: false }).rect(40, 45, 13, 1, 'e').stones(32, 70, 55, 75, 3, 51);
    px.door(40, 49, 13, 27, { ramp: TH.door[n], lit: o.night }).shade(32, 35, 24, 3);
    for (y = 35; y <= 75; y++) for (x = 31; x < 35 + (y - 35) / 12; x++) px.shadeAt(x, y);            // the shadow the front part throws on it
    /* the big roof behind */
    function right(y) { return 54 + Math.round((y - 8) * 4 / 26); }
    function big(x, y) { return x <= right(y) && (x > 34 || y < yF(x) - 9); }
    px.tiles(18, 8, 58, 34, big, ramp, 41); for (x = 18; x <= 54; x++) px.set(x, 8, ramp[x % 6 ? 4 : 2]).set(x, 9, ramp[x % 6 ? 3 : 1]);
    for (y = 10; y <= 34; y++) px.set(right(y), y, ramp[1]).set(right(y) - 1, y, ramp[2]);
    if (winter) px.snowed(18, 8, 58, 34, big, 3 + n);
    for (x = 35; x <= 58; x++) px.set(x, 35, winter ? '1' : 'c').set(x, 36, 'a');
    for (x = 19; x <= 38; x++) for (y = Math.max(8, yF(x) - 13); y < yF(x) - 9; y++) if (big(x, y) && y < 35) px.shadeAt(x, y);
    /* the front part: gable, first floor, ground floor */
    for (y = 21; y <= 47; y++) for (x = 4; x <= 31; x++) if (y > yF(x) + 3) px.set(x, y, 'U');
    px.rect(5, 48, 26, 33, 'U').post(17, 21, 30, 2).rail(9, 26, 31, 2).post(10, 33, 47, 2).post(24, 33, 47, 2).post(4, 41, 47, 2).post(30, 41, 47, 2);
    px.brace(8, 38, 5, 45).brace(27, 38, 30, 45);
    px.window(12, 33, 12, 12, { panes: 2, bars: 1, lit: o.night, sill: false }).rect(9, 45, 18, 1, 'e').rect(9, 46, 18, 1, 'b');
    for (x = 4; x <= 17; x++) px.shade(x, yF(x) + 4, 1, 3); for (x = 18; x <= 31; x++) px.shade(x, yF(x) + 4, 1, 1);
    px.stones(5, 75, 30, 80, 3, 53).rect(4, 73, 28, 1, '1').rect(4, 74, 28, 1, '3').post(5, 52, 72, 2).post(29, 52, 72, 2);
    px.window(10, 55, 15, 15, { panes: 2, bars: 1, lit: o.night, shutters: TH.shutters[n], sill: false }); if (winter) px.rect(9, 70, 17, 1, 'w').rect(9, 71, 17, 1, 'c').rect(9, 72, 17, 1, 'b'); else px.flowerbox(9, 70, 17, 11 + n, 0);
    px.rect(3, 48, 30, 4, 'b'); for (x = 3; x <= 32; x++) { px.set(x, 48, 'd').set(x, 51, 'a'); if ((x - 4) % 5 < 2) px.set(x, 49, 'd').set(x, 50, 'c'); } px.shade(5, 52, 26, 3);
    /* its roof: one plane in the light on the left, one in the shade on the right */
    for (x = 1; x <= 34; x++) for (d = 1; d <= 9; d++) {
      var left = x <= 17, s = left ? 17 - x : x - 18, c = Math.floor(s / 4), rs = s % 4, q = d + (c % 2) * 2, r = hash(Math.floor(q / 4), c, left ? 42 : 43);
      var i = left ? (rs === 0 ? 2 : q % 4 === 0 ? 3 : rs === 3 ? 5 : r > 0.35 ? 4 : 3) : rs === 0 ? 0 : q % 4 === 0 ? 1 : rs === 3 ? 3 : r < 0.25 ? 1 : 2; px.set(x, yF(x) - d, ramp[i]);
      if (winter && d > 1 + hash(x >> 1, 4, n) * 3) px.set(x, yF(x) - d, left ? (d === 9 ? 'O' : 'w') : d < 4 ? '2' : '1');
    }
    for (d = 0; d <= 9; d++) px.set(17, 17 - d, winter ? 'w' : d % 4 ? ramp[5] : ramp[3]).set(18, 17 - d, winter ? '1' : d % 4 ? ramp[3] : ramp[1]);
    for (x = 1; x <= 34; x++) for (d = 0; d < 4; d++) px.set(x, yF(x) + d, (x <= 17 ? 'Eeca' : 'dcba')[d]);
    /* the chimney and its shadow on the tiles */
    for (y = 10; y <= 19; y++) for (x = 50; x < 50 + (19 - y) / 2; x++) px.shadeAt(x, y);
    px.stones(42, 6, 49, 17, 3, 57); for (y = 6; y <= 17; y++) px.set(48, y, B.SHADE[px.get(48, y)] || '4').set(49, y, '5');
    px.rect(41, 3, 10, 3, '2').rect(41, 3, 10, 1, winter ? 'w' : '1').rect(49, 3, 2, 3, '4').rect(43, 3, 6, 1, 'I').rect(42, 6, 8, 1, '5');
  }, parts: [
    G._.brush.doorPart(40, 49, 13, 27, function (o) { return { ramp: TH.door[kind(o)] }; }),
    /* a curtain in the upper window, drawn aside, that breathes with the wind */
    { x: 12, y: 33, w: 12, h: 12, n: 12, ms: 170, when: function (q) { return !q.night && q.season !== 3; }, draw: function (px, f) { for (var j = 0; j < 10; j++) { var a = Math.round((1.3 + 1.3 * Math.sin((f / 12 - j / 14) * 6.283)) * j / 9); px.set(1 + a, 1 + j, 'w').set(2 + a, 1 + j, j % 5 === 4 ? '1' : 'w').set(3 + a, 1 + j, '2'); if (j > 6) px.set(a, 1 + j, '1'); } } },
    /* somebody busy behind the big window, and a cat on the sill upstairs that swings its tail */
    { x: 11, y: 56, w: 13, h: 13, n: 16, ms: 260, when: 'home', draw: function (px, f, o) { px.somebody(0, 0, 13, 13, f, 16, o.night, 1).rect(6, 0, 1, 13, 'c').rect(0, 6, 13, 1, 'c'); } },
    { x: 15, y: 36, w: 9, h: 16, n: 12, ms: 200, when: function (q) { return q.day !== false && !q.night; }, draw: function (px, f) {
      var t = [0, 1, 1, 0, -1, -1][f >> 1], look = f > 7; px.stamp(1, 1, look ? ['t...t..', 'JJtJJ..', 'kJJkJ..', 'JwqwJt.', '.wwwJJt', '.wwJJJt', '..wJJJt', '..wJwJt'] : ['.t...t.', '.JJtJJ.', '.JkJJk.', '.JwqwJt', '..wwwJt', '..wJJJt', '..wJJJt', '..wJwJt']);
      [[5, 9], [5, 10], [5 + t, 11], [5 + t, 12], [5 + t * 2, 13]].forEach(function (a, i) { px.set(a[0], a[1], i === 4 ? 'w' : 'J').set(a[0] + 1, a[1], i === 4 ? '1' : 't'); }); } },
    /* the lantern beside the door swings */
    { x: 35, y: 54, w: 6, h: 9, n: 8, ms: 210, draw: function (px, f, o) { px.set(3, 0, 'I').lantern([1, 1, 1, 1, 0, 0, 1, 1][f], 1, o.night); } }
  ] });

  /* ---- the modern house: a white upper floor that juts out over glass, a terrace, a flat roof with a garden, gravel, solar cells or boards on it, a sprinkler on the lawn and a television in the evening ---- */
  var MH = { door: ['onm', 'srq', 'xvt', 'HFD'], wall: ['vut', 'HFD', 'onm', 'srq'], wood: ['bcde', 'abcd', 'bcde', 'VtJe'] };
  /* What one sees through the large pane: a sofa, a lamp, a picture on the wall, and in the evening the set. tv: 0 to 1, how bright it is just now. */
  function parlor(px, x, y, w, h, night, n) {
    var i, j; px.pane(x, y, w, h, night); if (night) px.rect(x, y, w, h, 'v').rect(x, y, w, 3, 'u').rect(x + 1, y + 3, w - 2, h - 8, 'x').rect(x, y + h - 5, w, 5, 't');
    var c = night ? 'WVa' : 'lkk'; px.rect(x + 3, y + h - 8, 11, 3, c[0]).rect(x + 2, y + h - 6, 13, 4, c[1]).rect(x + 3, y + h - 2, 1, 2, c[2]).rect(x + 13, y + h - 2, 1, 2, c[2]).rect(x + 4, y + h - 8, 9, 1, night ? 't' : 'm');
    px.rect(x + 17, y + 5, 5, 1, night ? 'w' : 'n').rect(x + 16, y + 6, 7, 2, night ? 'X' : 'n').rect(x + 19, y + 8, 1, h - 9, c[2]).rect(x + 17, y + h - 1, 5, 1, c[2]); if (night) px.rect(x + 5, y + 4, 6, 5, 'W').rect(x + 6, y + 5, 4, 3, MH.wall[n][1]);
    for (i = x + 8; i < x + w; i += 9) px.rect(i, y, 1, h, '4'); if (!night) for (j = 0; j < h - 1; j++) for (i = 0; i < w; i++) if ((i + j) % 22 === 6 || (i + j) % 22 === 7 || (i + j) % 22 === 10) px.set(x + i, y + j, px.get(x + i, y + j) === '4' ? '3' : 'o'); return px;
  }
  /* A smooth door with a slit of glass and a long handle, open 0 to 3. */
  function flatdoor(px, x, y, c, open, lit) {
    var wide = [9, 6, 3, 1][open], j; px.rect(x, y, 13, 25, '3').rect(x, y, 13, 1, '1').rect(x, y, 1, 25, '2').rect(x + 12, y + 1, 1, 24, '4').rect(x + 1, y + 1, 11, 24, '4').rect(x + 2, y + 2, 9, 23, lit ? 'x' : 'k'); if (lit) px.rect(x + 2, y + 2, 9, 3, 'v'); else px.rect(x + 2, y + 16, 9, 9, 'a');
    px.rect(x + 2, y + 2, wide, 23, open ? c[2] : c[1]).rect(x + 2, y + 2, 1, 23, open ? c[1] : c[0]).rect(x + 1 + wide, y + 2, 1, 23, open ? c[0] : c[2]); if (!open) { px.rect(x + 4, y + 4, 2, 16, 'I').rect(x + 4, y + 4, 1, 16, lit ? 'x' : 'n').set(x + 4, y + 5, lit ? 'w' : 'O').set(x + 4, y + 6, lit ? 'w' : 'O').rect(x + 8, y + 10, 1, 7, 'w').set(x + 8, y + 17, '3'); for (j = 0; j < 3; j++) px.set(x + 7, y + 22 - j * 9, c[0]); }
    return px;
  }
  G.defBuild('modern_house', { sw: 60, sh: 82, line: false, snow: false, lights: [[20, 62, 3], [30, 32, 2.6], [44, 60, 1.4]], draw: function (px, o) {
    var winter = o.season === 3, n = kind(o), night = o.night, B = G._.brush, x, y, i, w = MH.wood[n], q;
    /* the lawn and the way to the door */
    for (y = 73; y < 82; y++) for (x = 2; x < 58; x++) { i = Math.min(x - 2, 57 - x, 81 - y) + (hash(x >> 1, y, 3) - 0.5) * 1.6; if (i < 0) continue; px.set(x, y, winter ? (B.noise(x / 6, y / 3, 4) > 0.6 ? 'O' : 'w') : i < 1 ? 'M' : (y + (x >> 3)) % 4 < 2 ? 'L' : 'G'); }
    px.rect(38, 74, 14, 3, '1').rect(38, 76, 14, 1, '3').rect(39, 78, 14, 3, '1').rect(39, 80, 14, 1, '3').rect(45, 74, 1, 2, '2').rect(46, 78, 1, 2, '2');
    /* the lower floor: glass, a wall of color, the door */
    lay(px, function (p) {
      p.rect(4, 46, 51, 28, 'w').rect(52, 46, 3, 28, '2').rect(4, 72, 51, 2, '3').rect(4, 71, 51, 1, '2'); p.rect(6, 49, 29, 23, '4').rect(6, 49, 29, 1, '3'); parlor(p, 7, 50, 27, 21, night, n);
      p.planks(35, 47, 3, 25, { size: 1, ramp: w }); p.rect(51, 47, 1, 26, '1'); flatdoor(p, 38, 48, MH.door[n], 0, night); p.rect(52, 57, 2, 3, 'I').set(52, 58, night ? 'x' : 'n');
      for (y = 47; y < 52; y++) for (x = 13; x < 55; x++) p.shadeAt(x, y); for (y = 47; y < 73; y++) p.shadeAt(4, y);
    });
    /* the terrace on top of it: boards, a rail of glass, a small tree in a tub */
    lay(px, function (p) { p.rect(3, 34, 13, 12, 'd'); for (y = 34; y < 46; y += 2) p.rect(3, y, 13, 1, 'c'); p.rect(2, 44, 14, 3, 'w').rect(2, 46, 14, 1, '2'); if (winter) p.rect(3, 34, 13, 10, 'w').rect(3, 36, 13, 1, 'O'); });
    lay(px, function (p) { p.leaves([[8, 25, 4, 3.4, 0], [11, 27, 3, 2.6, -0.06], [6, 28, 3, 2.4, 0.02]], 5, winter ? 'gh12w' : o.season === 2 ? 'ghij' + 'x' : 'fghij').rect(8, 30, 1, 5, 'c').stamp(6, 34, ['2wwww3', '.1112.', '.1123.', '.2234.']); });
    lay(px, function (p) { p.rect(2, 38, 13, 6, 'o'); for (x = 2; x < 15; x++) for (y = 39; y < 44; y++) p.set(x, y, (x + y) % 7 < 2 ? 'O' : px.get(x, y) === 'd' || px.get(x, y) === 'c' ? 'n' : 'o'); p.rect(2, 37, 13, 1, '1').rect(2, 38, 1, 6, '3').rect(8, 38, 1, 6, '3'); });
    /* the upper floor stands forward: a white frame around a long window and a wall of boards */
    lay(px, function (p) {
      p.rect(14, 18, 44, 28, 'w').rect(55, 18, 3, 28, '2').rect(14, 43, 44, 3, '1').rect(14, 45, 44, 1, '4').rect(16, 21, 39, 21, '3').rect(16, 21, 39, 1, '5').rect(16, 21, 1, 21, '4');
      p.pane(17, 22, 25, 19, night); if (night) { p.rect(17, 22, 25, 3, 'u').rect(17, 25, 25, 16, 'x').rect(17, 36, 25, 5, 'v').rect(24, 34, 12, 3, 'J').rect(24, 36, 12, 4, 'W').rect(24, 33, 4, 2, 'w'); } p.rect(29, 22, 1, 19, '4').rect(17, 39, 25, 1, '4');
      for (y = 22; y < 39; y++) for (i = 0; i < 4; i++) p.set(17 + i, y, i === 3 ? '3' : i === 1 ? '2' : night ? 'X' : 'w').set(38 + i, y, i === 0 ? '1' : i === 2 ? '2' : night ? 'X' : 'w');       // curtains
      p.planks(43, 22, 12, 20, { size: 3, ramp: w, seed: 3 }).rect(43, 22, 1, 20, 'a').shade(16, 22, 39, 2);
    });
    /* the roof: a white rim, and what is on it */
    lay(px, function (p) {
      p.rect(13, 7, 46, 12, 'w').rect(13, 7, 46, 1, '1').rect(56, 8, 3, 11, '2').rect(13, 18, 46, 1, '2').rect(15, 9, 41, 7, '4');
      for (y = 10; y < 16; y++) for (x = 16; x < 56; x++) { i = hash(x >> 1, y, 5 + n); p.set(x, y, winter ? (y === 10 ? 'O' : i < 0.16 ? '1' : 'w') : n === 0 ? (i < 0.3 ? 'i' : i > 0.8 ? 'g' : 'h') : n === 1 ? (i < 0.24 ? '1' : i > 0.8 ? '3' : '2') : n === 2 ? ((x - 16) % 10 === 9 || y === 15 ? '2' : (x + y) % 9 < 2 ? 'n' : (x % 3 === 0 || y === 12 ? 'l' : 'm')) : (x % 4 === 3 ? 'b' : i < 0.3 ? 'c' : 'd')); }
      if (n === 0 && !winter) [[20, 11, 'C'], [27, 13, 'x'], [33, 11, 'w'], [40, 14, 'C'], [49, 12, 'x'], [52, 14, 'w'], [23, 14, 'w']].forEach(function (f) { p.set(f[0], f[1], f[2]); });
    });
    lay(px, function (p) { p.rect(48, 1, 1, 12, '3'); p.rect(43, 3, 11, 1, '2').rect(45, 5, 7, 1, '3').rect(43, 2, 1, 3, '2').rect(46, 2, 1, 3, '2').rect(51, 2, 1, 3, '3').rect(53, 2, 1, 3, '3'); });       // the aerial
    if (!winter) { lay(px, function (p) { p.leaves([[6, 74, 5, 3.4, 0], [13, 75.4, 4, 2.8, -0.03]], 9, o.season === 2 ? 'gVWtu' : 'fghij'); }); px.posy(54, 78, B.rows([['.C.', 'CxC'], ['.w.', 'wvw'], ['.x.', 'xux'], ['.B.', 'BxB']][n]), [[-2, 4], [1, 5]], 0); }
    px.rect(22, 78, 3, 1, '3').rect(23, 76, 1, 2, '2').set(23, 75, 'v');       // the sprinkler
  }, parts: [
    { x: 38, y: 48, w: 13, h: 25, n: 4, when: 'door', draw: function (px, f, o) { flatdoor(px, 0, 0, MH.door[kind(o)], f, o.night); } },
    /* the set in the parlor lights up the room, somebody sits in front of it */
    { x: 7, y: 50, w: 27, h: 21, n: 14, ms: 230, when: function (q) { return q.night && q.inside > 0; }, draw: function (px, f, o) {
      var c = ['ooO', 'nno', 'noo', 'AoO', 'nno', 'mnn', 'noO', 'Ooo', 'nnA', 'mno', 'ooO', 'nno', 'HoO', 'nno'][f], x, y; for (y = 3; y < 16; y++) for (x = 14; x < 27; x++) { var d = Math.hypot((x - 24) / 1.2, y - 11); if (d < 8.4 + hash(x, y + f, 4)) px.set(x, y, d < 5 ? c[1] : c[0]); }
      px.rect(20, 7, 7, 7, 'k').rect(21, 8, 5, 5, c[1]).rect(22, 9, 3, 2, c[2]).set(21 + f % 4, 11, 'w').rect(21, 14, 5, 1, 'I').rect(20, 15, 7, 3, 'b').rect(20, 15, 7, 1, 'c'); px.rect(8, 0, 1, 21, '4').rect(17, 0, 1, 21, '4'); lay(px, function (p) { p.disc(8 + (f > 9 ? 1 : 0), 10.5, 2.3, 'a').rect(5, 13, 7, 3, 'a'); }); } },
    { x: 21, y: 24, w: 17, h: 15, n: 16, ms: 300, when: 'home', draw: function (px, f, o) { px.somebody(0, 0, 8, 15, f, 16, o.night, 3); } },
    /* the sprinkler turns: two bows of water, drops that catch the light */
    { x: 5, y: 60, w: 38, h: 21, n: 12, ms: 115, when: function (q) { return !q.night && q.season === 1; }, draw: function (px, f) { var a = f / 12 * 6.2832; [0, Math.PI].forEach(function (b, k) { var c = Math.cos(a + b), i, t, x, y; for (i = 0; i < 17; i++) { t = i / 16; x = 18 + c * 17 * t; y = 15 - 26 * t * (1 - t) - Math.sin(a + b) * 2.6 * t + t * 3; if ((i + f + k) % 3 === 0 && t > 0.3) continue; px.set(x, y, t < 0.35 ? 'w' : (i + f) % 4 ? 'O' : 'o'); if (t > 0.6 && (i * 7 + f) % 5 === 0) px.set(x, y + 2, 'O'); } }); } }
  ] });

  /* ---- the painted rock: what they saw, put on stone with ocher and soot. Four rocks, four pictures ---- */
  var ROCKART = [
    [[7, 13, 'W', ['..W..W..', 'W.W..W.W', 'W.W.WW.W', 'W.WWWW.W', '.WWWWWWW', '.WWWWWW.', '..WWWWW.', '..WWWW..']], [18, 10, 't', ['W.W.W.........', '.WW.WW........', '..WWW.........', '..WWWW........', '.WWWWW........', 'WWWWWWWWWWWW..', '...WWWWWWWWWWW', '...WWWWWWWWWW.', '...WW.WWW.WWW.', '...W..W....W.W', '...W..W....W.W']], [19, 24, 'W', ['W..W..W..W']]],
    [[6, 15, 'W', ['.W.W..', '.W.W.W', 'WWWW.W', 'WWWWWW', '.WWWWW', '.WWWW.', '..WWW.']], [14, 9, 'V', ['..V.V..', 'V.V.V.V', 'V.VVV.V', 'VVVVVVV', '.VVVVV.', '.VVVVV.', '..VVV..']], [24, 14, 't', ['.tttttt..', 'tt....tt.', 't..tt..t.', 't.t..t.tt', 't.t.tt..t', 't..t...tt', '.t....tt.', '..tttt...']]],
    [[7, 12, 'V', ['VV............VV', '.VV..........VV.', '..VVVVVVVVV.VV..', '.VVVVVVVVVVVVV..', 'VVVVVVVVVVVVVVV.', 'V.VVVVVVVVVVVVVV', 'V.VVVVVVVVVV.VV.', '..VV..VV.VV.....', '..V...V...V.....', '..VV..VV..VV....']], [27, 13, 't', ['.t....t', '.tt..t.', 't.ttt..', '.tt....', '.t.t...', 't...t..']], [26, 21, 't', ['.t...t.', '.tt.t..', 't.tt...', '.tt....', 't..t...']]],
    [[8, 11, 't', ['...t...', '.t.t.t.', '..ttt..', 'tttVttt', '..ttt..', '.t.t.t.', '...t...']], [18, 12, 'W', ['.W...W...W..', 'WWW.WWW.WWW.', '.W.W.W.W.W.W', '.W...W...W..', 'W.W.W.W.W.W.', 'W.W.W.W.W.W.']], [11, 22, 'V', ['.VVV...V', 'VVVVV.VV', 'VVVVVVV.', 'VVVVV.VV', '.VVV...V']], [23, 21, 'W', ['.WWWW..', 'WWWWWWW', 'W.WW.W.', '..W..W.']]]
  ];
  G.defBuild('painted_rock', { sw: 44, sh: 40, line: false, snow: false, draw: function (px, o) {
    var n = kind(o), winter = o.season === 3, B = G._.brush, x, y, m = new G.Px(44, 40).poly([[[3, 37], [2, 27], [5, 17], [10, 9], [19, 4], [28, 5], [35, 10], [40, 19], [42, 29], [41, 37]], [[2, 37], [3, 25], [6, 15], [13, 6], [24, 4], [33, 7], [39, 16], [42, 27], [42, 37]], [[3, 37], [2, 25], [4, 14], [12, 8], [21, 5], [31, 4], [38, 11], [42, 24], [41, 37]], [[2, 37], [2, 24], [7, 13], [15, 5], [25, 3], [34, 9], [40, 18], [42, 28], [42, 37]]][n], 'k');
    lay(px, function (p) {
      for (y = 2; y < 39; y++) for (x = 0; x < 44; x++) { if (m.get(x, y) !== 'k') continue; var u = (x - 21) / 20, v = (y - 21) / 17, g = B.noise(x / 6, y / 5, 31 + n) - 0.5, l = -u * 0.62 - v * 0.92 + g * 0.5; p.set(x, y, '1w12345'[l > 1.02 ? 1 : l > 0.62 ? 0 : l > -0.06 ? 3 : l > -0.5 ? (hash(x >> 1, y, 5) < 0.12 ? 4 : 3) : l > -0.9 ? 4 : l > -1.2 ? 5 : 6]); }
      [[[33, 9], [35, 15], [33, 20], [36, 26], [35, 31]], [[5, 26], [8, 29], [7, 33], [10, 36]], [[24, 33], [28, 35], [31, 33], [34, 36]]].forEach(function (c) { for (var i = 0; i + 1 < c.length; i++) p.line(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], '5').line(c[i][0] + 1, c[i][1] + 1, c[i + 1][0] + 1, c[i + 1][1] + 1, '2'); });
      if (!winter) [[36, 30, 4, 3], [4, 33, 5, 3], [30, 7, 4, 2]].forEach(function (q, k) { for (y = 0; y < q[3]; y++) for (x = 0; x < q[2]; x++) if (hash(x + k, y, 9) < 0.8 && p.get(q[0] + x, q[1] + y) !== '.') p.set(q[0] + x, q[1] + y, 'ihg'[y] || 'g'); });
      ROCKART[n].forEach(function (q) { q[3].forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] !== '.' && p.get(q[0] + i, q[1] + j) !== '.') p.set(q[0] + i, q[1] + j, hash(q[0] + i, q[1] + j, 14) < 0.12 ? (q[2] === 't' ? 'J' : 't') : q[2]); }); });
      if (winter) for (x = 2; x < 43; x++) { y = 0; while (y < 38 && p.get(x, y) === '.') y++; var deep = x > 6 && x < 36 ? 2 + Math.round(B.noise(x / 4, 1, 6) * 3) : 1; for (var i = 0; i < deep; i++) p.set(x, y + i, i === deep - 1 ? 'O' : x > 30 ? '1' : 'w'); }
    });
    lay(px, function (p) { p.stamp(1, 33, STONES[4]).stamp(35, 33, STONES[1]); if (winter) p.snow(1); });
    if (!winter) { px.tuft(8, 38, 0, 0.8).tuft(33, 38, 0, 0.7); lay(px, function (p) { p.stamp(18, 34, ['.dEEEEd.', 'dEWWttEd', '.dddddd.']); }); }        // a shell of ocher, left where they painted
  }, parts: [
    /* a lizard that suns itself on top, does its bows and runs */
    { x: 10, y: 1, w: 26, h: 10, n: 24, ms: 150, when: function (q) { return !q.night && q.season !== 3; }, draw: function (px, f, o) { var x = f < 12 ? 6 : f < 16 ? 6 + (f - 11) * 2 : f < 20 ? 14 : 14 - (f - 19) * 2 + 1, up = f < 12 && f % 4 === 1 ? 1 : 0, back = f > 19, q = new G.Px(13, 6).stamp(1, 1, back ? ['.....hh.', 'hhhhhiki', 'g.h..h..'] : ['.hh.....', 'ikihhhhh', '..h..h.g']), k = kind(o); px.blit(q.contour(), G.clamp(x, 0, 14), 3 - up + (k === 1 || k === 3 ? -1 : 0)); } },
    { x: 24, y: 28, w: 18, h: 12, n: 8, ms: 240, when: 'warm', draw: function (px, f) { px.tuft(9, 10, [0, 0, 1, 1, 2, 1, 1, 0][f], 0.8); } }
  ] });

  /* A tree trunk that lies across the picture, its cut end on the left; w thick. */
  function trunk(px, x0, y0, x1, y1, w, tones) { px.limb([[x0, y0], [x1, y1]], w, tones || 'dcb'); var r = (w - 1) / 2; px.oval(x0, y0, r, r, 'c').oval(x0, y0, r - 0.9, r - 0.9, 'e').set(x0, y0, 'c').set(x0 - 1, y0 - 1, 'E'); return px; }
  /* ---- the story circle: a round of trodden ground, trunks to sit on, and in the evening a fire that throws the shadows of the seats outward. It lies flat, people walk over it. ---- */
  G.defBuild('story_circle', { sw: 60, sh: 38, line: false, snow: false, frames: 8, ms: 115, lights: [[30, 19, 3.2]], draw: function (px, o) {
    var winter = o.season === 3, night = o.night, B = G._.brush, n = kind(o), f = o.frame, x, y, i, flick = 0.5 + 0.5 * Math.sin(f / 8 * 6.2832) * 0.6 + 0.2 * Math.sin(f / 4 * 6.2832);
    for (y = 1; y < 37; y++) for (x = 1; x < 59; x++) {
      var d = Math.hypot((x - 29.5) / 28, (y - 19) / 17.4) + (B.noise(x / 5, y / 4, 4) - 0.5) * 0.12, g = B.noise(x / 6, y / 3, 8); if (d > 1) continue; var warm = night ? 1 - Math.hypot((x - 29.5) / 25, (y - 19) / 15) + flick * 0.14 + (hash(x >> 1, y, 2) - 0.5) * 0.1 : 0;
      px.set(x, y, d > 0.93 ? (winter ? '1' : 'T') : warm > 0.66 ? (g > 0.6 ? 'x' : 'J') : warm > 0.42 ? (g > 0.6 ? 'Q' : 'P') : night && warm < 0.16 ? (g > 0.6 ? 'T' : '@') : winter && g > 0.7 && d > 0.6 ? '1' : g > 0.72 ? 'P' : g < 0.24 ? 'T' : hash(x, y, 9) < 0.02 ? 'Q' : 'R');
    }
    var seats = [[17, 9, 44, 9, 7], [8, 15, 8, 30, 7], [51, 15, 51, 30, 7]];
    if (night) seats.concat([[17, 31, 24, 31, 6], [36, 31, 43, 31, 6]]).forEach(function (q) { var mx = (q[0] + q[2]) / 2, my = (q[1] + q[3]) / 2, dx = (mx - 29.5) * (0.34 + 0.1 * flick), dy = (my - 19) * (0.6 + 0.2 * flick); px.shadePoly([[q[0], q[1]], [q[2], q[3]], [q[2] + dx + (q[2] - mx) * 0.4, q[3] + dy + (q[3] - my) * 0.4], [q[0] + dx + (q[0] - mx) * 0.4, q[1] + dy + (q[1] - my) * 0.4]]); }); else seats.forEach(function (q) { px.shadeOval((q[0] + q[2]) / 2 + 2, (q[1] + q[3]) / 2 + 3.4, Math.abs(q[2] - q[0]) / 2 + 3, Math.abs(q[3] - q[1]) / 2 + 3); });
    function seat(draw) { lay(px, function (p) { draw(p); if (winter) p.snow(1); }); }
    seat(function (p) { trunk(p, 19, 8, 42, 8, 7); p.set(27, 6, 'b').set(28, 6, 'b').set(24, 8, 'b').set(25, 8, 'a').rect(23, 5, 2, 1, 'e'); });
    lay(px, function (p) { var c = ['rqw', 'nmw', 'Fdx', 'vuw'][n]; for (y = 5; y < 13; y++) for (x = 29; x < 38; x++) p.set(x, y, y === 6 || y === 11 ? c[2] : (x + y) % 5 < 1 ? c[1] : y > 10 ? c[1] : c[0]); for (x = 29; x < 38; x += 2) p.set(x, 13, c[2]); });       // a blanket over it
    seat(function (p) { trunk(p, 8, 28, 8, 17, 7, 'edc'); }); seat(function (p) { trunk(p, 51, 28, 51, 17, 7, 'cba'); });
    [[20, 30], [39, 30]].forEach(function (q, k) { seat(function (p) { p.rect(q[0] - 4, q[1], 9, 5, 'c').rect(q[0] - 4, q[1], 2, 5, 'd').rect(q[0] + 3, q[1], 2, 5, 'b').oval(q[0], q[1], 4, 2.2, 'e').oval(q[0], q[1], 2.4, 1, 'd').set(q[0], q[1], 'c').rect(q[0] - 3, q[1] + 5, 7, 1, 'a'); }); });
    /* the hearth in the middle */
    lay(px, function (p) { [[22, 14, 2], [27, 12, 4], [33, 14, 2]].forEach(function (q) { p.stamp(q[0], q[1], STONES[q[2]]); }); }); px.oval(29.5, 20, 6, 3, night ? 'p' : 'I').oval(29.5, 20, 4, 1.8, night ? 'u' : '4').set(28, 20, night ? 'x' : '3').set(31, 21, night ? 'v' : '2');
    lay(px, function (p) { p.limb([[24, 22], [32, 18]], 2, night ? 'bak' : '5Ik').limb([[35, 22], [28, 18]], 2, night ? 'cba' : 'Ikk'); });
    if (night) { px.glow(29.5, 18, 6); blaze(px, 29.5, 21, 9, 14, f, 8, 4, 2); } lay(px, function (p) { [[21, 19, 2], [27, 22, 4], [33, 20, 2]].forEach(function (q) { p.stamp(q[0], q[1], STONES[q[2]]); }); });
  }, parts: [
    { x: 24, y: 2, w: 12, h: 18, n: 10, ms: 180, when: function (q) { return !q.night && q.use; }, draw: function (px, f) { px.steam(5, 17, 14, f, 10, 1); } }
  ] });

  /* ---- a stone for somebody who is gone: a sign that is cut into it, moss, what grows and what is brought ---- */
  var CUT = [['.555.', '5...5', '5.5.5', '5..55', '.5...', '..555'], ['...55', '..555', '.5555', '.555.', '555..', '5....'], ['55.55', '5.5.5', '..5..', '.....', '55.55', '..5..'], ['..55.', '.5..5', '.5...', '..55.', '5...5', '.555.']];
  G.defBuild('memorial', { sw: 26, sh: 32, line: false, snow: false, lights: [[6, 26, 1.1]], draw: function (px, o) {
    var n = kind(o), s = o.season, winter = s === 3, B = G._.brush, x, y;
    lay(px, function (p) {
      for (y = 3; y < 29; y++) for (x = 5; x < 21; x++) { var half = y < 10 ? Math.sqrt(1 - Math.pow((10 - y) / 7.4, 2)) * 7 : 7 + (y - 10) * 0.03, u = (x - 12.5) / half; if (Math.abs(u) > 1) continue; var g = B.noise(x / 4, y / 4, 11 + n), l = -u * 0.8 - (y - 14) / 22 + (g - 0.5) * 0.4; p.set(x, y, u > 0.72 ? '4' : l > 0.8 ? 'w' : l > 0.34 ? '1' : l > -0.36 ? '2' : '3'); }
      CUT[n].forEach(function (r, j) { for (var i = 0; i < 5; i++) if (r[i] === '5') p.set(10 + i, 9 + j, '4').set(11 + i, 10 + j, p.get(11 + i, 10 + j) === '4' ? '4' : 'w'); }); p.rect(8, 19, 9, 1, '3').rect(8, 20, 9, 1, '1');
      if (!winter) p.set(17, 6, 'h').set(18, 7, 'h').set(18, 8, 'g').set(17, 7, 'i').rect(5, 25, 3, 1, 'i').rect(5, 26, 4, 1, 'h').rect(5, 27, 3, 1, 'g'); else p.snow(2);
    });
    lay(px, function (p) { p.rect(2, 28, 21, 3, '2').rect(2, 28, 21, 1, winter ? 'w' : '1').rect(2, 30, 21, 1, '4').rect(20, 29, 3, 1, '3').set(9, 29, '3').set(15, 29, '3'); });
    lay(px, function (p) { p.stamp(4, 25, ['JttW', 'tttW', '.tW.']); }); px.set(5, 24, 'w').set(6, 24, '1'); if (o.night) px.glow(6, 23, 4);       // a cup with a wick in it
    if (winter) lay(px, function (p) { p.stamp(12, 24, ['.h.r.h.', 'hihhgih', '.gh.hg.']); }); else if (s === 2) lay(px, function (p) { p.stamp(11, 24, ['.v.r.u..', 'vxvrurut', '.tuVtVu.']); });
  }, parts: [
    { x: 9, y: 14, w: 17, h: 17, n: 8, ms: 230, when: 'warm', draw: function (px, f, o) { var s = o.season, n = kind(o); if (s === 2) return; px.posy(8, 15, G._.brush.rows([['.C.', 'CxC', '.C.'], ['.w.', 'wvw', '.w.'], ['.n.', 'nxn', '.n.'], ['.r.', 'rxr', '.r.']][(n + (s === 0 ? 1 : 0)) % 4]), [[-3, 6], [4, 5], [1, 8]], [0, 0, 1, 1, 1, 0, 0, -1][f]); } },
    { x: 2, y: 17, w: 8, h: 8, n: 8, ms: 130, when: 'night', draw: function (px, f) { px.set(4, 7, 'u').set(4, 6, 'x').set(4, 5, 'X').set(4 + [0, 0, 1, 0, 0, -1, 0, 0][f], 4, f % 3 ? 'x' : 'v'); if (f % 4 < 2) px.set(4 + [0, 1, 0, 0, 0, -1, 0, 0][f], 3, 'u'); } },
    /* a butterfly that keeps coming back */
    { x: 0, y: 2, w: 26, h: 20, n: 20, ms: 140, when: function (q) { return !q.night && q.season < 2; }, draw: function (px, f, o) { var a = f / 20 * 6.2832, x = 14 + Math.sin(a) * 8, y = 10 + Math.sin(a * 2) * 4, c = ['xv', 'on', 'wO', 'sr'][kind(o)]; if (f % 2) px.set(x - 1, y - 1, c[0]).set(x + 1, y - 1, c[0]).set(x - 1, y, c[1]).set(x + 1, y, c[1]).set(x, y, 'k'); else px.set(x, y - 1, c[0]).set(x + 1, y - 1, c[1]).set(x, y, 'k'); } }
  ] });

  /* ---- the statue: whoever made the first tool, holding it up. A woman or a man, on a plinth with a band of hands; a pigeon thinks it is hers ---- */
  G.defBuild('statue', { sw: 28, sh: 56, line: false, snow: false, draw: function (px, o) {
    var n = kind(o), her = n < 2, winter = o.season === 3, x, y, L = 'w23', D = '234';
    function part(draw) { lay(px, function (p) { draw(p); if (winter) p.snow(1); }); }
    lay(px, function (p) {                                             // the plinth
      p.rect(2, 52, 24, 3, '2').rect(2, 52, 24, 1, '1').rect(2, 54, 24, 1, '4').rect(22, 53, 4, 2, '4').stones(4, 43, 23, 51, 9, 3 + n, '22234').rect(4, 43, 1, 9, '1').rect(20, 43, 4, 9, '3').rect(23, 43, 1, 9, '4').rect(3, 40, 22, 3, '2').rect(3, 40, 22, 1, 'w').rect(3, 42, 22, 1, '4').rect(21, 41, 4, 1, '3');
      for (x = 0; x < 4; x++) p.stamp(6 + x * 4, 46, ['4.4', '444', '.4.']).set(6 + x * 4, 49, '1').set(8 + x * 4, 49, '1'); if (winter) p.rect(2, 52, 24, 1, 'w').rect(3, 40, 22, 1, 'w');
    });
    part(function (p) { p.poly([[9, 18], [19, 18], [23, 37], [6, 37]], '3'); for (y = 18; y < 38; y++) for (x = 5; x < 24; x++) if (p.get(x, y) !== '.') p.set(x, y, x < 8 ? '2' : x > 19 ? '5' : (x + (y >> 3)) % 4 === 0 ? '5' : '4'); });       // a cape behind
    part(function (p) { p.limb([[12, 33], [11, 38]], 4, L).limb([[17, 33], [18, 38]], 4, D).rect(9, 38, 5, 2, '1').rect(9, 39, 5, 1, '3').rect(16, 38, 5, 2, '3').rect(16, 39, 5, 1, '4'); });
    part(function (p) {                                                // the tunic, its folds and the belt
      for (y = 17; y < 35; y++) { var half = y < 19 ? 4 : y < 25 ? 5 - (y - 19) * 0.12 : y < 27 ? 4 : 4 + (y - 26) * (her ? 0.42 : 0.3); for (x = Math.ceil(14.5 - half); x <= 14.5 + half; x++) { var u = (x - 14.5) / half, fold = y > 27 && (x + (y > 31 ? 1 : 0)) % 3 === 0; p.set(x, y, u < -0.6 ? 'w' : u < 0.1 ? (fold ? '2' : '1') : u < 0.6 ? (fold ? '3' : '2') : fold ? '4' : '3'); } } p.rect(11, 26, 8, 1, '4').rect(11, 25, 8, 1, '2').set(14, 27, '4').set(14, 28, '3').rect(12, 19, 1, 5, '2').set(16, 21, '3');
    });
    part(function (p) { p.limb([[19, 19], [23, 23], [19, 27]], 3, D); });
    part(function (p) { p.limb([[10, 19], [5, 15], [6, 9]], 3, L); });
    part(function (p) {                                                // the head: her long hair, his beard
      p.stamp(9, 6, her ? ['...12233...', '..1222333..', '.122222334.', '.12w111334.', '.2w1111234.', '.2151152334', '.2151152334', '.2w1111234.', '.22w1123344', '.2222123344', '.122..23344', '..22..2334.'] : ['...12233...', '..1222333..', '..22222334.', '..2w111134.', '..w1111123.', '..15115123.', '..15115123.', '..w1221133.', '..2222233..', '..22w2233..', '...22333...', '....233....']);
    });
    part(function (p) { p.stamp(3, 1, ['...1...', '..w12..', '.w1123.', '.112233', '.122334', '..2334.']).rect(4, 7, 4, 3, '1').rect(7, 7, 1, 3, '3').set(5, 8, '2').set(6, 8, '3'); });       // the hand and the stone in it
    if (!winter) { px.tuft(3, 55, 0, 0.6); lay(px, function (p) { p.stamp(15, 47, [['.hC..h.', 'ixhhCi.', 'hh..hxh', 'Ch..hCh', '.hixhh.', '..Chh..'], ['.hw..h.', 'iwhhwi.', 'hh..hwh', 'wh..hwh', '.hiwhh.', '..whh..'], ['.hx..h.', 'irhhxi.', 'hh..hrh', 'xh..hxh', '.hirhh.', '..xhh..'], ['.hn..h.', 'iohhni.', 'hh..hoh', 'nh..hnh', '.hiohh.', '..nhh..']][n]); }); if (n % 2) for (y = 0; y < 13; y++) px.set(4 + Math.round(Math.sin(y * 0.8)), 54 - y, 'g').set(5 + Math.round(Math.sin(y * 0.8)), 54 - y, y % 3 ? 'h' : 'i'); }
  }, parts: [
    { x: 0, y: 0, w: 14, h: 12, n: 22, ms: 150, when: 'day', draw: function (px, f) { if (f > 2 && f < 6) px.star(5, 3, f - 2); } },
    { x: 8, y: 0, w: 26, h: 14, n: 26, ms: 210, when: function (q) { return !q.night && q.season !== 3; }, draw: function (px, f) {
      if (f > 20 && f < 24) return; var x = f < 18 ? 2 : f < 21 ? 2 + (f - 17) * 5 : (26 - f) * 5 + 2, y = f < 18 ? 0 : f < 21 ? -(f - 17) * 2 + 1 : f === 25 ? -1 : -3, fly = f > 17, q = new G.Px(11, 9);
      q.stamp(1, fly ? 1 : 2, fly ? (f % 2 ? ['.....11..', '.2..122..', '2k22222..', 'v2222233.', '..2223...'] : ['.........', '.2.......', '2k22222..', 'v2222233.', '...3322..', '....33...']) : f % 9 < 6 ? ['.22......', '2k22.....', 'vF22211..', '.A222133.', '..222333.', '...r.r...'] : ['..22.....', '..2k2....', '..F2v11..', '.A222133.', '..222333.', '...r.r...']); if (f < 18 && f % 9 === 3) q.shift(0, 0); px.blit(q.contour(), G.clamp(x, 0, 15), Math.max(0, y)); } }
  ] });

  /* A round wall of cut stone seen a little from above: its upper edge is an oval around (cx, y0), it is h high. The joints crowd together toward the sides. */
  function ringwall(px, cx, y0, h, rx, ry, seed, tones) {
    tones = tones || 'w12345'; var many = rx * 0.62;
    for (var x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      var s = (x - cx) / (rx + 0.3), low = Math.round(y0 + ry * Math.sqrt(1 - s * s)), a = (Math.asin(s) / Math.PI + 0.5) * many, b = (Math.asin(G.clamp((x + 1 - cx) / (rx + 0.3), -1, 1)) / Math.PI + 0.5) * many;
      for (var v = 0; v <= h; v++) { var row = v >> 2, ry_ = v & 3, k = (row & 1) * 0.5, n = Math.floor(a + k), c = (s < -0.86 ? 3 : s < -0.1 ? 1 : s < 0.42 ? 2 : s < 0.8 ? 3 : 4) + (hash(n, row, seed) < 0.25 ? 1 : 0); if (ry_ === 0) c--; if (ry_ === 3 || Math.floor(b + k) !== n) c = Math.max(4, c + 1); px.set(x, low + v, tones[G.clamp(c, 0, 5)]); }
    }
    return px;
  }
  /* ---- the well: stones, two posts, a small roof; while somebody draws water the crank turns and the bucket goes down and comes up full ---- */
  function pail(px, x, y, full) { lay(px, function (p) { p.stamp(x, y, BUCKET); if (!full) p.rect(x + 1, y + 3, 4, 1, 'a'); }); }
  G.defBuild('well', { sw: 44, sh: 47, line: false, snow: false, draw: function (px, o) {
    var n = kind(o), winter = o.season === 3, B = G._.brush, x, y, i, d, ramp = B.RAMP[['shingle', 'tile', 'shingle', 'slate'][n]];
    lay(px, function (p) {                                             // the wall and, on its rim, the slabs people lean on
      ringwall(p, 21.5, 29, 12, 14.4, 4.4, 5 + n);
      for (y = 23; y < 36; y++) for (x = 5; x < 39; x++) { d = Math.hypot((x - 21.5) / 15.6, (y - 28.5) / 5.6); i = Math.hypot((x - 21.5) / 11.4, (y - 28.5) / 3.4); if (d > 1 || i < 1) continue; var a = Math.atan2((y - 28.5) * 2.8, x - 21.5) / 6.2832 * 11 + 0.3; p.set(x, y, a - Math.floor(a) < 0.12 ? '4' : winter && hash(x >> 1, y, 4) < 0.7 ? 'w' : y > 31 ? (i < 1.12 ? 'w' : x > 28 ? '2' : '1') : x < 16 ? '1' : x > 30 ? '3' : '2'); }
      for (x = 8; x < 36; x++) { y = Math.round(28.5 + 5.6 * Math.sqrt(1 - Math.pow((x - 21.5) / 15.6, 2))); p.set(x, y + 1, '4'); }
    });
    for (y = 25; y < 33; y++) for (x = 9; x < 35; x++) if (Math.hypot((x - 21.5) / 11.4, (y - 28.5) / 3.4) < 1) px.set(x, y, y < 27 ? '5' : y < 28 ? 'I' : y > 29 && Math.hypot((x - 21.5) / 9.6, (y - 31) / 1.8) < 1 ? 'm' : 'k');
    lay(px, function (p) { [[5, 36], [36, 36]].forEach(function (q, k) { p.rect(q[0], 11, 3, 24, 'c').rect(q[0], 11, 1, 24, 'd').rect(q[0] + 2, 11, 1, 24, 'b').set(q[0] + 1, 26, 'b').set(q[0] + 1, 32, 'a').rect(q[0], 34, 3, 2, 'b'); }); });
    lay(px, function (p) { p.rect(7, 18, 31, 3, 'c').rect(7, 18, 31, 1, 'd').rect(7, 20, 31, 1, 'b').rect(16, 17, 11, 5, 'e').rect(16, 21, 11, 1, 'c').rect(16, 17, 11, 1, 'E'); for (x = 17; x < 27; x += 3) p.rect(x, 17, 1, 5, 'd'); });
    if (n === 0) lay(px, function (p) { blade(p, 8, 40, 0.93, 6, 2, leafy(o.season, 0.2)); blade(p, 10, 41, 0.06, 6, 2, leafy(o.season, 0.4)); blade(p, 6, 42, 0.8, 5, 1.7, leafy(o.season, 0.7)); }); else if (!winter) { px.posy(8, 43, B.rows(n === 2 ? '.C.\nCxC' : '.w.\nwvw'), [[-3, 4], [2, 5]], 0); }
    pail(px, 32, 37, true); if (!winter) px.tuft(25, 45, 0, 0.6);
    lay(px, function (p) {                                             // the roof, one plane toward us and a glimpse of the other
      function inside(x, y) { return x >= 3 - (y - 3) * 0.18 && x <= 39 + (y - 3) * 0.18; } p.tiles(1, 3, 42, 14, inside, ramp, 6 + n); for (x = 3; x <= 39; x++) p.set(x, 2, ramp[x % 6 ? 5 : 3]).set(x, 3, ramp[x % 6 ? 3 : 1]); if (winter) p.snowed(1, 2, 42, 14, inside, 4 + n); for (x = 1; x <= 41; x++) p.set(x, 15, winter ? '1' : 'd').set(x, 16, 'b');
    });
    px.shade(16, 17, 11, 1).shade(5, 17, 3, 3).shade(36, 17, 3, 3);
  }, parts: [
    /* light that wanders on the water down there */
    { x: 12, y: 29, w: 20, h: 4, n: 8, ms: 260, draw: function (px, f, o) { [[3, 1], [9, 2], [13, 1], [7, 1]].forEach(function (q, i) { var k = (f + i * 3) % 8; if (k < 4) px.set(q[0] + k, q[1], k === 1 || k === 2 ? 'O' : 'o').set(q[0] + k + 1, q[1], 'n'); }); } },
    { x: 14, y: 21, w: 15, h: 17, n: 10, ms: 230, when: function (q) { return !q.use; }, draw: function (px, f) { var by = [0, 0, 1, 1, 0, 0, 0, -1, -1, 0][f]; px.rect(7, 0, 1, 3, 'E'); pail(px, 5 + by, 3, false); } },
    { x: 8, y: 12, w: 36, h: 24, n: 20, ms: 105, when: 'use', draw: function (px, f) {
      var deep = f < 8 ? f * 1.7 : f < 11 ? 13 : f < 19 ? 13 - (f - 10) * 1.6 : 0, up = f > 10, y = 12 + Math.round(deep), a = (f < 8 ? f : f < 11 ? 8 : 18 - f) / 8 * 6.2832 * 2, q = new G.Px(36, 24), x, j; q.rect(13, 9, 1, Math.max(2, y - 9), 'E'); pail(q, 11, y, up); if (up && f % 3 !== 1) q.set(13, y + 9, 'O').set(14, y + 11, 'o');
      for (j = 0; j < 24; j++) for (x = 0; x < 36; x++) if (q.get(x, j) !== '.' && j + 12 < 28.5 + 3.2 * Math.sqrt(Math.max(0, 1 - Math.pow((x + 8 - 21.5) / 11.4, 2)))) px.set(x, j, q.get(x, j));
      lay(px, function (p) { var cx = 31, cy = 7, hx = Math.round(cx + Math.sin(a) * 1.4), hy = Math.round(cy - Math.cos(a) * 4); p.line(cx, cy, hx, hy, '3').rect(hx, hy, 3, 1, 'e').set(cx, cy, '1'); }); } },
    { x: 37, y: 15, w: 7, h: 11, n: 1, when: function (q) { return !q.use; }, draw: function (px) { lay(px, function (p) { p.rect(2, 4, 1, 4, '3').rect(2, 8, 3, 1, 'e').set(2, 4, '1'); }); } }
  ] });

  /* ---- the bathhouse: a brick hall with a dome, three arches, and in front of it the warm pool with its steam ---- */
  function arch(px, cx, y0, half, foot, inside, seed) {                // an opening with a ring of bricks around it; inside(x, y) paints what one sees through it
    for (var y = y0 - 3; y <= foot; y++) for (var x = Math.floor(cx - half - 3); x <= cx + half + 3; x++) { var dy = y0 + half - y, d = dy > 0 ? Math.hypot(x - cx, dy) : Math.abs(x - cx); if (d <= half) px.set(x, y, inside(x, y, d)); else if (d <= half + 2.6 && dy > -1) px.set(x, y, Math.floor((Math.atan2(dy, x - cx) + 7) * (half + 1.5) / 2.2) % 2 ? (d > half + 1.6 ? 'J' : 't') : 'V'); }
    return px;
  }
  var BATHER = [['..kk..', '.kkkk.', '.7777.', '.k77k.', '.7887.'], ['..aa..', '.aabb.', '.9889.', '.k88k.', '.8998.'], ['..cd..', '.cddd.', '.6776.', '.k67k.', '.6776.'], ['.wwww.', 'w1w11w', '.7887.', '.k77k.', '.7887.']];
  G.defBuild('bathhouse', { sw: 60, sh: 74, line: false, snow: false, lights: [[30, 40, 3.4], [30, 60, 2.6]], smoke: [51, 5], draw: function (px, o) {
    var n = kind(o), winter = o.season === 3, night = o.night, B = G._.brush, x, y, i, ramp = B.RAMP[['tile', 'teal', 'tile', 'slate'][n]];
    lay(px, function (p) { p.bricks(48, 7, 53, 24, 5).rect(47, 5, 8, 2, '2').rect(47, 5, 8, 1, winter ? 'w' : '1').rect(49, 5, 4, 1, 'I'); for (y = 7; y < 25; y++) p.shadeAt(53, y); });
    /* the dome with its little round lights, behind the edge of the roof */
    lay(px, function (p) {
      for (y = 3; y < 24; y++) for (x = 10; x < 50; x++) { var u = (x - 29.5) / 16, v = (y - 22) / 18.5, d = u * u + v * v; if (d > 1 || y > 22) continue; var l = -u * 0.62 - v * 0.62 + Math.sqrt(1 - d) * 0.62, rib = Math.abs(Math.sin(Math.asin(G.clamp(u / Math.sqrt(1.02 - v * v), -1, 1)) * 5)) < 0.16; p.set(x, y, winter && v < -0.36 - Math.abs(u) * 0.2 + B.noise(x / 4, 1, 6) * 0.24 ? (u > 0.3 ? '1' : 'w') : l > 0.98 ? 'U' : l > 0.62 ? (rib ? 'Z' : 'Y') : l > 0.2 ? (rib ? '4' : 'Z') : rib ? 'I' : '4'); }
      [[23, 11], [29, 8], [35, 11], [20, 16], [27, 15], [33, 16], [39, 17]].forEach(function (q) { p.rect(q[0], q[1], 2, 2, night ? 'x' : 'l').set(q[0], q[1], night ? 'w' : 'n'); }); p.rect(28, 1, 3, 3, 'v').set(28, 1, 'X').set(30, 3, 't');
    });
    lay(px, function (p) {                                             // the hall
      p.bricks(3, 28, 56, 60, 6 + n); p.rect(3, 28, 1, 32, 'J').rect(55, 28, 2, 32, 'W');
      p.tiles(1, 21, 58, 26, function (x, y) { return x >= 3 - (y - 21) / 3 && x <= 56 + (y - 21) / 3; }, ramp, 8); if (winter) for (x = 2; x < 58; x++) for (y = 21; y < 24 + B.noise(x / 4, 1, 5) * 3; y++) p.set(x, y, y > 22 + B.noise(x / 4, 1, 5) * 3 ? 'O' : x > 44 ? '1' : 'w'); p.rect(1, 27, 58, 1, 'E').rect(1, 28, 58, 1, 'd').rect(1, 29, 58, 1, 'a');
      [[13, 6.4, 37], [30, 7.4, 34], [47, 6.4, 37]].forEach(function (a, k) {
        arch(p, a[0], a[2], a[1], 58, function (x, y, d) { if (night) { var q = Math.hypot(x - a[0], y - 44) / 4 + (hash(x, y, 7) - 0.5) * 0.3; return q < 1.2 ? 'x' : q < 2.2 ? 'v' : q < 3.3 ? 'u' : 'W'; } return y < a[2] + 4 || x < a[0] - a[1] + 2 ? 'f' : y > 54 ? '5' : (x + (Math.floor(y / 3) & 1) * 2) % 4 === 0 && y % 3 === 0 ? 'H' : 'D'; }, k);
        p.rect(Math.floor(a[0]), Math.round(a[2]), 1, 4, night ? 'V' : 'b').stamp(Math.floor(a[0]) - 1, Math.round(a[2]) + 4, night ? ['vXv', 'XwX', 'vXv'] : ['.v.', 'vxu', '.t.']);
      }); p.shade(3, 30, 54, 3);
    });
    /* the pool: a rim of pale stone, warm water, steps, a spout in the shape of a fish */
    lay(px, function (p) {
      for (y = 50; y < 74; y++) for (x = 0; x < 60; x++) { var cut = Math.max(0, 55 - y) + Math.max(0, y - 68), a = Math.min(x - 1, 58 - x) - cut, b = Math.min(y - 50, 73 - y); if (a < 0 || b < 0) continue; if (a > 3 && y > 52 && y < 69) { p.set(x, y, 'F'); continue; } p.set(x, y, y > 71 ? '4' : y > 69 ? ((x + (y > 70 ? 3 : 0)) % 9 === 0 ? '4' : '2') : winter && hash(x >> 1, y >> 1, 4) < 0.6 ? 'w' : (x * 2 + y) % 17 === 0 ? '3' : x > 50 ? '2' : y < 53 || x < 6 ? 'w' : '1'); }
    });
    for (y = 53; y < 69; y++) for (x = 1; x < 59; x++) if (px.get(x, y) === 'F') px.set(x, y, y < 55 ? 'D' : y > 65 && x > 34 && x < 46 ? 'H' : B.noise(x / 7, y / 2.4, 3) > 0.62 ? 'D' : 'F');
    lay(px, function (p) { p.stamp(26, 46, ['..344..', '.23445.', '23k3445', '1233444', '.12334.', '..344..']); });
    lay(px, function (p) { var c = ['rw', 'nw', 'xw', 'Aw'][n]; for (x = 0; x < 8; x++) for (y = 0; y < 7 - (x > 5 ? 1 : 0); y++) p.set(46 + x, 66 + y, c[(x >> 1) % 2]); p.rect(46, 72, 8, 1, '2'); });       // somebody's towel
    lay(px, function (p) { p.stamp(4, 62, POT.slice(2)); }); if (!winter && n % 2) px.tuft(3, 73, 0, 0.6);
  }, parts: [
    { x: 4, y: 53, w: 52, h: 16, n: 8, ms: 210, draw: function (px, f, o) { for (var k = 0; k < 16; k++) { var t = (f / 8 + hash(k, 1, 6)) % 1, x = Math.floor(3 + hash(k, 2, 6) * 42 + t * 4), y = 2 + Math.floor(hash(k, 3, 6) * 12), len = t < 0.6 ? Math.round(4 * Math.sin(t / 0.6 * 3.14)) : 0; for (var i = 0; i < len; i++) px.set(x + i, y, i === 0 && len > 2 ? (o.night ? 'x' : 'w') : o.night && k % 3 === 0 ? 'v' : 'H'); } } },
    { x: 28, y: 51, w: 6, h: 9, n: 6, ms: 110, draw: function (px, f) { px.falling(1, 0, 5, 2, f, 6).set((f * 2) % 5, 6, 'w').set((f * 3 + 2) % 6, 7, 'O').set((f + 4) % 6, 6, 'O'); } },
    /* somebody up to the neck in it, who drifts a little and closes their eyes */
    { x: 8, y: 53, w: 44, h: 14, n: 20, ms: 260, when: 'use', draw: function (px, f, o) { var x = 4 + Math.round(3 + 3 * Math.sin(f / 20 * 6.2832)), y = 2 + (f % 10 < 5 ? 0 : 1), who = BATHER[kind(o)], shut = f % 10 > 6; lay(px, function (p) { p.stamp(x, y, shut ? who.map(function (r, j) { return j === 3 ? r.replace(/k/g, who[4][1] === '9' ? '0' : '9') : r; }) : who); }); px.rect(x - 2, y + 5, 10, 1, 'H').rect(x - 3 + f % 3, y + 6, 4, 1, 'D').rect(x + 5 - f % 3, y + 6, 4, 1, 'H'); } },
    { hot: 1, x: 0, y: 18, w: 60, h: 44, n: 12, ms: 190, draw: function (px, f, o) { [[14, 41, 2], [29, 40, 5], [44, 42, 9], [37, 38, 7]].forEach(function (q, i) { px.smoke(q[0], q[1], (f + q[2]) % 12, 12, { puffs: 3, high: 26, far: 5, size: 3.3, tones: 'w1' + (o.night ? '2' : 'O') }); }); } }
  ] });

  /* ---- a building site. It takes the size of the footprint, o.w by o.h in tiles, and belongs to what is being built there (o.what): behind the scaffold stands that very house, as far as it has come (o.done, 0 to 1).
     First stakes, a cord and heaps of material, then the frame, then walls and roof from the ground up, while the heaps get smaller. ---- */
  /* What lies there ready, by what it is made of: a heap about 15 wide and up to 11 high whose foot is on row 11; n: 3 is a full one, 1 the last of it. */
  var HEAP = {
    log: function (p, n) { [[0, 7], [5, 7], [10, 7], [2, 3], [8, 3], [5, -1]].slice(0, [0, 2, 5, 6][n]).forEach(function (q) { p.stamp(q[0], q[1], LOGEND); }); },
    plank: function (p, n) { for (var i = 0; i < n * 2 + 1; i++) { var x = i % 2, y = 10 - i * 2; p.rect(x, y, 15 - x * 2, 1, 'e').rect(x, y + 1, 15 - x * 2, 1, 'c').set(x, y, 'E').set(14 - x, y, 'b').set(14 - x, y + 1, 'a').set(x + 4 + i, y, 'd'); } },
    stick: function (p, n) { for (var i = 0; i < n * 4; i++) { var y = 10 - (i >> 1); p.line(hash(i, 1, 3) * 3, y, 12 + hash(i, 2, 3) * 3, y - 2 + hash(i, 3, 3) * 3, 'cdbe'[i % 4]); } p.rect(7, 11 - n * 2, 1, n * 2, 'E'); },
    stone: function (p, n) { [[1, 0, 6], [0, 7, 6], [2, 5, 2], [3, 11, 5]].slice(0, n + 1).forEach(function (q) { p.stamp(q[1], q[2], STONES[q[0]]); }); },
    brick: function (p, n) { p.bricks(0, 11 - n * 3, 13, 11, 4).rect(0, 10 - n * 3, 14, 1, 'J').rect(12, 11 - n * 3, 2, n * 3 + 1, 'V'); if (n > 1) p.rect(2, 7 - n * 3, 6, 3, 't').rect(2, 7 - n * 3, 6, 1, 'J').rect(7, 8 - n * 3, 1, 2, 'V'); },
    clay: function (p, n) { p.poly([[0, 11], [3, 9 - n * 2], [7, 7 - n * 2], [11, 9 - n * 2], [14, 11]], 'P'); for (var y = 0; y < 12; y++) for (var x = 0; x < 15; x++) if (p.get(x, y) !== '.') { var l = x * 0.8 + y * 0.5 + hash(x >> 1, y, 5) * 3; p.set(x, y, l < 7 ? 'Q' : l < 11 ? 'P' : l < 14 ? 'R' : 'T'); } p.line(10, 2, 6, 8, 'c').line(11, 2, 7, 8, 'd').rect(9, 1, 4, 1, 'd'); },
    reed: function (p, n) { [[0, 1], [5, 0], [10, 2]].slice(0, n).forEach(function (q) { for (var x = 0; x < 5; x++) for (var y = q[1] + (x + q[0]) % 3 - 1; y < 12; y++) { var in_ = Math.abs(y - 6) < 2 && (x === 0 || x === 4); if (!in_) p.set(q[0] + x, y, y > 4 && y < 7 ? 'c' : 'Eeedc'[x]); } }); },
    leaf: function (p, n) { for (var i = 0; i < n * 3; i++) blade(p, 2 + hash(i, 1, 5) * 11, 9 - hash(i, 2, 5) * n * 1.6, 0.3 + hash(i, 3, 5) * 0.4, 6, 2, 'jihg'); },
    concrete: function (p, n) { [[0, 7], [8, 7], [4, 3]].slice(0, n).forEach(function (q) { p.rect(q[0], q[1] + 1, 8, 3, '2').rect(q[0] + 1, q[1], 6, 1, '1').rect(q[0] + 1, q[1] + 4, 6, 1, '3').rect(q[0] + 6, q[1] + 1, 2, 3, '3').rect(q[0] + 2, q[1] + 2, 3, 1, 'n'); }); },
    steel: function (p, n) { for (var i = 0; i < n + 1; i++) p.rect(i, 9 - i * 3, 14, 1, '2').rect(i, 10 - i * 3, 14, 1, '5').rect(i, 11 - i * 3, 14, 1, '3').rect(i, 9 - i * 3, 1, 3, '1'); },
    glass: function (p, n) { for (var i = 0; i < n; i++) p.pane(i * 4, 1 + i, 6, 10 - i).rect(i * 4, i, 6, 1, 'd').rect(i * 4 + 6, i, 1, 11 - i, 'c'); },
    cloth: function (p, n) { for (var i = 0; i < n; i++) p.rect(1, 9 - i * 3, 12, 3, 'Y').rect(1, 9 - i * 3, 12, 1, 'U').rect(1, 11 - i * 3, 12, 1, 'Z').rect(12, 9 - i * 3, 2, 3, 'U').set(13, 10 - i * 3, 'Z'); },
    crate: function (p, n) { p.planks(1, 1, 13, 11, { dir: 'h', size: 3, ramp: 'bcde' }).rect(1, 1, 1, 11, 'E').rect(13, 1, 1, 11, 'b').rect(1, 1, 13, 1, 'E').rect(4, 1, 1, 11, 'c').rect(10, 1, 1, 11, 'c'); if (n < 2) p.rect(2, 1, 11, 2, 'k'); }
  };
  var SORT = { log: 'log', plank: 'plank', stick: 'stick', stone: 'stone', limestone: 'stone', 'limestone|stone': 'stone', brick: 'brick', clay: 'clay', sand: 'clay', reed: 'reed', grain: 'reed', fiber: 'reed', leaf: 'leaf', concrete: 'concrete', mortar: 'concrete', steel: 'steel', iron: 'steel', copper: 'steel', wire: 'steel', glass: 'glass', cloth: 'cloth', hide: 'cloth' };
  var LOW = /^(field|water_channel|leaf_bed|story_circle|campfire|memorial|painted_rock|pen|pasture|paddock|tree_nursery|fish_pond|trough)$/;       // these have no frame, they grow from one side to the other
  var ready = { key: '', px: null };                 // the finished building, kept while its site is drawn frame by frame
  function finished(o) {
    var key = [o.what, o.w, o.h, Math.floor((o.v || 0) * 4), o.season].join(), q = o.b || {}; if (ready.key === key) return ready.px;
    ready.px = G._.placePx({ id: q.id || 1, k: o.what, w: o.w, h: o.h, v: o.v, state: o.what === 'campfire' ? 1 : 0, look: q.look }, { season: o.season, night: false }); ready.key = key; return ready.px;
  }
  G.defBuild('site', { sw: 60, sh: 82, frames: 4, ms: 260, line: false, snow: false, draw: function (px, o) {
    if (!o.what) o = Object.assign({}, o, { what: 'hut', w: o.w || 3, h: o.h || 2, done: o.done || 0.6 });
    var it = G.item && G.item(o.what), winter = o.season === 3, done = o.done || 0, tw = (o.w || 1) * 16, th = (o.h || 1) * 16, home = finished(o), W = Math.max(tw + 12, home.w), H = Math.max(th + 10, home.h + 4), B = G._.brush, wet = !!it && /^(water|river|sea)$/.test(it.on || ''), era = (it && it.era) || 3;
    var low = !wet && (home.h < th + 8 || LOW.test(o.what) || !!(G._.liesFlat && G._.liesFlat({ k: o.what, w: o.w, h: o.h }))), ox = Math.round((W - home.w) / 2), oy = H - home.h, x0 = Math.round((W - tw) / 2), f = o.frame, x, y, i, top = [], left = [], right = [], first = H, c;
    function part(from, to) { return G.clamp((done - from) / (to - from), 0, 1); }
    function solid(x, y) { return home.get(x - ox, y - oy) !== '.'; }
    px.w = W; px.h = H; px.d = new Array(W * H).fill('.');            // the picture grows to fit
    /* the ground they cleared, or the timbers a boat stands on */
    if (wet) lay(px, function (p) { for (i = 0; i < tw; i += 11) p.rect(x0 + i, H - 9, 2, 8, 'c').rect(x0 + i, H - 9, 1, 8, 'd'); p.rect(x0 - 2, H - 7, tw + 4, 1, 'e').rect(x0 - 2, H - 6, tw + 4, 1, 'c').rect(x0 - 2, H - 5, tw + 4, 1, 'a'); });
    else for (y = H - th; y < H; y++) for (x = x0 - 3; x < x0 + tw + 3; x++) {
      var u = Math.min(x - x0 + 3, x0 + tw + 2 - x), v = Math.min(y - H + th, H - 1 - y), e = Math.min(u, v) + (hash(x >> 1, y >> 1, 3) - 0.5) * 3 - (u + v < 7 ? (7 - u - v) * 0.6 : 0), g = B.noise(x / 6, y / 3, 8); if (e < 0.6) continue;
      px.set(x, y, e < 1.8 ? (winter ? '1' : 'T') : winter && g > 0.6 ? 'O' : g > 0.68 ? 'P' : g < 0.22 ? 'T' : hash(x, y, 9) < 0.03 ? 'Q' : 'R');
    }
    /* the frame: what has a shape already before it has walls */
    for (x = 0; x < W; x++) { y = 0; while (y < H && !solid(x, y)) y++; top.push(y); }
    var wide = top.map(function (t, x) { var m = 0; for (var k = -4; k <= 4; k++) m = Math.max(m, top[G.clamp(x + k, 0, W - 1)]); return m; }).map(function (t, x, l) { var m = H; for (var k = -4; k <= 4; k++) m = Math.min(m, l[G.clamp(x + k, 0, W - 1)]); return Math.max(m, top[x]); });      // without chimneys and flags
    wide.forEach(function (t) { first = Math.min(first, t); });
    var high = H - 3 - first, frame = part(0.08, 0.46), fill = part(0.3, 0.98), upto = H - 3 - high * frame, xs = [], a = 0, z = W - 1; while (a < W && wide[a] > H - 8) a++; while (z > a && wide[z] > H - 8) z--;
    if (!low && frame > 0) lay(px, function (p) {
      var n = Math.max(1, Math.round((z - a - 4) / 11)); for (i = 0; i <= n; i++) xs.push(Math.round(a + 2 + i * (z - a - 5) / n));
      for (y = H - 6; y > upto; y -= 13) for (x = a + 1; x < z; x++) if (y > wide[x] + 2) p.set(x, y, 'd').set(x, y + 1, 'b');
      xs.forEach(function (x) { for (y = Math.max(wide[x] + 1, Math.round(upto - hash(x, 2, 5) * 4)); y < H - 2; y++) p.set(x, y, 'd').set(x + 1, y, y % 13 === 4 ? 'a' : 'b'); });
      for (x = a; x <= z; x++) if (wide[x] > upto) for (y = wide[x]; y < wide[x] + 2 || (x < z && y < wide[x + 1] && y < H - 3) || (x > a && y < wide[x - 1] && y < H - 3); y++) if (y > upto) p.set(x, y, y === wide[x] ? 'e' : 'c');       // rafters along what will be the edge of the roof
    });
    /* what is finished, course by course from the ground up; a bridge from one side to the other */
    if (fill > 0) for (x = 0; x < home.w; x++) {
      var side = wet && it.on === 'river', line = side ? 0 : home.h - 3 - (home.h - 2) * fill - hash(x >> 2, o.what.length, 6) * 5 * (1 - fill), over_ = side && x > home.w * fill + hash(1, 3, 4); if (low && !side) { line = 0; over_ = x > home.w * fill + hash(x >> 2, 1, 5) * 4; }
      for (y = Math.max(0, Math.ceil(line)); y < home.h && !over_; y++) { c = home.d[y * home.w + x]; if (c !== '.') px.set(x + ox, y + oy, y < line + 1 && !low && !side && fill < 1 ? 'k' : y < line + 2 && !low && !side && fill < 1 ? B.LIT[c] || c : c); }
    }
    /* the cord around it */
    if (done < 0.34 || low) {
      var c0 = x0 - 1, c1 = x0 + tw - 1, y1 = H - th + 1, y2 = H - 5; [y1, y2].forEach(function (y, k) { for (x = c0 + 1; x < c1; x++) { var sag = Math.round(1.6 * Math.sin((x - c0) / (c1 - c0) * 3.14)); px.set(x, y - 4 + sag, x % 7 === 3 ? 'E' : 'e'); if (px.get(x, y - 3 + sag) === 'R') px.set(x, y - 3 + sag, 'T'); if ((x - c0) % 14 === 7) px.set(x + (f === 1 ? 1 : 0), y - 3 + sag, 'r').set(x + (f === 1 ? 1 : f === 3 ? -1 : 0), y - 2 + sag, k ? 'r' : 'q'); } });
      [[c0, y1], [c1, y1], [c0, y2], [c1, y2]].forEach(function (q) { lay(px, function (p) { p.rect(q[0], q[1] - 6, 2, 8, 'd').rect(q[0] + 1, q[1] - 5, 1, 7, 'b').set(q[0], q[1] - 6, 'E'); if (winter) p.set(q[0], q[1] - 7, 'w').set(q[0] + 1, q[1] - 7, 'w'); }); });
    }
    /* the scaffold: poles tied with cord, boards to stand on, a ladder, a rope with a bucket that swings a little */
    var stands = !low && high > 34 && done > 0.24 && done < 0.95, deck = [], pole = [x0 - 3, x0 + tw + 1];
    if (stands) {
      for (y = H - 21; y > Math.max(first + 8, upto + 4); y -= 20) deck.push(y); if (tw > 40) pole.splice(1, 0, Math.round(x0 + tw * 0.62)); y = Math.max(3, (deck.length ? deck[deck.length - 1] : H - 21) - 9);
      lay(px, function (p) { pole.forEach(function (x, k) { p.rect(x, y + k * 2, 2, H - 1 - y - k * 2, 'd').rect(x + 1, y + k * 2, 1, H - 1 - y - k * 2, 'b').set(x, y + k * 2, 'E'); }); });
      deck.forEach(function (y, k) { var to = pole.length > 2 && k % 2 ? pole[1] : pole[pole.length - 1]; lay(px, function (p) { p.rect(pole[0] - 1, y, to - pole[0] + 4, 1, 'e').rect(pole[0] - 1, y + 1, to - pole[0] + 4, 1, 'c'); for (x = pole[0] + 7; x < to; x += 13) p.set(x, y, 'c').set(x + 1, y, 'E'); }); px.shade(pole[0], y + 3, to - pole[0] + 2, 2); pole.forEach(function (x) { px.rect(x - 1, y - 1, 4, 1, 'E').set(x + 2, y - 1, 'd'); }); });
      if (deck.length) {
        var lx = pole[pole.length - 1] - 10, ly = deck[0] - 4; lay(px, function (p) { p.line(lx, H - 3, lx + 2, ly, 'e').line(lx + 5, H - 3, lx + 7, ly, 'd'); for (y = H - 6; y > ly + 1; y -= 3) p.rect(lx + 1 + Math.round((H - 3 - y) / (H - 3 - ly) * 2), y, 5, 1, 'd'); });
        y = deck[deck.length - 1]; x = pole[0] + Math.round((pole[1] - pole[0]) * 0.55); var sw = [0, 1, 0, -1][f], long = Math.round(9 + (done * 37) % 9); px.line(x, y + 2, x + sw, y + 2 + long, 'E'); lay(px, function (p) { p.stamp(x - 2 + sw, y + 2 + long, ['.4.4.', 'edddc', 'dcccb', 'ecccb', '.bba.']); });
      }
    }
    /* material, in front and beside, and less of it every day */
    var use = Object.keys((it && it.uses) || { log: 1, stone: 1 }).map(function (k) { return SORT[k] || 'crate'; }).filter(function (k, i, l) { return l.indexOf(k) === i; }).slice(0, tw < 24 ? 1 : tw < 40 ? 2 : 3), n = done < 0.3 ? 3 : done < 0.55 ? 2 : done < 0.86 ? 1 : 0, at = tw < 24 ? [W - 16] : tw < 40 ? [0, W - 16] : [0, W - 17, 17];
    if (n && !(wet && tw < 24)) use.forEach(function (k, i) { var y = H - 13 - (wet ? 5 : i === 2 ? -1 : 0); lay(px, function (p) { HEAP[k](p, n); if (winter) p.snow(1); }, at[i], y, 17, 14); });
    /* what it is going to be: scratched into the ground in the early days, later a plan on a post */
    if (done < 0.6 && !wet && !low && tw > 24) {
      if (era < 4 && done < 0.2) { x = x0 + (tw >> 1) - 5; y = H - (th >> 1) - 6; [[0, 3, 4, 0], [4, 0, 8, 3], [1, 3, 1, 6], [7, 3, 7, 6], [1, 6, 7, 6], [4, 4, 4, 6]].forEach(function (l) { px.line(x + l[0], y + l[1], x + l[2], y + l[3], '@'); }); px.line(x + 11, y - 3, x + 14, y + 5, 'e').set(x + 11, y - 4, 'E'); }
      else if (era > 3) lay(px, function (p) { x = x0 + (tw >> 1) - 4; y = H - 24; var blue = era > 6; p.rect(x + 5, y + 3, 2, 20, 'c').rect(x + 5, y + 3, 1, 20, 'd').rect(x, y, 12, 10, blue ? 'm' : 'U').rect(x, y, 12, 1, 'b').rect(x + 11, y + 1, 1, 9, blue ? 'l' : 'Y').set(x + 11, y + 9 - (f & 1), '.'); [[2, 5, 5, 2], [5, 2, 8, 5], [3, 5, 3, 8], [8, 5, 8, 8], [3, 8, 8, 8]].forEach(function (l) { p.line(x + l[0], y + l[1], x + l[2], y + l[3], blue ? 'O' : 'W'); }); p.set(x + 1, y + 1, 'r').set(x + 10, y + 1, 'r'); });
    }
  } });
})();
