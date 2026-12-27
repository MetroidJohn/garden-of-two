/* Garden of Two — a hand above the eyes, for somebody who looks out over the land or for the way home. js/47-ways.js knows who does (G.looksOut), js/70-view.js calls this for every person it draws. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.more || !G.looksOut) return;                 // no display here
  var SKIN = ['GIN', 'JLN', 'MNQ', 'PQb', 'RTV', 'UVa'], arms = {};                       // the tones of js/62-people-art.js: base, shade, deep line
  var HIGH = { child: 13, teen: 15, adult: 17, elder: 16 };                               // where the hand is, above the feet
  /* A flat hand over the brow, and the forearm down from it on the right. It needs a line around it, or it would be skin on skin. */
  function arm(tone) { var c = SKIN[tone] || SKIN[0]; return arms[tone] || (arms[tone] = new G.Px(12, 11).rect(1, 1, 8, 2, c[0]).rect(1, 2, 7, 1, c[1]).rect(8, 2, 2, 7, c[0]).rect(9, 3, 1, 6, c[1]).outline().canvas()); }
  V.more.brow = function (r, pose, dir, x, y) {
    var p = r.p, img; if (dir === 1 || pose === 5 || !HIGH[r.stage] || !G.looksOut(p)) return;
    img = arm(((p.look && p.look.skin) || 0) % 6); K.put(dir === 2 ? K.mirror(img) : img, dir === 2 ? x - 10 : dir === 3 ? x - 2 : x - 5, y - HIGH[r.stage]);
  };
})();
