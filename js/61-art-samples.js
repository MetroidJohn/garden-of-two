/* Item pictures: the very first things, drawn as the standard for all the others, and what the files of items by the same hand share (G._.small). */
(function () {
  'use strict';
  const { rows, TAU, mod } = G._.brush, film = G._.film;
  /* Fourteen rows of fourteen letters: the picture without its free edge. */
  const art = s => { const e = '.'.repeat(16); return [e].concat(rows(s).map(r => '.' + r + '.'), e); };
  /* A picture that is painted anew for every frame: draw(px, f), f from 0, the still one. over(px, f): what has no line around it, painted last. */
  const drawn = (id, n, ms, draw, over) => G.defIcon(id, () => { const p = new G.Px(16, 16); draw(p, 0); return p; }, { n, ms, film: (px, f) => draw(px.clear(), f), over });
  /* There and back once, from 0 over 1 and -1 to 0 again, and then a rest until the loop of n pictures begins anew; go: how many pictures it takes. */
  const sway = (f, go) => f < go ? Math.sin(f / go * TAU) : 0;
  /* Out and home once, from 0 to 1 and back, soft at both ends; then a rest. */
  const once = (f, go) => f < go ? 0.5 - 0.5 * Math.cos(f / go * TAU) : 0;
  /* Part of a picture moved row by row, by(y) pixels to the side: a stem in the wind, something that hangs. The columns x0 to x1, or all of them. */
  const lean = (px, y0, y1, by, x0, x1) => { const old = px.clone(); if (x0 === undefined) { x0 = 0; x1 = px.w - 1; } for (let y = y0; y <= y1; y++) { const d = Math.round(by(y)); if (!d) continue; for (let x = x0; x <= x1; x++) px.set(x, y, '.'); for (let x = x0; x <= x1; x++) if (old.get(x, y) !== '.') px.set(x + d, y, old.get(x, y)); } return px; };
  /* The same column by column, by(x) pixels down: a tail, a lid, whatever bobs. */
  const bob = (px, x0, x1, by, y0, y1) => { const old = px.clone(); if (y0 === undefined) { y0 = 0; y1 = px.h - 1; } for (let x = x0; x <= x1; x++) { const d = Math.round(by(x)); if (!d) continue; for (let y = y0; y <= y1; y++) px.set(x, y, '.'); for (let y = y0; y <= y1; y++) if (old.get(x, y) !== '.') px.set(x, y + d, old.get(x, y)); } return px; };
  /* Little things that go along a way: [[x, y, letter], ...], one step for each picture from the picture `from`. */
  const walk = (px, f, from, way, c) => { const q = way[f - from]; if (q) px.set(q[0], q[1], q[2] || c); return px; };
  /* A thin curl of steam that rises h pixels from x, y; late: how far it is ahead of another one. Once in n pictures it has gone up. */
  const steam = (px, x, y, h, f, n, late) => { late = late || 0; for (let j = 0; j < h; j++) { const t = mod(j - f * (h + 3) / n + late, h + 3); if (t < h * 0.7) px.set(x + Math.round(1.1 * Math.sin((j + late) * 1.15)), y - j, t < 1 || t >= h * 0.7 - 1 ? '2' : j > h * 0.6 ? '1' : 'w'); } return px; };
  /* Other colors where they stand between the columns x0, x1 and the rows y0, y1: {r: 's'}. */
  const tint = (px, map, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = map[px.get(x, y)]; if (c) px.set(x, y, c); } return px; };
  G._.small = { art, drawn, sway, once, lean, bob, walk, steam, tint };

  /* The shadow of a cloud goes over it. */
  G.defIcon('stone', art(`
    ..............
    .....11112....
    ....1ww11123..
    ...1ww1111233.
    ..1w1111112334
    .1111111123334
    .2211111223334
    22222211233344
    22222222333444
    32223222334445
    32232222344455
    .332222344455.
    ..3333444555..
    ..............`), { n: 14, ms: 130, film(px, f) { const c = f * 2.4 - 6, d = { w: '1', 1: '2', 2: '3', 3: '4', 4: '5' }; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (x + y * 0.4 > c && x + y * 0.4 < c + 6 && d[px.get(x, y)]) px.set(x, y, d[px.get(x, y)]); } });

  /* Dark glass in a white rind; where one strikes it, a spark. */
  G.defIcon('flint', art(`
    .......w......
    ......w14.....
    .....w2144....
    ....w221445...
    ...w2321445I..
    ..w233214455I.
    .U32333214455I
    .UY3333321555I
    UYY433221455I.
    UYZ42214445I..
    .YYZ144455I...
    ..YYZ4555I....
    ...YYZZI......
    ..............`), { n: 14, ms: 110, over(px, f) { const q = [[], [[4, 4, 'x']], [[4, 4, 'w'], [3, 4, 'X'], [5, 4, 'X'], [4, 3, 'X'], [4, 5, 'X'], [2, 4, 'x'], [4, 2, 'x']], [[2, 2, 'X'], [5, 1, 'x'], [1, 5, 'x'], [4, 4, 'X']], [[1, 1, 'v'], [6, 0, 'v'], [0, 6, 'v']], [[0, 2, 'u'], [0, 8, 'u']]][f]; (q || []).forEach(s => px.set(s[0], s[1], s[2])); } });

  G.defIcon('rock_knife', art(`
    ............w.
    ...........w1.
    ..........w12.
    .........w1123
    ........w11223
    .......w112234
    .......1122344
    ......1122344.
    .....de12344..
    ....ddEE345...
    ...dcbdEE.....
    ..edcbcdb.....
    .edcbcb.......
    ..cbcb........`), film.shine({ star: [12, 2, 7] }));

  /* A coil of rope with a loose end that will not lie still. */
  G.defIcon('cord', art(`
    ....eEdeEd....
    ..eEdceEdbEd..
    .eEcccccbbbdc.
    .deccEedEdbbdc
    eEcecc..bdcbEd
    Edcdc....bdbdc
    decEb....bEbdc
    eEceb....bdbEc
    Edcded..bdEbdb
    .eccdEdeEdbbdb
    .dEcbbbbbbbdEb
    ..dcdEbdEbcbdE
    ....dcbdcb.bEd
    ...........bdc`), { n: 12, ms: 140, film(px, f) { lean(px, 11, 14, y => sway(f, 8) * (y - 10) * 0.5, 11, 14); } });

  /* What people carry most, with what they find first. */
  G.defIcon('basket', art(`
    ....eeddd.....
    ..ed.....cc...
    .ed.......cb..
    .d.........b..
    .d..sr..jh.b..
    .c.srrqEihhb..
    .cihrqJEEJjhb.
    EEeeEeeeEeedec
    cddbeddbdccbcb
    .bcddbcddbccb.
    .ddbcddbcccba.
    ..cddbcdcbcb..
    ..bbcccbbcba..
    ...abbbbbba...`), { n: 12, ms: 130, film(px, f) { lean(px, 1, 4, () => sway(f, 9)); lean(px, 5, 7, () => sway(f - 1, 9) * 0.7 * (f > 0 ? 1 : 0)); } });

  const BLAZE = [`
    ....u.....
    ...uu..u..
    ...uvu.uu.
    .u.uvvuvu.
    .uuvxvuvvu
    uuvxxvvxvu
    uvxxXxxxvu
    uvxXXXXxvu
    ruvxXXXvur
    .ruuvvuur.`, `
    .....u....
    .u..uu....
    .uu.uvu...
    .uvuuvvu.u
    uuvvuvxvuu
    uvxvvxxvvu
    uvxxxXxxvu
    uvxXXXXxvu
    ruvxXXXvur
    .ruuvvuur.`, `
    ...u......
    ...uu..u..
    ..uvu.uu..
    u.uvvuuvu.
    uuuvxvuvvu
    uvvxxvvxvu
    uvxxXXxxvu
    uvxXXXXxvu
    ruvxXXXvur
    .ruuvvuur.`, `
    ......u...
    ..u...uu..
    ..uu.uvu..
    .uvuuvvuu.
    .uvvuvxvvu
    uuvxvvxxvu
    uvxxxXXxvu
    uvxXXXXxvu
    ruvxXXXvur
    .ruuvvuur.`].map(rows), BACK = BLAZE.map(b => b.map(r => [...r].reverse().join('')));
  G.defIcon('campfire', art(`
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ...cb....dc...
    ..dccb..dccb..
    .2.bcdcbdcb.2.
    1232bbdcbb1232
    234.1232.2344.`), { n: 8, ms: 110, over(px, f) { px.stamp(3, 2, (f > 3 ? BACK : BLAZE)[f % 4]).stamp(1, 13, ['1232......1232', '234.1232.2344.']); const s = [[5, 3], [5, 1], [4, 0], null, [11, 4], [12, 2], [12, 0], null][f]; if (s) px.set(s[0], s[1], f % 4 ? 'v' : 'x'); } });
})();
