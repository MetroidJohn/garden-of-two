/* Garden of Two — the animals one keeps away from: the bear, the cougar, the snake, and what wolf and boar look like when they mean it.
   Bodies, legs, light and coats are those of js/67-beast-art.js (G._.beastKit); here are two more bodies, heads with the teeth bared, and the movements of somebody who threatens, charges, bites, limps, falls. A snake has a body of its own.
   js/79-wild-view.js decides who shows what. G._.THREAT says how each kind threatens, G._.STRIKE how it bites. */
(function () {
  'use strict';
  const K = G._.beastKit, { KIND, head, DO, MOVES, TIMES, WILD, TAILS, RAMP, OWN, chain, wave, cosy } = K, BR = G._.brush, lerp = BR.lerp, clamp = BR.clamp, hash = G.hash, COATS = G._.BEASTCOATS, TAU = Math.PI * 2;

  /* ================================================================ bodies. The numbers mean the same as in KIND of js/67-beast-art.js */
  KIND.bear = {
    body: [[-1.6, 12, 9.2, 5.4, 5.6], [5.2, 12.4, 5, 5.1, 5.9], [-7.4, 12.6, 4.8, 5.4, 5.4], [5, 16.6, 4, 3.2, 2.5]], fore: { x: 6, at: [5.6, 11], top: [5.4, 7], r: [3.8, 2.8], p: 3.3, q: 3, w: [4.6, 4, 3.6], s: 3.2, h: 1, n: 5, paw: 1 }, hind: { x: -8.4, at: [-7.4, 11.6], top: [-6.6, 7.2], r: [4.8, 3.2], p: 3.5, q: 3.1, w: [5, 4, 3.6], s: 3.2, h: 1, n: 5, paw: 1 },
    neck: { at: [8, 14], r: [5.2, 4.2], thin: 0.82, arch: 0.3 }, poll: [12.6, 15.2], low: [13, 7.2], down: [12.4, 8.6], rest: [13, 4.4], mid: 12, top: 18.4, belly: 6.4, front: 10.4, rear: -12.4, stride: { walk: 19, run: 42 }, lift: 2.4, reach: [1.4, -2], deep: 0.36, hoof: '', tail: 'nub', mane: ''
  };
  KIND.cougar = {
    body: [[-1, 9.9, 7.8, 3, 3], [4.6, 10, 3.7, 3.1, 3.7], [-6.4, 10.5, 3.5, 3.2, 3.6]], fore: { x: 4.8, at: [4.6, 9.4], top: [4.5, 6.2], r: [2.7, 1.7], p: 2.8, q: 2.6, w: [3, 2.6, 2.2], s: 1.9, h: 1, n: 3, paw: 1 }, hind: { x: -7.4, at: [-6.6, 10], top: [-5.6, 7], r: [3.4, 2.2], p: 3.5, q: 3, w: [3.6, 2.6, 2], s: 1.9, h: 1, n: 3, paw: 1 },
    neck: { at: [5.8, 11.2], r: [3.3, 2.7], thin: 0.82, arch: 0.2 }, poll: [9.2, 13.4], low: [10.4, 6.8], down: [9.6, 8.4], rest: [10, 3.6], mid: 9.9, top: 13.8, belly: 6.4, front: 8.4, rear: -9.9, stride: { walk: 16, run: 48 }, lift: 2.2, reach: [1.6, -2], deep: 0.36, hoof: '', tail: 'cat', mane: ''
  };
  OWN.bear = { brown: 'dcbaK', dark: 'cbakk', tan: 'edcba' }; OWN.cougar = { tan: 'Eedcb', red: 'eJcVa' };
  COATS.bear = [['brown', 'wild', 'dark'], ['dark', 'wild', 'dark']]; COATS.cougar = [['tan', 'wild', 'dark']];
  WILD.bear = (r, o, map, darker) => { map.i = 'a'; map.g = 'e'; map.n = 'k'; map.m = 'k'; map.Z = 'c'; return { paint: (t, F, U, x, y) => hash(Math.round(x * 0.9), Math.round(y * 0.5), 5) < 0.16 && t > 1 && t < 4 ? darker(r) : null, legs: [null, darker(r)], y: r[0] === 'c' ? 'edcba' : 'Eedcb', z: 'edc' }; };
  WILD.cougar = (r, o, map, darker) => { map.i = 'a'; map.g = 'x'; map.n = 'W'; map.m = 'k'; map.Z = 'a'; return { paint: (t, F, U) => U < 0.2 ? 'wUYZe' : U > 0.86 ? darker(r) : null, legs: [null, r], y: 'wUYZe', z: 'wUY', under: 'wUYZe' }; };
  TAILS.nub = { solids(S, J, move, l) { const d = move(S.rear + 0.3, 0, S.top - 4.4 * S.size); l.push({ f: d[0], s: 0, u: d[2], a: 1.5, m: S.coat }); } };
  /* As long as the rest of it, thick to the end, with a dark tip. In calm it hangs and curls up at the end; J.tail is how it lashes, J.wind how much it flies behind. */
  TAILS.cat = { solids(S, J, move, l, o, view) {
    const z = S.size, d = move(S.rear + 1 * z, 0, S.top - 1.8 * z), w = J.tail, h = J.wind, flat = J.lie || J.flat, p = flat ? [[d[0], Math.max(1.4, d[2]), 1.3], [d[0] - 4 * z, 1.3, 1.3], [d[0] - 8 * z, 1.2 + Math.max(0, w), 1.3], [d[0] - 11 * z, 1.8 + Math.max(0, w * 3), 1.2]]
      : [[d[0], d[2], 1.4], [d[0] - 2.6 * z, d[2] - (4.4 - h * 4) * z, 1.3], [d[0] - (5.4 + h * 2) * z, Math.max(2, d[2] - (9 - h * 8.4) * z + w * 0.6), 1.3], [d[0] - (9.6 + h * 2) * z, d[2] - (6.4 - h * 6.6) * z + w * 2.6, 1.2]];
    for (let i = 0; i < 3; i++) chain([p[i][0], view < 2 ? w * i * 1.4 + i * 0.6 : 0, Math.max(1, p[i][1])], [p[i + 1][0], view < 2 ? w * (i + 1) * 1.4 + (i + 1) * 0.6 : 0, Math.max(1, p[i + 1][1])], p[i][2], p[i + 1][2], { m: S.coat }).forEach((q, j, a) => l.push(i === 2 && j > a.length * 0.5 ? Object.assign(q, { m: 'cbaak' }) : q));
  } };

  /* ================================================================ heads, as in js/67-beast-art.js. 'side bare' and 'us bare': the lips drawn back, the mouth open */
  head('bear', 'side', 10, 5, `
    .....22222..
    ...222222222
    ..1222222222
    .12eg2222222
    yyyE22222222
    zyyyy2222222
    nZyyyy222222
    .mmyyy22222.
    ....22222...`, { ears: [[6.8, 0.8, 96, 2.6, 3], [9.4, 0.6, 76, 2.2, 2.6, 1]], tie: [5, 7] });
  head('bear', 'side bare', 10, 5, `
    .....22222..
    ...222222222
    ..1222222222
    nyyeg2222222
    zyyyE2222222
    zZyyyy222222
    .wqwyy222222
    .rrqy222222.
    .wyyy22222..
    ..yy222.....`, { ears: [[7.4, 0.8, 60, 2.2, 3], [9.8, 0.6, 50, 2, 2.6, 1]], tie: [5, 8] });
  head('bear', 'us', 6, 5, `
    ...222222....
    .12222222222.
    .12222222223.
    .122e222e223.
    .122Ey2yE223.
    .122yyyyy223.
    ..12yznzy23..
    ..22yyZyy33..
    ....yyyyy....`, { ears: [[2.4, 0.8, 118, 2.6, 3.4], [9.6, 0.8, 62, 2.6, 3.4]], tie: [6, 7] });
  head('bear', 'us bare', 6, 5, `
    ...222222....
    .12222222222.
    .12222222223.
    .122e222e223.
    .122Ey2yE223.
    .122yznzy223.
    ..12wqqqw23..
    ..22yrrry33..
    ...2wrrrw3...
    ....yyyyy....`, { ears: [[2, 1.2, 150, 2.4, 3.4], [10, 1.2, 30, 2.4, 3.4]], tie: [6, 7] });
  head('cougar', 'side', 7, 4, `
    ...2222..
    .1222222.
    122222222
    2eg222222
    zE2222222
    nzy222222
    zmyyy222.
    .yyyyy...`, { ears: [[4.6, 0.4, 104, 1.6, 3], [7, 0.2, 76, 1.4, 2.4, 1]], tie: [4, 6] });
  head('cougar', 'side bare', 7, 4, `
    ...2222..
    .1222222.
    n22222222
    zkeg22222
    zyyE22222
    wqqwy2222
    .rrqyy22.
    .wrwyy2..
    ..yyyy...`, { ears: [[6, 0.8, 24, 2.4, 2], [7.6, 0.6, 20, 2, 2, 1]], tie: [4, 7] });
  head('cougar', 'us', 5, 4, `
    ...22222...
    .122222223.
    .122222223.
    .2e22222e3.
    .2Eg222gE3.
    .2yyynyyy3.
    ..yZzmzZy..
    ...yyyyy...`, { ears: [[2.2, 0.8, 128, 1.6, 3], [7.8, 0.8, 52, 1.6, 3]], tie: [5, 6] });
  head('cougar', 'us bare', 5, 4, `
    ...22222...
    .122222223.
    .122222223.
    .2e22222e3.
    .2Eg222gE3.
    .2yyynyyy3.
    ..ywqqqwy..
    ..yyrrryy..
    ...ywrwy...
    ....yyy....`, { ears: [[1, 1.4, 166, 2.4, 2.4], [9, 1.4, 14, 2.4, 2.4]], tie: [5, 6] });
  head('wolf', 'side bare', 11, 4, `
    ......22222..
    ....122222222
    ..1222eg22222
    k12222E222222
    zzzzz22222yyy
    .wzwzq222yyyy
    ..qrrqyyyyyyy
    .zwzwyyyyyyy.
    ..yyyyyyyy...`, { ears: [[9, 0.4, 52, 3.8, 2.6], [11, 0.2, 44, 3.2, 2, 1]], tie: [6, 7] });
  head('wolf', 'us bare', 5, 4, `
    ..2222222..
    .122222223.
    .12ez2ze23.
    .1yEz2zEy3.
    .yyyzkzyyy.
    .yywqqqwyy.
    ..yyrrryy..
    ..yywrwyy..
    ...yyyyy...`, { ears: [[1.4, 1, 150, 3, 2.6], [8.6, 1, 30, 3, 2.6]], tie: [5, 6] });
  head('boar', 'side bare', 11, 5, `
    .......MM222.
    .....MMM22222
    ....122222222
    ...1221122222
    ..1222eg22222
    z2222E2222222
    nZ2222222222
    zZww2222222222
    nZw1222222223
    .rrq1222223..
    .mm2233333...`, { ears: [[9.6, 0.8, 30, 3.6, 2.4], [11, 0.4, 26, 3, 2, 1]], tie: [5, 8] });

  /* ================================================================ movements. J as in js/67-beast-art.js, and: bare the teeth are seen, tilt how the head is turned, paws feet counted from the shoulder instead of the ground, hackle the hair on the neck */
  const move = (k, how, seq, fn) => { MOVES[k] = how; if (seq) TIMES[k] = seq; DO[k] = fn; };
  /* Hair that stands on end, from the neck to the hips. */
  function hackles(P, S, at, go, view) {
    if (view < 2) return; const r = S.r, t = [r[1], r[3], r[4]], z = S.size, n = 11; for (let i = 0; i < n; i++) { const p = at(go(lerp(S.front + 0.4 * z, -3.4 * z, i / (n - 1)), 0, S.top - 0.6 * z)), x = Math.round(p[0]); let y = Math.round(p[1]) + 4; while (y > 2 && P.get(x, y - 1) !== '.') y--; for (let j = 1; j <= [2, 1, 3, 1, 2, 3, 1][i % 7]; j++) P.set(x + (j > 1 ? (view === 2 ? 1 : -1) : 0), y - j, t[j > 2 ? 0 : j]); }
  }
  /* Up on the hind legs: everything turns around the hips, which stay where they are, and the forelegs hang. */
  function upright(J, S, a) { const h = S.hind.top, u = h[1] - S.mid, co = Math.cos(a), si = Math.sin(a); J.pitch = a; J.up = h[1] * 1.02 - (h[0] * si + u * co + S.mid); const f = h[0] * co - u * si - S.hind.x - 0.6 * S.size; J.feet[2] = [f, 0, 0]; J.feet[3] = [f + 1.6 * S.size, 0, 0]; }
  move('rear', { n: 8 }, [150, [0, 0, 1, 1, 0, 0, 2, 3, 4, 4, 3, 4, 4, 3, 2, 0, 0, 1, 1, 5, 6, 7, 6, 7, 5, 0, 0]], (J, f, S) => {
    const z = S.size; upright(J, S, [1.16, 1.18, 1.2, 1.24, 1.24, 1.14, 1.08, 1.1][f]); J.tilt = [0, 0, 6, 14, 18, 4, -4, 0][f]; J.bare = f > 1 && f < 5 ? 1 : 0; J.breath = f === 1 || f === 4 ? 1 : 0; J.head = [[1, 0], [1, 0.4], [0.6, 0.4], [0.4, 0.8], [0.6, 0.8], [1.4, 0], [1.8, -0.4], [1.6, 0]][f].map(v => v * z);
    const w = [0, 0.3, 1, 2, 2.4, 1, 3, 1.4][f]; J.paws = [[(4.6 + w * 0.5 + (f === 6 ? 1 : 0)) * z, (-3.4 + w * 1.5) * z, 0.8, 0.8], [(6 + (f === 7 ? 0.6 : 0)) * z, (-1 + (f === 7 ? 2.4 : w * 1.3)) * z, 0.8]];
  });
  /* A blow with the paw: lifted, held, down, and through. */
  move('swipe', { n: 6 }, [105, [0, 1, 1, 2, 3, 4, 5, 5]], (J, f, S) => {
    const z = S.size; upright(J, S, [1.1, 1.16, 1.14, 0.98, 0.92, 1.04][f]); J.bare = 1; J.tilt = [0, 8, 4, -12, -16, 0][f]; J.head = [1, f === 3 ? -1 : 0]; J.paws = [[[4.6, 1], [2, 5.6], [4.4, 5.6], [7, 2], [5.4, -4], [4, -2.6]][f].concat(0.8).map((v, i) => i < 2 ? v * z : v), [4 * z, -2.4 * z, 0.8]]; J.ear = -10;
  });
  /* Head low, lips back, stiff legs, tail out behind it; now and then it snaps at the air. */
  move('snarl', { n: 6 }, [130, [0, 0, 1, 0, 1, 0, 0, 2, 3, 2, 0, 1, 0, 1, 1, 0, 4, 4, 5, 4, 0, 1]], (J, f, S) => {
    const z = S.size, k = [0, 0, 1, 2.4, -0.8, -0.6][f]; J.bare = 1; J.low = 0.44; J.tilt = -2; J.head = [(1.2 + k) * z, (f === 1 ? 0.5 : f === 3 ? 0.8 : 0) * z]; J.pitch = -0.07; J.up = -0.6 * z; J.feet = [[1.6 * z, 0, 0], [0.4 * z, 0, 0], [-1.4 * z, 0, 0], [0.2 * z, 0, 0]]; J.wind = 0.5; J.tail = f & 1 ? 0.5 : -0.3; J.breath = f & 1; J.then = hackles;
  });
  /* Belly to the ground, ready to spring; only the end of the tail cannot keep still, and the hips shift from side to side. */
  move('crouch', { n: 6 }, [140, [0, 1, 0, 2, 0, 1, 0, 2, 3, 3, 3, 0, 1, 0, 2, 0, 1, 4, 5, 4, 5, 0]], (J, f, S) => {
    const z = S.size; J.low = f === 3 ? 0.36 : 0.3; J.bare = f === 3 ? 1 : 0; J.tilt = f === 3 ? 6 : -2; J.head = [1.4 * z, -0.6 * z]; J.pitch = -0.08; J.up = (f === 4 ? -3 : f === 5 ? -3.4 : -3.6) * z; J.feet = [[4 * z, 0, 0], [2.4 * z, 0, 0], [(f === 4 ? 0.6 : 0) * z, 0, 0], [(f === 5 ? 2.4 : 1.6) * z, 0, 0]]; J.flat = 1; J.tail = [0, 1, -0.4, 1, 0.6, 0][f]; J.ear = -16;
  });
  /* The boar scrapes the ground with a forefoot. */
  move('paw', { n: 8 }, [115, [0, 0, 0, 1, 2, 3, 4, 1, 2, 3, 4, 5, 0, 0, 6, 7, 6, 0]], (J, f, S) => {
    const z = S.size; J.low = 0.62; J.bare = 1; if (/boar|pig/.test(S.k)) J.tilt = -14; J.pitch = -0.1; J.up = -0.3 * z; J.head = [(f > 5 ? 1.6 : 0.4) * z, (f === 7 ? 1.8 : 0) * z]; J.feet = [[[0, 0, 0], [3, 1.6, 0.7], [3.4, 0, 0], [0.4, 0, 0.7], [-2.6, 0.4, 0.7], [-0.6, 1, 0.7], [0, 0, 0], [0, 0, 0]][f].map((v, i) => i < 2 ? v * z : v), [1.4 * z, 0, 0], [-1.6 * z, 0, 0], [0.8 * z, 0, 0]]; J.tail = f & 1 ? 1 : -0.6; J.breath = f & 1;
  });
  /* At full speed with the head down. */
  move('charge', { n: 8, by: 'feet' }, null, (J, f, S) => { K.gallop(J, f, S, 1); J.bare = 1; J.low = S.k === 'boar' ? 0.5 : 0.24; J.tilt = S.k === 'boar' ? -10 : 0; if (S.k === 'wolf') J.then = hackles; });
  /* A spring at somebody, the jaws shut, a tug, and down again. */
  move('bite', { n: 6 }, [95, [0, 1, 2, 3, 3, 4, 5]], (J, f, S) => {
    const z = S.size, low = S.k === 'boar'; J.pitch = (low ? [-0.16, 0, 0.22, 0.26, 0.1, 0] : [-0.1, 0.14, 0.36, 0.3, 0.16, 0])[f]; J.up = [-1.4, 0.4, 1.6, 1.2, 0.4, 0][f] * z; J.flex = [-1, 0.6, 1.6, 1.2, 0, 0][f] * z; J.bare = f < 3 || f === 4 ? 1 : 0; J.low = low ? [0.8, 0.6, 0.3, 0, 0.1, 0.3][f] : [0.4, 0.2, 0, 0, 0.1, 0.2][f]; J.tilt = low ? [-26, -14, 10, 24, 10, -4][f] : [0, 0, 4, -8, 6, 0][f]; J.head = [[-1, 0], [1.6, 0], [3, 0.6], [3.2, 0], [1, 0.6], [0, 0]][f].map(v => v * z);
    J.feet = [[0.6 * z, 0, 0], [2.4 * z, 0, 0], [-1.4 * z, 0, 0], [0.4 * z, 0, 0]]; if (!low && f > 0 && f < 5) J.paws = [[(f === 3 ? 5 : 4.4) * z, -1.6 * z], [(f === 3 ? 5.6 : 5) * z, -0.4 * z]]; J.ear = -22; J.wind = 0.5; J.tail = f & 1 ? 0.6 : -0.6; if (S.k === 'wolf') J.then = hackles;
  });
  /* On three legs: the near forefoot only touches the ground, and the head goes down when it does. */
  move('limp', { n: 8, by: 'feet' }, null, (J, f, S) => { DO.walk(J, f, S); const z = S.size, q = J.feet[0], on = q[1] < 0.01; J.feet[0] = [q[0] * 0.5, on ? 0.6 * z : 1.8 * z, 0.7]; J.low = 0.34; J.up += on ? -0.5 * z : 0.3 * z; J.pitch = on ? -0.07 : 0; J.head = [0, on ? -0.8 * z : 0.5 * z]; J.ear = -18; J.tail = -0.4; });
  move('lame', { n: 4 }, [260, [0, 0, 1, 1, 0, 0, 1, 1, 2, 3, 2, 0]], (J, f, S) => { const z = S.size; J.feet = [[0.8 * z, 1.4 * z, 0.7], [1.2 * z, 0, 0], [-0.8 * z, 0, 0], [1.2 * z, 0, 0]]; J.low = f > 1 ? 0.7 : 0.4; J.breath = f & 1; J.pitch = -0.04; J.ear = -18; if (f === 1) J.eyes = 0; });
  /* Struck: it starts back and twists its head away. */
  move('flinch', { n: 4 }, [90, [0, 1, 1, 2, 3]], (J, f, S) => { const z = S.size, k = [0.7, 1, 0.6, 0.2][f]; J.pitch = 0.16 * k; J.up = -1.6 * k * z; J.flex = -1.4 * k * z; J.head = [-2.4 * k * z, 1 * k * z]; J.tilt = 16 * k; J.bare = f < 3 ? 1 : 0; J.eyes = f < 2 ? 0 : 1; J.feet = [[3.4 * k * z, 0, 0], [3.8 * k * z, 0, 0], [1.6 * k * z, 0, 0], [3 * k * z, 0, 0]]; J.ear = -30; J.wind = 0.3; });
  /* On its side, legs stretched out, eyes shut. */
  move('dead', { n: 3 }, [200, [2]], (J, f, S) => {
    const z = S.size, k = [0.35, 0.8, 1][f]; J.up = lerp(0, 0.4 * z - S.belly, k); J.sleep = k === 1 ? 1 : 0; J.low = 0.9 * k; J.flat = 1; J.eyes = 0; J.ear = -30; J.pitch = [-0.16, -0.08, 0][f]; J.still = k === 1; J.tail = -0.4; J.tilt = k === 1 ? 14 : -20; J.feet = [[4 * k * z, 0, 0], [3 * k * z, 0, 0], [-3.4 * k * z, 0, 0], [-2 * k * z, 0, 0]]; if (f === 2) { const a = (S.fore.p + S.fore.q) * 1.02, b = (S.hind.p + S.hind.q) * 1.02; J.paws = [[a, 0.4 - S.fore.top[1] + S.belly - 0.4 * z], [a * 0.86, 1.6 * z], [-b * 0.8, 0.4 - S.hind.top[1] + S.belly - 0.4 * z], [-b, 1.4 * z]]; }
  });
  /* ---- those who would rather be left alone ---- */
  /* Head up as high as it goes, ears forward, not a hair moves; then a forefoot stamps. */
  move('alert', { n: 5 }, [170, [0, 0, 0, 1, 1, 0, 0, 2, 2, 2, 0, 0, 3, 4, 3, 0, 0, 1, 1, 0]], (J, f, S) => { const z = S.size; J.head = [-0.6 * z, (1.8 + (f === 1 ? 0.3 : 0)) * z]; J.breath = f === 1 ? 1 : 0; J.ear = f === 2 ? 26 : -8; J.tail = f > 1 ? 1 : 0; J.feet = [[(f === 3 ? 1.6 : f === 4 ? 1 : 0) * z, (f === 3 ? 2.6 : 0) * z, f === 3 ? 0.7 : 0], [0.8 * z, 0, 0], [-1.4 * z, 0, 0], [0.4 * z, 0, 0]]; });
  /* Away in great leaps, all four feet in the air, the white of the tail up. */
  move('bound', { n: 8, by: 'feet' }, null, (J, f, S) => { K.gallop(J, f, S, 1); const z = S.size, h = Math.max(0, Math.cos(TAU * (f / 8 - 0.94))) * 5 * z; J.up += h; J.feet = J.feet.map(q => [q[0], q[1] + h * 0.9, q[2]]); J.head[1] += 2.4 * z; J.head[0] -= 1.2 * z; J.pitch *= 1.7; });
  /* Head down, horns first. */
  move('rush', { n: 8, by: 'feet' }, null, (J, f, S) => { K.gallop(J, f, S, 0.86); J.gore = -1.3; J.low = S.k === 'deer' ? 0.66 : 0.62; J.head = [J.head[0] * 0.6 + 1.4 * S.size, J.head[1] * 0.4]; });
  /* The head goes under, and is thrown up with the weight of the whole neck. */
  move('toss', { n: 6 }, [95, [0, 0, 1, 2, 3, 3, 4, 5]], (J, f, S) => { const z = S.size; J.gore = -1.3; J.low = [0.86, 0.8, 0.5, 0, 0.2, 0.62][f]; J.pitch = [-0.12, -0.08, 0.06, 0.18, 0.1, 0][f]; J.flex = [-0.8, 0.8, 1.4, 1, 0.4, 0][f] * z; J.head = [[0, 0], [2.4, 0], [3, 0], [0.6, 1.6], [0, 1], [0, 0]][f].map(v => v * z); J.feet = [[(f === 1 || f === 2 ? 3 : 1.4) * z, 0, 0], [0.8 * z, 0, 0], [-2.4 * z, 0, 0], [-0.4 * z, 0, 0]]; J.ear = -24; J.tail = f & 1 ? 1 : -1; });
  /* A horse defends itself at both ends: up with the forelegs beating the air, and round with both hind hooves. */
  move('kick', { n: 7 }, [100, [0, 1, 2, 1, 2, 0, 3, 4, 5, 5, 6]], (J, f, S) => {
    const z = S.size; if (f < 3) { upright(J, S, [0.44, 0.84, 0.8][f]); J.paws = f ? [[(f === 1 ? 6 : 4) * z, (f === 1 ? 0.6 : -4) * z, 1], [(f === 1 ? 3.6 : 6.4) * z, (f === 1 ? -4 : 1) * z, 1]] : [[4 * z, -5 * z, 1], [3 * z, -5.6 * z, 1]]; J.head = [1.6 * z, -1.4 * z]; J.tilt = f ? -12 : 0; J.jaw = f ? 1 : 0; J.wind = 0.8; J.ear = -30; J.tail = f - 1; return; }
    const k = [0.3, 0.8, 1, 0.3][f - 3]; J.pitch = -0.3 * k; J.up = 1.4 * k * z; J.head = [0, -1.4 * k * z]; J.feet = [[0, 0, 0], [1.6 * z, 0, 0], [0, 0, 0], [0, 0, 0]]; if (k > 0.5) J.paws = [null, null, [-(4 + 4 * k) * z, -(3.4 - 2.6 * k) * z, 1], [-(3 + 4 * k) * z, -(4.6 - 2.4 * k) * z, 1]]; J.ear = -30; J.wind = k * 0.8; J.tail = 1;
  });
  G._.THREAT = { bear: 'rear', wolf: 'snarl', dog: 'snarl', cougar: 'crouch', boar: 'paw', pig: 'paw', snake: 'coil', deer: 'alert', horse: 'alert', donkey: 'alert', sheep: 'alert', cow: 'paw', aurochs: 'paw', goat: 'paw' };
  G._.STRIKE = { bear: 'swipe', wolf: 'bite', dog: 'bite', cougar: 'bite', boar: 'bite', pig: 'bite', snake: 'strike', deer: 'toss', cow: 'toss', aurochs: 'toss', goat: 'toss', sheep: 'toss', horse: 'kick', donkey: 'kick' };
  G._.RUSH = { deer: 'rush', cow: 'rush', aurochs: 'rush', goat: 'rush', sheep: 'rush', horse: 'run', donkey: 'run' };          // how they come at somebody; all others: charge
  TIMES.coil = [110, [0, 1, 2, 1, 0, 3, 4, 3, 0, 1, 2, 1, 0, 0, 5, 5, 0, 3, 4, 3]]; TIMES.strike = [70, [0, 0, 1, 2, 2, 3, 4, 5]];

  /* ================================================================ the snake
     A line that bends, painted from tail to head: thick in the middle, a zigzag of diamonds on its back, pale below. walk and run: the bends run down the body and it goes ahead; lie: coiled up, the head on top; coil: coiled, the head
     raised on a bent neck, the tongue out, the end of the tail trembling; strike: the neck shoots forward; dead: limp, belly up at one end. */
  const SKIN = [['E', 'e', 'c', 'a', 'w'], ['L', 'i', 'g', 'k', 'x'], ['J', 't', 'W', 'a', 'E'], ['1', '3', '4', 'k', 'w']];
  function snake(o) {
    const P = new G.Px(46, 36), X = 23, Y = 31, d = o.dir === undefined ? 2 : o.dir & 3, side = d > 1, m = d === 2 ? -1 : 1, f = o.frame | 0, pose = o.pose || 'stand', c = SKIN[(o.v | 0) & 3], goes = /walk|run|charge|limp|trot|canter/.test(pose), pts = [], dead = pose === 'dead' || pose === 'flinch' && f > 0;
    let hx, hy, up = 0, look = m, tongue = 0, open = 0;
    /* body: t from the tail (0) to the neck (1) */
    const put = (x, y, t, w) => { const k = Math.floor(t * 30), s = k % 5; w = w || (t < 0.14 ? 1 : t < 0.3 ? 2 : 3); for (let j = 0; j < w; j++) P.set(x, y - j, w > 1 && j === 0 ? c[dead && t < 0.6 ? 4 : 2] : w > 2 && j === w - 1 ? c[0] : s < 2 ? c[3] : c[1]); if (w > 2) P.set(x + 1, y - 1, s < 2 ? c[3] : c[1]).set(x + 1, y, c[2]); };
    if (goes || dead) {
      const n = 56, long = dead ? 24 : 26, run = pose === 'run' || pose === 'charge', ph = dead ? 0.1 : -f / 8, a = dead ? 2.4 : run ? 3 : 2.4;
      for (let i = 0; i <= n; i++) { const t = i / n, b = Math.sin(TAU * (t * 1.9 + ph)) * a * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.2))) * (dead ? 0.6 + 0.4 * Math.sin(t * 5) : 1); pts.push(side ? [X + m * (t - 0.5) * long, Y - 3 - b * 0.72, t] : [X + b * 1.2, Y - 1 + (d === 0 ? (t - 1) : -t) * long * 0.62, t]); }
      if (d === 0 || side) pts.forEach(q => put(Math.round(q[0]), Math.round(q[1]), q[2])); else for (let i = pts.length - 1; i >= 0; i--) { const q = pts[i]; put(Math.round(q[0]), Math.round(q[1]), q[2]); }
      const e = pts[n]; hx = Math.round(e[0]) + (side ? m : 0); hy = Math.round(e[1]); tongue = !dead && f % 4 < 2 ? 1 : 0;
    } else {
      const high = pose === 'coil' || pose === 'strike' || pose === 'flinch', out = pose === 'strike' ? [-2, 5, 12, 11, 6, 1][f % 6] : 0, rattle = high ? (f & 1) : 0, sway = high && pose === 'coil' ? [0, 1, 1, 0, -1, 0][f % 6] : 0;
      for (let i = 0; i < 5; i++) put(X - m * (9 + i), Y - 2 - (i > 2 ? i - 2 + rattle * (i > 3 ? 2 : 1) : 0), 0.05);
      [[8.4, 3.2, 0, 0.34], [6.6, 2.6, 2.8, 0.55], [4, 1.6, 5.2, 0.75]].forEach(([rx, ry, u, t0], r) => { if (r === 2 && high) return; for (let i = 0; i <= 44; i++) { const g = Math.PI * (-1 + 2 * i / 44) + 1.57; if (Math.sin(g) < -0.05) put(Math.round(X + Math.cos(g) * rx), Math.round(Y - 3 - u + Math.sin(g) * ry), t0 + i / 300); } for (let i = 0; i <= 44; i++) { const g = Math.PI * i / 44; put(Math.round(X + Math.cos(g) * rx), Math.round(Y - 3 - u + Math.sin(g) * ry), t0 + i / 90); } });
      if (high) {          /* the neck: back, up, and the head forward */
        const s = side ? m : 0, top = pose === 'strike' ? [13, 11, 7, 7, 10, 12][f % 6] : 13 + (f === 5 ? 1 : 0), A = [X - s * 2, Y - 7], B = [X - s * (5 - out * 0.3), Y - 4 - top], C = [X + s * (3 + out) + (side ? 0 : sway), Y - 3 - top + (side ? 0 : pose === 'strike' ? out * 0.5 : 0)];
        for (let i = 0; i <= 26; i++) { const t = i / 26, x = (1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * B[0] + t * t * C[0], y = (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * B[1] + t * t * C[1], k = Math.floor(i / 3) & 1; for (let j = 0; j < 3; j++) P.set(Math.round(x) + j - 1, Math.round(y), side ? (j === (m < 0 ? 0 : 2) ? c[4] : j === 1 ? c[1] : k ? c[3] : c[2]) : d === 0 ? (j === 1 ? c[4] : j ? c[2] : c[1]) : j === 1 ? (k ? c[3] : c[1]) : j ? c[2] : c[0]); }
        hx = Math.round(C[0]) + (side ? m * 2 : 0); hy = Math.round(C[1]); tongue = pose === 'coil' && f > 0 && f < 5 ? 1 : 0; open = pose === 'strike' && f > 0 && f < 4 ? 1 : 0; up = 1;
      } else { hx = X + (side ? m * 3 : 0); hy = Y - 9; tongue = pose !== 'sleep' && f % 8 === 3 ? 1 : 0; for (let i = 0; i < 4; i++) put(X + (side ? m * (i - 1) : 0), Y - 8, 0.9); }
    }
    for (let i = 47; i < P.d.length - 47; i++) if (P.d[i] === '.' && P.d[i - 1] !== '.' && P.d[i + 1] !== '.' && P.d[i - 46] !== '.' && P.d[i + 46] !== '.') P.d[i] = c[2];
    P.contour();
    /* the head, a little wedge with an eye and a dark line behind it */
    const Q = new G.Px(46, 36), eye = pose === 'sleep' || dead ? c[3] : 'x';
    if (side) { const l = open ? ['.1110.', 'o11110', 'wr1110', '.rr22.', 'w222..'] : ['..110.', '.11110', '111110', '.4442.']; l.forEach((row, j) => { for (let i = 0; i < 6; i++) { const v = row[i]; if (v === '.') continue; Q.set(hx + look * (4 - i), hy - 2 + j, v === 'o' ? c[3] : v === 'w' || v === 'r' ? v : c[+v]); } }); Q.set(hx + look * 2, hy - 1, eye).set(hx + look, hy - 1, 'k').set(hx, hy - 1, c[3]); }
    else { const l = open ? ['.111.', '11112', 'w111w', 'wrrrw', '.rrr.', '.222.'] : ['.111.', '11112', '11122', '.122.']; l.forEach((row, j) => { for (let i = 0; i < 5; i++) { const v = row[i]; if (v !== '.') Q.set(hx - 2 + i, hy - 2 + j, v === 'w' || v === 'r' ? v : c[+v]); } }); if (d === 0) Q.set(hx - 2, hy - 1, eye).set(hx + 2, hy - 1, eye).set(hx - 1, hy - 1, 'k').set(hx + 1, hy - 1, 'k'); else Q.set(hx, hy - 1, c[3]).set(hx, hy, c[3]); }
    Q.contour(); P.over ? P.over(Q) : P.blit(Q, 0, 0);
    if (tongue) { if (side) P.set(hx + look * 5, hy + 1, 'r').set(hx + look * 6, hy + 1, 'r').set(hx + look * 7, hy + (f & 1 ? 0 : 2), 'r'); else if (d === 0) P.set(hx, hy + 2, 'r').set(hx, hy + 3, 'r').set(hx + (f & 1 ? 1 : -1), hy + 4, 'r'); }
    return { P, x: X, y: Y, bare: 1 };
  }
  G._.WINGED.snake = snake;
  const gait = G._.beastGait, now = G._.beastNow, looks = G._.wildLook;
  G._.beastGait = function (k, young, v, runs) { return k === 'snake' ? [runs || v > 22 ? 'run' : 'walk', 17] : gait(k, young, v, runs); };
  const SNAKE = { stand: [260, [0, 1, 2, 3, 3, 4, 5, 6]], lie: [260, [0, 1, 2, 3, 3, 4, 5, 6]], sleep: [500, [0]] };
  G._.beastNow = function (k, how, t) { const q = k === 'snake' && SNAKE[how]; return q ? q[1][Math.floor(t / q[0]) % q[1].length] : now(k, how, t); };
  G._.wildLook = function (a, season) { const l = looks(a, season); if (a.k === 'bear' || a.k === 'wolf') { const c = COATS[a.k][hash(a.id | 0, 9, 3) < (a.k === 'bear' ? 0.72 : 0.6) ? 0 : 1]; l.coat = { base: c[0], spots: c[1], mane: c[2] }; l.sex = 'f'; } if (a.k === 'bear') l.big = (l.big || 0) + 1; return l; };

  /* ================================================================ as pictures of their own, for cards and lists: how each of them threatens */
  const still = (id, w, h, o, frames) => G.defAnimal(id, { sw: w, sh: h, frames: frames.length, line: false, draw(px, q) { const a = G._.beastPic(id, Object.assign({ season: q.season }, o, frames[q.frame % frames.length])); px.blit(a.px, Math.round(w / 2 - a.px.w / 2), h - a.px.h); } });
  const list = (pose, l) => l.map(frame => ({ pose, frame })), coat = (k, i) => ({ base: COATS[k][i][0], spots: COATS[k][i][1], mane: COATS[k][i][2] });
  still('bear', 44, 44, { coat: coat('bear', 0), big: 1 }, list('rear', [0, 1, 0, 2, 3, 4, 3, 2])); still('wolf', 44, 28, { coat: coat('wolf', 0) }, list('snarl', [0, 1, 0, 1, 2, 3, 2, 0])); still('cougar', 50, 26, { coat: coat('cougar', 0) }, list('crouch', [0, 1, 0, 2, 3, 3, 4, 5])); still('snake', 40, 28, {}, list('coil', [0, 1, 2, 1, 0, 3, 4, 3]));
})();
