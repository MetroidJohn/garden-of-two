/* Garden of Two — buildings for animals: a stable with two half doors for looking out of, a hay barn that is fuller in autumn than in spring, a trough, and the fence of a pasture, which can be
   of any size because it grows with the herd. A pen that has real animals in it is drawn as such a pasture, in two pictures: what is behind them (G._.paddock.back) and the fence in front.
   js/79-herds-view.js puts the animals in between. The pen of js/65-builds-2.js is made of the same two pictures. */
(function () {
  'use strict';
  const B = G._.brush, hash = G.hash, kind = o => Math.max(0, Math.min(3, Math.floor(o.v * 4)));
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.']], DRY = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  /* A tuft of grass; x, y: the middle of its lowest row. */
  function grass(px, o, x, y, n) { const m = DRY[o.season], t = TUFTS[(n === undefined ? Math.abs(x + y) : n) % 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); return px; }
  /* One thing on its own sheet, with its line, laid over the picture. x, y, w, h: the part of the picture it lies in, which is quicker than a sheet as large as all of it; the numbers in draw stay the same. */
  const S = G.Px.prototype;
  function lay(px, draw, x, y, w, h) {
    const q = new G.Px(w || px.w, h || px.h); if (w) { q.set = (a, b, c) => S.set.call(q, Math.round(a) - x, Math.round(b) - y, c); q.get = (a, b) => S.get.call(q, a - x, b - y); }
    draw(q); return px.blit(q.contour(), x || 0, y || 0);
  }
  const beam = (q, x, y, w, h, t) => { t = t || 'edcb'; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.set(x + i, y + j, j === 0 ? t[hash((x + i) >> 2, y, 3) < 0.25 ? 1 : 0] : j === h - 1 ? t[3] : t[hash((x + i) >> 2, y + j, 4) < 0.2 ? 2 : j === 1 ? 1 : 2]); return q; };
  const stud = (q, x, y0, y1, w, t) => { t = t || 'dcb'; for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) q.set(x + i, y, i === 0 ? t[0] : i === w - 1 ? t[2] : hash(x + i, y >> 2, 5) < 0.18 ? t[2] : t[1]); return q; };
  /* Hay: calm and golden where the sun lies on it, in layers as it was brought in, stalks where it turns into shade. top(x): how high it lies there. */
  function hay(q, x0, x1, y1, top, seed) {
    for (let x = x0; x <= x1; x++) {
      const t = Math.round(top(x)), rise = top(x + 2) - top(x - 2), side = (x - x0) / Math.max(1, x1 - x0);
      for (let y = t; y <= y1; y++) {
        const d = y - t, lay = (d + 1.6 * Math.sin(x / 6 + seed) + B.noise(x / 7, 1, seed) * 3) / 9, w = lay - Math.floor(lay), s = hash((x + (y >> 1)) >> 1, y, seed);
        const l = 0.8 - Math.min(0.2, d / 90) - side * 0.2 + (rise < -0.5 ? 0.1 : rise > 0.5 ? -0.2 : 0) + (B.noise(x / 5, y / 2.2, seed) - 0.5) * 0.4 + (d > 5 && w > 0.86 ? -0.34 : w < 0.2 ? 0.1 : 0) - (y > y1 - 2 ? 0.16 : 0);
        q.set(x, y, d === 0 ? (s < 0.6 ? 'X' : 'x') : l > 0.7 ? 'x' : l > 0.46 ? (s < 0.16 ? 'x' : 'e') : l > 0.26 ? (s < 0.14 ? 'e' : 'd') : l > 0.1 ? (s < 0.14 ? 'd' : 'c') : 'b');
      }
    }
    for (let i = 0; i < (x1 - x0) * 0.6; i++) { const x = x0 + 1 + Math.floor(hash(i, 1, seed) * (x1 - x0 - 3)), y = Math.round(top(x)) + 1 + Math.floor(hash(i, 2, seed) * (y1 - top(x) - 2)), s = hash(i, 3, seed) < 0.5; if (q.get(x, y) !== '.' && y < y1 - 1) q.line(x, y, x + 3, y + (s ? 1 : -1), i % 3 ? 'X' : 'c'); }
    return q;
  }
  const wisps = (q, x, y, w, seed) => { for (let i = 0; i < w; i++) { const r = hash(i, 1, seed); if (r < 0.5) q.set(x + i, y, r < 0.2 ? 'x' : r < 0.36 ? 'e' : 'd'); if (hash(i, 3, seed) < 0.22) q.set(x + i, y - 1, 'e'); } return q; };

  const BIRD = [['...cc.', '...ckv', '..cEE.', 'ccdEE.', 'd.cE..', '..u.u.'], ['......', '......', 'd.ccc.', 'cddckc', '.cEEcv', '..u.u.'], ['.cc...', 'vkc...', '.EEc..', '.EEdcc', '..Ec.d', '.u.u..']], bird = (px, x, y, i) => px.blit(new G.Px(8, 8).stamp(1, 1, BIRD[i]).contour(), x, y);

  /* ================================================================ stable: a long room under a deep roof, a loft for the hay, two doors that open in halves. Where somebody looks out: G._.stableDoors, in pixels of the picture */
  G._.stableDoors = [[17, 66], [60, 66]];
  const FORK = ['4.4.4', '3.3.3', '3.3.3', '34343', '.343.', '..e..', '..d..', '..d..', '..e..', '..d..', '..d..', '..d..', '..e..', '..d..', '..d..', '..d..', '..d..', '..e..', '..d..', '..d..', '..d..', '..b..'], PAIL = ['.4...4.', '4.....4', '3nonnm4', '3222344', '.33344.', '.23344.', '..344..'];
  /* The outer line of the little gable over the loft, and of the whole roof. */
  const loftY = x => 8 + Math.abs(x - 38.5) * 0.86, eaveL = y => 5 - Math.round((y - 8) * 4 / 34), eaveR = y => 72 + Math.round((y - 8) * 4 / 34);
  G.defBuild('stable', { sw: 78, sh: 90, line: false, snow: false, lights: [[38, 57, 2], [17, 58, 1.4]], draw(px, o) {
    const n = kind(o), night = o.night, cold = o.season === 3, straw = n % 2 === 0, ramp = straw ? B.RAMP.straw : B.RAMP[n === 1 ? 'shingle' : 'moss'], main = (x, y) => x >= eaveL(y) && x <= eaveR(y); let x, y;
    /* the wall: boards between posts on a low wall of field stones */
    lay(px, q => {
      q.planks(4, 42, 70, 36, { size: 5, ramp: ['bcde', 'abcd', 'bcde', 'aVWt'][n], seed: 11 }).rubble(4, 77, 73, 87, 12 + n); [3, 27, 47, 72].forEach(u => stud(q, u, 42, 87, 3)); beam(q, 3, 72, 72, 3);
      G._.stableDoors.forEach(([c, y0], i) => {                                  // a warm dark room behind each door; its upper half stands open to the side
        q.rect(c - 10, 45, 21, 43, 'c').rect(c - 10, 45, 21, 1, 'e').rect(c - 10, 45, 1, 43, 'd').rect(c + 10, 46, 1, 42, 'b').rect(c - 8, 47, 17, y0 - 46, night ? 'V' : 'a').rect(c - 8, 47, 17, 4, 'k').rect(c - 8, 51, 2, y0 - 50, night ? 'a' : 'k'); if (night) q.rect(c + 2, 52, 4, 5, 'v').rect(c + 3, 53, 2, 3, 'X').glow(c + 3, 55, 9); hay(q, c - 8, c + 8, y0, u => y0 - 4 + Math.abs(u - c) * 0.2 - i, 14 + i);
        const a = i ? c + 11 : c - 16; q.planks(a, 46, 6, 20, { size: 3, ramp: 'bcde', seed: 15 }).rect(a, 49, 6, 1, 'b').rect(a, 61, 6, 1, 'b').rect(i ? a : a + 5, 46, 1, 20, 'b').rect(i ? a + 5 : a, 46, 1, 20, 'e');
        q.planks(c - 8, y0 + 1, 17, 20, { size: 4, ramp: 'bcde', seed: 16 + i }).rect(c - 8, y0 + 1, 17, 2, 'E').rect(c - 8, y0 + 3, 17, 1, 'b').rect(c - 8, y0 + 18, 17, 2, 'd').rect(c - 8, y0 + 20, 17, 1, 'b'); for (let u = 0; u < 14; u++) q.set(c - 7 + u, y0 + 17 - u, 'e').set(c - 6 + u, y0 + 17 - u, 'd').set(c - 5 + u, y0 + 17 - u, 'b'); q.rect(c - 8, y0 + 6, 5, 1, '4').rect(c - 8, y0 + 14, 5, 1, '4').rect(c + 5, y0 + 9, 3, 2, '3').set(c + 5, y0 + 9, '1');
      });
    });
    px.shade(4, 42, 70, 4);
    /* between the doors: a horseshoe, a rack with hay, a fork, a pail */
    lay(px, q => { hay(q, 31, 45, 70, u => 63 - 2.4 * Math.sin((u - 30) / 16 * Math.PI) - hash(u, 4, 17) * 1.4, 18); for (x = 31; x < 47; x += 3) q.rect(x, 63, 1, 8, 'c'); beam(q, 30, 70, 17, 2); beam(q, 30, 63, 17, 2, 'edbb'); }, 28, 56, 22, 18);
    lay(px, q => { q.stamp(36, 48, ['.3.4.', '3...4', '3...4', '2...4', '.3.4.'].reverse()).stamp(31, 80, PAIL); }, 29, 46, 16, 43); lay(px, q => q.stamp(44, 66, FORK), 42, 64, 10, 26);
    /* the roof, its loft standing forward */
    lay(px, q => {
      if (straw) q.thatch(1, 8, 76, 42, main, 19, ramp); else q.tiles(1, 8, 76, 42, main, ramp, 19); for (y = 8; y <= 42; y++) if (main(eaveL(y), y)) q.set(eaveL(y), y, ramp[5]).set(eaveR(y), y, ramp[1]).set(eaveR(y) - 1, y, ramp[2]); if (cold) q.snowed(1, 8, 76, 42, main, 20 + n);
      beam(q, 4, 6, 70, 3, 'edcb'); if (cold) q.rect(4, 5, 70, 2, 'w'); if (!straw || !cold) q.rect(1, 43, 76, 1, 'a'); if (!straw) q.rect(1, 42, 76, 1, cold ? '1' : 'd');
      for (y = 10; y < 40; y++) for (x = 50; x < 62; x++) if (x < 51 + (40 - y) * 0.3 && y > loftY(x) - 3 && main(x, y)) q.shadeAt(x, y);
    });
    lay(px, q => {
      for (y = 12; y < 41; y++) for (x = 26; x < 52; x++) if (y > loftY(x) + 2) q.set(x, y, (x - 26) % 4 === 3 ? 'b' : hash(x >> 2, 2, 21) < 0.35 ? 'c' : (x - 26) % 4 ? 'd' : 'e'); q.rect(30, 21, 18, 19, 'c').rect(30, 21, 18, 1, 'e').rect(31, 22, 1, 18, 'd').rect(47, 22, 1, 18, 'b').rect(33, 23, 13, 17, night ? 'V' : 'k').rect(33, 23, 13, 3, 'k'); hay(q, 33, 45, 39, u => 29 + Math.abs(u - 38) * 0.35 + hash(u, 5, 22) * 1.6, 23); q.rect(26, 40, 26, 2, 'd').rect(26, 40, 26, 1, 'e').rect(26, 42, 26, 1, 'b');
      for (x = 22; x <= 55; x++) for (let d = 0; d < 7; d++) { const yy = Math.round(loftY(x)) + d - 4, left = x <= 38, r = straw ? hash(x, d >> 1, 24) : hash(x >> 2, d >> 2, 25); q.set(x, yy, d > 5 ? 'b' : d > 4 ? (left ? 'e' : 'c') : cold && d < 3 + (x >> 1) % 2 ? (d < 2 ? (left ? 'w' : '1') : 'O') : straw ? (left ? (r < 0.3 ? 'd' : r > 0.7 ? 'E' : 'e') : r < 0.3 ? 'b' : r > 0.7 ? 'd' : 'c') : ramp[left ? (r < 0.4 ? 3 : 4) : r < 0.4 ? 1 : 2]); }
      beam(q, 37, 14, 3, 5, 'edcb'); q.rect(37, 12, 3, 3, 'c').rect(37, 12, 3, 1, 'e');
    }, 19, 1, 40, 45);
    for (x = 30; x < 48; x++) px.shade(x, 22, 1, 2); if (straw && !cold) lay(px, q => wisps(q, 34, 41, 11, 26), 32, 38, 16, 6);
    grass(px, o, 5, 89, 0); grass(px, o, 28, 89, 2); grass(px, o, 48, 89, 1); grass(px, o, 73, 89, 0);
  }, parts: [
    { x: 49, y: 50, w: 8, h: 14, n: 8, ms: 220, draw(px, f, o) { px.rect(0, 1, 6, 1, 'I').set(4, 2, '4').lantern(3 + [0, 0, 1, 1, 0, 0, -1, -1][f], 3, o.night); } },
    /* the rope of the hoist; a bale goes up as long as somebody works here */
    { x: 34, y: 17, w: 12, h: 40, n: 8, ms: 230, when: q => !q.use, draw(px, f) { const s = [0, 0, 1, 1, 0, 0, -1, -1][f]; for (let j = 0; j < 14; j++) px.set(4 + Math.round(s * j / 13), j, j % 3 ? 'E' : 'd'); px.stamp(3 + s, 14, ['.3.', '4.3', '.4.']); } },
    { x: 31, y: 17, w: 16, h: 46, n: 16, ms: 150, when: 'use', draw(px, f) { const y = [34, 34, 31, 27, 23, 19, 15, 12, 10, 9, 9, 9, 14, 20, 26, 31][f]; for (let j = 0; j < y; j++) px.set(7, j, (j + y) % 3 ? 'E' : 'd'); if (f < 11) { const q = new G.Px(16, 14); hay(q, 2, 13, 11, x => 3 + Math.abs(x - 7.5) * 0.2, 27); q.rect(2, 7, 12, 1, 'c').rect(7, 3, 1, 9, 'c'); px.blit(q.contour(), 0, y - 2); } else px.stamp(6, y, ['.3.', '4.3', '.4.']); } },
    /* swallows, as long as they are in the country */
    { x: 0, y: 26, w: 78, h: 34, n: 24, ms: 90, when: q => !q.night && (q.season === 1 || q.season === 0), draw(px, f) { if (f > 15) return; const t = f / 15, x = Math.round(76 - 52 * t), y = Math.round(28 - 17 * t + 6 * Math.sin(t * 9)); px.stamp(x, y, f % 4 < 2 ? ['l...l', '.lllr', '..w..'] : ['.....', 'lllllr', '.ww..', 'l....']); } }
  ] });

  /* ================================================================ hay barn: posts, a high roof, and July inside. How much of it is there goes with the season, or with state 1 to 3 */
  const barnY = x => { const a = Math.abs(x - 30.5); return a < 15 ? 7 + a * 0.86 : 19.9 + (a - 15) * 1.62; };
  G.defBuild('hay_barn', { sw: 62, sh: 92, line: false, snow: false, draw(px, o) {
    const n = kind(o), full = o.state ? Math.min(3, o.state) : [1, 2, 3, 2][o.season], top = [80, 68, 56, 46][full & 3], cold = o.season === 3, straw = n % 2 === 0, ramp = straw ? B.RAMP.straw : B.RAMP.shingle; let x, y;
    lay(px, q => { q.planks(6, 38, 50, 52, { size: 5, ramp: 'kaab', seed: 31 }); [15, 45].forEach(u => stud(q, u, 38, 82, 2, 'baa')); q.rect(6, 82, 50, 8, '@'); for (x = 6; x < 56; x++) if (hash(x >> 1, 1, 32) < 0.4) q.set(x, 84 + (x % 4), 'T'); });
    if (full) lay(px, q => hay(q, 9, 52, 88, u => top + 11 * Math.pow(Math.abs((u - 30) / 23), 2.6) + (u > 33 && u < 44 ? 5 * Math.sin((u - 33) / 11 * Math.PI) : 0) + hash(u >> 1, 1, 33) * 1.6, 34)); lay(px, q => wisps(q, 8, 89, 44, 35)); if (full < 2) lay(px, q => hay(q, 12, 26, 89, u => 84 + Math.abs(u - 19) * 0.4, 36)); px.shade(6, 38, 50, 9);
    /* the front: posts with braces, the boarded gable with an opening to throw it in through */
    lay(px, q => { [4, 53].forEach(u => { stud(q, u, 36, 89, 5); q.rect(u, 36, 1, 54, 'e').rect(u - 1, 87, 7, 4, '3').rect(u - 1, 87, 7, 1, '1').rect(u + 5, 88, 1, 3, '5'); }); for (let i = 0; i < 11; i++) q.set(9 + i, 50 - i, 'd').set(9 + i, 51 - i, 'c').set(9 + i, 52 - i, 'a').set(52 - i, 50 - i, 'c').set(52 - i, 51 - i, 'b').set(52 - i, 52 - i, 'a'); });
    lay(px, q => {
      for (y = 10; y < 40; y++) for (x = 4; x < 58; x++) if (y > barnY(x) + 2) q.set(x, y, (x - 4) % 5 === 4 ? (n > 1 ? 'V' : 'b') : (x - 4) % 5 === 0 ? (n > 1 ? 't' : 'e') : hash(Math.floor((x - 4) / 5), 3, 37) < 0.35 ? (n > 1 ? 'W' : 'c') : n > 1 ? (hash(x, y >> 2, 38) < 0.2 ? 'V' : 'W') : hash(x, y >> 2, 38) < 0.18 ? 'c' : 'd'); beam(q, 3, 38, 56, 4);
      const w = n > 1 ? ['w', '1', '2'] : ['e', 'd', 'b']; q.rect(22, 18, 18, 17, w[1]).rect(22, 18, 18, 1, w[0]).rect(22, 18, 1, 17, w[0]).rect(39, 19, 1, 16, w[2]).rect(24, 20, 14, 15, 'k'); if (full > 1) hay(q, 24, 37, 34, u => 27 + Math.abs(u - 31) * 0.3 + hash(u, 1, 39) * 1.4, 40); q.rect(21, 35, 20, 1, w[0]).rect(21, 36, 20, 1, w[2]);
    }); for (x = 4; x < 58; x++) px.shade(x, Math.round(barnY(x)) + 5, 1, 3);
    /* the roof: two pitches on each side, the left one in the light */
    lay(px, q => { for (x = 1; x <= 60; x++) for (let d = -5; d <= 4; d++) { const yy = Math.round(barnY(x)) + d, left = x <= 30, r = hash(straw ? x : x >> 2, d + 5 >> 2, 41), i = (left ? 4 : 2) + (r < 0.3 ? -1 : r > 0.8 && left ? 1 : 0) - ((d + 5) % 4 === 3 ? 1 : 0); q.set(x, yy, d > 3 ? 'a' : d > 1 ? (left ? 'e' : 'c') : ramp[Math.max(0, Math.min(5, i))]); if (cold && d < 0 - (hash(x >> 1, 4, 42) < 0.4 ? 1 : 0)) q.set(x, yy, d === -5 || left ? 'w' : 'O'); } });
    lay(px, q => { beam(q, 29, 6, 4, 4); q.rect(29, 3, 4, 8, 'c').rect(29, 3, 1, 8, 'e').rect(32, 3, 1, 8, 'b').rect(29, 2, 4, 1, 'E'); if (cold) q.rect(29, 1, 4, 2, 'w'); });
    /* the ladder children are not allowed on, a fork */
    lay(px, q => { for (y = 44; y < 91; y++) q.set(46, y, 'e').set(47, y, 'c').set(53, y, 'd').set(54, y, 'b'); for (y = 47; y < 90; y += 5) q.rect(48, y, 5, 1, 'e').rect(48, y + 1, 5, 1, 'b'); }); lay(px, q => q.stamp(11, 68, FORK));
    grass(px, o, 5, 91, 1); grass(px, o, 26 + n, 91, 2); grass(px, o, 57, 91, 0);
  }, parts: [
    { x: 26, y: 9, w: 10, h: 44, n: 8, ms: 230, when: q => !q.use, draw(px, f) { const s = [0, 0, 1, 1, 0, 0, -1, -1][f]; for (let j = 0; j < 30; j++) px.set(5 + Math.round(s * j / 29), j, j % 3 ? 'E' : 'd'); px.stamp(4 + s, 30, ['.3.', '.3.', '4.3', '.4.']); } },
    { x: 21, y: 9, w: 20, h: 72, n: 16, ms: 150, when: 'use', draw(px, f) { const y = [58, 58, 52, 45, 38, 31, 25, 20, 17, 15, 15, 15, 24, 34, 44, 53][f]; for (let j = 0; j < y; j++) px.set(10, j, (j + y) % 3 ? 'E' : 'd'); if (f < 11) { const q = new G.Px(20, 16); hay(q, 2, 17, 13, x => 3 + Math.abs(x - 9.5) * 0.3 + hash(x, 1, 43), 44); q.line(4, 5, 9, 1, 'e').line(15, 5, 10, 1, 'e'); px.blit(q.contour(), 0, y - 2); } else px.stamp(9, y, ['.3.', '4.3', '.4.']); } },
    /* an owl in the gable: by day it sleeps, at night it looks at whoever comes home late */
    { x: 24, y: 19, w: 10, h: 11, n: 16, ms: 260, draw(px, f, o) { const q = new G.Px(10, 11), shut = !o.night || f === 6 || f === 13, turn = o.night && f > 8 ? 1 : 0; q.stamp(1, 1, ['.d....d.', '.ddccdd.', 'dEEddEEc', shut ? 'dEEcdEEc' : turn ? 'dEkcdEkc' : 'dkEcdkEc', 'cdEuuEdc', 'cEdEdEcb', 'cdEdEdcb', '.cEdEcb.', '..u..u..']); if (!shut) q.set(turn ? 2 : 3, 4, 'x').set(turn ? 6 : 7, 4, 'x'); else if (!o.night && (f === 9 || f === 10)) q.set(6, 4, 'x').set(7, 4, 'k');          /* by day only with one eye */ px.blit(q.contour(), 0, 0); } },
    { x: 14, y: 76, w: 14, h: 12, n: 14, ms: 230, when: q => !q.night && !q.use, draw(px, f) { const q = new G.Px(14, 12), a = [2, 3, 6, 7, 8].includes(f); q.stamp(1, a ? 3 : 1, a ? ['.......w..', 'r.....www.', 'rw..wwwww.', 'vwwwwwww1.', '..wwww11..', '...u..u...'] : ['r.........', 'rww.....w.', 'vkw....www', '.ww..wwww.', '.wwwwwww1.', '..wwww11..', '...11.....', '...u.u....']); px.blit(q.contour(), 0, 1); } }
  ] });

  /* ================================================================ trough: half a trunk on two stones, a spout that never stops, and somebody has been here before you */
  G.defBuild('trough', { sw: 44, sh: 30, line: false, snow: false, draw(px, o) {
    const cold = o.season === 3; px.shadeOval(24, 27, 17, 2);
    lay(px, q => { stud(q, 3, 3, 28, 4); q.rect(3, 2, 4, 1, 'E'); beam(q, 6, 8, 7, 3); q.rect(12, 8, 1, 3, 'a'); if (cold) q.rect(3, 1, 4, 2, 'w').rect(7, 7, 6, 1, 'w'); }); lay(px, q => [[11, 24], [33, 24]].forEach(([x, y]) => q.rect(x, y, 6, 4, '3').rect(x, y, 6, 1, '1').rect(x + 5, y + 1, 1, 3, '5').rect(x, y + 3, 6, 1, '4')));
    lay(px, q => { for (let y = 15; y < 26; y++) for (let x = 8; x < 43; x++) { const e = y < 17 || y > 23 ? 1 : 0; if (x < 8 + e || x > 42 - e) continue; const d = y - 15; q.set(x, y, d === 0 ? 'E' : d === 1 ? 'd' : x > 39 ? 'b' : d < 5 ? (hash(x >> 2, y, 51) < 0.2 ? 'c' : 'd') : d < 8 ? (hash(x >> 2, y, 52) < 0.24 ? 'b' : 'c') : 'b'); } q.rect(10, 15, 30, 1, 'c').water(10, 16, 30, 4, 0, 10, { deep: 1, seed: 5, tones: cold ? 'nOOww' : 'lmnoO' }).rect(9, 20, 32, 1, 'e').stamp(8, 17, ['Ed', 'eE', 'dE', 'ed', 'cd', 'bc']); });
    grass(px, o, 5, 29, 0); grass(px, o, 22, 29, 2); grass(px, o, 40, 29, 1);
  }, parts: [
    { x: 10, y: 9, w: 30, h: 11, n: 10, ms: 120, draw(px, f, o) { if (o.season === 3) { px.rect(2, 2, 1, 4, 'O').set(2, 6, 'o'); return; } px.water(0, 7, 30, 4, f, 10, { deep: 1, seed: 5 }).falling(3, 0, 8, 2, f, 10); px.set(2 - f % 2, 8, 'w').set(5 + f % 2, 8, 'O').rect(1, 9, 6, 1, f % 3 ? 'O' : 'o'); } },
    { x: 26, y: 8, w: 9, h: 9, n: 18, ms: 170, when: q => !q.night && q.season !== 3, draw(px, f) { if (f > 14) return; bird(px, f === 0 || f === 14 ? 1 : 0, f === 0 || f === 14 ? -2 : 0, f < 4 ? 2 : f % 3 === 0 ? 1 : 0); } }
  ] });

  /* ================================================================ the fence of a pasture. style 0: split rails, 1: woven hazel, 2: painted boards */
  function fencePost(q, o, x, base, s, seed) {
    const top = base - 16 - (s === 0 && x > 1 ? Math.floor(hash(x, base, seed) * 3) : 0), t = s === 2 ? ['w', 'w', '1', '2', '3'] : hash(x, base, seed + 1) < 0.3 ? ['d', 'c', 'c', 'b', 'a'] : ['e', 'd', 'c', 'c', 'b'];
    for (let y = top; y <= base; y++) for (let i = 0; i < 5; i++) { if (y === top && (i === 0 || i === 4)) continue; q.set(x + i, y, y < top + 2 ? (s === 2 ? (i < 3 ? 'w' : '2') : i < 3 ? 'E' : 'e') : i > 0 && i < 4 && hash(x + i, y >> 2, seed + 2) < 0.16 && s !== 2 ? 'b' : t[i]); }
    if (s === 0) q.rect(x, base - 13, 5, 1, 'E').rect(x, base - 12, 5, 1, 'd').set(x + 1, base - 11, 'E').set(x + 3, base - 11, 'E');
    if (o.season === 3) q.rect(x, top, 5, 2, 'w').rect(x + 1, top - 1, 3, 1, 'w').set(x + 4, top + 1, 'O'); else if (s === 0 && hash(x, base, seed + 3) < 0.25) q.set(x, base - 2, 'h').set(x, base - 1, 'g').set(x + 1, base - 1, 'h').set(x + 1, base, 'g').set(x, base, 'g').set(x + 2, base, 'g');
  }
  /* Between two posts. */
  function rails(q, o, x0, x1, base, s, seed) {
    const cold = o.season === 3; let x, y;
    if (s === 1) { for (y = base - 12; y < base; y++) for (x = x0; x < x1; x++) { const r = (y - base + 12) >> 1, over = Math.sin((x / 7 + r) * Math.PI), low = (y - base) & 1; q.set(x, y, over > 0.35 ? (low ? 'c' : over > 0.8 ? 'E' : 'e') : over > -0.3 ? (low ? 'b' : 'd') : x % 7 < 3 && over < -0.75 ? (x % 7 === 0 ? 'd' : 'c') : low ? 'a' : 'b'); if (cold && y === base - 12) q.set(x, y, 'w').set(x, y - 1, hash(x >> 1, base, 6) < 0.7 ? 'w' : 'O'); } return; }
    [[12, 0], [6, 1]].forEach(([up, k]) => { const a = s ? 0 : Math.floor(hash(x0, k, seed) * 3) - 1, b = s ? 0 : Math.floor(hash(x1, k, seed + 4) * 3) - 1; for (x = x0; x < x1; x++) { y = base - up + Math.round(a + (b - a) * (x - x0) / Math.max(1, x1 - x0)); const g = hash(x >> 2, up, seed) < 0.22; q.set(x, y, s ? 'w' : g ? 'd' : 'e').set(x, y + 1, s ? '1' : g ? 'c' : 'd').set(x, y + 2, s ? '3' : 'b'); if (cold) q.set(x, y - 1, 'w').set(x, y, x % 5 ? 'w' : 'O'); } });
  }
  function postsAt(w) { const n = Math.max(2, Math.round((w - 7) / 15)), l = []; for (let i = 0; i <= n; i++) l.push(Math.round(1 + (w - 7) * i / n)); return l; }
  /* From the left to the right; with a gate the gap for it is given back. */
  function run(px, o, w, base, s, seed, gate) { const l = postsAt(w), g = gate ? Math.floor(l.length / 2) - 1 : -1; lay(px, q => { for (let i = 0; i + 1 < l.length; i++) if (i !== g) rails(q, o, l[i] + 3, l[i + 1] + 2, base, s, seed + i); }); l.forEach(x => lay(px, q => fencePost(q, o, x, base, s, seed), x - 2, base - 21, 9, 24)); return g < 0 ? null : [l[g], l[g + 1]]; }
  const RACK = ['..x.x..X..x.x....', '.xeXxxexXxexxX.x.', 'xeXxexXxexXxexxex', 'exdxexdexxdexdxed', 'dedxdedexdedxdedb', 'd.d.d.d.d.d.d.d.c', 'dedxdxdedxdxdedxc', 'd.d.d.d.d.d.d.d.c', 'bcccccccccccccccb', '.dc...........cb.', '.dc...........cb.', '.dc...........cb.'], TROUGH = ['.eEEEEEEEEEEEEEe..', 'eOooooOoooooOooomd', 'edmnnnnnnonnnnnmcb', 'dcccccccccccccccba', '.dcccbccccccbccba.', '..bbbbbbbbbbbbbb..'];
  const styleOf = (b, o) => b && b.fence !== undefined ? b.fence : o.v > 0.62 ? 1 : 0;
  /* The picture is b.w tiles wide and b.h tiles high and a little more: 2 pixels at each side, 10 above for the fence at the back. */
  G._.paddock = {
    size: (w, h) => ({ w: w * 16 + 4, h: h * 16 + 10 }),
    back(w, h, o) {
      const z = G._.paddock.size(w, h), px = new G.Px(z.w, z.h), s = styleOf(o.b, o), seed = Math.floor(o.v * 90) + 3, cold = o.season === 3; let y, i;
      run(px, o, z.w, 19, s, seed);
      [1, z.w - 6].forEach(x => {                                              // the two sides run toward us: the rail from above, one post in front of the other
        lay(px, q => { for (y = 9; y < z.h - 12; y++) for (i = 0; i < 3; i++) q.set(x + 1 + i, y, cold ? (i < 2 ? 'w' : 'O') : s === 1 ? ((y >> 1) % 2 ? 'edc' : 'cba')[i] : s ? 'w12'[i] : hash(x + i, y >> 3, seed) < 0.2 ? 'c' : 'dcb'[i]); }, x - 1, 7, 8, z.h - 17);
        const n = Math.max(1, Math.round((z.h - 40) / 18)); for (i = 1; i <= n; i++) { const y1 = Math.round(19 + (z.h - 21) * i / (n + 1)); lay(px, q => fencePost(q, o, x, y1, s, seed), x - 2, y1 - 21, 9, 24); }
      });
      if (o.empty) return px;
      px.shadeOval(z.w * 0.62 + 9, 25, 9, 1.6); lay(px, q => { q.stamp(Math.round(z.w * 0.62), 19, TROUGH); if (cold) q.rect(Math.round(z.w * 0.62) + 2, 20, 14, 2, 'O').rect(Math.round(z.w * 0.62) + 4, 20, 5, 1, 'w'); });
      lay(px, q => { q.stamp(8, 14, o.hay === 0 ? RACK.map((r, j) => j < 3 ? '.'.repeat(17) : r.replace(/[xXe]/g, '.')) : RACK); if (cold && o.hay !== 0) q.rect(10, 13, 5, 2, 'w').rect(17, 13, 5, 2, 'w'); }); return px;
    },
    front(w, h, o) {
      const z = G._.paddock.size(w, h), px = new G.Px(z.w, z.h), s = styleOf(o.b, o), seed = Math.floor(o.v * 90) + 5, base = z.h - 2, g = run(px, o, z.w, base, s, seed, true), c = s === 2 ? ['w', '1', '3'] : ['e', 'd', 'b'], cold = o.season === 3; let i;
      if (g && o.b && !o.night) lay(px, q => { const x = g[0] + 5; for (i = 0; i < 3; i++) q.line(x, base - 13 + i * 5, x + 5, base - 10 + i * 5, c[0]).line(x, base - 12 + i * 5, x + 5, base - 9 + i * 5, c[1]); q.rect(x + 5, base - 13, 2, 16, c[1]).rect(x + 5, base - 13, 1, 16, c[0]); for (i = 0; i < z.w; i++) q.set(i, z.h - 1, '.'); });          // by day the gate stands open
      else if (g) lay(px, q => { const a = g[0] + 5, b = g[1] - 1; [13, 8, 3].forEach(u => q.rect(a, base - u, b - a + 1, 1, cold && u === 13 ? 'w' : c[0]).rect(a, base - u + 1, b - a + 1, 1, c[1]).rect(a, base - u + 2, b - a + 1, 1, c[2])); q.line(a + 1, base - 2, b - 1, base - 12, c[0]).line(a + 1, base - 1, b - 1, base - 11, c[2]).rect(a, base - 14, 2, 14, c[1]).rect(a, base - 14, 1, 14, c[0]).rect(b - 1, base - 14, 2, 14, c[1]).rect(b, base - 14, 1, 14, c[2]).rect(b - 2, base - 9, 3, 1, '3'); });
      for (i = 0; i < w; i++) grass(px, o, Math.floor(6 + i * 16 + hash(i, 1, seed) * 8), z.h - 1); return px;
    },
    /* Earth they have trodden and grazed bare: level 0 to 3. The picture reaches m tiles beyond the fence on every side. */
    bare(w, h, level, season, seed) {
      const m = 2, W = (w + m * 2) * 16, H = (h + m * 2) * 16, px = new G.Px(W, H), reach = [3, 9, 17, 27][level], [plain, light, dark, blade, tip] = [['R', 'P', 'T', 'M', 'i'], ['R', 'P', 'T', 'M', 'i'], ['R', 'P', 'T', 'd', 'e'], ['T', '2', '@', 'O', 'w']][season]; let x, y;
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
        const dx = Math.max(m * 16 + 3 - x, 0, x - (W - m * 16 - 4)), dy = Math.max(m * 16 + 10 - y, 0, y - (H - m * 16 - 3)); let d = Math.sqrt(dx * dx + dy * dy * 1.3) / reach; const r = hash(x, y, seed + 5);
        if (d === 0) d = level > 1 ? 0 : 0.42 - level * 0.2; d += (B.noise(x / 9, y / 7, seed) * 0.75 + B.noise(x / 4, y / 3, seed + 3) * 0.35 - 0.55) * (level > 1 && d === 0 ? 0.8 : 1.5); if (d > 0.95) continue; if (d > 0.7) { if (B.noise(x / 3, y / 2, seed + 7) > 0.34 + (d - 0.7) * 1.9) px.set(x, y, plain); continue; }
        const n = B.noise(x / 13, y / 6, seed + 9); px.set(x, y, n > 0.62 ? light : n < 0.26 ? dark : r < 0.03 ? dark : plain);
      }
      for (let i = 0; i < w * h * 1.6; i++) { x = Math.floor(hash(i, 1, seed) * W); y = Math.floor(hash(i, 2, seed) * H); if (px.get(x, y) === '.' || px.get(x + 2, y) === '.') continue; if (i % 3) px.set(x, y, light).set(x + 1, y, plain).set(x, y + 1, dark).set(x + 1, y + 1, dark); else px.set(x, y, blade).set(x + 1, y - 1, tip).set(x + 1, y, blade).set(x + 2, y, blade).set(x + 3, y - 1, blade); }
      return px;
    }
  };
  function sized(px, z) { px.w = z.w; px.h = z.h; px.d = new Array(z.w * z.h).fill('.'); return px; }
  /* A pasture on a card or in a catalog shows all of it; in the world only the fence in front, because the rest lies behind the animals. */
  G.defBuild('pasture', { sw: 100, sh: 74, line: false, snow: false, draw(px, o) { const w = o.w || 6, h = o.h || 4; sized(px, G._.paddock.size(w, h)); if (!(o.b && G._.paddock.live)) px.blit(G._.paddock.back(w, h, o), 0, 0); px.blit(G._.paddock.front(w, h, o), 0, 0); }, parts: [
    /* somebody small on the corner post, who has been here longer than the fence */
    { x: 0, y: -5, w: 9, h: 9, n: 22, ms: 210, when: q => !q.night, draw(px, f) { if (f < 19) bird(px, 0, f === 0 || f === 18 ? -2 : 0, f < 6 ? 0 : f < 11 ? 2 : f === 13 || f === 15 ? 1 : 0); } }
  ] });
  G.art.builds.paddock = G.art.builds.pasture;
  /* With real animals in the world, no pen shows painted ones. */
  const look = G._.buildLook; G._.buildLook = b => b.k === 'pen' && G._.paddock.live && G.S && G.S.beasts ? 'paddock' : look(b);
})();
