/* Item pictures, group I: engines, waves and chips, the last hundred years. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }
  /* A shape told by a function of the place, looked at four times as finely as the pixels: of(x, y) gives a letter or nothing. */
  function fine(px, x0, y0, x1, y1, of) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const n = {}; let best = null, most = 0, all = 0; for (let k = 0; k < 16; k++) { const c = of(x + (k % 4 - 1.5) / 4, y + ((k >> 2) - 1.5) / 4); if (!c) continue; all++; n[c] = (n[c] || 0) + 1; if (n[c] > most) { most = n[c]; best = c; } } if (all > 6) px.set(x, y, best); }
    return px;
  }

  /* ---- one sees into the cylinder: spark, push, turn */
  live('engine', 8, 80, function (px, f) {
    const a = (f + 1.6) / 8 * TAU, y = Math.round(5.6 - 1.7 * Math.cos(a)), x = Math.round(7 + 1.8 * Math.sin(a)), c = Math.round(11 - 1.6 * Math.cos(a) - 0.5); px.stamp(0, 0, [
      '................',
      '......w123......',
      '...1112222344...',
      '...122aaaa345...',
      '.w1122aaaa33445.',
      '...122aaaa345...',
      '.w1122aaaa33445.',
      '...122aaaa345...',
      '.w1122aaaa33445.',
      '..1122aaaa3345..',
      '.1122aaaaaa3345.',
      '.122aaaaaaaa345.',
      '.122aaaaaaaa345.',
      '.2233aaaaaa3455.',
      '..444555555555..',
      '................'
    ]);
    if (f < 3) px.rect(6, 3, 4, f + 1, 'u').rect(6, 3, 4, f ? f : 1, 'v').rect(7, 3, 2, 1, 'X'); px.line(7, y + 1, x, c, '3').line(8, y + 1, x + 1, c, '4'); px.rect(6, y - 1, 4, 3, 'v').rect(6, y - 1, 2, 3, 'x').set(9, y - 1, 't').set(9, y, 't').rect(6, y + 1, 4, 1, 't');
    return px.rect(x, c, 2, 2, '2').set(x, c, 'w');
  }, (px, f) => { px.set(7, 0, 'r').set(8, 0, 'q'); if (f === 7) px.set(6, 0, 'X').set(9, 0, 'X').set(5, 1, 'x').set(10, 1, 'x'); });

  /* ---- it rolls, bounces and leaves a small cloud */
  live('car', 10, 90, function (px, f) {
    px.stamp(0, f === 4 || f === 5 ? 0 : 1, [
      '................',
      '................',
      '.....ssrrrr.....',
      '....sOooOoorq...',
      '....sOorOoorq...',
      '...sOoorOoonrq..',
      '.ssrrrrrrrrrrrq.',
      '.Xrrrrrrrrvrrrq.',
      '.xrrrrrrrrrrrrq.',
      '.21qqqqqqqqqq32.',
      '...IIII..IIII...'
    ]);
    return [4, 11].reduce((p, x) => { for (let v = -3; v < 3; v++) for (let u = -3; u < 3; u++) { const d = Math.hypot(u + 0.5, v + 0.5); if (d < 2.6) p.set(x + u + 0, 12 + v, d > 1.6 ? 'I' : d > 1 ? '3' : '2'); } const a = f / 10 * TAU; return p.set(x - 0.5 + Math.cos(a) * 1.1, 11.5 + Math.sin(a) * 1.1, 'w'); }, px);
  }, (px, f) => { const t = f - 1; if (t >= 0 && t < 6) px.puff(14.5 - (t > 3 ? 0 : 0), 11 - t * 0.7, t < 1 ? 0.8 : t < 4 ? 1.2 : 0.8); });

  /* ---- the dashes come toward you */
  live('road', 8, 110, function (px, f) {
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) {
      if ((x < 2 || x > 13) && (y < 2 || y > 13)) continue; const t = (y - 5) / 9; if (y < 5) { const hill = y > 4.4 - 1.8 * Math.sin((x - 1) / 7) - (x > 8 ? 0.8 : 0); px.set(x, y, hill ? (x < 7 ? 'h' : 'g') : y < 2 ? 'n' : 'o'); continue; }
      const mid = 7.4 + 3.4 * Math.pow(1 - t, 2.2), half = 0.6 + t * 4.6, a = x - mid, z = 9 / (y - 3.4) + f / 8; let c = Math.abs(a) > half + 0.8 + t * 0.4 ? (a < 0 ? (G.hash(x, y, 5) > 0.75 ? 'j' : 'i') : G.hash(x, y, 6) > 0.8 ? 'i' : 'h') : Math.abs(a) > half - 0.1 ? (a < 0 ? 'E' : 'e') : a < 0 ? '4' : '5';
      if (Math.abs(a) < 0.4 + t * 0.8 && z % 1 < 0.5) c = y > 7 ? 'w' : 'x'; px.set(x, y, c);
    }
    return px;
  });

  /* ---- the propeller whirls, clouds pass below */
  live('airplane', 12, 90, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '...rs...........',
      '..rxXx.....vr...',
      '...xXxx...vrrq..',
      '....xXxx.xxvq...',
      '.....xXtOOvt....',
      '......tOonvt....',
      '......xvnvtxx...',
      '.....xxvvtxxxx..',
      '.s..xxvvt.vxxxv.',
      '.srxxvvt...vxxr.',
      '..srvvt.....vrq.',
      '..srrt..........',
      '...rqrs.........',
      '.....rq.........',
      '................'
    ]);
    const p = f % 3; if (p === 0) px.line(10, 0, 14, 4, '1').set(12, 2, 'v'); else if (p === 1) px.line(11, 1, 13, 3, '2').set(12, 2, 'v'); else px.set(10, 1, '2').set(11, 1, '1').set(13, 3, '1').set(14, 3, '2').set(12, 2, 'v'); return px;
  }, (px, f) => { [[13, 6, 0], [3, 13, 5], [1, 6, 9]].forEach(([x, y, k]) => { const t = (f + k) % 12 - 5, u = Math.round(x - t * 0.8), v = Math.round(y + t * 0.8); [[0, 0, 'w'], [1, 0, 'w'], [2, 0, 'O'], [1, -1, 'w'], [0, 1, 'O'], [1, 1, '1']].forEach(([i, j, c]) => { if (px.get(u + i, v + j) === '.') px.set(u + i, v + j, c); }); }); });

  /* ---- the needle looks for a voice, and the cloth trembles */
  live('radio', 14, 110, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.....eeddcc.....',
      '...eedddddccc...',
      '..eddddddddccb..',
      '..edEcEcEcEcdb..',
      '.eddcEcEcEcEccb.',
      '.edcEcEcEcEcEcb.',
      '.eddcEcEcEcEccb.',
      '.eddEcEcEcEcdcb.',
      '.eddddddddddccb.',
      '.edvxXXXXXxvtcb.',
      '.edvXXXXXXXvtcb.',
      '.eddddddddddccb.',
      '.eddvtddddvtdcb.',
      '.cbbbbbbbbbbbaa.',
      '................'
    ]);
    const x = [5, 5, 6, 8, 9, 9, 8, 7, 7, 8, 7, 6, 5, 5][f], on = f > 3 && f < 11 && f % 2; if (on) for (let y = 4; y < 9; y++) for (let u = 4; u < 12; u++) if (px.get(u, y) === 'E' && Math.hypot(u - 7.5, y - 6) < 3) px.set(u, y, 'w'); return px.rect(x, 10, 1, 2, 'r').set(x, 11, 'q');
  }, (px, f) => { if (f > 3 && f < 11) { const k = f % 3; px.set(0, 6, k ? 'x' : '.').set(0, 7, k ? 'x' : '.').set(15, 6, k ? 'x' : '.').set(15, 7, k ? 'x' : '.'); if (k === 2) px.set(0, 4, 'v').set(15, 4, 'v').set(0, 9, 'v').set(15, 9, 'v'); } });

  /* ---- a train crosses the screen, and the first row holds its breath */
  live('cinema', 18, 110, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.srrqrrqrrqrrqp.',
      '.rrqqrrqqrrqqqp.',
      '.vxvvxvvxvvxvvt.',
      '.srqwwwwwwwwsqp.',
      '.srqwwwwwwwwsqp.',
      '.srqwwwwwwwwrqp.',
      '.srqwwwwwwwwrqp.',
      '.srqwwwwwwwwrqp.',
      '.rrqaaaaaaaarqp.',
      '.pp43aa43aa43pp.',
      '.p4bba4bba4bbap.',
      '.pbbbaabbbaabbb.',
      '.aabaaabbaaabba.',
      '.qqqqpqqqqpqqqp.',
      '................'
    ]);
    const x = 10 - f; for (let y = 0; y < 5; y++) for (let u = 0; u < 8; u++) px.set(4 + u, 4 + y, y > 3 ? '3' : f % 5 === 3 ? '1' : u + y < 3 ? 'w' : '1'); ['...4...', '.k4k44.', 'kkk4k4k', 'k.k.k.k'].forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] !== '.' && x + i - 2 >= 0 && x + i - 2 < 8) px.set(4 + x + i - 2, 4 + j + 1, r[i] === 'k' ? '5' : '4'); }); return px;
  });

  /* ---- the last brick clicks into place */
  const BRICK = ['.ab.ab.ab.', 'aabbabbabb', 'abbbbbbbbc', 'bbbbbbbbbc', 'cccccccccc'];
  live('plastic', 16, 90, function (px, f) {
    const up = [0, 0, 0, 1, 2, 3, 3, 3, 3, 1, 0, 0, 0, 0, 0, 0][f], brick = (x, y, w, m) => { px.rect(x, y + 1, w, 5, m[1]).rect(x, y + 1, w, 1, m[0]).rect(x, y + 1, 1, 4, m[0]).rect(x + w - 1, y + 2, 1, 4, m[2]).rect(x, y + 5, w, 1, m[2]); for (let i = 1; i < w - 1; i += 3) px.rect(x + i, y, 2, 1, m[0]).set(x + i + 1, y, m[1]); px.set(x + 1, y + 2, 'w'); };
    brick(1, 9, 7, 'onm'); brick(8, 9, 7, 'xvt'); brick(3 - (up > 2 ? 1 : 0), 3 - Math.min(up, 2) + 0, 10, 'srq'); if (up) px.rect(1, 9, 14, 1, '.').rect(2, 9, 2, 1, 'o').rect(5, 9, 2, 1, 'o').rect(9, 9, 2, 1, 'x').rect(12, 9, 2, 1, 'x'); return px;
  }, (px, f) => { if (f === 10) px.set(2, 8, 'X').set(13, 8, 'X').set(1, 7, 'x').set(14, 7, 'x'); });

  /* ---- where the mold grows, the small dots go out */
  live('penicillin', 16, 130, function (px, f) {
    const g = [1, 1, 1, 0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1][f]; for (let y = 1; y < 14; y++) for (let x = 1; x < 14; x++) { const u = x - 7, v = y - 6.5, d = Math.hypot(u, v * 1.06), l = -u - v; if (d < 6.2) px.set(x, y, d > 5.1 ? (l > 2 ? 'w' : l > -2 ? 'O' : 'o') : l > 0 ? 'E' : 'e'); }
    [[4, 3], [10, 3], [11, 6], [3, 7], [4, 10], [8, 2], [9, 10], [6, 11], [11, 8], [3, 5]].forEach(([x, y]) => { if (Math.hypot(x - 7, y - 6) > 3.1 + g * 0.7) px.set(x, y, 't'); }); for (let y = 2; y < 12; y++) for (let x = 2; x < 13; x++) { const u = x - 7, v = y - 6, d = Math.hypot(u, v) + (G.hash(x, y, 4) - 0.5) * 0.7; if (d < 2.4 + g * 0.5) px.set(x, y, d > 1.7 + g * 0.5 ? 'w' : u + v < -1 ? 'j' : u + v < 0.5 ? 'i' : u + v < 2.5 ? 'h' : 'g'); }
    return before(px, new G.Px(16, 16).stamp(6, 10, ['.ssrwwww.', 'srrrwwwU.', 'rrrqwUUZ.', '.qqqZZZ..']));
  }, (px, f) => px.star(8, 11, f - 11));

  /* ---- pictures come and go on the screen */
  live('television', 20, 110, function (px, f) {
    px.stamp(0, 0, [
      '..3.........3...',
      '...3.......4....',
      '....3.....4.....',
      '.....3...4......',
      '..eeeeeeeeeedd..',
      '.edddddddddddcb.',
      '.dIIIIIIIIIcdvb.',
      '.dIoooooooIctcb.',
      '.dIoooooooIcccb.',
      '.dIoooooooIcvcb.',
      '.dIoooooooIctcb.',
      '.dIoooooooIcccb.',
      '.dIIIIIIIIIcccb.',
      '.cbbbbbbbbbbbba.',
      '...a........a...',
      '................'
    ].map((r, j) => j ? r : '................'));
    const s = f < 7 ? 0 : f < 9 ? 1 : f < 18 ? 2 : 1; for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { let c; if (s === 1) c = G.hash(x, y + f * 7, 3) > 0.5 ? 'w' : '4'; else if (s === 0) { const hill = y > 2 + (x > 3 ? 0 : 1) - (x === 5 ? 1 : 0); c = hill ? (x > 4 ? 'h' : 'i') : 'o'; if ((x === 1 || x === 2) && y < 2) c = y - x === -1 || true ? 'x' : 'v'; } else { const b = Math.abs(((f - 9) % 6) - 3), bx = (f - 9) * 0.8; c = y > 3 ? 'B' : 'z'; if (Math.abs(x - bx) < 1 && Math.abs(y - b) < 1) c = 'x'; } px.set(3 + x, 7 + y, c); } return px.set(3, 7, s === 1 ? 'w' : 'O');
  });

  /* ---- the heart beats */
  live('hospital', 14, 100, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '....11111112....',
      '....wwwwwww2....',
      '....wwwwwww2....',
      '....wwwwwww2....',
      '....wwwwwww2....',
      '.111wwwwwww2223.',
      '.www1wwwww12113.',
      '.wnow1111111no3.',
      '.wmnwwwwwww1mn3.',
      '.wwwwHFFFH11113.',
      '.wnowFOOOF1no13.',
      '.wmnwFoFoF1mn13.',
      '.wwwwFoFoF11113.',
      '.hihhFoFoFhihgf.',
      '................'
    ]);
    const beat = [0, 0, 2, 1, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0][f]; return px.stamp(5, 2, beat > 1 ? ['ss.rr', 'sSsrr', 'srrrr', '.srr.', '..r..'] : beat ? ['rr.rr', 'rsrrr', 'rrrrq', '.rrq.', '..q..'] : ['.....', '.r.r.', 'rsrrq', '.rrq.', '..q..']);
  });

  /* ---- evening: a lamp goes on upstairs, then one below */
  live('modern_house', 16, 140, function (px, f) {
    const a = f > 3 && f < 13, b = f > 5 && f < 14; px.stamp(0, 0, [
      '................',
      '...wwwwwwwwwww..',
      '...1ooOonm1dc1..',
      '...1oOonnm1dc1..',
      '...1Oonnmm1dc1..',
      '...1ooonnm1dc1..',
      '...33333333332..',
      '.wwwwwwwwwwwww1.',
      '.1oOonnmm1vvt12.',
      '.1OoonnmO1vvt12.',
      '.1oonnmOo1vxt12.',
      '.1onnmOoo1vvt12.',
      '.1nnmOoon1vvt12.',
      '.hh2222222222hg.',
      '.ihhhihhhihhhgf.',
      '................'
    ]);
    if (a) px.rect(4, 2, 6, 4, 'x').rect(4, 2, 6, 1, 'v').rect(5, 3, 2, 1, 'w').rect(7 + (f >> 2) % 2, 3, 2, 3, 't').rect(7 + (f >> 2) % 2, 3, 2, 1, 'c'); if (b) px.rect(2, 8, 7, 5, 'x').rect(2, 8, 7, 1, 'v').rect(3, 9, 2, 1, 'w').rect(3, 11, 4, 1, 'u').rect(3, 12, 4, 1, 't'); return px;
  });

  /* ---- a little goes in, much comes out */
  live('transistor', 14, 100, px => px.stamp(0, 0, [
    '................',
    '....55555555....',
    '...5444555III...',
    '...54345555II...',
    '...5545555III...',
    '...5555555III...',
    '...55555555II...',
    '...IIIIIIIIII...',
    '....12.12.12....',
    '....13.13.13....',
    '...13..13..13...',
    '...13..13..13...',
    '..13...13...13..',
    '..13...13...13..',
    '..24...24...24..',
    '................'
  ]), (px, f) => { const l = [[2, 14], [2, 12], [3, 10], [4, 8]], r = [[10, 8], [11, 10], [12, 12], [12, 14]]; if (f > 0 && f < 5) { const q = l[f - 1]; px.set(q[0], q[1], 'X').set(q[0], q[1] - 1, 'x'); } if (f === 5 || f === 6) px.star(6, 4, f === 5 ? 1 : 2); if (f > 6 && f < 11) { const q = r[f - 7]; px.set(q[0], q[1], 'w').set(q[0] + 1, q[1], 'X').set(q[0], q[1] - 1, 'X').set(q[0] + 1, q[1] - 1, 'x').set(q[0] - 1, q[1], 'v').set(q[0] + 2, q[1], 'v'); } });

  /* ---- cell after cell drinks the light */
  live('solar_panel', 14, 110, function (px, f) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) { const X = x + 3 - Math.round(y * 0.3), gx = x % 4 === 3, gy = y === 3, k = (x >> 2) + (y > 3 ? 1 : 0), t = f - 1 - k * 2; let c = gx || gy ? '2' : y % 4 + x % 4 < 1 ? 'o' : y % 4 + x % 4 < 2 ? 'n' : y % 4 + x % 4 < 4 ? 'm' : 'l'; if (!(gx || gy) && t >= 0 && t < 4) c = t === 1 || t === 2 ? (y % 4 + x % 4 < 2 ? 'w' : 'O') : 'n'; px.set(X, 4 + y, c); if (x === 10) px.set(X + 1, 4 + y, '4'); }
    return px.rect(3, 3, 12, 1, 'w').set(14, 3, '2').rect(1, 12, 12, 1, '3').set(1, 12, '1').rect(3, 13, 1, 1, '4').rect(9, 13, 1, 1, '5').rect(2, 14, 3, 1, '4').rect(8, 14, 3, 1, '5');
  }, (px, f) => { [[1, 1, 'x'], [2, 1, 'X'], [1, 2, 'X'], [2, 2, 'x'], [4, 1, 'v'], [1, 4, 'v'], [0, 0, 'v'], [3, 3, 'v']].forEach(([x, y, c], i) => { if (i < 4 || f % 4 < 2) px.set(x, y, c); }); });

  /* ---- three long blades */
  live('wind_turbine', 12, 120, function (px, f) {
    px.rect(7, 7, 2, 7, '1').rect(8, 7, 1, 7, '3').rect(7, 8, 1, 6, 'w').rect(5, 14, 6, 1, 'h').set(4, 14, 'g').set(11, 14, 'g').set(6, 13, 'i').set(10, 13, 'h');
    return before(px, fine(new G.Px(16, 16), 0, 0, 15, 15, (x, y) => { const u = x - 7.5, v = y - 6.5, a = (f / 12 / 3 - 0.25) * TAU; for (let k = 0; k < 3; k++) { const b = a + k * TAU / 3, along = u * Math.cos(b) + v * Math.sin(b), across = -u * Math.sin(b) + v * Math.cos(b); if (along < 0 || along > 6.3) continue; const w = along < 1.4 ? 0.7 : 1.5 - along * 0.16; if (across > -0.55 && across < w - 0.1) return along > 5 ? 'r' : across > w - 0.8 ? '2' : 'w'; } return null; }).rect(7, 6, 2, 2, '3').set(7, 6, 'w'));
  });

  /* ---- signals run in over the legs and out again */
  const LEGS = [4, 6, 9, 11];
  live('microchip', 14, 100, function (px, f) {
    LEGS.forEach(k => px.set(1, k, '1').set(2, k, '3').set(13, k, '2').set(14, k, '4').set(k, 1, '1').set(k, 2, '3').set(k, 13, '2').set(k, 14, '4')); px.stamp(3, 3, ['4444444445', '4333333355', '43555555II', '4355xxv5II', '435xXxvtII', '435xxvvtII', '4355vvt5II', '43555555II', '455IIIIIII', '5IIIIIIIII']).set(4, 4, '1');
    if (f > 3 && f < 7) px.rect(7, 6, 2, 1, 'w').rect(6, 7, 4, 2, f === 5 ? 'w' : 'X').rect(7, 9, 2, 1, 'X'); return px;
  }, (px, f) => { const run = (t, k, s) => { if (t < 0 || t > 3) return; const a = [1, 2, 3, 4][t]; if (s) px.set(15 - a, k, 'X').set(15 - k, 15 - a, 'x'); else px.set(a, k, 'X').set(k, a, 'x'); }; run(f - 1, 6, 0); run(f - 2, 11, 0); run(3 - (f - 6), 4, 1); run(3 - (f - 7), 9, 1); });

  /* ---- a few lines are written, and the cursor blinks */
  live('computer', 18, 110, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '..UUUUUUUUUUUY..',
      '..UllllllllllY..',
      '..UllllllllllZ..',
      '..UllllllllllZ..',
      '..UllllllllllZ..',
      '..UllllllllllZ..',
      '..UllllllllllZ..',
      '..UYYYYYYYYYvZ..',
      '..YZZZZZZZZZZZ..',
      '.....YZZZZ......',
      '.UUUUUUUUUUUUUY.',
      '.UYZYZYZYZYZYZZ.',
      '.UZYZYZYZYZYZYZ.',
      '.ZZZZZZZZZZZZZZ.',
      '................'
    ]);
    const L = [[4, 3, 'HHHH'], [4, 5, 'xx.ooo'], [6, 6, 'CC']]; let n = f < 3 ? 99 : f - 3; if (f > 15) n = 99; L.forEach(([x, y, s]) => { for (let i = 0; i < s.length; i++) { if (n <= 0) return; if (s[i] !== '.') px.set(x + i, y, s[i]); n--; } }); if (f % 4 < 2) px.set(9, 6, 'w'); return px.set(3, 2, 'm').set(4, 2, 'm').set(3, 3, 'm');
  });

  /* ---- it blinks, looks at you and waves */
  live('robot', 18, 110, function (px, f) {
    const t = f > 5 && f < 13 ? 1 : 0, shut = f === 2 || f === 14; px.stamp(0, 0, [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '....12222334....',
      '...1222223334...',
      '.2.122rx22334.4.',
      '.2.1222223334.4.',
      '.3.2233333344.5.',
      '....444..555....',
      '................'
    ]);
    if (t) { const s = f % 2; px.rect(14, 11, 1, 3, '.').rect(13, 9, 1, 2, '3').set(14, 8, '3').set(14, 7, '2').set(14 - s, 6, '2').set(13 + (s ? -1 : 1), 5, '.').set(14 - s, 5, '1'); } px.stamp(t, 0, ['................', '.......' + (f % 6 < 3 ? 'r' : 's') + '........', '.......4........', '....w1222234....', '...w122222334...', '...1IIIIIIII4...', '..41IIIIIIII45..', '..41IIIIIIII45..', '...1IIIIIIII4...', '....23333344....']);
    [5, 8].forEach(x => { if (shut) px.rect(x + t, 7, 2, 1, 'o'); else px.rect(x + t, 6, 2, 2, 'o').set(x + t, 6, 'w'); }); return px.rect(6 + t, 8, 3, 1, t ? 'O' : 'n');
  });

  /* ---- a globe in its net, and words that run along the threads */
  const ROUND = [1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 2, 1];
  live('internet', 14, 110, function (px) {
    for (let y = 1; y < 14; y++) for (let x = 1; x < 14; x++) { const u = x - 7, v = y - 7, d = Math.hypot(u, v), l = -u * 0.6 - v * 0.8, a = Math.abs(u), net = v === 0 || Math.abs(v) === 4 || u === 0 || a === ROUND[y]; if (d < 6.7) px.set(x, y, net ? (l > 2 ? 'O' : l > -3 ? 'o' : 'n') : l > 3.6 ? 'n' : l > -2.4 ? 'm' : 'l'); }
    return px;
  }, (px, f) => {
    const run = (x, y, a, b) => { if (px.get(x, y) === '.') return; px.set(x, y, 'w').set(x - a, y - b, 'x').set(x - a * 2, y - b * 2, 'v'); }; if (f < 13) run(1 + f, 7, 1, 0); if (f > 0) run(14 - f, 11, -1, 0); run(7, 1 + (f + 5) % 14, 0, 1); const y = 13 - (f + 9) % 14; if (y > 0) run(7 + ROUND[y], y, 0, -1);
  });

  /* ---- a picture slides in, and a note pops up */
  live('smartphone', 20, 90, function (px, f) {
    px.stamp(4, 1, ['.555555.', '5444444I', '5......I', '5......I', '5......I', '5......I', '5......I', '5......I', '5......I', '5......I', '5......I', '5......I', '5554I55I', '.IIIIII.']);
    const s = [0, 0, 0, 0, 2, 4, 6, 6, 6, 6, 6, 6, 6, 6, 4, 2, 0, 0, 0, 0][f], A = ['nnnnnn', 'rrnxxn', 'rqnxvn', 'nnnnnn', 'iinCCn', 'ihnCAn', 'nnnnnn', 'wonvvn', 'oonvtn', 'nnnnnn'], B = ['oooooo', 'ooxxoo', 'ooxxoo', 'oooooo', 'oowwoo', 'owwwwo', 'ihooii', 'iiiihh', 'hihhhh', 'hhhhgh'];
    for (let y = 0; y < 10; y++) for (let x = 0; x < 6; x++) { const u = x + s; px.set(5 + x, 3 + y, u < 6 ? A[y][u] : B[y][u - 6]); } if (f > 8 && f < 13) px.rect(6, 4, 4, 2, 'w').set(7, 6, 'w').set(7, 4, 'r').set(8, 4, 'r').set(7, 5, 'r').set(8, 5, 'r'); return px;
  });

  /* ---- a flame that trembles, and smoke */
  live('rocket', 8, 90, (px, f) => px.stamp(0, f % 4 === 1 ? -1 : 0, [
    '................',
    '.......sr.......',
    '......srrq......',
    '......w112......',
    '.....ww1123.....',
    '.....wnm123.....',
    '.....wml123.....',
    '.....ww1123.....',
    '.....rrrrqq.....',
    '....sww1123q....',
    '...srww1123rq...',
    '...sr.4445.qp...',
    '...q........p...'
  ]), (px, f) => {
    const s = f % 4 === 1 ? -1 : 0; [['.uxxv.', '.vXXv.', '..xx..', '..v...'], ['.vXxu.', 'uvXXvu', '.vxxv.', '..xv..', '...u..'], ['.uxXv.', '.vXXx.', '..xv..'], ['.vXXu.', '.uxXv.', '.vxxu.', '...v..']][f % 4].forEach((r, j) => px.stamp(5, 12 + s + j, [r]));
    for (let i = 0; i < 3; i++) { const t = (f + i * 3) % 8; if (t < 6) { px.set(4 - (t >> 1), 14 + (i % 2) - (t >> 2), t < 3 ? 'w' : '1').set(11 + (t >> 1), 14 + ((i + 1) % 2) - (t >> 2), t < 3 ? '1' : '2'); } }
  });
})();
