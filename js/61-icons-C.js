/* Item pictures: homes, clay and glass. */
(function () {
  'use strict';
  const { art, drawn, sway, once, lean, bob, walk, steam, tint } = G._.small, { mod } = G._.brush, film = G._.film;
  /* A gust goes over leaves: they turn their light side, from the column c on, wide columns. */
  const gust = (px, c, wide, y0, y1) => tint(px, { f: 'g', g: 'h', h: 'i', i: 'j' }, Math.floor(c), y0, Math.floor(c) + wide - 1, y1);

  /* Leaves with a pillow. Something in there turns over. */
  G.defIcon('leaf_bed', art(`
    ..............
    ..............
    ..............
    ..............
    ..EEee........
    .EEEeedihi.ih.
    .Eeeeddijjhiih
    .EEeedchiihihh
    iedddchghhghih
    jiccbihggggghi
    ihihjihhihhihh
    .hihgihgihihhg
    .gghhgghhghgg.
    ...gg.ggf.gg..`), { n: 16, ms: 130, film(px, f) { if (f > 1 && f < 10) gust(px, 4 + f, 3, 5, 13); if (f > 5 && f < 11) bob(px, 7, 12, x => x > 8 && x < 12 ? -1 : 0, 6, 8); } });

  /* Outside it rains. */
  G.defIcon('lean_to', art(`
    ..........ed..
    .........iide.
    ........jihhcd
    .......iiihibd
    ......jihgihcd
    .....iiihhgacd
    ....jihhihaacd
    ...iihgihaaacd
    ..jiihhiaakacd
    .iihhgiaaaakcd
    jihihhaaakkacd
    ihhgiaaakkkacd
    hgihEEeeddckcd
    .gg.ceccbcb.bb`), { n: 12, ms: 90, over(px, f) { [[2, 0], [4, 5], [6, 9], [8, 3], [1, 7], [3, 10], [5, 2]].forEach(([x, late]) => { const y = mod(f + late, 12) * 2 - 6, roof = 12 - x; if (y < roof - 1) { if (y > 0) px.set(x, y, 'n'); if (y > -1) px.set(x, y + 1, 'o'); } else if (y < roof + 1) px.set(x - 1, roof - 1, 'O').set(x + 1, roof - 2, 'o'); }); } });

  /* The curtain moves, or somebody behind it does. */
  G.defIcon('hut', art(`
    ......cd......
    .....eEdc.....
    ....eEedeb....
    ...cbdcbcbb...
    ...eEeEdedc...
    ..EeEedeedcb..
    .cbcbdcbcbcbb.
    .eEeEedeededc.
    EeEeedeedeedcb
    cbdcbcbcbcbcbb
    ..PQcaaaacRT..
    ..PQcUYUacPT..
    ..PPcUYUacRT..
    ..RRcUYUacRT..`), { n: 14, ms: 140, film(px, f) { const k = [0, 0, 1, 1, 2, 2, 2, 2, 1, 1, 0, 3, 0, 0][f]; if (k) [12, 13, 14].forEach((y, j) => px.stamp(6, y, [[null, ['UUYa', 'UUYa', 'UYUa'], ['UYaa', 'UYka', 'UUYa'], ['YUYa', 'YUYa', 'UYUa']][k][j]])); if (f > 4 && f < 7) px.set(8, 12, 'w'); } });

  /* It turns, and shows its pattern all around. */
  G.defIcon('pot', art(`
    ..............
    ....JJttWW....
    ...JaaaaaaW...
    ....JttWWV....
    .....JtWV.....
    ...JJtttWWV...
    ..JJJttttWWV..
    .JwJEtttJtWWV.
    .JtEtEtJtJWWV.
    .tEtttJtttJWV.
    .tttttttttWWV.
    ..tttttttWWV..
    ...ttttWWWV...
    ....WWWVVV....`), { n: 16, ms: 130, film(px, f) { const k = [0, 0, 0, 1, 1, 2, 2, 3, 3, 0, 0, 0, 0, 0, 0, 0][f]; if (!k) return; for (let y = 8; y < 11; y++) for (let x = 3; x < 13; x++) { const at = mod(x + k - 3, 4), on = y === 8 ? at === 2 : y === 9 ? at === 1 || at === 3 : at === 0, base = x < 4 && y < 10 ? 'J' : x > 11 ? 'W' : x > 10 && y < 11 ? 'W' : 't'; if (x === 3 && y === 8) continue; px.set(x, y, on && x < 12 ? (x < 7 ? 'E' : 'J') : base); } } });

  G.defIcon('kiln', art(`
    ......WV......
    .....JtWV.....
    .....JttV.....
    ....JJttWV....
    ...JwJtttWV...
    ...JJtttttWV..
    ..JJttWttWtWV.
    ..JttttttttWV.
    .JJttVaaaVtWWV
    .JttVaruqaVWWV
    .JttVruvuaVWWV
    JJttauvxvuaWWV
    JtttauxXxvaWWV
    23432343234345`), { n: 8, ms: 120, film(px, f) { px.stamp(6, 10, [['aruqa', 'ruvua', 'uvxvu', 'uxXxv'], ['aqura', 'uvura', 'uvxuu', 'vxXxu'], ['arqua', 'ruvur', 'vxvvu', 'uxXxv'], ['auraq', 'uvrua', 'uvxvu', 'uXxxv']][f % 4]); if (f % 4 === 1) tint(px, { t: 'J', W: 't' }, 3, 9, 13, 13); }, over(px, f) { const s = [[7, 0, 'u'], [7, 0, 'v'], null, [8, 0, 'x'], null, [6, 0, 'u'], [8, 0, 'v'], null][f]; if (s) px.set(s[0], s[1], s[2]); } });

  /* It still glows when one breathes on it. */
  G.defIcon('charcoal', art(`
    ..............
    .........345..
    .......34I5Ik.
    .....34I5II5k.
    ...34I5IIkIk..
    .23I5IIkIkk...
    2435IkIkk345..
    3524kkk34I5Ik.
    .345k34I5II5k.
    ..k34I5IIkIkk.
    .24I5IkIIkk...
    2435IIIkk.....
    3524kkk.......
    .345k.........`), { n: 16, ms: 130, film(px, f) { [[7, 5], [8, 5], [9, 4], [10, 4], [11, 3], [7, 10], [8, 10], [9, 9], [10, 9], [11, 8], [2, 7], [2, 12]].forEach(([x, y], i) => { const t = f - 2 - (i % 5); if (t >= 0 && t < 6) px.set(x, y, 'qrurqp'[t]); }); } });

  /* One on two: lifted, and set down. */
  G.defIcon('brick', art(`
    ..............
    ..............
    ....JJJJJJJJ..
    ...JwJJJJJJWV.
    ...tttttttWWV.
    ...ttWttttWWV.
    ...ttttWttWV..
    .JJJJJJJJJJJJ.
    JJwJJJWJJJJJWV
    ttttttVttttttV
    tWttttVttttWtV
    ttttWtVtWttttV
    WWWWWWVWWWWWWV
    ..............`), { n: 16, ms: 110, film(px, f) { const k = [0, 0, 1, 2, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0][f]; if (!k) return; const old = px.clone(); px.rect(1, 1, 14, 7, '.').stamp(1, 8 - k, k > 1 ? ['..............', '.WVVVVVVVVVWW.'] : ['.JVVVVVVVVVJJ.']).rect(1, 8, 14, 1, '.').stamp(1, 8, ['.JJJJJJJJJJJJ.']); for (let y = 3; y < 8; y++) for (let x = 0; x < 16; x++) if (old.get(x, y) !== '.') px.set(x, y - k, old.get(x, y)); if (k > 1) px.rect(1, 7, 14, 1, '.'); }, over(px, f) { const t = f - 8; if (t >= 0 && t < 3) px.set(3 - t, 8 - t, 'Q').set(13 + t, 7 - t, 'Q').set(2 - t, 7, t ? 'P' : 'Q'); } });

  /* Under the hands of the potter it grows and gets a belly. */
  const CLAY = [['....JttW....', '...JaaaaW...', '....JtWV....', '...JwttWV...', '..JJttttWV..', '..JtttttWV..', '...tttWWV...'], ['....JttW....', '....JaaW....', '....JtWV....', '....JtWV....', '...JwttWV...', '...JtttWV...', '...tttWWV...'], ['............', '...JttttW...', '..JaaaaaaW..', '...JwttWV...', '..JJttttWV..', '..JtttttWV..', '...tttWWV...']];
  drawn('potters_wheel', 18, 120, function (px, f) {
    px.stamp(1, 8, ['.eEEEeeeeeed..', 'Eeeeeeeeeeeddb', 'dccccccccccccb', '.bbbbccbbbbbb.', '.....ecb......', '....edccb.....', '..eeddccccb...']); px.stamp(2, 1, CLAY[[0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0][f]]);
    [0, 6].forEach(k => { const a = mod(f * 2 + k, 12); if (a < 12) px.set(2 + a, 9, 'c').set(1 + a, 10, 'b'); }); if (f % 3 === 1) px.set(8, 5, 'J').set(8, 6, 'J'); if (f % 3 === 2) px.set(9, 6, 'J');
  });

  G.defIcon('storage_jar', art(`
    ......tW......
    ....JJttWW....
    .....JtWV.....
    ..WW.JtWV.VV..
    .W..VVVVVV..V.
    .W.JJJtttWW.V.
    .WJJwJttttWWV.
    ..JwJJttttWV..
    ..VVVVVVVVVV..
    ..tJVtJVtJVW..
    ..VVVVVVVVVV..
    ...JttttttV...
    ....JtttWV....
    ....WWWWVV....`), { n: 14, ms: 130, film(px, f) { const k = [0, 0, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0][f]; if (k) lean(px, 1, 2, () => k, 4, 12); if (f > 6 && f < 12) { const x = f - 3; tint(px, { t: 'J', J: 'E', W: 't' }, x, 6, x, 8); tint(px, { t: 'J', W: 't' }, x, 12, x, 13); } } });

  /* Down it goes, and up again with water in it. */
  G.defIcon('well', art(`
    ...cddddddcb..
    ..cdcddcddcbb.
    .cdddcdddcddcb
    .bbbbbbbbbbbbb
    ..db...1...cb.
    ..db...1...cb.
    ..db..e1d..cb.
    ..db..dcb..cb.
    .1221cbb21223.
    12aalmlmlaa234
    1221aalmaa2334
    31232222233345
    .33423433444..
    ..4554455455..`), { n: 18, ms: 120, film(px, f) { const k = [0, 0, 1, 2, 3, 3, 3, 3, 2, 1, 0, 0, -1, -1, -1, 0, 0, 0][f]; if (!k) return; px.rect(6, 5, 5, 4, '.').stamp(1, 9, ['.1221111122 3.'.replace(' ', '2')]).stamp(1, 10, ['12aalmlmlaa234']); const y = 7 + k; for (let j = 5; j < Math.min(y, 10); j++) px.set(8, j, '1'); const up = k < 1, rows = up ? ['eod', 'dcb', 'cbb'] : ['e1d', 'dcb', 'cbb']; px.stamp(7, y, rows.slice(0, 11 - y > 0 ? Math.min(3, 11 - y) : 0)); if (up) px.set(8, y - 1, '1'); if (k > 2 && f % 2) px.set(6, 10, 'o').set(10, 10, 'o'); if (k === -1 && f === 13) px.set(8, 10, 'O'); } });

  /* Somebody comes home, and it is warm inside. */
  G.defIcon('brick_house', art(`
    ..........23..
    ...vJJtJtt34..
    ..JtJttJttWW..
    .JttWttWtttWW.
    JtJttJttJttWWV
    JttWttWttWttWV
    VVVVVVVVVVVVVV
    .tWttWttWttWV.
    .JJeeeJJtdcdW.
    .ttemOdWtcacV.
    .WtemndtWcacV.
    .JJcccJtJcacW.
    .ttWttWttcxcV.
    2233223323dc34`), { n: 18, ms: 130, film(px, f) { const k = [0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0][f], lit = f > 3 && f < 16; if (lit) tint(px, { m: 'v', O: 'x', n: 'v' }, 5, 10, 6, 11); if (k) for (let y = 10; y < 14; y++) px.set(10, y, k > 1 ? 'b' : 'c').set(11, y, k > 1 ? (y > 12 ? 'v' : 'x') : 'v').set(12, y, k > 1 ? (y > 10 ? 'v' : 'c') : 'c'); if (f === 4 || f === 5 || f === 6) px.rect(11, f === 5 ? 11 : 12, 1, f === 5 ? 3 : 2, 'a'); } });

  /* A snail is on its way across. */
  G.defIcon('stone_path', art(`
    hihhighhihhgih
    ihh1112hhhihhh
    hh112223hghhih
    hgh33334hh112h
    ihhhghhh112223
    hh111hhh222334
    h112223hh3344h
    h222234hihhhgh
    gh3344hhh1112h
    hihhhghh112223
    hh1112hh222334
    h112223hh3344i
    h222334ghhhhih
    hh3345hihghhhg`), { n: 36, ms: 140, over(px, f) { const x = (Math.floor(f / 2) + 8) % 18 - 3, long = f % 4 > 1 ? 1 : 0; px.set(x + 1, 7, 'J').set(x + 2, 7, 't').set(x + 1, 8, 't').set(x + 2, 8, 'W').set(x, 8, 'E').set(x + 3, 8, 'E').set(x + 4, 8, long ? 'E' : px.get(x + 4, 8)).set(x + 3 + long, 7, 'E'); } });

  G.defIcon('bathhouse', art(`
    ....JttttW....
    ..JtWtWtWtWV..
    .JtWaaaaaaVWV.
    .WtaaaaaaaaVW.
    JtaaaaaaaaaaWV
    WWaaaaaaaaaaVV
    JtaaaaaaaaaaWV
    tWaaaaaaaaaaVV
    JtOoooOoooOnWV
    WWonnnnoonnnVV
    1onnoonnnnnnn3
    2nnnnnnoonnnm4
    12122122123334
    .334334344455.`), { n: 12, ms: 130, film(px, f) { const s = ['OoooOoooOn', 'onnnnoonnn', 'nnoonnnnnn']; s.forEach((r, j) => { for (let x = 0; x < 10; x++) px.set(3 + x, 9 + j, r[mod(x + (j % 2 ? -1 : 1) * Math.floor(f / 2) + (j === 0 && f % 4 > 1 ? 1 : 0), 10)]); }); }, over(px, f) { steam(px, 5, 8, 6, f, 12, 2); steam(px, 8, 8, 5, f, 12, 6); steam(px, 11, 8, 5, f, 12); } });

  G.defIcon('glass', art(`
    .....dcb......
    .....dcb......
    .....HOF......
    .....HOF......
    .....wOF......
    ....HOoHF.....
    ...HwOooHF....
    ..HwOOoooHF...
    ..OwOooooHF...
    ..OOooooHHF...
    ..HOoooHHFF...
    ..HHooHHFFD...
    ...HHHHFFD....
    ....FFFDD.....`), film.shine({ n: 14, on: 'OoHFD', long: 9, star: [5, 8, 6] }));

  /* The clouds go by in it. */
  G.defIcon('glass_window', art(`
    ..eeeeeeeeee..
    .eEEEEEEEEEEd.
    .ecccccccccdc.
    .ecOwoodOonbc.
    .ecwoonewonbc.
    .ecoonnoonnbc.
    .ecoonmdonmbc.
    .eceeeeeeedbc.
    .ecOwoodOwobc.
    .ecwoonewoobc.
    .econnmdonnbc.
    .ecbbbbbbbbbc.
    eeeeeeeeeeeeed
    cbbbbbbbbbbbbb`), { n: 16, ms: 130, film(px, f) { for (let y = 4; y < 12; y++) for (let x = 4; x < 12; x++) if ('OwonmI'.includes(px.get(x, y))) { const c = mod(x * 0.9 + y * 0.35 - f * 0.75, 12); px.set(x, y, c < 1.2 ? 'O' : c < 3.6 ? 'w' : c < 4.6 ? 'O' : c < 7 ? 'o' : c < 10.4 ? 'n' : 'o'); } } });

  /* Evening: one window after the other lights up. */
  G.defIcon('timber_house', art(`
    ......Jt......
    .....JttW.....
    ....JtUctW....
    ...JtUcUctW...
    ..JtUUcUUctW..
    .JtcccccccctW.
    JtUUcUUUcUUctV
    VcUUcUUUcUUYcV
    .ccccccccccccb
    .cUomcUUcdcUc.
    .cUmncUcUdcUc.
    .cUUUccUUdxYc.
    .cccccccccccc.
    .223323322dc4.`), { n: 20, ms: 130, film(px, f) { const on = (a, b) => f >= a && f <= b; if (on(3, 15)) tint(px, { o: 'x', m: 'v', n: 'v' }, 4, 10, 5, 11); if (on(5, 13)) px.set(7, 7, 'x').set(8, 7, 'v').set(7, 8, 'v').set(8, 8, 'v'); if (on(8, 17)) px.set(3, 7, 'x').set(4, 8, 'v').set(3, 8, 'v').set(4, 7, 'x'); if (on(3, 4) || on(16, 17)) px.set(11, 11, 'u'); } });

  /* A leaf drifts through under it. */
  G.defIcon('bridge', art(`
    ..............
    ..............
    ....eEEEEd....
    ..eEd.c.ddEd..
    .eEc.c.c.cddd.
    EdcEEEEEEEEdcd
    dcEddcddcddEcb
    cEdccccccccdEb
    EdcbaaaaaabcdE
    dcbaaaaaaaabcd
    cbonnoonnonacb
    onnoonnnnoonno
    mnnnnonmnnnnom
    .mmmnmmmmnmmm.`), { n: 16, ms: 120, film(px, f) { ['onnoonnoonnon', 'onnoonnnnoonno', 'mnnnnonnmnnnno'].forEach((r, j) => { for (let x = 0; x < 14; x++) { const at = 'onm'.includes(px.get(x + 1, 11 + j)); if (at) px.set(x + 1, 11 + j, r[mod(x - Math.floor((f + j * 5) / 2), 8)]); } }); const x = f - 1; if (f > 0 && x < 15) px.set(x, 12 + (f % 6 > 2 ? 1 : 0), 'v').set(x + 1, 12 + (f % 6 > 2 ? 1 : 0), 'u'); } });

  /* Whom it is meant for matters little to the pigeon. */
  G.defIcon('statue', art(`
    ..w2..ww1.....
    ..12..w123....
    ..12..1233....
    ..123..23.....
    ...1221123....
    ....1w11234...
    ....w112.34...
    ....w11234....
    ....w11234....
    ...w1122334...
    ...w1122334...
    .11111111112..
    .122222222334.
    .233333333445.`), { n: 20, ms: 120, over(px, f) { if (f < 4 || f > 17) return; const way = { 4: [14, 4], 5: [13, 5], 6: [12, 7], 16: [14, 7], 17: [15, 5] }, q = way[f] || [12, 9], fly = !!way[f]; const [x, y] = q; if (fly) { px.set(x, y, '4').set(x - 1, y, 'z').set(x + 1, y - (f % 2 ? 1 : -1), '3').set(x, y - (f % 2 ? 1 : -1), '2'); return; } const peck = f === 9 || f === 11, look = f === 13 || f === 14; px.set(x, y + 1, '3').set(x + 1, y + 1, '4').set(x + 2, y + 1, '5').set(x, y + 2, '2').set(x + 1, y + 2, '3'); if (peck) px.set(x - 1, y + 2, 'F').set(x - 2, y + 2, 'v'); else px.set(x, y, 'F').set(look ? x + 1 : x - 1, y, 'v'); } });
})();
