/* Item pictures: the signs of the groups people form (sd_, one for each end of every ideal), of the ways a town can decide things (rule_), of what somebody
   holds to be right (mo_), and five more for what goes on between people. None of them stands for anything outside this garden.
   Every sign of a group keeps the colors its members wear (G._.SIDE_INK), and a small stamp of the same thing is on its flag (GLYPH in js/71-society-view.js). How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const { art, drawn, sway, lean, tint } = G._.small, { rows, TAU, mod } = G._.brush;
  /* For pictures whose parts have a line of their own each. */
  const parts = (id, n, ms, draw, after) => G.defIcon(id, () => { const p = new G.Px(16, 16); draw(p, 0); return p; }, { line: false, n, ms, film: (px, f) => { draw(px.clear(), f); }, over: after });
  /* Something in front of what is there already, with a line of its own around it. */
  const over = (px, x, y, s) => px.blit(new G.Px(16, 16).stamp(x, y, rows(s)).outline(), 0, 0);

  /* ================================================================ groups */
  /* What you make is yours: a chest, and a look inside. What we have, we share: one bowl, many spoons. */
  const LID = rows(`
    ..xvAAAAAAxv..
    .AxvBAAAAAxvz.
    ABxvBAAAAzxvzz
    AAxvAAAzzzxvzy
    Azxvzzzzzzxvyy
    xxxxxXXXvvvvuu`), TRUNK = rows(`
    KKKKKXXvuKKKKK
    AAxvzXkvuzxvzy
    Azxvzxkvuzxvzy
    Azxvzvvuuzxvzy
    zzxvzzzzzzxvyy
    zzxvzzzzzyxvyy
    zyvuyyyyyyvuyy`);
  drawn('sd_own1', 26, 130, (px, f) => { const up = [0, 0, 0, 1, 2, 2, 2, 2, 2, 1][f] || 0; px.stamp(1, 8, TRUNK); if (up) { px.rect(1, 8 - up, 14, up + 1, 'v').rect(3, 8 - up, 10, up, 'X').stamp(6, 8, ['XXvu']); if (up > 1) px.rect(5, 6, 5, 1, 'w'); } px.stamp(1, 2 - up, LID); });

  const BOWL = rows(`
    jjjiiiiiiiiihh
    iKKKKKKKKKKKKg
    jihhhhhhhhhhhg
    jjiiiiiiiiihhg
    jiiwiwiwiwihhg
    jiwiwiwiwiihgg
    iiiiiiiiihhhgg
    .iiihhhhhhhgg.
    ..hhhhhhgggg..
    ....ggggff....`);
  drawn('sd_own2', 26, 130, (px, f) => { const k = f > 1 && f < 13 ? f - 2 : -1, d = i => k >= i * 3 && k < i * 3 + 5 ? 1 : 0; px.stamp(1 + d(0), 1, ['.EE...', '.EEe..', '..Eed.', '....d.', '.....d', '......']).stamp(6, 1 + d(1), ['EEe', 'EEe', 'Eed', '.d.', '.d.', '.d.']).stamp(9 - d(2), 1, ['...EE.', '..EEe.', '..eed.', '..d...', '.d....', '......']).stamp(1, 5, BOWL); });

  /* The door stays open, and somebody comes in. Our own come first: a small house behind a fence, and by and by there is light in the window. */
  G.defIcon('sd_open1', art(`
    .ccccccccc..ba
    .cvvvvvvvb.ccb
    .cvxxxxxvbdccb
    .cvxXXXxvbdbcb
    .cvxXXXxvbdccb
    .cvxXwXxvbdccb
    .cvxXwXxvbdcvb
    .cvxXwXxvbdccb
    .cvxXwXxvbdbcb
    .cvxXwXxvbdccb
    .cxxXwXXxbdccb
    .xxXXwwXXxvccb
    vxXXwwwwXXxv.b
    xXXXwwwwwXXxvu`), { n: 28, ms: 140, film(px, f) { const k = f - 4; if (k < 0 || k > 14) return; const big = k > 3 && k < 11, s = big ? ['.aa.', '.aa.', 'aaaa', 'aaaa', 'aaaa', 'aaaa', 'a..a', 'a..a'] : ['.aa', '.aa', 'aaa', 'aaa', 'aaa', 'a.a']; px.stamp(5, big ? 5 : 6, s); } });
  const FENCE = rows(`
    w..w..w..w..w.
    ww.ww.ww.ww.ww
    1w11w11w11w11w
    ww.ww.ww.ww.ww
    12.12.12.12.12`);
  parts('sd_open2', 28, 140, (px, f) => {
    const lit = f < 14 || f > 22; px.stamp(1, 1, rows(`
    .......bb.....
    ....HHFbb.....
    ...HHFFFFD....
    ..HHFFFFFFD...
    .HHFFFFFFFFD..
    HHFFFFFFFFFFD.
    .EEEEEEEEEEe..
    .EEaaEEvxvEe..
    .EEaaEExXxEe..
    .EEaaEEvxvEe..
    .EEaaEEEEEEe..`)); if (!lit) tint(px, { v: 'n', x: 'm', X: 'n' }, 8, 7, 11, 11);
    px.outline(); over(px, 1, 10, FENCE);
  });

  /* Try it and see: a wheel that runs away. Keep what has always worked: an old stump with all its rings, and something green on it. */
  const WHEEL = [`
    ....BBBC....
    ..BBCCCCCq..
    .BC..BC..Cq.
    .B...BC...q.
    BCCC.BC.CCCq
    BC.CCxvCC.Cq
    CC.CCvuCC.qq
    CCCC.CC.CCqq
    .C...Cq...q.
    .Cq..Cq..qq.
    ..CqqCqqqq..
    ....qqqq....`, `
    ....BBBC....
    ..BBCCCCCq..
    .BCC....CCq.
    .B.CC..CC.q.
    BC..CCCC..Cq
    BBBBCxvCCCCq
    CCCCCvuCqqqq
    CC..CCCC..qq
    .C.CC..Cq.q.
    .CqC....qqq.
    ..CqqCqqqq..
    ....qqqq....`].map(rows);
  drawn('sd_new1', 26, 110, (px, f) => px.stamp(3, f === 6 || f === 7 || f === 12 ? 1 : 2, WHEEL[f < 18 ? f % 2 : 0]),
    (px, f) => { if (f > 17) return; [[0, 4, 2], [0, 7, 2], [0, 10, 2], [1, 13, 2]].forEach(([x, y, w], i) => { const s = (f + i * 2) % 6; px.rect(x + (s > 3 ? 0 : 1), y, s === 5 ? 1 : w, 1, i % 2 ? 'C' : 'B'); }); });

  G.defIcon('sd_new2', art(`
    ....eEEEEe....
    ..eEE3333EEe..
    .eE33EEEE33Ee.
    .E3EE3333EE3e.
    .E3E3EEEe3E3e.
    .eE3EE33EE3ee.
    .2eEE3333EEe4.
    .222eeeeee344.
    .2232433434445
    .2322433434445
    1223243343444.
    122324334344.i
    1223343344h.ih
    .23.3444.4ih4.`), { n: 26, ms: 140, over(px, f) { const s = f > 1 && f < 9 ? 1 : 0; px.set(12, 10 + s, 'j').set(13, 10, 'i').set(14, 9 + s, 'j').set(13, 11, 'h').set(11, 11 + s, 'i').set(12, 12, 'h').set(12, 13, 'g'); } });

  /* Talk, and then talk again: two cups. Nobody pushes us around: a gate with bars, and it holds. */
  drawn('sd_peace1', 18, 130, px => px.stamp(1, 6, rows(`
    ..wwwww.wwwww.
    .1wtVV1.wtVV11
    1.wwww1.wwww1.
    1.wwww1.wwww1.
    1.Oonnm.srrrq.
    .1Oonnm.srrrq1
    ..wwww1.wwww1.
    ..wwww1.wwww1.
    ...1122..1122.`)), (px, f) => { px.steam(5, 5, 6, f, 18, 0).steam(11, 5, 6, f, 18, 1); });

  const GATE = rows(`
    ....112233....
    ..11uuuttt33..
    .1uuutbttbtt3.
    .1uutbuttbtb3.
    1uuutbuttbtbt3
    34444444444445
    2uuutbuttbtbt5
    2uuutbuttbtbt4
    1uuutbutxxvbt4
    1uuutbutxavbt4
    34444444444445
    1uuutbuttbtbt4
    1uuutbuttbtbt4
    2ttttbttbbtbb4`);
  drawn('sd_peace2', 26, 90, (px, f) => px.stamp(1 + ([0, 0, 0, 1, 0, 0, 0, 0, 1, 0][f] || 0), 1, GATE));

  /* Let people do as they like: a bird, and the hand that lets it go. Somebody has to say how it is done: a measuring rod. */
  const HAND = rows(`
    ..S.S.....
    S.S.S.S...
    S.S.S.S..S
    SSSSSSS.SS
    .SSSSSSSs.
    ..SSSSSs..
    ..nnnnm...`), BIRD = [`
    .oO....OO...
    .noO..OOO...
    ..noOOOOkO..
    n.nnoOOOOOv.
    .nmnnoOOO...
    ...mmno.....`, `
    ............
    ............
    n..noOOOkO..
    .nmnOOOOOOv.
    ..noOOnOO...
    ..oO...nO...`].map(rows);
  parts('sd_free1', 24, 120, (px, f) => { const up = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1][f] || 0, beat = f > 1 && f < 15 && f % 3 === 0 ? 1 : 0; px.stamp(2, 8, HAND).outline(); over(px, 3, 3 - up, BIRD[beat]); });
  drawn('sd_free2', 24, 110, (px, f) => { for (let x = 1; x < 15; x++) { const top = 8 - ((x - 1) >> 1); for (let y = 0; y < 7; y++) px.set(x, top + y, x === 1 ? (y < 5 ? 'x' : 'v') : x === 14 ? (y < 2 ? 'v' : 'u') : 'srrrrqp'[y]); if (x % 2 && x > 1) px.rect(x, top, 1, x % 4 === 3 ? 4 : 2, f > 1 && Math.floor((f - 2) / 1.5) === (x - 3) / 2 ? 'x' : 'w'); } });

  /* The woods are not ours: firs in the wind. There is so much to build: an axe that bites into a log. */
  const FIR = rows(`
    ...h....
    ...hg...
    ..ihg...
    ..hhgg..
    .ihhggf.
    ..hhgg..
    .ihhggf.
    iihhgggf
    .ihhggf.
    iihhgggf
    ihhhggff
    ...ca...`);
  const FIR2 = rows(`
    ...g...
    ...gf..
    ..ggf..
    ..hggf.
    .hggff.
    ..ggf..
    .hggff.
    hhgggff
    .hggff.
    hhggfff
    ...ca..
    ...ba..`);
  parts('sd_earth1', 26, 140, (px, f) => { const l = (x, y, r, k) => lean(new G.Px(16, 16).stamp(x, y, r), y, 12, q => sway(Math.max(0, f - k), 16) * (13 - q) / 12 * 1.3).outline(); px.blit(l(8, 3, FIR2, 3), 0, 0).blit(l(1, 2, FIR, 0), 0, 0); });
  const LOG = rows(`
    .xxxxxxxxxxxE.
    xvvuvvvuvvuEeE
    vvuuuvuuuvuedE
    uvuuuuutuuuEeE
    .tutttuttttuE.`), AXE = rows(`
    .........dc
    ........dc.
    .......dc..
    .112..dc...
    1w1123c....
    w112234....
    .12234.....
    ..234......
    ...4.......`);
  parts('sd_earth2', 26, 90, (px, f) => { const up = [0, 0, 0, 1, 2, 3, 3, 3, 0][f] || 0; px.stamp(1, 10, LOG).outline(); over(px, 3 + (up > 1 ? 1 : 0), 3 - up, AXE); if (!up) px.rect(6, 10, 3, 1, 'b').set(7, 11, 'b'); }, (px, f) => { const t = f - 8; if (t >= 0 && t < 4) [[5, 9, -1], [9, 9, 1], [7, 8, 0]].forEach(([x, y, d]) => px.set(x + d * t, y - [1, 2, 2, 0][t], t < 3 ? 'E' : 'e')); });

  /* There is more than we can see: a bell, and what answers it. Show it to me: a lens, and what one finds under it. */
  const BELL = rows(`
    .....onm......
    ....on.mm.....
    .....onm......
    ....oOnnm.....
    ...oOnnnmm....
    ...oOnnnmm....
    ..ooOnnnmml...
    ..onOnnnmml...
    ..onOnnnmml...
    ..onOnnnmml...
    .oonnnnnmmll..
    oOOooonnmmmll.
    mmmmmmmmlllll.
    .....xvu......`);
  drawn('sd_sky1', 24, 120, (px, f) => { const s = sway(f, 16); lean(px.stamp(1, 1, BELL), 4, 14, y => s * (y - 3) / 11 * 1.6); }, (px, f) => { px.stamp(11, 2, f > 2 && f < 14 && f % 6 < 3 ? ['.....', '..x..', '.xwx.', '..x..', '.....'] : ['..X..', '.XXx.', 'XXwxx', '.xxv.', 'x...v']); });
  const LENS = rows(`
    ...HHHFF.....
    .HHOOOOHF....
    .HOwwOOOHF...
    HOwOOooooHF..
    HOOOxxvooHF..
    HOOxXxvuoFD..
    FHOxxvuuoFD..
    .FHovuuoHFD..
    .FFHoooHFDvu.
    ..DFFFFFDvuFF
    .........uFFD
    ..........FDD
    ...........DD`);
  drawn('sd_sky2', 24, 130, (px, f) => { const d = [0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 0][f] || 0; px.stamp(1 + (d > 1 ? 1 : 0), 1 + (d ? 1 : 0), LENS); }, (px, f) => px.glint(f - 9, 13, { on: 'HOoFD' }));

  /* The ribbon that members wear: light, base, shadow. Each has the main color of its sign, and the fourteen bases lie as far apart as the palette allows. */
  G._.SIDE_INK = {
    sd_own1: ['A', 'z', 'y'], sd_own2: ['j', 'i', 'h'],
    sd_open1: ['x', 'v', 'u'], sd_open2: ['H', 'F', 'D'],
    sd_new1: ['B', 'C', 'q'], sd_new2: ['2', '3', '4'],
    sd_peace1: ['w', '1', '2'], sd_peace2: ['u', 't', 'b'],
    sd_free1: ['O', 'o', 'n'], sd_free2: ['r', 'q', 'p'],
    sd_earth1: ['h', 'g', 'f'], sd_earth2: ['v', 'u', 't'],
    sd_sky1: ['n', 'm', 'l'], sd_sky2: ['O', 'H', 'F']
  };

  /* ================================================================ ways of deciding */
  /* The old ones: three white heads, and one of them nods. */
  const OLD = [`
    ..112..
    .w1122.
    w112223
    1SSSS23
    1kSkSs3
    1kSkSs2
    .SSSs2.`, `
    ..ww1..
    .wdddc.
    wddddcb
    1ddddc2
    1kdkdc2
    1kdkdc2
    .w1112.`, `
    ..11222..
    .1122223.
    11eeee223
    1ekeekd23
    1ekeekd23
    1eeeeed23
    wwwwwww1.
    .wwwww11.
    ..www11..`].map(rows);
  parts('rule_elders', 28, 140, (px, f) => { over(px, 1, 1 + (f > 2 && f < 7 ? 1 : 0), OLD[0]); over(px, 8, 1 + (f > 16 && f < 21 ? 1 : 0), OLD[1]); over(px, 3, 6, OLD[2]); if (f > 9 && f < 13) px.rect(5, 9, 1, 1, 'e').rect(8, 9, 1, 1, 'e'); });

  /* Around one fire, and nobody sits higher than the others. */
  const FACE = (h, k, c) => ['.' + h.repeat(3) + '.', h.repeat(5), h + k.repeat(3) + h, k + 'k' + k + 'k' + k, '.' + k.repeat(3) + '.', c.repeat(5)], NECK = (h, d, c, e) => ['.' + h.repeat(2) + d + '.', h.repeat(4) + d, h.repeat(3) + d + d, '.' + h + d + d + '.', c.repeat(4) + e, c.repeat(4) + e];
  parts('rule_circle', 24, 130, (px, f) => {
    px.oval(7.5, 8.5, 6.6, 4.4, 'P').oval(7.5, 8.3, 5, 3, 'Q').outline(); over(px, 1, 1 + (f > 3 && f < 8 ? 1 : 0), FACE('b', 'd', 'h')); over(px, 10, 1 + (f > 13 && f < 18 ? 1 : 0), FACE('u', '7', 'A')); px.stamp(5, 9, ['c....c', '.dccd.', 'b.cc.b']);
  }, (px, f) => { px.stamp(6, 4, [['..u.', '.uv.', 'uvxu', 'uxXv', 'vXXv', '.vv.'], ['.u..', '.vu.', 'uxvu', 'vXxu', 'vXXv', '.vv.'], ['....', '.uu.', 'uvvu', 'vXXu', 'vXXv', '.vv.']][Math.floor(f / 2) % 3]); over(px, 1, 9, NECK('1', '2', 'r', 'q')); over(px, 10, 9, NECK('d', 'c', 'x', 'v')); });

  /* One goes ahead with a torch, and the others follow. */
  const TORCH = [['..u..', '.uv..', '.vxu.', 'uxXv.', '.vXv.', '..d..', '..d..', '..c..'], ['.u...', '.uu..', 'uvxu.', '.vXv.', '.vXu.', '..d..', '..d..', '..c..'], ['...u.', '..uu.', '.uxv.', 'uvXu.', '.vXv.', '..d..', '..d..', '..c..']];
  parts('rule_leader', 12, 130, (px, f) => {
    over(px, 1, 8, `
    .aab.
    aabbb
    acccb
    akckb
    .ccb.
    44445
    34445`);
    over(px, 11, 9, `
    .22.
    2233
    ddd3
    kdk3
    ddc.
    hhgg`);
    over(px, 4, 3, `
    ..bbb...
    .bcbbb..
    .bdddb..
    .dkdkd..
    .dkdkd.d
    ..ddc.dd
    .rrrqqd.
    rsrrqq..
    drrrqq..
    dxxvvu..
    .rrqqp..
    .rrqqp..`);
  }, (px, f) => px.stamp(10, 1, TORCH[f % 3]));

  /* A high seat that stays in one house. */
  G.defIcon('rule_house', art(`
    .....dedc.....
    ....deijec....
    xv.dedhidcc.xv
    vu.dcdcccbc.vu
    dc.crrrrqqb.cb
    dc.crsrrqqb.cb
    dc.crrrrqqb.cb
    dcccrrrrqqbccb
    eddcqqqqqpcddb
    dcrrrsrrrqqqcb
    dcrsrrrrrqqpcb
    dcccccccccccbb
    dc.xv....xv.cb
    cb.vu....vu.bb`), G._.film.shine({ star: [2, 3, 5], n: 24, ms: 120, long: 13, on: 'xvu' }));

  /* Hands that are held up to a light. */
  parts('rule_keepers', 26, 130, (px, f) => {
    over(px, 1, 6, `
    ..d....
    ..d.d..
    d.d.d..
    d.d.d..
    ddddddd
    dddddc.
    .dddc..
    .zAAz..
    zAAzzy.`); const q = new G.Px(16, 16).stamp(1, 6, rows(`
    ..S....
    ..S.S..
    S.S.S..
    S.S.S..
    SSSSSSS
    SSSSSs.
    .SSSs..
    .onnm..
    onnmml.`)).flip().outline(); px.blit(q, 0, 0);
  }, (px, f) => { const k = f > 3 && f < 14 ? 1 : 0; px.stamp(5, 1, k ? ['..xx..', '.xXXx.', 'xXwwXx', 'xXwwXv', '.xXXv.', '..vv..'] : ['......', '..xx..', '.xXXv.', '.xXXv.', '..vv..', '......']); [[3, 2], [12, 2], [2, 4], [13, 4]].forEach(([x, y], i) => px.set(x, y, k ? 'x' : 'v')); if (k) px.set(4, 1, 'v').set(11, 1, 'v').set(1, 2, 'v').set(14, 2, 'v'); });

  /* A mallet and a needle, one over the other, and a red thread. */
  parts('rule_crafts', 24, 130, (px, f) => {
    over(px, 1, 1, `
    ............11
    ...........1.1
    ...........112
    ..........112.
    .........112..
    ........112...
    .......112....
    ......112.....
    .....112......
    ....112.......
    ...112........
    ..112.........
    .11...........
    1.............`); over(px, 1, 1, `
    ...eec........
    ..eeddc.......
    .eeddccb......
    eeddccbb......
    eddccbbc......
    .dccbb.dc.....
    ..cbb..cdc....
    ........cdc...
    .........cdc..
    ..........cdc.
    ...........cdc
    ............cb`);
  }, (px, f) => { const d = f > 3 && f < 12 ? 1 : 0; [[13, 2], [12, 3], [13, 4], [14, 5], [14, 6], [13, 7], [12, 8], [12, 9]].forEach(([x, y], i) => px.set(x + (d && i > 2 && i < 6 ? -1 : 0), y, i % 3 ? 'r' : 's')); });


  /* The table from above, a chair on every side, and one more page to talk about. */
  G.defIcon('rule_council', art(`
    .....bbbb.....
    .....nnnn.....
    ..............
    ...EEEEEEEEe..
    b..Eedeeedee.b
    bo.Eeewweeqd.m
    bo.Eeww2eeqd.m
    bo.Eew33eeqd.m
    bo.Eew2eevud.m
    b..Eedeeeeed.b
    ...eddddddddb.
    ...cccccccccb.
    .....nnnm.....
    .....bbbb.....`), { n: 26, ms: 130, film(px, f) { const d = [0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 1][f] || 0; if (!d) return; px.rect(6, 6, 3, 4, 'e').stamp(6 + d, 6, ['ww', 'ww2', 'w33', 'w2']); if (d > 1) px.rect(10, 6, 1, 3, 'q'); } });

  /* Pebbles in a jar, and another one drops in. */
  drawn('rule_votes', 26, 110, (px, f) => {
    px.stamp(1, 5, rows(`
    ...oOOOOOOn...
    ...nmmmmmml...
    ..Ow......oo..
    .Ow........on.
    .Ow........on.
    .O.r2q3c2...n.
    .O2qc13r2cq3n.
    .Oc3r2qc3r2cn.
    ..n2c3r2q3cm..
    ...nnnmmmmm...`)); px.d = px.d.map((c, i) => { const x = i % 16, y = i >> 4; return c === '.' && y > 6 && y < 14 && x > 2 && x < 13 && px.d.slice(y * 16, y * 16 + x).some(q => q !== '.') && px.d.slice(y * 16 + x, y * 16 + 16).some(q => q !== '.') ? 'H' : c; });
    const y = [1, 1, 1, 2, 4, 7, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 1, 1, 1][f]; px.stamp(7, y, ['sr', 'rq']);
  });

  /* One who sits there and does not ask. */
  parts('rule_strong', 28, 140, (px, f) => {
    px.stamp(1, 1, rows(`
    ..v........v..
    ..4333333345..
    ..4555555555..
    ..4KKKKKKKK5..
    ..4KKKKKKKK5..
    ..4KKKKKKKK5..
    ..4KKKKKKKK5..
    .34KKKKKKKK54.
    334KKKKKKKK544
    345KKKKKKKK554
    34.44444444.45
    34..........45
    34..........45
    45..........55`)).outline();
    over(px, 4, 2, `
    ..aaab..
    ..aaaa..
    ..dddc..
    ..kddk..
    ..dbbc..
    .srrrqq.
    srrrrrqq
    rdddddcq
    cddcddcc
    .rrrqqp.
    .455554.
    .45..54.
    .aa..aa.`); if (f > 17 && f < 20) px.set(6, 5, 'c').set(9, 5, 'c'); if (f > 5 && f < 14) px.set(6, 5, 'd').set(7, 5, 'k').set(9, 5, 'd').set(10, 5, 'c').set(9, 5, 'k');
  });

  /* ================================================================ what goes on between people */
  /* Two who have turned their backs on each other, and what is between them. */
  parts('ui_grudge', 26, 120, (px, f) => {
    over(px, 1, 3, `
    .bbbb.
    bcbbbb
    dddbbb
    dkddbb
    dkddbb
    ddddcb
    .aadc.
    .dddc.
    ..dcc.
    .hhhhg
    hihhhg`); over(px, 9, 3, `
    .uuuu.
    uuvuuu
    uuuSSS
    uuSSkS
    uuSSkS
    usSSSS
    .sSaa.
    .sSSS.
    .ssS..
    nnnnm.
    nnnonm`);
  }, (px, f) => { const k = [0, 0, 0, 1, 2, 1, 2, 1, 0][f] || 0; px.stamp(6, 0, k === 2 ? ['..xx', '.xX.', 'xXXx', '.xX.', '.x..'] : ['..vv', '.vv.', 'vxxv', '.xv.', '.v..']); });

  /* Two fists meet. */
  const FIST = rows(`
    ...ddd..
    ..ddddc.
    rrdddddc
    srddccdc
    rrddddcc
    rqddccdc
    rqddddcc
    .qdccccb
    ..bcbb..`), FIST2 = rows(`
    ...SSS..
    ..SSSSs.
    ooSSSSSs
    OoSSssSs
    ooSSSSss
    onSSssSs
    onSSSSss
    .nSssssr
    ..rsrr..`);
  parts('ui_fist', 26, 100, (px, f) => { const d = [0, 0, 0, 1, 2, 2, 0, 0, 1, 1, 0][f] || 0; over(px, d > 1 ? -1 : 0, 6, FIST); px.blit(new G.Px(16, 16).stamp(-d, 6, FIST2).flip().outline(), 0, 0); },
    (px, f) => { const d = [0, 0, 0, 1, 2, 2, 0, 0, 1, 1, 0][f] || 0; if (d) return; const big = f === 6 || f === 7; px.stamp(5, 0, big ? ['x..x..', '.x.X.x', '..XwX.', 'xXwwwX', '..XwX.'] : ['......', 'v..x.v', '.vxXv.', '..xXx.', '...v..']); });

  /* Somebody carved in wood, on a stone. When one looks away it seems to smile. */
  G.defIcon('ui_idol', art(`
    ......xv......
    ....vxXxvu....
    ....eeeddc....
    ....eEeddc....
    ....ekedkc....
    ....eeeddc....
    ....eebbdc....
    .....rrqq.....
    ...eeeeddcc...
    ..ed.eedd.cb..
    ..ed.xvvu.cb..
    ...eeeeddcc...
    ..1122222334..
    .112223333344.`), { n: 28, ms: 140, over(px, f) { if (f > 6 && f < 13) px.set(6, 8, 'b').set(9, 8, 'b').rect(7, 8, 2, 1, 'd').rect(7, 9, 2, 1, 'b').set(6, 9, 'e').set(9, 9, 'c'); if (f > 3 && f < 16) { const k = f > 5 && f < 14; px.set(3, 1, k ? 'x' : 'v').set(12, 1, k ? 'x' : 'v').set(2, 4, k ? 'v' : '.').set(13, 4, k ? 'v' : '.'); } } });

  /* What somebody carries in their heart. */
  G.defIcon('ui_ideal', art(`
    ....bbbbb.....
    ...bcbbbbb....
    ...bddddbb....
    ...dkddkdb....
    ...dkddkdb....
    ...sdddsdc....
    ....ddrdc.....
    ..AA.ddc.zz...
    .AAzxxxxvzzy..
    AAzxXXXXxvzzy.
    AzzxXwwXxvzzy.
    AzzxXwwXxvzyy.
    Azzvxxxxvzzyy.
    zyzzvvvvzzyzy.`), { n: 26, ms: 120, film(px, f) { const k = [0, 0, 0, 1, 1, 0, 0, 1, 1][f] || 0; if (k) px.stamp(3, 9, ['..xXXx..', '.xXwwXx.', 'xXwwwwXx', 'xXwwwwXx', '.xXwwXx.', '..xxxx..']); if (f > 14 && f < 17) px.set(5, 4, 'd').set(8, 4, 'd'); } });

  /* Somebody has climbed on a stump and has something to say. */
  parts('ui_speech', 24, 130, (px, f) => {
    const arm = f % 12 < 6 ? 1 : 0; px.stamp(1, 12, ['.eEEEEEe...', 'cdccccdcb..', 'bbcbbcbab..']).outline(); over(px, 2, 1, `
    .uuuu.
    uvuuut
    uSSSSt
    SkSkSs
    SkSkSs
    .SqSs.
    onnnmm
    onnnmm
    .nnnm.
    .b..b.
    .b..b.`); if (arm) px.set(8, 7, 'S').set(9, 6, 'S').set(8, 8, 'k').set(10, 6, 'k').set(9, 7, 'k'); else px.set(8, 8, 'S').set(8, 9, 's');
    over(px, 9, 1, ['.wwww.', 'wwwwww', 'wwwwww', 'wwwww1', '.w....']); const k = Math.floor(f / 3) % 4; if (k > 0) px.rect(10, 2, 3, 1, 'm'); if (k > 1) px.rect(10, 4, 4, 1, 'm').rect(10, 3, 2, 1, 'm').rect(10, 3, 4, 1, 'w'); if (k > 2 || !f) px.rect(10, 2, 4, 1, 'm').rect(10, 4, 3, 1, 'm');
  });

  /* ================================================================ what somebody holds to be right */
  /* Others first: a loaf, still warm, held out with both hands. */
  const PALM = rows(`
    S.....
    S.....
    SS....
    SSS.SS
    SSSSS.
    sSSSSs
    .sSSs.
    .onnm.
    .onnm.`), LOAF = rows(`
    ...eeee...
    .eEEeeeed.
    eEeedEedec
    eeedEedEdc
    eddEedddcb
    .dccccccb.`);
  parts('mo_care', 24, 130, (px, f) => { const up = f > 3 && f < 11 ? 1 : 0; px.stamp(3, 3 - up, LOAF).outline(); const h = new G.Px(16, 16).stamp(1, 6 - up, PALM).rect(2, 14, 4, 1, 'n').set(5, 14, 'm').outline(); px.blit(h, 0, 0).blit(h.flip(), 0, 0); }, (px, f) => { px.steam(6, 2, 3, f, 24, 0).steam(9, 2, 3, f, 24, 1); });

  /* Everything belongs together: one ring of leaf, paw and person. Light runs around it. */
  parts('mo_whole', 24, 120, (px, f) => {
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const u = x - 7.5, v = y - 7.8, d = Math.hypot(u, v); if (d < 4.5 || d > 6.4) continue; const l = -u * 0.6 - v * 0.8, a = G._.brush.mod(Math.atan2(v, u) / TAU - (f - 2) / 20, 1), hot = f > 1 && f < 22 && a < 0.09; px.set(x, y, hot ? 'X' : l > 2.6 ? 'x' : l > -2.4 ? 'v' : 'u'); } px.outline();
    over(px, 5, 1, `
    ...jii
    .jiiih
    jiihih
    iihhh.
    ihhg..
    g.....`); over(px, 9, 8, `
    .dd.dd
    .dc.dc
    ......
    .dddc.
    ddddcb
    dccccb`); over(px, 1, 6, `
    .uuu.
    uuuuu
    uSSSu
    SkSkS
    .SSS.
    onnnm
    onnnm`);
  });

  /* Something good watches over us: a dome of light, and one small person under it. */
  parts('mo_divine', 26, 130, (px, f) => {
    const k = f > 3 && f < 14 ? 1 : 0; for (let y = 1; y < 13; y++) for (let x = 1; x < 15; x++) { const d = Math.hypot(x - 7.5, (y - 9.5) * 0.92); if (d > 6.9) continue; px.set(x, y, d > 5.7 ? 'u' : d > 4.4 + k * 0.5 ? 'v' : d > 2.8 + k * 0.7 ? 'x' : 'X'); }
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.1 + i * 0.2); for (let r = 3; r < 5.6 + k; r += 0.5) px.set(7.5 + Math.cos(a) * r, 9.5 + Math.sin(a) * r, 'X'); }
    px.rect(1, 13, 14, 1, 'i').rect(1, 14, 14, 1, 'h').set(4, 13, 'j').set(11, 13, 'h').outline(); over(px, 5, 6, `
    ..bb..
    .bbbb.
    .dddc.
    ..dd..
    donnmc
    .onnm.
    .onnm.
    .bb.a.`);
  });

  /* There are powers nobody talks about: a tooth, a bead and a feather on a string, under a thin moon. The string swings. */
  parts('mo_hidden', 28, 130, (px, f) => {
    px.disc(7.5, 7.5, 6.9, 'y').disc(8, 8, 6, 'K').outline().stamp(2, 3, ['..xx', '.xX.', 'xX..', 'xX..', 'xx..', '.xx.', '..xv']); [[5, 12], [12, 3], [4, 11]].forEach(([x, y], i) => { if ((f + i * 9) % 28 > 6) px.set(x, y, i ? 'A' : 'z'); });
    const charm = new G.Px(16, 16).stamp(8, 1, ['..e..', '..d..', '..e..', '.ded.', 'e.A.e', '..z..', '..A..']).stamp(7, 6, ['ww1', 'ww1', '.w1', '.w2', '.1.']).stamp(11, 6, ['.o.', 'oOn', 'oOn', 'oOm', 'nOm', 'nm.', '.m.']), s = sway(f, 18);
    lean(charm, 1, 13, y => s * (y - 1) / 12 * 1.5); px.blit(charm, 0, 0);
  });

  /* A word is a word: two hands, and one ribbon around both. */
  parts('mo_duty', 26, 110, (px, f) => {
    const d = [0, 0, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0][f] || 0; over(px, 1, 4 + d, `
    .....SS.......
    ii.SSSSS......
    iiSSSSSSS.....
    iiSSSSSSSS....
    ihSSSSSSSS....
    ihsSSSSSSSs...
    hh..sSSSSSs...
    ......SsSsS...`); over(px, 1, 4 + d, `
    .........dd...
    ........ddd.nm
    .......dddddnm
    .....dddddddnm
    .......dddddnm
    .....dddddddnm
    .......ddddcmm
    .....dddcc....`); px.rect(9, 4 + d, 1, 8, 's').rect(10, 4 + d, 1, 8, 'r').rect(11, 5 + d, 1, 7, 'q'); over(px, 7, 11 + (d > 0 ? 1 : 0), ['.rs.rq.', 'rq.r.qq', 'q...r.q']);
  });

  /* To each their share: it goes down on one side, then on the other, and comes to rest in the middle. */
  parts('mo_fair', 30, 130, (px, f) => {
    const t = [0, 0, 1, 1, 2, 2, 1, 1, 0, -1, -1, -2, -2, -1, -1, 0, 1, 1, 0][f] || 0; px.rect(7, 2, 2, 11, 'v').rect(7, 2, 1, 11, 'x').rect(8, 3, 1, 10, 'u').rect(5, 13, 6, 1, 'v').rect(4, 14, 8, 1, 'u').set(5, 13, 'x').set(4, 14, 'v').set(11, 14, 't');
    for (let x = 1; x < 15; x++) { const y = 4 + Math.round(-t * (x - 7.5) / 13); px.set(x, y, x < 8 ? 'x' : 'v'); } px.rect(7, 1, 2, 2, 'x').set(8, 2, 'v').outline();
    [[3, t], [12, -t]].forEach(([x, d], i) => { const y = 5 + Math.round(d / 2); over(px, x - 2, y, [i ? '..v..' : '..x..', '.x.v.', '.x.v.', i ? 'nOono' : 'rsrqr', 'xxvvu', '.vuu.'].map((r, j) => j === 3 ? (i ? '.Oon.' : '.srq.') : r)); });
  });

  /* Everybody looks after themselves: one small roof in the rain, and one person under it. */
  parts('mo_own', 24, 110, (px, f) => {
    px.stamp(1, 1, ['......Ee......', '....EEeeed....', '..EEeeedeedd..', 'EEeededeededdc', 'dccdccdccdccbb']).rect(2, 6, 1, 8, 'd').rect(13, 6, 1, 8, 'b').stamp(1, 13, ['hhihhihhhihhgg', '.ghhghhghhgg..']).outline();
    over(px, 4, 6, `
    .aaaa..
    aaaaaa.
    adddda.
    dkddkd.
    .dddd..
    zAzzzy.
    zAzzzy.`); if (f > 14 && f < 17) px.set(5, 9, 'c').set(8, 9, 'c');
  }, (px, f) => { [[1, 0], [14, 5], [3, 8], [12, 2]].forEach(([x, k]) => { const t = (f + k) % 12, y = [1, 14].includes(x) ? 6 + t : 6 + t; if (t < 8 && (px.get(x, y) === '.' || 'kaI'.includes(px.get(x, y)))) px.set(x, y, 'o'); }); });
})();
