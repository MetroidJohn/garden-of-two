/* Item pictures, group F: fire turned on ore, metal, tools of metal, wheels and boats. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2;
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => draw(new G.Px(16, 16), 0), { n, ms, film: (px, f) => { const q = draw(px.clear(), f); if (q !== px) px.blit(q, 0, 0); }, over });
  /* One part in front of another: its dark line is seen only where it crosses what is behind it. */
  function before(px, q) { const l = q.clone().contour(); for (let i = 0; i < l.d.length; i++) if (l.d[i] !== '.' && (q.d[i] !== '.' || px.d[i] !== '.')) px.d[i] = l.d[i]; return px; }
  const pic = rows => new G.Px(16, 16).stamp(0, 0, rows);

  /* ---- a hollowed log, and a paddle that dips */
  const DUGOUT = [
    'ed..........ed.',
    'eedd.....deedc.',
    'dcabbbbbbbbacb.',
    '.dcaaaaaaaacb..',
    '.cddddcdddccb..',
    '..ccdcccdccb...'
  ], PADDLE = ['.......dc', '......dc.', '.....dc..', '....dc...', '...dc....', '.ede.....', 'edd......', 'dc.......'];
  live('canoe', 12, 130, function (px, f) {
    const up = [0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0][f], [dx, dy] = [[0, 0], [1, 0], [2, 0], [3, -1], [3, -2], [2, -3], [0, -3], [-1, -3], [-2, -2], [-2, -1], [-1, 0], [0, 0]][f];
    px.water(1, 9, 14, 5, f, 12, { deep: 0, seed: 4, inside: (x, y) => y < 13 || x > 2 && x < 13 }); px.stamp(1, 5 - up, DUGOUT);
    return before(px, pic(PADDLE.map(r => '...' + r)).shift(dx, 3 + dy));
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
    '..1.4VvxxvV345..'.replace('1.4', '134'),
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
  G.defIcon('copper_axe', [
    '................',
    '.....SJ.....dc..',
    '...SeJJW...edcb.',
    '..SeJJtWV.edcb..',
    '..eJJttWVedcb...',
    '.SeJttWWcEbb....',
    '.eJttWWcEcEb....',
    '..tWWVcEcEcb....',
    '...VVedcEcb.....',
    '....edcb........',
    '...edcb.........',
    '..edcb..........',
    '.edcb...........',
    '.dcb............',
    '..b.............',
    '................'
  ], F.shine({ on: 'eSJtW', star: [3, 4, 3] }));

  /* ---- three bars, one on top of two */
  G.defIcon('bronze', [
    '................',
    '................',
    '................',
    '.....xxxxxxx....',
    '....xXxxxxxvt...',
    '....vvvvvvvtW...',
    '....tttttttWV...',
    '...WWWWWWWWWVV..',
    '..xxxxxWxxxxxx..',
    '.xXxxxvVXxxxxvt.',
    '.vvvvvtVvvvvvtW.',
    '.tttttWVtttttWV.',
    '.WWWWWWVWWWWWVV.',
    '................',
    '................',
    '................'
  ], F.twinkle([[6, 4, 2], [3, 9, 6], [10, 9, 9]], { n: 14 }));

  /* ---- a leaf of bronze with a rib */
  G.defIcon('bronze_knife', [
    '................',
    '............xv..',
    '...........xXv..',
    '.........xxXvt..',
    '........xvXvvW..',
    '.......xvXvvtW..',
    '......xvXvvtW...',
    '.....xvXvvtW....',
    '.....vXvvtW.....',
    '....kvvvtW......',
    '....dkttW.......',
    '...edckW........',
    '..edcb..........',
    '.edcb...........',
    '.dcb............',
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
  live('plank', 14, 110, (px, f) => { const up = [0, 0, 1, 2, 3, 3, 3, 1, 0, 1, 0, 0, 0, 0][f]; return px.stamp(0, 8, BOARDS).stamp(0, 3 - up, PLANK); }, (px, f) => { if (f === 8) px.set(1, 8, 'E').set(15, 8, 'E'); if (f === 9) px.set(0, 7, 'e').set(15, 7, 'e').set(1, 6, 'E'); });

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
    '................',
    '...e...e...e..e.',
    '..EEEEEEEEEEEEd.',
    '..cb..cb..cb.cb.',
    '..EEeEEEeEEEeEd.',
    '..dddcddddcddcb.',
    '..cccbccccbcccb.',
    '.eddddddddddddb.',
    '.dbbbbbbbbbbbb..',
    '.c..............'
  ];
  live('cart', 12, 110, function (px, f) {
    const up = f === 3 || f === 4 ? 1 : 0; px.stamp(0, -up, BOX);
    return before(px, new G.Px(16, 16).disc(9, 10, 3.6, 'a').wheel(9, 10, 4.3, f / 12 / 4 + 0.06, { spokes: 4, rim: 1.2 }));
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
  const ANVIL = ['.w11111111112..', '.33222222222334', '...344333344...', '.....4334......', '.....4334......', '...22333344....', '..2344444455...'];
  live('forge', 16, 100, function (px, f) {
    const HEARTH = ['...WttWttWtt....', '..WWaaaaaaaWV...', '..tVaaaaaaaVW...', '..WVaaaaaaaVV...', '..tVaaaaaaaVW...', '..WVaaaaaaaVV...', '..tVaaaaaaaVW...']; px.stamp(1, 1, HEARTH); px.fire(5, 7, 7, 6, f % 8, 8, 2);
    return px.stamp(1, 8, ANVIL.map(r => r.slice(0, 14))).stamp(5, 7, [f % 8 < 2 ? 'xXXx' : f % 8 < 5 ? 'vxxv' : 'uvvu']);
  }, (px, f) => px.sparks(7, 7, f % 8, { many: 7, seed: f < 8 ? 2 : 5, wide: 3.4, high: 2, fall: 4 }));
})();
