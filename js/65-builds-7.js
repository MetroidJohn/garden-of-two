/* Garden of Two — buildings, part 7: what stands at the edge of a town that has been afraid: sharpened trunks, a tower to look out from, a cannon. */
(function () {
  'use strict';
  const B = G._.brush, hash = G.hash, kind = o => Math.min(3, Math.floor(o.v * 4)), S = G.Px.prototype;
  /* One thing on its own sheet, with its line, laid over the picture. x, y, w, h: the part of the picture it lies in, which is quicker than a sheet as large as all of it; the numbers in draw stay the same. */
  const lay = (px, draw, x, y, w, h) => { const q = new G.Px(w || px.w, h || px.h); if (w) { q.set = (a, b, c) => S.set.call(q, Math.round(a) - x, Math.round(b) - y, c); q.get = (a, b) => S.get.call(q, a - x, b - y); } draw(q); return px.blit(q.contour(), x || 0, y || 0); };
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.']], DRY = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  const grass = (px, o, list) => list.forEach(([x, y, n]) => { const m = DRY[o.season], t = TUFTS[n % 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); });
  const beam = (q, x0, x1, y, h, t) => { t = t || 'edcb'; for (let x = x0; x <= x1; x++) for (let j = 0; j < h; j++) q.set(x, y + j, x === x0 && j < h - 1 ? 'E' : j === 0 ? t[hash(x >> 2, y, 7) < 0.25 ? 1 : 0] : j === h - 1 ? t[3] : hash(x >> 2, y + j, 8) < 0.2 ? t[3] : t[j === 1 && h > 3 ? 1 : 2]); return q; };
  const strut = (q, x0, y0, x1, y1, w, t) => { t = t || 'dcb'; for (let i = 0; i < w; i++) q.line(x0 + i, y0, x1 + i, y1, t[Math.floor(i * 3 / w)]); return q; };

  /* A whole trunk, w wide, sharpened, from its point at top down to foot: pale where the ax went, bark below, light from the left. */
  function trunk(q, o, x, top, foot, w, seed) {
    const mid = (w - 1) / 2, bark = hash(seed, 1, 5) < 0.35 ? 'dccba' : 'edccb';
    for (let y = top; y <= foot; y++) { const d = y - top, half = d < 6 ? 0.4 + d * (mid / 5.4) : mid; for (let i = 0; i < w; i++) { if (Math.abs(i - mid) > half) continue; const t = Math.floor(i / w * 5), notch = d === 6 || d === 7 && i % 3 === 1; q.set(x + i, y, d < 6 ? (i < mid ? 'E' : i < mid + 1.4 ? 'e' : 'd') : notch ? 'b' : hash(i + seed * 9, y >> 2, 6) < 0.15 ? bark[Math.min(4, t + 1)] : hash(seed, y >> 1, 9) < 0.08 && i > 1 && i < w - 1 ? 'a' : bark[t]); } }
    if (o.season === 3) { q.set(x + Math.floor(mid), top, 'w').set(x + Math.floor(mid) - 1, top + 1, 'w').set(x + Math.floor(mid), top + 1, 'w').rect(x + 1, top + 2, Math.max(1, Math.floor(mid)), 1, 'w').set(x + Math.floor(mid) + 1, top + 2, 'O').rect(x, top + 4, 2, 1, 'O'); } return q;
  }
  const BIRD = [['...cc.', '...ckv', '..cEE.', 'ccdEE.', 'd.cE..', '..u.u.'], ['......', '......', 'd.ccc.', 'cddckc', '.cEEcv', '..u.u.'], ['.cc...', 'vkc...', '.EEc..', '.EEdcc', '..Ec.d', '.u.u..']];
  const TORCH = [['..x..', '.xXu.', '.xXv.', 'uXXv.', '.uvu.'], ['...x.', '.uXx.', 'uxXv.', '.vXXu', '.uvu.'], ['.x...', '.xXu.', '.vXxu', 'uXXv.', '.uvu.'], ['..u..', '.xXx.', 'uxXv.', 'uvXv.', '.uvu.']];

  /* ---- a stretch of palisade: eight trunks to a piece, eight pixels each, so that one piece goes on where the last one ended. No two of the same height ---- */
  const topOf = (o, i) => 3 + Math.round(hash(i, kind(o) * 7 + 2, 5) * 5);
  G.defBuild('palisade', { sw: 68, sh: 50, line: false, snow: false, lights: [], draw(px, o) {
    const n = kind(o), cold = o.season === 3; let x;
    lay(px, q => { for (let i = 0; i < 8; i++) trunk(q, o, 2 + i * 8, topOf(o, i), 47, 7, i + n * 9); for (let i = 0; i < 8; i++) for (let y = topOf(o, i) + 5; y < 48; y++) if (q.get(9 + i * 8, y) === '.') q.set(9 + i * 8, y, 'a'); });
    /* two split logs in front, bound to every second trunk; they go on into the next piece */
    [17, 35].forEach((y0, k) => { for (x = 2; x < 66; x++) { const y = y0, g = hash(x >> 3, k, 11) < 0.3; px.set(x, y, cold ? 'w' : g ? 'd' : 'e').set(x, y + 1, g ? 'c' : 'd').set(x, y + 2, 'b').set(x, y + 3, 'a'); } for (let i = k; i < 8; i += 2) for (let j = -2; j < 6; j++) { const a = 4 + i * 8; px.set(a, y0 + j, j % 2 ? 'E' : 'e').set(a + 1, y0 + j, 'E').set(a + 2, y0 + j, j % 2 ? 'e' : 'd').set(a + 3, y0 + j, 'c'); } });
    if (n === 0) { lay(px, q => { q.rect(31, 18, 2, 9, 'c').rect(31, 18, 1, 9, 'd').rect(30, 17, 4, 2, 'K').rect(30, 24, 4, 1, '4'); }, 28, 15, 8, 14); } if (n === 3 && !cold) [[50, 44], [51, 40], [49, 36], [52, 33], [50, 30]].forEach(([a, b], i) => px.stamp(a, b, i % 2 ? ['.hi', 'ihg', 'gh.'] : ['ih.', 'ghi', '.g.']));
    for (x = 2; x < 66; x++) { const r = hash(x >> 1, 3, 4 + n); if (r < 0.7) px.set(x, 47, cold ? 'w' : r < 0.3 ? '@' : 'T'); } grass(px, o, [[7 + n * 4, 49, 0], [27 + n * 3, 49, 2], [46 + n * 4, 49, 1]]);
  }, parts: [
    { x: 27, y: 10, w: 9, h: 8, n: 8, ms: 110, when: 'night', draw(px, f, o) { if (kind(o) === 0) px.stamp(2, 2, TORCH[f >> 1]); } },
    /* an end of rope that has come loose, and a visitor on one of the points */
    { x: 18, y: 38, w: 7, h: 9, n: 8, ms: 220, draw(px, f, o) { if (kind(o) === 2) return; const s = [0, 0, 1, 1, 0, 0, -1, -1][f]; for (let j = 0; j < 7; j++) px.set(3 + Math.round(s * j / 6), j, j % 2 ? 'E' : 'd'); px.set(3 + s - 1, 7, 'e').set(3 + s + 1, 7, 'd'); } },
    { x: 41, y: -7, w: 10, h: 16, n: 36, ms: 220, when: q => !q.night, draw(px, f, o) { if (kind(o) !== 2 || f > 12) return; px.blit(new G.Px(8, 8).stamp(1, 1, BIRD[f < 4 ? 0 : f < 8 ? 2 : f === 9 || f === 11 ? 1 : 0]).contour(), 0, topOf(o, 5) + (f === 0 || f === 12 ? -2 : 0)); } }
  ] });

  /* The same fence running toward us: one trunk behind the other, eight to a piece as well, only the last one seen down to the ground. */
  G.defBuild('palisade_side', { sw: 22, sh: 104, line: false, snow: false, lights: [], draw(px, o) {
    const cold = o.season === 3; for (let i = 0; i < 8; i++) { const foot = 47 + i * 8, top = foot - 44 + topOf(o, i) - 3; lay(px, q => { trunk(q, o, 6, top, foot, 10, i + kind(o) * 9); for (let j = 0; j < 4; j++) q.rect(5, top + 12 + j, 12, 1, j === 0 ? (cold ? 'w' : 'E') : j === 3 ? 'b' : j === 1 ? 'e' : 'c'); [6, 9, 12, 15].forEach(a => q.set(a, top + 13, 'c').set(a, top + 14, 'b')); }, 3, top - 2, 16, foot - top + 5); }
    for (let x = 5; x < 18; x++) if (hash(x >> 1, 3, 4) < 0.7) px.set(x, 103, cold ? 'w' : 'T'); grass(px, o, [[5, 103, 2], [16, 103, 0]]);
  }, parts: [{ x: 15, y: 86, w: 6, h: 9, n: 8, ms: 230, draw(px, f) { const s = [0, 0, 1, 1, 0, 0, -1, -1][f]; for (let j = 0; j < 7; j++) px.set(2 + Math.round(s * j / 6), j, j % 2 ? 'E' : 'd'); px.set(2 + s, 7, 'e'); } }] });

  /* ---- the watchtower: four long legs, a ladder, a railed platform under a roof, a horn on its hook, and somebody who has been looking at the same hill since morning ---- */
  const rim = y => 23.5 - (3 + (y - 9) * 0.86), LEAN = (y, a, b) => Math.round(a + (b - a) * (y - 58) / 50);
  G.defBuild('watchtower', { sw: 48, sh: 112, line: false, snow: false, lights: [[24, 40, 2.4]], draw(px, o) {
    const n = kind(o), cold = o.season === 3, straw = n % 2 === 0, ramp = straw ? B.RAMP.straw : B.RAMP[n === 1 ? 'shingle' : 'tile'], roof = (x, y) => x >= rim(y) && x <= 47 - rim(y); let x, y;
    lay(px, q => { strut(q, 16, 58, 13, 100, 2, 'baa'); strut(q, 30, 58, 33, 100, 2, 'baa'); strut(q, 16, 64, 31, 82, 2, 'baa'); strut(q, 30, 64, 15, 82, 2, 'baa'); beam(q, 14, 33, 84, 2, 'cbba'); });
    lay(px, q => { for (y = 58; y < 110; y++) [[LEAN(y, 9, 4), 0], [LEAN(y, 35, 40), 1]].forEach(([a, k]) => { for (let i = 0; i < 4; i++) q.set(a + i, y, i === 0 ? (hash(y >> 2, k, 3) < 0.4 ? 'e' : 'd') : i === 3 ? 'b' : hash(a + i, y >> 2, 5) < 0.16 ? 'b' : 'c'); }); });
    lay(px, q => { strut(q, 9, 74, 38, 100, 2, 'db'); strut(q, 38, 74, 8, 100, 2, 'db'); beam(q, 5, 42, 72, 3); beam(q, 3, 44, 98, 3); [[8, 71], [37, 71], [6, 97], [39, 97]].forEach(([a, b]) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) q.set(a + i, b + j, i === 3 ? 'c' : 'Eed'[(i + j) % 3]); }); });
    lay(px, q => { for (y = 60; y < 111; y++) q.set(20, y, 'e').set(21, y, 'c').set(27, y, 'd').set(28, y, 'b'); for (y = 63; y < 110; y += 5) q.rect(22, y, 5, 1, 'E').rect(22, y + 1, 5, 1, 'b'); });
    /* the room up there: the far rail, posts, the roof from inside, a shield and a horn */
    for (y = 26; y < 58; y++) for (x = 9; x < 39; x++) if (y < 33) px.set(x, y, y < 30 ? 'k' : 'a'); if (o.night) { for (y = 26; y < 34; y++) for (x = 14; x < 35; x++) if (Math.hypot(x - 24, (y - 34) * 1.4) < 10) px.set(x, y, y < 29 ? 'V' : 'W'); px.rect(13, 37, 2, 2, 'x').set(13, 37, 'X'); }
    lay(px, q => { beam(q, 10, 37, 47, 2, 'cbba'); [9, 36].forEach(a => { for (y = 26; y < 58; y++) q.set(a, y, 'd').set(a + 1, y, 'c').set(a + 2, y, 'b'); }); });
    lay(px, q => { beam(q, 5, 42, 57, 5); for (x = 5; x < 43; x++) if (x % 7 === 0) q.set(x, 58, 'b').set(x, 59, 'b').set(x, 60, 'b'); });
    lay(px, q => { for (x = 6; x < 42; x += 5) q.rect(x, 46, 2, 11, 'c').rect(x, 46, 1, 11, 'd'); beam(q, 4, 43, 45, 3); beam(q, 5, 42, 51, 2, 'dccb'); if (cold) q.rect(4, 44, 40, 1, 'w').rect(6, 45, 9, 1, 'w').rect(24, 45, 7, 1, 'O'); });
    lay(px, q => { const c = [['q', 'r', 's'], ['l', 'm', 'n'], ['D', 'F', 'H'], ['y', 'z', 'A']][n]; for (y = 46; y < 57; y++) for (x = 29; x < 40; x++) { const d = Math.hypot(x - 34, y - 51); if (d < 5.3) q.set(x, y, d > 4.2 ? (x + y < 84 ? '1' : '4') : d < 1.5 ? (d < 0.8 ? '1' : '3') : (x - 34) * (y - 51) > 0 ? c[1] : x < 34 ? c[2] : c[0]); } }, 26, 43, 16, 17);
    lay(px, q => q.stamp(8, 48, ['Ee....', 'EEee.w', '.EEed1', '..edc.']), 6, 46, 10, 8);
    /* the roof, in its four planes: we see the front one and a little of the right one */
    lay(px, q => { if (straw) q.thatch(1, 9, 46, 32, roof, 21 + n, ramp); else q.tiles(1, 9, 46, 32, roof, ramp, 21 + n); for (y = 9; y < 33; y++) for (x = 24 + Math.round((y - 9) * 0.55) + 4; x < 48; x++) if (roof(x, y)) q.shadeAt(x, y); if (cold) q.snowed(1, 8, 46, 31, roof, 23 + n); for (x = 3; x < 45; x++) if (roof(x, 32)) q.set(x, 33, straw ? (hash(x, 1, 24) < 0.5 ? 'c' : '.') : 'c'); q.rect(21, 6, 6, 4, 'c').rect(21, 6, 6, 1, cold ? 'w' : 'e').rect(26, 7, 1, 3, 'b').rect(23, 2, 2, 5, 'c').rect(23, 2, 1, 5, 'd'); });
    grass(px, o, [[5, 111, 0], [24, 111, 2], [42, 111, 1]]);
  }, parts: [
    { x: 24, y: -4, w: 15, h: 12, n: 8, ms: 140, draw(px, f, o) { px.rect(0, 1, 1, 10, 'c').flag(1, 3, 11, 5, f, 8, ['pqrsS', 'lmnoO', 'DFFHO', 'yzABB'][kind(o)]); } },
    /* whoever is on watch: a hood, a spear, eyes on the hills */
    { x: 12, y: 27, w: 24, h: 18, n: 16, ms: 280, when: 'home', draw(px, f, o) {
      const look = f < 5 ? 0 : f < 8 ? 1 : f < 13 ? 2 : 1, x = 8 + (f > 4 && f < 13 ? 1 : 0), q = new G.Px(24, 24), c = [['q', 'r', 'p'], ['m', 'n', 'l'], ['F', 'H', 'D'], ['z', 'A', 'y']][kind(o)]; q.rect(18, 0, 1, 20, 'd').stamp(17, 0, ['.1.', '132', '.4.']);
      q.stamp(x - 1, 5, ['..hhhhh..', '.hHhhhhd.', '.hhhhhhd.', 'hh77777hd', 'hd77777hd', 'hd77777hd', '.d88888d.', '.hhhhhhd.', 'hHhhhhhhd', 'hHhhhhhhd', 'hHhhhhhhd', 'hHhhhhhhd'].map(l => l.replace(/[hHd]/g, m => m === 'h' ? c[0] : m === 'H' ? c[1] : c[2])));
      const e = x + [1, 2, 4][look]; q.set(e, 9, 'k').set(e, 10, 'k').set(e + 2, 9, 'k').set(e + 2, 10, 'k'); if (look === 0) q.stamp(x + 6, 12, ['.87', '877']); else q.stamp(x + 8, 13, ['87', '77']); q.contour(); for (let y = 0; y < 18; y++) for (let a = 0; a < 24; a++) if (q.get(a, y) !== '.') px.set(a, y, q.get(a, y)); } },
    { x: 10, y: 33, w: 8, h: 12, n: 8, ms: 210, when: 'night', draw(px, f) { px.set(4, 0, 'I').lantern([2, 2, 3, 3, 2, 2, 1, 1][f], 1, true); } }
  ] });

  /* ---- the cannon: a bronze barrel on a carriage with two wheels, balls, powder, a bucket to cool it. When somebody serves it, it fires, jumps back and is pushed forward again ---- */
  const BACK = [0, 0, 5, 7, 6, 6, 5, 4, 3, 2, 1, 0], ball = (q, x, y) => q.disc(x + 1.5, y + 1.5, 2, '4').rect(x + 1, y, 2, 1, '2').set(x, y + 1, '2').set(x + 1, y + 1, '1').rect(x + 1, y + 3, 2, 1, 'I');
  function gun(px, o, back) {
    const cold = o.season === 3, X = 13 - back, tone = 'XxvvutV';
    lay(px, q => { for (let i = 0; i < 30; i++) { const x = X + i, cy = 18 - i * 0.27, r = 5 - i * 0.075 + (i > 26 ? 1.2 : 0) + (i === 0 || i === 9 || i === 10 || i === 19 ? 0.9 : 0); for (let y = Math.ceil(cy - r); y <= cy + r; y++) { const t = (y - cy + r) / (2 * r); q.set(x, y, i === 29 ? (Math.abs(y - cy) < r - 1.4 ? 'k' : 't') : tone[Math.max(0, Math.min(6, Math.floor(t * 7) + (i === 9 || i === 19 || i === 27 ? -1 : 0)))]); } if (cold && i < 27) q.set(x, Math.ceil(cy - r) - 1, 'w').set(x, Math.ceil(cy - r), i % 4 ? 'w' : 'O'); } q.disc(X - 2, 18.5, 2.2, 'v').set(X - 3, 17, 'X').set(X - 3, 18, 'x').set(X - 1, 20, 't').rect(X + 4, 11, 2, 2, 'V'); }, 0, 4, 46, 26);
    return px;
  }
  function carriage(px, back) {
    lay(px, q => { const X = -back; q.wheel(30 + X, 25, 7.4, 0.07, { iron: true, spokes: 8, ramp: 'aabcd' }); strut(q, 25 + X, 19, 6 + X, 31, 3, 'dcb'); q.rect(3 + X, 30, 6, 3, 'c').rect(3 + X, 30, 6, 1, 'e').rect(3 + X, 32, 6, 1, 'a').rect(18 + X, 19, 12, 4, 'c').rect(18 + X, 19, 12, 1, 'e').rect(18 + X, 22, 12, 1, 'a'); });
    lay(px, q => q.wheel(22 - back, 25, 8.4, 0.02 - back * 0.02, { iron: true, spokes: 8 })); return px;
  }
  G.defBuild('cannon', { sw: 50, sh: 38, line: false, snow: false, lights: [], draw(px, o) {
    const cold = o.season === 3; px.shadeOval(24, 34, 16, 2);
    { const q = new G.Px(50, 38); let first = true; [0, 5, 7].forEach(b => { const p = new G.Px(50, 38); gun(p, o, b); carriage(p, b); for (let i = 0; i < p.d.length; i++) if (first) q.d[i] = p.d[i]; else if (p.d[i] === '.') q.d[i] = '.'; first = false; }); px.blit(q, 0, 0); }
    lay(px, q => { [[35, 31], [40, 31], [45, 31], [38, 27], [43, 27], [40, 23]].forEach(([a, b]) => ball(q, a, b)); if (cold) q.rect(41, 22, 2, 1, 'w').rect(39, 26, 2, 1, 'w').rect(44, 26, 2, 1, 'w'); }); grass(px, o, [[4, 37, 2], [27, 37, 0], [47, 37, 1]]);
  }, parts: [
    { x: 0, y: 0, w: 50, h: 38, n: 16, ms: 170, when: q => !q.use, draw(px, f, o) { gun(px, o, 0); carriage(px, 0); if (f > 0 && f < 10) for (let y = 6; y < 22; y++) { const x = 9 + f * 3 - (y >> 2); if ('xvutX'.includes(px.get(x, y)) && px.get(x, y) !== '.') px.set(x, y, 'X').set(x + 1, y, px.get(x + 1, y) === 't' ? 'v' : 'x'); } } },
    { x: 0, y: 0, w: 50, h: 38, n: 12, ms: 130, when: 'use', draw(px, f, o) { gun(px, o, BACK[f]); carriage(px, BACK[f]); if (f === 11) px.set(18, 10, 'x').set(17, 9, 'v').set(19, 9, 'X').set(18, 8, 'u'); } },
    { x: 34, y: -4, w: 33, h: 26, n: 12, ms: 130, when: 'use', draw(px, f) { if (f === 1) px.stamp(6, 8, ['....x....u..', '..x.xx.xu...', '.xXXXXxx....', 'xXwwwwXXxxu.', '.xXXXXxx....', '..x.xx.xu...', '....x....u..']); else if (f > 1 && f < 10) [[8, 12, 0], [13, 9, 1], [12, 14, 2], [18, 11, 3]].forEach(([x, y, i]) => { const r = f < 5 ? 1.6 + (f - 1) * 0.9 : 4.4 - (f - 4) * 0.8; px.puff(x + (f - 1) * (0.5 + i * 0.16), y - (f - 1) * 0.7, r - i * 0.3, f < 5 ? 'w12' : '123'); }); } }
  ] });
})();
