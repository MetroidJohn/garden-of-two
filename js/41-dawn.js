/* Garden of Two — the first morning. Two couples wake in the garden, and before anybody looks for food or picks up a stone, each couple slips away to a place of its own. Both women are expecting when they come back.

   S.pairs        1 in a world that began with two couples. Nobody ever wanders in from nowhere there: everybody is a child of the garden (js/30-people.js). Older worlds do not have it and go on as they were.
   S.dawn         [{f, m, x, y, n}] the couples who have not had their morning yet: who, where, and for how many steps they have been together. Gone when it is over.
   G.choose asks here first. The step ['do', 'moment'] in js/40-mind.js is done here. */
(function () {
  'use strict';
  var LONG = 90, WAIT = 700;                   // how long they stay, and after how long one stops waiting for the other, in ticks
  var WHERE = ['behind the apple trees', 'down in the high grass'];
  function of(p) { var l = G.S.dawn, i; if (l) for (i = 0; i < l.length; i++) if (l[i].f === p.id || l[i].m === p.id) return l[i]; return null; }

  /* js/50-sim.js, when a world begins: each couple gets a side of the garden. */
  G._.firstMorning = function (couples) {
    var c = G.S.map.camp;
    G.S.pairs = 1; G.S.dawn = couples.map(function (two, i) {
      var s = null, r, k, side = i ? 1 : -1, x, y;
      for (r = 7; r > 2 && !s; r--) for (k = 0; k < 7 && !s; k++) { x = c.x + side * r; y = c.y + [0, 1, -1, 2, -2, 3, -3][k]; if (G.canStand(x, y) && G.canStand(x + 1, y) && !G.nodeAt(x, y) && !G.nodeAt(x + 1, y) && G.path(c.x, c.y, { x: x, y: y, w: 1, h: 1, near: 0 }, {}) !== null) s = { x: x, y: y }; }
      return { f: two[0].id, m: two[1].id, x: s ? s.x : c.x + side * 2, y: s ? s.y : c.y, n: 0, side: i };
    });
  };
  function over(d) {
    var S = G.S, w = G.person(d.f), m = G.person(d.m); S.dawn = S.dawn.filter(function (x) { return x !== d; }); if (!S.dawn.length) delete S.dawn;
    if (w && m && w.died === undefined && !w.preg) G._.begin(w, m);
  }
  var choose = G.choose; G.choose = function (p) {
    var d = G.S.dawn && of(p), q; if (!d) return choose.apply(this, arguments); q = G.person(d.f === p.id ? d.m : d.f);
    return G.acts.make('moment', 'Slipping away with ' + q.name + ', ' + WHERE[d.side % 2], [['go', d.x + (d.f === p.id ? 0 : 1), d.y, 1, 1, 0], ['do', 'moment']]);
  };
  /* Side by side. The one who is there first waits. */
  G._.moment = function (p, a) {
    var d = of(p), q; if (!d) return 1; q = G.person(d.f === p.id ? d.m : d.f); a.n++; p.pose = 'stand'; p.tool = null; p.dir = d.f === p.id ? 3 : 2;
    if (!q || q.died !== undefined) { over(d); return 1; }
    if (!(q.act && q.act.type === 'moment' && q.act.steps[q.act.i] && q.act.steps[q.act.i][0] === 'do')) { if (a.n > WAIT) { over(d); return 1; } return 0; }
    a.label = 'A moment alone with ' + q.name; p.pose = 'talk'; if (d.f !== p.id) return 0;                     // she counts for both
    d.n++; if (d.n % 18 === 5) G.fx('heart', d.x + 1, p.y - 1.3); if (d.n < LONG) return 0;
    [p, q].forEach(function (o) { ['company', 'joy'].forEach(function (k) { o.need[k] = Math.min(100, o.need[k] + 20); }); }); G.bond(p, q, 6); over(d); return 1;
  };
  /* Whatever came between: by the next dawn it has happened. */
  var daily = G.peopleDaily; G.peopleDaily = function () { if (G.S.dawn && G.cal() > G.C.DAY * 0.9) G.S.dawn.slice().forEach(over); return daily.apply(this, arguments); };
})();
