/* Garden of Two — buildings, part 12: the mouths of tunnels (js/25-passes.js), seen from all four sides, half dug and done, by day, at night and in snow, and the small pictures for passes and tunnels.
   state: 0 the way leads up the picture into the rock, 1 down into it, 2 to the right, 3 to the left. A pass needs no picture of its own: js/64-ground.js paints the rock on both sides of it. */
(function () {
  'use strict';
  var hash = G.hash;
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  function tone(row, v) { return row[G.clamp(Math.round(v), 0, row.length - 1)]; }
  function layer(px, o, snow, draw) { var p = new G.Px(px.w, px.h); draw(p); if (snow && o.season === 3) p.snow(snow); px.blit(p.outline(), 0, 0); }
  function rubble(px, o, spots) { spots.forEach(function (q, i) { px.stamp(q[0], q[1], o.season === 3 ? ['.ww.', 'w12w', '3344'] : i % 2 ? ['.12.', '1233', '3444'] : ['....', '.22.', '2344']); }); }
  /* A lantern on a hook, dark by day. */
  function lantern(p, o, x, y) { p.rect(x, y - 2, 1, 2, 'k'); p.stamp(x - 1, y, o.night ? ['kvk', 'vXv', 'xwx', 'kbk'] : ['kbk', 'cec', 'cec', 'kbk']); }
  var STONE = 'w12334', WOOD = 'edccb';
  /* From the front: an arch of cut stones, or three thick logs, and behind it the dark. */
  function front(px, o, wood, done) {
    var cx = 16, base = 35, high = 22, half = 7; if (done < 0.35) { high = 9 + done * 20; half = 5; }
    layer(px, o, 0, function (p) {
      area(p, 0, 8, 32, 28, function (x, y) {                                // the hole
        var u = Math.abs(x + 0.5 - cx), top = base - high, r = half, arch = y < top + r ? Math.sqrt(Math.max(0, r * r - (top + r - y) * (top + r - y))) : r; if (wood) arch = y < top ? -1 : r; if (u > arch || y > base) return null;
        var deep = (y - top) / high; return o.night && deep > 0.35 && u < r - 2 && done >= 1 ? (deep > 0.8 ? 't' : hash(x >> 1, y >> 1, 3) < 0.3 ? 'a' : 'K') : deep > 0.86 ? '4' : u > r - 1.6 ? 'K' : 'k';
      });
    });
    if (done < 0.35) { rubble(px, o, [[5, 32], [22, 31], [25, 33], [2, 33]]); return; }
    layer(px, o, 1, function (p) {
      var top = base - high, f = done < 1 ? 0.6 : 1;
      if (wood) {
        area(p, cx - half - 4, top - 1 + Math.round((1 - f) * 12), 4, high + 2 - Math.round((1 - f) * 12), function (x, y) { return tone(WOOD, x - cx + half + 4 + (hash(3, y >> 1, 7) < 0.2 ? 1 : 0)); }); area(p, cx + half, top - 1, 4, high + 2, function (x, y) { return tone(WOOD, x - cx - half + (hash(5, y >> 1, 7) < 0.2 ? 1 : 0)); });
        if (done >= 1) { area(p, cx - half - 6, top - 5, half * 2 + 12, 5, function (x, y) { return tone('edccb', y - top + 5 + (hash(x >> 2, 2, 8) < 0.25 ? 1 : 0)); }); p.rect(cx - half - 7, top - 4, 1, 3, 'E').rect(cx + half + 6, top - 4, 1, 3, 'b'); }
      } else area(p, 0, 0, 32, 36, function (x, y) {
        var dx = x + 0.5 - cx, dy = y - (top + half), r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), side = y >= top + half; if (y > base + 1 || (done < 1 && !side && dx > 1)) return null;
        if (side) { var u = Math.abs(dx) - half; if (u < 0 || u >= 5) return null; var row = Math.floor(y / 5); return y % 5 === 4 || (u > 1.5 && u < 2.6 && row % 2) ? tone('3445', dx > 0 ? 1 : 0) : tone(STONE, 1.4 + (dx > 0 ? 1.4 : 0) + (hash(row, dx > 0 ? 1 : 0, 5) < 0.3 ? 0.8 : 0)); }
        if (r < half || r >= half + 5) return null; var n = (a + Math.PI) / Math.PI * 7, k = Math.floor(n); if (n - k < 0.13) return '4'; return k === 3 && r > half + 0.5 ? (r > half + 4 ? '1' : 'w') : tone(STONE, 1.2 + (dx > 0 ? 1.2 : 0) + (hash(k, 4, 5) < 0.4 ? 0.8 : 0) + (r < half + 1 ? 1 : 0));          // wedge stones, and a light one in the middle
      });
    });
    if (done >= 1) layer(px, o, 0, function (p) { lantern(p, o, cx - half - 6 + (wood ? 0 : -1), 19); lantern(p, o, cx + half + 6 + (wood ? 0 : 1), 19); });
    rubble(px, o, done < 1 ? [[3, 32], [24, 33], [27, 31]] : [[1, 33], [28, 33]]);
  }
  /* From behind: a path comes down out of the meadow between two low walls, and goes into the dark under an arch of which one only sees the back. */
  function behind(px, o, wood, done) {
    var snowy = o.season === 3, top = done < 1 ? 22 : 10;
    area(px, 6, top, 20, 47 - top, function (x, y) {
      var d = (y - 10) / 36, u = Math.abs(x - 15.5), w = 4.6 + d * 3.4 - (hash(x >> 1, y >> 1, 4) < 0.3 ? 0.8 : 0), r = hash(x, y, 5); if (u > w || (y < top + 3 && r < 0.45)) return null;
      return d > 0.9 ? 'k' : d > 0.78 ? 'K' : d > 0.68 ? '5' : d > 0.58 ? '4' : snowy ? (r < 0.2 ? 'O' : 'w') : r < 0.1 ? 'e' : r < 0.4 ? '3' : '2';
    });
    layer(px, o, 1, function (p) {
      [[4, 0], [24, 1.2]].forEach(function (q) { area(p, q[0], done < 1 ? 34 : 24, 4, done < 1 ? 14 : 24, function (x, y) { return wood ? tone(WOOD, x - q[0] + q[1]) : (y % 5 === 4 ? '4' : tone(STONE, 1.2 + q[1] + (hash(y / 5 | 0, q[0], 6) < 0.3 ? 1 : 0))); }); });
      if (done >= 1) area(p, 2, 36, 28, 15, function (x, y) {
        var dx = (x - 15.5) / 14, dy = (y - 50) / 13, r = Math.sqrt(dx * dx + dy * dy), n; if (wood) return y < 41 ? null : tone('eddcb', (y - 41) / 2 + (hash(x >> 3, y >> 2, 8) < 0.3 ? 1 : 0)); if (r > 1) return null; if (r < 0.56) return hash(x >> 1, y, 7) < 0.25 ? '4' : '3';
        n = Math.atan2(dy, dx) / Math.PI * 9 + 9; return n - Math.floor(n) < 0.16 ? '4' : tone('w1234', 1 + (r < 0.68 ? 1.4 : 0) + (dx > 0.2 ? 0.8 : 0) + (hash(Math.floor(n), 2, 5) < 0.3 ? 0.6 : 0));
      });
    });
    if (done >= 1) layer(px, o, 0, function (p) { lantern(p, o, 2, 27); lantern(p, o, 29, 27); }); else rubble(px, o, [[1, 46], [25, 45], [20, 47]]);
  }
  /* From the side: the hole looks to the left, the rock is on the right. Mirrored for the other direction. */
  function aside(px, o, wood, done) {
    layer(px, o, 1, function (p) {
      area(p, 11, 12, 10, 23, function (x, y) { var lean = (y - 12) * 0.12, e = 11 + Math.pow((23 - y) / 11, 2) * 1.5; if (x < e || (done < 0.35 && y < 24)) return null; return x < e + 2 + lean ? 'K' : 'k'; });
      area(p, 7, done < 1 ? 20 : 8, 5, done < 1 ? 16 : 28, function (x, y) { return wood ? tone(WOOD, x - 7 + (hash(9, y >> 1, 3) < 0.2 ? 1 : 0)) : (y % 5 === 4 ? '4' : tone(STONE, (x - 7) * 0.6 + 0.6 + (hash(y / 5 | 0, 3, 6) < 0.3 ? 1 : 0))); });
      if (done >= 1) area(p, 6, 5, 18, 6, function (x, y) { return wood ? tone('edccb', y - 5) : ((x + (y > 7 ? 3 : 0)) % 6 === 0 ? '4' : tone('w1234', y - 5 + (x > 16 ? 0.7 : 0))); });
    });
    if (done >= 1) layer(px, o, 0, function (p) { lantern(p, o, 5, 15); }); rubble(px, o, [[2, 33], [6, 32]]);
  }
  function mouth(wood) {
    return function (px, o) {
      var s = (o.b && o.b.state !== undefined ? o.b.state : o.state) || 0, done = o.raw ? o.done || 0 : 1, p, x, y; if (o.raw && done >= 1) done = 0.99;
      if (s === 1) { px.w = 32; px.h = 52; px.d = new Array(32 * 52).fill('.'); }
      if (s === 0) front(px, o, wood, done); else if (s === 1) behind(px, o, wood, done); else if (s === 2) aside(px, o, wood, done);
      else { p = new G.Px(px.w, px.h); aside(p, o, wood, done); for (y = 0; y < px.h; y++) for (x = 0; x < px.w; x++) px.set(px.w - 1 - x, y, p.get(x, y)); }
    };
  }
  [['w_mouthw', true], ['w_mouths', false]].forEach(function (q) { G.defBuild(q[0], { sw: 32, sh: 37, line: false, snow: false, lights: [[8, 21, 1.6], [24, 21, 1.6]], draw: mouth(q[1]) }); });
  var look = G._.buildLook, site = G.art.builds.site, plain = site.draw;
  G._.buildLook = function (b) { return b.k === 'portal_w' ? 'w_mouthw' : b.k === 'portal_s' ? 'w_mouths' : look(b); };
  site.draw = function (px, o) { if (!/^portal_/.test(o.what || '')) { plain(px, o); return; } px.w = 32; px.h = 37; px.d = new Array(32 * 37).fill('.'); mouth(o.what === 'portal_w')(px, Object.assign({}, o, { raw: 1 })); };

  /* ---- small, for lists, notices and cards ---- */
  function small(id, draw) { G.defIcon(id, function () { var p = new G.Px(16, 16); draw(p); return p; }); }
  function peak(p, x0, top, w, left, right) { for (var y = top; y < 15; y++) { var h = (y - top) / (15 - top) * w / 2; for (var x = Math.round(x0 - h); x <= x0 + h; x++) p.set(x, y, y < top + 2 ? 'w' : x < x0 ? left : right); } }
  small('pass_cut', function (p) { peak(p, 3, 3, 12, '1', '3'); peak(p, 12, 2, 12, '1', '3'); area(p, 6, 4, 4, 11, function (x, y) { var w = 1 + (y - 4) / 9; return Math.abs(x - 7.5) < w ? (y < 7 ? 'O' : (x + y) % 5 === 0 ? 'd' : 'e') : null; }); p.outline(); });
  ['portal_w', 'portal_s'].forEach(function (id, i) { small(id, function (p) { peak(p, 8, 1, 17, '2', '4'); area(p, 3, 5, 10, 10, function (x, y) { var u = Math.abs(x - 7.5), r = y < 9 ? Math.sqrt(Math.max(0, 16 - (9 - y) * (9 - y))) : 4; return u > r + 0.6 ? null : u > r - 1 ? (i ? '1' : 'd') : 'k'; }); p.set(7, 12, 'x').set(8, 12, 'v').set(7, 13, 'v'); p.outline(); }); });
  small('dig', function (p) { peak(p, 8, 4, 14, '2', '4'); p.line(4, 12, 11, 5, 'c'); p.line(8, 3, 13, 8, '1'); p.outline(); });
})();
