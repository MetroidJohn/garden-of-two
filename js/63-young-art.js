/* Garden of Two — what has only just come up, and what is old enough to lie down: seedlings, young trees and bushes in two or three sizes, an old trunk in the grass, a bee tree nobody
   lives in, the first beehive that people wove, and a swarm. Drawn with the same tools as js/63-nature-art.js (G._.plantKit), so that the young look like the old ones they will be.
   js/26-nature.js knows how far each of them has come; G._.nodeLook says which picture that is. */
(function () {
  'use strict';
  const K = G._.plantKit, B = G._.brush, hash = G.hash, rows = B.rows, clamp = B.clamp, TAU = B.TAU; if (!K) return;
  const { plant, blade, leaf, foot, turf, heap, wood, leaning, tree, whiten, rim } = K, define = (id, w, h, draw, more) => G.defNode(id, plant(w, h, draw, more));

  /* ================================================================ size 1: a stem and a few leaves, each kind with its own */
  /* pairs: [height on the stem, direction in turns, long, wide], the lowest first. t: by season [shade, half, half, rib]; in autumn by look */
  const GREEN = ['ghhj', 'fghL'], SEED = {
    oak: { high: 9, pairs: [[4, -0.46, 6, 3.4], [4, -0.04, 6, 3.4], [7, -0.38, 6, 3.6], [7, -0.12, 6, 3.6], [9, -0.27, 5, 3.4]], autumn: ['VWtv', 'pqtv', 'bcdx', 'VWtJ'], wood: 'c' },
    appletree: { high: 9, pairs: [[3, -0.44, 5, 3], [4, -0.05, 5, 3], [6, -0.4, 5, 3], [7, -0.1, 5, 3], [9, -0.32, 5, 3], [9, -0.18, 5, 3]], autumn: ['bcvx', 'hiLx', 'bcvx', 'VWtv'], wood: 'c' },
    figtree: { high: 8, pairs: [[4, -0.47, 7, 5], [5, -0.03, 7, 5], [8, -0.32, 7, 5], [7, -0.16, 6, 5]], autumn: ['hidx', 'bcvx', 'VWtv', 'hiLx'], wood: '4' },
    hazel: { high: 8, stems: 2, pairs: [[4, -0.45, 5, 4.6], [5, -0.06, 5, 4.6], [7, -0.35, 5, 4.6], [8, -0.17, 5, 4.6]], autumn: ['bcvx', 'hiLx', 'cvxX', 'bcvx'], wood: 'c' },
    rubbertree: { high: 11, pairs: [[6, -0.45, 7, 3], [7, -0.05, 7, 3], [9, -0.38, 7, 3], [10, -0.12, 7, 3], [11, -0.25, 6, 3]], autumn: ['fghL', 'fghL', 'fghL', 'fghL'], wood: '3', evergreen: true },
    berrybush: { high: 6, stems: 3, pairs: [[3, -0.45, 4, 3.4], [3, -0.05, 4, 3.4], [6, -0.36, 4, 3.4], [6, -0.14, 4, 3.4], [7, -0.25, 4, 3.4]], autumn: ['bcvx', 'pqus', 'VWtv', 'hiLx'], wood: 'c' },
    cottonbush: { high: 7, pairs: [[3, -0.46, 5, 4], [3, -0.04, 5, 4], [6, -0.36, 5, 4], [6, -0.14, 5, 4], [7, -0.25, 4, 3.4]], autumn: ['VWtJ', 'VWtJ', 'hiLx', 'VWtJ'], wood: 'c' },
    coffeebush: { high: 8, pairs: [[3, -0.45, 6, 3], [3, -0.05, 6, 3], [6, -0.41, 6, 3], [6, -0.09, 6, 3], [8, -0.25, 5, 3]], autumn: ['fghL', 'fghL', 'fghL', 'fghL'], wood: 'c', evergreen: true },
    spicevine: { high: 11, pole: true, pairs: [[2, -0.46, 5, 4.4], [4, -0.04, 5, 4.4], [6, -0.44, 5, 4.4], [8, -0.08, 5, 4.4], [10, -0.4, 5, 4.4]], autumn: ['fgMe', 'fgMe', 'fgMe', 'fgMe'], wood: 'h', evergreen: true }
  };
  Object.keys(SEED).forEach(id => { const s = SEED[id]; define('y1_' + id, 20, 20, (px, k, se, o, w) => {
    const x = 9, y = 17, bare = se === 3 && !s.evergreen, by = [0, 0.7, 1.5, 2.3][w], lean = (k === 1 ? -1.2 : k === 3 ? 1.4 : 0), high = s.high + (k & 1), t = se === 2 ? s.autumn[k] : se === 3 ? 'ghOw' : GREEN[se]; if (s.pole) wood(px, [[1.6, 1.4, [x + 1.4, y + 1], [x + 1.6, 3]]], 'abcdd', k);
    foot(px, x + 0.5, y + 1, 5, se, k); const stem = blade(px, x, y, lean, high, 1, s.wood + s.wood + s.wood + s.wood, { by }); for (let i = 1; i < (s.stems || 1); i++) blade(px, x + (i & 1 ? 1 : -1), y, i & 1 ? 3 : -3, high - 2, 1, s.wood + s.wood + s.wood + s.wood, { by });
    s.pairs.forEach(([h, turn, long, wide], i) => { const u = stem[2](Math.min(h, high)) + (s.stems && i < 4 ? (i & 1 ? 1.5 : -1.5) : 0), v = y - h, a = turn * TAU + (hash(i, k, 7) - 0.5) * 0.3 + w * 0.07 * (Math.cos(turn * TAU) > 0 ? 1 : -1); if (bare) { px.set(Math.round(u + Math.sign(Math.cos(a)) * 1), v - 1, s.wood).set(Math.round(u + Math.sign(Math.cos(a)) * 2), v - 2, s.wood); if (i & 1) px.set(Math.round(u + Math.sign(Math.cos(a)) * 2), v - 3, 'w'); return; } leaf(px, u, v, a, long * (0.88 + 0.2 * hash(i, k, 8)), wide, t); });
    if (se < 3 && (k & 1)) turf(px, [[x + 5, y + 1, 1]], se); if (se === 3) heap(px, x - 5, x + 5, y + 1, 1.6);
  }); });
  define('y1_pine', 16, 20, (px, k, se, o, w) => { const x = 7, y = 17; wood(px, [[1.6, 1.4, [x, y + 0.6], [x, y - 5]]], 'aVWtJ', k); K.boughs(px, x, y, [[[1, 5.4, 5], [4.5, 4.2, 5], [8, 2.6, 5]], [[1.5, 4.6, 5], [5.5, 3.4, 5], [9, 2, 5]], [[1, 5.6, 5], [5, 3.8, 6]], [[1, 5, 5], [4.5, 3.4, 4.5], [7.5, 2, 4.5]]][k], k, se, w, leaning(w, y, 14, 1.4)); if (se === 3) heap(px, 3, 12, y + 1, 1.2); else turf(px, [[k & 1 ? 12 : 4, y + 1, 1]], se); });

  /* ================================================================ sizes 2 and 3: thin trees with a crown of a few clumps, bare in winter like the old ones */
  const CROWN2 = [[11.5, 9.5, 6.5, 5.4, -0.32], [9, 6.6, 4.6, 3.8, 0.06], [14.5, 7.2, 4.4, 3.8, 0.02], [7, 11, 3.6, 3.2, 0.02], [16, 11.6, 3.8, 3.2, -0.07], [11.5, 11.6, 4.4, 3, 0]], CROWN3 = [[16, 14, 10.5, 8.2, -0.35], [12, 7.4, 6, 4.6, 0.06], [20.5, 7.6, 5.8, 4.4, 0.03], [7.2, 13, 4.6, 4.4, 0.04], [25.4, 13.4, 4.4, 4.4, -0.06], [16, 12.6, 6, 4.2, 0.04], [10.6, 18, 5.4, 3.8, 0], [22.4, 18.2, 5.2, 3.8, -0.06], [16.4, 19.6, 5.6, 3.6, -0.02]];
  const EVEN = [0.98, 0.93, 1, 0.96], HIGH = [0.98, 1, 0.92, 0.96], wider = (l, mid, f, dy) => l.map(b => [mid + (b[0] - mid) * f, b[1] + dy, b[2] * f, b[3], b[4]]);
  const one2 = [[1.8, 1.2, [11.5, 25.4], [11, 18], [11.6, 10]]], one3 = [[1.6, 1, [15, 33], [12.6, 34.6]], [1.6, 1, [17, 33], [19.8, 34.6]], [3, 1.8, [16, 34.4], [15.4, 27], [16.2, 18]], [1.8, 1.2, [15.6, 25], [11.6, 19], [9, 15]], [1.8, 1.2, [16, 24], [21, 18], [23, 14]]];
  const many2 = [[1.5, 1.2, [10, 25], [7.6, 18], [6, 12]], [1.5, 1.2, [11.5, 25.4], [11.5, 17], [11.5, 10]], [1.5, 1.2, [13, 25], [15.6, 18], [17, 12]]], many3 = [[1.8, 1.3, [13, 34], [9, 26], [7, 17]], [1.8, 1.3, [15, 34.4], [13.4, 26], [12.6, 16]], [1.8, 1.3, [17, 34.4], [18.6, 26], [20, 16]], [1.8, 1.3, [19, 34], [23, 26], [25.4, 17]]];
  const twigs2 = [[1.2, 1, [11.4, 17], [7.6, 11], [7, 7]], [1.2, 1, [11.4, 15], [15.4, 10], [16, 6]]], twigs3 = [[1.6, 1, [16, 20], [15, 12], [16, 6]], [1.4, 1, [10, 17], [7, 12], [8, 8]], [1.4, 1, [22, 16], [25, 11], [23, 7]]];
  const LOOKS = { oak: { leaf: 'oak', of: { ramps: ['ghiij', 'fghij', K.OAK.autumn] } }, appletree: { leaf: 'round', of: K.APPLE }, figtree: { leaf: 'lobed', of: K.FIG, many: true, wide: 1.02 }, hazel: { leaf: 'broad', of: K.HAZEL, many: true }, rubbertree: { leaf: 'long', of: K.RUBBER, wide: 0.86, up: 4 } };
  Object.keys(LOOKS).forEach((id, n) => {
    const q = LOOKS[id], T = q.of, up = q.up || 0, raised = (l, base) => l.map(p => p.map((v, i) => i < 2 ? v : [v[0], v[1] > base - 3 ? v[1] + up : v[1] + up * 0.4])), common = { seed: 40 + n * 6, leaf: q.leaf, tones: T.tones || 'abcde', twig: T.twig || ['b', 'T', 'Z', 'c'], evergreen: T.evergreen, ramps: T.ramps, flat: EVEN, tall: HIGH, many: q.many };
    const two = Object.assign({}, common, { base: 25 + up, heap: 6, mid: 11.5, high: 22, trunk: raised(q.many ? many2 : one2, 25), boughs: raised(twigs2, 25), crown: wider(CROWN2, 11.5, (q.wide || 1) * 0.97, 1), round: [11.5, 9, 10, 8], eaves: [13, 17], sway: 1.2, bare: { long: 5, each: 6, deep: 1, line: false } });
    const three = Object.assign({}, common, { base: 34 + up, heap: 8, mid: 16, high: 30, trunk: raised(q.many ? many3 : one3, 34), boughs: raised(twigs3, 34), crown: wider(CROWN3, 16, (q.wide || 1) * 0.95, 0.6), round: [16, 13, 14.5, 11.5], eaves: [20, 24], sway: 1.5, nook: q.many ? [16, 21, 7, 4] : null, bare: { long: 6, each: 7, deep: 1 } });
    [[2, two, 24, 28 + up], [3, three, 34, 37 + up]].forEach(([size, S, W, H]) => define('y' + size + '_' + id, W, H, (px, k, se, o, w) => {
      const t = tree(px, k, se, w, S), y = S.base; if (id === 'appletree' && se === 0) t.spots(size * 3, 3.4, 0.8).forEach(([x, v], i) => px.stamp(Math.round(x + t.lean(v)), v, i % 2 ? ['w', 'B'] : ['wB'])); if (id === 'rubbertree') px.set(S.mid, y - 8, '4').set(S.mid, y - 13, '4');
      if (se < 3) { turf(px, size > 2 ? [[S.mid - 6, y + 1, 1], [S.mid + 6, y + 1, 1]] : [[k & 1 ? 7 : 16, y + 1, 1]], se); if (se === 2 && !S.evergreen) K.litter(px, S.mid, y, size * 4, size * 2, 'vuxt', k, w); } else if (S.evergreen) heap(px, S.mid - size * 3, S.mid + size * 3, y + 1, 1.8);
    }));
  });
  const FIR = { 2: { x: 10, y: 28, w: 22, h: 31, tiers: [[[3.5, 8.6, 7], [8.5, 7, 7], [13.5, 5, 7], [18, 3, 7]], [[3.5, 7.2, 7], [8.5, 6, 7], [13.5, 4.6, 7], [18.5, 2.8, 7]], [[3.5, 8.8, 7], [8.5, 6.8, 7], [13, 4, 8]], [[3.5, 8, 7], [8, 6.4, 7], [12.5, 4.6, 6], [16.5, 2.6, 6]]] }, 3: { x: 13, y: 42, w: 28, h: 45, tiers: [[[5, 11.6, 8], [11, 10, 8], [17, 8, 8], [22.5, 6.2, 7], [27.5, 4.4, 7], [32, 2.8, 7]], [[5, 9.6, 8], [11, 8.8, 8], [17, 7.4, 7], [22.5, 6, 7], [27.5, 4.4, 7], [32.5, 2.6, 7]], [[5, 12, 8], [11, 10.4, 8], [16.5, 8, 8], [22, 5.4, 7], [26.5, 3.2, 7]], [[5, 11, 8], [10.5, 9.4, 8], [16, 7.6, 7], [21, 5.6, 7], [25.5, 3.4, 7]]] } };
  Object.keys(FIR).forEach(size => { const q = FIR[size]; define('y' + size + '_pine', q.w, q.h, (px, k, se, o, w) => { wood(px, [[size > 2 ? 3.4 : 2.2, size > 2 ? 2.4 : 1.8, [q.x, q.y + 0.4], [q.x, q.y - 9]]], 'aVWtJ', k); K.boughs(px, q.x, q.y, q.tiers[k], k, se, w, leaning(w, q.y, q.h - 6, 2)); if (se === 3) heap(px, q.x - 6, q.x + 6, q.y + 1, 1.6); else turf(px, [[q.x - 5, q.y + 1, 1], [q.x + 5, q.y + 1, 1]], se); }); });
  /* The middle size of the bushes. */
  const SHRUB = [[10.5, 11, 7.2, 5.6, -0.3], [7.4, 7, 4.2, 3.4, 0.06], [13.4, 7.2, 4.2, 3.4, 0.02], [5, 11.6, 2.8, 3.2, 0.02], [15.6, 11.6, 2.8, 3.2, -0.07], [10.5, 11, 4.6, 3.4, 0.03], [7, 14.6, 4, 2.6, -0.02], [14.4, 14.6, 4, 2.6, -0.08]];
  [['berrybush', 'round', ['fghij', 'fghij', K.BERRY.autumn], ['b', 'c', 't']], ['cottonbush', 'lobed', ['fghij', 'fghij', 'VWtJx'], ['b', 'c', 'c']], ['coffeebush', 'long', ['fghiL', 'fghML', 'fghML', 'fghOw'], null]].forEach(([id, kind, ramps, twig], n) => define('y2_' + id, 22, 21, (px, k, se, o, w) => {
    const T = { base: 18, heap: 6, mid: 10.5, high: 15, seed: 60 + n * 5, leaf: kind, tones: 'abccd', twig, evergreen: !twig, trunk: [[1.3, 1.1, [9, 19], [6.6, 13]], [1.3, 1.1, [12, 19], [14.4, 13]], [1.4, 1.1, [10.5, 19.4], [10.5, 12]]], boughs: [[1.1, 1, [8, 16], [4, 11], [3, 7]], [1.1, 1, [10.5, 14], [9.6, 9], [10.6, 4]], [1.1, 1, [13, 16], [17, 11], [18, 7]]], crown: SHRUB, ramps, round: [10.5, 10, 9.6, 8.6], eaves: [14, 16], sway: 0.8, flat: twig ? EVEN : [0.92, 0.9, 0.94, 0.92], tall: HIGH, bare: { long: 4, each: 6, deep: 0, line: false } };
    const t = tree(px, k, se, w, T); if (se === 0 && twig) t.spots(4, 5, 0.7).forEach(([x, y]) => px.set(Math.round(x + t.lean(y)), y, 'w').set(Math.round(x + t.lean(y)) + 1, y + 1, 'w')); if (se < 3) turf(px, [[k & 1 ? 5 : 16, 19, 1]], se); else if (!twig) heap(px, 4, 17, 19, 1.6);
  }));
  define('y2_spicevine', 22, 31, (px, k, se, o, w) => {
    const x = 11, lean = leaning(w, 28, 24, 1.4), t = [['fghj', 'ghij'], ['fghj', 'ghij'], ['fgMe', 'hMRx'], ['fgOw', 'g1ww']][se]; wood(px, [[2.4, 1.6, [x, 28.4], [x - 0.6, 16], [x + 0.6, 3]], [1.4, 1, [x, 12], [x + 4, 7]]], 'abccd', k); px.contour(); for (let y = 6; y < 28; y++) px.set(Math.round(x + Math.sin(y * 0.5 + k) * 2.2), y, y & 1 ? 'h' : 'g');
    [[11, 7, 0.44, 0], [12, 10, 0.05, 1], [10, 14, 0.4, 1], [13, 17, 0.1, 0], [9, 20, 0.45, 1], [13, 23, 0.06, 1], [10, 25, 0.38, 0]].forEach(([u, v, turn, front]) => { const q = new G.Px(22, 31); leaf(q, (k & 1 ? 22 - u : u) + lean(v), v, (k & 1 ? 0.5 - turn : turn) * TAU + w * 0.09, 6, 4.8, t[front]); px.blit(rim(q), 0, 0); }); if (se === 3) heap(px, 5, 17, 29, 1.8); else turf(px, [[7, 29, 1], [16, 29, 1]], se);
  });

  /* ================================================================ low plants: a few blades, a rosette, two little hats */
  /* [root, tip to the side, height, width], the first ones already in the first size */
  const LOW = {
    tallgrass: { t: ['ghMj', 'ghMj', 'bcdE', 'TRPE'], l: [[-1, -4, 7, 2], [1, 4, 7, 2], [0, 0, 8, 2], [-2, -6, 6, 2], [2, 6, 6, 2], [1, 2, 9, 2], [-1, -2, 9, 2]] },
    wildgrain: { t: ['hMMj', 'hMRe', 'cdeE', 'RPPQ'], l: [[-1, -2, 8, 1], [1, 2, 8, 1], [0, 0, 9, 1], [-2, -5, 7, 1], [2, 5, 7, 1], [-1, -4, 9, 1], [2, 3, 9, 1]], head: ['jL', 'jL', 'EP'] },
    flaxpatch: { t: ['NMMH', 'NMMH', 'cdde', 'RPPQ'], l: [[-1, -2, 8, 1], [1, 2, 7, 1], [0, 0, 9, 1], [-2, -5, 7, 1], [2, 5, 8, 1], [-1, -4, 9, 1], [1, 4, 6, 1]], head: ['n', 'n', 'd'] },
    reeds: { t: ['ghhM', 'fghM', 'bcdE', 'TRPE'], tall: 1.5, l: [[-1, -3, 9, 2], [1, 3, 9, 2], [0, 0, 10, 2], [-2, -6, 7, 2], [2, 6, 8, 2], [0, -2, 11, 2], [2, 2, 10, 2]] }
  };
  Object.keys(LOW).forEach(id => { const q = LOW[id]; [1, 2].forEach(size => define('y' + size + '_' + id, 20, size > 1 ? 19 : 14, (px, k, se, o, w) => {
    const h = size > 1 ? 19 : 14, x = 9, y = h - 3, by = [0, 0.8, 1.8, 2.8][w] * (size > 1 ? 1 : 0.6), f = (size > 1 ? 1 : 0.62) * (q.tall && size > 1 ? 1.2 : 1), t = q.t[se]; foot(px, x + 0.5, y, size > 1 ? 7 : 5, se, k);
    q.l.slice(0, size > 1 ? 7 : 4).forEach(([a, d, high, wide], i) => { if (se === 3 && i % 3 === 2) return; const p = blade(px, x + (k & 1 ? -a : a), y - (i & 1), (k & 1 ? -d : d) * (size > 1 ? 0.9 : 0.6) * (0.9 + 0.3 * hash(i, k, 3)), Math.round(high * f * (0.9 + 0.25 * hash(i, k, 4))), wide, i & 1 ? t[0] + t[0] + t[1] + t[2] : t, { by, root: 'ggbT'[se] }); if (size > 1 && q.head && q.head[se] && i % 2 === 0) px.set(p[0], p[1] - 1, q.head[se][0]).set(p[0], p[1], q.head[se][1] || q.head[se][0]); }); if (se === 3) heap(px, x - 4, x + 5, y + 1, 1.4);
  }, { flat: true })); });
  /* Leaves in a ring, close to the ground. buds: what they are going to be. */
  const RING = { flowers: { t: ['ghMj', 'ghMj', 'hMPE'], wide: 3, buds: ['r', 'n', 'x', 'C'] }, herbs: { t: ['gNMH', 'gNMH', 'gNMQ'], wide: 3.2, buds: ['A', 'w', 'n', 'x'] }, rootpatch: { t: ['ghMj', 'fghj', 'cdPE'], wide: 3.6, earth: true } };
  Object.keys(RING).forEach(id => { const q = RING[id]; [1, 2].forEach(size => define('y' + size + '_' + id, 20, size > 1 ? 17 : 13, (px, k, se, o, w) => {
    const x = 9, y = size > 1 ? 13 : 9, long = size > 1 ? 7 : 4.4, by = [0, 0.05, 0.1, 0.16][w], t = se === 3 ? 'gN2w' : q.t[se]; if (q.earth) for (let v = -1; v < 3; v++) for (let u = -6; u < 8; u++) if (u * u / 50 + (v - 0.6) * (v - 0.6) / 4 < 1 && hash(u, v, k) < 0.9) px.set(x + u, y + v + 1, se === 3 && v < 1 ? 'w' : hash(u, v, 4) < 0.2 ? 'R' : v > 1 ? '@' : 'T'); else; else foot(px, x + 0.5, y + 1, size > 1 ? 8 : 5, se, k);
    [[-0.47, 0], [-0.03, 0], [-0.38, 0], [-0.12, 0], [-0.25, 0], [0.45, 1], [0.05, 1], [-0.32, 1], [-0.18, 1]].forEach(([turn, front], i) => { if (size < 2 && (i === 4 || i > 6) || se === 3 && i % 2) return; leaf(px, x + 0.5, y, (turn + (hash(i, k, 5) - 0.5) * 0.05) * TAU + by, long * (front ? 0.72 : 1) * (0.9 + 0.2 * hash(i, k, 6)), size > 1 ? q.wide : 2.6, front ? t : t[0] + t[0] + t[1] + t[2]); });
    if (size > 1 && q.buds && se < 3) [[0, 9], [-3, 6], [4, 7]].slice(0, 1 + (k + 1) % 3).forEach(([d, high], i) => { const p = blade(px, x + 0.5, y, d, high, 1, 'hhhh', { by: by * 12 }), c = q.buds[k]; px.set(p[0], p[1] - 1, c).set(p[0], p[1], i ? 'h' : c); }); if (se === 3) heap(px, x - 4, x + 5, y + 2, 1.4);
  }, { flat: true })); });
  [1, 2].forEach(size => define('y' + size + '_mushrooms', 16, 13, (px, k, se, o, w) => {
    const c = ['bcdeEwUZ', 'WtuvxEed', 'TRPQUUYZ', 'pqrsSwU2'][k], put = (x, y, q) => { const p = new G.Px(16, 13).stamp(x, y, q.map(r => r.replace(/[1-8]/g, d => c[d - 1]))); if (se === 3) whiten(p, 1, k); px.blit(rim(p), 0, 0); }; if (size > 1) put(8, 5, ['.33.', '3442', '2321', '.67.', '.67.']); put(size > 1 ? 3 : 5, size > 1 ? 3 : 5, size > 1 ? ['.333.', '34443', '23332', '12221', '.667.', '.667.', '.677.'] : ['.33.', '3443', '2331', '.67.', '.67.']); turf(px, [[size > 1 ? 13 : 11, 11, 1]], se);
  }, { flat: true, gusts: 1 }));

  /* ================================================================ an old tree that has lain down: its roots in the air with earth in them, moss, fungi, and grass that has grown up around it */
  function lying(px, k, se, w, pine) {
    const t = pine ? 'aVWtJ' : 'abcde'; wood(px, [[2.4, 1, [40, 14], [47, 8], [50, 3]], [1.8, 1, [46, 9], [52, 8]]], t, 1); wood(px, pine ? [[7, 4.4, [14, 16], [32, 17], [57, 13.6]]] : [[10, 6, [14, 15.4], [32, 16.4], [57, 13.4]]], t, 5 + k); if (!pine) wood(px, [[4, 2.2, [30, 14], [35, 8], [37, 6.6]]], t, 3); wood(px, [[2, 1, [46, 16], [52, 19], [55, 20]]], t, 2);
    px.oval(57, 13.4, 1.4, pine ? 2 : 3, 'd').set(57, 13, 'c').set(56, 12, 'E').set(57, 11, 'e'); if (!pine) px.oval(37.4, 6, 1.6, 1, 'e').set(37, 6, 'c');      /* where it broke */
    const root = (a, r, w0) => [w0, 1, [9.6 + Math.cos(a) * 2.4, 13.6 + Math.sin(a) * 4.4], [9.6 + Math.cos(a) * r * 0.62, 13.6 + Math.sin(a) * r * 0.8], [9.6 + Math.cos(a + 0.34) * r * 0.86, 13.6 + Math.sin(a + 0.34) * r]], ring = [-2.7, -2.1, -1.5, -0.9, 0.9, 1.6, 2.3, 3].map((a, i) => root(a + (hash(i, k, 2) - 0.5) * 0.3, 8.4 + hash(i, k, 3) * 2.4, 2.4));
    px.oval(9.6, 13.6, 5.4, 8.6, 'a'); wood(px, ring, t, 9); px.oval(9.2, 13.4, 3.6, 6.2, '@').oval(8.6, 12.6, 2.4, 4.4, 'T'); for (let i = 0; i < 9; i++) px.set(6.4 + hash(i, k, 4) * 6, 8.6 + hash(i, k, 5) * 10, 'aR@Ra'[i % 5]); wood(px, [root(-2.4, 5.4, 1.6), root(0.4, 5, 1.6), root(2.4, 6, 1.6)].map(l => [l[0], l[1], [9, 13.4], l[3], l[4]]), t, 4);
    if (se < 3) for (let x = 15; x < 54; x++) { let y = 2; while (y < 20 && px.get(x, y) === '.') y++; const n = B.noise(x / 5, 2, k + 7); if (n < 0.5 || y > 16) continue; const c = se === 2 ? 'NMh' : 'ghi'; px.set(x, y, c[1]).set(x, y + 1, n > 0.62 ? c[1] : c[0]); if (n > 0.7) px.set(x, y, c[2]).set(x, y + 2, c[0]); }      /* moss */
    if (se === 3) whiten(px, 2, k); rim(px);
    if (se < 3) { [[22, 14], [28, 17], [43, 15]].forEach(([x, y], i) => px.stamp(x, y, i + k & 1 ? ['.eEE', 'ddec', '.Vb.'] : ['.vx.', 'uvvt', '.tV.'])); if (k & 1) { let y = 3; while (px.get(26, y) === '.' && y < 20) y++; px.blit(new G.Px(px.w, px.h).stamp(24, y - 3, ['.rr.', 'rSrq', '.EZ.', '.EZ.']).contour(), 0, 0); } if (se === 2) K.litter(px, 30, 21, 26, 14, 'vuxtr', k, w); }
    const by = [0, 0.8, 1.7, 2.6][w]; if (se < 3) [[17, 21, 7], [35, 22, 6], [49, 21, 8], [4, 21, 5]].forEach(([x, y, high], i) => [[-1, -3], [1, 3], [0, 0]].forEach(([a, d], j) => blade(px, x + a, y, d, high - j, 2, [['ghMj', 'gghh'], ['ghMj', 'gghh'], ['bcdE', 'bbcd']][se][j === 1 ? 1 : 0], { by: by * (0.8 + 0.4 * hash(i, j, 5)), root: 'ggb'[se] }))); else [[2, 17, 23], [22, 40, 23], [44, 56, 22]].forEach(([a, b, y]) => heap(px, a, b, y, 2.2));
  }
  define('down_oak', 62, 24, (px, k, se, o, w) => lying(px, k, se, w)); define('down_pine', 62, 24, (px, k, se, o, w) => lying(px, k, se, w, true));

  /* ================================================================ a hollow tree without its bees */
  G.defNode('hive_empty', Object.assign({}, G.art.nodes.hive, { draw: (px, o) => G.art.nodes.hive.draw(px, Object.assign({}, o, { full: 0, still: true })) }));

  /* Which picture stands for a plant right now. */
  G._.nodeLook = function (n) {
    var y; if (n.down) return n.k === 'pine' ? 'down_pine' : 'down_oak'; if (n.k === 'hive') return n.bees !== undefined && n.bees < 1 && !n.cut ? 'hive_empty' : 'hive';
    if (!n.young || n.cut || !G.youngSize) return n.k; y = 'y' + G.youngSize(n) + '_' + n.k; return G.art.nodes[y] ? y : G.art.nodes['y2_' + n.k] ? 'y2_' + n.k : n.k;
  };

  /* ================================================================ the basket that bees live in: coils of straw sewn together, one small hole, a stool to keep it out of the wet */
  const SKEP = { wings: [['O.O', 'ono', '.k.'], ['.O.', '.o.', '.k.'], ['O.O', 'non', '.k.'], ['...', 'OoO', 'nkn']] };
  /* A dome of coils between the rows y0 and y1, half as wide as it says at its foot. */
  function coils(px, x, y0, y1, half) {
    for (let y = y0; y <= y1; y++) { const t = (y1 - y) / (y1 - y0 + 1.4), w = half * Math.pow(1 - Math.pow(t, 2.5), 0.5), ring = (y1 - y) % 3; for (let u = Math.ceil(x - w); u <= x + w - 0.4; u++) {
      const a = (u - x) / w, s = 0.62 - 0.62 * a - 0.2 * a * a + [0, 0.2, 0.06][ring], stitch = (u * 2 + (y1 - y) / 3 * 3 | 0) % 7 === 0; px.set(u, y, ring === 0 && y < y1 ? (a < -0.45 ? 'd' : a < 0.35 ? 'c' : 'b') : 'abcdeE'[clamp(Math.round(s * 4 + (stitch ? 0.4 : 1.2)), 1, 5)]); } }
  }
  G.defBuild('skep', {
    sw: 26, sh: 28, snow: false, draw(px, o) {
      const k = Math.min(3, Math.floor(o.v * 4)), se = o.season, x = 12; px.rect(4, 22, 18, 1, 'e').rect(4, 23, 18, 1, 'c').rect(4, 24, 18, 1, 'b').rect(5, 25, 2, 2, 'c').rect(6, 25, 1, 2, 'b').rect(19, 25, 2, 2, 'b').rect(20, 25, 1, 2, 'a'); [[6, 22], [13, 23], [17, 23]].forEach(([u, v]) => px.set(u, v, 'd'));
      coils(px, x + 0.5, 5, 21, 8.6); px.rect(x, 3, 2, 2, 'd').set(x, 3, 'E').set(x + 1, 4, 'c').rect(x - 3, 18, 5, 4, 'k').set(x - 3, 18, 'b').set(x + 1, 18, 'b').rect(x - 2, 17, 3, 1, 'b').rect(x - 4, 22, 7, 1, 'E').set(x - 4, 19, 'e').set(x - 4, 20, 'e');
      if (k === 1) px.stamp(x - 4, 1, ['...111...', '.1122233.', '122233344', '.4444455.']); if (k === 2) { px.rect(x - 7, 13, 1, 1, 'n'); for (let u = -8; u <= 8; u++) { const v = 13 + Math.round(1.4 * (1 - u * u / 64)); if (px.get(x + u, v) !== '.') px.set(x + u, v, u < -3 ? 'o' : u < 4 ? 'n' : 'm').set(x + u, v + 1, u < 2 ? 'm' : 'l'); } }
      if (se === 3) whiten(px, 2, 3).rect(4, 22, 3, 1, 'w').rect(17, 22, 4, 1, 'w'); rim(px);
      if (k === 3) px.blit(new G.Px(26, 28).stamp(1, 20, ['.tJt.', 'tnomV', 'WttVV', '.WVV.']).contour(), 0, 0);
      if (se < 3) turf(px, [[4, 27, 1], [22, 27]], se); else { heap(px, 1, 9, 27, 1.6); heap(px, 16, 24, 27, 1.8); }
    },
    parts: [
      /* what grows beside it nods */
      { x: 18, y: 14, w: 12, h: 14, n: 12, ms: 260, when: 'warm', draw(px, f, o) { const by = 0.9 + 0.9 * Math.sin(f / 12 * TAU), k = Math.floor(o.v * 4) & 1; [[-1, -3, 8], [1, 3, 7], [0, 0, 11]].forEach(([a, d, h], i) => { const p = blade(px, 4 + a, 13, d, h, 1, 'ghhM', { by: by * h / 11 }); px.stamp(p[0] - 1, p[1] - (k ? 3 : 1), o.season === 2 ? ['.A.', 'zxA', '.z.'] : k ? ['.B.', 'BA.', '.Az', 'zz.'] : i ? ['.w.', 'wx1', '.1.'] : ['.x.', 'xvx', '.u.']); }); } },
      /* a butterfly that has found it */
      { x: -4, y: 6, w: 15, h: 15, n: 20, ms: 150, when: q => q.season < 3 && !q.night, draw(px, f) { const t = f / 20 * TAU, x = 5 + 4 * Math.sin(t) + Math.sin(3 * t), y = 5.5 + 3.4 * Math.cos(t) + Math.sin(2 * t); px.stamp(Math.round(x), Math.round(y), SKEP.wings[f & 3]); } }
    ]
  });
  /* A swarm: thousands of them in one dark drop, hanging from a bough. frame: they never keep still. */
  G._.swarmPic = function (frame) {
    const px = new G.Px(13, 21), W = [2.4, 3.6, 4.4, 4.9, 5, 5, 4.8, 4.6, 4.2, 3.8, 3.3, 2.7, 2.2, 1.6, 1.1, 0.6]; px.rect(3, 0, 7, 1, 'c').rect(3, 1, 7, 1, 'b');
    W.forEach((w, y) => { for (let u = Math.ceil(6 - w); u <= 6 + w; u++) { const a = (u - 6) / w, n = hash((u + (y & 1)) >> 1, y, 40 + frame) * 0.5 - a * 0.42 - (y > 10 ? 0.12 : 0); px.set(u, y + 2, n > 0.62 ? 'x' : n > 0.44 ? 'v' : n > 0.26 ? 'd' : n > 0.08 ? 'c' : n > -0.14 ? 'b' : 'a'); } }); px.contour();
    for (let i = 0; i < 6; i++) { const u = Math.floor(hash(i, frame, 6) * 11), v = 3 + Math.floor(hash(i, frame, 7) * 16); if (px.get(u, v) === '.') px.set(u, v, 'v').set(u + 1, v, 'k').set(u + 1, v - 1, 'O'); } return px;
  };

  /* ================================================================ signs */
  const FLY = [null, [6, 10], [4, 8], [2, 5], [4, 2], [9, 1], [12, 4], [10, 8]];
  G.defIcon('skep', [
    '................', '......cEd.......', '....dEEeeddc....', '...dEEeeedddc...', '...bccccbbbbb...', '..dEEeeeedddcb..', '..eEeeeeeddccb..', '..bbccccbbbbbb..',
    '.dEEeeeeeedddcb.', '.eEeeekkeeddccb.', '.bbcckkkkbbbbbb.', '.dEEekkkkedddcb.', '.eEeekkkkeddccb.', '.EEEEEEEEEEeeed.', '.ccbbbbbbbbbbba.', '................'],
  { n: 8, ms: 170, film(px, f) { const [x, y] = FLY[f]; px.set(x, y, 'x').set(x + 1, y, 'k').set(x + 2, y, 'v').set(x + (f & 1 ? 1 : 2), y - 1, 'w'); } });
  /* Two pairs of wings, up and halfway down. They beat, and then rest for a while. */
  const BEE = { up: rows(`.oOo..oOo.
      oOwOooOwOo
      oOwwOOwwOo
      .oOwwOwwo.
      ..oOwOwo..`), down: rows(`..........
      ..........
      .oooooooo.
      oOwwOOwwOo
      .oOOooOOo.`), body: rows(`...b..........
      ....b.vvkkv....
      ..cbbvxvkkxvk..
      .cbbaxxvkkxvkk.
      .bwkavvukkvukk.
      .bkkavuukkuuk..
      ..aa.uuukkuu...
      ....a.a.a......`) };
  const bee = (px, wings) => px.stamp(4, wings === BEE.up ? 2 : 3, wings).stamp(1, 7, BEE.body.map(r => r.slice(1)));
  G.defIcon('ui_bee', () => bee(new G.Px(16, 16), BEE.up), { n: 12, ms: 90, film(px, f) { px.clear(); bee(px, f < 8 && f & 1 ? BEE.down : BEE.up); if (f < 8 && f & 2) px.shift(0, -1); } });
  /* Two leaves in a handful of earth, that turn a little to the light. */
  function sprout(px, f) {
    const t = Math.sin(f / 8 * TAU), by = t * 0.9; for (let y = 11; y < 15; y++) for (let x = 2; x < 14; x++) { const a = (x - 7.5) / 6.2, b = (y - 14.4) / 3.4; if (a * a + b * b <= 1) px.set(x, y, b < -0.6 + Math.abs(a) * 0.3 ? 'R' : a < -0.1 ? 'T' : hash(x, y, 3) < 0.3 ? 'T' : '@'); } px.set(4, 13, 'P').set(10, 13, 'a').set(8, 14, 'a');
    const p = blade(px, 7, 11, 0.6, 5, 2, 'ghhh', { by }); leaf(px, p[0], p[1] + 1, (-0.41 + t * 0.012) * TAU, 5.8, 4.6, 'ghij'); leaf(px, p[0] + 1, p[1], (-0.12 + t * 0.012) * TAU, 6.6, 4.8, 'ghij'); return px;
  }
  G.defIcon('ui_sprout', () => sprout(new G.Px(16, 16), 0), { n: 8, ms: 190, film(px, f) { sprout(px.clear(), f); } });
})();
