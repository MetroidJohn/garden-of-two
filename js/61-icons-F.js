/* Item pictures, group F: fire turned on ore, metal, tools of metal, wheels and boats. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2;
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }
  const pic = rows => new G.Px(16, 16).stamp(0, 0, rows);

  /* ---- a hollowed log, and a paddle that dips */
  const DUGOUT = [
    'd...........dc',
    'dc.........dcb',
    'dddddddddddccb',
    '.caaaaaaaaacb.',
    '.dccbcccbccbb.',
    '..ccccbcccbb..',
    '...bbbbbbbb...'
  ], PADDLE = ['.......Ee', '......Ee.', '.....Ee..', '....Ee...', '...Ee....', '.EEe.....', 'EEed.....', 'Eed......', '.d.......'];
  live('canoe', 12, 130, function (px, f) {
    const up = [0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0][f], [dx, dy] = [[0, 0], [1, 0], [2, 0], [3, -1], [3, -2], [2, -2], [0, -2], [-1, -2], [-2, -2], [-2, -1], [-1, 0], [0, 0]][f];
    px.stamp(1, 4 - up, DUGOUT).water(1, 10, 14, 4, f, 12, { deep: 0, seed: 4, inside: (x, y) => (y < 13 || x > 2 && x < 13) && (y > 10 || x < 4 || x > 11) });
    return before(px, pic(PADDLE.map(r => '..' + r)).shift(dx + 1, 3 + dy));
  });

  /* ---- slowly it fills, quickly it blows */
  live('bellows', 12, 110, function (px, f) {
    const k = [6, 5, 3, 1, 1, 2, 3, 4, 5, 6, 7, 7][f], top = x => 9 - Math.round((x - 5) / 9 * k), low = x => 10 + Math.round((x - 5) / 9 * 2);
    for (let x = 6; x < 12; x++) for (let y = top(x); y <= low(x); y++) px.set(x, y, x % 2 ? (y < (top(x) + low(x)) / 2 ? 'J' : 't') : 'V'); for (let y = top(12) + 1; y < low(12); y++) px.set(12, y, y % 2 ? 'W' : '.');
    for (let x = 5; x < 15; x++) px.set(x, low(x), 'e').set(x, low(x) + 1, 'c'); for (let x = 5; x < 15; x++) px.set(x, top(x), 'c').set(x, top(x) - 1, 'E');
    return px.stamp(3, 8, ['.12', '123', '234', '.45']);
  }, (px, f) => { const t = f - 1; if (t < 0 || t > 4) return; px.set(2 - (t >> 1), 9, 'w').set(1 - (t >> 1), 9 + (t % 2 ? 1 : -1), 'w').set(2 - (t >> 1), 10 + (t > 2 ? 1 : 0), t > 2 ? '2' : 'O').set(1, 8 - (t > 2 ? 1 : 0), t > 3 ? '.' : 'O'); });

  /* ---- melted metal that seethes */
  G.defIcon('crucible', [
    '................',
    '................',
    '.....eJJJJJ.....',
    '...eJuuuuuuJt...',
    '.eeJuvxxxxvuJt..',
    '.JuuvxXXXXxvuW..',
    '..JuvxxXXxxvuW..',
    '..JJuuvvvvuutW..',
    '..tJJJuuuutttV..',
    '..tJttttttWWWV..',
    '..tJttttttWWWV..',
    '..tJtttttWWWVV..',
    '...tJttttWWWV...',
    '...tWWtWWWWVV...',
    '....WWWWVVVV....',
    '................'
  ], { n: 14, ms: 120, over(px, f) {
    const b = [[6, 5, 1], [9, 6, 5], [7, 4, 9]]; b.forEach(([x, y, a]) => { const t = f - a; if (t === 0) px.set(x, y, 'w'); if (t === 1) px.set(x, y, 'w').set(x - 1, y, 'X').set(x + 1, y, 'X').set(x, y - 1, 'X'); if (t === 2) px.set(x - 1, y, 'x').set(x + 1, y, 'x').set(x, y, 'v').set(x, y - 3, 'x'); if (t === 3) px.set(x + 1, y - 4, 'v'); if (t === 4) px.set(x + 1, y - 3, 'u'); });
  } });

  /* ---- fire at the top, red coals at the bottom, and a thread of metal that runs out */
  G.defIcon('smelter', [
    '................',
    '................',
    '................',
    '................',
    '....JtttttWV....',
    '.....ttttWV.....',
    '.....JttWWV.....',
    '....tttttWVV....',
    '....eeddddcb....',
    '...1223443445...',
    '...2344233455...',
    '..1233VVVV3345..',
    '..234VuvvuV455..',
    '..134VvxxvV345..',
    '..344uxXXxu455..',
    '................'
  ], { n: 8, ms: 120, over(px, f) {
    px.fire(5, 4, 6, 5, f, 8, 3); px.set(6, 12, f % 4 < 2 ? 'v' : 'u').set(9, 12, f % 3 ? 'u' : 'v').set(7, 13, f % 2 ? 'X' : 'x').set(6, 13, f % 4 > 1 ? 'x' : 'v'); px.set(5, 14, 'v').set(4, 15, f % 4 < 2 ? 'x' : 'v').set(3, 15, f % 4 > 1 ? 'x' : 'u').set(5, 15, f % 4 > 2 ? 'X' : 'v');
  } });

  /* ---- one heavy bar */
  G.defIcon('copper', [
    '................',
    '................',
    '................',
    '....eeeeeeeeeJ..',
    '...eSSeeeeeeJtt.',
    '..eSeeeeeeeJtWW.',
    '.eeeeeeeeeJttWW.',
    '.JJJJJJJJJtttWV.',
    '.tJJttttttttWWV.',
    '.ttttttttttWWV..',
    '.ttWttttWttWV...',
    '.WWWWWWWWWWV....',
    '................',
    '................',
    '................',
    '................'
  ], F.shine({ on: 'eSJtW', star: [4, 5, 3] }));

  /* ---- a flat blade on a bent handle */
  live('copper_axe', 12, 130, function (px) {
    for (let k = 0; k < 13; k++) px.set(1 + k, 14 - k, 'd').set(2 + k, 14 - k, 'c').set(2 + k, 15 - k, k ? 'b' : '.'); px.set(1, 13, 'e').set(13, 1, 'd'); const q = new G.Px(16, 16).poly([[1.2, 6.4], [6.4, 1.2], [9.4, 5.2], [5.6, 9]], 'J');
    for (let y = 0; y < 11; y++) for (let x = 0; x < 12; x++) if (q.get(x, y) !== '.') { const k = x + y - 7, a = x - y; q.set(x, y, k < 2 ? (a > -2 ? 'S' : 'e') : k < 4 ? (a > -3 ? 'e' : 'J') : a > 1 ? 'J' : a > -3 ? 't' : 'W'); } before(px, q);
    [[8, 5, 'E'], [9, 6, 'b'], [10, 7, 'E'], [7, 6, 'b'], [8, 7, 'E'], [9, 8, 'b'], [6, 7, 'E'], [7, 8, 'b'], [8, 9, 'E'], [7, 7, 'e'], [8, 6, 'e'], [8, 8, 'e'], [9, 7, 'e']].forEach(([x, y, c]) => px.set(x, y, c)); return px;
  }, (px, f) => px.glint(f, 8, { on: 'eSJtW', star: [4, 4, 3] }));

  /* ---- three bars, one on top of two */
  G.defIcon('bronze', [
    '................',
    '................',
    '................',
    '.....xxvvvvv....',
    '....xXxvvvvtW...',
    '....ttttttttW...',
    '....tWWWWWWWV...',
    '...VVVVVVVVVVV..',
    '..xxvvvVxxvvvv..',
    '.xXxvvtVXxvvvtW.',
    '.tttttWVtttttWV.',
    '.tWWWWWVtWWWWVV.',
    '.WWVVVVVWWVVVVV.',
    '................',
    '................',
    '................'
  ], F.twinkle([[6, 4, 2], [3, 9, 6], [10, 9, 9]], { n: 14 }));

  /* ---- a leaf of bronze with a rib */
  G.defIcon('bronze_knife', [
    '................',
    '.............x..',
    '...........xXv..',
    '.........xxXvt..',
    '........xvXvvW..',
    '.......xvXvvtW..',
    '......xvXvvtW...',
    '.....xvXvvtW....',
    '.....vXvvtW.....',
    '....kXvvtW......',
    '...ekktWW.......',
    '..edckk.........',
    '.edxcb..........',
    '.ddcb...........',
    '..cb............',
    '................'
  ], F.shine({ on: 'xXvtW', star: [11, 3, 7] }));

  /* ---- a pick and a chisel */
  const CHISEL = [
    '................',
    '.xx.............',
    '.xXv............',
    '..xvvt..........',
    '...xvvt.........',
    '....xvtW........',
    '.....vtWb.......',
    '......Wcdb......',
    '.......cddc.....',
    '........cddc....',
    '.........cddc...',
    '..........cddb..',
    '...........cddb.',
    '............cbb.',
    '................',
    '................'
  ], PICK = [
    '................',
    '......xxvv......',
    '.....xXvvvvv.dc.',
    '.....t..tvvvvcb.',
    '..........vvvt..',
    '.........edvvvt.',
    '........edc.vvt.',
    '.......edc...vt.',
    '......edc....vt.',
    '.....edc.....tW.',
    '....edc......W..',
    '...edc..........',
    '..edc...........',
    '.edc............',
    '.dc.............',
    '................'
  ];
  live('bronze_tools', 12, 130, px => before(pic(CHISEL), pic(PICK)), (px, f) => px.glint(f, 8, { on: 'xvtW', star: [2, 2, 2] }));

  /* ---- a gleam that jumps from tooth to tooth */
  G.defIcon('saw', [
    '................',
    '................',
    '................',
    '................',
    '.eedd...........',
    '.ed.ddxxxxxxxx..',
    '.dc..cxXvvvvvvt.',
    '.dcc.cvvvvvvvvt.',
    '..dddcvvvvvvtvt.',
    '...cccvtvtvtvtW.',
    '....bbt.t.t.t.W.',
    '................',
    '................',
    '................',
    '................',
    '................'
  ], { n: 14, ms: 110, over(px, f) { const k = f - 2; if (k < 0 || k > 4) return; px.set(6 + k * 2, 10, 'w').set(6 + k * 2, 9, 'X'); if (k === 4) px.star(14, 9, 2); } });

  /* ---- the last board is laid down */
  const BOARDS = [
    '.EEEEEEEEEEEE...',
    '.eedeeeedeeee...',
    '.bcccbcccccbb...',
    '...EEEEEEEEEEEE.',
    '...eeeedeeeedee.',
    '...ddddcddddddc.'
  ], PLANK = [
    '....EEEEEEEEEEE.',
    '...EEeeEEEEEEed.',
    '..EEEEEEEeeEEdc.',
    '..eeeedeeeeeedc.',
    '..bccccccbccccb.'
  ];
  live('plank', 14, 110, (px, f) => { const up = [0, 0, 1, 2, 2, 2, 2, 1, 0, 1, 0, 0, 0, 0][f]; return px.stamp(0, 8, BOARDS).stamp(0, 3 - up, PLANK); }, (px, f) => { if (f === 8) px.set(1, 8, 'E').set(15, 8, 'E'); if (f === 9) px.set(0, 7, 'e').set(15, 7, 'e').set(1, 6, 'E'); });

  /* ---- six spokes, a hub, and iron around it */
  live('wheel', 8, 130, function (px, f) {
    const th = f / 8 * TAU / 6;
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const u = x - 7.5, v = y - 7.5, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d <= 7.05) px.set(x, y, d > 6.2 ? (l > 0.5 ? '1' : l > -0.3 ? '3' : '5') : d > 4.95 ? (l > 0.55 ? 'e' : l > -0.2 ? 'd' : 'c') : l > 0.1 && d > 3.9 ? 'k' : 'a'); }
    for (let k = 0; k < 6; k++) { const a = th + k * TAU / 6, c = Math.cos(a), s = Math.sin(a); for (let r = 1.6; r < 5; r += 0.5) px.set(7.5 + c * r, 7.5 + s * r, s > 0.3 ? 'c' : c < -0.2 || s < -0.5 ? 'e' : 'd'); px.set(7.5 + Math.cos(a + 0.52) * 6.6, 7.5 + Math.sin(a + 0.52) * 6.6, 'I'); }
    return px.rect(7, 6, 2, 4, 'c').rect(6, 7, 4, 2, 'c').rect(7, 6, 2, 1, 'e').rect(6, 7, 1, 2, 'e').rect(7, 7, 2, 2, '4').set(7, 7, 'w');
  });

  /* ---- a wheel, a box and a shaft; it jolts */
  const BOX = [
    '................',
    '..d..d..d..d..d.',
    '..EEEEEEEEEEEEe.',
    '..c..c..c..c..b.',
    '..EeEEeEEeEEeEd.',
    '..dddddddddddcb.',
    '..cccccccccccbb.',
    '.eddddddddddddb.',
    '.dbbbbbbbbbbbb..',
    '.c..............'
  ], DISC = ['..EEe..', '.EaaaE.', 'EaaaaaE', 'Eaaaaad', 'eaaaaad', '.eaaad.', '..ddc..'];
  live('cart', 12, 100, function (px, f) {
    const up = f === 3 || f === 4 ? 1 : 0, q = new G.Px(16, 16).stamp(6, 8, DISC); px.stamp(0, -up, BOX);
    for (let k = 1; k < 3; k++) [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([a, b]) => (f >> 1) % 2 ? q.set(9 + (a + b) * (k > 1 ? 1.4 : 1), 11 + (b - a) * (k > 1 ? 1.4 : 1), 'd') : q.set(9 + a * k, 11 + b * k, 'e')); return before(px, q.set(9, 11, '1'));
  });

  /* ---- two bars, still dark from the fire */
  const BAR = [
    '................',
    '................',
    '................',
    '...........112..',
    '.........112233.',
    '.......11223344.',
    '.....11223344...',
    '...11223344.....',
    '.w1223344.......',
    '.1w23344........',
    '.32244..........',
    '..45............'
  ];
  live('iron', 12, 130, px => before(pic(BAR).shift(0, -1), pic(BAR).shift(0, 3)), (px, f) => px.glint(f, 8, { on: '12345', star: [3, 12, 6] }));

  /* ---- a hammer and an axe */
  const HATCHET = [
    '................',
    '...11...........',
    '..w122..........',
    '.w1223de........',
    '.12234ddc.......',
    '.1234..ddc......',
    '..34....ddc.....',
    '.........ddc....',
    '..........ddc...',
    '...........ddc..',
    '............ddc.',
    '.............dc.',
    '..............b.',
    '................',
    '................',
    '................'
  ], SLEDGE = [
    '................',
    '.........12.....',
    '........1223....',
    '........12233...',
    '.........122334.',
    '.........e12334.',
    '........ed.3445.',
    '.......edc..45..',
    '......edc.......',
    '.....edc........',
    '....edc.........',
    '...edc..........',
    '..edc...........',
    '.edc............',
    '.dc.............',
    '................'
  ];
  live('iron_tools', 12, 130, px => before(pic(HATCHET).shift(0, 1), pic(SLEDGE)), (px, f) => px.glint(f, 8, { on: '12345', star: [10, 3, 5] }));

  /* ---- an anvil in front of the hearth; every blow throws sparks */
  const ANVIL = ['.w111111111112', '.3322222222233', '...344333344..', '.....4334.....', '.....4334.....', '...22333344...', '..2344444455..'];
  live('forge', 16, 100, function (px, f) {
    const HEARTH = ['...WttWttWtt....', '..WWaaaaaaaWV...', '..tVaaaaaaaVW...', '..WVaaaaaaaVV...', '..tVaaaaaaaVW...', '..WVaaaaaaaVV...', '..tVaaaaaaaVW...']; px.stamp(1, 1, HEARTH); px.fire(5, 7, 7, 6, f % 8, 8, 2);
    return px.stamp(1, 8, ANVIL).stamp(5, 7, [f % 8 < 2 ? 'xXXx' : f % 8 < 5 ? 'vxxv' : 'uvvu']);
  }, (px, f) => px.sparks(7, 7, f % 8, { many: 7, seed: f < 8 ? 2 : 5, wide: 3.4, high: 2, fall: 4 }));
})();
