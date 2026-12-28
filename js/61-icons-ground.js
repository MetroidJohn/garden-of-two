/* Item pictures: what people make when the stones on the grass run out and they go down after them, and what they bring up. */
(function () {
  'use strict';
  const { art, drawn, sway, once, lean, bob, walk, steam, tint } = G._.small, { mod } = G._.brush, film = G._.film;

  /* A pebble comes down the steps. */
  G.defIcon('quarry', art(`
    .........hi.ih
    ........ihihhg
    ........w11123
    ........2ede34
    ........2e4c33
    ....wwww2ede45
    ....111122e4c5
    ....23432ede45
    ....23342e4c55
    wwww11232ede45
    111123332e4c55
    23432344ede455
    23342334e44555
    .444544455555.`), { n: 18, ms: 110, over(px, f) { const q = [[9, 1], [8, 1], [7, 2], [7, 4], [6, 5], [6, 4], [5, 4], [4, 5], [3, 7], [2, 9], [1, 7], [0, 8], [0, 11]][f - 2]; if (q) px.set(q[0], q[1], '2').set(q[0] + 1, q[1], '4'); if (f === 6 || f === 11) px.set(q[0] - 1, q[1] + 1, 'Q').set(q[0] + 2, q[1] + 1, 'Q'); } });

  /* Somebody with a lamp is still in there. */
  G.defIcon('mine', art(`
    ......hihh....
    ....h22112h...
    ...2112212233.
    ..1edddddddc3.
    .2eeeeeeeeeed4
    .1edaaaaaaacb4
    .2edakkkkkacb4
    23edakkkkkacb4
    12edakkkkkacb5
    23edakk5kkacb4
    13edak5b5kacb5
    .4ed5bbbb5acb5
    .5ecb5cc5bacb.
    ...b5bbbb5b...`), { n: 18, ms: 130, over(px, f) { const k = [0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0][f], x = 8 + (f > 5 && f < 11 ? [0, 1, 1, 0, 0][f - 6] : 0); if (k === 1) px.set(x, 9, 'V').set(x, 10, 'q'); if (k === 2) px.set(x, 9, 'u').set(x - 1, 9, 'V').set(x + 1, 9, 'V').set(x, 8, 'V').set(x, 10, 'W'); if (k === 3) { px.rect(6, 7, 5, 4, 'a').rect(x - 1, 8, 3, 3, 'V').set(x, 7, 'V').set(x, 9, 'x').set(x - 1, 9, 'u').set(x + 1, 9, 'u').set(x, 8, 'u').set(x, 10, 'u'); tint(px, { b: 'c', 5: '4', c: 'd' }, 6, 11, 11, 13); } } });

  /* The crank goes round, and up it comes. */
  drawn('windlass', 16, 120, function (px, f) {
    const up = [0, 0, 1, 1, 2, 2, 3, 3, 3, 2, 2, 1, 1, 0, 0, 0][f], y = 10 - up, turns = f > 0 && f < 14, a = turns ? f % 4 : 0;
    px.stamp(1, 1, ['.e..........d.', '.Ec........dcb', '.dc.EeEeEe.dcb', '.dcEdddddddcb.', '.dcdeEeEeEccb.', '.dccccccccccb.', '.dc........cb.', '.dc........cb.', '.dc........cb.', '.dc........cb.', '.dc........cb.', '.dc........cb.', 'eed.......eedc', 'bbb.......bbbb']);
    if (a % 2) px.stamp(5, 3, ['eEeEeE', 'dddddd', 'EeEeEe']); for (let j = 7; j < y; j++) px.set(8, j, 'e'); px.stamp(6, y, ['.333..', 'eeddc.', '322233', 'eddccb'].map(r => r.slice(0, 5))).stamp(6, y + 4, ['.ccb.'].slice(up > 2 ? 1 : 0));
    px.set(14, 5, '1'); [[[14, 6, '3'], [14, 7, '3'], [14, 8, 'e'], [14, 9, 'c']], [[14, 6, '3'], [13, 7, '3'], [13, 8, 'e'], [12, 8, 'c']], [[14, 4, '3'], [14, 3, '3'], [14, 2, 'e'], [13, 2, 'c']], [[14, 4, '3'], [14, 3, '3'], [13, 2, 'e'], [13, 1, 'c']]][a].forEach(q => px.set(q[0], q[1], q[2]));
  });

  G.defIcon('mine_lamp', art(`
    .....3224.....
    ....3....4....
    ....2....4....
    ....x33334....
    .....xvvu.....
    ....xXxvvu....
    ...4444444I...
    ...2OxvoOo5...
    ...1OvXxoo5...
    ...2oxXXvo5...
    ...3ovXxvn5...
    ...4555555I...
    ..xXxxvvvvut..
    ..WtttttttWV..`), { n: 8, ms: 120, film(px, f) { px.stamp(5, 8, [['OxvoOo', 'OvXxoo', 'oxXXvo', 'ovXxvn'], ['OovoOo', 'OvxvoO', 'ovXXxo', 'oxXXvn'], ['OovxOo', 'OoxXvo', 'ovXXxo', 'ovxXvn'], ['OoxoOo', 'OvXvoo', 'oxXxvo', 'uvXXvn']][f % 4]); }, over(px, f) { if (f % 4 === 1 || f % 4 === 2) [[3, 9], [13, 9], [2, 11], [14, 11]].forEach(([x, y]) => { if (px.get(x, y) === '.') px.set(x, y, f % 4 === 1 ? 'x' : 'v'); }); } });

  /* It rattles over the joints of the rails. */
  drawn('mine_cart', 12, 100, function (px, f) {
    const jolt = f === 4 || f === 5 ? -1 : 0, tip = f === 6 ? 1 : 0; px.stamp(1, 13, ['11111111111111', '44444444444444']); for (let x = mod(-f, 6); x < 14; x += 6) px.set(1 + x, 14, 'c').set(2 + x, 14, 'b');
    [[2, 10], [10, 10]].forEach(([x, y]) => px.stamp(x, y, f % 4 < 2 ? ['.12.', '1I43', '24I4', '.34.'] : ['.12.', '14I3', '2I44', '.34.']));
    px.stamp(1, 1 + jolt, ['......34......', '...3434I5345..', '.23I5IJt5II5k.', '2345I5tI5I5Ikk']).stamp(1, 5 + (jolt ? -1 : 0), ['EeeeeeeeeeeeeE', 'dcdddcdddcddcb', '.dcddcdddcdcb.', '.cbbcbbbcbbcb.', '..bbbbbbbbbb..']); if (tip) px.set(4, 1, '4').set(5, 1, '5').set(10, 1, '3');
  });

  /* Up and down, and it gives water. */
  drawn('mine_pump', 12, 120, function (px, f) {
    const k = [0, 1, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0][f], flows = f > 1 && f < 9; px.stamp(1, 7, ['..xvvt........', '..XvvtJJJ.....', '..xvvtttWJ....', '..xvvt...t....', '..xvvt........', '.xXvvut.......', '.tttttWOnonno.', '..mnnoooonnnm.']);
    if (k === 0) px.stamp(4, 1, ['......eee', '...eeeddc', 'eeedcc...', 'dcc......', '.4.......', '.3.......']); if (k === 1) px.stamp(4, 2, ['.....eeee', 'eeeeeddcc', 'dccccc...', '.4.......', '.3.......']); if (k === 2) px.stamp(4, 2, ['eee......', 'dcceeee..', '..cddcceee', '.4....ccc', '.3.......']);
    if (flows) for (let y = 11; y < 14; y++) { px.set(10, y, mod(y - f, 3) ? 'o' : 'w').set(11, y, mod(y - f, 3) === 1 ? 'O' : 'n'); } else px.set(10, 11, f % 3 ? '.' : 'o'); if (flows) px.set(8 + f % 3, 13, 'w').set(12 + (f % 2), 12, 'O').set(9, 14, f % 2 ? 'O' : 'n');
  });

  /* The spark runs along the cord, and then one had better be far away. */
  drawn('blasting', 22, 100, function (px, f) {
    const left = f < 11 ? 5 - Math.floor(f / 2) : f < 15 ? 0 : 5, boom = f > 10 && f < 15, r = ['.....11.......', '..w11d1223....', '.w112k22334...', '.1122k233344..', '11222233I3445.', '122I2333I34445', '23I233334I4455', '.444444555555.']; px.stamp(1, 7 - (f === 12 ? 1 : 0), r); if (boom) px.set(6, 9, 'X').set(6, 10, 'X').set(7, 11, 'x').set(8, 11, 'x').set(9, 12, 'v').set(4, 12, 'v').set(5, 11, 'x').set(10, 13, 'u').set(3, 13, 'u');
    [[6, 7], [7, 6], [7, 5], [8, 4], [9, 3]].slice(0, left).forEach(([x, y]) => px.set(x, y, 'd'));
  }, function (px, f) {
    const at = [[10, 2], [10, 2], [9, 3], [9, 3], [8, 4], [8, 4], [7, 5], [7, 5], [7, 6], [6, 7], [6, 7]][f]; if (at && (f > 0 || true)) { const [x, y] = at; px.set(x, y, 'w').set(x - 1, y, 'x').set(x + 1, y, 'x').set(x, y - 1, 'x').set(x, y + 1, 'x'); (f % 2 ? [[-2, -1], [1, -2], [2, 1]] : [[2, -1], [-1, -2], [1, 2], [-2, 1]]).forEach(([u, v]) => px.set(x + u, y + v, f % 3 ? 'v' : 'u')); return; }
    const t = f - 11; if (t < 0 || t > 6) return; if (t < 3) { [[6, 6], [5, 5], [7, 5], [6, 4], [4, 6], [8, 6]].forEach(([x, y], i) => px.set(x, y - (t > 1 ? 1 : 0), i ? (t ? 'v' : 'x') : 'w')); } const c = t < 4 ? '1' : '2'; [[6, 5, 0], [4, 4, 1], [8, 4, 1], [6, 2, 2], [9, 3, 3], [3, 3, 3]].forEach(([x, y, late]) => { if (t >= 2 + late * 0.6) px.set(x, y - Math.floor(t / 2) + 1, c).set(x + 1, y - Math.floor(t / 2) + 1, '2').set(x, y - Math.floor(t / 2), 'w'); }); [[2, 6], [11, 5], [13, 7]].forEach(([x, y]) => px.set(x + (x > 6 ? t : -t), y - 2 + Math.floor(t * t * 0.4), '4'));
  });

  /* They have struck it. */
  G.defIcon('oil_well', art(`
    ..............
    ..............
    .....2332.....
    .....d34c.....
    ....dc34cb....
    ....d.34.b....
    ....d.34.b....
    ...dc.34.cb...
    ...d..34..b...
    ...d..34..b...
    ..dc..34..cb..
    ..d...34...b..
    .eeeeeeeeeeec.
    kaIkzkkkFkIakk`), { n: 16, ms: 110, over(px, f) {
    [[6, 6, 9, 8], [9, 6, 6, 8], [5, 9, 7, 11], [10, 9, 9, 11], [4, 12, 6, 10], [11, 12, 9, 10]].forEach(([a, b, c, d], i) => { if (px.get(a, b) === '.' || i < 2) px.line(a, b, c, d, i % 2 ? 'b' : 'c'); }); px.rect(7, 4, 1, 9, '3').rect(8, 4, 1, 9, '4');
    if (f > 2 && f < 14) { const h = f < 5 ? 1 : 0; px.set(7, 2, 'I').set(8, 2, 'k').set(7, 1 + h, 'I').set(8, 1 + h, 'k'); [[-1, 0], [2, 1], [-2, 3], [3, 4], [-1, 6], [2, 6], [-3, 7], [4, 8]].forEach(([u, late], i) => { const t = mod(f - 3 - late, 9), x = 7 + u + Math.sign(u) * Math.floor(t / 2), y = 1 + Math.floor(t * t * 0.22) - (t === 1 ? 1 : 0); if (f - 3 >= late && t < 8) px.set(x, y, 'Ik5'[(i + t) % 3]); }); } px.set(5 + mod(f >> 1, 4), 14, 'z').set(10 + mod(f >> 1, 3), 14, 'F'); } });

  /* It hammers, and one's teeth rattle. */
  drawn('rock_drill', 16, 90, function (px, f) {
    const on = f > 1 && f < 11, k = on ? f % 2 : 0; px.stamp(1, 11, ['..11..34.112..', '.1122k24k2234.', '122233kk334455', '.444445554455.']); px.stamp(1, 1 + k, ['.222......222.', '.4443xxvv3444.', '....2xXvvt....', '....2xxvvt....', '....2xxvvt....', '....4vvttt....', '.....2334.....', '.....2334.....', '......34......', '......24......'].slice(0, 10)); if (k) px.set(7, 12, '2').set(8, 12, '4');
  }, function (px, f) { if (f < 2 || f > 13) return; [[5, 11, -1, 0], [10, 11, 1, 1], [4, 12, -1, 3], [11, 12, 1, 4], [6, 10, -1, 5], [9, 10, 1, 2]].forEach(([x, y, by, late], i) => { const t = mod(f - 2 - late, 6); if (f - 2 >= late && t < 4) px.set(x + by * t, y - (t < 2 ? t * 2 : 4 - t), i % 2 ? '2' : 'Q'); }); });

  G.defIcon('salt', art(`
    ..............
    ......wwwwww..
    .....wwwwwwBA.
    ....BBBBBBBAAz
    ....w1111BBAAz
    ....111B1BBAAz
    ....1111BBBAAz
    .wwwwwwBBBBAz.
    wwwwwwBwwwwwz.
    BBBBBBAwwwwBAz
    w1111BABBBBAAz
    111B1BAw11BAAz
    B1BBBBA1BBBAz.
    .AAAAA.AAAAz..`), film.twinkle([[5, 4, 1], [13, 3, 5], [2, 8, 9]], { n: 15, ms: 120 }));

  /* It takes fire, facet by facet. */
  G.defIcon('gem', art(`
    ..............
    ..............
    ...wBBBAAAA...
    ..wBwBAAAzzz..
    .wBwBBAAzzAzz.
    BBBBBBAAAzzzzy
    BwBBBBAAzzzzyy
    .BwBBBAAzzzyy.
    ..BBBBAAzzyy..
    ...BBBAAzyy...
    ....BBAzyy....
    .....BAzy.....
    ......zy......
    ..............`), { n: 14, ms: 120, over(px, f) { const lit = { y: 'z', z: 'A', A: 'B', B: 'w' }, area = [null, (x, y) => y < 6 && x < 5, (x, y) => y > 5 && x < 5, (x, y) => x > 4 && x < 7 && y > 4, (x, y) => x > 6 && x < 9, (x, y) => x > 8 && x < 12 && y > 5, (x, y) => x > 8 && y < 6, (x, y) => x > 11 && y > 4][f]; if (area) for (let y = 3; y < 14; y++) for (let x = 1; x < 15; x++) if (area(x, y) && lit[px.get(x, y)] && !(px.get(x, y) === 'z' && px.get(x + 1, y + 1) === 'k')) px.set(x, y, lit[px.get(x, y)]); if (f > 7 && f < 11) px.star(3, 5, f - 7); } });

  G.defIcon('ring', art(`
    .....wOoo.....
    ....wOoonn....
    ....OoonnmX...
    .....onnmX....
    ....XxvvtX....
    ...XxxvvvvtX..
    ..XxX....vut..
    .Xxv......vut.
    .Xxv......vut.
    .Xxv......uut.
    .xvv......utt.
    ..xvv....uut..
    ...xvvuuuut...
    ....tuuutt....`), { n: 16, ms: 120, over(px, f) { const w = [[4, 8], [3, 9], [3, 10], [3, 11], [4, 12], [5, 13], [7, 13]][f - 6]; if (f > 0 && f < 4) px.star(5, 2, f); if (w) px.set(w[0], w[1], 'w').set(w[0], w[1] - 1, 'X'); } });

  /* The same, with a stone of another color that catches the light when it is turned. */
  G.defIcon('gem_ring', art(`
    ....wBBAA.....
    ...wBBAAzz....
    ...BBwAAzy....
    ....BAAzy.X...
    .....Azy.X....
    ....XxvvtX....
    ...XxvvvvtX...
    ..XxX....vut..
    ..Xv......vu..
    ..Xv......vu..
    ..xv......ut..
    ..xvv....uut..
    ...xvvuuuut...
    ....tuuutt....`), { n: 16, ms: 120, film(px, f) { const k = [0, 0, 1, 1, 2, 2, 2, 3, 3, 0, 0, 0, 0, 0, 0, 0][f]; if (k) px.stamp(4, 1, [['.BBwAz.', 'BBwAAzy', 'BBwAAzy', '.BBAzy.'], ['.BAAwz.', 'BBAAwzy', 'BAAAwzy', '.BAAzy.'], ['.wBAAz.', 'BwBAAzy', 'BwBAAzy', '.wBAzy.']][k - 1]); }, over(px, f) { if (f > 8 && f < 12) px.star(4, 2, f - 8); } });

  /* Grain by grain it is put away for the winter. */
  G.defIcon('salted_fish', art(`
    ..............
    .......nn.....
    ....1onnnm..n.
    ..1oonnnnnmnm.
    .1kwonnonnnm..
    O1w1onnnnmmnm.
    OO1oonnonm..nm
    .wO11onnm....m
    w.wwOO1ww..w..
    .w.wwwwwwww.w.
    UwwUwwwUwwUwwU
    wUwwUwwUwUwwUB
    UwUBwUBwUBwUBA
    .AAAAAAAAAAAA.`), { n: 14, ms: 110, film(px, f) { [[5, 5], [7, 4], [9, 4], [8, 5], [10, 6]].forEach(([x, y], i) => { if (f > 4 + i && f < 13) px.set(x, y, 'w'); }); }, over(px, f) { [[5, 5, 1], [7, 4, 2], [9, 4, 3], [8, 5, 4], [10, 6, 5]].forEach(([x, y, at]) => { const t = f - at; if (t >= 0 && t < 4) px.set(x, Math.round(y * t / 4), 'w'); }); } });

  G.defIcon('salted_meat', art(`
    .......ede....
    ......e...d...
    .......edd....
    ......wUY.....
    ......UYY.....
    .....tJtW.....
    ....wJtwWW....
    ...tJttttWW...
    ..SSSStwtWWV..
    .SrrrrSSttWV..
    .SrswrrrStwWV.
    .SrrrrrqrSWWV.
    ..SSrrqqrSwV..
    ....SSSSSVV...`), film.swing(4, 2.2, { n: 16, ms: 130 }));

  /* The pick goes in. */
  const HILL = art(`
    ..............
    ..............
    ..............
    ..............
    ..............
    ..............
    .......iih....
    ......ihhhhg..
    ....iihhhhhhg.
    ...ih34444hhgg
    ..ihh3aaaa4hgg
    .ihhg3aaaa4hgg
    ihhgg3aaaa4ggf
    hhggf3aaaa4gff`), PICK = ['.....www11....', '...w1122234...', '..w1...dcb34..', '......dcb.234.', '.....dcb...34.', '....dcb.....4.', '...dcb........', '..dcb.........', '.dcb..........', '.cb...........'];
  drawn('ui_dig', 16, 110, function (px, f) { const k = [0, 0, 0, -1, -1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0][f]; px.stamp(0, 0, HILL).contour(); const p = new G.Px(16, 16).stamp(1 - Math.max(0, k), 1 + k + (k < 0 ? 1 : 0), PICK); if (k < 0) p.shift(1, 0); px.blit(p.contour(), 0, 0); }, function (px, f) { [[[3, 5, 'x'], [2, 6, 'X'], [4, 6, 'v']], [[1, 5, 'v'], [4, 8, '3'], [2, 8, 'u']], [[1, 9, '3'], [5, 10, '4']], [[0, 12, '4']]].forEach((l, i) => { if (f === 6 + i) l.forEach(q => px.set(q[0], q[1], q[2])); }); });
})();
