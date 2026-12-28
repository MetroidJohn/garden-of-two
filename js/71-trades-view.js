/* Garden of Two — the signs over the doors: whoever is good at something hangs out a small board, once there are planks. A boot, a loaf, a hammer, a fish.
   js/49-trades.js says who does what, js/61-icons-trades.js has the pictures. This only finds the wall to hang them on. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.more || !V.more.move) return;                  // no display here
  var T = K.T, pool = [], used = 0, list = [], seen = { S: null, town: null, at: -1e9 }, NEXT = 1600;
  /* One sign for every house: that of whoever in there is best known. Looked up now and then, since nobody becomes a potter from one moment to the next. */
  function look() {
    var S = G.S, by = {}, i, p, j, o; list.length = 0; seen.S = S; seen.town = G.focus; seen.at = K.clock.now;
    if (!(G.knows ? G.knows(G.town(G.focus), 'plank') : S.known.plank)) return;
    for (i = 0; i < S.people.length; i++) { p = S.people[i]; j = p.job; if (!j || j.level < 2 || p.town !== G.focus || !p.home || p.guest) continue; o = by[p.home]; if (!o || j.level * 200 + j.fame > o.n) by[p.home] = { n: j.level * 200 + j.fame, k: j.k }; }
    for (i in by) list.push({ id: +i, sign: 'job_' + by[i].k });
  }
  function hang(r) { K.put(r.a, r.x, r.y); }
  /* How far the sign at x, y (in tiles) has swung just now, -1 to 1. The gusts are those that bend the trees (gust in js/70-view.js): one takes hold of it, it swings back and forth, and comes to rest. In between it hardly stirs. */
  function swing(x, y, id) {
    if (K.calm()) return 0; var see = K.see, wind = V.air ? V.air.state.wind || 0 : 0, d = ((((K.sky.blow || 0) - 6 - x + see.x0 / T - (y - see.y0 / T) * 0.25 - G.hash(id, 2, 71) * 2.5) % 80) + 80) % 80;
    return G.clamp(Math.sin(d * 0.95) * Math.exp(-d / 10) * (1 + wind) + Math.sin(K.clock.life / 820 + id * 1.7) * (0.3 + wind * 0.4), -1.25, 1.25);
  }
  function signs() {
    var i, e, q, r; used = 0; if (seen.S !== G.S || seen.town !== G.focus || K.clock.now - seen.at > NEXT) look();
    for (i = 0; i < list.length; i++) {
      q = list[i]; e = K.things.get(q.id); if (!e || !e.img || e.hid || e.o.k === 'site' || e.pw < 24 || e.px + e.pw < K.see.x0 - 20 || e.px > K.see.x1 + 20 || e.base < K.see.y0 - 20 || e.base - 40 > K.see.y1) continue;
      r = pool[used] || (pool[used] = { type: 'prop', x: 0, y: 0, foot: 0, draw: hang, a: null }); used++;
      r.x = Math.round(e.px + e.pw * 0.5 + Math.min(e.pw * 0.5, e.o.w * T * 0.5) - 3); r.y = Math.round(e.base - 31); r.foot = e.foot + 0.4; r.a = G._.signArt(q.sign, swing(r.x / T, e.base / T, q.id)); K.add(r);
    }
  }
  var move = V.more.move;
  V.more.move = function (dt) { move(dt); signs(); };
  G.on('deal', function (e) { if (e && (e.what === 'job' || e.what === 'master')) seen.at = -1e9; });
})();
