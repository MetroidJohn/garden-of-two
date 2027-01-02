/* Item pictures for what one throws and swings at an animal before there is anything better: throwing stick, club, sling, spear thrower, bolas. How they are drawn is in design/ART.md. */
(function () {
  'use strict';
  const inside = px => { for (let i = 0; i < 16; i++) px.d[i] = px.d[240 + i] = px.d[i * 16] = px.d[i * 16 + 15] = '.'; return px; };
  const live = (id, n, ms, draw) => G.defIcon(id, () => inside(draw(new G.Px(16, 16), 0)), { n, ms, film: (px, f) => { px.d = inside(draw(px.clear(), f)).d; } });
  const glide = (px, f, at, on, c) => { const t = f - at; if (t < 0 || t > 5) return; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.abs(x - y * 0.2 - (2 + t * 2.4)) < 0.9 && on.includes(px.get(x, y)) && (px.get(x, y - 1) === '.' || px.get(x - 1, y) === '.')) px.set(x, y, c); };
  /* a stone of five by five, lit from the top left */
  const STONE = ['.12.', '1223', '2234', '.34.'];

  /* ---- a flat bent stick with two bands cut into it */
  live('throwing_stick', 14, 120, (px, f) => {
    px.stamp(1, 1, [
      '..............',
      '......Eeeee...',
      '....Eeeeeeddc.',
      '...Eeedddddddc',
      '..Eeedcb..cddb',
      '..eedcb.......',
      '.Eadab........',
      '.eeacb........',
      '.edcb.........',
      '.adab.........',
      '.eacb.........',
      '.edcb.........',
      '.cdb..........',
      '..b...........']); glide(px, f, 3, 'Ee', 'U'); return px;
  });

  /* ---- a heavy root with splinters of flint in its head */
  live('club', 14, 120, (px, f) => {
    px.stamp(1, 1, [
      '.........1....',
      '.......ddcc2..',
      '......ddcccb..',
      '.....1dccbcba.',
      '.....2dccccb23',
      '......ccbcba..',
      '.....dccbba2..',
      '.....dcbba....',
      '....dcba......',
      '...dcba.......',
      '..dcba........',
      '.rqcb.........',
      '.qpb..........',
      '.ba...........']); glide(px, f, 3, 'd', 'e'); return px;
  });

  /* ---- a pouch of leather with a stone in it, on two cords; it swings a little */
  live('sling', 8, 170, (px, f) => {
    const s = [0, 1, 1, 0, 0, -1, -1, 0][f], x = 6 + s, c = (x0, y0, x1, y1, b) => { for (let i = 0; i <= 14; i++) { const t = i / 14, u = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * b, v = y0 + (y1 - y0) * t; px.set(Math.round(u), Math.round(v), i & 2 ? 'e' : 'E'); } };
    c(11, 2, x - 2, 9, -1.4); c(12, 3, x + 4, 10, 1); px.set(10, 1, 'e').set(11, 1, 'E').set(12, 1, 'd').set(10, 2, 'e').set(13, 2, 'd').set(13, 3, 'e').set(13, 4, 'd');
    px.stamp(x - 1, 8, STONE); px.stamp(x - 3, 10, ['t......a', 'JtttttWa', '.JttWWa.', '..aaaa..']); return px.set(x, 9, '1');
  });

  /* ---- a flat board with a hook at its end, and the light spear that lies in it */
  live('spear_thrower', 14, 120, (px, f) => {
    px.line(1, 13, 11, 3, 'e').line(2, 13, 12, 3, 'c').stamp(11, 1, ['..12', '.123', '123.', '.3..']);          /* the spear */
    px.line(4, 14, 12, 7, 'E').line(5, 14, 13, 7, 'd').line(5, 13, 12, 6, 'E').set(4, 13, 'e').set(13, 6, 'w').set(13, 5, '1').set(6, 13, 'r').set(6, 12, 'r').set(7, 13, 'q').set(3, 14, 'c'); glide(px, f, 4, 'E12', 'w'); return px;
  });

  /* ---- three stones in leather, each on a cord, and the knot that holds them together */
  live('bolas', 8, 150, (px, f) => {
    const s = [0, 1, 1, 1, 0, -1, -1, -1][f] * 0.6, l = [[3, 9 + s * 0.5], [7 + s, 11], [11 + s * 0.6, 8 - s * 0.5]], k = [8, 3];
    l.forEach((p, n) => { for (let i = 0; i <= 12; i++) { const t = i / 12; px.set(Math.round(k[0] + (p[0] + 1 - k[0]) * t + Math.sin(t * 3.14) * (n - 1) * 1.2), Math.round(k[1] + (p[1] - k[1]) * t), i & 2 ? 'd' : 'E'); } });
    px.stamp(7, 1, ['.r.', 'rSq', '.q.']); l.forEach((p, n) => px.stamp(Math.round(p[0]) - 1, Math.round(p[1]), n === 1 ? ['.12.', '1w23', '2r34', '.34.'] : ['.23.', '2134', '3r45', '.45.'])); return px;
  });
})();
