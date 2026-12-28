/* Garden of Two — rocks and ores, the things of shore and water, a nest, and every animal.
   Stones are cut from a few flat faces, each with one tone of its own, lit from the top left. What people take out of them sits in them in pieces, so that one can see how much is left; where a piece has been there is a hollow.
   Whatever shines has four pictures for the wind (gusts: 4), and in a gust it sparkles. js/60-brush.js has the brushes, js/63-nature-art.js lends grass and snow (G._.plantKit). */
(function () {
  'use strict';
  const B = G._.brush, K = G._.plantKit, hash = G.hash, rows = B.rows, lerp = B.lerp, { turf, heap, whiten, rim, blade, some, plant } = K, define = (id, w, h, draw, more) => G.defNode(id, plant(w, h, draw, more));

  /* ================================================================ rocks */
  /* One stone standing on row base, w wide and h high. t: six tones from light to dark. o: {flat: how level its top is, lean, faces} */
  function rock(px, cx, base, w, h, seed, t, o) {
    o = o || {}; const n = 9, pts = [], R = w / 2, r = (i, j) => hash(i, j, seed); t = t || 'w12345';
    for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, k = 0.9 + 0.2 * r(i, 1) - (i === 0 || i === n ? 0.04 : 0); pts.push([cx - Math.cos(a) * R * k * (Math.sin(a) < 0.2 ? 0.94 : 1) + (o.lean || 0) * Math.sin(a), base - Math.pow(Math.sin(a), o.flat || 0.62) * h * (0.86 + 0.18 * r(i, 2))]); } pts.push([cx + R * 0.66, base + 0.6], [cx - R * 0.62, base + 0.6]);
    const m = new G.Px(px.w, px.h).poly(pts, '#'), faces = [];
    [[-0.5, -0.86], [0.12, -0.92], [0.62, -0.6], [-0.78, -0.3], [-0.12, -0.34], [0.46, -0.1], [-0.52, 0.3], [0.1, 0.42], [0.74, 0.4]].forEach(([u, v], i) => { u += (r(i, 5) - 0.5) * 0.34; v += (r(i, 6) - 0.5) * 0.3; const z = Math.sqrt(Math.max(0.05, 1.1 - u * u - v * v)); faces.push([u, v, -0.52 * u - 0.8 * v + 0.42 * z + (r(i, 7) - 0.5) * 0.16]); });
    const cy = base - h * 0.5, of = (x, y) => { const u = (x - cx) / R, v = (y - cy) / (h * 0.52); let a = 9, b = 9, f = null, g = null; faces.forEach(q => { const d = (q[0] - u) * (q[0] - u) + (q[1] - v) * (q[1] - v) * 0.9; if (d < a) { b = a; g = f; a = d; f = q; } else if (d < b) { b = d; g = q; } }); return [f, g, Math.sqrt(b) - Math.sqrt(a)]; }, has = (x, y) => m.get(x, y) === '#';
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (has(x, y)) {
      const [f, g, near] = of(x, y); let i = f[2] > 0.98 ? 0 : f[2] > 0.66 ? 1 : f[2] > 0.3 ? 2 : f[2] > -0.05 ? 3 : 4; if (near < 0.09 && g[2] < f[2] - 0.1) i = Math.max(0, i - 1); else if (near < 0.06 && g[2] < f[2] - 0.3) i++;
      if (!has(x, y - 1) || (!has(x - 1, y) && y < base - 2)) i = Math.max(0, i - 1); if (!has(x, y + 1) || (!has(x + 1, y) && i > 1)) i = Math.min(5, i + 1); if (hash(x, y, seed + 3) < 0.03 && i > 1 && i < 4) i++; px.set(x, y, t[i]);
    }
    return m;
  }
  /* A crack that runs down from x, y. */
  const crack = (px, x, y, l, c, seed) => { for (let j = 0; j < l; j++) { if (px.get(x, y + j) === '.') return; px.set(x, y + j, c); if (hash(j, x, seed || 3) < 0.45) x += hash(j, y, seed || 3) < 0.5 ? 1 : -1; } };
  /* One thing with its line, laid over what is already there. */
  const put = (px, draw, white, seed) => { const q = new G.Px(px.w, px.h); draw(q); if (white) whiten(q, white, seed || 1); px.blit(rim(q), 0, 0); };
  /* [middle, row it stands on, wide, high, dice, from how much on it is there, up to how much], those at the back first */
  const ROCKS = [
    [[13, 17, 20, 15, 3, 0.9], [11, 17, 15, 10, 16, 0.5, 0.9], [20, 20, 12, 9, 25, 0.3], [6, 20, 10, 7, 9, 0], [14, 21, 6, 4, 4, 0, 0.6]],
    [[16, 18, 15, 17, 9, 0.9], [17, 18, 12, 9, 44, 0.5, 0.9], [8, 20, 14, 10, 37, 0.3], [21, 21, 9, 6, 16, 0], [15, 21, 5, 3, 7, 0, 0.6]],
    [[9, 16, 15, 12, 23, 0.5], [18, 18, 15, 13, 31, 0.9], [17, 18, 11, 8, 2, 0.3, 0.9], [11, 21, 11, 7, 11, 0], [22, 21, 5, 4, 5, 0, 0.6]],
    [[13, 19, 22, 10, 30, 0.3], [11, 11, 12, 8, 18, 0.9], [21, 21, 9, 6, 40, 0], [5, 21, 7, 5, 6, 0]]];
  define('rocks', 30, 24, (px, k, se, o) => {
    ROCKS[k].forEach(([x, y, w, h, seed, from, to]) => { x += 1; if (o.full >= from && o.full <= (to || 1)) put(px, q => { rock(q, x, y, w, h, seed); if (h > 8) crack(q, x + 2, y - h + 4, h > 12 ? 5 : 3, '5', seed); if (k > 1 && h > 9 && se < 3) for (let i = 0; i < 26; i++) { const u = Math.round(x + (hash(i, 1, seed) - 0.62) * w * 0.7), v = Math.round(y - h * (0.45 + 0.5 * hash(i, 2, seed))); if (q.get(u, v) !== '.' && B.noise(u / 3, v / 3, seed) > 0.42) q.set(u, v, q.get(u, v - 1) === '.' ? 'i' : 'h').set(u, v + 1, q.get(u, v + 1) === '.' ? '.' : 'g'); } }, se === 3 ? 2 : 0, seed); });
    if (se < 3) turf(px, [[4, 22, 1], [k & 1 ? 12 : 16, 22], [24, 22, 1]], se); else { heap(px, 2, 11, 22, 1.4); heap(px, 14, 26, 22, 1.4); }
  }, { gusts: 1 });

  /* ================================================================ veins: a boulder with its ore in it, piece by piece */
  /* spots: [x, y, which piece] on a boulder of 24 x 21, those that are taken out first at the end. What is gone leaves a hollow with a lit lower rim. */
  const HOLLOW = [`..III4..
      .IkkI52.
      IkkI5552
      .I555524
      ..4422..`, `.II4.
      IkI52
      I5552
      .422.`, `.I4.
      I552
      .42.`].map(rows);
  const VEIN = {
    copperrock: { host: '123455', pieces: [`..FHHF..
      .FHuSuF.
      FHuSSuuF
      FusSutuD
      DFuututD
      .DFFFDD.`, `.FHFF.
      FHuSuF
      FuSutD
      .FutuD
      ..DFD.`, `.HF.
      FuSF
      .FuD`], spots: [[12, 11, 0], [6, 15, 1], [18, 7, 1], [18, 16, 1], [7, 7, 2], [12, 17, 2], [13, 4, 2]], stain: 'FFD', lump: ['.Fu.', 'FuSs', '.uut'] },
    tinrock: { host: '345555', pieces: [`....w...
      ...wwO..
      .w.w1O2.
      .wOw1O23
      wwOw1O23
      w1Ow1223
      w1O212O3
      .122O233
      ..23343.`, `..w...
      .wO2w.
      .w1OwO
      ww1Ow2
      w1O213
      .23343`, `.w..
      wO2.
      w1O3
      .233`], spots: [[13, 5, 0], [6, 11, 1], [19, 11, 1], [12, 15, 1], [18, 17, 2], [6, 18, 2]], stain: '', lump: ['.w..', 'wO2w', 'O23O'] },
    coalrock: { host: '123345', pieces: [`..kkkk..
      .k43kkkk
      kk3kkk4k
      k5kkk43k
      .k55kkkk
      ..kkk5k.`, `.k43k.
      kk3kkk
      k5kk4k
      kkk43k
      .k5kk.`, `.k4k
      k43k
      .k5k`], spots: [[7, 12, 0], [14, 10, 0], [19, 7, 1], [11, 16, 1], [18, 14, 2], [5, 17, 2], [13, 5, 2]], stain: 'I5k', lump: ['.3k.', 'k4kk', 'kk5k'] },
    ironrock: { host: 'JtW5II', spent: '234455', pieces: [`..sJJt..
      .JJttWW.
      JtuttWWV
      tttWWVVa
      WtWWVVaa
      .VVVaa..`, `.sJt..
      JutWWV
      ttWWVa
      WWVVa.
      .Vaa..`, `.Jt.
      tuWV
      .WVa`], spots: [[8, 8, 0], [16, 13, 0], [17, 5, 1], [7, 16, 1], [12, 18, 2], [20, 18, 2], [13, 11, 2]], stain: 'WtV', lump: ['.Jt.', 'tuWV', 'WVVa'] },
    goldrock: { host: '234455', vein: true, pieces: [`..xX..
      .xXvv.
      xXvvut
      vvuut.
      .utt..`, `.xX.
      xvvu
      vuut
      .tt.`, `.X.
      xvu
      .ut`], spots: [[12, 11, 0], [18, 6, 1], [7, 15, 1], [15, 9, 2], [9, 12, 2], [4, 18, 2]], stain: '', lump: ['.xX.', 'xvvu', '.uut'] },
    silverrock: { host: '45IIIk', threads: true, pieces: [], spots: [[9, 13, 14, 9], [4, 18, 9, 13], [14, 9, 19, 5], [12, 11, 18, 14], [9, 13, 7, 7], [6, 16, 12, 18], [15, 8, 13, 3]], stain: '', lump: ['.w5.', '5O1w', '.w55'] },
    redrock: { host: 'UYZ445', pieces: [`....S...
      .S.Ss...
      .Ss.sr..
      .SrSsrS.
      .srSsrSr
      SrrqsrSr
      SrrqrrqS
      srqqrqrq
      .rqpqqp.`, `...S..
      .S.sr.
      .srsrS
      SsrsqS
      srqrqr
      .qqpq.`, `.S..
      Ssr.
      srqS
      .qpq`], spots: [[13, 5, 0], [6, 11, 1], [19, 11, 1], [12, 15, 1], [18, 17, 2], [5, 18, 2]], stain: 'qrq', lump: ['.S..', 'SsrS', 'rrqr'] } };
  Object.keys(VEIN).forEach((id, n) => {
    const d = VEIN[id]; d.pieces = d.pieces.map(rows); define(id, 30, 28, (px, k, se, o, w) => {
      const many = d.spots.length, left = Math.round(o.full * many), flip = k & 1, x = 14, base = 24, wide = [22, 21, 19, 23][k], high = [18, 17, 19, 15][k], X = a => Math.round((flip ? 24 - a : a) + 2 + (a - 12) * (wide - 22) * 0.05), Y = b => Math.round(base - (20 - b) * high / 18 - 1), at = d.spots.map(q => d.threads ? [X(q[2]), Y(q[3])] : [X(q[0]), Y(q[1])]), host = left || !d.spent ? d.host : d.spent;
      const body = q => {
        rock(q, x, base, wide, high, n * 5 + k * 3 + 4, host); crack(q, x + (flip ? -5 : 5), base - high + 5, 6, host[5], k + n); if (id === 'ironrock') for (let y = 0; y < 27; y++) for (let u = 0; u < 30; u++) if (q.get(u, y) !== '.' && Math.round(y + (flip ? -u : u) * 0.35 + B.noise(u / 4, y / 4, k) * 2) % 6 === 0) q.set(u, y, left ? 'V' : '5');      /* it lies in bands */
        if (d.vein) for (let i = 0; i < 36; i++) { const u = Math.round(3 + i * 0.6 + (B.noise(i / 4, 1, k + 3) - 0.5) * 3), v = Y(flip ? 3 + i * 0.44 : 19 - i * 0.44) + Math.round((B.noise(i / 5, 2, k) - 0.5) * 2); [-2, -1, 0, 1, 2].forEach(j => { if (q.get(u, v + j) !== '.') q.set(u, v + j, 'w1123'[j + 2]); }); }      /* the white band of quartz that gold lies in */
        d.spots.forEach((c, i) => {
          if (d.threads) { const l = i < left, m = 12, main = i < 3; for (let j = 0; j <= m; j++) { const t = j / m, u = Math.round(lerp(X(c[0]), X(c[2]), t) + (main ? 0 : Math.sin(t * 5 + i) * 0.6)), v = Math.round(lerp(Y(c[1]), Y(c[3]), t) + Math.sin(t * Math.PI) * (i & 1 ? 0.8 : -0.8)); if (q.get(u, v) === '.') continue; if (q.get(u, v + 1) !== '.') q.set(u, v + 1, l ? (main ? '2' : '4') : '5'); if (main && q.get(u, v + 2) !== '.') q.set(u, v + 2, l ? '4' : 'I'); q.set(u, v, l ? (j % 5 === 3 ? 'O' : main || j < m * 0.6 ? 'w' : '1') : 'k'); if (l && main && j % 4 === 1 && q.get(u, v - 1) !== '.') q.set(u, v - 1, '1'); } return; }
          const p = (i < left ? d.pieces : HOLLOW)[c[2]], [u, v] = at[i], a = u - (p[0].length >> 1), b = v - (p.length >> 1); if (d.stain && i < left) for (let j = 0; j < 3; j++) { const c = u - 1 + j, e = b + p.length + (j & 1); if (q.get(c, e) !== '.' && hash(i, j, k) < 0.7) q.set(c, e, d.stain[j]); }
          p.forEach((r, j) => { for (let c = 0; c < r.length; c++) if (r[c] !== '.' && (q.get(a + c, b + j) !== '.' || (i < left && b + j < base && q.get(a + c, Math.min(base - 1, b + p.length)) !== '.'))) q.set(a + c, b + j, r[c]); });
        });
      };
      put(px, body, se === 3 ? 2 : 0, k);
      const loose = (u, v) => put(px, q => q.stamp(u, v, d.lump), se === 3 ? 1 : 0), stone = (u, w, h, seed) => put(px, q => { rock(q, u, 25, w, h, seed, d.spent || d.host); }, se === 3 ? 1 : 0); if (left > 1) loose(flip ? 2 : 23, 22); if (left < many) stone(flip ? 23 : 6, 8, 5, k + 4); if (left < many / 2) stone(flip ? 7 : 20, 7, 4, k + 9);
      if (se < 3) turf(px, [[k > 1 ? 10 : 15, 26], [flip ? 24 : 5, 26, 1]], se); else heap(px, 5, 23, 26, 1.4);
      if (w && left) { const a = at[w > 2 ? Math.min(left - 1, 1) : 0], b = at[Math.min(left - 1, 3)]; px.star(a[0] - 1, a[1] - 1, w > 1 ? 2 : 1); if (w === 3) px.star(b[0], b[1] - 1, 1); }      /* it catches the light when the wind moves the shadows */
    });
  });

  /* White rock in layers, the bottom of an old sea. It is split off from above, block by block. [x, y of its lower left corner, wide, high] */
  const LIME = [[2, 25, 10, 7], [19, 25, 9, 6], [11, 26, 10, 7], [5, 17, 11, 7], [15, 18, 10, 7], [9, 10, 10, 6]];
  define('limerock', 32, 29, (px, k, se, o) => {
    const left = Math.max(1, Math.round(o.full * LIME.length)), flip = k & 1; if (left < 6) [[3, 26, 6], [24, 27, 5], [14, 27, 4]].forEach(([x, y, w], i) => { if (i < 6 - left) put(px, q => rock(q, x + 3, y, w, w - 1, i + k * 3, 'wUYYZZ')); });
    LIME.slice(0, left).sort((a, b) => a[1] - b[1]).forEach(([x, y, w, h], i) => put(px, q => {
      if (flip) x = 30 - x - w; const seed = Math.round(x + y * 3 + k * 6), high = h - (hash(seed, 1, 2) < 0.4 ? 1 : 0), l1 = 2 + Math.floor(hash(seed, 2, 2) * 2);
      for (let v = 0; v < 3; v++) for (let u = 2 - v; u < w; u++) q.set(x + u, y - high - 3 + v, v === 0 && u > w - 3 ? '1' : hash((x + u) >> 1, v + y, 4) < 0.18 ? '1' : 'w');
      for (let v = 0; v < high; v++) for (let u = 0; u < w - 2; u++) { const line = v === l1 + (hash(u >> 2, seed, 4) < 0.35 ? 1 : 0) || v === l1 + 3; q.set(x + u, y - high + v, u === 0 && v < high - 1 ? 'w' : v === high - 1 ? 'Z' : line ? 'Z' : hash(u >> 1, v, seed) < 0.16 ? 'Y' : 'U'); }
      for (let v = 0; v < high; v++) { const line = v === l1 || v === l1 + 3; q.set(x + w - 2, y - high + v - 1, line ? '3' : 'Z').set(x + w - 1, y - high + v - 2, line ? '4' : '3'); } q.set(x + w - 1, y - 2, '4').set(x + w - 2, y - 1, '3');
      if (hash(seed, 5, 1) < 0.5) q.set(x + 3, y - 2, '3').set(x + 4, y - 3, 'Z').set(x + 5, y - 2, 'Z').set(x + 4, y - 1, 'Z');      /* somebody that lived in that sea */
      if (se < 3 && k > 1 && i < 2) q.set(x + 3, y - high - 3, 'i').set(x + 4, y - high - 3, 'h').set(x + 2, y - high - 2, 'h').set(x + 3, y - high - 2, 'h').set(x + 2, y - high - 1, 'g').set(x + 2, y - high, 'g');
    }, se === 3 ? 2 : 0, i)); if (se < 3) turf(px, [[4, 28, 1], [15, 28], [27, 28, 1]], se); else heap(px, 5, 25, 28, 1.2);
  }, { gusts: 1 });

  /* Flint: knobs of dark glass in a white skin, lying in chalk. One has a sharp edge from the moment it breaks. */
  const FLINT = [`..w23..
      .w2345.
      w2344I5
      E2445II
      .E455I.
      ..E55..`, `....w2.
      ..w2345
      .w2345I
      w2344I.
      E345I..
      .E5....`, `.w23.
      w2445
      E34II
      .E55.`, `..w.
      .w34
      w345
      E45.`, `w2.
      E45`].map(rows);
  const BED = [[[3, 3, 0], [14, 7, 1], [13, 2, 2], [7, 9, 3], [20, 4, 4]], [[13, 2, 1], [4, 6, 0], [13, 10, 2], [6, 1, 3], [20, 8, 4]], [[11, 5, 0], [3, 4, 2], [18, 2, 3], [5, 9, 1], [18, 10, 4]], [[4, 3, 1], [15, 3, 0], [10, 10, 3], [3, 10, 2], [12, 2, 4]]];
  define('flintbed', 28, 17, (px, k, se, o, w) => {
    const white = se === 3; for (let y = 1; y < 16; y++) for (let x = 1; x < 27; x++) { const a = (x - 13.6) / 13, b = (y - 8.4) / 7.4, d = a * a + b * b + (B.noise(x / 4, y / 3, k + 2) - 0.5) * 0.7; if (d > 1) continue; const n = B.noise(x / 3, y / 2, k + 9); px.set(x, y, white && n > 0.36 ? 'w' : d > 0.82 ? 'Z' : n > 0.66 ? 'U' : n < 0.3 ? 'Z' : 'Y'); }
    const left = some(BED[k], o.full); left.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, q]) => { const p = FLINT[q]; put(px, c => c.stamp(x, y, p), white ? 1 : 0); }); BED[k].slice(left.length).forEach(([x, y], i) => px.stamp(x + 1, y + 1, i & 1 ? ['Z4.', '.ZZ'] : ['.ZZ', '4Z.']));
    if (w && left.length) px.star(left[0][0] + 1, left[0][1] + 1, w > 1 ? 2 : 1); if (se < 3) turf(px, [[4, 15, 1], [24, 14, 1]], se);
  }, { flat: true });

  /* A bank the river has cut: turf on top, red clay in layers below, wet where somebody has just dug, and lumps with the marks of fingers in them. */
  define('claybank', 34, 24, (px, k, se, o) => {
    const flip = k & 1, f = 0.3 + 0.7 * o.full, base = 20, t = ['ghij', 'ghij', 'cdeE', '21ww'][se], wide = Math.round(13 + 15 * f), top = []; put(px, q => {
      for (let i = 0; i < wide; i++) {
        const x = flip ? 31 - i : 2 + i, s = i / wide, h = Math.round((14.4 * f + 2.6) * Math.pow(Math.max(0, 1 - Math.pow(s, 3)), 0.7) * (0.86 + 0.2 * B.noise(i / 5, 1, k)) * Math.min(1, 0.72 + i * 0.09)) + 1; top.push([x, base - h]);
        for (let y = base - h; y <= base; y++) {
          const v = y - base + h, wave = y + (B.noise(x / 6, 3, k) - 0.5) * 4 + i * (flip ? 0.12 : 0.16), layer = wave > 15.4 ? 2 : wave > 9.6 ? 1 : 0, seam = Math.abs(wave - 15.4) < 0.6 || Math.abs(wave - 9.6) < 0.6, n = B.noise(x / 3.4, y / 2.6, k + layer * 9), dark = (flip ? 31 - x : i) > wide - 5 && !flip || flip && i < 3 || y > base - 2;
          let c = seam ? 'V' : layer === 0 ? (n > 0.62 ? 'J' : n < 0.24 ? 'W' : 't') : layer === 1 ? (n > 0.55 ? 's' : n < 0.26 ? 't' : 'J') : n > 0.7 ? 'J' : n < 0.34 ? 'W' : 't'; if (dark) c = { s: 't', J: 't', t: 'W', W: 'V', V: 'a' }[c]; if (y === base) c = 'V'; if (v < 3 && h > 5) c = v === 0 ? (hash(x, 1, k) < 0.4 ? t[2] : t[1]) : v === 1 ? t[1] : hash(x, 2, k) < 0.5 ? t[0] : c; q.set(x, y, c);
        }
      }
      if (o.full > 0.3) [[0, 6], [4, 5], [8, 6]].forEach(([a, h], i) => { const x = flip ? 22 - a : 9 + a, y = base - 9 + (i & 1); for (let j = 0; j < h; j++) if (q.get(x + 2, y + j) !== '.') q.set(x, y + j, 'J').set(x + 1, y + j, j < 1 ? 'V' : 'W').set(x + 2, y + j, 'V'); });      /* where the digging stick went in */
    });
    top.forEach(([x, y], i) => { if (i % 3 === 1 && base - y > 5 && se < 3) px.set(x, y - 1, t[1]).set(x + (i & 1 ? 1 : -1), y - 2, t[i % 2 ? 3 : 2]); });
    const lump = q => (x, y) => put(px, c => c.stamp(x, y, q), 0), big = lump(['.Jss.', 'JstJst', 'sttttW', 'tWtttW', '.WWWV.']), small = lump(['.sJ.', 'JttW', 'tWWV', '.VV.']); if (o.full > 0.3) big(flip ? 4 : 24, 16); small(flip ? 11 : 19, 18); if (o.full > 0.6) small(flip ? 2 : 28, 18); if (se < 3) turf(px, [[flip ? 28 : 5, 22], [flip ? 15 : 14, 23, 1]], se); else heap(px, flip ? 14 : 2, flip ? 31 : 19, 21, 1.8);
  }, { gusts: 1 });

  /* Sand the wind has blown together, with ripples, and light on the side of the sun. [middle, base, half as wide, high, from how much on] */
  const DUNES = [[[17, 11, 10, 7, 0.9], [9, 13, 8, 6, 0.3], [21, 14, 6, 4, 0]], [[10, 11, 9, 7, 0.9], [19, 13, 9, 6, 0.3], [6, 14, 5, 3.4, 0]], [[14, 12, 12, 8, 0.6], [6, 14, 5, 3.4, 0], [23, 14, 4.6, 3.4, 0.3]], [[20, 11, 8, 6, 0.6], [8, 11, 7, 6, 0.9], [14, 14, 10, 5, 0]]];
  define('sandbar', 30, 17, (px, k, se, o) => {
    for (let y = 9; y < 16; y++) for (let x = 1; x < 29; x++) { const a = (x - 14.6) / 13.8, b = (y - 12.4) / 3.6; if (a * a + b * b + (B.noise(x / 3, y, k) - 0.5) * 0.4 < 1) px.set(x, y, B.noise(x / 4, y / 1.4, k + 4) > 0.6 ? 'P' : 'Q'); }
    DUNES[k].forEach(([cx, base, half, high, from], n) => { if (o.full < from) return; for (let x = Math.ceil(cx - half); x <= cx + half; x++) { const u = (x - cx) / half, h = high * Math.pow(Math.cos(u * Math.PI / 2), 1.25) + 0.4, crest = -0.12 + n * 0.1; for (let j = 0; j <= h; j++) { const y = Math.round(base - j), s = u + (j / high - 0.6) * 0.5 - crest, ripple = Math.floor(j + x * 0.45 + n) % 4 === 0; let c = s < -0.28 ? (ripple ? 'E' : 'X') : s < 0.02 ? 'E' : s < 0.4 ? (ripple ? 'Q' : 'e') : ripple ? 'd' : 'P'; if (j < 1) c = s < 0 ? 'e' : 'd'; if (se === 3 && j > h - 2.2 && s < 0.4) c = 'w'; px.set(x, y, c); } } });
    [[4, 14], [25, 12], [12, 15], [22, 15]].forEach(([x, y], i) => { if (hash(i, k, 2) < 0.7) px.set(x, y, i & 1 ? '3' : 'R').set(x + 1, y, i & 1 ? '4' : 'T'); }); if (k === 2) px.stamp(24, 13, ['.wS', 'wSs', '.s.']); if (k === 1) for (let j = 0; j < 4; j++) px.set(25 + (j >> 1), 13 - j, 'M').set(24 - (j >> 1), 13 - j, 'h');
  }, { flat: true, gusts: 1 });

  /* Shells the tide has left: a scallop, a whelk, a mussel, a snail and a starfish. */
  const SHELL = { fan: rows(`..wSwS..
      .wSwSwS.
      wSwSwSsw
      SwSwSsSs
      .SwSsSs.
      ..wsSs..
      ..sSSs..`), whelk: rows(`...wEEe..
      ..wEdEEe.
      .wEcddEEe
      wEdcEdEed
      EEdEcEedc
      .eEEedcc.
      ...edc...`), mussel: rows(`..onnm.
      .onmmml
      onmmll.
      nmll...`), snail: rows(`..EEe.
      .EdeEe
      EdEedd
      eEddcd
      .ddcc.`), star: rows(`...s...
      ..Ssr..
      sSssrrq
      .srsrq.
      .srqrq.
      sr...qq`), pink: rows(`..wB.
      .wBCB
      wBCCq
      .BqA.`) };
  const BEACH = [[['fan', 2, 2], ['whelk', 13, 6], ['star', 13, 0], ['mussel', 3, 10], ['pink', 21, 3]], [['whelk', 2, 2], ['fan', 13, 5], ['pink', 5, 10], ['snail', 13, 0], ['mussel', 20, 1]], [['star', 9, 5], ['fan', 1, 1], ['mussel', 17, 3], ['snail', 17, 9], ['pink', 3, 9]], [['fan', 14, 1], ['snail', 4, 1], ['whelk', 5, 7], ['pink', 17, 10], ['mussel', 1, 6]]];
  define('shells', 28, 18, (px, k, se, o, w) => {
    for (let i = 0; i < 26; i++) { const x = 2 + hash(i, k, 1) * 24, y = 3 + hash(i, k, 2) * 12; px.set(x, y, i % 3 ? 'e' : 'E'); if (i % 4 === 0) px.set(x + 1, y, 'd'); }
    some(BEACH[k], o.full).sort((a, b) => a[2] - b[2]).forEach(([q, x, y], i) => { y += 1; put(px, c => c.stamp(x, y, SHELL[q]), se === 3 ? 1 : 0); if (w && i === 0) px.star(x + 2, y + 1, w > 1 ? 2 : 1); });
  }, { flat: true });

  /* Crude oil that wells up in stained earth: black, a hard shine on one side, the colors of its film on the other. Now and then a bubble rises and bursts. */
  define('oilseep', 30, 19, (px, k, se, o, w) => {
    const f = 0.42 + 0.58 * o.full, cx = 14.4 + (k & 1 ? 1 : -1), cy = 10, R = 11.6 * f, S = 6 * f; for (let y = 1; y < 18; y++) for (let x = 1; x < 29; x++) {
      const a = (x - 14.4) / 13.4, b = (y - 9.6) / 7.6, n = B.noise(x / 4, y / 3, k + 5), e = a * a + b * b + (n - 0.5) * 0.5, u = (x - cx) / R, v = (y - cy) / S, d = u * u + v * v + (B.noise(x / 4, y / 3, k + 8) - 0.5) * 1.1; if (e > 1 && d > 1) continue; if (d > 1.24) { px.set(x, y, se === 3 && n > 0.44 ? 'w' : e > 0.8 ? 'T' : n < 0.4 ? 'a' : '@'); continue; }
      if (d > 0.98) { px.set(x, y, v < -0.2 ? 'k' : 'a'); continue; } const film = u * 0.8 + v * 1.1 + (n - 0.5) * 0.7; px.set(x, y, d > 0.8 && v > 0 ? 'K' : film > 0.28 && film < 0.4 ? 'F' : film >= 0.4 && film < 0.56 ? 'n' : film >= 0.56 && film < 0.72 ? 'z' : film >= 0.72 && film < 0.84 ? 'A' : v < -0.55 ? 'I' : 'k');
    }
    const X = Math.round(cx - R * 0.42), Y = Math.round(cy - S * 0.3); px.rect(X, Y, Math.max(2, Math.round(4 * f)), 1, 'w').set(X - 1, Y + 1, 'w').set(X, Y + 1, '2').set(X + 1, Y + 1, '4').set(X - 1, Y + 2, '3'); if (o.full > 0.6) [[4, 14], [24, 5], [23, 15]].forEach(([x, y], i) => px.rect(x, y, 2 + (i & 1), 1, 'k').set(x, y, '4'));
    const bx = Math.round(cx + 2), by = Math.round(cy - 1); if (w === 1) px.stamp(bx, by - 1, ['w3', '3I']); if (w === 2) px.stamp(bx - 1, by - 2, ['.w3.', 'wI54', '35I4', '.44.']); if (w === 3) px.stamp(bx - 2, by - 3, ['3..2.3', '..3...', '.3223.', '3....3', '.4334.']); if (se < 3) turf(px, [[3, 17, 1], [27, 16, 1]], se);
  }, { flat: true });

  /* A good place to fish: rings where one has just taken a fly, and the dark backs of the others below. When the wind ruffles the water, one of them jumps. */
  const FISH = { back: rows(`...lll...l
      .llmmmllll
      llmmmmmml.
      .llmmmllll
      ...ll....l`), nose: rows(`..n4..
      .n343.
      n3I21.
      n321w.`), jump: rows(`....oooo.....
      ..oonnnnoo...
      .onnnnnnnno..
      .nIn1nnnnnno.
      onn1wwwwnnnn.
      .nn1w..ww1nnm
      ..n......wnnm
      .........mnnm
      ........mm.mm`) };
  define('fishing', 34, 27, (px, k, se, o, w) => {
    const left = Math.round(o.full * 3), X = 13 + (k & 1) * 6, Y = 17, ring = (cx, cy, rx, ry, c, gap) => { for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; if (hash(i >> 2, gap, k) < 0.18) continue; px.set(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, Math.sin(a) < -0.1 && c === 'o' ? 'O' : c); } }, TAU = Math.PI * 2;
    [[20, 20], [3, 9], [21, 8]].slice(0, left).forEach(([x, y], i) => { const q = (i + k) & 1 ? FISH.back.map(r => r.split('').reverse().join('')) : FISH.back; px.stamp(x + ((i + k) & 1 ? w : -w), y, q); });
    ring(X, Y, 4 + w * 0.7, 1.8 + w * 0.3, 'o', 1); ring(X, Y, 8.4 + w, 3.8 + w * 0.5, 'o', 2); if (w) ring(X, Y, 12 + w, 5.6 + w * 0.4, 'n', 3); if (!w || !left) { px.set(X, Y, 'O').set(X + 1, Y, 'w'); return; }
    if (w === 1) px.rect(X - 2, Y, 5, 1, 'O').set(X, Y - 1, 'w').set(X - 1, Y + 1, 'o'); if (w === 2) { px.stamp(X - 3, Y - 4, FISH.nose); px.rect(X - 4, Y, 8, 1, 'w').rect(X - 3, Y + 1, 6, 1, 'O').set(X - 5, Y - 2, 'w').set(X + 4, Y - 3, 'O').set(X + 5, Y - 1, 'w'); }
    if (w === 3) { const q = new G.Px(34, 27).stamp(X - 6, Y - 13, FISH.jump).contour(); px.blit(q, 0, 0); [[-4, -3, 'w'], [-2, -5, 'O'], [1, -4, 'w'], [3, -6, 'O'], [4, -3, 'w'], [0, -2, 'O'], [5, -8, 'w']].forEach(([a, b, c]) => px.set(X + a, Y + b, c)); px.rect(X - 4, Y, 9, 1, 'w').rect(X - 3, Y - 1, 2, 1, 'O').rect(X + 2, Y - 1, 2, 1, 'O').rect(X - 3, Y + 1, 7, 1, 'O'); }
  }, { flat: true });

  /* A nest in the grass, woven of twigs, moss and a feather or two, with as many eggs in it as there are to take. Now and then a bird lays blue ones. */
  const EGG = rows(`.wE.
      wEEe
      EEEe
      EeEd
      .ed.`);
  define('nest', 28, 21, (px, k, se, o, w) => {
    const eggs = Math.round(o.full * 3), cx = 13.5, cy = 11, by = [0, 0.7, 1.5, 2.3][w], q = new G.Px(28, 21), swap = k === 2 ? { E: 'O', e: 'o', d: 'n' } : k === 1 ? { E: 'U', e: 'Y', d: 'Z' } : null, egg = swap ? EGG.map(r => r.replace(/[Eed]/g, c => swap[c])) : EGG;
    if (se < 3) [[-9, -4, 9], [-7, -1, 11], [8, 2, 10], [10, 4, 8]].forEach(([a, d, h], i) => blade(px, cx + a, 16, d, h, 2, [['gghh', 'ghMj'], ['gghh', 'ghMj'], ['bbcd', 'bcdE']][se][i & 1], { by }));
    q.oval(cx, cy, 11, 6, 'b').oval(cx, cy - 0.6, 8.6, 4.2, 'a').oval(cx, cy, 7.4, 3.4, 'k'); const twig = (a0, a1, r, c) => { for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; q.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.54, c); } };
    for (let i = 0; i < 30; i++) { const a = hash(i, 1, k) * 6.283, r = 9 + hash(i, 2, k) * 2.6; if (Math.sin(a) > 0) continue; twig(a, a + 0.5 + hash(i, 3, k) * 0.4, r, 'cdbed'[i % 5]); } [[8, 7], [15, 7], [11, 9]].slice(0, eggs).sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { q.oval(x + 1.6, y + 3, 2.6, 2.4, 'a').stamp(x, y, egg); if (k & 1) q.set(x + 1, y + 2, 'c').set(x + 2, y + 1, 'd'); });
    for (let i = 0; i < 46; i++) { const a = 0.05 + hash(i, 4, k) * 3.04, r = 8.8 + hash(i, 5, k) * 2.4; twig(a, a + 0.36 + hash(i, 6, k) * 0.4, r, 'dcbecEb'[i % 7]); } q.set(3, 8, 'd').set(2, 7, 'e').set(25, 9, 'c').set(26, 8, 'd').set(6, 16, 'c').set(21, 16, 'b'); if (se < 3) q.set(6, 13, 'h').set(7, 14, 'i').set(18, 15, 'h').set(19, 14, 'g'); if (se === 3) whiten(q, 1, k); px.blit(rim(q), 0, 0);
    const f = w > 1 ? 1 : 0; px.stamp(20 + f, 4 - f, ['..w', '.w1', 'w2.', '3..']);      /* a feather that caught on it */ if (se < 3) turf(px, [[5, 19], [15, 20, 1], [23, 18, 1]], se); else heap(px, 5, 22, 19, 1.4);
  });

  /* ================================================================ animals, all facing left */

  /* An animal is a body and, for each frame, the legs under it: 0 standing, 1 and 2 walking. A frame with one more row of legs
     than the first lifts the body by a pixel, which gives birds their waddle. With no body every frame is a whole picture.
     `extra` paints last. */
  function animal(id, sw, sh, body, legs, extra) {
    G.defAnimal(id, {
      sw: sw, sh: sh, frames: legs.length,
      draw: function (px, o) {
        var rows = legs[o.frame % legs.length], up = rows.length - legs[0].length;
        px.stamp(0, body.length ? -up : 0, body).stamp(0, body.length ? body.length - up : 0, rows);
        if (extra) extra(px, o);
      }
    });
  }

  animal('deer', 22, 22, [
    '......................',
    '....E...E..E...E......',
    '..E.E...E..E..EE......',
    '..E.dE.dE..dE.dE......',
    '..dEddEd....dEdd......',
    '....ddd......dd.......',
    '.....cdddcccdcc.......',
    '....cddddccbceb.......',
    '...cdkdddcc.bbb.......',
    '..cddkddccc...........',
    '.aadddddccdddddd......',
    '.aeeeddccdeddeddedw...',
    '...EEEeccddddddddcwE..',
    '.....eecccecceccccwE..',
    '......ecccccccccccc...',
    '......ccbeeeeebbccc...'
  ], [
    ['......cc.b...b..ccc...', '......cc.b...b...cc...', '......cc.b...b...cc...', '......cc.b...b...cc...', '......aa.a...a...aa...'],
    ['.....ccc.b...b..cccc..', '.....cc...b.b....ccc..', '....cc....b.b.....cc..', '....cc....b.b.....cc..', '....aa....a.a.....aa..'],
    ['.....bbcc....ccbbb....', '....bb.cc....cc.bb....', '....b..cc....cc..bb...', '....b..cc....cc...b...', '....a..aa....aa...a...']
  ], function (px, o) {                                  // the spots fade in the winter coat
    if (o.season === 3) for (var y = 11; y < 14; y++) for (var x = 9; x < 17; x++) if (px.get(x, y) === 'e') px.set(x, y, y < 13 ? 'd' : 'c');
  });

  animal('rabbit', 12, 13, [], [
    [
      '............',
      '............',
      '............',
      '..de.cb.....',
      '..dS.cb.....',
      '..dS.cb.....',
      '..dddcc.....',
      '.ddddddcdd..',
      '.dkdddddddc.',
      '.Sdddcddddw.',
      '..EEddccdcw.',
      '..EEecccbb..'
    ], [                                                 // in the air, stretched out
      '............',
      '...de.cb....',
      '...dS.cb....',
      '..dS.cb.....',
      '..dddcc.....',
      '.ddddddddd..',
      '.dkddddddcw.',
      '.Sdddddddcw.',
      '.EEEdddcccc.',
      '.EE..E..bcc.',
      '..........b.'
    ], [                                                 // landing, all paws together
      '............',
      '............',
      '............',
      '............',
      '..de.cb.....',
      '..dS.cb.....',
      '..dS.cbdd...',
      '..dddcdddd..',
      '.ddddddddcw.',
      '.dkdddcddcw.',
      '.SEEEdccbb..',
      '..EE..bbb...'
    ]
  ], function (px, o) { if (o.season === 3) px.swap({ d: '1', c: '2', b: '3', e: '2', E: 'w' }); });       // and the rabbits turn white

  animal('boar', 20, 14, [
    '....................',
    '.......a.a.a........',
    '......aabaabaa......',
    '....caabccbccbaaa...',
    '....dcabcbccbcbbbaa.',
    '...ddccabbbbbbbbbba.',
    '..dckcccabbbbbbbbbb.',
    '.ddccccccabbbbbbbbb.',
    '.Sswccccbabbbbbbbbb.',
    '.sscwcbbabbaaaabbb..'
  ], [
    ['....bbb.bbb.aa.bbb..', '........bcb.aa.bcb..', '........aaa.aa.aaa..'],
    ['....bbbbbb..aa..bbb.', '.......bcb.aa...bcb.', '.......aaa.aa...aaa.'],
    ['....bbbabbb.abbba...', '.......a.bcb.bcb.a..', '.......a.aaa.aaa.a..']
  ]);

  animal('goat', 18, 16, [
    '..................',
    '.....ccc..........',
    '...ccbdbcc........',
    '..cdb...bcc.......',
    '..wwwb...cb.......',
    '..wwwwwEe.b.......',
    '.wwkwwEee......w..',
    '.wwwwwE.......ww..',
    '.SEwwwwdddddwwww..',
    '..aeEEwdddccwwwE..',
    '...e.Ewwdccwwwwe..',
    '...e.EEwwwwwwwEe..',
    '.....EeEEEEEEEee..'
  ], [
    ['.....EE.ee.ee.EE..', '.....bb.aa.aa.bb..'],
    ['....EE..ee.ee..EE.', '....bb..aa.aa..bb.'],
    ['....ee.EE...EE.ee.', '....aa.bb...bb.aa.']
  ]);

  /* o.state 1: afloat, one pixel lower, with a ripple round it in place of feet. */
  var DUCK = [
    '............',
    '............',
    '....hhh.....',
    '...ihhhg....',
    '...hkhhg..5.',
    '.vvvhhgg.25.',
    '..uuwww2225.',
    '...cc122223.',
    '...ccb2nn23.',
    '....bb3333..'
  ];
  animal('duck', 12, 12, DUCK, [['....uu.uu...'], ['...uu...uu..'], ['......u.....', '.....uuu....']], function (px, o) {
    if (o.state === 1) px.rect(0, 0, 12, 12, '.').stamp(0, 1, DUCK.slice(0, 9)).stamp(0, 10, [o.frame === 1 ? '..oOooOOooO.' : '..OooOOooOo.']);
  });

  animal('hen', 11, 12, [
    '...........',
    '...........',
    '..rr.......',
    '..rxv...tb.',
    '.exkv..utb.',
    '..rvv.uutb.',
    '..vvvvuuub.',
    '..vxvuuvut.',
    '..uvvvvuub.',
    '...uuuutb..'
  ], [['....e.e....'], ['...e...e...'], ['.....e.....', '....ee.....']]);

  /* Wings up, wings down; the second is also how it sits on the ground. */
  animal('bird', 10, 8, [], [
    [
      '..........',
      '......m...',
      '..nnnom...',
      '.vnknomm..',
      '..rrnonmm.',
      '..srrnnm..',
      '...sss....'
    ], [
      '..........',
      '..........',
      '..nnn.....',
      '.vnknn....',
      '..rrnonnm.',
      '..srronnm.',
      '...ss.nm..'
    ]
  ]);

  /* Wings open, wings shut. o.state 0 to 3: orange, blue, yellow, pink. */
  var WINGS = [{}, { v: 'o', u: 'n', x: 'O', b: 'l' }, { v: 'x', u: 'v', x: 'X' }, { v: 'B', u: 'C', x: 'w' }];
  animal('butterfly', 7, 7, [], [
    [
      '.......',
      '.vu.uv.',
      '.vxuxv.',
      '..vkv..',
      '.uu.uu.'
    ], [
      '.......',
      '...vv..',
      '..vxu..',
      '..kvu..',
      '..kuu..'
    ]
  ], function (px, o) { px.swap(WINGS[o.state & 3] || {}); });

})();
