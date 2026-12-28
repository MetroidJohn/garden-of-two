/* Garden of Two — the brushes: what every roof, wall, window, tree, arm and flame in the game is painted with, so that many hands draw like one.
   The rules are in design/ART.md, a sheet with all brushes comes from: node tools/film.js brushes out.png
   They are methods of G.Px and give the picture back: px.tiles(...).post(...). Whatever is about light comes from the top left. Numbers and tables stand on G._.brush. */
(function () {
  const P = G.Px.prototype, hash = G.hash, TAU = Math.PI * 2;
  const mod = (a, b) => ((a % b) + b) % b, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, all = () => true;
  /* Soft hills from 0 to 1 over the plane, for whatever must not look like dice: patches in a meadow, stains on a wall. */
  function noise(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return lerp(lerp(hash(X, Y, s), hash(X + 1, Y, s), p), lerp(hash(X, Y + 1, s), hash(X + 1, Y + 1, s), p), q); }

  /* The line around a thing: [where the light comes from, on the side away from it]. '.' leaves it open: what is bright has none towards the light. */
  const LINE = {
    w: '.4', 1: '.4', 2: '4I', 3: '4I', 4: '5I', 5: 'Ik', I: 'kk', k: 'kk', K: 'kk', a: 'kk', b: 'ak', c: 'ak', d: 'ba', e: '.a', E: '.b', Z: '5I', Y: 'cb', U: '.b',
    f: 'ff', g: 'ff', h: 'gf', i: 'gf', j: '.f', N: 'ff', M: 'gf', G: 'gf', L: 'hf', '@': 'kk', T: 'ak', R: 'aa', P: 'ba', Q: 'ba',
    0: 'ak', 9: '0a', 8: '0a', 7: '90', 6: '.0', p: 'kk', q: 'pk', r: 'pk', s: 'qp', S: '.p', V: 'ak', W: 'Va', t: 'Va', J: '.a', u: 'qp', v: 'tV', x: '.V', X: '.t',
    l: 'kk', m: 'lk', n: 'lk', o: 'ml', O: '.m', D: 'fk', F: 'Df', H: '.f', y: 'kk', z: 'yk', A: 'yk', B: 'zy', C: 'qp'
  };
  /* A shadow is the thing it falls on in another light: every tone has one that is deeper and cooler. LIT is the way back: a lamp, a glint, the sun. */
  const SHADE = {
    L: 'M', G: 'N', M: 'N', N: 'g', j: 'M', i: 'h', h: 'g', g: 'f', Q: 'T', P: 'T', R: 'T', T: '@', '@': 'a', w: '2', 1: '3', 2: '4', 3: '5', 4: '5', 5: 'I', I: 'k', r: 'q', q: 'p', C: 'q', x: 'R', v: 'T', u: 'W', X: 'P', o: 'm', n: 'm', m: 'l', O: '2', s: 'q', S: 's', U: 'Z', Y: 'Z', Z: '4', A: 'z', B: 'A', z: 'y',
    J: 'W', t: 'V', W: 'V', V: 'a', e: 'c', d: 'b', c: 'b', b: 'a', E: 'd', F: 'D', H: 'F', D: 'f', 6: '8', 7: '9', 8: '9', 9: '0'
  };
  const LIT = {
    k: 'I', I: '5', 5: '4', 4: '3', 3: '2', 2: '1', 1: 'w', a: 'b', b: 'c', c: 'd', d: 'e', e: 'E', E: 'X', Z: 'Y', Y: 'U', U: 'w', f: 'g', g: 'h', h: 'i', i: 'j', N: 'M', M: 'G', G: 'L', L: 'j', '@': 'T', T: 'R', R: 'P', P: 'Q', Q: 'E',
    0: '9', 9: '8', 8: '7', 7: '6', p: 'q', q: 'r', r: 's', s: 'S', V: 'W', W: 't', t: 'J', J: 'e', u: 'v', v: 'x', x: 'X', X: 'w', l: 'm', m: 'n', n: 'o', o: 'O', O: 'w', D: 'F', F: 'H', H: 'O', y: 'z', z: 'A', A: 'B', C: 'B'
  };
  const WARM = { I: 'a', k: 'a', 5: 'V', 4: 'W', 3: 't', 2: 'J', 1: 'e', w: 'X', a: 'V', b: 'W', c: 't', d: 'J', e: 'x', '@': 'V', T: 'W', R: 't', P: 'J', Y: 'e', U: 'E', Z: 'J', N: 'h', M: 'i', G: 'i', g: 'h', f: 'g' };      // near a fire
  /* Six tones from dark to light for whatever is laid in rows. */
  const RAMP = { tile: 'aVWtJe', slate: 'kI5432', shingle: 'aabcde', brick: 'aVWttJ', moss: 'ffghij', teal: 'kfDFHO', blue: 'kllmno', gold: 'aVtvxX', straw: 'abcdeE', snow: '42O1ww' };
  G._.brush = { LINE, SHADE, LIT, WARM, RAMP, noise, mod, clamp, lerp, TAU, rows, part };

  /* ------------------------------------------------------------------------------------------------ rows of letters, joints, limbs */
  /* Pictures by hand are rows of letters. A part of a body also knows its joint: part(column, row, rows) hangs from the pixel in that column and row, px.hang(part, x, y) hangs it there. */
  function rows(s) { return typeof s === 'string' ? s.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n').map(r => r.trim()) : s; }
  function part(ox, oy, s) { return { ox, oy, r: rows(s) }; }
  /* map: other colors, {r: 'n', q: 'm'}. lean: every row moves a little farther than the one below it, for a back that bends. */
  P.hang = function (q, x, y, map, lean) { const n = Math.max(1, q.oy); q.r.forEach((l, j) => { const by = lean ? Math.round(lean * (q.oy - j) / n) : 0; for (let i = 0; i < l.length; i++) if (l[i] !== '.') this.set(x - q.ox + i + by, y - q.oy + j, (map && map[l[i]]) || l[i]); }); return this; };
  /* An arm or a leg: a bone through the points [[x, y], ...] with flesh around it, w thick, lit from the top left. tones: light, plain, dark. */
  P.limb = function (pts, w, tones) {
    const m = new Set(), R = w / 2;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1) * 2;
      for (let t = 0; t <= n; t++) { const x = lerp(ax, bx, t / n), y = lerp(ay, by, t / n); for (let v = Math.ceil(y - R - 0.01); v < y + R - 0.01; v++) for (let u = Math.ceil(x - R - 0.01); u < x + R - 0.01; u++) if (w < 3 || (u - x) * (u - x) + (v - y) * (v - y) <= R * R + 0.3) m.add((v + 64) * 512 + u + 64); }
    }
    m.forEach(q => { const has = (a, b) => m.has(q + a + b * 512), x = q % 512 - 64, y = Math.floor(q / 512) - 64, dark = !has(1, 0) || !has(0, 1), light = !has(-1, 0) || !has(0, -1); this.set(x, y, dark ? (light ? tones[1] : tones[2]) : light ? tones[0] : tones[1]); });
    return this;
  };
  /* The same picture, turned: to is in turns to the right, 0.25 is a quarter. Edges stay clean, because it is turned eight times as large. cx, cy: the pixel it turns around. */
  P.turned = function (to, cx, cy) {
    to = mod(to, 1); const w = this.w, h = this.h, out = new G.Px(w, h), q = Math.round(to * 4); if (cx === undefined) { cx = (w - 1) / 2; cy = (h - 1) / 2; }
    if (Math.abs(to * 4 - q) < 0.001) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let u = x - cx, v = y - cy; for (let i = 0; i < q % 4; i++) { const t = u; u = v; v = -t; } out.set(x, y, this.get(Math.round(u + cx), Math.round(v + cy))); } return out; }
    if (!this.big) { let d = this.d, W = w, H = h; for (let n = 0; n < 3; n++) { const e = new Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = d[y * W + x], a = y ? d[(y - 1) * W + x] : c, b = x < W - 1 ? d[y * W + x + 1] : c, l = x ? d[y * W + x - 1] : c, u = y < H - 1 ? d[(y + 1) * W + x] : c, k = (y * 2) * W * 2 + x * 2; e[k] = l === a && l !== u && a !== b ? a : c; e[k + 1] = a === b && a !== l && b !== u ? b : c; e[k + W * 2] = u === l && u !== b && l !== a ? l : c; e[k + W * 2 + 1] = b === u && b !== a && u !== l ? b : c; } d = e; W *= 2; H *= 2; } this.big = d; }
    const co = Math.cos(to * TAU), si = Math.sin(to * TAU), W = w * 8, H = h * 8, big = this.big;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = {}; let best = '.', most = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const u = x - cx + (i - 1) / 3, v = y - cy + (j - 1) / 3, a = Math.floor((u * co + v * si + cx + 0.5) * 8), b = Math.floor((v * co - u * si + cy + 0.5) * 8), c = a < 0 || b < 0 || a >= W || b >= H ? '.' : big[b * W + a]; n[c] = (n[c] || 0) + (i === 1 && j === 1 ? 1.5 : 1); if (n[c] > most) { most = n[c]; best = c; } } if (best !== '.') out.d[y * w + x] = best; }
    return out;
  };

  /* ------------------------------------------------------------------------------------------------ line, light, shadow */
  /* The colored line around everything that is there, one pixel, on the outside. px.outline() without a color does the same. */
  P.contour = function () {
    const add = new Map(), w = this.w, h = this.h, d = this.d;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (d[i] !== '.') continue;
      const t = y ? d[i - w] : '.', l = x ? d[i - 1] : '.', b = y < h - 1 ? d[i + w] : '.', r = x < w - 1 ? d[i + 1] : '.'; if (t === '.' && l === '.' && b === '.' && r === '.') continue;
      const c = t !== '.' ? (LINE[t] || 'kk')[1] : l !== '.' ? (LINE[l] || 'kk')[1] : b !== '.' ? (LINE[b] || 'kk')[0] : (LINE[r] || 'kk')[0]; if (c !== '.') add.set(i, c);
    }
    add.forEach((c, i) => { if (add.has(i - 1) || add.has(i + 1) || add.has(i - w) || add.has(i + w) || add.has(i - w - 1) || add.has(i - w + 1) || add.has(i + w - 1) || add.has(i + w + 1)) d[i] = c; });
    return this;
  };
  /* A pixel is in the shade or it is not: where two shadows meet, it does not get darker. px.dim = null starts anew. */
  P.shadeAt = function (x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const i = y * this.w + x, d = this.dim || (this.dim = new Uint8Array(this.w * this.h)); if (d[i]) return this; d[i] = 1; this.d[i] = SHADE[this.d[i]] || this.d[i]; return this; };
  P.shade = function (x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.shadeAt(x + i, y + j); return this; };
  P.shadeOval = function (cx, cy, rx, ry) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x - cx) / (rx + 0.01), b = (y - cy) / (ry + 0.01); if (a * a + b * b <= 1) this.shadeAt(x, y); } return this; };
  P.shadePoly = function (pts) { const m = new G.Px(this.w, this.h).poly(pts, 'k'); for (let i = 0; i < m.d.length; i++) if (m.d[i] === 'k') this.shadeAt(i % this.w, (i / this.w) | 0); return this; };
  /* One tone lighter, or n tones: a lamp, a shine that wanders. on: only these letters. */
  P.lit = function (x, y, w, h, n, on) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let c = this.get(x + i, y + j); if (c === '.' || (on && !on.includes(c))) continue; for (let k = 0; k < (n || 1); k++) c = LIT[c] || c; this.set(x + i, y + j, c); } return this; };
  /* The light of a fire on whatever is near. */
  P.glow = function (cx, cy, r) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 1.3); x <= cx + r * 1.3; x++) { const d = Math.hypot((x - cx) / 1.3, y - cy) + ((x + y) % 2) * 0.8, c = this.get(x, y); if (d < r && WARM[c]) this.set(x, y, WARM[c]); } return this; };
  /* A shine that runs over a picture from the top left to the bottom right, for the films of items: px.glint(f, 8) in frames 1 to n - 1, and nothing for the rest of them. on: the letters it shows on (metal, glass, gold, if left out). star: [x, y, frame], a glint that flashes up there. */
  P.glint = function (f, n, o) {
    o = o || {}; const on = o.on || '12345Iwtuvx1JlmnoOW', long = o.long || Math.ceil(n * 0.7), c = Math.round(lerp(2, this.w + this.h - 6, f / long)); if (f > 0 && f <= long) for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (x + y === c || x + y === c + 1) { const q = this.get(x, y); if (q !== '.' && on.includes(q)) this.set(x, y, x + y === c ? LIT[LIT[q]] || LIT[q] || q : LIT[q] || q); }
    if (o.star) this.star(o.star[0], o.star[1], f - o.star[2] + 1); return this;
  };
  /* A star of light: k = 1 small, 2 large, 3 small, otherwise none. */
  P.star = function (x, y, k) { if (k === 1 || k === 3) this.set(x, y, 'w'); if (k === 2) this.set(x, y, 'w').set(x - 1, y, 'X').set(x + 1, y, 'X').set(x, y - 1, 'X').set(x, y + 1, 'X').set(x - 2, y, 'x').set(x + 2, y, 'x').set(x, y - 2, 'x').set(x, y + 2, 'x'); return this; };

  /* ------------------------------------------------------------------------------------------------ roofs: a whole plane is seen. inside(x, y) says where it is, ramp has six tones from dark to light (a plane that looks away from the sun gets a darker ramp or px.shade) */
  P.tiles = function (x0, y0, x1, y1, inside, ramp, seed) {
    inside = inside || all; ramp = RAMP[ramp] || ramp || RAMP.tile; seed = seed || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(x, y)) continue; const row = Math.floor((y - y0) / 4), ry = (y - y0) % 4, o = x - x0 + (row % 2 ? 2 : 0) + 50, tx = Math.floor(o / 5), rx = o % 5, r = hash(tx, row, seed); let i = 3; if (r < 0.18) i--; else if (r > 0.9) i++;
      if (ry === 0) i = rx === 4 ? 1 : r < 0.5 ? 1 : 2; else if (rx === 4) i = ry === 3 ? 1 : 2; else if (ry === 3) i += rx === 0 ? 0 : 1; else if (ry === 1 && rx < 2 && r > 0.5) i++;
      this.set(x, y, ramp[clamp(i, 0, 5)]);
    }
    return this;
  };
  /* Straw and reed, in thick courses with ragged ends. */
  P.thatch = function (x0, y0, x1, y1, inside, seed, ramp) {
    inside = inside || all; ramp = RAMP[ramp] || ramp || RAMP.straw; seed = seed || 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(x, y)) continue; const j = y - y0 + Math.round(hash(x >> 1, 3, seed) * 2 + hash(x, 4, seed)), row = Math.floor(j / 7), ry = j % 7, s = hash(x, row, seed), t = hash(x, y >> 1, seed + 9); let i = s < 0.28 ? 2 : s > 0.72 ? 4 : 3;
      if (ry === 0) i = s < 0.5 ? 0 : 1; else if (ry === 1) i = Math.max(1, i - 1); else if (ry === 6) i++; else if (ry > 3 && t > 0.78) i++; else if (ry < 4 && t < 0.2) i--;
      this.set(x, y, ramp[clamp(i, 0, 5)]);
    }
    return this;
  };
  /* Snow on a plane of a roof: deep and round, thin at the lower edge, where some of what is under it still shows. Draw the roof first. */
  P.snowed = function (x0, y0, x1, y1, inside, seed) {
    inside = inside || all; seed = seed || 1;
    for (let x = x0; x <= x1; x++) { let end = y1; while (end >= y0 && !inside(x, end)) end--; const bare = Math.round(Math.min(1.4 + noise(x / 5, 2, seed) * 5, (y1 - y0) * 0.32)); for (let y = y0; y <= end - bare; y++) if (inside(x, y)) { const n = noise(x / 9, y / 5, seed + 3), last = y === end - bare; this.set(x, y, last ? '2' : y > end - bare - 2 ? 'O' : n > 0.62 ? '1' : n < 0.2 ? 'O' : 'w'); } }
    return this;
  };

  /* ------------------------------------------------------------------------------------------------ walls */
  const plaster = c => c === 'U' ? 'Y' : c === 'Y' ? 'Z' : c;
  /* Beams on plaster: a lit edge on top or on the left, a dark one below or on the right, and their shadow on the wall. */
  P.post = function (x, y0, y1, w, tones) { w = w || 2; tones = tones || 'cba'; for (let y = y0; y <= y1; y++) { this.set(x, y, tones[0]); for (let i = 1; i < w; i++) this.set(x + i, y, i === w - 1 && w > 3 ? tones[2] : tones[1]); this.set(x + w, y, plaster(this.get(x + w, y))); } return this; };
  P.rail = function (x0, x1, y, h, tones) { h = h || 2; tones = tones || 'dcba'; for (let x = x0; x <= x1; x++) { this.set(x, y, (x * 7 + y) % 11 < 8 ? tones[0] : tones[1]); for (let j = 1; j < h; j++) this.set(x, y + j, j === h - 1 && h > 2 ? tones[3] : tones[2]); if (this.get(x, y + h) === 'U') this.set(x, y + h, 'Y'); } return this; };
  P.brace = function (x0, y0, x1, y1, tones) { tones = tones || 'cba'; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)); this.set(x, y, tones[0]).set(x, y + 1, tones[1]); this.set(x, y + 2, plaster(this.get(x, y + 2))); } return this; };
  /* A plastered wall, lit, with a few stains and the shade of the eaves on its upper rows. */
  P.plaster = function (x, y, w, h, eaves, seed) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, noise((x + i) / 6, (y + j) / 4, (seed || 1) + 5) > 0.8 ? 'Y' : 'U'); return eaves ? this.shade(x, y, w, eaves) : this; };
  /* Dressed stone: courses of blocks, ch high, each with a lit upper left edge and a dark lower right one. tones from light to dark. */
  P.stones = function (x0, y0, x1, y1, ch, seed, tones) {
    ch = ch || 3; seed = seed || 1; tones = tones || '12345';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const row = Math.floor((y - y0) / ch), ry = (y - y0) % ch; let u = x - x0 + (row % 2 ? 3 : 0) + row, k = 0, w; for (;;) { w = 5 + ((hash(k, row, seed) * 3) | 0); if (u < w) break; u -= w; k++; }
      const dark = hash(k, row, seed + 1) < 0.25 ? 1 : 0; let c = 1 + dark; if (ry === 0 || u === 0) c = dark; if (ry === ch - 1) c = u === w - 1 ? 4 : 3; else if (u === w - 1) c = 3; else if (u === w - 2 && ry) c = 2; this.set(x, y, tones[c]);
    }
    return this;
  };
  /* Stones as they came from the field, no two alike. */
  P.rubble = function (x0, y0, x1, y1, seed, tones) {
    seed = seed || 1; tones = tones || '12345'; const cw = 6, ch = 4;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let a = 99, b = 99, best = null; const gx = Math.floor((x - x0) / cw), gy = Math.floor((y - y0) / ch);
      for (let v = gy - 1; v <= gy + 1; v++) for (let u = gx - 1; u <= gx + 1; u++) { const sx = x0 + (u + 0.5 + (v % 2 ? 0.45 : 0) + (hash(u, v, seed) - 0.5) * 0.5) * cw, sy = y0 + (v + 0.5 + (hash(u, v, seed + 1) - 0.5) * 0.35) * ch, d = Math.hypot((x - sx) / cw, (y - sy) / ch); if (d < a) { b = a; a = d; best = [x - sx, y - sy, hash(u, v, seed + 2)]; } else if (d < b) b = d; }
      const l = -best[0] / cw - best[1] / ch * 1.3; let c = l > 0.42 ? 0 : l > -0.1 ? 1 : l > -0.5 ? 2 : 3; if (best[2] < 0.3) c++; if (b - a < 0.13) c = 4; this.set(x, y, tones[clamp(c, 0, 4)]);
    }
    return this;
  };
  P.bricks = function (x0, y0, x1, y1, seed, ramp) { ramp = RAMP[ramp] || ramp || RAMP.brick; seed = seed || 1; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const row = Math.floor((y - y0) / 3), ry = (y - y0) % 3, o = x - x0 + (row % 2) * 3, rx = o % 6, r = hash(Math.floor(o / 6), row, seed); let i = r < 0.2 ? 2 : r > 0.85 ? 4 : 3; if (ry === 2 || rx === 5) i = 1; else if (ry === 0 && rx < 4 && r > 0.35) i = Math.min(5, i + 1); this.set(x, y, ramp[i]); } return this; };
  /* Boards, upright ('v') or lying ('h'), size wide. ramp: dark to light, four tones. */
  P.planks = function (x, y, w, h, o) {
    o = o || {}; const s = o.size || 4, r = o.ramp || 'abcd', lie = o.dir === 'h', seed = o.seed || 1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = lie ? j : i, b = lie ? i : j, k = Math.floor(a / s), e = a % s, tone = hash(k, 1, seed); let c = tone < 0.3 ? 1 : 2; if (e === s - 1) c = 0; else if (e === 0) c = Math.min(3, c + 1); else if (hash(k * 7 + e, (b + Math.floor(tone * 9)) >> 2, seed + 4) > 0.8) c--; this.set(x + i, y + j, r[clamp(c, 0, 3)]); }
    return this;
  };
  /* Tree trunks laid on top of each other, with their round ends showing at the corners if ends is true. */
  P.logs = function (x, y, w, h, o) {
    o = o || {}; const s = o.size || 4, r = o.ramp || 'abcde', seed = o.seed || 1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = Math.floor(j / s), e = j % s; let c = e === 0 ? 3 : e === s - 1 ? 0 : e === s - 2 ? 1 : 2; if (c === 2 && hash(k, (i + k * 3) >> 2, seed) > 0.78) c = 1; if (c === 3 && hash(k, (i + k) >> 1, seed + 2) > 0.7) c = 2; this.set(x + i, y + j, r[c]); }
    if (o.ends) for (let k = 0; (k + 1) * s <= h; k++) [x, x + w - s].forEach((u, n) => { if ((k + n) % 2) return; this.rect(u, y + k * s, s, s, r[3]).rect(u, y + k * s, s - 1, 1, r[4]).rect(u, y + k * s, 1, s - 1, r[4]).rect(u, y + k * s + s - 1, s, 1, r[1]).rect(u + s - 1, y + k * s, 1, s, r[1]).set(u + (s >> 1), y + k * s + (s >> 1), r[2]); });
    return this;
  };
  /* Pointed stakes side by side, from the points at y0 (give or take) down to y1. */
  P.stakes = function (x0, x1, y0, y1, o) { o = o || {}; const s = o.size || 4, r = o.ramp || 'abcde', seed = o.seed || 1; for (let x = x0, k = 0; x + s - 1 <= x1; x += s, k++) { const top = y0 + Math.round(hash(k, 1, seed) * 3); for (let y = top; y <= y1; y++) for (let i = 0; i < s; i++) { const d = y - top; if (d < 2 && (i === 0 ? d < 2 : i === s - 1 ? d < 2 : i === 1 && s > 3 ? false : d < 1 && s > 3 && i !== 2)) continue; let c = i === 0 ? 3 : i === s - 1 ? 0 : i === 1 ? 2 : 1; if (d < 3 && i < s - 1) c++; else if (hash(k * 5 + i, y >> 2, seed + 3) > 0.82 && c > 0) c--; this.set(x + i, y, r[clamp(c, 0, 4)]); } } return this; };

  /* ------------------------------------------------------------------------------------------------ windows and doors */
  /* Glass that mirrors the sky, or, with light in it, the lamp in the room. */
  P.pane = function (x, y, w, h, lit) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = i + j; this.set(x + i, y + j, lit ? (j === 0 ? 'u' : i === 0 ? 'v' : d === 3 || d === 4 ? 'w' : d > w + h - 4 ? 'v' : 'x') : j === 0 ? 'l' : i === 0 ? 'm' : d === 3 || d === 4 ? 'o' : d === 7 ? 'n' : 'm'); } return this; };
  /* A window with its frame, w x h on the outside. o: lit (o.night of the building), panes side by side, bars across, frame tones 'dcb', sill, shutters 'HFD' (light, plain, dark), box: a seed, flowers in front of it. */
  P.window = function (x, y, w, h, o) {
    o = o || {}; const f = o.frame || 'dcb', n = o.panes || (w > 8 ? 2 : 1), iw = w - 2, each = (iw - (n - 1)) / n; this.rect(x, y, w, h, f[1]).rect(x, y, w, 1, f[0]).rect(x + w - 1, y + 1, 1, h - 1, f[2]);
    for (let k = 0; k < n; k++) { const a = Math.round(k * (each + 1)), b = Math.round(k * (each + 1) + each); this.pane(x + 1 + a, y + 1, b - a, h - 2, o.lit); } for (let k = 1; k <= (o.bars || 0); k++) this.rect(x + 1, y + 1 + Math.round(k * (h - 1) / (o.bars + 1)), iw, 1, f[1]);
    if (o.shutters) [x - 4, x + w].forEach((u, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < 4; i++) this.set(u + i, y + j, i === 3 ? o.shutters[2] : i === 0 && !k ? o.shutters[0] : j % 3 === 2 ? o.shutters[2] : i === 0 ? o.shutters[0] : o.shutters[1]); });
    if (o.box) this.flowerbox(x - 1, y + h - 1, w + 2, o.box, 0); else if (o.sill !== false) this.rect(x - 1, y + h, w + 2, 1, 'e').rect(x - 1, y + h + 1, w + 2, 1, plaster(this.get(x, y + h + 1)) === this.get(x, y + h + 1) ? this.get(x, y + h + 1) : 'Z');
    return this;
  };
  /* A box of flowers under a window; y is its upper edge, the flowers stand above it. by: how far the wind bends them, 0 or 1. */
  P.flowerbox = function (x, y, w, seed, by) { this.rect(x, y, w, 1, 'd').rect(x, y + 1, w, 1, 'c').rect(x, y + 2, w, 1, 'b'); for (let i = 1; i < w - 1; i++) { const r = hash(i, 2, seed), t = hash(i >> 1, 3, seed); this.set(x + i, y - 1, r < 0.4 ? 'g' : 'h'); if (r > 0.3) this.set(x + i, y - 2, r > 0.62 ? 'i' : 'h'); if (i % 3 !== 1) this.set(x + i + (by || 0), y - 3 + (r > 0.5 ? 1 : 0), t < 0.36 ? 'r' : t < 0.6 ? 'C' : t < 0.8 ? 'x' : 'w'); } return this; };
  /* A door in its frame, w x h on the outside. o: open 0 (closed) to 3 (wide open, it swings to the inside), lit (light in the room), ramp 'HFD' (light, plain, dark), frame 'cba', arch (rounded top), pane (a little window in it), step. */
  P.door = function (x, y, w, h, o) {
    o = o || {}; const r = o.ramp || 'HFD', f = o.frame || 'cba', op = o.open || 0, iw = w - 4, ih = h - 2, lw = [iw, Math.round(iw * 0.66), Math.round(iw * 0.36), 2][op];
    this.rect(x, y, w, h, f[1]).rect(x, y, w, 1, f[0]).rect(x, y, 1, h, f[0]).rect(x + w - 1, y + 1, 1, h - 1, f[2]).rect(x + 1, y + 1, w - 2, h - 1, f[2]);
    const dark = o.lit ? 'uvxx' : 'kaab'; for (let j = 0; j < ih; j++) for (let i = 0; i < iw; i++) this.set(x + 2 + i, y + 2 + j, op ? (j < 2 ? dark[0] : j < ih * 0.45 ? dark[1] : j < ih * 0.8 ? dark[2] : dark[3]) : r[1]);
    for (let j = 0; j < ih; j++) for (let i = 0; i < lw; i++) { const k = op ? i : i % 3, edge = op && i === lw - 1; this.set(x + 2 + i, y + 2 + j, edge ? r[0] : op ? (i % 2 ? r[2] : SHADE[r[1]] || r[2]) : k === 2 ? r[2] : k === 0 && hash(i, j >> 2, 52) < 0.7 ? r[0] : r[1]); }
    if (op < 2) { this.rect(x + 2, y + 6, Math.min(lw, iw - 2), 1, 'I').rect(x + 2, y + h - 6, Math.min(lw, iw - 2), 1, 'I').set(x + 2, y + 6, '4').set(x + 2, y + h - 6, '4'); if (!op) { if (o.pane !== false && iw > 6) this.rect(x + 4, y + 9, 4, 4, 'I').rect(x + 5, y + 9, 2, 3, o.lit ? 'x' : 'n').set(x + 5, y + 9, o.lit ? 'w' : 'O'); this.set(x + w - 4, y + Math.round(h * 0.56), 'x').set(x + w - 4, y + Math.round(h * 0.56) + 1, 'v'); } }
    if (o.arch) { [[2, 3], [3, 2], [w - 3, 3], [w - 4, 2]].forEach(([a, b]) => this.set(x + a, y + b, f[2])); [[2, 2], [w - 3, 2]].forEach(([a, b]) => this.set(x + a, y + b, f[1])); } else this.set(x + 2, y + 2, f[2]).set(x + w - 3, y + 2, f[2]);
    if (o.step !== false) this.rect(x, y + h, w + 1, 1, '1').rect(x, y + h + 1, w + 1, 1, '3').set(x + 5, y + h + 1, '4').set(x + w, y + h, '2');
    return this;
  };
  /* The moving part that goes with it, for parts: [G._.brush.doorPart(40, 51, 13, 25, {ramp: 'HFD'})], or a function (o) -> those options if they depend on o.v. Draw the closed door into the house with the same numbers. */
  G._.brush.doorPart = (x, y, w, h, o) => ({ x, y, w: w + 1, h: h + 2, n: 4, when: 'door', draw(px, f, q) { px.door(0, 0, w, h, Object.assign({}, typeof o === 'function' ? o(q) : o, { open: f, lit: q.night })); } });
  /* Somebody behind a window: head and shoulders, seen against the light, for parts with when: 'home'. x, y, w, h is the glass; f of n frames, they lean over, look out, turn away. */
  P.somebody = function (x, y, w, h, f, n, lit, seed) {
    const t = f / n * TAU, cx = x + w * (0.5 + 0.22 * Math.sin(t)), up = y + h - 7 + Math.round(0.6 + 0.6 * Math.sin(t * 2 + 1)), body = lit ? 'b' : 'l', face = lit ? 'c' : '5', hair = lit ? 'a' : 'k', turn = Math.sin(t) > 0.3 ? 1 : Math.sin(t) < -0.3 ? -1 : 0;
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const a = x + u - Math.round(cx), b = y + v - up, head = a * a / 6.2 + (b - 2) * (b - 2) / 7 <= 1, trunk = b > 4 && Math.abs(a) <= Math.min(4, b - 3); if (!head && !trunk) continue; this.set(x + u, y + v, head ? (b < 1 || (turn && a === -2 * turn) || (seed || 0) % 2 && a * a > 3 ? hair : face) : body); }
    return this;
  };

  /* ------------------------------------------------------------------------------------------------ whatever grows */
  /* A crown is made of round clumps, and a clump of single leaves, the dark ones first; under every clump lies a crease of deep shade. blobs: [x, y, rx, ry, light], those at the back first. ramp: five tones, dark to light.
     sway(x, y) -> [how far the wind pushes a leaf there, how much light it lets in, how far it lifts it], or nothing. */
  const LEAF = [['.hh.', 'mmmm', '.mmd', '..d.'], ['.hm.', 'hmmd', 'mmmd', '.dd.'], ['hhm.', 'mmmd', '.mdd'], ['.mhh.', 'mmmmd', '.mmd.']], DARKER = { j: 'i', i: 'h', h: 'g', g: 'f' }, still = [0, 0, 0];
  P.leaves = function (blobs, seed, ramp, sway) {
    ramp = ramp || 'fghij'; const darker = ramp === 'fghij' ? DARKER : {}; if (ramp !== 'fghij') for (let i = 1; i < ramp.length; i++) if (ramp[i] !== ramp[i - 1]) darker[ramp[i]] = ramp[i - 1];
    blobs.forEach(([cx, cy, rx, ry, li], b) => {
      const light = (x, y) => { const a = x / rx, c = y / ry, z = Math.sqrt(Math.max(0, 1 - a * a - c * c)); return (0.5 * z - 0.45 * a - 0.78 * c + 0.4) / 1.42 + (li || 0); }, inside = (x, y) => x * x / (rx * rx) + y * y / (ry * ry) <= 1;
      const deep = new Set(); [[0, -1], [0, 1], [1, 2]].forEach(([a, e], n) => { for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if (inside(x, y)) { const u = Math.round(cx + x) + a, v = Math.round(cy + y) + e, k = u * 512 + v + n % 2 * 262144, c = this.get(u, v); if (n && !deep.has(k) && darker[c]) { this.set(u, v, darker[c]); deep.add(k); } } });
      for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if (inside(x, y)) this.set(cx + x, cy + y, ramp[clamp(Math.floor(light(x, y) * 4.4) - 1, 0, 3)]);
      const list = [];
      for (let v = -ry + 0.5, n = 0; v <= ry; v += 2.8, n++) for (let u = -rx + 0.5 + (n % 2) * 2; u <= rx; u += 4) {
        const x = u + (hash(u * 9, v * 7, seed + b) - 0.5) * 1.5, y = v + (hash(u * 5, v * 11, seed + b + 20) - 0.5) * 1.2; if (!inside(x * 0.96, y * 0.96)) continue;
        list.push([x + cx, y + cy, light(x, y) + (hash(u * 3, v * 13, seed + b + 40) - 0.5) * 0.1, LEAF[(hash(u * 7, v * 3, seed + b + 60) * 4) | 0], hash(u * 11, v * 5, seed + b + 80)]);
      }
      list.sort((m, n) => m[2] - n[2]).forEach(([x, y, l, q, luck]) => {
        const w = sway ? sway(x, y) : still, v = (l + w[1]) * 4.4, i = clamp(Math.floor(v), 0, 3), c = { h: ramp[l > 0.25 && (i < 3 || luck < 0.7 || w[1]) ? i + 1 : i], m: ramp[i], d: ramp[i === 3 && luck > 0.6 ? 3 : Math.max(0, i - 1)] }; x = Math.round(x + w[0]) - 2; y = Math.round(y + w[2]) - 1;
        for (let j = 0; j < q.length; j++) for (let k = 0; k < q[j].length; k++) if (q[j][k] !== '.') this.set(x + k, y + j, c[q[j][k]]);
      });
    });
    return this;
  };
  /* The sway for a plant in the wind, from o.wind: wind 0 stands still, 1 to 3 are the pictures of a gust. */
  G._.brush.wind = (wind, seed) => !wind ? null : (x, y) => { const g = wind / 3, own = hash(Math.round(x * 3), Math.round(y * 3), seed || 61); return [g + own * 0.7 > 0.72 ? 1 : 0, g + own * 0.4 > 0.9 ? 0.12 : 0, g > 0.9 && own > 0.5 ? -1 : 0]; };
  /* A tuft of grass: a fan of blades, the dark ones behind, the light ones in front, all from one root. by: how far the wind bends it, 0 to 2. */
  const BLADE = [[-5, -3, 0, 0], [5, -3, 0, 0], [-3, -6, 0, 0], [2, -7, 0, 0], [4, -5, 0, 0], [-4, -5, 1, 2], [-1, -7, 1, 2], [3, -4, 1, 2], [1, -5, 1, 2]];
  P.tuft = function (x, y, by, size, tones) {
    tones = tones || 'hLjg'; size = size || 1; by = by || 0; BLADE.forEach(([u, v, c, t]) => { const bx = x + Math.sign(u) * (Math.abs(u) > 2 ? 1 : 0), tx = Math.round(x + u * size + by), ty = Math.round(y + v * size), mx = Math.round(bx + u * size * 0.4 + by * 0.25), my = Math.round(y + v * size * 0.55); this.line(bx, y, mx, my, tones[c]).line(mx, my, tx, ty, tones[c]).set(tx, ty, tones[t]); });
    return this.rect(x - 1, y, 3, 1, tones[3]).set(x - 2, y, tones[0]).set(x + 2, y, tones[0]);
  };
  /* Flowers on stems of their own out of a tuft, the higher ones behind. head: rows of letters, spots: [[dx, height], ...]. */
  P.posy = function (x, y, head, spots, by) {
    by = by || 0; this.tuft(x, y, by, 0.9); const hw = head[0].length >> 1;
    spots.forEach(([dx, h]) => { const b = Math.round(by * 0.8); for (let j = 0; j < h; j++) this.set(x + dx + Math.round(b * j / h), y - j, j < 2 ? 'g' : 'h'); if (h > 5) this.set(x + dx + 1, y - 2, 'i').set(x + dx + 2, y - 3, 'i'); this.stamp(x + dx + b - hw, y - h - head.length + 2, head); });
    return this;
  };
  /* Something that stands on a stalk and nods: every row of it moves a little farther than the one below. */
  P.nod = function (q, x, y, by) { const n = Math.max(1, q.length - 1); q.forEach((l, j) => this.stamp(x + Math.round(by * (n - j) / n), y - q.length + 1 + j, [l])); return this; };

  /* ------------------------------------------------------------------------------------------------ fire, smoke, steam, water, cloth, wheels: whatever moves in a loop of n frames */
  /* A fire w wide and h high, its lower edge at y. Eight frames make a loop. */
  P.fire = function (x, y, w, h, f, n, seed) {
    n = n || 8; seed = seed || 1; const t = f / n * TAU, mid = (w - 1) / 2, tops = [];
    for (let i = 0; i < w; i++) { const u = (i - mid) / (w / 2 + 0.4), bell = Math.sqrt(Math.max(0, 1 - u * u)), a = 0.5 + 0.5 * Math.sin(i * 1.9 + t + seed), b = 0.5 + 0.5 * Math.sin(i * 0.9 - 2 * t + seed * 2.3), c = 0.5 + 0.5 * Math.sin(i * 3.1 + 3 * t); tops.push(Math.max(1, h * bell * (0.36 + 0.36 * a * a + 0.3 * b * b * b + 0.1 * c))); }
    for (let i = 0; i < w; i++) for (let j = 0; j < tops[i]; j++) { const l = i ? tops[i - 1] : 0, r = i < w - 1 ? tops[i + 1] : 0, deep = Math.min(tops[i] - j, (l - j) * 0.9 + 1, (r - j) * 0.9 + 1, i + 1, w - i) * (9 / Math.max(6, h)) ; this.set(x + i, y - j, deep < 0.9 ? (j < 1 ? 'r' : 'u') : deep < 1.9 ? 'u' : deep < 3 ? 'v' : deep < 4.6 ? 'x' : 'X'); }
    const s = mod(f + seed * 3, n); if (s < n * 0.6 && w > 5) this.set(x + mid + Math.round(1.6 * Math.sin(s + seed)), y - h - Math.round(s * 0.8) + 1, s < n * 0.3 ? 'x' : 'u'); return this;
  };
  /* Embers: the row of glowing coals a fire stands on. */
  P.coals = function (x, y, w, f) { for (let i = 0; i < w; i++) this.set(x + i, y, 'uvqrvuxq'[(i * 5 + (f >> 1)) % 8]).set(x + i, y + 1, (i * 3 + (f >> 2)) % 4 ? 'p' : 'q'); return this; };
  P.puff = function (x, y, r, tones) { tones = tones || 'w12'; if (r < 0.4) return this; if (r < 1) return this.set(x, y, tones[1]); if (r < 1.5) return this.rect(Math.round(x), Math.round(y), 2, 2, tones[1]).set(Math.round(x), Math.round(y), tones[0]).set(Math.round(x) + 1, Math.round(y) + 1, tones[2]); this.disc(x, y, r, tones[2]); if (r > 1) this.disc(x - 0.5, y - 0.5, r - 0.6, tones[1]); if (r > 1.8) this.disc(x - r * 0.35, y - r * 0.35, r * 0.45, tones[0]); return this; };
  /* Smoke that rises from x, y, grows, drifts and shrinks. Nothing fades. o: puffs, high, far (how far it drifts), size, tones. (The smoke of chimneys is made by the display: def.smoke.) */
  P.smoke = function (x, y, f, n, o) { o = o || {}; const k = o.puffs || 5, high = o.high || 14, far = o.far === undefined ? 6 : o.far, size = o.size || 2.4, l = []; for (let i = 0; i < k; i++) { const a = mod(f / n + i / k, 1); l.push([x + far * a * a + 1.1 * Math.sin(i * 2.4 + a * 5), y - high * Math.pow(a, 0.8), a < 0.45 ? size * (0.4 + a * 1.3) : size * Math.pow((1 - a) / 0.55, 0.8), a]); } l.sort((p, q) => q[3] - p[3]).forEach(q => this.puff(Math.round(q[0] * 2) / 2, Math.round(q[1] * 2) / 2, q[2], o.tones)); return this; };
  /* Steam: a thin curl, h high, above something hot. */
  P.steam = function (x, y, h, f, n, seed) { for (let j = 0; j < h; j++) { const t = mod(j - f * (h + 2) / n + (seed || 0) * 3, h + 2); if (t < h * 0.75) this.set(x + Math.round(1.1 * Math.sin((j + (seed || 0)) * 1.15)), y - j, t < 1 || t > h * 0.75 - 1 ? '2' : j > h * 0.6 ? '1' : 'w'); } return this; };
  /* Sparks that fly from x, y at the beginning of a loop and fall. */
  P.sparks = function (x, y, f, o) { o = o || {}; const many = o.many || 9, seed = o.seed || 1; for (let i = 0; i < many; i++) { const vx = (hash(i, seed, 81) - 0.5) * (o.wide || 6), vy = -1 - hash(i, seed, 82) * (o.high || 3), life = 3 + hash(i, seed, 83) * 4; if (f > life) continue; const a = x + vx * f, b = y - 1 + vy * f + 0.36 * f * f; if (b > y + (o.fall || 8)) continue; this.set(a, b, f / life < 0.3 ? 'X' : f / life < 0.6 ? 'x' : f / life < 0.8 ? 'v' : 'u'); } return this; };
  /* A water surface with light that wanders on it. o: tones dark to light, inside(x, y), deep: the shadow of the rim along its upper edge. */
  P.water = function (x, y, w, h, f, n, o) {
    o = o || {}; const r = o.tones || 'lmnoO', inside = o.inside || all, seed = o.seed || 1, deep = o.deep === undefined ? 1 : o.deep;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (inside(x + i, y + j)) this.set(x + i, y + j, r[j < deep ? 0 : j < deep + 1 ? 1 : noise(i / 7, j / 2.4, seed) > 0.62 ? 1 : 2]);
    for (let k = 0; k < Math.max(1, Math.round(w * h / 26)); k++) { const t = mod(f / n + hash(k, 1, seed), 1), len = 2 + Math.round(hash(k, 2, seed) * 3), a = Math.floor(hash(k, 3, seed) * w + t * 5), b = deep + 1 + Math.floor(hash(k, 4, seed) * Math.max(1, h - deep - 1)), on = t < 0.6 ? Math.round(len * Math.sin(t / 0.6 * Math.PI)) : 0; for (let i = 0; i < on; i++) { const u = mod(a + i, w); if (inside(x + u, y + b)) this.set(x + u, y + b, i === 0 && on > 2 ? r[4] : r[3]); } }
    return this;
  };
  /* Water that falls from y to y1, w wide. */
  P.falling = function (x, y, y1, w, f, n) { for (let j = y; j <= y1; j++) for (let i = 0; i < w; i++) { const t = mod(j - f * 6 / n - hash(i, 7, 3) * 6, 6); this.set(x + i, j, t < 1 ? 'w' : t < 2.5 ? 'O' : i === w - 1 || t > 4.6 ? 'n' : 'o'); } return this; };
  /* Cloth that hangs from a line: mask is rows of letters, ramps says which five tones (dark to light) each letter has: {a: '321ww'}. free: how much the wind takes it, 0 to 1.3. */
  P.cloth = function (x, y, mask, ramps, f, n, free) {
    const h = mask.length, w = mask[0].length, t = new G.Px(w + 12, h + 6), out = new G.Px(w + 12, h + 8), ph = f / n, g = 0.5 + 0.5 * Math.sin(TAU * ph); free = free === undefined ? 1 : free;
    for (let j = 0; j < h; j++) { const k = Math.pow(j / Math.max(1, h - 1), 1.3), s = Math.round(k * (g * 3.4 * free + 0.7 * Math.sin(TAU * (ph - j / 13)))); for (let i = 0; i < w; i++) { const c = mask[j][i]; if (c === '.') continue; const fold = Math.sin(TAU * (i / Math.max(6.5, w * 0.55) + j / 34 - ph)), r = ramps[c]; t.set(i + s + 2, j, r[clamp(3 + (fold > 0.55 ? 1 : fold < -0.35 ? -1 : 0) - (fold < -0.85 && j > 2 ? 1 : 0), 0, 4)]); } }
    for (let i = 0; i < t.w; i++) for (let j = 0, was = 99; j < t.h; j++) { const c = t.get(i, j), v = j + 3 - Math.round((j / h) * (g * 1.6 * free + 0.8 * Math.min(1, w / 13) * Math.sin(TAU * (ph - i / 11)))); if (c === '.') { was = 99; continue; } for (let k = Math.min(was + 1, v); k <= v; k++) out.set(i, k, c); was = v; }
    return this.blit(out.contour(), x - 2, y - 3);
  };
  /* A flag that flies to the right of its pole; the pole is not drawn. ramp: five tones, dark to light, or mask: rows of letters with ramps as in cloth. */
  P.flag = function (x, y, w, h, f, n, ramp, mask) {
    const out = new G.Px(w + 2, h + 6); for (let i = 0; i < w; i++) { const k = Math.min(1, (i + 1) / 5), ph = TAU * (f / n - i / Math.max(9, w * 0.8)), up = Math.round(1.3 * k * Math.sin(ph) + i * 0.08), l = Math.cos(ph) * k; for (let j = 0; j < h; j++) { const c = mask ? mask[j] && mask[j][i] : 'a', r = mask ? ramp[c] : ramp; if (!c || c === '.' || !r) continue; out.set(1 + i, 3 + j + up, r[clamp(2 + (l > 0.45 ? 1 : l < -0.4 ? -1 : 0) + (j === 0 ? 1 : j === h - 1 ? -1 : 0), 0, 4)]); } }
    return this.blit(out.contour(), x - 1, y - 3);
  };
  /* A spoked wheel around cx, cy. turn: 0 to 1. o: spokes, rim (how thick), iron (a tire around it), ramp dark to light. */
  P.wheel = function (cx, cy, r, turn, o) {
    o = o || {}; const k = o.spokes || (r > 9 ? 8 : r > 5 ? 6 : 5), rim = o.rim || (r > 5 ? 1.7 : 1.2), t = o.ramp || 'abcde', iron = o.iron ? 0.9 : 0, W = new G.Px(this.w, this.h);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d > r + 0.05) continue; if (d > r - iron) W.set(x, y, l > 0.5 ? '1' : l > -0.3 ? '3' : '5'); else if (d > r - iron - rim) W.set(x, y, l > 0.55 ? t[4] : l > -0.2 ? t[3] : t[2]); else if (o.solid) W.set(x, y, l > 0.2 ? t[2] : t[1]); }
    for (let i = 0; i < k; i++) { const a = (turn + i / k) * TAU, c = Math.cos(a), s = Math.sin(a); for (let q = 0; q < r - iron - rim + 0.6; q += 0.5) W.set(cx + c * q, cy + s * q, s > 0.3 ? t[2] : c < -0.2 || s < -0.5 ? t[4] : t[3]); }
    if (r > 3) W.rect(Math.floor(cx), Math.floor(cy), cx % 1 ? 2 : 1, cy % 1 ? 2 : 1, '4').set(Math.floor(cx), Math.floor(cy), '1'); return this.blit(W, 0, 0);
  };
  /* A wheel with teeth, for machines. */
  P.cog = function (cx, cy, r, turn, o) { o = o || {}; const n = o.teeth || Math.max(6, Math.round(r * 1.35)), t = o.tones || '12345'; for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) { const u = x - cx, v = y - cy, d = Math.hypot(u, v), a = Math.atan2(v, u) / TAU - turn, l = (-u * 0.6 - v * 0.8) / (d || 1), tooth = mod(a * n, 1) < 0.5; if (d > (tooth ? r + 0.4 : r - 1.5)) continue; this.set(x, y, d < r * 0.24 ? t[4] : d < r * 0.42 ? t[l > 0 ? 0 : 1] : d > r - 1.6 ? t[l > 0.4 ? 0 : l > -0.3 ? 2 : 3] : d > r - 2.8 ? t[l > 0.2 ? 3 : 1] : t[l > 0.5 ? 1 : 2]); } return this; };
  /* ------------------------------------------------------------------------------------------------ films for items, ready to use: G.defIcon('knife', [...], G._.film.shine({star: [11, 3, 3]})). Every one gives {n, ms, film}. two(a, b) puts two together, if they have the same n and ms (12 pictures of 130 ms unless you say otherwise) */
  const N = 12, MS = 130, turnBack = (f, n) => Math.sin(f / n * TAU), film = (o, draw) => ({ n: (o && o.n) || N, ms: (o && o.ms) || MS, film: draw }), over = (o, draw) => ({ n: (o && o.n) || N, ms: (o && o.ms) || MS, over: draw });          /* over: painted after the line around the item, for light and air */
  /* Every row (or column) of a part of the picture moved on its own: by(j) pixels. box: [x, y, w, h], the whole picture if left out. */
  function shifted(px, box, by, column) { const [x, y, w, h] = box || [0, 0, px.w, px.h], old = px.clone(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px.set(x + i, y + j, '.'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = old.get(x + i, y + j); if (c === '.') continue; if (column) px.set(x + i, y + j + by(i), c); else px.set(x + i + by(j), y + j, c); } }
  G._.film = {
    /* A shine that runs over metal, glass, polished stone; then a pause. o: on (letters), star [x, y, picture] */
    shine: o => over(o, function (px, f) { px.glint(f, 8, o); }),
    /* Lights that flash one after the other: [[x, y, picture], ...], for gems, gold dust, dew, stars. */
    twinkle: (list, o) => over(o, function (px, f) { list.forEach(q => px.star(q[0], q[1], q[3] ? (f === q[2] ? 1 : 0) : f - q[2] + 1)); }),
    /* Hangs from its top edge (row `from`) and swings: bell, lamp, pendant, meat on a hook. far: pixels at the lower end. */
    swing: (from, far, o) => film(o, function (px, f) { const h = px.h - from; shifted(px, [0, from, px.w, h], j => Math.round(turnBack(f, (o && o.n) || N) * far * j / h)); }),
    /* Stands on its foot (row `foot`) and nods in the wind: flowers, ears of grain, feathers, a flame that must not change its form. */
    nod: (foot, far, o) => film(o, function (px, f) { shifted(px, [0, 0, px.w, foot + 1], j => Math.round((0.5 - 0.5 * Math.cos(f / ((o && o.n) || N) * TAU)) * far * (1 - j / foot))); }),
    /* Cloth, paper, a flag, a snake: a wave that runs through the columns of a part of it. */
    wave: (box, high, o) => film(o, function (px, f) { shifted(px, box, i => Math.round(turnBack(f - i * 1.1, (o && o.n) || N) * high * Math.min(1, (i + 1) / 4)), true); }),
    /* Set down a moment ago: what is above row y sinks by a pixel and comes back. Baskets, sacks, cushions, loaves, whoever breathes. */
    settle: (y, o) => film(o, function (px, f) { if (f > 1 && f < 6) shifted(px, [0, 0, px.w, y], () => 1, true); }),
    /* A thin curl of steam from every [x, y, high]. */
    steam: (list, o) => over(o, function (px, f) { list.forEach((q, i) => px.steam(q[0], q[1], q[2], f, (o && o.n) || N, i)); }),
    /* A small fire standing on [x, y], w wide and h high, in place of what is drawn there. */
    fire: (x, y, w, h, o) => over(Object.assign({ n: 8, ms: 110 }, o), function (px, f) { px.rect(x, y - h - 1, w, h + 2, '.').fire(x, y, w, h, f, 8, (o && o.seed) || 1); }),
    /* Something that falls from [x, y] down to y1 now and then: a drop, a grain, a leaf. */
    drop: (x, y, y1, c, o) => film(o, function (px, f) { if (f < 2) return; const v = y + Math.round((f - 2) * (f - 2) * 0.35); if (v < y1) px.set(x, v, c); else if (v < y1 + 5) px.set(x - 1, y1, c).set(x + 1, y1, c); }),
    /* A round part that turns: everything inside [cx, cy, r]. steps: after how much of a turn it looks the same again (4 spokes: 0.25). */
    turn: (cx, cy, r, steps, o) => film(o, function (px, f) { const n = (o && o.n) || N, q = new G.Px(px.w, px.h); for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (Math.hypot(x - cx, y - cy) <= r) { q.set(x, y, px.get(x, y)); px.set(x, y, '.'); } px.blit(q.turned(f / n * (steps || 1), cx, cy), 0, 0); }),
    /* Pixels that change their color in some of the pictures: [[x, y, letter, first, last], ...]. An eye that shuts, a light that comes on. */
    change: (list, o) => film(o, function (px, f) { list.forEach(q => { if (f >= q[3] && f <= q[4]) px.set(q[0], q[1], q[2]); }); }),
    two: (a, b) => { const both = k => a[k] && b[k] ? (px, f) => { a[k](px, f); b[k](px, f); } : a[k] || b[k]; return { n: a.n, ms: a.ms, film: both('film'), over: both('over') }; }
  };

  /* A lantern on a hook, with light in it when lit. */
  P.lantern = function (x, y, lit) { return this.stamp(x, y, lit ? ['.4I.', '4333', 'IxXI', 'IXxI', 'IvxI', '4555'] : ['.4I.', '4333', 'I2oI', 'IonI', 'InmI', '4555']); };
})();
