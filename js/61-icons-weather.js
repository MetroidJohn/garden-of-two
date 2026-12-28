/* Small signs for the weather there was none for: a storm, a blizzard, fog, heat and wind. js/21-climate.js, js/73-weather-view.js. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const TAU = Math.PI * 2, LIT = G._.brush.LIT;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });

  /* ---- a flash lights up the cloud from inside, and another one */
  const CLOUD = [
    '................',
    '......3333......',
    '...3332233444...',
    '..332233334444..',
    '.33223333344445.',
    '.32333334444455.',
    '.43333344444555.',
    '.44444444555555.',
    '..555555555II5..'
  ], BOLT = ['..xX..', '.xXx..', 'xXXXx.', '..Xxv.', '.Xxv..', '.xv...', '.v....'], FLASH = [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 1, 0, 0, 0, 0];
  live('ui_storm', 18, 90, function (px, f) { px.stamp(0, 0, CLOUD); if (FLASH[f]) { px.d = px.d.map((c, i) => c === '.' ? c : i >> 4 > 3 || FLASH[f] > 1 ? LIT[LIT[c]] || c : LIT[c] || c); px.stamp(5, 8, BOLT); } return px; },
    (px, f) => { for (let i = 0; i < 5; i++) { const t = (f * 2 + i * 5) % 9, x = [2, 4, 10, 12, 14][i] - (t >> 2), y = 9 + t; if (y < 15 && '.ktV'.includes(px.get(x, y))) px.set(x, y, 'o').set(x - (t % 2 ? 1 : 0), y + 1, y < 14 ? 'n' : '.'); } });

  /* ---- snow that flies sideways */
  live('ui_blizzard', 12, 90, px => px.stamp(0, 0, [
    '................',
    '.....www..ww....',
    '...wwwwwwwwww1..',
    '..wwwwwwwwwww11.',
    '..wwww1wwww1112.',
    '...11111111112..',
    '....2222222.....'
  ]), (px, f) => {
    [[8, 5, 4], [10, 4, 7], [12, 6, 5], [14, 4, 8]].forEach(([y, n, k]) => { const x = 16 - Math.round((f + k) % 12 * 1.9); for (let i = 0; i < n; i++) if (x + i > 0 && x + i < 15) px.set(x + i, y, i > n - 2 ? 'o' : i > 1 ? 'O' : 'w'); if (x > 0 && x < 15) px.set(x, y + 1, y < 14 ? 'w' : '.').set(x + 1, y - 1, 'w'); });
    for (let i = 0; i < 6; i++) { const t = (f / 12 * 18 + i * 3) % 18, x = Math.round(16 - t), y = 7 + (i * 5) % 8 + Math.round(t / 7); if (x > 0 && x < 15 && y < 15) px.set(x, y, 'w'); }
  });

  /* ---- a fir that comes and goes in the mist */
  live('ui_fog', 16, 140, px => px.stamp(4, 1, ['...Mg...', '...Ng...', '..MNgf..', '..Mggf..', '...Ng...', '..MNgf..', '.MNNggf.', '..MNgf..', '.MNNggf.', 'MNNgggff', 'NNNggfff', '...cb...', '...cb...']),
    (px, f) => { [[4, 11, 0, 2], [8, 12, 5, 2], [12, 13, 10, 1]].forEach(([y, n, k, x]) => { const a = x + Math.round(Math.sin((f + k) / 16 * TAU) * 1.7); [[0, 1, n - 2, 'w'], [1, 0, n, '1'], [2, 2, n - 3, '2']].forEach(([j, o, w, c]) => { for (let i = 0; i < w; i++) { const X = a + o + i; if (X > 0 && X < 15 && y + j < 15) px.set(X, y + j, c); } }); }); });

  /* ---- the air trembles under the sun */
  live('ui_heat', 12, 110, function (px, f) {
    for (let y = 1; y < 10; y++) for (let x = 2; x < 14; x++) { const u = x - 7.5, v = y - 4.6, d = Math.hypot(u, v); if (d < 3.9) px.set(x, y, d > 3.1 ? 'v' : u + v < -2.2 ? 'w' : u + v < 0 ? 'X' : u + v < 3 ? 'x' : 'v'); } return px;
  }, (px, f) => {
    [2, 7, 12].forEach(x => { for (let y = 10; y < 15; y++) { const s = [0, 1, 1, 0][(y + Math.floor(f / 1.5)) % 4]; px.set(x + s - 1, y, y < 12 ? 'S' : 's').set(x + s, y, y < 12 ? 's' : y < 14 ? 'r' : 'q'); } });
    [[7, 0, 0], [3, 1, 1], [12, 1, 2], [2, 5, 3], [13, 5, 4], [3, 8, 5], [12, 8, 6]].forEach(([x, y, k]) => { if ((f + k * 2) % 12 < 9) px.set(x, y, (f + k) % 6 < 3 ? 'x' : 'v').set(x + Math.sign(x - 7.5) * (y === 0 ? 0 : 1), y + (y < 4 ? -1 : y > 6 ? 1 : 0), (f + k) % 6 < 3 ? 'v' : 'u'); });
  });

  /* ---- three gusts that curl, and a leaf they carry */
  const GUST = [
    [[1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 4], [10, 3], [10, 2], [9, 1], [8, 1], [7, 2], [7, 3]],
    [[1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8], [11, 8], [12, 8], [13, 7], [14, 6], [14, 5], [13, 4], [12, 5]],
    [[2, 11], [3, 11], [4, 11], [5, 11], [6, 11], [7, 11], [8, 11], [9, 11], [10, 12], [10, 13], [9, 14], [8, 14], [7, 13]]
  ];
  G.defIcon('ui_wind', Array(16).fill('.'.repeat(16)), { n: 16, ms: 90, over(px, f) {
    GUST.forEach((l, k) => { const on = l.map((q, i) => { const t = (i - f + k * 5 + 32) % 16; return !f || t > 3 ? t : -1; }); l.forEach(([x, y], i) => { if (on[i] >= 0 && y === l[0][1]) px.set(x, y + 1, k === 1 ? 'n' : '3'); }); l.forEach(([x, y], i) => { if (on[i] >= 0) px.set(x, y, k === 1 ? 'O' : 'w'); }); });
    const t = f / 16, x = Math.round(2 + t * 12), y = Math.round(9.6 + Math.sin(t * TAU * 1.5) * 1.6 + (t > 0.6 ? (t - 0.6) * 4 : 0)), a = f % 4 < 2 ? 1 : 0; if (x < 14) px.set(x, y, 'i').set(x + 1, y - a, 'h').set(x - 1 + a, y + a, 'j').set(x + 1, y + 1 - a, 'g');
  } });
})();
