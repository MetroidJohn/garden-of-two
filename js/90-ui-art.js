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
  /* A cloud: bumps around a field, white above and cool below. The corners are 12, one bump of the edge is 10. */
  function cloud() {
    const w = 44, h = 44, m = px(w, h), p = px(w, h), l = [6, 17, 27, 37]; m.rect(7, 7, w - 14, h - 14, 'w'); l.forEach(a => l.forEach(b => { if (a === 6 || a === 37 || b === 6 || b === 37) m.disc(a, b, 4.8, 'w'); }));
    const on = (x, y) => m.get(x, y) !== '.'; return each(p, (x, y) => !on(x, y) ? (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1) ? 'k' : null) : !on(x, y + 1) || !on(x + 1, y) ? '2' : !on(x, y + 2) || !on(x + 2, y) || !on(x + 1, y + 1) ? '1' : 'w');
  }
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
    /* Bookmarks and ribbons, each in its own dye. */
    Object.keys(DYE).forEach(k => { const t = DYE[k], B = (n, p, low) => { F[n + '-' + k] = frame(p, [8, 8, low, 8], { show: [44, 34], repeat: 'repeat' }); }; B('tab', bookmark(t[3], t[2], t[2], 'k'), 2); B('tablit', bookmark(t[2], t[1], t[1], t[3]), 2); B('tabon', bookmark(t[2], t[0], t[1], t[3], true), 6); F['ribbon-' + k] = frame(ribbon(t), [21, 9, 0, 11], { show: [80, 21], stretch: true }); });
    /* Places that lie deeper: for pictures of things, for writing, for a recipe. */
    p = rails(20, 20, 'k5', 'k5', 'K', 2); F.slot = frame(sunk(slab(20, 20, '5', 'I', '4', 'k'), 2, 1, 'I', '4'), 5, { show: [33, 33], stretch: true });
    F.slotlit = frame(sunk(slab(20, 20, '5', 'I', '4', 'v'), 2, 1, 'I', '4'), 5, { show: [33, 33], stretch: true });
    F.well = frame(sunk(slab(16, 16, 'k', 'k', '5', 'k', 1), 1, 1, 'k', null), 4, { show: [60, 20], stretch: true });
    F.tag = frame(slab(14, 14, '5', '4', 'I', 'k'), 4, { show: [50, 16], stretch: true }); F.taglit = frame(slab(14, 14, '4', '3', '5', 'k'), 4, { show: [50, 16], stretch: true });
    /* What is written, said, thought. */
    p = slab(20, 20, 'U', 'w', 'Y', 'k', 3); p.rect(3, 17, 14, 1, 'Y').rect(17, 3, 1, 14, 'Y'); F.paper = frame(p, 6, { show: [70, 24], stretch: true });
    F.cloud = frame(cloud(), 12, { show: [84, 34], repeat: 'round' });
    p = slab(20, 20, 'y', 'z', 'K', 'k', 3); F.night = frame(p, 6, { show: [70, 30], stretch: true });
    /* A tube of glass with brass at both ends: it lies over whatever is in it. */
    p = px(14, 7).rect(0, 0, 14, 7, 'k').rect(3, 1, 8, 5, '.').rect(3, 1, 8, 1, '*').rect(3, 5, 8, 1, '~').stamp(0, 0, ['.k', 'kX', 'kx', 'kd', 'kd', 'kc', '.k']).stamp(12, 0, ['k.', 'xk', 'dk', 'dk', 'dk', 'bk', 'k.']); p.set(0, 0, '.').set(0, 6, '.').set(13, 0, '.').set(13, 6, '.'); F.tube = frame(p, [3, 3, 3, 3], { show: [60, 7], stretch: true });
    /* A window with a carved frame: for the sky, for a face, for something new. Only the frame is seen, the picture lies over its middle. */
    p = rails(24, 24, 'kdbk', 'kack', 'k', 2); F.window = frame(corners(p, 5, 4, 2), 7, { show: [50, 34], stretch: true });
    p = rails(30, 30, 'kxvtk', 'kVtxk', S, 3); sunk(p, 5, 1, 'k', '5'); F.goldplate = frame(corners(p, 9, 5, 3, [[3, 3]], 'wXxvt'), 11, { shadow: 3, show: [90, 30], stretch: true });
    p = sunk(slab(24, 16, 'k', 'k', '5', 'k', 1), 1, 1, 'k', null).stamp(14, 6, ['ddddddd', '.ddddd.', '..ddd..', '...d...']); F.pick = frame(p, [6, 12, 6, 4], { show: [60, 20], stretch: true });
    p = slab(20, 20, 'w', 'w', '2', 'k', 3); p.rect(3, 17, 14, 1, '1').rect(17, 3, 1, 14, '1'); F.said = frame(p, 6, { show: [70, 18], stretch: true });
    F.nighttag = frame(slab(14, 14, 'z', 'A', 'y', 'k'), 4, { show: [50, 16], stretch: true }); F.nighttaglit = frame(slab(14, 14, 'z', 'B', 'A', 'k'), 4, { show: [50, 16], stretch: true });
    F.groove = frame(px(14, 4).rect(0, 1, 14, 1, 'k').rect(0, 2, 14, 1, '5').stamp(0, 0, ['.xd.', 'xdck', 'dcbk', '.bk.']).stamp(10, 0, ['.xd.', 'xdck', 'dcbk', '.bk.']), [4, 4, 0, 4], { show: [60, 4], stretch: true });
    F.sign = frame(sign('edcba'), [18, 11, 0, 8], { show: [90, 18], repeat: 'repeat' }); F.signlit = frame(sign('XEdcb'), [18, 11, 0, 8], { show: [90, 18], repeat: 'repeat' });
    /* Pictures without a middle: they are not cut, only laid. */
    const O = (n, p) => { F[n] = { px: p }; };
    O('tail', px(7, 7).stamp(0, 0, ['.......', '...kkww', '.kkwwww', 'kwwwwww', '.kk1111', '...kk11', '.......']));
    p = px(26, 48); for (let y = 0; y < 48; y++) { const x = 21 - (y >> 1); if (x > -6) p.rect(x, y, 5, 1, '+').rect(x + 1, y, 3, 1, '*').rect(x - 4, y, 2, 1, '+'); } O('gleam', p);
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
    O('rail', px(32, 3).rect(0, 0, 32, 1, 'k').rect(0, 1, 32, 1, 'd').rect(0, 2, 32, 1, 'b'));
    return F;
  }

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

  G._.uiArt = { frames, color, dress, DYE };
})();
