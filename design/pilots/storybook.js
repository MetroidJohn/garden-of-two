/* Garden of Two in the style of a storybook. One moving postcard (192 x 120, 48 frames of 90 ms) and eight items.
   How to draw like this: storybook.md. Everything here is whole pixels in 63 colours; light comes from the top left.

   1  colours       PAL, and for each colour the line that goes around it (LINE) and what it becomes in the shade (SHADE)
   2  the kit       rim (the coloured outline), shade, tiles, thatch, foliage, blossoms, limb, lean, turn, fire, smoke, cloth
   3  the pictures  ground, oak, house, smithy, washing, people, dog, small things
   4  the scene, the items */
'use strict';
const G = globalThis.G, N = 48, TAU = Math.PI * 2;

/* ---- 1  colours. Every family runs from a warm light to a cool, plum or blue, shade ---- */
const PAL = {
  w: '#fffaec', W: '#f9ebd0', v: '#eccfb4', V: '#cda5a1', u: '#96708b',                    // paper, cream, plaster and its shadows
  a: '#ffe2a4', b: '#f1be70', c: '#d49551', d: '#ab6a42', e: '#7d483b', f: '#552f3a',      // straw, honey, wood, bark
  p: '#ffbd98', q: '#ee8b64', r: '#d2604e', R: '#a03f4b', Q: '#6a2b45',                    // coral, red, wine
  x: '#fff6c6', y: '#ffdd6e', Y: '#f9b044', o: '#e87f38', t: '#bb5637',                    // butter, gold, orange, copper
  j: '#e3f0a2', J: '#c9e388', g: '#acd170', h: '#8cbc62', H: '#69a25b', i: '#478555', I: '#316555', U: '#264b52',   // greens
  l: '#e4f6ee', m: '#aedce2', n: '#74b4d2', N: '#4c86b5', M: '#3a5e90', L: '#303e6c',      // blues
  A: '#ebc4dd', B: '#bd94c8', C: '#8862a4', D: '#5a4178', E: '#3b2b53',                    // lilac to plum
  P: '#ffdad2', k: '#f8a7b0', K: '#d8708e',                                                // pinks
  1: '#f4efe7', 2: '#d5cdcd', 3: '#aba1ae', 4: '#7d748f', 5: '#554d6d', 6: '#393050',      // stone, iron
  7: '#9addc4', 8: '#53ac9d', 9: '#32747c',                                                // sea green
  ':': '#f8e2b2', ';': '#edcc94', ',': '#d9ab76', _: '#b48059',                            // the path
  S: '#ffe9d1', s: '#fccda7', z: '#eca17f', T: '#dc9e74', X: '#bd7c59', Z: '#b2624f',      // skin, from light to brown, and the line around it
  0: '#3c2439'                                                                             // eyes, the darkest there is
};

/* The line around a thing is a dark, warm tone of the thing itself: first where it is in the shade, then where the light falls on it. */
const LINE = {
  w: 'uV', W: 'uV', v: 'uV', V: 'Du', u: 'Du', a: 'ec', b: 'ed', c: 'ed', d: 'fe', e: 'fe', f: '00', p: 'Rr', q: 'QR', r: 'QR', R: 'QQ', Q: 'EQ',
  x: 'tY', y: 'to', Y: 'et', o: 'et', t: 'fe', j: 'iH', J: 'iH', g: 'iH', h: 'Ii', H: 'Ii', i: 'UI', I: 'UU', U: 'EU',
  l: 'MN', m: 'MN', n: 'LM', N: 'LM', M: 'LL', L: 'EL', A: 'DC', B: 'DC', C: 'ED', D: 'ED', E: 'EE', P: 'RK', k: 'QK', K: 'QR',
  1: '54', 2: '54', 3: '54', 4: '65', 5: '66', 6: 'E6', 7: '99', 8: 'U9', 9: 'UU', ':': 'ed', ';': 'ed', ',': 'ed', _: 'fe',
  S: 'Zz', s: 'ZZ', z: 'fZ', Z: 'fZ', T: 'fe', X: 'fe', 0: '00'
};
/* One step darker: what a shadow does to the ground, a wall or a roof it falls on. */
const SHADE = { j: 'g', J: 'h', g: 'h', h: 'H', H: 'i', i: 'I', I: 'U', ':': ',', ';': ',', ',': '_', _: 'e', w: 'v', W: 'v', v: 'V', V: 'u', y: 'Y', x: 'b', a: 'c', b: 'c', c: 'd', d: 'e', e: 'f', k: 'K', P: 'k', p: 'q', q: 'r', r: 'R', R: 'Q', A: 'B', B: 'C', 1: '3', 2: '3', 3: '4', 4: '5' };

/* ---- 2  the kit ---- */
const Px = G.Px, rows = r => Px.rows(r), R = Math.round, hash = G.hash, mod = (a, n) => ((a % n) + n) % n, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wave = (f, period, phase) => Math.sin((f / period + (phase || 0)) * TAU), smooth = t => t * t * (3 - 2 * t), once = fn => { let v; return () => v || (v = fn()); };
function noise(x, y, s) { const x0 = Math.floor(x), y0 = Math.floor(y), u = smooth(x - x0), v = smooth(y - y0); return lerp(lerp(hash(x0, y0, s), hash(x0 + 1, y0, s), u), lerp(hash(x0, y0 + 1, s), hash(x0 + 1, y0 + 1, s), u), v); }
/* One wind for the whole picture: a wave 130 pixels long that comes by every 24 frames, from the left to the right. Leaves, grass and flowers lean when it reaches them. */
const wind = (x, y, f) => wave(f, 24, -(x + y * .4) / 130), bend = (x, y, f) => { const w = wind(x, y, f); return w > .4 ? 1 : w < -.8 ? -1 : 0; };

/* The storybook outline: one pixel on the outside, in the colour of what it goes around, dark below and on the right, lighter above and on the left. */
function rim(px) {
  const add = [];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    if (px.get(x, y) !== '.') continue;
    const l = px.get(x - 1, y), r = px.get(x + 1, y), u = px.get(x, y - 1), d = px.get(x, y + 1), dark = u !== '.' ? u : l !== '.' ? l : '', lit = d !== '.' ? d : r;
    if (dark || lit !== '.') add.push([y * px.w + x, dark ? (LINE[dark] || 'ff')[0] : (LINE[lit] || 'ff')[1]]);
  }
  for (const [i, c] of add) px.d[i] = c;
  return px;
}
/* Everything inside a shape one step darker; an oval of shade; a shape filled by a function. */
function shade(px, x0, y0, x1, y1, inside) { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (inside(x, y)) { const c = px.get(x, y); if (SHADE[c]) px.set(x, y, SHADE[c]); } return px; }
const pool = (px, cx, cy, rx, ry) => shade(px, cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x - cx) / (rx + .3), b = (y - cy) / (ry + .3); return a * a + b * b <= 1; });
function region(px, x0, y0, x1, y1, fn) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = fn(x, y); if (c && c !== '.') px.set(x, y, c); } return px; }
/* A picture turned by a small angle around a point, by three shears: every pixel stays a pixel and none is lost. */
function turn(q, angle, cx, cy) {
  const t = -Math.tan(angle / 2), s = Math.sin(angle), o = new Px(q.w, q.h);
  for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.get(x, y); if (c === '.') continue; let a = x - cx, b = y - cy; a += R(b * t); b += R(a * s); a += R(b * t); o.set(a + cx, b + cy, c); }
  return o;
}
/* A body that leans: its lowest row stays, the highest goes by that many pixels to the side. */
function lean(p, q, x, y, by) { for (let j = 0; j < q.h; j++) { const s = R(by * (1 - j / Math.max(1, q.h - 1))); for (let i = 0; i < q.w; i++) { const c = q.get(i, j); if (c !== '.') p.set(x + i + s, y + j, c); } } return p; }

/* roofs: small round tiles laid one over the other from the eaves up, so that they follow every sag. tones: bright, middle, shade, line */
const TILE = [rows(['sssssl', 'smmmms', 'bmmmms', 'bbmmms', '.bmms.', '..ll..']), rows(['ssssll', 'smmmms', 'mmmmms', 'mmmmms', '.mmms.', '..ll..']), rows(['ssssll', 'bbmmms', 'bbbmms', 'bbbmms', '.bbms.', '..ll..'])];
function tiles(p, x0, x1, top, bottom, tones, seed, inside) {
  const paint = TILE.map(t => t.clone().swap({ b: tones[0], m: tones[1], s: tones[2], l: tones[3] })), n = R((bottom((x0 + x1) / 2) - top((x0 + x1) / 2)) / 4);
  for (let r = n; r >= 0; r--) for (let c = -1; c <= (x1 - x0) / 6 + 1; c++) {
    const cx = x0 + c * 6 + (r & 1) * 3, y = R(lerp(top(cx + 3), bottom(cx + 3), r / n)) - 5 + (hash(c, r, seed + 5) < .2 ? 1 : 0), k = hash(c, r, seed), q = paint[k < .14 ? 2 : k > .6 ? 1 : 0];
    for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const l = q.get(i, j); if (l !== '.' && inside(cx + i, y + j)) p.set(cx + i, y + j, l); }
  }
}
/* thatch: bundles of straw, laid like tiles */
const BUNDLE = [rows(['dcdccd', 'cbcbbc', 'babbbc', 'babcbc', 'aabcbc', 'abbcbd', 'a.bc.d', '..d...']), rows(['cdccdc', 'bcbbcc', 'babbbc', 'abbbbc', 'abbbcc', 'cbbbcd', '.bab.d', '..c...']), rows(['cccdcd', 'babbcb', 'babbbb', 'aabbbc', 'aabbcc', 'ab.bcd', 'a..b.d', '....d.'])];
function thatch(p, x0, x1, top, bottom, seed, inside) {
  const n = R((bottom((x0 + x1) / 2) - top((x0 + x1) / 2)) / 5);
  for (let r = n; r >= 0; r--) for (let c = -1; c <= (x1 - x0) / 6 + 1; c++) { const cx = x0 + c * 6 + (r & 1) * 3, y = R(lerp(top(cx + 3), bottom(cx + 3), r / n)) - 7 + (hash(c, r, seed + 5) < .3 ? 1 : 0), q = BUNDLE[Math.floor(hash(c, r, seed) * 3)]; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const l = q.get(i, j); if (l !== '.' && inside(cx + i, y + j)) p.set(cx + i, y + j, l); } }
}

/* foliage: every plant is a handful of round clumps, the low and far ones first. A clump is dark underneath, then two or three quiet tones that move up and to the left, and single leaves only where the light falls.
   clump: middle x y, half width, half height, 1 lighter or -1 darker than the others. A ramp of seven tones makes it summer or autumn */
const GREEN = ['U', 'I', 'i', 'H', 'h', 'J', 'j'], LEAFLET = [['.a.', 'aab', '.b.'], ['.aa', 'abb', '.b.'], ['aa.', 'aab', '..b'], ['.a', 'ab'], ['aa', '.b'], ['.aa.', 'aabb', '.bb.']];
function plant(list, seed, many, gap) {
  return list.map(([cx, cy, rx, ry, m], k) => {
    const n = k + seed * 20, leaves = [];
    for (let i = 0; i < 400 && leaves.length < many; i++) { const x = cx - rx + hash(i, n, 11) * rx * 2, y = cy - ry + hash(i, n, 12) * ry * 2, a = (x - cx) / rx, b = (y - cy) / ry, l = -a * .75 - b; if (a * a + b * b > 1.05 || l < -.6 || leaves.some(q => Math.abs(q[0] - x) < gap && Math.abs(q[1] - y) < gap * .8)) continue; leaves.push([x, y, R(2.8 + (m || 0) + l * 1.7 + (hash(i, n, 13) - .5) * .8), i % 6]); }
    return { cx, cy, rx, ry, m: m || 0, n, leaves: leaves.sort((u, v) => v[1] - u[1]) };
  });
}
function foliage(p, plants, f, ox, oy, ramp) {
  const C = ramp || GREEN, tone = k => C[clamp(k, 0, 6)], go = (x, y) => { const w = wind(ox + x, oy + y, f); return w > .5 ? 1 : w < -.85 ? -1 : 0; };
  for (const { cx, cy, rx, ry, m, n, leaves } of plants) {
    [[.5, 1.2, 1, 1], [-.4, -.3, .93, .9], [-rx * .14, -ry * .18, .74, .7], [-rx * .3, -ry * .36, .46, .42]].forEach(([dx, dy, sx, sy], L) => {
      const x = cx + dx, y = cy + dy, a = rx * sx, b = ry * sy, c = tone(1 + m + L), q = R((a + b) * .9); if (a < 1.2) return;
      if (a > 2) p.oval(x, y, a - 1, Math.max(.5, b - 1), c);
      for (let i = 0; i < q; i++) { const w = TAU * (i + hash(i, L + n * 7, 4) * .7) / q, r = Math.min(b * .6, .9 + hash(i, L + n * 7, 5) * 1.3), u = x + Math.cos(w) * (a - r), v = y + Math.sin(w) * (b - r); p.oval(u + go(u, v), v, r, r * .8, c); }
    });
    for (const [x, y, k, i] of leaves) { const w = wind(ox + x, oy + y, f), t = k + (w > .8 && k > 2 ? 1 : 0), s = go(x, y); LEAFLET[i].forEach((r, j) => { for (let g = 0; g < r.length; g++) if (r[g] !== '.') p.set(R(x - 1) + g + s, R(y - 1) + j, tone(Math.max(m < 0 ? 1 : 2, r[g] === 'a' ? t : t - 1))); }); }
  }
  return p;
}
/* sprigs for small things: level 0 (deep shade) to 4 (full light) */
const LEAF = [['U', 'I', 'i'], ['I', 'i', 'H'], ['i', 'H', 'h'], ['H', 'h', 'J'], ['h', 'J', 'j']], SPRIG = once(() => LEAF.map(l => [rows(['.2.', '211', '.0.']), rows(['22.', '110', '.0.']), rows(['.21', '210', '10.'])].map(d => d.clone().swap({ 0: l[0], 1: l[1], 2: l[2] }))));
/* blossoms */
const BLOOM = { r: rows(['.qr', 'qrr', '.R.']), k: rows(['.Pk', 'PkK', '.K.']), w: rows(['.w.', 'wyw', '.W.']), y: rows(['xy.', 'yYo', '.o.']), B: rows(['.A.', 'ABC', '.C.']), n: rows(['.m.', 'mnN', '.N.']), 1: rows(['qr', 'rR']), 2: rows(['Pk', 'kK']), 3: rows(['wW', 'yv']), 4: rows(['xy', 'Yo']), 5: rows(['AB', 'BC']) };
function flower(px, x, y, kind, h, f) { const b = bend(x, y, f); for (let i = 0; i < h; i++) px.set(x + (i > h / 2 ? b : 0), y - i, i ? 'H' : 'i'); if (h > 3) px.set(x + 1, y - 1, 'H').set(x - 1, y - 2, 'h'); px.blit(BLOOM[kind], x - 1 + b, y - h - 2); }

/* fire: tongues that grow and shrink, each at its own moment. x middle, y lowest row; n frames until it repeats */
function fire(p, x, y, w, h, f, n, tongues) {
  for (const [c, part] of [['r', 1], ['o', .84], ['Y', .64], ['y', .44], ['x', .24]]) for (let i = 0; i < tongues; i++) {
    const m = (i - (tongues - 1) / 2) * w / tongues, side = 1 - Math.abs(m) / w * 1.1, hh = h * side * (.8 + .2 * wave(f, n, i * .37)) * part, ww = w / tongues * .82 * (.4 + .6 * part);
    for (let j = 0; j < hh; j++) { const t = j / hh, s = t * t * 1.7 * wave(f, n, i * .31 - t * .35), hw = ww * (t < .3 ? .8 + t * .66 : Math.pow(1 - (t - .3) / .7, .8)); for (let a = Math.ceil(-hw); a <= hw; a++) p.set(x + m + a + s, y - j, c); }
  }
  return p;
}
/* smoke: round puffs that grow, go with the wind and fall apart */
function puff(px, x, y, r) { const X = R(x), Y = R(y); if (r < 1) return px.set(X, Y, '2'); px.oval(X, Y, r, r * .9, '2').oval(X - r * .18, Y - r * .2, r * .8, r * .7, '1'); if (r > 2) px.oval(X - r * .35, Y - r * .4, r * .4, r * .32, 'w'); return px; }
function smoke(px, x, y, f, o) { for (let i = 0; i < o.n; i++) { const t = mod(f - i * N / o.n, N) / o.life; if (t >= 1) continue; const r = t < .7 ? lerp(o.r0, o.r1, Math.pow(t / .7, .6)) : lerp(o.r1, .4, (t - .7) / .3); puff(px, x + o.wind * Math.pow(t, 1.35) * o.life + wave(f, 24, i / o.n) * t * 1.5, y - o.rise * (1 - Math.pow(1 - t, 1.8)), r); } }

/* an arm or a leg in any position: a thick line through the given points, lit on its upper left, shaded on its lower right. tones: light, middle, shade; fat: 0 three pixels, 1 four, 2 five */
const BRUSH = [[[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]], [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1], [-1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1], [-1, 1], [-1, -1], [2, 0], [0, 2], [2, 1], [1, 2]]];
function limb(p, pts, tones, fat) {
  const s = new Px(p.w, p.h), c = new Px(p.w, p.h);
  for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) for (const [a, b] of BRUSH[fat || 0]) s.set(R(lerp(x0, x1, k / n)) + a, R(lerp(y0, y1, k / n)) + b, 'm'); }
  const has = (x, y) => s.get(x, y) !== '.';
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (has(x, y)) c.set(x, y, !has(x, y + 1) || !has(x + 1, y) ? tones[2] : !has(x, y - 1) || !has(x - 1, y) ? tones[0] : tones[1]);
  p.blit(c, 0, 0); return p;
}

/* ---- 3  the pictures ---- */

/* The path runs through the whole picture. */
const pathY = x => 101.5 + 2.2 * Math.sin((x - 20) / 192 * TAU), pathH = x => 7 + 1.1 * Math.sin(x / 31 + 1) + .6 * Math.sin(x / 11);
/* where the things stand: left upper corner of each picture */
const HOUSE = { x: 2, y: 7, w: 64, h: 88 }, OAK = { x: 140, y: 2, w: 46, h: 52 }, SMITHY = { x: 126, y: 40, w: 66, h: 62 };
const ground = once(() => {
  const p = new Px(192, 120), m = (x, y, s) => { const u = x + 14 * noise(x / 19, y / 9, s + 3), v = y + 8 * noise(x / 23 + 9, y / 11, s + 4); return noise(u * .042 + v * .025, v * .085 - u * .02, s) * .68 + noise(u * .11 - v * .06, v * .19 + u * .04, s + 7) * .32; };
  region(p, 0, 0, 191, 119, (x, y) => m(x, y + (hash(x, 3, 5) < .3 ? 1 : 0), 11) > .61 ? 'J' : 'g');
  /* the path: trodden a little into the ground, so its upper bank is dark and its lower one is hidden behind blades of grass */
  const edge = (x, s) => (noise(x / 7, s, 8) - .5) * 2.4;
  for (let x = 0; x < 192; x++) {
    const c = pathY(x), h = pathH(x), up = R(c - h + edge(x, 1)), lo = R(c + h + edge(x, 5));
    p.set(x, up - 1, 'h');
    for (let y = up; y <= lo; y++) { const t = (y - c) / h, n = noise(x / 17 + y * .05, y / 3.4, 31) * .8 + noise(x / 5, y / 2, 12) * .2; p.set(x, y, y === up ? '_' : y === up + 1 ? ',' : n > .6 && Math.abs(t) < .75 ? ':' : n < .24 && t > -.6 ? ',' : ';'); }
    const blade = hash(x, 7, 9); p.set(x, lo + 1, 'h'); if (blade < .3) p.set(x, lo, 'h'); if (blade < .12) p.set(x, lo - 1, 'H'); if (blade > .62) p.set(x, lo + 1, 'H');
  }
  for (const [x, y, s] of [[31, 99, 0], [58, 104, 1], [83, 100, 0], [96, 108, 1], [117, 102, 0], [139, 99, 1], [168, 103, 0], [9, 105, 1], [183, 97, 1]]) p.stamp(x, y, s ? ['12.', '233', '_4_'] : ['23', '3_']);
  /* what stands here throws its shadow to the lower right */
  shade(p, 56, 58, 78, 92, (x, y) => x < 66 + Math.min(9, (y - 58) * .8) - Math.max(0, y - 90) * 3);
  shade(p, 4, 89, 66, 92, (x, y) => y < 92 || (x > 8 && x < 62));
  pool(p, 75, 58, 4, 1); pool(p, 132, 57, 4, 1); pool(p, 87, 62, 7, 1); pool(p, 101, 62, 5, 1); pool(p, 113, 62, 5, 1); pool(p, 122, 61, 3, 1); pool(p, 170, 51, 21, 6); shade(p, 130, 92, 191, 97, (x, y) => x > 132 + (y - 92) * 2 && y < 96);
  return p;
});

/* the oak: 46 x 52, its foot on row 46. The wind goes through its crown as a wave */
const CROWN = once(() => plant([[13, 26, 7, 6, 0], [32, 26, 7, 6, -1], [23, 29, 8, 5, -1], [9, 19, 6, 6, 0], [35, 19, 5, 6, -1], [29, 21, 8, 7, 0], [17, 21, 8, 7, 0], [31, 13, 7, 7, 0], [23, 9, 8, 7, 0], [15, 13, 8, 8, 1]], 1, 20, 2.6));
const TRUNK = rows(['....cd...de....', '....bcd..de....', '.....cdd.def...', '.....bcdddef...', '.....bcddeef...', '.....bcdffef...', '....bccdffef...', '....bcddffeff..', '....bcdedeeef..', '...bccdedeeef..', '...bcddedeeeff.', '..bcddeeddeeef.', '.bcdddededdeeef', 'bccd.def.edd.ef']);
const oak = f => rim(foliage(new Px(OAK.w, OAK.h).blit(TRUNK, 16, 33), CROWN(), f, OAK.x, OAK.y));
/* now and then a leaf falls: from, to, first frame, how long it takes */
const FALL = [[146, 30, 131, 66, 3, 24], [139, 24, 112, 74, 27, 28]], LEAVES = [rows(['.yY', 'Yo.']), rows(['yYo']), rows(['yY.', '.Yo']), rows(['y', 'Y', 'o'])];
function falling(px, f) { for (const [x0, y0, x1, y1, at, n] of FALL) { const k = mod(f - at, N); if (k > n + 9) continue; const t = Math.min(1, k / n), s = Math.sin(k / 14 * TAU); px.blit(k >= n ? LEAVES[1] : LEAVES[Math.floor(k / 2.5) % 4], R(lerp(x0, x1, t) + (t < 1 ? s * 4 : 0)), R(lerp(y0, y1, t) - (t < 1 ? Math.abs(s) * 1.5 : 0))); } }

/* the house: 64 x 88, its foot on row 82 */
const WINDOW = rows(['.ccccccccccccc.', 'cdeeeeeeeeeeede', 'cewWyyyeyyyWwde', 'ceWxxyyeyyyYWde', 'ceWxyyyeyyyYVde', 'ceyxyyyeyyYYYde', 'ceeeeeeeeeeeede', 'ceyxyyyeyyYYYde', 'ceyyyyYeyYYYYde', 'ceyyyYYeYYYYode', 'cdddddddddddddf']);
const WINDOW2 = rows(['.cccccccc.', 'cdeeeeeede', 'ceWxyeyWde', 'cexyyeyYde', 'ceyyyeyYde', 'ceeeeeeede', 'ceyyyeYYde', 'ceyyYeYode', 'cddddddddf']);
const SHUTTER = rows(['789', '789', '999', '789', '789', '789', '789', '999', '789', '789']);
const house = once(() => {
  const p = new Px(HOUSE.w, HOUSE.h), ridge = x => 15 - (x - 24) * .08 + 3 * Math.sin(clamp((x - 22) / 34, 0, 1) * Math.PI), eave = x => 40 + 1.4 * Math.sin(clamp((x - 34) / 24, 0, 1) * Math.PI) - (x > 58 ? (x - 58) * .5 : 0);
  const half = t => 13 * t + 6.2 * Math.pow(t, 2.8), mid = t => 21 + 1.6 * (1 - t) * (1 - t);        // the gable: how wide it is on each side at t (0 at the peak, 1 at the eaves), and where its middle is
  /* chimney, leaning */
  region(p, 42, 1, 58, 20, (x, y) => { const a = x - 45 - R((12 - y) * .17); if (y <= 4) return a < -1 || a > 8 ? '.' : y === 1 ? (a < 0 || a > 7 ? '.' : a < 5 ? 'p' : 'q') : y < 4 ? (a < 2 ? 'q' : a < 7 ? 'r' : 'R') : 'R'; if (a < 0 || a > 7) return '.'; const c = Math.floor((y - 5) / 3), k = mod(a + (c & 1) * 2, 4), line = (y - 5) % 3 === 2; return y === 5 ? 'Q' : line ? (a < 6 ? 'R' : 'Q') : k === 3 ? 'R' : a < 1 ? 'q' : a > 6 ? 'R' : hash(c, a - k, 4) < .3 ? 'q' : 'r'; });
  /* the long roof behind the gable, sagging */
  const inRoof = (x, y) => { const t = (y - 12) / 28, xr = 54.4 + 1.6 * t + 3.5 * t * t * t; return x >= 20 && y >= ridge(x) && y <= eave(x) + .5 && x <= xr; };
  region(p, 20, 8, 63, 42, (x, y) => inRoof(x, y) ? 'R' : '.');
  tiles(p, 21, 62, x => ridge(x) + 4, x => eave(x) + 1, 'qrRQ', 4, inRoof);
  for (let x = 24; x < 56; x++) { const y = Math.ceil(ridge(x)); p.set(x, y, x % 5 === 4 ? 'q' : 'p'); p.set(x, y + 1, x % 5 === 4 ? 'R' : 'q'); p.set(x, y + 2, 'R'); }
  shade(p, 52, 12, 57, 24, (x, y) => x - 51 < (24 - y) * .5 && inRoof(x, y));                        // the chimney's shadow
  shade(p, 24, 16, 46, 42, (x, y) => { const t = (y - 5) / 37; return x < mid(t) + half(t) + 3 && inRoof(x, y); });     // and that of the gable
  /* upper floor and gable; under the eaves it is shady */
  region(p, 6, 10, 57, 55, (x, y) => { const t = (y - 5) / 37; if (y < 42 && x < 38) { const a = Math.abs(x - mid(t)) - half(t); return a > -3 ? '.' : y < 29 ? (y % 4 === 0 ? 'e' : 'd') : x < mid(t) && a > -10 ? 'v' : 'W'; } return y < 40 ? '.' : x > 38 && y < 43 ? 'V' : x > 35 && (y < 45 || x + y * .5 > 74) ? 'v' : 'W'; });
  /* ground floor */
  region(p, 8, 57, 55, 82, (x, y) => y < 60 ? 'V' : y < 62 || x + y * .4 > 78 ? 'v' : 'W');
  /* timber: two pixels, the left or upper one lit */
  const beam = pts => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], up = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]); p.line(a[0], a[1], b[0], b[1], 'd'); p.line(a[0] + (up ? 1 : 0), a[1] + (up ? 0 : 1), b[0] + (up ? 1 : 0), b[1] + (up ? 0 : 1), 'e'); } };
  beam([[8, 39], [35, 39]]); beam([[6, 41], [6, 54]]); beam([[34, 41], [34, 54]]); beam([[55, 42], [55, 47], [56, 48], [56, 54]]);
  beam([[11, 38], [13, 35], [16, 32]]); beam([[31, 38], [29, 35], [26, 32]]);
  beam([[8, 60], [8, 77]]); beam([[27, 60], [27, 77]]); beam([[54, 60], [54, 77]]); beam([[8, 59], [55, 59]]);
  /* the beam the upper floor rests on, with the ends of the joists; it has given way a little in the middle */
  const sag = x => R(1.3 * Math.sin(clamp((x - 6) / 50, 0, 1) * Math.PI));
  region(p, 4, 53, 59, 60, (x, y) => { const v = y - 54 - sag(x); return v === -1 && x > 7 && x < 55 ? 'v' : v < 0 ? '.' : v === 0 ? 'c' : v === 1 ? 'd' : v === 2 ? 'e' : v < 5 && (x + 1) % 8 < 3 ? (v === 3 ? 'd' : 'e') : v < 5 && x > 7 && x < 56 ? 'V' : '.'; });
  /* stone foot: round stones of different size */
  region(p, 7, 77, 56, 82, () => '5');
  for (let r = 0; r < 2; r++) for (let x = 6 + r * 2, i = 0; x < 57; i++) { const w = 3 + Math.floor(hash(i, r, 21) * 4), y = 77 + r * 3; region(p, Math.max(7, x), y, Math.min(56, x + w - 1), y + 2 - (r ? 0 : 1), (a, b) => b === y ? (a - x < w - 1 ? '2' : '3') : a === x ? '2' : '3'); if (w > 3) p.set(x + w - 1, y + 2 - (r ? 0 : 1), '4'); x += w + 1; }
  /* the edges of the gable: courses of shingle, then the board under them */
  let arc = 0, before = 0;
  for (let y = 5; y <= 42; y++) {
    const t = (y - 5) / 37, h = half(t), dh = h - before; before = h; arc += Math.hypot(1, dh);
    for (let i = 0; i < 8; i++) {
      const c = mod(arc - i * dh / Math.hypot(1, dh), 5), l = R(mid(t) - h) + i, r = R(mid(t) + h) - i, tip = i === 0 && c < 1.6 && y > 8;
      if (l <= mid(t) && !tip) p.set(l, y, i > 5 ? 'cd'[i - 6] : c > 4 ? 'R' : i === 5 ? 'R' : 'ppqqr'[i]);
      if (r > mid(t) && !tip) p.set(r, y, i > 5 ? 'de'[i - 6] : c > 4 ? 'Q' : i === 5 ? 'Q' : 'Rrqrr'[i]);
    }
    if (y > 16) { const r = R(mid(t) + h) + 1; if (inRoof(r, y)) p.set(r, y, 'Q'); }
  }
  p.stamp(20, 2, ['..ab..', '.abcd.', '..cd..', '.pqrR.', '.pqrR.', 'pqqrrR', 'RqrrRQ']);
  /* windows */
  p.stamp(19, 29, ['.cddd.', 'cexyYe', 'ceyyYe', 'ceeeee', 'ceyYoe', 'dddddf']);
  p.blit(WINDOW, 14, 41).blit(SHUTTER, 11, 42).blit(SHUTTER, 29, 43).blit(WINDOW2, 42, 43).blit(WINDOW, 33, 62).blit(SHUTTER, 30, 64).blit(SHUTTER, 48, 63);
  /* door */
  region(p, 12, 61, 25, 82, (x, y) => { const a = x - 18.5, b = y < 68 ? y - 68 : 0, q = Math.sqrt(a * a + b * b); if (q > 6.9) return '.'; if (q > 5.8) return a < 0 ? 'c' : 'd'; if (q > 4.8) return a < 0 && y > 64 ? 'e' : 'f'; return a < -3.6 ? '7' : mod(R(a + 5), 3) === 2 ? '9' : a > 3.6 ? '9' : '8'; });
  p.stamp(17, 65, ['eeee', 'exye', 'eyYe', 'eeee']).stamp(22, 73, ['y', 'o']).rect(14, 70, 3, 1, '5').rect(14, 78, 3, 1, '5');
  /* moss where the roof stays wet */
  p.stamp(52, 36, ['.hh....', 'hHHh.h.', 'HiHiHHh', '.i.HiiH']).stamp(26, 17, ['.hJh.', 'HhHhH']).stamp(38, 33, ['.hh', 'hHi', '.i.']);
  rim(p); p.stamp(11, 82, ['1222222222222223', '.44444444444444.']);
  return p;
});
/* what moves on the house */
function box(p, x, y, w, kinds, seed, f) {                                                             // a flower box, x y w: its wood
  const q = new Px(w + 8, 14), s = SPRIG(), b = i => bend(x + i, y, f);
  for (let i = 0; i < w - 1; i += 2) q.blit(s[2 + Math.floor(hash(i, seed, 1) * 3)][Math.floor(hash(i, seed, 2) * 3)], 4 + i - (i ? 0 : 1), 5 + (hash(i, seed, 3) < .4 ? 0 : 1));
  q.rect(4, 8, w, 1, 'c').rect(4, 9, w, 1, 'd').rect(4, 10, w, 1, 'd').rect(4 + w - 1, 8, 1, 3, 'e');
  for (let i = 1; i < w - 2; i += 5) q.blit(s[2 + (i & 1)][i % 3], 4 + i, 7).set(5 + i, 10, 'H');
  for (let i = 0, k = 0; i < w - 1; i += 3, k++) q.blit(BLOOM[kinds[k % kinds.length]], 4 + i + b(i), 3 + (hash(i, seed, 4) < .5 ? 0 : 2));
  p.blit(rim(q), x - 4, y - 8);
}
/* ivy: winding stems with single leaves to the left and the right of them */
const IVYLEAF = [rows(['.Jh.', 'JhhH', '.HHi', '..i.']), rows(['.hH.', 'hHHi', 'HHi.', '.i..']), rows(['.hh.', 'hhHi', '.Hi.']), rows(['hH.', 'HHi', '.i.'])];
const IVY = once(() => { const l = [], stem = []; for (const [x0, y0, x1, y1, swing, s, gap] of [[55, 81, 56, 43, 1.8, 1, 2.7], [51, 81, 52, 62, 1.2, 3, 3], [55, 44, 43, 40, .8, 2, 3]]) { const len = Math.hypot(x1 - x0, y1 - y0), at = q => { const t = q / len; return [lerp(x0, x1, t) + swing * Math.sin(t * 11 + s * 2) * (x0 === x1 || y0 - y1 > 9 ? 1 : 0), lerp(y0, y1, t)]; }; for (let q = 0; q <= len; q += .5) stem.push(at(q)); for (let q = 0, i = 0; q <= len; q += gap, i++) { const [x, y] = at(q), k = hash(i, s, 31); l.push([x + (i & 1 ? .4 : -3.4), y - 2 + k, i & 1 ? 1 + 2 * (k > .5) : 2 * (k > .5)]); } } return { stem, leaves: l }; });
const ROCKER = rows(['..tt.....', '..ttt..o.', '.tttt..o.', '.tttt..o.', '..tt...o.', '.tttttto.', 'ttttttto.', 'ttttttto.', 'ttttttto.', 'ttttttto.']);
const CAT = rows(['5...5..', '55.55..', '555556.', '5y5y56.', '555556.', '.55556.', '.555566', '5555566', '5555566', '4555566']);
function alive(px, f) {
  const X = HOUSE.x, Y = HOUSE.y;
  /* downstairs somebody rocks in a chair: a shape against the lamp, seen only through the panes */
  const who = turn(new Px(15, 12).blit(ROCKER, 3, 1), .16 * wave(f, 24, 0), 7, 11); for (let y = 0; y < 12; y++) for (let x = 0; x < 15; x++) if (who.get(x, y) !== '.' && 'xyYowW'.includes(px.get(X + 33 + x, Y + 62 + y))) px.set(X + 33 + x, Y + 62 + y, who.get(x, y));
  /* the cat on the sill: breathes, blinks, twitches an ear, and its tail never rests */
  const c = CAT.clone(); if (f % 24 > 20 || f === 30) c.swap({ y: '6' }); if (f === 33 || f === 35) c.set(4, 0, '.').set(5, 1, '5'); px.blit(c, X + 21, Y + 41);
  const t = wave(f, 16, 0), u = wave(f, 16, -.12), v = wave(f, 16, -.24); [[27, 50, 0], [27, 51, 0], [28, 52, .4], [28, 53, .8 * t], [28, 54, 1.2 * t], [28, 55, 1.8 * u], [28, 56, 2.4 * u], [28, 57, 3 * v]].forEach(([x, y, d], i) => { const a = X + x + R(i < 3 ? 0 : d); if (i > 2 && i < 7) px.set(a + 1, Y + y, '6'); px.set(a, Y + y, i > 6 ? '4' : '5'); });
  /* ivy, flower boxes */
  const q = new Px(HOUSE.w + 2, HOUSE.h), v2 = IVY(); for (const [x, y] of v2.stem) q.set(x, y, 'i'); for (const [x, y, d] of v2.leaves) q.blit(IVYLEAF[d], R(x + (wind(X + x, Y + y, f) > .6 ? .7 : 0)), R(y)); px.blit(rim(q), X, Y);
  box(px, X + 13, Y + 52, 14, '142', 3, f); box(px, X + 41, Y + 52, 12, '241', 5, f); box(px, X + 32, Y + 73, 17, 'r1k4', 8, f);
  /* a lantern hangs from the end of the beam */
  const l = rows(['...4...', '...4...', '..445..', '.4yY5..', '.4xy5..', '.4yY5..', '..445..']); px.blit(rim(turn(new Px(11, 11).blit(l, 2, 1), .2 * wave(f, 24, .1), 5, 1)), X, Y + 57);
}

/* the smithy: 66 x 62, its floor ends on row 54 */
const smithy = once(() => {
  const p = new Px(SMITHY.w, SMITHY.h), ridge = x => 7 + 2.8 * Math.sin(clamp((x - 13) / 36, 0, 1) * Math.PI) + (x < 13 ? (13 - x) * .3 : 0), eave = x => 26 + 1.8 * Math.sin(clamp((x - 2) / 58, 0, 1) * Math.PI) - (Math.abs(x - 31) > 27 ? 1.5 : 0);
  /* back wall and floor */
  region(p, 6, 24, 58, 54, (x, y) => { if (y < 45) { const k = mod(x + 2, 6), n = Math.floor((x + 2) / 6); return y < 30 ? 'E' : k === 5 ? 'E' : k === 0 && y > 31 ? 'e' : hash(n, y >> 3, 3) < .22 && y > 33 ? 'e' : 'f'; } return y === 45 ? 'E' : y < 48 ? 'e' : noise(x / 6, y / 2, 4) > .55 ? ',' : '_'; });
  /* the forge: a hearth of round stones with a hood */
  region(p, 39, 24, 57, 54, (x, y) => { const w = y < 33 ? 6.5 : 8.8; if (Math.abs(x - 48) > w) return '.'; const row = Math.floor(y / 4), u = x + (row & 1) * 3 + row, k = mod(u, 6), j = y % 4, t = hash(Math.floor(u / 6), row, 7); return j === 3 || k === 5 ? '5' : (j === 0 || k === 0) ? (x < 47 ? '2' : '3') : t < .3 ? '2' : x > 53 ? '4' : '3'; });
  region(p, 41, 33, 55, 44, (x, y) => { const a = x - 48, b = y < 39 ? y - 39 : 0, q = Math.sqrt(a * a + b * b); return q > 6.6 ? '.' : q > 5.7 ? '6' : y > 42 ? 'Q' : 'E'; });
  region(p, 38, 45, 58, 47, (x, y) => y === 45 ? (x < 50 ? '1' : '2') : y === 46 ? '3' : '5');
  /* tools on the wall */
  p.stamp(12, 31, ['.3.3.....', '3...3....', '3...3.334', '.3.3.2334', '..4....c.', '.4.4...c.', '.4.4...c.', '.4.4...c.']);
  /* posts, not quite straight */
  for (const [x, l] of [[6, -1], [56, 1]]) for (let y = 24; y <= 54; y++) { const s = R(1.4 * l * Math.sin((y - 24) / 30 * 1.6)); p.set(x + s, y, 'c').set(x + 1 + s, y, 'd').set(x + 2 + s, y, 'e'); }
  p.rect(6, 27, 53, 1, 'd').rect(6, 28, 53, 1, 'e'); p.stamp(9, 29, ['de...', 'dde..', '.dde.', '...e.']).stamp(52, 29, ['...de', '..dde', '.dde.', '.e...']);
  /* roof, a short chimney looks out of it */
  region(p, 47, 1, 56, 18, (x, y) => { const a = x - 48; if (y < 4) return y === 1 ? (a < 0 || a > 6 ? '.' : a < 4 ? '1' : '2') : a < 1 ? '2' : a < 6 ? '3' : '4'; if (a < 0 || a > 6) return '.'; const row = Math.floor((y - 4) / 3), k = mod(a + (row & 1) * 2, 4); return y === 4 ? '5' : (y - 4) % 3 === 0 || k === 3 ? '5' : a < 2 ? '2' : a > 4 ? '4' : '3'; });
  const inside = (x, y) => { const t = clamp((y - 6) / 20, 0, 1), xl = 12 - 11.5 * Math.pow(t, .8), xr = 50 + 11.5 * Math.pow(t, .8); return y >= ridge(x) && y <= eave(x) + 2 && x >= xl && x <= xr; };
  region(p, 0, 4, 63, 30, (x, y) => inside(x, y) ? (y > eave(x) - 1 ? 'd' : 'c') : '.');
  thatch(p, 0, 63, x => ridge(x) + 6, x => eave(x) + 1, 9, inside);
  for (let x = 11; x <= 51; x++) { const y = R(ridge(x)) - 2, k = mod(x, 8); p.set(x, y, 'a').set(x, y + 1, 'a').set(x, y + 2, 'b').set(x, y + 3, k < 7 ? 'b' : 'c').set(x, y + 4, k > 1 && k < 6 ? 'c' : 'd'); if (k === 3) p.set(x - 1, y, 'd').set(x, y + 1, 'd').set(x + 1, y + 2, 'd').set(x + 2, y + 3, 'd'); if (k === 6) p.set(x - 1, y + 3, 'd').set(x, y + 2, 'd'); }
  p.stamp(4, 20, ['..hh.', '.HhHh', 'iH.i.']).stamp(30, 22, ['.hh', 'Hh.']);
  return rim(p);
});
/* what stands near a fire turns warmer */
const WARM = { E: 'Q', f: 't', Q: 't', e: 'd', d: 'c', 5: 'e', 4: 'd', 3: 'c', 2: 'b', 1: 'a', 6: 'Q', _: 'c', ',': 'b' };
const ANVIL = rim(new Px(17, 15).stamp(1, 1, ['.1112222222223.', '32233333333333.', '.4334444444445.', '....455334455..', '......4334.....', '.....433344....', '....43333445...', '..bbabbbbbcc...', '.dcbbbbbbbccd..', '.dddccccccdde..', '.dedddedddeee..', '.dedddedddeee..', '..ddeddeddee...']));
const BUCKET = rim(new Px(10, 9).stamp(1, 1, ['.bbbbbb.', 'bmmnnmmd', 'cbccccdd', '3444445.', '.ccccdd.', '.344445.', '..cccd..']));
function forge(px, f) {
  const X = SMITHY.x, Y = SMITHY.y, k = f % 16, r = 11 + .8 * wave(f, 12, 0) + .7 * wave(f, 8, .3);
  px.blit(smithy(), X, Y);
  region(px, X + 32, Y + 30, X + 58, Y + 54, (x, y) => { const a = x - X - 48, b = (y - Y - 40) * 1.05, q = Math.sqrt(a * a + b * b), c = px.get(x, y); return q < r && x < X + 58 ? WARM[c] : '.'; });
  region(px, X + 43, Y + 42, X + 53, Y + 44, (x, y) => 'oYtoyrYo'[mod(x * 3 + y * 5 + (hash(x, y, f >> 2) < .3 ? 1 : 0), 8)]);
  fire(px, X + 48, Y + 42, 12, 10, f, 12, 4);
  px.blit(rim(turn(new Px(11, 11).stamp(3, 1, ['..5..', '.4.4.', '3...4', '3...4', '3...4', '.3.4.']), .22 * wave(f, 24, .4), 5, 1)), X + 21, Y + 28);
  px.blit(BUCKET, X - 1, Y + 47); px.set(X + 3 + (f >> 3 & 1), Y + 49, 'l');
  /* the anvil gives a little under the blow, and for a moment everything around it is bright */
  const cx = X + 34, gy = Y + 54, ox = cx - 17, oy = gy - 13, down = k === 0 ? 1 : 0;
  if (k < 2) region(px, ox - 12, oy - 9, ox + 12, oy + 12, (x, y) => Math.hypot(x - ox, y - oy) < 11 - k * 3 && y > Y + 29 && y < gy ? WARM[px.get(x, y)] : '.');
  px.blit(ANVIL, X + 7, Y + 41 + down); px.stamp(X + 12, Y + 41 + down, [k < 3 ? 'xxxxyyYYr' : k < 8 ? 'YyyyyYYor' : 'oYYYYoorR']);
  /* the way of the hammer in the one fast frame */
  if (k === 15) for (const [r, from, thick] of [[24, .02, 1], [20.5, .16, 2], [17, .4, 2], [14.5, .62, 1]]) for (let i = from * 60; i <= 60; i++) { const t = i / 60, a = lerp(-1.3, -2.36, t); for (let q = 0; q < thick; q++) px.set(cx - 4 + Math.cos(a) * (r - q), gy - 14 + Math.sin(a) * (r - q), t > .72 ? 'w' : t > .42 ? '1' : '2'); }
  /* the fire paints his back */
  const s = smith(f), warm = { u: 'q', D: 'o', V: 'p', v: 'p', 0: 't', f: 't', e: 'o' }, back = []; for (let y = 22; y < 42; y++) { let x = 49; while (x > 30 && s.get(x, y) === '.') x--; if (x > 40 && hash(y >> 2, f >> 2, 3) < .8 && warm[s.get(x, y)]) back.push([x, y]); } back.forEach(([x, y]) => s.set(x, y, warm[s.get(x, y)]));
  px.blit(s, X - 2, Y + 6);
  if (k < 2) for (let i = 0; i < 11; i++) { const a = -3.5 + i * .38 + k * .19, n = (i % 2 ? 6 : 9) - k * 2; if (Math.abs(a + 1.75) < .5) continue; for (let q = k ? 5 : 3; q < n; q++) px.set(ox - 3 + Math.cos(a) * q * 1.15, oy + 1 + Math.sin(a) * q * .85, q < 5 ? 'w' : q < 7 ? 'x' : 'y'); }
  /* sparks: fast at first, then they fall */
  for (let i = 0; i < 16; i++) { const a = -3.2 + i * .2 + (hash(i, 3, 2) - .5) * .3, v = 2.4 + hash(i, 5, 2) * 3.4, end = 5 + hash(i, 7, 2) * 7, at = t => { const s = (1 - Math.exp(-.32 * t)) / .32; return [ox - 2 + Math.cos(a) * v * s, oy + Math.sin(a) * v * s * .9 + .13 * t * t]; }; if (k < 1 || k > end) continue; const [x, y] = at(k), [u, w] = at(k - .5); if (y > gy + 1) continue; px.set(u, w, k < 4 ? 'Y' : k < 7 ? 'o' : 'r').set(x, y, k < 3 ? 'x' : k < 6 ? 'y' : k < 8 ? 'Y' : 'o'); if (i % 3 === 0 && k < 4) px.set(x + 1, y, 'y').set(x, y + 1, 'Y'); }
}

/* washing in the wind: the top stays, a wave runs down the cloth and its folds go with it */
const LIGHT = { r: 'q', q: 'p', n: 'm', N: 'n', k: 'P', Y: 'y', W: 'w', v: 'W', m: 'l', K: 'k', 8: '7' }, DARK = { r: 'R', q: 'r', n: 'N', N: 'M', k: 'K', y: 'Y', Y: 'o', w: 'W', W: 'v', v: 'V', m: 'n', P: 'k', l: 'm', 7: '8', 8: '9' };
const QUILT = rows(['WWWWWWWWWWWWW', 'WqqqWnnnWYYYW', 'WqqqWnnnWYYYW', 'WqqqWnnnWYYYW', 'WWWWWWWWWWWWW', 'WYYYWkkkW888W', 'WYYYWkkkW888W', 'WYYYWkkkW888W', 'WWWWWWWWWWWWW', 'W888WqqqWnnnW', 'W888WqqqWnnnW', 'W888WqqqWnnnW', 'WWWWWWWWWWWWW']);
const SHIRT = rows(['...mm.mm...', '.mmmmmmmmm.', 'mmmmmmmmmmm', 'mmmmmmmmmmm', 'mm.mmmmm.mm', '...mmmmm...', '...mmmmm...', '...mmmmm...', '...mmmmm...', '..mmmmmmm..', '..mmmmmmm..']);
const GOWN = rows(['..kk.kk..', '..kkkkk..', '..kkkkk..', '..wwwww..', '..kkkkk..', '.kkkkkkk.', '.kkkkkkk.', '.kkkkkkk.', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'wwwwwwwww']);
const SOCK = rows(['www.', 'qqq.', 'qqq.', 'qqq.', 'qqqq', '.qqq']);
function cloth(p, q, x, y, f, phase, amount) {
  const t = new Px(q.w + 10, q.h + 4), gust = .75 + .25 * wave(f, 48, phase);
  for (let j = 0; j < q.h; j++) { const d = j / (q.h - 1), s = R(Math.pow(d, 1.3) * gust * amount * (.55 + .6 * wave(f, 16, phase - j * .055))); for (let i = 0; i < q.w; i++) { let c = q.get(i, j); if (c === '.') continue; const fold = Math.sin(i * .95 + j * .28 - f / 16 * TAU + phase * 9) * Math.min(1, d * 2.2); if (fold > .72 && LIGHT[c]) c = LIGHT[c]; else if (fold < -.55 && DARK[c]) c = DARK[c]; t.set(i + s + 3, j + 1, c); } }
  p.blit(rim(t), x - 3, y - 1);
}
const lineY = x => 32 + 3.6 * Math.sin((x - 71) / 57 * Math.PI) - (x - 71) * .02;
function washing(px, f) {
  const post = (x, y, h) => { const p = new Px(13, h + 5), q = new Px(8, h); q.rect(3, 0, 1, h, 'c').rect(4, 0, 1, h, 'd').rect(1, 3, 6, 1, 'c').rect(1, 4, 6, 1, 'e').rect(3, 0, 2, 1, 'b'); p.blit(q, 2, 2); px.blit(rim(p), x - 6, y - 2); };
  post(71, 29, 29); post(128, 28, 29);
  const sway = wave(f, 16, 0) * .5;
  for (let x = 71; x < 128; x++) px.set(x, R(lineY(x) + sway * Math.sin((x - 71) / 57 * Math.PI)), 'W');
  for (const [q, x, ph, am] of [[QUILT, 77, 0, 3.4], [SHIRT, 92, .2, 3], [GOWN, 105, .42, 3.6], [SOCK, 116, .6, 2], [SOCK, 120, .72, 2]]) { const y = R(lineY(x + q.w / 2) + sway); cloth(px, q, x, y, f, ph, am); px.set(x + 1, y - 1, 'c').set(x + 1, y, 'd').set(x + q.w - 2, y - 1, 'c').set(x + q.w - 2, y, 'd'); }
}

/* ---- people: small templates, put together anew for every frame ---- */
/* the woman with the basket walks to the right. Eight frames are two steps; a step is 17 pixels, and a foot that stands stays where it is */
const W_HEAD = rows([
  '....ttott....',
  '..ttoooottt..',
  '.tooYooottttt',
  '.ooYooottttte',
  'tooootttStttt',
  'toottttSSSStt',
  'etttttzSSSSSs',
  'ettteSS0SSS0S',
  '.ettzSS0SSS0S',
  '.etttSkSSSZkS',
  '..ettsSSZZSs.',
  '...e.zssSSs..']);
const W_TAIL = [
  rows(['...qr..', '..qrrR.', '.too.R.', 'tooott.', 'toottt.', 'tottte.', 'tottte.', '.tttte.', '.ettte.', '..ete..', '...e...']),
  rows(['...qr..', '..qrrR.', 'ttoo.R.', 'tooottt', 'oootttt', 'oottte.', 'tottte.', 'tttte..', 'ettt...', '.et....']),
  rows(['...qr..', '..qrrR.', '..to.R.', '.tooot.', '.toottt', 'tooottt', 'toottte', 'tottte.', 'tottte.', 'ettte..', '.ete...', '..e....']),
  rows(['...qr..', '..qrrR.', '...o.R.', '..toot.', '..toott', '.tooott', '.toottt', '.tottte', 'tottte.', 'tottte.', 'ettte..', '.ee....'])];
const W_BODY = rows(['..qrrrrR.', '.qqrrrrRN', 'nnqrrrRNN', 'nnnqrRNNN', '.nnnnNNN.', '.wwwwwwv.']);
const W_SKIRT = [
  rows(['....nnnnwwww....', '...nnnnNwwwwv...', '..nnnnNnnwwwwv..', '..nnnNNnnwwwwwv.', '.nnnnNNnnnwwwwv.', 'nnnnNNMnnnwwwwwv', 'nnnNNMMNnnnwwwvv', '.NNNMM.NNNnvvvv.']),
  rows(['...nnnnnwwwww...', '..nnnnnNwwwwwv..', '.nnnnnNnnwwwwv..', '.nnnnNNnnwwwwwv.', 'nnnnnNNnnnwwwwwv', 'nnnnNNMnnnwwwwwv', '.nnNNMMNnnnwwwvv', '..NNMM.NNNnvvvv.']),
  rows(['....nnnnwwww....', '....nnnnnwwwv...', '...nnnNnnwwwv...', '...nnnNnnwwwwv..', '...nnnNnnnwwwv..', '..nnnNNnnnwwwwv.', '..nnnNNMnnwwwwv.', '...NNMM.NNvvvv..']),
  rows(['....nnnnwwww....', '....nnnnnwwwv...', '...nnnNnnwwwwv..', '...nnnNnnwwwwwv.', '..nnnNNnnnwwwwv.', '..nnnNNnnnwwwwwv', '.nnnNNMNnnwwwwvv', '.NNNMM..NNnvvv..'])];
const BASKET = rows(['..ccccc..', '.c.....d.', 'c...hH..d', 'wqrrHxyyw', 'WrrRRyyYW', 'abbbbbbbc', 'cbbcbbcbd', 'bcbbcbbcd', '.dcddcdd.']);
const BOOT = { flat: rows(['cdd..', 'cddd.', 'dddee']), heel: rows(['cdd.d', 'cdddd', 'dde..']), toe: rows(['cdd..', 'dddd.', '..dde']), lift: rows(['.cd.', 'cddd', 'dde.', '.e..']) };
/* the far arm on its way from the front to the back; its shoulder is the first pixel of the first row, the second number says how far left of that the picture begins */
const FAR_ARM = [[rows(['NNN.....', 'MNNNN...', '.MMNNNsS', '...MMMss']), 0], [rows(['NNN....', 'MNNN...', '.MNNNsS', '..MMMss']), 0], [rows(['NNN.', 'MNNN', '.MNN', '.MNs', '..ss']), 0], [rows(['..NNN', '.NNNM', '.NNM.', 'sNM..', 'ss...']), 2], [rows(['........NNN', '.....NNNNNM', '.ssNNNNMM..', '.zsMMM.....']), 8]];
const GREET = [rows(['.....sS..', '.....sSs.', '.....ss..', '.....NNw.', '....NNN..', '...NNM...', '..NNM....', 'NNNM.....', 'MNM......']), rows(['......Ss.', '.....sSSs', '.....ss..', '.....NNw.', '....NNN..', '...NNM...', '..NNM....', 'NNNM.....', 'MNM......'])];
/*            x of the foot from the middle, height above the ground, which boot */
const STEP = [[8, 0, 'heel'], [4, 0, 'flat'], [0, 0, 'flat'], [-5, 0, 'flat'], [-9, 0, 'toe'], [-9, 3, 'lift'], [-2, 3, 'lift'], [6, 2, 'heel']];
const GAIT = [0, 4, 8, 13], BOB = [0, 1, 0, -1], FAR = { c: 'd', d: 'e', e: 'f', W: 'v', v: 'V' };
function woman(f) {
  const p = new Px(30, 38), k = f % 8, h = k % 4, cx = 15, gy = 34, dy = BOB[h];
  const leg = (q, back) => { const [x, up, kind] = STEP[q], y = gy - 2 - up - (back ? 1 : 0), top = gy - 6 + dy, hip = cx + R(x * .5) - 1, s = new Px(p.w, p.h); s.line(hip, top, cx + x - 1, y, 'W').line(hip + 1, top, cx + x, y, 'v').blit(BOOT[kind], cx + x - 2, y); p.blit(back ? s.swap(FAR) : s, 0, 0); };
  /* the far arm swings; on frames 12 to 25 it greets the child */
  const g = f % N, hi = g > 12 && g < 25, [arm, back] = FAR_ARM[g === 11 || g === 26 ? 1 : g === 12 || g === 25 ? 0 : [0, 1, 2, 3, 4, 3, 2, 1][k]];
  if (hi) p.blit(GREET[g >> 1 & 1], cx + 2, gy - 23 + dy); else p.blit(arm, cx + 2 - back, gy - 15 + dy);
  leg((k + 4) % 8, true); leg(k, false);
  p.blit(W_SKIRT[h], cx - 8, gy - 12 + dy);
  p.blit(W_BODY, cx - 5, gy - 17 + dy);
  p.blit(W_HEAD, cx - 6, gy - 28 + dy); if (hi) p.stamp(cx + 2, gy - 18 + dy, ['ww']); if (g === 5 || g === 36) p.stamp(cx, gy - 21 + dy, ['S...S', 'z...z']);
  p.blit(W_TAIL[h], cx - 11, gy - 27 + dy);
  /* the near arm carries the basket, which comes a moment later than the body */
  p.blit(BASKET, cx + 1 + [-1, 0, 0, 1, 1, 0, 0, -1][k], gy - 12 + [1, 0, 0, 0][h]);
  p.stamp(cx - 4, gy - 15 + dy, ['nnN......', 'nnnM.....', 'nnnMwSSs.', '.NNNwssss']);
  return rim(p);
}

/* the smith at his anvil, facing left. Sixteen frames are one blow: rest, lift, wait, strike, bounce */
const S_HEAD = rows([
  '....fff00.....',
  '..efeffff000..',
  '.feefffff0000.',
  '.qqqrrrrrrRR0.',
  '.TffTTTffXf0Rr',
  '.TTTTTTTTXf0R.',
  'sTT0TTT0TXff.R',
  'TTT0TTT0TXff..',
  'zTKTTTTTKXff..',
  '.ffeeeeefff0..',
  '.ffwwwwffff0..',
  '..ffrrffff0...',
  '..fffffff0....',
  '...ffff0......']);
const S_HIT = S_HEAD.clone().stamp(1, 6, ['TTTTTTT', 'TffTTff']);          // eyes shut for the moment of the blow
const S_BODY = rows([
  '..WWWWWWWWWWv..',
  '.WWWdWWWWdWWWv.',
  'WWWvddeedevWWvV',
  'WWvVdddeeefWWvV',
  '.vV.dddeeefVvV.',
  '....dddeeef....',
  '....abbbbbcd...',
  '....ddeeeeff...',
  '...dddeeeeff...',
  '...dddeeeeeff..',
  '...ddeeeeeeff..',
  '...ddeeeeefff..']);
const S_LEGS = rows(['...NMMM.MMMML..', '...NMML.MMMML..', '...MMML.MMMLL..', '..cdde..cddee..', '.cddde.cdddee..', 'ddddee.dddddee.']);
const HAMMER = {
  left: rows(['11122......', '12333......', '22334......', '22334ccccc.', '22334dddddd', '22334......', '12334......', '11223......']),
  up: rows(['11222231', '12333342', '22333342', '12444431', '...cd...', '...cd...', '...cd...', '...cd...', '...cd...']),
  upleft: rows(['.....12.....', '....1123....', '...112334...', '..11233344..', '.112333345..', '112333345...', '22333345....', '.333345cc...', '..4455.dcc..', '...5....dcc.', '.........dcc', '..........dc']),
  upright: rows(['.....11.....', '....1122....', '...112332...', '..112333332.', '...423333332', '....43333344', '....c4333345', '...ccd433455', '..ccd..4455.', '.ccd....55..', 'ccd.........', 'cd..........']) };
/* hand, elbow (both from the middle of the feet), hammer, where its picture goes from the hand */
const BLOW = {
  hit: [[-12, -17], [-9, -13], 'left', [-10, -4]], tap: [[-12, -18], [-9, -13], 'left', [-10, -4]], low: [[-12, -20], [-9, -14], 'upleft', [-10, -11]], swing: [[-14, -21], [-10, -16], 'upleft', [-10, -11]], mid: [[-13, -23], [-11, -16], 'up', [-3, -9]], high: [[-10, -29], [-12, -21], 'up', [-2, -9]],
  top: [[-5, -31], [-11, -24], 'upright', [1, -10]], over: [[-4, -31], [-11, -25], 'upright', [2, -9]] };
/*  frame:       pose, lean, body down, head down */
const BEAT = [['hit', -3, 2, 3], ['hit', -3, 2, 2], ['low', -2, 1, 1], ['tap', -2, 1, 1], ['hit', -1, 0, 0], ['hit', -1, 0, 0], ['low', -1, 0, 0], ['mid', 0, 0, 0], ['high', 1, 0, 0], ['top', 2, 0, -1], ['over', 2, -1, -1], ['over', 2, -1, -1], ['top', 2, 0, -1], ['over', 2, -1, -1], ['top', -1, 0, 0], ['swing', -3, 1, 1]];
function smith(f) {
  const p = new Px(52, 52), k = f % 16, [pose, by, down, hy] = BEAT[k], cx = 36, gy = 48, [hand, elbow, ham, at] = BLOW[pose], Y = gy + down;
  /* far arm and hammer, behind the head */
  p.blit(HAMMER[ham], cx + hand[0] + at[0], gy + hand[1] + at[1]);
  limb(p, [[cx + by - 4, Y - 14], [cx + elbow[0], gy + elbow[1]]], 'WvV', 1); limb(p, [[cx + elbow[0], gy + elbow[1]], [cx + hand[0], gy + hand[1]]], 'TTX', 1);
  p.blit(S_LEGS, cx - 7, gy - 5); lean(p, S_BODY, cx - 7, Y - 16, by); p.blit(k < 2 ? S_HIT : S_HEAD, cx + by - 8, gy + hy - 28); if (k > 13 || k < 2) p.stamp(cx + by + 5, gy + hy - 27, ['..r', '.rR', 'rR.']).set(cx + by + 5, gy + hy - 22, '.'); else if (k % 6 < 2) p.set(cx + by + 5, gy + hy - 22, '.').set(cx + by + 4, gy + hy - 21, 'R');
  /* near arm, holds the iron with tongs */
  limb(p, [[cx + R(by * .7) + 4, Y - 13], [cx + 4, Y - 9]], 'WWv', 1); limb(p, [[cx + 3, Y - 8], [cx - 6, gy - 10]], 'TTX', 1);
  rim(p); return p.line(cx - 9, gy - 12, cx - 13, gy - 14, '2').line(cx - 9, gy - 10, cx - 13, gy - 13, '4').set(cx - 9, gy - 11, '3');
}
/* the child: a girl with two bunches that fly when she jumps. look: -1 she looks to the left, 0 at us, 1 to the right */
const C_HEAD = look => rows([
  '...feff00...',
  '..feeffff0..',
  '.feefffff00.',
  '.feffffffff.',
  '.ffTTfTTTff.',
  '.fTTTTTTTTf.',
  ['.T0TTT0TTTX.', '.TT0TTTT0TX.', '.TTT0TTT0TX.'][look + 1],
  ['sT0TTT0TTTXX', 'sTT0TTTT0TXX', 'sTTT0TTT0TXX'][look + 1],
  '.TKTTTTTTKX.',
  '..TTTwwTTX..',
  '...XTTTTX...']);
const C_BLINK = rows(['.TTTTTTTTTX.', 'sTffTTTffTXX']);
/* the bunch on the left of the picture: hanging, pulled down, thrown out, flying up */
const C_BUNCH = [rows(['...qr', '.effr', 'fefff', 'ffff0', '.ff0.', '..0..']), rows(['...qr', '..efr', '.eff0', '.fff0', '.ff0.', '.f0..', '..0..']), rows(['...qr', 'effrR', 'fefff', '.ff0.']), rows(['..e..', '.eff.', 'fefff', '.ffqr', '...rR'])];
const C_DRESS = [rows(['..wWWv..', '.yyYYYo.', '.yyYYYo.', '.yyYYYo.', 'yyyYYYYo', 'yyYyYYoo', '.YYoYYo.']), rows(['..wWWv..', '.yyYYYo.', 'yyyYYYYo', 'yyyYyYYYo', '.YYoYYoo.']), rows(['..wWWv..', '.yyYYYo.', '.yyYYYo.', '.yyYYYo.', '.yyYYYYo', 'yyYyYYYoo', 'yYYyYYooo', '.oo..oo..'])];
/* one jump in twelve frames: how high, the body (1 low, 2 stretched), bunches, arms (0 down, 1 waving, 2 both up) */
const HOP = [[0, 1, 0, 0], [0, 1, 0, 0], [3, 2, 1, 2], [6, 2, 1, 2], [8, 0, 2, 2], [8, 0, 3, 2], [6, 0, 3, 2], [2, 0, 3, 2], [0, 1, 0, 0], [0, 1, 0, 0], [0, 0, 2, 0], [0, 0, 0, 0]];
function child(f) {
  const p = new Px(34, 40), cx = 17, gy = 36, hop = f >= 14 && f < 38 ? HOP[(f - 14) % 12] : [0, 0, f % 8 < 2 ? 2 : 0, 1], [h, sq, bun, arm] = hop, y = gy - h, top = y - 9 + (sq === 1 ? 2 : sq === 2 ? -1 : 0), look = f < 19 ? -1 : f < 30 ? 0 : 1;
  const legs = h ? (sq === 2 ? ['.TT..TX.', '.TT..TX.', '.qr..rR.', '.rr..RR.'] : ['.TT.TTX.', 'qrT.qrR.', 'rr..RR..']) : sq === 1 ? ['.TT..TX..', 'qrr..qrR.'] : ['.TT..TX..', '.TT..TX..', '.TT..TX..', 'qrr..qrR.'];
  p.stamp(cx - 4, y - legs.length + 1, legs).blit(C_DRESS[sq], cx - 4, top);
  const hy = top - 10 + (sq === 1 ? 1 : 0), B = C_BUNCH[bun], by = hy + [3, 3, 3, 1][bun]; p.blit(B, cx - 10, by).blit(B.flip(), cx + 5, by);
  const beat = [0, 1, 2, 1][(f >> 1) % 4], up2 = [[8, 0], [12, -5]], arms = arm === 2 ? [[[-8, 0], [-12, -5]], up2] : arm === 1 ? [[[-5, 4], [-6, 6]], [[8, 1], [[10, -6], [12, -6], [13, -4]][beat]]] : [[[-6, 4], [-7, 6]], [[6, 4], [7, 6]]];
  arms.forEach(([e, h2], i) => { const m = i ? 1 : -1, sx = cx + (i ? 3 : -4); limb(p, [[sx, top + 2], [cx + e[0], top + e[1]], [cx + h2[0], top + h2[1]]], 'TTX', 0); p.stamp(cx + h2[0] - 1, top + h2[1] - 1, ['ss.', 'sTT', '.TX']); p.stamp(sx - 1, top + 1, i ? ['YYo', 'YYYo', '.oo.'] : ['.yY', 'yYY', '.Yo']); });
  p.blit(C_HEAD(look), cx - 6, hy); if (f === 19 || f === 30 || f === 42 || f === 43) p.blit(C_BLINK, cx - 6, hy + 6);
  return rim(p);
}
/* an old man, the model for all elders. He is not in the postcard: as tall as an adult less four pixels, bent forward by two, hair and beard in stone and paper, a stick */
const E_HEAD = rows(['....1122......', '..11222223....', '.112222233....', '.12ssSS2233...', '.1sSSSSSs23...', '.sSSSSSSS23...', '.SS0SSS0Sz23..', 'sSS0SSS0Sz33..', '.SkSSSSSkz3...', '.w11ww11ww3...', '.1wwZZwwww3...', '..1wwwww33....', '...1ww33......']);
const E_BODY = rows(['...78888999..', '..7888889999.', '.78888888999.', '.78878888999.', '.7887888899..', '.bbbbbbbbcc..', '.78878888999.', '.788788889999', '7888788888999', '7888788888999']);
function elder(f) {
  const p = new Px(30, 34), cx = 16, gy = 31, breath = f % 24 < 12 ? 0 : 1;
  p.stamp(cx - 4, gy - 2, ['.dd..dee', 'cdd.cdde']); lean(p, E_BODY, cx - 6, gy - 12 + breath, -2); p.blit(E_HEAD, cx - 9, gy - 24 + breath);
  limb(p, [[cx - 5, gy - 10], [cx - 9, gy - 7]], '788', 0); p.rect(cx - 11, gy - 12, 1, 13, 'c').rect(cx - 10, gy - 12, 1, 13, 'e').stamp(cx - 11, gy - 9, ['Ss', 'sz']);
  return rim(p);
}
/* her dog, facing left until the woman has passed; then it turns around in the air */
const D_BODY = rows(['...wwwwwwwcc..', '..wwwwwwwccdc.', '..wwwwwwwwcdv.', '..vwwwwwwwwwv.', '..wvvwvwvvwwv.', '..wv.vV..wv.vV', '..wv.vV..wv.vV']);
const D_HEAD = [rows(['....wwddc..', '...wwwwddcc', '...ww0wdddc', '.00wwwwdddc', '.0wwwwwwdd.', '..wkkwwvd..', '....RRrr...']), rows(['....wwddc..', '...wwwwddcc', '...ww0wddccc', '.00wwwwdd.cc', '.0wwwwwwd...', '..wkkwwv....', '..kkRRrr...'])];
const D_TAIL = [rows(['ww...', 'cww..', '.cww.', '..ww.']), rows(['.ww..', '.cww.', '..ww.', '..ww.']), rows(['...ww', '..cww', '..ww.', '..ww.']), rows(['.ww..', '.cww.', '..ww.', '..ww.'])];
function dog(f) {
  const p = new Px(28, 26), right = f >= 22 && f < 46, up = f >= 19 && f < 25 ? [0, 3, 5, 5, 3, 0][f - 19] : f >= 43 && f < 48 ? [0, 3, 5, 5, 3][f - 43] : 0, gy = 22 - up, low = f === 19 || f === 25 || f === 43 || f === 0 ? 1 : 0;
  p.blit(D_TAIL[(f >> 1) % 4], 17, gy - 10 + low); p.blit(D_BODY, 6, gy - 6); if (low) p.rect(6, gy, 16, 1, '.');
  p.blit(D_HEAD[up > 3 ? 1 : 0], 1, gy - 12 + low + (f % 6 < 3 ? 0 : 1));
  return rim(right ? p.flip() : p);
}
/* small life */
const FLY = [rows(['A...B', 'BA.BC', '.BCC.', '.A.B.']), rows(['.A.B.', '.BCC.', '..C..']), rows(['..AB.', '..CB.', '..C..'])];
function butterfly(px, f) { const x = 108 + 20 * wave(f, 48, .1) + 5 * wave(f, 16, .3), y = 110 + 5 * wave(f, 24, .2) + 1.5 * wave(f, 12, 0); px.blit(FLY[f % 16 > 11 ? 0 : [0, 1, 2, 1][f % 4]], R(x), R(y)); }
/* a robin on the post: looks around, dips its tail, hops once */
const BIRD = [rows(['..de..', '.d0ee.', 'Yqqde.', '.qqdde', '.WWdee', '..e..e']), rows(['..ed..', '.ee0d.', '.edqqY', 'eddqq.', 'eedWW.', 'e..e..'])];
function robin(px, x, y, f) { const hop = f === 21 || f === 45 ? 2 : f === 20 || f === 22 || f === 44 || f === 46 ? 1 : 0, q = BIRD[f >= 21 && f < 45 ? 1 : 0].clone(), dip = f % 12 > 9; if (dip) q.set(f >= 21 && f < 45 ? 0 : 5, 3, '.'); px.blit(rim(new Px(8, 8).blit(q, 1, 1)), x - 4, y - 7 - hop); }
const TUFT = [rows(['h...h', '.h.H.', '.hHh.']), rows(['..J...', 'h.h..h', '.hh.H.', '.hHhH.']), rows(['.J..h', '.h.h.', 'hhHhh']), rows(['h.h', 'hHh']), rows(['...J....', 'J..h..h.', '.h.h.h..', '.hhhH.hH', '..hHHhH.', '..hHHH..'])];
const GRASS = [[70, 8, 0], [89, 21, 2], [104, 5, 1], [122, 14, 3], [131, 30, 0], [78, 72, 1], [69, 47, 3], [96, 64, 2], [121, 72, 0], [112, 91, 1], [73, 92, 3], [92, 92, 2], [131, 53, 2], [6, 113, 1], [44, 114, 2], [62, 117, 0], [103, 117, 1], [139, 114, 3], [173, 117, 0], [187, 112, 2], [118, 46, 3], [187, 20, 0], [186, 40, 3], [128, 7, 2], [92, 48, 3], [98, 24, 4], [60, 5, 3], [36, 5, 2]];
const FLOWERS = [[68, 89, 'w', 3], [72, 86, 'y', 3], [71, 93, 'w', 2], [65, 92, 'y', 2], [127, 80, 'n', 4], [123, 85, 'n', 3], [122, 80, 'B', 4], [14, 117, 'w', 5], [19, 119, 'w', 5], [24, 115, 'r', 5], [29, 119, 'w', 4], [34, 117, 'r', 4], [78, 119, 'y', 4], [83, 116, 'y', 3], [87, 119, 'w', 4], [150, 117, 'B', 5], [155, 119, 'k', 5], [160, 116, 'B', 4], [165, 119, 'w', 4], [99, 19, 'w', 3], [104, 21, 'y', 3], [95, 23, 'w', 3], [107, 17, 'k', 3]];
const BUSHES = once(() => [[-5, 0, plant([[7, 14, 6, 4, 0], [17, 14, 5, 4, 0], [12, 15, 6, 3.4, -1], [12, 8, 9, 7, 0]], 3, 14, 2.6), [[8, 5], [14, 3], [17, 9], [8, 12], [18, 14]], 2]]);

/* ---- 4  the scene ---- */
function draw(px, f) {
  px.blit(ground(), 0, 0);
  for (const [x, y, list, dots, kind] of BUSHES()) { pool(px, x + 15, y + 19, 12, 3); const q = foliage(new Px(34, 26), list, f, x, y); dots.forEach(([a, b]) => q.blit(BLOOM[kind], a + bend(x + a, y + b, f), b)); px.blit(rim(q), x, y); }
  for (const [x, y, k] of GRASS) lean(px, TUFT[k], x, y - TUFT[k].h, bend(x, y, f) * 1.4);
  for (const [x, y, k, h] of FLOWERS) if (y < 100) flower(px, x, y, k, h, f);
  px.blit(oak(f), OAK.x, OAK.y);
  washing(px, f); robin(px, 71, 28, f);
  const up = f >= 14 && f < 38 ? HOP[(f - 14) % 12][0] : 0; pool(px, 86, 87, 8, 2); pool(px, 107, 85, 7 - R(up / 3), 2);
  px.blit(dog(f), 71, 65); px.blit(child(f), 89, 49);
  px.blit(house(), HOUSE.x, HOUSE.y); alive(px, f); smoke(px, HOUSE.x + 53, HOUSE.y + 1, f, { n: 8, life: 44, r0: 1.6, r1: 4.6, wind: 1, rise: 5 });
  smoke(px, SMITHY.x + 52, SMITHY.y, f, { n: 12, life: 40, r0: 1.2, r1: 2.8, wind: .42, rise: 19 }); forge(px, f);
  falling(px, f);
  for (const x of [-12, 192]) { const X = x + Math.floor(f / 4) * 17 + GAIT[f % 4]; if (X > -16 && X < 208) { const y = R(pathY(X)); pool(px, X + 1, y + 1, 9, 2); px.blit(woman(f), X - 15, y - 33); } }
  for (const [x, y, k, h] of FLOWERS) if (y >= 100) flower(px, x, y, k, h, f);
  butterfly(px, f);
}

/* ---- the items: 16 x 16, eight frames of 150 ms. Every picture has the storybook outline; what is only light or air, like steam, has none ---- */
const icon = (id, paint, over) => ({ id, draw(px, f) { const p = new Px(16, 16); paint(p, f); rim(p); px.blit(p, 0, 0); if (over) over(px, f); } });
/* a glint: a slanting band of light, two pixels wide, that runs over some colours. at: where it is, x + y */
const glint = (p, at, map) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = x + y - at, c = p.get(x, y); if ((d === 0 || d === 1) && map[c]) p.set(x, y, map[c]); } };
/* something round and shiny, given row by row as [first pixel, last pixel]: light on the left, shade on the right */
const turned = (p, y, spans, tones) => spans.forEach(([a, b], j) => { const n = b - a + 1; for (let x = a; x <= b; x++) { const t = (x - a + .5) / n; p.set(x, y + j, tones[t < .13 ? 0 : t < .36 ? 1 : t < .74 ? 2 : 3]); } });
const AXE = rows([
  '.....11....cd.',
  '...11222..bcd.',
  '..122222.bcd..',
  '.12222aWacd...',
  '.12223WaabW...',
  '122233cWaac3..',
  '12233.bcWd333.',
  '.233.bcd.3334.',
  '..4.bcd...344.',
  '...bcd.....4..',
  '..bcd.........',
  '.bcd..........',
  'bcd...........',
  'cd............']);
const HANDLE = [rows(['....bbbbbb....', '..bbc....cdd..', '.bc........cd.', '.b..........d.', '.b..........d.', '.c..........d.']), rows(['...bbbbbb.....', '.bbc....cdd...', 'bc........cd..', 'b..........d..', 'b..........d..', '.c..........d.']), rows(['.....bbbbbb...', '...bbc....cdd.', '..bc........cd', '..b..........d', '..b..........d', '.c..........d.'])];
const FRUIT = rows(['.....i......', '..e.iHh.....', '.qqrr.H.xyY.', 'pqrrrR.xyyYo', 'qrrrRR.yyYYo']);
const WEAVE = rows(['aabbbbbbbbbbbc', 'dedededededede', '.abcbbcbbcbcd.', '.bbbcbbcbbccd.', '.bcbbcbbcbbdd.', '..ccdccdccdd..']);
const BELL = [[[7, 8], [6, 9], [5, 10], [5, 10], [4, 11], [4, 11], [4, 11], [3, 12], [2, 13]], [[7, 8], [6, 9], [5, 10], [4, 10], [4, 10], [3, 11], [3, 11], [2, 11], [1, 12]], [[6, 8], [5, 9], [4, 9], [4, 10], [3, 10], [2, 10], [2, 10], [1, 11], [1, 11]]];
const ENGINE = rows([
  '..............',
  '..............',
  '..............',
  '23344.........',
  '.345..........',
  '.345..Y.......',
  '.345..o.......',
  '.33444445.....',
  '233Y4444Y5....',
  '234Y4444Y56...',
  '344Y4445Y56...',
  '.45o5555o6....',
  'abbbbbbbbbbbbc',
  'dqqrRqqrRqqrRR']);
const STEW = rows([
  '..tttttttttt..',
  '.tedddddddddt.',
  'tedddddddddddR',
  'tteddddddddtRR',
  'tqqttttttttrRR'.replace('r', 't'),
  '.tqtttttttRRR.',
  '..tttttttRRR..',
  '...ttttRRRR...',
  '....RRRRRR....']);
/* steam: a thin line that winds upwards and thins out */
const steam = (px, x0, top, low, f, s) => { for (let y = low; y >= top; y--) px.set(x0 + Math.round(1.2 * Math.sin((y + f + s) / 8 * TAU)), y, y === top ? '2' : y === top + 1 || y === low ? '1' : 'w'); };
const icons = [
  /* light runs along the blade, then it rests */
  icon('stone_axe', (p, f) => { p.blit(AXE, 1, 1); glint(p, f * 3 - 1, { 1: 'w', 2: 'w', 3: '1', 4: '2' }); }, (px, f) => { if (f === 4) px.set(2, 5, 'w').set(1, 6, 'x').set(3, 6, 'x').set(2, 7, 'x'); }),
  /* as if somebody had just set it down: it gives a little, the fruit hops, the handle swings out */
  icon('basket', (p, f) => { const hop = [1, 0, -1, 0, 0, 0, 0, 0][f]; p.blit(HANDLE[[0, 1, 0, 2, 0, 0, 0, 0][f]], 1, 1 + (f === 0 ? 1 : 0)); p.blit(FRUIT, 2, 4 + hop); p.blit(WEAVE, 1, 9); if (f > 4) glint(p, f * 6 - 14, { b: 'x', c: 'a', q: 'p' }); }),
  icon('campfire', (p, f) => { fire(p, 7.5, 11, 11, 11, f, 8, 3); p.stamp(1, 9, ['ab........bbc.', 'bcdd....ddcbd.', '.eccdd.ddcce..', '23.eccddcce.34', '2334eoYYoe2344', '.44..e..e..44.']); }, (px, f) => { for (const [x, s] of [[4, 0], [11, 4], [8, 6]]) { const t = mod(f + s, 8); if (t < 5) px.set(x + Math.round(Math.sin(t * 1.2 + x)), 7 - t * 1.4, t < 3 ? 'y' : 'Y'); } }),
  /* a carrot and a pea bob in the broth, steam curls */
  icon('stew', (p, f) => { p.stamp(11, 2, ['..cd', '.bcd', '.cd.', 'bcd.', 'cd..']); p.blit(STEW, 1, 6); const u = f % 8 < 4 ? 0 : 1; p.stamp(3, 8 + u, ['oY', 'o.']).stamp(9, 8, ['hH']).stamp(7, 9 - u, ['H']).stamp(10, 9 - u, ['oY']); if (u) p.set(6, 8, 'c'); }, (px, f) => { steam(px, 4, 2, 6, f, 0); steam(px, 8, 1, 6, f, 3); }),
  /* swings far to one side, slowly there, quickly through the middle; the clapper comes late */
  icon('bell', (p, f) => { const a = [0, 1, 2, 1, 0, 1, 2, 1][f], right = f > 4, m = right ? s => s.map(([x, y]) => [15 - y, 15 - x]) : s => s, late = [3, 1, -2, -3, -3, -1, 2, 3][f]; p.rect(7 + late, 12, 2, 2, 'e').set(7 + late, 12, 'd'); turned(p, 3, m(BELL[a]), 'xyYo'); const lip = m([BELL[a][8]])[0], low = a === 2 ? 1 : 0; for (let x = lip[0]; x <= lip[1]; x++) p.set(x, 12, 'o'); if (low) { const s = right ? lip[1] - 4 : lip[0]; for (let x = s; x < s + 5; x++) p.set(x, 13, 'o'); } p.rect(3, 1, 10, 1, 'c').rect(3, 2, 10, 1, 'd').rect(7, 2, 2, 1, 'b'); }),
  /* three planks, two cross pieces, a hole for the axle: half a turn in eight frames */
  icon('wheel', (p, f) => { const w = f / 8 * Math.PI, c = Math.cos(w), s = Math.sin(w); region(p, 1, 1, 14, 14, (x, y) => { const a = x - 7.5, b = y - 7.5, r = Math.hypot(a, b), u = a * c + b * s, v = -a * s + b * c, lit = (-a - b) / 9; if (r > 6.9) return '.'; if (r < 1.3) return 'f'; if (r < 2.6) return lit > 0 ? 'c' : 'd'; if (Math.abs(Math.abs(u) - 3.9) < 1 && Math.abs(v) < 5.4) return lit > .1 ? 'a' : 'b'; if (r > 5.9) return lit > .3 ? 'c' : lit > -.5 ? 'd' : 'e'; return Math.abs(Math.abs(v) - 2.2) < .5 ? 'e' : lit > .2 ? 'b' : lit > -.55 ? 'c' : 'd'; }); }),
  /* the rod goes to and fro and the big wheel turns once */
  icon('steam_engine', (p, f) => { p.blit(ENGINE, 1, 1); p.stamp(1, 11, [f % 4 < 2 ? 'xY' : 'Yo', f % 4 < 2 ? 'Yo' : 'oY']); const w = f / 8 * TAU, cx = 10, cy = 9; region(p, 6, 5, 14, 13, (x, y) => { const a = x - cx, b = y - cy, r = Math.hypot(a, b); return r > 4.45 ? '.' : r > 3.4 ? (a + b < -2 ? 'p' : a + b < 3 ? 'q' : 'r') : r > 2.6 && a + b > 0 ? '6' : '5'; }); for (let i = 0; i < 3; i++) { const g = w + i * TAU / 3; p.line(cx, cy, cx + 3.1 * Math.cos(g), cy + 3.1 * Math.sin(g), 'r'); } p.set(cx, cy, 'y').line(4, 9, cx + 2 * Math.cos(w), cy + 2 * Math.sin(w), '2').set(cx + 2 * Math.cos(w), cy + 2 * Math.sin(w), 'w'); }, (px, f) => { for (let i = 0; i < 2; i++) { const t = mod(f / 8 + i / 2, 1); if (t < .95) puff(px, 3 + t * 8, 2.9 - t * 1.2, 1 + Math.sin(t * Math.PI) * 1.2); } }),
  /* the filament glows first, then the glass; it goes out the other way round */
  icon('light_bulb', (p, f) => { const g = [3, 3, 2, 1, 0, 0, 1, 2][f]; region(p, 2, 1, 13, 11, (x, y) => { const a = x - 7.5, b = y - 5.8, r = Math.hypot(a, b); if (y > 8 ? Math.abs(a) > 4.2 - (y - 8) * .75 : r > 5.2) return '.'; const n = r + (3 - g) * 1.4; return n < 2.6 ? 'w' : n < 4.1 ? 'x' : n < 5.6 ? 'y' : a + b < -3 ? 'l' : a + b > 3.2 ? 'n' : 'm'; }); const c = 'tooY'[g]; p.stamp(5, 4, ['..cc..', '.c..c.', '.c..c.', '.c..c.', '..cc..', '..cc..', '..cc..'].map(r => r.replace(/c/g, c))); p.set(4, 4, 'w').set(4, 5, 'w').set(5, 3, 'w'); p.stamp(5, 11, ['233344', '344445', '233344', '.4455.']); }, (px, f) => { const g = [3, 3, 2, 1, 0, 0, 1, 2][f]; if (g === 3) for (const [x, y] of [[1, 6], [14, 6], [1, 1], [14, 1], [2, 11], [13, 11]]) px.set(x, y, 'y'); })
];

/* film.js reads the first line; the rest is for whoever draws on in this style */
module.exports = { name: 'Storybook', pal: PAL, w: 192, h: 120, n: N, ms: 90, draw, icons,
  LINE, SHADE, WARM, kit: { rim, shade, pool, region, turn, lean, limb, tiles, thatch, plant, foliage, flower, fire, puff, smoke, cloth, glint, turned },
  art: { house, alive, smithy, forge, oak, washing, woman, smith, child, elder, dog, robin, butterfly } };
