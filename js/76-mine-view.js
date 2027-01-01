/* Garden of Two — the view into the ground: a slice through the earth under a mine, a quarry or a well, like an ant farm behind glass, and the card
   around it. What lies where and who is down there comes from js/24-ground.js and js/41-digging.js (design/GROUND.md). Nothing in here changes the world.

   The first half draws and needs no browser. G._.mineScene(m, b) keeps one picture of the whole slice, one byte for each pixel (the number of an ink), and
   paints it again only when somebody has dug. A frame is a copy of what is in view, with the people, the cart and the drops on top, and then the light: a
   small grid in which lamps shine along the tunnels and a little way into the rock, and a table that says what each ink looks like in how much light.
   The second half is the card: G._.openMine(b), called by js/90-ui.js when somebody clicks on such a place. */
(function () {
  'use strict';
  var C = 16, SKY = 80, hash = G.hash, clamp = G.clamp;

  /* What a cell is made of, from light to dark: for loads, heaps and small pictures. */
  G._.CELL_INK = { earth: 'PRT@', clay: 'JtWV', gravel: 'e2c4', stone: '1234', hard: '345K', flint: '245K', coal: '35Kk', copper: 'suFD', tin: 'wO23', iron: 'uutb', gold: 'Xxvu', salt: 'ww1B', gem: 'wBAz', oil: 'zKKk', water: 'Oonm', cave: 'BzyK', bone: 'wEed', lost: 'eutb', rubble: '234b' };
  var CELL_OF = { copper_ore: 'copper', tin_ore: 'tin', iron_ore: 'iron', sand: 'gravel' };
  function inkOf(item) { return G._.CELL_INK[CELL_OF[item] || item] || G._.CELL_INK.earth; }

  /* ================================================================ inks as numbers */

  var NO = {}, RGB = [[0, 0, 0]], SELF = 128, DARK = 120, LITE = new Uint8Array(256), DIM = new Uint8Array(256), BACK = new Uint8Array(256), set = false;      // SELF: shines by itself, whatever the light. DARK: two inks that no lamp reaches
  function ready() {
    var i; if (set) return; set = true;
    Object.keys(G.PAL).forEach(function (c) { NO[c] = RGB.length; RGB.push(G.rgb(c)); }); RGB[DARK] = G.rgb('k'); RGB[DARK + 1] = G.rgb('K');
    for (i = 0; i < 256; i++) LITE[i] = DIM[i] = BACK[i] = i;
    ['k@TRPQE', 'aVWtJe', 'fNMGLj', 'KZYUw', 'kK54321w', 'kabcdeEw', 'kfghijX', 'KlmnoOw', 'fDFHO', 'apqrsSw', 'btuvxXw', 'KyzABw', 'pqCB'].forEach(function (run) {
      for (i = 0; i < run.length; i++) { var c = NO[run[i]]; if (i + 1 < run.length && LITE[c] === c) LITE[c] = NO[run[i + 1]]; if (i && DIM[c] === c) DIM[c] = NO[run[i - 1]]; }
    });
    'T@ @a R@ PT QR WV Va tV Jt LM GN MN Nf Zy YZ UY w2 13 24 34 45 5K Kk Ec ec dc cb ba aK jh ig hg gf O n om nm ml lK HF FD Df St st rp qp pa Xv xu vt ut tb Bz Az zy yK Cz'.split(' ').forEach(function (q) { if (q.length === 2) BACK[NO[q[0]]] = NO[q[1]]; });
    BACK[NO.O] = NO.n;
  }
  function nums(s) { for (var a = new Uint8Array(s.length), i = 0; i < s.length; i++) a[i] = NO[s[i]] || 0; return a; }

  /* Soft noise that repeats every 256 pixels, from -1 to 1. Made once for all mines. */
  var fields = {};
  function field(wide, s) {
    var key = wide + ':' + s, f = fields[key], n = 256 / wide, x, y, i, j, u, v, a, b;
    if (f) return f; f = fields[key] = new Float32Array(65536);
    for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) {
      i = Math.floor(x / wide); j = Math.floor(y / wide); u = x / wide - i; v = y / wide - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      a = hash(i, j, s) + (hash((i + 1) % n, j, s) - hash(i, j, s)) * u; b = hash(i, (j + 1) % n, s) + (hash((i + 1) % n, (j + 1) % n, s) - hash(i, (j + 1) % n, s)) * u;
      f[y * 256 + x] = (a + (b - a) * v) * 2 - 1;
    }
    return f;
  }

  /* ================================================================ what the ground is made of: tiles of 256 x 128 that go on without a seam */

  var TW = 256, TH = 128, tiles = {}, ores = {};
  function Tile(ink) { this.d = new Uint8Array(TW * TH).fill(NO[ink] || 0); }
  Tile.prototype = {
    put: function (x, y, c) { this.d[(y & TH - 1) * TW + (x & TW - 1)] = typeof c === 'string' ? NO[c] : c; },
    get: function (x, y) { return this.d[(y & TH - 1) * TW + (x & TW - 1)]; },
    stamp: function (rows, x, y) { for (var j = 0; j < rows.length; j++) for (var i = 0; i < rows[j].length; i++) if (rows[j][i] !== '.') this.put(x + i, y + j, rows[j][i]); },
    /* Broken into pieces, each around a point of its own: paint(x, y, how far from the next piece, number of the piece, dx, dy from its middle). flat: how much wider than high. */
    pieces: function (gw, gh, loose, flat, s, paint) {
      var nx = TW / gw, ny = TH / gh, px = [], py = [], i, j, x, y, k, a, b, dx, dy, d, d1, d2, id, ax, ay;
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { px.push((i + 0.5 + (hash(i, j, s) - 0.5) * loose) * gw); py.push((j + 0.5 + (hash(i, j, s + 1) - 0.5) * loose) * gh); }
      for (y = 0; y < TH; y++) for (x = 0; x < TW; x++) {
        i = Math.floor(x / gw); j = Math.floor(y / gh); d1 = d2 = 1e9;
        for (b = -1; b < 2; b++) for (a = -1; a < 2; a++) {
          k = ((j + b + ny) % ny) * nx + (i + a + nx) % nx; dx = x - px[k]; dy = y - py[k]; if (dx > TW / 2) dx -= TW; if (dx < -TW / 2) dx += TW; if (dy > TH / 2) dy -= TH; if (dy < -TH / 2) dy += TH;
          d = Math.sqrt(dx * dx + dy * dy * flat * flat); if (d < d1) { d2 = d1; d1 = d; id = k; ax = dx; ay = dy; } else if (d < d2) d2 = d;
        }
        paint.call(this, x, y, d2 - d1, id, ax, ay, d1);
      }
    },
    /* Small things strewn about: one of `list` in about `share` of the squares of `wide` pixels. */
    strew: function (list, wide, share, s) {
      for (var j = 0; j < TH / wide; j++) for (var i = 0; i < TW / wide; i++) if (hash(i, j, s) < share) { var r = list[Math.floor(hash(i, j, s + 1) * list.length)]; this.stamp(r, Math.floor((i + hash(i, j, s + 2)) * wide), Math.floor((j + hash(i, j, s + 3)) * wide)); }
    }
  };
  function rock(t, ramp, gw, gh, s, base) {                    // cut blocks with a lit edge above and a crack below
    var r = nums(ramp), n = r.length - 1;
    t.pieces(gw, gh, 0.9, gw / gh * 0.8, s, function (x, y, edge, id, dx, dy) {
      var h = hash(id, s, 2), v = base + (h < 0.22 ? -0.8 : h > 0.7 ? 0.8 : 0) + (dx / gw * 0.7 + dy / gh * 1.1) * 1.1 + (hash(x, y, s) < 0.05 ? 0.9 : 0);
      if (edge < 1.3) v = base + 2; else if (edge < 2.9 && dx / gw + dy / gh * 1.4 < -0.05) v -= 1;
      this.put(x, y, r[clamp(Math.round(v), 0, n)]);
    });
  }
  var MAKE = {
    earth: function (t) {                                       // dark and light patches with soft edges, a crumb here and there, pebbles, roots
      var a = field(8, 41), b = field(32, 42), x, y, v, h;
      for (y = 0; y < TH; y++) for (x = 0; x < TW; x++) { v = a[(y * 2 & 255) * 256 + x] * 0.6 + b[((y * 2) & 255) * 256 + x] * 0.7; h = hash(x, y, 43); if (v < -0.5 || h < 0.03) t.put(x, y, '@'); else if (v > 0.56 || h > 0.975) t.put(x, y, 'R'); }
      t.strew([['.21', '334'], ['12', '34'], ['.2.', '343'], ['QP', 'RT'], ['.122.', '12334', '.445.'], ['@.@', '.a.'], ['.QP.', 'QPRT', '.T@.']], 16, 0.7, 44);
      t.strew([['c....', '.c.c.', '..c..', '..dc.'], ['.c', 'c.', 'c.', '.c'], ['d.....', '.dc...', '...c..', '...cc.', '....c.']], 32, 0.8, 47);
      t.strew([['.sS.', 's..S', '...s'], ['S..s', '.Ss.']], 64, 0.5, 51);
    },
    clay: function (t) {                                        // laid down year by year: bands that swing a little, each with a light upper edge
      var a = field(16, 61), b = field(8, 62), x, y, v, k;
      for (y = 0; y < TH; y++) for (x = 0; x < TW; x++) {
        v = y + a[y * 256 + x] * 3.4; k = ((v % 16) + 16) % 16;
        if (k < 1.1) t.put(x, y, hash(x >> 3, y >> 3, 62) < 0.85 ? 'V' : 'W'); else if (k < 2.2) t.put(x, y, hash(x >> 3, y >> 3, 63) < 0.75 ? 'J' : 't'); else if (k > 8 && k < 9 && hash(x >> 3, y >> 3, 64) < 0.6) t.put(x, y, 'V'); else if (k < 8 ? b[y * 256 + x] > -0.1 : b[y * 256 + x] > 0.5) t.put(x, y, 't');
      }
      t.strew([['JQ', 'tJ'], ['J', 't', 't'], ['tJ'], ['V.V', '.a.'], ['.Je.', 'tJtV']], 16, 0.5, 66);
    },
    gravel: function (t) {
      var kinds = ['1235', '2345', '2344', 'edcb', 'Eedc', 'dcba', '3455', 'w134', 'sutb'].map(nums), dark = nums('ab');
      t.pieces(8, 8, 0.95, 1.25, 71, function (x, y, edge, id, dx, dy, d) {
        var k = kinds[Math.floor(hash(id, 1, 72) * kinds.length)]; if (edge < 1.5 || d > 5.2) { this.put(x, y, dark[hash(x, y, 73) < 0.4 ? 1 : 0]); return; }
        this.put(x, y, k[clamp(Math.round(1.1 + (dx * 0.55 + dy * 0.9) * 0.42), 0, 3)]);
      });
    },
    stone: function (t) { rock(t, 'w12345K', 16, 8, 81, 3); },
    hard: function (t) { rock(t, '12345Kk', 32, 16, 91, 3); t.strew([['1.....', '.12...', '...2..', '....32'], ['.1', '1.', '2.'], ['w']], 32, 0.7, 92); t.strew([['K....', '.KK..', '...K.', '...KK'], ['..K', '.K.', 'K..']], 32, 0.8, 95); },
    flint: function (t) {
      var a = field(8, 101), x, y, v; for (y = 0; y < TH; y++) for (x = 0; x < TW; x++) { v = a[y * 256 + x]; t.put(x, y, v < -0.4 ? '2' : hash(x, y, 102) < 0.03 ? '3' : v > 0.45 ? 'w' : '1'); }
      t.strew([['.3333.', '3w445K', '3445KK', '.5KKk.'], ['.33.', '3w5K', '.KK.'], ['..333..', '.3w4455', '3445K5K', '.55KKk.'], ['33', '5K'], ['.345.', '3w45K', '.55K.']], 10, 0.9, 103);
    },
    coal: function (t) {
      var r = nums('35Kk'); t.pieces(8, 8, 0.9, 1.5, 111, function (x, y, edge, id, dx, dy) { var h = hash(id, 3, 112), v = 2.3 + (h < 0.3 ? 0.6 : 0); if (edge < 1) v = 3; else if (edge < 2.4 && dx + dy < -1) v = h > 0.62 ? 0.4 : 1.2; this.put(x, y, r[clamp(Math.round(v), 0, 3)]); });
      t.strew([['w3', '3.'], ['1'], ['2'], ['23', '5.']], 16, 0.55, 113);
    },
    salt: function (t) {
      var r = nums('ww1SBAz'); t.pieces(8, 8, 0.7, 1, 121, function (x, y, edge, id, dx, dy) { var h = hash(id, 3, 122), v = 1 + (dx > 0 ? 1.4 : 0) + (dy > 1 ? 0.8 : 0) + (h > 0.7 ? 1 : 0); if (edge < 1) v = 4.4; else if (edge < 2 && dx + dy < 0) v = 0; this.put(x, y, r[clamp(Math.round(v), 0, 6)]); });
    },
    oil: function (t) {
      var a = field(16, 131), x, y, v; for (y = 0; y < TH; y++) for (x = 0; x < TW; x++) { v = a[y * 256 + x] + (hash(x, y, 132) - 0.5) * 0.24; t.put(x, y, v > 0.08 ? 'k' : v > -0.12 ? 'K' : hash(x, y, 133) < 0.2 ? 'b' : 'a'); }
      t.strew([['.zz..', 'n..z.', '...Hn'], ['zn.', '..H'], ['.w', 'z.'], ['zzn..', '...HH']], 16, 0.7, 134);
    },
    water: function (t) { var a = field(16, 141), x, y, v; for (y = 0; y < TH; y++) for (x = 0; x < TW; x++) { v = y + a[y * 256 + x] * 4; v = ((v % 8) + 8) % 8; t.put(x, y, v < 1 && hash(x >> 2, y >> 2, 142) < 0.5 ? 'n' : v > 5.6 ? 'l' : 'm'); } t.strew([['o.', '.o'], ['O'], ['on'], ['.o', 'o.', '.O']], 16, 0.5, 143); },
    rubble: function (t) { rock(t, '123345K', 16, 16, 151, 2.4); t.strew([['e......', 'cdd....', '.bcdd..', '...bcdd', '.....bb'], ['....ed', '..edcb', 'edcb..', 'cb....'], ['kk.', 'k..']], 32, 1, 152); },
    cave: function (t) { rock(t, 'zyKKkkk', 32, 16, 161, 1.6); }
  };
  function tile(k) { var t = tiles[k]; if (!t) { t = tiles[k] = new Tile({ earth: 'T', clay: 'W' }[k] || 'k'); (MAKE[k] || MAKE.stone)(t); } return t.d; }
  /* What sits in the rock where there is ore. Laid over the stone around it. */
  var ORE = {
    copper: [['..FHF...', '.FHusF..', 'FHuSSuF.', 'FusSuuFH', '.FuutFF.', '..FFF...'], ['...FHF', '.FHuSF', 'FHuSuF', 'HuSuF.', 'FFuF..', '.FF...'], ['..FHu.', '.HuSs.', 'FuSuF.', 'HuuF..', 'FF....'], ['.HF.', 'HuSF', 'FusF', '.FD.'], ['....FHu', '..FHuSu', 'FHusuF.', 'HusuFF.', 'FFFF...'], ['FH', 'uF'], ['uS', 'tu']],
    tin: [['...w...', '..wO2..', '.w1O23.', 'w1O2334', '1O2334.', '.3344..'], ['..w..w', '.w1.w2', 'w1O2O3', '1O2334', '.3344.'], ['...w', '.w12', 'w1O3', '1O34', '.34.'], ['w..w.', '1w1O2', 'O1O23', '.O234', '..34.'], ['w1', '23'], ['w', '2']],
    iron: [['..uuut..', '.uu12tb.', 'uu1w3ttb', 'utt33bbb', '.tbbbbb.'], ['.uuut.', 'uu2tub', 'u1w3bb', 'tt33b.', '.bbb..'], ['..uut', '.u12b', 'ut23b', 'tbbb.', '.b...'], ['.ut.', 'u12b', 't23b', '.bb.'], ['ut', 'tb'], ['.uuuuut..', 'uu1uttttb', 'utu2w3tbb', '.ttt33bbb', '...bbbb..']],
    gold: [['.XXx..', 'XXxxvu', 'Xxvvvu', '.vvuut', '..ut..'], ['.Xx.', 'Xxvu', 'xvuu', '.ut.'], ['Xx', 'vu'], ['..Xxv..', '.Xxxvvu', 'Xxxvvut', 'xvvuut.', '.uut...'], ['X', 'v'], ['.Xv.', 'xvvu', '.uut']],
    gem: [['...w...', '..wBA..', '.wBBAz.', 'wBBAAAz', '.BAAzz.', '..Azy..', '...y...'], ['..w...', '.wOo..', 'wOOon.', 'OOonnm', '.onmm.', '..ml..'], ['.w..', 'wHF.', 'HHFD', '.FD.'], ['..wB.', '.wBBC', 'wBBCq', '.BCq.', '..q..'], ['w', 'B'], ['.wB.', 'wBAz', 'BAz.', '.z..']]
  };
  function ore(k) {
    var t = ores[k]; if (t || !ORE[k]) return t ? t.d : null; t = ores[k] = new Tile('.');
    t.strew(ORE[k], 8, k === 'gem' ? 0.5 : k === 'gold' ? 0.66 : 0.95, 171); t.strew(ORE[k].filter(function (r) { return r.length < 3; }), 8, 0.35, 181);
    return t.d;
  }

  /* ================================================================ single things, drawn by hand */

  var BONE = {
    one: ['..wE........', '.wEEe...wE..', '.EeeEeeEEEe.', '..eEEEEEeed.', '.eEeddddeed.', '.Eed...deed.', '..ed....dd..'],
    front: ['................', '..wEEEEe........', '.wEEEEEEe.......', '.EEkkEEEEe......', '.EkkkEEEEEewE.wE', '.EEkkEeEEeEEeEEe', '.eEEEEEeeedee.ee', 'wEwEwEeed...d..d', '.d.d.eed....d..d', 'EwEwEed.....ed.e', '.eeeed.......d..', '................'],
    mid: ['................', '................', '.wE.wE.wE.wE.wE.', '.EEeEEeEEeEEeEEe', '.eeeeeeeeeeeeeee', '..E..E..E..E..E.', '.E..E..E..E..E..', '.E..E..E..E..E..', '.e..e..e..e..e..', '.e..e..e..e..e..', '..e..e..e..d..d.', '..d..d..d...d...', '................'],
    back: ['................', '................', '.wE.wEEe........', '.EEeEEEEeewE....', 'eeeeEEkkEeEEEw..', '..E.EEkkEedeEEe.', '.E..eEEEEed.eed.', '.E..eeEEed...d..', '.e.eEe.eEed.....', '.e.Ed...eEd.....', '..eEd....ed.....', '..ed............']
  };
  var LOST = [
    [['....ee....', '...dccb...', '....cc....', '..edccbb..', '.edcccbbb.', '.eqcqcqcb.', '.dcccc.bb.', '..dcc..b..', '...ccbb...'], 'A pot, with a crack in it. Somebody was very sorry about that once.'],
    [['.........w', '.......w12', '.....w123.', '...w1233..', '..12334...', '.dc344....', 'dcb.......', 'cb........'], 'A stone knife. Whoever lost it looked for it a long time.'],
    [['...EE...', '..EkkE..', '..EEEe..', '...ee...', '.EeEEee.', '.E.EE.e.', '...EEd..', '..Ee.ed.', '..Ed.ed.'], 'A little figure. It has been standing here in the dark, waiting to be asked.']
  ];
  var CRYSTAL = [
    ['....w.....', '...wB..w..', '.w.BA.wB..', 'wB.BA.BAz.', 'BAzBAzBAz.', 'BAzAAzAAzy', '.Azyzyzzy.'],
    ['...w....', '..wO..w.', '..Oo.wO.', 'w.Oon.on', 'OoOonmon', '.onnmmm.'],
    ['..w...', '.wH.w.', '.HF.HF', 'wHFDHF', '.FDDFD'],
    ['.w..', 'wB..', 'BAzw', 'AzBA', '.zyz']
  ], TALL = [                                                   // and where there is room for them, big ones
    ['.....w.....', '....wBw....', '....wBA....', '..w.wBA..w.', '.wB.wBAz.wB', '.wBAwBAz.BA', '.wBAwBAzwBA', '..BAwBAzwBA', 'w.BAwBAzBAz', 'BwBAwBAzBAz', 'BABAwBAzAAz', 'zBAAwAAzAzy', '.yzzAAzzzy.'],
    ['....w....', '...wOo...', '...wOo.w.', '.w.wOo.wO', '.wOwOonOo', '..OwOonOn', 'w.OwOonOn', 'Ow.OOonon', 'OowOonnon', 'onOoonnnm', '.mnnnnmm.'],
    ['......w...', '.....wH...', '.w...wHF..', 'wHF.wHFD..', 'wHF.wHFD.w', '.HF.wHFDwH', '.HFwwHFDHF', 'wHFHwHFDHF', 'HHFFwHFDFD', '.FDFHFFDFD', '..DDDDDDD.']
  ];
  var DOWN = [['1332', '.33.', '.23.', '.3..', '.2..'], ['233', '.3.', '.3.', '.2.'], ['32', '3.', '2.'], ['12334', '.234.', '..3..', '..3..', '..3..', '..2..', '..1..']];      // what hangs from the roof of a cave

  /* A small figure, seen from the side and facing left, no taller than a gallery: t u what is on the head (hair or hat), h hair, i its shade, s S skin, k an eye, 1 2 3 cloth, L M legs, b a boots. */
  var BODY = {
    walk0: ['...ttt....', '..ttttu...', '..sshhi...', '..kssi....', '...122....', '..1s223...', '..s1123...', '...1223...', '...LLM....', '..LL.MM...', '..L...MM..', '.bb...ba..'],
    walk1: ['...ttt....', '..ttttu...', '..sshhi...', '..kssi....', '...122....', '...1s23...', '...1s23...', '...1223...', '...LLM....', '...LLM....', '...LLM....', '..bbba....'],
    push0: ['..ttt.....', '.ttttu....', '.sshhi....', '.kssi.....', '..1122....', 's111223...', '...11223..', '....1223..', '....LLMM..', '...LL..MM.', '..LL....M.', '..bb...ba.'],
    push1: ['..ttt.....', '.ttttu....', '.sshhi....', '.kssi.....', '..1122....', 's111223...', '...11223..', '....1223..', '....LLM...', '.....LLM..', '.....LLM..', '....bbba..'],
    up: ['...ttt....', '..ttttu.s.', '..sshhis..', '..kssi12..', '...12212..', '...1223...', '...1123...', '...1223...', '...LLMM...', '..LL..MM..', '..L....M..', '.bb...ba..'],
    hit: ['..ttt.....', '.ttttu....', '.sshhi....', '.kssi.....', '..1122....', '.11223....', 's1.1223...', '.s.1223...', '...LLMM...', '..LL..MM..', '..L....M..', '.bb...ba..'],
    climb0: ['...ttt....', '..ttttu...', '.shhhhi...', '.1hhii.s..', '..1122.2..', '...12223..', '...1123...', '...1223...', '...LLMM...', '...L.MMa..', '...L..a...', '..bb......'],
    climb1: ['...ttt....', '..ttttu...', '..hhhhis..', '.s.hhii2..', '.1.11222..', '..11223...', '...1123...', '...1223...', '...LLMM...', '..bLL.M...', '...b..M...', '......ba..'],
    sit: ['..........', '..........', '..........', '...ttt....', '..ttttu...', '..sshhi...', '..kssi....', '...122....', '..1s223...', '..ss123...', '.LLLLMM...', '.bbLLMM...']
  };
  /* The pick over the shoulder and in the wall: where it lies on the figure. */
  var PICK = { up: [6, -4, ['..223..', '.d..3..', '.d...3.', 'd......', 'd......', 'c......', 'c......', 'c......', 'c......', 'c......']], hit: [-5, 5, ['.2.....', '22.....', '2dddddd', '33.....', '.3.....']], carry: [5, 1, ['.22..', '2.d..', '..d..', '..d..', '..c..', '..c..', '..c..']] };
  var DRILL = { up: [-6, 5, ['..........', '....vvu...', '2222vvu44.', '3333uut55.', '....5.....']], hit: [-7, 5, ['..........', '....vvu...', '2222vvu44.', '3333uut55.', '....5.....']] };
  var CART = ['.e.........d.', '.dcccccccccb.', '.dbbbbbbbbba.', '.cbcccccccba.', '..cbbbbbbba..', '...3.....3...', '..343...343..', '...4.....4...'];
  var BUCKET = ['..3333..', '.3....3.', '.dcccca.', '.4333345', '.dcccca.', '..cbba..'], CAGE = ['...3...', '..343..', '.4.3.4.', '4..3..5', '4..3..5', '4..3..5', '4445555'], BIRD = [['.xv', 'xvv', '.u.'], ['xv.', '.vv', '.uu']];
  var LAMP = [['..4..', '.343.', '.XwX.', '.xXx.', '.vxv.', '.454.'], ['..4..', '.343.', '.235.', '.2.5.', '.235.', '.454.']];
  var FLAME = [['.x.', 'xXv', 'vXv', '.v.'], ['x..', '.Xx', 'vXv', '.v.'], ['..x', 'xX.', 'vXv', '.v.']];
  var BAT = [['5...5', 'K5K5K', 'KKKKK', '.KkK.', '..k..'], ['5.....5', 'KK5K5KK', '.KKKKK.', '...k...']];

  /* How somebody looks from far off, taken from the picture of the real person: hair or hat, skin, and the three inks there is most of in what they wear. */
  var looks = {};
  function mini(p) {
    var stage = G.stage && p.born !== undefined ? G.stage(p) : p.stage || 'adult', key = [p.id, p.head, p.wear && p.wear.id, stage, p.armed && p.armed.h].join(), l = looks[p.id], t; if (l && l.key === key) return l;
    function light(l) { return (l || []).filter(function (c) { return G.PAL[c]; }).sort(function (a, b) { a = G.rgb(a); b = G.rgb(b); return b[0] * 3 + b[1] * 6 + b[2] - a[0] * 3 - a[1] * 6 - a[2]; }); }
    try { t = G._.figureTones(p, stage); } catch (e) { t = null; } t = t || { skin: ['0', '9', '8', '7'], hair: ['a', 'b', 'c'], hat: null, cloth: ['l', 'm', 'n'], legs: ['a', 'b', 'c'] };
    var skin = light(t.skin), hair = light(t.hair), top = t.hat ? light(t.hat) : hair, cloth = light(t.cloth), legs = light(t.legs);
    return (looks[p.id] = { key: key, art: {}, map: { t: top[0], u: top[1] || top[0], h: hair[0], i: hair[hair.length > 2 ? 2 : 1] || hair[0], s: skin[hair.length ? Math.min(1, skin.length - 1) : 0], S: skin[Math.min(2, skin.length - 1)], 1: cloth[0], 2: cloth[1] || cloth[0], 3: cloth[2] || cloth[1] || cloth[0], L: legs[0] || 'c', M: legs[legs.length - 1] || 'b', b: 'b', a: 'a', k: 'k', e: 'e' } });
  }
  /* rows of letters as numbers with a dark line around them: {w, h, d} */
  function sprite(rows, map, line) {
    var w = Math.max.apply(null, rows.map(function (r) { return r.length; })) + 2, p = new G.Px(w, rows.length + 2), i, j, c;
    for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) { c = rows[j][i]; if (c !== '.') p.set(i + 1, j + 1, map && map[c] || c); }
    return fromPx(line === false ? p : p.outline());
  }
  function fromPx(p) { for (var d = new Uint8Array(p.d.length), i = 0; i < d.length; i++) d[i] = NO[p.d[i]] || 0; return { w: p.w, h: p.h, d: d }; }
  function mirrored(s) { for (var d = new Uint8Array(s.d.length), y = 0; y < s.h; y++) for (var x = 0; x < s.w; x++) d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; return { w: s.w, h: s.h, d: d }; }
  var kept = {};
  function thing(key, make) { return kept[key] || (kept[key] = make()); }
  function shot(l, pose, right) { var k = pose + (right ? '>' : '<'), s = l.art[k]; if (!s) { s = sprite(BODY[pose], l.map); l.art[k] = s = right ? mirrored(s) : s; } return s; }

  /* ================================================================ one place, cut open */

  var PLAIN = { earth: 1, clay: 1, gravel: 1, stone: 1, hard: 1, flint: 1, salt: 1 }, OWN = { coal: 1, salt: 1, oil: 1, water: 1, cave: 1, flint: 1, rubble: 1 };
  function soft(f) { return f * f * (3 - 2 * f); }
  function dark() {                                            // rock nobody has seen: hardly anything
    return thing('dark', function () { var t = new Tile('.'), a = field(32, 201), x, y, v; t.d.fill(DARK); for (y = 0; y < TH; y++) for (x = 0; x < TW; x++) { v = y + a[y * 256 + x] * 9; if (((v % 11) + 11) % 11 < 1 && hash(x >> 3, y >> 3, 202) < 0.5) t.put(x, y, DARK + 1); } return t.d; });
  }

  function Scene(m, b) {
    var x, u; ready();
    this.m = m; this.b = b || null; this.w = m.w * C; this.rows = Math.max(m.h, 40); this.h = SKY + this.rows * C; this.st = m.w + 4;
    this.base = new Uint8Array(this.w * this.h); this.hole = new Uint8Array(this.w * this.h);
    this.lw = this.w >> 1; this.lh = this.h >> 1; this.eat = new Uint8Array(this.lw * this.lh); this.day = new Int16Array(this.lw * this.lh); this.lamp = new Int16Array(this.lw * this.lh);
    this.kinds = null; this.key = ''; this.miners = []; this.bits = []; this.life = 0; this.last = 0; this.season = 1; this.heard = null;
    this.XI = new Uint8Array(this.w); this.XF = new Float32Array(this.w); for (x = 0; x < this.w; x++) { u = (x - 7.5) / C; this.XI[x] = Math.floor(u) + 2; this.XF[x] = soft(u - Math.floor(u)); }
    this.survey();
  }
  G._.mineScene = function (m, b) { return new Scene(m, b); };
  var seenNow = [];                                            // the slices somebody is looking at
  if (G.on) G.on('dug', function (e) { seenNow.forEach(function (s) { if (e && s.m === e.mine) s.chips(e.cx * C + 8, e.cy * C + 8, e.cell, 12, 60); }); });
  var S = Scene.prototype;
  S.C = C; S.SKY = SKY;
  S.i = function (cx, cy) { return (cy + 2) * this.st + cx + 2; };
  S.isOpen = function (cx, cy) { return cx >= 0 && cx < this.m.w && cy >= 0 && cy < this.rows && !!this.open[this.i(cx, cy)]; };
  S.kind = function (cx, cy) { return cx < 0 || cy < 0 || cx >= this.m.w || cy >= this.m.h ? null : this.kinds[cy * this.m.w + cx]; };
  /* How well a cell is known: 1 it can be seen, less: only a hint, 0 nothing. */
  S.seen = function (cx, cy) { return cx < 0 || cy < 0 || cx >= this.m.w || cy >= this.rows ? 0 : this.vis[this.i(cx, cy)]; };

  /* Looks at everything that has been dug and decides what stands where. Only when something has changed. */
  S.survey = function (season) {
    var m = this.m, W = m.w, R = this.rows, st = this.st, gear = m.gear || {}, x, y, i, j, k, q, self = this, key;
    if (season !== undefined) this.season = season;
    key = [m.dug, m.water, m.shut ? 1 : 0, (m.fell || []).map(function (f) { return f.cx + ',' + f.cy; }).join(';'), JSON.stringify(gear), this.season].join('|');
    if (key === this.key) return false; this.key = key;
    if (!this.kinds) { this.kinds = []; for (y = 0; y < m.h; y++) for (x = 0; x < W; x++) this.kinds.push(G.cellAt(m, x, y) || 'stone'); }
    var n = st * (R + 4), dug = this.dug = new Uint8Array(n), open = this.open = new Uint8Array(n), vis = this.vis = new Float32Array(n), fell = {}, todo = [];
    (m.fell || []).forEach(function (f) { fell[f.cx + ',' + f.cy] = 1; });
    for (y = 0; y < m.h; y++) for (x = 0; x < W; x++) if (G.isDug(m, x, y)) { i = this.i(x, y); if (m.k === 'well' && x !== W >> 1 && x !== (W >> 1) - 1 && y > 0) { fell[x + ',' + y] = 2; continue; } dug[i] = open[i] = 1; todo.push([x, y]); }
    while (todo.length) { q = todo.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var a = q[0] + d[0], b = q[1] + d[1], l = self.i(a, b); if (!open[l] && self.kind(a, b) === 'cave' && a >= 0 && b >= 0) { open[l] = 1; todo.push([a, b]); } }); }      // a hollow they have broken into
    for (y = 0; y < R; y++) for (x = 0; x < W; x++) {
      i = this.i(x, y); if (!open[i] && !fell[x + ',' + y]) continue; vis[i] = 1;
      for (j = -2; j <= 2; j++) for (k = -2; k <= 2; k++) if (x + k >= 0 && x + k < W && y + j >= 0 && y + j < R) { q = i + j * st + k; vis[q] = Math.max(vis[q], Math.abs(j) < 2 && Math.abs(k) < 2 ? 1 : Math.abs(j) + Math.abs(k) < 4 ? 0.36 : 0.16); }
    }
    for (x = -2; x < W + 2; x++) { vis[this.i(x, -1)] = vis[this.i(x, -2)] = 1; vis[this.i(x, 0)] = Math.max(vis[this.i(x, 0)], 0.92); vis[this.i(x, 1)] = Math.max(vis[this.i(x, 1)], 0.3); if (x >= 0 && x < W && dug[this.i(x, 0)]) open[this.i(x, -1)] = open[this.i(x, -2)] = 1; }
    for (y = -2; y < R + 2; y++) { vis[this.i(-1, y)] = vis[this.i(-2, y)] = vis[this.i(0, y)]; vis[this.i(W, y)] = vis[this.i(W + 1, y)] = vis[this.i(W - 1, y)]; }
    /* what each cell is painted with: its own stuff, or the rock around it with the ore on top */
    this.face = []; this.over = [];
    for (y = 0; y < R; y++) for (x = 0; x < W; x++) {
      k = fell[x + ',' + y] === 2 ? 'spent' : fell[x + ',' + y] && !dug[this.i(x, y)] ? 'rubble' : this.kind(x, y) || 'none'; q = k;
      if (!PLAIN[k] && !OWN[k]) for (j = 1, q = null; j < 7 && !q; j++) { if (PLAIN[this.kind(x - j, y)] && this.kind(x - j, y) !== 'flint') q = this.kind(x - j, y); else if (PLAIN[this.kind(x + j, y)] && this.kind(x + j, y) !== 'flint') q = this.kind(x + j, y); }
      this.face.push(k === 'none' ? dark() : tile(q || 'stone')); this.over.push(ore(k));
    }
    /* the way down: the middle of what is open to the sky */
    for (x = 0, k = 0, j = 0; x < W; x++) if (dug[this.i(x, 0)]) { k += x; j++; }
    this.at = j ? Math.round(k / j) : W >> 1; this.wide = j; if (j && !dug[this.i(this.at, 0)]) this.at++;
    this.fit(gear);
    this.done = new Uint8Array(R); this.masked = new Uint8Array(R + 1); this.glints = []; this.topDone = false; this.shade();
    return true;
  };

  /* Ladders, props, rails, lamps: what people have put in, worked out from the shape of the hollow. */
  S.fit = function (gear) {
    var m = this.m, W = m.w, R = this.rows, x, y, a, b, best, run, i, self = this, lad = this.lad = {}, items = this.items = [], deep = 0;
    function open(x, y) { return self.isOpen(x, y); }
    function add(y, k, x, more) { (items[y] = items[y] || []).push([k, x, more]); }
    this.lamps = []; this.drips = []; this.cart = null; this.cage = null; this.rope = null; this.pipe = null;
    for (y = 0; y < R; y++) for (x = 0; x < W; x++) if (this.dug[this.i(x, y)]) deep = y + 1; this.deep = deep;
    /* one ladder for every way down; where the one above goes on, it goes on */
    for (y = -1; y < R - 1; y++) for (x = 0; x < W; x = b + 1) {
      b = x; if (!open(x, y + 1) || (y >= 0 && !open(x, y))) continue;
      while (open(b + 1, y + 1) && (y < 0 || open(b + 1, y))) b++;
      if (m.k === 'quarry' && b - x > 3) { best = y % 2 ? x : b; for (a = x; a <= b; a++) if (lad[a + ',' + y] && a > x && a < b) best = a; if (lad[x + ',' + y]) best = x; if (lad[b + ',' + y]) best = b; }
      else for (a = x, best = null; a <= b; a++) if (best === null || lad[a + ',' + y] || (!lad[best + ',' + y] && Math.abs(a - this.at) < Math.abs(best - this.at))) best = a;
      lad[best + ',' + (y + 1)] = 1;
    }
    this.from = this.at; this.to = this.at; this.pit = m.k === 'quarry'; this.well = m.k === 'well';
    if (this.well) { for (y = 0; y < deep; y++) add(y, 'pipe', this.at); this.rope = null; return; }
    for (y = 0; y < R; y++) for (x = 0; x < W; x++) {
      if (!open(x, y)) continue; i = this.i(x, y);
      if (this.kind(x, y) === 'cave') { if (!open(x, y - 1)) add(y, 'down', x); if (!open(x, y + 1) && hash(x, y, 361) <= 0.86) { add(y, 'aura', x, y); if (open(x, y - 1)) add(y - 1, 'aura', x, y); add(y, 'crystal', x); } }
      this.from = Math.min(this.from, x); this.to = Math.max(this.to, x);
      if (this.pit && y && !open(x, y + 1) && !lad[x + ',' + y] && hash(x, y, 316) < 0.2) add(y, 'blocks', x);
      if (lad[x + ',' + y]) add(y, 'ladder', x);
      if (lad[x + ',' + (y + 1)]) { if (open(x - 1, y) && !open(x - 1, y + 1)) add(y, 'plank', x, -1); if (open(x + 1, y) && !open(x + 1, y + 1)) add(y, 'plank', x, 1); }
      if (this.pit || !gear.props || this.kind(x, y) === 'cave' || y >= (m.water === null || m.water === undefined ? 1e9 : m.water + 1)) continue;
      /* a post between this cell and the one to its left, if there is a roof above and a floor below both */
      if ((x - this.at) % 2 && open(x - 1, y)) {
        for (a = y; open(x, a - 1) && open(x - 1, a - 1); a--); for (b = y; open(x, b + 1) && open(x - 1, b + 1); b++);
        if (a > 0 && b - a < 4 && !open(x, a - 1) && !open(x - 1, a - 1) && !open(x, b + 1) && !open(x - 1, b + 1)) { add(y, 'post', x, a === y ? (b > a ? 2 : 1) : 0); }
      }
    }
    /* and somewhere off to the side, those who were digging here first */
    this.nest = null; [1, -1].forEach(function (d) { var c = self.at + d * (6 + Math.floor(hash(m.id, d, 321) * 3)); if (self.nest || c < 2 || c > W - 3) return; for (a = c - 1; a <= c + 1; a++) if (open(a, 0) || open(a, 1)) return; self.nest = { x: c * C + 8 }; add(0, 'nest', c); add(1, 'nest', c); });
    /* rails on the longest level floor, with a cart on them */
    if (gear.cart) for (y = 1, best = 3; y < R; y++) for (x = 0; x < W; x = b + 1) {
      b = x; if (!open(x, y) || (open(x, y + 1) && x !== this.at) || (m.water !== null && m.water !== undefined && y >= m.water)) continue;
      while (open(b + 1, y) && (!open(b + 1, y + 1) || b + 1 === this.at)) b++;
      if (b - x >= best) { best = b - x; run = [y, x, b]; }
    }
    if (run) {
      for (x = run[1]; x <= run[2]; x++) add(run[0], 'rail', x, x === run[1] ? -1 : x === run[2] ? 1 : 0);
      a = this.at >= run[1] && this.at <= run[2] ? this.at : Math.abs(run[1] - this.at) < Math.abs(run[2] - this.at) ? run[1] : run[2];      // where it is emptied: next to the shaft
      b = a - run[1] > run[2] - a ? run[1] : run[2]; a += b > a ? 1 : -1;
      this.cart = { cy: run[0], home: a * C + 8, far: b * C + (b > a ? 6 : 10), x: b * C + 8, load: 0.7, st: 'fill', t: 0, item: null };
    }
    /* lamps on the props, drops from the roof, the bird where the air is worst */
    for (y = 1; y < R; y++) for (x = 1; x < W - 1; x++) if (open(x, y) && !open(x, y - 1)) {
      if (gear.lamp && !open(x, y + 1) && this.kind(x, y) !== 'cave' && ((x * 2 + y * 3) % 7 === 0) && (m.water === null || m.water === undefined || y < m.water)) this.lamps.push({ x: x * C + 8, y: y * C + 3 });
      if (hash(x, y, 311) < (m.water !== null && m.water !== undefined && y >= m.water - 3 ? 0.4 : this.kind(x, y) === 'cave' ? 0.6 : 0.07)) { for (b = y; open(x, b + 1); b++); this.drips.push({ x: x * C + 3 + Math.floor(hash(x, y, 312) * 10), cy: y, end: b, every: 2600 + hash(x, y, 313) * 4200, off: hash(x, y, 314) * 6000 }); }
    }
    if (gear.lamp && this.wide < 4) for (y = 2; y < deep; y += 5) if (open(this.at, y) && (m.water === null || m.water === undefined || y < m.water)) this.lamps.push({ x: this.at * C + 13, y: y * C + 2 });
    if (gear.windlass || this.pit) { for (y = 0; open(this.at, y); y++); if (y > 1) this.rope = { x: this.at * C + (this.pit ? 3 : 12), end: y * C - 9 }; if (m.water !== null && m.water !== undefined && this.rope) this.rope.end = Math.min(this.rope.end, m.water * C - 2); }
    if (gear.pump && m.water !== null && m.water !== undefined) for (y = 0; open(this.at, y); y++) add(y, 'pump', this.at, open(this.at, y + 1) ? 0 : 1);
    if (gear.bird) for (y = deep - 1; y > 1 && !this.cage; y--) for (x = 1; x < W - 1 && !this.cage; x++) if (open(x, y) && !open(x, y - 1) && !open(x, y + 1) && !lad[x + ',' + y] && (m.water === null || m.water === undefined || y < m.water)) this.cage = { x: x * C + 4, y: y * C + 3 };
  };

  /* Which pixels are hollow: the cells rounded off, their edges uneven, their floors nearly level. */
  S.mask = function (cy) {
    if (cy < -1 || cy >= this.rows || this.masked[cy + 1]) return; this.masked[cy + 1] = 1;
    var o = this.open, st = this.st, w = this.w, XI = this.XI, XF = this.XF, f1 = field(4, 221), f2 = field(16, 222), shift = this.m.id * 37, narrow = this.well, gy, x, v, j, fv, r0, r1, i, a, b, f, g, r, n, k, t;
    for (gy = cy * C; gy < cy * C + C; gy++) {
      v = (gy - 7.5) / C; j = Math.floor(v); fv = soft(v - j); r0 = (j + 2) * st; r1 = r0 + st; k = (SKY + gy) * w; n = (gy + 512 & 255) * 256; if (j + 2 < 0) continue;
      for (x = 0; x < w; x++) {
        i = XI[x]; a = o[r0 + i]; a += (o[r0 + i + 1] - a) * XF[x]; b = o[r1 + i]; b += (o[r1 + i + 1] - b) * XF[x];
        if (a + b < 0.4) { this.hole[k + x] = 0; continue; }
        f = a + (b - a) * fv; g = a - b; r = f1[n + (x + shift & 255)] * 0.12 + f2[n + (x + shift & 255)] * 0.1; t = g < 0.1 ? 0.5 + r : g > 0.55 ? 0.66 + r * 0.25 : 0.5 + r + (g - 0.1) / 0.45 * (0.16 - r * 0.75);
        this.hole[k + x] = f > (narrow ? 0.97 : t) ? 1 : 0;
      }
    }
  };
  S.feet = function (x, cy) { var i = Math.round(x), y = cy * C + 5; this.mask(cy); this.mask(cy + 1); if (i < 0 || i >= this.w) return cy * C + 14; while (y < cy * C + 17 && this.hole[(SKY + y) * this.w + i]) y++; return y > cy * C + 15 ? cy * C + 14 : y; };

  /* One row of cells, painted. */
  S.paint = function (cy) {
    if (cy < 0 || cy >= this.rows || this.done[cy]) return; this.done[cy] = 1;
    this.mask(cy - 1); this.mask(cy); this.mask(cy + 1);
    var self = this, m = this.m, w = this.w, W = m.w, R = this.rows, st = this.st, hole = this.hole, base = this.base, vis = this.vis, face = this.face, over = this.over, XI = this.XI, XF = this.XF, wx = field(16, 231), wy = field(16, 232), ux = field(4, 233), uy = field(8, 234), night = dark(), wet = tile('water');
    var shift = m.id * 53, surface = m.water === null || m.water === undefined ? 1e9 : m.water * C + 4, gleam = this.glints[cy] = [], bright = { }, gy, x, v, j, fv, r0, r1, n, ti, i, k, a, b, q, c, o, X, Y, up; 'wXxO'.split('').forEach(function (l) { bright[NO[l]] = 1; });
    var INK = NO.k, WL = NO.O, WM = NO.o;
    for (gy = cy * C; gy < cy * C + C; gy++) {
      v = (gy - 7.5) / C; j = Math.floor(v); fv = soft(v - j); r0 = (j + 2) * st; r1 = r0 + st; k = (SKY + gy) * w; n = (gy & 255) * 256;
      for (x = 0; x < w; x++) {
        i = XI[x]; a = vis[r0 + i]; a += (vis[r0 + i + 1] - a) * XF[x]; b = vis[r1 + i]; b += (vis[r1 + i + 1] - b) * XF[x]; a += (b - a) * fv;
        ti = (gy + shift & TH - 1) * TW + (x + shift + (gy + shift >> 7) * 90 & TW - 1); i = k + x;
        v = n + (x + shift & 255); a += (wx[v] + uy[v]) * 0.07 * (a < 0.9 ? 1 : 0); if (a < 0.2) { base[i] = night[ti]; continue; } /* and from there to here in three steps */ X = x + wx[v] * 7.5 + ux[v] * 1.6; Y = gy + wy[v] * 5 + uy[v] * 2.6; X = X < 0 ? 0 : X >> 4; Y = Y < 0 ? 0 : Y >> 4; if (X >= W) X = W - 1; if (Y >= R) Y = R - 1;
        q = Y * W + X; c = face[q][ti]; o = over[q]; if (o) { o = o[ti]; if (o) c = o; }
        up = hole[i - w];
        if (hole[i]) {
          if (gy >= surface) c = gy === surface ? WL : gy < surface + 2 ? WM : wet[ti];
          else if (!up || (x && !hole[i - 1]) || (x < w - 1 && !hole[i + 1])) c = INK;
          else { c = BACK[c]; if (!hole[i - 2 * w] || !hole[i - 3 * w] || (x > 1 && !hole[i - 2])) c = DIM[c]; }
        } else {
          if (up) c = LITE[LITE[c]]; else if (hole[i - 2 * w]) c = LITE[c]; else if ((x && hole[i - 1]) || (x < w - 1 && hole[i + 1])) c = LITE[c]; else if (hole[i + w]) c = DIM[c];
          if (o && bright[o] && a > 0.9) gleam.push(x, SKY + gy);
        }
        base[i] = a < 0.36 ? DIM[DIM[DIM[c]]] : a < 0.56 ? DIM[DIM[c]] : a < 0.76 ? DIM[c] : c;
      }
    }
    this.finds(cy);
    (this.items[cy] || []).forEach(function (q) { DRAW[q[0]].call(self, q[1], cy, q[2]); });
  };
  /* Puts one pixel into the kept picture: only in this row of cells. */
  S.dot = function (x, gy, c) { if (x >= 0 && x < this.w && gy >= this.y0 && gy < this.y1) this.base[(SKY + gy) * this.w + x] = typeof c === 'string' ? NO[c] | (this.self && this.self.indexOf(c) >= 0 ? SELF : 0) : c; };
  S.stampAt = function (rows, x, gy, map, line, veil) {
    var j, i, c, self = this; function at(i, j) { return j < 0 || i < 0 || j >= rows.length || i >= rows[j].length ? '.' : rows[j][i]; }
    if (line) for (j = -1; j <= rows.length; j++) for (i = -1; i <= rows[0].length; i++) if (at(i, j) === '.' && (at(i - 1, j) !== '.' || at(i + 1, j) !== '.' || at(i, j - 1) !== '.' || at(i, j + 1) !== '.')) if (!veil || veil(x + i, gy + j)) self.dot(x + i, gy + j, line);
    for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) { c = rows[j][i]; if (c !== '.' && (!veil || veil(x + i, gy + j))) this.dot(x + i, gy + j, map && map[c] || c); }
  };
  /* Old bones and lost things still in the ground. */
  S.finds = function (cy) {
    var x, k, l, r, W = this.m.w, self = this; this.y0 = cy * C; this.y1 = this.y0 + C;
    function known(v) { return function () { return v > 0.3; }; }
    for (x = 0; x < W; x++) {
      k = this.kind(x, cy); if ((k !== 'bone' && k !== 'lost') || this.isOpen(x, cy) || !(this.seen(x, cy) > 0)) continue;
      if (k === 'lost') { l = LOST[Math.floor(hash(x, cy, 341) * LOST.length)][0]; this.stampAt(l, x * C + 3, cy * C + 3, null, 'k', known(this.seen(x, cy))); continue; }
      l = self.kind(x - 1, cy) === 'bone'; r = self.kind(x + 1, cy) === 'bone';
      this.stampAt(!l && !r ? BONE.one : !l ? BONE.front : r ? BONE.mid : BONE.back, x * C + (!l && !r ? 2 : 0), cy * C + 2, null, 'a', known(this.seen(x, cy)));
    }
  };
  var NEST = [[[0, -3], [0, 4], [-6, 9], [-13, 8]], [[0, 4], [5, 11], [3, 17], [-4, 20]], [[5, 11], [14, 13]]];
  function line(a, b, put) { var n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), i; for (i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n)); }
  var DRAW = {
    ladder: function (cx, cy) {
      var x = cx * C + (this.rope && cx === this.at && !this.pit ? 1 : 4), y, i, real = (this.m.gear || {}).ladder !== false && (this.m.gear || {}).ladder;
      for (y = cy * C; y < cy * C + C; y++) {
        if (y > cy * C + 13 && !this.isOpen(cx, cy + 1)) break;
        if (!real) { this.dot(x + 1, y, y % 4 === 0 ? 'k' : 'd'); this.dot(x + 2, y, 'c'); this.dot(x + 3, y, 'c'); this.dot(x + 4, y, y % 4 === 2 ? 'k' : 'b'); this.dot(x + 5, y, 'k'); continue; }      // a trunk with notches
        this.dot(x, y, 'd'); this.dot(x + 6, y, 'c'); this.dot(x + 7, y, 'k');
        if (y % 4 === 1) for (i = 1; i < 6; i++) this.dot(x + i, y, i < 3 ? 'e' : 'd'); else if (y % 4 === 2) for (i = 1; i < 6; i++) this.dot(x + i, y, 'a');
      }
    },
    plank: function (cx, cy, side) { var y = cy * C + 14, x = side < 0 ? cx * C - 2 : cx * C + 11, i, n = 7; for (i = 0; i < n; i++) { this.dot(x + i, y, i % 5 === 4 ? 'c' : 'd'); this.dot(x + i, y + 1, 'a'); } },
    post: function (cx, cy, top) {
      var x = cx * C, y, i, j, w = this.w, h = this.hole, broad = [-10, 10];
      for (y = cy * C + (top ? 3 : 0); y < cy * C + C; y++) { if (!h[(SKY + y) * w + x] && y > cy * C + 8) break; this.dot(x - 2, y, hash(y >> 2, cx, 351) < 0.2 ? 'e' : 'd'); this.dot(x - 1, y, 'c'); this.dot(x, y, hash(y >> 1, cx, 352) < 0.25 ? 'b' : 'c'); this.dot(x + 1, y, 'b'); this.dot(x + 2, y, 'k'); }
      if (!top) return;
      for (i = broad[0]; i < broad[1]; i++) { if (h[(SKY + cy * C + 7) * w + x + i] === 0) continue; this.dot(x + i, cy * C + 1, 'k'); this.dot(x + i, cy * C + 2, (i + 20) % 7 === 3 ? 'c' : 'e'); this.dot(x + i, cy * C + 3, 'c'); this.dot(x + i, cy * C + 4, 'a'); }
      for (i = 0; i < (top > 1 ? 5 : 3); i++) { this.dot(x - 3 - i, cy * C + 8 - i - (top > 1 ? -1 : 1), 'c'); this.dot(x + 2 + i, cy * C + 8 - i - (top > 1 ? -1 : 1), 'b'); }       // braces
    },
    rail: function (cx, cy, end) {
      var x, y = cy * C + 13; for (x = cx * C + (end < 0 ? 4 : 0); x < cx * C + (end > 0 ? 12 : C); x++) { this.dot(x, y, x % 9 === 0 ? 'w' : '2'); this.dot(x, y + 1, x % 5 < 2 ? 'b' : '5'); if (x % 5 < 2) this.dot(x, y + 2, 'a'); }
      if (end) { x = cx * C + (end < 0 ? 3 : 11); for (y -= 4; y < cy * C + 14; y++) { this.dot(x, y, 'd'); this.dot(x + 1, y, 'b'); } }
    },
    crystal: function (cx, cy) {
      var n = hash(cx, cy, 361), r = CRYSTAL[Math.floor(hash(cx, cy, 362) * CRYSTAL.length)]; if (n > 0.86) return; this.self = 'wBAOonHF'; if (this.isOpen(cx, cy - 1) && hash(cx, cy, 365) < 0.62) r = TALL[Math.floor(hash(cx, cy, 366) * TALL.length)];
      this.stampAt(r, cx * C + Math.floor(n * 6), cy * C + 15 - r.length, null, 'k'); if (hash(cx, cy, 363) < 0.5) this.stampAt(CRYSTAL[3], cx * C + 11, cy * C + 10, { w: 'w', B: 'O', A: 'n', z: 'm', y: 'l' }); this.self = null;
      this.shine.push({ x: cx * C + 6, y: cy * C + 11 });
    },
    /* what shines in the dark lights up the wall behind it a little */
    aura: function (cx, cy, at) { var x, y, d, x0 = cx * C + 7, y0 = at * C + 9; for (y = cy * C; y < cy * C + C; y++) for (x = Math.max(0, x0 - 20); x < Math.min(this.w, x0 + 20); x++) { d = Math.sqrt((x - x0) * (x - x0) + (y - y0) * (y - y0)); if (d < 20 && this.hole[(SKY + y) * this.w + x] && d + Math.sin(x * 0.9 + y * 0.6) < 15) this.base[(SKY + y) * this.w + x] = NO[d < 8 ? 'z' : 'y'] | SELF; } },
    down: function (cx, cy) { var i, r; for (i = 0; i < 2; i++) if (hash(cx, cy, 371 + i) < 0.75) { r = DOWN[Math.floor(hash(cx, cy, 373 + i) * DOWN.length)]; this.stampAt(r, cx * C + 1 + i * 8 + Math.floor(hash(cx, i, 375) * 4), cy * C + 1, null, null); } },
    nest: function () {
      var x = this.nest.x, self = this; NEST.forEach(function (l) { for (var i = 1; i < l.length; i++) line(l[i - 1], l[i], function (a, b) { self.dot(x + a, b, 'k'); self.dot(x + a + 1, b, 'k'); self.dot(x + a, b + 1, 'K'); }); });
      [[-14, 8], [-4, 21], [14, 13]].forEach(function (q, n) { for (var j = -2; j < 3; j++) for (var i = -4 + Math.abs(j); i < 5 - Math.abs(j); i++) self.dot(x + q[0] + i, q[1] + j, j < 0 ? 'k' : 'K'); for (i = 0; i < 3 - n; i++) self.dot(x + q[0] - 2 + i * 2, q[1] + 2, 'E'); });
      if (this.y0 === 0) [-3, -2, -1, 2, 3, 4].forEach(function (i) { for (var j = 0; j < 3 - Math.abs(i > 0 ? i - 1 : i); j++) self.base[(SKY - 3 - j) * self.w + x + i] = NO[j ? 'd' : 'c']; });
    },
    pipe: function (cx, cy) { var x = cx * C + 5, y; for (y = cy * C; y < cy * C + C; y++) { ['k', '4', '2', '3', '4', '5', 'k'].forEach(function (c, i) { this.dot(x + i, y, y % 16 === 14 ? '5' : y % 16 === 15 ? '1' : c); }, this); } },
    /* what has been cut and not carried up yet */
    blocks: function (cx, cy) { var n = Math.floor(hash(cx, cy, 317) * 3), x = cx * C + 2 + Math.floor(hash(cx, cy, 318) * 4), r = [['.ww111..', 'w1112223', '12223334', '22223344', '.333444.'], ['..ww11..', '.w11223.', '.122334.', 'ww12w112', '11231223', '23341334', '.334.34.'], ['.w1..12.', '1223.234', '2334w345', '.341223.', '..12334.']][n], y; for (y = cy * C + 8; y < cy * C + C && this.hole[(SKY + y) * this.w + x + 4]; y++); this.stampAt(r, x, y - r.length + 1, null, 'k'); },
    pump: function (cx, cy, last) { var x = cx * C + 14, y; for (y = cy * C; y < cy * C + (last ? 11 : C); y++) { this.dot(x - 1, y, 'k'); this.dot(x, y, y % 8 === 7 ? 'v' : 'u'); this.dot(x + 1, y, y % 8 === 7 ? 'u' : 't'); } }
  };

  /* Daylight: down the shaft a little way, and to the bottom of a pit. Also how much light each spot swallows. */
  S.shade = function () {
    var cy, x, y, i, eat = this.eat, day = this.day, lw = this.lw, top = SKY >> 1, air = this.pit ? 2 : this.wide > 3 ? 4 : 8, end = Math.min(this.lh, top + (this.deep + 4) * 8);
    for (cy = -1; cy < Math.min(this.rows, this.deep + 4); cy++) this.mask(cy);
    for (y = 0; y < this.lh; y++) for (x = 0; x < lw; x++) { i = y * lw + x; eat[i] = y < top - 1 ? air : this.hole[(y * 2 + 1) * this.w + x * 2] || this.hole[y * 2 * this.w + x * 2 + 1] ? 7 : 27; day[i] = y < top - 1 ? 255 : eat[i] === 27 ? Math.max(0, 262 - (y - top) * 15) : 0; }
    this.shine = this.shine || []; this.shine.length = 0;
    for (i = 0; i < 2; i++) spread(day, eat, lw, 0, Math.max(0, top - 4), lw, end, this.pit ? 0.3 : 1.3);
  };
  /* Light goes from each spot to its neighbors and loses a little on the way, more in rock. Twice over the whole piece, there and back; eight ways and eight more in between, so that a pool of light is round. */
  function spread(L, eat, lw, x0, y0, x1, y1, soften) {
    var x, y, i, c, d, e, v, a; soften = soften || 1; x0 += 2; x1 -= 2;
    for (y = Math.max(2, y0 + 1); y < y1; y++) for (x = x0; x < x1; x++) {
      i = y * lw + x; c = eat[i] > 20 ? eat[i] : eat[i] * soften; d = c * 1.4; e = c * 2.2; v = L[i];
      a = L[i - 1] - c; if (a > v) v = a; a = L[i - lw] - c; if (a > v) v = a; a = L[i - lw - 1] - d; if (a > v) v = a; a = L[i - lw + 1] - d; if (a > v) v = a;
      a = L[i - lw - 2] - e; if (a > v) v = a; a = L[i - lw + 2] - e; if (a > v) v = a; a = L[i - lw - lw - 1] - e; if (a > v) v = a; a = L[i - lw - lw + 1] - e; if (a > v) v = a; L[i] = v;
    }
    for (y = Math.min(y1 - 2, L.length / lw - 3); y >= y0; y--) for (x = x1 - 1; x >= x0; x--) {
      i = y * lw + x; c = eat[i] > 20 ? eat[i] : eat[i] * soften; d = c * 1.4; e = c * 2.2; v = L[i];
      a = L[i + 1] - c; if (a > v) v = a; a = L[i + lw] - c; if (a > v) v = a; a = L[i + lw + 1] - d; if (a > v) v = a; a = L[i + lw - 1] - d; if (a > v) v = a;
      a = L[i + lw + 2] - e; if (a > v) v = a; a = L[i + lw - 2] - e; if (a > v) v = a; a = L[i + lw + lw + 1] - e; if (a > v) v = a; a = L[i + lw + lw - 1] - e; if (a > v) v = a; L[i] = v;
    }
  }

  /* ================================================================ who is down there, and what they are doing */

  S.walkable = function (cx, cy) { return this.isOpen(cx, cy) && (!this.isOpen(cx, cy + 1) || !!this.lad[cx + ',' + cy] || !!this.lad[cx + ',' + (cy + 1)]); };
  /* The way from one cell to another along floors and ladders, or null. Row -1 is the grass above the shaft. */
  S.route = function (a, b) {
    var W = this.m.w, from = {}, line = [a], k, q, i, n, list, end = b[0] + ',' + b[1], out; from[a[0] + ',' + a[1]] = null;
    for (i = 0; i < line.length && i < 900; i++) {
      q = line[i]; k = q[0] + ',' + q[1]; if (k === end) { for (out = []; q; q = from[q[0] + ',' + q[1]]) out.unshift(q); return out; }
      list = []; if (q[1] >= 0) { if (this.walkable(q[0] - 1, q[1])) list.push([q[0] - 1, q[1]]); if (this.walkable(q[0] + 1, q[1])) list.push([q[0] + 1, q[1]]); if (this.lad[k]) list.push([q[0], q[1] - 1]); }
      if (this.lad[q[0] + ',' + (q[1] + 1)]) list.push([q[0], q[1] + 1]);
      for (n = 0; n < list.length; n++) { k = list[n][0] + ',' + list[n][1]; if (from[k] === undefined && list[n][0] >= 0 && list[n][0] < W) { from[k] = q; line.push(list[n]); } }
    }
    return null;
  };
  S.midX = function (cx, cy) { return cx * C + (this.rope && !this.pit && cx === this.at && this.lad[cx + ',' + cy] ? 5 : 8); };
  function near(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  /* Keeps the figures in step with m.inside: who is new comes down the ladder, who is missing climbs out. */
  S.people = function (find, first) {
    var m = this.m, self = this, list = (m.inside || []).slice(0, 14), i, e;
    for (i = 0; i < this.miners.length; i++) this.miners[i].on = false;
    list.forEach(function (q, n) {
      var p = find(q.id), at = [q.cx, q.cy]; if (!p) return; e = near(self.miners, q.id);
      if (!self.isOpen(at[0], at[1])) at = self.close(at);
      if (!e) {
        e = { id: q.id, x: 0, y: 0, at: [self.at, -1], path: [], right: false, st: 'go', t: hash(q.id, n, 5) * 5000, beat: hash(q.id, 1, 6) * 700, load: false, step: 0, n: 0 }; self.miners.push(e);
        if (first) { e.at = at.slice(); e.st = 'work'; e.n = Math.floor(hash(q.id, 2, 6) * 9); } e.x = self.midX(e.at[0], e.at[1]); e.y = e.at[1] < 0 ? 0 : self.feet(e.x, e.at[1]);
      }
      e.on = true; e.look = mini(p); e.p = p; e.item = q.item || null; e.boss = n; e.real = q.st || null; e.to2 = q.to || null;
      if (!e.goal || e.goal[0] !== at[0] || e.goal[1] !== at[1]) { e.goal = at; if (!first && e.st === 'work') e.st = 'go'; e.path = []; }
    });
    for (i = this.miners.length - 1; i >= 0; i--) { e = this.miners[i]; if (!e.on && e.st !== 'out') { e.st = 'out'; e.path = []; e.load = !!e.item; } if (e.gone) this.miners.splice(i, 1); }
    /* with three or more down there, the last one sees to the cart */
    e = this.cart && this.miners.filter(function (q) { return q.on && !q.real; }); this.carter = e && e.length > 2 && this.route([this.at, 0], [Math.floor(this.cart.far / C), this.cart.cy]) ? e[e.length - 1].id : null;
  };
  S.close = function (at) { for (var r = 1; r < 9; r++) for (var j = -r; j <= r; j++) for (var i = -r; i <= r; i++) if (this.walkable(at[0] + i, at[1] + j)) return [at[0] + i, at[1] + j]; return [this.at, 0]; };
  S.send = function (e, to) {
    var p = this.route(e.at, to); if (!p) { e.at = to.slice(); e.x = this.midX(to[0], to[1]); e.y = to[1] < 0 ? 0 : this.feet(e.x, to[1]); e.path = []; return; }
    p.shift(); e.path = p;
  };
  /* The wall somebody works on: the side where what they are after can be seen, or else any side that is solid. */
  S.wall = function (e) {
    var x = e.at[0], y = e.at[1], self = this, best = 0, side = -1; [-1, 1].forEach(function (d) { var k = self.kind(x + d, y), v = self.isOpen(x + d, y) ? 0 : k && G.CELL && G.CELL[k] && G.CELL[k].gives && e.item && G.CELL[k].gives[e.item] ? 3 : k ? 1 : 0; if (v > best) { best = v; side = d; } });
    e.face = best; return side;
  };
  S.chips = function (x, y, item, n, wide) { for (var r = inkOf(item), i = 0; i < n && this.bits.length < 90; i++) this.bits.push({ x: x, y: y, vx: (Math.random() - 0.5) * (wide || 34), vy: -12 - Math.random() * 34, c: NO[r[Math.floor(Math.random() * 3)]], t: 0, ms: 420 + Math.random() * 380, g: 150 }); };
  S.sound = function (name, x, y) { if (this.heard) this.heard(name, x, y); };
  S.live = function (dt) {
    var i, e, q, d, goal, sp, c = this.cart, others = this.miners;
    this.life += dt;
    for (i = 0; i < this.miners.length; i++) {
      e = this.miners[i]; e.t += dt; e.step += dt; e.moving = false; e.climb = false;
      if (e.real && e.st !== 'out') { this.follow(e, dt); continue; }
      if (e.id === this.carter && c) { this.push(e, c, dt); continue; }
      if (e.st === 'push') { e.st = 'go'; e.path = []; }
      if (e.path.length) { this.walk(e, dt * (e.real ? 0.05 : e.load ? 0.0152 : 0.019)); continue; }
      if (e.st === 'out') { if (e.at[1] < 0) { e.gone = true; continue; } this.send(e, [this.at, -1]); if (!e.path.length) e.gone = true; continue; }
      if (e.st === 'go') { if (e.at[0] === e.goal[0] && e.at[1] === e.goal[1]) { e.st = 'work'; e.t = 0; e.load = false; e.n = 0; } else this.send(e, e.goal); continue; }
      if (e.st === 'haul') { if (e.t > 900) { e.load = false; e.st = 'go'; if (c && e.to === 'cart') c.load = Math.min(1, c.load + 0.25), c.item = e.item || c.item; this.chips(e.x, (e.to === 'cart' ? c.cy * C + 7 : e.y - 3), e.item, 3, 14); } continue; }
      if (e.st === 'rest') { if (e.t > 5200) { e.st = 'work'; e.t = 0; } continue; }
      if (e.st === 'work') {
        d = this.wall(e); e.right = d > 0; goal = e.at[0] * C + (e.face ? (d > 0 ? 9 : 7) : 8) + ((e.boss % 3) - 1) * (e.face ? 0 : 3); for (q = 0; q < others.length; q++) if (others[q] !== e && others[q].st === 'work' && others[q].at[0] === e.at[0] && others[q].at[1] === e.at[1] && others[q].id < e.id) goal -= d * 6;
        e.x += clamp(goal - e.x, -dt * 0.02, dt * 0.02); e.y = this.feet(e.x, e.at[1]);
        e.beat += dt; if (e.beat > 760) { e.beat -= 760; e.n++; this.chips(e.x + d * 8, e.y - 5, e.item || 'stone', 3); this.sound('pick', e.x, e.y); }
        if (e.n > 9 + (e.id % 5) * 2) { e.n = 0; e.t = 0; if (hash(e.id, Math.floor(this.life / 9000), 401) < 0.16) { e.st = 'rest'; continue; } e.load = true; e.st = 'haul'; goal = this.drop(e); if (goal) this.send(e, goal); }
      }
    }
    for (i = this.bits.length - 1; i >= 0; i--) { e = this.bits[i]; e.t += dt; e.vy += e.g * dt / 1000; e.x += e.vx * dt / 1000; e.y += e.vy * dt / 1000; if (e.t > e.ms) this.bits.splice(i, 1); else if (e.vy > 0 && this.solid(e.x, e.y)) { e.vy = 0; e.vx = 0; e.g = 0; } }
    if (c && !this.carter) { if (others.some(function (q) { return q.real; })) this.roll(c, dt); else c.load += (0.7 - c.load) * dt / 9000; }
  };
  S.solid = function (x, gy) { x = Math.round(x); gy = Math.round(gy) + SKY; return x < 0 || x >= this.w || gy < 0 || gy >= this.h || !this.hole[gy * this.w + x]; };
  /* Where a full basket is emptied: into the cart on the same floor, into the bucket at the foot of the shaft, or it is carried all the way up. */
  S.drop = function (e) {
    var c = this.cart, a; e.to = '';
    if (c) { a = [Math.floor(c.x / C), c.cy]; if (c.st === 'fill' && e.at[1] === c.cy && Math.abs(a[0] - e.at[0]) < 9) { e.to = 'cart'; return a; } }
    if (this.rope && !this.pit) { a = [this.at, Math.floor((this.rope.end + 8) / C)]; if (this.isOpen(a[0], a[1])) return a; }
    return [this.at, this.pit ? 0 : -1];
  };
  /* dist: how many pixels somebody gets along just now. A ladder takes a little longer than a floor. */
  S.walk = function (e, dist) {
    var q, up, tx, ty, sx, d, n = 0; e.moving = true;
    while (e.path.length && dist > 0 && n++ < 60) {
      q = e.path[0]; up = q[1] !== e.at[1]; tx = this.midX(q[0], q[1]); e.climb = false;
      if (up) {
        sx = this.midX(q[0], Math.max(q[1], e.at[1])); d = Math.abs(sx - e.x);
        if (d > 0.5) { e.right = sx > e.x; if (d > dist) { e.x += sx > e.x ? dist : -dist; return; } dist -= d; } e.x = sx; e.climb = true;
        ty = q[1] < 0 ? 0 : this.isOpen(q[0], q[1] + 1) ? (q[1] + 1) * C - 2 : this.feet(tx, q[1]); d = Math.abs(ty - e.y) * 1.4; if (d > dist) { e.y += (ty > e.y ? dist : -dist) / 1.4; return; } e.y = ty; dist -= d;
      } else {
        d = Math.abs(tx - e.x); if (d > 0.3) e.right = tx > e.x; if (d > dist) { e.x += tx > e.x ? dist : -dist; e.y = this.isOpen(Math.floor(e.x / C), q[1] + 1) ? (q[1] + 1) * C - 2 : this.feet(e.x, q[1]); return; }
        e.x = tx; e.y = this.isOpen(q[0], q[1] + 1) ? (q[1] + 1) * C - 2 : this.feet(e.x, q[1]); dist -= d;
      }
      e.at = q.slice(); e.path.shift();
    }
    if (!e.path.length) e.t = 0;
  };
  /* Somebody whose steps are known (js/41-digging.js): the figure keeps up with them, works where they work and carries what they carry. */
  S.follow = function (e, dt) {
    var d, goal; if (e.at[0] !== e.goal[0] || e.at[1] !== e.goal[1] || e.path.length) { d = e.path[e.path.length - 1]; if (!d || d[0] !== e.goal[0] || d[1] !== e.goal[1]) this.send(e, e.goal); }
    e.load = e.real === 'back' && !!e.item; e.st = e.real === 'wait' ? 'rest' : e.real === 'dig' ? 'work' : 'go';
    if (e.path.length) { this.walk(e, dt * Math.max(0.028, e.path.length * 0.034)); return; }
    if (e.st !== 'work') { e.idle = (e.idle || 0) + dt; e.moving = e.st === 'go' && e.idle < 260; return; } e.idle = 0;
    d = e.to2 && e.to2[0] !== e.at[0] ? (e.to2[0] > e.at[0] ? 1 : -1) : this.wall(e); e.face = 1; e.right = d > 0; goal = e.at[0] * C + (d > 0 ? 9 : 7) + ((e.boss % 3) - 1); e.x += clamp(goal - e.x, -dt * 0.03, dt * 0.03); e.y = this.isOpen(e.at[0], e.at[1] + 1) ? (e.at[1] + 1) * C - 2 : this.feet(e.x, e.at[1]);
    e.beat += dt; if (e.beat > 760) { e.beat -= 760; this.chips(e.x + d * 8, e.y - 5, e.item || 'stone', 3); this.sound('pick', e.x, e.y); }
  };
  /* And the cart goes along with whoever comes by on its rails: full to the shaft, empty back. */
  S.roll = function (c, dt) {
    var i, e, out = c.far > c.home ? 1 : -1, way, by = null; for (i = 0; i < this.miners.length; i++) { e = this.miners[i]; e.pushes = false; if (!by && e.real && e.moving && !e.climb && e.at[1] === c.cy && Math.abs(e.x - c.x) < 15 && (e.real === 'back' ? e.right === (out < 0) : e.right === (out > 0))) by = e; }
    if (by) { way = by.real === 'back' ? -out : out; c.x = clamp(by.x + way * 11, Math.min(c.home, c.far), Math.max(c.home, c.far)); by.pushes = Math.abs(c.x - by.x) < 13; if (way !== out) { c.item = by.item || c.item; c.load = Math.min(1, c.load + dt / 900); } if ((c.t += dt) > 900) { c.t = 0; this.sound('cart', c.x, c.cy * C); } }
    if (Math.abs(c.x - c.home) < 2) c.load = Math.max(0, c.load - dt / 2600);
  };
  /* The cart: filled at the far end, pushed to the shaft, emptied there and pushed back. */
  S.push = function (e, c, dt) {
    var far = [Math.floor(c.far / C), c.cy], out = c.far > c.home ? 1 : -1, sp = dt * 0.017, side; e.load = false;
    if (e.st !== 'push') { if (e.at[1] === c.cy && Math.abs(e.at[0] - Math.floor(c.x / C)) < 2) { e.st = 'push'; e.path = []; } else { if (!e.path.length || e.st !== 'tocart') { e.st = 'tocart'; this.send(e, [Math.floor(c.x / C), c.cy]); } if (e.path.length) this.walk(e, dt * 0.019); return; } }
    c.t += dt;
    if (c.st === 'fill') { c.load = Math.min(1, c.load + dt / 6500); c.item = c.item || e.item || 'stone'; if (Math.random() < dt / 700) this.chips(c.x, c.cy * C + 4, c.item, 2, 10); if (c.t > 5200) { c.st = 'in'; c.t = 0; } }
    else if (c.st === 'in') { c.x += clamp(c.home - c.x, -sp, sp); e.moving = true; if (c.t % 900 < dt) this.sound('cart', c.x, c.cy * C); if (Math.abs(c.x - c.home) < 0.5) { c.st = 'empty'; c.t = 0; } }
    else if (c.st === 'empty') { c.load = Math.max(0, 1 - c.t / 1800); if (c.t > 2600) { c.st = 'back'; c.t = 0; } }
    else { c.x += clamp(c.far - c.x, -sp, sp); e.moving = true; if (c.t % 900 < dt) this.sound('cart', c.x, c.cy * C); if (Math.abs(c.x - c.far) < 0.5) { c.st = 'fill'; c.t = 0; c.item = e.item || c.item; } }
    side = c.st === 'back' || c.st === 'empty' ? -out : out; e.x += clamp(c.x + side * 11 - e.x, -sp * 2.2, sp * 2.2); e.right = side < 0; e.y = this.isOpen(Math.floor(e.x / C), c.cy + 1) ? (c.cy + 1) * C - 2 : this.feet(e.x, c.cy); e.at = [clamp(Math.floor(e.x / C), 0, this.m.w - 1), c.cy];
  };

  /* ================================================================ the grass, the sky of the hour, the building */

  var LAND = [                                                  // far hills, wood, meadow, turf: spring, summer, autumn, winter
    [['H', 'F'], ['i', 'h', 'g'], ['L', 'G', 'M'], ['L', 'G', 'M', 'N']], [['F', 'D'], ['h', 'g', 'f'], ['L', 'G', 'M'], ['L', 'G', 'M', 'N']],
    [['Z', 'z'], ['v', 'u', 't'], ['Q', 'P', 'R'], ['Q', 'P', 'R', 'T']], [['2', '3'], ['1', '2', '3'], ['w', '1', '2'], ['w', 'w', 'O', '2']]
  ];
  S.paintTop = function () {
    if (this.topDone) return; this.topDone = true;
    var w = this.w, base = this.base, L = LAND[this.season] || LAND[1], s = this.m.id * 7, x, y, i, r, cx, cy, h, dx, dy, put = function (x, y, c) { if (x >= 0 && x < w && y >= 0) base[y * w + x] = NO[c]; }, n;
    base.fill(0, 0, SKY * w); this.mask(-1);
    for (x = 0; x < w; x++) { h = SKY - 21 - Math.round(5 * Math.sin(x / 41 + s) + 3 * Math.sin(x / 17 + s * 2)); for (y = h; y < SKY; y++) put(x, y, y === h ? L[0][0] : (x + y * 2) % 7 === 0 ? L[0][0] : L[0][1]); }
    for (i = 0; i < w / 9; i++) { cx = i * 9 + hash(i, s, 1) * 7; r = 4 + hash(i, s, 2) * 4; cy = SKY - 9 - r * 0.6; for (y = Math.floor(cy - r); y < SKY - 5; y++) for (x = Math.floor(cx - r); x <= cx + r; x++) { dx = (x - cx) / r; dy = (y - cy) / r; if (dy < 0 ? dx * dx + dy * dy > 1 : Math.abs(dx) > 1) continue; n = dx + dy * 1.3 + (hash(x, y, 3) - 0.5) * 0.7; put(x, y, L[1][n < -0.7 ? 0 : n < 0.35 ? 1 : 2]); } }
    for (x = 0; x < w; x++) for (y = SKY - 9; y < SKY; y++) { n = Math.sin(x * 0.11 + y * 0.5 + s) + Math.sin(x * 0.047 - y * 0.9); put(x, y, n > 0.95 ? L[2][0] : n < -0.9 || y === SKY - 9 ? L[2][2] : L[2][1]); }
    /* real trees on the meadow, the same as in the town, and a tuft or a flower between them; none where the ground is open */
    for (i = 0, cx = 8 + hash(1, s, 14) * 20; cx < w; i++, cx += 26 + hash(i, s, 15) * 34) {
      x = Math.round(cx); if (Math.abs(x - this.at * C - 8) < 58 || (this.nest && Math.abs(x - this.nest.x) < 26) || this.dug[this.i(clamp(x >> 4, 0, this.m.w - 1), 0)]) continue; n = ['oak', 'pine', 'hazel', 'berrybush', 'oak', 'flowers', 'pine'][Math.floor(hash(i, s, 16) * 7)]; try { h = G._.nodePx(n, { season: this.season, v: hash(i, s, 17), full: 1 }); } catch (e) { continue; }
      for (dy = 0; dy < h.h; dy++) for (dx = 0; dx < h.w; dx++) { n = h.d[dy * h.w + dx]; if (n !== '.' && NO[n]) put(x - (h.w >> 1) + dx, SKY - 3 - h.h + dy, n); }
    }
    /* the edge of the turf hangs over the earth a little */
    this.paint(0);
    for (x = 0; x < w; x++) { if (this.hole[(SKY - 1) * w + x]) { if (this.pit) { h = hash(x >> 1, s, 13) < 0.4 ? 1 : 0; put(x, SKY - 1, L[3][1]); put(x, SKY, L[3][3]); if (h) put(x, SKY + 1, L[3][3]); put(x, SKY + 1 + h, 'k'); put(x, SKY + 2 + h, 'K'); } continue; } h = 1 + Math.floor(hash(x >> 1, s, 11) * 3.4); for (y = -3; y <= h; y++) if (y < 0 || !this.hole[(SKY + y) * w + x]) put(x, SKY + y, y < -1 ? L[3][0] : y === h ? L[3][3] : L[3][y < 1 ? 1 : 2]); if (!this.hole[(SKY + h + 1) * w + x]) put(x, SKY + h + 1, 'a'); n = hash(x >> 1, s, 12); if (n < 0.3) for (y = 4; y < 5 + n * 9; y++) put(x + (y > 5 && x & 1 ? 1 : 0), SKY - y, L[3][n < 0.15 ? 0 : 1]); }
  };
  function cloud(big) {                                         // round heads over a flat foot, each with its light side
    var l = big ? [7, 12, 5, 28, 12, 5, 21, 11, 6, 13, 8, 6.4] : [5, 8, 3.6, 17, 8, 3.6, 11, 6, 5], w = big ? 35 : 22, h = big ? 15 : 10, rows = [], x, y, i, u, v, c, r; for (y = 0; y < h; y++) { for (r = '', x = 0; x < w; x++) { for (c = '.', i = 0; i < l.length; i += 3) { u = (x - l[i]) / l[i + 2]; v = (y - l[i + 1]) / l[i + 2]; if (u * u + v * v < 1 && y < h - 1) c = u + v * 1.5 > 0.9 || y > h - 3 ? '2' : u + v * 1.4 > 0.35 ? '1' : 'w'; } r += c; } rows.push(r); } return rows;
  }
  S.sky = function (o, now) {
    var d = o.dark, dusk = d > 0.02 && d < 0.98, wet = /rain|snow|storm/.test(o.kind || ''), bands = wet ? (d > 0.6 ? 'KKlly' : '3322') : d >= 0.98 ? 'KlllmD' : dusk ? (d > 0.6 ? 'llyzAs' : d > 0.3 ? 'mzAsSv' : 'onSSSx') : 'nooooO', x, y, i, c, a, v = this.view, fb = this.fb, top = Math.max(0, v.y), end = Math.min(SKY, v.y + v.h), w = this.w, base = this.base, q;
    for (y = top; y < end; y++) { i = y / (SKY - 14) * bands.length; for (x = 0; x < v.w; x++) if (!fb[(y - v.y) * v.w + x]) { a = i; c = bands[clamp(Math.floor(a), 0, bands.length - 1)]; fb[(y - v.y) * v.w + x] = NO[c] + SELF; } }
    if (d > 0.55 && !wet) for (i = 0; i < 46; i++) { x = Math.floor(hash(i, 1, 21) * w); y = Math.floor(hash(i, 2, 21) * (SKY - 26)); if (!base[y * w + x] && hash(i, Math.floor(now / 700), 22) > 0.1) this.light(x, y, i % 4 ? 'n' : 'w'); }
    if (!wet && o.sun !== undefined) { a = o.sun; q = Math.sin(a) >= -0.1; if (!q) a += Math.PI; x = w / 2 + Math.cos(a) * w * 0.42; y = SKY - 22 - Math.sin(a) * (SKY - 34); this.behind(thing(q ? 'sun' : 'moon', function () { return fromPx(G._.iconPx(q ? 'ui_sun' : 'ui_moon')); }), Math.round(x - 8), Math.round(y - 8), true); }
    if (d < 0.98 || wet) for (i = 0; i < (wet ? 9 : o.kind === 'cloudy' ? 6 : 3); i++) { x = ((hash(i, 4, 23) * (w + 60) + now / (240 + i * 60)) % (w + 60)) - 30; this.behind(thing('cloud' + (i & 1) + wet + (d > 0.4), function () { var m = wet || d > 0.4 ? { w: d > 0.4 ? 'z' : '2', 1: d > 0.4 ? 'y' : '3', 2: d > 0.4 ? 'l' : '4' } : null; return sprite(cloud(i & 1), m, false); }), Math.round(x), 4 + Math.floor(hash(i, 5, 23) * 24), true); }
  };

  /* ================================================================ one frame */

  /* Pictures that move are laid over the copy of what is in view. x, y: pixels of the whole slice. */
  S.lay = function (s, x, y, self) {
    var v = this.view, fb = this.fb, i, j, c, a = Math.max(0, v.x - x), b = Math.min(s.w, v.x + v.w - x), k; x = Math.round(x); y = Math.round(y); a = Math.max(0, v.x - x); b = Math.min(s.w, v.x + v.w - x);
    for (j = Math.max(0, v.y - y); j < s.h && y + j < v.y + v.h; j++) { k = (y + j - v.y) * v.w + x - v.x; for (i = a; i < b; i++) { c = s.d[j * s.w + i]; if (c) fb[k + i] = self ? c | SELF : c; } }
  };
  S.behind = function (s, x, y) {                              // behind the hills: only where there is sky
    var v = this.view, i, j, c; for (j = 0; j < s.h; j++) for (i = 0; i < s.w; i++) { c = s.d[j * s.w + i]; if (!c || x + i < v.x || x + i >= v.x + v.w || y + j < v.y || y + j >= v.y + v.h || y + j < 0 || y + j >= SKY || this.base[(y + j) * this.w + this.col(x + i)]) continue; this.fb[(y + j - v.y) * v.w + x + i - v.x] = c | SELF; }
  };
  S.light = function (x, y, c) { var v = this.view; x = Math.round(x) - v.x; y = Math.round(y) - v.y; if (x >= 0 && y >= 0 && x < v.w && y < v.h) this.fb[y * v.w + x] = NO[c] | SELF; };
  S.px = function (x, y, c) { var v = this.view; x = Math.round(x) - v.x; y = Math.round(y) - v.y; if (x >= 0 && y >= 0 && x < v.w && y < v.h) this.fb[y * v.w + x] = typeof c === 'string' ? NO[c] : c; };

  var NOON = [1, 1, 1, 0, 0, 0], NIGHT = [0.3, 0.26, 0.44, 18, 8, 58], EVENING = [[1, 0.92, 0.78, 10, 4, 0], [0.98, 0.84, 0.8, 14, 4, 8], [0.84, 0.74, 0.84, 16, 4, 18], [0.66, 0.62, 0.82, 16, 5, 30], [0.49, 0.47, 0.7, 16, 6, 42], [0.38, 0.35, 0.56, 17, 8, 52]], RAIN = [0.8, 0.85, 0.98, 2, 4, 12];
  var DEEP = [0.27, 0.25, 0.43, 11, 7, 35], WARM = [[0.5, 0.37, 0.43, 22, 9, 26], [0.76, 0.57, 0.48, 28, 11, 14], [0.98, 0.82, 0.62, 28, 13, 4], [1.08, 1, 0.86, 22, 13, 6]], COOL = [[0.48, 0.4, 0.5, 18, 10, 32], [0.76, 0.63, 0.57, 24, 13, 18], [0.98, 0.87, 0.73, 26, 15, 8], [1.08, 1.03, 0.94, 24, 17, 11]];
  function mix(a, b, k) { return a.map(function (x, i) { return x + (b[i] - x) * k; }); }
  var STEP = 5;
  /* For every ink in every amount of lamplight and daylight, its color on the screen. */
  S.table = function (o) {
    var d = o.dark, key = [Math.round(d * 6), /rain|snow|storm/.test(o.kind || '') ? 1 : 0, o.cool ? 1 : 0].join(), lut, hour, lum, t, u, q, w, i, c, k, l, r, g, b, lamp = o.cool ? COOL : WARM;
    if (this.lutKey === key) return this.lut; this.lutKey = key; lut = this.lut = this.lut || new Uint32Array(STEP * STEP * 256);
    hour = d >= 0.99 ? NIGHT : d > 0.02 ? EVENING[Math.min(5, Math.floor(d * 6))] : NOON; if (/rain|snow|storm/.test(o.kind || '')) hour = hour.map(function (x, i) { return i < 3 ? x * RAIN[i] : x + RAIN[i]; });
    for (l = 0; l < STEP; l++) for (w = 0; w < STEP; w++) {
      t = u = mix(DEEP, hour, [0, 0.22, 0.48, 0.76, 1][l]); lum = t[0] * 0.3 + t[1] * 0.6 + t[2] * 0.1; if (w) t = mix(t, lamp[w - 1], clamp((1.02 - lum) / 0.5, 0, 1) * (0.8 + 0.066 * (w - 1)));
      k = (l * STEP + w) * 256;
      for (i = 0; i < 256; i++) { c = RGB[i & 127] || RGB[0]; if (i & SELF) { r = c[0]; g = c[1]; b = c[2]; } else { q = i === DARK || i === DARK + 1 ? u : t; r = Math.min(255, c[0] * q[0] + q[3]); g = Math.min(255, c[1] * q[1] + q[4]); b = Math.min(255, c[2] * q[2] + q[5]); } lut[k + i] = (255 << 24 | b << 16 | g << 8 | r) >>> 0; }
    }
    return lut;
  };

  /* out: the pixels of a picture, v.w wide. v: what is in view {x, y, w, h}. o: {season, dark, sun, kind, find(id), point, busy, calm, first} */
  S.frame = function (out, v, now, o) {
    var self = this, w = this.w, cy, y, i, j, k, e, s, x, lut, L = this.lamp, day = this.day, lw = this.lw, x0, y0, x1, y1, a, b, busy, m = this.m, t, lights = this.lights = [], flick = o.calm ? 0 : Math.floor(now / 110), dt;
    this.view = v; if (o.season !== undefined) this.survey(o.season); else this.survey();
    if (this.fb === undefined || this.fb.length !== v.w * v.h) this.fb = new Uint8Array(v.w * v.h);
    if (v.y < SKY + C) this.paintTop();
    for (cy = Math.max(0, Math.floor((v.y - SKY) / C)); cy < this.rows && cy * C + SKY < v.y + v.h; cy++) this.paint(cy);
    if (v.x >= 0 && v.x + v.w <= w) for (y = 0; y < v.h; y++) this.fb.set(this.base.subarray((v.y + y) * w + v.x, (v.y + y) * w + v.x + v.w), y * v.w);
    else {                                                      // past the two edges nobody has dug: the turf goes on, and below it everything fades into rock that nobody has seen
      t = dark(); a = m.id * 53;
      for (y = 0; y < v.h; y++) for (b = v.y + y - SKY, k = (v.y + y) * w, x = 0; x < v.w; x++) {
        i = v.x + x; j = i < 0 ? -i : i >= w ? i - w + 1 : 0;
        this.fb[y * v.w + x] = j && b > 9 && Math.max(1 - j / 40, 1 - b / 34) + 0.05 * Math.sin(b * 0.7 + j * 0.3) < 0.5 ? t[(b + a & TH - 1) * TW + (i + a + (b + a >> 7) * 90 & TW - 1)] : this.base[k + this.col(i)];
      }
    }
    this.people(o.find || function (id) { return G.S ? G.byId(G.S.people, id) : null; }, o.first || !this.last);
    dt = this.last ? clamp(now - this.last, 0, 120) : 0; this.last = now; if (o.pace !== 0) this.live(dt * (o.pace > 3 ? 3 + Math.log(o.pace / 3) * 0.42 : o.pace || 1));          // as fast as everybody up there: js/70-view.js
    busy = this.miners.length > 0 && !m.dim; t = this.life;          // dim: they had nothing for the lamps
    if (v.y < SKY) { this.sky(o, now); this.house(o, now, busy); }

    /* lamps, the bird, water, ropes */
    this.lamps.forEach(function (l, i) { self.lay(thing(busy ? 'lamp' : 'lampout', function () { return sprite(LAMP[busy ? 0 : 1], null, false); }), l.x - 3, SKY + l.y); if (busy) { self.light(l.x, SKY + l.y + 2, 'w'); lights.push(l.x, SKY + l.y + 3, 262 + (hash(flick, i, 3) - 0.5) * 22); } });
    if (this.cage) { this.lay(thing('cage', function () { return sprite(CAGE, null, false); }), this.cage.x, SKY + this.cage.y); s = Math.floor(now / 900) % 7; this.lay(thing('bird' + (s === 3 ? 1 : 0), function () { return sprite(BIRD[s === 3 ? 1 : 0], null, false); }), this.cage.x + 1, SKY + this.cage.y + 1 - (s === 5 && now % 300 < 150 ? 1 : 0)); }
    if (m.water !== null && m.water !== undefined) this.water(now, m.water * C + 4, v);
    if (this.rope) this.bucket(t, busy);
    this.shine.forEach(function (q, i) { lights.push(q.x, SKY + q.y, 104 + (hash(Math.floor(now / 340), i, 9) - 0.5) * 20); });
    this.drops(now, v);
    if (this.nest && v.y < SKY + 32) this.antsGo(now);
    if (this.well) this.oil(now);
    if (this.cart) { e = this.cart; y = SKY + e.cy * C + 13 - CART.length + 1; for (k = inkOf(e.item || this.ware()), j = 0; j < 3; j++) for (i = 0; i < 9 - j * 2; i++) if (j < e.load * 3) { b = k[clamp(Math.floor(hash(i, j, 411) * 3) + (j ? 0 : 1), 0, 2)]; this.px(e.x - 4 + j + i, y + 0 - j, b); if (j === Math.ceil(e.load * 3) - 1) this.px(e.x - 4 + j + i, y - 1 - j, 'k'); } this.lay(thing('cart', function () { return sprite(CART); }), Math.round(e.x) - 7, y - 1); }

    if (G._.drawWays) G._.drawWays(this, now);                                     // galleries to other mines: js/77-under-view.js
    /* people */
    for (i = 0; i < this.miners.length; i++) this.person(this.miners[i], now, lights, flick, i);
    for (i = 0; i < this.bits.length; i++) { e = this.bits[i]; this.px(e.x, SKY + e.y, e.c); }

    /* a gleam in the ore, now here, now there */
    if (!o.calm) for (j = 0; j < 7; j++) { a = Math.floor(now / 1400 + j * 0.37); cy = clamp(Math.floor((v.y - SKY) / C) + Math.floor(hash(a, j, 421) * (v.h / C + 1)), 0, this.rows - 1); e = this.glints[cy]; if (!e || !e.length) continue; k = Math.floor(hash(a, j, 422) * e.length / 2) * 2; s = (now / 1400 + j * 0.37) % 1; if (s < 0.24) this.gleam(e[k], e[k + 1], s > 0.07 && s < 0.17); }

    /* light: from each lamp along the hollows and a little way into the rock */
    x0 = Math.max(0, (v.x >> 1) - 28); y0 = Math.max(0, (v.y >> 1) - 28); x1 = Math.min(lw, (v.x + v.w >> 1) + 29); if (x1 <= x0) { x0 = 0; x1 = lw; } y1 = Math.min(this.lh, (v.y + v.h >> 1) + 29);
    k = [v.x, v.y, v.w, v.h, Math.floor(now / 66), this.key.length].join(); if (k !== this.lit) { this.lit = k;                      // fifteen times in a second is enough for a flame
    for (y = y0; y < y1; y++) L.fill(0, y * lw + x0, y * lw + x1);
    for (i = 0; i < lights.length; i += 3) { x = lights[i] >> 1; y = lights[i + 1] >> 1; if (x >= x0 && x < x1 && y >= y0 && y < y1) L[y * lw + x] = Math.max(L[y * lw + x], lights[i + 2]); }
    if (lights.length) { spread(L, this.eat, lw, x0, y0, x1, y1); spread(L, this.eat, lw, x0, y0, x1, y1); } }
    /* whoever is looking holds a candle to the glass */
    k = o.candle; if (k) { a = k.x / 2; b = k.y / 2; e = 250 - (o.calm ? 0 : hash(Math.floor(now / 140), 7, 3) * 10); for (y = Math.max(0, Math.floor(b - 28)); y < Math.min(this.lh, b + 28); y++) for (x = Math.max(0, Math.floor(a - 28)); x < Math.min(lw, a + 28); x++) { s = e - Math.sqrt((x - a) * (x - a) + (y - b) * (y - b)) * 7.6; i = y * lw + x; if (s > L[i]) L[i] = s; } this.lit = ''; }
    else if (this.held) this.lit = ''; this.held = !!k;
    lut = this.table(o);
    for (y = 0; y < v.h; y++) for (j = (v.y + y >> 1) * lw, k = y * v.w, x = 0; x < v.w; x++) { i = v.x + x; e = 0; if (i < 0 || i >= w) { e = i < 0 ? -i : i - w + 1; i = this.col(i); } i >>= 1; i = j + (i < 2 ? 2 : i > lw - 3 ? lw - 3 : i); a = L[i] - e * 3.2; b = day[i]; a = a > 205 ? 4 : a > 148 ? 3 : a > 92 ? 2 : a > 38 ? 1 : 0; b = b > 214 ? 4 : b > 158 ? 3 : b > 100 ? 2 : b > 44 ? 1 : 0; out[k + x] = lut[(b * STEP + a << 8) + this.fb[k + x]]; }
    if (o.point) this.frameOf(out, v, o.point, now);
  };
  S.ware = function () { var t = this.m.taken || {}, best = 'stone', n = 0, k; for (k in t) if (k !== 'earth' && t[k] > n) { n = t[k]; best = k; } return best; };
  S.gleam = function (x, y, big) { this.light(x, y, 'w'); if (big) { this.light(x - 1, y, 'X'); this.light(x + 1, y, 'X'); this.light(x, y - 1, 'X'); this.light(x, y + 1, 'X'); } };
  S.person = function (e, now, lights, flick, n) {
    var pose = 'walk0', gear = this.m.gear || {}, hit, lit = !!gear.lamp, x = Math.round(e.x), y = SKY + Math.round(e.y), s, side = e.right ? 1 : -1, tool = gear.drill ? DRILL : PICK, r, k, work = e.st === 'work' && !e.path.length;
    if (e.climb) pose = 'climb' + (Math.floor(e.step / 210) & 1); else if (e.st === 'push' || e.pushes) pose = 'push' + (e.moving ? Math.floor(e.step / 170) & 1 : 0); else if (e.moving) pose = 'walk' + (Math.floor(e.step / 150) & 1); else if (e.st === 'rest') pose = 'sit'; else if (work) { hit = e.beat > 500; pose = hit ? 'hit' : 'up'; }
    if (e.look) {
      if (work && !gear.drill && !hit) this.lay(this.toolPic('up', e.right), x - 6 + (e.right ? 12 - PICK.up[0] - 8 : PICK.up[0]), y - 13 + PICK.up[1]);
      s = shot(e.look, pose, e.right); this.lay(s, x - 6, y - 13);
      if (work && gear.drill) this.lay(this.toolPic(hit ? 'hit' : 'up', e.right, DRILL), x - 6 + (e.right ? 12 - DRILL.hit[0] - 12 : DRILL.hit[0]) + (flick & 1) * side, y - 13 + 5);
      else if (work && hit) this.lay(this.toolPic('hit', e.right), x - 6 + (e.right ? 12 - PICK.hit[0] - 8 : PICK.hit[0]), y - 13 + PICK.hit[1]);
      if (e.load && !e.climb) { r = inkOf(e.item || 'stone'); k = e.right ? -1 : 1; for (n = 0; n < 5; n++) { this.px(x + k * (1 + n), y - 9, 'k'); this.px(x + k * (1 + n), y - 8, n < 4 ? r[n % 3] : 'k'); this.px(x + k * (2 + n * 0.8), y - 7, 'd'); this.px(x + k * (2 + n * 0.8), y - 6, 'c'); this.px(x + k * (2 + n * 0.7), y - 5, 'b'); } }
      if (e.load && e.climb) { r = inkOf(e.item || 'stone'); for (n = -2; n < 3; n++) { this.px(x + n, y - 8, r[(n + 2) % 3]); this.px(x + n, y - 7, 'd'); this.px(x + n, y - 6, 'c'); this.px(x + n, y - 5, 'b'); } }
    }
    if (y - SKY < -2) return;
    if (lit) { if (!e.climb) { this.light(x + side * (pose === 'sit' ? 3 : 3), y - (pose === 'sit' ? 8 : 10), 'X'); this.light(x + side * 4, y - (pose === 'sit' ? 8 : 10), 'x'); } lights.push(x + side * 5, y - 9, 282 + (hash(flick, e.id, 4) - 0.5) * 16); }
    else { k = e.st === 'work' || e.st === 'rest' ? -side * 7 : side * 5; this.px(x + k, y - 5, 'c'); this.px(x + k, y - 6, 'd'); this.px(x + k, y - 7, 'c'); this.lay(thing('flame' + (flick + e.id) % 3, function () { return sprite(FLAME[(flick + e.id) % 3], null, false); }), x + k - 2, y - 12, true); lights.push(x + k, y - 9, 268 + (hash(flick, e.id, 4) - 0.5) * 34); }
  };
  S.toolPic = function (k, right, set) { var id = (set ? 'drill' : 'pick') + k + (right ? 1 : 0); return thing(id, function () { var s = sprite((set || PICK)[k][2]); return right ? mirrored(s) : s; }); };
  /* The bucket goes up and down on its rope as long as somebody is there to turn the windlass. */
  S.bucket = function (t, busy) {
    var r = this.rope, top = -6, len = r.end - top, trip = len / 0.026, rest = 2600, p = t % (trip * 2 + rest * 2), y, k, i, x = r.x; if (this.pit) return;
    y = !busy ? r.end : p < rest ? r.end : p < rest + trip ? r.end - (p - rest) * 0.026 : p < rest * 2 + trip ? top : top + (p - rest * 2 - trip) * 0.026; y = Math.round(y);
    for (i = -14; i < y; i++) if (i > 0 || !this.b) this.px(x, SKY + i, (i & 3) === 1 ? 'b' : 'd');
    if (y < -2) return; this.lay(thing('bucket', function () { return sprite(BUCKET); }), x - 5, SKY + y - 1);
    if (busy && p < rest + trip + 600) for (k = inkOf(this.ware()), i = -2; i < 3; i++) this.px(x + i, SKY + y + 1, k[(i + 5) % 3]);
  };
  S.water = function (now, top, v) {
    var x, y = SKY + top, w = this.w, n, i; if (y >= v.y + v.h) return;
    for (x = v.x; x < v.x + v.w; x++) if (this.hole[y * w + x]) { n = hash((x + Math.floor(now / 260)) >> 2, Math.floor(now / 420) + (x >> 4), 431); this.px(x, y, n < 0.3 ? 'w' : n < 0.7 ? 'O' : 'o'); }
    for (i = 0; i < 26; i++) { x = Math.floor(hash(i, Math.floor(now / 640 + i * 0.3), 432) * w); y = SKY + top + 3 + Math.floor(hash(i, Math.floor(now / 640 + i * 0.3), 433) * Math.min(90, this.deep * C - top)); if (y > 0 && y < this.h && this.hole[y * w + x] && x < w - 3) { this.px(x, y, 'o'); this.px(x + 1, y, 'n'); this.px(x + 2, y, 'n'); } }
  };
  S.drops = function (now, v) {
    var i, d, p, y0, y1, fall, y, wet = this.m.water === null || this.m.water === undefined ? 1e9 : this.m.water * C + 4;
    for (i = 0; i < this.drips.length; i++) {
      d = this.drips[i]; if ((d.end + 1) * C + SKY < v.y || d.cy * C + SKY > v.y + v.h) continue; if (d.y0 === undefined) { for (y0 = d.cy * C + 8; y0 > d.cy * C - 3 && this.hole[(SKY + y0) * this.w + d.x]; y0--); d.y0 = y0 + 1; for (y1 = d.cy * C + 8; this.hole[(SKY + y1) * this.w + d.x]; y1++); d.y1 = Math.min(y1, wet); }
      p = (now + d.off) % d.every; fall = Math.sqrt((d.y1 - d.y0) / 0.00016); if (p < 700) { this.px(d.x, SKY + d.y0, 'O'); if (p > 400) this.px(d.x, SKY + d.y0 + 1, 'o'); d.fell = false; }
      else if (p < 700 + fall) { y = d.y0 + 0.00016 * (p - 700) * (p - 700); this.px(d.x, SKY + y, 'O'); this.px(d.x, SKY + y - 1, 'o'); }
      else if (p < 860 + fall) { this.px(d.x - 1, SKY + d.y1 - 2, 'O'); this.px(d.x + 1, SKY + d.y1 - 2, 'O'); this.px(d.x, SKY + d.y1 - 1, 'o'); if (!d.fell) { d.fell = true; this.sound('drop', d.x, d.y1); } }
    }
  };
  S.oil = function (now) { for (var i = 0; i < this.deep * 2; i++) { var y = (i * 8 - now / 60) % (this.deep * C); if (y < 0) y += this.deep * C; this.px(this.at * C + 8, SKY + y, 'k'); this.px(this.at * C + 8, SKY + y + 1, i % 3 ? 'K' : 'z'); }
    for (i = 0; i < 40; i++) { var a = Math.floor(now / 900 + i * 0.13), cx = this.at - 1 + Math.floor(hash(i, a, 441) * 3), cy = Math.max(0, this.deep - 4) + Math.floor(hash(i, a, 442) * 6); if (this.kind(cx, cy) === 'oil' && this.seen(cx, cy) > 0.9) this.light(cx * C + hash(i, a, 443) * 15, SKY + cy * C + hash(i, a, 444) * 15, 'zznHmA'.charAt(i % 6)); }
  };
  /* Small red ants, in and out all day. */
  S.antsGo = function (now) {
    var i, l, t, n, a, b, x = this.nest.x; if (this.season === 3) return;
    for (i = 0; i < 9; i++) {
      if (i > 5) { t = (now / 90 + i * 31) % 90; this.px(x + 2 + (i % 2 ? t : 90 - t), SKY - 3, 'p'); continue; }                    // along the grass, to wherever there are crumbs
      l = NEST[i % 3]; t = (now / 1500 + hash(i, 1, 331) * 9) % (2 * (l.length - 1)); if (t > l.length - 1) t = 2 * (l.length - 1) - t; n = Math.min(l.length - 2, Math.floor(t)); a = l[n]; b = l[n + 1]; t -= n; this.px(x + a[0] + (b[0] - a[0]) * t, SKY + a[1] + (b[1] - a[1]) * t, 'r'); this.px(x + a[0] + (b[0] - a[0]) * t + 1, SKY + a[1] + (b[1] - a[1]) * t, 'q');
    }
  };
  S.ants = function (x, y) { var n = this.nest; return n && Math.abs(x - n.x) < 19 && y > SKY - 6 && y < SKY + 25 ? 'An ant nest. They have been at it longer than anybody, and they do not stop for lunch.' : ''; };
  /* Corners around the cell somebody is pointing at. */
  S.frameOf = function (out, v, p, now) {
    var x = p.cx * C - v.x, y = SKY + p.cy * C - v.y, c = RGB[NO.w], ink = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0, i, j; function dot(a, b) { if (a >= 0 && b >= 0 && a < v.w && b < v.h) out[b * v.w + a] = ink; }
    for (i = 0; i < 4; i++) for (j = 0; j < 2; j++) { dot(x + (j ? 15 - i : i), y); dot(x + (j ? 15 - i : i), y + 15); dot(x + (j ? 15 : 0), y + i); dot(x + (j ? 15 : 0), y + 15 - i); }
  };
  /* Just past the two edges the picture goes on as in a mirror, for as long as it takes to fade into the dark (S.frame). */
  S.col = function (x) { return x < 0 ? Math.min(this.w - 1, -x - 1) : x >= this.w ? Math.max(0, 2 * this.w - 1 - x) : x; };
  /* What stands on the grass above. The picture of the place itself; for a pit, which is seen from above on the map, a hoist at its edge and the heap. */
  S.house = function (o, now, busy) {
    var b = this.b, key, s, d = G.art && b && G.art.builds[G._.buildKind ? G._.buildKind(b.k) : b.k], f, look, self = this, lit = o.dark > 0.3, x;
    if (this.pit) { if (G._.mineTop) { look = G._.mineLook ? G._.mineLook(b, this.m) : null; s = thing(['top', this.season, look && look.stage, look && look.heap].join(), function () { return fromPx(G._.mineTop('quarry', look, self.season)); }); for (x = 0; x < this.m.w && !this.dug[this.i(x, 0)]; x++); this.lay(s, x * C - s.w + 14, SKY - s.h + 2); } return; }
    if (!d) return; look = b.look || (G._.mineLook && G._.mineLook(b, this.m)); f = d.frames > 1 && !o.calm && (busy || this.well) ? Math.floor(now / (this.well ? 420 : 190)) % d.frames : 0; key = ['house', b.k, f, this.season, lit && busy, JSON.stringify(look), b.v].join();
    s = thing(key, function () { return fromPx(G._.placePx(Object.assign({}, b, { look: look }), { frame: f, season: self.season, night: lit && busy, look: look })); });
    x = this.at * C + 8 - (d.shaftOf ? d.shaftOf(look) : d.shaft === undefined ? s.w >> 1 : d.shaft); this.lay(s, x, SKY - s.h + 2);
    if (lit && busy) ((G._.mineLights && G._.mineLights(b.k, look)) || d.lights || []).forEach(function (l, i) { self.lights.push(x + l[0], SKY - s.h + 2 + l[1], 60 + l[2] * 64 + (hash(Math.floor(now / 130), i, 5) - 0.5) * 14); });
  };

  /* ================================================================ what one sees there, in words */

  var SAID = {
    earth: ['Earth. There is more of it than anybody asked for.', 'Earth, with old roots in it.', 'Earth. The worms were here first.', 'Earth. It has to go up in baskets, all of it.'],
    clay: ['Clay. Good for pots, bad for boots.', 'Clay. It sticks to everything, the pick most of all.', 'Clay. It keeps the wet out, mostly.'],
    gravel: ['Gravel. A river was here once.', 'Gravel. It comes down when somebody sneezes.', 'Gravel. Every stone in it is round, and none of them is any use.'],
    stone: ['Stone. This is what a hill looks like from the inside.', 'Stone. It is in no hurry.', 'Stone. Half a day of work, and a blister.', 'Stone, a good one. It would make a doorstep.'],
    hard: ['Very hard rock. The pick bounces.', 'Very hard rock. It has worn out better tools than these.', 'Very hard rock. They go around it when they can.'],
    flint: ['Flint, dark lumps in white chalk. Knives begin like this.', 'Flint. It breaks sharp.'],
    coal: ['Coal. It was a forest once.', 'Coal. A very old summer, pressed flat.', 'Coal. It comes off on everything.'],
    copper: ['Copper ore. The green gives it away.', 'Copper ore. The vein goes on in there.'], tin: ['Tin ore. Heavier than it looks.', 'Tin ore. Pale, and easy to miss.'],
    iron: ['Iron ore. It is rusty already.', 'Iron ore. Even the water tastes of it.'], gold: ['Gold. It is no good for anything, and everybody wants it.', 'Gold. Whoever saw it first says so.'],
    salt: ['Salt. There was a sea here.', 'Salt. Everybody has licked it once.'], gem: ['Crystals, still in the rock. They have waited a long time to be looked at.', 'Crystals. They sparkle when the lamp goes by.'],
    oil: ['Oil. Black, and it smells.', 'Oil. It creeps out of the stone on its own.'], water: ['Water behind a thin wall. Better not.', 'Water. One can hear it.'], cave: ['A hollow behind the wall. It sounds different when somebody knocks.'],
    bone: ['A very old bone. Nobody can agree on which end was the front.', 'A very old bone. Whatever it was, it was not small.'], rubble: ['This part came down. Somebody will have to dig it again.', 'Loose rock and a broken prop. It fell in.']
  };
  var GONE = { coal: 'coal', copper: 'copper', tin: 'tin', iron: 'iron', gold: 'gold', salt: 'salt', gem: 'something that sparkled', flint: 'flint', oil: 'oil', bone: 'an old bone', lost: 'something somebody had lost' };
  function of(list, x, y) { return list[Math.floor(hash(x, y, 501) * list.length)]; }
  S.words = function (cx, cy) {
    var k = this.kind(cx, cy), seen = this.seen(cx, cy), m = this.m, wet = m.water !== null && m.water !== undefined && cy >= m.water, name, at = cx + ',' + cy;
    if (cy < 0) return ''; if (!k || !(seen > 0) || (seen < 0.3 && cy > 0)) return of(['Nobody has been here.', 'Nobody knows what is in here.', 'Dark. Nobody has asked it yet.'], cx, cy);
    if (this.isOpen(cx, cy)) {
      if (this.well) return 'The pipe. It goes down farther than anybody would like to climb.';
      if (wet) return of(['Under water. It comes in faster than they can carry it out.', 'Under water. Somebody left a bucket down there.'], cx, cy);
      if (this.lad[at]) return cx === this.at && !this.pit ? 'The shaft. ' + G.cap(count(cy + 1)) + ' down from the grass.' : (m.gear || {}).ladder ? 'A ladder. One rung is missing, and everybody knows which.' : 'A trunk with notches in it. It does for a ladder.';
      if (k === 'cave') return of(['The hollow. It was here long before them.', 'The hollow. It answers when somebody calls.', 'The hollow. Cold, and very quiet.'], cx, cy);
      if (this.pit) return cy < 1 ? 'The edge of the pit. Dug away, one basket at a time.' : GONE[k] ? 'Empty now. There was ' + GONE[k] + ' here.' : 'Dug out by hand, and carried off in baskets.';
      if (GONE[k]) return 'Empty now. There was ' + GONE[k] + ' here.'; return of(['Dug by hand, one basket at a time.', 'A low way through the ' + (k === 'hard' ? 'rock' : k) + '. Mind the roof.', 'They came through here, looking for more.'], cx, cy);
    }
    if (this.well && G.isDug(m, cx, cy)) return 'Empty now. There was oil here.';
    if ((m.fell || []).some(function (f) { return f.cx === cx && f.cy === cy; })) return of(SAID.rubble, cx, cy);
    if (seen < 0.9 && cy > 0) { name = k === 'cave' ? 'something hollow' : k === 'bone' || k === 'lost' ? 'something that is not a stone' : ((G.CELL && G.CELL[k] && G.CELL[k].name) || k).toLowerCase(); return PLAIN[k] ? 'More ' + (k === 'hard' ? 'hard rock' : name) + ', probably.' : G.cap(name) + ', by the look of it.'; }
    if (k === 'lost') return LOST[Math.floor(hash(cx, cy, 341) * LOST.length)][1];
    return of(SAID[k] || [((G.CELL && G.CELL[k]) || {}).name + '.'], cx, cy);
  };
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function count(n) { return NUM[n] || String(n); }
  function plain(item) { return ((G.item && G.item(item) && G.nameOf ? G.nameOf(item) : item) || 'stone').replace(/_/g, ' ').toLowerCase(); }
  S.doing = function (e) {
    var n = e.p.name, it = plain(e.item || 'stone');
    return e.st === 'push' || e.pushes ? n + ' sees to the cart. It squeaks.' : e.real === 'wait' ? n + ' is sitting in the dark, and listening.' : e.st === 'rest' ? n + ' is having a bite in the dark.' : e.st === 'out' ? n + ' is on the way up, and home.' : e.load ? n + ' is carrying ' + it + (e.to === 'cart' ? ' to the cart.' : e.climb ? ' up the ladder.' : ' to the shaft.') : e.st === 'work' && !e.path.length ? n + ' is working on the ' + it + '.' : e.climb ? n + ' is on the ladder.' : n + ' is going back to work.';
  };
  /* What is under the pointer: {words, id: a person, cell: {cx, cy}}. x, y: pixels of the whole slice. */
  S.pick = function (x, y) {
    var i, e, gy = y - SKY, cx = Math.floor(x / C), cy = Math.floor(gy / C), c = this.cart;
    for (i = this.miners.length - 1; i >= 0; i--) { e = this.miners[i]; if (Math.abs(x - e.x) < 6 && gy < e.y + 2 && gy > e.y - 14) return { words: this.doing(e), id: e.id }; }
    if (c && Math.abs(x - c.x) < 8 && gy > c.cy * C + 2 && gy < c.cy * C + C) return { words: c.load > 0.2 ? 'The cart, with ' + plain(c.item || this.ware()) + ' in it.' : 'The cart. Empty, for once.' };
    if (this.cage && x >= this.cage.x - 1 && x < this.cage.x + 8 && gy >= this.cage.y - 1 && gy < this.cage.y + 10) return { words: 'A small bird. As long as it sings, the air is good.' };
    for (i = 0; i < this.lamps.length; i++) if (Math.abs(x - this.lamps[i].x) < 4 && Math.abs(gy - this.lamps[i].y - 3) < 5) return { words: this.miners.length ? 'A lamp on a nail.' : 'A lamp on a nail. Out, because nobody is here.' };
    if (G._.galleryAt && (e = G._.galleryAt(this, x, y))) return e;
    if (gy < -3) return { words: this.ants(x, y) || (Math.abs(x - this.at * C - 8) < 24 && gy > -64 ? this.pit ? 'The edge of the pit, and what they have carried up.' : 'The way in.' : gy > -24 ? 'Up here it is ' + ['spring', 'summer', 'autumn', 'winter'][this.season] + '.' : 'The sky. It is still there.') };
    if (cy < 0) return { words: 'Grass. Most people never look below it.' };
    return { words: this.ants(x, y) || this.words(cx, cy), cell: cx >= 0 && cx < this.m.w ? { cx: cx, cy: cy } : null };
  };


  /* ================================================================ the card. js/90-ui.js calls G._.openMine(b) when somebody clicks on such a place */

  /* For js/70-view.js: how such a place looks on the map just now, as {look, code, lights, still}, or null for every other building. */
  var lookWas = G._.lookCode, known = {}, warm = false;
  /* As soon as there is a mine in view the stuff of the ground is made ready, a piece at a time, so that nobody has to wait for it later. */
  function warmUp(list) { if (typeof window === 'undefined' || !list.length) return; (window.requestIdleCallback || function (f) { setTimeout(f, 120); })(function () { ready(); var k = list.pop(); tile(k); ore(k); if (!list.length) Object.keys(ORE).forEach(ore); warmUp(list); }); }
  function gearBits(g) { return g ? (g.lamp ? 1 : 0) + (g.cart ? 2 : 0) + (g.pump ? 4 : 0) + (g.windlass ? 8 : 0) : 0; }
  G._.lookCode = function (l) { return l.theme === undefined && (l.heap !== undefined || l.gear) ? (l.stage | 0) + 4 * (l.heap | 0) + 32 * gearBits(l.gear) : lookWas ? lookWas(l) : 0; };
  G._.mineCode = function (b) {
    var q, m, now; if (b.k !== 'mine' && b.k !== 'quarry' && b.k !== 'oil_well') return null; q = known[b.id] || (known[b.id] = { look: null, code: 0, lights: null, still: true, at: -1e9, b: null });
    if (!warm) { warm = true; warmUp(Object.keys(MAKE)); }
    now = typeof performance === 'undefined' ? 0 : performance.now(); if (q.b === b && now - q.at < 400) return q; q.at = now; q.b = b; m = G.mineAt ? G.mineAt(b.id) : null;
    q.look = b.look || (G._.mineLook ? G._.mineLook(b, m) : null); q.lights = G._.mineLights ? G._.mineLights(b.k, q.look) : null; q.still = !!m && b.k === 'mine' && !(m.inside && m.inside.length); q.code = (q.look ? G._.lookCode(q.look) : 0) * 2 + (q.still ? 1 : 0); return q;
  };

  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  var calm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function sunAt(tick) { var c = G.C, t = G.date(tick).t, up = 8, night = c.DAY - c.NIGHT + up; return t >= up && t < c.NIGHT ? Math.PI * (1 - (t - up) / (c.NIGHT - up)) : -Math.PI * ((t - c.NIGHT + c.DAY) % c.DAY) / night; }

  /* Where a rock has been used up on the grass, a few chips lie about for a while. */
  var V = G.view, chips = [], CHIPS = ['............', '..12.....2..', '..34..w1..3.', '......23....', '.23.......12', '....2..12.34', '.......34...'];
  if (V && V.kit && V.more && V.more.move) (function () {
    var K = V.kit, was = V.more.move, img = null; function show(r) { K.put(r.a, r.x - 6, r.y - 7); }
    G.on('drained', function (e) { var n = e && e.node; if (!n || !G.NODE[n.k] || G.NODE[n.k].vein || n.k === 'claybank' || n.k === 'sandbar') return; chips.push({ town: e.town ? e.town.id : G.focus, at: K.clock.now, r: { type: 'prop', x: (n.x + 0.5) * K.T, y: (n.y + 0.85) * K.T, foot: n.y * K.T, draw: show, a: null } }); if (chips.length > 40) chips.shift(); });
    G.on('loaded', function () { chips.length = 0; });
    V.more.move = function (dt) {
      was.apply(this, arguments); for (var i = chips.length - 1, r; i >= 0; i--) { r = chips[i].r; if (K.clock.now - chips[i].at > 420000) { chips.splice(i, 1); continue; } if (chips[i].town !== G.focus || r.x < K.see.x0 - 9 || r.x > K.see.x1 + 9 || r.y < K.see.y0 - 9 || r.y > K.see.y1 + 9) continue; r.a = img || (img = G.Px.rows(CHIPS).outline('5').canvas()); K.add(r); }
    };
  })();

  /* The glass one looks through: {node, start(), zoom(by), size(), scene}. It draws only while it can be seen. big: the large one in the middle of the window. */
  function glass(K, m, b, big, closer) {
    var el = K.el, attr = K.attr, scene = G._.mineScene(m, b), cv = attr(attr(el('canvas', 'px slice'), 'tabindex', '0'), 'role', 'img'), thumb = el('i'), rail = el('span', 'slice-rail', thumb), say = attr(el('p', 'slice-say'), 'aria-live', 'polite');
    var box = el('div', 'slice-box' + (big ? ' big' : ''), cv, rail), g = { node: box, say: say, scene: scene, paused: false }, ctx = cv.getContext('2d'), image = null, out = null, scale = 2, x = 0, y = 0, w = 0, h = 0, raf = 0, last = 0, mouse = null, drag = null, touched = false, glide = null, born = 0, told = 0, hand = window.matchMedia && window.matchMedia('(pointer: coarse)').matches, hint = hand ? 'Touch anything to see what it is. A finger pulls the picture along.' : big ? 'Point at anything. The wheel goes deeper, and one can pull the picture along.' : 'Point at anything to see what it is.';
    attr(cv, 'aria-label', 'A cut through the ground, with the tunnels and everybody who is down there. The arrow keys move it.'); K.put(say, hint);
    function maxX() { return Math.max(0, scene.w - w); }
    function minX() { return Math.min(0, (scene.w - w) / 2); }
    function maxY() { return Math.max(0, Math.min(scene.h, SKY + Math.max(scene.deep + 5, 9) * C) - h); }
    function keepIn() { x = clamp(x, minX(), w > scene.w ? minX() : maxX()); y = clamp(y, 0, maxY()); }
    function size() {
      var W = box.clientWidth, H = box.clientHeight, nw, nh; if (!W || !H) return false; if (big && !g.chosen) scale = clamp(Math.max(Math.floor(W / scene.w + 0.12), (scene.to - scene.from + 3) * C * Math.round(H / (SKY + (scene.deep + 4) * C)) > W ? 0 : Math.round(H / (SKY + (scene.deep + 4) * C))), 2, 5);
      nw = Math.min(scene.w + 14 * C, Math.ceil(W / scale)); nh = Math.min(scene.h, Math.ceil(H / scale)); if (nw === w && nh === h && image) return true;
      if (!image) x = scene.at * C + 8 - nw / 2; else { x += (w - nw) / 2; y += touched ? (h - nh) / 2 : 0; }
      w = nw; h = nh; cv.width = w; cv.height = h; cv.style.width = w * scale + 'px'; cv.style.height = h * scale + 'px'; image = ctx.createImageData(w, h); out = new Uint32Array(image.data.buffer); keepIn(); return true;
    }
    g.size = size;
    g.zoom = function (by) { var s = clamp(scale + by, 1, 6), mx = x + w / 2, my = y + h / 2; if (s === scale) return; scale = s; g.chosen = true; touched = true; glide = null; image = null; size(); x = mx - w / 2; y = my - h / 2; keepIn(); };
    /* First the grass and the house, then slowly down to where they are working. */
    function goDown(now) {
      var list = scene.miners.filter(function (e) { return e.at[1] >= 0; }), to = null, e, mid; if (touched || !list.length) return; e = list.slice().sort(function (a, b) { return a.y - b.y; })[list.length >> 1];
      mid = scene.at * C + 8; mid = Math.abs(e.x - mid) < w * 0.8 ? (e.x + mid) / 2 : e.x + (mid > e.x ? 1 : -1) * w * 0.25; to = { x: w > scene.w ? x : clamp(mid - w / 2, 0, maxX()), y: clamp(SKY + e.y - h * 0.55, 0, maxY()) }; if (SKY + e.y < h * 0.8 && Math.abs(to.x - x) < w * 0.35) return;
      if (Math.abs(to.x - x) < w * 0.25) to.x = x; if (calm.matches) { x = to.x; y = to.y; } else glide = { x0: x, y0: y, x: to.x, y: to.y, t: now, ms: 1300 + Math.min(1500, Math.abs(to.y - y) * 5) };
    }
    function spot() { return mouse ? { x: x + mouse[0] / scale, y: y + mouse[1] / scale } : null; }
    function tell(now) {
      var q = spot(), hit = q && !(drag && drag.moved) ? scene.pick(q.x, q.y) : null; g.hit = hit; if (now - told < 120 && hit) return; told = now;
      K.put(say, hit ? hit.words : hint); K.mark(say, 'dim', !hit); cv.style.cursor = drag && drag.moved ? 'grabbing' : hit && (hit.id !== undefined || hit.mine) ? 'pointer' : 'default';
    }
    function draw(now) {
      var S0 = G.S, d = G.date(), k, sky = S0.sky || {}; if (!size()) return;
      if (glide) { k = clamp((now - glide.t) / glide.ms, 0, 1); k = k * k * (3 - 2 * k); x = glide.x0 + (glide.x - glide.x0) * k; y = glide.y0 + (glide.y - glide.y0) * k; if (k >= 1) glide = null; }
      keepIn(); tell(now);
      scene.frame(out, { x: Math.round(x), y: Math.round(y), w: w, h: h }, now, { season: d.season, dark: G.darkness ? G.darkness(S0.tick) : 0, sun: sunAt(S0.tick), kind: sky.kind, pace: G.game && G.game.speed !== undefined ? G.game.speed : 1, calm: calm.matches, cool: !!(m.gear && (m.gear.drill || m.gear.lamp === 'electric')), point: g.hit && g.hit.cell || null, candle: mouse && !(drag && drag.moved) ? spot() : null });
      ctx.putImageData(image, 0, 0); if (G._.waySigns) G._.waySigns(K, g, m, { x: x, y: y, scale: scale });
      k = maxY(); K.show(rail, k > 4); if (k > 4) { thumb.style.height = Math.max(12, h / (h + k) * 100) + '%'; thumb.style.top = y / (h + k) * 100 + '%'; }
      if (!born) born = now; else if (born > 0 && now - born > 900) { born = -1; goDown(now); }
    }
    function turn(now) {
      raf = 0; if (!box.isConnected) { seenNow = seenNow.filter(function (q) { return q !== scene; }); return; } raf = requestAnimationFrame(turn); if (g.paused || document.hidden || (now - last < 30 && !glide && !drag)) return; last = now;
      try { draw(now); } catch (e) { cancelAnimationFrame(raf); raf = 0; g.paused = true; if (window.console) console.error(e); }
    }
    box._glass = g; g.where = function () { return { x: x, y: y, w: w, h: h, scale: scale, low: maxY() }; };
    g.start = function () { if (seenNow.indexOf(scene) < 0) seenNow.push(scene); if (!raf && box.isConnected) raf = requestAnimationFrame(turn); };
    /* soft noises from below, only those in view, and only at a speed ears can follow */
    scene.heard = function (name, sx, sy) { var v = G.game && G.game.speed; if (g.paused || !G.sound || v === 0 || v > 3 || sx < x || sx > x + w || SKY + sy < y || SKY + sy > y + h) return; G.sound.play('below_' + name); };

    function at(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointerdown', function (e) { if (e.button) return; mouse = at(e); drag = { x: e.clientX, y: e.clientY, x0: x, y0: y, top: 0, moved: false }; touched = true; glide = null; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* it has gone already */ } });
    cv.addEventListener('pointermove', function (e) {
      var dx, dy, over; mouse = at(e); if (!drag) return; dx = e.clientX - drag.x; dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true; if (!drag.moved) return;
      x = drag.x0 - dx / scale; y = drag.y0 - dy / scale; over = y - clamp(y, 0, maxY()); keepIn(); if (over && !big && e.pointerType !== 'mouse') { over = over * scale; if (g.card) g.card.scrollTop += over - drag.top; drag.top = over; }      // at the end of the picture a finger goes on with the card
    });
    function let_go(e) { var was = drag; drag = null; if (was && !was.moved && e.type === 'pointerup') { tell(1e12); if (g.hit && g.hit.mine && G._.goThrough) { if (g.leave) g.leave(); G._.goThrough(g.hit.mine); } else if (g.hit && g.hit.id !== undefined) { if (g.leave) g.leave(); K.openPerson(g.hit.id); } } if (e.pointerType !== 'mouse' && was && was.moved) mouse = null; }      // after a touch the candle stays where the finger was
    cv.addEventListener('pointerup', let_go); cv.addEventListener('pointercancel', let_go);
    cv.addEventListener('pointerleave', function () { if (!drag) mouse = null; });
    cv.addEventListener('wheel', function (e) {
      var u = e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? 240 : 1, dy = e.deltaY * u / scale, dx = e.deltaX * u / scale, x1 = x, y1 = y; if (e.ctrlKey) return; if (e.shiftKey && !dx) { dx = dy; dy = 0; }
      x = clamp(x + dx, minX(), w > scene.w ? minX() : maxX()); y = clamp(y + dy, 0, maxY()); if (x !== x1 || y !== y1 || big) { e.preventDefault(); touched = true; glide = null; }
    }, { passive: false });
    cv.addEventListener('dblclick', function () { if (closer) closer(); });
    cv.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24], PageDown: [0, 120], PageUp: [0, -120], Home: [0, -9999], End: [0, 9999] }[e.key]; if (d) { x += d[0]; y += d[1]; keepIn(); touched = true; glide = null; e.preventDefault(); e.stopPropagation(); } else if (big && (e.key === '+' || e.key === '=' || e.key === '-')) { g.zoom(e.key === '-' ? -1 : 1); e.preventDefault(); } else if (e.key === 'Enter' && closer) closer(); });
    return g;
  }

  /* Everything beside the picture: who began it, how deep it is, what came out of it, who is down there, what was found, its story. */
  function facts(K, m, b) {
    var el = K.el, put = K.put, show = K.show, name = K.cardTitle(titleOf(K, m, b)), begun = el('p', 'when'), words = el('p', 'doing'), state = el('p', ''), over = el('p', 'dim');
    var now = K.tiles([], 'small'), nobody = el('p', 'dim', 'Nobody is down there just now.'), out = K.tiles([], 'small'), earth = el('p', 'dim'), nothing = el('p', 'dim', 'Nothing yet but earth.'), have = K.tiles([], 'small'), had = K.part('What they have down there', have), found = el('ul', 'dug-finds'), finds = K.part('What they found', found), past = el('ul', 'dug-past'), story = K.part('Its story', past), more = K.button('quiet-key', function () { all = true; tell(); }, 'Everything that happened here'), all = false; story.append(more);
    var things = K.part('What came out of it', out, nothing, earth), node = [name, begun, words, state, over, K.part('Down there now', now, nobody), things, had, finds, story];
    function thingTile(id, n, words) {
      if (G.item(id)) { var t = K.tile(id, { n: n, scale: 2, words: words }); return t; } id = G.art.icons[id] ? id : 'ui_dig';
      return el('span', 'tile', el('span', 'plinth', K.icon(id, 2), n > 1 ? el('b', 'n', n) : null), el('span', 'name', words || G.cap(id.replace(/_/g, ' '))));
    }
    function tell() {
      var who = m.byName || (G.person && G.person(m.by) || {}).name || 'somebody', t = m.taken || {}, ids = Object.keys(t).filter(function (k) { return k !== 'earth' && t[k] >= 1; }).sort(function (a, b) { return t[b] - t[a]; }), g = m.gear || {}, inside = (m.inside || []).map(function (q) { return G.byId(G.S.people, q.id); }).filter(Boolean), list, e = Math.floor(t.earth || m.heap || 0), caught;
      put(name, titleOf(K, m, b)); put(begun, 'Begun ' + K.when(m.since) + ', by ' + who); put(words, G.mineWords ? G.mineWords(m) : G.cap(count(m.depth)) + ' down.');
      caught = m.stuck && (m.stuck.ids || []).map(function (q) { return (G.person(q) || {}).name; }).filter(Boolean);
      put(state, caught && caught.length ? 'A part came down. ' + G.list(caught) + (caught.length > 1 ? ' are' : ' is') + ' behind it, and everybody digs.' : m.air && G.cal && G.cal() < m.air ? 'The air down there is bad. Nobody goes in until it is better.' : m.shut ? 'They left it ' + K.when(m.shut) + '. Nobody has gone down since.' : m.water !== null && m.water !== undefined && m.depth > m.water && !g.pump ? 'Everything below row ' + count(m.water) + ' is under water.' : ''); show(state, !!state.textContent);
      put(over, (m.fell || []).length ? G.cap(count(m.fell.length)) + (m.fell.length === 1 ? ' part of it has' : ' parts of it have') + ' come down again.' : ''); show(over, !!over.textContent);
      show(now, inside.length > 0); show(nobody, !inside.length && !m.shut); K.keep(now, inside, function (p) { return p.id; }, function (p) { return K.faceTile(p); }); show(now.parentNode, m.k !== 'well' && (!m.shut || inside.length > 0));
      list = ids.join() + ids.map(function (k) { return Math.floor(t[k]); }).join(); if (out._list !== list) { out._list = list; K.swap(out, ids.map(function (k) { return thingTile(k, Math.floor(t[k])); })); } show(out, ids.length > 0); show(nothing, !ids.length);
      put(earth, e > 1 ? 'And ' + e + ' baskets of plain earth. They are on the heap.' : ''); show(earth, e > 1);
      list = [['props', 'stick', 'Props'], ['ladder', 'ladder', g.props ? 'Ladders' : 'A ladder'], ['windlass', 'windlass'], ['lamp', 'mine_lamp'], ['cart', 'mine_cart'], ['pump', 'mine_pump'], ['drill', 'rock_drill'], ['bird', 'feather', 'A small bird']].filter(function (q) { return g[q[0]]; });
      if (have._list !== list.length) { have._list = list.length; K.swap(have, list.map(function (q) { var own = G.item(q[1]) && !q[2], id = q[1] === 'ladder' ? 'o_ladder_stick' : q[1]; return own ? K.tile(q[1], { scale: 2 }) : el('span', 'tile', el('span', 'plinth', K.pic(gearArt(q[0], id), 2)), el('span', 'name', q[2] || G.cap(q[1].replace(/_/g, ' ')))); })); } show(had, list.length > 0);
      list = (m.finds || []).slice(-8).reverse(); show(finds, list.length > 0); K.keep(found, list, function (f) { return f.t + ':' + f.k + ':' + (f.words || ''); }, function (f) { return el('li', '', el('span', 'mark', K.pic(findArt(f.k), 2)), el('span', 'words', el('span', 'text', f.words || G.cap(plain(f.k)) + '.'), el('span', 'when', K.when(f.t) + (f.who && G.person(f.who) ? ', ' + G.person(f.who).name : '')))); });
      list = (m.story || []).slice(all ? -80 : -6).reverse(); show(story, list.length > 0); show(more, !all && (m.story || []).length > 6); K.keep(past, list, function (f) { return f.t + ':' + f.text; }, function (f) { return el('li', '', el('span', 'text', f.text), el('span', 'when', K.when(f.t))); });
    }
    return { node: node, title: name, tell: tell };
  }
  function titleOf(K, m, b) { return m.name ? G.cap(m.name) : (m.k === 'quarry' ? 'The quarry' : m.k === 'well' ? 'The oil well' : 'The mine'); }
  /* Small pictures for what is only a part of a mine, and for what was found in it. */
  function gearArt(k, id) {
    return K_cached('gear:' + k, function () {
      var p = new G.Px(16, 16); if (k === 'props') p.rect(2, 3, 12, 1, 'E').rect(2, 4, 12, 1, 'd').rect(2, 5, 12, 1, 'b').rect(3, 6, 1, 8, 'e').rect(4, 6, 1, 8, 'd').rect(5, 6, 1, 8, 'b').rect(10, 6, 1, 8, 'e').rect(11, 6, 1, 8, 'd').rect(12, 6, 1, 8, 'b').set(6, 6, 'c').set(6, 7, 'c').set(7, 6, 'c').set(9, 6, 'c').set(9, 7, 'c');
      else if (k === 'ladder') { p.rect(4, 1, 1, 14, 'E').rect(5, 1, 1, 14, 'd').rect(10, 1, 1, 14, 'd').rect(11, 1, 1, 14, 'b'); [3, 6, 9, 12].forEach(function (y) { p.rect(6, y, 4, 1, 'e').rect(6, y + 1, 4, 1, 'b'); }); }
      else if (k === 'bird') p.stamp(3, 1, ['...33....', '..3..4...', '.34343.4.', '3..3..4..', '3.xXv.4.5', '3.kXxv4.5', '3uvxvvu.5', '3..vvut.5', '3..5uv..5', '3dddddd.5', '33444455.', '.eeddccb.']);
      else return G.icon(G.art.icons[id] ? id : 'ui_dig'); return p.outline().canvas();
    });
  }
  function findArt(k) {
    return K_cached('find:' + k, function () {
      if (k === 'cave' || k === 'crystal') return G.Px.rows(['................'].concat(CRYSTAL[0].map(function (r) { return '...' + r + '...'; }))).outline().canvas(); if (k === 'bone') return new G.Px(18, 16).stamp(1, 2, BONE.front).outline().canvas(); if (k === 'lost' || k === 'pot') return new G.Px(14, 12).stamp(2, 1, LOST[0][0]).outline().canvas();
      return G.icon(G.art.icons[k] ? k : G.art.icons[k + '_ore'] ? k + '_ore' : 'ui_dig');
    });
  }
  function K_cached(k, make) { return G.ui.kit.cached ? G.ui.kit.cached('mine:' + k, make) : make(); }

  /* The large one: the whole window for those who like to look closely. */
  function closerLook(K, m, b, small) {
    var el = K.el, d = el('dialog', 'panel dialog slice-dialog'), f = facts(K, m, b), g = glass(K, m, b, true, null), timer, shut = K.named(K.button('strip-key shut', function () { d.close(); }, K.pic(G.icon('ui_close'), 1)), 'Close');
    var less = K.named(K.button('key', function () { g.zoom(-1); }, '-'), 'Farther away'), more = K.named(K.button('key', function () { g.zoom(1); }, '+'), 'Closer'), side = el('div', 'scroll slice-side card', f.node);
    d.append(el('div', 'slice-left', g.node, el('div', 'slice-foot', g.say, less, more)), side, shut); g.leave = function () { d.close(); };
    d.addEventListener('click', function (e) { if (e.target === d || (e.target.closest && e.target.closest('.slice-side button.tile'))) d.close(); }); d.addEventListener('keydown', function (e) { e.stopPropagation(); });
    d.addEventListener('close', function () { clearInterval(timer); d.remove(); small.paused = false; small.start(); });
    (document.getElementById('ui') || document.body).append(d); small.paused = true; d.showModal(); f.tell(); g.start(); timer = setInterval(f.tell, 700); cvFocus(g.node);
  }
  function cvFocus(n) { var c = n.querySelector('canvas'); if (c && c.focus) c.focus({ preventScroll: true }); }

  function mineOf(b) { var l = (G.S && G.S.mines) || [], i, m = b.mine !== undefined ? G.byId(l, b.mine) : null; if (!m && G.mineAt && b.id !== undefined) m = G.mineAt(b.id); for (i = 0; !m && i < l.length; i++) if (l[i].build === b.id || (b.build !== undefined && l[i].build === b.build) || (l[i].x === b.x && l[i].y === b.y && (b.town === undefined || l[i].town === b.town))) m = l[i]; return m; }
  /* b: the building, or the place in front of it where the baskets stand. True when there is something to see. */
  G._.openMine = function (b) {
    var K = G.ui && G.ui.kit, m = K && b ? mineOf(b) : null, build, f, g, v, slow; if (!m || !G.cellAt || !G.isDug) return false; build = G.byId(G.S.builds, m.build) || null;
    f = facts(K, m, build); g = glass(K, m, build, false, closer); function closer() { closerLook(K, m, build, g); }
    v = { id: 'mine:' + m.id, name: titleOf(K, m, build), title: f.title, mark: build ? { type: 'build', id: build.id } : null }; slow = K.every(500, f.tell);
    v.node = g.card = K.scroller('card mine-card', g.node, K.el('div', 'slice-foot', g.say, K.button('key', closer, 'Look closer')), f.node);
    v.tell = function (all) { slow(all); g.start(); }; K.openCard(v); g.start(); return true;
  };
  /* In the chronicle, digging has a sign of its own. */
  document.addEventListener('DOMContentLoaded', function () { var UI = G.ui, was = UI && UI.entryArt; if (UI && UI.kit) UI.entryArt = function (e) { return e.kind === 'dig' && !(e.what && G.item(e.what)) ? UI.kit.icon('ui_dig', 2) : was ? was(e) : null; }; });
})();
