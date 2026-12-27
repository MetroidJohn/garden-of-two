/* Garden of Two — buildings, part 7: what stands at the edge of a town that has been afraid: sharpened posts, a tower to look out from, a cannon. */
(function () {
  'use strict';
  var hash = G.hash;
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  function tone(row, v) { return row[G.clamp(Math.round(v), 0, row.length - 1)]; }
  function part(px, o, snow, draw, line) { var p = new G.Px(px.w, px.h); draw(p); if (snow && o.season === 3) p.snow(snow); px.blit(p.outline(line), 0, 0); }

  /* ---- a stretch of palisade: whole trunks side by side, sharpened, held by two ropes. No two of them the same height ---- */
  G.defBuild('palisade', { sw: 66, sh: 36, frames: 1, line: false, snow: false, lights: [], draw: function (px, o) {
    part(px, o, 1, function (p) {
      for (var i = 0; i < 11; i++) {
        var x = 2 + Math.round(i * 5.7), top = 5 + Math.round(hash(i, Math.floor(o.v * 90), 5) * 5) - (i === 0 || i === 10 ? 2 : 0), w = 5, y, lean = hash(i, 3, Math.floor(o.v * 50)) < 0.22 ? 1 : 0;
        for (y = 0; y < 5; y++) { var half = y / 2; area(p, x, top + y, w, 1, function (cx) { var u = cx - x - 2; return Math.abs(u) > half ? null : u < 0 ? 'E' : u === 0 ? 'e' : 'd'; }); }
        area(p, x, top + 5, w, 30 - top - lean, function (cx, cy) {
          var u = cx - x, knot = hash(i * 7 + (cy >> 2), 2, Math.floor(o.v * 70));
          if (cy > 33) return 'a';
          if (knot < 0.07 && u > 0 && u < 3) return 'b';
          return tone('edccb', u + (hash(i, cy >> 1, 9) < 0.2 ? 1 : 0));
        });
      }
      [15, 26].forEach(function (y0, n) {
        for (var cx = 2; cx < 64; cx++) { var sag = Math.round(Math.sin(cx / 5.7 * Math.PI) * 0.7); p.set(cx, y0 + sag, (cx + n) % 3 ? 'E' : 'e').set(cx, y0 + 1 + sag, (cx + n) % 3 === 1 ? 'c' : 'd'); if ((cx + n * 3) % 6 === 0) p.set(cx, y0 - 1, 'e').set(cx, y0 + 2, 'c'); }
      });
    });
    area(px, 1, 33, 64, 3, function (x, y) { var r = hash(x >> 1, y, 4); return y === 35 && r < 0.4 ? null : r < 0.24 && o.season !== 3 ? 'h' : r < 0.45 && o.season !== 3 ? 'g' : o.season === 3 && r < 0.5 ? 'w' : r < 0.75 ? 'b' : null; });
  } });

  /* The same fence running away from us: one trunk behind the other, only the last one seen down to the ground. */
  G.defBuild('palisade_side', { sw: 20, sh: 76, frames: 1, line: false, snow: false, lights: [], draw: function (px, o) {
    for (var i = 0; i < 9; i++) (function (i) {
      part(px, o, 1, function (p) {
        var x = 6 + (hash(i, Math.floor(o.v * 60), 2) < 0.35 ? 1 : 0), top = 3 + Math.round(i * 5.3) + Math.round(hash(i, Math.floor(o.v * 90), 5) * 3), w = 7, y;
        for (y = 0; y < 5; y++) { var half = y * 0.75; area(p, x, top + y, w, 1, function (cx) { var u = cx - x - 3; return Math.abs(u) > half ? null : u < -1 ? 'E' : u < 1 ? 'e' : 'd'; }); }
        area(p, x, top + 5, w, 20, function (cx, cy) { return hash(i * 5 + (cy >> 2), cx, 6) < 0.05 ? 'b' : tone('edddccb', cx - x + (hash(i, cy >> 1, 9) < 0.2 ? 1 : 0)); });
        [9, 18].forEach(function (d) { p.rect(x - 1, top + d, w + 2, 1, 'E').rect(x - 1, top + d + 1, w + 2, 1, 'c'); });
      });
    })(i);
    area(px, 3, 72, 14, 3, function (x, y) { var r = hash(x >> 1, y, 4); return r < 0.26 && o.season !== 3 ? 'h' : r < 0.45 && o.season !== 3 ? 'g' : o.season === 3 && r < 0.5 ? 'w' : r < 0.7 ? 'b' : null; });
  } });

  /* ---- the watchtower: four long legs, a ladder, a railed platform under a straw roof, a horn on its hook ---- */
  G.defBuild('watchtower', { sw: 44, sh: 86, frames: 2, line: false, snow: false, lights: [[22, 26, 2.2]], draw: function (px, o) {
    var f = o.frame & 1;
    part(px, o, 0, function (p) {                             // far legs and their braces
      p.line(15, 38, 13, 76, 'b').line(16, 38, 14, 76, 'a').line(28, 38, 30, 76, 'b').line(29, 38, 31, 76, 'a').line(15, 44, 29, 58, 'b').line(29, 44, 15, 58, 'b');
    });
    part(px, o, 0, function (p) {                             // near legs
      [[10, 5, -1], [32, 37, 1]].forEach(function (l) { for (var y = 36; y < 83; y++) { var x = Math.round(l[0] + (l[1] - l[0]) * (y - 36) / 47); p.set(x, y, 'e').set(x + 1, y, 'c').set(x + 2, y, 'b'); } });
      p.line(9, 55, 34, 74, 'd').line(9, 56, 34, 75, 'b').line(34, 55, 8, 74, 'd').line(34, 56, 8, 75, 'b');
      p.rect(8, 53, 28, 2, 'd').rect(8, 55, 28, 1, 'b').rect(6, 74, 32, 2, 'd').rect(6, 76, 32, 1, 'b');
    });
    part(px, o, 0, function (p) { p.rect(19, 38, 1, 45, 'e').rect(20, 38, 1, 45, 'c').rect(25, 38, 1, 45, 'e').rect(26, 38, 1, 45, 'c'); for (var y = 41; y < 82; y += 4) p.rect(20, y, 6, 1, 'E').rect(20, y + 1, 6, 1, 'c'); });
    part(px, o, 1, function (p) {                             // platform and railing
      area(p, 5, 33, 34, 5, function (x, y) { return y === 33 ? 'E' : y === 37 ? 'b' : x % 6 === 5 ? 'b' : hash(x / 6 | 0, 1, 6) < 0.4 ? 'd' : 'c'; });
      p.rect(5, 24, 34, 2, 'd').rect(5, 24, 34, 1, 'E'); for (var x = 6; x < 39; x += 5) p.rect(x, 25, 2, 8, 'c').rect(x, 25, 1, 8, 'e');
    });
    area(px, 8, 17, 28, 7, function (x, y) { return (x + y) % 5 === 0 && y < 20 ? 'K' : 'a'; });                          // the shade under the roof
    part(px, o, 0, function (p) { [8, 33].forEach(function (x) { p.rect(x, 16, 3, 10, 'c').rect(x, 16, 1, 10, 'e'); }); });
    if (o.night) px.stamp(20, 19, ['.vv.', 'xXXx', 'vXXv', '.uu.']); else px.stamp(26, 18, ['EEe..', '.eedc', '...cb']);
    part(px, o, 2, function (p) {                             // straw roof
      area(p, 2, 4, 40, 14, function (x, y) { var v = (y - 4) / 13, half = 3 + v * 17; if (Math.abs(x - 21.5) > half || (y === 17 && hash(x, 1, 8) < 0.4)) return null; return (y - 4) % 4 === 3 ? 'c' : tone('XxeEedd', 1 + (x - 21.5 + half) / half * 2 + (hash(x, y >> 1, 3) < 0.3 ? 1 : 0)); });
      p.rect(20, 2, 4, 3, 'c').rect(20, 2, 4, 1, 'e');
    });
    px.rect(21, -1, 1, 4, 'a'); px.stamp(22, 0, f ? ['rrq', '.rr'] : ['rrr', 'rq.']);
    area(px, 3, 82, 38, 3, function (x, y) { var r = hash(x >> 1, y, 7); return r < 0.22 && o.season !== 3 ? 'h' : r < 0.34 && o.season !== 3 ? 'g' : o.season === 3 && r < 0.4 ? 'w' : r > 0.8 ? 'b' : null; });
  } });

  /* ---- the cannon: a bronze barrel on wooden wheels, and a small heap of iron balls beside it ---- */
  G.defBuild('cannon', { sw: 42, sh: 30, frames: 1, line: false, snow: false, lights: [], draw: function (px, o) {
    part(px, o, 0, function (p) { p.disc(27, 20, 6, 'b').disc(27, 20, 4, 'c').disc(27, 20, 1, 'a'); });                      // the far wheel
    part(px, o, 1, function (p) { p.line(20, 17, 3, 26, 'd').line(20, 18, 3, 27, 'c').line(20, 19, 4, 27, 'b').rect(2, 25, 4, 3, 'b').rect(2, 25, 4, 1, 'd'); });   // the trail
    part(px, o, 1, function (p) {                             // the barrel, raised a little
      for (var i = 0; i < 27; i++) {
        var x = 11 + i, cy = 16 - i * 0.28, r = 4.3 - i * 0.055 + (i > 23 ? 1 : 0) + (i === 9 || i === 10 || i === 18 ? 0.8 : 0), y;
        for (y = Math.ceil(cy - r); y <= cy + r; y++) p.set(x, y, i > 25 ? (Math.abs(y - cy) < r - 1.2 ? 'k' : 'c') : tone('XxvvcctaA'.slice(0, 7), (y - cy + r) / (2 * r) * 6 + (i === 9 || i === 18 ? -1 : 0)));
      }
      p.disc(10, 16, 2, 'v').set(9, 15, 'X').set(8, 16, 'c'); p.rect(15, 10, 1, 2, 'a');
    });
    part(px, o, 1, function (p) {                             // the near wheel
      p.disc(20, 21, 7, 'b').disc(20, 21, 6, 'd').disc(20, 21, 5, '.'); p.rect(19, 15, 2, 13, 'c').rect(14, 20, 13, 2, 'c').line(16, 17, 24, 25, 'c').line(24, 17, 16, 25, 'c').disc(20, 21, 2, 'e').disc(20, 21, 1, 'b');
    });
    part(px, o, 1, function (p) { [[32, 25], [37, 25], [34, 21]].forEach(function (b) { p.disc(b[0] + 0.5, b[1] + 0.5, 2, '4').set(b[0], b[1], '2').set(b[0] + 1, b[1], '3'); }); });
    area(px, 1, 28, 40, 2, function (x, y) { var r = hash(x >> 1, y, 2); return r < 0.2 && o.season !== 3 ? 'h' : r > 0.86 ? 'b' : o.season === 3 && r < 0.4 ? 'w' : null; });
  } });
})();
