/* Garden of Two — what living together looks like. The colors of a group on the people who belong to it, somebody on a stump with something to say, the jar
   that fills up with pebbles on election day, tools left lying where nobody wants to work, the cloud of dust around two people who have run out of words, and the
   flag of a town.

   The first half makes pictures and needs nothing but js/60-art.js. The second half says where they go: js/70-view.js draws them among everything else, by
   their feet, and lends its brushes (G.view.kit). Everything is made once and kept, so all of this costs a frame no more than a few pictures. */
(function () {
  'use strict';
  var hash = G.hash;
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  function tone(row, v) { return row[G.clamp(Math.round(v), 0, row.length - 1)]; }
  function part(px, draw, line) { var p = new G.Px(px.w, px.h); draw(p); px.blit(line === false ? p : p.outline(line), 0, 0); }

  /* ================================================================ ribbons
     A band over the shoulder, tied at the chest, the ends hanging. js/62-people-art.js calls this between body and arms, so arms, beards and long hair fall over it.
     L light, B base, D dark: the three inks of the group. From the front, from the side (facing left) and from behind; the young are narrower. */
  var BAND = {
    big: [[8, 15, ['LB......', '.LB.....', '..LB....', '...LBD..', '....BLD.', '....B.D.']], [8, 15, ['...LB', '..LB.', '.LB..', 'LBD..', 'B.D..']], [8, 15, ['......LB', '.....LB.', '....LB..', '...LB...', '..LB....', '.LB.....']]],
    small: [[9, 16, ['LB....', '.LB...', '..LBD.', '..B.D.']], [9, 16, ['..LB', '.LB.', 'LBD.', 'B.D.']], [9, 16, ['....LB', '...LB.', '..LB..', '.LB...']]],
    sit: [[8, 17, ['LB......', '.LLB....', '...BLD..', '...B.D..']], [8, 17, ['..LB.', '.LB..', 'LBD..', 'B.D..']], [8, 17, ['.....LB.', '...LLB..', '..LB....']]]
  };
  /* How different two inks look, 0 to 255, green counting most, as it does for the eye. */
  function gap(a, b) { var p = G.rgb(a), q = G.rgb(b), r = p[0] - q[0], g = p[1] - q[1], u = p[2] - q[2]; return Math.sqrt(r * r * 0.3 + g * g * 0.59 + u * u * 0.11); }
  G._.ribbonOn = function (px, v, view, up, sits) {
    var ink = (G._.SIDE_INK || {})[v.ribbon], t, at = [], x0, y0;
    if (!ink) return;
    t = (sits ? BAND.sit : v.stage === 'teen' ? BAND.small : BAND.big)[view === 2 ? 1 : view === 1 ? 2 : 0];
    x0 = t[0] - (v.stage === 'elder' && view === 2 ? 1 : 0); y0 = t[1] - (sits ? 0 : up);
    t[2].forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) if (row[x] !== '.') { px.set(x0 + x, y0 + y, ink['LBD'.indexOf(row[x])]); at[(y0 + y) * 24 + x0 + x] = 1; }
    });
    /* On cloth of nearly the same color it would be lost: a dark edge below and to the right, only where it is needed. */
    at.forEach(function (one, i) {
      [[1, 0], [0, 1]].forEach(function (d) {
        var x = i % 24 + d[0], y = Math.floor(i / 24) + d[1], c = px.get(x, y), me = px.get(i % 24, Math.floor(i / 24));
        if (c !== '.' && !at[y * 24 + x] && gap(me, c) < 62) px.set(x, y, gap(ink[2], me) > 40 ? ink[2] : 'K');
      });
    });
  };
  /* The sign of the group somebody belongs to, if there is something to show; '' for the very young and for those who belong to none. */
  G._.ribbonOf = function (p, stage) {
    var s = p.side && G._.SIDE_INK && G.sideOf && stage !== 'baby' && stage !== 'child' ? G.sideOf(p) : null;
    return s && G._.SIDE_INK[s.symbol] ? s.symbol : '';
  };

  /* ================================================================ what stands at a meeting. Each has its feet on the bottom row. */
  var Art = G._.societyArt = {};
  /* A broad old stump, cut low. Somebody stands on it, 7 pixels up. */
  Art.stump = function () {
    var px = new G.Px(20, 14);
    part(px, function (p) {
      area(p, 3, 4, 14, 8, function (x, y) { var u = x - 3; return hash(u >> 1, 3, 5) < 0.28 && y > 6 ? 'a' : tone('dcccbbab', u / 2 + (hash(u, y >> 1, 7) < 0.25 ? 1 : 0)); });
      p.rect(2, 10, 2, 2, 'c').rect(16, 10, 2, 2, 'b').rect(1, 11, 2, 1, 'c').rect(17, 11, 2, 1, 'a').rect(8, 11, 2, 1, 'c');
      p.oval(9.5, 4, 7, 2.6, 'E').oval(9.7, 4.3, 5.6, 1.7, 'e').rect(6, 4, 8, 1, 'd').rect(7, 4, 5, 1, 'e').rect(9, 4, 2, 1, 'c').set(5, 3, 'e').set(13, 5, 'd');
    });
    return px;
  };
  /* The same height, once there are planks. */
  Art.crate = function () {
    var px = new G.Px(20, 14);
    part(px, function (p) {
      p.rect(2, 2, 16, 4, 'E').rect(2, 2, 16, 1, 'w').rect(7, 2, 1, 3, 'd').rect(12, 2, 1, 3, 'd').rect(2, 5, 16, 1, 'c');
      area(p, 2, 6, 16, 6, function (x, y) { return y === 8 ? 'b' : y === 11 ? 'b' : hash(x >> 1, y, 4) < 0.2 ? 'c' : 'd'; });
      p.rect(2, 6, 3, 6, 'e').rect(4, 6, 1, 6, 'c').rect(15, 6, 3, 6, 'd').rect(17, 6, 1, 6, 'b').rect(15, 6, 1, 6, 'e');
      [[3, 7], [3, 10], [16, 7], [16, 10]].forEach(function (n) { p.set(n[0], n[1], '5'); });
    });
    return px;
  };
  /* A small table and what the pebbles go into. n of all: how many people have been here. In glass they can be counted; a clay jar shows them once they pile up. */
  var ROOM = 22, STONE = ['dcb', '234', 'eca', '134', 'sta', '345', 'edb'];
  Art.jar = function (n, glass) {
    var px = new G.Px(22, 27), i, x, y, row, s;
    part(px, function (p) {                                   // legs first, then the top
      p.rect(3, 17, 2, 8, 'c').rect(3, 17, 1, 8, 'd').rect(17, 17, 2, 8, 'b').rect(17, 17, 1, 8, 'c').rect(5, 21, 12, 1, 'b');
      p.rect(1, 14, 20, 2, 'e').rect(1, 14, 20, 1, 'E').rect(1, 16, 20, 1, 'c').set(7, 15, 'd').set(8, 15, 'd').set(14, 15, 'd');
    });
    if (glass) part(px, function (p) {
      p.rect(6, 4, 10, 10, 'O').rect(7, 2, 8, 2, 'O').rect(6, 13, 10, 1, 'o').rect(15, 5, 1, 8, 'o');
      for (i = 0; i < n; i++) {                              // stone by stone, every second row moved over by one
        row = Math.floor(i / 9) * 2 + (i % 9 >= 5 ? 1 : 0); x = 6 + (i % 9 >= 5 ? 1 + (i % 9 - 5) * 2 : (i % 9) * 2); y = 12 - row * 2; if (y < 4) break;
        s = STONE[Math.floor(hash(i, 3, 9) * STONE.length)]; p.rect(x, y, 2, 2, s[1]).set(x, y, s[0]).set(x + 1, y + 1, s[2]);
      }
      p.rect(7, 1, 8, 1, 'w').rect(7, 2, 8, 1, 'o').rect(6, 4, 1, 7, 'w').set(8, 5, 'w').set(8, 6, 'w');
    });
    else part(px, function (p) {
      row = Math.min(4, Math.ceil(n / ROOM * 4));
      for (y = 0; y < row; y++) area(p, 7 + y, 4 - y, 8 - y * 2, 1, function (x) { s = STONE[Math.floor(hash(x >> 1, y, 9) * STONE.length)]; return s[x & 1]; });
      p.rect(6, 5, 10, 1, 'S').rect(6, 6, 10, 1, 's').rect(7, 7, 8, 1, 't');
      area(p, 5, 8, 12, 6, function (x, y) { var u = Math.abs(x - 10.5), half = y === 13 ? 4 : y === 8 ? 5 : 6; return u > half ? null : y === 10 && x % 2 ? 'a' : tone('Ssuutta', (x - 5) / 1.8 + (y > 11 ? 1 : 0)); });
      p.set(7, 9, 'S').set(7, 11, 'S');
    });
    return px;
  };
  Art.jarRoom = ROOM;
  /* Three candles on a flat stone, for a circle that has no fire to sit around. */
  Art.candles = function (frame) {
    var px = new G.Px(18, 16);
    part(px, function (p) { p.oval(8.5, 12.4, 7, 2.2, '3').oval(8, 11.8, 6.4, 1.6, '2').rect(4, 11, 5, 1, '1'); });
    part(px, function (p) { [[4, 8], [8, 6], [12, 9]].forEach(function (c, i) { p.rect(c[0], c[1], 2, 12 - c[1] + (i === 1 ? 1 : 0), 'w').rect(c[0] + 1, c[1], 1, 12 - c[1] + (i === 1 ? 1 : 0), 'e'); }); });
    [[4, 8], [8, 6], [12, 9]].forEach(function (c, i) { var up = (frame + i) % 2; px.set(c[0], c[1] - 1, 'v').set(c[0] + 1, c[1] - 1, 'u').set(c[0] + up, c[1] - 2, 'x').set(c[0] + up, c[1] - 3, 'v'); });
    return px;
  };

  /* ================================================================ dust
     The old joke: two people, one cloud. Billows roll around them in a ring, one half behind them and one half in front, so that they are seen in the middle of it, and
     puffs rise, grow and come apart. Twelve pictures for one turn. In winter it is snow that flies. The ground is at row 34. */
  Art.CLOUD = 12;
  Art.cloud = function (frame, snow, front) {
    var px = new G.Px(54, 40), top = new G.Px(54, 40), ink = snow ? 'w12' : 'Eed', turn = frame / Art.CLOUD, list = [], i, a, k, r;
    function billow(p, x0, y0, r, part) {                      // part: 0 whole, 1 every second dot, 2 every fourth
      for (var y = Math.floor(y0 - r); y <= y0 + r; y++) for (var x = Math.floor(x0 - r); x <= x0 + r; x++) {
        var u = (x - x0) / r, v = (y - y0) / r, d = u * u + v * v, lit = u * 0.5 + v * 0.86;
        if (d > 1 || y > 35 || (part === 1 && (x + y) % 2) || (part === 2 && (x % 2 || y % 2))) continue;
        p.set(x, y, lit < -0.3 && d < 0.8 ? ink[0] : lit > 0.42 && d > 0.3 ? ink[2] : ink[1]);
      }
    }
    for (i = 0; i < 11; i++) {
      a = (i / 11 + (hash(i, 7, 1) - 0.5) * 0.064 + turn) * Math.PI * 2; k = Math.sin(a); if (k >= -0.05 !== !!front) continue;
      r = 3.6 + hash(i, 7, 2) * 2.6; list.push([27 + Math.cos(a) * (16 + hash(i, 7, 3) * 2), 27 + k * 4.4 - r * 0.5 - (front ? 0 : 2), r * (0.88 + 0.18 * Math.sin((turn * 2 + i * 0.37) * Math.PI * 2)), k]);
    }
    list.sort(function (p, q) { return p[3] - q[3]; }).forEach(function (b) { billow(px, b[0], b[1], b[2], 0); });
    px.outline(snow ? '3' : 'b');
    for (i = front ? 0 : 1; i < 6; i += 2) { k = (turn + i / 6) % 1; a = hash(i, 9, 1) * 2 - 1; billow(top, 27 + a * (15 + k * 6), 25 - k * 17, 2 + k * 2.6, k > 0.8 ? 2 : k > 0.55 ? 1 : 0); }
    return front ? px.blit(top, 0, 0) : top.blit(px, 0, 0);
  };
  /* Where a blow lands: a flash with eight points, big and then small. */
  Art.pow = function (n) {
    return G.Px.rows(n ? ['.........', '....x....', '..x.X.x..', '...XwX...', '.xXwwwXx.', '...XwX...', '..x.X.x..', '....x....', '.........'] : ['.....x.....', '.x...X...x.', '..xX.X.Xx..', '..XwXwXwX..', '...XwwwX...', 'xXXwwwwwXXx', '...XwwwX...', '..XwXwXwX..', '..xX.X.Xx..', '.x...X...x.', '.....x.....'].map(function (r) { return '.' + r + '.'; })).outline('u');
  };

  /* ================================================================ flags
     Eight ways to cut a cloth from two or three inks, none of them an even pair or row of stripes: every flag here has a notch and a line that no country uses.
     flag: {inks: [field, second, third], cut: 0..7, sign: an icon} from G.flagOf (js/49-realms.js). */
  var FW = 16, FH = 11, RUNS = ['kK54321w', 'abcdeEw', 'fghijX', 'lmnoOw', 'DFHOw', 'pqrsSw', 'tuvxXw', 'yzABw', 'pqCBw'], UP = {}, DOWN = {};
  RUNS.forEach(function (run) { for (var i = 0; i < run.length; i++) { if (i + 1 < run.length && !UP[run[i]]) UP[run[i]] = run[i + 1]; if (i && !DOWN[run[i]]) DOWN[run[i]] = run[i - 1]; } });
  var CUTS = [
    function () { return 0; },                                                        // plain
    function (x, y) { return y > (x % 8 < 4 ? 6 : 4) ? 1 : 0; },                        // halves, with a wall between them
    function (x, y) { var d = x - y * 0.9; return d < 0 ? 1 : d > 6 ? 2 : 0; },          // thirds, leaning
    function (x, y) { return x * 0.7 + y < 10.4 ? 0 : 1; },                             // from corner to corner
    function (x, y) { return x < 2 || y < 2 || y > 8 || x > 12 - Math.max(0, 3 - Math.abs(y - 5)) ? 1 : 0; },      // a border
    function (x, y) { return x < 7 - Math.abs(y - 5) * 1.2 ? 1 : 0; },                   // a wedge at the pole
    function (x, y) { var d = x + Math.abs(y - 5); return d > 6 && d < 10 ? 1 : 0; },    // an arrow
    function (x, y) { return y < 4 - Math.abs(x % 6 - 2.5) * 1.2 || y < 1 ? 1 : 0; }     // points hanging from the top
  ];
  /* The sign, 7 by 7 and in one ink. An emblem does not survive being made that small, so those of the faiths (sy_), of the groups (sd_) and of the ways to decide (rule_)
     have a drawing of their own here; anything else is brought down from its icon. */
  var GLYPH = {
    tree: '..###../.#####./#######/#######/.#####./...#.../..###..', star: '#..#..#/.#.#.#./..###../#######/..###../.#.#.#./#..#..#', moon: '..###../.###.#./####..#/####..#/####..#/.###.#./..###..',
    sun: '..#.#../......./#.###.#/..###../#.###.#/......./..#.#..', river: '......./##...##/..###../......./##...##/..###../.......', flame: '...#.../..##.../..###../.#####./.##.##./.#...#./..###..',
    hand: '.#.#.#./.#.#.#./.#####./##.####/.#####./..####./..###..', dream: '.#####./#.....#/#.###.#/#.#.#.#/#.#..##/#..#.../.##....', grain: '...#.../.#.#.#./..###../.#.#.#./..###../...#.../...#...',
    bird: '#.....#/##...##/.##.##./..###../...#.../..#.#../.......', own1: '.#####./#######/......./#######/###.###/###.###/#######', own2: '#..#..#/.#.#.#./......./#######/#######/.#####./..###..',
    open1: '#####../#...##./#...###/#...###/#...#.#/#...###/#...###', open2: '...#.../..###../.#####./#######/......./#.#.#.#/#######', new1: '..###../.#...#./#.###.#/#.###.#/#.###.#/.#...#./..###..',
    new2: '.#####./#.....#/#.###.#/#.....#/.#####./.#####./#######', peace1: '.#...#./..#...#/......./###.###/###.###/###.###/.#...#.', peace2: '.#####./#######/#.....#/#######/####.##/#.....#/#######',
    free1: '#...#../##.##../.###.../..#..../......./#######/.#####.', free2: '......./......./#######/#######/#.#.#.#/#.#.#.#/.......', earth1: '.#...../.#...#./###..#./###.###/###.###/###.###/.#...#.',
    earth2: '.####../######./.#####./...##../....##./.....##/......#', sky1: '...#.../..###../.#####./.#####./.#####./#######/...#...', sky2: '.###.../#...#../#...#../#...#../.####../....##./.....##',
    elders: '##...##/##...##/......./..###../..###../..###../...#...', circle: '..#.#../#.....#/...#.../#.###.#/..###../#.....#/..#.#..', leader: '..##.../..##..#/......#/.####.#/######./.####../.#..#..',
    house: '.#####./.#...#./.#...#./#######/#######/#.....#/#.....#', keepers: '..###../..###../......./#.....#/##...##/###.###/##...##', crafts: '##.#.##/##.#.##/.#.#.#./..###../..###../...#.../...#...',
    council: '.#.#.#./......./#######/#######/#######/......./.#.#.#.', votes: '..###../.#...#./.#...#./#.....#/#.###.#/#######/.#####.', strong: '#.#.#.#/#######/#######/.#####./.#####./..###../...#...'
  };
  var glyphs = {};
  function glyph(id) {
    var k = /^(?:sy|sd|rule)_(\w+)$/.exec(id || ''), src, out = '', x, y, i, j, n, c;
    if (glyphs[id]) return glyphs[id];
    if (k && GLYPH[k[1]]) return (glyphs[id] = GLYPH[k[1]].replace(/\//g, ''));
    if (!id || !(G.art.icons[id] || (G.item && G.item(id)))) return null;
    src = G._.iconPx(id);
    for (y = 0; y < 7; y++) for (x = 0; x < 7; x++) { for (n = j = 0; j < 2; j++) for (i = 0; i < 2; i++) { c = src.get(1 + x * 2 + i, 1 + y * 2 + j); if (c !== '.' && c !== 'k') n++; } out += n > 1 ? '#' : '.'; }
    return (glyphs[id] = out);
  }
  /* One dot of the cloth before the wind gets it: a palette letter, or null outside. */
  function clothAt(flag, x, y) {
    var inks = inksOf(flag), c;
    if (x < 0 || y < 0 || y >= FH || x >= FW - Math.max(0, 3.6 - Math.abs(y - 5))) return null;                      // the notch
    c = inks[CUTS[cutOf(flag)](x, y)]; return c === undefined ? inks[1] || inks[0] : c;
  }
  function inksOf(flag) { return flag.inks && flag.inks.length ? flag.inks : ['q', 'e']; }
  function cutOf(flag) { return Math.abs(flag.cut | 0) % CUTS.length; }
  /* Where the sign goes for each cut. Where the cloth is busy already it has none: the pattern says enough. */
  var SEAT = [[4, 2], null, null, [1, 1], [3, 2], [7, 2], null, null];
  function liftAt(x, frame) { return Math.round(Math.sin((x / 13 - (frame || 0) / 4) * Math.PI * 2) * Math.min(1.3, x * 0.16)); }
  /* On its pole, 40 pixels tall. frame 0 to 3: the wind goes through it from the pole outward, and the sign rides on it in one piece. */
  G._.flagArt = function (flag, frame) {
    var px = new G.Px(25, 44), cloth = new G.Px(25, 44), inks = inksOf(flag), s = glyph(flag.sign), seat = SEAT[cutOf(flag)], x, y, c, fold, ink;
    part(px, function (p) {
      p.rect(3, 3, 2, 38, 'c').rect(3, 3, 1, 38, 'e').rect(4, 30, 1, 11, 'b').rect(3, 1, 2, 2, 'v').set(3, 1, 'X');
      p.rect(1, 40, 6, 2, '3').rect(1, 40, 3, 1, '1').set(5, 41, '4').set(2, 39, '2').set(5, 39, '3');
    });
    for (x = 0; x < FW; x++) {
      fold = x > 1 ? Math.cos((x / 13 - (frame || 0) / 4) * Math.PI * 2) : 0;
      for (y = 0; y < FH; y++) { c = clothAt(flag, x, y); if (c) cloth.set(6 + x, 4 + y + liftAt(x, frame), fold > 0.8 ? DOWN[c] || c : fold < -0.9 ? UP[c] || c : c); }
    }
    if (s && seat) {
      ink = inks[2] || inks[1] || 'w'; if (gap(ink, inks[0]) < 90) ink = gap('w', inks[0]) > 90 ? 'w' : 'k';
      for (y = 0; y < 7; y++) for (x = 0; x < 7; x++) if (s[y * 7 + x] === '#' && cloth.get(6 + seat[0] + x, 4 + seat[1] + y + liftAt(seat[0] + 3, frame)) !== '.') cloth.set(6 + seat[0] + x, 4 + seat[1] + y + liftAt(seat[0] + 3, frame), ink);
    }
    cloth.outline(); cloth.rect(5, 5, 1, 1, 'E').rect(5, 14, 1, 1, 'E'); px.blit(cloth, 0, 0);
    return px;
  };
  /* The same cloth, 5 by 4 on a short pole, for the map and the planet. */
  G._.flagMini = function (flag) {
    var px = new G.Px(8, 11), x, y;
    px.rect(1, 1, 1, 9, 'E');
    for (y = 0; y < 4; y++) for (x = 0; x < 5; x++) if (x < 4 || y === 0 || y === 3) px.set(2 + x, 1 + y, clothAt(flag, x * 3, Math.round(y * 2.8 + 1)) || inksOf(flag)[0]);
    return px.outline();
  };

  /* ================================================================ pictures that are kept */
  var kept = new Map();
  function pic(key, make) { var c = kept.get(key); if (!c) { c = make().canvas(); kept.set(key, c); } return c; }
  /* The flag of a town as a canvas, or null as long as it has none: nobody sews one before there is cloth. frame 0 to 3, or -1 for the tiny one. */
  var hung = new Map();
  G._.flagPicOf = function (t, frame) {
    if (!t) return null; var h = hung.get(t.id), now = performance.now(), f;
    if (!h || h.S !== G.S || now - h.at > 1500) { h = { S: G.S, at: now, flag: G.flagOf && (G.knows ? G.knows(t, 'cloth') : G.S.known.cloth) ? G.flagOf(t) : null }; hung.set(t.id, h); }
    f = h.flag; if (!f) return null;
    if (!h.pics) h.pics = [];
    return h.pics[frame + 1] || (h.pics[frame + 1] = pic('flag' + inksOf(f).join('') + cutOf(f) + (f.sign || '') + frame, function () { return frame < 0 ? G._.flagMini(f) : G._.flagArt(f, frame); }));
  };

  /* What of the look of an idol can change, as one small number: js/70-view.js draws it again when this does. */
  var THEMES = ['tree', 'star', 'moon', 'sun', 'river', 'flame', 'hand', 'dream', 'grain', 'bird'];
  G._.lookCode = function (look) { return (look.stage | 0) + 4 * (look.gifts | 0) + 32 * (look.who === 'f' ? 1 : look.who === 'm' ? 2 : 0) + 128 * (1 + THEMES.indexOf(look.theme)); };

  /* ================================================================ where it all goes */
  var V = G.view, K = V && V.kit;
  if (!K) return;                                            // no display here, only the paint box
  var T = K.T, props = [], used = 0, LIFT = 7;
  function here() { return G.town && G.town(G.focus); }
  function gone(x, y) { return x < K.see.x0 - 30 || x > K.see.x1 + 30 || y < K.see.y0 - 10 || y > K.see.y1 + 60; }
  /* Something that stands at art pixel x with its feet at y. draw(r) is called when its turn comes. */
  function stand(x, y, foot, draw, a, b) {
    var r = props[used]; if (!r) r = props[used] = { type: 'prop', x: 0, y: 0, foot: 0, draw: null, a: null, b: null };
    used++; r.x = x; r.y = y; r.foot = foot; r.draw = draw; r.a = a; r.b = b; K.add(r);
  }
  function upright(r) { K.put(r.a, r.x - (r.a.width >> 1), r.y - r.a.height); }
  function knows(id) { return !!G.S.known[id]; }

  /* ---- meetings: js/49-ideals.js says when, where and who ---- */
  var parts = [], jar = { id: 0, n: 0, all: 1, at: 0, x: 0, y: 0 };
  function meetings() {
    var l = G.S.meets, i, m;
    while (parts.length) { m = parts.pop(); m.part = null; if (m.lift) { m.lift = 0; m.tall = height(m); } }
    if (l) for (i = 0; i < l.length; i++) { m = l[i]; if (m.town === G.focus && G.S.tick >= m.from && G.S.tick <= m.until && PROPS[m.kind]) PROPS[m.kind](m, (Math.floor(m.x) + 0.5) * T, (Math.floor(m.y) + 1.5) * T); }
  }
  function height(r) { return r.stage === 'teen' ? 16 : 18; }
  /* x, y: the middle of the tile right in front of the fire. */
  var PROPS = {
    speech: function (m, x, y) {
      var r = m.by && K.folk.get(m.by), d, box = knows('plank') && m.id % 2;
      if (!gone(x, y)) stand(x, y + 6, y - 0.5, upright, pic(box ? 'crate' : 'stump', box ? Art.crate : Art.stump));
      if (!r || !r.out) return;
      d = Math.max(Math.abs(r.x - x), Math.abs(r.y - y)); if (d > 8) return;
      if (G.sound && G.sound.near && r.p.pose === 'talk') G.sound.near('murmur', m.x, m.y);
      r.lift = Math.round(LIFT * Math.min(1, (8 - d) / 4)); r.tall = height(r) + r.lift; r.foot = Math.max(r.y, y); r.part = MOVES; parts.push(r);       // a step up, the last half tile
    },
    count: function (m, x, y) {
      var n = m.who.length, late, r, i;
      if (jar.id !== m.id) {                                  // the table stands where nobody waits their turn, clear of the fire
        i = [[-2, 1], [-1, 2], [2, 2], [0, 1]].filter(function (d) { return free(Math.floor(m.x) + d[0], Math.floor(m.y) + d[1]); })[0] || [0, 1];
        jar.id = m.id; jar.n = n; jar.at = -9999; jar.x = i[0] * T; jar.y = (i[1] - 1) * T;
        jar.all = Math.max(8, K.all.filter(function (r) { return G.age(r.p) >= 16 && !r.p.guest; }).length * 0.95);          // full when everybody has been here
      }
      x += jar.x; y += jar.y;
      if (n > jar.n) {                                        // one more: the pebble flies over
        r = K.folk.get(m.who[n - 1]); jar.n = n;
        if (r && !gone(x, y)) { jar.at = K.clock.now; toss(r.x, r.y - 11, x, y - 16); if (G.sound && G.sound.near) G.sound.near('pebble', m.x, m.y); }
      }
      late = K.clock.now - jar.at < 520 ? 1 : 0; n = m.who.length > late ? G.clamp(Math.round((n - late) / jar.all * Art.jarRoom), 1, Art.jarRoom) : 0;
      if (gone(x, y)) return;
      for (i = 0; i < K.all.length; i++) { r = K.all[i]; if (r.p.pose === 'work' && r.p.act && r.p.act.type === 'meet') { r.lift = 0; r.part = 10 + (Math.abs(r.x - x) > Math.abs(r.y - y) ? (r.x > x ? 2 : 3) : r.y > y ? 1 : 0); parts.push(r); } }
      stand(x, y + 9, y + 7, upright, pic('jar' + n + (knows('glass') ? 'g' : ''), function () { return Art.jar(n, knows('glass')); }));
    },
    circle: function (m) {
      if (burning(m)) return;
      if (!gone(m.x * T, m.y * T)) stand(m.x * T, m.y * T + 6, m.y * T + 4, upright, pic('candles' + flick(170, 2), function () { return Art.candles(flick(170, 2)); }));
    },
    sit: function (m) {
      var i, r, p, left, tools = toolsHere(); if (!tools.length) return;
      for (i = 0; i < K.all.length; i++) {
        r = K.all[i]; p = r.p; if (p.pose !== 'sit' || !p.act || p.act.type !== 'meet' || gone(r.x, r.y)) continue;
        left = G.hash(p.id, 3, 8) < 0.5; stand(r.x + (left ? -13 : 13), r.y + 2, r.foot + 0.2, upright, lying(tools[p.id % tools.length], left));
      }
    }
  };
  function flick(ms, n) { return K.calm() ? 0 : Math.floor(K.clock.life / ms) % n; }
  function burning(m) { for (var i = 0; i < K.works.length; i++) { var e = K.works[i]; if (e.k === 'campfire' && !e.o.state && Math.abs(e.mid - m.x * T) < 40 && Math.abs(e.base - m.y * T) < 40) return true; } return false; }
  /* In an arc from hand to jar, in half a second. */
  function toss(x, y, tx, ty) { var s = 0.5, b = K.bit(x, y, (tx - x) / s, (ty - y) / s - 190 * s / 2, 190, s * 1000); b.cols = [G.PAL[2], G.PAL[2], G.PAL[3]]; b.w = b.h = 2; }

  /* How whoever stands up there moves: a hand, the other hand, both, a look to either side. Each is pose, direction and frame, as js/70-view.js counts them. */
  var MOVES = [[[6, 0, 0], [6, 0, 1]], [[6, 0, 0], [6, 0, 1]], [[3, 0, 0], [6, 0, 1]], [[6, 2, 0], [6, 2, 1]], [[2, 0, 1], [6, 0, 1]], [[6, 3, 0], [6, 3, 1]]], now = [0, 0, 0];
  /* Somebody with a part to play is drawn a little differently from what js/40-mind.js says. */
  function play(r, pose, dir, frame) {
    var t;
    if (r.part === MOVES) { if (pose !== 6) return null; t = Math.floor((K.clock.life + r.off) / 330); return MOVES[Math.floor(G.hash(Math.floor(t / 4), r.id, 6) * MOVES.length)][t & 1]; }
    now[0] = pose; now[1] = r.part - 10; now[2] = frame; return now;             // 10 and more: the way they look
  }

  /* What somebody who does not feel like working today has put down beside them. */
  var TOOLS = ['hoe', 'stone_axe', 'sickle', 'saw', 'stone_pick', 'copper_axe', 'iron_tools', 'digging_stick', 'hand_axe'], own = [], ownAt = -9999;
  function toolsHere() { if (K.clock.now - ownAt > 2000) { ownAt = K.clock.now; own = TOOLS.filter(knows).slice(0, 8); } return own; }
  /* A tool seen lying flat: half as high as it is wide, with a little shade under it. */
  function lying(id, left) {
    return pic('lying' + id + left, function () {
      var src = G._.iconPx(id), px = new G.Px(16, 10), x, y, c, d;
      for (y = 0; y < 7; y++) for (x = 0; x < 14; x++) { c = src.get(1 + x, 1 + y * 2); d = src.get(1 + x, 2 + y * 2); if (c === '.' || c === 'k') c = d; if (c !== '.' && c !== 'k') px.set(left ? 14 - x : 1 + x, 1 + y, c); }
      return px.outline();
    });
  }

  /* ---- two people hitting each other: G.S.frays, js/49-feuds.js ---- */
  var clouds = [];
  function frays(dt) {
    var l = G.S.frays, i, f, c;
    for (i = 0; i < clouds.length; i++) clouds[i].on = false;
    if (l) for (i = 0; i < l.length; i++) { f = l[i]; if (f.to === G.focus && f.fight && !f.fight.over) { pairs(f.fight, f.fight.a); pairs(f.fight, f.fight.d); } }
    for (i = clouds.length - 1; i >= 0; i--) {
      c = clouds[i];
      if (!c.on && (c.idle += dt) > 260) { clouds.splice(i, 1); if (!gone(c.x, c.y)) K.burst('dust', c.x, c.y - 4, 7, 11); continue; }       // it settles, and there they stand
      if (c.on) c.idle = 0;
      c.x += (c.tx - c.x) * Math.min(1, dt / 90); c.y += (c.ty - c.y) * Math.min(1, dt / 90);
      if (gone(c.x, c.y)) continue;
      stand(c.x, c.y, c.back, dust, c, false); stand(c.x, c.y, c.foot, dust, c, true); stand(c.x, c.y, c.foot + 0.1, flash, c); stars(c, dt);
    }
  }
  /* Everybody who has somebody within reach. Close pairs share a cloud, so a brawl has a few of them and not one for each. */
  function pairs(f, ids) {
    var i, j, r, q, a, x, y, c;
    for (i = 0; i < ids.length; i++) {
      r = K.folk.get(ids[i]); a = r && r.p.act; if (!r || !r.out || r.p.pose !== 'work' || !a || a.type !== 'fight' || !(f.hp[r.id] > 0)) continue;
      q = a.foe && K.folk.get(a.foe); if (!q || Math.abs(q.x - r.x) > 34 || Math.abs(q.y - r.y) > 34) continue;       // somebody with a bow raises no dust
      x = (r.x + q.x) / 2; y = Math.max(r.y, q.y); c = null;
      for (j = 0; j < clouds.length && !c; j++) if (clouds[j].on && Math.abs(clouds[j].tx - x) < 15 && Math.abs(clouds[j].ty - y) < 11) c = clouds[j];
      if (c) { c.ty = Math.max(c.ty, r.y); c.foot = c.ty + 1.5; c.back = Math.min(c.back, r.y - 3); }                   // one more in the same dust
      else {
        for (j = 0; j < clouds.length && !c; j++) if (!clouds[j].on && Math.abs(clouds[j].x - x) < 26 && Math.abs(clouds[j].y - y) < 20) c = clouds[j];       // the one they were in a moment ago
        if (!c) { if (clouds.length > 7) return; clouds.push(c = { x: x, y: y, tx: x, ty: y, foot: 0, back: 0, on: false, idle: 0, star: 0, off: (r.id * 7) % 12, one: r, two: q }); K.burst('dust', x, y - 2, 5, 9); }
        c.on = true; c.tx = x; c.ty = y; c.foot = y + 1.5; c.back = Math.min(r.y, q.y) - 3; c.one = r; c.two = q;
      }
      pull(r, c);
    }
  }
  /* They go at each other: drawn a little closer together than they stand, and never still. */
  function pull(r, c) {
    if (K.clock.pace === 0 || K.calm()) return;
    r.x += (c.tx - r.x) * 0.2 + Math.round(Math.sin(K.clock.life / 70 + r.id) * 1.4); r.y -= Math.abs(Math.round(Math.sin(K.clock.life / 95 + r.id * 2) * 2));
  }
  function dust(r) {
    var c = r.a, n = K.calm() ? 0 : (Math.floor(K.clock.life / 75) + c.off) % Art.CLOUD, snow = K.season() === 3;
    if (!r.b) K.put(K.shade(17, 5), c.x - 17, c.y - 6);
    K.put(pic('cloud' + n + (snow ? 's' : '') + (r.b ? 'f' : ''), function () { return Art.cloud(n, snow, r.b); }), c.x - 27, c.y - 33);
  }
  function flash(r) {                                          // now at one head, now at the other
    var c = r.a, t = K.clock.life / 170 + c.off, slot = Math.floor(t / 3), who = slot & 1 ? c.one : c.two;
    if (t / 3 % 1 > 0.62 || G.hash(slot, c.off, 21) > 0.75 || K.calm()) return;
    K.put(pic('pow' + (t / 3 % 1 > 0.3 ? 1 : 0), function () { return Art.pow(t / 3 % 1 > 0.3); }), who.x - 6 + (c.x - who.x) * 0.5, who.y - 19 + G.hash(slot, c.off, 22) * 6);
  }
  function stars(c, dt) {
    var b, a; if ((c.star -= dt * Math.min(1.5, K.clock.pace)) > 0 || K.clock.pace === 0) return;
    c.star = 300 + G.hash(Math.floor(K.clock.life), c.off, 5) * 380; a = -Math.PI * (0.18 + 0.64 * G.hash(Math.floor(K.clock.life), c.off, 6));
    b = K.bit(c.x + Math.cos(a) * 13, c.y - 19, Math.cos(a) * 34, Math.sin(a) * 40, 60, 720); b.pics = K.pics().star;
  }

  /* ---- the flag, at the back of the place where people meet ---- */
  var post = { of: null, n: -1, x: 0, y: 0, ok: false, at: 0 };
  function flags() {
    var t = here(), img, x, y;
    if (!t || !(img = G._.flagPicOf(t, flick(210, 4)))) return;
    if (post.of !== t || post.n !== K.things.size) { if (post.of !== t || (post.ok ? !free(post.x, post.y) : K.clock.now - post.at > 4000)) plant(t); post.of = t; post.n = K.things.size; }        // it moves only if something is built there
    x = (post.x + 0.5) * T; y = (post.y + 0.8) * T;
    if (post.ok && !gone(x, y)) stand(x, y, y, pole, img);
  }
  function pole(r) { K.put(K.shade(6, 2), r.x - 4, r.y - 3); K.put(r.a, r.x - 4, r.y - r.a.height + 1); }
  /* Open ground: no water, no wall, no plant, nothing standing there, and not the place in front of an idol, which is for people. */
  function free(x, y) {
    var M = K.map(), k, ok = true; if (x < 1 || y < 1 || x >= M.w - 1 || y >= M.h - 1) return false;
    k = M.t[y * M.w + x]; if ((k > 4 && k < 9) || k === 10) return false;
    K.things.forEach(function (e) { var o = e.o, w = o.w || 1, h = o.h || 1; if (ok && x >= o.x && x < o.x + w && y >= o.y && y < o.y + h + (e.k === 'idol' ? 1 : 0)) ok = false; });
    return ok;
  }
  function plant(t) {
    var c = t.camp || K.map().camp, best = 1e9, x, y, dx, dy, s;
    post.ok = false; post.at = K.clock.now;
    for (dy = -4; dy <= 3; dy++) for (dx = -5; dx <= 5; dx++) {
      x = c.x + dx; y = c.y + dy; s = Math.abs(Math.sqrt(dx * dx + dy * dy * 1.6) - 3) * 2 + (dy > 0 ? 4 + dy : 0) + (dx < 0 ? 0.6 : 0) + (dx === 0 ? 2 : 0) + (K.map().wear[y * K.map().w + x] >= 90 ? 1.5 : 0);
      if (s >= best || !free(x, y) || hides(x, y)) continue;
      best = s; post.x = x; post.y = y; post.ok = true;
    }
  }
  /* A house right in front would leave only the tip to be seen. */
  function hides(x, y) { for (var i = 0; i < K.works.length; i++) { var e = K.works[i]; if (!e.flat && e.ph > 26 && e.foot > (y + 1) * T && e.py < y * T && (x + 1.4) * T > e.px && x * T < e.px + e.pw) return true; } return false; }

  /* ---- idols ---- */
  function idolOf(b) { return G.idol && b.idol !== undefined ? G.idol(b.idol) : null; }
  /* Finished, gone on with, set up again or pushed over: a little dust, and stars if there is something to be glad about. */
  var news = [];
  G.on('idol', function (e) { if (e && e.idol && /^(made|greater|raised|back|toppled)$/.test(e.what) && news.length < 9) news.push({ idol: e.idol, sad: e.what === 'toppled', at: K.clock.now }); });
  function idols() {
    var i, w; if (!news.length) return;
    for (i = news.length - 1; i >= 0; i--) {
      w = K.things.get(news[i].idol.build); if (!w && K.clock.now - news[i].at < 900) continue;       // the building is only seen from the next picture on
      if (w && !gone(w.mid, w.base)) { K.burst('dust', w.mid, w.base - 3, news[i].sad ? 12 : 6, 10); if (!news[i].sad) K.burst('star', w.mid, w.base - 14, 7, 9); }
      news.splice(i, 1);
    }
  }

  G.on('loaded', function () { clouds.length = parts.length = news.length = 0; post.of = null; jar.id = 0; hung.clear(); });
  G.on('focus', function () { clouds.length = 0; post.of = null; });
  V.more = {
    move: function (dt) { used = 0; meetings(); frays(dt); flags(); idols(); },
    play: play,
    lights: function () {
      var i, l = G.S.meets, m;
      if (l) for (i = 0; i < l.length; i++) { m = l[i]; if (m.kind === 'circle' && m.town === G.focus && G.S.tick >= m.from && G.S.tick <= m.until && !burning(m)) K.glow(m.x * T, m.y * T - 2, 46, false, true, m.id); }
    },
    nameOf: function (b) { var d = idolOf(b), it = G.item && G.item('idol'); return d && d.name ? G.cap(d.name) : it ? it.name : 'Idol'; }
  };
})();
