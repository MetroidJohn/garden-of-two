/* Item pictures: clothes, cloth and what makes them, comfort and healing. */
(function () {
  'use strict';
  const { art, drawn, sway, once, lean, bob, walk, steam, tint } = G._.small, { mod } = G._.brush, film = G._.film;

  /* It rustles at every breath. */
  G.defIcon('reed_cape', art(`
    ....eEddcb....
    ...Ebaaabdc...
    ..EeEddEdcdb..
    .EeEdeEdedcdb.
    .cbdcbcbdcbcb.
    EeEdEeEdeEdedb
    EdEeEdEeedeedb
    edEdedEdedcedc
    cbcdbcbdcbcdbc
    EeEdeEeEdedede
    EdeEdeEdeedeed
    edEdedEdedcedc
    e.d.ed.d.d.c.d
    d...e...c...c.`), { n: 14, ms: 130, film(px, f) { const s = sway(f, 12); lean(px, 10, 14, y => s * (y > 12 ? 1.1 : 0.7)); lean(px, 7, 8, () => s * 0.55); if (f % 4 === 2) tint(px, { e: 'E', E: 'e' }, 1, 11, 14, 12); } });

  /* Left, right. */
  G.defIcon('sandals', art(`
    ..............
    .EEee....EEee.
    EeEedd..EeEedd
    EdbbEd..EdbbEd
    EbeEbd..EbeEbd
    bEeedb..bEeedb
    eEdEed..eEdEed
    EeEdec..EeEdec
    .EdEd....EdEd.
    .eEed....eEed.
    .EdEd....EdEd.
    EeEdec..EeEdec
    EdEedc..EdEedc
    .eeec....eeec.`), { n: 14, ms: 130, film(px, f) { if (f > 1 && f < 5) bob(px, 1, 7, () => -1); if (f > 5 && f < 9) bob(px, 8, 14, () => -1); } });

  /* The wind goes through the fur. */
  G.defIcon('hide_coat', art(`
    ....UwwwUY....
    ...wUYaYUwY...
    ..dUwUaUwUYc..
    .dedeUaYdcccb.
    dedddeEaddccbb
    dedcdeEaddbccb
    eddcdeeaddbccb
    dd.cdeEaddb.cb
    UY.cdeeaddb.UY
    ..ddeeEadddb..
    ..ddeeeaddcb..
    ..ddeeeaddcb..
    .UwUwUwUwUwUY.
    ..YYYYYYYYYY..`), { n: 14, ms: 130, film(px, f) { const c = f < 11 ? f * 1.6 - 1 : -9; for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const q = px.get(x, y); if ('wUY'.includes(q) && Math.abs(x - c) < 1.8) px.set(x, y, q === 'w' ? 'U' : 'w'); } lean(px, 12, 14, () => sway(f - 2 < 0 ? 0 : f - 2, 9) * 0.8); } });

  /* Full to the brim; one drop finds its way out. */
  G.defIcon('water_skin', art(`
    ....cc........
    ...dEdb..ee...
    ....db..e..d..
    ...dccbe....d.
    ..JttWWd....d.
    .JJtttWWb..c..
    JJwttttWWb.c..
    JwJttttWWWbc..
    JJtttttWWWV...
    JttttttWWWVb..
    tttttttWWVVb..
    .tttttWWWVV...
    ..tWWWWVVV....
    ....VVVVV.....`), { n: 16, ms: 120, film(px, f) { if (f > 6 && f < 10) px.set(3, 7, 'J').set(4, 7, 'J').set(2, 8, 'J').set(4, 6, 'w').set(5, 6, 'J').set(3, 8, 'w').set(3, 7, 'w'); }, over(px, f) { walk(px, f, 1, [[4, 3], [3, 4], [3, 4], [2, 6], [1, 8], [0, 11], [0, 14]], 'o'); if (f > 1 && f < 4) px.set(4, 3, 'O'); } });

  /* It wants to roll up again. */
  G.defIcon('leather', art(`
    ..............
    ..............
    ..eeeeJJJJJJJ.
    .eWWWWeJwJJJJt
    eWeeeeWeJJJJJt
    eWeWWeWetttttt
    eWeWeeWetttttW
    eWeWWWWetttttW
    eWeeeeeeWttttW
    .eWWWWWWWWWWWV
    JJeeeeeVVVVVV.
    JJJJJJJJJtt...
    .ttttttttt....
    ..............`), { n: 14, ms: 140, film(px, f) { const k = Math.round(once(f - 1 < 0 ? 0 : f - 1, 11) * 3); if (!k) return; for (let y = 11; y < 14; y++) { let x = 1; while (px.get(x, y) === '.') x++; for (let i = 0; i < k; i++) if ('Jt'.includes(px.get(x + i, y))) px.set(x + i, y, '.'); const q = px.get(x + k, y); if ('Jt'.includes(q)) px.set(x + k, y, y === 13 ? 't' : 'E'); } } });

  /* Whoever has new shoes does not sit still. */
  G.defIcon('shoes', art(`
    ..............
    .....deedc....
    .....ccccb....
    .....cccdb....
    .EEEeccdbbb...
    .eddddcccbbbb.
    .eddddcccccbbb
    .edddEccccccbb
    .eddEdcaaaaaaa
    .edddEddc.....
    .edddddddddc..
    edddddddddddc.
    aaaaaaaaaaaaa.
    ..............`), { n: 14, ms: 110, film(px, f) { if (f === 2 || f === 3 || f === 6 || f === 7) bob(px, 9, 14, x => (x > 11 ? -2 : -1), 10, 14); } });

  /* It turns, and the thread winds itself on. */
  G.defIcon('spindle', art(`
    ...........dE.
    ..........dEd.
    .........dEd..
    .......wwEd...
    ......wUwwY...
    ....wwwUwUY..1
    ...wUwwwUwY..1
    J.wwwUwwwY..1.
    JJtUwwwUY..1..
    .JttUwUY.11...
    .dJttYY.1.....
    dcbJttW1......
    cb..JtW.......
    ......W.......`), { n: 9, ms: 120, film(px, f) { for (let y = 4; y < 12; y++) for (let x = 3; x < 12; x++) { const c = px.get(x, y); if (!'wU'.includes(c)) continue; px.set(x, y, mod(x - y * 0.1 + (x + y) * 0.35 - f, 3) < 1 ? 'U' : 'w'); } if (f % 3) px.set(11 - (f % 3), 3 + (f % 3), 'e'); if (f % 3 === 1) px.set(5, 11, 'E').set(4, 10, 'E'); const s = f > 2 && f < 7; if (s) px.set(14, 6, '.').set(14, 7, '.').set(13, 6, '1').set(13, 7, '1'); } });

  /* It rolls off, and trails its end behind it. */
  G.defIcon('yarn', art(`
    ..............
    ...eEEEe......
    .eEEeEEEee....
    eEeEEeEEdEd...
    EeEEeEEdEEdc..
    EEeEEdEEdEedc.
    eEEdEEdEEdedc.
    EEdEEdEEdEddc.
    eEdEdEEdEedcc.
    .dEEdEdEeddc..
    .eEdEEdEddcc..
    ..deedeedcc.dE
    ...cddcccEEd.d
    ......dEE..d..`), { n: 16, ms: 120, film(px, f) { const k = [0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0][f]; if (k) for (let y = 3; y < 12; y++) for (let x = 2; x < 11; x++) { const c = px.get(x, y); if ('Eed'.includes(c) && px.get(x + 1, y) !== '.' && (x + y) < 19) px.set(x, y, mod(x + y + (x >> 2) + k * 1, 3) ? 'E' : (x + y > 14 ? 'd' : 'e')); } if (f > 2 && f < 10) { const old = px.clone(); px.rect(13, 12, 2, 2, '.').set(12, 14, '.').set(12, 13, 'd').set(13, 14, 'E').set(14, 13 - (f % 2), 'd').set(12, 13, old.get(12, 13) === '.' ? 'E' : old.get(12, 13)); } } });

  /* The shuttle goes there and back. */
  G.defIcon('loom', art(`
    .ed........ed.
    EeeeeeeeeeeeeE
    dcccccccccccdb
    .dUmUmUmUmUcb.
    .dwUwUwUwUwcb.
    .drwrwrwrwrcb.
    .dUwUwUwUwUcb.
    edddddddddddde
    .dE.E.E.E.Ecb.
    .dE.E.E.E.Ecb.
    .dE.E.E.E.Ecb.
    .dt.t.t.t.tcb.
    .dW.W.W.W.Wcb.
    cbb........bbb`), { n: 18, ms: 110, film(px, f) { const s = f > 9 ? 1 : 0; if (f > 0 && f < 17) [3, 5, 7, 9, 11].forEach((x, i) => { if ((i + s) % 2 === 0 && f % 9 > 5) px.set(x, 12, 'E').set(x, 13, 't').set(x, 14, i === 0 || i === 4 ? 'W' : '.'); }); if (f % 9 > 6) px.stamp(3, 7, ['wUwUwUwUw']); }, over(px, f) { const t = f % 9, x = f < 9 ? 2 + t * 1.4 : 11.2 - t * 1.4; if (t > 0 && t < 8) px.rect(Math.round(x), 9, 3, 1, 'J').set(Math.round(x) + 1, 9, 'E').set(Math.round(x) + (f < 9 ? -1 : 3), 9, 'w'); } });

  /* The wind turns up a corner. */
  G.defIcon('cloth', art(`
    ..............
    ...wwwwwwwww..
    ..wwwUwwwwwwUY
    .wwUwwwwUwwwUY
    wwwwwwwwwwwUYZ
    UUUUUUUUUUUUYZ
    YwwwwwwwwwwwYZ
    wnwnwnwnwnwnUY
    YYYYYYYYYYYYYZ
    wwwwwwwwwwwwUY
    UUUUUUUUUUUUUZ
    .ZZZZZZZZZZZZ.
    ..............
    ..............`), { n: 14, ms: 130, film(px, f) { const k = [0, 0, 1, 2, 3, 3, 2, 3, 2, 1, 0, 0, 0, 0][f]; if (!k) return; px.stamp(10, 2, [['...wwU.', '..wwUYY'], ['..wwU..', '.wwUYY.'], ['.wwU...', 'wwUYY..']][k - 1]); if (k > 1) px.set(12, 2, '.').set(13, 2, '.').set(12, 1, 'U').set(13, 2, 'Y').set(12, 2, 'w'); if (k > 2) px.set(11, 1, 'U').set(12, 1, 'Y').set(13, 3, 'Z').set(14, 3, 'Z'); } });

  G.defIcon('woven_clothes', art(`
    ....ww.wUU....
    ..wwwUaaUUUY..
    .wwwwwUUUUUUY.
    wwwwwwwwUUUUYY
    wwUwwwwUwUUYUY
    wU.wwwUwwUY.UY
    ...wwwwwUUY...
    ...dcddcdcb...
    ...wwdwUwUY...
    ..wwwcwwUUUY..
    ..wwUwwwUwUY..
    ..wwUwwUUwUYY.
    .wwwUwwUUwUUY.
    .UYUYUYUYUYUY.`), { n: 14, ms: 130, film(px, f) { const s = sway(f, 11); lean(px, 9, 14, y => s * (y - 8) * 0.26); if (f > 2 && f < 9) tint(px, { U: 'w', w: 'U' }, 2 + f, 10, 3 + f, 13); } });

  /* A gleam runs down the golden trim. */
  G.defIcon('dyed_clothes', art(`
    ....xvaavt....
    ..ssrxaavrqq..
    .srrrrxvrrrqq.
    srrrrrvtrrrrqp
    srrsrrxvrrqrqp
    vx.srrxvrrq.vt
    ...srrvtrrq...
    ...xvxvxvxt...
    ..ssrrxvrrqq..
    ..srrrvtrrrq..
    .ssrsrxvrqrqq.
    .srrsrvtrqrrq.
    srrrsrxvrqrrqp
    xvxvxvxvxvxvxt`), { n: 16, ms: 110, over(px, f) { const y = f; if (f > 0 && f < 15) { tint(px, { x: 'w', v: 'X', t: 'x' }, 7, y, 8, y); tint(px, { x: 'X', v: 'x' }, 7, y - 1, 8, y - 1); } if (f === 14 || f === 15) tint(px, { x: 'w', v: 'X', t: 'x' }, f === 14 ? 4 : 1, 14, f === 14 ? 11 : 14, 14); if (f === 8) tint(px, { x: 'w', v: 'X' }, 4, 8, 11, 8); } });

  /* It ducks when somebody walks by. */
  G.defIcon('candle', art(`
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ......k.......
    .....xxvtW....
    .....XxvvW....
    ..J..Xxvut....
    .JJJtXxvutttWW
    .tttttttttWWWV
    ..WWWWWWWWVVV.
    ....VVVVVV....`), { n: 12, ms: 120, over(px, f) { const k = [0, 1, 0, 2, 1, 0, 3, 4, 3, 1, 2, 0][f]; px.stamp(5, 1, [['..u..', '..uu.', '.uvu.', '.uxvu', '.vXxu', '.uxv.'], ['.u...', '..u..', '.uvu.', 'uvxu.', 'uxXv.', '.vxu.'], ['.....', '..u..', '.uuv.', '.uvxu', '.vXxu', '.uxv.'], ['.....', '....u', '..uvu', '.uvxu', '.vXxu', '.uxu.'], ['.....', '.....', '..uuu', '.uvvu', '.uXx.', '.vxu.']][k]).set(7, 7, k === 4 ? 'q' : 'k'); if (f > 6 && f < 10) px.set(9, 9 + f - 7, 'E'); } });

  /* Somebody sleeps well; a feather has got away. */
  G.defIcon('feather_bed', art(`
    ..............
    ..............
    Ed............
    edc...........
    edcwwwU.......
    edwwwwUYoonn..
    edwwwUUonnnnm.
    edUUUYonnonnnd
    edwwwwonnnnmmc
    edwUUwnnnonnmc
    edUYYUnnnnmmmc
    eeeeeeeeeeeeec
    dccccccccccccb
    cb..........cb`), { n: 18, ms: 140, film(px, f) { const k = Math.round(once(f, 18)); if (k) { px.stamp(8, 5, ['.oonn.']).stamp(8, 6, ['onnnnm']); } if (k && f > 6 && f < 12) px.set(8, 7, 'o'); }, over(px, f) { const q = [null, [10, 4], [11, 3], [12, 3], [12, 2], [11, 1], [10, 1], [9, 0], [8, 1], [8, 2], [9, 2], [10, 3], [10, 4], [10, 5]][f]; if (q) px.set(q[0], q[1], 'w').set(q[0] + 1, q[1] + (f % 6 < 3 ? 0 : -1), '1'); } });

  /* Round and round, until it is as fine as cream. */
  G.defIcon('herb_remedy', art(`
    ..............
    ..............
    ..............
    .ii...........
    jiih..........
    .iihg.........
    ..332jhhi333..
    .3hjiijihhiih3
    .23hhhihhhhh34
    .1223333333344
    ..122222233344
    ..22222233345.
    ...333334455..
    ....444555....`), { n: 12, ms: 120, over(px, f) { const a = f / 12 * Math.PI * 2, x = Math.round(8.4 + Math.cos(a) * 2.4), y = Math.round(8.4 + Math.sin(a) * 0.9), X = Math.round(12 + Math.cos(a) * 1.4), Y = 2; [[-1, 'w'], [0, '1'], [1, '2'], [2, '4']].forEach(([k, c]) => px.line(x + k, y, X + k, Y, c)); px.set(X - 1, Y - 1, '1').set(X, Y - 1, '1').set(X + 1, Y - 1, '3'); if (Math.sin(a) < 0) px.set(x - 2, y + 1, 'j').set(x + 2, y + 1, 'i'); else px.set(x - 2, y, 'i').set(x + 3, y, 'h').set(x, y + 1, 'g').set(x + 1, y + 1, 'g'); } });

  /* Bubbles rise from it. */
  const BUBBLE = [['o'], ['Oo', 'on'], ['.Oo.', 'Ow.n', 'o..n', '.nn.'], ['.OOo.', 'Ow..n', 'O...n', 'o...m', '.nnm.']];
  G.defIcon('soap', art(`
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    ..wwwwwwwwwU..
    .wUUUUUUUUUUY.
    wUUYYYYYYUUUYZ
    wUUUUUUUUUUUYZ
    UUUUUUUUUUUYZ.
    .ZZZZZZZZZZZ..`), { n: 16, ms: 130, over(px, f) { [[4, 0], [10, 6], [7, 11]].forEach(([x, late], i) => { const t = mod(f + 7 + late, 16), size = t < 3 ? 0 : t < 6 ? 1 : i === 1 ? 3 : 2, y = 9 - Math.floor(t * 0.62), wob = Math.round(Math.sin(t * 0.9)); if (t < 13) px.stamp(x + wob, y - (size > 1 ? 1 : 0), BUBBLE[size]); else if (t === 13) [[-1, -1], [size + 1, -1], [-1, size], [size + 1, size]].forEach(([u, v]) => px.set(x + u, y + v - 1, 'O')); }); } });

  /* Its hem flies. */
  G.defIcon('wool_cloak', art(`
    ....onnnm.....
    ...onnnnnm....
    ..onnllllnm...
    ..onlkkkklnm..
    ..onlkkkklnm..
    ..onnlkklnmm..
    .oonnnxvnnmml.
    .onnnmvummnml.
    onnonnmllnnmml
    onnonnmllnnmnl
    onnonnmllnnmnl
    oonnnmmllmnnml
    nonnnmllllnnml
    .nnmml..lmmll.`), { n: 14, ms: 130, film(px, f) { const s = sway(f, 12); lean(px, 9, 14, y => s * (y - 7) * 0.2, 0, 7); lean(px, 9, 14, y => sway(Math.max(0, f - 2), 11) * (y - 7) * 0.2, 8, 15); }, over(px, f) { px.star(7, 7, f - 8 === 1 ? 1 : f - 8 === 2 ? 2 : f - 8 === 3 ? 3 : 0); } });

  /* One of the bottles is needed. */
  const BOTTLES = [['.d.', '.O.', 'HwF', 'HHF', 'HFD'], ['.d.', '.O.', 'Oon', 'onn', 'onm'], ['.d.', '.x.', 'xXu', 'xvu', 'vut']];
  drawn('medicine_chest', 18, 120, function (px, f) {
    px.stamp(1, 1, ['eEEEEEEEEEEEEd', 'dcbbbbbbbbbbcb', 'dcaaaaaaaaaacb', 'dcaaaaaaaaaacb', 'dcaaaaaaaaaacb', 'dcaaaaaaaaaacb', 'dcaaaaaaaaaacb', 'dcaaaaaaaaaacb']); const up = [0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][f]; BOTTLES.forEach((b, i) => px.stamp(3 + i * 4 - (i > 1 ? 1 : 0), 4 - (i === 1 ? up : 0), b));
    px.stamp(1, 9, ['EEEEEEEEEEEEEE', 'edddddddddddcb', 'eddddiijddddcb', 'edddiihgdddccb', 'edddghgddddccb', 'cbbbbbbbbbbbbb']); if (f > 3 && f < 7) px.set(7 + (f & 1), 3 + f - 4, 'w');
  });
})();
