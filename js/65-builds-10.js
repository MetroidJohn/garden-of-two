/* Garden of Two — pictures for when the earth moves: a bell and a lookout, what a house looks like after a quake, a twister, a flood or a heavy sky, and what js/74-disaster-view.js
   puts into the world: the funnel, the mountain, flames, black trees, rocks on their way down. Also the small signs for the chronicle (wo_quake ...). Only pictures here, made
   out of palette letters; nothing in this file knows when they are needed. */
(function () {
  'use strict';
  var hash = G.hash, TAU = Math.PI * 2, Art = G._.woeArt = {};
  function tone(row, v) { return row.charAt(G.clamp(Math.round(v), 0, row.length - 1)); }
  function each(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } return px; }
  function soft(x, s) { var i = Math.floor(x), u = x - i; u = u * u * (3 - 2 * u); return hash(i, s, 41) * (1 - u) + hash(i + 1, s, 41) * u; }

  /* ================================================================ signs, 16 x 16 */
  function pic(id, draw) { var p = new G.Px(16, 16), rows = [], y; draw(p); for (y = 0; y < 16; y++) rows.push(p.d.slice(y * 16, y * 16 + 16).join('')); G.defIcon(id, rows); }
  function bolt(p, x, y) { p.rect(x + 2, y, 3, 2, 'x').rect(x + 1, y + 2, 3, 2, 'v').rect(x + 1, y + 4, 4, 1, 'x').rect(x + 2, y + 5, 2, 1, 'v').rect(x + 1, y + 6, 2, 1, 'v').set(x + 1, y + 7, 'u'); }
  function cloud(p, x, y, c, d) { p.disc(x + 3, y + 3, 2.4, c).disc(x + 7, y + 2, 2.9, c).disc(x + 10, y + 4, 2, c).rect(x + 2, y + 4, 10, 2, c).rect(x + 2, y + 5, 10, 1, d); }
  pic('wo_quake', function (p) {
    p.rect(1, 10, 14, 5, 'c').rect(1, 10, 14, 1, 'i').rect(1, 11, 14, 1, 'd'); p.rect(3, 5, 6, 5, 'E').poly([[2, 5], [6, 1], [10, 5]], 'q').rect(5, 7, 2, 3, 'a').rect(9, 6, 1, 4, 'e');
    [[9, 3], [8, 4], [8, 5], [9, 6], [9, 7], [8, 8], [8, 9], [9, 10], [10, 11], [9, 12], [9, 13], [10, 14]].forEach(function (q) { p.set(q[0], q[1], 'k'); }); p.rect(9, 11, 2, 1, 'k').rect(10, 12, 1, 2, 'k'); p.set(12, 4, 'x').set(13, 6, 'x').set(1, 7, 'x').set(13, 8, 'v');
  });
  pic('wo_tremor', function (p) { p.rect(4, 6, 8, 6, 's').rect(4, 6, 8, 1, 'S').rect(10, 7, 2, 5, 't').rect(5, 12, 6, 1, 't').rect(12, 7, 2, 1, 's').rect(13, 8, 1, 2, 's').rect(12, 10, 1, 1, 's').rect(5, 6, 6, 1, 'o').set(6, 4, 'o').set(9, 3, 'o'); p.rect(1, 6, 1, 3, 'x').rect(2, 9, 1, 3, 'x').rect(14, 3, 1, 3, 'x').rect(2, 14, 12, 1, 'c'); });
  pic('wo_eruption', function (p) {
    p.poly([[1, 14], [6, 6], [9, 6], [14, 14]], '4').poly([[1, 14], [6, 6], [7, 6], [5, 14]], '3').rect(1, 14, 14, 1, '5'); p.rect(6, 6, 4, 1, 'x').rect(7, 7, 2, 2, 'v').rect(7, 9, 1, 2, 'u').rect(8, 9, 1, 4, 'u').set(6, 10, 'u').set(9, 12, 't');
    p.disc(7, 3, 2, '2').disc(10, 2, 1.8, '3').disc(4, 3, 1.4, '3').rect(7, 4, 2, 2, 'v').set(5, 5, 'x').set(11, 5, 'u').set(12, 7, 'v');
  });
  pic('wo_twister', function (p) { [[2, 12, 0], [3, 11, 1], [3, 10, 1], [4, 9, 2], [5, 8, 1], [6, 6, 2], [6, 5, 2], [6, 5, 3], [7, 4, 2], [7, 3, 3], [7, 2, 3], [6, 2, 3], [6, 2, 4]].forEach(function (r, y) { p.rect(r[0], y + 1, r[1], 1, y % 3 === 1 ? '1' : '2').rect(r[0] + Math.floor(r[1] * 0.6), y + 1, Math.ceil(r[1] * 0.4), 1, y % 3 === 2 ? '4' : '3'); }); p.rect(3, 14, 9, 1, 'd').set(2, 13, 'e').set(12, 13, 'e').rect(11, 9, 2, 1, 'c').set(3, 8, 'i').set(13, 11, 'q'); });
  pic('wo_flood', function (p) { p.poly([[2, 7], [7, 2], [12, 7]], 'q').rect(3, 7, 9, 4, 'E').rect(6, 8, 3, 3, 'a').rect(11, 7, 1, 4, 'e').rect(10, 2, 2, 3, 'c'); p.rect(1, 10, 14, 5, 'n').rect(1, 12, 14, 3, 'm'); [1, 2, 6, 7, 8, 12, 13].forEach(function (x) { p.set(x, 10, 'O'); }); [4, 5, 10, 11].forEach(function (x) { p.set(x, 9, 'O'); p.set(x, 10, 'o'); }); p.rect(3, 13, 3, 1, 'n').rect(9, 14, 4, 1, 'n'); });
  pic('wo_wave', function (p) { p.poly([[1, 14], [1, 11], [4, 6], [8, 3], [11, 3], [9, 6], [9, 9], [12, 12], [14, 13], [14, 14]], 'm').poly([[2, 13], [3, 9], [6, 5], [9, 4], [7, 7], [7, 10], [9, 13]], 'n'); p.rect(8, 2, 4, 1, 'O').rect(11, 3, 2, 1, 'w').rect(12, 4, 2, 1, 'O').set(13, 5, 'w').set(12, 6, 'O').rect(6, 3, 2, 1, 'O').rect(4, 5, 2, 1, 'o').set(3, 7, 'o').set(10, 5, 'w').set(14, 8, 'O').rect(1, 14, 14, 1, 'l').rect(11, 13, 3, 1, 'O'); });
  pic('wo_storm', function (p) { cloud(p, 1, 1, '3', '4'); bolt(p, 6, 7); [[2, 9], [4, 11], [2, 13], [12, 8], [13, 11], [11, 13]].forEach(function (q) { p.rect(q[0], q[1], 1, 2, 'o'); }); });
  pic('wo_fire', function (p) { p.poly([[8, 1], [12, 7], [13, 10], [11, 14], [5, 14], [3, 10], [5, 6], [6, 8]], 'u').poly([[8, 5], [10, 9], [10, 13], [6, 13], [5, 10], [7, 9]], 'v').poly([[8, 8], [9, 11], [8, 13], [7, 13], [6, 11]], 'x').set(3, 4, 'v').set(12, 3, 'u').rect(4, 14, 8, 1, 'a').set(7, 12, 'X'); });
  pic('wo_drought', function (p) { p.disc(11, 4, 2.6, 'v').disc(10.6, 3.6, 1.4, 'x').set(11, 0, 'v').set(15, 4, 'v').set(7, 4, 'v').set(8, 1, 'v').set(14, 1, 'v').set(14, 7, 'v'); p.rect(1, 9, 14, 6, 'd').rect(1, 9, 14, 1, 'e'); [[4, 9], [4, 10], [5, 11], [5, 12], [4, 13], [4, 14], [6, 11], [7, 11], [8, 12], [9, 12], [10, 11], [10, 10], [10, 9], [11, 13], [10, 13], [12, 14], [2, 12], [3, 12], [13, 11], [12, 12]].forEach(function (q) { p.set(q[0], q[1], 'b'); }); p.rect(2, 5, 1, 4, 'c').set(1, 5, 'c').set(3, 6, 'c'); });
  pic('wo_blizzard', function (p) { cloud(p, 1, 0, '1', '2'); [[3, 8], [8, 7], [12, 9], [5, 11], [10, 12], [2, 13], [13, 13], [7, 14]].forEach(function (q, i) { p.set(q[0], q[1], 'w'); if (i % 2 === 0) { p.set(q[0] - 1, q[1], 'O').set(q[0] + 1, q[1], 'O').set(q[0], q[1] - 1, 'O').set(q[0], q[1] + 1, 'O'); } }); });
  pic('wo_slide', function (p) { p.poly([[1, 1], [6, 2], [14, 14], [1, 14]], 'c').poly([[1, 1], [3, 1], [6, 14], [1, 14]], 'd').rect(1, 14, 14, 1, 'b').rect(1, 1, 5, 1, 'i'); p.disc(9, 5, 1.9, '2').disc(12, 9, 1.6, '3').disc(7, 10, 1.4, '3').set(8, 4, '1').set(11, 8, '1').set(12, 4, 'e').set(13, 6, 'e').set(6, 7, '4').rect(8, 6, 3, 1, '3'); });

  pic('warnbell', function (p) { p.poly([[2, 4], [7, 0], [8, 0], [13, 4]], 'e').rect(2, 4, 12, 1, 'c').rect(3, 5, 1, 10, 'd').rect(12, 5, 1, 10, 'c').rect(6, 6, 4, 4, 'v').rect(5, 10, 6, 2, 'v').rect(6, 6, 1, 5, 'x').rect(9, 7, 1, 4, 'u').rect(5, 11, 6, 1, 'u').rect(7, 12, 2, 1, '5').rect(2, 15, 3, 1, '3').rect(11, 15, 3, 1, '3'); });
  pic('lookout', function (p) { p.poly([[2, 4], [7, 0], [8, 0], [13, 4]], 'e').rect(2, 4, 12, 1, 'c').rect(3, 7, 10, 2, 'd').rect(3, 7, 10, 1, 'E').rect(4, 5, 1, 2, 'c').rect(11, 5, 1, 2, 'c').rect(7, 5, 2, 2, '3').line(4, 9, 2, 15, 'c').line(11, 9, 13, 15, 'b').line(4, 11, 12, 14, 'b').rect(7, 9, 1, 7, 'd').rect(9, 9, 1, 7, 'c').rect(7, 11, 3, 1, 'e').rect(7, 13, 3, 1, 'e'); });

  /* ================================================================ a bell for bad days, and a seat on four long legs */
  G.defBuild('warnbell', { sw: 22, sh: 40, draw: function (px, o) {
    px.rect(3, 12, 2, 26, 'c').rect(3, 12, 1, 26, 'd').rect(17, 12, 2, 26, 'b').rect(17, 12, 1, 26, 'c').rect(3, 12, 16, 2, 'd').rect(3, 13, 16, 1, 'b').rect(5, 30, 12, 1, 'b');
    px.poly([[1, 11], [10, 3], [12, 3], [20, 11]], 'c'); each(px, 1, 3, 20, 9, function (x, y) { return px.get(x, y) === 'c' ? (y % 3 === 0 ? 'b' : x < 11 ? (hash(x >> 1, y, 3) < 0.3 ? 'E' : 'e') : hash(x >> 1, y, 4) < 0.3 ? 'c' : 'd') : null; });
    px.rect(10, 14, 2, 2, '5').disc(11, 19, 3.4, 'v').rect(7, 21, 8, 3, 'v').rect(6, 24, 10, 2, 'u').rect(8, 17, 2, 6, 'x').rect(8, 18, 1, 3, 'X').rect(13, 18, 2, 6, 't').rect(6, 24, 4, 1, 'x').rect(10, 26, 2, 2, '5').rect(11, 27, 1, 7, 'e').set(11, 34, 'r').set(10, 34, 'q'); px.rect(1, 37, 6, 2, '3').rect(15, 37, 6, 2, '3').rect(1, 37, 3, 1, '1').rect(15, 37, 3, 1, '2');
  } });
  G.defBuild('lookout', { sw: 30, sh: 62, lights: [[14, 14, 2.6]], draw: function (px, o) {
    px.line(6, 26, 3, 59, 'c').line(7, 26, 4, 59, 'd').line(22, 26, 25, 59, 'b').line(23, 26, 26, 59, 'a').line(11, 26, 10, 57, 'b').line(18, 26, 19, 57, 'b'); px.line(6, 36, 23, 46, 'b').line(23, 36, 5, 46, 'c').line(5, 46, 24, 57, 'b').line(24, 46, 4, 57, 'c');
    px.rect(13, 27, 1, 32, 'd').rect(16, 27, 1, 32, 'c'); for (var y = 29; y < 59; y += 4) px.rect(13, y, 4, 1, 'e'); px.rect(3, 23, 24, 3, 'd').rect(3, 23, 24, 1, 'E').rect(3, 25, 24, 1, 'b'); px.rect(4, 15, 1, 8, 'd').rect(25, 15, 1, 8, 'c').rect(4, 17, 22, 1, 'e').rect(4, 20, 22, 1, 'c').rect(8, 5, 1, 10, 'c').rect(21, 5, 1, 10, 'b');
    px.poly([[2, 10], [14, 1], [15, 1], [27, 10]], 'e'); each(px, 2, 1, 26, 10, function (x, y) { return px.get(x, y) === 'e' ? tone('EEedcc', (x - 2) / 5 + (y % 3 === 0 ? 1.4 : 0) + (hash(x >> 1, y, 5) - 0.5)) : null; }); if (o.night) px.rect(13, 13, 3, 3, 'x').set(14, 12, 'v'); else px.rect(13, 13, 3, 3, '3').set(13, 13, '1');
  } });

  /* ================================================================ what a house looks like afterward
     G.Px.batter (js/60-art.js) knocks charred holes into it: that is right for fire and fighting. The ground, the wind, the water and a heavy sky each leave a mark of their own. */
  G._.woeBatter = function (px, n, id) {
    var b = G.S && G.byId(G.S.builds, id), k = b && b.hurtBy, first, i, x, y, c, w = px.w, h = px.h, len, cx, cy, r, d; if (!k || k === 'fire') return false;
    first = px.d.findIndex(function (c) { return c !== '.'; }); if (first < 0) return true; first = Math.floor(first / w);
    if (k === 'flood' || k === 'wave') {                                       // a line on the wall, and mud below it
      len = 5 + n * 3; for (x = 0; x < w; x++) for (y = h - 1 - len + Math.round(hash(x >> 2, id, 3)); y < h; y++) { c = px.get(x, y); if (c === '.' || c === 'k') continue; if (y < h - len + 1) px.set(x, y, 'd'); else if ((x + y) % 2 || hash(x, y, 5) < 0.45) px.set(x, y, hash(x >> 1, y, 6) < 0.3 ? 'b' : 'c'); } return true;
    }
    if (k === 'quake' || k === 'tremor' || k === 'slide') {
      if (n > 1) px.crumble(0.05 * n, id); for (i = 0; i < 1 + n; i++) {
        x = Math.round(w * (0.18 + 0.64 * hash(i, id, 31))); for (y = first; y < h && px.get(x, y) === '.'; y++); len = (h - first) * (0.28 + 0.16 * n + 0.2 * hash(i, id, 32));
        for (d = 0; d < len && y + d < h - 1; d++) { c = px.get(x, y + d); if (c !== '.') { px.set(x, y + d, 'k'); if (n > 1 && hash(x, d, 33) < 0.6 && px.get(x + 1, y + d) !== '.') px.set(x + 1, y + d, 'K'); if (px.get(x - 1, y + d) !== '.' && px.get(x - 1, y + d) !== 'k' && hash(d, x, 34) < 0.5) px.set(x - 1, y + d, 'e'); } if (hash(d, i + id, 35) < 0.55) x += hash(d, i + id, 36) < 0.5 ? -1 : 1; }
      }
      for (i = 0; i < 2 + n * 3; i++) { x = Math.round(w * hash(i, id, 37)); y = h - 2 - Math.floor(hash(i, id, 38) * 2); px.rect(x, y, 2, 1, '3').set(x, y, i % 2 ? '1' : 'd'); } return true;
    }
    /* a piece of the roof is missing, and one can see the beams */
    for (i = 0; i < n; i++) {
      cx = w * (i === 0 ? 0.34 + 0.3 * hash(i, id, 41) : 0.16 + 0.68 * hash(i, id, 41)); cy = first + (h - first) * (0.12 + 0.24 * hash(i, id, 42)); r = 4 + n * 1.4 + 3 * hash(i, id, 43);
      for (y = Math.floor(cy - r); y <= cy + r * 0.8; y++) for (x = Math.floor(cx - r * 1.5); x <= cx + r * 1.5; x++) { c = px.get(x, y); if (c === '.' || c === 'k') continue; d = Math.sqrt((x - cx) * (x - cx) / 2.25 + (y - cy) * (y - cy)) / r + (hash(x >> 1, y >> 1, 44) - 0.5) * 0.36; if (d < 0.74) px.set(x, y, (x - Math.round(cx)) % 5 === 0 ? 'c' : y === Math.round(cy) ? 'b' : (x + y) % 5 === 0 ? 'K' : 'k'); else if (d < 1) px.set(x, y, k === 'eruption' ? '3' : k === 'blizzard' ? 'w' : (x + y) % 2 ? 'E' : 'c'); }
    }
    return true;
  };

  /* ================================================================ the funnel
     TURN pictures for one turn. Wide and gray in the cloud, thin and brown on the ground, with bands that run up around it. Its foot is at FOOT. */
  Art.TURN = 12; Art.FW = 116; Art.FH = 158; Art.FOOT = [58, 154];
  Art.funnel = function (f) {
    var px = new G.Px(Art.FW, Art.FH), turn = f / Art.TURN * TAU, H = 154, x, y, u, half, c, v, a, b, s, brown;
    for (y = 0; y < H; y++) {
      u = y / (H - 1); half = 4 + 40 * Math.pow(1 - u, 1.7) + 9 * Math.pow(1 - u, 0.55); c = 58 + Math.sin(u * 5.6 + 0.5 + Math.sin(turn) * 0.3) * 8 * Math.pow(Math.sin(Math.PI * Math.min(0.999, u)), 0.6);
      for (x = Math.ceil(c - half); x <= c + half; x++) {
        v = (x - c) / half; if (v < -1 || v > 1) continue; a = Math.asin(v); b = Math.sin(y * 0.33 + a * 1.1 - turn * 2 + Math.sin(y * 0.09) * 1.4); s = 1.7 + v * 1.45 + (b > 0.5 ? -0.95 : b < -0.62 ? 1.05 : 0) + (hash(x >> 1, y + f * 3, 5) - 0.5) * 0.7;
        if (Math.abs(v) > 0.88 && (x + y + f) % 2) continue; if (u < 0.2 && hash(x >> 1, y >> 1, 7) > u / 0.17) continue; brown = hash(x >> 1, y >> 1, 6) < (u - 0.46) * 2.1; px.set(x, y, tone(brown ? 'Eedccb' : '1233455', s));
      }
    }
    return px;
  };
  /* What goes around in it. */
  Art.bits = { plank: G.Px.rows(['eeeeeee', 'ddcdddc']).outline(), straw: G.Px.rows(['.xvx.', 'xvxvx', '.vuv.']), hat: G.Px.rows(['..dd..', '..de..', 'cccccc']).outline(), leaf: G.Px.rows(['ii.', '.ih', '..h']), tile: G.Px.rows(['rrq', 'rqq']).outline(), bough: G.Px.rows(['.i...i.', 'ihc.ih.', '..cccc.', '.ih..cc']), wash: G.Px.rows(['w.w1.', 'www11', '.ww1.', '.w11.']).outline() };

  /* ================================================================ the mountain. hot: 0 asleep, 1 stirring, 2 open. Its foot is on the bottom row. */
  Art.CW = 264; Art.CH = 168; Art.RIM = 30;
  Art.cone = function (hot, snowy) {
    var W = Art.CW, H = Art.CH, mid = W / 2, top = Art.RIM, px = new G.Px(W, H), x, y, d, t, yy, q, g, s, k, i, line, c;
    for (x = 2; x < W - 2; x++) {
      d = Math.abs(x - mid); if (d < 17) yy = top + (1 - (d / 17) * (d / 17)) * 5 + (hash(x >> 1, 1, 3) - 0.5) * 2; else { t = (d - 17) / (mid - 19); yy = top + Math.pow(t, 0.74) * (H - top - 3) + (soft(x / 9, 3) - 0.5) * 9 * Math.min(1, t * 4); }
      for (y = Math.round(yy); y < H; y++) {
        q = (x - mid) / (y - top + 22); g = soft(q * 13 + 40, 5) * 0.65 + soft(q * 31 + 90, 6) * 0.35; s = 2.2 + q * 1.5 + (g - 0.5) * 4.4 + (hash(x >> 1, y >> 1, 8) - 0.5) * 0.9;
        k = (H - y) / 20; if (k < 1 && hash(x >> 1, y >> 1, 9) > k * 1.25) continue; c = tone('23345Kk', s); if (y > H - 52 && hash(x >> 1, y >> 1, 10) < (y - H + 52) / 70) c = tone('dcbbaa', s - 0.6);
        if (snowy && !hot && y < top + 20 + soft(x / 5, 11) * 16 && y < yy + 26) c = tone('ww1O23', s - 0.4); if (y === Math.round(yy)) c = 'k'; px.set(x, y, c);
      }
    }
    if (hot) { for (x = mid - 15; x <= mid + 15; x++) for (y = top - 1; y < top + 8; y++) if (px.get(x, y) !== '.' && px.get(x, y - 1) !== '.') px.set(x, y, hot > 1 ? tone('Xxvvu', Math.abs(x - mid) / 4 + (hash(x, y, 12) - 0.5) * 2) : y > top + 3 ? tone('utq5', Math.abs(x - mid) / 5) : px.get(x, y)); }
    if (hot > 1) [[-0.42, 0.8], [0.16, 0.97], [0.62, 0.62], [-0.05, 0.45]].forEach(function (l, n) {          // where it runs down
      for (y = top + 4; y < top + (H - top) * l[1]; y++) { line = mid + (y - top + 10) * (l[0] + Math.sin(y * 0.11 + n * 2) * 0.05) + Math.sin(y * 0.23 + n) * 2; d = 2.2 + (y - top) * 0.022 + hash(y >> 2, n, 13) * 1.6; for (x = Math.floor(line - d); x <= line + d; x++) if (px.get(x, y) !== '.') { s = Math.abs(x - line) / d * 3 + (y - top) / (H - top) * 1.6 + (hash(x >> 1, y >> 1, 14) - 0.5) * 1.6; px.set(x, y, tone('Xxvuutq', s)); } }
    });
    return px;
  };
  /* The same mountain as a sign, for the map and the planet. */
  Art.sign = function (hot, small, night) {
    var n = small ? 6 : 10, px = new G.Px(n * 2 + 5, n + 2), mid = n + 2, y, h, x, c, li = night ? '4' : '2', da = night ? 'K' : '5'; for (y = 0; y < n; y++) { h = 1.5 + y * (small ? 0.95 : 1) + (y > n - 3 ? 1 : 0); for (x = Math.ceil(mid - h); x <= mid + h; x++) { c = x < mid ? (hash(x, y, 3) < 0.2 ? '3' : li) : hash(x, y, 4) < 0.24 ? '4' : da; if (!hot && y < 2) c = x < mid ? 'w' : '1'; px.set(x, y + 1, c); } }
    if (hot) { px.rect(mid - 1, 1, 3, 1, hot > 1 ? 'x' : 'u'); if (hot > 1) for (y = 1; y < n - 1; y++) { px.set(mid + Math.round(Math.sin(y * 1.1) * 0.9), y + 1, y < n / 2 ? 'v' : 'u'); if (!small && y > 3) px.set(mid - 2 - (y >> 2), y + 1, 'u'); } } return px.outline();
  };
  /* One billow of smoke, lit from the upper left. ink: three or four letters from light to dark. */
  Art.puff = function (r, ink, seed) { var n = Math.ceil(r) * 2 + 3, c = (n - 1) / 2, px = new G.Px(n, n); return each(px, 0, 0, n, n, function (x, y) { var u = (x - c) / r, v = (y - c) / r, d = Math.sqrt(u * u + v * v) + (soft(Math.atan2(v, u) * 2.2 + 9, seed) - 0.5) * 0.3; return d > 1 ? null : d > 0.88 && (x + y) % 2 ? null : tone(ink, 0.9 + (u * 0.55 + v * 0.8) * (ink.length - 1) * 0.62 + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.8); }); };

  /* ================================================================ fire */
  Art.FLAMES = 6;
  Art.flame = function (w, h, f) {
    var px = new G.Px(w, h), x, y, top, u, c = (w - 1) / 2, s; for (x = 0; x < w; x++) {
      u = Math.abs(x - c) / (w / 2); top = h * (1 - (0.34 + 0.66 * Math.pow(1 - u, 0.8)) * (0.42 + 0.58 * soft(x / 3.1 + f * 3.7, f + 3)) * (0.75 + 0.25 * soft(x / 7 + f * 5, 9))); if (u > 0.95) continue;
      for (y = Math.ceil(top); y < h; y++) { s = Math.min(1, (y - top + 0.6) / (h * 0.5)) * (1 - u * u * 0.85); if (y === Math.ceil(top) && hash(x, f, 5) < 0.35) continue; px.set(x, y, tone('XxxvvuutqQ'.replace('Q', 'q'), 8.6 - s * 9.4 + (hash(x >> 1, (y >> 1) + f * 7, 4) - 0.5) * 1.7)); }
    }
    return px;
  };
  /* What is left of a tree, and of a bush. */
  Art.burnt = function (tall, seed) {
    var px = new G.Px(tall ? 26 : 16, tall ? 34 : 10), i, x, y, a; if (!tall) { for (i = 0; i < 9; i++) { x = 3 + hash(i, seed, 1) * 10; px.line(x, 9, x + (hash(i, seed, 2) - 0.5) * 5, 3 + hash(i, seed, 3) * 4, i % 3 ? 'k' : 'a'); } return px.set(7, 9, '4').set(10, 8, '3'); }
    px.rect(12, 12, 3, 21, 'k').rect(12, 14, 1, 18, 'a').rect(11, 30, 5, 3, 'k'); for (i = 0; i < 6; i++) { y = 24 - i * 3.6; a = i % 2 ? 1 : -1; px.line(13 + (a > 0 ? 1 : -1), y, 13 + a * (4 + hash(i, seed, 4) * 5), y - 4 - hash(i, seed, 5) * 4, 'k'); if (hash(i, seed, 6) < 0.6) px.line(13 + a * 3, y - 2, 13 + a * (5 + hash(i, seed, 7) * 4), y - 1, 'a'); }
    px.line(13, 12, 12 + hash(seed, 1, 8) * 3, 3, 'k').rect(12, 20, 1, 3, '4').set(13, 27, '3'); return px;
  };
  /* Rocks that have somewhere to be: n a size, f a quarter turn. */
  Art.rock = function (n, f) { var r = [3.4, 4.8, 6.4][n], s = Math.ceil(r) * 2 + 3, c = (s - 1) / 2, px = new G.Px(s, s); each(px, 0, 0, s, s, function (x, y) { var u = x - c, v = y - c, a = Math.atan2(v, u) - f * TAU / 4, d = Math.sqrt(u * u + v * v) / (r * (0.84 + 0.22 * soft(a * 1.6 + 7, n + 3))); return d > 1 ? null : tone('122345', 1.6 + (u * 0.5 + v * 0.8) / r * 2.2 + (hash(Math.round(Math.cos(a) * d * 3), Math.round(Math.sin(a) * d * 3), n) - 0.5) * 1.2); }); return px.outline(); };
  /* What stood here. */
  Art.rubble = function (w, h, seed) { var px = new G.Px(w * 16, h * 16), i, x, y, n = w * h * 7; for (i = 0; i < n; i++) { x = 2 + hash(i, seed, 1) * (w * 16 - 9); y = 4 + Math.sqrt(hash(i, seed, 2)) * (h * 16 - 9); if (i % 4 === 0) px.line(x, y, x + 6 + hash(i, seed, 3) * 8, y - 3 + hash(i, seed, 4) * 6, i % 8 ? 'c' : 'd'); else px.rect(x, y, 3 + (i % 3), 2 + (i % 2), i % 5 === 0 ? 't' : i % 3 ? '3' : '2').rect(x, y, 2, 1, i % 5 === 0 ? 's' : '1'); } return px.outline(); };
})();
