/* Item pictures: wood and leaf, stems, earth, what animals give, and the first two ores. */
(function () {
  'use strict';
  const { art, sway, once, lean, bob, walk, steam, tint } = G._.small, { mod } = G._.brush, film = G._.film;

  /* One leaf is still on it, and trembles. */
  G.defIcon('stick', art(`
    ...........ii.
    ....c.....jih.
    ...ed....dbig.
    ...dcb..edb...
    ....dcb.dcb...
    .....dcedb....
    ......ddcb....
    ......edb..cd.
    .....edcb.dcb.
    ....edcddcb...
    ...edcbbb.....
    ..edcb........
    .edcb.........
    .dcb..........`), { n: 12, ms: 130, film(px, f) { if (f === 3 || f === 5 || f === 7 || f === 8) { px.rect(11, 1, 4, 3, '.').set(10, 3, 'd').set(11, 3, 'b'); px.stamp(12, 2, f === 8 ? ['ji.', 'ihg'] : ['jii', '.hg']); } } });

  /* A ladybird has a look at it, and turns back at the edge. */
  G.defIcon('log', art(`
    ..............
    ........Ee....
    ........dcb...
    ..EEEeedddcdb.
    .EdddEeeddddcc
    EdEEEdEdccddcb
    EdEcEdEccdcccb
    EdEcEdEbcccdcb
    EdEEEdEccbcccb
    .EdddEcbcccbba
    ..EEEcccbbbba.
    ....bbbbbbaa..
    ..............
    ..............`), { n: 22, ms: 120, over(px, f) { const x = [0, 0, 15, 14, 13, 12, 11, 10, 9, 8, 8, 8, 8, 8, 9, 10, 11, 12, 13, 14, 15, 0][f], back = f > 13, y = 6 + (f % 4 === 1 && (f < 9 || back) ? 1 : 0); if (x) px.stamp(x, y, back ? ['sr.', 'rrk'] : ['.sr', 'krr']); if (x === 14) px.set(15, y, '.').set(15, y + 1, '.'); if (f === 11) px.set(8, 6, 'w').set(10, 5, 'w'); } });

  /* The dry sheet curls and opens. */
  G.defIcon('bark', art(`
    ...edcedc.....
    ..edcbdcbeE...
    .edccadcbdEEe.
    .dcbbaedcbdEEe
    edccaedcbadEEe
    dcbbadccbadEEd
    dcbaedcbbadEEd
    .dcadccbaedEEd
    .dbaedcbbdcEed
    edcadcbbadcEe.
    dccaedcbadbEd.
    .cbadccbacbd..
    ..baacbbabb...
    .....bb.......`), { n: 12, ms: 150, film(px, f) { const k = Math.round(once(f - 1 < 0 ? 0 : f - 1, 9) * 2); if (!k) return; for (let y = 2; y < 12; y++) { let x = 15; while (px.get(x, y) === '.') x--; const c = px.get(x, y); for (let i = 0; i < k; i++) px.set(x - i, y, '.'); px.set(x - k, y, c); } } });

  /* A drop of dew runs down the rib. */
  G.defIcon('leaf', art(`
    ..........iij.
    .......iiiijh.
    .....iijiijhh.
    ....iiijijhihg
    ...iijiijhhihg
    ..iiijijhihhhg
    ..ijiijhhihhg.
    ..iijjhihhihg.
    ..iijhhhihhg..
    ...jhihhhhg...
    ..jhhhihgg....
    .jhhhhgg......
    .jggg.........
    e.............`), { n: 16, ms: 110, over(px, f) { const k = [0, 1, 1, 1, 2, 3, 4, 6, 8, 10, 12][f]; if (!k) { if (f === 11) px.set(1, 15, 'o'); return; } const x = 13 - k, y = 1 + k; px.set(x, y, 'w').set(x + 1, y, 'O').set(x, y + 1, 'O').set(x + 1, y + 1, 'n'); } });

  G.defIcon('fiber', art(`
    .j..e...j..E..
    .ej.Ej.ej.ej..
    ..ejeejEejei.j
    ..ieejEejiejej
    ...ieejEejeji.
    ....ieEejeji..
    .....ejEei....
    .....dcddb....
    .....bdcdb....
    ....iejEei....
    ...iejeEjei...
    ..iej.eEiei...
    .ij.ej.Ej.ei..
    ....j..ei..i..`), { n: 12, ms: 140, film(px, f) { lean(px, 1, 6, y => -sway(f, 10) * (7 - y) * 0.26); lean(px, 11, 14, y => sway(f - 1, 10) * (f ? 1 : 0) * (y - 10) * 0.2); } });

  /* One after the other, as the gust comes to them. */
  G.defIcon('reed', art(`
    .......e......
    ......ddc.....
    ......dcb.....
    ..e...dcb..e..
    .ddc..dcb.ddc.
    .dcb..dcb.dcb.
    .dcb..cbb.dcb.
    .dcb...i..dcb.
    .cbb.j.i..cbb.
    j.i.ji.i.i.i.i
    .ijih.ijih.ih.
    ..ijihihihih..
    ...ihihghgg...
    ....hgghgf....`), { n: 14, ms: 130, film(px, f) { [[1, 5, 0], [6, 9, 2], [10, 14, 4]].forEach(([a, b, late]) => lean(px, 1, 9, y => sway(Math.max(0, f - late), 9) * (y < 6 ? 1 : 0.6), a, b)); } });

  G.defIcon('flax', art(`
    ...oo.....oo..
    ..onno...onno.
    ..onxno.nnxnn.
    ...nnm...nnmm.
    ...mi.oo..m...
    ....ionnoi....
    .oo.inxnmi....
    onnoi.nm.i....
    nxnn.ii.i..h..
    .nmi.iiii.hh..
    ..h.i.ii.hh...
    ...hiiihihg...
    ....hhihhg....
    .....ghgg.....`), { n: 14, ms: 140, film(px, f) { [[3, 7, 1, 4, 0], [9, 14, 1, 4, 3], [1, 5, 7, 10, 6]].forEach(([a, b, c, d, late]) => { if (f >= late && Math.round(sway(f - late, 8)) > 0) bob(px, a, b, () => 1, c, d); }); if (f > 4 && f < 8) lean(px, 5, 8, () => 1, 6, 9); } });

  /* A thumb presses into it, and it gives way. */
  const PRESSED = art(`
    ..............
    ..............
    ...JJJJJJJJ...
    ..JwwJJJJJJJt.
    .JJJJJJJJJJttW
    JJJJJttttttWWW
    ttttttttttWWWV
    tWWWWttttWWWWV
    WVVVVWtttWWWWV
    WVaaVWtttWWWVV
    tWVVWJttWWWWVa
    WtJJJtttWWWVVa
    .WWWWWWWWWVVa.
    ...VVVVVVVVa..`);
  G.defIcon('clay', art(`
    ..............
    ...JJJJJJJJ...
    ..JwwJJJJJJt..
    .JwJJJJJJJttW.
    .JJJJJJJJttWWV
    JJJJJtttttWWWV
    JttttttttWWWWV
    ttWWtttttWWWWV
    tWVVWttttWWWVV
    tWVWJttttWWWVa
    ttJJttttWWWVVa
    WtttttttWWVVa.
    .WWWWWWWWVVa..
    ...VVVVVVVa...`), { n: 12, ms: 140, film(px, f) { if (f > 3 && f < 9) px.clear().stamp(0, 0, PRESSED); } });

  /* Grains roll off it. */
  G.defIcon('sand', art(`
    ..............
    ..............
    ......XX......
    .....XEEe.....
    ....XEEEed....
    ...XEEEEeed...
    ...XEEEEedee..
    ..XEEEEEeeedd.
    .XEEeEEEEeded.
    .EEEEEEEeeeeed
    XEEEEEeEEededd
    EEEEeEEEEeeeed
    eEEEEEEeEededR
    R.eedeeeedRdR.`), { n: 14, ms: 110, film(px, f) { const right = [[9, 4], [10, 5], [11, 6], [11, 7], [12, 8], [13, 9], [14, 10], [14, 11]], left = [[7, 3], [6, 4], [5, 5], [4, 6], [3, 8], [2, 9], [1, 11], [1, 13]]; walk(px, f, 1, right, 'c'); walk(px, f, 3, right, 'E'); walk(px, f, 5, left, 'e'); walk(px, f, 4, [[9, 5], [9, 7], [10, 8], [11, 10], [11, 11], [12, 13]], 'c'); if (f > 1 && f < 9) px.set(8, 3, 'e'); } });

  /* Somebody lives under it. */
  G.defIcon('shell', art(`
    ..............
    ...w66..w6S...
    ...w66Ssw6S...
    w.sww6Ssw6Ss6.
    wSSsw6Ssw6Ssw6
    w6Ssw6Ssw6Ssw6
    w66Sw6Ssw6Sw6S
    Sw6SswSs6Ssw6S
    6Sw6Sw6S6sw6Ss
    .6SwSw6S6s6Ssr
    .S6SwS6S6sSsr.
    ..SSsS6SsSsr..
    ...6SssrrrS...
    ...SSs..rsr...`), { n: 18, ms: 130, film(px, f) { if (f < 4 || f > 15) return; const up = f > 5 && f < 14, look = f > 7 && f < 12; px.shift(0, up ? -1 : 0); if (!up) return; px.stamp(1, 13, look ? ['.u...........u', 'uu.ruuurruur.u'] : ['..............', '...ruuurruur..']); px.set(6, 12, 'u').set(9, 12, 'u').set(6, 11, 'k').set(9, 11, 'k'); if (f === 9) px.set(6, 11, 'u').set(9, 11, 'u'); if (look && f % 2) px.set(4, 15, '.'); } });

  /* It gathers at the edge of the bark, lets go and falls. */
  G.defIcon('resin', art(`
    .edcb.edcb....
    .dcbadccbdb...
    edcbacbcbacb..
    dcbuuuucbdcb..
    cbuvXXvuacbdb.
    dbuXwvvvuacdcb
    cauXvvvvvuacbb
    dbuvvvvvvvuadb
    cbtuvvvvvvtacb
    dcbtuuvvvxtadb
    .bcattuvxxtcb.
    .cbcbatuxtcb..
    ....cb.tut....
    ..............`), { n: 16, ms: 140, film(px, f) { if (f > 1) px.set(9, 13, 'v'); if (f > 3 && f < 10) px.set(9, 14, f < 6 ? 'u' : 'v'); if (f > 5 && f < 10) px.set(8, 14, 'u'); if (f > 9 && f < 12) px.set(9, 13, 'u'); } });

  /* Nobody should reach into it yet. */
  G.defIcon('ash', art(`
    ..............
    ..............
    ..............
    ..............
    ....www.......
    ...w11122.....
    ..w1111122w1..
    .w112111121122
    .1111112111122
    w1111111211223
    11121111112233
    w1ruv1121ur223
    2uvxvu2ruvu233
    .333333334444.`), { n: 14, ms: 140, film(px, f) { const k = Math.round(once(f, 14) * 2), q = Math.round(once(mod(f + 5, 14), 14) * 2) - 1; if (k) tint(px, k > 1 ? { v: 'u', u: 'r', r: 'q', x: 'v' } : { v: 'u', x: 'v' }, 2, 12, 6, 13); if (q) tint(px, q > 0 ? { u: 'v', r: 'u', v: 'x' } : { u: 'r', v: 'u', r: 'q' }, 8, 12, 12, 13); }, over(px, f) { if (f) steam(px, 6, 4, 5, f, 14, 2); } });

  /* The wind gets under one edge. */
  G.defIcon('hide', art(`
    .de........ed.
    dede.dddd.edec
    .eeeddeeddeedc
    ..deeeEEeeedc.
    ..ddeEEEEeedc.
    ...deEEEEedc..
    ...deEEEeedc..
    ...deeEEeedc..
    ..ddeeeeeeddc.
    ..deeeeeeeedc.
    .deeeddddeeedc
    ddeec.dc.ceedd
    .dcc..cb..dccb
    ......b.......`), { n: 14, ms: 140, film(px, f) { bob(px, 1, 5, x => -once(f - x * 0.5, 7) * 1.2 * (f > x * 0.5 ? 1 : 0), 10, 14); bob(px, 10, 14, x => -once(f - x * 0.45, 7) * 1.2 * (f > x * 0.45 ? 1 : 0), 10, 14); } });

  /* It was thrown there and still rocks. */
  G.defIcon('bone', art(`
    ..............
    ........ww....
    .......wUUY...
    .......UUUUwU.
    .......UUUUUUU
    ......wUUYUUUY
    .....wUUY.YYY.
    ..ww.UUY......
    .wUUwUY.......
    .UUUUUw.......
    .YUUUUUY......
    ..YYUUYY......
    ....YYZ.......
    ..............`), { n: 16, ms: 110, film(px, f) { const k = [0, 1, 1, 1, 0, -1, -1, 0, 1, 1, 0, 0, 0, 0, 0, 0][f]; if (k) bob(px, 0, 15, x => x < 6 ? k : x > 8 ? -k : 0); } });

  G.defIcon('feather', art(`
    ...........ww.
    .........wwU1.
    .......wwUeU1.
    ......wwUeU12.
    .....wwUeU112.
    ....wwUeU122..
    ....wUeU112...
    ...wwUeU122...
    ...wUeU1122...
    ...wUeU122....
    ...1eU12......
    ...eU22.......
    ..ee..........
    .ed...........`), film.nod(14, -2.4, { n: 14, ms: 130 }));

  /* A flock of it takes off. */
  G.defIcon('wool', art(`
    ....www.......
    ..wwwwwwww....
    .wwwwUwwwwUw..
    .wwwUYwwwwwUw.
    wwwwwYUwwwwUYw
    wUwwwwwUYUYwwU
    wwUYYUwwwYwwwU
    .UYwwwwwwUwwUY
    wwwwwwwUYwwUYZ
    wUwwwUUYwwwwUY
    .UYUUYYwwwUUYZ
    ..YYZwwUwUYYZ.
    ....UUYUYYYZ..
    .....YZZYZ....`), { n: 14, ms: 130, film(px, f) { if (f > 1 && f < 6) bob(px, 0, 15, () => 1, 0, 8); } });

  /* Honeycomb: full cells, empty ones, one with its lid on. A bee looks after them. */
  G.defIcon('wax', art(`
    .....JJJ......
    ....JXxvt.....
    .JJJJxxvtttt..
    JWWtJxvutXxvt.
    JWtuJttttxxvt.
    JtuutEEetxvut.
    .JJttEeetttt..
    JXxvteedtWWtW.
    JxxvtttttWtuW.
    txvutXxvttuuW.
    .ttttxxvWWWW..
    ....txvuW.....
    .....tWW......
    ..............`), { n: 20, ms: 110, over(px, f) { const way = [[13, 1], [11, 2], [10, 4], [9, 5], [9, 5], [8, 6], [7, 7], [6, 8], [6, 8], [6, 8], [5, 8], [4, 7], [3, 4], [1, 2], [-1, 1]], q = way[f - 3]; if (!q) return; const [x, y] = q, fly = f < 6 || f > 14, up = fly ? f % 2 : f % 4 < 2; px.stamp(x, y, ['vkvk', '.kuk']); px.stamp(x, y - 2, up ? ['.wO.', '.Ow.'] : ['....', 'wO.O']); } });

  /* Green crust, and the copper under it. */
  G.defIcon('copper_ore', art(`
    .....1222.....
    ...112223344..
    ..1222eJ2344..
    .122eJJJtH345.
    .12JJJttHF345.
    12HFJttWF3eJ45
    1222HFFHeJJJt5
    22eJ223JJJttVF
    2eJJJH4HJttVF5
    2JJttHF4HFFF45
    32JtVF3344445.
    .32FF3eJ3445..
    ..3333tW455...
    ....444455....`), film.twinkle([[5, 4, 2], [12, 7, 5], [3, 9, 8, 1], [8, 12, 10, 1]], { n: 14, ms: 120 }));

  G.defIcon('tin_ore', art(`
    ......w.......
    .....w12....w.
    .....w124..w12
    .w...w124.w124
    w12..w124w124.
    w124.w12w1245.
    .w124w12w124..
    .w12451w1245..
    .5w1241w124I5.
    54512w11245455
    I54451w14455I5
    555I5444I5445I
    I5555I55555II.
    ..IIIIIIII....`), film.shine({ n: 14, on: '12w4', long: 9, star: [13, 3, 7] }));
})();
