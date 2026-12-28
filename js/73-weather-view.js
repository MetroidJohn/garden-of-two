/* Garden of Two — what the weather looks like: driving rain and lightning, fog that drifts by in soft bands, heat that makes the air tremble, wind with leaves in it, snow
   that comes from the side, and the big slow drops of the wet months where the jungle is. js/21-climate.js says what the sky is doing; js/70-view.js draws everything else
   and lends its brushes (G.view.kit, G.view.kit.sheet()).

   Nothing is remembered from frame to frame but how strong each kind of weather is right now, so that one passes softly into the other. All of it is a few hundred small
   blocks and a handful of prepared pictures, and costs a frame less than the people do. */
(function () {
  'use strict';
  var V = G.view, K = V.kit, T = 16, air = { rain: 0, storm: 0, fog: 0, heat: 0, wind: 0, blizzard: 0, big: 0, dry: 0, flash: 0, bolt: null, next: 0, count: 0, jungle: 0, kind: 'clear', at: 0, look: null }, R = new Float32Array(1024);
  (function () { var r = G.seeded(177); for (var i = 0; i < R.length; i++) R[i] = r(); })();
  function mod(a, n) { return ((a % n) + n) % n; }
  function paper(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* Once a frame, before anything is drawn. x, y: the place on the planet in the middle of the view. */
  function read(x, y, dt) {
    var k = G.lookSky ? G.lookSky(x, y) : G.S.sky.kind, s = Math.min(1, dt / 1100), slow = Math.min(1, dt / 2600), l;
    if (!air.look || K.clock.now - air.at > 900) { air.look = G.lookAir ? G.lookAir(x, y) : null; air.at = K.clock.now; if (G.sound && G.sound.air) G.sound.air(air.rain * (1 + air.storm) / 2, air.wind); }
    l = air.look; air.kind = k;
    function to(what, v, q) { air[what] += (v - air[what]) * (q || s); if (Math.abs(v - air[what]) < 0.004) air[what] = v; }
    to('storm', k === 'storm' ? 1 : 0); to('rain', k === 'rain' || k === 'storm' ? 1 : 0); to('fog', k === 'fog' ? 1 : k === 'blizzard' ? 0.5 : 0, slow); to('heat', k === 'heat' ? 1 : 0, slow); to('blizzard', k === 'blizzard' ? 1 : 0); to('wind', k === 'wind' ? 1 : k === 'storm' ? 0.7 : k === 'blizzard' ? 1 : 0);
    to('big', l && l.wet ? 1 : 0); to('dry', l && l.dry ? 1 : 0, slow); to('jungle', l && l.zone === 'equator' ? 1 : 0);
    return k;
  }
  V.air = { state: air, read: read, ahead: function (end) { return !!makeBanks(end); } };

  /* ================================================================ things that fall and fly
     The same trick as in js/70-view.js: a sheet as large as the window that repeats and moves with the land. */
  var P = null, size = 1;                                                      // the paper of this frame: {cx, W, H, Z, left, top}
  function fall(n, vx, vy, sway, each) {
    var pw = P.W + 60 * P.Z, ph = P.H + 60 * P.Z, i, x, y, s = K.clock.life / 1000 * P.Z;
    for (i = 0; i < n; i++) {
      x = mod(R[i & 255] * 7.3 * pw + R[(i * 7) & 1023] * pw + vx * s * (0.8 + R[256 + (i & 255)] * 0.4) - P.left + (sway ? Math.sin(K.clock.life / 600 + R[512 + (i & 255)] * 7) * sway * P.Z : 0), pw) - 30 * P.Z;
      y = mod(R[(i * 3 + 128) & 1023] * ph + vy * s * (0.75 + R[384 + (i & 127)] * 0.5) - P.top, ph) - 30 * P.Z; each(i, Math.round(x), Math.round(y));
    }
  }
  function streak(i, x, y) { var c = P.cx; c.fillRect(x, y, size, size * 3); c.fillRect(x - size, y + size * 3, size, size * 3); c.fillRect(x - size * 2, y + size * 6, size, size * 2); }                 // rain with the wind behind it
  function fat(i, x, y) { var c = P.cx; c.fillRect(x, y - size * 2, size, size * 2); c.fillRect(x - size, y, size * 3, size * 2); c.fillRect(x, y + size * 2, size, size); }                                                             // one drop of the warm rain
  function flake(i, x, y) { var c = P.cx, s = i % 4 ? size : size * 2; c.fillRect(x, y, s * (i % 3 ? 2 : 3), s); }
  var leaves = null;
  function leaf(i, x, y) { var img = leaves[i % leaves.length][Math.floor(K.clock.life / 90 + R[i & 255] * 9) % 2]; P.cx.drawImage(img, x, y, img.width * size, img.height * size); }
  function splashes(n, ink, wide) {
    var slot = Math.floor(K.clock.life / 150), i, x, y; P.cx.fillStyle = ink;
    for (i = 0; i < n; i++) { x = Math.round(G.hash(slot, i, 61) * P.W); y = Math.round(G.hash(slot, i, 62) * P.H); P.cx.fillRect(x - size * wide, y - size, size, size); P.cx.fillRect(x + size * wide, y - size, size, size); P.cx.fillRect(x - size, y, size * 3, size); }
  }

  /* ================================================================ fog
     Two pieces of bank, larger than one would notice, with edges that come apart into a chequerboard like all soft things here. */
  var banks = null, half = null;
  function makeBanks(end) {                                                  // row by row until the time is up; js/70-view.js has it done in a spare moment, before the first fog
    if (banks) return banks;
    if (!half) half = { list: [[0.44, 5], [0.4, 9]], done: [], y: 0 };
    while (half.done.length < half.list.length) {
      var q = half.list[half.done.length], w = 320, h = 176, x, y, v, u, o, ink = [0xfff3f7ec, 0xffe4ebdc], a = Math.PI * 2;
      if (!half.y) { half.c = paper(w, h); half.g = half.c.getContext('2d'); half.im = half.g.createImageData(w, h); half.d = new Uint32Array(half.im.data.buffer); }
      for (; half.y < h; half.y++) {
        if (end && performance.now() > end) return null;
        for (y = half.y, o = y * w, x = 0; x < w; x++, o++) { v = lump(x, y) + 0.05 * Math.sin(y / h * a * 3); u = (x + y) & 1; half.d[o] = v > q[0] + 0.1 ? ink[0] : v > q[0] + 0.05 ? (u ? ink[0] : ink[1]) : v > q[0] ? (u ? ink[1] : 0) : v > q[0] - 0.035 ? (x & 1 && y & 1 ? ink[1] : 0) : 0; }
      }
      half.g.putImageData(half.im, 0, 0); half.done.push(half.c); half.y = 0;
    }
    function soft(x, y, f, s) { var p = x / w * a, r = f * 0.9; return G.P.soft(Math.cos(p) * r + 20, Math.sin(p) * r + 20, y / h * f * 2.6 + 7, s); }
    function lump(x, y) { var k = y / h; return (soft(x, y, 2.2, q[1]) * 0.6 + soft(x, y, 5.5, q[1] + 1) * 0.4) * (1 - k) + (soft(x, y - h, 2.2, q[1]) * 0.6 + soft(x, y - h, 5.5, q[1] + 1) * 0.4) * k; }     // closes up at the top and bottom
    banks = half.done; half = null; return banks;
  }
  function drawFog(k, speed, thick) {
    var n, b, w, h, x, y, x0, y0, life = K.clock.life / 1000; if (!banks) banks = makeBanks();
    for (n = 0; n < 2; n++) {
      b = banks[n]; w = Math.round(b.width * P.Z); h = Math.round(b.height * P.Z); x0 = mod(-P.left + life * P.Z * (n ? 9 : 5) * speed, w) - w; y0 = mod(-P.top + Math.sin(life / 7 + n) * 3 * P.Z, h) - h; P.cx.globalAlpha = k * (n ? 0.34 : 0.42) * thick;
      for (y = y0; y < P.H; y += h) for (x = x0; x < P.W; x += w) P.cx.drawImage(b, Math.round(x), Math.round(y), w, h);
    }
    P.cx.globalAlpha = 1;
  }

  /* ================================================================ heat
     The air over warm ground does not hold still: thin strips of the picture are laid back a hair to the side of where they were. */
  var still = null;                                                            // one copy of the picture for all the strips: laying a canvas on itself costs a whole copy every time
  function shimmer(k) {
    var i, y, h = Math.max(2, size * 2), t = K.clock.life / 170, n = Math.min(26, Math.round(P.H / (h * 9))), d, src;
    if (!still || still.width !== P.W || still.height !== P.H) still = paper(P.W, P.H); src = still; still.getContext('2d', { alpha: false }).drawImage(P.cx.canvas, 0, 0);
    for (i = 0; i < n; i++) { y = Math.round(mod(R[i] * P.H - K.clock.life / 1000 * P.Z * (5 + R[i + 40] * 6) - P.top, P.H + h * 4)) - h * 2; d = Math.round(Math.sin(t + i * 1.7) * 1.2) * size; if (d && y >= 0 && y + h < P.H) P.cx.drawImage(src, 0, y, P.W, h, d, y, P.W, h); }
    P.cx.fillStyle = G.PAL.X; P.cx.globalAlpha = 0.16 * k;
    for (i = 0; i < 46; i++) { y = mod(R[i + 90] * P.H - K.clock.life / 1000 * P.Z * (9 + R[i + 60] * 9) - P.top, P.H); d = mod(R[i + 200] * P.W - P.left + Math.sin(t / 2 + i) * 3 * P.Z, P.W); P.cx.fillRect(Math.round(d), Math.round(y), size * (3 + (i % 4) * 2), size); }
    P.cx.globalAlpha = 1;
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

  /* ================================================================ lightning
     A bolt is a crooked line from above to a place in view. It is seen for a tenth of a second and lights the ground twice, never more often than an eye can stand. */
  function strike() {
    var near = K.dice() < 0.6, x = P.midX + (K.dice() - 0.5) * P.W * 0.5, y = P.H * (0.35 + 0.5 * K.dice()), pts = [], n = 9 + Math.floor(K.dice() * 5), i, u, far; air.flash = 1; air.lit = K.clock.now;
    if (near) { u = x + (K.dice() - 0.5) * P.W * 0.3; for (i = 0; i <= n; i++) pts.push([u + (x - u) * i / n + (i && i < n ? (K.dice() - 0.5) * 26 * P.Z : 0), y * i / n]); air.bolt = { pts: pts, arm: 3 + Math.floor(K.dice() * (n - 5)), side: K.dice() < 0.5 ? -1 : 1, x: x, y: y, till: K.clock.now + 150 }; } else air.bolt = null;
    if (near && air.pose) air.hold = 0.85;
    far = near ? 0.25 + K.dice() * 0.7 : 1.3 + K.dice() * 2.6; air.count++;
    if (G.sound && G.sound.thunder && G.game && G.game.speed <= 3) G.sound.thunder(far, near ? 1 : 0.5);                   // the noise comes when it comes
  }
  function line(a, b, w, ink) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / size)), i; P.cx.fillStyle = ink; for (i = 0; i <= n; i++) P.cx.fillRect(Math.round((a[0] + (b[0] - a[0]) * i / n) / size) * size, Math.round((a[1] + (b[1] - a[1]) * i / n) / size) * size, w * size, size); }
  function drawBolt() {
    var b = air.bolt, i, p; if (!b || K.clock.now > b.till) return;
    for (i = 1; i < b.pts.length; i++) line(b.pts[i - 1], b.pts[i], 3, G.PAL.o); for (i = 1; i < b.pts.length; i++) line([b.pts[i - 1][0] + size, b.pts[i - 1][1]], [b.pts[i][0] + size, b.pts[i][1]], 1, G.PAL.w);
    p = b.pts[b.arm]; line(p, [p[0] + b.side * 22 * P.Z, p[1] + 26 * P.Z], 1, G.PAL.O); line([p[0] + b.side * 22 * P.Z, p[1] + 26 * P.Z], [p[0] + b.side * 26 * P.Z, p[1] + 44 * P.Z], 1, G.PAL.o);
    P.cx.fillStyle = G.PAL.w; P.cx.fillRect(b.x - size * 3, b.y, size * 8, size); P.cx.fillRect(b.x - size, b.y - size * 2, size * 4, size * 3);
  }
  function thunder() {
    var gap = K.clock.now - (air.lit || 0), k; if (air.hold && air.bolt) { air.bolt.till = K.clock.now + 50; return air.hold; }       // for pictures of it
    if (air.storm < 0.55 || K.clock.pace === 0) { air.flash = 0; if (air.storm < 0.3) air.next = 0; return 0; }
    if (!air.next) air.next = K.clock.life + 500 + K.dice() * 900; if (K.clock.life > air.next) { air.next = K.clock.life + 2300 + K.dice() * 5200; strike(); gap = 0; }
    if (!air.flash) return 0; if (K.calm()) { if (gap > 900) air.flash = 0; return 0.22 * Math.max(0, 1 - gap / 900); }       // for those who asked for less motion: one slow glow
    k = gap < 70 ? 1 : gap < 130 ? 0.25 : gap < 240 ? 0.75 : Math.max(0, 0.6 * (1 - (gap - 240) / 420)); if (gap > 660) air.flash = 0; return k;
  }

  /* ================================================================ the sky over the picture
     js/70-view.js calls these: rain() in place of its own rain when there is something special about it, over() once everything stands, light() when the hour has been laid over it. */
  V.air.over = function (paperNow, few) {
    var room, c, pics; P = paperNow; size = Math.max(1, Math.round(P.Z)); room = Math.min(1.6, P.W * P.H / (P.Z * P.Z) / 180000) * few; c = P.cx; pics = K.pics();
    if (air.dry > 0.05 && K.sky.dark < 0.6) { c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(255,' + Math.round(255 - 13 * air.dry) + ',' + Math.round(255 - 58 * air.dry) + ')'; c.fillRect(0, 0, P.W, P.H); c.globalCompositeOperation = 'source-over'; }      // the straw light of the dry months
    if (air.heat > 0.05 && K.sky.dark < 0.4 && !K.calm()) shimmer(air.heat);
    if (air.wind > 0.15 && K.sky.snow < 0.3) {
      leaves = K.season() === 2 ? [pics.leafGold, pics.leafRed, pics.leafGold, pics.leaf] : K.season() === 3 ? [pics.leafRed, pics.leafGold] : [pics.leaf, pics.leafDark, pics.leaf];
      fall(Math.round(26 * room * air.wind), 250, 34, 16, leaf); c.fillStyle = G.PAL.w; c.globalAlpha = 0.24 * air.wind; fall(Math.round(20 * room), 420, 10, 5, function (i, x, y) { c.fillRect(x, y, size * (14 + i % 5 * 4), size); c.fillRect(x + size * (12 + i % 5 * 4), y - size, size * 6, size); }); c.globalAlpha = 1;
    }
    if (air.storm > 0.06) { c.fillStyle = G.PAL.O; c.globalAlpha = 0.6; fall(Math.round(560 * room * air.storm), -300, 520, 0, streak); c.globalAlpha = 0.6; splashes(Math.round(46 * room * air.storm), G.PAL.O, 2); c.globalAlpha = 1; }
    if (air.rain > 0.06 && air.big > 0.3) { c.fillStyle = G.PAL.O; c.globalAlpha = 0.78; fall(Math.round(230 * room * air.rain * air.big), -6, 190, 0, fat); c.globalAlpha = 0.8; splashes(Math.round(46 * room * air.rain), G.PAL.w, 4); c.globalAlpha = 1; }
    if (air.fog > 0.04) { drawFog(air.fog, air.blizzard > 0.3 ? -9 : 1, air.blizzard > 0.3 ? 0.9 : 1.25); }
    else if (air.jungle > 0.5 && air.big > 0.5 && K.sky.t < 110 && K.sky.dark < 0.9) drawFog(0.45 * (1 - K.sky.t / 110), 0.6, 1);                                     // mornings steam where the jungle is
    air.now = thunder(); drawBolt();
  };
  /* Whether the plain rain of js/70-view.js is wanted: not under the big slow drops. */
  V.air.plainRain = function () { return 1 - Math.min(1, air.big * 1.2); };
  /* Colors for js/70-view.js, hour(): what to lay over the hour, and how much of it. */
  var TINT = { storm: [0.52, 0.57, 0.76, 0, 3, 16], fog: [0.93, 0.95, 0.96, 22, 24, 24], heat: [1, 0.95, 0.82, 14, 7, 0], blizzard: [0.72, 0.78, 0.87, 10, 13, 18], big: [0.9, 1, 0.93, 0, 5, 3] };
  V.air.tints = function (lay) { var l = air; if (l.storm > 0.05) lay(TINT.storm, l.storm); if (l.fog > 0.05) lay(TINT.fog, l.fog); if (l.heat > 0.05) lay(TINT.heat, l.heat); if (l.blizzard > 0.05) lay(TINT.blizzard, l.blizzard); if (l.rain > 0.05 && l.big > 0.3) lay(TINT.big, l.rain); };
  /* What the land looks like in the light of a bolt, whatever the hour: every leaf of it, and blue. js/70-view.js moves the colors of the hour toward this. */
  V.air.FLASH = [0.68, 0.78, 0.98, 18, 27, 50];
  /* Around the place where it came down it is brighter still, and the bolt itself lies over everything. */
  V.air.light = function () {
    var k = air.now || 0, c = P && P.cx, g, b = air.bolt, n, far; if (!c) return;
    if (air.blizzard > 0.06) {                                                 // snow on snow is only seen because it is brighter than the day it falls through
      n = Math.min(1.6, P.W * P.H / (P.Z * P.Z) / 180000) * (K.calm() ? 0.35 : 1) * air.blizzard; far = 1 - 0.62 * K.sky.dark; c.fillStyle = G.PAL.O; c.globalAlpha = 0.5 * far; fall(Math.round(260 * n), -300, 120, 7, flake); c.fillStyle = G.PAL.w; c.globalAlpha = 0.96 * far; fall(Math.round(760 * n), -390, 96, 7, flake);
      c.globalAlpha = 0.34 * far; fall(Math.round(70 * n), -560, 60, 3, function (i, x, y) { c.fillRect(x, y, size * (18 + i % 7 * 3), size); }); c.globalAlpha = 1;
    }
    if (k < 0.02) return; c.globalCompositeOperation = 'lighter';
    if (b && K.clock.now < b.till + 260 && !K.calm()) for (g = 3; g > 0; g--) { c.fillStyle = 'rgb(' + Math.round(20 * k) + ',' + Math.round(22 * k) + ',' + Math.round(27 * k) + ')'; ring(b.x, b.y, g * 40 * P.Z); }
    c.globalCompositeOperation = 'source-over'; drawBolt();
  };
  function ring(x, y, r) { var h = Math.max(4, size * 4), j, w; for (j = -r * 0.62; j < r * 0.62; j += h) { w = Math.sqrt(Math.max(0, 1 - Math.pow(j / (r * 0.62), 2))) * r; P.cx.fillRect(Math.round(x - w), Math.round(y + j), Math.round(w * 2), h); } }

  /* ================================================================ the clock's little picture (js/90-ui.js): what its sky needs beyond clouds, rain and snow */
  G._.skyDial = function (px, W, H, kind, step, dark) {
    var zone = G.climateOf ? G.climateOf(G.hereTown()).zone : '', i, x, y, c = kind === 'storm' ? '4' : kind === 'blizzard' ? '1' : '2', lit = kind === 'storm' ? '3' : 'w', right = Math.round(W * 0.74);
    if (kind === 'storm' || kind === 'blizzard') {
      px.oval(9, 6, 7, 3, c).oval(15, 5, 6, 3, c).oval(8, 5, 4, 2, lit).oval(14, 4, 3, 1, lit); if (W > 40) px.oval(right, 10, 8, 3, c).oval(right - 5, 8, 5, 3, c).oval(right - 1, 9, 4, 2, lit);
      for (i = 0; i < W / (kind === 'storm' ? 3 : 2); i++) { y = 9 + (i * 5 + step * (kind === 'storm' ? 3 : 1)) % (H - 14); x = kind === 'storm' ? 3 + mod(i * 7 - step, W - 6) : 2 + mod(i * 7 - step * 3, W - 4); px.set(x, y, kind === 'storm' ? 'O' : 'w'); px.set(kind === 'storm' ? x - 1 : x + 1, kind === 'storm' ? y + 1 : y, kind === 'storm' ? 'o' : 'O'); }
      if (kind === 'storm' && step % 12 < 3) { x = Math.round(W * 0.36); y = 9; [[1, 0], [0, 1], [-1, 2], [1, 3], [0, 4], [-1, 5], [-2, 6]].forEach(function (q) { px.rect(x + q[0], y + q[1], 2, 1, 'X'); }); }
    } else if (kind === 'fog') for (i = 0; i < 4; i++) { y = 6 + i * 4; for (x = 0; x < W; x++) if ((x + i * 9 + Math.floor(step / 3) * (i % 2 ? 1 : -1) + 200) % 23 < 16) px.set(x, y, i % 2 ? '1' : 'w').set(x, y + 1, (x + y) % 2 ? '1' : px.get(x, y + 1)); }
    else if (kind === 'heat') for (i = 0; i < 5; i++) { x = 5 + i * Math.floor((W - 8) / 5); for (y = 0; y < 5; y++) px.set(x + ((y + step) % 4 < 2 ? 0 : 1), H - 14 + y, 'x'); }
    else if (kind === 'wind') for (i = 0; i < 4; i++) { y = 6 + i * 4; x = mod(i * 17 + step * 2, W + 14) - 12; px.rect(x, y, 9, 1, 'w').rect(x + 9, y - 1, 2, 1, 'w'); if (i % 2) px.rect(mod(i * 23 + step * 2, W), y + 2, 2, 1, 'i'); }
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
