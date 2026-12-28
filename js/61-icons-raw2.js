/* Item pictures: the other ores, what grows wild, and what one can eat. */
(function () {
  'use strict';
  const { art, sway, once, lean, bob, walk, tint } = G._.small, film = G._.film;

  /* So heavy that the ground feels it. */
  G.defIcon('iron_ore', art(`
    .....tJJt.....
    ...JJtttWW....
    ..JtttttW22W..
    .JttWWtt2334V.
    .JtW12WttW34Va
    JttW234tWWVVVa
    JtttW34WWWVVVa
    tttWWWWWttVVVa
    tWW12WWttWWVaa
    WtW2334tWW2VVa
    .WWV344WVV24a.
    .VWWVVVVVV34a.
    ..aVVVVaaaaa..
    ....aaaa......`), { n: 14, ms: 110, film(px, f) { if (f > 2 && f < 6) px.shift(0, -1); }, over(px, f) { const q = [[[1, 14, 'P'], [14, 14, 'P']], [[0, 13, 'Q'], [1, 14, 'R'], [15, 13, 'Q'], [14, 14, 'R']], [[0, 12, 'P'], [15, 12, 'P']]][f - 6]; if (q) q.forEach(s => px.set(s[0], s[1], s[2])); } });

  /* Something still glows between the lumps. */
  G.defIcon('coal', art(`
    ......23......
    ....2345I.....
    ...2w455II5...
    ..2355IIIkI5..
    ..35IIIkkkIk..
    ..45IIk23kkk..
    .234kk2w45Ikk.
    2w45Ik345IIIkk
    345IIk45IIIkkk
    35IIkkk5IkkI5k
    45IIkk4kkIIIkk
    .5IkkkIIIIkkk.
    ..kkk.kkkkk...
    ..............`), { n: 14, ms: 130, film(px, f) { const k = [0, 0, 1, 2, 3, 3, 2, 3, 3, 2, 1, 0, 0, 0][f]; if (k) [[7, 6], [6, 7], [6, 8], [6, 9], [6, 10], [9, 5], [10, 6]].forEach(([x, y], i) => px.set(x, y, '.pqru'[Math.max(1, k + (i % 3 ? 0 : 1) - (i > 4 ? 1 : 0))])); } });

  G.defIcon('gold', art(`
    .......uv.....
    .....uvXXvu...
    ....uvXwXxvu..
    ...uvxXXxvxvt.
    ...uxxxvuvXxut
    ..tuvvuuxXXxvt
    .uvvuutuvxxvut
    uvXXvuttuuuutW
    vXwXxvuvvutuvt
    uXXxvuuXXvuuut
    uxxvutuxxvuttW
    tuuutWtuuutWW.
    .tWWWW.WWWW...
    ..............`), film.twinkle([[13, 3, 1], [2, 6, 7]], { n: 14, ms: 120 }));

  G.defIcon('herb', art(`
    .....w.wU.....
    ....wUxxwU....
    .....UwUw.....
    .ii...jh..jii.
    jiih..ih.jiihg
    iihhg.ih.iihhg
    .ghhhhihhhhgg.
    ...gg.ih.gg...
    .jii..ihjii...
    jiihh.hjiihh..
    .hhhhghhhhhg..
    ..ggg.hhggg...
    ......hg......
    ......g.......`), { n: 12, ms: 150, film(px, f) { const s = sway(f, 10); lean(px, 1, 4, () => s, 4, 11); bob(px, 1, 5, () => s > 0.4 ? 1 : 0, 3, 8); bob(px, 10, 14, () => s < -0.4 ? 1 : 0, 3, 8); } });

  /* A butterfly sits down on it and folds its wings. */
  G.defIcon('flower', art(`
    .....CC.......
    ....CBBC.CC...
    .CCCCBBCCBBC..
    CBBBCCBCBBBC..
    CBBBCxxCBBCq..
    .CCCxXxvCCq...
    ..CCxxvvCBBC..
    .CBBCvvCCBBBC.
    .CBBCCBCqCBCq.
    ..CCqCBBC.qq..
    ....qCBCqh....
    .ih..qqhg.....
    iiihh.hh.hii..
    .hggghhghhgg..`), { n: 20, ms: 120, over(px, f) {
    const way = [[13, 1], [12, 3], [10, 2], [9, 3], [8, 4], [8, 4], [8, 4], [8, 4], [8, 4], [8, 4], [7, 3], [5, 2], [3, 1]], q = way[f - 4]; if (!q) return; const [x, y] = q, sits = f > 7 && f < 14, open = sits ? f === 9 || f === 10 || f === 13 : f % 2;
    if (open) px.set(x - 1, y - 1, 'o').set(x - 2, y - 1, 'n').set(x + 1, y - 1, 'o').set(x + 2, y - 1, 'n').set(x - 1, y, 'n').set(x + 1, y, 'n').set(x, y, 'l').set(x - 1, y + 1, 'm').set(x + 1, y + 1, 'm').set(x, y + 1, 'l'); else px.set(x, y - 1, 'o').set(x + 1, y - 1, 'n').set(x, y, 'n').set(x + 1, y, 'm').set(x, y + 1, 'l'); } });

  /* Somebody was here first. */
  G.defIcon('fruit', art(`
    .........h....
    ....h...b.hh..
    ...hg..rb.....
    ...zg.rsrrrq..
    ..zAz.rSsrrrq.
    .zAzzy.srrrrqp
    .zAzzyyrrrrrqp
    zzAzzyyrrrrqqp
    zAzzzyyrrrrqqp
    zzzzyyyqrrqqp.
    yzzyzyykqqqpp.
    .yyzyyk..pp...
    ..yyyk........
    ..............`), { n: 18, ms: 130, film(px, f) { if (f < 3 || f > 14) return; px.set(10, 7, 'p').set(11, 7, 'p'); const k = f === 3 || f === 14 ? 0 : f === 4 || f === 13 ? 1 : 2, side = f > 6 && f < 11 ? -1 : 0; if (k > 0) px.set(10, 7, 'h').set(10, 6, 'i').set(11, 7, 'p'); if (k > 1) px.set(10 + side, 5, 'j').set(10, 6, 'i').set(10 + side, 4, f === 8 ? 'i' : 'j').set(10 + side - 1, 4, side ? 'k' : 'j').set(10 + side + 1, 4, side ? 'i' : 'k'); } });

  /* One of them rolls off and comes back. */
  const BUNCH = art(`
    .....h..hhi...
    ..iih.hhiiih..
    .ihhhghhhhhg..
    ..ggsrhgAzgg..
    ...srrrqzAzy..
    ..sSrrqzAzzyy.
    ..srrrqzzzyyy.
    .zArqqsrzyyAz.
    zAzyysSrrqzAzy
    zzzyysrrrqzzyy
    .zyyysrrqp.yy.
    ..yy..qqpp....
    ..............
    ..............`), LESS = art(`
    .....h..hhi...
    ..iih.hhiiih..
    .ihhhghhhhhg..
    ..ggsrhgAzgg..
    ...srrrqzAzy..
    ..sSrrqzAzzyy.
    ..srrrqzzzyyy.
    .zArqqqzzyyAz.
    zAzyyqqyyyzAzy
    zzzyyyyyyyzzyy
    .zyyy......yy.
    ..yy..........
    ..............
    ..............`), ROLL = [['.sr.', 'sSrq', 'srrq', '.qq.'], ['.rr.', 'srsq', 'rSrq', '.qq.'], ['.rr.', 'srrq', 'rrSq', '.qp.'], ['.sr.', 'srSq', 'rrrq', '.qp.']];
  G.defIcon('berry', BUNCH, { n: 18, ms: 110, film(px, f) { const k = [0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 4, 3, 2, 1, 0, 0, 0, 0][f]; if (!k) return; px.clear().stamp(0, 0, LESS).stamp(6 + k, [8, 9, 10, 11, 11][k], ROLL[k % 4]); } });

  G.defIcon('nut', art(`
    ......EE......
    ....eEEEEe....
    ...deEedeed...
    ...JJtttttW...
    ..JwJtttttWW..
    ..JJJttttWWV..
    ..tttttttWWV..
    .eEEettWWEEEe.
    eEEeedVVeEeeed
    ddeeddbdddeddc
    JJJttWWJJtttWV
    JwJttWVwJttWWV
    .ttttWVJttWWV.
    ..WWV...tWVV..`), { n: 14, ms: 110, film(px, f) { const k = [0, 0, 1, 1, 0, -1, -1, 0, 1, 0, 0, 0, 0, 0][f]; if (k) lean(px, 1, 7, y => y < 6 ? k : 0, 2, 13); } });

  G.defIcon('root', art(`
    ...h..i..j....
    ..hi.ih.ij.i..
    ...ih.ihi.ih..
    ....hhiihih...
    .....ghihg....
    ....BzAzgy....
    ...BAzzzzzy...
    ..wBAAzzzzy...
    ..wUUBAAzzy...
    ..wUUUUYZZ....
    ...wUUUYZ.....
    ....UUYZ......
    .....UZ.......
    ......Z.......`), { n: 12, ms: 140, film(px, f) { lean(px, 1, 4, y => sway(f, 9) * (5 - y) * 0.4); } });

  /* Dust falls from under the hat. */
  G.defIcon('mushroom', art(`
    ..............
    ....JeeJ......
    ..JeEJJttt....
    .JeEJJttEJtW..
    .eJJEtttttWWV.
    JJJttttEttWWVa
    JttEttttttWWVa
    VWttttttWWVVVa
    .VVUwwUYYZVVa.
    ...wUUUYZ.JtW.
    ...wUUUYZJttWV
    ...wUUUYZ.UY..
    ..iUUUUYYhUYh.
    .hihihghihhgh.`), { n: 16, ms: 130, over(px, f) { [[2, 1, -1], [12, 3, 1], [3, 7, -1], [13, 9, 1]].forEach(([x, from, by], i) => { const t = f - from; if (t < 0 || t > 5) return; px.set(x + by * Math.floor(t / 2.5), 9 + t, t < 4 ? 'E' : 'd'); }); } });

  /* It runs over the rim, as slowly as honey does. */
  G.defIcon('honey', art(`
    ..............
    .dc...........
    .edc..........
    ..edc.........
    ...vxvvvvvv...
    .dvxXdcxxxxvc.
    dvxXXxdcxxxxvc
    dvxXxxvvvvxxvb
    eevvvvvvvvvvcb
    eddvXudddddccb
    .edvXudddcccb.
    .cdvxudddccbb.
    ..ccxudccbbb..
    ....bbabba....`), { n: 18, ms: 140, film(px, f) { const top = [10, 10, 10, 10, 10, 11, 12, 13, 14, 14, 14, 10, 10, 10, 10, 10, 10, 10][f], end = [13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 9, 10, 10, 11, 12, 12, 13][f], under = { 10: 'ddd', 11: 'ddd', 12: 'ddd', 13: 'ccd' }; for (let y = 10; y < 14; y++) if (y < top || y > end) px.stamp(4, y, [under[y]]); if (end > 9 && end < 13) px.stamp(4, end, ['vxu']); if (top > 10 && top < 14) px.set(4, top, under[top][0]).set(6, top, 'v'); if (f > 0 && f < 5) px.set(5, 9 + f, 'w'); } });

  /* Something stirs in there. */
  G.defIcon('egg', art(`
    ..............
    ........ww....
    .......wUUU...
    ..ww..wUUUtY..
    .wUUU.UtUUUUY.
    wUUtUYUUUUUUY.
    UUUUUUdUUtUUYY
    UtUUUUdUUUUUYZ
    UUUUtUYdUUtUYZ
    EUUUUUYdUUUYYe
    dEYYUYYeYYYYEd
    deEeYYeEeeeEdc
    .ddEeedEedEdc.
    ..cbdccbdccb..`), { n: 18, ms: 110, film(px, f) { const k = [0, 0, 1, 1, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][f], q = [0, 0, 0, 0, 0, 0, 0, 0, 0, -1, -1, 0, 1, 0, 0, 0, 0, 0][f]; if (k) lean(px, 2, 7, () => k, 8, 13); if (q) lean(px, 4, 7, () => q, 1, 6); } });

  /* The last drop, and its rings. */
  G.defIcon('milk', art(`
    ..............
    ..............
    ...eEeeeeed...
    .eEYYYYYYYYdd.
    eEYwwwwwwwwUcd
    EYwwwwwUwwwwUc
    edwwUUwwwwwUdb
    eddUwwwwwUUddb
    .eedddddddccb.
    .deeedddcccbb.
    .cdddwdccccbb.
    ..cddddccbbb..
    ...bcccbbba...
    ....abbbaa....`), { n: 16, ms: 110, over(px, f) { if (f > 1 && f < 5) px.set(8, [0, 0, 1, 3, 5][f], 'w').set(8, [0, 0, 0, 2, 4][f], '1'); if (f === 5) px.set(8, 5, 'w').set(6, 3, 'w').set(10, 3, 'w').set(7, 5, 'Y').set(9, 5, 'Y'); const r = f - 5; if (r > 0 && r < 4) for (let x = 3; x < 13; x++) for (let y = 5; y < 9; y++) { const d = Math.hypot((x - 8) / 1.5, (y - 6) / 0.8); if (Math.abs(d - r) < 0.5 && 'wU'.includes(px.get(x, y))) px.set(x, y, 'Y'); } } });

  /* It will not go without a fight. */
  G.defIcon('fish', art(`
    ..............
    ......nn......
    ....nnnmm..nn.
    ..noonnnnmnnm.
    .noonnmnnnnm..
    nokwnnnnmnnn..
    nokonmnnnnmnm.
    OOOonnnmnnn.nm
    .wOOOonnnm..nm
    ..wwOOOOm....m
    ....11nm......
    .....nm.......
    ..............
    ..............`), { n: 16, ms: 100, film(px, f) { const k = [0, 1, 2, 1, 0, -1, -2, -1, 0, 1, 1, 0, 0, 0, 0, 0][f]; if (k) { bob(px, 11, 15, x => (x > 12 ? k : k / 2)); if (Math.abs(k) > 1) bob(px, 1, 3, () => -k / 2); } if (f > 11 && f < 14) px.set(1, 7, '.').set(2, 7, 'm'); } });

  G.defIcon('meat', art(`
    ..............
    ......SSSS....
    ....SSrrsrSS..
    ...SrrsrrrrrS.
    ..SrrrrsrrrrqS
    ..SrsrrrrsrrqS
    ..SrrsrrrrrrqS
    ..SrrrrrsrrqqS
    ...SrrsrrrqqS.
    ..wsSqrrqqqSs.
    .wUUSSqqqSSs..
    wUUUY.SSSs....
    wUUYY.........
    .wUY..........`), { n: 14, ms: 110, film(px, f) { const k = [0, 0, 1, 1, 0, -1, -1, 0, 1, 0, 0, 0, 0, 0][f]; if (k > 0) bob(px, 3, 14, () => 1, 1, 6); if (k < 0) { const row = px.d.slice(112, 128); bob(px, 3, 14, () => -1, 2, 7); row.forEach((c, x) => { if (c !== '.' && x > 2) px.set(x, 7, c); }); } } });

  G.defIcon('grain', art(`
    .........e.e..
    ........eve.ee
    ......e.xvexv.
    .....eexXvxve.
    ....vxexvxvtee
    ....XxvvxvtJ..
    ...evxXvvtve..
    ..exvvxvtxvJ..
    ..XxvxvtvvJ...
    ...vxvtxvte...
    ..evvtJvJ.....
    ..iJJ.t.......
    .ih...........
    ih............`), { n: 14, ms: 130, film(px, f) { lean(px, 1, 11, y => -once(f, 11) * 2.2 * (12 - y) / 11); }, over(px, f) { walk(px, f, 5, [[12, 10], [12, 11], [13, 13], [13, 15]], 'v'); } });
})();
