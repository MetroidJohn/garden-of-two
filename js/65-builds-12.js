/* Garden of Two — buildings, part 12: the mouths of tunnels (js/25-passes.js), seen from all four sides, half dug and done, by day, at night and in snow, and the small pictures for passes and tunnels.
   state: 0 the way leads up the picture into the rock, 1 down into it, 2 to the right, 3 to the left. A pass needs no picture of its own: js/64-ground.js paints the rock on both sides of it. */
(function () {
  'use strict';
  const B = G._.brush, hash = G.hash, noise = B.noise, S = G.Px.prototype;
  const lay = (px, draw) => { const q = new G.Px(px.w, px.h); draw(q); return px.blit(q.contour(), 0, 0); };
  const TUFTS = [['..i...j.', 'i.hi.ih.', '.ihgihg.', '..ghgg..'], ['.j..i..', '..ihi.i', 'i.hgih.', '..ggg..'], ['..j.', 'i.i.', '.hhi', '.gg.']], DRY = [null, null, { j: 'E', i: 'e', h: 'd', g: 'c' }, { j: 'w', i: 'w', h: '1', g: '2' }];
  const grass = (px, o, list) => list.forEach(([x, y, n]) => { const m = DRY[o.season], t = TUFTS[n % 3]; t.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') px.set(x - (l.length >> 1) + i, y - t.length + 1 + j, m ? m[l[i]] : l[i]); }); });
  const rubble = (px, o, spots) => spots.forEach(([x, y], i) => lay(px, q => { q.stamp(x, y, i % 2 ? ['.w12.', '12334', '23345'] : ['.12.', '1233', '3345']); if (o.season === 3) q.rect(x + 1, y, 3, 1, 'w'); }));
  const stud = (q, x, y0, y1, w) => { for (let y = y0; y <= y1; y++) for (let i = 0; i < w; i++) q.set(x + i, y, i === 0 ? (hash(y >> 2, x, 3) < 0.4 ? 'e' : 'd') : i === w - 1 ? 'b' : hash(x + i, y >> 2, 5) < 0.18 ? 'b' : i === 1 ? 'd' : 'c'); return q; };
  const beam = (q, x0, x1, y, h) => { for (let x = x0; x <= x1; x++) for (let j = 0; j < h; j++) q.set(x, y + j, x === x0 && j < h - 1 ? 'E' : j === 0 ? (hash(x >> 2, y, 7) < 0.25 ? 'd' : 'e') : j === h - 1 ? 'b' : hash(x >> 2, y + j, 8) < 0.2 ? 'b' : j === 1 ? 'd' : 'c'); return q; };
  const snowOn = (q, x0, x1, y) => { for (let x = x0; x <= x1; x++) q.set(x, y - 1, 'w').set(x, y, noise(x / 3, 1, 5) > 0.36 ? 'w' : 'O'); return q; };
  const hang = (px, o, x, y) => { px.set(x + 1, y - 2, 'I').set(x + 2, y - 1, 'I'); lay(px, q => q.lantern(x, y, o.night)); };
  /* The dark behind an opening: a second and a third frame in it, a floor that comes toward us, and at night the light of the lanterns on both. */
  function dark(px, o, cx, half, top, base, wood, arch) {
    for (let y = top; y <= base; y++) for (let x = Math.ceil(cx - half); x <= cx + half; x++) {
      const u = Math.abs(x - cx), r = arch && y < top + half ? Math.sqrt(Math.max(0, half * half - (top + half - y) * (top + half - y))) : half; if (u > r) continue; const floor = y > base - 5, deep = (y - (base - 5)) / 5;
      px.set(x, y, floor ? (u < 1.6 + deep * half ? (o.night ? (deep > 0.5 ? 'T' : '@') : deep > 0.5 ? '3' : '4') : 'I') : x < cx - r + 2 && y > top + 3 ? 'K' : 'k');
    }
    [[3, 4, 'a', 'b'], [5, 8, 'k', 'a']].forEach(([a, b, c, d]) => { if (half - a < 3) return; for (let y = top + b + 1; y < base - 5 + (a < 4 ? 2 : 0); y++) { px.set(cx - half + a, y, wood ? d : a < 4 ? '5' : 'I'); px.set(cx + half - a, y, wood ? c : 'I'); } for (let x = Math.ceil(cx - half + a); x <= cx + half - a; x++) px.set(x, top + b, wood ? d : a < 4 ? '5' : 'I'); });
    if (o.night) px.glow(cx, base - 2, 7);
  }
  /* From the front: an arch of cut stones in a wall of its own, or logs that hold the mountain up, and turf on top. */
  function front(px, o, wood, done) {
    const cx = 19.5, base = 45, cold = o.season === 3, turf = o.season === 2 ? 'dMN' : 'ihg'; let half = 8, top = 12, x, y; if (done < 0.35) { half = 5 + done * 6; top = 33 - Math.round(done * 24); }
    if (done < 0.35) { lay(px, q => { for (y = top - 4; y <= base; y++) for (x = 6; x < 34; x++) { const d = Math.hypot((x - cx) / (half + 3.4), Math.min(0, y - top - half) / (half + 3.4)) + (noise(x / 3, y / 3, 6) - 0.5) * 0.3; if (d < 1) q.set(x, y, d > 0.86 ? '2' : x < cx ? '4' : '3'); } }); dark(px, o, cx, half, top, base, wood, true); rubble(px, o, [[4, 41], [28, 40], [32, 43], [1, 43]]); return; }
    const all = done >= 1;
    if (wood) {
      if (all) lay(px, q => { for (let i = 0; i < 2; i++) beam(q, 5 + i, 34 - i, 3 + i * 4, 4); });
      dark(px, o, cx, half, top + 1, base, true, false); const from = all ? top - 1 : top + 13; lay(px, q => { stud(q, 6, from, base, 5); stud(q, 28, from, base, 5); if (all) for (let i = 0; i < 6; i++) q.set(12 + i, 23 - i, 'd').set(12 + i, 24 - i, 'b').set(27 - i, 23 - i, 'c').set(27 - i, 24 - i, 'a'); });
      if (all) lay(px, q => { beam(q, 2, 37, 10, 6); [7, 29].forEach(a => { for (let j = 0; j < 6; j++) q.set(a, 10 + j, j % 2 ? 'E' : 'e').set(a + 1, 10 + j, 'E').set(a + 2, 10 + j, 'd'); }); if (cold) snowOn(q, 3, 36, 10); });
    } else {
      if (all) lay(px, q => { q.stones(4, 6, 35, base, 5, 33); for (y = 6; y <= base; y++) { q.set(34, y, '4').set(35, y, '5'); } });
      dark(px, o, cx, half, top, base, false, true);
      lay(px, q => { for (y = 6; y <= base; y++) for (x = 5; x < 35; x++) {               // the wedge stones, and a light one in the middle
        const dx = x - cx, dy = Math.min(0, y - top - half), d = Math.hypot(dx, dy); if (d <= half || d > half + 4.4 || !all && (dy < 0 && dx > 1 || dy < -5)) continue; const side = dy === 0, n = side ? (y - top - half) / 5 + (dx < 0 ? 0 : 0.5) : (Math.atan2(-dy, dx) / Math.PI) * 7, k = Math.floor(n), e = n - k, key = !side && k === 3;
        q.set(x, y, (side ? e > 0.8 : e < 0.14) ? '5' : key ? (d > half + 3 ? 'w' : '1') : d > half + 3.4 && dx > 0 ? '4' : dx < 0 || !side && dy < -6 ? (hash(k, 2, 5) < 0.4 ? '2' : '1') : hash(k, 4, 5) < 0.4 ? '4' : '3'); } });
      if (all) lay(px, q => { q.rect(2, 4, 36, 4, '3').rect(2, 4, 36, 1, '1').rect(2, 5, 36, 1, '2').rect(2, 7, 36, 1, '5').rect(36, 5, 2, 3, '4'); for (x = 8; x < 36; x += 7) q.set(x, 5, '4').set(x, 6, '4'); if (cold) snowOn(q, 3, 36, 4); });
    }
    if (all) { if (!cold) for (x = 3; x < 37; x++) { const h = Math.round(noise(x / 3, 2, wood ? 8 : 9) * 4 - 1); for (y = 0; y < h; y++) px.set(x, (wood ? 3 : 4) - h + y + 1, turf[Math.min(2, y)]); if (!wood && hash(x, 3, 9) < 0.12) px.set(x, 8, 'h').set(x, 9, 'g').set(x, 10, 'g'); } hang(px, o, wood ? 0 : 1, 21); hang(px, o, wood ? 34 : 33, 21); if (o.night) px.glow(3, 24, 5).glow(36, 24, 5); }
    rubble(px, o, all ? [[0, 43]] : [[1, 42], [30, 43], [33, 41]]); grass(px, o, all ? [[37, 47, 2], [8, 47, 2]] : [[6, 47, 2]]);
  }
  /* From behind: a way comes down out of the meadow between two low walls, and goes into the dark under a mouth of which one sees the upper edge, the turf on it and nothing else. */
  function behind(px, o, wood, done) {
    const cold = o.season === 3, turf = o.season === 2 ? 'dMN' : 'ihg', all = done >= 1, top = all ? 8 : 24; let x, y;
    for (y = top; y < 48; y++) for (x = 7; x < 33; x++) { const d = (y - 8) / 40, u = Math.abs(x - 19.5), w = 6 + d * 3.6 - (noise(y / 3, x < 20 ? 1 : 2, 4) - 0.3) * 1.6, m = noise(x / 5, y / 3, 5); if (u > w || y < top + 4 && hash(x, y, 5) < 0.4) continue; px.set(x, y, d > 0.92 ? 'k' : d > 0.82 ? 'K' : d > 0.72 ? '@' : d > 0.6 ? 'T' : cold ? (m > 0.6 ? 'O' : 'w') : m > 0.64 ? 'P' : m < 0.26 ? 'T' : 'R'); }
    lay(px, q => [[5, 0], [29, 1]].forEach(([a, k]) => { const y0 = all ? 22 : 34; if (wood) { for (let i = 0; i < 5; i++) for (y = y0 + i * 6 - 2; y < 50; y++) for (x = a; x < a + 6; x++) if (y < y0 + i * 6 + 8) q.set(x, y, y < y0 + i * 6 ? (x < a + 4 ? 'E' : 'e') : x === a ? 'd' : x === a + 5 ? 'b' : 'c'); } else q.rubble(a, y0, a + 5, 49, 12 + k); if (k) for (y = y0; y < 50; y++) q.shadeAt(a, y); if (cold) q.rect(a + 1, y0 - 1, 4, 2, 'w'); }));
    if (all) lay(px, q => {                                                      // the upper edge of the mouth, and the hill going on behind it
      for (y = 45; y < 61; y++) for (x = 2; x < 38; x++) { const e = 47 - Math.round(5 * Math.cos((x - 19.5) / 18 * 1.4) - 2) + (hash(x >> 1, 1, 9) < 0.3 ? 1 : 0); if (y < e || y > 60 - Math.round(noise(x / 4, 7, 9) * 3)) continue; const d = y - e; q.set(x, y, d < 2 ? (wood ? (d ? 'c' : 'e') : d ? '2' : '1') : d === 2 ? (wood ? 'b' : (x % 6 === 2 ? '5' : '3')) : d === 3 ? (wood ? 'a' : '5') : cold ? (noise(x / 6, y / 3, 10) > 0.6 ? 'O' : 'w') : d === 4 ? turf[2] : noise(x / 4, y / 2, 10) > 0.62 ? turf[0] : noise(x / 4, y / 2, 11) < 0.3 ? turf[2] : turf[1]); }
    });
    if (all) { hang(px, o, 0, 30); hang(px, o, 35, 30); if (o.night) px.glow(2, 33, 5).glow(37, 33, 5); } else rubble(px, o, [[1, 56], [30, 55], [18, 57]]); grass(px, o, [[4, 21, 2], [35, 21, 2]]);
  }
  /* From the side: the hole looks to the left, the rock is on the right. Mirrored for the other direction. */
  function aside(px, o, wood, done) {
    const cold = o.season === 3, all = done >= 1, turf = o.season === 2 ? 'dMN' : 'ihg', from = all ? 12 : done < 0.35 ? 30 : 24; let x, y;
    for (y = from; y < 46; y++) for (x = 12; x < 28; x++) { const e = 12 + Math.pow(Math.max(0, 27 - y) / 15, 2) * (wood ? 0 : 5), w = 27 - Math.max(0, y - 38) * 0.6; if (x < e || x > w) continue; px.set(x, y, y > 40 && x < 22 - (y - 40) * 0.4 ? (y > 42 ? '4' : '5') : x < e + 3 ? 'K' : 'k'); }
    if (all) lay(px, q => { if (wood) { stud(q, 23, 13, 40, 4); beam(q, 8, 29, 9, 5); } else for (y = 6; y < 42; y++) for (x = 21; x < 28; x++) q.set(x, y, y % 5 === 4 ? '5' : x > 25 ? '5' : '4'); });
    lay(px, q => { const y0 = all ? (wood ? 12 : 10) : 22; if (wood) stud(q, 7, y0, 46, 6); else for (y = y0; y < 47; y++) for (x = 6; x < 14; x++) { const row = Math.floor((y - y0) / 5), v = (y - y0) % 5; q.set(x, y, v === 4 ? '5' : x === 13 ? '4' : v === 0 || x === 6 ? '1' : hash(row, x > 9 && row % 2 ? 1 : 0, 6) < 0.4 ? '3' : '2'); } });
    if (all) lay(px, q => { if (wood) { beam(q, 3, 32, 6, 6); } else { q.rect(3, 5, 28, 6, '3').rect(3, 5, 28, 1, 'w').rect(3, 6, 28, 1, '1').rect(3, 10, 28, 1, '5'); for (x = 9; x < 30; x += 7) q.rect(x, 6, 1, 4, '4'); for (y = 6; y < 10; y++) q.set(30, y, '4'); } if (cold) snowOn(q, 4, 30, wood ? 6 : 5); });
    if (all && !cold) for (x = 5; x < 32; x++) { const h = Math.round(noise(x / 3, 4, 9) * 4 - 0.4); for (y = 0; y < h; y++) px.set(x, (wood ? 5 : 4) - h + y + 1, turf[Math.min(2, y)]); }
    if (all) { hang(px, o, 1, 18); if (o.night) px.glow(4, 21, 5); } rubble(px, o, all ? [[29, 43]] : [[1, 43], [8, 42], [27, 43]]); grass(px, o, [[3, 47, 1]]);
  }
  function mouth(wood) {
    return function (px, o) {
      const s = (o.b && o.b.state !== undefined ? o.b.state : o.state) || 0; let done = o.raw ? o.done || 0 : 1; if (o.raw && done >= 1) done = 0.99;
      px.w = s > 1 ? 36 : 40; px.h = s === 1 ? 62 : 48; px.d = new Array(px.w * px.h).fill('.'); px.dim = null;
      if (s === 0) front(px, o, wood, done); else if (s === 1) behind(px, o, wood, done); else if (s === 2) aside(px, o, wood, done);
      else { const p = new G.Px(px.w, px.h); aside(p, o, wood, done); px.blit(p.flip(), 0, 0); }
    };
  }
  /* Water drips from the roof, in no hurry, and at night something small has found the light. */
  const PARTS = [
    { x: 14, y: 14, w: 12, h: 32, n: 18, ms: 100, draw(px, f, o) { if (o.state || o.season === 3) return; if (f < 3) px.set(5, 2, f ? 'O' : 'o'); else if (f < 10) px.set(5, 2 + (f - 2) * (f - 2) * 0.5, 'O').set(5, 1 + (f - 2) * (f - 2) * 0.5, 'o'); else if (f < 13) px.set(4 - (f - 10), 27, 'O').set(6 + (f - 10), 27, 'O').set(5, 28, 'o'); } },
    { x: -4, y: 14, w: 16, h: 20, n: 14, ms: 110, when: 'night', draw(px, f, o) { if (o.state === 1 || o.state === 3) return; for (let i = 0; i < 2; i++) { const t = f / 14 * Math.PI * 2 * (i ? -1 : 1) + i * 2, x = Math.round(7 + 5 * Math.cos(t)), y = Math.round(10 + (4 + i) * Math.sin(t + i)); px.set(x, y, i ? 'X' : 'w').set(x + 1, y - (f + i) % 2, 'E').set(x - 1, y - (f + i) % 2, 'E'); } } }
  ];
  [['w_mouthw', true], ['w_mouths', false]].forEach(q => G.defBuild(q[0], { sw: 40, sh: 48, line: false, snow: false, lights: [[4, 24, 1.6], [36, 24, 1.6]], draw: mouth(q[1]), parts: PARTS }));
  const look = G._.buildLook, site = G.art.builds.site, plain = site.draw;
  G._.buildLook = b => b.k === 'portal_w' ? 'w_mouthw' : b.k === 'portal_s' ? 'w_mouths' : look(b);
  site.draw = function (px, o) { if (!/^portal_/.test(o.what || '')) { plain(px, o); return; } mouth(o.what === 'portal_w')(px, Object.assign({}, o, { raw: 1 })); };

  /* ---- small, for lists, notices and cards ---- */
  function small(id, n, ms, draw) { const all = f => { const p = new G.Px(16, 16); draw(p, f); return p; }; G.defIcon(id, () => all(0), { line: false, n: n, ms: ms, film: (px, f) => { px.clear().blit(all(f), 0, 0); } }); }
  /* A mountain, w wide at its foot, light on the left side, snow on top. */
  function peak(p, x0, top, w, tones) { for (let y = top; y < 15; y++) { const h = (y - top + 0.6) / (15 - top) * w / 2, l = Math.round(x0 - h), r = Math.round(x0 + h), mid = x0 + Math.round((noise(y / 3, x0, 3) - 0.5) * 2.4); for (let x = l; x <= r; x++) if (x > 0 && x < 15) p.set(x, y, y < top + 3 - (x + 1) % 2 ? (x < mid ? 'w' : '1') : x < mid ? tones[x < l + 1 ? 0 : 1] : tones[x > r - 1 ? 3 : 2]); } return p; }
  small('pass_cut', 8, 200, (p, f) => {                                          // a gap between two walls of rock, the way through it, and a cloud that crosses the sky behind
    peak(p, 3, 2, 13, '1234'); peak(p, 12, 1, 13, '1234'); for (let y = 4; y < 15; y++) { const w = 0.8 + (y - 4) / 5.4; for (let x = Math.ceil(7.5 - w); x <= 7.5 + w; x++) p.set(x, y, y < 7 ? 'o' : y > 12 ? 'Q' : (x + y * 2) % 5 === 0 ? 'R' : 'P'); if (y > 6) p.set(Math.floor(7.5 + w) + 1, y, '1').set(Math.ceil(7.5 - w) - 1, y, '5'); }
    p.contour(); const x = 4 + f; [[x, 5], [x + 1, 5], [x + 1, 4]].forEach(([a, b]) => { if (p.get(a, b) === 'o') p.set(a, b, 'w'); });
  });
  ['portal_w', 'portal_s'].forEach((id, i) => small(id, 8, 170, (p, f) => {
    peak(p, 8, 1, 17, '1234'); for (let y = 5; y < 15; y++) for (let x = 2; x < 14; x++) { const u = Math.abs(x - 7.5), r = i && y < 9 ? Math.sqrt(Math.max(0, 12 - (9 - y) * (9 - y))) : 3.4; if (i ? u <= r + 2 && (y > 5 || u < 3) : y < 8 ? u < 6 : u <= r + 2) p.set(x, y, u <= r && (i || y > 7) ? 'k' : i ? (x < 7 ? 'w' : (x + y) % 3 === 0 ? '4' : '2') : y < 8 ? (y === 5 ? 'e' : y === 6 ? 'd' : 'b') : x < 7 ? (u > r + 1 ? 'e' : 'd') : u > r + 1 ? 'b' : 'c'); }
    p.contour(); const l = [0, 0, 1, 1, 2, 1, 1, 0][f]; p.set(7, 11, 'x').set(8, 11, l ? 'x' : 'v').set(7, 12, 'v').set(8, 12, 'u').set(7, 10, l > 0 ? 'v' : 'u').rect(6, 13, 4, 1, l > 1 ? 'W' : 'V').set(7, 13, 'u').set(6, 11, l > 1 ? 'q' : 'k').set(9, 11, l ? 'q' : 'k'); if (l > 1) p.set(7, 11, 'X');          // a light, far in
  }));
  const PICK = ['..111.......', '.12..32.....', '12....33....', '2......3.d..', '........d...', '.......dc3..', '......dc..4.', '.....dc.....', '....dc......', '...dc.......', '..dc........'];
  small('dig', 8, 110, (p, f) => {                                               // a pick, a face of rock, and what flies off it
    for (let y = 6; y < 15; y++) for (let x = 7; x < 15; x++) { const e = 13 - y * 0.42 + (hash(y >> 1, 1, 4) - 0.5) * 1.6; if (x >= e) p.set(x, y, x < e + 1 ? 'w' : y < 9 ? '1' : (x * 2 + y) % 7 === 0 ? '5' : x > 12 ? '4' : x + y > 22 ? '3' : '2'); }
    const lift = [0, 0, 1, 3, 4, 4, 3, 1][f], q = new G.Px(16, 16); q.stamp(1, 2, ['....w1......', '...1322.....', '..12..d3....', '.12..dc.33..', '.1..dc...4..', '...dc.......', '..dc........', '.dc.........', 'dc..........']); const t = q.turned(-lift * 0.022, 2, 10); p.contour(); p.blit(t.contour(), 0, 0);
    if (f < 3) [[10, 7, -1, -1], [9, 9, -1, 0], [11, 5, 0, -2]].forEach(([x, y, u, v]) => p.set(x + u * f, y + v * f + (f > 1 ? 1 : 0), f < 1 ? 'X' : f < 2 ? 'x' : '1'));
  });
})();
