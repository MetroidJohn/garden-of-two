/* Item pictures, group H: steel, electricity, and the things of the first modern homes. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }

  /* ---- white sap runs down a cut into a cup */
  G.defIcon('rubber', [
    '................',
    '.edccbcbba......',
    '.eddcbbcba..ih..',
    '.wwccbbbba.ihhg.',
    '.edwwbcbba.hhg..',
    '.edcbwwbba.hg...',
    '.eccbbcwwa......',
    '.eddcbbbbw......',
    '.edcbbcbbwJJJt..',
    '.edccbbbJtwwUtW.',
    '.eddcbcbJJtttWW.',
    '.edcbbbbtJtttWV.',
    '.edccbcba.ttWV..',
    '.eddcbbba.......',
    '.cbbbbaaa.......',
    '................'
  ], { n: 14, ms: 130, film(px, f) { const at = [null, [2, 3], [3, 4], [5, 5], [7, 6], [8, 6], [9, 7], [9, 8]][f]; if (at) px.set(at[0], at[1], 'O').set(at[0] - 1, at[1] - (at[0] % 2 ? 0 : 1), px.get(at[0] - 1, at[1] - (at[0] % 2 ? 0 : 1)) === 'w' ? 'U' : px.get(at[0] - 1, at[1] - (at[0] % 2 ? 0 : 1))); if (f === 8) px.set(10, 9, 'O').set(11, 9, 'O'); if (f === 9) px.set(12, 9, 'O'); } });

  /* ---- a drop falls, and the colors on the puddle run apart */
  const POOL = ['....34455554....', '..344IIIIIII55..', '.34IIIIIIIIIII5.', '..45IIIIIIII55..', '....555555II....'], DROP = ['..4..', '..4..', '.345.', '.345I', '3w45I', '3345I', '.45I.'];
  live('oil', 16, 110, function (px, f) {
    const y = [0, 0, 0, 0, 1, 3, 6, 99, 99, 99, 99, 99, -5, -3, -1, 0][f], t = f - 7; px.stamp(0, 10, POOL);
    [[4, 11, 'F'], [5, 11, 'n'], [6, 11, 'A'], [3, 12, 'v'], [10, 13, 'F'], [11, 13, 'n'], [12, 12, 'A'], [9, 13, 'v']].forEach(([a, b, c]) => px.set(a, b, c)); if (t >= 0 && t < 4) for (let q = 10; q < 15; q++) for (let x = 1; x < 15; x++) if (px.get(x, q) !== '.' && Math.abs(Math.hypot(x - 7.5, (q - 12) * 2.6) - 1 - t * 1.8) < 0.8) px.set(x, q, 'AnFv'[t]);
    return y > 90 ? px : before(px, new G.Px(16, 16).stamp(5, 1 + y, DROP.slice(0, 11 - y)));
  });

  /* ---- something swims in the drop under the glass */
  live('microscope', 16, 120, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '...xxv..........',
      '...xvvt.........',
      '....tvtt........',
      '....xxvvt.......',
      '.....xvvtWv.....',
      '.....xxvvtvvt...',
      '......xvvtWvvt..',
      '.......tWW.vvt..',
      '.......Wv..vvt..',
      '.OooooOo...vvt..',
      '.33332233333vt..',
      '.......4..vvt...',
      '...xxvvvvvvvt...',
      '..vvvvvvvttttW..',
      '................'
    ]);
    px.rect(2, 9, 4, 1, 'O').rect(1, 10, 6, 1, 'o').set(1, 10, 'O'); const x = [2, 2, 3, 3, 4, 5, 5, 5, 5, 4, 4, 3, 2, 2, 2, 2][f], back = f > 7 && f < 13; return px.set(x, 10, 'h').set(x + (back ? 1 : -1), 10, f % 2 ? 'i' : 'o').set(x, 9, f % 4 < 2 ? 'O' : 'i');
  });

  /* ---- a beam with an I for an end */
  live('steel', 14, 110, function (px) {
    const I = ['1111111', '2222222', '..222..', '..222..', '..222..', '..222..', '1111111', '3333333'], has = (x, y) => I[y] && I[y][x] && I[y][x] !== '.';
    for (let k = 7; k >= 0; k--) I.forEach((r, y) => { for (let x = 0; x < 7; x++) if (has(x, y)) px.set(1 + x + k, 5 + y - (k >> 1), k ? (!has(x, y - 1) ? (y ? '3' : 'w') : y > 1 && y < 6 ? 'I' : '5') : !has(x, y - 1) ? 'w' : !has(x + 1, y) ? '4' : x === 0 || !has(x - 1, y) ? '1' : '2'); }); return px;
  }, F.shine({ star: [2, 5, 2] }).over);

  /* ---- a small green engine; rods and wheels go, and it puffs */
  live('steam_train', 8, 120, function (px, f) {
    px.stamp(0, f === 3 ? -1 : 0, [
      '................',
      '................',
      '................',
      '.3445....45555..',
      '..34....4555555.',
      '..34.xv...hOOog.',
      '..34.vt...hOoog.',
      '.iihviihvihhhgg.',
      '.hhhvhhhvhhhhgg.',
      '.gggvgggvggggff.'
    ]).rect(1, 10, 14, 1, '5').set(1, 10, '3').set(14, 10, 'I'); [[1, 0], [6, 0], [11, 0]].forEach(([x]) => px.stamp(x, 11, ['.sr.', 'saaq', 'raaq', '.qq.']));
    const a = f / 8 * TAU, s = Math.round(0.5 + 0.5 * Math.sin(a)), c = Math.round(0.5 + 0.5 * Math.cos(a)); [1, 6, 11].forEach(x => px.set(x + 1 + c, 12 + s, 'x').set(x + 2 - c, 13 - s, 'q')); return px.rect(8 + c, 12 + s, 4, 1, '1');
  }, (px, f) => { for (let i = 0; i < 2; i++) { const t = (f + i * 4) % 8; px.puff(2.5 + t * 1.1, 1.8 - t * 0.2, t < 1 ? 0.8 : t < 5 ? 1.4 : t < 7 ? 0.8 : 0); } });

  /* ---- copper on a spool; a spark runs to the loose end */
  live('wire', 14, 110, function (px) {
    for (let y = 3; y < 13; y++) for (let x = 4; x < 11; x++) { const t = 'SSJJttWWVV'[y - 3], u = 'JJttWWVVVa'[y - 3]; px.set(x, y, x % 2 ? u : t); }
    for (let y = 1; y < 15; y++) { const k = y < 2 || y > 13 ? 1 : 0; px.set(1, y, k ? '.' : '2').set(2, y, y < 8 ? '3' : '4').set(3, y, k ? '.' : '5'); px.set(11, y, k ? '.' : '2').set(12, y, y < 8 ? '3' : '4').set(13, y, k ? '.' : '5'); }
    return px.set(1, 2, 'w').set(1, 3, '1').set(11, 2, 'w').set(11, 3, '1').set(14, 11, 'J').set(14, 12, 't').set(14, 13, 'J');
  }, (px, f) => { if (f > 0 && f < 8) for (let y = 3; y < 13; y++) { const x = 3 + f; if (x < 11 && y < 9) px.set(x, y, y < 6 ? 'w' : 'S'); } if (f === 8) px.set(14, 11, 'w'); if (f === 9) px.star(14, 13, 2); if (f === 10) px.set(13, 15, 'x').set(15, 12, 'v'); });

  /* ---- discs of copper and silver with cloth between them, and two wires that meet */
  G.defIcon('battery', [
    '................',
    '..122223tttt....',
    '..233334...tt...',
    '..JttttW....t...',
    '..rqqqqp....t...',
    '..122223....W...',
    '..233334........',
    '..JttttW........',
    '..rqqqqp........',
    '..122223....W...',
    '..233334....t...',
    '..JttttW....t...',
    '.eeeeeeeed..t...',
    '.dcccccccbtt....',
    '.cbbbbbbba......',
    '................'
  ], { n: 14, ms: 90, over(px, f) { if (f > 4 && f < 9 || f === 12) return; const s = f % 3 - 1; px.set(12, 6, 'X').set(12, 9, 'X').set(12 + (s > 0 ? 1 : 0), 7, 'w').set(12 - (s < 0 ? 1 : 0), 8, 'w').set(11 - (s < 0 ? 1 : 0), 6 + (s > 0 ? 1 : 0), 'x').set(13 + (s > 0 ? 1 : 0), 8 + (s < 0 ? 1 : 0), 'x'); if (s) px.set(14, 6, 'v').set(10, 9, 'v'); } });

  /* ---- short, short, long: every touch runs off along the wire */
  const TOUCH = [0, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0];
  live('telegraph', 18, 100, function (px, f) {
    const d = TOUCH[f]; px.stamp(0, 10, ['.......xvt..vt..', '.xvvt..xvt..vt..', '.eeeeeeeeeeeeed.', '.dcccdccccdcccb.', '..bbbbbbbbbbbb..']);
    for (let x = 2; x < 15; x++) { const y = 8 + (x < 5 ? d : x > 11 ? -d : 0); px.set(x, y, x < 9 ? 'x' : 'v').set(x, y + 1, x < 9 ? 'v' : 't'); } px.rect(7, 7, 3, 4, 'v').rect(7, 7, 1, 4, 'x').rect(9, 7, 1, 4, 'W').set(8, 8, 't');
    return px.stamp(1, 4 + d, ['343444', '455555', '..xv..', '..xv..', '..xv..']);
  }, (px, f) => { if (TOUCH[f]) px.set(3, 11, 'w').set(1, 10, 'X').set(5, 10, 'X').set(0, 9, 'x').set(6, 9, f % 2 ? 'x' : '.').set(13, 5, 'X').set(14, 4, 'x').set(12, 4, 'x').set(13, 3, f % 2 ? 'v' : 'x'); });

  /* ---- a coil turns between the poles of a magnet, and light jumps over */
  live('generator', 12, 90, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '.w12........w12.',
      '.112........123.',
      '.srq........srq.',
      '.srq........srq.',
      '.srq........srq.',
      '.srq........rrq.',
      '.srq........rrq.',
      '.srrq......rrqq.',
      '.srrrqqqqqqrrqp.',
      '..srrrrrrrrrqp..',
      '...rrrrrrrqqp...',
      '..34.qqqqpp.45..',
      '.23333444444455.',
      '................'
    ]);
    const w = Math.cos(f / 12 * Math.PI) * 2.9, a = Math.abs(w), q = new G.Px(16, 16); q.rect(7, 1, 2, 9, '4').rect(7, 1, 1, 9, '2');
    for (let y = 2; y < 8; y++) for (let x = 4; x < 12; x++) if (Math.abs(x - 7.5) <= Math.max(0.5, a)) q.set(x, y, y % 2 ? (x < 7.5 ? 'S' : 'J') : x < 7.5 ? 't' : 'W'); return before(px, q);
  }, (px, f) => { const s = [1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0][f]; if (s) px.set(4, 1 + f % 2, 'w').set(5, 2, 'x').set(11, 2 - f % 2, 'w').set(10, 1, 'x').set(4, 3, 'v').set(11, 0, 'v'); });

  /* ---- it comes on, shines, and goes out again */
  const BULB = [
    '....rrrrr.....',
    '..rrbbbbbrr...',
    '..rbhhbbbbsr..',
    '.rbhhbbbbbbsr.',
    '.rbhbbfbfbbsr.',
    '.rbbbbfbfbbsr.',
    '.rbbbbfffbssr.',
    '..rbbbbfbbsr..',
    '...rsbbfbsr...',
    '....rsbfsr....',
    '.....2233.....',
    '.....1234.....',
    '.....4445.....',
    '......5I......'
  ], GLASS = [{ r: '2', b: 'O', h: 'w', s: 'o', f: 't' }, { r: 'e', b: 'E', h: 'w', s: 'e', f: 'u' }, { r: 'v', b: 'x', h: 'w', s: 'v', f: 'w' }, { r: 'x', b: 'X', h: 'w', s: 'x', f: 'w' }], BRIGHT = [3, 3, 3, 3, 2, 1, 0, 0, 0, 1, 2, 3];
  live('light_bulb', 12, 130, (px, f) => px.stamp(1, 1, BULB.map((r, j) => j > 9 ? r : r.replace(/[rbhsf]/g, c => GLASS[BRIGHT[f]][c]))), (px, f) => { if (BRIGHT[f] === 3) [[1, 2], [0, 6], [13, 2], [14, 6], [2, 11], [13, 11]].forEach(([x, y], i) => px.set(x, y, (i + f) % 3 ? 'x' : 'X')); });

  /* ---- the shutter closes, and there is a flash */
  live('camera', 16, 100, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '................',
      '..xxv...4455....',
      '..XXv..344445...',
      '.dcccccccccccbb.',
      '.dcbbbbbbbbbbba.',
      '.db12222222234a.',
      '.cb2IIIIIIII4ba.',
      '.cb2IIIIIIII4ba.',
      '.cb2IIIIIIII4ba.',
      '.cb2IIIIIIII4ba.',
      '.cb2IIIIIIII4ba.',
      '.cb2IIIIIIII4ba.',
      '.bb3344444445aa.',
      '..aaaaaaaaaaaa..',
      '................'
    ]);
    const shut = [0, 0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0][f]; for (let y = 6; y < 14; y++) for (let x = 4; x < 12; x++) { const u = x - 7.5, v = y - 9.5, d = Math.hypot(u, v); if (d < 3.85) px.set(x, y, d > 2.6 ? (u + v < -2 ? 'X' : u + v < 1 ? 'x' : u + v < 3 ? 'v' : 't') : d > 2.9 - shut ? '4' : u + v < -1.4 ? 'O' : u + v < 0.5 ? 'n' : 'l'); } return px;
  }, (px, f) => { if (f === 5) px.star(3, 2, 2).set(1, 0, 'X').set(5, 0, 'X').set(1, 4, 'X'); if (f === 4 || f === 6) px.set(3, 2, 'w').set(2, 2, 'w').set(3, 3, 'w'); });

  /* ---- the needle goes up and down, the cloth wanders under it */
  live('sewing_machine', 8, 90, function (px, f) {
    const d = [0, 1, 2, 2, 1, 0, 0, 0][f]; px.stamp(0, 0, [
      '................',
      '................',
      '...4.....4455...',
      '..45555555555I..',
      '.45555555555II..',
      '.45xvxvxvxv5II..',
      '.55IIIIIII55II..',
      '.45I.....455I...',
      '..4......455I...',
      '..4......4x5I...',
      '..4......455I...',
      '.........455I...',
      '.eeeeeeeeeeeeed.',
      '.dcccccccccccbb.',
      '.cb.........cb..',
      '................'
    ]);
    px.rect(1, 11, 8, 1, 'r').rect(1, 11, 8, 1, 's'); for (let x = 1; x < 9; x++) px.set(x, 11, (x + f) % 4 < 2 ? 's' : 'r'); px.rect(2, 8, 1, 3, '.').rect(2, 8, 1, 2 + d - 0, '1').set(3, 8, '.'); px.set(2, 7, '4');
    for (let y = 4; y < 10; y++) for (let x = 11; x < 16; x++) { const u = x - 13, v = y - 6.5, q = Math.hypot(u, v); if (q < 2.3 && x < 15) px.set(x, y, q > 1.3 ? (u + v < 0 ? 'x' : 't') : 'I'); } const a = f / 8 * TAU; return px.set(13 + Math.cos(a) * 1.3, 6.5 + Math.sin(a) * 1.3, 'x').set(13, 6, 'v').set(13, 7, 'v');
  });

  /* ---- a shirt and trousers on the line: they move in the air */
  const OUTFIT = [
    '.....rr..rr.....',
    '..srrrqqqqrrrq..',
    '.srrrrrrrrrrrrq.',
    '.srrrsrrrrrqrrq.',
    '.rrq.srrrrrq.qp.',
    '....srrrrrrq....',
    '....rrrrrrqq....',
    '....mmmvmmll....',
    '....onnnnnnm....',
    '....onnmlnnm....',
    '....onm..onl....',
    '....onm..onl....',
    '....onm..onl....',
    '....OOo..OOo....'
  ];
  live('modern_clothes', 14, 140, function (px, f) { OUTFIT.forEach((r, j) => px.stamp(Math.round([0, 0, 1, 1, 1, 0, 0, -1, -1, -1, 0, 0, 0, 0][(f - (j >> 2) + 14) % 14] * Math.min(1, j / 7)), 1 + j, [r])); return px; });

  /* ---- it rings: the handset jumps */
  live('telephone', 18, 80, function (px, f) {
    const on = f > 1 && f < 11, x = on ? (f % 2 ? 1 : 0) : 0, y = on ? (f % 4 < 2 ? 1 : 0) : 0; px.stamp(0, 0, [
      '................',
      '................',
      '................',
      '................',
      '................',
      '......rrrr......',
      '.....srrrrq.....',
      '....srUwwUrq....',
      '...srUwkkwUrq...',
      '..srrwkwwkwrrq..',
      '..srrwkwwkwrrq..',
      '.srrrUwkkwUrrrq.',
      '.srrrrUwwUrrrqq.',
      '.rrrrrrrrrrrrqq.',
      '.pqqqqqqqqqqqpp.',
      '................'
    ]);
    px.set(7, 9, 'v').set(8, 9, 'v').set(7, 10, 'v').set(8, 10, 't'); return px.stamp(x, 2 - y, ['...srrrrrrrr....', '.srrrrrrrrrrrq..', '.srrrqqqqqrrrq..', '.rrrq.....rrqq..', '..qq.......qp...']);
  }, (px, f) => { if (f > 1 && f < 11 && f % 2) px.set(0, 5, 'x').set(0, 6, 'x').set(1, 7, 'x').set(15, 5, 'x').set(15, 6, 'x').set(14, 7, 'x').set(2, 1, 'X').set(13, 1, 'X'); });

  /* ---- spokes and pedals go round */
  live('bicycle', 12, 100, function (px, f) {
    const ring = (cx, cy) => { for (let y = 6; y < 15; y++) for (let x = 0; x < 16; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v); if (d < 3.6 && d > 2.5) px.set(x, y, u + v < -1 ? '3' : u + v < 3 ? '4' : '5'); } for (let k = 0; k < 4; k++) { const a = (f / 12 + k) / 4 * TAU; px.set(cx + Math.cos(a) * 1.5, cy + Math.sin(a) * 1.5, '2'); } px.set(cx, cy, 'v'); };
    ring(4, 11); ring(11, 11); px.line(4, 11, 6, 6, 'r').line(6, 6, 10, 5, 'r').line(6, 6, 8, 11, 'r').line(8, 11, 10, 5, 'r').line(4, 11, 8, 11, 'q').line(10, 4, 11, 11, 's').line(6, 5, 6, 4, '3'); px.rect(4, 3, 4, 1, 'c').set(4, 4, 'b').set(5, 4, 'b').set(4, 3, 'd').rect(9, 3, 1, 1, '3').rect(10, 3, 3, 1, '2').set(12, 4, 'b');
    const a = f / 12 * TAU; return px.set(8 + Math.cos(a) * 1.8, 11 + Math.sin(a) * 1.8, 'x').set(8 - Math.cos(a) * 1.8, 11 - Math.sin(a) * 1.8, 't').set(8, 11, 'v');
  });

  /* ---- a drop gathers, falls, and splashes */
  live('plumbing', 14, 100, px => px.stamp(0, 0, [
    '................',
    '..2w11122334....',
    '...33344455.....',
    '......135.......',
    '.....w1123......',
    '.2w11112233344..',
    '.11222222333344.',
    '.12223333333445.',
    '.33344.55534445.',
    '.445......23445.',
    '..........w1245.',
    '..........45555.'
  ]), (px, f) => { const y = [-1, 11, 12, 12, 13, 14, 15][f]; if (f && y) px.set(12, y, f > 2 ? 'o' : 'n').set(12, y + 1, f > 1 ? 'n' : 'm').set(11, y + 1, f > 2 && y < 14 ? 'n' : '.'); if (f === 7 || f === 8) px.set(18 - f, 14 - (f - 7), 'O').set(6 + f, 14 - (f - 7), 'O').set(12, 15, f < 8 ? 'w' : 'n').set(10, 15, 'o').set(14, 15, 'o'); });

  /* ---- the first drop out of a needle, and bubbles in the glass */
  live('vaccine', 14, 120, function (px, f) {
    const d = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0][f]; px.stamp(0, 0, [
      '................',
      '................',
      '..12223.........',
      '..23344.........',
      '...OwO..........',
      '..OwOoo..1..2...',
      '.OwOooon..OwOo..',
      '.OwOooon..O1Oo..',
      '.HHHHHFF..OwOo..',
      '.HwHHFFF..HHHF..',
      '.HHHHFFF..HwHF..',
      '.HHHFFFD..HHFF..',
      '.FFFFFDD..2334..',
      '..DDDDD....3....',
      '...........4....',
      '................'
    ]);
    px.rect(10, 5, 4, 1, '.').rect(11, 2 + d, 2, 4 - d, '3').rect(11, 2 + d, 1, 4 - d, '1').rect(10, 1 + d, 4, 1, '1').set(13, 1 + d, '3').rect(9, 5, 6, 1, '2').set(9, 5, '1').set(14, 5, '4'); if (d) px.rect(10, 8, 4, 1, 'H').set(13, 8, 'F').rect(10, 9, 4, 0, 'H'); else px.rect(10, 8, 4, 1, 'O').set(13, 8, 'o'); const b = (f * 2) % 14; return px.set(3 + (b % 3), 11 - Math.floor(b / 4), 'O');
  }, (px, f) => { if (f > 2 && f < 6) px.set(11, 15, 'H'); if (f === 3) px.set(11, 14, 'H'); });

  /* ---- a block with two holes, and a trowel that draws over its edge */
  live('concrete', 14, 120, function (px, f) {
    const x = [0, 0, 1, 2, 3, 4, 4, 4, 3, 2, 1, 0, 0, 0][f]; px.stamp(0, 4, [
      '....1111111111..',
      '...1II5511II553.',
      '..1I5551I551223.',
      '.11111111111233.',
      '.22222222222344.',
      '.23222223222344.',
      '.22222222222345.',
      '.32222322222345.',
      '.33332333323445.',
      '.4444444444445..'
    ]);
    return before(px, new G.Px(16, 16).stamp(1 + x, 1, ['.......ed', '......edc', '.....5dc.', '..w14....', '.w1124...', 'w11233...', '.3344....']));
  });

  /* ---- the door opens on light and cold air */
  live('refrigerator', 18, 100, function (px, f) {
    const o = [1, 1, 1, 2, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0, 0, 0, 0, 1][f]; px.rect(2, 1, 9, 13, '1').rect(3, 1, 7, 1, 'w').rect(2, 2, 1, 11, 'w').set(2, 1, '.').set(10, 1, o ? '1' : '.').rect(10, 2, 1, 12, '3').rect(2, 13, 9, 1, '3').rect(3, 14, 2, 1, '5').rect(8, 14, 2, 1, '5');
    if (o) { px.rect(3, 2, 7, 11, 'X').rect(3, 2, 7, 1, 'w'); px.stamp(3, 3, ['.rs..w.', 'rrq.ww1', 'ooooooo', '.i.xxv.', 'hhgxvvv', 'ooooooo', '.v..n..', 'vvu.nm.', 'vvu.nm.'].map(r => r.replace(/\./g, 'X'))); const w = [0, 2, 3, 4][o]; px.rect(11, 1, w, 14, '1').rect(11, 1, 1, 14, '3').rect(10 + w, 2, 1, 12, '3').rect(11, 1, w, 1, 'w').rect(12, 2, Math.max(0, w - 2), 12, 'w').set(10 + w, 7, '4').set(10 + w, 8, '4'); if (w > 2) px.rect(12, 5, w - 2, 1, 'o').rect(12, 9, w - 2, 1, 'o').set(12, 4, 'r').set(12, 8, 'v'); }
    else px.rect(3, 2, 7, 11, 'w').rect(8, 3, 2, 10, '1').rect(2, 5, 9, 1, '3').rect(8, 7, 1, 3, '4').rect(8, 3, 1, 2, '4');
    return px;
  }, (px, f) => { const t = f - 4; if (t >= 0 && t < 6) [[4, 0], [7, 2], [9, 4]].forEach(([x, k]) => { const y = 13 + ((t + k) % 6 >> 1); px.set(x - (t >> 2), y, 'O').set(x + 1, y, 'w'); }); });
})();
