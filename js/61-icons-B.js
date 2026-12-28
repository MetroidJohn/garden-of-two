/* Item pictures: cooking, fishing with a net, the first fields and what comes from them. */
(function () {
  'use strict';
  const { art, drawn, sway, once, lean, bob, walk, steam, tint } = G._.small, { mod } = G._.brush, film = G._.film;

  /* The fat runs. */
  G.defIcon('roast', art(`
    ......ee......
    ....eJJJtt....
    ...eJxJJttW...
    ..eJxJJttttW..
    ..JJJJttWttWV.
    ..JJJttWttWWV.
    ..tJttWttWWVV.
    ..tttWttWWVV..
    ...tWttWWVV...
    ...wUWWVVV....
    ..wUY.V.......
    wwUY..........
    wUUU..........
    .UY...........`), { n: 14, ms: 130, over(px, f) { const y = [0, 0, 11, 11, 12, 12, 13, 15][f]; if (y) px.set(9, y, y < 13 ? 'x' : 'v'); if (f > 1 && f < 4) px.set(10, 10, 'v'); steam(px, 3, 5, 6, f, 14); steam(px, 14, 5, 5, f, 14, 4); } });

  /* One is in, and wants out. */
  G.defIcon('fish_trap', art(`
    ..............
    ..........eed.
    ........eEcEcb
    ......eEdcEdcd
    ....eEdcEdcEdb
    ..eEdcEdcEdcdc
    .EdcEaaEdcEdcb
    eEcEaaaakdEcdb
    EdcaaaanokcEdc
    .EcaaonnnodcEb
    ..cnnnnnkomdc.
    n.nnomnnnnm...
    nnnm..mmm.....
    nm............`), { n: 14, ms: 110, film(px, f) { const k = [0, 0, 1, 0, -1, 0, 1, 0, -1, 0, 0, 0, 0, 0][f]; if (k) bob(px, 1, 4, x => k * (x < 4 ? 1 : 0), 12, 14); if (f === 4 || f === 8) px.set(10, 9, 'n'); } });

  /* It hangs in the wind, with stones at its foot. */
  const blown = (f, y) => Math.round(sway(f, 12) * (y - 2) * 0.17);
  drawn('net', 14, 140, function (px, f) { [2, 7, 12].forEach((x, i) => px.stamp(x + (i ? 0 : 1) + blown(f, 13), 13, ['12', '34'])); px.stamp(1, 1, ['.ee........ed.', 'EeeddeeeeddccE', '.cc..cccc..cc.']); }, function (px, f) {
    const at = (x, y, c) => px.set(x + blown(f, y), y, c); for (let y = 4; y < 13; y++) for (let x = 2; x < 14; x++) { const u = (x + y) % 6, v = (x - y + 60) % 6; if (u === 0 || v === 0) at(x, y, u === v ? 'w' : x + y < 17 ? 'E' : 'e'); }
    for (let y = 4; y < 13; y++) { at(1, y, y % 2 ? 'E' : 'e'); at(14, y, y % 2 ? 'e' : 'd'); } for (let x = 1; x < 15; x++) at(x, 12, x % 3 ? 'e' : 'd');
  });

  /* Two fish in the wind, each on its own string. */
  const FISH = [['m..n', '.nn.', '.on.', 'oOnm', 'oOnm', 'oOnm', 'oonm', 'wknm', '.wm.', '.w..'], ['m..n', '.nn.', '.nm.', 'oOnm', 'oOnm', 'oOnm', 'oonm', 'wOkm', '.wm.', '..w.']];
  drawn('drying_rack', 16, 130, function (px, f) {
    px.stamp(1, 1, ['.e..........e.', 'EeeeeeeeeeeeeE', 'dcccccccccccdc', 'd............c', 'd............c', 'd............c', 'd............c', 'd............c', 'd............c', 'd............c', 'd............c', 'd............c', 'dc..........cb', 'bb..........bb']);
    FISH.forEach((fish, i) => fish.forEach((r, j) => px.stamp(3 + i * 6 + Math.round(sway(Math.max(0, f - i * 3), 11) * j / 9), 4 + j, [r])));
  });

  /* Earth falls off it. */
  G.defIcon('hoe', art(`
    ..............
    .........dEd..
    ........dcEbE.
    .......dcbdE2.
    ......dcb.w122
    .....dcb..1122
    ....dcb..w1223
    ...dcb...11223
    ..dcb....12233
    .dcb.....12334
    dcb......2PR44
    cb.......TR@4.
    ..........T...
    ..............`), { n: 14, ms: 120, film(px, f) { if (f > 2) px.set(11, 13, '.'); if (f > 6) px.set(10, 12, '3').set(12, 12, '4'); }, over(px, f) { walk(px, f, 2, [[11, 13], [11, 14], [11, 15]], 'T'); walk(px, f, 6, [[10, 12], [10, 13], [10, 15]], 'T'); walk(px, f, 7, [[12, 13], [13, 14], [13, 15]], '@'); } });

  /* The teeth of flint flash one after the other. */
  G.defIcon('sickle', art(`
    ....eeeee.....
    ..eEEdddccc...
    .eEdcw.1.2cc..
    .Edc1.......c.
    eEd1........2.
    Edcw..........
    Edc...........
    Edc1..........
    eEdcw.........
    .eddc.........
    .dEcdc........
    dcb.bb........
    cb............
    ..............`), { n: 16, ms: 110, over(px, f) { const q = [[13, 5], [10, 3], [8, 3], [6, 3], [5, 4], [4, 5], [4, 6], [4, 8], [5, 9]][f - 1]; if (q) px.set(q[0], q[1], 'w').set(q[0] + 1, q[1] + 1, 'X'); if (f === 5) px.star(5, 4, 2); } });

  /* The wind goes over the young grain, row after row. */
  G.defIcon('field', art(`
    ..............
    ..j.i.j.i.j.i.
    ...i...i...i..
    ..PhPPPhPPPhP.
    ..RTTRTTRTTTT.
    .j.i@j.i@j.i@@
    ..i@@@i@@@i@@.
    .PhPPPhPPPhPPR
    .TRTTTRTTTRTT@
    @@j@i@j@i@j@i@
    @@@i@@@i@@@i@@
    PPPhPPPhPPPhPR
    RTTTTRTTTTRTT@
    .@@@@@@@@@@@@.`), { n: 14, ms: 130, film(px, f) { [[2, 4], [6, 2], [10, 0]].forEach(([y, late], r) => { [3, 7, 11].forEach((x, i) => { const t = f - late - i, X = x + (r === 1 ? -1 : 0); if (t < 0 || t > 3) return; const w = t === 1 || t === 2; px.set(X, y, r === 2 ? '@' : r ? (X < 2 ? '.' : '@') : '.').set(X + 1, y, w ? 'j' : 'i').set(X + 2, y, 'i').set(X + 3, y + (w ? 1 : 0), 'j'); if (w) px.set(X + 2, y + 1, 'h'); }); }); } });

  /* Back and forth over the grain, until it is flour. */
  G.defIcon('quern', art(`
    ..............
    ..............
    .......w11....
    .....ww11123..
    ....w11112234.
    ....1122233445
    .11.2223334455
    1wwx13344455.2
    1xwwUxw1444223
    21wUwwwUx11234
    32211w1w112334
    .3332222233445
    ..44433334455.
    ....4445555...`), { n: 14, ms: 120, film(px, f) { const k = [0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0][f]; if (!k) return; const old = px.clone(); px.rect(4, 3, 11, 6, '.'); px.stamp(12, 7, ['.1.', '122', 'w23']).stamp(4, 8, ['xwUwwUw1w'.slice(0, 9)]).set(14, 7, '.'); for (let y = 3; y < 9; y++) for (let x = 5; x < 15; x++) { const c = old.get(x, y); if (c !== '.' && !(y === 8 && (x < 5 || x > 12)) && !(y > 6 && c === 'w') && !(x === 14 && y > 7)) px.set(x - k, y, c); } if (k > 1) px.set(12, 8, 'x').set(11, 9, 'w'); } });

  /* It dusts when somebody breathes. */
  G.defIcon('flour', art(`
    ..............
    ......ww......
    .....wwww.....
    ....wwwww1....
    ...wwwwwU11...
    ..wwwwwwww1Y..
    .wwwwUwwwwU1Y.
    eEwwwwwwwUw1Yd
    dEEwwwUwww1Edc
    eddEEEEEEEeddb
    .eedddddddccb.
    .cddddddcccbb.
    ..ccdddccbbb..
    ....bbbbba....`), { n: 14, ms: 130, film(px, f) { if (f > 1 && f < 5) bob(px, 0, 15, () => 1, 1, 5); }, over(px, f) { [[4, 4, 2, -1], [11, 4, 2, 1], [6, 2, 3, -1], [10, 2, 4, 1], [13, 7, 3, 1], [2, 7, 4, -1]].forEach(([x, y, from, by]) => { const t = f - from; if (t >= 0 && t < 6) px.set(x + by * Math.floor(t / 2), y - Math.floor(t / 1.7), t < 3 ? 'w' : t < 5 ? '1' : '2'); }); } });

  /* The upper one is still full of hot air. */
  G.defIcon('flatbread', art(`
    ..............
    ..............
    ....EEEEe.....
    ..EEEEdeEEEe..
    .EEdtEEEEedee.
    EEEEEEEedEEEed
    EedEEtdEEEEeed
    deEEEEEEEdeedc
    .ddeeeeeeeddc.
    Eecdddddddccde
    deEeeedeeeeddc
    Eedcccccccccde
    deeeedeeeedddc
    ..ccccccccccc.`), { n: 14, ms: 140, film(px, f) { const k = Math.round(once(f - 1 < 0 ? 0 : f - 1, 10) * 1.6); for (let i = 0; i < k; i++) { bob(px, 5 - i, 10 + i, () => -1, 1, 6); px.rect(5 - i, 6, 6 + i * 2, 1, 'E'); } } });

  G.defIcon('stew', art(`
    ..............
    ..............
    ..............
    ..........dc..
    .........dc...
    ...JJJJJdcJ...
    .JJrtrrtcbrJt.
    JtrruirrtrurrW
    JttrrtrjrrrttW
    tJtJJJJJJJttWV
    .tJJttttttWWV.
    .WttttttWWWV..
    ..WWtttWWVV...
    ...VVWVVVa....`), { n: 12, ms: 120, over(px, f) { const b = [[5, 9, 'x'], [5, 9, 'X'], [5, 9, 'X'], [5, 8, 'X'], null, null, [10, 8, 'x'], [10, 8, 'X'], [10, 8, 'X'], [10, 7, 'X']][f]; if (b) { px.set(b[0], b[1], b[2]); if (f % 6 === 2) px.set(b[0] + 1, b[1], 'x').set(b[0], b[1] + 1, 's'); } steam(px, 4, 5, 6, f, 12); steam(px, 8, 4, 5, f, 12, 4); } });

  /* It chews, and one ear is always listening. */
  G.defIcon('pen', art(`
    ...wwwww......
    ..wwwwUwwww...
    .wwUwwwwwUww..
    wkkkwwwUwwwww.
    kIIIkwwwwwUwUw
    kwIwIkwUwwwwwU
    .IIIIkwwwwUwUY
    E5I5IEEEwEEEEE
    eddceeddceeddc
    dc.YY.dcYY.dcb
    EEEEEEEEEEEEEc
    eddceeddceeddc
    dc....dc...dcb
    cb....cb...cb.`), { n: 18, ms: 130, film(px, f) { if (f === 3 || f === 5 || f === 7 || f === 9) px.set(2, 8, '5').set(3, 8, 'k').set(4, 8, '5'); if (f > 11 && f < 15) px.set(6, 5, '.').set(6, 4, 'k').set(5, 5, 'I').set(6, 6, 'w'); if (f === 10 || f === 11) px.set(2, 6, 'I').set(4, 6, 'I'); if (f > 11 && f < 17) px.set(2, 6, 'I').set(3, 6, 'w').set(5, 6, 'w').set(4, 6, 'I'); } });

  /* Somebody small has found it. */
  G.defIcon('cheese', art(`
    ..............
    ....xXXXx.....
    ..xXXXxxxxx...
    .xXXxxxxxxxxv.
    xXxxxvxxxxxWWu
    XxxxxxxxWWWXxu
    xxxxxxWWXXXXxu
    vxxxxWXXWXXXvu
    vvvxxWXXXXWXvu
    uvvvvWXWXXXXvu
    uvuvvWXXXXXvu.
    .uvvvWXXXvuu..
    ..uuuWvuuu....
    ..............`), { n: 20, ms: 130, film(px, f) { const k = f < 5 || f > 16 ? 0 : f === 5 || f === 16 ? 1 : f === 6 || f === 15 ? 2 : 3; if (!k) return; px.stamp(9, 14 - k * 2, ['.4..4.', '4C34C4', '.3333.', '3k33k3', '.2332.', '..Cw..'].slice(0, k * 2)); if (k > 2 && (f === 9 || f === 12)) px.set(9, 11, '3').set(13, 11, '3'); if (k > 2 && f % 2) px.set(8, 13, '1').set(15, 13, '1'); } });

  G.defIcon('oven', art(`
    ..............
    ....eEEEed....
    ...eEeeeddd...
    ..eEeeeedddc..
    .eEeddddddddc.
    .EeedaaaadddcV
    eEedaaqqaaddcb
    eeedaruruaadcb
    edddauvxvuadcb
    eddduvxXxvudcb
    11222222233334
    12223322334445
    22333443344455
    ..............`), { n: 8, ms: 120, film(px, f) { px.stamp(5, 7, [['.q..r.', '.ru.u.', 'ruvuvr', 'uvxxvu'], ['..q...', 'r.ur..', 'uvuvu.', 'uxxXvu'], ['...qr.', '.r.uu.', 'ruvvvr', 'uvXxxu'], ['.r....', '.u.ru.', 'uvuvvr', 'uvxXvu']][f % 4].map((r, j) => f > 3 && j < 3 ? [...r].reverse().join('') : r).map(r => r.replace(/\./g, 'a'))); if (f % 3 === 1) tint(px, { d: 'J' }, 4, 9, 5, 10); } });

  /* Fresh: it gives way, and rises again. */
  G.defIcon('bread', art(`
    ..............
    ..............
    .....eeedd....
    ...eedEcddddc.
    ..eeedEcdddddc
    .eeeedEccdddtc
    .eEEEEEEEEcdtW
    eedcccEccccEEc
    edddddEcdddtcW
    ddddddEcddttWW
    .dtdddEcdttWW.
    .ttttdEctttWW.
    ..WWttttWWWW..
    ....WWWWWW....`), { n: 14, ms: 130, film(px, f) { if (f > 1 && f < 7) { bob(px, 0, 15, () => 1, 0, f > 2 && f < 6 ? 6 : 4); if (f > 2 && f < 6) px.set(7, 9, 'c').set(6, 9, 'd'); } } });

  /* It stands on legs because of the mice. There is only the ladder. */
  G.defIcon('granary', art(`
    .....EEe......
    ....EeeEd.....
    ...EeEdeed....
    ..EedEeedEd...
    .EeEeedeeded..
    EeedeedeedeEd.
    cccccccccccccc
    .eddcddddddcb.
    .edkkcddcddcb.
    .edkkcddcddcb.
    dddddddddddddb
    .c..b.b..eE.b.
    .c..b.b..bd.b.
    .22.22.2.eE22.`), { n: 20, ms: 120, over(px, f) { const q = [null, [14, 14], [13, 14], [12, 13], [11, 12], [11, 11], [10, 10], [9, 10], [7, 10], [6, 10], [5, 10], [4, 10]][f]; if (q) { px.set(q[0], q[1], '2').set(q[0] + 1, q[1], '3'); if (f < 4 || f > 5) px.set(q[0] + 2, q[1], 'C'); } if (f > 12 && f < 19 && f !== 15) px.set(4, 9, 'w').set(5, 9, 'w'); } });

  /* The gate is open, and the water runs down to the fields. */
  const BANKS = art(`
    hihcdddddcihih
    ihhceeeedchhih
    hihc4554dcihhh
    ih12.....12hih
    hi1......2ihhi
    i12......32ihh
    h12.......31hi
    i1........42ih
    12.........31h
    12.........42i
    1...........32
    2...........43
    3...........34
    4...........44`), RIPPLES = ['nnnoOonnnnnnoo', 'nnnnnnnnoOonnn', 'onnnnnnnnnnnno', 'noOonnnnnnnnnn', 'nnnnnnnoOoonnn', 'nnnnnnnnnnnnnn', 'nnnoonnnnnnoOo', 'nnnnnnnnnnnnnn'];
  drawn('water_channel', 16, 100, function (px, f) { px.stamp(0, 0, BANKS); for (let y = 4; y < 15; y++) { const row = BANKS[y]; let a = 7, b = 7; while (row[a - 1] === '.') a--; while (row[b + 1] === '.') b++; for (let x = a; x <= b; x++) { const u = Math.min(13, Math.floor((x - a) / (b - a + 1) * 14)), v = mod(Math.floor(y - f / 2), 8); px.set(x, y, y === 4 ? ((x + (f >> 1)) % 3 ? 'w' : 'O') : y === 5 && (x + (f >> 1)) % 3 === 1 ? 'O' : y === 14 ? 'm' : x === b ? 'm' : RIPPLES[v][u]); } } });

  /* It opens the earth. */
  drawn('plow', 14, 120, function (px, f) {
    const up = f === 4 || f === 5 || f === 10 ? -1 : 0; px.stamp(1, 1 + up, ['...........ed.', '...........dc.', '..........ed..', 'ee........dc..', 'dEeee....ed...', '.cddEee..dc...', '...ccdEeeed...', '.....ccddEdc..', '........eddc..', '...xvv.eddcb..', '.xXvvtddccb...', 'xvttWWcbbb....']);
    const g = 'PRTRPRRPTRTPRT', h = 'T@TT@T@TT@T@@T'; for (let x = 0; x < 14; x++) { px.set(x + 1, 13, x > 5 ? 'RPRTPRP'[(x + f) % 7] : g[(x + f) % 14]).set(x + 1, 14, h[(x + f) % 14]); } if (f % 7 < 3) px.set(8 + f % 7, 12, 'R').set(9 + f % 7, 13, '@');
  });

  /* The filling still boils. */
  G.defIcon('pie', art(`
    ..............
    ..............
    ....eEEEee....
    ..eEezAeezeed.
    .eEzzezzezzEd.
    eEeeeEeeeEeeed
    EezAzEzAzezzed
    eEeeeEeeeeEeed
    dezzzezzzezzdc
    .ddeeddeeeddc.
    .cdcdcdcdcdcb.
    ..bcccccccbb..
    ...bbbbbbbb...
    ..............`), { n: 12, ms: 130, over(px, f) { [[7, 7, 1], [11, 9, 5], [4, 9, 8]].forEach(([x, y, at]) => { const t = f - at; if (t === 0) px.set(x, y, 'B'); if (t === 1) px.set(x, y, 'B').set(x, y - 1, 'A'); if (t === 2) px.set(x, y, 'y').set(x - 1, y - 1, 'A').set(x + 1, y - 1, 'A'); }); steam(px, 5, 3, 4, f, 12, 1); steam(px, 10, 3, 4, f, 12, 5); } });
})();
