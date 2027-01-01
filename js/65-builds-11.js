/* Garden of Two — buildings, part 11: where people go down into the ground. A pit that gets wider and deeper; a way into the mountain between props and beams, beside it a shaft with a windlass that becomes a
   winding tower; the house of the pump; a derrick and the nodding pump that comes after it; and beside each of them the heap of what nobody wanted.
   o.look = {stage 0..2, heap 0..4, gear: {lamp, cart, windlass, pump ...}} says how far they have come (js/41-digging.js writes it into b.look). Without it a middling one is drawn. Where there is an o.look
   the display shows no parts, so what moves there are whole pictures (frames). */
(function () {
  'use strict';
  const B = G._.brush, TAU = B.TAU, hash = G.hash, noise = B.noise, clamp = B.clamp, kind = o => Math.max(0, Math.min(3, Math.floor((o.v || 0) * 4)));
  const lookOf = (o, stage) => { const l = o.look || {}; return { stage: clamp(l.stage === undefined ? stage : l.stage + 1, 1, 3), heap: l.heap === undefined || l.heap === null ? 2 : clamp(l.heap, 0, 4), gear: l.gear || { lamp: true } }; };
  /* One thing on its own sheet, with its line, laid over the picture. x, y, w, h: the part of the picture it lies in, which is quicker than a sheet as large as all of it; the numbers in draw stay the same. */
  const S = G.Px.prototype, lay = (px, draw, x, y, w, h) => {
    const q = new G.Px(w || px.w, h || px.h); if (w) { q.set = (a, b, c) => S.set.call(q, Math.round(a) - x, Math.round(b) - y, c); q.get = (a, b) => S.get.call(q, a - x, b - y); q.shadeAt = (a, b) => S.shadeAt.call(q, a - x, b - y); }
    draw(q); return px.blit(q.contour(), x || 0, y || 0);
  }, sized = (px, w, h) => { px.w = w; px.h = h; px.d = new Array(w * h).fill('.'); px.dim = null; return px; };
  /* Timber: upright, lying, leaning. Lit from the left and from above. */
  const stud = (q, x, y0, y1, w, t) => { t = t || 'edcb'; w = w || 4; for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) q.set(x + i, y, i === 0 ? t[hash(y >> 2, x, 3) < 0.4 ? 0 : 1] : i === w - 1 ? t[3] : hash(x + i, y >> 2, 5) < 0.18 ? t[3] : t[i === 1 && w > 3 ? 1 : 2]); return q; };
  const beam = (q, x0, x1, y, h, t) => { t = t || 'edcb'; h = h || 4; for (let x = x0; x <= x1; x++) for (let j = 0; j < h; j++) q.set(x, y + j, x === x0 && j < h - 1 ? 'E' : j === 0 ? t[hash(x >> 2, y, 7) < 0.25 ? 1 : 0] : j === h - 1 ? t[3] : hash(x >> 2, y + j, 8) < 0.2 ? t[3] : t[j === 1 && h > 3 ? 1 : 2]); return q; };
  const strut = (q, x0, y0, x1, y1, w, t) => { t = t || 'dcb'; w = w || 3; for (let i = 0; i < w; i++) q.line(x0 + i, y0, x1 + i, y1, t[Math.floor(i * 3 / w)]); return q; };
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.']], DRY = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  const grass = (px, o, list) => list.forEach(([x, y, n]) => { const m = DRY[o.season], t = TUFTS[(n === undefined ? x + y : n) % 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); });

  /* Rock as it stands in the ground: large broken faces, light from the top left, darker toward the foot and to the right. inside(x, y) says where it is, cw and ch how large the faces are. */
  function crag(q, x0, y0, x1, y1, inside, cw, ch, seed, tones) {
    tones = tones || 'w12345I'; const nx = Math.ceil((x1 - x0 + 1) / cw) + 2, ny = Math.ceil((y1 - y0 + 1) / ch) + 2, face = [];
    for (let v = 0; v < ny; v++) for (let u = 0; u < nx; u++) face.push([x0 + (u - 0.5 + (hash(u, v, seed) - 0.5) * 0.8) * cw, y0 + (v - 0.5 + (hash(u, v, seed + 1) - 0.5) * 0.7) * ch, hash(u, v, seed + 2), hash(u, v, seed + 3)]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(x, y)) continue; let a = 99, b = 99, best = null; const gx = Math.floor((x - x0) / cw) + 1, gy = Math.floor((y - y0) / ch) + 1;
      for (let v = Math.max(0, gy - 1); v <= gy + 1 && v < ny; v++) for (let u = Math.max(0, gx - 1); u <= gx + 1 && u < nx; u++) { const p = face[v * nx + u], m = (x - p[0]) / cw, n = (y - p[1]) / ch, d = m * m + n * n; if (d < a) { b = a; a = d; best = p; } else if (d < b) b = d; }
      const m = x - best[0], n = y - best[1], cut = m * (0.6 + best[3]) + n * 0.9 > (best[2] - 0.4) * 5, far = (x - x0) / (x1 - x0) * 1.1 + (y - y0) / (y1 - y0) * 0.5; let c = 1.1 + far + (cut ? 1.2 : 0) + (best[2] - 0.5) * 1.4; if (Math.sqrt(b) - Math.sqrt(a) < 0.1) c += m + n > 0 ? 1.6 : -1.1; q.set(x, y, tones[clamp(Math.round(c), 0, tones.length - 1)]);
    }
    return q;
  }
  /* What came up and was of no use: earth and broken stone, n from 0 (nothing yet) to 4. */
  function heap(px, o, cx, foot, n, seed) {
    if (!n) return; const r = [0, 8, 11, 14, 17][n], h = [0, 7, 11, 16, 21][n], top = x => foot - h * (1 - Math.pow(Math.min(1, Math.abs((x - cx) / (r + 0.5))), 1.35)) + (noise(x / 2.6, 1, seed) - 0.5) * 3.4;
    lay(px, q => {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.max(0, Math.round(top(x))); y <= foot; y++) { const u = (x - cx) / r, l = 0.62 - u * 0.42 - (y - top(x)) / h * 0.34 + (noise(x / 3, y / 2, seed + 1) - 0.5) * 0.6; q.set(x, y, l > 0.8 ? 'P' : l > 0.5 ? 'R' : l > 0.16 ? 'T' : '@'); }
      for (let i = 0; i < 4 + n * 4; i++) { const a = (hash(i, seed, 11) - 0.5) * 1.8, x = Math.round(cx + a * r) - 1, y = Math.round(top(x + 1) + hash(i, seed, 12) * (foot - top(x + 1) - 2)); if (y > foot - 2) continue; q.stamp(x, y, [['.12', '234', '345'], ['12.', '234', '.45'], ['.w1.', '1233', '2345'], ['23', '45']][i % 4].slice(0, foot - y + 1)); }
      if (o.season === 3) for (let x = Math.floor(cx - r); x <= cx + r; x++) { let y = foot - h - 6; while (y < foot && q.get(x, y) === '.') y++; if (y < foot - 2) q.set(x, y, 'w').set(x, y + 1, noise(x / 3, 2, seed) > 0.4 ? 'w' : 'O'); }
    }, Math.floor(cx - r) - 2, foot - h - 6, 2 * r + 5, h + 9);
  }
  const FLAME = [['..x..', '.xXu.', '.xXv.', 'uXXv.', '.uvu.'], ['...x.', '.uXx.', 'uxXv.', '.vXXu', '.uvu.'], ['.x...', '.xXu.', '.vXxu', 'uXXv.', '.uvu.'], ['..u..', '.xXx.', 'uxXv.', 'uvXv.', '.uvu.']];
  /* Lantern or torch: whoever has no lamp yet makes do with a stick and pitch. x, y: where it hangs. */
  function light(px, o, x, y, l, f) { if (l.gear.lamp) { px.set(x + 1, y - 1, 'I'); lay(px, q => q.lantern(x - 1 + [0, 0, 1, 1, 1, 0, 0, 0][f % 8], y, o.night), x - 3, y - 2, 9, 10); } else { lay(px, q => stud(q, x, y, y + 9, 2, 'ddcb'), x - 2, y - 2, 6, 14); px.rect(x - 1, y - 1, 4, 2, 'K'); if (o.night) px.stamp(x - 2, y - 6, FLAME[f % 4]); else px.set(x, y - 2, 'q'); } }
  /* A cart seen from the front, coming toward us on its rails: size 0 deep in the dark, 2 out here. */
  const CART = [['.4I5I4.', 'aabbbba', 'abbbbaa', '.a.k.a.'], ['.2435I42.', '3I43I5434', 'cddddddcb', 'bccccccba', '.bccccba.', '.4.....4.'], ['...12.34....', '.2w1331224..', '2331233542t4', 'eddddddddddc', 'dcccccccccba', '4cbcbbcbcb45', '.cccccccbba.', '.bbbbbbbbba.', '.344....345.', '.45......45.']], EMPTY = ['............', '............', '............', 'eddddddddddc', 'daaaaaaaaaaa', '4cbcbbcbcb45', '.cccccccbba.', '.bbbbbbbbba.', '.344....345.', '.45......45.'];
  function cart(px, cx, foot, size, full) { const r = size === 2 && !full ? EMPTY : CART[size], w = r[0].length; lay(px, q => q.stamp(Math.round(cx - w / 2 + 0.5), foot - r.length + 1, r), Math.round(cx - w / 2) - 2, foot - r.length - 1, w + 5, r.length + 4); }

  /* ================================================================ the pit, seen from above. Three sizes in one place of 4 x 3 */
  G.defBuild('quarry', { sw: 78, sh: 72, frames: 8, ms: 260, snow: false, line: false, lights: [], draw(px, o) {
    const l = lookOf(o, 2), s = l.stage, f = o.frame % 8, cx = [0, 34, 36, 39][s], cy = [0, 50, 47, 44][s], rx = [0, 20, 27, 35][s], ry = [0, 11, 16, 20][s], n = s + 1, seed = Math.floor((o.v || 0) * 7), cold = o.season === 3; let x, y, i;
    const hi = k => [5, 6, 7, 6][k] + (s > 2 ? 1 : 0), drop = k => { let d = 0; for (let j = 0; j < k; j++) d += hi(j) * 0.55; return d; };
    const M = Array.from({ length: n + 1 }, (_, k) => {                          // where each step reaches, looked up from here on
      const m = new Uint8Array(78 * 72), a = rx - k * (s > 2 ? 7 : 7.6), b = ry - k * (s > 2 ? 3.7 : 4), mx = cx + k * 0.8, my = cy + drop(k), rough = Array.from({ length: 26 }, (_, i) => (hash(i, k, seed) - 0.5) * 0.16); if (a <= 0 || b <= 0) return m;
      for (let v = Math.max(0, Math.ceil(my - b * 1.05)); v <= Math.min(71, my + b * 1.05); v++) { const q = Math.pow(Math.abs(v - my) / b, 2.6); for (let u = Math.max(0, Math.ceil(mx - a * 1.05)); u <= Math.min(77, mx + a * 1.05); u++) { const d = q + Math.pow(Math.abs(u - mx) / a, 2.6); if (d < 0.92 || d < 1.08 && d <= 1 + rough[Math.floor((Math.atan2((v - my) / b, (u - mx) / a) + 4) * 3.4)]) m[v * 78 + u] = 1; } }
      return m;
    }), inside = (x, y, k, down) => { y -= down || 0; return x >= 0 && x < 78 && y >= 0 && y < 72 && M[k][y * 78 + x] === 1; };
    /* the trampled rim */
    lay(px, q => { for (y = Math.max(0, cy - ry - 5); y < 71; y++) for (x = 1; x < 77; x++) { const u = (x - cx) / (rx + 4), v = (y - cy) / (ry + 4), e = u * u * Math.sqrt(Math.abs(u)) + v * v * Math.sqrt(Math.abs(v)); if (e > 1.13 || inside(x, y, 0) && inside(x, y - 1, 0) || e > 0.88 && e > 1 + (noise(x / 4, y / 3, seed) - 0.5) * 0.24) continue; const m = noise(x / 6, y / 3, seed + 1); q.set(x, y, m > 0.66 ? 'P' : m < 0.26 ? 'T' : 'R'); } });
    for (let k = 0; k < n; k++) for (y = 0; y < 72; y++) for (x = 0; x < 78; x++) {          // each step: the wall behind it, then its floor
      if (!inside(x, y, k)) continue; if (!inside(x, y - 1, k)) { px.set(x, y, k ? '4' : '@'); continue; } const u = (x - cx) / rx, wall = inside(x, y, k, hi(k)) ? 0 : 1;
      if (wall) { let t = 0; while (t < 12 && inside(x, y - t, k)) t++; const col = Math.floor((x + 40 + (hash(t >> 2, k, seed) * 3 | 0)) / 5), e = (x + 40 + (hash(t >> 2, k, seed) * 3 | 0)) % 5, v = 1.5 + k * 0.8 - u * 0.9 + (hash(col, k * 3 + (t >> 2), seed + 2) - 0.5) * 1.5 + (e === 4 ? 1.2 : e === 0 ? -0.5 : 0) + (t % 4 === 3 ? 0.7 : 0); px.set(x, y, k === 0 ? 'PRRT@@'[clamp(Math.round(v), 0, 5)] : 'w123455I'[clamp(Math.round(v + 0.2), 0, 7)]); }
      else { const dark = !inside(x - 4, y - 3, k, hi(k)), m = noise(x / 5, y / 2.4, seed + 5 + k); px.set(x, y, k === 0 ? (dark ? '@' : m > 0.6 ? 'R' : 'T') : ['', '1223', '2334', '3445'][k][(dark ? 2 : 0) + (m > 0.6 ? 0 : 1)]); if (!dark && hash(x, y, 24) < 0.03) px.set(x, y, '1').set(x + 1, y, '4'); }
    }
    if (s > 1 && !cold) { const a = cx + Math.round(rx * 0.12), b = cy + Math.round(drop(n - 1)) + 4; for (y = -2; y <= 2; y++) for (x = -6; x <= 6; x++) if (x * x / 36 + y * y / 4.4 <= 1) px.set(a + x, b + y, y < -1 ? 'l' : (x + f) % 7 === 0 && y ? 'o' : 'm'); }         // rain and ground water
    /* ladders, blocks that have been split off, a row of wedges */
    if (s > 1) lay(px, q => { const a = cx - Math.round(rx * 0.66), b = cy - Math.round(ry * 0.42); for (i = 0; i < 18; i++) { const m = a + (i >> 1); q.set(m, b + i, 'e').set(m + 1, b + i, 'c').set(m + 6, b + i, 'd').set(m + 7, b + i, 'b'); if (i % 4 === 2) q.rect(m + 2, b + i, 4, 1, 'E').rect(m + 2, b + i + 1, 4, 1, 'b'); } });
    [[0.3, 0.5], [-0.16, 0.78], [0.56, 0.34]].slice(0, s).forEach(([u, v], j) => lay(px, q => { const a = cx + Math.round(rx * u), b = cy + Math.round(ry * v); q.stamp(a, b - 6, j % 2 ? ['.ww111.', 'w111122', '1222234', '2333345', '2333345', '.33445.'] : ['.www11111.', 'w111112223', '2222223344', '2333333345', '2333333345', '.33333445.']); [2, 5, 8].forEach(m => { if (j % 2 === 0) q.set(a + m, b - 5, 'I'); }); }));
    lay(px, q => { const a = cx + Math.round(rx * 0.05), b = cy + ry + (s > 2 ? -1 : 1); q.stamp(a, b - 5, ['.dedede.', 'ed1dc2db', 'dcdcdcdb', 'edcdcdca', '.bcbcba.']).line(a + 11, b, a + 15, b - 7, 'd').line(a + 12, b, a + 16, b - 7, 'b').stamp(a + 12, b - 10, ['.334.', '3...5', '4....']); });
    if (s > 2) {                                                                // a mast with a boom and a rope that lifts the blocks; the block sways a little
      const w = [0, 0, 1, 1, 1, 0, 0, -1][f]; lay(px, q => { strut(q, 74, 66, 66, 40, 2); stud(q, 65, 8, 67, 4); strut(q, 65, 20, 40, 7, 3); strut(q, 65, 34, 54, 16, 2); q.rect(63, 65, 9, 4, 'c').rect(63, 65, 9, 1, 'e').rect(63, 68, 9, 1, 'a').rect(63, 48, 8, 4, 'E').rect(63, 49, 8, 1, 'd').rect(63, 51, 8, 1, 'd').rect(71, 49, 2, 5, '3').rect(64, 6, 6, 2, '3').rect(64, 6, 6, 1, '1'); if (cold) q.rect(65, 5, 4, 2, 'w'); });
      for (y = 9; y < 30; y++) px.set(41 + Math.round(w * (y - 9) / 21), y, y % 3 ? 'E' : 'd'); px.line(66, 48, 42, 8, 'd'); lay(px, q => q.stamp(36 + w, 30, ['....4....', '...3.4...', '..3...4..', 'www111112', 'w11112223', '122223334', '233333445', '233334445']));
    }
    heap(px, o, s === 1 ? 65 : s === 2 ? 66 : 14, 69, l.heap, 31 + seed);
    if (s < 3) lay(px, q => { stud(q, s === 2 ? 5 : 10, 40, 68, 3); beam(q, s === 2 ? 4 : 9, s === 2 ? 11 : 16, 42, 2); }); light(px, o, s === 3 ? 70 : s === 2 ? 10 : 15, s === 3 ? 30 : 45, l, f);
    if (cold) for (y = 0; y < 72; y++) for (x = 0; x < 78; x++) { const c = px.get(x, y); if (c === '.') continue; if ((c === 'P' || c === 'R') && !inside(x, y, 0) && noise(x / 5, y / 3, 41) > 0.34) px.set(x, y, hash(x, y, 42) < 0.16 ? 'O' : 'w'); else if ((c === 'T' || c === 'R') && inside(x, y, 0) && !inside(x, y, 1) && inside(x, y, 0, hi(0)) && noise(x / 4, y / 2, 43) > 0.4) px.set(x, y, 'w'); }
    grass(px, o, s === 1 ? [[8, 62], [48, 66], [20, 38]] : s === 2 ? [[4, 70], [50, 68], [62, 32]] : [[36, 70], [60, 71], [5, 32]]);
  } });

  /* ================================================================ the mine: a way into the rock between props and beams, and beside it the shaft: a rope and a bucket, then a windlass under a roof, then a tower with a
     wheel. Foot of 3 x 2 */
  const DOOR = 30, SHAFT = 62, ROLL = [9, 9, 0, 1, 2, 2, 2, 2, 5, 1, 0, 9], LIFT = [0, 1, 3, 5, 7, 9, 9, 8, 6, 4, 2, 0];
  /* The rock with its roots and its turf, and the timbered way in. The ground is row 81. */
  function hill(px, o, seed, wide) {
    const cold = o.season === 3, turf = o.season === 2 ? 'dMN' : 'ihg', edge = x => 38 - Math.round(7 * Math.sin((x - 4) / wide * Math.PI) + noise(x / 9, 1, seed) * 7 - Math.max(0, 10 - x) * Math.max(0, 10 - x) * 0.34 - Math.max(0, x - wide + 6) * Math.max(0, x - wide + 6) * 0.4); let x, y;
    lay(px, q => {
      crag(q, 3, 20, wide + 3, 81, (x, y) => y >= edge(x) && x >= 3 + (81 - y) * 0.03 && x <= wide + 2 - (81 - y) * 0.05, 13, 11, seed + 3);
      for (x = 5; x <= wide; x++) { const t = edge(x), d = 2 + Math.round(noise(x / 3, 4, seed) * 3) + (hash(x, 5, seed) < 0.16 ? 2 : 0); for (y = t - 1; y < t + d; y++) if (q.get(x, y) !== '.' || y === t - 1) q.set(x, y, cold ? (y === t + d - 1 ? 'O' : 'w') : y < t ? (hash(x, 6, seed) < 0.5 ? turf[0] : '.') : turf[y === t ? 0 : y < t + d - 1 ? 1 : 2]); }
    }, 0, 18, 66, 66);
  }
  function adit(px, o, l, f, done) {
    const x0 = DOOR - 9, x1 = DOOR + 9, cold = o.season === 3; let y; px.rect(x0, 52, 19, 27, 'k').rect(x0, 79, 19, 3, '@');
    /* another frame farther in, and another */
    [[3, 5, 'baa'], [6, 9, 'aak']].forEach(([a, b, t]) => { px.rect(x0 + a, 52 + b, 19 - 2 * a, 2, t[0]).rect(x0 + a, 54 + b, 2, 26 - b * 1.4, t[1]).rect(x1 - a - 1, 54 + b, 2, 26 - b * 1.4, t[2]); }); px.rect(x0, 54, 1, 26, 'a').rect(x0 + 1, 77, 18, 2, '@').rect(x0 + 1, 79, 18, 1, 'T');
    lay(px, q => { stud(q, x0 - 4, 50, 81, 5); stud(q, x1, 50, 81, 5); beam(q, x0 - 8, x1 + 8, 47, 6); for (let i = 0; i < 6; i++) { q.set(x0 + 1 + i, 59 - i, 'c').set(x0 + 1 + i, 60 - i, 'b').set(x1 - 1 - i, 59 - i, 'b').set(x1 - 1 - i, 60 - i, 'a'); } if (cold) q.rect(x0 - 7, 46, x1 - x0 + 15, 2, 'w').rect(x0 - 5, 48, 9, 1, 'O'); }, x0 - 10, 44, 40, 40);
    if (l.gear.cart || done) {                                                  // rails, and a cart that comes out full and goes back in empty
      for (y = 68; y < 82; y++) { const s = (y - 62) / 20; if (y % 4 === 1) px.rect(Math.round(DOOR - 8 * s), y, Math.round(17 * s), 1, 'c').rect(Math.round(DOOR - 8 * s), y + 1, Math.round(17 * s), 1, 'a'); px.set(Math.round(DOOR - 5.4 * s), y, y > 74 ? '1' : '3').set(Math.round(DOOR + 6 * s), y, y > 74 ? '2' : '4'); }
      const r = ROLL[f % 12]; if (r < 3) cart(px, DOOR, [72, 76, 81][r], r, true); else if (r === 5) cart(px, DOOR, 81, 2, false);
    } else lay(px, q => { for (y = 64; y < 81; y++) q.set(DOOR - 4, y, 'e').set(DOOR - 3, y, 'c').set(DOOR + 4, y, 'd').set(DOOR + 5, y, 'b'); for (y = 67; y < 81; y += 4) q.rect(DOOR - 2, y, 6, 1, 'e').rect(DOOR - 2, y + 1, 6, 1, 'b'); }, DOOR - 6, 62, 14, 21);
  }
  /* The mouth of the shaft: planks around a square dark hole. */
  function collar(px, x, w) { px.shadeOval(x, 77, w / 2 + 4, 4); lay(px, q => { q.rect(x - w / 2 - 2, 71, w + 5, 10, 'd').rect(x - w / 2 - 2, 71, w + 5, 1, 'e').rect(x - w / 2 - 2, 78, w + 5, 3, 'c').rect(x - w / 2 - 2, 80, w + 5, 1, 'a').rect(x - w / 2, 73, w + 1, 5, 'k').rect(x - w / 2, 73, w + 1, 1, 'I'); for (let i = 0; i < w + 5; i += 5) q.rect(x - w / 2 - 2 + i, 78, 1, 3, 'b'); }, x - w, 69, w * 2 + 2, 14); }
  const bucket = (px, x, y) => { lay(px, q => q.stamp(x - 4, y, ['..333..', '.3...4.', '.edddc.', 'e34445b', '.dcccb.', '.34445.', '..bba..']), x - 6, y - 2, 12, 12); };
  function wheel(px, cx, cy, r, turn, t) { lay(px, q => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d > r + 0.3) continue; if (d > r - 2.2) { q.set(x, y, d > r - 0.9 ? t[l > 0.4 ? 0 : l > -0.3 ? 1 : 3] : t[l > 0.2 ? 2 : 3]); continue; } if (d < 1.8) { q.set(x, y, d < 1 ? 'X' : 'v'); continue; } for (let s = 0; s < 3; s++) { const a = turn + s * Math.PI / 3; if (Math.abs(v * Math.cos(a) - u * Math.sin(a)) < 0.8) { q.set(x, y, l > 0 ? '1' : '3'); break; } } } }, cx - r - 2, cy - r - 2, 2 * r + 5, 2 * r + 5); }
  G.defBuild('mine', { sw: 80, sh: 84, frames: 12, ms: 230, keep: true, shaftOf(look) { return look && look.stage < 1 ? DOOR : SHAFT; }, snow: false, line: false, lights: [[18, 61, 2.2]], draw(px, o) {
    const l = lookOf(o, 2), s = l.stage, f = o.frame % 12, seed = Math.floor((o.v || 0) * 9), g = l.gear, cold = o.season === 3, turn = f / 12 * TAU, X = SHAFT; let y;
    hill(px, o, 11 + seed, s > 2 ? 54 : 58); adit(px, o, l, f, s > 2 && !o.look);
    if (s === 2) {
      collar(px, X, 12); bucket(px, X, 65 - LIFT[f]);
      lay(px, q => { stud(q, X - 12, 46, 80, 3); stud(q, X + 10, 46, 80, 3); strut(q, X - 9, 58, X - 5, 52, 2); strut(q, X + 9, 58, X + 5, 52, 2); }, X - 14, 44, 32, 39);
      lay(px, q => { beam(q, X - 11, X + 11, 56, 6, 'dcba'); for (let x = X - 5; x < X + 6; x++) for (y = 55; y < 63; y++) q.set(x, y, ((x + f + (y > 58 ? 1 : 0)) % 3 === 0) ? 'c' : y < 57 ? 'E' : y > 60 ? 'c' : 'e'); }, X - 14, 53, 32, 12);
      px.rect(X, 63, 1, Math.max(0, 3 - LIFT[f]), 'e'); lay(px, q => { const dx = Math.round(4 * Math.cos(turn)) >> 1, dy = Math.round(4 * Math.sin(turn)); q.rect(X + 13, 58, 3, 2, '3').line(X + 15, 58, X + 15 + dx, 58 + dy, '2').rect(X + 14 + dx, 57 + dy, 3, 3, 'd').rect(X + 14 + dx, 57 + dy, 3, 1, 'E'); });
      lay(px, q => { const roof = (x, y) => Math.abs(x - X) <= 11 + (y - 34) * 0.5; q.tiles(X - 17, 34, X + 16, 46, roof, 'shingle', 25 + seed).rect(X - 11, 34, 23, 1, 'e').rect(X - 11, 33, 23, 1, 'd'); if (cold) q.snowed(X - 17, 33, X + 16, 45, roof, 26); q.rect(X - 17, 47, 35, 1, 'c').rect(X - 17, 48, 35, 1, 'a'); });
    }
    if (s > 2) {                                                                // four legs that lean together, braces, a wheel on top that never stands still while somebody is down there
      collar(px, X, 12); lay(px, q => { strut(q, X - 5, 24, X - 9, 72, 2, 'cba'); strut(q, X + 5, 24, X + 9, 72, 2, 'cba'); }, X - 13, 21, 28, 55); for (y = 24; y < 76; y++) px.set(X + 1, y, (y + f) % 4 ? '3' : '1');
      lay(px, q => { [[31, 7], [43, 9], [57, 11]].forEach(([a, w]) => beam(q, X - w, X + w, a, 3)); strut(q, X - 9, 43, X + 6, 33, 2); strut(q, X + 8, 43, X - 7, 33, 2); strut(q, X - 10, 57, X + 8, 45, 2); strut(q, X + 10, 57, X - 8, 45, 2); strut(q, X - 7, 24, X - 15, 81, 4); strut(q, X + 4, 24, X + 12, 81, 4); beam(q, X - 10, X + 10, 21, 4); if (cold) q.rect(X - 9, 20, 19, 2, 'w').rect(X - 8, 42, 17, 1, 'w').rect(X - 10, 56, 20, 1, 'w'); });
      wheel(px, X, 12, 10, turn / 2, 'srqp');
    }
    if (s === 1) lay(px, q => { q.stamp(46, 74, ['.dedede.', 'ed1dc2db', 'dcdcdcdb', 'edcdcdca', '.bcbcba.']).line(57, 80, 61, 70, 'd').line(58, 80, 62, 70, 'b').stamp(57, 67, ['.3334.', '3....5', '4.....']); }, 44, 65, 21, 18);
    if (g.pump) { lay(px, q => { stud(q, 45, 62, 80, 3, 'JtWV'); q.rect(47, 65, 5, 3, 't').rect(47, 65, 5, 1, 'J').rect(44, 60, 5, 2, 'v').rect(44, 60, 5, 1, 'x').rect(47, 77, 9, 4, 'c').rect(47, 77, 9, 1, 'e').rect(48, 78, 7, 1, 'm'); }, 42, 58, 16, 25); for (y = 68; y < 78; y++) px.set(51, y, (y + 12 - f) % 3 ? 'o' : 'w').set(52, y, (y + 12 - f) % 4 ? 'n' : 'O'); }
    heap(px, o, s === 1 ? 10 : 11, 82, l.heap, 61 + seed); light(px, o, 17, 58, l, f); if (o.night && l.gear.lamp) px.glow(18, 61, 6);
    grass(px, o, [[3, 83, 2], [45, 83, 0], [76, 83, 1]]);
  }, parts: [
    /* what is the same at every stage, for the hours in which nobody is down there: a bird on the lintel, bats at night (keep: the display may show them although there is an o.look) */
    { x: 36, y: 39, w: 9, h: 9, n: 30, ms: 210, when: q => !q.night && q.season !== 3, draw(px, f) { if (f < 17) px.blit(new G.Px(8, 8).stamp(1, 1, [['...cc.', '...ckv', '..cEE.', 'ccdEE.', 'd.cE..', '..u.u.'], ['......', '......', 'd.ccc.', 'cddckc', '.cEEcv', '..u.u.'], ['.cc...', 'vkc...', '.EEc..', '.EEdcc', '..Ec.d', '.u.u..']][f < 5 ? 0 : f < 9 ? 2 : f % 3 ? 0 : 1]).contour(), 0, f === 0 || f === 16 ? -2 : 0); } },
    { x: 6, y: 26, w: 52, h: 46, n: 28, ms: 90, when: 'night', draw(px, f) { for (let i = 0; i < 3; i++) { const t = (f - i * 4) / 15; if (t < 0 || t > 1) continue; const x = 24 + Math.round((i % 2 ? -1 : 1) * t * t * 24 + 3 * Math.sin(t * 9 + i)), y = 40 - Math.round(t * 38); px.stamp(x - 2, y, (f + i) % 4 < 2 ? ['I...I', 'IIkII', '..k..'] : ['.....', '.IkI.', 'I.k.I']); } } }
  ] });

  /* ================================================================ the house of the pump: a beam as heavy as a tree nods out of its wall, a fire burns under the boiler, and what was in the mine runs away. Foot of 2 x 2 */
  const NOD = Array.from({ length: 12 }, (_, f) => Math.sin(f / 12 * TAU));
  function nodding(px, f) {
    const tip = Math.round(4.5 * NOD[f]), at = x => 41 + Math.round(tip * (26 - x) / 22); let x;
    px.rect(8, at(8), 1, 60 - at(8), '1').rect(9, at(8), 1, 60 - at(8), '4');
    lay(px, q => { for (x = 6; x < 29; x++) { const y = at(x), h = 6 + (x > 18 ? 1 : 0); q.rect(x, y - 3, 1, h, 'c').set(x, y - 3, 'e').set(x, y - 2, 'd').set(x, y + h - 4, 'a'); if (x % 8 === 3) q.rect(x, y - 3, 2, h, '4').set(x, y - 3, '1').set(x, y - 2, '2'); } const y = at(6); for (let j = -6; j < 9; j++) { const w = j < -4 || j > 6 ? 3 : 4; q.rect(8 - w, y + j, w, 1, 'c').set(8 - w, y + j, 'e').set(7, y + j, 'b'); } }, 1, 26, 31, 32);
    lay(px, q => { q.disc(26, 42, 3, '3').disc(25.5, 41.5, 1.6, '1').set(26, 42, 'I'); }, 21, 37, 11, 11); return px;
  }
  G.defBuild('mine_pump', { sw: 66, sh: 90, snow: false, line: false, smoke: [51, 4], lights: [[43, 80, 2.4], [32, 60, 1.4]], draw(px, o) {
    const n = kind(o), cold = o.season === 3, roof = (x, y) => x >= 22 - (y - 26) * 0.2 && x <= 59 + (y - 26) * 0.2; let x, y;
    lay(px, q => { q.bricks(47, 6, 55, 34, 31 + n); for (y = 6; y < 35; y++) q.set(54, y, 'V').set(55, y, 'a'); q.rect(46, 3, 11, 3, 'W').rect(46, 3, 11, 1, cold ? 'w' : 'J').rect(55, 3, 2, 3, 'V').rect(48, 3, 7, 1, 'I'); });
    lay(px, q => { q.stones(22, 46, 59, 87, 5, 33 + n, ['1', '2', '3', '4', '5']); for (y = 46; y < 88; y++) { q.set(58, y, '5').set(59, y, 'I'); for (x = 54; x < 58; x++) q.shadeAt(x, y); } q.rect(21, 84, 40, 4, '3').rect(21, 84, 40, 1, '1').rect(21, 87, 40, 1, '5'); });
    lay(px, q => { q.tiles(18, 26, 63, 45, roof, n % 2 ? 'slate' : 'tile', 34); for (x = 22; x <= 59; x++) q.set(x, 26, n % 2 ? '3' : 'J').set(x, 27, n % 2 ? '4' : 't'); if (cold) q.snowed(18, 25, 63, 44, roof, 35 + n); q.rect(18, 46, 46, 1, 'c').rect(18, 47, 46, 1, 'a'); }); px.shade(22, 48, 38, 3); for (y = 30; y < 42; y++) for (x = 56; x < 58 + (42 - y) / 4; x++) px.shadeAt(x, y);
    /* the door of the boiler, a round window, coal and a shovel */
    lay(px, q => { for (y = 70; y < 88; y++) for (x = 35; x < 52; x++) { const d = Math.hypot(x - 43, Math.min(0, y - 77)); if (d < 6.2) q.set(x, y, 'k'); else if (d < 8.2) q.set(x, y, (Math.floor(d < 7.2 ? y + x : y - x) % 4 === 0) ? 'V' : x < 41 ? 'J' : x > 47 ? 'W' : 't'); } q.rect(37, 82, 13, 1, '4').rect(37, 83, 13, 5, 'I'); [38, 41, 44, 47].forEach(a => q.rect(a, 83, 1, 5, 'k')); });
    lay(px, q => { for (y = 54; y < 65; y++) for (x = 26; x < 38; x++) { const d = Math.hypot(x - 31.5, y - 59); if (d < 5.4) q.set(x, y, d > 3.9 ? (x + y < 90 ? '1' : '4') : o.night ? (d < 2 ? 'X' : 'x') : x + y < 89 ? 'o' : 'm'); } q.rect(31, 56, 1, 7, '3').rect(28, 59, 8, 1, '3'); });
    if (o.state !== 9) px.glow(43, 86, o.night ? 9 : 5).coals(38, 80, 11, 0);          /* 9: nothing left to burn */ lay(px, q => q.stamp(53, 82, ['...5I5...', '..54kI5..', '.5kI4kI4.', '5I4kI5kI5', 'kIkI4kIkI']).line(60, 74, 62, 86, 'd').stamp(61, 84, ['343', '345', '.4.'])); if (cold) px.rect(55, 81, 5, 1, 'w');
    /* the barrel of the pump, a gutter for the water */
    lay(px, q => { stud(q, 4, 58, 87, 9, 'JtWV'); for (y = 58; y < 88; y++) q.set(5, y, 'e').set(6, y, 'J').set(11, y, 'V').set(12, y, 'a'); [58, 68, 80].forEach(a => q.rect(3, a, 11, 3, 'v').rect(3, a, 11, 1, 'x').rect(3, a + 2, 11, 1, 't').rect(12, a, 2, 3, 't')); q.rect(13, 72, 5, 3, 't').rect(13, 72, 5, 1, 'J').rect(17, 73, 2, 3, 'W'); });
    lay(px, q => { q.rect(14, 82, 18, 6, 'c').rect(14, 82, 18, 1, 'e').rect(14, 87, 18, 1, 'a').rect(15, 83, 16, 2, 'm').rect(15, 83, 16, 1, 'l'); for (x = 14; x < 32; x += 6) q.rect(x, 85, 1, 3, 'b'); });
    { const q = nodding(new G.Px(34, 62), 0); for (const f of [3, 9]) { const b = nodding(new G.Px(34, 62), f); for (let i = 0; i < b.d.length; i++) if (b.d[i] === '.') q.d[i] = '.'; } px.blit(q, 0, 0); }        // what it covers at the top, at the bottom and in between
    grass(px, o, [[2, 89, 2], [34, 89, 0], [63, 89, 1]]);
  }, parts: [
    { x: 0, y: 0, w: 34, h: 62, n: 12, ms: 170, fast: true, draw(px, f) { nodding(px, f); } },
    { hot: 1, x: 14, y: 74, w: 18, h: 11, n: 6, ms: 90, fast: true, draw(px, f) { px.falling(3, 0, 8, 3, f, 6).water(1, 9, 16, 2, f, 6, { deep: 0, seed: 3 }); px.set(2 - f % 2, 9, 'w').set(6 + f % 2, 9, 'O'); } },
    { hot: 1, x: 36, y: 68, w: 15, h: 14, n: 8, ms: 100, draw(px, f) { px.fire(3, 13, 9, 9, f, 8, 3).coals(2, 12, 11, f); } },
    /* every stroke lets off a little steam */
    { hot: 1, x: 24, y: 22, w: 20, h: 24, n: 12, ms: 170, fast: true, draw(px, f) { if (f < 9) px.puff(7 + f * 0.9, 18 - f * 1.7, f < 5 ? 1.2 + f * 0.5 : 3.4 - (f - 5) * 0.8, 'w12'); } }
  ] });

  /* ================================================================ the oil well: a derrick of poles with a chisel that falls and falls, later the iron horse that nods all day. Foot of 2 x 2 */
  const barrel = (px, x, y) => lay(px, q => q.stamp(x, y, ['..eddb..', '.eakkab.', 'dEddcccb', '43333455', 'dedcdcbb', 'dedcdcbb', 'dedcdcbb', '43333455', 'dedcdcbb', '.dccbbb.']), x - 2, y - 2, 13, 15), DERRICK = 29;
  G.defBuild('oil_well', { sw: 64, sh: 82, frames: 12, ms: 170, shaftOf: look => look && look.stage > 0 ? 9 : DERRICK, snow: false, line: false, lights: [[54, 57, 2.2]], draw(px, o) {
    const l = lookOf(o, 1), s = l.stage, f = o.frame % 12, cold = o.season === 3, wave = NOD[f]; let x, y;
    if (s > 1) sized(px, 66, 72); const foot = s > 1 ? 70 : 80;
    lay(px, q => { for (y = foot - 9; y <= foot; y++) for (x = 2; x < 60; x++) { const d = Math.hypot((x - 30) / 28, (y - foot + 4) / 4.6) + (noise(x / 4, y / 2, 91) - 0.5) * 0.3; if (d < 1) q.set(x, y, d < 0.56 ? 'I' : d < 0.72 ? '@' : 'T'); } });
    for (let i = 0; i < 3; i++) { const t = (f / 12 + i / 3) % 1; if (t < 0.5) px.rect(16 + i * 12 + Math.round(t * 8), foot - 5 + i % 2 * 2, 3, 1, i ? 'z' : 'D').set(18 + i * 12 + Math.round(t * 8), foot - 5 + i % 2 * 2, 'n'); }          // colors run over it
    if (s === 1) {
      const top = 13, X = DERRICK, side = (y, d) => Math.round(X + d * (7 + (y - top) / 65 * 19)), drop = Math.round(5 + 5 * wave);
      lay(px, q => { strut(q, X - 4, top, X - 14, 74, 2, 'cba'); strut(q, X + 3, top, X + 13, 74, 2, 'cba'); });
      lay(px, q => { for (y = 24; y < 70; y += 15) { const a = side(y, -1), b = side(y, 1), c = side(y + 15, -1), d = side(y + 15, 1); if (y < 60) { strut(q, a, y, d - 1, y + 15, 2, 'cb'); strut(q, b - 1, y, c, y + 15, 2, 'db'); } } for (y = 24; y < 70; y += 15) beam(q, side(y, -1), side(y, 1), y, 3); });
      px.rect(X, 11, 1, 44 + drop, 'E').rect(X + 1, 11, 1, 44 + drop, 'b'); lay(px, q => { q.rect(X - 1, 52 + drop, 4, 13, '3').rect(X - 1, 52 + drop, 1, 13, '1').rect(X + 2, 52 + drop, 1, 13, '5').rect(X - 2, 54 + drop, 6, 2, '4').rect(X - 2, 62 + drop, 6, 2, '4'); }, X - 5, 48, 12, 34);
      lay(px, q => { q.rect(X - 9, 70, 20, 8, 'd').rect(X - 9, 70, 20, 1, 'e').rect(X - 9, 77, 20, 1, 'a').rect(X - 6, 72, 14, 3, 'k'); for (x = -9; x < 11; x += 5) q.rect(X + x, 75, 1, 3, 'b'); }, X - 11, 68, 25, 12);
      lay(px, q => { strut(q, X - 8, top, X - 26, 78, 4); strut(q, X + 6, top, X + 24, 78, 4); beam(q, X - 10, X + 11, 11, 4); q.rect(X - 5, 7, 12, 2, 'c').rect(X - 5, 7, 12, 1, 'e'); if (cold) q.rect(X - 9, 10, 20, 2, 'w'); }); wheel(px, X + 1, 6, 4, -wave * 1.2, '1234');
      [[44, 68], [52, 71], [40, 72]].slice(0, 1 + Math.min(2, l.heap)).forEach(([a, b]) => barrel(px, a, b)); lay(px, q => { stud(q, 57, 46, 79, 3); beam(q, 51, 60, 49, 3); }, 49, 44, 14, 38); light(px, o, 53, 54, l, f); if (cold) px.rect(56, 45, 5, 1, 'w');
    } else {
      const nod = Math.round(wave * 5), at = x => 27 + Math.round(nod * (38 - x) / 19), c = f / 12 * TAU, wx = 51 + Math.round(4 * Math.cos(c)), wy = 55 + Math.round(4 * Math.sin(c)), paint = [['s', 'r', 'q', 'p'], ['x', 'v', 'u', 't'], ['H', 'F', 'D', 'f'], ['o', 'n', 'm', 'l']][kind(o)];
      lay(px, q => { q.rect(20, 64, 40, 5, '3').rect(20, 64, 40, 1, '1').rect(20, 68, 40, 1, '5'); for (x = 23; x < 60; x += 8) q.rect(x, 65, 1, 3, '4'); if (cold) q.rect(21, 63, 14, 2, 'w'); });
      lay(px, q => { strut(q, 28, 63, 36, 30, 3, [paint[2], paint[3], 'k']); strut(q, 45, 63, 37, 30, 3, [paint[2], paint[3], 'k']); }); lay(px, q => { q.rect(44, 48, 13, 15, '4').rect(44, 48, 13, 1, '2').rect(44, 48, 1, 15, '3').rect(56, 49, 1, 14, 'I').rect(46, 51, 4, 3, 'I'); });
      wheel(px, 51, 55, 7, c / 1, '2345'); lay(px, q => { q.disc(51 - Math.round(4 * Math.cos(c)), 55 - Math.round(4 * Math.sin(c)), 3, paint[2]).disc(50.5 - Math.round(4 * Math.cos(c)), 54.5 - Math.round(4 * Math.sin(c)), 2, paint[1]); }); lay(px, q => { q.line(wx, wy, 55, at(55) + 2, '1').line(wx + 1, wy, 56, at(55) + 2, '4'); });
      lay(px, q => { strut(q, 31, 63, 37, 32, 3, paint.slice(0, 3)); strut(q, 41, 63, 37, 32, 3, paint.slice(1)); q.rect(33, 49, 9, 2, paint[1]).rect(33, 50, 9, 1, paint[3]); });
      lay(px, q => { for (x = 12; x < 59; x++) { y = at(x); q.rect(x, y - 3, 1, 6, paint[1]).set(x, y - 3, paint[0]).set(x, y + 1, paint[2]).set(x, y + 2, paint[3]); } q.disc(38, 28, 3, '3').disc(37.5, 27.5, 1.6, '1'); });
      lay(px, q => { y = at(11); for (let j = -9; j < 9; j++) { const w = [3, 5, 6, 7, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 6, 5, 4, 2][j + 9]; for (x = 0; x < w; x++) q.set(8 + (8 - w) * 0.6 + x, y + j, x === 0 ? paint[0] : x > w - 3 ? paint[3] : x > w * 0.5 ? paint[2] : paint[1]); } q.set(13, y - 3, 'I').set(13, y - 2, 'I'); });
      y = at(9) + 7; px.rect(9, y, 1, 56 - y, '1').rect(10, y, 1, 56 - y, '4'); lay(px, q => { q.rect(7, 54, 6, 14, '3').rect(7, 54, 1, 14, '1').rect(12, 54, 1, 14, '5').rect(5, 57, 10, 3, paint[1]).rect(5, 57, 10, 1, paint[0]).rect(5, 59, 10, 1, paint[3]).rect(13, 63, 8, 3, '4').rect(13, 63, 8, 1, '2'); }); if (l.heap > 1) barrel(px, 22, 59);
      lay(px, q => stud(q, 61, 34, 69, 3, '2345')); lay(px, q => q.lantern(56, 40, o.night)); px.rect(57, 38, 5, 1, '4').set(58, 39, '4');
    }
    grass(px, o, [[2, foot + 1, 1], [36, foot + 1, 2], [s > 1 ? 63 : 60, foot + 1, 0]]);
  } });

  /* The place in front of the way in, where people take what has come up: trampled earth, chips, a basket that is never quite empty, a pick somebody has left standing. */
  G.defNode('digging', { sw: 28, sh: 18, flat: true, snow: false, line: false, draw(px, o) {
    const cold = o.season === 3; for (let y = 3; y < 18; y++) for (let x = 0; x < 28; x++) { const d = Math.hypot((x - 13.5) / 14, (y - 11) / 6.6) + (noise(x / 4, y / 3, 95) - 0.5) * 0.4, m = noise(x / 5, y / 2, 96); if (d < 0.95) px.set(x, y, d > 0.8 ? 'T' : cold && m > 0.5 ? (m > 0.66 ? 'w' : 'O') : m > 0.62 ? 'P' : m < 0.3 ? 'T' : 'R'); }
    lay(px, q => { q.stamp(3, 11, ['.w12.', '12334', '23345']).stamp(21, 9, ['.12.', '1234', '.45.']).stamp(18, 14, ['12', '34']); if (o.full > 0.05) q.stamp(9, 4, o.full > 0.5 ? ['..12.w1..', '.1342123.', 'e23343d4d', 'dedededcb', 'cbdcdcdcb', '.cbcbcba.', '..bbbba..'] : ['.........', '.........', 'eaa12a3ad', 'dedededcb', 'cbdcdcdcb', '.cbcbcba.', '..bbbba..']); });
  } });

  /* Where the light is, for the picture of each stage. */
  G._.mineLights = (k, look) => { const s = look && look.stage !== undefined ? look.stage + 1 : k === 'oil_well' ? 1 : 2; return k === 'mine' ? [[18, 61, 2.2]] : k === 'quarry' ? [[s === 3 ? 71 : s === 2 ? 11 : 16, s === 3 ? 33 : 48, 2.2]] : k === 'oil_well' ? [s === 1 ? [54, 57, 2.2] : [58, 43, 2.2]] : null; };
  const KINDS = { quarry: 1, mine: 1, oil_well: 1 };
  /* How a place looks: what js/41-digging.js has written down in b.look, or else worked out from what has been dug there. */
  G._.mineLook = function (b, m) {
    let g, n = 0, i, c, wide; if (!b || !KINDS[b.k]) return null; if (b.look) return b.look;
    m = m || (G.mineAt && G.mineAt(b.id)); if (!m) return null; g = m.gear || {};
    for (i = 0; i < m.dug.length; i++) for (c = m.dug.charCodeAt(i); c; c &= c - 1) n++;
    wide = 0; if (m.k === 'quarry' && G.isDug) for (i = 0; i < m.w; i++) if (G.isDug(m, i, 0)) wide++;
    n = m.heap !== undefined ? m.heap : m.taken && m.taken.earth !== undefined ? m.taken.earth : G.isDug ? count(m) : n;
    return { stage: m.k === 'quarry' ? (m.depth > 4 || wide > 15 ? 2 : m.depth > 2 || wide > 8 ? 1 : 0) : m.k === 'well' || b.k === 'oil_well' ? (g.pump || g.drill ? 1 : 0) : g.cart || g.pump || g.drill || m.depth > 20 ? 2 : g.windlass ? 1 : 0, heap: n < 4 ? 0 : n < 16 ? 1 : n < 45 ? 2 : n < 100 ? 3 : 4, gear: { lamp: !!g.lamp, cart: !!g.cart, pump: !!g.pump } };
  };
  function count(m) { let n = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (G.isDug(m, x, y)) n++; return n; }
  /* What stands at the edge of a pit when one looks at it from the side: a heap, a few blocks, later a mast to lift them. For js/76-mine-view.js. */
  G._.mineTop = function (k, look, season) {
    const px = new G.Px(84, 66), l = lookOf({ look: look }, 2), foot = 63, o = { season: season, night: false };
    heap(px, o, 19, foot, Math.max(1, l.heap), 97);
    if (l.stage > 1) lay(px, q => { strut(q, 52, foot, 59, 34, 2); stud(q, 58, 6, foot, 4); strut(q, 58, 20, 77, 5, 3); strut(q, 60, 34, 70, 13, 2); q.rect(55, foot - 2, 11, 3, 'c').rect(55, foot - 2, 11, 1, 'e').rect(56, 44, 8, 4, 'E').rect(56, 45, 8, 1, 'd').rect(56, 47, 8, 1, 'd').rect(57, 4, 6, 2, '3').rect(57, 4, 6, 1, '1'); if (season === 3) q.rect(58, 3, 4, 2, 'w'); });
    lay(px, q => { const cut = ['.www11111.', 'w111112223', '2222223344', '2333333345', '2333333345', '2333333345', '.33333445.']; q.stamp(39, foot - 6, cut); if (l.stage > 1) q.stamp(42, foot - 14, cut); if (season === 3) q.rect(l.stage > 1 ? 43 : 40, l.stage > 1 ? foot - 15 : foot - 7, 7, 2, 'w'); });
    if (l.stage > 1) { for (let y = 8; y < 30; y++) px.set(77, y, y % 3 ? 'E' : 'd'); lay(px, q => q.stamp(72, 30, ['....4....', '...3.4...', '..3...4..', 'www111112', 'w11112223', '122223334', '233333445', '233334445'])); }
    grass(px, o, [[4, 65, 2], [36, 65, 0], [70, 65, 1]]); return px;
  };
})();
