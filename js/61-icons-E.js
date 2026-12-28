/* Item pictures, group E: art, play, memory and learning (music, games, marks, maps, books and the places for them). How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const F = G._.film, TAU = Math.PI * 2, SWAY = [0, 0, 1, 1, 1, 0, 0, -1, -1, 0, 0, 0];
  /* The outermost pixels belong to the line around the picture. */
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  /* A picture that is drawn anew for every moment: draw(px, f), and f 0 is the still one. */
  const live = (id, n, ms, draw, over) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; }, over });
  /* Leans over: by pixels to the right at the top, while one side of it sinks and the other one rises. */
  function lean(px, by, foot) {
    const a = new G.Px(16, 16), b = new G.Px(16, 16); let x, y, c;
    for (y = 0; y < 16; y++) for (x = 0; x < 16; x++) if ((c = px.get(x, y)) !== '.') a.set(x + Math.round(by * (foot - y) / foot * 0.75), y, c);
    for (y = 0; y < 16; y++) for (x = 0; x < 16; x++) if ((c = a.get(x, y)) !== '.') b.set(x, y + Math.round(by * (x - 7.5) / 9), c);
    px.d = b.d; return px;
  }

  /* ---- shells on a cord; they swing after each other */
  const CORD = [
    '................',
    '.....eeeedd.....',
    '...ee......dd...',
    '..e..........c..',
    '..e..........c..',
    '..E..........e..',
    '..e..........c..',
    '...e........c...',
    '....e......c....',
    '.....ee..dd.....'
  ], COWRIE = ['.wE.', 'wVEE', 'wEVe', 'wVEe', '.Ed.'], SCALLOP = ['...Ed...', '..wSss..', '.wsSsSr.', 'wSsSrSsr', 'wSsSrSsr', '.S.S.s..'];
  live('shell_necklace', 12, 140, (px, f) => px.stamp(0, 0, CORD).stamp(2 + SWAY[f], 6, COWRIE).stamp(10 + SWAY[(f + 11) % 12], 6, COWRIE).stamp(4 + SWAY[(f + 10) % 12], 9, SCALLOP));

  /* ---- a hand and a deer on a boulder; when the light of a torch wanders over it, the deer runs */
  const ROCK = [
    '................',
    '......11111.....',
    '....111111122...',
    '..111111111222..',
    '.11111111112223.',
    '.11111111112223.',
    '.11111111122233.',
    '.11111111122233.',
    '.21111111222233.',
    '.21111112222334.',
    '.22111222223334.',
    '.32222222333344.',
    '..333333334445..',
    '...4444445555...'
  ], DEER = ['.W.W..', '..WW..', '.WWW..', '...WWW', '...WWW'], LEGS = [['...W.W', '...W.W'], ['..W..W', '.W....'], ['....W.', '...W.W']], HAND = ['....r..', '..r.r.r', '..r.r.r', '..rrrrr', 'rrrrrr.', '.rrrrr.', '..rrr..'];
  live('painted_rock', 14, 130, function (px, f) {
    px.stamp(0, 0, ROCK).stamp(1, 4, DEER).stamp(1, 9, LEGS[f > 1 && f < 8 ? 1 + f % 2 : 0]).stamp(7, 4, HAND); if (!f) return px;
    const cx = f - 0.5, cy = 6.5; for (let y = 1; y < 14; y++) for (let x = 1; x < 15; x++) if (Math.hypot(x - cx, (y - cy) * 0.8) < 3.4) px.lit(x, y, 1, 1, 1);
    return px;
  });

  /* ---- the holes breathe one after the other */
  G.defIcon('bone_flute', [
    '................',
    '............ww..',
    '...........wEEe.',
    '..........wEEEd.',
    '.........wkEEd..',
    '........wEEEd...',
    '.......wkEEd....',
    '......wEEEd.....',
    '.....wkEEd......',
    '....wEEEd.......',
    '...rrEEd........',
    '..wqrqd.........',
    '.wEEqr..........',
    '.wEEd...........',
    '..ed............',
    '................'
  ], { n: 14, ms: 120, over(px, f) {
    [[10, 4], [8, 6], [6, 8]].forEach(([x, y], i) => { const t = f - 1 - i * 3; if (t < 0 || t > 4) return; px.set(x - 1 - t, y - 1 - (t >> 1), t > 3 ? '2' : 'w'); if (t > 0 && t < 4) px.set(x - t, y - 1 - (t >> 1) + (t === 2 ? 1 : 0), 'O'); });
  } });

  /* ---- a horse on rockers */
  const HORSE = [
    '................',
    '....ed..........',
    '...eEdb.........',
    '..eEdddb........',
    '..eEkddcb.......',
    '.eEdddecb....b..',
    '..dc.deecb..bcb.',
    '.....deedddddcb.',
    '.....deerrrqddb.',
    '.....cderrqdcdb.',
    '.....cdccqccdcb.',
    '.....cd....dcb..',
    '.e...cb....cb.d.',
    '.dddddddddddddc.',
    '....cccccccb....',
    '................'
  ];
  live('toy', 12, 120, (px, f) => lean(px.stamp(0, 0, HORSE), [0, -1, -1, -1, 0, 0.6, 1, 0.6, 0, -0.6, 0, 0][f], 14));

  /* ---- a stick comes down twice, and rings run over the hide */
  const DRUM = [
    '................',
    '................',
    '................',
    '....eEEEEEEe....',
    '..eEUUUUUUUUEe..',
    '.eEUUUUUUUUUUEd.',
    '.deEUUUUUUUUEdc.',
    '.EddeEEEEEEedcE.',
    '.tEtddddddddWEV.',
    '.JEttWEEWWWWWEV.',
    '.JtEtEWWEWWWEVV.',
    '.JtEtEWWEWWWEVV.',
    '.dttEWWWWEWEVVb.',
    '..ddddddccccbb..',
    '....VVVVVVVV....',
    '................'
  ];
  live('drum', 14, 100, function (px, f) {
    const up = [1, 1, 0, 1, 2, 1, 0, 1, 2, 2, 2, 1, 1, 1][f], t = f > 2 && f < 6 ? f - 3 : f > 6 && f < 11 ? f - 7 : -1; px.stamp(0, 0, DRUM);
    if (t >= 0) for (let y = 3; y < 8; y++) for (let x = 1; x < 15; x++) { const d = Math.hypot(x - 7, (y - 5) * 2.6); if ('UEe'.includes(px.get(x, y)) && Math.abs(d - 1.6 - t * 2) < 0.9) px.set(x, y, 'e'); }
    return px.stamp(6, 3 - up, ['......dc', '.....dc.', '.wU.dc..', 'wwUZb...', 'UUZ.....']);
  });

  /* ---- three seats around a fire */
  G.defIcon('story_circle', [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '.eEEd......eEEd.',
    '.EddEc....eEddE.',
    '.eEEdb....dEEdc.',
    '.cdccb....cdccb.',
    '..bbb.3223.bbb..',
    '..eEEeedddddddc.',
    '.eEddEddcddcdcb.',
    '.eEEdEcdccdccba.',
    '..dEEccbbbbbbb..',
    '................'
  ], { n: 8, ms: 120, over(px, f) { px.fire(4, 10, 8, 9, f, 8, 5); if (f % 4 < 2) px.set(4, 8, 'x').set(11, 8, 'J'); else px.set(8, 11, 'x'); } });

  /* ---- every day a notch: they are counted, one after the other */
  G.defIcon('tally_stick', [
    '................',
    '................',
    '................',
    '..ww........wE..',
    '.wwwE......wEEe.',
    '.wEEEwwwwwwEEEe.',
    '..EEVEVEVEVEEd..',
    '..EEVEVEVEVEEd..',
    '..EEEEVEEEVEed..',
    '..eEeeeeeeeeed..',
    '.wEEE......eEEd.',
    '.EEEd......EEed.',
    '..ed........dd..',
    '................',
    '................',
    '................'
  ], { n: 14, ms: 130, film(px, f) { const k = (f >> 1) - 1; if (k < 0 || k > 3) return; px.rect(4 + k * 2, 6, 1, k % 2 ? 3 : 2, 'r').set(4 + k * 2, 5, 'X'); } });

  /* ---- the sun comes up behind the gate and goes on behind the lintel */
  G.defIcon('standing_stones', [
    '................',
    '.11112111122....',
    '.12222222233....',
    '.23333333344....',
    '..122...223.....',
    '..122...223.....',
    '..123...224.11..',
    '..122...223.123.',
    '..122...223.223.',
    '..223...233.224.',
    '..122...223.223.',
    '..123...224.234.',
    '..223i..234.334.',
    '.hihhihhhihhihh.',
    '..gghhghhhhggg..',
    '................'
  ], { n: 16, ms: 140, over(px, f) { if (f > 12) return; const cy = 14 - f * 0.9; for (let y = 4; y < 13; y++) for (let x = 5; x < 8; x++) if (px.get(x, y) === '.' || 'k5I4K'.includes(px.get(x, y)) && x > 4 && x < 8) { const d = Math.hypot(x - 6, y - cy); if (d < 2.3) px.set(x, y, d < 1.2 ? 'w' : d < 1.8 ? 'x' : 'v'); } } });

  /* ---- a stone for somebody, and flowers that nod */
  const STONE = [
    '................',
    '.....1111.......',
    '...11122223.....',
    '..1112222233....',
    '..1124442233....',
    '..1142224234....',
    '..1142424234....',
    '..1142442234....',
    '..1224222334....',
    '..1222222334....',
    '..2222223334....',
    '..2222233344....',
    '.hi2hh3ih34hih..',
    '..ghhihghhhghh..'
  ];
  live('memorial', 14, 140, function (px, f) {
    const a = [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0][f], b = [0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0][f];
    px.stamp(0, 0, STONE).set(3, 12, 'h').set(3, 11, 'h').set(12, 12, 'h').set(12, 11, 'g').set(12, 10, 'h').set(7, 12, 'h');
    return px.stamp(1 + a, 9, ['.C.', 'CxC', '.B.']).stamp(11 + b, 7, ['.w.', 'wxw', '.w.']).stamp(6 + a, 10, ['.r.', 'rvr', '.r.']);
  });

  /* ---- strings that tremble, from the low one to the high one */
  G.defIcon('lyre', [
    '................',
    '...ed.....dc....',
    '.eeeeddddddddb..',
    '..edbbbbbbbdc...',
    '.ed.........dc..',
    '.ed.........cb..',
    '.ed.........cb..',
    '..ed.......cb...',
    '...ed.....cb....',
    '...eJJJJJJtb....',
    '..JJtWtWtWttW...',
    '.JJttWtWtWttWW..',
    '.JttcccccccWWV..',
    '..tttWtWtWWWV...',
    '....WWVVVVV.....',
    '................'
  ], { n: 14, ms: 100, over(px, f) { for (let k = 0; k < 3; k++) { const t = f - 1 - k * 3, on = f > 0 && t >= 0 && t < 3; for (let y = 3; y < 12; y++) px.set(5 + k * 2 + (on && t < 2 && y > 3 && y < 9 && (y + t) % 2 ? 1 : 0), y, on ? 'w' : y > 8 ? 'E' : k < 1 ? 'x' : 'X'); } } });

  /* ---- a move, and the answer */
  const FIELD = [
    '................',
    '................',
    '................',
    '..eeeeeeeeeeed..',
    '.eEEEVVVEEEVVVc.',
    '.eEEEVVVEEEVVVc.',
    '.eVVVEEEVVVEEEc.',
    '.eVVVEEEVVVEEEc.',
    '.eEEEVVVEEEVVVc.',
    '.eEEEVVVEEEVVVc.',
    '.eVVVEEEVVVEEEc.',
    '.eVVVEEEVVVEEEc.',
    '.dddddddddddddb.',
    '.cccccccccccbba.',
    '..bbbbbbbbbbba..',
    '................'
  ];
  live('board_game', 16, 110, function (px, f) {
    const hop = (t, a, b) => [a[0] + (b[0] - a[0]) * t / 3, a[1] + (b[1] - a[1]) * t / 3 - [0, 2, 2, 0][t]], A = [2, 8], B = [5, 6], C = [11, 2], D = [8, 4], p = f < 2 ? A : f < 5 ? hop(f - 1, A, B) : f < 11 ? B : f < 13 ? hop(f - 10, B, A) : A, q = f < 6 ? C : f < 9 ? hop(f - 5, C, D) : f < 13 ? D : f < 15 ? hop(f - 12, D, C) : C;
    return px.stamp(0, 0, FIELD).stamp(Math.round(q[0]), Math.round(q[1]), ['.o.', 'onn', 'onm', 'nml']).stamp(Math.round(p[0]), Math.round(p[1]), ['.S.', 'srr', 'srq', 'rqp']);
  });

  /* ---- wet clay and a reed that writes its line and smooths it again */
  const TABLET = [
    '................',
    '..JJJJJJJJJt....',
    '.JtttttttttttW..',
    '.JtVVtVVtVVttWV.',
    '.JttVtVttttVtWV.',
    '.JtttttttttttWV.',
    '.JtVVtVtVVtVtWV.',
    '.JtVttVVtVtVtWV.',
    '.JtttttttttttWV.',
    '.JtttttttttttWV.',
    '.JtttttttttttWV.',
    '.JtttttttttttWV.',
    '.tWWWWWWWWWWWVV.',
    '..VVVVVVVVVVVV..',
    '................',
    '................'
  ];
  live('writing', 16, 120, function (px, f) {
    const n = [2, 2, 2, 3, 3, 4, 4, 4, 4, 4, 3, 2, 1, 0, 1, 2][f], x = [6, 6, 7, 6, 9, 8, 11, 11, 11, 9, 7, 5, 3, 2, 3, 5][f], up = [0, 1, 1, 0, 1, 0, 2, 2, 2, 0, 0, 0, 0, 1, 0, 1][f];
    px.stamp(0, 0, TABLET); for (let i = 0; i < n; i++) px.set(3 + i * 2 + (i >> 1), 9, 'V').set(4 + i * 2 + (i >> 1), 9, 'V').set(3 + i * 2 + (i >> 1) + i % 2, 10, 'V');
    const b = 9 - up; for (let k = 0; k < 8; k++) px.set(x + k, b - k, k < 1 ? 'b' : 'E').set(x + k + 1, b - k, k < 1 ? 'c' : 'd'); return px;
  });

  /* ---- a way is found: dot by dot to the red mark */
  const WAY = [[4, 5], [5, 7], [6, 9], [8, 11], [10, 11]];
  G.defIcon('hide_map', [
    '................',
    '.ed.........eed.',
    '.eEEEEEEEEnnEed.',
    '..EEEhEEEnnEEd..',
    '..EEhghEnnEEEd..',
    '..EhghghEnmEEd..',
    '..EEEbEEEnnEEd..',
    '..EEEEEEEEnmEd..',
    '..EEEhEEEEnmEd..',
    '..EEhghEEnnEEd..',
    '..EEEbEEnnErrE..',
    '.eEEEEEnmEErqEd.',
    '.eEEEEnnEEEEEEd.',
    '.eddeeeedeeeedd.',
    '..dd........dd..',
    '................'
  ], { n: 16, ms: 120, film(px, f) { [[4, 12], [3, 9], [7, 7], [7, 4], [11, 5]].forEach(([x, y], i) => { if (f > i * 2 && f < 12 + (i >> 1)) px.set(x, y, 'V'); }); if (f === 10 || f === 12) px.set(11, 10, 's').set(12, 10, 's').set(11, 11, 's').set(12, 11, 'r'); } });

  /* ---- one of them knows the answer */
  const HALL = [
    '................',
    '....edcedceb....',
    '..edcedcedcedb..',
    '.edcedcedcedceb.',
    '.bccbccbccbccba.',
    '.dZddddddddddYb.',
    '.dUdgggggggfdUb.',
    '.dUdgjjggxxfdUb.',
    '.dUdgjjhgxxfdUb.',
    '.dUdggeggggfdUb.',
    '.dUUUUUUUUUUUUb.',
    '.dUUUUUUUUUUUUb.',
    '.dUUUUUUUUUUUUb.',
    '.cYYYYYYYYYYYYb.',
    '.cQQQQQQQQQQQQb.',
    '................'
  ], CHILD = ['.ab.', 'abba', 'abba', '.78.', 'rrqq'];
  live('school', 14, 130, function (px, f) {
    const up = [0, 0, 0, 1, 2, 3, 2, 3, 3, 2, 1, 0, 0, 0][f], child = (x, y, m) => px.stamp(x, y, CHILD.map(r => r.replace(/[abrq]/g, c => m[c]))); px.stamp(0, 0, HALL);
    child(2, 10, { a: 'd', b: 'c', r: 'r', q: 'q' }); child(6, up > 1 ? 9 : 10, { a: 'K', b: 'k', r: 'n', q: 'm' }); child(10, 10, { a: 't', b: 'v', r: 'F', q: 'D' });
    if (up) px.rect(6, 14, 4, 1, 'n').rect(9, 14 - up * 2, 2, up * 2, 'n').rect(9, 12 - up * 2, 2, 2, '6').set(10, 13 - up * 2, '7'); return px;
  });

  /* ---- a quill that dips */
  const POT = [
    '..454444455.....',
    '.4lllllllll5....',
    '.34444444455....',
    '..344444455.....',
    '.3344444455I....',
    '.34244444455I...',
    '.34444444455I...',
    '..444444455I....',
    '...555555II.....'
  ], QUILL = [
    '..........wwU.',
    '........wwwwE1',
    '......wwwwEw1.',
    '.....wwwwEw11.',
    '.....wwwEw11..',
    '....wwwEww....',
    '....wwEw11....',
    '....1E11......',
    '...e.1........',
    '..d...........',
    '..d...........'
  ];
  live('ink', 14, 130, function (px, f) {
    const up = [0, 0, 1, 1, 1, 1, 1, 0, -1, -1, 0, 0, 0, 0][f]; px.stamp(0, 6, POT).stamp(1, 1 - (up > 0 ? up - 1 : up), QUILL.slice(up > 0 ? 1 : 0)); return px.stamp(0, 7, ['.4l'])
      .stamp(0, 8, POT.slice(2)).set(4, 7, up < 1 ? 'l' : 'd');
  });

  /* ---- three sheets with rough edges; the wind lifts a corner */
  const SHEET = [
    '................',
    '.....wwwwwwwww..',
    '.....wUUUUUUUUZ.',
    '...wwwwwwwwwUUZ.',
    '...wUUUUUUUUZUZ.',
    '...UUUUUUUUUZUZ.',
    '.wwwwwwwwwwUZUZ.',
    '.wwwEwwwwwwUZUZ.',
    '.UwwwwwwEwwUZUZ.',
    '.wwwwwwwwwwUZUY.',
    '.wwEwwwwwwwUZY..',
    '.wwwwwwEwwwUZ...',
    '.Uwwwwwwwwwe....',
    '.wwwwEwwwwwe....',
    '.UwUUwUUwUee....',
    '................'
  ];
  live('paper', 12, 130, function (px, f) {
    const k = [3, 3, 4, 5, 5, 4, 4, 5, 4, 3, 3, 3][f]; px.stamp(0, 0, SHEET);
    for (let y = 6; y < 15; y++) for (let x = 1; x < 12; x++) { const d = x - 11 + y - 14 + k; if (d > 0) px.set(x, y, y < 12 && x > 10 ? 'Z' : '.'); else if (d === 0) px.set(x, y, 'e'); else if (d > -k && x > 11 - k && y > 14 - k) px.set(x, y, d === -1 ? 'E' : 'Y'); }
    return px;
  });

  /* ---- a page is turned */
  G.defIcon('book', [
    '................',
    '................',
    '..EwwwE..EwwwE..',
    '.qwwwwwEEwwwwwq.',
    '.rw44www1woovwq.',
    '.rwwwwww1wohhwq.',
    '.rw444ww1whhiwq.',
    '.rwwwwww1wwwwwq.',
    '.rw44www1w444wq.',
    '.rwwwwww1wwwwwq.',
    '.rw444ww1w44wwq.',
    '.rEwwwEE2EwwwEq.',
    '.qrEEErrrrEEErp.',
    '..qqqqqppqqqqp..',
    '................',
    '................'
  ], { n: 14, ms: 110, film(px, f) { if (f > 8) return; const a = f / 9 * Math.PI, w = Math.cos(a) * 6, up = Math.sin(a) * 2.4, n = Math.max(1, Math.round(Math.abs(w))), old = px.clone(); for (let i = 1; i <= n; i++) { const x = 7.5 + Math.sign(w || 1) * i, y = 3 - Math.round(up * i / n), u = f < 5 ? 8 + Math.round(i / n * 5) : 7 - Math.round(i / n * 5); for (let j = 0; j < 9; j++) { const c = old.get(u, 3 + j); px.set(x, y + j, i === n ? 'E' : j === 8 || c === 'q' || c === 'r' ? 'E' : c === 'w' && f > 4 && f < 8 ? 'U' : c); } } } });

  /* ---- a hall full of books: somebody comes with a lamp and takes one of them out */
  G.defIcon('library', [
    '................',
    '......1ww1......',
    '....11wwww22....',
    '..111w1112w222..',
    '.11111111222223.',
    '.23333333333334.',
    '..w2rnvkkhrqw2..',
    '..12rnvkkhrq13..',
    '..12bbbkkbbb13..',
    '..12vhrkknvh13..',
    '..12vhrkknvh13..',
    '..12bbbkkbbb13..',
    '..12nrhkkrnv13..',
    '..12nrhkkrnv13..',
    '.11111111112222.',
    '................'
  ], { n: 14, ms: 140, film(px, f) { const l = [0, 0, 1, 2, 3, 3, 3, 3, 3, 3, 2, 1, 0, 0][f]; if (l) px.rect(7, 6, 2, 8, 'aVvx'[l]).rect(7, 6, 2, 2, 'kaVv'[l]); if (l > 2) { px.set(6, 7, 'x').set(9, 7, 'i').set(6, 10, 's').set(9, 10, 'o').set(6, 13, 'i').set(9, 13, 's'); if (f > 4 && f < 9) px.set(4, 9, 'a').set(4, 10, 'a').set(f < 6 || f > 7 ? 4 : 5, 10, 'v'); } } });
})();
