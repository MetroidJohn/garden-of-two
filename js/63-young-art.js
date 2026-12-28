/* Garden of Two — what has only just come up, and what is old enough to lie down: seedlings, young trees and bushes in two or three sizes, an old trunk in the grass, a bee tree nobody
   lives in, the first beehive that people wove, and a swarm. Drawn with the same tools as js/63-nature-art.js (G._.plantKit), so that the young look like the old ones they will be.
   js/26-nature.js knows how far each of them has come; G._.nodeLook says which picture that is. */
(function () {
  'use strict';
  var K = G._.plantKit, H = G.hash, crown = K.crown, limbs = K.limbs, plant = K.plant; if (!K) return;
  var LEAF = { oak: [K.SPRING, K.SUMMER, [K.ORANGE, K.RED, K.GOLD, K.RUSSET]], hazel: [K.SPRING, 'fghhi', [K.GOLD, K.GOLD, K.ORANGE, K.GOLD]], appletree: [K.SPRING, K.SUMMER, [K.GOLD, K.ORANGE, K.GOLD, K.ORANGE]], figtree: [K.SPRING, K.SUMMER, [K.ORANGE, K.GOLD, K.ORANGE, K.GOLD]],
    rubbertree: [K.SPRING, K.SUMMER, [K.SUMMER, K.SPRING, K.SUMMER, K.SPRING]], berrybush: [K.SPRING, K.SUMMER, [K.ORANGE, K.RED, K.GOLD, K.ORANGE]] };
  function leaves(id, k, se) { var l = LEAF[id] || LEAF.berrybush; return se === 2 ? l[2][k] : l[Math.min(se, 1)]; }

  /* ================================================================ size 1: a stem and a few leaves */
  function seedling(id, tall) {
    return plant(11, 11, function (px, k, se) {
      var c = leaves(id, k, se), up = 9 - tall - (k & 1), lean = k > 1 ? 1 : 0, x = 5, i, side; px.line(x, 9, x + lean, up, 'c').set(x, 9, 'b');
      if (se === 3) { px.set(x + lean - 1, up + 2, 'c').set(x + lean + 1, up + 1, 'c').set(x + lean - 1, up + 1, 'w').rect(3, 9, 5, 1, 'w').set(4, 8, 'w'); }
      else {
        for (i = 0; i < 2 + (tall > 4 ? 1 : 0); i++) { side = (i + k) & 1 ? 1 : -1; px.rect(x + lean + (side < 0 ? -3 : 1), up + 1 + i * 2, 3, 1, c[2]).rect(x + lean + (side < 0 ? -2 : 1), up + i * 2, 2, 1, c[side < 0 ? 4 : 3]).set(x + lean + side, up + 2 + i * 2, c[1]); }
        px.set(x + lean, up - 1, c[4]).set(x + lean - 1, up - 1, c[3]).set(x + lean, up, c[3]);
      }
      px.outline();
    });
  }
  [['oak', 4], ['appletree', 4], ['figtree', 3], ['hazel', 4], ['rubbertree', 5], ['berrybush', 3]].forEach(function (a) { G.defNode('y1_' + a[0], seedling(a[0], a[1])); });
  G.defNode('y1_pine', plant(11, 13, function (px, k, se) {
    var c = ['ffghj', 'ffghi', 'ffghh', 'ffghh'][se], snow = se === 3, y, w, x; px.rect(5, 10, 1, 2, 'b');
    for (y = 1; y < 11; y++) { w = [0, 0, 1, 1, 2, 1, 2, 3, 2, 3, 4][y] - (k & 1 && y > 8 ? 1 : 0); for (x = -w; x <= w; x++) px.set(5 + x, y, x < 0 ? c[4 - (H(x, y, k) < 0.4 ? 1 : 0)] : x > w - 1 && w ? c[1] : c[3 - (y & 1)]); if (snow && w > 1 && y !== 5) px.rect(5 - w, y, w, 1, 'w'); }
    px.outline();
  }));

  /* ================================================================ sizes 2 and 3: thin trees with a crown of a few clumps */
  var MID = {
    oak: { w: 17, h: 21, stem: [[2, 1, [8, 19], [8, 13], [9, 9]]], tops: [[[8, 6, 4, 4], [5, 9, 3, 3], [12, 9, 3, 3], [8, 11, 4, 3]], [[9, 5, 4, 4], [6, 9, 4, 3], [12, 10, 3, 3]]], bare: [[1.8, 1, [8, 19], [8, 12], [6, 6]], [1, 1, [8, 13], [11, 8]], [1, 1, [8, 15], [4, 11]]] },
    appletree: { w: 17, h: 18, stem: [[2, 1, [8, 16], [7, 12], [8, 8]]], tops: [[[8, 5, 5, 3], [4, 8, 3, 3], [12, 8, 3, 3], [8, 9, 5, 3]], [[7, 5, 4, 3], [12, 6, 4, 3], [8, 9, 5, 3]]], bare: [[1.8, 1, [8, 16], [7, 11], [4, 6]], [1.4, 1, [7, 12], [10, 8], [12, 5]]] },
    figtree: { w: 19, h: 17, wood: '5432', stem: [[1.8, 1, [8, 15], [6, 11], [5, 7]], [1.8, 1, [10, 15], [12, 10], [13, 6]]], tops: [[[9, 5, 5, 4], [5, 8, 4, 3], [14, 8, 4, 3]], [[7, 5, 4, 4], [13, 6, 5, 4], [9, 9, 4, 2]]], bare: [[1.8, 1, [8, 15], [6, 10], [4, 5]], [1.8, 1, [10, 15], [12, 10], [15, 5]], [1.4, 1, [9, 14], [9, 6]]] },
    hazel: { w: 17, h: 18, stem: [[1.2, 1, [7, 16], [5, 11], [4, 8]], [1.2, 1, [8, 16], [8, 9]], [1.2, 1, [9, 16], [12, 11], [13, 8]]], tops: [[[8, 5, 4, 4], [4, 8, 3, 3], [12, 8, 3, 3]], [[6, 6, 4, 4], [11, 7, 4, 3]]], bare: [[1.2, 1, [7, 16], [5, 10], [3, 5]], [1.2, 1, [8, 16], [8, 9], [9, 4]], [1.2, 1, [9, 16], [12, 10], [14, 6]]] },
    rubbertree: { w: 13, h: 21, wood: '4321', stem: [[2, 1.4, [6, 19], [6, 8]]], tops: [[[6, 5, 4, 3], [4, 8, 3, 2], [9, 8, 3, 2]], [[5, 5, 4, 3], [8, 7, 3, 3]]], bare: null }
  };
  var TALL = {
    oak: { w: 25, h: 30, stem: [[3.2, 2, [12, 28], [12, 20], [12, 13]]], tops: [[[12, 8, 7, 5], [7, 12, 5, 4], [18, 12, 5, 4], [12, 15, 7, 4]], [[11, 7, 6, 5], [17, 10, 5, 5], [6, 13, 4, 4], [13, 15, 7, 4]]], bare: [[3, 1.4, [12, 28], [12, 18], [9, 8]], [1.8, 1, [12, 20], [17, 13], [19, 8]], [1.6, 1, [12, 22], [6, 16], [5, 12]]] },
    appletree: { w: 23, h: 25, stem: [[2.8, 1.6, [11, 23], [10, 17], [11, 12]]], tops: [[[11, 6, 6, 4], [6, 9, 5, 4], [17, 9, 5, 4], [11, 12, 7, 3]], [[9, 6, 6, 4], [16, 8, 5, 4], [6, 11, 4, 3], [13, 12, 6, 3]]], bare: [[2.6, 1, [11, 23], [10, 16], [6, 10], [4, 7]], [1.8, 1, [10, 17], [14, 11], [18, 7]], [1.4, 1, [11, 14], [11, 6]]] },
    figtree: { w: 25, h: 24, wood: '5432', stem: [[2.6, 1.2, [10, 22], [8, 16], [6, 10]], [2.6, 1.2, [14, 22], [16, 15], [18, 9]]], tops: [[[12, 6, 7, 5], [6, 10, 5, 4], [19, 10, 5, 4], [12, 12, 7, 3]], [[10, 6, 6, 5], [17, 7, 6, 5], [7, 11, 5, 4], [16, 12, 6, 3]]], bare: [[2.6, 1, [10, 22], [7, 15], [4, 8]], [2.6, 1, [14, 22], [17, 14], [20, 7]], [2, 1, [12, 21], [12, 12], [13, 6]]] },
    hazel: { w: 23, h: 24, stem: [[1.6, 1, [9, 22], [7, 15], [5, 10]], [1.6, 1, [11, 22], [11, 13], [11, 8]], [1.6, 1, [13, 22], [16, 15], [18, 10]]], tops: [[[11, 6, 6, 5], [6, 10, 4, 4], [17, 10, 4, 4], [11, 12, 6, 3]], [[9, 6, 5, 5], [15, 8, 5, 4], [6, 11, 4, 3], [13, 12, 5, 3]]], bare: [[1.6, 1, [9, 22], [6, 14], [3, 8]], [1.6, 1, [11, 22], [10, 13], [9, 5]], [1.6, 1, [13, 22], [15, 14], [16, 6]], [1.4, 1, [13, 21], [18, 16], [20, 11]]] },
    rubbertree: { w: 19, h: 30, wood: '4321', stem: [[3, 2, [9, 28], [9, 12]], [1.4, 1, [9, 14], [5, 9]], [1.4, 1, [9, 14], [13, 9]]], tops: [[[9, 5, 6, 4], [5, 8, 4, 3], [14, 8, 4, 3], [9, 10, 5, 3]], [[8, 5, 5, 4], [13, 7, 4, 4], [6, 10, 4, 3]]], bare: null }
  };
  function sapling(id, t, seed) {
    return plant(t.w, t.h, function (px, k, se, o) {
      var c = leaves(id, k, se), top = t.tops[k >> 1], mid = (t.w - 1) / 2, wood = t.wood || 'abcd', i;
      if (se === 3 && t.bare) { K.bare(px, k & 1 ? t.bare.map(function (l) { return l.slice(0, 2).concat(l.slice(2).map(function (p) { return [2 * mid - p[0], p[1]]; })); }) : t.bare, { wood: wood, twig: 3, floor: 3 }, seed + k); return; }
      limbs(px, t.stem, wood); crown(px, k & 1 ? K.mirror(top, mid) : top, { ramps: [c], seed: seed + k * 7, leaf: [4, 3], under: 1 }); px.outline();
      if (id === 'appletree' && se === 0 && t.w > 20) for (i = 0; i < 9; i++) { var x = 3 + Math.floor(H(i, k, 5) * (t.w - 6)), y = 3 + Math.floor(H(i, k, 6) * 11); if (/[f-j]/.test(px.get(x, y)) && /[f-j]/.test(px.get(x + 1, y))) px.set(x, y, 'w').set(x + 1, y, 'B'); }
      if (se === 3) px.snow(1);
    });
  }
  Object.keys(MID).forEach(function (id, i) { G.defNode('y2_' + id, sapling(id, MID[id], 21 + i * 5)); G.defNode('y3_' + id, sapling(id, TALL[id], 43 + i * 5)); });
  function fir(w, h, skirts, foot) { return plant(w, h, function (px, k, se) { px.rect((w >> 1) - (foot > 1 ? 1 : 0), h - 5, foot, 4, 'b').rect((w >> 1) - (foot > 1 ? 1 : 0), h - 5, 1, 4, 'c'); K.needles(px, skirts[k & 1], ['ffghj', 'ffghi', 'ffghh', 'ffghh'][se], se === 3, k * 5 + 4); px.outline(); }); }
  G.defNode('y2_pine', fir(15, 21, [[[7, 9, 16, 5], [7, 2, 11, 4]], [[7, 11, 16, 5], [7, 7, 12, 4], [7, 2, 8, 2]]], 1));
  G.defNode('y3_pine', fir(19, 30, [[[9, 17, 25, 7], [9, 10, 19, 6], [9, 2, 12, 4]], [[9, 19, 25, 7], [9, 14, 20, 6], [9, 8, 15, 4], [9, 2, 9, 2]]], 2));
  G.defNode('y2_berrybush', plant(16, 14, function (px, k, se) {
    var shape = k > 1 ? [[7, 5, 5, 4], [11, 8, 3, 3], [5, 9, 4, 3], [9, 10, 5, 2]] : [[8, 5, 5, 4], [4, 8, 3, 3], [12, 8, 3, 3], [8, 10, 5, 2]];
    if (se === 3) { K.bare(px, [[1.4, 1, [7, 12], [4, 8], [3, 5]], [1.4, 1, [8, 12], [8, 7], [9, 3]], [1.4, 1, [9, 12], [12, 8]]], { wood: 'abcd', twig: 3, floor: 3 }, 5 + k); K.snowfoot(px, 4, 11, 13); return; }
    crown(px, k & 1 ? K.mirror(shape, 7.5) : shape, { ramps: [leaves('berrybush', k, se)], seed: 9 + k * 7, leaf: [3, 3], under: 1 }); px.outline();
    if (se === 0) px.set(6, 5, 'w').set(10, 7, 'w').set(4, 9, 'w');
  }));

  /* ================================================================ low plants: a few blades, a rosette, two little hats */
  var BLADE = ['ghij', 'ghij', 'cvxXh', 'bcde'];
  function low(id, w, h, draw) { [1, 2].forEach(function (size) { G.defNode('y' + size + '_' + id, plant(w, h, function (px, k, se, o) { draw(px, k, se, size); if (se === 3) K.snowfoot(px, 3, w - 4, h - 1); }, true)); }); }
  function blades(cols, list) { return function (px, k, se, size) { var l = list.slice(0, size > 1 ? list.length : 3); K.tuft(px, k & 1 ? l.map(function (b) { return b.map(function (n, i) { return i & 1 ? n : 13 - n; }); }) : l, (cols || BLADE)[se], size > 1 ? 0.8 : 0.55); K.soften(px, 'ggbb'[se]); }; }
  low('tallgrass', 14, 11, blades(null, [[6, 9, 4, 5, 3, 2], [8, 9, 9, 5, 11, 2], [7, 10, 7, 5, 7, 1], [5, 9, 3, 7, 1, 6], [9, 9, 11, 7, 12, 6]]));
  low('wildgrain', 14, 11, blades(['ghij', 'ghix', 'cvxX', 'bcde'], [[6, 9, 5, 5, 5, 2], [8, 9, 9, 5, 9, 1], [7, 10, 7, 6, 7, 3], [4, 9, 3, 6, 2, 3], [10, 9, 11, 6, 11, 3]]));
  low('flaxpatch', 14, 11, blades(['FghH', 'FghH', 'cvxX', 'bcde'], [[5, 9, 5, 5, 4, 2], [7, 9, 7, 5, 8, 1], [9, 9, 9, 6, 10, 2], [3, 9, 3, 7, 2, 4]]));
  low('reeds', 14, 14, blades(['fghi', 'fghi', 'bcvx', 'bcde'], [[5, 12, 5, 6, 4, 2], [8, 12, 8, 6, 9, 1], [6, 12, 7, 7, 7, 4], [10, 12, 11, 7, 12, 4], [3, 12, 2, 8, 1, 5]]));
  function rosette(bud) { return function (px, k, se, size) { var c = ['ghij', 'ghhi', 'tuvx', 'bccd'][se], n = size > 1 ? 7 : 4, i, a, x, y; for (i = 0; i < n; i++) { a = (i / n + H(k, i, 3) * 0.08) * 6.28; x = 6 + Math.cos(a) * (size + 1.6); y = 7 + Math.sin(a) * (size * 0.7 + 0.6); px.line(6, 7, x, y, c[y > 7 ? 2 : 1]).set(Math.round(x), Math.round(y), c[y > 7 ? 3 : 2]); } px.set(6, 7, c[0]); if (size > 1 && se < 2 && bud) { px.line(6, 6, 6, 3, 'h').set(6, 2, bud[k % bud.length]).set(5, 3, bud[k % bud.length]); if (k > 1) px.line(9, 6, 9, 4, 'h').set(9, 3, bud[(k + 1) % bud.length]); } K.soften(px, 'ggbb'[se]); }; }
  low('flowers', 13, 11, rosette('CxAr')); low('herbs', 13, 11, rosette('AwBz')); low('rootpatch', 13, 11, rosette(null));
  low('mushrooms', 12, 9, function (px, k, se, size) { var c = ['rqS', 'dce', 'vue', 'dcE'][k]; px.rect(4, 5, 2, 3, 'e').rect(3, 4, 4, 1, c[0]).rect(4, 3, 2, 1, c[2]).set(6, 4, c[1]); if (size > 1) px.rect(8, 6, 1, 2, 'E').rect(7, 5, 3, 1, c[0]).set(9, 5, c[1]).set(8, 5, c[2]); K.soften(px, 'gb'[k & 1]); });

  /* ================================================================ an old tree that has lain down */
  function lying(px, k, se, o) {
    var wood = o.pine ? 'abcc' : 'abcd', x, y, i, n; K.limb(px, [o.pine ? 5 : 7.4, o.pine ? 3 : 4.4, [13, 12], [24, 13], [37, 11]], wood);
    if (!o.pine) K.limb(px, [2.4, 1, [25, 11], [29, 6], [33, 3]], wood); K.limb(px, [1.8, 1, [31, 12], [36, 15], [39, 16]], wood);
    px.oval(9, 10, 3.6, 6.4, 'a').oval(8.6, 10, 2.6, 5, 'b'); for (i = 0; i < 9; i++) { n = i / 9 * 6.283 + H(i, k, 2) * 0.5; x = 9 + Math.cos(n) * (4.6 + H(i, k, 3) * 2.6); y = 10 + Math.sin(n) * (6.4 + H(i, k, 4) * 1.8); px.line(9, 10, x, y, i % 3 ? 'c' : 'b').set(Math.round(x), Math.round(y), i & 1 ? 'd' : 'c'); }          // the roots, with earth in them
    px.set(8, 8, 'd').set(9, 12, 'a').set(7, 11, 'c').set(10, 9, 'c');
    for (x = 15; x < 36; x++) { for (y = 4; y < 15 && !/[a-e]/.test(px.get(x, y)); y++); n = H(x >> 1, k, 7); if (n < 0.62 && y < 14) { px.set(x, y, se === 2 && n < 0.2 ? 'v' : n < 0.3 ? 'i' : 'h'); if (n < 0.34) px.set(x, y + 1, 'g'); } }                  // moss
    if (se === 3) K.drift(px, k, 17); px.outline();
    if (se < 3) [[17, 8], [23, 10], [29, 9]].forEach(function (m, i) { if (H(i, k, 8) < 0.75) px.stamp(m[0], m[1], [['.rr.', 'rwrq', '.EE.'], ['.dd.', 'dEdc', '.ee.'], ['.xv.', 'xXvu', '.EE.']][(i + k) % 3]); });
  }
  G.defNode('down_oak', plant(42, 19, function (px, k, se) { lying(px, k, se, {}); })); G.defNode('down_pine', plant(42, 19, function (px, k, se) { lying(px, k, se, { pine: true }); }));

  /* ================================================================ a hollow tree without its bees */
  G.defNode('hive_empty', plant(36, 37, function (px, k, se, o) { G.art.nodes.hive.draw(px, Object.assign({}, o, { full: 0, still: true })); }));

  /* Which picture stands for a plant right now. */
  G._.nodeLook = function (n) {
    var y; if (n.down) return n.k === 'pine' ? 'down_pine' : 'down_oak'; if (n.k === 'hive') return n.bees !== undefined && n.bees < 1 && !n.cut ? 'hive_empty' : 'hive';
    if (!n.young || n.cut || !G.youngSize) return n.k; y = 'y' + G.youngSize(n) + '_' + n.k; return G.art.nodes[y] ? y : G.art.nodes['y2_' + n.k] ? 'y2_' + n.k : n.k;
  };

  /* ================================================================ the basket that bees live in: coils of straw, one small hole, a stool to keep it out of the wet */
  G.defBuild('skep', {
    sw: 18, sh: 21, snow: false, draw: function (px, o) {
      var wide = [3, 5, 6, 7, 7, 8, 8, 8, 8, 8, 8, 8], y, x, w, u, c; px.rect(2, 17, 14, 2, 'd').rect(2, 17, 14, 1, 'e').rect(3, 19, 2, 1, 'c').rect(13, 19, 2, 1, 'b');
      for (y = 0; y < 13; y++) { w = wide[Math.min(11, y)]; for (x = -w; x < w; x++) { u = (x + 0.5) / w; c = u < -0.55 ? 'E' : u < 0.1 ? 'e' : u < 0.62 ? 'd' : 'c'; if (y % 3 === 2) c = u < -0.4 ? 'd' : u < 0.5 ? 'c' : 'b'; else if (H(x >> 1, y, 4) < 0.12) c = c === 'E' ? 'e' : 'd'; px.set(9 + x, 4 + y, c); } }
      px.rect(8, 2, 2, 2, 'd').set(8, 2, 'E').rect(6, 13, 4, 3, 'k').set(6, 13, 'b').set(9, 13, 'b').rect(5, 16, 6, 1, 'c');
      if (o.season === 3) px.rect(6, 3, 5, 1, 'w').rect(5, 4, 5, 1, 'w').rect(4, 5, 3, 1, 'w').rect(2, 17, 14, 1, 'w');
    }
  });
  /* A swarm: thousands of them in one dark drop, hanging from a bough. frame: they never keep still. */
  G._.swarmPic = function (frame) {
    var px = new G.Px(13, 18), y, w, x, n, W = [2, 3, 4, 5, 5, 5, 5, 4, 4, 3, 3, 2, 1, 1]; px.rect(4, 0, 5, 1, 'b');
    for (y = 0; y < 14; y++) { w = W[y] + (H(y, frame, 1) < 0.3 ? 1 : 0); for (x = -w; x <= w; x++) { n = H(x + 9, y, 40 + frame) + (x < 0 ? 0.12 : -0.08); px.set(6 + x, y + 1, n > 0.9 ? 'x' : n > 0.72 ? 'v' : n > 0.5 ? 'c' : n > 0.24 ? 'b' : 'a'); } }
    for (n = 0; n < 5; n++) px.set(Math.floor(H(n, frame, 6) * 13), Math.floor(H(n, frame, 7) * 18), 'v'); return px;
  };

  /* ================================================================ signs */
  G.defIcon('skep', [
    '................', '.......dE.......', '.....EEeedd.....', '....EEeeeddc....', '....dddccccb....', '...EEeeeeeddc...', '..EEeeeeeeeddc..', '..ddddddccccbb..',
    '..EEeeeeeeeddc..', '.EEeeekkkeedddc.', '.dddddkkkkcccbb.', '.EEeeekkkkedddc.', '.cddddddddddddb.', '.eeeeeeeeeeeeed.', '..cc........bb..', '................']);
  G.defIcon('ui_bee', [
    '................', '................', '.....OO..OO.....', '....OwwOOwwO....', '....OwwwOwwO....', '.....OwwwwO.....', '....vvkkvvkk....', '...xvvkkvvkkv...',
    '..kxxvkkvvkkvv..', '..kkxvkkvvkkvvk.', '..kkvvkkvvkkvv..', '...uvvkkvvkku...', '....uuaauuaa....', '.....a.a.a......', '................', '................']);
  G.defIcon('ui_sprout', [
    '................', '................', '..ii.......jj...', '.jiii.....jjii..', '.jjiih...jjiih..', '..ihhh..jiihh...', '...hhhh.ihhg....', '....ghhghgg.....',
    '......ghg.......', '.......h........', '.......h........', '.......g........', '....ddchcdd.....', '..ddcccgcccbb...', '..cbbbbbbbbba...', '................']);
})();
