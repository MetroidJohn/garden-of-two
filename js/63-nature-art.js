/* Garden of Two — growing things: grass, flowers and herbs, bushes and trees, through the four seasons and in the wind.
   The model for all of them is the oak (design/ART.md). Every plant has four looks, chosen by o.v, and four pictures for the wind: o.wind 0 stands still, 3 is the strongest moment of a gust.
   They draw their own line and their own snow, because blades, twigs, petals and everything else that is one pixel thin has no line and comes after it.
   First the tools: blades, broad leaves, grass at the foot, wood, crowns of leaves, bare branches, fruit. Then the plants, the smallest ones first. js/63-young-art.js and js/66-animal-art.js use the same tools (G._.plantKit). */
(function () {
  'use strict';
  const B = G._.brush, hash = G.hash, clamp = B.clamp, lerp = B.lerp, rows = B.rows, TAU = B.TAU;
  /* A definition for G.defNode. draw gets the look (0 to 3), the season (0 spring to 3 winter) and the wind (0 to 3) as plain numbers. more: {flat, gusts, foot: half as wide as its shadow, where a picture is much wider than what stands on the ground} */
  const plant = (sw, sh, draw, more) => Object.assign({ sw, sh, line: false, snow: false, gusts: 4, draw: (px, o) => draw(px, Math.min(3, Math.floor(o.v * 4)), o.season, o, o.wind || 0) }, more);
  const some = (list, full) => list.slice(0, Math.round(list.length * full));
  /* A blade: root x, y; the tip dx to the side, h rows up; w wide at the root; hang: how many pixels of the tip hang over. t: [shade, plain, light, tip] */
  function blade(px, x, y, dx, h, w, t, o) {
    o = o || {}; const by = o.by || 0, hang = o.hang || 0; let was = null;
    const at = s => x + dx * (0.22 * s + 0.78 * Math.pow(s, 2.1)) + by * Math.pow(s, 1.6);
    for (let j = 0; j <= h; j++) {
      const s = j / h, c = at(s), wide = Math.max(1, Math.round(w * Math.pow(1 - s, 0.5) * (j < 2 && w > 2 ? 0.7 : 1))), l = Math.round(c - (wide - 1) / 2); let a = l, b = l + wide - 1; if (was) { if (a > was[1] + 1) a = was[1] + 1; if (b < was[0] - 1) b = was[0] - 1; }
      for (let u = a; u <= b; u++) px.set(u, y - j, wide === 1 ? (s > 0.8 ? t[3] : t[1]) : j < 2 && o.root ? o.root : u === b ? t[0] : u === a && s > 0.26 ? t[2] : t[1]); was = [l, l + wide - 1];
    }
    const d = Math.sign(dx + by) || 1, X = Math.round(at(1)); for (let i = 1; i <= hang; i++) px.set(X + d * i, y - h + (i > 1 ? 1 : 0) + (i > 2 ? 1 : 0), t[3]); return [X, y - h, j => Math.round(at(j / h))];
  }
  /* Where a small plant comes out of the ground: a dark, ragged patch, w wide around x. */
  const foot = (px, x, y, w, se, seed) => { for (let i = 0; i < w; i++) { const u = Math.round(x - w / 2 + i), r = hash(i, seed || 0, 17); if (i && i < w - 1 && (r < 0.75 || i > 1 && i < w - 2)) px.set(u, y, r < 0.35 ? 'ffa@'[se] : 'ggbT'[se]); if (r > 0.12) px.set(u, y - 1, 'ggbT'[se]); } };
  /* Grass around the foot of something that grows, drawn after its line: [x, y, 1 for a small one], ... */
  const turf = (px, spots, se) => spots.forEach(([x, y, small], i) => { const t = ['ghMh', 'ghMh', 'gMRP', 'wwOw'][se]; if (se === 3) { px.rect(x - 2, y, 5, 1, 'O').rect(x - 1, y - 1, 3 - (small || 0), 1, 'w'); return; } px.rect(x - 1, y, 3, 1, t[0]).set(x - 2, y - 1, t[1]).set(x - 3, y - 2, t[3]).set(x, y - 1, t[2]).set(x, y - 2, t[1]).set(x + 2, y - 1, t[1]).set(x - 1, y - 1, t[1]).set(x + 1, y - 1, t[0]); if (!small) px.set(x + (i & 1), y - 3, t[2]).set(x + 3, y - 2, t[2]); });
  /* The line around something with snow on it: the shade of snow is no blue one, as that of water and glass is. */
  const rim = px => { const free = px.d.map(c => c === '.'); px.contour(); for (let i = 0; i < free.length; i++) if (free[i] && px.d[i] === 'm') px.d[i] = '4'; return px; };
  /* A little heap of snow over the foot of a plant, from x0 to x1 on row y. Nothing shows below it. */
  function heap(px, x0, x1, y, high) {
    for (let x = x0; x <= x1; x++) { const h = Math.round((high || 2) * Math.sin((x - x0 + 0.5) / (x1 - x0 + 1) * Math.PI) + (hash(x >> 1, y, 3) - 0.4) * 1.2); for (let i = 0; i <= h; i++) px.set(x, y - i, i === 0 || (i < h && x > (x0 + x1) / 2 + 1) ? 'O' : 'w'); for (let i = y + 1; i < px.h; i++) px.set(x, i, '.'); }
  }
  /* A crown of round clumps as px.leaves() paints it, but every kind of plant has leaves of its own. blobs: [x, y, rx, ry, light], those at the back first. ramp: five tones, dark to light.
     A list of ramps instead of one: every clump says which is its own, as its sixth number.
     kind: {l: the leaves, rows of h (lit), m (plain), d (in the shade) and g (a glint), dx, dy: how far apart they sit, side: true if the first half of them points to the left and the rest to the right}. sway: G._.brush.wind(...). crease: how much farther the shade under a clump reaches than usual */
  const LEAF = {
    oak: { dx: 4, dy: 2.8, l: [rows('.hh.\nmmmm\n.mmd\n..d.'), rows('.hm.\nhmmd\nmmmd\n.dd.'), rows('hhm.\nmmmd\n.mdd'), rows('.mhh.\nmmmmd\n.mmd.')] },
    round: { dx: 3.4, dy: 2.5, l: [rows('.hh.\nhmmd\n.md.'), rows('.h.\nhmm\nmmd'), rows('hh.\nmmd\n.d.'), rows('.hh\nhmd\n.d.')] },
    broad: { dx: 5, dy: 3.4, l: [rows('.hhh.\nhmmmd\nmmmdd\n.mdd.'), rows('.hh..\nhmmm.\nmmmmd\n.mdd.\n..d..'), rows('..hh.\n.hmmd\nhmmmd\n.mmd.')] },
    lobed: { dx: 5.4, dy: 3.6, l: [rows('..hh..\n.hmmhh\nhmmmmd\n.mmmd.\n..dd..'), rows('.hh...\nhmmhh.\nhmmmmd\n.mmmmd\n..dd..'), rows('...hh.\n.hhmmd\nhmmmmd\n.mmmd.\n.dd...'), rows('..h...\n.hmhh.\nhmmmmd\n.dmmmd\n...d..')] },
    long: { dx: 5, dy: 3, side: true, l: [rows('...hh\n.hgmd\nhmmd.\ndd...'), rows('..hh.\nhgmmd\ndmdd.'), rows('hh...\nhgmh.\n.dmmh\n...dd'), rows('.hh..\nhgmmd\n.ddmd')] }
  };
  const DEEPER = { j: 'i', i: 'h', h: 'g', g: 'f' }, still = [0, 0, 0];
  function foliage(px, blobs, seed, ramp, kind, sway, crease) {
    const deeper = {}, L = kind.l, half = L.length >> 1, W = px.w, H = px.h, d = px.d, deep = new Uint8Array(W * H * 2), many = typeof ramp !== 'string' && ramp; (many || [ramp]).forEach(r => { for (let i = 1; i < 5; i++) if (r[i] !== r[i - 1]) deeper[r[i]] = r[i - 1]; if (r === 'fghij') Object.assign(deeper, DEEPER); });
    blobs.forEach(([cx, cy, rx, ry, li, own], b) => {
      if (many) ramp = many[own || 0]; const back = rx > 15;      /* the dark mass at the back of a huge crown: only its edge ever shows */
      const X = rx * rx, Y = ry * ry, inside = (x, y) => x * x / X + y * y / Y <= 1, light = (x, y) => { const a = x / rx, c = y / ry; return (0.5 * Math.sqrt(Math.max(0, 1 - a * a - c * c)) - 0.45 * a - 0.78 * c + 0.4) / 1.42 + (li || 0); }, t = Math.ceil(ry), x0 = Math.round(cx), y0 = Math.round(cy);
      for (let y = -t; y <= t; y++) { const r = 1 - y * y / Y; if (r < 0) continue; const l = Math.floor(rx * Math.sqrt(r)); for (let n = 0; n < 2; n++) { const v = y0 + y + n + 1 + (crease || 0); if (v < 0 || v >= H) continue; for (let x = -l; x <= l; x++) { const u = x0 + x + n; if (u < 0 || u >= W) continue; const i = v * W + u, c = deeper[d[i]]; if (c && deep[i * 2 + n] !== b + 1) { d[i] = c; deep[i * 2 + n] = b + 1; } } } }
      for (let y = -t; y <= t; y++) { const r = 1 - y * y / Y, v = y0 + y; if (r < 0 || v < 0 || v >= H) continue; const l = Math.floor(rx * Math.sqrt(r)); let c = ''; for (let x = -l; x <= l; x++) { if (back) c = ramp[0]; else if (!c || rx < 7 || (x + y) % 2) c = ramp[clamp(Math.floor(light(x, y) * 4.4) - 1, 0, 3)]; if (x0 + x >= 0 && x0 + x < W) d[v * W + x0 + x] = c; } }
      const list = [];
      for (let v = -ry + 0.5, n = 0; v <= ry; v += kind.dy, n++) for (let u = -rx + 0.5 + (n % 2) * kind.dx / 2; u <= rx; u += kind.dx) {
        const x = u + (hash(u * 9, v * 7, seed + b) - 0.5) * 1.5, y = v + (hash(u * 5, v * 11, seed + b + 20) - 0.5) * 1.2; if (!inside(x * 0.96, y * 0.96) || back && inside(x * 1.5, y * 1.5)) continue; const w = hash(u * 7, v * 3, seed + b + 60);
        list.push([x + cx, y + cy, light(x, y) + (hash(u * 3, v * 13, seed + b + 40) - 0.5) * 0.12, L[kind.side ? (x < 0 ? 0 : half) + ((w * half) | 0) : (w * L.length) | 0], hash(u * 11, v * 5, seed + b + 80)]);
      }
      list.sort((m, n) => m[2] - n[2]).forEach(([x, y, l, q, luck]) => {
        const w = sway ? sway(x, y) : still, i = clamp(Math.floor((l + w[1]) * 4.4), 0, 3), t = { h: ramp[l > 0.25 && (i < 3 || luck < 0.7 || w[1]) ? i + 1 : i], m: ramp[i], d: ramp[i === 3 && luck > 0.6 ? 3 : Math.max(0, i - 1)] }; t.g = i > 1 && luck < 0.6 ? 'H' : t.h; x = Math.round(x + w[0]) - (q[0].length >> 1); y = Math.round(y + w[2]) - (q.length >> 1);
        for (let j = 0; j < q.length; j++) { const v = y + j, r = q[j]; if (v < 0 || v >= H) continue; for (let k = 0; k < r.length; k++) if (r[k] !== '.' && x + k >= 0 && x + k < W) d[v * W + x + k] = t[r[k]]; }
      });
    });
    return px;
  }
  /* ================================================================== wood */
  /* A smooth line through points, half a pixel from one to the next: [[x, y, how far along from 0 to 1], ...] */
  function through(pts) {
    const l = [], n = pts.length - 1, at = i => pts[clamp(i, 0, n)]; let long = 0; for (let i = 0; i < n; i++) long += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], m = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2)); for (let k = i ? 1 : 0; k <= m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); l.push([f(0), f(1)]); } }
    l.forEach((p, i) => p.push(i / Math.max(1, l.length - 1))); return l;
  }
  /* Limbs that taper, round, with bark, lit from the top left. list: [width at the start, at the end, [x, y], [x, y], ...]. t: five tones, dark to light. apart: a dark line where one lies in front of another, for stems that stand close together. Returns the lines through their middles. */
  function wood(px, list, t, seed, apart) {
    return list.map(([w0, w1, ...pts], n) => {
      const l = through(pts); if (apart && n) l.forEach(([x, y, s], i) => { const r = lerp(w0, w1, s) / 2 + 0.9; if (i % 2) for (let u = Math.round(x - r); u <= x + r; u++) if (px.get(u, Math.round(y)) !== '.') px.set(u, Math.round(y), t[0]); });
      l.forEach(([x, y, s], i) => {
        const a = l[Math.max(0, i - 2)], b = l[Math.min(l.length - 1, i + 2)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = lerp(w0, w1, s), h = w / 2; if (w < 1.5) { px.set(x, y, t[nx * -0.44 + ny * -0.9 > 0.5 || w > 1.2 ? 2 : 1]); return; }
        for (let q = -h + 0.25; q <= h - 0.2; q += 0.5) { const u = q / h, L = (-0.44 * nx - 0.9 * ny) * u; let v = 0.34 * Math.sqrt(1 - u * u) + 0.9 * L; if (w > 3.4) v += (hash(Math.round(q + 9), Math.floor(i / 7 + hash(Math.round(q + 9), n, seed || 1) * 4), (seed || 1) + 5) - 0.5) * 0.36; px.set(x + nx * q, y + ny * q, t[v > 0.66 ? 4 : v > 0.38 ? 3 : v > 0.02 ? 2 : v > -0.22 ? 1 : 0]); }
      }); return l;
    });
  }
  /* A line of pixels without its corners. */
  const thin = l => { const o = []; l.forEach(p => { const n = o.length, a = o[n - 2], b = o[n - 1]; if (a && (b[0] === a[0] || b[1] === a[1]) && Math.abs(p[0] - a[0]) === 1 && Math.abs(p[1] - a[1]) === 1) o.pop(); o.push(p); }); return o; };
  /* Bare branches. starts: [x, y, direction (0 is up, 1.57 to the right), length, 1 if it is as thick as two pixels at first], ... Each grows pixel by pixel, wavers, forks and stops before it touches another one.
     t: [thick, thin, finest]. o: {up: how strongly it turns to the sky, waver, within(x, y): where there is room for it, forks: at which part of the way, wide: how far a fork turns away, less: how much shorter it is, snow: how much of it lies on them, lean(y)}. Returns the places where something can hang. */
  function branches(px, starts, t, seed, o) {
    const W = px.w, H = px.h, busy = new Int16Array(W * H), spots = [], up = o.up || 0, waver = o.waver || 0.3, forks = o.forks || [0.4, 0.62, 0.84], wide = o.wide || 0.75, less = o.less || 0.6, todo = starts.map((s, i) => [...s.slice(0, 4), 0, i + 1, s[4]]); let id = starts.length + 1, k = 0; px.d.forEach((c, i) => { if (c !== '.') busy[i] = -1; });
    while (k < todo.length && k < 400) {
      let [x, y, a, long, deep, me, thick] = todo[k++]; const trail = [], from = todo[k - 1][7] || -1; let side = hash(me, 1, seed) < 0.5 ? 1 : -1;
      for (let i = 0; i < long + 2 && trail.length < long; i++) {
        const X = Math.round(x), Y = Math.round(y); if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1 || (o.within && !o.within(x, y))) break; const b = busy[Y * W + X], q = trail[trail.length - 1];
        if (!(q && q[0] === X && q[1] === Y)) { if (b && b !== me && b !== from && trail.length > 1 && i > 2) break; if (b !== -1 || trail.length > 2) { if (i > 2) { let near = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const c = busy[(Y + v) * W + X + u]; if (c && c !== me && c !== from) near = 1; } if (near) break; } trail.push([X, Y, a]); } }
        a = (a + (hash(me * 7 + i, 2, seed) - 0.5) * waver) * (1 - up); x += Math.sin(a); y -= Math.cos(a);
      }
      if (trail.length < 2) continue; const n = trail.length, l = thin(trail);
      l.forEach(([u, v], i) => { const s = i / l.length; busy[v * W + u] = me; const m = Math.round(u + (o.lean ? o.lean(v) : 0)); if (thick && s < 0.6) px.set(m + 1, v, t[0]).set(m, v, t[3] || t[0]); else px.set(m, v, deep === 0 && s < 0.55 ? t[0] : deep < 2 && s < 0.7 ? t[1] : t[2]); });
      if (n > 3) spots.push(trail[n - 1], trail[n >> 1]);
      if (deep < (o.deep === undefined ? 2 : o.deep)) forks.forEach((f, i) => { if (n < 4 || long * less < 2) return; const q = trail[Math.min(n - 1, Math.round(f * n))]; side = -side; todo.push([q[0], q[1], q[2] + side * wide * (0.8 + 0.45 * hash(me, i, seed + 3)), long * less * (1.15 - f * 0.4) * (0.8 + 0.4 * hash(me, i, seed + 4)), deep + 1, id++, 0, me]); });
    }
    if (o.snow) for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) if (busy[y * W + x] > 0 && !busy[(y - 1) * W + x]) { const m = Math.round(x + (o.lean ? o.lean(y) : 0)), flat = (busy[y * W + x - 1] || busy[(y + 1) * W + x - 1] || busy[(y - 1) * W + x - 1]) && (busy[y * W + x + 1] || busy[(y + 1) * W + x + 1] || busy[(y - 1) * W + x + 1]) ? 1 : 0.35; if (hash(x >> 1, y >> 1, seed + 9) < o.snow * flat && px.get(m, y - 1) === '.') px.set(m, y - 1, 'w'); }
    return spots;
  }
  /* A whole tree without leaves: boughs as wood() takes them, with snow in the forks and on what lies level, their line, and then the branches that grow from them by themselves. o: as for branches(), and long: how long these are, each: how far from one to the next, line: false for none. */
  function bare(px, boughs, t, twig, seed, o) {
    const lines = wood(px, boughs, t, seed), starts = [];
    lines.forEach((l, n) => { const m = l.length - 1, w0 = boughs[n][0], w1 = boughs[n][1], dir = i => { const a = l[Math.max(0, i - 3)], b = l[Math.min(m, i + 3)]; return Math.atan2(b[0] - a[0], a[1] - b[1]); }, d = dir(m), long = o.long * clamp(m / 26, 0.7, 1.15); let side = hash(n, 5, seed) < 0.5 ? 1 : -1;
      starts.push([l[m][0], l[m][1], d + 0.06, long, w1 > 1.5 ? 1 : 0], [l[m][0], l[m][1], d - 0.62, long * 0.75, 0], [l[m][0], l[m][1], d + 0.66, long * 0.75, 0]);
      for (let i = Math.round(m * (o.from || 0.36)); i < m - 3; i += Math.round((o.each || 9) * (0.8 + 0.4 * hash(i, n, seed + 2)))) { starts.push([l[i][0], l[i][1], dir(i) + side * (0.72 + 0.4 * hash(i, n, seed + 1)), long * (1.05 - 0.35 * i / m), lerp(w0, w1, i / m) > 2.4 ? 1 : 0]); side = -side; } });
    if (o.line !== false) px.contour();
    if (o.snow) { const m = px.clone(), up = (x, y) => m.get(x, y) !== '.' && m.get(x, y - 1) === '.'; for (let y = 2; y < (o.floor || px.h - 8); y++) for (let x = 1; x < px.w - 1; x++) if (up(x, y)) { const flat = (up(x - 1, y) || up(x + 1, y) ? 1 : up(x - 1, y - 1) || up(x - 1, y + 1) ? 0.6 : 0) + (up(x + 1, y - 1) || up(x + 1, y + 1) ? 0.4 : 0), steep = m.get(x - 1, y - 2) !== '.' && m.get(x - 1, y + 2) === '.' || m.get(x + 1, y - 2) !== '.' && m.get(x + 1, y + 2) === '.'; if (flat && !steep && hash(x >> 2, y >> 2, seed + 8) < flat * o.snow * 1.5) { px.set(x, y, 'w'); if (flat > 0.9 && m.get(x, y + 2) !== '.') px.set(x, y + 1, 'O'); } } }
    return branches(px, starts.sort((a, b) => b[3] - a[3]), twig, seed, o);
  }
  /* n of these places, not too close to each other. */
  const spread = (l, n, gap, seed) => { const out = []; l.map((p, i) => [hash(i, 3, seed), p]).sort((a, b) => a[0] - b[0]).forEach(([, p]) => { if (out.length < n && out.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) >= gap)) out.push(p); }); return out; };
  /* How far the wind pushes what stands high above the ground at row base: nothing at the foot, by at the height high. */
  const leaning = (w, base, high, by) => { const b = [0, 0.4, 0.75, 1][w] * by; return y => b * Math.pow(clamp((base - y) / high, 0, 1.2), 1.3); };
  /* A crown in the wind: its clumps lean, and every leaf shows its light side for a moment. */
  const swayed = (blobs, lean) => blobs.map(b => [b[0] + lean(b[1]), ...b.slice(1)]);
  /* The same clumps for another tree of the kind: mirrored around mid, wider or higher. */
  const shaped = (blobs, mid, base, flip, wide, tall) => blobs.map(b => [mid + (b[0] - mid) * (flip ? -1 : 1) * (wide || 1), base + (b[1] - base) * (tall || 1), b[2] * (wide || 1), b[3] * (tall || 1), b[4], b[5]]);
  /* n places in a crown where fruit hangs, none too close to another, the same ones every time. */
  function places(blobs, n, gap, seed, edge) {
    const l = []; for (let i = 0; i < 400 && l.length < n; i++) { const b = blobs[(hash(i, 1, seed) * blobs.length) | 0], a = hash(i, 2, seed) * TAU, r = Math.sqrt(hash(i, 3, seed)) * (edge || 0.8), x = Math.round(b[0] + Math.cos(a) * r * b[2]), y = Math.round(b[1] + Math.sin(a) * r * b[3] + 1); if (l.every(p => Math.hypot(p[0] - x, (p[1] - y) * 1.15) >= gap)) l.push([x, y]); }
    return l;
  }
  /* Fruit at [x, y], its upper end in the middle, each with a shade on the leaves under it. */
  function fruit(px, spots, q, shade, lean) { spots.forEach(([x, y], i) => { const p = Array.isArray(q[0]) ? q[i % q.length] : q, u = Math.round(x + (lean ? lean(y) : 0)) - (p[0].length >> 1); p.forEach((r, j) => { for (let k = 0; k < r.length; k++) if (r[k] !== '.') { const c = px.get(u + k + 1, y + j + 1); if (c !== '.' && shade) px.set(u + k + 1, y + j + 1, shade); } }); px.stamp(u, y, p); }); }

  /* Snow on one thing, before it gets its line: deep where its upper edge is level, none where it is steep. */
  function whiten(p, deep, seed) {
    const top = []; for (let x = 0; x < p.w; x++) { let y = 0; while (y < p.h && p.get(x, y) === '.') y++; top.push(y); }
    for (let x = 1; x < p.w - 1; x++) { const y = top[x], s = Math.max(top[x - 1] - y, top[x + 1] - y, 0); if (y >= p.h || s > 2) continue; const n = s > 1 ? 1 : deep - (hash(x >> 1, y, seed || 1) < 0.35 ? 1 : 0); for (let j = 0; j < n; j++) if (p.get(x, y + j) !== '.') p.set(x, y + j, 'w'); if (n > 1 && p.get(x, y + n) !== '.') p.set(x, y + n, 'O'); if (!s && p.get(x, y - 1) === '.' && y > 1) p.set(x, y - 1, 'w'); }
    return p;
  }
  /* What already leans the way the wind blows gives in less. d: how far its tip is to the right. */
  const ease = d => 1 - Math.max(0, d) / 15;
  /* [layer 0 behind, 1 between, 2 in front, root, tip to the side, height, width at the root, hanging tip] */
  const GRASS = [
    [[0, -2, -8, 10, 3, 2], [0, 3, 8, 11, 3, 2], [0, -1, -4, 15, 3, 1], [0, 2, 4, 16, 3, 0], [1, 0, 0.5, 17, 3, 0], [1, -2, -7, 7, 3, 1], [1, 3, 7, 8, 3, 1], [2, -1, -4, 10, 3, 0], [2, 2, 3, 11, 3, 0], [2, 0, -1, 7, 3, 0]],
    [[0, -2, -5, 13, 3, 1], [0, 3, 6, 14, 3, 1], [0, 0, -1, 18, 3, 0], [0, 2, 2.5, 17, 3, 0], [1, -2, -6, 8, 3, 1], [1, 3, 6, 9, 3, 0], [1, -1, -3, 13, 3, 0], [2, 1, 1, 13, 3, 0], [2, -1, -3, 7, 3, 0], [2, 3, 4, 6, 2, 0]],
    [[0, -3, -8, 11, 3, 2], [0, -1, -6, 15, 3, 2], [0, 1, -2, 16, 3, 1], [0, 3, 6, 12, 3, 2], [1, -3, -7, 7, 3, 2], [1, 0, -3, 12, 3, 1], [1, 3, 7, 7, 3, 2], [2, 2, 2, 11, 3, 0], [2, -1, -4, 8, 3, 0], [2, 3, 4, 6, 2, 0]],
    [[0, -4, -5, 10, 3, 1], [0, -3, 0, 13, 3, 0], [0, 3, 3, 15, 3, 0], [0, 5, 5, 11, 3, 1], [1, -4, -4, 7, 3, 0], [1, 2, -2, 11, 3, 1], [1, 4, 3, 10, 3, 0], [2, -3, 2, 8, 3, 0], [2, 4, 5, 6, 2, 1], [2, 3, 0, 7, 2, 0]]];
  const PLUMES = [[[1, -5, 17], [2, 6, 15], [0, 1, 18]], [[-1, -3, 18], [3, 5, 16], [1, 1.5, 15]], [[0, -7, 14], [2, 2, 17], [2, 7, 12]], [[-3, -3, 15], [4, 4, 16], [3, 0, 13]]];
  const FINE = [[-1, -7, 13], [3, 7, 14], [0, -2, 16], [1, 3, 12], [-2, -9, 9], [2, 9, 8]];
  const TONES = [['gghh', 'ghhM', 'hMLj'], ['fggh', 'ghhM', 'hMLj'], ['bccd', 'cdde', 'cdEE'], ['TTRR', 'TRPP', 'RPQE']];
  G.defNode('tallgrass', plant(30, 24, (px, k, se, o, w) => {
    const by = [0, 1.3, 2.7, 4.2][w], share = 0.4 + 0.6 * o.full, x = 14, y = 22, dry = se === 3, t = TONES[se];
    const plumes = n => { if (se) some(PLUMES[k], o.full).forEach(([a, d, h], i) => { if (i % 2 === n) return; const lean = by * h / 14 * ease(d), [u, v] = blade(px, x + a, y, d, h - 3, 1, se === 1 ? 'gggg' : se === 2 ? 'cccc' : 'RRRR', { by: lean }), s = d + lean < 0 ? -1 : 1; ['1', '12', '122', '.23', '.32', '..3'].forEach((r, j) => r.split('').forEach((c, i) => { if (c !== '.') px.set(u + (i - 1) * s + (j < 1 ? s : 0), v - 4 + j, ['', 'QPR', 'EeP', 'EQP'][se][c - 1]); })); }); };
    FINE.forEach(([a, d, h], i) => { if (hash(i, k, 9) < 0.66) blade(px, x + a, y, d * (0.5 + 0.5 * share), h * share * (0.85 + 0.3 * hash(i, k, 8)), 1, t[i & 1 ? 0 : 1], { by: by * h / 13 * share * ease(d), hang: i & 1 }); });
    foot(px, x, y, 8, se, k); plumes(0);
    GRASS[k].forEach(([l, a, d, h, wide, hang], i) => { if (dry && i % 3 === 1) return; blade(px, x + a, y - (l ? 0 : 1), d * (0.5 + 0.5 * share), Math.round(h * share * (dry ? 0.8 : 1)), wide, t[l], { by: by * (0.7 + 0.5 * hash(i, k, 4)) * h / 14 * share * ease(d), hang: hang + (dry ? 1 : 0), root: (i + k) % 3 ? 'ggbT'[se] : 'ffa@'[se] }); });
    plumes(1); if (dry) heap(px, x - 7, x + 7, y + 1);
  }, { foot: 8 }));

  /* A pair of little leaves on a stalk that blade() has drawn: at(j) is its middle j rows above the root. */
  const sprig = (px, at, y, j, t) => px.set(at(j) - 1, y - j - 1, t[0]).set(at(j) - 2, y - j - 2, t[1]).set(at(j - 2) + 1, y - j + 1, t[0]).set(at(j - 2) + 2, y - j, t[1]);
  /* ------------------------------------------------------------------ flowers */
  const BLOOM = {
    tulip: `s.r.
      srrq
      srrq
      rrqp
      .qp.`, daisy: `.w.w.
      wwxww
      .wv2.
      .2.2.`, squill: `.o.
      onm
      .no
      onm
      nmn
      .m.`, primrose: `.xX.
      xuxv
      vxvt
      .vt.`, daffodil: `.xX..
      XxuvX
      .vuut
      xXvx.
      ..x..`, violet: `.A.B.
      zAzAB
      .zxz.
      ..y..`, anemone: `.ww1.
      wwxw1
      1wvw2
      .122.`, smock: `.B.C.
      BCBCq
      Cq.CB
      ..q..`, poppy: `.sr.r.
      srrrrq
      rrkkqq
      .rqqp.
      ..gg..`, corn: `o.o.n
      onmnn
      nmlmn
      .ngm.`, foxglove: `.B..
      .CB.
      BCq.
      .CBC
      BCqC
      CqBC
      .CqC
      CB.q
      Cq.C
      ...q`, mallow: `..i...
      .CB...
      .qCi..
      ..hCB.
      .CBqC.
      CBCh..
      qCqiCB
      .ihBCq
      CBhqC.
      qCih..
      .hihi.`, butter: `.xX
      xuv
      .v.`, bell: `.AB.
      zAAB
      zzAA
      z.z.`, aster: `.A.B.
      AzAzB
      .zxv.
      AzvzA
      .z.z.`, marigold: `.xvv.
      xvuvu
      vuvut
      .utt.`, sunflower: `..x.v..
      .xvxvv.
      xvbabvu
      .xabavu
      xvbabvu
      .vvuvu.
      ..v.u..`, dahlia: `.srr.
      srqrq
      rsrqq
      rqrqp
      .qqp.`, heather: `.B.
      CA.
      .Cz
      BA.
      .zA
      Az.`, snowdrop: `.hh..
      h..g.
      ..w13
      .ww12
      .w.13`, crocus: `A.B.
      zABA
      zAAz
      .xz.`, rose: `.w1B.
      wwxwA
      1xvxC
      .BCCq
      .gh..`
  }; Object.keys(BLOOM).forEach(q => { BLOOM[q] = rows(BLOOM[q]); });
  /* What blooms in each of the four beds, from spring to winter: the first kind stands high, the second one low. */
  const BEDS = [['tulip daisy', 'poppy daisy', 'aster butter', 'snowdrop snowdrop'], ['squill primrose', 'foxglove butter', 'marigold marigold', 'crocus crocus'], ['daffodil violet', 'bell butter', 'sunflower aster', 'snowdrop snowdrop'], ['smock anemone', 'mallow daisy', 'dahlia heather', 'rose rose']].map(l => l.map(q => q.split(' ')));
  /* [to the side, height, 0 the high kind or 1 the low one], the last to be picked first */
  const SPOTS = [[[-1, 13, 0], [7, 6, 1], [-7, 9, 0], [5, 11, 0], [-3, 5, 1]], [[2, 13, 0], [-6, 6, 1], [-4, 11, 0], [8, 7, 1], [1, 5, 1]], [[-3, 12, 0], [4, 5, 1], [4, 14, 0], [-8, 6, 1], [9, 8, 1]], [[1, 11, 0], [-5, 6, 1], [6, 13, 0], [-7, 10, 1], [5, 5, 1]]];
  /* [root, tip to the side, height, width, hanging tip, 0 behind to 2 in front] */
  const LEAVES = [
    [[-3, -5, 8, 3, 1, 0], [3, 5, 9, 3, 1, 0], [0, -2, 9, 3, 0, 1], [2, 1, 7, 3, 0, 1], [-2, -4, 5, 3, 0, 2], [3, 4, 5, 3, 0, 2]],
    [[-3, -6, 6, 3, 1, 0], [3, 6, 5, 3, 1, 0], [-2, -4, 8, 3, 1, 1], [2, 4, 8, 3, 0, 1], [0, 1, 6, 3, 0, 2], [-1, -3, 4, 3, 0, 2], [3, 4, 4, 2, 0, 2]],
    [[-3, -5, 10, 2, 1, 0], [2, 5, 11, 2, 1, 0], [-1, -2, 12, 2, 0, 0], [1, 1, 10, 2, 0, 1], [3, 5, 7, 2, 0, 1], [-3, -6, 6, 2, 1, 1], [0, -1, 7, 2, 0, 2], [2, 2, 6, 2, 0, 2], [-2, -3, 5, 2, 0, 2]],
    [[-4, -4, 6, 3, 1, 0], [4, 5, 7, 3, 0, 0], [1, 3, 8, 3, 0, 1], [-2, -2, 8, 3, 0, 1], [-1, 1, 5, 3, 0, 2], [4, 3, 4, 3, 0, 2], [-4, -3, 4, 2, 0, 2]]];
  G.defNode('flowers', plant(30, 24, (px, k, se, o, w) => {
    const by = [0, 0.9, 1.8, 2.8][w], x = 15, y = 22, kinds = BEDS[k][se], left = some(SPOTS[k], o.full).filter((q, i) => se < 3 || i < 4), t = [['gghh', 'ghhM', 'hMLj'], ['fggh', 'ghhM', 'hMLj'], ['gghM', 'ghMR', 'hMPE'], ['gghh', 'ghhM', 'hMLj']][se];
    LEAVES[k].forEach(([a, d, h, wide, hang, l], i) => { if (se === 3 && i % 2) return; blade(px, x + a, y - (l ? 0 : 1), d, h, wide, t[l], { by: by * h / 16, hang, root: (i + k) % 3 ? 'g' : 'f' }); });
    left.slice().sort((p, q) => q[1] - p[1]).forEach(([d, h, low]) => {
      const q = BLOOM[kinds[low]], tall = q.length > 8, b = by * (h + q.length) / 14 * ease(d), foot = tall ? Math.max(3, h - 7) : se === 3 ? Math.round(h * 0.5) + 1 : h, [u, v, at] = blade(px, x + d * 0.4, y - 1, d * 0.6, foot, 1, 'hhhh', { by: b * (tall ? 0.4 : 1) }), hw = q[0].length >> 1;
      if (!tall && h > 7) sprig(px, at, y - 1, h - 5, 'hM');
      if (tall) px.nod(q, u - 2, v, b * 0.6); else px.stamp(u - hw, v - q.length + 1, q);
    });
    if (se === 3) heap(px, x - 7, x + 7, y + 1);
  }, { flat: true }));

  /* ------------------------------------------------------------------ reeds: long blades that hang over, and brown heads on stems as high as a man */
  const REED = { blades: [[0, -3, -8, 17, 3, 2], [0, 4, 8, 18, 3, 3], [0, 0, -4, 23, 3, 1], [1, -2, -9, 11, 3, 3], [1, 3, 3, 21, 3, 1], [1, 4, 9, 11, 3, 2], [2, -1, -5, 14, 3, 2], [2, 2, 5, 15, 3, 2], [2, 0, 1, 11, 3, 0], [2, 3, 7, 7, 3, 1]],
    heads: [[[0, -1, 25], [3, 5, 22], [-2, -6, 19], [1, 2.5, 17]], [[1, 2, 25], [-1, -4, 23], [3, 7, 19], [0, -1, 18]], [[-1, -3, 25], [2, 3, 23], [-3, -8, 18], [3, 7, 16]], [[2, 4, 26], [0, 0, 22], [-2, -5, 21], [3, 8, 17]]],
    club: rows(`.e.
      .d.
      dcb
      dcb
      dcb
      dcb
      cba
      .b.`), plume: rows(`...1.
      ..11.
      .1122
      1.12.
      11223
      .1223
      1.23.
      .223.
      ..3..`), iris: rows(`..X..
      .xXv.
      XxvxX
      xv.vx
      .xvu.
      ..g..`) };
  G.defNode('reeds', plant(36, 34, (px, k, se, o, w) => {
    const by = [0, 2.4, 5, 8][w], x = 15.5, y = 32, dry = se === 3, share = 0.5 + 0.5 * o.full, t = [['fggh', 'ghhM', 'gMLj'], ['fggh', 'fghh', 'gMLj'], ['abcc', 'bcdd', 'cdeE'], ['@TTR', 'TRRP', 'RPQE']][se], n = k === 3 ? REED.plume.map(r => r.replace(/[123]/g, c => ['Azy', 'AzV', 'QPR', 'EQP'][se][c - 1])) : REED.club;
    foot(px, x + 1, y, 11, se, k);
    const heads = some(REED.heads[k], o.full).map(([a, d, h]) => [a, d, h - (dry ? 1 : 0)]), stalk = ([a, d, h]) => blade(px, x + a, y - 1, d, h - 6, 2, dry ? 'TRPP' : se === 2 ? 'bcdd' : 'fghh', { by: by * h / 24 * ease(d) }), leaf = l => REED.blades.forEach(([q, a, d, h, wide, hang], i) => { if (q !== l || dry && i % 2) return; blade(px, x + (k & 1 ? 1 - a : a), y - (l ? 0 : 1), (k & 1 ? -d : d) * (0.6 + 0.4 * share), h * share * (0.88 + 0.24 * hash(i, k, 5)), wide, t[l], { by: by * (0.6 + 0.5 * hash(i, k, 6)) * h / 20 * ease(k & 1 ? -d : d), hang, root: (i + k) % 3 ? 'ggbT'[se] : 'ffa@'[se] }); });
    leaf(0); const tops = heads.map(stalk); leaf(1); if (se < 2 && k === 2) { const [u, v] = blade(px, x + 1, y, 1, 14, 2, 'ghhh', { by: by * 0.6 }); px.stamp(u - 2, v - 5, REED.iris); } leaf(2);
    tops.forEach(([u, v]) => { px.nod(n, u - (n[0].length > 3 ? 2 : 1), v, by * 0.3); if (dry) px.set(u + Math.round(by * 0.3), v - n.length, 'w').set(u - 1 + Math.round(by * 0.25), v - n.length + (k === 3 ? 2 : 3), 'w'); });
    if (dry) heap(px, x - 8, x + 9, y + 1, 2.4);
  }, { foot: 9 }));

  /* ------------------------------------------------------------------ flax and wild grain: slender stems side by side, a head on each. [root, tip to the side, height], the last to be picked first */
  const STAND = [
    [[0, 1, 17], [-3, -6, 14], [3, 7, 14], [-1, -3, 16], [2, 4, 16], [-2, -8, 10], [3, 9, 10], [0, -1, 13]], [[1, 2, 17], [-2, -5, 15], [2, 6, 15], [-1, -2, 17], [-3, -8, 12], [3, 9, 12], [1, 4, 12], [-1, -4, 11]],
    [[-1, -3, 17], [2, 3, 16], [-3, -7, 14], [0, 0, 15], [3, 7, 15], [-2, -5, 11], [3, 9, 11], [1, 4, 12]], [[0, -1, 18], [2, 5, 15], [-2, -6, 15], [1, 2, 16], [3, 8, 13], [-3, -9, 12], [-1, -4, 13], [2, 5, 11]]];
  function stand(px, k, se, o, x, y, by, stalk, head) {
    const left = Math.round(8 * o.full), dry = se === 3; foot(px, x + 0.5, y, 10, se, k);
    const tops = STAND[k].map(([a, d, h], i) => {
      const cut = i >= left, high = cut ? 3 + (i & 1) : Math.round(h * (dry ? 0.85 : 1)); if (dry && (cut || i > 4)) return null;
      const lean = by * (0.75 + 0.4 * hash(i, k, 7)) * ease(d), t = blade(px, x + a * 1.3, y - (i & 1), d * (cut ? 0.2 : 1) - a * 0.3, high, 1, stalk[i % stalk.length], { by: cut ? 0 : lean, root: 'ggbT'[se] }); if (cut) { px.set(t[0], t[1], dry ? 'P' : 'E'); return null; }
      if (h > 12 && !dry) sprig(px, t[2], y - (i & 1), 6 + (i % 3), stalk[i % stalk.length].slice(1, 3)); return [t[0], t[1], i, lean];
    }).filter(Boolean);
    [[-3, -5, 6, 2, 0], [3, 5, 6, 2, 0], [-1, -3, 7, 2, 0], [2, 3, 5, 2, 0]].forEach(([a, d, h, wide], i) => { if (!dry) blade(px, x + a, y, d, h, wide, ['ghhM', 'ghhM', 'bcde'][se], { by: by * 0.3, root: 'ggb'[se] }); });
    tops.forEach(t => head(...t)); if (dry) heap(px, x - 7, x + 7, y + 1);
  }
  const FLAX = { bloom: rows(`.on.
      oxnm
      .nm.`), bud: rows(`.n.
      .n.
      .g.`), pod: rows(`.e.
      edc
      .c.`) };
  G.defNode('flaxpatch', plant(32, 24, (px, k, se, o, w) => stand(px, k, se, o, 14.5, 22, [0, 1.4, 3, 4.8][w], se === 3 ? ['RRRR', 'TTRR'] : se === 2 ? ['dddd', 'cccd', 'MMdd'] : ['hhhh', 'MMMM', 'gghh'], (u, v, i) => { const q = se === 3 || se === 2 && i % 4 ? FLAX.pod : se === 0 && i % 3 === 2 ? FLAX.bud : FLAX.bloom; px.stamp(u - 1, v - 2, q); if (se === 3) px.set(u, v - 3, 'w'); }), { foot: 8 }));
  const EAR = rows(`..4.4
      .4.4.
      ..1..
      .12..
      .123.
      ..23.
      .123.
      ..23.
      .123.
      ..23.
      ..3..`);
  G.defNode('wildgrain', plant(34, 28, (px, k, se, o, w) => stand(px, k, se, o, 15, 26, [0, 1.6, 3.4, 5.2][w], se === 3 ? ['RRRR', 'PPRR'] : se === 2 ? ['dddd', 'cccd', 'eedd'] : ['hhhh', 'MMMM', 'gghh'], (u, v, i, lean) => { const s = u < 15 + lean ? -1 : 1; px.nod(EAR.map(r => r.replace(/[1-4]/g, c => ['jLhM', 'xeRL', 'xvte', 'EPRP'][se][c - 1])), u - 2, v + 3, lean * 0.3 + s * 1.4); if (se === 3) px.set(u + s, v - 6, 'w'); }), { foot: 8 }));

  /* One broad leaf from where it is held, x, y, in the direction a (0 to the right, a quarter turn up is -PI / 2), long and wide in pixels. t: [edge in the shade, darker half, lighter half, rib]. inner: that part of it lies in the shade of what is above. */
  function leaf(px, x, y, a, long, wide, t, inner) {
    const c = Math.cos(a), s = Math.sin(a), up = c * 0.6 - s * 0.75 > 0 ? 1 : -1; /* the half that looks at the sun */
    const ex = x + c * long, ey = y + s * long, r = wide / 2 + 1; for (let v = Math.floor(Math.min(y, ey) - r); v <= Math.max(y, ey) + r; v++) for (let u = Math.floor(Math.min(x, ex) - r); u <= Math.max(x, ex) + r; u++) {
      const dx = u - x, dy = v - y, l = (dx * c + dy * s) / long, q = dx * s - dy * c; if (l < 0 || l > 1.02) continue; const w = wide / 2 * Math.sin(Math.PI * Math.pow(l, 0.72)) + 0.28; if (Math.abs(q) > w) continue;
      const n = l < 0.86 && Math.abs(q) < 0.45 && wide > 2.4 ? 3 : q * up > 0 ? 2 : Math.abs(q) > w - 0.9 ? 0 : 1; px.set(u, v, t[inner && l < inner ? Math.max(0, n - (l < inner * 0.6 ? 2 : 1)) : n]);
    }
    return px;
  }
  /* ------------------------------------------------------------------ herbs: lavender, chamomile, sage and wort. tips: [root, to the side, height], the last to be picked first */
  const HERB = [
    { stalk: 'NNNM', tip: `.B.
      BA.
      .Az
      BAz
      .Az
      AAz
      .z.`, dry: `.w.
      Z4.
      .Z4
      .4.`, tips: [[0, 0, 13], [-2, -8, 8], [2, 6, 11], [-1, -4, 12], [1, 3, 13], [3, 9, 7], [-2, -6, 11], [0, -1.5, 9]] },
    { stalk: 'hhhM', tip: `.w1.
      wxv1
      .12.`, dry: `.w.
      dcb
      .b.`, tips: [[0, 1, 14], [-2, -8, 8], [2, 6, 11], [-1, -4, 12], [2, 9, 7], [-1, -1, 9], [1, 4, 8]] },
    { stalk: 'NNNN', tip: `.o.
      onA
      .nz
      onA
      nzz
      .z.`, dry: `.w.
      cb.
      .cb
      .b.`, tips: [[1, 1, 13], [-1, -4, 11], [2, 6, 10]] },
    { stalk: 'WWhh', tip: `.x..
      xXv.
      .vxv
      xvXu
      .vu.`, dry: `.w.
      WbV
      .V.`, tips: [[0, 0, 13], [-2, -7, 9], [2, 5, 12], [2, 9, 7], [-1, -4, 11]] }]; HERB.forEach(h => { h.tip = rows(h.tip); h.dry = rows(h.dry); });
  /* the leaves of sage: [root to the side, up, direction in turns, long, wide, 0 behind to 2 in front] */
  const SAGE = [[-1, 4, -0.33, 8, 4, 0], [1, 4, -0.18, 8, 4, 0], [0, 4, -0.25, 9, 4, 0], [-2, 3, -0.42, 8, 4, 0], [2, 3, -0.09, 8, 4, 0], [-1, 3, -0.37, 6, 4, 1], [1, 3, -0.13, 6, 4, 1], [-2, 2, -0.47, 7, 4, 1], [2, 2, -0.03, 7, 4, 1], [0, 3, -0.27, 6, 4, 2], [-1, 2, -0.43, 5, 4, 2], [1, 2, -0.06, 5, 4, 2]];
  /* In winter a cushion is a mound of snow, with a few leaves showing at its foot and the dry stalks sticking out. */
  const mound = (px, x, y, tips, h, by) => {
    const stems = tips.filter((t, i) => i < 4).map(([a, d, high]) => [blade(px, x + a * 1.4, y - 2, d * 0.7, high - h.dry.length + 1, 1, 'RRRR', { by: by * 0.6 }), high]);
    for (let u = -7; u <= 7; u++) { const top = Math.round(4.6 * Math.sqrt(1 - u * u / 60) + (hash(u >> 1, 5, 3) - 0.5)); for (let j = 0; j <= top; j++) px.set(x + u, y - j, j === 0 ? '1' : u > 3 || j < 2 ? (u > 5 ? '1' : 'O') : 'w'); }
    [[-6, 1], [-3, 4], [3, 4], [6, 2]].forEach(([a, j], i) => px.stamp(x + a - 1, y - j - 1, i % 2 ? ['.N.', 'M2N'] : ['N.g', '2NM'])); stems.forEach(([[u, v]]) => px.stamp(u - 1, v - h.dry.length + 1, h.dry));
  };
  G.defNode('herbs', plant(32, 24, (px, k, se, o, w) => {
    const h = HERB[k], by = [0, 0.8, 1.7, 2.6][w], x = 15, y = 22, picked = o.full < 0.2, dry = se === 3, tips = some(h.tips, dry ? Math.min(o.full, 0.7) : o.full), low = picked ? 0.55 : dry ? 0.75 : 1, lean = q => by * q / 12;
    if (dry) { mound(px, x, y, tips, h, by); return; }
    foot(px, x, y, k ? 7 : 5, se, k); const stem = ([a, d, high], i) => blade(px, x + a, y - 1, d, high - (h.tip.length > 4 ? 4 : 2) - (dry ? 3 : 0), 1, dry ? 'RRRR' : h.stalk, { by: lean(high) * ease(d) }), stems = tips.map(stem);
    if (k === 0) for (let l = 0; l < 3; l++) for (let i = 0; i < 7 - l; i++) { const a = ((i + 0.5) / (7 - l) * 2 - 1) * (1 - l * 0.12) + (hash(i, l, 3) - 0.5) * 0.16, high = (9 - l * 2) * (1 - 0.35 * a * a) * low; blade(px, x + a * 2.6, y - (l < 2 ? 1 : 0), a * 6.4, high + 1, 2, [['gNNM', 'gNMM', 'NMHH'], ['gNNM', 'gNMM', 'NMHH'], ['gNNM', 'gNMR', 'NMQQ'], ['4N33', 'N322', '321w']][se][l], { by: lean(high), root: l ? 'g' : 'f' }); }
    if (k === 1) for (let i = 0; i < 15; i++) { const a = (i + 0.5) / 15 * 2 - 1, q = (i * 7) % 15, high = (5 + 5 * hash(q, 1, 4)) * low, t = blade(px, x + a * 3, y - 1, (a * 9 + (hash(q, 2, 4) - 0.5) * 3), high, 1, [['hhhM', 'gghh', 'MMLj'], ['gghh', 'gghh', 'hMLj'], ['hhMM', 'bccd', 'MMPQ'], ['4433', '3322', '332w']][se][q % 3], { by: lean(high) }); if (q % 3 !== 1) px.set(t[2](high >> 1) + (a < 0 ? -1 : 1), y - 2 - (high >> 1), 'MMP2'[se]); }
    if (k === 2) SAGE.forEach(([a, up, turn, long, wide, l], i) => { if (picked && i % 2) return; const t = turn * TAU + lean(long) * 0.05; leaf(px, x + a, y - up, t, long * (0.8 + 0.2 * low), wide, [['gNNM', 'gNMH', 'NMHO'], ['gNNM', 'gNMH', 'NMHO'], ['yNNM', 'yzNH', 'NMHE'], ['4N32', '4321', '321w']][se][l]); });
    if (k === 3) [[0, -0.5, 10], [-1, -4, 9], [1, 4, 9], [-2, -7, 6], [2, 7, 6], [-1, -2, 7], [1, 2, 6]].forEach(([a, d, high], i) => { high = Math.round(high * low); const t = blade(px, x + a, y - (i & 1), d, high, 1, dry ? 'bbbb' : 'gggh', { by: lean(high) }), c = [['ghM', 'hMLj'], ['ghM', 'hMLj'], ['VWt', 'WtJe'], ['4N3', '321w']][se][i > 3 ? 1 : 0]; for (let j = 2; j <= high; j += 2) { const u = t[2](j), v = y - (i & 1) - j; px.set(u - 1, v, c[1]).set(u - 2, v - 1, c[c.length - 1]).set(u + 1, v, c[0]).set(u + 2, v - 1, c[1]); } });
    tips.forEach(([a, d, high], i) => { const [u, v] = stems[i], q = dry ? h.dry : h.tip; px.nod(q, u - 1, v + (q.length > 4 ? 2 : 0), lean(high) * ease(d) * (q.length > 4 ? 0.5 : 0)); });
    if (dry) heap(px, x - 7, x + 7, y + 1, 1.6);
  }, { flat: true }));

  /* ------------------------------------------------------------------ wild roots: carrots, turnips, parsnips and beets, round shoulders above loose earth. Each of the three is dug out by itself and leaves a hole */
  const ROOT = [
    { root: `.xvu.
      xvvut
      vuvut
      uvutW
      .utW.`, leaf: 'fern', t: ['ghMj', 'ghMj', 'hMPE', 'TRP1'] }, { root: `.BAz.
      BAAzz
      wAzz3
      ww123
      .123.`, leaf: 'broad', t: ['ghMj', 'fghj', 'hMPE', 'TRP1'] }, { root: `.EEe.
      EEeed
      EeEdd
      eeedR
      .edR.`, leaf: 'broad', t: ['gNhj', 'gNhj', 'bcde', 'TRP1'] }, { root: `.srq.
      srrqq
      rqrqp
      rqqpp
      .qpp.`, leaf: 'broad', t: ['fghr', 'fghr', 'VhMr', 'TRP1'] }]; ROOT.forEach(q => { q.root = rows(q.root); });
  G.defNode('rootpatch', plant(30, 24, (px, k, se, o, w) => {
    const q = ROOT[k], left = Math.round(o.full * 3), by = [0, 0.7, 1.5, 2.3][w], t = q.t[se], dry = se === 3, spots = [[7, 16, 2], [21, 16, 1], [14, 19, 0]]; if (k & 1) spots.reverse();
    for (let y = 14; y < 23; y++) for (let x = 1; x < 29; x++) { const a = (x - 14.2) / 13.2, b = (y - 18.4) / 4.2, d = a * a + b * b + (hash(x >> 1, y, 4) - 0.5) * 0.3; if (d < 1) px.set(x, y, dry && b < 0.2 + hash(x >> 2, y, 6) * 0.6 ? (hash(x >> 1, y, 5) < 0.2 ? '1' : 'w') : hash(x >> 1, y, 5) < 0.16 ? 'R' : b > 0.45 || d > 0.8 ? '@' : hash(x >> 1, y >> 1, 8) < 0.3 ? '@' : 'T'); }
    spots.sort((m, n) => m[1] - n[1]).forEach(([x, y, n], i) => {
      if (n >= left) { px.oval(x, y, 3, 1.3, 'a').rect(x - 2, y - 1, 4, 1, 'k').set(x - 4, y, 'R').set(x + 4, y + 1, 'P').set(x + 3, y - 1, 'R'); return; }
      const high = dry ? 0.6 : 1; px.rect(x - 3, y + 1, 7, 1, '@').rect(x - 2, y + 2, 5, 1, 'a');
      const fronds = [[-0.42, 7, 0], [-0.08, 7, 0], [-0.33, 9, 0], [-0.17, 9, 0], [-0.25, 10, 0], [-0.38, 6, 1], [-0.12, 6, 1], [-0.29, 7, 1], [-0.2, 6, 1]];
      fronds.forEach(([a, long, l], j) => {
        if (dry && Math.abs(a + 0.25) < 0.1) return; const r = (a + (hash(i, j, k) - 0.5) * 0.05) * TAU, L = long * high; if (q.leaf === 'broad') { leaf(px, x, y - 3, r + by * 0.06, L, 3.6 + (j % 2), l ? [t[0], t[1], t[2], t[3]] : [t[0], t[0], t[1], t[2]]); return; }
        const p = blade(px, x, y - 3, Math.cos(r) * L, -Math.sin(r) * L, 1, l ? t[1] + t[1] + t[2] + t[3] : t[0] + t[0] + t[1] + t[1], { by: by * L / 10 }); for (let m = 2; m < -Math.sin(r) * L; m += 2) { const u = p[2](m); px.set(u - 1, y - 4 - m, l ? t[2] : t[1]).set(u + 1, y - 3 - m, t[1]); if (m < 6) px.set(u - 2, y - 5 - m, l ? t[3] : t[1]).set(u + 2, y - 4 - m, t[2]); }
      });
      px.stamp(x - 2, y - 3, q.root); if (dry) px.rect(x - 1, y - 3, 3, 1, 'w');
    });
  }, { flat: true }));

  /* ------------------------------------------------------------------ mushrooms: ceps, chanterelles, parasols and russulas, in moss and old leaves. Caps: 1 (dark) to 5 (light), stalks: 6 (light) to 8, 9 the underside */
  const CAPS = { big: rows(`...33333...
      ..3444443..
      .345554443.
      23455444332
      23444443322
      12333333221
      .119999911.
      ...66778...
      ...66778...
      ..666778...
      ..6667788..
      ..6677788..
      ...77888...`), mid: rows(`..3333..
      .344443.
      34554432
      23444332
      12333221
      .199991.
      ..6678..
      ..6678..
      .667788.
      .677788.`), small: rows(`..33..
      .3543.
      344322
      123321
      .1991.
      ..67..
      ..678.
      ..778.`), cup: rows(`3.....33.
      4544.4543
      244545432
      .1344432.
      ..23332..
      ...333...
      ...342...
      ...342...
      ..3432...`), cupling: rows(`34.443
      .24443
      ..232.
      ..33..
      ..32..
      .332..`), high: rows(`.....33.....
      ....3333....
      ..33454333..
      .3452444243.
      245444344432
      123432343221
      .1199999911.
      .....67.....
      .....67.....
      ....6678....
      .....67.....
      .....67.....
      .....67.....
      .....678....
      ....6678....`), bud: rows(`..33..
      .3443.
      .3432.
      .2321.
      .1221.
      ..67..
      ..67..
      ..67..
      ..678.`) };
  const SHROOMS = [{ t: 'bcdeEwUZY', l: [['big', 7, 5], ['mid', 0, 9], ['small', 17, 11], ['small', 13, 12]] }, { t: 'WtuvxEedt', l: [['cup', 8, 9], ['cup', 1, 11], ['cupling', 16, 13], ['cupling', 7, 14]] }, { t: 'TRPQUUYZY', l: [['high', 7, 3], ['bud', 2, 10], ['mid', 16, 9], ['small', 12, 12]] }, { t: 'pqrsSwU2Y', l: [['mid', 4, 7], ['mid', 13, 9], ['small', 1, 12], ['small', 10, 12]] }];
  G.defNode('mushrooms', plant(28, 22, (px, k, se, o, w) => {
    const q = SHROOMS[k], left = some(q.l, o.full), dry = se === 3;
    left.slice().sort((a, b) => a[2] + CAPS[a[0]].length - b[2] - CAPS[b[0]].length).forEach(([n, x, y]) => { const p = new G.Px(28, 22).stamp(x + 2, y, CAPS[n].map(r => r.replace(/[1-9]/g, c => q.t[c - 1]))); if (dry) whiten(p, 2, k); px.blit(rim(p), 0, 0); });
    if (left.length < 4) q.l.slice(left.length).forEach(([n, x, y]) => px.stamp(x + 2 + (CAPS[n][0].length >> 1) - 1, y + CAPS[n].length - 2, ['Uw', 'YZ']));      /* cut stalks */
    for (let i = 0; i < 16; i++) { const u = 3 + Math.round(hash(i, k, 1) * 21), v = 19 + Math.round(hash(i, k, 2) * 2), c = dry ? 'w1O' : se === 2 ? 'uvtWh' : 'hMgLh'; px.set(u, v, c[i % c.length]); if (i % 3 && !dry) px.set(u, v - 1, se === 2 && i % 2 ? 'x' : 'hML'[i % 3]); else px.set(u + 1, v, c[i % c.length]); }
    if (w && !dry) px.set(4 + w * 2, 17 - w, se === 2 ? 'v' : 'j').set(5 + w * 2, 17 - w, se === 2 ? 'u' : 'L');
  }, { flat: true }));

  /* No single pixels of daylight between stems and boughs. */
  const mend = (px, y0, y1, c) => { for (let y = y0; y < y1; y++) for (let x = 1; x < px.w - 1; x++) if (px.get(x, y) === '.' && (px.get(x - 1, y) !== '.') + (px.get(x + 1, y) !== '.') + (px.get(x, y - 1) !== '.') + (px.get(x, y + 1) !== '.') > 2) px.set(x, y, c); };
  /* ================================================================== the old tree */
  /* The landmark of the garden, and older than everybody: a trunk that has turned around itself like a rope, roots that snake over the ground, a hollow somebody lives in, boughs as thick as other trees, and vines that hang to the ground. */
  const OLD = { x: 51, base: 99,
    crown: [[49, 27, 27, 19, -0.44], [23, 34, 17, 12, -0.4], [76, 35, 16, 12, -0.44], [49, 10.5, 14, 7.6, 0.07, 1], [33, 13.5, 12, 7.6, 0.07], [65, 14, 12, 7.6, 0.03, 1], [21.5, 21.5, 11, 7.8, 0.05, 2], [77.5, 23, 11, 7.8, -0.03, 1], [49.5, 21, 13, 7.8, 0.04, 2], [35, 25.5, 11, 7.4, 0.03], [63, 26.5, 11, 7.4, -0.02, 2], [11.5, 31, 8.5, 7, 0.04], [87.5, 33, 8, 7, -0.07, 2], [24, 33.5, 10, 7, 0.02, 1], [74.5, 35, 10, 7, -0.05], [49, 33, 12, 7, 0.01, 1], [8.5, 40.5, 6.4, 6, 0, 2], [91, 43, 5.8, 6, -0.1, 1], [19, 43.5, 9, 6, -0.02], [36.5, 38, 9, 6, -0.02, 2], [61.5, 39, 9, 6, -0.05, 1], [80, 45, 9, 6, -0.1, 2], [28.5, 47, 7, 4.4, -0.05, 1], [70, 48, 7, 4.4, -0.1], [47, 41, 8, 4.6, -0.06]],
    ramps: [['fghij', 'ghiij', 'fghij'], ['fghij', 'fghij', 'fghMj'], ['VWtuv', 'btuvx', 'pqtuv']],
    boughs: [[8, 3.2, [46, 66], [38, 57], [27, 51], [14, 47]], [8, 3.2, [52, 66], [60, 57], [71, 52], [85, 48]], [7, 3, [47, 62], [41, 50], [34, 38]], [7, 3, [51, 62], [58, 50], [65, 38]], [6, 3, [49, 60], [50, 48], [49, 34]]],
    bare: [[3, 1.1, [27, 51], [19, 41], [10, 34]], [3, 1.1, [34, 40], [28, 28], [20, 18]], [3, 1.1, [35, 37], [38, 24], [35, 11]], [3, 1.1, [49, 37], [46, 23], [48, 9]], [2.6, 1.1, [50, 32], [56, 22], [60, 11]], [3, 1.1, [65, 40], [70, 28], [77, 19]], [3, 1.1, [72, 51], [81, 41], [89, 34]], [2.4, 1.1, [58, 50], [63, 42], [72, 36]]],
    roots: [[6, 1.2, [40, 86], [29, 89], [19, 93], [7, 93.5]], [6, 1.2, [59, 86], [70, 89], [80, 93], [92, 93]], [5, 1.4, [40, 88], [33, 94], [22, 97.4]], [5, 1.4, [59, 88], [66, 94], [77, 97.4]], [5, 1.6, [45, 90], [42, 95], [34, 99]], [5, 1.6, [54, 90], [57, 95], [65, 99]], [4.4, 2, [49.5, 90], [50, 95], [48, 99.4]]],
    vines: [[8, 45, 15], [16, 48, 27], [25, 50, 13], [33, 49, 19], [66, 51, 17], [77, 50, 29], [86, 48, 19], [93, 47, 11]],
owl: [rows(`.Z...4.
      ZUZ2Z34
      Z44244Z
      Z2UvU2Z
      .U1Z1Z.
      .ZU1Z4.
      .4Z2Z4.`), rows(`.Z...4.
      ZUZ2Z34
      ZxkZxkZ
      ZvkUvkZ
      .UZvZZ.
      .ZU1Z4.
      .4Z2Z4.`)] };
  /* The strands of the trunk wind around it; each is a small round thing of its own on the large one. */
  function rope(px, x, y0, y1, seed) {
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / (y1 - y0), mid = x + Math.sin(y * 0.11) * 1.1, half = 9.4 + 4.4 * Math.pow(1 - t, 2.6) + 9.5 * Math.pow(t, 3.4);
      for (let u = Math.ceil(mid - half); u <= mid + half; u++) {
        const a = clamp((u - mid) / half, -1, 1), q = Math.asin(a) * 1.75 + (y1 - y) * 0.055 + 0.25 * Math.sin(y * 0.13), f = q - Math.floor(q), s = f * 2 - 1, k = Math.floor(q);
        let v = 0.5 - 0.56 * a - 0.34 * s + (hash(k + 9, Math.floor(y / 5 + hash(k + 9, 1, seed) * 4 + f), seed) - 0.5) * 0.22; if (s > 0.72) v -= 0.55; else if (s < -0.86) v -= 0.1;
        px.set(u, y, 'abcde'[v > 1.02 ? 4 : v > 0.66 ? 3 : v > 0.24 ? 2 : v > -0.16 ? 1 : 0]);
      }
    }
  }
  G.defNode('oldtree', plant(104, 105, (px, k, se, o, w) => {
    const X = OLD.x, flip = k & 1, m = l => l.map(q => q.map((p, i) => i < 2 ? p : [flip ? 2 * X - p[0] - 2 : p[0] + 2, p[1] + 3])), lean = leaning(w, OLD.base, 92, 2), dark = se === 2 ? 'a' : 'f', at = u => flip ? 2 * X - u - 2 : u + 2;
    const foot = () => {
      px.oval(X, 95, 16, 5, 'a'); wood(px, m(OLD.roots.slice(0, 2)), 'abcde', 3); rope(px, X + 0.5, 63, 94, 5); wood(px, m(OLD.roots.slice(2)), 'abcde', 4);
      const h = at(53) - 3; px.oval(h + 3, 78.5, 5.6, 7.4, 'b').oval(h + 3, 79, 4.6, 6.4, 'k'); [[-3, 77], [-3, 76], [-2, 74], [-1, 73], [0, 72], [1, 71], [2, 71], [3, 71]].forEach(([u, v], i) => px.set(h + u, v, i % 3 ? 'e' : 'd')); px.stamp(h, 78, OLD.owl[w > 1 ? 1 : 0]);      /* it opens its eyes when the wind blows */
      if (se < 3) for (let i = 0; i < 30; i++) { const u = Math.round(28 + hash(i, k, 1) * 48), v = Math.round(81 + hash(i, k, 2) * 20); if ('bcd'.includes(px.get(u, v)) && !'k.'.includes(px.get(u, v - 1))) px.set(u, v, 'h').set(u, v + 1, 'g').set(u - 1, v, i % 3 ? 'h' : 'i'); }
    };
    if (o.cut) {                                                       // somebody has taken it down: the roots still hold on to the ground, and one could count the rings until evening
      px.oval(X, 95, 16, 5, 'a'); wood(px, m(OLD.roots), 'abcde', 4); for (let y = 80; y < 97; y++) for (let x = X - 15; x <= X + 15; x++) { const u = (x - X) / 15, low = 92 + 4 * Math.sqrt(Math.max(0, 1 - u * u)); if (y <= low) px.set(x, y, 'eddccbba'[Math.min(7, Math.floor((u + 1) * 3.4 + (hash(x, k, 9) < 0.3 ? 1 : 0)))]); }
      px.oval(X, 80, 15, 5, 'b').oval(X, 80, 14, 4.3, 'E').oval(X, 80, 11, 3.3, 'e').oval(X, 80, 10, 2.9, 'E').oval(X, 80, 7, 2, 'e').oval(X, 80, 6, 1.6, 'E').oval(X, 80, 2.4, 0.8, 'd'); if (se === 3) px.oval(X, 79.6, 13, 3.6, 'w'); px.contour();
      turf(px, [[14, 100], [29, 103, 1], [42, 104], [61, 104, 1], [75, 103], [90, 100, 1]], se); return;
    }
    if (se === 3) {
      foot(); bare(px, m(OLD.boughs.concat(OLD.bare)), 'abcde', ['b', 'T', 'Z', 'c'], 40 + k, { long: 13, each: 9, up: 0.014, waver: 0.34, snow: 0.6, floor: 69, deep: 2, forks: [0.34, 0.58, 0.82], less: 0.62, within: (x, y) => Math.pow((x - X) / 47, 2) + Math.pow((y - 41) / 36, 2) < 1, lean });
      [[6, 26, 100], [32, 48, 104], [56, 72, 104], [76, 97, 100]].forEach(([a, b, y]) => heap(px, a, b, y, 2.6)); return;
    }
    const crown = swayed(OLD.crown.map(b => [at(b[0]), b[1] + 3, ...b.slice(2)]), lean); px.oval(X, 56, 17, 10, dark); wood(px, m(OLD.boughs), 'abcde', 6); foot(); for (let y = 47; y < 69; y++) for (let x = 0; x < 104; x++) if (y < 59 + (x * 7) % 4 - Math.abs(x - X) * 0.06) px.shadeAt(x, y); px.dim = null;
    foliage(px, crown, 21 + k * 5, OLD.ramps[se], LEAF.oak, B.wind(w, 61), 2); mend(px, 46, 72, dark); px.contour();
    OLD.vines.forEach(([u, v0, long], i) => { const v = v0 + 3; for (let j = 0; j < long; j++) { const x = Math.round(at(u) + lean(v) + [0, 0.8, 1.7, 2.8][w] * Math.pow(j / long, 1.3) + Math.sin(j * 0.5 + i) * 0.6), c = ['hhW', 'ghW', 'WWV'][se]; px.set(x, v + j, j % 5 === 4 ? c[2] === 'W' && se < 2 ? 'g' : 'V' : c[0]); if (j % 3 === 1) px.set(x + (i + j & 1 ? 1 : -1), v + j, 'iiu'[se]).set(x + (i + j & 1 ? 1 : -1), v + j + 1, 'hht'[se]); if (j === long - 1) px.set(x, v + j + 1, 'jiv'[se]); } });
    turf(px, [[14, 100], [29, 103, 1], [42, 104], [61, 104, 1], [75, 103], [90, 100, 1]], se); if (se < 2) [[19, 101], [48, 103], [70, 103], [85, 101], [7, 100]].forEach(([u, v], i) => px.stamp(u - 1, v - 2, se ? ['.w.', 'wx1', '.1.'] : i % 2 ? ['.B.', 'BxC', '.C.'] : ['.w.', 'wx1', '.1.'])); if (se === 2) litter(px, X, 100, 44, 34, 'vuxrvt', k, w);
    sticks(px, some([[90, 95], [5, 93, 1], [81, 102]], o.full));
  }));

  /* ================================================================== oak */
  /* The model for all trees (design/ART.md): a trunk set by hand, a crown of round clumps, four pictures of the wind. The commonest tree, so its four looks differ in build and in color. */
  const OAK = { trunk: ['..bcd....bcb....acb.', '..bccd...bcb...acb..', '...bccd..bcba..acb..', '....bccd.bcbabacb...', '.....bccdbccbabb....', '......bccdcccbba....', '......bcddccbbba....', '......bcedccbaba....', '......bcedcbkaba....', '......bccdccbaba....', '......bccddccbba....', '.....bbccdeccbbba...', '....bccbcdedcbcbba..', '...bccbbcdcbcbbcbba.', '.bbccb.bccb.bcb.bcba', '.bb....bb...bb....aa'],
    crown: [[21, 15.5, 13.5, 11, -0.4], [24.5, 6.5, 9, 5.5, 0.06], [13, 8.5, 8, 5.5, 0.06], [33.5, 11, 6.5, 5.5, -0.02], [22, 13, 6.5, 4.5, 0.02], [6, 15.5, 4.5, 4.5, 0.02], [36, 17.5, 4, 4.5, -0.1], [13, 16.5, 6.5, 4.5, 0.03], [29, 17.5, 6.5, 4.5, -0.03], [21, 20, 6.5, 4.5, 0], [35, 23, 4, 3.5, -0.12], [10.5, 23, 6.5, 3.8, -0.04], [30, 24, 5.5, 3.8, -0.08], [22, 26.5, 6.5, 3, -0.1]],
    autumn: ['VWtuv', 'pqtuv', 'bctvx', 'VWtJx'],
    boughs: [[2.6, 1, [13, 30], [12.5, 21], [9, 12]], [2.6, 1, [20, 27], [25.5, 19], [28, 9]], [2.6, 1, [31, 28], [32, 20], [35.5, 13]], [3.6, 1.2, [14.5, 33], [10, 27], [4.5, 22]], [4, 1.1, [20, 34], [18.5, 23], [20, 7]], [3.6, 1.2, [27.5, 33], [32, 26.5], [38, 23]]],
    stump: rows(`....dEEEEEd.....
      ..dEEeeddeEEc...
      .dEeedEEdeeEdc..
      .cEedEddEdeEcb..
      .ccEeeEEeeEcbb..
      .bcdccccccdcba..
      .bcdbcdccbdcba..
      .bcdbcdbcbdcba..
      .bccbcdbcbccba..
      bbcdbcdccbdcbba.
      bcc.bcdb.bcc.bba
      bb...bb...bb..aa`) };
  /* Dead sticks on the ground, free to pick up: [x, y, 1 when it leans the other way] */
  const sticks = (px, list) => list.forEach(s => px.stamp(s[0], s[1], s[2] ? ['.d...', 'adcb.', '.aacc', '...aa'] : ['...d.', '.bcda', 'ccaa.', 'aa...']));
  /* What is left of a felled tree: its rings, moss on the side of the shade, a few chips, and in time mushrooms. */
  function stump(px, x, y, q, se, k) {
    px.stamp(x, y, q); const h = q.length, w = q[0].length; if (se === 3) for (let j = 0; j < 4; j++) for (let i = 0; i < w - 2; i++) if (q[j][i] !== '.') px.set(x + i, y + j, j > 2 && i > w * 0.6 ? 'O' : 'w');
    if (se < 3) [[2, 5], [3, 5], [2, 6], [3, 8], [2, 9], [w - 5, 9]].forEach(([u, v], i) => { if (hash(i, k, 6) < 0.75) px.set(x + u, y + v, i % 3 ? 'h' : 'i'); }); rim(px);
    if (se < 3 && k > 1) px.stamp(x + w - 5, y + 5, ['.eE', 'dee']).stamp(x + w - 4, y + 8, ['eE.', 'dee']); if (se < 3) [[-3, 0], [w + 1, -1], [w - 1, 1], [-1, 1]].forEach(([u, v], i) => px.set(x + u, y + h - 1 + v, i % 2 ? 'E' : 'e').set(x + u + 1, y + h - 1 + v, 'd')); turf(px, [[x, y + h, 1], [x + w - 4, y + h]], se);
  }
  G.defNode('oak', plant(46, 51, (px, k, se, o, w) => {
    const flat = [1, 0.92, 1.04, 0.96][k], tall = [1, 1.02, 0.94, 1][k], turn = k % 2 ? -1 : 1;
    if (o.cut) { stump(px, 15, 37, OAK.stump, se, k); return; }
    px.stamp(12, 33, turn < 0 ? OAK.trunk.map(r => r.split('').reverse().join('')) : OAK.trunk);
    if (se === 3) {
      const at = p => [22 + (p[0] - 21) * flat * turn, 36 + (p[1] - 33) * tall], R = 20 * flat, S = 17 * tall;
      bare(px, OAK.boughs.map(l => l.map((p, i) => i < 2 ? p : at(p))), 'abcde', ['b', 'T', 'Z', 'c'], 50 + k * 3, { long: 9, each: 8, up: 0.012, waver: 0.36, snow: 0.55, floor: 43, deep: 2, forks: [0.4, 0.72], less: 0.7, within: (x, y) => Math.pow((x - 22) / R, 2) + Math.pow((y - 36 + 15 * tall) / S, 2) < 1 || y > 23, lean: leaning(w, 43, 34, 1.4) }); heap(px, 10, 22, 49, 1.6); heap(px, 24, 34, 49, 1.4); return;
    }
    for (let y = 33; y < 38; y++) for (let x = 0; x < 46; x++) if (px.get(x, y) !== '.' && y < 36 + (x % 3)) px.shadeAt(x, y);
    const lean = leaning(w, 43, 34, 1.4), crown = OAK.crown.map((c, i) => [22 + (c[0] - 21) * flat * turn + lean(c[1]), 30 + (c[1] - 27) * tall, c[2] * flat, c[3] * tall, c[4], i % 3 === 1 ? 1 : 0]);
    foliage(px, crown, 60 + k * 7, se === 2 ? [OAK.autumn[k], OAK.autumn[k]] : se ? ['fghij', 'fghij'] : ['fghij', 'ghiij'], LEAF.oak, B.wind(w, 61), se ? 0 : 1);
    for (let y = 30; y < 37; y++) for (let x = 15; x < 31; x++) if (px.get(x, y) === '.' && 'abcd'.includes(px.get(x, y + 1))) px.set(x, y, se === 2 ? 'V' : 'f');     /* no daylight between the boughs */
    px.contour(); sticks(px, some([[9, 47], [34, 48], [30, 49], [13, 49]], o.full)); turf(px, [[12, 49, 1], [33, 49]], se); if (se === 2) litter(px, 22, 48, 19, 10, OAK.autumn[k].slice(2), k, w);
  }));

  /* ================================================================== pine */
  /* Tiers of boughs that hang down and overlap, the lowest first. Each tier: [height above the ground, how far it reaches, how deep it hangs]. The third look is another kind: a long red trunk that carries its needles in cushions. */
  const PINE = { tiers: [
    [[8, 14.5, 9], [15, 13, 9], [22, 11, 9], [29, 9, 8], [35.5, 7, 8], [41.5, 5, 7], [47, 3, 7]],
    [[8, 11.5, 9], [14, 11, 8], [20, 10, 8], [26, 8.8, 8], [32, 7.4, 8], [37.5, 6, 7], [43, 4.4, 7], [48.5, 2.6, 7]], null,
    [[8, 15, 9], [15, 14, 9], [21, 12, 9], [27, 9.6, 8], [32.5, 7, 8], [38, 4.4, 7]]],
    sun: [['fhij', 'fghi', 'fghi', 'g1ww'], ['fghi', 'fghi', 'fghh', 'fh1w'], ['fghh', 'fggh', 'fggh', 'fg2w']],
    cushions: [[15, 13, 9, 5.5, -0.1], [23, 11, 6.5, 5, -0.1], [8, 17, 6, 4, 0.02], [15, 7, 7, 4.5, 0.08], [22, 9, 5.5, 4, 0], [13, 13.5, 6.5, 3.8, 0.04], [25, 15, 4.6, 3.4, -0.08], [19, 16, 6, 3.4, -0.04], [6, 25, 4.6, 3.2, 0]],
    needles: { dx: 3.2, dy: 2.2, side: true, l: [rows('..h\n.hm\nhmd'), rows('.hh\nhmd\nm..'), rows('h..\nhm.\n.md'), rows('hh.\nmmh\n..d')] },
    stump: rows(`...eEEEEe....
      .eEEedeeEEe..
      .dEeedEdeEec.
      .ceEEeeEEecb.
      .tcdeeeedcVb.
      .tcVccVccVba.
      .WtcVcbVcbba.
      .WtcbVcbVbba.
      WtcVcbcVcbbba
      Wt.Vcb.Vc.bba`) };
  /* The tiers of one tree standing at x, y; lean(row) is the wind. */
  function boughs(px, x, y, tiers, k, se, w, lean) {
    tiers.forEach(([up, reach, drop], n) => {
      const by = y - up - drop + 1, cx = x + lean(by), m = Math.max(3, Math.round(reach * 0.62) | 1), inner = n < tiers.length - 1 ? 0.5 : 0; px.dim = null;
      if (n) for (let i = Math.ceil(-reach); i <= reach; i++) { const u = i / reach, hem = Math.round(by + drop * (1.02 - 0.4 * u * u)); px.shade(Math.round(cx) + i, hem - 1, 1, 3 + (hash(i, n, k) < 0.5 ? 1 : 0)); }
      for (let q = 0; q < m; q++) { const i = q & 1 ? m - 1 - (q >> 1) : q >> 1, u = (i / (m - 1) * 2 - 1), j = (hash(i, n, k + 3) - 0.5), dx = u * reach * (0.94 + 0.12 * j), dy = drop * (1.08 - 0.42 * u * u) + j * 1.6, sun = u + j * 0.5 < -0.12 ? 0 : u + j * 0.4 < 0.55 ? 1 : 2, tx = cx + dx + (w && Math.abs(u) > 0.3 ? w * 0.25 : 0), sx = cx + dx * 0.12, sy = by + Math.abs(u) * 0.6; leaf(px, sx, sy, Math.atan2(by + dy - sy, tx - sx), Math.hypot(tx - sx, by + dy - sy) * 1.02, clamp(3 + reach * 0.22, 3.2, 5.6), PINE.sun[sun][se], inner || 0.2); }
      leaf(px, cx - 0.5, by - 1, Math.PI / 2 + 0.16, drop * 0.96, 4, PINE.sun[1][se], inner);
    });
    const [up, , drop] = tiers[tiers.length - 1], ty = y - up - drop, tx = Math.round(x + lean(ty)), c = se === 3 ? 'www' : 'jih'; rim(px.set(tx, ty - 2, c[0]).set(tx, ty - 1, c[1]).set(tx, ty, c[2]).set(tx - 1, ty, c[2]));
  }
  G.defNode('pine', plant(36, 62, (px, k, se, o, w) => {
    const x = 17, y = 59, lean = leaning(w, y, 54, 2.6);
    if (o.cut) { stump(px, x - 6, y - 9, PINE.stump, se, k); return; }
    wood(px, [[2.2, 1, [x - 1, y - 3], [x - 4, y - 0.5], [x - 6, y]], [2.2, 1, [x + 1, y - 3], [x + 4, y - 0.5], [x + 6, y]], [2, 1.2, [x, y - 3], [x + 0.5, y + 0.4]]], 'aVWtJ', k);
    if (k === 2) {
      wood(px, [[5, 2.4, [x, y - 1], [x - 1, 46], [x + 1.5, 34], [x - 0.5, 22], [x + lean(12), 12]], [1.8, 1.2, [x, 34], [x + 5, 28], [x + 7, 20]], [1.6, 1.2, [x, 38], [x - 5, 33], [x - 10, 29]], [1.6, 1.2, [x, 26], [x - 6, 20]]], 'aVWtJ', 7);
      foliage(px, swayed(PINE.cushions.map(b => [b[0] + 0.6, b[1] + 3, b[2], b[3], b[4]]), lean), 5, ['fghij', 'fgghi', 'fgghi', 'fghOw'][se], PINE.needles, B.wind(w, 61)); if (se === 3) whiten(px, 2, k); rim(px);
    } else {
      wood(px, [[4.6, 3, [x, y - 1], [x, y - 12]]], 'aVWtJ', k); for (let j = 0; j < 4; j++) for (let i = -3; i < 4; i++) if (px.get(x + i, y - 9 + j) !== '.') px.shadeAt(x + i, y - 9 + j);
      boughs(px, x, y, PINE.tiers[k], k, se, w, lean);
      if (se === 1 || se === 2) PINE.tiers[k].slice(1, 6).forEach(([a, r], n) => { const s = n % 2 ? 1 : -1, u = Math.round(x + s * r * 0.55 + lean(y - a)), v = Math.round(y - a - 1); px.stamp(u, v, ['dc', 'cb', 'cb', '.a']); });
    }
    if (o.full > 0.3) px.set(x - 1, y - 6, 'x').set(x - 1, y - 5, 'v').set(x - 1, y - 4, 'u');      /* a bead of resin */
    if (se === 3) heap(px, x - 9, x + 9, y + 1, 1.8); else { sticks(px, some([[x - 13, y - 3], [x + 8, y - 2, 1], [x + 3, y - 1]], o.full)); if (se < 2) turf(px, [[x - 5, y + 1, 1], [x + 6, y + 1]], se); }
  }));

  /* ================================================================== trees with fruit */
  /* What they have in common. T: {base: the row their roots stand on, mid, high; trunk, boughs: limbs as wood() takes them (the boughs only show in winter), tones, crown: clumps, leaf, ramps: by season and look, flat, tall: how the four looks differ, nook: the dark inside, eaves: the rows that lie in the shade of the crown, round: how far the branches of winter reach, many: several stems from one root, sway: how far it bends, heap: how wide the snow lies at its foot, evergreen}. Returns {lean, spots(n, gap)}: how far the wind bends it, and where fruit hangs. */
  function tree(px, k, se, w, T) {
    const lean = leaning(w, T.base, T.high, T.sway || 2), flip = k & 1 ? -1 : 1, at = p => [T.mid + (p[0] - T.mid) * flip * T.flat[k], T.base + (p[1] - T.base) * T.tall[k]], limbs = l => l.map(q => q.map((p, i) => i < 2 ? p : at(p))), crown = shaped(T.crown, T.mid, T.base, k & 1, T.flat[k], T.tall[k]);
    if (se === 3 && !T.evergreen) {
      const [X, Y, R, S] = T.round, [mx, my] = at([X, Y]), got = bare(px, limbs(T.trunk.concat(T.boughs)), T.tones, T.twig, 20 + k * 5 + T.seed, Object.assign({ long: 8, each: 8, up: 0.02, waver: 0.34, snow: 0.55, floor: T.base - 5, deep: 2, forks: [0.4, 0.72], less: 0.66, within: (x, y) => Math.pow((x - mx) / R / T.flat[k], 2) + Math.pow((y - my) / S / T.tall[k], 2) < 1, lean }, T.bare));
      heap(px, T.mid - (T.heap || 10), T.mid + (T.heap || 10), T.base + 2, 2.2); return { lean, spots: (n, gap, edge, seed) => spread(got.filter(p => p[1] > 5 && p[0] > 4 && p[0] < px.w - 5), n, gap, seed || k) };
    }
    wood(px, limbs(T.trunk), T.tones, 3 + k, T.many); if (T.nook) px.oval(at(T.nook)[0], at(T.nook)[1], T.nook[2] * T.flat[k], T.nook[3], se === 2 ? 'a' : 'f');
    mend(px, T.eaves[0], T.base, 'k');
    for (let y = T.eaves[0]; y < T.eaves[1] + 3; y++) for (let x = 0; x < px.w; x++) if (y < T.eaves[1] + x % 3) px.shadeAt(x, y); px.dim = null;
    foliage(px, swayed(crown, lean), T.seed + k * 7, Array.isArray(T.ramps[se]) ? T.ramps[se][k] : T.ramps[se], LEAF[T.leaf], B.wind(w, 61)); if (se === 3) whiten(px, 2, k); rim(px); return { lean, spots: (n, gap, edge, seed) => places(crown.slice(1), n, gap, (seed || 30) + k * 3, edge || 0.72) };
  }
  /* The same tree in a larger picture: everything a few pixels to the right and down, so that the leaves have room in the wind. */
  const roomy = (T, dx, dy) => { const l = q => q && q.map(w => w.map((p, i) => i < 2 ? p : [p[0] + dx, p[1] + dy])), b = q => q && q.map(([x, y, ...r]) => [x + dx, y + dy, ...r]); return Object.assign({}, T, { mid: T.mid + dx, base: T.base + dy, trunk: l(T.trunk), boughs: l(T.boughs), crown: b(T.crown), nook: T.nook && b([T.nook])[0], round: T.round && b([T.round])[0], eaves: T.eaves.map(v => v + dy) }); };
  /* Leaves or petals that have come down: n of them around the foot. In a gust one or two more let go. */
  function litter(px, x, y, wide, n, c, seed, w) {
    for (let i = 0; i < n; i++) { const a = hash(i, 1, seed) * 2 - 1, u = Math.round(x + a * wide), v = Math.round(y + (hash(i, 2, seed) - 0.6) * 3.4), q = c[(hash(i, 3, seed) * c.length) | 0]; if (px.get(u, v) === '.') { px.set(u, v, q); if (i % 3 && px.get(u + 1, v) === '.') px.set(u + 1, v, q); } }
    if (w) [[0.55, 0.28], [0.8, 0.55]].forEach(([a, b], i) => { if (w < 2 && i) return; const u = Math.round(x + wide * a + w * 2 + i * 2), v = Math.round(y * b + w * 4 - i * 5); if (px.get(u, v) === '.' && u < px.w - 2) px.set(u, v, c[i % c.length]).set(u + 1, v + (i ? 1 : -1), c[(i + 1) % c.length]); });
  }
  /* Fruit on a tree. In winter there are no leaves behind it, so it gets a line of its own. */
  const hangs = (px, spots, q, shade, hang, se) => { if (se < 3) fruit(px, spots, q, shade, hang); else spots.forEach(([x, y]) => px.blit(new G.Px(px.w, px.h).stamp(Math.round(x + hang(y)) - (q[0].length >> 1), y, q).contour(), 0, 0)); };
  const APPLE = roomy({ base: 41, mid: 20, high: 36, seed: 5, leaf: 'round', tones: 'abcde', twig: ['b', 'T', 'Z', 'c'], round: [20, 15, 19, 14], eaves: [24, 29], flat: [1, 0.95, 1.03, 0.98], tall: [1, 1.04, 0.95, 1], nook: [20, 24, 9, 4],
    trunk: [[2.4, 1, [17, 39], [14, 41], [11, 42]], [2.4, 1, [22, 39], [25, 41], [28.5, 42]], [2.6, 1.4, [20, 39], [20.5, 42.4]], [6, 4.4, [19.5, 41], [18.6, 35], [19.5, 29]], [3.8, 2, [19, 32], [14, 26], [9, 21]], [3.8, 2, [20, 31], [26, 25], [31, 19]]],
    boughs: [[3, 1, [19.5, 30], [18, 20], [16, 8]], [2.4, 1, [20, 28], [24, 18], [25, 7]], [2, 1, [12, 24], [9, 15], [9, 9]], [2, 1, [28, 22], [32, 13], [32, 9]]],
    crown: [[20, 15, 14, 10.5, -0.36], [15, 7.5, 7.6, 5.2, 0.06], [25.5, 7, 7, 4.8, 0.04], [32.5, 12, 5, 5, -0.04], [7.5, 13, 5.2, 5, 0.04], [20, 12.5, 7, 4.6, 0.04], [12, 18, 6.5, 4.6, 0.02], [28, 17.5, 6.5, 4.6, -0.03], [6.4, 20.5, 4, 3.6, 0], [34, 19.5, 3.8, 3.8, -0.1], [20, 20.5, 7, 4.2, 0], [13, 25, 5, 3, -0.06], [27.5, 25, 5, 3, -0.1]],
    ramps: [['gACBw', 'hCBBw', 'gqCBw', 'gACBw'], 'fghij', ['bctvx', 'ghLxX', 'bWtvx', 'ghdvx']], fruit: rows(`..h.
      .sr.
      sSrq
      rrrq
      .qp.`) }, 2, 3);
  G.defNode('appletree', plant(46, 47, (px, k, se, o, w) => {
    if (o.cut) { stump(px, APPLE.mid - 6, APPLE.base - 9, OAK.stump, se, k); return; }
    const T = tree(px, k, se, w, APPLE), hang = y => T.lean(y) + (w > 1 ? 1 : 0), spots = T.spots(9, se === 3 ? 6 : 6.6, 0.7);
    if (se === 0) T.spots(20, 3.6, 0.95, 50).forEach(([x, y], i) => px.stamp(Math.round(x + T.lean(y)), y, i % 2 ? ['.i', 'h.'] : ['hi']));
    hangs(px, some(se === 3 ? spots.slice(0, 6) : spots, o.full), APPLE.fruit, ['q', 'f', 'b'][se], hang, se);
    const M = APPLE.mid, V = APPLE.base + 1; if (se < 3) turf(px, [[M - 8, V, 1], [M + 7, V]], se); if (se === 0) litter(px, M, V, 15, 9, 'wBwC', k, w); if (se === 2) litter(px, M, V, 15, 10, 'vuxt', k, w);
  }));

  /* A fig tree is low and broad, on several smooth pale stems, with leaves as large as a hand. */
  const FIG = roomy({ many: true, base: 39, mid: 21, high: 34, seed: 11, leaf: 'lobed', tones: '54321', twig: ['4', '4', '3', '3'], round: [21, 16, 20, 14], eaves: [24, 29], flat: [1, 0.95, 1.03, 0.98], tall: [1, 1.05, 0.95, 1], nook: [21, 24, 11, 5], bare: { long: 6, each: 9, deep: 1, up: 0.06 },
    trunk: [[2, 1, [14, 38], [11, 40], [8, 40.4]], [2, 1, [28, 38], [31, 40], [34, 40.4]], [3, 1.8, [19, 38], [17.6, 31], [16, 22]], [3, 1.8, [15.4, 39.6], [11.6, 33], [8, 24]], [3, 1.8, [27, 39.4], [31, 32], [34.5, 23]], [3.4, 2.2, [22, 40.2], [23.4, 32], [25.5, 24]]],
    boughs: [[2, 1.2, [9, 25], [6, 19], [6, 12]], [2.4, 1.2, [16, 25], [14, 16], [15, 8]], [2.4, 1.2, [22, 27], [24, 17], [23, 7]], [2, 1.2, [32, 25], [35, 18], [34, 11]], [1.8, 1.2, [28, 30], [30, 21], [29, 13]]],
    crown: [[21, 15.5, 15.5, 10, -0.36], [15, 7.6, 8, 5, 0.06], [27, 7.2, 7.6, 5, 0.03], [35, 13, 5, 5, -0.05], [7, 13.5, 5.4, 5, 0.04], [21, 13, 7.6, 4.8, 0.04], [13, 19, 7, 4.8, 0.01], [30, 18.5, 7, 4.8, -0.04], [5.6, 21, 3.8, 3.8, 0], [36.5, 20.5, 3.6, 3.8, -0.1], [21.5, 21.5, 7, 4.2, 0], [13.5, 25.5, 5.4, 3.2, -0.06], [29.5, 25.5, 5.4, 3.2, -0.1]],
    ramps: ['fghij', 'fghMj', ['ghdvx', 'bctvx', 'VWtvx', 'ghLxX']], fruit: rows(`..h.
      .zA.
      zABz
      zAzy
      .zyy
      ..y.`) }, 2, 3);
  G.defNode('figtree', plant(48, 45, (px, k, se, o, w) => {
    if (o.cut) { stump(px, FIG.mid - 6, FIG.base - 9, OAK.stump, se, k); return; }
    const T = tree(px, k, se, w, FIG), hang = y => T.lean(y) + (w > 1 ? 1 : 0), spots = T.spots(9, se === 3 ? 6 : 6.8, 0.7);
    hangs(px, some(se === 3 ? spots.slice(0, 6) : spots, o.full), FIG.fruit, 'ffb'[se], hang, se); if (se < 3) turf(px, [[FIG.mid - 8, FIG.base + 2, 1], [FIG.mid + 8, FIG.base + 2]], se); if (se === 2) litter(px, FIG.mid, FIG.base + 1, 16, 9, 'vudx', k, w);
  }));

  /* A hazel: many slender stems from one root, round light leaves, nuts in green ruffs. Its catkins are out long before the leaves. */
  const HAZEL = roomy({ many: true, base: 38, mid: 19, high: 34, seed: 17, leaf: 'broad', tones: 'abcde', twig: ['b', 'T', 'Z', 'c'], round: [19, 15, 18, 14.5], eaves: [25, 29], flat: [1, 0.95, 1.04, 0.98], tall: [1, 1.04, 0.95, 1], nook: [19, 25, 9, 5], bare: { long: 7, each: 9, deep: 1, up: 0.03, line: false },
    trunk: [[1.8, 1.4, [16, 39], [11, 31], [7, 22]], [1.8, 1.4, [22, 39], [27, 31], [31, 21]], [2, 1.5, [17.5, 39.5], [15, 30], [13, 20]], [2, 1.5, [20.5, 39.5], [23, 30], [25, 20]], [2.2, 1.6, [19, 40], [19.5, 30], [19, 20]]],
    boughs: [[1.5, 1, [7.5, 23], [5, 16], [6, 10]], [1.6, 1, [13, 21], [11, 13], [12, 6]], [1.6, 1, [19, 21], [18, 12], [19, 5]], [1.6, 1, [25, 21], [27, 13], [26, 6]], [1.5, 1, [31, 22], [33, 16], [32, 10]]],
    crown: [[19, 16, 13.5, 10.5, -0.34], [13.5, 8, 7, 5, 0.06], [24.5, 7.5, 6.6, 4.8, 0.03], [31, 13, 4.6, 4.8, -0.05], [6.6, 14, 4.8, 4.8, 0.04], [19, 13, 6.6, 4.6, 0.04], [12, 19.5, 6, 4.6, 0.01], [26.5, 19, 6, 4.6, -0.04], [5.4, 21, 3.4, 3.6, 0], [32.6, 20.5, 3.4, 3.8, -0.1], [19, 21.5, 6.4, 4.2, 0], [12.5, 26, 4.8, 3, -0.06], [26, 26, 4.8, 3, -0.1]],
    ramps: ['fghij', 'fhMLj', ['bctvx', 'ghLxX', 'btvxX', 'bctvx']], fruit: rows(`.j.j.
      jiLih
      hEdhg
      .dcb.
      ..b..`) }, 2, 3);
  G.defNode('hazel', plant(44, 44, (px, k, se, o, w) => {
    if (o.cut) { stump(px, HAZEL.mid - 6, HAZEL.base - 9, OAK.stump, se, k); return; }
    const T = tree(px, k, se, w, HAZEL), hang = y => T.lean(y) + (w > 1 ? 1 : 0), spots = T.spots(8, se === 3 ? 6 : 6.4, 0.7);
    if (se === 0 || se === 3) T.spots(se ? 9 : 7, 5, 0.85, 70).forEach(([x, y], i) => { const u = Math.round(x + hang(y)), n = 4 + (i & 1); for (let j = 0; j < n; j++) px.set(u + (j > 2 && w > 1 ? 1 : 0), y + j, j < 1 ? 'c' : j % 2 ? 'X' : 'x').set(u + 1 + (j > 2 && w > 1 ? 1 : 0), y + j, j < 1 || j > n - 2 ? px.get(u + 1, y + j) : 'v'); });
    hangs(px, some(se === 3 ? spots.slice(0, 5) : spots, o.full), se < 3 ? HAZEL.fruit : HAZEL.fruit.map(r => r.replace(/[jiLhg]/g, c => ({ j: 'E', i: 'e', L: 'E', h: 'd', g: 'c' })[c])), 'ffa'[se], hang, se); if (se < 3) turf(px, [[HAZEL.mid - 7, HAZEL.base + 2, 1], [HAZEL.mid + 8, HAZEL.base + 2]], se); if (se === 2) litter(px, HAZEL.mid, HAZEL.base + 1, 15, 9, 'xvux', k, w);
  }));

  /* ================================================================== the bee tree: old and gnarled, and under its longest bough hangs a golden nest */
  const HIVE = roomy({ base: 45, mid: 23, high: 40, seed: 23, leaf: 'round', tones: 'abcde', twig: ['b', 'T', 'Z', 'c'], round: [21, 15, 21, 14], eaves: [23, 27], flat: [1, 1, 1, 1], tall: [1, 1.03, 0.97, 1], bare: { long: 7, each: 9 },
    trunk: [[3, 1.2, [13, 43], [9, 45], [5, 46]], [3, 1.2, [21, 43], [25, 45], [28.5, 46]], [2.6, 1.6, [17, 43], [17.5, 47]], [3.4, 1.8, [15, 30], [10, 25], [7, 19]], [8.4, 6, [17, 44], [15.4, 37], [18, 30], [16.5, 23]], [4.6, 2.2, [18, 31], [26, 25.4], [33, 23], [40, 23.6]], [3, 1.8, [17, 26], [22, 19], [25, 14]]],
    boughs: [[2.6, 1, [16, 24], [15, 15], [16, 6]], [2, 1, [9, 24], [8, 16], [6, 10]], [2, 1, [30, 23], [34, 16], [35, 9]], [1.8, 1, [24, 17], [26, 11], [25, 6]]],
    crown: [[18, 13.5, 14, 9.5, -0.36], [14, 7.5, 7.4, 5, 0.06], [24, 7, 7, 4.8, 0.04], [32, 9.5, 6, 5, -0.02], [6.6, 13, 5, 5, 0.04], [19, 12.5, 7, 4.6, 0.04], [28, 14, 6.4, 4.4, -0.02], [37, 14.5, 5, 4, -0.08], [11, 18.5, 6.4, 4.4, 0.01], [21, 19, 6.6, 4, -0.03], [32, 19, 5.6, 3.2, -0.1], [5.6, 21, 3.6, 3.2, -0.04]],
    ramps: ['fghij', 'fghij', ['VWtuv', 'bctvx', 'pqtuv', 'ghdvx']],
    nest: rows(`....xvvu.....
      ...xXxvvu....
      ..xXxvvvut...
      ..tuuvuutt...
      .xXxxvvvuut..
      .XXxvvvvvuut.
      .tuuvvkkuutt.
      xXxvvkkkkvuut
      xXxvvkkkkvuut
      .tuuvvkkuutt.
      .xXxvvvvvuut.
      ..xXxvvvuut..
      ..tuuvvuutt..
      ...xXvvuut...
      ...tuvuut....
      .....tt......`), dull: { X: 'e', x: 'e', v: 'd', u: 'c', t: 'b' },
    /* where they are at each moment of a gust: most of them sit on the nest when it is still */
    bees: [[[3, 4], [8, 12], [-3, 9]], [[4, 5], [14, 4], [-3, 12]], [[4, 4], [15, 2], [-2, 14], [11, 17]], [[3, 5], [14, 5], [1, 16], [14, 13]]], bee: [['.O.', 'vkv'], ['O.', 'kv']] }, 1, 3);
  G.defNode('hive', plant(50, 52, (px, k, se, o, w) => {
    const T = tree(px, k, se, w, HIVE), left = k & 1, x = Math.round((left ? 4 : 32) + T.lean(27) * 0.5) + (w > 1 ? 1 : 0), nest = new G.Px(50, 52).stamp(x, 27, HIVE.nest);
    if (o.full < 0.2) nest.swap(HIVE.dull); if (se === 3) nest.rect(x + 4, 27, 4, 1, 'w').rect(x + 3, 28, 4, 1, 'w'); nest.contour(); if (o.full > 0.6) [[5, 42, 3], [7, 43, 2]].forEach(([u, v, n]) => { for (let j = 0; j < n; j++) nest.set(x + u, v + j, j ? 'v' : 'x'); }); px.blit(nest, 0, 0);
    px.oval(left ? 30.6 : 17.6, 40.5, 1.6, 2.4, 'k').set(left ? 29 : 16, 39, 'e').set(left ? 29 : 16, 40, 'd').set(left ? 29 : 16, 42, 'b');      /* an old wound in the trunk */
    if (se < 3) { turf(px, [[15, 50, 1], [33, 50]], se); if (!o.still) HIVE.bees[w].forEach(([u, v], i) => px.stamp(clamp(x + u, 1, 46), 27 + v, HIVE.bee[(i + w) & 1])); if (se === 2) litter(px, 23, 49, 16, 8, 'vuxt', k, w); }
  }));

  /* ================================================================== the rubber tree: tall, smooth and pale, glossy leaves high up, a slanting cut in its bark and a cup for the milk */
  const RUBBER = roomy({ base: 53, mid: 18, high: 46, seed: 31, leaf: 'long', evergreen: true, tones: '54321', eaves: [21, 25], flat: [0.96, 0.92, 1, 0.95], tall: [1, 1.03, 0.96, 1],
    trunk: [[2.4, 1, [15, 51], [12, 53], [9, 54]], [2.4, 1, [21, 51], [24, 53], [27.5, 54]], [2.4, 1.4, [18, 51], [18.5, 54.6]], [2.4, 1.4, [18, 27], [13, 21], [9, 16]], [2.4, 1.4, [18, 26], [23, 20], [27, 15]], [5, 3.6, [18, 53], [17.4, 42], [18.4, 31], [18, 20]]],
    crown: [[18, 12, 12, 8.5, -0.34], [13, 6.5, 6.4, 4.4, 0.06], [23, 6, 6.4, 4.4, 0.03], [29, 11.5, 4.8, 4.6, -0.05], [7, 11.5, 5, 4.6, 0.04], [18, 11, 6.4, 4.2, 0.04], [11, 17, 6, 4, 0.01], [25, 17, 6, 4, -0.05], [18, 20, 6, 3.4, -0.06]], ramps: ['fghij', 'fghiL', 'fghiL', 'fghOw'] }, 2, 4);
  G.defNode('rubbertree', plant(40, 61, (px, k, se, o, w) => {
    if (o.cut) { stump(px, 13, 49, PINE.stump, se, k); return; }
    tree(px, k, se, w, RUBBER); const f = k & 1, x = f ? 17 : 18, y0 = 41, milk = o.full > 0.3; [[-1, 34], [1, 39], [-1, 51], [1, 54]].forEach(([u, y], i) => px.set(19 + u, y, i & 1 ? '4' : '3').set(20 + u, y, '4'));
    for (let i = 0; i < 6; i++) { const y = y0 + (i >> 1) + (i > 3 ? 1 : 0); px.set(x + i, y, 'c').set(x + i, y + 1, milk ? 'w' : 'b').set(x + i, y + 2, '3'); } if (milk) px.set(x + 5, y0 + 5, 'w').set(x + 5, y0 + 6, 'w');
    px.blit(new G.Px(40, 61).stamp(x + 3, y0 + 7, [o.full > 0.6 ? 'dwwwb' : milk ? 'dw1ab' : 'daaab', 'edccb', '.dcb.']).contour(), 0, 0); px.set(x + 2, y0 + 8, 'I').set(x + 8, y0 + 8, 'I');
    if (se < 3) turf(px, [[13, 59, 1], [28, 59]], se); else heap(px, 10, 30, 60, 2.6);
  }));

  /* ================================================================== bushes */
  /* Each bush has berries of its own: raspberries, blackberries, blueberries, currants on their strings */
  const BUSH = [[15, 14, 10.5, 8, -0.3], [10, 8, 5.6, 4.3, 0.06], [18.5, 7, 6, 4.2, 0.04], [6, 13, 4, 4.4, 0.03], [24, 12.5, 3.8, 4.6, -0.06], [15, 12, 5.6, 4.2, 0.04], [6.5, 20, 4.6, 3.6, 0], [23.5, 20.3, 4.4, 3.4, -0.1], [15, 18, 5.6, 3.6, 0]];
  const BERRY = { fruit: [`.sr
      srq
      rqp
      .q.`, `.A.
      AzA
      zyz
      .z.`, `.no
      nmn
      .m.`, `.h.
      sr.
      .sr
      rq.
      .r.`].map(rows), autumn: ['bctvx', 'pqruv', 'VWtuv', 'ghLxX'], canes: [[1.8, 1, [13, 24], [9, 17], [5, 10]], [1.8, 1, [14, 24], [12, 15], [11, 5]], [1.8, 1, [15, 24], [17, 15], [18, 6]], [1.8, 1, [16, 24], [20, 18], [25, 12]], [1.4, 1, [14, 22], [15, 13], [15, 8]]] };
  const BERRIES = [0, 1, 2, 3].map(k => places(shaped(BUSH.slice(1), 15, 24, k & 1, 1, 1), 9, 4.6, 40 + k * 3, 0.72));
  G.defNode('berrybush', plant(32, 28, (px, k, se, o, w) => {
    const lean = leaning(w, 25, 20, 1.6), blobs = shaped(BUSH, 15, 25, k & 1, [0.98, 0.92, 1, 0.96][k], [1, 1.04, 0.94, 1][k]);
    if (se < 3) {
      px.rect(10, 20, 11, 4, se === 2 ? 'a' : 'f'); wood(px, [[1.4, 1.2, [11.6, 26], [8, 19]], [1.4, 1.2, [18.4, 26], [22, 19]], [2, 1.4, [15, 26.6], [15, 19]]], 'abcde', k, true); foliage(px, swayed(blobs, lean), 9 + k * 7, se === 2 ? BERRY.autumn[k] : 'fghij', LEAF.round, B.wind(w, 61)); px.contour(); turf(px, [[9, 26], [20, 26, 1]], se);
      if (se === 0) places(blobs.slice(1), 9, 4, 80 + k).forEach(([x, y], i) => px.stamp(Math.round(x + lean(y)) - 1, y - 1, i % 3 ? ['.w.', 'wxw', '.1.'] : ['w1', '1B']));
    }
    let spots = BERRIES[k]; if (se === 3) { const canes = [-1.1, -0.8, -0.52, -0.26, -0.04, 0.2, 0.46, 0.74, 1.06]; spots = spread(branches(px, canes.map((a, i) => [15 + (i - 4) * 1.1, 25, a * (0.92 + 0.16 * hash(i, k, 2)), 20 - Math.abs(a) * 4 + hash(i, k, 3) * 3, 0]), [['b', 'c', 't'], ['a', 'V', 'W'], ['b', 'W', 'c'], ['a', 'b', 'c']][k], 11 + k, { up: 0.022, waver: 0.24, forks: [0.45, 0.68, 0.86], less: 0.42, wide: 0.8, deep: 1, snow: 0.5, lean }), 9, 4.5, k).map(p => [p[0], p[1]]); heap(px, 6, 25, 27, 3.4); }
    fruit(px, some(spots, se === 3 ? Math.min(o.full, 0.67) : o.full), BERRY.fruit[k], se === 3 ? null : se === 2 ? 'VpaV'[k] : 'f', y => lean(y) + (w > 1 ? 1 : 0));
  }));

  /* ------------------------------------------------------------------ cotton: bolls that have burst open, like snow in the middle of autumn */
  const COTTON = { crown: [[14, 14, 9.5, 7.5, -0.28], [9, 8.5, 5, 4, 0.06], [18, 7.5, 5.4, 4, 0.03], [5.5, 14, 3.8, 4, 0.02], [22.5, 13, 3.8, 4.2, -0.07], [14, 12, 5.4, 4, 0.03], [7.4, 20, 4.8, 3.4, 0], [20.8, 20, 4.6, 3.4, -0.08]], ramp: ['fghij', 'fghij', 'VWtJx'],
    boll: rows(`.ww.1.
      wwwww1
      w1ww12
      .cw12.
      ..cb..`), bud: rows(`.x.
      xXv
      Bxv
      .h.`) };
  const BOLLS = [0, 1, 2, 3].map(k => places(shaped(COTTON.crown.slice(1), 14, 24, k & 1), 8, 5.2, 20 + k, 0.72));
  G.defNode('cottonbush', plant(30, 28, (px, k, se, o, w) => {
    const lean = leaning(w, 25, 20, 1.4), blobs = shaped(COTTON.crown, 14, 25, k & 1, [0.98, 0.94, 1, 0.98][k], [1, 1.06, 0.94, 1.02][k]); let spots = BOLLS[k];
    if (se < 3) {
      px.rect(9, 21, 10, 3, 'f'); wood(px, [[1.4, 1.2, [11.4, 26], [8, 18]], [1.4, 1.2, [16.8, 26], [20, 18]], [2, 1.4, [14, 26.6], [14, 18]]], 'abcde', k, true); foliage(px, swayed(blobs, lean), 5 + k * 7, COTTON.ramp[se], LEAF.lobed, B.wind(w, 61)); px.contour(); turf(px, [[9, 26, 1], [19, 26]], se);
      if (se === 0) places(blobs.slice(1), 6, 6, 90 + k).forEach(([x, y]) => px.stamp(Math.round(x + lean(y)) - 1, y - 2, COTTON.bud));
    } else { spots = spread(branches(px, [-0.95, -0.55, -0.2, 0.14, 0.5, 0.9].map((a, i) => [14 + (i - 2.5) * 1.1, 25, a, 18 - Math.abs(a) * 3 + hash(i, k, 3) * 3, 0]), ['b', 'c', 'c'], 31 + k, { up: 0.02, waver: 0.22, forks: [0.5, 0.75], less: 0.42, deep: 1, snow: 0.4, lean }).filter(p => p[0] > 3 && p[0] < 26 && p[1] > 3), 8, 5, k); heap(px, 5, 24, 27, 3); }
    spots = some(spots, o.full); if (se === 3) spots.forEach(([x, y]) => px.blit(new G.Px(30, 28).stamp(x - 3, y - 2, COTTON.boll).contour(), 0, 0)); else fruit(px, spots.map(([x, y]) => [x, y - 2]), COTTON.boll, se === 2 ? 'V' : 'f', y => lean(y) + (w > 1 ? 1 : 0));
  }));

  /* ------------------------------------------------------------------ coffee: glossy dark leaves on boughs that hang over, and red cherries along them */
  const COFFEE = { crown: [[14, 16, 9.5, 9, -0.3], [14, 6, 5, 4, 0.05], [8.5, 11, 5.5, 4, 0.05], [20, 10.5, 5.4, 4, -0.02], [14.5, 14, 5.6, 4, 0.03], [6.5, 17.6, 4.6, 3.8, 0.02], [21.4, 17.4, 4.4, 3.8, -0.08], [7.6, 22.8, 4.6, 3.2, -0.02], [20.4, 22.8, 4.2, 3.2, -0.1], [14, 21.4, 5.6, 3.4, 0]], ramp: ['fghiL', 'fghML', 'fghML', 'fghOw'],
    ripe: rows(`.sr
      srq
      rqp`), half: rows(`.vu
      vsr
      urq`) };
  const CHERRIES = [0, 1, 2, 3].map(k => places(shaped(COFFEE.crown.slice(1), 14, 28, k & 1), 11, 4.4, 60 + k, 0.8));
  G.defNode('coffeebush', plant(30, 32, (px, k, se, o, w) => {
    const lean = leaning(w, 29, 24, 1.4), blobs = shaped(COFFEE.crown, 13.4, 28, k & 1, [0.96, 0.92, 0.93, 0.95][k], [0.97, 1, 0.92, 0.98][k]);
    px.rect(9, 23, 11, 4, 'f'); wood(px, [[1.5, 1.2, [12, 30], [9, 22]], [1.5, 1.2, [17, 30], [20, 22]], [2.2, 1.6, [14.4, 30.6], [14.4, 21]]], 'abcde', k, true); foliage(px, swayed(blobs, lean), 3 + k * 7, COFFEE.ramp[se], LEAF.long, B.wind(w, 61)); if (se === 3) whiten(px, 2, k); rim(px); turf(px, [[9, 30, 1], [20, 30]], se);
    if (se === 0) places(blobs.slice(1), 9, 4, 70 + k, 0.7).forEach(([x, y]) => px.stamp(Math.round(x + lean(y)) - 1, y - 1, ['w.w', '.X.', 'w.w']));
    fruit(px, some(CHERRIES[k], o.full), [COFFEE.ripe, COFFEE.ripe, COFFEE.ripe, COFFEE.half], 'f', y => lean(y) + (w > 1 ? 1 : 0)); if (se === 3) heap(px, 7, 22, 31, 2);
  }));

  /* ------------------------------------------------------------------ the vine that spice grows on: it has climbed a dead tree and made it its own */
  const VINE = { trunk: [[[2, 1, [11, 41], [8, 43], [5, 43.6]], [2, 1, [15, 41], [18, 43], [20, 43.6]], [2, 1.2, [13, 18], [18, 12], [20, 6]], [4.6, 2.4, [13, 43], [12.4, 32], [13.4, 20], [12, 5]]], [[2, 1, [11, 41], [8, 43], [5, 43.6]], [2, 1, [15, 41], [18, 43], [20, 43.6]], [2, 1.2, [13, 22], [8, 15], [6, 9]], [4.6, 2.2, [13, 43], [13.6, 32], [12.4, 20], [14, 6]]]],
    leaves: [[14, 5, -0.05, 1], [9, 9, 0.42, 0], [17, 10, 0.08, 1], [11, 13, 0.36, 1], [7, 17, 0.45, 0], [18, 17, 0.04, 0], [13, 19, 0.2, 1], [8, 23, 0.38, 1], [18, 24, 0.1, 1], [12, 27, 0.3, 0], [6, 30, 0.44, 1], [18, 31, 0.06, 0], [13, 33, 0.18, 1], [9, 37, 0.4, 0], [17, 37, 0.1, 1]],
    strands: [[7, 12], [18, 13], [13, 22], [4, 26], [20, 26], [9, 30], [16, 33]], colors: ['srq', 'xvu', '35I', 'JtW'] };
  G.defNode('spicevine', plant(28, 46, (px, k, se, o, w) => {
    const lean = leaning(w, 43, 40, 1.6), t = [['fghj', 'ghij'], ['fghj', 'ghij'], ['fgMe', 'hMRx'], ['fgOw', 'g1ww']][se], x = 1; wood(px, VINE.trunk[k & 1].map(l => l.map((p, i) => i < 2 ? p : [p[0] + x, p[1]])), 'abccd', k); if (se === 3) whiten(px, 1, k); rim(px);
    for (let y = 4; y < 42; y++) { const u = Math.round(13.4 + x + Math.sin(y * 0.42 + k * 1.4) * 3.4 + lean(y) * 0.3); px.set(u, y, y % 3 ? 'h' : 'i').set(u + 1, y, 'g'); }
    VINE.leaves.forEach(([u, v, turn, front], i) => { if (o.full < 0.2 && i % 4 === 3) return; const X = (k & 1 ? 25.4 - u : u) + x + lean(v) * 0.8, a = (k & 1 ? 0.5 - turn : turn) * TAU, q = new G.Px(28, 46); leaf(q, X, v, a + (w ? 0.1 * w : 0), 7, 5.4, t[front]); q.set(X, v, 'g'); px.blit(rim(q), 0, 0); });
    some(VINE.strands, o.full).forEach(([u, v], i) => { const c = VINE.colors[(i + k) % 4], X = Math.round((k & 1 ? 25 - u : u) + x + lean(v)) + (w > 1 ? 1 : 0), q = new G.Px(28, 46).set(X, v, 'h').stamp(X - 1, v + 1, ['.' + c[0] + '.', c[0] + c[1] + c[2], c[1] + c[0] + c[1], c[0] + c[1] + c[2], c[1] + c[2] + c[2], '.' + c[1] + c[2], '.' + c[2] + '.']); px.blit(q.contour(), 0, 0); });
    if (se === 0) [[10, 7], [19, 21], [6, 34]].forEach(([u, v]) => px.stamp(u + x, v, ['X', 'w', 'X', 'x'])); if (se === 3) heap(px, 5, 23, 45, 2); else turf(px, [[8, 44, 1], [19, 44]], se);
  }));

  /* The tools of this file, for js/63-young-art.js. */
  G._.plantKit = { plant, some, blade, leaf, foot, turf, heap, wood, leaning, tree, boughs, whiten, rim, litter, APPLE, FIG, HAZEL, RUBBER, OAK, BERRY };
})();
