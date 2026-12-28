/* Garden of Two — what one sees and hears when the earth moves. js/22-disasters.js knows what happens and where; js/65-builds-10.js has the pictures; this file puts them into
   the world. The picture trembles and dust falls from the houses, cracks open and close again over the years, a rope of wind walks through with a hen in it, the river stands in
   the street, fire goes from tree to tree, ash makes everything gray, and a mountain smokes by day and glows at night, close up, on the map and on the planet.

   js/70-view.js calls V.woe: shake() for how far the picture is off its place, ground() above the land and below everything that stands on it, thing(e) for whatever looks different
   today, air() above all of it, shine() after the night has been laid over the world. Whatever stands among the people comes in through V.more.move. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, Art = G._.woeArt, P = G.P, T = 16, TAU = Math.PI * 2, hash = G.hash; if (!K || !K.ctx || !Art) return;
  var o = { Z: 3, left: 0, top: 0, W: 1, H: 1, dpr: 1, speed: 1 }, cx = null, S = null, M = null, town = null, tick = 0, now = 0, life = 0, step = 16, woes = [], see = K.see, sky = K.sky;
  function paper(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  var kept = new Map(); function pic(key, make) { var c = kept.get(key); if (!c) { c = make(); c = c.canvas ? c.canvas() : c; kept.set(key, c); if (kept.size > 420) kept.delete(kept.keys().next().value); } return c; }
  function rgba(letter, a) { var c = G.rgb(letter); return ((a === undefined ? 255 : a) << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
  function near(a, b, v) { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function inView(x, y, r) { return x > see.x0 - r && x < see.x1 + r && y > see.y0 - r && y < see.y1 + r; }
  function wash(op, color, a) { if (a < 0.01) return; cx.globalCompositeOperation = op; cx.globalAlpha = Math.min(1, a); cx.fillStyle = color; cx.fillRect(0, 0, o.W, o.H); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  var veil = [1, 1, 1]; function tint(color, a) { a = Math.min(1, a); if (a < 0.01) return; for (var i = 0; i < 3; i++) veil[i] *= 1 - a + a * parseInt(color.substr(1 + i * 2, 2), 16) / 255; }
  function pour() { if (veil[0] + veil[1] + veil[2] < 2.97) wash('multiply', 'rgb(' + veil.map(function (v) { return Math.round(v * 255); }).join(',') + ')', 1); veil[0] = veil[1] = veil[2] = 1; }
  function sound(name, gap) { if (G.sound && o.speed > 0 && o.speed <= 3 && now - (heard[name] || -9999) > gap) { heard[name] = now; G.sound.play(name); } }
  var heard = {};
  function on(w) { return w.st === 'on'; }
  function first(k) { for (var i = 0; i < woes.length; i++) if (woes[i].k === k) return woes[i]; return null; }

  /* ================================================================ once a picture: what is going on here, and what stands among the people */
  var props = [], used = 0;
  function stand(x, y, foot, draw, a) { var r = props[used] || (props[used] = { type: 'prop' }); used++; r.x = x; r.y = y; r.foot = foot; r.draw = draw; r.a = a; K.add(r); }
  function begin(dt) {
    var i, l, w; cx = K.ctx(); K.at(o); S = G.S; M = K.map(); town = G.town(G.focus); now = K.clock.now; life = K.clock.life; step = dt; tick = S.tick - (1 - mod(sky.t, 1)) / G.steps(); used = 0; woes.length = 0; l = S.woe || [];
    for (i = 0; i < l.length; i++) { w = l[i]; if (w.town === town.id || (w.falls && w.falls[town.id])) woes.push(w); }
    burning.clear(); for (i = 0; i < woes.length; i++) if (woes[i].burns) lightUp(woes[i]);
    ash = Math.max(ashNow(), 0); V.woe.thing = ash > 0.05 || burning.size || (town.earth && ((town.earth.ways && town.earth.ways.stilts) || town.earth.scars.some(function (q) { return q.k === 'burnt'; }))) ? thing : null;
    for (i = 0; i < woes.length; i++) if (woes[i].k === 'twister') twister(woes[i]); else if (woes[i].k === 'slide' && on(woes[i])) rocks(woes[i]);
    if (now - carded > 700) { carded = now; cardLine(); }
  }
  var lost = V.more && V.more.move; V.more = V.more || {}; V.more.move = function (dt) { if (lost) lost(dt); begin(dt); };
  var lamps = V.more.lights; V.more.lights = function () { if (lamps) lamps(); lights(); };

  /* ================================================================ the picture trembles */
  function shake() {
    var v = town && G.woeShake ? G.woeShake(town, tick) : 0, n, a, i, e; if (v < 0.015) return null; if (v > 0.07) sound('rumble', 850); if (K.clock.pace === 0) return null;
    for (i = 0; i < 1 + v * 5; i++) if (Math.random() < 0.3 + v * 0.5) { e = K.works[Math.floor(Math.random() * K.works.length)]; if (e && !e.flat && !e.hid && inView(e.mid, e.base, 20)) { K.burst('dust', e.px + Math.random() * e.pw, e.py + e.ph * (0.25 + Math.random() * 0.6), 1, 3); if (v > 0.3 && Math.random() < 0.4) crumb(e.px + Math.random() * e.pw, e.py + e.ph * 0.4, e.base); } }
    if (K.calm()) return null; n = Math.floor(now / 44); a = (0.6 + v * 5.4) * o.Z; return [Math.round((hash(n, 1, 3) - 0.5) * 2 * a), Math.round((hash(n, 2, 3) - 0.5) * 1.3 * a)];
  }
  var STONES = null;
  function crumb(x, y, floor) { if (!STONES) STONES = ['1', '2', '3', 'c'].map(function (c) { return G.PAL[c]; }); var b = K.bit(x, y, (Math.random() - 0.5) * 30, -6, 190, 700); b.cols = STONES; b.w = b.h = Math.random() < 0.4 ? 2 : 1; b.floor = floor; }
  G.on('crash', function (e) { if (!town || e.town !== town.id || !cx) return; var x = e.x * T, y = e.y * T, i; if (!inView(x, y, 60)) return; K.burst('dust', x, y - 8, 7 + e.n * 3, 16); for (i = 0; i < 5 + e.n * 3; i++) crumb(x + (Math.random() - 0.5) * 30, y - 10 - Math.random() * 20, y + 2 + Math.random() * 5); sound(e.k === 'fire' ? 'crackle' : e.k === 'flood' || e.k === 'wave' ? 'slosh' : 'crash', 160); });

  /* ================================================================ what stays in the ground */
  function age(q) { return G.since(q.t); }
  function dry(x, y) { var k = x < 0 || y < 0 || x >= M.w || y >= M.h ? 6 : M.t[Math.floor(y) * M.w + Math.floor(x)]; return k !== 5 && k !== 6 && k !== 7 && k !== 8; }
  function dab(g, ink, x, y, w, h) { if (!dry(x / T, y / T)) return; g.fillStyle = G.PAL[ink]; g.fillRect(x, y, w || 1, h || 1); }
  /* A picture as large as the scar, with its corner: {cv, x, y}. */
  function sheet(pts, pad, paint) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i, c, g, r; for (i = 0; i < pts.length; i += 2) { x0 = Math.min(x0, pts[i] * T); x1 = Math.max(x1, pts[i] * T); y0 = Math.min(y0, pts[i + 1] * T); y1 = Math.max(y1, pts[i + 1] * T); } x0 = Math.floor(x0 - pad); y0 = Math.floor(y0 - pad); c = paper(Math.ceil(x1 - x0 + pad), Math.ceil(y1 - y0 + pad)); g = c.getContext('2d'); g.translate(-x0, -y0); paint(g, x0, y0, c.width, c.height); r = { cv: c, x: x0, y: y0 }; return r; }
  /* One looks into a crack from the front: behind the dark lies its far wall, in layers, and the lip on our side catches the light. */
  function deepen(g) {
    var w = g.canvas.width, h = g.canvas.height, im = g.getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer), dark = rgba('k'), was = d.slice(), x, y, i, n, wall = ['c', 'b', 'a'].map(function (c) { return rgba(c); }), lip = rgba('Q'), under = rgba('P');
    for (x = 0; x < w; x++) for (y = 1, n = 9; y < h - 1; y++) { i = y * w + x; if (was[i] !== dark) { if (n < 9 && was[i] && n > 1) { d[i] = lip; if (was[i + w] && was[i + w] !== dark) d[i + w] = under; } n = 9; continue; } n = n === 9 ? 0 : n + 1; if (n < 3 && was[i + w] === dark) d[i] = wall[n]; }
    g.putImageData(im, 0, 0);
  }
  var SCAR = {
    crack: function (q, old) {                                                 // open, narrow, a seam, a row of dots
      var st = old < 1 ? 0 : old < 4 ? 1 : old < 8 ? 2 : 3, wide = [2.1 + q.n * 0.9, 1.7, 0.8, 0.5][st]; return [st, function () { return sheet(q.p, 14, function (g) {
        var a = q.p, all = a.length / 2 - 1, pts = [], i, u, r, x, y; function run(x0, y0, x1, y1, w0, w1) {          // with a kink every few steps
          var len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = Math.max(2, Math.round(len / 7)), nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1), px = x0, py = y0, j, k, m, v, off; for (j = 1; j <= n; j++) { v = j / n; off = j === n ? 0 : (hash(Math.round(x0) + j, Math.round(y0), 5) - 0.5) * 9; x = x0 + (x1 - x0) * v + nx * off; y = y0 + (y1 - y0) * v + ny * off; m = Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py), 1)); for (k = 0; k < m; k++) pts.push([Math.round(px + (x - px) * k / m), Math.round(py + (y - py) * k / m), w0 + (w1 - w0) * (v - 1 / n + k / m / n)]); px = x; py = y; }
        }
        for (var s = 0; s < all; s++) { u = s / all; run(a[s * 2] * T, a[s * 2 + 1] * T, a[s * 2 + 2] * T, a[s * 2 + 3] * T, wide * Math.sin(Math.PI * (0.06 + 0.88 * u)), wide * Math.sin(Math.PI * (0.06 + 0.88 * (s + 1) / all))); if (s % 2 && st < 2) run(a[s * 2] * T, a[s * 2 + 1] * T, a[s * 2] * T + (hash(s, q.t, 8) - 0.5) * 60, a[s * 2 + 1] * T + (hash(s, q.t, 9) - 0.5) * 44, wide * 0.55, 0.2); }
        for (i = 0; i < pts.length; i++) { r = Math.round(pts[i][2]); if (st === 3 && hash(i >> 1, q.t, 7) < 0.5) continue; dab(g, st < 2 ? 'b' : 'c', pts[i][0] - r - 1, pts[i][1] - r, r * 2 + 2, r * 2 + 1); if (st < 3 && hash(i >> 1, 3, 4) < 0.7) dab(g, 'e', pts[i][0] + r + 1, pts[i][1] + r, 1, 1); if (st < 2 && hash(i, 5, 4) < 0.16) dab(g, i % 2 ? 'c' : 'd', pts[i][0] + (hash(i, 6, 4) - 0.5) * 18, pts[i][1] + (hash(i, 7, 4) - 0.5) * 12, 2, 1); }
        if (st < 3) for (i = 0; i < pts.length; i++) { r = pts[i][2]; dab(g, st > 1 ? 'a' : 'k', Math.round(pts[i][0] - r), Math.round(pts[i][1] - r * 0.7), Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 1.5))); }
        if (st < 2) deepen(g);
      }); }];
    },
    track: function (q, old) { var st = old < 0.3 ? 0 : old < 0.7 ? 1 : 2, w = first('twister'), upto = w && on(w) && w.path && w.path[0] === q.p[0] && w.path[1] === q.p[1] ? Math.floor((tick - w.at) / w.dur * 30) / 30 : 2; return [st + (upto < 1 ? 'to' + upto.toFixed(2) : ''), function () { return sheet(q.p, 60, function (g) { var i, j, n = q.p.length / 2 - 1, s = { path: q.p, at: 0, dur: 1, wide: q.n }, a, r, x, y; for (i = 0; i < n * 60 && i / (n * 60) <= upto; i++) { a = G.woeSpot(s, i / (n * 60)); if (!a) continue; for (j = 0; j < 9; j++) { r = (hash(i, j, 1) - 0.5) * 2; x = Math.round(a.x * T + r * q.n * 12); y = Math.round(a.y * T + (hash(i, j, 2) - 0.5) * 9); if (hash(x >> 1, y >> 1, 3) > (1 - Math.abs(r)) * [1.1, 0.7, 0.4][st]) continue; dab(g, hash(x, y, 4) < 0.3 ? 'b' : hash(x, y, 5) < 0.3 ? 'd' : 'c', x, y, 2, 1); } } }); }]; },
    burnt: function (q, old) {                                                // black and brown patches with gray ash on them, and later the first green
      var st = old < 0.25 ? 0 : old < 0.8 ? 1 : old < 1.8 ? 2 : 3; return [st, function () { return sheet(q.p, 44, function (g, x0, y0, w, h) {
        var f = new Float32Array(w * h).fill(9), im = g.createImageData(w, h), out = new Uint32Array(im.data.buffer), lim = [1, 0.84, 0.62, 0.4][st], i, x, y, u, v, e, k, c, o; for (i = 0; i < q.p.length; i += 2) { u = Math.round((q.p[i] + 0.5) * T) - x0; v = Math.round((q.p[i + 1] + 0.8) * T) - y0; for (y = -22; y <= 22; y++) for (x = -36; x <= 36; x++) { if (u + x < 0 || u + x >= w || v + y < 0 || v + y >= h) continue; e = Math.sqrt(x * x / 784 + y * y / 324); o = (v + y) * w + u + x; if (e < f[o]) f[o] = e; } }
        for (y = 0, o = 0; y < h; y++) for (x = 0; x < w; x++, o++) {
          if (f[o] > 1.3) continue; u = x + x0; v = y + y0; e = f[o] + (P.soft(u / 9 + 40, v / 6 + 40, 2, 91) - 0.5) * 0.8; if (e > lim || !dry(u / T, v / T)) continue; k = P.soft(u / 8 + 9, v / 4.5 + 9, 5, 92);
          c = e > lim - 0.1 ? 'T' : e > lim - 0.2 ? '@' : st && k > 0.72 - st * 0.07 ? (k > 0.8 - st * 0.07 ? 'i' : 'h') : k < 0.34 ? 'k' : k > 0.7 ? '4' : k > 0.64 ? '5' : k > 0.48 ? 'a' : 'K'; out[o] = rgba(c);
        }
        g.putImageData(im, 0, 0);
      }); }];
    },
    slide: function (q, old) {
      var st = old < 0.6 ? 0 : old < 2.5 ? 1 : 2; return [st, function () { return sheet(q.p, 74, function (g, x0, y0, w, h) {
        var x, y, b, e, k, i; for (y = y0; y < y0 + h; y += 1) for (x = x0; x < x0 + w; x += 2) { b = G.woeBeside({ way: q.p }, x / T, y / T); e = b.off / (q.n * (0.8 + 0.35 * b.down) * (0.86 + 0.3 * hash(Math.round(b.down * 14), 3, 6))) + Math.max(0, b.down - 1) * 7 + Math.max(0, -b.down) * 9; if (e > 1) continue; k = hash(x >> 1, y >> 1, 7); if (st && k < st * 0.3 + (e > 0.7 ? 0.2 : 0)) { if (k < 0.06) dab(g, 'i', x, y, 2, 1); continue; } dab(g, e > 0.88 ? 'a' : k < 0.16 ? 'b' : k < 0.3 ? 'd' : k > 0.94 ? '3' : 'c', x, y, 2, 1); }
        for (i = 0; i < 22 - st * 6; i++) { k = Art.rock(i % 3 === 0 ? 1 : 0, i % 4).canvas(); b = 0.1 + hash(i, q.t, 8) * 0.95; g.drawImage(k, Math.round((q.p[0] + (q.p[2] - q.p[0]) * b + (hash(i, q.t, 9) - 0.5) * q.n * 1.7) * T), Math.round((q.p[1] + (q.p[3] - q.p[1]) * b + (hash(i, q.t, 10) - 0.5) * q.n * 1.3) * T)); }
      }); }];
    },
    rubble: function (q, old) { return [0, function () { return { cv: Art.rubble(q.w, q.h, q.t).canvas(), x: q.x * T, y: q.y * T }; }]; },
    mud: function (q) { var st = G.S.tick - q.t < G.C.DAY * 1.5 && age(q) < 0.12 ? 0 : 1; return [st, function () { var h = heights(!!q.sea), c = paper(h.w, h.h), g = c.getContext('2d'), im = g.createImageData(h.w, h.h), out = new Uint32Array(im.data.buffer), lim = Math.round((q.high + 10) * 10), i, x, k, ink = ['c', 'b', 'd'].map(function (l) { return rgba(l, st ? 130 : 205); }); for (i = 0; i < out.length; i++) { if (h.d[i] >= lim || h.d[i] < 100) continue; x = i % h.w; k = hash(x >> 1, Math.floor(i / h.w) >> 1, 11); if (k > (st ? 0.4 : 0.86)) continue; out[i] = ink[k < 0.5 ? 0 : k < 0.72 ? 1 : 2]; } g.putImageData(im, 0, 0); return { cv: c, x: 0, y: 0, z: 2 }; }]; }
  };
  var scars = new Map();
  function drawScars() {
    var l = town.earth && town.earth.scars, i, q, s, key, c; if (!l || !l.length) return;
    for (i = 0; i < l.length; i++) { q = l[i]; if (!SCAR[q.k]) continue; s = SCAR[q.k](q, age(q)); key = town.id + ':' + q.k + q.t + ':' + i + (q.p ? ':' + q.p[0] : ''); c = scars.get(key); if (!c || c.st !== s[0]) { if (scars.size > 40) scars.clear(); c = s[1](); c.st = s[0]; scars.set(key, c); } if (c.x > see.x1 || c.y > see.y1 || c.x + c.cv.width * (c.z || 1) < see.x0 || c.y + c.cv.height * (c.z || 1) < see.y0) continue; place(c.cv, c.x, c.y, c.z || 1); }
  }
  /* A picture whose dots are z art pixels wide. */
  function place(img, x, y, z) { var dx = Math.round(x * o.Z) - o.left, dy = Math.round(y * o.Z) - o.top; cx.drawImage(img, dx, dy, Math.round((x + img.width * z) * o.Z) - o.left - dx, Math.round((y + img.height * z) * o.Z) - o.top - dy); }
  /* One picture for every tile in view that fn says yes to. */
  function tiles(img, fn, alpha) { var x0 = Math.max(0, Math.floor(see.x0 / T)), y0 = Math.max(0, Math.floor(see.y0 / T)), x1 = Math.min(M.w, Math.ceil(see.x1 / T)), y1 = Math.min(M.h, Math.ceil(see.y1 / T)), x, y, n = img.width / T, dx, dy; cx.globalAlpha = alpha; for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) { if (!fn(M.t[y * M.w + x], x, y)) continue; dx = Math.round(x * T * o.Z) - o.left; dy = Math.round(y * T * o.Z) - o.top; cx.drawImage(img, x % n * T, y % n * T, T, T, dx, dy, Math.round((x + 1) * T * o.Z) - o.left - dx, Math.round((y + 1) * T * o.Z) - o.top - dy); } cx.globalAlpha = 1; }
  function land(k) { return k !== 5 && k !== 6; }

  /* ---- ash: how much lies here now, and what it does to a picture ---- */
  var ash = 0, gray = new Map();
  function ashNow() { var f = G.ashFalling && G.ashFalling(town, tick); return (G.ashOn ? G.ashOn(town) : 0) + (f ? f.n * near(0.04, 1, f.u) : 0); }
  function ashLevel() { return ash > 0.62 ? 3 : ash > 0.32 ? 2 : ash > 0.12 ? 1 : 0; }
  function ashGround(n) {                                                      // soft drifts, light where they rise toward the light, with bare ground between them while there is little of it
    return pic('ash' + n, function () {
      var px = new G.Px(128, 128), x, y, k, d = [0.36, 0.52, 0.72, 1.1][n]; function s(x, y, z, v) { var i = Math.floor(x / z), j = Math.floor(y / v), m = 128 / z, l = 128 / v; x = x / z - i; y = y / v - j; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); return (hash(i % m, j % l, z) * (1 - x) + hash((i + 1) % m, j % l, z) * x) * (1 - y) + (hash(i % m, (j + 1) % l, z) * (1 - x) + hash((i + 1) % m, (j + 1) % l, z) * x) * y; }
      function high(x, y) { x = mod(x, 128); y = mod(y, 128); return s(x, y, 32, 16) * 0.6 + s(x, y, 16, 8) * 0.4; }
      for (y = 0; y < 128; y++) for (x = 0; x < 128; x++) { k = high(x, y); if (k > d) continue; k = high(x + 2, y + 2) - high(x - 2, y - 2); px.set(x, y, k > 0.13 ? '1' : k < -0.14 ? '3' : '2'); } return px;
    });
  }
  /* A cap of ash on everything that faces the sky. */
  function ashen(img) {
    var lv = ashLevel(), got = gray.get(img), c, g, im, d, x, y, i, n, a, w = img.width, h = img.height, seen, q; if (!got) { if (gray.size > 500) gray.clear(); got = []; gray.set(img, got); } if (got[lv]) return got[lv];
    c = paper(w, h); g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); im = g.getImageData(0, 0, w, h); d = im.data; q = [G.rgb('1'), G.rgb('2'), G.rgb('3')];
    for (x = 0; x < w; x++) for (seen = 0, y = 0; y < h && seen < 2 + lv * 2; y++) { i = (y * w + x) * 4; a = d[i + 3]; if (a < 200) { if (seen) seen += 0.4; continue; } if (d[i] + d[i + 1] + d[i + 2] < 150) { continue; } n = hash(x, y >> 1, 3); if (seen > 1 + lv && n < 0.5) { seen++; continue; } n = q[seen < 1 + lv * 0.7 ? 0 : n < 0.6 ? 1 : 2]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; seen++; }
    if (lv > 1) for (i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { a = (d[i] + d[i + 1] + d[i + 2]) / 3; n = lv > 2 ? 0.5 : 0.28; d[i] += (a - d[i]) * n; d[i + 1] += (a - d[i + 1]) * n; d[i + 2] += (a - d[i + 2]) * n; }
    g.putImageData(im, 0, 0); return (got[lv] = c);
  }

  /* ================================================================ water where there should be none
     How high every spot of the land lies above the river (or the sea), a dot for every two pixels, as a number: (tiles + 10) * 10. Worked out once for a town. */
  var hills = {}, pond = null;
  function heights(sea) {
    var key = town.id + (sea ? 's' : 'r'), h = hills[key], d, x, y, i, u, v, a, b, x0, y0, w, n; if (h && h.map === M) return h; d = G.woeField(town, sea); w = M.w * 8; n = M.h * 8; h = hills[key] = { map: M, w: w, h: n, d: new Uint8Array(w * n) };
    function at(x, y) { x = x < 0 ? 0 : x >= M.w ? M.w - 1 : x; y = y < 0 ? 0 : y >= M.h ? M.h - 1 : y; v = d[y * M.w + x]; return v > 15.4 ? 15.4 : v; }
    for (y = 0, i = 0; y < n; y++) { b = (y + 0.5) / 8 - 0.5; y0 = Math.floor(b); b -= y0; for (x = 0; x < w; x++, i++) { a = (x + 0.5) / 8 - 0.5; x0 = Math.floor(a); a -= x0; u = (at(x0, y0) * (1 - a) + at(x0 + 1, y0) * a) * (1 - b) + (at(x0, y0 + 1) * (1 - a) + at(x0 + 1, y0 + 1) * a) * b + (P.soft(x / 8 + 30, y / 6 + 30, 3, 21) - 0.5) * 1.5 + (P.soft(x / 27 + 30, y / 21 + 30, 7, 22) - 0.5) * 2.2; h.d[i] = u < -9.9 ? 0 : u > 15.4 ? 255 : Math.round((u + 10) * 10); } }
    return h;
  }
  var BROWN = [[78, 66, 84, 242], [102, 84, 92, 236], [132, 110, 104, 228], [170, 146, 124, 230], [242, 230, 206, 246]], BLUE = [[38, 66, 130, 246], [47, 91, 163, 242], [75, 150, 212, 236], [146, 208, 236, 230], [251, 251, 239, 248]];          // from its depth to its hem of foam
  function pack(c) { return (c[3] << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
  function flood(w) {
    var sea = w.k === 'wave', lvl = G.woeLevel(w, tick), h, x0, y0, n, m, x, y, i, j, v, q, dep, ink, t = Math.floor(life / 170), up, sand, wide; if (lvl < -0.85 && !sea) return; h = heights(sea);
    x0 = Math.max(0, Math.floor(see.x0 / 2)); y0 = Math.max(0, Math.floor(see.y0 / 2)); n = Math.min(h.w, Math.ceil(see.x1 / 2) + 1) - x0; m = Math.min(h.h, Math.ceil(see.y1 / 2) + 1) - y0; if (n < 1 || m < 1) return;
    if (!pond || pond.cv.width < n || pond.cv.height < m) { pond = { cv: paper(n + 40, m + 40) }; pond.g = pond.cv.getContext('2d'); }
    if (pond.im === undefined || pond.im.width !== n || pond.im.height !== m) { pond.im = pond.g.createImageData(n, m); pond.out = new Uint32Array(pond.im.data.buffer); }
    pond.x = x0 * 2; pond.y = y0 * 2; pond.n = n; pond.m = m; pond.lvl = lvl; pond.h = h; ink = (sea ? BLUE : BROWN).map(pack); up = G.woeLevel(w, tick + 4) > lvl + 0.04; q = Math.round((lvl + 10) * 10); sand = [rgba('d'), rgba('c'), rgba('e')]; wide = sea && up ? 11 : 2;
    for (j = 0, i = 0; j < m; j++) { y = y0 + j; for (x = x0; x < x0 + n; x++, i++) {
      v = h.d[y * h.w + x]; dep = q - v; if (dep <= 0) { pond.out[i] = sea && lvl < -0.6 && v < 100 ? (hash(x >> 1, y >> 1, 5) < 0.12 ? sand[1] : hash(x >> 2, y, 6) < 0.2 ? sand[2] : sand[0]) : 0; continue; }
      if (dep <= wide) { pond.out[i] = hash((x + (y >> 1) * 5 + (t >> 1)) >> 2, y >> 2, 14) < (dep > 2 ? 0.5 : 0.24) ? ink[3] : ink[4]; continue; } if (dep < wide + 3) { pond.out[i] = ink[3]; continue; }
      v = hash((x + (t >> 1) + (y * 13 & 31)) >> 3, y, 12); pond.out[i] = v < 0.035 ? ink[3] : v < 0.1 ? (dep < 10 ? ink[3] : dep < 26 ? ink[2] : ink[1]) : dep < 10 ? ink[2] : dep < 26 ? ink[1] : ink[0];          // long thin streaks that the current takes along
    } }
    pond.g.putImageData(pond.im, 0, 0); place2(0, 0, n, m, pond.x, pond.y); if (on(w)) sound(sea ? 'surf' : 'slosh', sea ? 900 : 2600);
    if (sea && lvl < -2.5) for (i = 0; i < 26; i++) { x = Math.floor(hash(i, w.id, 1) * h.w); y = Math.floor(hash(i, w.id, 2) * h.h); v = h.d[y * h.w + x]; if (v < 100 && v > q && inView(x * 2, y * 2, 4)) { cx.fillStyle = G.PAL.w; K.dot(x * 2, y * 2 - (Math.floor(life / 260 + i) % 5 ? 0 : 2), 3, 1); cx.fillStyle = G.PAL[3]; K.dot(x * 2 + 3, y * 2, 1, 1); } }          // fish that did not see it coming
  }
  function place2(sx, sy, sw, sh, x, y) { var dx = Math.round(x * o.Z) - o.left, dy = Math.round(y * o.Z) - o.top; cx.drawImage(pond.cv, sx, sy, sw, sh, dx, dy, Math.round((x + sw * 2) * o.Z) - o.left - dx, Math.round((y + sh * 2) * o.Z) - o.top - dy); }
  /* Whatever stands in the water stands in it up to the ankles, or the window sills. */
  function wade() {
    if (!pond || !pond.h || !(pond.lvl > -0.5)) return; var h = pond.h, l = [], i, j, q, e; function dip(x, foot, wide, most) {
      var c = Math.floor(foot / 2 - 1), r = Math.floor(x / 2), dep = c < 0 || r < 0 || c >= h.h || r >= h.w ? 0 : pond.lvl + 10 - h.d[c * h.w + r] / 10, n, x0, y0, w; if (dep < 0.25) return; n = Math.min(most, Math.round(2 + dep * 3)) & ~1; if (n < 2) return; x0 = Math.floor((x - wide / 2 - pond.x) / 2); y0 = Math.floor((foot + 1 - n - pond.y) / 2); w = Math.ceil(wide / 2); if (x0 < 0) { w += x0; x0 = 0; } if (y0 < 0 || x0 + w > pond.n || y0 + n / 2 > pond.m || w < 1) return;
      place2(x0, y0, w, n / 2, pond.x + x0 * 2, pond.y + y0 * 2); cx.fillStyle = 'rgba(253,248,232,0.75)'; for (r = Math.floor(life / 300) % 3; r < w; r += 3) K.dot(pond.x + (x0 + r) * 2, pond.y + y0 * 2, 3, 1);
    }
    function wet(x, foot, wide, most, top) { l.push([x, foot, wide, most, top]); }
    K.works.forEach(function (e) { if (!e.flat && !e.hid && inView(e.mid, e.base, 60)) wet(e.mid, e.base, e.pw + 4, 14, e.py); }); K.things.forEach(function (e) { if (e.type === 'node' && !e.flat && !e.hid && inView(e.mid, e.base, 30)) wet(e.mid, e.base, Math.min(20, e.pw), 6, e.py); });
    K.all.forEach(function (r) { if (r.out && inView(r.x, r.y, 12)) wet(r.x, r.y, 16, r.stage === 'child' ? 8 : 9, r.y - 22); });
    for (i = 0; i < l.length; i++) { q = l[i]; for (j = 0; j < l.length; j++) { e = l[j]; if (e[1] > q[1] && e[4] < q[1] && e[1] - q[1] < 70 && Math.abs(e[0] - q[0]) < (e[2] + q[2]) * 0.42) break; } if (j === l.length) dip(q[0], q[1], q[2], q[3]); }          // not over whatever stands in front of it
  }

  /* ================================================================ fire */
  var burning = new Map();                                                     // node id -> [how far it has burned, 0..1]
  function lightUp(w) { var i, b, u; for (i = 0; i < w.burns.length; i++) { b = w.burns[i]; u = (tick - b[0]) / b[2]; if (u >= 0 && u <= 1.04) burning.set(b[1], u); } }
  function strength(u) { return u < 0.16 ? 0.35 + u * 4 : u > 0.72 ? Math.max(0.2, 1 - (u - 0.72) * 2.6) : 1; }
  function flame(w, h, id) { return pic('fl' + w + ',' + h + ',' + (K.calm() ? 0 : Math.floor(life / 95 + id * 1.7) % Art.FLAMES), function () { return Art.flame(w, h, K.calm() ? 0 : Math.floor(life / 95 + id * 1.7) % Art.FLAMES); }); }
  var black = new Map();
  function sooty(img) { var c = black.get(img), g; if (!c) { if (black.size > 200) black.clear(); c = paper(img.width, img.height); g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,18,24,0.62)'; g.fillRect(0, 0, c.width, c.height); black.set(img, c); } return c; }
  function tallNode(n) { return n.k === 'oak' || n.k === 'pine' || n.k === 'hazel' || n.k === 'figtree' || n.k === 'appletree' || n.k === 'hive' || n.k === 'rubbertree'; }
  /* js/70-view.js: one plant or building that looks different today. True if it has been drawn here. */
  function thing(e) {
    var n = e.o, u, w, h, k, i; if (e.type === 'node') {
      if ((u = burning.get(n.id)) !== undefined) {
        k = strength(u); K.put(u > 0.3 ? sooty(e.img) : e.img, e.x, e.y); w = Math.max(10, Math.round(e.pw * (0.5 + 0.35 * k) / 4) * 4); h = Math.max(8, Math.round(e.ph * (0.45 + 0.5 * k) / 5) * 5); K.put(flame(w, h, n.id), Math.round(e.mid - w / 2), e.base - Math.round(e.ph * 0.22) - h + (tallNode(n) ? 0 : 4)); if (tallNode(n) && k > 0.7) K.put(flame(12, 15, n.id + 3), Math.round(e.mid - 14 + (n.id % 3) * 6), e.base - 14); return true;
      }
      if (n.burnt && n.cut) { k = tallNode(n); w = pic('burnt' + (k ? 1 : 0) + n.id % 5, function () { return Art.burnt(k, n.id % 5); }); if (k) K.put(K.shade(6, 2), e.mid - 6, e.base - 4); K.put(w, Math.round(e.mid - w.width / 2), e.base - w.height); return true; }
      if (ash < 0.05) return false; K.put(ashen(e.img), e.x, e.y); return true;
    }
    if (n.k === 'site' || (e.trip && e.trip.on)) return false; w = ash > 0.05 && e.frames === 1 && !e.flat ? ashen(e.img) : e.img; if (n.up && !e.flat) { for (i = 0; i <= n.w; i++) { cx.fillStyle = G.PAL.a; K.dot(e.o.x * T + 2 + i * (n.w * T - 7) / n.w, e.base - 8, 4, 9); cx.fillStyle = G.PAL[i % 2 ? 'c' : 'd']; K.dot(e.o.x * T + 3 + i * (n.w * T - 7) / n.w, e.base - 8, 2, 8); } K.put(w, e.x, e.y - 7); return true; }
    if (w === e.img) return false; K.put(w, e.x, e.y); return true;
  }
  function roofs(w, fn) { (w.roofs || []).forEach(function (r) { var u = (tick - r[0]) / r[2], e = u >= 0 && u <= 1 && K.things.get(r[1]); if (e) fn(e, strength(u), r[1]); }); }
  function lights() {
    var i, w, a; if (!town) return; burning.forEach(function (u, id) { var e = K.things.get(id); if (e && inView(e.mid, e.base, 60)) K.glow(e.mid, e.base - e.ph * 0.5, (tallNode(e.o) ? 52 : 26) * strength(u), false, true, id); });
    for (i = 0; i < woes.length; i++) { w = woes[i]; if (w.k === 'fire') roofs(w, function (e, k, id) { K.glow(e.mid, e.py + 12, 60 * k, false, true, id); }); } mountains(function (q, x, y, hot) { a = y - Art.CH + Art.RIM + 12; if (hot > 1) { K.glow(x, a - 8, 118, false, true, 5); K.glow(x - 38, a + 62, 84, false, true, 6); K.glow(x + 46, a + 50, 78, false, true, 7); K.glow(x + 16, a + 104, 70, false, true, 8); } else if (hot) K.glow(x, a, 74, false, true, 5); });
  }
  function smokeAndSparks(w) {
    var n = 0; function rise(x, y, id, k) {
      var many = 14, p = life / 5200 * many + hash(id, 1, 2) * 50, c = Math.floor(p), i, a, q, r, u, tall = 74 + 40 * hash(id, 2, 2); for (i = many - 1; i >= 0; i--) {
        a = (p - c + i) / many; q = c - i; u = hash(q, id, 3); r = Math.round((a < 0.45 ? 3 + a * 22 : 13 * Math.pow((1 - a) / 0.55, 0.65)) * k * (0.72 + 0.5 * u)); if (r < 2) continue;
        K.put(pic('sm' + r + (q & 3) + (a < 0.16 ? 'h' : a < 0.5 ? 'm' : ''), function () { return Art.puff(r, a < 0.16 ? 'q555k' : a < 0.5 ? '4455K' : '3445', 3 + (q & 3)); }), x + a * a * 58 + (u - 0.5) * 15 * a - r, y - tall * Math.pow(a, 0.8) + (hash(q, id, 4) - 0.5) * 8 * a - r);
      }
    }
    burning.forEach(function (u, id) { var e = K.things.get(id); if (!e || !inView(e.mid, e.base, 90)) return; if (tallNode(e.o) && n++ < 12) rise(e.mid, e.base - e.ph * 0.8, id, 0.4 + 0.6 * strength(u)); if (K.clock.pace && Math.random() < 0.09) spark(e.mid, e.base - e.ph * 0.6); });
    roofs(w, function (e, k, id) { rise(e.mid, e.py + 4, id, 0.5 + 0.6 * k); K.put(flame(28, Math.round(22 * k / 4) * 4 + 4, id), Math.round(e.mid - 14), e.py + Math.round(e.ph * 0.3) - Math.round(18 * k)); K.put(flame(16, Math.round(14 * k / 4) * 4 + 4, id + 5), Math.round(e.mid + e.pw * 0.16), e.py + Math.round(e.ph * 0.42) - Math.round(12 * k)); }); if (burning.size) sound('crackle', 700);
  }
  var EMBER = null; function spark(x, y) { if (!EMBER) EMBER = ['X', 'x', 'v', 'u', 't'].map(function (c) { return G.PAL[c]; }); var b = K.bit(x + (Math.random() - 0.5) * 16, y, (Math.random() - 0.3) * 26, -34 - Math.random() * 30, -4, 900 + Math.random() * 500); b.cols = EMBER; b.sway = 2; b.tail = 30; }

  /* ================================================================ the rope in the sky */
  function twister(w) {
    var a = G.woeSpot(w, tick), x, y, f, i, r, u; if (!a || a.k <= 0.02) return; x = a.x * T; y = a.y * T; w.sx = x; w.sy = y; if (Math.abs(x - (see.x0 + see.x1) / 2) < (see.x1 - see.x0) / 2 + 200) sound('gale', 900); if (!(x > see.x0 - 70 && x < see.x1 + 70 && y > see.y0 - 10 && y < see.y1 + 175)) return;
    stand(x, y, y + 1, funnel, { k: a.k, w: w }); if (a.k > 0.7 && K.clock.pace && Math.random() < 0.6) { i = K.bit(x + (Math.random() - 0.5) * 70, y - Math.random() * 14, (Math.random() - 0.5) * 120, -20 - Math.random() * 50, 40, 600); i.pics = Math.random() < 0.6 ? K.pics().dust : K.pics().leaf; i.drag = 1; }
  }
  var LOAD = ['plank', 'straw', 'leaf', 'hat', 'tile', 'bough', 'wash', 'leaf', 'plank', 'straw', 'leaf', 'tile'];
  function funnel(r) {
    var k = r.a.k, w = r.a.w, f = K.calm() ? 0 : Math.floor(life / 58) % Art.TURN, img = pic('fun' + f, function () { return Art.funnel(f); }), h = Math.round(Art.FH * Math.min(1, 0.45 + k * 0.6)), dust = G._.societyArt && k > 0.8, i, a, z, lift, wide, x, y, b, n = Math.floor(life / 70) % 12, u, wet; wet = !dry(r.x / T, r.y / T); function cloudArt(front) { return pic('tdust' + n + front + wet, function () { var c = G._.societyArt.cloud(n, false, front), i, m = { e: 'O', E: 'w', d: 'o', c: 'n', b: 'm', X: 'w', x: 'O' }; if (wet && c.d) for (i = 0; i < c.d.length; i++) c.d[i] = m[c.d[i]] || c.d[i]; return c; }); }
    K.put(K.shade(22, 6), r.x - 22, r.y - 6); if (dust) K.put(cloudArt(false), r.x - 27, r.y - 34);
    function load(front) { for (i = 0; i < LOAD.length + 1; i++) { a = life / (560 + i * 37) * (i % 2 ? 1 : 1) + i * 2.4; z = Math.sin(a); if (z > 0 !== front || k < 0.6) continue; lift = 10 + ((i * 47 + Math.floor(life / 40)) % 110); u = 1 - lift / 154; wide = 12 + 34 * Math.pow(1 - u, 1.4) + 6; x = r.x + Math.cos(a) * wide; y = r.y - lift + z * 5; if (i === LOAD.length) { if (!w.hen || w.hen === 1 || !w.hit) continue; b = G._.animalArt('hen', { frame: Math.floor(life / 90) % 2, season: 1, state: 0 }, Math.cos(a) > 0); K.put(b, x - b.width / 2, y - b.height / 2); if (Math.floor(life / 240) % 3 === 0) K.put(K.pics().leaf[0], x + 6, y + 4); } else { b = pic('bit' + LOAD[i], function () { return Art.bits[LOAD[i]]; }); if (Math.floor(a * 1.5) % 2) b = K.mirror(b); K.put(b, x - b.width / 2, y); } } }
    load(false); cx.drawImage(img, 0, 0, Art.FW, h, Math.round((r.x - Art.FOOT[0]) * o.Z) - o.left, Math.round((r.y - Art.FOOT[1]) * o.Z) - o.top, Math.round(Art.FW * o.Z), Math.round(h * o.Z)); load(true); if (dust) K.put(cloudArt(true), r.x - 27, r.y - 31);
    for (i = 0; i < 9; i++) { u = 15 + (i * 7) % 12; b = pic('tc' + u, function () { return Art.puff(u, '23445', u); }); cx.globalAlpha = 0.96; K.put(b, r.x - 62 + i * 14 - u + Math.sin(life / 700 + i) * 3, r.y - 152 - u * 0.7 - (i % 3) * 7); } cx.globalAlpha = 1;
  }

  /* ================================================================ rocks on their way down */
  function rocks(w) {
    var u = (tick - w.at) / w.dur, a = w.way, i, v, x, y, n = 9 + w.force * 3, img, off, hop; if (u < 0 || u > 1.05) return; for (i = 0; i < n; i++) { v = G.clamp(u * (1.25 + hash(i, w.id, 1) * 0.5) - hash(i, w.id, 2) * 0.3, 0, 1); v = v * v * 0.6 + v * 0.4; if (v <= 0) continue; off = (hash(i, w.id, 3) - 0.5) * 2 * w.wide * (0.5 + v * 0.5); x = (a[0] + (a[2] - a[0]) * v) * T + (a[3] - a[1] ? 1 : 0) * off * T; y = (a[1] + (a[3] - a[1]) * v) * T + (Math.abs(a[2] - a[0]) > Math.abs(a[3] - a[1]) ? off * T : 0); if (!inView(x, y, 30)) continue; hop = v < 1 ? Math.abs(Math.sin(v * 22 + i)) * 9 : 0; img = pic('rock' + i % 3 + ',' + Math.floor(v * 24 + i) % 4, function () { return Art.rock(i % 3, Math.floor(v * 24 + i) % 4); }); stand(x, y, y, rolling, { img: img, hop: hop }); if (v < 1 && K.clock.pace && Math.random() < 0.3) K.burst('dust', x, y, 1, 5); }
    sound('tumble', 420);
  }
  function rolling(r) { K.put(K.shade(5, 2), r.x - 5, r.y - 3); K.put(r.a.img, r.x - (r.a.img.width >> 1), r.y - r.a.img.height + 1 - r.a.hop); }

  /* ================================================================ the mountain */
  function hotness(q) { var l = S.woe || [], i, w, f = q.flows && q.flows[q.flows.length - 1]; for (i = 0; i < l.length; i++) { w = l[i]; if (w.k === 'eruption' && w.peak === q.id) return w.st === 'on' ? 2 : 1; } return f && G.since(f.t) < 0.4 ? 1 : 0; }
  function mountains(fn) { var l = S.peaks || [], i, q, x, y; for (i = 0; i < l.length; i++) { q = l[i]; x = P.dx(P.wrap((M.cx || 0) * P.CW), q.x) * T; y = (q.y - (M.cy || 0) * P.CH) * T; if (x > see.x0 - 260 && x < see.x1 + 260 && y > see.y0 - 30 && y < see.y1 + 330) fn(q, x, y, hotness(q)); } }
  function plume(q, x, y, hot) {
    var n = hot > 1 ? 52 : hot ? 12 : 5, i, ph, r, up, ms = hot > 1 ? 7400 : 6200, ink, img, w = (S.woe || []).filter(function (w) { return w.peak === q.id; })[0], blow = w ? Math.cos(w.wind) : 0.4; y = y - Art.CH + Art.RIM + 6; if (hot > 1) { K.put(flame(30, 45, 3), x - 15, y - 41); K.put(flame(20, 30, 4), x - 18, y - 26); K.put(flame(20, 30, 6), x - 1, y - 26); } for (i = 0; i < n; i++) { ph = mod(life / ms + i / n, 1); r = hot > 1 ? 10 + Math.floor(ph * 7) * 4 : 3 + Math.floor(ph * 5) * 2; up = hot > 1 ? 24 + 200 * Math.pow(ph, 0.75) : 70 * ph; ink = hot > 1 ? (ph < 0.09 ? 'utqaK' : ph < 0.2 ? 'q5KKk' : i % 3 ? '345Kk' : '45KKk') : hot ? '2345' : '1223'; img = pic('pl' + r + ink + i % 4, function () { return Art.puff(r, ink, i % 4 + 2); }); cx.globalAlpha = hot > 1 ? (ph > 0.8 ? (1 - ph) * 5 : ph < 0.05 ? ph * 20 : 1) : (1 - ph) * (hot ? 0.9 : 0.55); K.put(img, x + (hash(i, q.id, 3) - 0.5) * (12 + ph * (hot > 1 ? 104 : 16)) + blow * ph * ph * (hot > 1 ? 90 : 34) - r, y - up - r); } cx.globalAlpha = 1;
    if (hot > 1 && K.clock.pace && Math.random() < 0.34) { i = K.bit(x + (Math.random() - 0.5) * 16, y, (Math.random() - 0.5) * 150, -90 - Math.random() * 90, 150, 1600); if (!EMBER) spark(-999, -999); i.cols = EMBER; i.w = i.h = 2 + (Math.random() < 0.3 ? 1 : 0); }
  }
  function hills2() { mountains(function (q, x, y, hot) { var snowy = Math.abs(P.lat(q.y)) > 0.55; K.put(pic('cone' + hot + snowy, function () { return Art.cone(hot, snowy); }), x - Art.CW / 2, y - Art.CH); plume(q, x, y, hot); }); }
  /* The lava alone, to be laid over the night. */
  function lava() { return pic('lava', function () { var a = Art.cone(2), i; for (i = 0; i < a.d.length; i++) if ('Xxvut'.indexOf(a.d[i]) < 0) a.d[i] = '.'; return a; }); }

  /* ================================================================ what falls and blows */
  var R = new Float32Array(2048); (function () { var r = G.seeded(4711); for (var i = 0; i < R.length; i++) R[i] = r(); })();
  function fall(n, vx, vy, each) { var pw = o.W + 60 * o.Z, ph = o.H + 60 * o.Z, i, t = life / 1000 * o.Z; for (i = 0; i < n; i++) each(i, Math.round(mod(R[i] * pw + vx * t * (0.7 + R[i + 700] * 0.6) - o.left, pw) - 30 * o.Z), Math.round(mod(R[i + 350] * ph + vy * t * (0.7 + R[i + 1050] * 0.6) - o.top, ph) - 30 * o.Z)); }
  var flashAt = -9999; G.on('flash', function (e) { if (town && e.town === town.id) { flashAt = K.clock.now; sound('thunder', 300); } });
  function air() {
    var i, w, u, f, z = Math.max(1, Math.round(o.Z)), room = Math.min(1.5, o.W * o.H / (o.Z * o.Z) / 114000) * (K.calm() ? 0.4 : 1); if (!town || !cx) return; hills2(); wade(); if (ash > 0.05) grayness();
    for (i = 0; i < woes.length; i++) {
      w = woes[i]; u = on(w) ? 1 : w.st === 'signs' ? near(w.at - 110, w.at, tick) * 0.7 : 1 - near(w.done || 0, (w.done || 0) + 90, tick);
      if (w.k === 'fire') smokeAndSparks(w);
      else if (w.k === 'twister') { tint('#a9bd8c', (w.hit ? 0.62 : 0.4) * u); if (u > 0.3) { cx.fillStyle = 'rgba(253,248,232,0.4)'; fall(Math.round(46 * room * u), 330, 26, function (i, x, y) { cx.fillRect(x, y, z * (6 + i % 7), z); }); } }
      else if (w.k === 'storm') { tint('#8791b4', 0.66 * u); cx.fillStyle = 'rgba(146,208,236,0.66)'; fall(Math.round(200 * room * u), 250, 500, function (i, x, y) { for (var k = 0; k < 6; k++) cx.fillRect(x + k * z, y + k * z * 2, z, z * 2); }); if (on(w)) sound('gale', 1500); }
      else if (w.k === 'flood' && w.cause === 'rain') tint('#a4adc0', 0.42 * u);
      else if (w.k === 'blizzard') { f = 0.5 + 0.5 * Math.sin(life / 1900) * Math.sin(life / 830); wash('source-over', '#e8f0f6', (0.3 + 0.24 * f) * u); cx.fillStyle = '#fffbef'; fall(Math.round(300 * room * u), 430, 120, function (i, x, y) { cx.fillRect(x, y, z * (i % 3 ? 2 : 3), z); if (i % 5 === 0) cx.fillRect(x + z, y + z, z * 2, z); }); if (on(w)) sound('gale', 1500); }
      else if (w.k === 'drought') tint('#ffe2a4', 0.42 * u);
      else if (w.k === 'eruption') ashfall(w, u, z, room);
    }
    pour(); if (now - flashAt < 260) wash('source-over', '#f4f6ff', Math.floor((now - flashAt) / 65) % 2 ? 0.12 : 0.55);
  }
  function grayness() { tint('#b9b9c4', Math.min(0.5, ash * 0.42)); }
  function ashfall(w, u, z, room) {
    var f, n = (w.falls && w.falls[town.id]) || 0, q = G.byId(S.peaks, w.peak); if (!q) return; if (on(w)) { tint('#6d6678', Math.min(0.78, 0.22 + n * 0.85) * near(0, 60, tick - w.at)); pour(); f = Math.round((170 + 520 * n) * room); cx.fillStyle = G.PAL[4]; fall(f, 20, 34, function (i, x, y) { if (i === f >> 2) cx.fillStyle = G.PAL[3]; if (i === f >> 1) cx.fillStyle = G.PAL[2]; if (i === f * 7 >> 3) cx.fillStyle = G.PAL[1]; x += Math.round(Math.sin(life / 600 + i) * 4) * z; cx.fillRect(x, y, i % 3 === 2 ? z : z * 2, z); if (i > f >> 1 && i % 3 === 0) cx.fillRect(x + z, y + z, z * 2, z); });          /* flakes of ash, the near ones lighter */ sound('rumble', 3600); }
    edge(q, w, n, u);
  }
  /* The mountain itself is somewhere past the edge of the view: a dark sky on that side by day, a red one at night. */
  function edge(q, w, n, u) {
    var dx = P.dx(P.wrap((M.cx || 0) * P.CW + (see.x0 + see.x1) / 2 / T), q.x), dy = q.y - (M.cy || 0) * P.CH - (see.y0 + see.y1) / 2 / T, d = Math.sqrt(dx * dx + dy * dy), i, a, k, s = Math.round(9 * o.Z), red = sky.dark > 0.35 || n > 0.3; if (d < 13 || d > 420) return; dx /= d; dy /= d; k = near(420, 40, d) * u * (on(w) ? 1 : 0.4) * (0.86 + 0.14 * Math.sin(life / 340));
    cx.globalCompositeOperation = red ? 'lighter' : 'multiply'; for (i = 0; i < 9; i++) { a = (1 - i / 9) * k * (red ? 0.36 : 0.3); cx.fillStyle = red ? 'rgb(' + Math.round(210 * a) + ',' + Math.round(72 * a) + ',' + Math.round(26 * a) + ')' : 'rgba(70,60,82,' + a.toFixed(3) + ')'; if (Math.abs(dy) > 0.38) cx.fillRect(0, dy < 0 ? i * s : o.H - (i + 1) * s, o.W, s); if (Math.abs(dx) > 0.38) cx.fillRect(dx < 0 ? i * s : o.W - (i + 1) * s, 0, s, o.H); } cx.globalCompositeOperation = 'source-over';
  }
  /* After the night: only what gives light. */
  function shine() {
    if (!cx || !town || sky.dark < 0.15) return; woes.forEach(function (w) { if (w.k === 'twister') lit(w); }); mountains(function (q, x, y, hot) { if (hot < 2) return; cx.globalAlpha = Math.min(1, sky.dark * 1.2) * (0.8 + 0.2 * Math.sin(life / 260)); K.put(lava(), x - Art.CW / 2, y - Art.CH); cx.globalAlpha = 1; });
    burning.forEach(function (u, id) { var e = K.things.get(id), k, w, h; if (!e || !inView(e.mid, e.base, 40)) return; k = strength(u); w = Math.max(10, Math.round(e.pw * (0.5 + 0.35 * k) / 4) * 4); h = Math.max(8, Math.round(e.ph * (0.45 + 0.5 * k) / 5) * 5); cx.globalAlpha = sky.dark * 0.7; K.put(flame(w, h, id), Math.round(e.mid - w / 2), e.base - Math.round(e.ph * 0.22) - h + (tallNode(e.o) ? 0 : 4)); cx.globalAlpha = 1; });
  }
  /* A twister at night is only seen when there is lightning in it, and there is. */
  function lit(w) { var a = G.woeSpot(w, tick), f = K.calm() ? 0 : Math.floor(life / 58) % Art.TURN, n = Math.floor(life / 90), k = hash(n >> 1, w.id, 8) < 0.16 ? (n % 2 ? 0.95 : 0.6) : 0.3; if (!a || a.k < 0.3) return; if (K.calm()) k = 0.4; cx.globalAlpha = k * Math.min(1, sky.dark * 1.3) * a.k; K.put(pic('fun' + f, function () { return Art.funnel(f); }), a.x * T - Art.FOOT[0], a.y * T - Art.FOOT[1]); cx.globalAlpha = 1; if (k > 0.5) { cx.fillStyle = G.PAL[k > 0.9 ? 'w' : 'O']; var x = a.x * T + (hash(n >> 1, 2, 8) - 0.5) * 40, y = a.y * T - 150, i; for (i = 0; i < 11; i++) { K.dot(Math.round(x), Math.round(y), 2, 5); x += (hash(n >> 1, i, 9) - 0.5) * 11; y += 5; } } }
  /* The ground of a dry summer: a net of small cracks. */
  function cracked() { return pic('dry', function () { var px = new G.Px(128, 128), i, j, x, y, a, n; for (i = 0; i < 34; i++) { x = hash(i, 1, 1) * 128; y = hash(i, 2, 1) * 128; a = hash(i, 3, 1) * TAU; for (j = 0, n = 10 + hash(i, 4, 1) * 18; j < n; j++) { px.set(mod(Math.round(x), 128), mod(Math.round(y), 128), j < 3 || j > n - 4 ? 'c' : 'b'); a += (hash(i, j, 5) - 0.5) * 1.1; x += Math.cos(a) * 1.4; y += Math.sin(a) * 1.1; } } for (i = 0; i < 900; i++) { x = hash(i, 6, 1) * 128; y = hash(i, 7, 1) * 128; if (px.get(Math.floor(x), Math.floor(y)) === '.') px.set(Math.floor(x), Math.floor(y), hash(i, 8, 1) < 0.5 ? 'x' : 'e'); } return px; }); }
  function groundUp() {
    var i, w; if (V.air && V.air.ground) V.air.ground();                     /* puddles, and shadows in the light of a bolt: js/73-weather-view.js */ if (!cx || !town || !M) return; w = first('drought'); if (w && w.st !== 'signs') tiles(cracked(), function (k) { return k === 0 || k === 1 || k === 9 || k === 11 || k === 2; }, 0.8); drawScars(); if (ash > 0.05) tiles(ashGround(ashLevel()), land, 0.92);
    if (pond) pond.h = null; for (i = 0; i < woes.length; i++) if (woes[i].k === 'flood' || woes[i].k === 'wave') { if (woes[i].st !== 'after') flood(woes[i]); }
  }
  V.woe = { shake: shake, ground: groundUp, thing: null, air: air, shine: shine };
  G.on('loaded', function () { scars.clear(); hills = {}; burning.clear(); woes.length = 0; town = null; }); G.on('focus', function () { hills = {}; burning.clear(); woes.length = 0; });

  /* ================================================================ on the map and on the planet
     A small cone for every one of them: a thread of smoke when it sleeps, a tall gray tree by day and a red eye at night when it does not. */
  if (G.far) G.far.woe = function (g, q) {
    var l = G.S && G.S.peaks, i, p, a, hot, n, j, ph, u, x, y, night, c, s, img; if (!l || !l.length) return; S = G.S; life = K.clock.life; for (i = 0; i < l.length; i++) {
      a = l[i]; p = q.toScreen(a.x, a.y); if (!p.seen || p.x < -20 || p.y < -20 || p.x > q.W + 20 || p.y > q.H + 40) continue; hot = hotness(a); x = Math.round(p.x); y = Math.round(p.y); u = q.curl > 0.5 ? 1 : 2; c = Math.cos(P.lat(a.y)) * Math.cos(q.sun.lat) * Math.cos(P.lon(a.x) - q.sun.lon) + Math.sin(P.lat(a.y)) * Math.sin(q.sun.lat); night = q.curl > 0.5 ? c < 0.02 : false;
      if (hot && (night || hot > 1)) for (n = (hot > 1 ? 3 : 2); n > 0; n--) { g.globalAlpha = (night ? 0.26 : 0.17) * (0.85 + 0.15 * Math.sin(q.clock / 300 + n)); s = (4 + n * 5) * u; for (j = -s; j < s; j += u) q.box(x - Math.round(Math.sqrt(s * s - j * j) / u) * u, y - 8 * u + j, Math.round(Math.sqrt(s * s - j * j) / u) * 2 * u, u, n > 1 ? '#e5544e' : '#f7b538'); }
      g.globalAlpha = 1; img = pic('sign' + hot + (u < 2) + night, function () { return Art.sign(hot, u < 2, night); }); g.imageSmoothingEnabled = false; g.drawImage(img, Math.round((x - img.width * u / 2) * q.dpr), Math.round((y - img.height * u + u) * q.dpr), Math.round(img.width * u * q.dpr), Math.round(img.height * u * q.dpr));
      n = hot > 1 ? 9 : hot ? 5 : 3; for (j = 0; j < n; j++) { ph = q.calm ? j / n : mod(q.clock / (hot > 1 ? 2600 : 3800) + j / n, 1); s = Math.round((2 + ph * (hot > 1 ? 5 : 2)) * u); g.globalAlpha = (1 - ph) * (hot > 1 ? 0.95 : hot ? 0.8 : 0.5); q.box(x + ph * ph * 12 * u + Math.sin(ph * 6 + j) * u - s / 2, y - (u < 2 ? 7 : 11) * u - ph * (hot > 1 ? 26 : 13) * u - s / 2, s, s, night ? '#5a5f75' : j % 2 ? '#b5b8c2' : hot > 1 ? '#5a5f75' : '#e4e2dc'); } g.globalAlpha = 1;
      if (a.name && q.curl < 0.5 && q.eye.s < 1.2) { g.font = '400 ' + Math.round(14 * q.dpr) + 'px "Pixelify Sans", ui-monospace, monospace'; g.textAlign = 'center'; c = G.cap(a.name); g.fillStyle = '#1c1326'; for (j = 0; j < 4; j++) g.fillText(c, (x + [-1, 1, 0, 0][j]) * q.dpr, (y + 15 + [0, 0, -1, 1][j]) * q.dpr); g.fillStyle = '#fdf8e8'; g.fillText(c, x * q.dpr, (y + 15) * q.dpr); g.textAlign = 'start'; }
    }
  };

  /* ================================================================ sounds */
  if (G.sound && G.sound.more) G.sound.more(function (s) {
    return {
      rumble: function () { s.hit(0, 0.3, 0.5, 130); s.hit(0.24, 0.3, 0.55, 105); s.hit(0.5, 0.3, 0.42, 120); s.note([46, 34], 0, 0.8, 0.4, 'triangle'); s.note([61, 41], 0.18, 0.6, 0.24, 'triangle'); }, crash: function () { s.hit(0, 0.26, 0.42, 700); s.hit(0.07, 0.2, 0.3, 1500); s.note([150, 48], 0, 0.2, 0.3, 'triangle'); s.hit(0.24, 0.12, 0.16, 2600); },
      gale: function () { s.hit(0, 0.3, 0.09, 700); s.hit(0.22, 0.3, 0.14, 1050); s.hit(0.46, 0.3, 0.16, 820); s.hit(0.7, 0.3, 0.1, 560); s.note([210, 330], 0.1, 0.5, 0.035, 'triangle'); s.note([330, 190], 0.6, 0.5, 0.035, 'triangle'); }, thunder: function () { s.hit(0, 0.12, 0.5, 2200); s.hit(0.08, 0.3, 0.55, 260); s.hit(0.34, 0.3, 0.4, 170); s.note([70, 36], 0.05, 0.9, 0.4, 'triangle'); },
      slosh: function () { s.hit(0, 0.3, 0.1, 620); s.hit(0.26, 0.28, 0.13, 900); s.hit(0.6, 0.3, 0.08, 520); }, surf: function () { s.hit(0, 0.3, 0.2, 520); s.hit(0.2, 0.3, 0.3, 1100); s.hit(0.44, 0.3, 0.34, 1700); s.hit(0.7, 0.3, 0.2, 900); }, crackle: function () { for (var i = 0; i < 7; i++) s.hit(i * 0.09 + hash(Math.floor(now), i, 1) * 0.05, 0.03, 0.05 + hash(Math.floor(now), i, 2) * 0.13, 3600); s.hit(0, 0.3, 0.05, 420); },
      blast: function () { s.hit(0, 0.3, 0.8, 300); s.hit(0.2, 0.3, 0.7, 160); s.note([96, 28], 0, 1.4, 0.6, 'triangle'); s.hit(0.5, 0.3, 0.5, 120); s.hit(0.8, 0.3, 0.34, 100); }, tumble: function () { for (var i = 0; i < 4; i++) { s.hit(i * 0.11, 0.09, 0.3, 380 + hash(i, Math.floor(now), 3) * 300); s.note([120 - i * 12, 60], i * 0.11, 0.08, 0.16, 'triangle'); } }, alarm: function () { for (var i = 0; i < 7; i++) { s.note(784, i * 0.24, 0.3, 0.26, 'triangle'); s.note(1568, i * 0.24, 0.16, 0.09, 'triangle'); } }
    };
  });

  /* ================================================================ notices. When it happens somewhere else, a click goes there. */
  function placeOf(w) { var t = w.town !== null && G.byId(G.S.towns, w.town), c = t && P.originOf(t.id), q = w.peak && G.byId(G.S.peaks, w.peak), a; if (q) return { x: q.x, y: q.y - 5 }; if (!t) return null; a = w.k === 'twister' ? G.woeSpot(w, G.S.tick) : w.k === 'fire' && w.fx ? { x: w.fx, y: w.fy } : w.k === 'slide' ? { x: w.way[2], y: w.way[3] } : null; if (a && (w.k !== 'twister' || w.hit || G.dist(a.x, a.y, t.camp.x, t.camp.y) > 0)) return { x: P.wrap(c.x + a.x), y: c.y + a.y }; return { x: P.wrap(c.x + t.camp.x), y: c.y + t.camp.y }; }
  G.on('woe', function (e) {
    var w = e.woe, S = G.S, t, l, text, far; if (!w || !G.ui || !G.ui.note || !G.game || G.game.state !== 'playing') return; t = w.town !== null ? G.byId(S.towns, w.town) : null; if (!t && e.what !== 'strikes') return; far = t && t.id !== G.focus;
    if (e.what === 'signs' && t && G.sound && G.sound.play && t.earth && t.earth.ways.bell && !far && G.game.speed <= 3) G.sound.play('alarm'); if (e.what === 'strikes' && w.k === 'eruption' && G.game.speed <= 3) G.sound.play('blast');
    if (e.what === 'learned' || !(e.what === 'strikes' ? w.force > 1 : e.what === 'ends' ? w.force > 2 && !w.fade : e.what === 'signs' && (w.force > 3 || w.k === 'eruption'))) return;
    l = S.log.slice(-5).reverse().filter(function (q) { return q.kind === 'woe' && q.t >= S.tick - 2; })[0]; text = l ? l.text : ''; if (!text) return; if (text.length > 170) text = text.slice(0, text.indexOf('. ', 70) + 1 || 170);
    G.ui.note(text + (far && e.what !== 'ends' ? ' Go and see.' : ''), { pic: G.WOE.icon(w.k), kind: 'woe' + e.what, gold: e.what === 'ends' && !w.dead.length, ms: 9000, act: function () { var p = placeOf(w); if (far && G.focusTown) G.focusTown(t.id); if (p && V.flyTo) V.flyTo(p.x, p.y); } });
  });
  /* One line on the card of a town: what can happen there. The card is made in js/90-ui.js (or js/91-society-ui.js), so it is only added to here. */
  var carded = 0;
  function cardLine() {
    var c = document.querySelector('.card.town'), h, t, p, a, text; if (!c || !G.riskWords) return; h = c.querySelector('.title'); t = h && G.S.towns.filter(function (q) { return q.name === h.textContent; })[0]; if (!t) return; text = G.riskWords(t); p = c.querySelector('.risk');
    if (!p) { a = c.querySelector('p.dim'); if (!a) return; p = document.createElement('p'); p.className = 'dim risk'; a.parentNode.insertBefore(p, a.nextSibling); } if (p.textContent !== text) p.textContent = text; if (p.hidden !== !text) p.hidden = !text;
  }
})();
