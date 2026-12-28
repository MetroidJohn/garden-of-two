/* Garden of Two — buildings, part 1: homes and gathering places. */
(function () {
  /* ---- shared helpers ---- */
  var hash = G.hash;
  /* A step on a ramp of letters that runs from light to dark; steps past the ends stay on the end. */
  function tone(ramp, n) { n = Math.round(n); return ramp[n < 0 ? 0 : n >= ramp.length ? ramp.length - 1 : n]; }
  /* Paint a rectangle, or any polygon, pixel by pixel: paint(x, y) gives the letter, or nothing to leave that pixel alone. */
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  function fill(px, pts, paint) {
    var m = new G.Px(px.w, px.h).poly(pts, 'k');
    area(px, 0, 0, px.w, px.h, function (x, y) { return m.get(x, y) === 'k' ? paint(x, y) : null; });
  }
  /* Paint something on its own sheet, give it its own dark line and lay it over the picture. */
  function over(px, line, paint) {
    var q = new G.Px(px.w, px.h);
    paint(q);
    px.blit(q.outline(line), 0, 0);
  }
  /* Clear the outermost ring of pixels, so that the dark line round the whole picture has room. */
  function trim(px) { px.rect(0, 0, px.w, 1, '.').rect(0, px.h - 1, px.w, 1, '.').rect(0, 0, 1, px.h, '.').rect(px.w - 1, 0, 1, px.h, '.'); }
  /* A soft wave between 0 and 1 along x, for the lower edge of lying snow. */
  function wave(x, step, s) { var i = Math.floor(x / step), f = x / step - i; f = f * f * (3 - 2 * f); return hash(i, 0, s) * (1 - f) + hash(i + 1, 0, s) * f; }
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
  /* Things that stand around: a clay pot, a basket of fruit. */
  var POT = ['...JttWV...', '..aJJtWWa..', '...JttWV...', '..JttttWV..', '.JJttttWWV.', 'JetttttWWVV', 'JJxtxtxWxVV', 'JttttttWWVV', '.JtttttWWV.', '.VttttWWVV.', '..VWWWWVV..'];
  var BASKET = ['....rr.zz....', '..rrSrqzAy...', '.rSrrqzAzzyr.', 'erreqqyzyrSre', 'eEEeeeeeeeddc', '.dbedbedbecb.', '.bedbedbedbc.', '.dbedbedbecb.', '.bedbedbedba.', '..cdccdccbb..'];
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


  /* ---- leaves ---- */
  var HANG = ['.iihh.', 'iijhhg', 'ijhhhg', 'ijhhhg', 'ijhhgg', '.jhhg.', '.ijg..', '..j...'];
  var STAND = ['..j...', '.iij..', '.ijhg.', 'iijhhg', 'ijhhhg', 'ijhhhg', 'ijhhgg'];
  var SIDE = ['....iiiii..', '..iiiihhhh.', 'jjjjjjjjhhh', '.hhhhhhhgg.', '...hhggg...'];
  var DOWNOUT = ['....iihh.', '..iiijhhh', '.iiijhhhg', 'iiijhhhg.', 'iijhhgg..', 'jjhgg....', 'j........'];     // tip down and to the left
  var UPOUT = ['jj.......', '.jji.....', '.iijihh..', '.iiijhhh.', '..iihjhhh', '...hhhjhg'];     // tip up and to the left
  var GREAT = [
    '......iiiiih....',
    '...iiihiiihiihh.',
    '..iiihiiihiihhhh',
    '.iiihiiihiihhhhg',
    'jjjjjjjjjjjjjjjj',
    '.ihhghhhghhhghhg',
    '..hhhghhhghhhggg',
    '...hhhghhhghhgg.',
    '......ggggggg...'
  ];
  function mirror(rows) { return rows.map(function (r) { return r.split('').reverse().join(''); }); }
  /* Picked leaves turn with the year: green, gold and orange in autumn, dry and brown in winter. n is one leaf's own lot. */
  function turned(q, season, n) {
    var a = season === 3 ? { j: 'e', i: 'd', h: 'c', g: 'b' } : season !== 2 || n < 0.35 ? null : n < 0.7 ? { j: 'X', i: 'x', h: 'v', g: 'd' } : { j: 'x', i: 'v', h: 'u', g: 't' };
    return a ? q.swap(a) : q;
  }
  function leafLine(season) { return season === 3 ? 'a' : season === 2 ? 'b' : 'f'; }
  function leafAt(px, x, y, rows, season) {
    over(px, leafLine(season), function (q) { turned(q.stamp(Math.round(x), Math.round(y), rows), season, hash(Math.round(x * 3), Math.round(y * 5), 7)); });
  }

  /* ---- walls and roofs ---- */
  /* Brickwork in running bond with pale joints, darker under the eaves and on the right. */
  function bricks(px, x0, y0, w, h, seed) {
    area(px, x0, y0, w, h, function (x, y) {
      var row = Math.floor(y / 3), i = x + (row & 1) * 2 + 50, shade = (x > x0 + w - Math.max(3, w * 0.16) ? 1 : 0) + (y < y0 + 2 ? 1 : 0);
      return y % 3 === 2 || i % 5 === 4 ? tone('dcb', shade) : shade ? tone('tba', shade) : hash(Math.floor(i / 5), row, seed) < 0.12 ? 's' : 't';
    });
  }
  /* Round-ended roof tiles in overlapping rows, as steps on a ramp: 1 lit top, 2 tile, 3 gap, 4 deep gap. Whole tiles right of `dark` lie in shade. */
  function tile(x, y, dark) {
    var row = Math.floor(y / 4), at = x + (row & 1) * 2 + 40, i = at % 4, j = y % 4, k = i === 3 ? 3 : j === 0 && i < 2 ? 1 : 2;
    if (j === 3) k = i === 0 || i === 3 ? 4 : 3;
    return k + (at - i - 40 > dark + hash(row, 1, 5) * 5 ? 1 : 0);
  }
  /* A straw's shade from its own lot h, how many pixels it lies above the lower edge (left) and below the upper one (below), and the light. */
  function straw(h, left, below, light, winter) {
    if (winter && left > 2.5 + h * 2.5) return left < 3.5 + h * 2.5 || light > 0.5 ? 'O' : 'w';
    return tone('Eedcb', (below < 1.2 ? 3 : 1 + (h < 0.25 ? 1 : h > 0.82 ? -1 : 0) - (left < 1 ? 1 : 0)) + light);
  }
  /* A cone of straw laid in rings: tip at (cx, y0), eaves rx wide at y1, the near edge hanging ry lower in the middle. */
  function cone(px, cx, y0, y1, rx, ry, rings, seed, winter) {
    var x, y, t, s, c, i, step, ring, strand, below, left;
    for (y = y0; y <= y1 + ry + 2; y++) for (x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
      for (t = (y - y0) / (y1 - y0 + ry), i = 0; i < 8; i++) {        // find how far down the cone and how far round this pixel lies
        s = Math.max(-1, Math.min(1, (x - cx) / (Math.max(t, 0.02) * rx))); c = Math.sqrt(1 - s * s); t = (y - y0) / (y1 - y0 + ry * c);
      }
      if (Math.abs(x - cx) > t * rx + 0.6) continue;
      step = (y1 - y0 + ry * c) / rings; ring = Math.min(rings - 1, Math.floor(t * rings));
      strand = Math.floor((Math.asin(s) / Math.PI + 0.5) * Math.PI * rx * (ring + 0.75) / rings / 2.1);
      below = (t * rings - ring) * step; left = step - below + Math.round((hash(strand, ring, seed) - 0.5) * 3);
      if (left < 0) { if (ring === rings - 1) continue; ring++; below = -left; left = step; }
      px.set(x, y, straw(hash(strand, ring, seed + 1), left, ring > 0 ? below : 9, s < -0.25 && s > -0.9 ? -0.5 : s > 0.82 ? 1.5 : s > 0.4 ? 1 : 0, winter));
    }
  }
  /* A straight slope of straw facing us, from (x0..x1) at y0 to one pixel wider for every `flare` rows further down. */
  function slope(px, x0, x1, y0, y1, flare, rings, seed, winter) {
    var step = (y1 - y0 + 1) / rings;
    area(px, 0, y0, px.w, y1 - y0 + 3, function (x, y) {
      var l = x0 - (y - y0) / flare, r = x1 + (y - y0) / flare, ring = Math.min(rings - 1, Math.floor((y - y0) / step)), strand, below, left;
      if (x < l - 0.5 || x > r + 0.5) return null;
      strand = Math.floor((x - l) / (r - l) * (x1 - x0) / 2);
      below = y - y0 - ring * step; left = step - 1 - below + Math.round((hash(strand, ring, seed) - 0.5) * 3);
      if (left < 0) { if (ring === rings - 1) return null; ring++; below = -left; left = step; }
      return straw(hash(strand, ring, seed + 1), left, ring > 0 ? below : 9, x > x1 - 4 ? 1 : x < x0 + 8 ? -0.5 : 0, winter);
    });
  }

  /* A brick chimney on the right of a roof, its top at y. */
  function chimney(px, y, h) { bricks(px, 33, y + 2, 6, h, 2); px.rect(32, y, 8, 2, '2').rect(32, y + 1, 8, 1, '3').rect(34, y, 4, 1, 'k'); }

  /* ---- doors, windows, flowers ---- */
  /* A plank door 7 wide and 11 high in its frame; ramp is lit, plank, joint. */
  function door(px, x, y, ramp) {
    px.rect(x - 1, y - 1, 9, 12, 'b').rect(x - 1, y - 1, 9, 1, 'c').rect(x - 1, y - 1, 1, 12, 'c');
    area(px, x, y, 7, 11, function (i, j) { return (j - y) % 6 === 2 ? ramp[2] : ramp[(i - x) % 3]; });
    px.set(x + 5, y + 6, 'x');
  }
  /* Glass: pale stripes of sky by day, lamplight at night. bar(i, j) says where the glazing bars run. */
  function glass(px, x, y, w, h, night, frame, bar) {
    px.rect(x - 1, y - 1, w + 2, h + 2, frame);
    area(px, x, y, w, h, function (a, b) {
      a -= x; b -= y;
      if (bar && bar(a, b)) return frame;
      if (night) return b === h - 1 || a === w - 1 ? 'v' : a + b < (w + h) / 2.6 ? 'X' : 'x';
      return (a + b) % 8 === 2 || (a + b) % 8 === 3 ? 'O' : b === 0 ? 'm' : (a + b) % 8 < 5 ? 'o' : 'n';
    });
  }
  /* Leaves and blossoms along a line, w wide, two high; colors are the blossoms to choose from. */
  function blooms(px, x, y, w, seed, colors) {
    for (var i = 0; i < w; i++) {
      px.set(x + i, y + 1, hash(i, 1, seed) < 0.4 ? 'g' : 'h');
      if (hash(i, 2, seed) < 0.62) px.set(x + i, y + (hash(i, 3, seed) < 0.6 ? 0 : 1), colors[Math.floor(hash(i, 4, seed) * colors.length)]);
    }
  }
  function flowerbox(px, x, y, w, seed, colors, winter) {
    px.rect(x, y + 2, w, 2, 'c').rect(x, y + 3, w, 1, 'b');
    blooms(px, x, y, w, seed, winter ? 'w' : colors);                 // in winter only snow lies on the leaves
  }
  /* A plant climbing up the corner of a wall from y1 to y0: w wide at its foot, thinner toward the top, leaning on the right side if dir is -1. */
  function climber(px, x, y0, y1, w, dir, seed, flower) {
    over(px, 'f', function (q) {
      for (var j = y0; j < y1; j++) for (var i = 0; i < w * (0.3 + 0.7 * (j - y0) / (y1 - y0)) + hash(1, j >> 1, seed) * 2 - 0.5; i++) {
        var r = hash(i, j, seed + 1);
        q.set(x + i * dir, j, flower && r < 0.12 ? flower : r < 0.42 ? 'i' : r < 0.82 ? 'h' : 'g');
      }
    });
  }
  /* A tuft of grass at the foot of something; it yellows in autumn and hides under the snow in winter. */
  function tuft(px, x, y, season) {
    if (season === 3) return;
    var q = G.Px.rows(['..i.', 'i.hi', 'hihg']);
    px.blit(season === 2 ? q.swap({ i: 'e', h: 'd', g: 'c' }) : q, x, y);
  }

  /* ---- things that stand around: each drawn once, used wherever people keep them ---- */
  var THING = {
    fruit: ['...rr.zz...', '..rSrqzAy..', '.zAyqqyzrq.', 'EyyrSrqrrqd', '.EEEeeeeed.', 'edcedcedcdb', 'cedcedcedcb', 'dcedcedcedb', '.cedcedccb.', '..bcbcbbb..'],
    grain: ['...vxvv....', '..vXxvxvd..', '.vxvvxvvvd.', 'EvvdvvdvdEd', '.EEEeeeeed.', 'edcedcedcdb', 'cedcedcedcb', 'dcedcedcedb', '.cedcedccb.', '..bcbcbbb..'],
    roots: ['..h.i..h...', '..ihi.hi...', '.suushsuu..', 'EsutsuusutE', '.EEEeeeeed.', 'edcedcedcdb', 'cedcedcedcb', 'dcedcedcedb', '.cedcedccb.', '..bcbcbbb..'],
    pot: ['..sSSSst..', '.taappaat.', '..sSsstt..', '.sSsssttb.', 'sSSssssttb', 'tSsssssttb', 'tpspspsptb', 'tsssssttbb', '.tssstttb.', '..ttttbb..'],
    jar: ['....pp....', '..sSSstt..', '..tppppt..', '...Sstt...', '.ttSsttbt.', 't.sSsstb.t', 't.Ssssttbt', '.tSssssttb',
      '.pppppppp.', '.tvstvstvb', '.pppppppp.', '..Sssttb..', '..tssttb..', '...tttb...'],
    crate: ['.EEEEEEEEEEE.', 'EeeeeeeeeeeeE', 'EEEEEEEEEEEEd', 'EebbbbbbbbbEd', 'EebccbccbeEed', 'EebccbcceEbed', 'EebccbeEbcbed', 'EebceEebccbed', 'EeeEebccbccEd', 'EeeeeeeeeeeEd', 'ddddddddddddc'],
    sack: ['..wE.ed..', '...Eed...', '...ttt...', '..wEEed..', '.wEEEeed.', 'wEEEEeeed', 'EEEEeeeed', 'EEEeeeedd', 'EEeeeeddd', '.eeeeddd.'],
    log: ['.dddc.', 'dEeeec', 'deccec', 'deEcec', 'ceeeeb', '.ccbb.'],
    sticks: ['...Edddd.dddddd...', '.Eb.bbbbEbbbbEbcd.', '..EddcddEdddcEddcc', 'Eedbbbbbebbbbebbb.', '.bbEdcddEcdddEccde', '..Eebbbbebbbbebbb.', '....cccc.cccbb....'],
    apple: ['...b.i.', '..rrbr.', '.rSrrrq', '.rrrrqq', '.rrrqqp', '..qqpp.'],
    fig: ['..hh..', '..zz..', '.zAzy.', 'zAzzyy', 'zzzyyy', '.yyyy.'],
    stone: ['..122.', '.12233', '122334', '223344'],
    smallpot: ['.sSst.', '..tt..', '.sSst.', 'sSsstb', 'tssstb', 'ttsttb', '.tttb.'],
    bucket: ['..e..', '.e.e.', 'EeeeE', 'dakab', 'EdcdE', 'dcdcb', '.ccb.']
  };
  function put(px, name, x, y) { over(px, 'a', function (q) { q.stamp(x, y, THING[name]); }); }

  /* ---- the shared pile ---- */
  G.defBuild('stock', { sw: 34, sh: 32, draw: function (px, o) {
    var s = o.season;
    if (o.state < 2) { leafAt(px, 1, 21, GREAT, s); leafAt(px, 17, 21, mirror(GREAT), s); }        // two great leaves keep things off the ground
    else over(px, 'a', function (q) {                                  // later a mat of reeds, then boards
      area(q, 2, 22, 30, 8, function (x, y) { return o.state === 2 ? ((x + (y & 1) * 2) % 4 < 2 ? 'e' : 'd') : x % 6 === 1 ? 'b' : y > 27 ? 'c' : y === 27 ? 'e' : 'd'; });
    });
    if (o.state === 0) {
      over(px, 'a', function (q) { q.line(4, 25, 16, 20, 'c').line(4, 24, 16, 19, 'd').set(12, 19, 'd'); });
      over(px, 'b', function (q) { q.line(4, 19, 15, 24, 'c').line(4, 18, 15, 23, 'e').set(8, 18, 'e').set(9, 17, 'd'); });
      put(px, 'fig', 23, 18); put(px, 'apple', 16, 20);
    } else if (o.state === 1) {
      put(px, 'sticks', 13, 15); put(px, 'fruit', 3, 14); put(px, 'fig', 23, 21); put(px, 'stone', 17, 24);
    } else if (o.state === 2) {
      put(px, 'log', 2, 11); put(px, 'log', 8, 11); put(px, 'log', 14, 11); put(px, 'log', 5, 6); put(px, 'log', 11, 6);
      put(px, 'pot', 21, 8); put(px, 'fruit', 3, 18); put(px, 'roots', 15, 19); put(px, 'stone', 26, 25);
    } else {
      put(px, 'crate', 2, 7); put(px, 'jar', 14, 3); put(px, 'jar', 22, 4);
      put(px, 'sack', 23, 20); put(px, 'fruit', 2, 18); put(px, 'grain', 12, 19);
    }
    trim(px);
  } });

  /* The first bed: a nest of leaves and fern around two hollows of dry grass. Whoever sleeps lies in full view, their feet three rows above the lower edge: the middle stays free. */
  G.defBuild('leaf_bed', { sw: 44, sh: 34, line: false, snow: false, draw: function (px, o) {
    var s = o.season, n = kind(o), i, x, y, a, l = [], straw = new G.Px(44, 34);
    for (i = 0; i < 22; i++) { a = i / 22; l.push([21.5 + Math.sin(a * 6.2832) * (12.2 + hash(i, n, 4)), 17 - Math.cos(a * 6.2832) * (7 + hash(i, n, 5)), a + (hash(i, n, 1) - 0.5) * 0.07, 7 + hash(i, n, 2) * 1.4 - Math.abs(Math.cos(a * 6.2832)) * 0.6, 2.4 + hash(i, n, 3) * 0.6, hash(i, n, 6)]); }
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

  G.defBuild('campfire', { sw: 28, sh: 42, frames: 8, ms: 110, line: false, snow: false, lights: [[14, 28, 3]], smoke: [14, 14], draw: function (px, o) {
    var cold = o.state === 1, f = o.frame + 2, n = kind(o), set = n % 2 ? [[4, 5, 24], [2, 11, 22], [4, 17, 24], [3, 0, 27], [1, 20, 26]] : [[2, 4, 23], [4, 11, 22], [2, 17, 23], [1, 1, 27], [3, 20, 27]];
    function ring(l) { l.forEach(function (q) { lay(px, function (p) { p.stamp(q[1], q[2], STONES[q[0]]); if (cold && o.season === 3) p.snow(1); }); }); }
    function logs(from) {                                              // two logs that lie with their thick ends outside, and burn where they meet
      lay(px, function (p) { p.limb([[22, 34], [22 - from, 34 - from * 0.62]], 5, 'cba').limb([[5, 34], [5 + from, 34 - from * 0.62]], 5, 'dcb').stamp(20, 32, LOGEND).stamp(3, 32, LOGEND); if (cold && o.season === 3) p.snow(1); });
    }
    px.oval(13.5, 31, 10, 6, 'a'); ring(set);
    for (var y = 27; y <= 35; y++) for (var x = 6; x <= 21; x++) {     // embers that breathe, or pale ash
      var d = (x - 13.5) * (x - 13.5) / 62 + (y - 31) * (y - 31) / 17, p = hash(x, y, 3); if (d > 1) continue;
      px.set(x, y, cold ? '554332221w'[G.clamp(Math.floor((1 - d) * 7 + p * 3.4 - (y < 29 ? 2 : 0)), 0, 9)] : 'apqruvxx'[G.clamp(Math.floor((1 - d) * 3.4 + p * 2.2 + 0.5 * Math.sin((f / 8 + p) * 6.283)), 0, 7)]);
    }
    if (cold) { px.line(9, 31, 16, 28, '5').line(9, 32, 16, 29, 'k').line(12, 30, 18, 32, 'I').line(12, 31, 18, 33, 'k').set(16, 28, '4').set(18, 27, 'k').set(17, 28, 'k'); logs(4); for (y = 27; y < 36; y++) for (x = 9; x <= 18; x++) px.set(x, y, { a: 'k', b: 'k', c: 'I', d: '4' }[px.get(x, y)] || px.get(x, y)); ring([[0, 6, 35], [1, 14, 35]]); return; }
    px.glow(13.5, 28, 7.5); logs(12); blaze(px, 13.5, 31, 15, 23, f, 8, 3 + n); logs(6);
    [[12, 29], [11, 30], [13, 30], [15, 29], [16, 30], [14, 31], [12, 31], [10, 31], [17, 31], [13, 28], [14, 28]].forEach(function (q, i) { px.set(q[0], q[1], 'kaurkavkru'[(i * 3 + (f >> 1)) % 10]); });
    blaze(px, 13.5, 33, 8, 9, f + 3, 8, 7, 0, 'uuvxXw'); ring([[0, 6, 35], [1, 14, 35]]); px.lit(9, 35, 9, 1, 1, '12');
  }, parts: [
    /* sparks that go up, and from a fire that went out one last thread of smoke */
    { x: 4, y: 0, w: 20, h: 28, n: 12, ms: 100, draw: function (px, f, o) { if (o.state) { px.steam(9, 26, 17, f, 12, 2); return; } for (var i = 0; i < 4; i++) { var a = (f / 12 + i * 0.27) % 1, x = 9 + (i - 1.5) * 2.2 + Math.sin(a * 7 + i * 2) * 2.6 * a, y = 20 - a * 20; if (a < 0.86) px.set(x, y, a < 0.3 ? 'x' : a < 0.6 ? 'v' : 'u'); } } }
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
      x = 4 + i * 4.7 + (r % 2) * 2.3 + (hash(i, r, 31 + n) - 0.5) * 1.6; y = [20, 15.5, 11, 7][r] + hash(i, r, 32 + n) * 1.4; q = hash(i, r, 33 + n);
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

  G.defBuild('brick_house', { sw: 48, sh: 50, lights: [[24, 39, 3]], smoke: [36, 1], draw: function (px, o) {
    var winter = o.season === 3, n = kind(o), flip = n % 2, x, c = ['HFD', 'onm', 'jih', 'xvd'][n];
    bricks(px, 5, 27, 38, 22, 3 + n);
    px.rect(5, 47, 38, 2, '3'); for (x = 5; x < 43; x++) if (x % 5 === 0) px.set(x, 47, '4').set(x < 40 ? x + 2 : x, 48, '4');
    fill(px, [[6, 6], [41, 6], [45, 27], [2, 27]], function (x, y) {
      var lie = 13 + wave(x, 6, 4) * 7;
      if (winter && y < lie) return y > lie - 1.5 ? 'O' : 'w';
      return tone('srqpK', tile(x, y, 35) - (n === 3 && x > 13 && x < 21 && y > 14 && y < 23 ? 1 : 0));       // one roof has a patch of new tiles
    });
    for (x = 6; x < 42; x++) px.set(x, 4, winter ? 'w' : x % 4 === 1 ? 'p' : 's').set(x, 5, winter ? 'w' : x % 4 === 1 ? 'p' : 'q');
    over(px, 'a', function (q) { chimney(q, 1, 9); });
    x = flip ? 30 : 10;
    over(px, 'a', function (q) { door(q, x, 37, 'edb'); q.rect(x - 1, 48, 9, 1, '1'); });
    x = flip ? 11 : 27;
    over(px, 'a', function (q) {
      glass(q, x, 35, 7, 6, o.night, 'e', function (a) { return a === 3; });
      [x - 4, x + 8].forEach(function (i) { q.rect(i, 34, 3, 8, c[1]).rect(i, 34, 1, 8, c[0]).rect(i + 2, 34, 1, 8, c[2]).rect(i, 37, 3, 1, c[2]); });
      flowerbox(q, x - 1, 41, 9, 5 + n, ['rwx', 'CwB', 'xwr', 'rCw'][n], winter);
    });
    if (n === 2) { climber(px, 5, 30, 49, 3, 1, 21); climber(px, 42, 37, 49, 4, -1, 22); }
    trim(px);
  } });

  /* The model for all houses (design/ART.md): a gabled front part that stands forward, a back part with the door, roofs with a whole plane to be seen, and five things that move. */
  var TH = { roof: ['tile', 'slate', 'tile', 'shingle'], door: ['HFD', 'srq', 'onm', 'xvt'], shutters: ['HFD', 'onm', 'jhg', 'srq'] };
  function gableEdge(x) { return 17 + Math.floor(1.5 * (x <= 17 ? 17 - x : x - 18)); }                 // the front edge of the gable above column x
  G.defBuild('timber_house', { sw: 60, sh: 82, snow: false, lights: [[17, 62, 2.6], [46, 42, 2]], smoke: [46, 3], draw: function (px, o) {
    var n = kind(o), winter = o.season === 3, B = G._.brush, ramp = B.RAMP[TH.roof[n]], yF = gableEdge, x, y, d;
    /* the back part: wall, door, a window under its own eaves */
    px.rect(32, 35, 24, 41, 'U').post(32, 35, 69, 2).post(38, 38, 46, 2).post(54, 35, 69, 2).post(38, 49, 69, 2).rail(32, 55, 46, 3);
    px.window(41, 37, 11, 9, { panes: 2, lit: o.night, sill: false }).rect(40, 45, 13, 1, 'e').stones(32, 70, 55, 75, 3, 51);
    px.door(40, 51, 13, 25, { ramp: TH.door[n], lit: o.night }).shade(32, 35, 24, 3);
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
    G._.brush.doorPart(40, 51, 13, 25, function (o) { return { ramp: TH.door[kind(o)] }; }),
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

  G.defBuild('modern_house', { sw: 48, sh: 52, lights: [[24, 21, 3], [24, 42, 3]], draw: function (px, o) {
    var winter = o.season === 3, n = kind(o), flip = n > 1, night = o.night;
    function X(x, w) { return flip ? 48 - x - w : x; }                 // the same house the other way round, still lit from the left
    /* A flat roof seen from above: a white rim round a bed of low plants, a wooden deck, or snow. */
    function roof(x, y, w, h, deck) {
      px.rect(x, y, w, h, '1').rect(x, y, w, 1, 'w').rect(x, y, 1, h, 'w').rect(x + w - 1, y, 1, h, '2');
      area(px, x + 2, y + 2, w - 4, h - 3, function (i, j) {
        if (winter) return j === y + 2 ? 'O' : 'w';
        if (deck) return j === y + 2 ? 'b' : (i - x) % 3 === 1 ? 'c' : 'd';
        return j === y + 2 ? 'g' : hash(i, j, 6) < 0.06 ? 'xCw'[Math.floor(hash(j, i, 2) * 3)] : hash(i >> 1, j, 5) < 0.35 ? 'i' : hash(i, j, 9) < 0.2 ? 'g' : 'h';
      });
    }
    roof(X(2, 14), 22, 14, 9, true);
    over(px, 'f', function (q) { q.stamp(X(4, 8), 16, ['...ih...', '.iihihg.', 'iihhihhg', 'ihihhhgg', '.hhghgg.', '...cb...', '..w112..', '..w112..']); });          // an olive tree in a tub
    roof(X(14, 32), 2, 32, 11, false);
    area(px, 2, 31, 44, 19, function (x, y) { return x > 42 ? '2' : 'w'; });
    px.rect(X(14, 32), 31, 32, 3, '3').rect(X(14, 32), 31, 32, 1, '4');                         // the shade of the upper floor
    area(px, X(14, 32), 13, 32, 17, function (x, y) { return y > 28 || x > X(14, 32) + 29 ? '2' : 'w'; });
    area(px, X(38, 6), 13, 6, 17, function (x, y) { return x % 2 ? 'c' : y > 27 ? 'c' : 'd'; });
    px.rect(X(2, 12), 26, 12, 1, '4');                                 // the glass rail of the terrace
    area(px, X(2, 12), 27, 12, 4, function (x, y) { return (x - X(2, 12)) % 5 === 0 ? '4' : (x + y) % 5 < 2 ? 'O' : 'o'; });
    over(px, '3', function (q) {
      glass(q, X(18, 16), 16, 16, 9, night, '5', function (a) { return a === 7; });
      q.rect(X(18, 16), 16, 3, 9, '1').rect(X(18, 16) + 1, 16, 1, 9, 'w').rect(X(18, 16) + 14, 16, 2, 9, '1');           // curtains
    });
    over(px, '3', function (q) {
      glass(q, X(20, 22), 36, 22, 13, night, '5', function (a) { return a % 8 === 7; });
      var dark = night ? 't' : 'l', shade = night ? 'w' : 'l';          // an armchair and a standing lamp inside
      q.rect(X(21, 6), 45, 5, 1, dark).rect(X(22, 2), 44, 2, 1, dark).rect(X(21, 6), 46, 6, 1, dark).set(X(21, 6), 47, dark).set(X(21, 6) + 5, 47, dark);
      q.rect(X(38, 2), 38, 2, 1, shade).rect(X(37, 4), 39, 4, 1, shade).rect(X(38, 2), 40, night ? 2 : 1, 8, dark).rect(X(37, 4), 47, 4, 1, dark);
    });
    over(px, '4', function (q) {
      var c = ['srq', 'HFD', 'xvu', 'onm'][n], d = X(6, 7);
      q.rect(d, 38, 7, 12, c[1]).rect(d, 38, 1, 12, c[0]).rect(d + 6, 38, 1, 12, c[2]).rect(d + 5, 43, 1, 3, 'w').rect(d + 2, 40, 2, 4, night ? 'x' : 'o');
    });
    px.rect(X(4, 11), 35, 11, 1, '3').rect(X(4, 11), 34, 11, 1, 'w');
    px.rect(2, 50, 44, 1, '3');
    if (!winter) blooms(px, X(19, 24), 48, 24, 8 + n, ['wC', 'xw', 'wB', 'rx'][n]);
    trim(px);
  } });

  G.defBuild('painted_rock', { sw: 32, sh: 24, draw: function (px, o) {
    px.poly([[2, 21], [1, 14], [5, 6], [12, 2], [20, 2], [27, 6], [30, 13], [30, 19], [27, 21]], '4').rect(5, 21, 23, 2, '5');
    fill(px, [[2, 18], [1, 14], [5, 6], [12, 2], [20, 2], [25, 5], [20, 7], [8, 8], [4, 15], [4, 21]], function (x, y) { return x + y < 17 ? 'w' : '1'; });
    fill(px, [[4, 21], [4, 15], [8, 8], [20, 7], [25, 11], [25, 20]], function (x, y) { return y > 19 || hash(x, y, 3) < 0.04 ? '3' : '2'; });
    fill(px, [[20, 7], [25, 5], [27, 6], [30, 13], [29, 18], [25, 20], [25, 11]], function () { return '3'; });
    px.line(25, 5, 29, 12, '2').line(27, 14, 25, 17, '4').line(27, 14, 28, 15, '4');
    px.stamp(5, 9, ['..q.q...', 'q.q.q.q.', 'q.q.q.q.', 'q.qqqqq.', 'qqqqqq.q', '.qqqqqqq', '.qqqqqq.', '..qqqq..']);          // a hand
    px.stamp(14, 8, ['t..t.......', 'tt.tt......', '.ttt.......', '..tt.......', 'tttt.......', 'tttttttttt.', '...tttttttt', '...tttttttt', '...tt...t.t', '...t.t..t.t', '...t.t..t.t']);   // a deer
    tuft(px, 2, 20, o.season); tuft(px, 25, 20, o.season);
  } });

  /* A log lying across the picture, cut end on the left. */
  function fallen(px, x, y, len) {
    area(px, x + 2, y, len - 2, 5, function (i, j) {
      var g = hash(Math.floor(i / 3), j, 11);
      return tone('dcba', j - y - (j === y + 1 && g < 0.4 ? 1 : 0) + (g > 0.8 ? 1 : 0) - (j > y + 2 ? 1 : 0));
    });
    px.stamp(x, y, ['.ddd', 'dEed', 'dece', 'deeb', '.cb.']);
  }
  var SMALLFLAMES = [
    ['..r...', '..rr..', '..uur.', '.rvur.', 'ruxvur', 'rvXxur', '.uxvu.'],
    ['......', '..r.r.', '.rr.r.', '.ruvur', 'ruvxur', 'ruxXvr', '.uvxu.'],
    ['...r..', '..rr..', '.ruu..', '.ruvr.', 'ruvxur', 'ruxXvr', '.uvxu.'],
    ['......', '.r....', '.rr.r.', 'rruvur', 'ruvxvr', 'rvXxur', '.uxvu.']
  ];
  G.defBuild('story_circle', { sw: 48, sh: 20, lights: [[24, 13, 2]], frames: 4, line: false, snow: false, draw: function (px, o) {
    var winter = o.season === 3;
    area(px, 6, 2, 36, 18, function (x, y) {                           // a round of trodden earth
      var a = (x - 23.5) / 19, b = (y - 10.5) / 9, d = a * a + b * b + (hash(x >> 1, y, 5) - 0.5) * 0.16;
      return d > 1 ? null : d > 0.84 ? (winter ? 'w' : 'c') : hash(x >> 1, y, 8) < 0.1 ? 'c' : 'd';
    });
    function lay(paint) { over(px, 'k', function (q) { paint(q); if (winter) q.snow(1); }); }
    lay(function (q) { fallen(q, 13, 2, 22); });
    [5, 36].forEach(function (x) {                                    // two logs seen from their cut ends
      lay(function (q) {
        area(q, x, 5, 7, 8, function (i, j) { return j === 5 && (i === x || i === x + 6) ? null : tone('dcba', Math.floor((i - x) / 2.3) + (hash(i, j >> 1, 4) < 0.25 ? 1 : 0)); });
        q.stamp(x, 11, ['.dddcc.', 'dEeeeec', 'dedddeb', 'deEcdeb', 'dedddeb', 'ceeeebb', '.cbbbb.']);
      });
    });
    over(px, 'k', function (q) { q.stamp(18, 11, ['..12.aa.12..', '.123aaaa123.', '1234cbbc1234', '2341122K2344', '.41223K2334.', '...34.K344..']); });
    if (o.night) over(px, 'p', function (q) { q.stamp(21, 6, SMALLFLAMES[o.frame % 4]); });     // lit for the evening's stories
  } });

  G.defBuild('memorial', { sw: 16, sh: 20, draw: function (px, o) {
    var c = o.season === 3 ? 'wOx' : ['CBx', 'xwv', 'onw', 'rwx'][kind(o)];          // petals of two kinds and their hearts; snowdrops in winter
    px.stamp(2, 2, [
      '...1112.....',
      '..w111223...',
      '.w11122223..',
      '.w11222223..',
      'w1123332233.',
      'w1131113233.',
      'w1131413233.',
      '11131113233.',
      '11223332334.',
      '11222222334.',
      '11222223334.',
      '11222222334.',
      '12222223334.',
      '12222233344.',
      '22222333344.'
    ]);
    over(px, 'f', function (q) {
      q.stamp(1, 14, ['..h....h...h..', '.hih..hih.hig.', 'ihhg.ihhgihhgg', '.hgg..ghg.gg..']);
      [[2, 13], [6, 15], [10, 13], [12, 15]].forEach(function (f, i) { q.stamp(f[0] - 1, f[1] - 1, ['.' + c[i % 2] + '.', c[i % 2] + c[2] + c[i % 2], '.' + c[i % 2] + '.']); });
    });
    trim(px);
  } });

  G.defBuild('statue', { sw: 16, sh: 34, draw: function (px, o) {
    px.rect(2, 23, 12, 1, 'w').rect(2, 24, 12, 1, '1').rect(11, 23, 3, 2, '2').rect(3, 25, 10, 5, '2').rect(3, 25, 10, 1, '4').rect(10, 26, 3, 4, '3').rect(3, 26, 1, 4, '1').rect(12, 26, 1, 4, '4');
    px.rect(1, 30, 14, 1, '1').rect(1, 31, 14, 1, '3').rect(11, 30, 4, 1, '2').rect(12, 31, 3, 1, '4');
    px.stamp(1, 1, [                                                   // the first maker, holding up the first tool
      '..........ww..',
      '.........ww13.',
      '...22233.w123.',
      '..2223334.23..',
      '.222333444w3..',
      '.23w111344w2..',
      '.23w313134w3..',
      '.33w31313w13..',
      '..3w11134w3...',
      '...33234412...',
      '..w1112234....',
      '.w1w112344....',
      '.w3w112334....',
      'w131w1234.....',
      'w1.31w234.....',
      '1233411w3.....',
      '.334w1234.....',
      '...4w1234.....',
      '...w141334....',
      '..w1142344....',
      '..w1142344....',
      '..11413344....'
    ]);
    if (o.season !== 3) over(px, 'f', function (q) { q.stamp(2, 26, ['.hC..h', 'ixhhCi', 'hh..xh', 'Ch..hC', '.hixh.', '..Ch..']); });       // somebody left a wreath
    trim(px);
  } });

  G.defBuild('well', { sw: 32, sh: 38, draw: function (px, o) {
    px.rect(6, 9, 2, 16, 'c').rect(6, 9, 1, 16, 'd').rect(24, 9, 2, 16, 'b').rect(24, 9, 1, 16, 'c');
    area(px, 4, 22, 24, 15, function (x, y) {                          // a drum of stones; the joints crowd together toward the sides
      var u = (x - 15.5) / 11.4, v = y - 3.4 * Math.sqrt(Math.max(0, 1 - u * u)) - 23, row = Math.floor(v / 4), n;
      if (Math.abs(u) > 1 || v < 0 || v > 9.5) return null;
      function at(i) { return Math.floor((Math.asin(Math.max(-1, Math.min(1, (i - 15.5) / 11.4))) / Math.PI + 0.5) * 9 + (row & 1) * 0.5); }
      n = at(x);
      if (n !== at(x - 1) && x > 5 || v - row * 4 > 3) return '5';
      return tone('w12345', 2 + (u < -0.25 ? -1 : u > 0.75 ? 2 : u > 0.3 ? 1 : 0) + (v - row * 4 < 1 ? -1 : 0) + (hash(n, row, 6) < 0.25 ? 1 : 0));
    });
    px.oval(15.5, 23.5, 11.4, 3.4, '2');
    area(px, 4, 20, 24, 8, function (x, y) { return px.get(x, y) !== '2' ? null : hash(x >> 2, y >> 1, 4) < 0.25 ? '3' : x + y * 3 < 86 ? '1' : null; });
    px.oval(15.5, 23.8, 8.6, 2.2, 'l').rect(9, 25, 13, 1, 'm').rect(18, 25, 3, 1, 'o');
    over(px, 'a', function (q) {                                       // the roller with its cord and crank
      q.rect(5, 13, 22, 2, 'd').rect(5, 14, 22, 1, 'c').rect(12, 12, 7, 4, 'e').rect(12, 15, 7, 1, 'd').rect(13, 12, 1, 4, 'E').rect(16, 12, 1, 4, 'E');
      q.rect(27, 13, 1, 5, 'c').rect(28, 17, 2, 1, 'e');
    });
    px.rect(15, 16, 1, 1, 'E');
    put(px, 'bucket', 13, 16);
    slope(px, 6, 25, 1, 9, 2.5, 2, 5, o.season === 3);
    tuft(px, 3, 34, o.season); tuft(px, 23, 34, o.season);
    trim(px);
  } });

  var PUFF = [['.ww.', 'wwwO', '.OO.'], ['..ww..', '.wwwwO', 'wwwwOO', '.OOOO.'], ['.wO.', 'wwOo', '.oo.'], ['O.', '.o']];
  G.defBuild('bathhouse', { sw: 48, sh: 44, frames: 8, lights: [[24, 22, 3.5]], draw: function (px, o) {
    var winter = o.season === 3, night = o.night;
    bricks(px, 3, 7, 42, 21, 6);
    fill(px, [[4, 2], [43, 2], [45, 6], [2, 6]], function (x, y) { return winter ? (y > 4 ? 'O' : 'w') : tone('srqpK', tile(x, y + 1, 38)); });
    px.rect(2, 7, 44, 1, 'E').rect(2, 8, 44, 1, 'd');
    [[6, 12, 10], [18, 10, 12], [32, 12, 10]].forEach(function (a) {   // three arches opening on a tiled hall
      var r = a[2] / 2, cx = a[0] + r - 0.5;
      area(px, a[0] - 2, a[1] - 2, a[2] + 4, 30 - a[1], function (x, y) {
        var dy = a[1] + r - 0.5 - y, d = Math.sqrt((x - cx) * (x - cx) + Math.max(0, dy) * Math.max(0, dy));
        if (d > r + 1.6 || d > r - 0.2 && dy <= 0) return null;
        if (d > r - 0.2) return Math.floor(Math.atan2(dy, x - cx) * r / 1.7 + 20) % 2 ? 's' : 'e';
        if (d > r - 1.4 && (x < cx || dy > 0)) return 'b';
        if (night) { d = Math.sqrt((x - cx) * (x - cx) + (y - a[1] - 5) * (y - a[1] - 5)); return tone('xvut', d / 3.2 - 0.6 + (hash(x, y, 7) - 0.5) * 0.3); }
        return y < a[1] + 4 ? 'f' : (x + (Math.floor(y / 3) & 1) * 2) % 4 === 0 && y % 3 === 0 ? 'F' : 'D';               // a dark wall set with small bright tiles
      });
      over(px, night ? 'v' : 'a', function (q) {                       // a hanging lamp
        q.rect(Math.floor(cx), a[1] + 1, 1, 3, 'b').stamp(Math.floor(cx) - 1, a[1] + 4, night ? ['.X.', 'XwX', '.X.'] : ['.d.', 'dvd', '.c.']);
      });
    });
    // the pool: a stone rim and warm water
    px.poly([[6, 26], [41, 26], [46, 31], [46, 38], [41, 42], [6, 42], [1, 38], [1, 31]], '1');
    area(px, 1, 26, 46, 17, function (x, y) { return px.get(x, y) !== '1' ? null : y > 40 ? '3' : y > 39 || x > 43 ? '2' : (x * 3 + y) % 23 === 0 ? '2' : x + y < 40 ? 'w' : null; });
    px.poly([[7, 28], [40, 28], [43, 32], [43, 37], [40, 39], [7, 39], [4, 37], [4, 32]], 'F');
    area(px, 3, 28, 42, 12, function (x, y) {                          // glints that come and go, each in its own time
      var wide = hash(x + y >> 2, y, 9), small = hash(x >> 1, y, 12);
      if (px.get(x, y) !== 'F') return null;
      return y < 30 ? 'D' : small < 0.07 && (o.frame + Math.floor(small * 800)) % 8 < 3 ? 'O' : wide < 0.26 && (o.frame + Math.floor(wide * 200)) % 8 < 6 ? 'H' : null;
    });
    over(px, 'a', function (q) { q.stamp(33, 38, ['wrwrw', 'wrwrw', '1q1q1', '1q1q1']); });       // somebody's towel
    [[9, 0], [22, 5], [36, 2]].forEach(function (a) {                  // steam: puffs that swell, thin out and vanish as they rise
      for (var i = 0; i < 4; i++) {
        var up = i * 8 + (o.frame + a[1]) % 8;
        if (up < 26) px.stamp(a[0] + Math.round(Math.sin(up * 0.35 + a[1]) * 2), 33 - up, PUFF[i]);
      }
    });
    trim(px);
  } });

  /* A place where something is being built. It takes the size of the footprint, o.w by o.h in tiles, and grows with o.done from 0 to 1:
     first stakes, a cord and a heap of timber, then posts, beams and the first boards. Boats and bridges (o.what) rise on a platform over the water. */
  G.defBuild('site', { sw: 32, sh: 40, line: false, snow: false, draw: function (px, o) {
    var w = (o.w || 2) * 16, h = (o.h || 2) * 16, H = h + 8, done = o.done || 0, winter = o.season === 3, it = o.what && G.item ? G.item(o.what) : null, i;
    var wet = !!it && (it.on === 'water' || it.on === 'river'), low = /^(field|water_channel|leaf_bed|story_circle|campfire|memorial|painted_rock)$/.test(o.what || '');
    var deep = Math.round(h * 0.38), front = H - 5, back = front - deep, tall = back - 3, cols = w < 32 ? 2 : Math.round(w / 16) + 1, left = 4, wide = w - 10;
    function lay(line, paint) { over(px, line, function (q) { paint(q); if (winter) q.snow(1); }); }
    function part(from, to) { return G.clamp((done - from) / (to - from), 0, 1); }        // how far along one stage of the work is
    function post(i, foot, from) {
      var x = Math.round(left + i * wide / (cols - 1)), n = Math.round((wet ? 9 : tall) * part(from, from + 0.1));
      if (n < 1) return;
      lay('k', function (q) { q.rect(x, foot - n, 2, n + 1, 'd').rect(x + 1, foot - n, 1, n + 1, 'c').rect(x, foot - n, 2, 1, 'E'); });
      if (wet) px.rect(x - 2, foot + 1, 6, 1, 'O').rect(x - 1, foot + 2, 4, 1, 'o');
    }
    function beam(y, from) {
      var n = Math.round((wide + 6) * part(from, from + 0.1));
      if (n > 0) lay('k', function (q) { q.rect(left - 2, y, n, 2, 'd').rect(left - 2, y + 1, n, 1, 'c').rect(left - 2, y, 1, 2, 'E'); });
    }
    function boards(foot, from, high) {                                // a wall of split boards, one course after another
      var n = Math.round(tall * high * part(from, 1) / 3) * 3;
      if (n > 0) lay('a', function (q) {
        area(q, left, foot - n, wide + 2, n, function (x, y) { return (foot - y) % 3 === 1 ? 'c' : hash(x >> 2, Math.floor((foot - y) / 3), 5) < 0.3 ? 'd' : 'e'; });
      });
    }
    function ladder(x, foot, n) {
      for (var j = 0; j < n; j++) {
        if (j % 4 === 2) px.rect(x + 1, foot - j, 4, 1, 'e').rect(x + 1, foot - j + 1, 4, 1, 'b');
        px.set(x, foot - j, 'e').set(x + 1, foot - j, 'a').set(x + 5, foot - j, 'd').set(x + 6, foot - j, 'a');
      }
    }
    px.w = w; px.h = H; px.d = new Array(w * H).fill('.');            // the picture grows to fit
    if (wet) {
      for (i = 0; i < cols; i++) post(i, back, 0.05 + 0.25 * i / cols);
      i = Math.round((wide + 6) * part(0.4, 1));                       // planks, laid from one side to the other
      if (i > 2) lay('k', function (q) {
        area(q, 2, back - 8, i, deep + 6, function (x, y) { return x % 5 === 1 ? 'c' : y === front - 3 ? 'b' : hash(Math.floor((x - 1) / 5), 1, 6) < 0.35 ? 'd' : 'e'; });
      });
      for (i = 0; i < cols; i++) post(i, front, 0.15 + 0.25 * i / cols);
      if (done < 0.85) lay('a', function (q) {
        q.stamp(5, front - 6, THING.log);
        if (w > 16) q.stamp(11, front - 6, THING.log);
        if (w > 32) q.stamp(8, front - 11, THING.log);
      });
      return;
    }
    area(px, 0, 8, w, h, function (x, y) {                             // the cleared ground
      var a = Math.min(x, w - 1 - x), b = Math.min(y - 8, H - 1 - y), e = Math.min(a, b) + (hash(x >> 1, y >> 1, 3) - 0.5) * 3 - (a + b < 5 ? 5 - a - b : 0);
      return e < 0.4 ? null : e < 2 ? (winter ? 'O' : 'c') : hash(x >> 1, y, 8) < 0.1 ? 'c' : hash(x, y >> 1, 9) < 0.05 ? 'e' : 'd';
    });
    if (done < 0.5 || low) px.rect(3, 13, w - 6, 1, 'c').rect(3, 12, w - 6, 1, 'E').rect(2, 13, 1, h - 8, 'E').rect(w - 3, 13, 1, h - 8, 'E');       // a cord marks the edge
    [2, w - 4].forEach(function (x) { lay('k', function (q) { q.rect(x, 10, 2, 5, 'd').rect(x, 10, 1, 5, 'E'); }); });
    if (!low) {
      for (i = 0; i < cols; i++) post(i, back, 0.05 + 0.2 * i / cols);
      beam(back - tall, 0.45); boards(back, 0.6, 0.9);
      for (i = 0; i < cols; i++) post(i, front, 0.25 + 0.2 * i / cols);
      beam(front - tall, 0.52); boards(front, 0.7, 0.45);
      if (done > 0.35 && w > 16) ladder(w - 12, front + 1, Math.min(tall + 4, 22));
    }
    if (done < 0.5 || low) px.rect(3, H - 4, w - 6, 1, 'E');
    [2, w - 4].forEach(function (x) { lay('k', function (q) { q.rect(x, H - 6, 2, 5, 'd').rect(x, H - 6, 1, 5, 'E'); }); });
    // the heap of timber and stone goes down as the work goes up
    i = w < 32 ? 5 : 7;
    if (done < 0.85) lay('a', function (q) { q.stamp(i, front - 5, THING.log); if (w > 16) q.stamp(i + 6, front - 5, THING.log); });
    if (done < 0.5 && w > 16) lay('a', function (q) { q.stamp(i + 3, front - 10, THING.log); });
    if (done < 0.35 && w > 16) lay('a', function (q) { q.stamp(w - 13, front - 3, THING.stone); });
    if (done < 0.3 && w > 32) lay('a', function (q) { q.stamp(i + 12, front - 5, THING.log); q.stamp(w - 18, front - 2, THING.stone); });
  } });
})();
