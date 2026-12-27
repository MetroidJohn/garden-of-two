/* Garden of Two — buildings, part 6: what stands and floats at the edge of the open sea: the harbor, the great ship, the lighthouse. */
(function () {
  'use strict';
  var hash = G.hash;
  function area(px, x0, y0, w, h, paint) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) { var c = paint(x, y); if (c) px.set(x, y, c); } }
  function tone(row, v) { return row[G.clamp(Math.round(v), 0, row.length - 1)]; }
  /* One piece on its own sheet, with snow and a dark line of its own, laid over what is there. */
  function part(px, o, snow, draw, line) {
    var p = new G.Px(px.w, px.h); draw(p); if (snow && o.season === 3) p.snow(snow); px.blit(p.outline(line), 0, 0);
  }
  function surf(px, x0, x1, y, o) {                          // where a hull meets the water
    for (var x = x0; x <= x1; x++) { var k = (x + (o.frame & 1) * 2) % 9; px.set(x, y, k < 5 ? 'O' : 'o'); if (k > 1 && k < 7) px.set(x, y + 1, 'm'); if (k === 3 || k === 4) px.set(x, y + 2, 'o'); }
  }

  /* ---- the great ship: two masts, four sails, a high stern with windows. While it is away only its moorings are left ---- */
  G.defBuild('ship', { sw: 76, sh: 82, frames: 2, line: false, snow: false, lights: [[64, 50, 1.6], [68, 34, 1.2]], draw: function (px, o) {
    var f = o.frame & 1, dye = ['rq', 'mn', 'FD', 'vu'][Math.min(3, Math.floor(o.v * 4))], i;
    if (o.state === 1) {
      part(px, o, 1, function (p) { [10, 64].forEach(function (x) { p.rect(x, 62, 4, 14, 'c').rect(x, 62, 1, 14, 'e').rect(x + 3, 62, 1, 14, 'b').rect(x, 61, 4, 1, 'E').rect(x, 65, 4, 1, 'd').rect(x, 67, 4, 1, 'd'); }); });
      for (i = 14; i < 64; i++) px.set(i, 66 + Math.round(5 * Math.sin((i - 14) / 50 * Math.PI)), i % 3 ? 'd' : 'b');
      surf(px, 8, 16, 77, o); surf(px, 62, 70, 77, o); return;
    }
    [[20, 9, 38, 63], [47, 4, 38, 63]].forEach(function (m) {   // stays and shrouds behind everything
      px.line(m[0], m[1] + 4, m[0] - 15, 56, 'a').line(m[0] + 1, m[1] + 4, m[0] + 14, 54, 'a').line(m[0] + 1, m[1] + 8, m[0] + 9, 55, 'b');
    });
    px.line(20, 12, 3, 45, 'a').line(48, 8, 22, 18, 'a');
    part(px, o, 0, function (p) { p.line(12, 55, 1, 44, 'd').line(12, 56, 1, 45, 'b'); });                   // bowsprit
    [[20, 8], [47, 3]].forEach(function (m, n) {
      part(px, o, 0, function (p) {
        p.rect(m[0], m[1], 3, 56, 'c').rect(m[0], m[1], 1, 56, 'd').rect(m[0] + 2, m[1], 1, 56, 'b').rect(m[0] - 1, m[1] - 1, 5, 2, 'v');
        p.stamp(m[0] - 11, m[1] - 2 + (f ? 1 : 0), (f ? ['....AAAAAA', '.AAAAaaaa.', 'AAaaa.....'] : ['AAA...AAAA', '.AAAAAAaaa', '...aaa....']).map(function (r) { return r.replace(/A/g, dye[0]).replace(/a/g, dye[1]); }));
      });
      sail(m[0] + 1, m[1] + 6, n ? 19 : 16, 14, n * 2); sail(m[0] + 1, m[1] + 22, n ? 27 : 23, 20, n * 2 + 1);
    });
    function sail(cx, y0, w, h, no) {
      part(px, o, 0, function (p) {
        area(p, cx - w, y0, w * 2, h + 3, function (x, y) {
          var v = (y - y0) / h, belly = Math.sin(Math.min(1, v) * Math.PI) * (3 + f * 0.8), l = cx - w / 2 - belly - v, r = cx + w / 2 - belly * 0.4 + v, u = (x - l) / (r - l), foot = h - Math.round(2.6 * Math.sin(u * Math.PI));
          if (u < 0 || u > 1 || y - y0 > foot) return null;
          if (y - y0 === foot) return 'e';
          if (no % 2 && Math.abs(u - 0.46) < 0.19 && Math.abs(v - 0.46) < 0.27) { var a = (u - 0.46) / 0.19, b = (v - 0.46) / 0.27, d = a * a + b * b; if (d < 0.42) return dye[0]; if (d < 0.95 && (x + y) % 3) return 'v'; }      // a sun on the big sails
          return tone('wwwEEed', u * 4.6 + v * 1.6 - 0.8 + ((x + no) % 7 === 0 ? 0.8 : 0));
        });
        p.rect(cx - Math.round(w / 2) - 2, y0 - 1, w + 4, 2, 'c').rect(cx - Math.round(w / 2) - 2, y0 - 1, w + 4, 1, 'e');
      });
    }
    part(px, o, 1, function (p) {                             // the high stern: a cabin with a railing
      area(p, 55, 41, 17, 20, function (x, y) { return y < 43 ? (y === 41 ? 'E' : 'd') : y < 47 ? (x % 3 === 0 ? 'd' : null) : y === 47 ? 'E' : (y % 4 === 3 ? 'b' : hash(x >> 2, y >> 2, 3) < 0.3 ? 'd' : 'c'); });
      [58, 63, 68].forEach(function (x) { p.rect(x, 50, 3, 5, 'a').rect(x, 51, 3, 3, o.night ? 'X' : 'o').set(x, 51, o.night ? 'w' : 'O'); });
      p.rect(70, 34, 2, 8, 'd').stamp(68, 31, o.night ? ['.vv.', 'XXXx', 'vXXv', '.vv.'] : ['.33.', '1ooO', '3oo3', '.33.']);
    });
    part(px, o, 1, function (p) {                             // the hull: a pale rail, a painted band, planks that sweep up to the bow
      area(p, 4, 46, 70, 32, function (x, y) {
        var u = (x - 38) / 34, rail = 57 - 1.5 * u - 6 * Math.pow(Math.abs(Math.min(0, u)), 3.2) - 2.4 * Math.pow(Math.max(0, u), 2), low = 77 - 13 * Math.pow(Math.abs(u < 0 ? u : u * 0.94), 4.6), d = y - rail;
        if (Math.abs(u) > 1 || d < 0 || y > low) return null;
        if (d < 1.1) return u < 0.4 ? 'E' : 'e'; if (d < 2.2) return 'b';
        if (d < 5.4) return d < 3.2 ? tone(['Ss' + dye[0], 'On' + dye[0], 'HF' + dye[0], 'Xx' + dye[0]][Math.min(3, Math.floor(o.v * 4))], 1 + u * 1.6) : d < 4.4 ? dye[0] : dye[1];
        if (d < 6.4) return 'a';
        return Math.floor(d) % 4 === 2 ? 'b' : hash(Math.floor((x + Math.floor(d / 4) * 5) / 9), Math.floor(d / 4), 6) < 0.3 ? tone('edcb', 1.3 + u * 0.8) : tone('edcb', 1.75 + u * 0.9 + (((x + y) & 1) ? 0.18 : 0));
      });
      [16, 26, 36, 46].forEach(function (x) { p.rect(x, 64, 3, 3, 'a').set(x + 1, 65, o.night ? 'x' : 'K'); });
    });
    surf(px, 9, 68, 77, o);
  } });

  /* ---- the harbor: a quay of cut stone with a plank deck, a hut under a blue roof, a crane with a bundle on its rope ---- */
  G.defBuild('harbor', { sw: 54, sh: 56, frames: 2, line: false, snow: false, lights: [[33, 26, 1.7]], draw: function (px, o) {
    var f = o.frame & 1;
    part(px, o, 2, function (p) {                             // quay wall and deck
      area(p, 2, 32, 50, 22, function (x, y) {
        if (y < 44) return y === 32 ? 'E' : (y - 32) % 4 === 0 ? 'c' : hash(Math.floor((x + (y >> 2) * 7) / 12), y >> 2, 4) < 0.35 ? 'd' : 'e';
        var r = Math.floor((y - 44) / 4), c = (x + (r & 1) * 4) % 8; if ((y - 44) % 4 === 3 || c === 0) return '5';
        return (y - 44) % 4 === 0 ? '2' : hash((x + (r & 1) * 4) >> 3, r, 8) < 0.35 ? '4' : '3';
      });
      p.rect(2, 44, 50, 1, 'a');
      [4, 26, 48].forEach(function (x) { p.rect(x, 40, 3, 13, 'c').rect(x, 40, 1, 13, 'e').rect(x + 2, 40, 1, 13, 'a').rect(x, 39, 3, 1, 'E').rect(x, 46, 3, 1, 'd'); });
    });
    part(px, o, 2, function (p) {                             // the harbor master's hut
      area(p, 5, 21, 19, 16, function (x, y) { return x % 4 === 1 ? 'c' : y > 34 ? 'd' : hash(x >> 2, 2, 9) < 0.4 ? 'e' : 'E'; });
      p.rect(8, 26, 5, 11, 'b').rect(9, 27, 3, 10, 'c').set(11, 32, 'v'); p.rect(16, 25, 5, 5, 'b').rect(17, 26, 3, 3, o.night ? 'X' : 'o').set(17, 26, o.night ? 'w' : 'O');
    });
    part(px, o, 2, function (p) { area(p, 2, 9, 25, 14, function (x, y) { var v = (y - 9) / 13, half = 5 + v * 7.4; if (Math.abs(x - 14.5) > half) return null; return (y - 9) % 4 === 3 ? 'l' : (x + (Math.floor((y - 9) / 4) & 1) * 2) % 5 === 0 ? 'l' : x < 12 ? 'n' : 'm'; }); });
    px.rect(13, 3, 1, 6, 'a'); px.stamp(14, 3 + f, f ? ['rrrr.', '.rrrq'] : ['.rrrr', 'rrrq.']);
    part(px, o, 1, function (p) {                             // the crane
      p.rect(40, 14, 3, 22, 'c').rect(40, 14, 1, 22, 'e').rect(42, 14, 1, 22, 'b').line(28, 12, 45, 15, 'd').line(28, 13, 45, 16, 'b').line(40, 24, 34, 14, 'c').rect(38, 35, 7, 2, 'b').rect(38, 35, 7, 1, 'd').rect(45, 15, 3, 4, '4').rect(45, 15, 3, 1, '2');
    });
    px.rect(30, 14, 1, 7 + f, 'a');
    part(px, o, 1, function (p) { p.stamp(26, 21 + f, ['..dEd..', '.eEeEe.', 'eEbEbEd', 'edededc', '.dcdcd.']); });
    part(px, o, 1, function (p) { p.stamp(29, 33, ['.edd.', 'eedcb', '33443', 'eedcb', 'eedcb', '33443', '.dcb.']).stamp(35, 36, ['.ee.', 'dbbd', 'eedc', '.dc.']).stamp(45, 33, ['eEEEe', 'EdedE', 'eEEEd', 'edede', 'ddddc']); });
    if (o.night) px.rect(33, 25, 1, 1, 'X');
  } });

  /* ---- the lighthouse: white and red, a gallery with a railing, and a light that can be seen from far out at sea ---- */
  G.defBuild('lighthouse', { sw: 42, sh: 90, frames: 4, line: false, snow: false, lights: [[21, 17, 4.2], [21, 74, 1.2]], draw: function (px, o) {
    var f = o.frame & 3, cx = 20.5;
    if (o.night) area(px, 0, 10, 42, 14, function (x, y) {     // the beam, wider with the distance
      var d = Math.abs(x - cx), dir = f < 2 ? x < cx : x > cx; return d > 9 && dir && Math.abs(y - 16.5) < 1 + d * 0.22 && (x + y) % 2 === 0 ? 'x' : null;
    });
    part(px, o, 2, function (p) {
      area(p, 4, 30, 34, 52, function (x, y) {
        var u = (x - cx) / (8 + (y - 30) * 0.075), band; if (Math.abs(u) > 1) return null; band = Math.floor((y - 30) / 10.4) & 1;
        if (y === 30 || (y - 30) % 5 === 4 && hash(x >> 2, y, 2) < 0.4) return band ? 'q' : '2';
        return band ? tone('ssrrqqp', (u + 1) * 3 - 0.2) : tone('wwww1123', (u + 1) * 3.6 - 0.4);
      });
      [[19, 38], [21, 54]].forEach(function (w) { p.rect(w[0], w[1], 3, 6, '4').rect(w[0], w[1] + 1, 3, 4, o.night ? 'X' : 'm').set(w[0], w[1] + 1, o.night ? 'w' : 'o'); });
      p.rect(17, 70, 8, 12, '3').rect(18, 69, 6, 1, '2').rect(18, 71, 6, 11, 'c').rect(18, 71, 1, 11, 'e').rect(21, 71, 1, 11, 'b').set(23, 77, 'v');
    });
    part(px, o, 2, function (p) { area(p, 4, 79, 34, 9, function (x, y) { var u = Math.abs(x - cx) / (14.4 + (y - 79) * 0.35); return u > 1 ? null : (y - 79) % 4 === 3 || (x + ((y - 79) >> 2) * 4) % 8 === 0 ? '5' : (y - 79) % 4 === 0 ? '1' : x < 16 ? '2' : x < 28 ? '3' : '4'; }); p.rect(17, 82, 8, 6, '2').rect(17, 84, 8, 1, '4').rect(17, 87, 8, 1, '4'); });
    part(px, o, 1, function (p) { p.rect(10, 28, 22, 3, '3').rect(10, 28, 22, 1, '1').rect(10, 24, 22, 1, '4'); for (var x = 10; x < 33; x += 3) p.rect(Math.min(31, x), 24, 1, 5, '4'); });
    part(px, o, 0, function (p) {
      area(p, 14, 12, 14, 13, function (x, y) { if (x === 14 || x === 27 || x === 20) return '4'; var d = Math.abs(x - cx) + Math.abs(y - 18); return o.night || o.season === 3 ? (d < 3 ? 'w' : d < 6 ? 'X' : 'x') : d < 3 ? 'X' : d < 5 ? 'x' : x < 20 ? 'O' : 'o'; });
    });
    part(px, o, 1, function (p) { area(p, 11, 4, 20, 9, function (x, y) { var u = (x - cx) / 9.6, v = (y - 12.4) / 8.6; return u * u + v * v > 1 ? null : tone('srrqqp', (u + 1) * 2.6); }); p.rect(20, 1, 2, 4, 'v').set(20, 1, 'X'); });
  } });
})();
