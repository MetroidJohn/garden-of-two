/* What hangs over the door of somebody who is known for something (js/49-trades.js), once there are planks: a painted board on an iron arm, and on it a boot, a loaf, an anvil, a fish.
   The same pictures stand on the cards. A mark is 10 dots wide and 10 high, on a ground of its own color; arm, rings and frame are always the same. Then two hands and what goes from one to the other, and a purse. */
(function () {
  'use strict';
  const { rows } = G._.brush, { art, drawn, sway } = G._.small;
  /* [the color of the ground, and of its upper row in the shade of the frame], the mark */
  const MARKS = {
    builder: ['FD', `
      ..........
      ....rr....
      ...rsrq...
      ..rsrrrq..
      .rsrrrrrq.
      rsrrrrrrrq
      .wwwwwww1.
      .wmmwbbw1.
      .wmmwbbw1.
      .wwwwbbw1.`],
    mason: ['ml', `
      ........ed
      ..11w1.dc.
      .111223c..
      .112234...
      .12234....
      .2334.....
      wwwwwwwwww
      JttWJttWJt
      wwwwwwwwww
      tWJttWJttW`],
    potter: ['Df', `
      ..........
      ...JJJt...
      ....tt....
      ...JttW...
      ..JJtttW..
      .JxtxtxtW.
      .JttttttW.
      .JttttttW.
      ..JttttW..
      ...ttWW...`],
    weaver: ['gf', `
      ...Eeee...
      ..e....d..
      .e......c.
      .e......c.
      EeEeEeEeEd
      .dcedcedc.
      .cedcedcb.
      .dcedcedb.
      ..edcedb..
      ..bbbbbb..`],
    tailor: ['UY', `
      ..........
      ..rr..rq..
      .rsrrrrrq.
      rssrrrrrqq
      rs.srrrr.q
      ...srrrq..
      ...rxxvq..
      ..srrrrqq.
      ..srrrrqq.
      ..qqqqqqp.`],
    tanner: ['UY', `
      ..........
      .JeedW....
      .tJttV....
      .tttWV....
      .tttWV....
      .tttWVtW..
      .JttttttWV
      .tttttWWVV
      .aaaaaaaaa
      .aa...aaa.`],
    cook: ['vu', `
      ...w...w..
      ..w...w...
      ...w...w..
      .33333334.
      .45555555.
      4455555554
      .4555555I.
      .4555555I.
      ..55555I..
      ...5..5...`],
    baker: ['ml', `
      ..........
      ..........
      ...JJJJ...
      .JJxJxJJt.
      JJxJxJxttt
      JttttttttW
      JtttttttWW
      .WttttWWW.
      ..WWWWWW..
      ..........`],
    farmer: ['hg', `
      ....x.....
      .x..xv..x.
      .xv.xv.xv.
      xxvxxvxxvu
      .xv.xv.xv.
      ..vuxvuv..
      ...rrrr...
      ....vu....
      ...vvuu...
      ..v.vu.u..`],
    herder: ['ih', `
      ..........
      ..www.....
      .wwwwww...
      wwwwwwwbba
      wwwwww1bka
      wwwww11bba
      .wwww111..
      ..1111....
      ..a..a....
      ..a..a....`],
    hunter: ['UY', `
      ...4cc....
      ...4.dc...
      ...4..dc..
      r..4...d..
      qrd4dddd25
      r..4...d..
      ...4..dc..
      ...4.dc...
      ...4cc....
      ..........`],
    fisher: ['lk', `
      ..........
      ...nnn....
      ..nOonn..n
      .nOoonnnnm
      ookoonnnm.
      ooooonnnm.
      .Ooonnnnmm
      ..Ooomm..m
      ....mm....
      ..........`],
    forager: ['gf', `
      ...rrrr...
      ..rswrrr..
      .rwsrrwrq.
      rsrrwrrrrq
      rrwrrrrwqq
      .qSSSSSSq.
      ...wwU1...
      ...wwU1...
      ..iwwU1i..
      .ihhihhhh.`],
    healer: ['UY', `
      .....hh...
      .hh.hijh..
      hijhhihg..
      .hihg..hh.
      ..gg.ghijh
      ....gghih.
      .hh.gg.g..
      hijhg.....
      .hihg.....
      ....g.....`],
    teacher: ['Df', `
      ..........
      ..........
      .www..www.
      qwwww1wwwq
      qw33w1w33q
      qwwww1wwwq
      qw33w1w3wq
      qwwww1wwwq
      qqqww1wqqq
      ...qqqq...`],
    toolmaker: ['UY', `
      .1222334..
      122222334.
      .333dc445.
      ....dc....
      ....dc....
      ....dc....
      ....dc....
      ....dc....
      ....dcb...
      ....bb....`],
    smith: ['qp', `
      .....X....
      ..x..x..x.
      ..........
      1222222...
      .222222234
      ..333345..
      ....334...
      ...33344..
      ..2333445.
      ..4444455.`],
    miner: ['Ik', `
      ...1222...
      .122dc223.
      12..dc..23
      2...dc...4
      ....dc....
      ....dc....
      ....dc....
      .xv.dc....
      xvvudc.xv.
      vuu.cb.vuu`],
    shipwright: ['no', `
      ....c.....
      ...wcr....
      ..wwcsr...
      .wwwcsrr..
      wwwwcsrrr.
      ....c.....
      edddddddde
      .dccccccb.
      wbbbbbbbbw
      OwwOOwwOOw`],
    trader: ['yk', `
      ....xv....
      xvvvxvvvvu
      x...xv...u
      xv..xv..vu
      x.v.xv.v.u
      xvvuxvxvvu
      .vu.xv.vu.
      ....xv....
      ...xvvu...
      ..xvvvuu..`],
    singer: ['qp', `
      ......xxxv
      ..xxxxxvvv
      ..xxxvv.xv
      ..xv....xv
      ..xv....xv
      ..xv..xxxv
      .xxv.xxxxv
      xxxv.xxxvv
      xxvv..vvu.
      .vv.......`],
    sculptor: ['DF', `
      ...www....
      ..wwww1...
      ..w3w31...
      ..wwww1...
      ...ww1....
      .wwwww11..
      wwwwww1112
      .222222...
      ..33334...
      .3333345..`],
    scribe: ['ml', `
      .......ww.
      .....wwwO.
      ....wwOwo.
      ...wwOwo..
      ..wwOwo...
      ..wOwo....
      ..Owo.....
      .xo.......
      x.........
      .www.ww.w.`],
    engineer: ['lk', `
      ....xv....
      .xx.xv.vv.
      .xxxxxvvu.
      ..xxkkvv..
      xxxvkkvvuu
      xxxvkkvvuu
      ..vvkkuu..
      .xvvvvuut.
      .vv.vu.ut.
      ....vu....`]
  };
  const ARM = rows(`
    ................
    .23333333333344.
    ....4......5....`);
  /* A sign as it hangs: s from -1 to 1 is how far it has swung. It hangs from its arm, so what is lower goes farther. */
  function sign(px, k, s) {
    const [ground, mark] = MARKS[k], p = new G.Px(16, 16).rect(2, 3, 12, 12, 'c').rect(2, 3, 12, 1, 'e').rect(2, 3, 1, 11, 'd').rect(13, 4, 1, 11, 'b').rect(3, 14, 11, 1, 'b').rect(3, 4, 10, 10, ground[0]).rect(3, 4, 10, 1, ground[1]).stamp(3, 4, rows(mark));
    px.stamp(0, 0, ARM); for (let y = 3; y < 16; y++) { const d = Math.round(s * (y - 1) / 9); for (let x = 0; x < 16; x++) { const c = p.get(x, y); if (c !== '.') px.set(x + d, y, c); } } return px;
  }
  /* For the walls in the world (js/71-trades-view.js): the same sign, stopped at a point of its swing. */
  const hung = {}; G._.signArt = (id, s) => { const q = Math.round(s * 4), key = id + q; return hung[key] || (hung[key] = sign(new G.Px(16, 16), id.slice(4), q / 4).outline().canvas()); };
  /* In the panels it swings once and comes to rest. */
  Object.keys(MARKS).forEach(k => drawn('job_' + k, 30, 120, (px, f) => sign(px, k, f < 22 ? Math.sin(f / 8 * Math.PI * 2) * (1 - f / 24) : 0)));

  /* Two hands, and between them what one gives the other. */
  const GIVES = rows(`
    .........dddnn
    .......dddddnn
    ......ddddddnm
    .....ddcddcdmm
    .....dc.dc.c..`), TAKES = rows(`
    .S............
    .SS...........
    rSSS......S...
    rrSSSSSSSSSSS.
    srrSSSSSSSSS..
    .qrsSSSSsss...
    ..qq.sss......`), PARCEL = rows(`
    EErrEe
    EErrEe
    rrrrrq
    eerqed
    eerqed`);
  drawn('ui_deal', 30, 120, (px, f) => { const y = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0][f] || 0, up = f > 5 && f < 12 ? 1 : 0; px.stamp(1, 8 + (y && f < 7 ? 1 : 0), TAKES.slice(0, y && f < 7 ? 6 : 7)).stamp(5, 6 + y, PARCEL).stamp(1 + up, 1 - up, GIVES.map(r => r.slice(0, 14 - up))); });

  /* It is full, and one of them jumps out. */
  G.defIcon('ui_purse', art(`
    ....cc.dcc....
    ....dccdcb....
    .....cccb.....
    .....rrrq.....
    ....dccccb....
    ...ddccccccb..
    ..ddccccccccb.
    ..dccccccccbb.
    .ddcccccccccbb
    .dccccccccccbb
    .dcccccccccbbb
    .cccccccccxxvb
    ..bcccccbxXXvu
    ...bbbbb.vxvvu`), { n: 28, ms: 120, over(px, f) { const y = [0, 0, 0, 8, 5, 3, 2, 2, 3, 5, 8, 0, 0, 9, 0][f]; if (y) px.blit(new G.Px(16, 16).stamp(11, y, ['.xx.', 'xXvv', 'xvvu', '.uu.'].map(r => r.slice(0, 4))).outline(), 0, 0); } });
})();
