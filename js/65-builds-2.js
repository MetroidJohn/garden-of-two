/* Garden of Two — buildings, part 2: food and craft. Racks, traps, stores, ovens, fields, pens, looms, kilns, forges, stones and lamps. What moves in them are parts (js/60-art.js); whatever hangs or grows
   in front of the open sky is drawn into the still picture only as far as every one of its moving pictures covers it. */
(function () {
  'use strict';
  const B = G._.brush, TAU = B.TAU, hash = G.hash, kind = o => Math.min(3, Math.floor(o.v * 4));                  // four looks of each building, as the cache keeps them

  /* A tuft of grass at the foot of something, as green or as dry as the season. It belongs to the ground and has no line. x, y: the middle of its lowest row. */
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.']], DRY = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  function grass(px, o, x, y, n) { const m = DRY[o.season], t = TUFTS[(n === undefined ? Math.abs(x + y) : n) % 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); return px; }

  /* The field: four ridges of dug earth. States: 0 bare (from autumn on with stubble and sheaves), 1 sprouts, 2 tall and green, 3 ripe. People walk over it.
     The wind runs through it as a part of its own, twelve pictures; the still picture only keeps what every one of them covers. */
  const WIND = 12, TOP = 21, ROWS = [0, 1, 2, 3], ridge = (x, r, k) => TOP + 3 + Math.round(r * 7.4 + 1.2 * Math.sin((x + r * 6) / 54 * TAU + k * 1.4));     // rows dug by eye are never quite straight
  const breeze = (x, r, f) => { const s = Math.sin(TAU * (x / 47 + r * 0.15 - f / WIND)); return s > 0 ? Math.pow(s, 1.4) : 0; };
  const CROW = ['.....554...', '....5I4kvv.', '....55I5...', '..4455II...', '.5455II....', '555III.....', 'II..v.v....'], PECK = ['...........', 'II.........', '555544.....', '.55444554..', '..5555II4k.', '....II.55I.', '....v.v..vv'];
  function soil(px, o, k) {
    const cold = o.season === 3; let x, y, r;
    for (x = 3; x <= 52; x++) { const e = x < 4 || x > 51 ? 3 : x < 6 || x > 49 ? 1 : 0, t = TOP + e + Math.round(B.noise(x / 7, 1, k + 3)), b = TOP + 30 - e; px.rect(x, t, 1, b - t + 1, '@').set(x, t, 'a').set(x, b, 'a'); }
    for (r = 0; r < 4; r++) for (x = 4; x < 52; x++) {                             // ridges with the light on their upper edge, and a dark furrow between them
      y = ridge(x, r, k); if (px.get(x, y + 1) === '.' || px.get(x, y) === 'a' && r === 3) continue; const l = B.noise(x / 4.2, r * 3, k + 11), up = l > 0.62 ? 1 : 0, foot = r === 3 ? TOP + 28 : ridge(x, r, k) + 5;
      for (let j = -up; j < foot - y; j++) { const d = j + up; px.set(x, y + j, d === 0 ? (l > 0.66 ? 'P' : l > 0.3 ? 'R' : 'T') : d === 1 ? (l > 0.52 ? 'R' : 'T') : d === 2 ? (l > 0.24 ? 'T' : '@') : l > 0.7 && d === 3 ? 'T' : '@'); }
      if (cold) for (let j = -up; j < 3; j++) px.set(x, y + j, j < 1 ? 'w' : j === 1 ? (l > 0.3 ? '1' : 'O') : l > 0.55 ? 'O' : '@'); if (r < 3) { px.set(x, y + 5, 'a'); if (B.noise(x / 5, r + 7, k + 12) > 0.4) px.set(x, y + 6, 'a'); }
    }
    for (r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { x = 6 + Math.floor(hash(i, r, k + 13) * 42); y = ridge(x, r, k) + 3; if (r === 3 && y > TOP + 26) continue; px.stamp(x, y, i ? ['RT', 'Ta'] : hash(r, k, 14) < 0.5 ? ['.23', '234', 'aa.'] : ['PR.', 'RT@', 'aaa']); }
  }
  const edge = (px, o, k) => [[6, 53, 0], [18 + k * 5, 53, 2], [48 - k * 2, 53, 1], [3, 33 + k * 3, 2], [52, 45 - k * 4, 2]].forEach(t => grass(px, o, t[0], t[1], t[2]));
  const SPROUT = [['.i...j', '.hi.i.', '..hh..', '..g...'], ['j...i.', '.i.hi.', '..hh..', '...g..'], ['..j...', '.i.ij.', '.hih..', '..g...']], SPROUTB = [['..i..j', '..hii.', '..hh..', '..g...'], ['.j...i', '..ihi.', '..hh..', '...g..'], ['...j..', '.ii.j.', '.hih..', '..g...']];
  const EAR = ['..X.', '.Xxv', 'Xxvd', '.xvd', 'Xxvd', '.xvd', '.vd.', '..d.'], GOLD = { still: { X: 'x', x: 'x', v: 'v', d: 'c' }, back: { X: 'x', x: 'v', v: 'd', d: 'c' }, gust: { X: 'X', x: 'X', v: 'x', d: 'd' } }, GREEN = { still: { X: 'j', x: 'i', v: 'h', d: 'g' }, back: { X: 'i', x: 'h', v: 'g', d: 'f' }, gust: { X: 'j', x: 'j', v: 'i', d: 'h' } };
  const SHEAF = ['..x.X.x..', '.xXvxXvx.', 'xvXxvxvxd', '.xvxvxvd.', '..xvxvd..', '..bccba..', '..vxvvd..', '.vxvvxvd.', '.xvxvdvd.', 'xvxvdvdvc', 'vxvdvdvdc', 'dvdcdcdcb'];
  const COAT = ['mn', 'np', 'rs'], SCARE = ['......cddc.......', '.....cdeedb......', '.....cddddb......', '..ddeeeedddddcb..', '...bccccccccba...', '.....EEEeEd......', '.....EkEkEd......', '.....EEqEEd......', '......eEed.......', 'xX.mnnrrsrqnm..Xx', '.xmnnnnrrqnnnmmxv', 'xvlmmnnnnnnmmllvx', '.v..lnnnxnnm...v.', '.....nnnnnnl.....', '.....nsSnnnl.....', '.....nsSnxnl.....', '.....mnnnnml.....'];
  function scarecrow(px, k, f) {
    const w = breeze(33, 1, f), q = new G.Px(56, px.h); q.rect(32, 14, 1, 24, 'c').rect(33, 14, 1, 24, 'b'); q.stamp(25, 1, SCARE); const h = Math.round(w * 2);
    ['mnnnnnml', 'mnmnnmnl', '.nl.nm.l', '.m...l..'].forEach((l, j) => q.stamp(30 + Math.round(h * (j + 1) / 4), 18 + j, [l])); q.stamp(24 + (h ? 1 : 0), 13, ['v.x']).stamp(39 + h, 13, ['x.v']); px.blit(q.contour(), 0, 0);
  }
  /* Rags on a string keep the birds away as well, at least the shy ones. */
  function rags(px, f) {
    const q = new G.Px(56, px.h); [3, 49].forEach(x => q.rect(x, 9, 2, 16, 'c').rect(x, 9, 1, 16, 'd').set(x, 9, 'e')); q.contour(); for (let x = 5; x < 49; x++) q.set(x, 12 + Math.round(2.6 * Math.sin((x - 5) / 44 * Math.PI)), 'E');
    [[10, 'rq'], [18, 'nm'], [26, 'wv'], [34, 'sr'], [41, 'on']].forEach(([x, c], i) => { const w = Math.round(breeze(x, 0, f) * 2.4), y = 13 + Math.round(2.6 * Math.sin((x - 5) / 44 * Math.PI)); for (let j = 0; j < 5; j++) { const a = x + Math.round(w * j / 4); q.set(a, y + j - (w > 1 && j > 3 ? 1 : 0), c[0]); if (j < 4 - i % 2) q.set(a + 1, y + j, c[1]); } }); px.blit(q, 0, 0);
  }
  /* One row of whatever grows there, on a sheet of its own, so that it stands clear of the row behind. f: the picture of the wind. */
  function crop(px, o, k, r, f) {
    const cold = o.season === 3, s = o.state, q = new G.Px(56, px.h); let x, i, y;
    if (s === 1) for (x = 4 + r % 2 * 3, i = 0; x < 48; x += 6, i++) { const v = Math.floor(hash(i, r, k + 21) * 3), l = (breeze(x, r, f) > 0.5 ? SPROUTB : SPROUT)[v]; y = ridge(x + 2, r, k); px.rect(x + 2, y + 1, 3, 1, '@').stamp(x, y - 2, cold ? l.map(c => c.replace(/j/g, 'w').replace(/i/g, 'O')) : l); }
    if (s > 1) {                                                                // ears in rows, green in June and golden in August
      const [light, plain, shade, gap, low, tones] = s === 2 ? ['i', 'h', 'g', 'f', 'f', GREEN] : ['e', 'd', 'c', 'b', 'a', GOLD], deep = r < 3 ? 5 : 3;
      for (x = 3; x <= 52; x++) { y = ridge(x, r, k); const u = (x + r * 2 + (hash(x >> 2, r, k + 26) < 0.3 ? 1 : 0)) % 4; for (i = -5; i < deep; i++) q.set(x, y + i, u === 0 || i > deep - 2 ? (i > 0 ? low : gap) : i > 0 ? (u === 1 ? shade : gap) : i > -2 ? (u === 1 ? plain : shade) : u === 1 ? light : plain); }
      for (x = 4 + r % 2 * 2, i = 0; x <= 49; x += 4, i++) {
        const w = breeze(x, r, f), b = Math.round(w * 2.6), t = ridge(x, r, k) - (s === 2 ? 9 : 10) + Math.floor(hash(i, r, k + 23) * 3) + (w > 0.8 ? 1 : 0), m = w > 0.5 ? tones.gust : hash(i, r, k + 24) < 0.3 ? tones.back : tones.still;
        if (s === 2) { const side = hash(i, r, k + 25) < 0.5 ? -1 : 1; [[1, 5], [2, 4], [2, 3], [3, 3], [4, 4]].forEach(([u, v], n) => q.set(x + (side < 0 ? 1 : 0) + side * u + Math.round(b * 0.5), t + v + 1, n > 2 ? 'i' : 'h')); }
        EAR.forEach((l, j) => { for (let u = 0; u < 4; u++) if (l[u] !== '.') { const a = x + u - 1 + Math.round(b * (1 - j / 8)); if (a > 1 && a < 54) q.set(a, t + j, cold && l[u] === 'X' ? 'w' : m[l[u]]); } });
      }
      if (!cold) for (x = 6; x < 50; x += 5) if (hash(x, r, k + 40) < 0.14) { const b = Math.round(breeze(x, r, f) * 2); q.stamp(x + b, ridge(x, r, k) - 6, k & 1 ? ['.r.', 'rsr', 'qrq'] : ['.O.', 'ono', '.n.']); }
    }
    if (s > 1) px.blit(q.contour(), 0, 0);
  }
  function grown(px, o, k, f) { if (k === 2 && o.state) rags(px, f); ROWS.forEach(r => { crop(px, o, k, r, f); if (r === 1 && k === 1 && o.state) scarecrow(px, k, f); }); }
  G.defBuild('field', { sw: 56, sh: 54, line: false, snow: false, draw(px, o) {
    const k = kind(o), top = []; let x, y;
    soil(px, o, k); for (x = 0; x < 56; x++) { y = 0; while (y < 54 && px.get(x, y) === '.') y++; top.push(y); }
    if (o.state) { grown(px, o, k, 0); for (let f = 1; f < WIND; f++) { const q = new G.Px(56, 27); if (k === 2) rags(q, f); if (k === 1) scarecrow(q, k, f); crop(q, o, k, 0, f); for (x = 0; x < 56; x++) for (y = 0; y < top[x]; y++) if (q.get(x, y) === '.') px.set(x, y, '.'); } }
    else if (o.season > 1) {
      for (let r = 0; r < 4; r++) for (x = 5 + r % 2; x < 51; x += 3) { y = ridge(x, r, k); const h = 2 + Math.floor(hash(x, r, k + 31) * 2.4); px.rect(x, y - h + 1, 1, h, 'e').set(x, y - h + 1, o.season === 3 ? 'w' : 'E').set(x + 1, y, 'c'); }
      if (o.season === 2) [[10 + k * 3, 1], [30 - k * 2, 2], [42 - k, 0]].forEach(([u, r]) => { y = ridge(u + 4, r, k); px.shadeOval(u + 6, y + 2, 7, 1.6); px.blit(new G.Px(11, 14).stamp(1, 1, SHEAF).contour(), u - 1, y - 11); });
    }
    edge(px, o, k);
  }, parts: [
    { x: 0, y: 0, w: 56, h: 54, n: WIND, ms: 170, draw(px, f, o) { if (!o.state) return; const k = kind(o); soil(px, o, k); grown(px, o, k, f); edge(px, o, k); } },
    /* a crow that looks for what the rake has left, as long as nothing grows there */
    { x: 14, y: 26, w: 24, h: 12, n: 18, ms: 190, when: q => !q.night && !q.use, draw(px, f, o) { if (o.state) return; const a = [0, 0, 1, 1, 0, 1, 0, 0, 0][f % 9], x = f < 9 ? 3 : 10; px.blit(new G.Px(13, 9).stamp(1, 1, a ? PECK : CROW).contour(), x + (f === 9 ? -3 : 0), f === 9 || f === 0 ? 0 : 2); } }
  ] });

  /* The model for all workshops (design/ART.md): open in front, so that one sees who works there and at what. Coals always glow; the fire only blazes, the bellows only breathe and sparks only fly while somebody is at work. */
  var ANVIL = ['..111111112..', '2211222222233', '.443333333334', '...44333345..', '.....23345...', '.....23345...', '...22333445..', '..2233334445.', '..edddddddc..', '..bcdccbcba..', '..55455555I..', '..bcdccbcba..', '..bcdcbbcba..', '...bcccbba...'];
  var ON_THE_WALL = [[14, 41, ['3.3', '4.4', '.3.', '3.4', '3.4', '4.5', '4.5']], [19, 41, ['3334', '4445', '.cb.', '.cb.', '.cb.', '.b..']], [25, 41, ['.3.', '3.4', '3.4', '4.5']]];
  G.defBuild('forge', { sw: 60, sh: 76, line: false, snow: false, lights: [[42, 50, 2.8]], smoke: [42, 3], draw: function (px, o) {
    var B = G._.brush, n = kind(o), winter = o.season === 3, ramp = B.RAMP[['slate', 'tile', 'slate', 'shingle'][n]], q = new G.Px(60, 76), x, y, i;
    /* inside: a wall of dark stone, a floor of beaten earth, tools on the wall */
    px.stones(6, 34, 52, 55, 4, 71, '5IIkk').rect(6, 34, 47, 5, 'k').rect(5, 56, 48, 16, '@'); for (y = 60; y < 72; y++) for (x = 5; x < 53; x++) if (B.noise(x / 7, y / 2, 72) > 1.05 - y / 100) px.set(x, y, 'T');
    px.rect(13, 40, 17, 1, 'b'); ON_THE_WALL.forEach(function (t) { px.stamp(t[0], t[1], t[2]); });
    /* the hearth, its hood, the arch with the firewood */
    for (y = 32; y < 42; y++) { var l = 40 - Math.round((y - 32) * 0.7), r = 45 + Math.round((y - 32) * 0.7); px.rect(l, y, r - l + 1, 1, '5').set(l, y, '3').set(l + 1, y, '4').set(r, y, 'I').set(r - 1, y, 'I'); } px.rect(32, 42, 21, 2, '5').rect(32, 42, 14, 1, '3').rect(32, 43, 21, 1, 'I');
    px.rect(34, 44, 17, 9, 'k').stones(32, 54, 52, 67, 4, 73, '345Ik').rect(31, 53, 22, 1, '2').rect(31, 54, 22, 1, '4');
    for (y = 59; y < 68; y++) { i = y === 59 ? 2 : y === 60 ? 3 : 4; px.rect(42 - i, y, 2 * i + 1, 1, 'k'); } px.rect(39, 64, 7, 2, 'b').rect(39, 64, 7, 1, 'c').rect(40, 62, 5, 2, 'a').rect(40, 62, 5, 1, 'b').rect(38, 66, 9, 2, 'a').rect(38, 66, 9, 1, 'b');
    px.glow(42, 50, 7).coals(35, 51, 15, 0);
    px.shadeOval(16, 71, 9, 1.6).blit(new G.Px(15, 16).stamp(1, 1, ANVIL).contour(), 9, 56);
    /* posts on stone feet, the beam, braces */
    [4, 51].forEach(function (u) { for (y = 33; y <= 71; y++) q.set(u, y, 'd').set(u + 1, y, 'c').set(u + 2, y, 'b'); q.rect(u - 1, 69, 5, 4, '3').rect(u - 1, 69, 5, 1, '1').rect(u + 3, 70, 1, 3, '4').rect(u - 1, 72, 5, 1, '4'); });
    for (i = 0; i < 9; i++) q.set(7 + i, 43 - i, 'd').set(7 + i, 44 - i, 'c').set(7 + i, 45 - i, 'a').set(50 - i, 43 - i, 'c').set(50 - i, 44 - i, 'b').set(50 - i, 45 - i, 'a');
    q.rect(3, 32, 52, 1, 'a').rect(3, 33, 52, 1, 'd').rect(3, 34, 52, 1, 'c').rect(3, 35, 52, 1, 'a');
    /* the roof, a chimney with its shadow, moss */
    function L(y) { return 5 - Math.round((y - 9) * 4 / 21); } function R(y) { return 53 + Math.round((y - 9) * 4 / 21); } function roof(x, y) { return x >= L(y) && x <= R(y); }
    q.tiles(1, 9, 57, 29, roof, ramp, 74); for (x = 5; x <= 53; x++) q.set(x, 9, ramp[x % 6 ? 4 : 2]).set(x, 10, ramp[x % 6 ? 3 : 1]); for (y = 11; y <= 29; y++) q.set(L(y), y, ramp[5]).set(R(y), y, ramp[1]);
    if (winter) q.snowed(1, 9, 57, 29, roof, 5 + n); else [[3, 28], [4, 28], [5, 28], [6, 28], [3, 27], [4, 27], [9, 24], [10, 24], [11, 24], [10, 23], [14, 28], [15, 28], [16, 28], [17, 28], [15, 27], [30, 28], [31, 28], [32, 28], [7, 20], [8, 20]].forEach(function (a, k) { q.set(a[0], a[1], k % 4 ? 'h' : 'i').set(a[0], a[1] + 1, 'g'); });
    q.rect(1, 30, 57, 1, winter ? '1' : 'c').rect(1, 31, 57, 1, 'a'); for (y = 11; y <= 19; y++) for (x = 47; x < 47 + (19 - y) / 2; x++) q.shadeAt(x, y);
    q.stones(38, 5, 46, 16, 3, 75); for (y = 5; y <= 16; y++) q.set(45, y, '4').set(46, y, '5'); q.rect(37, 3, 11, 2, '2').rect(37, 3, 11, 1, winter ? 'w' : '1').rect(46, 3, 2, 2, '4').rect(39, 3, 7, 1, 'I');
    px.blit(q.contour(), 0, 0);
  }, parts: [
    { x: 35, y: 41, w: 15, h: 13, n: 8, ms: 110, draw: function (px, f) { px.fire(3, 11, 9, 4, f, 8, 2).coals(0, 11, 15, f); } },
    { x: 34, y: 38, w: 17, h: 16, n: 8, ms: 80, when: 'use', draw: function (px, f) { px.fire(1, 13, 15, 11, f, 8, 1).coals(1, 14, 15, f); } },
    /* the bellows beside the hearth */
    { x: 24, y: 54, w: 11, h: 12, n: 10, ms: 100, when: 'use', draw: function (px, f) { var h = [0, 0, 1, 2, 3, 4, 4, 3, 2, 1][f]; px.rect(1, 9, 8, 1, 'c').rect(1, 10, 8, 1, 'b'); for (var y = 8; y > 4 - h + 2; y--) px.rect(2, y, 6, 1, y % 2 ? 'W' : 'V'); px.rect(1, 6 - h, 8, 1, 'e').rect(1, 7 - h, 8, 1, 'c').rect(9, 8, 2, 1, '4').contour(); } },
    { x: 8, y: 44, w: 18, h: 20, n: 14, ms: 75, when: 'use', draw: function (px, f) { px.sparks(7, 13, f, { many: 12, wide: 5, high: 3, fall: 6 }); } },
    /* a horseshoe on the beam that swings in the draft */
    { x: 26, y: 33, w: 5, h: 6, n: 8, ms: 230, draw: function (px, f) { px.set(2, 0, 'I').stamp([1, 1, 1, 2, 2, 2, 1, 1][f] - 1, 1, ['3.4', '3.4', '4.5', '.4.']); } }
  ] });
})();
(function () {
  /* ==== shared helpers ==== */

  /* One piece of a picture on its own sheet, with its own snow and its own ink line, laid over what is already there.
     Things in front stay crisp against things behind them, and winter reaches every ledge, not only the topmost.
     That is why build() switches the paint box's own line and snow off. */
  function part(px, o, snow, draw) {
    var p = new G.Px(px.w, px.h);
    draw(p);
    if (snow && o.season === 3) p.snow(snow);
    px.blit(p.outline(), 0, 0);
  }
  function build(id, def) { G.defBuild(id, Object.assign({ line: false, snow: false }, def)); }

  var hash = G.hash;
  function kind(o) { return Math.min(3, Math.floor(o.v * 4)); }                 // four looks of each building, as the cache keeps them
  function tone(ramp, i) { return ramp[G.clamp(Math.round(i), 0, ramp.length - 1)]; }
  function mirror(rows) { return rows.map(function (r) { return r.split('').reverse().join(''); }); }
  function recolor(rows, map) { return rows.map(function (r) { return r.replace(/[^.]/g, function (c) { return map[c] || c; }); }); }

  /* ---- wood ---- */

  var LOG_END = ['.dd.', 'deec', 'decc', '.cb.'], CORD = ['EeE', 'eEd', 'EdE'];     // a small log end-on; cord wound round a crossing
  /* An upright timber, lit from the left, with a pale sawn top. */
  function post(p, x, y, w, h) {
    p.rect(x, y, w, h, 'c').rect(x, y, 1, h, 'd').rect(x + w - 1, y, 1, h, 'b').rect(x, y, w - 1, 1, 'E').set(x + w - 1, y, 'e');
  }
  /* A round timber lying across, its cut end to the left. */
  function pole(p, x, y, w) { p.rect(x, y, w, 1, 'e').rect(x, y + 1, w, 1, 'd').rect(x, y + 2, w, 1, 'b').stamp(x, y, ['EE', 'Ee', 'dd']); }

  /* ---- clay ---- */

  /* A round thing (dome, tower) from its half width in every row, lit from the top left. The slope of its outline tells how much
     each row faces the sky. ramp runs from dark to light. */
  function turned(p, cx, y, half, ramp) {
    for (var j = 0; j < half.length; j++) {
      var a = Math.max(0, j - 2), b = Math.min(half.length - 1, j + 2), up = Math.atan((half[b] - half[a]) / (b - a));
      for (var x = Math.ceil(cx - half[j]); x <= cx + half[j]; x++) {
        var s = G.clamp((x - cx) / (half[j] + 0.5), -1, 1);
        p.set(x, y + j, tone(ramp, (Math.cos(up) * (0.6 * Math.sqrt(1 - s * s) - 0.5 * s) + 0.62 * Math.sin(up)) * ramp.length - 0.5));
      }
    }
  }
  /* Half widths of a dome: from r0 at the top out to r over the first `round` rows, then straight down. */
  function domeRows(r0, r, round, rows) {
    for (var h = [], i = 0; i < rows; i++) h.push(r0 + (r - r0) * Math.pow(1 - Math.pow(1 - Math.min(1, (i + 0.7) / round), 2.3), 1 / 2.3));
    return h;
  }
  /* A faint seam where one coil of clay meets the next, sagging a little toward the viewer. */
  var DARKER = { S: 's', s: 't', t: 'b', b: 'a' };
  function seam(p, cx, y, half) {
    for (var x = Math.ceil(cx - half) + 1; x < cx + half; x++) {
      var s = (x - cx) / half, yy = y + Math.round(1.7 * Math.sqrt(1 - s * s)), c = DARKER[p.get(x, yy)];
      if (c && hash(x >> 1, y, y) < 0.62) p.set(x, yy, c);
    }
  }

  /* ---- stone and brick ---- */

  /* A field stone: light on its top left, dark at its bottom right, corners knocked off. */
  function rock(p, x, y, w, h) {
    p.rect(x + 1, y, w - 2, h, '3').rect(x, y + 1, w, h - 2, '3').rect(x + 1, y, w - 2, 1, '2').set(x, y + 1, '2');
    p.rect(x + 1, y + h - 1, w - 2, 1, '4').rect(x + w - 1, y + 1, 1, h - 2, '4');
  }
  /* Rubble masonry wrapped round a tower: courses of stones that narrow toward the sides, each with a light top edge. */
  function masonry(p, cx, y, half, course, seed) {
    for (var j = 0; j < half.length; j++) for (var x = Math.ceil(cx - half[j]); x <= cx + half[j]; x++) {
      var row = Math.floor(j / course), v = j % course, s = G.clamp((x - cx) / (half[j] + 0.5), -1, 1), joint = 1.75 / Math.max(3, half[j] * Math.sqrt(1 - s * s));
      var round = Math.asin(s) * 1.75 + (row % 2 ? 0.5 : 0) + hash(row, 1, seed) * 0.4 + 9, cell = Math.floor(round);
      if (v === course - 1 || round - cell < joint) p.set(x, y + j, s > 0.35 ? '5' : '4');
      else p.set(x, y + j, tone('54321', 2.35 - s * 1.35 + (hash(cell, row, seed) - 0.5) * 0.9 + (v ? 0 : 0.8)));
    }
  }
  /* Courses of brick in pale mortar, here and there a darker one, in shade at the right. */
  function bricks(p, x, y, w, h, seed) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var row = Math.floor(j / 3), a = i + (row & 1) * 2, shade = i > w - 5 ? 1 : 0;
      p.set(x + i, y + j, j % 3 === 2 || a % 5 === 4 ? 'dc'[shade] : 'tba'[(hash(Math.floor(a / 5), row, seed) < 0.24 ? 1 : 0) + shade]);
    }
  }

  /* ---- roofs and snow ---- */

  /* A cone of straw: strands run from the tip to the eaves, in layers whose ragged ends stick out and shade the layer below.
     In winter snow lies on every layer and only the ends show. */
  function thatch(p, cx, top, eave, wide, sag, layers, seed, winter) {
    var strands = Math.round(wide * 0.55);
    for (var y = top; y <= eave + sag; y++) for (var x = Math.floor(cx - wide - 1); x <= cx + wide + 1; x++) {
      var u = 0, t, k = 0, row = y - top + 1, i, s, h, d, light;
      for (i = 0; i < 7; i++) {                                                 // find how far round (u) and how far down (t) this pixel lies
        h = eave + sag * Math.sqrt(Math.max(0, 1 - u * u)) - top + 1; t = row / h;
        u = G.clamp((x - cx) / (wide * (t * 0.94 + 0.06 * ((t * layers) % 1.0001))), -1.3, 1.3);
      }
      if (Math.abs(u) > 1.02) continue;
      s = Math.round(u * strands);
      var end = function (k) { return k < 0 ? -9 : (k + 1) * h / layers - (hash(s, k, seed) < 0.45 ? 1 : 0); };
      while (k < layers && row > end(k)) k++;
      if (k === layers) continue;
      i = hash(s, k + 9, seed);
      light = (u < -0.25 ? 4 : u < 0.42 ? 3 : 2) + (i < 0.25 ? -1 : i > 0.7 ? 1 : 0) + (end(k) - row < 1 ? 1 : 0);
      if (k && row - end(k - 1) <= 1) light = u < -0.2 ? 2 : 1;
      d = end(k) - row - 1.6 - i * 1.6;
      p.set(x, y, winter && d > 0 ? (d < 1 || u > 0.55 ? 'O' : 'w') : tone('abcdeE', light));
    }
  }
  /* A slope of overlapping slates between a top edge (x0..x1 at y) and a longer bottom edge (x2..x3 at y2), under a pale ridge. */
  function slates(p, x0, x1, y, x2, x3, y2, seed) {
    for (var j = y; j <= y2; j++) {
      var t = (j - y) / (y2 - y), a = Math.round(x0 + (x2 - x0) * t), b = Math.round(x1 + (x3 - x1) * t), row = Math.floor((j - y) / 3), v = (j - y) % 3;
      for (var i = a; i <= b; i++) {
        var c = i + (row % 2 ? 2 : 0), light = 2.4 - (i - a) / (b - a) * 1.2 + (hash(Math.floor(c / 4), row, seed) - 0.5) * 1.3;
        p.set(i, j, j === y ? (i % 5 === 3 ? '4' : i < 22 ? '1' : '2') : c % 4 === 0 ? '5' : v === 2 ? '4' : tone('54321', light + v / 2));
      }
    }
  }
  /* Deep snow, down to an uneven edge with a cool line of shade along it. reach: how far below the very top it still settles. */
  function drift(p, deep, seed, reach) {
    var x, y, i, d, tops = [], high = p.h;
    for (x = 0; x < p.w; x++) { for (y = 0; y < p.h && p.get(x, y) === '.'; y++); tops.push(y); high = Math.min(high, y); }
    tops.forEach(function (top, x) {
      if (top >= p.h || top > high + (reach || 99)) return;
      d = Math.round(deep + deep * 0.36 * Math.sin(x * 0.45 + seed) * Math.cos(x * 0.19) + (hash(x >> 1, 0, seed) - 0.5) * 1.6);
      for (i = 0; i < d; i++) if (p.get(x, top + i) !== '.') p.set(x, top + i, i === d - 1 ? 'O' : 'w');
    });
  }

  /* ---- fire ---- */

  /* Is pixel (i, j) inside an opening w wide and h high with a round top? */
  function inArch(i, j, w, h) { var r = w / 2, dx = i + 0.5 - r, dy = r - j - 0.5; return i >= 0 && i < w && j < h && (dy <= 0 || dx * dx + dy * dy <= r * r + 0.3); }
  /* Flames that flicker column by column over four frames, palest at the heart. In an arch the rest of the opening is filled with dark. */
  function fire(p, x, y, w, h, high, frame, seed, arch) {
    for (var i = 0; i < w; i++) {
      var mid = 1 - Math.abs((i + 0.5) / w * 2 - 1), flick = 0.775 + 0.225 * Math.sin(i * 1.7 + seed + frame * Math.PI / 2), tall = 1.6 + high * (0.35 + 0.65 * mid) * flick;
      for (var j = 0; j < h; j++) {
        var up = h - 1 - j;
        if (arch ? !inArch(i, j, w, h) : up >= tall) continue;
        p.set(x + i, y + j, up >= tall ? 'a' : tone('ruvxX', (1 - up / tall) * 3.2 + mid * 1.9 - 0.8));
      }
    }
  }
  /* A round-topped mouth with fire in it and a ring of wedge stones about it. ramp: joint, shade, base, light. By night the inner edge
     of the ring catches the fire. */
  function mouth(p, o, x, y, w, h, high, seed, ramp) {
    var r = w / 2, legs = h - r, i, j, dx, dy, at, turn;
    fire(p, x, y, w, h, high, o.frame, seed, true);
    for (j = -2; j < h; j++) for (i = -2; i < w + 2; i++) {
      if (inArch(i, j, w, h) || !inArch(i + 2, j + 2, w + 4, h + 2)) continue;
      dx = i + 0.5 - r; dy = r - j - 0.5;
      if (dy > 0) { at = Math.atan2(dy, dx) / Math.PI * 7; turn = dx / r - dy / r * 0.8; }         // which wedge, and which way it faces
      else { at = 20 - dy / (legs / Math.max(1, Math.round(legs / 3))); turn = dx; }
      p.set(x + i, y + j, at % 1 < (dy > 0 ? 0.22 : 0.3) ? ramp[0] : turn < -0.55 ? ramp[3] : turn > 0.55 ? ramp[1] : ramp[2]);
      if (o.night && (inArch(i - 1, j, w, h) || inArch(i + 1, j, w, h) || inArch(i, j + 1, w, h))) p.set(x + i, y + j, j > h * 0.4 ? 'v' : 'u');
    }
  }

  /* ---- what gathers at the foot of things ---- */

  var TUFT = ['i..j.i', '.ihi.i', 'hhghhg'], DRY = { i: 'e', j: 'E', h: 'd', g: 'c' }, HEAP = ['..ww..', '.wwwO.', 'wwwwOO'];
  /* A tuft of grass: with a flower in spring, green in summer, straw in autumn, a little heap of snow in winter. It has no ink line,
     because it belongs to the ground. */
  function tuft(px, o, x, foot, flip) {
    var rows = o.season === 3 ? HEAP : o.season === 2 ? recolor(TUFT, DRY) : o.season ? TUFT : recolor(TUFT, { j: 'xCw'[x % 3] });
    px.stamp(x, foot - 2, flip ? mirror(rows) : rows);
  }

  /* ==== food ==== */

  /* Drying rack: two lashed posts, a pole across, fish hung by the tail and strips of meat, all in the wind. */
  var FISH = ['.oo.nm.', '.oOnnm.', '..onm..', '..onm..', '.1onnm.', '1Oonnmm', 'wOOonnm', 'wOoonnm', 'w1Oonnm', 'w1Oonm.', '.w1kom.', '.w1on..', '..1o...'];
  var STRIP = ['.E.', 'Srq', 'Srq', 'srp', 'Srq', 'srq', 'Srq', 'srp', 'srq', '.rq', '.q.'];
  build('drying_rack', { sw: 32, sh: 26, draw: function (px, o) {
    part(px, o, 1, function (p) { pole(p, 1, 4, 30); p.rect(9, 5, 4, 1, 'c').rect(18, 5, 3, 1, 'c').set(23, 5, 'c'); });
    part(px, o, 1, function (p) {
      post(p, 3, 1, 3, 24); post(p, 26, 2, 3, 23);
      p.stamp(3, 3, CORD).stamp(26, 3, CORD).stamp(3, 14, ['.b', '.b', '..', 'c.', 'c.']).stamp(26, 16, ['.b', '.b', '..', 'c.', 'c.']);
    });
    part(px, o, 1, function (p) { p.stamp(1, 21, ['.22..', '2333.', '33344', '.444.']).stamp(26, 21, ['..22.', '.2333', '33344', '.444.']); });
    part(px, o, 0, function (p) {                                               // hung one pixel apart, so the ink line falls between them
      if (kind(o) % 2) p.stamp(7, 6, STRIP).stamp(11, 7, FISH).stamp(19, 6, STRIP).stamp(23, 6, STRIP); else p.stamp(7, 7, FISH).stamp(15, 6, STRIP).stamp(19, 7, FISH);
    });
  } });

  /* Fish trap: a woven funnel staked down in the shallows, a tail wagging in its mouth. It brings its own patch of rippled water, so it
     also looks right on the last tile of the shore. */
  var RIPPLES = [[
    '.........OOO..........', '...OO..........oo.....', '..o................O..', '.O..................o.', 'O....................o',
    'o....................O', '.O..................O.', '...OO............oo...', '.....ooo......OOO.....', '.........OOoo.........'
  ], [
    '......OOO.............', '..oo..................', '.o..................o.', 'O....................O', 'o....................O',
    'O....................o', '.o..................o.', '..oo..............OO..', '....OOO.......ooo.....', '........oOOOo.........'
  ]];
  var TAIL = [
    ['OO......', 'oOO.....', '.ooO....', '..ooOoo.', '..oooooo', '..oonnnn', '.onn....', 'onn.....', 'nn......'],
    ['..OO....', '.ooO....', '.oooO...', '..ooOoo.', '..oooooo', '.oonnnnn', '.onn....', 'onn.....', '........']
  ];
  build('fish_trap', { sw: 22, sh: 16, frames: 2, draw: function (px, o) {
    var f = o.frame % 2;
    px.oval(10.5, 10, 10.5, 5, 'n').oval(12, 11.5, 7, 2.6, 'm').stamp(0, 5, RIPPLES[f]);
    part(px, o, 1, function (p) { post(p, 19, 2, 2, 11); });
    part(px, o, 0, function (p) {
      p.stamp(8, 3, ['..eEe.......', '.EaaEede....', 'EaaaaEdecee.', 'eaaaaecedecE', 'EaaaaEdecedE', 'eaaaaecedecb', 'EaaaaEdecbb.', '.eaaEcdbb...', '..eeeb......']);
    });
    part(px, o, 0, function (p) { p.stamp(2, 3, TAIL[f]); });
  } });

  /* Granary: a clay store on legs under deep thatch, its hatch open on golden grain. */
  build('granary', { sw: 32, sh: 44, draw: function (px, o) {
    var i, winter = o.season === 3;
    part(px, o, 0, function (p) {                                               // each leg stands under a flat stone no mouse can climb past
      p.rect(6, 35, 20, 6, 'k');
      [5, 23].forEach(function (x) {
        p.rect(x, 37, 4, 6, 'c').rect(x, 37, 1, 6, 'd').rect(x + 3, 37, 1, 6, 'b').rect(x + 1, 39, 1, 2, 'b');
        p.rect(x - 1, 35, 6, 2, '3').rect(x - 1, 35, 5, 1, '1').rect(x + 3, 35, 2, 1, '2').rect(x + 3, 36, 2, 1, '4');
      });
    });
    part(px, o, 0, function (p) { p.rect(3, 31, 26, 2, 'a'); [3, 8, 13, 19, 24].forEach(function (x) { p.stamp(x, 30, LOG_END); }); });
    part(px, o, 0, function (p) {
      p.rect(6, 19, 20, 11, 'c').rect(6, 19, 4, 11, 'd').rect(21, 19, 5, 11, 'b').set(6, 29, '.').set(25, 29, '.');
      p.rect(6, 20, 15, 1, 'b').rect(6, 21, 4, 1, 'c');                          // shade of the eaves
      p.rect(6, 26, 15, 1, 'q').rect(20, 26, 6, 1, 'p').stamp(6, 25, ['q.q.q.']).stamp(20, 25, ['.p.p.p']);   // a band of red ochre
      p.rect(8, 23, 2, 1, 'c').set(7, 28, 'c').set(23, 23, 'a').set(24, 28, 'a');
    });
    part(px, o, 0, function (p) {
      p.rect(12, 21, 8, 8, 'b').rect(13, 22, 6, 6, 'a').rect(12, 21, 8, 1, 'c').rect(12, 21, 1, 8, 'c').rect(12, 28, 8, 1, 'e').rect(18, 28, 2, 1, 'd');
      p.stamp(13, 24, ['..xx..', '.xXxv.', 'xXvxvu', 'vxvvut']);
    });
    part(px, o, 0, function (p) {
      p.rect(13, 30, 1, 13, 'd').rect(18, 30, 1, 13, 'c');
      for (i = 0; i < 4; i++) p.rect(13, 31 + i * 3, 6, 1, 'e');
    });
    part(px, o, 0, function (p) {
      thatch(p, 15.5, 3, 16, 14, 4, 3, 4 + kind(o), winter);
      p.stamp(13, 1, winter ? ['.wO.w.', '..wwO.', '.bbbb.', '.Eedc.'] : ['.Ee.e.', '..Eed.', '.bbbb.', '.Eedc.']);
    });
  } });

  /* Oven: a low clay dome on a stone bench, embers in its mouth, loaves cooling beside the wooden peel, firewood below. */
  build('oven', { sw: 32, sh: 28, frames: 4, lights: [[11, 15, 1.6]], smoke: [11, 1], draw: function (px, o) {
    part(px, o, 1, function (p) {
      p.rect(27, 9, 1, 8, 'd').rect(28, 9, 1, 8, 'b').stamp(25, 2, ['.EEEd.', 'eedddc', 'eedcdc', 'eedcdc', 'eedddc', 'dddddc', '.dccc.']);
    });
    part(px, o, 1, function (p) {
      p.rect(1, 19, 30, 8, '5');
      [[1, 19, 6, 4], [7, 19, 5, 3], [12, 19, 7, 4], [1, 23, 5, 4], [6, 22, 7, 5], [13, 23, 6, 4]].forEach(function (s) { rock(p, s[0], s[1], s[2], s[3]); });
      p.rect(19, 19, 10, 8, 'k').rect(29, 19, 1, 8, '4').set(29, 22, '5').rect(1, 17, 30, 2, '3').rect(1, 17, 27, 1, '2').rect(1, 17, 21, 1, '1');
      p.stamp(20, 23, LOG_END).stamp(25, 23, LOG_END).stamp(22, 19, LOG_END);
    });
    part(px, o, 2, function (p) {
      turned(p, 11, 3, domeRows(3, 10, 8, 15), 'bbccdde');
      p.stamp(5, 6, ['..EE', '.E..', 'E...']).set(17, 11, 'b').rect(18, 12, 1, 2, 'b');
      p.stamp(7, 5, ['...cc...', '..cbbc..', '.cbaabc.', 'cbaaaabc']);              // soot over the mouth
    });
    part(px, o, 0, function (p) { p.stamp(8, 1, [o.night ? 'eqqqqqc' : 'eaaaaac', 'eeddcbb', 'eeddcbb']); });
    part(px, o, 0, function (p) { mouth(p, o, 7, 9, 8, 9, 2.5, 2, 'abcd'); });
    part(px, o, 0, function (p) { p.stamp(24, 13, ['.uvvu.', 'uxXExt', 'uvxvut', '.uttt.']); });
    part(px, o, 0, function (p) { p.stamp(19, 13, ['.uvvu.', 'uxExvt', 'vEvEut', 'uuuutt', '.tttt.']); });
  } });

  /* Pen: a log fence round two sheep and a goat, with hay and a trough. Frame 1 is a nibble, a chew and a flick of the tail. */
  var SHEEP = [
    '.....wwwww......',
    '...wwwwwwwwE....',
    '..wwwEEwwwwwEE..',
    '..wwwwwwwEEwwE..',
    '..wEEwwwwwwwwEe.',
    '..wwwwEEwwEEwEe.',
    '..wwwwwwwwwwEEe.',
    '..EwEEwwEEwEEee.',
    '...EwwwEwwEEeed.',
    '....eEEeEEeedd..',
    '.....b..b.b..b..',
    '.....b..b.b..b..'
  ], FACE = ['..wwE..', '.eeddE.', 'eeedddc', 'ekeddcb', 'eeddc..', '.Cdd...'], GRAY_WOOL = { w: '2', E: '3', e: '3', d: '4' };
  var GOAT = [
    '.....eeee........',
    '....eddddde......',
    '...eed...dd......',
    '...edcb...d......',
    '..cebbbaa........',
    '.cekcbbbaa.......',
    '.Eecbbba.........',
    'EEebbbbb.........',
    '.eebbbbbbbbbbb...',
    '..E.cbbbbbEEEEe..',
    '..E.cbbbbEEEEEEe.',
    '....cbbbbEEEEEEd.',
    '....bbbbbbEEEEed.',
    '.....baabbeeeedd.',
    '.....ba.a...ed.d.',
    '.....ba.a...ed.d.',
    '.....aa.a...aa.a.'
  ];
  var HAY = ['.....xEe......', '...xExxeE.d...', '..ExdxEedexd..', '.xeExvdxevede.', 'exvdexedvdevdd', '.dvdcvdcddvcd.'];
  var TROUGH = ['.eeeeeeeeeeeee.', 'eonnnonnnnnonmd', 'edmnnnnonnnmmcb', '.dddccccccccbb.', '..cbbbbbbbbbb..'];
  function fencePost(p, x, y, h) { post(p, x, y, 4, h); p.stamp(x, y, ['eEEe', 'eeed']).rect(x + 1, y + 6, 1, 2, 'b'); }
  /* A stretch of fence: two rails of split logs, a little uneven from post to post, and the posts in front of them. */
  function fence(p, base, posts, seed) {
    for (var i = 0; i + 1 < posts.length; i++) [10, 4].forEach(function (up, k) {
      var y = base - up - (hash(i, k, seed) < 0.35 ? 1 : 0), n = i + k * 9;
      for (var x = posts[i]; x < posts[i + 1]; x++) {
        p.set(x, y, hash(x >> 2, n, seed) < 0.2 ? 'd' : 'e').set(x, y + 1, hash(x >> 2, n, seed + 2) < 0.3 ? 'c' : 'd').set(x, y + 2, 'b');
      }
    });
    posts.forEach(function (x) { fencePost(p, x, base - 12, 13); });
  }
  build('pen', { sw: 64, sh: 50, frames: 2, draw: function (px, o) {
    var f = o.frame % 2, POSTS = [2, 16, 30, 44, 58];
    function sheep(x, y, hx, hy, gray) {
      part(px, o, 0, function (p) { p.stamp(x, y, gray ? recolor(SHEEP, GRAY_WOOL) : SHEEP); });
      part(px, o, 0, function (p) { p.stamp(hx, hy, FACE); });
    }
    part(px, o, 1, function (p) { fence(p, 15, POSTS, 3); });
    [2, 58].forEach(function (x) { part(px, o, 1, function (p) { p.rect(x + 1, 16, 1, 20, 'd').rect(x + 2, 16, 1, 20, 'b'); fencePost(p, x, 20, 12); }); });
    sheep(9, 13, 8, 15);
    part(px, o, 0, function (p) {
      p.stamp(40, 13, GOAT);
      if (f) p.stamp(51, 18, ['.b.', '.bb', '.bb']).set(40, 20, '.').set(41, 21, 'E').set(42, 21, 'e'); else p.stamp(52, 18, ['..b', '.bb', 'bb.']);
    });
    sheep(22, 21, 20, 27 + f, kind(o) === 3);                                   // now and then a gray one
    part(px, o, 1, function (p) { p.stamp(8, 30, HAY); });
    part(px, o, 1, function (p) { p.stamp(41, 31, TROUGH); });
    part(px, o, 1, function (p) {
      fence(p, 48, POSTS, 6);
      p.line(34, 44, 42, 39, 'e').line(34, 45, 42, 40, 'c').line(34, 46, 43, 40, 'b');       // the brace marks the gate
    });
    tuft(px, o, 5 + kind(o), 49); tuft(px, o, 19, 49, true); tuft(px, o, 48 - kind(o), 49);
  } });

  /* Water channel: a ditch lined with field stones. Water comes out from under a slab on the left, passes a small wooden gate and spreads
     into a muddy hollow on the right. People step over it. */
  var SLAB = ['.111122.', '11222223', '12222233', '12224233', '12242333', '12222333', '12223333', '22233334', '33333344', '34443444', '34444445', '44444455', '.445555.'];
  var HOLLOW = [
    '....aaaaa...', '..aabbbbbaa.', '.abbbcbbbbba', '.bbbmmmmbbba', 'lllmmmmmmbba', 'mmmmnnnnnnba', 'nnnnnnnnnnba',
    'nnnnnnnnnnba', 'nnnnnnnnnnba', 'nnnnnnnnnbba', '.bnnnnnnnbba', '.bbnnnnnbbba', '.abbbcbbbba.', '..aaaaaaaa..'
  ];
  build('water_channel', { sw: 48, sh: 16, frames: 2, draw: function (px, o) {
    var k = kind(o), f = o.frame % 2, x, w, i, row, dash;
    part(px, o, 0, function (p) {
      p.rect(3, 2, 33, 12, '5').rect(6, 5, 30, 6, 'n').rect(6, 6, 30, 1, 'm').rect(6, 5, 30, 1, 'l').rect(8, 5, 2, 6, 'l').rect(10, 6, 1, 5, 'm');
      for (row = 0; row < 3; row++) for (i = 0; i < 5; i++) {                   // a glint every 8 pixels that slides on by 4: two frames make a steady flow
        dash = i * 8 + row * 3 + f * 4 + Math.round(hash(i, row, k) * 2) - 1; w = 2 + Math.floor(hash(i, row, k + 4) * 3);
        for (x = dash; x < dash + w; x++) if (x > 10 && x < 36) p.set(x, [7, 8, 10][row], row === 1 ? 'O' : 'o');
      }
      [1, 11].forEach(function (y) {
        for (x = 8, i = 0; x < 36; x += w + (i++ % 3 ? 0 : 1)) {
          w = 5 + Math.floor(hash(i, y, 12 + k) * 4); if (x + w > 32) w = 36 - x;
          rock(p, x, y, w, 4);
          if (o.season === 3) p.rect(x + 1, y, w - 2, 1, 'w').rect(x + 1, y + 1, w - 2, 1, 'O');
          else if (w > 5 && (x < 20 || x > 29) && hash(x, y, k) < 0.4) p.stamp(x + 1, y, ['ihi.', '.hhg', '..g.']);      // moss, clear of the gate
        }
      });
    });
    px.stamp(36, 1, HOLLOW);                                                    // mud has a soft edge, and no line may cross the water
    px.stamp(37, 7, f ? ['..OO....', '.....oo.', 'oo......', '....OO..'] : ['OO...o..', '...oo...', '......O.', '..oo....']);
    part(px, o, 2, function (p) { p.stamp(1, 1, SLAB); });
    tuft(px, o, 11 + k * 3, 15); tuft(px, o, 37, 15, true); tuft(px, o, 42, 3);
    part(px, o, 1, function (p) { post(p, 26, 1, 3, 4); post(p, 26, 10, 3, 4); });
    part(px, o, 1, function (p) { p.rect(27, 3, 1, 8, 'e').rect(28, 3, 1, 8, 'd').set(28, 5, 'c').rect(28, 8, 1, 2, 'c'); });
    px.stamp(30, 6, f ? ['w.', 'Ow', 'w.', 'OO'] : ['O.', 'wO', 'Ow', 'w.']);      // foam below the gate
  } });

  /* ==== craft ==== */

  /* Loom: upright, the cloth growing downward from the beam, the warp pulled straight by stones, dyed yarn in a basket beside it. */
  var CLOTH = [
    'dddddddddddddddccc',
    'EEEEEEEEEEEEEEEeed',
    'qrrrrrrrrrrrrqqqqp',
    'EEEEEEEEEEEEEEEeed',
    'EmEEEmEEEmEEEmEeed',
    'mxmEmxmEmxmEmxmeld',
    'EmEEEmEEEmEEEmEeed',
    'EEEEEEEEEEEEEEEeed',
    'qrrrrrrrrrrrrqqqqp',
    'EEEEEEEEEEEEEEEeed',
    'E.E.E.E.E.E.E.E.e.'
  ];
  var YARN = ['..rs.....', '.rrsqEe..', '.qrqEEeon', '.qqpeedno', 'EeEeEeEed', 'cedcedceb', 'edcedcedb', '.cbcbcbb.'];
  build('loom', { sw: 32, sh: 30, draw: function (px, o) {
    var i;
    part(px, o, 1, function (p) { [3, 26].forEach(function (x) { post(p, x, 1, 3, 28); p.rect(x + 1, 11, 1, 2, 'b').rect(x, 22, 1, 2, 'c'); }); });
    part(px, o, 0, function (p) {
      p.rect(7, 5, 18, 19, 'a');
      for (i = 0; i < 18; i += 2) p.rect(7 + i, 15, 1, 10, i < 12 ? 'e' : 'd');
      p.stamp(7, 5, CLOTH);
    });
    part(px, o, 1, function (p) { pole(p, 1, 3, 30); p.stamp(3, 3, CORD).stamp(26, 3, CORD); });
    part(px, o, 0, function (p) { p.rect(5, 18, 22, 1, 'e').rect(5, 19, 22, 1, 'c').set(5, 18, 'E'); });        // the bar that lifts every other thread
    part(px, o, 0, function (p) { for (i = 0; i < 4; i++) p.stamp(7 + i * 5, 23, ['.e.', '122', '123', '234', '.4.']); });
    part(px, o, 1, function (p) { p.stamp(kind(o) % 2 ? 1 : 22, 21, YARN); });
  } });

  /* Potter's wheel: a heavy turntable on an axle set in stone, wet with slip, a jar taking shape in the middle of it. */
  build('potters_wheel', { sw: 16, sh: 20, draw: function (px, o) {
    part(px, o, 0, function (p) { p.stamp(1, 15, ['..1222333344..', '.122233333444.', '.233333444455.', '..3344444555..']); });
    part(px, o, 0, function (p) { p.rect(6, 12, 4, 5, 'c').rect(6, 12, 1, 5, 'd').rect(9, 12, 1, 5, 'b'); });
    part(px, o, 0, function (p) {
      p.stamp(1, 7, ['...EEeeeeed...', '.Eeeeeeeeeeed.', 'Eeeettttttdedd', 'eeettttttttddd', 'ceeeettttddddb', '.ccceeeeddcbb.', '...ccccccbb...']);
    });
    part(px, o, 0, function (p) { p.stamp(4, 1, ['.sssttb.', 'saaaaatb', '.sstttb.', '.sSsttb.', 'sSSsttbb', 'sSstttbb', 'ssstttbb', '.ssttbb.', '..tttb..']); });
  } });

  /* Kiln: a beehive of coiled clay with a smoke hole on top, fire in its mouth, a finished jar and new bricks outside. */
  build('kiln', { sw: 32, sh: 40, frames: 4, lights: [[16, 33, 2.2]], smoke: [16, 2], draw: function (px, o) {
    var wide = domeRows(2.5, 13, 20, 31), swap = kind(o) % 2;
    part(px, o, 2, function (p) {
      turned(p, 15.5, 6, wide, 'bbttts');
      [10, 14, 18, 23, 28].forEach(function (y) { seam(p, 15.5, y, wide[y - 6]); });
      p.rect(9, 9, 3, 1, 'S').rect(7, 13, 3, 1, 'S').rect(6, 17, 2, 1, 'S');       // the shine of smoothed clay
      p.stamp(12, 21, ['..b..b..', '.bb.bbb.', 'bbbbbbbb', 'baaaabab', 'aaaaaaaa']);
    });
    part(px, o, 0, function (p) { p.stamp(12, 2, o.night ? ['sppppppt', 'sqqqqqbb', 'ssstttbb', 'ssstttbb'] : ['saaaaaat', 'saaaaabb', 'ssstttbb', 'ssstttbb']); });
    part(px, o, 1, function (p) { rock(p, 6, 34, 5, 4); rock(p, 21, 34, 5, 4); });
    part(px, o, 0, function (p) { mouth(p, o, 11, 28, 10, 11, 7, 1, '5432'); });
    part(px, o, 1, function (p) { p.stamp(swap ? 23 : 1, 30, ['..sttb..', '..baab..', '..sttb..', '.sstttb.', 'sSstttbb', 'EtEtEtEb', 'tEtEtEtb', '.stttbb.', '..tbbb..']); });
    part(px, o, 1, function (p) { p.stamp(swap ? 1 : 24, 33, ['..sssst', '..ttttb', 'sssbsst', 'tttbttb', 'tttbttb']); });
  } });

  /* Smelter: a stone shaft with a clay throat bound in cord, flame at the top, white heat below, bellows at its side, metal in a cup. */
  var TORCH = [
    ['....r.....', '....rr....', '.r.rur.r..', '.rrruurr..', '.ruruvur..', '.ruvvxvur.', '.uvxxxvur.', '.uvxXXxvu.', '.uvXXXxvu.'],
    ['.....r....', '..r..rr...', '..rr.rur..', '.r.rruur..', '.rrruvvur.', '.ruuvxvur.', '.uvvxxxvu.', '.uvxXXxvu.', '.uvxXXXvu.'],
    ['...r......', '...rr..r..', '..rurr.r..', '..ruur.rr.', '.ruvuurur.', '.ruvxvvur.', '.rvxxxxvu.', '.uvxXXxvu.', '.uvXXXxvu.'],
    ['......r...', '..r..rr...', '.rr..rur..', '.rur.uur..', '.ruurvvur.', '.ruvvxvur.', '.uvxxxvvr.', '.uvxXXxvu.', '.uvxXXXvu.']
  ];
  build('smelter', { sw: 32, sh: 46, frames: 4, lights: [[13, 39, 2.2], [13, 7, 1.6]], smoke: [13, 1], draw: function (px, o) {
    var i, a, b, wide = [];
    for (i = 0; i < 34; i++) wide.push(6 + 4.4 * Math.pow(i / 33, 1.2));
    part(px, o, 0, function (p) { p.rect(8, 11, 11, 3, 'a').stamp(8, 3, TORCH[o.frame % 4]); });       // drawn first, so it burns behind the rim
    part(px, o, 0, function (p) {                                               // no snow here, it is too hot
      masonry(p, 13, 25, wide.slice(14), 5, 5);
      turned(p, 13, 12, wide.slice(1, 14), 'bbttts');
      seam(p, 13, 14, wide[2]); seam(p, 13, 18, wide[6]);
      p.stamp(6, 11, ['s.............b', 'saaaaaaaaaaaaab', 'sssssttttttbbbb']).stamp(8, 14, ['b.bb.b.bb.b', '.....b..b..']);
      p.stamp(6, 21, ['EEEEeeeeeeddddd', 'bddbddbddbccbcc']);
      p.stamp(8, 28, o.night ? ['.....u.....', '.uu..v..uu.'] : ['.....t.....', '.tt..r..tt.']);      // heat showing in the joints over the mouth
    });
    part(px, o, 0, function (p) { mouth(p, o, 9, 34, 8, 9, 4, 3, '5432'); });
    part(px, o, 1, function (p) {
      p.rect(25, 37, 1, 7, 'd').rect(26, 37, 1, 7, 'c').rect(28, 37, 2, 7, 'b');
      for (i = 0; i < 11; i++) {                                                // bellows: two boards that open to the right, pleated hide between them
        a = Math.round(32.4 - i * 0.42); b = Math.round(32.8 + i * 0.42);
        p.rect(20 + i, a, 1, b - a + 1, 'tba'[i % 3]).set(20 + i, a, 'e').set(20 + i, a + 1, 'd').set(20 + i, b, 'c').set(20 + i, b + 1, 'b');
      }
      p.rect(19, 32, 2, 3, 't').rect(19, 32, 2, 1, 's').set(30, 27, 'e');
    });
    part(px, o, 0, function (p) { p.stamp(1, 38, ['.uxXv..', 'svXxvtb', 'stuuttb', 'sstttbb', '.stttb.', '..tbb..']); });
  } });

  /* ==== places that mark the time ==== */

  /* Standing stones: a gateway of three great slabs, others in a ring round it, flowers left on the flat one. */
  var CLIMB = ['.i....', '.hi...', 'ihh.i.', 'hghihi'], HANG = ['ihihhih', 'hhghhgh', '.hg.hg.', '..g....'];      // moss from below, moss from above
  /* A rough slab between a left and a right edge, each given as x positions spread evenly from its top to its foot. */
  function slab(p, y0, y1, left, right, seed) {
    function at(list, t) { var f = t * (list.length - 1), i = Math.min(list.length - 2, Math.floor(f)); return Math.round(list[i] + (list[i + 1] - list[i]) * (f - i)); }
    for (var y = y0; y <= y1; y++) {
      var a = at(left, (y - y0) / (y1 - y0)), w = at(right, (y - y0) / (y1 - y0)) - a, i, s;
      for (i = 0; i <= w; i++) { s = i / w + (hash((a + i) >> 1, y >> 1, seed) - 0.5) * 0.16; p.set(a + i, y, s < 0.2 ? '2' : s < 0.62 ? '3' : s < 0.86 ? '4' : '5'); }
      if (y < y0 + 2) p.rect(a, y, Math.round(w * 0.7), 1, y === y0 ? '1' : '2');
    }
  }
  build('standing_stones', { sw: 64, sh: 46, draw: function (px, o) {
    var winter = o.season === 3;
    function stone(x0, x1, foot, open, draw) {                                  // open: nothing above keeps the snow off
      part(px, o, 0, function (p) { draw(p); if (winter && open) drift(p, 3, x0, 5); });
      tuft(px, o, x0, foot); tuft(px, o, x1 - 5, foot, true);
    }
    stone(2, 13, 27, true, function (p) { slab(p, 9, 27, [6, 4, 4, 3], [9, 11, 11, 12], 1); p.line(9, 14, 7, 18, '4').stamp(3, 22, CLIMB); });
    stone(50, 62, 28, true, function (p) {
      slab(p, 7, 28, [54, 52, 52, 51], [58, 59, 61, 61], 2);
      p.line(55, 16, 57, 20, '5').set(54, 24, '4').stamp(53, 8, ['.ihih.', 'ihhghh', 'hg.hg.', '.g....']);
    });
    stone(16, 29, 33, false, function (p) {                                     // this one has a carved spiral
      slab(p, 9, 33, [19, 18, 18, 17], [27, 27, 28, 28], 3);
      p.stamp(20, 17, ['.444.', '4...4', '4.4.4', '4.44.', '.4...']).line(24, 27, 26, 30, '5');
    });
    stone(34, 47, 33, false, function (p) {
      slab(p, 9, 33, [37, 36, 36, 35], [44, 45, 45, 46], 4);
      p.line(40, 13, 39, 17, '4').line(39, 17, 41, 20, '4').stamp(41, 28, mirror(CLIMB));
    });
    part(px, o, 0, function (p) {                                               // the lintel
      [[19, 44], [17, 46], [16, 47], [16, 48], [16, 48], [16, 48], [16, 48], [16, 48], [17, 47], [19, 45]].forEach(function (r, j) {
        p.rect(r[0], j + 1, r[1] - r[0] + 1, 1, '1223333445'[j]);
        if (j > 2) p.set(r[0], j + 1, '2').rect(r[1] - 3, j + 1, 2, 1, '4').rect(r[1] - 1, j + 1, 2, 1, '5');
      });
      p.rect(17, 2, 16, 1, '1').line(32, 5, 34, 8, '4').rect(22, 6, 4, 1, '4').rect(40, 5, 2, 1, '4').rect(20, 8, 3, 1, '5').stamp(37, 1, HANG);
      if (winter) drift(p, 3, 1);
    });
    part(px, o, 1, function (p) {
      p.rect(25, 37, 15, 1, '2').rect(24, 38, 17, 2, '2').rect(26, 37, 9, 1, '1').rect(23, 40, 19, 2, '3').rect(37, 40, 5, 2, '4');
      p.rect(29, 41, 3, 1, '4').rect(23, 42, 19, 1, '4').rect(24, 43, 17, 1, '5');
    });
    if (!winter) part(px, o, 0, function (p) { p.stamp(28, 35, ['.C.x.A.', 'CXCxuxA', '.CgxgA.']); });
    stone(6, 18, 43, true, function (p) { slab(p, 24, 43, [10, 8, 8, 7], [14, 16, 17, 17], 5); p.line(12, 29, 11, 33, '4').rect(14, 35, 1, 2, '5').stamp(7, 38, CLIMB); });
    stone(46, 58, 43, true, function (p) { slab(p, 29, 43, [50, 48, 47, 47], [54, 56, 56, 57], 6); p.line(52, 34, 54, 37, '5'); });
  } });

  /* Lamp: state 0 a lantern hung from a wooden post, state 1 an electric street lamp. The light hangs in the same place in both. */
  build('lamp', { sw: 16, sh: 30, lights: [[11, 11, 3.2]], draw: function (px, o) {
    if (o.state) {
      part(px, o, 1, function (p) {
        p.rect(4, 6, 1, 20, '3').rect(5, 6, 1, 20, '5').rect(3, 11, 4, 1, '4').stamp(2, 23, ['..34..', '.2345.', '.2345.', '.2345.', '233445', '334455']);
        p.stamp(4, 1, ['..23334..', '.3445544.', '334...445', '34.....45', '34.....45']);
      });
      part(px, o, 1, function (p) { p.stamp(8, 6, ['..234..', '.23445.', '2334455']); });
      part(px, o, 0, function (p) { p.stamp(9, 9, o.night ? ['xXXXv', 'XXXXx', 'xXXxv', '.vxv.'] : ['OOoon', 'OOOon', 'oOoon', '.non.']); });
      return;
    }
    part(px, o, 1, function (p) {
      post(p, 3, 1, 3, 28);
      p.rect(6, 3, 8, 1, 'e').rect(6, 4, 8, 1, 'c').line(6, 9, 9, 5, 'c').line(6, 10, 10, 5, 'b').rect(4, 14, 1, 3, 'b').rect(3, 20, 1, 3, 'c');
    });
    part(px, o, 0, function (p) {
      p.stamp(8, 5, ['...4...', '..343..', '.33445.', '4333445', '4.....5', '4.....5', '4.....5', '4.....5', '3333445', '.44455.']);
      p.stamp(9, 9, o.night ? ['xXXxv', 'XXXXx', 'xXXxv', 'vxxvu'] : ['OooOn', 'OoxOn', 'oOvon', 'nnenm']);
    });
    part(px, o, 1, function (p) { p.stamp(1, 26, ['.22..', '2334.', '3344.']).stamp(6, 27, ['.23.', '3345']); });
  } });
})();
