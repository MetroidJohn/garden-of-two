/* Garden of Two — the animals that live with people, and what they were before anybody kept them: horse, donkey, cow and aurochs, sheep, goat, pig and boar, dog and wolf, hen; and the deer of the woods.
   A body is modeled, not painted: rounded solids for the trunk, the neck and the thick part of the legs (clay), bones for the rest of the legs, and a head, ears and horns drawn by hand that hang on it (lay).
   The same body is looked at from the left, from the right, from the front and from behind, and every time the light comes from the top left. So an animal can bend its knees, breathe, lower its head and
   run, and whatever it wears lies on its back: a coat with patches, wool, a saddle.
   Space: f forward, s to the side, u up, in art pixels, counted from the ground under the middle of the body. Tones go from 0 (in the light) over 2 (plain) to 4 (deep).
   js/29-herds.js says who they are (G.S.beasts, G.coatOf), js/79-herds-view.js puts them into the picture, js/70-view.js the wild ones that nobody knows by name. Each picture is made once and kept. */
(function () {
  'use strict';
  const BR = G._.brush, SHADE = BR.SHADE, hash = G.hash, noise = BR.noise, part = BR.part, clamp = BR.clamp, lerp = BR.lerp, TAU = Math.PI * 2, W = 112, H = 84, X0 = 56, Y0 = 68, N = W * H;

  /* ================================================================ clay: rounded solids, seen from one side
     A solid is {f, s, u: its middle, a, b, c: half of its length, width and height, t: how much its front end is lifted, m: what it is made of, if not of the coat}. */
  const Z = new Float32Array(N), V = new Float32Array(N), ID = new Int16Array(N), MF = new Float32Array(N), MS = new Float32Array(N), MU = new Float32Array(N), T = new Int8Array(N), SUN = [-0.52, 0.74, 0.43].map(q => q / Math.hypot(0.52, 0.74, 0.43));
  let box = [0, 0, -1, -1];
  /* The four sides one looks from: 0 it comes toward us, 1 it goes away, 2 to the left, 3 to the right. k: how much lower on the screen lies what is nearer to us. */
  function seenFrom(view, deep) {
    const k = view < 2 ? deep : 0.22;
    return { view, k, at: view === 0 ? (f, s, u) => [X0 + s, Y0 - u + k * f] : view === 1 ? (f, s, u) => [X0 + s, Y0 - u - k * f] : view === 2 ? (f, s, u) => [X0 - f, Y0 - u + k * s] : (f, s, u) => [X0 + f, Y0 - u + k * s] };
  }
  function chain(p, q, r0, r1, o) { const l = [], n = Math.max(2, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 1.2)); for (let i = 0; i <= n; i++) { const t = i / n, r = lerp(r0, r1, t); l.push(Object.assign({ f: lerp(p[0], q[0], t), s: lerp(p[1], q[1], t), u: lerp(p[2], q[2], t), a: r, b: r * ((o && o.thin) || 1), c: r }, o)); } return l; }
  function clay(solids, cam) {
    const v = cam.view, k = cam.k; Z.fill(-1e9); ID.fill(-1); box = [W, H, -1, -1];
    for (let n = 0; n < solids.length; n++) {
      const q = solids[n], co = Math.cos(q.t || 0), si = Math.sin(q.t || 0), a = q.a, b = q.b === undefined ? a : q.b, c = q.c === undefined ? a : q.c, e0 = co / a, e2 = si / a, g0 = -si / c, g2 = co / c, m = v === 2 ? -1 : 1, d = v === 1 ? -1 : 1, up = q.u;
      /* the three axes of the solid in the world of the screen: x to the right, y up, z toward us */
      const A0 = v < 2 ? 0 : m * e0, A1 = e2, A2 = v < 2 ? d * e0 : 0, A3 = v < 2 ? 1 / b : 0, A5 = v < 2 ? 0 : 1 / b, A6 = v < 2 ? 0 : m * g0, A7 = g2, A8 = v < 2 ? d * g0 : 0, wx = v < 2 ? q.s : m * q.f, wz = v < 2 ? d * q.f : q.s;
      const R = Math.max(a, b, c), cx = X0 + wx, cy = Y0 - up + k * wz, D0 = A1 * k + A2, D1 = A5, D2 = A7 * k + A8, dd = D0 * D0 + D1 * D1 + D2 * D2, more = q.tone || 0, tall = R * (1 + k * 0.6);
      const y0 = Math.max(1, Math.floor(cy - tall)), y1 = Math.min(H - 2, Math.ceil(cy + tall)), x0 = Math.max(1, Math.floor(cx - R)), x1 = Math.min(W - 2, Math.ceil(cx + R));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x - cx, py = Y0 - y - up, p0 = A0 * px + A1 * py - A2 * wz, p1 = A3 * px - A5 * wz, p2 = A6 * px + A7 * py - A8 * wz, B = p0 * D0 + p1 * D1 + p2 * D2, C = p0 * p0 + p1 * p1 + p2 * p2 - 1, root = B * B - dd * C; if (root < 0) continue;
        const t = (Math.sqrt(root) - B) / dd, i = y * W + x; if (t <= Z[i]) continue;
        const u0 = p0 + t * D0, u1 = p1 + t * D1, u2 = p2 + t * D2, nx = A0 * u0 + A3 * u1 + A6 * u2, ny = A1 * u0 + A7 * u2, nz = A2 * u0 + A5 * u1 + A8 * u2;
        Z[i] = t; ID[i] = n; V[i] = (nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) / Math.sqrt(nx * nx + ny * ny + nz * nz) + more; MU[i] = Y0 - y + k * t; if (v < 2) { MF[i] = d * t; MS[i] = x - X0; } else { MF[i] = m * (x - X0); MS[i] = t; }
        if (x < box[0]) box[0] = x; if (x > box[2]) box[2] = x; if (y < box[1]) box[1] = y; if (y > box[3]) box[3] = y;
      }
    }
  }
  /* Light turns into five tones that lie in calm patches: whatever is nearer up and to the left throws a shadow, and a single pixel goes with its neighbors. color(tone, solid, f, s, u, x, y) says which letter that is. */
  const STEPS = [0.955, 0.74, 0.2, -0.16];
  function glaze(P, solids, color) {
    const [x0, y0, x1, y1] = box, th = STEPS; let x, y, i, c, j;
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = y * W + x; if (ID[i] < 0) { T[i] = -1; continue; } const v = V[i]; c = v > th[0] ? 0 : v > th[1] ? 1 : v > th[2] ? 2 : v > th[3] ? 3 : 4; j = i - W - 1; if (ID[j] >= 0 && Z[j] > Z[i] + 1.7 && c < 4) c++; T[i] = c; }
    for (let pass = 0; pass < 2; pass++) for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      i = y * W + x; c = T[i]; if (c < 0) continue; const l = x > x0 ? T[i - 1] : -1, r = x < x1 ? T[i + 1] : -1, u = y > y0 ? T[i - W] : -1, d = y < y1 ? T[i + W] : -1; if (l === c || r === c || u === c || d === c) continue;
      const a = [l, r, u, d].filter(q => q >= 0).sort(); if (a.length > 2) T[i] = a[a.length >> 1];
    }
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { i = y * W + x; if (T[i] < 0) continue; const q = color(T[i], solids[ID[i]], MF[i], MS[i], MU[i], x, y); if (q !== '.') P.set(x, y, q); }
  }

  /* ================================================================ bones, and what is drawn by hand */
  /* pts: [[x, y, how thick], ...] on the sheet, in rows where it stands and in columns where it lies, so that its edges stay clean. tones: three letters, light, plain, shade, or a function (0 to 2, x, y). */
  const mark = new Int8Array(N), cells = [];
  function bone(P, pts, tones) {
    cells.length = 0; const put = (x, y, s) => { if (x < 1 || y < 1 || x > W - 2 || y > H - 2) return; const i = y * W + x; if (!mark[i]) cells.push(i); mark[i] = s + 1; };
    for (let n = 0; n + 1 < pts.length; n++) {
      const [ax, ay, aw] = pts[n], [bx, by, bw] = pts[n + 1], steep = Math.abs(by - ay) >= Math.abs(bx - ax) * 0.9, a = steep ? ay : ax, b = steep ? by : bx, c = steep ? ax : ay, d = steep ? bx : by;
      for (let q = Math.round(Math.min(a, b)); q <= Math.round(Math.max(a, b)); q++) { const t = Math.abs(b - a) < 0.01 ? 0 : clamp((q - a) / (b - a), 0, 1), w = Math.max(1, Math.round(lerp(aw, bw, t))), e = Math.round(lerp(c, d, t) - w / 2 + 0.01); for (let i = 0; i < w; i++) { const s = w === 1 ? 1 : i === w - 1 ? 2 : i === 0 && (w > 2 || !steep) ? 0 : 1; if (steep) put(e + i, q, s); else put(q, e + i, s); } }
    }
    for (const i of cells) { P.set(i % W, (i / W) | 0, typeof tones === 'function' ? tones(mark[i] - 1, i % W, (i / W) | 0) : tones[mark[i] - 1]); mark[i] = 0; }
  }
  /* The joint between two bones of the lengths p and q that lead from a to b, bent to the side of s (1 or -1). */
  function joint(a, b, p, q, s) { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 0.01, n = Math.min(m, p + q - 0.02), k = (n * n + p * p - q * q) / (2 * n), r = Math.sqrt(Math.max(0, p * p - k * k)); return [a[0] + dx / m * k - dy / m * r * s, a[1] + dy / m * k + dx / m * r * s]; }
  /* Rows of signs, 0 to 4 for how light the coat is there, any other letter by map. The light comes from the top left, however the thing hangs: flip it, and it is lit anew. */
  function lay(P, q, x, y, o) {
    const flip = !!o.flip, r = q.r, h = r.length, w = q.w || (q.w = Math.max(...r.map(l => l.length))), at = (i, j) => i < 0 || j < 0 || j >= h || i >= w ? '.' : (r[j][flip ? w - 1 - i : i] || '.'), ox = flip ? w - 1 - q.ox : q.ox;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = at(i, j); if (c === '.') continue; let out = o.map && o.map[c], n = out && out.length > 1 ? 2 : +c;
      if (n >= 0) { let nx = 0, ny = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const d = a * a + b * b; if (!d || d > 5) continue; if (at(i + a, j + b) === '.') { nx += a / d; ny += b / d; } } const l = -nx * 0.52 - ny * 0.78; n = clamp(n + (l > 1.7 ? -1 : l < -1.35 ? 1 : 0), 0, 4); out = out ? out[n - 1] || out[out.length - 1] : o.ramp[n]; }
      if (out !== ' ') P.set(x + i - ox, y + j - q.oy, out === undefined ? c : out);
    }
  }
  const SPIN = new Map();
  /* The same part, turned by so many degrees around its joint (to the left if below 0). */
  function spun(q, deg) { if (!deg) return q; let l = SPIN.get(q); if (!l) SPIN.set(q, l = {}); if (l[deg]) return l[deg]; const p = new G.Px(41, 41); q.r.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') p.set(20 + i - q.ox, 20 + j - q.oy, s[i]); }); const t = p.turned(deg / 360, 20, 20), r = []; for (let y = 0; y < 41; y++) r.push(t.d.slice(y * 41, y * 41 + 41).join('')); return (l[deg] = Object.assign({}, q, { ox: 20, oy: 20, r, w: 41 })); }

  /* ================================================================ coats: five tones each, from the light to the deep */
  const RAMP = {
    brown: 'edcba', dark: 'dcbak', black: '45Ikk', white: 'wwUYZ', snow: 'ww123', cream: 'wUEed', sand: 'wEedc', tan: 'Eedcb', gold: 'wEedc', red: 'eJtWV', copper: 'JutWV', gray: 'w1234', slate: '2345I', silver: 'ww123', pink: 'w6SCq', chestnut: 'eJtWV', buff: 'Xxvut', smoke: '3455I',
    roan: 'S', fawn: 'Eedcb', bay: 'edcba', ash: 'w1234', grey: 'w1234', mouse: '12345', ginger: 'JutWV', yellow: 'XXxvu', blond: 'wXEed', dun: 'Eedcb', rust: 'eJtWV'
  }, OWN = { cow: { red: 'JtWVa', brown: 'edcba' }, dog: { white: 'wwUYe', gray: '12345' }, sheep: { white: 'wwUYZ', gray: '12345' }, wolf: { gray: '12345', smoke: '2345I' }, donkey: { gray: '12345', dark: '5IKkk' }, horse: { red: 'tWVak' } };
  /* What each kind comes in: [coat, pattern, mane or second color]. The first is what it wore in the wild. */
  const COATS = {
    horse: [['tan', 'wild', 'dark'], ['brown', 'blaze', 'black'], ['black', 'star', 'black'], ['white', '', 'white'], ['chestnut', 'blaze', 'red'], ['sand', '', 'white'], ['gray', 'dapple', 'smoke'], ['brown', 'patches', 'dark'], ['black', 'patches', 'black']],
    donkey: [['slate', 'wild', 'dark'], ['brown', 'wild', 'dark'], ['black', 'wild', 'black'], ['white', '', 'white'], ['gray', 'patches', 'dark']],
    cow: [['dark', 'wild', 'dark'], ['red', '', 'red'], ['white', 'patches', 'black'], ['brown', 'face', 'white'], ['sand', '', 'white'], ['black', 'belt', 'white'], ['gray', '', 'gray'], ['red', 'patches', 'white']],
    sheep: [['brown', 'wild', 'dark'], ['white', '', 'white'], ['white', 'face', 'black'], ['black', '', 'black'], ['gray', 'face', 'black'], ['white', 'patches', 'brown'], ['sand', '', 'white']],
    goat: [['tan', 'wild', 'dark'], ['white', 'patches', 'brown'], ['white', '', 'white'], ['black', 'blaze', 'white'], ['brown', 'belt', 'white'], ['gray', 'wild', 'black'], ['red', 'patches', 'white']],
    pig: [['dark', 'wild', 'dark'], ['pink', '', 'pink'], ['black', 'belt', 'pink'], ['pink', 'patches', 'black'], ['red', '', 'red'], ['tan', 'speckle', 'black']],
    dog: [['tan', 'wild', 'white'], ['black', 'mask', 'tan'], ['white', 'patches', 'brown'], ['gray', 'wild', 'white'], ['red', 'blaze', 'white'], ['white', 'patches', 'black'], ['brown', '', 'brown'], ['sand', '', 'sand']],
    wolf: [['gray', 'wild', 'smoke'], ['smoke', 'wild', 'black'], ['white', '', 'gray'], ['tan', 'wild', 'dark']],
    hen: [['copper', 'wild', 'dark'], ['white', '', 'white'], ['black', '', 'black'], ['buff', '', 'dark'], ['gray', 'speckle', 'black'], ['brown', 'speckle', 'dark'], ['white', 'collar', 'black']],
    deer: [['brown', 'wild', 'dark']], boar: [['brown', 'wild', 'dark']], rabbit: [['tan', 'wild', 'dark']]
  };
  COATS.aurochs = [['dark', 'wild', 'dark'], ['black', 'wild', 'black'], ['brown', 'wild', 'dark'], ['red', 'wild', 'dark']];
  /* A coat may be named by a word or by its number among those of its kind. */
  function ramp(k, c, other) { if (typeof c === 'number') c = (COATS[k] || COATS.cow)[Math.abs(Math.floor(c)) % (COATS[k] || COATS.cow).length][0]; c = typeof c === 'string' ? c.toLowerCase() : ''; return (OWN[k] && OWN[k][c]) || RAMP[c] || other || RAMP.brown; }
  const darker = r => r.slice(1) + (SHADE[r[4]] || r[4]), lighter = r => r[0] + r.slice(0, 4);

  /* Where a second color lies on the trunk. F runs from the tail (0) to the chest (1), U from the belly (0) to the back (1). */
  const BLOBS = [[[0.86, 0.6, 0.17, 0.6], [0.42, 0.85, 0.2, 0.42], [0.08, 0.5, 0.15, 0.5], [0.6, 0, 0.12, 0.22]], [[0.95, 0.4, 0.16, 0.5], [0.6, 0.76, 0.2, 0.46], [0.2, 0.7, 0.18, 0.5]], [[0.72, 0.5, 0.24, 0.5], [0.3, 0.2, 0.14, 0.32], [0, 0.85, 0.2, 0.46]], [[0.9, 0.9, 0.16, 0.44], [0.46, 0.5, 0.18, 0.62], [0.1, 0.1, 0.14, 0.32]]];
  function spotted(s, n, F, U, x, y) {
    if (s === 'patches') { const wild = (noise(F * 9 + 3, U * 4, n + 5) - 0.5) * 0.7; return BLOBS[n].some(q => { const a = (F - q[0]) / q[2], b = (U - q[1]) / q[3]; return a * a + b * b + wild < 1; }); }
    if (s === 'belt') { const bow = n * 0.02 + 0.07 * Math.sin(clamp(U, 0, 1) * Math.PI); return F > 0.44 + bow + (noise(U * 5, n + 2, 31) - 0.5) * 0.12 && F < 0.7 + bow + (noise(U * 5, n + 9, 37) - 0.5) * 0.12; }          /* around the barrel, so it bends, and its edges are hair */
    return s === 'speckle' && hash(Math.round(F * 26), Math.round(U * 12), n + 5) < 0.13;
  }

  /* ================================================================ heads. ox, oy: where the neck ends in them
     0 to 4 the coat, y a mark down the face, z Z the muzzle, n nostril, m mouth, e E the eye (its upper and its lower pixel), g a glint beside it, M hair on the forehead, A B where a halter runs, w tusks
     ears: [x, y, which way in degrees (0 back, 90 up), how long, how wide, 1 for the one on the far side], horns: [x, y] of the near and the far one */
  const HEAD = {};
  const head = (k, view, ox, oy, rows, more) => { (HEAD[k] || (HEAD[k] = {}))[view] = Object.assign(part(ox, oy, rows), more); };
  head('horse', 'side', 10, 5, `
    .......MM222..
    ......MM22222.
    .....yM2222B22
    ....yy2e22B222
    ...yy22E2B2222
    ..yyA222B22222
    .yy22A2B222223
    zz222zAB22223.
    zn22zzA33333..
    zzzzZZ........
    .mZZ..........`, { ears: [[9, 0, 80, 4, 2.4], [11.4, 0.4, 70, 4, 2, 1]], tie: [6, 8] });
  head('horse', 'down', 6, 3, `
    ...MM222...
    ..MMM2222..
    ..yM22B222.
    ..y2e2B2222
    ..y2E2B2222
    .yy222B2223
    .yy22B2223.
    .y222B2223.
    .yA2AB223..
    yy2A22233..
    yy22z33....
    zz22zZ.....
    znzzZ......
    zzzZZ......
    .mmZ.......`, { ears: [[5, 0, 100, 4, 2.4], [7.4, 0, 80, 3, 2, 1]], tie: [5, 8] });
  head('horse', 'us', 4, 4, `
    ..2MMM2..
    .12MMM23.
    .112M223.
    .e12y23e.
    .E12y23E.
    .A12y23B.
    ..12y23..
    ..12y23..
    ..AAAAB..
    ..zzyzZ..
    .znzzznZ.
    .zzzzzZZ.
    ..mmmmm..`, { ears: [[1.6, 0.2, 102, 4.4, 2.6], [6.4, 0.2, 78, 4.4, 2.6]], tie: [4, 9] });
  head('donkey', 'side', 9, 5, `
    ......MM222..
    .....MM22222.
    ....222z22B22
    ...222zez2B22
    ..22A2zE2B222
    .2222A2B22222
    zz222AB222223
    zn2zzA22333..
    zzzzZ333.....
    .mZZ.........`, { ears: [[8.4, 0, 88, 8, 2.6], [11, 0.4, 68, 7, 2.4, 1]], tie: [5, 7] });
  head('donkey', 'down', 5, 3, `
    ..MM222...
    .MMM2222..
    .22z2B222.
    .2zez2B222
    .22E2B222.
    .2222B223.
    .22A2B223.
    .22AB223..
    .2A2223...
    zz22z33...
    znzzZ.....
    zzzZZ.....
    .mmZ......`, { ears: [[4, 0, 104, 7, 2.6], [6.6, 0, 82, 7, 2.4, 1]], tie: [4, 8] });
  head('donkey', 'us', 4, 4, `
    ..2MMM2..
    .12MMM23.
    .1z222z3.
    .zez2zez.
    .1E222E3.
    .A22222A.
    ..22222..
    ..AAAAA..
    ..zzzzZ..
    .znzzznZ.
    .zzzzzZZ.
    ..mmmmm..`, { ears: [[1.6, 0, 108, 8, 2.8], [6.6, 0, 72, 8, 2.8]], tie: [4, 9] });
  head('cow', 'side', 10, 4, `
    .....MM222...
    ....MMM22222.
    ...yyM222B222
    ..yy2e22B2222
    .yy22E22B2222
    .yyA222B22223
    zzz2A2B222233
    zznzzAB22233.
    zzzzzZ33333..
    .mmmZZ.......`, { ears: [[10, 1.6, -14, 5, 3], [9, 0, 24, 3, 2, 1]], horns: [[8, 0], [6, 0]], tie: [6, 7] });
  head('cow', 'down', 6, 3, `
    ..MMM222..
    ..MMMM222.
    .yyM22B222
    .y2e22B222
    .y2E22B223
    .yy222B223
    .yyA2B2223
    .yy2AB223.
    .zzz2A33..
    zzzzzZ....
    znzznZ....
    zzzzZZ....
    .mmmZ.....`, { ears: [[8.6, 1.4, 10, 5, 3], [6, 0, 60, 3, 2, 1]], horns: [[5, 0], [3, 0]], tie: [5, 8] });
  head('cow', 'us', 5, 4, `
    ...MMMMM...
    ..2MMMMM3..
    .122MMM223.
    .1e2yyy2e3.
    .1E2yyy2E3.
    .A22yyy22A.
    ..22yyy23..
    .zAAAAAAAZ.
    .zznzzznzZ.
    .zzzzzzzZZ.
    ..mmmmmmm..`, { ears: [[1, 2, 172, 4, 3], [9, 2, 8, 4, 3]], horns: [[2, 0], [8, 0]], tie: [5, 9] });
  head('sheep', 'side', 7, 4, `
    ....2222..
    ...222222.
    ..12222222
    ..y2e22B22
    .yy2E2B222
    .yyA22B23.
    zz2A2B233.
    znzzA33...
    .mZZ......`, { ears: [[8, 2.6, -24, 4, 2.4], [6.6, 1.4, 20, 2, 2, 1]], horns: [[6.6, 1], [5, 1]], tie: [4, 6] });
  head('sheep', 'down', 5, 2, `
    ..2222..
    .1222222
    .y2e2B22
    .y2E2B23
    .yy22B23
    .yyAB23.
    .yA2233.
    zzzA3...
    znzZ....
    .mZ.....`, { ears: [[6.6, 1.6, -6, 4, 2.4], [5, 0, 50, 2, 2, 1]], horns: [[5, 0], [3, 0]], tie: [3, 6] });
  head('sheep', 'us', 4, 3, `
    ..22222..
    .1222223.
    .1eyyye3.
    .1EyyyE3.
    .A2yyy2A.
    ..2yyy3..
    ..zAAAZ..
    ..znznZ..
    ...mmm...`, { ears: [[1.4, 2.4, 196, 4, 2.4], [6.6, 2.4, -16, 4, 2.4]], horns: [[1.6, 1], [6.4, 1]], tie: [4, 6] });
  head('goat', 'side', 8, 4, `
    .....2222..
    ....222222.
    ...12222222
    ..yy2e2B222
    ..yy2E2B222
    .yyA222B23.
    yy22A2B233.
    znzzzA33...
    .mmZZ......`, { ears: [[9, 2, 8, 4, 2.2], [7, 1, 40, 3, 2, 1]], horns: [[7, 0], [5.6, 0.4]], beard: [4, 8], tie: [5, 6] });
  head('goat', 'down', 5, 2, `
    ..2222..
    .1222222
    .y2e2B22
    .y2E2B23
    .yy22B23
    .yy2B23.
    .yyA23..
    yy2AB3..
    znzZ....
    .mZ.....`, { ears: [[6.6, 1, 24, 4, 2.2], [5, 0, 70, 3, 2, 1]], horns: [[5, 0], [3.6, 0]], beard: [4, 9], tie: [3, 6] });
  head('goat', 'us', 4, 3, `
    ..22222..
    .1222223.
    .1eyyye3.
    .1EyyyE3.
    ..2yyy3..
    ..2yyy3..
    ..AAAAA..
    ..zzzzZ..
    ..znznZ..
    ...mmm...`, { ears: [[1.4, 2, 172, 4, 2.2], [6.6, 2, 8, 4, 2.2]], horns: [[2.4, 0], [5.6, 0]], beard: [4, 10], tie: [4, 6] });
  head('pig', 'side', 8, 4, `
    ....22222..
    ..122222222
    .1222222222
    .122e222222
    .1222222222
    zz122222222
    zn122222223
    zz122222233
    .z2222233..
    ..mm233....`, { ears: [[6.4, 0.6, 130, 4, 3], [8, 0, 100, 3, 2, 1]], tie: [4, 7] });
  head('pig', 'down', 6, 2, `
    ...2222.
    ..122222
    ..1e2222
    .1222222
    .122222.
    .122222.
    122222..
    122223..
    zzzz3...
    znzn....`, { ears: [[4, 0.6, 170, 4, 3], [6, 0, 140, 3, 2, 1]], tie: [4, 6] });
  head('pig', 'us', 5, 3, `
    ..1222223..
    .122222223.
    .12e222e23.
    .122222223.
    .122222223.
    ..2zzzzz3..
    ..2znznz3..
    ...mmmm3...`, { ears: [[2, 0.6, 118, 4, 3.4], [8, 0.6, 62, 4, 3.4]], tie: [5, 6] });
  head('boar', 'side', 11, 5, `
    .......MM222.
    .....MMM22222
    ....122222222
    ...1221122222
    ..1222eg22222
    .12222E222222
    z222222222222
    nZ22222222223
    zZ2w222222223
    nZw12222223..
    .mm2233333...`, { ears: [[9, 0.6, 74, 4, 2.6], [11, 0, 60, 3, 2, 1]], tie: [5, 8] });
  head('boar', 'down', 7, 3, `
    ...MM222.
    ..MM22222
    ..1222222
    .12e22222
    .12222222
    .1222222.
    .122222..
    .12222...
    .1w223...
    zwZZ3....
    nZnZ.....`, { ears: [[6, 0.4, 86, 4, 2.6], [8, 0, 70, 3, 2, 1]], tie: [4, 7] });
  head('boar', 'us', 5, 4, `
    ...MMMMM...
    ..12MMM23..
    .122MM2223.
    .12e222e23.
    .122222223.
    .122222223.
    ..2zzzzz3..
    .w2nZnZ32w.
    .w3zzzZZ3w.
    ....mmm....`, { ears: [[2, 0.8, 116, 4, 3], [8, 0.8, 64, 4, 3]], tie: [5, 6] });
  head('deer', 'side', 8, 5, `
    .....222..
    ....22222.
    ...1222222
    ..12eg2222
    .122E22222
    1222222223
    n2222222..
    nz22zz3...
    .zzzZ.....`, { ears: [[7.4, 0.8, 48, 5, 3], [6.4, 0, 84, 4, 2, 1]], horns: [[5.6, 0], [4.4, 0]], tie: [4, 7] });
  head('deer', 'down', 5, 2, `
    ..222...
    .12222..
    .1eg222.
    .1E2222.
    .12222..
    .1222...
    122z3...
    nnzZ....
    .zz.....`, { ears: [[5, 0.6, 46, 5, 3], [3.6, 0, 86, 4, 2, 1]], horns: [[3.4, 0], [2.4, 0]], tie: [3, 6] });
  head('deer', 'us', 4, 4, `
    ..12223..
    .1222223.
    .1e222e3.
    .1Ez2zE3.
    .1222223.
    ..12223..
    ..znnnZ..
    ..zznzZ..
    ...zzZ...`, { ears: [[1.6, 1.2, 134, 5, 3], [6.4, 1.2, 46, 5, 3]], horns: [[2.6, 0], [5.4, 0]], tie: [4, 6] });
  head('wolf', 'side', 9, 4, `
    .....2222..
    ....222222.
    ...12222222
    ..12eg22222
    k122E222yyy
    zzzzyyyyyyy
    .kzzyyyyyy.
    ...yyyyyy..`, { ears: [[6.6, 0.4, 86, 3.4, 2.8], [8.6, 0.2, 76, 3, 2, 1]], tie: [5, 6] });
  head('wolf', 'us', 5, 4, `
    ..2222222..
    .122222223.
    .12ez2ze23.
    .1yEz2zEy3.
    .yyyzzzyyy.
    .yyyzkzyyy.
    ..yyzmzyy..
    ...yyyyy...`, { ears: [[2.4, 0.4, 100, 3.4, 3], [7.6, 0.4, 80, 3.4, 3]], tie: [5, 6] });
  head('dog', 'side', 6, 4, `
    ...2222..
    ..1222222
    .yye22222
    .zyE22222
    kzzyy2222
    .zzzz222.
    ..mzz....`, { ears: [[5.4, 0.6, 0, 0, 0], [7, 0, 70, 2.6, 2, 1]], tie: [5, 6] });
  head('dog', 'us', 4, 3, `
    ..22222..
    .122y223.
    .1eyyye3.
    .1EyyyE3.
    ..zzkzz..
    ..zzmzz..
    ...zzz...`, { ears: [[1.6, 0.6, 100, 3, 2.6], [6.4, 0.6, 80, 3, 2.6]], tie: [4, 5] });
  /* The young have round foreheads, short noses and large eyes. */
  head('foal', 'side', 7, 4, `
    ....MM22..
    ...MM2222.
    ..12222222
    .1yeg22222
    .yyE222223
    zz2222223.
    znz2233...
    .mZZ......`, { ears: [[6, 0, 84, 4, 2.2], [8, 0.2, 68, 3, 2, 1]], tie: [3, 6] });
  head('foal', 'us', 4, 3, `
    ..2MMM2..
    .12MM223.
    .1e2y2e3.
    .1E2y2E3.
    .122y223.
    ..2yyy3..
    ..znznZ..
    ...zzZ...`, { ears: [[1.8, 0, 104, 4, 2.4], [6.2, 0, 76, 4, 2.4]], tie: [4, 6] });
  head('calf', 'side', 7, 4, `
    ...MM222..
    ..MM22222.
    ..y2222222
    .yyeg22222
    .yyE222223
    zz2222223.
    zzn2233...
    .mZZ......`, { ears: [[7.4, 1.4, -8, 4, 2.6], [6, 0, 34, 2.4, 2, 1]], tie: [4, 6] });
  head('calf', 'us', 4, 3, `
    ..MMMMM..
    .12MMM23.
    .1eyyye3.
    .1EyyyE3.
    .12yyy23.
    .zzzzzzZ.
    .znzzznZ.
    ..zzzZZ..`, { ears: [[1.2, 2, 174, 4, 2.6], [6.8, 2, 6, 4, 2.6]], tie: [4, 6] });
  head('lamb', 'side', 5, 3, `
    ..2222..
    .1222222
    .12eg222
    .y2E2222
    zz2222..
    nZ33....`, { ears: [[5.4, 1.4, -26, 3.4, 2.2], [4, 0.4, 24, 2, 1.6, 1]], tie: [3, 5] });
  head('lamb', 'us', 3, 3, `
    .22222.
    1222223
    1e222e3
    2E222E3
    .2zzz3.
    ..znz..`, { ears: [[0.6, 1.8, 200, 3.4, 2.2], [5.4, 1.8, -20, 3.4, 2.2]], tie: [3, 5] });
  head('kid', 'side', 5, 3, `
    ..2222..
    .1222222
    .y2eg222
    yy2E2222
    zz2222..
    nZ33....`, { ears: [[5.6, 1, 14, 3.6, 2.2], [4, 0, 50, 2.4, 1.6, 1]], tie: [3, 5] });
  head('kid', 'us', 3, 3, `
    .22222.
    1222223
    1eyyye3
    2EyyyE3
    .2yyy3.
    ..znz..`, { ears: [[0.6, 1.4, 168, 3.6, 2.2], [5.4, 1.4, 12, 3.6, 2.2]], tie: [3, 5] });
  head('piglet', 'side', 5, 3, `
    ..22222.
    .1222222
    .12eg222
    zz1E2222
    zn12222.
    .z2233..`, { ears: [[4.4, 0.2, 112, 2.6, 2.2], [6, 0, 80, 2, 1.6, 1]], tie: [3, 5] });
  head('piglet', 'us', 3, 3, `
    .22222.
    1222223
    1e222e3
    2E222E3
    .2zzz3.
    ..nzn..`, { ears: [[1, 0.2, 118, 2.8, 2.4], [5, 0.2, 62, 2.8, 2.4]], tie: [3, 5] });
  head('puppy', 'side', 5, 3, `
    ..2222..
    .1222222
    .yyeg222
    kzyE2222
    .zzz222.
    ..mzz...`, { ears: [[5, 0.6, -64, 3.4, 2.4], [3.6, 0, 40, 1, 1, 1]], tie: [3, 5] });
  head('puppy', 'us', 3, 3, `
    .22222.
    122y223
    1eyyye3
    2EyyyE3
    .zzkzz.
    ..zmz..`, { ears: [[0.8, 0.8, 250, 3.4, 2.4], [5.2, 0.8, -70, 3.4, 2.4]], tie: [3, 5] });
  head('rabbit', 'side', 4, 3, `
    ..222.
    .12222
    12eg22
    n2E222
    .yy2..`, { ears: [[4, 0.4, 76, 4.4, 2], [5, 0.4, 50, 4, 1.6, 1]] });
  head('rabbit', 'us', 2, 3, `
    .222.
    12223
    e222e
    12n23
    .yyy.`, { ears: [[1, 0, 98, 4.4, 2], [3.4, 0, 78, 4.4, 2]] });

  /* ================================================================ what they are built of
     body: the trunk as solids [f, u, a, b, c, t]; the first one breathes. fore, hind: x where the hoof stands, at and top where the thick part of the leg begins and ends, r how thick it is there, p q the two bones below it, w how thick
     they are at the top, at the joint and above the hoof, s how far from the middle, h how many rows a hoof has and n how wide it is. neck: at where it begins, r how thick at both ends, thin how flat, arch how much it is bent.
     poll: where the head hangs when it is held up, low when they graze, down when they lie, rest when they sleep. top, belly, front, rear: where the trunk ends, for the patterns. seat: where one sits. */
  const KIND = {
    horse: { body: [[-1, 15.6, 9.6, 4.8, 4.6], [5.8, 16, 4.9, 4.6, 5.3], [-7.6, 16.5, 4.8, 4.8, 4.9], [3.2, 19.3, 4.6, 2.2, 2]], fore: { x: 6.2, at: [6.2, 15.6], top: [5.8, 10.6], r: [3.6, 2], p: 4.5, q: 4.2, w: [4, 3, 2], s: 2.7, h: 2, n: 3 }, hind: { x: -8.6, at: [-7.8, 16.4], top: [-6.4, 11.8], r: [4.4, 2.9], p: 5.6, q: 5.1, w: [4.6, 3, 2], s: 2.7, h: 2, n: 3 },
      neck: { at: [7.2, 17], r: [4.9, 2.7], thin: 0.62, arch: 1.3 }, poll: [12.6, 24.8], low: [13.8, 9.4], down: [12, 14], rest: [12.4, 9.6], nose: 1, mid: 15.6, top: 21, belly: 11, front: 10.6, rear: -12.2, seat: [-0.8, 20.6], stride: { walk: 24, trot: 36, run: 54 }, lift: 3.2, reach: [2.4, -3.2], deep: 0.38, hoof: '45I', tail: 'hair', mane: 'long' },
    donkey: { body: [[-0.8, 12.4, 8, 4.1, 4.1], [4.7, 12.6, 4, 3.9, 4.5], [-6.2, 13, 4, 4.1, 4.2], [2.4, 15.3, 4, 1.9, 1.6]], fore: { x: 5, at: [5, 12.4], top: [4.8, 8.4], r: [3, 1.8], p: 3.6, q: 3.4, w: [3, 2.6, 2], s: 2.3, h: 2, n: 2 }, hind: { x: -7, at: [-6.4, 13], top: [-5.2, 9.4], r: [3.7, 2.4], p: 4.6, q: 4.1, w: [3.6, 2.6, 2], s: 2.3, h: 2, n: 2 },
      neck: { at: [5.8, 13.4], r: [4, 2.6], thin: 0.62, arch: 0.8 }, poll: [10, 19.6], low: [11.4, 8.4], down: [10, 11.6], rest: [10.4, 8.6], nose: 1, mid: 12.4, top: 16.8, belly: 8.4, front: 8.6, rear: -10.2, seat: [-0.8, 16.4], stride: { walk: 17, run: 40 }, lift: 2.6, reach: [1.6, -2.4], deep: 0.38, hoof: '45I', tail: 'tuft', mane: 'brush' },
    cow: { body: [[-1.4, 16, 10.4, 5.7, 5.7], [6.2, 15.8, 4.9, 5, 6], [-8, 17.2, 4.6, 4.9, 4.9], [-1.6, 20.3, 9.8, 2.8, 1.9], [-7.6, 20.8, 2.6, 3.4, 1.5], [8.8, 12.8, 2.8, 2.6, 2.8]], fore: { x: 6, at: [6, 15], top: [5.8, 10], r: [3.8, 2.3], p: 4.2, q: 4, w: [4.4, 3.4, 2.6], s: 3, h: 2, n: 3 }, hind: { x: -9, at: [-8, 16.4], top: [-6.8, 11], r: [4.5, 3], p: 5.2, q: 4.8, w: [4.8, 3.2, 2.6], s: 3, h: 2, n: 3 },
      neck: { at: [8, 17.2], r: [5, 3.7], thin: 0.7, arch: 0.4 }, poll: [12.4, 20.4], low: [13, 8.2], down: [12.2, 13], rest: [12.6, 4.6], mid: 15.6, top: 22.2, belly: 10.2, front: 10.8, rear: -12.4, seat: [-1, 21.6], stride: { walk: 19, run: 44 }, lift: 2.6, reach: [1.6, -2.6], deep: 0.36, hoof: '5Ik', tail: 'cow', mane: '' },
    sheep: { body: [[-0.6, 9.6, 6.6, 3.4, 3.6], [3.9, 9.6, 3.2, 3.2, 3.8], [-4.6, 9.8, 3.1, 3.4, 3.4]], fore: { x: 3.8, at: [3.8, 9], top: [3.8, 5.6], r: [2.2, 1.4], p: 2.2, q: 2.1, w: [2.4, 2, 2], s: 1.9, h: 1, n: 2 }, hind: { x: -5.4, at: [-4.8, 9.6], top: [-4.2, 6.2], r: [2.8, 1.8], p: 2.7, q: 2.4, w: [2.8, 2, 2], s: 1.9, h: 1, n: 2 },
      neck: { at: [4.8, 10.8], r: [3, 2.2], thin: 0.7, arch: 0.2 }, poll: [7.8, 13.6], low: [8.4, 5.4], down: [7.6, 8.4], rest: [8.6, 3.6], mid: 9.6, top: 13.4, belly: 6, front: 7, rear: -7.6, stride: { walk: 11, run: 27 }, lift: 1.8, reach: [1.2, -1.2], deep: 0.36, hoof: 'I5k', tail: 'wool', mane: '' },
    goat: { body: [[-0.6, 9.4, 6.2, 3.1, 3.2], [3.8, 9.6, 2.8, 2.8, 3.6], [-4.4, 9.8, 2.8, 3.1, 3], [1.6, 11.6, 3.6, 1.6, 1.3]], fore: { x: 3.8, at: [3.8, 9], top: [3.7, 6.2], r: [2, 1.3], p: 2.7, q: 2.6, w: [2.4, 2, 1.4], s: 1.8, h: 1, n: 2 }, hind: { x: -5.4, at: [-4.6, 9.4], top: [-3.8, 6.8], r: [2.6, 1.6], p: 3.2, q: 2.9, w: [2.6, 2, 1.4], s: 1.8, h: 1, n: 2 },
      neck: { at: [4.6, 10.6], r: [2.8, 1.8], thin: 0.7, arch: 0.4 }, poll: [7.6, 14.4], low: [8.2, 5.8], down: [7.4, 8.8], rest: [8.4, 3.6], mid: 9.4, top: 12.8, belly: 6.2, front: 7, rear: -7.4, stride: { walk: 12, run: 30 }, lift: 2.2, reach: [1.4, -1.6], deep: 0.36, hoof: 'I5k', tail: 'stub', mane: '' },
    pig: { body: [[-0.6, 8.6, 8.4, 4.9, 4.7], [4.6, 8.4, 4.1, 4.5, 4.4], [-6, 8.7, 4, 4.7, 4.4]], fore: { x: 4.6, at: [4.6, 7.6], top: [4.6, 4.8], r: [2.6, 1.7], p: 1.8, q: 1.7, w: [2.8, 2.4, 2], s: 2.6, h: 1, n: 2 }, hind: { x: -6.4, at: [-6, 8], top: [-5.4, 5.2], r: [3.3, 2], p: 2.2, q: 2, w: [3, 2.4, 2], s: 2.6, h: 1, n: 2 },
      neck: { at: [6, 9.2], r: [4.4, 3.8], thin: 0.8, arch: 0 }, poll: [9, 9.8], low: [9.4, 6.4], down: [9, 6.4], rest: [9.2, 4.4], mid: 8.4, top: 13.4, belly: 3.9, front: 8.8, rear: -10, stride: { walk: 10, run: 22 }, lift: 1.4, reach: [0.8, 0], deep: 0.36, hoof: 'I5k', tail: 'curl', mane: '' },
    boar: { body: [[-1.6, 9.2, 7.6, 4.2, 4.6], [3.8, 10, 4.7, 4.4, 5.9], [-6.4, 8.8, 3.6, 3.9, 4.1]], fore: { x: 4.2, at: [4.2, 8.6], top: [4.2, 5.4], r: [2.8, 1.6], p: 2.2, q: 2.1, w: [2.8, 2, 2], s: 2.3, h: 1, n: 2 }, hind: { x: -6.8, at: [-6.4, 8.4], top: [-5.6, 5.6], r: [3.1, 1.8], p: 2.5, q: 2.3, w: [2.8, 2, 2], s: 2.3, h: 1, n: 2 },
      neck: { at: [5.6, 10.6], r: [5.2, 4.2], thin: 0.74, arch: 0 }, poll: [8.8, 9.6], low: [9, 6.6], down: [8.8, 6.8], rest: [9, 5], mid: 9, top: 15.4, belly: 4.6, front: 8.4, rear: -9.8, stride: { walk: 12, run: 30 }, lift: 1.8, reach: [1, -0.4], deep: 0.36, hoof: 'I5k', tail: 'whip', mane: 'bristle' },
    deer: { body: [[-0.8, 13.4, 7, 3.3, 3.4], [4.2, 13.6, 3.4, 3.2, 4.2], [-5.4, 14, 3.4, 3.4, 3.6], [1.6, 16, 3.6, 1.6, 1.4]], fore: { x: 4.4, at: [4.4, 13], top: [4.2, 9.4], r: [2.5, 1.5], p: 4, q: 3.8, w: [2.6, 2, 1.4], s: 1.9, h: 1, n: 2 }, hind: { x: -6.4, at: [-5.6, 13.8], top: [-4.6, 10.2], r: [3.2, 2], p: 4.8, q: 4.4, w: [3, 2, 1.4], s: 1.9, h: 1, n: 2 },
      neck: { at: [5, 15], r: [3.3, 1.8], thin: 0.7, arch: 0.5 }, poll: [8.6, 21.4], low: [9.8, 6.4], down: [8, 12.6], rest: [9, 4.4], mid: 13.4, top: 17.6, belly: 9.8, front: 7.6, rear: -8.8, stride: { walk: 17, run: 48 }, lift: 3, reach: [1.4, -1.6], deep: 0.36, hoof: 'I5k', tail: 'stub', mane: '' },
    dog: { body: [[-0.6, 6.8, 5, 2.6, 2.7], [2.9, 7, 2.7, 2.6, 3.1], [-3.9, 7.1, 2.4, 2.5, 2.6]], fore: { x: 3, at: [3, 6.6], top: [2.9, 4.4], r: [1.9, 1.2], p: 1.8, q: 1.7, w: [2, 2, 1.4], s: 1.4, h: 1, n: 2, paw: 1 }, hind: { x: -4.7, at: [-4, 7], top: [-3.4, 5], r: [2.2, 1.4], p: 2.3, q: 2, w: [2.4, 2, 1.4], s: 1.4, h: 1, n: 2, paw: 1 },
      neck: { at: [3.8, 8.2], r: [2.7, 2.3], thin: 0.8, arch: 0.2 }, poll: [5.8, 10.2], low: [7.4, 5], down: [6.6, 7.6], rest: [7.4, 2.8], mid: 6.8, top: 9.7, belly: 4, front: 5.6, rear: -6.2, stride: { walk: 10, run: 28 }, lift: 1.8, reach: [1, -1.2], deep: 0.36, hoof: '', tail: 'bush', mane: '' },
    rabbit: { body: [[-1.3, 3.5, 2.9, 2.2, 2.8, 0.16], [1.4, 3.3, 2.1, 1.8, 2.1], [-2.2, 3, 2.2, 2.1, 2.6]], fore: { x: 2.2, at: [1.7, 3], top: [1.8, 2], r: [1.1, 0.8], p: 0.8, q: 0.8, w: [1.4, 1.4, 1.4], s: 0.8, h: 1, n: 2, paw: 1 }, hind: { x: -1.6, at: [-1.9, 3.2], top: [-1.4, 2.2], r: [2, 1.4], p: 1, q: 1, w: [2, 1.6, 1.4], s: 1.1, h: 1, n: 3, paw: 1 },
      neck: { at: [1.9, 4.2], r: [1.8, 1.7], thin: 0.86, arch: 0 }, poll: [3, 5.4], low: [4.2, 3.2], down: [3, 4], rest: [3, 3.2], mid: 3.2, top: 6.2, belly: 1.2, front: 3.4, rear: -4.4, stride: { walk: 12, run: 24 }, lift: 1, reach: [0.8, -0.4], deep: 0.36, hoof: '', tail: 'puff', mane: '' },
    wolf: { body: [[-1, 9.2, 6.6, 3, 3], [3.8, 9.2, 3.6, 3.2, 3.9], [-5.2, 9.5, 3, 3, 3.1]], fore: { x: 3.8, at: [3.8, 8.8], top: [3.7, 6], r: [2.4, 1.4], p: 2.6, q: 2.4, w: [2.6, 2, 1.6], s: 1.8, h: 1, n: 3, paw: 1 }, hind: { x: -6.2, at: [-5.4, 9.2], top: [-4.6, 6.6], r: [2.8, 1.8], p: 3.2, q: 2.8, w: [3, 2, 2], s: 1.8, h: 1, n: 3, paw: 1 },
      neck: { at: [4.6, 10.6], r: [4, 3.2], thin: 0.76, arch: 0 }, poll: [8, 12.8], low: [9, 6.4], down: [8.4, 8.4], rest: [9, 3.4], mid: 9.2, top: 12.8, belly: 5.6, front: 7.2, rear: -8.2, stride: { walk: 14, run: 40 }, lift: 2.2, reach: [1.4, -1.8], deep: 0.36, hoof: '', tail: 'bush', mane: '' }
  };

  /* ================================================================ how they move
     A movement gives, for picture f: pitch (how much the front is lifted), up (how high the back rides), flex (-1 gathered to 1 stretched), feet [[forward, up, how the toe hangs], ...] in the order near fore, far fore, near hind, far hind,
     head [forward, up], low (0 held up, 1 at the grass), us (it looks at us), eyes, ear (degrees), jaw, tail (-1 to 1), wind (0 to 1: how much hair flies), breath, lie. */
  const cosy = t => 0.5 - 0.5 * Math.cos(clamp(t, 0, 1) * Math.PI), wave = (f, n, at) => Math.sin(TAU * (f / n + (at || 0)));
  /* One foot through one stride. On the ground it goes back under the body as fast as the body goes on, so it stays where it is. */
  function foot(p, duty, A, lift) {
    p = ((p % 1) + 1) % 1; if (p < duty) { const t = p / duty; return [A * (1 - 2 * t), 0, t > 0.86 ? 0.7 : 0]; }
    const t = (p - duty) / (1 - duty); return [-A + 2 * A * cosy(t), lift * Math.pow(Math.sin(Math.PI * clamp(t * 0.92 + 0.08, 0, 1)), 0.8), t < 0.45 ? 1.4 : t < 0.8 ? 0.7 : -0.4];
  }
  const GAIT = { walk: { at: [0.25, 0.75, 0, 0.5], duty: 0.625 }, trot: { at: [0, 0.5, 0.5, 0], duty: 0.42 }, gallop: { at: [0.56, 0.42, 0.12, 0], duty: 0.28 }, hop: { at: [0.52, 0.46, 0.04, 0], duty: 0.34 } }, going = (g, ph, stride, lift, hind) => GAIT[g].at.map((a, i) => foot(ph - a, GAIT[g].duty, stride * GAIT[g].duty / 2, lift * (i > 1 ? hind || 1 : 1)));
  const MOVES = {
    stand: { n: 8 }, walk: { n: 8, by: 'feet' }, trot: { n: 8, by: 'feet' }, canter: { n: 8, by: 'feet' }, run: { n: 8, by: 'feet' }, graze: { n: 8 }, drink: { n: 6 }, lie: { n: 5 }, sleep: { n: 3 }, play: { n: 8 }, sit: { n: 6 }, howl: { n: 4 }, crow: { n: 6 }, flap: { n: 8 }, swim: { n: 8 }, dive: { n: 6 }, fly: { n: 6 }
  };
  const DO = {
    stand(J, f, S) { J.feet = [[-0.2, 0, 0], [1.7, 0, 0], [-0.7, 0, 0], [1.6, 0, 0]].map(q => [q[0] * Math.max(0.6, S.size), 0, 0]); if (f === 1) J.breath = 1; if (f === 2 || f === 6) J.ear = 34; if (f === 3) J.tail = 0.8; if (f === 4) J.tail = -0.8; if (f === 5 || f === 6) J.us = 1; if (f === 7) { J.head = [0.4, -1]; J.eyes = 0; } },
    walk(J, f, S) { const ph = f / 8; if (S.k === 'rabbit') { hop(J, f, S, S.stride.walk, 1.8); return; } J.feet = going('walk', ph, S.stride.walk, S.lift); J.up = [0, 0.3, 0.8, 0.5][f & 3] * S.size; J.head = [0.6 * wave(f, 4, 0.1), 0.8 * wave(f, 4, 0.35)]; J.tail = 0.7 * wave(f, 8); J.sway = wave(f, 8, 0.1); },
    trot(J, f, S) { const ph = f / 8; if (S.k === 'rabbit') { hop(J, f, S, S.stride.walk, 1.8); return; } J.feet = going('trot', ph, S.stride.trot, S.lift * 1.3); J.up = [0, 0, 1, 1.7][f & 3] * Math.max(0.5, S.size); J.head = [0.4, 0.5 * wave(f, 4)]; J.tail = wave(f, 4); J.wind = 0.4; J.sway = 0.5 * wave(f, 8, 0.1); },
    /* The run of somebody who is not in a hurry, and the run of somebody who is. */
    canter(J, f, S) { if (S.k === 'rabbit') { DO.run(J, f, S); return; } gallop(J, f, S, 0.56); }, run(J, f, S) { if (S.k === 'rabbit') { hop(J, f, S, S.stride.run, 2.8); J.wind = 1; J.flex *= 1.6; return; } gallop(J, f, S, 1); },
    graze(J, f, S) {
      const k = S.stride.walk / 20; J.low = 1; J.feet[0] = [2.2 * k, 0, 0]; J.feet[1] = [-1.8 * k, 0, 0]; J.feet[3] = [1.6 * k, 0, 0]; if (f === 1) { J.jaw = 1; J.head = [0, 0]; } if (f === 2) J.head = [1, 0.6]; if (f === 3) J.ear = 34; if (f === 4) J.tail = 0.9; if (f === 5) J.tail = -0.9; if (f > 5) { J.low = 0.42; J.jaw = f === 7 ? 1 : 0; }
    },
    /* The mouth in the water, both forelegs a little ahead; now and then the head comes up, and the last drops fall. */
    drink(J, f, S) { const k = S.stride.walk / 20; J.low = f > 3 ? 0.42 : 1; J.head = f > 3 ? [0, 0] : [1.2 * k, f === 1 ? -0.2 : -0.7]; J.feet = [[2.6 * k, 0, 0], [1.4 * k, 0, 0], [0, 0, 0], [1.6 * k, 0, 0]]; J.jaw = f === 1 || f === 4 ? 1 : 0; if (f === 2) J.ear = 34; if (f === 3) J.tail = 0.9; },
    lie(J, f) { J.lie = 1; if (f === 1) J.breath = 1; if (f === 2) J.ear = 34; if (f === 3) J.jaw = 1; if (f === 4) J.us = 1; },
    sleep(J, f) { J.lie = 1; J.sleep = 1; J.eyes = 0; if (f === 1) J.breath = 1; if (f === 2) J.ear = 26; },
    /* The young: down in front, up with all four feet, a kick in the air, and down again. */
    play(J, f, S) { const k = S.size, up = [0, -0.6, 2.4, 4.6, 4.8, 2.6, -0.4, 0][f]; J.up = up * k; J.pitch = [0, -0.16, 0.16, 0.06, -0.14, -0.2, 0.05, 0][f]; J.wind = up > 1 ? 0.8 : 0; J.tail = wave(f, 4); J.eyes = 1; J.ear = f > 1 && f < 6 ? -20 : 0; if (up > 0) J.feet = [[1.4 * k, up * 0.8 * k, 0.7], [0.4 * k, up * 0.9 * k, 0.7], [(f === 4 || f === 5 ? -4.4 : -1.4) * k, (f === 4 || f === 5 ? up + 1.4 : up * 0.8) * k, 1.4], [(f === 4 || f === 5 ? -3.4 : -0.6) * k, (f === 4 || f === 5 ? up + 1 : up * 0.8) * k, 1.4]]; },
    sit(J, f, S) { J.sit = 1; if (S.k === 'rabbit') J.beg = 1; if (f === 1) J.breath = 1; if (f === 2) J.ear = 30; if (f === 3) J.tail = 1; if (f === 4) J.tail = -1; if (f === 5) J.us = 1; },
    howl(J, f, S) { J.howl = 1; J.sit = 1; J.head = [[0, 0], [0.4, 0.6], [0.4, 1], [0.4, 0.6]][f]; J.eyes = 0; J.jaw = f ? 1 : 0; J.breath = f ? 1 : 0; }
  };
  function gallop(J, f, S, k) {
    const ph = f / 8, z = S.size, w = (0.5 + 0.5 * k) * z; J.feet = going('gallop', ph, S.stride.run * k, S.lift * (0.7 + 1.2 * k), 0.9); J.pitch = (0.04 + 0.07 * k) * Math.cos(TAU * (ph - 0.14)); J.up = (1 + 1.3 * Math.cos(TAU * (ph - 0.9))) * w; J.flex = -1.3 * w * Math.cos(TAU * (ph - 0.9));
    J.head = [S.reach[0] * k + Math.cos(TAU * (ph - 0.6)) * w, S.reach[1] * k + 1.2 * Math.cos(TAU * (ph - 0.14)) * w]; J.wind = k; J.tail = 0.6 * wave(f, 8); J.ear = -26 * k;
  }
  /* A rabbit goes with both hind feet at once: off the ground, stretched, down on its front paws, and the hind ones come past them. */
  function hop(J, f, S, stride, high) { const ph = f / 8; J.feet = going('hop', ph, stride, S.lift * high * 0.8, 1); J.up = high * Math.max(0, Math.cos(TAU * (ph - 0.42))) + 0.2; J.pitch = 0.2 * Math.cos(TAU * (ph - 0.2)); J.flex = -0.9 * Math.cos(TAU * (ph - 0.9)); J.head = [0.4, 0.3 * Math.cos(TAU * (ph - 0.2))]; J.ear = -26 * Math.max(0, Math.cos(TAU * (ph - 0.45))); }
  function pose(S, o) { const J = { pitch: 0, up: 0, flex: 0, feet: [0, 0, 0, 0].map(() => [0, 0, 0]), head: [0, 0], low: 0, us: 0, eyes: 1, ear: 0, jaw: 0, tail: 0, wind: 0, breath: 0, sway: 0, lie: 0, sit: 0, sleep: 0 }, how = DO[o.pose] ? o.pose : 'stand'; DO[how](J, (o.frame | 0) % MOVES[how].n, S); if (o.sleep) { J.eyes = 0; } if (o.ridden && J.us) J.us = 0; return J; }

  /* ================================================================ tails, manes, ears, horns */
  const TAILS = {
    /* Long hair that falls, swings, and flies behind when they run. */
    hair: { draw(P, S, J, at, move, view) {
      const z = S.size, d = move(S.rear + 0.4 * z, 0, S.top - 1.2 * z), w = J.wind, sw = J.tail, t = S.m; let p;
      if (J.lie) p = [[d[0], d[2], 2], [d[0] - 2.4 * z, d[2] - 3 * z, 3], [d[0] - 2.6 * z, 1.4, 4], [d[0] - 0.4 * z + sw, 0.6, 2]]; else p = [[d[0], d[2], 2], [d[0] - (1.9 + w * 1.6) * z, d[2] - (1.4 - w * 1.4) * z, 4 * z], [d[0] - (2.5 + w * 4) * z + sw * 0.7, d[2] - (6.4 - w * 4.2) * z, 4 * z], [d[0] - (1.8 + w * 6.4) * z + sw * 1.5, d[2] - (12 - w * 7) * z, 1]];
      bone(P, view > 1 ? p.map(q => [...at([q[0], 0, q[1]]), q[2]]) : p.map((q, i) => { const a = at([d[0], 0, q[1]]); return [a[0] + sw * i * 0.9 + (view ? 0 : 4), a[1], q[2]]; }), (j, x, y) => j === 0 ? t[1] : j === 2 ? t[4] : (x + (y >> 2)) % 3 === 0 ? t[3] : t[2]);
    } },
    /* A thin tail with a tuft at its end. */
    cow: { draw(P, S, J, at, move, view) { thin(P, S, J, at, move, view, S.top - 0.8, 10 * S.size, S.coat, S.kind === 'aurochs' || S.dark ? RAMP.black : S.m === S.r ? darker(S.r) : S.m); } },
    tuft: { draw(P, S, J, at, move, view) { thin(P, S, J, at, move, view, S.top - 1, 8.6 * S.size, S.coat, S.m); } },
    whip: { draw(P, S, J, at, move, view) { thin(P, S, J, at, move, view, S.belly + (S.top - S.belly) * 0.62, 5 * S.size, S.coat, RAMP.black); } },
    /* Thick fur: hanging, or up when there is something to be glad about. */
    bush: { solids(S, J, move, l, o, view) {
      const z = S.size, d = move(S.rear + 0.8 * z, 0, S.top - 1.6 * z), dog = S.k === 'dog', w = J.tail, t = o.wag ? w : w * 0.5, fur = S.coat, tip = S.under || (/^ww/.test(S.m) ? S.m : null), up = dog && !J.lie && !J.wind; let p;
      if (J.lie) p = [[d[0], d[2], 1.4], [d[0] - 2.4 * z, 1.8 * z, 1.7], [d[0] - 1 * z + t, 1.2 * z, 1.5], [d[0] + 1.6 * z + t, 1, 1]];
      else if (J.sit) p = [[d[0], 2, 1.4], [d[0] - 2.4 * z, 1.4, 1.6], [d[0] - 5 * z, 1.6 + t, 1.4], [d[0] - 6.6 * z, 2.4 + t * 1.6, 0.9]];
      else if (up) p = [[d[0], d[2], 1.2], [d[0] - 1.8 * z - t * 0.4, d[2] + 1.6 * z, 1.4], [d[0] - 1.6 * z - t * 1.2, d[2] + 3.8 * z, 1.4], [d[0] - 0.2 * z - t * 1.8, d[2] + 5.4 * z, 0.9]];
      else p = [[d[0], d[2], 1.4 * z], [d[0] - 2 * z, d[2] - (1.6 - J.wind * 1.4) * z, 1.7 * z], [d[0] - (2.8 + J.wind * 2.4) * z + t * 0.4, d[2] - (4.4 - J.wind * 3.2) * z, 1.6 * z], [d[0] - (2.6 + J.wind * 4.4) * z + t, d[2] - (7 - J.wind * 5) * z, 0.8]];
      for (let i = 0; i < 3; i++) chain([p[i][0], view < 2 ? w * i * 0.9 : 0, p[i][1]], [p[i + 1][0], view < 2 ? w * (i + 1) * 0.9 : 0, p[i + 1][1]], p[i][2], p[i + 1][2], { m: tip && i === 2 ? tip : S.k === 'wolf' && i ? darker(fur) : fur }).forEach(q => l.push(q));
    } },
    stub: { draw(P, S, J, at, move, view) {
      const d = move(S.rear + 0.4, 0, S.top - 1.4 * S.size), a = at(d), m = view === 2 ? 1 : -1, r = S.coat, deer = S.k === 'deer', x = Math.round(a[0]), y = Math.round(a[1]), up = J.wind > 0.5 || J.tail > 0.5; if (view === 0) return;
      if (view === 1) { const k = J.tail > 0.3 ? 1 : J.tail < -0.3 ? -1 : 0; for (let j = 0; j < 4; j++) P.set(x + (j > 1 ? k : 0), y + j - (up ? 3 : 0), j > 2 ? 'w' : r[2]).set(x + 1 + (j > 1 ? k : 0), y + j - (up ? 3 : 0), deer ? 'w' : r[3]); return; }
      const l = up ? [[0, 0, 1], [1, -1, 1], [1, -2, 1], [2, -2, 0], [1, 0, 2], [2, -1, 2], [2, -3, 1]] : [[0, 0, 1], [1, 0, 1], [1, 1, 2], [2, 1, 1], [2, 2, 2], [1, 2, 3]]; l.forEach(q => P.set(x + q[0] * m, y + q[1], deer && q[2] > 1 ? 'w' : r[Math.min(4, q[2] + 1)]));
    } },
    puff: { solids(S, J, move, l) { const d = move(S.rear - 0.1, 0, S.belly + (S.top - S.belly) * 0.5); l.push({ f: d[0], s: 0, u: d[2], a: 1.5, m: 'www12' }); } },
    wool: { solids(S, J, move, l) { const d = move(S.rear + 0.2, 0, S.top - 2.6 * S.size), w = S.fleece || S.coat; l.push({ f: d[0] - 0.8, s: J.tail * 0.6, u: d[2] - 0.8, a: 1.6, m: w }, { f: d[0] - 1.2, s: J.tail, u: d[2] - 2.4, a: 1.4, m: w }); } },
    curl: { draw(P, S, J, at, move, view) { const a = at(move(S.rear + 0.2, 0, S.top - 3 * S.size)), x = Math.round(a[0]), y = Math.round(a[1]), m = view === 3 ? -1 : 1, r = S.coat, l = J.tail > 0.5 ? [[0, 0], [1, 0], [2, -1], [2, -2], [1, -2]] : J.tail < -0.5 ? [[0, 0], [1, 1], [2, 0], [2, -1], [1, -1]] : [[0, 0], [1, 0], [2, 0], [2, -1], [1, -2]]; if (view === 0) return; l.forEach((q, i) => P.set(x + q[0] * m - (view === 1 ? 1 : 0), y + q[1], r[i === 0 ? 3 : i < 3 ? 2 : 1])); } }
  };
  function thin(P, S, J, at, move, view, from, long, r, t) {
    if (view === 0) return; const z = S.size, d = move(S.rear + 0.6 * z, 0, from), w = J.wind, sw = J.tail, end = Math.max(1.5, d[2] - long * (1 - w * 0.5)), k = view > 1 ? 1 : 0, p = [[d[0], d[2]], [d[0] - 1.1 * z - w * 2, d[2] - 1.2 * z + w], [d[0] - 1.3 * z - w * 3.4 + sw * 0.8, lerp(d[2], end, 0.6)], [d[0] - 1.1 * z - w * 4.6 + sw * 2.2, end]].map((q, i) => { const a = at([k ? q[0] : d[0], 0, q[1]]); return k ? a : [a[0] + sw * i * 1.1, a[1]]; });
    for (let i = 0; i < 3; i++) P.line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r[i ? 3 : 2]); const x = p[3][0], y = p[3][1]; bone(P, [[x, y - 1, 1], [x + (k ? 0 : sw * 0.4), y + 1, 2], [x + (k ? sw * 0.4 : sw), y + 3 * z, 1]], [t[1], t[2], t[3]]);
  }
  const MANES = {
    /* Strands along the crest that fall to this side; they fly when it runs. */
    long(P, S, J, at, curve, thick, view) {
      const m = view === 2 ? -1 : 1, w = J.wind > 0.6 ? 1 : J.wind * 0.3, t = S.m, z = S.size, brush = S.bred === 0 || S.young, n = Math.round(15 * z) + 1; if (brush) { MANES.brush(P, S, J, at, curve, thick, view); return; }
      for (let i = 0; i <= n; i++) { const k = 1 - i / n * 0.98, c = curve(k), a = curve(Math.min(1, k + 0.02)), b = curve(Math.max(0, k - 0.02)), dx = a[0] - b[0], dy = a[2] - b[2], d = Math.hypot(dx, dy) || 1, R = thick(k) + 0.5, p = at([c[0] - dy / d * R, 0, c[2] + dx / d * R]), l = ((i > n - 3 ? 4 : 5) + [0, 2, 1, 3][i & 3] * 0.6) * (0.4 + 0.6 * z); for (let j = 0; j < l; j++) P.set(p[0] - m * (0.2 * j + w * j * 0.8), p[1] + j * (1 - w * 1.06) - w * (i & 1), j === 0 ? t[0] : j === 1 ? t[1] : i % 3 === 2 ? t[3] : j > l - 1.6 ? t[3] : t[2]); }
    },
    /* Short hair that stands up. */
    brush(P, S, J, at, curve, thick) { const t = S.m, n = 18, h = S.young ? 1 : 2; for (let i = 0; i <= n; i++) { const k = 1 - i / n * 0.96, c = curve(k), a = curve(Math.min(1, k + 0.02)), b = curve(Math.max(0, k - 0.02)), dx = a[0] - b[0], dy = a[2] - b[2], d = Math.hypot(dx, dy) || 1, R = thick(k); for (let j = 0; j <= h; j++) { const p = at([c[0] - dy / d * (R + j - 0.2), 0, c[2] + dx / d * (R + j - 0.2)]); P.set(p[0], p[1], j === h ? t[1] : j ? t[2] : t[3]); } } },
    bristle(P, S, J, at, curve, thick, view, move) { if (S.young) return; const t = RAMP.black, z = S.size; for (let i = 0; i <= 13; i++) { const f = lerp(8.4, -2.6, i / 13) * z, p = at(move(f, 0, (i < 3 ? 14.4 : i < 9 ? 15.9 - Math.abs(i - 5) * 0.12 : 15.2 - (i - 8) * 0.4) * z)), h = [2, 1, 3, 1, 2, 1][i % 6] - (i > 10 ? 1 : 0); for (let j = 0; j <= h; j++) P.set(p[0] + (j > 1 ? (view === 2 ? 1 : -1) : 0), p[1] - j, j ? t[2] : t[3]); } }
  };
  /* Ears change with the breed: upright in the wild, hanging after many generations. [column, row, degrees, how long, how wide, far] */
  function earOf(S, e, kind, i) {
    const b = S.bred, us = kind === 'us', far = e[5];
    if (S.k === 'dog' && !S.young) { if (b === 0) return us ? e : [e[0], e[1], far ? 74 : 86, 3, 2.4, far]; if (b === 1) return us ? [e[0], e[1], i ? 40 : 140, 2.4, 2.4] : [e[0] + 0.4, e[1], far ? 66 : 60, 2.4, 2.4, far]; return us ? [e[0] + (i ? 0.4 : -0.4), e[1] + 0.6, i ? -76 : 256, 4, 2.6] : far ? [e[0], e[1], 30, 1, 1, 1] : [e[0] + 1, e[1] + 0.4, -72, 4.4, 3]; }
    if (S.k === 'pig' && b === 2 && !S.young) return us ? [e[0], e[1] + 0.4, i ? -40 : 220, 4, 3.4] : [e[0] + 1.4, e[1] + 0.2, far ? 196 : 206, 4, 2.6, far];
    if (S.k === 'goat' && b === 2 && !S.young) return us ? [e[0], e[1], i ? -66 : 246, 5, 2.2] : [e[0], e[1], -70, far ? 3 : 5, 2.2, far];
    if (S.k === 'sheep' && b === 2 && !S.young) return us ? e : [e[0], e[1], e[2] - 20, e[3], e[4], far]; return e;
  }
  function hornsOf(S, o) {
    const k = S.k, m = S.male, b = S.bred; if (k === 'deer') return o.sex === 'm' && !o.shed ? ANTLER : null; if (k === 'cow') return b === 2 && (S.v & 1) ? null : HORNS.cow[b]; if (k === 'goat') return HORNS.goat[m ? b : Math.min(2, b + 1)]; if (k === 'sheep') return m ? HORNS.sheep[b] : b === 0 ? HORNS.cow[2] : null; return null;
  }
  /* ================================================================ what people put on them. o.tack: 'saddle blanket bags collar bell' */
  const LEATHER = 'JtWVa', CLOTH = 'Ssrqp', GOLD = 'Xxvut', wears = (o, w) => !!o.tack && o.tack.indexOf(w) >= 0;
  const GEAR = {
    /* a cloth on the back with a golden hem, a girth, the straps that pull */
    trunk(S, o, f, u, F, U, t) {
      if (!o.tack || !S.seat) return null; const z = S.size, d = f - S.seat[0], w = wears(o, 'saddle') ? 3.6 : 4.4;
      if (wears(o, 'saddle') || wears(o, 'blanket')) { if (d > -w * z && d < (w - 0.6) * z && U > 0.4) return (U < 0.5 || d < -(w - 1) * z ? GOLD : CLOTH)[t]; if (d > 0.4 * z && d < 1.4 * z && wears(o, 'saddle')) return LEATHER[Math.min(4, t + 1)]; }
      if (wears(o, 'bags') && d > -1.4 * z && d < 0.2 * z) return LEATHER[Math.min(4, t + 1)];
      if (wears(o, 'collar')) { const h = (U - 0.46) * (S.top - S.belly); if (h > -0.5 && h < 0.55 && F < 0.92) return LEATHER[Math.min(4, t + 1)]; if (Math.abs(d + 1.6 * z) < 0.55 && U > 0.46) return LEATHER[t]; if (Math.abs(f - S.rear - 3 * z) < 0.55 && U > 0.46) return LEATHER[t]; } return null;
    },
    /* a padded collar around the lower end of the neck, or the strap of a bell */
    neck(S, o, n, v, t) { if (wears(o, 'collar') && n > 0.08 && n < 0.34) return (n > 0.26 ? GOLD : LEATHER)[t]; if (wears(o, 'bell') && n > 0.42 && n < 0.56) return LEATHER[t]; return null; },
    solids(S, o, solid) {
      if (!o.tack || !S.seat) return; const z = S.size, [f, u] = S.seat, w = S.ribs[0].b;
      if (wears(o, 'saddle')) { solid(f, 0, u + 0.3, 3.2 * z, 3 * z, 1.3 * z, 0, { m: LEATHER }); solid(f + 2.6 * z, 0, u + 1.4 * z, 1 * z, 1.4, 1.5 * z, 0.2, { m: LEATHER }); solid(f - 3 * z, 0, u + 1.5 * z, 1 * z, 2.2, 1.6 * z, -0.2, { m: LEATHER }); }
      if (wears(o, 'bags')) { [1, -1].forEach(s => { solid(f - 0.8 * z, s * (w + 0.9), u - 4.2 * z, 3.7 * z, 1.9, 3.3 * z, 0, { m: 'wEedc' }); solid(f - 0.8 * z, s * (w + 1.5), u - 2.4 * z, 3.4 * z, 1.7, 1.2 * z, 0, { m: 'Eedcb' }); }); solid(f - 0.8 * z, 0, u + 1.1, 2.4 * z, 3.4, 1.5 * z, 0, { m: CLOTH }); solid(f - 0.8 * z, 0, u + 1.1, 0.6, 3.6, 1.7 * z, 0, { m: GOLD }); }
    },
    /* the stirrup hangs from the saddle as long as nobody has a foot in it */
    side(P, S, o, at, move, view) { if (!wears(o, 'saddle') || o.ridden || view < 2) return; const z = S.size, w = S.ribs[0].b, a = at(move(S.seat[0] + 0.6 * z, w, S.seat[1] - 1)), b = at(move(S.seat[0] + 0.6 * z, w, S.seat[1] - 7 * z)); P.line(a[0], a[1], b[0], b[1], 'V'); P.set(b[0] - 1, b[1] + 1, '2').set(b[0] + 1, b[1] + 1, '4').set(b[0], b[1] + 2, '3').set(b[0] - 1, b[1] + 2, '3').set(b[0] + 1, b[1] + 2, '4').set(b[0], b[1], '1'); },
    head(P, S, o, at, curve, J, m) { if (!wears(o, 'bell')) return; const c = curve(0.5), a = at([c[0] + 0.6, 0, c[2] - 3.4 * S.size]), x = Math.round(a[0] + J.tail * 0.5), y = Math.round(a[1]); P.set(x, y, 'x').set(x + 1, y, 'v').set(x, y + 1, 'v').set(x + 1, y + 1, 'u').set(x + (J.tail > 0 ? 1 : 0), y + 2, 'V'); }
  };

  /* ================================================================ who it is: size, sex, age, breed and coat */
  /* The young: legs longer, trunk shorter, and a head of their own. */
  const YOUNG = { horse: ['foal', 0.8, 0.62], donkey: ['foal', 0.76, 0.66], cow: ['calf', 0.74, 0.6], sheep: ['lamb', 0.72, 0.6], goat: ['kid', 0.76, 0.6], pig: ['piglet', 0.62, 0.52], boar: ['piglet', 0.62, 0.54], dog: ['puppy', 0.62, 0.66], wolf: ['puppy', 0.56, 0.58], deer: ['kid', 0.76, 0.62] };
  function measured(q, z, legs, trunk) {
    const b = q.belly, up = u => b * legs * z + (u - b) * trunk * z, p = v => [v[0] * trunk * z, up(v[1])], limb = l => Object.assign({}, l, { x: l.x * trunk * z, at: p(l.at), top: p(l.top), r: l.r.map(v => v * trunk * z), p: (up(l.top[1]) - l.h) * l.p / (l.top[1] - l.h), q: (up(l.top[1]) - l.h) * l.q / (l.top[1] - l.h), w: trunk < 0.8 ? l.w.map(v => Math.max(1.6, v * 0.8)) : l.w, s: l.s * lerp(1, trunk, 0.8) * z, n: trunk < 0.8 ? Math.max(2, l.n - 1) : l.n });
    return Object.assign({}, q, { size: z * trunk, body: q.body.map(v => [v[0] * trunk * z, up(v[1]), v[2] * trunk * z, v[3] * trunk * z, v[4] * trunk * z, v[5]]), fore: limb(q.fore), hind: limb(q.hind), neck: Object.assign({}, q.neck, { at: p(q.neck.at), r: q.neck.r.map(v => v * trunk * z), arch: q.neck.arch * trunk }), poll: p(q.poll), low: [q.low[0] * trunk * z, Math.max(3, q.low[1] * lerp(legs, trunk, 0.7)) * z], down: q.down.map(v => v * trunk * z), rest: [q.rest[0] * trunk * z, Math.max(3, q.rest[1] * trunk * z)], mid: up(q.mid), top: up(q.top), belly: b * legs * z, front: q.front * trunk * z, rear: q.rear * trunk * z, seat: q.seat && p(q.seat), stride: { walk: q.stride.walk * legs * z, trot: (q.stride.trot || q.stride.walk * 1.6) * legs * z, run: q.stride.run * legs * z }, lift: q.lift * legs * z, reach: q.reach.map(v => v * trunk * z) });
  }
  const whole = new Map(), WILD = {};
  function being(k, o) {
    const c = o.coat || {}, key = [k, o.young ? 1 : 0, o.sex, o.bred | 0, o.big | 0, c.base, c.spots, c.mane, o.v | 0, o.wool, o.shorn ? 1 : 0, o.milk, o.season === 3 ? 1 : 0].join(); let S = whole.get(key); if (S) return S;
    const wild = k === 'aurochs' ? 'cow' : k, q = KIND[wild] || KIND.dog, y = o.young && YOUNG[wild], male = o.sex === 'm' && !y, bred = clamp(o.bred | 0, 0, 2), size = 1 + 0.06 * (y ? 0 : o.big | 0) + (k === 'aurochs' ? 0.08 : 0) + (male && /cow|aurochs|sheep|goat|deer|boar/.test(k) ? 0.04 : 0);
    S = measured(q, size, y ? y[1] : 1, y ? y[2] : 1); S.k = wild; S.kind = k; S.male = male; S.bred = bred; S.young = !!y; S.face = HEAD[y ? y[0] : wild] || HEAD.dog; S.v = (o.v | 0) & 3; S.ribs = S.body.map(v => ({ f: v[0], u: v[1], a: v[2], b: v[3], c: v[4], t: v[5] || 0 }));
    if (male && /horse|cow|deer|goat|sheep/.test(wild)) S.neck = Object.assign({}, S.neck, { r: [S.neck.r[0] * 1.08, S.neck.r[1] * 1.16] });
    if (male && wild === 'cow') { S.ribs.push({ f: 5.2 * size, u: 20.4 * size, a: 4.6 * size, b: 3.6, c: 3.2 * size, t: 0 }); S.top += 1; } if (wild === 'pig' && bred === 2 && !y) S.ribs.push({ f: -1 * size, u: 7.6 * size, a: 7 * size, b: 5.4 * size, c: 4.4 * size, t: 0 });
    dress(S, k, o, c); if (whole.size > 900) whole.clear(); whole.set(key, S); return S;
  }
  /* What its coat looks like: S.r the coat, S.m the second color, S.paint(tone, F, U, f, s, u) another ramp for a spot on the trunk, S.legs [ramp above, ramp below the knee], S.map the letters of the head. */
  function dress(S, k, o, c) {
    const wild = S.k, l = COATS[k] || COATS[wild], num = (v, i) => typeof v === 'number' ? l[Math.abs(Math.floor(v)) % l.length][i] : v, base = String(num(c.base === undefined ? 0 : c.base, 0)).toLowerCase(), spots = String(num(c.spots === undefined ? (c.base === undefined ? 0 : '') : c.spots, 1) || ''), white = /^(white|snow|cream|silver)$/.test(base), dark = /^(black|dark|smoke)$/.test(base);
    let r = ramp(wild, c.base === undefined ? 0 : c.base), m = c.mane === undefined || c.mane === null || c.mane === '' ? r : ramp(wild, c.mane), pale = white ? r : dark ? 'Eedcb' : 'wUEed', legs = null, head = r, paint = null; const W2 = RAMP.white, n = S.v, second = white ? (m === r || /^ww/.test(m) ? RAMP.brown : m) : W2;
    const map = { e: 'k', E: 'k', g: 'w', n: dark ? 'k' : 'a', m: dark ? 'k' : 'a', i: dark ? 'V' : white || base === 'pink' ? 'S' : '8', w: 'w' }; let y = null, z = null, coat = r;
    if (spots === 'patches') { coat = r; paint = (t, F, U, x, yy) => spotted('patches', n, F, U, x, yy) ? second : null; if (white) { head = second; y = W2; } else y = W2; legs = [null, W2]; if (m === r || (white && /^ww/.test(m))) m = head; }
    if (spots === 'belt') paint = (t, F, U) => spotted('belt', n, F, U) ? second : null; if (spots === 'speckle') paint = (t, F, U) => spotted('speckle', n, F, U) ? (white ? RAMP.dark : m) : null;
    if (spots === 'blaze' || spots === 'face') { y = white ? r : W2; legs = [null, white ? r : W2]; } if (spots === 'star') S.star = 1;
    if (spots === 'dapple') paint = (t, F, U) => F < 0.72 && U > 0.25 && t > 0 && t < 4 && ((Math.round(F * 22) % 3 === 0 && Math.round(U * 9 + (Math.round(F * 7.3) & 1)) % 3 === 0)) ? lighter(r) : null;
    if (wild === 'horse' || wild === 'donkey') {
      const mealy = spots === 'wild'; if (mealy) { z = wild === 'donkey' || !dark ? 'wUE' : null; paint = (t, F, U, x, yy, s) => U < 0.16 ? pale : wild === 'donkey' && F > 0.68 && F < 0.76 && U > 0.5 ? m : null; legs = wild === 'horse' ? [null, darker(m)] : [null, null]; S.bars = wild === 'donkey' ? m : null; }
      else if (!legs && !white && /^(4|d|c)/.test(m) && m !== r && /brown|bay|tan|dun|dark/.test(base)) legs = [null, RAMP.black]; if (!z) z = white ? '12Z' : dark ? '5Ik' : r[2] + r[3] + r[4]; if (wild === 'donkey') z = 'wUY';
    }
    if (wild === 'cow') { if (spots === 'wild') { z = 'EeS'; if (S.male) { r = coat = ramp(wild, dark || base === 'brown' ? 'black' : c.base); head = r; } const eel = S.male ? 'Eedcb' : lighter(r); paint = (t, F, U) => U > 0.97 && F < 0.9 ? eel : null; } else z = dark || (white && head !== r) ? '54I' : 'S8W'; if (spots === 'face') { head = W2; y = W2; paint = (t, F, U) => U < 0.14 || (F > 0.98 && U < 0.5) ? W2 : null; } }
    if (wild === 'sheep') {
      const f = spots === 'face' ? RAMP.black : spots === 'wild' ? r : white ? 'wwUYZ' : r; head = f; legs = [f, f]; S.fleece = spots === 'wild' && !(o.wool > 0 && S.bred > 0) || o.shorn || S.young ? null : r; if (S.fleece === null && o.shorn && spots !== 'wild') coat = white ? 'w6S8b' : lighter(r); z = f === RAMP.black ? '5Ik' : white ? '6S8' : 'wUY';
      if (spots === 'wild') { paint = (t, F, U) => U < 0.2 ? pale : F > 0.34 && F < 0.6 && U > 0.42 && U < 0.92 && S.male ? 'w12ZZ' : U > 0.96 ? m : null; legs = [null, pale]; } if (spots === 'patches') { head = second; S.fleece = o.shorn ? null : r; legs = [second, second]; y = null; }
    }
    if (wild === 'goat') { z = white ? 'wS8' : r[1] + r[2] + r[3]; if (spots === 'wild') { paint = (t, F, U) => U < 0.12 ? pale : F > 0.72 && F < 0.82 && U > 0.44 ? darker(r) : U > 0.96 ? m : U < 0.2 && F > 0.2 && F < 0.8 ? darker(r) : null; legs = [null, 'edcba']; S.beard = m; z = 'EeS'; } }
    if (wild === 'pig') { const pink = base === 'pink' || white; z = pink ? 'CCC' : dark ? '98W' : r[2] + r[3] + r[3]; map.n = pink ? 'p' : 'k'; map.m = pink ? 'q' : map.m; }
    if (wild === 'boar' || (wild === 'pig' && spots === 'wild')) { z = '890'; map.n = 'k'; paint = S.young ? (t, F, U) => U > 0.28 && ((U * 7) | 0) % 2 === 1 ? 'Eedcb' : null : (t, F, U, x, yy) => hash(Math.round(x * 1.1), Math.round(yy * 0.45), 9) < 0.2 && t < 4 ? darker(r) : hash(Math.round(x * 1.1), Math.round(yy * 0.45), 11) < 0.12 && t > 0 ? lighter(r) : null; legs = [null, 'cbbak']; if (!S.young && /^[cd]/.test(r)) head = 'edcba'; }
    if (wild === 'deer') { const winter = o.season === 3; if (winter) r = coat = head = 'Zdcba'; paint = (t, F, U, x, yy, s) => U < 0.2 ? pale : F < 0.1 && U > 0.3 && U < 0.9 ? W2 : !winter && F > 0.12 && F < 0.8 && U > 0.5 && U < 0.96 && ((Math.round(F * 16.4) + (Math.round(U * 8) >> 1)) % 4 === 0 && Math.round(U * 8) % 2 === 0) ? 'wwEEe' : null; z = 'wUE'; map.n = 'k'; legs = [null, r]; }
    if (wild === 'rabbit') { const winter = o.season === 3; if (winter) { r = coat = head = RAMP.snow; pale = r; map.i = 'S'; S.ears = 'ww123'; } y = pale; z = pale; map.n = winter ? 'C' : 'W'; legs = [null, r]; S.under = pale; paint = (t, F, U, f, u) => U < 0.2 ? pale : null; map.g = winter ? r[2] : 'w'; }
    if (wild === 'wolf') { const back = darker(r); paint = (t, F, U) => U < 0.3 ? pale : U > 0.72 ? back : null; pale = white ? r : 'ww12Z'; y = pale; z = pale.slice(0, 3); legs = [null, pale]; map.g = 'v'; map.E = 'k'; map.m = 'k'; S.under = pale; if (S.young) map.g = 'w'; } if (wild === 'boar') map.g = r[0]; S.night = map.e === '2'; if (S.young) { map.g = 'w'; map.e = 'k'; }
    if (wild === 'dog') { const points = spots === 'mask' ? (m === r || /^4/.test(m) ? RAMP.tan : m) : null; if (spots === 'wild') { paint = (t, F, U) => U < 0.24 ? pale : U > 0.8 ? darker(r) : null; y = pale; legs = [null, pale]; S.under = pale; } if (points) { paint = (t, F, U) => U < 0.3 || F > 0.94 && U < 0.6 ? points : null; y = points; z = points.slice(0, 3); legs = [points, points]; S.under = points; } if (!y) y = r; if (!z) z = (spots === 'blaze' || spots === 'patches' ? W2 : y).slice(0, 3); map.k = 'k'; map.m = 'k'; if (S.bred === 2 && spots === '') S.under = r; }
    if (S.young && !z) z = r[1] + r[2] + r[3]; if (white && !/dog|wolf|goat/.test(wild) && !S.young && !z) z = 'S8Z';
    if (WILD[wild]) { const w = WILD[wild](r, o, map, darker, lighter); if (w.paint) paint = w.paint; if (w.legs) legs = w.legs; if (w.y) y = w.y; if (w.z) z = w.z; if (w.under) S.under = w.under; if (w.head) head = w.head; if (w.m) m = w.m; }          /* js/67-wild-art.js */
    S.r = r; S.coat = coat; S.m = m; S.paint = paint; S.legs = legs || [null, null]; S.headRamp = head; const half = q => q.length === 3 ? q : q.slice(1, 4);
    map.y = y ? half(y) : head[1] + head[2] + head[3]; map.z = z ? half(z) : head[1] + head[2] + head[3]; map.Z = map.Z || map.z[2]; map.M = /horse|donkey/.test(wild) ? half(m) : half(head); map.A = head[1] + head[2] + head[3]; map.B = map.A; S.map = map; S.pale = pale; S.ear = map.i; S.dark = dark; S.white = white; if (/[Ik5]/.test(head[2])) { map.e = '2'; map.g = 'w'; } if (wild === 'boar') map.g = r[0]; S.night = map.e === '2'; if (S.young) { map.g = 'w'; map.e = 'k'; }
  }

  /* ================================================================ putting one together */
  const HORNS = {
    /* seen from the left: paths from the head to the tip, [to the back, down, how thick]; us: the one on the left of the picture when it looks at us */
    cow: [{ side: [[0.4, 0.8, 2.4], [-1.2, -1.4, 2], [-4, -2.4, 2], [-6, -4.6, 1.6], [-6, -7, 1]], us: [[0, 0.8, 2.4], [-3.4, 0, 2], [-5.8, -2.4, 2], [-5.2, -5.8, 1]] }, { side: [[0.4, 0.6, 2], [-0.6, -1.6, 2], [-2.4, -3.2, 1.6], [-3.4, -5.2, 1]], us: [[0, 0.6, 2], [-2.8, 0, 2], [-4, -2.2, 1.6], [-3.6, -4.2, 1]] }, { side: [[0.4, 0.4, 2], [-0.6, -1.4, 1.4], [-1.2, -2.4, 1]], us: [[0, 0.4, 2], [-1.8, -0.6, 1.6], [-2.4, -2, 1]] }],
    goat: [{ side: [[0, 0, 2], [-0.6, -3, 2], [0.8, -6, 2], [3.8, -7.8, 2], [7, -7, 1]], us: [[0, 0, 2], [-0.8, -3.4, 2], [-2.6, -6.4, 2], [-5, -7.6, 1]] }, { side: [[0, 0, 2], [0, -2.6, 2], [1.6, -4.8, 1.6], [4, -5.4, 1]], us: [[0, 0, 2], [-0.8, -2.8, 2], [-2.6, -4.8, 1]] }, { side: [[0, 0, 1.6], [0.8, -2.2, 1.4], [2.4, -3, 1]], us: [[0, 0, 1.6], [-0.8, -2.2, 1]] }],
    sheep: [{ side: [[-1.4, 0.8, 2], [0.4, -1.6, 3], [3.6, -2, 3], [6, 0.4, 3], [5.6, 3.6, 2.6], [3, 5, 2], [0.8, 4.2, 1]], us: [[0, 0, 3], [-3, -1.6, 3], [-5, 0.8, 3], [-4.4, 4, 2], [-2.4, 5, 1]], one: 1 }, { side: [[-1, 0.6, 2], [0.8, -1.4, 2.6], [3.4, -0.8, 2.4], [4.4, 1.6, 2], [3, 3.4, 1]], us: [[0, 0, 2.4], [-2.8, -0.8, 2.4], [-3.8, 1.6, 2], [-2.6, 3.4, 1]], one: 1 }, null]
  };
  const HORN = { cow: 'wEd', goat: 'dcb', sheep: 'Eed' };
  /* Antlers, from the head up: the beam and its points. */
  const ANTLER = { side: [[[0, 0], [1.6, -3], [3.4, -5.4], [3, -8.8], [1.4, -11]], [[0.6, -1.4], [-2, -2.6], [-3, -5]], [[3, -5], [0.6, -6.4], [0, -8.4]], [[3.2, -8], [5.4, -9.6]]], us: [[[0, 0], [-2.4, -2.6], [-4.6, -5.6], [-4.4, -9.4], [-2.8, -11.6]], [[-1.2, -1.4], [-0.4, -4.4]], [[-4.2, -5], [-1.8, -7], [-1.6, -8.8]], [[-4.6, -8.4], [-6.8, -10.4]]] };

  function figure(k, o) {
    const S = being(k, o), view = o.dir === undefined ? 2 : o.dir & 3, side = view > 1, m = view === 2 ? -1 : 1, z = S.size, P = new G.Px(W, H), J = pose(S, o), cam = seenFrom(view, view ? S.deep * 0.62 : S.deep), r = S.r, wild = S.k, only = o.only === 'face' ? 'head' : o.only, out = {}, peeks = o.only === 'face';
    if (J.lie) J.up = 0.5 * z - S.belly; if (J.sit) { const h = S.ribs[2]; J.pitch = J.beg ? 0.95 : 0.72; J.up = h.c * 0.86 - (h.f * Math.sin(J.pitch) + (h.u - S.mid) * Math.cos(J.pitch) + S.mid); }
    const co = Math.cos(J.pitch), si = Math.sin(J.pitch), mid = S.mid;
    const move = (f, s, u) => { f += (f < 0 ? -J.flex : J.flex * 0.4) * Math.min(1, Math.abs(f) / (8 * z)); u -= mid; return [f * co - u * si, s, f * si + u * co + mid + J.up]; }, rest = (f, u) => { const a = u - J.up - mid; return [f * co + a * si, a * co - f * si + mid]; }, at = p => cam.at(p[0], p[1], p[2]), sway = side ? 0 : J.sway * 0.7;

    /* ---- legs */
    const near = i => side ? !(i & 1) : view === 0 ? i < 2 : i > 1, legs = [0, 1, 2, 3].map(i => { const hind = i > 1, l = hind ? S.hind : S.fore, s = (i & 1 ? -1 : 1) * l.s, g = J.feet[i], top = move(l.top[0] + (hind ? 0.12 : 0.2) * g[0], s, l.top[1]), paw = J.paws && J.paws[i]; return { i, hind, l, s, g, near: near(i), top, from: move(l.at[0], s * 0.85, l.at[1]), ground: paw ? [top[0] + paw[0], s + (paw[2] || 0) * (i & 1 ? -1 : 1), top[2] + paw[1]] : [l.x + g[0] + (i & 1 ? (hind ? 0.8 : 0.9) * z : 0), s, g[1]] }; });
    const shades = (q, ramp) => q.near ? ramp.slice(1, 4) : ramp[4] === 'k' ? ramp[3] + ramp[3] + 'K' : ramp.slice(3) + (SHADE[ramp[4]] || ramp[4]);
    function leg(q) {
      const l = q.l, a = at(q.top), g = at(q.ground), tip = q.g[2], upper = shades(q, S.legs[0] || S.coat), lower = shades(q, S.legs[1] || S.legs[0] || S.coat), h = l.paw ? 1 : l.h; let ank, kn;
      if (side) { ank = [g[0] - m * (tip > 1 ? -0.4 : 0.6), g[1] - h - (tip > 0.5 && tip < 1 ? 1 : 0)]; kn = joint(a, ank, l.p, l.q, (q.hind ? 1 : -1) * m); } else { ank = [g[0], g[1] - h]; kn = [(a[0] + ank[0]) / 2 + (q.s > 0 ? 0.3 : -0.3), lerp(a[1], ank[1], 0.52)]; }
      const cut = kn[1] + (q.hind ? 0.5 : 1), bars = S.bars; bone(P, [[a[0], a[1], l.w[0]], [kn[0], kn[1], l.w[1]], [ank[0], ank[1], l.w[2]], [side ? ank[0] + m * (tip > 0.5 ? 0 : 0.5) : ank[0], ank[1] + (h > 1 ? 1 : 0), l.w[2]]], (j, x, y) => bars && y < cut + 2 && y > a[1] + 1 && (y & 1) ? shades(q, bars)[j] : (y > cut ? lower : upper)[j]);
      toe(q, ank, tip, lower);
    }
    /* A hoof, or a paw: flat on the ground, on its tip, hanging, or with the toe up before it lands. */
    function toe(q, a, tip, low) {
      const l = q.l, w = Math.max(2, Math.round(l.w[2])), c = l.paw ? low : q.near ? S.hoof : S.hoof.split('').map(v => SHADE[v] || v).join(''), x = Math.round(a[0] - w / 2 + 0.01), y = Math.round(a[1]) + 1, put = (i, j, v) => P.set(m < 0 ? x + w - 1 - i : x + i, y + j, v), n = l.n;
      if (!side) { const u = Math.round(a[0] - (w + 1) / 2 + 0.01); for (let j = 0; j < Math.max(1, l.h); j++) for (let i = 0; i <= w; i++) P.set(u + i, y + j, i === 0 ? c[0] : i === w ? c[2] : c[1]); return; }
      if (tip > 1) { for (let j = 0; j < l.h + (l.paw ? 0 : 1); j++) for (let i = 0; i < 2; i++) put(i, j, c[i ? 1 : 2]); return; }
      if (tip > 0.5) { put(w - 1, 0, c[0]); put(w - 2, 0, c[1]); put(w - 1, 1, c[1]); if (l.h > 1) { put(w - 2, 1, c[1]); put(w - 1, 2, c[2]); } return; }
      for (let j = 0; j < l.h; j++) for (let i = 0; i < (j === l.h - 1 ? n : w); i++) put(i, j, i === 0 ? (m < 0 ? c[2] : c[0]) : i === (j === l.h - 1 ? n : w) - 1 ? (m < 0 ? c[0] : c[2]) : c[1]); if (tip < 0) put(n - 1, l.h - 1, '.');
    }
    /* Folded under the body, or, with paws, stretched out in front of it. */
    function folded(q) {
      const l = q.l, up = shades(q, S.legs[0] || S.coat), low = shades(q, S.legs[1] || S.legs[0] || S.coat), c = l.paw ? low : q.near ? S.hoof : S.hoof.split('').map(v => SHADE[v] || v).join(''), s = q.s, f = l.top[0], d = q.near ? 0 : 1.6 * z, w = l.w, b = (p, t) => bone(P, p.map(v => [...at([v[0], s, v[1]]), v[2]]), t), dot = (a, u, v) => { const p = at([a, s, u]); P.set(p[0], p[1], v); };
      if (q.hind) { const h = q.from[0] - 1.6 * z; b([[h, 1.6 * z, w[1]], [h + 6.4 * z + d, 0.9, w[2]]], low); dot(h + 7 * z + d, 0.2, c[1]); dot(h + 7 * z + d + 1, 0.2, c[0]); dot(h + 7 * z + d, 1.2, c[1]); return; }
      if (S.k === 'rabbit') { if (q.near) b([[f, 0.8, 1.4], [f + 1.8, 0.6, 1.4]], low); return; } if (l.paw) { b([[f - 0.6 * z, 1.8 * z, w[1]], [f + 5.6 * z + d, 0.8, 2]], low); return; }
      b([[f + 0.6 * z, 0.6, w[2]], [f + 4 * z + d, 0.8, w[2]]], low); b([[f - 0.6 * z, 2.6 * z, w[0]], [f + 4.6 * z + d, 1.5 * z, w[1]]], up); dot(f - 0.2 * z, 0.2, c[1]); dot(f + 0.8 * z, 0.2, c[0]);
    }
    const stands = !J.lie && !J.sit, limbs = far => legs.forEach(q => { if (q.near === far) return; if (stands) leg(q); else if (J.lie) { if (side) folded(q); } else if (q.hind) { if (side && q.near) { const w = q.from; bone(P, [[...at([w[0] - 0.6 * z, q.s, 1.2]), 2], [...at([w[0] + 4.6 * z, q.s, 0.8]), 2]], shades(q, S.legs[1] || S.coat)); } } else if (J.beg) { const a = at(q.top); bone(P, [[a[0], a[1] - 0.6, 1.4], [a[0] + (side ? m * 1.4 : 0), a[1] + 1, 1.4]], shades(q, S.legs[1] || S.coat)); } else leg(Object.assign({}, q, { ground: [q.top[0] + (q.near ? 0.6 : 1.8) * z, q.s, 0], l: Object.assign({}, q.l, { p: q.top[2] * 0.6, q: q.top[2] * 0.6 }), g: [0, 0, 0] })); });

    /* ---- the neck, in a curve to where the head hangs */
    const N = S.neck, up = move(S.poll[0], 0, S.poll[1]), low = J.sleep ? S.rest : J.lie ? S.down : null, hd = low ? [low[0], 0, low[1] + (J.breath ? 0.4 : 0)] : [lerp(up[0] + J.head[0], S.low[0] + J.head[0], J.low), 0, lerp(up[2] + J.head[1], S.low[1] + J.head[1], J.low)];
    if (J.sit) { hd[0] = move(S.neck.at[0], 0, S.neck.at[1])[0] + (J.howl ? 2.4 : 2) * z + J.head[0]; hd[2] = move(S.neck.at[0], 0, S.neck.at[1])[2] + (J.howl ? 4 : 3) * z + J.head[1]; }
    if (view === 1 && !low && !J.sit) { hd[0] -= 2.4 * z; hd[2] -= 1.8 * z; } const b0 = move(N.at[0], 0, N.at[1]), bend = low ? 0.5 : J.low, b1 = [(b0[0] + hd[0]) / 2 + N.arch * lerp(-0.6, 0.7, bend), (b0[2] + hd[2]) / 2 + N.arch], curve = t => [(1 - t) * (1 - t) * b0[0] + 2 * t * (1 - t) * b1[0] + t * t * hd[0], 0, (1 - t) * (1 - t) * b0[2] + 2 * t * (1 - t) * b1[1] + t * t * hd[2]], thick = t => lerp(N.r[0], N.r[1], Math.pow(t, 0.8));

    /* ---- all that is round */
    const solids = [], solid = (f, s, u, a, b, c, t, more) => { const p = move(f, s, u); solids.push(Object.assign({ f: p[0], s: p[1] + sway, u: p[2], a, b, c, t: (t || 0) + J.pitch }, more)); };
    if (only !== 'head') {
      S.ribs.forEach((q, i) => solid(q.f, 0, q.u, q.a, q.b + (!i && J.breath ? 0.35 : 0), q.c + (!i && J.breath ? 0.5 : 0), q.t));
      legs.forEach(q => { const l = q.l; if (J.lie && q.hind) { solid(l.at[0] + 2.2 * z, q.s, l.at[1] - S.mid * 0.24, 4.4 * z * l.r[0] / 4.4 / z, 2.6 * z, 3.4 * l.r[0] / 4.4, 0.3); return; } if (J.lie) { chain(q.from, move(l.top[0], q.s, l.top[1]), l.r[0], l.r[1], { thin: 0.8 }).forEach(v => solids.push(v)); return; } if (J.sit && q.hind) { solids.push({ f: q.from[0] + 1.4 * z, s: q.s, u: 2.9 * z, a: 3 * z, b: 1.6 * z, c: 2.7 * z, t: 0.4 }); return; } chain([q.from[0], q.from[1] + sway, q.from[2]], [q.top[0], q.top[1] + sway, q.top[2]], l.r[0], l.r[1], { thin: 0.8 }).forEach(v => solids.push(v)); });
      if (S.fleece) { const n = o.wool === undefined ? 1 : clamp(o.wool | 0, 0, 2), w = 2.3 + n * 0.45; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const a = -0.5 + j * 0.7 + (i & 1) * 0.35, f = S.rear + 1.4 + i * (S.front - S.rear - 2.4) / 4.6, R = 3.1 + n * 0.5 - (i === 0 || i === 4 ? 0.7 : 0); solid(f, Math.cos(a) * R * 0.95, 9.9 * z + Math.sin(a) * R, w, w, w, 0, { m: S.fleece, curl: 1 }); } }
      if (o.sex === 'f' && !S.young && o.milk && /cow|goat|sheep/.test(wild) && !S.fleece) solid(S.hind.at[0] + 2.4 * z, wild === 'cow' ? 1 : 0.8, S.belly - (wild === 'cow' ? 0.4 : 0.2), wild === 'cow' ? 3 : 1.8, wild === 'cow' ? 2.8 : 1.6, wild === 'cow' ? 2.6 : 1.8, 0, { m: 'w6SSC' });
      if (GEAR.solids) GEAR.solids(S, o, solid);
    }
    if (only !== 'body') { const n = Math.max(3, Math.ceil(Math.hypot(hd[0] - b0[0], hd[2] - b0[2]) / 1.2)); for (let i = 0; i <= n; i++) { const t = i / n, p = curve(t), q = thick(t); solids.push({ f: p[0], s: sway, u: p[2], a: q, b: q * N.thin, c: q, neck: t }); } if (S.fleece && wild === 'sheep') for (let i = 0; i < 6; i++) { const t = 0.1 + i * 0.13, p = curve(t), a = [0.5, 1.6, 2.6][i % 3]; solids.push({ f: p[0], s: Math.cos(a) * 1.6, u: p[2] + Math.sin(a) * 1.7, a: 2.3, b: 2, c: 2.3, m: S.fleece, curl: 1 }); } }
    const tail = TAILS[S.tail], tailed = only !== 'head' && tail; if (tailed && tail.solids) tail.solids(S, J, move, solids, o, view);
    const long = S.front - S.rear, high = S.top - S.belly;
    const color = (t, q, f, s, u, x, y) => {
      if (q.m) return q.m[t]; if (q.neck !== undefined) { const v = (u - q.u) / q.c, w = GEAR.neck && GEAR.neck(S, o, q.neck, v, t); if (w) return w; if (S.under && v < -0.35 && q.neck > 0.2) return S.under[t]; if (S.paint && S.k !== 'goat') { const w2 = S.paint(t, 0.9 + q.neck * 0.3, v < 0.5 ? 0.6 : 0.9, f, u, s); if (w2) return w2[t]; } return S.coat[t]; }
      const e = rest(f, u), F = (e[0] - S.rear) / long, U = (e[1] - S.belly) / high, g = GEAR.trunk && GEAR.trunk(S, o, e[0], e[1], F, U, t); if (g) return g; const w = S.paint && S.paint(t, F, U, e[0], e[1], s); return (w || S.coat)[t];
    };

    /* ---- the head: which one, how it is turned, its ears and horns */
    const kind = !side ? 'us' : J.us ? 'us' : (J.low > 0.6 || J.sleep && S.nose) && S.face.down ? 'down' : 'side', tilt = kind === 'us' || kind === 'down' ? 0 : J.tilt === undefined ? (J.sleep && S.nose ? -30 : J.sleep ? S.tilt || 30 : J.howl ? 48 : J.low > 0.6 ? -36 : J.low > 0.3 ? -8 : 0) : J.tilt;
    function face() {
      const q0 = J.bare && view !== 1 && S.face[kind + ' bare'] || S.face[kind], q = spun(q0, tilt), h = at([hd[0], sway, hd[2]]), hx = Math.round(h[0]), hy = Math.round(h[1]), flip = view === 3 && kind !== 'us', a = tilt * Math.PI / 180, away = view === 1, map = Object.assign({}, S.map); let hr = S.headRamp;
      if (S.night && kind === 'us' && !away) { const up = t => t.replace(/./g, c => /[3-6I]/.test(c) ? BR.LIT[c] || c : c); hr = up(hr); ['y', 'M', 'A', 'B'].forEach(c => { map[c] = up(map[c]); }); }          /* a black face before a black neck: one shade lighter, or nobody would see it */
      const spot = (x, y) => { const u = x - q0.ox, v = y - q0.oy, e = u * Math.cos(a) - v * Math.sin(a), g = u * Math.sin(a) + v * Math.cos(a); return [hx + (flip ? -e : e), hy + g]; }, path = (l, x, y, half) => l.map(v => { const e = (v[0] * Math.cos(a) - v[1] * Math.sin(a)) * (half || 1), g = v[0] * Math.sin(a) + v[1] * Math.cos(a); return [x + (flip ? -e : e), y + g, v[2]]; });
      if (S.night && kind === 'us') map.e = '1'; if (!J.eyes) { map.e = map.E = map.y; map.g = hr[2]; } if (o.halter || /saddle|collar|blanket/.test(o.tack || '')) { map.A = 'W'; map.B = 'V'; if (S.dark) { map.A = 'J'; map.B = 't'; } }
      if (away) { map.e = map.E = map.y = map.z = map.Z = map.n = map.m = map.A = map.B = hr.slice(1, 4); if (/horse|donkey/.test(wild)) map.y = map.M; }
      const ears = (q0.ears || []).map((e, i) => { const b = earOf(S, e, kind, i), p = spot(b[0], b[1]), us = kind === 'us', flick = J.ear && (us ? i === 0 : !b[5]) ? J.ear * (us ? -1 : 1) : 0, deg = (b[2] + flick * (b[2] < 0 ? -1 : 1) - tilt) * Math.PI / 180, dx = Math.cos(deg) * b[3] * (flip ? -1 : 1), dy = -Math.sin(deg) * b[3]; return { p, dx, dy, w: b[4], far: b[5] }; });
      const ear = e => { if (!e.w) return; const er = S.ears || hr, t = e.far ? er[2] + er[3] + er[4] : er.slice(1, 4), [x, y] = e.p; bone(P, [[x, y, Math.max(1, e.w * 0.72)], [x + e.dx * 0.5, y + e.dy * 0.5, e.w], [x + e.dx, y + e.dy, 1]], t); if (!e.far && !away && e.w > 2 && (S.k !== 'dog' || S.bred < 2)) { const u = Math.round(x + e.dx * 0.45), v = Math.round(y + e.dy * 0.45); P.set(u, v, S.ear); if (Math.hypot(e.dx, e.dy) > 4) P.set(Math.round(x + e.dx * 0.68), Math.round(y + e.dy * 0.68), S.ear); } };
      const horns = !S.young && q0.horns && hornsOf(S, o), hornTones = HORN[wild], horn = i => {
        if (!horns || (i && horns.one && kind !== 'us')) return; const v = q0.horns[i], p = spot(v[0], v[1]), us = kind === 'us', far = !us && i === 1;
        if (horns === ANTLER) {          /* thin as they are, they get a dark side in place of a line, after everything else */
          (us ? ANTLER.us : ANTLER.side).forEach((b, n) => { const g = b.map(c => { const e = (c[0] + (far ? 2.4 : 0)) * (us && i ? -1 : 1), a2 = kind === 'down' ? J.gore || -0.5 : a, u2 = e * Math.cos(a2) - c[1] * Math.sin(a2), v2 = e * Math.sin(a2) + c[1] * Math.cos(a2); return [Math.round(p[0] + (flip ? -u2 : u2)), Math.round(p[1] + v2)]; }); (out.thin = out.thin || []).push([g, far, n]); }); return;
        }
        const list = us ? horns.us.map(c => i ? [-c[0], c[1], c[2]] : c) : kind === 'down' ? horns.side.map(c => { const g = 0.7; return [c[0] * Math.cos(g) + c[1] * Math.sin(g), c[1] * Math.cos(g) - c[0] * Math.sin(g), c[2]]; }) : horns.side, l = us ? list.map(c => [p[0] + c[0], p[1] + c[1], c[2]]) : path(list, p[0], p[1]), t = far ? hornTones[1] + hornTones[2] + 'b' : hornTones, tip = l[l.length - 1];
        bone(P, l, (j, x, y) => wild === 'cow' && Math.hypot(x - tip[0], y - tip[1]) < 2.2 ? '5' : wild !== 'cow' && (x * 2 + y) % 4 === 0 && j ? SHADE[t[j]] || t[j] : t[j]);
      };
      if (kind === 'us') { if (!away) { ear(ears[0]); ear(ears[1]); } } else { horn(1); ear(ears[1] || {}); }
      /* where it hangs in front of the body, it throws its shadow on it */
      const set = new Map(), qw = q.r[0].length; if (!away) q.r.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') (kind === 'side' ? [[0, 1]] : [[0, 1], [1, 0], [-1, 0], [0, -1]]).forEach(d => { const c = (q.r[j + d[1]] || '')[i + d[0]]; if (c !== undefined && c !== '.') return; const x = hx + (flip ? -(i + d[0] - q.ox) : i + d[0] - q.ox), y = hy + j + d[1] - q.oy, v = P.get(x, y); if (v !== '.') set.set(y * W + x, v); }); });
      if (o.jaw || J.jaw) { const row = q0.r.findIndex(l => /m/.test(l)); if (row > 0 && !tilt) { const l = q.r.slice(); l.splice(row, 0, l[row].replace(/[^.m]/g, 'm').replace(/^(\.*)m(m*)/, '$1$2.')); lay(P, Object.assign({}, q, { r: l }), hx, hy, { ramp: hr, flip, map }); } else lay(P, q, hx, hy, { ramp: hr, flip, map }); } else lay(P, q, hx, hy, { ramp: hr, flip, map });
      set.forEach((c, i) => { const x = i % W, y = (i / W) | 0; if (P.get(x, y) !== c) return; const d = 'wUY1E'.includes(c) ? (kind === 'side' ? 'Y' : 'Z') : 'S6C'.includes(c) ? 'C' : SHADE[c] || c; P.set(x, y, kind === 'side' || 'ZCqkKa'.includes(d) ? d : SHADE[d] || d); });
      if (J.eyes && !away && /^(wolf|cougar|bear)$/.test(wild)) { out.eyes = []; q0.r.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === 'e') out.eyes.push(spot(i, j)); }); }          /* they shine in the dark */
      if (!J.eyes && !away) q0.r.forEach((l, j) => { const lid = /[UYEwOS1X]/.test(map.y[1]) ? 'c' : S.dark ? '4' : hr[4]; for (let i = 0; i < l.length; i++) if (l[i] === 'E' || (l[i] === 'e' && !/E/.test(q0.r[j + 1] || ''))) { const d = kind === 'us' && i > q0.ox ? 1 : kind === 'us' ? -1 : 1, p1 = spot(i, j), p2 = spot(i + d, j); P.set(p1[0], p1[1], lid).set(p2[0], p2[1], lid); } });
      if (S.star && !away) { const j = q0.r.findIndex(l => /y/.test(l)); if (j >= 0) { const p = spot(q0.r[j].indexOf('y'), j); P.set(p[0], p[1], 'w').set(p[0], p[1] + 1, 'w'); } }
      if (S.fleece && wild === 'sheep') { const p = spot(kind === 'us' ? 4 : kind === 'down' ? 4.6 : 6, 0.4), t = S.fleece; [[-2, 0], [0, -1], [2, 0], [0, 0]].forEach((c, i) => { P.set(p[0] + c[0], p[1] + c[1], t[1]).set(p[0] + c[0] + 1, p[1] + c[1], t[2]).set(p[0] + c[0], p[1] + c[1] + 1, t[2]).set(p[0] + c[0] + 1, p[1] + c[1] + 1, t[3]); }); }
      if (kind === 'us') { horn(0); horn(1); if (away) { ear(ears[0]); ear(ears[1]); } } else { horn(0); ear(ears[0] || {}); }
      if (q0.beard && !S.young && wild === 'goat' && (S.male || S.bred < 2) && !away) { const p = spot(q0.beard[0], q0.beard[1]), b = S.beard || hr, n = S.male ? 5 : 3; for (let j = 0; j < n; j++) { P.set(p[0] + (j > 2 ? Math.sign(J.head[0]) : 0), p[1] + j, b[1]); if (j < n - 1) P.set(p[0] + 1, p[1] + j, b[3]); } }
      const g = q0.tie ? spot(q0.tie[0], q0.tie[1]) : h; out.tie = [Math.round(g[0]), Math.round(g[1])]; if (peeks) for (let i = (hy + q0.r.length - q0.oy) * W; i < N; i++) P.d[i] = '.'; if (GEAR.head) GEAR.head(P, S, o, at, curve, J, m);
    }

    if (view === 1 && only !== 'body') face();
    if (only !== 'head') { limbs(true); if (tailed && tail.draw && view === 0) tail.draw(P, S, J, at, move, view); }
    clay(solids, cam); glaze(P, solids, color);
    if (tailed && tail.draw && side) tail.draw(P, S, J, at, move, view);
    if (only !== 'head') { if (GEAR.side) GEAR.side(P, S, o, at, move, view); limbs(false); }
    if (S.mane && side && only !== 'body') MANES[S.mane](P, S, J, at, curve, thick, view, move);
    if (tailed && tail.draw && view === 1) tail.draw(P, S, J, at, move, view);
    if (view !== 1 && only !== 'body') face();
    if (J.then) J.then(P, S, at, move, view);
    out.seat = S.seat && at(move(S.seat[0], sway, S.seat[1])); out.P = P; out.S = S; out.J = J; out.back = at(move(S.rear * 0.9, 0, S.belly + (S.top - S.belly) * 0.45)).map(Math.round); return out;
  }

  /* ================================================================ whatever has feathers: hen, cock and chick, duck and drake. The body lies on two legs, the neck does the talking.
     body [f, u, a, b, c, t], breast, wing [f, s, u, a, b, c, t], legs {x, s, up: where they begin}, neck {at, r}, poll: where the head is, low: when it pecks */
  const FOWL = {
    hen: { body: [-0.3, 4.3, 3.2, 2.2, 2.2, 0.12], breast: [1.3, 4.1, 1.9, 1.9, 2], wing: [-0.8, 1.6, 4.6, 2.5, 0.8, 1.4, 0.1], legs: { x: 0.1, s: 0.9, up: 2.2 }, neck: { at: [1.6, 5.2], r: [1.7, 1.2] }, poll: [2.5, 7], low: [4.8, 2], crow: [2.6, 8.4], sleep: [0.8, 6.2], stride: 6, tail: 'hen' },
    cock: { body: [-0.3, 5, 3.4, 2.3, 2.3, 0.2], breast: [1.6, 5, 2.1, 2, 2.2], wing: [-0.8, 1.7, 5.3, 2.6, 0.8, 1.4, 0.16], legs: { x: 0.1, s: 1, up: 2.8 }, neck: { at: [1.9, 6.4], r: [2, 1.3] }, poll: [2.9, 8.8], low: [5.4, 2.2], crow: [3, 10.6], sleep: [1.2, 7.8], stride: 7, tail: 'cock' },
    chick: { body: [-0.3, 2.5, 1.7, 1.4, 1.5, 0], breast: [0.4, 2.5, 1.3, 1.3, 1.3], wing: null, legs: { x: 0, s: 0.6, up: 1.2 }, neck: { at: [0.7, 3.2], r: [1.2, 1.1] }, poll: [1.2, 4], low: [2.2, 2], crow: [1.2, 4], sleep: [0.4, 3.2], stride: 3.6, tail: '' },
    duck: { body: [-0.5, 3.7, 4, 2.3, 2.1, 0.06], breast: [2.1, 3.6, 2, 2, 2], wing: [-1.2, 1.7, 4.2, 3, 0.8, 1.3, 0.06], legs: { x: 0.1, s: 1.1, up: 2 }, neck: { at: [2.6, 4.6], r: [1.4, 1.1] }, poll: [3, 6.4], low: [5.2, 2.2], crow: [3.2, 7.4], sleep: [0.2, 5.4], stride: 6, tail: 'duck' }
  };
  head('hen', 'side', 2, 3, `
    .c.c.
    .ccc.
    .1222
    b1e22
    .C22.`);
  head('hen', 'us', 2, 3, `
    ..c..
    .ccc.
    12223
    e2b2e
    .2C2.`);
  head('cock', 'side', 2, 4, `
    c.c.c
    ccccc
    .cccc
    .1222
    b1e22
    .CC2.
    .C...`);
  head('cock', 'us', 2, 4, `
    ..c..
    .ccc.
    .ccc.
    12223
    e2b2e
    .CbC.
    .C.C.`);
  head('chick', 'side', 2, 2, `
    .22.
    1222
    be22
    .22.`);
  head('chick', 'us', 1, 2, `
    222
    ebe
    222`);
  head('duck', 'side', 3, 3, `
    ..222.
    .12222
    .1e222
    bbb222
    ..222.`);
  head('duck', 'us', 2, 3, `
    .222.
    12223
    e222e
    .bbb.
    .bbb.`);
  /* o: as for the others; young 1 a chick, sex 'm' a cock or a drake; pose also swim, dive, crow, flap */
  function fowl(k, o) {
    const chick = !!o.young, cock = !chick && o.sex === 'm', duck = k === 'duck', Q = chick ? FOWL.chick : duck ? FOWL.duck : cock ? FOWL.cock : FOWL.hen, view = o.dir === undefined ? 2 : o.dir & 3, side = view > 1, m = view === 2 ? -1 : 1, P = new G.Px(W, H), how = o.pose || 'stand', f = o.frame | 0, cam = seenFrom(view, 0.36), out = { S: Q };
    const c = o.coat || {}, l = COATS.hen, num = (v, i) => typeof v === 'number' ? l[Math.abs(Math.floor(v)) % l.length][i] : v, base = num(c.base === undefined ? 0 : c.base, 0), spots = num(c.spots === undefined ? 0 : c.spots, 1) || '', n = (o.v | 0) & 3; let r = duck ? 'Edcba' : ramp('hen', base), t2 = c.mane === undefined || c.mane === '' ? r : ramp('hen', c.mane), neck = r, wing = r, breast = null, tail = t2 === r ? darker(r) : t2, hr = r;
    if (chick) { r = neck = hr = /^(black|dark|gray|slate)$/.test(base) ? 'E345I' : 'XXxvu'; } else if (duck) { if (cock) { r = 'w1234'; neck = hr = 'jihgf'; breast = 'dcbak'; wing = '12345'; tail = 'w1234'; } else { wing = 'dcbak'; tail = r; } }
    else { if (spots === 'collar') { neck = t2; hr = r; } if (cock) { neck = hr = { copper: 'Xxvut', brown: 'XEedc', buff: 'XXxvu', gray: 'ww123', black: 'JutWV', white: 'wwUYZ' }[base] || 'Xxvut'; tail = /white|silver/.test(base) ? 'ww123' : 'HFDfk'; if (base === 'copper') wing = 'JtWVa'; if (spots === 'collar') neck = t2; } else if (base === 'copper') { r = 'edcba'; wing = 'dcbak'; hr = neck = 'Eedcb'; tail = 'cbaKk'; } }
    /* how it holds itself */
    let up = 0, pitch = 0, hd = Q.poll.slice(), lift = [0, 0], step = [0, 0], flap = 0, wet = how === 'swim' || how === 'dive', eyes = 1, beak = 0, sit = 0; const w8 = f & 7;
    if (how === 'walk' || how === 'run') { const g = [0, 1].map(i => foot(w8 / 8 - i * 0.5, 0.55, Q.stride * 0.275, chick ? 1 : 1.8)); step = g.map(q => q[0]); lift = g.map(q => q[1]); up = (w8 & 3) === 2 ? 0.7 : 0; hd[0] += [0.9, 0.3, -0.3, 0.3][w8 & 3] * (chick ? 0.4 : 1); if (duck) hd[0] += 0.3; out.roll = Math.sin(w8 / 8 * TAU); if (how === 'run') { hd[0] += 1; hd[1] -= 0.8; flap = [1, 2, 1, 0][f & 3]; } }
    if (how === 'stand') { if (f === 1) hd[0] -= 0.8; if (f === 2) { hd[0] += 0.8; hd[1] += 0.5; } if (f === 3) eyes = 0; if (f === 5 || f === 6) out.us = 1; if (f === 6) hd[1] -= 0.6; if (f === 7) flap = 1; }
    if (how === 'graze') { const p = [0.5, 1, 0.92, 1, 0.5, 0.2, 0, 0][w8]; pitch = -0.34 * p; hd = [lerp(Q.poll[0], Q.low[0], p), lerp(Q.poll[1], Q.low[1], p)]; up = p * 0.3; if (f > 5) { step[0] = f === 6 ? -2 : 0.6; lift[0] = f === 6 ? 0.8 : 0; hd = [Q.poll[0] + 0.8, Q.poll[1] - 1.4]; } }
    if (how === 'lie' || how === 'sleep') { sit = 1; up = 0.6 - (Q.body[1] - Q.body[4]); if (how === 'sleep') { eyes = 0; hd = Q.sleep.slice(); } else if (f === 1) hd[1] -= 0.5; if (f === 1) out.breath = 1; }
    if (how === 'crow') { const p = [0.3, 1, 1, 1, 0.6, 0][Math.min(5, f)]; hd = [lerp(Q.poll[0], Q.crow[0], p), lerp(Q.poll[1], Q.crow[1], p)]; pitch = 0.26 * p; beak = p === 1 ? 1 : 0; eyes = p === 1 ? 0 : 1; flap = f === 0 ? 2 : f === 5 ? 1 : 0; }
    if (how === 'flap') { flap = [1, 2, 3, 2, 1, 2, 3, 2][w8]; pitch = 0.3; hd[1] += 0.8; up = flap > 2 ? 0.6 : 0; }
    if (how === 'swim') { sit = 1; up = -1.8; if (f === 1) up -= 0.4; if (f === 2) hd[0] += 0.7; if (f === 4 || f === 9) { eyes = 0; hd = Q.sleep.slice(); out.back = 1; if (f === 9) up -= 0.3; } if (f === 5) { hd[0] -= 1.6; hd[1] -= 1; out.preen = 1; } if (f === 6 || f === 7) { flap = f === 6 ? 2 : 1; hd[1] += 0.6; } }
    if (how === 'dive') { sit = 1; const p = [0.35, 0.8, 1, 1, 1, 0.6][Math.min(5, f)]; pitch = -1.45 * p; up = lerp(-1.8, -1.6, p); hd = [lerp(3.6, 4.4, p), lerp(4.6, 3.4, p)]; out.legs = p > 0.7 ? (f & 1 ? 1 : 2) : 0; }
    const co = Math.cos(pitch), si = Math.sin(pitch), pv = Q.legs.up, move = (a, s, u) => { u -= pv; return [a * co - u * si, s, a * si + u * co + pv + up]; }, at = p => cam.at(p[0], p[1], p[2]), solids = [], solid = (q, more) => { const p = move(q[0], 0, q[1]); solids.push(Object.assign({ f: p[0], s: side ? 0 : (out.roll || 0) * 0.4, u: p[2], a: q[2], b: q[3], c: q[4], t: (q[5] || 0) + pitch }, more)); };
    solid([Q.body[0], Q.body[1], Q.body[2], Q.body[3] + (out.breath ? 0.3 : 0), Q.body[4] + (out.breath ? 0.3 : 0), Q.body[5]], { part: 1 }); solid(Q.breast, { part: 2 });
    if (Q.wing) [1, -1].forEach(s => {
      const q = Q.wing, k2 = flap; if (!k2) { const p = move(q[0], s * q[1], q[2]); solids.push({ f: p[0], s: p[1], u: p[2], a: q[3], b: q[4], c: q[5], t: q[6] + pitch, part: 3 }); return; }
      const hgt = [0, 0.8, 2.7, -0.5][k2], sp = [0, 2, 1.9, 2.4][k2], p = move(q[0] + 0.4, s * sp, q[2] + hgt); solids.push(side ? { f: p[0], s: p[1], u: p[2], a: [0, 2.5, 1.9, 2.2][k2], b: 0.7, c: [0, 1.5, 2.8, 2][k2], t: q[6] + pitch + (k2 === 2 ? -0.35 : 0.1), part: 3 } : { f: p[0], s: s * (sp + 1.2), u: p[2], a: 2, b: [0, 1.6, 1.6, 2.4][k2], c: [0, 1.6, 3.2, 1.6][k2], part: 3 });
    });
    const wetHead = how === 'dive' && f > 0 && f < 5, H0 = move(hd[0] * 1, 0, hd[1]), h3 = how === 'graze' ? [hd[0], 0, hd[1] + 0.2] : how === 'dive' ? move(hd[0], 0, hd[1]) : [hd[0] + (H0[0] - hd[0]) * 0.4, 0, hd[1] + up], b0 = move(Q.neck.at[0], 0, Q.neck.at[1]);
    chain(b0, h3, Q.neck.r[0], Q.neck.r[1], { thin: 0.9, part: 4 }).forEach((q, i, a) => { q.n = i / a.length; solids.push(q); });
    /* tails: a wedge, a fountain of sickles, a curl */
    const tb = move(Q.body[0] - Q.body[2] + 0.9, 0, Q.body[1] + 1), tl = (df, du) => { const p = move(Q.body[0] - Q.body[2] + 0.9 + df, 0, Q.body[1] + 1 + du); return at([p[0], 0, p[2]]); };
    const plume = () => {
      if (view === 0 && Q.tail !== 'cock' || !Q.tail) return; const b = at(tb);
      if (Q.tail === 'hen') { if (side) bone(P, [[...tl(0.6, -0.4), 2], [...tl(-1.2, 1.2), 3], [...tl(-2.2, 2.8), 2]], [tail[1], tail[2], tail[3]]); else bone(P, [[b[0], b[1] - 0.5, 2], [b[0], b[1] - 2.6, 3]], [tail[1], tail[2], tail[3]]); }
      if (Q.tail === 'cock') { const l2 = side ? [[[0.4, 0], [-0.6, 2.8], [-2.4, 4], [-4.4, 2.8], [-4.8, 0.4]], [[0.2, -0.4], [-1.4, 1.4], [-3, 1.9], [-4, 0]], [[0, -0.8], [-1.6, 0], [-2.8, -1.2]]] : [[[0, 0], [0, 2.8], [0.4, 4.2]], [[-0.2, 0], [-1.4, 2.2], [-2, 3]], [[0.2, 0], [1.4, 2.2], [2, 2.8]]]; l2.forEach((q, i) => { const p = q.map((v, j) => side ? [...tl(v[0], v[1]), j === 0 ? 2.4 : j === q.length - 1 ? 1 : 2] : [b[0] + v[0], b[1] - v[1], 2]); bone(P, p, i === 1 ? [tail[1], tail[2], tail[3]] : [tail[2], tail[3], tail[4]]); }); }
      if (Q.tail === 'duck') { if (side) { bone(P, [[...tl(0.4, 0), 2.4], [...tl(-1.8, 0.7), 1]], [tail[1], tail[2], tail[3]]); if (cock) { const p = tl(-0.4, 1.4), x = Math.round(p[0]), y = Math.round(p[1]), a = m < 0 ? 1 : -1; P.set(x, y, 'I').set(x + a, y - 1, 'I').set(x, y - 2, '5'); } } else bone(P, [[b[0], b[1], 3], [b[0], b[1] - 1.6, 2]], [tail[1], tail[2], tail[3]]); }
    };
    /* legs: two sticks with three toes */
    const leg = i => {
      const s = (i ? -1 : 1) * Q.legs.s, p = move(Q.legs.x, s, Q.legs.up), a = at(p), g = at([Q.legs.x + step[i] + (side && i ? 1.2 : 0) * (chick ? 0.4 : 1), s, lift[i]]), far = side && i, hue = duck ? (far ? 'tW' : 'ut') : chick ? 'ut' : far ? 'dc' : 've', y = Math.round(g[1]), x = Math.round(g[0]); if (out.legs) return;
      P.line(a[0], a[1], x, y - 1, hue[0]); if (lift[i] > 0.6) { P.set(x + (side ? -m : 0), y, hue[1]); return; } if (side) { P.set(x + m, y, hue[0]).set(x, y, hue[1]); if (!chick) P.set(x - m, y, hue[1]).set(x + 2 * m, y, duck ? hue[1] : '.'); } else P.set(x - 1, y, hue[1]).set(x, y, hue[0]).set(x + 1, y, hue[1]);
    };
    if (view !== 1) plume(); if (!sit) { leg(1); leg(0); }
    if (out.legs && how === 'dive') { const p = move(-1, 0, 2.6), a = at(p), k2 = out.legs === 1 ? 1 : -1; P.line(a[0], a[1], a[0] + 2 * k2, a[1] - 2, 'u').line(a[0] - 1, a[1], a[0] - 1 - 1.4 * k2, a[1] - 2, 't'); }
    clay(solids, cam);
    glaze(P, solids, (t, q, a, s, u, x, y) => {
      if (q.part === 4) { if (duck && cock && q.n < 0.28) return 'wwU12'[t]; const e = spots === 'speckle' && !cock && hash(x * 3, y * 5, n) < 0.24 ? t2 : neck; return e[t]; }
      if (q.part === 3) { if (duck) { const g = (a + 1.2 - (u - 4) * 0.4); if (g > -2.4 && g < -1 && u < 4.8 + up) return t > 2 ? 'l' : cock ? 'n' : 'm'; } const row = Math.round((a * 0.8 + u) * 1.1) % 3; return (spots === 'speckle' && hash(Math.round(a * 1.3) + 20, Math.round(u * 1.3), n) < 0.26 ? t2 : wing)[clamp(t + (row === 0 ? 1 : 0), 0, 4)]; }
      if (breast && (q.part === 2 || a > 1.2)) return breast[t]; if (spots === 'speckle' && !chick && hash(Math.round(a * 1.6) + 30, Math.round(u * 1.6), n) < 0.2) return t2[t]; if (duck && !cock && hash(x * 7, y * 3, 5) < 0.18) return r[Math.min(4, t + 1)]; return r[t];
    });
    if (view === 1) plume();
    /* the head */
    if (!wetHead) {
      const name = chick ? 'chick' : duck ? 'duck' : cock ? 'cock' : 'hen', kind = side && !out.us ? 'side' : 'us', q = HEAD[name][kind], h = at([h3[0], side ? 0 : (out.roll || 0) * 0.4, h3[2]]), tilt = kind === 'us' ? 0 : how === 'crow' && beak ? 36 : how === 'graze' && hd[1] < Q.low[1] + 1.4 ? -42 : how === 'dive' ? -40 : 0, away = view === 1, flip = (view === 3 && kind === 'side') !== !!(out.preen || out.back || how === 'sleep'), map = { e: eyes ? 'k' : hr[3], b: duck ? (cock ? 'x' : 't') : chick ? 'u' : 'v', B: duck ? (cock ? 'v' : 'W') : 'u', c: 'srq', C: 'rqq' };
      if (/^[45]/.test(hr) && eyes) map.e = 'v'; if (away) { map.e = map.b = map.B = hr.slice(1, 4); map.C = hr.slice(1, 4); } if (!cock && !chick && !duck) { map.c = 'rrq'; } lay(P, spun(q, tilt), Math.round(h[0]), Math.round(h[1]), { ramp: hr, flip, map });
      if (beak) { const x = Math.round(h[0] + m * 2.6), y = Math.round(h[1] - 2); P.set(x, y - 1, 'v').set(x, y + 1, 'u'); } out.tie = h.map(Math.round);
    }
    /* on the water: what is under it is gone, and around it the surface moves */
    if (wet) {
      for (let y = Y0 + 1; y < H; y++) for (let x = 0; x < W; x++) P.d[y * W + x] = '.'; let x0 = W, x1 = 0; for (let y = Y0 - 1; y <= Y0; y++) for (let x = 0; x < W; x++) if (P.d[y * W + x] !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      out.over = p => { const a = f & 1, d = how === 'dive' ? 3 : 2; for (let x = 0; x < W; x++) if (p.d[(Y0 + 1) * W + x] !== '.') p.d[(Y0 + 1) * W + x] = 'l'; if (x1 < x0) return; for (let i = 0; i < d + a; i++) p.set(x0 - 2 - i, Y0, i ? 'o' : 'O').set(x1 + 2 + i, Y0, i ? 'o' : 'O'); for (let x = x0 + 1 + a; x < x1; x += 1) if ((x + f * 2) % 5 < 3) p.set(x, Y0 + 2, 'o'); if (a) p.set(x0 - 4, Y0 + 1, 'o').set(x1 + 4, Y0 + 1, 'o'); };
    }
    out.P = P; return out;
  }

  /* ================================================================ people at work with them. The people come from js/62-people-art.js in the right posture; what belongs to the work is added here */
  const PAIL = part(3, 6, `
    .EEEed.
    EwwwwUc
    dUwwUYb
    Eeeddcb
    .23334.
    .Eedcb.
    .eddcb.`);
  /* ---- milking: on a stool, a pail between the feet, thin white lines left, right, left. fx, fy: the ground they sit on ---- */
  G._.milkerPx = function (p, o) {
    const d = o.dir === 3 ? 3 : 2, m = d === 2 ? -1 : 1, f = (o.frame | 0) & 7, R = G._.personPx(p, { move: 'milk', dir: d, frame: f, stage: o.stage, ribbon: o.ribbon }), P = new G.Px(R.w + 26, R.h + 4), x = 13 + R.fx, y = 2 + R.fy, z = o.stage === 'child' ? 0.7 : 1, u = Math.round(x + m * 11.5 * z);
    const q = new G.Px(P.w, P.h); PAIL.r.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') q.set(u + i - 3, y - 5 + j, l[i]); }); P.blit(R, x - R.fx, y - R.fy).blit(q.contour(), 0, 0); const s = f > 0 && f < 4 ? 0 : f > 4 ? 1 : -1; if (s >= 0) for (let j = 0; j < 4; j++) P.set(u + (s ? 1 : -1), y - 9 + j, j ? 'w' : 'O');
    P.fx = x; P.fy = y; return P;
  };
  /* ---- shearing: the sheep sits on its bottom, leans against their knees and looks at us; neither of the two is proud of it. o: the sheep, frame, part 0 to 1: how much of the wool is off ---- */
  G._.shearingPx = function (p, o) {
    const f = (o.frame | 0) & 3, done = o.part === undefined ? 0.5 : o.part, S = being('sheep', Object.assign({}, o, { shorn: 0, sex: o.sex, young: 0 })), bare = being('sheep', Object.assign({}, o, { shorn: 1, young: 0 })).coat, wool = S.fleece || S.coat, P = new G.Px(W, H), at = (x, u) => [X0 + x, Y0 - u], legs = S.legs[1] || S.coat, near = legs.slice(1, 4), far = legs.slice(2, 5);
    const R = G._.personPx(p, { move: 'stand_behind', dir: 0, frame: 0, stage: o.stage, ribbon: o.ribbon }), lean = f === 1 || f === 2 ? 1 : 0; P.blit(R, X0 - R.fx + lean - 1, Y0 - 3 - R.fy);
    const Q = new G.Px(W, H), cam = seenFrom(0, 0.2), b = [], put = (s, u, a, w, h, more) => b.push(Object.assign({ f: 0, s, u, a, b: w, c: h }, more)); put(0, 6.4, 4, 4.6, 5.4, { body: 1 }); put(0, 9.6, 3.4, 3.4, 3.4, { body: 1 }); put(0, 3.4, 3.6, 5.2, 3.4, { body: 1 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, s = Math.cos(a) * 4.4, u = 6.6 + Math.sin(a) * 5; if ((s + 5.6) / 11.2 > done) put(s, u, 2, 2.2, 2.2, { m: wool }); } for (let i = 0; i < 6; i++) { const s = [-2.4, 0.4, 3, -1, 2, 0][i], u = [9.4, 10, 8.4, 6.4, 5.4, 3][i]; if ((s + 5.6) / 11.2 > done) put(s, u, 4.4, 2, 2, { m: wool }); }
    [[-1, 1.6, 8.8, -4.4, 5.6], [1, 1.6, 8.8, 4.4, 5.6]].forEach(l => bone(Q, [[...at(l[1] * l[0] * 1.6, l[2]), 2], [...at(l[3], l[4]), 2]], far)); clay(b, cam); glaze(Q, b, (t, q) => (q.m || bare)[t]);
    [-1, 1].forEach(s => { bone(Q, [[...at(s * 3.4, 3), 3], [...at(s * 6.4, 1.6), 2], [...at(s * 7.6, 3.4), 2]], near); Q.set(X0 + Math.round(s * 7.6), Y0 - 5, 'I').set(X0 + Math.round(s * 7.6) - 1, Y0 - 5, '5'); });
    const h = HEAD.sheep.us, hr = S.headRamp, map = Object.assign({}, S.map), hy = Y0 - 13, tilt = f === 2 ? 1 : 0; [[-3, 172, near], [3, 8, near]].forEach(([dx, deg, t]) => { const a = deg * Math.PI / 180, x = X0 + dx + tilt, y = hy - 0.4; bone(Q, [[x, y, 1.6], [x + Math.cos(a) * 2, y - Math.sin(a) * 2 + 0.6, 2.2], [x + Math.cos(a) * 4, y - Math.sin(a) * 4 + 1.4, 1]], hr.slice(1, 4)); });
    lay(Q, h, X0 + tilt, hy, { ramp: hr, map }); [[-2, -4], [0, -5], [2, -4], [0, -4]].forEach(c => { Q.set(X0 + c[0] + tilt, hy + c[1], wool[1]).set(X0 + c[0] + 1 + tilt, hy + c[1], wool[2]).set(X0 + c[0] + tilt, hy + c[1] + 1, wool[2]); }); P.blit(plugged(Q).contour(), 0, 0);
    /* their arms around it: one holds it, the other one leads the shears along the edge of the wool */
    const look = G._.figureTones ? G._.figureTones(p, o.stage) : { skin: ['7', '8', '9'], cloth: ['c', 'b', 'a'] }, cut = Math.round(X0 - 4.6 + 9.2 * done), sy = Y0 - 6 + [0, 1, 1, 0][f], arm = new G.Px(W, H), k = o.stage === 'child' ? 0.75 : 1; bone(arm, [[X0 - 5 + lean, Y0 - 21 * k, 3], [X0 - 9, Y0 - 12 * k, 3]], look.cloth); bone(arm, [[X0 - 9, Y0 - 11 * k, 2], [cut - 3, sy - 1, 2]], look.skin); bone(arm, [[X0 + 4 + lean, Y0 - 21 * k, 3], [X0 + 8.4, Y0 - 13 * k, 3]], look.cloth); bone(arm, [[X0 + 8, Y0 - 12 * k, 2], [X0 + 5, Y0 - 8 * k, 2]], look.skin); P.blit(arm.contour(), 0, 0);
    P.blit(new G.Px(W, H).stamp(cut - 3, sy - 1, f & 1 ? ['Vt...', '.V123', '.V32.', '..2..'] : ['Vt...', '.V1w3', '.V32w']).contour(), 0, 0);
    /* the wool lies in a heap that grows */
    const n = Math.round(done * 5); if (n) { const L = new G.Px(W, H), c = []; for (let i = 0; i < 3 + n * 2; i++) c.push({ f: 0, s: 13.4 + (hash(i, 1, 6) - 0.5) * (4 + n * 1.5), u: 1.6 + hash(i, 2, 6) * n * 1.1 * (1 - Math.abs(hash(i, 1, 6) - 0.5) * 1.3), a: 2, b: 2.2, c: 1.9, m: wool }); clay(c, cam); glaze(L, c, (t, q) => q.m[t]); P.blit(L.contour(), 0, 0); }
    const c = cutOut(P, {}); c.px.fx = c.ax; c.px.fy = c.ay; return c.px;
  };
  /* ---- the plow: a beam, a sole, a point of bronze or iron, and two handles worn smooth. It lies between the animal and the one who holds it, who stands 26 pixels to the right of its left end. fx, fy: the ground under the feet behind it; clods fly up in front of the share ---- */
  G._.plowPx = function (iron, right, frame) {
    const L = new G.Px(56, 30), m = right ? 1 : -1, X = right ? 8 : 47, Y = 26, at = (f, u, w) => [X + m * f, Y - u, w], t = iron ? 'w23' : 'Xvt', i = iron ? '4' : 'V', f = (frame | 0) & 3;
    bone2(L, [at(13.5, 17.6, 2), at(18, 11, 2), at(22, 3.4, 2)], 'cba'); bone2(L, [at(18, 5.4, 2), at(28, 8.6, 2), at(41, 10.6, 2)], 'edb'); bone2(L, [at(12.4, 18.2, 2), at(17, 11.4, 2), at(21, 3, 3)], 'edb'); bone2(L, [at(19.6, 1.4, 2), at(28, 1.2, 2)], 'dcb'); bone2(L, [at(24.4, 7.6, 2), at(26.4, 1.6, 2)], 'dcb');
    [[27, 1.6, t[1]], [28, 1.4, t[0]], [29, 0.8, t[1]], [30, 0.2, t[0]], [27, 0.6, i], [28, 0.4, t[2]], [29, -0.2, t[2]], [31, -0.4, t[1]], [25, 3.4, t[1]], [26, 3, t[0]], [26, 4, t[1]]].forEach(q => { const a = at(q[0], q[1]); L.set(a[0], a[1], q[2]); }); L.set(at(20, 7)[0], at(20, 7)[1], i).set(at(24, 8.2)[0], at(24, 8.2)[1], i); L.contour();
    [[25, 0], [23, 1], [31, 1], [33, 0], [21, 0], [28, 2]].forEach(([a, b], n) => { const h = (n + f) % 4, c = at(a - h * 0.6, b * 0.6 + [0, 1.6, 2.2, 1][h]); L.set(c[0], c[1], n & 1 ? 'R' : 'T').set(c[0] - m, c[1], 'T').set(c[0], c[1] + 1, '@'); });
    L.fx = X; L.fy = Y; return L;
  };
  function bone2(P, pts, t) { for (let n = 0; n + 1 < pts.length; n++) P.limb(pts.slice(n, n + 2).map(q => [q[0], q[1]]), pts[n][2], [t[0], t[1], t[2]]); }

  /* ================================================================ what others call
     o: pose, frame, dir 0 toward us 1 away 2 left 3 right, coat {base, spots, mane}, sex, young, bred 0 to 2 (how far from the wild one), v 0 to 3 (which patches), shorn, wool 0 to 2, milk, big -1 0 1, halter, tack ('saddle bags collar bell blanket'),
     sleep, only ('head', 'body'), season. */
  /* A single pixel of meadow in the middle of an ear or between two legs is no gap but a fault. */
  function plugged(P) { const d = P.d; for (let i = W + 1; i < N - W - 1; i++) if (d[i] === '.' && d[i - 1] !== '.' && d[i + 1] !== '.' && d[i - W] !== '.' && d[i + W] !== '.') d[i] = SHADE[d[i + 1]] || d[i + 1]; return P; }
  /* What is there, cut to its size, and where the spots of q lie in it. ax, ay: the ground it stands on; tx, ty: where a rope is tied; sx, sy: where one sits; eyes: those that shine at night. */
  function cutOut(p, q) {
    let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p.d[y * W + x] !== '.') { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const c = new G.Px(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.d[y * c.w + x] = p.d[(y + y0) * W + x + x0]; const t = q.tie || [X0, Y0 - 6], s = q.seat || [X0, Y0];
    return { px: c, ax: X0 - x0, ay: Y0 - y0, tx: t[0] - x0, ty: t[1] - y0, sx: Math.round(s[0]) - x0, sy: Math.round(s[1]) - y0, eyes: q.eyes ? q.eyes.map(e => [Math.round(e[0]) - x0, Math.round(e[1]) - y0]) : null };
  }
  function antlers(P, l) { [1, 0].forEach(far => { const part = l.filter(q => !!q[1] === !!far); part.forEach(q => { for (let c = 0; c + 1 < q[0].length; c++) { const a = q[0][c], b = q[0][c + 1]; P.line(a[0] + 1, a[1], b[0] + 1, b[1], far ? 'a' : 'b'); if (!c && !q[2]) P.line(a[0] - 1, a[1], b[0], b[1], 'b'); } }); part.forEach(q => { for (let c = 0; c + 1 < q[0].length; c++) { const a = q[0][c], b = q[0][c + 1]; P.line(a[0], a[1], b[0], b[1], far ? (c ? 'c' : 'b') : q[2] || c > 1 ? 'E' : c ? 'e' : 'd'); } }); }); }
  G._.beastPic = function (k, o) {
    o = o || {}; const small = G._.WINGED && G._.WINGED[k]; if (small) { const q = small(o), p = q.bare ? q.P : q.P.contour(); return { px: p, ax: q.x, ay: q.y, tx: q.x, ty: q.y, sx: q.x, sy: q.y }; }
    const q = FOWL[k] ? fowl(k, o) : figure(k, o), p = plugged(q.P).contour(); if (q.thin) antlers(p, q.thin); if (q.over) q.over(p); return cutOut(p, q);
  };
  /* Somebody on the back of an animal, reins in hand, all in one picture. look: the animal (G._.beastLook), o: pose, frame, dir, tack; stage, ribbon and sit (which picture of the rider) for whoever sits on it; low: the reins hang loose. hx, hy: where the hand with the reins is. */
  G._.mountedPic = function (p, look, o) {
    const d = o.dir === undefined ? 2 : o.dir & 3, all = Object.assign({}, look, { pose: o.pose, frame: o.frame, dir: d, halter: 1, ridden: 1, tack: o.tack || '' }), q = figure(look.k, d === 0 ? Object.assign({ only: 'body' }, all) : all), A = plugged(q.P).contour(), seat = q.seat || [X0, Y0 - 12], x = Math.round(seat[0]), y = Math.round(seat[1]), who = { move: 'ride', dir: d, frame: o.sit || 0, stage: o.stage, ribbon: o.ribbon }, R = G._.personPx(p, who), h = G._.handSpot(p, who);
    A.blit(R, x - R.fx, y - R.fy); let tie = q.tie; if (d === 0) { const f = figure(look.k, Object.assign({}, all, { only: 'head' })); A.blit(plugged(f.P).contour(), 0, 0); tie = f.tie; } const hand = h ? [x + h.fx, y + h.fy] : [x, y - 6];
    if (tie && d !== 1) { const sag = o.pose === 'stand' ? 2 : 1, rein = (a, b, c) => { const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let i = 1; i < n; i++) { const t = i / n; A.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * sag, c); } }; if (d === 0) { rein([hand[0] - 2, hand[1]], [tie[0] - 3, tie[1]], 'b'); rein([hand[0] + 2, hand[1]], [tie[0] + 3, tie[1]], 'b'); } else rein(hand, tie, 'V'); }
    const c = cutOut(A, { tie, seat }); c.hx = c.ax + hand[0] - X0; c.hy = c.ay + hand[1] - Y0; c.top = c.ay; return c;
  };
  /* The same with a canvas (img) in place of the picture made of letters. Made once and kept. */
  const kept = new Map(), keyOf = (k, o) => { const c = o.coat || {}; return [k, o.young ? 1 : 0, o.sex || 'f', o.pose || 'stand', o.frame | 0, o.dir === undefined ? 2 : o.dir, c.base, c.spots, c.mane, o.bred | 0, o.v | 0, o.big | 0, o.wool, o.shorn ? 1 : 0, o.milk ? 1 : 0, o.halter ? 1 : 0, o.sleep ? 1 : 0, o.tack || '', o.only || '', o.ridden ? 1 : 0, o.shed ? 1 : 0, o.season === 3 ? 1 : 0, o.wag ? 1 : 0].join(); };
  G._.beastArt = function (k, o) { o = o || {}; const key = keyOf(k, o), a = kept.get(key); if (a) return a; const b = G._.beastPic(k, o); b.img = b.px.canvas(); b.w = b.img.width; b.h = b.img.height; b.px = null; if (kept.size > 4000) kept.clear(); kept.set(key, b); return b; };

  /* ---- who does what, and when ---- */
  /* At how many pictures a second an eye sees them, and in which order: standing they breathe, flick an ear, swing the tail, look at us; grazing they pull, chew, and look up now and then. [ms for each, order] */
  const TIMES = {
    stand: [210, [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 2, 0, 0, 1, 1, 0, 0, 0, 3, 4, 3, 0, 0, 1, 1, 1, 0, 0, 0, 5, 5, 5, 5, 6, 5, 5, 5, 5, 0, 0, 1, 1, 0, 0, 7, 0, 0, 1, 1]], graze: [190, [0, 0, 1, 0, 1, 0, 0, 2, 2, 0, 1, 0, 1, 0, 0, 3, 0, 1, 0, 1, 0, 4, 5, 4, 0, 0, 1, 0, 1, 2, 2, 0, 6, 6, 6, 7, 6, 7, 6, 7, 6, 7, 6, 6, 0, 0]],
    drink: [230, [0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 2, 0, 1, 0, 1, 3, 0, 1, 0, 4, 4, 5, 5, 5, 4, 5, 5]],
    lie: [240, [0, 0, 0, 1, 1, 1, 0, 0, 3, 0, 3, 0, 3, 0, 1, 1, 1, 0, 0, 2, 0, 0, 1, 1, 0, 0, 4, 4, 4, 4, 4, 0, 0, 1, 1]], sleep: [420, [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 2, 1, 1]], play: [95, [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 7, 0, 0, 0, 0, 7, 7, 7, 7, 7, 7]], sit: [200, [0, 0, 1, 1, 0, 0, 1, 1, 2, 0, 3, 4, 3, 4, 0, 0, 1, 1, 5, 5, 5, 5, 0, 0, 1, 1]], howl: [260, [0, 1, 2, 2, 2, 3, 2, 2, 1, 0, 0, 0, 0, 0]],
    crow: [130, [0, 0, 1, 2, 3, 2, 3, 2, 1, 4, 5]], flap: [80, [0, 1, 2, 3, 4, 5, 6, 7]], swim: [260, [0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 0, 1, 5, 5, 5, 5, 0, 0, 1, 1, 0, 6, 7, 6, 7, 0, 0, 1, 1]], dive: [170, [0, 1, 2, 3, 4, 3, 2, 3, 4, 3, 5, 0]], fly: [70, [0, 1, 2, 3, 4, 5]], wag: [90, [3, 0, 4, 0]]
  };
  const FOWLS = { stand: [190, [0, 0, 1, 0, 0, 2, 2, 0, 3, 0, 0, 1, 0, 5, 5, 0, 6, 0, 2, 0, 0, 7, 0]], graze: [130, [0, 1, 2, 3, 2, 1, 2, 3, 4, 5, 5, 0, 1, 2, 3, 4, 6, 7, 6, 7, 5, 5, 5]], sleep: [420, [0, 0, 1, 1]], lie: [300, [0, 0, 1, 1]] }, BIRDS = { sit: [150, [0, 0, 0, 1, 0, 0, 2, 0, 2, 0, 0, 3, 3, 3, 0, 5, 0, 5, 5, 0, 0, 4, 0, 0, 0, 3, 0]] };
  /* The picture of a movement at the time t (ms). */
  G._.beastNow = function (k, how, t) { const q = (k === 'bird' && BIRDS[how]) || (FOWL[k] && FOWLS[how]) || TIMES[how] || TIMES.stand; return q[1][Math.floor(t / q[0]) % q[1].length]; };
  /* How somebody goes who covers v art pixels a second on the ground: [which movement, how far one round of its pictures takes them], so that their feet stay where they are put down. */
  G._.beastGait = function (k, young, v, runs) {
    if (k === 'bird' || k === 'butterfly') return ['fly', 1]; if (FOWL[k]) return [v > 26 || runs ? 'run' : 'walk', (young ? FOWL.chick : FOWL[k]).stride * (v > 26 || runs ? 1.4 : 1)];
    const y = young && YOUNG[k === 'aurochs' ? 'cow' : k], q = KIND[k === 'aurochs' ? 'cow' : k] || KIND.dog, z = y ? y[1] : 1, w = q.stride.walk * z, t = (q.stride.trot || q.stride.walk * 1.6) * z, r = q.stride.run * z; if (runs && v > w * 0.8 || v > t * 2.1) return v < r * 0.95 ? ['canter', r * 0.56] : ['run', r]; return v > w * 1.75 ? ['trot', t] : ['walk', w];
  };
  /* What the wild ones are like that have no name: stags and hinds, a drake and his duck. */
  G._.wildLook = function (a, season) { const n = a.id | 0, h = q => hash(n, 3, q), k = a.k; if (k === 'bird' || k === 'butterfly') return { k, v: n & 3 }; const c = k === 'hen' ? COATS.hen[n % COATS.hen.length] : (COATS[k] || COATS.deer)[0], sex = k === 'deer' ? (n % 5 < 2 ? 'm' : 'f') : n & 1 ? 'm' : 'f'; return { k, sex, coat: { base: c[0], spots: c[1], mane: c[2] }, bred: 0, v: n & 3, big: h(8) > 0.75 ? 1 : h(8) < 0.2 ? -1 : 0, season, shed: k === 'deer' && season === 0 && h(9) < 0.6 }; };
  /* Everything one can see of an animal of the world, apart from what it is doing. */
  const GROWN = { horse: 3, donkey: 2.6, cow: 2, sheep: 0.9, goat: 0.9, pig: 0.8, dog: 0.8, wolf: 1.1, hen: 0.4 };
  G._.beastAge = b => G.since && G.S ? G.since(b.born) : 5;
  G._.beastLook = function (b) {
    const g = b.g || {}, wild = b.st === 'wild' && !b.town, k = b.k === 'dog' && wild ? 'wolf' : b.k, l = COATS[k] || COATS.cow, n = Math.floor(hash(b.id, 3, 61) * 97), calm = g.calm === undefined ? 0.4 : g.calm, last = b.last || {}, age = G._.beastAge(b); let c = G.coatOf ? G.coatOf(b) : null;
    if (!c) { const q = wild ? l[0] : l[n % l.length]; c = { base: q[0], spots: q[1], mane: q[2] }; } const kind = wild && k === 'cow' ? 'aurochs' : wild && k === 'pig' ? 'boar' : k, bred = c.bred !== undefined ? c.bred : b.bred !== undefined ? b.bred : wild ? 0 : calm > 0.66 ? 2 : calm > 0.44 ? 1 : 0, grown = (G.HERDKINDS && G.HERDKINDS[b.k] && b.k !== 'hen' ? G.HERDKINDS[b.k].grown : GROWN[k]) || 1;
    return { k: kind, coat: c, sex: b.sex === 'm' ? 'm' : 'f', young: !b.gone && age < grown * 0.8 ? 1 : 0, bred, v: n & 3, big: g.size > 0.72 ? 1 : g.size < 0.24 ? -1 : 0, wool: g.wool === undefined ? 1 : g.wool > 0.64 ? 2 : g.wool > 0.34 ? 1 : 0, shorn: k === 'sheep' && last.shear !== undefined && last.shear !== null && !!G.since && !!G.S && G.since(last.shear) < 0.3, milk: last.calf !== undefined && last.calf !== null ? 1 : 0 };
  };
  if (G.on) G.on('loaded', () => { kept.clear(); whole.clear(); });
  G._.beastLay = lay; G._.BEASTCOATS = COATS; G._.beastKit = { KIND, HEAD, head, DO, MOVES, TIMES, RAMP, OWN, YOUNG, WILD, TAILS, chain, thin, bone, wave, cosy, going, gallop };          /* for js/67-wild-art.js */
})();
