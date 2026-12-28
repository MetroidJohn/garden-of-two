/* Item pictures, group G: crafts of towns, glass, gears, towers, print and steam. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2, clamp = G._.brush.clamp;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }

  /* A shape told by a function of the place, looked at four times as finely as the pixels: of(x, y) gives a letter or nothing. */
  function fine(px, x0, y0, x1, y1, of) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const seen = [], many = []; let all = 0, best = 0; for (let k = 0; k < 16; k++) { const c = of(x + (k % 4 - 1.5) / 4, y + ((k >> 2) - 1.5) / 4); if (!c) continue; let i = seen.indexOf(c); if (i < 0) { i = seen.length; seen.push(c); many.push(0); } all++; if (++many[i] > many[best]) best = i; } if (all > 6) px.set(x, y, seen[best]); }
    return px;
  }

  /* ---- it swings, and the clapper comes a little later */
  const WAG = [0, 0.7, 1, 0.7, 0, -0.7, -1, -0.7];
  live('bell', 8, 140, function (px, f) {
    const a = WAG[f] * 1.7, c = WAG[(f + 6) % 8] * 2.4, k = Math.round(7 + a + c * 0.4); px.rect(k, 13, 2, 2, 'W').set(k, 13, 'J');
    [1.2, 2, 2.6, 2.9, 3.1, 3.3, 3.6, 3.9, 4.4, 5].forEach((w, j) => { const cx = 7.5 + a * (j + 1) / 10; for (let x = 0; x < 16; x++) { const u = (x - cx) / w; if (Math.abs(u) <= 1) px.set(x, 3 + j, j === 8 ? (u < -0.6 ? 'v' : u < 0.2 ? 't' : 'W') : u < -0.72 ? 'v' : u < -0.3 ? 'X' : u < 0.12 ? 'x' : u < 0.55 ? 'v' : u < 0.82 ? 't' : 'W'); } });
    return px.rect(3, 1, 10, 1, 'd').rect(3, 2, 10, 1, 'b').rect(7, 2, 2, 1, '4');
  });

  /* ---- a star of light goes around it */
  G.defIcon('gold_ring', [
    '................',
    '................',
    '.....xXxxxv.....',
    '...xXxvvvvvvt...',
    '..xXvtWWWWWtvt..',
    '.xXvtV....VWvvt.',
    '.xXvW......WxvW.',
    '.XxvW......WxvW.',
    '.xxvtV....VtvvW.',
    '.xvvvtttttvvvtW.',
    '..xvvvvvvvvvtW..',
    '..vvxxvvvvvttW..',
    '...tvvvvtttWV...',
    '.....WWWWVV.....',
    '................',
    '................'
  ], F.twinkle([[3, 5, 1], [8, 2, 4], [12, 6, 7], [5, 11, 10]], { n: 15, ms: 120 }));

  /* ---- one blow on each */
  const NAIL = ['w111', '2334', '.13.', '.13.', '.13.', '.14.', '.14.', '.14.', '.14.', '.15.', '..5.'];
  live('nails', 16, 100, function (px, f) { const down = [0, 0, 0]; [2, 6, 10].forEach((a, k) => { if (f >= a) down[k] = f - a < 2 ? 2 : 1; if (f > 13) down[k] = 0; }); return px.stamp(1, 3 + down[0], NAIL).stamp(6, 1 + down[1], NAIL).stamp(11, 3 + down[2], NAIL); },
    (px, f) => [[2, 2, 4], [6, 7, 2], [10, 12, 4]].forEach(([a, x, y]) => { if (f === a) px.set(x - 2, y - 1, 'X').set(x + 3, y - 1, 'X').set(x, y - 1, 'w').set(x + 1, y - 1, 'w'); if (f === a + 1) px.set(x - 3, y - 2, 'x').set(x + 4, y - 2, 'x'); }));

  /* ---- a tap that drips */
  G.defIcon('barrel', [
    '................',
    '....eeddddcc....',
    '...edcbbbbccb...',
    '...edcccccbbb...',
    '..w1223333445...',
    '..eddcddbdccbb..',
    '..eddcddbdccbb..',
    '.eeddcddbdccbbb.',
    '.eeddcdvxdccbbb.',
    '.eeddcdvtdccbbb.',
    '..eddcddbdccbb..',
    '..eddcddbdccbb..',
    '..w12233334455..',
    '...ddccccbbba...',
    '....cbbbbbaa....',
    '................'
  ], { n: 12, ms: 120, over(px, f) { if (f > 1 && f < 4) px.set(7, 10, 'r'); if (f > 3 && f < 7) px.set(7, 7 + f - 1 + (f > 5 ? 1 : 0), 'r').set(7, 6 + f - 1, 's'); if (f === 7) px.set(6, 14, 's').set(8, 14, 's'); } });

  /* ---- the sail fills, the boat rises and sinks */
  const HULL = [
    '.ed..........ed.',
    '.deeddddddddedc.',
    '..ddcddcddcddb..',
    '...ccbcccbccb...',
    '....bbbbbbbb....'
  ];
  live('sailboat', 12, 140, function (px, f) {
    const up = f > 1 && f < 6 ? 1 : 0, wind = 0.5 - 0.5 * Math.cos(f / 12 * TAU); px.rect(7, 1 - up, 1, 10, 'c');
    for (let j = 0; j < 7; j++) { const wide = 9 + Math.round(Math.sin((j + 1.5) / 8 * Math.PI) * (1.2 + wind * 1.4)); for (let i = 0; i < wide; i++) { const k = Math.floor(i / wide * 5), red = k % 2 < 1; px.set(3 + i, 3 - up + j, j > 5 ? (red ? 'q' : '2') : i > wide - 2 ? (red ? 'q' : '1') : k < 1 ? (i ? 'r' : 's') : red ? 'r' : 'w'); } }
    px.rect(2, 2 - up, 12, 1, 'd').set(2, 2 - up, 'e').set(13, 2 - up, 'c').stamp(0, 9 - up, HULL); return px.water(1, 12, 14, 3, f, 12, { deep: 0, seed: 7, inside: (x, y) => y < 14 || x > 2 && x < 13 });
  });

  /* ---- a flame behind glass */
  const FLAME = [['.x..', '.Xx.', 'xwXv', 'vwXv', 'uvvu'], ['..x.', '.xX.', 'vXwx', 'vXwv', 'uvvu'], ['....', '.xx.', 'vXXx', 'xwwv', 'uvvu'], ['.v..', '.xx.', 'vXXv', 'vwwx', 'uvvu']];
  live('lantern', 8, 130, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '......3444......',
      '.....3....5.....',
      '......1234......',
      '....12233445....',
      '...1223334445...',
      '...3WWttttWWI...',
      '...3WttttttWI...',
      '...3tttvvtttI...',
      '...3ttvvvvttI...',
      '...3ttvvvvttI...',
      '...3WttvvttWI...',
      '...1223334445...',
      '..122333344455..',
      '..445555555555..',
      '................'
    ]);
    return px.stamp(6, 7, FLAME[[0, 1, 0, 2, 3, 1, 3, 2][f]]).set(4, 7, 'E').set(4, 8, f % 4 < 2 ? 'E' : 'e').set(5, 6, f % 3 ? 'J' : 'e');
  });

  /* ---- glass in a wooden ring; the light runs through it to one hot point */
  G.defIcon('lens', [
    '................',
    '........eedd....',
    '......eednnmdc..',
    '.....edOoonnmdc.',
    '.....dOwoonnmcb.',
    '....edOwooonnmc.',
    '....ddwooooonmb.',
    '....ddnoooOonmb.',
    '.....dnooOoomcb.',
    '.....cdnooonmcb.',
    '....edcdmmmmcb..',
    '...edcbccccbb...',
    '..edcb..bbb.....',
    '.edcb...........',
    '..cb............',
    '................'
  ], { n: 14, ms: 120, over(px, f) { const k = f - 1; if (k >= 0 && k < 6) for (let y = 2; y < 11; y++) for (let x = 5; x < 14; x++) { const d = x + y - 10 - k * 2; if ('nmO o'.includes(px.get(x, y)) && d >= 0 && d < 2) px.set(x, y, d ? 'O' : 'w'); } px.star(10, 7, f - 5); } });

  /* ---- a gleam on one glass, then on the other */
  G.defIcon('spectacles', [
    '................',
    '................',
    '................',
    '................',
    '................',
    '..xxvv....xxvv..',
    '.xOOoov..xOOoov.',
    '.vOwooxvvxOwoot.',
    '.vOooot..vOooot.',
    '.vooont..vooont.',
    '..tttW....tttW..',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], { n: 14, ms: 120, over(px, f) { [[1, 1], [9, 4]].forEach(([x, a]) => { const t = f - a; if (t >= 0 && t < 4) for (let y = 5; y < 11; y++) for (let i = 1; i < 5; i++) if ('Oown'.includes(px.get(x + i, y)) && (i + y - 5 === t * 2 || i + y - 5 === t * 2 + 1)) px.set(x + i, y, 'w'); }); px.star(12, 5, f - 7); } });

  /* ---- the needle swings and finds north again */
  live('compass', 16, 110, function (px, f) {
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const u = x - 7.5, v = y - 7.5, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d < 7.1) px.set(x, y, d > 5.5 ? (l > 0.6 ? 'X' : l > 0.1 ? 'x' : l > -0.5 ? 'v' : 't') : d > 4.6 && l > 0 ? 'Y' : 'w'); }
    [[7, 2], [8, 2], [7, 13], [8, 13], [2, 7], [2, 8], [13, 7], [13, 8]].forEach(([x, y]) => px.set(x, y, 'W')); const a = [0, 0, 0.6, 1.5, 1.9, 1.2, 0.2, -0.7, -0.9, -0.4, 0.3, 0.5, 0.2, -0.2, -0.1, 0][f] + 0.55, c = Math.cos(a), s = Math.sin(a);
    fine(px, 2, 2, 13, 13, (x, y) => { const u = x - 7.5, v = y - 7.5, along = u * s - v * c, across = u * c + v * s, wide = 1.5 * (1 - Math.abs(along) / 5.2); return Math.abs(along) > 5 || Math.abs(across) > wide + 0.25 ? null : along > 0 ? (across > 0 ? 'q' : 'r') : across > 0 ? 'l' : 'm'; });
    return px.rect(7, 7, 2, 2, 'v').set(7, 7, 'X');
  });

  /* ---- one drives the other */
  function gear(px, cx, cy, r, n, turn, t) {
    return fine(px, Math.floor(cx - r - 1), Math.floor(cy - r - 1), Math.min(14, Math.ceil(cx + r + 1)), Math.min(14, Math.ceil(cy + r + 1)), (x, y) => { const u = x - cx, v = y - cy, d = Math.sqrt(u * u + v * v); if (d > r + 1 || d > r - 0.7 && Math.cos((Math.atan2(v, u) - turn * TAU) * n) <= -0.1) return null; const l = (-u * 0.6 - v * 0.8) / (d || 1); return d < 1.05 ? 'k' : d < r * 0.5 ? t[l > 0 ? 0 : 2] : d > r - 1.2 ? t[l > 0.45 ? 0 : l > -0.25 ? 1 : 2] : t[l > 0.3 ? 2 : 1]; });
  }
  live('gears', 12, 130, (px, f) => before(gear(px, 5.5, 5.5, 3.9, 8, f / 12 / 8 + 0.0625, '1234'), gear(new G.Px(16, 16), 11.4, 11.4, 2.5, 6, -f / 12 / 6, 'xvtW')));

  /* ---- four sails of cloth */
  live('windmill', 12, 130, function (px, f) {
    px.stamp(0, 4, ['......tJtW......', '.....JttWWV.....', '.....edccb......', '....eddccbb.....', '....edddccb.....', '....eddccbb.....', '...12223344.....', '...122qq344.....', '...122qp3445....', '..1222qp33445...', '..33334434455...']);
    const arms = [0, 1, 2, 3].map(k => ((f / 12 + 0.5 + k) / 4) * TAU).map(b => [Math.cos(b), Math.sin(b)]), sails = fine(new G.Px(16, 16), 0, 0, 14, 14, (x, y) => { const u = x - 7.5, v = y - 6; for (let k = 0; k < 4; k++) { const [c, s] = arms[k], along = u * c + v * s, across = v * c - u * s; if (along < 0.2 || along > 7 || across < -0.55 || across > 2.5) continue; if (across < 0.55) return 'c'; if (along > 1.9) return along % 2.4 < 0.5 || across > 1.8 ? 'Y' : 'U'; } return null; });
    return before(px, sails.rect(7, 5, 2, 2, 'b').set(7, 5, 'e'));
  });

  /* ---- the long hand goes round */
  live('clock_tower', 12, 160, function (px, f) {
    px.stamp(0, 0, [
      '.......t........',
      '......tJ........',
      '.....JttW.......',
      '....JtttWWV.....',
      '...JtttttWWV....',
      '..WVVVVVVVVVVa..',
      '...1222233344...',
      '...122....334...',
      '...12......34...',
      '...12......34...',
      '...22......34...',
      '...223....344...',
      '...1222333344...',
      '..112222333445..',
      '..222233334455..',
      '................'
    ]);
    for (let y = 5; y < 14; y++) for (let x = 3; x < 13; x++) { const u = x - 7.5, v = y - 9, d = Math.hypot(u, v); if (d < 4.4) px.set(x, y, d > 3.3 ? (u + v < -1 ? 'x' : u + v < 3 ? 'v' : 't') : 'w'); }
    const a = f / 12 * TAU, h = 2.2; for (let r = 0.5; r <= 3; r += 0.5) px.set(7.5 + Math.sin(a) * r, 9 - Math.cos(a) * r, 'k'); for (let r = 0; r <= 1.8; r += 0.5) px.set(7.5 + Math.sin(h) * r, 9 - Math.cos(h) * r, 'q'); return px.set(7, 9, 'k');
  });

  /* ---- the telescope follows a star, and one falls */
  const TOWER = [
    '................',
    '................',
    '................',
    '....noxnm.......',
    '...noonnnml.....',
    '..noxnnnnmml....',
    '..onnnnxnnml....',
    '..nnnnnnnmml....',
    '.EEeeeeeeeeddc..',
    '..cccccccccbb...',
    '..EEUEeEeeedd...',
    '..EUEEoleeedd...',
    '..EEUEmleEedd...',
    '..EUEeEeeeedd...',
    '.12222333334445.',
    '................'
  ], TUBE = [['......xx', '....xxvt', '..xxvvt.', '.vvvtt..', '.vtt....'], ['.....xx.', '....xvvt', '...xvvt.', '..xvtt..', '..vt....']];
  live('star_tower', 14, 140, function (px, f) { px.stamp(0, 0, TOWER); const k = f > 2 && f < 10 ? 1 : 0; return before(px, new G.Px(16, 16).stamp(7, k ? 1 : 2, TUBE[k])); },
    (px, f) => { px.set(2, 1, f % 7 < 5 ? 'X' : 'v').set(1, 4, f % 6 < 2 ? 'x' : '.'); const t = f - 4; if (t >= 0 && t < 4) for (let i = 0; i < 3; i++) if (px.get(10 - t * 2 + i, t - (i >> 1)) === '.') px.set(10 - t * 2 + i, t - (i >> 1), i ? (i > 1 ? 'v' : 'x') : 'w'); });

  /* ---- the bar turns the screw, and there is a picture on the sheet */
  live('printing_press', 18, 110, function (px, f) {
    const down = [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 1, 0, 0, 0, 0, 0][f], bar = [0, 0, 0, 0, 0, 0, 0, 2, 4, 5, 5, 4, 2, 0, 0, 0, 0, 0][f], out = [0, 0, 3, 8, 14, 9, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][f];
    px.stamp(0, 0, ['................', '..eeeeeeeeeeed..', '..dccccccccccb..', '..dcaa....aacb..', '..dc........cb..', '..dc........cb..', '..dc........cb..', '..dc........cb..', '..dc........cb..', '..dc........cb..', '..dc........cb..', '................', '.eddddddddddddc.', '..cbbbbbbbbbbb..', '..dc........cb..']);
    for (let y = 3; y < 7 + down; y++) px.set(7, y, y % 2 ? 'w' : '3').set(8, y, y % 2 ? '2' : '4'); px.rect(4, 7 + down, 8, 1, 'e').rect(4, 8 + down, 8, 1, 'c').set(4, 8 + down, 'b');
    const q = new G.Px(16, 16), page = (o, ink) => { for (let x = 1; x < 15; x++) { const i = x - 1 - o; if (i < 0 || i > 13) continue; q.set(x, 10, ink ? 'w44wrrwnnw44ww'[i] : 'w').set(x, 11, ink ? 'w4wwrrwnnw4www'[i] : i > 11 ? 'U' : 'w'); } }; if (f < 5) page(out, 1); else page(-out, f > 11);
    if (f === 4) q.rect(1, 11, 14, 1, 'c'); before(px, q); return before(px, new G.Px(16, 16).rect(7, 5 + down, 8 - bar, 1, 'E').set(14 - bar, 5 + down, 'e').set(5, 5 + down, bar > 2 ? 'E' : '.'));
  });

  /* ---- a boiler of copper, a chimney, and a wheel that never stops */
  live('steam_engine', 12, 110, function (px, f) {
    px.stamp(0, 0, [
      '................',
      '................',
      '................',
      '.JtttW..........',
      '..ttW...........',
      '..JtW...........',
      '..JtW..vv.......',
      '.eJJttttttW.....',
      '.SeJJtttttWW....',
      '.JJtttttttWWV...',
      '.tttttttttWVV...',
      '.WtWWWWWWWWVV...',
      '.auvua.aaaaaa...',
      '.12222333344445.',
      '.33344444455555.'
    ]);
    const w = new G.Px(16, 16), cx = 9.5, cy = 9.5, r = 4.6; for (let y = 4; y < 16; y++) for (let x = 4; x < 16; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d <= r) w.set(x, y, d > 3.2 ? (l > 0.5 ? 'O' : l > -0.3 ? 'n' : 'm') : 'a'); }
    for (let k = 0; k < 4; k++) { const a = (f / 12 + k) / 4 * TAU; for (let q = 0; q < 3.3; q += 0.5) w.set(cx + Math.cos(a) * q, cy + Math.sin(a) * q, k % 2 ? 'n' : 'o'); } w.rect(9, 9, 2, 2, 'v').set(9, 9, 'X'); px.set(3, 12, f % 2 ? 'x' : 'v').set(2, 12, f % 3 ? 'u' : 'v').set(4, 12, f % 4 < 2 ? 'v' : 'u');
    return before(px, w);
  }, (px, f) => { for (let i = 0; i < 2; i++) { const t = (f + i * 6) % 12; if (t < 9) px.puff(3 + t * 0.8, 2.4 - t * 0.25, t < 2 ? 0.8 : t < 6 ? 1.4 : 0.8); } });

  /* ---- it floats, and the fire under it breathes */
  live('balloon', 12, 150, function (px, f) {
    const y = [0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0][f];
    for (let v = 0; v < 10; v++) { const w = [3.2, 4.9, 5.9, 6.4, 6.4, 6.3, 5.8, 4.8, 3.6, 2.4][v]; for (let x = 1; x < 15; x++) { const u = (x - 7.5) / w; if (Math.abs(u) > 1.03) continue; const a = Math.abs(u), s = a < 0.24 || a > 0.72, l = -u * 0.7 - (v - 4) / 8; px.set(x, 1 + v + y, s ? (l > 0.5 ? 's' : l > -0.35 ? 'r' : 'q') : l > 0.4 ? 'X' : l > -0.3 ? 'x' : 'v'); } }
    return px.set(6, 11 + y, 'd').set(9, 11 + y, 'b').rect(5, 12 + y, 6, 1, 'e').rect(6, 13 + y, 4, 1, 'c').set(10, 12 + y, 'c').set(9, 13 + y, 'b').rect(6, 14, 4, y ? 1 : 0, 'b');
  }, (px, f) => { const y = [0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0][f]; px.set(7, 11 + y, f % 3 ? 'x' : 'v').set(8, 11 + y, f % 2 ? 'u' : 'v'); });
})();
