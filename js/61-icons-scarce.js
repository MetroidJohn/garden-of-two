/* Item pictures: what a town has run out of, what it has more than enough of, and a pick in a hill (js/49-scarce.js, js/91-society-ui.js). */
(function () {
  'use strict';
  function pic(id, draw) { var p = new G.Px(16, 16), rows = [], y; draw(p); for (y = 0; y < 16; y++) rows.push(p.d.slice(y * 16, y * 16 + 16).join('')); G.defIcon(id, rows, { line: false }); }
  function over(p, x, y, rows) { p.blit(new G.Px(16, 16).stamp(x, y, rows).outline(), 0, 0); }
  /* The bottom of a basket, and one crumb in it. */
  pic('ui_short', function (p) {
    p.stamp(1, 3, ['...dddddddd...', '.ddaaaaaaaadd.', 'daaaaaaaaaaaad', 'daaaaaa2aaaaad', 'ddaaaa212aaadd', 'edddaaaaaadddc', 'dedcdddddddcdc', '.decdcdcdcdcb.', '.cedcdcdcdcdb.', '..dcdcdcdcdb..', '..ccbbbbbbbb..']).outline();
  });
  /* The same basket, and what is in it does not lie still anymore. */
  pic('ui_plenty', function (p) {
    p.stamp(1, 1, ['.....w11......', '...w11223uu...', '..w1122w1suu..', '.w1123w1122t2.', '.112231122233.', 'dddddddddddddd', 'edcdcdcdcdcdcb', 'decdcdcdcdcdbb', '.dcdcdcdcdcdb.', '.edcdcdcdcdcb.', '..dcdcdcdcdb..', '..ccbbbbbbbb..']).outline();
  });
  /* A hill, a dark way into it, and what one needs to go in. */
  pic('ui_dig', function (p) {
    p.stamp(1, 5, ['......iih.....', '....iihhhg....', '...ihhhhhhg...', '..ihhhhhhhgg..', '.ihh3333hhhgg.', '.hh3aaaa4hhgg.', 'ihh3aaaa4hhggg', 'hhg3aaaa4hgggg', 'hgg3aaaa4ggggf']).outline();
    over(p, 5, 1, ['.w1122E..', 'w...2Edd.', '....Edc2.', '...Edc.23', '..Edc...3', '.Edc....3', 'Edc......', 'dc.......']);
  });
})();
