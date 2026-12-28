/* Garden of Two, a moving postcard in the style "Adventure": crisp and detailed, seen from slightly above, light from the top left, deep cool shadows to the right.
   How it is built: adventure.md. How it is drawn: node film.js adventure.js */
'use strict';
const G = globalThis.G, W = 192, H = 120, N = 48, TAU = Math.PI * 2;

/* ------------------------------------------------------------------------------------------------ the paint box: 63 colours in ramps, dark to light, cool in the dark and warm in the light */
const pal = {
  k: '#1b1328', K: '#34264a',                                                                        // ink, soft ink
  I: '#28294a', 5: '#3d3d60', 4: '#5b6084', 3: '#858ca8', 2: '#b3b9cd', 1: '#dfe1ea', w: '#fffbef',  // iron, stone, white cloth
  a: '#3b2233', b: '#633a34', c: '#915a3a', d: '#bf874d', e: '#e3b673', E: '#f9e3ab',                // wood, leather, straw
  f: '#14353f', g: '#1f5f4a', h: '#3a8f4b', i: '#76bb4b', j: '#c6e36c',                              // leaves
  N: '#3b7a50', M: '#5a9b4b', G: '#73b150', L: '#88c257',                                            // the meadow: in the shade, dark, plain, light
  '@': '#5f3d48', T: '#85594e', R: '#b08052', P: '#cf9f66', Q: '#e3bd80',                            // earth: two in the shade, dark, plain, light
  Z: '#a9959f', Y: '#dfc9a8', U: '#f8ecd0',                                                          // plaster: in the shade, half lit, lit
  0: '#693a35', 9: '#9d5f43', 8: '#d18c60', 7: '#f4bc8e', 6: '#ffe2c0',                              // skin, one ramp for everybody, three steps each
  p: '#5b1836', q: '#a02b3f', r: '#d8473f', s: '#f4845d', S: '#ffc49c',                              // red cloth to peach
  V: '#6d2e3c', W: '#9c473d', t: '#c26a43', J: '#e69c5e',                                            // roof tiles, brick, copper
  u: '#ee7d28', v: '#fdb53b', x: '#ffe27c', X: '#fff7cc',                                            // fire, gold
  l: '#212f66', m: '#2f5ba3', n: '#4b96d4', o: '#92d0ec', O: '#d9f3f6',                              // blue cloth, glass, water
  D: '#155a64', F: '#2b978a', H: '#7bd5b5',                                                          // teal paint
  y: '#45285f', z: '#7a4b9d', A: '#b57fc7', B: '#eebade', C: '#f07ea2'                               // purple, pink
};

/* ------------------------------------------------------------------------------------------------ tools */
const hash = G.hash, mod = (a, b) => ((a % b) + b) % b, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
function noise(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return lerp(lerp(hash(X, Y, s), hash(X + 1, Y, s), p), lerp(hash(X, Y + 1, s), hash(X + 1, Y + 1, s), p), q); }

/* Everything drawn by hand is rows of letters. A part of a body also knows its joint: part(column, row, rows) hangs from the pixel in that column and row, put() hangs it there. */
const rows = s => s.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n').map(r => r.trim());
const part = (ox, oy, s) => ({ ox, oy, r: rows(s) }), put = (p, q, x, y) => p.stamp(x - q.ox, y - q.oy, q.r);
const recolor = (q, m) => ({ ox: q.ox, oy: q.oy, r: q.r.map(l => l.replace(/./g, c => m[c] || c)) });

/* The line around a thing, on the outside, one pixel. Two tones for every colour: [where the light comes from, on the side away from it]. '.' leaves the line open: bright things have none towards the light. */
const LINE = {
  w: '.4', 1: '.4', 2: '4I', 3: '4I', 4: '5I', 5: 'Ik', I: 'kk', k: 'kk', K: 'kk', a: 'kk', b: 'ak', c: 'ak', d: 'ba', e: '.a', E: '.b', Z: '5I', Y: 'cb', U: '.b',
  f: 'ff', g: 'ff', h: 'gf', i: 'gf', j: '.f', N: 'ff', M: 'gf', G: 'gf', L: 'hf', '@': 'kk', T: 'ak', R: 'aa', P: 'ba', Q: 'ba',
  0: 'ak', 9: '0a', 8: '0a', 7: '90', 6: '.0', p: 'kk', q: 'pk', r: 'pk', s: 'qp', S: '.p', V: 'ak', W: 'Va', t: 'Va', J: '.a', u: 'qp', v: 'tV', x: '.V', X: '.t',
  l: 'kk', m: 'lk', n: 'lk', o: 'ml', O: '.m', D: 'fk', F: 'Df', H: '.f', y: 'kk', z: 'yk', A: 'yk', B: 'zy', C: 'qp'
};
function contour(p) {
  const add = new Map();
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (p.d[y * p.w + x] !== '.') continue;
    const l = p.get(x - 1, y), t = p.get(x, y - 1), r = p.get(x + 1, y), b = p.get(x, y + 1), c = t !== '.' ? LINE[t][1] : l !== '.' ? LINE[l][1] : b !== '.' ? LINE[b][0] : r !== '.' ? LINE[r][0] : '.';
    if (c !== '.') add.set(y * p.w + x, c);
  }
  add.forEach((c, i) => { if ([-1, 1, -p.w, p.w, -p.w - 1, -p.w + 1, p.w - 1, p.w + 1].some(k => add.has(i + k))) p.d[i] = c; });
  return p;
}
/* A shadow is the thing it falls on in another light: every tone has one that is deeper and cooler. */
const SHADE = { L: 'M', G: 'N', M: 'N', N: 'g', j: 'M', i: 'h', h: 'g', g: 'f', Q: 'T', P: 'T', R: 'T', T: '@', '@': 'a', w: '2', 1: '3', 2: '4', 3: '5', 4: '5', 5: 'I', r: 'q', C: 'q', x: 'R', v: 'T', X: 'P', o: 'm', n: 'm', s: 'q', S: 's', U: 'Z', Y: 'Z', A: 'z', B: 'A',
  J: 'W', t: 'V', W: 'V', V: 'a', e: 'c', d: 'b', c: 'b', b: 'a', E: 'd', F: 'D', H: 'F', D: 'f' };
const shadeAt = (p, x, y) => { if (x < 0 || y < 0 || x >= p.w || y >= p.h) return; const i = y * p.w + x; if (p.dim) { if (p.dim[i]) return; p.dim[i] = 1; } p.d[i] = SHADE[p.d[i]] || p.d[i]; };   // a pixel is in the shade or it is not: where two shadows meet, it does not get darker
function shadeOval(p, cx, cy, rx, ry) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x - cx) / (rx + .01), b = (y - cy) / (ry + .01); if (a * a + b * b <= 1) shadeAt(p, x, y); } }
function shadePoly(p, pts) { const m = new G.Px(p.w, p.h).poly(pts, 'k'); for (let i = 0; i < m.d.length; i++) if (m.d[i] === 'k') shadeAt(p, i % p.w, i / p.w | 0); }

/* The wind comes from the left, in gusts that run across the picture: 0 is still, 1 is the height of a gust. Whatever is light asks it where it stands, so everything answers the same wind, one after the other. */
const gust = (x, f) => (.5 + .5 * Math.sin(TAU * (f / 24 - x / 110))) * (.75 + .25 * Math.sin(TAU * (f / 48 - x / 220)));

/* ------------------------------------------------------------------------------------------------ the ground */
const pathMid = x => 101.6 + 1.2 * Math.sin(x / 19 + 1) + .6 * Math.sin(x / 7.3);
const BLADES = [['h.', 'l.'], ['h..h', '.lh.', '..l.'], ['.h.', 'hl.', '.lh', '..l'], ['h..', 'lh.', '.l.'], ['..h', 'h.l', 'lh.', '.l.']];
function ground() {
  const p = new G.Px(W, H);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const j = y + hash(x, 3, 9) * 2.6, u = x * .8 + j * 1.1, v = j * 1.7 - x * .55, n = noise(u / 27, v / 27, 1) * .5 + noise(v / 15 + 9, u / 15, 2) * .3 + noise(u / 7, v / 7, 3) * .2;
    p.d[y * W + x] = n > .6 ? 'L' : n < .36 ? 'M' : 'G';
  }
  /* blades: a light tip over a dark foot, thick in some places and none at all in others */
  const base = p.clone();
  for (let r = 0, y = 1; y < H; y += 5, r++) for (let x = (r % 2) * 4; x < W; x += 8) {
    const u = x + (hash(x, y, 4) * 4 | 0), v = y + (hash(x, y, 5) * 3 | 0), m = noise(u / 19, v / 10, 7); if (m < .46) continue;
    const c = base.get(u + 1, v + 1), hi = c === 'L' ? 'j' : c === 'G' ? 'L' : 'G', lo = c === 'L' ? 'G' : c === 'G' ? 'M' : 'N', q = BLADES[m < .56 ? 0 : 1 + (hash(x, y, 6) * 4 | 0)];
    q.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') p.set(u + i, v + j, s[i] === 'h' ? hi : lo); });
  }
  /* the path: trodden earth, a hand lower than the meadow */
  for (let x = 0; x < W; x++) {
    const m = pathMid(x), t = Math.round(m - 7.9 - noise(x / 3, 1, 21) * 1.6 - noise(x / 9, 4, 22) * 1.4), b = Math.round(m + 7.6 + noise(x / 3, 2, 23) * 1.6 - noise(x / 8, 5, 24) * 1.4);
    for (let y = t; y <= b; y++) {
      const e = Math.min(y - t, b - y), n = noise(x / 17, y / 2.6, 25) * .75 + noise(x / 5, y / 1.7, 26) * .25;
      let c = n > .58 ? 'Q' : n < .24 ? 'R' : 'P';
      if (e < 3 && c === 'Q') c = 'P';
      if (y - t === 0) c = 'T'; else if (y - t === 1) c = 'R'; else if (y - t === 2 && c === 'Q') c = 'P'; else if (b - y === 0) c = 'R';
      p.set(x, y, c);
    }
    p.set(x, t - 1, hash(x, 5, 27) < .6 ? 'M' : 'N'); if (hash(x, 6, 28) < .4) p.set(x, t - 2, 'L');
    p.set(x, b + 1, hash(x, 7, 29) < .55 ? 'L' : 'G'); if (hash(x, 8, 30) < .3) p.set(x, b, 'L');
  }
  return p;
}

/* ------------------------------------------------------------------------------------------------ what buildings are made of */
/* Roof tiles in the plane that looks at us. ramp: six tones, dark to light. Every course has the shadow of the one above it, a body and a lit lower lip with round corners. */
const TILE = 'aVWtJe', SLATE = 'kI5432';
function tiles(p, x0, y0, x1, y1, inside, ramp, seed) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!inside(x, y)) continue;
    const row = Math.floor((y - y0) / 4), ry = (y - y0) % 4, o = x - x0 + (row % 2 ? 2 : 0) + 50, tx = Math.floor(o / 5), rx = o % 5, r = hash(tx, row, seed);
    let i = 3; if (r < .18) i--; else if (r > .9) i++;
    if (ry === 0) i = rx === 4 ? 1 : 2 - (r < .5); else if (rx === 4) i = ry === 3 ? 1 : 2; else if (ry === 3) i += rx === 0 ? 0 : 1; else if (ry === 1 && rx < 2 && r > .5) i++;
    p.set(x, y, ramp[clamp(i, 0, 5)]);
  }
}
/* Beams: a lit edge on top or on the left, a dark one below or on the right, and their shadow on the plaster. */
function post(p, x, y0, y1, w) { for (let y = y0; y <= y1; y++) { p.set(x, y, 'c'); for (let i = 1; i < w; i++) p.set(x + i, y, 'b'); if ('UY'.includes(p.get(x + w, y))) p.set(x + w, y, p.get(x + w, y) === 'U' ? 'Y' : 'Z'); } }
function rail(p, x0, x1, y, h) { for (let x = x0; x <= x1; x++) { p.set(x, y, (x * 7 + y) % 11 < 8 ? 'd' : 'c'); for (let j = 1; j < h; j++) p.set(x, y + j, j === h - 1 && h > 2 ? 'a' : 'b'); if ('UY'.includes(p.get(x, y + h))) p.set(x, y + h, 'Y'); } }
/* Dressed stone: courses of blocks, each with a lit upper left edge and a dark lower right one. */
function stones(p, x0, y0, x1, y1, ch, seed) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const row = Math.floor((y - y0) / ch), ry = (y - y0) % ch; let u = x - x0 + (row % 2 ? 3 : 0) + row, k = 0, w; for (;;) { w = 5 + (hash(k, row, seed) * 3 | 0); if (u < w) break; u -= w; k++; }
    const r = hash(k, row, seed + 1); let c = r < .25 ? '3' : '2';
    if (ry === 0) c = c === '3' ? '2' : '1'; else if (u === 0) c = c === '3' ? '2' : '1'; if (ry === ch - 1) c = u === w - 1 ? '5' : '4'; else if (u === w - 1) c = '4'; else if (u === w - 2 && ry) c = '3';
    p.set(x, y, c);
  }
}
/* A window: a frame, the shadow of the lintel, glass that mirrors the sky. */
function pane(p, x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = i + j; p.set(x + i, y + j, j === 0 ? 'l' : i === 0 ? 'm' : d === 3 || d === 4 ? 'o' : d === 7 ? 'n' : 'm'); } }

/* ------------------------------------------------------------------------------------------------ the house */
function house() {
  const p = new G.Px(60, 82), yF = x => 17 + Math.floor(1.5 * (x <= 17 ? 17 - x : x - 18)), T = i => TILE[clamp(i, 0, 5)]; let x, y, d;
  /* ---- the back part: the wall, the door, the little roof above it */
  p.rect(32, 35, 24, 41, 'U');
  post(p, 32, 35, 69, 2); post(p, 38, 38, 46, 2); post(p, 54, 35, 69, 2); post(p, 38, 49, 69, 2);
  rail(p, 32, 55, 46, 3);
  p.rect(41, 37, 11, 9, 'c').rect(41, 37, 11, 1, 'd').rect(51, 38, 1, 8, 'b').rect(40, 45, 13, 1, 'e'); pane(p, 42, 38, 4, 7); pane(p, 47, 38, 4, 7);
  stones(p, 32, 70, 55, 75, 3, 51);
  p.rect(40, 51, 13, 25, 'b').rect(40, 51, 1, 25, 'c').rect(52, 51, 1, 25, 'a').rect(41, 52, 11, 24, 'a');
  for (y = 53; y <= 75; y++) for (x = 42; x <= 50; x++) p.set(x, y, (x - 42) % 3 === 2 ? 'D' : (x - 42) % 3 === 0 && hash(x, y >> 2, 52) < .7 ? 'H' : 'F');
  p.set(42, 53, 'a').set(50, 53, 'a').rect(42, 57, 7, 1, 'I').rect(42, 70, 7, 1, 'I').set(42, 57, '4').set(42, 70, '4').rect(44, 60, 4, 4, 'I').rect(45, 60, 2, 3, 'n').set(45, 60, 'O').set(49, 65, 'x').set(49, 66, 'v');
  p.rect(40, 76, 14, 1, '1').rect(40, 77, 14, 1, '2').rect(40, 78, 14, 1, '4').set(45, 77, '3').set(49, 77, '3').set(53, 76, '2');
  for (y = 35; y <= 37; y++) for (x = 32; x <= 55; x++) shadeAt(p, x, y);
  /* the shadow the front part throws on it */
  for (y = 35; y <= 75; y++) for (x = 31; x <= 36; x++) if (x < 35 + (y - 35) / 12) shadeAt(p, x, y);
  /* ---- the big roof */
  const right = y => 54 + Math.round((y - 8) * 4 / 26), big = (x, y) => x <= right(y) && (x > 34 || y < yF(x) - 9);
  tiles(p, 18, 8, 58, 34, big, TILE, 41);
  for (x = 18; x <= 54; x++) p.set(x, 8, (x % 6) ? 'J' : 'W').set(x, 9, (x % 6) ? 't' : 'V');
  for (y = 10; y <= 34; y++) { x = right(y); p.set(x, y, 'V').set(x - 1, y, 'W'); }
  for (x = 35; x <= 58; x++) p.set(x, 35, 'c').set(x, 36, 'a');
  for (x = 19; x <= 38; x++) for (y = Math.max(8, yF(x) - 13); y < yF(x) - 9; y++) if (big(x, y) && y < 35) p.set(x, y, SHADE[p.get(x, y)] || p.get(x, y));
  /* ---- the front part: gable, first floor, ground floor */
  for (y = 21; y <= 47; y++) for (x = 4; x <= 31; x++) if (y > yF(x) + 3) p.set(x, y, 'U');
  p.rect(5, 48, 26, 33, 'U');
  post(p, 17, 21, 30, 2); rail(p, 9, 26, 31, 2); post(p, 10, 33, 47, 2); post(p, 24, 33, 47, 2); post(p, 4, 41, 47, 2); post(p, 30, 41, 47, 2);
  for (d = 0; d < 8; d++) { x = 9 - (d >> 1); p.set(x, 38 + d, 'c').set(x - 1, 38 + d, 'b'); x = 26 + (d >> 1); p.set(x, 38 + d, 'c').set(x + 1, 38 + d, 'b').set(x + 2, 38 + d, p.get(x + 2, 38 + d) === 'U' ? 'Y' : p.get(x + 2, 38 + d)); }
  p.rect(12, 33, 12, 12, 'a').rect(12, 33, 12, 3, 'k'); p.rect(9, 45, 18, 1, 'e').rect(9, 46, 18, 1, 'b');
  for (x = 4; x <= 17; x++) for (d = 4; d <= 6; d++) if ('UYcbd'.includes(p.get(x, yF(x) + d))) shadeAt(p, x, yF(x) + d);
  for (x = 18; x <= 31; x++) if (p.get(x, yF(x) + 4) === 'U') p.set(x, yF(x) + 4, 'Y');
  stones(p, 5, 75, 30, 80, 3, 53); p.rect(4, 73, 28, 1, '1').rect(4, 74, 28, 1, '3');
  post(p, 5, 52, 72, 2); post(p, 29, 52, 72, 2);
  p.rect(10, 55, 15, 15, 'c').rect(10, 55, 15, 1, 'd').rect(24, 56, 1, 14, 'b'); pane(p, 11, 56, 6, 13); pane(p, 18, 56, 6, 13); p.rect(11, 61, 13, 1, 'c');
  [[7, 7], [25, 25]].forEach(([u]) => { for (let j = 0; j < 15; j++) for (let i = 0; i < 4; i++) p.set(u + i - (u > 20 ? 0 : 1), 55 + j, i === 3 ? 'D' : i === 0 ? 'H' : j % 3 === 2 ? 'D' : 'F'); });
  p.rect(9, 70, 17, 1, 'd').rect(9, 71, 17, 1, 'c').rect(9, 72, 17, 1, 'b').set(9, 73, 'a').set(25, 73, 'a');
  p.rect(3, 48, 30, 4, 'b'); for (x = 3; x <= 32; x++) { p.set(x, 48, 'd').set(x, 51, 'a'); if ((x - 4) % 5 < 2) p.set(x, 49, 'd').set(x, 50, 'c'); }
  for (x = 5; x <= 30; x++) for (y = 52; y <= 54; y++) shadeAt(p, x, y);
  /* ---- the roof of the front part: a plane in the light on the left, one in the shade on the right */
  for (x = 1; x <= 34; x++) for (d = 1; d <= 9; d++) {
    const s = x <= 17 ? 17 - x : x - 18, c = Math.floor(s / 4), rs = s % 4, o = d + (c % 2) * 2, r = hash(Math.floor(o / 4), c, x <= 17 ? 42 : 43); let i;
    if (x <= 17) i = rs === 0 ? 2 : o % 4 === 0 ? 3 : rs === 3 ? 5 : r > .35 ? 4 : 3; else i = rs === 0 ? 0 : o % 4 === 0 ? 1 : rs === 3 ? 3 : r < .25 ? 1 : 2;
    p.set(x, yF(x) - d, T(i));
  }
  for (d = 0; d <= 9; d++) p.set(17, 17 - d, d % 4 ? 'e' : 't').set(18, 17 - d, d % 4 ? 't' : 'V');
  for (x = 1; x <= 34; x++) { y = yF(x); const s = x <= 17 ? 'Eeca' : 'dcba'; for (d = 0; d < 4; d++) p.set(x, y + d, s[d]); }
  /* ---- the chimney */
  for (y = 10; y <= 19; y++) for (x = 50; x < 50 + (19 - y) / 2; x++) shadeAt(p, x, y);
  stones(p, 42, 6, 49, 17, 3, 57); for (y = 6; y <= 17; y++) { p.set(48, y, SHADE[p.get(48, y)] || '4').set(49, y, '5'); }
  p.rect(41, 3, 10, 3, '2').rect(41, 3, 10, 1, '1').rect(49, 3, 2, 3, '4').rect(43, 3, 6, 1, 'I'); for (x = 42; x <= 49; x++) p.set(x, 6, '5');
  return contour(p);
}

/* ------------------------------------------------------------------------------------------------ whatever has leaves */
/* A crown is made of round clumps, and a clump of single leaves, the dark ones first. Under every clump lies a crease of deep shade. blobs: [x, y, rx, ry, light], the ones at the back first.
   sway(x, y): [how far the wind pushes a leaf there, how much light it lets in, how far it lifts it]. */
const LEAF = [['.hh.', 'mmmm', '.mmd', '..d.'], ['.hm.', 'hmmd', 'mmmd', '.dd.'], ['hhm.', 'mmmd', '.mdd'], ['.mhh.', 'mmmmd', '.mmd.']];
const DARKER = { j: 'i', i: 'h', h: 'g', g: 'f' };
function leaves(p, blobs, seed, ramp, sway) {
  blobs.forEach(([cx, cy, rx, ry, li], b) => {
    const light = (x, y) => { const a = x / rx, b = y / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b)); return (.5 * z - .45 * a - .78 * b + .4) / 1.42 + (li || 0); }, inside = (x, y) => x * x / (rx * rx) + y * y / (ry * ry) <= 1, S = (x, y) => sway ? sway(x, y) : [0, 0, 0];
    const deep = new Set(); [[0, -1], [0, 1], [1, 2]].forEach(([a, e], n) => { for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if (inside(x, y)) { const u = Math.round(cx + x) + a, v = Math.round(cy + y) + e, k = u * 512 + v + n % 2 * 262144, c = p.get(u, v); if (n && !deep.has(k) && DARKER[c]) { p.set(u, v, DARKER[c]); deep.add(k); } } });
    for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if (inside(x, y)) p.set(cx + x, cy + y, ramp[clamp(Math.floor(light(x, y) * 4.4) - 1, 0, 3)]);
    const list = [];
    for (let v = -ry + .5, n = 0; v <= ry; v += 2.8, n++) for (let u = -rx + .5 + (n % 2) * 2; u <= rx; u += 4) {
      const x = u + (hash(u * 9, v * 7, seed + b) - .5) * 1.5, y = v + (hash(u * 5, v * 11, seed + b + 20) - .5) * 1.2; if (!inside(x * .96, y * .96)) continue;
      list.push([x + cx, y + cy, light(x, y) + (hash(u * 3, v * 13, seed + b + 40) - .5) * .1, LEAF[hash(u * 7, v * 3, seed + b + 60) * 4 | 0], hash(u * 11, v * 5, seed + b + 80)]);
    }
    list.sort((m, n) => m[2] - n[2]).forEach(([x, y, l, q, luck]) => {
      const w = S(x, y), v = (l + w[1]) * 4.4, i = clamp(Math.floor(v), 0, 3), c = { h: ramp[l > .25 && (i < 3 || luck < .7 || w[1]) ? i + 1 : i], m: ramp[i], d: ramp[i === 3 && luck > .6 ? 3 : Math.max(0, i - 1)] }; x = Math.round(x + w[0]) - 2; y = Math.round(y + w[2]) - 1;
      q.forEach((r, j) => { for (let k = 0; k < r.length; k++) if (r[k] !== '.') p.set(x + k, y + j, c[r[k]]); });
    });
  });
}
const TRUNK = rows(`
  ..bcd....bcb....acb.
  ..bccd...bcb...acb..
  ...bccd..bcba..acb..
  ....bccd.bcbabacb...
  .....bccdbccbabb....
  ......bccdcccbba....
  ......bcddccbbba....
  ......bcedccbaba....
  ......bcedcbkaba....
  ......bccdccbaba....
  ......bccddccbba....
  .....bbccdeccbbba...
  ....bccbcdedcbcbba..
  ...bccbbcdcbcbbcbba.
  .bbccb.bccb.bcb.bcba
  .bb....bb...bb....aa`);
const OAK = [[21, 15.5, 13.5, 11, -.4], [24.5, 6.5, 9, 5.5, .06], [13, 8.5, 8, 5.5, .06], [33.5, 11, 6.5, 5.5, -.02], [22, 13, 6.5, 4.5, .02], [6, 15.5, 4.5, 4.5, .02], [36, 17.5, 4, 4.5, -.1], [13, 16.5, 6.5, 4.5, .03], [29, 17.5, 6.5, 4.5, -.03], [21, 20, 6.5, 4.5, 0], [35, 23, 4, 3.5, -.12], [10.5, 23, 6.5, 3.8, -.04], [30, 24, 5.5, 3.8, -.08], [22, 26.5, 6.5, 3, -.1]];
function oak(f) {
  const p = new G.Px(44, 48); p.stamp(11, 30, TRUNK);
  for (let y = 30; y < 35; y++) for (let x = 0; x < 44; x++) if (p.get(x, y) !== '.' && y < 33 + (x % 3)) shadeAt(p, x, y);
  leaves(p, OAK, 60, 'fghij', (x, y) => { const w = gust(x + 96 + y * .4, f), own = Math.sin(TAU * (f / 12 + hash(x * 3, y * 3, 61))); return [w > .44 || (w > .25 && own > .8) ? 1 : 0, w > .62 ? .12 : 0, w > .74 ? -1 : 0]; });
  for (let y = 27; y < 34; y++) for (let x = 14; x < 30; x++) if (p.get(x, y) === '.' && 'abcd'.includes(p.get(x, y + 1)) && [1, 2, 3].some(k => p.get(x - k, y) !== '.') && [1, 2, 3].some(k => p.get(x + k, y) !== '.')) p.set(x, y, 'f');     // no daylight between the boughs
  return contour(p);
}

/* ------------------------------------------------------------------------------------------------ the smithy */
const TOOLS = [[14, 41, rows(`
  3.3
  4.4
  .3.
  3.4
  3.4
  4.5
  4.5`)], [19, 41, rows(`
  3334
  4445
  .cb.
  .cb.
  .cb.
  .b..`)], [25, 41, rows(`
  .3.
  3.4
  3.4
  4.5`)]];
function smithy() {
  const p = new G.Px(60, 76), q = new G.Px(60, 76); let x, y, i;
  /* inside: a wall of dark stone, a floor of beaten earth */
  stones(p, 6, 34, 52, 55, 4, 71); for (i = 0; i < p.d.length; i++) p.d[i] = { 1: '5', 2: 'I', 3: 'I', 4: 'k', 5: 'k' }[p.d[i]] || p.d[i];
  p.rect(6, 34, 47, 5, 'k'); p.rect(5, 56, 48, 16, '@'); for (y = 56; y < 72; y++) for (x = 5; x < 53; x++) if (y > 59 && noise(x / 7, y / 2, 72) > 1.05 - y / 100) p.set(x, y, 'T');
  p.rect(13, 40, 17, 1, 'b'); TOOLS.forEach(([x, y, r]) => p.stamp(x, y, r));
  /* the hearth and its hood */
  for (y = 32; y < 42; y++) { const l = 40 - Math.round((y - 32) * .7), r = 45 + Math.round((y - 32) * .7); p.rect(l, y, r - l + 1, 1, '5').set(l, y, '3').set(l + 1, y, '4').set(r, y, 'I').set(r - 1, y, 'I'); } p.rect(32, 42, 21, 2, '5').rect(32, 42, 14, 1, '3').rect(32, 43, 21, 1, 'I');
  p.rect(34, 44, 17, 9, 'k'); stones(p, 32, 54, 52, 67, 4, 73); for (y = 54; y < 68; y++) for (x = 32; x < 53; x++) p.set(x, y, { 1: '3', 2: '4', 3: '5', 4: 'I', 5: 'k' }[p.get(x, y)]); p.rect(31, 53, 22, 1, '2').rect(31, 54, 22, 1, '4');
  for (y = 59; y < 68; y++) { const w = y === 59 ? 2 : y === 60 ? 3 : 4; p.rect(42 - w, y, 2 * w + 1, 1, 'k'); } p.rect(39, 64, 7, 2, 'b').rect(39, 64, 7, 1, 'c').rect(40, 62, 5, 2, 'a').rect(40, 62, 5, 1, 'b').rect(38, 66, 9, 2, 'a').rect(38, 66, 9, 1, 'b');
  /* posts, beam, braces */
  [4, 51].forEach(u => { for (y = 33; y <= 71; y++) q.set(u, y, 'd').set(u + 1, y, 'c').set(u + 2, y, 'b'); q.rect(u - 1, 69, 5, 4, '3').rect(u - 1, 69, 5, 1, '1').rect(u + 3, 70, 1, 3, '4').rect(u - 1, 72, 5, 1, '4'); });
  for (i = 0; i < 9; i++) { q.set(7 + i, 43 - i, 'd').set(7 + i, 44 - i, 'c').set(7 + i, 45 - i, 'a'); q.set(50 - i, 43 - i, 'c').set(50 - i, 44 - i, 'b').set(50 - i, 45 - i, 'a'); }
  q.rect(3, 32, 52, 1, 'a').rect(3, 33, 52, 1, 'd').rect(3, 34, 52, 1, 'c').rect(3, 35, 52, 1, 'a'); q.stamp(27, 33, ['3.4', '3.4', '4.5', '.4.']);
  /* the roof */
  const L = y => 5 - Math.round((y - 9) * 4 / 21), R = y => 53 + Math.round((y - 9) * 4 / 21);
  tiles(q, 1, 9, 57, 29, (x, y) => x >= L(y) && x <= R(y), SLATE, 74);
  for (x = 5; x <= 53; x++) q.set(x, 9, x % 6 ? '3' : '5').set(x, 10, x % 6 ? '4' : 'I');
  for (y = 11; y <= 29; y++) q.set(L(y), y, '2').set(R(y), y, 'I');
  for (x = 1; x <= 57; x++) q.set(x, 30, 'c').set(x, 31, 'a');
  for (y = 11; y <= 19; y++) for (x = 47; x < 47 + (19 - y) / 2; x++) shadeAt(q, x, y);
  [[3, 28], [4, 28], [5, 28], [6, 28], [3, 27], [4, 27], [9, 24], [10, 24], [11, 24], [10, 23], [14, 28], [15, 28], [16, 28], [17, 28], [15, 27], [30, 28], [31, 28], [32, 28], [7, 20], [8, 20]].forEach(([x, y], n) => q.set(x, y, n % 4 ? 'h' : 'i').set(x, y + 1, 'g'));
  /* its chimney */
  stones(q, 38, 5, 46, 16, 3, 75); for (y = 5; y <= 16; y++) q.set(45, y, '4').set(46, y, '5'); q.rect(37, 3, 11, 2, '2').rect(37, 3, 11, 1, '1').rect(46, 3, 2, 2, '4').rect(39, 3, 7, 1, 'I');
  return { back: p, front: contour(q) };
}

/* ------------------------------------------------------------------------------------------------ people */
/* ---- the woman, walking to the right. 0, 0 is the ground below her hip */
const HER = {
  head: part(4, 7, `
    ..VWWWV..
    .VWttWWV.
    VWttWWWWV
    VWWWVV777
    VWVa7k7k6
    aVV87k7k7
    .aV8S777.
    ..aa8s7..`),
  tail: [part(4, 0, `
    ..VWW
    .VWtV
    VWtV.
    VWV..
    WWV..
    VV...
    V....`), part(4, 0, `
    ...VW
    ..VWV
    .VWtV
    .VWV.
    .VWV.
    .VW..
    .V...`), part(4, 0, `
    ...VW
    ..VWV
    ..VWV
    ..VtV
    ..VWV
    ...WV
    ...V.`), part(4, 0, `
    ...VW
    ..VWV
    .VtWV
    .VWV.
    VWWV.
    VWV..
    .V...`)],
  body: part(4, 8, `
    ....88...
    ....78...
    ..w1181..
    .ww1w771.
    .w1llw1m.
    .1lmmllm.
    ..lmnmml.
    ..lmnmll.
    ..xvxvvt.`),
  skirt: [part(11, 0, `
    ........rsrrrq.......
    .......rsrrqrrq......
    .......rsrrqrrrq.....
    ......rssrrqqrrrq....
    .....rssrrqpqrrsrq...
    ....rssrrqqpqqrrsrq..
    ...rssrrqqppqqrrssrq.
    ...xxsrrqqppqqrrsrxx.
    ....qxxxrqqpqqrxxxq..
    .......qxxvvvxxq.....`), part(11, 0, `
    ........rsrrrq.......
    .......rsrrqrrq......
    .......rsrqrrrrq.....
    ......rssrqrrrrq.....
    .....rssrrqqrrsrq....
    ....rssrrqqqrrssrq...
    ...rssrrqqpqrrrsrq...
    ...xsrrqqppqqrrsrxq..
    ...qxxxqqpqqrrxxxq...
    ......qxxxvvxxq......`), part(11, 0, `
    ........rsrrrq.......
    .......rsrrqrrq......
    .......rsrqrrrq......
    .......rsrqrrrq......
    ......rssrqrsrrq.....
    ......rsrqqrsrrq.....
    ......rsrqrrsrrq.....
    .....rssrqrrsrrq.....
    .....xxsrqrrsrxq.....
    ......qxxvxxxxq......`), part(11, 0, `
    ........rsrrrq.......
    .......rsrrqrrq......
    .......rsrqrrrrq.....
    .......rsrqrrsrrq....
    .......rsrqqrrsrrq...
    ......rssrqqrrssrq...
    ......rsrqqrrrrsrq...
    ......rsrqqqrrrsrq...
    ......xxrqpqqrrxxq...
    .......qxxvvxxxxq....`)],
  arm: [part(8, 0, `
    ......ww1
    .....ww12
    ....ww12.
    ....w12..
    ...112...
    ..78.....
    .78......
    76.......`), part(8, 0, `
    ......ww1
    ......w12
    .....ww12
    .....w12.
    ....112..
    ....78...
    ...78....
    ...77....
    ...6.....`), part(8, 0, `
    ......ww1
    ......w12
    ......w12
    ......w12
    ......112
    ......78.
    ......78.
    ......77.
    ......67.`), part(8, 0, `
    ......ww1..
    ......w12..
    ......w112.
    .......w12.
    .......1122
    ........788
    .........78
    .........77`), part(8, 0, `
    ......ww1....
    ......w112...
    .......w12...
    .......w112..
    ........11788
    ..........777
    ............6`)],
  basket: part(4, 0, `
    ..ihEJ..
    .jhEJJih
    Eeeeeeed
    dcdcdcdc
    .dcdcdc.
    ..dcdc..`)
};
const BOOT = { flat: part(0, 2, `
    .bc.
    .bcc
    bccd`), strike: part(0, 2, `
    .b.d
    .bcc
    bcc.`), off: part(0, 2, `
    bc..
    bbc.
    .bcd`), swing: part(0, 2, `
    bb..
    .bcd
    .b..`), reach: part(0, 2, `
    .bcd
    bcc.
    ....`) };
const FAR = { b: 'a', c: 'b', d: 'c', 7: '8', 8: '9' };                             // whatever is on the far side stands in the shade of the near one
/* One step takes four frames and 18 pixels (4, 5, 4, 5). A foot that stands goes back under her by exactly as much, so it stays where it is on the ground. [heel, how high it is, the boot, knee x, knee y] */
const HEEL = [[7, 0, 'strike', 5, 8], [3, 0, 'flat', 4, 8], [-2, 0, 'flat', 0, 8], [-6, 0, 'flat', -3, 8], [-11, 0, 'off', -5, 7], [-10, 2, 'off', -4, 7], [-3, 3, 'swing', 2, 8], [4, 2, 'reach', 5, 9]];
function woman(f) {
  const p = new G.Px(36, 42), k = mod(f, 8), X = 17, bob = [0, 1, 0, -1][k % 4], Y = 38 + bob, late = [-1, 0, 1, 0][k % 4], gait = i => HEEL[mod(k + i, 8)];
  const foot = (i, far) => { const [x, up, how, kx, ky] = gait(i); p.line(X + kx, Y - ky, X + x + 1, 35 - up, far ? '9' : '8').line(X + kx + 1, Y - ky, X + x + 2, 35 - up, far ? '9' : '7'); put(p, far ? recolor(BOOT[how], FAR) : BOOT[how], X + x, 37 - up); };
  const h = Y - 15 + (late - bob >> 1);
  put(p, HER.basket, X + 7, h + 3);
  foot(4, true); foot(0, false);
  put(p, HER.skirt[k % 4], X, Y - 12);
  put(p, HER.tail[k % 4], X - 4, Y - 26);
  put(p, HER.body, X, Y - 13);
  put(p, HER.head, X, Y - 22);
  contour(p);
  /* thin things have no line of their own: the handle of the basket. The far hand holds it */
  p.set(X + 3, h + 3, 'b').set(X + 4, h + 2, 'c').line(X + 5, h + 1, X + 8, h + 1, 'd').set(X + 9, h + 2, 'c').set(X + 10, h + 3, 'b').line(X + 3, h - 1, X + 6, h, '9').line(X + 4, h - 1, X + 7, h, '8').set(X + 7, h + 1, '7').set(X + 6, h + 1, '8');
  const q = new G.Px(36, 42); put(q, HER.arm[[0, 1, 2, 3, 4, 3, 2, 1][k]], X, Y - 19); contour(q);
  return p.blit(q, 0, 0);
}

/* An arm or a leg: a bone from joint to joint with flesh around it, lit from the top left. tones: [light, plain, dark] */
function limb(p, pts, w, tones) {
  const m = new Set(), W0 = 512, put = (x, y) => m.add(y * W0 + x);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1) * 2;
    for (let t = 0; t <= n; t++) { const x = lerp(ax, bx, t / n), y = lerp(ay, by, t / n), r = w / 2; for (let v = Math.ceil(y - r - .01); v < y + r - .01; v++) for (let u = Math.ceil(x - r - .01); u < x + r - .01; u++) if (w < 3 || (u - x) * (u - x) + (v - y) * (v - y) <= r * r + .3) put(u, v); }
  }
  m.forEach(q => { const x = q % W0, y = (q - x) / W0, has = (a, b) => m.has((y + b) * W0 + x + a); p.set(x, y, !has(1, 0) || !has(0, 1) ? (!has(-1, 0) || !has(0, -1) ? tones[1] : tones[2]) : !has(-1, 0) || !has(0, -1) ? tones[0] : tones[1]); });
}
/* A template that leans: every row moves a little farther than the one below it. */
const lean = (p, q, x, y, by) => q.r.forEach((l, j) => p.stamp(x - q.ox + Math.round(by * (q.oy - j) / Math.max(1, q.oy)), y - q.oy + j, [l]));

/* ---- the smith, looking to the left. 0, 0 is the ground between his feet */
const HIM = {
  head: part(4, 8, `
    ..KK5KK..
    .K55KKKk.
    .rrsrrrqp
    .888989Kk
    .8k8k89kk
    .8k8k99kk
    .8998K0kk
    ..KK0KKk.
    ..KKKKk..`),
  band: [part(0, 0, `
    rq.
    .rq
    ..q`), part(0, 0, `
    rrq
    ..q`), part(0, 0, `
    .rq
    rq.`)],
  body: part(5, 8, `
    ...9990...
    ..UYdUUUY.
    .UUdcUUUYZ
    .UcdcUUUYZ
    .dcdccUYYZ
    .ddcccYYYZ
    .ddcccbYYZ
    .cdcccbYZ.
    .bbbxbbba.`),
  apron: part(5, 0, `
    .ddccccb..
    .ddccccb..
    .ddccccbb.
    dddccccbb.
    ddccccbbb.
    ddccccbbb.
    dccccbbb..
    .bbbbba...`),
  boot: ['.bcb.', 'ccbba', 'cbbba']
};
const HAMMER = {                                                                    // by where the head points, seen from the hand
  W: [[-5, 0], ['.12.', '.23.', '.23.', '.23.', '.34.'], -2, -2], NW: [[-4, -4], ['...12.', '..1223', '.12234', '12234.', '.234..', '..4...'], -3, -3], N: [[0, -5], ['122223', '233334', '233445'], -3, -1], NE: [[4, -4], ['.12...', '1223..', '.12234', '..2234', '...234', '....4.'], -2, -3], E: [[5, 0], ['.12.', '.23.', '.23.', '.23.', '.34.'], -2, -2]
};
const ANVIL = rows(`
..111111112..
2211222222233
.443333333334
...44333345..
.....23345...
.....23345...
...22333445..
..2233334445.
..edddddddc..
..bcdccbcba..
..55455555I..
..bcdccbcba..
..bcdcbbcba..
...bcccbba...`);
/* One blow in 16 frames: [hip x, hip y, lean of the back, elbow, hand, where the hammer points]. Hit, bounce, settle, six frames up, four of waiting, three down. */
const BLOW = [
  [-3, 2, -5, [-6, -14], [-9, -16], 'W'], [-3, 2, -5, [-5, -14], [-9, -18], 'W'], [-2, 1, -4, [-5, -15], [-9, -17], 'W'],
  [-1, 1, -3, [-2, -15], [-7, -18], 'NW'], [-1, 0, -2, [1, -15], [-5, -20], 'NW'], [0, 0, -1, [4, -16], [0, -22], 'N'], [0, 0, 0, [6, -18], [4, -24], 'N'], [1, 0, 1, [8, -21], [5, -27], 'NE'], [1, 0, 1, [8, -23], [6, -29], 'NE'],
  [1, 0, 2, [8, -24], [6, -30], 'NE'], [1, 0, 2, [8, -24], [6, -30], 'NE'], [1, 1, 2, [8, -23], [7, -29], 'E'], [1, 1, 3, [8, -23], [7, -29], 'E'],
  [0, 0, 0, [6, -26], [2, -31], 'NE'], [-1, 0, -2, [0, -26], [-5, -29], 'N'], [-2, 1, -4, [-6, -21], [-11, -22], 'NW']
];
function smith(f) {
  const p = new G.Px(48, 52), X = 24, Y = 46, k = mod(f, 16), [hx, hy, ln, el, ha, dir] = BLOW[k], cl = ['5', 'I', 'k'], sk = ['8', '9', '0'], at = q => [X + q[0], Y + q[1]], hipY = -14 + hy, sx = hx + Math.round(ln * .8);
  /* the far arm holds the tongs */
  limb(p, [at([sx - 3, hipY - 6]), at([-6, -14 + hy]), at([-9, -15])], 2, ['9', '0', '0']);
  /* legs: the far one in front, the near one behind */
  limb(p, [at([hx - 2, hipY]), at([hx - 4, -7 + hy]), at([-5, -3])], 3.4, cl); p.stamp(X - 8, Y - 3, HIM.boot);
  limb(p, [at([hx + 2, hipY]), at([hx + 4, -7 + hy]), at([6, -3])], 3.6, ['4', '5', 'I']); p.stamp(X + 3, Y - 3, HIM.boot);
  put(p, HIM.apron, X + hx, Y + hipY + 1);
  lean(p, HIM.body, X + hx, Y + hipY, ln);
  put(p, HIM.head, X + sx - 1, Y + hipY - 8);
  contour(p);
  const b = X + sx + 4, c = Y + hipY - 14; p.stamp(b, c, HIM.band[k < 3 ? 1 : k < 9 ? 0 : k < 13 ? 2 : 1].r);
  /* the hammer is faster than the eye: it leaves a trail */
  const trail = { 14: [[6, -34], [2, -40], [-5, -35]], 15: [[-3, -36], [-14, -37], [-16, -27]], 0: [[-16, -27], [-19, -21], [-16, -17]] }[k], q = new G.Px(48, 52), h = HAMMER[dir], S = [sx + 1, hipY - 6], mid = [Math.round((S[0] + el[0]) / 2), Math.round((S[1] + el[1]) / 2)];
  q.line(X + ha[0], Y + ha[1], X + ha[0] + h[0][0], Y + ha[1] + h[0][1], 'd'); q.stamp(X + ha[0] + h[0][0] + h[2], Y + ha[1] + h[0][1] + h[3], h[1]);
  limb(q, [at(el), at(ha)], 3, sk); limb(q, [at(S), at(mid), at(el)], 4, ['U', 'Y', 'Z']); limb(q, [at(el), at(el)], 3, sk); q.stamp(X + ha[0] - 1, Y + ha[1] - 1, ['.8.', '898', '.9.']);
  contour(q); p.blit(q, 0, 0);
  if (trail) { const [A, B, C] = trail; for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t, x = u * u * A[0] + 2 * u * t * B[0] + t * t * C[0], y = u * u * A[1] + 2 * u * t * B[1] + t * t * C[1], d = Math.hypot(x + 2, y + 22) || 1; for (let w = 0; w <= .3 + t * 1.4; w += .5) { const a = Math.round(X + x - (x + 2) / d * w), b = Math.round(Y + y - (y + 22) / d * w); if (p.get(a, b) === '.') q.set(a, b, t > .8 ? '2' : t > .55 ? '3' : t > .3 ? '4' : '5'); } } p.blit(q, 0, 0); }
  const rim = [];
  for (let y = Y - 31; y < Y - 3; y++) for (let x = 1; x < 47; x++) if (p.get(x, y) !== '.') { if (p.get(x + 1, y) === '.' && p.get(x - 1, y) !== '.' && x > X + 2 && y > Y - 27) rim.push([x, y, f % 6 < 3 ? 't' : 'W']); if (k < 2 && p.get(x - 1, y) === '.' && x < X - 1 && y < Y - 6) rim.push([x, y, k ? 'u' : 'x']); }
  rim.forEach(([x, y, c]) => p.set(x, y, c));
  return p;
}

/* ---- the child, looking to the left. 0, 0 is the ground between its feet */
const KID = {
  head: part(4, 8, `
    ...WtWW.
    .VWtWWWV
    VWtWWWWV
    WWVWWVWV
    W77V7VWV
    7k77k7Va
    6k77k78a
    .S77S7a.
    ..7q78..`),
  body: part(4, 6, `
    ..xvvt..
    .xvvvvt.
    .xvvvvt.
    .vvvvtt.
    .aaxaaa.
    .xvvvtt.
    xvvvvvtt`),
  shoe: ['bc.', 'bcb']
};
/* the twelve frames of a jump: how high, how deep in the knees, where the arms are (0 down, 1 out, 2 up) */
const HOP = [[0, 1, 0], [0, 2, 0], [2, 0, 1], [5, 0, 2], [7, 0, 2], [8, 0, 2], [7, 0, 2], [5, 0, 2], [2, 0, 1], [0, 2, 1], [0, 1, 0], [0, 0, 0]];
const kidAt = f => f >= 13 && f < 37 ? HOP[(f - 13) % 12] : [0, 0, f === 0 || f === 47 ? 0 : f === 1 || f === 12 || f === 37 || f === 46 ? 1 : 3];
function kid(f) {
  const p = new G.Px(28, 38), X = 14, G0 = 34, [up, bend, arms] = kidAt(f), wave = arms === 3, bob = up || bend ? 0 : f >> 2 & 1, hip = -6 + bend + bob - up, fly = up > 3 ? 1 : 0, fall = f >= 13 && f < 37 && [7, 8, 9].includes((f - 13) % 12), cl = ['n', 'm', 'l'], sl = ['x', 'v', 't'], sk = ['7', '8', '8'], at = (x, y) => [X + x, G0 + y];
  limb(p, [at(-2, hip), at(-3 - bend, -3 - fly - up), at(-3, -2 - fly - up)], 2, cl); limb(p, [at(1, hip), at(2 + bend, -3 - fly * 2 - up), at(2 + fly, -2 - fly * 2 - up)], 2, cl);
  p.stamp(X - 5, G0 - 2 - fly - up, KID.shoe); p.stamp(X + 1 + fly, G0 - 2 - fly * 2 - up, KID.shoe);
  const S = hip - 5, arm = (sx, ex, ey, hx, hy, far) => { limb(p, [at(sx, S), at(ex, S + ey)], 2, far ? ['v', 't', 't'] : sl); limb(p, [at(ex, S + ey), at(hx, S + hy)], 2, far ? ['8', '8', '9'] : sk); if (hy < 0) p.stamp(X + hx - (hx < ex ? 2 : 1), G0 + S + hy - 2, far ? ['7.8', '788'] : ['6.7', '777']); };
  const far = [[4, 3, 4, 5], [6, -1, 8, -4], [6, -3, 8, -7]][wave ? 0 : arms], near = wave ? [-6, -2, [-10, -9, -7, -6, -6, -7, -9, -10][f % 8], [-6, -7, -8, -8, -8, -8, -7, -6][f % 8]] : [[-5, 3, -5, 5], [-7, -1, -8, -4], [-7, -3, -9, -7]][arms];
  arm(2, ...far, true);
  put(p, KID.body, X, G0 + hip);
  put(p, KID.head, X, G0 + hip - 7); if (fall) p.stamp(X - 1, G0 + hip - 16, ['WtW.W']);
  arm(-3, ...near);
  contour(p);
  return f >= 22 ? p.flip() : p;
}

/* ---- the dog, looking to the left */
const DOG = {
  head: part(6, 5, `
    ..cb.c..
    .dcEEcc.
    .EkEEccb
    kEEEEdcb
    .wEEEE..
    ..rwE...`),
  bark: part(6, 5, `
    ...b.cb.
    .kEEEcc.
    .EEkEccb
    ..rEEdcb
    .wEEEE..
    ...wE...`),
  body: part(6, 8, `
    .EEEdddEE...
    EEEEEdddEEE.
    wEEEEEddEEEd
    wwEEEEEEEEEd
    .wwEEEwwEEEd
    ..wE.d..dEEd
    ..wE.d...dEd
    ..E..d...dE.
    .wE.cE..cwE.`),
  tail: [part(0, 3, `
    .E.
    .E.
    EEd
    dE.`), part(0, 3, `
    ..E.
    .EE.
    .Ed.
    EE..`), part(0, 3, `
    ....
    ..EE
    .EEd
    EE..`), part(0, 3, `
    ..E.
    .EE.
    .Ed.
    EE..`)]
};
function dog(f) {
  const p = new G.Px(28, 24), hop = f >= 15 && f < 37 ? [0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0][(f - 15) % 12] : 0, w = f % 4, Y = 20 - hop;
  put(p, DOG.tail[w], 18, Y - 8 + (w === 2 ? 1 : 0)); put(p, DOG.body, 12, Y - 1); put(p, hop || (f % 16 > 12) ? DOG.bark : DOG.head, 8, Y - 7 - (hop ? 1 : 0) + (f % 8 > 5 ? 1 : 0));
  contour(p);
  return f >= 26 && f < 45 ? p.flip() : p;
}

/* ---- the cat on the window sill */
const CAT = [`
  J...J..
  JuJuJ..
  kJJkJ..
  wwCww..
  .wwwJt.
  .JwJJJt
  .JwJJJt
  .wwwJJt`, `
  J...J..
  JuJuJ..
  JkJkJ..
  wwCww..
  .wwwJt.
  .JwJJJt
  .JwJJJt
  .wwwJJt`, `
  J...J..
  JuJuJ..
  JkJJk..
  wwwCw..
  .wwwJt.
  .JwJJJt
  .JwJJJt
  .wwwJJt`, `
  J...J..
  JuJuJ..
  JtJtJ..
  wwCww..
  .wwwJt.
  .JwJJJt
  .JwJJJt
  .wwwJJt`];

/* ------------------------------------------------------------------------------------------------ cloth in the wind: a mask of letters, moved row by row and column by column, with folds of light and dark that run through it */
const LINEN = '321ww', BLUE = 'lmmno', RED = 'pqqrs', TRIM = 'nnnoo', GOLD = 'ttvvx';
function cloth(p, x, y, mask, ramps, f, free) {
  const h = mask.length, w = mask[0].length, t = new G.Px(w + 12, h + 6), g = gust(x, f), out = new G.Px(w + 12, h + 8);
  for (let j = 0; j < h; j++) { const k = Math.pow(j / (h - 1), 1.3), s = Math.round(k * (g * 4.4 * free + .7 * Math.sin(TAU * (f / 12 - j / 13)))); for (let i = 0; i < w; i++) { const c = mask[j][i]; if (c === '.') continue; const fold = Math.sin(TAU * (i / Math.max(6.5, w * .55) + j / 34 - f / 12)), r = ramps[c]; t.set(i + s + 2, j, r[clamp(3 + (fold > .55 ? 1 : fold < -.35 ? -1 : 0) - (fold < -.85 && j > 2 ? 1 : 0), 0, 4)]); } }
  for (let i = 0; i < t.w; i++) for (let j = 0, was = 99; j < t.h; j++) { const c = t.get(i, j), v = j + 3 - Math.round((j / h) * (g * 1.6 * free + .8 * Math.min(1, w / 13) * Math.sin(TAU * (f / 12 - i / 11)))); if (c === '.') { was = 99; continue; } for (let k = Math.min(was + 1, v); k <= v; k++) out.set(i, k, c); was = v; }
  contour(out); p.blit(out, x - 2, y - 3);
}
const SHEET = Array.from({ length: 16 }, (_, j) => (j === 11 || j === 12 ? 'b' : 'a').repeat(13)), SHIRT = rows(`
  ...aa...aa...
  .aaaaa.aaaaa.
  aaaaaaaaaaaaa
  aaaaaaaaaaaaa
  aaaaaaaaaaaaa
  aa.aaaaaaa.aa
  ...aaaaaaa...
  ...aaaaaaa...
  ...aaaaaaa...
  ...aaaaaaa...
  ...aaaaaaa...`), DRESS = rows(`
  ..a...a..
  ..aa.aa..
  ..aaaaa..
  ...aaa...
  ...bbb...
  ..aaaaa..
  ..aaaaa..
  .aaaaaaa.
  .aaaaaaa.
  aaaaaaaaa
  bbbbbbbbb`);
const ropeY = x => { const u = (x - 61) / 42; return Math.round(lerp(45, 41, u) + 4.4 * 4 * u * (1 - u) * .8); };
function washing(px, f) {
  const p = new G.Px(W, H);
  /* the pole is a young tree with a fork at the top, and the line lies in the fork */
  p.stamp(102, 38, ['e..d', 'd..b', 'dc.b', '.dcb', '.dc.', '.db.']).rect(103, 44, 1, 27, 'd').rect(104, 44, 1, 27, 'b').set(103, 52, 'b').set(104, 53, 'a').set(103, 61, 'b').set(105, 49, 'c').set(106, 48, 'd'); contour(p);
  for (let x = 61; x <= 103; x++) p.set(x, ropeY(x), x % 3 ? 'e' : 'c');
  cloth(p, 62, ropeY(69) + 1, SHEET, { a: LINEN, b: TRIM }, f, 1); cloth(p, 77, ropeY(83) + 1, SHIRT, { a: BLUE }, f, .7); cloth(p, 91, ropeY(95) + 1, DRESS, { a: RED, b: GOLD }, f, .6);
  [63, 68, 74, 80, 87, 93, 97].forEach(x => p.set(x, ropeY(x), 'E').set(x, ropeY(x) + 1, 'c'));
  px.blit(p, 0, 0);
}

/* ------------------------------------------------------------------------------------------------ fire, smoke, sparks */
const FLAME = [`
  ......u......
  .....uu...u..
  ..u..uvu.uu..
  ..uu.uvvuuvu.
  .uvuuvxvuvvu.
  .uvvuvxxvvxvu
  uvxvvxXxvxXvu
  uvxXxxXXxxXvu
  rvxXXXXXXXxvr`, `
  ...u.....u...
  ...uu...uu...
  ...uvu..uvu..
  .u.uvvu.uvvu.
  .uuvvxvuvxvu.
  uuvvxxvvvxxvu
  uvvxxXxvxXxvu
  uvxXXXXxxXXvu
  rvxXXXXXXXxvr`, `
  .......u.....
  ..u....uu....
  ..uu..uvu..u.
  ..uvu.uvvu.u.
  .uvvuuvxvuuv.
  .uvxvvxxvvvvu
  uvvxxvxXxvxvu
  uvxXXxXXXxXvu
  rvxXXXXXXXxvr`, `
  ....u...u....
  ....uu..uu...
  .u.uvu.uvu...
  .uuuvvuuvvu..
  .uvvvxvvvxvu.
  uuvxxxvvxxvuu
  uvxxXxxxXXxvu
  uvxXXXxXXXxvu
  rvxXXXXXXXxvr`].map(rows);
const WARM = { I: 'a', k: 'a', 5: 'V', 4: 'W', 3: 't', 2: 'J', 1: 'e', a: 'V', b: 'W', c: 't', d: 'J', '@': 'V', T: 'W' };
function glow(p, cx, cy, r) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.3); x <= cx + r * 1.3; x++) { const d = Math.hypot((x - cx) / 1.3, y - cy) + ((x + y) % 2) * .8, c = p.get(x, y); if (d < r && WARM[c]) p.set(x, y, WARM[c]); } }
function smoke(px, x0, y0, f, tones, far, n) {
  const m = new G.Px(W, 26), all = [];
  for (let i = 0; i < n; i++) { const a = mod(f + i * 48 / n, 48) / 48, r = a < .45 ? 1.2 + a * 5 : 3.45 * Math.pow((1 - a) / .55, .8); if (r > .5) all.push([x0 + a * far + 1.3 * Math.sin(i * 2.4 + a * 5), y0 - 1.5 - 7.4 * Math.pow(a, .62) + 1.5 * Math.sin(i * 4.1 + a * 7) * Math.min(1, a * 3), r, a]); }
  all.sort((p, q) => q[3] - p[3]).forEach(([x, y, r]) => { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; m.disc(x, y, r, tones[2]); if (r > 1) m.disc(x - .5, y - .5, r - .6, tones[1]); if (r > 1.8) m.disc(x - r * .35, y - r * .35, r * .45, tones[0]); });
  px.blit(m, 0, 0);
}
function sparks(px, x0, y0, f) {
  const t = f % 16, n = f >> 4;
  if (t < 1) px.stamp(x0 - 5, y0 - 6, ['.....x.....', '.x...x...x.', '..v..X..v..', '...x.X.x...', '....XXX....', 'vxxXXXXXxxv', '...XXXXX...']);
  if (t === 1) px.stamp(x0 - 4, y0 - 4, ['v...x...v', '.........', '...xXx...', 'v.xXXXx.v', '..vxXxv..']);
  for (let i = 0; i < 14; i++) {
    const vx = (hash(i, n, 81) - .5) * 7.4, vy = -1 - hash(i, n, 82) * 3.6, life = 4 + hash(i, n, 83) * 5; if (t > life || t < 1) continue;
    const at = s => [x0 + vx * s, y0 - 2 + vy * s + .33 * s * s], a = at(t), b = at(t - (t < 4 ? .55 : .2)), c = t / life < .3 ? 'X' : t / life < .55 ? 'x' : t / life < .75 ? 'v' : t / life < .9 ? 'u' : 'q'; if (a[1] > y0 + 15) continue;
    px.line(b[0], b[1], a[0], a[1], c);
  }
}

/* ------------------------------------------------------------------------------------------------ small things that grow */
const POPPY = rows(`
  .sr.
  srrq
  rrqp
  .qp.`), DAISY = rows(`
  .w.w.
  wwxww
  .wv2.
  .2.2.`), BELL = rows(`
  .on..
  .nmo.
  on.nm
  nm...`), VIOLA = rows(`
  .A.B.
  zAzAB
  .zxz.
  ..y..`), MALLOW = rows(`
  ..i...
  .CB...
  .qCi..
  ..hCB.
  .CBqC.
  CBCh..
  qCqiCB
  .ihBCq
  CBhqC.
  qCih..
  .hihi.
  ihhgih
  .ghhg.`), BOX = rows(`
  ..r..C...r...C..
  .srh.CBi.srhiCB.
  hrqihqChirqhiqCi
  ihghihghighihghh
  .h.g..h..g.h..g.`), BUCKET = rows(`
  .eddddc.
  eonnnmcb
  doonnmcb
  cddddccb
  5555554I
  bdcdcbcb
  bdcdcbba
  .bcccba.`), LANTERN = rows(`
  .I.
  IxI
  xXv
  IvI
  .I.`);
const sway = (px, q, x, y, f, by) => { const b = Math.round(gust(x, f) * by); q.forEach((l, j) => px.stamp(x + Math.round(b * (q.length - 1 - j) / (q.length - 1)), y - q.length + 1 + j, [l])); };
/* a tuft of grass: a fan of blades, the dark ones behind, the light ones in front, all from one root */
const BLADE = [[-5, -3, 'h', 'h'], [5, -3, 'h', 'h'], [-3, -6, 'h', 'h'], [2, -7, 'h', 'h'], [4, -5, 'h', 'h'], [-4, -5, 'L', 'j'], [-1, -7, 'L', 'j'], [3, -4, 'L', 'j'], [1, -5, 'L', 'j']];
function tuft(px, x, y, f, size) {
  const g = gust(x, f) * 2.2; BLADE.forEach(([u, v, c, t], i) => { const bx = x + Math.sign(u) * (Math.abs(u) > 2 ? 1 : 0), tx = Math.round(x + u * size + g), ty = Math.round(y + v * size), mx = Math.round(bx + u * size * .4 + g * .25), my = Math.round(y + v * size * .55); px.line(bx, y, mx, my, c).line(mx, my, tx, ty, c).set(tx, ty, t); });
  px.rect(x - 1, y, 3, 1, 'g').set(x - 2, y, 'h').set(x + 2, y, 'h');
}
/* a group of flowers: every one on a stem of its own, the higher ones behind */
function posy(px, x, y, head, spots, f) {
  tuft(px, x, y, f, .9);
  spots.forEach(([dx, h]) => { const b = Math.round(gust(x + dx, f) * 1.7), hw = head[0].length >> 1; for (let j = 0; j < h; j++) px.set(x + dx + Math.round(b * j / h), y - j, j < 2 ? 'g' : 'h'); if (h > 5) px.set(x + dx + 1, y - 2, 'i').set(x + dx + 2, y - 3, 'i'); px.stamp(x + dx + b - hw, y - h - head.length + 2, head); });
}
const WINGS = [['O...O', 'oOkOo', '.nkn.'], ['.O.O.', '.oko.', '.nkn.'], ['..O..', '..Oo.', '..kn.'], ['.O.O.', '.oko.', '.nkn.']];
function butterfly(px, f) { const a = TAU * f / 48, x = Math.round(118 + 9 * Math.sin(a) + 3 * Math.sin(3 * a)), y = Math.round(65 + 5 * Math.sin(2 * a + 1) + 1.5 * Math.sin(8 * a)); shadeAt(px, x + 2, y + 11); shadeAt(px, x + 3, y + 11); px.stamp(x, y, WINGS[f % 4]); }
/* a robin on the ridge of the smithy: looks, hops along, picks at the moss, hops back */
const ROBIN = [rows(`
  .cc..
  ckcc.
  uucccb
  .wucb.
  ..5.5.`), rows(`
  ......
  .cc.b.
  ckcccb
  vuucb.
  ..5.5.`)];
function bird(px, f) {
  const x = f < 14 ? 152 : f < 17 ? 152 - (f - 13) * 2 : f < 34 ? 146 : f < 37 ? 146 + (f - 33) * 2 : 152, up = f === 15 || f === 35 ? 2 : f === 14 || f === 16 || f === 34 || f === 36 ? 1 : 0, peck = [21, 22, 25, 26].includes(f), q = new G.Px(9, 8).stamp(1, 1, ROBIN[peck ? 1 : 0]); contour(q);
  px.blit(f > 28 && f < 44 ? q.flip() : q, x, 14 - up);
}
/* a leaf lets go, rocks down from side to side, lies for a while and is blown away */
function leaf(px, f, start, x0, y0, len, c) { const t = mod(f - start, 48); if (t > len + 10) return; const u = Math.min(1, t / len), x = Math.round(x0 + u * 13 + Math.sin(u * 13) * 4), y = Math.round(y0 + u * 26 + Math.abs(Math.cos(u * 13)) * 1.5), q = Math.cos(u * 13) > 0; if (u < 1) shadeAt(px, x + 1, y0 + 29); if (t > len + 6) { px.set(x + (t - len - 6) * 3, y - (t - len - 6), c[0]); return; } px.stamp(x, y, u === 1 ? [c[0] + c[1] + c[2]] : q ? ['.' + c[0], c[1] + c[2]] : [c[0] + '.', c[1] + c[2]]); }
const MEADOW = [[70, 31], [86, 25], [78, 79], [113, 76], [122, 86], [66, 89], [117, 61], [94, 67], [126, 66], [155, 16], [182, 7], [73, 17], [89, 9]];
const POSIES = [[6, 121, POPPY, [[-4, 6], [4, 5], [0, 9]]], [19, 122, DAISY, [[-3, 5], [4, 6], [1, 9]]], [45, 121, BELL, [[-3, 5], [3, 6]]], [69, 122, DAISY, [[-4, 5], [3, 7]]], [109, 121, POPPY, [[-2, 5], [4, 8]]], [118, 122, VIOLA, [[-3, 6], [4, 5]]], [153, 122, DAISY, [[-3, 5], [4, 7]]], [176, 121, POPPY, [[-5, 5], [5, 7], [0, 10]]], [188, 122, DAISY, [[-3, 6], [2, 8]]]];

/* ------------------------------------------------------------------------------------------------ the picture */
let still, built;
function make() {
  still = ground(); still.dim = new Uint8Array(W * H);
  const worn = (cx, y0, y1, r0, r1) => { for (let y = y0; y <= y1; y++) for (let x = cx - 30; x < cx + 30; x++) { const r = lerp(r0, r1, (y - y0) / (y1 - y0)) + noise(x / 3, y / 2, 33) * 3.4 - 1.7, d = Math.abs(x - cx); if (d < r) still.set(x, y, d > r - 1.2 ? (x < cx ? 'T' : 'R') : noise(x / 6, y / 2, 34) > .6 ? 'Q' : 'P'); } };
  worn(49, 84, 95, 6, 9); worn(158, 82, 95, 20, 23);
  [[12, 101, 'QP', '1'], [31, 106, 'QR', ''], [47, 97, 'QP', ''], [75, 105, 'QP', ''], [97, 98, 'QR', ''], [113, 106, 'QP', ''], [139, 100, 'QP', ''], [158, 105, 'QR', ''], [178, 98, 'QP', '']].forEach(([x, y, c]) => still.set(x, y, c[0]).set(x + 1, y, c[0]).set(x + 2, y, c[1]).set(x, y + 1, 'R').set(x + 1, y + 1, 'T').set(x + 2, y + 1, 'T').set(x + 3, y + 1, 'R'));
  [[27, 95, '12.', '233', '45.'], [122, 96, '.12', '233', '.45'], [168, 107, '12.', '234', '.55'], [64, 108, '122', '334', '.55']].forEach(([x, y, ...r]) => still.stamp(x, y, r));
  shadePoly(still, [[57, 58], [74, 69], [74, 84], [58, 87], [34, 91], [34, 84], [57, 84]]);
  shadePoly(still, [[136, 84], [191, 84], [191, 87], [138, 87]]);
  built = { house: house(), smithy: smithy() };
}
function scene(px, f) {
  if (!still) make();
  px.blit(still, 0, 0); px.dim = still.dim.slice();
  /* the wind in the meadow */
  for (let i = 0; i < 110; i++) { const x = hash(i, 1, 90) * W | 0, y = hash(i, 2, 90) * H | 0; if (gust(x, f) > .8 && 'GL'.includes(px.get(x, y)) && 'GL'.includes(px.get(x + 1, y - 1))) px.set(x + 1, y - 1, i % 4 ? 'L' : 'j').set(x, y, 'L'); }
  MEADOW.forEach(([x, y], i) => tuft(px, x + 4, y, f, i % 3 ? .8 : 1));
  /* the oak and its shade, with spots of light that wander */
  const sh = Math.round(gust(130, f) * 2); shadeOval(px, 130 + sh * .5, 51, 20, 6); [[126, 52], [138, 50], [132, 55], [143, 53]].forEach(([x, y], i) => { if (gust(x + i * 30, f) > .5) px.rect(x, y, 3, 1, 'G').set(x + 1, y - 1, 'G'); });
  px.blit(oak(f), 96, 4); leaf(px, f, 6, 103, 32, 26, 'jih'); leaf(px, f, 32, 112, 34, 22, 'xvt');
  /* washing */
  const wg = Math.round(gust(80, f) * 3); shadePoly(px, [[70, 72], [84 + wg, 71], [87 + wg, 74], [72 + wg, 75]]); shadePoly(px, [[88, 71], [98 + wg, 70], [99 + wg, 72], [90 + wg, 73]]); shadeOval(px, 109, 71, 5, 1);
  washing(px, f);
  /* the smithy: first what is inside, with the light of the fire on it, then the posts and the roof */
  const s = built.smithy.back.clone(), fl = FLAME[(f >> 1) % 4], fr = [0, 1, 2, 1, 0, 2, 1, 1][(f >> 1) % 8]; glow(s, 42, 50, 8 + fr);
  s.rect(35, 52, 15, 1, 'q'); for (let i = 35; i < 50; i++) s.set(i, 52, 'uvqrvuxq'[(i * 5 + (f >> 2)) % 8]);
  s.stamp(36, 44, (f >> 3) % 2 ? fl.map(r => [...r].reverse().join('')) : fl);
  for (let i = 0; i < 4; i++) { const t = mod(f + i * 13, 16), x = 38 + i * 3 + Math.round(1.4 * Math.sin(t * .7 + i)); if (t < 9) s.set(x, 44 - t, t < 4 ? 'v' : t < 7 ? 'u' : 'q'); }
  s.blit(built.smithy.front, 0, 0); for (let y = 46; y < 60; y++) if (y > 48 - fr) s.set(51, y, 'J');
  px.blit(s, 132, 11);
  smoke(px, 173, 14, f, '123', 34, 12);
  bird(px, f);
  /* the house: a cat, a curtain, a lantern, flowers */
  px.blit(built.house, 2, 8);
  { const q = new G.Px(20, 16), X = -12 + 4.5 * f, look = f % 24 === 9 ? 3 : X < 8 ? 0 : X < 34 ? 1 : f < 40 ? 2 : 1; q.stamp(5, 3, rows(CAT[look])); px.blit(q, 14, 42); const tx = [0, 1, 1, 0, -1, -1][(f >> 2) % 6], tl = [[0, 0], [0, 1], [0, 2], [tx, 3], [tx, 4], [tx * 2, 5], [tx * 2, 6]]; tl.forEach(([a, b], i) => px.set(24 + a, 52 + b, i === 6 ? 'w' : 'J').set(25 + a, 52 + b, i === 6 ? '1' : 't')); }
  for (let j = 0; j < 12; j++) { const a = Math.round((gust(14, f) * 2.6 + .7 * Math.sin(TAU * (f / 12 - j / 10))) * j / 11); px.set(14 + a, 41 + j, 'w').set(15 + a, 41 + j, j % 5 === 4 ? '1' : 'w').set(16 + a, 41 + j, '2'); if (j > 7) px.set(13 + a, 41 + j, '1'); }
  [[13, 64, 13, 13, 20], [44, 46, 9, 7, 27]].forEach(([x, y, w, h, t]) => { const c = (f - t) * 3; if (c > 0) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j === c || i + j === c + 1 || i + j === c - 3) && 'lmno'.includes(px.get(x + i, y + j))) px.set(x + i, y + j, i + j === c + 1 ? 'O' : 'o'); });
  px.stamp(40 + (gust(40, f) > .7 ? 1 : 0), 63, LANTERN); px.set(41, 62, 'I').set(40, 62, 'I');
  sway(px, BOX, 11, 78, f, 1.2);
  sway(px, MALLOW, 57, 92, f, 2); sway(px, MALLOW, 62, 90, f + 3, 2); sway(px, MALLOW, 0, 92, f, 2); posy(px, 12, 93, DAISY, [[-3, 3], [3, 4]], f); posy(px, 28, 93, VIOLA, [[-3, 4], [3, 3]], f);
  /* child and dog */
  const up = kidAt(f)[0]; shadeOval(px, 88, 88, 7 - up * .4, 1.6); shadeOval(px, 107, 89, 8, 1.6);
  px.blit(kid(f), 84 - 14, 88 - 34); px.blit(dog(f), 103 - 13, 89 - 20);
  /* the smith at his anvil */
  shadeOval(px, 152, 90, 9, 1.8); shadeOval(px, 167, 90, 10, 2); shadeOval(px, 180, 91, 7, 1.6);
  px.blit(contour(new G.Px(10, 10).stamp(1, 1, BUCKET)), 173, 82); px.set(176 + (f >> 2) % 3, 84, 'O');
  const an = contour(new G.Px(16, 17).stamp(1, 1, ANVIL)); px.blit(an, 140, 74);
  const t = f % 16; px.stamp(144, 74, [t < 3 ? 'vxXXXxxv' : t < 8 ? 'uvxxxvvu' : 'quvvvuuq']);
  px.blit(smith(f), 162 - 24, 90 - 46);
  sparks(px, 149, 74, f);
  butterfly(px, f);
  /* the woman on the path */
  const X = Math.floor(4.5 * f) - 12, bob = [0, 1, 0, -1][f % 4]; shadeOval(px, X + 5, 104, 10 - bob, 2);
  { const t = f % 4, x0 = Math.floor(4.5 * (f - t)) - 12 + 6; if (t < 3) [[-1, 0], [-3, 0], [3, 1]].forEach(([a, b], i) => px.set(x0 + a - t * (i < 2 ? 1 : -1), 103 - b - t * (i === 1 ? 1 : 0), t < 2 ? 'Q' : 'P')); }
  px.blit(woman(f), X - 17, 104 - 38);
  /* in front of everything */
  POSIES.forEach(([x, y, q, at]) => posy(px, x, y, q, at, f));
  smoke(px, 47, 11, f, 'w12', 54, 16);
}
/* ------------------------------------------------------------------------------------------------ things to hold: 16 x 16, the picture in the middle 14 x 14, its line around it; what glows, steams or glints comes on top and has no line */
const AXE = rows(`
  ....w11.......
  ..w1123...cd..
  .w122233.dcb..
  .1212233EdEb..
  w1221233dEb...
  1122323EdE33..
  .1233.EdEb343.
  ..33.dcbE.34..
  ....dcb.......
  ...dcb........
  ..dcb.........
  .dcb..........
  dcb...........
  cb............`), KORB = rows(`
  ....eeddd.....
  ..ed.....cc...
  .ed.......cb..
  .d.........b..
  .d..sr..jh.b..
  .c.srrqEihhb..
  .cihrqJEEJjhb.
  EEeeEeeeEeedec
  cddbeddbdccbcb
  .bcddbcddbccb.
  .ddbcddbcccba.
  ..cddbcdcbcb..
  ..bbcccbbcba..
  ...abbbbbba...`), LOGS = rows(`
  ...cb....dc...
  ..dccb..dccb..
  .2.bcdcbdcb.2.
  1232bbdcbb1232
  234.1232.2344.`), BLAZE = [`
  ....u.....
  ...uu..u..
  ...uvu.uu.
  .u.uvvuvu.
  .uuvxvuvvu
  uuvxxvvxvu
  uvxxXxxxvu
  uvxXXXXxvu
  ruvxXXXvur
  .ruuvvuur.`, `
  .....u....
  .u..uu....
  .uu.uvu...
  .uvuuvvu.u
  uuvvuvxvuu
  uvxvvxxvvu
  uvxxxXxxvu
  uvxXXXXxvu
  ruvxXXXvur
  .ruuvvuur.`, `
  ...u......
  ...uu..u..
  ..uvu.uu..
  u.uvvuuvu.
  uuuvxvuvvu
  uvvxxvvxvu
  uvxxXXxxvu
  uvxXXXXxvu
  ruvxXXXvur
  .ruuvvuur.`, `
  ......u...
  ..u...uu..
  ..uu.uvu..
  .uvuuvvuu.
  .uvvuvxvvu
  uuvxvvxxvu
  uvxxxXXxvu
  uvxXXXXxvu
  ruvxXXXvur
  .ruuvvuur.`].map(rows), BOWL = rows(`
  ..........dc..
  .........dc...
  ...JJJJJdcJ...
  .JJrtrrtcbrJt.
  JtrruirrtrurrW
  JttrrtrjrrrttW
  tJtJJJJJJJttWV
  .tJJttttttWWV.
  .WttttttWWWV..
  ..WWtttWWVV...
  ...VVWVVVa....`), ENGINE = rows(`
  .4554.........
  .2345.........
  ..34...xv.....
  ..34..xvvt....
  .HHHFFFFFFFD..
  HHFxFFFFxFFDD.
  HFFxFFFFxFFDD.
  FFFvFFFFvFFDDf
  DDDtDDDDtDDDf.
  .5555...444...
  .5kk5..4..4...
  .5kk54444444..
  23333333333445
  4555555555555I`), BULB = rows(`
  ....rrrrr.....
  ..rrbbbbbrr...
  ..rbhhbbbbsr..
  .rbhhbbbbbbsr.
  .rbhbbfbfbbsr.
  .rbbbbfbfbbsr.
  .rbbbbfffbssr.
  ..rbbbbfbbsr..
  ...rsbbfbsr...
  ....rsbfsr....
  .....2233.....
  .....1234.....
  .....4445.....
  ......5I......`);
const wag = [0, .7, 1, .7, 0, -.7, -1, -.7];
const ICONS = {
  stone_axe(px, f) {
    px.stamp(1, 1, AXE); contour(px); const c = 3 + f * 2, UP = { 4: '3', 3: '2', 2: '1', 1: 'w', w: 'w' };
    if (f && f < 7) for (let y = 1; y < 11; y++) for (let x = 1; x < 15; x++) if ((x + y === c || x + y === c + 1) && UP[px.get(x, y)] && (x < 8 || y > 5)) px.set(x, y, x + y === c ? 'w' : UP[px.get(x, y)]);
    if (f === 3) px.set(3, 3, 'w').set(2, 3, 'w').set(4, 3, 'w').set(3, 2, 'w').set(3, 4, 'w'); if (f === 4) px.set(3, 3, 'O');
  },
  basket(px, f) { const a = wag[f], b = wag[(f + 7) % 8]; KORB.forEach((r, j) => px.stamp(1 + (j < 4 ? Math.round(a) : j < 7 ? Math.round(b * .7) : 0), 1 + j, [r])); contour(px); },
  campfire(px, f) { const q = new G.Px(16, 16).stamp(1, 10, LOGS); contour(q); px.blit(q, 0, 0); const b = BLAZE[f % 4]; px.stamp(3, 2, f > 3 ? b.map(r => [...r].reverse().join('')) : b); px.stamp(1, 13, ['1232......1232', '234.1232.2344.']); const s = [[5, 3], [5, 1], [4, 0], null, [11, 4], [12, 2], [12, 0], null][f]; if (s) px.set(s[0], s[1], f % 4 ? 'v' : 'x'); },
  stew(px, f) { px.stamp(1, 4, BOWL); contour(px); const b = [[5, 9, 'x'], [5, 9, 'X'], [5, 8, 'X'], null, [10, 8, 'x'], [10, 8, 'X'], [10, 7, 'X'], null][f]; if (b) { px.set(b[0], b[1], b[2]); if (f % 4 === 2) px.set(b[0] + 1, b[1], 'x').set(b[0], b[1] + 1, 's'); } [[4, 0], [7, 3]].forEach(([x, k]) => { for (let y = 0; y < 6; y++) { const t = mod(y + f + k, 8); if (t < 5) px.set(x + Math.round(1.1 * Math.sin((y + k) * 1.15)), y, t === 0 || t === 4 ? '2' : y < 2 ? '1' : 'w'); } }); },
  bell(px, f) {
    const hw = [1.2, 2, 2.6, 2.9, 3.1, 3.3, 3.6, 3.9, 4.4, 5], a = wag[f] * 1.7, c = wag[(f + 6) % 8] * 2.4;
    px.rect(Math.round(7 + a + c * .4), 13, 2, 2, 'W').set(Math.round(7 + a + c * .4), 13, 'J');
    hw.forEach((w, j) => { const cx = 7.5 + a * (j + 1) / 10, y = 3 + j; for (let x = 0; x < 16; x++) { const u = (x - cx) / w; if (Math.abs(u) > 1) continue; px.set(x, y, j === 8 ? (u < -.6 ? 'v' : u < .2 ? 't' : 'W') : u < -.72 ? 'v' : u < -.3 ? 'X' : u < .12 ? 'x' : u < .55 ? 'v' : u < .82 ? 't' : 'W'); } });
    px.rect(3, 1, 10, 1, 'd').rect(3, 2, 10, 1, 'b').rect(7, 2, 2, 1, '4'); contour(px);
  },
  wheel(px, f) {
    const th = f / 8 * Math.PI / 3;
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) {
      const u = x - 7.5, v = y - 7.5, d = Math.hypot(u, v), l = (-u * .6 - v * .8) / (d || 1); if (d > 7.05) continue;
      px.set(x, y, d > 6.2 ? (l > .5 ? '1' : l > -.3 ? '3' : '5') : d > 4.95 ? (l > .55 ? 'e' : l > -.2 ? 'd' : 'c') : l > .1 && d > 3.9 ? 'k' : 'a');
    }
    for (let k = 0; k < 6; k++) { const an = th + k * Math.PI / 3, c = Math.cos(an), n = Math.sin(an); for (let r = 1.6; r < 5; r += .5) px.set(7.5 + c * r, 7.5 + n * r, n > .3 ? 'c' : c < -.2 || n < -.5 ? 'e' : 'd'); px.set(7.5 + Math.cos(an + .52) * 6.6, 7.5 + Math.sin(an + .52) * 6.6, 'I'); }
    px.rect(7, 6, 2, 4, 'c').rect(6, 7, 4, 2, 'c').rect(7, 6, 2, 1, 'e').rect(6, 7, 1, 2, 'e').rect(7, 7, 2, 2, '4').set(7, 7, 'w');
    contour(px);
  },
  steam_engine(px, f) {
    px.stamp(1, 2, ENGINE); contour(px); const th = f / 8 * Math.PI / 2, w = new G.Px(16, 16), cx = 10.5, cy = 10;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * .6 - v * .8) / (d || 1); if (d < 3.7) w.set(x, y, d > 2.5 ? (l > .5 ? 's' : l > -.35 ? 'r' : 'q') : 'a'); }
    contour(w); for (let k = 0; k < 4; k++) { const an = th + k * Math.PI / 2; w.line(cx, cy, cx + Math.cos(an) * 2.2, cy + Math.sin(an) * 2.2, 'r'); } w.set(10, 10, 'x').set(11, 10, 'v'); px.blit(w, 0, 0);
    px.set(3, 12, f % 2 ? 'v' : 'u').set(4, 12, f % 3 ? 'x' : 'v').set(3, 13, 'u').set(4, 13, f % 2 ? 'u' : 'v');
    for (let i = 0; i < 2; i++) { const t = mod(f + i * 4, 8), x = Math.round(3 + t * 1.1), y = Math.round(1.6 - t * .3); if (t > 6) continue; if (t < 1 || t > 5) px.set(x, y, '1').set(x + 1, y, '2'); else px.rect(x - 1, y - 1, 3, 3, '1').set(x - 1, y - 1, '.').set(x + 1, y - 1, '.').set(x, y - 1, 'w').set(x - 1, y, 'w').set(x, y, 'w').set(x + 1, y + 1, '2').set(x, y + 1, '2').set(x - 1, y + 1, '.'); }
  },
  light_bulb(px, f) {
    const n = [0, 0, 1, 2, 3, 3, 2, 1][f], m = [{ r: '2', b: 'O', h: 'w', s: 'o', f: 't' }, { r: 'e', b: 'E', h: 'w', s: 'e', f: 'u' }, { r: 'v', b: 'x', h: 'w', s: 'v', f: 'w' }, { r: 'x', b: 'X', h: 'w', s: 'x', f: 'w' }][n];
    px.stamp(1, 1, BULB.map((r, j) => j > 9 ? r : r.replace(/./g, c => m[c] || c))); contour(px);
    if (n === 3) [[1, 2], [0, 6], [13, 2], [14, 6], [2, 11], [13, 11]].forEach(([x, y]) => px.set(x, y, 'x'));
  }
};

module.exports = { name: 'Adventure', pal, w: W, h: H, n: N, ms: 90, draw: scene, icons: Object.keys(ICONS).map(id => ({ id, draw: ICONS[id] })) };
