/* Garden of Two — buildings, part 3: what a town adds when it begins to think and to calculate: school and library, the bridge, boats, the windmill, clock and star tower, the printing press, the steam engine, the balloon.
   The rules are in design/ART.md and design/MOVING.md, the brushes in js/60-brush.js. What js/65-builds-4.js and js/65-builds-6.js use as well stands on G._.town. */
(function () {
  'use strict';
  const hash = G.hash, lay = G._.lay, B = G._.brush, { TAU, clamp, lerp, noise, SHADE, LIT, RAMP } = B;
  const kind = o => Math.min(3, Math.floor((o.v || 0) * 4)), build = (id, def) => G.defBuild(id, Object.assign({ line: false, snow: false }, def));

  /* ================================================================ what several pictures are made of */
  /* Every pixel of a box gets the letter that f(x, y) gives, or stays as it is. */
  function each(p, x0, y0, x1, y1, f) { for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) { const c = f(x, y); if (c) p.set(x, y, c); } return p; }
  /* Bricks, stones and boards come as rectangles: here they are cut to a shape. paint(q, w, h) fills a sheet of the size of the box, inside(x, y) says what of it is used. */
  function clad(p, x0, y0, x1, y1, inside, paint) { const w = x1 - x0 + 1, h = y1 - y0 + 1, q = new G.Px(w, h); paint(q, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = q.d[y * w + x]; if (c !== '.' && inside(x0 + x, y0 + y)) p.set(x0 + x, y0 + y, c); } return p; }
  /* The moving parts of a building in their first picture, for whoever shows it without them (js/60-art.js, o.live). */
  function whole(px, id, o, list) { if (!o.live) G.art.builds[id].parts.forEach((q, i) => { if (list.includes(q.name) && !(q.hot && o.state === 9)) px.blit(G._.partPx(id, i, 0, o), q.x, q.y); }); return px; }
  /* A gable that looks at us, its tip at (cx, y0), half wide on each side: the boards along its edge, and behind them the two planes of its roof, the left one in the light. deep: how far back one sees them. */
  function gable(p, cx, y0, half, deep, slope, ramp, winter, seed, trim) {
    trim = trim || ['Edb', 'cba']; ramp = RAMP[ramp] || ramp;
    for (let x = -half; x <= half; x++) {
      const left = x <= 0, a = Math.abs(x), e = y0 + Math.floor(a * slope), c = a >> 2, rs = a % 4;
      for (let d = 1; d <= deep; d++) { const q = d + (c % 2) * 2, r = hash(q >> 2, c, seed + (left ? 0 : 1)), i = left ? (rs === 0 ? 2 : q % 4 === 0 ? 3 : rs === 3 ? 5 : r > 0.35 ? 4 : 3) : rs === 0 ? 0 : q % 4 === 0 ? 1 : rs === 3 ? 3 : r < 0.25 ? 1 : 2; p.set(cx + x, e - d, winter && d > 1 + hash(x >> 1, 4, seed) * Math.min(3, deep / 2) ? (left ? (d === deep ? 'O' : 'w') : d < deep / 2 ? '2' : '1') : ramp[i]); }
      for (let d = 0; d < 3; d++) p.set(cx + x, e + d, trim[left ? 0 : 1][d]);
    }
    for (let d = 0; d <= deep; d++) p.set(cx, y0 - d, winter ? 'w' : d % 4 ? ramp[5] : ramp[3]); return p;
  }
  /* A round wall, seen from a little above, so that everything on it sags in the middle: r0 wide at y0, r1 at y1, its foot hangs ry lower in the middle. skin(s, v, u): s from -1 to 1 around it, v down, u along it in pixels. */
  function round(p, cx, y0, y1, r0, r1, ry, skin) {
    for (let y = Math.ceil(y0); y <= y1 + ry; y++) { const r = lerp(r0, r1, clamp((y - y0) / Math.max(1, y1 - y0), 0, 1)); for (let x = Math.ceil(cx - r); x <= cx + r; x++) { const s = (x - cx) / r, v = Math.round(y - ry * Math.sqrt(Math.max(0, 1 - s * s))); if (v > y1) continue; const c = skin(s, v, Math.asin(clamp(s, -1, 1)) * r, x, y); if (c) p.set(x, y, c); } }
    return p;
  }
  /* What such a wall is made of: dressed stones ch high, or bricks, or plaster. tones from light to dark. */
  const lightOn = s => s < -0.86 ? 1 : s < 0.2 ? 0 : s < 0.66 ? 1 : 2;
  const stonework = (tones, ch, seed, wide) => (s, v, u) => { const W = wide || 6, row = Math.floor(v / ch), e = v - row * ch, a = u + 90 + (row % 2) * W / 2 + hash(row, 1, seed) * 2, k = Math.floor(a / W), f = a - k * W; let c = hash(k, row, seed) < 0.26 ? 2 : 1; if (e === 0 || f < 1) c--; if (e === ch - 1) c += 2; else if (f >= W - 1) c++; return tones[clamp(c + lightOn(s), 0, tones.length - 1)]; };
  const smooth = (tones, seed) => (s, v, u) => tones[clamp(lightOn(s) + (noise(u / 5 + 20, v / 4, seed) > 0.76 ? 1 : 0), 0, tones.length - 1)];
  /* A round roof in rings of tiles: its tip at (cx, y0), the eaves rx wide at y1 and ry lower in the middle. ramp: six tones or the name of a brush. o.lean: how far the tip leans, o.curve: over 1 it is hollow like a bell, under 1 full like a loaf, o.snow, o.wide: of a tile. */
  function cone(p, cx, y0, y1, rx, ry, rings, ramp, seed, o) {
    o = o || {}; ramp = RAMP[ramp] || ramp; const W = o.wide || 4.4, bend = o.curve || 1, N = 64, wide = [], mid = []; for (let i = 0; i <= N; i++) { wide.push(Math.max(0.7, rx * Math.pow(i / N, bend))); mid.push(cx + (o.lean || 0) * Math.pow(1 - i / N, 1.6)); }
    for (let y = Math.floor(y0); y <= y1 + ry; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      let t = (y - y0) / (y1 - y0), s = 0, c = 1, m = cx, w = 1; for (let i = 0; i < 5; i++) { const k = Math.round(clamp(t, 0, 1) * N); m = mid[k]; w = wide[k]; s = clamp((x - m) / w, -1, 1); c = Math.sqrt(1 - s * s); t = (y - y0) / (y1 - y0 + ry * c); if (Math.abs(x - m) > w + 6) break; }
      if (Math.abs(x - m) > w + 0.4 || t > 1 || t < 0) continue; const step = (y1 - y0 + ry * c) / rings, ring = Math.min(rings - 1, Math.floor(t * rings)), below = (t * rings - ring) * step, left = step - below, u = (Math.asin(s) + 2) * Math.max(3, rx * Math.pow((ring + 0.75) / rings, bend)) / W + (ring % 2) * 0.5, k = Math.floor(u), f = (u - k) * W, r = hash(k, ring, seed);
      if (o.snow && t < 0.97 && left > 1.2 + noise(x / 4, ring, seed) * (ring === rings - 1 ? 5 : 2.4)) { const q = noise(x / 5, y / 4, seed + 3); p.set(x, y, s > 0.6 ? '2' : s > 0.2 ? '1' : q > 0.72 ? '1' : 'w'); continue; }
      let i = r < 0.2 ? 2 : r > 0.86 ? 4 : 3; if (ring && below < 1) i = 1; else if (f < 1) i--; else if (left < 1.3) i++; p.set(x, y, ramp[clamp(i + (s < -0.82 ? 0 : s < -0.1 ? 1 : s < 0.4 ? 0 : s < 0.78 ? -1 : -2), 0, 5)]);
    }
    return p;
  }
  /* A puff of steam or smoke of any size: the smallest are a dot and a square, because a disc of three pixels is a cross. */
  function cloud(p, x, y, r, tones) { const t = tones || 'w12'; x = Math.round(x); y = Math.round(y); return r < 0.6 ? p : r < 1 ? p.set(x, y, t[1]) : r < 1.7 ? p.rect(x, y, 2, 2, t[1]).set(x, y, t[0]).set(x + 1, y + 1, t[2]) : p.puff(x, y, r, t); }
  /* Snow in the shade is gray, not blue. */
  function melt(p) { for (let i = 0; i < p.d.length; i++) if (p.d[i] === 'n') p.d[i] = '2'; return p; }
  /* A tube from (x0, y0) to (x1, y1), w0 thick at its beginning and w1 at its end, round to the eye: ramp from the side in the light to the one in the shade. rings: [[where, 0 to 1, how much thicker], ...] with ringed as their ramp. */
  function tube(p, x0, y0, x1, y1, w0, w1, ramp, rings, ringed) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, dx = (x1 - x0) / L, dy = (y1 - y0) / L, side = -dy * -0.6 + dx * -0.8 > 0 ? 1 : -1, W = Math.max(w0, w1) + 3;
    return each(p, Math.min(x0, x1) - W, Math.min(y0, y1) - W, Math.max(x0, x1) + W, Math.max(y0, y1) + W, (x, y) => { const u = x - x0, v = y - y0, r = u * dx + v * dy, t = (u * -dy + v * dx) * side; if (r < -0.5 || r > L + 0.5) return null; let w = lerp(w0, w1, r / L) / 2, c = ramp; (rings || []).forEach(q => { const d = r - q[0] * L; if (d >= 0 && d < 2) { w += q[1]; c = ringed; } else if (d >= 2 && d < 3) c = ramp.slice(1) + ramp[ramp.length - 1]; }); return Math.abs(t) > w ? null : c[clamp(Math.floor((0.5 - t / w / 2) * c.length), 0, c.length - 1)]; });
  }
  /* Somebody as people look out in the town (js/62-people-art.js), for whoever is seen at work in here. who: a number, the same face every time; o as for G._.personPx. */
  const faces = new Map();
  function guest(who, o) {
    const key = who + JSON.stringify(o); let q = faces.get(key); if (q) return q; if (faces.size > 160) faces.clear();
    q = G._.personPx({ id: who, sex: o.sex || (who % 2 ? 'f' : 'm'), look: { skin: (who * 7) % 6, hair: (who * 5) % 6, style: who % 6, beard: o.beard ? 1 : 0, dye: (who * 3) % 8 }, born: -9999, wear: { id: o.wear || 'dyed_clothes' } }, Object.assign({ move: 'stand', dir: 0, frame: 0, stage: 'adult' }, o)); faces.set(key, q); return q;
  }
  /* A picture inside another one, with its spot on the ground at (x, y), and only what lies in the box. */
  function put(px, q, x, y, x0, y0, x1, y1) { const u = Math.round(x) - (q.fx || 0), v = Math.round(y) - (q.fy || 0); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = q.d[j * q.w + i], a = u + i, b = v + j; if (c !== '.' && (x0 === undefined || (a >= x0 && a <= x1 && b >= y0 && b <= y1))) px.set(a, b, c); } return px; }
  /* A small bird in the air, to the right of it is where it flies: three pictures of the wings. colors: {1: body, 2: wings, 3: beak}. (x, y) is its middle. */
  const WING = [['.2...2.', '.12.12.', '..111..', '...1113', '...22..'], ['.......', '2221222', '..1111.', '...1113', '...22..'], ['.......', '...1...', '..1111.', '.121113', '12..2..']];
  function flying(px, x, y, f, left, colors) { const q = new G.Px(9, 7).stamp(1, 1, WING[[0, 1, 2, 1][((f % 4) + 4) % 4]]); if (colors) q.swap(colors); return px.blit((left ? q.flip() : q).contour(), Math.round(x) - 4, Math.round(y) - 3); }
  /* The tick of the day, for whatever goes by the clock; ten past ten where there is no world. */
  const today = () => G.S && G.S.tick !== undefined ? G.S.tick % 480 : 150;
  /* The water where a hull meets it, from x0 to x1 at row y: foam, and what mirrors below. run: how fast it goes by (0 at rest). */
  function waterline(px, x0, x1, y, f, n, run) {
    const w = x1 - x0; for (let x = x0; x <= x1; x++) { const u = (x - x0) / w, bend = Math.round(1.6 * Math.sin(u * Math.PI)), k = ((x * (run ? 1 : 0.6) + f / n * 12) % 12 + 12) % 12; px.set(x, y + bend, k < 5 ? 'w' : k < 9 ? 'O' : 'o'); if (u > 0.06 && u < 0.94) px.set(x, y + bend + 1, k < 3 ? 'O' : k < 8 ? 'm' : 'o'); if (u > 0.18 && u < 0.82 && k > 8.5) px.set(x, y + bend + 2, run ? 'O' : 'n'); }
    if (run) { for (let i = 0; i < 4; i++) { const t = (f / n + i / 4) % 1; px.rect(Math.round(x0 - 1 - t * 2), y - 2 - Math.round(3 * Math.sin(t * Math.PI)), 1, 1, 'w').rect(Math.round(x0 + 2 - t * 2), y - 1 - Math.round(2 * Math.sin(t * Math.PI)), 2, 1, t < 0.5 ? 'w' : 'O').set(Math.round(x1 - 1 + t * 3), y + 1 + i % 2, 'O'); } } return px;
  }
  G._.town = { each, clad, whole, kind, build, round, stonework, smooth, cone, gable, cloud, tube, waterline, melt, guest, put, flying, today };

  /* ---- windmill: eight walls on a stone foot, a gallery around it, a cap that turns, four great sails; sacks go up on a rope ---- */
  const MILL = { door: ['HFD', 'onm', 'srq', 'xvt'], cap: ['teal', 'slate', 'shingle', 'tile'], cloth: ['w123', 'srqp', 'XEed', 'wOon'], turns: [2 / 5, 4 / 7, 3 / 4, 1, 4 / 3, 7 / 4, 5 / 2, 4, 8, 0, 1 / 8, 1 / 4].map((t, i) => (Math.atan(t) + (i > 8 ? Math.PI / 2 : 0)) / TAU) };
  /* Four sails around (cx, cy), R long, turned by `turn`. Lines in them are counted in rows of pixels, so that they stay clean at every angle. cloth: lit, plain, fold, shade. */
  function sails(p, cx, cy, R, turn, cloth, wide) {
    for (let k = 0; k < 4; k++) {
      const a = (turn + k / 4) * TAU, dx = Math.sin(a), dy = -Math.cos(a), m = Math.max(Math.abs(dx), Math.abs(dy)), up = -dx * 0.6 - dy * 0.8, side = -dy * -0.6 + dx * -0.8 > 0 ? 1 : -1, far = Math.round(R / m), near = Math.round(8 / m), W = Math.round(wide / m), step = Math.round(5 / m), end = near + Math.floor((far - 1 - near) / step) * step;
      each(p, cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
        const u = x - cx, v = y - cy, s = Math.round((u * dx + v * dy) / m), t = Math.round((u * -dy + v * dx) / m); if (s < 0 || s > far) return null;
        if (Math.abs(t) < 2) return t * side > 0 ? 'e' : t ? 'b' : s % 9 === 4 ? 'b' : 'c';                                       // the beam it hangs on
        if (s < near || s > end) return null; if (t < 0) return t < -3 ? null : t === -2 ? 'c' : side < 0 ? 'e' : 'd';             // the board that cuts the wind
        if (t > W) return null; if (t === W) return side > 0 ? 'e' : 'b'; const q = (s - near) % step; if (q === 0) return t > 1 && t < W && s !== near && s !== end ? cloth[3 - (up > 0.3 ? 1 : 0)] : side > 0 ? 'd' : 'b';
        const l = up * 0.9 + (q < step / 2 ? 0.2 : -0.2) + (t < 4 ? -0.7 : t > W - 3 ? 0.25 : 0) + (hash(k * 9 + Math.floor((s - near) / step), 1, 4) - 0.5) * 0.3; return cloth[l > 0.25 ? 0 : l > -0.75 ? 1 : 2];
      });
    }
    return p.disc(cx, cy, 3.6, 'b').disc(cx - 0.3, cy - 0.3, 2.9, 'd').disc(cx, cy, 2, '4').set(cx - 1, cy - 1, '1').set(cx, cy - 1, '2').set(cx - 1, cy, '2');
  }

  const MILLSTONE = ['...2112....', '..1w1122...', '.1w113223..', '.1113k3223.', '211bkkk3334', '21k3bkk3k34', '2133kbk3334', '.2k333333k.', '.322k33k34.', '..3333334..', '...34444...'];
  const FLOUR = ['..qE...', '..EUe..', '...r...', '..wUY..', '.wUUYe.', 'wUUUUYe', 'wUwUUYe', 'UUUUYYe', 'UUUUYee', '.YYYee.'];
  build('windmill', { sw: 72, sh: 104, lights: [[36, 58, 1.4], [36, 84, 1.6]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, half = y => 12.4 + (y - 40) * 0.112, face = (x, y) => { const s = (x - 35.5) / half(y); return s < -1 || s > 1 ? -1 : s < -0.44 ? 0 : s < 0.46 ? 1 : 2; };
    /* the eight walls, of which one sees three: in the light, straight on, in the shade */
    lay(px, p => {
      const box = [[17, 30], [27, 45], [40, 54]], skin = [
        (i, q, w, h) => q.bricks(0, 0, w - 1, h - 1, 5 + i, ['VWtJJe', 'aVWttJ', 'kaVVWt'][i]), (i, q, w, h) => i === 1 ? q.plaster(0, 0, w, h, 0, 4) : q.rect(0, 0, w, h, i ? 'Z' : 'w'),
        (i, q, w, h) => q.planks(0, 0, w, h, { dir: 'h', ramp: ['bdde', 'acdd', 'abbc'][i], seed: 2 + i }), (i, q, w, h) => q.rubble(0, 0, w - 1, h - 1, 5 + i, ['11223', '12334', '3445I'][i])][n];
      box.forEach((b, i) => clad(p, b[0], 40, b[1], 71, (x, y) => face(x, y) === i, (q, w, h) => skin(i, q, w, h)));
      for (let y = 40; y < 72; y++) { const l = Math.ceil(35.5 - half(y) * 0.44), r = Math.floor(35.5 + half(y) * 0.46); p.set(l, y, n === 2 ? 'e' : LIT[p.get(l, y)] || 'w').set(r, y, SHADE[p.get(r, y)] || 'a'); }
      p.window(31, 50, 10, 12, { panes: 2, bars: 1, lit: o.night, frame: n === 1 ? 'dcb' : 'w12', sill: false }).rect(30, 62, 12, 1, winter ? 'w' : n === 1 ? 'e' : '1').rect(30, 63, 12, 1, n === 1 ? 'b' : '3');
      p.shade(16, 42, 40, 4);
    });
    /* the foot: cut stone, the door in the middle */
    const low = y => 18.4 + (y - 72) * 0.05, at = (x, y) => { const s = (x - 35.5) / low(y); return s < -1 || s > 1 ? -1 : s < -0.46 ? 0 : s < 0.48 ? 1 : 2; };
    lay(px, p => {
      ['w1123', '12234', '3445I'].forEach((t, i) => clad(p, [15, 25, 42][i], 70, [29, 46, 56][i], 101, (x, y) => at(x, y) === i, (q, w, h) => q.stones(0, 0, w - 1, h - 1, 4, 8 + i, t)));
      p.rect(15, 100, 41, 2, '3').rect(15, 100, 41, 1, winter ? 'w' : '2').rect(45, 100, 11, 2, '4'); p.door(29, 75, 13, 25, { ramp: MILL.door[n], lit: o.night, arch: true, step: false }); p.rect(28, 99, 15, 1, winter ? 'w' : '1').rect(28, 100, 15, 1, '2').rect(28, 101, 15, 1, '4'); p.shade(15, 70, 41, 6);
    });
    /* the gallery: its floor seen from above, brackets below, a rail in front */
    lay(px, p => { [[19, -1], [27, 0], [44, 0], [52, 1]].forEach(q => p.line(q[0] - q[1] * 5, 77, q[0] + q[1] * 2, 70, 'b').line(q[0] - q[1] * 5 + 1, 77, q[0] + q[1] * 2 + 1, 70, 'c')); });
    lay(px, p => { p.poly([[15, 64], [56, 64], [61, 67], [54, 70], [17, 70], [10, 67]], 'd'); for (let x = 10; x < 62; x += 4) p.line(x, 64, 35 + (x - 35) * 1.12, 70, 'c'); each(p, 9, 66, 62, 72, (x, y) => p.get(x, y - 2) !== '.' && p.get(x, y) === '.' ? (p.get(x, y - 1) !== '.' ? 'E' : 'b') : null); if (winter) each(p, 9, 63, 62, 69, (x, y) => p.get(x, y) !== '.' && hash(x >> 1, y, 3) < 0.86 ? (y > 68 ? 'O' : 'w') : null); });
    for (let y = 60; y < 66; y++) for (let x = 20; x < 56; x++) if (face(x, y) >= 0 && y > 62) px.shadeAt(x, y);
    lay(px, p => {
      const post = [[10, 66, 56], [17, 70, 59], [29, 70, 59], [41, 70, 59], [53, 70, 59], [60, 66, 56]]; p.line(10, 57, 17, 60, 'e').rect(17, 60, 37, 1, 'E').line(54, 60, 61, 57, 'd').line(10, 62, 17, 65, 'c').rect(17, 65, 37, 1, 'd').line(54, 65, 61, 62, 'b');
      post.forEach(q => p.rect(q[0], q[2], 2, q[1] - q[2] + 1, 'd').rect(q[0] + 1, q[2] + 1, 1, q[1] - q[2], 'b').rect(q[0], q[2], 2, 1, winter ? 'w' : 'E')); if (winter) p.rect(19, 60, 10, 1, 'w').rect(31, 60, 10, 1, 'w').rect(43, 60, 10, 1, 'w');
    });
    /* the cap: a round hood of shingles, open in front, where the shaft comes out */
    lay(px, p => {
      const hood = (x, y) => { const v = (y - 15) / 25, w = 18.5 * Math.pow(Math.max(0, 1 - Math.pow(1 - v, 2.2)), 0.54); return y >= 15 && y < 41 && Math.abs(x - 35.5) <= w; };
      p.tiles(16, 13, 56, 40, hood, MILL.cap[n], 7); each(p, 16, 14, 56, 40, (x, y) => hood(x, y) ? (!hood(x - 2, y - 1) ? LIT[p.get(x, y)] : x > 45 + (y - 40) * 0.12 ? SHADE[p.get(x, y)] : null) : null); if (winter) p.snowed(16, 14, 56, 35, hood, 4 + n);
      const mouth = (x, y, g) => y < 41 && Math.hypot((x - 35.5) / (9 + g), (y - 41) / (15 + g)) <= 1; each(p, 20, 22, 52, 40, (x, y) => mouth(x, y, 2) ? (mouth(x, y, 0) ? (y % 3 === 0 ? 'a' : 'b') : x < 36 ? (winter ? 'w' : 'E') : 'd') : null);
      p.rect(16, 40, 40, 1, 'E').rect(16, 41, 40, 1, 'd').rect(16, 42, 40, 1, 'b').rect(46, 40, 10, 1, 'd').rect(46, 41, 10, 1, 'c').rect(35, 11, 2, 4, 'c').set(35, 11, 'e').rect(34, 8, 4, 3, 'v').rect(34, 8, 3, 1, 'x').set(34, 9, 'X').rect(37, 9, 1, 2, 'u');
    });
    /* what stands in front of it */
    if (n % 2 === 0) lay(px, p => { p.stamp(9, 91, MILLSTONE); if (winter) p.rect(12, 91, 4, 1, 'w'); }); else lay(px, p => { p.rect(8, 92, 9, 9, 'c').rect(8, 92, 1, 9, 'd').rect(16, 92, 1, 9, 'b').rect(7, 91, 11, 1, 'e').rect(8, 95, 9, 1, '3').rect(8, 99, 9, 1, '4').rect(9, 89, 7, 2, winter ? 'w' : 'x').rect(10, 88, 5, 1, winter ? 'w' : 'X').rect(14, 90, 2, 1, 'v').rect(11, 92, 1, 3, 'b').rect(13, 96, 1, 3, 'b'); });
    lay(px, p => { p.stamp(53, 88, FLOUR).stamp(48, 92, FLOUR); if (winter) p.rect(50, 91, 4, 1, 'w'); }); if (!winter) px.tuft(20, 102, 0, 0.6).tuft(60, 101, 0, 0.7);
    whole(px, 'windmill', o, ['sails']);
  }, parts: [
    G._.brush.doorPart(29, 75, 13, 25, o => ({ ramp: MILL.door[kind(o)], arch: true, step: false })),
    /* the miller looks out */
    { x: 32, y: 51, w: 8, h: 10, n: 14, ms: 290, when: 'home', draw(px, f, o) { px.somebody(0, 0, 8, 10, f, 14, o.night, 2).rect(4, 0, 1, 10, kind(o) === 1 ? 'c' : '1').rect(0, 5, 8, 1, kind(o) === 1 ? 'c' : '1'); } },
    /* a sack of flour goes up on a rope, and the rope comes down again */
    { x: 57, y: 64, w: 15, h: 38, n: 18, ms: 170, when: 'use', draw(px, f) { const y = [26, 26, 25, 23, 20, 17, 14, 11, 8, 6, 6, 6, 8, 12, 17, 22, 25, 26][f], up = f < 11; lay(px, p => p.rect(1, 3, 9, 2, 'c').rect(1, 3, 9, 1, 'e').rect(8, 5, 2, 1, '4')); px.rect(8, 5, 1, y - 4, 'e'); if (up) lay(px, p => p.stamp(5, y, FLOUR)); else px.set(8, y + 1, '4').set(9, y + 2, '4').set(8, y + 3, '3'); } },
    { name: 'sails', x: 0, y: -1, w: 72, h: 72, n: 12, ms: 110, fast: true, line: true, draw(px, f, o) { sails(px, 35.5, 35.5, 34, -MILL.turns[f], MILL.cloth[kind(o)], 9); } }
  ] });

  /* ---- bridge: planks laid over two long trees, bowed a little; posts and ropes behind, stubs in front. People walk over it, so nothing in front may stand higher than an ankle. Between the planks one sees the river ---- */
  const DECK = [['bcdeE', 'E'], ['aTRPQ', 'Q'], ['bcdeE', 'E'], ['aVtJe', 'e']], bow = x => Math.round(3 * (1 - Math.pow((x - 37.5) / 37.5, 2)));
  /* A rope that hangs from (x0, y0) to (x1, y1), two pixels thick and twisted. */
  function rope(p, x0, y0, x1, y1, sag, snow) { for (let x = x0; x <= x1; x++) { const u = (x - x0) / (x1 - x0), y = Math.round(lerp(y0, y1, u) + sag * 4 * u * (1 - u)); p.set(x, y, snow ? 'w' : (x + y) % 3 ? 'E' : 'd').set(x, y + 1, (x + y) % 3 === 1 ? 'b' : 'd'); } return p; }
  build('bridge', { sw: 76, sh: 54, draw(px, o) {
    const n = kind(o), winter = o.season === 3, [wood, pale] = DECK[n], posts = [3, 19, 36, 53, 69], stubs = [7, 27, 45, 64];
    /* the piles in the river, and the two trees everything lies on */
    lay(px, p => { [27, 45].forEach(x => p.rect(x, 46, 5, 8, 'b').rect(x, 46, 1, 8, 'c').rect(x + 3, 46, 2, 8, 'a')); each(p, 1, 40, 74, 53, (x, y) => { const t = y + bow(x) - 50; return t < 0 || t > 4 ? null : t === 0 ? 'c' : t < 3 ? ((x >> 2) % 5 === 0 ? 'a' : 'b') : 'a'; }); });
    /* the planks: each has its own tone, its nails, its grain; where everybody walks they are worn */
    lay(px, p => each(p, 1, 15, 74, 53, (x, y) => {
      const t = y + bow(x), k = Math.floor((x + 1) / 6), i = (x + 1) % 6, own = hash(k, 3, 7 + n), end = 50 + (own > 0.8 ? 1 : own < 0.25 ? -1 : 0), hole = k === 8 && t > 41 && (i > 2 || t > 44); if (t < 21 || t > end + 1 || (hole && t > end - 1)) return null;
      if (i === 5 || hole) return t < 25 || t > 48 ? 'k' : t < 29 ? 'l' : hash(k, t >> 2, 9) < 0.3 ? 'n' : 'm'; if (t > end) return wood[0];
      if (winter && Math.abs(t - 36) + hash(x >> 1, t >> 1, 6) * 9 > 13) return t === end ? '1' : hash(x >> 2, t >> 1, 4) < 0.2 ? 'O' : 'w';
      if ((t === 26 || t === 46) && (i === 1 || i === 3)) return wood[0]; const worn = Math.abs(t - 36) < 6 + own * 4, l = (own < 0.22 ? 1.6 : own > 0.72 ? 2.9 : 2.2) + (i === 0 ? 0.9 : i === 4 ? -1 : 0) + (worn ? 0.5 : 0) - (t < 25 ? 1.4 : 0) - (hash(k * 7 + i, (t + Math.floor(own * 9)) >> 2, 5) > 0.84 ? 1 : 0);
      if (n === 2 && !winter && (t < 27 || t > 43) && noise(x / 4, t / 3, 8) > 0.62) return 'gghi'[clamp(Math.round(l), 0, 3)];          // moss where nobody walks
      return wood[clamp(Math.round(l), 0, 4)];
    }));
    /* behind: a kerb, the posts, two ropes */
    lay(px, p => { for (let x = 1; x < 75; x++) { const y = 20 - bow(x); p.set(x, y, winter ? 'w' : x < 50 ? 'e' : 'd').set(x, y + 1, 'c').set(x, y + 2, x % 9 ? 'b' : 'a'); } });
    lay(px, p => { for (let i = 0; i < 4; i++) { const a = posts[i] + 2, b = posts[i + 1] + 2; rope(p, a, 7 - bow(a), b, 7 - bow(b), 3, winter); rope(p, a, 14 - bow(a), b, 14 - bow(b), 2); } });
    lay(px, p => posts.forEach(x => { const y = 4 - bow(x + 2); p.rect(x, y, 5, 18, 'c').rect(x, y, 1, 18, 'd').rect(x + 1, y + 1, 1, 17, 'd').rect(x + 3, y, 2, 18, 'b').rect(x + 4, y + 2, 1, 16, 'a').rect(x, y - 1, 5, 2, winter ? 'w' : pale).rect(x + 1, y - 2, 3, 1, winter ? 'w' : pale).rect(x + 4, y, 1, 1, 'c'); [3, 10].forEach(d => p.stamp(x, y + d, ['EeEed', 'dbdcb', 'EeEed'])); }));
    /* in front: stubs of the piles, and a rope that hangs over the side */
    for (let i = 0; i < 3; i++) lay(px, p => { const a = stubs[i] + 2, b = stubs[i + 1] + 2; rope(p, a, 47 - bow(a), b, 47 - bow(b), 3); });
    lay(px, p => stubs.forEach((x, i) => { const y = 44 - bow(x + 2), low = i % 3 ? 53 : 52; p.rect(x, y, 5, low - y, 'c').rect(x, y, 1, low - y, 'd').rect(x + 3, y, 2, low - y, 'b').rect(x, y - 1, 5, 2, winter ? 'w' : 'E').rect(x + 1, y, 3, 1, winter ? '1' : 'e').stamp(x, y + 3, ['EeEed', 'dbdcb']); }));
    /* the banks: stones that hold the ends */
    lay(px, p => { p.stamp(1, 47, ['.112..', '11223.', '122334', '.3344.']).stamp(69, 48, ['.1122.', '112234', '.3444.']).stamp(0, 17, ['.12.', '1223', '2334']).stamp(72, 18, ['.12.', '1223', '2334']); if (winter) p.snow(1); });
  }, parts: [
    /* light on the river, seen through the gaps */
    { x: 1, y: 22, w: 74, h: 26, n: 8, ms: 150, draw(px, f) { for (let k = 0; k < 12; k++) for (let i = 0; i < 2; i++) { const x = 6 * k + 4, y = Math.floor((hash(k, i, 3) + f / 8) % 1 * 22) + 3 - bow(x + 1), on = hash(k, i + (f >> 2), 5) < 0.7; if (on) px.set(x, y, 'O').set(x, y + 1, 'o'); } } },
    /* and where it runs around the piles */
    { x: 21, y: 48, w: 36, h: 12, n: 8, ms: 170, draw(px, f) { [6, 24].forEach((x, i) => { const g = (f + i * 3) % 8; px.rect(x, 5, 5, 1, 'O').set(x - 1, 4, 'o').set(x + 5, 4, 'o'); for (let q = 0; q < 2; q++) { const d = (g / 8 + q / 2) % 1, w = Math.round(d * 5), y = 5 + Math.round(d * 5); if (d < 0.86) { px.set(x - 1 - w, y, d < 0.4 ? 'w' : 'o').set(x + 5 + w, y, d < 0.4 ? 'w' : 'o').set(x - w, y, 'o').set(x + 4 + w, y, 'o'); } } }); } },
    /* ribbons somebody has tied to the rope, one for every wish */
    { x: 5, y: 5, w: 66, h: 14, n: 10, ms: 160, when: q => q.season !== 3, draw(px, f, o) { const n = kind(o); if (n % 2 === 0) return; [[5, 0], [11, 1], [22, 2], [27, 3], [43, 1], [57, 2], [61, 0]].forEach(([x, c], i) => { const r = [['s', 'r', 'q'], ['O', 'o', 'n'], ['X', 'x', 'v'], ['B', 'A', 'z']][(c + n) % 4], y = 6 - bow(x + 5) - (i % 2 ? 0 : 1); for (let j = 0; j < 6; j++) { const by = Math.round(Math.sin((f / 10 - j / 9 + i * 0.17) * TAU) * j * 0.3); px.set(x + by, y + j, r[j ? 1 : 0]).set(x + 1 + by, y + j, r[j > 3 ? 2 : 1]); if (j === 5 && i % 2) px.set(x + by, y + 6, r[1]); } }); } },
    /* a wagtail on the rail: it bobs, looks around, hops a post further */
    { x: 15, y: -9, w: 32, h: 12, n: 24, ms: 210, when: q => !q.night && q.season !== 3, draw(px, f) { const far = f > 8 && f < 20, hop = f === 8 || f === 9 || f === 19 || f === 20, x = hop ? (f === 8 || f === 20 ? 8 : 15) : far ? 22 : 3, y = hop ? 1 : far ? 4 : 5, up = f % 3 === 1, look = f % 7 > 4; lay(px, p => p.stamp(x, y, hop ? ['.k1......', 'vkw33322.', '.www3.32.', '..w1.....'] : up ? ['.k1....k.', 'vkw3333..', '.www33...', '..v.v....'] : look ? ['.1k......', '.wkv33...', '.www3333k', '..v.v....'] : ['.k1......', 'vkw33....', '.www3333k', '..v.v....'])); } }
  ] });

  /* ---- school: the entrance under a gable with the bell above it, and a long window through which one sees the class. What lies in front of it goes with the season ---- */
  const SCHOOL = { wall: ['VWWt', 'aYUU', 'abcd', 'fDDF'], roof: ['shingle', 'tile', 'straw', 'slate'], door: ['HFD', 'onm', 'srq', 'xvt'], trim: ['w12', 'dcb', 'w12', 'w12'] };
  /* What the teacher has drawn on the board: a sun over the hills, a fish, a tree, a house. */
  const CHALK = [['..x..x..x......', '...xxx........o', '.x.xxx.x....oo.', '....x.....oo...', '...ww...ww.....', '.ww..www..ww...'], ['...............', '...oooo...o....', '.ooooooo.oo..w.', 'okoooooooo..w..', '.ooooooo.oo..w.', '...oooo...o....'], ['....jjj........', '...jjjjj...x.x.', '...jjjjj....x..', '....jjj....x.x.', '.....e.........', '...wwewww......'], ['.....s.........', '...sssss....x..', '..sssssss..xxx.', '...w.w.w....x..', '...w.www..h.h..', '...wwwww.hhhhh.']];
  function classroom(p, x, y, w, h, night, n) {
    p.rect(x, y, w, h, night ? 'v' : 'c').rect(x, y, w, 2, night ? 'u' : 'a'); if (night) each(p, x, y + 2, x + w - 1, y + h - 1, (a, b) => { const d = Math.hypot((a - x - 23) / 1.5, b - y - 9); return d < 6 ? 'x' : d < 11 ? null : 'u'; }); for (let i = 5; i < w; i += 6) p.rect(x + i, y + 2, 1, h - 2, night ? 't' : 'b');
    p.rect(x + 4, y + 1, 17, 9, 'd').rect(x + 5, y + 2, 15, 7, night ? 'g' : 'f').rect(x + 4, y + 10, 17, 1, night ? 't' : 'a').stamp(x + 5, y + 2, CHALK[n]);
    p.rect(x + 23, y, 1, 5, 'I').rect(x + 22, y + 5, 3, 3, night ? 'X' : '2').set(x + 23, y + 8, night ? 'x' : '4'); return p.rect(x, y + h - 3, w, 1, 'e').rect(x, y + h - 2, w, 2, 'b').rect(x + 3, y + h - 4, 4, 1, 'w').rect(x + 18, y + h - 4, 4, 1, 'o');
  }
  build('school', { sw: 60, sh: 82, lights: [[41, 58, 2.6], [14, 64, 1.4]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, w = SCHOOL.wall[n], roof = SCHOOL.roof[n], t = SCHOOL.trim[n], right = y => 55 + Math.round((y - 18) * 0.13), left = y => 22 - Math.round((y - 18) * 0.2), plane = (x, y) => x >= left(y) && x <= right(y);
    /* the long room behind */
    lay(px, p => {
      p.planks(20, 44, 36, 30, { dir: 'h', size: 3, ramp: w, seed: 4 }).rect(55, 44, 2, 30, t[1]).rect(56, 44, 1, 30, t[2]).stones(20, 73, 57, 79, 3, 14).rect(20, 73, 38, 1, winter ? 'w' : '1').shade(20, 44, 38, 2);
      p.rect(27, 46, 28, 25, t[1]).rect(27, 46, 28, 1, t[0]).rect(27, 46, 1, 25, t[0]).rect(54, 47, 1, 24, t[2]); classroom(p, 28, 47, 26, 23, o.night, n);
      p.rect(26, 70, 30, 1, winter ? 'w' : t[0]).rect(26, 71, 30, 1, t[2]); for (let y = 45; y < 80; y++) for (let x = 20; x < 28 + (y - 45) * 0.06; x++) if (x < 27 || y > 71) p.shadeAt(x, y);
    });
    lay(px, p => {
      if (roof === 'straw') p.thatch(14, 18, 60, 45, plane, 5); else p.tiles(14, 18, 60, 44, plane, roof, 21); if (winter) p.snowed(14, 17, 60, 44, plane, 5 + n);
      const r = RAMP[roof]; for (let x = left(18); x <= right(18); x++) p.set(x, 17, winter ? 'w' : r[x % 6 ? 5 : 3]).set(x, 18, winter ? '1' : r[x % 6 ? 3 : 1]); for (let y = 19; y < 45; y++) if (!winter || y > 42) p.set(right(y), y, r[1]);
      if (roof !== 'straw') p.rect(17, 45, 43, 1, winter ? '1' : t[1]).rect(17, 46, 43, 1, t[2]); p.shadePoly([[24, 18], [36, 38], [36, 45], [26, 45]]); if (winter) melt(p);
    });
    /* the entrance stands forward: walls, door, an apple on a shield, steps */
    lay(px, p => {
      const front = (x, y) => y > 29 + Math.abs(x - 14) * 1.1; clad(p, 3, 29, 25, 75, front, (q, a, b) => q.planks(0, 0, a, b, { dir: 'h', size: 3, ramp: w, seed: 9 })); p.rect(3, 45, 2, 31, t[0]).rect(5, 45, 1, 31, w[0]).rect(24, 45, 2, 31, t[1]).rect(25, 45, 1, 31, t[2]);
      p.door(8, 49, 13, 26, { ramp: SCHOOL.door[n], frame: t, lit: o.night, arch: true, step: false }).shade(6, 45, 18, 1); p.disc(14, 41, 4.4, t[1]).disc(13.7, 40.7, 4, t[0]).disc(14, 41, 3.4, n === 1 ? 'U' : 'w').stamp(11, 38, ['...bi.', '.rrbrr', 'rSrrrq', 'rrrrrq', '.rrrq.', '..q.q.'])
    });
    lay(px, p => p.rect(4, 75, 21, 2, '2').rect(4, 75, 21, 1, winter ? 'w' : '1').rect(4, 77, 21, 1, '4').rect(2, 78, 25, 2, '2').rect(2, 78, 25, 1, winter ? 'w' : '1').rect(2, 80, 25, 1, '4').rect(11, 76, 1, 1, '3').rect(19, 79, 1, 1, '3').rect(7, 79, 1, 1, '3'));
    lay(px, p => gable(p, 14, 28, 13, 9, 1.18, roof, winter, 31, [n === 1 ? 'Edb' : 'w13', n === 1 ? 'cba' : '234'])); for (let x = 5; x < 24; x++) for (let y = 0; y < 3; y++) px.shadeAt(x, 31 + Math.floor(Math.abs(x - 14) * 1.18) + y);
    /* the bell in its little house on the ridge */
    lay(px, p => { p.rect(8, 19, 13, 2, t[0]).rect(8, 21, 13, 1, t[2]).rect(9, 9, 11, 10, 'a').rect(8, 9, 2, 10, t[0]).rect(18, 9, 2, 10, t[1]).rect(20, 9, 1, 10, t[2]).rect(10, 9, 8, 1, 'k'); });
    lay(px, p => { const r = RAMP[roof]; for (let y = 1; y < 9; y++) { const a = Math.round((y + 0.6) * 0.98); for (let x = -a; x <= a; x++) p.set(14 + x, y + 1, winter && y < 7 - hash(x >> 1, 2, 3) * 3 ? (x < 1 ? 'w' : '1') : y % 3 === 2 ? r[x < 0 ? 2 : 1] : r[x < 0 ? 4 : 2]); } p.set(14, 1, 'x').set(14, 0, 'x'); });
    if (winter) px.rect(8, 19, 13, 1, 'w');
    /* in front: a ball in spring and summer, a heap of leaves in autumn, a man of snow in winter */
    if (winter) px.rect(30, 79, 4, 1, 'O').rect(37, 80, 6, 1, 'O');
    else if (o.season === 2) { lay(px, p => { for (let i = 0; i < 90; i++) { const a = hash(i, 1, 6) * 2 - 1, b = hash(i, 2, 6); p.rect(48 + a * 8, 80 - b * 6.5 * (1 - a * a), 2, 1, 'uvxtWrvu'[i % 8]); } }); [[30, 79, 'v'], [35, 80, 'u'], [38, 78, 'x'], [58, 79, 'r'], [33, 77, 't']].forEach(q => px.rect(q[0], q[1], 2, 1, q[2])); }
    else { lay(px, p => p.disc(50.5, 76.5, 3, 'r').rect(50, 74, 1, 6, 'q').rect(48, 76, 3, 1, 'w').rect(51, 77, 3, 1, 'x').set(49, 75, 'S').set(52, 79, 'p').set(53, 78, 'q')); px.posy(33, 80, B.rows([['.x.', 'xux'], ['.C.', 'CxC'], ['.w.', 'wvw'], ['.o.', 'oxo']][n]), [[-3, 5], [2, 6]], 0); }
    if (!winter) px.tuft(58, 80, 0, 0.6); whole(px, 'school', o, winter ? ['bell', 'snowman'] : ['bell']);
  }, parts: [
    G._.brush.doorPart(8, 49, 13, 26, o => ({ ramp: SCHOOL.door[kind(o)], frame: SCHOOL.trim[kind(o)], arch: true, step: false })),
    /* the class: one looks out, one knows the answer, one draws */
    { x: 28, y: 47, w: 26, h: 23, n: 16, ms: 230, when: 'home', draw(px, f, o) {
      const n = kind(o), up = [0, 0, 0, 1, 2, 2, 1, 2, 2, 1, 2, 1, 0, 0, 0, 0][f], kid = (who, x, dir, move, fr, y) => put(px, guest(who, { stage: 'child', dir, move, frame: fr }), x, (y || 24) + 8, 0, 0, 25, 19);
      kid(5 + n, 4, f > 9 && f < 14 ? 3 : 0, 'talk', f % 8); kid(9 + n * 3, 22, f < 6 ? 0 : 2, 'talk', (f + 3) % 8, 25); kid(14 + n * 5, 13, 0, 'stand', (f >> 1) % 8, 24 - (up > 1 ? 1 : 0));
      if (up) lay(px, p => p.limb([[18, 20], [18, up > 1 ? 11 : 15]], 2, 'wUY').rect(17, up > 1 ? 8 : 12, 2, 2, '7')); px.rect(0, 20, 26, 1, 'e').rect(0, 21, 26, 2, 'b').rect(2, 19, 5, 1, 'w').rect(18, 19, 5, 1, 'o').set(7, 19 - (f & 1), 'u').set(8, 18 - (f & 1), 'x'); } },
    /* the bell: it hangs still, and calls when school begins (the sound of it is in js/76-life-sounds.js) */
    { name: 'bell', x: 9, y: 9, w: 11, h: 10, n: 1, draw(px, f, o) { ring(px, 5, 1, 0); } },
    { x: 9, y: 9, w: 11, h: 10, n: 8, ms: 90, when: q => { const t = today(); return t >= 62 && t < 78 && q.speed < 10; }, draw(px, f) { ring(px, 5, 1, [0, 1, 2, 1, 0, -1, -2, -1][f]); } },
    { name: 'snowman', x: 42, y: 58, w: 18, h: 24, n: 10, ms: 190, when: q => q.season === 3, draw(px, f) {
      lay(px, p => { p.line(12, 14, 15, 9, 'b').set(16, 9, 'b').set(15, 7, 'b').line(5, 14, 2, 11, 'b').set(1, 12, 'b').disc(8, 18, 4.6, '2').disc(7.6, 17.6, 3.8, 'w').disc(8, 9.6, 3.6, '1').disc(7.6, 9.2, 2.8, 'w').rect(4, 5, 8, 1, 'l').rect(5, 2, 6, 3, 'm').rect(5, 2, 1, 3, 'n').rect(5, 4, 6, 1, 'r'); });
      px.rect(6, 8, 1, 2, 'k').rect(9, 8, 1, 2, 'k').rect(5, 10, 3, 1, 'u').set(4, 10, 'v').set(8, 16, 'I').set(8, 19, 'I'); const by = [0, 0, 1, 1, 1, 0, 0, -1, -1, 0][f]; px.rect(4, 13, 8, 1, 'r').rect(5, 14, 6, 1, 'q').rect(10, 14, 2, 2, 'r').rect(10 + (by > 0 ? 1 : 0), 16, 2, 2, 'r').rect(10 + by, 18, 2, 1, 's'); } },
    /* a butterfly over the flowers, a leaf that the wind takes from the heap */
    { x: 24, y: 62, w: 34, h: 18, n: 24, ms: 130, when: q => !q.night && q.season !== 3, draw(px, f, o) { const a = f / 24 * TAU; if (o.season === 2) { if (f < 16) { const x = 24 - f * 1.5, y = 12 - Math.sin(f / 16 * Math.PI) * 8; px.rect(x, y, f % 4 < 2 ? 2 : 1, 1, 'v').set(x, y + 1, 'u'); } return; } const x = Math.round(12 + 9 * Math.sin(a)), y = Math.round(8 + 4 * Math.sin(a * 2 + 1)), c = ['x', 'w', 'o', 'C'][kind(o)]; if (f % 2) px.set(x, y, c).set(x, y + 1, 'k').set(x + 1, y, c); else px.set(x - 1, y, c).set(x + 1, y, c).set(x, y + 1, 'k').set(x - 1, y - 1, c).set(x + 1, y - 1, c); } }
  ] });
  /* A bell with its crown at (x, y), 7 high; swing: -2 to 2, how far it hangs to the right, the clapper later than the bell. */
  function ring(px, x, y, swing) {
    const s = swing, B7 = ['..v..', '.xvu.', '.xvu.', '.xvut', 'Xxvut', 'vvuut']; px.rect(x - 1, y, 3, 1, '3'); B7.forEach((r, j) => px.stamp(x - 2 + Math.round(s * j / 4), y + 1 + j - (Math.abs(s) > 1 && j > 3 ? 1 : 0), [r])); return px.rect(x + Math.round(s * 1.6) - (s > 0 ? 1 : 0), y + 7 - (Math.abs(s) > 1 ? 1 : 0), 2, 1, 'd');
  }

  /* ---- clock tower: a door, a white face as large as a cart wheel, a bell under a copper spire. It shows what time it really is; pigeons sit on the ledge, and when the hour strikes they are all in the air ---- */
  const CLOCK = { wall: ['brick', 'XEedc', '12334', 'YUUZZ'], edge: ['EedcY', 'w1233', 'w1Z4Y', 'dcbaT'], roof: ['teal', 'slate', 'tile', 'blue'], door: ['dcb', 'onm', 'srq', 'HFD'] };
  /* Six in the morning when the bell is first heard, noon at tick 190, six in the evening at 320 (js/76-life-sounds.js rings it then). */
  function oclock() { const t = today(); return ((t < 60 ? 6 - (60 - t) / 220 * 12 : t < 320 ? 6 + (t - 60) / 130 * 6 : 18 + (t - 320) / 220 * 12) + 24) % 24; }
  const strikes = q => q.speed < 10 && oclock() % 1 < 0.17;
  /* A hand of a clock around the middle of four pixels at (x, y). */
  function hand(px, x, y, turn, long, thick) { const a = turn * TAU, dx = Math.sin(a), dy = -Math.cos(a); for (let q = -1; q <= long; q += 0.25) { const u = x + 0.5 + dx * q, v = y + 0.5 + dy * q; px.set(Math.floor(u + 0.001), Math.floor(v + 0.001), 'k'); if (thick) px.set(Math.floor(u + Math.abs(dy) * 0.8), Math.floor(v + Math.abs(dx) * 0.8), 'k'); } return px; }
  const hands = []; for (let k = 0; k < 24; k++) hands.push({ name: 'hour' + k, x: 11, y: 51, w: 22, h: 22, when: () => Math.floor(oclock() * 2) % 24 === k, draw(px) { hand(px, 10, 10, k / 24, 4.6, true); } });
  for (let k = 0; k < 12; k++) hands.push({ name: 'minute' + k, x: 11, y: 51, w: 22, h: 22, when: () => Math.floor(oclock() % 1 * 12) === k, draw(px) { hand(px, 10, 10, k / 12, 7.4).rect(10, 10, 2, 2, 'q'); } });
  build('clock_tower', { sw: 46, sh: 112, lights: [[22, 62, 2.6], [22, 96, 1.4]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, e = CLOCK.edge[n], wall = (p, x0, y0, x1, y1, s) => { const w = CLOCK.wall[n]; if (n === 0) p.bricks(x0, y0, x1, y1, s, w); else if (n === 3) p.plaster(x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, s); else p.stones(x0, y0, x1, y1, 3, s, w); };
    const quoins = (p, x0, x1, y0, y1) => { for (let y = y0, k = 0; y <= y1; y += 4, k++) { const a = k % 2 ? 3 : 5, h = Math.min(4, y1 - y + 1); p.rect(x0, y, a, h, e[1]).rect(x0, y, a, 1, e[0]).rect(x0, y + h - 1, a, 1, e[2]).rect(x1 - a + 1, y, a, h, e[2]).rect(x1 - a + 1, y, a, 1, e[1]).rect(x1 - a + 1, y + h - 1, a, 1, e[3]); } };
    const ledge = (p, x, y, w) => p.rect(x, y, w, 1, winter ? 'w' : e[0]).rect(x, y + 1, w, 1, winter ? e[0] : e[1]).rect(x + 1, y + 2, w - 2, 1, e[3]);
    /* the lower story with the door */
    lay(px, p => { wall(p, 9, 77, 34, 106, 5); quoins(p, 9, 34, 77, 104); p.shade(28, 77, 7, 30).stones(6, 102, 37, 108, 4, 12).rect(6, 102, 32, 1, winter ? 'w' : '1'); });
    lay(px, p => { p.rect(13, 83, 18, 25, e[1]).rect(13, 83, 1, 25, e[0]).rect(30, 83, 1, 25, e[3]); p.poly([[13, 84], [16, 80], [21, 78], [23, 78], [28, 80], [31, 84]], e[1]).rect(20, 77, 4, 4, e[0]).rect(23, 78, 1, 3, e[3]); p.door(15, 82, 14, 26, { ramp: CLOCK.door[n], frame: e, lit: o.night, arch: true, step: false }); });
    lay(px, p => p.rect(11, 107, 22, 2, '2').rect(11, 107, 22, 1, winter ? 'w' : '1').rect(9, 109, 26, 2, '3').rect(9, 109, 26, 1, winter ? 'w' : '2').rect(9, 111, 26, 1, '5'));
    if (n % 2 && winter) lay(px, p => p.line(6, 107, 9, 99, 'b').line(9, 99, 7, 92, 'b').line(7, 92, 11, 84, 'b').line(11, 84, 17, 78, 'b').line(9, 99, 12, 94, 'a').line(7, 92, 5, 88, 'a').line(10, 86, 7, 83, 'a').rect(6, 91, 2, 1, 'w').rect(9, 98, 2, 1, 'w').rect(13, 80, 3, 1, 'w')); else if (n % 2) lay(px, p => p.leaves([[7, 106, 3.4, 2.6, -0.04], [10, 102, 2.6, 2.2, 0], [7, 98, 3, 2.8, 0], [10, 93, 2.2, 2.2, 0], [7, 89, 2.4, 2.4, 0.04], [11, 85, 2.4, 2, 0.02], [12, 80, 2.2, 1.8, 0.06], [17, 78, 2.6, 1.6, 0.06]], 8, o.season === 2 ? 'VWtuv' : 'fghij')); else px.lantern(33, 86, o.night).rect(32, 85, 3, 1, 'I');
    /* the story of the clock juts out over it */
    px.shade(9, 77, 26, 3); lay(px, p => { wall(p, 7, 49, 36, 73, 7); quoins(p, 7, 36, 50, 72); p.shade(30, 49, 7, 25); }); lay(px, p => ledge(p, 5, 74, 34)); for (let x = 8; x < 36; x += 5) px.rect(x, 77, 2, 2, e[2]).rect(x, 77, 1, 2, e[1]).set(x + 1, 78, e[3]);
    lay(px, p => {
      each(p, 10, 50, 33, 73, (x, y) => { const u = x - 21.5, v = y - 61.5, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d > 11.3) return null; if (d > 9.4) return l > 0.65 ? 'X' : l > 0 ? 'x' : l > -0.6 ? 'v' : 'u'; if (d > 8.4) return l > 0.2 ? (o.night ? 'v' : '3') : o.night ? 'x' : '1'; return o.night ? (d < 6 ? 'w' : 'X') : l < -0.7 && d > 6 ? '1' : 'w'; });
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r = 7.7, x = 21.5 + Math.sin(a) * r, y = 61.5 - Math.cos(a) * r; if (k % 3) p.set(x, y, '3'); else p.rect(k === 3 ? 28 : k === 9 ? 14 : 21, k === 0 ? 54 : k === 6 ? 68 : 61, 2, 2, '5'); }
    });
    /* the bell hangs behind an arch */
    lay(px, p => { wall(p, 10, 27, 33, 46, 9); p.shade(28, 27, 6, 20); p.rect(14, 33, 16, 14, e[1]).rect(14, 33, 1, 14, e[0]).rect(29, 33, 1, 14, e[3]).poly([[14, 33], [17, 30], [27, 30], [30, 33]], e[0]); each(p, 15, 29, 28, 46, (x, y) => y > 34 || Math.hypot((x - 21.5) / 7, (y - 35) / 5) <= 1 ? (y < 34 || x < 17 ? 'k' : 'a') : null); });
    lay(px, p => { ledge(p, 7, 47, 30); for (let x = 9; x < 35; x += 5) p.rect(x, 43, 2, 4, e[1]).rect(x + 1, 43, 1, 4, e[3]); p.rect(9, 42, 26, 1, winter ? 'w' : e[0]).rect(9, 43, 26, 1, e[3]); });
    /* the spire: four planes, of which one sees the lit and the shaded half of the front, and a rooster that knows the wind */
    lay(px, p => {
      const r = RAMP[CLOCK.roof[n]], w = y => 1 + (y - 6) * 0.6 + Math.pow(Math.max(0, y - 20), 1.6) * 0.2; for (let y = 6; y <= 27; y++) for (let x = Math.ceil(21.5 - w(y)); x <= 21.5 + w(y); x++) { const u = (x - 21.5) / w(y), left = u < -0.12, q = (y - 6 + Math.floor(Math.abs(u) * 2)) % 4, k = hash(Math.floor((u + 1) * w(y) / 4), (y - 6) >> 2, 6); let i = left ? (q === 3 ? 3 : k > 0.6 ? 5 : 4) : (q === 3 ? 1 : k > 0.7 ? 3 : 2); if (Math.abs(u + 0.12) * w(y) < 0.8) i = 5; p.set(x, y, winter && y < 25 - hash(x >> 1, 3, 2) * 5 && (left || y < 18) ? (left ? 'w' : '1') : r[clamp(i, 0, 5)]); }
      for (let x = Math.ceil(21.5 - w(27)); x <= 21.5 + w(27); x++) p.set(x, 28, r[x < 20 ? 3 : 1]);
    });
    px.shade(10, 29, 24, 3); lay(px, p => p.rect(21, 0, 1, 6, '4').rect(20, 3, 3, 3, 'v').rect(20, 3, 2, 1, 'x').set(20, 4, 'X').set(22, 5, 'u')); whole(px, 'clock_tower', o, ['bell', 'hour20', 'minute2', 'rooster']);
  }, parts: [
    G._.brush.doorPart(15, 82, 14, 26, o => ({ ramp: CLOCK.door[kind(o)], frame: CLOCK.edge[kind(o)], arch: true, step: false })),
    { name: 'bell', x: 15, y: 30, w: 14, h: 13, n: 1, when: q => !strikes(q), draw(px) { swinging(px, 6, 1, 0); } },
    { x: 15, y: 30, w: 14, h: 13, n: 10, ms: 105, when: strikes, draw(px, f) { swinging(px, 6, 1, [0, 1, 2, 2, 1, 0, -1, -2, -2, -1][f]); } }].concat(hands, [
    { name: 'rooster', x: 13, y: -11, w: 17, h: 12, n: 14, ms: 260, draw(px, f) { const k = [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 1, 1, 0, 0][f]; lay(px, p => { p.stamp([2, 4, 6][k], 1, [['..rr.....xv..', '.rxxv...xvvv.', 'uxkvvv.xvvuv.', '..vvvvxvvu.v.', '...vvvvvvu...', '...uvvvvu....', '.....uuu.....'], ['..rr..xv.', '.rxxvxvvv', 'uxkvvvvuv', '..vvvvvu.', '..uvvvvu.', '...uvuu..', '....uu...'], ['.rr..', '.xxv.', 'uxkv.', '.vvvv', '.vvvu', '.uvvu', '..uu.']][k]).rect(8, 8, 1, 4, '4').rect(4, 9, 9, 1, '3').set(4, 9, '1'); }); } },
    /* pigeons on the ledge under the clock: they walk, bow, look down */
    { x: 5, y: 68, w: 34, h: 7, n: 24, ms: 230, when: q => !q.night && !strikes(q), draw(px, f, o) { const P = [['.1o...', '3kF22.', '.32233', '..rr..'], ['......', '.1o22.', '3k2233', '..r.r.']], a = [2, 2, 2, 3, 4, 5, 5, 5, 5, 5, 5, 4, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2][f], q = new G.Px(8, 6).stamp(1, 1, P[[0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0][f]]); px.blit((f > 2 && f < 10 ? q.flip() : q).contour(), a - 1, 1); const z = new G.Px(8, 6).stamp(1, 1, P[f % 9 < 2 ? 1 : 0]).swap({ 2: 'w', 3: '1', F: 'A', o: 'Y' }); px.blit((f > 13 ? z : z.flip()).contour(), 25, 1); } },
    /* and when it strikes they circle around the spire */
    { x: -20, y: -8, w: 86, h: 52, n: 16, ms: 80, when: q => !q.night && strikes(q), draw(px, f) {
      for (let i = 0; i < 6; i++) { const a = (f / 16 + i / 6 + hash(i, 1, 4) * 0.08) * TAU, r = 28 + hash(i, 2, 4) * 9, x = Math.round(42 + r * Math.cos(a)), y = Math.round(22 + 11 * Math.sin(a) + hash(i, 3, 4) * 14 - 7), front = Math.sin(a) > 0; if (!front && Math.abs(x - 42) < 15) continue; flying(px, x, y, f + i * 3, front, [null, { 1: 'w', 2: '1', 3: 'J' }, { 1: '3', 2: '4', 3: 'k' }][i % 3]); }
    } }
  ]) });
  /* A large bell on its beam, the beam at (x, y) and x + 1: swing -2 to 2, the clapper always a little behind. */
  function swinging(px, x, y, s) {
    const l = ['..vv..', '.XvuW.', '.XvuW.', '.xvuW.', 'Xxvuut', 'XxvvuW', 'tuutWV']; px.rect(x - 4, y, 10, 1, 'c').rect(x - 4, y, 10, 1, 'd'); l.forEach((r, j) => px.stamp(x - 2 + Math.round(s * j * 0.42), y + 1 + j - (Math.abs(s) > 1 && j > 4 ? 1 : 0), [r])); return px.rect(x + Math.round(s * 2.1), y + 8 - Math.abs(s), 2, 2, '3').set(x + Math.round(s * 2.1), y + 8 - Math.abs(s), '1');
  }

  /* ---- steam engine: a boiler of riveted iron over a brick firebox, a chimney with a copper crown; a piston drives the great wheel, two brass balls keep it from running away ---- */
  const STEAM = { wheel: ['Ssrqp', 'OHFDf', 'Oonml', 'XxvtV'], iron: ['21123344455I5', '21123344455I5', 'JeeJJttWWWVaV', '21123344455I5'], roundel: 16 };
  /* A pipe or a boiler that lies on its side: ramp from its upper to its lower edge. */
  function lying(p, x0, x1, y, h, ramp) { for (let j = 0; j < h; j++) p.rect(x0, y + j, x1 - x0 + 1, 1, ramp[Math.floor((j + 0.5) / h * ramp.length)]); return p; }
  /* One that stands: ramp from left to right. */
  function standing(p, x, y0, y1, w, ramp) { for (let i = 0; i < w; i++) p.rect(x + i, y0, 1, y1 - y0 + 1, ramp[Math.floor((i + 0.5) / w * ramp.length)]); return p; }
  const BRASS = 'XxxvvuttV', COPPER = 'eJJttWWVa', IRON = '32112334445II';
  /* The great wheel, its crank, the rod and what slides at the end of it. turn: 0 to 1. The middle of the wheel is (44, 24) in a picture of 62 x 44. */
  function drive(px, turn, c) {
    const cx = 44, cy = 24, a = turn * TAU, r = 5, X = cx + r * Math.cos(a), Y = cy + r * Math.sin(a), long = 17, head = X - Math.sqrt(long * long - (Y - 11) * (Y - 11) * 0.6);
    lay(px, p => each(p, cx - 16, cy - 16, cx + 16, cy + 16, (x, y) => {
      const u = x - cx, v = y - cy, d = Math.hypot(u, v), l = (-u * 0.6 - v * 0.8) / (d || 1); if (d > 15.3) return null; if (d > 13.9) return l > 0.5 ? '1' : l > -0.2 ? '3' : '5'; if (d > 11.2) return c[l > 0.6 ? 0 : l > 0.05 ? 1 : l > -0.6 ? 2 : 3]; if (d > 10.4) return c[l > 0 ? 4 : 1];
      for (let k = 0; k < 5; k++) { const b = a + k / 5 * TAU, s = u * Math.cos(b) + v * Math.sin(b), t = v * Math.cos(b) - u * Math.sin(b); if (s > 0 && Math.abs(t) < 1.25 - s * 0.03) return c[t * (Math.sin(b) * 0.6 - Math.cos(b) * 0.8) > 0.2 ? 1 : t * (Math.sin(b) * 0.6 - Math.cos(b) * 0.8) < -0.6 ? 3 : 2]; } return d < 4 ? c[l > 0 ? 1 : 3] : null; }));
    lay(px, p => { p.disc(cx, cy, 2.4, 'v').rect(cx - 1, cy - 2, 2, 1, 'X').set(cx - 2, cy - 1, 'x').set(cx + 1, cy + 2, 't').set(cx + 2, cy + 1, 't'); p.limb([[cx, cy], [X, Y]], 3, '234'); });
    lay(px, p => { p.rect(24, 10, Math.max(1, Math.round(head) - 24), 1, 'w').rect(24, 11, Math.max(1, Math.round(head) - 24), 1, '3'); }); lay(px, p => { p.limb([[head, 11], [X, Y]], 2, '123').rect(Math.round(head) - 1, 9, 3, 5, '4').rect(Math.round(head) - 1, 9, 3, 1, '1').rect(Math.round(head) - 1, 9, 1, 5, '2').disc(X, Y, 1.5, 'v').set(X - 1, Y - 1, 'X'); });
    return px;
  }
  build('steam_engine', { sw: 62, sh: 82, smoke: [12, 1], lights: [[16, 62, 2.4], [44, 40, 1.2]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, iron = STEAM.iron[n], cap = winter ? 'w' : '1';
    /* the bed it stands on */
    lay(px, p => p.stones(2, 71, 59, 80, 4, 6).rect(2, 70, 58, 1, cap).rect(2, 71, 58, 1, '2').rect(50, 71, 10, 9, '4').stones(50, 72, 59, 80, 4, 3, '2345I'));
    /* the chimney behind */
    lay(px, p => { standing(p, 8, 8, 42, 9, iron); [14, 24, 34].forEach(y => { standing(p, 7, y, y + 1, 11, iron).set(9, y, '1').set(12, y, '1').set(15, y, '3'); }); standing(p, 5, 3, 7, 15, COPPER).rect(5, 3, 15, 1, winter ? 'w' : 'E').rect(7, 2, 11, 1, 'k').rect(5, 7, 15, 1, 'V'); standing(p, 6, 8, 9, 13, 'JtttWWVa'); });
    /* the firebox of brick, and the boiler on top of it */
    lay(px, p => { p.bricks(4, 50, 36, 70, 4).shade(4, 50, 33, 6).rect(4, 50, 2, 21, 'J').rect(35, 50, 2, 21, 'V'); });
    lay(px, p => { lying(p, 5, 38, 35, 20, iron); [[5, 35], [5, 54], [38, 35], [38, 54]].forEach(q => p.set(q[0], q[1], '.')); [11, 23, 33].forEach(x => lying(p, x, x + 1, 35, 20, 'XXxxvvvuuttVVt')); for (let x = 7; x < 38; x += 3) if (Math.abs(x - 11) > 1 && Math.abs(x - 23) > 1 && Math.abs(x - 34) > 1) p.set(x, 38, 'w').set(x + 1, 39, '4').set(x, 50, '3').set(x + 1, 51, 'I'); });
    if (winter) px.rect(6, 35, 14, 1, 'w').rect(8, 36, 9, 1, 'O').rect(29, 35, 7, 1, 'w');
    /* the fire door stands open */
    lay(px, p => { p.rect(9, 57, 16, 13, '4').rect(9, 57, 16, 1, '2').rect(9, 57, 1, 13, '3').rect(24, 57, 1, 13, '5').rect(11, 59, 12, 10, 'k').rect(11, 66, 12, 1, '5').rect(11, 67, 12, 2, o.state === 9 ? '5' : 'p'); if (o.state !== 9) p.set(13, 67, 'u').set(17, 67, 'v').set(20, 67, 'u'); }); if (o.state !== 9) px.glow(17, 72, 8);          /* 9: the coal has run out, js/49-fire.js */
    lay(px, p => p.rect(4, 58, 4, 11, '4').rect(4, 58, 1, 11, '2').rect(7, 58, 1, 11, '5').rect(5, 60, 2, 1, 'I').rect(5, 66, 2, 1, 'I').rect(8, 60, 1, 2, '3').rect(8, 65, 1, 2, '3'));
    /* the copper dome, a pipe to the cylinder, the gauge */
    lay(px, p => { standing(p, 19, 26, 35, 9, COPPER); p.rect(20, 25, 7, 1, 'J').rect(21, 24, 5, 1, 'e').rect(21, 24, 2, 1, winter ? 'w' : 'E'); standing(p, 18, 34, 35, 11, 'JtttWWVa'); standing(p, 18, 30, 30, 11, BRASS); p.rect(22, 21, 2, 3, 'v').set(22, 21, 'X').rect(21, 20, 4, 1, 'x'); });
    lay(px, p => { lying(p, 26, 31, 20, 3, 'eJW'); standing(p, 29, 20, 27, 3, 'eJW').set(31, 20, '.'); });
    lay(px, p => { lying(p, 26, 38, 27, 10, IRON); standing(p, 25, 26, 37, 2, 'xu'); standing(p, 38, 26, 37, 2, 'vt'); p.set(25, 26, 'X').rect(28, 29, 1, 1, 'w').rect(33, 29, 1, 1, 'w').rect(28, 35, 1, 1, 'I').rect(33, 35, 1, 1, 'I'); if (winter) p.rect(27, 26, 8, 1, 'w'); });
    lay(px, p => p.disc(18, 45, 4.2, 'v').disc(17.8, 44.8, 3.1, 'w').rect(16, 41, 3, 1, 'X').set(14, 43, 'x').set(14, 44, 'x').set(18, 42, '4').set(15, 45, '4').set(21, 45, '4').rect(16, 47, 4, 1, 'r').rect(21, 46, 1, 2, 't').rect(18, 49, 3, 1, 't'));
    /* coal, a shovel, a bearing for the wheel */
    lay(px, p => { p.poly([[41, 71], [44, 58], [46, 58], [49, 71]], '4').line(41, 70, 44, 58, '2').line(49, 70, 46, 58, 'I').rect(42, 55, 6, 4, '3').rect(42, 55, 6, 1, '1'); }); lay(px, p => { p.poly([[25, 80], [29, 75], [33, 73], [38, 76], [41, 80]], 'I'); [[29, 77], [33, 75], [36, 78], [31, 79], [27, 79], [39, 79], [35, 76]].forEach((q, i) => p.rect(q[0], q[1], 2, 2, i % 2 ? '5' : 'k').set(q[0], q[1], i % 3 ? '4' : '2')); if (winter) p.rect(31, 73, 5, 1, 'w').rect(29, 74, 3, 1, 'O'); p.line(36, 74, 41, 64, 'd').line(37, 74, 42, 64, 'b').rect(40, 63, 4, 1, 'e'); });
    whole(px, 'steam_engine', o, ['drive', 'balls', 'fire']);
  }, parts: [
    { name: 'fire', hot: 1, x: 11, y: 56, w: 12, h: 12, n: 8, ms: 110, draw(px, f) { px.fire(1, 10, 10, 8, f, 8, 2).coals(0, 10, 12, f); for (let x = 0; x < 12; x++) px.set(x, 0, '.').set(x, 1, '.').set(x, 2, '.'); } },
    { name: 'drive', x: 0, y: 21, w: 62, h: 44, n: 16, ms: 72, fast: true, draw(px, f, o) { drive(px, f / 16 + 0.06, STEAM.wheel[kind(o)]); } },
    /* the governor: the faster it runs, the higher they fly */
    { name: 'balls', x: 27, y: 6, w: 17, h: 21, n: 10, ms: 60, fast: true, draw(px, f) { const a = f / 10 * Math.PI, c = Math.cos(a) * 5.4; lay(px, p => p.rect(7, 4, 2, 17, '3').rect(7, 4, 1, 17, '1').rect(6, 2, 4, 2, 'v').rect(6, 2, 2, 1, 'X').rect(6, 13, 4, 2, 'v').rect(6, 13, 2, 1, 'x').rect(5, 19, 6, 2, '4')); [[c, 1], [-c, -1]].sort((p, q) => p[1] * Math.sin(a) - q[1] * Math.sin(a)).forEach(q => lay(px, p => { const x = 7.5 + q[0]; p.line(7, 4, x, 8, '4').line(8, 13, x, 10, '4').disc(x, 9, 1.9, 'v').set(x - 1, 8, 'X').set(x, 8, 'x').set(x + 1, 10, 't'); })); } },
    /* used steam leaves the cylinder, a breath with every stroke; the needle trembles */
    { hot: 1, x: 24, y: 6, w: 34, h: 26, n: 16, ms: 72, fast: true, draw(px, f) { for (let i = 0; i < 2; i++) { const t = (f / 16 + i / 2) % 1; if (t > 0.8) continue; const x = 13 + t * 11, y = 21 - t * 13, r = 1.5 + t * 2.8 - Math.max(0, t - 0.5) * 7; cloud(px, x, y, r); if (r > 2) cloud(px, x + r, y + 2, r * 0.6); } } },
    { name: 'needle', x: 14, y: 41, w: 8, h: 8, n: 12, ms: 170, draw(px, f) { const k = [0, 1, 1, 0, 1, 2, 1, 1, 0, 0, 1, 0][f]; px.line(4, 4, [5, 6, 6][k], [2, 2, 3][k], 'k').set(4, 4, 'q'); } },
    /* the whistle, when somebody works here */
    { x: 10, y: 4, w: 24, h: 20, n: 26, ms: 120, when: 'use', draw(px, f) { if (f > 7) return; for (let i = 0; i < 4; i++) { const t = f / 8 + i * 0.12; if (t < 1) cloud(px, 13 - t * 6 + i, 16 - t * 13, 1 + t * 2.4); } } }
  ] });

  /* ---- star tower: a round tower, a gallery, a dome with painted stars. By day the telescope rests; at night the slit stands wide open, the dome turns and somebody writes down what they see ---- */
  const STARS = { dome: ['kklmno', 'kkfDFH', 'kkKyzA', 'kkapqr'], wall: ['XEedcb', 'w12345', 'eJtWVa', 'UYZ45I'], door: ['onm', 'HFD', 'xvt', 'srq'] };
  /* The dome with its middle at (cx, cy), R wide. look: where the telescope points, from -1 (left) to 1 (right). open: how wide the slit is, 0 to 1. */
  function skydome(px, cx, cy, R, look, open, night, n, winter) {
    const D = STARS.dome[n], a = look * 0.86, sn = Math.sin(a), cs = Math.cos(a), at = t => cx + sn * R * Math.sqrt(Math.max(0, 1 - t * t)) * 0.95, half = t => (1.2 + open * 3.6) * (0.45 + 0.55 * cs) * (t > 0.8 ? 1 - (t - 0.8) * 2.4 : 1);
    lay(px, p => {
      each(p, cx - R, cy - R - 1, cx + R, cy + 6, (x, y) => {
        const u = (x - cx) / R, v = (y - cy) / (R + 0.6), rim = cy + 4.4 * Math.sqrt(Math.max(0, 1 - u * u)); if (Math.abs(u) > 1 || y > rim || (y < cy && u * u + v * v > 1)) return null; const w = Math.min(0, v), z = Math.sqrt(Math.max(0, 1 - u * u - w * w)), l = -u * 0.55 - w * 0.7 + z * 0.3;
        if (y > rim - 4) return y > rim - 1 ? 't' : y > rim - 2 ? 'u' : u < -0.3 ? 'X' : u < 0.35 ? 'x' : u < 0.8 ? 'v' : 'u'; const t = clamp(-v, 0, 1), m = x - at(t), h = half(t); if (Math.abs(m) <= h) return night ? (t < 0.25 ? 'X' : t < 0.5 ? 'x' : t < 0.75 ? 'v' : 'u') : m < -h + 1.4 ? 'I' : 'k'; if (Math.abs(m) <= h + 1.3) return m < 0 ? 'x' : 'v'; if (Math.abs(m) <= h + 2.5) return D[m < 0 ? 4 : 1];
        if (winter && t > 0.5 + noise(x / 4, 2, 5) * 0.2) return u > 0.4 ? '2' : u > 0 ? '1' : 'w'; const lon = Math.atan2(u, Math.max(0.05, z)) - a, rib = Math.abs(((lon / 0.62 + 20) % 1) - 0.5) > 0.46;
        return D[clamp((l > 0.72 ? 5 : l > 0.46 ? 4 : l > 0.1 ? 3 : l > -0.28 ? 2 : 1) - (rib ? 1 : 0), 0, 5)];
      });
      /* golden stars, painted on: they travel with the dome */
      for (let i = 0; i < 14; i++) { const lon = -2.7 + i * 0.41 + a, lat = 0.24 + [0.1, 0.62, 0.3, 0.02, 0.5, 0.26, 0.78][i % 7], x = Math.round(cx + R * Math.sin(lon) * Math.cos(lat)), y = Math.round(cy + 1 - R * Math.sin(lat)), t = (cy - y) / R; if (Math.cos(lon) < 0.25 || (winter && lat > 0.5) || Math.abs(x - at(t)) < half(t) + 4) continue; p.set(x, y, 'X'); if (i % 2 === 0 && Math.cos(lon) > 0.45) p.set(x - 1, y, 'x').set(x + 1, y, 'x').set(x, y - 1, 'x').set(x, y + 1, 'x'); }
    });
    /* the telescope: tubes of brass, rings at the joints, glass at its end */
    if (open > 0.3) {
      const dx = sn, dy = -0.5 - 0.36 * cs, L = Math.hypot(dx, dy) || 1, X = cx + sn * R * 0.3, Y = cy - R * 0.3, long = 25 - 5 * cs, P = r => [X + dx / L * r, Y + dy / L * r], [ax, ay] = P(5), [bx, by] = P(long * 0.62), [ex, ey] = P(long);
      lay(px, p => tube(p, ax, ay, bx, by, 5, 5, 'xvutWa', [], '')); lay(px, p => tube(p, bx, by, ex, ey, 7, 8, 'XxvutW', [[0, 0.8], [0.84, 0.8]], 'wXxvut')); lay(px, p => each(p, ex - 5, ey - 5, ex + 5, ey + 5, (x, y) => { const u = x - ex, v = y - ey, r = (u * dx + v * dy) / L / (1.2 + 1.3 * cs), t = (-u * dy + v * dx) / L / 3.6; return r * r + t * t > 1 ? null : r * r + t * t > 0.62 ? 'v' : u + v < -1 ? 'w' : u + v < 1 ? 'O' : 'n'; }));
    }
    return px;
  }
  /* The iron rail of the gallery. */
  function rail(p, y0, winter) { for (let x = 6; x <= 49; x++) { const s = (x - 27.5) / 21.6, y = y0 + Math.round(4 * Math.sqrt(Math.max(0, 1 - s * s))); p.set(x, y, winter ? 'w' : x < 34 ? '1' : '2').set(x, y + 1, '4'); if (x % 5 === 2) p.rect(x, y + 1, 1, 6, x < 34 ? '2' : '3').rect(x + 1, y + 2, 1, 5, 'I'); } return p; }
  const LOOKING = [-1, -1, -1, -1, -0.86, -0.6, -0.3, 0.05, 0.4, 0.7, 0.92, 1, 1, 1, 1, 1, 0.86, 0.6, 0.3, -0.05, -0.4, -0.7, -0.92, -1];
  build('star_tower', { sw: 56, sh: 110, lights: [[28, 66, 1.5], [28, 96, 1.4], [28, 34, 1.8]], draw(px, o) {
    const cx = 27.5, n = kind(o), winter = o.season === 3, T = STARS.wall[n];
    /* the shaft, its foot, a window with an arch */
    lay(px, p => { round(p, cx, 48, 102, 12, 14.4, 3, stonework(T, 4, 3 + n, 7)); round(p, cx, 97, 103, 16.6, 17, 3, stonework('12345I', 4, 8)); round(p, cx, 96, 97, 16.6, 16.6, 3, () => winter ? 'w' : '1'); for (let y = 48; y < 57; y++) for (let x = 14; x < 42; x++) if (p.get(x, y) !== '.') p.shadeAt(x, y); });
    lay(px, p => { p.rect(22, 60, 11, 13, T[0]).rect(32, 60, 1, 13, T[3]).rect(23, 58, 9, 2, T[0]).rect(25, 57, 5, 1, T[0]).pane(23, 60, 9, 12, o.night).rect(24, 59, 7, 1, o.night ? 'u' : 'l').rect(27, 59, 1, 13, 'c').rect(23, 65, 9, 1, 'c').rect(21, 73, 13, 1, winter ? 'w' : T[0]).rect(21, 74, 13, 1, T[4]); });
    lay(px, p => { p.poly([[18, 84], [21, 79], [34, 79], [37, 84], [37, 107], [18, 107]], '2').rect(18, 84, 1, 23, '1').rect(37, 84, 1, 23, '4').rect(26, 78, 3, 3, 'v').set(26, 78, 'X'); p.door(21, 82, 13, 25, { ramp: STARS.door[n], frame: 'cba', lit: o.night, arch: true, step: false }); p.rect(16, 107, 23, 1, winter ? 'w' : '1').rect(16, 108, 23, 1, '3').rect(16, 109, 23, 1, '5'); });
    /* the gallery */
    lay(px, p => { [14, 20, 33, 39].forEach((x, i) => p.line(x + (i < 2 ? 3 : 0), 54, x + (i < 2 ? -1 : 3), 48, T[3]).line(x + (i < 2 ? 4 : 1), 54, x + (i < 2 ? 0 : 4), 48, T[4])); round(p, cx, 44, 47, 21.6, 21.6, 4, (s, v) => v === 44 ? (winter ? 'w' : T[0]) : T[v - 43 + (s > 0.5 ? 1 : 0)]); });
    lay(px, p => round(p, cx, 36, 43, 18.6, 18.6, 4, (s, v, u) => (Math.round(u) + 60) % 8 === 0 ? T[3] : T[clamp((s < -0.86 ? 2 : s < 0.2 ? 1 : s < 0.66 ? 2 : 3) + (v < 37 ? 1 : 0), 0, 5)]));
    if (!o.live || !o.night) skydome(px, cx, 36, 20, 0.8, 0.8, o.night, n, winter);
    lay(px, p => { rail(p, 38, winter); });
    /* a globe of rings in front, or what the gardener put there */
    if (n % 2 === 0) lay(px, p => { p.rect(47, 98, 3, 11, '3').rect(47, 98, 1, 11, '1').rect(45, 107, 7, 2, '2').rect(45, 107, 7, 1, winter ? 'w' : '1'); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; p.set(48 + 4.6 * Math.cos(a), 93 + 4.6 * Math.sin(a), a > 3 ? 'x' : 'v').set(48 + 4.6 * Math.cos(a) * 0.9, 93 + 2 * Math.sin(a) + Math.cos(a) * 2, 'v').set(48 + 1.6 * Math.cos(a), 93 + 4.4 * Math.sin(a), 'u'); } p.rect(47, 92, 2, 2, 'X'); }); else if (!winter) lay(px, p => { p.leaves([[47, 104, 5, 4.4, 0], [44, 107, 4, 3, -0.04]], 7, o.season === 2 ? 'VWtuv' : 'fghij'); }); else px.rect(42, 106, 10, 2, 'w');
    if (!winter) px.tuft(7, 108, 0, 0.7);
  }, parts: [
    G._.brush.doorPart(21, 82, 13, 25, o => ({ ramp: STARS.door[kind(o)], arch: true, step: false })),
    { x: 23, y: 60, w: 9, h: 12, n: 14, ms: 300, when: 'home', draw(px, f, o) { px.somebody(0, 0, 9, 12, f, 14, o.night, 1).rect(4, 0, 1, 12, 'c').rect(0, 5, 9, 1, 'c'); } },
    /* at night: the dome turns, slowly, and rests at both ends */
    { name: 'dome', x: 0, y: 0, w: 56, h: 50, n: 24, ms: 330, when: q => q.night, draw(px, f, o) { const n = kind(o); skydome(px, 27.5, 36, 20, LOOKING[f], 1, true, n, o.season === 3); lay(px, p => rail(p, 38, o.season === 3)); } },
    /* an owl that is up at the same hours */
    { x: 40, y: 27, w: 12, h: 14, n: 20, ms: 280, when: q => q.night, draw(px, f) { const shut = f === 6 || f === 14, turn = f > 8 && f < 13; lay(px, p => p.stamp(2, 2, ['.c...c.', '.ccbcc.', shut ? 'dbbdbbd' : turn ? 'dXkdXkd' : 'dkXdkXd', '.dcvcd.', 'bdEdEdb', 'bEdEdEb', 'bdEdEdb', '.bEdEb.', '..v.v..'])); } },
    /* and a swallow around the roof by day */
    { x: -8, y: 0, w: 72, h: 40, n: 28, ms: 95, when: q => !q.night && q.season !== 3, draw(px, f) { const a = f / 28 * TAU, x = Math.round(36 + 31 * Math.cos(a)), y = Math.round(17 + 10 * Math.sin(a * 2)), front = Math.sin(a) > 0; if (!front && Math.abs(x - 36) < 18) return; flying(px, x, y, f, front, { 1: 'm', 2: 'l', 3: 'q' }); } }
  ] });

  /* ---- library: steps, columns, a gable with an open book in it; behind the tall window a ladder, and somebody on it who cannot decide ---- */
  const LIBRARY = { wall: ['aVWtJe', 'bcdeEX', 'I54321', 'kfDFHO'], roof: ['slate', 'teal', 'tile', 'slate'], door: ['dcb', 'srq', 'HFD', 'xvt'] };
  /* Shelves full of books, w x h, each row with other backs. */
  function books(p, x, y, w, h, seed, lit) { p.rect(x, y, w, h, lit ? 'u' : 'a'); for (let r = 0; r * 6 + 5 <= h; r++) { p.rect(x, y + r * 6 + 5, w, 1, lit ? 'e' : 'c'); for (let i = 0; i < w; i++) { const k = hash(i, r, seed), t = k < 0.08 ? 0 : 4 - (k > 0.7 ? 1 : 0); if (t) p.rect(x + i, y + r * 6 + 5 - t, 1, t, (lit ? 'srvxHoAe' : 'qmtDgzbc')[Math.floor(hash(i >> 1, r, seed + 1) * 8)]); } } return p; }
  build('library', { sw: 62, sh: 82, lights: [[51, 56, 2.2], [11, 56, 2.2], [31, 62, 1.6]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, W = LIBRARY.wall[n], roof = LIBRARY.roof[n], cap = winter ? 'w' : '1';
    /* the hall behind: brick or stone, two tall windows */
    lay(px, p => { p.bricks(3, 36, 58, 72, 5, W); p.shade(53, 36, 6, 37); for (let y = 36; y < 72; y += 6) p.rect(3, y, 4, 3, '1').rect(3, y + 2, 4, 1, '3').rect(3, y + 3, 3, 3, '2').rect(55, y, 4, 3, '3').rect(55, y + 2, 4, 1, '5').rect(56, y + 3, 3, 3, '3'); p.stones(2, 70, 59, 77, 4, 8).rect(2, 70, 58, 1, cap); });
    [[4, 0], [44, 1]].forEach(([x, k]) => lay(px, p => { p.rect(x, 41, 15, 28, 'w').rect(x + 14, 42, 1, 27, '3').rect(x + 1, 40, 13, 1, 'w').rect(x + 1, 42, 13, 2, o.night ? 'x' : 'a'); books(p, x + 1, 44, 13, 24, 3 + k, o.night); p.rect(x - 1, 68, 17, 1, cap).rect(x - 1, 69, 17, 1, '3'); }));
    /* the roof */
    const R = RAMP[roof], plane = (x, y) => x >= 6 - (y - 17) * 0.22 && x <= 55 + (y - 17) * 0.22; lay(px, p => { p.tiles(0, 17, 61, 35, plane, roof, 9); if (winter) p.snowed(0, 17, 61, 34, plane, 6); for (let x = 6; x <= 55; x++) p.set(x, 16, winter ? 'w' : R[x % 6 ? 5 : 3]).set(x, 17, winter ? '1' : R[x % 6 ? 3 : 1]); p.rect(1, 36, 60, 1, cap).rect(1, 37, 60, 2, '2').rect(1, 39, 60, 1, '4').rect(52, 37, 9, 2, '3'); if (winter) melt(p); }); px.shade(3, 40, 56, 3);
    /* the porch: a gable on four columns, deep shade behind them */
    px.shadePoly([[50, 26], [57, 33], [57, 36], [50, 36]]); lay(px, p => { p.rect(20, 40, 23, 34, W[1]).shade(20, 40, 23, 34); });
    lay(px, p => { p.door(24, 46, 14, 27, { ramp: LIBRARY.door[n], frame: 'w12', lit: o.night, step: false }); p.rect(30, 48, 1, 25, 'k').rect(33, 58, 1, 3, 'v').rect(28, 58, 1, 3, 'v'); });
    [19, 39].forEach(x => lay(px, p => { ['1', 'w', '1', '2', '4'].forEach((c, i) => p.rect(x + i, 41, 1, 31, c)); p.rect(x + 2, 43, 1, 26, '2').rect(x - 1, 39, 7, 2, 'w').rect(x + 4, 39, 2, 2, '3').rect(x - 1, 40, 5, 1, '1').rect(x - 1, 70, 7, 3, '1').rect(x + 4, 70, 2, 3, '3').rect(x - 1, 72, 7, 1, '3'); }));
    lay(px, p => { p.rect(15, 34, 33, 5, '1').rect(15, 34, 33, 1, cap).rect(15, 38, 33, 1, '3').rect(41, 35, 7, 3, '2'); for (let y = 19; y < 34; y++) { const a = (y - 18) * 1.16; for (let x = Math.ceil(31.5 - a); x <= 31.5 + a; x++) p.set(x, y, y < 22 + 0 ? 'w' : Math.abs(x - 31.5) > a - 3.4 ? (x < 31.5 ? 'w' : '2') : 'm'); } p.rect(17, 33, 29, 1, '3').stamp(25, 25, ['.wwww.wwww.', 'wwwww3wwww1', 'w22ww3w22w1', 'wwwww3wwww1', 'w22ww3w22w1', 'wwwww3wwww1', '.vvvvvvvvu.']); if (winter) for (let x = 16; x < 48; x++) p.set(x, Math.round(18.4 + Math.abs(x - 31.5) / 1.16), 'w'); });
    px.shade(19, 41, 25, 2);
    /* steps, bushes, lamps, an owl of stone above everything */
    lay(px, p => { [[15, 73, 34], [13, 75, 38], [11, 78, 42]].forEach(([x, y, w], i) => p.rect(x, y, w, 3, '2').rect(x, y, w, 1, cap).rect(x, y + 2, w, 1, i === 2 ? '5' : '4').rect(x + w - 6, y + 1, 6, 1, '3')); });
    lay(px, p => p.stamp(28, 9, ['.1...2.', '.12.22.', '1222223', '1k22k23', '122v223', '.1232..'.slice(0, 7), '1223233', '.22233.', '.3.3.3.']));
    [[5, 75], [57, 75]].forEach(([x, y], i) => lay(px, p => { p.leaves([[x, y, 5, 5.4, i ? -0.06 : 0.04]], 5 + i, winter ? 'gh12w' : o.season === 2 ? 'fghiv' : 'fghij'); if (winter) p.snow(1); }));
  }, parts: [
    G._.brush.doorPart(24, 46, 14, 27, o => ({ ramp: LIBRARY.door[kind(o)], frame: 'w12', step: false })),
    /* on the ladder: a book comes out, is looked at, goes back; the next one stands a rung higher */
    { x: 45, y: 42, w: 13, h: 26, n: 22, ms: 250, when: q => q.inside || q.use, draw(px, f, o) {
      const up = [0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 2, 1, 0, 0][f], out = (f > 1 && f < 4) || (f > 9 && f < 15), climbs = up % 4 > 0; for (let y = 0; y < 26; y++) { const x = 11 - Math.round((26 - y) * 0.16); px.set(x - 5, y, 'e').set(x, y, 'd').set(x + 1, y, 'b'); if (y % 4 === 2) px.rect(x - 4, y, 4, 1, 'E').rect(x - 4, y + 1, 4, 1, 'c'); }
      put(px, guest(17 + kind(o) * 4, { stage: 'child', move: climbs ? 'walk' : 'stand', dir: 2, frame: climbs ? f % 8 : 0 }), 8, 26 - up, 0, 0, 12, 25); lay(px, p => p.limb([[7, 14 - up], [3, 10 - up + (out ? 0 : 1)]], 2, 'wUY').rect(1, 9 - up + (out ? 0 : 1), 2, 2, '7')); if (out) lay(px, p => p.rect(0, 5 - up + (up > 3 ? 1 : 0), 3, 4, f % 2 ? 's' : 'r').rect(2, 5 - up + (up > 3 ? 1 : 0), 1, 4, 'w')); } },
    /* a reader in the other window */
    { x: 5, y: 55, w: 13, h: 13, n: 14, ms: 330, when: q => q.inside > 1 || q.night && q.inside, draw(px, f, o) { px.somebody(0, 0, 13, 13, f, 14, o.night, 1); px.rect(3, 11, 7, 2, 'w').rect(6, 11, 1, 2, '2').set(f > 10 ? 7 : 9, 10, 'w'); } },
    /* a dove on the gable: it bows, steps aside, turns */
    { x: 38, y: 13, w: 16, h: 14, n: 22, ms: 230, when: q => !q.night, draw(px, f) { const x = f > 6 && f < 16 ? 7 : 4, q = new G.Px(8, 6).stamp(1, 1, f % 7 === 3 ? ['......', '.1w1..', '3kw111', '..r.r.'] : ['.w1...', '3kw11.', '.w1112', '..rr..']); px.blit((f > 10 && f < 18 ? q.flip() : q).contour(), x, 5 + (x > 5 ? 3 : 0)); } }
  ] });

  /* ---- printing press: an open workshop. While somebody works the bar goes round, the plate comes down, and one sheet after the other flies to the pile; fresh ones hang on a line to dry ---- */
  const PRESS = { roof: ['tile', 'slate', 'shingle', 'teal'], wall: ['kaVVWt', 'kaabbc', 'kI5544', 'kaVVWt'] };
  /* A printed sheet, 8 x 9: lines that nobody can read, a flower, a hill with the sun, a fish. */
  const PRINT = [['wwwwwww1', 'w22w222w'.replace(/w$/, '1'), 'wwwwwww1', 'w2222w21', 'wwwwwww1', 'w22222w1', 'wwwwwww1', 'w2222ww1', '11111113'], ['wwwwwww1', 'wwrwrww1', 'wrrxrrw1', 'wwrwrww1', 'wwwhwww1', 'wwhhhww1', 'wwwwwww1', 'w22222w1', '11111113'], ['wwwwwww1', 'wwwwvvw1', 'wwwwvvw1', 'wwhwwww1', 'whhhwhw1', 'hhhhhhh1', 'wwwwwww1', 'w222w2w1', '11111113'], ['wwwwwww1', 'w22222w1', 'wwwwwww1', 'wwmmwmw1', 'wmkmmmw1', 'wwmmwmw1', 'wwwwwww1', 'w2w222w1', '11111113']];
  /* The press: down: 0 to 2, how far the plate has come; bar: -1 to 1, where the bar stands. */
  function screwpress(px, x, y, down, bar, sheet) {
    lay(px, p => { p.rect(x + 1, y + 27, 26, 4, 'c').rect(x + 1, y + 27, 26, 1, 'e').rect(x + 1, y + 30, 26, 1, 'a').rect(x + 3, y + 31, 4, 3, 'b').rect(x + 21, y + 31, 4, 3, 'a'); });          // sill
    lay(px, p => { p.rect(x + 12, y + 6, 4, 8 + down, '3').rect(x + 12, y + 6, 1, 8 + down, '1').rect(x + 15, y + 6, 1, 8 + down, '5'); for (let j = 0; j < 8 + down; j += 2) p.rect(x + 13, y + 6 + j + (down & 1), 3, 1, '4').set(x + 12, y + 6 + j + (down & 1), '2'); });         // the iron screw
    lay(px, p => { [[4, 'edcb'], [20, 'dccb']].forEach(([d, t]) => { for (let i = 0; i < 4; i++) p.rect(x + d + i, y + 2, 1, 25, t[i]); }); p.rect(x + 1, y, 26, 6, 'd').rect(x + 1, y, 26, 1, 'E').rect(x + 1, y + 4, 26, 2, 'b').rect(x + 3, y + 2, 1, 1, '4').rect(x + 24, y + 2, 1, 1, '4').rect(x + 9, y + 5, 10, 2, 'c').rect(x + 9, y + 6, 10, 1, 'a'); });
    lay(px, p => { p.rect(x + 8, y + 14 + down, 12, 2, 'v').rect(x + 8, y + 14 + down, 12, 1, 'X').rect(x + 7, y + 16 + down, 14, 4, 'c').rect(x + 7, y + 16 + down, 14, 1, 'e').rect(x + 7, y + 19 + down, 14, 1, 'a'); });          // the plate
    lay(px, p => { p.rect(x - 2, y + 23, 31, 3, 'd').rect(x - 2, y + 23, 31, 1, 'E').rect(x - 2, y + 25, 31, 1, 'b').rect(x + 7, y + 22, 14, 1, 'I'); if (sheet) p.rect(x + 8, y + 21, 12, 1, 'w'); });          // the bed that slides
    lay(px, p => p.limb([[x + 14, y + 11 + down], [x + 14 + (bar < 0 ? -11 : 15) * Math.abs(bar) + (Math.abs(bar) < 0.3 ? 3 : 0), y + 11 + down + (1 - Math.abs(bar)) * 3]], 2, 'wdc').rect(x + 12, y + 10 + down, 5, 3, 'v').rect(x + 12, y + 10 + down, 5, 1, 'x')); return px;
  }
  build('printing_press', { sw: 62, sh: 78, lights: [[30, 50, 2.6], [47, 44, 1.2]], draw(px, o) {
    const n = kind(o), winter = o.season === 3, roof = PRESS.roof[n], R = RAMP[roof], plane = (x, y) => x >= 6 - (y - 4) * 0.17 && x <= 55 + (y - 4) * 0.17;
    /* the room: a wall in the shade, a case with a hundred small drawers, a floor of boards */
    lay(px, p => {
      if (n === 1) p.planks(4, 30, 54, 37, { size: 5, ramp: o.night ? 'bctJ' : 'kabb', seed: 3 }); else p.bricks(4, 30, 57, 66, 4, o.night ? (n === 2 ? 'I54433' : 'aVWttJ') : PRESS.wall[n]); p.shade(4, 30, 54, 5);
      p.rect(4, 66, 54, 10, 'c'); for (let y = 66; y < 76; y += 3) { p.rect(4, y, 54, 1, 'd').rect(4, y + 2, 54, 1, 'b'); for (let x = 9 + (y % 2) * 7; x < 56; x += 17) p.set(x, y + 1, 'a').set(x, y, 'b'); } p.rect(4, 66, 54, 1, 'a').rect(4, 67, 54, 1, 'b');
      p.rect(33, 52, 22, 16, 'b').rect(33, 52, 22, 1, 'd').rect(32, 51, 24, 1, 'e').rect(54, 53, 1, 15, 'a'); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) p.rect(34 + x * 4, 54 + y * 3, 3, 2, 'c').set(35 + x * 4, 54 + y * 3, 'v').set(36 + x * 4, 55 + y * 3, 'b');
      p.rect(35, 48, 7, 3, 'w').rect(35, 50, 7, 1, '2').rect(36, 47, 6, 1, '1').rect(46, 47, 4, 4, '4').rect(46, 47, 4, 1, 'k').rect(46, 48, 1, 3, '2');
    });
    if (!o.live) screwpress(px, 5, 34, 0, 0.8, true);
    /* paper in bales, a tub of ink, a paw that has been in it */
    lay(px, p => { p.rect(4, 70, 11, 6, 'w').rect(4, 70, 11, 1, 'w').rect(4, 72, 11, 1, '2').rect(4, 74, 11, 1, '2').rect(14, 70, 1, 6, '3').rect(8, 69, 1, 7, 'c'); if (winter) p.rect(4, 69, 4, 1, 'w'); }); lay(px, p => { p.rect(50, 68, 8, 8, 'c').rect(50, 68, 1, 8, 'e').rect(57, 68, 1, 8, 'b').rect(50, 70, 8, 1, '3').rect(50, 74, 8, 1, '4').rect(51, 67, 6, 1, 'k').rect(50, 67, 1, 1, 'd').rect(54, 62, 1, 6, 'd').rect(53, 61, 3, 2, 'I'); });
    [[20, 73], [25, 75], [30, 73], [35, 75], [40, 73]].forEach(([x, y]) => px.set(x, y, 'k').set(x + 1, y - 1, 'k').set(x - 1, y - 1, 'k'));
    /* posts, beam, roof */
    lay(px, p => { [[2, 'dcb'], [57, 'cba']].forEach(([x, t]) => p.rect(x, 30, 1, 45, t[0]).rect(x + 1, 30, 1, 45, t[1]).rect(x + 2, 30, 1, 45, t[2]).rect(x - 1, 74, 5, 3, '3').rect(x - 1, 74, 5, 1, winter ? 'w' : '1').rect(x - 1, 76, 5, 1, '5')); p.brace(5, 40, 13, 32).brace(56, 40, 48, 32); });
    lay(px, p => { p.tiles(0, 5, 61, 27, plane, roof, 13); if (winter) p.snowed(0, 5, 61, 26, plane, 5); for (let x = 6; x <= 55; x++) p.set(x, 4, winter ? 'w' : R[x % 6 ? 5 : 3]).set(x, 5, winter ? '1' : R[x % 6 ? 3 : 1]); for (let y = 6; y < 28; y++) if (!winter || y > 25) p.set(Math.floor(55 + (y - 4) * 0.17), y, R[1]); p.rect(1, 28, 60, 1, winter ? '1' : 'd').rect(1, 29, 60, 1, 'c').rect(1, 30, 60, 1, 'a'); });
    /* a window in the roof, for the light one needs to set small type */
    lay(px, p => { p.poly([[17, 13], [35, 13], [37, 24], [15, 24]], 'c'); for (let y = 14; y < 24; y++) for (let x = 16 - Math.floor((y - 14) / 6); x <= 35 + Math.floor((y - 14) / 6); x++) p.set(x, y, x === 22 || x === 29 ? 'b' : winter && y < 18 ? 'w' : o.night ? ((x + y) % 11 < 2 ? 'w' : 'x') : (x + y) % 11 < 2 ? 'O' : (x + y) % 11 === 4 ? 'o' : 'n'); p.rect(17, 13, 19, 1, winter ? 'w' : 'e').rect(15, 24, 23, 1, 'b'); });
    whole(px, 'printing_press', o, ['line']); if (!winter) px.tuft(60, 76, 0, 0.6);
  }, parts: [
    /* the line with the fresh sheets */
    { name: 'line', x: 28, y: 32, w: 30, h: 16, n: 12, ms: 200, draw(px, f, o) { const n = kind(o); for (let x = 0; x < 30; x++) px.set(x, 2 + Math.round(1.4 * Math.sin(x / 29 * Math.PI)), 'E'); [1, 11, 21].forEach((x, i) => { const g = Math.sin((f / 12 + i * 0.3) * TAU) * 1.2; lay(px, p => PRINT[(n + i) % 4].forEach((r, j) => p.stamp(x + Math.round(g * j / 9), 4 + j - (i === 1 ? 0 : 1), [r]))); px.rect(x + 1, 2, 1, 3, 'd').rect(x + 6, 2, 1, 3, 'd'); }); } },
    /* the press at rest */
    { x: 0, y: 32, w: 36, h: 40, n: 1, when: q => !q.use, draw(px) { screwpress(px, 5, 2, 0, 0.8, true); } },
    /* and at work: the bar goes round, the plate comes down */
    { x: 0, y: 32, w: 40, h: 40, n: 12, ms: 120, when: 'use', draw(px, f) { screwpress(px, 5, 2, [0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0][f], [1, 0.9, 0.5, 0, -0.6, -1, -1, -0.5, 0, 0.6, 1, 1][f], f < 9); } },
    { x: 24, y: 34, w: 36, h: 38, n: 12, ms: 120, when: 'use', draw(px, f, o) { put(px, guest(40 + kind(o) * 3, { move: 'pull', dir: 2, frame: Math.floor(f / 12 * 8), wear: 'woven_clothes' }), 17, 36); } },
    /* a sheet flies to the pile */
    { x: 14, y: 40, w: 46, h: 36, n: 12, ms: 120, when: 'use', draw(px, f) { lay(px, p => { p.rect(26, 30, 10, 3, 'w').rect(26, 31, 10, 1, '2').rect(35, 30, 1, 3, '3'); }); const t = (f - 7) / 5; if (t > 0 && t < 1) { const x = 6 + 21 * t, y = 12 - 16 * t * (1 - t) + 17 * t; lay(px, p => p.stamp(Math.round(x), Math.round(y), [['.wwww..', 'wwwwww1', '.1www1.'], ['ww.....', 'wwwww..', '1wwwww1', '..11ww1'], ['..wwww1', 'wwwww1.', '1www1..'], ['wwwwwww', '1111111'], ['wwwwwwww', '11111111']][clamp(Math.floor(t * 5), 0, 4)])); } } }
  ] });

  /* ---- canoe: a tree, hollowed with fire and adze, painted at bow and stern. js/77-boats-view.js puts people into it and into the sailboat, behind the near side (LOOK there says where), and asks for state 2 when they are under way ---- */
  const CANOE = [['XxvuV', 'zig'], ['wO1o2', 'eye'], ['SsrqV', 'wave'], ['XHFDf', 'dots']];
  build('canoe', { sw: 52, sh: 30, frames: 4, ms: 320, draw(px, o) {
    const [T, kindOf] = CANOE[kind(o)], winter = o.season === 3 && !o.state, cx = 25.5, near = u => 13 - 7.2 * Math.pow(Math.abs(u), 3.4), far = u => 9.6 - 6 * Math.pow(Math.abs(u), 3), low = u => 25.4 - 13 * Math.pow(Math.abs(u), 5);
    lay(px, p => each(p, 1, 1, 50, 27, (x, y) => {
      const u = (x - cx) / 24.4; if (Math.abs(u) > 1) return null; const a = Math.round(far(u)), b = Math.round(near(u)), c = Math.round(low(u)); if (y < a || y > c) return null;
      if (y === a && a < b) return u > 0.7 ? 'd' : 'e'; if (y < b) return y === a + 1 ? 'c' : y > b - 2 ? 'b' : 'a'; if (y === b) return u < 0.5 ? 'E' : 'e'; if (y === b + 1) return u < 0.5 ? 'e' : 'd';
      const d = (y - b) / (c - b), i = 3.7 - d * 2.5 - u * 0.9, s = Math.abs(u); if (s > 0.46 && s < 0.98) { const q = Math.round((s - 0.46) * 24.4), v = y - b - 2, c2 = T[u < 0 ? 1 : 3], c3 = T[u < 0 ? 2 : 4]; if (kindOf === 'eye' ? Math.hypot((q - 6) / 3.6, (v - 3) / 2.8) <= 1 : q > 1 && v >= 0 && v < 5) { if (kindOf === 'eye') return Math.hypot(q - 6, v - 3) < 1.5 ? 'k' : u < 0 ? 'w' : '2'; if (kindOf === 'zig') return Math.abs((q + 60) % 6 - 3) >= v ? c2 : c3; if (kindOf === 'wave') return v < 2 + Math.round(1.4 * Math.sin(q * 1.05)) ? c2 : v < 3 + Math.round(1.4 * Math.sin(q * 1.05)) ? 'E' : c3; return v === 0 || v === 4 ? c2 : (q >> 1) % 2 ? c3 : 'E'; } }
      return 'abcde'[clamp(Math.floor(i + (hash(x >> 2, y >> 1, 5) > 0.8 ? -0.9 : 0) + (hash(x + 3 >> 2, y >> 1, 6) > 0.88 ? 0.9 : 0)), 0, 4)];
    }));
    [[13, 10], [35, 10]].forEach(([x, y]) => lay(px, p => p.rect(x, y, 3, 4, 'd').rect(x, y, 1, 4, 'e').rect(x + 2, y, 1, 4, 'b')));
    if (winter) { each(px, 2, 3, 49, 12, (x, y) => px.get(x, y) === 'e' || px.get(x, y) === 'a' && noise(x / 4, y, 3) > 0.45 ? 'w' : null); }
    if (!o.state) lay(px, p => { p.line(18, 12, 38, 5, 'e').line(18, 13, 38, 6, 'c'); p.stamp(36, 1, ['...EEE.', '.EEeeed', 'EEeeedc', '.eeddc.', '.dcc...']); });          // the paddle lies across the seats
    waterline(px, 6, 45, 25, o.frame, 4, o.state === 2);
  }, parts: [
    /* a dragonfly on the bow: it stands in the air, comes back, folds its wings */
    { x: -6, y: -8, w: 26, h: 16, n: 26, ms: 120, when: q => !q.night && q.season === 1, draw(px, f, o) { const t = f < 14 ? 0 : (f - 13) / 13 * TAU, x = Math.round(12 + (f < 14 ? 0 : 6 * Math.sin(t))), y = Math.round(12 - (f < 14 ? 0 : 5 * (1 - Math.cos(t)) / 1.6)); px.rect(x - 1, y, 5, 1, 'n').set(x - 2, y, 'm').set(x + 3, y, 'l'); if (f < 14 ? f % 7 === 2 : f % 2) px.set(x, y - 1, 'w').set(x + 1, y - 2, 'O').set(x - 1, y - 2, 'w'); else px.set(x, y - 1, 'O').set(x + 1, y - 1, 'w').set(x + 2, y - 1, 'O'); } },
    /* a fish that looks what is lying on its river */
    { x: 14, y: 26, w: 34, h: 10, n: 40, ms: 140, when: q => q.season !== 3, draw(px, f) { if (f > 15) { if (f < 24) { const r = f - 15; for (let a = 0; a < 20; a++) { const x = 20 + r * 1.2 * Math.cos(a / 20 * TAU), y = 4 + r * 0.4 * Math.sin(a / 20 * TAU); if (a % 4) px.set(x, y, r < 4 ? 'w' : 'O'); } } return; } const x = 30 - f * 1.4; px.rect(x, 4, 5, 2, 'l').rect(x + 1, 3, 3, 1, 'm').set(x + 5, 3 + f % 2, 'l').set(x + 5, 6 - f % 2, 'l'); } }
  ] });

  /* ---- sailboat: planks lapped over each other, a striped sail that is furled while it lies at its rope and stands full of wind when it is under way (state 2), a chest and a net on board ---- */
  const SAIL = [['kpqrsS', '3321ww'], ['kfDFHO', '3321ww'], ['aVtuvx', 'bcdeEX'], ['kklmno', '3321ww']];
  /* A long narrow flag that begins at (x, y). turn: 0 to 1, where in its loop it is. */
  function pennant(px, x, y, turn, t) { for (let i = 0; i < 22; i++) { const w = (turn - i / 13) * TAU, v = y + Math.round(1.8 * Math.min(1, i / 6) * Math.sin(w) + i * 0.12), h = i < 7 ? 3 : i < 15 ? 2 : 1; for (let j = 0; j < h; j++) px.set(x + i, v + j, t[j ? 2 : Math.cos(w) > 0 ? 4 : 3]); } return px; }
  build('sailboat', { sw: 70, sh: 84, frames: 4, ms: 330, lights: [[60, 40, 1.4]], draw(px, o) {
    const n = kind(o), D = SAIL[n], f = o.frame, winter = o.season === 3 && !o.state, going = o.state === 2, cx = 34.5, near = u => 63 - 11 * Math.pow(Math.abs(u), 3.2), far = u => 58.6 - 11 * Math.pow(Math.abs(u), 3), low = u => 79 - 19 * Math.pow(Math.abs(u), 5.4), puff = [0, 0.6, 1, 0.6][f];
    /* ropes from the top of the mast */
    px.line(35, 6, 4, 49, 'b').line(37, 6, 66, 48, 'b');
    /* the inside, the mast */
    lay(px, p => each(p, 2, 44, 67, 64, (x, y) => { const u = (x - cx) / 32.4; if (Math.abs(u) > 1) return null; const a = Math.round(far(u)), b = Math.round(near(u)); return y < a || y > b ? null : y === a ? 'e' : y < a + 2 ? 'c' : y > b - 2 ? 'b' : 'a'; }));
    lay(px, p => { p.rect(34, 3, 4, 58, 'c').rect(34, 3, 1, 58, 'e').rect(35, 3, 1, 58, 'd').rect(37, 3, 1, 58, 'b').rect(33, 2, 6, 1, 'E').rect(33, 12, 6, 2, 'v').rect(33, 12, 3, 1, 'x'); });
    /* the sail */
    lay(px, p => {
      if (going) each(p, 4, 12, 64, 52, (x, y) => { const v = (y - 13) / 34, belly = Math.sin(clamp(v, 0, 1) * Math.PI) * (6.4 + puff), l = 10 - belly, r = 62 - belly * 0.45, u = (x - l) / (r - l), foot = 13 + 34 - Math.round(5 * Math.sin(clamp(u, 0, 1) * Math.PI)); if (v < 0 || u < 0 || u > 1 || y > foot) return null; const k = Math.floor(u * 7), t = D[k % 2], i = 4.6 - u * 2.3 - Math.abs(v - 0.34) * 1.9 + (u * 7 - k < 0.18 ? -0.8 : 0); return y === foot ? t[1] : (y === 22 && x % 5 === 2) ? 'e' : t[clamp(Math.round(i), 1, 5)]; });
      else for (let x = 11; x < 62; x++) { const s = (x - 11) % 9, k = Math.floor((x - 11) / 9), h = 5 + Math.round(1.6 * Math.sin((s + 0.5) / 9 * Math.PI)), t = D[k % 2]; for (let j = 0; j < h; j++) p.set(x, 15 + j, s === 0 ? 'd' : t[clamp(5 - Math.floor(j / h * 5) - (x > 48 ? 1 : 0), 0, 5)]); if (winter && x % 9) p.set(x, 15, 'w'); }
    });
    lay(px, p => { p.rect(9, 12, 55, 3, 'c').rect(9, 12, 55, 1, winter ? 'w' : 'e').rect(9, 14, 55, 1, 'b').rect(46, 13, 18, 1, 'b').rect(33, 11, 6, 5, 'E').rect(37, 11, 2, 5, 'd').rect(33, 13, 6, 1, 'c'); }); if (!going) px.line(12, 21, 8, 52, 'd').line(61, 21, 63, 50, 'c'); else px.line(10, 46, 7, 53, 'd').line(60, 46, 63, 51, 'c');
    /* what is on board, a lantern at the stern */
    lay(px, p => { p.rect(60, 37, 2, 15, 'd').rect(61, 37, 1, 15, 'b').rect(59, 36, 4, 1, 'e'); }); px.lantern(58, 37, o.night); if (!going) { lay(px, p => p.rect(18, 53, 11, 8, 'c').rect(18, 53, 11, 1, winter ? 'w' : 'e').rect(18, 56, 11, 1, 'v').rect(23, 55, 2, 3, 'x').rect(28, 53, 1, 8, 'b')); lay(px, p => { p.stamp(43, 53, ['..eEe....', '.eEdEde..', 'eEdedEde.', 'EdedEdedc', 'edEdedEdc', 'dEdedEdcb'].map(r => r)); }); }
    /* the hull: a pale rim, five planks, a painted one */
    lay(px, p => each(p, 1, 48, 68, 81, (x, y) => { const u = (x - cx) / 33; if (Math.abs(u) > 1) return null; const b = Math.round(near(u)), c = Math.round(low(u)), d = y - b; if (d < 0 || y > c) return null; if (d === 0) return winter ? 'w' : u < 0.5 ? 'E' : 'e'; if (d === 1) return 'd'; if (d === 2) return 'a'; const k = Math.floor((d - 3) / 4), e = (d - 3) % 4, i = 3.4 - k * 0.45 - u * 1 + (e === 0 ? 0.8 : e === 3 ? -2 : 0) + (hash(Math.floor((x + k * 7) / 11), k, 4) > 0.7 ? -0.5 : 0); if (k === 0) return D[0][clamp(Math.round(i), 1, 5)]; return (x + k * 13) % 29 === 0 && e < 3 ? 'c' : 'abcde'[clamp(Math.round(i), 0, 4)]; }));
    lay(px, p => { p.stamp(0, 43, ['.ee...', 'eEEd..', 'Ed.dc.', 'eEEdc.', '.eedcb', '..dccb', '..dccb']); p.stamp(64, 44, ['...ee', '..eEd', '.dcdc', '.dccb', 'dccb.', 'dccb.']); });
    waterline(px, 9, 59, 78, f, 4, going); if (going) pennant(px, 37, 3, f / 4, D[0]);
  }, parts: [
    /* the long pennant at the top of the mast */
    { x: 36, y: -4, w: 28, h: 14, n: 8, ms: 150, draw(px, f, o) { pennant(px, 0, 6, f / 8, SAIL[kind(o)][0]); } },
    /* a gull on the yard, as long as the boat is at rest */
    { x: 14, y: 3, w: 16, h: 14, n: 26, ms: 210, when: q => !q.night, draw(px, f) { const down = f > 9 && f < 13, cry = f > 18 && f < 22; lay(px, p => p.stamp(2, 4, down ? ['...........', '....ww.....', '.wwww22....', '.kw22222kk.', 'v...r.r....'] : cry ? ['v.ww.......', '.vkw.......', '..www22....', '...ww2222kk', '....r.r....'] : ['...ww......', 'vvkww......', '..www22....', '...ww2222kk', '....r.r....'])); } }
  ] });

  /* ---- balloon: eight gores of cloth in two colors, a basket of willow, a fire under its mouth. State 0: held by four ropes, 1: up in the air, with somebody in it who waves ---- */
  const BALLOON = [['kpqrsS', 'aVuvxX', 'kklmno'], ['kklmno', '4321ww', 'kpqrsS'], ['kfDFHO', 'abdeEX', 'kkyzAB'], ['kyzABS', 'Vtuvxx', 'kfDFHO']];
  build('balloon', { sw: 62, sh: 108, frames: 4, ms: 420, lights: [[31, 74, 2.8]], draw(px, o) {
    const n = kind(o), [A, C, D] = BALLOON[n], fly = o.state > 0, f = o.frame, winter = o.season === 3, sway = [0, 1, 0, -1][f], cx = 30.5 + (fly ? sway * 0.5 : 0) + sway * 0.5, half = y => y < 31 ? 29 * Math.sqrt(Math.max(0, 1 - Math.pow((31 - y) / 30, 2))) : 29 - 22.5 * Math.pow((y - 31) / 40, 1.72);
    if (!fly) { [[4, 97], [53, 97]].forEach(([x, y], i) => lay(px, p => p.rect(x, y, 4, 9, 'c').rect(x, y, 1, 9, 'e').rect(x + 3, y, 1, 9, 'b').rect(x, y, 4, 1, winter ? 'w' : 'E').rect(x - 1, y + 3, 6, 2, 'E').rect(x - 1, y + 4, 6, 1, 'd'))); }
    lay(px, p => each(p, 0, 1, 61, 71, (x, y) => {
      const u = (x - cx) / half(y); if (!(Math.abs(u) <= 1)) return null; const a = Math.asin(u) / Math.PI + 0.5, k = Math.floor(a * 8), s = a * 8 - k, z = Math.sqrt(Math.max(0, 1 - u * u)), ring = y - 3 * z, fire = o.night || fly ? clamp((y - 40) / 34, 0, 1) * (0.9 - u * u) * (o.night ? 2.6 : 0.8) : 0;
      let l = 3 - u * 1.5 + clamp((26 - y) / 26, -0.9, 1) * 1.3 + (z - 0.6) * 0.8 + fire; if (s < 0.09 || s > 0.93) l -= 1; else if (s > 0.35 && s < 0.6) l += 0.35; const wrinkle = y > 48 && s > 0.6 ? -0.5 : 0, i = clamp(Math.round(l + wrinkle), 0, 5);
      if (winter && !fly && y < 12 + noise(x / 5, 2, 3) * 5) return u > 0.5 ? '2' : u > 0.15 ? '1' : 'w'; if (ring < 3) return D[i]; if (ring > 34 && ring < 43) { const q = Math.floor((a * 24 + 50)) % 3, v = ring - 34; return v < 1 || v > 8 ? 'x' : n === 0 ? (Math.abs(((a * 16) % 1) - 0.5) * 10 > v - 0.5 && v > 1 ? C[i] : D[i]) : n === 1 ? (Math.hypot(((a * 12) % 1 - 0.5) * 8, v - 4.5) < 2.6 ? C[i] : D[i]) : n === 2 ? (Math.round(4.5 + 2 * Math.sin(a * TAU * 6)) === Math.round(v) || Math.round(5.5 + 2 * Math.sin(a * TAU * 6)) === Math.round(v) ? C[i] : D[i]) : (q === 0 ? C[i] : D[i]); }
      if (y > 68) return D[clamp(i - 1, 0, 5)]; return (k % 2 ? C : A)[i];
    }));
    /* the mouth, the fire, its bowl */
    px.line(24 + sway, 71, 22, 88, 'e').line(37 + sway, 71, 39, 88, 'c'); px.line(26, 71, 27, 76, 'c').line(35, 71, 34, 76, 'b'); lay(px, p => p.rect(27, 76, 8, 2, 't').rect(27, 76, 8, 1, 'J').rect(28, 78, 6, 1, 'V')); px.fire(28, 75, 7, fly ? 11 : 6, f * 2, 8, 2);
    /* whoever is up there */
    if (fly) { const g = guest(44 + n * 3, { move: ['talk', 'talk_both', 'talk', 'listen'][f], dir: 0, frame: f * 2 }); lay(px, p => put(p, g, 31, 111, 20, 78, 42, 92)); }
    /* the basket: willow, a rim of leather, sand bags */
    lay(px, p => { each(p, 20, 89, 41, 106, (x, y) => { if (y < 92) return y === 89 ? (winter && !fly ? 'w' : x < 33 ? 'e' : 'd') : y === 90 ? 'c' : 'a'; if ((x < 21 || x > 40) && y > 104) return null; const w = (x + (y >> 1) * 2) % 4, r = x > 36; return y > 104 ? (r ? 'b' : 'c') : w < 2 ? (r ? 'c' : x < 23 ? 'E' : 'e') : y & 1 ? (r ? 'b' : 'c') : (r ? 'b' : 'd'); }); p.rect(20, 97, 22, 1, D[2]).rect(20, 98, 22, 1, D[3]).rect(20, 99, 22, 1, D[1]); });
    [[18, 93], [41, 93]].forEach(([x, y], i) => lay(px, p => p.stamp(x, y, ['.q.', 'eed', 'Eed', 'edc', '.c.']))); if (!fly) { px.line(21, 90, 6, 98, 'd').line(40, 90, 55, 98, 'c'); if (!winter) px.tuft(12, 107, 0, 0.6).tuft(47, 107, 0, 0.7); }
  }, parts: [
    /* a flag on its crown, and warm air over the fire */
    { x: 30, y: -11, w: 20, h: 14, n: 8, ms: 140, draw(px, f, o) { px.flag(2, 3, 11, 6, f, 8, BALLOON[kind(o)][2]); lay(px, p => p.rect(1, 1, 1, 13, 'c').set(1, 1, 'x')); } },
    /* somebody lets sand run into a bag, or a dog waits in the basket */
    { x: 22, y: 79, w: 19, h: 13, n: 24, ms: 230, when: q => !q.night, draw(px, f, o) { const n = kind(o), up = f > 4 && f < 21, look = f % 9 > 6; if (!up) return; const c = n % 2 ? { d: '1', c: '2', b: '3' } : {}, q = new G.Px(13, 11).stamp(1, 1, look ? ['.b....b..', '.bcddcb..', '.dddddd..', '.dkddkd..', '.ddkkdd..', '..dssd...', '..dddd...', '..wddw...', '.ddwwdd..'] : ['..b...b..', '.bcdddcb.', '.ddddddd.', '.dkdddkd.', '.dddkddd.', '..ddddd..', '...ddd...', '..wwddw..', '.dddwddd.']).swap(c); px.blit(q.contour(), 4, f === 5 || f === 20 ? 6 : 2); px.rect(0, 11, 19, 2, 'e'); } }
  ] });
})();
