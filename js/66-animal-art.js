/* Rocks, ores, the things of shore and water, and every animal, drawn as rows of palette letters.
   Light comes from the top left; the ink line round each shape is added by G._.nodePx and G._.animalPx. */
(function () {
  'use strict';

  /* ================================================================ shared helpers */

  /* Lay one loose thing (a stone, a lump, a shell) over what is already there, its lower left corner at (x, bottom).
     Its line (ink, unless told otherwise) is drawn only where it overlaps something; the outer line comes later, once for the whole pile. */
  function lay(px, art, x, bottom, line) {
    var one = new G.Px(art.w + 2, art.h + 2).blit(art, 1, 1).outline('#'), i, j, c, u, v;
    for (j = 0; j < one.h; j++) for (i = 0; i < one.w; i++) {
      c = one.get(i, j); u = x - 1 + i; v = bottom - art.h + j;
      if (c === '#') { if (px.get(u, v) !== '.') px.set(u, v, line || 'k'); } else if (c !== '.') px.set(u, v, c);
    }
  }

  /* Snow lying on a thing: deep where the top is level, a dusting where it is steep, with a blue shadow along its lower edge.
     The pale stone straight under it steps down a tone, or white snow would be lost on it. */
  function snowed(art) {
    var p = art.clone(), top = [], x, y, n, i;
    for (x = 0; x < p.w; x++) { for (y = 0; y < p.h && art.get(x, y) === '.'; y++); top[x] = y; }
    for (x = 0; x < p.w; x++) {
      n = Math.max(Math.abs(top[x] - (x ? top[x - 1] : 99)), Math.abs(top[x] - (x < p.w - 1 ? top[x + 1] : 99)));
      n = n > 1 || p.h < 5 ? 1 : p.h > 6 ? 3 : 2;
      for (i = 0; i < n; i++) if (art.get(x, top[x] + i) !== '.') p.set(x, top[x] + i, i && i === n - 1 ? 'O' : 'w');
      for (y = top[x] + n; 'w1'.indexOf(art.get(x, y)) >= 0; y++) p.set(x, y, '2');
    }
    return p;
  }

  function look(o, n) { return Math.min(n - 1, Math.floor(o.v * n)); }          // which of n looks this one has
  var TURF = [{ i: 'j', h: 'i', g: 'h' }, {}, { i: 'E', h: 'e', g: 'd' }, { i: 'w', h: 'O', g: 'o' }];       // the colours of grass, season by season

  /* A place where things lie in a pile. parts: {name: rows}. plans: one per look, chosen by o.v; each is a list, back to front,
     of [part, x, bottom, from, to]: the part is there while the share left of the pile is between `from` and `to` (0 to 1).
     def.caps: snow lies on the parts in winter. def.over paints last. */
  function pile(id, def, parts, plans) {
    var art = {}, white = {}, name;
    for (name in parts) { art[name] = G.Px.rows(parts[name]); if (def.caps) white[name] = snowed(art[name]); }
    G.defNode(id, Object.assign({
      snow: false,
      draw: function (px, o) {
        plans[look(o, plans.length)].forEach(function (p) {
          if (o.full >= (p[3] || 0) && o.full <= (p[4] || 1)) lay(px, (o.season === 3 && white[p[0]]) || art[p[0]], p[1], p[2]);
        });
        if (def.over) def.over(px, o);
      }
    }, def));
  }

  /* ================================================================ rocks and flint */

  pile('rocks', {
    sw: 18, sh: 16, caps: true,
    over: function (px, o) {                                        // grass has taken root between some of them
      var n = look(o, 4);
      if (n > 1 && o.full > 0.5 && o.season < 3) px.stamp(n === 2 ? 5 : 6, 12, ['.i..i.', 'ih.ihi', 'hhihhh']).swap(TURF[o.season]);
    }
  }, {
    broad: [
      '....wwww....',
      '..ww1111122.',
      '.w1111112223',
      'w11111122233',
      '111111222333',
      '2wwww2223344',
      '122222333344',
      '122223334444',
      '222253344445',
      '222533334455',
      '.22233334455',
      '..333444455.'
    ],
    tall: [
      '...ww.....',
      '..w111....',
      '.w11112...',
      '.w11112233',
      'w111122233',
      'w111222334',
      '1112w23334',
      '1222223344',
      '1222233344',
      '2222333445',
      '2225233445',
      '3252333455',
      '.333334455',
      '..3344455.'
    ],
    block: [
      '.wwwwww..',
      'w11111122',
      '111112233',
      '2222w2334',
      '122222344',
      '222223345',
      '.33344455'
    ],
    round: [
      '..wwww...',
      '.w111122.',
      'w11112233',
      '1222w2334',
      '122223344',
      '222233445',
      '.33334455'
    ],
    wedge: [
      '...www...',
      '.ww1112..',
      'w1111223.',
      '122222333',
      '222223344',
      '.33334455'
    ],
    cobble: [
      '..www.',
      '.w1122',
      'w11223',
      '122234',
      '222344',
      '.33445'
    ],
    small: [
      '.www.',
      'w1123',
      '12234',
      '.3345'
    ],
    pebble: [
      '.w1.',
      '1223',
      '.345'
    ]
  }, [
    [['broad', 1, 13, 0.9], ['wedge', 3, 11, 0.5, 0.9], ['round', 8, 14, 0.3], ['cobble', 1, 14, 0.3], ['small', 2, 14, 0, 0.2], ['pebble', 10, 14, 0, 0.2]],
    [['tall', 6, 14, 0.9], ['cobble', 8, 12, 0.5, 0.9], ['block', 1, 14, 0.3], ['small', 11, 14, 0], ['pebble', 5, 14, 0, 0.2]],
    [['round', 8, 9, 0.9], ['broad', 2, 13, 0.5], ['block', 4, 14, 0.3, 0.5], ['cobble', 11, 14, 0.3], ['pebble', 1, 14], ['small', 9, 14, 0, 0.2]],
    [['tall', 3, 14, 0.9], ['round', 3, 13, 0.5, 0.9], ['wedge', 8, 14, 0.3], ['small', 1, 14], ['pebble', 11, 14, 0, 0.2]]
  ]);

  /* Dark glassy chips lying about, each with one glint on its sharp edge and a bit of its pale outer skin. */
  pile('flintbed', { sw: 16, sh: 12, flat: true, caps: true }, {
    dart: [
      '.2...',
      '.w3..',
      '2345.',
      '23445',
      '23455',
      'e455.'
    ],
    blade: [
      '.....2.',
      '...w24.',
      '..23445',
      '.234455',
      'e34455.',
      '.e55...'
    ],
    wedge: [
      '...w2..',
      '.22344.',
      '2344455',
      'e34555.',
      '.e55...'
    ],
    chip: [
      '..2.',
      'w345',
      'e455'
    ],
    sliver: [
      '.23',
      'w45'
    ]
  }, [
    [['dart', 1, 6, 0.6], ['blade', 7, 6, 0.9], ['wedge', 8, 10, 0.3], ['chip', 3, 10], ['sliver', 7, 3, 0, 0.6]],
    [['blade', 1, 7, 0.3], ['dart', 10, 6, 0.9], ['wedge', 7, 10, 0.6], ['chip', 2, 10, 0.6], ['sliver', 9, 10, 0, 0.6]],
    [['wedge', 6, 6, 0.6], ['dart', 1, 7, 0.9], ['blade', 7, 10, 0.3], ['chip', 3, 10], ['sliver', 10, 4, 0, 0.6]],
    [['chip', 2, 4], ['dart', 9, 6, 0.9], ['blade', 1, 10, 0.3], ['wedge', 8, 10, 0.6], ['sliver', 9, 10, 0, 0.6]]
  ]);

  /* ================================================================ ore boulders */

  /* The same picture without some of its columns and rows, still standing on the ground: a slimmer or a lower boulder from one drawing. */
  function less(p, cols, rows) {
    var q = new G.Px(p.w, p.h), x, y, u, v = rows.length;
    for (y = 0; y < p.h; y++) {
      if (rows.indexOf(y) >= 0) continue;
      for (x = 0, u = cols.length >> 1; x < p.w; x++) if (cols.indexOf(x) < 0) q.set(u++, v, p.get(x, y));
      v++;
    }
    return q;
  }

  /* A boulder with its ore. dig: tests (x, y) for the pieces of the ore, in the order they are taken out. gone(letter, x, y) says what is
     left where a piece has been. looks: small things lying at its foot, one list of [part, x, bottom] per look; plain stones stay, bits of
     ore go with the last of it. The second look is the one shown on cards, so it is the plainest; the third is slim, the fourth low. */
  function boulder(id, rows, dig, gone, parts, looks) {
    var art = { stone: G.Px.rows(['.w11.', 'w1223', '12234', '.3445']), dark: G.Px.rows(['.23..', '23344', '34455']) }, name;
    for (name in parts) art[name] = G.Px.rows(parts[name]);
    G.defNode(id, {
      sw: 18, sh: 18, snow: false,
      draw: function (px, o) {
        var n = look(o, 4), p = G.Px.rows(rows), white = o.season === 3 ? snowed : function (a) { return a; }, dug = Math.round((1 - o.full) * dig.length);
        dig.slice(0, dug).forEach(function (inside) {
          for (var y = 0; y < p.h; y++) for (var x = 0; x < p.w; x++) if (inside(x, y)) p.set(x, y, gone(p.get(x, y), x, y));
        });
        if (id === 'ironrock' && !(o.full > 0)) p.swap({ v: '1', u: '2', t: '3', b: '4', a: 'K', S: '1', s: '2' });      // empty: only rock with holes in it
        if (n > 1) p = n === 2 ? less(p, [5, 11], []) : less(p, [], [5, 10]);
        px.blit(white(p), 0, 0);
        looks[n].forEach(function (l) { if (dug < dig.length || !parts[l[0]]) lay(px, white(art[l[0]]), l[1], l[2]); });
      }
    });
  }
  /* What digging leaves in solid rock: the ore's lights turn dark and its darks turn lighter, so the same shape reads as a hollow. */
  function hollow(map) { return function (c) { return map[c] || c; }; }

  boulder('copperrock', [
    '..................',
    '....wwww..........',
    '...w11112..FF.....',
    '..w111112.FHuF....',
    '.w1111112FHusF33..',
    '.w1111122FusSF223.',
    '.1111112FHuSsF233.',
    '.111122FusSuF2334.',
    '.1ww2FFuSsutF3344.',
    '.122FHusSuFD33445.',
    '.122FHuSutFF33445.',
    '.22FHusutFHHF3445.',
    '.2FFuSuFFHusF4455.',
    '.2FHusuFDFuSu4455.',
    '.2FuutFD33tutD455.',
    '..FFFD33333DD455..',
    '...3333344445555..',
    '..................'
  ], [
    function (x, y) { return x > 8 && y > 10; },
    function (x, y) { return x - y > 5; },
    function (x, y) { return x - y < -4; },
    function () { return true; }
  ], hollow({ F: '4', H: '5', D: '3', S: '5', s: '5', u: '5', t: '4' }), {
    lump: ['.Fuu.', 'FHuSs', '.DFut']
  }, [[['stone', 12, 16]], [], [['lump', 9, 16]], [['stone', 9, 16], ['lump', 12, 16]]]);

  boulder('tinrock', [
    '..................',
    '..........w.......',
    '.........ww2......',
    '.........wO3......',
    '....333.wwO23.....',
    '...33344wwO234....',
    '..3w444445O345....',
    '..ww24444454w4....',
    '.3wO2344444ww244..',
    '.wwO2345444wO2344.',
    '.4wO3454444wO2345.',
    '.44O344w4444O3455.',
    '.34454ww244454555.',
    '.34444wO234444455.',
    '.4445445O34455555.',
    '.5444444544554555.',
    '..5544455555455...',
    '..................'
  ], [
    function (x, y) { return x > 4 && x < 10 && y > 10; },
    function (x, y) { return x < 5 && y < 12; },
    function (x, y) { return x > 9 && y > 6; },
    function (x, y) { return x > 6 && y < 7; }
  ], function (c, x, y) {
    return 'wO23'.indexOf(c) < 0 ? c : y < 5 ? '.' : (x + y) % 4 ? '4' : '5';                    // plain rock again, and nothing where a crystal stood up into the air
  }, {
    chip: ['.w..', 'wO2.', 'wO23']
  }, [[['chip', 12, 16]], [], [['dark', 1, 16]], [['dark', 11, 16], ['chip', 2, 16]]]);

  boulder('coalrock', [
    '..................',
    '........wwww......',
    '.......w1112kk....',
    '...www.w112k3kk...',
    '..w111ww12k34kkk..',
    '..w11112kkk4kkk3k.',
    '.w1111k3kkkkkk34k.',
    '.w112k34kkkk3k5k2.',
    '.111kk5kkk3k4kkk2.',
    '.12kkkkkk34kkkk23.',
    '.2k3kkk3kk5kkk223.',
    '.k34kk34kkkkk2233.',
    '.kk5kkk5kkkk22333.',
    '.kkkk3kkkkk222334.',
    '.k3kk4kkk22233344.',
    '.kk4kkk2222333445.',
    '..kkkkk233334455..',
    '..................'
  ], [
    function (x, y) { return x - y > 5; },
    function (x, y) { return x - y < -5; },
    function (x, y) { return x + y < 27; }                     // not the shadow at the foot, which shares a letter with the coal
  ], hollow({ k: '5', 5: '4' }), {
    lump: ['..34.', '.35kk', '34kkk', 'kkkk5'],
    bit: ['.3k', 'k5k']
  }, [[['lump', 10, 16]], [['lump', 12, 16], ['bit', 8, 16]], [['stone', 12, 16], ['bit', 8, 16]], [['stone', 9, 16], ['lump', 12, 16]]]);

  boulder('ironrock', [
    '..................',
    '......vvu.........',
    '....vvuuutt.......',
    '...vuuuuuttb......',
    '..vuuuuuttttbbb...',
    '..uuuutttt33bbbb..',
    '.vuuuttt331w3bbbb.',
    '.uuutt331w1344bbb.',
    '.uuttt43113344bbb.',
    '.uttttt44344bbbba.',
    '.t3tttttttttbbbba.',
    '.31w3ttuuutttbbba.',
    '.b4134tttttttbbaa.',
    '.bb443ttttbb33baa.',
    '.bbbttttttb3144aa.',
    '..bbbtttbbbb44aa..',
    '....bbbbbbbbaa....',
    '..................'
  ], [
    function (x, y) { return x > 8 && y > 11; },
    function (x) { return x < 6; },
    function () { return true; }
  ], hollow({ w: 'a', 1: 'a', 3: 'a', 4: 'b' }), {
    lump: ['.uu..', 'vutt.', 'utt3b', '.bbba']
  }, [[['lump', 1, 16]], [], [['lump', 12, 16]], [['stone', 1, 16], ['lump', 11, 16]]]);

  boulder('goldrock', [
    '..................',
    '..........w3......',
    '.........w234.....',
    '........w2vx44....',
    '.......w2vXxv45...',
    '......w23wXvvu45..',
    '...w3w223wvvut45..',
    '..w2332231xXvut45.',
    '..23333312Xxvvu45.',
    '.w23333wxxvvvt455.',
    '.23333w1Xxvut4455.',
    '.2333wxXxvut44455.',
    '.3334w1vvut44x445.',
    '.344441uut44xXv45.',
    '.34454w1444wvvut5.',
    '.444444444441uut5.',
    '..44444455555555..',
    '..................'
  ], [
    function (x, y) { return x > 10 && y > 11; },
    function (x, y) { return x - y < 1; },
    function () { return true; }
  ], hollow({ X: '5', x: '5', v: '5', u: '5', t: '4' }), {
    nugget: ['.xv.', 'xXvu', '.vut']
  }, [[['dark', 1, 16]], [], [['nugget', 2, 16]], [['dark', 12, 16], ['nugget', 8, 16]]]);

  /* White rock in layers, the bottom of an old sea. It is taken away from the top, block by block, until only the lowest step is left. */
  boulder('limerock', [
    '..................',
    '.......www1.......',
    '.....wwwwww122....',
    '....www1www1223...',
    '....1ww2wE11223...',
    '...h33233324334...',
    '.ihwww1wwwww1123..',
    '.w1wwwwwwww11223..',
    '.www2222ww2112333.',
    '.w12wEE2ww2112234.',
    '.ww2w22www1122334.',
    '.3323323343334434.',
    '.wwww1wwwwww11223.',
    '.w1ww2www1ww12233.',
    '.wwww2wEwww112334.',
    '.12wwwwwww1123344.',
    '..3343233434444...',
    '..................'
  ], [
    function (x, y) { return y < 6 && x > 9; },
    function (x, y) { return y < 6; },
    function (x, y) { return y < 12 && x > 9; },
    function (x, y) { return y < 12; }
  ], function () { return '.'; }, {
    block: ['.www.', 'wwww2', 'w1122', '.223.'], bit: ['.w1', 'w12']
  }, [[['bit', 13, 16]], [], [['block', 1, 16]], [['bit', 12, 16], ['block', 13, 16]]]);

  /* Silver runs through dark rock in threads that glitter when one walks past. */
  boulder('silverrock', [
    '..................',
    '......4444........',
    '....44555544..w...',
    '...4555555554wwO..',
    '..455555ww555Kw...',
    '..45555ww12555K...',
    '.45555ww125555KK..',
    '.4555ww12555w5KK..',
    '.555ww12555ww1KKK.',
    '.55www1555ww12KKK.',
    '.55w1w2w5www25KKK.',
    '.5ww125ww1w1255KK.',
    '.5w12555ww1255wKK.',
    '.K125555w1255w1KK.',
    '.KK5555w1255w12KK.',
    '..KKK55125KK12KK..',
    '...KKKKKKKKKKKK...',
    '..................'
  ], [
    function (x, y) { return x > 11 && y > 11 || y < 5 && x > 12; },
    function (x, y) { return x + y < 15; },
    function () { return true; }
  ], function (c, x, y) { return y < 5 && x > 12 ? (c === '4' || c === 'K' ? c : '.') : { w: 'K', O: 'K', 1: 'K', 2: '3' }[c] || c; }, {
    chip: ['.w1.', 'w125', '.25K']
  }, [[['dark', 1, 16]], [], [['chip', 2, 16]], [['chip', 12, 16], ['dark', 8, 16]]]);

  /* Cinnabar: red as nothing else in the hills, in splinters that stand up out of pale rock. */
  boulder('redrock', [
    '..................',
    '.........S........',
    '........Ssr.......',
    '...S....Ssrq......',
    '..Ssr..Sssrq......',
    '..Ssrq.Ssrrq.S....',
    '...ssrqSsrrqSsr...',
    '.22ssrrSsrrqSsrq..',
    '.122srrqsrrqsrrq..',
    '.1122srrqsrqsrrq3.',
    '.11222rrqsrqrrq33.',
    '.12222srrqrqrq334.',
    '.122S23srrqqq3344.',
    '.22Srq3qsrq333445.',
    '.222qq33qq33Sr445.',
    '..22333333444q55..',
    '...333344445555...',
    '..................'
  ], [
    function (x, y) { return x > 11 && y > 2; },
    function (x, y) { return x < 7; },
    function () { return true; }
  ], function (c, x, y) { return 'Ssrq'.indexOf(c) < 0 ? c : y < 10.6 - Math.abs(x - 8.5) * 0.45 ? '.' : (x * 2 + y) % 5 < 2 ? '5' : '4'; }, {
    shard: ['.S..', 'Ssr.', 'srrq', '.qq.']
  }, [[['stone', 12, 16]], [], [['shard', 1, 16]], [['stone', 1, 16], ['shard', 12, 16]]]);

  /* ================================================================ clay, sand, shells, oil */

  /* A bank of red clay in layers under a cover of turf, and the fat wet lumps that came out of it, pressed and dented by hand. */
  pile('claybank', { sw: 16, sh: 12, caps: true, over: function (px, o) { px.swap(TURF[o.season]); } }, {
    left: [
      '.iihhh........',
      'ihhhhhhhii....',
      'hgghhghhhhhii.',
      'sSgtghhghhhhhh',
      'sSsttggtghhghg',
      'ssttttttttgtgb',
      'bbttttttttttbb',
      'stbbbbttttbbbb',
      'ssttttbbbbsttb',
      'sttttttttttttb'
    ],
    right: [
      '........iihh..',
      '...iiihhhhhhh.',
      '.iihhhhhghhhhg',
      'hhghhggtgghgtb',
      'gstggttttttttb',
      'sSsttttttttttb',
      'ssttttttttbbbb',
      'bbbbbttbbbssbb',
      'sstttbbssttttb',
      'stttttttttttbb'
    ],
    ledge: [
      '..iihhhh...',
      'ihhhhhhhhi.',
      'hgghhghhhgh',
      'sSsggttggtb',
      'ssttttttttb',
      'bbbttttbbbb',
      'ssttbbbsttb',
      'sttttttttbb'
    ],
    step: [
      '.iihhh...',
      'hhghhghhi',
      'sSgttggtb',
      'ssttttbbb',
      'bbbttttbb'
    ],
    scar: [
      '.ihhhhi..',
      'hggtgghhg',
      'sttttttbb'
    ],
    lump: [
      '.ssst.',
      'sSsttt',
      'sttbbt',
      'ttttsb',
      '.tbbb.'
    ],
    bit: [
      '.st.',
      'sttb',
      '.bb.'
    ]
  }, [
    [['left', 1, 10, 0.9], ['ledge', 1, 10, 0.6, 0.9], ['step', 1, 10, 0.3, 0.6], ['scar', 2, 10, 0, 0.3], ['lump', 9, 10, 0.3], ['bit', 10, 10, 0, 0.3]],
    [['right', 1, 10, 0.9], ['ledge', 4, 10, 0.6, 0.9], ['step', 6, 10, 0.3, 0.6], ['scar', 5, 10, 0, 0.3], ['lump', 1, 10, 0.3], ['bit', 2, 10, 0, 0.3]],
    [['left', 1, 10, 0.9], ['ledge', 1, 10, 0.6, 0.9], ['step', 1, 10, 0.3, 0.6], ['scar', 1, 10, 0, 0.3], ['lump', 7, 10, 0.3, 0.9], ['bit', 11, 10]],
    [['right', 1, 10, 0.9], ['ledge', 4, 10, 0.6, 0.9], ['step', 6, 10, 0.3, 0.6], ['scar', 6, 10, 0, 0.3], ['bit', 4, 10, 0.3, 0.9], ['bit', 1, 10]]
  ]);

  /* Heaps the wind has blown together, slopes hollowed towards the foot, a few dark grains in the pale ones. */
  pile('sandbar', { sw: 16, sh: 10, flat: true, caps: true }, {
    dune: [
      '.....XX.......',
      '.....XEe......',
      '....XEEed.....',
      '...XEEEedd....',
      '..XEEdEEedd...',
      '.XEEEEEEeeddd.',
      'XEEdEEEEEEeedd',
      '.eeeeeeeeeeee.'
    ],
    drift: [
      '....XX....',
      '...XEEd...',
      '..XEEEdd..',
      '.XEEEEeed.',
      'XEEdEEEeed',
      '.eeeeeeee.'
    ],
    heap: [
      '..XX..',
      '.XEEd.',
      'XEEEed',
      '.eeee.'
    ]
  }, [
    [['dune', 1, 8, 0.9], ['drift', 3, 8, 0.6, 0.9], ['heap', 5, 8, 0, 0.6]],
    [['drift', 5, 7, 0.6], ['drift', 1, 8, 0.3], ['heap', 9, 8]],
    [['drift', 4, 6, 0.6], ['heap', 1, 8, 0.3], ['heap', 9, 8]],
    [['heap', 1, 6, 0.9], ['dune', 1, 8, 0.6], ['drift', 4, 8, 0.3, 0.6], ['heap', 2, 8, 0, 0.6]]
  ]);

  /* Shells washed up together; how many lie there shows how many are left to pick up. */
  pile('shells', { sw: 16, sh: 10, flat: true }, {
    fan: [
      '.wSwSw.',
      'wSwSwSs',
      'wSwSwSs',
      '.SwSws.',
      '..wSs..',
      '.sSSss.'
    ],
    whelk: [
      '..wEEe.',
      '.wEcccE',
      'wEcEEcd',
      'EEcEcEd',
      'dEEcEEd',
      '.ddddd.'
    ],
    mussel: [
      '.onm.',
      'onmml',
      '.mml.'
    ],
    pink: [
      '.wB.',
      'wBCB',
      '.CA.'
    ],
    snail: [
      '.EE.',
      'Eded',
      'edcd'
    ],
    tiny: [
      '.w.',
      'wSs'
    ]
  }, [
    [['fan', 1, 6, 0.3], ['whelk', 8, 7, 0.6], ['mussel', 3, 8, 0.9], ['tiny', 12, 8, 0, 0.9]],
    [['whelk', 1, 7, 0.3], ['fan', 8, 6, 0.6], ['pink', 7, 8, 0.9], ['snail', 11, 8]],
    [['mussel', 1, 4, 0.6], ['fan', 6, 6, 0.3], ['snail', 11, 8, 0.9], ['tiny', 3, 8]],
    [['whelk', 8, 6, 0.6], ['fan', 1, 7, 0.3], ['pink', 11, 8], ['tiny', 8, 8, 0.9]]
  ]);

  /* Crude oil welling up in stained earth: black, with a hard white shine on one side and the colours of its film on the other.
     Taken away it shrinks to a few small pools. Listed from empty to full, the full one in two shapes. */
  var OIL = [[
    '.....bbbbbb.....',
    '..bbKkbbbbbbb...',
    '.abbbbbbkKbbba..',
    '..aabbbbbbaa....'
  ], [
    '....bbbbbb......',
    '..bbKKKKbbbbbb..',
    '.bbKw1kkKbbbbbb.',
    '.abbkkznmkbkKba.',
    '..aabbbbbbbbaa..'
  ], [
    '....bbbbbbbb....',
    '..bbKKKKbbbbbb..',
    '.bKkw1kkKKKkKbb.',
    '.bkk1kkkkzzAkKb.',
    '.abKkkkzznmFkba.',
    '..aabbbbbbbbaa..'
  ], [
    '...bbbbb........',
    '..bKKKKKbbbbb...',
    '.bKkkkkkKKKKKb..',
    '.bkw1kkkkkzzAKb.',
    '.bK1kkkkzznnmzb.',
    '..bKkkkkznmFFKb.',
    '...bbKKkkkKKbb..',
    '.....bbbbbbb....'
  ], [
    '......bbbbb.....',
    '..bbbbKKKKKbb...',
    '.bKKKKkkkkkkKb..',
    '.bkw1kkkkkkkkKb.',
    '.bk1kkkzzAAkkkb.',
    '.bKkkkznnmmzkKb.',
    '..bKKkknFFFKbb..',
    '...bbbbbbbbb....'
  ]];
  G.defNode('oilseep', {
    sw: 16, sh: 10, flat: true, snow: false,
    draw: function (px, o) {
      var left = Math.round(o.full * 3), art = OIL[left === 3 ? 3 + look(o, 4) % 2 : left];
      px.stamp(0, 9 - art.length, art);
      if (o.season === 3) px.snow(1);
    }
  });

  /* Rings where a fish has just taken a fly, and the dark shape of the shoal below. No ink line: it is all water. */
  G.defNode('fishing', {
    sw: 16, sh: 14, flat: true, snow: false, line: false,
    draw: function (px, o) {
      var n = look(o, 4), big = G.Px.rows(['...llll...l', '.llmmmmllll', 'lOmmmmmmml.', '.llmmmmllll', '...llll...l']), small = G.Px.rows(['..mm..m', 'mmmmmm.', '..mm..m']);
      if (n % 2) { big = big.flip(); small = small.flip(); }
      if (o.full >= 0.9) px.blit(small, n % 2 ? 1 : 8, n > 1 ? 3 : 4);
      if (o.full >= 0.3) px.blit(big, [2, 3, 4, 1][n], 8);
      px.stamp([2, 3, 1, 3][n], 0, [
        '...ooooo...',
        '.oo.....oo.',
        'o...OOO...o',
        'o..O...O..o',
        'o...OOO...o',
        '.oo.....oo.',
        '...ooooo...'
      ]);
    }
  });

  /* A nest woven of twigs, with as many eggs as there are to take. Now and then a bird lays blue ones. */
  G.defNode('nest', {
    sw: 16, sh: 12, snow: false,
    draw: function (px, o) {
      var egg = G.Px.rows(['.wE.', 'wEEe', 'wEce', 'EEee', '.ee.']), eggs = Math.round(o.full * 3);
      if (look(o, 4) === 2) egg.swap({ E: 'O', e: 'o', c: 'm' });
      px.stamp(0, 0, [
        '................',
        '.....cdbdcb.....',
        '..cdbaaaaaabcb..',
        '..daaaaaaaaaadc.',
        '.cdaaaaaaaaaaab.',
        '.dcaaaaaaaaaaac.',
        '.cdaaaaaaaaaadb.',
        '.dccaaaaaaaacdc.'
      ]);
      if (eggs > 1) lay(px, egg, 3, 6, 'a');
      if (eggs > 2) lay(px, egg, 9, 6, 'a');
      if (eggs > 0) lay(px, egg, 6, 8, 'a');
      px.stamp(0, 6, [
        '.c............b.',
        '.dcd........dcb.',
        '.cdcddcdcddcdcb.',
        '..bcdcbdcbcdcb..',
        '....bcbbcbcb....'
      ]);
      if (o.season === 3) px.snow(1);
    }
  });

  /* ================================================================ animals, all facing left */

  /* An animal is a body and, for each frame, the legs under it: 0 standing, 1 and 2 walking. A frame with one more row of legs
     than the first lifts the body by a pixel, which gives birds their waddle. With no body every frame is a whole picture.
     `extra` paints last. */
  function animal(id, sw, sh, body, legs, extra) {
    G.defAnimal(id, {
      sw: sw, sh: sh, frames: legs.length,
      draw: function (px, o) {
        var rows = legs[o.frame % legs.length], up = rows.length - legs[0].length;
        px.stamp(0, body.length ? -up : 0, body).stamp(0, body.length ? body.length - up : 0, rows);
        if (extra) extra(px, o);
      }
    });
  }

  animal('deer', 22, 22, [
    '......................',
    '....E...E..E...E......',
    '..E.E...E..E..EE......',
    '..E.dE.dE..dE.dE......',
    '..dEddEd....dEdd......',
    '....ddd......dd.......',
    '.....cdddcccdcc.......',
    '....cddddccbceb.......',
    '...cdkdddcc.bbb.......',
    '..cddkddccc...........',
    '.aadddddccdddddd......',
    '.aeeeddccdeddeddedw...',
    '...EEEeccddddddddcwE..',
    '.....eecccecceccccwE..',
    '......ecccccccccccc...',
    '......ccbeeeeebbccc...'
  ], [
    ['......cc.b...b..ccc...', '......cc.b...b...cc...', '......cc.b...b...cc...', '......cc.b...b...cc...', '......aa.a...a...aa...'],
    ['.....ccc.b...b..cccc..', '.....cc...b.b....ccc..', '....cc....b.b.....cc..', '....cc....b.b.....cc..', '....aa....a.a.....aa..'],
    ['.....bbcc....ccbbb....', '....bb.cc....cc.bb....', '....b..cc....cc..bb...', '....b..cc....cc...b...', '....a..aa....aa...a...']
  ], function (px, o) {                                  // the spots fade in the winter coat
    if (o.season === 3) for (var y = 11; y < 14; y++) for (var x = 9; x < 17; x++) if (px.get(x, y) === 'e') px.set(x, y, y < 13 ? 'd' : 'c');
  });

  animal('rabbit', 12, 13, [], [
    [
      '............',
      '............',
      '............',
      '..de.cb.....',
      '..dS.cb.....',
      '..dS.cb.....',
      '..dddcc.....',
      '.ddddddcdd..',
      '.dkdddddddc.',
      '.Sdddcddddw.',
      '..EEddccdcw.',
      '..EEecccbb..'
    ], [                                                 // in the air, stretched out
      '............',
      '...de.cb....',
      '...dS.cb....',
      '..dS.cb.....',
      '..dddcc.....',
      '.ddddddddd..',
      '.dkddddddcw.',
      '.Sdddddddcw.',
      '.EEEdddcccc.',
      '.EE..E..bcc.',
      '..........b.'
    ], [                                                 // landing, all paws together
      '............',
      '............',
      '............',
      '............',
      '..de.cb.....',
      '..dS.cb.....',
      '..dS.cbdd...',
      '..dddcdddd..',
      '.ddddddddcw.',
      '.dkdddcddcw.',
      '.SEEEdccbb..',
      '..EE..bbb...'
    ]
  ], function (px, o) { if (o.season === 3) px.swap({ d: '1', c: '2', b: '3', e: '2', E: 'w' }); });       // and the rabbits turn white

  animal('boar', 20, 14, [
    '....................',
    '.......a.a.a........',
    '......aabaabaa......',
    '....caabccbccbaaa...',
    '....dcabcbccbcbbbaa.',
    '...ddccabbbbbbbbbba.',
    '..dckcccabbbbbbbbbb.',
    '.ddccccccabbbbbbbbb.',
    '.Sswccccbabbbbbbbbb.',
    '.sscwcbbabbaaaabbb..'
  ], [
    ['....bbb.bbb.aa.bbb..', '........bcb.aa.bcb..', '........aaa.aa.aaa..'],
    ['....bbbbbb..aa..bbb.', '.......bcb.aa...bcb.', '.......aaa.aa...aaa.'],
    ['....bbbabbb.abbba...', '.......a.bcb.bcb.a..', '.......a.aaa.aaa.a..']
  ]);

  animal('goat', 18, 16, [
    '..................',
    '.....ccc..........',
    '...ccbdbcc........',
    '..cdb...bcc.......',
    '..wwwb...cb.......',
    '..wwwwwEe.b.......',
    '.wwkwwEee......w..',
    '.wwwwwE.......ww..',
    '.SEwwwwdddddwwww..',
    '..aeEEwdddccwwwE..',
    '...e.Ewwdccwwwwe..',
    '...e.EEwwwwwwwEe..',
    '.....EeEEEEEEEee..'
  ], [
    ['.....EE.ee.ee.EE..', '.....bb.aa.aa.bb..'],
    ['....EE..ee.ee..EE.', '....bb..aa.aa..bb.'],
    ['....ee.EE...EE.ee.', '....aa.bb...bb.aa.']
  ]);

  /* o.state 1: afloat, one pixel lower, with a ripple round it in place of feet. */
  var DUCK = [
    '............',
    '............',
    '....hhh.....',
    '...ihhhg....',
    '...hkhhg..5.',
    '.vvvhhgg.25.',
    '..uuwww2225.',
    '...cc122223.',
    '...ccb2nn23.',
    '....bb3333..'
  ];
  animal('duck', 12, 12, DUCK, [['....uu.uu...'], ['...uu...uu..'], ['......u.....', '.....uuu....']], function (px, o) {
    if (o.state === 1) px.rect(0, 0, 12, 12, '.').stamp(0, 1, DUCK.slice(0, 9)).stamp(0, 10, [o.frame === 1 ? '..oOooOOooO.' : '..OooOOooOo.']);
  });

  animal('hen', 11, 12, [
    '...........',
    '...........',
    '..rr.......',
    '..rxv...tb.',
    '.exkv..utb.',
    '..rvv.uutb.',
    '..vvvvuuub.',
    '..vxvuuvut.',
    '..uvvvvuub.',
    '...uuuutb..'
  ], [['....e.e....'], ['...e...e...'], ['.....e.....', '....ee.....']]);

  /* Wings up, wings down; the second is also how it sits on the ground. */
  animal('bird', 10, 8, [], [
    [
      '..........',
      '......m...',
      '..nnnom...',
      '.vnknomm..',
      '..rrnonmm.',
      '..srrnnm..',
      '...sss....'
    ], [
      '..........',
      '..........',
      '..nnn.....',
      '.vnknn....',
      '..rrnonnm.',
      '..srronnm.',
      '...ss.nm..'
    ]
  ]);

  /* Wings open, wings shut. o.state 0 to 3: orange, blue, yellow, pink. */
  var WINGS = [{}, { v: 'o', u: 'n', x: 'O', b: 'l' }, { v: 'x', u: 'v', x: 'X' }, { v: 'B', u: 'C', x: 'w' }];
  animal('butterfly', 7, 7, [], [
    [
      '.......',
      '.vu.uv.',
      '.vxuxv.',
      '..vkv..',
      '.uu.uu.'
    ], [
      '.......',
      '...vv..',
      '..vxu..',
      '..kvu..',
      '..kuu..'
    ]
  ], function (px, o) { px.swap(WINGS[o.state & 3] || {}); });

})();
