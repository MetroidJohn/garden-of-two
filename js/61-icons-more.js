/* Item pictures: what was thought up once there was weather to fear, laws to read, stone that ran out and towns that wrote to each other (design/MORE.md),
   and the six raw materials for it. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }
  const pic = (rows, x, y) => new G.Px(16, 16).stamp(x || 0, y || 0, rows);

  /* ================================================================ raw materials */
  /* ---- white rock in layers, with a shell from the time when it was the bottom of a sea; a light runs over its ribs */
  G.defIcon('limestone', [
    '................',
    '................',
    '.....wwwwww.....',
    '..wwwwwwwwwww2..',
    '.wwwwwwwwwww123.',
    '.EEEEEEEEEE1223.',
    '.EEcdcdcEEE1223.',
    '.ecEcEcEcee2233.',
    '.EcEcEcEcEE1223.',
    '.EEcEcEcEEE1233.',
    '.EEEcEcEEEE1233.',
    '.eeeeceeeee2334.',
    '.YUYYYYUYY2334..',
    '..YYYYYYY234....',
    '................',
    '................'
  ], { n: 16, ms: 110, film(px, f) { const k = f - 2; if (k < 0 || k > 8) return; for (let y = 6; y < 12; y++) for (let x = 2; x < 9; x++) if (px.get(x, y) !== 'e' && Math.abs(x - 1.5 - k) < 1) px.set(x, y, px.get(x, y) === 'E' ? 'w' : 'J'); } });

  /* ---- a bright vein in a dark stone */
  G.defIcon('silver_ore', [
    '................',
    '................',
    '.....44455......',
    '...4444w1555....',
    '..34441w2555I...',
    '..444ww125555I..',
    '.34441w255555I..',
    '.444w1125w155II.',
    '.44w1255ww1255I.',
    '.5441255w1w25II.',
    '.555445ww125III.',
    '..55555125IIII..',
    '..5555555IIIII..',
    '....IIIIIII.....',
    '................',
    '................'
  ], F.twinkle([[7, 3, 1], [9, 8, 5], [4, 8, 9]], { n: 16, ms: 110 }));

  /* ---- red crystals grow out of a gray stone; they light up one after the other */
  const CRYSTAL = [[4, 5, 8], [7, 2, 11], [11, 6, 7]];
  live('cinnabar', 16, 110, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.......s........',
      '......srr.......',
      '......srrq......',
      '......srrq......',
      '..s...srrq......',
      '..srr.srrq..s...',
      '..srrqsrrqssrr..',
      '...srrsrrqsrrq..',
      '...srrsrrqsrqq..',
      '..2srrrrrqrrq4..',
      '.12232rrqqq4345.',
      '.22332333434445.',
      '.3333443444455..',
      '..44444455555...',
      '................'
    ]);
    const k = Math.floor((f - 1) / 4); if (f > 0 && k < 3 && (f - 1) % 4 < 3) { const [x, y0, h] = CRYSTAL[k], t = (f - 1) % 4; for (let y = y0; y < y0 + h; y++) for (let i = -2; i < 3; i++) if ('srq'.includes(px.get(x + i, y)) && Math.abs(y - y0 - t * h / 2.4) < 1.6) px.set(x + i, y, px.get(x + i, y) === 's' ? 'w' : px.get(x + i, y) === 'r' ? 'S' : 's'); } return px;
  });

  /* ---- a boll has opened; a tuft of it flies away */
  G.defIcon('cotton', [
    '................',
    '.....www.ww.....',
    '...wwwwwwww1....',
    '..wwwwwwwwww1...',
    '..wwwww1wwww12..',
    '.wwww1wwww1ww12.',
    '.wwww1wwww1w112.',
    '.1wwwww1wwww112.',
    '.d11ww1w1ww122b.',
    '.ddc11ccd112bbb.',
    '..dccddccbccbb..',
    '...dcccccbbb....',
    '.jii..cbb.hhg...',
    '..ihhhgcbhhg....',
    '....gg.cb.......',
    '................'
  ], { n: 16, ms: 120, over(px, f) { const t = f - 3; if (t < 0 || t > 11) return; const x = Math.round(9 + t * 0.6 + Math.sin(t * 0.9)), y = Math.round(2 - t * 0.3); px.set(x, y, 'w').set(x + 1, y, 'w').set(x, y + 1, '1'); if (t < 8) px.set(x + 1, y + 1, 'w').set(x + 1, y - 1, 'w'); } });

  /* ---- roasted beans that hop, and a ripe cherry */
  const BEAN = ['..cccb..', '.dcccbb.', 'dccaaabb', 'cabbbaab', 'bbbbbbba', '.bbbbba.', '..aaaa..'], BEAN2 = ['..ddcc..', '.eddccc.', 'edcaaacc', 'dbccccab', 'cccccccb', '.ccccbb.', '..bbbb..'];
  live('coffee_bean', 14, 110, function (px, f) {
    const up = t => [0, 1, 2, 2, 1][t] || 0; px.stamp(8, 1, ['...hh..', '..ihhg.', '.ihhg..', '.hg....', '.g.....']).stamp(9, 5, ['.ss.', 'srrq', 'rrrq', '.qq.']).set(10, 5, 'g');
    return before(before(px, pic(BEAN, 1, 2 - up(f - 7))), pic(BEAN2, 5, 8 - up(f - 2)));
  });

  /* ---- a bunch of pepper that swings on its stalk */
  live('spice', 14, 130, function (px, f) {
    const a = Math.sin(f / 14 * TAU) * (f < 8 ? 1.4 : 0.8), r = [[-3, 0, 'r'], [-1, 0, 'u'], [1, 0, 'r'], [3, 0, 'v'], [-2, 2, 'r'], [0, 2, 'r'], [2, 2, 'u'], [-1, 4, 'u'], [1, 4, 'r'], [0, 6, 'r']], up = { r: ['s', 'r', 'q'], u: ['x', 'u', 'r'], v: ['x', 'v', 't'] };
    px.stamp(1, 1, ['..iihh....hh..', '.jiihhg.ihhhg.', 'jiihhg.iihhgg.', '.hhgg.cghhgg..', '......cb.g....']); r.forEach(([x, y, c]) => { const X = Math.round(7 + x + a * (y + 2) / 7), Y = 6 + y; px.rect(X, Y, 2, 2, up[c][1]).set(X, Y, up[c][0]).set(X + 1, Y + 1, up[c][2]); }); return px;
  });

  /* ================================================================ stone, clay and the first metals */
  /* ---- a boot on a bone; it glides, and leaves a line in the ice */
  live('ice_skates', 14, 110, function (px, f) {
    const x = [0, 0, 1, 2, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0][f]; px.rect(1, 13, 14, 2, 'o').rect(1, 13, 14, 1, 'O').set(4, 14, 'n').set(5, 14, 'n').set(10, 14, 'n').set(1, 14, 'n').set(14, 13, 'o');
    if (x) px.rect(1, 13, x, 1, 'w'); return before(px, pic(['.UwUw....', '.wUwUY...', '.dcccb...', '.dcccb...', '.dcrcb...', '.dccccb..', '.dccrccb.', '.dcccccb.', '.bbbbbbbb', '..E...E..', 'wwEEEEEEe', '.eeeeeeee'], 1 + x, 1));
  }, (px, f) => { if (f > 1 && f < 6) px.set(f - 1, 12, 'w').set(f - 2, 11 - (f % 2), 'O'); });

  /* ---- they have taken hold of each other, and neither gives way */
  const FIGHTER = ['..bb....', '.bbb7...', '.b777...', '..77....', 'srrr777.', 'srrrq777', 'srrrq.7.', '.rrrq...', '.ccbb...', '.8..88..', '88...8..', 'bb...bb.'], RIVAL = { b: 'k', s: 'o', r: 'n', q: 'm', c: 'l', 8: '9', 7: '8' };
  live('wrestling_ring', 14, 130, function (px, f) {
    const a = [0, 0, 1, 1, 0, 0, -1, -1, -1, 0, 1, 0, 0, 0][f], d = f > 5 && f < 9 ? 1 : 0; px.oval(7.5, 12.6, 6.6, 2.2, 'P').oval(7.2, 12.3, 5.4, 1.4, 'Q'); const q = new G.Px(16, 16), p = new G.Px(16, 16);
    FIGHTER.forEach((r, j) => { const s = j < 9 ? a : 0; for (let i = 0; i < 8; i++) if (r[i] !== '.') { q.set(1 + i + s + (j < 4 && d ? 0 : 0), 2 + j, r[i]); p.set(14 - i + s, 2 + j, RIVAL[r[i]] || r[i]); } }); return before(before(px, p), q);
  }, (px, f) => { const t = f - 2; if (t >= 0 && t < 3) px.set(1 - (t > 1 ? 1 : 0), 13 - t, 'Q').set(2, 14 - t, 'E'); const s = f - 6; if (s >= 0 && s < 3) px.set(14 + (s > 1 ? 1 : 0), 13 - s, 'Q').set(13, 14 - s, 'E'); });

  /* ---- a thread of smoke that winds */
  G.defIcon('incense', [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '....VqruqrqV....',
    '..JJJttttttttW..',
    '..JtttttttttWW..',
    '..tJWtJWtJWtWV..',
    '...tttttttWWV...',
    '....tWWWWWVV....',
    '....W......V....',
    '................'
  ], { n: 12, ms: 130, over(px, f) {
    for (let j = 0; j < 8; j++) { const y = 7 - j, w = 0.5 + j * 0.32, a = j * 0.95 - f / 12 * TAU, x = 7.4 + Math.sin(a) * w; px.set(x, y, j < 2 ? 'w' : j < 5 ? 'B' : 'A'); if (j > 1 && j < 6) px.set(x + (Math.cos(a) > 0 ? 1 : -1), y, j < 4 ? 'w' : 'B'); } px.set(6, 8, f % 4 < 2 ? 'x' : 'u').set(7, 8, f % 3 ? 'v' : 'x').set(9, 8, f % 5 < 2 ? 'v' : 'r');
  } });

  /* ---- a drop falls in the dark, and rings run over the water */
  live('cistern', 16, 110, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.......Ee.......',
      '.....EEEeed.....',
      '...wEEeeeeddd...',
      '..wEEKKKKKKddc..',
      '..EEKKKKKKKKdc..',
      '.wEKKKK55KKKKdc.',
      '.EeKKK5555KKKdc.',
      '.EeKKK5555KKKdc.',
      '.Ee..........dc.',
      '.Ee..........dc.',
      '.Ee..........cc.',
      '.w1..........34.',
      '.w1112222223334.',
      '.22333333344445.',
      '................'
    ]);
    const t = f - 7; for (let y = 9; y < 13; y++) for (let x = 3; x < 13; x++) { const d = Math.hypot(x - 7.5, (y - 10.5) * 2.4); px.set(x, y, t >= 0 && t < 5 && Math.abs(d - 0.6 - t * 1.4) < 0.8 ? 'O' : y < 10 ? 'l' : (x + y * 3) % 7 < 2 ? 'n' : 'm'); }
    if (f > 1 && f < 7) px.set(7, 1 + f + (f > 4 ? 1 : 0), 'O').set(7, f + (f > 4 ? 1 : 0), 'n'); return px;
  });

  /* ---- the sea stands higher than the roof behind it, and stays outside */
  live('dike', 12, 130, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '................',
      '................',
      '......ih........',
      '.....iihh.......',
      '.....1ihhg......',
      '.....12ihhg.....',
      '....1122ihhg....',
      '....11223ihhg...',
      '....12223hihhgg.',
      '...112233hhihhg.',
      '...122233hhhihg.',
      '...1222334hhhhg.',
      '..11222334hhhgg.',
      '..aaaaaaaaaaaa..'
    ]);
    for (let x = 1; x < 7; x++) { const top = Math.round(5.4 + Math.sin(f / 12 * TAU) * 0.7 + 0.8 * Math.sin(x * 1.2 - f / 12 * TAU)); for (let y = top; y < 14; y++) if (px.get(x, y) === '.') px.set(x, y, y === top ? 'w' : y === top + 1 ? 'O' : y < 8 ? 'n' : (x * 2 + y + (f >> 1)) % 7 === 0 ? 'n' : 'm'); }
    return before(px, new G.Px(16, 16).stamp(9, 8, ['..ss..', '.srrq.', 'srrrrq', '.UncY.', '.UUcY.']));
  }, (px, f) => { if (f > 1 && f < 6) px.set(5 + (f >> 1), 4 - (f >> 1), 'w').set(4, 3 + (f > 3 ? 1 : 0), 'O').set(7, 4 - (f >> 1), 'O'); const t = (f + 4) % 12; if (t < 7) px.set(13 + (t >> 2), 7 - (t >> 1), t < 4 ? 'w' : '1'); });

  /* ---- the tide comes and goes under the floor, and somebody has light on */
  live('stilt_house', 14, 140, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '......eEee......',
      '....eEeeEedd....',
      '...EeeEdeEeedc..',
      '..EeEdEeeEdeedc.',
      '.dcdcddcdcdccdc.',
      '..dbccbccbccba..',
      '..dbcaacbcxxba..',
      '..dbcaacbcxvba..',
      '..dbcaacbccbba..',
      '.edddddddddddcb.',
      '...cb.ede..cb...',
      '...cb.e.e..cb...',
      '...cb.ede..cb...'
    ]);
    const up = f > 3 && f < 10 ? 1 : 0; for (let x = 1; x < 15; x++) for (let y = 13 - up; y < 15; y++) { const post = (x === 3 || x === 4 || x === 11 || x === 12) && y === 13 - up; px.set(x, y, post ? 'O' : (x * 3 + y * 5 + f) % 9 < 2 ? 'o' : y > 13 ? 'm' : 'n'); } if (f % 7 === 3) px.set(10, 7, 'v').set(11, 7, 'x'); return px;
  });

  /* ---- it cannot make up its mind, and then it can */
  const TIP = [0, 0, 1, 2, 2, 1, 0, -1, -2, -1, 0, 1, 1, 0, 0, 0, 0, 0];
  live('scales', 18, 110, function (px, f) {
    const a = TIP[f]; px.rect(7, 2, 2, 12, 'v').rect(7, 2, 1, 12, 'x').rect(8, 3, 1, 11, 't').set(7, 1, 'x').set(8, 1, 'v').rect(5, 13, 6, 1, 'v').rect(4, 14, 8, 1, 't').set(5, 13, 'x').set(4, 14, 'v');
    for (let x = 1; x < 15; x++) px.set(x, 3 + Math.round((x - 7.5) / 6.5 * a), x < 8 ? 'x' : 'v'); [[1, -a], [10, a]].forEach(([x, d], i) => { const y = 3 + d; px.rect(x, y + 6, 5, 1, 'x').rect(x + 1, y + 7, 3, 1, 't').set(x + 4, y + 6, 'v'); if (i) px.rect(x + 1, y + 5, 3, 1, '3').set(x + 1, y + 5, '1').set(x + 2, y + 4, '2'); else px.rect(x + 1, y + 5, 3, 1, 'r').set(x + 1, y + 5, 's').set(x + 2, y + 4, 's'); }); return px;
  }, (px, f) => { [[1, -TIP[f]], [10, TIP[f]]].forEach(([x, d]) => { const y = 3 + d; for (let j = 1; j < 6; j++) [2 - j * 0.45, 2 + j * 0.45].forEach(u => { const X = Math.round(x + u); if ('.kaVI5p4b'.includes(px.get(X, y + j))) px.set(X, y + j, 'e'); }); }); });

  /* ---- down it goes, and a flower stays in the wax */
  live('seal', 16, 100, function (px, f) {
    const y = [0, 0, 1, 3, 4, 4, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0][f]; px.stamp(0, 10, ['...UwwwwwwwwU...', '..UwwrrrrrrwwY..', '..wwrrrrrrrrwY..', '..UwqrrrrrrqwY..', '..YUwqqqqqqwYY..']); px.stamp(4, 11, ['.srrrrq.', 'srrrrrrq', 'qrrrrrqq', '.qqqqqq.']);
    if (y < 3) px.stamp(6, 11, ['.S.s', 'SqqS', '.s.S']).set(7, 12, 'x').set(8, 12, 'x'); px.stamp(5, y, ['', '.edc..', 'eddcb.', 'eddcb.', '.dcb..', '.dcb..', 'xvvvt.', 'xvvtW.', '.ttW..']); return px;
  });

  /* ---- one day after the other gets its mark */
  live('calendar', 16, 150, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.dccccccccccccb.',
      '..EEEEEEEEEEEe..',
      '..EExxEEEEw1Ee..',
      '..ExvvxEEw1EEe..',
      '..ExvvxEEw1EEe..',
      '..EExxEEEEw1Ee..',
      '..eeeeeeeeeeed..',
      '..EEEEEEEEEEEe..',
      '..EVEVEVEVEVEe..',
      '..EEEEEEEEEEEe..',
      '..EVEVEVEVEVEe..',
      '..EEEEEEEEEEEd..',
      '..eEVEVEVEVEed..',
      '...ee.eeee.dd...',
      '................'
    ]);
    const k = Math.min(9, f), x = 3 + (k % 5) * 2, y = 9 + Math.floor(k / 5) * 2; for (let i = 0; i < k; i++) px.set(3 + (i % 5) * 2, 9 + Math.floor(i / 5) * 2, 'r'); if (f < 10 || f % 2) px.rect(x - (x > 3 ? 1 : 0), y, x > 3 ? 3 : 2, 1, 's').set(x, y - 1, 's').set(x, y + 1, 's').set(x, y, 'r'); if (f > 13) for (let i = 0; i < 9; i++) px.set(3 + (i % 5) * 2, 9 + Math.floor(i / 5) * 2, 'V'); return px;
  });

  /* ---- it is read aloud, line by line */
  G.defIcon('law_stone', [
    '................',
    '.....1www1......',
    '....wwwwww12....',
    '...wwwvvww112...',
    '...wwvxxvw112...',
    '...wwwvvww123...',
    '...wwwwwww123...',
    '...w44444w123...',
    '...wwwwwww123...',
    '...w44w44w123...',
    '...wwwwwww123...',
    '...w44444w123...',
    '...1wwwww1234...',
    '..122222233344..',
    '..233333344455..',
    '................'
  ], { n: 16, ms: 120, film(px, f) { const k = Math.floor((f - 1) / 4); if (f < 1 || k > 2) return; const y = 7 + k * 2, n = (f - 1) % 4; for (let x = 4; x < 9; x++) if (px.get(x, y) === '4') px.set(x, y, x - 4 <= n * 1.7 ? 'u' : '4'); px.set(6, 4, f % 2 ? 'X' : 'x').set(7, 4, f % 2 ? 'X' : 'x'); } });

  /* ---- round and round, until only the heavy grains are left */
  live('gold_pan', 12, 110, function (px, f) {
    for (let y = 2; y < 14; y++) for (let x = 1; x < 15; x++) { const u = (x - 7.5) / 6.9, v = (y - 7.4) / 5.2, d = Math.hypot(u, v), a = Math.atan2(v, u) / TAU; if (d > 1) continue; const s = ((a - f / 12 + d * 0.2 - 0.12) % 1 + 1) % 1; px.set(x, y, d > 0.8 ? (v < -0.1 ? (u < 0.2 ? 'e' : 'J') : u < 0 ? 'J' : 't') : v < -0.52 ? 'W' : s < 0.4 && d > 0.2 ? (s < 0.07 ? 'E' : s < 0.24 ? 'Q' : 'P') : s < 0.5 && d > 0.3 ? 'O' : 'n'); }
    for (let x = 2; x < 14; x++) { const y = Math.round(7.4 + 5.2 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 7.5) / 6.9, 2)))); if (y > 9) px.set(x, y + 1, x < 7 ? 'W' : 'V'); } return px;
  }, (px, f) => { [[0.55, 0.36], [0.5, 0.24], [0.62, 0.14]].forEach(([d, a], i) => { const b = (f / 12 + a - 0.1) * TAU, x = Math.round(7.5 + Math.cos(b) * 6.9 * d), y = Math.round(7.9 + Math.sin(b) * 5.2 * d); px.set(x, y, 'x'); px.star(x, y, f - i * 4); }); });

  /* ---- every little tree in its own bed; they bow to the wind in turn */
  live('tree_nursery', 14, 130, function (px, f) {
    px.rect(1, 11, 14, 1, 'e').rect(1, 12, 14, 1, 'R').rect(1, 13, 14, 1, 'c').rect(1, 14, 14, 1, 'b').set(14, 11, 'd').set(14, 12, 'T').set(3, 12, 'P').set(8, 12, 'P').set(12, 12, 'P').set(5, 12, 'T').set(10, 12, 'T');
    [[1, 4, 0], [6, 1, 3], [11, 5, 6]].forEach(([x, y, k]) => { const t = (f + 14 - k) % 14, a = t > 0 && t < 4 ? 1 : 0; px.rect(x + 1, 9, 1, 3, 'c').rect(x + 2, 9, 1, 3, 'b'); const c = y < 3 ? ['.ji.', 'jihh', 'iihg', 'ihhg', 'hhgg', '.hg.', '.gg.'] : ['.ii.', 'jihg', 'ihhg', 'hhgg', '.gg.']; c.forEach((r, j) => px.stamp(x + (j < c.length / 2 ? a : 0), y + 1 + j, [r])); }); return px;
  }, (px, f) => { if (f > 9) px.set(9 + (f - 9), 1 + (f - 9), 'j'); });

  /* ================================================================ bronze */
  /* ---- one of them spins on its edge */
  live('coins', 12, 100, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '................',
      '..xxxxxx........',
      '.xXXXxxxv.......',
      '.vxxxxxvt.......',
      '.WtvtvtWV.......',
      '.xXxxxxvt.......',
      '.WtvtvtWV.......',
      '..xXxxxxvt......',
      '..WtvtvtWV......',
      '.xXxxxxvt.......',
      '.WtvtvtWV.......',
      '.xXxxxxvt.......',
      '.WtvtvtWV.......',
      '..WWWWWV........'
    ]);
    const c = Math.cos(f / 12 * Math.PI), a = Math.max(0.7, Math.abs(c) * 4.1), q = new G.Px(16, 16); for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) { const u = (x - 10.5) / a, v = (y - 10.2) / 4.2, d = Math.hypot(u, v), sun = Math.min(Math.abs(u), Math.abs(v)) < 0.14 && d < 0.6; if (d <= 1.02) q.set(x, y, a < 1 ? (y < 9 ? '1' : '3') : d > 0.74 ? (u + v < -0.5 ? 'w' : u + v < 0.6 ? '1' : '3') : d < 0.3 ? '3' : sun ? '4' : u + v > 0.3 ? '1' : '2'); } return before(px, q);
  }, (px, f) => px.star(12, 8, f - 1));

  /* ---- a dollop falls on the bricks and is spread */
  live('mortar', 16, 110, function (px, f) {
    const t = f - 3, full = f < 4 || f > 13, x = [0, 0, 0, 0, 0, 0, 0, -1, -2, -1, 1, 2, 1, 0, 0, 0][f], y = [0, 0, 0, 1, 1, 0, 0, 1, 2, 2, 2, 2, 1, 0, 0, 0][f]; px.stamp(0, 9, ['.JttttWUJttttWU.', '.ttttWVUttttWVU.', '.UUUUUUUUUUUUUY.', '.WUJttttWUJttWV.', '.VUttttWVUttWVV.']); px.rect(1, 8, 14, 1, 'U').rect(2, 8, 3, 1, 'w').rect(8, 8, 2, 1, 'w').set(14, 8, 'Y'); if (f > 5 && f < 10) px.rect(4, 7, 5, 1, 'w').set(4, 7, 'U').set(9, 7, 'U');
    if (t > 0 && t < 3) px.rect(5, 4 + t, 3, 2, 'w').set(7, 5 + t, 'U'); return before(px, pic([full ? '....wwU......dc.' : '.............dc.', full ? '...wwwwUY...edc.' : '............edc.', full ? '..wwwwwwUY.edcb.' : '...........edcb.', '.1111111123dcb..', '..3333334.4b....'], x, 1 + y));
  });

  /* ---- somebody walks in the wheel, and the stone goes up */
  const HOIST = [0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 2, 2, 1, 1, 0, 0];
  live('crane', 16, 130, function (px, f) {
    const up = HOIST[f], q = new G.Px(16, 16).stamp(1, 6, ['..EEe..', '.EaaaE.', 'EaaaaaE', 'Eaaaaad', 'eaaaaad', '.eaaad.', '..ddc..']); px.rect(1, 14, 11, 1, 'c').rect(1, 14, 5, 1, 'd').line(6, 13, 11, 1, 'd').line(7, 13, 12, 1, 'c').line(9, 6, 9, 13, 'c').line(10, 6, 10, 13, 'b').set(13, 1, '3').set(13, 2, '4');
    px.rect(11, 10 - up, 4, 3, '2').rect(11, 10 - up, 4, 1, 'w').set(11, 11 - up, '1').set(14, 11 - up, '4').rect(11, 12 - up, 4, 1, '4'); for (let k = 1; k < 3; k++) [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([a, b]) => (f >> 1) % 2 && f < 12 ? q.set(4 + (a + b) * (k > 1 ? 1.4 : 1), 9 + (b - a) * (k > 1 ? 1.4 : 1), 'd') : q.set(4 + a * k, 9 + b * k, 'e')); return before(px, q.set(4, 9, 'x'));
  }, (px, f) => { for (let y = 3; y < 10 - HOIST[f]; y++) px.set(13, y, y % 2 ? 'E' : 'e'); });

  /* ---- the bubble comes to rest in the middle */
  live('level', 18, 100, function (px, f) {
    const b = [0, 0, 0, -2, -3, -3, -2, 0, 2, 3, 2, 1, -1, -1, 0, 1, 0, 0][f], a = [0, 0, 1, 1, 1, 0, 0, -1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0][f], q = pic(['.xveeeeeeeeeevt.', '.xvddddddddddtt.', '.xvd22222222ctt.', '.vvd2HHHHHF4ctt.', '.vvd2HFFFFD4ctW.', '.vtcc4444444ctW.', '.ttbbbbbbbbbbWW.'], 0, 2);
    q.rect(6 + b + (b > 2 ? -1 : 0), 5, 3, 1, 'w').rect(6 + b + (b > 2 ? -1 : 0), 6, 2, 1, 'O').set(6, 4, '4').set(9, 4, '4'); for (let x = 0; x < 16; x++) for (let y = 0; y < 12; y++) { const c = q.get(x, y); if (c !== '.') px.set(x, y + Math.round((x - 7.5) / 8 * a), c); }
    const s = Math.round(a * 1.2); return px.stamp(6 + s, 11, ['.xv.', 'xvvt', '.vt.', '.tW.']);
  }, (px, f) => { const a = [0, 0, 1, 1, 1, 0, 0, -1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0][f]; px.set(7 + Math.round(a * 0.5), 9, 'E').set(7 + Math.round(a * 1.2), 10, 'E'); });

  /* ---- the ground trembles, a ball drops from a dragon into the mouth of a toad */
  live('quake_jar', 20, 100, function (px, f) {
    const s = f > 1 && f < 8 ? (f % 2 ? 1 : 0) : 0, t = f - 5, y = t < 0 || f > 16 ? 0 : t < 5 ? [1, 2, 3, 4, 5][t] : 9, shut = f > 9 && f < 17; px.stamp(s, 0, [
      '................',
      '......xvt.......',
      '.....xvvvt......',
      '......tWW.......',
      '.xv..xxvvt..vt..',
      '.vxvxXxvvvtvvvt.',
      '.t.vxXxvvvvtv.W.',
      '....xxvvvvvtt...',
      '....tWtWtWtWW...',
      '.....vvvvvtW....',
      '......vvvtW.....',
      '.....tttttWW....'
    ]);
    px.stamp(0, 11, ['..i.........i...', '.jihh......jihh.', '.ihhg.WWWW.ihhg.', '.hggg......hggg.']).set(3, 11, 'i').set(13, 11, 'i'); if (!shut) px.set(12, 12, 'p').set(13, 12, 'p'); px.set(1, 12, 'j').set(2, 12, 'k').set(3, 12, 'h'); px.set(1 + s, 7, 'w'); if (y < 6) px.set(13 + (y ? 0 : s), 7 + y, 'w').set(13 + (y ? 0 : s), 6 + y, y ? '1' : px.get(13, 6)); return px;
  });

  /* ---- two goldfish after each other */
  live('fish_pond', 16, 110, function (px, f) {
    for (let y = 2; y < 15; y++) for (let x = 1; x < 15; x++) { const u = (x - 7.5) / 6.9, v = (y - 8.2) / 6.1, d = Math.hypot(u, v); if (d > 1.02) continue; const k = Math.floor((Math.atan2(v, u) / TAU + 1) * 11); px.set(x, y, d > 0.79 ? (G.hash(k, 1, 7) < 0.25 ? '2' : u + v < -0.3 ? '1' : u + v < 0.7 ? '3' : '4') : d > 0.66 && v < 0 ? 'l' : (x * 2 + y * 3 + (f >> 2)) % 11 === 0 ? 'o' : 'n'); }
    [[0.75, 'u', 'v', 'r'], [0.25, 'w', 'r', '1']].forEach(([k, a, b, c]) => { const w = (f / 16 + k) * TAU, cx = 7.4 + Math.cos(w) * 2.7, cy = 8.8 + Math.sin(w) * 2.4, dx = -Math.sin(w), dy = Math.cos(w), wag = (f % 4 < 2 ? 0.5 : -0.5); for (let y = 3; y < 14; y++) for (let x = 2; x < 14; x++) { const p = (x - cx) * dx + (y - cy) * dy, q = -(x - cx) * dy + (y - cy) * dx; if (p * p / 5.5 + q * q / 1.5 < 1) px.set(x, y, p > 0.9 ? a : q < 0 ? b : a); else if (p < -1.6 && p > -3.4 && Math.abs(q - wag) < 0.5 - (p + 1.6) * 0.45) px.set(x, y, c); } }); return px;
  });

  /* ---- the storm goes over it; a door opens a little, and somebody looks out */
  live('storm_cellar', 18, 110, function (px, f) {
    const o = [0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0][f]; px.stamp(0, 4, [
      '.....jiihh......',
      '...jiihihhhg....',
      '..iih1222233gg..',
      '.jih122222233gg.',
      '.ihh2eedbeed3hg.',
      '.ihh2ddcbddc3gg.',
      '.ihh2ddcbddc3gg.',
      '.hhg2dvcbvdc3gg.',
      '.hhg2ddcbddc3gf.',
      '.hgg2ccbbccb4gf.',
      '..gg33333334ff..'
    ]);
    if (o) { px.rect(8, 8, 4, 6, 'v').rect(8, 8, 4, 1, 'u').rect(8 + (o > 1 ? 1 : 0), 9, 3 - (o > 1 ? 1 : 1), 4, 'x').rect(11, 8, 1, 6, 'e'); if (o > 1) px.rect(8, 10, 3, 4, 'b').rect(8, 11, 3, 2, '7').set(8, 11, f > 10 ? '7' : 'k').set(10, 11, f > 10 ? '7' : 'k').rect(8, 13, 3, 1, 'r'); } return px;
  }, (px, f) => { [[1, 0, 5], [3, 6, 4], [2, 11, 3]].forEach(([y, k, n], i) => { const x = (f * 2 + k) % 24 - 5; for (let q = 0; q < n; q++) if (x + q >= 0 && x + q < 16 && '.kfgh'.includes(px.get(x + q, y))) px.set(x + q, y, q === n - 1 ? 'w' : q ? 'O' : 'o'); if (i === 0) px.set(x + n, y + 1, 'O'); }); });

  /* ================================================================ iron, glass and paper */
  /* ---- the pointer turns from star to star */
  live('astrolabe', 16, 120, function (px, f) {
    px.stamp(5, 0, ['......', '..xv..', '.x..t.', '.xvvt.']); for (let y = 3; y < 15; y++) for (let x = 1; x < 15; x++) { const u = x - 7.5, v = y - 9, d = Math.hypot(u, v), e = Math.hypot(u, v - 1.2), l = -u - v; if (d < 6) px.set(x, y, d > 4.6 ? (l > 3 ? 'X' : l > -1 ? 'x' : l > -4 ? 'v' : 't') : e > 2 && e < 3 ? (l > 0 ? 'v' : 't') : l > 2 ? 'm' : 'l'); }
    const s = [0, 0, 1, 2, 3, 3, 3, 4, 5, 6, 6, 6, 7, 8, 8, 8][f], a = s / 8 * Math.PI - 0.7; for (let r = -5.4; r <= 5.4; r += 0.5) px.set(7.5 + Math.cos(a) * r, 9 + Math.sin(a) * r, Math.abs(r) > 4.4 ? 'w' : r < 0 ? '1' : '2'); return px.rect(7, 8, 2, 2, 'r').set(7, 8, 's');
  }, (px, f) => { [[4, 7], [10, 6], [10, 12], [5, 12]].forEach(([x, y], i) => px.set(x, y, f % 8 === i * 2 ? 'w' : 'x')); });

  /* ---- blocks of ice under a dome of brick; the cold runs out of the door */
  live('ice_house', 14, 120, function (px) {
    return px.stamp(0, 0, [
      '................',
      '......tttW......',
      '.....JttttW.....',
      '...JttWttWttW...',
      '..JtWttWttWtWW..',
      '..tttWttWttWtW..',
      '.JtWtaaaaaaWtWV.',
      '.ttWaaaaaaaaWWV.',
      '.JtaaOwoaaaaaWV.',
      '.ttaOwOoOwoaaWV.',
      '.JtaOOonwOonaVV.',
      '.ttaoonmOoonmWV.',
      '.JwOOonwwOonmWV.',
      '.wOooonOooonmVV.',
      '.OoonnmoonnmmV..',
      '................'
    ]);
  }, (px, f) => { px.star(5, 9, f - 1); px.star(9, 13, f - 6); [[2, 14, 0], [6, 15, 5], [11, 15, 9]].forEach(([x, y, k]) => { const t = (f + k) % 14; if (t < 7) px.set(x - (t >> 1), y, 'w').set(x + 1 - (t >> 1), y, t < 4 ? 'w' : 'O').set(x + 2 - (t >> 1), y, 'O'); }); });

  /* ---- a flag over a red roof */
  live('town_hall', 12, 130, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '................',
      '................',
      '................',
      '......1xv3......',
      '.....srrrrq.....',
      '...ssrrrrrrqq...',
      '..srrqrrqrrqrq..',
      '.srqrrqrrqrrqqp.',
      '.wUUUUUUUUUUUUY.',
      '.UonUonUonUonUY.',
      '.UnmUnmUnmUnmUY.',
      '.UUUU1ww12UUUUY.',
      '.UonU1on12UonUY.',
      '.22222222222333.',
      '................'
    ]);
    for (let i = 0; i < 6; i++) { const w = Math.round(Math.sin((f / 12 - i / 6) * TAU) * Math.min(1, i / 2)); for (let j = 0; j < 3; j++) px.set(8 + i, 1 + j, w < 0 ? (j ? 'F' : 'H') : w > 0 ? (j > 1 ? 'D' : 'F') : j > 1 ? 'F' : 'H'); if (w > 0) px.set(8 + i, 1, '.').set(8 + i, 4, i < 2 ? px.get(8 + i, 4) : 'D'); } return px.rect(7, 1, 1, 3, 'e');
  });

  /* ---- a pigeon comes home with a letter */
  live('post_house', 18, 100, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '....HF..........',
      '...HFFDFFFFFF...',
      '..HFEEFDFFFFFD..',
      '.HFEaaEFDFFFFFD.',
      '.FEEaaEEFDDDDDD.',
      '.dEEEEEEcddccbb.',
      '.dUUUUUUbUUUUUY.',
      '.dUonmUUbUddcUY.',
      '.dUnmmUUbUdccUY.',
      '.dUUUUUUbUdvcUY.',
      '.dccccccbUdccUY.',
      '.12222222222333.'
    ]);
    const h = f > 10 && f < 15 ? (f < 13 ? 1 : 0) : 0; return before(px, pic(['wwwwwwwwwY', 'w1wwwww1wY', 'ww1www1wwY', 'www1r1wwwY', 'wwwrrqwwwY', 'YYYYYYYYYZ'], 4, 9 - h));
  }, (px, f) => { const t = f - 1; if (t < 0 || t > 8) return; const x = 15 - t * 1.2, y = 1 + Math.round(t * 0.35), up = t % 2; px.set(x, y + 1, 'w').set(x + 1, y + 1, 'w').set(x + 2, y + 1, '1').set(x + 3, y + 1, '2').set(x - 1, y + 1, 'v').set(x + 1, y + (up ? 0 : 2), '1').set(x + 2, y + (up ? -1 : 2), '2').set(x, y + 2, 'r'); });

  /* ---- hot and black */
  G.defIcon('coffee', [
    '................',
    '................',
    '................',
    '................',
    '..OwwwwwwwOo....',
    '.OwbaaaabbwOo...',
    '.wObbbbbbbOwoon.',
    '.wwwwwwwwwwoo.n.',
    '.wwnwwnwwnwoo.n.',
    '.wnOnnOnnOnoonn.',
    '.wwnwwnwwnwon...',
    '..wwwwwwwwoo....',
    '.OOwwwwwwooOOn..',
    '..onooooooonn...',
    '................',
    '................'
  ], G._.film.steam([[4, 5, 6], [8, 4, 5]], { n: 10, ms: 130 }));

  /* ---- something simmers that is sharper than it looks */
  live('spiced_stew', 14, 110, function (px, f) {
    const up = f > 6 && f < 10 ? 1 : 0; px.stamp(0, 4, [
      '................',
      '....HHHHHHH.....',
      '..HHuvuvvuuFF...',
      '.HuvvxuvvruuvFD.',
      '.HuvruvvuvvuuFD.',
      '.FHHuuvuuuuFFDD.',
      '.HFFHHHHHFFFFDD.',
      '..FxFxFxFxFxDD..',
      '..FFFFFFFFDDDf..',
      '...FFDDDDDDDf...',
      '.....fffffff....'
    ]);
    return px.stamp(8, 3 - up, ['.....i.', '....gh.', '...sr..', '..srrq.', '.srrq..', '.rrq...']);
  }, (px, f) => { px.steam(4, 6, 6, f, 14, 0).steam(7, 5, 5, f, 14, 1); const b = [[4, 7, 1], [6, 8, 6]]; b.forEach(([x, y, k]) => { const t = f - k; if (t === 0) px.set(x, y, 'x'); if (t === 1) px.set(x, y, 'X').set(x + 1, y, 'x'); if (t === 2) px.set(x, y - 1, 'X'); }); });

  /* ================================================================ steam and print */
  /* ---- rain drums on it and runs off */
  G.defIcon('umbrella', [
    '................',
    '.......4........',
    '.....ssrrr......',
    '...ssrrrrrqq....',
    '..ssrrsrrqrrqq..',
    '.ssrrrsrrqrrrqp.',
    '.srrrsrrrrqrrqp.',
    '.srrrsrrrrqrrqp.',
    '.r..rr.rr.rr..p.',
    '.......dc.......',
    '.......dc.......',
    '.......dc.......',
    '.......dc.......',
    '....d..dc.......',
    '....cdddb.......',
    '................'
  ], { n: 8, ms: 100, over(px, f) {
    const top = [5, 5, 4, 3, 3, 2, 2, 1, 2, 2, 3, 3, 4, 5, 5, 5]; [[2, 0], [6, 3], [9, 6], [13, 2], [11, 5], [4, 6]].forEach(([x, k]) => { const y = (f + k) % 8 * 1.4 - 5; if (y < top[x] - 1) px.set(x, y, 'O').set(x, y - 1, 'o'); else if (y < top[x] + 1) px.set(x - 1, top[x] - 2, 'O').set(x + 1, top[x] - 2, 'O'); });
    [[1, 0], [14, 3], [0, 5], [15, 6]].forEach(([x, k]) => { const y = 9 + (f + k) % 8; if (y < 15) px.set(x, y, 'o').set(x, y - 1, y > 9 ? 'O' : '.'); });
  } });

  /* ---- it gets warm, and it gets cold */
  live('thermometer', 18, 130, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '....eeeeeedd....',
      '...edddwwddcb...',
      '...exdwOOodcb...',
      '...xXxwOOoacb...',
      '...dxdwOOodcb...',
      '...dddwOOoacb...',
      '...dddwOOodcb...',
      '...dddwOOoacb...',
      '...ddowOOodcb...',
      '...dowwOOoacb...',
      '...ddwOOOOocb...',
      '...ddwOOOOobb...',
      '...cddwOOoccb...',
      '....ccccccbb....',
      '................'
    ]);
    const h = [6, 6, 7, 7, 8, 8, 8, 7, 6, 5, 4, 3, 3, 3, 4, 4, 5, 5][f]; return px.rect(7, 11 - h, 2, h, 'r').rect(7, 11 - h, 1, h, 's').rect(6, 11, 4, 2, 'r').rect(7, 13, 2, 1, 'q').set(6, 11, 's').set(7, 11, 'S').set(9, 12, 'q');
  });

  /* ---- fair, and then rain after all */
  live('barometer', 18, 110, function (px, f) {
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const u = x - 7.5, v = y - 7.5, d = Math.hypot(u, v), o = Math.max(Math.abs(u), Math.abs(v), (Math.abs(u) + Math.abs(v)) * 0.74), l = -u - v; if (o < 6.8) px.set(x, y, d > 5.2 ? (l > 4 ? 'e' : l > -1 ? 'd' : l > -5 ? 'c' : 'b') : d > 4.3 ? (l > 1 ? 'X' : l > -3 ? 'v' : 't') : u < 0 ? (v < 0 ? 'o' : 'n') : v < 0 ? 'X' : 'x'); }
    px.set(5, 6, 'w').set(4, 7, 'w').set(5, 7, 'w').set(6, 7, 'w').set(4, 9, 'l').set(6, 10, 'l').set(10, 7, 'v').set(9, 6, 'v').set(10, 6, 'v').set(9, 7, 'v'); const a = [0.7, 0.7, 0.6, 0.8, 0.5, 0.1, -0.4, -0.9, -1.1, -0.9, -1, -1, -0.8, -0.3, 0.2, 0.6, 0.8, 0.7][f]; for (let r = -1.4; r <= 4; r += 0.4) px.set(7.5 + Math.sin(a) * r, 8.6 - Math.cos(a) * r, r < 0 ? 'q' : 'k'); return px.set(7, 9, 'r').set(8, 9, 'q');
  });

  /* ---- it strikes, and the house stands */
  live('lightning_rod', 18, 80, function (px, f) {
    const on = f < 3 || f === 5; px.stamp(0, 0, [
      '................',
      '................',
      '................',
      '.......xt.......',
      '.......vt.......',
      '......xvvt......',
      '.......vt.......',
      '......ssvq......',
      '.....srrqvq.....',
      '....srrqrrvq....',
      '...srrqrrqrvq...',
      '..srrqrrqrrqvq..',
      '.srrqrrqrrqrrvq.',
      '.qqqqqqqqqqqqvp.',
      '..UUUUUUUUUUYv..',
      '................'
    ]);
    if (on) px.set(7, 3, 'w').set(8, 3, 'X').rect(7, 4, 2, 1, 'X'); const t = f - 1, way = [[8, 7], [9, 8], [10, 9], [11, 10], [12, 11], [13, 12], [13, 13], [13, 14]]; if (t >= 0 && t < 4) [t * 2, t * 2 + 1].forEach(i => px.set(way[i][0], way[i][1], 'w')); return px;
  }, (px, f) => { if (f < 3 || f === 5) { [[2, 0], [3, 0], [3, 1], [4, 1], [4, 2], [6, 1], [5, 1], [6, 2], [7, 2]].forEach(([x, y], i) => px.set(x, y, f === 5 ? 'x' : i % 3 ? 'w' : 'X')); if (f < 2) px.set(5, 3, 'x').set(10, 3, 'x').set(9, 1, 'x').set(9, 2, 'X'); } });

  /* ---- a fruit gets ripe behind the glass */
  live('greenhouse', 18, 130, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.......w1.......',
      '.....wwOOw1.....',
      '...wwOOwoOow1...',
      '..wOOwoowoowo2..',
      '.wwwwwwwwwwwwww.',
      '.wOoowOoowooow2.',
      '.wOoiwoiowoogw2.',
      '.wOjiwihhwihhw2.',
      '.wOihwhrgwhggw2.',
      '.wihgwhhgwgrgw2.',
      '.whggwggfwghgw2.',
      '.wwwwwwwwwwwww2.',
      '.JttWttWttWttWV.',
      '.tWWVWWVWWVWWVV.',
      '................'
    ]);
    const c = f < 4 ? 'r' : f < 7 ? null : f < 10 ? 'j' : f < 13 ? 'x' : f < 15 ? 'v' : 'r'; px.set(3, 9, c || 'h'); if (c === 'r') px.set(4, 9, 'q'); const s = f - 2; if (s > 0 && s < 10) for (let y = 2; y < 12; y++) { const x = s * 2 + 2 - Math.floor(y / 2); if ('oOihgj'.includes(px.get(x, y))) px.set(x, y, 'oO'.includes(px.get(x, y)) ? 'w' : 'O'); } return px;
  });

  /* ---- up and down goes the bar, and water comes out in front */
  const PUMP = [0, 1, 1, 0, 0, -1, -1, 0];
  live('fire_pump', 8, 110, function (px, f) {
    const a = PUMP[f]; for (let x = 1; x < 15; x++) { const y = 3 + Math.round((x - 7.5) / 6.5 * a * 1.3); px.set(x, y, x < 4 || x > 11 ? 'e' : 'd').set(x, y + 1, x < 4 || x > 11 ? 'c' : 'b'); }
    px.stamp(0, 4, ['.......vt.......', '......xvvt......', '.....xXvvvt.....', '.....xvvvvt.....', '.oonnxvvvvtnnml.', '.onnnnnnnnnnnml.', '.nxxnnxxnnxxnml.', '.mmmmmmmmmmmmll.']); [4, 11].forEach(x => { for (let y = 9; y < 15; y++) for (let u = -3; u < 4; u++) { const d = Math.hypot(u + 0.5, y - 11.8); if (d < 2.7) px.set(x + u, y, d > 1.7 ? (u + y < 11 ? 'x' : 'v') : d < 0.8 ? 't' : 'a'); } }); return px;
  }, (px, f) => { for (let i = 0; i < 9; i++) { const t = i / 9 + (f % 2) / 18, x = 10 + t * 6, y = 6 - Math.sin(t * Math.PI) * 5.6 * (PUMP[f] ? 1 : 0.8) + t * 2; if (y < 5) px.set(x, y, (i + f) % 3 ? 'O' : 'w'); } });

  /* ---- every day another front page */
  const NEWS = [['ooxxoo', 'ooxxoo', 'ihooih', 'hhihhh'], ['BBBBBB', 'BzzBBB', 'zzzzBz', 'yzyyzz']];
  live('newspaper', 20, 100, function (px, f) {
    const page = (x, k) => { for (let y = 2; y < 14; y++) for (let i = 0; i < 12; i++) { let c = 'U'; if (y === 2 || i === 0) c = 'w'; if (i === 11 || y === 13) c = 'Y'; if (y === 4 && i > 1 && i < 10) c = '5'; if (y === 5 && i > 1 && i < 8) c = '5'; if (y > 6 && y < 13 && y % 2 && i > 0 && i < 5) c = '3'; if (y > 10 && y % 2 && i > 5 && i < 11) c = '3'; if (y > 5 && y < 10 && i > 4 && i < 11) c = NEWS[k][y - 6][i - 5]; if (x + i < 15) px.set(x + i, y, c); } };
    px.rect(3, 3, 12, 12, 'Y').rect(3, 14, 12, 1, 'Z').rect(14, 3, 1, 12, 'Z').rect(2, 13, 1, 1, 'Y'); const b = f > 9; page(1, b ? 1 : 0); const t = [6, 7, 8].indexOf(f) >= 0 ? f - 6 : f > 16 ? f - 17 : -1; if (f > 8 && f < 10) page(1, 1); if (t >= 0) { const x = [11, 7, 3][t]; px.rect(x - 1, 2, 1, 12, 'Z'); page(x, b ? 0 : 1); } if (f === 9) page(1, 1); return px;
  });

  /* ---- the scales on the dome weigh once more */
  live('courthouse', 18, 120, px => px.stamp(0, 0, [
    '................',
    '................',
    '................',
    '................',
    '......HHFD......',
    '....HHFFFFDD....',
    '...HFFFFFFFDD...',
    '..wwwwwwwwwww2..',
    '.w1111111111123.',
    '..w2aw2nmw2aw3..',
    '..w2aw2nmw2aw3..',
    '..w2aw2nvw2aw3..',
    '..w2aw2nmw2aw3..',
    '.wwwwwwwwwwwww3.',
    '.11222222223334.',
    '................'
  ]), (px, f) => {
    const a = [0, 0, 0, 1, 1, 1, 0, -1, -1, -1, 0, 0, 1, 0, 0, 0, 0, 0][f]; px.rect(7, 0, 1, 4, 'x').rect(8, 0, 1, 4, 't'); for (let x = 3; x < 13; x++) { const y = 1 + (x < 6 ? -a : x > 9 ? a : 0); if (x < 7 || x > 8) px.set(x, Math.max(0, y), x < 8 ? 'x' : 'v'); }
    [[3, -a], [12, a]].forEach(([x, d], i) => px.set(x, Math.max(1, 2 + d), 't').rect(x - 1, 3 + d, 3, 1, i ? 'v' : 'x').set(x, 4 + d, 't'));
  });

  /* ---- one volume is taken out, looked into, and put back */
  live('encyclopedia', 18, 110, function (px, f) {
    const up = [0, 0, 1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0][f], book = (x, y, w, h, m) => { px.rect(x, y, w, h, m[1]).rect(x, y, 1, h, m[0]).rect(x + w - 1, y, 1, h, m[2]).rect(x, y, w, 1, m[0]); [2, h - 3].forEach(j => px.rect(x, y + j, w, 1, 'v').set(x, y + j, 'x').set(x + w - 1, y + j, 't')); px.rect(x + 1, y + 5, w - 2, 1, 'x'); };
    book(1, 3, 3, 11, 'HFD'); if (up) px.rect(4, 4, 4, 10, 'a'); book(8, 3, 3, 11, 'HFD'); book(11, 4, 4, 10, 'onm'); book(4, 4 - up, 4, 10, 'srq'); if (up) px.rect(4, 14 - up, 4, up, 'a'); return px.rect(1, 14, 14, 1, 'c').rect(1, 14, 5, 1, 'd');
  }, (px, f) => px.star(6, 3, f - 6));

  /* ================================================================ electricity and after */
  /* ---- the lake runs over */
  live('dam', 6, 100, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.hg.nnonnnon.gf.',
      '.hhonnnnonnnngf.',
      '.w1111111111123.',
      '.12222222222334.',
      '.12a..3a..3a.34.',
      '.12...3...3..34.',
      '.12...3...3..34.',
      '.12...3...3..34.',
      '.12...3...3..34.',
      '.12...3...3..34.',
      '.12...3...3..34.',
      '.onOOwnwOOnwOon.',
      '.nonnOonnOnnonm.',
      '................'
    ]);
    [3, 7, 11].forEach(x => px.falling(x, 5, 11, x > 10 ? 2 : 3, f, 6)); for (let x = 1; x < 15; x++) { px.set(x, 12, G.hash(x, f, 3) > 0.45 ? 'w' : 'O'); if (G.hash(x, f >> 1, 8) > 0.7) px.set(x, 13, 'O'); } return px;
  });

  /* ---- a red light turns, and it howls */
  live('siren', 12, 110, function (px, f) {
    const on = f % 6 < 3; return px.stamp(0, 0, [
      '................',
      on ? '......Xsr.......' : '......srq.......',
      on ? '......srq.......' : '......rqp.......',
      '.xx...234....vt.',
      '.xaxx.234..vvat.',
      '.xaXxv234vvvvat.',
      '.xaxxv234vvvvat.',
      '.xavvt234tttvat.',
      '.xavt.234..tvat.',
      '.vt...234....tW.',
      '......1r4.......',
      '......234.......',
      '......1r4.......',
      '.....22344......',
      '....2233444.....',
      '................'
    ]);
  }, (px, f) => { const t = f % 6; if (t > 4) return; const c = t < 3 ? 'x' : 'v'; if (t > 0) px.set(0, 4, c).set(0, 8, c).set(15, 4, c).set(15, 8, c); if (t > 1) px.set(0, 2, 'v').set(0, 10, 'v').set(15, 2, 'v').set(15, 10, 'v'); if (t < 3) px.set(4 - t, 1, 'x').set(10 + t, 1, 'x').set(4 - t, t > 1 ? 1 : 0, 'v'); });

  /* ---- the dish looks around for clouds */
  live('weather_radar', 16, 110, function (px, f) {
    px.stamp(0, 8, ['......234.......', '......2.4.......', '.....2.r.4......', '.....2r.r4......', '....2.r.r.4.....', '....2r...r4.....', '...2222233444...']); const w = f / 16 * TAU, c = Math.cos(w - 0.6), a = Math.max(0.16, Math.abs(c)) * 6, front = c > 0; for (let y = 0; y < 11; y++) for (let x = 1; x < 15; x++) { const u = (x - 7.5) / a, v = (y - 5.2) / 4.6, d = Math.hypot(u, v); if (d <= 1.02) px.set(x, y, !front ? (d > 0.8 ? '4' : u + v < 0 ? '3' : '4') : d > 0.78 ? (u + v < 0 ? 'w' : '2') : u + v < -0.3 ? '3' : u + v < 0.5 ? '2' : '1'); }
    if (front) { const x = 7.5 + Math.sin(w - 0.6) * 4; px.line(7.5, 5, x, 5, '4'); px.set(x, 5, 'r').set(x, 4, 's'); } return px;
  }, (px, f) => { const t = f % 8; if (t < 5 && f < 8) [[-0.5], [0], [0.5]].forEach(([b]) => { const x = Math.round(7.5 + Math.cos(b - 0.5) * (5 + t)), y = Math.round(5 + Math.sin(b - 0.5) * (5 + t)); if (px.get(x, y) === '.') px.set(x, y, t < 3 ? 'O' : 'o'); }); });

  /* ---- glass to glass, tin to tin */
  live('recycling_yard', 18, 90, function (px, f) {
    const drop = k => { const t = (f + 18 - k) % 18; return t > 8 ? null : Math.round(-5 + t * t * 0.17); }; const q = new G.Px(16, 16); [[2, 0, ['.HF.', '.HF.', 'HOFD', 'HOFD', 'HFFD']], [6, 6, ['1223', 'srrq', 'srrq', '3344']], [10, 12, ['www1', 'w331', 'w1w2', '1122']]].forEach(([x, k, r]) => { const y = drop(k); if (y !== null) q.stamp(x, y + 2, r); }); px.blit(q, 0, 0);
    px.stamp(2, 5, ['.HF..', '.HF..']).stamp(6, 5, ['.1223', '.srrq']).stamp(11, 5, ['ww1', 'w31']); return px.stamp(0, 7, ['.jiiiiiiiiiihhg.', '.ghhhhhhhhhhggf.', '..ihhihhihhihg..', '..ihhihhihhihg..', '..ihhihhihhihg..', '..hhhghhghhghg..', '..hggggggggggf..', '...55......55...']);
  });

  /* ---- cool air falls into the room */
  live('air_conditioner', 12, 110, function (px, f) {
    const o = [1, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0][f]; px.stamp(0, 0, [
      '................',
      '..wwwwwwwwwwww..',
      '.wwwwwwwwwwwww2.',
      '.w22222222222w2.',
      '.wwwwwwwwwwwww2.',
      '.w22222222222w2.',
      '.wwwwwwwwwwhww2.',
      '.1II5II5II5III3.',
      '.23333333333334.'
    ]).rect(2, 8, 11, 1, 'w'); if (o > 0) px.rect(2, 8, 11, 1, 'I').rect(2 - 0, 8 + (o > 1 ? 1 : 0), 12, 1, '1').set(13, 8 + (o > 1 ? 1 : 0), '3'); return px;
  }, (px, f) => { [2, 5, 8, 11].forEach((x, i) => { for (let j = 0; j < 5; j++) { const y = 10 + j, t = (f + i * 5 - j * 2 + 24) % 12; if (t < 7) px.set(x + Math.round(Math.sin(j * 1.1 + i) * 0.9) + (i > 1 ? 1 : 0), y, t < 2 ? 'O' : t < 5 ? 'o' : 'n'); } }); const s = [[4, 13], [12, 11], [7, 14]][f >> 2]; if (f % 4 < 2) px.set(s[0], s[1], 'w'); });
})();
