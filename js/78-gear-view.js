/* Garden of Two — a lantern in somebody's hand gives light: js/70-view.js does the same for a torch that is held up. js/43-gear.js says who has what (p.gear), js/62-people-gear.js draws it with the person. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.more || !G.gearOf) return;                  // no display here
  var lights = V.more.lights; V.more.lights = function () {
    var l = K.all, i, r, g; lights(); for (i = 0; i < l.length; i++) { r = l[i]; g = r.p.gear; if (g && r.out && g.hand && r.p.pose !== 'sleep' && G.useOfGear(g.hand) === 'light' && !/^(torch|oil_lamp|candle|lantern)$/.test(r.p.tool)) K.glow(r.x + (r.p.dir === 3 ? 6 : -6), r.y - 9, 44, false, true, r.id); }
  };
})();
