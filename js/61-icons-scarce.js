/* Item pictures: what a town has run out of, and what it has more than enough of (js/49-scarce.js, js/91-society-ui.js). */
(function () {
  'use strict';
  const { drawn } = G._.small;

  /* The bottom of a basket, and one crumb in it that rolls from side to side when it is tipped. */
  drawn('ui_short', 18, 120, function (px, f) {
    const k = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0][f], x = [7, 7, 7, 7, 8, 9, 10, 11, 11, 11, 10, 9, 8, 7, 7, 7, 7, 7][f], y = 7 + (x > 9 ? k : 0);
    px.stamp(1, 3, ['....eeeddd....', '..eeaaaaaadd..', '.eaaaaaaaaaad.', 'eaaaaaaaaaaaad', 'eaaaabbbbaaaad', 'Eebaabbbbbabdc', 'EeEeddeEeddedb', '.dcEedcdEedcb.', '.EddcEdccEdcb.', '.dcEddcbEdcbb.', '..cbbcbbbcba..']);
    px.set(x, y, 'x').set(x + 1, y, 'v').set(x, y + 1, 'v').set(x + 1, y + 1, 't');
  });

  /* The same basket, and what is in it does not lie still anymore. */
  const HEAP = ['......h.......', '...sr.bJJ..i..', '..sSrqJEJtiji.', '.ijrqqJJtWihhA', 'ijihgqtWWVhgAz', 'ihhgaaaaaaazzy'], WEAVE = ['EeEeddeEeddedb', '.dcEedcdEedcb.', '.EddcEdccEdcb.', '.dcEddcbEdcbb.', '..EdccEdcdcb..', '..cbbcbbbcba..'];
  drawn('ui_plenty', 18, 110, function (px, f) {
    const t = f - 4, way = [[3, 3], [2, 3], [1, 4], [1, 6], [0, 8], [0, 11], [0, 10], [0, 11], [0, 12]]; px.stamp(1, 3, HEAP).stamp(1, 9, WEAVE); if (t >= 0 && t < 11) px.rect(3, 3, 3, 3, '.').set(4, 5, 'i').set(5, 5, 'J').set(3, 6, 'j').set(4, 6, 'i').set(5, 6, 'J'); if (t >= 0 && way[t]) px.stamp(way[t][0], way[t][1], ['sr', 'rq']);
  });
})();
