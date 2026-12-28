/* Small signs for the panels and for the bubbles over people's heads: what somebody needs and feels, seasons and weather, the pictures on the tabs, and the white keys.
   They are seen more than anything else, many of them at once, so their movements are small and have long pauses: about three seconds go by before one stirs again. */
(function () {
  'use strict';
  const { art, drawn, sway, once, lean, bob, tint } = G._.small, { rows, TAU, mod } = G._.brush, film = G._.film;

  /* An apple, and somebody has been at it. The leaf flutters. */
  G.defIcon('ui_food', art(`
    ..jii...b.....
    .jiiihg.b.....
    ..hhghgbb.....
    ...rrrrbrrr...
    .rsssrrbrrEE..
    rsSSsrrrrEUw..
    rsSsrrrrrEw...
    rssrrrrrrEUw..
    rsrrrrrrrrEEEr
    rrrrrrrrrrrrrq
    qrrrrrrrrrrrqq
    .qrrrrrrrrrqq.
    .pqrrrrrrqqqp.
    ...pqqpqqqp...`), { n: 24, ms: 130, film(px, f) { if (f && f < 9) bob(px, 1, 5, x => Math.round(Math.sin(f / 4 * Math.PI) * (5 - x) / 3), 1, 3); } });

  G.defIcon('ui_water', art(`
    ......o.......
    ......on......
    .....oon......
    .....onnn.....
    ....oonnnn....
    ....oOnnnn....
    ...oOwnnnnm...
    ..ooOwnnnnnm..
    ..oOwwnnnnnm..
    ..oOwonnnnnm..
    ..ooonnnnnmm..
    ..mnnnnnonmm..
    ...mnnnoommm..
    ....mmmmmm....`), { n: 24, ms: 110, film(px, f) {
      const q = [0, 1, 1, 0, 2, 2, 0, 1, 0][f] || 0;
      if (q === 1) px.clear().stamp(1, 1, rows(`
    ..............
    ..............
    ......o.......
    .....oon......
    .....onnn.....
    ....oOnnnn....
    ...oOwnnnnm...
    ..oOwwnnnnnm..
    .ooOwwnnnnnnm.
    .oOwwonnnnnnm.
    .oooonnnnnnmm.
    .mnnnnnnnonmm.
    ..mnnnnnoommm.
    ...mmmmmmmmm..`));
      if (q === 2) px.stamp(1, 1, ['.....oon......', '.....oonn.....']).rect(3, 9, 1, 4, '.').rect(12, 8, 1, 5, '.').rect(4, 9, 1, 4, 'o').rect(11, 8, 1, 6, 'm').set(4, 13, '.').set(5, 13, 'm').set(12, 13, '.');
    } });

  /* The moon has lain down on a cloud, and the cloud rocks it. */
  const LYING = rows(`
    ....xxXx......
    ...xXXx.......
    ..xXXx........
    .xXXx.........
    .xXXx.........
    .xXXXx.....x..
    .xXXXXx..xXv..
    .xxXXXXXXXxv..
    ..xxXXXXXxv...
    ..vxxxxxxvv...
    ...vvvvvvv....`);
  drawn('ui_rest', 30, 130, (px, f) => px.blit(new G.Px(16, 16).stamp(1, 1, LYING).turned(sway(f, 22) * 0.035, 6, 9), 0, 0).stamp(1, 11, rows(`
    .ww.wwww..1...
    wwwwwwwwwww12.
    1ww11www1ww112
    .1112211122222`)));

  /* Four flames, and they take their time. */
  const FLAME = [`
    ......u.......
    ......uu......
    .....uuu......
    .....uvuu..u..
    ..u.uuvvu.uu..
    ..uuuvvvuuuu..
    .uuuvvxvvuvuu.
    .uuvvxxvvvvuu.
    .uvvxxXxxvvuu.
    .uvvxXXXxxvvu.
    .ruvxXwXXxvur.
    .ruvxXwwXxvur.
    ..ruvxXXxvur..
    ...rruvvurr...`, `
    .....u........
    .....uu.......
    .....uuu......
    ..u..uvuu.....
    ..uu.uvvuu.u..
    ..uuuuvvvuuuu.
    .uuvuvvxvvuvu.
    .uuvvvxxxvvuu.
    .uvvxxxXxxvuu.
    .uvxxXXXXxvvu.
    .ruvxXwwXxvur.
    .ruvxXwwXxvur.
    ..ruvxXXxvur..
    ...rruvvurr...`, `
    ..............
    ....u...u.....
    ....uu..uu....
    ....uvu.uu....
    ..u.uvvuuvu...
    .uu.uvvvuvvuu.
    .uuuvvxvvvvuu.
    .uvuvvxxxvvuu.
    .uvvxxXXxxvvu.
    .uvvxXXXXxvvu.
    .ruvxXwwXxvur.
    .ruvxXwwXxvur.
    ..ruvxXXxvur..
    ...rruvvurr...`, `
    .......u......
    .......uu.....
    ......uuu.....
    ..u..uuvuu....
    ..uu.uvvuu.u..
    .uuuuuvvvu.uu.
    .uuvuvvxvvuuu.
    .uuvvvxxxvvvu.
    .uvvxxXXxxvvu.
    .uvvxXXXXxvvu.
    .ruvxXwwXxvur.
    .ruvxXwwXxvur.
    ..ruvxXXxvur..
    ...rruvvurr...`];
  drawn('ui_warmth', 6, 170, (px, f) => px.stamp(1, 1, rows(FLAME[[0, 1, 2, 3, 0, 2][f]])));

  /* An arm around each other. Now and then one of them leans over. */
  const TWO = f => { const l = f > 2 && f < 11 ? 1 : 0, r = f > 5 && f < 11 ? -1 : 0, shut = f === 14 || f === 15; return new G.Px(16, 16).stamp(1, 11, rows(`
    ..hhhhh.rrrr..
    .ihhhhhsrrrrq.
    .ihhhhhhrrrrqq`)).stamp(1 + l, 2 + (l && r ? 0 : 0), rows(`
    ..bbbb.
    .bcbbbb
    bcbbbbb
    bb888bb
    b88888b
    b8k8k8b
    b8k8k8b
    .s888s.
    .8SSS9.
    ..999..`)).stamp(8 + r, 3, rows(`
    ..uuuu.
    .uvvuuu
    uvuuuuu
    uu777uu
    u77777u
    u7k7k7u
    u7k7k7u
    us777su
    .t7q7t.`)); };
  drawn('ui_company', 26, 130, (px, f) => px.blit(TWO(f), 0, 0));

  G.defIcon('ui_joy', art(`
    ....xxxxxx....
    ..xxXXXxxxxx..
    .xXXwXxxxxxxv.
    .xXwXxxxxxxxv.
    xXXxxxxxxxxxvv
    xXxxkkxxkkxxvv
    xXxxkkxxkkxxvu
    xxSxkkxxkkxSvu
    xSSxxxxxxxxSSu
    .xxkqqqqqqkvu.
    .xvvqqssqqvvu.
    ..vvvqssqvvu..
    ...uvvvvvvu...
    .....uuuuu....`), { n: 26, ms: 120, film(px, f) { if (f < 3 || f > 13) return; px.rect(5, 6, 2, 3, 'x').rect(9, 6, 2, 3, 'x').stamp(4, 6, ['.k....k.', 'k.k..k.k']); if (f % 5 > 2) px.stamp(1, 10, ['.xkqqqqqqqqku.', '.xvqqqqqqqqvu.', '..vvqssssqvu..', '...uvqssqvu...']); } });

  /* Two beats, and a rest. */
  const BEAT = [`
    ..............
    ..rrr...rrr...
    .rsssr.rsrrr..
    rswwsrrrrrrrq.
    rswsrrrrrrrrq.
    rssrrrrrrrrrq.
    rrrrrrrrrrrqq.
    .rrrrrrrrrqq..
    ..rrrrrrrqq...
    ...rrrrrqq....
    ....rrrqq.....
    .....rqq......
    ......q.......
    ..............`, `
    ..rrr....rrr..
    .rsssr..rsrrr.
    rswwsrrrrrrrrq
    rswwsrrrrrrrrq
    rswsrrrrrrrrrq
    rssrrrrrrrrrqq
    rrrrrrrrrrrrqq
    .rrrrrrrrrrqq.
    ..rrrrrrrrqq..
    ...rrrrrrqq...
    ....rrrrqq....
    .....rrqq.....
    ......qq......
    ..............`];
  drawn('ui_health', 24, 110, (px, f) => px.stamp(1, 1, rows(BEAT[f === 1 || f === 2 || f === 5 || f === 6 ? 0 : 1])));

  /* A heart, and out of it a small one that floats away. */
  const LOVE = rows(`
    ..BB....BC...
    .BwBB..BCCC..
    BwwBBCBCCCCC.
    BwBBCCCCCCCCq
    BBBCCCCCCCCCq
    BBCCCCCCCCCqq
    .BCCCCCCCCqq.
    ..CCCCCCCqq..
    ...CCCCCqq...
    ....CCCqq....
    .....Cqq.....
    ......q......`);
  G.defIcon('ui_heart', art(`
    ..............
    ..............`).slice(0, 2).concat(LOVE.map(r => '.' + r + '..'), ['.'.repeat(16), '.'.repeat(16)]), { n: 30, ms: 130, over(px, f) { const q = [[10, 2], [10, 2], [11, 1], [11, 1], [11, 0], [11, 0], [10, 0], [10, -1], [10, -1], [11, -2], [11, -3], [11, -4]][f - 4]; if (q) px.blit(new G.Px(7, 6).stamp(1, 1, ['.B.C.', 'BBCCC', '.CCC.', '..C..']).outline('p'), q[0] - 1, q[1] - 1); } });

  /* It dawns on somebody: the light comes, and then it shines. */
  const RAYS = [[2, 1, 1, 0], [13, 1, 14, 0], [1, 5, 0, 5], [14, 5, 15, 5], [2, 9, 1, 10], [13, 9, 14, 10]];
  G.defIcon('ui_idea', art(`
    .....xxxx.....
    ...xxXXXxxx...
    ..xXwwXXXxxv..
    ..xXwXXXXxxv..
    ..xXXuXXuxxv..
    ..xxXXuuXxxv..
    ..xxXXvuXxvv..
    ...xxXvuxxv...
    ....xxvuxv....
    ....xxvuvv....
    .....2332.....
    .....1223.....
    .....2344.....
    ......45......`), { n: 26, ms: 120, over(px, f) { const k = [1, 1, 2, 0, 3, 1, 2, 0, 3, 1][f]; if (k !== 0) RAYS.forEach(q => { if (k !== 2) px.set(q[0], q[1], 'x'); if (k !== 3) px.set(q[2], q[3], 'v'); }); } });

  /* Asleep in a nightcap; the bubble goes up and down with the breath. */
  const CAP = rows(`
    .....oonn.....
    ...oOonnnnm...
    ..oOonnnnnnm..
    .oOonnnnmmnnm.
    .oonnnnnm..mm.
    wwwwwwwww2....
    wwwwwwwww12...
    .77777777S....
    .7kk77kk7S....
    .77777777S....
    .7ss7777sS....
    ..777qq77S....
    ...SSSSSS.....`);
  drawn('ui_sleep', 24, 140, (px, f) => { const out = f > 5 && f < 17 ? 1 : 0; px.stamp(1, 1, CAP).stamp(12, 6 + out, ['.ww', 'www', '.22']); if (out) px.set(13, 6, 'm').set(12, 6, 'm'); },
    (px, f) => { const r = 1.2 + 1.2 * (0.5 + 0.5 * Math.cos((f - 1) / 24 * TAU)), cx = 10 + r, cy = 12.2, q = new G.Px(16, 16).disc(cx, cy, r, 'o').disc(cx + 0.4, cy + 0.4, r - 1, 'O').set(cx - r * 0.4, cy - r * 0.5, 'w').outline('m'); px.blit(q, 0, 0); });

  /* The dots come one after the other. */
  G.defIcon('ui_talk', art(`
    ..............
    ..oooooooooo..
    .owwwwwwwwwwn.
    owwwwwwwwwwwwn
    owwwwwwwwwwwwn
    owwmmwmmwmmwwn
    owwmmwmmwmmwwn
    owwwwwwwwwwwwn
    owwwwwwwwwww1n
    .nwwwwwww111n.
    ..nnww1nnnnn..
    ...nw1n.......
    ...nwn........
    ...nn.........`), { n: 26, ms: 130, film(px, f) { [4, 7, 10].forEach((x, i) => { const t = f - 2 - i * 3; if (t >= 0 && t < 4) px.rect(x, 6, 2, 2, 'w').rect(x, t === 0 || t === 3 ? 5 : 4, 2, 2, 'm'); }); } });

  G.defIcon('ui_note', art(`
    ..............
    ..........BBA.
    ......BBBBAAA.
    ...BBBBAAAAAz.
    ...BAAAAAzzAz.
    ...BAAzz..zAz.
    ...BAz.....Az.
    ...BAz.....Az.
    ...BAz..BBBAz.
    .BBBAz.BBAAAz.
    BBBAAz.BAAAAz.
    BBAAAz.AAAAzz.
    AAAAz...zzzz..
    .zzz..........`), { n: 26, ms: 130, film(px, f) { const s = sway(f, 16); lean(px, 1, 14, y => s * (14 - y) / 13 * 1.4); } });

  G.defIcon('ui_question', art(`
    ....HHHHH.....
    ..HOOHHHHFF...
    .HOHHHHHHHFF..
    .HHHF...HHFF..
    .HHFF...HHFF..
    ..DD...HHHFF..
    ......HHHFF...
    .....HHHFF....
    .....HHFF.....
    .....HHFF.....
    ......DD......
    .....HHFF.....
    .....HFFD.....
    ......DD......`), { n: 28, ms: 130, film(px, f) { const s = sway(f, 14); lean(px, 1, 11, y => -s * (13 - y) / 12 * 1.6); } });

  G.defIcon('ui_baby', art(`
    ......bb......
    ...HHHbHHH....
    ..HOS7777HF...
    .HO7777777HF..
    .HO7k777k7HF..
    .HH7k777k7HF..
    .HHs77777sFF..
    ..HH77q77HF...
    ..wHHSSSHHw...
    .HwwHHHHwwFF..
    .HHHwwwwHHFF..
    .HHHHwwHHHFF..
    ..HHwwwwHFF...
    ...FFFFFFF....`), { n: 28, ms: 130, film(px, f) { if (f === 20 || f === 21) px.set(5, 5, '7').set(9, 5, '7'); if (f > 5 && f < 13) px.set(6, 9, 'q').set(8, 9, 'q'); const s = sway(f, 20); lean(px, 1, 13, y => s * (14 - y) / 13 * 1.2); } });

  /* White things have no line towards the light; in a white bubble one would not see where they end. So these get one, a soft one. */
  const rim = (px, c) => { const l = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (px.get(x, y) === '.' && [[1, 0], [0, 1], [-1, 0], [0, -1]].some(d => 'w1OXEU'.includes(px.get(x + d[0], y + d[1])) && px.get(x + d[0], y + d[1]) !== '.')) l.push([x, y]); l.forEach(q => px.set(q[0], q[1], c)); return px; };

  /* First the straight rays are long, then the slanting ones. */
  G.defIcon('ui_sun', art(`
    ..............
    ..............
    ..............
    .....xxxx.....
    ....xXXXxv....
    ...xXwXxxvv...
    ...xXXxxxvv...
    ...xXxxxxvu...
    ...xxxxxvvu...
    ....vvvvvu....
    .....vuuu.....
    ..............
    ..............
    ..............`), { n: 24, ms: 150, over(px, f) {
      const k = f % 12 < 6 ? 1 : f < 12 ? 2 : 0, long = k, wide = 2 - k;          /* all alike, the straight ones, all alike, the slanting ones */
      for (let i = 0; i < 4; i++) { const turn = (x, y) => i === 0 ? [x, y] : i === 1 ? [15 - y, x] : i === 2 ? [15 - x, 15 - y] : [y, 15 - x], dot = (x, y, c) => { const q = turn(x, y); px.set(q[0], q[1], c); }, a = i === 0 || i === 3 ? 'x' : 'v', b = i === 0 || i === 3 ? 'v' : 'u';
        dot(7, 2, a); dot(8, 2, a); if (long) { dot(7, 1, b); dot(8, 1, b); } if (long > 1) { dot(7, 0, b); dot(8, 0, b); }
        const c = i === 0 ? 'x' : i === 2 ? 'u' : 'v'; dot(3, 3, c); if (wide) dot(2, 2, c); if (wide > 1) { dot(1, 1, c); dot(3, 2, c); dot(2, 3, c); } }
    } });

  /* A thin cloud goes past it. */
  G.defIcon('ui_moon', art(`
    ....wwwwww....
    ..wwwwwwwww1..
    .wwwww11wwww1.
    .ww112wwwwww1.
    www122ww11ww12
    wwww1wwww21w12
    wwwwwwwwwwww12
    ww1wwwww1ww112
    ww21ww1122w112
    .wwwww12211112
    .1ww1wwww1112.
    ..11wwww1112..
    ...11111122...
    .....2222.....`), { n: 32, ms: 130, over(px, f) { rim(px, '4'); if (f > 3 && f < 28) px.stamp(Math.round((f - 4) * 0.95) - 8, 8, ['...222...', '.22233322', '223333344', '.4444444.']); } });

  /* A twig in blossom, and one petal is on its way. */
  G.defIcon('ui_spring', art(`
    ....BBB.......
    .BBBwBBBB.....
    BwwBBBwwBB....
    BwBBqBBwBB.jh.
    .BBqxqBBB.jih.
    .BBBqBBBC.ih..
    BBwBBBwBB.c...
    BwBBCBBwBcb...
    .BBC.CBCdb....
    ........db.B..
    ..BB...dbBwBB.
    .BwBC.dbbBBxC.
    .BBxCdcb.CBCC.
    ..CCdb.....C..`), { n: 32, ms: 130, film(px, f) { lean(px, 1, 9, y => sway(f, 18) * (9 - y) / 9); }, over(px, f) { const q = [[8, 9], [9, 10], [10, 11], [10, 12], [9, 13], [8, 13], [8, 14], [9, 15]][Math.floor((f - 9) / 1.5)]; if (f > 8 && q) px.set(q[0], q[1], 'w').set(q[0] + (f % 4 < 2 ? 1 : -1), q[1], 'B'); } });

  /* The light goes once around its petals. */
  G.defIcon('ui_summer', art(`
    ....vv.vv.v...
    .vv.vxvxvvv...
    .vxvvvvvvvvvv.
    ..vvubbbbuvvv.
    vvvubcbcbbuvu.
    vxvbcbcbbabvvv
    .vvbbcbcbabvu.
    vvvbcbbbbabvvu
    vxvbbcbbaabvvu
    .vvubbabaauvu.
    .vvvubaaauvvu.
    .vvvvuvuvvuuu.
    ...vvvuvuu.u..
    ...v..vu.u....`), { n: 30, ms: 110, film(px, f) { if (f < 2 || f > 17) return; const a = (f - 2) / 16; for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const t = mod(Math.atan2(y - 7.5, x - 7.5) / TAU - a + 0.75, 1), c = px.get(x, y); if (t < 0.14 && 'uvx'.includes(c)) px.set(x, y, { u: 'v', v: 'x', x: 'X' }[c]); } } });

  /* An oak leaf on its stalk. */
  G.defIcon('ui_autumn', art(`
    ......vv......
    .....vvvu.....
    .....vvtuu....
    ..vv.vvtuu.uu.
    .vvvvvvtuuuuuu
    .vvtvvvtuuutuu
    ..vvtvvtuutuu.
    ...vvttttuu...
    .vvvvvvtuuuuu.
    vvtvvvvtuuuutu
    vvvttvvtuuttuu
    .vv..ttttt.uu.
    .......t......
    .......cb.....`), { n: 28, ms: 130, film(px, f) { const s = sway(f, 20); lean(px, 1, 12, y => s * (13 - y) / 13 * 1.7); } });

  G.defIcon('ui_winter', art(`
    ......ww......
    ....w.ww.w....
    .w...wwww...w.
    .ww...ww...wO.
    wwww..wO..wwOO
    ..wwwwwOwwOO..
    ....wwwOOO....
    ....wOOooO....
    ..wwOOOoOOoo..
    wwOO..Oo..Oooo
    .wO...Oo...Oo.
    .O...Oooo...o.
    ....O.Oo.o....
    ......Oo......`), { n: 28, ms: 130, over(px, f) { rim(px, 'n'); [[7, 1, 3], [13, 5, 9], [2, 10, 15]].forEach(([x, y, k]) => { if (f === k || f === k + 2) px.set(x, y, 'X'); if (f === k + 1) px.set(x, y, 'w').set(x - 1, y, 'X').set(x + 1, y, 'X').set(x, y - 1, 'X').set(x, y + 1, 'X'); }); } });

  const CLOUD = `
    ......www.....
    ....wwwww11...
    ...wwwww1112..
    .wwww1w111122.
    www111111122w.
    w1111111122212
    11111122222222
    .222222223333.`;
  /* Rain falls aslant, snow takes its time. */
  G.defIcon('ui_rain', () => new G.Px(16, 16).stamp(1, 1, rows(CLOUD)), { n: 12, ms: 90, over(px, f) { rim(px, '4'); [[2, 0], [5, 4], [8, 1], [11, 5], [14, 2]].forEach(([x, k]) => { const t = (f / 2 + k) % 6, y = 10 + Math.floor(t); [['O', 0, 0], ['o', 0, 1], ['n', -1, 2]].forEach(q => { if (y + q[2] < 16) px.set(x - (t > 3 ? 1 : 0) + q[1], y + q[2], q[0]); }); }); } });
  G.defIcon('ui_snow', () => new G.Px(16, 16).stamp(1, 1, rows(CLOUD).map(r => r.replace(/2/g, 'O').replace(/3/g, '2'))), { n: 24, ms: 130, over(px, f) { rim(px, '4'); [[3, 0], [8, 9], [12, 17], [6, 16], [10, 3]].forEach(([x, k], i) => { const t = (f + k) % 24, y = 9.4 + t * 0.26, u = Math.round(x + Math.sin(t / 24 * TAU * 1.5 + i) * 0.9); if (i < 3) { px.set(u, y, 'w').set(u - 1, y, 'O').set(u + 1, y, 'O').set(u, y - 1 < 10 ? 10 : y - 1, 'O').set(u, y + 1 > 14 ? 14 : y + 1, 'o'); } else px.set(u, y, 'w'); }); } });

  /* A man, a woman, and a child in front of them who will not stand still. */
  const PARENTS = rows(`
    ..bbbb...uuu..
    .bcbbbb.uvvuu.
    .bbbbbbuuvuuuu
    .b8888buu777uu
    .8k88k8u7k7k7u
    .8k88k8u7k7k7u
    .98SS89us777su
    ..9889t977q7t.
    .hhihhhgrr7rr.
    hihhhhhgrsrrrq
    hhhhhhhgrrrrrq
    hhhhhhhgrrrrrq
    hhghhhggrrrrqq
    hhghhhggrrrqqq`), CHILD = rows(`
    ..ddd..
    .deeddd
    dd666dd
    d6k6k6d
    .6k6k6.
    .s666s.
    .oonnm.`);
  drawn('ui_people', 28, 130, (px, f) => { px.stamp(1, 1, PARENTS); if (f === 12 || f === 13) px.set(3, 5, '8').set(6, 5, '8'); if (f === 22 || f === 23) px.set(10, 5, '7').set(12, 5, '7'); const up = f === 3 || f === 4 || f === 7 || f === 8 ? 1 : 0; px.stamp(4, 8 - up, CHILD); if (up) px.rect(5, 14, 5, 1, 'n').set(9, 14, 'm'); for (let y = 9 - up; y < 13 - up; y++) { if (px.get(3, y) !== '.') px.set(3, y, 'g'); if (px.get(11, y) !== '.') px.set(11, y, 'q'); } });

  /* What has happened so far: now and then a page turns, and over it shines the star. */
  G.defIcon('ui_book', art(`
    ..............
    ..............
    ..............
    ..............
    ..............
    ..www....www..
    qwwwwww.wwwwwq
    qw33www1w333wq
    qwwwwww1wwwwwq
    qw3333w1w33wwq
    qwwwwww1wwwwwq
    qrrwwww1wwwrrq
    qqqrrrwwrrrqqq
    .....qqqq.....`), { n: 30, ms: 120, film(px, f) { const q = [[5, 1], [4, 3], [2, 4], [0, 5], [-2, 4], [-4, 3], [-5, 1]][f - 6]; if (!q) return; for (let i = 0; i <= Math.abs(q[0]); i++) { const x = 8 + Math.sign(q[0]) * i, y = 7 - Math.round(q[1] * i / Math.max(1, Math.abs(q[0]))); px.rect(x, y, 1, 6, i === Math.abs(q[0]) ? '1' : 'w').set(x, y + 5, '2'); } },
    over(px, f) { px.stamp(5, 0, f > 20 && f < 24 ? ['.....', '..X..', '.XwX.', '..Xx.', '.....'] : ['..X..', '.XXx.', 'XXwxx', '.xxv.', 'x...v']); } });

  /* What is in store. Somebody has just put it down. */
  const GOODS = rows(`
    ....bjj.......
    ...rbr....EE..
    ..rSrrr...cd..
    .rSrrrrq.ooon.
    .rrrrrrqoOnnnm
    .rrrrrqiowonnm
    .rrrrrqionnnnm`), CRATE = rows(`
    eEEEEEEEEEEEEe
    dccccccccccccb
    eEEddEEEddEEEd
    dddbdddddbdddc
    abbbbbbbbbbbba
    eEddEEEEddEEEd
    ddddbddddbdddc
    bbbbbbbbbbbbbb`);
  drawn('ui_box', 26, 110, (px, f) => px.stamp(1, f === 3 || f === 4 ? 0 : f === 8 ? 0 : 1, GOODS.map((r, i) => f === 8 && i > 0 ? r.slice(0, 7) + GOODS[i - 1].slice(7) : r)).stamp(1, 7, CRATE));

  /* A sheet with rolls at both ends, and a seal on it. It rolls up a little, and down again. */
  const SHEET = rows(`
    ..cEEEEEEEEEc.
    .ceeeeeeeeeedc
    ..cddddddddddb
    ...EUUUUUUUE..
    ...EUccccUUE..
    ...EUUUUUUUE..
    ...EUccUcccE..
    ...EUUUUUUUE..
    ...EUcccUUUE..
    ...EUUUUUUUE..`), ROLL = rows(`
    .........rr...
    ........rsrq..
    .cEEEEEEErrqEc
    .ceeeeeeeeqeqc
    ..dddddddqddb.`);
  drawn('ui_scroll', 26, 130, (px, f) => { const u = [0, 0, 0, 1, 1, 2, 2, 2, 2, 1, 1][f] || 0; px.stamp(1, 1, SHEET.slice(0, 10 - u)).stamp(1, 9 - u, ROLL); });

  /* Ask: a spark, and two small ones that answer. */
  const SPARK = rows(`
    .....s........
    .....s........
    ....sSr.......
    ....sSr.......
    ...sSXSr......
    .ssSXwXSrr....
    rssSXXXSrrq...
    ...sSXSrr.....
    ....sSr.......
    ....ssr.......
    .....r........
    .....r........`), SPARK2 = rows(`
    ..............
    ..............
    .....s........
    ....sSr.......
    ....sSSr......
    ..ssXwXSr.....
    ..ssSXSrr.....
    ....sSrr......
    ....ssr.......
    .....r........
    ..............
    ..............`);
  drawn('ui_claude', 26, 120, (px, f) => px.stamp(1, 2, f > 10 && f < 15 ? SPARK2 : SPARK).stamp(12, 2, f > 3 && f < 9 ? ['...', '.s.', '...'] : ['.S.', 'SwS', '.S.']).stamp(11, 11, f > 15 && f < 21 ? ['...', '.s.', '...'] : ['.s.', 'sXr', '.r.']));

  /* Nobody has thought of it yet. */
  G.defIcon('ui_unknown', art(`
    .....444......
    ...44444455...
    ..4445555555..
    .4445vvvv5555.
    .445vv55vv555I
    44555555vv555I
    4555555vv5555I
    455555vv55555I
    455555vv5555II
    .555555555555I
    .555555vv55II.
    ..55555vv5III.
    ...555555III..
    ....55IIII....`), { n: 28, ms: 120, film(px, f) { const k = f < 3 || f > 11 ? 0 : f < 5 || f > 9 ? 1 : 2, m = [null, { v: 'x' }, { v: 'X' }][k]; if (m) tint(px, m, 1, 1, 14, 14); } });

  G.defIcon('ui_star', art(`
    ......xx......
    ......Xx......
    .....xXxv.....
    .....xXxv.....
    ....xXXxxv....
    xxxxXXXxxxvvvv
    .xXXXXXxxxvvu.
    ..xXXXxxxxvu..
    ...xXxxxxvv...
    ...xXxxxxvv...
    ..xXxxxxxxvu..
    ..xxxvvuvvvu..
    .xxvv....uvvu.
    .vv........uu.`), film.shine({ star: [6, 5, 4], n: 26, ms: 120, long: 10, on: 'xXvu' }));

  /* A flower laid down for somebody. Now and then a petal comes off. */
  G.defIcon('ui_grave', art(`
    ..............
    ..............
    ..ww.ww.......
    .wwwwwww1.....
    ww1ww1www.....
    wwwwxvww1.....
    .ww1vuww1.....
    wwwwwwwww1....
    .ww1ww1ww1....
    .ww1.ww11.hi..
    ..1..11hhhihg.
    ........hhhgg.
    ......iihgghhh
    .....iihg...gg`), { n: 32, ms: 130, film(px, f) { const s = once(f, 14); if (s > 0.5) bob(px, 1, 9, () => 1, 3, 11); }, over(px, f) { const t = f - 8, w = [[10, 6], [11, 6], [12, 7], [12, 8], [11, 9], [10, 10], [10, 11], [11, 12], [12, 13], [12, 14], [12, 14], [12, 14], [12, 14], [12, 14]][Math.floor(t / 1.2)]; if (t >= 0 && w) px.set(w[0], w[1], 'w').set(w[0] + 1, w[1], '1'); } });

  /* All that somebody owns, on a stick over the shoulder. It swings with every step. */
  const STICK = rows(`
    ...........de.
    ..........dcb.
    .........dcb..
    ........dcb...
    .......dcb....
    ......dcb.....
    .....dcb......
    ....dcb.......
    ...dcb........
    ..dcb.........
    .dcb..........
    dcb...........
    cb............`), BUNDLE = rows(`
    .....oo...on..
    ......on.onn..
    .......nnnn...
    ......onnm....
    .....onOnnnm..
    ....oOnnnOnnm.
    ....onnnnnnnmm
    ....onnOnnnnmm
    ...onnnnnnOnmm
    ...onnOnnnnmmm
    ....nnnnnmmmm.
    .....mmmmmmm..`);
  drawn('ui_traveler', 24, 130, (px, f) => { const s = sway(f, 16); px.stamp(1, 1, STICK).blit(lean(new G.Px(16, 16).stamp(1, 2, BUNDLE), 5, 14, y => s * (y - 4) / 10 * 1.5), 0, 0); });

  /* The keys: cut from bone, with a shade at their lower edge. They have no line, because a key that is held down shows them in ink. A gleam runs over them now and then, or they make a small gesture of their own. */
  const cut = px => { const d = px.d.slice(), at = (x, y) => y > 15 || x > 15 ? '.' : d[y * 16 + x]; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (at(x, y) === 'w') px.d[y * 16 + x] = at(x, y + 1) === '.' ? '2' : at(x + 1, y) === '.' ? '1' : 'w'; return px; };
  const key = (id, draw, o) => { o = Object.assign({ n: 28, ms: 120 }, o); G.defIcon(id, () => cut(draw(new G.Px(16, 16), 0)), { line: false, n: o.n, ms: o.ms, film(px, f) { cut(draw(px.clear(), f)); if (!o.still && f > 1 && f < 12) for (let i = 0; i < 256; i++) { const s = (i % 16) + (i >> 4) - f * 3 + 4; if (px.d[i] === 'w' && (s === 0 || s === 1)) px.d[i] = s ? 'x' : 'X'; } } }); };
  const plain = s => px => px.stamp(0, 0, rows(s));

  key('ui_play', (px, f) => { const d = f > 2 && f < 6 ? 1 : 0; for (let i = 0; i < 12; i++) px.rect(3 + d, 2 + i, Math.min(11, 2 + 2 * Math.min(i, 11 - i)), 1, 'w'); return px; }, { still: true });
  /* Two bars that breathe in turn. */
  key('ui_pause', (px, f) => { const a = f > 2 && f < 8 ? 1 : 0, b = f > 5 && f < 11 ? 1 : 0; return px.rect(3, 2 + a, 4, 12 - a * 2, 'w').rect(9, 2 + b, 4, 12 - b * 2, 'w'); }, { still: true });
  /* The arrows set off one after the other. */
  const arrows = (id, n, w, x0, top) => key(id, (px, f) => { for (let k = 0; k < n; k++) { const t = f - 2 - (n - 1 - k) * 2, d = t >= 0 && t < 3 && x0 + k * w + w < 16 ? 1 : 0, h = 16 - top * 2; for (let i = 0; i < h; i++) px.rect(x0 + k * w + d, top + i, Math.min(w, 1 + Math.floor(Math.min(i, h - 1 - i) * w / (h / 2 - 0.5) * 0.99)), 1, 'w'); } return px; }, { still: true });
  arrows('ui_fast', 2, 6, 2, 2); arrows('ui_faster', 3, 5, 0, 3); arrows('ui_fastest', 4, 4, 0, 3);

  key('ui_menu', (px, f) => { [2, 7, 12].forEach((y, i) => { const t = f - 2 - i * 2; px.rect(2 + (t >= 0 && t < 4 ? 1 : 0), y, 12, 3, 'w'); }); return px; }, { still: true });
  key('ui_close', plain(`
    ................
    ................
    ..www......www..
    ..wwww....wwww..
    ..wwwww..wwwww..
    ...wwwwwwwwww...
    ....wwwwwwww....
    .....wwwwww.....
    .....wwwwww.....
    ....wwwwwwww....
    ...wwwwwwwwww...
    ..wwwww..wwwww..
    ..wwww....wwww..
    ..www......www..
    ................
    ................`));
  key('ui_plus', (px, f) => { const d = f > 2 && f < 7 ? 1 : 0; return px.rect(6, 2 - d, 4, 12 + d * 2, 'w').rect(2 - d, 6, 12 + d * 2, 4, 'w'); }, { still: true });
  key('ui_minus', (px, f) => { const d = f > 2 && f < 7 ? 1 : 0; return px.rect(2 + d, 6, 12 - d * 2, 4, 'w'); }, { still: true });
  /* Home, and the corners close in on it. */
  key('ui_center', (px, f) => { const d = f > 2 && f < 8 ? 1 : 0, e = 15 - d; [[d, d, 1, 1], [e, d, -1, 1], [d, e, 1, -1], [e, e, -1, -1]].forEach(([x, y, a, b]) => { for (let i = 0; i < 4; i++) px.set(x + a * i, y, 'w').set(x, y + b * i, 'w'); }); return px.stamp(3, 3, rows(`
    ....ww....
    ...wwww...
    ..wwwwww..
    .wwwwwwww.
    wwwwwwwwww
    .wwwwwwww.
    .www..www.
    .www..www.
    .www..www.`)); }, { still: true });
  key('ui_save', (px, f) => { const d = f > 3 && f < 9 ? 2 : 0; px.stamp(0, 0, rows(`
    ................
    .wwwwwwwwwwwww..
    .wwwwwwwwwwwwww.
    .wwwwwwwwwwwwww.
    .wwwwwwwwwwwwww.
    .wwwwwwwwwwwwww.
    .wwwwwwwwwwwwww.
    .wwwwwwwwwwwwww.
    .ww..........ww.
    .ww.wwwwwwww.ww.
    .ww..........ww.
    .ww.wwwwww...ww.
    .ww..........ww.
    .ww..........ww.
    .wwwwwwwwwwwwww.
    ................`)); return px.rect(4, 1, 7, 5, '.').rect(7 - d, 2, 3, 3, 'w').rect(8 - d, 2, 1, 3, '.'); }, { still: true });
  key('ui_download', (px, f) => { const d = [0, 0, 0, -1, -1, 0, 1, 2, 2, 1, 1][f] || 0; return px.stamp(0, Math.max(0, d) + (d < 0 ? -1 : 0), rows(`
    ................
    ......wwww......
    ......wwww......
    ......wwww......
    ......wwww......
    ...wwwwwwwwww...
    ....wwwwwwww....
    .....wwwwww.....
    ......wwww......
    .......ww.......`)).rect(1, 10, 2, 5, 'w').rect(13, 10, 2, 5, 'w').rect(1, 13, 14, 2, 'w'); }, { still: true });
  const HORN = rows(`
    ................
    ......w.........
    .....ww.........
    ....www.........
    ...wwww.........
    wwwwwww.........
    wwwwwww.........
    wwwwwww.........
    wwwwwww.........
    wwwwwww.........
    wwwwwww.........
    ...wwww.........
    ....www.........
    .....ww.........
    ......w.........`);
  /* The sound goes out of it, wave after wave. */
  key('ui_sound', (px, f) => { px.stamp(0, 0, HORN); if (f !== 3 && f !== 4) px.stamp(8, 5, ['ww.', '.ww', '.ww', '.ww', '.ww', 'ww.']); if (f < 3 || f > 6) px.stamp(10, 2, ['ww...', '.ww..', '..ww.', '...ww', '...ww', '...ww', '...ww', '...ww', '...ww', '..ww.', '.ww..', 'ww...']); return px; }, { still: true });
  key('ui_mute', (px, f) => { const d = f === 3 || f === 4 ? -1 : f === 5 || f === 6 ? 1 : 0; return px.stamp(0, 0, HORN).stamp(9 + (d < 0 ? 0 : 0), 4 + d, ['ww..ww', 'www.ww', '.wwwww', '..www.', '.wwwww', 'www.ww', 'ww..ww'].map((r, i) => i === 1 || i === 5 ? 'wwwwww' : i === 2 || i === 4 ? '.wwww.' : i === 3 ? '..ww..' : r)); }, { still: true });
  /* Time that flies: a moon that waxes and wanes for the weeks, an hourglass that turns for the years. */
  const GO = ['w...w...', 'ww..ww..', 'www.www.', 'wwwwwwww', 'wwwwwwww', 'www.www.', 'ww..ww..', 'w...w...'];
  const FULL = rows(`
    ..www..
    .wwwww.
    wwwwwww
    wwwwwww
    wwwwwww
    wwwwwww
    wwwwwww
    .wwwww.
    ..www..`), HORNS = rows(`
    ..www..
    .www...
    www....
    www....
    www....
    www....
    wwww..w
    .wwwww.
    ..www..`), back = l => l.map(r => [...r].reverse().join('')), half = l => l.map(r => r.slice(0, 4) + '...'), MOONS = [HORNS, [], back(HORNS), back(half(FULL)), FULL, half(FULL), HORNS];
  key('ui_weeks', (px, f) => px.stamp(0, 3, MOONS[f < 2 ? 0 : Math.min(6, Math.floor((f + 1) / 3))]).stamp(8, 4, GO), { still: true });
  key('ui_years', (px, f) => { if (f === 19 || f === 20) return px.stamp(0, 4, ['ww....ww', 'wwww..ww', 'ww.ww.ww', 'ww.ww.ww', 'wwww..ww', 'ww....ww'].map(r => r.slice(0, 7))).stamp(8, 3, GO); const t = f > 20 ? 0 : Math.min(4, Math.max(0, Math.floor((f - 1) / 4))); px.stamp(0, 2, rows(`
    wwwwwww
    wwwwwww
    w.....w
    .w...w.
    ..www..
    ..www..
    .w...w.
    w.....w
    wwwwwww
    wwwwwww`)); if (t < 3) px.rect(2, 5, 3, 1, 'w'); if (t < 1) px.rect(2, 4, 3, 1, 'w'); if (t > 0 && t < 4) px.set(3, 8, 'w'); if (t > 1 || !f) px.rect(2, 9, 3, 1, 'w'); if (t > 3) px.set(3, 8, 'w'); return px.stamp(8, 3, GO); }, { still: true });

  /* Two rings, one through the other: countries that stand together. */
  const ring = (cx, cy, tones) => { const p = new G.Px(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1) + (d > 3.9 ? 0.25 : -0.25); if (d < 4.6 && d > 2.6) p.set(x, y, tones[l > 0.75 ? 0 : l > 0.1 ? 1 : l > -0.6 ? 2 : 3]); } return p; };
  const linked = (px, f) => { const d = f > 2 && f < 6 ? 1 : 0, a = ring(5.5 - d * 0.5, 9.5 + d * 0.5, 'Xxvu').outline(), b = ring(9.5 + d * 0.5, 5.5 - d * 0.5, 'Oonm').outline(); px.blit(a, 0, 0).blit(b, 0, 0); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (x - y > 0) { const c = a.get(x, y); if (c !== '.') px.set(x, y, c); } return px; };
  G.defIcon('ui_bloc', () => linked(new G.Px(16, 16), 0), { line: false, n: 26, ms: 120, film: (px, f) => { linked(px.clear(), f); } });
})();
