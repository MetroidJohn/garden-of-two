/* Garden of Two — the land itself: grass, woods, sand, water, the hedge, the mountains, ice, paths, and the mist over unseen land.
   The land is worked out once, as one ink number per pixel, and every ink has a colour for each season. So the four seasons are the
   same place to the pixel, and a change of season only swaps colours. Only tiles that changed are worked out again.
   Every pixel depends on nothing but its place and the tiles near it, so pieces painted one by one always join. That holds for whole
   lands too: every pattern repeats after one land, up and down as well as sideways, and the painter knows the tiles past the edges.
   So any two lands of the planet, painted at different times, fit together without a seam. */
G._.makeGround = function () {
  var GRASS = 0, MEADOW = 1, WOODS = 2, SAND = 3, GRAVEL = 4, SHALLOW = 5, DEEP = 6, CLIFF = 7, HEDGE = 8, GARDEN = 9, ICE = 10, DRY = 11, JUNGLE = 12, NONE = 255;
  var W = 0, H = 0, PW = 0, PH = 0;                       // the map in tiles and in pixels

  /* ---- inks: four palette letters, for spring, summer, autumn and winter. '.' lets what lies below show ---- */
  var inks = {}, inkCount = 1, colors = [0, 1, 2, 3].map(function () { return new Uint32Array(256); });
  function rgba(r, g, b) { return (255 << 24 | b << 16 | g << 8 | r) >>> 0; }
  function ink(four) {
    var s, c;
    if (!inks[four]) {
      inks[four] = inkCount++;
      for (s = 0; s < 4; s++) if (four[s] !== '.') { c = G.rgb(four[s]); colors[s][inks[four]] = rgba(c[0], c[1], c[2]); }
    }
    return inks[four];
  }

  /* ---- chance: 64 x 64 plain random numbers, 0..255, always the same ---- */
  var dice = new Uint8Array(4096).map(function () { return this() * 256; }, G.seeded(21));
  function die(x, y) { return dice[(y & 63) << 6 | (x & 63)]; }

  /* ---- smooth noise, -127..127 for every pixel. It closes up round the globe, and every row carries on RIM pixels past both ends ---- */
  var RIM = 48, ROW = 0, fields = [], risen = null, bendX, bendY, patch, drift;
  function divisor(n, size) {                             // the size nearest to the wanted one that goes into n without a rest
    for (var d = 0; ; d++) { if (n % (size + d) === 0) return size + d; if (size - d > 1 && n % (size - d) === 0) return size - d; }
  }
  function field(seed, gain, parts) {
    var total = 0, f = { out: new Int8Array(ROW * PH) };
    f.parts = parts.map(function (o, n) {                 // knots on a wide net, each with a slope of its own; the slopes are blended in between
      var s = o[0], cols = PW / s, rows = PH / s + 1, sx = new Float32Array((cols + 1) * rows), sy = new Float32Array((cols + 1) * rows), ease = new Float32Array(s), i, a;
      for (i = 0; i < sx.length; i++) { a = G.hash(i % (cols + 1) % cols, ((i / (cols + 1)) | 0) % (rows - 1), seed * 16 + n) * 6.2832; sx[i] = Math.cos(a) * o[1]; sy[i] = Math.sin(a) * o[1]; }
      for (i = 0; i < s; i++) { a = (i + 0.5) / s; ease[i] = a * a * a * (a * (a * 6 - 15) + 10); }
      total += o[1];
      return { s: s, cols: cols + 1, sx: sx, sy: sy, ease: ease };
    });
    f.gain = gain / total;
    fields.push(f);
    return f.out;
  }
  function fill(f, y0, y1) {
    var row = new Float32Array(PW), y, x, v, n, p, s, j, up, t, a, b, e, l0, l1, r0, r1, u, inv, o;
    for (y = y0; y < y1; y++) {
      row.fill(0);
      for (n = 0; n < f.parts.length; n++) {
        p = f.parts[n]; s = p.s; inv = 1 / s; j = (y / s) | 0; up = (y - j * s + 0.5) / s; t = p.ease[y - j * s]; a = j * p.cols; b = a + p.cols;
        l1 = p.sx[a] + (p.sx[b] - p.sx[a]) * t; l0 = p.sy[a] * up + (p.sy[b] * (up - 1) - p.sy[a] * up) * t;
        for (x = 0; x < PW; ) {
          a++; b++;
          r1 = p.sx[a] + (p.sx[b] - p.sx[a]) * t; r0 = p.sy[a] * up + (p.sy[b] * (up - 1) - p.sy[a] * up) * t;
          for (e = 0; e < s; e++, x++) { u = (e + 0.5) * inv; v = l0 + l1 * u; row[x] += v + (r0 + r1 * (u - 1) - v) * p.ease[e]; }
          l0 = r0; l1 = r1;
        }
      }
      o = y * ROW + RIM;
      for (x = 0; x < PW; x++) { v = row[x] * f.gain; f.out[o + x] = v > 127 ? 127 : v < -127 ? -127 : v; }
      f.out.copyWithin(o - RIM, o + PW - RIM, o + PW); f.out.copyWithin(o + PW, o, o + RIM);
    }
  }
  function rise(y0, y1) {                                 // has the noise ready for these rows, 32 at a time
    var a, b, n, all = PH / 32;
    for (a = y0 >> 5; a * 32 < y1; a++) { b = ((a % all) + all) % all; if (!risen[b]) { risen[b] = 1; for (n = 0; n < fields.length; n++) fill(fields[n], b * 32, b * 32 + 32); } }
  }
  function spot(x, y) {                                   // where the noise for a pixel lies
    if (y < 0) y += PH; else if (y >= PH) y -= PH;
    if (x < -RIM) x += PW; else if (x >= PW + RIM) x -= PW;
    return y * ROW + RIM + x;
  }

  /* A zigzag with random corners about gap pixels apart, 0..1, that starts over after a quarter of a land. zig(z, u) reads it and leaves its
     slope in slope. u is always x plus or minus 0.45 y, because then it starts over at the lower edge of a land as well. */
  var slope = 0, TURN = 0;
  function zigzag(gap, seed) {
    var n, k, z;
    TURN = PW / 4; n = TURN / divisor(TURN, gap); z = { gap: TURN / n, n: n, at: new Float32Array(n + 2), v: new Float32Array(n + 2) };
    for (k = 0; k < n + 2; k++) { z.at[k] = (k + 0.2 + 0.6 * G.hash(k % n, seed, 90)) * z.gap; z.v[k] = (k % n & 1 ? 0.6 : 0) + 0.4 * G.hash(k % n, seed, 91); }
    return z;
  }
  function zig(z, u) {
    var k;
    u %= TURN; if (u < 0) u += TURN;
    k = (u / z.gap) | 0; if (k >= z.n) k = z.n - 1;
    if (u < z.at[k]) { if (k) k--; else { k = z.n - 1; u += TURN; } }
    slope = (z.v[k + 1] - z.v[k]) / (z.at[k + 1] - z.at[k]);
    return z.v[k] + slope * (u - z.at[k]);
  }
  /* A net of random cells about w x h pixels in size. cells(g, x, y) says how far a pixel is from the border between its two nearest
     middles, and leaves the place of the nearest one in near0. */
  var near0 = { dx: 0, dy: 0, d: 0, id: 0 };
  function net(w, h, seed) {
    var cols = PW / divisor(PW, w), rows = PH / divisor(PH, h), g = { w: PW / cols, h: PH / rows, cols: cols, rows: rows, x: new Float32Array(cols * rows), y: new Float32Array(cols * rows) }, i;
    for (i = 0; i < g.x.length; i++) { g.x[i] = (0.12 + 0.76 * G.hash(i % cols, (i / cols) | 0, seed)) * g.w; g.y[i] = (0.12 + 0.76 * G.hash(i % cols, (i / cols) | 0, seed + 1)) * g.h; }
    return g;
  }
  function cells(g, x, y) {
    var cx = Math.floor(x / g.w), cy = Math.floor(y / g.h), u, v, a, b, i, dx, dy, q, best = 1e9, next = 1e9;
    for (v = cy - 1; v <= cy + 1; v++) for (u = cx - 1; u <= cx + 1; u++) {
      a = u < 0 ? u + g.cols : u >= g.cols ? u - g.cols : u; b = v < 0 ? v + g.rows : v >= g.rows ? v - g.rows : v; i = b * g.cols + a;
      dx = x - g.x[i] - u * g.w; dy = y - g.y[i] - v * g.h; q = dx * dx + dy * dy;
      if (q < best) { next = best; best = q; near0.id = i; near0.dx = dx; near0.dy = dy; } else if (q < next) next = q;
    }
    near0.d = Math.sqrt(best);
    return Math.sqrt(next) - near0.d;
  }

  /* ---- what has been worked out so far ---- */
  var land, bits, ways;                                   // per pixel: ink of the ground, of small things on it, of paths
  var map = null, cuts, oldT, oldWay, stale, staleWay;          // per tile: what the picture was made from, and whether it is out of date
  var R = 14, P, wide, soil, wet, calm, high, rocky, ford;      // per tile with a rim of R tiles of the neighbors all round: see survey()
  var chips, floe, crag, chink, ridge, mud, rifts, slabs; // zigzags and nets for ice, rock, dry earth and laid stones
  /* The block being worked out: at most 256 x 256 pixels and 32 more all round. bx, by is the map pixel in its corner. */
  var PAD = 32, SPAN = 256 + 2 * PAD, bx = 0, by = 0;
  var kind = new Uint8Array(SPAN * SPAN), shore = new Uint8Array(SPAN * SPAN), near = new Uint8Array(SPAN * SPAN);

  var common = G._.makeGround.common || (G._.makeGround.common = {}), known = new Map();
  function setUp(w, h) {
    var a;
    W = w; H = h; PW = w * 16; PH = h * 16; P = w + 2 * R; ROW = PW + 2 * RIM;
    land = new Uint8Array(PW * PH); bits = new Uint8Array(PW * PH); ways = new Uint8Array(PW * PH);
    if (common[w + 'x' + h]) { a = common[w + 'x' + h]; fields = a.fields; risen = a.risen; bendX = a.at[0]; bendY = a.at[1]; patch = a.at[2]; drift = a.at[3]; } else {
    fields = []; risen = new Uint8Array(Math.ceil(PH / 32));
    bendX = field(1, 260, [[32, 1], [8, 0.35]]); bendY = field(2, 260, [[32, 1], [8, 0.35]]);
    patch = field(3, 260, [[128, 1], [32, 0.7], [16, 0.25]]); drift = field(4, 260, [[64, 1], [32, 0.8]]);
    common[w + 'x' + h] = { fields: fields, risen: risen, at: [bendX, bendY, patch, drift] }; }                 // the same for every painter, so it is only worked out once
    chips = zigzag(8, 7); floe = zigzag(32, 8); crag = zigzag(24, 1); chink = zigzag(12, 2); ridge = zigzag(6, 3);
    mud = net(12, 10, 41); rifts = net(64, 44, 43); slabs = net(8, 7, 45);
    map = null; known.clear();
  }
  /* Turns to another land. What has been found out about the last thirty or so is kept: only the pixels, which are large, belong to one land at a time. */
  function turnTo(m) {
    var a = W * H, n = (W + 2 * R) * (H + 2 * R), k = known.get(m), old = null;
    if (here) here.used = ++turns;
    if (!k) {
      k = { oldT: new Uint8Array(a), oldWay: new Uint8Array(a), stale: new Uint8Array(a), staleWay: new Uint8Array(a), wide: new Uint8Array(n), soil: new Uint8Array(n), wet: new Uint8Array(n), calm: new Uint8Array(n), high: new Float32Array(n), rocky: new Uint8Array(n), ford: new Uint8Array(n), tops: [], step: 0, row: 0, cuts: m.cuts, dug: G.P && G.P.cuts, used: 0 };
      k.oldT.set(m.t); for (var i = 0; i < a; i++) k.oldWay[i] = m.wear ? wayOf(m.wear[i]) : 0; known.set(m, k);
      if (known.size > 32) { known.forEach(function (q, key) { if (q !== k && (!old || q.used < known.get(old).used)) old = key; }); known.delete(old); }
    }
    k.used = ++turns; map = m; cuts = k.cuts; oldT = k.oldT; oldWay = k.oldWay; stale = k.stale; staleWay = k.staleWay; wide = k.wide; soil = k.soil; wet = k.wet; calm = k.calm; high = k.high; rocky = k.rocky; ford = k.ford; summits = k.tops; here = k;
  }
  var here = null, turns = 0, pixelsOf = null;
  function idx(x, y) { return (y + R) * P + x + R; }
  function tileAt(x, y) { return x < -R || y < -R || x >= W + R || y >= H + R ? NONE : wide[(y + R) * P + x + R]; }
  function wayAt(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? 0 : oldWay[y * W + x]; }
  function wayOf(wear) { return wear === 255 ? 3 : wear === 254 ? 2 : wear >= 90 ? 1 : 0; }

  /* Compares the map with the one painted last, and marks whatever looks different now. */
  function look(m) {
    var i, k, x, y, box = null, all = false;              // box: where the ground itself has changed
    if (m.w !== W || m.h !== H) setUp(m.w, m.h);
    if (m !== map) turnTo(m);
    if (pixelsOf !== m) { pixelsOf = m; stale.fill(1); staleWay.fill(1); }
    if (G.P && here.dug !== G.P.cuts) { all = !!(G.P.cutNear && G.P.cutNear(m, R, here.dug)); here.dug = G.P.cuts; }       // somebody dug in the country around it
    if (!m.wild || m.cuts !== cuts) for (cuts = here.cuts = m.cuts, i = 0; i < oldT.length; i++) {          // where nobody lives nothing changes, unless somebody digs a pass out there
      if (m.t[i] !== oldT[i]) {
        oldT[i] = m.t[i]; mark(stale, i, 9); mark(staleWay, i, 9); x = i % W; y = (i / W) | 0;
        if (!box) box = [x, y, x, y]; else { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
      }
      if (m.wild) continue;
      k = wayOf(m.wear[i]);
      if (k !== oldWay[i]) { oldWay[i] = k; mark(staleWay, i, 1); }
    }
    if (here.step < 4 || all || box) survey(here.step < 4 || all ? null : box, here.step < 4 && !all && !box);
  }
  function mark(list, i, r) {
    for (var y = Math.max(0, ((i / W) | 0) - r); y <= Math.min(H - 1, ((i / W) | 0) + r); y++) for (var x = Math.max(0, i % W - r); x <= Math.min(W - 1, i % W + r); x++) list[y * W + x] = 1;
  }

  /* Ahead of time, a few milliseconds at a go: finds out about a land what has to be known before it can be painted. True when nothing is missing. */
  function ready(m, end) {
    var was = map, k = known.get(m), done;
    if (m.w !== W || m.h !== H) { if (W) return true; setUp(m.w, m.h); }
    if (k && k.step === 4) return true;
    for (done = 0; done < risen.length; done++) if (!risen[done]) { rise(done * 32, done * 32 + 1); if (performance.now() > end) return false; }
    turnTo(m); done = surveyOn(end); if (was && was !== m) turnTo(was);
    return done;
  }

  /* The map as the painter needs it, with the neighbors' tiles all round: soil is the kind of dry ground, NONE under water, hedge and rock.
     calm tiles have only their own kind around them. */
  function survey(box, goOn) { if (!goOn) here.step = here.row = 0; surveyOn(0, box); }
  function surveyOn(end, box) {                           // in four rounds, row by row, until the time is up; with a box only as far as a change in there can be felt
    var x, y, i, k, q, same, tall = H + 2 * R, a = box ? box[0] + R - 9 : 0, b = box ? box[1] + R - 9 : 0, c = box ? box[2] + R + 10 : P, d = box ? box[3] + R + 10 : tall;
    for (; here.step < 4; here.step++, here.row = 0) {
      if (here.step === 3 && !here.row) summits = here.tops = [];
      for (; (y = here.row) < (here.step === 3 ? PH / 32 + 10 : tall); here.row++) {
        if (end && performance.now() > end) return false;
        if (here.step < 3 && (y < b || y >= d)) continue;
        if (here.step === 0) for (x = a; x < c; x++) {
          k = x >= R && y >= R && x < W + R && y < H + R ? oldT[(y - R) * W + x - R] : G.P ? G.P.beyond(map, x - R, y - R) : oldT[G.clamp(y - R, 0, H - 1) * W + G.clamp(x - R, 0, W - 1)];
          i = y * P + x; wide[i] = k;
          wet[i] = k === SHALLOW ? 1 : k === DEEP ? 2 : 0;
          soil[i] = k >= SHALLOW && k <= HEDGE ? NONE : k > JUNGLE ? GRASS : k;
        } else if (here.step === 1) { if (y > 0 && y < tall - 1) for (x = Math.max(1, a); x < Math.min(P - 1, c); x++) {
          i = y * P + x; same = 1;
          for (q = 0; q < 9; q++) { k = i + q % 3 - 1 + (((q / 3) | 0) - 1) * P; if (soil[k] !== soil[i] || wet[k] !== wet[i]) same = 0; }
          calm[i] = same && !(soil[i] === NONE && !wet[i]) ? 1 : 0;
          ford[i] = wet[i] === 1 && (crossing(x - R, y - R, 1, 0) || crossing(x - R, y - R, 0, 1)) ? 1 : 0;
        } } else if (here.step === 2) climb(y - R, a - R, c - R); else raise(y - 5);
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
  function touches(x, y, k) { for (var n = 0; n < 9; n++) if (tileAt(x + n % 3 - 1, y + ((n / 3) | 0) - 1) === k) return true; return false; }
  /* Asks about every tile under a rectangle of pixels and one more all round. */
  function anyTile(x0, y0, x1, y1, test) {
    for (var y = (y0 >> 4) - 1; y <= (y1 >> 4) + 1; y++) for (var x = (x0 >> 4) - 1; x <= (x1 >> 4) + 1; x++) if (test(x, y)) return true;
    return false;
  }

  /* ---- which kind of ground each pixel shows ----
     A pixel looks at the four nearest tiles from a spot nudged by smooth noise, and the nearest kinds share it out between them.
     So borders bend, corners are round, and no tile ever shows as a square. Ice breaks off in sharp corners instead. */
  var BEND = 6 / 127, share = new Float32Array(16);
  function sort(x0, y0, x1, y1) {
    var x, y, i, t, end, k;
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x = end) {
      end = Math.min((x | 15) + 1, x1); i = (y - by) * SPAN + x - bx; t = idx(x >> 4, y >> 4);
      if (calm[t]) { k = wet[t] ? wet[t] + 4 : soil[t]; kind.fill(k, i, i + end - x); }
      else for (; x < end; x++, i++) kind[i] = kindAt(x, y);
    }
  }
  function kindAt(x, y) {                                 // also for a pixel up to R - 2 tiles past the edge
    var n = spot(x, y), u = (x - 7.5 + bendX[n] * BEND) / 16 + R, v = (y - 7.5 + bendY[n] * BEND) / 16 + R, cx = u | 0, cy = v | 0, q = cy * P + cx, fx = u - cx, fy = v - cy;
    var w3 = fx * fy, w1 = fx - w3, w2 = fy - w3, w0 = 1 - fx - fy + w3;
    var a = soil[q], b = soil[q + 1], c = soil[q + P], d = soil[q + P + 1], half = 0.5, k, best;
    if (a === ICE || b === ICE || c === ICE || d === ICE) {
      best = (a === ICE ? w0 : 0) + (b === ICE ? w1 : 0) + (c === ICE ? w2 : 0) + (d === ICE ? w3 : 0);
      if (best + 0.3 * zig(chips, x + y * 0.45) + 0.3 * zig(floe, x - y * 0.45) > 0.8) return ICE;
      half = (1 - best) / 2;
    }
    if ((wet[q] ? w0 : 0) + (wet[q + 1] ? w1 : 0) + (wet[q + P] ? w2 : 0) + (wet[q + P + 1] ? w3 : 0) > half)
      return (wet[q] > 1 ? w0 : 0) + (wet[q + 1] > 1 ? w1 : 0) + (wet[q + P] > 1 ? w2 : 0) + (wet[q + P + 1] > 1 ? w3 : 0) > half * 0.84 ? DEEP : SHALLOW;
    if (a === b && b === c && c === d) return a === NONE ? GRASS : a;
    share[a & 15] = share[b & 15] = share[c & 15] = share[d & 15] = 0;
    share[a & 15] += w0; share[b & 15] += w1; share[c & 15] += w2; share[d & 15] += w3;
    share[ICE] = 0; best = -1; k = GRASS;
    if (a !== NONE) { k = a; best = share[a]; }
    if (b !== NONE && share[b] > best) { k = b; best = share[b]; }
    if (c !== NONE && share[c] > best) { k = c; best = share[c]; }
    if (d !== NONE && share[d] > best) k = d;
    return k;
  }
  function isWet(k) { return k === SHALLOW || k === DEEP; }

  /* How far each pixel is from the waterline, in thirds of a pixel, up to 72 (24 pixels), on both sides. */
  function shores(x0, y0, x1, y1) {
    var x, y, i, d, w, n, tx, ty, some = 0, w1 = x1 - x0;
    for (ty = (y0 >> 4) - 1; ty <= (y1 >> 4) + 1; ty++) for (tx = (x0 >> 4) - 1; tx <= (x1 >> 4) + 1; tx++) some |= wet[idx(tx, ty)] ? 1 : 2;
    if (some !== 3) { for (y = y0; y < y1; y++) { i = (y - by) * SPAN + x0 - bx; shore.fill(72, i, i + w1); } return; }
    for (y = y0; y < y1; y++) for (x = 0, i = (y - by) * SPAN + x0 - bx; x < w1; x++, i++) {
      d = 72; w = isWet(kind[i]);
      if (x) { n = isWet(kind[i - 1]) === w ? shore[i - 1] + 3 : 3; if (n < d) d = n; }
      if (y > y0) {
        n = isWet(kind[i - SPAN]) === w ? shore[i - SPAN] + 3 : 3; if (n < d) d = n;
        if (x) { n = isWet(kind[i - SPAN - 1]) === w ? shore[i - SPAN - 1] + 4 : 4; if (n < d) d = n; }
        if (x + 1 < w1) { n = isWet(kind[i - SPAN + 1]) === w ? shore[i - SPAN + 1] + 4 : 4; if (n < d) d = n; }
      }
      shore[i] = d;
    }
    for (y = y1 - 1; y >= y0; y--) for (x = w1 - 1, i = (y - by) * SPAN + x1 - 1 - bx; x >= 0; x--, i--) {
      d = shore[i]; w = isWet(kind[i]);
      if (x + 1 < w1) { n = isWet(kind[i + 1]) === w ? shore[i + 1] + 3 : 3; if (n < d) d = n; }
      if (y + 1 < y1) {
        n = isWet(kind[i + SPAN]) === w ? shore[i + SPAN] + 3 : 3; if (n < d) d = n;
        if (x + 1 < w1) { n = isWet(kind[i + SPAN + 1]) === w ? shore[i + SPAN + 1] + 4 : 4; if (n < d) d = n; }
        if (x) { n = isWet(kind[i + SPAN - 1]) === w ? shore[i + SPAN - 1] + 4 : 4; if (n < d) d = n; }
      }
      shore[i] = d;
    }
  }

  /* ---- the ground itself ----
     Grass is drawn as short upright strokes of a second colour. Where the patch noise is high they stand close, elsewhere there are none:
     that makes soft two-tone patches, quiet enough for people to stand out on. */
  var COAT = [], RAGGED = [], SHADE = [], TURF = [];      // per kind: plain ground, strokes, strokes where they are thick; blades along its edge; the ground in shadow
  function coat(k, turf, plain, thin, thick, blade, shade) { TURF[k] = turf; COAT[k] = [ink(plain), ink(thin), ink(thick)]; RAGGED[k] = ink(blade); SHADE[k] = ink(shade); }
  /* The number after the kind: 0 neither grass nor earth, 1 bare earth, above 1 grass; the higher grass grows over the lower. */
  coat(GRASS, 3, 'iheO', 'hiiw', 'hiiw', 'hgdo', 'hgdo');
  coat(GARDEN, 6, 'iiiO', 'hhei', 'hhei', 'hhho', 'hhdo');
  coat(MEADOW, 4, 'jjew', 'xxxO', 'xvdO', 'iedo', 'iedo');
  coat(WOODS, 5, 'hgcO', 'gfbo', 'gfto', 'gfbo', 'gfbo');
  coat(DRY, 1, 'eedw', 'xvee', 'iuve', 'dcco', 'dcco');
  coat(SAND, 1, 'EEEw', 'eeeO', 'eeeO', 'eeeo', 'eeeo');
  coat(GRAVEL, 1, '222O', 'eeew', 'eeew', '333o', '333o');
  coat(ICE, 0, 'OwOO', 'wOXw', 'wOXw', 'oooo', 'oooo');
  coat(JUNGLE, 7, 'hhhh', 'ggii', 'iigi', 'gfgf', 'gfgf');
  TURF[SHALLOW] = TURF[DEEP] = 0;
  var BLADES = '0130021014200120310001320102410013100210030141000210013200100312'.split('').map(Number);
  /* How thick the grass must be, 0..127, before a stroke covers this pixel; 255 between strokes. */
  function stroke(x, y) {
    if (x & 1) return 255;
    var c = x >> 1, p = y + die(c, (y + c * 7) >> 5) % 5;
    return p % 5 > 1 ? 255 : 10 + (die(c, (p / 5) | 0) >> 1) * 0.6;
  }
  var RIPPLE = ink('eeeO'), CRACK = [ink('dddO'), ink('ccco')], RIFT = [ink('oOoo'), ink('nono')], LEDGE = [ink('nnnm'), ink('oooo'), ink('oOoo'), ink('wwww')];
  var FOAM = ink('OOOw'), PALE = ink('oooo'), SHOAL = ink('nnnn'), DARK = ink('mmmm');
  var BANK = [ink('bbbb'), ink('cccb'), ink('gfbo'), ink('cccb'), ink('dddc'), ink('hgcw')];                  // in shade: foot, face, lip; in the sun: foot, face, lip
  var BEACH = [ink('dddd'), ink('eeee')];
  function water(i, n, d) {
    var deep = kind[i] === DEEP, wave = bendX[n] + bendY[n], line;
    if (d < 4) return ((wave >> 1) & 15) > 4 ? FOAM : PALE;
    if (d < 10 + (bendY[n] >> 5)) return PALE;
    if (d < 60) {                                         // long broken lines that follow the banks, so the river seems to run
      line = (d + (patch[n] >> 3) + 32) % 21;
      if (line < 3 && d > 17 && ((drift[n] + wave + d * 5) & 63) > 34) return deep ? SHOAL : PALE;
    }
    return deep ? DARK : SHOAL;
  }
  function level(j) { return isWet(kind[j]) ? shore[j] : -shore[j]; }
  function side(i) { return level(i + 2 * SPAN) - level(i - 2 * SPAN) + (level(i + 2) - level(i - 2)) * 0.6; }      // above 0: the bank faces right or down, away from the light
  function bank(k, i, n, d) {                             // the strip of land along the water, or 0
    var w, dark;
    if (TURF[k] < 2) return d < 5 ? BEACH[0] : d < 18 + (bendX[n] >> 3) ? BEACH[1] : 0;
    dark = side(i) > 0;
    if (k === GARDEN) return d < 5 ? BANK[dark ? 2 : 5] : d < 8 && dark ? BANK[5] : 0;
    w = (dark ? 9 : 5) + (bendX[n] >> 5);
    if (d <= w) return dark ? BANK[d < 4 ? 0 : 1] : BANK[d < 4 ? 3 : 4];
    return d <= w + (dark ? 5 : 3) ? BANK[dark ? 2 : 5] : 0;
  }
  /* Where two kinds meet: grass hangs over bare ground with a dark lip and grows up over it in blades. */
  function edge(k, x, y, i) {
    var r = TURF[k], j, b, below = kind[i + SPAN];
    if (r > 1 && TURF[below] === 1) return RAGGED[k];
    if (r === 1 && TURF[kind[i - SPAN]] > 1) return die(x, 3) > 120 ? RAGGED[kind[i - SPAN]] : SHADE[k];
    if (r === 1 && TURF[kind[i - 2 * SPAN]] > 1) return SHADE[k];
    b = BLADES[(x + (y >> 4) * 23) & 63];
    for (j = 1; j <= b; j++) if (TURF[kind[i + j * SPAN]] > r) return RAGGED[kind[i + j * SPAN]];
    return 0;
  }
  function cover(x0, y0, x1, y1) {
    var x, y, i, n, o, k, d, v, s, c;
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, n = y * ROW + RIM + x0, o = y * PW + x0; x < x1; x++, i++, n++, o++) {
      k = kind[i]; d = shore[i]; bits[o] = 0; c = 0;
      if (k === SHALLOW || k === DEEP) { land[o] = water(i, n, d); continue; }
      if (k === ICE) { land[o] = ice(x, y, i, n); continue; }
      if (d < 30) c = bank(k, i, n, d);
      if (!c && !calm[idx(x >> 4, y >> 4)]) c = edge(k, x, y, i);
      if (!c) {
        c = COAT[k]; v = patch[n];
        if (k === SAND) c = (y + (bendY[n] >> 4) + 32) % 9 === 0 && drift[n] + bendX[n] > 0 ? RIPPLE : c[0];
        else if (k === DRY && v < -8) { s = cells(mud, x, y); c = s < 1.1 ? CRACK[v < -30 && s < 0.6 ? 1 : 0] : c[0]; }
        else if (v < 10) c = c[0];
        else { s = k === GRAVEL ? stroke(y, x) : stroke(x, y); c = v > s ? c[v > s + 40 ? 2 : 1] : c[0]; }
      }
      land[o] = c;
    }
  }
  function ice(x, y, i, n) {
    var z = 0, s, v = patch[n];
    while (z < 6 && kind[i + (z + 1) * SPAN] === ICE) z++;
    if (z < 6) return LEDGE[z < 1 ? 0 : z < 3 ? 1 : z < 5 ? 2 : 3];
    if (kind[i - SPAN] !== ICE || kind[i - 1] !== ICE) return LEDGE[3];
    s = cells(rifts, x + (bendX[n] >> 4), y + (bendY[n] >> 4));
    if (s < 1.6 && drift[n] > -40) return RIFT[s < 0.8 && drift[n] > 20 ? 1 : 0];
    return COAT[ICE][v + (bendY[n] >> 1) > 14 ? 1 : 0];
  }

  /* ---- small things that grow and lie about ----
     Each is a drawing plus, for every letter in it, the colour in spring, summer, autumn and winter. */
  function thing(rows, legend) {
    var px = [];
    rows.forEach(function (r, y) { r.split('').forEach(function (c, x) { if (c !== '.') px.push(x, y, ink(legend[c])); }); });
    return px;
  }
  function things(list, legend) { return list.map(function (r) { return thing(r, legend); }); }
  function pick(list, r) { return list[(r * list.length) | 0]; }
  var tufts = things([['a.a', '.a.'], ['a...', '.a.a', '.aa.'], ['..a', 'a.a', 'aa.'], ['b...b', '.a.a.', 'a.aa.', '.aa..'], ['..b..', 'a.a.b', '.aaa.']], { a: 'hgdo', b: 'ihew' });
  var lawn = things([['a.a', '.a.'], ['b..', '.a.a', '.aa.'], ['..b', 'a.a', 'aa.'], ['a.b', '.a.']], { a: 'hhhh', b: 'jiii' });
  var CROSS = ['.a.', 'aba', '.a.'], blooms = [
    [thing(CROSS, { a: 'wwE.', b: 'vvu.' }), thing(['a.', '.a'], { a: 'wwE.' }), thing(['aa', 'ab'], { a: 'wwE.', b: 'vvd.' })],
    [thing(CROSS, { a: 'CCs.', b: 'XXv.' }), thing(['a'], { a: 'CCs.' }), thing(['.a', 'ab'], { a: 'BCs.', b: 'CqC.' })],
    [thing(['a.a', '.b.', 'a.a'], { a: 'xxv.', b: 'vuu.' }), thing(['a'], { a: 'xxv.' }), thing(['a.a', '.c.'], { a: 'xxv.', c: 'hhd.' })],
    [thing(['.a.', 'aba', '.c.'], { a: 'AAz.', b: 'BBA.', c: 'hhd.' }), thing(['a.', 'aa'], { a: 'AAz.' }), thing(['a'], { a: 'BBA.' })]
  ];
  var stalks = things([['a..', 'a.a', 'b.a', 'bb.'], ['.a.', 'aa.', '.ba', '.b.'], ['a.a', 'b.b', '.b.'], ['..a', 'a.b', 'bb.']], { a: 'xvXe', b: 'iudd' });
  var poppies = [thing(['aa', 'ab'], { a: '.r..', b: '.q..' }), thing(['a.', '.a'], { a: 'wx..' }), thing(['.a', 'ab'], { a: 'nn..', b: 'mm..' })];
  var litter = [thing(['aa', '.a'], { a: 'dhub' }), thing(['.a', 'ab'], { a: '.gvc', b: '.htb' }), thing(['a.', 'aa'], { a: 'c.r.' }), thing(['ab', '.a'], { a: '..x.', b: '..u.' }), thing(['a...', '.aab', '..a.'], { a: 'bbab', b: 'ccbc' }), thing(['.a.a.', 'a.b.a', '.aba.', '..b..'], { a: 'ihdo', b: 'gfco' })];
  var brush = things([['..a...', 'a.a.a.', '.abaa.', 'aabbba', '.bbbb.'], ['.a..a..', 'a.aa.a.', '.abba.a', 'abbbbb.', '.bbbbb.'], ['..a.', 'a.a.', '.aba', 'abb.', '.bb.']], { a: 'hgdo', b: 'gfb2' });
  var pebbles = things([['ab', '.b'], ['.aa.', 'aabc', '.cc.'], ['.aaa.', 'aabbc', 'abbcc', '.ccc.'], ['aa', 'cc']], { a: '111w', b: '222w', c: '444o' });
  var steppe = things([['a.a', 'b.b', '.b.'], ['a..a', '.b.b', '.bb.'], ['.a.', 'a.a', 'bb.'], ['..a.', 'a.b.', '.bb.']], { a: 'jxxe', b: 'dccd' }).concat(things([['ab', '.b'], ['.aa', 'abb']], { a: 'EEEw', b: 'cccc' }));
  var grit = [thing(['ab', '.b'], { a: 'www.', b: 'ddd.' }), thing(['a'], { a: 'ddd.' }), thing(['.a.', 'aba'], { a: 'SSS.', b: 'sss.' })];
  var waves = things([['aaa..', '...aa'], ['.aaa.', 'a...a'], ['aa..aa', '..aa..']], { a: 'nnnn' }), stones = things([['.ab.', 'abbc', 'occo'], ['abc', 'occ'], ['.aab.', 'aabbc', '.bccc', '.ooo.']], { a: '222w', b: '333O', c: '444o', o: 'oooO' });
  var floes = things([['..aaa..', '.aaaaab', 'aaaaabb', '.bbbb..'], ['.aa.', 'aaab', '.bb.'], ['aaaa.', '.aaab', '..bb.']], { a: 'wwww', b: 'oooo' }), crests = things([['.aaaaa', 'b.....'], ['aaaa', '..bb'], ['.aaa.', 'b...b']], { a: 'wwww', b: 'oooo' });

  /* Garden flowers grow in loose beds of one colour each, more of them along the hedge, few where the camp will be.
     Returns the colour of the bed at a spot, or -1. */
  function bed(x, y) {
    var a = Math.floor(x / 32), b = Math.floor(y / 24), u, v, cx, cy, r, camp = map.camp || { x: -9, y: -9 };
    for (v = b - 1; v <= b + 1; v++) for (u = a - 1; u <= a + 1; u++) {
      cx = (u + 0.2 + 0.6 * G.hash(u, v, 81)) * 32; cy = (v + 0.2 + 0.6 * G.hash(u, v, 82)) * 24;
      r = touches(cx >> 4, cy >> 4, HEDGE) ? 0.85 : Math.abs(cx / 16 - camp.x - 0.5) < 4.5 && Math.abs(cy / 16 - camp.y - 0.5) < 4 ? 0.12 : 0.42;
      if (G.hash(u, v, 83) > r) continue;
      cx = (x - cx) / (9 + 9 * G.hash(u, v, 84)); cy = (y - cy) / (6 + 6 * G.hash(u, v, 85));
      if (cx * cx + cy * cy < 1) return (G.hash(u, v, 86) * 4) | 0;
    }
    return -1;
  }
  /* What grows at a spot. v is how thick the grass is, f where flowers drift, r and q are dice 0..1. */
  function growth(k, v, f, r, q, x, y) {
    if (k === GARDEN) {
      var c = bed(x, y);
      if (c >= 0) return r < 0.8 ? pick(blooms[c], q) : r < 0.95 ? pick(lawn, q) : null;
      return r < 0.03 ? pick(blooms[(q * 4) | 0], (q * 4) % 1) : r > (v > 5 ? 0.8 : 0.93) ? pick(lawn, q) : null;
    }
    if (k === GRASS) return r < (v > 10 ? 0.12 : 0.04) ? pick(tufts, q) : r > 0.99 - (f > 50 ? 0.05 : 0) ? pick(blooms[q < 0.5 ? 0 : 2], (q * 2) % 1) : null;
    if (k === MEADOW) return r < (v > 0 ? 0.35 : 0.12) ? pick(stalks, q) : r > (f > 30 ? 0.9 : 0.98) ? pick(poppies, q) : null;
    if (k === WOODS) return r < (f > 0 ? 0.3 : 0.16) ? pick(litter, q) : null;
    if (k === JUNGLE) return r < (v > 0 ? 0.42 : 0.2) ? pick(brush, q) : r > 0.985 ? pick(blooms[(q * 4) | 0], (q * 4) % 1) : null;
    if (k === GRAVEL) return r < (v > 0 ? 0.35 : 0.16) ? pick(pebbles, q * q) : null;
    if (k === DRY) return r < (v > 0 ? 0.22 : 0.07) ? pick(steppe, q) : null;
    if (k === SAND) return r < 0.05 ? pick(grit, q) : null;
    if (k === ICE) return r < 0.06 ? pick(crests, q) : null;
    return null;
  }
  function put(px, x, y, x0, y0, x1, y1, test) {
    for (var n = 0, a, b; n < px.length; n += 3) { a = x + px[n]; b = y + px[n + 1]; if (a >= x0 && a < x1 && b >= y0 && b < y1 && (!test || test((b - by) * SPAN + a - bx))) bits[b * PW + a] = px[n + 2]; }
  }
  function dry(i) { return !isWet(kind[i]); }
  function sow(x0, y0, x1, y1) {
    var CW = 8, CH = 6, cols = PW / CW, a, b, c, x, y, i, n, k, t, r, q, e;
    for (b = Math.floor((y0 - 8) / CH); b * CH < y1; b++) for (a = Math.floor((x0 - 8) / CW); a * CW < x1; a++) {
      c = a < 0 ? a + cols : a >= cols ? a - cols : a;
      x = a * CW + ((G.hash(c, b, 71) * CW) | 0); y = b * CH + ((G.hash(c, b, 72) * CH) | 0);
      if (y < 0 || y + 6 >= PH) continue;
      i = (y - by) * SPAN + x - bx; n = y * ROW + RIM + x; k = kind[i]; r = G.hash(c, b, 73); q = G.hash(c, b, 74);
      if (isWet(k)) {
        if (ford[idx(x >> 4, y >> 4)] && shore[i] > 8 && shore[i + 3] > 8 && r < 0.45) put(pick(stones, q), x, y, x0, y0, x1, y1);
        else if (shore[i] > 12 && r < 0.22 && (touches(x >> 4, y >> 4, ICE) || touches(x >> 4, (y >> 4) - 1, ICE))) put(pick(floes, q), x, y, x0, y0, x1, y1);
        else if (shore[i] > 60 && k === DEEP && r < (drift[n] > 0 ? 0.13 : 0.05)) put(pick(waves, q), x, y, x0, y0, x1, y1);
        continue;
      }
      if (shore[i] < 24) continue;
      e = kind[i + 7]; if (e === k) e = kind[i + 5 * SPAN + 3];
      if (e !== k) { if ((k === WOODS || e === WOODS) && r < 0.8) put(pick(brush, q), x, y, x0, y0, x1, y1, dry); continue; }
      t = growth(k, patch[n], drift[n], r, q, x, y);
      if (t) put(t, x, y, x0, y0, x1, y1);
    }
  }

  /* ---- shapes that run from tile to tile ---- */
  /* Writes into near how far each pixel is from the line between two points, 20 to the pixel, 255 for far away. */
  function rod(x0, y0, x1, y1, ax, ay, zx, zy, r) {
    var a = Math.max(x0, Math.floor(Math.min(ax, zx) - r)), b = Math.max(y0, Math.floor(Math.min(ay, zy) - r)), c = Math.min(x1, Math.ceil(Math.max(ax, zx) + r)), d = Math.min(y1, Math.ceil(Math.max(ay, zy) + r));
    var dx = zx - ax, dy = zy - ay, len = dx * dx + dy * dy || 1, x, y, i, t, u, v, n;
    for (y = b; y < d; y++) for (x = a, i = (y - by) * SPAN + a - bx; x < c; x++, i++) {
      u = x + 0.5 - ax; v = y + 0.5 - ay; t = (u * dx + v * dy) / len; t = t < 0 ? 0 : t > 1 ? 1 : t; u -= dx * t; v -= dy * t;
      n = Math.sqrt(u * u + v * v) * 20; if (n < near[i]) near[i] = n;
    }
  }
  /* Joins every tile that passes the test to its neighbours, diagonally only where no straight way round exists. A tile between two
     others is crossed from border to border instead of through its middle, which turns staircases into smooth slopes. */
  var AROUND = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
  function web(x0, y0, x1, y1, r, test, mark) {
    var tx, ty, cx, cy, n, at = [], ends, a, y;
    for (y = y0; y < y1; y++) near.fill(255, (y - by) * SPAN + x0 - bx, (y - by) * SPAN + x1 - bx);
    for (ty = (y0 >> 4) - 1; ty <= (y1 >> 4) + 1; ty++) for (tx = (x0 >> 4) - 1; tx <= (x1 >> 4) + 1; tx++) if (test(tx, ty)) {
      cx = tx * 16 + 8; cy = ty * 16 + 8; ends = [];
      for (n = 0; n < 8; n++) {
        a = AROUND[n]; at[n] = test(tx + a[0], ty + a[1]);
        if (at[n] && (n < 4 || !(test(tx + a[0], ty) || test(tx, ty + a[1])))) ends.push([cx + a[0] * 8, cy + a[1] * 8]);
      }
      if (ends.length === 2) rod(x0, y0, x1, y1, ends[0][0], ends[0][1], ends[1][0], ends[1][1], r);
      else { rod(x0, y0, x1, y1, cx, cy, cx, cy, r); for (n = 0; n < ends.length; n++) rod(x0, y0, x1, y1, cx, cy, ends[n][0], ends[n][1], r); }
      if (at[0] && at[1] && at[4]) for (n = 4; n < 16; n += 4) rod(x0, y0, x1, y1, cx, cy + n, cx + 16, cy + n, r);
      if (mark && ends.length === 2 && !(at[0] && at[1] && at[4])) mark(ends);
    }
  }

  /* ---- the hedge: one clipped wall of leaves, its top in the light and its front in shade, in flower ---- */
  var LEAF = { top: ink('hhhw'), light: ink('iidO'), glint: ink('jjew'), front: ink('ggcg'), frontLight: ink('hhdh'), dark: ink('fffa') }, OUTLINE = ink('ffaf');
  var leaves = [[0, 0, 1, 0, 1, 1], [1, 0, 0, 1], [0, 0, 1, 0], [1, 0, 2, 0, 0, 1], [0, 0, 0, 1, 1, 1], [0, 0, 1, 1, 2, 1]];
  var roses = [thing(['.ab.', 'abac', '.bc.'], { a: 'BCr.', b: 'CCq.', c: 'qqp.' }), thing(['.a.', 'aba', '.a.'], { a: 'CCr.', b: 'XXq.' }), thing(['ab', 'bc'], { a: 'BCr.', b: 'CCr.', c: 'qqqq' }), thing(['ab'], { a: 'CC.r', b: 'qq.q' })];
  function isHedge(x, y) { return tileAt(x, y) === HEDGE; }
  function hedge(x0, y0, x1, y1) {
    var M = 12, a = x0 - M, b = y0 - M, c = x1 + M, d = y1 + M, x, y, i, o, n, z, v, lit, e, cols = PW / 8;
    if (!anyTile(a, b, c, d, isHedge)) return;
    web(a, b, c, d, 11, isHedge);
    for (y = b; y < d; y++) for (x = a, i = (y - by) * SPAN + a - bx, n = spot(a, y); x < c; x++, i++, n++) near[i] = near[i] < 152 + bendX[n] * 0.02 + (die(x >> 1, y >> 1) >> 4) ? 1 : 0;
    for (x = a; x < c; x++) for (y = d - 1, z = 0, i = (y - by) * SPAN + x - bx; y >= b; y--, i -= SPAN) { z = near[i] ? z + 1 : 0; near[i] = z > 7 ? 9 : z; }      // 1..7 up the front, 9 on top
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0; x < x1; x++, i++, o++) {
      z = near[i];
      if (z) {
        lit = !near[i - 2 * SPAN - 2] || !near[i - 2 * SPAN] || !near[i - 2];
        land[o] = z > 7 ? (lit ? LEAF.glint : LEAF.top) : z > 6 ? LEAF.light : z > 2 ? LEAF.front : LEAF.dark; bits[o] = 0;
      } else if (near[i - 1] || near[i + 1] || near[i - SPAN] || near[i + SPAN]) { land[o] = OUTLINE; bits[o] = 0; }
      else if (near[i - 3 * SPAN] || near[i - 2 * SPAN - 3] || near[i - 3 * SPAN - 1] || near[i - SPAN - 2]) { land[o] = SHADE[kind[i]]; bits[o] = 0; }
    }
    for (b = Math.floor(y0 / 4) - 1; b * 4 < y1; b++) for (a = Math.floor(x0 / 4) - 1; a * 4 < x1; a++) {      // the leaves themselves
      v = die(a, b); e = leaves[v % 6]; d = die(b + 7, a);
      if (d > 150) continue;
      for (z = 0; z < e.length; z += 2) {
        x = a * 4 + e[z] + (d & 3); y = b * 4 + e[z + 1] + ((d >> 2) & 1); i = (y - by) * SPAN + x - bx; o = y * PW + x;
        if (x < x0 || y < y0 || x >= x1 || y >= y1 || !near[i]) continue;
        if (near[i] > 7) { if (land[o] === LEAF.top) land[o] = d < 20 ? LEAF.front : LEAF.light; }
        else if (near[i] < 7) land[o] = near[i] > 2 ? (d < 30 ? LEAF.dark : LEAF.frontLight) : LEAF.front;
      }
    }
    for (b = Math.floor((y0 - 6) / 6); b * 6 < y1; b++) for (a = Math.floor((x0 - 6) / 8); a * 8 < x1; a++) {
      c = a < 0 ? a + cols : a >= cols ? a - cols : a;
      x = a * 8 + ((G.hash(c, b, 61) * 8) | 0); y = b * 6 + ((G.hash(c, b, 62) * 6) | 0); i = (y - by) * SPAN + x - bx;
      if (y < 1 || G.hash(c, b, 63) > 0.62) continue;
      if (near[i - SPAN - 1] && near[i - SPAN + 4] && near[i + 4 * SPAN - 1] && near[i + 4 * SPAN + 4]) put(pick(roses, G.hash(c, b, 64)), x, y, x0, y0, x1, y1);
    }
  }

  /* ---- the mountains ----
     Every pixel of rock gets a height: a steep wall at the foot, a grassy ledge on it, then peaks that grow with the distance from the
     foot. Seen from the front, height moves things up the screen, so each column is walked from the south and nearer rock hides what
     lies behind it. */
  var ROCK = [ink('5554'), ink('4444'), ink('3333'), ink('222O'), ink('111w')], ALP = [ink('hgdO'), ink('ihew')], WALL = 26, TOP = 118;
  var SNOW = [[ink('444o'), ink('444o'), ink('333o'), ink('222w'), ink('111w')], [ink('244o'), ink('244o'), ink('O33O'), ink('w22w'), ink('w11w')], [ink('2222'), ink('2222'), ink('OOOO'), ink('wwww'), ink('wwww')]];
  var FALL = [ink('wwww'), ink('OOOO'), ink('ooow'), ink('nnnO')];
  var summits = [];                                       // [x, y, height, slope to the left, slope to the right]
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
  function raise(b) {
    var CW = 48, CH = 32, NA = PW / CW, NB = PH / CH, a, p, q, x, y, d, h, k, n;
    for (a = -3; a < NA + 3; a++) {
      p = (a + NA) % NA; q = (b + NB) % NB;               // the same peaks come again in every land, but only stand where there is rock
      x = Math.floor((a + 0.1 + 0.8 * G.hash(p, q, 95)) * CW); y = Math.floor((b + 0.1 + 0.8 * G.hash(p, q, 96)) * CH);
      if (!rocky[idx(x >> 4, y >> 4)]) continue;
      rise(y - 160, y + 1); d = depthAt(x, y);
      if (d < 20) continue;
      for (n = y; n > y - 150 && depthAt(x, Math.max(n, -12 * 16)) > 0; n -= 4);     // the peak may stand a little above what lies behind the mountains, not more
      h = Math.min(78, 30 + (d - 20) * 0.9, y - n - WALL + 16) * (0.75 + 0.35 * G.hash(p, q, 97));
      if (h < 12) continue;
      summits.push([x, y, h, 1 + 0.8 * G.hash(p, q, 98), 1 + 0.8 * G.hash(p, q, 99)]);
      for (k = -1; k < 2; k += 2) summits.push([x + k * Math.round(9 + 9 * G.hash(p, q, 100 + k)), y + 4 + ((G.hash(p, q, 103 + k) * 5) | 0), h * (0.45 + 0.3 * G.hash(p, q, 106 + k)), 1.1, 1.1]);
    }
  }
  function toneOf(s) { return s > 1.1 ? 4 : s > 0.3 ? 3 : s > -0.3 ? 2 : s > -1.2 ? 1 : 0; }
  function mountains(x0, y0, x1, y1) {
    var x, y, i, j, t, d, wall, m, v, top, line, ys, z, c, s, bumps, active, peak, side, e, back, dx, fall, yEnd = y1 + TOP;
    if (!anyTile(x0, y0 - 16, x1, y1 + TOP, function (x, y) { return rocky[idx(x, y)]; })) return;
    rise(y0 - 64, yEnd + 5);
    for (x = x0; x < x1; x++) {
      active = summits.filter(function (p) { return Math.abs(x - p[0]) < p[2] + 6; }); line = 1e9; back = -1;
      for (y = yEnd; y >= y0; y--) {
        if (!rocky[idx(x >> 4, y >> 4)]) { y &= ~15; if (y < line) line = y; back = -1; continue; }
        bumps = 7 * zig(crag, x + y * 0.45); e = 7 * slope; bumps += 3 * zig(chink, x - y * 0.45); e += 3 * slope;
        d = depthAt(x, y) - bumps;
        if (d <= 0) {
          back = -1;
          if (y < line) { line = y; if (y < y1 && depthAt(x - 4, y - 5) > bumps) { i = (y - by) * SPAN + x - bx; if (!isWet(kind[i])) { land[y * PW + x] = SHADE[kind[i]]; bits[y * PW + x] = 0; } } }
          continue;
        }
        if (back < 0) {                                   // the foot of a new wall: thin rocks are low, wide ones high
          for (back = y; back > y - 44 && depthAt(x, back) > 0; back -= 4);
          wall = y - back >= 44 ? WALL : Math.min(WALL, 7 + (y - back) * 0.45);
          fall = isWet(under(x, y)) && isWet(under(x - 7, y)) && isWet(under(x + 7, y));
        }
        m = 0; peak = null;
        if (d > 9) {
          t = 6 * zig(ridge, x + y * 0.45); s = 6 * slope;
          for (j = 0; j < active.length; j++) { c = active[j]; dx = x - c[0]; v = c[2] + t - (dx < 0 ? -c[3] * dx : c[4] * dx) - (y > c[1] ? 3.1 * (y - c[1]) : 2.2 * (c[1] - y)); if (v > m) { m = v; peak = c; } }
        }
        top = Math.max(0, Math.round(y - wall - m));
        if (line > y + 1) line = y + 1;
        if (top >= line) continue;
        if (line - top > 5 && !peak) side = (depthAt(x + 2, y) - depthAt(x - 2, y)) / 4 - e;
        for (ys = line - 1; ys >= top; ys--) {
          if (ys >= y1 || ys < y0) continue;
          z = y - ys;
          if (peak) {
            c = toneOf((x < peak[0] ? peak[3] : -peak[4]) + s);
            t = (z - wall) / peak[2] + (die(x >> 1, 5) - 128) / 1500;
            c = t > 0.78 ? SNOW[2][c] : t > 0.52 ? SNOW[1][c] : t > 0.15 ? SNOW[0][c] : ROCK[c];
          } else if (fall && d < 12) c = FALL[z < 3 || (z + die(x, 9)) % 11 < 4 ? 0 : (z + die(x, 9)) % 11 < 6 ? 1 : die(x, 12) > 100 ? 2 : 3];
          else if (line - top > 5) {
            c = side > 0.22 ? 4 : side > 0.05 ? 3 : side > -0.06 ? 2 : side > -0.24 ? 1 : 0;
            if (z < 9 + (die(x >> 2, 8) >> 6)) c = Math.max(0, c - 1);
            if (z < 2) c = 0;
            c = z > wall - 2 ? ROCK[4] : ROCK[c];
          } else c = ALP[stroke(x, y) < 40 ? 1 : 0];
          land[ys * PW + x] = c; bits[ys * PW + x] = 0;
        }
        line = top;
      }
    }
  }
  function under(x, y) { return kindAt(x, y + 3); }      // the ground at the foot of a wall

  /* ---- paths: 1 trodden earth, 2 laid stones, 3 road ---- */
  var EARTH = [ink('dddc'), ink('eeed'), ink('cccb'), ink('ddcc')], LIP = ink('ggco'), SLAB = [ink('1111'), ink('2222'), ink('3333')], ROAD = [ink('5555'), ink('4444'), ink('3333'), ink('222w'), ink('EEEE')];
  var dents = things([['aaaa', '.aa.'], ['.aaa', 'aaa.'], ['aa']], { a: 'eeed' }).concat(things([['.aa', 'a..'], ['aa.', '.aa'], ['a']], { a: 'cccb' })).concat([thing(['ab', '.b'], { a: '222w', b: 'cccb' })]);
  function isSlab(x, y) { return wayAt(x, y) === 2; }
  function isRoad(x, y) { return wayAt(x, y) === 3; }
  function trail(x0, y0, x1, y1) {
    var M = 10, a = x0 - M, b = y0 - M, c = x1 + M, d = y1 + M, x, y, i, n, o, k, v;
    for (y = y0; y < y1; y++) ways.fill(0, y * PW + x0, y * PW + x1);
    if (!anyTile(x0, y0, x1, y1, wayAt)) return;
    web(a, b, c, d, 10, wayAt);
    for (y = b; y < d; y++) for (x = a, i = (y - by) * SPAN + a - bx, n = spot(a, y); x < c; x++, i++, n++) if (near[i] < 255) {       // 1 the middle, 2 the rest of the trail, 3 just beside it
      v = near[i] + bendX[n] * 0.3 + (patch[n] & 31) + (die(x >> 1, y >> 1) >> 4);
      near[i] = v < 70 ? 1 : v < 126 ? 2 : v < 160 ? 3 : 255;
    }
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0; x < x1; x++, i++, o++) if (near[i] < 255) {
      k = kind[i]; if (isWet(k)) continue;
      if (near[i] < 3) ways[o] = near[i - SPAN] > 2 || near[i - 1] > 2 ? EARTH[2] : near[i + SPAN] > 2 ? EARTH[1] : EARTH[0];
      else if (near[i + SPAN] < 3 && TURF[k] > 1) ways[o] = LIP;
      else if (die(x, y) < 26) ways[o] = EARTH[3];
    }
    for (b = Math.floor(y0 / 5) - 1; b * 5 < y1; b++) for (a = Math.floor(x0 / 6) - 1; a * 6 < x1; a++) {
      n = die(a + 3, b); x = a * 6 + (n & 3); y = b * 5 + ((n >> 2) & 3); i = (y - by) * SPAN + x - bx;
      if (n < 150 && near[i] === 1 && near[i + 3] === 1) dent(dents[n % 7], x, y);
    }
    function dent(px, x, y) { for (var n = 0, u, v; n < px.length; n += 3) { u = x + px[n]; v = y + px[n + 1]; if (u >= x0 && v >= y0 && u < x1 && v < y1 && ways[v * PW + u] === EARTH[0]) ways[v * PW + u] = px[n + 2]; } }
    if (anyTile(x0, y0, x1, y1, isSlab)) flags(x0, y0, x1, y1);
    if (anyTile(x0, y0, x1, y1, isRoad)) road(x0, y0, x1, y1);
  }
  function flags(x0, y0, x1, y1) {                        // flat stones, each laid whole or not at all
    var x, y, i, o, s, d;
    web(x0 - 16, y0 - 16, x1 + 16, y1 + 16, 9, isSlab);
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0; x < x1; x++, i++, o++) if (near[i] < 255) {
      s = cells(slabs, x, y);
      if (near[(Math.floor(y - near0.dy) - by) * SPAN + Math.floor(x - near0.dx) - bx] > 150 || s < 1.3 || near0.d > 5.4) continue;
      d = near0.dx + near0.dy;
      ways[o] = s < 2.7 || near0.d > 4.3 ? (d < 0 ? SLAB[0] : SLAB[2]) : die(near0.id, 3) > 90 ? SLAB[1] : SLAB[0];
    }
  }
  function road(x0, y0, x1, y1) {
    var x, y, i, o, dashes = [];
    web(x0, y0, x1, y1, 9, isRoad, function (e) { dashes.push(e); });
    for (y = y0; y < y1; y++) for (x = x0, i = (y - by) * SPAN + x0 - bx, o = y * PW + x0; x < x1; x++, i++, o++) if (near[i] < 152) ways[o] = near[i] > 128 ? ROAD[3] : near[i] > 112 ? ROAD[2] : die(x, y) < 12 ? ROAD[1] : ROAD[0];
    dashes.forEach(function (e) {
      var dx = e[1][0] - e[0][0], dy = e[1][1] - e[0][1], len = Math.sqrt(dx * dx + dy * dy), n, s, px, py;
      dx /= len; dy /= len;
      for (s = 0; s < 2; s++) for (n = 0; n < 3.6; n += 0.5) {
        px = e[s][0] + dx * n * (s ? -1 : 1); py = e[s][1] + dy * n * (s ? -1 : 1);
        for (y = Math.floor(py - 0.5); y <= py; y++) for (x = Math.floor(px - 0.5); x <= px; x++) if (x >= x0 && y >= y0 && x < x1 && y < y1) ways[y * PW + x] = ROAD[4];
      }
    });
  }

  /* ---- working out and painting ---- */
  function build(tx0, ty0, tx1, ty1, whole) {             // tiles; at most 16 x 16
    var x0 = tx0 * 16, y0 = ty0 * 16, x1 = tx1 * 16, y1 = ty1 * 16, y;
    bx = x0 - PAD; by = y0 - PAD; rise(y0 - PAD, y1 + PAD);
    sort(x0 - 30, y0 - 30, x1 + 30, y1 + 30);
    if (whole) { shores(x0 - 28, y0 - 28, x1 + 28, y1 + 28); cover(x0, y0, x1, y1); sow(x0, y0, x1, y1); hedge(x0, y0, x1, y1); mountains(x0, y0, x1, y1); }
    trail(x0, y0, x1, y1);
    for (y = ty0; y < ty1; y++) { if (whole) stale.fill(0, y * W + tx0, y * W + tx1); staleWay.fill(0, y * W + tx0, y * W + tx1); }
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
    var x, y, o = 0, i, w = (x1 - x0) * 16, im, out, lut = colors[season];
    for (y = y0; y < y1; y += 16) for (x = x0; x < x1; x += 16) refresh(x, y, Math.min(x + 16, x1), Math.min(y + 16, y1));
    im = ctx.createImageData(w, (y1 - y0) * 16); out = new Uint32Array(im.data.buffer);
    for (y = y0 * 16; y < y1 * 16; y++) for (x = 0, i = y * PW + x0 * 16; x < w; x++, i++) out[o++] = lut[ways[i]] || lut[bits[i]] || lut[land[i]];
    ctx.putImageData(im, x0 * 16, y0 * 16);
  }
  /* Paints a block of tiles of a land (the village's own if none is given) at its place on a sheet the size of that land. */
  function paint(ctx, season, x0, y0, x1, y1, m) {
    look(m || G.S.map); x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
    if (x1 > x0 && y1 > y0) lay(ctx, season, x0, y0, x1, y1);
  }

  /* ---- the mist over unseen land ----
     Layers of cloud, each a little darker and a little further back than the one before, with round, puffy edges. */
  var MIST = ['#12262c', '#193439', '#23474c', '#31605f'].map(function (h) { return rgba(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)); });
  var puffs = null;                                       // 128 x 128, repeating: how far inside a round puff each pixel lies
  function blow() {
    var r = G.seeded(5), n, cx, cy, rad, x, y, v, o;
    puffs = new Float32Array(128 * 128);
    for (n = 0; n < 110; n++) {
      cx = r() * 128; cy = r() * 128; rad = 5 + r() * 7;
      for (y = Math.floor(cy - rad); y <= cy + rad; y++) for (x = Math.floor(cx - rad); x <= cx + rad; x++) { v = rad * rad - (x - cx) * (x - cx) - (y - cy) * (y - cy); o = (y & 127) << 7 | (x & 127); if (v > 0 && (v = Math.sqrt(v)) > puffs[o]) puffs[o] = v; }
    }
  }
  function puff(x, y) { return puffs[(y & 127) << 7 | (x & 127)]; }
  var FAR = 2;                                            // a tile of mist changes when anything within this many tiles is discovered
  function veil(ctx, x0, y0, x1, y1, m) {
    var w = (x1 - x0) * 16, im = ctx.createImageData(w, (y1 - y0) * 16), out = new Uint32Array(im.data.buffer), deep = [], tx, ty, x, y, o, t, u, v, fx, fy, a, d, q, qw = x1 - x0 + 2, dx, dy;
    function hidden(x, y) { return !(x >= 0 && y >= 0 && x < W && y < H ? m.seen[y * W + x] : G.P ? G.P.seenBeyond(m, x, y) : m.seen[G.clamp(y, 0, H - 1) * W + G.clamp(x, 0, W - 1)]); }
    for (ty = y0 - 1; ty <= y1; ty++) for (tx = x0 - 1; tx <= x1; tx++) {           // how many tiles from the edge of what is known, at most 2.5
      a = hidden(tx, ty); d = 3;
      for (dy = -FAR; dy <= FAR; dy++) for (dx = -FAR; dx <= FAR; dx++) if (dx * dx + dy * dy < d * d && hidden(tx + dx, ty + dy) !== a) d = Math.sqrt(dx * dx + dy * dy);
      deep.push(a ? d - 0.5 : 0.5 - d);
    }
    if (Math.max.apply(null, deep) * 16 < -12) { im.blank = true; ctx.putImageData(im, x0 * 16, y0 * 16); return; }          // clear sky over all of it: js/69-sheets.js
    for (y = y0 * 16, o = 0; y < y1 * 16; y++) for (x = x0 * 16; x < x1 * 16; x++, o++) {
      u = (x - x0 * 16 + 8.5) / 16; v = (y - y0 * 16 + 8.5) / 16; tx = u | 0; ty = v | 0; fx = u - tx; fy = v - ty; q = ty * qw + tx;
      t = 16 * ((deep[q] * (1 - fx) + deep[q + 1] * fx) * (1 - fy) + (deep[q + qw] * (1 - fx) + deep[q + qw + 1] * fx) * fy);
      if (t < -12) continue;
      a = puff(x, y);
      if (t + puff(x + 20, y + 90) * 1.2 > 31) { d = puff((x >> 1) + 9, (y >> 1) + 31); out[o] = MIST[d > 0 && d < 4 && puff((x >> 1) + 10, (y >> 1) + 32) > d ? 1 : 0]; }
      else if (t + puff(x + 70, y + 50) * 1.2 > 18) out[o] = MIST[1];
      else if (t + a > 7) out[o] = MIST[2];
      else if (t + a > 4) out[o] = MIST[(x + y) & 1 ? 3 : 2];
      else if (t + a > 1.8 && ((x + y) & 1)) out[o] = MIST[3];
      else if (t + a > 0 && !(x & 1) && !(y & 1)) out[o] = MIST[3];
    }
    ctx.putImageData(im, x0 * 16, y0 * 16);
  }
  function fog(ctx, x0, y0, x1, y1, m) {
    m = m || G.S.map;
    if (m.w !== W || m.h !== H) setUp(m.w, m.h);
    if (!puffs) blow();
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1);
    if (x1 > x0 && y1 > y0) veil(ctx, x0, y0, x1, y1, m);
  }

  return { paint: paint, fog: fog, ready: ready, shimmer: function () {} };
};
G.ground = G._.makeGround();
