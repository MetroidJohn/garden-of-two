/* Garden of Two — what the panels are made of: walnut rails with old brass at the corners around a field of slate, wooden keys one can press, leather bookmarks,
   a ribbon, tubes of glass, paper, cloth. js/90-ui.js calls G._.uiArt.dress() once, and from then on css/style.css knows every frame as var(--b-name).

   A frame is a small picture of palette letters. The browser cuts it in nine and lays it around a box of any size; every pixel of it is two pixels large on the screen (SCALE), in all frames alike.
   Light comes from the top left, as everywhere: a rail that stands out is lit above and on its left, a field that lies deeper has the shadow of its rails there.
   Beside the letters of the paint box there are four for what one sees through: ~ the shadow on the world behind, ! a deeper one, + light on glass, * more of it. */
(function () {
  'use strict';
  const SCALE = 2, THIN = { '~': [27, 19, 40, 92], '!': [27, 19, 40, 150], '+': [255, 251, 239, 84], '*': [255, 251, 239, 150] };
  const px = (w, h) => new G.Px(w, h), each = (p, fn) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = fn(x, y); if (c) p.d[y * p.w + x] = c; } return p; };
  function color(c) { return THIN[c] || G.rgb(c).concat(255); }

  /* ================================================================ the parts of a frame */

  /* Four rails around a field. lit: the tones of the upper and the left rail from the outside in, dim: those of the other two. r: how much of the corners is cut off. */
  function rails(w, h, lit, dim, field, r) {
    r = r === undefined ? 3 : r;
    return each(px(w, h), (x, y) => {
      const a = Math.min(x, w - 1 - x), b = Math.min(y, h - 1 - y), m = Math.min(a, b), top = b <= a; if (a + b < r) return '.'; if (a + b === r) return lit[0];
      return m >= lit.length ? field : (top ? y < h / 2 : x < w / 2) ? lit[m] : dim[m];
    });
  }
  /* The shadow the rails throw on the field, along its upper and left edge, n deep; and a line of light where the field ends on the other side. */
  function sunk(p, t, n, dark, light) {
    const w = p.w, h = p.h;
    for (let i = 0; i < n; i++) p.rect(t, t + i, w - 2 * t, 1, dark).rect(t + i, t, 1, h - 2 * t, dark);
    return light ? p.rect(t + n, h - 1 - t, w - 2 * t - n, 1, light).rect(w - 1 - t, t + n, 1, h - 2 * t - n, light) : p;
  }
  /* Metal, wood or leather in any shape: inside(x, y) says where. tones: glint, light, plain, shade, dark. Lit on every edge that looks to the upper left, dark on the others, with a line of ink around it. */
  function plate(p, inside, tones, line) {
    const at = [], has = (x, y) => x >= 0 && y >= 0 && x < p.w && y < p.h && inside(x, y);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      if (!has(x, y)) { if (line && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) at.push([x, y, line]); continue; }
      const up = !has(x, y - 1), left = !has(x - 1, y), down = !has(x, y + 1), right = !has(x + 1, y);
      at.push([x, y, up && left ? tones[0] : up || left ? (down || right ? tones[2] : tones[1]) : down || right ? tones[4] : !has(x, y + 2) || !has(x + 2, y) ? tones[3] : tones[2]]);
    }
    at.forEach(q => p.set(q[0], q[1], q[2])); return p;
  }
  function rivet(p, x, y, t) { t = t || 'Xxc'; return p.set(x, y, t[0]).set(x + 1, y, t[1]).set(x, y + 1, t[1]).set(x + 1, y + 1, t[2]).set(x + 2, y + 1, t[2]).set(x + 1, y + 2, t[2]); }
  /* Brass at all four corners, as on an old book or a chest: a plate of `size`, `thick` along the edges and growing toward the corner. It has seen many hands: dull, with one shine across it. */
  const BRASS = 'Xxdcb';
  function corners(p, size, thick, r, nails, tones) {
    const w = p.w, h = p.h, t = tones || BRASS, near = (x, y) => [Math.min(x, w - 1 - x), Math.min(y, h - 1 - y)], on = (x, y) => { const [a, b] = near(x, y); return a > 0 && b > 0 && a < size && b < size && a + b > r && Math.hypot(size - a, size - b) > size - thick; };
    plate(p, on, t, 'k');
    each(p, (x, y) => { const k = (x - y + w * 4) % 17; return on(x, y) && p.get(x, y) === t[2] && (k === 3 || k === 4 || k === 6) ? tones ? t[1] : 'e' : null; });
    each(p, (x, y) => { const [a, b] = near(x, y); return a + b < r ? '.' : a + b === r || !a || !b ? 'k' : null; });
    (nails || []).forEach(([a, b]) => { [[a, b], [w - 2 - a, b], [a, h - 2 - b], [w - 2 - a, h - 2 - b]].forEach(q => rivet(p, q[0], q[1], t[0] + t[1] + t[4])); });
    return p;
  }
  /* What a box throws on the world behind it: the same shape once more, a little lower and to the right, wherever nothing else is. */
  function shadow(p, n) {
    const q = px(p.w + n, p.h + n); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x] !== '.') q.d[(y + n) * q.w + x + n] = '~';
    return q.blit(p, 0, 0);
  }
  /* cut: how much of the picture belongs to the corners, [top, right, bottom, left]; out: how much of it lies outside of the box. */
  function frame(p, cut, o) { o = o || {}; const c = typeof cut === 'number' ? [cut, cut, cut, cut] : cut, n = o.shadow || 0; return Object.assign({ px: n ? shadow(p, n) : p, cut: n ? [c[0], c[1] + n, c[2] + n, c[3]] : c, out: n ? [0, n, n, 0] : null }, o); }

  /* ================================================================ the frames */

  const DYE = {                                                                            // the leather of the bookmarks and the cloth of the ribbons: light, plain, shade, dark
    inventions: 'onml', people: 'srqp', town: 'ihgf', factions: 'BAzy', stores: 'JtWV', story: 'edcb'
  };

  /* A key: a block with a lit rim on its face, and below the face its front, as deep as it can be pressed. down: how far it is pressed. t: rim above, rim left, face, rim right and below, front, front below. */
  function key(t, down, w, h) {
    w = w || 18; h = h || 20; down = down || 0; const p = rails(w, h, 'kk', 'kk', 'k', 2), deep = 3 - down, y0 = 1 + down, y1 = h - 2 - deep;
    for (let y = y0; y <= y1; y++) for (let x = 1; x < w - 1; x++) { const a = Math.min(x - 1, w - 2 - x), b = Math.min(y - y0, y1 - y); if (a + b < 1) continue; p.set(x, y, y === y0 ? t[0] : y === y1 ? t[3] : x === 1 ? t[1] : x === w - 2 ? t[3] : y === y0 + 1 && t[6] ? t[6] : t[2]); }
    p.set(1, y0 + 1, t[0]).set(1, y1 - 1, t[1]); for (let y = y1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if (p.get(x, y) !== 'k' || (y === h - 2 && (x === 1 || x === w - 2))) continue; p.set(x, y, y === h - 2 ? t[5] : t[4]); }
    return p;
  }
  /* A tongue of leather that sticks out of the book, with a seam. The lower end goes behind the rail of the panel, or, for the open page, over it, and ends there. */
  function bookmark(face, edge, seam, line, over) {
    const h = 26, p = px(24, h); plate(p, (x, y) => x > 0 && x < 23 && y > 0 && y < (over ? h - 1 : h + 1) && Math.min(x - 1, 22 - x) + y > 4 && (!over || Math.min(x - 1, 22 - x) + h - 2 - y > 1), [edge, edge, face, face, line], 'k');
    for (let i = 8; i < 16; i++) if (i % 4 < 2) { p.set(i, 4, seam); if (over) p.set(i, h - 5, seam); } for (let j = 8; j < h - (over ? 6 : 0); j++) if (j % 4 < 2) p.set(4, j, seam).set(19, j, seam); return p.set(5, 5, seam).set(6, 4, seam).set(18, 5, seam).set(17, 4, seam).set(4, 6, seam).set(19, 6, seam);
  }
  /* Cloth with a cut end on the right, and on the left the part that goes around the rail. 11 pixels of it belong to the left end, 9 to the right one. */
  function ribbon(t) {
    const w = 40, h = 21, p = px(w, h), end = y => w - 2 - Math.max(0, 5 - Math.abs(y - 8));
    p.poly([[0, 6], [9, 6], [9, 19], [0, 19], [4, 12.5]], 'k'); p.poly([[2, 7], [9, 7], [9, 18], [2, 18], [6, 12.5]], t[3]).rect(2, 7, 7, 1, t[2]); p.rect(9, 6, w, 15, '.');
    for (let y = 0; y < 17; y++) for (let x = 5; x <= end(y) + 1; x++) p.set(x, y, y === 0 || y === 16 || x === 5 || x === end(y) + 1 ? 'k' : y === 1 ? t[0] : y === 3 ? t[1] : y === 2 && x > 6 ? t[2] : x === 6 ? t[1] : y === 13 ? t[1] : y > 13 ? t[3] : t[2]);
    p.rect(5, 17, 4, 1, 'k'); return p;
  }
  /* Something thin with a lit upper left edge, or, the other way around, a place that lies deeper. */
  function slab(w, h, face, light, dark, line, r) { return rails(w, h, line + light + face, line + dark + face, face, r === undefined ? 2 : r); }
  /* A cloud: soft bumps around a field, two sizes in turn, white above and cool below. The corners are 13, two bumps of the edge are 22. */
  function cloud() {
    const w = 48, h = 48, m = px(w, h), p = px(w, h), l = [[8, 7.2], [18.5, 5.6], [29.5, 7.2], [39.5, 7.2]]; m.rect(8, 8, w - 16, h - 16, 'w');
    l.forEach(([a, r]) => { m.disc(a, r + 0.8, r, 'w').disc(a, h - 1.8 - r, r, 'w').disc(r + 0.8, a, r, 'w').disc(w - 1.8 - r, a, r, 'w'); });
    const on = (x, y) => m.get(x, y) !== '.'; return each(p, (x, y) => !on(x, y) ? (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1) ? 'k' : null) : !on(x, y + 1) || !on(x + 1, y) ? '2' : !on(x, y + 2) || !on(x + 2, y) || !on(x + 1, y + 1) ? '1' : 'w');
  }
  /* A page of an album: dark card, bound with a cord on the left, and on the right and below the edges of the pages that come after it. */
  function album() {
    const w = 40, h = 40, p = rails(w, h, 'k', 'k', 'a', 2); p.rect(w - 4, 3, 3, h - 5, 'k').rect(3, h - 4, w - 5, 3, 'k'); for (let y = 3; y < h - 4; y++) p.set(w - 4, y, 'Z').set(w - 2, y, 'Y'); for (let x = 3; x < w - 4; x++) p.set(x, h - 4, 'Z').set(x, h - 2, 'Y'); p.set(w - 3, h - 4, 'Z').set(w - 3, h - 3, 'k').set(w - 2, h - 3, 'Y').set(w - 2, h - 2, '.').set(w - 1, h - 2, '.').set(w - 2, h - 1, '.').set(w - 1, h - 1, '.').set(w - 3, h - 2, 'k');
    p.rect(1, 2, 7, h - 6, 'b').rect(1, 1, 7, 1, 'c').rect(1, 2, 1, h - 6, 'c').rect(7, 1, 1, h - 5, '@').rect(8, 1, 1, h - 5, 'k').set(1, 1, 'k'); for (let y = 12; y < 28; y += 8) p.rect(3, y, 3, 5, 'k').rect(3, y + 1, 3, 1, 'E').rect(3, y + 2, 3, 1, 'e').rect(3, y + 3, 3, 1, 'd'); return p.rect(9, 1, w - 13, 1, 'b');
  }
  /* A photograph: a white rim around a gray sky. The corners it sits in lie over it (mounts). */
  /* A meadow under a sky, for whatever stands in it: only the sky is stretched, the grass at its lower edge stays as it is. season as everywhere, 4: open water. */
  function view(season) {
    const w = 64, h = 60, p = px(w, h), t = [['j', 'L', 'G', 'M'], ['j', 'G', 'M', 'N'], ['E', 'e', 'd', 'c'], ['w', '1', '2', '3'], ['O', 'o', 'n', 'm']][season], hash = G.hash;
    for (let y = 0; y < h; y++) p.rect(0, y, w, 1, season === 3 ? (y < 16 ? '2' : '1') : y < 14 ? 'n' : y < 32 ? 'o' : 'O');
    if (season < 4) for (let x = 0; x < w; x++) { const y = 31 - Math.round(2.4 * Math.sin(x / w * Math.PI * 4) + 1.2 * Math.sin(x / w * Math.PI * 10)); p.rect(x, y, 1, 20, season === 3 ? '3' : season === 2 ? 'R' : 'N').set(x, y, season === 3 ? 'w' : season === 2 ? 'P' : 'M'); }
    p.rect(0, 40, w, 20, t[2]); for (let x = 0; x < w; x++) { const a = hash(x >> 1, 1, 21); p.set(x, 40, t[0]).set(x, 41, t[1]); if (a < 0.4) p.set(x, 39, t[0]); } for (let i = 0; i < 46; i++) { const x = Math.floor(hash(i, 2, 21) * w), y = 43 + Math.floor(hash(i, 3, 21) * 16), n = 2 + Math.floor(hash(i, 4, 21) * 5); for (let k = 0; k < n; k++) p.set((x + k) % w, y, hash(i, 5, 21) < 0.5 ? t[1] : t[3]); }
    if (season < 2) for (let i = 0; i < 9; i++) { const x = Math.floor(hash(i, 6, 21) * w), y = 44 + Math.floor(hash(i, 7, 21) * 13); p.set(x, y, 'wCxr'[i % 4]).set(x, y + 1, 'h'); } return p;
  }
  function photo() { const p = rails(24, 24, 'kwU', 'k2Y', '4', 1); return p.rect(3, 3, 18, 18, '4').rect(3, 3, 18, 1, '5').rect(3, 3, 1, 18, '5'); }
  function mounts() { const p = px(24, 24); return each(p, (x, y) => { const a = Math.min(x, 23 - x), b = Math.min(y, 23 - y), d = a + b; return d > 9 ? null : d === 9 || !a || !b ? 'k' : (a === 1 || b === 1) && (y < 12 ? b === 1 : a === 1 && x < 12) ? '4' : d === 8 ? '5' : 'I'; }); }

  /* A board with a point, as they stand at a fork in the road, 18 high. */
  function sign(t) {
    const w = 64, h = 18, p = px(w, h), end = y => w - 2 - Math.max(0, Math.abs(y - 8.5) - 0.5); plate(p, (x, y) => y > 0 && y < 17 && x > 0 && x <= end(y) && !(x === 1 && (y === 1 || y === 16)), t, 'k');
    [[9, 4, 13], [30, 5, 9], [16, 13, 17], [41, 12, 8], [34, 13, 5], [44, 4, 5]].forEach(q => { for (let i = 0; i < q[2]; i++) if (p.get(q[0] + i, q[1]) === t[2]) p.set(q[0] + i, q[1], t[3]); }); return rivet(rivet(p, 3, 3, '324'), 3, 12, '324');
  }

  function frames() {
    const F = {}, S = 'I';                                                                 // S: slate
    /* The housing. Nine deep: line, lit edge, wood, a groove, a thin bead, line. */
    let p = rails(70, 70, 'kdcbbacak', 'kaabbcabk', S, 4); sunk(p, 9, 2, 'k', '5');
    [19, 35].forEach((q, i) => { [[q + 8, 3, 0], [q + 8, 65, 0], [3, q + 8, 1], [65, q + 8, 1]].forEach(([x, y, up]) => { if (i) { for (let k = -3; k < 3; k++) p.set(up ? x + 1 : x + k, up ? y + k : y + 1, 'a'); return; } p.set(x, y - 1, 'a').set(x - 1, y, 'a').set(x, y, 'a').set(x + 1, y, 'c').set(x, y + 1, 'c'); }); });      // carved: a nail's head, a line of the grain
    F.panel = frame(corners(p, 16, 8, 4, [[4, 4], [12, 3], [3, 12]]), 19, { shadow: 4, show: [110, 80], repeat: 'repeat' });
    /* The same, narrower, for whatever is small: the clock, notices, ideas. */
    p = rails(30, 30, 'kdbak', 'kabck', S, 3); sunk(p, 5, 1, 'k', '5');
    F.plate = frame(corners(p, 9, 5, 3, [[3, 3]]), 11, { shadow: 3, show: [90, 30], stretch: true });
    /* Keys. */
    const K = (n, p) => { F[n] = frame(p, [6, 5, 8, 5], { show: [36, 28], stretch: true }); };
    K('key', key('dcba@a')); K('keylit', key('xecb@ac')); K('keypress', key('cbba@a', 2)); K('keyon', key('Sssrqps', 2)); K('chosen', key('wUUYZTw', 2)); K('main', key('XxvutVx')); K('mainlit', key('wXxvtVX')); K('mainpress', key('xvvutV', 2));
    K('stone', key('435IkI')); K('stonelit', key('x34I5I'));
    /* Bookmarks and ribbons, each in its own dye: one behind the rail, one under the pointer, the open one over the rail, and two that hang by themselves while the panel is shut. */
    Object.keys(DYE).forEach(k => { const t = DYE[k], B = (n, p, low) => { F[n + '-' + k] = frame(p, [8, 8, low, 8], { show: [44, 34], repeat: 'repeat' }); }; B('tab', bookmark(t[3], t[2], t[2], 'k'), 2); B('tablit', bookmark(t[2], t[1], t[1], t[3]), 2); B('tabon', bookmark(t[2], t[0], t[1], t[3], true), 6); B('patch', bookmark(t[3], t[2], t[2], 'k', true), 6); B('patchlit', bookmark(t[2], t[1], t[1], t[3], true), 6); F['ribbon-' + k] = frame(ribbon(t), [21, 9, 0, 11], { show: [80, 21], stretch: true }); });
    /* Places that lie deeper: for pictures of things, for writing, for a recipe. */
    p = rails(20, 20, 'k5', 'k5', 'K', 2); F.slot = frame(sunk(slab(20, 20, '5', 'I', '4', 'k'), 2, 1, 'I', '4'), 5, { show: [33, 33], stretch: true });
    F.slotlit = frame(sunk(slab(20, 20, '5', 'I', '4', 'v'), 2, 1, 'I', '4'), 5, { show: [33, 33], stretch: true });
    F.well = frame(sunk(slab(16, 16, 'k', 'k', '5', 'k', 1), 1, 1, 'k', null), 4, { show: [60, 20], stretch: true });
    F.tag = frame(slab(14, 14, '5', '4', 'I', 'k'), 4, { show: [50, 16], stretch: true }); F.taglit = frame(slab(14, 14, '4', '3', '5', 'k'), 4, { show: [50, 16], stretch: true });
    /* What is written, said, thought. */
    p = slab(20, 20, 'U', 'w', 'Y', 'k', 3); p.rect(3, 17, 14, 1, 'Y').rect(17, 3, 1, 14, 'Y'); F.paper = frame(p, 6, { show: [70, 24], stretch: true });
    /* a sheet that has been rolled up and lies in the open: older paper, a torn edge below, a nail in each upper corner */
    p = rails(40, 40, 'kEY', 'kPQ', 'Y', 2); for (let x = 2; x < 38; x++) { const n = G.hash(x >> 1, 4, 9) < 0.34 ? 1 : 0; if (n) p.set(x, 39, '.').set(x, 38, 'k').set(x, 37, 'P'); } p.rect(3, 3, 34, 1, 'E'); [[4, 4], [33, 4]].forEach(q => rivet(p, q[0], q[1], '324').set(q[0] + 2, q[1] + 3, 'Q')); F.sheet = frame(p, [10, 10, 5, 10], { show: [100, 60], repeat: 'repeat' });
    F.cloud = frame(cloud(), 13, { show: [92, 34], repeat: 'round' });
    F.album = frame(album(), [12, 5, 12, 9], { show: [100, 60], repeat: 'repeat' }); F.photo = frame(photo(), 4, { show: [54, 54], stretch: true }); F.mounts = frame(mounts(), 10, { show: [54, 54], stretch: true });
    p = slab(20, 20, 'y', 'z', 'K', 'k', 3); F.night = frame(p, 6, { show: [70, 30], stretch: true });
    /* A tube of glass with brass at both ends: it lies over whatever is in it. */
    p = px(14, 7).rect(0, 0, 14, 7, 'k').rect(3, 1, 8, 5, '.').rect(3, 1, 8, 1, '*').rect(3, 5, 8, 1, '~').stamp(0, 0, ['.k', 'kX', 'kx', 'kd', 'kd', 'kc', '.k']).stamp(12, 0, ['k.', 'xk', 'dk', 'dk', 'dk', 'bk', 'k.']); p.set(0, 0, '.').set(0, 6, '.').set(13, 0, '.').set(13, 6, '.'); F.tube = frame(p, [3, 3, 3, 3], { show: [60, 7], stretch: true });
    /* A window with a carved frame: for the sky, for a face, for something new. Only the frame is seen, the picture lies over its middle. */
    p = rails(24, 24, 'kdbk', 'kack', 'k', 2); F.window = frame(corners(p, 5, 4, 2), 7, { show: [50, 34], stretch: true });
    p = p.clone(); p.rect(4, 4, 16, 16, 'o').rect(4, 4, 16, 3, 'n').rect(4, 17, 16, 3, 'O'); F.windowsky = frame(p, 7, { show: [50, 40], stretch: true });
    p = rails(30, 30, 'kxvtk', 'kVtxk', S, 3); sunk(p, 5, 1, 'k', '5'); F.goldplate = frame(corners(p, 9, 5, 3, [[3, 3]], 'wXxvt'), 11, { shadow: 3, show: [90, 30], stretch: true });
    p = sunk(slab(24, 16, 'k', 'k', '5', 'k', 1), 1, 1, 'k', null).stamp(14, 6, ['ddddddd', '.ddddd.', '..ddd..', '...d...']); F.pick = frame(p, [6, 12, 6, 4], { show: [60, 20], stretch: true });
    p = slab(20, 20, 'w', 'w', '2', 'k', 3); p.rect(3, 17, 14, 1, '1').rect(17, 3, 1, 14, '1'); F.said = frame(p, 6, { show: [70, 18], stretch: true });
    F.nighttag = frame(slab(14, 14, 'z', 'A', 'y', 'k'), 4, { show: [50, 16], stretch: true }); F.nighttaglit = frame(slab(14, 14, 'z', 'B', 'A', 'k'), 4, { show: [50, 16], stretch: true });
    F.groove = frame(px(14, 4).rect(0, 1, 14, 1, 'k').rect(0, 2, 14, 1, '5').stamp(0, 0, ['.xd.', 'xdck', 'dcbk', '.bk.']).stamp(10, 0, ['.xd.', 'xdck', 'dcbk', '.bk.']), [4, 4, 0, 4], { show: [60, 4], stretch: true });
    /* Gilded, for what nobody has ever made before: a red stone in every corner. */
    p = rails(54, 54, 'kXxvtaxtk', 'kVtvxaVtk', S, 4); sunk(p, 9, 2, 'k', '5'); corners(p, 16, 8, 4, null, 'wXxvt');
    [[5, 5], [47, 5], [5, 47], [47, 47]].forEach(([x, y]) => p.rect(x - 1, y - 1, 4, 4, 't').rect(x - 1, y - 1, 4, 1, 'V').stamp(x, y, ['Sr', 'rq'])); [[13, 3], [3, 13]].forEach(([a, b]) => [[a, b], [52 - a, b], [a, 52 - b], [52 - a, 52 - b]].forEach(q => p.set(q[0], q[1], 'w').set(q[0] + 1, q[1] + 1, 't'))); F.gilt = frame(p, 19, { shadow: 5, show: [120, 70], stretch: true });
    F.sign = frame(sign('edcba'), [18, 11, 0, 8], { show: [90, 18], repeat: 'repeat' }); F.signlit = frame(sign('XEdcb'), [18, 11, 0, 8], { show: [90, 18], repeat: 'repeat' });
    /* Pictures without a middle: they are not cut, only laid. */
    const O = (n, p) => { F[n] = { px: p }; };
    p = plate(px(48, 28), (x, y) => x > 0 && x < 47 && y > 0 && y < 27 && !((x === 1 || x === 46) && (y === 1 || y === 26)), 'edcba', 'k'); [[10, 5, 15], [29, 7, 8], [14, 13, 10], [30, 15, 9], [11, 20, 18], [34, 22, 5], [26, 11, 6]].forEach(q => p.rect(q[0], q[1], q[2], 1, 'b')); [[3, 3], [3, 21], [42, 3], [42, 21]].forEach(q => rivet(p, q[0], q[1], '324')); F.plank = frame(p, [28, 9, 0, 9], { show: [110, 28], repeat: 'repeat' });
    p = p.clone(); p.d = p.d.map(c => ({ e: 'E', d: 'e', c: 'd', b: 'c', a: 'b' })[c] || c); F.planklit = frame(p, [28, 9, 0, 9], { show: [110, 28], repeat: 'repeat' });
    O('tail', px(7, 7).stamp(0, 0, ['.......', '...kkww', '.kkwwww', 'kwwwwww', '.kk1111', '...kk11', '.......']));
    p = px(26, 48); for (let y = 0; y < 48; y++) { const x = 21 - (y >> 1); if (x > -6) p.rect(x, y, 5, 1, '+').rect(x + 1, y, 3, 1, '*').rect(x - 4, y, 2, 1, '+'); } O('gleam', p);
    /* thinking: two puffs that lead from a head to its cloud */
    O('puffs', px(17, 9).stamp(1, 1, ['.ww.', 'wwww', '.w1.']).stamp(8, 2, ['..www..', '.wwwww.', 'wwwwww1', '.wwww1.', '..112..']).contour());
    O('puffsup', px(11, 14).stamp(6, 1, ['.ww.', 'wwww', '.w1.']).stamp(2, 6, ['..www..', '.wwwww.', 'wwwwww1', '.wwww1.', '..112..']).contour());
    /* the edge of a page that is being turned: paper that bends, and the shadow under it */
    p = px(22, 8); ['a', '@', 'T', 'P', 'Q', 'E', 'U', 'w', 'w', 'U', 'E', 'Y', 'Z', 'k', '!', '!', '!', '~', '~', '~', '~', '~'].forEach((c, x) => p.rect(x, 0, 1, 8, c)); O('curl', p);
    /* velvet in folds, a hem of gold along it, and the swag above */
    const fold = 'pqrsrrqqpqrrsrqqppqrsrrqpqrrsrqpqqrsrqp'; p = px(40, 8); each(p, (x, y) => fold[(x + (y > 3 && x % 7 === 3 ? 1 : 0)) % fold.length]).rect(38, 0, 2, 8, 'v').rect(39, 0, 1, 8, 't').rect(38, 0, 1, 4, 'x'); O('drape', p);
    p = px(24, 14); each(p, (x, y) => { const d = Math.abs(x - 11.5), low = 11 - Math.round(d * d / 22); return y > low + 1 ? null : y === low + 1 ? 'k' : y === low ? 't' : y === low - 1 ? (x % 3 ? 'v' : 'x') : y === 0 ? 'x' : y === 1 ? 't' : (Math.floor(d / 2.2 + y / 3) % 3 === 0 ? 'q' : y > low - 4 ? 'q' : Math.floor(d / 2.2 + y / 3) % 3 === 1 ? 'r' : y < 4 ? 'q' : 's'); }); O('swag', p);
    [0, 1, 2, 3, 4].forEach(k => { F['view' + k] = frame(view(k), [2, 0, 30, 0], { show: [150, 90], repeat: 'repeat stretch' }); }); O('drift', px(40, 10).stamp(2, 1, CLOUDS[3]).stamp(24, 4, CLOUDS[0]));
    O('chain', px(5, 9).stamp(0, 0, ['.kkk.', 'k212k', 'k2k3k', 'k333k', '.k2k.', 'k212k', 'k2k3k', 'k333k', '.kkk.']));
    O('stud', px(5, 5).stamp(0, 0, ['..x..', '.xdc.', 'xddcb', '.dcb.', '..b..']));
    /* the board of a shelf: its upper side, its front with the grain in it, and what it throws on the wall */
    p = px(32, 10); ['b', 'c', 'e', 'd', 'c', 'c', 'b', 'k', '!', '~'].forEach((c, y) => p.rect(0, y, 32, 1, c)); [[2, 1, 5], [14, 1, 8], [27, 1, 4], [5, 4, 7], [19, 5, 6], [28, 4, 4], [11, 5, 3]].forEach(q => p.rect(q[0], q[1], q[2], 1, 'b')); [[8, 3, 4], [22, 3, 3]].forEach(q => p.rect(q[0], q[1], q[2], 1, 'c')); O('board', p);
    O('foot', px(28, 2).rect(4, 0, 20, 1, '~').rect(1, 1, 26, 1, '~').rect(5, 1, 18, 1, '!'));
    const slot = (a, b, c) => { const q = px(24, 14); plate(q, (x, y) => x > 0 && x < 23 && y > 2 && y < 12 && Math.min(x - 1, 22 - x) + Math.min(y - 3, 11 - y) > 1, [b, b, a, a, c], 'k'); return q; }; O('slotoff', slot('k', 'k', '5')); O('sloton', slot('h', 'g', 'i'));
    O('knob', plate(px(12, 14), (x, y) => x > 0 && x < 11 && y > 0 && y < 13 && Math.min(x - 1, 10 - x) + Math.min(y - 1, 12 - y) > 1, 'XxedC'.replace('C', 'c'), 'k').rect(4, 4, 1, 6, 'c').rect(7, 4, 1, 6, 'c').rect(5, 4, 1, 6, 'X').rect(8, 4, 1, 6, 'x'));
    O('mark', plate(px(7, 11), (x, y) => x > 0 && x < 6 && y > 0 && y < 10 && !((x === 1 || x === 5) && (y === 1 || y === 9)), 'XxedC'.replace('C', 'c'), 'k').rect(3, 3, 1, 5, 'c'));
    /* a handle of brass that slides in its groove, for long lists */
    F.thumb = frame(plate(px(6, 14), (x, y) => x > 0 && x < 5 && y > 0 && y < 13 && !((x === 1 || x === 4) && (y === 1 || y === 12)), 'Xxdcb', 'k').rect(2, 5, 2, 1, 'b').rect(2, 7, 2, 1, 'b'), [9, 2, 4, 2], { show: [6, 24], stretch: true });
    O('glint', px(9, 9).stamp(0, 0, ['....X....', '....w....', '...XwX...', '..XwwwX..', 'XwwwwwwwX', '..XwwwX..', '...XwX...', '....w....', '....X....'])); O('love', px(7, 6).stamp(0, 0, ['.CC.CC.', 'CwCCCCq', 'CCCCCCq', '.CCCCq.', '..CCq..', '...q...']));
    O('rail', px(32, 3).rect(0, 0, 32, 1, 'k').rect(0, 1, 32, 1, 'd').rect(0, 2, 32, 1, 'b'));
    return F;
  }

  /* ================================================================ the sky of the hour, for the clock */

  /* The sun and the moon ride on a wheel behind the hills, half a turn by day and half a turn by night, and the colors of the sky ride along: whatever is far from the sun is dark already.
     It only ever turns and never blinks, so it stays calm even when a day lasts a second and a half. From the top down to the horizon: */
  const SKY = { day: 'nnooO', low: 'nABSx', dusk: 'lyzAS', night: 'kllmm' };
  /* What stands on the hill: the village as far as it has come. ? is a window, lit when it is dark. */
  const HOMES = {
    tent: ['...b...', '..eeb..', '..edcb.', '.eekdcb', '.edkkdc'], hut: ['....E....', '...eed...', '..eeddc..', '.eedddcc.', 'eedddcccb', '..UUkkY..', '..UUkkY..'], kiln: ['..tt.', '.tJtV', '.ttVV', 'tJtVV', 'tkkVV', 'tuuVV'],
    house: ['.....44..', '..r..45..', '.srqq5...', 'ssrrqqpp.', 'srrrqqqpp', '.UUUYYY..', '.U?UYbY..', '.UUUYbY..'], hall: ['....x....', '....r....', '...srq...', '...srq...', '..ssrqq..', '..UUUYY..', '..U?UYY..', '..UUU?Y..', 'srqUUYYqp', 'UUUUUYYYY', 'U?U?UY?YY', 'UUUUbbYYY'],
    mill: ['.ddc.', '.dcc.', '.UUY.', '.U?Y.', '.UUY.', 'UUUYY', 'UUbYY', 'UUbYY'], works: ['.....WV..', '.....WV..', '.....WV..', '.....WV..', '5.5.5WV..', '4543544VV', 'tJtttttVV', 't?t?t?tVV', 'tttttttVV'],
    tower: ['...s...', '...2...', '...2...', '.23334.', '.2?3?4.', '.23334.', '.2?3?4.', '.23334.', '.2?3?4.', '.23334.', '.2?3?4.', '.23334.', '.2?3?4.', '.23334.'], block: ['122334', '1?2?34', '122334', '1?2?34', '122334', '1?2?34', '122334', '1?2?34']
  };
  const TOWN = [[], [['tent', 9]], [['hut', 7], ['tent', 18]], [['hut', 5], ['kiln', 15], ['hut', 21]], [['hut', 3], ['house', 12], ['hut', 22]], [['house', 3], ['hall', 12], ['house', 22]], [['house', 2], ['hall', 10], ['house', 20], ['mill', 31]], [['house', 1], ['works', 10], ['hall', 19], ['house', 28]], [['block', 2], ['tower', 8], ['works', 15], ['tower', 23], ['house', 29]]];
  const TREE = [['i', 'fghij', 'C'], ['h', 'fghij', ''], ['u', 'VWtuv', 'x'], null], lands = new Map();
  const hill = (x, W, H) => W < 40 ? H - 4 - Math.round(1.2 * Math.sin((x + 9) / W * 5.4)) : H - 6 - Math.round(2.2 * Math.sin((x + 9) / W * 5.4) + 0.6 * Math.sin(x / 2.3)), dimmed = c => { const S = G._.brush.SHADE; return S[c] || c; };
  /* Everything that does not move: far mountains, the hill, the old tree, the houses. Drawn once for every season, age and light. */
  function land(W, H, season, dark, age, tree) {
    const key = [W, H, season, dark, age, tree].join(); let p = lands.get(key); if (p) return p; if (lands.size > 40) lands.clear(); p = px(W, H); const small = W < 40, hash = G.hash;
    for (let x = 0; x < W; x++) { const y = small ? H - 7 - Math.round(2.6 * Math.abs(Math.sin(x / 6 + 1))) : H - 11 - Math.round(3.4 * Math.abs(Math.sin(x / 7.5 + 1)) + 1.6 * Math.abs(Math.sin(x / 3.1))); p.rect(x, y, 1, H - y, dark ? '5' : '3'); if (!dark) p.set(x, y, '1').set(x, y + 1, (x * 5) % 3 ? '2' : '1'); else p.set(x, y, '4'); }
    const g = season === 3 ? 'w12' : season === 2 ? 'edc' : season ? 'jGM' : 'jLG'; for (let x = 0; x < W; x++) { const y = hill(x, W, H); p.rect(x, y, 1, H - y, g[1]).set(x, y, g[0]); if (hash(x, 1, 7) < 0.5) p.set(x, y + 2 + Math.floor(hash(x, 2, 7) * 3), g[2]); if (y + 4 < H) p.rect(x, y + 4 + (x % 5 === 0 ? 1 : 0), 1, H, g[2]); }
    if (season === 0) for (let i = 0; i < W / 7; i++) { const x = Math.floor(hash(i, 3, 7) * W); p.set(x, hill(x, W, H) + 1 + i % 3, 'CwxB'[i % 4]); }
    const l = small ? (TOWN[age] || []).slice(0, 1).map(q => [q[0], 3]) : TOWN[Math.min(age, TOWN.length - 1)] || []; l.forEach(([k, x]) => { const r = HOMES[k], w = r[0].length, y = Math.max(...Array.from({ length: w }, (_, i) => hill(x + i, W, H))) + 1; p.stamp(x, y - r.length, r); if (season === 3) for (let i = 0; i < w; i++) for (let j = 0; j < r.length; j++) if (r[j][i] !== '.') { if ('UY?kbx'.indexOf(r[j][i]) < 0) p.set(x + i, y - r.length + j, 'w'); break; } });
    if (!age && !small) [[W - 24, 'r'], [W - 21, 'm']].forEach(([x, c]) => { const y = hill(x, W, H); p.rect(x, y - 2, 2, 2, c).rect(x, y - 4, 2, 2, '7').rect(x, y - 5, 2, 1, 'a').set(x, y, 'a').set(x + 1, y, 'a'); });
    if (tree) { const tx = W - (small ? 7 : 11), ty = hill(tx, W, H), t = TREE[season]; if (small) { p.rect(tx, ty - 3, 2, 4, 'b').rect(tx, ty - 3, 1, 4, 'c'); if (t) p.leaves([[tx + 0.5, ty - 5, 4, 3, 0]], 5, t[1]); else [[-1, -4], [-2, -5], [2, -4], [3, -5], [0, -4], [1, -5], [0, -6]].forEach(q => p.set(tx + q[0], ty + q[1], 'b')); }
      else p.rect(tx, ty - 6, 2, 7, 'b').rect(tx, ty - 6, 1, 7, 'c').set(tx - 1, ty, 'b').set(tx + 2, ty, 'a').set(tx + 2, ty - 5, 'b').set(tx - 1, ty - 6, 'c');
      if (small) { /* that was all of it */ } else if (t) { p.leaves([[tx - 3, ty - 8, 3.4, 2.8, 0.05], [tx + 4, ty - 8, 3.4, 2.8, -0.08], [tx + 0.5, ty - 11, 4.4, 3.4, 0.08]], 5, t[1]); if (t[2]) for (let i = 0; i < 9; i++) { const x = tx - 5 + Math.floor(hash(i, 5, 7) * 12), y = ty - 13 + Math.floor(hash(i, 6, 7) * 7); if ('ghijWtuv'.indexOf(p.get(x, y)) >= 0) p.set(x, y, t[2]); } }
      else [[-1, -7], [-2, -8], [-3, -9], [-4, -9], [3, -7], [4, -8], [5, -9], [0, -7], [0, -8], [1, -9], [1, -10], [2, -11], [-1, -10], [-1, -11]].forEach(q => p.set(tx + q[0], ty + q[1], q[1] < -8 && q[0] % 2 ? 'w' : 'b')); }
    if (dark) p.d = p.d.map(c => c === '.' || c === '?' ? c : c === 'x' ? 'x' : dimmed(c)); p.d = p.d.map(c => c === '?' ? (dark ? 'x' : 'l') : c); lands.set(key, p); return p;
  }
  const CLOUDS = [['...www....', '.wwwwwww..', 'wwwwwwwwww', '.111111112'], ['....www......', '..wwwwwwww...', '.wwwwwwwwwww.', 'wwwwwwwwwwww1', '.11111111112.'], ['..ww...', '.wwwww.', 'www1112'], ['.....wwww......', '..wwwwwwwww....', '.wwwwwwwwwwwww.', 'wwwwwwwwwwwwwww', '1wwwwwwwwwww111', '.1111111111122.']];
  /* o: sun (its angle: PI rises on the left, 0 sets on the right), season, kind (of weather), step (a beat of 140 ms, 0 when nothing may move), age, moon (0 new, 0.5 full), swift: days fly by, and the land keeps still; red, gone (the sun stands behind the moon), comet, lights, shower */
  function sky(p, o) {
    const W = p.w, H = p.h, small = W < 40, up = Math.sin(o.sun), cx = W / 2 - 0.5, cy = H - (small ? 1 : 4), r = H - (small ? 7 : 12), wide = (W / 2 - 5) / r, at = q => [cx + r * wide * Math.cos(q), cy - r * Math.sin(q)], dark = !o.swift && up < -0.16, low = Math.abs(up) < 0.36, hash = G.hash, s = o.step, rough = /^(rain|snow|storm|blizzard|fog)$/.test(o.kind);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let far = Math.abs(Math.atan2(cy - y, (x - cx) / wide) - o.sun) % (Math.PI * 2); if (far > Math.PI) far = Math.PI * 2 - far; const b = Math.min(4, Math.floor(y / (H - 9) * 5));
      p.d[y * W + x] = SKY[far < (low ? 1.2 : 1.72) ? (low && far > 0.8 && b > 1 ? 'low' : low && b > 2 ? 'low' : 'day') : far < (low ? 1.95 : 1.9) ? 'low' : far < 2.25 ? 'dusk' : 'night'][b];
    }
    if (rough && !o.swift) p.d = p.d.map(c => ({ n: '3', o: '2', O: '1', A: '3', B: '2', S: '1', x: '1' })[c] || c);
    if (o.gone) p.d = p.d.map(c => ({ n: 'y', o: 'z', O: 's' })[c] || c);
    for (let i = 0; i < (small ? 9 : 20); i++) {                                            // the stars ride along, around the moon, and one after the other they twinkle
      const q = o.sun + Math.PI + (hash(i, 1, 5) - 0.5) * 2, k = (0.35 + hash(i, 2, 5) * 0.95) * r, x = Math.round(cx + k * wide * Math.cos(q)), y = Math.round(cy - k * Math.sin(q)); if ('klmyI'.indexOf(p.get(x, y)) < 0) continue;
      p.set(x, y, (s + i * 7) % 23 < 2 ? 'w' : i % 3 ? 'n' : 'O'); if (i % 9 === 0 && (s + i * 5) % 29 < 3) p.set(x - 1, y, 'o').set(x + 1, y, 'o').set(x, y - 1, 'o').set(x, y + 1, 'o');
    }
    if (o.lights && dark) for (let x = 0; x < W; x++) { const y = 3 + Math.round(1.6 * Math.sin(x / 5 + s / 9)), h = 5 + Math.round(2 * Math.sin(x / 3 - s / 7)); for (let j = 0; j < h; j++) if ((x + j) % 2 === 0) p.set(x, y + j, j < 2 ? 'H' : j < 4 ? 'F' : 'D'); }
    let q = at(o.sun + Math.PI);                                                           // the moon, with as much of it as there is
    if (q[1] < H) { const m = o.moon === undefined ? 0.5 : o.moon, R = small ? 3.4 : 4.4, k = Math.cos(m * Math.PI * 2); for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = x * x + y * y; if (d > R * R) continue; const half = Math.sqrt(R * R - y * y), lit = m < 0.5 ? x > half * k : x < -half * k, X = Math.round(q[0]) + x, Y = Math.round(q[1]) + y; if (lit) p.set(X, Y, o.red ? (x + y > 2 ? 'q' : 'r') : (x === 1 && y === -1) || (x === -1 && y === 1) || (x === 2 && y === 1) ? '2' : x + y > 3 ? '1' : 'w'); else if (dark) p.set(X, Y, 'I'); } }
    q = at(o.sun); if (q[1] < H + 3) {                                                      // the sun, with rays that take turns
      const X = Math.round(q[0]), Y = Math.round(q[1]), R = small ? 2.6 : 3.7, far1 = Math.round(R + 2), hot = low ? 'svx' : 'vxX', on = (s >> 2) % 2; if (!rough) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, n = (i + on) % 2 ? 2 : 1; for (let k = 0; k < n; k++) p.set(X + Math.cos(a) * (far1 + k), Y + Math.sin(a) * (far1 + k), hot[k ? 0 : 1]); }
      p.disc(X, Y, R, rough ? '1' : hot[0]).disc(X, Y, R - 1, rough ? 'w' : hot[1]).disc(X - 1, Y - 1, R - 2.2, rough ? 'w' : hot[2]); if (o.gone) p.disc(X, Y, R - 0.4, 'k');
    }
    if (o.comet) { q = [W * 0.3, 6]; for (let i = 0; i < 12; i++) p.set(q[0] + i, q[1] - i * 0.45, i < 2 ? 'w' : i < 6 ? 'O' : 'o'); p.set(q[0], q[1] + 1, 'w').set(q[0] - 1, q[1], 'w'); }
    if (dark && !rough && !o.swift) { const n = o.shower ? 12 : 90, k = s % n; if (k < 4) { const x = Math.floor(hash(Math.floor(s / n), 3, 5) * (W - 16)) + 10, y = 2 + Math.floor(hash(Math.floor(s / n), 4, 5) * 6); for (let i = 0; i < 4; i++) p.set(x - k * 2 + i, y + k - i * 0.5, i ? 'o' : 'w'); } }
    /* Clouds drift, the near ones faster than the far ones, and take on the light of the hour. */
    const many = o.kind === 'clear' ? 2 : o.kind === 'heat' ? 1 : o.kind === 'wind' ? 3 : rough ? 5 : 4, tint = rough ? { w: '2', 1: '3', 2: '4' } : dark ? { w: '4', 1: '5', 2: 'I' } : low && !o.swift ? { w: 'S', 1: 'B', 2: 'A' } : {};
    if (o.kind !== 'storm' && o.kind !== 'blizzard' && o.kind !== 'fog') for (let i = 0; i < (small ? Math.ceil(many / 2) : many); i++) { const c = CLOUDS[(i + (many > 3 ? 1 : 0) * (i % 2 ? 0 : 1)) % (small ? 3 : 4)], w = c[0].length, span = W + w + 6, x = Math.floor((hash(i, 8, 5) * span + s / (o.kind === 'wind' ? 2 : 9 + i * 4)) % span) - w, y = 1 + Math.round(hash(i, 9, 5) * (small ? 4 : 9)); c.forEach((l, j) => { for (let k = 0; k < w; k++) if (l[k] !== '.') p.set(x + k, y + j, tint[l[k]] || l[k]); }); }
    if (o.kind === 'rain' || o.kind === 'snow') for (let i = 0; i < W / 2; i++) { const wet = o.kind === 'rain', x = (i * 7 + (wet ? 0 : Math.round(Math.sin(s / 6 + i)))) % W, y = 5 + (i * 11 + s * (wet ? 3 : 1)) % (H - 9); p.set(x, y, 'w'); if (wet) p.set(x, y + 1, 'O'); }
    /* The land, and what goes on there: birds by day, smoke from a chimney, the sails of the mill, a fire, a light that blinks. */
    if (!dark && !rough && !o.swift) for (let i = 0; i < 3; i++) { const x = (s / 3 + i * 5) % (W * 3) - 4, y = 7 + (i % 2) * 3 + Math.round(Math.sin(s / 11 + i)), f = (s + i) % 6 < 3; if (x < W) p.set(x, y, '5').set(x - 1, y - (f ? 1 : -1), '5').set(x + 1, y - (f ? 1 : -1), '5'); }
    const age = Math.min(o.age || 0, TOWN.length - 1), chimney = small ? null : [null, null, null, [17, 6], [18, 8], [9, 8], [8, 8], [16, 9], [21, 9]][age];
    if (chimney) { const x = chimney[0], y = hill(x, W, H) - chimney[1]; for (let i = 0; i < 4; i++) { const a = ((s / 14 + i / 4) % 1 + 1) % 1; p.puff(x + a * a * 7, y - a * 7, 0.6 + a * 1.4, dark ? '345' : '123'); } }
    p.blit(land(W, H, o.season, dark, age, !o.palm), 0, 0);
    if (age === 6 && !small) { const x = 33, y = hill(33, W, H) - 8, a = s / 9; for (let i = 0; i < 4; i++) for (let k = 1; k < 5; k++) p.set(x + Math.cos(a + i * Math.PI / 2) * k, y + Math.sin(a + i * Math.PI / 2) * k, dark ? '3' : k > 1 ? 'w' : 'e'); p.set(x, y, 'b'); }
    if (age === 1 && !small) { const x = 20, y = hill(20, W, H); p.set(x, y, 'b').set(x + 1, y, 'b').set(x, y - 1, 'u').set(x + 1, y - 1, 'v').set(x + s % 2, y - 2, s % 3 ? 'v' : 'x'); }
    if (age === 8 && !small && dark && s % 12 < 5) p.set(11, hill(11, W, H) - 13, 'r').set(26, hill(26, W, H) - 13, 'r');
    if (dark && o.season === 1 && !small) for (let i = 0; i < 4; i++) if ((s + i * 5) % 16 < 4) p.set(W * (0.2 + 0.2 * i) + Math.sin(s / 8 + i) * 3, H - 4 - i % 3, 'x');
    return p;
  }
  /* Rays from one point that turn slowly, brighter around the middle: the ground behind something new. A canvas with a film, like the pictures of the items, so whoever shows it shows it turning.
     tones: gap and ray outside, gap and ray near the middle. o: n rays, glow: how far the bright part reaches, frames, ms. */
  const suns = new Map();
  function rays(w, h, cx, cy, tones, o) {
    const key = [w, h, cx, cy, tones, o.n, o.glow].join(); let c = suns.get(key); if (c) return c; const at = new Float32Array(w * h), ring = new Uint8Array(w * h), frames = o.frames || 14, shine = tones.split('').map(q => G.rgb(q));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = x + 0.5 - cx, b = y + 0.5 - cy, d = Math.hypot(a, b); at[y * w + x] = (Math.atan2(b, a) / Math.PI / 2 + 1) * o.n; ring[y * w + x] = d < o.glow + 2.4 * Math.sin(Math.atan2(b, a) * o.n * 2) ? 2 : 0; }
    const draw = f => { const n = document.createElement('canvas'); n.width = w; n.height = h; const x = n.getContext('2d'), im = x.createImageData(w, h), t = f / frames; for (let i = 0; i < at.length; i++) { const q = shine[ring[i] + ((at[i] + t) % 1 < 0.5 ? 1 : 0)]; im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return n; };
    c = draw(0); c.film = { n: frames, ms: o.ms || 150, at: 0, all: [c], draw }; suns.set(key, c); return c;
  }
  /* Into a canvas that is there already: no new one for every beat of the clock. */
  function show(ctx, p) { const im = ctx._im && ctx._im.width === p.w && ctx._im.height === p.h ? ctx._im : (ctx._im = ctx.createImageData(p.w, p.h)), d = im.data; for (let i = 0; i < p.d.length; i++) { const c = p.d[i] === '.' ? null : G.rgb(p.d[i]); d[i * 4] = c ? c[0] : 0; d[i * 4 + 1] = c ? c[1] : 0; d[i * 4 + 2] = c ? c[2] : 0; d[i * 4 + 3] = c ? 255 : 0; } ctx.putImageData(im, 0, 0); }

  /* ================================================================ into the page */

  function image(p) {
    const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const x = c.getContext('2d'), im = x.createImageData(p.w, p.h);
    p.d.forEach((q, i) => { if (q !== '.') im.data.set(color(q), i * 4); }); x.putImageData(im, 0, 0); return 'url(' + c.toDataURL() + ')';
  }
  const lay = (l, s) => l.map(n => n ? n * s + 'px' : '0').join(' ');
  function css(f) { const s = f.scale || SCALE; return image(f.px) + (f.cut ? ' ' + f.cut.join(' ') + ' fill / ' + lay(f.cut, s) + (f.out ? ' / ' + lay(f.out, s) : ' / 0') + ' ' + (f.repeat || (f.stretch ? 'stretch' : 'repeat')) : ''); }
  function dress() {
    const st = document.documentElement.style, F = frames();
    Object.keys(G.PAL).forEach(k => st.setProperty('--c-' + (k === '@' ? 'at' : k), G.PAL[k])); Object.keys(F).forEach(k => st.setProperty('--b-' + k, css(F[k])));
  }

  G._.uiArt = { frames, color, dress, sky, show, rays, DYE };
})();
