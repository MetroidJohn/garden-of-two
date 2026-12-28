/* Garden of Two — buildings, part 3: what a town adds when it begins to think and to calculate: school and library, the bridge, boats, the windmill, clock and star tower, the printing press, the steam engine, the balloon.
   The rules are in design/ART.md and design/MOVING.md, the brushes in js/60-brush.js. What js/65-builds-4.js and js/65-builds-6.js use as well stands on G._.town. */
(function () {
  'use strict';
  const hash = G.hash, lay = G._.lay, B = G._.brush, { TAU, clamp, lerp, noise, SHADE, LIT, RAMP } = B;
  const kind = o => Math.min(3, Math.floor((o.v || 0) * 4)), build = (id, def) => G.defBuild(id, Object.assign({ line: false, snow: false }, def));

  /* ================================================================ what several pictures are made of */
  /* Every pixel of a box gets the letter that f(x, y) gives, or stays as it is. */
  function each(p, x0, y0, x1, y1, f) { for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) { const c = f(x, y); if (c) p.set(x, y, c); } return p; }
  /* Bricks, stones and boards come as rectangles: here they are cut to a shape. */
  function clad(p, x0, y0, x1, y1, inside, paint) { const q = new G.Px(p.w, p.h); paint(q); return each(p, x0, y0, x1, y1, (x, y) => { const c = q.get(x, y); return c !== '.' && inside(x, y) ? c : null; }); }
  /* The moving parts of a building in their first picture, for whoever shows it without them (js/60-art.js, o.live). */
  function whole(px, id, o, list) { if (!o.live) G.art.builds[id].parts.forEach((q, i) => { if (list.includes(q.name)) px.blit(G._.partPx(id, i, 0, o), q.x, q.y); }); return px; }
  G._.town = { each, clad, whole, kind, build };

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
      const wall = [
        [q => q.bricks(16, 40, 55, 71, 5, 'VWtJJe'), q => q.bricks(16, 40, 55, 71, 6, 'aVWttJ'), q => q.bricks(16, 40, 55, 71, 7, 'kaVVWt')],
        [q => q.rect(16, 40, 40, 32, 'w'), q => q.plaster(16, 40, 40, 32, 0, 4), q => q.rect(16, 40, 40, 32, 'Z')],
        [q => q.planks(16, 40, 40, 32, { dir: 'h', ramp: 'bdde', seed: 2 }), q => q.planks(16, 40, 40, 32, { dir: 'h', ramp: 'acdd', seed: 3 }), q => q.planks(16, 40, 40, 32, { dir: 'h', ramp: 'abbc', seed: 4 })],
        [q => q.rubble(16, 40, 55, 71, 5, '11223'), q => q.rubble(16, 40, 55, 71, 6, '12334'), q => q.rubble(16, 40, 55, 71, 7, '3445I')]][n];
      wall.forEach((paint, i) => clad(p, 16, 40, 55, 71, (x, y) => face(x, y) === i, paint));
      for (let y = 40; y < 72; y++) { const l = Math.ceil(35.5 - half(y) * 0.44), r = Math.floor(35.5 + half(y) * 0.46); p.set(l, y, n === 2 ? 'e' : LIT[p.get(l, y)] || 'w').set(r, y, SHADE[p.get(r, y)] || 'a'); }
      p.window(31, 50, 10, 12, { panes: 2, bars: 1, lit: o.night, frame: n === 1 ? 'dcb' : 'w12', sill: false }).rect(30, 62, 12, 1, winter ? 'w' : n === 1 ? 'e' : '1').rect(30, 63, 12, 1, n === 1 ? 'b' : '3');
      p.shade(16, 42, 40, 4);
    });
    /* the foot: cut stone, the door in the middle */
    const low = y => 18.4 + (y - 72) * 0.05, at = (x, y) => { const s = (x - 35.5) / low(y); return s < -1 || s > 1 ? -1 : s < -0.46 ? 0 : s < 0.48 ? 1 : 2; };
    lay(px, p => {
      ['w1123', '12234', '3445I'].forEach((t, i) => clad(p, 15, 70, 56, 101, (x, y) => at(x, y) === i, q => q.stones(15, 70, 56, 101, 4, 8 + i, t)));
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
})();
(function () {
  'use strict';
  var H = G.hash;

  /* ---- materials ----
     A ramp is a string of palette letters from light to dark. A material is a function (x, y, level) that names the color of one
     pixel: level 0 stands in the light, 1 is plain, 2 in shade, 3 in deep shade. Shapes choose the level, materials the pattern. */
  function tone(ramp, i) { i = Math.round(i); return ramp.charAt(i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i); }

  var BRICK = ['utt', 'tbu', 'bat', 'aKb'];                // for each level: brick, mortar, the odd lighter brick
  function brick(x, y, lev) {
    var row = Math.floor(y / 3), sx = x + (row & 1 ? 2 : 0) + 500, j = y - row * 3, set = BRICK[Math.min(3, lev)];
    if (j === 2 || sx % 5 === 4) return set.charAt(1);
    return set.charAt(j === 0 && H(Math.floor(sx / 5), row, 3) < 0.16 ? 2 : 0);
  }
  function blocks(ramp, bw, bh) {                          // dressed stone in courses
    return function (x, y, lev) {
      var row = Math.floor(y / bh), sx = x + (row & 1 ? bw >> 1 : 0) + bw * 90, j = y - row * bh, h = H(Math.floor(sx / bw), row, 4);
      return tone(ramp, lev - 1 + (j === bh - 1 || sx % bw === bw - 1 ? 2 : h > 0.85 ? 1.6 : j === 0 && h < 0.45 ? 0 : 1));
    };
  }
  function slates(ramp, tw, th) {                          // overlapping slates, some catching the light on their top edge
    return function (x, y, lev) {
      var row = Math.floor(y / th), sx = x + (row & 1 ? tw >> 1 : 0) + tw * 90, j = y - row * th;
      return tone(ramp, lev - 1 + (j === th - 1 || sx % tw === tw - 1 ? 3 : j === 0 && H(Math.floor(sx / tw), row, 3) < 0.4 ? 1 : 2));
    };
  }
  function pantiles(x, y, lev) {                           // curved clay tiles, rows of little rounded ribs
    var i = (x + 400) % 4, j = y % 5;
    return tone('sutba', lev - 1 + (i === 0 ? 1 : i === 3 ? 3 : 2) + (j === 4 ? 1 : j === 0 && i < 2 ? -0.6 : 0));
  }
  function straw(x, y, lev) {                              // thatch: courses of stalks with uneven ends, each course shading the next
    var d = y + Math.floor(H(x, 0, 5) * 3) + 70, row = Math.floor(d / 7);
    return tone('EEedcb', lev + [0, 1, 1, 1, 2, 3, 3][d % 7] + (H(x, row, 9) < 0.3 ? 1 : 0) - (H(x, row, 11) < 0.12 ? 1 : 0));
  }
  function limewash(x, y, lev) {                           // white plaster with a few stones showing through
    var row = Math.floor(y / 4), sx = x + (row & 1 ? 3 : 0) + 700, i = sx % 7, j = y - row * 4;
    return tone('w1234', lev + (H(Math.floor(sx / 7), row, 6) < 0.3 && (j === 3 && i < 6 || i === 5 && j > 0) ? 1 : 0));
  }

  /* ---- shapes ---- */
  function kind(o) { return Math.floor(o.v * 4) & 3; }     // four gentle varieties of every building
  function each(px, x0, y0, x1, y1, f) {                   // both ends included; f(x, y) gives a letter, or nothing to leave the pixel alone
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var c = f(x, y); if (c) px.set(x, y, c); }
  }
  function wave(x, seed) {                                 // a soft wave between 0 and 1, for edges that should not be straight
    var i = Math.floor(x / 5), t = x / 5 - i;
    return H(i, 1, seed) * (1 - t) + H(i + 1, 1, seed) * t;
  }
  /* A flat front wall: shadow under the eave, light down the left edge, shade towards the right. */
  function wall(px, x, y, w, h, mat, eave) {
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      return mat(i, j, j - y < eave - 1 ? 3 : j - y < eave || i - x >= w - 4 ? 2 : i - x < 2 ? 0 : 1);
    });
  }
  /* A roof seen from the front. half(t) is half its width as t runs from 0 at the ridge to 1 at the eave. drift is 0, or in winter a
     number that shapes the edge of the deep snow lying on it. */
  function roof(px, cx, y0, y1, half, mat, drift) {
    each(px, 0, y0, px.w - 1, y1, function (x, y) {
      var a = half((y - y0) / (y1 - y0)), d = x - cx, low = drift ? y0 + (y1 - y0) * (0.4 + 0.42 * wave(x, drift)) : -9;
      if (Math.abs(d) > a) return null;
      if (y <= low) return y > low - 1 || d > a - 4 ? 'O' : 'w';
      return mat(x, y - y0, y <= low + 1 ? 3 : d < -a + 3 ? 0 : d > a - 5 ? 2 : 1);
    });
  }
  function ledge(px, x, y, w) {                            // snow along a sill or a cornice
    px.rect(x, y, w, 1, 'w');
    for (var i = 0; i < w; i++) if (H(x + i, y, 31) < 0.45) px.set(x + i, y + 1, 'O');
  }
  /* Glass. In daylight it is blue with a glint, at night lamps shine through it. */
  function pane(px, x, y, w, h, night, arch) {
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      var u = i - x, v = j - y;
      if (arch && v === 0 && (u === 0 || u === w - 1)) return null;
      if (night) return v > h * 0.7 ? 'v' : u + v < 3 ? 'X' : 'x';
      return u + v < 2 ? 'O' : u + v < 4 ? 'o' : v > h * 0.6 ? 'm' : 'n';
    });
  }
  var PAINT = ['dcba', 'HFDf', 'dcba', 'srqp'];            // doors: plain wood, green, plain wood, red
  function door(px, x, y, w, h, ramp, leaves) {            // planks under a small arch, in one leaf or two
    var mid = x + (w >> 1), y1 = y + (h >> 1);
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      if (j === y && (i === x || i === x + w - 1)) return null;
      if (leaves === 2 && (i === mid || i === mid - 1)) return ramp.charAt(i === mid ? 0 : 3);
      return ramp.charAt(i === x ? 0 : i === x + w - 1 || (i - x) % 3 === 2 ? 2 : 1);
    });
    if (leaves === 2) px.set(mid - 2, y1, 'x').set(mid + 1, y1, 'v'); else px.set(x + w - 2, y1, 'x');
  }
  function post(px, x, y, w, h, ramp) {                    // a round pole, light on the left and dark on the right
    each(px, x, y, x + w - 1, y + h - 1, function (i) { return tone(ramp, (i - x) * (ramp.length - 1) / Math.max(1, w - 1)); });
  }
  /* A clipped shrub that keeps the seasons: blossom, green, gold, snow. */
  function bush(px, cx, cy, rx, ry, season, seed) {
    var ramp = ['jjihg', 'jihgf', 'xvutb', 'hhggf'][season];
    each(px, Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), function (x, y) {
      var u = (x - cx) / rx, v = (y - cy) / ry, h = H(x, y, seed);
      if (u * u + v * v > 1.05) return null;
      if (season === 3 && v < -0.4) return v < -0.7 ? 'w' : 'O';
      if (season === 0 && h > 0.86) return u + v < 0 ? 'w' : 'B';
      return tone(ramp, 2 + (u + v) * 1.3 + (h < 0.16 ? -1 : h > 0.84 ? 1 : 0));
    });
  }
  /* Ivy climbing a wall: green, red in autumn, bare stems in winter. */
  function ivy(px, x, y, w, h, season) {
    var ramp = ['jihg', 'ihgf', 'srqp', 'cbba'][season], bare = season === 3;
    each(px, x, y, x + w - 1, y + h - 1, function (i, j) {
      var t = (j - y) / h, edge = Math.abs(i - x - w / 2 + 0.5) / (w / 2);
      if (H(i, j, 21) > (bare ? 0.1 : 0.45) + t * (bare ? 0.35 : 0.9) - edge * 0.35) return null;
      return tone(ramp, H(i >> 1, j >> 1, 5) * 2.4 + (i - x) / w);
    });
  }
  /* Set a boat, drawn on its own sheet, down on the water at row `line`. It rides a pixel lower in every second frame; under it lie a
     dark reflection and light dashes that slide along the hull. */
  function afloat(px, boat, line, x0, x1, o) {
    var f = o.frame & 1;
    if (o.season === 3) boat.snow(1);
    px.blit(boat, 0, f).rect(0, line, px.w, px.h - line, '.');
    px.outline();
    each(px, x0, line, x1, line + 2, function (x, y) {
      var k = y - line, h = (x * 2 + k * 5 + f * 5) % 13;
      if (k > 0 && (x < x0 + k * 3 || x > x1 - k * 3)) return null;
      return k === 0 ? (h < 5 ? 'w' : 'O') : k === 1 ? (h < 4 ? 'O' : 'l') : h < 6 ? 'm' : null;
    });
  }
  /* Four windmill sails on one hub. Every pixel asks where it lies along (u) and across (v) the nearest arm, so the slanted frames
     stay as crisp as the upright one. */
  function sails(w, h, cx, cy, r, turn) {
    var p = new G.Px(w, h);
    each(p, 0, 0, w - 1, h - 1, function (x, y) {
      for (var k = 0; k < 4; k++) {
        var a = turn + k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if (u > 0 && u < r && Math.abs(v) <= 0.95) return v < 0 ? 'd' : 'b';                               // the arm
        if (u > 5.5 && u < r - 0.5 && v > 0.9 && v < 7.2) return v > 6.2 ? 'c' : (u - 5.5) % 5.5 < 1 ? 'd' : v < 3.4 ? 'w' : 'E';   // canvas in its frame
      }
      return null;
    });
    return p;
  }
  function sheet(px, x, y, print) {                        // fresh from the press: printed lines, a red flower or a small landscape
    px.rect(x, y, 5, 7, 'w').rect(x + 4, y + 1, 1, 6, '1').rect(x, y + 6, 5, 1, '1').set(x + 2, y - 1, 'u');
    px.stamp(x + 1, y + 1, [['333', '...', '333', '...', '33.'], ['rrq', 'rxq', 'rrq', '...', '333'], ['333', '33.', '...', 'FFD', 'FHD']][print]);
  }

  /* ---- school: an open hall under a straw roof, with a big clay tablet to learn from ---- */
  G.defBuild('school', { sw: 50, sh: 48, snow: false, lights: [[25, 32, 2.4]], draw: function (px, o) {
    var winter = o.season === 3, flip = kind(o) & 1, beads = flip ? 36 : 6, shelf = flip ? 6 : 36, x;
    // the hall: a reed wall at the back, an earth floor, a brick step in front
    each(px, 4, 23, 45, 37, function (x, y) { return y < 27 || y === 37 || (x + 1) % 4 === 0 ? 'a' : o.night ? 'c' : 'b'; });
    each(px, 3, 38, 46, 44, function (x, y) { return y === 38 || x > 38 || H(x >> 1, y, 4) < 0.16 ? 'c' : 'd'; });
    each(px, 2, 44, 47, 46, function (x, y) { return y === 44 ? (x > 40 ? 't' : 'u') : brick(x, y - 45, x > 40 ? 2 : 1); });
    // the tablet in its frame: a sun, a fish and water
    px.rect(16, 25, 18, 13, 'c').rect(16, 25, 18, 1, 'd').rect(33, 26, 1, 12, 'b').rect(17, 26, 16, 11, 'E').rect(17, 36, 16, 1, 'e').rect(32, 26, 1, 11, 'e');
    px.stamp(17, 27, [
      '.t.t....DDD.....',
      '..u....DDDDD.D..',
      'tuuut.DDEDDDDD..',
      '..u....DDDDD.D..',
      '.t.t....DDD.....',
      '................',
      '..mm..mm..mm..m.',
      '.m..mm..mm..mm..']);
    // a counting frame, and a shelf with tablets and a pot of reed pens
    px.stamp(beads, 26, ['eddddddc', 'dsraasrc', 'drqaarqc', 'daaaaaac', 'dxvxvaac', 'dvuvuaac', 'daaaaaac', 'dHFaaHFc', 'dFDaaFDc', 'dccccccb', '.b....b.']);
    px.stamp(shelf, 26, ['.e.d....', '.eed....', '.suu.EEe', '.uut.Ebe', '.utt.EEe', 'eeeeeeed', 'bbbbbbbb', '........', 'EEe.EEe.', 'EeedEeed']);
    // log benches
    [7, 20, 33].forEach(function (x) { px.rect(x, 40, 9, 1, 'E').set(x + 9, 40, 'e').rect(x, 41, 10, 1, 'c').rect(x + 1, 42, 8, 1, 'b').rect(x + 1, 43, 2, 1, 'b').rect(x + 7, 43, 2, 1, 'b'); });
    post(px, 14, 23, 2, 15, 'dc'); post(px, 34, 23, 2, 15, 'cb');
    post(px, 3, 23, 3, 22, 'edb'); post(px, 44, 23, 3, 22, 'dcb');
    // the roof, its fringe, and a ridge trimmed into points
    roof(px, 24.5, 2, 22, function (t) { return 12.5 + 11 * Math.pow(t, 0.62); }, straw, winter ? 4 : 0);
    for (x = 1; x < 49; x++) if (H(x, 1, 8) < 0.6) px.set(x, 23, winter && H(x, 2, 8) < 0.3 ? 'O' : x > 42 ? 'b' : 'c');
    if (!winter) each(px, 11, 1, 38, 7, function (x, y) {
      var e = (x - 11) % 7, low = 5 + Math.min(2, e, 6 - e);
      if (y > low || y === 1 && (x < 13 || x > 36)) return null;
      return y === low || (x + y) % 7 === 0 || (x - y + 70) % 7 === 0 ? 'c' : x > 33 ? 'd' : y < 3 ? 'E' : 'e';
    });
  } });

  /* ---- library: a brick hall with a pale portico and an open book over the door ---- */
  G.defBuild('library', { sw: 50, sh: 56, snow: false, lights: [[25, 40, 1.8], [6, 35, 1.2], [44, 35, 1.2]], draw: function (px, o) {
    var winter = o.season === 3, i, y, a, owl;
    wall(px, 2, 21, 46, 31, brick, 3);
    px.rect(2, 48, 46, 4, '3').rect(2, 48, 46, 1, '1').rect(38, 48, 10, 4, '4').rect(38, 48, 10, 1, '2');
    [4, 42].forEach(function (x) {                         // side windows
      var c = x < 9 ? '1' : '2';
      px.rect(x - 1, 28, 6, 14, c).rect(x, 27, 4, 1, c).rect(x - 1, 42, 6, 1, x < 9 ? 'w' : '1');
      pane(px, x, 28, 4, 13, o.night, true);
      px.rect(x, 34, 4, 1, 'a');
      if (winter) ledge(px, x - 1, 41, 6);
    });
    roof(px, 24.5, 1, 21, function (t) { return 13 + 10.5 * t; }, slates('2345K', 5, 4), winter ? 10 : 0);
    if (!winter) px.rect(12, 1, 26, 1, '2');
    px.rect(1, 21, 48, 1, '5');
    // portico: the wall behind the columns lies in shade
    each(px, 9, 24, 40, 48, function (x, y) { return y < 28 ? 'a' : brick(x, y, 2); });
    px.rect(19, 31, 12, 17, '2').rect(20, 30, 10, 1, '2');
    pane(px, 21, 32, 8, 4, o.night, true);
    door(px, 21, 36, 8, 12, PAINT[kind(o)], 2);
    px.rect(24, 32, 1, 4, 'a').rect(21, 36, 8, 1, 'a');
    [10, 16, 31, 37].forEach(function (x) {                // columns
      px.rect(x, 25, 3, 22, 'w').rect(x + 1, 25, 1, 22, '1').rect(x + 2, 25, 1, 22, '3');
      px.rect(x - 1, 24, 5, 2, 'w').rect(x + 3, 24, 1, 2, '2').rect(x - 1, 26, 5, 1, '4').rect(x, 26, 1, 1, '1').rect(x - 1, 46, 5, 2, 'w').rect(x + 2, 46, 2, 2, '2');
    });
    // gable with the book
    for (y = 8; y < 21; y++) {
      a = Math.round((y - 7) * 1.36);
      px.rect(24 - a, y, a * 2 + 2, 1, '5').rect(25 - a, y, a * 2, 1, y < 12 ? '3' : 'm').rect(25 - a, y, Math.min(a, 3), 1, 'w').rect(25 + a - Math.min(a, 3), y, Math.min(a, 3), 1, '2');
      if (y > 11) px.set(28 - a, y, 'l').set(21 + a, y, 'l');
    }
    // a small stone owl keeps watch; it is drawn darker on snow
    owl = G.Px.rows([
      '5.5..5.5',
      '5w5555w5',
      '5wwwwww5',
      '5wkwwk25',
      '5w1vv125',
      '.512225.',
      '.552255.']);
    px.blit(winter ? owl.swap({ w: '2', 1: '2', 2: '3' }) : owl, 21, 2);
    px.rect(6, 20, 28, 1, 'w').rect(34, 20, 10, 1, '1').rect(7, 21, 27, 2, '1').rect(34, 21, 9, 2, '2').rect(8, 23, 34, 1, '3');
    px.stamp(20, 13, [
      '..ww..ww..',
      '.www22www.',
      'w33w32w33w',
      'wwww32wwww',
      'w33w32w33w',
      'wwww32wwww',
      'vvvvaavvvu']);
    for (i = 0; i < 3; i++) px.rect(8 - i * 2, 48 + i * 2, 28 + i * 3, 1, 'w').rect(36 + i, 48 + i * 2, 6 + i, 1, '1').rect(8 - i * 2, 49 + i * 2, 34 + i * 4, 1, i ? '3' : '4');
    bush(px, 4, 48, 3.4, 4.6, o.season, 3); bush(px, 45, 48, 3.4, 4.6, o.season, 4);
  } });


  /* ---- canoe: one log, hollowed by fire and adze, with its paddle ---- */
  G.defBuild('canoe', { sw: 34, sh: 22, frames: 2, line: false, snow: false, draw: function (px, o) {
    var boat = new G.Px(px.w, px.h), x, y, u, a, far, near, low;
    boat.line(16, 12, 22, 6, 'e').line(17, 12, 23, 6, 'c');                 // the paddle leans out over the far side
    boat.stamp(21, 1, ['....EEd', '...EEdd', '..EEddc', '.EEddc.', '.Eddc..', '.edc...']);
    for (x = 1; x <= 32; x++) {
      u = (x - 16.5) / 16; a = Math.abs(u);
      far = 9 - 4 * Math.pow(a, 2.6); near = Math.round(far + 4 * Math.pow(Math.max(0, 1 - a * a * 1.15), 0.6)); far = Math.round(far); low = Math.round(19.6 - 10 * Math.pow(a, 5));
      for (y = far; y <= low; y++) boat.set(x, y, y === far ? (a > 0.86 ? 'e' : 'd') : y < near ? (y === far + 1 ? 'b' : 'a') : y === near ? (u < 0.45 ? 'E' : 'e') : tone('ddccbba', (y - near) * 0.9 + u * 1.4));
    }
    [[5, 13], [9, 15], [13, 14], [18, 15], [22, 14], [26, 15]].forEach(function (p, i) { boat.rect(p[0], p[1], 3, 1, i < 3 ? 'e' : 'c').rect(p[0] + 1, p[1] + 1, 3, 1, i < 3 ? 'c' : 'b'); });   // adze marks
    boat.rect(9, 9, 2, 4, 'e').rect(10, 9, 1, 4, 'c').rect(23, 9, 2, 4, 'd').rect(24, 9, 1, 4, 'b');      // two cross seats
    afloat(px, boat, 19, 3, 30, o);
  } });

  /* ---- sailboat: planks lapped over each other, one striped square sail, a barrel and a basket of apples on board ---- */
  G.defBuild('sailboat', { sw: 50, sh: 60, frames: 2, line: false, snow: false, lights: [[41, 14, 1.4]], draw: function (px, o) {
    var boat = new G.Px(px.w, px.h), f = o.frame & 1, dye = ['srrqqp', 'HFFDDf', 'srrqqp', 'xvvuut'][kind(o)], x, y, u, a, rim, low, i, rope;
    post(boat, 25, 3, 2, 41, 'db');
    each(boat, 5, 11, 42, 38, function (x, y) {            // the sail bellies out towards the bow, a little more in every second frame
      var v = (y - 11) / 25, belly = Math.sin(v * Math.PI) * (3.6 + f * 0.9), left = 11 - belly, right = 38.4 - belly * 0.35, u = (x - left) / (right - left);
      var foot = 36 - Math.round(4 * Math.sin(Math.max(0, Math.min(1, (x - 9) / 30)) * Math.PI)), pale = Math.floor(u * 6.999) & 1;
      if (y > foot || u < 0 || u > 1) return null;
      if (y === foot || y === 18 && x % 4 === 1) return pale ? 'd' : tone(dye, 4 + u);                    // hem, and a row of reef points
      return pale ? tone('wwEedc', u * 2.6 + v * 1.6 - 0.2) : tone(dye, u * 2.8 + v * 1.6 - 0.3);
    });
    boat.rect(8, 9, 34, 2, 'c').rect(8, 9, 34, 1, 'e').rect(30, 9, 12, 1, 'd').rect(30, 10, 12, 1, 'b').rect(24, 8, 4, 4, 'E').rect(26, 8, 2, 4, 'd');
    boat.stamp(13, f ? 2 : 3, f ? ['.......xxxx', '..xxxxvvvv.', 'xvvvvvuu...', '.vuu.......'] : ['.xx........', 'vvvxxxx....', '.uvvvvvxxxx', '.....uuvvvv']);
    boat.stamp(39, 11, o.night ? ['.43.', '3XX4', '3Xx4', '3xv4', '4444'] : ['.43.', '3Oo4', '3on4', '3nm4', '4445']);   // a lantern on the yard
    boat.stamp(14, 38, ['.dddc.', 'edddcb', '333444', 'eddccb', 'eddccb', '333444', 'eddccb']);
    boat.stamp(31, 39, ['.rq.rq.', 'rsrrsrq', 'EeEeEed', 'edecedc', 'decedcb', 'edecedc']);
    for (x = 2; x <= 47; x++) {                            // hull: a pale rim, then planks
      u = (x - 24.5) / 22.5; a = Math.abs(u);
      rim = Math.round(44.4 - 4.5 * u * u - 9 * Math.pow(a, 9)); low = Math.round(58 - 17 * Math.pow(a, 6));
      for (y = rim - 1; y <= low; y++) boat.set(x, y, y < rim ? 'b' : y === rim ? (u < 0.5 ? 'E' : 'e') : y === rim + 1 ? 'c' : (y - rim) % 4 === 1 ? 'a' : tone('ddccb', ((y - rim) % 4 === 0 ? 1 : 0) + (y - rim) * 0.12 + u * 1.2 + 0.7));
    }
    afloat(px, boat, 56, 5, 44, o);
    rope = new G.Px(px.w, px.h).line(24, 6, 4, 34, 'a').line(28, 6, 46, 34, 'a');                         // stays, thin, and behind everything
    for (i = 0; i < rope.d.length; i++) if (px.d[i] === '.') px.d[i] = rope.d[i];
  } });


  /* ---- clock tower: red brick with pale corners, a bell, a big white face and a green copper spire ---- */
  G.defBuild('clock_tower', { sw: 36, sh: 88, snow: false, lights: [[18, 50, 2.4], [18, 68, 1]], draw: function (px, o) {
    var i, a, k = kind(o), winter = o.season === 3, cx = 17.5, cy = 50.5;
    wall(px, 6, 27, 24, 59, brick, 2);
    for (i = 0; i < 19; i++) {                             // corner stones, long and short in turn
      a = i & 1 ? 2 : 4;
      px.rect(6, 27 + i * 3, a, 2, 'E').rect(6, 29 + i * 3, a, 1, 'd').rect(30 - a, 27 + i * 3, a, 2, 'd').rect(30 - a, 29 + i * 3, a, 1, 'c');
    }
    // the bell in its arch
    px.rect(12, 30, 12, 9, 'e').rect(13, 29, 10, 1, 'E').rect(14, 28, 8, 1, 'E').rect(12, 30, 1, 9, 'E').rect(23, 30, 1, 9, 'd');
    px.rect(13, 31, 10, 8, 'a').rect(14, 30, 8, 1, 'a').rect(15, 29, 6, 1, 'a');
    px.stamp(14, 30, ['bbbccbbb', '...vu...', '..xvut..', '.xXvvut.', '.xvvvut.', 'xvvvvutt', 'tuuttttb', '...vt...', '...tb...']);
    // stone bands
    [26, 39, 61].forEach(function (y) {
      px.rect(4, y, 28, 1, 'w').rect(27, y, 5, 1, 'E').rect(4, y + 1, 28, 1, 'e').rect(27, y + 1, 5, 1, 'd').rect(5, y + 2, 26, 1, 'c');
      if (winter) ledge(px, 4, y, 28);
    });
    // clock: a gold ring that shades the bricks beside it, a white face, ten past ten
    each(px, 7, 40, 28, 61, function (x, y) {
      var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy), l = dx + dy;
      if (d > 9.1) return d <= 10 && l > 2 ? 'a' : null;
      if (d > 7.6) return l < -8 ? 'X' : l < -2 ? 'x' : l < 8 ? 'v' : 'u';
      return o.night ? (d > 6.7 ? 'x' : 'X') : d > 6.7 ? (l < 0 ? '2' : '1') : 'w';
    });
    [[17, 44], [18, 44], [17, 57], [18, 57], [11, 50], [11, 51], [24, 50], [24, 51]].forEach(function (p) { px.set(p[0], p[1], '5'); });
    [[14, 45], [21, 45], [12, 47], [23, 47], [12, 54], [23, 54], [14, 56], [21, 56]].forEach(function (p) { px.set(p[0], p[1], '3'); });
    px.line(17, 50, 14, 48, 'k').line(17, 51, 14, 49, 'k').line(18, 50, 22, 46, 'k').line(18, 51, 21, 48, 'k').rect(17, 50, 2, 2, 'q');
    // window, plinth, door
    px.rect(14, 65, 8, 5, 'e').rect(15, 64, 6, 1, 'E').rect(13, 70, 10, 1, winter ? 'w' : 'E').rect(21, 65, 1, 5, 'd');
    pane(px, 16, 65, 4, 5, o.night, true);
    each(px, 4, 80, 31, 86, function (x, y) { return blocks('w1234', 7, 3)(x, y - 80, x < 8 ? 0 : x > 27 ? 3 : 1.6); });
    px.rect(12, 74, 12, 11, 'e').rect(13, 73, 10, 1, 'e').rect(14, 72, 8, 1, 'E').rect(12, 74, 1, 11, 'E').rect(23, 74, 1, 11, 'd');
    door(px, 14, 74, 8, 11, PAINT[k], 2);
    px.rect(11, 85, 14, 1, 'w').rect(11, 86, 14, 1, '3');
    if (k & 1) ivy(px, k === 1 ? 6 : 24, 64, 5, 16, o.season);
    // spire
    roof(px, cx, 6, 25, function (t) { return 0.5 + 14 * (0.75 * t + 0.25 * t * t * t); }, slates('OHFDf', 4, 3), winter ? 10 : 0);
    px.rect(3, 25, 30, 1, 'D').rect(3, 25, 9, 1, 'F');
    px.stamp(15, 1, ['.xxvv.', 'xXxvvu', 'xxvvuu', 'vvvuut', '.uutt.', '..dc..']); if (winter) px.rect(16, 1, 4, 1, 'w');   // a gilded ball
  } });

  /* ---- star tower: a round stone tower with a starry blue dome and a bronze telescope looking out of it ---- */
  G.defBuild('star_tower', { sw: 46, sh: 78, snow: false, lights: [[22, 47, 1.6], [30, 18, 1.5]], draw: function (px, o) {
    var cx = 21.5, winter = o.season === 3, i, j, w;
    function side(u) { return u < -0.86 ? 1 : u < -0.3 ? 0 : u < 0.3 ? 1 : u < 0.74 ? 2 : 3; }
    /* A round wall seen from a little above: every course sags in the middle. */
    function drum(y0, y1, r, f) {
      each(px, Math.ceil(cx - r), y0, Math.floor(cx + r), y1 + 3, function (x, y) {
        var u = (x - cx) / r, sag = Math.round(2.6 * (1 - Math.sqrt(1 - u * u)));
        return y + sag > y1 + 3 ? null : f(x, y + sag, side(u));
      });
    }
    function star(x, y, c) { px.set(x, y - 1, c).set(x - 1, y, c).set(x + 1, y, c).set(x, y + 1, c).set(x, y, 'X'); }
    drum(33, 71, 12, function (x, y, l) { return y < 38 ? tone('dccb', l) : blocks('wEedcb', 7, 4)(x, y, l); });
    drum(70, 73, 14, blocks('w12345', 7, 4));
    // door, steps, window
    px.rect(17, 60, 9, 15, 'e').rect(18, 59, 7, 1, 'E'); door(px, 18, 61, 7, 13, ['onml', 'srqp', 'onml', 'HFDf'][kind(o)], 1);
    px.rect(16, 74, 11, 1, 'w').rect(15, 75, 13, 1, '2').rect(15, 76, 13, 1, '4');
    px.rect(18, 43, 7, 11, 'e').rect(19, 42, 5, 1, 'E').rect(17, 53, 9, 1, winter ? 'w' : 'E'); pane(px, 19, 43, 5, 10, o.night, true); px.rect(21, 43, 1, 10, 'a').rect(19, 47, 5, 1, 'a');
    // stone gallery, a band of stars, the dome
    drum(28, 30, 16, function (x, y, l) { return winter && y < 30 ? 'w' : tone('wEedcb', l + (y > 31 ? 2 : y > 30 ? 1 : 0)); });
    drum(20, 26, 13.4, function (x, y, l) { return y > 27 ? tone('Xxvut', l + 0.5) : tone('nmmll', l + 0.4); });
    each(px, 7, 5, 36, 22, function (x, y) {
      var u = (x - cx) / 13.4, v = (y - 20) / 13.6, d = u * u + v * v, low = 20 + 2.6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > low || Math.abs(u) > 1 || y < 20 && d > 1) return null;
      return y > low - 1 ? tone('Xxvut', side(u) + 0.5) : tone('Oonmml', 4.6 + u * 2.4 + v * 3);
    });
    star(11, 24, 'x'); star(18, 25, 'v'); star(25, 25, 'v'); star(32, 24, 'v'); star(13, winter ? 17 : 15, 'x'); if (!winter) star(19, 11, 'x'); px.set(9, 18, 'O').set(17, 18, 'O');
    if (winter) each(px, 7, 5, 24, 16, function (x, y) { return px.get(x, y) === '.' || y > 9 + Math.abs(x - 21) * 0.4 + wave(x, 8) * 2 ? null : y > 8 + Math.abs(x - 21) * 0.4 + wave(x, 8) * 2 ? 'O' : 'w'; });
    // the open slit, lamplight inside at night, and the telescope
    px.poly([[23, 7], [27, 8], [33, 17], [33, 22], [28, 22], [26, 14]], o.night ? 't' : 'K');
    if (o.night) px.poly([[27, 13], [30, 13], [33, 19], [33, 22], [29, 22]], 'v');
    px.line(23, 7, 26, 13, 'o').line(26, 13, 28, 22, 'n');
    for (i = 0; i < 13; i++) {                             // drawn in slanting slices, a brass ring at each joint
      w = i < 5 ? 3 : i < 10 ? 4 : 5;
      for (j = 0; j < w; j++) px.set(27 + i + j, 19 - i + j, tone(i === 5 || i === 10 ? 'wXxvu' : 'xvdcb', j * 4 / (w - 1))).set(28 + i + j, 19 - i + j, tone(i === 5 || i === 10 ? 'Xxvut' : 'vdccb', j * 4 / (w - 1)));
    }
    px.line(40, 6, 44, 10, 'o').line(41, 6, 44, 9, 'O');   // its lens
  } });

  /* ---- printing press: an open workshop, the wooden screw press at work and fresh sheets pegged up to dry ---- */
  G.defBuild('printing_press', { sw: 50, sh: 48, snow: false, lights: [[25, 30, 2.4]], draw: function (px, o) {
    var winter = o.season === 3, flip = kind(o) & 1, i;
    // the room: a plank wall at the back, a plank floor
    each(px, 4, 18, 45, 41, function (x, y) { return y < 21 ? 'K' : (x + 2) % 6 === 0 ? (o.night ? 'a' : 'K') : o.night ? 'b' : 'a'; });
    each(px, 2, 41, 47, 46, function (x, y) { return y === 41 ? 'a' : y === 46 || y === 43 || (x + (y > 43 ? 6 : 0)) % 13 === 0 ? 'b' : (y === 42 || y === 44) && x < 38 ? 'd' : 'c'; });
    // press: two cheeks and a head, the iron screw, a brass nut with its long bar, the platen, a sheet on the bed
    px.stamp(6, 20, [
      '.EEEEEEeeeeeeeeed...',
      '.eeddddddddddddcc...',
      '.dccccccccccccccb...',
      '.bbbbbbbbbbbbbbba...',
      '..edb.w12345.dcb....',
      '..edb.345555.dcb....',
      '..edb.w12345.dcb....',
      '..edb.345555.dcb....',
      '..edb.w12345.dcb....',
      '..edbXxvvvvtadcb....',
      '..edbxvvEEeeeeeeeeEE',
      '..edbuutdddddcccccee',
      '..edb.345555.dcb....',
      '..edEEeeeeeeddcb....',
      '..eddccccccccbcb....',
      '..edbbbbbbbbbacb....',
      '..edb........dcb....',
      '..edbwwwwwwwwdcb....',
      '.EEEEEEEeeeeeeeed...',
      '.dccccccccccccccb...',
      '..edb........dcb....',
      '..edb........dcb....',
      '.eeddb......ddccb...']);
    // paper on two lines
    px.line(27, 21, 35, 22, 'e').line(35, 22, 43, 21, 'e').line(27, 31, 43, 31, 'e');
    sheet(px, 27, 22, 0); sheet(px, 33, 23, flip ? 1 : 2); sheet(px, 39, 22, 0); sheet(px, 29, 32, flip ? 2 : 1); sheet(px, 36, 32, 0);
    post(px, 3, 18, 3, 28, 'edb'); post(px, 44, 18, 3, 28, 'dcb');
    // roof and ridge
    roof(px, 24.5, 3, 18, function (t) { return 16.5 + 7 * t; }, pantiles, winter ? 2 : 0);
    px.rect(8, 1, 34, 2, 'u').rect(8, 1, 34, 1, 's').rect(34, 1, 8, 2, 't').rect(1, 19, 48, 1, 'b');
    for (i = 0; i < 6; i++) px.set(12 + i * 5, 1, 't').set(12 + i * 5, 2, 'b');
    if (winter) px.rect(8, 1, 34, 2, 'w');
  } });

  /* ---- steam engine: an iron boiler over a brick firebox, a copper-crowned chimney and a big red flywheel ---- */
  G.defBuild('steam_engine', { sw: 58, sh: 54, frames: 4, snow: false, smoke: [10, 3], lights: [[19, 41, 2.2]], draw: function (px, o) {
    var cx = 43, cy = 32, turn = o.frame * Math.PI / 2, paint = kind(o) === 3 ? 'HFFDDf' : 'srrqqp';
    var pinx = Math.round(cx + Math.cos(turn) * 6), piny = Math.round(cy + Math.sin(turn) * 6), head = 34 + Math.round(Math.cos(turn) * 4), i;
    // brick bed with a stone top
    wall(px, 2, 45, 54, 8, brick, 0);
    px.rect(1, 44, 56, 1, '1').rect(1, 45, 56, 1, '3').rect(46, 44, 11, 1, '2').rect(46, 45, 11, 1, '4');
    // chimney
    each(px, 6, 7, 13, 26, function (x, y) { return tone('2344555K', x - 6 + (y === 8 ? 1 : 0)); });
    each(px, 4, 2, 15, 7, function (x, y) { return y === 2 || y === 7 ? tone('Xxvut', (x - 4) * 0.4) : y === 3 ? 'a' : (x < 5 || x > 14) && y > 4 ? null : tone('Ssuutttb', (x - 4) * 0.7); });
    px.rect(5, 22, 10, 2, '4').rect(5, 22, 3, 1, '2').rect(13, 22, 2, 2, '5');
    // brick firebox, and over it the boiler: a cylinder on its side with brass bands and rivets
    each(px, 3, 36, 35, 43, function (x, y) { return brick(x, y, x < 5 ? 0 : x > 31 ? 2 : 1); });
    each(px, 4, 24, 35, 39, function (x, y) {
      var v = (y - 31.5) / 8;
      if ((x === 4 || x === 35) && (y < 26 || y > 37)) return null;
      return x === 11 || x === 24 || x === 32 ? tone('xXxvvuttbb', (v + 1) * 4.6) : tone('32122334445555KK', (v + 1) * 7.6);
    });
    for (i = 0; i < 5; i++) px.set(6, 26 + i * 3, i < 3 ? '1' : '3').set(34, 26 + i * 3, i < 3 ? '2' : '4');
    px.stamp(13, 36, ['...43334...', '..4kkkkk5..', '.4kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '.3kkkkkkk5.', '43333333345']);
    px.stamp(15, 38, [['...r...', '.r.ur.r', '.urvu.u', 'ruvxvru', 'uvxXxvu', 'vxXwXxv'], ['.r...r.', '.u.r.ur', 'ruru.vu', 'uvuvrvu', 'vxvxvxv', 'xXwXXwx']][o.frame & 1]);
    px.stamp(24, 46, ['....K4k.....', '..k43k5k4K..', '.k4k5Kk3k5k.', 'eddddddddddc', 'dcccbccccccb', 'cccccccbcccb', 'bbbbbbbbbbba']);   // a box of coal
    // steam dome and pressure gauge
    each(px, 16, 14, 21, 24, function (x, y) { return (x === 16 || x === 21) && y < 16 ? null : y === 19 ? tone('Xxvvut', x - 16) : tone('sSsuut', x - 16 + (y > 22 ? 1 : 0)); });
    px.rect(15, 23, 8, 1, 't').rect(18, 12, 2, 2, 'v').set(18, 12, 'X');
    px.stamp(25, 29, ['.xvv.', 'xwwrv', 'vwkwv', 'vwwwu', '.uuu.']);
    // flywheel: five spokes and a quarter turn a frame, so the eye sees the spokes creep on while the crank really goes round
    each(px, cx - 13, cy - 13, cx + 13, cy + 13, function (x, y) {
      var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy), l = (dx + dy) / (d || 1), s, a;
      if (d > 12.4) return null;
      if (d > 9.6) return tone(paint, d > 11.4 ? 2.4 + l * 2 : d < 10.4 ? 3.4 - l * 1.6 : 1.6 + l * 1.4);
      for (s = 0; s < 5; s++) { a = turn + s * Math.PI * 0.4; if (dx * Math.cos(a) + dy * Math.sin(a) > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < 0.95) return paint.charAt(l < 0 ? 1 : 3); }
      return 'a';
    });
    px.stamp(cx - 2, cy - 2, ['.xvv.', 'xXxvu', 'vxvut', 'vvutt', '.uut.']);
    if (o.season === 3) px.snow(2);                        // before the moving rods, or the snow would jump about
    // cylinder, crosshead and connecting rod
    px.rect(28, 21, head - 28, 2, '1').rect(28, 22, head - 28, 1, '3');
    px.line(head, 21, pinx, piny - 1, 'k').line(head, 23, pinx, piny + 1, 'k').line(head, 22, pinx, piny, 'w').line(head + 1, 22, pinx + 1, piny, '2');
    px.rect(head - 1, 20, 3, 4, '4').rect(head - 1, 20, 2, 1, '2').rect(pinx - 1, piny - 1, 3, 3, '3').set(pinx - 1, piny - 1, 'w').set(pinx, piny, '1');
    each(px, 22, 18, 29, 24, function (x, y) { return x === 22 || x === 29 ? tone('Xxvvutt', y - 18) : tone('2123445', y - 18); });
  } });

  /* ---- balloon: red and yellow gores, a wicker basket, a small fire under the mouth; state 0 tied to its pegs, 1 flying ---- */
  G.defBuild('balloon', { sw: 48, sh: 80, frames: 2, line: false, snow: false, lights: [[24, 58, 2.8]], draw: function (px, o) {
    var cx = 23.5, fly = o.state === 1, f = o.frame & 1, trim = ['OonmlK', 'OHFDfK', 'OonmlK', 'wBAzyK'][kind(o)];
    function half(y) { return y < 23 ? 22.4 * Math.sqrt(1 - Math.pow((23 - y) / 22, 2)) : 22.4 - 17.4 * Math.pow((y - 23) / 32, 1.65); }
    if (!fly) { px.rect(2, 74, 3, 5, 'c').rect(2, 74, 1, 4, 'e').rect(4, 74, 1, 5, 'b').rect(43, 74, 3, 5, 'c').rect(43, 74, 1, 4, 'd').rect(45, 74, 1, 5, 'b'); }
    each(px, 0, 1, 47, 55, function (x, y) {
      var u = (x - cx) / half(y), l, ring;
      if (!(Math.abs(u) <= 1)) return null;
      l = Math.cos(Math.asin(u) + 0.6) * 0.75 + (24 - y) / 24 * 0.4;       // light from the top left
      if (o.night) l += Math.max(0, (y - 34) / 21) * 1.1 * (1 - u * u);    // the fire shines through the cloth
      ring = y - 2 * Math.sqrt(1 - u * u);                                 // the bands bend round the balloon
      if (ring < 3.5 || ring > 48) return tone(trim, 3.4 - l * 2.4);
      if (ring < 4.5 || ring > 47) return tone('wXxvu', 2.6 - l * 1.8);
      return Math.floor((Math.asin(u) / Math.PI + 0.5) * 7) % 2 ? tone('Xxvut', 3.2 - l * 2.6) : tone('Ssrqp', 3.4 - l * 2.4);
    });
    // fire, its bowl, and the ropes that carry the basket
    px.line(18, 56, 17, 65, 'e').line(29, 56, 30, 65, 'c');
    px.rect(21, 62, 6, 2, 't').rect(21, 62, 3, 1, 'u').rect(22, 64, 4, 1, 'b');
    px.stamp(21, fly ? 54 : 56, (fly ? [['..xx..', '..Xx..', '.xXXx.', '.xXXv.', 'uxXXvu', 'uvXXvu', '.uvvu.'], ['...x..', '.xXx..', '.xXXx.', 'uxXXv.', 'uxXXvu', 'uvXXvu', '.uvvu.']] : [['......', '..xx..', '.vXx..', '.vXXv.', '.uXvu.'], ['......', '..x...', '..Xxv.', '.vXXv.', '.uvXu.']])[f]);
    each(px, 16, 65, 31, 76, function (x, y) {
      var w = (x + (y >> 1) * 2) % 4;                      // wicker
      if (y < 67) return y === 65 ? (x < 26 ? 'E' : 'e') : x < 26 ? 'd' : 'c';
      if (x < 17 || x > 30 || y === 76 && (x < 18 || x > 29)) return null;
      if (y > 74) return x < 27 ? 'c' : 'b';
      return x > 27 ? (w < 2 ? 'c' : 'b') : w < 2 ? (x < 19 ? 'E' : 'e') : y & 1 ? 'c' : 'd';
    });
    if (o.season === 3 && !fly) px.snow(2);
    px.outline();
    if (!fly) px.line(17, 58, 5, 74, 'b').line(30, 58, 42, 74, 'b').set(4, 73, 'E').set(43, 73, 'E');     // thin ropes, so after the outline
  } });
})();
