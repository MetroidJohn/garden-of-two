/* Garden of Two — by water and by air. js/48-voyage.js knows how people walk over land and sail over the sea. This file adds the rest: boats on rivers, down to the sea and up again on the other side, airplanes, and the car
   or the train between two towns that have one. G._voyage.route asks here (better) whether any of these would be faster than what it has found.

   Which water hangs together is worked out once for every landing and then kept (system): all of a river and its arms, how far it is to each spot of it, and where it runs into the sea. The land does not change, so this is
   never saved and never searched for twice.

   Saved, all plain data:
     trip.k 'airplane'     a leg in the air is {sea: true, air: true, pts, len}: nobody sleeps there or is met by anybody, as on the water          trip.held   1 while they wait beside the airplane for light and better weather
     trip.river            the boat goes by river            trip.ride 'car' | 'train', trip.car   what they drive in, and which car of the town it is
     build.until 1e12      (with state 1) it is away on a journey, and its place at home is empty          build.back   it has brought somebody who stays, and is home again at this time of the calendar
     tie.boats, tie.planes the first goods between two towns have come that way */
(function () {
  'use strict';
  var C = G.C, P = G.P, AWAY = 1e12, NONE = [], SEATS = { canoe: 3, sailboat: 6, airplane: 4, car: 4 }, FAR = { canoe: 700, sailboat: 1500 }, RANGE = 5200, BURN = { airplane: 240, car: 160 }, CAN = 320, GAP = 3, LONG = 1500, MANY = 5200;
  function V() { return G._voyage; }
  function inTown(town, fn) { var back = G.hereTown(), r; G.enterTown(town); r = fn(); G.enterTown(back); return r; }
  function spotOf(b, town) { return { x: P.wrap((town.cx || 0) * P.CW + b.x + b.w / 2), y: (town.cy || 0) * P.CH + b.y + b.h / 2 }; }
  function build(id) { return id ? G.byId(G.S.builds, id) : null; }
  function low(s) { return String(s).replace(/^The /, 'the '); }

  /* ================================================================ which water hangs together */
  var systems = new Map(), landings = new Map(), wide = new Map(), of = null;
  function fresh() { if (of !== P.home.map) { systems.clear(); landings.clear(); wide.clear(); of = P.home.map; } }
  function seaAt(x, y) { var k = Math.floor(P.wrap(x) / 8) * 4096 + Math.floor(y / 8) + 2048, v = wide.get(k); if (v === undefined) { if (wide.size > 60000) wide.clear(); wide.set(k, v = P.sea(x, y)); } return v; }
  function wetAt(x, y) { var k = P.tile(x, y); return k === 5 || k === 6; }
  /* 0 dry, 1 river or pond, 2 the open sea. Away from the garden a river is where a slow noise crosses its middle, and most tiles are out after that one look. */
  function water(x, y) {
    var u = P.dx(72, x), home = u > -122 && u < 122 && y > -50 && y < P.CH + 50;
    if (!home && Math.abs(P.bank(Math.floor(P.wrap(x)), Math.floor(y))) > 0.0145) return seaAt(x, y) ? 2 : 0;
    return !wetAt(x, y) ? 0 : seaAt(x, y) ? 2 : 1;
  }
  /* Everything one can reach by boat from a tile of fresh water: {x, y, g: how far, from} for every other tile, and mouths: where the sea begins. */
  function system(x, y) {
    fresh(); x = Math.floor(x / GAP); y = Math.floor(y / GAP); var name = x + ',' + y, s = systems.get(name), wheel = [], at = new Map(), i, k, d, j, u, v, g, l, w, q; if (s) return s;
    s = { x: [], y: [], g: [], from: [], mouths: [], n: 0 };
    function add(u, v, g, from) {
      var k = (u + 20000) * 40000 + v + 20000, o = at.get(k), b; if (o === -1) return; if (o !== undefined) { if (s.g[o] <= g) return; s.g[o] = g; s.from[o] = from; }
      else {
        w = water(u * GAP + 1, v * GAP + 1); if (!w && from >= 0) { at.set(k, -1); return; }
        if (from >= 0 && !water((u + s.x[from]) * GAP / 2 + 1, (v + s.y[from]) * GAP / 2 + 1)) return;          // across a tongue of land
        if (w === 2 && from >= 0) { at.set(k, -1); if (s.mouths.length < 6 && !s.mouths.some(function (m) { return P.dist(m.x, m.y, P.wrap(u * GAP + 1), v * GAP + 1) < 220; })) s.mouths.push({ x: P.wrap(u * GAP + 1), y: v * GAP + 1, i: from, g: g }); return; }
        o = s.x.length; at.set(k, o); s.x.push(u); s.y.push(v); s.g.push(g); s.from.push(from);
      }
      b = Math.floor(g); (wheel[b] || (wheel[b] = [])).push(o);
    }
    add(x, y, 0, -1);
    for (i = 0; i < wheel.length && i < LONG && s.x.length < MANY; i++) { l = wheel[i]; if (!l) continue; for (j = 0; j < l.length; j++) { q = l[j]; g = s.g[q]; if (Math.floor(g) !== i) continue; u = s.x[q]; v = s.y[q]; for (d = 0; d < 8; d++) add(u + [1, -1, 0, 0, 1, 1, -1, -1][d], v + [0, 0, 1, -1, 1, -1, 1, -1][d], g + (d < 4 ? GAP : GAP * 1.414), q); } wheel[i] = null; }
    s.n = s.x.length; for (k = 0; k < s.n; k++) { s.x[k] = P.wrap(s.x[k] * GAP + 1); s.y[k] = s.y[k] * GAP + 1; }
    if (systems.size > 90) systems.delete(systems.keys().next().value); systems.set(name, s); return s;
  }
  /* The course from its beginning to one spot, as [x, y, x, y, ...]. */
  function course(s, i) {
    var l = [], out, k, a, b, c; for (; i >= 0; i = s.from[i]) l.push(i); l.reverse(); out = [s.x[l[0]], s.y[l[0]]];
    for (k = 1; k < l.length; k++) { a = l[k - 1]; b = l[k]; c = l[k + 1]; if (c !== undefined && P.dx(s.x[a], s.x[b]) === P.dx(s.x[b], s.x[c]) && s.y[b] - s.y[a] === s.y[c] - s.y[b]) continue; out.push(s.x[b], s.y[b]); }
    return out;
  }
  function back(p) { var o = [], i; for (i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; }
  /* Where boats land in a town that lies on a river: the nearest water that leads somewhere, {x, y, s}, or null. Ponds lead nowhere. */
  function landing(town) {
    fresh(); var q = landings.get(town.id), c, r, a, n, x, y, s, no = [], tries = 0; if (q !== undefined && (!q || q.camp === town.camp.x + ',' + town.camp.y)) return q; c = V().campOf(town); q = null;
    for (r = 4; r < 58 && !q && tries < 4; r += 3) for (a = 0, n = Math.round(r * 1.5); a < n && !q && tries < 4; a++) {
      x = P.wrap(c.x + Math.cos(a / n * 6.2832) * r); y = c.y + Math.sin(a / n * 6.2832) * r; if (P.tile(x, y) !== 6 || no.some(function (s) { return holds(s, x, y); })) continue;
      tries++; s = system(x, y); if (s.n > 60) q = { x: x, y: y, s: s, camp: town.camp.x + ',' + town.camp.y }; else no.push(s);
    }
    landings.set(town.id, q); return q;
  }
  function holds(s, x, y, r) { r = r || 4; for (var i = 0; i < s.n; i++) if (Math.abs(P.dx(s.x[i], x)) < r && Math.abs(s.y[i] - y) < r) return true; return false; }

  /* ================================================================ what a town has, and who can go with it now */
  function free(b) { return !b.doomed && !b.hurt && !b.wreck && !(b.back > G.cal()) && !G.S.trips.some(function (t) { return t.ship === b.id || t.car === b.id; }); }
  /* A sailboat or a canoe, on the sea or on a river. */
  function small(town, n) { return inTown(town, function () { return G.built('sailboat').concat(G.built('canoe')).filter(function (b) { return n <= SEATS[b.k] && free(b) && !(G.boats && G.boats.out(b)); })[0] || null; }); }
  function plane(town, n) { return inTown(town, function () { return G.built('airplane').filter(function (b) { return n <= SEATS.airplane && !b.state && free(b) && fueled(b) && !(G.staysIn && G.staysIn(b)); })[0] || null; }); }
  /* The children sit on somebody's knees. */
  function heads(crew) { return Math.ceil(crew.reduce(function (n, p) { return n + (G.age(p) < 12 ? 0.5 : 1); }, 0)); }
  /* By car or by train over land, if there is one here (and, for a train, at the other end): {k, v}. */
  function wheels(town, to, n) {
    var b = n <= SEATS.car && G.knows(town, 'car') && inTown(town, function () { return G.built('car').filter(function (b) { return !b.state && free(b) && fueled(b) && !(G.staysIn && G.staysIn(b)); })[0]; }), o = to && G.byId(G.S.towns, to); if (b) return { k: 'car', v: 2.2, b: b };          // over fields and through fords: js/49-yonder.js, G.wayPace
    return o && G.knows(town, 'steam_train') && runs(town) && runs(o) && (town.stock.coal >= 1 || town.stock.charcoal >= 1) ? { k: 'train', v: 3 } : null;
  }
  /* One journey is one load of oil, whether years fly by or not. js/49-fire.js says how much fits in, and who brings it. */
  function tank(b) { return b.fuel === undefined ? BURN[b.k] * 2 : b.fuel; }
  function cans(b) { return Math.max(0, Math.ceil((BURN[b.k] - tank(b)) / CAN)); }          // whoever travels brings what is missing from the stores
  function fueled(b) { var n = cans(b), t = G.byId(G.S.towns, b.town); return !b.dim && (!n || (!!t && t.stock.oil >= n)); }
  function burn(b) { var n = cans(b), s = G.byId(G.S.towns, b.town).stock; if (n) { s.oil -= n; if (!(s.oil > 0)) delete s.oil; } b.fuel = Math.max(0, tank(b) + n * CAN - BURN[b.k]); }
  function runs(t) { return G.S.builds.some(function (b) { return b.k === 'steam_train' && b.town === t.id && !b.dim && !b.doomed; }); }
  function load(k) { return { ship: 4, sailboat: 2.5, canoe: 1.5, train: 3, car: 1.5, airplane: 0.6 }[k] || 1; }

  /* A town that can build boats, and has neighbors whom the same water leads to, does not go on carrying everything over the hills. js/50-sim.js asks when it thinks about what to build. */
  var WISH = ['Our neighbors live on the same water, and we carry everything over the hill.', 'A boat does not get tired, and it can carry what four of us cannot.', 'The water goes there anyway. We could go with it.'], plan = G.boats && G.boats.plan;
  if (plan) G.boats.plan = function (t, can) {
    var w = plan.apply(this, arguments), S = G.S, l, k, shore, c, big; if (w || S.towns.length < 2 || G.ownFolk().length < 9 || !(can('sailboat') || can('canoe') || can('ship')) || S.projects.some(function (q) { return SEATS[q.what] || q.what === 'ship'; })) return w; shore = !!G.coast();
    big = shore && G.built('harbor').length && !G.built('ship').length && can('ship') && G.handy('ship'); if (!big && G.built('sailboat').length + G.built('canoe').length + G.built('ship').length) return null; c = V().campOf(t); l = shore ? null : landing(t); if (!shore && !l) return null;
    if (!S.towns.some(function (o) { var q, m; if (o === t || o.over) return false; q = V().campOf(o); if (P.dist(q.x, q.y, c.x, c.y) > 1500) return false; if (shore || l.s.mouths.length) return S.builds.some(function (b) { return b.town === o.id && (b.k === 'harbor' || b.k === 'ship'); }) || ((m = landing(o)) && m.s.mouths.length > 0); return holds(l.s, q.x, q.y, 70); })) return null;
    k = big ? 'ship' : ['sailboat', 'canoe'].filter(function (id) { return can(id) && G.handy(id); })[0]; return k ? { k: k, why: G.pick(WISH) } : null;
  };

  /* ================================================================ is there anything faster? foot: the way on foot, or null. r: the best so far, or null. o: {n, trade, to, noair}, see js/48-voyage.js */
  function better(town, x, y, foot, o, r) {
    var n = (o && o.n) || 1, top = r ? V().daysOf(town, r, o) : 1e9, b = small(town, foot ? n : 0), q, d;
    function weigh(q, less) { if (!q) return; d = V().daysOf(town, q, o); if (d < top * (r && r.k === 'walk' ? (o && o.trade && q.k !== 'airplane' ? 1.05 : 0.9) : 1) && top - d > less) { top = d; r = q; } }
    if (b) byRiver(town, b, x, y, foot, o).forEach(function (q) { weigh(q, 0); });
    if (o && !o.noair && top > 0.22 && (b = plane(town, n))) weigh(flight(town, b, x, y, o.to), 0.1);          // nobody cranks the engine to save an hour
    return r;
  }
  function byRiver(town, b, x, y, foot, o) {
    var at = spotOf(b, town), s = null, out = [], vs = V().swift(town, b.k), vl = V().swift(town) * 0.72, far = FAR[b.k], i, t, best = -1, top = 1e9, q, to, w, l, m, sea = V().waterBy(at.x, at.y, 90), exit = { x: b.x, y: b.y, w: b.w, h: b.h };
    function road(pts, r, river) { var n = 0, j; if (!r) return; for (j = 2; j < pts.length; j += 2) n += P.dist(pts[j - 2], pts[j - 1], pts[j], pts[j + 1]); if (n > far * 1.4) return; pts = { sea: true, pts: pts, len: n }; r = { sea: false, pts: r.pts, len: r.len }; n = { exit: exit, legs: [pts, r], k: b.k, ship: b.id, river: river }; n.len = V().ashore(n.legs); out.push(n); }
    function walk(x0, y0) { return P.dist(x0, y0, x, y) < 40 ? { pts: [x0, y0, P.wrap(x), y], len: P.dist(x0, y0, x, y) } : G.wayOver(x0, y0, x, y, false); }
    if (!sea) s = system(at.x, at.y); if (s && s.n < 30 && !s.mouths.length) return out;
    /* all the way by river: out of the boat where sailing and walking together are shortest */
    if (s) { for (i = 0; i < s.n; i++) { if (s.g[i] > far) continue; t = s.g[i] / vs + P.dist(s.x[i], s.y[i], x, y) * 1.15 / vl; if (t < top) { top = t; best = i; } } if (best >= 0 && s.g[best] > 40) road([at.x, at.y].concat(course(s, best)), walk(s.x[best], s.y[best]), 1); }
    m = sea ? { x: sea.x, y: sea.y, pts: [at.x, at.y] } : null; if (!m && s.mouths.length) { q = s.mouths.slice().sort(function (a, b) { return a.g + P.dist(a.x, a.y, x, y) - b.g - P.dist(b.x, b.y, x, y); })[0]; m = { x: q.x, y: q.y, pts: [at.x, at.y].concat(course(s, q.i)) }; } if (!m) return out;
    /* down to the sea, and along the coast */
    if (!sea) { q = V().byShip(town, b, x, y, foot, o, m); if (q) { q.river = 1; out.push(q); } }
    /* and up the river on which the other town lies */
    to = o && o.to && G.byId(G.S.towns, o.to); l = to && landing(to); if (l && l.s.mouths.length) {
      q = l.s.mouths.slice().sort(function (a, b) { return a.g + P.dist(a.x, a.y, m.x, m.y) - b.g - P.dist(b.x, b.y, m.x, m.y); })[0];
      if (P.dist(q.x, q.y, m.x, m.y) + q.g < far) { w = P.dist(q.x, q.y, m.x, m.y) < 60 ? { pts: [m.x, m.y, q.x, q.y] } : G.wayOver(m.x, m.y, q.x, q.y, true); if (w) road(m.pts.concat(w.pts, back(course(l.s, q.i))), walk(l.x, l.y), 1); }
    }
    return out;
  }

  /* ================================================================ through the air */
  /* A meadow to come down on: near the houses of a town, or anywhere close to a place out there. */
  function field(x0, y0, x, y, to) {
    var town = to && G.byId(G.S.towns, to), a0 = Math.atan2(y0 - y, P.dx(x, x0)), i, r, a, u, v, k, l, tight; if (town) return inTown(town, function () {
      l = G.S.builds.filter(function (b) { return b.town === town.id; });           // not between two houses, if there is a meadow
      for (tight = 0; tight < 2; tight++) for (r = 16; r < 46; r += 3) for (i = 0; i < 12; i++) { a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.52; u = Math.round(town.camp.x + Math.cos(a) * r); v = Math.round(town.camp.y + Math.sin(a) * r * 0.8); if (u < 5 || v < 5 || u > town.map.w - 6 || v > town.map.h - 6) continue; if (!tight && l.some(function (b) { return b.x < u + 5 && b.x + b.w > u - 5 && b.y < v + 4 && b.y + b.h > v - 4; })) continue; if (G.canStand(u, v) && G.canStand(u - 1, v) && G.canStand(u + 1, v) && G.canStand(u, v - 1) && !G.nodeAt(u, v) && G.stepsTo(u, v) < 190) return { x: P.wrap((town.cx || 0) * P.CW + u + 0.5), y: (town.cy || 0) * P.CH + v + 0.5 }; }
      return null;
    });
    for (r = 0; r < 70; r += 7) for (i = 0; i < (r ? 9 : 1); i++) { a = a0 + i * 0.7; u = P.wrap(x + Math.cos(a) * r); v = y + Math.sin(a) * r; k = P.tile(u, v); if (k !== 5 && k !== 6 && k !== 7 && k !== 2 && k !== 12 && P.tile(u + 2, v) === k && P.tile(u - 2, v) === k) return { x: u, y: v }; }
    return null;
  }
  function flight(town, b, x, y, to) {
    var at = spotOf(b, town), d = P.dist(at.x, at.y, x, y), f, r; if (d > RANGE || d < 200) return null; f = field(at.x, at.y, x, y, to); if (!f) return null; d = P.dist(at.x, at.y, f.x, f.y);
    r = P.dist(f.x, f.y, x, y) < 45 ? { pts: [f.x, f.y, P.wrap(x), y], len: P.dist(f.x, f.y, x, y) } : G.wayOver(f.x, f.y, x, y, false); if (!r) return null;
    return { exit: { x: b.x, y: b.y, w: b.w, h: b.h }, legs: [{ sea: true, air: true, pts: [at.x, at.y, f.x, f.y], len: d }, { sea: false, pts: r.pts, len: r.len }], len: d + r.len, k: 'airplane', ship: b.id };
  }
  function aloft(t) { return t.k === 'airplane' && !!t.sea; }
  /* Nobody takes off in the dark, or into a storm or a fog, here or where they want to come down. They sit under the wing and wait. */
  function held(t) {
    var l, p, n; if (!aloft(t) || t.i) { if (t.held) delete t.held; return false; } l = t.legs[t.leg]; p = l && l.pts; if (!p || P.dist(t.x, t.y, p[0], p[1]) > 1) { if (t.held) delete t.held; return false; }
    if (t.held !== undefined && Math.floor(G.S.tick) % 10) return true; n = p.length;
    if (G.darkness() > 0.5 || (G.skyAt && (/^(storm|blizzard|fog)$/.test(G.skyAt(p[0], p[1])) || /^(storm|blizzard|fog)$/.test(G.skyAt(p[n - 2], p[n - 1]))))) { t.held = 1; return true; } if (t.held) delete t.held; return false;
  }

  /* ================================================================ looking around: where to, with what there is. Gives the journey for js/48-voyage.js, or null */
  function look(town, crew) {
    var c = V().campOf(town), b = crew.length && G.chance(0.55) ? plane(town, crew.length) : null, i, j, a, d, x, y, s, k, best = null, top = 2, r, e;
    if (b) {
      for (i = 0; i < 18; i++) {                                                  // far out, over what nobody has seen, and there has to be land to come down on
        a = G.rnd() * 6.2832; d = G.range(900, 3600); x = P.wrap(c.x + Math.cos(a) * d); y = c.y + Math.sin(a) * d * 0.8; if (y < P.TOP + 900 || y > P.TOP + P.H - 900 || P.sea(x, y)) continue;
        for (s = 0, j = 1; j < 8; j++) if (!P.been(c.x + Math.cos(a) * d * j / 7, c.y + Math.sin(a) * d * 0.8 * j / 7)) s++; k = G.landAt(x, y, 8); if (k === 7 || k === 10) s -= 4; s += G.rnd() * 3; if (s > top) { top = s; best = { x: x, y: y }; }
      }
      r = best && flight(town, b, best.x, best.y); if (r) { a = G.rnd() * 6.2832; e = r.legs[1].pts; x = P.wrap(e[0] + Math.cos(a) * 55); y = e[1] + Math.sin(a) * 45; e = P.sea(x, y) ? null : G.wayOver(Math.round(e[0]), Math.round(e[1]), x, y, false); if (e && e.len < 160) r.legs[1] = { sea: false, pts: e.pts, len: e.len }; r.len = r.legs[0].len + r.legs[1].len; return { road: r, goal: best }; }
    }
    b = G.chance(0.5) ? small(town, crew.length) : null; if (!b || V().waterBy(spotOf(b, town).x, spotOf(b, town).y, 90)) return null;          // whoever lies by the sea: coast, below
    s = system(spotOf(b, town).x, spotOf(b, town).y); best = -1; top = 60; if (s.n < 120) return null;
    for (i = 0; i < 40; i++) { k = G.int(0, s.n - 1); if (s.g[k] < 150 || s.g[k] > FAR[b.k] || P.been(s.x[k], s.y[k])) continue; d = s.g[k] * G.range(0.6, 1); if (d > top) { top = d; best = k; } } if (best < 0) return null;
    return shore(town, b, s, best);
  }
  /* Out of the boat there, and up the bank to see what is behind it. */
  function shore(town, b, s, i) {
    var at = spotOf(b, town), p = [at.x, at.y].concat(course(s, i)), j, a, x, y, r = null, n = 0, road; for (j = 0; j < 8 && !r; j++) { a = j * 0.7854; x = P.wrap(s.x[i] + Math.cos(a) * 42); y = s.y[i] + Math.sin(a) * 34; if (!wetAt(x, y) && P.tile(x, y) !== 7) r = G.wayOver(s.x[i], s.y[i], x, y, false); } if (!r) return null;
    for (j = 2; j < p.length; j += 2) n += P.dist(p[j - 2], p[j - 1], p[j], p[j + 1]); road = { exit: { x: b.x, y: b.y, w: b.w, h: b.h }, legs: [{ sea: true, pts: p, len: n }, { sea: false, pts: r.pts, len: r.len }], k: b.k, ship: b.id, river: 1 }; road.len = V().ashore(road.legs); return { road: road, goal: { x: x, y: y } };
  }

  /* ================================================================ leaving and coming back */
  /* A ship, an airplane or a car that is on a journey is not at home. */
  function gone(b) { b.state = 1; b.until = AWAY; delete b.back; }
  function home(b) { if (!b) return; b.state = 0; delete b.until; delete b.back; }
  /* It has brought people who stay, and somebody takes it home again. */
  function sentBack(t, b) { var l = t.legs[0], d = l ? l.len / (V().swift(G.town(t.home), t.k) * P.WALK * C.DAY) : 0; gone(b); b.back = Math.round(G.cal() + Math.max(0.05, d) * C.DAY); }
  G.on('voyage', function (e) {
    var t = e && e.ship, a, b, q, r; if (!t) return;
    if (e.what === 'home') { if (t.car && (b = build(t.car))) home(b); return; } if (e.what !== 'leave' || t.st !== 'out' || !(a = G.byId(G.S.towns, t.home))) return;
    if (t.k === 'airplane') { b = build(t.ship); if (b) burn(b); return; }
    if (t.sea || t.ship || t.ride || !t.to || t.len < 300 || !/^(trade|envoy|move)$/.test(t.why) || t.legs.some(function (l) { return l.sea; }) || t.heist || t.rustle || t.tail) return; r = G.S.herds && G.S.herds.out && G.S.herds.out.filter(function (r) { return r.trip === t.id; })[0]; if (r && r.ids.length) return;
    q = wheels(a, t.to, t.crew.length); if (!q) return; if (q.k === 'car') { burn(q.b); gone(q.b); t.car = q.b.id; } else if (G._.fuelRide && !G._.fuelRide(a, 'train')) return; t.ride = q.k;
  });
  /* Once a day: whatever is away without anybody is home again. */
  function daily() { var S = G.S, now = G.cal(); S.builds.forEach(function (b) { if (!(b.until > 1e11) || b.state !== 1 || b.back > now) return; if (!S.trips.some(function (t) { return t.ship === b.id || t.car === b.id; })) home(b); }); }

  /* ================================================================ words */
  var BY = { ship: 'by ship', sailboat: 'by sailboat', canoe: 'by canoe', airplane: 'by airplane', car: 'by car', train: 'by train' }, CARS = { carriage: 'in a carriage', sleigh: 'in a sleigh', stagecoach: 'in the stagecoach', chariot: 'in a chariot' };
  function how(t) {
    var c, r; if (t.ship) return BY[t.k] || ''; if (t.ride) return BY[t.ride] || ''; c = G.carsOn ? G.carsOn(t)[0] : null; if (c) return CARS[c.k] || 'on wheels';
    r = G.S.herds && G.S.herds.out && G.S.herds.out.filter(function (r) { return r.trip === t.id; })[0]; return !r || !r.ids.length ? '' : Object.keys(r.who).length ? 'on horseback' : r.pack === 'wagon' ? 'with a wagon' : r.pack === 'bags' ? 'with a donkey' : '';
  }
  /* On the card of a ship, an airplane or a car that is not at home. */
  function card(b) {
    var t, l; if (b.state !== 1 || !(b.until > 1e11)) return ''; if (b.back > G.cal()) return 'It has taken people to where they want to live, and is on its way back.'; t = G.S.trips.filter(function (t) { return t.ship === b.id || t.car === b.id; })[0]; if (!t) return '';
    l = t.crew.map(function (id) { return G.byId(G.S.people, id); }).filter(Boolean).map(function (p) { return p.name; }); return !l.length ? '' : G.list(l) + (l.length > 1 ? ' are' : ' is') + ' on a journey with it' + (t.to ? ', to ' + low(G.town(t.to).name) : '') + '.';
  }
  function where(t) { return !t.sea ? '' : t.k === 'airplane' ? (t.held ? '' : 'In the air') : t.river ? 'On the water' : 'At sea'; }
  var RIVER = ['{a} and {b} trade by water now. {n} tied up the boat this morning, and half the town came to hold the rope.', '{n} came to {b} from {a} by boat, with more than four people could have carried. The road is not going to like this.', 'The water between {a} and {b} has turned out to be a road that nobody has to mend. {n} came along it with a full boat.'],
    AIR = ['An airplane came down in a meadow near {b}. {n} climbed out with a parcel from {a} and asked where one can put such a thing.', 'This morning {n} was still in {a}. Now the parcel lies on a table in {b}, and the cows have not calmed down yet.', '{n} came to {b} through the air, with goods from {a}. The children have walked around the airplane eleven times.'];
  /* The first goods that come by water or through the air. True if there was something to say. */
  function first(t, a, b) {
    var tie = G.tie ? G.tie(a, b) : null, k = t.k === 'airplane' ? 'planes' : 'boats', l, who; if (!tie || !t.ship || tie[k]) return false; tie[k] = 1; l = k === 'planes' ? AIR : RIVER; who = t.crew.map(function (id) { return G.byId(G.S.people, id); }).filter(Boolean); if (!who.length) return false;
    G.log('trade', G.cap(l[(t.id + a.id) % l.length].replace('{n}', who[0].name).replace('{a}', low(a.name)).replace('{b}', low(b.name))), { who: t.crew, big: k === 'planes' }); return true;
  }
  /* Seen from above: js/48-voyage.js names the land. */
  var SEEN = ['{n} looked over the side of the airplane and saw {what}. The name for it is {c}.', 'From up there it was quite plain: {what}. {n} shouted the name into the wind, and it was {c}.', 'Under the wings of {n} there was {what}, and the shadow of the airplane ran across it. They call it {c}.'];
  G.on('loaded', function () { systems.clear(); landings.clear(); wide.clear(); of = null; });
  G._.travel = { better: better, system: system, course: course, landing: landing, small: small, plane: plane, flight: flight, look: look, held: held, aloft: aloft, gone: gone, home: home, sentBack: sentBack, daily: daily, how: how, where: where, card: card, first: first, heads: heads, load: load, wheels: wheels, water: water, seen: SEEN, said: [RIVER, AIR, SEEN], RANGE: RANGE };
})();
