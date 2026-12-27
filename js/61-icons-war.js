/* Item pictures: what people make when they are afraid of each other, and the white cloth that ends it. */
(function () {
  'use strict';
  function pic(id, draw, opt) { var p = new G.Px(16, 16), rows = [], y; draw(p); for (y = 0; y < 16; y++) rows.push(p.d.slice(y * 16, y * 16 + 16).join('')); G.defIcon(id, rows, opt); }

  G.defIcon('sword', [
    '................',
    '..............X.',
    '............wXv.',
    '...........wXvc.',
    '..........wXvc..',
    '.........wXvc...',
    '........wXvc....',
    '.......wXvc.....',
    '......wXvc......',
    '.xd..wXvc.......',
    '.cvdwXvc........',
    '..cvdvc.........',
    '...bcvd.........',
    '..eb.cvd........',
    '.eb...cc........',
    '................'
  ]);
  G.defIcon('shield', [
    '................',
    '.....ddeedd.....',
    '...ddEEErrrcc...',
    '..dEEEEErrrrqb..',
    '..dEEEEErrrrqb..',
    '.dEEEEEErrrrrqb.',
    '.dEEEEdeecrrrqb.',
    '.dEEEdeEdcbrrqb.',
    '.crrrdedccbeedb.',
    '.crrrrcccbeeedb.',
    '.cqrrrrbbeeeedb.',
    '..cqrrrreeeedb..',
    '..cqqrrreeeddb..',
    '...ccqqreddbb...',
    '.....ccccbb.....',
    '................'
  ]);
  G.defIcon('helmet', [
    '................',
    '.......xv.......',
    '......xXvv......',
    '....xxXXxvvc....',
    '...xXXXxxvvvc...',
    '...xXXxxvvvvc...',
    '..xXXxxvvvvvcc..',
    '..xxxxvvvvvvcc..',
    '..tttttttttttt..',
    '..uxuuuxuuuxut..',
    '..xvvaaaaaavvc..',
    '..xvvaa..aavvc..',
    '..xvva....avvc..',
    '...vvc....avc...',
    '....cc....cc....',
    '................'
  ]);
  pic('palisade', function (p) {
    [4, 2, 3, 1].forEach(function (top, i) {
      var x = 1 + i * 4 - (i > 2 ? 1 : 0), y; if (i === 3) x = 12;
      p.set(x + 1, top, 'E').set(x, top + 1, 'e').set(x + 1, top + 1, 'd').set(x + 2, top + 1, 'c');
      p.rect(x, top + 2, 1, 12 - top, 'd').rect(x + 1, top + 2, 1, 12 - top, 'c').rect(x + 2, top + 2, 1, 12 - top, 'b');
      for (y = top + 3; y < 13; y += 3) p.set(x + (y + i) % 2, y, 'e');
      if (i < 3) p.rect(x + 3, 6, 1, 8, 'a');
    });
    p.rect(1, 6, 14, 1, 'E').rect(1, 7, 14, 1, 'd').rect(1, 11, 14, 1, 'e').rect(1, 12, 14, 1, 'c');
    p.set(3, 6, 'b').set(8, 7, 'b').set(12, 6, 'b').set(5, 11, 'b').set(10, 12, 'b');
    p.set(2, 14, 'h').set(6, 14, 'i').set(11, 14, 'h').set(1, 14, 'g').rect(13, 14, 2, 1, 'g');
  });
  pic('watchtower', function (p) {
    p.line(4, 8, 2, 13, 'c').line(5, 8, 3, 13, 'b').line(11, 8, 13, 13, 'c').line(10, 8, 12, 13, 'b').line(4, 13, 11, 9, 'd').line(4, 9, 11, 13, 'd');
    p.rect(3, 7, 10, 2, 'c').rect(3, 7, 10, 1, 'e'); p.rect(4, 5, 1, 2, 'b').rect(11, 5, 1, 2, 'b').rect(5, 6, 6, 1, 'd').rect(5, 5, 6, 1, 'a');
    [[7, 2, 2], [5, 3, 6], [3, 4, 10]].forEach(function (r, i) { p.rect(r[0], r[1], r[2], 1, 'xvu'[i]).set(r[0] + r[2] - 1, r[1], 'vut'[i]); });
    p.set(8, 1, 'r').set(9, 1, 'q'); p.set(1, 14, 'g').set(4, 14, 'h').set(11, 14, 'g').set(14, 14, 'h');
  });
  pic('musket', function (p) {
    p.line(6, 8, 13, 1, '2').line(7, 8, 14, 1, '4').line(6, 9, 11, 4, 'c').set(13, 1, '1').set(14, 1, 'k');
    p.line(1, 13, 7, 7, 'd').line(1, 14, 8, 7, 'c').line(2, 14, 8, 8, 'c').line(1, 12, 5, 8, 'e').rect(1, 12, 2, 3, 'd').set(3, 13, 'b').set(3, 14, 'b').set(1, 14, 'c').set(2, 14, 'b');
    p.set(7, 6, 'v').set(8, 6, 'x').set(7, 5, 'v').set(8, 9, '3').set(7, 10, '3').set(6, 10, 'v').set(10, 4, 'v').set(12, 3, 'v');
  });
  pic('gunpowder', function (p) {
    p.rect(3, 3, 8, 11, 'd').rect(3, 4, 1, 9, 'e').rect(2, 5, 1, 7, 'e').rect(9, 3, 2, 11, 'c').rect(11, 5, 1, 7, 'b').rect(5, 4, 1, 9, 'e').rect(7, 4, 1, 9, 'c');
    p.rect(2, 5, 10, 1, '4').rect(2, 5, 3, 1, '2').rect(2, 11, 10, 1, '4').rect(2, 11, 3, 1, '2'); p.rect(4, 2, 6, 2, '5').rect(5, 2, 3, 1, 'K').rect(4, 3, 6, 1, 'k');
    p.rect(8, 13, 7, 2, 'k').rect(9, 12, 5, 1, 'K').rect(10, 11, 3, 1, '5').set(11, 11, '4').set(13, 13, '4').set(9, 14, '5').set(12, 13, 'K');
    p.set(12, 3, 'v').set(13, 2, 'X').set(14, 1, 'x').set(13, 4, 'u').set(14, 3, 'v').set(11, 1, 'x').set(12, 1, 'u').line(10, 3, 12, 2, 'e');
  });
  pic('cannon', function (p) {
    var i, y, cy, r; p.line(6, 9, 1, 13, 'd').line(6, 10, 1, 14, 'c').line(7, 10, 2, 14, 'b');
    for (i = 0; i < 12; i++) { cy = 7.5 - i * 0.34; r = 2.6 - i * 0.06 + (i === 11 ? 0.7 : 0) + (i === 3 ? 0.5 : 0); for (y = Math.ceil(cy - r); y <= cy + r; y++) p.set(3 + i, y, 'XxvvcccA'[Math.min(6, Math.round((y - cy + r) / (2 * r) * 6))]); }
    p.set(14, 3, 'k').set(14, 4, 'k').set(2, 7, 'v').set(2, 8, 'c');
    p.disc(8, 11, 3.6, 'e').disc(8, 11, 2.5, 'a').rect(8, 8, 1, 7, 'd').rect(5, 11, 7, 1, 'd').set(6, 9, 'd').set(10, 9, 'd').set(6, 13, 'd').set(10, 13, 'd').set(8, 11, 'E').set(9, 14, 'c').set(10, 14, 'c').set(11, 12, 'c').set(11, 13, 'c');
    p.set(13, 13, '3').set(14, 13, '4').set(13, 14, '4').set(14, 14, '5');
  });
  /* Crossed spears, and a white cloth on a stick. */
  pic('ui_war', function (p) {
    p.line(3, 13, 12, 4, 'd').line(2, 13, 11, 4, 'b').line(12, 13, 3, 4, 'd').line(13, 13, 4, 4, 'b');
    p.stamp(11, 1, ['..w', '.w2', 'w23']).stamp(2, 1, ['w..', '1w.', '31w']); p.set(11, 4, '3').set(4, 4, '3');
    p.rect(9, 5, 2, 1, 'r').set(10, 6, 'q').set(9, 6, 'r').rect(5, 5, 2, 1, 'r').set(5, 6, 'q').set(6, 6, 'r').set(8, 7, 'q').set(11, 7, 'q');
  });
  pic('ui_peace', function (p) {
    p.line(3, 2, 3, 14, 'd').line(4, 2, 4, 14, 'b').set(3, 1, 'e').set(4, 1, 'd');
    p.stamp(5, 3, ['ww1......', 'wwwww1www', 'wwwwwwww1', 'wwwwwwww1', 'wwwwwww12', '1wwwwww1.', '.12ww112.', '...12....']);
    p.stamp(5, 11, ['..hi', '.hij', 'ghi.']);
  });
})();
