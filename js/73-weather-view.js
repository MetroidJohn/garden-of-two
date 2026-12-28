/* Garden of Two — what the weather looks like: rain that slants with the wind, splashes on the ground, makes rings on the water and leaves puddles that shine afterwards, lightning that throws
   shadows, fog that drifts by in banks, heat that makes the air tremble, wind one can see, with leaves and dust in it, snow in three depths, hail, a rainbow, and the slanted light of early
   and late hours. js/21-climate.js says what the sky is doing; js/70-view.js draws everything else and lends its brushes (G.view.kit, G.view.kit.sheet()).

   Wherever something is blown, it is blown to the right: smoke, flags, leaves, rain and snow. Nothing is remembered from frame to frame but how strong each kind of weather is right now, so that
   one passes softly into the other. All of it is a few hundred small blocks and a handful of prepared pictures. */
(function () {
  'use strict';
  var V = G.view, K = V.kit, T = 16, TAU = Math.PI * 2, hash = G.hash, R = new Float32Array(1024);
  var air = { rain: 0, storm: 0, fog: 0, heat: 0, wind: 0, blizzard: 0, snow: 0, big: 0, dry: 0, hail: 0, pools: -1, bow: 0, flash: 0, bolt: null, next: 0, count: 0, jungle: 0, kind: 'clear', at: 0, look: null };
  (function () { var r = G.seeded(177); for (var i = 0; i < R.length; i++) R[i] = r(); })();
  function mod(a, n) { return ((a % n) + n) % n; }
  function paper(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rgba(c, a) { c = G.rgb(c); return ((a === undefined ? 255 : a) << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }

  /* Once a frame, before anything is drawn. x, y: the place on the planet in the middle of the view. */
  function read(x, y, dt) {
    var k = G.lookSky ? G.lookSky(x, y) : G.S.sky.kind, s = Math.min(1, dt / 1100), slow = Math.min(1, dt / 2600), l, t, was = air.rain, life = K.clock.life, step = dt * K.clock.pace;
    if (!air.look || K.clock.now - air.at > 900) { air.look = G.lookAir ? G.lookAir(x, y) : null; air.at = K.clock.now; if (G.sound && G.sound.air) G.sound.air(air.rain * (1 + air.storm) / 2, air.wind); }
    l = air.look; air.kind = k;
    function to(what, v, q) { air[what] += (v - air[what]) * (q || s); if (Math.abs(v - air[what]) < 0.004) air[what] = v; }
    to('storm', k === 'storm' ? 1 : 0); to('rain', k === 'rain' || k === 'storm' ? 1 : 0); to('fog', k === 'fog' ? 1 : 0, slow); to('heat', k === 'heat' ? 1 : 0, slow); to('blizzard', k === 'blizzard' ? 1 : 0); to('snow', k === 'snow' ? 1 : 0); to('wind', k === 'wind' ? 1 : k === 'storm' ? 0.7 : k === 'blizzard' ? 1 : 0);
    to('big', l && l.wet ? 1 : 0); to('dry', l && l.dry ? 1 : 0, slow); to('jungle', l && l.zone === 'equator' ? 1 : 0);
    /* one storm in three brings hail, and only for a while */
    t = G.hereTown && G.hereTown(); to('hail', k === 'storm' && t && t.sky && hash(Math.floor((t.sky.until || 0) / 7), 5, 91) < 0.36 && Math.sin(life / 6000) > -0.3 ? 1 : 0);
    /* puddles fill in some seconds and take their time to dry */
    if (air.pools < 0) air.pools = air.rain > 0.5 || (l && l.damp > 72) ? 1 : 0; air.pools = G.clamp(air.pools + (k === 'rain' || k === 'storm' ? step / 11000 : -step / (k === 'heat' ? 24000 : 80000)), l && l.damp > 66 && k !== 'heat' ? 0.3 : 0, 1);
    /* when the rain is over and the sun stands low enough, there is a rainbow for a while */
    if (was > 0.5 && air.rain <= 0.5 && /^(clear|cloud|wind|heat)$/.test(k) && K.sky.dark < 0.1 && (K.sky.t < 140 || K.sky.t > 205) && hash(Math.floor(G.S.tick / 60), 3, 17) < 0.7) air.bowTill = life + 60000;
    to('bow', air.bowTill > life && air.bowTill - life < 60000 && air.rain < 0.5 && K.sky.dark < 0.12 ? 1 : 0, Math.min(1, dt / 5200)); return k;
  }
  G.on('loaded', function () { air.pools = -1; air.bowTill = 0; });
  V.air = { state: air, read: read, ahead: function (end) { return !!makeBanks(end); } };

  /* ================================================================ things that fall and fly
     A sheet as large as the window that repeats and moves with the land. fall() puts the places of n of them into X and Y, in device pixels. */
  var P = null, size = 1, most = 900, X = new Int32Array(most), Y = new Int32Array(most);                                                      // P: the paper of this frame: {cx, W, H, Z, left, top}
  function fall(n, vx, vy, sway, seed) {
    var pw = P.W + 60 * P.Z, ph = P.H + 60 * P.Z, i, a, b, life = K.clock.life, s = life / 1000 * P.Z; if (n > most) n = most;
    for (i = 0; i < n; i++) {
      a = R[(i * 7 + seed) & 1023]; b = R[(i * 13 + seed * 5 + 311) & 1023];
      X[i] = Math.round(mod((a * 7.3 + b) * pw + vx * s * (0.86 + b * 0.28) - P.left + (sway ? Math.sin(life / 640 + a * 40) * sway * P.Z : 0), pw)) - 30 * P.Z; Y[i] = Math.round(mod((b * 5.1 + i * 0.618) * ph + vy * s * (0.86 + b * 0.28) - P.top, ph)) - 30 * P.Z;
    }
    return n;
  }
  /* Rain: every drop is a slanted stroke of `parts` pieces, each `lean` pixels high and one farther to the right than the one above it. Its lower end is the lighter one. */
  function strokes(n, lean, parts, vy, seed, tail, head, a) {
    var c = P.cx, i, k, h = lean * size, mid = Math.ceil(parts / 2); n = fall(n, vy / lean, vy, 0, seed); c.globalAlpha = a; c.fillStyle = tail;
    for (k = 0; k < mid; k++) for (i = 0; i < n; i++) c.fillRect(X[i] + k * size, Y[i] + k * h, size, h); if (mid === parts) return; c.fillStyle = head;
    for (; k < parts; k++) for (i = 0; i < n; i++) c.fillRect(X[i] + k * size, Y[i] + k * h, size, h);
  }
  /* What lies under this place of the picture? 0 nothing special, 1 water, 2 a puddle. */
  function under(x, y) {
    var M = K.map(), wx = (x + P.left) / P.Z, wy = (y + P.top) / P.Z, i = Math.floor(wx / T), j = Math.floor(wy / T), k, q; if (!M || i < 0 || j < 0 || i >= M.w || j >= M.h) return 0; k = M.t[j * M.w + i]; if (k === 5 || k === 6) return 1;
    q = air.pools > 0.3 && puddle(M, i, j); return q && Math.abs(wx - q[0]) < q[2] * 0.4 && Math.abs(wy - q[1]) < q[3] * 0.32 ? 2 : 0;
  }
  /* Where drops come down: a little crown on the ground, a ring that grows on the water. */
  function splashes(n, ms) {
    var i, q, k, x, y, img, pics = K.pics(), pw = P.W + 20 * P.Z, ph = P.H + 20 * P.Z;
    for (i = 0; i < n; i++) {
      q = K.clock.life / ms + R[i & 1023]; k = Math.floor(q); x = Math.round(mod(hash(k, i, 61) * pw - P.left, pw)) - 10 * P.Z; y = Math.round(mod(hash(k, i, 62) * ph - P.top, ph)) - 10 * P.Z;
      img = (under(x, y) ? pics.ring : pics.crown)[Math.floor((q - k) * 4)]; P.cx.drawImage(img, x - (img.width >> 1) * size, y - (img.height >> 1) * size, img.width * size, img.height * size);
    }
  }
  /* Drops that gather along the eaves and let go. */
  function drips(k) {
    var c = P.cx, see = K.see, i, j, e, q, no, f, x, y, n = air.rain > 0.4 ? 4 : 2; c.fillStyle = G.PAL.O; c.globalAlpha = 0.85 * k;
    for (i = 0; i < K.works.length; i++) {
      e = K.works[i]; if (e.flat || e.hid || e.pw < 26 || e.x > see.x1 || e.x + e.w < see.x0 || e.y > see.y1 || e.base < see.y0) continue;
      for (j = 0; j < n; j++) { q = K.clock.life / (1100 + j * 170) + hash(e.id, j, 4) * 9; no = Math.floor(q); f = q - no; if (f < 0.35) continue; f = (f - 0.35) / 0.65; x = e.px + 4 + Math.round(hash(no, j, e.id) * (e.pw - 8)); y = e.py + e.ph * 0.52; K.dot(x, Math.round(y + (e.base - y) * f * f), 1, 2); }
    }
    c.globalAlpha = 1;
  }

  /* ================================================================ puddles
     Every few squares of trodden earth and here and there on the grass water stays. Where, is up to the same dice every time; how large, to how long it has been raining. */
  var LIKES = { 0: 0.026, 1: 0.026, 2: 0.018, 3: 0.01, 9: 0.026, 11: 0.024, 12: 0.045 }, seat = [0, 0, 0, 0, 0], pools = {}, plots = { of: null, at: -9999, on: null };
  function built(M, o) {                                                       // where a house, a field or a bridge is: looked up every two seconds
    var p = plots, now = K.clock.now, i, b, x, y; if (p.of !== M || now - p.at > 2000 || now < p.at) { if (p.of !== M) p.on = new Uint8Array(M.w * M.h); p.of = M; p.at = now; p.on.fill(0); for (i = 0; i < K.works.length; i++) { b = K.works[i].o; for (y = Math.max(0, b.y); y < b.y + b.h && y < M.h; y++) for (x = Math.max(0, b.x); x < b.x + b.w && x < M.w; x++) p.on[y * M.w + x] = 1; } } return p.on[o];
  }
  function puddle(M, i, j) {
    var o = j * M.w + i, k = LIKES[M.t[o]], w = M.wear[o], h; if (!k || hash(i, j, 71) > (w === 254 || w === 255 ? 0.02 : w >= 90 ? 0.11 : k) || built(M, o)) return null; h = hash(i, j, 72);
    seat[4] = Math.floor(h * 6); seat[2] = [22, 17, 27, 13, 20, 24][seat[4]] * (0.4 + 0.6 * air.pools); seat[3] = seat[2] * 0.42; seat[0] = i * T + 8 + Math.round((hash(i, j, 73) - 0.5) * 8); seat[1] = j * T + 9 + Math.round((hash(i, j, 74) - 0.5) * 6); return seat;
  }
  /* v: which of six shapes, step: 1 to 4, how full, blue: the sky it mirrors has cleared up. */
  function poolPic(v, step, blue) {
    var key = v * 10 + step + (blue ? 100 : 0), c = pools[key], w, h, x, y, g, im, d, m, ink, k; if (c) return c; w = [22, 17, 27, 13, 20, 24][v] + 4; h = Math.round(w * 0.42) + 3; k = 0.4 + 0.15 * step;
    m = new G.Px(w, h).oval(w * 0.5, h * 0.52, (w / 2 - 2) * k, (h / 2 - 1.6) * k, 'a').oval(w * (0.36 + 0.05 * (v % 3)), h * 0.42, w * 0.27 * k, h * 0.3 * k, 'a').oval(w * (0.7 - 0.04 * (v % 2)), h * 0.62, w * 0.24 * k, h * 0.27 * k, 'a');
    c = pools[key] = paper(w, h); g = c.getContext('2d'); im = g.createImageData(w, h); d = new Uint32Array(im.data.buffer); ink = blue ? [rgba('m', 235), rgba('n', 235), rgba('o', 245), rgba('w')] : [rgba('4', 225), rgba('3', 225), rgba('2', 235), rgba('1')];
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (m.get(x, y) === '.') { if (m.get(x, y + 1) !== '.' && y < h - 1) d[y * w + x] = 0x5c48181c; else if (m.get(x, y - 1) !== '.' && y) d[y * w + x] = blue ? 0x50d8f0ff : 0x40d8e0e8; continue; }          // the bank: in the shade above, a thread of light below
      d[y * w + x] = m.get(x, y - 1) === '.' ? ink[0] : m.get(x, y + 1) === '.' || m.get(x + 1, y) === '.' ? ink[2] : ink[1];
    }
    for (x = Math.round(w * 0.3); x < w * 0.52; x++) if (m.get(x, Math.round(h * 0.4)) !== '.') d[Math.round(h * 0.4) * w + x] = ink[2]; for (x = Math.round(w * 0.34); x < w * 0.42; x++) if (step > 2) d[Math.round(h * 0.4) * w + x] = ink[3];
    g.putImageData(im, 0, 0); return c;
  }
  function puddles() {
    var M = K.map(), see = K.see, x0 = Math.max(0, Math.floor(see.x0 / T) - 1), y0 = Math.max(0, Math.floor(see.y0 / T)), x1 = Math.min(M.w, Math.ceil(see.x1 / T) + 1), y1 = Math.min(M.h, Math.ceil(see.y1 / T) + 1), x, y, q, img, blue = K.sky.gray < 0.5, step = Math.min(4, 1 + Math.floor(air.pools * 4)), star = K.pics().glint, f, t = K.clock.life / 1000;
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
      q = puddle(M, x, y); if (!q) continue; img = poolPic(q[4], step, blue); K.put(img, Math.round(q[0] - img.width / 2), Math.round(q[1] - img.height / 2));
      f = mod(t / 3.4 + hash(x, y, 75), 1) * 9; if (blue && f < 5 && K.sky.dark < 0.5 && !K.calm()) { img = star[Math.floor(f)]; K.put(img, Math.round(q[0] + (hash(x, y, 76) - 0.5) * q[2] * 0.5) - (img.width >> 1), Math.round(q[1]) - (img.height >> 1)); }          // they shine
    }
  }
  /* On the ground, under everything that stands: js/74-disaster-view.js asks for it. */
  V.air.ground = function () { if (!K.map()) return; if (air.pools > 0.04 && K.season() !== 3) puddles(); if ((air.now || 0) > 0.2 && air.bolt && !K.calm()) shadows(); };

  /* ================================================================ wind
     Drawn the way old picture books do it: a thin line runs along and curls up at its end. Leaves, blossoms and dust go with it. */
  function gusts(k, n) {
    var c = P.cx, i, j, q, no, f, x0, y0, u, a, x, y, r, pw = P.W + 160 * P.Z, ph = P.H + 20 * P.Z; c.fillStyle = G.PAL.w;
    for (i = 0; i < n; i++) {
      q = K.clock.life / 1900 + R[i + 600] * 9 + i / n; no = Math.floor(q); f = (q - no) * 1.7; x0 = Math.round(mod(hash(no, i, 81) * pw + (q - no) * 60 * P.Z - P.left, pw) - 140 * P.Z); y0 = Math.round(mod(hash(no, i, 82) * ph - P.top, ph) - 10 * P.Z); r = 6 + Math.floor(hash(no, i, 83) * 4);
      for (j = 0; j < 74; j++) {
        u = j / 74; if (u > f || u < f - 0.7) continue; if (u < 0.6) { x = u / 0.6 * 110; y = 3.6 * Math.sin(u * 7 + i); } else { a = (u - 0.6) / 0.4 * 5.4; x = 110 + Math.sin(a) * r * (1 - a * 0.1); y = 3.6 * Math.sin(4.2 + i) - r + Math.cos(a) * r * (1 - a * 0.1); }
        a = Math.min(f - u, u - f + 0.7, u + 0.1); c.globalAlpha = k * (a < 0.09 ? 0.3 : a < 0.2 ? 0.55 : 0.8); c.fillRect(x0 + Math.round(x) * size, y0 + Math.round(y) * size, (u < 0.6 ? 3 : 1) * size, size);          // thin at both ends
      }
    }
    c.globalAlpha = 1;
  }
  /* Leaves and the like: lists of pictures that turn over and over. */
  function fly(l, n, vx, vy, sway, seed, quick) {
    var i, q, img, t = K.clock.life; n = fall(n, vx, vy, sway, seed); for (i = 0; i < n; i++) { q = l[i % l.length]; img = q[Math.floor(t / (q.turn / quick) + R[i & 1023] * 9) % q.length]; P.cx.drawImage(img, X[i], Y[i], img.width * size, img.height * size); }
  }
  function dust(k, n) { var i, img, by = K.pics().dust.by; n = fall(n, 190, 5, 3, 700); P.cx.globalAlpha = 0.55 * k; for (i = 0; i < n; i++) { img = by[2 + (Math.floor(K.clock.life / 160 + R[i] * 9) + i) % 4]; P.cx.drawImage(img, X[i], Y[i], img.width * size, img.height * size); } P.cx.globalAlpha = 1; }

  /* ================================================================ snow: fine and far, thick and near, and a few large flakes right before one's eyes. A blue shadow lets them be seen on white ground, too */
  function flakes(k, vx, vy) {
    var c = P.cx, i, n, s = size, x, y; n = fall(Math.round(300 * k), vx * 0.6, vy * 0.62, 3, 11); c.fillStyle = G.PAL.O; for (i = 0; i < n; i++) c.fillRect(X[i], Y[i], s, s);
    n = fall(Math.round(210 * k), vx, vy, 5, 230); c.fillStyle = G.PAL.o; for (i = 0; i < n; i++) c.fillRect(X[i] + s, Y[i] + s, s, s); c.fillStyle = G.PAL.w; for (i = 0; i < n; i++) { c.fillRect(X[i], Y[i], s * 2, s); c.fillRect(X[i], Y[i] + s, s, s); }
    n = fall(Math.round(64 * k), vx * 1.5, vy * 1.5, 8, 460); for (i = 0; i < n; i++) { x = X[i]; y = Y[i]; c.fillStyle = G.PAL.o; c.fillRect(x + s, y + s * 2, s * 2, s); c.fillRect(x + s * 2, y + s, s, s); c.fillStyle = G.PAL.w; c.fillRect(x, y + s, s * 3, s); c.fillRect(x + s, y, s, s * 3); }
  }
  /* Hail comes straight down, hops once and lies there for a moment. */
  function hail(k, n) {
    var c = P.cx, i, q, no, f, x, y, s = size, pw = P.W + 20 * P.Z, ph = P.H + 20 * P.Z, up;
    for (i = 0; i < n; i++) {
      q = K.clock.life / 760 + R[i + 128]; no = Math.floor(q); f = q - no; x = mod(hash(no, i, 91) * pw - P.left, pw) - 10 * P.Z; y = mod(hash(no, i, 92) * ph - P.top, ph) - 10 * P.Z; if (f < 0.4) { up = (0.4 - f) / 0.4 * 130; x -= up * 0.16 * P.Z; } else { up = f < 0.62 ? 30 * (f - 0.4) * (0.62 - f) / 0.0121 * 0.3 : 0; x += (Math.min(f, 0.62) - 0.4) * 30 * (hash(no, i, 93) - 0.5) * P.Z; }
      x = Math.round(x); y = Math.round(y - up * P.Z); if (f < 0.4) { c.fillStyle = G.PAL.O; c.globalAlpha = 0.4 * k; c.fillRect(x - s, y - s * 5, s, s * 4); } c.globalAlpha = k; c.fillStyle = G.PAL['3']; c.fillRect(x, y + s, s * 2, s); c.fillStyle = G.PAL.w; c.fillRect(x, y, s * 2, s); c.fillRect(x, y + s, s, s);
    }
    c.globalAlpha = 1;
  }

  /* ================================================================ fog
     Two layers of banks, each a sheet that repeats: heaps of flat, round lobes the way one draws them by hand, in three steps from its thin hem to its thick middle. */
  var banks = null, half = null, BW = 384, BH = 216;
  function makeBanks(end) {                                                  // row by row until the time is up; js/70-view.js has it done in a spare moment, before the first fog
    if (banks) return banks; if (!half) half = { done: [], y: 0 };
    while (half.done.length < 2) {
      var n = half.done.length, i, j, x, y, u, v, q, d, ink = [0x62f4ece2, 0x96faf2ea, 0xb8fffaf4], r;
      if (!half.y) { half.c = paper(BW, BH); half.g = half.c.getContext('2d'); half.im = half.g.createImageData(BW, BH); half.d = new Uint32Array(half.im.data.buffer); half.l = []; r = G.seeded(501 + n * 7); for (i = 0; i < 5; i++) { x = r() * BW; y = (i + 0.2 + r() * 0.5) * BH / 5; u = 60 + r() * 90; for (j = 0; j < 9; j++) half.l.push([x + (j / 8 - 0.5) * u * 1.5 + (r() - 0.5) * 12, y + (r() - 0.5) * 9, (15 + r() * 17) * (1 - 0.6 * Math.abs(j / 8 - 0.5)) * 1.45, 0]); half.l.push([x + (r() - 0.5) * 70, y + 12 + r() * 8, 55 + r() * 45, 1]); } }
      for (; half.y < BH; half.y++) {
        if (end && performance.now() > end) return null;
        for (y = half.y, x = 0; x < BW; x++) { d = 9; for (i = 0; i < half.l.length; i++) { q = half.l[i]; v = Math.abs(y - q[1]); if (v > BH / 2) v = BH - v; v *= q[3] ? 9 : 2.1; if (v > q[2] * 1.3) continue; u = Math.abs(x - q[0]); if (u > BW / 2) u = Math.abs(BW - u); v = Math.sqrt(u * u + v * v) / q[2]; if (v < d) d = v; } half.d[y * BW + x] = d < 0.72 ? ink[2] : d < 1 ? ink[1] : d < 1.22 ? ink[0] : 0; }
      }
      half.g.putImageData(half.im, 0, 0); half.done.push(half.c); half.y = 0;
    }
    banks = half.done; half = null; return banks;
  }
  function drawFog(k, speed, thick) {
    var n, b, w, h, x, y, x0, y0, life = K.clock.life / 1000; if (!banks) banks = makeBanks();
    for (n = 0; n < 2; n++) {
      b = banks[n]; w = Math.round(BW * P.Z); h = Math.round(BH * P.Z); x0 = mod(Math.round(-P.left + life * P.Z * (n ? 11 : 5) * speed), w) - w; y0 = mod(Math.round(-P.top + Math.sin(life / 7 + n) * 3 * P.Z), h) - h; P.cx.globalAlpha = Math.min(1, k * (n ? 0.66 : 0.8) * thick);
      for (y = y0; y < P.H; y += h) for (x = x0; x < P.W; x += w) P.cx.drawImage(b, x, y, w, h);
    }
    P.cx.globalAlpha = 1;
  }

  /* ================================================================ heat
     The air over warm ground does not hold still: thin strips of the picture are laid back a hair to the side of where they were, and light rises in wavy threads. */
  var still = null;                                                            // one copy of the picture for all the strips: laying a canvas on itself costs a whole copy every time
  function shimmer(k) {
    var c = P.cx, i, j, x, y, h = Math.max(2, size * 2), t = K.clock.life / 170, n = Math.min(26, Math.round(P.H / (h * 9))), d, src;
    if (!still || still.width !== P.W || still.height !== P.H) still = paper(P.W, P.H); src = still; still.getContext('2d', { alpha: false }).drawImage(c.canvas, 0, 0);
    for (i = 0; i < n; i++) { y = Math.round(mod(R[i] * P.H - K.clock.life / 1000 * P.Z * (5 + R[i + 40] * 6) - P.top, P.H + h * 4)) - h * 2; d = Math.round(Math.sin(t + i * 1.7) * 1.2) * size; if (d && y >= 0 && y + h < P.H) c.drawImage(src, 0, y, P.W, h, d, y, P.W, h); }
    c.fillStyle = G.PAL.X; c.globalAlpha = 0.24 * k;
    for (i = 0; i < 26; i++) { y = mod(R[i + 90] * P.H - K.clock.life / 1000 * P.Z * (7 + R[i + 60] * 7) - P.top, P.H); x = mod(R[i + 200] * P.W - P.left, P.W); n = 7 + i % 4 * 3; for (j = 0; j < n; j++) c.fillRect(Math.round(x + Math.sin(t / 3 + j * 0.62 + i) * 1.6 * (1 - j / n * 0.4)) + 0 * size, Math.round(y / size) * size - j * size, size, size); }
    c.globalAlpha = 1;
  }

  /* ================================================================ long light
     Early and late the sun comes in low, and one sees it: broad slanted bands, paler where trees and clouds are in the way, that wander over the land. The picture repeats, its edges are clean stairs of two to one. */
  var ray = [null, null];
  function rays(late) {
    if (ray[late]) return ray[late]; var w = 256, h = 512, c = paper(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = new Uint32Array(im.data.buffer), i = 0, x, y, u, v, k, B = [[8, 20], [38, 9], [70, 34], [122, 6], [140, 17], [186, 26], [226, 11]], ink = late ? [0, 0xff000812, 0xff020e1e, 0xff041428] : [0, 0xff0c0a06, 0xff16130c, 0xff201c12];
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      u = mod(x - (y >> 1), w); k = 0; B.forEach(function (b, n) { v = (u - b[0]) / b[1]; if (v < 0 || v >= 1) return; v = Math.sin((y / h + n * 0.37) * Math.PI * 2) * 0.5 + Math.sin((y / h * 2 + n * 0.71) * Math.PI * 2) * 0.5 + (Math.min(v, 1 - v) * b[1] > 2 ? 0.45 : -0.1); k = Math.max(k, v > 0.75 ? 3 : v > 0.25 ? 2 : v > -0.25 ? 1 : 0); }); d[i] = k ? ink[k] : 0;
    }
    g.putImageData(im, 0, 0); return (ray[late] = c);
  }
  V.air.beams = function (paperNow, k, late) {
    k *= (1 - Math.min(1, K.sky.gray * 1.3)) * (1 - K.sky.dark * 1.2); if (!(k > 0.04) || K.calm() && k < 0.5) return; P = paperNow; var c = P.cx, img = rays(late ? 1 : 0), w = Math.round(256 * P.Z), h = Math.round(512 * P.Z), x, y, x0 = mod(Math.round((K.clock.life / 1000 * 1.6) % 256 * P.Z) - P.left, w) - w, y0 = mod(-P.top, h) - h;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k); for (y = y0; y < P.H; y += h) for (x = x0; x < P.W; x += w) c.drawImage(img, x, y, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  };

  /* ================================================================ a rainbow
     It goes along with whoever looks at it, as real ones do: a wide bow that stands on the land on both sides, one pixel of the world for one of its own. */
  var bow = null;
  function drawBow(k) {
    var w = Math.ceil(P.W / P.Z), h = Math.ceil(P.H / P.Z), g, im, d, x, y, u, v, r, i, a, ink = ['r', 's', 'v', 'x', 'i', 'H', 'n', 'z'], rx = w * 0.47, ry = h * 1.02;
    if (!bow || bow.width !== w || bow.height !== h) {
      bow = paper(w, h); g = bow.getContext('2d'); im = g.createImageData(w, h); d = new Uint32Array(im.data.buffer);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { u = (x - w * 0.5) / rx; v = (y - h * 1.1) / ry; r = (1 - Math.sqrt(u * u + v * v)) * ry; i = Math.floor(r / 3); if (i < 0 || i > 7) continue; a = y / h; d[y * w + x] = rgba(ink[i], (i === 0 || i === 7 ? 40 : 74) * (a > 0.86 ? 0.34 : a > 0.72 ? 0.62 : 1)); }          // it grows thin where it meets the ground
      g.putImageData(im, 0, 0);
    }
    P.cx.globalAlpha = Math.ceil(k * 6) / 6; P.cx.drawImage(bow, 0, 0, Math.round(w * P.Z), Math.round(h * P.Z)); P.cx.globalAlpha = 1;
  }

  /* ================================================================ lightning
     A bolt is a crooked line from above to a place in view, with arms that grow thin. It is seen for a tenth of a second and lights the ground twice, never more often than an eye can stand. */
  function strike() {
    var near = K.dice() < 0.6, x = P.midX + (K.dice() - 0.5) * P.W * 0.5, y = P.H * (0.35 + 0.5 * K.dice()), far, l = []; air.flash = 1; air.lit = K.clock.now;
    function run(x0, y0, x1, y1, wide, deep) {                                // from here to there with a kink every few steps, and here and there an arm
      var n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / (15 * P.Z))), i, a = [x0, y0], b, j; for (i = 1; i <= n; i++) { b = i === n ? [x1, y1] : [x0 + (x1 - x0) * i / n + (K.dice() - 0.5) * 24 * P.Z, y0 + (y1 - y0) * i / n + (K.dice() - 0.5) * 9 * P.Z]; l.push([a, b, wide]); if (deep && i > 1 && i < n && K.dice() < (deep > 1 ? 0.5 : 0.25)) { j = K.dice() < 0.5 ? -1 : 1; run(b[0], b[1], b[0] + j * (18 + K.dice() * 34) * P.Z, b[1] + (22 + K.dice() * 34) * P.Z, 1, deep - 1); } a = b; }
    }
    if (near) { run(x + (K.dice() - 0.5) * P.W * 0.3, -8 * P.Z, x, y, 2, 2); air.bolt = { l: l, x: x, y: y, wx: (x + P.left) / P.Z, wy: (y + P.top) / P.Z, till: K.clock.now + 170 }; } else air.bolt = null;
    if (near && air.pose) air.hold = 0.85;
    far = near ? 0.25 + K.dice() * 0.7 : 1.3 + K.dice() * 2.6; air.count++;
    if (G.sound && G.sound.thunder && G.game && G.game.speed <= 3) G.sound.thunder(far, near ? 1 : 0.5);                   // the noise comes when it comes
  }
  function stroke(a, b, w, by) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / size)), i; for (i = 0; i <= n; i++) P.cx.fillRect(Math.round((a[0] + (b[0] - a[0]) * i / n) / size) * size + by * size, Math.round((a[1] + (b[1] - a[1]) * i / n) / size) * size, w * size, size); }
  function drawBolt() {
    var b = air.bolt, c = P.cx, s = size, x, y; if (!b || K.clock.now > b.till) return;
    c.fillStyle = G.PAL.A; b.l.forEach(function (q) { if (q[2] > 1) stroke(q[0], q[1], 6, -2); }); c.fillStyle = G.PAL.o; b.l.forEach(function (q) { stroke(q[0], q[1], q[2] > 1 ? 4 : 2, q[2] > 1 ? -1 : 0); }); c.fillStyle = G.PAL.w; b.l.forEach(function (q) { stroke(q[0], q[1], q[2] > 1 ? 2 : 1, 0); });
    x = Math.round(b.x / s) * s; y = Math.round(b.y / s) * s; c.fillStyle = G.PAL.O; c.fillRect(x - s * 6, y, s * 14, s); c.fillRect(x - s * 3, y - s * 3, s * 8, s * 5); c.fillStyle = G.PAL.w; c.fillRect(x - s * 3, y, s * 8, s); c.fillRect(x - s, y - s * 4, s * 4, s * 6); [[-9, -5], [10, -6], [-6, -9], [8, -10], [13, -2], [-12, -1]].forEach(function (q) { c.fillRect(x + q[0] * s, y + q[1] * s, s, s); });
  }
  /* In its light everything throws a hard shadow, away from where it came down. */
  function shadows() {
    var b = air.bolt, see = K.see, i, l = [], ctx = K.ctx(), w, d, dx, dy, far, rx, ry; if (K.clock.now > b.till + 260) return;
    K.works.forEach(function (e) { if (!e.flat && !e.hid && e.x < see.x1 && e.x + e.w > see.x0 && e.y < see.y1 && e.base > see.y0) l.push([e.mid, e.base - 5, e.pw * 0.36, e.ph]); }); K.things.forEach(function (e) { if (e.type === 'node' && !e.flat && !e.hid && e.ph > 18 && e.x < see.x1 && e.x + e.w > see.x0 && e.y < see.y1 && e.base > see.y0) l.push([e.mid, e.base - 3, e.pw * 0.3, e.ph]); }); K.all.forEach(function (r) { if (r.out && r.x > see.x0 && r.x < see.x1 && r.y > see.y0 && r.y < see.y1) l.push([r.x, r.y - 1, 5, 30]); });
    ctx.globalAlpha = Math.min(1, 0.5 + (air.now || 0) * 0.7);
    for (i = 0; i < l.length; i++) { w = l[i]; dx = w[0] - b.wx; dy = (w[1] - b.wy) * 1.5; d = Math.sqrt(dx * dx + dy * dy) || 1; far = Math.min(46, w[3] * 0.62); rx = Math.max(3, Math.round((w[2] + Math.abs(dx / d) * far * 0.6) / 3) * 3); ry = Math.max(2, Math.round((w[2] * 0.32 + Math.abs(dy / d) * far * 0.42) / 2) * 2); K.put(K.shade(rx, ry), Math.round(w[0] + dx / d * far * 0.62) - rx, Math.round(w[1] + dy / d * far * 0.4) - ry); }
    ctx.globalAlpha = 1;
  }
  function thunder() {
    var gap = K.clock.now - (air.lit || 0), k; if (air.hold && air.bolt) { air.bolt.till = K.clock.now + 50; return air.hold; }       // for pictures of it
    if (air.storm < 0.55 || K.clock.pace === 0) { air.flash = 0; if (air.storm < 0.3) air.next = 0; return 0; }
    if (!air.next) air.next = K.clock.life + 500 + K.dice() * 900; if (K.clock.life > air.next) { air.next = K.clock.life + 2300 + K.dice() * 5200; strike(); gap = 0; }
    if (!air.flash) return 0; if (K.calm()) { if (gap > 900) air.flash = 0; return 0.22 * Math.max(0, 1 - gap / 900); }       // for those who asked for less motion: one slow glow
    k = gap < 70 ? 1 : gap < 130 ? 0.25 : gap < 240 ? 0.75 : Math.max(0, 0.6 * (1 - (gap - 240) / 420)); if (gap > 660) air.flash = 0; return k;
  }

  /* ================================================================ the sky over the picture
     js/70-view.js calls these: over() once everything stands, light() when the hour has been laid over it. few: less of everything for whoever has asked for less motion. */
  V.air.over = function (paperNow, few) {
    var room, c, pics, s = K.season(), sky = K.sky, w = air.wind, f; P = paperNow; size = Math.max(1, Math.round(P.Z)); room = Math.min(1.6, P.W * P.H / (P.Z * P.Z) / 180000) * few; c = P.cx; pics = K.pics();
    if (air.dry > 0.05 && sky.dark < 0.6) { c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(255,' + Math.round(255 - 13 * air.dry) + ',' + Math.round(255 - 58 * air.dry) + ')'; c.fillRect(0, 0, P.W, P.H); c.globalCompositeOperation = 'source-over'; }      // the straw light of the dry months
    if (air.heat > 0.05 && sky.dark < 0.4 && !K.calm()) shimmer(air.heat);
    if (air.bow > 0.02) drawBow(air.bow);
    if (w > 0.15 && air.snow < 0.3 && air.blizzard < 0.3) {
      f = s === 2 ? [pics.leafGold, pics.leafRed, pics.leafBrown, pics.leafNear] : s === 3 ? [pics.leafBrown, pics.leafRed] : s === 0 ? [pics.petal, pics.leaf, pics.petalWhite, pics.petal] : [pics.leaf, pics.leafDark, pics.leafGreen, pics.leaf]; if (air.storm < 0.3) dust(w, Math.round(14 * room)); fly(f, Math.round(80 * room * w), 235, 32, 16, 40, 1.8); if (!K.calm()) gusts(w * (air.storm > 0.3 ? 0.5 : 1), Math.round(6 + 9 * Math.min(1.2, room)));
    }
    if (air.rain > 0.06 && air.big > 0.3) { strokes(Math.round(150 * room * air.rain * air.big), 9, 1, 250, 90, G.PAL.O, null, 0.7); c.globalAlpha = 1; fat(Math.round(80 * room * air.rain * air.big)); c.globalAlpha = 0.9; splashes(Math.round(60 * room * air.rain), 420); }          // the big slow drops of the warm rain
    if (air.rain > 0.06 && air.big < 0.8) {
      f = air.rain * (1 - Math.min(1, air.big * 1.2));
      if (air.storm > 0.3) { strokes(Math.round(380 * room * f), 4, 2, 430, 5, G.PAL.n, G.PAL.n, 0.7); strokes(Math.round(330 * room * f), 3, 4, 520, 333, G.PAL.o, G.PAL.O, 0.8); }
      else { strokes(Math.round(320 * room * f), 4, 2, 300, 5, G.PAL.n, G.PAL.n, 0.62); strokes(Math.round(250 * room * f), 4, 3, 390, 333, G.PAL.o, G.PAL.O, 0.78); }
      c.globalAlpha = 0.9; splashes(Math.round((air.storm > 0.3 ? 96 : 70) * room * f), air.storm > 0.3 ? 300 : 380); c.globalAlpha = 1; if (air.storm > 0.3 && !K.calm()) gusts(0.7 * air.storm, 3);
    }
    if (air.rain > 0.3 || air.pools > 0.55) { c.globalAlpha = 1; drips(air.rain > 0.3 ? 1 : 0.7); }
    if (s !== 3 && air.snow < 0.06 && air.rain < 0.5 && w < 0.4 && !K.fading()) { if (s === 0 && sky.dark < 0.6) fly([pics.petal, pics.petalWhite, pics.petal], Math.round(18 * room), 13, 15, 7, 500, 1); if (s === 2) fly([pics.leafGold, pics.leafRed, pics.leafBrown, pics.leafNear], Math.round(18 * room), 17, 19, 9, 500, 1); }          // blossoms in spring, leaves in autumn
    if (air.fog > 0.04) drawFog(air.fog, 1, 1); if (air.blizzard > 0.06) drawFog(air.blizzard * 0.5, 13, 1);
    if (air.fog < 0.2 && air.jungle > 0.5 && air.big > 0.5 && sky.t < 110 && sky.dark < 0.9) drawFog(0.42 * (1 - sky.t / 110), 0.6, 1);                                     // mornings steam where the jungle is
    air.now = thunder(); drawBolt();
  };
  /* One drop of the warm rain: round below, pointed above. */
  function fat(n) { var c = P.cx, i, s = size; n = fall(n, 14, 205, 0, 700); c.fillStyle = G.PAL.o; for (i = 0; i < n; i++) { c.fillRect(X[i], Y[i] - s * 2, s, s * 2); c.fillRect(X[i] - s, Y[i], s * 3, s * 2); } c.fillStyle = G.PAL.O; for (i = 0; i < n; i++) c.fillRect(X[i] - s, Y[i], s, s); c.fillStyle = G.PAL.n; for (i = 0; i < n; i++) c.fillRect(X[i], Y[i] + s * 2, s, s); }
  /* Colors for js/70-view.js, hour(): what to lay over the hour, and how much of it. */
  var TINT = { storm: [0.68, 0.73, 0.88, 0, 3, 12], fog: [0.93, 0.95, 0.96, 18, 21, 22], heat: [1, 0.95, 0.82, 14, 7, 0], blizzard: [0.74, 0.8, 0.89, 10, 13, 18], big: [0.9, 1, 0.93, 0, 5, 3] };
  V.air.tints = function (lay) { var l = air; if (l.storm > 0.02) lay(TINT.storm, l.storm); if (l.fog > 0.02) lay(TINT.fog, l.fog); if (l.heat > 0.02) lay(TINT.heat, l.heat); if (l.blizzard > 0.02) lay(TINT.blizzard, l.blizzard); if (l.rain > 0.02 && l.big > 0.3) lay(TINT.big, l.rain); };
  /* What the land looks like in the light of a bolt, whatever the hour: every leaf of it, and blue. js/70-view.js moves the colors of the hour toward this. */
  V.air.FLASH = [0.7, 0.8, 1, 20, 29, 52];
  /* Around the place where it came down it is brighter still, and the bolt itself lies over everything. */
  V.air.light = function () {
    var k = air.now || 0, c = P && P.cx, g, b = air.bolt, n, far, i, s = size, room; if (!c) return; room = Math.min(1.5, P.W * P.H / (P.Z * P.Z) / 180000) * (K.calm() ? 0.35 : 1); far = 1 - 0.55 * K.sky.dark;
    if (air.hail > 0.05) hail(air.hail * far, Math.round(170 * room));
    if (K.season() === 3 || air.snow > 0.06) { c.globalAlpha = far; flakes(room * (0.05 + air.snow), 9, 26); c.globalAlpha = 1; }
    if (air.blizzard > 0.06) {                                                 // snow on snow, and hail, are only seen because they are brighter than the day they fall through
      n = room * air.blizzard; c.globalAlpha = 0.55 * far; c.fillStyle = G.PAL.O; g = fall(Math.round(330 * n), 330, 118, 7, 77); for (i = 0; i < g; i++) c.fillRect(X[i], Y[i], s * 2, s);
      c.globalAlpha = 0.95 * far; g = fall(Math.round(560 * n), 420, 104, 7, 177); c.fillStyle = G.PAL.o; for (i = 0; i < g; i++) c.fillRect(X[i] - s * 3, Y[i] - s, s * 2, s); c.fillStyle = G.PAL.w; for (i = 0; i < g; i++) { c.fillRect(X[i] - s, Y[i], s * (i & 3 ? 2 : 3), s); if (!(i & 3)) c.fillRect(X[i], Y[i] + s, s * 2, s); }
      c.globalAlpha = 1; if (!K.calm()) gusts(0.9 * far * air.blizzard, 8);
    }
    if (k < 0.02) return; c.globalCompositeOperation = 'lighter';
    if (b && K.clock.now < b.till + 260 && !K.calm()) for (g = 3; g > 0; g--) { c.fillStyle = 'rgb(' + Math.round(20 * k) + ',' + Math.round(22 * k) + ',' + Math.round(27 * k) + ')'; ring(b.x, b.y, g * 40 * P.Z); }
    c.globalCompositeOperation = 'source-over'; drawBolt();
  };
  function ring(x, y, r) { var h = size, j, w; for (j = -Math.floor(r * 0.62 / h) * h; j < r * 0.62; j += h) { w = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow(j / (r * 0.62), 2))) * r / h) * h; P.cx.fillRect(Math.round(x / h) * h - w, Math.round(y / h) * h + j, w * 2, h); } }

  /* ================================================================ the clock's little picture (js/90-ui.js): what its sky needs beyond clouds, rain and snow */
  G._.skyDial = function (px, W, H, kind, step, dark) {
    var zone = G.climateOf ? G.climateOf(G.hereTown()).zone : '', i, x, y, k, right = Math.round(W * 0.74);
    function heap(x, y, r, t) { px.disc(x - r * 1.1, y + r * 0.3, r * 0.62, t[1]).disc(x + r * 1.1, y + r * 0.35, r * 0.58, t[1]).disc(x, y, r, t[1]).rect(Math.round(x - r * 1.5), Math.round(y + r * 0.4), Math.round(r * 3), Math.round(r * 0.55), t[1]).disc(x - r * 0.35, y - r * 0.35, r * 0.5, t[0]).disc(x - r * 1.25, y + r * 0.1, r * 0.3, t[0]).rect(Math.round(x - r * 1.4), Math.round(y + r * 0.95), Math.round(r * 2.8), 1, t[2]); }
    if (kind === 'storm' || kind === 'blizzard') {
      for (i = 0; i < W / (kind === 'storm' ? 2.4 : 2); i++) { y = 9 + (Math.floor(hash(i, 2, 7) * (H - 15)) + step * (kind === 'storm' ? 3 : 1)) % (H - 15); x = mod(Math.floor(hash(i, 1, 7) * W) + step * (kind === 'storm' ? 1 : 3), W - 5) + 2; if (kind === 'storm') px.set(x, y, 'n').set(x, y + 1, 'o').set(x + 1, y + 2, 'O'); else px.set(x, y, 'o').set(x + 1, y, 'w').set(x + 2, y, 'w'); }
      k = kind === 'storm' ? '345' : 'w12'; heap(11, 6, 4.6, k); if (W > 40) heap(right, 8, 5, k);
      if (kind === 'storm' && step % 12 < 3) { x = Math.round(W * 0.42); y = 9; [[1, 0], [0, 1], [-1, 2], [1, 3], [0, 4], [-1, 5], [-2, 6], [-2, 7]].forEach(function (q) { px.rect(x + q[0], y + q[1], 2, 1, q[1] < 4 ? 'w' : 'X'); }); }
    } else if (kind === 'fog') for (i = 0; i < 4; i++) { y = 8 + i * 5; k = i % 2 ? 1 : -1; x = mod(i * 19 + Math.floor(step / 4) * k, W + 34) - 17; [0, W + 34].forEach(function (d) { [[-9, 0, 2], [-4, -1, 2.6], [2, -1, 3], [8, 0, 2.2]].forEach(function (q) { px.disc(x - d + q[0], y + q[1], q[2], 'w'); }); px.rect(x - d - 12, y, 25, 2, 'w').rect(x - d - 10, y + 2, 21, 1, '1'); }); }
    else if (kind === 'heat') for (i = 0; i < 5; i++) { x = 5 + i * Math.floor((W - 8) / 5); for (y = 0; y < 7; y++) px.set(x + Math.round(Math.sin((y + step + i * 2) * 0.9)), H - 13 - y, y < 2 || y > 5 ? 'v' : 'x'); }
    else if (kind === 'wind') for (i = 0; i < 3; i++) { y = 9 + i * 6; x = mod(i * 23 + step * 2, W + 26) - 18; px.rect(x, y, 5, 1, '1').rect(x + 4, y, 9, 1, 'w'); if (i !== 1) px.set(x + 13, y - 1, 'w').set(x + 14, y - 2, 'w').set(x + 13, y - 3, 'w').set(x + 12, y - 3, 'w').set(x + 11, y - 2, 'w'); k = mod(i * 29 + step * 2, W); px.rect(k, y + 3 - (step >> 1 & 1), 2, 1, i % 2 ? 'i' : 'v'); }
    if (zone === 'equator') {                                                  // no old tree here, but something with a lot of leaves on top
      x = Math.round(W * 0.7); y = H - 14; i = dark ? 'g' : 'h'; px.rect(x, y, 1, 4, 'b').rect(x + 1, y + 4, 1, 6, 'b').rect(x - 5, y - 1, 5, 1, i).rect(x + 1, y - 1, 5, 1, i).rect(x - 6, y, 2, 2, i).rect(x + 5, y, 2, 2, i).rect(x - 3, y - 3, 3, 2, dark ? 'h' : 'i').rect(x + 1, y - 3, 3, 2, dark ? 'h' : 'i').rect(x, y - 4, 1, 3, i); return true;
    }
    return false;
  };
  G._.skyDial.rough = /^(storm|blizzard|fog|heat|wind)$/;
  var beat = -1;
  G._.skyDial.moves = function (now) { var n = Math.floor(now / 140); if (n === beat || !G.S.sky || !G._.skyDial.rough.test(G.S.sky.kind)) return false; beat = n; return true; };

  /* ================================================================ one line on the card of a town: what the year is like there, and how far it is to the equator
     The card belongs to the panels. This puts the line under the one that says who founded the town, unless the card has one of its own (a .climate) already. */
  function onCard() {
    var c = document.querySelector('.card.town'), h, t, p, d; if (!c || !G.climateWords || !G.S) return; h = c.querySelector('.title'); t = h && G.S.towns.filter(function (q) { return q.name === h.textContent; })[0]; if (!t) return;
    p = c.querySelector('.climate'); if (!p) { d = c.querySelector('p.dim'); if (!d) return; p = document.createElement('p'); p.className = 'dim climate'; d.after(p); } h = G.climateWords(t); if (p.textContent !== h) p.textContent = h;
  }
  document.addEventListener('click', function () { setTimeout(onCard, 0); }); G.on('day', onCard);
})();
