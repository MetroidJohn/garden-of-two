/* Garden of Two — the animals that live with people: horse, donkey, cow, sheep, goat, pig, dog and hen, and what they were before (wolf, aurochs, mouflon, the first horses).
   Everyone of them has a mother and a father, so no two need look alike. A picture is put together from small templates whose letters say what a pixel is, not which color it has:
     1 2 3 4 the coat from light to deep (a 2 finds its own light and shade)   p the belly   y Y a white mark on the face, if there is one   A B where a halter runs
     M N O mane and tail   z Z muzzle   n nostril   e eye   g the glint in it   i inside of an ear   q Q horn   h H hoof   u U udder   w W V wool
   js/29-herds.js says who they are (G.S.beasts, G.coatOf), js/79-herds-view.js puts them into the picture. Each picture is made once and kept. */
(function () {
  'use strict';
  var hash = G.hash;

  /* ================================================================ coats
     Four tones each: light, plain, shade, deep. */
  var RAMP = {
    brown: 'dcba', dark: 'cbaK', black: '45Kk', white: 'wwEe', snow: 'ww12', cream: 'wEed', sand: 'Eedc', tan: 'edcb', gold: 'Eedc', red: 'dtba', copper: 'utba', gray: '1234', slate: '2345', silver: 'w123', pink: 'ESsr',
    rust: 'utba', mouse: '2345', ash: '1234', fawn: 'edcb', smoke: '345K', blond: 'wEed', chestnut: 'dtba', bay: 'dcba', dun: 'edcb', roan: 'Sstb', grey: '1234', ginger: 'uutb', buff: 'xvud', yellow: 'XExv'
  };
  var UP = { k: 'K', K: '5', 5: '4', 4: '3', 3: '2', 2: '1', 1: 'w', a: 'b', b: 'c', c: 'd', d: 'e', e: 'E', E: 'w', t: 'u', u: 'v', v: 'x', x: 'X', s: 'S', S: 'E', p: 'q', q: 'r', r: 's' };
  var DOWN = { w: 'E', X: 'x', E: 'e', e: 'd', d: 'c', c: 'b', b: 'a', a: 'K', K: 'k', 1: '2', 2: '3', 3: '4', 4: '5', 5: 'K', u: 't', t: 'b', v: 'u', x: 'v', S: 's', s: 't', r: 'q', q: 'p' };
  /* A coat may be named by a word, by one or two letters of the palette, by four, or by its number among those of its kind. */
  function ramp(k, c, other) {
    var l = COATS[k] || COATS.cow, w;
    if (typeof c === 'number' && l.length) return RAMP[l[Math.abs(Math.floor(c)) % l.length][0]];
    if (typeof c === 'string') {
      w = c.toLowerCase(); if (RAMP[w]) return RAMP[w];
      if (/^[A-Za-z0-9]{4}$/.test(c) && G.PAL[c[0]] && G.PAL[c[1]] && G.PAL[c[2]] && G.PAL[c[3]]) return c;
      if (c.length <= 2 && G.PAL[c[0]]) return (UP[c[0]] || 'w') + c[0] + (c[1] && G.PAL[c[1]] ? c[1] : DOWN[c[0]] || 'k') + (DOWN[c[1] || DOWN[c[0]]] || 'k');
    }
    return other || RAMP.brown;
  }
  /* What each kind comes in: [coat, spots, mane]. The first is what it wore in the wild. */
  var COATS = {
    horse: [['tan', 'wild', 'dark'], ['brown', 'blaze', 'black'], ['black', 'star', 'black'], ['white', '', 'white'], ['chestnut', 'blaze', 'red'], ['sand', '', 'white'], ['gray', 'dapple', 'smoke'], ['brown', 'patches', 'dark'], ['black', 'patches', 'black']],
    donkey: [['slate', 'wild', 'dark'], ['brown', 'wild', 'dark'], ['black', 'wild', 'black'], ['white', '', 'white'], ['gray', 'patches', 'dark']],
    cow: [['dark', 'wild', 'dark'], ['red', '', 'red'], ['white', 'patches', 'black'], ['brown', 'face', 'white'], ['sand', '', 'white'], ['black', 'belt', 'white'], ['gray', '', 'gray'], ['red', 'patches', 'white']],
    sheep: [['brown', 'wild', 'dark'], ['white', '', 'white'], ['white', 'face', 'black'], ['black', '', 'black'], ['gray', 'face', 'black'], ['white', 'patches', 'brown'], ['sand', '', 'white']],
    goat: [['tan', 'wild', 'dark'], ['white', 'patches', 'brown'], ['white', '', 'white'], ['black', 'blaze', 'white'], ['brown', 'belt', 'white'], ['gray', 'wild', 'black'], ['red', 'patches', 'white']],
    pig: [['dark', 'wild', 'dark'], ['pink', '', 'pink'], ['black', 'belt', 'pink'], ['pink', 'patches', 'black'], ['red', '', 'red'], ['tan', 'speckle', 'black']],
    dog: [['tan', 'wild', 'white'], ['black', 'mask', 'tan'], ['white', 'patches', 'brown'], ['gray', 'wild', 'white'], ['red', 'blaze', 'white'], ['white', 'patches', 'black'], ['brown', '', 'brown'], ['sand', '', 'sand']],
    wolf: [['gray', 'wild', 'smoke'], ['smoke', 'wild', 'black'], ['white', '', 'gray'], ['tan', 'wild', 'dark']],
    hen: [['copper', 'wild', 'dark'], ['white', '', 'white'], ['black', '', 'black'], ['buff', '', 'dark'], ['gray', 'speckle', 'black'], ['brown', 'speckle', 'dark'], ['white', 'collar', 'black']]
  };
  COATS.aurochs = [['dark', 'wild', 'dark'], ['black', 'wild', 'black'], ['brown', 'wild', 'dark'], ['red', 'wild', 'dark']];

  /* ================================================================ templates
     part(x, y, rows): where its corner lies on the sheet of its kind. */
  function part(x, y, text) { return { x: x, y: y, rows: text.trim().split(/\s+/) }; }

  var KIND = { hen: {} };

  /* ---- horse: a long face, a mane, a tail, and legs for running ---- */
  KIND.horse = {
    w: 48, h: 38, foot: 35, mid: 24, front: [18, 14], hind: [32, 28], legY: 27, len: 9, legW: 2, thigh: 1, hoof: 1, tie: [9, 15], seat: [27, 18],
    torso: part(12, 18, `
      ....2222..........22222.
      ...222222......22222222.
      ..2222222222222222222222
      .22222222222222222222222
      222222222222222222222222
      222222222222222222222222
      222222222222222232222222
      .22222222222222232222222
      .2222222222222223222222.
      ..222222222222..3222222.
      ...2222.pppp...222222...`),
    neck: part(12, 9, `
      ...222222...
      ...2222222..
      ....222222..
      ....2222222.
      ....2222222.
      ....22222222
      ...222222222
      ...222222222
      ..2222222222
      .22222222222
      .22222222222
      222222222222
      222222222222
      222222222222
      .22222222222
      ..2222222222`),
    head: part(4, 4, `
      .........3..2..
      ........33.22..
      ........33222..
      .......2222222.
      ......2y222222.
      .....2y2e22222.
      ....2yy22222A3.
      ...22y22222A33.
      ..2A22222233A..
      .2zA222223.....
      zzzAA223.......
      znzz333........
      zzzz...........
      .zZ............`),
    mane: part(11, 3, `
      ......M........
      ....MMMNN......
      ...MMMNMMN.....
      ...M..MMMNN....
      ......MMMNNN...
      ......MMMMNN...
      .......MMMNNN..
      .......MMMMNN..
      ........MMMNNN.
      ........MMMNNN.
      ........MMMMNN.
      .........MMMNNN
      .........MMMNN.
      ..........MMNN.
      ..........MMN..
      ...........N...`),
    brush: part(12, 3, `
      ..MM.......
      .MMMM......
      ...MMN.....
      .....MMN...
      ......MN...
      ......MMN..
      .......MN..
      .......MMN.
      ........MN.
      ........MN.
      ........MMN
      .........MN
      .........MN`),
    low: { neck: part(8, 19, `
      ......222222
      ....22222222
      ...222222222
      ..2222222222
      .22222222222
      .2222222222.
      .222222222..
      .2222222....
      .22222......`),
      head: part(3, 23, `
      ......3.2..
      .....33.22.
      .....32222.
      ....222222.
      ...2y2e222.
      ...2y2222A.
      ..2yy222A..
      ..2222A33..
      ..2AA233...
      .zzA23.....
      .znzz......
      .zzzz......
      ..zZ.......`),
      mane: part(9, 18, `
      .........MMMN
      .......MMMMNN
      .....MMMMNNN.
      ...MMMMNNN...
      ..MMMNN......
      .MMNN........
      .M...........`), tie: [6, 32] },
    fore: { neck: part(9, 13, `
      ......222.......
      ....222222......
      ...22222222.....
      ...222222222....
      ...222222222222.
      ...2222222222222
      ...2222222222222
      ....222222222222
      .....22222222222`),
      head: part(1, 7, `
      ..........3.2..
      .........33.22.
      .........33222.
      .......2222222.
      .....2y2222222.
      ...22y22e22222.
      .22yy2222222A3.
      zzA222222222A..
      znA2222223333..
      zzzA333333.....
      .zZZ...........`),
      mane: part(12, 6, `
      ..MMM.........
      .MMMMMMN......
      ...MMMMMMNN...
      ....MMMMMMMNN.
      ....MMMMNN..N.
      .....MMMMMNN..
      ......MMMMMMNN
      ........MMMMN.
      ..........MMMN
      ............MM`), tie: [5, 16] },
    tail: part(34, 18, `
      MMM.....
      .MMMN...
      ...MMN..
      ...MMNN.
      ...MMNN.
      ...MMMNN
      ...MMMNN
      ...MMMNN
      ...MMNN.
      ...MMNN.
      ....MN..
      ....MN..
      ....N...`),
    swish: part(34, 18, `
      MMM.......
      .MMMN.....
      ...MMMN...
      ....MMMN..
      .....MMMN.
      .....MMMNN
      ......MMNN
      ......MMNN
      .......MN.
      .......N..`),
    fly: part(34, 17, `
      ....MMMM....
      .MMMMMMMNN..
      MMMMMMMNNNN.
      .MMM..MMNNNN
      ......MMMNN.
      ........MN..`)
  };
  KIND.horse.young = {                                                       // all legs, and a tail like a brush
    w: 38, h: 32, foot: 29, mid: 18, front: [16, 13], hind: [24, 21], legY: 20, len: 10, legW: 2, thigh: 1, hoof: 0, tie: [9, 13], seat: null, big: true,
    torso: part(12, 14, `
      .222222222222.
      22222222222222
      22222222222222
      22222222222222
      22222222222222
      .222222222222.
      ..222pppp2222.
      ...22....222..`),
    neck: part(11, 9, `
      ...22222.
      ..222222.
      ..222222.
      ..222222.
      ..2222222
      ..2222222
      .22222222`),
    head: part(5, 3, `
      .......3..2..
      ......33.22..
      ......332222.
      .....22222222
      ....y22222222
      ...yy2eg22222
      ..yy22ee2222.
      .2yy22222223.
      zzzz222A233..
      znzzA2A33....
      .zzZ.........`),
    mane: part(12, 3, `
      ..M.......
      .MM.MN....
      MMMMMN....
      .M..MMN...
      ....MMMN..
      .....MMN..
      .....MMMN.
      ......MMN.
      ......MMN.
      .......MN.`),
    low: { neck: part(8, 14, `
      ....222222
      ...2222222
      ..22222222
      ..2222222.
      .222222...
      .22222....`),
      head: part(3, 17, `
      .......3.2.
      ......33.22
      .....332222
      ....2222222
      ...y2eg2222
      ...y2ee222.
      ..yy222223.
      .zz222A33..
      zzzzAA3....
      znzz3......
      .zzZ.......`),
      mane: part(10, 13, `
      ......MMN
      ...MMMMN.
      ..MMMN...
      .MMN.....
      .M.......`), tie: [6, 26] },
    fore: null,
    tail: part(25, 13, `
      .MM..
      MMMN.
      .MMMN
      ..MMN
      ..MMN
      ..MN.
      ..N..`),
    swish: part(25, 11, `
      ...MM.
      ..MMMN
      .MMMN.
      MMMN..
      .MN...`)
  };
  KIND.horse.young.fly = KIND.horse.young.swish;

  /* ---- donkey: ears first ---- */
  KIND.donkey = {
    w: 42, h: 38, foot: 35, mid: 21, front: [17, 14], hind: [29, 25], legY: 28, len: 8, legW: 2, thigh: 1, hoof: 0, tie: [8, 18], seat: [22, 21],
    torso: part(12, 20, `
      .222222.....222222.
      2222222222222222222
      2222222222222222222
      2222222222222222222
      2222222222222222222
      2222222222222222222
      2222222222222222222
      .2222pppppppp222222
      ..222pppppppp22222.
      ...22........2222..`),
    neck: part(11, 13, `
      ...2222...
      ...22222..
      ..2222222.
      ..22222222
      ..22222222
      ..22222222
      ..22222222
      ..22222222`),
    head: part(4, 4, `
      .........3...2.
      ........33..22.
      ........3i.2i2.
      ........3i.2i2.
      .........3i2i..
      .........32222.
      .......2222222.
      ......22222222.
      .....2zze22222.
      ....2222z222A..
      ...2222222A33..
      ..2zA22222A3...
      .zzzA22233.....
      zznzA333.......
      zzzz...........
      .zZ............`),
    mane: part(13, 9, `
      ....MN....
      ...MMMN...
      .....MMN..
      ......MMN.
      ......MMN.
      .......MMN
      .......MMN
      ........MM
      ........MN`),
    low: { neck: part(8, 21, `
      .....22222
      ...2222222
      ..22222222
      .222222222
      .22222222.
      .2222222..`),
      head: part(2, 21, `
      ..........3.2
      .........3i2i
      ........3i2i.
      .......33i2..
      ......2222...
      ....2222222..
      ...2zze222A..
      ...2222z2A...
      ..22222A3....
      ..zAA2233....
      .zzzA23......
      .znzz........
      .zzZ.........`),
      mane: part(9, 20, `
      ........MM
      ......MMMN
      ....MMMN..
      ...MMN....`), tie: [5, 32] },
    fore: null,
    tail: part(30, 21, `
      .22..
      .322.
      ..32.
      ..32.
      ..32.
      ..MMN
      ..MMN
      ..MMN
      ..MN.
      ...N.`),
    swish: part(30, 21, `
      .22....
      .3222..
      ...322.
      ....32.
      ....MMN
      ....MMN
      ....MN.
      .....N.`)
  };
  KIND.donkey.young = {
    w: 32, h: 32, foot: 29, mid: 16, front: [13, 11], hind: [20, 18], legY: 22, len: 8, legW: 2, thigh: 0, hoof: 0, tie: [8, 17], seat: null, big: true,
    torso: part(10, 16, `
      .22222222222.
      2222222222222
      2222222222222
      2222222222222
      2222222222222
      .222ppppp222.
      ..22.....22..`),
    neck: part(9, 13, `
      ...2222.
      ..222222
      ..222222
      ..222222
      ..222222`),
    head: part(4, 2, `
      .......3...2.
      ......33..22.
      ......3i.2i2.
      ......3i.2i2.
      .......3i2i..
      ......322222.
      ....222222222
      ...2222222222
      ..22zeg22222.
      .222zee2222..
      .zz22222223..
      zzzz22A233...
      znzzAA33.....
      .zzZ.........`),
    mane: part(12, 7, `
      .MM...
      M.MMN.
      ...MMN
      ....MN
      ....MN
      ....MN`),
    low: { neck: part(7, 16, `
      ....22222
      ...222222
      ..2222222
      .222222..`),
      head: part(2, 16, `
      .........3.2.
      ........3i2i.
      .......3i2i..
      ......33i2...
      .....22222...
      ...22222222..
      ..2zeg22222..
      ..2zee2222...
      .22222222....
      .zz22A33.....
      zzzzA3.......
      znzz.........
      .zZ..........`),
      mane: part(9, 15, `
      ......MM
      ....MMMN
      ...MMN..`), tie: [5, 27] },
    fore: null,
    tail: part(21, 17, `
      22..
      .22.
      .32.
      .32.
      .MMN
      .MN.`),
    swish: part(21, 16, `
      ..MN
      .MMN
      222.
      22..`)
  };

  /* ---- cow: a box on four legs, with a wet nose ---- */
  KIND.cow = {
    w: 46, h: 36, foot: 33, mid: 23, front: [18, 14], hind: [30, 26], legY: 27, len: 7, legW: 3, thigh: 0, hoof: 0, tie: [8, 18], seat: [24, 17],
    torso: part(13, 15, `
      ..2222222222222.2222..
      .222222222222222222222
      2222222222222222222222
      2222222222222222222222
      2222222222222222222222
      2222222222222222222222
      2222232222222232222222
      2222232222222232222222
      2222223222222232222222
      2222222222222223222222
      .22222222222222322222.
      ..22222pppppp222222...
      ...222.......22222....`),
    neck: part(9, 15, `
      ....22222
      ...222222
      ..2222222
      ..2222222
      ..2222222
      ..2222222
      ..2222222
      ...222222
      ...222222
      ....22222`),
    head: part(2, 9, `
      .....22222.....
      ....2222222....
      ...222222222333
      ...22222222i33.
      ...y2e222223...
      ..yy2222222....
      ..yy222222A3...
      .zAyy2222A33...
      zzzAA222A333...
      zzzzzAAA333....
      znzzz2333......
      zzzzz33........
      .zZZZ..........`),
    mane: part(6, 8, `
      ..MMN.
      .MMMMN
      .M.M..`),
    low: { neck: part(6, 19, `
      ....222222
      ...2222222
      ..22222222
      .222222222
      .22222222.
      .2222222..`),
      head: part(1, 19, `
      .......222.....
      .....2222223i..
      ....222222233i.
      ....y222222.3..
      ...yy2e2223....
      ...yy22223.....
      ..yyy222A3.....
      ..Ayy2AA3......
      .zzAAA233......
      zzzzz233.......
      znzzz3.........
      zzzzz..........
      .zZZZ..........`),
      mane: part(4, 19, `
      ...MMN...
      ..MMMMN..
      ..M.MN...`), tie: [6, 28] },
    fore: null,
    horns: [
      part(3, 1, `
      .q........Q.
      qq........QQ
      q..........Q
      qq........QQ
      .qq......QQ.
      .Qqqq..QQQQ.
      ..QQqqqQQQ..
      ....QQQQ....`),
      part(5, 5, `
      q......Q
      qq....QQ
      .qqq.QQ.
      ..QqqQQ.`),
      part(7, 7, `
      q...Q
      .q.Q.`)],
    udder: part(24, 25, `
      .uuuu.
      uuuuuU
      .uUuU.
      .u..u.`),
    tail: part(33, 15, `
      22..
      .22.
      ..32
      ..32
      ..32
      ..32
      ..32
      ..32
      ..MN
      .MMN
      .MMN
      ..N.`),
    swish: part(33, 14, `
      ....22..
      .222.22.
      22....32
      ......MN
      .....MMN
      ......N.`)
  };
  KIND.cow.bull = {                                                          // what he has instead: a hump, a thick neck, a curly brow
    hump: part(12, 12, `
      ....2222......
      ..222222222...
      .222222222222.
      22222222222222`),
    neck: part(8, 14, `
      ....222222
      ..22222222
      .222222222
      .222222222
      .222222222
      .222222222
      .222222222
      .222222222
      ..22222222
      ..22222222
      ...2222222
      ....222222`),
    horns: [KIND.cow.horns[0], part(4, 3, `
      .q......Q.
      qq......QQ
      qq......QQ
      .qqq..QQQ.
      .QqqqqQQQ.
      ...QQQQ...`), KIND.cow.horns[1]]
  };
  KIND.cow.young = {
    w: 34, h: 28, foot: 25, mid: 17, front: [14, 12], hind: [23, 21], legY: 19, len: 7, legW: 2, thigh: 0, hoof: 0, tie: [8, 14], seat: null, big: true,
    torso: part(11, 13, `
      .2222222222222.
      222222222222222
      222222222222222
      222222222222222
      222222222222222
      .22222ppp22222.
      ..222....222...`),
    neck: part(10, 10, `
      ..22222
      .222222
      .222222
      .222222
      .222222
      .222222`),
    head: part(4, 3, `
      .....2222.....
      ....222222iii.
      ...222222222i2
      ...y22222222..
      ..yyeg22222...
      ..yyee22223...
      .Ayyy222A3....
      zzAyy2A33.....
      znzzA233......
      zzzzZ.........
      .zZ...........`),
    mane: part(8, 3, `
      .MM.
      MMMN
      .M..`),
    low: { neck: part(8, 14, `
      ....2222
      ..222222
      .2222222
      .222222.
      .22222..`),
      head: part(2, 14, `
      .....222......
      ....222222ii..
      ...22222222i..
      ...y22222.2...
      ..yyeg222.....
      ..yyee223.....
      .Ayyy2A3......
      zzAyA33.......
      znzz33........
      zzzzZ.........
      .zZ...........`),
      mane: part(6, 14, `
      .MM.
      MMN.`), tie: [5, 23] },
    fore: null,
    tail: part(25, 13, `
      2..
      .2.
      .32
      .32
      .32
      .MN
      .MN`),
    swish: part(25, 9, `
      ..MN
      ..MN
      ..2.
      .32.
      2...`)
  };

  /* ---- sheep: a cloud with a face ---- */
  var WOOL = `
      ......www.www.....
      ....wwwwwwwwwww...
      ..wwwwWwwwwwWwww..
      .wwwwwwWwwwwwWwww.
      .wWwwwwwwWwwwwwwwW
      wwwWwwwwwwWwwwwWwW
      wwwwwwWwwwwwwwwwWW
      wwwwwwwWwwwWwwwwwW
      wWwwwwwwwwwwWwwwWV
      .wWwwWwwwwwwwwwWWV
      .wwwwwWwwwWwwwWWV.
      ..WWwwwwWwwwWWWVV.
      ....WWWWWVWWWVV...`;
  KIND.sheep = {
    w: 34, h: 30, foot: 27, mid: 18, front: [13, 11], hind: [22, 20], legY: 22, len: 6, legW: 2, thigh: 0, hoof: 0, tie: [6, 15], seat: null, thin: true,
    wool: part(9, 9, WOOL),
    torso: part(10, 14, `
      .22222222222222.
      2222222222222222
      2222222222222222
      2222222222222222
      2222222222222222
      2222222222222222
      .22222pppp22222.
      ..222.....2222..`),
    neck: part(7, 12, `
      ..2222...
      ..222222.
      .22222222
      .22222222
      ..2222222
      ...222222`),
    head: part(3, 9, `
      ....222....
      ...22222...
      ..222222333
      .22e222233.
      .222222A3..
      zzA222A3...
      znzA233....
      .zzZ.......`),
    cap: part(6, 7, `
      ..www..
      .wwwwwW
      wwWwwWW
      .w..W..`),
    low: { neck: part(6, 17, `
      ...22222
      .2222222
      22222222
      2222222.`),
      head: part(2, 18, `
      .....222...
      ....22222..
      ...22222333
      ..22e22233.
      ..2222233..
      .222A233...
      .zzA23.....
      znzz.......
      zzZ........`),
      cap: part(6, 17, `
      ..www.
      .wwwwW
      wwWwWW
      .w.W..`), tie: [5, 25] },
    fore: null,
    horns: [
      part(6, 4, `
      ..qqqqq..
      .qqQqqqq.
      qqQ..Qqqq
      qQ....Qqq
      qQ.q..Qqq
      .QqQ..Qq.
      .....Qqq.
      ....QqQ..`),
      part(7, 6, `
      ..qqqq.
      .qQQqqq
      .Q..Qqq
      .q.qQq.
      ..QqQ..`),
      null],
    tail: part(25, 15, `
      ww.
      wwW
      .wW
      .WV
      .V.`),
    swish: part(25, 14, `
      .ww
      wwW
      .WV`)
  };
  KIND.sheep.young = {
    w: 26, h: 24, foot: 21, mid: 13, front: [11, 9], hind: [16, 14], legY: 16, len: 6, legW: 2, thigh: 0, hoof: 0, tie: [6, 13], seat: null, thin: true, big: true,
    wool: part(8, 10, `
      ..ww.www..
      .wwwwwwwww
      wwWwwwWwwW
      wwwwwwwwwW
      wwWwwwwWwW
      wwwwWwwwWV
      .WWwwWWWV.`),
    torso: part(8, 11, `
      .22222222.
      2222222222
      2222222222
      2222222222
      .22pppp22.`),
    neck: part(7, 9, `
      .2222
      .2222
      .2222`),
    head: part(3, 4, `
      ....222.....
      ...22222....
      ..222222233.
      .222222223i3
      .22eg22223..
      .22ee2223...
      zz222223....
      znzA233.....
      .zz.........`),
    cap: part(6, 3, `
      ..ww.
      .wwwW
      ..w..`),
    low: null, fore: null,
    tail: part(17, 11, `
      ww.
      .wW
      .wW
      .WV`),
    swish: part(17, 10, `
      .ww
      wwW
      .V.`)
  };

  /* ---- goat: a beard, a pair of horns and an opinion ---- */
  KIND.goat = {
    w: 34, h: 32, foot: 29, mid: 18, front: [14, 12], hind: [23, 21], legY: 23, len: 7, legW: 2, thigh: 0, hoof: 0, tie: [7, 15], seat: null,
    torso: part(11, 16, `
      .2222222222.222.
      2222222222222222
      2222222222222222
      2222222222222222
      2222222222222222
      2222222222222222
      .22222pppp22222.
      ..222.....2222..`),
    neck: part(9, 12, `
      ..2222....
      ..22222...
      ..222222..
      ..2222222.
      ..22222222
      ..22222222
      ...2222222`),
    head: part(3, 8, `
      .....222....
      ....222222..
      ...y222222..
      ..yy2e2223..
      .yy2222A3...
      .yA222A3....
      zzA22A3.....
      znzz33......
      .zZ.........`),
    ear: [part(12, 9, `
      .22.
      i222
      .i..`), part(12, 10, `
      22..
      i22.
      .i2.
      ..2.`), part(11, 11, `
      22.
      i22
      .i2
      .i2
      .i.`)],
    beard: part(5, 16, `
      .MMN
      .MMN
      ..MN
      ..N.`),
    mane: part(5, 7, `
      ...`),
    low: { neck: part(6, 18, `
      ....2222
      ..222222
      .2222222
      .222222.
      .22222..`),
      head: part(2, 18, `
      ......222...
      ....222222..
      ...y222222..
      ..yy2e222...
      ..y2222A....
      .yy22A3.....
      .yA2A3......
      zzA33.......
      znzz........
      .zZ.........`), drop: [-1, 10], tie: [5, 26] },
    fore: null,
    horns: [
      part(8, 0, `
      ....qqqqq..
      ..qqqQQqqq.
      .qqQQ..QQqq
      qqQ......Qq
      qQ........Q
      qqQ........
      .qQ........
      .qqQ.......`),
      part(8, 3, `
      ..qqqq..
      .qqQQqq.
      qqQ...Qq
      qQ......
      .qQ.....`),
      part(8, 5, `
      .qq.
      qqQ.
      qQ..`)],
    udder: part(18, 22, `
      .uuu.
      uuuuU
      .uUU.
      ..u..`),
    tail: part(26, 14, `
      .22
      222
      223
      .3.`),
    swish: part(26, 13, `
      ..2
      .22
      223
      23.`)
  };
  KIND.goat.young = {
    w: 26, h: 26, foot: 23, mid: 13, front: [11, 9], hind: [16, 14], legY: 17, len: 7, legW: 2, thigh: 0, hoof: 0, tie: [6, 14], seat: null, big: true,
    torso: part(8, 13, `
      .222222222.
      22222222222
      22222222222
      22222222222
      .222pppp22.
      ..2.....2..`),
    neck: part(7, 10, `
      ..2222
      .22222
      .22222
      .22222`),
    head: part(3, 4, `
      ....qq......
      ...2Qq22....
      ..222222222.
      .y22222232i2
      .yyeg222.3i.
      .y2ee2223...
      zz222A23....
      znzzA33.....
      .zZ.........`),
    low: null, fore: null,
    tail: part(18, 11, `
      .22
      223
      .3.`),
    swish: part(18, 10, `
      .2.
      223
      23.`)
  };

  /* ---- pig: a barrel that smiles ---- */
  KIND.pig = {
    w: 34, h: 24, foot: 21, mid: 17, front: [13, 11], hind: [24, 22], legY: 17, len: 5, legW: 3, thigh: 0, hoof: 0, tie: [7, 13], seat: null,
    torso: part(9, 7, `
      .....2222222222....
      ..22222222222222222
      2222222222222222222
      2222222222222222222
      2222222222222222222
      2222222222222222222
      2222222222222222222
      2222222222222222222
      .2222222222222222222
      ..2222222222222222..
      ...222ppppppp2222...`),
    neck: null,
    head: part(3, 7, `
      ....22222..
      ...2222222.
      ..22222222.
      .222e22222.
      zz222222223
      znA222222A3
      zzA22222A33
      ZzAA3222A3.
      ....33333..`),
    ear: [part(8, 4, `
      2..2.
      32.22
      32222
      .i22.`), part(7, 5, `
      .22.2
      i2222
      i222.
      i2...`), part(6, 7, `
      .2222
      i2222
      i222.
      i22..
      .2...`)],
    mane: part(12, 5, `
      M.M.M.M.....
      MNMNMNMNM.M.
      .N.N.N.N.N.N`),
    low: { neck: null, head: part(2, 11, `
      ....22222..
      ...2222222.
      ..22222222.
      ..22e22222.
      .222222223.
      .zz2222A33.
      zznA222A3..
      zzzA33A3...
      .ZZ........`), drop: [-1, 4], tie: [5, 18] },
    fore: null,
    tail: part(28, 7, `
      ..22.
      .2..2
      22.2.
      .22..`),
    swish: part(28, 6, `
      .22..
      2..2.
      .222.
      22...`)
  };
  KIND.pig.young = {
    w: 24, h: 18, foot: 15, mid: 12, front: [10, 8], hind: [15, 13], legY: 12, len: 4, legW: 2, thigh: 0, hoof: 0, tie: [6, 9], seat: null, big: true,
    torso: part(7, 5, `
      ..22222222..
      .22222222222
      222222222222
      222222222222
      222222222222
      222222222222
      .222222222..`),
    neck: null,
    head: part(2, 4, `
      ...22222.
      ..2222222
      .22eg2222
      zz2ee2222
      znA222223
      zzA2222A3
      .ZA3333..`),
    ear: [part(5, 2, `
      2..2
      2222
      .i22`), part(5, 3, `
      .2.2
      i222
      i22.`), part(5, 4, `
      222.
      i22.
      i2..`)],
    low: null, fore: null,
    tail: part(18, 5, `
      .22
      2.2
      .2.`),
    swish: part(18, 4, `
      22.
      2.2
      22.`)
  };

  /* ---- dog, and what sat outside the light of the fire before ---- */
  KIND.dog = {
    w: 32, h: 26, foot: 23, mid: 16, front: [13, 11], hind: [20, 18], legY: 17, len: 7, legW: 2, thigh: 1, hoof: 0, tie: [10, 15], seat: null, paws: true,
    torso: part(10, 12, `
      .2222222222.
      222222222222
      222222222222
      222222222222
      2222ppp22222
      .222..22222.
      .......222..`),
    neck: part(9, 9, `
      ..2222.
      ..22222
      .222222
      .222222
      .222222
      .p22222`),
    head: part(3, 4, `
      .....222....
      ....222222..
      ...22222222.
      ..y222e2222.
      .yy2222222..
      nyy22222.3..
      zzzzz2233...
      ..zz333.....`),
    ear: [part(9, 1, `
      2..2.
      32.22
      32222
      .3i2.`), part(9, 2, `
      .2..2.
      322.22
      3322i2
      ....i.`), part(11, 5, `
      222.
      3222
      3222
      .322
      .33.`)],
    low: { neck: part(6, 13, `
      ...2222
      .222222
      2222222
      222222.`),
      head: part(1, 13, `
      ......222...
      ....222222..
      ...2222222..
      ..y22e222...
      .yy222223...
      .yy22233....
      nyy233......
      zzz3........
      .z..........`), drop: [-1, 9], tie: [8, 18] },
    fore: { neck: part(8, 11, `
      ...2222.
      ..222222
      .2222222
      .2222222
      ..p22222`),
      head: part(1, 7, `
      .....222....
      ....222222..
      ...22222222.
      ..y222e2222.
      .yy2222222..
      nyy222222...
      zzzzz233....
      ..zz3.......`), drop: [-2, 3], tie: [8, 14] },
    tail: part(20, 6, `
      ..222
      ..2p2
      ..2.2
      ..22.
      .222.
      222..
      22...`),
    swish: part(20, 6, `
      222..
      2p22.
      2..2.
      .222.
      .222.
      222..
      22...`),
    fly: part(21, 9, `
      .....22
      ...2222
      222222.
      22pp...`)
  };
  KIND.dog.young = {
    w: 24, h: 20, foot: 17, mid: 12, front: [10, 8], hind: [15, 13], legY: 13, len: 5, legW: 2, thigh: 0, hoof: 0, tie: [8, 11], seat: null, paws: true, big: true,
    torso: part(8, 9, `
      .22222222.
      2222222222
      2222222222
      2222222222
      .22pppp22.`),
    neck: part(7, 8, `
      .2222
      .2222
      .2222`),
    head: part(2, 3, `
      ....2222...
      ..22222222.
      .y222222222
      .yyeg222222
      nyyee22222.
      zyy222223..
      zzzz2233...
      .zz33......`),
    ear: [part(6, 1, `
      2..2.
      32.22
      ..22i`), part(8, 3, `
      222.
      3222
      .i22
      ..2.`), part(9, 4, `
      222
      322
      322
      .33`)],
    low: null, fore: null,
    tail: part(17, 5, `
      .22
      .22
      .2.
      22.
      2..`),
    swish: part(17, 5, `
      22.
      22.
      .2.
      22.
      2..`)
  };
  KIND.dog.young.fly = KIND.dog.young.tail;

  KIND.wolf = {
    w: 38, h: 28, foot: 25, mid: 19, front: [15, 13], hind: [25, 23], legY: 18, len: 8, legW: 2, thigh: 1, hoof: 0, tie: [11, 16], seat: null, paws: true,
    torso: part(12, 12, `
      .2222222222222..
      2222222222222222
      2222222222222222
      2222222222222222
      2222222222222222
      2222pppp22222222
      .222.....22222..
      ..........222...`),
    neck: part(9, 9, `
      ...22222..
      ..2222222.
      ..22222222
      .222222222
      .pp2222222
      .pp2222222
      ..pp222222
      ...pp22222`),
    head: part(2, 5, `
      ......22222..
      .....2222222.
      ....222222222
      ...y22e222222
      .yyyy222222p.
      nyyyyy222pp..
      zzyyyyyppp...
      ..zzzpp......`),
    ear: [part(9, 1, `
      .3..2.
      33.22.
      33.2i2
      332222`), null, null],
    low: { neck: part(6, 14, `
      ....22222
      ..2222222
      .22222222
      .p2222222
      ..pp22222`),
      head: part(0, 13, `
      .......22222.
      ......2222222
      .....22222222
      ...yy2e22222.
      .yyyyy22222..
      nyyyyy222p...
      zzyyyypp.....
      ..zzz........`), drop: [-1, 8], tie: [9, 20] },
    fore: { neck: part(7, 12, `
      ....22222.
      ..22222222
      .222222222
      .p22222222
      ..pp222222`),
      head: part(0, 9, `
      ......22222..
      .....2222222.
      ....222222222
      ...y22e222222
      .yyyy222222p.
      nyyyyy222pp..
      zzyyyyyppp...
      ..zzzpp......`), drop: [-2, 4], tie: [9, 17] },
    tail: part(27, 13, `
      222.....
      .2222...
      ..32222.
      ...3222.
      ...32222
      ...32222
      ....3222
      ....MMM.
      .....M..`),
    swish: part(27, 12, `
      ..222...
      2222222.
      22222222
      ..322222
      ....3222
      .....MMM
      ......M.`),
    fly: part(26, 11, `
      ......222.
      ..2222222M
      222222222M
      22333333..`)
  };
  KIND.wolf.young = Object.assign({}, KIND.dog.young);

  /* ---- hens are whole pictures: [standing, step, step, pecking, sitting] ---- */
  var HEN = {
    stand: `
      ...........
      ..cc.......
      ..c22...22.
      .22e2..2222
      bb222.22223
      ..C222222233
      ..222122223.
      ..22211223..
      ...2222233..
      ....33333...`,
    peck: `
      .........22.
      .......22222
      .....222223.
      ...22222223.
      ..222122223.
      .cc22112233.
      .c2222223...
      22e2.333....
      bb2.........
      ..C.........`,
    sit: `
      ...........
      ...........
      ...........
      ..cc.......
      ..c22...22.
      .22e2..2222
      bb222.22223.
      ..C222222233
      .2222112223.
      .2222222233.
      ..33333333..`
  }, COCK = {
    stand: `
      ...cc.........
      ..cccc...tTT..
      ..cc22..tTSTT.
      .22e22.tTSttTT
      bb2222.tSttTST
      .CC2222tttTSST
      .CC22222ttTS.T
      ..222122222T..
      ..2221122233..
      ...22222233...
      ....333333....`,
    peck: `
      ..........tTT.
      ........tTTSTT
      ......ttTTSttT
      .....222ttTT.T
      ...2222222tT..
      .cc221222223..
      ccc22112233...
      .c222223......
      22e22.........
      bb2C..........
      ...C..........`
  }, CHICK = {
    stand: ['.....', '.222.', '22e22', 'b2222', '.2212', '.2223', '..33.'], peck: ['.....', '...2.', '..222', '.2212', '22e23', 'b2.3.', '.....']
  };

  /* ---- from the front and from behind: the left half of each row; the right half is its mirror. A head from behind is the same head without a face. ---- */
  function half(y, text) { return { y: y, rows: text.trim().split(/\s+/) }; }
  var VIEW = {
    horse: { w: 24, h: 38, foot: 35, leg: [4, 3, 9], far: [8, 2], rise: 3, seat: 7, back: 17, tie: 18,
      body: half(15, `
        ...22222
        .2222222
        .2222222
        22222222
        22222222
        22222222
        22222222
        22222222
        22222222
        .2222222
        .2222222
        .222222.
        ..2222..`),
      head: half(4, `
        ...2....
        ...22...
        ...2iMMM
        ...22MMM
        ..2222MM
        ..22222M
        ..2e22yy
        ..2222yy
        ..3222yy
        ...222yy
        ...222yy
        ...2AAAA
        ...2zzzz
        ...zzzzz
        ...zznzz
        ....zzzz
        .....ZZZ`),
      tail: half(14, `
        .....MM
        ....MMM
        ....MMM
        ....MMN
        ....MMN
        ....MMN
        ....MNN
        ....MMN
        ....MNN
        .....MN
        .....MN
        .....NN
        ......N`) },
    donkey: { w: 22, h: 38, foot: 35, leg: [4, 2, 8], far: [7, 2], rise: 3, seat: 20, tie: 20,
      body: half(18, `
        ..22222
        .222222
        .222222
        2222222
        2222222
        2222222
        2222222
        .222222
        .222222
        .22222.
        ..222..`),
      head: half(4, `
        .22....
        .222...
        .2i2...
        .2i22..
        .2ii2..
        ..2i2..
        ..2222M
        ..2222M
        ..22222
        ..zz222
        ..ez222
        ..z2222
        ...2222
        ...2AAA
        ...zzzz
        ...zznz
        ...zzzz
        ....ZZZ`),
      tail: half(17, `
        .....22
        .....23
        .....23
        .....23
        .....23
        .....MN
        ....MMN
        ....MMN
        .....MN`) },
    cow: { w: 30, h: 36, foot: 33, leg: [5, 3, 7], far: [9, 3], rise: 4, seat: 17, tie: 20, milk: true,
      body: half(14, `
        ....2222222
        .2222222222
        22222222222
        22222222222
        22222222222
        22222222222
        22222222222
        22222222222
        22222222222
        22222222222
        22222222222
        .2222222222
        .222222....
        ..2222.....`),
      head: half(9, `
        ........222
        .ii...22222
        .iii2222MMM
        ...222222MM
        .....22222y
        .....2e22yy
        .....2222yy
        .....222yyy
        .....22AAAA
        .....zzzzzz
        ....zzznzzz
        ....zzznzzz
        .....zzzzzz
        ......ZZZZZ`),
      horns: [half(0, `
        .qq.......
        qq........
        qq........
        qqq.......
        .qqq......
        ..qqq.....
        ...Qqqq...
        ....QQqqq.
        ......QQq.`), half(4, `
        .q........
        .qq.......
        .qqq......
        ..Qqqq....
        ....QQq...`), half(7, `
        ..q.......
        ..Qq......`)],
      tail: half(13, `
        ....22
        .....2
        .....2
        .....2
        .....2
        .....2
        .....2
        .....2
        .....2
        ....MM
        ....MN
        ....MN
        .....N`) },
    sheep: { w: 24, h: 30, foot: 27, leg: [6, 2, 6], far: [9, 2], rise: 3, line: true, tie: 20,
      wool: half(8, `
        .....wwwww
        ...wwwwwww
        ..wwwWwwww
        .wwwwwwwWw
        wwwwwwWwww
        wwWwwwwwww
        wwwwwwwwww
        wwwwWwwwWw
        wWwwwwwwww
        wwwwwwWwww
        wwwWwwwwwW
        .WwwwwWwww
        .WWWwwwwWW
        ..VWWWWWWV
        ....VVVVVV`),
      body: half(11, `
        ...22222
        ..222222
        .2222222
        .2222222
        .2222222
        .2222222
        .2222222
        .2222222
        ..222222
        ..222222`),
      head: half(10, `
        ....222
        33.2222
        3i32222
        ...2222
        ...2e22
        ...2222
        ...2222
        ....222
        ....AAA
        ....zzz
        ....znz
        .....zZ`),
      cap: half(8, `
        ...www
        ..wwwW
        ..wWww
        ...w.w`),
      horns: [half(7, `
        ...qqqq...
        ..qqQQqqq.
        .qqQ..Qqq.
        .qQ.......
        .qQ.q.....
        .QqQq.....
        ..QQ......`), half(9, `
        ...qqqq.
        ..qQQqq.
        ..qQ....
        ..QqQ...`), null],
      tail: half(12, `
        ...www
        ...wwW
        ...wWW
        ...WWV
        ....WV`) },
    goat: { w: 24, h: 32, foot: 29, leg: [6, 2, 7], far: [9, 2], rise: 4, tie: 18, milk: true,
      body: half(15, `
        ...22222
        .2222222
        .2222222
        .2222222
        .2222222
        .2222222
        .2222222
        .2222222
        .222222.
        ..222...`),
      head: half(8, `
        ....222
        ...2222
        ...2222
        ...222y
        ...2e2y
        ...222y
        ....22y
        ....22y
        ....2AA
        ....zzz
        ....znz
        .....zZ`),
      ear: [half(10, `
        222.....
        .i22....`), half(10, `
        .22.....
        22i2....
        2i......`), half(10, `
        ..22....
        .2i2....
        .2i.....
        .22.....
        .2......`)],
      beard: half(20, `
        ..MMM
        ..MMN
        ...MN
        ....N`),
      horns: [half(0, `
        .q......
        .qq.....
        .qqq....
        ..Qqq...
        ...Qqq..
        ....Qqq.
        .....Qq.
        .....Qq.`), half(4, `
        ..q.....
        ..qq....
        ...Qqq..
        .....qq.`), half(6, `
        ....q...
        ....Qq..`)],
      tail: half(13, `
        ...22
        ..222
        ..223
        ...23`) },
    pig: { w: 24, h: 24, foot: 21, leg: [5, 3, 5], far: [9, 2], rise: 2, tie: 17,
      body: half(5, `
        ....22222
        ..2222222
        .22222222
        222222222
        222222222
        222222222
        222222222
        222222222
        222222222
        222222222
        .22222222
        ..222222.`),
      head: half(6, `
        ....2222
        ...22222
        ..222222
        ..222222
        ..2e2222
        ..222AAA
        ..22zzzz
        ..22zznz
        ..22zznz
        ...2zzzz
        ....ZZZZ
        ....3333`),
      ear: [half(3, `
        .22.....
        .2i2....
        .2ii2...
        ..222...`), half(4, `
        .222....
        22ii2...
        2ii22...`), half(6, `
        .2222...
        222i2...
        22i2....
        22i.....
        .2......`)],
      tail: half(6, `
        ..22
        .2..
        .2.2
        ..22`) },
    dog: { w: 22, h: 26, foot: 23, leg: [6, 2, 6], far: [9, 1], rise: 2, tie: 15, paws: true,
      body: half(11, `
        ...2222
        ..22222
        ..222pp
        ..222pp
        ..222pp
        ..22222
        ..2222.
        ..22...`),
      head: half(4, `
        ...2222
        ..22222
        ..22222
        ..222yy
        ..2e2yy
        ..222yy
        ...2yyy
        ...yynn
        ...yyyn
        ....yyy
        .....33`),
      ear: [half(1, `
        .2......
        .22.....
        .2i2....
        .2222...`), half(2, `
        .22.....
        222i....
        22.2....
        2.......`), half(4, `
        .222....
        2222....
        222.....
        222.....
        .2......`)],
      tail: half(7, `
        ...22
        ...22
        ...2p
        ....p
        ....2
        ....2
        ....3
        ....3`) }
  };

  /* ================================================================ putting one together */

  var WOOLS = { white: 'wEe', snow: 'w12', cream: 'EEe', sand: 'Eed', tan: 'edc', gold: 'Eed', brown: 'cba', dark: 'baK', black: '5Kk', gray: '123', red: 'dtb', silver: 'w12', slate: '345' };
  function word(c, l, n) { return typeof c === 'number' ? l[Math.abs(Math.floor(c)) % l.length][n || 0] : typeof c === 'string' ? c.toLowerCase() : ''; }
  /* Which color a letter has for one animal. */
  function tonesOf(k, o) {
    var c = o.coat || {}, l = COATS[k] || COATS.cow, base = word(c.base, l), a = ramp(k, c.base, RAMP[l[0][0]]), s = c.spots || '', wild = s === 'wild', m, t, i, w, dark;
    m = (typeof c.mane === 'string' && RAMP[c.mane.toLowerCase()]) || (c.mane !== undefined && c.mane !== null && c.mane !== '' ? ramp(k, c.mane) : a);
    if (k === 'sheep') { i = WOOLS[base] || a.slice(0, 3); if (!wild) a = s === 'face' ? RAMP[m === RAMP.white ? 'black' : 'black'] : /^(white|snow|cream|silver|sand)$/.test(base) ? 'Eedc' : a; }
    w = /^ww|^wE/.test(a); dark = a === RAMP.black;
    t = { 1: a[0], 2: a[1], 3: a[2], 4: a[3], p: wild && !w ? UP[a[0]] || 'E' : a[2], M: m[1], N: m[2], O: m[3], e: 'k', g: 'w', n: dark ? 'k' : 'k', h: dark ? 'K' : 'a', H: 'K', i: dark ? '4' : 's', q: 'E', Q: 'd', u: 'S', U: 's' };
    if (m === a) { t.M = a[0]; t.N = a[2]; }
    t.w = i && i[0] || 'w'; t.W = i && i[1] || 'E'; t.V = i && i[2] || 'e';
    t.y = a[1]; t.Y = a[2]; t.A = o.halter ? 'E' : a[1]; t.B = o.halter ? 'd' : a[2]; t.z = w ? 'S' : dark ? '4' : a[2]; t.Z = w ? 's' : dark ? '5' : a[3];
    t.patch = w || (k === 'sheep' && /^w/.test(t.w)) ? (/^w/.test(m) || m === a ? RAMP.brown : m) : a === RAMP.pink ? (m === a || /^w/.test(m) ? RAMP.black : m) : k === 'pig' && m === RAMP.pink ? m : RAMP.white;
    if (/blaze|star|face|patches|mask|belt/.test(s) && !w && k !== 'sheep') t.y = s === 'mask' ? m[1] : s === 'star' || s === 'belt' ? a[1] : 'w';
    if (wild) { t.z = k === 'cow' || k === 'aurochs' ? 'E' : t.p; t.Z = DOWN[t.z] || 'e'; if (/dog|wolf/.test(k)) t.y = t.p; }
    if (k === 'cow' && !dark && !wild) { t.z = 'S'; t.Z = 's'; }
    if (k === 'sheep' && a !== RAMP.black && !wild) { t.z = 'S'; t.Z = 's'; }
    if (k === 'pig') { t.z = 's'; t.Z = 't'; t.n = 'a'; if (a === RAMP.pink) { t.h = 't'; t.H = 'b'; } }
    if (/dog|wolf/.test(k)) { t.z = t.y === a[1] ? a[2] : DOWN[t.y] || a[2]; t.h = t.y === a[1] ? a[0] : t.y; t.H = a[2]; }
    if (k === 'wolf' && !o.young) t.e = 'v'; if (o.sleep) t.e = t.g = a[3];
    return t;
  }

  /* Every 2 finds its light and its shade: light along the upper edge, shade under the belly and down the right side. */
  function shade(L, deep) {
    var q = L.d.slice(), x, y, w = L.w, at = function (i, j) { return i < 0 || j < 0 || i >= w || j >= L.h ? '.' : q[j * w + i]; };
    for (y = 0; y < L.h; y++) for (x = 0; x < w; x++) if (at(x, y) === '2') {
      if (at(x, y - 1) === '.' || (at(x - 1, y) === '.' && at(x, y - 2) === '.')) L.d[y * w + x] = '1';
      else if (at(x, y + 1) === '.' || at(x + 1, y) === '.' || (deep && (at(x, y + 2) === '.' || (at(x + 1, y + 1) === '.' && at(x + 2, y) === '.')))) L.d[y * w + x] = '3';
    }
    return L;
  }
  function lay(L, q, dx, dy) { if (q) L.stamp(q.x + (dx || 0), q.y + (dy || 0), q.rows); return L; }

  /* How a leg goes: steps to the left and right on its way from the hip to the hoof, and how much of its length is used. */
  var WAY = {
    stand: [[0, 0, 0, 0, 0, 0, 0], 1], hock: [[0, 0.6, 1.2, 1.2, 1, 0.6, 0.6], 1], fwd: [[0, -0.3, -0.8, -1.3, -2, -2.7, -3.2], 1], back: [[0, 0.5, 1, 1.6, 2.1, 2.7, 3.2], 1],
    bend: [[0, -0.8, -1.7, -2.2, -1.6, -0.8, -0.3], 0.78], push: [[0, -0.4, 0.2, 1.2, 1.8, 1.9, 1.6], 0.82],
    reach: [[0, -1.5, -3, -4.4, -5.6, -6.6, -7.4], 0.66], kick: [[0, 0.8, 2, 3.4, 4.8, 6, 6.8], 0.66], fold: [[0, -1.4, -2.2, -1, 0.6, 1.6, 2.4], 0.62], under: [[0, -0.8, -1.6, -2.4, -3.4, -4.2, -5], 0.74], land: [[0, -0.4, -0.8, -1.1, -1.4, -1.7, -2], 1]
  };
  /* L is the sheet, c the letters: light, plain, hoof, sock and its shade. hind: this one has a thigh. */
  function leg(L, d, x, y, len, way, c, hind) {
    var q = WAY[way], n = Math.max(2, Math.round(len * q[1])), w = d.legW, s = len / 7, i, j, f, a, b, at, was = null, wide;
    for (i = 0; i < n; i++) {
      f = i / (n - 1) * 6; j = Math.min(5, Math.floor(f)); at = Math.round((q[0][j] + (q[0][j + 1] - q[0][j]) * (f - j)) * s); if (was === null) was = at;
      a = at > was + 1 ? was + 1 : at; b = at < was - 1 ? was + w - 2 : at + w - 1; wide = d.thigh ? (hind ? Math.max(0, 3 - i) : i < 1 ? 1 : 0) : 0;
      if (i === n - 1) { if (d.hoof && way !== 'kick') a -= d.hoof; for (j = a; j <= b; j++) L.set(x + j, y + i, c[2] || (j === a ? c[0] : c[1])); }
      else for (j = a; j <= b + wide; j++) L.set(x + j - (wide > 1 ? 1 : 0), y + i, c[3] && i >= n - 3 ? (j === b ? c[4] : c[3]) : j === b + wide ? c[1] : c[0]);
      was = at;
    }
  }
  /* Four moments of a walk, and of a run: near front, far front, near hind, far hind, and how high the back rides. */
  var WALK = [['fwd', 'back', 'back', 'fwd', 0], ['stand', 'bend', 'push', 'hock', 1], ['back', 'fwd', 'fwd', 'back', 0], ['bend', 'stand', 'hock', 'push', 1]];
  var RUN = [['reach', 'reach', 'kick', 'kick', 1], ['land', 'fwd', 'push', 'back', 0], ['back', 'stand', 'under', 'under', 1], ['fold', 'fold', 'fwd', 'under', 2]];

  /* Which pixels carry a second color. u and v run over the body from 0 to 1. */
  var BLOBS = [[[0.2, 0.3, 0.17, 0.4], [0.62, 0.12, 0.2, 0.34], [0.93, 0.62, 0.15, 0.4], [0.45, 1, 0.12, 0.22]], [[0.05, 0.6, 0.18, 0.5], [0.42, 0.24, 0.2, 0.38], [0.8, 0.3, 0.17, 0.42]], [[0.3, 0.55, 0.22, 0.42], [0.72, 0.8, 0.14, 0.3], [0.98, 0.15, 0.18, 0.4]], [[0.12, 0.1, 0.16, 0.36], [0.55, 0.5, 0.18, 0.5], [0.9, 0.9, 0.14, 0.3]]];
  function spotted(s, n, u, v, x, y) {
    var i, q, a, b;
    if (s === 'patches') { for (i = 0; i < BLOBS[n].length; i++) { q = BLOBS[n][i]; a = (u - q[0]) / q[2]; b = (v - q[1]) / q[3]; if (a * a + b * b < 1 + (hash(x, y, n + 3) - 0.5) * 0.3) return true; } return false; }
    if (s === 'belt') return u > 0.2 + n * 0.02 && u < 0.46 + n * 0.02;
    return s === 'speckle' && hash(x, y, n + 5) < 0.15;
  }
  /* What they wear: a blanket and a saddle, bags on both sides, a collar to pull with, a yoke, a small bell. */
  var GEAR = {
    saddle: [-5, -2, ['.a.....aa.', '.bbaaabbb.', 'rccbbbccbr', 'rrcccccccr', 'qrrrrrrrrq', '.qqqbqqqq.', '....b.....', '....b.....', '....b.....']],
    blanket: [-5, -1, ['..rrrrrrr.', 'xrrrrrrrrx', 'rxxrrxxrrr', 'qrrrrrrrrq', '.qqqqqqqq.']],
    bags: [-6, -2, ['...dddddd...', '.deeeeeeeed.', 'dEeeeceeeedc', 'eEeeeceeeedc', 'eeeeececeedc', 'deeeeceeeddc', 'cddddcddddcb', '.ccccccccbb.']],
    collar: [0, 0, ['..cd.', '..ccd', '...cd', '...cd', '..ccd', '..cd.', '.ccd.', '.cd..', 'ccd..', '.c...']],
    bell: [0, 0, ['.bb..', '..bb.', '..xvb', '..vu.']], ring: [0, 0, ['qr...', '.qrr.', '..vq.']]
  };

  function sidePx(k, o, d) {
    var P = new G.Px(d.w, d.h), t = tonesOf(k, o), pose = o.pose || 'stand', f = o.frame | 0, male = o.sex === 'm' && !o.young, bull = male && d.bull, gait = pose === 'walk' ? WALK[f & 3] : pose === 'run' ? RUN[f & 3] : null, tall = o.young ? 0 : o.big | 0, up = (gait ? gait[4] : 0) + tall, down = 0;
    var low = pose === 'graze' && d.low, fore = pose === 'run' && d.fore, set = low || fore || d, spots = (o.coat && word(o.coat.spots, [['wild']])) || '', wild = spots === 'wild', wool = d.wool && !o.shorn && (o.wool === undefined ? !wild : o.wool > 0), bred = Math.max(0, Math.min(2, o.bred | 0)), n = (o.v | 0) & 3, L, i, c, x0, y0;
    var T = d.torso, tw = T.rows[1].length, th = T.rows.length, sock = /blaze|star|patches|face/.test(spots) && t.y === 'w' && !d.thin, len = d.len + up, ly = d.foot - len + 1, near = ['2', '3', d.paws ? '' : 'h', sock ? 'y' : '', 'y'], far = d.thin ? ['3', '4', d.paws ? '' : 'H'] : ['4', '4', d.paws ? '' : 'H'], nod = low && f & 1 ? 1 : 0;
    function sheet() { return new G.Px(d.w, d.h); }
    function paint(M, mark, line) {
      var x, y, q, j; if (line) M.outline('#');
      for (y = 0; y < d.h; y++) for (x = 0; x < d.w; x++) {
        q = M.d[y * d.w + x]; if (q === '.') continue; if (q === '#') { if (P.d[y * d.w + x] !== '.') P.set(x, y, line === true ? 'k' : line); continue; } j = mark && spots && !wild ? (x - T.x) / tw : -1;
        if (j >= -0.2 && (q >= '1' && q <= '4' ? !wool : 'wWV'.indexOf(q) >= 0) && spotted(spots, n, j, (y - T.y + up - down) / th, x, y + up)) q = t.patch[q === 'w' ? 1 : q === 'W' ? 1 : q === 'V' ? 2 : +q - 1];
        else if (j > 0.12 && spots === 'dapple' && q === '2' && ((x & 3) === 0 && (y & 3) === 0 || (x & 3) === 2 && (y & 3) === 2)) q = t[1];
        else q = t[q] === undefined ? q : t[q];
        P.set(x, y, q);
      }
    }
    if (pose === 'lie') { down = Math.max(0, d.foot - (T.y + th - 1)); up = 0; }
    var dy = down - up;
    if (pose !== 'lie') { L = sheet(); leg(L, d, d.front[1], ly, len, gait ? gait[1] : low ? 'fwd' : 'stand', far); leg(L, d, d.hind[1], ly, len, gait ? gait[3] : 'hock', far, true); paint(L); }
    L = sheet(); lay(L, pose === 'run' ? d.fly || d.swish : (pose === 'walk' ? (f >> 1) & 1 : pose === 'stand' ? f & 1 : 0) ? d.swish : d.tail, 0, dy); for (i = d.w * (d.foot + 1); i < L.d.length; i++) L.d[i] = '.'; shade(L); paint(L);
    L = sheet(); lay(L, T, 0, dy); if (bull) lay(L, bull.hump, 0, dy); lay(L, bull && set === d ? bull.neck : set.neck, 0, dy + nod); shade(L, th > 7); paint(L, true);         // body and neck are one piece
    if (d.udder && o.sex === 'f' && o.milk !== 0 && pose !== 'lie') paint(lay(sheet(), d.udder, 0, -up));
    if (wool) { L = lay(sheet(), d.wool, 0, dy); if (o.wool > 1) { c = sheet(); lay(c, d.wool, 0, dy - 1); lay(c, d.wool, 1, dy); lay(c, d.wool, 0, dy); L = c; } paint(L, true, true); }
    if (pose !== 'lie') { L = sheet(); leg(L, d, d.front[0], ly, len, gait ? gait[0] : low ? 'back' : 'stand', near); leg(L, d, d.hind[0], ly, len, gait ? gait[2] : 'hock', near, true); if (wool) for (i = 0; i < L.d.length; i++) if ((i / d.w | 0) < d.foot - 4) L.d[i] = '.'; paint(L, !sock); }
    else { L = sheet(); i = d.foot; L.stamp(d.front[0] - 5, i - 2, ['...444.', '..22223', 'hh223..']).stamp(d.hind[0] - 6, i - 2, ['...4444..', '.22222223', 'hh222223.']); paint(L); }
    if (o.tack && d.seat && pose !== 'lie') String(o.tack).split(' ').forEach(function (g) {
      var q = GEAR[g]; if (!q) return; if (/collar|bell|ring/.test(g)) { x0 = d.neck.x + (g === 'collar' ? 3 : 1); y0 = d.torso.y - (g === 'collar' ? 2 : -1); } else { x0 = d.seat[0]; y0 = d.seat[1]; }
      c = new G.Px(d.w, d.h).stamp(x0 + q[0], y0 + q[1] + dy, q[2]).outline('#'); c.d.forEach(function (p, j) { if (p === '#') { if (P.d[j] !== '.' && (j / d.w | 0) < y0 + dy + 3 && g !== 'bell') P.d[j] = 'k'; } else if (p !== '.') P.d[j] = p; });
    });
    L = lay(sheet(), set.head, -nod, dy); shade(L); paint(L, false, d.thin && wool);
    if (set.mane && !(k === 'pig' && (bred || low))) { L = lay(sheet(), wild && !bred && set === d && d.brush ? d.brush : set.mane, -nod, dy); paint(L); }
    x0 = (set.drop ? set.drop[0] : low || fore ? set.head.x - d.head.x : 0) - nod; y0 = (set.drop ? set.drop[1] : low || fore ? set.head.y - d.head.y : 0) + dy;
    if (d.beard && !low && (male || bred < 2)) paint(lay(sheet(), d.beard, 0, dy));
    if (d.ear) { L = lay(sheet(), d.ear[bred] || d.ear[0], x0, y0); shade(L); paint(L, false, /pig|dog/.test(k) && bred === 2 ? 'a' : false); }
    if (d.horns && !o.young) { c = (bull ? bull.horns : d.horns)[Math.min(2, bred + (male ? 0 : k === 'sheep' ? 2 : 0))]; if (c) paint(lay(sheet(), c, x0, y0), false, k === 'sheep'); }
    if (set.cap && wool) paint(lay(sheet(), set.cap, -nod, dy));
    return P;
  }

  var TOP = 10;                                                              // room above a head, for horns and for a horse seen over the head of its rider
  function facingPx(k, o, back, only) {
    var v = VIEW[k], H = v.h + TOP, P = new G.Px(v.w, H), t = tonesOf(k, o), walk = o.pose === 'walk' || o.pose === 'run', f = o.frame | 0, step = walk ? [[0, 2], [0, 0], [2, 0], [0, 0]][f & 3] : [0, 0], tall = o.big | 0, up = (walk && f & 1 ? 1 : 0) + tall, spots = (o.coat && word(o.coat.spots, [['wild']])) || '', wild = spots === 'wild', wool = v.wool && !o.shorn && (o.wool === undefined ? !wild : o.wool > 0), bred = Math.max(0, Math.min(2, o.bred | 0)), male = o.sex === 'm', c, i;
    function mirrored(q, dy) { var L = new G.Px(v.w, H), j, x, r; if (q) for (j = 0; j < q.rows.length; j++) { r = q.rows[j]; for (x = 0; x < r.length; x++) if (r[x] !== '.') { L.set(v.w / 2 - r.length + x, q.y + j + dy + TOP, r[x]); L.set(v.w / 2 + r.length - 1 - x, q.y + j + dy + TOP, r[x]); } } return L; }
    function paint(L, mark, line, plain) {
      var x, y, q; if (line) L.outline('#');
      for (y = 0; y < H; y++) for (x = 0; x < v.w; x++) {
        q = L.d[y * v.w + x]; if (q === '.') continue; if (q === '#') { if (P.d[y * v.w + x] !== '.') P.set(x, y, line === true ? 'k' : line); continue; } if (plain && 'eygznABZi'.indexOf(q) >= 0) q = q === 'i' ? '3' : '2';
        if (mark && spots && !wild && (q >= '1' && q <= '4' || 'wWV'.indexOf(q) >= 0) && spotted(spots, (o.v | 0) & 3, spots === 'belt' ? 0 : x / v.w, (y - TOP - v.body.y) / v.body.rows.length, x, y - TOP)) q = t.patch[q >= '1' && q <= '4' ? +q - 1 : 1]; else q = t[q] === undefined ? q : t[q];
        P.set(x, y, q);
      }
    }
    function legs(q, len, tones, lift) { var L = new G.Px(v.w, H), s, x, y, j, a; for (s = 0; s < 2; s++) { x = s ? v.w - q[0] - q[1] : q[0]; a = v.foot + TOP - (s ? lift[1] : lift[0]); for (y = v.foot + TOP - len + 1 - up; y <= a; y++) for (j = 0; j < q[1]; j++) L.set(x + j, y, y === a ? (v.paws ? tones[0] : tones[2]) : j === q[1] - 1 ? tones[1] : tones[0]); } paint(L); }
    function head(rise, plain) {
      var L; if (v.horns && (c = v.horns[Math.min(2, bred + (male || k !== 'sheep' ? 0 : 2))])) paint(mirrored(c, -up - rise), false, k === 'sheep');
      L = shade(mirrored(v.head, -up - rise)); paint(L, false, !plain, plain);
      if (v.ear) paint(shade(mirrored(v.ear[bred], -up - rise)), false, false, plain); if (v.cap && wool) paint(mirrored(v.cap, -up - rise)); if (v.beard && !plain && (male || bred < 2)) paint(mirrored(v.beard, -up));
    }
    if (only !== 'head') {
      legs(v.far, v.leg[2] - 1, ['4', '4', 'H'], [step[1] / 2 + 1, step[0] / 2 + 1]);
      if (back) head(v.rise + (/saddle|blanket/.test(o.tack || '') || o.ridden ? 7 : 0), true);
      paint(shade(mirrored(v.body, -up), true), true, back); if (wool) paint(mirrored(v.wool, -up), true, true);
      if (back && v.milk && o.sex === 'f') P.stamp(v.w / 2 - 3, v.foot + TOP - v.leg[2] - 1 - up, ['.uuuU.', 'uuuuUU', '.uuuU.', '.u..U.'].map(function (r) { return r.replace(/u/g, 'S').replace(/U/g, 's'); }));
      legs(v.leg, v.leg[2], ['2', '3', 'h'], step);
      if (back && v.tail) { i = walk ? [0, 1, 0, -1][f & 3] : f & 1; c = mirrored(v.tail, -up); if (i) { var q = new G.Px(v.w, H); for (var j = 0; j < c.d.length; j++) if (c.d[j] !== '.') q.set(j % v.w + ((j / v.w | 0) > v.tail.y + TOP + 4 ? i : 0), j / v.w | 0, c.d[j]); c = q; } paint(shade(c), false, k === 'sheep' ? false : 'a'); }
    }
    if (!back && only !== 'body') head(0, false);
    return P;
  }

  /* Hens: whole pictures, and the legs under them. */
  function henPx(o) {
    var cock = o.sex === 'm' && !o.young, set = o.young ? CHICK : cock ? COCK : HEN, pose = o.pose, f = o.frame | 0, l = COATS.hen, c = o.coat || {}, s = word(c.spots, l, 1), a = o.young ? (/^(black|dark|gray)$/.test(word(c.base, l)) ? RAMP.gray : 'XxvU') : ramp('hen', c.base, RAMP.copper), m = (typeof c.mane === 'string' && RAMP[c.mane.toLowerCase()]) || a, P, rows, t, i, j, q, y;
    rows = pose === 'graze' && f % 2 === 0 ? set.peck : pose === 'lie' && !cock && !o.young ? set.sit : set.stand; rows = typeof rows === 'string' ? rows.trim().split(/\s+/) : rows;
    P = new G.Px(18, 18); y = 14 - rows.length - (pose === 'walk' && f & 1 ? 1 : 0); if (pose === 'lie') y = 16 - rows.length;
    t = { 1: a[0], 2: a[1], 3: a[2] === 'U' ? 'u' : a[2], 4: a[3], c: 'r', C: 'q', b: o.young ? 'u' : 'v', e: 'k', t: 'H', T: 'F', S: 'D' }; if (/^w/.test(a) && cock && m === a) { t.t = 'w'; t.T = '1'; t.S = '2'; } if (s === 'wild' && cock) { t.t = 'H'; t.T = 'D'; t.S = 'f'; }
    for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) { q = rows[j][i]; if (q === '.') continue; if (s === 'speckle' && q === '2' && hash(i, j, 9 + (o.v | 0)) < 0.3) q = m[1]; else if (s === 'collar' && q === '2' && i < 6 && j > 3 && j < 7) q = m[1]; else if (s === 'wild' && cock && j > 2 && j < 6 && i < 7 && q === '2') q = 'v'; else q = t[q] || q; P.set(2 + i, y + j, q); }
    if (pose !== 'lie') { i = cock ? 8 : o.young ? 4 : 7; j = pose === 'walk' ? f & 3 : 0; q = o.young ? 1 : 2; for (y = 0; y < q; y++) { if (j !== 1) P.set(i - (j === 2 ? 1 : 0), 14 + y, 'u'); if (j !== 3) P.set(i + (o.young ? 1 : 3) + (j === 2 ? 1 : 0), 14 + y, 'u'); } if (!o.young) { if (j !== 1) P.set(i - 1 - (j === 2 ? 1 : 0), 15, 'u'); if (j !== 3) P.set(i + 2 + (j === 2 ? 1 : 0), 15, 'u'); } }
    return P;
  }

  /* ================================================================ what others call
     o: pose stand walk run graze lie, frame, dir 0 down 1 up 2 left 3 right, coat {base, spots, mane}, sex, young, bred 0 to 2 (how far from the wild one), v 0 to 3 (which patches), shorn, wool, milk,
     big -1 0 1, halter, tack ('saddle bags collar bell ring blanket'), sleep, only ('head', 'body', 'peek'). */
  function sheetOf(k, o) {
    var d, P, big; if (k === 'aurochs') { k = 'cow'; o = Object.assign({}, o, { bred: 0 }); } if (!KIND[k]) k = 'dog';
    if (k === 'hen') return { px: henPx(o), mid: o.young ? 6 : 8, foot: 15, tie: [6, 10], seat: null, up: 0 };
    if ((o.dir === 0 || o.dir === 1) && VIEW[k] && !o.young && o.pose !== 'graze' && o.pose !== 'lie') { d = VIEW[k]; big = (o.pose === 'walk' || o.pose === 'run') && o.frame & 1 ? 1 : 0; return { px: facingPx(k, o, o.dir === 1, o.only), mid: d.w / 2 - 0.5, foot: d.foot + TOP, tie: [d.w / 2, d.tie - 4 + TOP], seat: d.seat ? [d.w / 2, (o.dir === 1 && d.back || d.seat) + TOP] : null, up: big + (o.big | 0) }; }
    d = o.young && KIND[k].young || KIND[k]; P = sidePx(k, o, d); big = o.pose === 'walk' ? WALK[o.frame & 3][4] : o.pose === 'run' ? RUN[o.frame & 3][4] : 0;
    if (o.only === 'peek') P.d = P.d.map(function (c, i) { return i % d.w < d.torso.x + 5 && (i / d.w | 0) < d.torso.y + 6 ? c : '.'; });
    return { px: P, mid: d.mid, foot: d.foot, tie: o.pose === 'graze' && d.low ? d.low.tie : o.pose === 'run' && d.fore ? d.fore.tie : d.tie, seat: d.seat, up: o.pose === 'lie' ? d.torso.y + d.torso.rows.length - 1 - d.foot : big + (o.young ? 0 : o.big | 0) };
  }
  /* An animal as a picture cut to its size. ax, ay: the spot on the ground it stands on; tx, ty: where a rope is tied; sx, sy: where one sits. */
  G._.beastPic = function (k, o) {
    o = o || {}; var s = sheetOf(k, o), p = s.px.outline(), x0 = p.w, y0 = p.h, x1 = 0, y1 = 0, x, y, q, flip = o.dir === 3, low = s.pose === 'graze' ? 0 : s.up;
    for (y = 0; y < p.h; y++) for (x = 0; x < p.w; x++) if (p.d[y * p.w + x] !== '.') { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    q = new G.Px(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); q.blit(p, -x0, -y0); if (flip) q = q.flip();
    function fx(v) { v -= x0; return flip ? q.w - 1 - v : v; }
    return { px: q, ax: fx(s.mid), ay: s.foot - y0, tx: fx(s.tie[0]), ty: s.tie[1] - y0 - low, sx: s.seat ? fx(s.seat[0]) : 0, sy: s.seat ? s.seat[1] - y0 - s.up : 0 };
  };
  G._.beastPx = function (k, o) { return G._.beastPic(k, o).px; };
  var kept = new Map();
  function keyOf(k, o) { var c = o.coat || {}; return k + (o.young ? 'y' : '') + (o.sex || 'f') + (o.pose || 'stand') + (o.frame | 0) + (o.dir === undefined ? 2 : o.dir) + '|' + c.base + ',' + c.spots + ',' + c.mane + '|' + (o.bred | 0) + (o.v | 0) + (o.big | 0) + (o.wool | 0) + (o.shorn ? 's' : '') + (o.milk === 0 ? 'm' : '') + (o.halter ? 'h' : '') + (o.sleep ? 'z' : '') + (o.tack || '') + (o.only || '') + (o.ridden ? 'r' : ''); }
  /* The same with a canvas (img) in place of the picture made of letters. Made once and kept. */
  G._.beastArt = function (k, o) {
    o = o || {}; var key = keyOf(k, o), a = kept.get(key), c; if (a) return a;
    a = G._.beastPic(k, o); c = a.px.canvas(); a.img = c; a.w = c.width; a.h = c.height; a.px = null; if (kept.size > 1600) kept.clear(); kept.set(key, a); return a;
  };
  /* Everything one can see of an animal of the world, apart from what it is doing. */
  var GROWN = { horse: 3, donkey: 2.6, cow: 2, sheep: 0.9, goat: 0.9, pig: 0.8, dog: 0.8, wolf: 1.1, hen: 0.4 };
  G._.beastAge = G._.beastAge || function (b) { return G.since && G.S ? G.since(b.born) : 5; };
  G._.beastLook = function (b) {
    var g = b.g || {}, wild = b.st === 'wild' && !b.town, k = b.k === 'dog' && wild ? 'wolf' : b.k, c = G.coatOf ? G.coatOf(b) : null, l = COATS[k] || COATS.cow, n = Math.floor(hash(b.id, 3, 61) * 97), calm = g.calm === undefined ? 0.4 : g.calm, last = b.last || {}, age = G._.beastAge(b), bred;
    if (!c) { c = wild ? l[0] : l[n % l.length]; c = { base: c[0], spots: c[1], mane: c[2] }; }
    bred = c.bred !== undefined ? c.bred : b.bred !== undefined ? b.bred : wild ? 0 : calm > 0.66 ? 2 : calm > 0.44 ? 1 : 0;
    if (wild && k === 'cow') k = 'aurochs';
    return { k: k, coat: c, sex: b.sex === 'm' ? 'm' : 'f', young: !b.gone && age < ((G.HERDKINDS && G.HERDKINDS[b.k] && b.k !== 'hen' ? G.HERDKINDS[b.k].grown : GROWN[k === 'aurochs' ? 'cow' : k]) || 1) * 0.8 ? 1 : 0, bred: bred, v: n & 3, big: g.size > 0.72 ? 1 : g.size < 0.24 ? -1 : 0, wool: g.wool === undefined ? 1 : g.wool > 0.64 ? 2 : g.wool > 0.34 ? 1 : 0, shorn: k === 'sheep' && last.shear !== undefined && last.shear !== null && G.since && G.S && G.since(last.shear) < 0.3, milk: last.calf !== undefined && last.calf !== null ? 1 : 0 };
  };

  /* ================================================================ people who sit
     The upper half is drawn as ever, with what they wear on their body and on their head; the leg is new. Letters: A a the thigh, B b below the knee, C c the foot, d e wood. */
  var LEGS = {
    ride: [5, 18, ['..AAAAAa', '.AAAAAa.', '.AAAAa..', '.BBb....', '.BBb....', '.BBb....', 'CCCc....']],
    stool: [4, 18, ['.AAAAAAAa', '.BAAAAAa.', '.BBeeeeed', 'CCC.d..d.']],
    bench: [4, 18, ['.AAAAAAAa', '.BAAAAAa.', '.BBb.....', '.BBb.....', 'CCCc.....']],
    astride: [3, 18, ['..AAAAA....AAAAa..', '.AAA..........AAa.', 'AAA............AAa', 'BB..............Bb', 'BB..............Bb', 'BB..............Bb', 'BB..............Bb', 'CC..............Cc']]
  };
  var BRIGHT = {}; function bright(c) { var q; if (BRIGHT[c] === undefined) { q = G.rgb(c); BRIGHT[c] = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11; } return BRIGHT[c]; }
  function twoTones(px, x0, x1, y0, y1) {
    var n = {}, x, y, c, l; for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { c = px.get(x, y); if (c !== '.' && c !== 'k') n[c] = (n[c] || 0) + 1; } l = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 2);
    if (!l.length) l = ['c']; if (l.length < 2) l.push(DOWN[l[0]] || l[0]); return bright(l[0]) < bright(l[1]) ? [l[1], l[0]] : l;
  }
  /* p on a horse (how: 'ride'), on a stool, on the bench of a wagon. o: dir, frame, stage, fast. 24 wide, the hips at (12, 18). */
  G._.sitterPx = function (p, o) {
    var q = Object.create(p), dir = o.dir === undefined ? 2 : o.dir, side = dir > 1, stage = o.stage || (G.stage ? G.stage(p) : 'adult'), kid = stage === 'child' || stage === 'baby', R, S, L, l, t, a, x, y, P = new G.Px(24, 36), how = o.how || 'ride'; if (stage === 'baby') stage = 'child';
    q.umbrella = null; q.tool = null; q.carry = null;
    S = G._.personPx(q, { dir: side ? 2 : 0, pose: 'stand', frame: 0, stage: stage }); R = G._.personPx(q, { dir: side ? 2 : dir, pose: how === 'stool' || o.fast ? 'work' : side ? 'talk' : 'stand', frame: how === 'stool' || o.fast ? 1 : 0, stage: stage, ribbon: o.ribbon });
    for (y = 0; y < (kid ? 20 : 19); y++) for (x = 0; x < 24; x++) if (R.get(x, y) !== '.') P.set(x, y - (kid ? 1 : 0), R.get(x, y));
    a = twoTones(S, 8, 15, 18, 20); l = twoTones(S, 8, 15, 20, 20); t = twoTones(S, 6, 14, 21, 21); L = new G.Px(24, 36); how = side ? how : 'astride';
    L.stamp(LEGS[how][0], LEGS[how][1] + (dir === 0 && how === 'astride' ? 8 : 0), LEGS[how][2]).swap({ A: a[0], a: a[1], B: l[0], b: l[1], C: t[0], c: t[1] }); P.blit(L.outline(), 0, 0);
    return dir === 3 ? P.flip() : P;
  };

  /* ---- milking: on a stool, a pot between the feet, and thin white lines, left, right, left ---- */
  G._.milkerPx = function (p, o) {
    var P = G._.sitterPx(p, { dir: 2, how: 'stool', stage: o.stage, ribbon: o.ribbon }), f = o.frame & 1;
    P.blit(new G.Px(24, 30).stamp(1, 17, ['dwwwwwc', 'eEEEEdb', '.edddb.', '.edddb.', '..ccb..']).outline(), 0, 0); P.set(f ? 3 : 5, 15, 'w').set(f ? 3 : 5, 16, 'w'); if (f) P.set(5, 16, 'w');
    return o.dir === 3 ? P.flip() : P;
  };
  /* ---- shearing: the sheep sits on its bottom and leans against them, and neither of the two is proud of it. part 0 to 1: how much of the wool is off. ---- */
  var SAT = part(6, 19, `
      ....wwww.....
      ..wwwwwwww...
      33.222222.33.
      .3322222233..
      ...2e22e2....
      ...222222....
      ..w2zzzz2ww..
      .ww2znnz2www.
      wwwwzzzzwwwww
      wwW2222222Www
      wW222222222Ww
      ww222222222ww
      .w222222222w.
      .3222222222.3
      33...333...33
      H.....H.....H`), SHORN = { w: '2', W: '3' };
  G._.shearingPx = function (p, o) {
    var P = new G.Px(36, 38), t = tonesOf('sheep', o), q = Object.create(p), f = o.frame & 1, done = o.part === undefined ? 0.5 : o.part, L, x, y, c, n = Math.round(done * 4); q.umbrella = null; q.tool = null; q.carry = null;
    P.blit(G._.personPx(q, { dir: 0, pose: 'work', frame: 1, stage: o.stage, ribbon: o.ribbon }), 2 + (f ? 1 : 0), 5);
    L = new G.Px(36, 38).stamp(SAT.x, SAT.y, SAT.rows); for (y = 19; y < 36; y++) for (x = 0; x < 36; x++) { c = L.get(x, y); if (c === 'w' || c === 'W') { if (y > 25 && (x - 6) / 13 < done) L.set(x, y, SHORN[c]); } }
    shade(L); L.d.forEach(function (c, i) { if (c !== '.') L.d[i] = t[c] === undefined ? c : t[c]; }); P.blit(L.outline(), 0, 0);
    P.blit(new G.Px(36, 38).stamp(f ? 9 : 7, 27, ['.12', '12.', '4.4', '.4.']).outline(), 0, 0);                    // the shears
    if (n) { L = new G.Px(36, 38).stamp(22, 36 - Math.min(9, 2 + n * 2), ['....www....', '..wwwwWww..', '.wwWwwwwwW.', 'wwwwwWwwwwW', 'wWwwwwwwWww', 'wwwwWwwwwwW', 'WwwwwwwWwWW', '.WWwwwWWWV.', '..VVVVVVV..'].slice(0, 2 + n * 2).slice(-9)); L.d.forEach(function (c, i) { if (c !== '.') L.d[i] = t[c] || c; }); P.blit(L.outline(), 0, 0); }
    return P;
  };
  /* ---- the plow: a beam, a sole, a point of bronze or iron, and two handles worn smooth. It lies between the animal and the one who holds it. ---- */
  G._.plowPx = function (iron) {
    var L = new G.Px(38, 24), a = iron ? '1' : 'v', b = iron ? '3' : 'u';
    L.line(35, 3, 25, 15, 'e').line(36, 3, 26, 15, 'c').line(33, 6, 23, 16, 'd').rect(34, 2, 4, 2, 'e').rect(35, 3, 3, 1, 'c');
    L.line(1, 9, 24, 12, 'e').line(1, 10, 24, 13, 'd').line(1, 11, 24, 14, 'b'); L.line(19, 13, 16, 18, 'd').line(20, 13, 17, 18, 'b'); L.stamp(10, 16, ['......dddddd..', '..aaaaeddddc..'.replace(/a/g, a), 'aaaabbbcccc...'.replace(/a/g, a).replace(/b/g, b), '.bbbb.........'.replace(/b/g, b)]);
    return L.outline();
  };
  /* ---- the wagon, facing left. o: frame 0 to 3 (the wheels), load (two letters for what lies in it) or null, cover, dir ---- */
  function wheel(L, cx, cy, r, f, far) {
    var i, a, c = far ? ['b', 'a', 'a'] : ['e', 'c', 'b'], x, y, d; for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) { d = Math.sqrt(x * x + y * y); if (d < r + 0.4 && d > r - 1.5) L.set(cx + x, cy + y, d > r - 0.6 ? c[2] : x + y < 0 ? c[0] : c[1]); }
    for (i = 0; i < 4; i++) { a = i * Math.PI / 4 + (f || 0) * Math.PI / 16; for (d = 1 - r; d < r; d++) L.set(cx + Math.round(Math.cos(a) * d), cy + Math.round(Math.sin(a) * d), d < 0 ? c[0] : c[1]); } L.rect(cx - 1, cy - 1, 2, 2, far ? 'a' : 'E').set(cx, cy, 'b');
  }
  G._.wagonPx = function (o) {
    var P, L, x, y, t = o.load, f = o.frame | 0; o = o || {};
    if (o.dir === 0 || o.dir === 1) {                                         // from the front and from behind: a box between two wheels
      P = new G.Px(30, 32); L = new G.Px(30, 32); L.rect(3, 15, 3, 13, 'c').rect(3, 15, 1, 13, 'e').rect(5, 15, 1, 13, 'b').rect(24, 15, 3, 13, 'c').rect(24, 15, 1, 13, 'd').rect(26, 15, 1, 13, 'b'); for (y = 15; y < 28; y++) if ((y + f) % 4 === 0) L.rect(3, y, 3, 1, 'a').rect(24, y, 3, 1, 'a'); P.blit(L.outline(), 0, 0);
      if (t) { L = new G.Px(30, 32); L.oval(14.5, 10, 9, 6, t[1] || t[0]).oval(13, 8, 7, 4, t[0]).speckle(t[0], t[1] || t[0], 0.2, 4); P.blit(L.outline(), 0, 0); }
      L = new G.Px(30, 32); if (o.cover) L.oval(14.5, 9, 10, 9, 'E').oval(13, 7, 8, 6, 'w').rect(4, 14, 22, 4, '.'); L.rect(6, 13, 18, 10, 'c'); for (y = 0; y < 3; y++) L.rect(6, 13 + y * 3, 18, 1, 'e').rect(6, 14 + y * 3, 18, 1, 'd').rect(6, 15 + y * 3, 18, 1, 'b'); L.rect(6, 13, 1, 10, 'e').rect(23, 13, 1, 10, 'a').rect(6, 22, 18, 1, 'b').rect(13, 23, 4, 2, 'b'); P.blit(L.outline(), 0, 0); return P;
    }
    if (o.cart) {
      P = new G.Px(56, 36); L = new G.Px(56, 36); wheel(L, 35, 27, 6, f, true); P.blit(L.outline(), 0, 0); if (t) { L = new G.Px(56, 36); L.oval(33, 15, 10, 6, t[1] || t[0]).oval(31, 13, 7, 4, t[0]).rect(16, 18, 38, 8, '.').speckle(t[0], t[1] || t[0], 0.22, 5); P.blit(L.outline(), 0, 0); }
      L = new G.Px(56, 36).line(1, 22, 22, 23, 'e').line(1, 23, 22, 24, 'c'); for (y = 0; y < 3; y++) L.rect(20, 17 + y * 3, 25, 1, 'e').rect(20, 18 + y * 3, 25, 1, 'd').rect(20, 19 + y * 3, 25, 1, 'b'); [20, 31, 43].forEach(function (i) { L.rect(i, 16, 2, 10, 'd').rect(i, 16, 1, 10, 'e'); }); P.blit(L.outline(), 0, 0); L = new G.Px(56, 36); wheel(L, 32, 28, 6, f); P.blit(L.outline(), 0, 0); return o.dir === 3 ? P.flip() : P;
    }
    P = new G.Px(56, 36); L = new G.Px(56, 36); wheel(L, 21, 28, 5, f, true); wheel(L, 44, 27, 6, f, true); L.line(1, 25, 16, 26, 'd').line(1, 26, 16, 27, 'b'); P.blit(L.outline(), 0, 0);
    if (t && !o.cover) { L = new G.Px(56, 36); L.oval(35, 13, 14, 8, t[1] || t[0]).oval(32, 11, 11, 6, t[0]).rect(16, 18, 38, 8, '.'); L.speckle(t[0], t[1] || t[0], 0.22, 5).speckle(t[1] || t[0], t[0], 0.2, 7); P.blit(L.outline(), 0, 0); }
    if (o.cover) { L = new G.Px(56, 36); for (y = 1; y < 18; y++) { x = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((17 - y) / 17, 2.6))) * 3); L.rect(21 - x + 2, y, 29 + x, 1, y < 3 ? 'w' : y < 11 ? 'E' : 'e'); } for (x = 0; x < 4; x++) L.rect(21 + x * 9, 2, 1, 16, 'd').rect(22 + x * 9, 2, 2, 9, 'w'); P.blit(L.outline(), 0, 0); }
    L = new G.Px(56, 36); for (y = 0; y < 3; y++) L.rect(19, 17 + y * 3, 33, 1, 'e').rect(19, 18 + y * 3, 33, 1, 'd').rect(19, 19 + y * 3, 33, 1, 'b'); [19, 30, 41, 50].forEach(function (i) { L.rect(i, 16, 2, 10, 'd').rect(i, 16, 1, 10, 'e').rect(i + 1, 25, 1, 1, 'a'); }); L.rect(11, 19, 8, 2, 'd').rect(11, 19, 8, 1, 'e').rect(12, 21, 1, 4, 'b').rect(11, 24, 10, 1, 'b'); P.blit(L.outline(), 0, 0);
    L = new G.Px(56, 36); wheel(L, 18, 29, 5, f); P.blit(L.outline(), 0, 0); L = new G.Px(56, 36); wheel(L, 45, 28, 6, f); P.blit(L.outline(), 0, 0);
    return o.dir === 3 ? P.flip() : P;
  };

  G._.BEASTCOATS = COATS; G._.beastKinds = KIND; G._.beastRamp = function (k, c) { return ramp(k, c); };
  if (G.on) G.on('loaded', function () { kept.clear(); });
})();
