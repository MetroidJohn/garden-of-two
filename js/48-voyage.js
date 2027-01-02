/* Garden of Two — journeys. Curious people walk out past the edge of what is known, give names to what they find, and come home with
   stories. When the village grows too full, families set out for a good place somebody has seen and found a town there, first on foot,
   later across the sea. Between towns, traders go back and forth.

   S.trips: everybody who is away. A trip is plain data:
   {id, k: 'walk' | 'canoe' | 'sailboat' | 'ship' | 'airplane' (js/48-travel.js), why: 'explore' | 'settle' | 'trade' | 'envoy' | 'war', home, to: town ids, crew: [person ids], st: 'gather' (setting out) | 'out' | 'stay' |
    'pack' (setting out again) | 'back', legs: [{sea, pts: [x, y, ...]}], leg, i: where on the way, x, y: place on the planet, cargo, since, until, title}
   People on a trip have p.at (the trip's id) and belong to no land until they arrive; before they have left, p.leaving. */
(function () {
  'use strict';
  var C = G.C, P = G.P;
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function names(t) { return G.list(t.crew.map(person).filter(Boolean).map(function (p) { return p.name; })); }
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  function anybody(t) { for (var i = 0; i < t.crew.length; i++) if (person(t.crew[i])) return true; return false; }
  function planet(town, x, y) { return { x: P.wrap((town.cx || 0) * P.CW + x), y: (town.cy || 0) * P.CH + y }; }
  function campOf(town) { return planet(town, town.camp.x, town.camp.y); }
  function inTown(town, fn) { var back = G.hereTown(), r; G.enterTown(town); r = fn(); G.enterTown(back); return r; }
  G.trip = function (id) { return G.byId(G.S.trips || [], id) || G.byId(G.S.frays || [], id); };          // a fight inside a town is found the same way: js/49-feuds.js
  G.tripOf = function (p) { return p.at || p.leaving ? G.trip(p.at || p.leaving) : null; };

  /* The town on whose ground those people are, or 0 while they are out there: while they gather, while they are guests or fight there, and until everything hangs in the stores again. */
  G.tripAt = function (t) { return t.why === 'fray' ? t.to : t.inn || t.st === 'gather' ? t.home : t.to && (t.st === 'stay' || t.st === 'pack') ? t.to : 0; };

  /* ================================================================ finding a way across the planet
     A search over a wide net of points: over dry land for walkers, over open water for ships. Returns {pts, len} or null. */
  var cost = [1, 1, 1.3, 1.25, 1.2, 1.6, 2.6, 4.5, 1.2, 1, 3, 1.1, 1.6, 9];
  /* The same ways are asked for again and again: from one town to another, from a pass to a town. The planet does not change, so a way that was found stays as it is. */
  var ways = new Map(), waysOf = null;
  function way(x0, y0, x1, y1, sea) { return G._.atOnce(wayOn(x0, y0, x1, y1, sea)); }
  function* wayOn(x0, y0, x1, y1, sea) {                                     // the same in pieces
    var name = x0 + ',' + y0 + ',' + x1 + ',' + y1 + (sea ? 's' : ''), w; if (waysOf !== P.home.map) { ways.clear(); waysOf = P.home.map; }
    if (ways.has(name)) { w = ways.get(name); ways.delete(name); } else w = yield* findWay(x0, y0, x1, y1, sea);
    ways.set(name, w); if (ways.size > 600) ways.delete(ways.keys().next().value);          // the one that nobody has asked for the longest
    return w && { pts: w.pts.slice(), len: w.len, sea: w.sea };
  }
  var EAST = [1, -1, 0, 0, 1, 1, -1, -1], SOUTH = [0, 0, 1, -1, 1, -1, 1, -1];
  /* Whoever looks for a way from a place looks over the same country as the one before who set out from there: what has been looked at is kept for a while, and so is how far one can get at all from there. It only saves work: the way that is found is the same to the last digit. */
  var nets = new Map(), netsOf = null;
  function netOf(x0, y0, sea) {
    var name = x0 + ',' + y0 + (sea ? 's' : ''), n; if (netsOf !== P.home.map) { nets.clear(); netsOf = P.home.map; }
    if ((n = nets.get(name))) nets.delete(name); else n = { seen: new Map(), half: new Map(), all: null }; nets.set(name, n); if (nets.size > 40) nets.delete(nets.keys().next().value); return n;
  }
  function* findWay(x0, y0, x1, y1, sea) {
    var gap = sea ? 44 : 18, tx = P.dx(x0, x1), ty = y1 - y0, most = sea ? 9000 : 5200, net = netOf(x0, y0, sea), seen = net.seen, half = net.half, hf = [], hk = [], best = new Map(), from = new Map(), k, i, j, d, a, b, c, g, n = 0, end = null, pts, u, v, last, o;
    function key(i, j) { return (i + 2048) * 4096 + j + 2048; }
    function open(i, j) {                                                    // what it costs to be at a point, 0 if one cannot
      var x = x0 + i * gap, y = y0 + j * gap, k, v, kind;
      if (Math.abs(x - x0 - tx) < gap * 1.6 && Math.abs(y - y0 - ty) < gap * 1.6) return y < P.TOP + 30 || y > P.TOP + P.H - 30 ? 0 : sea ? 1.5 : 2;
      k = key(i, j); v = seen.get(k); if (v !== undefined) return v;
      if (y < P.TOP + 30 || y > P.TOP + P.H - 30) v = 0;
      else if (Math.abs(i) < 2 && Math.abs(j) < 2) v = sea ? 1.5 : 2;
      else if (sea) v = P.sea(x, y) ? 1 : 0;
      else { kind = G.landAt(x, y, 9); v = kind === 6 && P.sea(x, y) ? 0 : cost[kind] || 1; }
      seen.set(k, v); return v;
    }
    function between(i, j) { var k = (i + 4096) * 8192 + j + 4096, v = half.get(k); if (v === undefined) half.set(k, v = P.sea(x0 + i / 2 * gap, y0 + j / 2 * gap)); return v; }          // half way from one point to the next
    function far(i, j) { var a = i * gap - tx, b = j * gap - ty; return Math.sqrt(a * a + b * b) / gap; }
    function push(f, k) { var i = hf.length, p; while (i > 0) { p = (i - 1) >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hk[i] = hk[p]; i = p; } hf[i] = f; hk[i] = k; }
    function pop() { var top = hk[0], f = hf.pop(), k = hk.pop(), n = hf.length, i = 0, c; if (n) { for (;;) { c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hf[c + 1] < hf[c]) c++; if (f <= hf[c]) break; hf[i] = hf[c]; hk[i] = hk[c]; i = c; } hf[i] = f; hk[i] = k; } return top; }
    /* Somebody has been everywhere one can get to from here, and the goal is not even beside it. */
    if (net.all) { u = Math.round(tx / gap); v = Math.round(ty / gap); for (c = false, a = -4; a <= 4 && !c; a++) for (b = -4; b <= 4; b++) if (net.all.has(key(u + a, v + b))) { c = true; break; } if (!c) return null; }
    best.set(key(0, 0), 0); push(far(0, 0), key(0, 0));
    while (hk.length && n++ < most) {
      if (n % 400 === 399) yield; k = pop(); i = Math.floor(k / 4096) - 2048; j = k % 4096 - 2048; g = best.get(k);
      if (far(i, j) < 0.9) { end = k; break; }
      o = open(i, j);
      for (d = 0; d < 8; d++) {
        a = i + EAST[d]; b = j + SOUTH[d]; c = open(a, b);
        if (!c || (sea && c === 1 && !between(i + a, j + b))) continue;
        c = g + (d < 4 ? 1 : 1.414) * (c + o) / 2; v = key(a, b); u = best.get(v);
        if (u !== undefined && u <= c) continue;
        best.set(v, c); from.set(v, k); push(c + far(a, b), v);
      }
    }
    if (end === null) { if (!hk.length && n <= most) net.all = best; return null; }
    pts = [P.wrap(x1), y1];
    for (k = from.get(end), last = null; k !== undefined && k !== key(0, 0); k = from.get(k)) { i = Math.floor(k / 4096) - 2048; j = k % 4096 - 2048; u = from.get(k); if (last && u !== undefined && last - k === k - u) { last = k; continue; } last = k; pts.unshift(P.wrap(x0 + i * gap), y0 + j * gap); }
    pts.unshift(P.wrap(x0), y0);
    for (i = 2, u = 0; i < pts.length; i += 2) u += P.dist(pts[i - 2], pts[i - 1], pts[i], pts[i + 1]);
    return { pts: pts, len: u, sea: !!sea };
  }
  G.wayOver = way; G._.wayOn = wayOn;
  /* The open water nearest to a place, within r tiles, or null. */
  function waterBy(x, y, r) {
    for (var d = 12; d <= r; d += 12) for (var a = 0, n = Math.max(8, Math.round(d / 9)); a < n; a++) { var u = x + Math.cos(a / n * 6.2832) * d, v = y + Math.sin(a / n * 6.2832) * d; if (P.sea(u, v) && P.sea(u + (u - x) / d * 20, v + (v - y) / d * 20)) return { x: u, y: v }; }
    return null;
  }
  /* The best boat of a town that can go to sea now and has room for n people, or null. */
  function shipHere(town, n) { return inTown(town, function () { return G.built('ship').concat(bySea(G.built('sailboat')), bySea(G.built('canoe'))).filter(function (b) { return !(n > SEATS[b.k]) && !gone(b); })[0] || null; }); }
  function gone(b) { return !!b.doomed || b.back > G.cal() || G.S.trips.some(function (t) { return t.ship === b.id; }) || !!(G.boats && G.boats.out(b)); }          // with others, or somebody has only gone over to the other bank in it: js/42-boats.js
  function bySea(list) { return list.filter(function (b) { var q = planet(G.hereTown(), b.x + b.w / 2, b.y + b.h / 2), w = waterBy(q.x, q.y, 50); return !!w && !!G.coast() && G.dist(b.x, b.y, G.coast().x, G.coast().y) < 60; }); }
  var REACH = { canoe: 420, sailboat: 1500, ship: 9000 }, SEATS = { canoe: 3, sailboat: 6, ship: 60 };
  /* How fast somebody from a town gets on: on foot, or in a boat of this kind. And how many days a whole way takes: walkers sleep at night, sailors take turns; and it takes a while until everything is aboard, and off it again. */
  function swift(town, k) { return !k ? 0.21 * (1 + 0.035 * Math.min(20, G.levelIn(town, 'travel'))) : k === 'airplane' ? 2.4 : (k === 'ship' ? (G.knows(town, 'steam_engine') ? 1.05 : 0.7) : k === 'sailboat' ? 0.5 : 0.32) * (1 + 0.012 * Math.min(20, G.levelIn(town, 'travel'))); }
  function daysOf(town, road, o) {
    var car = road.k === 'walk' && o && o.to && road.len >= 300 && G._.travel ? G._.travel.wheels(town, o.to, o.n || 1) : null; if (car) return road.len / (swift(town) * 0.72 * car.v) / (P.WALK * C.DAY);
    var foot = swift(town) * 0.72 * (road.k === 'walk' && o && G.mountsFor ? Math.max(1, G.mountsFor(town, o.n) * (o.trade ? 0.6 : 1)) : 1) * (road.k === 'walk' && o && o.to && G.pavedTo && G.pavedTo(town.id, o.to) ? 1.25 : 1);
    return road.legs.reduce(function (n, l) { return n + l.len / (l.sea ? swift(town, road.k) : foot); }, 0) / (P.WALK * C.DAY) + (road.k === 'walk' ? 0 : road.river ? 0.07 : road.k === 'airplane' ? 0.05 : 0.12);
  }
  /* How to get from a town to a place: [{sea, pts, len}, ...] with its exit, or null. Over land if that can be done, otherwise by ship and the rest on foot. Whoever says how many they are gets the faster of the two: o = {n, trade, to: the town}. */
  function route(town, x, y, most, o) {
    var c = campOf(town), dx = P.dx(c.x, x), dy = y - c.y, straight = Math.sqrt(dx * dx + dy * dy), foot = null, exit, at, w, b, r;
    if (straight < (most || 1400)) {
      exit = inTown(town, function () { return G.exitTo(dx, dy); });
      if (exit) { at = planet(town, exit.x + 0.5, exit.y + 0.5); w = way(at.x, at.y, x, y, false); if (G.viaPass && (r = G.viaPass(town, x, y, w, exit))) foot = r; else if (w && w.len < straight * 2.4 + 200) foot = { exit: { x: exit.x, y: exit.y, w: 1, h: 1 }, legs: [w], len: w.len, k: 'walk' }; }
    }
    if (foot && (!o || foot.len < 240)) return foot; b = shipHere(town, foot ? o.n : 0);
    r = (b && byShip(town, b, x, y, foot, o)) || foot; return G._.travel ? G._.travel.better(town, x, y, foot, o, r) : r;
  }
  /* What route() is going to ask for, looked up in pieces. route() itself finds it all ready. */
  function* ahead(town, x, y, most) {
    var c = campOf(town), dx = P.dx(c.x, x), dy = y - c.y, exit, at, w; if (!(Math.sqrt(dx * dx + dy * dy) < most)) return; exit = inTown(town, function () { return G.exitTo(dx, dy); }); if (!exit) return; yield;
    at = planet(town, exit.x + 0.5, exit.y + 0.5); w = yield* wayOn(at.x, at.y, x, y, false); if (G._.viaPassOn) yield* G._.viaPassOn(town, x, y, w, exit);
  }
  /* By boat along the coast, ashore where sailing and walking together take the fewest days, and on by foot. That may be the water nearest to the goal, or the other side of the headland, or any place along the way one would walk.
     The three that look best from afar are worked out. from: where the sea begins for a boat that comes down a river, {x, y, pts: the way to there}. foot: the way without a boat, if there is one; then the boat has to save more than a tenth; with goods it only has to be as quick, because it carries more. */
  function byShip(town, b, x, y, foot, o, from) {
    var at = planet(town, b.x + b.w / 2, b.y + b.h / 2), s = from || waterBy(at.x, at.y, 90), l = [], vs = swift(town, b.k), vl = swift(town) * 0.72, top = foot ? daysOf(town, foot, o) * (o && o.trade ? 1.05 : 0.9) : 1e9, best = null, tried = [], i, j, d, q, p, rest = 0, u, v, n, c, w, r;
    if (!s) return null; function add(q, rest, on) { if (q) l.push({ x: q.x, y: q.y, on: on, t: P.dist(s.x, s.y, q.x, q.y) * 1.1 / vs + rest / vl }); }
    q = waterBy(x, y, 330); if (q) add(q, P.dist(q.x, q.y, x, y) * 1.1, null);
    for (i = 0; i < 8; i++) for (j = 2; j < 15; j++) { u = x + Math.cos(i * 0.7854) * j * 26; v = y + Math.sin(i * 0.7854) * j * 26; if (P.sea(u, v) && P.sea(u + Math.cos(i * 0.7854) * 22, v + Math.sin(i * 0.7854) * 22)) { add({ x: u, y: v }, j * 28.6, null); break; } }
    if (foot && foot.legs.length === 1) for (p = foot.legs[0].pts, i = p.length - 2; i >= 2; i -= 2) {
      d = P.dist(p[i - 2], p[i - 1], p[i], p[i + 1]); n = Math.max(1, Math.round(d / 64)); for (j = 1; j <= n; j++) { u = P.wrap(p[i] + P.dx(p[i], p[i - 2]) * j / n); v = p[i + 1] + (p[i - 1] - p[i + 1]) * j / n; q = waterBy(u, v, 60); if (q) add(q, rest + d * j / n + P.dist(q.x, q.y, u, v) * 1.1, [u, v].concat(p.slice(i))); } rest += d;
    }
    l.sort(function (a, b) { return a.t - b.t; });
    for (i = 0; i < l.length && tried.length < 3; i++) {
      c = l[i]; if (c.t / (P.WALK * C.DAY) + 0.12 >= top || P.dist(s.x, s.y, c.x, c.y) > REACH[b.k] || tried.some(function (z) { return P.dist(z.x, z.y, c.x, c.y) < 50; })) continue; tried.push(c);
      w = way(s.x, s.y, c.x, c.y, true); if (!w || w.len > REACH[b.k] * 1.3) continue; if (from) { for (j = 2, q = from.pts.concat(s.x, s.y); j < q.length; j += 2) w.len += P.dist(q[j - 2], q[j - 1], q[j], q[j + 1]); w.pts = from.pts.concat(w.pts); } else w.pts.unshift(at.x, at.y);
      if (c.on) { r = { pts: [P.wrap(c.x), c.y].concat(c.on), len: 0, sea: false }; for (j = 2; j < r.pts.length; j += 2) r.len += P.dist(r.pts[j - 2], r.pts[j - 1], r.pts[j], r.pts[j + 1]); } else r = way(c.x, c.y, x, y, false); if (!r) continue;
      r = { exit: { x: b.x, y: b.y, w: b.w, h: b.h }, legs: [w, r], len: w.len + r.len, k: b.k, ship: b.id }; d = daysOf(town, r, o); if (d < top) { top = d; best = r; }
    }
    if (best) best.len = ashore(best.legs); return best;
  }
  /* The boat goes right up to the beach: nobody has to walk the last stretch through the waves. legs: over the water, and then on foot. */
  function ashore(legs) {
    var w = legs[0], r = legs[1], p = r.pts, u = p[0], v = p[1], i, j, n, k, x, y, seen = 0; for (i = 2; i < p.length && seen < 140; i += 2) {
      n = Math.max(1, Math.ceil(P.dist(p[i - 2], p[i - 1], p[i], p[i + 1]))); for (j = 1; j <= n && seen < 140; j++, seen++) {
        x = P.wrap(p[i - 2] + P.dx(p[i - 2], p[i]) * j / n); y = p[i - 1] + (p[i + 1] - p[i - 1]) * j / n; k = P.tile(x, y); if (k === 5 || k === 6 || k === 13) { u = x; v = y; continue; }
        if (seen) { x = P.dist(p[0], p[1], u, v); w.pts.push(u, v); w.len += x; r.pts = [u, v].concat(p.slice(i)); r.len = Math.max(1, r.len - x); } return w.len + r.len;
      }
    }
    return w.len + r.len;
  }
  function turned(legs) {                                                    // the same way back
    return legs.slice().reverse().map(function (l) { var p = [], i; for (i = l.pts.length - 2; i >= 0; i -= 2) p.push(l.pts[i], l.pts[i + 1]); return { sea: l.sea, len: l.len, pts: p }; });
  }

  /* ================================================================ setting out, moving, arriving */
  var TITLE = { move: ', moving away', explore: ' exploring', settle: ' and families, looking for a new home', trade: ' with goods', envoy: ' carrying a message', war: ', armed', dig: ', with picks' };
  function start(o) {
    var t = { id: G.id(), k: o.road.k, why: o.why, home: o.town.id, to: o.to || null, crew: o.crew.map(function (p) { return p.id; }), st: 'gather', exit: o.road.exit, legs: o.road.legs, leg: 0, i: 0, x: 0, y: 0, ship: o.road.ship || null, cargo: o.cargo || {}, since: G.S.tick, until: 0, title: '', goal: o.goal || null, sea: false, face: 1, news: [], len: Math.round(o.road.len) }, at;
    if (o.word) t.word = o.word; if (o.road.river) t.river = 1;
    if (t.to) { edgeOf(t, G.town(t.to)); t.door = t.door || 0; }
    if (!t.ship) t.gate = { x: t.exit.x, y: t.exit.y }; else if ((at = G.byId(G.S.builds, t.ship)) && at.lies) at.lies = at.keep = undefined;          // somebody has brought it round to the harbor
    at = planet(o.town, t.exit.x + 0.5, t.exit.y + 0.5); t.x = at.x; t.y = at.y; t.title = G.list(o.crew.slice(0, 2).map(function (p) { return p.name; })) + (o.crew.length > 2 && o.why !== 'settle' ? ' and ' + (o.crew.length - 2) + ' more' : '') + TITLE[o.why];
    G.S.trips.push(t); o.crew.forEach(function (p) { p.leaving = t.id; });
    return t;
  }
  /* The way to another town ends where its land begins, and not at its fire. From there everybody goes in on their own feet, seen by whoever looks up, and later the way back begins at the same spot. */
  function edgeOf(t, town) {
    var l = t.legs[t.legs.length - 1], p = l.pts, ox = (town.cx || 0) * P.CW, oy = (town.cy || 0) * P.CH, m = town.map, out = [p[0], p[1]], len = 0, i, k, n, d, dx, dy, x, y, q;
    if (l.sea || !m || !G.stepIn) return;
    for (i = 2; i < p.length; i += 2) {
      dx = P.dx(p[i - 2], p[i]); dy = p[i + 1] - p[i - 1]; d = Math.sqrt(dx * dx + dy * dy); n = Math.max(1, Math.ceil(d));
      for (k = 1; k <= n; k++) {
        x = P.wrap(p[i - 2] + dx * k / n); y = p[i - 1] + dy * k / n; q = { x: P.dx(ox, x), y: y - oy };
        if (q.x < 0 || q.y < 0 || q.x >= m.w || q.y >= m.h || (G.under && G.under(x, y))) continue;
        q = inTown(town, function () { return G.stepIn(q.x, q.y); }); if (!q) return;                // nothing but water there: as before
        t.door = { x: q.x, y: q.y }; out.push(P.wrap(ox + q.x + 0.5), oy + q.y + 0.5); len += d * k / n;
        t.legs = t.legs.slice(0, -1).concat([{ sea: false, pts: out, len: len }]); t.len = Math.round(t.len - l.len + len); return;
      }
      out.push(p[i], p[i + 1]); len += d;
    }
  }
  /* In a world from before this was so, those who are on the way stop there as well, unless they are already past it. */
  G.on('loaded', function () {
    ((G.S && G.S.trips) || []).forEach(function (t) {
      var old = t.legs, len = t.len, l; if (!t.to || t.door !== undefined || !old || !/^(gather|out|stay)$/.test(t.st) || !G.byId(G.S.towns, t.to)) return; edgeOf(t, G.town(t.to)); t.door = t.door || 0; l = t.legs[t.legs.length - 1];
      if (t.st === 'out' && t.leg === t.legs.length - 1 && t.i * 2 + 3 >= l.pts.length) { t.legs = old; t.len = len; t.door = 0; }
    });
  });
  /* What somebody does who is about to leave: walk to where the way begins, and go. */
  G.leaveAct = function (p) {
    var t = G.trip(p.leaving), e;
    if (!t) { p.leaving = null; return null; }
    e = t.exit;
    var stop = G.idolStop && G.idolStop(p, t); if (stop) return stop;          // a moment in front of the idol first
    return { type: 'leave', label: t.sea || t.k !== 'walk' ? 'Going aboard' : 'Setting out', steps: [['go', e.x, e.y, e.w, e.h, 1], ['do', 'depart']], i: 0, n: 0, busy: true };
  };
  G.depart = function (p) {
    var t = G.trip(p.leaving);
    p.leaving = null; p.guest = null; if (!t) return;
    p.at = t.id; p.in = null; p.carry = null; p.act = null; p.pose = 'stand'; p.tool = null; p.say = null; if (p.home) { if (t.st === 'gather' && !/^(settle|move|away)$/.test(t.why)) p.bed = p.home; else G.homesChanged = true; p.home = null; } if (t.st === 'pack' && G.byId(G.S.towns, t.home)) p.town = t.home; G.folkChanged();
    crewOf(t).forEach(function (q) { if (q.leaving === t.id && G.age(q) < 3 && (q.mom === p.id || q.dad === p.id)) G.depart(q); });      // the smallest are carried
    if (t.st !== 'out' && t.st !== 'back' && crewOf(t).every(function (q) { return q.at === t.id; })) setOut(t);
  };
  function setOut(t) {
    var b = t.ship && G.byId(G.S.builds, t.ship), home = G.town(t.home), first = t.st === 'gather';
    t.st = first ? 'out' : 'back'; t.leg = 0; t.i = 0; t.sea = t.legs[0].sea; t.x = t.legs[0].pts[0]; t.y = t.legs[0].pts[1];
    if (b && first) { b.state = 1; if (G._.travel) G._.travel.gone(b); }
    if (first) {
      if (t.left && G.wentApart) G.wentApart(t, crewOf(t), home);                             // js/49-feuds.js has the words for this
      else if (t.why === 'explore') G.log('voyage', names(t) + (t.k === 'airplane' ? ' took off in the airplane to see what is behind everything they know.' : t.river ? ' went off by boat to see where the river goes.' : t.sea ? ' sailed out to see what lies beyond the water.' : ' walked out past the last hill to see what is there.'), { who: t.crew });
      else if (t.part && t.why === 'settle' && G.wentOut) G.wentOut(t, crewOf(t), home);          // js/49-yonder.js knows why
      else if (t.why === 'settle') G.log('voyage', names(t) + ' left ' + low2(home.name) + ' to build a home somewhere new. Everybody came to see them off.', { who: t.crew, big: true });
      else if (t.why === 'war') G.marched(t);
      G.emit('voyage', { ship: t, what: 'leave' });
    }
  }
  function low2(name) { return String(name).replace(/^The /, 'the '); }
  function pace(t) { return t.sea && t.sails ? 0.7 : swift(G.town(t.home), t.sea ? t.k : null); }          // sails: a steamer without coal (js/49-fire.js)
  /* A journey takes the same number of days of the calendar whether every day is lived or one stands for many: nobody on the road loses the days that nobody watched. So everything about
     journeys, how far they get, how long they rest and how often somebody sets out, counts how many days this one stands for. */
  function many() { return Math.max(1, G.S.flow || 1); }                         // days of the calendar that this one stands for
  function rest(days, least) { return G.S.tick + Math.round(C.DAY * Math.max(least, days / many())); }
  G.tripDays = many;
  function move(t) {
    var l = t.legs[t.leg], nx, ny, dx, dy, d, x0, y0, n = many() * P.WALK / G.steps(), v = pace(t) * (G.starPace ? G.starPace(t) : 1) * (G.wayPace ? G.wayPace(t) : 1);                    // whoever knows the pictures in the stars walks straighter
    if (G._.travel && G._.travel.held(t)) return;                                // beside the airplane, until it is light and the storm is over
    if (!t.sea && G.darkness() > 0.75) { t.camp = true; return; }                // walkers sleep at night, sailors take turns
    if (!t.sea && n < 40) again(t); l = t.legs[t.leg]; t.camp = false; if (!t.sea && G.steepAt) v *= G.steepAt(t);                  // bare rock has to be climbed
    if (!t.sea && G.tripRide) v *= G.tripRide(t);                              // on horseback: js/29-herds.js
    if (!t.sea && G.pavedTo && G.pavedTo(t.home, t.to)) v *= 1.25;               // somebody has built a road: js/49-works.js
    if (G.wayAir) v *= G.wayAir(t);                                          // the weather out there, and the line: js/21-climate.js
    v *= n;
    while (v > 0 && l) {
      if (t.i * 2 + 3 >= l.pts.length + 0) { t.leg++; t.i = 0; l = t.legs[t.leg]; if (!l) { reach(t); return; } if (t.sea && !l.sea) landed(t); t.sea = l.sea; continue; }
      nx = l.pts[t.i * 2 + 2]; ny = l.pts[t.i * 2 + 3]; dx = P.dx(t.x, nx); dy = ny - t.y; d = Math.sqrt(dx * dx + dy * dy); x0 = Math.min(v, 10);          // in small pieces, or they would run past what there is to see
      if (Math.abs(dx) > 0.5) t.face = dx < 0 ? -1 : 1;
      t.up = Math.abs(dy) > Math.abs(dx) * 1.4 ? (dy < 0 ? -1 : 1) : 0;
      if (d <= x0) { t.x = nx; t.y = ny; t.i++; v -= d; y0 = d; if (!t.sea && G.wentTo) G.wentTo(t, l.pts[t.i * 2 - 2], l.pts[t.i * 2 - 1], nx, ny); } else { t.x = P.wrap(t.x + dx / d * x0); t.y += dy / d * x0; v -= x0; y0 = x0; }
      if ((t.seen = Math.round(((t.seen || 0) + y0) * 100) / 100) >= (t.sea && t.k === 'airplane' ? 30 : 10)) { t.seen = 0; look(t); }
    }
  }
  /* About every half day they sit down and look at the rest of the way again. Is there a pass by now, or has it been a detour from the beginning? What saves less than a tenth is not worth the argument. At most one party looks for a way in the same moment. */
  var asked = -1; G.on('loaded', function () { asked = -1; });
  function again(t) {
    var S = G.S, l = t.legs[t.leg], p, n, i, rest, x1, y1, w; if (many() > 2 || S.tick - (t.looked === undefined ? t.since : t.looked) < C.DAY / 2 || !l || l.sea || t.why === 'war' || t.why === 'dig' || (t.wrong && !t.wrong.told) || asked === S.tick) return; t.looked = S.tick;
    p = l.pts; n = p.length; i = t.i * 2 + 2; if (i >= n) return; x1 = p[n - 2]; y1 = p[n - 1]; for (rest = P.dist(t.x, t.y, p[i], p[i + 1]); i < n - 2; i += 2) rest += P.dist(p[i], p[i + 1], p[i + 2], p[i + 3]);
    if (rest < 110 || rest < P.dist(t.x, t.y, x1, y1) * 1.12) return; asked = S.tick;                          // the crow would hardly be there sooner
    w = way(Math.round(t.x), Math.round(t.y), x1, y1, false); if (G.passOn) w = G.passOn(Math.round(t.x), Math.round(t.y), x1, y1, w ? Math.min(w.len, rest * 0.9) : rest * 0.9) || w; if (!w || w.len * 1.1 > rest) return;
    p = p.slice(0, t.i * 2 + 2).concat([t.x, t.y], w.pts.slice(2)); for (i = 2, n = 0; i < p.length; i += 2) n += P.dist(p[i - 2], p[i - 1], p[i], p[i + 1]); t.len = Math.round(t.len - l.len + n); t.legs[t.leg] = { sea: false, pts: p, len: n }; t.shorter = (t.shorter || 0) + 1;
  }
  function look(t) { P.discover(t.x, t.y, t.sea ? (t.k === 'airplane' ? 52 : 30) : 20 + (G.knows(G.town(t.home), 'lens') ? 6 : 0)); notice(t); }
  function landed(t) { t.anchor = { x: t.x, y: t.y }; if (t.why === 'explore' && !t.river) G.emit('voyage', { ship: t, what: 'land' }); }

  /* The end of the way: a new place, a town, or home again. */
  function reach(t) {
    if (G.mine && (t.st === 'back' ? !G.owns(t.home) : t.why === 'settle' || (t.to && !G.owns(t.to)))) { t.knock = 1; return; }          // that town is lived somewhere else right now: they come in as soon as everybody has told what has changed
    if (t.st === 'back') { comeHome(t); return; }
    if (t.why === 'settle') { settle(t); return; }
    if (t.why === 'war') { G.raid(t); return; }
    if (t.why === 'move') { moveIn(t); return; }
    if (t.to) { visit(t); return; }
    t.st = 'stay'; t.until = rest(0.5, 0.06);
    if (t.word && t.word.k === 'half') t.until = rest(4, 0.8);           // whoever is there first waits for the other
  }
  function visit(t) {
    var town = G.town(t.to), k, got = [];
    t.st = 'stay'; t.until = rest(1.1, 0.3);                                   // long enough to be seen, asked and fed
    enter(t, town); crewOf(t).forEach(function (p) { p.guest = t.id; });          // guests go home again, whatever they are asked
    if (G.meetTowns) G.meetTowns(t, town);
    for (k in t.cargo) { inTown(town, function () { G.addStock(k, t.cargo[k]); }); got.push(k); }
    t.cargo = {};
    if (t.why === 'trade') t.cargo = goods(town, G.town(t.home), hold(t));
    if (G.guestsAt) G.guestsAt(t, town, got);                                  // they look around, and are looked at
    if (got.length && t.why === 'trade' && !(G._.travel && G._.travel.first(t, G.town(t.home), town))) G.log('trade', names(t) + ' reached ' + low2(town.name) + (t.ship || t.ride ? ' ' + G._.travel.how(t) : '') + ' with ' + G.list(got.slice(0, 3).map(function (k) { return low(G.nameOf(k, 2)); })) + '.', { who: t.crew });
  }
  G.landIn = function (t, town) { enter(t, town); };
  /* Everybody aboard walks into a town, from the side they came. */
  function enter(t, town) {
    var door = town.id === t.to ? t.door : t.ship ? null : t.gate || endOf(t, town), crew = crewOf(t);
    var spot = inTown(town, function () { if (door && G.canStand(door.x, door.y) && G.stepsTo(door.x, door.y) < 400) return door; var c = campOf(town), v = town.id === t.home && t.ship && G.byId(G.S.builds, t.ship), b = v && (t.river || t.k === 'airplane') ? beside(v, town) : t.k !== 'airplane' && !t.river && (t.sea || t.anchor) ? G.coast() : null, e = b || G.exitTo(P.dx(c.x, G.P.wrap(cameFrom(t).x)), cameFrom(t).y - c.y); return e || town.camp; });
    t.exit = { x: spot.x, y: spot.y, w: 1, h: 1 };
    if (G.inARow && G.inARow(t, crew)) crew = crew.slice(0, 1);                  // a band comes in one behind the other: js/49-warpath.js
    crew.forEach(function (p, i) { setFoot(t, town, p, i); });
    G.folkChanged();
  }
  /* Dry ground beside a boat or an airplane that has come home. */
  function beside(b, town) { var r, i, u, v; for (r = 1; r < 9; r++) for (i = 0; i < 16; i++) { u = Math.round(b.x + b.w / 2 + Math.cos(i * 0.3927) * (r + b.w / 2)); v = Math.round(b.y + b.h / 2 + Math.sin(i * 0.3927) * (r + b.h / 2)); if (G.canStand(u, v) && G.stepsTo(u, v) < 400) return { x: u, y: v }; } return null; }
  function hold(t) { return G._.travel ? G._.travel.load(t.ride || t.k) : 1; }          // how much more goes along than on somebody's back
  /* Where the way itself ends, if that is on this town's land. */
  function endOf(t, town) { var l = t.legs[t.legs.length - 1].pts, x = Math.floor(P.dx((town.cx || 0) * P.CW, l[l.length - 2])), y = Math.floor(l[l.length - 1] - (town.cy || 0) * P.CH), m = town.map; return m && x >= 0 && y >= 0 && x < m.w && y < m.h ? { x: x, y: y } : null; }
  function setFoot(t, town, p, i) {
    var spot = t.exit, home = town.id === t.home, b = home && p.bed && G.byId(G.S.builds, p.bed), it = b && b.town === town.id && !b.doomed && G.item(b.k);
    p.at = null; p.town = town.id; p.home = null; p.act = null; p.in = null; p.x = p.px = G.clamp(spot.x + 0.5 + (i % 3) * 0.5 - 0.5, 0.5, P.CW - 0.5); p.y = p.py = G.clamp(spot.y + 0.5 + (i > 2 ? 0.4 : 0), 0.5, P.CH - 0.5);
    p.need.food = Math.min(p.need.food, 52); p.need.water = Math.min(p.need.water, 50); p.need.company = Math.min(p.need.company, 45);
    if (t.why === 'war') p.guest = home ? null : t.id;
    if (!home) { if (t.why === 'move') p.bed = undefined; if (t.why !== 'war' || (t.word && t.word.k === 'guard')) G.homesChanged = true; return; }
    if (it && it.beds && G.S.people.filter(function (q) { return q.home === b.id; }).length < it.beds) p.home = b.id; else G.homesChanged = true;          // the bed they left in the morning they set out
    p.bed = undefined;
  }
  G.setFoot = function (t, p, i) { setFoot(t, G.town(t.st === 'back' ? t.home : t.to), p, i || 0); G.folkChanged(); };
  function cameFrom(t) { var l = t.legs[t.legs.length - 1].pts, n = Math.max(0, l.length - 8); return { x: l[n], y: l[n + 1] }; }
  function comeHome(t) {
    var home = G.town(t.home), b = t.ship && G.byId(G.S.builds, t.ship), k, days = Math.max(1, Math.round((G.cal() - G.cal(t.since)) / C.DAY));
    if (!t.inn) {
      if (b) b.state = 0;
      t.anchor = t.ship ? { x: t.x, y: t.y } : null; enter(t, home); crewOf(t).forEach(function (p) { p.guest = null; });
      if (t.why === 'war' && G.bandIn && G.bandIn(t)) return;                    // they walk to the stores first, and are home when everything hangs there again: js/49-warpath.js
    }
    for (k in t.cargo) inTown(home, function () { G.addStock(k, t.cargo[k]); });
    crewOf(t).forEach(function (p) { p.bother.travel = 0; p.need.joy = Math.min(100, p.need.joy + 30); p.skill.explore = Math.min(100, (p.skill.explore || 0) + 8 * Math.max(0.15, G.share())); if (t.why === 'explore') p.tale = { tick: G.S.tick, text: t.news[0] || '' }; });
    G.S.trips.splice(G.S.trips.indexOf(t), 1);
    if (G.backHome) G.backHome(t, home);
    if (t.why === 'war') G.bandHome(t);
    if (t.why === 'explore') G.log('voyage', names(t) + ' came home after ' + (days === 1 ? 'a day' : days + ' days') + (t.news.length ? ', full of stories about ' + G.list(t.news.slice(0, 2)) + '.' : '. The land goes on and on, they say.'), { who: t.crew });
    G.emit('voyage', { ship: t, what: 'home' });
  }
  G.homeAgain = comeHome;
  /* Called every tick. */
  G.voyages = function () { var l = G.S.trips; if (l && l.length) G.each(l, onTheWay, strayed); };
  function onTheWay(t, i) {
      var S = G.S, list = S.trips; if (t.knock && !G.mine) { delete t.knock; reach(t); return; } if (G.mine && (t.knock || !G.owns(G.tripAt(t)))) return; if (t.fight && !t.fight.over) G.fightTick(t);          // with several cores at work everybody looks after those who are on their ground
      if (!anybody(t)) { list.splice(i, 1); if (t.ship && (t = G.byId(S.builds, t.ship))) t.state = 0; return; }          // some fishermen bring the boat back
      if (t.why === 'war' && G.bandTick && G.bandTick(t)) return;              // step by step, as long as days are lived one after the other: js/49-warpath.js
      if (t.wait) { t.camp = G.darkness() > 0.5; if (G.darkness() < 0.3) reach(t); return; }                // outside a town they came to fight, until it is light
      if (t.st === 'out' || t.st === 'back') move(t);
      else if (t.why === 'dig' && t.st === 'stay' && G.digTick && G.digTick(t)) return;          // digging from the far side: js/25-passes.js
      else if (t.st === 'stay' && S.tick >= t.until) {
        t.legs = turned(t.legs); t.leg = 0; t.i = 0;
        if (t.to) { t.st = 'pack'; t.since2 = S.tick; crewOf(t).forEach(function (p) { p.leaving = t.id; }); } else { t.st = 'back'; t.sea = t.legs[0].sea; }
      } else if ((t.st === 'gather' && S.tick - t.since > 620) || (t.st === 'pack' && S.tick - t.since2 > 620)) crewOf(t).forEach(function (p) { if (p.leaving === t.id && !(G.stillGoing && G.stillGoing(t, p))) G.depart(p); });
  }
  /* A journey in which something goes wrong at every step does not get anywhere (G.each, js/05-faults.js): whoever was on it is home again. */
  function strayed(t) {
    var home = G.town(t.home), b = t.ship && G.byId(G.S.builds, t.ship); if (b) b.state = 0; crewOf(t).forEach(function (p) { p.at = p.guest = p.leaving = p.act = p.carry = null; p.armed = undefined; p.pose = 'stand'; p.x = p.px = home.camp.x + 0.5; p.y = p.py = home.camp.y + 1.5; }); G.folkChanged();
    G.log('voyage', names(t) + ' came home by another road, and would rather not talk about it.', { who: t.crew });
  }

  /* Whoever has stood outside since somebody else had that town in hand: js/50-together.js. */
  G.letIn = function () { (G.S.trips || []).slice().forEach(function (t) { if (!t.knock) return; delete t.knock; if (crewOf(t).length) reach(t); }); };

  /* ================================================================ what they see, and the names they give it */
  var KIND = { 3: 'desert', 7: 'mountains', 10: 'ice', 11: 'steppe', 12: 'jungle', 2: 'forest', 1: 'plain' };
  var MOST = { sea: 6, desert: 5, mountains: 5, ice: 4, steppe: 4, jungle: 4, forest: 5, plain: 4, shore: 6 };          // of one kind, that anybody bothers to name. The names themselves: js/28-names.js
  /* One after the other: the second sea is not told like the first. js/49-goals.js looks for the salt, for the other side and for the mountains. */
  var SAID = {
    sea: ['{n} came to water with no other side. It tastes of salt and never stops moving. They call it {c}.', '{n} heard it for half a day before they saw it: water, and behind it more water, with no other side. Its name is {c} now.', 'The land simply stopped, and {n} stood in front of a great deal of salt water, with wet shoes. They have named it {c}.'],
    desert: ['{n} found a country of nothing but sand, and named it {c}.', 'Behind the last bush {n} found sand, and behind the sand there was more of it. They call it {c}.', '{n} walked for two days without seeing anything that had leaves. It is all sand out there, and its name is {c}.'],
    mountains: ['{n} stood under mountains that keep their snow all summer. The name they brought home for them is {c}.', '{n} wanted to know what is behind the hills. It was mountains, and behind those were bigger ones. They call the place {c}.', '{n} looked up until it hurt. Such mountains need a name, and theirs is {c}.'],
    ice: ['{n} walked until the ground itself was ice, and turned back with blue fingers. They named it {c}.', 'It was so cold where {n} had been that the soup had to be carried in pieces. They have named the place {c}.', '{n} came to a country where nothing grows and nothing melts, and where one can hear the snow think. They call it {c}.'],
    steppe: ['{n} crossed a dry, wide country where the ground cracks like an old pot. They call it {c}.', '{n} came through a country that belongs to the grass and the sky, half each, and where a tree is only a rumor. They call it {c}.', 'For days {n} met nobody but the wind. That dry, wide country is called {c} now.'],
    jungle: ['{n} found a forest so thick that noon is green. They call it {c}.', '{n} needed a whole day for a distance that one can throw a stone, so thick is the forest there. They have named it {c}.', 'Where {n} went, it rains from the leaves even when it does not rain. That forest is called {c} now.'],
    forest: ['{n} walked for days, and there were trees all the way. They call it {c}.', '{n} went into a wood one morning and came out of it three days later. It has a name now: {c}.', '{n} tried to count the trees and gave up before noon. They have named all of it {c}.'],
    plain: ['{n} found grass that reaches to the sky on every side, and called it {c}.', '{n} came over a hill and saw grass, no end to it, and a great many birds that were in no hurry. They call it {c}.', '{n} lay down in the grass for a moment and woke up in the evening. A place like that ought to have a name, and now it has one: {c}.'],
    shore: ['{n} stepped ashore on a land nobody at home knew was there. They named it {c}.', 'There was land after all. {n} waded ashore, sat down, and waited for the ground to stop moving. They named it {c}.', '{n} had seen nothing but water for so long that they said good morning to the first tree. The land over there is called {c} now.']
  };
  var A = { sea: 'the sea', desert: 'sand without end', mountains: 'mountains that keep their snow', ice: 'a land made of ice', steppe: 'a wide dry country', jungle: 'a forest as thick as soup', forest: 'woods that go on for days', plain: 'grass up to the sky', shore: 'a land across the water' };
  /* Where the name comes from, now and then. {p}: the one it is called after. */
  var WHY = { way: ['It is a long story, and most of it is true.', 'Something had happened on the way there.', 'Whoever was there knows why.', 'At home they had to explain that.'], who: ['{p} had nothing against it.', 'It was not {p} who suggested it, says {p}.', '{p} has mentioned it twice since.'], word: ['Nobody can say where the word came from.', 'It does not mean anything yet.', 'They tried out a few words, and this one stayed.', 'It is a word for this and for nothing else.'],
    days: ['They had counted.', 'That is how far it is from home.'], beast: ['It had been standing there, looking at them.', 'They had company there.'] };
  function why(q, n) { var l = WHY[q.how]; return l && G.hash(n, 3, 29) < 0.5 ? ' ' + l[Math.floor(G.hash(n, 4, 29) * l.length)].replace(/\{p\}/g, q.p || 'Nobody') : ''; }
  /* Days on foot from the town they come from. */
  function daysFrom(t) { var h = G.byId(G.S.towns, t.home), c = h && campOf(h); return c ? Math.round(P.dist(c.x, c.y, t.x, t.y) / P.STEP) : 0; }
  function notice(t) {
    var S = G.S, k = G.landAt(t.x, t.y, 8), kind = null, near, called, who, i, x, y, c;
    if (t.sea && t.k !== 'airplane') return;
    if (t.anchor && !t.told && t.k !== 'airplane' && !t.river) { t.told = true; kind = 'shore'; }
    else {
      for (i = 0; i < 4 && !kind; i++) { x = t.x + [26, -26, 0, 0][i]; y = t.y + [0, 0, 22, -22][i]; if (P.sea(x, y)) kind = 'sea'; }
      if (kind !== 'sea') { kind = KIND[k]; if (kind && G.landAt(t.x + 30, t.y, 8) !== k && G.landAt(t.x - 30, t.y, 8) !== k) kind = null; }
    }
    if (!kind) return;
    near = S.lands.some(function (l) { return l.kind === kind && P.dist(l.x, l.y, t.x, t.y) < (kind === 'sea' ? 2600 : 1100); }); if (near) return;
    c = S.lands.filter(function (l) { return l.kind === kind; }).length; if (c >= MOST[kind]) return;
    who = crewOf(t).map(function (p) { return p.name; }); called = G.naming.land(kind, who, G.rnd(), t.anchor ? 0 : daysFrom(t));
    var land = { id: G.id(), name: G.cap(called.name), x: t.x, y: t.y, tick: S.tick, by: who, kind: kind };
    S.lands.push(land); t.news.push(A[kind]);
    G.log('discover', (t.k === 'airplane' ? G._.travel.seen[c % 3].replace('{what}', A[kind]) : SAID[kind][c % 3]).replace('{n}', names(t)).replace('{c}', called.name) + why(called, land.id), { who: t.crew, big: c === 0 });
    G.emit('discover', { land: land });
  }

  /* ================================================================ who goes, and where */
  function free(p) { return !p.at && !p.leaving && !p.guest && !p.sick && !p.preg && p.need.food > 25; }
  function hasBaby(p) { return p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 3; }); }
  function away(town, why) { return G.S.trips.filter(function (t) { return t.home === town.id && (!why || t.why === why); }); }
  function wanderers(town, n) {
    return inTown(town, function () {
      return G.folk().filter(function (p) { var a = G.age(p); return a >= 17 && a < 56 && free(p) && !hasBaby(p) && !G.S.projects.some(function (q) { return q.first && q.by === p.id; }); })
        .map(function (p) { return [(p.bother.travel || 0) * 0.5 + (p.bother.wonder || 0) * 0.3 + p.trait.curious * 40 + (p.trait.hardy || 0) * 20 + (p.skill.explore || 0) * 0.3 + (G.goalPull ? G.goalPull(p, 'journey') : 0) + G.rnd() * 25, p]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, n).map(function (q) { return q[1]; });
    });
  }
  function explore(town) {
    var S = G.S, crew, c = campOf(town), i, j, a, d, best = null, bs = -1e9, s, x, y, m, road, ship = shipHere(town), far, was, l, out;
    if (away(town, 'explore').length || !G.knows(town, 'basket') && !G.knows(town, 'water_skin')) return;
    crew = wanderers(town, G.chance(0.6) ? 2 : 1); if (!crew.length) return;
    far = inTown(town, function () { return G.folk().length; });                 // the more of them there are, the farther somebody goes to look for a place
    d = (80 + 38 * G.eraOf(town).id + 5 * G.levelIn(town, 'travel') + G.clamp(far - 14, 0, 26) * 15) * G.range(0.7, 1.25) * 3;
    if (G._.travel && (out = G._.travel.look(town, crew))) return start({ why: 'explore', town: town, crew: crew, road: out.road, goal: out.goal });          // up the river, or through the air
    l = ship && ship.k !== 'ship' ? Math.floor(REACH[ship.k] * 0.8 / 60) : 90; if (ship && crew.length > SEATS[ship.k]) ship = null;
    if (ship && G.chance(0.6)) {                             // out to sea, until there is land again; in a small boat not farther than it goes
      if (ship.k === 'ship') crew = wanderers(town, 3); a = G.rnd() * 6.2832; m = ship.k === 'ship' ? 5 : 2;
      for (i = 0; i < 14; i++, a += 0.45) {
        for (j = m, was = 0; j < l; j++) { x = c.x + Math.cos(a) * j * 60; y = c.y + Math.sin(a) * j * 60; if (y < P.TOP + 700 || y > P.TOP + P.H - 700) break; if (P.sea(x, y)) was++; else if (was >= m) { if (!P.been(x, y)) { s = -j - G.rnd() * 25 + was * 0.3; if (s > bs) { bs = s; best = { x: x, y: y }; } } break; } }
      }
      if (ship.k === 'ship' && G.towardLine && (l = G.towardLine(c))) best = l;                     // where does the warm come from? js/21-climate.js
      if (best) { road = route2(town, best, 60 + G.rnd() * 90); if (road) return start({ why: 'explore', town: town, crew: crew, road: road, goal: best }); }
      if (ship.k === 'ship') return; best = null; bs = -1e9;
    }
    for (i = 0; i < 12; i++) {
      a = G.rnd() * 6.2832; x = c.x + Math.cos(a) * d; y = c.y + Math.sin(a) * d * 0.8; if (P.sea(x, y) || y < P.TOP + 200 || y > P.TOP + P.H - 200) continue;
      for (s = 0, j = 1; j < 6; j++) if (!P.been(c.x + Math.cos(a) * d * j / 5, c.y + Math.sin(a) * d * 0.8 * j / 5)) s += j;
      s += G.rnd() * 4; if (s > bs) { bs = s; best = { x: x, y: y }; }
    }
    if (!best || bs < 3) return;
    exitFirst(town, best, function (r) { road = r; });
    if (road && road.len < d * 2.6 + 80) start({ why: 'explore', town: town, crew: crew, road: road, goal: best });
  }
  function exitFirst(town, q, fn) {
    var c = campOf(town), e = inTown(town, function () { return G.exitTo(P.dx(c.x, q.x), q.y - c.y); }), at, w;
    if (!e) return; at = planet(town, e.x + 0.5, e.y + 0.5); w = way(at.x, at.y, q.x, q.y, false);
    if (w) fn({ exit: { x: e.x, y: e.y, w: 1, h: 1 }, legs: [w], len: w.len, k: 'walk' });
  }
  /* Somebody wants to see something for themselves (js/49-goals.js): a place on the planet, q = {x, y}, or another town, q = {to: id}. Gives the journey, or null if there is no way. */
  G.sendOut = function (town, crew, q) {
    var road = null, c = q.to ? campOf(G.town(q.to)) : null; if (!crew.every(free) || (!c && away(town, 'explore').length > (q.also ? 2 : 0))) return null;
    if (c) road = route(town, c.x, c.y, 2600, { n: crew.length, to: q.to }); else exitFirst(town, q, function (r) { road = r; });
    return road && (road.k !== 'walk' || road.len < 1500) ? start({ why: c ? 'trade' : 'explore', town: town, crew: crew, road: road, to: q.to || null, goal: c ? null : q }) : null;
  };
  /* By ship to a shore, and then some way inland. */
  function route2(town, q, inland) {
    var b = shipHere(town), at = planet(town, b.x + b.w / 2, b.y + b.h / 2), s = waterBy(at.x, at.y, 90), l = waterBy(q.x, q.y, 200), w, dx, dy, d, e, r;
    if (!s || !l) return null;
    w = way(s.x, s.y, l.x, l.y, true); if (!w) return null;
    w.pts.unshift(at.x, at.y); dx = P.dx(l.x, q.x); dy = q.y - l.y; d = Math.sqrt(dx * dx + dy * dy) || 1; e = { x: P.wrap(q.x + dx / d * inland), y: q.y + dy / d * inland };
    r = way(l.x, l.y, e.x, e.y, false) || { pts: [l.x, l.y, q.x, q.y], len: d, sea: false }; ashore([w, r]);
    return { exit: { x: b.x, y: b.y, w: b.w, h: b.h }, legs: [w, r], len: w.len + r.len, k: b.k, ship: b.id };
  }

  /* ================================================================ a place for a town */
  var MUST = { oak: 9, pine: 5, berrybush: 9, appletree: 3, figtree: 2, hazel: 4, rocks: 9, flintbed: 4, claybank: 4, sandbar: 3, reeds: 6, tallgrass: 8, wildgrain: 6, flaxpatch: 4, herbs: 5, flowers: 7, fishing: 3, nest: 2, hive: 1, mushrooms: 2, rootpatch: 2 };
  /* Looks a land over: {x, y, score} of the best camp in it, or null. */
  function placeIn(cx, cy) {
    var l = P.piece(cx, cy), t = l.t, w = l.w, h = l.h, x, y, i, j, k, s, best = null, top = -1e9, green = 0, wet = 0, d;
    for (i = 0; i < t.length; i++) { k = t[i]; if (k < 3 || k === 9 || k === 11 || k === 12) green++; else if (k === 5 || k === 6) wet++; }
    if (green < t.length * 0.42 || wet < 40) return null;
    for (y = 16; y < h - 16; y += 2) for (x = 22; x < w - 22; x += 2) {
      for (s = 0, j = -5; j <= 5 && s < 9; j++) for (i = -6; i <= 6; i++) { k = t[(y + j) * w + x + i]; if (k > 2 && k !== 11 && k !== 12) s += 3; else if (k === 2 || k === 12) s += 0.12; }
      if (s >= 9) continue;
      for (d = 0, j = -14; j <= 14; j += 2) for (i = -14; i <= 14; i += 2) { k = t[(y + j) * w + x + i]; if (k === 5) d++; }
      if (!d) continue;
      s = -s + Math.min(d, 8) * 0.8 - (Math.abs(x - w / 2) / w + Math.abs(y - h / 2) / h) * 6; if (s > top) { top = s; best = { x: x, y: y }; }
    }
    return best && { x: best.x, y: best.y, score: top + green / t.length * 10 };
  }
  /* A first glance from a hill: is it green at all? */
  function green(cx, cy) { for (var i = 0, n = 0, k; i < 15; i++) { k = G.landAt((cx + (i % 5 + 0.5) / 5) * P.CW, (cy + (Math.floor(i / 5) + 0.5) / 3) * P.CH, 8); if (k < 3 || k === 11 || k === 12) n++; } return n >= 7; }
  /* A few times a year somebody thinks about a place that explorers have seen: could one live there? The best ones are remembered in S.sites. */
  function scout(t) { G._.atOnce(scouting(t)); }
  function* scouting(t) {
    var S = G.S, keys = Object.keys(S.trod || {}), i, k, c, q, lat, most = Math.min(70, 12 + S.towns.length * 2);
    if (t) keys = keys.filter(function (k) { c = k.split(','); return Math.abs(P.dx((t.cx || 0) * P.CW, c[0] * P.CW)) < P.CW * 6 && Math.abs((t.cy || 0) - c[1]) < 8; });          // in the country around one town
    S.sites = (S.sites || []).filter(function (s) { return clear(s.cx, s.cy); });
    for (i = 0; i < 40 && keys.length; i++) {
      k = G.pick(keys); c = k.split(',').map(Number); if (!clear(c[0], c[1]) || S.sites.some(function (s) { return s.cx === c[0] && s.cy === c[1]; }) || (S.nosite || {})[k]) continue;
      lat = Math.abs(P.lat(c[1] * P.CH)); if (lat > 1.05 || !green(c[0], c[1])) { S.nosite = S.nosite || {}; S.nosite[k] = 1; continue; }
      yield* P.pieceOn(c[0], c[1]); q = placeIn(c[0], c[1]);
      if (!q) { S.nosite = S.nosite || {}; S.nosite[k] = 1; return; }
      q = { cx: c[0], cy: c[1], x: q.x, y: q.y, score: Math.round(q.score * 10) / 10 }; if (G.whoSaw && (i = G.whoSaw(c[0], c[1]))) q.by = i;          // whose idea it is: js/49-yonder.js
      S.sites.push(q); S.sites.sort(function (a, b) { return b.score - a.score; }); S.sites.length = Math.min(S.sites.length, most);
      return;                                                                // one land a day is enough to think about
    }
  }
  /* Three or four days on foot from the next town at least: nobody has a neighbor's smoke in the kitchen, and there is still somebody to walk to. */
  function clear(cx, cy) { return !G.S.towns.some(function (t) { return Math.abs(P.dx((t.cx || 0) * P.CW, cx * P.CW)) < P.CW * 2 && Math.abs((t.cy || 0) - cy) < 3; }) && !G.S.trips.some(function (t) { return t.why === 'settle' && t.goal && t.goal.cx === cx && t.goal.cy === cy; }); }

  /* ================================================================ leaving for good */
  function settlers(town) {
    var out = [], done = {}, folk = inTown(town, function () { return G.folk(); }), pairs, single;
    function take(p) { if (p && !done[p.id] && !p.at && !p.leaving && !p.guest && p.town === town.id) { done[p.id] = 1; out.push(p); } }
    pairs = folk.filter(function (p) { var m = p.mate && person(p.mate); return m && p.id < m.id && m.town === town.id && !m.at && !m.leaving && !p.at && !p.leaving && !p.guest && !m.guest && G.age(p) < 46 && G.age(m) < 46 && !p.sick && !m.sick; })
      .map(function (p) { var m = person(p.mate); return [p.trait.curious + m.trait.curious + ((p.bother.travel || 0) + (m.bother.travel || 0)) / 90 + (p.preg || m.preg ? -0.6 : 0) + (G.goalPull ? G.goalPull(p, 'settle') + G.goalPull(m, 'settle') : 0) + G.rnd() * 0.7, p, m]; }).sort(function (a, b) { return b[0] - a[0]; });
    pairs.slice(0, 2).forEach(function (q) { if (out.length > 6) return; take(q[1]); take(q[2]); q[1].kids.concat(q[2].kids).forEach(function (id) { var k = person(id); if (k && G.age(k) < 17 && out.length < 10) take(k); }); });
    single = folk.filter(function (p) { var a = G.age(p); return a >= 18 && a < 40 && !p.mate && free(p) && !done[p.id]; }).sort(function (a, b) { return b.trait.curious - a.trait.curious; });
    take(single.filter(function (p) { return p.sex === 'f'; })[0]); take(single.filter(function (p) { return p.sex === 'm'; })[0]);
    return out;
  }
  /* Of everything there are at least two of, one goes along. What there is only one of stays at home: whoever knows how it is made can make another. */
  function pack(stock, cargo) { var k, it; for (k in stock) { it = G.item(k); if (!it || it.kind === 'raw' || it.kind === 'food' || !(stock[k] >= 2)) continue; cargo[k] = Math.min(2, Math.floor(stock[k] / 2)); stock[k] -= cargo[k]; } }
  function leave(town) {                                                       // without js/49-yonder.js
    var S = G.S, crew, i, s, q, road, cargo = {}, k, it, stock = town.stock, pop = inTown(town, function () { return G.ownFolk().length; });
    if (pop < 17 || (S.pairs && S.people.length < 16 + 24 * S.towns.filter(function (t) { return !t.over; }).length) || /* nobody comes to fill up what is left behind */ S.towns.length >= G.MOST_TOWNS || S.people.length > G.CROWD * 0.9 || G.since(S.founding || 0) < 1.5 || away(town, 'settle').length) return;
    if (G.oreFirst && G.oreFirst(town)) return;                                  // they are looking for something, and have not found it yet
    for (i = 0; i < (S.sites || []).length && i < 4; i++) {
      s = S.sites[i]; q = { x: P.wrap(s.cx * P.CW + s.x), y: s.cy * P.CH + s.y }; road = route(town, q.x, q.y, 0, { n: 9 }); if (road) break;
    }
    if (!road) { if (S.sites && S.sites.length && G.chance(0.2)) S.sites.push(S.sites.shift()); return; }
    crew = settlers(town); if (crew.length < 4 || pop - crew.length < 10) return;
    pack(stock, cargo);                                                        // some of the tools, and food for the first weeks
    ['stick', 'stone', 'fiber', 'cord', 'log', 'leaf', 'clay', 'grain', 'berry', 'fruit', 'nut'].forEach(function (k) { var n = Math.min(24, Math.floor((stock[k] || 0) * 0.4)); if (n) { cargo[k] = (cargo[k] || 0) + n; stock[k] -= n; } });
    cargo.berry = Math.max(cargo.berry || 0, 20); cargo.nut = Math.max(cargo.nut || 0, 14); cargo.stick = Math.max(cargo.stick || 0, 10);
    S.founding = S.tick;
    start({ why: 'settle', town: town, crew: crew, road: road, goal: { x: q.x, y: q.y, cx: s.cx, cy: s.cy, lx: s.x, ly: s.y }, cargo: cargo });
  }
  /* They have lost a quarrel, or have simply had enough, and go where it is done their way: a town of their own if somebody has seen a good place for one, and otherwise one where people think
     like them. who: {k, id, name}, what they had to leave because of. Gives the journey, or null if there is nowhere to go. js/49-feuds.js calls this. */
  G.leaveAs = function (town, people, who) {
    var S = G.S, crew = [], got = {}, road = null, site = null, to = null, cargo = {}, i, s, k, it, n, t, stock = town.stock, all = S.people.filter(function (p) { return p.town === town.id && !p.at && !p.guest; }).length;
    function take(p) { if (p && !got[p.id] && p.town === town.id && !p.at && !p.leaving && !p.guest) { got[p.id] = 1; crew.push(p); } }
    people.forEach(take); crew.slice().forEach(function (p) { p.kids.forEach(function (id) { var k = person(id); if (k && G.age(k) < 17) take(k); }); });
    if (crew.length < 3 || all - crew.length < 6) return null;
    if (crew.length > 3 && S.towns.length < G.MOST_TOWNS) { if (G.placeFor) { s = G.placeFor(town, who.k, crew); if (s) { site = s.goal; road = s.road; } } else for (i = 0; i < (S.sites || []).length && i < 5 && !road; i++) { s = S.sites[i]; if (!clear(s.cx, s.cy)) continue; site = goalOf(s); road = route(town, site.x, site.y, 0, { n: crew.length }); } }
    if (!road) {
      S.towns.filter(function (o) { return o !== town && !(G.warOf && G.warOf(o)); }).map(function (o) { var there = S.people.filter(function (p) { return p.town === o.id && !p.guest && G.age(p) >= 16; }); return [there.length ? there.reduce(function (n, p) { return n + G.politics.alike(p, crew[0]) + (who.k === 'side' && p.side === who.id || who.k === 'faith' && p.faith && p.faith.id === who.id ? 1.5 : 0); }, 0) / there.length - Math.max(0, there.length + crew.length - 40) * 0.05 : -9, o]; })
        .sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3).forEach(function (q) { if (road || q[0] < -0.2) return; road = G.roadTo(town, q[1], crew.length); if (road) to = q[1]; });
      if (!road) return null; site = null;
    }
    if (!to) pack(stock, cargo);                                               // to a new place some of the tools go along, as with all who settle
    ['stick', 'stone', 'fiber', 'cord', 'log', 'leaf', 'clay', 'grain', 'berry', 'fruit', 'nut'].forEach(function (k) { n = Math.min(24, Math.floor((stock[k] || 0) * 0.3)); if (n) { cargo[k] = (cargo[k] || 0) + n; stock[k] -= n; } });
    if (!to) { cargo.berry = Math.max(cargo.berry || 0, 20); cargo.nut = Math.max(cargo.nut || 0, 14); cargo.stick = Math.max(cargo.stick || 0, 10); S.founding = S.tick; }
    t = start({ why: to ? 'move' : 'settle', town: town, to: to && to.id, crew: crew, road: road, goal: site, cargo: cargo }); if (!(!to && G.partOf && (t.part = G.partOf(who, crew)))) { delete t.part; t.left = { from: town.id, k: who.k, id: who.id, name: who.name }; } return t;
  };
  function goalOf(s) { return { x: P.wrap(s.cx * P.CW + s.x), y: s.cy * P.CH + s.y, cx: s.cx, cy: s.cy, lx: s.x, ly: s.y }; }
  /* They have come to another town, and this time they stay. */
  function moveIn(t) {
    var town = G.town(t.to), b = t.ship && G.byId(G.S.builds, t.ship), crew = crewOf(t), k; enter(t, town); if (b) b.state = 0; if (b && G._.travel) G._.travel.sentBack(t, b);
    for (k in t.cargo) inTown(town, function () { G.addStock(k, t.cargo[k]); });
    G.S.trips.splice(G.S.trips.indexOf(t), 1); if (G.movedIn) G.movedIn(t, town, crew); G.emit('voyage', { ship: t, what: 'home' });
  }
  function settle(t) {
    var S = G.S, g = t.goal, l = P.piece(g.cx, g.cy), town, map, x, y, k, i, n = {}, kind, crew = crewOf(t), home = G.town(t.home), b, old, called;
    for (y = g.ly - 18; y <= g.ly + 18; y++) for (x = g.lx - 18; x <= g.lx + 18; x++) { k = l.beyond(x, y); n[k] = (n[k] || 0) + 1; }
    kind = waterBy(g.x, g.y, 60) ? 'sea' : (n[12] || 0) > 260 || Math.abs(P.lat(g.y)) < 0.3 ? 'warm' : (n[2] || 0) > 420 ? 'woods' : (n[4] || 0) + (n[7] || 0) > 200 ? 'hill' : (n[5] || 0) + (n[6] || 0) > 240 ? 'water' : 'open';
    old = G.ruinOf ? G.ruinOf(g.cx, g.cy) : null; called = G.townName ? G.townName(kind, t, home, old) : G.naming.town(kind, { home: home.name }, G.rnd());
    map = { w: l.w, h: l.h, t: l.t.slice(), seen: new Uint8Array(l.w * l.h), wear: new Uint8Array(l.w * l.h), camp: { x: g.lx, y: g.ly }, garden: { x: g.lx, y: g.ly, rx: 7, ry: 5 }, bridgeSpot: null, gates: [], fords: [], due: [], cx: g.cx, cy: g.cy };
    town = G.newTown(called.name, map.camp, {}, []);
    town.cx = g.cx; town.cy = g.cy; town.from = home.id; town.founders = t.crew.slice(0, 4); town.map = map; town.animals = [];
    town.nodes = l.nodes.filter(function (q) { return Math.abs(q.x - g.lx) > 4 || Math.abs(q.y - g.ly) > 3; }).map(function (q) { return Object.assign({}, q, { id: G.id(), have: Object.assign({}, q.have) }); });
    if (G.takeAlong) G.takeAlong(town, home, crew);                           // what is in their heads, and what is missed at home from now on
    if (old && G.oldGround) G.oldGround(town, old);                           // somebody has lived here before: js/49-yonder.js
    G.enterTown(town); G.refreshGrid(); provide(town, old);
    for (k in t.cargo) town.stock[k] = (town.stock[k] || 0) + t.cargo[k];
    S.builds.push({ id: G.id(), k: 'stock', x: g.lx + 2, y: g.ly - 2, w: 2, h: 1, tick: S.tick, by: null, v: 0.5, state: 1, town: town.id });
    if (known('campfire')) S.builds.push({ id: G.id(), k: 'campfire', x: g.lx, y: g.ly, w: 1, h: 1, tick: S.tick, by: t.crew[0], v: 0.5, state: 0, town: town.id });
    G.buildsChanged(); G.refreshGrid();
    crew.forEach(function (p, i) { p.at = null; p.town = town.id; p.home = null; p.act = null; p.in = null; var a = i / crew.length * 6.2832; p.x = p.px = g.lx + 0.5 + Math.cos(a) * 2.2; p.y = p.py = g.ly + 0.5 + Math.sin(a) * 1.6; p.dir = 0; });
    G.folkChanged(); G.reveal(g.lx, g.ly, 15); G.growAnimals(); G.homesChanged = true;
    b = t.ship && G.byId(S.builds, t.ship); if (b) b.state = 0; if (b && G._.travel) G._.travel.sentBack(t, b);          // the ship goes back with the tide
    S.trips.splice(S.trips.indexOf(t), 1); S.founding = S.tick;
    if (G.tie) G.tie(home, town, 78);
    if (t.left) town.left = t.left;
    if (G.began) G.began(town, home, t, crew, called.how, old); else G.log('town', names(t) + ' set down their bundles, looked at the water and the trees, and said: here. They call it ' + town.name + '.', { who: t.crew, big: true });
    if (t.left && G.settledApart) G.settledApart(town, home, t);
    G.enterTown(G.town(G.focus)); G.emit('town', { town: town });
  }
  /* Whatever a village cannot do without and does not grow here is found close by after all, in a corner nobody had looked at. */
  var DUG = { rocks: 1, flintbed: 1, claybank: 1, sandbar: 1 };                 // where somebody has already taken it out of the ground, it is not found a second time
  function provide(town, old) {
    var n = {}, k, i, s, tries, m = town.map, near = function (q) { return G.dist(q.x, q.y, m.camp.x, m.camp.y) < 46; }, x, y, a, r, t, ok;
    town.nodes.forEach(function (q) { if (near(q)) n[q.k] = (n[q.k] || 0) + 1; });
    for (k in MUST) for (i = old && DUG[k] ? MUST[k] : n[k] || 0, tries = 0; i < MUST[k] && tries < 900; tries++) {
      a = G.rnd() * 6.2832; r = 6 + G.rnd() * 26 + tries * 0.02; x = Math.round(m.camp.x + Math.cos(a) * r); y = Math.round(m.camp.y + Math.sin(a) * r * 0.75); if (x < 2 || y < 3 || x > m.w - 3 || y > m.h - 3) continue;
      t = m.t[y * m.w + x]; s = m.t[(y + 1) * m.w + x] === 5 || m.t[y * m.w + x + 1] === 5 || m.t[y * m.w + x - 1] === 5;
      ok = k === 'fishing' || k === 'reeds' ? t === 5 : k === 'claybank' ? t !== 5 && t !== 6 && t !== 7 && s : t !== 5 && t !== 6 && t !== 7;
      if (!ok || G.nodeAt(x, y) || (G.NODE[k].solid && (G.nodeAt(x + 1, y) || G.nodeAt(x - 1, y)))) continue;
      G.addNode(k, x, y); i++;
    }
    ['copperrock', 'ironrock', 'coalrock', 'tinrock'].forEach(function (k) {              // ores are where they are: some towns have them, others trade for them
      if (n[k] || old || G.rnd() < 0.45) return;
      for (var j = 0, c = 0; j < 500 && c < 3; j++) { a = G.rnd() * 6.2832; r = 18 + G.rnd() * 26; x = Math.round(m.camp.x + Math.cos(a) * r); y = Math.round(m.camp.y + Math.sin(a) * r * 0.75); if (x < 2 || y < 3 || x > m.w - 3 || y > m.h - 3) continue; t = m.t[y * m.w + x]; if (t === 5 || t === 6 || t === 7 || G.nodeAt(x, y)) continue; G.addNode(k, x, y); c++; }
    });
  }

  /* ================================================================ trade
     Two towns that know the way to each other send people with what the one has and the other lacks. */
  function goods(from, to, room) {
    var out = {}, n = 0, most = Math.round(5 * Math.sqrt(room = room || 1)), part = Math.min(0.55, 0.35 * Math.max(1, Math.sqrt(room))), it, have, theirs, fresh = function (k) { return !!to.known && !to.known[k] && !G.RAW[k]; };
    Object.keys(from.stock).sort(function (a, b) { return (fresh(b) ? 1 : 0) - (fresh(a) ? 1 : 0); }).forEach(function (k) {                    // first what nobody over there can make
      have = from.stock[k]; theirs = to.stock[k] || 0; it = G.item(k); if (!it || n >= most) return;
      if (it.kind === 'raw' ? have >= 14 && theirs < 5 : it.kind === 'food' ? have >= 30 && theirs < 8 : have >= (fresh(k) ? 2 : 4) && theirs < 1) { out[k] = it.kind === 'raw' || it.kind === 'food' ? Math.max(1, Math.min(Math.round(12 * room), Math.floor(have * part))) : 1; from.stock[k] -= out[k]; n++; }
    });
    if (G.rareGoods) G.rareGoods(from, to, out);                                 // what has run out over there, and what is given for it: js/49-scarce.js
    return out;
  }
  G.goodsFor = goods;
  function* trade() {
    var S = G.S, i, j, a, b, tie, crew, road, swap, c, list = [], N = S.towns.length, k, near, ports = {}, cargo;
    if (S.trips.length > 6 + N / 2) return; if (N > 9) S.builds.forEach(function (b) { if (b.k === 'harbor' || b.k === 'ship') ports[b.town] = ports[b.town] || 1; else if (b.k === 'airplane') ports[b.town] = 2; });
    for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
      a = S.towns[i]; b = S.towns[j]; if (a.over || b.over) continue; tie = G.tie ? (S.ties || {})[a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id] : null; near = N > 9 ? P.dist((a.cx || 0) * P.CW, (a.cy || 0) * P.CH, (b.cx || 0) * P.CW, (b.cy || 0) * P.CH) * (ports[a.id] === 2 || ports[b.id] === 2 || (ports[a.id] && ports[b.id]) ? 0.5 : 1) : 0;          // between two harbors it is not as far
      if (near > 1500 && !(tie && tie.trades)) { if (G.rnd() < 0.985) continue; }                       // somebody has to have heard of somebody first
      if (tie && (tie.closed || S.tick < (tie.next || 0)) || G.noTrade && G.noTrade(a, b)) continue; list.push([(near / 900 - (tie ? Math.min(1.2, (S.tick - (tie.next || 0)) / C.DAY / 12) : 0)) + G.rnd() * (N > 9 ? 0.9 : 0), a, b]);
    }
    list.sort(function (p, q) { return p[0] - q[0]; });                       // whoever has waited the longest, and with many towns rather those who are close
    for (k = 0; k < list.length && k < 60; k++) {
      a = list[k][1]; b = list[k][2]; tie = G.tie ? G.tie(a, b) : null; if (tie && (tie.closed || S.tick < (tie.next || 0))) continue;          // G.noTrade, above: a closed gate, or friends of somebody who has closed one: js/50-diplomacy.js
      if (away(a, 'trade').length + away(b, 'trade').length > 0) continue;                 // one party of traders from each town at a time
      if (S.trips.some(function (t) { return t.to && ((t.home === a.id && t.to === b.id) || (t.home === b.id && t.to === a.id)); })) continue;
      if (G.chance(0.5)) { swap = a; a = b; b = swap; }
      crew = wanderers(a, G.chance(0.4) ? 2 : 1); if (!crew.length || inTown(a, function () { return G.ownFolk().length; }) < 6) continue;
      c = campOf(b); yield* ahead(a, c.x, c.y, 2600); road = route(a, c.x, c.y, 2600, { n: crew.length, to: b.id, trade: 1 }); if (!road) { if (tie) tie.next = S.tick + C.DAY * 12; if (N > 9) return; continue; }
      cargo = goods(a, b, hold(road)); if (road.k === 'airplane' && !Object.keys(cargo).length) { road = route(a, c.x, c.y, 2600, { n: crew.length, to: b.id, trade: 1, noair: 1 }); if (!road) return; }          // nobody flies there with nothing
      if (tie) tie.next = S.tick + Math.round((C.DAY * G.range(6, 11) * (road.k === 'walk' ? 1 : 0.7) + (road.k === 'walk' ? road.len / P.STEP : daysOf(a, road, null)) * C.DAY) / Math.pow(many(), 0.7));
      if (tie && G.nearer) tie.next = S.tick + Math.round((tie.next - S.tick) * G.nearer(a, b));       // one country, or friends for good
      start({ why: 'trade', town: a, to: b.id, crew: crew, road: road, cargo: cargo });
      return;
    }
  }
  /* A message from one town to another: js/49-laws.js sends these. */
  G.sendEnvoy = function (a, b, word) { var c = campOf(b), crew = wanderers(a, 2), road = crew.length && route(a, c.x, c.y, 2600, { n: crew.length, to: b.id }); return road ? start({ why: 'envoy', town: a, to: b.id, crew: crew, road: road, word: word }) : null; };
  G.wanderers = wanderers;
  /* A few people go to a place out there for a reason of their own: the trip, or null if one cannot get there. o: {why, word}. */
  G.sendParty = function (a, crew, x, y, o) { var road = route(a, x, y, 2600); return road ? start(Object.assign({ town: a, crew: crew, road: road }, o)) : null; };
  G.sendSome = function (a, b, crew, word) { var c = campOf(b), road = crew.length && route(a, c.x, c.y, 2600, { n: crew.length, to: b.id }); return road ? start({ why: 'envoy', town: a, to: b.id, crew: crew, road: road, word: word }) : null; };      // the same with people somebody has picked
  /* Somebody who has lived in b for a while goes home to a, the same way they once came. */
  G.sendHome = function (a, b, crew, word) {
    var c = campOf(b), road = crew.length && route(a, c.x, c.y, 2600), t, e; if (!road) return null; t = start({ why: 'envoy', town: a, to: b.id, crew: crew, road: road, word: word }); e = t.door || inTown(b, function () { return (t.sea || t.k !== 'walk' ? G.coast() : null) || G.exitTo(0, 1) || b.camp; });
    t.exit = { x: e.x, y: e.y, w: 1, h: 1 }; t.legs = turned(t.legs); t.leg = 0; t.i = 0; t.st = 'pack'; t.since2 = G.S.tick; t.sea = false; crew.forEach(function (p) { p.guest = t.id; }); return t;
  };
  G.roadTo = function (a, b, n) { var c = campOf(b); return route(a, c.x, c.y, 2600, n ? { n: n, to: b.id } : null); };          // n: how many they are, for whoever wants the fastest way and not the one on foot
  G.sendBand = function (a, b, crew, word) { var road = G.roadTo(a, b); return road ? start({ why: 'war', town: a, to: b.id, crew: crew, road: road, word: word }) : null; };

  /* Two parties set out to meet halfway between their towns, for js/49-realms.js: both trips, or null if one cannot walk there. */
  G.sendHalf = function (a, b, some, others, word) {
    var c = campOf(b), road = route(a, c.x, c.y, 1600), p, i, left, one, two; if (!road || road.k !== 'walk') return null;
    p = road.legs[0].pts; left = road.len / 2; for (i = 2; i < p.length - 2; i += 2) if ((left -= P.dist(p[i - 2], p[i - 1], p[i], p[i + 1])) <= 0) break;
    one = route(a, p[i], p[i + 1], 1600); two = route(b, p[i], p[i + 1], 1600); if (!one || !two || one.k !== 'walk' || two.k !== 'walk') return null;
    return [start({ why: 'envoy', town: a, crew: some, road: one, word: Object.assign({ to: b.id }, word) }), start({ why: 'envoy', town: b, crew: others, road: two, word: Object.assign({ to: a.id }, word) })];
  };

  /* ================================================================ once a day, at dawn */
  /* Step by step, and each of them in pieces if somebody asks for ahead(step) first (js/50-sim.js): then it is done when its turn comes. */
  var did = '';
  G.voyagesDaily = function (step) { if (did === step + ':' + G.S.tick) { did = ''; return; } G._.atOnce(dawn(step)); };
  G.voyagesDaily.ahead = function* (step) { did = step + ':' + G.S.tick; yield* dawn(step); };
  function* dawn(step) {
    var S = G.S, d = G.date(), N = S.towns.length, t = S.towns[step - 1], n;
    function size(t) { return inTown(t, function () { return G.ownFolk().length; }); }
    if (step === 0) { if (G._.travel && S.trips) G._.travel.daily(); S.trips = S.trips || []; S.lands = S.lands || []; S.people.forEach(function (p) { if (p.at) { p.need = { food: 72, water: 72, rest: 74, warm: 72, company: 70, joy: 76 }; if (p.sick) p.sick = 0; } }); }
    else if (step <= N) { if (!t) return; if (G.partings) { G.partings(t); if (S.towns[step - 1] !== t || t.over) return; } if ((G.seasonOf ? G.seasonOf(t) : d.season) === 3) return; if (N > 9 && (step + d.days) % 7 === 0) yield* scouting(t); n = inTown(t, function () { return G.ownFolk().filter(function (p) { return G.age(p) >= 16; }).length; }); if (n >= 6 && G.chance(1 - Math.pow(1 - (0.05 + Math.min(0.09, n * 0.006)) * 0.45, Math.pow(many(), 0.7)))) explore(t); }
    else if (step === N + 1) yield* scouting();
    else if (step === N + 2) { if (G.partings) return; t = S.towns.slice().sort(function (a, b) { return size(b) - size(a); }); t = t[G.chance(0.6) ? 0 : G.int(0, Math.min(t.length, 6) - 1)]; if ((G.seasonOf ? G.seasonOf(t) : d.season) !== 3) leave(t); }          // mostly the largest, now and then another one that has seen a good place
    else if (N > 1) for (n = Math.ceil(Math.pow(many(), 0.7) / 4); n > 0; n--) yield* trade();
  }
  G._voyage = { campOf: campOf, goalOf: goalOf, pace: pace, route: route, placeIn: placeIn, green: green, clear: clear, start: start, shipHere: shipHere, waterBy: waterBy, scout: scout, settle: settle, notice: notice, said: SAID, why: WHY, byShip: byShip, ashore: ashore, daysOf: daysOf, swift: swift, again: again, move: move };          // for js/49-yonder.js, js/49-meeting.js and tests
  /* Words for the panels. */
  G.tripName = function (t) { return t.title; };
  function by(t) { var s = G._.travel ? G._.travel.how(t) : ''; return s ? ', ' + s : ''; }
  G.tripDoing = function (t) {
    var home = low2(G.town(t.home).name), to = t.to ? low2(G.town(t.to).name) : null;
    if (G.bandDoing && G.bandDoing(t)) return G.bandDoing(t);                    // friends who go to somebody else's war, and heads who meet halfway
    if (t.hole && G.siegeWords && G.siegeWords(t)) return G.siegeWords(t);
    if (t.why === 'war') return t.fight && !t.fight.over ? 'Fighting at ' + to + '.' : t.wait ? 'Waiting outside ' + to + ' for the morning.' : t.st === 'gather' ? 'Gathering in ' + home + '.' : t.st === 'out' ? (t.camp ? (t.fire === 0 ? 'Awake in the dark, without a fire.' : 'Awake around a small fire.') : 'On the way to fight ' + to + '.') : t.st === 'back' ? 'Going home to ' + home + '.' : 'Leaving ' + to + '.';
    if (t.held) return 'Waiting beside the airplane for ' + (G.darkness() > 0.5 ? 'the morning.' : 'better weather.');
    if (t.why === 'dig' && t.st !== 'gather' && t.st !== 'back') return t.camp ? 'Asleep beside the rock.' : t.st === 'stay' ? 'Digging a way through the mountain.' : 'On the way to the mountain, with picks.';
    return t.st === 'gather' ? 'Saying goodbye in ' + home + '.' : t.st === 'back' ? 'On the way back to ' + home + by(t) + '.' : t.st === 'pack' ? 'Getting ready to go home.' : t.st === 'stay' ? (to ? 'Guests in ' + to + '.' : 'Resting, and looking around.')
      : t.camp ? (t.fire === 0 ? 'Asleep in the dark. There was nothing to burn.' : t.fire ? 'Asleep around a small fire.' : 'Asleep under the open sky.') : t.why === 'settle' ? 'Looking for the place somebody told them about.' : to ? 'On the way to ' + to + by(t) + '.' : t.sea && t.k === 'airplane' ? 'Flying where nobody has flown before.' : t.river ? 'On the water, to see where it goes.' : t.sea ? 'Sailing where nobody has sailed before.' : 'Walking where nobody has walked before.';
  };
})();
