/* Garden of Two — what moves on the land itself: foam that runs up the beach and back, light that wanders on lakes and seas, the current of the rivers, waterfalls, rings on still water, and the wind
   that goes through the grass, blows dust over dry land and lets the snow sparkle.
   Water moves the way it did in the old games: its pixels stay where they are and only their colors take turns. js/64-ground.js has given every one of them a number (G.ground.codes says which means what),
   here every number gets the color it has at this moment. Whatever is not water is a handful of dots, placed by the same dice every time.
   It is called for every picture, between the land and everything that stands on it. Whoever has asked their computer for less motion sees the land as it was painted. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, L = G.ground, T = 16, S = 256, TAU = Math.PI * 2, hash = G.hash; if (!K || !K.ctx || !L || !L.codes) return;
  var GRASS = 0, MEADOW = 1, WOODS = 2, SAND = 3, SHALLOW = 5, DEEP = 6, GARDEN = 9, DRY = 11, JUNGLE = 12;
  function mod(a, n) { return ((a % n) + n) % n; }
  function smooth(k) { return k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k); }
  var paint32 = {}; function tint(c) { var q; return c === '.' ? 0 : paint32[c] || (q = G.rgb(c), paint32[c] = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0); }

  /* ================================================================ water: which color every number has now */
  var lut = new Uint32Array(256), lutAt = -1e9, lutOf = -1;
  function mix(now, season) {
    var t = now / 1000, i, l, p, s, u, f, ph, c, cold = season === 3; if (now - lutAt < 70 && lutAt <= now && lutOf === season) return; lutAt = now; lutOf = season;
    /* A beach: a wave comes in, runs up the sand, and slides back more slowly than it came. The eight stretches of a beach do that one after the other. */
    for (p = 0; p < 8; p++) {
      ph = mod(t / 5.4 + p * 0.115, 1); u = ph < 0.34 ? 1 - smooth(ph / 0.34) : smooth((ph - 0.34) / 0.56); f = -4.4 + 6.2 * u;          // f: where its edge is, in pixels, below 0 on the sand
      for (l = 0; l < 16; l++) {
        s = l - 5.5; c = '.';
        if (s < f) c = s > -4.6 ? cold ? '2' : 'R' : '.'; else if (s < f + 1) c = ph < 0.42 ? 'w' : 'O'; else if (s < f + 2) c = ph < 0.42 ? 'O' : 'o'; else if (s < 1.6) c = 'o';
        if (ph > 0.52) { u = 1.8 + (1 - ph) / 0.48 * 8; if (s >= u - 0.5 && s < u + 0.5) c = ph > 0.8 ? 'w' : 'O'; }          // the next one is on its way
        lut[1 + l * 8 + p] = tint(c);
      }
    }
    for (p = 0; p < 8; p++) { u = Math.sin(t * 1.25 + p * 0.9) + 0.5 * Math.sin(t * 0.7 + p * 2.3); lut[129 + p] = tint(u > 0.55 ? 'O' : 'o'); lut[137 + p] = tint(u > 0.95 ? 'o' : '.'); }
    l = Math.floor(t * 4.6); for (i = 0; i < 16; i++) { s = i + l & 15; lut[145 + i] = tint(s === 0 ? 'O' : s < 3 ? 'o' : 'n'); lut[161 + i] = tint(s === 0 ? 'o' : s < 3 ? 'n' : 'm'); }
    u = Math.round(8 + 3.4 * Math.sin(t * 0.42)); f = Math.round(8 + 5 * Math.sin(t * 0.27 + 2)); for (i = 0; i < 16; i++) { s = i === u || i === f; lut[177 + i] = tint(s ? 'o' : 'n'); lut[193 + i] = tint(s ? 'n' : 'm'); lut[209 + i] = tint(s ? 'm' : 'l'); }
    l = Math.floor(t * 13); for (i = 0; i < 16; i++) { s = i + l & 15; lut[225 + i] = tint(s < 4 ? 'w' : s < 8 ? 'O' : s < 12 ? 'o' : cold ? 'O' : 'n'); }
  }
  /* The squares of water in view. One of them is colored anew with every picture, the one that has waited longest: so it costs the same however much water there is. */
  var pools = new WeakMap(), kept = [], round = 0;
  function pool(q, m, n) {
    var all = pools.get(m), p; if (!all) pools.set(m, all = {}); p = all[n]; if (p) return p;
    p = all[n] = { cv: document.createElement('canvas'), at: -1e9, of: -1, news: 0, x0: S, y0: S, x1: 0, y1: 0, used: 0, home: all, n: n }; p.cv.width = p.cv.height = S; p.pen = p.cv.getContext('2d'); kept.push(p);
    if (kept.length > 90) { kept.sort(function (a, b) { return a.used - b.used; }); kept.splice(0, 20).forEach(function (o) { delete o.home[o.n]; }); } return p;
  }
  function measure(p, part) {                              // the part of the square that has water in it
    var x, y, i, q; p.x0 = p.y0 = S; p.x1 = p.y1 = 0; for (y = 0, i = 0; y < S; y++) for (x = 0; x < S; x++, i++) if (part[i]) { if (x < p.x0) p.x0 = x; if (x >= p.x1) p.x1 = x + 1; if (y < p.y0) p.y0 = y; p.y1 = y + 1; }
    p.im = p.x1 > p.x0 ? p.pen.createImageData(p.x1 - p.x0, p.y1 - p.y0) : null; p.out = p.im && new Uint32Array(p.im.data.buffer); p.pen.clearRect(0, 0, S, S);
  }
  function color(p, part) {
    var x, y, i, o = 0; if (!p.im) return; for (y = p.y0; y < p.y1; y++) for (x = p.x0, i = y * S + x; x < p.x1; x++) p.out[o++] = lut[part[i++]]; p.pen.putImageData(p.im, p.x0, p.y0);
  }
  function water(cx, m, now, season, x0, y0, x1, y1) {
    var q = L.codes(m), a, b, n, part, p, oldest = null, old = 1e18, fresh = 0; if (!q) return; round++;
    for (b = Math.max(0, y0 * T >> 8); b <= Math.min(q.rows - 1, y1 * T - 1 >> 8); b++) for (a = Math.max(0, x0 * T >> 8); a <= Math.min(q.cols - 1, x1 * T - 1 >> 8); a++) {
      n = b * q.cols + a; part = q.parts[n]; if (!part) continue; p = pool(q, m, n); p.used = round;
      if (p.news !== q.news[n]) { if (fresh > 1) continue; fresh++; p.news = q.news[n]; measure(p, part); mix(now, season); color(p, part); p.at = now; p.of = season; }
      else if (p.im && (p.at < old || p.of !== season)) { old = p.of !== season ? -1 : p.at; oldest = p; }
      if (p.im) cx.drawImage(p.cv, a * S, b * S);
    }
    if (oldest && !fresh && now - oldest.at > 85) { mix(now, season); color(oldest, q.parts[oldest.n]); oldest.at = now; oldest.of = season; }
  }

  /* ================================================================ rings on still water, crests on the open sea: every square of a few tiles has its own times for them */
  var inks = {}; function hex(c) { return G.PAL[c]; }
  function wet(m, x, y) { var k; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return 0; k = m.t[y * m.w + x]; return k === SHALLOW ? 1 : k === DEEP ? 2 : 0; }
  function rings(cx, m, now, x0, y0, x1, y1) {
    var N = 4, a, b, x, y, u, r, w, life, no, ph, rain = K.sky.wet > 0.25, lap = rain ? 900 : 9000, long = rain ? 520 : 1100;
    for (b = Math.floor(y0 / N); b * N < y1; b++) for (a = Math.floor(x0 / N); a * N < x1; a++) {
      life = now + hash(a, b, 301) * lap; no = Math.floor(life / lap); u = life - no * lap; if (u > long) continue; x = a * N * T + hash(a * 7 + no, b, 302) * N * T | 0; y = b * N * T + hash(a, b * 7 + no, 303) * N * T | 0;
      w = wet(m, x >> 4, y >> 4); if (!w || !wet(m, (x - 9) >> 4, y >> 4) || !wet(m, (x + 9) >> 4, y >> 4) || !wet(m, x >> 4, (y - 7) >> 4) || !wet(m, x >> 4, (y + 7) >> 4)) continue;
      ph = u / long; r = 1 + Math.floor(ph * 5); cx.fillStyle = hex(w === 1 ? ph < 0.5 ? 'O' : 'o' : ph < 0.5 ? 'o' : 'n');
      if (r < 2) cx.fillRect(x, y, 2, 1); else { u = Math.max(1, r - 1); cx.fillRect(x - u, y - (r >> 1) - 1, u * 2, 1); cx.fillRect(x - u, y + (r >> 1) + 1, u * 2, 1); cx.fillRect(x - r - 1, y - (r >> 2), 1, 1 + (r >> 1)); cx.fillRect(x + r, y - (r >> 2), 1, 1 + (r >> 1)); }
    }
  }
  var CREST = [[[1, 0, 3]], [[0, 1, 1], [1, 0, 4], [5, 1, 1]], [[0, 1, 2], [2, 0, 4], [6, 1, 2]], [[0, 1, 1], [2, 0, 3], [6, 1, 1]], [[2, 0, 2]]];
  function crests(cx, m, now, x0, y0, x1, y1, wind) {
    var N = 3, a, b, i, x, y, u, l, no, life, lap = 5200 / (1 + 2 * wind), c;
    for (b = Math.floor(y0 / N); b * N < y1; b++) for (a = Math.floor(x0 / N); a * N < x1; a++) {
      life = now + hash(a, b, 311) * lap; no = Math.floor(life / lap); u = life - no * lap; if (u > 1500 || hash(a + no * 3, b, 312) > 0.55) continue; x = a * N * T + (hash(a * 5 + no, b, 313) * N * T | 0); y = b * N * T + (hash(a, b * 5 + no, 314) * N * T | 0);
      if (wet(m, x >> 4, y >> 4) !== 2 || wet(m, (x + 24) >> 4, y >> 4) !== 2 || wet(m, (x - 24) >> 4, y >> 4) !== 2 || wet(m, x >> 4, (y + 24) >> 4) !== 2 || wet(m, x >> 4, (y - 24) >> 4) !== 2) continue;
      x += Math.floor(u / 260); l = CREST[Math.min(4, Math.floor(u / 300))]; cx.fillStyle = hex(u > 250 && u < 1100 ? 'O' : 'o'); for (i = 0; i < l.length; i++) cx.fillRect(x + l[i][0], y + l[i][1], l[i][2], 1);
    }
  }

  /* ================================================================ the wind in the grass: it comes with the gusts that bend the trees (gust() in js/70-view.js) and makes the blades turn their light side */
  var COLORS = [];          // per kind of ground and season: the two colors of a blade in the wind
  COLORS[GRASS] = COLORS[GARDEN] = ['jL', 'jL', 'xQ', '']; COLORS[MEADOW] = ['jj', 'xj', 'Ex', '']; COLORS[WOODS] = ['GM', 'GM', 'JR', '']; COLORS[JUNGLE] = ['ji', 'ji', 'ji', 'ji']; COLORS[DRY] = ['EQ', 'EQ', 'EQ', '']; COLORS[SAND] = ['EE', 'EE', 'EE', ''];
  function band(cx, m, season, from, to, power) {          // from, to: the gust, in tiles behind its front
    var s = K.see, blow = mod(K.sky.blow || 0, 80) - 6, b, a, y, x, front, a1, q, k, c, last = '', i, w = m.w * T, h = m.h * T, y0 = Math.max(0, s.y0), y1 = Math.min(h - 1, s.y1);
    if (blow - from < -4 || blow - to > (s.x1 - s.x0) / T + (s.y1 - s.y0) / T * 0.25) return;
    for (i = 0; i < 2; i++) for (b = Math.ceil(y0 / L.BH); b * L.BH < y1; b++) {
      front = s.x0 + (blow - 0.25 * (b * L.BH - s.y0) / T) * T; a = Math.max(0, Math.floor(Math.max(s.x0, front - to * T) / L.BW)); a1 = Math.min(w, s.x1, front - from * T) / L.BW;
      for (; a < a1; a++) {
        q = L.blade(m, a, b); if (!q || q.light !== i || q.luck > power) continue; k = COLORS[q.kind]; k = k && k[season]; if (!k) continue; c = hex(k[i]); if (c !== last) cx.fillStyle = last = c; x = q.x; y = q.y;
        if (q.kind === SAND || q.kind === DRY && !q.grass) { cx.fillRect(x, y, 4, 1); cx.fillRect(x + 3, y - 1, 3, 1); } else { cx.fillRect(x + 1, y, 1, 1); cx.fillRect(x + 2, y - 1, 1, 1); if (i) cx.fillRect(x, y + 1, 1, 1); }
      }
    }
  }

  /* ================================================================ snow that sparkles in the sun */
  function sparkle(cx, m, now, x0, y0, x1, y1) {
    var N = 2, LAP = 4400, a, b, x, y, u, no, life, k;
    for (b = Math.floor(y0 / N); b * N < y1; b++) for (a = Math.floor(x0 / N); a * N < x1; a++) {
      life = now + hash(a, b, 321) * LAP; no = Math.floor(life / LAP); u = life - no * LAP; if (u > 480) continue; x = a * N * T + (hash(a * 3 + no, b, 322) * N * T | 0); y = b * N * T + (hash(a, b * 3 + no, 323) * N * T | 0);
      if (x < 0 || y < 0 || x >= m.w * T || y >= m.h * T) continue; k = m.t[(y >> 4) * m.w + (x >> 4)]; if (k === SHALLOW || k === DEEP || L.worn(m, x >> 4, y >> 4) > 1) continue;
      cx.fillStyle = hex('o'); if (u > 110 && u < 370) { cx.fillRect(x - 1, y, 3, 1); cx.fillRect(x, y - 1, 1, 3); } if (u > 190 && u < 290) { cx.fillRect(x - 2, y, 5, 1); cx.fillRect(x, y - 2, 1, 5); } cx.fillStyle = hex('w'); cx.fillRect(x, y, 1, 1);
    }
  }

  /* Feet have made a path broader, or grass has begun to close it: the display paints those tiles again, a few at a time. */
  var asked = 0; function tread(m, now, x0, y0, x1, y1) { if (now < asked && asked - now < 1000) return; asked = now + 450; L.tend(m, x0, y0, x1, y1, 3).forEach(function (e) { G.emit('ground', e); }); }

  /* cx is set up so that one unit is an art pixel of this land; x0 to y1 are the tiles in view. */
  function shimmer(cx, now, x0, y0, x1, y1, land) {
    var m = land || G.S.map, season = K.season(), sky = K.sky, wind; if (!m || !m.t || x1 <= x0 || y1 <= y0) return; if (!land) tread(m, now, x0, y0, x1, y1); if (K.calm()) return;
    wind = V.air ? V.air.state.wind || 0 : 0; water(cx, m, now, season, x0, y0, x1, y1);
    if (K.sheet().Z >= 2) { rings(cx, m, now, x0, y0, x1, y1); crests(cx, m, now, x0, y0, x1, y1, wind); }
    band(cx, m, season, 0, 2.4, 0.9); band(cx, m, season, 3.2, 4.8, 0.5);
    if (season === 3 && sky.dark < 0.35 && sky.gray < 0.5) sparkle(cx, m, now, x0, y0, x1, y1);
  }
  L.shimmer = shimmer;
  /* The same for a wild land next to it: called by js/70-view.js while everything is measured from the corner of that land. */
  L.stir = function (land) {
    var o = K.sheet(), s = K.see, cx = o.cx; if (!land.t) return; cx.setTransform(o.Z, 0, 0, o.Z, -o.left, -o.top);
    shimmer(cx, K.clock.now, Math.max(0, Math.floor(s.x0 / T)), Math.max(0, Math.floor(s.y0 / T)), Math.min(land.w, Math.ceil(s.x1 / T)), Math.min(land.h, Math.ceil(s.y1 / T)), land); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1;
  };
})();
