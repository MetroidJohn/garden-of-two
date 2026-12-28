/* Garden of Two — buildings, part 2: food and craft. Racks, traps, stores, ovens, fields, pens, looms, kilns, forges, stones and lamps. What moves in them are parts (js/60-art.js); whatever hangs or grows
   in front of the open sky is drawn into the still picture only as far as every one of its moving pictures covers it. */
(function () {
  'use strict';
  const B = G._.brush, TAU = B.TAU, hash = G.hash, kind = o => Math.min(3, Math.floor(o.v * 4));                  // four looks of each building, as the cache keeps them

  /* A tuft of grass at the foot of something, as green or as dry as the season. It belongs to the ground and has no line. x, y: the middle of its lowest row. */
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.']], DRY = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  function grass(px, o, x, y, n) { const m = DRY[o.season], t = TUFTS[(n === undefined ? Math.abs(x + y) : n) % 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); return px; }

  /* The field: four ridges of dug earth. States: 0 bare (from autumn on with stubble and sheaves), 1 sprouts, 2 tall and green, 3 ripe. People walk over it.
     The wind runs through it as a part of its own, twelve pictures; the still picture only keeps what every one of them covers. */
  const WIND = 12, TOP = 21, ROWS = [0, 1, 2, 3], ridge = (x, r, k) => TOP + 3 + Math.round(r * 7.4 + 1.2 * Math.sin((x + r * 6) / 54 * TAU + k * 1.4));     // rows dug by eye are never quite straight
  const breeze = (x, r, f) => { const s = Math.sin(TAU * (x / 47 + r * 0.15 - f / WIND)); return s > 0 ? Math.pow(s, 1.4) : 0; };
  const CROW = ['.....554...', '....5I4kvv.', '....55I5...', '..4455II...', '.5455II....', '555III.....', 'II..v.v....'], PECK = ['...........', 'II.........', '555544.....', '.55444554..', '..5555II4k.', '....II.55I.', '....v.v..vv'];
  function soil(px, o, k) {
    const cold = o.season === 3; let x, y, r;
    for (x = 3; x <= 52; x++) { const e = x < 4 || x > 51 ? 3 : x < 6 || x > 49 ? 1 : 0, t = TOP + e + Math.round(B.noise(x / 7, 1, k + 3)), b = TOP + 30 - e; px.rect(x, t, 1, b - t + 1, '@').set(x, t, 'a').set(x, b, 'a'); }
    for (r = 0; r < 4; r++) for (x = 4; x < 52; x++) {                             // ridges with the light on their upper edge, and a dark furrow between them
      y = ridge(x, r, k); if (px.get(x, y + 1) === '.' || px.get(x, y) === 'a' && r === 3) continue; const l = B.noise(x / 4.2, r * 3, k + 11), up = l > 0.62 ? 1 : 0, foot = r === 3 ? TOP + 28 : ridge(x, r, k) + 5;
      for (let j = -up; j < foot - y; j++) { const d = j + up; px.set(x, y + j, d === 0 ? (l > 0.66 ? 'P' : l > 0.3 ? 'R' : 'T') : d === 1 ? (l > 0.52 ? 'R' : 'T') : d === 2 ? (l > 0.24 ? 'T' : '@') : l > 0.7 && d === 3 ? 'T' : '@'); }
      if (cold) for (let j = -up; j < 3; j++) px.set(x, y + j, j < 1 ? 'w' : j === 1 ? (l > 0.3 ? '1' : 'O') : l > 0.55 ? 'O' : '@'); if (r < 3) { px.set(x, y + 5, 'a'); if (B.noise(x / 5, r + 7, k + 12) > 0.4) px.set(x, y + 6, 'a'); }
    }
    for (r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { x = 6 + Math.floor(hash(i, r, k + 13) * 42); y = ridge(x, r, k) + 3; if (r === 3 && y > TOP + 26) continue; px.stamp(x, y, i ? ['RT', 'Ta'] : hash(r, k, 14) < 0.5 ? ['.23', '234', 'aa.'] : ['PR.', 'RT@', 'aaa']); }
  }
  const edge = (px, o, k) => [[6, 53, 0], [18 + k * 5, 53, 2], [48 - k * 2, 53, 1], [3, 33 + k * 3, 2], [52, 45 - k * 4, 2]].forEach(t => grass(px, o, t[0], t[1], t[2]));
  const SPROUT = [['.i...j', '.hi.i.', '..hh..', '..g...'], ['j...i.', '.i.hi.', '..hh..', '...g..'], ['..j...', '.i.ij.', '.hih..', '..g...']], SPROUTB = [['..i..j', '..hii.', '..hh..', '..g...'], ['.j...i', '..ihi.', '..hh..', '...g..'], ['...j..', '.ii.j.', '.hih..', '..g...']];
  const EAR = ['..X.', '.Xxv', 'Xxvd', '.xvd', 'Xxvd', '.xvd', '.vd.', '..d.'], GOLD = { still: { X: 'x', x: 'x', v: 'v', d: 'c' }, back: { X: 'x', x: 'v', v: 'd', d: 'c' }, gust: { X: 'X', x: 'X', v: 'x', d: 'd' } }, GREEN = { still: { X: 'j', x: 'i', v: 'h', d: 'g' }, back: { X: 'i', x: 'h', v: 'g', d: 'f' }, gust: { X: 'j', x: 'j', v: 'i', d: 'h' } };
  const SHEAF = ['..x.X.x..', '.xXvxXvx.', 'xvXxvxvxd', '.xvxvxvd.', '..xvxvd..', '..bccba..', '..vxvvd..', '.vxvvxvd.', '.xvxvdvd.', 'xvxvdvdvc', 'vxvdvdvdc', 'dvdcdcdcb'];
  const SCARE = ['......cddc.......', '.....cdeedb......', '.....cddddb......', '..ddeeeedddddcb..', '...bccccccccba...', '.....EEEeEd......', '.....EkEkEd......', '.....EEqEEd......', '......eEed.......', 'xX.mnnrrsrqnm..Xx', '.xmnnnnrrqnnnmmxv', 'xvlmmnnnnnnmmllvx', '.v..lnnnxnnm...v.', '.....nnnnnnl.....', '.....nsSnnnl.....', '.....nsSnxnl.....', '.....mnnnnml.....'];
  function scarecrow(px, k, f) {
    const w = breeze(33, 1, f), q = new G.Px(56, px.h); q.rect(32, 14, 1, 24, 'c').rect(33, 14, 1, 24, 'b'); q.stamp(25, 1, SCARE); const h = Math.round(w * 2);
    ['mnnnnnml', 'mnmnnmnl', '.nl.nm.l', '.m...l..'].forEach((l, j) => q.stamp(30 + Math.round(h * (j + 1) / 4), 18 + j, [l])); q.stamp(24 + (h ? 1 : 0), 13, ['v.x']).stamp(39 + h, 13, ['x.v']); px.blit(q.contour(), 0, 0);
  }
  /* Rags on a string keep the birds away as well, at least the shy ones. */
  function rags(px, f) {
    const q = new G.Px(56, px.h); [3, 49].forEach(x => q.rect(x, 9, 2, 16, 'c').rect(x, 9, 1, 16, 'd').set(x, 9, 'e')); q.contour(); for (let x = 5; x < 49; x++) q.set(x, 12 + Math.round(2.6 * Math.sin((x - 5) / 44 * Math.PI)), 'E');
    [[10, 'rq'], [18, 'nm'], [26, 'wv'], [34, 'sr'], [41, 'on']].forEach(([x, c], i) => { const w = Math.round(breeze(x, 0, f) * 2.4), y = 13 + Math.round(2.6 * Math.sin((x - 5) / 44 * Math.PI)); for (let j = 0; j < 5; j++) { const a = x + Math.round(w * j / 4); q.set(a, y + j - (w > 1 && j > 3 ? 1 : 0), c[0]); if (j < 4 - i % 2) q.set(a + 1, y + j, c[1]); } }); px.blit(q, 0, 0);
  }
  /* One row of whatever grows there, on a sheet of its own, so that it stands clear of the row behind. f: the picture of the wind. */
  function crop(px, o, k, r, f) {
    const cold = o.season === 3, s = o.state, q = new G.Px(56, px.h); let x, i, y;
    if (s === 1) for (x = 4 + r % 2 * 3, i = 0; x < 48; x += 6, i++) { const v = Math.floor(hash(i, r, k + 21) * 3), l = (breeze(x, r, f) > 0.5 ? SPROUTB : SPROUT)[v]; y = ridge(x + 2, r, k); px.rect(x + 2, y + 1, 3, 1, '@').stamp(x, y - 2, cold ? l.map(c => c.replace(/j/g, 'w').replace(/i/g, 'O')) : l); }
    if (s > 1) {                                                                // ears in rows, green in June and golden in August
      const [light, plain, shade, gap, low, tones] = s === 2 ? ['i', 'h', 'g', 'f', 'f', GREEN] : ['e', 'd', 'c', 'b', 'a', GOLD], deep = r < 3 ? 5 : 3;
      for (x = 3; x <= 52; x++) { y = ridge(x, r, k); const u = (x + r * 2 + (hash(x >> 2, r, k + 26) < 0.3 ? 1 : 0)) % 4; for (i = -5; i < deep; i++) q.set(x, y + i, u === 0 || i > deep - 2 ? (i > 0 ? low : gap) : i > 0 ? (u === 1 ? shade : gap) : i > -2 ? (u === 1 ? plain : shade) : u === 1 ? light : plain); }
      for (x = 4 + r % 2 * 2, i = 0; x <= 49; x += 4, i++) {
        const w = breeze(x, r, f), b = Math.round(w * 2.6), t = ridge(x, r, k) - (s === 2 ? 9 : 10) + Math.floor(hash(i, r, k + 23) * 3) + (w > 0.8 ? 1 : 0), m = w > 0.5 ? tones.gust : hash(i, r, k + 24) < 0.3 ? tones.back : tones.still;
        if (s === 2) { const side = hash(i, r, k + 25) < 0.5 ? -1 : 1; [[1, 5], [2, 4], [2, 3], [3, 3], [4, 4]].forEach(([u, v], n) => q.set(x + (side < 0 ? 1 : 0) + side * u + Math.round(b * 0.5), t + v + 1, n > 2 ? 'i' : 'h')); }
        EAR.forEach((l, j) => { for (let u = 0; u < 4; u++) if (l[u] !== '.') { const a = x + u - 1 + Math.round(b * (1 - j / 8)); if (a > 1 && a < 54) q.set(a, t + j, cold && l[u] === 'X' ? 'w' : m[l[u]]); } });
      }
      if (!cold) for (x = 6; x < 50; x += 5) if (hash(x, r, k + 40) < 0.14) { const b = Math.round(breeze(x, r, f) * 2); q.stamp(x + b, ridge(x, r, k) - 6, k & 1 ? ['.r.', 'rsr', 'qrq'] : ['.O.', 'ono', '.n.']); }
    }
    if (s > 1) px.blit(q.contour(), 0, 0);
  }
  function grown(px, o, k, f) { if (k === 2 && o.state) rags(px, f); ROWS.forEach(r => { crop(px, o, k, r, f); if (r === 1 && k === 1 && o.state) scarecrow(px, k, f); }); }
  G.defBuild('field', { sw: 56, sh: 54, line: false, snow: false, draw(px, o) {
    const k = kind(o), top = []; let x, y;
    soil(px, o, k); for (x = 0; x < 56; x++) { y = 0; while (y < 54 && px.get(x, y) === '.') y++; top.push(y); }
    if (o.state) { grown(px, o, k, 0); for (let f = 1; f < WIND; f++) { const q = new G.Px(56, 27); if (k === 2) rags(q, f); if (k === 1) scarecrow(q, k, f); crop(q, o, k, 0, f); for (x = 0; x < 56; x++) for (y = 0; y < top[x]; y++) if (q.get(x, y) === '.') px.set(x, y, '.'); } }
    else if (o.season > 1) {
      for (let r = 0; r < 4; r++) for (x = 5 + r % 2; x < 51; x += 3) { y = ridge(x, r, k); const h = 2 + Math.floor(hash(x, r, k + 31) * 2.4); px.rect(x, y - h + 1, 1, h, 'e').set(x, y - h + 1, o.season === 3 ? 'w' : 'E').set(x + 1, y, 'c'); }
      if (o.season === 2) [[10 + k * 3, 1], [30 - k * 2, 2], [42 - k, 0]].forEach(([u, r]) => { y = ridge(u + 4, r, k); px.shadeOval(u + 6, y + 2, 7, 1.6); px.blit(new G.Px(11, 14).stamp(1, 1, SHEAF).contour(), u - 1, y - 11); });
    }
    edge(px, o, k);
  }, parts: [
    { x: 0, y: 0, w: 56, h: 54, n: WIND, ms: 170, draw(px, f, o) { if (!o.state) return; const k = kind(o); soil(px, o, k); grown(px, o, k, f); edge(px, o, k); } },
    /* a crow that looks for what the rake has left, as long as nothing grows there */
    { x: 14, y: 26, w: 24, h: 12, n: 18, ms: 190, when: q => !q.night && !q.use, draw(px, f, o) { if (o.state) return; const a = [0, 0, 1, 1, 0, 1, 0, 0, 0][f % 9], x = f < 9 ? 3 : 10; px.blit(new G.Px(13, 9).stamp(1, 1, a ? PECK : CROW).contour(), x + (f === 9 ? -3 : 0), f === 9 || f === 0 ? 0 : 2); } }
  ] });

  /* ==== clay ==== */
  /* Whatever is round and stands upright: a dome, a pot, a chimney, given by its half width in every row. The light comes from the top left, and how fast it widens says how far it looks up at the sky.
     ramp: dark to light. rough: how uneven a hand has left it. coil: how high the coils are of which it was built, one lying on the other, here and there smoothed away; then the last tone of the ramp is only for the light along their upper edges. */
  function round(px, cx, y0, half, ramp, rough, seed, coil) {
    const n = half.length, m = ramp.length;
    for (let j = 0; j < n; j++) {
      const a = Math.max(0, j - 2), b = Math.min(n - 1, j + 2), dh = (half[b] - half[a]) / Math.max(1, b - a), up = dh / Math.sqrt(1 + dh * dh), side = Math.sqrt(1 - up * up);
      for (let x = Math.ceil(cx - half[j]); x <= cx + half[j]; x++) {
        const s = Math.max(-1, Math.min(1, (x - cx) / (half[j] + 0.6))), z = Math.sqrt(1 - s * s); let g = false, l = -0.52 * s * side + 0.6 * up + 0.6 * z * side + (rough ? (B.noise(x / 3.4, (y0 + j) / 2.6, seed || 1) - 0.5) * rough : 0);
        if (coil) { const p = (y0 + j - 3 * z) / coil, d = p - Math.floor(p), k = B.noise(x / 5, Math.floor(p) * 2.7, (seed || 1) + 1) < 0.3 ? 0.35 : 1; l += (d > 1 - 1.2 / coil ? -0.3 : 0) * k; g = d < 1.1 / coil && k === 1 && l > 0.68; }
        px.set(x, y0 + j, ramp[g ? m - 1 : Math.max(0, Math.min(coil ? m - 2 : m - 1, Math.floor((l + 0.3) / 1.18 * (coil ? m - 1 : m))))]);
      }
    }
    return px;
  }
  /* The half widths of a dome that is r wide at its foot and h high; full: how steep its sides are. */
  const dome = (r, h, full) => Array.from({ length: h }, (_, j) => r * Math.pow(1 - Math.pow(1 - (j + 0.6) / h, full || 2), 1 / (full || 2)));
  /* The mouth of an oven: dark, w wide and h high with a round top, y its lowest row, in a ring of wedge-shaped stones. c: light, plain, shade, joint. */
  function maw(px, x, y, w, h, c) {
    const r = w / 2, cx = x + r - 0.5, top = y - h + 1 + r - 0.5; for (let v = y - h - 1; v <= y; v++) for (let u = x - 2; u < x + w + 2; u++) {
      const dx = u - cx, dy = Math.min(0, v - top), d = Math.hypot(dx, dy); if (d <= r - 0.1) { px.set(u, v, 'k'); continue; } if (d > r + 1.9) continue;
      const at = dy < 0 ? Math.atan2(-dy, dx) / Math.PI * 7 + 0.5 : (v - top) / 3 + (dx < 0 ? 0.3 : 0), out = d > r + 0.9; px.set(u, v, (at % 1 + 1) % 1 < 0.2 ? c[3] : dx < 0 && (out || dy === 0) ? c[0] : dx > r * 0.5 ? c[2] : out && dy < 0 ? c[0] : c[1]);
    }
    return px;
  }
  const LOGEND = ['.eed.', 'eEdec', 'edEdb', 'dedcb', '.cbb.'], LOAF = ['..eJJJt..', '.eJEJJEJt', 'eJEJJEJtW', 'JEJJEJttW', '.tttWWWV.'], SACK = ['...bc...', '...EY...', '..UUYY..', '.wUUUYZ.', 'wUUUUYYZ', 'UUUUYYYZ', 'UUUYYYZZ', '.YYYYZZ.'], CLOTH = ['wUUwUUwUUU', 'nwUnUUnUUY', '.UU.wUU.Y.'];
  /* A table to put things on: a thick board on trestles. */
  function board(px, x, y, w, foot) { [x + 1, x + w - 4].forEach(u => px.rect(u, y + 3, 3, foot - y - 2, 'c').rect(u, y + 3, 1, foot - y - 2, 'd').rect(u + 2, y + 3, 1, foot - y - 2, 'b')); return px.rect(x + 4, y + 7, w - 8, 2, 'b').rect(x, y, w, 1, 'E').rect(x, y + 1, w, 1, 'd').rect(x, y + 2, w, 1, 'b').set(x, y, 'e').set(x + (w >> 1), y, 'e').rect(x + 1, y + 3, w - 2, 1, 'a'); }

  /* The oven: a clay dome on a bench of field stones, embers in its mouth, firewood below, loaves cooling on the table and the peel that takes them out. It is clay, whitewashed, banded with ocher or patched. */
  const OVEN = ['abcdeE', 'bZZYUw', 'abcdeE', 'aVbcde'];
  G.defBuild('oven', { sw: 48, sh: 46, line: false, snow: false, lights: [[15, 23, 1.9]], smoke: [16, 2], draw(px, o) {
    const n = kind(o), cold = o.season === 3, ramp = OVEN[n], q = new G.Px(48, 46); let x, y;
    q.rubble(2, 30, 30, 43, 31 + n).rect(1, 26, 31, 3, '2').rect(1, 26, 31, 1, '1').rect(1, 29, 31, 1, '4').rect(29, 26, 3, 3, '3').rect(30, 30, 1, 14, '5'); for (x = 7; x < 32; x += 8) q.set(x, 27, '3').set(x, 28, '3').set(x, 29, '5');
    for (y = 34; y < 44; y++) { const w = y < 36 ? 4 + (y - 34) * 1.5 : 7; q.rect(16 - w, y, 2 * w, 1, 'k'); } [[9, 39], [14, 39], [19, 39], [12, 35], [17, 35]].forEach(([a, b]) => q.stamp(a, b, LOGEND)); q.shade(9, 34, 14, 2);
    q.contour(); px.blit(q, 0, 0); q.clear();
    round(q, 15.5, 2, [3, 3.4, 2.4, 2.4, 2.6], 'abcd').rect(13, 2, 6, 1, 'k'); round(q, 15.5, 7, dome(13.4, 20, 2.3), ramp, 0.16, 5 + n);
    if (n === 2) for (x = 3; x < 29; x++) { y = 17 + Math.round(1.4 * Math.cos((x - 15.5) / 8)); if (q.get(x, y) !== '.') q.set(x, y, x < 20 ? 't' : 'W').set(x, y - 2 - (x + 1 >> 1) % 2, x < 20 ? 't' : 'W'); }          // a band of ocher
    else [[7, 13], [8, 14], [8, 15], [22, 11], [23, 12], [23, 13], [24, 14], [5, 20], [6, 21]].forEach(([a, b]) => q.set(a, b, B.SHADE[q.get(a, b)] || 'c'));
    if (n === 3) q.rect(20, 14, 5, 4, 'c').rect(20, 14, 4, 1, 'd').set(19, 15, 'c').set(25, 16, 'b');                                         // where it has been mended
    maw(q, 10, 26, 11, 10, n === 1 ? 'JtWV' : '2345'); q.contour(); px.blit(q, 0, 0); px.shade(26, 26, 5, 3);
    for (x = 12; x < 20; x++) { const h = 1 + Math.round(3 * Math.sin((x - 11) / 9 * Math.PI) - hash(x, 3, 9)); px.shade(x, 15 - h + (x < 14 || x > 17 ? 1 : 0), 1, h); }                    // soot
    if (o.state !== 9) px.glow(15, 26, o.night ? 6 : 4).coals(10, 25, 11, 0);          /* 9: there is nothing in it to burn, js/49-fire.js */
    /* the peel leans behind the table */
    q.clear().line(37, 10, 38, 31, 'd').line(38, 10, 39, 31, 'b').stamp(33, 2, ['.EeeeeD'.replace('D', 'd'), 'Eeddddc', 'eddeddc', 'edddddc', 'edddedc', 'eddeddc', 'edddddc', '.edddc.', '..dcc..']); px.blit(q.contour(), 0, 0);
    q.clear(); board(q, 32, 31, 14, 43); q.stamp(34, 31, CLOTH); px.blit(q.contour(), 0, 0); px.blit(new G.Px(10, 10).stamp(1, 1, SACK).contour(), 34, 35);
    px.blit(new G.Px(11, 7).stamp(1, 1, LOAF).contour(), 36, 21).blit(new G.Px(11, 7).stamp(1, 1, LOAF).contour(), 32 + n % 2 * 2, 25);
    if (cold) { [[1, 9, 2], [25, 31, 2]].forEach(([a, b]) => { for (x = a; x <= b; x++) px.set(x, 25, x > a && x < b ? 'w' : '.').set(x, 26, 'w').set(x, 27, x % 5 ? 'O' : '2'); }); for (x = 33; x < 40; x++) px.set(x, 1, 'w').set(x, 2, x % 4 ? 'w' : 'O'); }
    grass(px, o, 5, 45, 1); grass(px, o, 27, 45, 2); grass(px, o, 43, 45, 0);
  }, parts: [
    { hot: 1, x: 9, y: 16, w: 13, h: 11, n: 8, ms: 120, draw(px, f) { px.fire(3, 9, 7, 3, f, 8, 2).coals(1, 9, 11, f); } },
    { x: 8, y: 13, w: 15, h: 14, n: 8, ms: 90, when: 'use', draw(px, f) { px.fire(3, 12, 9, 8, f, 8, 4).coals(2, 12, 11, f); } },
    /* dough that rises and browns, and the peel that takes it out */
    { x: 8, y: 18, w: 15, h: 18, n: 12, ms: 420, when: 'use', draw(px, f) {
      const q = new G.Px(15, 18), y = [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 5, 0][f], tone = f < 3 ? { e: 'w', E: 'w', J: 'U', t: 'Y', W: 'Z', V: 'Z' } : f < 5 ? { J: 'E', t: 'e', W: 'd', V: 'c' } : null; if (f === 11) return;
      if (f > 8) q.rect(2, y + 6, 11, 2, 'e').rect(2, y + 8, 11, 1, 'c').rect(6, y + 9, 3, 17 - y - 9, 'd').rect(8, y + 9, 1, 17 - y - 9, 'b'); q.hang({ ox: 0, oy: 0, r: f < 2 ? ['.eJJt.', 'JJJttW', '.WWWV.'] : LOAF }, f < 2 ? 5 : 4, y + (f < 2 ? 5 : 3), tone); px.blit(q.contour(), 0, 0);
    } },
    /* what has just come out still steams, and a sparrow has noticed */
    { x: 33, y: 13, w: 12, h: 13, n: 10, ms: 160, draw(px, f) { px.steam(3, 12, 9, f, 10, 0).steam(8, 12, 8, f, 10, 2); } },
    { x: 26, y: 18, w: 9, h: 8, n: 16, ms: 170, when: q => !q.use && !q.night && q.season !== 3, draw(px, f) { if (f > 12) return; bird(px, f === 0 || f === 12 ? -2 : 0, f === 0 || f === 12 ? -2 : 0, [2, 3, 6, 7, 10].includes(f)); } }
  ] });

  /* ==== wood ==== */
  /* An upright timber, lit from the left, with its pale cut on top. t: light, plain, shade. */
  function upright(px, x, y0, y1, w, t) { t = t || 'dcb'; for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) px.set(x + i, y, i === 0 ? t[0] : i === w - 1 && w > 1 ? t[2] : hash(x + i, y >> 2, 71) < 0.18 ? t[2] : t[1]); return px.rect(x, y0, w, 1, t === 'cba' ? 'c' : 'e').set(x + w - 1, y0, t === 'cba' ? 'b' : 'd'); }
  /* A round pole that lies across, with its cut end to the left, and snow on it in winter. */
  function pole(px, x0, x1, y, o, t) { t = t || 'edcb'; for (let x = x0; x <= x1; x++) { const k = hash(x >> 2, y, 72) < 0.25; px.set(x, y, t[k ? 1 : 0]).set(x, y + 1, t[1]).set(x, y + 2, t[k ? 3 : 2]).set(x, y + 3, t[3]); } px.rect(x0, y, 1, 3, 'E').rect(x0 + 1, y + 1, 1, 2, 'e').set(x0, y + 3, 'c'); if (o && o.season === 3) for (let x = x0; x <= x1; x++) px.set(x, y - 1, 'w').set(x, y, hash(x >> 1, y, 73) < 0.6 ? 'w' : 'O'); return px; }
  /* Rope around a crossing, w by h. */
  const lash = (px, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px.set(x + i, y + j, 'Eed'[(i + j + (j > h / 2 ? 1 : 0)) % 3]); return px.rect(x + w - 1, y, 1, h, 'c'); };
  /* What every one of the n pictures of a part covers, in the colors of the first one: that much of it can stand in the still picture without showing behind the moving one. */
  function core(px, x, y, w, h, n, draw) { const a = new G.Px(w, h); draw(a, 0); for (let f = 1; f < n; f++) { const b = new G.Px(w, h); draw(b, f); for (let i = 0; i < a.d.length; i++) if (b.d[i] === '.') a.d[i] = '.'; } return px.blit(a, x, y); }

  /* The drying rack: two rows on poles, fish hung by the tail, strips of meat and bunches of herbs, and under them a fire that only smokes. */
  const HUNG = {
    fish: ['.m...m.', '.nm.mm.', '..nmm..', '..onm..', '..onm..', '.oOnmm.', '.wOonm.', 'wOoonml', 'w1Oonml', 'w1Oonml', 'w1Oonml', '.w1onm.', '.wk1nm.', '.w11nm.', '..w1m..'],
    meat: ['.E..', '.E..', 'SrqP'.replace('P', '.'), 'Srrq', 'Ssrq', '.srq', 'Srrq', 'Srsq', '.srq', 'Srrq', '.srq', '.rq.', '.q..'],
    herb: ['..E..', '.bEb.', '..h..', '.hih.', '.ihg.', 'hihgh', 'ihihg', 'hihgg', '.AhA.', 'A.h.z', '.z.A.'],
    onion: ['..E..', '..E..', '.eJt.', '.JtW.', 'eJJeJ', 'JtWJt', '.eJt.', 'eJJeJ', 'JtWJt', '.eJt.', '.JtW.', '..W..']
  }, LINES = [[['fish', 7], ['meat', 16], ['fish', 22], ['meat', 31]], [['meat', 8], ['fish', 13], ['meat', 22], ['fish', 28]], [['fish', 7], ['herb', 16], ['fish', 23], ['herb', 32]], [['onion', 7], ['fish', 13], ['meat', 22], ['fish', 28]]];
  const REAR = [['meat', 13], ['fish', 18], ['herb', 28]];
  function hung(px, k, f) { LINES[k].forEach(([what, x], i) => { const r = HUNG[what], q = new G.Px(13, 18), s = Math.sin(TAU * (f / 12 + i * 0.23 + k * 0.1)) * 1.7; r.forEach((l, j) => q.stamp(3 + Math.round(s * j / (r.length - 1)), 1 + j, [l])); px.blit(q.contour(), x - 4, 0); }); }
  G.defBuild('drying_rack', { sw: 46, sh: 46, line: false, snow: false, draw(px, o) {
    const k = kind(o), q = new G.Px(46, 46);
    upright(q, 9, 3, 38, 2, 'cba'); upright(q, 36, 3, 38, 2, 'cba'); pole(q, 6, 40, 5, o, 'dcba'); px.blit(q.contour(), 0, 0);
    REAR.forEach(([what, x]) => px.blit(new G.Px(9, 17).stamp(1, 1, HUNG[what]).contour(), x, 7)); px.shade(12, 7, 24, 17);
    px.shadeOval(22, 42, 9, 2); q.clear(); [[13, 40], [17, 42], [22, 43], [27, 42], [30, 40]].forEach(([x, y]) => q.stamp(x, y - 2, ['.22.', '2334', '3445'])); px.blit(q.contour(), 0, 0); px.rect(17, 39, 12, 3, 'K').line(18, 41, 27, 38, 'b').line(19, 38, 28, 41, 'a').coals(19, 40, 8, 0);
    q.clear(); upright(q, 3, 6, 43, 3); upright(q, 39, 6, 43, 3); pole(q, 1, 43, 9, o); [[1, 43], [5, 44], [37, 44], [41, 43]].forEach(([x, y]) => q.stamp(x, y - 3, ['.22.', '2233', '2334', '.44.'])); [2, 38].forEach(x => lash(q, x, 8, 5, 5)); px.blit(q.contour(), 0, 0);
    core(px, 0, 12, 46, 20, 12, (p, f) => hung(p, k, f));
    grass(px, o, 4, 45, 2); grass(px, o, 41, 45, 0); grass(px, o, 12, 44, 2);
  }, parts: [
    { x: 14, y: 6, w: 22, h: 36, n: 12, ms: 170, draw(px, f) { px.coals(5, 34, 8, f).smoke(8, 32, f, 12, { puffs: 6, high: 30, far: 6, size: 2.9, tones: 'w12' }); } },
    { x: 16, y: 24, w: 15, h: 18, n: 8, ms: 100, when: 'use', draw(px, f) { px.fire(3, 16, 8, 8, f, 8, 3).coals(3, 16, 8, f); } },
    { x: 0, y: 12, w: 46, h: 20, n: 12, ms: 190, draw(px, f, o) { hung(px, kind(o), f); } }
  ] });

  /* A round roof of straw: strands from the tip to the eaves, in thick courses with ragged ends, the front hanging lower than the sides because one sees it from above. In winter snow lies on it, thin at the edge. */
  function cone(px, cx, top, eave, wide, sag, o, seed) {
    const H = eave - top, ramp = B.RAMP.straw, cold = o.season === 3;
    for (let y = top; y <= eave + sag + 1; y++) for (let x = Math.floor(cx - wide - 1); x <= cx + wide + 1; x++) {
      let t = 0.5, u = 0; for (let i = 0; i < 6; i++) { u = (x - cx) / Math.max(1.4, wide * t); t = (y - top + 0.5) / (H + sag * Math.sqrt(Math.max(0, 1 - u * u))); } if (Math.abs(u) > 1 || t > 1.02) continue;
      const s = Math.round(u * wide * 0.62), len = t * (H + sag), jag = Math.round(hash(s >> 1, 3, seed) * 2 + hash(s, 4, seed)), j = len + jag, row = Math.floor(j / 7), ry = Math.floor(j) % 7, a = hash(s, row, seed), b = hash(s, y >> 1, seed + 9); if (t > 0.94 && hash(s, 7, seed) < 0.35 && len > H + sag * Math.sqrt(1 - u * u) - 1.4) continue;
      let i = (a < 0.28 ? 2 : a > 0.72 ? 4 : 3) + (u < -0.45 ? 1 : u > 0.62 ? -2 : u > 0.2 ? -1 : 0); if (ry === 0) i = a < 0.5 ? 0 : 1; else if (ry === 1) i = Math.max(1, i - 1); else if (ry === 6) i++; else if (ry > 3 && b > 0.78) i++; else if (ry < 4 && b < 0.2) i--;
      const bare = 2.5 + B.noise(s / 4, 2, seed) * 6; px.set(x, y, cold && t * (H + sag) < H + sag * Math.sqrt(1 - u * u) - bare ? (u > 0.6 ? '2' : u > 0.3 ? 'O' : B.noise(x / 7, y / 4, seed) > 0.66 ? '1' : 'w') : ramp[Math.max(0, Math.min(5, i))]);
    }
    return px;
  }
  const BIRD = [['...cc.', '...ckv', '..cEE.', 'ccdEE.', 'd.cE..', '..u.u.'], ['......', '......', 'd.ccc.', 'cddckc', '.cEEcv', '..u.u.']], bird = (px, x, y, peck) => px.blit(new G.Px(8, 8).stamp(1, 1, BIRD[peck ? 1 : 0]).contour(), x, y);

  /* The granary: a round store of clay on stones that no mouse can climb, under deep straw. Its hatch stands open on the grain, and a rope brings the sacks up. */
  const STORE = ['abcdeE', 'bZZYUw', 'aVWtJe', 'abcdeE'];
  G.defBuild('granary', { sw: 48, sh: 78, line: false, snow: false, lights: [[20, 47, 1.6]], draw(px, o) {
    const n = kind(o), q = new G.Px(48, 78); let x, y;
    px.rect(9, 57, 28, 14, 'K').rect(9, 57, 28, 5, 'k').rect(9, 69, 28, 3, 'I'); [13, 29].forEach(u => { q.rect(u, 57, 4, 14, '5').rect(u, 57, 1, 14, '4'); }); px.blit(q, 0, 0); q.clear();
    [6, 33].forEach(u => { for (y = 60; y < 76; y++) { const w = 5 + (y > 66 ? 1 : 0) + (y > 71 ? 1 : 0), a = u + (w < 6 ? 1 : 0); q.rect(a, y, w, 1, '3').set(a, y, '1').set(a + 1, y, '2').set(a + w - 2, y, '4').set(a + w - 1, y, '5'); } q.rect(u - 1, 57, 9, 3, '2').rect(u - 1, 57, 9, 1, '1').rect(u - 1, 59, 9, 1, '4').rect(u + 6, 58, 2, 2, '4').rect(u, 60, 7, 1, '5'); });
    q.rect(3, 52, 38, 5, 'c').rect(3, 52, 38, 1, 'd').rect(3, 56, 38, 1, 'a').rect(3, 55, 38, 1, 'b'); [4, 11, 27, 34].forEach(u => q.stamp(u, 52, LOGEND)); px.blit(q.contour(), 0, 0);
    q.clear(); round(q, 21.5, 32, Array.from({ length: 20 }, (_, j) => 14.6 + 1.6 * Math.sin((j + 2) / 23 * Math.PI)), STORE[n], 0.14, 21 + n);
    if (n === 3) for (y = 33; y < 52; y++) for (x = 4; x < 40; x++) { if (q.get(x, y) !== '.' && ((x >> 1) + (y >> 1)) % 2 === 0 && y % 2) q.set(x, y, B.SHADE[q.get(x, y)] || 'b'); }           // plaited, not plastered
    else for (x = 5; x < 39; x++) { const c = n === 2 ? (x < 26 ? 'E' : 'e') : x < 26 ? 't' : 'W', m = 45 + Math.round(1.5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 21.5) / 17, 2)))); if (q.get(x, m) === '.') continue; q.set(x, m, c).set(x, m - 4 + Math.abs((x + 1) % 6 - 3) * 0.7, c); }     // a band of ocher with a zigzag above it
    px.blit(q.contour(), 0, 0); px.shade(5, 32, 34, 5);
    /* the hatch, its lid, the grain */
    q.clear().rect(14, 37, 14, 14, 'c').rect(14, 37, 14, 1, 'e').rect(14, 38, 1, 13, 'd').rect(27, 38, 1, 13, 'b').rect(16, 39, 10, 11, 'a').rect(16, 39, 10, 3, 'k').rect(14, 50, 14, 1, 'b');
    for (y = 42; y < 50; y++) for (x = 16; x < 26; x++) { const h = 45.4 - 3 * Math.cos((x - 20) / 3.6); if (y >= h) q.set(x, y, y - h < 1 ? (x < 22 ? 'X' : 'x') : hash(x, y, 24) < 0.3 ? 'x' : hash(x, y, 25) < 0.35 ? 'd' : 'v'); }
    q.planks(8, 38, 5, 13, { size: 3, ramp: 'bcde', seed: 4 }).rect(8, 40, 5, 1, 'b').rect(8, 47, 5, 1, 'b').rect(12, 38, 1, 13, 'b'); px.blit(q.contour(), 0, 0); if (o.night) px.glow(20, 46, 7);
    /* the ladder: wider where it is nearer */
    q.clear(); for (y = 50; y < 76; y++) { const w = Math.round((y - 50) / 13); q.set(17 - w, y, 'e').set(18 - w, y, 'c').set(24 + w, y, 'd').set(25 + w, y, 'b'); if (y % 5 === 3) q.rect(19 - w, y, 5 + 2 * w, 1, 'e').rect(19 - w, y + 1, 5 + 2 * w, 1, 'b'); } px.blit(q.contour(), 0, 0);
    /* the roof, a beam for the rope, two crossed sticks */
    q.clear().rect(33, 34, 13, 1, 'd').rect(33, 35, 13, 1, 'c').rect(33, 36, 13, 1, 'b').rect(45, 34, 1, 3, 'E'); px.blit(q.contour(), 0, 0);
    q.clear().line(18, 2, 25, 9, 'd').line(25, 2, 18, 9, 'c').line(17, 2, 17, 3, 'e').line(26, 2, 26, 3, 'c'); cone(q, 21.5, 5, 32, 20.6, 6, o, 26 + n); q.rect(19, 9, 6, 2, 'b').rect(19, 9, 3, 1, 'c'); px.blit(q.contour(), 0, 0);
    px.blit(new G.Px(10, 10).stamp(1, 1, SACK).contour(), 38, 67); px.set(37, 76, 'x').set(36, 75, 'v').set(35, 76, 'x').set(33, 77, 'v');
    grass(px, o, 5, 77, 0); grass(px, o, 31, 77, 2); grass(px, o, 45, 77, 1);
  }, parts: [
    /* the rope with its hook, and what hangs on it while somebody is storing the harvest */
    { x: 38, y: 36, w: 10, h: 40, n: 8, ms: 220, when: q => !q.use, draw(px, f) { const s = [0, 0, 1, 1, 0, 0, -1, -1][f]; for (let j = 0; j < 17; j++) px.set(5 + Math.round(s * j / 16), j, j % 3 ? 'e' : 'c'); px.stamp(4 + s, 17, ['.3.', '.3.', '4.3', '.4.']); } },
    { x: 37, y: 36, w: 11, h: 40, n: 14, ms: 160, when: 'use', draw(px, f) { const y = [28, 28, 24, 20, 16, 12, 9, 7, 6, 6, 6, 12, 20, 26][f]; for (let j = 0; j < y; j++) px.set(6, j, (j + y) % 3 ? 'e' : 'c'); if (f < 10) px.blit(new G.Px(10, 10).stamp(1, 1, SACK).contour(), 1, y - 1); else px.stamp(5, y, ['.3.', '4.3', '.4.']); } },
    /* a mouse looks around the stone, and thinks better of it */
    { x: 14, y: 69, w: 12, h: 8, n: 20, ms: 170, when: q => !q.use, draw(px, f) { const x = [-9, -9, -7, -5, -3, -2, -2, -2, -1, 0, 0, 0, -1, -4, -8, -9, -9, -9, -9, -9][f]; if (x < -8) return; const q = new G.Px(12, 8).stamp(x + 1, 2, ['....C..', '.33223.', '3332k2C', '.333321', 'C.4.4..']).contour(); for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) if (q.get(i, j) !== '.' && i > 0) px.set(i, j, q.get(i, j)); } },
    /* a ribbon on the tip, for luck */
    { x: 21, y: 0, w: 12, h: 9, n: 8, ms: 150, draw(px, f, o) { px.flag(2, 3, 8, 3, f, 8, ['pqrsS', 'lmnoO', 'DFFHO', 'yzABB'][kind(o)]); } }
  ] });

  /* The kiln: a tall hive of clay, coil upon coil, cracked and mended. Fire goes in at the bottom, pots went in through the hole above it, which is walled up while they burn; what has come out stands beside it. */
  const POTS = { jar: ['..tJJt..', '..aaaa..', '..JttW..', '.JJttWV.', 'eJJtttWV', 'EeEeEeEd', 'JeJtJtWV', 'JJttttWV', '.JttWWV.', '..tWWV..'], jug: ['.nooml...', '.kkkkm...', '.nonml.m.', 'nOonmml.m', 'oOnnmml.m', 'nonnmmlm.', 'nnnmmml..', '.nmmll...', '..mll....'], bowl: ['eJJJJJtW', 'aVVVVVVa', 'JJttttWV', '.JtttWV.', '..tWWV..'], cup: ['HHFFD', 'aaaaa', 'HFFDD', 'HFFDf', '.FDD.'] };
  const potted = (px, x, y, id) => { const r = POTS[id], w = Math.max(...r.map(l => l.length)); return px.blit(new G.Px(w + 2, r.length + 2).stamp(1, 1, r).contour(), x - 1, y - r.length); };       // y: the row it stands on
  const HIVE = [4.8, 5.2, 4.2, 4, 4, 4.6].concat(dome(16.8, 43, 2.5).map(w => Math.max(w, 5.2)));
  /* The hole through which the pots went in, walled up while they burn; one sees the glow through its peepholes. */
  function wicket(px, f) {
    maw(px, 13, 50, 11, 13, ['e', 'J', 'W', 'V']); for (let y = 38; y <= 50; y++) for (let x = 13; x < 24; x++) if (px.get(x, y) === 'k') { const r = Math.floor((y - 38) / 3), u = x + r % 2 * 2; px.set(x, y, (y - 38) % 3 === 2 || u % 5 === 4 ? 'V' : y < 40 ? 'W' : hash(Math.floor(u / 5), r, 8) < 0.3 ? 'W' : 't'); }
    [[15, 44], [20, 41], [18, 48]].forEach(([x, y], i) => { px.rect(x, y, 2, 2, f === undefined ? 'a' : 'q').rect(x, y, 2, 1, f === undefined ? 'k' : 'uvxxvu'[(f + i * 2) % 6]); }); return px;
  }
  G.defBuild('kiln', { sw: 48, sh: 76, line: false, snow: false, lights: [[18, 65, 2.3]], smoke: [18, 17], draw(px, o) {
    const n = kind(o), cold = o.season === 3, q = new G.Px(48, 76); let x, y;
    round(q, 18.5, 24, HIVE, 'aVWWttJJe', 0.14, 41 + n, 6).rect(15, 24, 8, 2, 'k').rect(14, 24, 1, 2, 'J').rect(15, 26, 8, 1, 'W');
    [[[8, 44], [9, 45], [9, 46], [10, 47], [10, 48]], [[27, 35], [26, 36], [27, 37], [27, 38]], [[30, 55], [29, 56], [30, 57], [30, 58], [29, 59]]][n % 3].forEach(([a, b]) => q.set(a, b, 'V').set(a - 1, b, B.LIT[q.get(a - 1, b)] || 't'));                    // it has cracked, and been mended
    if (n > 1) q.rect(26, 50, 6, 5, 't').rect(26, 50, 6, 1, 'J').rect(26, 50, 1, 4, 'J').rect(27, 54, 5, 1, 'V').set(31, 50, 'W');
    wicket(q); q.rubble(2, 69, 35, 73, 44 + n); maw(q, 12, 73, 13, 14, '2345'); px.blit(q.contour(), 0, 0);
    for (x = 13; x < 24; x++) { const h = 1 + Math.round(5 * Math.sin((x - 12) / 12 * Math.PI) * (0.6 + 0.4 * hash(x, 5, 9))); px.shade(x, 57 - h + Math.round(Math.abs(x - 18.5) * 0.25), 1, h); }           // soot over the fire
    for (x = 14; x < 23; x++) px.shade(x, 27, 1, 1 + Math.round(hash(x, 4, 9) * 3)); if (o.state !== 9) px.glow(18, 73, o.night ? 8 : 5).coals(12, 72, 13, 0);
    /* a board on two stones, and what has come out so far */
    q.clear().stamp(35, 70, ['.222.', '23334', '33344', '.444.']).rect(42, 70, 4, 4, '3').rect(42, 70, 3, 1, '2').rect(45, 71, 1, 3, '5').rect(33, 67, 14, 3, 'c').rect(33, 67, 14, 1, 'e').rect(33, 69, 14, 1, 'a'); px.blit(q.contour(), 0, 0);
    const row = [['jar', 'cup'], ['bowl', 'cup'], ['jug', 'cup'], ['jar', 'bowl']][n]; potted(px, 34, 67, row[0]); if (n === 1) { potted(px, 34, 64, 'bowl'); potted(px, 34, 61, 'bowl'); } potted(px, n === 3 ? 39 : 42, 67, row[1]);
    q.clear(); [[2, 70], [7, 70], [4, 66]].forEach(([a, b]) => q.stamp(a, b + 1, LOGEND)); px.blit(q.contour(), -1, -1);
    if (cold) { for (x = 34; x < 47; x++) if (px.get(x, 66) === '.' || 'ak'.includes(px.get(x, 66))) px.set(x, 66, 'w').set(x, 67, 'O'); for (x = 3; x < 6; x++) px.set(x, 65, 'w'); for (y = 44; y < 68; y++) for (x = 1; x < 8; x++) if (px.get(x, y) !== '.' && px.get(x - 1, y) === '.' && y > 50 && y < 64) px.set(x, y, hash(x, y, 3) < 0.7 ? 'w' : 'O'); }
    grass(px, o, 10, 75, 2); grass(px, o, 28, 75, 0); grass(px, o, 44, 75, 1);
  }, parts: [
    { hot: 1, x: 11, y: 58, w: 15, h: 17, n: 8, ms: 120, draw(px, f) { px.fire(4, 14, 8, 4, f, 8, 2).coals(1, 14, 13, f); } },
    { x: 10, y: 56, w: 17, h: 19, n: 8, ms: 85, when: 'use', draw(px, f) { px.fire(3, 16, 11, 14, f, 8, 5).coals(2, 16, 13, f); } },
    { x: 13, y: 40, w: 11, h: 11, n: 6, ms: 180, when: 'use', draw(px, f) { const q = wicket(new G.Px(28, 54), f); for (let y = 40; y < 51; y++) for (let x = 13; x < 24; x++) if ('uvxq'.includes(q.get(x, y))) px.set(x - 13, y - 40, q.get(x, y)); } },
    /* flames that come out at the top, and the hot air when it is only cooling down */
    { x: 10, y: 6, w: 18, h: 20, n: 8, ms: 90, when: 'use', draw(px, f) { px.fire(5, 19, 8, 13, f, 8, 3); } },
    { hot: 1, x: 10, y: 6, w: 18, h: 19, n: 10, ms: 190, when: q => !q.use, draw(px, f) { px.steam(6, 18, 12, f, 10, 1).steam(10, 18, 14, f, 10, 2); } }
  ] });

  /* The loom: threads hang from a beam, pulled straight by clay rings, and the cloth grows from the top down. As long as somebody weaves, the shuttle flies, row after row is added, and then the cloth is wound up a little:
     its pattern repeats every eight rows, so that nobody can say where the loop begins. */
  const WEAVE = ['EEEEEEEE', 'rrrrrrrr', 'EEEEEEEE', 'EEmEEEmE', 'EmxmEmxm', 'EEmEEEmE', 'EEEEEEEE', 'mmmmmmmm'], DYED = [{}, { r: 'v', m: 'q', x: 'E' }, { r: 'F', m: 'z', x: 'x' }, { r: 'n', m: 'c', x: 'v' }];
  /* Cloth and threads, 25 wide, from y0 to y1; edge: the row where the cloth ends for now, n: how many rows have been woven. */
  function web(px, x, y0, edge, y1, n, k) {
    for (let y = y0; y <= y1; y++) for (let i = 0; i < 25; i++) {
      if (y > edge) { px.set(x + i, y, i % 2 ? 'b' : i > 18 ? 'd' : 'e'); continue; }
      let c = WEAVE[(((n - (edge - y)) % 8) + 8) % 8][i % 8]; c = DYED[k][c] || c; const fold = i > 20 || i % 9 === 7; px.set(x + i, y, y === edge ? 'E' : fold ? { E: 'e', r: 'q', m: 'l', x: 'v', v: 'u', q: 'p', F: 'D', z: 'y', n: 'm', c: 'b' }[c] || c : c);
    }
    return px;
  }
  const RING = ['.JJt.', 'JtttW', 'JtkWV', 'tWWWV', '.VVV.'];
  function rings(px, f) { for (let i = 0; i < 5; i++) { const s = Math.round(0.9 * Math.sin(TAU * f / 12 + i * 1.3)); px.rect(3 + i * 5, 0, 1, 2, 'e').set(4 + i * 5, 0, 'c'); px.blit(new G.Px(7, 7).stamp(1, 1, RING).contour(), i * 5 + s, 1 + i % 2); } }
  G.defBuild('loom', { sw: 48, sh: 48, line: false, snow: false, draw(px, o) {
    const n = kind(o), cold = o.season === 3, q = new G.Px(48, 48); let x;
    upright(q, 9, 7, 40, 2, 'cba'); upright(q, 34, 7, 40, 2, 'cba'); q.rect(9, 36, 27, 2, 'b').rect(9, 36, 27, 1, 'c'); px.blit(q.contour(), 0, 0);
    q.clear(); web(q, 10, 10, 21, 35, 5, n); px.blit(q.contour(), 0, 0); px.shade(10, 10, 25, 2);
    core(px, 9, 35, 28, 10, 12, rings);
    q.clear(); upright(q, 4, 3, 45, 3); upright(q, 38, 3, 45, 3); [[2, 45], [36, 45]].forEach(([a, b]) => q.rect(a, b - 1, 7, 3, 'c').rect(a, b - 1, 7, 1, 'e').rect(a, b + 1, 7, 1, 'a')); px.blit(q.contour(), 0, 0);
    /* the beam with the finished cloth around it, the rod that lifts every other thread */
    q.clear(); for (x = 9; x < 36; x++) { const c = [1, 0, 3, 7][(x >> 1) % 4], w = WEAVE[c][x % 8], m = DYED[n][w] || w; q.set(x, 3, 'E').set(x, 4, m).set(x, 5, x % 6 < 3 ? 'E' : 'e').set(x, 6, m).set(x, 7, 'e').set(x, 8, 'c'); } pole(q, 1, 8, 4, o); q.rect(36, 4, 9, 1, 'e').rect(36, 5, 9, 1, 'd').rect(36, 6, 9, 1, 'c').rect(36, 7, 9, 1, 'b').rect(44, 4, 1, 4, 'c'); if (cold) q.rect(1, 3, 44, 1, 'w').rect(2, 2, 6, 1, 'w').rect(37, 3, 8, 1, 'w'); px.blit(q.contour(), 0, 0);
    q.clear().rect(3, 28, 39, 1, 'E').rect(3, 29, 39, 1, 'd').rect(3, 30, 39, 1, 'b').set(3, 29, 'E'); px.blit(q.contour(), 0, 0);
    /* yarn in a basket, a stool */
    q.clear().stamp(36, 36, ['...rs......', '..rrsq.oO..', '..qrqEEonn.', '..EeEeEmnn.', 'eEedeedeedc', 'dbdbdbdbdbb', 'edcedcedcdb', 'dbdbdbdbdba', '.dcdcdcdcb.', '..bbbbbbb..'].map(l => l.replace(/[rsqonOm]/g, c => ({ 0: c, 1: { r: 'v', s: 'x', q: 'u', o: 'r', O: 's', n: 'q', m: 'p' }[c], 2: { r: 'F', s: 'H', q: 'D', o: 'A', O: 'B', n: 'z', m: 'y' }[c], 3: { r: 'n', s: 'o', q: 'm', o: 'v', O: 'x', n: 'u', m: 't' }[c] })[n]))); px.blit(q.contour(), 0, 0);
    grass(px, o, 6, 47, 2); grass(px, o, 33, 47, 1);
  }, parts: [
    { x: 9, y: 35, w: 28, h: 10, n: 12, ms: 210, draw(px, f) { rings(px, f); } },
    { x: 10, y: 10, w: 25, h: 19, n: 10, ms: 720, when: 'use', draw(px, f, o) { const n = Math.min(f, 7), up = [0, 0, 0, 0, 0, 0, 0, 0, 3, 6][f], edge = 17 + n - up - 10; web(px, 0, 0, edge, 18, n, kind(o)).shade(0, 0, 25, 2); } },
    /* the shuttle flies through between the threads, and back */
    { x: 5, y: 22, w: 37, h: 10, n: 12, ms: 120, when: 'use', draw(px, f, o) {
      const x = [0, 6, 17, 25, 28, 28, 28, 22, 11, 3, 0, 0][f], y = f < 6 ? 0 : 1, c = [['r', 'q'], ['v', 'u'], ['A', 'z'], ['o', 'n']][kind(o)]; for (let i = 5; i < 30; i++) px.set(i, 3 + (i + y) % 2, 'E').set(i, 7 - (i + y) % 2, 'c'); px.rect(5, 4, 25, 2, 'a');
      px.blit(new G.Px(11, 5).stamp(1, 1, ['..eEEEe..', 'eE' + c[0] + c[0] + c[1] + c[0] + c[1] + 'ed', '..dcccb..']).contour(), x - 1, 2);
    } }
  ] });

  /* The potter's wheel: the foot turns the heavy disk below, the axle the small one above, and between two hands a pot comes up. One in four pots is not the pot it was meant to be, and becomes clay again. */
  const RISE = [[2, 3.5, 4.5, 4.5], [2.5, 3.5, 4, 4.5, 4.5], [3, 3, 3.5, 3.5, 4, 4, 4], [3, 2.6, 2.6, 3, 3, 3.4, 3.4, 3.6, 3.6], [3.4, 2.6, 2.6, 3, 3.6, 4, 4, 3.6, 3, 3], [3.6, 2.6, 2.4, 3, 4.2, 5, 5, 4.6, 3.8, 3, 3]], TURN = [0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 5, 4, 2, 0];
  function thrown(px, x, foot, i, f) { const r = RISE[i]; round(px, x, foot - r.length + 1, r, 'aVWtJe'); const w = Math.floor(r[0]) - 1; if (i > 1) px.rect(x - w, foot - r.length + 1, 2 * w + 1, 1, 'V'); if (f !== undefined) for (let j = 2; j < r.length; j += 3) px.set(x - Math.floor(r[j]) + 1 + (f + j) % 3, foot - r.length + 1 + j, 'E'); return px; }
  /* The two disks. turn: the dark marks on their rims go around with it. */
  function disks(px, turn) {
    const disk = (cy, rx, ry, thick, ramp) => { for (let y = Math.ceil(cy - ry); y <= cy + ry + thick; y++) for (let x = Math.ceil(13 - rx); x <= 13 + rx; x++) { const u = (x - 13) / rx, e = ry * Math.sqrt(Math.max(0, 1 - u * u)), top = Math.abs(y - cy) <= e; if (!top && !(y > cy && y <= cy + e + thick)) continue; if (top) { const d = Math.hypot(u, (y - cy) / ry); px.set(x, y, d > 0.82 ? (u < 0.2 ? ramp[0] : ramp[1]) : d > 0.5 && d < 0.62 ? ramp[2] : ramp[1]); } else { const a = Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI * 6 + turn * 6; px.set(x, y, (a % 1 + 1) % 1 < 0.3 ? ramp[4] : u < -0.3 ? ramp[2] : ramp[3]); } } };
    disk(29, 11, 3.4, 3, '12345'); px.rect(12, 18, 3, 9, 'c').rect(12, 18, 1, 9, 'd').rect(14, 18, 1, 9, 'b'); disk(17, 7, 2.2, 2, 'Eedcb'); return px;
  }
  G.defBuild('potters_wheel', { sw: 32, sh: 37, line: false, snow: false, draw(px, o) {
    const n = kind(o), q = new G.Px(32, 37);
    px.shadeOval(14, 33, 12, 2.6); disks(q, 0); px.blit(q.contour(), 0, 0); round(px, 13, 14, [2, 2.6, 3, 3], 'aVWtJe');
    q.clear().rect(22, 27, 9, 2, 'd').rect(22, 27, 9, 1, 'e').rect(23, 29, 2, 6, 'c').rect(28, 29, 2, 6, 'b'); px.blit(q.contour(), 0, 0); potted(px, 23, 27, n % 2 ? 'cup' : 'bowl'); q.clear().stamp(1, 30, ['.tJt..', 'tJJtW.', 'tttWWV', '.WWVV.']); px.blit(q.contour(), 0, 0);
    if (o.season === 3) for (let x = 2; x < 25; x++) if (px.get(x, 26) !== '.' && x < 10) px.set(x, 27, 'w');
    grass(px, o, 5, 36, 2); grass(px, o, 26, 36, 1);
  }, parts: [
    { x: 0, y: 0, w: 27, h: 37, n: 6, ms: 70, when: 'use', fast: true, draw(px, f) { disks(px, f / 6 / 3).contour(); for (let y = 0; y < 37; y++) for (let x = 0; x < 27; x++) if (x > 21 || x < 8 && y > 28) px.set(x, y, '.'); } },
    { x: 5, y: 2, w: 17, h: 18, n: 14, ms: 330, when: 'use', draw(px, f) { const q = new G.Px(17, 18); thrown(q, 8, 15, TURN[f], f); px.blit(q.contour(), 0, 0); } },
    /* wet clay shines, and dries slowly */
    { x: 5, y: 2, w: 17, h: 18, n: 16, ms: 170, when: q => !q.use, draw(px, f, o) { const i = kind(o) === 3 ? 4 : 5, r = RISE[i], y = 16 - r.length + f, q = new G.Px(17, 18); thrown(q, 8, 15, i); px.blit(q.contour(), 0, 0); if (f && r[f]) px.set(9 - Math.floor(r[f]), y, 'X').set(10 - Math.floor(r[f]), y, 'E'); } }
  ] });

  /* The smelter: a shaft of field stones with a throat of clay bound in rope, charcoal and ore going in at the top, metal running out at the bottom into a mold of sand, and a bellows as large as a calf. */
  const SHAFT = Array.from({ length: 58 }, (_, j) => j < 4 ? 10.6 - (j > 2 ? 0.8 : 0) : j < 24 ? 9.2 + (j - 4) * 0.05 : 10.2 + 4.8 * Math.pow((j - 24) / 33, 1.3)), METAL = ['JtW', 'JtW', 'xvd', '234'];
  /* The hide between the two boards of the bellows, open from 0 to 5, and the handle on top of it. */
  function bellows(px, open, handle) {
    for (let x = 0; x < 17; x++) { const h = 3 + Math.round((5 + open) * x / 16), top = 20 - Math.round(h * 0.72); for (let y = top; y < top + h + 3; y++) px.set(x + 1, y, y === top ? 'e' : y === top + 1 ? 'c' : y === top + h + 1 ? 'd' : y === top + h + 2 ? 'b' : (x + 1) % 4 === 0 ? 'V' : x % 4 === 0 ? 't' : 'W'); }
    const y = 20 - Math.round((8 + open) * 0.72); if (handle) px.rect(13, y - 3, 2, 3, 'c').set(13, y - 3, 'd').rect(9, y - 5, 9, 2, 'c').rect(9, y - 5, 9, 1, 'e').set(17, y - 4, 'b'); return px;
  }
  G.defBuild('smelter', { sw: 48, sh: 78, line: false, snow: false, lights: [[17, 68, 2.4], [17, 16, 1.6]], smoke: [17, 14], draw(px, o) {
    const n = kind(o), cold = o.season === 3, q = new G.Px(48, 78); let x, y;
    q.rubble(1, 40, 33, 75, 61 + n); for (y = 18; y < 76; y++) for (x = 0; x < 48; x++) { const w = SHAFT[y - 18], s = (x - 16.5) / w; if (Math.abs(x - 16.5) > w) q.set(x, y, '.'); else if (y > 39) { if (s > 0.42) q.shadeAt(x, y); if (s > 0.86) q.set(x, y, 'I'); } }
    round(q, 16.5, 18, SHAFT.slice(0, 24), 'aVWttJJe', 0.2, 62 + n, 7).rect(9, 18, 16, 2, 'k').rect(8, 18, 1, 2, 'J').rect(9, 20, 15, 1, 'W'); [[12, 24], [13, 25], [13, 26], [21, 29], [20, 30], [21, 31]].forEach(([a, b]) => q.set(a, b, 'V'));
    for (x = 5; x < 29; x++) { const s = Math.abs(x - 16.5) / 11.4; if (s > 1) continue; const m = 38 + Math.round(1.6 * Math.sqrt(1 - s * s)); for (let j = 0; j < 4; j++) q.set(x, m + j, j === 3 ? 'a' : (x + j) % 3 === 0 ? 'c' : x > 22 ? 'd' : j ? 'e' : 'E'); }                                             // rope around the joint
    maw(q, 11, 75, 12, 13, '2345'); px.blit(q.contour(), 0, 0); if (o.state !== 9) px.glow(17, 74, o.night ? 9 : 6); if (o.state !== 9) for (y = 68; y < 76; y++) for (x = 11; x < 23; x++) if (Math.abs(x - 16.5) < 4 + (y - 67) * 0.4) px.set(x, y, y < 70 ? 'q' : y < 72 ? 'r' : 'u');
    /* ore and charcoal, ingots */
    q.clear().stamp(1, 67, ['..4I.5I..', '.5kI4kIk.', '5I4kI5kI4', 'eEeEeEeed', 'dbdbdbdbb', 'edcedcdcb', 'bdbdbdbdb', '.dcdcdcb.', '..bbbbb..']); px.blit(q.contour(), 0, 0);
    /* the frame of the bellows and its pipe */
    q.clear().rect(27, 71, 19, 2, 'c').rect(27, 71, 19, 1, 'e').rect(28, 73, 3, 3, 'c').rect(42, 73, 3, 3, 'c').rect(43, 58, 2, 14, 'c').rect(43, 58, 1, 14, 'd').rect(43, 57, 2, 1, 'e').rect(24, 66, 5, 3, 't').rect(24, 66, 5, 1, 'J').rect(24, 68, 5, 1, 'V'); px.blit(q.contour(), 0, 0);
    q.clear(); bellows(q, 0); px.blit(q.contour(), 27, 48);
    q.clear().rect(21, 73, 13, 4, 'T').rect(21, 73, 13, 1, 'R').rect(21, 76, 13, 1, '@'); [22, 28].forEach(a => q.rect(a, 74, 5, 2, METAL[n][1]).rect(a, 74, 4, 1, METAL[n][0]).set(a + 4, 75, METAL[n][2])); px.blit(q.contour(), 0, 0);
    if (cold) { for (x = 28; x < 46; x++) if (px.get(x, 70) === '.' ) px.set(x, 70, 'w'); for (y = 50; y < 72; y++) for (x = 0; x < 5; x++) if (px.get(x, y) !== '.' && px.get(x - 1, y) === '.' && y < 68) px.set(x, y, 'w'); }
    grass(px, o, 4, 77, 2); grass(px, o, 36, 77, 0);
  }, parts: [
    { hot: 1, x: 10, y: 62, w: 14, h: 14, n: 8, ms: 130, draw(px, f) { px.fire(3, 12, 8, 5, f, 8, 6).coals(1, 12, 12, f); } },
    { x: 9, y: 58, w: 16, h: 18, n: 8, ms: 80, when: 'use', draw(px, f) { px.fire(2, 16, 12, 13, f, 8, 7).rect(5, 15, 6, 2, 'X').rect(6, 13, 4, 2, 'x').coals(2, 16, 12, f); } },
    { x: 6, y: 0, w: 22, h: 21, n: 8, ms: 85, when: 'use', draw(px, f) { px.fire(3, 20, 15, 17, f, 8, 4); } },
    { hot: 1, x: 8, y: 2, w: 18, h: 18, n: 12, ms: 170, when: q => !q.use, draw(px, f) { px.coals(3, 17, 12, f).smoke(8, 15, f, 12, { puffs: 4, high: 13, far: 4, size: 2, tones: '234' }); } },
    { x: 27, y: 44, w: 21, h: 27, when: q => !q.use, draw(px) { const q = new G.Px(21, 27); bellows(q, 0, true); px.blit(q.contour(), 0, 4); } },
    { x: 27, y: 44, w: 21, h: 27, n: 10, ms: 110, when: 'use', draw(px, f) { const q = new G.Px(21, 27); bellows(q, [0, 0, 1, 2, 4, 5, 5, 3, 1, 0][f], true); px.blit(q.contour(), 0, 4); } },
    /* the heat shows between the stones */
    { x: 5, y: 42, w: 24, h: 20, n: 8, ms: 180, when: 'use', draw(px, f) { [[7, 13], [14, 12], [3, 17], [19, 16]].forEach(([a, b], i) => { const l = Math.sin(TAU * f / 8 + i * 2); px.rect(a, b, 2, 1, l > 0.3 ? 'v' : l > -0.5 ? 'u' : 'r').set(a + 2, b, 'r').set(a - 1, b, 'q').set(a + 3, b + 1, 'q'); }); } },
    /* metal runs into the molds, sets, and is taken away */
    { x: 14, y: 70, w: 21, h: 8, n: 12, ms: 260, when: 'use', draw(px, f, o) { const m = METAL[kind(o)], hot = ['Xxv', 'xvu', 'vur', m][f < 7 ? 0 : f < 8 ? 1 : f < 10 ? 2 : 3]; if (f < 7) px.line(4, 4, 8, 5, 'X').line(4, 5, 8, 6, 'x'); [0, 1].forEach(i => { const w = Math.max(0, Math.min(5, f - i * 2)); if (w) px.rect(8 + i * 6, 4, w, 2, hot[1]).rect(8 + i * 6, 4, w, 1, hot[0]); if (w > 4) px.set(12 + i * 6, 5, hot[2]); }); } }
  ] });

  /* The lamp: state 0 a lantern on a wooden post, state 1 an electric one on a post of cast iron. The light hangs in the same place in both, and at night the moths come to it. */
  const GLOBE = { on: ['.xXXx.', 'xXwwXx', 'XwwwwX', 'xXwwXx', '.vXXv.'], off: ['.OOoo.', 'OwOoon', 'OOoonn', 'oooonm', '.nnnm.'] };
  function swinging(px, f, night) { const s = [0, 0, 1, 1, 0, 0, -1, -1][f], q = new G.Px(11, 15); q.set(5, 1, '4').stamp(2 + s, 2, ['..4I...', '.I33I..', '.44445.', '4333345', ...(night ? ['IxXXxI.', 'IXwwXI.', 'IXwwxI.', 'IvxxvI.'] : ['I1oonI.', 'IOoonI.', 'IoonnI.', 'InnmmI.']), '4333445', '.45555.']); px.blit(q.contour(), 0, 0); }
  G.defBuild('lamp', { sw: 26, sh: 48, line: false, snow: false, lights: [[18, 15, 3.2]], draw(px, o) {
    const n = kind(o), cold = o.season === 3, q = new G.Px(26, 48);
    if (o.state) {
      q.rect(7, 10, 2, 30, '4').rect(7, 10, 1, 30, '2').rect(6, 38, 4, 3, '3').rect(6, 38, 1, 3, '1').rect(9, 38, 1, 3, '5').stamp(4, 41, ['.23345.', '2333455', '2344455', '1233345', '2334455']).rect(6, 24, 4, 2, '3').rect(6, 24, 1, 2, '1').rect(9, 24, 1, 2, '5');
      [[7, 9], [7, 8], [7, 7], [8, 6], [8, 5], [9, 4], [10, 4], [11, 3], [12, 3], [13, 3], [14, 3], [15, 4], [16, 4], [17, 5], [17, 6], [18, 7]].forEach(([a, b]) => q.set(a, b, '2').set(a, b + 1, '4')); q.stamp(9, 8, ['.34.', '3..4', '4..4', '.44.']).rect(6, 7, 1, 2, '3');
      q.stamp(13, 8, ['...23....', '..23345..', '.2333455.', '222334445']); if (cold) q.rect(15, 7, 5, 1, 'w').rect(14, 8, 7, 1, 'w').rect(11, 2, 4, 1, 'w'); px.blit(q.contour(), 0, 0); q.clear().stamp(14, 12, GLOBE[o.night ? 'on' : 'off']); px.blit(o.night ? q : q.contour(), 0, 0);
    } else {
      upright(q, 6, 5, 45, 3); pole(q, 3, 21, 7, o); q.line(9, 18, 15, 12, 'd').line(9, 19, 16, 12, 'c').line(9, 20, 16, 13, 'a'); lash(q, 5, 7, 5, 4); [[2, 45], [6, 46], [9, 45]].forEach(([a, b]) => q.stamp(a, b - 3, ['.22.', '2233', '2334', '.44.'])); px.blit(q.contour(), 0, 0);
      if (n === 1) { q.clear().stamp(9, 28, ['hi.i', '.ghi', 'hh.g']); [22, 27, 33, 38].forEach((y, i) => q.stamp(5 + i % 2, y, i % 2 ? ['.hi', 'ihg', 'gh.'] : ['ih.', 'ghi', '.g.'])); if (!cold) px.blit(q, 0, 0); }          // ivy
      if (n === 2) { q.clear().stamp(1, 38, ['.rq', 'rsr', 'qrq']); if (o.season < 2) px.blit(q, 0, 0); }
      core(px, 13, 9, 11, 15, 8, (p, f) => swinging(p, f, o.night));
    }
    grass(px, o, 12, 47, 2); grass(px, o, 3, 47, 1);
  }, parts: [
    { x: 13, y: 9, w: 11, h: 15, n: 8, ms: 230, draw(px, f, o) { if (!o.state) swinging(px, f, o.night); } },
    { x: 4, y: 2, w: 22, h: 26, n: 16, ms: 110, when: 'night', draw(px, f) { [[14, 13, 8, 6, 0], [14, 13, 6, 8, 2.1], [14, 13, 9, 4, 4.2]].forEach(([a, b, u, v, p], i) => { const t = TAU * f / 16 * (i === 1 ? -1 : 1) + p, x = Math.round(a + u * Math.cos(t)), y = Math.round(b + v * Math.sin(t + i * 0.7)); px.set(x, y, i ? 'X' : 'w'); if ((f + i) % 2) px.set(x + 1, y - 1, 'E').set(x - 1, y - 1, 'E'); else px.set(x + 1, y, 'e').set(x - 1, y, 'e'); }); } },
    /* a bird on the electric one, by day */
    { x: 9, y: -5, w: 9, h: 9, n: 14, ms: 240, when: q => !q.night && q.season !== 3, draw(px, f, o) { if (!o.state || kind(o) > 1) return; bird(px, 0, 0, f === 5 || f === 6 || f === 9); } }
  ] });

  /* The fish trap: a wicker funnel in the shallows, tied to two stakes. It brings its own patch of water with rings on it. In front of its mouth a fish thinks about it, round after round. */
  const pond = (x, y) => (x - 16) * (x - 16) / 210 + (y - 19) * (y - 19) / 56 <= 1, SWIM = [['..mm..m', '.mnnnmm', 'mknnnm.', '.mnnnmm', '..mm..m']];
  function trap(px) {
    for (let i = 0; i < 20; i++) { const r = 6.4 - i * 0.24, cy = 15.5 + i * 0.1, hoop = i % 5 === 4; for (let y = Math.ceil(cy - r); y <= cy + r; y++) { const s = (y - cy) / r, up = (y + (i >> 1)) % 2; px.set(9 + i, y, hoop ? (s < -0.4 ? 'E' : s < 0.45 ? 'e' : 'c') : s < -0.5 ? (up ? 'E' : 'd') : s < 0.4 ? (up ? 'e' : 'c') : up ? 'c' : 'b'); } }
    for (let y = 9; y <= 22; y++) for (let x = 4; x < 15; x++) { const d = Math.hypot((x - 9) / 4.2, (y - 15.5) / 6.9), a = Math.atan2(y - 15.5, (x - 9) * 1.6); if (d > 1) continue; px.set(x, y, d > 0.78 ? (a < -0.4 || Math.abs(a) > 2.2 ? 'E' : a > 1 ? 'c' : 'e') : d < 0.26 ? 'k' : ((a / TAU * 9) % 1 + 1) % 1 < 0.3 ? 'b' : 'a'); }
    return px.rect(28, 15, 2, 5, 'd').rect(28, 15, 2, 1, 'E').set(30, 16, 'c').set(30, 17, 'c').set(30, 18, 'c');
  }
  G.defBuild('fish_trap', { sw: 34, sh: 30, line: false, snow: false, draw(px, o) {
    const cold = o.season === 3, q = new G.Px(34, 30); for (let y = 0; y < 30; y++) for (let x = 0; x < 34; x++) if (pond(x, y)) px.set(x, y, pond(x, y - 2) && pond(x - 1, y - 1) ? 'n' : 'o');
    px.water(0, 0, 34, 30, 0, 8, { inside: (x, y) => pond(x, y - 1) && pond(x, y + 1) && pond(x - 1, y) && pond(x + 1, y), deep: 0, seed: 3, tones: 'mmnoO' }).shadeOval(20, 22, 11, 3);
    upright(q, 15, 2, 18, 2); q.rect(14, 7, 4, 1, 'E').rect(14, 8, 4, 1, 'd'); px.blit(q.contour(), 0, 0); q.clear(); trap(q); px.blit(q.contour(), 0, 0); q.clear(); upright(q, 25, 6, 25, 2); q.rect(24, 13, 4, 1, 'E').rect(24, 14, 4, 1, 'd').rect(24, 15, 4, 1, 'E'); px.blit(q.contour(), 0, 0); px.line(18, 7, 24, 12, 'e');
    for (let x = 6; x < 30; x++) { const y = x < 12 ? 22 : 21; if (!'no'.includes(px.get(x, y - 1))) px.set(x, y, x % 5 ? 'O' : 'o'); } px.rect(23, 26, 6, 1, 'O').set(22, 25, 'O'); if (cold) px.rect(15, 1, 2, 1, 'w').rect(25, 5, 2, 1, 'w').rect(11, 9, 12, 1, 'w').rect(1, 18, 3, 2, 'w').rect(2, 20, 3, 1, 'O');
  }, parts: [
    { x: 0, y: 8, w: 34, h: 22, n: 10, ms: 190, draw(px, f) { [[12, 17, 0], [28, 13, 0.5], [6, 11, 0.3]].forEach(([a, b, p]) => { const t = (f / 10 + p) % 1, r = 2 + t * 6; if (t > 0.86) return; for (let i = 0; i < 40; i++) { const u = TAU * i / 40, x = Math.round(a + r * Math.cos(u)), y = Math.round(b + r * 0.36 * Math.sin(u)); if (pond(x, y + 8) && pond(x, y + 10) && y > 5 && !(x > 4 && x < 30 && y < 14) && (t < 0.5 || i % 5 < 3)) px.set(x, y, t < 0.4 ? 'O' : 'o'); } }); } },
    { x: 0, y: 11, w: 12, h: 10, n: 16, ms: 170, draw(px, f) { const t = TAU * f / 16, x = Math.round(3 + 2.4 * Math.cos(t)), y = Math.round(3 + 1.6 * Math.sin(t)), q = new G.Px(9, 7).stamp(1, 1, Math.sin(t) > 0 ? SWIM[0] : SWIM[0].map(l => l.split('').reverse().join(''))); if (f % 4 > 1) q.swap({ n: 'm', m: 'l' }); px.blit(q.swap({ n: 'm', m: 'l' }), x - 1, y - 1); } },
    /* caught: a splash, and a tail that does not agree */
    { x: 2, y: 2, w: 14, h: 18, n: 8, ms: 110, when: 'use', draw(px, f) { px.sparks(7, 15, f, { many: 9, wide: 3, high: 3, fall: 4 }).swap({ X: 'w', x: 'O', v: 'O', u: 'o' }); const q = new G.Px(14, 18).stamp(4 + [0, 1, 0, -1][f % 4], 8 + (f % 4 === 1 ? -1 : 0), ['.oo..', 'oOo.o', '.onno', '..nnn', '..onm']); px.blit(q.contour(), 0, 0); } }
  ] });

  /* The water channel: a ditch between field stones, dug by hand. The water comes out from under a slab, is held back by a small gate, and spreads into a hollow with cresses in it. People step over it. */
  const CX0 = 8, CX1 = 47;
  function stream(px, o, f) { px.water(CX0 + 2, 10, CX1 - CX0 - 4, 8, f, 12, { seed: 7, deep: 2, tones: o.season === 3 ? 'lmmno' : 'lmnoO' }); return px.falling(35, 11, 17, 3, f, 6).rect(38, 16, 2, 2, f % 2 ? 'w' : 'O').set(40, 15 + f % 3, 'w').set(41, 17 - f % 2, 'O'); }
  G.defBuild('water_channel', { sw: 58, sh: 28, line: false, snow: false, draw(px, o) {
    const k = kind(o), cold = o.season === 3, q = new G.Px(58, 28); let x, y;
    for (x = 40; x < 57; x++) for (y = 3; y < 26; y++) { const d = Math.hypot((x - 46) / 10, (y - 14.5) / 10.5) + (B.noise(x / 3, y / 3, k + 5) - 0.5) * 0.2; if (d < 1) q.set(x, y, d > 0.86 ? '@' : d > 0.7 ? 'T' : d > 0.62 ? '@' : 'n'); } q.contour(); px.blit(q, 0, 0); px.water(40, 8, 14, 13, 0, 12, { inside: (a, b) => px.get(a, b) === 'n', deep: 0, seed: 9 });
    q.clear().rect(CX0, 8, CX1 - CX0 - 6, 12, 'a'); stream(q, o, 0); px.blit(q, 0, 0);
    /* the bank on the far side shows its face, the near one only its back */
    [[3, 7, 11], [18, 6, 12]].forEach(([y0, h, s], n) => { q.clear(); for (let u = CX0 - 1, i = 0; u < CX1 - 7; i++) { const w = 6 + Math.floor(hash(i, n, s + k) * 4), t = hash(i, n, s + 1), up = t < 0.3 ? 1 : 0; for (let b = 0; b < h; b++) for (let a = 0; a < w && u + a < CX1 - 5; a++) { if ((b === 0 || b === h - 1) && (a === 0 || a === w - 1)) continue; const l = a / w + b / h; q.set(u + a, y0 - up + b, a === w - 1 || b === h - 1 ? '5' : l < 0.4 ? '1' : l < 0.85 ? '2' : l < 1.3 ? '3' : '4'); }
      if (cold) q.rect(u + 1, y0 - up, w - 2, 2, 'w').rect(u + 1, y0 - up + 1, w - 3, 1, 'O'); else if (t > 0.55) q.stamp(u + 1, y0 - up, ['ihh.', '.hhg', '..g.']); u += w; } px.blit(q.contour(), 0, 0); });
    q.clear().rect(1, 4, 9, 18, '3'); for (y = 4; y < 22; y++) for (x = 1; x < 10; x++) { const l = x / 9 + (y - 4) / 12; q.set(x, y, (y === 4 || y === 21) && (x === 1 || x === 9) ? '.' : x === 9 || y > 19 ? '5' : y < 6 ? '1' : l < 0.7 ? '2' : l < 1.4 ? '3' : '4'); } q.line(4, 8, 6, 14, '5').set(5, 8, '1').rect(8, 11, 2, 6, 'l'); if (cold) q.rect(2, 4, 7, 2, 'w').rect(2, 6, 5, 1, 'O'); px.blit(q.contour(), 0, 0);
    /* the gate */
    q.clear(); upright(q, 32, 1, 11, 3); upright(q, 32, 15, 23, 3); q.rect(33, 7, 2, 10, 'd').rect(33, 7, 1, 10, 'e').rect(34, 7, 1, 10, 'c').rect(31, 3, 6, 2, 'e').rect(31, 4, 6, 1, 'c'); if (cold) q.rect(31, 2, 6, 1, 'w'); px.blit(q.contour(), 0, 0);
    if (!cold) [[43, 9], [50, 12], [47, 18], [41, 19]].forEach(([a, b], i) => px.stamp(a, b, i % 2 ? ['hi', 'gh'] : ['.i.', 'ihi', '.g.'])); grass(px, o, 15 + k * 3, 27, 0); grass(px, o, 28, 27, 2); grass(px, o, 54, 26, 1); grass(px, o, 44, 5, 2);
  }, parts: [
    { x: 9, y: 10, w: 35, h: 8, n: 12, ms: 110, draw(px, f, o) { const q = new G.Px(58, 28); stream(q, o, f); for (let y = 0; y < 8; y++) for (let x = 0; x < 35; x++) if (x < 22 || x > 26) px.set(x, y, q.get(x + 9, y + 10)); } },
    /* light on the hollow, and a leaf that has come all the way */
    { x: 38, y: 7, w: 18, h: 16, n: 14, ms: 180, draw(px, f, o) { const a = TAU * f / 14, x = Math.round(8 + 4 * Math.cos(a)), y = Math.round(7 + 2.6 * Math.sin(a)); px.set(x, y, o.season === 2 ? 'u' : 'i').set(x + 1, y, o.season === 2 ? 't' : 'h').set(x + (f % 4 > 1 ? 1 : 0), y - 1, o.season === 2 ? 'v' : 'j'); for (let i = 0; i < 3; i++) if ((f + i * 5) % 14 < 6) px.rect(5 + i * 3, 4 + i * 3, 2 + (f + i * 5) % 3, 1, 'O'); } }
  ] });

  /* The standing stones: a gateway of three great slabs, others in a ring around it, and a flat one in front on which there is always something somebody has left there. Lichen in two colors grows on them, slower than people. */
  /* A slab between a left and a right edge, each given as x positions spread evenly from its top to its foot. facets: where the light breaks. */
  function slab(q, y0, y1, left, right, seed, o) {
    const at = (l, t) => { const f = t * (l.length - 1), i = Math.min(l.length - 2, Math.floor(f)); return l[i] + (l[i + 1] - l[i]) * (f - i); };
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0), a = Math.round(at(left, t) + (B.noise(y / 4, 1, seed) - 0.5) * 1.4), b = Math.round(at(right, t) + (B.noise(y / 5, 2, seed) - 0.5) * 1.4);
      for (let x = a; x <= b; x++) { const u = (x - a) / (b - a) + (B.noise(x / 5, y / 7, seed + 2) - 0.5) * 0.3, d = y - y0; q.set(x, y, x === b ? '5' : d < 1 ? (u < 0.7 ? 'w' : '2') : d < 2 && u < 0.6 ? '1' : u < 0.17 ? '1' : u < 0.48 ? '2' : u < 0.76 ? '3' : '4'); }
    }
    for (let i = 0; i < 8; i++) {                                               // chips, and lichen in patches
      const x = Math.round(Math.min(...left) + 1 + hash(i, 1, seed) * (Math.max(...right) - Math.min(...left) - 3)), y = Math.round(y0 + 3 + hash(i, 2, seed) * (y1 - y0 - 8)), old = c => c !== '.' && c !== '5'; if (!old(q.get(x, y)) || !old(q.get(x + 2, y + 1))) continue;
      if (i < 4) q.set(x, y, '4').set(x + 1, y + 1, '4').set(x, y + 1, '1'); else if (y1 - y0 > 24 || i < 6) (i % 2 ? [[0, 0, 'e'], [1, 0, 'e'], [2, 1, 'd'], [0, 1, 'v'], [1, 1, 'e'], [1, 2, 'd']] : [[0, 0, 'M'], [1, 0, 'N'], [2, 0, 'N'], [1, 1, 'M'], [2, 1, 'N'], [3, 1, 'N'], [2, 2, 'N']]).forEach(([u, v, c]) => { if (old(q.get(x + u, y + v))) q.set(x + u, y + v, c); });
    }
    if (o.season === 3) for (let x = 0; x < q.w; x++) for (let y = Math.max(0, y0 - 3); y < y0 + 6; y++) if (q.get(x, y) !== '.') { const d = 2 + Math.round(B.noise(x / 4, 3, seed) * 2); for (let j = -1; j < d; j++) q.set(x, y + j, j === d - 1 ? 'O' : 'w'); break; }
    for (let x = Math.min(...left) | 0; x <= Math.max(...right); x++) { const h = Math.round(B.noise(x / 2.4, 5, seed) * 7 - 1); for (let j = 0; j < h; j++) if (q.get(x, y1 - j) !== '.') q.set(x, y1 - j, j > h - 2 ? 'i' : j > 1 ? 'h' : 'g'); }
    return q;
  }
  const SPIRAL = ['..444..', '.4..14.', '4..4.14', '4.41414', '4..4414', '.4..14.', '..444..'], GIFTS = [['.C.x..A.', 'CxCvxABA', '.CgxgAg.', '..ghgg..'], ['..rs.Yv.', '.rrqvxvu', 'eJtJtJtW', '.tWWWWV.'], ['.xXx.rs.', 'xvxvrrqq', '.vdvsrtr', '.dcdrqtq'], ['..g..x..', '.ghg.v..', 'ghrhgU..', '.grg.UZ.']];
  const RAVEN = [['.....55....', '....5kII44.', '...55II....', '..5I5II....', '.5I5II.....', '5IIII......', 'I..4.4.....'], ['.....55....', '..445Ik....', '....5II5...', '....5I55I..', '.....5IIII.', '......IIII5', '.....4.4..I'], ['....554....', '...5kI44...', '...55I.44..', '..5I5II....', '.5I5II.....', '5IIII......', 'I..4.4.....']];
  G.defBuild('standing_stones', { sw: 78, sh: 76, line: false, snow: false, lights: [[39, 58, 1.3]], draw(px, o) {
    const n = kind(o), q = new G.Px(78, 76), lay = () => { px.blit(q.contour(), 0, 0); q.clear(); }, foot = (a, b, y) => { grass(px, o, a, y); grass(px, o, b, y); };
    slab(q, 24, 44, [16, 14, 14], [22, 24, 24], 3, o).shade(10, 20, 20, 30); q.dim = null; lay(); slab(q, 22, 44, [55, 53, 53], [61, 63, 64], 4, o).shade(48, 18, 20, 30); q.dim = null; lay();
    slab(q, 25, 57, [6, 4, 3, 3], [11, 13, 14, 15], 5, o).line(9, 32, 7, 39, '4').line(10, 32, 8, 39, '1'); lay(); foot(4, 14, 58); slab(q, 22, 58, [68, 65, 64, 63], [72, 74, 75, 75], 6, o).line(70, 30, 72, 37, '5'); lay(); foot(65, 74, 59);
    slab(q, 14, 61, [21, 20, 20, 19], [31, 32, 32, 34], 7, o); if (n % 2) q.stamp(22, 32, SPIRAL); else q.stamp(21, 31, ['4..4.....', '.44.4....', '..44.....', '..444444.', '...4111.4', '...4..4..', '...4..4..']); lay();
    slab(q, 14, 61, [46, 45, 45, 44], [56, 57, 58, 59], 8, o).line(50, 24, 48, 31, '4').line(48, 31, 51, 37, '4').line(51, 24, 49, 31, '1'); lay(); px.shade(19, 17, 41, 5); foot(21, 33, 62); foot(46, 58, 62);
    /* the stone on top: one sees a little of its upper side */
    for (let y = 3; y < 18; y++) { const a = 13 + Math.round((y < 5 ? 5 - y : y > 14 ? (y - 14) * 0.8 : 0) + B.noise(y / 3, 1, 9) * 1.4), b = 65 - Math.round((y < 5 ? 6 - y : y > 14 ? (y - 14) * 1.2 : 0) + B.noise(y / 3, 2, 9) * 1.4); for (let x = a; x <= b; x++) { const u = B.noise(x / 8, y / 5, 10), top = y < 8; q.set(x, y, x === b || y === 17 ? '5' : top ? (u < 0.4 && y > 4 ? '2' : x > 58 ? '2' : '1') : y === 8 ? '3' : x < a + 2 ? '2' : u < 0.34 ? '3' : u < 0.72 || x < 34 ? (y < 13 ? '2' : '3') : x > 56 ? '4' : '3'); } }
    q.line(38, 9, 41, 14, '5').line(39, 9, 42, 14, '1').line(41, 14, 40, 16, '5'); [[20, 5], [21, 5], [20, 6], [21, 6], [22, 6], [51, 12], [52, 12], [52, 13], [53, 13]].forEach(([a, b], i) => q.set(a, b, i % 3 ? 'e' : 'v')); [[27, 12], [28, 12], [28, 13], [29, 13], [30, 13], [29, 14]].forEach(([a, b], i) => q.set(a, b, i % 2 ? 'M' : 'N'));
    if (o.season === 3) for (let x = 14; x < 65; x++) { const d = 4 + Math.round(B.noise(x / 6, 3, 12) * 2.4); for (let j = -1; j < d; j++) if (j > 1 || q.get(x, 4) !== '.') q.set(x, 3 + j, j === d - 1 ? 'O' : 'w'); } else [[45, 3], [46, 3], [47, 3], [48, 3], [44, 4], [45, 4], [46, 4], [47, 4], [48, 4], [49, 4], [45, 5], [47, 5], [48, 5], [48, 6], [45, 6], [48, 7]].forEach(([a, b], i) => q.set(a, b, i < 4 ? 'i' : i < 10 ? 'h' : 'g')); lay();
    /* the flat stone and what lies on it */
    q.rect(29, 66, 4, 5, '4').rect(46, 66, 4, 5, '5'); lay(); for (let y = 61; y < 68; y++) { const a = 25 + (y === 61 ? 2 : y === 67 ? 1 : 0), b = 53 - (y === 61 ? 1 : y === 67 ? 2 : 0); for (let x = a; x <= b; x++) q.set(x, y, y < 64 ? (B.noise(x / 5, y / 2, 13) < 0.36 ? '2' : '1') : y === 64 ? '3' : x > 46 || y === 67 ? '5' : '4'); } if (o.season === 3) q.rect(26, 60, 26, 2, 'w').rect(25, 62, 10, 1, 'w'); lay();
    px.blit(new G.Px(10, 6).stamp(1, 1, GIFTS[o.season]).contour(), 31, 57); if (o.night) px.rect(43, 59, 3, 1, 'E').set(44, 58, 'x').set(44, 57, 'v'); foot(27, 51, 72);
    slab(q, 47, 72, [9, 7, 6], [15, 18, 19], 14, o).line(12, 52, 11, 58, '4'); lay(); foot(7, 19, 73); slab(q, 55, 72, [62, 61, 60], [68, 71, 72], 15, o).line(66, 60, 68, 64, '5'); lay(); foot(61, 72, 73);
  }, parts: [
    /* somebody has tied a cord around a stone, and their wishes to the cord */
    { x: 5, y: 50, w: 22, h: 18, n: 10, ms: 170, draw(px, f) {
      const q = new G.Px(22, 18), sag = x => 3 + Math.round(2 * Math.sin((x - 2) / 13 * Math.PI)); [[4, 'r', 'q', 0, 7], [8, 'w', '2', 0.3, 9], [12, 'x', 'v', 0.55, 7], [15, 'n', 'm', 0.8, 6]].forEach(([x, a, b, p, h]) => { for (let j = 0; j < h; j++) { const s = Math.round(j / h * (1.4 + 1.5 * Math.sin(TAU * (f / 10 + p) - j / 4))); q.set(x + s, sag(x) + 1 + j, a).set(x + 1 + s, sag(x) + 1 + j, b); } });
      q.contour(); for (let x = 2; x < 17; x++) q.set(x, sag(x), 'E').set(x, sag(x) + 1, x % 3 ? 'd' : 'c'); px.blit(q, 0, 0);
    } },
    { x: 24, y: -5, w: 14, h: 10, n: 20, ms: 220, when: q => !q.night, draw(px, f) { px.blit(new G.Px(13, 9).stamp(1, 1, RAVEN[f < 7 ? 0 : f < 9 ? 2 : f < 11 ? 0 : f < 17 ? 1 : 0]).contour(), 0, 0); } },
    { x: 34, y: 42, w: 18, h: 20, n: 12, ms: 150, when: 'use', draw(px, f) { px.fire(7, 18, 5, 5, f, 12, 3).smoke(9, 14, f, 12, { puffs: 5, high: 13, far: 5, size: 1.8, tones: 'w12' }); } },
    /* a small light at night, and in summer those that fly */
    { x: 20, y: 44, w: 40, h: 22, n: 14, ms: 170, when: 'night', draw(px, f, o) { px.set(24, 14, 'x').set(24, 13, f % 3 ? 'v' : 'X').set(24, 12, f % 4 ? 'u' : 'v').set(23, 14, 'v').set(25, 14, 'v').rect(23, 15, 3, 1, 'E'); if (o.season === 1) for (let i = 0; i < 6; i++) { const t = (f / 14 + i * 0.37) % 1; if (t < 0.55) px.set(3 + i * 6 + Math.round(2 * Math.sin(TAU * t + i)), 5 + (i * 7) % 13 - Math.round(t * 4), t > 0.15 && t < 0.4 ? 'j' : 'i'); } } }
  ] });

  /* The pen: a fence with sheep and a goat in it. In a world with animals of its own nobody sees these painted ones (js/65-builds-herds.js): there the pen is a small pasture. */
  G.defBuild('pen', { sw: 68, sh: 58, line: false, snow: false, draw(px, o) {
    const P = G._.paddock, put = (k, x, y, l) => { const a = G._.beastPic && G._.beastPic(k, Object.assign({ dir: 2, frame: 0, pose: 'stand', coat: {}, bred: 1 }, l)); if (a) { px.shadeOval(x + 1, y, 9, 2).blit(a.px, x - a.ax, y - a.ay); } };
    if (!P) return; px.w = P.size(4, 3).w; px.h = P.size(4, 3).h; px.d = new Array(px.w * px.h).fill('.'); px.blit(P.back(4, 3, o), 0, 0); put('sheep', 22, 37, { coat: { base: 'white', spots: 'none' } }); put('goat', 50, 38, { dir: 3 }); put('sheep', 38, 47, { pose: 'graze', v: 1, coat: { base: 'white', spots: 'face' } }); px.blit(P.front(4, 3, o), 0, 0);
  } });

  /* The model for all workshops (design/ART.md): open in front, so that one sees who works there and at what. Coals always glow; the fire only blazes, the bellows only breathe and sparks only fly while somebody is at work. */
  var ANVIL = ['..111111112..', '2211222222233', '.443333333334', '...44333345..', '.....23345...', '.....23345...', '...22333445..', '..2233334445.', '..edddddddc..', '..bcdccbcba..', '..55455555I..', '..bcdccbcba..', '..bcdcbbcba..', '...bcccbba...'];
  var ON_THE_WALL = [[14, 41, ['3.3', '4.4', '.3.', '3.4', '3.4', '4.5', '4.5']], [19, 41, ['3334', '4445', '.cb.', '.cb.', '.cb.', '.b..']], [25, 41, ['.3.', '3.4', '3.4', '4.5']]];
  G.defBuild('forge', { sw: 60, sh: 76, line: false, snow: false, lights: [[42, 50, 2.8]], smoke: [42, 3], draw: function (px, o) {
    var B = G._.brush, n = kind(o), winter = o.season === 3, ramp = B.RAMP[['slate', 'tile', 'slate', 'shingle'][n]], q = new G.Px(60, 76), x, y, i;
    /* inside: a wall of dark stone, a floor of beaten earth, tools on the wall */
    px.stones(6, 34, 52, 55, 4, 71, '5IIkk').rect(6, 34, 47, 5, 'k').rect(5, 56, 48, 16, '@'); for (y = 60; y < 72; y++) for (x = 5; x < 53; x++) if (B.noise(x / 7, y / 2, 72) > 1.05 - y / 100) px.set(x, y, 'T');
    px.rect(13, 40, 17, 1, 'b'); ON_THE_WALL.forEach(function (t) { px.stamp(t[0], t[1], t[2]); });
    /* the hearth, its hood, the arch with the firewood */
    for (y = 32; y < 42; y++) { var l = 40 - Math.round((y - 32) * 0.7), r = 45 + Math.round((y - 32) * 0.7); px.rect(l, y, r - l + 1, 1, '5').set(l, y, '3').set(l + 1, y, '4').set(r, y, 'I').set(r - 1, y, 'I'); } px.rect(32, 42, 21, 2, '5').rect(32, 42, 14, 1, '3').rect(32, 43, 21, 1, 'I');
    px.rect(34, 44, 17, 9, 'k').stones(32, 54, 52, 67, 4, 73, '345Ik').rect(31, 53, 22, 1, '2').rect(31, 54, 22, 1, '4');
    for (y = 59; y < 68; y++) { i = y === 59 ? 2 : y === 60 ? 3 : 4; px.rect(42 - i, y, 2 * i + 1, 1, 'k'); } px.rect(39, 64, 7, 2, 'b').rect(39, 64, 7, 1, 'c').rect(40, 62, 5, 2, 'a').rect(40, 62, 5, 1, 'b').rect(38, 66, 9, 2, 'a').rect(38, 66, 9, 1, 'b');
    if (o.state !== 9) px.glow(42, 50, 7).coals(35, 51, 15, 0);
    px.shadeOval(16, 71, 9, 1.6).blit(new G.Px(15, 16).stamp(1, 1, ANVIL).contour(), 9, 56);
    /* posts on stone feet, the beam, braces */
    [4, 51].forEach(function (u) { for (y = 33; y <= 71; y++) q.set(u, y, 'd').set(u + 1, y, 'c').set(u + 2, y, 'b'); q.rect(u - 1, 69, 5, 4, '3').rect(u - 1, 69, 5, 1, '1').rect(u + 3, 70, 1, 3, '4').rect(u - 1, 72, 5, 1, '4'); });
    for (i = 0; i < 9; i++) q.set(7 + i, 43 - i, 'd').set(7 + i, 44 - i, 'c').set(7 + i, 45 - i, 'a').set(50 - i, 43 - i, 'c').set(50 - i, 44 - i, 'b').set(50 - i, 45 - i, 'a');
    q.rect(3, 32, 52, 1, 'a').rect(3, 33, 52, 1, 'd').rect(3, 34, 52, 1, 'c').rect(3, 35, 52, 1, 'a');
    /* the roof, a chimney with its shadow, moss */
    function L(y) { return 5 - Math.round((y - 9) * 4 / 21); } function R(y) { return 53 + Math.round((y - 9) * 4 / 21); } function roof(x, y) { return x >= L(y) && x <= R(y); }
    q.tiles(1, 9, 57, 29, roof, ramp, 74); for (x = 5; x <= 53; x++) q.set(x, 9, ramp[x % 6 ? 4 : 2]).set(x, 10, ramp[x % 6 ? 3 : 1]); for (y = 11; y <= 29; y++) q.set(L(y), y, ramp[5]).set(R(y), y, ramp[1]);
    if (winter) q.snowed(1, 9, 57, 29, roof, 5 + n); else [[3, 28], [4, 28], [5, 28], [6, 28], [3, 27], [4, 27], [9, 24], [10, 24], [11, 24], [10, 23], [14, 28], [15, 28], [16, 28], [17, 28], [15, 27], [30, 28], [31, 28], [32, 28], [7, 20], [8, 20]].forEach(function (a, k) { q.set(a[0], a[1], k % 4 ? 'h' : 'i').set(a[0], a[1] + 1, 'g'); });
    q.rect(1, 30, 57, 1, winter ? '1' : 'c').rect(1, 31, 57, 1, 'a'); for (y = 11; y <= 19; y++) for (x = 47; x < 47 + (19 - y) / 2; x++) q.shadeAt(x, y);
    q.stones(38, 5, 46, 16, 3, 75); for (y = 5; y <= 16; y++) q.set(45, y, '4').set(46, y, '5'); q.rect(37, 3, 11, 2, '2').rect(37, 3, 11, 1, winter ? 'w' : '1').rect(46, 3, 2, 2, '4').rect(39, 3, 7, 1, 'I');
    px.blit(q.contour(), 0, 0);
  }, parts: [
    { hot: 1, x: 35, y: 41, w: 15, h: 13, n: 8, ms: 110, draw: function (px, f) { px.fire(3, 11, 9, 4, f, 8, 2).coals(0, 11, 15, f); } },
    { x: 34, y: 38, w: 17, h: 16, n: 8, ms: 80, when: 'use', draw: function (px, f) { px.fire(1, 13, 15, 11, f, 8, 1).coals(1, 14, 15, f); } },
    /* the bellows beside the hearth */
    { x: 24, y: 54, w: 11, h: 12, n: 10, ms: 100, when: 'use', draw: function (px, f) { var h = [0, 0, 1, 2, 3, 4, 4, 3, 2, 1][f]; px.rect(1, 9, 8, 1, 'c').rect(1, 10, 8, 1, 'b'); for (var y = 8; y > 4 - h + 2; y--) px.rect(2, y, 6, 1, y % 2 ? 'W' : 'V'); px.rect(1, 6 - h, 8, 1, 'e').rect(1, 7 - h, 8, 1, 'c').rect(9, 8, 2, 1, '4').contour(); } },
    { x: 8, y: 44, w: 18, h: 20, n: 14, ms: 75, when: 'use', draw: function (px, f) { px.sparks(7, 13, f, { many: 12, wide: 5, high: 3, fall: 6 }); } },
    /* a horseshoe on the beam that swings in the draft */
    { x: 26, y: 33, w: 5, h: 6, n: 8, ms: 230, draw: function (px, f) { px.set(2, 0, 'I').stamp([1, 1, 1, 2, 2, 2, 1, 1][f] - 1, 1, ['3.4', '3.4', '4.5', '.4.']); } }
  ] });
})();
