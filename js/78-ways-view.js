/* Garden of Two — a hand above the eyes, for somebody who looks out over the land or for the way home. js/47-ways.js knows who does (G.looksOut), js/70-view.js calls this for every person it draws. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.more || !G.looksOut) return;                 // no display here
  var SKIN = ['GIN', 'JLN', 'MNQ', 'PQb', 'RTV', 'UVa'], arms = {};                       // the tones of js/62-people-art.js: base, shade, deep line
  /* The forearm goes up from the shoulder, and the hand lies flat over the brow. Drawn facing right; mirrored for the left, and in the middle from the front. */
  function arm(tone, front) {
    var k = tone + front, c = SKIN[tone] || SKIN[0], P; if (arms[k]) return arms[k]; P = new G.Px(9, 9);
    if (front) P.rect(1, 2, 6, 2, c[0]).rect(1, 4, 6, 1, c[1]).rect(6, 4, 2, 3, c[1]).rect(7, 3, 1, 4, c[0]); else P.rect(3, 2, 6, 2, c[0]).rect(3, 4, 5, 1, c[1]).rect(2, 4, 2, 3, c[1]).rect(2, 3, 1, 4, c[0]);
    return (arms[k] = P.canvas());
  }
  V.more.brow = function (r, pose, dir, x, y) {
    var p = r.p, h, img; if (dir === 1 || pose === 5 || r.stage === 'baby' || !G.looksOut(p)) return;
    h = r.stage === 'child' ? 13 : r.stage === 'teen' ? 16 : 18; img = arm(((p.look && p.look.skin) || 0) % 6, dir === 0 ? 1 : 0);
    if (dir === 2) { img = r.browL || (r.browL = K.mirror ? K.mirror(img) : img); K.put(img, x - 6, y - h); } else K.put(img, dir === 0 ? x - 4 : x - 3, y - h);
  };
})();
