/* One more sign beside those in js/61-icons-sides.js: something that weighs on somebody (js/49-morals.js). A heart, and its own small weather. How it is drawn is in design/ART.md. */
(function () {
  'use strict';
  const { rows, mod } = G._.brush, CLOUD = rows(`
    ....1223......
    ..1w223342334.
    .1w22333422344
    12223334443445
    .3344444455555`), HEART = rows(`
    .sr..rr.
    swsrrrrq
    ssrrrrrq
    rrrrrrqq
    .rrrrqq.
    ..rrqq..
    ...qq...`);
  /* It rains without an end, and the heart hangs its head. */
  G._.small.drawn('mo_guilt', 28, 120, (px, f) => { const d = f > 4 && f < 14 ? 1 : 0; px.stamp(4, 8, d ? HEART.slice(0, 6) : HEART); if (d) px.rect(4, 8, 8, 1, '.').stamp(4, 9, HEART.slice(0, 6)); px.stamp(1, 1, CLOUD); },
    (px, f) => { [[2, 0], [5, 5], [8, 2], [11, 7], [13, 4]].forEach(([x, k]) => { const y = 6 + Math.floor(mod(f + k * 1.4, 14) * 0.7); [['O', 0], ['n', 1]].forEach(([c, j]) => { if (y + j < 16 && !'rsqwS'.includes(px.get(x, y + j))) px.set(x, y + j, c); }); }); });
})();
