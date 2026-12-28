/* Garden of Two — pictures for when the earth moves: a bell and a lookout, what a house looks like after a quake, a twister, a flood or a heavy sky, and what js/74-disaster-view.js
   puts into the world: the funnel, the mountain, flames, black trees, rocks on their way down. Also the small signs for the chronicle (wo_quake ...). Only pictures here, made
   out of palette letters; nothing in this file knows when they are needed. */
(function () {
  'use strict';
  var hash = G.hash, TAU = Math.PI * 2, Art = G._.woeArt = {};
  function tone(row, v) { return row.charAt(G.clamp(Math.round(v), 0, row.length - 1)); }
  function each(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } return px; }
  function soft(x, s) { var i = Math.floor(x), u = x - i; u = u * u * (3 - 2 * u); return hash(i, s, 41) * (1 - u) + hash(i + 1, s, 41) * u; }

  function lay(px, draw) { return G._.lay(px, draw); }                 // a piece with its own colored line (js/65-builds-1.js)
  /* ================================================================ signs, 16 x 16: draw(p, f) paints picture f of n; what shakes, runs, falls or burns does so in the picture as well */
  function pic(id, n, ms, draw) { var p = new G.Px(16, 16), rows = [], y; draw(p, 0); for (y = 0; y < 16; y++) rows.push(p.d.slice(y * 16, y * 16 + 16).join('')); G.defIcon(id, rows, { n: n, ms: ms, film: function (px, f) { px.clear(); draw(px, f); } }); }
  /* A billow of cloud, 13 wide: three heads, lit from the left. tones light to dark. */
  function cloud(p, x, y, t) { p.disc(x + 3, y + 4, 2.6, t[1]).disc(x + 7, y + 3, 3.2, t[1]).disc(x + 10.4, y + 4.4, 2.3, t[2]).rect(x + 1, y + 5, 12, 2, t[2]).disc(x + 2.6, y + 3.4, 1.6, t[0]).disc(x + 6.2, y + 2, 1.9, t[0]).rect(x + 2, y + 6, 10, 1, t[3]); return p; }
  pic('wo_quake', 8, 80, function (p, f) {                             // a house torn in two
    var j = [0, 1, 0, -1, 0, 1, 0, 0][f], k = f < 6 ? 1 : 0; p.rect(1, 11, 7, 3, 'R').rect(1, 11, 7, 1, 'i').rect(1, 13, 7, 1, 'T').rect(9, 12, 6, 3, 'T').rect(9, 12, 6, 1, 'h').rect(9, 14, 6, 1, '@');
    p.stamp(2, 3 + (j < 0 ? 1 : 0), ['....tJ', '...ttJ', '..tJtt', '.tttJt', 'JtttWt', '.UUUYU', '.UoUYU', '.UnUYY']); p.stamp(9 + (j > 0 ? 1 : 0), 4 + k, ['tW...', 'tWW..', 'WtWW.', 'WWWVV', 'YZYZ.', 'Yk4Z.', 'YkZZ.']); p.set(8, 10 + k, 'k').set(8, 13, 'k'); if (f % 3 === 1) p.set(1, 9, 'Q').set(14, 6, 'Q');
  });
  pic('wo_tremor', 8, 90, function (p, f) {                            // a bowl that rattles on its shelf, the water in rings
    var j = [0, 1, 0, -1, 0, 1, 0, 0][f]; p.rect(1, 12, 14, 2, 'c').rect(1, 12, 14, 1, 'd').rect(1, 14, 14, 1, 'a'); p.stamp(3 + j, 5, ['JJttttttWV', 'JnnooonnmV', '.JttttWWV.', '.JtxtxtWV.', '..JttWWV..', '...tWWV...', '...JtWV...']); if (f % 4 < 2) p.set(6 + j, 6, 'O').set(9 + j, 6, 'O'); else p.rect(6 + j, 6, 4, 1, 'O'); if (f < 6) p.set(1, 7, 'x').set(1, 9, 'x').set(14, 7, 'x').set(14, 9, 'x'); if (f % 2 && f < 6) p.set(5, 3, 'O').set(10, 4, 'o');
  });
  pic('wo_eruption', 8, 130, function (p, f) {
    var y, h, x; for (y = 0; y < 8; y++) { h = 2 + y * 0.7; for (x = Math.ceil(7.5 - h); x <= 7.5 + h; x++) p.set(x, 7 + y, x < 7.5 - h * 0.2 ? (hash(x, y, 3) < 0.25 ? '4' : '3') : x < 7.5 + h * 0.5 ? '5' : 'I'); }
    [[4, 0], [9, 3], [6, 5]].forEach(function (q) { var a = (f / 8 + q[1] / 8) % 1; p.puff(q[0] + a * 3, 5 - a * 3.4, 1.4 + a * 1.4, '345'); }); p.rect(5, 6, 5, 1, 'v').rect(6, 6, 3, 1, 'X').rect(6, 7, 3, 1, 'x'); [[7, 8], [7, 9], [8, 10], [8, 11], [7, 12], [7, 13], [9, 8], [10, 9], [10, 10]].forEach(function (q, i) { p.set(q[0], q[1], (i + f) % 4 === 0 ? 'x' : i > 4 ? 'u' : 'v'); }); if (f % 4 === 1) p.set(3, 4, 'x').set(12, 3, 'v'); if (f % 4 === 2) p.set(2, 6, 'v').set(13, 6, 'u');
  });
  pic('wo_twister', 6, 90, function (p, f) {
    for (var y = 0; y < 13; y++) { var u = y / 12, half = 1 + 5.4 * Math.pow(1 - u, 1.3), c = 7.5 + Math.sin(u * 4.4 + 0.4) * 1.9; for (var x = Math.ceil(c - half); x <= c + half; x++) { var v = (x - c) / half, b = Math.sin(y * 1.25 + v * 1.7 - f / 6 * TAU); p.set(x, y + 1, tone('w1234', 1.6 + v * 1.5 + (b > 0.45 ? -1.3 : b < -0.5 ? 1 : 0))); } }
    p.rect(3, 14, 9, 1, 'R').set(4 + f % 3, 13, 'Q').set(11 - f % 3, 13, 'P'); [[2, 7, 'c'], [13, 5, 'q'], [12, 10, 'i']].forEach(function (q, i) { var a = f / 6 * TAU + i * 2; p.set(q[0] + Math.round(Math.cos(a)), q[1] + Math.round(Math.sin(a)), q[2]); });
  });
  pic('wo_flood', 8, 120, function (p, f) {
    p.stamp(2, 1, ['.......32..', '...tt..32..', '..tJtt.32..', '.tJttttWV..', 'tJtttWtWWV.', 'JttttWWtWVV', '.UUUUUYYZ..', '.UnoUUYYZ..', '.UmnUUYYZ..']); for (var x = 1; x < 15; x++) { var up = Math.sin(x * 1.1 - f / 8 * TAU); p.rect(x, 9, 1, 6, 'm').set(x, 9 + (up > 0.3 ? 0 : 1), 'O').set(x, 10 + (up > 0.3 ? 0 : 1), 'n'); if (up > 0.3) p.set(x, 9, 'O'); else p.set(x, 9, x > 2 && x < 13 ? p.get(x, 8) : '.'); if ((x * 3 + f) % 8 < 3) p.set(x, 12, 'n'); p.set(x, 14, 'l'); }
  });
  pic('wo_wave', 8, 130, function (p, f) {
    p.stamp(1, 2, ['.....wOw......', '...wOoonOw....', '..Oonnnn.wO...', '.Oonnmm...ow..', '.onnmm.....O..', 'Oonmm.......w.', 'onnmm.........', 'onnmml........', 'onnnmml.......', 'onnnnmmll...oO', 'oonnnnmmmlmnno', 'nnnnnnnnnnnnnn', 'mmmmmmmmmmmmmm']); [[3, 6], [5, 9], [7, 12], [10, 13], [2, 11]].forEach(function (q, i) { var k = (f + i * 2) % 8; if (k < 3) p.set(q[0] + k, q[1], 'O'); }); if (f % 4 < 2) p.set(12, 4, 'w').set(14, 8, 'O'); else p.set(13, 5, 'w').set(13, 9, 'O');
  });
  pic('wo_storm', 8, 110, function (p, f) {
    var hit = f === 1 || f === 3; [[2, 0], [4, 5], [12, 3], [13, 7], [10, 6]].forEach(function (q) { var y = 8 + (q[1] + f) % 7; p.set(q[0], y, 'o').set(q[0], y - 1, 'n'); }); cloud(p, 1, 1, hit ? '1223' : '2345'); p.stamp(6, 7, ['..xx.', '.xx..', '.xxx.', '..xv.', '.xv..', '.v...', '.u...'].map(function (r) { return hit ? r.replace(/[xvu]/g, 'X') : f === 0 || f > 3 ? r : r.replace(/[xvu]/g, 'v'); }));
  });
  pic('wo_fire', 8, 110, function (p, f) { p.limb([[3, 13], [12, 14]], 2, 'cba').limb([[12, 13], [4, 14]], 2, 'dcb'); G._.blaze(p, 7.5, 13, 10, 12, f + 2, 8, 3, 1); });
  pic('wo_drought', 8, 170, function (p, f) {
    var on = f % 8 < 4; p.disc(10.5, 4.5, 2.8, 'v').disc(10, 4, 1.8, 'x').set(9, 3, 'X'); [[10, 0], [14, 2], [15, 5], [13, 8], [6, 5], [7, 1]].forEach(function (q, i) { if ((i % 2 === 0) === on) p.set(Math.min(14, q[0]), Math.max(1, q[1]), 'v'); }); p.rect(1, 9, 14, 5, 'P').rect(1, 9, 14, 1, 'Q').rect(1, 14, 14, 1, 'R'); [[4, 9], [4, 10], [5, 11], [5, 12], [4, 13], [6, 11], [7, 11], [8, 12], [9, 12], [10, 11], [10, 10], [10, 9], [9, 13], [2, 12], [3, 12], [13, 11], [12, 12], [11, 12]].forEach(function (q) { p.set(q[0], q[1], '@'); }); p.set(3, 5, 'c').set(3, 6, 'c').set(3, 7, 'c').set(3, 8, 'b').set(2, 5, 'c').set(4, 6, 'c').set(5, 5, 'b').set(1, 4, 'b');
  });
  pic('wo_blizzard', 8, 120, function (p, f) { [[2, 0], [5, 4], [8, 1], [11, 5], [13, 2], [3, 6], [10, 3]].forEach(function (q, i) { var y = 8 + (q[1] + f) % 7, x = 1 + (q[0] + 13 - (f >> 1)) % 13; if (i % 3 === 0) p.set(x, y, 'w').set(x - 1, y, 'O').set(x + 1, y, 'O').set(x, y - 1, 'O').set(x, y + 1, 'O'); else p.set(x, y, 'w'); }); cloud(p, 1, 1, 'w123'); });
  pic('wo_slide', 8, 100, function (p, f) {
    for (var x = 1; x < 15; x++) { var top = x < 6 ? 2 + x * 0.3 : 3.8 + (x - 6) * 1.15; for (var y = Math.round(top); y < 15; y++) { var d = y - top; p.set(x, y, d < 1 && x < 7 ? 'i' : d < 1 ? 'Q' : hash(x, y, 4) < 0.1 ? 'T' : d < 4 ? 'P' : d < 8 ? 'R' : 'T'); } } [[0, 1.9, '2'], [3, 1.6, '3'], [6, 1.4, '2']].forEach(function (q) { var a = ((f + q[0]) % 8) / 8, x = 7 + a * 6, y = 3 + a * 8.4 - Math.abs(Math.sin(a * 9)) * 2.4; p.disc(x, y, q[1], '4').disc(x - 0.4, y - 0.4, q[1] - 0.7, q[2]).set(x - 1, y - 1, '1'); }); p.set(13, 13 - f % 2, 'Q');
  });
  pic('warnbell', 10, 100, function (p, f) {
    var by = [0, 1, 1, 0, -1, -1, 0, 0, 0, 0][f]; p.rect(2, 5, 2, 9, 'c').rect(2, 5, 1, 9, 'd').rect(12, 5, 2, 9, 'b').rect(12, 5, 1, 9, 'c'); p.stamp(5 + by, 5, ['..45..', '.xvut.', '.Xvut.', '.Xvut.', 'xxvuut', 'XxvuuW']); p.set(7 - by, 11, '5').set(8 - by, 11, '5'); p.stamp(1, 1, ['.....de.......', '...deeedc.....'.replace(/\.$/, '.'), '.deeeddcccb...', 'eeeedddcccbbb.', 'abbbbbbbbbbaaa']); if (f > 0 && f < 7) p.set(4, 8, 'x').set(11, 8, 'x');
  });
  pic('lookout', 12, 170, function (p, f) {
    p.line(4, 8, 2, 14, 'd').line(11, 8, 13, 14, 'b').line(4, 10, 12, 13, 'b').line(11, 10, 3, 13, 'c').rect(7, 9, 1, 6, 'e').rect(9, 9, 1, 6, 'd').rect(7, 10, 3, 1, 'e').rect(7, 12, 3, 1, 'e').rect(7, 14, 3, 1, 'e'); p.rect(2, 7, 12, 2, 'c').rect(2, 7, 12, 1, 'e'); p.rect(3, 4, 1, 3, 'c').rect(12, 4, 1, 3, 'b'); var x = f < 6 ? 7 : 8; p.rect(x - 1, 4, 3, 1, 'b').rect(x - 1, 5, 3, 1, '7').rect(x - 1, 6, 3, 1, 'r').set(f < 6 ? x - 1 : x + 1, 5, 'k'); p.stamp(1, 0, ['......ee......', '....eeeddc....', '..eeeeddccbb..', 'eeeeedddcccbbb']);
  });

  /* ================================================================ a bell for bad days, and a seat on four long legs */
  /* Snow on a small pointed roof: thick on the side of the light, its lower edge round. */
  function cap(p, x0, y0, x1, y1, inside, seed) { for (var x = x0; x <= x1; x++) { var end = y1; while (end > y0 && !inside(x, end)) end--; end -= 1 + Math.round(G._.brush.noise(x / 3.4, 1, seed) * 2.6); for (var y = y0; y <= end; y++) if (inside(x, y)) p.set(x, y, y === end ? 'O' : x > (x0 + x1) / 2 + 2 + (y - y0) * 0.3 ? '1' : 'w'); } return p; }
  /* The bell itself, hanging from (x, y), turned by `turn` around the place where it hangs. */
  function bell(px, x, y, turn) {
    var q = new G.Px(25, 25), r = [2, 2.6, 3, 3.3, 3.5, 3.6, 3.8, 4.1, 4.6, 5.4, 6], j, i; r.forEach(function (h, j) { for (i = -Math.floor(h); i <= h; i++) { var u = i / h; q.set(12 + i, 13 + j, j === 2 || j === 8 ? (u < -0.3 ? 'v' : u < 0.4 ? 'u' : 'W') : u < -0.62 ? 'x' : u < -0.2 ? 'X' : u < 0.24 ? 'x' : u < 0.62 ? 'v' : 'u'); } }); q.rect(6, 23, 13, 1, 'v').rect(6, 23, 5, 1, 'X').rect(15, 23, 4, 1, 't').rect(11, 12, 3, 1, '4');
    if (turn) q = q.turned(turn, 12, 12); return px.blit(q, x - 12, y - 12);
  }
  /* What stands behind it: boards in the shade, so that the bell can swing in front of them. Everything of the niche, 14 wide and 23 high. */
  function niche(px, x, y, turn, tongue, pull) {
    px.planks(x, y, 14, 23, { size: 3, ramp: 'kaab', seed: 4 }).rect(x, y, 14, 4, 'k'); px.rect(x, y + 1, 14, 2, 'b').rect(x, y + 1, 14, 1, 'c'); var a = tongue * 6.2832; px.disc(Math.round(x + 7 - Math.sin(a) * 13), Math.round(y + 2 + Math.cos(a) * 13), 1.2, '4'); bell(px, x + 7, y + 2, turn);
    px.rect(x + 7, y + 15, 1, 5 + pull, 'E').rect(x + 6, y + 19 + pull, 3, 2, 'r').rect(x + 8, y + 19 + pull, 1, 2, 'q').rect(x + 6, y + 21 + pull, 3, 1, 'q'); return px;
  }
  var LID = ['shingle', 'tile', 'shingle', 'slate'];
  G.defBuild('warnbell', { sw: 28, sh: 50, line: false, snow: false, draw: function (px, o) {
    var n = Math.min(3, Math.floor(o.v * 4)), winter = o.season === 3, B = G._.brush, ramp = B.RAMP[LID[n]], x, y;
    lay(px, function (p) { niche(p, 7, 14, 0, 0, 0); p.rect(7, 37, 14, 6, 'b').rect(7, 37, 14, 1, 'd').rect(7, 38, 14, 1, 'c').rect(7, 42, 14, 1, 'a'); [10, 14, 18].forEach(function (x) { p.set(x, 40, 'a').set(x, 39, 'c'); }); });
    lay(px, function (p) { [[4, 'dcb'], [21, 'cba']].forEach(function (q) { for (y = 12; y < 47; y++) p.set(q[0], y, q[1][0]).set(q[0] + 1, y, q[1][1]).set(q[0] + 2, y, q[1][2]); p.set(q[0] + 1, 24, 'a').set(q[0] + 1, 33, 'a').rect(q[0], 28, 3, 1, 'E').rect(q[0], 29, 3, 1, 'e'); }); });
    for (y = 15; y < 37; y++) px.shadeAt(20, y).shadeAt(19, y); lay(px, function (p) { [[2, 44], [19, 44]].forEach(function (q, k) { p.rect(q[0], q[1], 7, 4, '2').rect(q[0], q[1], 7, 1, winter ? 'w' : '1').rect(q[0], q[1] + 3, 7, 1, '4').rect(q[0] + 5, q[1] + 1, 2, 3, k ? '4' : '3'); }); });
    lay(px, function (p) { function inside(x, y) { return Math.abs(x - 13.5) <= 4 + (y - 2) * 0.92; } p.tiles(1, 2, 26, 11, inside, ramp, 5 + n); for (x = 10; x < 18; x++) p.set(x, 2, ramp[x % 5 ? 5 : 3]); for (y = 3; y < 12; y++) for (x = 14; x < 27; x++) if (inside(x, y) && x - 13.5 > 2 + (y - 2) * 0.62) p.shadeAt(x, y); if (winter) cap(p, 1, 1, 26, 11, inside, 3 + n); for (x = 1; x < 27; x++) p.set(x, 12, winter ? '1' : 'd').set(x, 13, 'a'); p.rect(13, 0, 2, 2, 'v').set(13, 0, 'X'); });
    px.shade(7, 14, 14, 3); if (!winter) { px.tuft(12, 48, 0, 0.7); if (n % 2) px.posy(17, 48, B.rows('.w.\nwvw'), [[0, 4]], 0); }
  }, parts: [
    /* rung by somebody it swings with all its weight, the tongue comes after it; otherwise the wind moves the rope and a light runs over the bronze */
    { x: 7, y: 14, w: 14, h: 23, n: 14, ms: 62, when: 'use', draw: function (px, f) { var a = f / 14 * TAU; niche(px, 0, 0, 0.082 * Math.sin(a), 0.1 * Math.sin(a - 0.9), Math.round(1.4 + 1.4 * Math.sin(a + 1))); px.shade(0, 0, 14, 3); for (var y = 1; y < 23; y++) px.shadeAt(13, y).shadeAt(12, y); } },
    { x: 7, y: 14, w: 14, h: 23, n: 16, ms: 190, when: function (q) { return !q.use; }, draw: function (px, f) { niche(px, 0, 0, 0, 0, 0); if (f < 6) for (var y = 2; y < 14; y++) for (var x = 0; x < 14; x++) if (x + y === 4 + f * 3 && 'xXvu'.includes(px.get(x, y))) px.set(x, y, 'w'); px.shade(0, 0, 14, 3); for (y = 1; y < 23; y++) px.shadeAt(13, y).shadeAt(12, y); } }
  ] });
  /* Whoever is up there: from the belt upward, a hand over the eyes, looking left or right. */
  function watcher(px, x, y, right, n) { lay(px, function (p) { var c = ['rqp', 'nml', 'HFD', 'vut'][n], h = ['ab', 'cd', 'ka', 'bc'][n], s = [['7', '8'], ['6', '7'], ['9', '0'], ['8', '9']][n], q = new G.Px(13, 16).stamp(1, 1, ['..hhhh...', '.hhhHhh..', '.ssssHh..', 'zksskH...', '.ssssS...', '..sssS...', '..123....', '.111223..', '.1112233.', '.11222.3.', '.11222.3.', '.112223..']).swap({ h: h[0], H: h[1], s: s[0], S: s[1], 1: c[0], 2: c[1], 3: c[2] }); q.set(1, 3, s[0]).set(2, 3, s[0]).set(0, 4, '.').set(1, 4, '.').set(1, 5, c[0]).set(1, 6, c[1]).set(1, 7, c[1]).set(2, 8, c[1]); p.blit(right ? q.flip() : q, x, y); }); return px; }
  G.defBuild('lookout', { sw: 30, sh: 96, line: false, snow: false, lights: [[14, 27, 2.6]], draw: function (px, o) {
    var n = Math.min(3, Math.floor(o.v * 4)), winter = o.season === 3, B = G._.brush, ramp = B.RAMP[LID[n]], x, y;
    /* the two legs behind, the braces, the ladder, the two legs in front */
    lay(px, function (p) { p.limb([[10, 46], [8, 88]], 2, 'bba').limb([[19, 46], [21, 88]], 2, 'baa'); }); [[56, 70], [72, 86]].forEach(function (r) { lay(px, function (p) { p.limb([[7, r[0]], [23, r[1]]], 2, 'cba').limb([[22, r[0]], [6, r[1]]], 2, 'dcb').rect(6, r[0] - 3, 18, 2, 'c').rect(6, r[0] - 3, 18, 1, 'd'); }); });
    lay(px, function (p) { p.rect(12, 46, 1, 47, 'e').rect(17, 46, 1, 47, 'd'); for (y = 49; y < 92; y += 4) p.rect(13, y, 4, 1, 'E').rect(13, y + 1, 4, 1, 'b'); });
    lay(px, function (p) { p.limb([[6, 46], [3, 93]], 3, 'dcb').limb([[23, 46], [26, 93]], 3, 'cba'); [[4, 62], [24, 62], [4, 80], [25, 80]].forEach(function (q) { p.rect(q[0], q[1], 3, 1, 'E').rect(q[0], q[1] + 1, 3, 1, 'e'); }); }); lay(px, function (p) { [[1, 92], [24, 92]].forEach(function (q) { p.rect(q[0], q[1], 5, 3, '2').rect(q[0], q[1], 5, 1, winter ? 'w' : '1').rect(q[0] + 3, q[1] + 1, 2, 2, '4'); }); });
    /* up there: the back rail, a horn on its peg, the floor, the front rail */
    lay(px, function (p) { p.rect(5, 14, 2, 30, 'c').rect(5, 14, 1, 30, 'd').rect(23, 14, 2, 30, 'b').rect(23, 14, 1, 30, 'c').rect(6, 33, 18, 1, 'c').rect(6, 34, 18, 1, 'a'); }); px.rect(20, 16, 1, 4, 'e'); lay(px, function (p) { p.disc(20, 22, 2.6, 'u').disc(19.6, 21.6, 1.8, 'v').set(19, 21, 'X').set(18, 21, 'x').set(20, 22, 't'); });       // a gong
   
    lay(px, function (p) { p.rect(1, 43, 28, 1, 'E').rect(1, 44, 28, 2, 'd').rect(1, 46, 28, 1, 'b'); for (x = 4; x < 29; x += 5) p.rect(x, 44, 1, 2, 'b'); for (x = 3; x < 28; x += 6) p.rect(x, 35, 2, 8, 'c').rect(x, 35, 1, 8, 'd'); p.rect(2, 34, 26, 1, 'E').rect(2, 35, 26, 1, 'c').rect(2, 39, 26, 1, 'd').rect(2, 40, 26, 1, 'b'); if (winter) p.rect(2, 34, 26, 1, 'w'); }); px.shade(4, 47, 22, 4);
    lay(px, function (p) { function inside(x, y) { return Math.abs(x - 14.5) <= 1.5 + (y - 3) * 1.12; } p.thatch(0, 3, 29, 14, inside, 6 + n); if (n % 2) p.tiles(0, 3, 29, 13, inside, ramp, 7); for (y = 3; y < 15; y++) for (x = 15; x < 30; x++) if (inside(x, y) && x - 14.5 > 1 + (y - 3) * 0.6) p.shadeAt(x, y); if (winter) cap(p, 0, 3, 29, 14, inside, 4); p.rect(14, 0, 2, 4, 'd').set(14, 0, 'E'); });
    px.shade(5, 15, 20, 3); if (o.night) { lay(px, function (p) { p.lantern(12, 19, true); }); px.set(14, 18, 'I').set(14, 17, 'I').set(14, 16, 'I'); } if (!winter) px.tuft(14, 95, 0, 0.7);
  }, parts: [
    { x: 6, y: 18, w: 18, h: 17, n: 16, ms: 340, when: function (q) { return q.use || q.inside; }, draw: function (px, f, o) { watcher(px, f < 7 ? 1 : f < 9 ? 2 : f < 15 ? 4 : 2, f === 8 || f === 15 ? 2 : 1, f > 7, Math.min(3, Math.floor(o.v * 4))); } },
    { x: 15, y: 0, w: 15, h: 9, n: 8, ms: 140, draw: function (px, f, o) { px.flag(1, 1, 12, 5, f, 8, ['pqrsS', 'lmnoO', 'btvxX', 'fDFHO'][Math.min(3, Math.floor(o.v * 4))]); } }
  ] });

  /* ================================================================ what a house looks like afterward
     G.Px.batter (js/60-art.js) knocks sooty holes into it: that is right for fire and fighting. The ground, the wind, the water, ash and a heavy sky each leave a mark of their own. */
  G._.woeBatter = function (px, n, id) {
    var b = G.S && G.byId(G.S.builds, id), k = b && b.hurtBy, B = G._.brush, SH = B.SHADE, w = px.w, h = px.h, first, left = w, right = 0, i, j, x, y, c, d, len, was, lined, cx; if (!k || k === 'fire') return false;
    first = px.d.findIndex(function (c) { return c !== '.'; }); if (first < 0) return true; first = Math.floor(first / w); for (i = 0; i < px.d.length; i++) if (px.d[i] !== '.') { left = Math.min(left, i % w); right = Math.max(right, i % w); }
    if (k === 'flood' || k === 'wave') {                                       // how high it stood: a pale line, below it mud, above it the damp; weeds that stayed behind
      len = 7 + n * 5; for (x = 0; x < w; x++) { j = h - 1 - len + Math.round(B.noise(x / 6, 1, id % 50) * 3); for (y = j - 3; y < h; y++) { c = px.get(x, y); if (c === '.') continue; if (y < j) { if (c !== 'k') px.set(x, y, SH[c] || c); } else if (y === j) px.set(x, y, 'Q'); else if (c !== 'k' && c !== 'I') { d = B.noise(x / 4, y / 4, 5); px.set(x, y, d > 0.66 ? SH[c] || c : d < 0.24 ? '@' : d < 0.44 ? 'R' : 'T'); } } }
      for (i = 0; i < 2 + n; i++) { x = Math.round(left + 3 + hash(i, id, 39) * (right - left - 6)); y = h - len + 1 + Math.floor(hash(i, id, 40) * 3); for (d = 0; d < 4 + i % 3; d++) if (px.get(x, y + d) !== '.') px.set(x + (d >> 1) % 2, y + d, d % 3 ? 'g' : 'h'); } return true;
    }
    if (k === 'quake' || k === 'tremor' || k === 'slide') {
      lined = px.inked(id); if (n > 1) px.crumble(0.04 * n, id);
      for (i = 0; i < Math.min(n, 2) + (w > 44 ? 1 : 0); i++) {
        x = Math.round(left + (right - left) * (0.24 + 0.52 * ((hash(0, id, 31) + i * 0.37) % 1))); cx = x; for (y = first; y < h && px.get(x, y) === '.'; y++); len = h - y; var way = [], full = i === 0 && n > 1; for (d = 0; d < len * (full ? 1 : 0.34 + 0.16 * n); d++) { way.push([x, y + d]); if (d % 3 === 2) x += hash(d, i + id, 36) < 0.5 ? -1 : 1; else if (hash(d, i + id, 35) < 0.3) x += hash(d, i + id, 37) < 0.5 ? -1 : 1; }
        if (full) { was = px.d.slice(); for (d = 0; d < way.length; d++) for (x = way[d][0]; x < w; x++) { y = way[d][1]; px.d[y * w + x] = '.'; } j = n - 1; for (d = 0; d < way.length; d++) for (x = way[d][0] + 1; x < w; x++) { y = way[d][1]; if (y + j < h) px.d[(y + j) * w + x] = was[y * w + x]; } if (lined) px.ragged(was, true); }        // one half of it has sunk
        way.forEach(function (q, d) { var wide = full ? 1 + (d < way.length * 0.6 ? 1 : 0) : d < way.length * 0.5 ? 1 : 0; for (var u = 0; u <= wide; u++) if (px.get(q[0] + u, q[1]) !== '.') px.set(q[0] + u, q[1], u && u === wide ? 'I' : 'k'); c = px.get(q[0] - 1, q[1]); if (c !== '.' && c !== 'k' && d % 4 !== 1) px.set(q[0] - 1, q[1], B.LIT[c] || c); });
      }
      if (n > 1) lay(px, function (p) { x = left + 1; p.limb([[x, h - 3], [x + Math.round((right - left) * 0.2), h - 3 - Math.round((h - first) * 0.34)]], 2, 'edb'); if (n > 2) p.limb([[right - 1, h - 3], [right - Math.round((right - left) * 0.18), h - 3 - Math.round((h - first) * 0.3)]], 2, 'dcb'); });        // propped up with beams
      for (i = 0; i < 2 + n * 2; i++) { x = Math.round(left + 1 + hash(i, id, 37) * (right - left - 5)); y = h - 2 - Math.floor(hash(i, id, 38) * 2); px.rect(x, y - 1, 3, 2, i % 3 ? '3' : 't').rect(x, y - 1, 2, 1, i % 3 ? '1' : 'J').rect(x, y + 1, 4, 1, 'I'); } return true;
    }
    if (k === 'eruption' || k === 'blizzard') {                                // a load on everything that faces the sky, and where it broke through a hole
      for (x = 0; x < w; x++) { for (y = first; y < h && (px.get(x, y) === '.' || 'kIa5'.includes(px.get(x, y))); y++); if (y > h - 6) continue; len = 2 + n + Math.round(B.noise(x / 4, 2, id % 40) * 3); for (d = 0; d < len; d++) if (px.get(x, y + d) !== '.' && px.get(x, y + d) !== 'k') px.set(x, y + d, k === 'eruption' ? (d === 0 ? '3' : d === len - 1 ? 'I' : hash(x, d, 6) < 0.3 ? '5' : '4') : d === len - 1 ? '2' : d === len - 2 ? 'O' : hash(x >> 1, d, 6) < 0.2 ? '1' : 'w'); }
      for (i = 0; i < px.d.length; i++) if (hash(i % w, Math.floor(i / w), 45) < 0.01 * n && px.d[i] !== '.' && px.d[i] !== 'k' && px.d[i] !== 'I') px.d[i] = k === 'eruption' ? '4' : 'w';
      if (n > 1) px.hole(Math.round(left + (right - left) * (0.34 + 0.3 * hash(1, id, 41))), Math.round(first + (h - first) * 0.24), 2.6 + n, id, { edge: k === 'eruption' ? '35' : 'w2' }); return true;
    }
    /* the wind: pieces of the roof are missing and one can see the beams; what they were lies about */
    for (i = 0; i < n; i++) px.hole(Math.round(left + (right - left) * (i === 0 ? 0.36 + 0.28 * hash(i, id, 41) : 0.18 + 0.64 * hash(i, id, 41))), Math.round(first + (h - first) * (0.16 + 0.2 * hash(i, id, 42))), Math.min((right - left) * 0.2, 3 + n * 1.2 + 2.4 * hash(i, id, 43)), id + i, {});
    for (i = 0; i < 2 + n * 2; i++) { x = Math.round(left + hash(i, id, 47) * (right - left - 6)); y = h - 2 - (i % 3); if (i % 2) px.rect(x, y - 1, 7, 1, 'e').rect(x, y, 7, 1, 'b').set(x + 3, y - 1, 'c'); else px.rect(x, y - 1, 4, 1, 'E').rect(x + 1, y, 4, 1, 'd').rect(x + 1, y + 1, 4, 1, 'a'); }
    return true;
  };

  /* ================================================================ the funnel
     TURN pictures for one turn. Wide and gray in the cloud, thin and brown on the ground, with bands that run up around it. Its foot is at FOOT. */
  Art.TURN = 12; Art.FW = 116; Art.FH = 158; Art.FOOT = [58, 154];
  Art.funnel = function (f) {
    var px = new G.Px(Art.FW, Art.FH), turn = f / Art.TURN * TAU, H = 154, B = G._.brush, x, y, u, half, c, v, a, b, s, l, r, dust;
    for (y = 0; y < H; y++) {
      u = y / (H - 1); half = 4 + 40 * Math.pow(1 - u, 1.7) + 9 * Math.pow(1 - u, 0.55); c = 58 + Math.sin(u * 5.6 + 0.5 + Math.sin(turn) * 0.3) * 8 * Math.pow(Math.sin(Math.PI * Math.min(0.999, u)), 0.6);
      l = half + 3.4 * Math.sin(y * 0.33 - 1.1 - turn * 2 + Math.sin(y * 0.09) * 1.4) * (1 - u * 0.6); r = half + 3.4 * Math.sin(y * 0.33 + 1.1 - turn * 2 + Math.sin(y * 0.09) * 1.4) * (1 - u * 0.6);          // rags of cloud fly out at both sides
      for (x = Math.ceil(c - l); x <= c + r; x++) {
        v = (x - c) / half; a = Math.asin(G.clamp(v, -1, 1)); b = Math.sin(y * 0.33 + a * 1.1 - turn * 2 + Math.sin(y * 0.09) * 1.4); s = 2 + v * 1.7 + (b > 0.72 ? -1.6 : b > 0.3 ? -0.7 : b < -0.6 ? 1.1 : 0) + (Math.abs(v) > 1 ? 0.6 : 0);
        dust = u > 0.46 && u > 0.46 + 0.4 * B.noise(x / 9 + b, y / 7, 6) + (b > 0.3 ? 0.06 : 0); px.set(x, y, tone(dust ? 'EQQPRT@' : 'w123455', s));
      }
    }
    return px;
  };
  /* What goes around in it. */
  Art.bits = { plank: G.Px.rows(['eeeeeee', 'ddcdddc']).outline(), straw: G.Px.rows(['.xvx.', 'xvxvx', '.vuv.']), hat: G.Px.rows(['..dd..', '..de..', 'cccccc']).outline(), leaf: G.Px.rows(['ii.', '.ih', '..h']), tile: G.Px.rows(['rrq', 'rqq']).outline(), bough: G.Px.rows(['.i...i.', 'ihc.ih.', '..cccc.', '.ih..cc']), wash: G.Px.rows(['w.w1.', 'www11', '.ww1.', '.w11.']).outline() };

  /* ================================================================ the mountain. hot: 0 asleep, 1 stirring, 2 open. Its foot is on the bottom row. */
  Art.CW = 264; Art.CH = 168; Art.RIM = 30;
  Art.cone = function (hot, snowy) {
    var W = Art.CW, H = Art.CH, mid = W / 2, top = Art.RIM, px = new G.Px(W, H), B = G._.brush, x, y, d, t, yy, q, g, s, c, n, line, edge = [];
    for (x = 2; x < W - 2; x++) {
      d = Math.abs(x - mid); if (d < 17) yy = top + (1 - (d / 17) * (d / 17)) * 5 + (hash(x >> 1, 1, 3) - 0.5) * 2; else { t = (d - 17) / (mid - 19); yy = top + Math.pow(t, 0.74) * (H - top - 3) + (soft(x / 9, 3) - 0.5) * 9 * Math.min(1, t * 4); } edge.push(Math.round(yy));
      for (y = Math.round(yy); y < H; y++) {
        q = (x - mid) / (y - top + 22) + (soft(y / 7, 19) - 0.5) * 0.05; g = soft(q * 13 + 40, 5) * 0.7 + soft(q * 30 + 90, 6) * 0.3; s = 2.5 + q * 1.1 + (g - soft(q * 13 + 39.45, 5) * 0.7 - soft(q * 30 + 89.4, 6) * 0.3) * 6.5;        // ribs and gullies that run down from the rim: lit on one side, in the shade on the other
        t = (H - y) / 24; if (t < 1 && B.noise(x / 7, y / 3.4, 9) > t * 1.3) continue; c = tone('233455I', s); if (hash(x >> 2, y >> 1, 8) < 0.05) c = tone('233455I', s + 1);
        if (B.noise(x / 13, y / 7, 10) < (y - H + 62) / 74) c = tone('PRRTT@@', s); if (B.noise(x / 10 + 5, y / 5, 12) < (y - H + 34) / 60) c = tone('hhggff', s - 0.6);        // earth, and in the end bushes
        if (snowy && !hot && y < top + 16 + soft(x / 5, 11) * 18 + (s > 3.4 ? -5 : 3) && y < yy + 30) c = tone('www1123', s - 0.3); px.set(x, y, c);
      }
    }
    edge.forEach(function (yy, i) { x = i + 2; if (px.get(x, yy) !== '.') { px.set(x, yy, x < mid ? (snowy && !hot && yy < top + 20 ? 'w' : '2') : '4'); px.set(x, yy - 1, 'I'); } });
    if (hot) for (x = mid - 15; x <= mid + 15; x++) for (y = top - 1; y < top + 8; y++) if (px.get(x, y) !== '.' && px.get(x, y - 1) !== '.' && px.get(x, y - 1) !== 'I') px.set(x, y, hot > 1 ? tone('Xxxvvu', Math.abs(x - mid) / 4 + (y & 1) * 0.6) : y > top + 3 ? tone('uWq5', Math.abs(x - mid) / 5) : px.get(x, y));
    if (hot > 1) [[-0.42, 0.8], [0.16, 0.97], [0.62, 0.62], [-0.05, 0.45]].forEach(function (l, n) {          // where it runs down: a crust at both sides, light in the middle, and its glow on the rock
      for (var pass = 0; pass < 2; pass++) for (y = top + 4; y < top + (H - top) * l[1]; y++) {
        line = mid + (y - top + 10) * (l[0] + Math.sin(y * 0.11 + n * 2) * 0.05) + Math.sin(y * 0.23 + n) * 2; d = 2.4 + (y - top) * 0.024 + soft(y / 5, n + 13) * 1.8; for (x = Math.floor(line - d * 2.2); x <= line + d * 2.2; x++) { c = px.get(x, y); if (c === '.') continue; s = Math.abs(x - line) / d; if (!pass) { if (s > 1 && B.WARM[c] && s < 1.5 + soft(y / 4 + x, 14) * 0.7) px.set(x, y, { a: 'a', V: 'V', W: 'V', t: 'W', J: 'W' }[B.WARM[c]] || 'V'); } else if (s <= 1) px.set(x, y, s > 0.8 ? 'q' : tone('Xxvvut', s * 3.4 + (y - top) / (H - top) * 1.6 + ((y >> 1) % 5 === 0 ? 0.8 : 0))); }
      }
    });
    return px;
  };
  /* The same mountain as a sign, for the map and the planet. */
  Art.sign = function (hot, small, night) {
    var n = small ? 6 : 10, px = new G.Px(n * 2 + 5, n + 2), mid = n + 2, y, h, x, c, li = night ? '4' : '2', da = night ? 'K' : '5'; for (y = 0; y < n; y++) { h = 1.5 + y * (small ? 0.95 : 1) + (y > n - 3 ? 1 : 0); for (x = Math.ceil(mid - h); x <= mid + h; x++) { c = x < mid ? (hash(x, y, 3) < 0.2 ? '3' : li) : hash(x, y, 4) < 0.24 ? '4' : da; if (!hot && y < 2) c = x < mid ? 'w' : '1'; px.set(x, y + 1, c); } }
    if (hot) { px.rect(mid - 1, 1, 3, 1, hot > 1 ? 'x' : 'u'); if (hot > 1) for (y = 1; y < n - 1; y++) { px.set(mid + Math.round(Math.sin(y * 1.1) * 0.9), y + 1, y < n / 2 ? 'v' : 'u'); if (!small && y > 3) px.set(mid - 2 - (y >> 2), y + 1, 'u'); } } return px.outline();
  };
  /* One billow of smoke: round heads of different size, lit from the upper left. ink: three to five letters from light to dark. */
  Art.puff = function (r, ink, seed) {
    var n = Math.ceil(r) * 2 + 3, c = (n - 1) / 2, px = new G.Px(n, n), l = [[0, 0, r * 0.74]], i, a, k; for (i = 0; i < 6; i++) { a = (i + 0.5 * hash(i, seed, 1)) / 6 * TAU; l.push([Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * (0.36 + 0.13 * hash(i, seed, 2))]); }
    for (k = ink.length - 1; k >= 0; k--) { var u = (ink.length - 1 - k) / Math.max(1, ink.length - 1); l.forEach(function (q) { var z = q[2] * (1 - u * 0.62); if (k === 0 && q[1] > 0) return; px.disc(c + q[0] - q[2] * u * 0.34, c + q[1] - q[2] * u * 0.42, z, ink[k]); }); }
    return px;
  };

  /* ================================================================ fire */
  Art.FLAMES = 6;
  /* What burns: one fire, or several side by side that do not keep time with each other; the ones behind stand higher. */
  Art.flame = function (w, h, f) {
    var px = new G.Px(w, h), n = Math.max(1, Math.round(w / 11)), wide = Math.min(20, w * 0.5, w / n * 1.6), i, k; if (n === 1) return G._.blaze(px, (w - 1) / 2, h - 1, w * 0.8, h * 0.76, f, 6, 3, 1);
    for (k = 0; k < 2; k++) for (i = k; i < n; i += 2) { var side = Math.abs(i / (n - 1) - 0.5) * 2; G._.blaze(px, wide * 0.62 + (w - 1 - wide * 1.24) * i / (n - 1), h - 1, wide, h * (k && n > 3 ? 0.64 : 0.88) * (0.84 + 0.2 * hash(i, 4, 6)) * (1 - side * 0.3), f + i * 2, 6, i * 3 + 2, k ? 0 : 1); } return px;
  };
  /* What is left of a tree, and of a bush: charcoal with an edge of light, a few embers, ash at its foot. */
  Art.burnt = function (tall, seed) {
    var px = new G.Px(tall ? 38 : 20, tall ? 48 : 13), i, x, y, a, len;
    if (!tall) { px.oval(10, 11, 8, 1.4, '4').oval(9, 11, 5, 0.8, '3'); G._.lay(px, function (p) { for (i = 0; i < 7; i++) { x = 4 + i * 2; p.line(10 + (x - 10) * 0.4, 11, x + (hash(i, seed, 2) - 0.5) * 3, 3 + hash(i, seed, 3) * 4, i % 3 ? 'I' : 'a'); } }); return px.set(8, 9, 'u').set(12, 10, 'q'); }
    px.oval(18, 46, 13, 1.6, '4').oval(16, 46, 9, 1, '3');
    G._.lay(px, function (p) {
      p.limb([[18, 46], [18, 26], [17 + hash(seed, 1, 8) * 3, 8]], 4, '5Ia').limb([[18, 44], [12, 46]], 2, '5Ia').limb([[19, 44], [25, 46]], 2, 'Iak'); for (i = 0; i < 7; i++) { y = 33 - i * 3.6; a = i % 2 ? 1 : -1; len = 6 + hash(i, seed, 4) * 7 - i * 0.4; x = 18 + a * len; p.limb([[18, y], [18 + a * len * 0.6, y - 3], [x, y - 7 - hash(i, seed, 5) * 3]], i < 2 ? 2 : 1, a < 0 ? '5Ia' : 'Iak'); if (hash(i, seed, 6) < 0.7) p.line(18 + a * len * 0.6, y - 3, 18 + a * (len + 2), y - 3 - hash(i, seed, 7) * 3, 'I'); }
    });
    [[17, 40], [18, 31], [19, 22]].forEach(function (q, k) { if (hash(k, seed, 9) < 0.7) px.set(q[0], q[1], 'u').set(q[0], q[1] + 1, 'q'); }); return px;
  };
  /* Rocks that have somewhere to be: n a size, f a quarter turn. */
  Art.rock = function (n, f) { var r = [3.4, 4.8, 6.4][n], s = Math.ceil(r) * 2 + 3, c = (s - 1) / 2, px = new G.Px(s, s); each(px, 0, 0, s, s, function (x, y) { var u = x - c, v = y - c, a = Math.atan2(v, u) - f * TAU / 4, d = Math.sqrt(u * u + v * v) / (r * (0.84 + 0.22 * soft(a * 1.6 + 7, n + 3))); return d > 1 ? null : tone('122345', 1.6 + (u * 0.5 + v * 0.8) / r * 2.2 + (hash(Math.round(Math.cos(a) * d * 3), Math.round(Math.sin(a) * d * 3), n) - 0.5) * 1.2); }); return px.outline(); };
  /* What stood here: dust, stones, broken boards and beams, a piece of wall. */
  Art.rubble = function (w, h, seed) {
    var W = w * 16, H = h * 16, px = new G.Px(W, H), B = G._.brush, list = [], i, x, y, n = w * h * 6; for (y = 2; y < H - 1; y++) for (x = 1; x < W - 1; x++) { var d = Math.hypot((x - W / 2) / (W / 2), (y - H * 0.6) / (H * 0.42)) + (B.noise(x / 5, y / 4, seed % 40) - 0.5) * 0.5; if (d < 0.92) px.set(x, y, B.noise(x / 6, y / 3, 7) > 0.6 ? 'Z' : d > 0.8 ? 'T' : '@'); }
    for (i = 0; i < n; i++) list.push([2 + hash(i, seed, 1) * (W - 13), 5 + Math.sqrt(hash(i, seed, 2)) * (H - 13), i]); list.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) {
      x = Math.round(q[0]); y = Math.round(q[1]); var k = q[2]; G._.lay(px, function (p) { if (k % 5 === 0) p.limb([[x, y + 3], [x + 8 + hash(k, seed, 3) * 5, y - 2 + hash(k, seed, 4) * 7]], 3, k % 2 ? 'dcb' : 'cba'); else if (k % 5 === 1) p.rect(x, y, 5, 3, 't').rect(x, y, 5, 1, 'J').rect(x + 4, y + 1, 1, 2, 'V').rect(x, y + 2, 4, 1, 'W'); else p.stamp(x, y, k % 5 === 2 ? ['.112.', '12233', '22334', '.344.'] : k % 5 === 3 ? ['..112..', '.12223.', '1222334', '2233344', '.34445.'] : ['.12.', '1223', '2334']); }); });
    return px;
  };
})();
