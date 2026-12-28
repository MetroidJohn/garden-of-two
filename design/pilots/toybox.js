/* Toybox: painted wooden toys that have come to life. The rules of the style are in toybox.md.
   How the pictures are made: everything is a jointed toy. Each part (head, dress, arm, shoe, roof, board) is a small template of palette letters without an outline;
   part(px, template, x, y) puts the ink line around it and lays it over what is there. A frame is a list of parts from the back to the front, each at the place its pose says.
   Squash and stretch happen before the ink (pull), so that the line stays one pixel thin whatever the part does. */
'use strict';
const N = 48, TAU = Math.PI * 2, R = Math.round, sin = Math.sin, cos = Math.cos, abs = Math.abs, mod = (a, n) => ((a % n) + n) % n, at = (l, f) => l[mod(f, l.length)];

const PAL = {
  k: '#2a1139', K: '#4b2a63',                                                          // ink; dark hair
  w: '#fffdf0', 1: '#dbe4f4', 2: '#a5b4d8', 3: '#6f7db0', 4: '#4a5088', 5: '#333565',  // white and the glint; stone and metal
  E: '#ffeebb', e: '#ffcf7d', d: '#f2a046', c: '#c4682f', b: '#8c3f2b', a: '#5a2238',  // plaster, straw, wood
  j: '#cbf56c', i: '#86d94e', I: '#63bf46', h: '#3fb24c', g: '#1b8a55', f: '#125a50',  // grass and leaves
  O: '#d9f7ff', o: '#7adcff', n: '#2b9ff5', m: '#2461cf', l: '#2a328f',                // blues
  H: '#7ef0c4', F: '#17b8a6', D: '#0e7585',                                            // teals
  s: '#ff9a80', r: '#fb4a45', q: '#cc2047', p: '#861249',                              // reds
  X: '#fffbc4', x: '#ffe84f', v: '#ffbe1d', u: '#ff8420', t: '#cf4f1f',                // yellows, orange, rust
  B: '#ffc6e4', C: '#ff79b0', A: '#c98bf5', z: '#8f4fe0', y: '#56289c',                // pinks, purples
  S: '#ffd6ae', T: '#f4a57c', M: '#cf8450', N: '#9c5238',                              // light skin, brown skin (dark skin is b and a)
  L: '#ffdb98', P: '#f0bb6e'                                                           // path and its shade
};

/* ---- tools ---- */
const T = t => G.Px.rows(t);                                                            // a template from rows of letters
const sheet = (w, h, fn) => { const p = new G.Px(w, h); fn(p); return p; };
const ink = (p, c) => new G.Px(p.w + 2, p.h + 2).blit(p, 1, 1).outline(c || 'k');       // every part gets its own line
const put = (px, p, x, y) => px.blit(p, R(x) - 1, R(y) - 1);                            // an inked part; x, y is where its own first pixel goes
const part = (px, t, x, y) => put(px, ink(typeof t === 'string' ? T(t) : t), x, y);
/* Squash and stretch: rows and columns that are said twice or left out. pull(p, +2, 5) repeats row 5 twice, pull(p, -1, 5) drops it. */
const pull = (p, dh, row, dw, col) => {
  const list = (n, q, d) => { const l = []; for (let i = 0; i < n; i++) { if (d < 0 && i >= q && i < q - d) continue; l.push(i); if (d > 0 && i === q) for (let k = 0; k < d; k++) l.push(i); } return l; };
  const ys = list(p.h, row || 0, dh || 0), xs = list(p.w, col || 0, dw || 0), q = new G.Px(xs.length, ys.length);
  ys.forEach((y, j) => xs.forEach((x, i) => q.set(i, j, p.get(x, y)))); return q;
};
/* The light of the style, for any flat shape: the edge that looks up or left turns light, the one that looks down or right turns dark */
const lit = (p, base, light, dark) => { const q = p.clone(); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.get(x, y) === base) { if (p.get(x + 1, y) === '.' || p.get(x, y + 1) === '.') q.set(x, y, dark); else if (p.get(x - 1, y) === '.') q.set(x, y, light); } return q; };
/* a round-ended limb through points, w pixels thick */
const BRUSH = { 2: ['XX', 'XX'], 3: ['.X.', 'XXX', '.X.'], 4: ['.XX.', 'XXXX', 'XXXX', '.XX.'], 5: ['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.'] };
const limb = (p, pts, c, w) => { const b = BRUSH[w].map(r => r.replace(/X/g, c)), o = w >> 1; for (let n = 0; n + 1 < pts.length; n++) { const [x0, y0] = pts[n], [x1, y1] = pts[n + 1], k = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let s = 0; s <= k; s++) p.stamp(R(x0 + (x1 - x0) * s / k) - o, R(y0 + (y1 - y0) * s / k) - o, b); } return p; };
const DARK = { i: 'I', j: 'I', L: 'P', E: 'P' };
const shadow = (px, cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + .4)) ** 2 + ((y - cy) / (ry + .4)) ** 2 <= 1) { const d = DARK[px.get(x, y)]; if (d) px.set(x, y, d); } };
/* one wind for everything: it runs through the picture from left to right, twice in the loop */
const wind = (x, f) => sin(TAU * f / 24 - x * .045) * (.8 + .2 * sin(TAU * f / 48));
/* cloth on a line: the lower a row hangs, the further the wind takes it */
const sway = (p, f, x, amp) => { const q = new G.Px(p.w + 8, p.h); for (let y = 0; y < p.h; y++) { const d = 4 + R(amp * Math.pow(y / p.h, 1.2) * wind(x + y * 3, f)); for (let i = 0; i < p.w; i++) if (p.get(i, y) !== '.') q.set(i + d, y, p.get(i, y)); } return q; };

/* ---- the ground ---- */
const top = x => 88 + R(1.6 * sin(x / 17 + 1)), bot = x => 104 + R(1.6 * sin(x / 21 + 3.4));
function ground(px, f) {
  px.rect(0, 0, 192, 120, 'i');
  for (let x = 0; x < 192; x++) { px.rect(x, top(x), 1, bot(x) - top(x), 'L'); px.rect(x, top(x), 1, 2, 'P'); px.set(x, bot(x), 'I'); }
  [[14, 98], [51, 92], [73, 100], [118, 93], [147, 99], [176, 94]].forEach(([x, y]) => px.stamp(x, y, ['EE.', 'EEP', '.PP']));
}
/* small things that grow: no ink, they belong to the ground; only their tips move */
const TUFT = [['..h...', '..h..h', 'h.hh.h', 'hh.hhh', '.hhhh.'], ['.h...', '.h..h', '.hh.h', 'h.hhh', 'hhhh.'], ['h...', 'h..h', 'hh.h', '.hhh']];
function tuft(px, x, y, f, k) { const t = TUFT[k || 0], d = R(1.2 * wind(x, f)); t.forEach((r, j) => px.stamp(x + (j < 2 ? d : 0), y - t.length + 1 + j, [r])); }
function flower(px, x, y, f, c, tall) {
  const t = tall || 6, d = R(1.5 * wind(x, f)), m = d > 0 ? 1 : 0;
  for (let j = 0; j < t; j++) px.set(x + R(d * Math.pow(j / t, 1.5)), y - j, 'h'); px.stamp(x - 2, y - 2, ['h...h', '.h.h.']);
  part(px, sheet(5, 5, p => { p.stamp(0, 0, ['.' + c + '.' + c + '.', c.repeat(5), '.' + c + c + c + '.', c.repeat(5), '.' + c + '.' + c + '.']); p.set(2, 2, c === 'x' || c === 'v' ? 'u' : 'v'); }), x + d - 2, y - t - 4);
}

/* ---- roofs: painted scales, big enough to count ---- */
const SCALE = ['qqqrrrqq', 'qssrrrrr', 'qsrrrrrr', 'qrrrrrrr', 'qrrrrrrr', 'qqrrrrrq'];
function roof(w, rows, slope, map) {
  const h = rows * 6, p = new G.Px(w, h);
  for (let y = 0; y < h; y++) { const a = R(slope * Math.pow(1 - y / (h - 1), 1.35)), n = (y / 6) | 0, ly = y % 6, last = n === rows - 1;
    for (let x = a; x < w - a; x++) { const lx = mod(x + 1 - ((rows - 1 - n) % 2) * 4, 8); let c = SCALE[ly][lx];
      if (last && ((ly === 4 && lx === 0) || (ly === 5 && (lx < 2 || lx === 7)))) continue;
      if (c === 's' && x > w * .62) c = 'r'; if (x > w - a - 6) c = { r: 'q', q: 'p', s: 'q' }[c]; p.set(x, y, c); } }
  return map ? p.swap(map) : p;
}
const BLUE = { s: 'o', r: 'n', q: 'm', p: 'l' };

/* ---- the house ---- */
const DOOR = `
...FFFFF...
..HFFFFFF..
.HFFFFFFFD.
HFFwFwFFFFD
HFwwwwwFFFD
HFFwwwFFFFD
HFFFwFFFFFD
HFFFFFFFFFD
HFFFFFFFFFD
HFFFFFFFvFD
HFFFFFFFvFD
HFFFFFFFFFD
HFFFFFFFFFD
HFFFFFFFFFD
HFFFFFFFFFD`;
const beam = (p, x, y, w, h) => p.rect(x, y, w, h, 'b').rect(x, y, w > h ? w : 1, w > h ? 1 : h, 'c');
const CAT = `
.uu.....uu.
uuCu...uCuu
uuuuutuuuuu
uuutututuuu
uuuuuuuuuuu
uuuuuuuuuuu
uuuuuuuuuuu
uuuwwCwwuuu
uuwwwwwwwuu
.uwwwwwwwu.
.uuwwwwwuu.`;
const SUN = `
..xx.xx..
.xxxxxxx.
xxxbbbxxx
xxbcbbbxx
.vbbbbbv.
xxbbbbbvx
xvvbbbvvx
.vvvvvvv.
..vv.vv..`;
function sunflower(px, x, y, tall, f) {
  const d = 2.2 * wind(x, f), L = 40, q = k => 20 + R(d * k * k);
  part(px, sheet(L, tall + 4, p => { for (let j = 0; j <= tall; j++) p.rect(q(j / tall), tall - j, 2, 1, 'h'); p.stamp(q(.35) - 4, R(tall * .62), ['ii...', 'hhhi.', '.hhh.']).stamp(q(.3) + 2, R(tall * .7), ['..ii', '.ihh', 'hhh.']); }), x - 20, y - tall);
  part(px, SUN, x - 3 + R(d), y - tall - 6);
}
/* a box of flowers under a window; the leaves stand, the heads nod. between: whoever sits behind the board */
function flowerbox(px, x, y, w, f, seed, between) {
  const n = Math.floor((w + 1) / 5);
  part(px, sheet(w, 9, p => {
    for (let i = 0; i < n; i++) p.rect(i * 5, 4, 4, 1, 'h'); p.rect(0, 5, w, 3, 'h'); for (let i = 0; i < n; i++) p.set(i * 5 + 1, 5, 'i').set(i * 5 + 4, 5, 'g');
    for (let i = 0; i < n; i++) { const X = i * 5 + R(.9 * wind(x + i * 9, f)), c = 'rwxC'[(i + seed) % 4], Y = 1 + (i % 2); p.stamp(X, Y, ['.' + c + c + '.', c + (c === 'x' ? 'uu' : 'xx') + c, '.' + c + c + '.']); }
  }), x, y - 7);
  if (between) between();
  part(px, sheet(w, 3, p => p.rect(0, 0, w, 3, 'c').rect(0, 0, w, 1, 'd').rect(w - 2, 1, 2, 2, 'b')), x, y);
}
function pane(px, x, y, w, h) { part(px, sheet(w, h, p => { p.rect(0, 0, w, h, 'w').rect(1, 1, w - 2, h - 2, 'n').rect(w >> 1, 0, 1, h, 'w'); for (const a of [1, (w >> 1) + 1]) p.rect(a, 1, 3, 1, 'O').rect(a, 2, 1, 2, 'O'); }), x, y); }
function cat(px, x, y, f) {                                                                                        // x, y: the board it sits behind
  const c = mod(f - 9, 16), duck = [2, 5, 5, 4, 3, 1, 0, 0][c] || 0, look = f < 4 ? 0 : f < 15 ? -1 : f < 25 ? 0 : f < 45 ? 1 : 0, shut = c < 3 || f === 30 || f === 31;    // each blow of the hammer makes it duck
  part(px, sheet(11, 10 - duck, p => { p.stamp(0, 0, CAT); if (c < 4) p.rect(0, 0, 11, 2, '.').stamp(0, 1, ['uu.......uu']); [1, 7].forEach(a => p.stamp(a + look, 4, shut ? ['uuu', 'uuu', 'kkk'] : ['wwk', 'wkk', 'kkk'])); }), x, y - 10 + duck);
}
function house(px, X, Y, f) {
  shadow(px, X + 34, Y + 69, 32, 3);
  // the chimney gathers itself and puffs
  const b = f % 24, sq = at([0, 1, 2, 2, -2, -1, 1, 0, 0], b < 9 ? b : 8), fat = sq > 0 ? 1 : 0, thin = sq < 0 ? 1 : 0;
  part(px, sheet(8 + fat * 2 - thin * 2, 17 - sq, p => { p.rect(0, 0, 12, 17, 'r').rect(p.w - 2, 0, 2, 17, 'q').rect(1, 4, 2, 1, 's'); for (let y = 2, n = 0; y < 17; y += 4, n++) p.rect(0, y + 1, 12, 1, 'q').rect(n % 2 ? 2 : 5, y - 2, 1, 3, 'q'); }), X + 42 - fat + thin, Y + sq);
  part(px, sheet(10 + fat * 2, 3, p => p.rect(0, 0, 12, 3, '1').rect(0, 0, 12, 1, 'w').rect(0, 2, 12, 1, '2')), X + 41 - fat, Y - 1 + sq);
  // ground floor
  part(px, sheet(43, 21, p => {
    p.rect(0, 0, 43, 21, 'E').rect(0, 0, 43, 3, 'P'); beam(p, 0, 0, 3, 21); beam(p, 16, 0, 3, 21); beam(p, 40, 0, 3, 21);
    p.rect(0, 17, 43, 4, '2').rect(0, 17, 43, 1, '1'); for (let x = 5; x < 43; x += 8) p.rect(x, 18, 1, 3, '3');
  }), X + 8, Y + 47);
  part(px, DOOR, X + 12, Y + 52); part(px, sheet(15, 3, p => p.rect(0, 0, 15, 1, 'w').rect(0, 1, 15, 2, '2').rect(13, 1, 2, 2, '3')), X + 10, Y + 67);
  pane(px, X + 30, Y + 51, 15, 9); flowerbox(px, X + 29, Y + 60, 17, f, 1);
  // upper floor
  part(px, sheet(49, 18, p => {
    p.rect(0, 0, 49, 18, 'E').rect(0, 0, 49, 6, 'P');
    for (let i = 0; i < 11; i++) { p.rect(3 + i, 16 - i, 4, 1, 'b').rect(42 - i, 16 - i, 4, 1, 'b'); p.set(3 + i, 16 - i, 'c'); p.set(42 - i, 16 - i, 'c'); }
    beam(p, 0, 0, 3, 18); beam(p, 12, 0, 3, 18); beam(p, 34, 0, 3, 18); beam(p, 46, 0, 3, 18);
  }), X + 5, Y + 29);
  part(px, sheet(51, 3, p => p.rect(0, 0, 51, 3, 'b').rect(0, 0, 51, 1, 'c')), X + 4, Y + 45);
  pane(px, X + 21, Y + 34, 17, 11); flowerbox(px, X + 20, Y + 46, 19, f, 0, () => cat(px, X + 24, Y + 45, f)); [25, 31].forEach(x => part(px, 'uuu\nuuw', X + x, Y + 45));
  // roof
  part(px, roof(55, 4, 7), X + 2, Y + 9);
  part(px, sheet(47, 5, p => { for (let x = 0; x < 47; x++) { const y = R(2 * (1 - ((x - 23) / 23) ** 2)); p.rect(x, y, 1, 3, 'q').set(x, y, 's'); } }), X + 6, Y + 6);
}
/* smoke: balls that swell, hang and shrink as the wind takes them; two puffs in the loop */
function smoke(px, x, y, f, every, life) {
  for (let n = 0; n * every < N; n++) { const t = mod(f - 4 - n * every, N) / life; if (t >= 1) continue;
    const r = [3.5, 5.5, 4.5, 4.5, 4.5, 4.5, 3.5, 3.5, 3.5, 2.5, 2.5, 1.5][Math.floor(t * 12)], X = R(x + 44 * Math.pow(t, 1.35)), Y = R(y - 1 - r - 3 * sin(Math.min(1, t * 2.4) * Math.PI / 2) + 2 * sin(t * 11) * t);
    part(px, sheet(24, 20, p => { const lobes = r > 2 ? [[0, 0, r], [-R(r * .9), 1, r * .55 + .4], [R(r * .9), 1, r * .55 + .4]] : [[0, 0, r]]; lobes.forEach(([a, b, q]) => p.disc(11 + a, 10 + b, q, 'w')); const q = p.clone(); for (let j = 0; j < 20; j++) for (let i = 0; i < 24; i++) if (q.get(i, j) !== '.' && (q.get(i, j + 1) === '.' || q.get(i + 1, j) === '.' || (r > 3 && q.get(i, j + 2) === '.'))) p.set(i, j, '1'); }), X - 11, Y - 10); }
}

/* ---- the oak ---- */
const TRUNK = `
.....dccccccb......
.....dccccccb......
.....dcaaaccb......
.....dcaaaccb......
.....dcaaaccbb.....
....ddcccccbbb.....
...ddccccccbbbb....
.dddccccccccbbbbb..
dddcc.ccccc.cbbbbbb`;
const ACORN = 'bbb\nedd\nddc\n.c.';
function oak(px, X, Y, f) {
  shadow(px, X + 23, Y + 45, 17, 3);
  part(px, TRUNK, X + 11, Y + 36);
  const sw = (x, y) => [R(1.4 * wind(X + x, f - y * .06)), R(.7 * wind(X + x + 25, f))];
  const balls = [[20, 10, 9.5], [9, 18, 8.5], [32, 17, 8.5], [6, 25, 5.5], [21, 20, 9.5], [35, 26, 5.5], [13, 28, 8.5], [28, 28, 7.5]];
  part(px, sheet(44, 40, p => balls.forEach(([x, y, r]) => { const [a, b] = sw(x, y); x += a + 1; y += b;
    p.disc(x, y, r, 'g').disc(x - 1, y - 1, r - 1, 'h'); if (r < 6) return;
    const q = new G.Px(p.w, p.h).disc(x - 1, y - 1, r - 2, 'i').disc(x + 1, y + 1, r - 2, '.'); for (let i = 0; i < q.d.length; i++) if (q.d[i] === 'i') p.d[i] = 'i';
    p.rect(x - R(r * .55), y - R(r * .62), 2, 1, 'j').set(x - R(r * .55) - 1, y - R(r * .62) + 1, 'j'); })), X - 1, Y);
  [[7, 33], [33, 33]].forEach(([x, y]) => { const d = 1.6 * wind(X + x + 10, f); part(px, ACORN, X + x + R(d), Y + y - (abs(d) > 1.2 ? 1 : 0)); });
}
/* a falling leaf: three swings on the way down, a rest on the grass, then it is gone */
const LEAF = [['hh..', 'hhhi', '.hh.'], ['.ih', 'hhh', 'hh.', 'h..'], ['..hh', 'ihhh', '.hh.'], ['hh.', 'hhi', '.hh', '..h']];
function leaf(px, f, f0, x0, y0, y1) { const t = mod(f - f0, N), n = 24; if (t > n + 9) return; if (t > n + 7) return void part(px, 'h', x0 + 8, y1 + 2); const u = Math.min(1, t / n), s = sin(u * TAU * 1.5), x = x0 + 7 * s + 6 * u, y = y0 + (y1 - y0) * u + 1.5 * cos(u * TAU * 3); part(px, sheet(4, 4, p => p.stamp(0, 0, LEAF[u === 1 ? 0 : cos(u * TAU * 1.5) > 0 ? (abs(s) < .5 ? 0 : 3) : (abs(s) < .5 ? 2 : 1)])), x, y); }

/* ---- washing on the line ---- */
const WASH = { shirt: `
...rr....rr...
.srrrrrrrrrrr.
wwwwwwwwwwwwww
wwwwwwwwwwwwww
rr.rrrrrrrr.rr
...rrrrrrrq...
...wwwwwww1...
...wwwwwww1...
...rrrrrrrq...
...rrrrrrrq...
...wwwwwww1...`, pants: `
nnnnnnnnnn
onnnnnnnnm
onnnnnnnnm
onnnnnnnnm
onnnmnnnnm
onnm..onnm
onnm..onnm
onnm..onnm
onnm..onnm
onnm..onnm
onnm..onnm`, sheet: `
vvvvvvvvvvvv
xvvvvvvvvvvu
xvvvvvvvvvvu
xvvvvvvvvvvu
xvvvvvvvvvvu
wwwwwwwwwwww
xvvvvvvvvvvu
xvvvvvvvvvvu
xvvvvvvvvvvu
xvvvvvvvvvvu` };
function washing(px, x0, y0, x1, y1, f) {
  const rope = x => { const t = (x - x0) / (x1 - x0); return R(y0 + (y1 - y0) * t + (5 + .8 * wind(x0, f)) * 4 * t * (1 - t)); };
  for (let x = x0; x <= x1; x++) px.set(x, rope(x), 'k');
  [['sheet', 7, 2.5], ['shirt', 21, 2.5], ['pants', 38, 2.5]].forEach(([k, d, amp]) => { const p = T(WASH[k]), x = x0 + d, y = rope(x + (p.w >> 1)); part(px, sway(p, f, x, amp), x - 4, y + 1); [2, p.w - 4].forEach(a => px.stamp(x + a, y - 1, ['dc', 'dc', 'dc'])); });
}

/* ---- a butterfly ---- */
function butterfly(px, f, x0, y0) {
  const a = TAU * f / N, x = x0 + 16 * sin(a) + 3 * sin(a * 3), y = y0 + 6 * sin(a * 2) - 1.6 * abs(sin(a * 6)), w = at([0, 1, 2, 1], f);
  part(px, ['zz...zz\nzCz.zCz\nzzzKzzz\n.zzKzz.\n.zC.Cz.', '.zz.zz.\n.zC.Cz.\n.zzKzz.\n..zKz..\n..z.z..', '...zz..\n..zzz..\n..zCz..\n..Kzz..\n...z...'][w], x, y);
}

/* ---- the smithy ---- */
const FLAME = [`
.....u.....
....uu.....
....uuu..u.
.u..uvuu.u.
.uu.uvvuuu.
.uuuvvvvuu.
uuvvvxxvvuu
uuvvxxxxvuu
uuvxxwwxxvu
.uvxwwwwxv.`, `
...........
......u....
.....uu....
.u..uuu..u.
.uu.uvuu.u.
.uuuvvvuuu.
uuvvvvxvvuu
uuvvxxxxvuu
uuvxxwwxxvu
.uvxwwwwxv.`, `
......u....
......uu...
..u..uuu...
..u..uvuu..
.uu.uvvuuu.
.uuuvvvvuu.
uuvvvxxvvuu
uuvvxxxxvuu
uuvxxwwxxvu
.uvxwwwwxv.`, `
...........
....u......
....uu.....
..u.uuu..u.
.uu.uvuuuu.
.uuuvvvuuu.
uuvvxvvvvuu
uuvxxxxxvuu
uuvxxwwxxvu
.uvxwwwwxv.`];
function smithy(px, X, Y, f) {
  shadow(px, X + 30, Y + 46, 29, 3);
  part(px, sheet(8, 12, p => { p.rect(0, 0, 8, 12, '2').rect(6, 0, 2, 12, '3').rect(0, 0, 8, 2, '1').rect(0, 6, 8, 1, '3').rect(3, 2, 1, 4, '3'); }), X + 40, Y - 6);
  const flare = [0, 0, 1, 2, 2, 1, 1, 0][mod(f - 9, 16)] || 0;
  part(px, sheet(48, 30, p => p.rect(0, 0, 48, 30, 'a').rect(0, 26, 48, 4, 'b')), X + 4, Y + 14);
  const shake = [0, 1, -1, 1, 0][mod(f - 9, 16)] || 0; part(px, '.222.22.\n22...322\n23....33\n23....33\n23....33\n.23..33.\n.33..33.', X + 11 + shake, Y + 18);
  part(px, sheet(21, 23, p => { p.rect(0, 0, 21, 23, '2').rect(0, 0, 21, 1, '1').rect(19, 0, 2, 23, '3'); for (let y = 5, n = 0; y < 23; y += 6, n++) p.rect(0, y, 21, 1, '3').rect(n % 2 ? 4 : 8, y - 5, 1, 5, '3').rect(n % 2 ? 14 : 18, y - 5, 1, 5, '3'); p.disc(10, 12, 7.5, 'k').rect(3, 12, 15, 11, 'k'); }), X + 28, Y + 22);
  px.stamp(X + 33, Y + 33 - flare, at(FLAME, (f / 2) | 0).trim().split('\n')); px.rect(X + 32, Y + 43 - flare, 13, 2 + flare, 'u').rect(X + 34, Y + 43, 3, 1, 'x').rect(X + 40, Y + 44, 3, 1, 'x');
  [5, 50].forEach(x => part(px, sheet(4, 33, p => p.rect(0, 0, 4, 33, 'c').rect(0, 0, 1, 33, 'd').rect(3, 0, 1, 33, 'b')), X + x - 2, Y + 13));
  part(px, roof(55, 2, 5, BLUE), X + 1, Y + 3);
  part(px, sheet(49, 4, p => { for (let x = 0; x < 49; x++) { const y = R(1 * (1 - ((x - 24) / 24) ** 2)); p.rect(x, y, 1, 3, 'm').set(x, y, 'o'); } }), X + 4, Y);
}

/* ---- the woman with the basket ---- */
const W_HEAD = `
....KKKKKKK....
..KKKKKKKKKKK..
.KKzzKKKKKKKKK.
KKzKKKKKKKKKKKK
KKKKKKKMMMMMKKK
KKKKKMMMMMMMMMK
KKKKMMwwkMMwwkM
KKKKMMwkkMMwkkM
KKKKMMkkkMMkkkM
.KKKMMkkkMMkkkM
.KKNCCMMMMMMMC.
..KNMMMqMMqMMM.
....NMMMqqMMM..
......NMMMMM...`;
/* the pony tail comes one frame after the head: hanging, trailing, flying, thrown up */
const TAIL = [`
...KKK
..KKKK
.KKKK.
KKzKK.
KzKKK.
KKKKK.
KKKKK.
.KKKK.
.KKK..
..K...`, `
....KKK
..KKKKK
.KKKKK.
KzzKKK.
KzKKKK.
KKKKK..
KKKK...
.KK....`, `
...KKKK
.KKKKKK
KzzKKKK
KzKKKKK
KKKKKK.
.KKKK..`, `
.KKK...
KzzKKK.
KzKKKKK
KKKKKKK
.KKKKKK
...KKK.`];
const BOW = `
vv.vv
xvvvv
.vuv.
vv.vv`;
const DRESS = [`
.....rrrr.....
....srrrrq....
...ssrrrrrq...
...srrrrrrqq..
..ssrrrrrrrq..
.ssrrrrrrrrqq.
.srrrrrrrrrrq.
ssrrrrrrrrrrqq
xxxxxxxxxxxxvv
.xxxxxxxxxxvv.`, `
.....rrrr.....
....srrrrq....
...ssrrrrrq...
...srrrrrrq...
..ssrrrrrrqq..
..srrrrrrrrq..
..srrrrrrrrq..
.ssrrrrrrrrqq.
.srrrrrrrrrqq.
.xxxxxxxxxxvv.
..xxxxxxxxvv..`];
const SHOE = { flat: `
..bbb..
.bccbbb
bbbbbbb
bbbbbbb`, heel: `
.....b.
...bbbb
.bccbbb
bbbbbb.
.bbb...`, toe: `
..b....
.bbb...
bbcbb..
bbbbbbb
..bbbbb
....bb.`, tip: `
.bbb.
bcbbb
bcbbb
bbbbb
.bbbb
..bb.` };
const BASKET = `
...ccccc..
..c.....c.
.c.....rrc
.c.rr.rrqc
eeeeeeeeee
dcedcedcec
dedcedcedc
ddcedcedcc
.ccccccccc`;
const HAND = c => ['.' + c + c + '.', c + c + c + c, c + c + c + c, '.' + c + c + '.'];
function woman(px, f, X0, gy) {
  const c = f % 8, X = X0 === undefined ? R(-12 + 4.5 * f) : X0; gy = gy || 98;                         // 4.5 pixels a frame, 216 in the loop: in on the left, out on the right
  const dy = at([0, 1, 0, -2], c), hy = at([0, 2, 0, -2], c);
  shadow(px, X + 1, gy, at([10, 10, 8, 7], c), 2);
  const leg = (k, skin) => {                                                                            // on the ground a foot goes back 5, 4, 5 pixels: exactly as far as she goes forward
    const x = [7, 2, -2, -7, -9, -5, 1, 6][k], y = [0, 0, 0, 0, -3, -5, -4, -2][k], t = ['heel', 'flat', 'flat', 'toe', 'tip', 'tip', 'flat', 'heel'][k];
    part(px, sheet(40, 24, p => limb(p, [[20 + (x > 0 ? 1 : -1), 8 + dy], [20 + x - (t === 'heel' ? 2 : 0), 15 + y]], skin, 3)), X - 20, gy - 18);
    part(px, SHOE[t], X + x - (t === 'tip' ? 2 : 3), gy + y - { flat: 3, heel: 4, toe: 5, tip: 5 }[t]);
  };
  leg((c + 4) % 8, 'N');
  const by = at([0, 2, 1, -2], c), bx = at([0, 0, 0, -1, 0, 0, 0, -1], c);                               // the far hand carries; the basket comes late
  part(px, BASKET, X + 1 + bx, gy - 15 + by); part(px, sheet(4, 4, p => p.stamp(0, 0, HAND('N'))), X + 3 + bx, gy - 16 + by);
  leg(c, 'M');
  part(px, DRESS[at([0, 0, 1, 1], c)], X - 8, gy - 14 + dy);
  const tl = at([1, 2, 3, 0], c), sq = at([0, -1, 0, 0], c); part(px, TAIL[tl], X - 11, gy - 25 + hy + [2, 1, 0, -2][tl]);
  part(px, pull(T(W_HEAD), sq, 3), X - 8, gy - 27 + hy - sq); part(px, BOW, X - 10, gy - 24 + hy);
  const [ax, ay] = [[-7, 4], [-6, 5], [-3, 7], [2, 7], [5, 5], [5, 6], [1, 7], [-4, 6]][c];              // the near arm swings
  part(px, sheet(34, 30, p => { limb(p, [[16, 8], [16 + ax * .5, 8 + ay * .6], [16 + ax, 7 + ay]], 'M', 2); p.stamp(14 + ax, 5 + ay, HAND('M')); limb(p, [[16, 7], [16 + ax * .3, 8 + ay * .3]], 'w', 4); p.rect(R(16 + ax * .3) - 1, R(8 + ay * .3) + 1, 2, 1, '1'); }), X - 18, gy - 18 + dy);
}

/* ---- the smith ---- */
const S_HEAD = `
.....SSSSSS.....
...SSSSSSSSSS...
..SwwSSSSSSSSS..
.SSwSSSSSSSSSTT.
.SSSSSSSSSSSSTuu
.uuuSSSuuuuSSuuu
SwwkSSSwwkSSTuuu
SwkkTTTwkkSSSuuu
SkkkTTTkkkSSSuuu
CCTTTTTTCCSSuuuu
uvvuTTuvvuuuuuuu
uuuuuuuuuuuuuuu.
uuuuuuuuuuuuutt.
.uuuuuuuuuuutt..
...uuuuuuutt....`;
const S_BODY = `
....nnnnnnnn....
..onnnnnnnnnnm..
.onncnnnncnnnnm.
.onnccccccnnnnm.
.nndddddddcnnnm.
.ndddddddddcnnm.
.ndddddddddcnnm.
.bddddddddbcbbb.
..ddddddddd4444.
..dddddddcc444..
..ddddddcc.444..`;
const BOOT = `
...bbbb
..bbbbb
.bccbbb
bbbbbbb
bbbbbbb`;
const S_SHUT = ['.SSSSSSSSSSSTuuu', 'SkkkTTTkkkSSSuuu', 'SSSSTTTSSSSSSuuu'];     // eyes squeezed, rows 6 to 8 of the head
const ANVIL = `
....11111111111
122222222222223
.12222222222233
...2222222233..
.....222233....
.....222233....
....22222333...
...2222222333..`;
/* two bones: where the elbow is when the hand is there */
const elbow = (x0, y0, x1, y1, l, side) => { const dx = x1 - x0, dy = y1 - y0, d = Math.min(Math.hypot(dx, dy), l * 2 - .01) || 1, h = Math.sqrt(l * l - d * d / 4), L = Math.hypot(dx, dy) || 1; return [x0 + dx / 2 - dy / L * h * side, y0 + dy / 2 + dx / L * h * side]; };
function hammer(px, x, y, ang) {      // x, y: the fist; ang: which way the handle points
  const a = ang * Math.PI / 180, ux = cos(a), uy = sin(a), W = 44, q = (d, e) => [22 + ux * d - uy * e, 22 + uy * d + ux * e];
  const head = lit(sheet(W, W, p => p.poly([q(8, -4.6), q(12.6, -4.6), q(12.6, 4.6), q(8, 4.6)], '2')), '2', '1', '3');
  part(px, sheet(W, W, p => limb(p, [q(-2, 0), q(9, 0)], 'c', 2).blit(head, 0, 0)), x - 22, y - 22);
}
const BLOW = [ // fist x, fist y, the hammer's angle, how far the body is stretched (+) or squashed (-), how far it leans to the left
  [-8, -9, 180, 0, 0], [-8, -10, 186, -1, 0], [-10, -16, 212, 0, 0], [-8, -24, 246, 1, -1], [6, -28, 290, 2, -2], [8, -27, 312, 2, -2], [8, -26, 306, 1, -2], [9, -27, 320, 2, -3],
  [-9, -14, 194, 0, 2], [-8, -9, 180, -2, 2], [-8, -13, 198, -1, 1], [-8, -15, 205, 0, 0], [-8, -12, 193, 0, 0], [-8, -9, 180, -1, 0], [-8, -9, 180, 0, 0], [-8, -9, 180, 0, 0]];
function smith(px, X, gy, f) {
  const c = f % 16, [hx, hy, an, st, le] = BLOW[c], bx = X - (le > 0 ? 1 : le < 0 ? -1 : 0), hd = X - le, above = c > 3 && c < 8;
  shadow(px, X + 1, gy, 12, 2);
  part(px, BOOT, X - 8, gy - 4); part(px, BOOT, X + 2, gy - 4);
  part(px, pull(T(S_BODY), st, 5), bx - 8, gy - 13 - st);
  anvil(px, X - 26, gy + 7, c);
  if (c === 8) part(px, sheet(70, 60, p => { for (let t = 0; t <= 1; t += .02) { const a = (322 - 140 * t) * Math.PI / 180; p.disc(36 + 19 * cos(a) - 2 * t, 32 + 21 * sin(a) + 4 * t, .3 + 3.6 * t, t > .35 ? 'w' : '1'); } }), X - 36, gy - 47);
  const head = () => { const h = T(S_HEAD); if (c === 9 || c === 10) h.stamp(0, 6, S_SHUT.map(r => r.replace(/^\./, 'S'))); part(px, h, hd - 9, gy - 26 - R(st * 1.4)); };
  if (above) head();
  hammer(px, X + hx, gy + hy, an);
  part(px, sheet(60, 50, p => { const s = [36, 31 - st], h = [30 + hx, 42 + hy], e = elbow(...s, ...h, 7, hx < 0 ? -1 : 1); limb(p, [e, h], 'S', 4); limb(p, [s, e], 'n', 4); p.stamp(28 + hx, 40 + hy, ['.SSS.', 'SSSSS', 'SSSST', 'SSSTT', '.STT.']); }), X - 30, gy - 42);
  if (!above) head();
  sparks(px, X - 19, gy - 4, c - 9);
}
const STAR = [`
.....x.....
.....x.....
.x...x...x.
..xxwwwxx..
..xwwwwwx..
xxxwwwwwxxx
..xwwwwwx..
..xxwwwxx..
.x...x...x.
.....x.....
.....x.....`, `
...x...
.v.x.v.
..xwx..
xxwwwxx
..xwx..
.v.x.v.
...x...`];
function sparks(px, x, y, t) {      // t: frames since the blow
  if (t < 0 || t > 3) return;
  if (t > 0) for (let n = 0; n < 7; n++) {
    const a = (-176 + n * 28.5) * Math.PI / 180, v = [4.4, 5, 4.4, 5.2, 4.6, 5, 4.2][n], u = Math.min(t, 2.6) - .2, X = R(x + cos(a) * v * u * (1 - u * .06)), Y = R(y + sin(a) * v * u + .7 * u * u);
    if (t < 3 && n % 2) px.stamp(X - 1, Y - 1, ['.x.', 'xwx', '.x.']); else px.rect(X, Y, 2, 2, t < 3 ? 'x' : 'v');
  }
  if (t < 2) { const s = T(STAR[t]); px.blit(s, x - (s.w >> 1), y - (s.h >> 1)); }
}
function anvil(px, x, gy, c) {
  const jump = at([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 1, 0, 0, 0], c), flat = c === 9 ? 1 : 0;
  shadow(px, x + 9, gy, 9, 2);
  part(px, sheet(11 + flat * 2, 4, p => p.rect(0, 0, 13, 4, 'c').rect(0, 0, 13, 1, 'e').rect(9, 1, 5, 3, 'b')), x + 2 - flat, gy - 3);
  part(px, pull(T(ANVIL), -flat, 5), x, gy - 11 + flat - jump);
}

/* ---- the child and the dog ---- */
const C_HEAD = `
...KKKKKK...
.KKKKKKKKKK.
.KzzKKKKKKK.
KKzKKKKKKKKK
KKKKKKKKKKKK
KKMMMKKMMMKK
KMMMMMMMMMMK
MMMMMMMMMMMM
MMMMMMMMMMMM
MMMMMMMMMMMM
CCMMMMMMMMCC
.NMMMMMMMMN.`;
const EYES = { open: ['wwk', 'wkk', 'kkk'], glad: ['...', '.k.', 'k.k'], shut: ['...', '...', 'kkk'] };
const MOUTH = { smile: ['q..q', '.qq.'], laugh: ['qqqq', '.rr.'], o: ['.qq.', '.qq.'] };
/* the knot of hair: at rest, pressed flat on the way up, thrown up on the way down, leaning to either side */
const KNOT = [`
.KK.KK.
KzKKKKK
KzKKKKK
.KKKKK.
..rrr..`, `
.KKK.KKK.
KzzKKKKKK
KKKKKKKKK
...rrr...`, `
.KK.KK.
KzKKKKK
KzKKKKK
KKKKKKK
.KKKKK.
..KKK..
..rrr..`, `
.KK.....
KzKKKK..
KzKKKKK.
.KKKKKK.
...rrr..`];
const C_DRESS = `
..vvvvvv..
.xvvvvvvu.
.xvvvvvvu.
xvvvvvvvuu
xvvvvvvvuu
wwwwwwwwww`;
const LEAP = [ // up, stretch, left hand, right hand, knot of hair, eyes, mouth
  [0, 0, [-7, -4], [7, -4], 0, 'open', 'smile'], [0, -1, [-8, -4], [8, -4], 0, 'open', 'smile'], [0, -2, [-9, -3], [9, -3], 2, 'shut', 'smile'], [4, 1, [-9, -9], [9, -9], 1, 'open', 'laugh'],
  [9, 1, [-9, -15], [9, -15], 1, 'glad', 'laugh'], [11, 0, [-10, -16], [10, -16], 0, 'glad', 'laugh'], [11, 0, [-10, -15], [10, -15], 0, 'glad', 'laugh'], [8, 0, [-10, -14], [10, -14], 2, 'glad', 'laugh'],
  [2, 1, [-10, -15], [10, -15], 2, 'open', 'laugh'], [0, -2, [-9, -7], [9, -7], 1, 'shut', 'smile'], [0, -1, [-8, -4], [8, -4], 1, 'open', 'smile'], [0, 1, [-7, -4], [7, -4], 2, 'open', 'smile']];
const LEAPS = [4, 26], leapAt = f => LEAPS.map(a => f - a).find(d => d >= 0 && d < 12);                 // she sees her, leaps, waves while she passes, leaps again, waves goodbye
function child(px, X, gy, f) {
  const j = leapAt(f), left = f < 26, w = j === undefined ? f - (left ? 16 : 38) : -1, on = w >= 0 && w < 9;
  let [up, st, L, Q, knot, eyes, mouth] = LEAP[j === undefined ? 0 : j], look = f < 2 || f > 45 ? 0 : f < 17 ? -1 : f < 25 ? 0 : 1, lean = 0;
  if (on) { const out = w === 0 || w === 8, h = [10 + at([-1, 0, 2, 1, -1, 0, 2, 1, -1], w), out ? -9 : -15 + at([1, 1, 0, 0, 1, 1, 0, 0, 1], w)]; if (left) L = [-h[0], h[1]]; else Q = h; lean = at([0, 1, 1, 0, 0, 1, 1, 0, 0], w); knot = lean ? 3 : 0; mouth = 'laugh'; }
  shadow(px, X + 1, gy, up > 5 ? 5 : 8, up > 5 ? 1 : 2);
  const y = gy - up, hy = y - 19 - st, tuck = up > 3;
  part(px, tuck ? '.rr.\nrrrr\n.rr.' : '.rrr\nrrrr\nrrrr', X - 5, y - 2); part(px, tuck ? '.rr.\nrrrr\n.rr.' : 'rrr.\nrrrr\nrrrr', X + 1, y - 2);
  part(px, pull(T(C_DRESS), st, 2), X - 5, y - 8 - st);
  const arm = (h, d) => part(px, sheet(40, 40, p => { const s = [d < 0 ? 15 : 24, 27 - st], e = [20 + h[0], 34 + h[1]]; limb(p, [s, h[1] > -8 ? [(s[0] + e[0]) / 2 + d, (s[1] + e[1]) / 2] : [20 + d * 9 + (d < 0 ? 0 : 1), 26 - st], e], 'M', 2); p.stamp(e[0] - 2, e[1] - 2, HAND('M')); p.rect(s[0] - 1, s[1] - 1, 3, 3, 'w'); }), X - 20, y - 34);
  if (L[1] > -8) arm(L, -1); if (Q[1] > -8) arm(Q, 1);
  const k = T(KNOT[knot]); part(px, lean && !left ? k.flip() : k, X - (k.w >> 1), hy - k.h);
  part(px, sheet(12, 12, p => { const e = eyes === 'open' ? 0 : 1; p.stamp(0, 0, C_HEAD).stamp(1 + look + e, 7, EYES[eyes]).stamp(8 + look - e, 7, EYES[eyes]).stamp(4 + look, 9, MOUTH[mouth]); }), X - 6, hy);
  if (L[1] <= -8) arm(L, -1); if (Q[1] <= -8) arm(Q, 1);
  if (j === 9 || j === 10) [-1, 1].forEach(d => { const n = 12 - j; part(px, n > 2 ? '.w.\nwww\nw11' : 'ww\nw1', X + d * (j === 9 ? 8 : 12) - (d < 0 ? n : 0) + (d > 0 ? 0 : 1), gy + 1 - n); });      // dust where she lands
}
const D_HEAD = `
....ccccc...
...cccccccc.
...cwkcccccc
.wwckkcccccc
kkwwkkccccc.
kkwwwcccccc.
wwwwwwwwww..
.wwwwwwww...`;
const D_EAR = [`
bbb.
bbbb
bbbb
bbbb
.bbb
..b.`, `
bbbb.
bbbbb
.bbbb
..bbb`];
const D_BODY = `
.wwwwwwwwwww..
wwwwwwwbbbwww.
wwwwwwbbbbbwww
wwwwwwwbbbwww1
wwwwwwwwwwwww1
.wwwwwwwwwww1.`;
const D_TAIL = [`
ww....
www...
.www..
..www.
...www
....ww`, `
.ww..
www..
.ww..
.www.
..www
...ww`, `
.ww.
.www
..ww
..ww
.www
.ww.`, `
...ww
..www
..ww.
.ww..
www..
ww...`];
function dog(px, X, gy, f) {
  const k = f % 6, s = [2, 1, -1, -2, -1, 1][k], up = [0, 0, 0, 0, 0, 0, 2, 4, 5, 4, 1, 0][leapAt(f)] || 0, y = gy - up;     // s: which way the rump swings
  shadow(px, X + 1, gy, up > 3 ? 7 : 10, 2);
  const rump = s > 0 ? 1 : 0;
  part(px, 'ww\nww\nww\nww', X + 5, y - 3 - (s < 0 ? 1 : 0)); part(px, 'ww\nww\nww\nww', X - 3, y - 3);
  const t = [3, 2, 1, 0, 1, 2][k], tl = T(D_TAIL[t]); part(px, tl, X + 8 + [-4, -3, -1, 0][t], y - 14 - (s < 0 ? 1 : 0));
  part(px, sheet(16, 9, p => { const b = T(D_BODY); for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) if (b.get(i, j) !== '.') p.set(i, j + 1 + (i > 8 ? (s > 0 ? 1 : s < 0 ? -1 : 0) : 0), b.get(i, j)); }), X - 4, y - 9);
  part(px, 'www\nwww\nww1', X + 7, y - 2 - (s > 0 ? 1 : 0)); part(px, 'www\nwww\nww1', X - 5, y - 2);
  const hx = X - 12 + (s < 0 ? 1 : 0), hy = y - 14 + (s > 0 ? 1 : 0);
  part(px, sheet(7, 2, p => p.rect(0, 0, 7, 2, 'n').set(1, 1, 'x')), hx + 4, hy + 8); if (f % 24 > 6) part(px, 'rr\nrr', hx + 3, hy + 7); part(px, D_HEAD, hx, hy);
  part(px, D_EAR[abs(s) > 1 || up > 2 ? 1 : 0], hx + 9, hy + 1 - (up > 3 ? 1 : 0));
}

/* ---- an elder, for the pattern book (not in the scene): the head of an adult, three pixels lower and two further forward, white hair, half-closed eyes, a stick ---- */
const E_HEAD = `
....1111111....
..11111111111..
.11ww1111111122
11w111111111112
1111111SSSSS112
1111SSSSSSSSSS2
1111SS111SS111S
1111SSSSSSSSSSS
1111SSwkkSSwkkS
.111TSkkkSSkkkS
.111CCSSSSSSSC.
..1TSSSTSSTSSS.
....TSSSTTSS...
......TSSS.....`;
const E_BUN = `
.111.
1w111
11112
.122.`;
const E_BODY = `
....zzzzz.....
..Azzzzzzzz...
.Azzzzzzzzzy..
.zzzzzzzzzyy..
zzzzzzzzzyyy..
.FFFFzzyyFD...
.HFFFFFFFFD...
.HFFFFFFFFDD..
HFFFFFFFFFDD..
HFFFFFFFFFFDD.`;
function elder(px, X, gy, f) {
  const b = at([0, 0, 0, 0, 1, 1, 1, 1], f), tap = at([0, 0, 0, 0, 0, 0, 2, 1], f);                         // she breathes once in eight frames and taps her stick
  shadow(px, X + 1, gy, 9, 2);
  part(px, 'bbbbb\nbbbbb\nbbbbb', X - 5, gy - 2); part(px, 'bbbbb\nbbbbb\nbbbbb', X + 1, gy - 2);
  part(px, pull(T(E_BODY), -b, 6), X - 7, gy - 12 + b);
  part(px, E_BUN, X - 10, gy - 24 + b); part(px, E_HEAD, X - 6, gy - 24 + b);
  part(px, sheet(4, 12, p => p.rect(1, 0, 1, 12, 'd').rect(2, 0, 1, 12, 'b').rect(0, 0, 3, 1, 'd')), X + 7, gy - 11 - tap);
  part(px, sheet(12, 6, p => { limb(p, [[2, 2], [7, 3]], 'z', 3); p.stamp(7, 1, HAND('S')); }), X, gy - 11 + b - (tap ? 1 : 0));
}

/* ---- the picture ---- */
function draw(px, f) {
  ground(px, f);
  [[84, 72, 0], [122, 66, 1], [93, 63, 2], [6, 115, 0], [152, 116, 1], [189, 62, 2], [88, 22, 1], [68, 32, 2], [168, 12, 0], [148, 24, 2], [184, 28, 1], [58, 117, 2], [2, 12, 2]].forEach(([x, y, k]) => tuft(px, x, y, f, k));
  oak(px, 98, 2, f);
  washing(px, 60, 46, 114, 43, f);
  house(px, 2, 15, f); smoke(px, 48, 14, f, 24, 34);
  sunflower(px, 67, 85, 17, f); sunflower(px, 75, 87, 10, f);
  smithy(px, 132, 34, f);
  smith(px, 158, 82, f);
  flower(px, 116, 76, f, 'w'); flower(px, 107, 82, f, 'C', 5);
  leaf(px, f, 8, 104, 30, 62);
  woman(px, f);
  flower(px, 30, 115, f, 'C', 7); flower(px, 41, 117, f, 'w', 5); flower(px, 140, 116, f, 'x', 6); flower(px, 166, 114, f, 'C', 7); flower(px, 175, 117, f, 'w', 5);
  child(px, 81, 115, f); dog(px, 108, 115, f);
  butterfly(px, f, 100, 66);
}

/* ---- eight things, 16 x 16, eight frames of 150 ms ---- */
const TWINKLE = [['.w.', 'www', '.w.'], ['..w..', '.xwx.', 'wwwww', '.xwx.', '..w..']];

const AXE = `
.......11.....
.....1122.....
....112222....
...1122222.dcb
..11222223dcb.
.11222222rcb..
.1222222rxr...
1122223rxr3...
12233.dcr23...
133..dcb.33...
....dcb.......
...dcb........
..dcb.........
.dcb..........`;
const TUB = `
eeeeeeeeeeee
dcedceedcedc
ddcddcddcddc
.edcedcedcc.
.ddcddcddcc.
.dcedceedcc.
..cccccccc..`;
const FIRE = [`
....r.....
....rr....
...rrr....
...rurr.r.
r.rruurrr.
rrruuuurr.
rruuvuuurr
ruuvvvvuur
ruvvxxvvur
ruvxxxxvur
ruvxwwxvur
.uvxwwxvu.`, `
.....r....
.....rr...
....rrr...
.r..rurr..
.rrrruurr.
.rruuuurrr
rruuvvuuur
ruuvvvvuur
ruvvxxvvur
ruvxxxxvur
ruvxwwxvur
.uvxwwxvu.`, `
......r...
..........
.....rr...
....rrrr..
r..rruurr.
rrrruuuurr
rruuuvuuur
ruuvvvvuur
ruvvxxxvur
ruvxxxxvur
ruvxwwxvur
.uvxwwxvu.`, `
..........
....r.....
....rr....
.r.rrrr...
.rrruurr.r
rrruuuurrr
ruuuvvuuur
ruuvvvvuur
ruvvxxvvur
ruvxxxxvur
ruvxwwxvur
.uvxwwxvu.`];
const LOGEND = `
.eee.
eeeee
eecee
eeeed
.edd.`;
const BOWL = `
...tttttttt...
.trtttttttttr.
rttttttttttttr
rrtttttttttrrq
rsrrrrrrrrrrrq
rsrrrrrrrrrrqq
.xxxxxxxxxxxv.
..rrrrrrrrqq..
....qqqqqq....`;
const BELL = [`
......vv......
.....vvvv.....
....vvvvvv....
....vvvvvv....
...vvvvvvvv...
...vvvvvvvv...
...vvvvvvvv...
..vvvvvvvvvv..
.vvvvvvvvvvvv.
.tttttttttttt.`, `
......vvv.....
.....vvvvv....
....vvvvvv....
....vvvvvvv...
...vvvvvvvv...
..vvvvvvvvv...
..vvvvvvvvv...
.vvvvvvvvvv...
ttvvvvvvvvvv..
..ttttvvvvvt..
......ttttt...`, `
......vvvv....
....vvvvvvv...
...vvvvvvvv...
..vvvvvvvvv...
..vvvvvvvvv...
.vvvvvvvvvv...
tvvvvvvvvvv...
ttvvvvvvvvv...
..ttvvvvvvvv..
....tttvvvvt..
.......tttt...`];
const SPOKES = [`
....ee....
....ee....
....ee....
....ee....
eeeeeeeeee
eeeeeeeeee
....ee....
....ee....
....ee....
....ee....`, `
......ee..
.....ee...
e....ee...
eee.ee....
.eeeeee...
...eeeeee.
....ee.eee
...ee....e
...ee.....
..ee......`, `
..........
.ee....ee.
.eee..eee.
..eeeeee..
...eeee...
...eeee...
..eeeeee..
.eee..eee.
.ee....ee.
..........`, `
..ee......
...ee.....
...ee....e
....ee.eee
...eeeeee.
.eeeeee...
eee.ee....
e....ee...
.....ee...
......ee..`];
const ENGINE = `
33333.........
34444...xv....
.344...xvvu...
.344...xvvu...
HHHHHvHHHHHH..
FFFFFvFFFFFFF.
FFFFFvFFFFFFF.
FFFFFvFFFFFFD.
DDDDDuDDDDDD..
11111111111111
2kkkk222222233
2kkkk222222333`;

const icons = [
  { id: 'stone_axe', draw(px, f) {                      // a gleam runs down the edge and rings at its tip
    part(px, AXE, 1, 1); const g = [[8, 1], [6, 2], [4, 4], [2, 6], [1, 8]][f]; if (g) px.stamp(g[0], g[1], ['.ww', 'ww.']);
    if (f === 5) px.stamp(1, 8, TWINKLE[0]); if (f === 6) px.stamp(1, 7, TWINKLE[1]); if (f === 7) px.set(2, 9, 'w').set(1, 10, 'w');
  } },
  { id: 'basket', draw(px, f) {                         // a hop; the handle comes after
    const up = [0, 0, 1, 2, 0, 0, 0, 0][f], st = [0, -1, 1, 0, 0, -1, 0, 0][f], hd = [0, 0, 1, 2, -1, -1, 1, 0][f], y = 8 - up - st;
    part(px, sheet(12, 9, p => { p.stamp(1, 0, ['...dddd...', '.ddccccdd.', '.dc....cd.', 'dc......cd', 'dc......cd', 'dc......cd']); }), 2, y - 6 + hd);
    part(px, sheet(14, 8, p => p.blit(pull(T(TUB), st, 3), 1, 0)), 1, y); px.set(2, y, 'w').set(3, y, 'w').set(5, y, 'w');
  } },
  { id: 'campfire', draw(px, f) {                       // four flames, then the same four in the mirror
    const t = T(FIRE[f % 4]); part(px, f > 3 ? t.flip() : t, 3, 1);
    part(px, sheet(6, 3, p => p.rect(0, 0, 6, 3, 'c').rect(0, 0, 6, 1, 'd').rect(0, 2, 6, 1, 'b')), 5, 12); part(px, LOGEND, 1, 10); part(px, LOGEND, 10, 10);
  } },
  { id: 'stew', draw(px, f) {                           // steam climbs, the pieces bob
    part(px, BOWL, 1, 6); const b = i => (sin(TAU * (f / 8 + i)) > 0 ? 0 : 1);
    px.stamp(4, 7 + b(0), ['vu', 'uu']).stamp(10, 7 + b(.35), ['vu', 'uu']).stamp(7, 7 + b(.6), ['ji', 'ii']);
    [[4, 0], [9, 3]].forEach(([x, o]) => { for (let y = 1; y < 6; y++) px.rect(x + R(1.3 * sin(TAU * ((f + o + y * 1.3) / 8))), y, y > 1 ? 2 : 1, 1, 'w'); });
  } },
  { id: 'bell', draw(px, f) {
    const a = [0, 1, 2, 1, 0, 1, 2, 1][f], left = f < 4, l = [-1, 0, 2, 2, 1, 0, -2, -2][f];
    part(px, sheet(4, 3, p => p.rect(0, 0, 4, 1, 'c').rect(0, 1, 1, 2, 'c').rect(3, 1, 1, 2, 'c').set(0, 0, '.').set(3, 0, '.')), 6, 1);
    part(px, 'tt\ntt', 7 - l, 12 - (abs(l) > 1 ? 1 : 0)); let m = T(BELL[a]); if (!left) m = m.flip(); m = lit(m, 'v', 'x', 'u'); part(px, m, 1, 3);
    const h = [[5, 6], [4, 6], [3, 6], [4, 6], [5, 6], [5, 6], [6, 5], [5, 6]][f]; px.stamp(h[0], h[1], ['w', 'w', 'w']);
  } },
  { id: 'wheel', draw(px, f) {                          // four spokes, a quarter of a right angle in every frame
    part(px, sheet(14, 14, p => { p.disc(6.5, 6.5, 6.9, 'c').disc(6.2, 6.2, 6.5, 'd').disc(6.5, 6.5, 4.9, 'k'); [[4, 0, 3], [3, 1, 2], [2, 1, 1], [1, 2, 1], [1, 3, 1], [0, 4, 1], [0, 5, 1]].forEach(([x, y, w]) => p.rect(x, y, w, 1, 'e')); p.stamp(2, 2, SPOKES[f % 4]).stamp(5, 5, ['.rr.', 'rwrr', 'rrrq', '.qq.']); }), 1, 1);
  } },
  { id: 'steam_engine', draw(px, f) {                   // the crank goes round, the funnel coughs, the fire breathes
    [f % 8, (f + 4) % 8].forEach(t => { if (t > 0 && t < 7) { const w = [0, 2, 3, 3, 3, 2, 1][t], x = [0, 3, 3, 5, 7, 10, 12][t]; part(px, sheet(3, 3, p => p.rect(0, 0, w, w, 'w').set(w - 1, w - 1, w > 1 ? '1' : 'w')), x, [0, 2, 1, 1, 1, 1, 2][t]); } });
    const e = T(ENGINE), q = f % 4; part(px, q === 1 ? pull(e, -1, 2) : e, 1, 3 + (q === 1 ? 1 : 0)); px.stamp(2, 13, [['.uu.', 'uxvu'], ['u.u.', 'uvxu'], ['.uu.', 'uvxu'], ['.u.u', 'uxvu']][q]);
    part(px, sheet(7, 7, p => { p.disc(3, 3, 3.4, 'q').disc(2.7, 2.7, 2.9, 'r').stamp(1, 1, ['.s', 's.']).set(3, 3, 'x'); }), 8, 8); const a = TAU * f / 8; px.rect(R(10.5 + 2 * cos(a)), R(10.5 + 2 * sin(a)), 2, 2, 'w');
  } },
  { id: 'light_bulb', draw(px, f) {                     // warms up, shines, cools down
    const g = [0, 1, 2, 3, 3, 2, 1, 0][f], glass = ['o', 'X', 'x', 'x'][g], mid = ['o', 'X', 'X', 'w'][g];
    part(px, sheet(6, 5, p => p.rect(0, 0, 6, 5, '2').rect(0, 1, 6, 1, '3').rect(0, 3, 6, 1, '3').rect(0, 0, 1, 4, '1').rect(1, 4, 4, 1, '3').rect(0, 4, 1, 1, '.').rect(5, 4, 1, 1, '.')), 5, 10);
    part(px, sheet(10, 10, p => { p.disc(4.5, 4.3, 4.9, glass).rect(2, 8, 6, 2, glass); if (g > 1) p.disc(4.5, 4.3, 3.2, mid); p.stamp(3, 4, [g ? 'u..u' : 't..t', g ? 'uuuu' : 'tttt', g ? '.uu.' : '.tt.', g ? '.uu.' : '.tt.']).stamp(1, 1, ['.ww', 'ww.', 'w..']); p.rect(8, 5, 1, 2, g ? 'v' : 'n'); }), 3, 1);
    if (g > 1) [[1, 5], [14, 5], [2, 1], [13, 1], [2, 11], [13, 11]].forEach(([x, y], n) => { px.set(x, y, 'x'); if (g > 2 && n > 1) px.set(x + (x < 8 ? -1 : 1), y + (y < 5 ? 1 : 1) * (y < 5 ? 0 : 1), 'x'); if (g > 2 && n < 2) px.set(x, y + 1, 'x'); });
  } }
];
module.exports = { kit: { woman, child, dog, smith, elder, house, oak, smithy, ground, T, sheet, ink, put, part, pull, lit, limb, elbow, roof, shadow, wind, sway },
  name: 'Toybox', pal: PAL, w: 192, h: 120, n: N, ms: 90, draw, icons };
