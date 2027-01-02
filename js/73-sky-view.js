/* Garden of Two — looking up: the sky over a town, as wide as the window.

   js/39-sky.js knows where the stars, the sun and the moon stand and what happens up there; this file draws it. The view tilts up from the town, and there it is: at night the same stars as every night, which
   turn slowly with the hours, the moon as it is today, and below them the town itself, dark, with its real roofs, trees and lit windows, each in the direction where it really stands. Evening and morning have their
   colors, the day has its sun and its clouds, and when it rains, it rains.

   Everything is worked out on a small sheet, one dot for two or three screen pixels (js/70-view.js does the same), and enlarged without smoothing. While the view is closed nothing in here runs.

   Directions are [east, north, up]. A direction r to the right, u up and f forward lands at (mid + r * s, low - u * s) with s = 2R / (1 + f): shapes keep their form that way, and the horizon stays straight.
   G.view.skyView(true | false) opens and closes it; without a word it does whichever is possible. */
(function () {
  'use strict';
  var V = G.view, F = G.sky = { on: false }, P = G.P, PI = Math.PI, TAU = PI * 2, RAD = PI / 180;
  var LETTERS = '"Pixelify Sans", ui-monospace, monospace';

  function paper(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function part(a, b, v) { v = (v - a) / (b - a); return v < 0 ? 0 : v > 1 ? 1 : v; }                // how far v is on the way from a to b
  function soft(a, b, v) { v = part(a, b, v); return v * v * (3 - 2 * v); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function pack(r, g, b) { return (255 << 24 | (b > 255 ? 255 : b < 0 ? 0 : b) << 16 | (g > 255 ? 255 : g < 0 ? 0 : g) << 8 | (r > 255 ? 255 : r < 0 ? 0 : r)) >>> 0; }
  function hex(s) { return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; }
  function town() { return G.town(G.focus); }
  function speed() { return G.game && G.game.speed !== undefined ? G.game.speed : 1; }

  /* ================================================================ the sheet */
  var cv = null, cx = null, W = 1, H = 1, dpr = 1, Z = 2, calm = false;         // the canvas in device pixels, and how many of them make a dot
  var w = 0, h = 0, low = 0, mid = 0, R = 240, sheet = null, sg = null, im = null, px = null, base = null;         // the sheet in dots; low: the row of the horizon, mid: the column we look at
  var cw = 0, ch = 0, cellR = null, cellU = null, cellF = null, cellE = null, cellX = null, cellY = null;          // the sheet in cells of two by two dots: which way each looks, how high, and its direction on the ground
  var az = PI, tilt = 0, clock = 0, frames = 0;                                 // where we look: PI is south; how far up beyond the usual, in dots

  function measure(width, height, ratio, margin) {
    var size = Math.max(1, Math.round(G.clamp(Math.round(Math.sqrt(width * height) / ratio / 560), 2, 6) * ratio)), nw, nh, m;
    if (cv.width !== width || cv.height !== height) { cv.width = width; cv.height = height; }
    W = width; H = height; dpr = ratio; Z = size; nw = Math.ceil(W / Z); nh = Math.ceil(H / Z); nw += nw & 1; nh += nh & 1;
    m = Math.round((W + ((margin.left || 0) - (margin.right || 0)) * dpr) / 2 / Z);
    if (nw === w && nh === h && m === mid && F.tiltFor === tilt) return;
    if (nw !== w || nh !== h) {
      w = nw; h = nh; sheet = paper(w, h); sg = sheet.getContext('2d'); im = sg.createImageData(w, h); px = new Uint32Array(im.data.buffer); base = new Uint32Array(w * h); land.key = '';
      cw = w >> 1; ch = h >> 1; cellR = new Float32Array(cw * ch); cellU = new Float32Array(cw * ch); cellF = new Float32Array(cw * ch); cellE = new Float32Array(cw * ch); cellX = new Float32Array(cw * ch); cellY = new Float32Array(cw * ch);
      R = Math.min(h * 0.76 / 1.25, w / 2 / (2 * Math.tan(17 * RAD)));
    }
    mid = m; low = Math.round(h * 0.76 + tilt); F.tiltFor = tilt; base.age = 0;
    var i = 0, x, y, X, Y, k, f, r, u, n;
    for (y = 0; y < ch; y++) for (x = 0; x < cw; x++, i++) {
      X = (x * 2 + 1 - mid) / R; Y = (low - y * 2 - 1) / R; k = (X * X + Y * Y) / 4; f = (1 - k) / (1 + k); r = X / (1 + k); u = Y / (1 + k); n = Math.sqrt(r * r + f * f) || 1;
      cellR[i] = r; cellU[i] = u; cellF[i] = f; cellX[i] = r / n; cellY[i] = f / n; cellE[i] = Math.pow(part(0, 1.4, Math.asin(G.clamp(u, 0, 1))), 0.74) * (STEPS - 1.01);
    }
  }
  /* Where a direction lies on the sheet, or null when it is behind us. */
  function place(d) { var c = Math.cos(az), s = Math.sin(az), f = d[1] * c + d[0] * s, r = d[0] * c - d[1] * s, k; if (f < -0.6) return null; k = 2 * R / (1 + f); return { x: mid + r * k, y: low - d[2] * k, k: k / 2 / R }; }
  /* And back: the direction under a dot. */
  function under(x, y) { var X = (x - mid) / R, Y = (low - y) / R, k = (X * X + Y * Y) / 4, f = (1 - k) / (1 + k), r = X / (1 + k), c = Math.cos(az), s = Math.sin(az); return [r * c + f * s, f * c - r * s, Y / (1 + k)]; }

  /* ================================================================ the colors of the hours
     From the horizon up, for the side where the sun is and the side across from it. */
  var STEPS = 30, SIDES = 60, table = new Uint32Array(STEPS * SIDES);
  function ramp(s) { return s.split(' ').map(hex); }
  var HOUR = {
    day: [ramp('dcf3f2 c4eaf2 a9e0f1 8ed4ed 73c4e7 5ab0de 479cd3 3b89c7 3179b9'), null],
    gold: [ramp('ffe3a4 ffdaa4 f8d3b0 dfcfc2 b9c7d0 90b8d6 6ca3cf 5590c4 467fb6'), ramp('e8dcd0 d5dada b9d3dc 9ac7dc 7cb6d8 63a3cf 5090c4 437eb6 386da6')],
    sunset: [ramp('ffd886 ffb768 fb9462 ee736a d25a7c a94a87 7d4089 57387f 3b2f6c'), ramp('cb8d9c b67ca2 9c6ca4 815ea0 685098 51428b 3f377b 322d69 272458')],
    dusk: [ramp('e27a5e ba5a71 8e497b 69407e 4d3777 3a2f6a 2d285c 23204e 1a1941'), ramp('604883 54417e 483b78 3d346e 332d63 2a2657 22204b 1b1b40 161635')],
    night: [ramp('43336c 382b61 2f2557 271f4d 201b44 1a173b 161333 12102c 0e0d26'), null],
    dawn: [ramp('ffdf96 ffc68c fcaa8e ee919c d081ae a574b4 7a68ae 585c9f 40508b'), ramp('a88db4 9681b2 8376ae 706ba7 5d609e 4d5592 414b85 364177 2d3868')],
    morning: [ramp('fff1c6 ffe7c2 f4e3ca dae1d8 b6d9e2 92cbe4 74b9de 5da7d4 4b95c8'), ramp('e2eeee cde8ee b0def0 94d1ec 78c0e6 5fade0 4c9ad4 3f88c8 3478ba')],
    rain: [ramp('9ca8b4 909dac 8491a3 788598 6c798d 616d82 566277 4c576c 434d61'), null],
    cloud: [ramp('d2dde1 bfd1da abc4d3 97b6cb 83a7c2 7198b7 618aab 547c9e 486f91'), null],
    snow: [ramp('e8edef dbe3e9 cdd8e1 bfccd9 b0c0d1 a2b3c7 94a6bc 8798b0 7a8ba4'), null],
    murk: [ramp('4a4166 413a5f 393357 322d4f 2b2747 252240 201e39 1c1a33 18172e'), null],                 // clouds at night, lit a little from below
    total: [ramp('f2a45e d07a5f 98586e 654578 43376f 2e2c62 212353 191b45 121537'), null]                   // the sun has gone out: evening all the way around
  };
  var now1 = [], now2 = [];
  function blendInto(out, a, b, k) { for (var i = 0; i < 9; i++) { out[i] = out[i] || [0, 0, 0]; for (var c = 0; c < 3; c++) out[i][c] = mix(a[i][c], b[i][c], k); } }
  function between(a, b, k) { a = HOUR[a]; b = HOUR[b]; blendInto(now1, a[0], b[0], k); blendInto(now2, a[1] || a[0], b[1] || b[0], k); }
  function also(a, k) { if (k > 0.01) { a = HOUR[a]; blendInto(now1, now1, a[0], k); blendInto(now2, now2, a[1] || a[0], k); } }
  var horizon = [0, 0, 0];                                                     // the color just above the hills
  function mixHour(s) {
    var d = s.dark, C = G.C, i, j, k, a, b, q, p, f;
    if (s.eclipse > 0.45 && s.t > 60 && s.t < 300) between('day', 'total', d);
    else if (s.t < 177) { if (d > 0.72) between('dusk', 'night', part(0.72, 1, d)); else if (d > 0.36) between('dawn', 'dusk', part(0.36, 0.72, d)); else if (d > 0) between('morning', 'dawn', part(0, 0.36, d)); else between('morning', 'day', part(C.DAWN, C.DAWN + 46, s.t)); }
    else if (d > 0.72) between('dusk', 'night', part(0.72, 1, d)); else if (d > 0.34) between('sunset', 'dusk', part(0.34, 0.72, d)); else if (d > 0) between('gold', 'sunset', part(0, 0.34, d)); else between('day', 'gold', part(C.DUSK - 46, C.DUSK, s.t));
    k = 1 - soft(0.45, 0.95, d);
    also('cloud', s.gray * k * 0.8); also('snow', s.snow * k * 0.9); also('rain', s.wet * k * 0.92); also('murk', Math.max(s.gray * 0.45, s.wet, s.snow * 0.9) * (1 - k));
    for (k = 0; k < 3; k++) horizon[k] = (now1[0][k] + now2[0][k]) / 2;
    for (j = 0; j < SIDES; j++) for (q = j / (SIDES - 1), i = 0; i < STEPS; i++) {
      p = i / (STEPS - 1) * 8; a = Math.min(7, Math.floor(p)); f = p - a; b = [0, 0, 0];
      for (k = 0; k < 3; k++) b[k] = mix(mix(now2[a][k], now2[a + 1][k], f), mix(now1[a][k], now1[a + 1][k], f), q);
      table[j * STEPS + i] = pack(Math.round(b[0]), Math.round(b[1]), Math.round(b[2]));
    }
  }

  /* ================================================================ the band of dust
     A flat map of it, once around: 640 steps along, 112 across. How bright each spot is, with a dark rift down the middle. */
  var DW = 640, DH = 112, DWIDE = 0.5, dust = null, dustFor = null, DUST = [0, 0, 0, 0, 0, 0, 0];
  function weave(field) {
    var B = field.band, A = field.along, K = field.across, i, j, l, b, x, y, z, c, s, n, m, v, rift, wide, q = 0;
    dust = new Uint8Array(DW * DH); dustFor = field;
    for (j = 0; j < DH; j++) for (i = 0; i < DW; i++, q++) {
      l = i / DW * 4; c = l < 1 ? 1 - l : l < 2 ? 1 - l : l < 3 ? l - 3 : l - 3; s = l < 1 ? l : l < 2 ? 2 - l : l < 3 ? 2 - l : l - 4; n = Math.sqrt(c * c + s * s); c /= n; s /= n;      // the same quick angle as in paintBase()
      b = ((j + 0.5) / DH * 2 - 1) * DWIDE; n = Math.sqrt(1 - b * b); x = n * (c * A[0] + s * K[0]) + b * B[0]; y = n * (c * A[1] + s * K[1]) + b * B[1]; z = n * (c * A[2] + s * K[2]) + b * B[2];
      n = P.soft(x * 5 + 9, y * 5 + 9, z * 5 + 9, 811) - 0.5; m = P.soft(x * 13 + 5, y * 13 + 5, z * 13 + 5, 812) - 0.5; v = P.soft(x * 31 + 3, y * 31 + 3, z * 31 + 3, 813) - 0.5;
      wide = 0.105 + 0.075 * (0.5 + 0.5 * c); rift = b + n * 0.1 + 0.012;                                       // wider and brighter toward one side: that is the middle of it all
      l = Math.exp(-(b + n * 0.09) * (b + n * 0.09) / (2 * wide * wide)) * (0.6 + 0.4 * (0.5 + 0.5 * c)) * (1 + n * 0.9 + m * 0.9 + v * 0.6);
      l *= 1 - 0.78 * Math.exp(-rift * rift / (2 * 0.024 * 0.024)) * part(-0.24, 0.16, m + n * 0.8 + 0.1); l -= 0.09 + Math.abs(b) * 0.12;
      dust[q] = G.clamp(Math.round(l * 255), 0, 255);
    }
  }

  /* First layer: the colors of the hour, and the dust. It is worked out a few times a second; the stars move with every picture. */
  function paintBase(s, m) {
    var i = 0, x, y, o, e, t, q, c = Math.cos(az), n = Math.sin(az), sun = s.over.sun, sr = sun[0] * c - sun[1] * n, sf = sun[1] * c + sun[0] * n, k = Math.sqrt(sr * sr + sf * sf) || 1, night = soft(0.62, 1, s.dark) * (1 - s.veil) * (s.eclipse > 0 ? 0.1 : 1), B, A, K, bb, pp, ll, d, v, L = table;
    sr /= k; sf /= k; mixHour(s);
    if (night > 0.02) {
      if (dustFor !== s.field) weave(s.field);
      B = turnTo(m, s.field.band); A = turnTo(m, s.field.along); K = turnTo(m, s.field.across);
      for (i = 1; i < 7; i++) DUST[i] = [0, 0x070309, 0x0f0812, 0x190f1c, 0x241729, 0x302138, 0x3e2d48][i];                     // blue, green, red: what each step adds
      i = 0; k = night * 7.2 / 255;
    }
    for (y = 0; y < ch; y++) for (x = 0; x < cw; x++, i++) {                   // in flat steps, the way one paints a sky with a broad brush
      o = y * 2 * w + x * 2; e = cellE[i] + 0.5; t = (cellX[i] * sr + cellY[i] * sf + 1) * 0.5; t = t * t * (SIDES - 1.01);
      q = L[(t + 0.5 | 0) * STEPS + (e | 0)]; base[o] = q; base[o + 1] = q; base[o + w] = q; base[o + w + 1] = q;
      if (night <= 0.02) continue;
      bb = cellR[i] * B[0] + cellU[i] * B[1] + cellF[i] * B[2]; if (bb > DWIDE || bb < -DWIDE) continue;
      pp = cellR[i] * A[0] + cellU[i] * A[1] + cellF[i] * A[2]; ll = cellR[i] * K[0] + cellU[i] * K[1] + cellF[i] * K[2]; d = ll / ((pp < 0 ? -pp : pp) + (ll < 0 ? -ll : ll) + 1e-6);
      d = pp >= 0 ? (ll >= 0 ? d : 4 + d) : 2 - d; v = dust[G.clamp((bb / DWIDE * 0.5 + 0.5) * (DH - 1) | 0, 0, DH - 1) * DW + (d * DW / 4 | 0) % DW]; if (!v) continue;
      v = v * k * (cellU[i] < 0.2 ? 0.25 + cellU[i] * 3.75 : 1) + 0.5 | 0; if (v) { q += DUST[v > 6 ? 6 : v]; base[o] = q; base[o + 1] = q; base[o + w] = q; base[o + w + 1] = q; }
    }
  }
  /* A direction among the stars, as right, up and forward from where we look. */
  function turnTo(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function facing(o) { var c = Math.cos(az), s = Math.sin(az), m = o.m; return [m[0] * c - m[3] * s, m[1] * c - m[4] * s, m[2] * c - m[5] * s, m[6], m[7], m[8], m[3] * c + m[0] * s, m[4] * c + m[1] * s, m[5] * c + m[2] * s]; }

  /* ================================================================ stars */
  var HUE = ['fff6dc', 'cfe6ff', 'ffe08a', 'ffb870', 'ff8f7a', 'e3b8f2'].map(hex), SHINE = [1, 0.95, 0.88, 0.7, 0.5, 0.34];
  var faint = null, faintFor = null, FAINT = 2600;
  /* The ones nobody ever counts: most of them in the band. They belong to no picture, so only this file knows them. */
  function scatter(field) {
    var r = G.seeded(field.seed ^ 0x51c3), i, a, b, c, s, k, B = field.band, A = field.along, K = field.across, x, y, z;
    faint = new Float32Array(FAINT * 4); faintFor = field;
    for (i = 0; i < FAINT; i++) {
      if (r() < 0.7) { a = r() * TAU; b = (r() + r() + r() - 1.5) * 0.3; c = Math.cos(b); s = Math.sin(b); k = [Math.cos(a) * c, Math.sin(a) * c, s]; x = k[0] * A[0] + k[1] * K[0] + s * B[0]; y = k[0] * A[1] + k[1] * K[1] + s * B[1]; z = k[1] * K[2] + s * B[2]; }
      else { z = r() * 2 - 1; a = r() * TAU; c = Math.sqrt(1 - z * z); x = c * Math.cos(a); y = c * Math.sin(a); }
      faint[i * 4] = x; faint[i * 4 + 1] = y; faint[i * 4 + 2] = z; faint[i * 4 + 3] = 0.12 + r() * 0.26;
    }
  }
  /* Light laid over whatever is there: k of it. */
  function light(x, y, c, k) {
    if (x < 0 || y < 0 || x >= w || y >= h || k <= 0) return; if (k > 1) k = 1;
    var o = y * w + x, v = px[o], r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; px[o] = (255 << 24 | (b + (c[2] - b) * k) << 16 | (g + (c[1] - g) * k) << 8 | (r + (c[0] - r) * k)) >>> 0;
  }
  function glowing(x, y, c, k) { if (x < 0 || y < 0 || x >= w || y >= h || k <= 0) return; var o = y * w + x, v = px[o]; px[o] = pack((v & 255) + c[0] * k | 0, (v >> 8 & 255) + c[1] * k | 0, (v >> 16 & 255) + c[2] * k | 0); }      // added, for halos
  var seenAt = null;                                                           // where every star stood in the last picture, for the lines and for the pointer
  function drawStars(s, m) {
    var S = s.field, n = S.n, X = S.x, Y = S.y, Z1 = S.z, i, x, y, f, r, u, k, a, c, q, d = s.dark * (1 - s.veil * 0.9), tw, now = clock / 1000;
    if (!seenAt || seenAt.length !== n * 2) seenAt = new Float32Array(n * 2);
    seenAt.fill(-999);
    if (d < 0.34 && !F.want) return;
    if (faintFor !== S) scatter(S);
    if (d > 0.8) for (i = 0; i < FAINT * 4; i += 4) {
      u = m[3] * faint[i] + m[4] * faint[i + 1] + m[5] * faint[i + 2]; if (u < 0.03) continue;
      f = m[6] * faint[i] + m[7] * faint[i + 1] + m[8] * faint[i + 2]; if (f < -0.5) continue;
      k = 2 * R / (1 + f); x = mid + (m[0] * faint[i] + m[1] * faint[i + 1] + m[2] * faint[i + 2]) * k; y = low - u * k; if (x < 0 || y < 0 || x >= w) continue;
      light(x | 0, y | 0, HUE[i % 24 < 16 ? 1 : 5], faint[i + 3] * (d - 0.8) * 5 * (u < 0.2 ? u * 5 : 1) * (1 - s.moonlight * 0.6));
    }
    for (i = n - 1; i >= 0; i--) {
      u = m[3] * X[i] + m[4] * Y[i] + m[5] * Z1[i]; if (u < -0.05) continue;
      f = m[6] * X[i] + m[7] * Y[i] + m[8] * Z1[i]; if (f < -0.55) continue;
      k = 2 * R / (1 + f); x = Math.floor(mid + (m[0] * X[i] + m[1] * Y[i] + m[2] * Z1[i]) * k); y = Math.floor(low - u * k); seenAt[i * 2] = x; seenAt[i * 2 + 1] = y;
      if (x < -2 || y < -2 || x > w + 1 || u < 0.01) continue;
      q = S.mag[i]; a = (d - 0.36 - q * 0.1 - (i % 17) * 0.008) * 5; if (a <= 0) continue;                    // the brightest come out first
      if (a > 1) a = 1; if (u < 0.16) a *= 0.15 + u * 5.3; if (q > 3) a *= 1 - s.moonlight * 0.5; c = HUE[S.hue[i]];
      tw = calm ? 0 : Math.sin(now * (2.1 + (i % 7) * 0.55) + i * 1.7) * (u < 0.3 ? 0.3 : 0.16);
      if (q > 1) { light(x, y, c, a * (SHINE[q] + tw * 0.5)); if (q === 2 && u > 0.05) { light(x + 1, y, c, a * 0.22); light(x, y + 1, c, a * 0.22); } continue; }
      light(x, y, c, a); r = q === 0 ? 0.72 + tw : 0.42 + tw; light(x + 1, y, c, a * r); light(x - 1, y, c, a * r); light(x, y + 1, c, a * r); light(x, y - 1, c, a * r);
      if (q === 0) { r = 0.3 + tw * 1.2; light(x + 2, y, c, a * r); light(x - 2, y, c, a * r); light(x, y + 2, c, a * r); light(x, y - 2, c, a * r); light(x + 1, y + 1, c, a * 0.2); light(x - 1, y - 1, c, a * 0.2); light(x + 1, y - 1, c, a * 0.2); light(x - 1, y + 1, c, a * 0.2); if (r > 0.42) { light(x + 3, y, c, a * 0.2); light(x - 3, y, c, a * 0.2); light(x, y + 3, c, a * 0.2); light(x, y - 3, c, a * 0.2); } }
    }
  }

  /* ================================================================ the moon and the sun */
  var SEAS = [[-0.34, -0.32, 0.36], [0.08, -0.46, 0.24], [0.4, -0.18, 0.24], [0.3, 0.1, 0.17], [-0.5, 0.16, 0.24], [-0.16, 0.12, 0.16], [0.52, 0.2, 0.12]], CRATER = [[0.02, 0.66, 0.13], [-0.4, 0.55, 0.07], [0.36, 0.52, 0.06], [-0.05, 0.3, 0.05]];
  var MOON = ['fdf8e8', 'e9e6dc', 'c9cad0', 'a9adbd'].map(hex), RUST = ['f0a06a', 'cf6a4c', 'a8443f', '7c2f3c'].map(hex);
  function faceOfMoon(u, v, i, j) {                                            // how light a spot is: 0 bright to 3
    var k = 0, n, q, e = G.hash(i, j, 44) * 0.09;
    for (n = 0; n < SEAS.length; n++) { q = SEAS[n]; if ((u - q[0]) * (u - q[0]) + (v - q[1]) * (v - q[1]) < (q[2] + e) * (q[2] + e)) k = 2; }
    for (n = 0; n < CRATER.length; n++) { q = CRATER[n]; q = ((u - q[0]) * (u - q[0]) + (v - q[1]) * (v - q[1])) / q[2] / q[2]; if (q < 1) k = q < 0.4 ? 1 : 0; else if (q < 1.9 && k < 2) k = 1; }
    if (k < 2 && u * u + v * v > 0.8) k = 1; return k;
  }
  function moonSize() { return Math.round(G.clamp(R / 17, 9, 19)); }
  function drawMoon(s) {
    var o = s.over, q = place(o.moon), r = moonSize(), p = s.phase, i, j, u, v, d, c = Math.cos(TAU * p), a, ex, ey, x, y, lit, day = 1 - soft(0.3, 0.75, s.dark), glow, t, e, k, col, red = s.red, side;
    s.moonAt = null; if (!q || o.moon[2] < -0.09 || (p > 0.965 || p < 0.035) || s.eclipse > 0.02) return;
    t = place([o.moon[0] + o.west[0] * 0.04, o.moon[1] + o.west[1] * 0.04, o.moon[2] + o.west[2] * 0.04]) || { x: q.x + 1, y: q.y }; /* a step that way, and no more: farther off it may lie behind whoever is looking */ ex = t.x - q.x; ey = t.y - q.y; d = Math.sqrt(ex * ex + ey * ey) || 1; ex /= d; ey /= d;         // toward the evening: there the sun has gone
    x = Math.round(q.x); y = Math.round(q.y); a = (1 - s.veil * 0.85) * (o.moon[2] < 0.05 ? part(-0.09, 0.05, o.moon[2]) : 1); s.moonAt = { x: x, y: y, r: r }; if (x < -60 || x > w + 60) return;
    glow = (0.5 - 0.5 * c) * (1 - day) * a * (1 - red * 0.7);
    if (glow > 0.05) for (j = -44; j <= 44; j++) for (i = -44; i <= 44; i++) {                                 // three rings of light in the haze
      d = Math.sqrt(i * i + j * j); if (d > 44 || d < r) continue; k = d < r + 4 ? 0.8 : d < r + 11 ? 0.45 : d < r + 20 ? 0.2 : 0; if (!k) continue; glowing(x + i, y + j, red > 0.4 ? [30, 9, 8] : [22, 20, 30], glow * k);
    }
    for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) {
      d = (i * i + j * j) / (r + 0.35) / (r + 0.35); if (d > 1) continue; u = i / r; v = j / r;
      side = u * ex + v * ey; e = -u * ey + v * ex; lit = p <= 0.5 ? side > c * Math.sqrt(Math.max(0, 1 - e * e)) - 0.04 : side < -c * Math.sqrt(Math.max(0, 1 - e * e)) + 0.04;
      k = faceOfMoon(u, v, i, j);
      if (!lit) { if (day < 0.5) glowing(x + i, y + j, [17, 17, 28], a * (1 - day * 2) * (k > 1 ? 0.6 : 1)); continue; }
      col = MOON[k]; t = a * (1 - day * 0.42);
      if (red > 0) { e = (s.redOut ? side : -side) * 0.5 + 0.5; e = red >= 1 ? 1 : part(e - 0.16, e + 0.16, red); if (e > 0) { col = [mix(col[0], RUST[k][0], e), mix(col[1], RUST[k][1], e), mix(col[2], RUST[k][2], e)]; if (e < 1) t *= 1 - 0.55 * Math.sin(e * PI); } }
      light(x + i, y + j, col, t);
    }
  }
  function disc(x, y, r, c, k, rings) {                                        /* rings: weaker in two steps toward its edge */ for (var j = -Math.ceil(r); j <= r; j++) for (var i = -Math.ceil(r); i <= r; i++) { var d = Math.sqrt(i * i + j * j); if (d > r + 0.3) continue; if (k === true) { if (x + i >= 0 && y + j >= 0 && x + i < w && y + j < h) px[(y + j) * w + x + i] = c; } else glowing(x + i, y + j, c, rings ? k * (d < r * 0.5 ? 1 : d < r * 0.76 ? 0.6 : 0.28) : k); } }
  var CORONA = null;
  function rays() {                                                            // the white fire around a sun that has gone out: long at the sides, short above and below
    var r = G.seeded(415), n = 56, list = [], i, a, l; CORONA = [];
    for (i = 0; i < n; i++) { a = i / n * TAU + r() * 0.08; l = (0.6 + 0.4 * r()) * (1 + 1.25 * Math.pow(Math.abs(Math.cos(a - 0.35)), 3)); list.push([a, l]); }
    CORONA = list;
  }
  function drawSun(s) {
    var o = s.over, q = place(o.sun), r = moonSize(), x, y, a = o.sun[2], hi = soft(0.02, 0.5, a), veil = Math.max(s.gray * 0.5, s.wet, s.snow * 0.85), c1, c2, i, j, d, k, v, t, ex, ey, cov = s.eclipse, l, n; s.sunAt = null;
    if (!q || a < -0.12) return; x = Math.round(q.x); y = Math.round(q.y); if (x < -120 || x > w + 120) return; s.sunAt = { x: x, y: y, r: r };
    k = (1 - veil) * (1 - cov * 0.92) * (1 - s.dark * (cov > 0.4 ? 0 : 0.6)); c1 = [mix(255, 255, hi), mix(176, 244, hi), mix(96, 206, hi)]; c2 = [mix(120, 60, hi), mix(52, 56, hi), mix(14, 34, hi)];
    if (k > 0.04) { disc(x, y, r * 5.6, c2, 0.24 * k, true); disc(x, y, r * 3.6, c2, 0.32 * k, true); disc(x, y, r * 2.2, c2, 0.5 * k, true); disc(x, y, r + 3, c2, 0.4 * k); for (j = -r - 3; j <= r + 3; j++) for (i = -r - 3; i <= r + 3; i++) if (i * i + j * j <= (r + 2.6) * (r + 2.6)) light(x + i, y + j, c1, 0.5 * k); }
    if (veil < 0.8) for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) { d = Math.sqrt(i * i + j * j); if (d > r + 0.3) continue; light(x + i, y + j, d > r - 1.2 ? c1 : [255, mix(214, 252, hi), mix(130, 232, hi)], 1 - veil * 0.9); }
    if (cov <= 0.001) return;
    /* the moon comes over it, from the side it has been catching up from */
    t = place([o.moon[0], o.moon[1], o.moon[2]]) || q; v = o.eclipse; ex = t.x - q.x; ey = t.y - q.y; d = Math.sqrt(ex * ex + ey * ey); if (d < 0.01) { ex = 1; ey = 0; } else { ex /= d; ey /= d; } d = Math.abs(v) * (r * 2 + 2); ex *= d; ey *= d;
    if (cov > 0.93) {
      if (!CORONA) rays(); k = part(0.93, 1, cov) * (1 - veil * 0.9);
      disc(x, y, r * 6.5, [16, 16, 30], k * 0.6, true); disc(x, y, r * 3.4, [34, 34, 48], k * 0.6, true); disc(x, y, r * 2, [70, 70, 84], k * 0.7, true);
      for (n = 0; n < CORONA.length; n++) for (l = r; l < r * (1.6 + 1.7 * CORONA[n][1]); l += 0.7) { t = (l - r) / (r * (0.6 + 1.7 * CORONA[n][1])); glowing(Math.round(x + Math.cos(CORONA[n][0]) * l), Math.round(y + Math.sin(CORONA[n][0]) * l), [150, 150, 164], k * (1 - t) * (1 - t) * (0.75 + 0.25 * Math.sin(clock / 460 + n))); }
    }
    for (j = -r - 1; j <= r + 1; j++) for (i = -r - 1; i <= r + 1; i++) {      // where the dark disc covers the bright one, the sky behind it is as dark as the sky gets
      d = Math.sqrt(i * i + j * j); if (d > r + 1.1) continue; l = Math.round(x + ex + i); n = Math.round(y + ey + j); if (l < 0 || n < 0 || l >= w || n >= h) continue;
      t = Math.sqrt((l - x) * (l - x) + (n - y) * (n - y)); if (t <= r + 0.6 || cov > 0.93) { t = base[n * w + l]; k = cov > 0.93 ? part(0.9, 0.97, cov) : 0; light(l, n, [mix((t & 255) * 0.62, 14, k), mix((t >> 8 & 255) * 0.62, 11, k), mix((t >> 16 & 255) * 0.72, 32, k)], cov > 0.93 ? Math.max(k, t <= r + 0.6 ? 1 : 0) : 1); }
    }
    if (cov > 0.955 && cov < 0.9999 && Math.abs(v) > 0.001) {                    // one last bead of light, or the first
      d = Math.sqrt(ex * ex + ey * ey) || 1; i = Math.round(x - ex / d * r); j = Math.round(y - ey / d * r); k = 1 - part(0.955, 1, cov) * 0.4;
      disc(i, j, 9, [90, 84, 60], 0.6 * k, true); disc(i, j, 4, [150, 140, 100], k); for (n = 1; n < 16; n++) { t = (1 - n / 16) * k; light(i + n, j, [255, 250, 224], t); light(i - n, j, [255, 250, 224], t); light(i, j + n, [255, 250, 224], t); light(i, j - n, [255, 250, 224], t); }
      disc(i, j, 2, pack(255, 252, 236), true);
    }
  }

  /* A rainbow stands across from the sun, 42 degrees around the shadow of one's own head, with a pale second one outside of it. Which dots belong to it is worked out when we turn or the sun has moved. */
  var BOW = ['d8473f', 'ee7d28', 'fdb53b', 'c6e36c', '7bd5b5', '4b96d4', '7a4b9d'].map(hex), arc = { key: '', at: null, ink: null, n: 0 };
  function drawBow(s) {
    var k = V.air ? V.air.state.bow * (1 - s.dark * 3) : 0, sun = s.over.sun, key, i, x, y, d, a; if (k < 0.03 || sun[2] < 0.01) return; key = [az.toFixed(3), tilt, s.tick >> 1, w, h].join();
    if (arc.key !== key) {
      arc.key = key; arc.n = 0; if (!arc.at || arc.at.length < w * h) { arc.at = new Int32Array(w * h); arc.ink = new Uint8Array(w * h); }
      for (y = 0; y < Math.min(h, low + 4); y++) for (x = 0; x < w; x++) { d = under(x, y); a = Math.acos(G.clamp(-(d[0] * sun[0] + d[1] * sun[1] + d[2] * sun[2]), -1, 1)) / RAD; i = a > 38.6 && a < 43.5 ? Math.floor((43.5 - a) / 0.7) : a > 51 && a < 55.2 ? 10 + Math.floor((a - 51) / 0.6) : -1; if (i >= 0) { arc.at[arc.n] = y * w + x; arc.ink[arc.n++] = i; } }
    }
    for (i = 0; i < arc.n; i++) { d = arc.ink[i]; light(arc.at[i] % w, arc.at[i] / w | 0, BOW[d > 9 ? d - 10 : d], k * (d > 9 ? 0.15 : 0.44)); }
  }

  /* ================================================================ what comes once in a long while */
  var TAIL = [['fff6dc', 'bfe3f2', '8a86d8'], ['fff3cf', 'ffb58a', '9a5aa6'], ['f4ffe2', '8fe0c0', '3f97d4']].map(function (l) { return l.map(hex); });
  function drawComet(s) {
    var n = s.sky.comet, c, sun, q, t, d, i, u, v, L, wide, ex, ey, a, g, k, x, y, col, fan, now = clock / 1000; s.cometAt = null;
    if (!n || s.dark < 0.4 || !(c = G.cometOver(s.town, s.tick)) || c[2] < -0.03 || !(q = place(c))) return;
    sun = s.over.sun; d = c[0] * sun[0] + c[1] * sun[1] + c[2] * sun[2]; a = [c[0] * d - sun[0], c[1] * d - sun[1], c[2] * d - sun[2]]; d = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;      // the tail always points away from the sun
    t = place([c[0] + a[0] / d * 0.04, c[1] + a[1] / d * 0.04, c[2] + a[2] / d * 0.04]); if (!t) return; ex = t.x - q.x; ey = t.y - q.y; d = Math.sqrt(ex * ex + ey * ey) || 1; ex /= d; ey /= d;
    g = 0.42 + 0.58 * n.grow; fan = n.event.fan; k = part(0.4, 0.8, s.dark) * (1 - s.veil * 0.85); L = (34 + 96 * g) * R / 240; wide = L * [0.11, 0.2, 0.15][fan]; col = TAIL[n.event.hue]; x = Math.round(q.x); y = Math.round(q.y); s.cometAt = { x: x, y: y };
    /* a veil that opens and pales away from the head, in steps, with threads that run along it: every dot asks how far along and how far out it lies */
    a = [0, 0.1, -0.22][fan] * L; d = Math.ceil(L + wide + Math.abs(a)); for (t = -d; t <= d; t++) for (i = -d; i <= d; i++) {
      u = (i * ex + t * ey) / L; if (u < 0 || u >= 1) continue; v = (t * ex - i * ey - a * u * u) / (wide * (0.12 + u)); if (v < -1 || v > 1) continue;
      v = (1 - v * v) * (1 - u) * (1 - u * 0.4) * (0.88 + 0.12 * Math.sin(v * 14 + fan)); v = v > 0.62 ? 0.9 : v > 0.4 ? 0.62 : v > 0.22 ? 0.4 : v > 0.07 ? 0.2 : 0; if (v) light(x + i, y + t, u < 0.28 ? col[0] : u < 0.62 ? col[1] : col[2], v * g * k);
    }
    for (i = 0; i < 26; i++) { u = mod(G.hash(i, 1, 9) + (calm ? 0 : now * 0.05 * (1 + G.hash(i, 2, 9))), 1); v = (G.hash(i, 3, 9) - 0.5) * 1.6 * wide * (0.1 + u) + [0, 0.1, -0.22][fan] * u * u * L; light(Math.round(q.x + ex * u * L - ey * v), Math.round(q.y + ey * u * L + ex * v), col[0], (1 - u) * g * k); }
    for (i = 0; i < L * 1.12; i++) { u = i / L / 1.12; t = 0.06 * i; a = (1 - u) * 0.5 * k * g; light(Math.round(q.x + ex * i + ey * t), Math.round(q.y + ey * i - ex * t), col[1], (i + Math.floor(now * 9)) % 7 < 5 ? a : a * 0.3); }      // and a thin straight one beside it
    disc(x, y, 9, [44, 44, 50], k * g, true); disc(x, y, 5, [90, 88, 84], k * g); disc(x, y, 2, [255, 255, 255], k); if (!calm && g > 0.6) { a = 0.4 + 0.2 * Math.sin(now * 3); for (i = 3; i < 6; i++) { light(x + i, y, col[0], a); light(x - i, y, col[0], a); light(x, y + i, col[0], a); light(x, y - i, col[0], a); } }
  }

  /* Curtains of light, in the north for those who live in the north. */
  var GREEN = ['d3f7a0', '86ee9a', '4fdc9c', '2fae9e', '5a62b8', 'b056a6'].map(hex);
  function drawLights(s) {
    var south = s.over.lat < 0, x, n, a, ca, v, y0, tall, y, k, u, now = clock / 1000, q, c, f, on = (F.lit = mix(F.lit || 0, s.sky.lights ? 1 : 0, 0.03)) * part(0.6, 0.95, s.dark) * (1 - s.veil); if (on < 0.02) return;
    for (x = 0; x < w; x++) {
      a = az + 2 * Math.atan((x - mid) / (2 * R)); ca = Math.cos(a) * (south ? -1 : 1); if (ca < 0.1) continue; a = Math.sin(a); f = soft(0.1, 0.6, ca);
      for (n = 0; n < 3; n++) {
        v = Math.sin(a * (5 + n * 2.3) + now * (0.11 + n * 0.03) + n * 2.1) + 0.5 * Math.sin(a * 13 - now * 0.23 + n) + 0.22 * Math.sin(a * 41 + now * 0.7 + n * 4);
        k = (0.55 + 0.45 * Math.sin(a * (3.1 + n) - now * 0.17 + n * 1.3)) * f * on * [0.95, 0.7, 0.5][n]; k *= 0.74 + 0.26 * Math.sin(a * 190 + Math.sin(a * 23 + now * 0.4) * 5 + now * (1.1 + n));
        if (k < 0.05) continue; y0 = low - R * (0.3 + n * 0.21) + v * R * 0.06; tall = R * (0.3 + 0.16 * Math.sin(a * 17 + now * 0.5 + n) + 0.1 * Math.sin(a * 60 - now)) * (0.75 + n * 0.2);
        for (y = Math.round(y0 + 5), q = Math.round(y0 - tall); y > q; y--) { u = (y0 - y) / tall; c = u < 0 ? 0.6 : 0.85 + u * 5.2; f = u < 0 ? (1 + u * tall / 6) * 0.7 : u < 0.06 ? 0.7 + u * 5 : (1 - u) * (1 - u) * 0.92 + 0.1 * (1 - u); if (y >= 0 && y < h) light(x, y, GREEN[Math.min(5, c | 0)], k * f * 0.86); }
        f = soft(0.1, 0.6, ca);
      }
    }
  }

  /* Falling stars: now and then one, on some nights out of one corner of the sky, more than one can count. */
  var falling = [], nextFall = 4000;
  function drawFalls(s, dt) {
    var i, q, a, d, v, k, c, n, rate = s.sky.shower ? (s.sky.shower > 0.9 ? 260 : 900 / (0.35 + s.sky.shower)) : 9500, from = s.sky.shower ? G.showerOver(s.town, s.tick) : null, x, y;
    if (s.dark > 0.75 && s.veil < 0.6 && (nextFall -= dt) < 0 && falling.length < 14) {
      nextFall = rate * (0.3 + Math.random() * 1.4); x = Math.random() * w; y = Math.random() * low * 0.72; a = PI * (0.16 + Math.random() * 0.68);
      if (from && (q = place(from))) a = Math.atan2(y - q.y, x - q.x); else if (from) a = PI / 2 + (Math.random() - 0.5) * 0.7;
      v = (150 + Math.random() * 170) * R / 240; falling.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, ms: 320 + Math.random() * 620, k: 0.55 + Math.random() * 0.45, c: Math.random() < 0.2 ? 2 : Math.random() < 0.3 ? 1 : 0 }); if (falling[falling.length - 1].k > 0.9) s.cheer = F.cheer = clock;
    }
    for (i = falling.length - 1; i >= 0; i--) {
      q = falling[i]; q.t += dt; if (q.t > q.ms + 260) { falling.splice(i, 1); continue; }
      d = Math.min(q.t, q.ms) / 1000; c = HUE[q.c]; k = q.k * (1 - s.veil) * (q.t > q.ms ? 1 - (q.t - q.ms) / 260 : 1); n = Math.round(Math.min(d, 0.15) * Math.sqrt(q.vx * q.vx + q.vy * q.vy)); v = Math.sqrt(q.vx * q.vx + q.vy * q.vy);
      for (a = 0; a <= n; a++) { x = Math.round(q.x + q.vx * d - q.vx / v * a); y = Math.round(q.y + q.vy * d - q.vy / v * a); light(x, y, a < 3 ? HUE[0] : c, k * Math.pow(1 - a / (n + 1), 1.4)); if (a < 5 && q.k > 0.8) light(x, y + 1, c, k * 0.4 * (1 - a / 5)); }
    }
  }

  /* ================================================================ clouds */
  var SHAPES = null, pack4 = [0, 0, 0, 0], flock = [];
  var CLOUD = { day: ['86aacb', 'b4d0e5', 'e2eff6', 'ffffff'], gold: ['a8899c', 'deb39e', 'fbdcb0', 'fff5d6'], sunset: ['573a75', '9c4c7f', 'ea7a6d', 'ffcf8c'], dusk: ['2a2150', '423063', '6c4476', 'a0607e'], night: ['15122e', '1f1a3b', '2c254d', '3d3464'], dawn: ['544272', '93628f', 'dd8d93', 'ffd2a4'], rain: ['49546a', '5e6a80', '788598', '929eae'], snow: ['8693a8', '9dacbf', 'bac7d5', 'd9e2ea'], murk: ['100e24', '18152f', '221d3e', '2d274c'], total: ['2a2350', '4a3560', '8a5468', 'd08a68'] };
  Object.keys(CLOUD).forEach(function (k) { CLOUD[k] = CLOUD[k].map(hex); });
  function makeClouds() {
    var r = G.seeded(2077), n, i, j, k, x, y, W1, H1, d, b, blobs, best, top, nx, ny, v, bw, line, tall, lean, high;
    SHAPES = [];
    for (n = 0; n < 12; n++) {
      if (n > 8) {                                                             // long thin ones, for the evening
        W1 = 90 + Math.round(r() * 70); H1 = 9 + Math.round(r() * 5); d = new Uint8Array(W1 * H1);
        for (j = 1; j < H1 - 1; j++) { line = 0.5 + 0.5 * Math.sin(j * 1.9 + n); x = Math.round(W1 * (0.5 - (0.18 + 0.3 * line))) + Math.round((r() - 0.5) * 14); y = Math.round(W1 * (0.5 + (0.18 + 0.3 * line))) + Math.round((r() - 0.5) * 18); for (i = Math.max(1, x); i < Math.min(W1 - 1, y); i++) { k = Math.min(i - x, y - i); if (k < 3 + (j % 3) * 2 && j % 2) continue; d[j * W1 + i] = j < H1 * 0.35 ? 4 : j < H1 * 0.6 ? 3 : 2; } }
        SHAPES.push({ w: W1, h: H1, d: d, thin: true }); continue;
      }
      bw = [30, 40, 52, 64, 78, 92, 108, 124, 140][n]; tall = bw * (0.27 + 0.1 * r()); b = 6 + n; blobs = [];                  // a heap of small round heads on a flat floor, highest a little off the middle
      lean = 0.4 + 0.2 * r();
      for (i = 0; i < b * 2; i++) { v = i < b ? (i + 0.5) / b : r(); k = v < lean ? v / lean / 2 : 0.5 + (v - lean) / (1 - lean) / 2; line = Math.pow(Math.sin(k * PI), 0.75); k = bw * (0.052 + 0.058 * line) * (0.75 + 0.5 * r()); blobs.push([bw * (0.05 + 0.9 * v) + (r() - 0.5) * 3, i < b ? -tall * line * (0.5 + 0.42 * r()) : -tall * line * r() * 0.55, k]); }
      for (i = 0; i < 5; i++) blobs.push([bw * (0.18 + 0.16 * i), -tall * 0.12, bw * 0.13]);
      top = 0; blobs.forEach(function (q) { top = Math.max(top, q[2] - q[1]); }); H1 = Math.ceil(top) + 5; W1 = bw + 24; d = new Uint8Array(W1 * H1); high = [];
      for (y = 0; y < H1; y++) for (x = 0; x < W1; x++) {
        best = -1; for (i = 0; i < blobs.length; i++) { nx = (x - 12 - blobs[i][0]) / blobs[i][2]; ny = (y - H1 + 5 - blobs[i][1]) / blobs[i][2]; v = 1 - nx * nx - ny * ny; if (v > 0 && v + blobs[i][1] * -0.004 > best) { best = v; k = -0.42 * nx - 0.62 * ny + 0.3 * Math.sqrt(v); } }
        if (best < 0) continue; if (high[x] === undefined) high[x] = y; j = H1 - 1 - y; line = 1 + Math.round(1.5 + Math.sin(x * 0.23 + n) + G.hash(x >> 2, n, 8) * 1.3); if (j < line) continue;      // nearly flat below
        k = k * 0.62 + 0.44 - (y - high[x]) / (tall + 6) * 0.72 - x / W1 * 0.16; if (j < line + 2) k = -1; else if (j < line + 5) k = Math.min(k, 0.1); d[y * W1 + x] = k > 0.5 ? 4 : k > 0.22 ? 3 : k > -0.06 ? 2 : 1;
      }
      SHAPES.push({ w: W1, h: H1, d: d });
    }
    for (i = 0; i < 58; i++) flock.push({ a: i * 2.39996 + r() * 0.5, up: i < 7 ? [0.3, 0.13, 0.52, 0.1, 0.22, 0.15, 0.4][i] : 0.1 + r() * 0.95, n: i < 7 ? [4, 9, 6, 10, 2, 11, 5][i] : i > 33 ? 4 + Math.floor(r() * 5) : Math.floor(r() * 9), v: 0.6 + r() * 0.8, k: 0 });
  }
  function cloudPaint(s) {
    var d = s.dark, a, b, k, j, c, q; function pair(x, y, f) { a = CLOUD[x]; b = CLOUD[y]; k = f; }
    if (s.eclipse > 0.45 && s.t > 60 && s.t < 300) pair('day', 'total', d); else if (s.t < 177) { if (d > 0.7) pair('dusk', 'night', part(0.7, 1, d)); else if (d > 0.36) pair('dawn', 'dusk', part(0.36, 0.7, d)); else if (d > 0) pair('gold', 'dawn', part(0, 0.36, d)); else pair('gold', 'day', part(25, 60, s.t)); }
    else if (d > 0.72) pair('dusk', 'night', part(0.72, 1, d)); else if (d > 0.34) pair('sunset', 'dusk', part(0.34, 0.72, d)); else if (d > 0) pair('gold', 'sunset', part(0, 0.34, d)); else pair('day', 'gold', part(G.C.DUSK - 46, G.C.DUSK, s.t));
    for (j = 0; j < 4; j++) { c = [0, 1, 2].map(function (i) { return mix(a[j][i], b[j][i], k); }); q = 1 - soft(0.45, 0.95, d); [['rain', s.wet * q], ['snow', s.snow * q], ['murk', Math.max(s.wet, s.snow, s.gray * 0.5) * (1 - q)]].forEach(function (m) { c = c.map(function (v, i) { return mix(v, CLOUD[m[0]][j][i], m[1]); }); }); if (d > 0.7 && s.moonlight) c = c.map(function (v, i) { return v + [16, 17, 26][i] * s.moonlight * (j / 3) * (1 - s.wet); }); pack4[j] = c; }
  }
  function drawClouds(s, dt) {
    var i, c, q, m, x, y, k, want = 7 + s.gray * 27 + Math.max(s.wet, s.snow) * 24, n, o, a, b, t, col; if (!SHAPES) makeClouds(); cloudPaint(s);
    for (i = flock.length - 1; i >= 0; i--) {
      c = flock[i]; c.a += dt * 0.0000075 * c.v * (1 + (s.wet || 0)); k = want - i > 0.4 ? 1 : 0; c.k += (k - c.k) * Math.min(1, dt / 1500); if (c.k < 0.03) continue;
      q = [Math.sin(c.a) * Math.cos(c.up), Math.cos(c.a) * Math.cos(c.up), Math.sin(c.up)]; q = place(q); if (!q || q.k > 1.6) continue; m = SHAPES[c.up < 0.17 && s.gray < 0.6 ? 9 + i % 3 : c.n]; if (m.thin && s.wet > 0.5) m = SHAPES[(i * 5) % 9];
      x = Math.round(q.x - m.w / 2); y = Math.round(q.y - m.h / 2); if (x > w || x + m.w < 0 || y > h || y + m.h < 0) continue; k = c.k * (m.thin ? 0.72 : s.wet > 0.4 || s.snow > 0.4 ? 0.82 : 0.96);
      for (b = Math.max(0, -y); b < m.h && y + b < h; b++) for (a = Math.max(0, -x), n = Math.min(m.w, w - x); a < n; a++) { t = m.d[b * m.w + a]; if (!t) continue; col = pack4[t - 1]; light(x + a, y + b, col, k); }
    }
  }

  /* ================================================================ the town below
     Its real houses, trees and towers, in the directions where they stand, seen from a rise at the edge of town. All the way around on one long strip, which only moves sideways when we turn. */
  var land = { water: null, key: '', at: 0, w: 1, up: 112, down: 90, parts: null, shown: null, glow: null, toneKey: '', glowKey: '', tops: null, homes: [], fires: [], items: [], town: null };
  var TREES = { oak: 1, pine: 1, appletree: 1, figtree: 1, hazel: 1, rubbertree: 1, oldtree: 1 }, LOW = { field: 1, pen: 1, leaf_bed: 1, story_circle: 1, bridge: 1, water_channel: 1, campfire: 1, stock: 1, road: 1, fish_trap: 1 };
  var DARK = ['MMN2', 'GGP2', 'ggg2', 'PPP2', '3332', 'mmmm', 'llll', '5554', 'ffVf', 'MMN2', 'OOOO', 'RRR2', 'gggg', 'llll'], PLAIN = ['GGM1', 'LLQ1', 'NNN1', 'QQQ1', 'ZZZ1', 'nnnn', 'mmmm', '3331', 'ggWg', 'GGM1', '1111', 'PPP1', 'hhhh', 'mmmm'];
  function reach(d) { return G.clamp(R * 1.05 / d, 4, 33); }                    // how far below the horizon something stands that is d tiles away
  var small = new WeakMap();
  function half(img, any) {                                                    // at half the size, without losing thin lines or lit windows
    var c = small.get(img), g, a, b, x, y, i, o, best, q, W1 = img.width, H1 = img.height, w2 = Math.ceil(W1 / 2), h2 = Math.ceil(H1 / 2), n; if (c) return c;
    a = img.getContext('2d').getImageData(0, 0, W1, H1).data; c = paper(w2, h2); g = c.getContext('2d'); b = g.createImageData(w2, h2);
    for (y = 0; y < h2; y++) for (x = 0; x < w2; x++) { best = -1; n = 0; for (i = 0; i < 4; i++) { q = ((y * 2 + (i >> 1)) * W1 + x * 2 + (i & 1)) * 4; if (x * 2 + (i & 1) >= W1 || y * 2 + (i >> 1) >= H1 || a[q + 3] < 128) continue; n++; if (best < 0 || a[q] + a[q + 1] + a[q + 2] > a[best] + a[best + 1] + a[best + 2]) best = q; } if (best < 0 || (!any && n < 2)) continue; o = (y * w2 + x) * 4; b.data[o] = a[best]; b.data[o + 1] = a[best + 1]; b.data[o + 2] = a[best + 2]; b.data[o + 3] = 255; }
    g.putImageData(b, 0, 0); small.set(img, c); return c;
  }
  /* What burns in a house at night: whatever its picture has by night and not by day. */
  var lamps = {};
  function windows(b, season) {
    var id = G._.buildLook(b), key = id + ':' + season + ':' + (b.state || 0) + ':' + Math.floor((b.v || 0) * 4), o, day, night, i, c, g, m, n = 0; if (lamps[key] !== undefined) return lamps[key];
    o = { frame: 0, season: season, state: b.state || 0, v: b.v || 0 }; try { day = G._.placePx(b, Object.assign({ night: false }, o)); night = G._.placePx(b, Object.assign({ night: true }, o)); } catch (e) { return (lamps[key] = null); }
    c = paper(night.w, night.h); g = c.getContext('2d'); m = g.createImageData(night.w, night.h);
    for (i = 0; i < night.d.length; i++) if (night.d[i] !== '.' && (night.d[i] !== day.d[i] || (/[rqxXvu]/.test(night.d[i]) && /campfire|temple|forge|smelter|kiln|oven|lamp/.test(id))) && /[xXvuwErq]/.test(night.d[i])) { o = G.rgb(night.d[i]); m.data[i * 4] = o[0]; m.data[i * 4 + 1] = o[1]; m.data[i * 4 + 2] = o[2]; m.data[i * 4 + 3] = 255; n++; }
    g.putImageData(m, 0, 0); return (lamps[key] = n ? c : null);
  }
  function wrapped(g, img, x, y) { x = mod(Math.round(x), land.w); g.drawImage(img, x, Math.round(y)); if (x + img.width > land.w) g.drawImage(img, x - land.w, Math.round(y)); }

  function survey(s) {                                                         // has the town changed since it was drawn?
    var T = s.town, S = G.S, n = 0, i, b, key;
    for (i = 0; i < S.builds.length; i++) { b = S.builds[i]; if (b.town === T.id) n += b.id * 7 + (b.state || 0) * 3 + (b.k === 'site' ? Math.floor((b.done || 0) * 4) : 0) + (b.wreck ? Math.floor(b.wreck * 4) * 11 : 0) + (b.hurt || 0) * 5; }
    key = [T.id, s.season, S.builds.length, n, w, h, Math.round(R), S.seed].join(); land.at = clock; if (key === land.key) return;
    land.key = key; raise(s);
  }
  function raise(s) {
    var T = s.town, S = G.S, M = T.map || S.map, south = s.over.lat < 0 ? -1 : 1, vx = T.camp.x + 0.5, vy = T.camp.y + 0.5 - 8.5 * south, PW = Math.round(TAU * R), up = land.up, down = Math.max(40, h - Math.round(h * 0.76)) + 2, se = s.season, near, far, ridge, ground, g, i, items = [], ox = (T.cx || 0) * P.CW, oy = (T.cy || 0) * P.CH, a, x, y, d, k, c, im1, o, X1, Y1, tone, prof = [], kinds = [], hill, field = {}, wet = [], nodes = T.nodes || S.nodes;
    land.w = PW; land.down = down; land.town = T; land.parts = [ridge = paper(PW, up + down), ground = paper(PW, up + down), far = paper(PW, up + down), near = paper(PW, up + down)]; land.homes = []; land.fires = []; land.toneKey = land.glowKey = ''; land.vx = vx; land.vy = vy;
    function add(dx, dy, make, tree, b) { d = Math.sqrt(dx * dx + dy * dy); if (d < 2.5) d = 2.5; if (tree && (d > 74 || d < 8)) return; items.push({ a: mod(Math.atan2(dx, -dy), TAU), d: d, make: make, b: b || null }); }
    S.builds.forEach(function (b) {
      if (b.town !== T.id) return; if (b.k === 'field') for (y = 0; y < b.h; y++) for (x = 0; x < b.w; x++) field[(b.y + y) * M.w + b.x + x] = b.state > 1 ? 2 : 1;
      if (b.k === 'campfire') { add(b.x + 0.5 - vx, b.y + 1 - vy, null, false, b); land.fires.push(items.pop()); return; } if (LOW[b.k]) return;
      add(b.x + b.w / 2 - vx, b.y + b.h - vy, function () { var q = { frame: 0, season: se, night: false, state: b.state || 0, v: b.v || 0 }; return b.k !== 'site' && b.k !== 'car' && G._.buildLook(b) === b.k && !b.wreck && !b.hurt && !b.look ? G._.buildArt(b.k, q) : G._.placePx(b, q).canvas(); }, false, b);
    });
    nodes.forEach(function (n) { if (TREES[n.k] && !n.cut) add(n.x + 0.5 - vx, n.y + 1 - vy, function () { return G._.nodeArt(n.k, { season: se, v: n.v, full: 1, cut: false }); }, n.k !== 'oldtree'); });
    items.sort(function (p, q) { return q.d - p.d; });

    /* the far country: mountains, woods or open water, as they lie there */
    for (i = 0; i < 90; i++) { a = i / 90 * TAU; hill = 0; k = 0; [70, 130, 230, 380].forEach(function (q, n) { c = G.landAt(P.wrap(ox + vx + Math.sin(a) * q), oy + vy - Math.cos(a) * q, 9); if (c === 7) hill = Math.max(hill, 30 - n * 3); else if (c === 4) hill = Math.max(hill, 15); else if (c === 2 || c === 12) hill = Math.max(hill, 10 - n); else if (c !== 5 && c !== 6) hill = Math.max(hill, 6); if (n < 3) k += c === 5 || c === 6 ? 1 : 0; if (n === 1) kinds[i] = c; }); prof.push(k >= 2 ? 0 : hill); if (k >= 2) kinds[i] = 6; }
    g = ridge.getContext('2d'); im1 = g.createImageData(PW, up + down); o = new Uint32Array(im1.data.buffer);
    for (x = 0; x < PW; x++) {
      a = x / PW * 90; i = Math.floor(a); d = a - i; d = d * d * (3 - 2 * d); hill = mix(prof[i], prof[(i + 1) % 90], d); k = kinds[Math.round(a) % 90]; a = x / PW * TAU;
      if (hill > 1) hill += (hill > 18 ? 9 : 3.4) * (Math.sin(a * 11 + 1) * 0.6 + Math.sin(a * 23 + 4) * 0.45 + Math.sin(a * 47 + 2) * 0.3) + (hill > 18 ? Math.abs(((a * 17) % 2) - 1) * 9 + Math.abs(((a * 43) % 2) - 1) * 3 : k === 2 || k === 12 ? Math.abs(Math.sin(a * 151)) * 1.8 + Math.abs(Math.sin(a * 97 + 1)) * 1.2 : 0); else hill = 1.5;
      for (y = Math.round(up - hill); y < up + 7; y++) { d = y - up + hill; tone = kinds[Math.round(x / PW * 90) % 90] === 6 && hill < 3 ? 'm' : d < (hill - 13) * 1.5 + 2 * Math.sin(x * 0.3) ? (d < 3 + (se === 3 ? 6 : 0) + G.hash(x >> 2, 7, 3) * 3 && hill > 22 ? 'w' : Math.sin(x * 0.35 + d * 0.5) + Math.sin(x * 0.13 - d * 0.3) > 0.5 ? '4' : '3') : PLAIN[[0, 0, 2, 11, 0, 0, 0, 0, 0, 0, 10, 11, 12, 0][kinds[mod(Math.round(x / PW * 90 + d * 0.11), 90)] || 0]][se]; if (tone === undefined) tone = 'h'; c = G.rgb(tone); o[y * PW + x] = pack(c[0], c[1], c[2]); }
    }
    g.putImageData(im1, 0, 0);

    /* the ground, tile by tile, as it lies before us */
    land.brow = Math.round(down * 0.47);
    g = ground.getContext('2d'); im1 = g.createImageData(PW, up + down); o = new Uint32Array(im1.data.buffer);
    for (y = 1; y < down; y++) { d = R * 1.05 / y; for (x = 0; x < PW; x++) {
      a = x / PW * TAU; X1 = vx + Math.sin(a) * d + (G.hash(x, y, 1) - 0.5) * Math.min(0.5, d * 0.05); Y1 = vy - Math.cos(a) * d + (G.hash(x, y, 2) - 0.5) * Math.min(0.5, d * 0.05); X1 = Math.floor(X1); Y1 = Math.floor(Y1);
      if (X1 < 0 || Y1 < 0 || X1 >= M.w || Y1 >= M.h) k = kinds[Math.floor(x / PW * 90)] || 0; else k = M.t[Y1 * M.w + X1]; if (k === 7 && d < 60) k = 4;
      tone = G.hash(X1 * 2 + (x & 1), Y1 * 2, 5); tone = (tone < 0.24 ? DARK : PLAIN)[k] || PLAIN[0]; tone = tone[se];
      if (X1 >= 0 && Y1 >= 0 && X1 < M.w && Y1 < M.h) { i = Y1 * M.w + X1; if (field[i]) tone = field[i] === 2 ? 'v' : 'R'; else if (k < 5 || k > 8) { c = M.wear[i]; if (c >= 254) tone = c === 255 ? '4' : '2'; else if (c >= 90) tone = 'P'; } }
      if ((k === 5 || k === 6) && y < land.brow - 1) wet.push(x, y); c = G.rgb(tone); o[(up + y) * PW + x] = pack(c[0], c[1], c[2]);
    } }
    g.putImageData(im1, 0, 0); land.water = wet;

    /* and what stands on it, the farthest first */
    items.forEach(function (q) {
      var img, big = q.d < 19, t = big ? near : far; if (!big && q.b && /^(lamp|pole|memorial|statue|well)$/.test(q.b.k) && q.d > 30) return;
      try { img = q.make(); } catch (e) { return; } if (!big) img = half(img); if (!q.b && q.d > 44) img = half(img);
      q.x = q.a / TAU * PW - img.width / 2; q.y = up + reach(q.d) + (q.b && big ? 3 : 1) - img.height; q.img = img; wrapped(t.getContext('2d'), img, q.x, q.y); if (q.b) { q.big = big; land.homes.push(q); }
    });
    land.items = items; land.homes.forEach(function (q) { var def = G.art.builds[G._.buildLook(q.b)]; q.smoke = def && def.smoke && G.item(q.b.k) && G.item(q.b.k).beds ? def.smoke : null; q.turn = G.hash(q.b.id, 3, 77); });
    /* the rise we stand on: grass, close enough to see the blades */
    g = near.getContext('2d');
    for (x = 0; x < PW; x++) { a = x / PW * TAU; hill = browAt(x); for (y = hill; y < down; y++) { k = G.hash(x, y >> 1, 21); g.fillStyle = G.PAL[(y - hill < 2 ? ['L', 'L', 'Q', 'w'] : k < 0.16 + (y - hill) / (down - hill) * 0.7 ? ['N', 'N', 'R', '1'] : k > 0.9 ? ['L', 'L', 'Q', 'O'] : ['M', 'M', 'P', 'w'])[se]]; g.fillRect(x, up + y, 1, 1); } if (G.hash(x, 4, 21) < 0.42) { k = 1 + Math.floor(G.hash(x, 5, 21) * 5); g.fillStyle = G.PAL[['h', 'h', 'd', 'e'][se]]; g.fillRect(x, up + hill - k, 1, k); if (k > 3) g.fillRect(x + (x & 1 ? 1 : -1), up + hill - k - 1, 1, 2); } if (se < 2 && G.hash(x, 6, 21) < 0.035) { g.fillStyle = G.PAL['wxCA'[x % 4]]; g.fillRect(x, up + hill - 4, 2, 2); g.fillStyle = G.PAL.g; g.fillRect(x, up + hill - 2, 1, 3); } }
    /* how high the skyline is over every column, and which water has nothing standing in front of it */
    g = paper(PW, up + down).getContext('2d', { willReadFrequently: true }); g.drawImage(far, 0, 0); g.drawImage(near, 0, 0); im1 = g.getImageData(0, up, PW, land.brow).data; land.water = wet.filter(function (v, i) { i &= ~1; return im1[(wet[i + 1] * PW + wet[i]) * 4 + 3] < 128; });
    g.drawImage(ridge, 0, 0); im1 = g.getImageData(0, 0, PW, up).data; land.tops = new Uint8Array(PW); for (x = 0; x < PW; x++) { for (y = 0; y < up && im1[(y * PW + x) * 4 + 3] < 128;) y++; land.tops[x] = up - y; }
  }
  function browAt(x) { var a = x / land.w * TAU; return Math.round(land.brow + 3 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 8) + Math.sin(a * 21)); }

  /* How the light of the hour falls on it: what is far takes the color of the sky above the hills, what is close goes nearly black at night. */
  var HAZE = [0.62, 0.1, 0.24, 0.03], HAZEN = [0.4, 0.06, 0.16, 0.02];            // how much of the sky is in the far country, the ground, things farther off and things close by: by day, and at night
  function toneOf(n, s) {
    var d = s.dark, C = G.C, dusk = d < 0.5 ? Math.pow(d * 2, 0.55) : 1, night = d < 0.5 ? 0 : d * 2 - 1, k = Math.min(0.75, mix(HAZE[n], HAZEN[n], night) + (n < 3 ? 0.1 : 0.05) * Math.max(s.wet, s.snow * 0.5)), gray = Math.max(s.gray * 0.4, s.wet, s.snow * 0.6) * (1 - night),
      gold = s.eclipse > 0.3 ? 0 : (s.t > 177 ? part(C.DUSK - 46, C.DUSK, s.t) : 1 - part(C.DAWN, C.DAWN + 40, s.t)) * (1 - dusk) * (1 - s.gray * 0.7), m = [], p = [], i, v;
    for (i = 0; i < 3; i++) {
      v = mix(mix(1, [0.42, 0.32, 0.45][i], dusk), [0.14, 0.11, 0.2][i], night) * mix(1, [1, 0.88, 0.72][i], gold) * mix(1, [0.5, 0.55, 0.64][i], gray);
      m[i] = v * (1 - k); p[i] = horizon[i] * k + [8, 5, 20][i] * night + [12, 5, 14][i] * dusk * (1 - night) + [10, 3, -3][i] * gold + [6, 8, 16][i] * s.moonlight * night * (n === 3 ? 0.8 : 1.1) + (s.eclipse > 0.45 ? [9, 3, 0][i] * d : 0);
    }
    return [m, p];
  }
  function tinted(img, tone, keep) {
    var c = keep || paper(img.width, img.height), g = c.getContext('2d'), m = tone[0], p = tone[1]; function rgb(q) { return 'rgb(' + q.map(function (v) { return G.clamp(Math.round(v), 0, 255); }).join() + ')'; }
    g.globalCompositeOperation = 'copy'; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = rgb(m.map(function (v) { return v * 255; })); g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = rgb(p); g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-over'; return c;
  }
  function shade(s) {
    var key = [Math.round(s.dark * 14), Math.round(s.gray * 3), Math.round(s.wet * 3), Math.round(s.snow * 3), Math.round(s.moonlight * 3), s.t > 177 ? Math.round(part(G.C.DUSK - 46, G.C.DUSK, s.t) * 5) : 6 + Math.round(part(G.C.DAWN, G.C.DAWN + 40, s.t) * 5), s.eclipse > 0.45 ? 1 : 0].join(), g, i; if (key === land.toneKey) return;
    land.toneKey = key; if (!land.shown || land.shown.width !== land.w || land.shown.height !== land.up + land.down) { land.shown = paper(land.w, land.up + land.down); land.work = paper(land.w, land.up + land.down); }
    g = land.shown.getContext('2d'); g.clearRect(0, 0, land.w, land.up + land.down); for (i = 0; i < 4; i++) g.drawImage(tinted(land.parts[i], toneOf(i, s), land.work), 0, 0);
  }
  /* Which houses still have a light on. They go out one by one, and one or two never do. */
  function burns(q, s) {
    var b = q.b, k = q.turn, t = s.t; if (b.k === 'site' || b.wreck || b.dim) return false;          // dim: nothing left to burn there, js/49-fire.js
    if (s.eclipse > 0.6 && t > 60 && t < 300) return s.dark > 0.6 && k < 0.55;
    if (b.k === 'lamp') return s.dark > 0.45 && !(s.town.dark !== undefined && s.town.dark === Math.floor(G.S.tick / G.C.DAY));
    return t > 177 ? t > G.C.DUSK + k * 26 && t < G.C.NIGHT + 8 + ((k * 7.3) % 1) * 116 : k > 0.86 && s.dark > 0.3;
  }
  function kindle(s) {
    var on = land.homes.filter(function (q) { return burns(q, s); }), key = on.map(function (q) { return q.b.id; }).join() + (s.dark > 0.5), g, i, y, x, r, d; if (key === land.glowKey) return;
    land.glowKey = key; if (!land.glow || land.glow.width !== land.w || land.glow.height !== land.up + land.down) land.glow = paper(land.w, land.up + land.down); g = land.glow.getContext('2d'); g.clearRect(0, 0, land.w, land.up + land.down);
    land.items.forEach(function (q) {                                          // the farthest first; whatever stands before a lit window hides it
      if (q.img) { g.globalCompositeOperation = 'destination-out'; wrapped(g, q.img, q.x, q.y); g.globalCompositeOperation = 'source-over'; } if (!q.b || on.indexOf(q) < 0) return;
      var img = windows(q.b, s.season), def = G.art.builds[G._.buildLook(q.b)], k = q.big ? 1 : 0.5; if (!img) return; img = q.big ? img : half(img, true);
      ((def && def.lights) || []).forEach(function (l) { r = Math.round((q.b.k === 'lamp' ? 13 : 9) * k); for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) { d = Math.sqrt(x * x + y * y * 1.5) / r; if (d > 1) continue; g.fillStyle = d < 0.34 ? 'rgba(253,181,59,0.3)' : d < 0.66 ? 'rgba(238,125,40,0.2)' : 'rgba(216,71,63,0.1)'; g.fillRect(mod(Math.round(q.x + l[0] * k + x), land.w), Math.round(q.y + l[1] * k + y), 1, 1); } });
      wrapped(g, img, q.x, q.y);
    });
  }
  function drawTown(s, dt) {
    var x0, y0 = low - land.up, i, q, k, img, n, ph, x, y, img2, c; if (!land.key || clock - land.at > 900) survey(s); shade(s); if (s.dark > 0.3) kindle(s);
    x0 = Math.round(mid - az / TAU * land.w); F.x0 = x0;
    function lay(c, x, y) { x = mod(x, land.w); for (x -= land.w; x < w; x += land.w) if (x + c.width > 0) cx.drawImage(c, x * Z, y * Z, c.width * Z, c.height * Z); }
    lay(land.shown, x0, y0); if (s.dark > 0.3) { cx.globalAlpha = part(0.3, 0.6, s.dark); lay(land.glow, x0, y0); cx.globalAlpha = 1; }
    glitter(s, x0);
    for (i = 0; i < land.homes.length; i++) {                                   // smoke from the chimneys, in the evening and when it is cold
      q = land.homes[i]; if (!q.smoke || !q.big || (s.season !== 3 && (s.t < 268 || s.t > 440)) || q.turn > 0.8) continue; k = q.big ? 1 : 0.5;
      for (n = 0; n < 5; n++) { ph = mod(clock / 5200 + n / 5 + q.turn, 1); x = mod(Math.round(x0 + q.x + q.smoke[0] * k + ph * ph * 16 + Math.sin(ph * 5 + i) * 1.6), land.w); if (x > w) continue; y = Math.round(y0 + q.y + q.smoke[1] * k - ph * 26); c = ph < 0.35 ? 2 : 3; cx.globalAlpha = 0.34 * (1 - ph); cx.fillStyle = s.dark > 0.5 ? '#6c5a8a' : '#e4e2dc'; cx.fillRect(x * Z, y * Z, c * Z, c * Z); }
      cx.globalAlpha = 1;
    }
    for (i = 0; i < land.fires.length; i++) {
      q = land.fires[i]; if (q.b.state) continue; x = mod(Math.round(x0 + q.a / TAU * land.w), land.w); if (x > w + 20) x -= land.w; if (x < -20) continue; y = low + Math.round(reach(q.d)) + 2; img = G._.buildArt('campfire', { frame: speed() ? Math.floor(clock / 130) % (G.art.builds.campfire ? G.art.builds.campfire.frames : 1) : 0, season: s.season, night: true, state: 0, v: 0.5 });
      if (s.dark > 0.3) { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = part(0.3, 0.7, s.dark) * (calm ? 0.9 : 0.86 + 0.1 * Math.sin(clock / 95) + 0.05 * Math.sin(clock / 41)); c = halo(); cx.drawImage(c, (x - (c.width >> 1)) * Z, (y - 4 - (c.height >> 1)) * Z, c.width * Z, c.height * Z); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
      cx.drawImage(img, (x - (img.width >> 1)) * Z, (y - img.height) * Z, img.width * Z, img.height * Z);
    }
    drawWatchers(s, x0);
  }
  /* A broken road of light on every river and lake below the moon, or below the sun when it is low. */
  function glitter(s, x0) {
    var q = s.moonAt && s.moonlight > 0.12 ? s.moonAt : s.sunAt && s.over.sun[2] < 0.42 && s.over.sun[2] > -0.05 && s.veil < 0.5 && s.eclipse < 0.5 ? s.sunAt : null, l = land.water, i, x, y, d, t = Math.floor(clock / 170), k; if (!q || !l || !l.length) return;
    k = q === s.moonAt ? s.moonlight : 1 - s.over.sun[2] * 1.6; cx.fillStyle = q === s.moonAt ? (s.red > 0.5 ? '#d9705a' : '#d9dcf6') : '#ffd08a';
    for (i = 0; i < l.length; i += 2) { y = l[i + 1]; x = mod(l[i] + x0, land.w); if (x > w) continue; d = Math.abs(x - q.x) / (7 + y * 0.5); if (d > 1.6 || G.hash(l[i], y * 7 + (t + (l[i] & 3)) % 24, 33) > (0.34 - d * 0.2) * k) continue; cx.globalAlpha = 0.9 - d * 0.4; cx.fillRect(x * Z, (low + y) * Z, Z * (y > 12 ? 2 : 1), Z); }
    cx.globalAlpha = 1;
  }
  var pool = null;
  function halo() {                                                            // firelight on the grass around it
    var g, i, j, d, k; if (pool) return pool; pool = paper(110, 46); g = pool.getContext('2d');
    for (j = 0; j < 46; j++) for (i = 0; i < 110; i++) { d = Math.sqrt((i - 55) * (i - 55) + (j - 23) * (j - 23) * 5.6) / 54; k = Math.ceil((1 - d + 0.05 * Math.sin(j * 0.9)) * 4); if (k < 1) continue; g.fillStyle = ['', '#24100f', '#43190f', '#682c10', '#8c4510'][Math.min(4, k)]; g.fillRect(i, j, 1, 1); }
    return pool;
  }

  /* Whoever is looking up right now sits in the grass before us, seen from behind. */
  var people = new Map(), seats = { town: 0, a: PI, list: [] };
  function drawWatchers(s, x0) {
    var S = G.S, l, i, p, q, img, key, x, y, a, up, c; if (seats.town !== s.town.id) { seats.town = s.town.id; seats.list = []; }
    l = S.people.filter(function (p) { return p.town === s.town.id && !p.at && p.id === F.beside; }).concat(S.people.filter(function (p) { return p.town === s.town.id && !p.at && p.id !== F.beside && ((p.act && p.act.type === 'stars' && /^(sit|talk|think|stand)$/.test(p.pose))); }));
    seats.list = seats.list.filter(function (o) { return l.some(function (p) { return p.id === o.id; }); });
    l.forEach(function (p) { if (seats.list.length > 6 || seats.list.some(function (o) { return o.id === p.id; })) return; for (i = 0; i < 7; i++) if (!seats.list.some(function (o) { return o.n === i; })) break; seats.list.push({ id: p.id, n: i, a: seats.a + [-0.07, -0.145, 0.27, -0.46, 0.05, 0.345, 0.56][i] * Math.min(1, w / 2 / R) + (G.hash(p.id, 2, 5) - 0.5) * 0.02 }); });
    if (people.size > 60) people.clear();
    for (i = 0; i < seats.list.length; i++) {
      q = seats.list[i]; p = G.byId(S.people, q.id); if (!p || !G._.personPx) continue; up = F.cheer && clock - F.cheer < 900 && clock - F.cheer > 160 && (p.id % 3); a = G.stage(p);
      key = [p.id, a, p.wear && p.wear.id, p.head, up ? 1 : 0, land.toneKey].join(); img = people.get(key);
      if (!img) { try { c = G._.personPx(Object.assign({}, p, { tool: null, umbrella: null, carry: null }), { dir: 1, move: up ? 'talk' : 'sit', frame: up ? 1 : 0, stage: a }); img = tinted(c.canvas(), toneOf(3, Object.assign({}, s, { dark: s.dark * 0.88 }))); img.fx = c.fx; img.fy = c.fy; } catch (e) { continue; } people.set(key, img); }
      x = Math.round(mid + (mod(q.a - az + PI, TAU) - PI) * land.w / TAU); if (x < -30 || x > w + 30) continue; y = low + browAt(mod(x - x0, land.w)) + 5 + Math.round(G.hash(p.id, 4, 5) * 7);
      cx.drawImage(img, (x - img.fx) * Z, (y - img.fy) * Z, img.width * Z, img.height * Z); if (p.id === F.beside) label(p.name, x, y - (up ? 42 : 34), false);
    }
  }

  /* ================================================================ rain and snow, before everything else */
  var DROP = new Float32Array(900); (function () { var r = G.seeded(5); for (var i = 0; i < 900; i++) DROP[i] = r(); })();
  function drawWeather(s) {
    var i, x, y, n, k2, t = clock / 1000, few = calm ? 0.35 : 1;
    if (s.wet > 0.06) for (k2 = 0; k2 < 2; k2++) {                              // two depths of it, slanted, the lower end of every drop lighter
      cx.globalAlpha = k2 ? 0.62 : 0.4; for (i = 0, n = Math.round(w * h / (k2 ? 2100 : 1300) * s.wet * few); i < n; i++) {
        y = Math.floor(mod(DROP[(i + k2 * 140) % 300] * (h + 30) + t * (k2 ? 430 : 300) * (0.9 + DROP[i % 299 + 300] * 0.2) + i * 7, h + 30)) - 15; x = Math.floor(mod(DROP[i % 293 + 600] * (w + 60) + i * 13 + y * 0.25, w + 60)) - 30;
        cx.fillStyle = s.dark > 0.6 ? '#4b4a86' : '#4b96d4'; cx.fillRect(x * Z, y * Z, Z, Z * 4); cx.fillStyle = s.dark > 0.6 ? '#7f82c0' : k2 ? '#d9f3f6' : '#92d0ec'; cx.fillRect((x + 1) * Z, (y + 4) * Z, Z, Z * (k2 ? 4 : 2));
      }
    }
    cx.globalAlpha = 1;
    if (s.snow > 0.06) for (k2 = 0; k2 < 3; k2++) {                             // and three of the snow
      cx.fillStyle = s.dark > 0.6 ? ['#6f6ba8', '#a9a4d0', '#c9c4ea'][k2] : ['#d9f3f6', '#fffbef', '#fffbef'][k2]; for (i = 0, n = Math.round(w * h / [2000, 2600, 9000][k2] * s.snow * few); i < n; i++) {
        y = Math.floor(mod(DROP[(i + k2 * 90) % 300] * (h + 20) + t * [14, 24, 40][k2] * (0.8 + DROP[i % 299 + 300] * 0.4) + i * 7, h + 20)) - 10; x = Math.floor(mod(DROP[(i + k2 * 50) % 293 + 600] * (w + 40) + i * 13 + Math.sin(t * 0.8 + i) * (3 + k2 * 2) + t * (4 + k2 * 3), w + 40)) - 20;
        if (k2 < 2) cx.fillRect(x * Z, y * Z, Z * (k2 + 1), Z * (k2 + 1)); else { cx.fillRect((x - 1) * Z, y * Z, Z * 3, Z); cx.fillRect(x * Z, (y - 1) * Z, Z, Z * 3); }
      }
    }
  }

  /* ================================================================ star pictures */
  var NAMES = ['Off', 'Faint', 'Clear'], shown = 1, over = null, chosen = null, plates = new Map();
  try { shown = +(localStorage.getItem('garden-sky-names') || 1); } catch (e) { /* no storage: fine */ }
  function join(x0, y0, x1, y1, c, k, gap) {                                   // a thin line that stops short of the stars
    var dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy)), i, d = Math.sqrt(dx * dx + dy * dy), cut = Math.ceil(4 * n / (d || 1)); if (n < 9 || n > 900) return;
    for (i = cut; i <= n - cut; i++) if (!gap || i % 4 < 2) light(Math.round(x0 + dx * i / n), Math.round(y0 + dy * i / n), c, k);
  }
  function drawSigns(s) {
    var l = s.signs, i, j, g, a, b, k, hot, c, x, y, A, faded = part(0.55, 0.85, s.dark) * (1 - s.veil * 0.75);
    for (i = 0; i < l.length; i++) {
      g = l[i]; hot = over === g.id || chosen === g.id; g._at = null; if (!shown && !hot) continue; if (faded < 0.03) continue;
      c = hot ? [253, 227, 122] : [172, 164, 222]; k = hot ? 0.85 : shown > 1 ? 0.6 : 0.26; A = [1e9, 1e9, -1e9, -1e9]; j = 0;
      g.stars.forEach(function (n) { x = seenAt[n * 2]; y = seenAt[n * 2 + 1]; if (x > -900) { j++; A[0] = Math.min(A[0], x); A[1] = Math.min(A[1], y); A[2] = Math.max(A[2], x); A[3] = Math.max(A[3], y); } });
      if (j < g.stars.length || A[2] < 0 || A[0] > w || A[3] < 0) continue; if (A[1] > low) continue; marks.push({ g: g, x: (A[0] + A[2]) / 2, y: A[3], box: A });
      g.lines.forEach(function (q) { a = g.stars[q[0]]; b = g.stars[q[1]]; join(seenAt[a * 2], seenAt[a * 2 + 1], seenAt[b * 2], seenAt[b * 2 + 1], c, k * faded, !hot); });
      g.stars.forEach(function (n) { x = seenAt[n * 2]; y = seenAt[n * 2 + 1]; light(x, y, hot ? [255, 246, 192] : [255, 246, 220], (hot ? 1 : 0.75) * faded); if (hot) { light(x + 1, y, c, 0.7); light(x - 1, y, c, 0.7); light(x, y + 1, c, 0.7); light(x, y - 1, c, 0.7); } });
    }
  }
  var marks = [];
  /* A name in the sky: no box around it, only the ink that keeps it readable. */
  function label(text, x, y, hot) {
    var size = Math.round((hot ? 17 : 15) * dpr), key = text + size + hot, c = plates.get(key), g, n, i;
    if (!c) {
      if (plates.size > 80) plates.clear(); c = paper(1, 1); g = c.getContext('2d'); g.font = '400 ' + size + 'px ' + LETTERS; n = Math.ceil(g.measureText(text).width) + Math.round(8 * dpr); c.width = n; c.height = Math.round(size * 1.6); g = c.getContext('2d'); g.font = '400 ' + size + 'px ' + LETTERS; g.textBaseline = 'middle'; g.textAlign = 'center';
      g.fillStyle = '#1a1333'; for (i = 0; i < 8; i++) g.fillText(text, n / 2 + [1, 1, 0, -1, -1, -1, 0, 1][i] * 1.6 * dpr, c.height / 2 + [0, 1, 1, 1, 0, -1, -1, -1][i] * 1.6 * dpr); g.fillStyle = hot ? '#fde37a' : '#c9c1ee'; g.fillText(text, n / 2, c.height / 2); plates.set(key, c);
    }
    cx.drawImage(c, G.clamp(Math.round(x * Z - c.width / 2), 2, Math.max(2, W - c.width - 2)), Math.round(y * Z));
  }
  function drawNames(s) {
    var i, m, used = [], q, y, a = part(0.6, 0.85, s.dark) * (1 - s.veil);
    marks.sort(function (p, q) { return (q.g.id === over || q.g.id === chosen) - (p.g.id === over || p.g.id === chosen); });
    for (i = 0; i < marks.length; i++) {
      m = marks[i]; q = m.g.id === over || m.g.id === chosen; if (!q && shown < 2) continue; if (m.x < 4 || m.x > w - 4 || a < 0.1) continue; y = m.y + 5; if (y > low - 30 || (land.tops && y + 11 > low - land.tops[mod(Math.round(m.x - F.x0), land.w)])) y = m.box[1] - 15;
      if (!q && used.some(function (o) { return Math.abs(o[0] - m.x) < 62 && Math.abs(o[1] - y) < 11; })) continue; used.push([m.x, y]); cx.globalAlpha = q ? 1 : a * 0.92; label(G.cap(m.g.name), m.x, y, q); cx.globalAlpha = 1;
    }
    if (over === 'comet' && s.cometAt && s.sky.comet) label(G.cap(s.sky.comet.name), s.cometAt.x, s.cometAt.y + 9, true);
  }

  /* ================================================================ one picture */
  var spin = null, last = null, turning = { on: false, a: PI, t: 0 }, own = false, glide = { x: 0, y: 0 }, moonWas = null, drift = 0;
  /* What there is to see at this moment. When the days rush by they would only flicker, so then it stays night, and the nights follow each other. */
  function look(weather, dt) {
    var S = G.S, T = town(), tick = S.tick, fast = speed() >= 30, d, s, p, e, real;
    if (fast) { drift = (drift + 0.016) % 100; tick = Math.floor(tick / G.C.DAY) * G.C.DAY + 372 + drift; }
    if (fast || spin !== null) {
      real = G.skyOver(T, tick).turn; if (spin === null) spin = real; if (fast) spin += dt * 0.00004; else { d = mod(real - spin + PI, TAU) - PI; spin += d * (1 - Math.exp(-dt / 260)); if (Math.abs(d) < 0.004) spin = null; }
    }
    s = { town: T, tick: tick, t: tick - Math.floor(tick / G.C.DAY) * G.C.DAY, field: G.starField(), sky: G.skyNow(T), over: G.skyOver(T, tick, spin === null ? undefined : spin), signs: G.signsOf(T), season: G.date(Math.floor(tick)).season, fast: fast, gray: weather.gray, wet: weather.wet, snow: weather.snow, eclipse: 0 };
    s.dark = fast ? 1 : G.darkness(tick); if (!fast && s.over.eclipse !== undefined) s.eclipse = 1 - Math.abs(s.over.eclipse);
    p = s.over.phase; if (moonWas !== null && fast) { d = mod(p - moonWas + 0.5, 1) - 0.5; p = mod(moonWas + G.clamp(d, -0.003, 0.003), 1); } moonWas = p; s.phase = p;
    s.veil = Math.min(1, Math.max(s.gray * 0.3, s.wet, s.snow * 0.92)); s.moonlight = s.over.moon[2] > 0 ? (0.5 - 0.5 * Math.cos(TAU * p)) * part(0, 0.25, s.over.moon[2]) * (1 - s.veil) * (1 - s.sky.redmoon * 0.8) : 0;
    s.red = s.sky.redmoon; e = s.sky.events.filter(function (q) { return q.k === 'redmoon'; })[0]; s.redOut = !!e && S.tick - e.from > (e.until - e.from) / 2;
    return s;
  }
  /* Called by js/70-view.js for every picture while we are looking up. True: the town below need not be drawn. */
  /* Turns to a direction, 0 is north. */
  F.face = function (a) { own = true; turning.on = true; turning.a = mod(a, TAU); turning.tilt = 0; };
  F.frame = function (width, height, ratio, dt, margin, weather, still) {
    var s, m, i; if (!F.on || !cv) return false;
    calm = still; clock += speed() ? dt : dt * 0.4; frames++; move(dt); measure(width, height, ratio, margin); s = last = look(weather, dt); if (!own) lead(s, dt);
    m = facing(s.over); base.age = (base.age || 0) - dt; if (base.age <= 0 || s.fast || Math.abs(base.az - az) > 0.0004) { paintBase(s, m); base.age = 48; base.az = az; }
    px.set(base); marks.length = 0; drawStars(s, m); drawSigns(s); drawLights(s); drawSun(s); drawBow(s); drawMoon(s); drawComet(s); drawFalls(s, dt); drawClouds(s, dt);
    sg.putImageData(im, 0, 0); cx.imageSmoothingEnabled = false; cx.drawImage(sheet, 0, 0, w * Z, h * Z);
    drawTown(s, dt); drawNames(s); drawWeather(s); if (frames % 6 === 0) point(); tell(s);
    return F.settled;
  };
  /* Left alone, the view turns along to where there is something to see. */
  function best(s) {
    var south = s.over.lat < 0 ? 0 : PI, o, a, t = s.t, c;
    function near(d, most) { a = mod(Math.atan2(d[0], d[1]) - south + PI, TAU) - PI; return south + G.clamp(a, -most, most); }
    if (s.fast) return (s.sky.comet && (c = G.cometOver(s.town, s.tick)) && c[2] > 0.1) ? near(c, 1) : south;
    if (s.sky.lights && s.dark > 0.6) return south + PI;
    if (s.sky.eclipse > 0) return near(s.over.sun, 1.9);
    if (s.dark > 0.45 && s.sky.comet && (c = G.cometOver(s.town, s.tick)) && c[2] > 0.08) return near(c, 1.05);
    if (t > 292 && s.dark < 0.9) return near(s.over.sun, 1.9) + (s.over.lat < 0 ? 0.42 : -0.42);
    if (t > 470 || t < 34) return near(G.skyOver(s.town, Math.floor(s.tick / G.C.DAY) * G.C.DAY + 18).sun, 1.9) + (s.over.lat < 0 ? -0.42 : 0.42);
    if (V.air && V.air.state.bow > 0.1 && s.dark < 0.2) return mod(Math.atan2(s.over.sun[0], s.over.sun[1]) + PI, TAU);          // across from the sun
    if (s.dark < 0.4) return near(s.over.sun, 0.7);
    o = s.over.moon; return s.phase > 0.04 && s.phase < 0.96 && o[2] > 0.12 && s.veil < 0.8 ? near(o, 0.62) : south;
  }
  function lead(s, dt) { var to = best(s), d = mod(to - az + PI, TAU) - PI, v = G.clamp(d, -1, 1) * Math.min(1, dt / 2600); az = mod(az + (calm ? 0 : G.clamp(v, -dt * 0.00016, dt * 0.00016)), TAU); }
  function move(dt) {
    var k, d; if (turning.on) { turning.t += dt; k = calm ? 1 : 1 - Math.exp(-dt / 210); d = mod(turning.a - az + PI, TAU) - PI; az = mod(az + d * k, TAU); tilt += ((turning.tilt || 0) - tilt) * k; tilt = Math.abs(tilt - (turning.tilt || 0)) < 0.6 ? turning.tilt || 0 : tilt; if (Math.abs(d) < 0.002 && tilt === (turning.tilt || 0)) turning.on = false; }
    else if (!hand.down && (Math.abs(glide.x) > 0.004 || Math.abs(glide.y) > 0.004)) { turn(glide.x * dt, glide.y * dt); k = Math.exp(-dt / 260); glide.x *= k; glide.y *= k; }
  }
  /* dx, dy in CSS pixels, as the hand moves the sky. */
  function turn(dx, dy) { az = mod(az - dx * dpr / Z / R, TAU); tilt = G.clamp(tilt + dy * dpr / Z, 0, R * 1.15); }

  /* ================================================================ the pointer */
  var hand = { down: false, x: 0, y: 0, sx: 0, sy: 0, moved: false, at: 0 }, mouse = { x: -1, y: -1 };
  function dotAt(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * dpr / Z, y: (ev.clientY - r.top) * dpr / Z }; }
  function overTown(x, y) { if (y > low + 8) return true; if (!land.tops) return y > low; return low - y < land.tops[mod(Math.round(x - F.x0), land.w)]; }
  function toLine(x, y, a, b) { var x0 = seenAt[a * 2], y0 = seenAt[a * 2 + 1], dx = seenAt[b * 2] - x0, dy = seenAt[b * 2 + 1] - y0, k = G.clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.sqrt((x - x0 - dx * k) * (x - x0 - dx * k) + (y - y0 - dy * k) * (y - y0 - dy * k)); }
  function find(x, y) {
    var s = last, best = null, d, r = 7; if (!s || overTown(x, y)) return null; function near(q, k) { return q && Math.abs(q.x - x) < k && Math.abs(q.y - y) < k; }
    if (near(s.cometAt, 13)) return 'comet'; if (near(s.moonAt, (s.moonAt || {}).r + 3) && s.over.moon[2] > 0) return 'moon'; if (near(s.sunAt, (s.sunAt || {}).r + 4)) return 'sun';
    if (s.dark < 0.55 || s.veil > 0.9) return null;
    s.signs.forEach(function (g) { g.lines.forEach(function (q) { if (seenAt[g.stars[q[0]] * 2] < -900 || seenAt[g.stars[q[1]] * 2] < -900) return; d = toLine(x, y, g.stars[q[0]], g.stars[q[1]]); if (d < r) { r = d; best = g.id; } }); });
    marks.forEach(function (m) { if (shown > 1 && Math.abs(m.x - x) < 34 && y > m.y + 2 && y < m.y + 14 && !best) best = m.g.id; });
    return best;
  }
  function point() { if (mouse.x < 0 || hand.down) return; var o = find(mouse.x, mouse.y); if (o !== over) { over = o; told = ''; } cv.style.cursor = over ? 'pointer' : overTown(mouse.x, mouse.y) ? 'pointer' : 'grab'; }
  function listen() {
    cv.addEventListener('pointerdown', function (ev) { if (ev.button > 0) return; try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* gone already */ } hand.down = true; hand.moved = false; hand.x = hand.sx = ev.clientX; hand.y = hand.sy = ev.clientY; hand.at = ev.timeStamp; glide.x = glide.y = 0; });
    cv.addEventListener('pointermove', function (ev) {
      var q = dotAt(ev), dt; if (ev.pointerType !== 'touch') mouse = q; if (!hand.down) { point(); return; }
      if (!hand.moved && Math.abs(ev.clientX - hand.sx) + Math.abs(ev.clientY - hand.sy) < 6) return; if (!hand.moved) { hand.moved = true; own = true; turning.on = false; cv.style.cursor = 'grabbing'; }
      dt = Math.max(1, ev.timeStamp - hand.at); hand.at = ev.timeStamp; turn(ev.clientX - hand.x, ev.clientY - hand.y); glide.x += ((ev.clientX - hand.x) / dt - glide.x) * 0.4; glide.y += ((ev.clientY - hand.y) / dt - glide.y) * 0.4; hand.x = ev.clientX; hand.y = ev.clientY;
    });
    cv.addEventListener('pointerup', function (ev) {
      var q = dotAt(ev), o; if (!hand.down) return; hand.down = false; if (ev.timeStamp - hand.at > 60 || calm) glide.x = glide.y = 0; if (hand.moved) return; glide.x = glide.y = 0;
      if (overTown(q.x, q.y)) { V.skyView(false); return; } o = find(q.x, q.y); chosen = o === chosen ? null : o; told = '';
    });
    cv.addEventListener('pointercancel', function () { hand.down = false; }); cv.addEventListener('pointerleave', function () { mouse.x = -1; if (over) { over = null; told = ''; } });
    cv.addEventListener('wheel', function (ev) { ev.preventDefault(); var k = ev.deltaMode === 1 ? 33 : 1; own = true; turning.on = false; turn(-ev.deltaX * k * 0.6, -ev.deltaY * k * 0.6); }, { passive: false });
    cv.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  }
  /* Turns to a star picture, if it is up. */
  function turnToSign(g) { var c = G.signMiddle(g.stars), m = last.over.m, d = [m[0] * c[0] + m[1] * c[1], m[3] * c[0] + m[4] * c[1] + m[5] * c[2], m[6] * c[0] + m[7] * c[1] + m[8] * c[2]], up; own = true; if (d[2] < 0.12) return false; up = 2 * R * Math.tan(Math.asin(d[2]) / 2); turning.on = true; turning.a = mod(Math.atan2(d[0], d[1]), TAU); turning.tilt = Math.max(0, up - h * 0.5); return true; }

  /* ================================================================ the words beside it */
  var card = null, told = '', bits = {};
  var CSS = '#sky{position:fixed;inset:0;width:100%;height:100%;display:none;touch-action:none;transform:translateY(-100%);transition:transform .7s cubic-bezier(.4,0,.2,1);outline:0}' +
    '#world{transition:transform .7s cubic-bezier(.4,0,.2,1)}.looking-up #sky{transform:none}.looking-up #world{transform:translateY(100%)}.looking-up .ideas,.looking-up .idea-line{display:none}@media(min-width:1001px){.looking-up .notes{left:380px}}' +
    '.sky-card{position:absolute;left:var(--gap);bottom:var(--gap);width:352px;display:none;gap:8px;padding:2px 3px 3px}.looking-up .sky-card{display:grid}.sky-card h2{font-size:17px;line-height:1.15;font-weight:600}.sky-card .now{font-size:14px;color:var(--dim);line-height:1.25}' +
    '.sky-card .it{display:grid;gap:3px;border-top:3px solid var(--ink);padding-top:8px}.sky-card .it b{color:var(--gold);font-size:17px;line-height:1.15}.sky-card .it p{font-size:15px;line-height:1.25}.sky-card .row{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.sky-card .row button{min-height:38px;padding:1px 9px 5px;font-size:15px}.sky-card .names{flex:1 1 122px;white-space:nowrap}' +
    '.star-key{position:relative}.star-key.alight::after{content:"";position:absolute;right:5px;top:5px;width:6px;height:6px;background:var(--gold);box-shadow:0 0 0 2px var(--ink)}.look-up{margin-top:6px}' +
    '@media (max-width:819px){.sky-card{left:var(--gap);right:var(--gap);width:auto;bottom:calc(var(--bar) + var(--gap) + 3px)}.zoom{display:grid;bottom:auto;top:calc(var(--gap)*2 + var(--top));right:var(--gap)}#ui:not(.with-panel) .zoom{right:var(--gap)}.zoom .key:not(.star-key){display:none}.with-panel .sky-card,.with-panel .zoom{display:none}}@media (prefers-reduced-motion:reduce){#sky,#world{transition:none}}';
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function put(n, text) { if (n._t !== text) { n._t = text; n.textContent = text; n.hidden = !text; } }
  function key(cls, text, act) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', act); return b; }
  function makeCard() {
    card = el('div', 'sky-card plate'); bits = { head: el('h2'), now: el('p', 'now'), it: el('div', 'it'), name: el('b'), when: el('span', 'when'), story: el('p') };
    bits.it.append(bits.name, bits.when, bits.story); bits.prev = key('choice', '\u2039', function () { step(-1); }); bits.next = key('choice', '\u203a', function () { step(1); }); bits.prev.setAttribute('aria-label', 'The star picture before'); bits.next.setAttribute('aria-label', 'The next star picture');
    bits.names = key('choice names', '', function () { shown = (shown + 1) % 3; try { localStorage.setItem('garden-sky-names', shown); } catch (e) { /* fine */ } told = ''; }); bits.down = key('choice', 'Back down', function () { V.skyView(false); }); bits.down.title = 'Back to the town (Esc)';
    bits.row = el('div', 'row'); bits.row.append(bits.prev, bits.next, bits.names, bits.down); card.append(bits.head, bits.now, bits.it, bits.row); document.querySelector('#ui .hud').append(card);
  }
  function step(by) {
    var l = last ? last.signs : [], i, g, n; if (!l.length) return; i = l.findIndex(function (q) { return q.id === chosen; });
    for (n = 0; n < l.length; n++) { i = mod(i < 0 ? (by > 0 ? 0 : l.length - 1) : i + by, l.length); g = l[i]; if (turnToSign(g)) break; } chosen = g.id; told = '';
  }
  function moonWords(s) {
    var p = s.phase, up = s.over.moon[2] > 0; if (s.red > 0.5) return 'The moon is red.'; if (p < 0.04 || p > 0.96) return 'No moon tonight.';
    p = p < 0.2 ? 'A thin moon, growing' : p < 0.3 ? 'A half moon, growing' : p < 0.46 ? 'A round moon, nearly full' : p < 0.54 ? 'A full moon' : p < 0.7 ? 'A round moon, past full' : p < 0.8 ? 'A half moon, shrinking' : 'A thin moon, shrinking'; return p + (up ? '.' : last && last.t > 177 && s.phase > 0.5 ? ', not up yet.' : ', already down.');
  }
  function low1(n) { return String(n).replace(/^The /, 'the '); }
  function tell(s) {
    var d, n, g, o = chosen || over, k, t, e, l, up, others; if (!card) { if (!document.querySelector('#ui .hud')) return; makeCard(); }
    k = [s.town.id, s.season, F.beside, Math.floor(s.t / 20), Math.round(s.phase * 30), o, shown, s.sky.events.length, Math.round(s.veil * 2), s.signs.length, s.eclipse > 0.02 ? Math.round(s.eclipse * 4) : ''].join(); if (k === told) return; told = k;
    put(bits.head, 'The sky over ' + low1(s.town.name)); n = G.C.SEASONS[s.season].toLowerCase(); d = s.dark;
    t = s.eclipse > 0.96 ? 'It is noon, and it is night.' : s.eclipse > 0.02 ? 'Something is in front of the sun.' : d > 0.8 ? 'A ' + n + ' night. ' : s.t < 60 ? 'A ' + n + ' morning. ' : s.t > G.C.DUSK - 40 ? 'A ' + n + ' evening. ' : 'A ' + n + ' day. '; if (n === 'autumn') t = t.replace(/^A /, 'An ');
    if (s.eclipse <= 0.02) t += s.wet > 0.5 ? 'It rains.' : s.snow > 0.5 ? 'It snows.' : d > 0.5 ? (s.gray > 0.6 ? 'Clouds are passing. ' : '') + moonWords(s) : s.gray > 0.6 ? 'Clouds.' : 'Clear.';
    if (d > 0.5 && s.sky.comet && s.veil < 0.8) t += ' ' + G.cap(s.sky.comet.name) + ' stands over the hills.'; if (d > 0.5 && s.sky.shower && s.veil < 0.8) t += ' The stars are falling tonight.'; if (d > 0.5 && s.sky.lights && s.veil < 0.8) t += ' There are lights in the ' + (s.over.lat < 0 ? 'south' : 'north') + '.';
    if (F.beside && (e = G.byId(G.S.people, F.beside))) t += ' ' + ['{n} is looking up, too.', '{n} has moved over a little.', '{n} points, and says nothing.', '{n} is quiet for once.'][e.id % 4].replace('{n}', e.name);
    put(bits.now, t); g = typeof o === 'number' ? G.signOf(o) : null; e = o === 'comet' ? s.sky.comet && s.sky.comet.event : null;
    if (g) { others = G.signElsewhere(g).slice(0, 2); up = seenAt[g.stars[0] * 2] > -900; put(bits.name, G.cap(g.name)); put(bits.when, (g.renamed ? 'Named by ' : 'First seen by ') + g.byName + ', ' + G.stamp(g.tick)); put(bits.story, g.story + others.map(function (q) { return ' In ' + low1(G.town(q.town).name) + ' they call it ' + q.name + '.'; }).join('') + (up || d < 0.5 ? '' : ' It is not up at this hour.')); }
    else if (e) { put(bits.name, G.cap(e.name)); put(bits.when, 'Here since ' + G.stamp(e.from)); l = G.S.log.filter(function (q) { return q.kind === 'heaven' && q.t >= e.from - 2 && q.t <= e.from + 2 && q.text.indexOf(e.name) >= 0; })[0]; put(bits.story, l ? l.text : e.byName + ' saw it first.'); }
    else if (o === 'moon') { put(bits.name, 'The moon'); put(bits.when, ''); put(bits.story, moonWords(s) + ' It is full every twenty-nine days or so, whatever anybody says about it.'); }
    else if (o === 'sun') { put(bits.name, 'The sun'); put(bits.when, ''); put(bits.story, s.eclipse > 0.02 ? 'It is still there. Something has come between.' : 'It goes over ' + low1(s.town.name) + ' once a day, and nobody has ever had to remind it.'); }
    bits.it.hidden = !(g || e || o === 'moon' || o === 'sun'); if (bits.it.hidden && !s.signs.length && d > 0.7 && s.eclipse < 0.02) { put(bits.name, 'Nobody has named anything up there yet'); put(bits.when, ''); put(bits.story, 'Whoever looks up often enough will see something in it one night.'); bits.it.hidden = false; }
    bits.prev.hidden = bits.next.hidden = !s.signs.length; bits.names.hidden = !s.signs.length; bits.names.textContent = 'Pictures: ' + NAMES[shown].toLowerCase(); bits.names.setAttribute('aria-label', 'Star pictures and their names: ' + NAMES[shown] + '. Change it');
  }

  /* ================================================================ looking up, and down again */
  function begin() {
    var c = document.getElementById('world'), st = el('style'); st.textContent = CSS; document.head.append(st);
    cv = el('canvas'); cv.id = 'sky'; cv.setAttribute('aria-label', 'The sky over the town. Drag to look around, point at the stars to hear what people see in them.'); c.after(cv); cx = cv.getContext('2d', { alpha: false }); listen();
  }
  var closing = 0;
  /* o.sign: a star picture to turn to. o.beside: the id of somebody to sit down next to. */
  V.skyView = function (on, o) {
    if (on === undefined) on = !F.on; o = o || {}; if (!G.S || !G.S.map || (on && G.game && G.game.state !== 'playing')) return false; if (!cv) begin();
    clearTimeout(closing); if (on === F.on && !o.sign) { if (o.beside) F.beside = o.beside; return on; }
    F.on = on; F.settled = false; spin = null; moonWas = null; over = null; mouse.x = -1; told = ''; document.querySelectorAll('.star-key').forEach(function (b) { b.classList.toggle('down', on); b.setAttribute('aria-pressed', on); });
    if (!on) { F.beside = null; document.body.classList.remove('looking-up'); closing = setTimeout(function () { if (!F.on) cv.style.display = 'none'; }, calm ? 30 : 760); G.emit('sky-view', false); return false; }
    F.beside = o.beside || null; chosen = o.sign || null; own = false; tilt = 0; turning.on = false; glide.x = glide.y = 0; land.at = -1e9; F.cheer = 0;
    last = look({ gray: G.S.sky && G.S.sky.kind !== 'clear' ? 1 : 0, wet: G.S.sky && G.S.sky.kind === 'rain' ? 1 : 0, snow: G.S.sky && G.S.sky.kind === 'snow' ? 1 : 0 }, 16); az = mod(best(last), TAU); seats.town = 0; seats.a = az; nextFall = 500; falling.length = 0;
    flock.forEach(function (c, i) { c.k = 7 + last.gray * 27 + Math.max(last.wet, last.snow) * 24 - i > 0.4 ? 1 : 0; });
    if (o.sign && G.signOf(o.sign)) { measure(cv.clientWidth || innerWidth, cv.clientHeight || innerHeight, 1, {}); if (turnToSign(G.signOf(o.sign))) { az = turning.a; seats.a = az; } }
    cv.style.display = 'block'; void cv.offsetWidth; document.body.classList.add('looking-up'); closing = setTimeout(function () { if (F.on) F.settled = true; }, calm ? 30 : 760); G.emit('sky-view', true);
    return true;
  };
  /* Whoever goes anywhere looks down again first. */
  ['goTo', 'follow', 'flyTo', 'home', 'zoomBy'].forEach(function (k) { var was = V[k]; V[k] = function () { if (F.on && !(k === 'follow' && !arguments[0])) V.skyView(false); return was.apply(V, arguments); }; });
  (function () { var was = V.pan; V.pan = function (dx, dy) { if (!F.on) return was(dx, dy); own = true; turning.on = false; turn(-dx, -dy); }; })();
  window.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase(); if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (F.on && k === 'escape' && !document.querySelector('dialog[open]')) { e.preventDefault(); e.stopImmediatePropagation(); if (chosen) { chosen = null; told = ''; } else V.skyView(false); }
  }, true);
  G.on('loaded', function () { if (F.on) V.skyView(false); land.key = ''; dustFor = null; seats.list = []; chosen = null; people.clear(); });
  G.on('game', function () { if (F.on && G.game && G.game.state !== 'playing') V.skyView(false); });
  G.on('focus', function () { chosen = null; told = ''; });

  /* ================================================================ from far away
     js/72-far.js draws the planet in dots two screen pixels wide; the comet stands beside it, and when the sun goes out, a dark spot runs over the towns. */
  F.space = function (c, ratio, mx, my, r, sun) {
    var n = G.skyNow().comet, i, u, v, d, x, y, L, ex, ey, col; if (!n) return; col = TAIL[n.event.hue]; L = r * (0.35 + 0.65 * n.grow); d = 1.55 + n.u * 0.35; x = mx - r * d * 0.86; y = my - r * d * 0.42; ex = -Math.sin(sun) * 0.9 - 0.15; ey = -0.55; d = Math.sqrt(ex * ex + ey * ey); ex /= d; ey /= d;
    for (i = Math.round(L / 2); i > 0; i--) {                                    // a veil in three steps, wider and paler the farther it is from the head
      u = i / (L / 2); c.fillStyle = 'rgb(' + col[u < 0.3 ? 0 : u < 0.65 ? 1 : 2].join() + ')'; for (v = 0; v < 3; v++) { d = Math.round(L * 0.075 * (0.14 + u) * (1 - v * 0.33)); c.globalAlpha = (1 - u) * (1 - u) * 0.42 * (0.5 + 0.5 * n.grow); for (d = -d; d <= Math.round(L * 0.075 * (0.14 + u) * (1 - v * 0.33)); d++) c.fillRect(Math.round((x + ex * i * 2 - ey * d * 2) / 2) * 2 * ratio, Math.round((y + ey * i * 2 + ex * d * 2) / 2) * 2 * ratio, 2 * ratio, 2 * ratio); }
    }
    c.globalAlpha = 1; c.fillStyle = '#fffbe2'; c.fillRect(Math.round(x / 2) * 2 * ratio - 2 * ratio, Math.round(y / 2) * 2 * ratio - 2 * ratio, 6 * ratio, 6 * ratio);
  };
  F.shadow = function (c, ratio, mx, my, r, spot) {
    var k = G.skyNow().eclipse, T, q, i, j, d, big, x, y, o; if (k < 0.05 || r > 1400) return; T = town(); o = P.originOf(T.id); q = spot(o.x + T.camp.x, o.y + T.camp.y); if (!q.seen) return; o = G.skyOver(T).eclipse || 0; big = r * 0.2; c.fillStyle = '#0c0818';
    for (j = -Math.ceil(big / 2); j <= big / 2; j++) for (i = -Math.ceil(big / 2); i <= big / 2; i++) { d = Math.sqrt(i * i + j * j) * 2 / big; if (d > 1) continue; x = Math.round((q.x + o * r * 0.7) / 2) * 2 + i * 2; y = Math.round(q.y / 2) * 2 + j * 2; if ((x - mx) * (x - mx) + (y - my) * (y - my) > r * r * 0.99) continue; c.globalAlpha = d < 0.42 ? 0.8 : d < 0.72 ? 0.5 : 0.24; c.fillRect(x * ratio, y * ratio, 2 * ratio, 2 * ratio); }
    c.globalAlpha = 1;
  };

  /* ================================================================ what the panels say about it
     A picture for a sentence of the chronicle, a notice when something begins, and a gold dot on the key while there is something to see. */
  F.iconOf = function (e) { return G.skyIcon(e.sky); };
  function playing() { return !!(G.ui && G.ui.note && G.game && G.game.state === 'playing'); }
  function lastLine() { var l = G.S.log, i; for (i = l.length - 1; i >= 0 && i > l.length - 6; i--) if (l[i].kind === 'heaven' && l[i].t >= G.S.tick - 2) return l[i].text; return ''; }
  function mark() { var n = G.S ? G.skyNow() : null, on = !!n && n.events.some(function (e) { return e.k !== 'shower' || e.rate > 0.3; }); document.querySelectorAll('.star-key').forEach(function (b) { b.classList.toggle('alight', on); }); }
  function up() { if (!F.on) V.skyView(true); }
  G.on('heaven', function (e) {
    var text; mark(); told = ''; if (!playing() || e.what !== 'begins') return;
    text = e.k === 'eclipse' ? lastLine() + ' Look up, quickly.' : lastLine() || (e.event.name && e.event.k === 'shower' ? 'Tonight is ' + e.event.name + '. The stars are falling.' : ''); if (text) G.ui.note(text, { pic: G.skyIcon(e.k), gold: !e.quiet, ms: e.quiet ? 6000 : 12000, act: up });
  });
  G.on('sign', function (e) { told = ''; if (playing() && e.town.id === G.focus) G.ui.note(G.S.log.length && lastLine().indexOf(e.sign.name) >= 0 ? lastLine() : e.sign.byName + ' sees something in the stars: ' + e.sign.name + '.', { pic: 'sky_sign', gold: true, ms: 9000, act: function () { if (F.on) { chosen = e.sign.id; turnToSign(e.sign); } else V.skyView(true, { sign: e.sign.id }); } }); });
  G.on('loaded', function () { setTimeout(mark, 60); }); G.on('game', function () { setTimeout(mark, 60); });
})();
