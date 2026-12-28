/* Garden of Two — what people hold, wear and carry: tools in the hand, loads in the arms and on the head. It is part of the picture of the person (js/62-people-art.js), with the hand around the handle. */
(function () {
  'use strict';
  var B = G._.body, turned = {}, grips = {};

  /* The picture of a thing, turned: deg 0 points straight up, 90 forward, 180 down; the pictures themselves lie at 45. Turning is slow, so whatever has been turned is kept, in steps of 15 degrees. */
  function pictured(id, deg, flip, f) {
    var def = G.art.icons[id], n = def && def.film ? f % def.n : 0, d = Math.round((deg - 45) / 15) * 15, key = id + '|' + d + '|' + (flip ? 1 : 0) + '|' + n, p = turned[key], base; if (p) return p;
    base = turned[id + '|' + n] || (turned[id + '|' + n] = G._.iconPx(id, n)); p = d ? roomy(base).turned(d / 360) : roomy(base); if (flip) p = p.flip(); return (turned[key] = p);
  }
  /* A turned square needs more room than a straight one. */
  function roomy(p) { return p.roomy || (p.roomy = new G.Px(24, 24).blit(p, 4, 4)); }
  /* Where a hand takes hold of a thing: near the lower left end of its handle. Counted from the middle of the picture. */
  function gripOf(id) {
    var g = grips[id], p, x, y, best = 99, a, b, k; if (g) return g; p = G._.iconPx(id); for (y = 0; y < 16; y++) for (x = 0; x < 16; x++) if (p.d[y * 16 + x] !== '.' && x - y < best) { best = x - y; a = x; b = y; }
    if (best === 99) return (grips[id] = [0, 0]); k = B.GRIP[id]; if (k === undefined) k = best < -5 ? 3 : 2; return (grips[id] = [a + k - 7.5, b - k - 7.5]);
  }
  B.GRIP = { bow: 6, lyre: 4, drum: 5, book: 5, paper: 5 };          // how far from the end, where three pixels are not right
  /* A tool in the hand at x, y. It points where deg says, forward being the way they look. */
  B.held = function (P, id, x, y, deg, m, f) {
    var g = gripOf(id), d = Math.round((deg - 45) / 15) * 15 * Math.PI / 180, p = pictured(id, deg, m < 0, f || 0), u = g[0] * Math.cos(d) - g[1] * Math.sin(d), v = g[0] * Math.sin(d) + g[1] * Math.cos(d), ox = Math.round(x - 11.5 - u * m), oy = Math.round(y - 11.5 - v), i, j, c;
    for (j = 0; j < 24; j++) for (i = 0; i < 24; i++) if ((c = p.d[j * 24 + i]) !== '.') P.set(ox + i, oy + j, c);
  };
  /* Something carried, at its full size, its middle at x, y. */
  B.thing = function (P, id, x, y, f) { var p = pictured(id, 45, false, f || 0), i, j, c; x = Math.round(x) - 12; y = Math.round(y) - 12; for (j = 0; j < 24; j++) for (i = 0; i < 24; i++) if ((c = p.d[j * 24 + i]) !== '.') P.set(x + i, y + j, c); };
  /* The lowest row of its picture that has something in it, for whatever stands on a head. */
  B.floorOf = function (id) { var p = pictured(id, 45, false, 0), j; if (p.floor === undefined) for (j = 23; j >= 0; j--) if (p.d.slice(j * 24, j * 24 + 24).some(function (c) { return c !== '.'; })) { p.floor = j; break; } return p.floor || 0; };

  /* ---- food ---- */
  /* Is this eaten out of a bowl, with a spoon? */
  B.bowl = function (id) { return /stew|soup|porridge|milk|honey|broth|beer|wine|tea|juice|yog|pudding|rice|noodle|curry/.test(id); };
  function two(id) { var n = {}, l; if (two['.' + id]) return two['.' + id]; G._.iconPx(id).d.forEach(function (c) { if (c !== '.' && c !== 'k' && c !== 'K') n[c] = (n[c] || 0) + 1; }); l = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }); return (two['.' + id] = [l[0] || 'd', l[1] || l[0] || 'c']); }
  B.colorsOf = two;
  /* What they eat, small, in the hand: a bite of it, or a bowl with a spoon. */
  B.food = function (P, g) {
    var q = g.J.food, a = g.at(g.aN[1]), b, c = two(q.id), m = g.side ? g.m : -1; if (g.back) return;
    if (q.bowl) { b = g.at(g.aF[1]); b = [b[0] - 3, b[1] - 3]; P.stamp(b[0], b[1], ['.' + c[0] + c[0] + c[1] + c[0] + '.', 'dccccb', '.cccb.', '..bb..']); P.set(a[0] + m, a[1] - 1, 'd').set(a[0] + m * 2, a[1] - 2, c[0]); return; }
    if (q.bite) { P.set(a[0] + (m > 0 ? 1 : -2), a[1] - 1, c[0]).set(a[0] + (m > 0 ? 1 : -2), a[1] - 2, c[1]); return; } P.set(a[0] + (m > 0 ? 0 : -1), a[1] - 2, c[0]).set(a[0] + (m > 0 ? 1 : 0) - 1 + (m > 0 ? 1 : -1), a[1] - 2, c[0]).set(a[0] + (m > 0 ? 1 : -2), a[1] - 1, c[1]).set(a[0] + (m > 0 ? 1 : -2), a[1] - 3, c[0]).set(a[0] + (m > 0 ? 0 : -1), a[1] - 3, c[0]);
  };

  /* ---- loads ---- */
  /* How somebody carries this: in the arms or on the head. Always the same for the same person and the same thing. */
  B.bears = function (v, p) {
    var c = p.carry, id = c && c.id; if (!id || v.stage === 'baby') return null; if (c.parts) return 'arms'; return G.hash(p.id || 1, id.length * 7 + id.charCodeAt(0), 46) < (v.stage === 'child' ? 0 : v.sex === 'f' ? 0.45 : 0.12) ? 'head' : 'arms';
  };
  G.on && G.on('loaded', function () { turned = {}; grips = {}; });
})();
