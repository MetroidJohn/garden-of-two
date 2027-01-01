/* Garden of Two — the view from far away: first the map of the planet, then the planet itself, turning in space among the stars.
   js/70-view.js shows life close up; when somebody zooms out past its smallest size, this file takes over the same canvas, and gives it
   back when they come down again. Everything here is made of dots two screen pixels wide, so that it stays an 8-bit world.

   Places are tiles of the planet (js/15-planet.js). s is how many tiles one CSS pixel stands for. */
(function () {
  'use strict';
  var F = G.far = { on: false }, P = G.P, TAU = Math.PI * 2, DOT = 2;
  var cx = null, W = 1, H = 1, dpr = 1, midX = 0, midY = 0;                   // the canvas, its size and its visible middle, in CSS pixels
  var eye = { x: 72, y: 40, s: 0.125 };                                      // the place in the middle, and the scale
  var FLAT = [1 / 8, 1 / 4, 1 / 2, 1, 2, 4], CLOSE = 1 / 16;                  // where the zoom may rest on the map; CLOSE is where life takes over
  var calm = false, clock = 0, sun = 0, dirty = true;

  function near(a, b, v) { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function paper(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  function rgba(c) { return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
  function blend(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
  function ballSize() { return 0.4 * Math.max(120, Math.min((W || innerWidth) - 60, (H || innerHeight) - 90)); }               // radius of the planet when all of it is in view; asked before the first picture, too
  function scaleOf(radius) { return P.W / TAU / radius; }
  function radius() { return P.W / TAU / eye.s; }
  function stops() { var r = ballSize(); return FLAT.concat([scaleOf(r), scaleOf(r * 0.45)]); }
  /* 0 on the map, 1 in space, in between while the land curls up into a ball. */
  function curl() { return near(4.4, Math.min(8, scaleOf(ballSize()) * 0.8), eye.s); }

  /* ================================================================ colors
     Every kind of ground has a dark, a middle and a light tone for spring, summer, autumn and winter, the same as close up. */
  var DARK = ['MMN2', 'GGP2', 'ggg2', 'PPP2', '3332', 'mmmm', 'llll', '5554', 'ffVf', 'MMN2', 'OOOO', 'RRR2', 'gggg'];
  var PLAIN = ['GGM1', 'LLQ1', 'NNN1', 'QQQ1', 'ZZZ1', 'nnnn', 'mmmm', '3331', 'ggWg', 'GGM1', '1111', 'PPP1', 'hhhh'];
  var LIGHT = ['LLGw', 'LLEw', 'MMMw', 'EEEw', 'YYYw', 'oooo', 'nnnn', '222w', 'hhth', 'LLGw', 'wwww', 'QQQw', 'iiii'];
  /* What is drawn on it, letter by letter: f s n v foam, surf, shallows, a wave far out. e r the shore, in the light and above the water. l m d t a leafy tree and its trunk, L M D a pine, i j k a palm.
     w W 1 2 3 4 a peak: snow, snow in the shade, rock from light to dark. y z a bare hill, g o grass and flowers, u U a dune, c a crack in the ice. Again for four seasons. */
  var INK = { f: 'OOOO', s: 'oooo', n: 'nnnn', v: 'nnnn', e: 'EEEw', r: 'RRR3', l: 'iivw', m: 'hhu2', d: 'ggW4', t: 'bbbb', L: 'hhhw', M: 'gggh', D: 'ffff', i: 'iiii', j: 'hhhh', k: 'gggg', w: 'wwww', W: '222o', '1': '222w', '2': '3332', '3': '4443', '4': '5554', y: 'YYYw', z: '3333', g: 'MMR2', o: 'wCvw', u: 'EEEw', U: 'RRR3', c: 'oooo' }, ROLE = Object.keys(INK), role = {};
  ROLE.forEach(function (c, i) { role[c] = i + 1; });
  var KINDS = PLAIN.length, HAZE = [58, 74, 104], paints = null, paintsFor = -1;
  /* A color number is kind * 3 + tone, plus 39 for the warm belt, 78 for the far half, plus 117 where nobody has been. trim: the same six for what is drawn on it, 40 letters each. */
  function mixPaints(season) {
    var part, kind, tone, i, c, s;
    if (paintsFor === season) return;
    paintsFor = season; paints = { rgb: [], trim: new Uint32Array(240) }; ['day', 'late', 'dusk', 'dim', 'deep', 'night'].forEach(function (k) { paints[k] = new Uint32Array(234); });
    function unseen(c, k) { var g = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; return blend([c[0] + (g - c[0]) * 0.35, c[1] + (g - c[1]) * 0.35, c[2] + (g - c[2]) * 0.35], HAZE, k); }
    for (part = 0; part < 3; part++) {
      s = part === 0 ? season : part === 1 ? 1 : (season + 2) % 4;             // no winter at the equator, and the other way round in the south
      for (kind = 0; kind < KINDS; kind++) for (tone = 0; tone < 3; tone++) { i = part * 39 + kind * 3 + tone; c = G.rgb([DARK, PLAIN, LIGHT][tone][kind][s]); paints.rgb[i] = c; paints.rgb[i + 117] = unseen(c, kind === 5 || kind === 6 ? 0.3 : 0.42); }
      ROLE.forEach(function (q, n) { c = G.rgb(INK[q][s]); paints.trim[part * 40 + n + 1] = rgba(c); paints.trim[part * 40 + n + 121] = rgba(unseen(c, /[fsnv]/.test(q) ? 0.34 : 0.5)); });
    }
    for (i = 0; i < 234; i++) {
      c = paints.rgb[i]; paints.day[i] = rgba(c); paints.late[i] = rgba([c[0] * 0.97, c[1] * 0.86, c[2] * 0.78].map(Math.round)); paints.dusk[i] = rgba(blend([c[0] * 0.78, c[1] * 0.62, c[2] * 0.72], [128, 58, 92], 0.14));
      paints.dim[i] = rgba([c[0] * 0.48, c[1] * 0.42, c[2] * 0.62]); paints.deep[i] = rgba([c[0] * 0.33 + 3, c[1] * 0.31 + 4, c[2] * 0.5 + 14]); paints.night[i] = rgba([c[0] * 0.22 + 6, c[1] * 0.23 + 8, c[2] * 0.38 + 28]);
    }
    pieces.forEach(function (p) { p.painted = false; });
  }
  function partOf(y) { var l = P.lat(y); return l > 0.42 ? 0 : l > -0.42 ? 39 : 78; }

  /* ================================================================ the map
     Small square pieces, 64 dots wide, at eight scales. First a rough one, so that there is something to see at once, then the fine one. */
  var N = 64, HEM = 2, pieces = new Map(), count = 0, kinds = new Uint8Array((N + HEM * 2) * (N + HEM * 2)), highs = new Float32Array(kinds.length);
  function rasterOf(s) { return Math.pow(2, G.clamp(Math.round(Math.log(s * DOT) / Math.LN2), -2, 3)); }       // tiles in one dot
  function pieceAt(r, ix, iy) {
    var key = r + ':' + ix + ':' + iy, p = pieces.get(key);
    if (!p) {
      p = { key: key, r: r, ix: ix, iy: iy, x: ix * N * r, y: P.TOP + iy * N * r, cv: paper(N, N), ink: new Uint8Array(N * N), on: new Uint8Array(N * N), fine: 0, painted: false, used: 0 };
      pieces.set(key, p);
      if (pieces.size > 900) { var old = Array.from(pieces.values()).sort(function (a, b) { return a.used - b.used; }); for (var i = 0; i < 200; i++) pieces.delete(old[i].key); }
    }
    p.used = ++count;
    return p;
  }
  function tileKind(x, y, r) { return r <= 1 ? P.tile(x, y) : homeKind(x, y) || G.landAt(x, y, r); }
  /* The garden keeps its real shape on the map, down to where a dot is four tiles wide. */
  function homeKind(x, y) {
    var h = P.home.map;
    x = P.wrap(x); if (!h || x >= P.CW || y < 0 || y >= P.CH) return 0;
    return h.t[Math.floor(y) * P.CW + Math.floor(x)] || 13;
  }
  /* Nobody walks along straight lines: the edge of the known world is ragged. */
  function known(x, y, r) { var a = 5 + r * 2; return P.been(x + (P.soft(x / 23, y / 17, 3, 61) - 0.5) * 2 * a, G.clamp(y + (P.soft(x / 19, y / 23, 9, 62) - 0.5) * 2 * a, P.TOP, P.TOP + P.H - 1)); }
  function survey(p, fine) {                                                 // works out which color each dot of a piece has, and draws on it what grows and stands there
    var step = fine ? 1 : 4, r = p.r * step, n = N / step, R = fine ? HEM : 0, M = n + R * 2, i, j, a, b, k, x, y, t, h, slope, part, ink = p.ink, q, u, wet, near, sea, on = p.on;
    for (j = 0; j < M; j++) for (i = 0; i < M; i++) {                          // two rows and columns more on every side, for the shading and the coasts
      x = p.x + (i - R + 0.5) * r; y = p.y + (j - R + 0.5) * r; k = y < P.TOP || y >= P.TOP + P.H ? 10 : tileKind(x, y, r);
      if (k === 13) k = 0;
      kinds[j * M + i] = k; highs[j * M + i] = fine && k !== 6 ? P.lastHeight() : 0;
    }
    on.fill(0);
    for (j = 0; j < n; j++) {
      y = p.y + (j + 0.5) * r; part = partOf(y);
      for (i = 0; i < n; i++) {
        q = (j + R) * M + i + R; k = kinds[q]; t = 1; x = p.x + (i + 0.5) * r; wet = k === 5 || k === 6;
        if (fine) {
          a = p.ix * N + i; b = p.iy * N + j; u = G.hash(a, b, 3) - 0.5; h = highs[q];
          if (!wet) { slope = (h - highs[q - 1] + h - highs[q - M]) / Math.sqrt(p.r) * 60 + (P.soft(a / 9, b / 6, 4, 63) - 0.5) * 1.5; t = slope + u * 0.35 > 0.6 ? 2 : slope + u * 0.35 < -0.6 ? 0 : 1; if (k === 7) t = u > 0.2 ? 0 : 1; }
          else {
            near = 9; sea = k === 6; for (h = -2; h <= 2; h++) for (slope = -2; slope <= 2; slope++) { t = kinds[q + h * M + slope]; if (t === 6) sea = true; else if (t !== 5) near = Math.min(near, Math.abs(h) + Math.abs(slope) < 2 ? 1 : 2); }          // a coast has a hem of foam and light water, a river a light bank
            t = 1; if (near === 1) { if (sea) on[j * n + i] = role[u < 0.24 ? 'f' : 's']; else if (dry(kinds[q - 1]) || dry(kinds[q - M])) { k = 5; t = 2; } } else if (near === 2 && k === 6) { k = 5; t = 1; } if (near === 9 && k === 6) t = P.soft(a / 17, b / 7, 6, 64) < 0.31 ? 0 : 1;
          }
          if (!wet && k !== 10 && (!dry(kinds[q - 1]) || !dry(kinds[q + 1]) || !dry(kinds[q - M]) || !dry(kinds[q + M]))) on[j * n + i] = role[dry(kinds[q + M]) ? 'e' : 'r'];          // the shore: light, and a dark bank where it stands above the water
        }
        q = part + k * 3 + t + (known(x, y, p.r) ? 0 : 117);
        for (b = 0; b < step; b++) for (a = 0; a < step; a++) ink[(j * step + b) * N + i * step + a] = q;
      }
    }
    if (fine) plant(p, M); p.fine = fine ? 2 : 1; p.painted = false;
  }
  function dry(k) { return k !== 5 && k !== 6; }

  /* ---- what stands on the map: peaks in rows, trees one behind the other, hills, dunes, tufts of grass, waves far out ---- */
  var TREES = ['..lm. .llmm lmmmd .mmdd ..t..', '.lm. lmmd .md. .t..', '..lm.. .llmmd lmmmdd .mmdd. ...t..'], PINES = ['..L.. .LM.. .LMD. LMMD. LMMDD ..t..', '.L. .M. LMD LMD .t.', '..L. .LM. .LMD LMMD ..t.'], PALMS = ['.i.j. iijjk ikjkk ..t.. ..t..', 'ii.j .ijk j.t. ..t.'], HILLS = ['..yy... .yyyzz. yy..zzz', '..yy.. yyyzzz'], DUNES = ['.uuu.. uUUUu.', '..uu. .uUUu'], TUFTS = ['g.g .g.', 'g.. .g.g', 'o', 'g.o .g.'], SWELL = ['.vv... v..vv.', 'vv. ..v', '..vv. vv..v'], CRACKS = ['c.. .cc', '..cc cc..'], stamps = {};
  function pictures(l) { return l.map(function (t) { return t.split(' '); }); }
  /* A peak: light on the left, dark on the right, a crooked ridge between them, snow on the high ones. size 0 to 2. */
  function peak(size, v) {
    var h = [4, 7, 10][size] + (v & 1), rows = [], y, x, w = h * 2 - 1, c, l, ridge = h - 1, a, d, snow = size ? h * (0.28 + 0.08 * (v % 3)) : 0;
    for (y = 0; y < h; y++) { l = ''; if (y && G.hash(y, v, 71) < 0.62) ridge += G.hash(y, v, 72) < 0.72 ? 1 : -1; a = Math.round(y * (0.86 + 0.1 * (v % 2))); d = Math.round(y * (0.98 - 0.08 * (v % 3))); for (x = 0; x < w; x++) { c = x - h + 1; if (c < -a || c > d) { l += '.'; continue; } k = G.hash(x + v * 9, y, 73); l += y < snow + (x % 3 === v % 3 ? 1 : 0) - (x % 2) ? (x <= ridge ? 'w' : 'W') : x <= ridge ? (c === -a ? '1' : k < 0.3 ? '2' : '1') : c === d ? '4' : k < 0.34 ? '4' : '3'; } rows.push(l); }
    var k; return rows;
  }
  stamps = { tree: pictures(TREES), pine: pictures(PINES), palm: pictures(PALMS), hill: pictures(HILLS), dune: pictures(DUNES), tuft: pictures(TUFTS), swell: pictures(SWELL), crack: pictures(CRACKS), peak: [0, 1, 2].map(function (z) { return [0, 1, 2, 3].map(function (v) { return peak(z, v); }); }) };
  /* Everything has its place on one large grid, so that the pieces fit together: what stands just outside of this one reaches into it. */
  function plant(p, M) {
    var x0 = p.ix * N, y0 = p.iy * N, l = [], on = p.on, i, j, k, x, y, q, h, z, cold, c, o;
    function kindAt(x, y) { var i = x - x0 + HEM, j = y - y0 + HEM, k, v; if (i >= 0 && j >= 0 && i < M && j < M) { h = highs[j * M + i]; return kinds[j * M + i]; } v = P.TOP + (y + 0.5) * p.r; k = v < P.TOP || v >= P.TOP + P.H ? 10 : tileKind((x + 0.5) * p.r, v, p.r); h = k === 6 ? 0 : P.lastHeight(); return k; }
    function grid(w, h, seed, fn) { for (var b = Math.floor((y0 - 2) / h); b <= Math.floor((y0 + N + 11) / h); b++) for (var a = Math.floor((x0 - 8) / w); a <= Math.floor((x0 + N + 8) / w); a++) { x = a * w + Math.floor(G.hash(a, b, seed) * w); y = b * h + Math.floor(G.hash(a, b, seed + 1) * h); fn(G.hash(a, b, seed + 2), G.hash(a, b, seed + 3)); } }
    grid(8, 5, 501, function (u, v) { k = kindAt(x, y); if (k !== 7) return; z = h > 0.62 ? 2 : u < 0.4 ? 1 : u < 0.8 ? 0 : 1; if (z < 2 && u > 0.9) z = 2; l.push([y, x, stamps.peak[z][Math.floor(v * 4)]]); });
    grid(4, 3, 511, function (u, v) { k = kindAt(x, y); if (k !== 2 && k !== 12) return; if (u > 0.9) return; cold = Math.abs(P.lat(P.TOP + (y + 0.5) * p.r)); q = k === 12 ? stamps.palm : cold > 1 || G.hash(Math.floor(x / 14), Math.floor(y / 11), 77) < 0.42 ? stamps.pine : stamps.tree; l.push([y, x, q[Math.floor(v * q.length)]]); });
    grid(13, 9, 521, function (u, v) { k = kindAt(x, y); if (k === 0 || k === 1 || k === 9) l.push([y, x, u < 0.3 ? stamps.tree[Math.floor(v * 3)] : stamps.tuft[Math.floor(v * 4)]]); else if (k === 4) l.push([y, x, stamps.hill[v < 0.5 ? 0 : 1]]); else if (k === 3 || k === 11) { if (u < 0.6) l.push([y, x, stamps.dune[v < 0.5 ? 0 : 1]]); } else if (k === 10) { if (u < 0.5) l.push([y, x, stamps.crack[v < 0.5 ? 0 : 1]]); } else if (k === 6 && u < 0.34) l.push([y, x, stamps.swell[Math.floor(v * 3)], 1]); });
    l.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    for (q = 0; q < l.length; q++) {
      z = l[q][2]; x = l[q][1] - x0 - (z[z.length - 1].length >> 1); y = l[q][0] - y0 - z.length + 1;
      for (j = 0; j < z.length; j++) { if (y + j < 0 || y + j >= N) continue; for (i = 0; i < z[j].length; i++) { c = z[j][i]; if (c === '.' || x + i < 0 || x + i >= N) continue; o = (y + j) * N + x + i; k = kinds[(y + j + HEM) * M + x + i + HEM]; if (dry(k) !== !l[q][3] || (l[q][3] && on[o])) continue; on[o] = role[c]; } }          // a river is never hidden behind trees
    }
  }
  function lay(p) {
    var g = p.cv.getContext('2d'), im = g.createImageData(N, N), out = new Uint32Array(im.data.buffer), i, q;
    for (i = 0; i < out.length; i++) { q = p.ink[i]; out[i] = p.on[i] ? paints.trim[(q / 39 | 0) * 40 + p.on[i]] : paints.day[q]; }
    if (F.dye) F.dye(p, out);                                                // whose land it is: js/77-lands-view.js
    g.putImageData(im, 0, 0); p.painted = true;
  }
  function drawMap(alpha) {
    var r = rasterOf(eye.s), size = N * r / eye.s, x0 = eye.x - midX * eye.s, y0 = eye.y - midY * eye.s, a0 = Math.floor(x0 / (N * r)), a1 = Math.floor((x0 + W * eye.s) / (N * r)), b0 = Math.floor((y0 - P.TOP) / (N * r)), b1 = Math.floor((y0 + H * eye.s - P.TOP) / (N * r));
    var a, b, p, end = performance.now() + 9, todo = [], sx, sy, ex, ey, last = Math.ceil(P.H / (N * r));
    cx.globalAlpha = alpha;
    for (b = b0; b <= b1; b++) for (a = a0; a <= a1; a++) {
      sx = Math.round((a * N * r - x0) / eye.s * dpr); sy = Math.round((b * N * r + P.TOP - y0) / eye.s * dpr); ex = Math.round(((a + 1) * N * r - x0) / eye.s * dpr); ey = Math.round(((b + 1) * N * r + P.TOP - y0) / eye.s * dpr);
      if (b < 0 || b >= last) { cx.fillStyle = '#d3f3f7'; cx.fillRect(sx, sy, ex - sx, ey - sy); continue; }
      p = pieceAt(r, a, b);
      if (!p.fine) { if (performance.now() < end) survey(p, false); else { cx.fillStyle = '#2f5376'; cx.fillRect(sx, sy, ex - sx, ey - sy); todo.push([1e9, p]); continue; } }
      if (p.news) reknow(p); if (!p.painted) lay(p);
      cx.drawImage(p.cv, sx, sy, ex - sx, ey - sy);
      if (p.fine < 2) todo.push([Math.abs((a + 0.5) * N * r - eye.x) + Math.abs((b + 0.5) * N * r + P.TOP - eye.y), p]);
    }
    cx.globalAlpha = 1;
    if (fly.on || hand.down) end = Math.min(end, performance.now() + 3);
    todo.sort(function (p, q) { return p[0] - q[0]; });
    for (a = 0; a < todo.length && performance.now() < end; a++) survey(todo[a][1], true);
  }

  /* ================================================================ life on the map: houses, people, travelers */
  function toScreen(x, y) {
    var k = curl(), q;
    if (k > 0.5) { q = onBall(x, y); return { x: midX + q.x, y: midY + q.y, seen: q.z > 0.08, z: q.z }; }
    return { x: midX + P.dx(P.wrap(eye.x), x) / eye.s, y: midY + (y - eye.y) / eye.s, seen: true, z: 1 };
  }
  function box(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(Math.round(x * dpr), Math.round(y * dpr), Math.max(1, Math.round(w * dpr)), Math.max(1, Math.round(h * dpr))); }
  /* Small pictures in the map's own dots, two screen pixels each: at x, y is their upper left corner, or, with foot, the middle of their lower edge. */
  var minis = {};
  function mini(key, make) { return minis[key] || (minis[key] = make().canvas()); }
  function show(c, x, y, foot) { var k = DOT * dpr; if (foot) { x -= c.width * DOT / 2; y -= c.height * DOT; } cx.drawImage(c, Math.round(x * dpr), Math.round(y * dpr), Math.round(c.width * k), Math.round(c.height * k)); }
  /* roof: two tones, wall: two tones */
  var SORTS = [[/^(timber_house|brick_house|inn|town_hall|school)/, 'sr', 'UY'], [/^(hut|any_hut|stilt_house|lean_to|granary|stable)/, 'ed', 'dc'], [/^(modern_house|hospital|cinema|solar_panel|generator|wind_turbine|train_station)/, '12', 'wo'], [/temple|shrine|church|statue|monument|stone_circle/, 'xv', '12'], [/forge|smelter|mine|quarry|kiln|oven|steam|mill/, '34', 'JW']];
  function cottage(w, h, a, b, season) {                                      // a gable to the front, the plane of the roof to the right of it
    var px = new G.Px(w + 2, h + 2), r = Math.max(2, Math.round(h * 0.5)), y, x, g = Math.max(2, Math.round(w * 0.46)); if (season === 3) a = 'w2';
    px.rect(1, r + 1, w, h - r, b[0]).rect(1 + g, r + 1, w - g, h - r, b[1]); for (y = 0; y < r; y++) px.rect(1 + g - Math.round(g * (y + 1) / r / 2) - Math.floor(g / 2), y + 1, w - g + Math.round(g * (y + 1) / r / 2) + Math.floor(g / 2), 1, y % 2 && r > 3 ? a[1] : a[0]);
    for (y = 1; y < r; y++) for (x = 0; x < Math.round(g * y / r) - (g & 1 ? 0 : 0); x++) px.set(1 + Math.round(g / 2 - g * y / r / 2) + x, y + 2, b[0]); px.rect(1, r + 1, w, 1, a[1]).rect(1 + Math.floor(g / 2), h - (h > 6 ? 2 : 0), Math.max(1, Math.round(w / 9)), h > 6 ? 3 : 1, 'b'); if (w > 7) px.rect(w - Math.max(2, w - g >> 1), r + 2 + (h - r > 4 ? 1 : 0), w > 10 ? 2 : 1, h - r > 4 ? 2 : 1, 'm'); return px.outline('K');
  }
  function sortOf(k) { for (var i = 0; i < SORTS.length; i++) if (SORTS[i][0].test(k)) return SORTS[i]; return [0, 'ba', 'dc']; }
  function field(w, h, ripe, season) { var px = new G.Px(w, h), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) px.set(x, y, x % 3 === 2 ? (season === 3 ? '1' : 'T') : ripe > 1 ? ((x + y) % 3 ? 'v' : 'x') : ripe ? ((x + y) % 3 ? 'h' : 'i') : season === 3 ? 'w' : 'R'); return px; }
  var SOMEBODY = ['.cc. .cc. FFFF .FF. .bb.', '.bb. .bb. ssss .ss. .aa.', '.cc. .cc. vvvv .vv. .bb.', '.bb. .bb. mmmm .mm. .aa.'];
  function drawLife() {
    var S = G.S, u = 1 / eye.s, i, b, q, p, o, w, h, W0, H0, home, c, season = G.lookSeason ? paintsFor : 0;
    if (!S) return; if (u < 3.5) { drawTowns(season); return; }
    var l = S.builds.slice().sort(function (a, b) { return a.y + a.h - b.y - b.h; });
    for (i = 0; i < l.length; i++) {
      b = l[i]; o = P.originOf(b.town); q = toScreen(o.x + b.x, o.y + b.y); w = b.w * u; h = b.h * u;
      if (q.x < -60 || q.y < -60 || q.x > W + 60 || q.y > H + 60) continue; W0 = Math.max(1, Math.round(w / DOT)); H0 = Math.max(1, Math.round(h / DOT));
      home = G.item(b.k); home = home && home.beds;
      if (b.k === 'field') { show(mini('f' + [W0, H0, b.state > 1 ? 2 : b.state ? 1 : 0, season === 3], function () { return field(W0, H0, b.state > 1 ? 2 : b.state ? 1 : 0, season); }), q.x, q.y); continue; }
      if (G.PART && G.PART[b.k]) { c = G.PART[b.k].wall ? u * 0.4 : 0; if (c) box(q.x, q.y + h - c, w, c, G.PAL['4']); box(q.x, q.y - c, w, h, G.PAL[G._.liesFlat && G._.liesFlat(b) ? '2' : /_[wb]\d?$/.test(b.k) ? 'c' : /^sapling|^flower/.test(b.k) ? 'h' : '3']); continue; }          // a wall is a line around the town
      if (b.k === 'campfire' && b.state) { box(q.x + u * 0.2, q.y + u * 0.3, u * 0.6, u * 0.5, G.PAL[b.state === 1 ? '4' : 'q']); continue; }
      if (b.k === 'campfire') { c = calm ? 0 : Math.floor(clock / 160 + i) % 2; show(mini('fire' + c, function () { return G.Px.rows(c ? ['..u..', '.uv..', '.vxu.', 'uvxvu', '.bcb.'] : ['..u..', '..vu.', '.uxv.', 'uvxvu', '.bcb.']); }), q.x + u / 2, q.y + u, true); continue; }
      if (b.w * b.h < 2 && !home) { if (u > 5) { box(q.x + u * 0.25, q.y, u * 0.5, u, G.PAL.K); box(q.x + u * 0.25, q.y, u * 0.5, u * 0.5, G.PAL[sortOf(b.k)[1][0]]); } continue; }
      c = sortOf(b.k); H0 = Math.max(4, H0 + Math.round(H0 * 0.5)); W0 = Math.max(4, W0); show(mini('h' + [c[1], W0, H0, season === 3], function () { return cottage(W0, H0, c[1], c[2], season); }), q.x + w / 2, q.y + h + DOT, true);
    }
    for (i = 0; i < S.people.length; i++) {
      p = S.people[i]; if (p.in || p.at) continue;
      o = P.originOf(p.town); q = toScreen(o.x + p.x, o.y + p.y); if (q.x < -9 || q.y < -9 || q.x > W + 9 || q.y > H + 20) continue; w = Math.max(2, u * 0.45);
      if (u > 5) show(mini('p' + p.id % 4, function () { return G.Px.rows(SOMEBODY[p.id % 4].split(' ')).outline('k'); }), q.x, q.y + DOT, true); else { box(q.x - w / 2 - 1, q.y - w * 2 - 1, w + 2, w * 2 + 2, G.PAL.k); box(q.x - w / 2, q.y - w * 2, w, w, G.PAL.c); box(q.x - w / 2, q.y - w, w, w, G.PAL[p.sex === 'f' ? 's' : 'F']); }
    }
  }
  /* From farther away a town is a handful of little houses, the more the larger it is, in the way they build there. */
  var hamlets = {}, PLOTS = [[-13, 1], [9, 2], [-3, -6], [14, -4], [-19, -3], [3, 8], [-9, 9], [20, 5], [-24, 5], [7, -10], [-13, -10], [15, 11]];
  function look(t) {
    var k = hamlets[t.id], n, c, l; if (k && clock - k.at < 4000 && clock >= k.at) return k; l = {}; n = 0; G.S.builds.forEach(function (b) { if (b.town !== t.id) return; var i = G.item(b.k); if (i && i.beds) { n++; c = sortOf(b.k)[1]; l[c] = (l[c] || 0) + 1; } });
    return (hamlets[t.id] = { at: clock, n: G.clamp(2 + Math.round(n * 0.8), 2, 12), roofs: Object.keys(l).sort(function (a, b) { return l[b] - l[a]; }) });
  }
  function drawTowns(season) {
    var k = eye.s > 1.5 ? 0.62 : 1; (G.S.towns || []).forEach(function (t) {
      var o = P.originOf(t.id), q = toScreen(o.x + t.camp.x + 0.5, o.y + t.camp.y + 0.5), l, i, n; if (q.x < -70 || q.y < -50 || q.x > W + 70 || q.y > H + 50) return; l = look(t); n = eye.s > 3 ? Math.min(4, l.n) : l.n;
      PLOTS.slice(0, n).map(function (a, i) { return [a[0] * k, a[1] * k, i]; }).sort(function (a, b) { return a[1] - b[1]; }).forEach(function (a) { i = a[2]; var r = l.roofs[i % Math.max(1, Math.min(2, l.roofs.length))] || 'ed', big = i % 3 === 0 ? 1 : 0, w = (k < 1 ? 5 : 7) + big, h = (k < 1 ? 5 : 7) + big; show(mini('t' + [r, w, h, season === 3], function () { return cottage(w, h, r, r === 'ed' ? 'dc' : r === '12' ? 'wo' : 'UY', season); }), q.x + a[0] * DOT, q.y + a[1] * DOT + 6, true); });
    });
  }

  /* ---- clouds that drift over the map, with their shadows on the land ---- */
  var skies = null, HEAPS = [[54, 25, 10, 17, 6, 47, 18, 5.4, 26, 17, 8, 41, 14, 8, 18, 12, 9, 31, 9, 8.6], [40, 19, 7, 14, 4.6, 34, 14, 4.8, 21, 13, 6, 14, 9, 6.6, 25, 8, 7.2], [68, 27, 9, 20, 5.4, 61, 20, 6, 36, 19, 8, 18, 15, 8, 52, 13, 8.6, 29, 10, 9, 42, 9, 8]];
  function heap(n) {                                                         // round heads behind and before each other, each with its own light side, over a flat foot
    var l = HEAPS[n], w = l[0], h = l[1], px = new G.Px(w, h), i, x, y, u, v; for (i = 2; i < l.length; i += 3) for (y = 0; y < h - 3; y++) for (x = 0; x < w; x++) { u = (x - l[i]) / l[i + 2]; v = (y - l[i + 1]) / l[i + 2]; if (u * u + v * v < 1) px.set(x, y, u + v * 1.5 > 0.95 || y > h - 5 ? '2' : u + v * 1.4 > 0.42 ? '1' : 'w'); } return px;
  }
  function drawClouds(alpha) {
    var r = rasterOf(eye.s), cell = 230 * r, x0 = eye.x - midX * eye.s, y0 = eye.y - midY * eye.s, drift, a, b, h, x, y, c, k, over = []; if (r < 0.5 || !skies && !(skies = [0, 1, 2].map(function (n) { var p = heap(n), q = new G.Px(p.w, p.h); p.d.forEach(function (c, i) { if (c !== '.') q.d[i] = 'l'; }); return [p.canvas(), q.canvas()]; }))) return;
    drift = (calm ? 0 : clock / 1000 * 2.2) * r; k = DOT * r / (r * DOT);
    for (b = Math.floor((y0 - 60 * r) / cell); b <= Math.floor((y0 + H * eye.s) / cell); b++) for (a = Math.floor((x0 - drift - 80 * r) / cell); a <= Math.floor((x0 - drift + W * eye.s) / cell); a++) {
      h = G.hash(a, b, 88 + Math.round(Math.log(r))); if (h > 0.42) continue; c = skies[Math.floor(h * 7)% 3]; x = ((a + 0.15 + 0.6 * G.hash(a, b, 89)) * cell + drift - x0) / eye.s; y = ((b + 0.15 + 0.6 * G.hash(a, b, 90)) * cell - y0) / eye.s; over.push(c, x, y);
    }
    cx.globalAlpha = 0.17 * alpha; for (a = 0; a < over.length; a += 3) show(over[a][1], over[a + 1] + 16, over[a + 2] + 34); cx.globalAlpha = 0.86 * alpha; for (a = 0; a < over.length; a += 3) show(over[a][0], over[a + 1], over[a + 2]); cx.globalAlpha = 1;
  }

  /* ---- a ship under way, with its wake ---- */
  var HULL = ['.....k......', '..kk.kkkkk..', '.kUUkkUUUUk.', '.kUYkkUrrUUk', '.kUYkkUrrUYk', '.kYYkkUYYYYk', '..kk.kkkkkk.', 'kkkkkckkkkkk', 'kedddddddcbk', '.kdcccccbbk.', '..kkkkkkkk..'];
  var CANOE = ['....kkk.....', '...k999k....', '...k77kk....', 'kk.kqqkek.kk', 'kekkqqkkkkek', 'keeeeeeeeeek', '.kddddddddk.', '..kkkkkkkk..'], BOAT = ['.....k......', '....kkk.....', '...kUUkk....', '..kUUUkUk...', '.kUUUUkUUk..', '.kUUUUkUUUk.', '.kYYYYkYYYYk', '..kkkkkkkkk.', 'keddddddddek', '.kdccccccdk.', '..kkkkkkkk..'],
    PLANE = ['....kkkkkkk.....', '...kxXXXXvvk....', '....kkkkkkk..kk.', '.k..k..k....kqk.', 'kIkkkkkkkkkkrqk.', 'kIkrrrrrrrrrrrk.', 'kIkqrrrrrrqqqkk.', '.k.kkkkkkkkkk...', '..kxXXXvvk......', '..kkkkkkkk......', '....kIk.........'];
  /* An airplane on the map: high over its own shadow, with a propeller that turns. */
  function plane(t) {
    return function (g, q, hot) {
      var f = t.face < 0 ? 1 : -1, n = calm || t.held ? 0 : Math.floor(clock / 90) & 1, up = t.held || t.st === 'stay' ? 0 : 17 + (calm ? 0 : Math.round(Math.sin(clock / 520 + t.id) * 1.5)), c = mini('plane' + f + n, function () { var p = G.Px.rows(PLANE.map(function (r, i) { return n && i > 2 && i < 8 ? (i === 5 ? 'w' : 'O') + r.slice(1) : r; })); return f < 0 ? p.flip() : p; });
      box(q.x - 9, q.y, 18, 3, 'rgba(12,8,30,0.4)'); box(q.x - 4, q.y - 2, 8, 7, 'rgba(12,8,30,0.28)'); show(c, q.x, q.y + 2 - up, true); if (hot) box(q.x - 13, q.y + 5, 26, 2, G.PAL.x);
    };
  }
  function ship(t) {
    if (t.k === 'airplane') return plane(t); var own = t.k === 'canoe' ? CANOE : t.k === 'sailboat' ? BOAT : HULL;
    return function (g, q, hot) {
      var f = t.face < 0 ? -1 : 1, up = calm ? 0 : Math.round(Math.sin(clock / 420 + t.id)), i, a, c = mini(t.k + f, function () { var p = G.Px.rows(own); return f < 0 ? p.flip() : p; }), w = t.st === 'stay' ? 0 : 9;
      for (i = 0; i < w; i++) { a = i + (calm ? 0 : clock / 260 % 1); cx.globalAlpha = Math.max(0, 0.95 - a * 0.1); box(q.x - f * (10 + a * 5) - 3, q.y - 2 - a * 1.5, 5, 2, G.PAL[i % 2 ? 'o' : 'w']); box(q.x - f * (10 + a * 5) - 3, q.y + a * 1.5, 5, 2, G.PAL[i % 2 ? 'w' : 'o']); } cx.globalAlpha = 1;
      show(c, q.x, q.y + 2 + up, true); box(q.x - 11, q.y, 22, 2, G.PAL.O); if (hot) { box(q.x - 13, q.y + 4, 26, 2, G.PAL.x); }
    };
  }

  /* ================================================================ the planet
     A flat picture of the whole planet, 30 tiles to a dot, is wrapped around a ball. It is made in four rounds, each finer than the last, whenever
     there is a moment to spare, so it is ready long before anybody has zoomed out that far. */
  var TW = 912, TH = 456, TEX = P.W / TW, skin = new Uint8Array(TW * TH), skinFor = null, round = 0, row = 0, cloud = null, CW = 256, CH = 128;
  function restart() { skinFor = G.S; round = 0; row = 0; pieces.clear(); ball.r = -1; }
  function weave(ms) {                                                       // goes on with the picture until the time is up
    var end = performance.now() + ms, step, i, j, a, b, x, y, k, t, q, part, last = 0, h;
    if (!G.S || !P.home.map) return;
    if (skinFor !== G.S) restart();
    while (round < 4 && performance.now() < end) {
      step = 8 >> round; j = row * step; y = P.TOP + (j + step / 2) * TEX; part = partOf(y); last = 0;
      for (i = 0; i < TW; i += step) {
        x = (i + step / 2) * TEX;
        if (round && !((i / step) & 1) && !((j / step) & 1) && 0) continue;
        k = G.landAt(x, y, TEX * Math.max(1, step / 2)); h = P.lastHeight(); t = k === 6 ? 1 : k === 7 ? (h > last ? 2 : 1) : h - last > 0.014 ? 2 : h - last < -0.014 ? 0 : 1; last = h;
        q = part + k * 3 + t + (P.beenNear(x, y, TEX * step) ? 0 : 117);
        for (b = 0; b < step && j + b < TH; b++) for (a = 0; a < step; a++) skin[(j + b) * TW + i + a] = q;
      }
      if (++row * step >= TH) { row = 0; round++; }
      dirty = true;
    }
    if (!cloud && performance.now() < end) blow();
  }
  function blow() {                                                          // clouds: soft patches that close up around the planet
    var x, y, lon, lat, c, i = 0, n, a, f, v, q;
    cloud = new Uint8Array(CW * CH);
    for (y = 0; y < CH; y++) for (x = 0; x < CW; x++, i++) {
      lon = x / CW * TAU; lat = (0.5 - (y + 0.5) / CH) * Math.PI; c = Math.cos(lat); v = 0; a = 1;
      for (n = 0, f = 2.2; n < 4; n++, f *= 2.1, a *= 0.55) v += (P.soft(c * Math.cos(lon) * f + 3, c * Math.sin(lon) * f + 9, Math.sin(lat) * f * 1.7 + 5, 400 + n) - 0.5) * a;
      q = v + 0.13 * Math.cos(lat * 6); cloud[i] = q > 0.3 ? 2 : q > 0.2 ? 1 : 0;
    }
  }
  /* Where a place lies on the ball as it is turned now: x, y in CSS pixels from its middle, z above 0 on the side we see. */
  function onBall(x, y) {
    var lat = P.lat(y), lon = P.lon(x) - P.lon(eye.x), a = P.lat(eye.y), c = Math.cos(lat), r = radius();
    return { x: r * c * Math.sin(lon), y: -r * (Math.cos(a) * Math.sin(lat) - Math.sin(a) * c * Math.cos(lon)), z: Math.sin(a) * Math.sin(lat) + Math.cos(a) * c * Math.cos(lon) };
  }
  var ball = { r: -1, lat: 9, w: 0, cv: null, g: null, im: null, out: null, tex: null, rows: null, nx: null, ny: null, nz: null };
  /* For every dot of the ball: which row of the picture it shows, how far around from the middle, and which way it faces. */
  function shape(r, lat) {
    var w = r * 2 + 13, m = r + 6, i, j, o = 0, x, y, z, s, c = Math.cos(lat), sn = Math.sin(lat), d, e;
    if (ball.w !== w) { ball.w = w; ball.cv = paper(w, w); ball.g = ball.cv.getContext('2d'); ball.im = ball.g.createImageData(w, w); ball.out = new Uint32Array(ball.im.data.buffer); ball.tex = new Int32Array(w * w); ball.rows = new Int32Array(w * w); ball.nx = new Float32Array(w * w); ball.ny = new Float32Array(w * w); ball.nz = new Float32Array(w * w); }
    ball.r = r; ball.lat = lat;
    for (j = 0; j < w; j++) for (i = 0; i <= m; i++) {                         // the right half is the left one in a mirror, which saves half the time
      o = j * w + i; e = o + 2 * (m - i); x = (i - m) / r; y = (m - j) / r; d = x * x + y * y;
      if (d > 1) { ball.rows[o] = ball.rows[e] = d < (1 + 5 / r) * (1 + 5 / r) ? -2 : -1; d = Math.sqrt(d); ball.nx[o] = x / d; ball.nx[e] = -x / d; ball.ny[o] = ball.ny[e] = y / d; ball.nz[o] = ball.nz[e] = 0; ball.tex[o] = ball.tex[e] = Math.min(4, Math.floor((d - 1) * r)); continue; }
      z = Math.sqrt(1 - d); s = y * c + z * sn; ball.nx[o] = x; ball.nx[e] = -x; ball.ny[o] = ball.ny[e] = y; ball.nz[o] = ball.nz[e] = z;
      ball.rows[o] = ball.rows[e] = Math.min(TH - 1, Math.floor((0.5 - Math.asin(s) / Math.PI) * TH)) * TW;
      d = Math.atan2(x, z * c - y * sn) / TAU * TW; ball.tex[o] = Math.round(d); ball.tex[e] = Math.round(-d);
    }
  }
  /* The air around it: five rings, bright where the sun is, dark blue at night, and red where it is just setting. */
  var RIM = [[196, 236, 255], [132, 200, 250], [78, 140, 214], [44, 84, 154], [26, 48, 100]].map(rgba), RED = [[255, 190, 150], [214, 120, 130], [130, 74, 120], [62, 44, 96], [34, 30, 74]].map(rgba), SOOT = [[52, 84, 150], [32, 52, 106], [22, 32, 74]].map(rgba);
  function mixed(a, b, k) { var n = 1 - k; return (255 << 24 | ((a >> 16 & 255) * n + (b >> 16 & 255) * k) << 16 | ((a >> 8 & 255) * n + (b >> 8 & 255) * k) << 8 | ((a & 255) * n + (b & 255) * k)) >>> 0; }
  function drawBall(alpha) {
    var R = radius(), dot = R > ballSize() * 1.15 ? 4 : DOT, r = Math.round(R / dot), lat = P.lat(eye.y), w, o, n, u, q, l, t, day = paints.day, late = paints.late, dusk = paints.dusk, dim = paints.dim, deep = paints.deep, night = paints.night, out, sx, sy, sz, a, b, c, e, z, row, shift, drift, cl, side, x0, y0, size, lamps, hx, hy, hz;
    if (ball.r !== r || Math.abs(ball.lat - lat) > 0.0005) shape(r, lat);
    /* the sun, as seen from here: overhead at noon where the garden is, higher in summer */
    e = sunAt(); a = e.lon - P.lon(eye.x); c = Math.cos(e.lat); sx = c * Math.sin(a); u = Math.sin(e.lat); q = c * Math.cos(a);
    sy = Math.cos(lat) * u - Math.sin(lat) * q; sz = Math.sin(lat) * u + Math.cos(lat) * q; hz = Math.sqrt(2 + 2 * sz) || 1; hx = sx / hz; hy = sy / hz; hz = (sz + 1) / hz;
    w = ball.w; n = w * w; out = ball.out; shift = mod(Math.round(P.wrap(eye.x) / P.W * TW), TW); drift = clock / 900 | 0; side = sx > 0 ? 2 : -2;
    for (o = 0; o < n; o++) {
      b = ball.rows[o]; if (b === -1) { out[o] = 0; continue; }
      l = ball.nx[o] * sx + ball.ny[o] * sy + ball.nz[o] * sz;
      if (b === -2) { q = ball.tex[o]; out[o] = l > 0.1 ? RIM[q] : l > -0.12 ? RED[q] : q < 3 && l > -0.5 ? SOOT[q] : 0; continue; }
      u = ball.tex[o] + shift; if (u < 0) u += TW; else if (u >= TW) u -= TW;
      q = skin[b + u]; z = ball.nz[o]; cl = 0; if (cloud) { row = (b / TW * CH / TH | 0) * CW; e = u / TW * CW | 0; cl = cloud[row + (e + drift & CW - 1)]; }
      if (cl === 2) { out[o] = l > 0.16 ? 0xfffffbf4 : l > 0 ? 0xffd8b8cc : l > -0.14 ? 0xff7a5a62 : 0xff40282c; if (l > 0.16 && z < 0.2) out[o] = 0xfffff0dc; continue; }
      if (cloud && l > 0.05 && cloud[row + (e + drift + side & CW - 1)] === 2) l -= 0.16;          // the shadow of a cloud
      t = l > 0.24 ? day[q] : l > 0.13 ? late[q] : l > 0.03 ? dusk[q] : l > -0.07 ? dim[q] : l > -0.17 ? deep[q] : night[q]; if (cl) t = mixed(t, l > 0.1 ? 0xfffff4ec : l > -0.07 ? 0xffc0a0b8 : 0xff5a3c40, 0.5);
      c = q % 39; if (c > 14 && c < 21 && l > 0.3) { a = ball.nx[o] * hx + ball.ny[o] * hy + z * hz; if (a > 0.984) t = mixed(t, 0xfff0fcff, a > 0.996 ? 0.8 : a > 0.991 ? 0.45 : 0.2); }          // the sun on the sea
      out[o] = z < 0.34 && l > 0.03 ? mixed(t, 0xfff8cc84, z < 0.13 ? 0.62 : z < 0.23 ? 0.38 : 0.18) : t;          // and the air above its edge
    }
    lamps = cityLights();
    for (o = 0; o < lamps.length; o++) {
      q = onBall(lamps[o].x, lamps[o].y); if (q.z < 0.05) continue;
      l = q.x / R * sx - q.y / R * sy + q.z * sz; if (l > -0.02) continue;
      a = Math.round(q.x / dot) + r + 6; b = Math.round(q.y / dot) + r + 6; u = lamps[o].n;
      for (c = 0; c < u; c++) { e = (b + ((G.hash(c, o, 1) * 5) | 0) - 2) * w + a + ((G.hash(c, o, 2) * 5) | 0) - 2; if (e > 0 && e < n && ball.rows[e] >= 0) { out[e] = c % 3 ? 0xff7ae3fd : 0xffc0f6ff; if (c % 4 === 0) [1, -1, w, -w].forEach(function (d) { if (out[e + d] !== 0xffc0f6ff && ball.rows[e + d] >= 0) out[e + d] = 0xff3a7ac0; }); } }
    }
    if (F.tint) F.tint(ball, out, shift, TW);                                // the same from space
    ball.g.putImageData(ball.im, 0, 0);
    size = w * dot; x0 = midX - size / 2; y0 = midY - size / 2;
    cx.globalAlpha = alpha; cx.drawImage(ball.cv, Math.round(x0 * dpr), Math.round(y0 * dpr), Math.round(size * dpr), Math.round(size * dpr)); cx.globalAlpha = 1;
  }
  function cityLights() {
    var list = [];
    (G.S.towns || []).forEach(function (t) { var book = t.known || G.S.known, o; if (!book.light_bulb && !book.lantern) return; o = P.originOf(t.id);          // some towns are still dark at night
      var n = G.S.people.filter(function (p) { return p.town === t.id && !p.guest; }).length; list.push({ x: o.x + t.camp.x, y: o.y + t.camp.y, n: Math.min(22, 2 + Math.round(n / (book.light_bulb ? 3 : 9))) }); });
    return list;
  }
  /* Where the sun stands overhead: a day turns it once around, and the seasons move it north and south. In a rushing world it only glides. */
  function sunAt() { var d = (G.S ? G.cal() : 0) / G.C.DAY; return { lon: P.lon(72) - sun, lat: 0.38 * Math.cos(((d / G.C.YEAR) % 1 - 0.375) * TAU) }; }
  function turnSun(dt) {
    var t = ((G.S.tick % G.C.DAY) - (G.C.DAWN + G.C.DUSK) / 2) / G.C.DAY * TAU, d = mod(t - sun + Math.PI, TAU) - Math.PI, most = dt * TAU / 16000;
    sun = Math.abs(d) < most * 2 || sun === 0 ? t : sun + G.clamp(d, -most, most);
    if (d > 0 && Math.abs(d) >= most * 2) sun += 0;
  }

  /* ================================================================ space */
  var sky = null, SKYW = 720, SKYH = 480, bright = [];
  function lightStars() {
    var r = G.seeded(77), g, i, x, y, c, k, im, d, mid, u, v, INKS = ['#0d0a1f', '#120e2a', '#1a1238', '#241848', '#332058', '#46286a'];
    sky = paper(SKYW, SKYH); g = sky.getContext('2d'); im = g.createImageData(SKYW, SKYH); d = new Uint32Array(im.data.buffer); INKS = INKS.map(function (c) { return rgba([parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]); });
    function cloudy(u, y, f, h, s) { return P.soft(Math.cos(u) * f + 20, Math.sin(u) * f + 20, y / h, s); }
    for (y = 0; y < SKYH; y++) for (x = 0; x < SKYW; x++) {                    // a river of faint light across the sky, with dark banks in it, in flat steps
      u = x / SKYW * TAU; mid = SKYH * 0.5 + Math.sin(u) * 110; v = Math.abs(y - mid); v = Math.min(v, SKYH - v) / 78; k = 1.2 - v * (1 + 0.25 * Math.sin(u * 3 + 1)) + (cloudy(u, y, 4, 40, 71) - 0.5) * 1.3 + (cloudy(u, y, 11, 15, 73) - 0.5) * 0.8 - Math.max(0, cloudy(u, y + Math.sin(u * 5) * 16, 6, 19, 72) * 0.7 + cloudy(u, y, 17, 9, 74) * 0.3 - 0.53) * 4.6 * Math.max(0, 1 - v);
      d[y * SKYW + x] = INKS[k < 0.12 ? 0 : k < 0.34 ? 1 : k < 0.6 ? 2 : k < 0.88 ? 3 : k < 1.16 ? 4 : 5];
    }
    g.putImageData(im, 0, 0);
    for (i = 0; i < 2300; i++) { x = r() * SKYW; y = r() * SKYH; if (i < 900) y = mod(SKYH * 0.5 + Math.sin(x / SKYW * TAU) * 110 + (r() + r() + r() - 1.5) * 90, SKYH); c = r(); g.fillStyle = c < 0.5 ? '#4a4270' : c < 0.78 ? '#7d79a8' : c < 0.87 ? '#b9c6f0' : c < 0.94 ? '#f3cfae' : '#fff6e0'; g.fillRect(x | 0, y | 0, 1, 1); }
    for (i = 0; i < 90; i++) bright.push({ x: r() * SKYW, y: r() * SKYH, c: ['#fdf8e8', '#b9dcff', '#ffe27c', '#ffc49c', '#eebade'][(r() * 5) | 0], t: r() * 9, big: r() < 0.4 ? r() < 0.3 ? 2 : 1 : 0 });
  }
  function drawSpace() {
    var ox, oy, x, y, i, b, u = DOT * dpr, on, z;
    if (!sky) lightStars();
    ox = mod(P.wrap(eye.x) / P.W * SKYW * 3, SKYW); oy = mod((40 - eye.y) / P.H * SKYH * 0.8, SKYH);          // the stars lie behind the planet: they pass the other way, as its far side does
    for (y = -oy; y * DOT < H; y += SKYH) for (x = -SKYW + ox; x * DOT < W; x += SKYW) cx.drawImage(sky, Math.round(x * u), Math.round(y * u), Math.round(SKYW * u), Math.round(SKYH * u));
    for (i = 0; i < bright.length; i++) {
      b = bright[i]; x = mod(b.x + ox, SKYW); y = mod(b.y - oy, SKYH); on = calm ? 0.5 : Math.sin(clock / 700 + b.t * 7); z = b.big + (on > 0.75 ? 1 : 0);
      for (; x * DOT < W; x += SKYW) for (y = mod(y, SKYH); y * DOT < H; y += SKYH) {
        var px = Math.round(Math.floor(x) * u), py = Math.round(Math.floor(y) * u); cx.fillStyle = b.c; cx.fillRect(px, py, u, u); if (!b.big || on < -0.5) continue;
        cx.globalAlpha = 0.62; cx.fillRect(px - u, py, u * 3, u); cx.fillRect(px, py - u, u, u * 3); if (z > 1) { cx.globalAlpha = 0.3; cx.fillRect(px - u * z, py, u * (z * 2 + 1), u); cx.fillRect(px, py - u * z, u, u * (z * 2 + 1)); } cx.globalAlpha = 1; cx.fillRect(px, py, u, u);
      }
    }
  }
  /* Where something stands that is overhead at lon, lat, seen from here: x to the right, y up, z toward whoever is looking. The sun, the moon and the stars stay where they are, and it is the looking that goes around. */
  function seenFrom(lon, lat) { var a = lon - P.lon(eye.x), v = P.lat(eye.y), c = Math.cos(lat), s = Math.sin(lat); return { x: c * Math.sin(a), y: s * Math.cos(v) - c * Math.sin(v) * Math.cos(a), z: s * Math.sin(v) + c * Math.cos(v) * Math.cos(a) }; }
  /* The moon goes around once in a month: new when it stands before the sun, full on the other side of the planet, the same as in the sky over the towns. */
  var lune = null; function moonAt() { var p = G.skyNow ? G.skyNow().moon : 0, d; if (!(p >= 0)) p = (G.S.tick / G.C.DAY / 29.5) % 1; if (lune === null) lune = p; d = mod(p - lune + 0.5, 1) - 0.5; lune = mod(lune + G.clamp(d, -0.004, 0.004), 1); return seenFrom(sunAt().lon + lune * TAU, 0.09 * Math.sin(lune * TAU)); }
  var moon = null, moonSeen = null;
  function drawMoon(front) {
    var R = radius(), q = front ? moonSeen : moonSeen = moonAt(), z = q.z, k = Math.min(1, ballSize() / R), far = R * (1.45 + 0.35 * k), x = midX + q.x * far, y = midY - q.y * far, r = Math.max(4, Math.round(R * 0.13 / DOT)), i, j, d, u, e, l;
    if ((z > 0) !== front || R > ballSize() * 1.3) return;
    if (!moon || moon.r !== r) { moon = { r: r, cv: paper(r * 2 + 1, r * 2 + 1) }; }
    var g = moon.cv.getContext('2d'), sunLon = sunAt().lon - P.lon(eye.x), lx = Math.sin(sunLon), lz = Math.cos(sunLon);
    g.clearRect(0, 0, r * 2 + 1, r * 2 + 1);
    for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) {
      d = (i * i + j * j) / (r + 0.4) / (r + 0.4); if (d > 1) continue;
      u = i / r; l = u * lx + Math.sqrt(Math.max(0, 1 - d)) * lz; e = G.hash(i >> 1, j >> 1, 44);
      e = Math.hypot(u + 0.28, j / r + 0.3) < 0.34 || Math.hypot(u - 0.22, j / r + 0.12) < 0.25 || Math.hypot(u + 0.1, j / r - 0.3) < 0.22 ? 1 : Math.hypot(u - 0.3, j / r - 0.52) < 0.12 ? 2 : 0; g.fillStyle = l > 0.3 ? ['#fffbef', '#b3b9cd', '#dfe1ea'][e] : l > 0.06 ? ['#dfe1ea', '#858ca8', '#b3b9cd'][e] : l > -0.08 ? '#5b6084' : '#241f3c'; g.fillRect(i + r, j + r, 1, 1);
    }
    cx.drawImage(moon.cv, Math.round((x - r * DOT) * dpr), Math.round((y - r * DOT) * dpr), Math.round((r * 2 + 1) * DOT * dpr), Math.round((r * 2 + 1) * DOT * dpr));
  }
  /* The sun, when it is on the far side; otherwise it stands behind whoever is looking. */
  function drawSun() {
    var e = sunAt(), q = seenFrom(e.lon, e.lat), z = q.z, R = Math.max(radius(), ballSize() * 0.45), x, y, i, s = DOT * dpr, r;
    if (z > 0.35) return;
    x = midX + q.x * R * 2.1; y = midY - q.y * R * 2.1;
    for (i = 5; i >= 0; i--) { r = 7 + i * i * 1.9 + (i && !calm ? Math.round(Math.sin(clock / 900 + i)) : 0); cx.globalAlpha = i > 1 ? 0.1 : 1; cx.fillStyle = i > 3 ? '#ee7d28' : i > 1 ? '#fdb53b' : i ? '#ffe27c' : '#fffbef'; disc(x, y, r, s); }
    cx.globalAlpha = 1;
  }
  function disc(x, y, r, s) { for (var j = -Math.floor(r); j <= r; j++) { var w = Math.floor(Math.sqrt(r * r - j * j)); cx.fillRect(Math.round(x * dpr) - w * s, Math.round(y * dpr) + j * s, (w * 2 + 1) * s, s); } }
  /* Once there are rockets, one circles the planet, leaving a thread of light. */
  function drawOrbit(front) {
    var R = radius(), i, a, z, x, y;
    if (!(G.S.firsts || G.S.known).rocket || R > ballSize() * 1.3) return;
    for (i = 26; i >= 0; i--) {
      a = clock / 5200 - i * 0.035; z = Math.cos(a); if ((z > 0) !== front) continue;
      x = midX + Math.sin(a) * R * 1.22; y = midY + Math.sin(a) * R * 0.38 - z * R * 0.3;
      if (i) { cx.globalAlpha = (1 - i / 27) * 0.8; box(x - 1, y - 1, 2, 2, i < 4 ? '#f7b538' : '#edb4dc'); } else { cx.globalAlpha = 1; box(x - 3, y - 2, 7, 4, '#fdf8e8'); box(x + 4, y - 1, 2, 2, '#e5544e'); }
    }
    cx.globalAlpha = 1;
  }

  /* ================================================================ pins
     A pin for every village, and a smaller one for everybody who is on a journey. */
  var plates = new Map(), pins = [], PIN = ['..kkkkk..', '.krrrrsk.', 'krrkkkrsk', 'krkwwwkrk', 'krkwwwkrk', 'kqrkkkrrk', '.kqrrrrk.', '..kqrrk..', '...kqk...', '...kqk...', '....k....'], pinPic = null, pinTeal = null, pinGray = null;
  function plate(text, soft) {
    var key = text + (soft ? 1 : 0) + dpr, c = plates.get(key), g, w, h = Math.round(24 * dpr);
    if (c) return c;
    if (plates.size > 120) plates.clear();
    c = paper(1, 1); g = c.getContext('2d'); g.font = '400 ' + Math.round(15 * dpr) + 'px "Pixelify Sans", ui-monospace, monospace'; w = Math.ceil(g.measureText(text).width) + Math.round(16 * dpr);
    c.width = w; c.height = h; g = c.getContext('2d'); g.fillStyle = '#1c1326'; g.fillRect(Math.round(2 * dpr), 0, w - Math.round(4 * dpr), h); g.fillRect(0, Math.round(2 * dpr), w, h - Math.round(4 * dpr));
    g.fillStyle = soft ? '#35264a' : '#472560'; g.fillRect(Math.round(2 * dpr), Math.round(2 * dpr), w - Math.round(4 * dpr), h - Math.round(4 * dpr));
    g.font = '400 ' + Math.round(15 * dpr) + 'px "Pixelify Sans", ui-monospace, monospace'; g.textBaseline = 'middle'; g.fillStyle = '#fdf8e8'; g.fillText(text, Math.round(8 * dpr), h / 2 + Math.round(0.5 * dpr));
    plates.set(key, c); return c;
  }
  /* With many towns not every one of them can have its name on the map: the largest, the seats of countries, those at war and the one in view come first. The farther away one is, the fewer names there are,
     and whoever points at a pin reads the rest. */
  var few = 9;
  function listPins() {
    var S = G.S, list = [], heads = {}, many = (S.towns || []).length > few, seats = {}, wars = {}, far = eye.s > 2.4, k, sizes, least; S.people.forEach(function (p) { var q = p.guest && G.trip ? G.trip(p.guest) : null, id = q ? q.home : p.town; heads[id] = (heads[id] || 0) + 1; });
    (S.realms || []).forEach(function (r) { if (r.ended === undefined) seats[r.seat] = 1; }); for (k in S.ties || {}) if (S.ties[k].war) wars[S.ties[k].a] = wars[S.ties[k].b] = 1;
    (S.towns || []).forEach(function (t) {
      var n = heads[t.id] || 0, v = n + (t.id === G.focus ? 1000 : 0) + (wars[t.id] ? 60 : 0) + (seats[t.id] ? 14 : 0);
      list.push({ x: P.wrap((t.cx || 0) * P.CW + t.camp.x + 0.5), y: (t.cy || 0) * P.CH + t.camp.y + 0.5, name: many && far ? t.name : t.name + ', ' + (n === 1 ? '1 person' : n + ' people'), full: t.name + ', ' + (n === 1 ? '1 person' : n + ' people'), town: t.id, war: !!wars[t.id], v: v });
    });
    if (many && far) { sizes = list.map(function (p) { return p.v; }).sort(function (a, b) { return b - a; }); least = sizes[Math.min(sizes.length, eye.s > 9 ? 8 : eye.s > 4.9 ? 14 : 26) - 1]; list.forEach(function (p) { p.quiet = p.v < least; }); }
    if (eye.s < 3 || over < 0) (S.ruins || []).forEach(function (r) { if (eye.s < 5) list.push({ x: P.wrap(r.cx * P.CW + r.x + 0.5), y: r.cy * P.CH + r.y + 0.5, name: r.name + ', empty since year ' + G.dateAt(G.cal(r.until)).year, small: true, ruin: r.id }); });
    (S.trips || []).forEach(function (t) {
      var war = t.why === 'war', there = t.st === 'stay' && t.to; if (t.st === 'gather' || t.st === 'pack' || (there && !war)) return;
      list.push({ x: t.x, y: t.y, name: war ? bandName(t) : t.title || 'Travelers', small: true, trip: t.id, sail: t.sea, paint: t.sea && !war && curl() <= 0.5 ? ship(t) : undefined, war: war, band: war ? t : null, there: there });
    });
    if (F.signs) F.signs(list);                                              // whatever else is to be seen for a while: js/77-meeting-view.js
    return list;
  }
  /* Soldiers on the map: whose they are, how many, and where they are going, in the color of their country, or of their town if it stands alone. */
  function bandName(t) {
    var meets = G.meetWords ? G.meetWords(t) : null, home = G.town(t.home), to = G.town(t.to), r = home && G.realmOf ? G.realmOf(home) : null, n = t.crew.length - (t.caught ? t.caught.length : 0), side = t.word && t.word.side ? G.town(t.word.side) : null, at = to ? to.name.replace(/^The /, 'the ') : 'somewhere far away';
    return (r ? G.cap(r.name) : home ? home.name : 'Somebody') + ': ' + n + (n === 1 ? ' soldier' : ' soldiers') + (meets !== null ? meets : t.st === 'back' ? ', on the way home' : t.st === 'stay' ? ' in ' + at : side && side !== to ? ', coming to help ' + side.name.replace(/^The /, 'the ') : side ? ', on the way to guard ' + at : ', marching on ' + at);
  }
  function bandInk(t) { var home = G.town(t.home), r = home && G.realmOf ? G.realmOf(home) : null, l = G.REALM_INK || []; return l[r ? r.color : home && home.hue >= 0 ? home.hue : 1] || ['s', 'r', 'q']; }
  var bandPins = {};
  function bandPin(t) { var c = bandInk(t), k = c.join(''); return bandPins[k] || (bandPins[k] = G.Px.rows(PIN.map(function (r) { return r.replace(/[rqs]/g, function (m) { return { r: c[1], q: c[2], s: c[0] }[m]; }); })).canvas()); }
  /* The way they still have to go: dots that wander toward the goal. */
  function drawMarch(t) {
    var c = G.PAL[bandInk(t)[0]] || '#fde37a', left = 0, k, l, p, i, a, b, n, j, x, y, run = calm ? 0 : clock / 90 % 12, step = 12, from = toScreen(t.x, t.y), last = from, max = 900;
    for (k = t.leg; k < t.legs.length && max > 0; k++) {
      l = t.legs[k]; p = l.pts; if (!p) return;
      for (i = k === t.leg ? t.i * 2 + 2 : 0; i < p.length && max > 0; i += 2) {
        b = toScreen(p[i], p[i + 1]); a = last; last = b; if (!a.seen || !b.seen) { left = 0; continue; } n = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)); if (n < 0.01) continue;
        for (j = step - left - (step - run) % step; j <= n; j += step) if (j >= 0) { x = a.x + (b.x - a.x) * j / n; y = a.y + (b.y - a.y) * j / n; if (x > -9 && y > -9 && x < W + 9 && y < H + 9) { box(x - 2, y - 2, 4, 4, 'rgba(28,19,38,0.8)'); box(x - 1, y - 1, 2, 2, c); } max--; }
        left = (left + n) % step;
      }
    }
  }
  F.march = drawMarch;
  /* From space, towns close to each other share a pin. */
  function gather(list) {
    var out = [];
    list.forEach(function (p) {
      var q = toScreen(p.x, p.y), near = out.filter(function (o) { return Math.abs(o.gx - q.x) < 34 && Math.abs(o.gy - q.y) < 26; })[0];
      if (!near) { p.gx = q.x; p.gy = q.y; p.more = 0; out.push(p); return; }
      if (p.small) return;
      if (near.small) { p.gx = q.x; p.gy = q.y; p.more = 0; out.splice(out.indexOf(near), 1, p); return; }
      near.more++; if (p.town === G.focus) { near.x = p.x; near.y = p.y; near.town = p.town; near.name = p.name; }
    });
    out.forEach(function (p) { if (p.more) p.name = p.name.split(',')[0] + ' and ' + (p.more === 1 ? 'one more town' : p.more + ' more towns'); });
    return out;
  }
  /* A way through the mountains: a thin line, light where it is open, broken where one walks under the rock. */
  function drawPass(q) {
    var a = toScreen(q.ends[0][0] + 0.5, q.ends[0][1] + 0.5), b = toScreen(q.ends[1][0] + 0.5, q.ends[1][1] + 0.5), n, i, w; if (!a.seen || !b.seen || q.left && !q.done) return; w = Math.max(1.5, Math.min(4, 1.2 / eye.s)); n = Math.max(1, Math.round(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) / w));
    for (i = 0; i <= n; i++) box(a.x + (b.x - a.x) * i / n - w / 2 - 1, a.y + (b.y - a.y) * i / n - w / 2 - 1, w + 2, w + 2, G.PAL.K); for (i = 0; i <= n; i++) if (q.k === 'pass' || i % 3 < 2) box(a.x + (b.x - a.x) * i / n - w / 2, a.y + (b.y - a.y) * i / n - w / 2, w, w, q.shut || !q.done ? G.PAL[3] : G.PAL.x);
  }
  /* What lies on top of the map: the clock, the keys, the list of lands. A name behind them is no use to anybody. */
  var zones = [], zonesAt = -1e9;
  function behind() {
    if (typeof document === 'undefined' || clock - zonesAt < 500 && clock >= zonesAt) return zones; zonesAt = clock; zones = [];
    document.querySelectorAll('#ui .hud > *, #ui .lands-legend, #ui .tabs, #ui .hud .plate').forEach(function (n) { var r = n.getBoundingClientRect(); if (r.width > 8 && r.height > 8 && r.width * r.height < W * H * 0.2 && getComputedStyle(n).visibility !== 'hidden' && !n.classList.contains('notes')) zones.push({ x: r.left, y: r.top, w: r.width, h: r.height }); }); return zones;
  }
  function drawPins() {
    var u = 2, bob, i, p, q, c, w, h, hot, named = [];
    if (!pinPic) { pinGray = G.Px.rows(PIN.map(function (r) { return r.replace(/r/g, '3').replace(/q/g, '4').replace(/s/g, '2'); })).canvas(); pinPic = G.Px.rows(PIN).canvas(); pinTeal = G.Px.rows(PIN.map(function (r) { return r.replace(/r/g, 'F').replace(/q/g, 'D').replace(/s/g, 'H'); })).canvas(); }
    pins = listPins();
    if (curl() > 0.5) pins = gather(pins); else (G.S.passes || []).forEach(drawPass);
    if (curl() <= 0.5) pins.forEach(function (p) { if (p.band && p.band.st !== 'stay') drawMarch(p.band); });
    for (i = pins.length - 1; i >= 0; i--) {
      p = pins[i]; q = toScreen(p.x, p.y); if (p.there) { q.x -= 30; q.y += 5; }                // beside the town, not on top of it
      if (p.push) { q.x += p.push[0]; q.y += p.push[1]; }                    // two who stand across from each other: room for both
      p.sx = q.x; p.sy = q.y; p.seen = q.seen && q.x > -30 && q.y > -30 && q.x < W + 30 && q.y < H + 40;
      if (!p.seen) continue;
      hot = over === i; bob = calm ? 0 : Math.abs(Math.sin(clock / 420 + i)) * (p.small && !p.band ? 1.5 : 3); u = p.band ? 2 : p.small ? 1.5 : hot ? 2.5 : p.quiet ? 1.25 : 2; if (p.quiet || p.ruin || p.push) bob = 0; w = 9 * u; h = 11 * u; c = p.band ? bandPin(p.band) : p.ruin ? pinGray : p.small ? pinTeal : pinPic; if (hot && p.full) p.name = p.full;
      if (p.paint) { p.paint(cx, q, hot, dpr); if ((F.names !== false && (p.tells || eye.s < 1.5) || hot) && q.x > 4 && q.y > 4 && q.x < W - 4 && q.y < H - 4) named.push(p); continue; }
      box(q.x - 4, q.y - 1, 8, 2, 'rgba(12,8,30,0.45)');
      cx.drawImage(c, Math.round((q.x - w / 2) * dpr), Math.round((q.y - h - bob) * dpr), Math.round(w * dpr), Math.round(h * dpr));
      if (p.trip && G._.riderPic && (c = G._.riderPic(p.trip, clock))) { w = c.width * (c.far || 1.5); h = c.height * (c.far || 1.5); cx.drawImage(c, Math.round((q.x - w / 2) * dpr), Math.round((q.y - h - 2) * dpr), Math.round(w * dpr), Math.round(h * dpr)); }       // they ride: js/79-herds-view.js
      if (p.town !== undefined && G._.flagPicOf && (c = G._.flagPicOf(G.town(p.town), -1))) { w = c.width * u; h = c.height * u; cx.drawImage(c, Math.round((q.x + (p.war ? -9 : 4) * u) * dpr), Math.round((q.y - 15.5 * u - bob) * dpr), Math.round(w * dpr), Math.round(h * dpr)); }       // the flag of the town, once it has one
      if (p.band && G._.flagPicOf && (c = G._.flagPicOf(G.town(p.band.home), -1))) { w = c.width * 2; h = c.height * 2; cx.drawImage(c, Math.round((q.x + (p.side > 0 ? 3 : -19)) * dpr), Math.round((q.y - 31 - bob) * dpr), Math.round(w * dpr), Math.round(h * dpr)); }
      if (p.war && !p.push) { c = G.icon('ui_war'); w = p.small ? 22 : 26; cx.drawImage(c, Math.round((q.x + (p.small ? 5 : 7)) * dpr), Math.round((q.y - (p.small ? 32 : 34) - bob) * dpr), Math.round(w * dpr), Math.round(w * dpr)); }       // crossed spears: this is about a war
      if (((F.names !== false && !p.quiet && (!p.small || p.band || eye.s < 1.5)) || hot) && q.x > 4 && q.y > 4 && q.x < W - 4 && q.y < H - 4) named.push(p);
    }
    writeNames(named);
  }
  /* The names of the pins. Two that would lie on each other step apart: below the pin, above it, or a line farther off. Near the edge a name moves in until all of it can be read, and a name is as good to click as its pin. */
  function writeNames(list) {
    var many = pins.length > few, taken = pins.filter(function (p) { return p.seen; }).map(function (p) { return p.quiet ? { x: p.sx - 6, y: p.sy - 14, w: 12, h: 14, p: p } : { x: p.sx - 9, y: p.sy - 22, w: 18, h: 22, p: p }; }), right = Math.min(W, midX * 2); if (many) taken = taken.concat(behind());
    list.sort(function (a, b) { return (pins[over] === b ? 1 : 0) - (pins[over] === a ? 1 : 0) || (a.small ? 1 : 0) - (b.small ? 1 : 0) || (b.v || 0) - (a.v || 0); }).forEach(function (p) {
      var c = plate(p.name, p.small), w = c.width / dpr, h = c.height / dpr, x = p.sx - w / 2, at = [5, -h - 32, h + 8, -h * 2 - 35, h * 2 + 11], i, y; if (p.side) { x = p.side > 0 ? p.sx + 21 : p.sx - w - 21; at = [-27, 5, -h - 32, h + 8]; }          // side: two who stand across from each other have their names on the outside
      if (p.sx < right) x = Math.max(6, Math.min(right - w - 6, x));
      for (i = 0; i < at.length; i++) { y = p.sy + at[i]; if (y > 4 && y + h < H - 4 && !taken.some(function (q) { return q.p !== p && x < q.x + q.w && q.x < x + w && y < q.y + q.h && q.y < y + h; })) break; }
      if (i === at.length) { if (many && pins[over] !== p && !p.band && p.town !== G.focus) return; y = p.sy + 5; }          // no room for it: it is there as soon as somebody points at it
      p.tag = { x: x, y: y, w: w, h: h, p: p }; taken.push(p.tag); cx.drawImage(c, Math.round(x * dpr), Math.round(y * dpr));
    });
  }
  /* The line around the middle of the planet: fine dots that keep their places on the land, and its name once somebody has given it one. The key N hides both. */
  function drawLine() {
    var y = G.EQUATOR, k = curl(), step, i, q, n, best = null, l = G.S.line, c;
    function dot(x, y, i) { box(x - 1.5, y - 0.5, 3, 3, 'rgba(28,19,38,0.62)'); box(x - 1, y - 1, 2, 2, i & 1 ? '#f7b538' : '#fde37a'); }
    if (k > 0.5) { for (i = 0; i < 150; i++) { q = onBall(i / 150 * P.W, y); if (q.z < 0.03) continue; dot(midX + q.x, midY + q.y, i); if (!best || q.x > best.x) best = q; } if (best) { c = plate(l ? G.cap(l.name) : 'The equator', true); cx.drawImage(c, Math.round(Math.min((midX + best.x + 12) * dpr, W * dpr - c.width - 6)), Math.round((midY + best.y) * dpr - c.height / 2)); } return; }
    step = Math.pow(2, Math.round(Math.log(9 * eye.s) / Math.LN2)); q = midY + (y - eye.y) / eye.s; if (q < -20 || q > H + 20) return; n = Math.ceil(W / (step / eye.s)) + 2; c = Math.floor((eye.x - midX * eye.s) / step);
    for (i = 0; i < n; i++) dot(midX + ((c + i) * step - eye.x) / eye.s, q, c + i);
    c = plate(l ? G.cap(l.name) + ', the equator' : 'The equator', true); cx.drawImage(c, Math.round(Math.max(12, midX - W * 0.36) * dpr), Math.round((q + 7) * dpr));
  }
  if (typeof window !== 'undefined') window.addEventListener('keydown', function (e) { if (F.on && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'n' || e.key === 'N') && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '')) F.names = F.names === false; });
  /* How far a day's walk goes, or how long the way around is. */
  function drawScale() {
    var days = 1, w, x, y, c, text;
    if (curl() > 0.5) { c = plate(Math.round(P.W / P.STEP) + ' days on foot, once around', true); cx.drawImage(c, Math.round(midX * dpr - c.width / 2), Math.round(Math.min(H - 34, midY + radius() + 22) * dpr)); return; }
    if (P.STEP / eye.s > 170) days = P.STEP / eye.s > 400 ? 0.1 : 0.2;                                 // somebody walks about ten hours a day
    while (P.STEP * days / eye.s < 45 && days < 400) days *= days === 1 ? 5 : 2;
    w = P.STEP * days / eye.s; text = days === 0.1 ? 'One hour on foot' : days < 1 ? Math.round(days * 10) + ' hours on foot' : days === 1 ? 'One day on foot' : days + ' days on foot'; x = midX - w / 2; y = H - 26;
    if (W < 820) y = H - 84;
    box(x - 2, y - 2, w + 4, 8, '#1c1326'); box(x, y, w, 4, '#fdf8e8'); box(x, y - 4, 2, 12, '#fdf8e8'); box(x + w - 2, y - 4, 2, 12, '#fdf8e8');
    c = plate(text, true); cx.drawImage(c, Math.round(midX * dpr - c.width / 2), Math.round((y - 32) * dpr));
  }

  /* ================================================================ moving about */
  var fly = { on: false, t: 0, ms: 1, x0: 0, y0: 0, s0: 1, x1: 0, y1: 0, s1: 1, then: null }, spin = { x: 0, y: 0 };
  var hand = { down: false, x: 0, y: 0, sx: 0, sy: 0, moved: false, at: 0 }, over = -1, old = null, wheelSum = 0, wheelAt = 0;
  function aim(x, y, s, ms, then) {
    fly.on = true; fly.t = 0; fly.ms = calm ? 1 : ms; fly.x0 = P.wrap(eye.x); fly.y0 = eye.y; fly.s0 = eye.s; fly.x1 = fly.x0 + P.dx(fly.x0, x); fly.y1 = y; fly.s1 = s; fly.then = then || null; spin.x = spin.y = 0;
  }
  function move(dt) {
    var k, m, f;
    if (fly.on) {
      fly.t += dt; k = Math.min(1, fly.t / fly.ms); k = k * k * (3 - 2 * k); eye.s = fly.s0 * Math.pow(fly.s1 / fly.s0, k);
      m = Math.abs(fly.s1 / fly.s0 - 1) < 0.02 ? k : (fly.s0 - eye.s) / (fly.s0 - fly.s1);           // so that the place under the pointer stays there
      eye.x = P.wrap(fly.x0 + (fly.x1 - fly.x0) * m); eye.y = fly.y0 + (fly.y1 - fly.y0) * m;
      if (fly.t >= fly.ms) { fly.on = false; f = fly.then; fly.then = null; if (f) f(); }
    } else if (!hand.down && (Math.abs(spin.x) > 0.002 || Math.abs(spin.y) > 0.002)) {
      eye.x = P.wrap(eye.x - spin.x * dt * eye.s); eye.y = hold(eye.y - spin.y * dt * eye.s); k = Math.exp(-dt / (curl() > 0.5 ? 700 : 220)); spin.x *= k; spin.y *= k;
    }
  }
  function hold(y) { var e = curl() > 0.5 ? P.H * 0.06 : 40; return G.clamp(y, P.TOP + e, P.TOP + P.H - e); }
  function turnBy(dx, dy) { eye.x = P.wrap(eye.x - dx * eye.s / (curl() > 0.5 ? Math.max(0.35, Math.cos(P.lat(eye.y))) : 1)); eye.y = hold(eye.y - dy * eye.s); }
  function restAt() { var l = stops(), i, b = 0; for (i = 1; i < l.length; i++) if (Math.abs(Math.log(l[i] / (fly.on ? fly.s1 : eye.s))) < Math.abs(Math.log(l[b] / (fly.on ? fly.s1 : eye.s)))) b = i; return b; }
  /* What place lies under a point of the screen? null beside the planet. */
  function placeAt(px, py) {
    var r, x, y, z, a, d;
    if (curl() <= 0.5) return { x: P.wrap(eye.x + (px - midX) * eye.s), y: eye.y + (py - midY) * eye.s };
    r = radius(); x = (px - midX) / r; y = (midY - py) / r; d = x * x + y * y; if (d >= 0.98) return null;
    z = Math.sqrt(1 - d); a = P.lat(eye.y);
    return P.at(P.lon(eye.x) + Math.atan2(x, z * Math.cos(a) - y * Math.sin(a)), Math.asin(y * Math.cos(a) + z * Math.sin(a)));
  }

  /* ---- what js/70-view.js calls; all places on the screen in CSS pixels ---- */
  F.open = function (x, y, picture) {                                         // from close up out to the map
    F.on = true; eye.x = P.wrap(x); eye.y = y; eye.s = CLOSE; hand.down = false; over = -1; refresh();
    old = picture ? { cv: picture, t: 0, s: CLOSE } : null;
    aim(x, hold(y), FLAT[0], 380);
    G.emit('far', true);
  };
  /* It waits up there a moment, if it has to, until the ground below is painted: rather the old picture a little longer than an unfinished one. */
  var waiting = null;
  function close(then) {
    waiting = null; if (G.view.soon && !G.view.soon(eye.x, eye.y, performance.now() + 6)) { waiting = { then: then, x: eye.x, y: eye.y, ms: 0 }; return; }
    down(then);
  }
  F.landing = function () { return !!waiting || (fly.on && !!fly.then); };             // on the way down, or about to be: js/70-view.js uses the time
  function wait(dt) {
    if (fly.on || hand.down || eye.x !== waiting.x || eye.y !== waiting.y) { waiting = null; if (!fly.on && eye.s <= CLOSE * 1.01) down(); return; }
    waiting.ms += dt; if (waiting.ms > 900 || G.view.soon(eye.x, eye.y, performance.now() + 8)) down(waiting.then);
  }
  function down(then) { waiting = null; F.on = false; old = null; G.emit('far', false); G.view.arrive(eye.x, eye.y, then); }
  /* Comes down at a place; o.home: all the way to the usual size. */
  F.land = function (x, y, o) { aim(x, y, CLOSE, G.clamp(500 + 260 * Math.log(eye.s / CLOSE), 500, 2600), function () { close(o); }); };
  /* Up from here, across the planet, and down again at another place. */
  F.land2 = function (x, y) {
    var d = P.dist(eye.x, eye.y, x, y), s = G.clamp(d / Math.max(300, W * 0.7), 0.25, 3.6);
    aim(eye.x + P.dx(eye.x, x) * 0.5, hold(eye.y + (y - eye.y) * 0.5), s, G.clamp(500 + d * 0.25, 700, 1500), function () { F.land(x, y, { home: true }); });
  };
  F.show = function (x, y) { aim(x, hold(y), Math.min(eye.s, 1), 900); };
  F.zoomBy = function (steps, px, py) {
    var l = stops(), i = restAt() + (steps < 0 ? 1 : -1) * Math.abs(steps), s, p, k;
    if (px === undefined) { px = midX; py = midY; }
    if (i >= l.length) i = l.length - 1;
    p = placeAt(px, py) || { x: eye.x, y: eye.y };
    if (i < 0) { k = CLOSE; aim(P.wrap(p.x - (px - midX) * k), p.y - (py - midY) * k, k, 420, function () { close(); }); return; }
    s = l[i];
    if (s > 4.4 || eye.s > 4.4) { if (steps > 0) aim(p.x, hold(p.y), s, 700); else aim(eye.x, G.clamp(eye.y, P.TOP + P.H * 0.2, P.TOP + P.H * 0.8), s, 800); }
    else aim(P.wrap(p.x - (px - midX) * s), hold(p.y - (py - midY) * s), s, 260);
  };
  F.pan = function (dx, dy) { fly.on = false; turnBy(-dx, -dy); };
  F.down = function (x, y) { hand.down = true; hand.moved = false; hand.x = hand.sx = x; hand.y = hand.sy = y; hand.at = performance.now(); if (!fly.then) fly.on = false; spin.x = spin.y = 0; };
  F.drag = function (x, y) {
    var now = performance.now(), dt;
    if (!hand.down) { over = hit(x, y); return over >= 0 ? 'pointer' : 'grab'; }
    if (!hand.moved && Math.abs(x - hand.sx) + Math.abs(y - hand.sy) < 6) return 'grab';
    hand.moved = true; dt = Math.max(1, now - hand.at); hand.at = now; turnBy(x - hand.x, y - hand.y);
    spin.x += ((x - hand.x) / dt - spin.x) * 0.4; spin.y += ((y - hand.y) / dt - spin.y) * 0.4; hand.x = x; hand.y = y;
    return 'grabbing';
  };
  F.up = function (x, y) {
    if (!hand.down) return;
    hand.down = false; if (performance.now() - hand.at > 60) spin.x = spin.y = 0;
    if (hand.moved) return;
    var i = hit(x, y); spin.x = spin.y = 0;
    if (i >= 0) { if (pins[i].go) pins[i].go(); else if (pins[i].ruin && G.ui && G.ui.ruin) G.ui.ruin(pins[i].ruin); else if (pins[i].trip && G.view.follow) G.view.follow(pins[i].trip); else F.land(pins[i].x, pins[i].y, { home: true, town: pins[i].town }); return; }
    if (arguments[2] || (F.pick && F.pick(x, y))) return;                    // two fingers have come down, or somebody has clicked on a land
    if (placeAt(x, y)) F.zoomBy(1, x, y);
  };
  F.wheel = function (d, x, y, at) {
    if (d * wheelSum < 0 || at - wheelAt > 400) wheelSum = 0;
    wheelSum += d; if (Math.abs(wheelSum) < 50 || at - wheelAt < 150) return;
    F.zoomBy(wheelSum < 0 ? 1 : -1, x, y); wheelSum = 0; wheelAt = at;
  };
  F.pinch = function (from, to) { if (Math.abs(Math.log(to / from)) > 0.42) { F.zoomBy(to > from ? 1 : -1, midX, midY); return true; } return false; };
  function hit(x, y) { for (var i = 0; i < pins.length; i++) if (pins[i].seen && Math.abs(x - pins[i].sx) < 15 && y > pins[i].sy - 28 && y < pins[i].sy + 30) return i; for (i = 0; i < pins.length; i++) { var t = pins[i].tag; if (t && x > t.x && x < t.x + t.w && y > t.y && y < t.y + t.h) return i; } return -1; }
  function refresh() { pieces.forEach(function (p, key) { if (p.r <= 2 && P.dx(-200, P.wrap(p.x)) < 500 && P.dx(-200, P.wrap(p.x)) > -N * p.r && p.y < 300 && p.y > -300 - N * p.r) pieces.delete(key); }); }
  G.on('trod', function (e) {                                                // somebody has seen something new: the map there is drawn again
    var a = e.name.split(','), x = a[0] * P.CW, y = a[1] * P.CH;
    pieces.forEach(function (p) { var size = N * p.r, dx = P.dx(P.wrap(p.x), x); if (dx > -P.CW && dx < size && y > p.y - P.CH && y < p.y + size) p.news = true; });
    freshen(x, y);
  });
  /* The color number of a dot says what is there and, plus 117, that nobody has been there. So the land itself never has to be worked out again. */
  function reknow(p) {
    var i, j, o = 0, step = p.fine === 2 ? 1 : 4, a, b, q; p.news = false; if (!p.fine) return;
    for (j = 0; j < N; j += step) for (i = 0; i < N; i += step) { q = known(p.x + (i + 0.5 * step) * p.r, p.y + (j + 0.5 * step) * p.r, p.r) ? 0 : 117; for (b = 0; b < step; b++) for (a = 0; a < step; a++) { o = (j + b) * N + i + a; p.ink[o] = p.ink[o] % 117 + q; } }
    p.painted = false;
  }
  function freshen(x, y) {                                                    // the same in the picture of the whole planet, around the land with this corner
    var i0 = Math.floor((x - 14) / TEX), i1 = Math.ceil((x + P.CW + 14) / TEX), j0 = Math.max(0, Math.floor((y - P.TOP - 14) / TEX)), j1 = Math.min(TH - 1, Math.ceil((y - P.TOP + P.CH + 14) / TEX)), i, j, o;
    if (skinFor !== G.S) return;
    for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { o = j * TW + mod(i, TW); skin[o] = skin[o] % 117 + (P.beenNear((mod(i, TW) + 0.5) * TEX, P.TOP + (j + 0.5) * TEX, TEX) ? 0 : 117); }
    dirty = true;
  }
  G.on('loaded', function () { skinFor = null; });

  /* One frame of the far view. */
  /* What cannot be drawn is missing, and everything else is there: js/05-faults.js */
  function layer(f, a) { try { f(a); } catch (e) { G.fault(e, 'the map'); cx.restore(); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; } }
  F.frame = function (ctx, w, h, ratio, dt, now, margin, season, still) {
    var k;
    cx = ctx; W = w / ratio; H = h / ratio; dpr = ratio; calm = still; clock += G.game && G.game.speed ? dt : dt * 0.3;
    midX = W / 2 + (margin.left - margin.right) / 2; midY = H / 2 + (margin.top - margin.bottom) / 2;
    mixPaints(G.yearQuarter ? G.yearQuarter() : season); turnSun(dt); move(dt); if (waiting) wait(dt); if (!F.on) return false;              // the season of the calendar, wherever the town in view may lie
    k = curl(); cx.imageSmoothingEnabled = false;
    layer(weave, k > 0 ? 7 : 1.5);
    if (k > 0) { layer(drawSpace); if (G.sky && G.sky.space) layer(function () { G.sky.space(cx, dpr, midX, midY, radius(), sunAt().lon - P.lon(eye.x)); }); layer(drawSun); layer(drawMoon, false); layer(drawOrbit, false); layer(drawBall, 1); if (G.sky && G.sky.shadow) layer(function () { G.sky.shadow(cx, dpr, midX, midY, radius(), toScreen); }); layer(drawOrbit, true); layer(drawMoon, true); }          // a comet and an eclipse can be seen from here, too: js/73-sky-view.js
    if (k < 1) { layer(drawMap, 1 - k); if (k === 0) layer(drawLife); if (k < 0.5) layer(drawClouds, 1 - k * 2); }
    if (F.woe) layer(function () { F.woe(cx, { toScreen: toScreen, box: box, curl: k, dpr: dpr, W: W, H: H, clock: clock, eye: eye, sun: sunAt(), calm: calm }); });          // mountains that smoke: js/74-disaster-view.js
    if (old) {                                                               // the last sight of life close up fades into the map
      old.t += dt; if (old.t > 320) old = null;
      else { var z = old.s / eye.s, a = 1 - old.t / 320; cx.globalAlpha = a; cx.drawImage(old.cv, Math.round(midX * dpr * (1 - z)), Math.round(midY * dpr * (1 - z)), Math.round(w * z), Math.round(h * z)); cx.globalAlpha = 1; }
    }
    if (G.EQUATOR !== undefined && F.names !== false) layer(drawLine);
    layer(drawPins); layer(drawScale);
    return true;
  };
  F.idle = function (ms) { mixPaints(G.yearQuarter ? G.yearQuarter() : G.date().season); weave(ms); };         // js/70-view.js lends its spare moments, so the planet is ready in time
  F.eye = eye; F.placeAt = placeAt; F.pinAt = hit; F.aim = aim; F.pieces = pieces;          // for whoever paints on it: js/77-lands-view.js
})();
