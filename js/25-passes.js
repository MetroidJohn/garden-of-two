/* Garden of Two: ways through the mountains. Runs without a screen.
   Rock nobody could walk through is dug away, tile by tile. Where it is thin they cut a pass, open to the sky; where it is thick they dig a tunnel, and the mountain stays on top of it.
   Everything here is counted in tiles of the planet (js/15-planet.js): the garden's own land has the same numbers at home and out there.

   S.passes = [{id, k: 'pass' | 'tunnel', name, town, by, byName, since, done: tick or null, work: the great work it is (js/49-works.js), to: the town behind it,
     tiles: [[x, y, state]] from one side to the other, state 0 rock, 1 dug, 2 buried again, 3 open ground on the way; ends: [[x, y], [x, y]] the ground in front of it on both sides,
     now: [work done on the next tile, on either side], next: [when it may be finished], stone: how much came out, used: how often somebody has walked through, shut: tick or undefined, story: [{t, text}]}]
   G.passAt(x, y): the pass a tile belongs to, or null. G.cutAt(x, y): has this tile been dug? Both in tiles of the planet; G.passHere(x, y) asks for a tile of the town whose turn it is. */
(function () {
  'use strict';
  var P = G.P, T = G.T, C = G.C, CLIFF = T.CLIFF, GRAVEL = T.GRAVEL;
  function all() { return G.S.passes || (G.S.passes = []); }
  function town() { return G.hereTown(); }
  function inTown(t, fn) { var back = G.hereTown(), r; if (back === t) return fn(); G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function origin(t) { return { x: (t.cx || 0) * P.CW, y: (t.cy || 0) * P.CH }; }
  function campOf(t) { var o = origin(t); return { x: P.wrap(o.x + t.camp.x), y: o.y + t.camp.y }; }
  function local(t, x, y) { var o = origin(t); return { x: P.dx(P.wrap(o.x), P.wrap(x)), y: y - o.y }; }
  function inland(t, x, y) { var q = local(t, x, y); return q.x >= 0 && q.y >= 0 && q.x < P.CW && q.y < P.CH; }
  /* The town on whose land a tile lies, or null. */
  function owner(x, y) { var l = P.land(x, y); return P.townAt(l.cx, l.cy); }
  function years(n) { return G.inYears(n); }
  function knows(t, id) { return G.knows ? !!G.knows(t, id) : !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function low(s) { return s.replace(/^The /, 'the '); }

  /* ================================================================ what has been dug: found by its tile */
  var cut = new Map(), of = null, open = [];
  function key(x, y) { return (Math.floor(y) + 20000) * 40000 + P.wrap(Math.floor(x)); }
  function fresh() {
    of = G.S; cut.clear(); open = [];
    (G.S.passes || []).forEach(function (q) { q.tiles.forEach(function (c, i) { cut.set(key(c[0], c[1]), [q, i]); }); if (q.done && !q.shut) open.push(q); });
  }
  function found(x, y) { if (of !== G.S) fresh(); return cut.size ? cut.get(key(x, y)) : undefined; }
  G.passAt = function (x, y) { var q = found(x, y); return q ? q[0] : null; };
  G.cutAt = function (x, y) { var q = found(x, y); return !!q && q[0].tiles[q[1]][2] === 1; };
  G.passHere = function (x, y) { var t = town(), o = t && origin(t); return t ? G.passAt(o.x + Math.floor(x), o.y + Math.floor(y)) : null; };
  /* The ground of a tile that was cut open, for js/15-planet.js, or undefined. Under a tunnel the mountain is still there. */
  /* Nothing may stand in the way: is this tile part of an open way, or the ground right in front of it? For what grows and lies in the wild. */
  G.wayAt = function (x, y) { if (of !== G.S) fresh(); if (!cut.size) return false; var i, q, s, c = found(x, y); if (c && c[0].tiles[c[1]][2] !== 0) return true; for (i = 0; i < G.S.passes.length; i++) for (q = G.S.passes[i], s = 0; s < 2; s++) if (q.ends[s][1] === y && P.dx(q.ends[s][0], P.wrap(x)) === 0) return true; return false; };
  G.dugGround = function (x, y) { var q = found(x, y); return q && q[0].k === 'pass' && q[0].tiles[q[1]][2] === 1 ? GRAVEL : undefined; };
  /* Is this inside a tunnel, where nobody can see it from above? The town: whose tiles these are; without one, tiles of the planet. */
  G.under = function (x, y, t) { var o, q; if (of !== G.S) fresh(); if (!cut.size) return false; if (t) { o = origin(t); x += o.x; y += o.y; } q = found(x, y); return !!q && q[0].k === 'tunnel' && q[0].tiles[q[1]][2] === 1; };
  /* The walking grid of a land: put(x, y) for every tile of a tunnel one can walk through. js/20-world.js asks. */
  G.tunnelGrid = function (put) {
    var t = town(); if (!t || !all().length) return; if (of !== G.S) fresh();
    all().forEach(function (q) { if (q.k !== 'tunnel') return; q.tiles.forEach(function (c) { if (c[2] === 1 && inland(t, c[0], c[1])) { var l = local(t, c[0], c[1]); put(l.x, l.y); } }); });
  };
  function setTile(q, i, state) {
    var c = q.tiles[i], t, l, k; if (c[2] === state) return; c[2] = state; t = owner(c[0], c[1]);
    if (t && t.map && t.map.t) {
      l = local(t, c[0], c[1]); k = l.y * t.map.w + l.x;
      if (q.k === 'pass') { t.map.t[k] = state === 1 ? GRAVEL : CLIFF; if (state === 1) t.map.wear[k] = 0; }
      inTown(t, function () { if (state === 1) G.reveal(l.x, l.y, 3); G.refreshGrid(); });
    } else { if (state === 1 && P.discover) P.discover(c[0], c[1], 5); if (q.k === 'pass' && P.patch) P.patch(c[0], c[1], state === 1 ? GRAVEL : CLIFF); }
  }
  function rock(x, y) { return P.tile(x, y) === CLIFF; }
  function wet(x, y) { var k = P.tile(x, y); return k === T.SHALLOW || k === T.DEEP || k === T.SEA; }

  /* ================================================================ finding the place
     Travelers can climb over anything, but slowly: on bare rock they need more than twice the time. */
  var CLIMB = 1.4;                                                           // what a tile of bare rock costs on top
  G.steepAt = function (t) {                                                 // how fast walkers get on where they are, for js/48-voyage.js
    var k = key(t.x, t.y); if (t.sk !== k) { t.sk = k; t.sv = rock(t.x, t.y) && !G.cutAt(t.x, t.y) ? 1 / (1 + CLIMB) : 1; } return t.sv;
  };
  function rockOn(pts) {                                                     // rock along a way, in tiles
    var n = 0, i, j, m, dx, dy; for (i = 2; i < pts.length; i += 2) { dx = P.dx(pts[i - 2], pts[i]); dy = pts[i + 1] - pts[i - 1]; m = Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) / 4)); for (j = 0; j < m; j++) if (rock(pts[i - 2] + dx * (j + 0.5) / m, pts[i - 1] + dy * (j + 0.5) / m) && !G.cutAt(pts[i - 2] + dx * (j + 0.5) / m, pts[i - 1] + dy * (j + 0.5) / m)) n += Math.sqrt(dx * dx + dy * dy) / m; }
    return n;
  }
  /* The largest mountain on a way: where one comes to it and where one leaves it. */
  function mountainOn(pts) {
    var runs = [], run = null, i, j, m, dx, dy, x, y, d = 0, gap = 0;
    for (i = 2; i < pts.length; i += 2) {
      dx = P.dx(pts[i - 2], pts[i]); dy = pts[i + 1] - pts[i - 1]; m = Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) / 3));
      for (j = 0; j < m; j++) { x = pts[i - 2] + dx * j / m; y = pts[i - 1] + dy * j / m; d += 3; if (rock(x, y)) { if (!run || gap > 14) { run = { x0: x, y0: y, n: 0, d: d }; runs.push(run); } run.x1 = x; run.y1 = y; run.n++; gap = 0; } else gap++; }
    }
    runs = runs.filter(function (r) { return r.n >= 2; }); return runs.sort(function (a, b) { return b.n - a.n; })[0] || null;
  }
  /* A straight line through the rock: along the column c (up: from south to north or back) or along the row c. a: the last ground before it, b: the first behind it. */
  function lineAt(m, up, c, from, to) {
    var s = to > from ? 1 : -1, i, x, y, a = null, b = null, n = 0, loose = 0, k, tiles = 0;
    for (i = from; s > 0 ? i <= to : i >= to; i += s) {
      x = up ? c : i; y = up ? i : c; k = P.tile(x, y);
      if (k === CLIFF && !(a === null && !rock(up ? x - 7 : x, up ? y : y - 7) && !rock(up ? x + 7 : x, up ? y : y + 7))) {           // a boulder in the grass is nothing to dig through
        if (a === null) a = i - s; n++; loose = 0; b = null; tiles = Math.abs(i - a);
      } else if (a !== null) { if (k === T.SHALLOW || k === T.DEEP || k === T.SEA) { if (loose > 5) break; return null; } if (b === null) b = i; if (++loose > 16) break; }
    }
    if (a === null || b === null || n < 3) return null; x = up ? c : a; y = up ? a : c; if (wet(x, y) || wet(up ? c : b, up ? b : c)) return null;
    return { up: up, c: c, a: [P.wrap(x), y], b: [P.wrap(up ? c : b), up ? b : c], rock: n, len: tiles };
  }
  /* Could one just as well walk around it? Looks outward from the far side, over ground that can be walked on. */
  function around(l) {
    var q = [l.b[0], l.b[1]], seen = {}, n = 0, x, y, i, k, dx; seen[l.b[0] + ',' + l.b[1]] = 1;
    for (n = 0; n * 2 < q.length && n < 3200; n++) {
      x = q[n * 2]; y = q[n * 2 + 1]; if (Math.abs(P.dx(l.a[0], x)) + Math.abs(y - l.a[1]) < 3) return true;
      for (i = 0; i < 4; i++) { dx = P.wrap(x + [2, -2, 0, 0][i]); k = y + [0, 0, 2, -2][i]; if (seen[dx + ',' + k]) continue; seen[dx + ',' + k] = 1; if (rock(dx, k) || wet(dx, k) || rock(P.wrap(x + [1, -1, 0, 0][i]), y + [0, 0, 1, -1][i])) continue; q.push(dx, k); }
    }
    return n < 60;                                                           // a hollow in the rock leads nowhere either
  }
  /* How thick a mountain they dare to begin with, and how much work one tile of rock is. */
  var TOOLS = [['rock_drill', 60, 220], ['blasting', 120, 130], ['steel', 280, 90], ['iron_tools', 390, 60], ['bronze_tools', 600, 32], ['stone_pick', 900, 18]];
  function tools(t) { for (var i = 0; i < TOOLS.length; i++) if (knows(t, TOOLS[i][0]) || (TOOLS[i][0] === 'iron_tools' && knows(t, 'steel'))) return TOOLS[i]; return ['hand_axe', 1500, 6]; }
  function toil(t) { return tools(t)[1] / (G.levelHelps ? G.levelHelps(t) : 1); }                  // with a water level nobody digs in the wrong direction
  G.digPower = tools;
  /* The best place for a way from a town to somewhere: {k, a, b, rock, len, home: can they dig from their own land, steps, score}, or null. kind: 'pass', 'tunnel', or null for whatever suits the mountain. */
  function placeFor(t, goal, kind, any) {
    var c = campOf(t), pts = [c.x, c.y, goal.x, goal.y], far = P.dist(c.x, c.y, goal.x, goal.y), w = G.wayOver && far < 2600 ? G.wayOver(c.x, c.y, goal.x, goal.y, false) : null, most = any || tools(t)[2], list = [], n, i, over = w && mountainOn(w.pts), straight = far < 1400 ? mountainOn(pts) : null;
    if (over && straight && P.dist(over.x0, over.y0, straight.x0, straight.y0) < 40) over = null;
    [straight, over].forEach(function (m) {
      var up, mid, from, to, d; if (!m || m.d > 700) return;
      up = Math.abs(m.y1 - m.y0) * 1.2 >= Math.abs(P.dx(m.x0, m.x1)); if (m.n < 4) up = Math.abs(goal.y - c.y) > Math.abs(P.dx(c.x, goal.x));
      from = up ? m.y0 : m.x0; to = up ? m.y1 : m.x0 + P.dx(m.x0, m.x1); d = to >= from ? 1 : -1; if (Math.abs(to - from) < 2) d = (up ? goal.y - c.y : P.dx(c.x, goal.x)) > 0 ? 1 : -1; from = Math.round(from) - d * 46; to = Math.round(to) + d * 46; mid = Math.round(up ? m.x0 : m.y0);
      inTown(t, function () {
        for (var i = -90; i <= 90; i += 2) {
          var q = lineAt(m, up, mid + i, from, to); if (!q || q.rock > most || (kind === 'tunnel' && q.rock < 13) || (kind === 'pass' && q.rock > 24)) continue;
          q.k = kind || (q.rock > 24 ? 'tunnel' : 'pass'); if (taken(q)) continue; q.home = inland(t, q.a[0], q.a[1]);
          if (q.home) { q.at = local(t, q.a[0], q.a[1]); q.steps = G.stepsTo(q.at.x, q.at.y); if (!(q.steps < 400) || !G.canStand(q.at.x, q.at.y)) continue; } else q.steps = P.dist(c.x, c.y, q.a[0], q.a[1]) * 1.1 + 150;           // nobody likes to dig where one cannot go home in the evening
          q.score = q.rock * (q.k === 'pass' ? 4.5 : 1.5) + (q.len - q.rock) * 0.6 + q.steps + (P.dist(q.b[0], q.b[1], goal.x, goal.y) - far) * 0.9; list.push(q);
        }
      });
    });
    list.sort(function (p, q) { return p.score - q.score; });
    for (i = 0, n = 0; i < list.length && n < 7; i++) { if (list.slice(0, i).some(function (q) { return q.up === list[i].up && Math.abs(q.c - list[i].c) < 6; })) continue; n++; if (!around(list[i])) return list[i]; }          // the best that is really a way through
    return null;
  }
  function taken(q) { return all().some(function (o) { return !o.left && P.dist(o.ends[0][0], o.ends[0][1], q.a[0], q.a[1]) < 14 || !o.left && P.dist(o.ends[1][0], o.ends[1][1], q.a[0], q.a[1]) < 14; }); }
  /* Where somebody means when they only say "the mountain": on the way to another town if there is one, or else the nearest there is. */
  function goalsOf(t, to) {
    var c = campOf(t), out = [], i, a, b, l; if (to && (b = G.town(to))) out.push(Object.assign(campOf(b), { to: b.id }));
    G.S.towns.filter(function (o) { return o !== t && o.id !== to; }).map(function (o) { var q = campOf(o); q.to = o.id; q.d = P.dist(c.x, c.y, q.x, q.y); return q; }).filter(function (q) { return q.d < 1300; }).sort(function (p, q) { return p.d - q.d; }).slice(0, 2).forEach(function (q) { out.push(q); });
    l = []; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; b = { x: P.wrap(c.x + Math.cos(a) * 290), y: c.y + Math.sin(a) * 260, to: null }; a = mountainOn([c.x, c.y, b.x, b.y]); if (a) { b.d = a.d; l.push(b); } }
    l.sort(function (p, q) { return p.d - q.d; }); return out.concat(l.slice(0, 2));
  }
  function plan(t, kind, to, any) {
    var i, l = goalsOf(t, to), q, best = null; for (i = 0; i < l.length; i++) { q = placeFor(t, l[i], kind, any); if (q) { q.to = l[i].to || null; if (to && i === 0) return q; if (!best || q.score < best.score) best = q; } } return best;
  }
  G.passPlan = plan;

  /* ================================================================ journeys: js/48-voyage.js asks while it looks for a way */
  /* From a town to a place: is it shorter through one of the passes? w: the way without them, or null; exit: where that one leaves the town's land. Gives a road as js/48-voyage.js makes them, or null. */
  var roads = new Map(), roadsOf = null;
  G.viaPass = function (t, x, y, w, exit) {
    if (of !== G.S) fresh(); if (!open.length) return null; if (roadsOf !== open) { roads.clear(); roadsOf = open; }
    var name = t.id + ':' + Math.round(x / 6) + ':' + Math.round(y / 6), c = campOf(t), straight = P.dist(c.x, c.y, x, y), now, best = null, r = roads.get(name); if (r !== undefined && (!r || r.when === G.date().year)) return r && copy(r);
    now = w ? inTown(t, function () { return G.stepsTo(exit.x, exit.y); }) + w.len + CLIMB * rockOn(w.pts) : straight * 2.4 + 200;
    if (exit && inTown(t, function () { return G.passHere(exit.x, exit.y); })) now = straight * 2.4 + 200;          // whoever leaves by the pass has to follow it to the end
    open.forEach(function (q) { for (var s = 0; s < 2; s++) { r = by(q, s); if (r && r.cost < now - 6) { now = r.cost; best = r; } } });
    if (best) best.when = G.date().year; roads.set(name, best); return best && copy(best);
    function by(q, s) {
      var a = q.ends[s], b = q.ends[1 - s], n = q.tiles.length, o = owner(x, y), own = inland(t, a[0], a[1]), first, last, l, i, e, pts, len = 0, cost = n; if (P.dist(c.x, c.y, a[0], a[1]) + n + P.dist(b[0], b[1], x, y) > now) return null; if (own && inland(t, b[0], b[1])) return null;
      if (own) { l = local(t, a[0], a[1]); i = inTown(t, function () { return G.stepsTo(l.x, l.y); }); if (!(i < 400)) return null; cost += i; for (i = 0; i < n; i++) { l = q.tiles[s ? n - 1 - i : i]; if (!inland(t, l[0], l[1])) break; e = l; } e = local(t, (e || a)[0], (e || a)[1]); pts = [a[0] + 0.5, a[1] + 0.5]; }
      else { e = inTown(t, function () { return G.exitTo(P.dx(c.x, a[0]), a[1] - c.y); }); if (!e) return null; l = origin(t); first = G.wayOver(l.x + e.x + 0.5, l.y + e.y + 0.5, a[0] + 0.5, a[1] + 0.5, false); if (!first) return null; pts = first.pts.slice(); len += first.len; cost += inTown(t, function () { return G.stepsTo(e.x, e.y); }) + first.len + CLIMB * rockOn(first.pts); }
      pts.push(b[0] + 0.5, b[1] + 0.5); len += n + 1;
      if (o && inland(o, b[0], b[1])) { i = P.dist(b[0], b[1], x, y) * 1.15; pts.push(P.wrap(x), y); len += i; cost += i; } else { last = G.wayOver(b[0] + 0.5, b[1] + 0.5, x, y, false); if (!last) return null; pts = pts.concat(last.pts.slice(2)); len += last.len; cost += last.len + CLIMB * rockOn(last.pts); }
      return { cost: cost, exit: { x: e.x, y: e.y, w: 1, h: 1 }, pts: pts, len: len };
    }
    function copy(r) { return { exit: Object.assign({}, r.exit), legs: [{ pts: r.pts.slice(), len: r.len, sea: false }], len: r.len, k: 'walk' }; }
  };
  /* From anywhere to anywhere, for a party that is on the way already: through a pass, if that is shorter than `now`. {pts, len}, or null. */
  G.passOn = function (x0, y0, x1, y1, now) {
    if (of !== G.S) fresh(); var best = null; open.forEach(function (q) { for (var s = 0; s < 2; s++) {
      var a = q.ends[s], b = q.ends[1 - s], n = q.tiles.length + 1, u, v, len; if (P.dist(x0, y0, a[0], a[1]) + n + P.dist(b[0], b[1], x1, y1) >= now) continue; u = G.wayOver(x0, y0, a[0] + 0.5, a[1] + 0.5, false); v = u && G.wayOver(b[0] + 0.5, b[1] + 0.5, x1, y1, false); if (!v) continue;
      len = u.len + n + v.len; if (len < now) { now = len; best = { pts: u.pts.concat(v.pts), len: len, sea: false }; } } }); return best;
  };
  function mouths(q, s) { var a = q.ends[s], b = q.ends[1 - s]; return [a[0] + 0.5, a[1] + 0.5, b[0] + 0.5, b[1] + 0.5]; }
  /* A party has come from one point of its way to the next. If those are the two ends of a pass, they have been through. */
  G.wentTo = function (t, x0, y0, x1, y1) {
    if (of !== G.S) fresh(); if (!open.length) return; var i, s, q; function at(e, x, y) { return Math.abs(P.dx(P.wrap(e[0] + 0.5), P.wrap(x))) < 0.1 && Math.abs(y - e[1] - 0.5) < 0.1; }
    for (i = 0; i < open.length; i++) for (s = 0; s < 2; s++) { q = open[i]; if (at(q.ends[s], x0, y0) && at(q.ends[1 - s], x1, y1)) { walked(q, t); return; } }
  };
  function walked(q, t) {
    var l = t.crew.map(person).filter(Boolean), first = !q.used; q.used = (q.used || 0) + 1; if (!l.length) return;
    l.forEach(function (p) { p.bother.travel = Math.max(0, (p.bother.travel || 0) - 12); });
    if (first) { chron(q, FIRST, { n: names(l), v: l.length > 1 ? 'they' : she(l[0]), len: q.tiles.length }, l[0], true); G.emit('pass', { pass: q, what: 'first', trip: t }); }
    else if (q.used === 100 || q.used === 25) chron(q, OFTEN, { n: q.used === 25 ? 'twenty-fifth' : 'hundredth', q: l[0].name }, l[0]);
  }

  /* ================================================================ digging */
  function sideHome(q, s, t) { return inland(t, q.ends[s][0], q.ends[s][1]); }
  /* The next tile to dig from one side: its number, or -1. */
  function face(q, s) { var i, n = q.tiles.length; for (i = 0; i < n; i++) { var j = s ? n - 1 - i : i, st = q.tiles[j][2]; if (st === 0 || st === 2) return j; } return -1; }
  function standBy(q, s, i) { var j = s ? i + 1 : i - 1; return j < 0 ? q.ends[0] : j >= q.tiles.length ? q.ends[1] : q.tiles[j]; }
  function left(q) { var n = 0; q.tiles.forEach(function (c) { if (c[2] === 0 || c[2] === 2) n++; }); return n; }
  /* What lies in one tile of rock: mostly stone. js/24-ground.js knows better if it is there. */
  function lode(x, y) {
    var h = G.hash(Math.floor(x), Math.floor(y), 977), k = h < 0.8 ? 'stone' : h < 0.87 ? 'flint' : h < 0.92 ? 'copper_ore' : h < 0.965 ? 'iron_ore' : h < 0.985 ? 'coal' : h < 0.997 ? 'tin_ore' : 'gold';
    if (G.lodeAt) { var o = G.lodeAt(x, y); if (o) return o; } return { item: k, n: k === 'stone' ? 0 : k === 'gold' ? 1 : 2 };
  }
  /* What holds the roof, and what one sees by. A tunnel takes two logs for every five steps and a lamp for every eight, out of the stores of those who dig there, and while there is none nobody goes further in.
     A pass is open to the sky and needs neither. use: take it now; without, only look. */
  function props(q, t, use) {
    if (q.k !== 'tunnel') return true;
    return inTown(t, function () {
      var n = (q.dug || 0) % 40, s = G.S.stock, log = n % 5 === 0 || n % 5 === 2, lamp = n % 8 === 5, w = G.workById(q.work), l; if (log && !((s.log || 0) >= 1)) { if (w) w.note = 'props'; return false; }
      if (lamp) { l = ['lantern', 'torch', 'candle'].filter(function (k) { return (s[k] || 0) >= 1; })[0]; if (!l && !(q.dark && G.since(q.dark) > 0.4)) { if (!q.dark) q.dark = G.S.tick; if (w) w.note = 'lamp'; return false; } }          // in the end they go on in the dark
      if (use) { if (log) { G.addStock('log', -1); q.logs = (q.logs || 0) + 1; } if (lamp) { delete q.dark; if (l) { G.addStock(l, -1); q.lamps = (q.lamps || 0) + 1; } } } return true;
    });
  }
  /* So that somebody fetches the logs and makes the lamps: js/40-mind.js asks while it writes down the jobs of a town. */
  G.tunnelNeeds = function (need, keep) {
    var t = town(); if (!t || !all().length) return; all().forEach(function (q) {
      if (q.k !== 'tunnel' || q.left || !left(q)) return; var w = G.workById(q.work), n = (q.dug || 0) % 8; if (!w || w.state !== 'building' || w.note === 'hard' || (w.town !== t.id && atHome(q, t) < 0)) return;
      need('log', 3, 37, 0, 'dig'); if (n >= 3 && n < 6) keep(knows(t, 'lantern') ? 'lantern' : 'torch', 1, 36);
    });
  };
  /* So much work is done on one side. Returns what came out: {item: n}, or null if the tile is not through yet. */
  function dig(q, s, amount, t, p) {
    var i = face(q, s), cost, out, l, w; if (i < 0) return null; cost = toil(t) * (q.tiles[i][2] === 2 ? 0.35 : 1); q.now = q.now || [0, 0]; q.next = q.next || [0, 0]; q.now[s] = Math.min(cost, (q.now[s] || 0) + amount); if (w = G.workById && G.workById(q.work)) w.moved = G.S.tick;
    if (q.now[s] < cost || G.cal() < q.next[s] || !props(q, t, true)) return null;
    q.now[s] = 0; q.next[s] = years(0.016 * G.range(0.7, 1.3)); l = q.tiles[i][2] === 2 ? { item: 'stone', n: -3 } : lode(q.tiles[i][0], q.tiles[i][1]); out = { stone: Math.max(1, l.item === 'stone' ? 5 + (l.n || 0) : 4) }; if (l.item !== 'stone') out[l.item] = l.n;
    setTile(q, i, 1); q.stone = (q.stone || 0) + out.stone; q.dug = (q.dug || 0) + 1; if (q.last === undefined || q.last !== s) q.last = s;
    if (q.first === undefined) { q.first = p.id; chron(q, q.again ? null : BEGUN[q.k], { p: p.name }, p); }
    if (l.item === 'gold' || (l.item === 'coal' && !q.coal)) { if (l.item === 'coal') q.coal = 1; chron(q, VEIN, { p: p.name, item: l.item === 'gold' ? 'gold' : 'coal' }, p); }
    if (!q.half && !q.again && left(q) * 2 <= q.tiles.length && left(q) > 3) { q.half = 1; chron(q, HALF, { p: p.name, left: count(left(q)) }, p); }
    if (G.workDug) G.workDug(q.work, p);
    if (left(q) === 0) through(q, s, t, p); G.emit('pass', { pass: q, what: 'dug' }); return out;
  }
  function count(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  /* The day it is open. */
  function through(q, s, t, p) {
    var S = G.S, others = S.trips ? S.trips.filter(function (r) { return r.why === 'dig' && r.word && r.word.pass === q.id && r.st === 'stay' && r.word.side !== s; })[0] : null, o = others && person(others.crew[0]), was = !!q.again;
    q.now = [0, 0]; delete q.shut; if (!q.done) q.done = S.tick; delete q.again; delete q.left; fresh();
    if (was) chron(q, FREE, { p: p.name }, p, true); else if (o) chron(q, MET, { p: p.name, q: o.name, she: she(p) }, p, true); else if (q.both && G.chance(0.6)) chron(q, HALVES, { p: p.name }, p, true); else chron(q, OPEN, { p: p.name, she: she(p) }, p, true);
    var e = q.ends[s ? 0 : 1], far = owner(e[0], e[1]); if (P.discover) P.discover(e[0], e[1], 12); if (far) inTown(far, function () { var l = local(far, e[0], e[1]); G.reveal(l.x, l.y, 8); G.refreshGrid(); });
    S.people.forEach(function (o) { if (o.town === q.town && !o.at) o.need.joy = Math.min(100, o.need.joy + 12); }); p.need.joy = 100; if (G.wonder) G.wonder(p, 'mountain', 12);
    q.tiles.filter(function (c) { return c[2] === 3; }).concat(q.ends).forEach(function (c) { var t = owner(c[0], c[1]); if (t) inTown(t, function () { var l = local(t, c[0], c[1]), n = G.nodeAt(l.x, l.y); if (n && G.NODE[n.k].solid) G.removeNode(n.id); }); });          // what lay in the way is carried aside
    farMouth(q); G.emit('pass', { pass: q, what: was ? 'free' : 'open' });
    if (q.to && G.S.ties && G.tie) { var a = G.town(q.town), b = G.town(q.to); if (a && b) { var tie = G.tie(a, b); tie.next = Math.min(tie.next || 0, S.tick + C.DAY); } }          // somebody will want to be the first to go and tell them
  }
  /* The plan becomes a place where people work. */
  G.passBegin = function (w, p) {
    var l = w.line, q, s, n, i, x, y, dx, dy; if (!l || w.pass) return G.byId(all(), w.pass);
    if (taken(l)) {                                                          // two had the same thought, on both sides of the mountain perhaps
      q = all().filter(function (o) { return !o.done && !o.left && P.dist(o.ends[0][0], o.ends[0][1], l.a[0], l.a[1]) < 160; })[0]; n = q && G.workById(q.work); if (!n) l = plan(G.town(w.town), w.k, (w.to && w.to.town) || null);
      if (n || !l) { if (n) { n.friends.push(p.id); G.note(p, 'feeling', 'dig', 'The others are digging there already. ' + G.cap(p.name) + ' took a pick and went to help.', '', null); } G.workGiveUp(w); return null; } w.line = l; w.parts = G.passParts(w);
    } dx = l.up ? 0 : P.dx(l.a[0], l.b[0]) > 0 ? 1 : -1; dy = l.up ? (l.b[1] > l.a[1] ? 1 : -1) : 0;
    q = { id: G.id(), k: l.k, name: naming(l.k, p), town: w.town, by: w.by, byName: w.byName, since: G.S.tick, done: null, work: w.id, to: l.to || (w.to && w.to.town) || (w.need && w.need.to) || null, up: l.up, tiles: [], ends: [l.a, l.b], now: [0, 0], next: [0, 0], stone: 0, used: 0, story: [] }; n = Math.abs(l.up ? l.b[1] - l.a[1] : P.dx(l.a[0], l.b[0]));
    for (i = 1; i < n; i++) { x = P.wrap(l.a[0] + dx * i); y = l.a[1] + dy * i; q.tiles.push([x, y, rock(x, y) ? 0 : 3]); }
    all().push(q); w.pass = q.id; w.title = q.name; delete w.line; fresh(); return q;
  };
  function naming(k, p) {
    var used = all().map(function (q) { return q.name; }), l = (k === 'pass' ? ['the Narrow Door', 'the Windgap', 'the Goat Stair', 'the Whistling Cut', 'the Long Step', 'the Split Loaf', 'Hold-Your-Hat Pass', 'the Elbow', 'the Shortcut', p.name + '\u2019s Gap', 'the Sideways Pass', 'the Cold Doorway', 'Stonecomb Pass']
      : ['the Long Dark', 'the Mole\u2019s Way', 'the Cold Door', 'the Underway', p.name + '\u2019s Burrow', 'the Candle Road', 'the Quiet Mile', 'the Echo', 'the Needle\u2019s Eye', 'the Stone Sleeve', 'the Humming Way', 'the Inside']).filter(function (n) { return used.indexOf(n) < 0; }); return l.length ? G.pick(l) : p.name + '\u2019s ' + (k === 'pass' ? 'Pass' : 'Tunnel');
  }
  /* How a mouth is seen from above: 0 the way leads up into the rock, 1 down, 2 to the right, 3 to the left. s: which end. */
  function facing(q, s) { var a = q.ends[s], b = q.ends[1 - s]; return q.up ? (b[1] < a[1] ? 0 : 1) : P.dx(a[0], b[0]) > 0 ? 2 : 3; }
  /* The mouths that lie out in the wild, on one of the lands of js/15-planet.js, for the view: [{k, s, x, y}]. In a town they are buildings. */
  G.mouthsIn = function (l) {
    var out = []; (G.S.passes || []).forEach(function (q) { if (q.k === 'tunnel') mouthTiles(q).forEach(function (m) { var c = q.tiles[m[0]], x = P.dx(l.x, c[0]), y = c[1] - l.y; if (c[2] === 1 && x >= 0 && y >= 0 && x < l.w && y < l.h && !owner(c[0], c[1])) out.push({ k: 'w_mouths', s: facing(q, m[1]), x: x, y: y }); }); }); return out;
  };
  /* Where it goes into the rock, and where it comes out: [number of the tile, which way]. Between two mountains one walks a piece under the sky. */
  function mouthTiles(q) { var out = [], i, l = q.tiles, n = l.length; function sky(i) { return i < 0 || i >= n || l[i][2] === 3; } for (i = 0; i < n; i++) if (l[i][2] !== 3) { if (sky(i - 1)) out.push([i, 0]); if (sky(i + 1)) out.push([i, 1]); } return out; }
  /* The other mouth, if it comes out on somebody's land. */
  function farMouth(q) {
    var w = G.workById(q.work); if (q.k !== 'tunnel') return; mouthTiles(q).forEach(function (m) { var s = m[1], c = q.tiles[m[0]], t = owner(c[0], c[1]), l; if (!t) return; l = local(t, c[0], c[1]); if (G.S.builds.some(function (b) { return b.town === t.id && b.x === l.x && b.y === l.y; })) return; G.S.builds.push({ id: G.id(), k: 'portal_s', x: l.x, y: l.y, w: 1, h: 1, town: t.id, tick: G.S.tick, by: q.last0 || q.by, state: facing(q, s), v: 0.5, work: w ? w.id : null }); inTown(t, function () { G.buildsChanged(); }); });
  }
  /* What stands at the mouth of a tunnel, and where: for the plan of the work. */
  G.passParts = function (w) {
    var t = town(), kind = w.k, l = w.line && !w.pass ? w.line : null, out = [], s, i, n, c = t.camp, near; if (!l) { l = plan(t, kind, w.to && w.to.town || (w.need && w.need.to)); if (!l) return []; if (l.k !== kind) return []; delete l.score; w.line = l; }
    if (l.home) near = local(t, l.a[0], l.a[1]); else { near = G.exitTo(P.dx(campOf(t).x, l.a[0]), l.a[1] - campOf(t).y) || c; }
    if (l.k === 'tunnel' && l.home) { s = local(t, l.a[0], l.a[1]); i = l.up ? [0, l.b[1] > l.a[1] ? 1 : -1] : [P.dx(l.a[0], l.b[0]) > 0 ? 1 : -1, 0]; out.push({ k: knows(t, 'lever') && knows(t, 'stone_pick') ? 'portal_s' : 'portal_w', x: s.x + i[0], y: s.y + i[1], w: 1, h: 1, done: 0, build: null, state: i[1] < 0 ? 0 : i[1] > 0 ? 1 : i[0] > 0 ? 2 : 3 }); }          // as in facing()
    for (i = 0; i < l.rock; i++) out.push({ k: 'dig', x: near.x, y: near.y, w: 1, h: 1, done: 0, build: null, tiles: 1 }); return out;
  };
  /* Does what somebody dreamed of fit the mountain here? 'pass', 'tunnel', or null if there is no rock far and wide. */
  G.passFits = function (w) {
    var t = town(), l = plan(t, w.k, w.to && w.to.town); if (!l) l = plan(t, w.k === 'pass' ? 'tunnel' : 'pass', w.to && w.to.town); if (!l) { l = plan(t, null, w.to && w.to.town, 400); return l ? w.k : null; }          // there is a mountain, but not one for the tools they have
    if (!knows(t, 'stone_pick')) return w.k; delete l.score; w.line = l; return l.k;
  };

  /* ---- people of the town, on their own land ---- */
  /* Asked for everybody who is looking for something to do, for a pass or tunnel that is being dug: {u, act} or null. */
  G.digUrge = function (p, w, guest) {
    var q = G.byId(all(), w.pass), t = town(), day = G.date().days, clock = G.date().t, s, i, a, n, g, k, wants, body = G.age(p); if (!q || q.done && !q.again || body < 15 || body > 64 || p.preg || p.need.rest < 38 || p.need.food < 45 || clock < C.DAWN || clock > C.DUSK - 20) return null;
    if (p.dug && p.dug[0] === day && p.dug[1] >= 2) return null; if (!guest && w.parts[0] && /^portal/.test(w.parts[0].k) && w.parts[0].done < 1) return null;           // first the mouth, then the rest
    s = atHome(q, t); if (s < 0 || (guest && (!q.both || (G.atWar && G.town(q.town) && G.atWar(t, G.town(q.town)))))) return null; i = face(q, s); a = standBy(q, s, i);
    n = G.folk().filter(function (o) { return o !== p && o.act && o.act.type === 'dig' && o.act.pass === q.id; }).length; wants = Math.min(4, 1 + Math.floor(G.ownFolk().filter(function (o) { return G.age(o) >= 15; }).length / 7)); if (n >= wants) return null;
    if ((q.now || [0, 0])[s] >= toil(t) * (q.tiles[i][2] === 2 ? 0.35 : 1) && (G.cal() < (q.next || [0, 0])[s] || !props(q, t))) return null; g = G.toolFor('mine').id || G.toolFor('dig').id || 'stone';
    return { u: 55 + p.trait.hardy * 7 + p.trait.curious * 4 + (w.friends.indexOf(p.id) >= 0 || (w.heir || w.by) === p.id ? 7 : 0) + (p.dug && p.dug[0] === day ? -8 : 0), act: function (p) {
      var b = q.k === 'tunnel' && !guest && w.parts[0] && /^portal/.test(w.parts[0].k) ? w.parts[0].build : null, f = local(t, a[0], a[1]), steps = [], stock = G.built('stock')[0] || { x: t.camp.x, y: t.camp.y, w: 1, h: 1 }, m = Math.min(n, 2), at, back = s ? 1 : -1, j = s ? i + 1 : i - 1, deep = s ? q.tiles.length - 1 - i : i;
      if (G.dist(p.x, p.y, stock.x, stock.y) < 26) steps.push(['go', stock.x, stock.y, stock.w, stock.h, 1]);
      if (b && G.byId(G.S.builds, b)) steps.push(['go', w.parts[0].x, w.parts[0].y, 1, 1, 1], ['do', 'enter', b], ['pose', 'stand', deep * 3], ['craft', 150, g], ['do', 'work', 'dig', w.id, s], ['pose', 'stand', deep * 3], ['do', 'leave']);          // the way to the end of it, there and back
      else { while (m > 0 && j + back >= 0 && j + back < q.tiles.length) { j += back; m--; } at = j < 0 ? q.ends[0] : j >= q.tiles.length ? q.ends[1] : q.tiles[j]; k = at; m = 0; while (!inland(t, k[0], k[1])) { j += back; m++; k = j < 0 ? q.ends[0] : j >= q.tiles.length ? q.ends[1] : q.tiles[j]; }
        f = local(t, k[0], k[1]); steps.push(['go', f.x, f.y, 1, 1, 0]); if (m) steps.push(['do', 'work', 'digout', w.id, at[0], at[1]], ['pose', 'stand', m * 4]); steps.push(['craft', 150, g], ['do', 'work', 'dig', w.id, s]); if (m) steps.push(['pose', 'stand', m * 4], ['do', 'work', 'digin', w.id]); }          // past the edge of the town's land they are seen out there: G.diggersBeyond
      steps.push(['go', stock.x, stock.y, stock.w, stock.h, 1], ['do', 'drop']); return { type: 'dig', label: q.k === 'tunnel' ? 'Digging inside the mountain' : 'Digging through the rock', steps: steps, i: 0, n: 0, pass: q.id, skill: 'gather' };
    } };
  };
  function atHome(q, t) { for (var s = 0; s < 2; s++) if (sideHome(q, s, t) && face(q, s) >= 0) return s; return -1; }
  /* Those who dig past the edge of their town's land, for the view: like small parties out there. */
  G.diggersBeyond = function () {
    var out = [], l = G.S.people, i, p, q; if (!all().length) return out; for (i = 0; i < l.length; i++) { p = l[i]; if (p.beyond && p.act && p.act.type === 'dig' && !p.at && (q = G.byId(all(), p.act.pass))) out.push({ id: -p.id, why: 'dig', st: 'stay', k: 'walk', home: p.town, crew: [p.id], x: p.beyond[0] + 0.5, y: p.beyond[1] + 0.6, up: q.up ? (q.ends[1][1] < q.ends[0][1] ? -1 : 1) * (p.beyond[2] ? -1 : 1) : 0, face: P.dx(q.ends[0][0], q.ends[1][0]) < 0 ? -1 : 1 }); }
    return out;
  };
  /* The steps of such an act that change something. */
  G.digDo = function (p, a, s, w) {
    var q = G.byId(all(), w.pass), t = town(), out, k, n = 0, id; if (!q) return 1;
    if (s[2] === 'digout') { p.beyond = [s[4], s[5]]; return 1; } if (s[2] === 'digin') { p.beyond = undefined; return 1; }
    n = G.date().days; p.dug = p.dug && p.dug[0] === n ? [n, p.dug[1] + 1] : [n, 1]; p.need.rest = Math.max(8, p.need.rest - 5); p.need.joy = Math.min(100, p.need.joy + 3); p.skill.gather = Math.min(100, (p.skill.gather || 0) + 0.6);
    G.fx('chip', p.x, p.y - 0.4); out = dig(q, s[4], 150 * (0.8 + (p.skill.gather || 0) * 0.006 + p.trait.hardy * 0.2), t, p); if (!out) return 1;
    n = 0; for (k in out) if (!n || k !== 'stone') { n = out[k]; id = k; } p.carry = { id: 'stone', n: out.stone, also: {} }; for (k in out) if (k !== 'stone') p.carry.also[k] = out[k]; return 1;
  };

  /* ---- a party that goes there, stays, and digs: the far side, and everything out in the wild ---- */
  /* Once a day for a pass that is being dug (js/49-works.js): somebody goes where nobody can go home from in the evening. */
  G.digDaily = function (w, t, p) {
    var q = w.pass ? G.byId(all(), w.pass) : G.passBegin(w, p), S = G.S, s, i, a, list, from, crew, best, n; if (!q) return; if (w.parts[0] && /^portal/.test(w.parts[0].k) && w.parts[0].done < 1) return;
    if (!left(q)) return; if (G.date().season === 3 || S.trips.length > 9 + G.S.towns.length / 2) return;
    for (s = 0; s < 2; s++) {
      i = face(q, s); a = standBy(q, s, i); if (left(q) < 9 && s && sideHome(q, 0, t)) return; if (S.trips.some(function (r) { return r.why === 'dig' && r.word.pass === q.id && r.word.side === s; })) continue;
      if (sideHome(q, s, t)) continue;                                       // that is a day's work from home
      best = owner(q.ends[s][0], q.ends[s][1]); if (best && s && q.to === best.id && !(G.atWar && G.atWar(t, best))) {           // it comes out on the land of the neighbors: they dig toward us
        if (!q.both && q.dug > 1 && (a = inTown(best, function () { return G.wanderers(best, 2); })).length) { q.both = 1; chron(q, BOTH.slice(2), { p: a[0].name, n: names(a), town: low(best.name) }, a[0]); } continue;
      }
      if (s && q.dug < 2 && sideHome(q, 0, t)) continue; if ((q.sent || [0, 0])[s] > G.cal()) continue;
      /* Whoever lives closest to that side and would like to have it. */
      from = t; if (s && q.to && (best = G.town(q.to)) && (!S.ties || !G.atWar || !G.atWar(t, best)) && P.dist(campOf(best).x, campOf(best).y, a[0], a[1]) < P.dist(campOf(t).x, campOf(t).y, a[0], a[1]) + 60 && inTown(best, grown) >= 7) from = best;
      n = inTown(from, grown); if (n < 6) continue; crew = G.wanderers(from, G.clamp(Math.floor(n / 5), 2, 4)); if (crew.length < 2) continue;
      list = G.sendParty(from, crew, a[0] + 0.5, a[1] + 0.5, { why: 'dig', word: { k: 'dig', pass: q.id, side: s, work: w.id } }); q.sent = q.sent || [0, 0]; q.sent[s] = years(list ? 0.05 : 0.6); if (!list) continue; if (s) q.both = 1;
      if (s && !q.told2) { q.told2 = 1; chron(q, BOTH, { p: crew[0].name, n: names(crew), town: low(from.name) }, crew[0]); } return;
    }
  };
  function grown() { return G.ownFolk().filter(function (p) { return G.age(p) >= 17 && !p.at; }).length; }
  /* Every tick for a party that has arrived. True as long as they stay. */
  G.digTick = function (r) {
    var S = G.S, q = r.word && G.byId(all(), r.word.pass), s = r.word.side, t = G.town(r.home), i, a, p, out, k, d, work = G.workById && G.workById(q && q.work); if (r.came === undefined) { r.came = S.tick; r.camp = false; r.long = Math.max(C.DAY * 1.6, Math.min(C.DAY * 5, (S.tick - r.since) * 1.3)); }          // the further they came, the longer they stay
    function home() { r.camp = false; r.until = S.tick; return false; }
    if (!q || !left(q) || !work || work.state !== 'building') return goThrough(r, q) || home();
    r.camp = G.darkness() > 0.7; if (r.camp) return true;
    i = face(q, s); a = standBy(q, s, i); d = P.dx(r.x, a[0] + 0.5); if (Math.abs(d) + Math.abs(a[1] + 0.5 - r.y) > 0.2) { r.x = P.wrap(r.x + G.clamp(d, -0.2, 0.2)); r.y += G.clamp(a[1] + 0.5 - r.y, -0.2, 0.2); }
    d = q.tiles[i]; r.face = P.dx(a[0], d[0]) < 0 ? -1 : 1; r.up = q.up ? (d[1] < a[1] ? -1 : 1) : 0; p = person(r.crew[Math.floor(S.tick / 40) % r.crew.length]) || person(r.crew[0]); if (!p) return home();
    out = dig(q, s, r.crew.length * 0.95, t, p); if (out) for (k in out) { d = Math.round(out[k] * 0.4); if (d) r.cargo[k] = Math.min(24, (r.cargo[k] || 0) + d); }              // the rest stays where it fell
    if (left(q) === 0) return goThrough(r, q) || home();
    if (S.tick % 60 === 0 && (G.date().season === 3 || (S.tick - r.came > r.long && G.since(r.came) > 0.16) || S.tick - r.came > C.DAY * 45)) return home(); return true;
  };
  /* Home is on the other side: they are the first to take the way they have dug. */
  function goThrough(r, q) {
    var t = G.town(r.home), s = r.word.side, e, c; if (!q || !q.done || left(q) || !t) return false; c = campOf(t); if (P.dist(c.x, c.y, q.ends[s][0], q.ends[s][1]) <= P.dist(c.x, c.y, q.ends[1 - s][0], q.ends[1 - s][1])) return false;
    e = mouths(q, s); if (!sideHome(q, 1 - s, t)) { var w = G.wayOver(e[2], e[3], c.x, c.y, false); if (!w) return false; e = e.concat(w.pts.slice(2)); }
    r.legs = [{ pts: [r.x, r.y].concat(e), len: q.tiles.length, sea: false }]; r.leg = 0; r.i = 0; r.st = 'back'; r.sea = false; r.camp = false; return true;
  }

  /* What is on the other side? Somebody has to be the first to go and see. */
  function lookBehind(q) {
    var t = G.town(q.town), a = q.ends[0], b = q.ends[1], i, x, y, crew; if (!t) return; if (!sideHome(q, 0, t) && sideHome(q, 1, t)) { a = b; b = q.ends[0]; } crew = G.wanderers(t, 2); if (!crew.length || !G.rare(0.6)) return;
    for (i = 150; i > 20; i -= 26) { x = P.wrap(b[0] + (q.up ? 0 : P.dx(a[0], b[0]) > 0 ? i : -i)); y = b[1] + (q.up ? (b[1] > a[1] ? i : -i) : 0); if (!rock(x, y) && !wet(x, y) && !P.sea(x, y) && G.sendParty(t, crew, x, y, { why: 'explore' })) { q.seen = 1; return; } }
  }

  /* ================================================================ what the mountain does about it */
  /* Part of it comes down again: js/22-disasters.js calls this for a tremor or a landslide. n: how many tiles. Nobody is in it when it happens. */
  G.buryPass = function (q, n, quiet) {
    if (typeof q !== 'object') q = G.byId(all(), q); if (!q || !q.done || q.shut) return false; var i, j, m = q.tiles.length; n = G.clamp(n || G.int(2, 4), 1, m); j = q.tiles.map(function (c, k) { return c[2] === 1 ? k : -1; }).filter(function (k) { return k >= 0; }); if (!j.length) return false; j = G.clamp(G.pick(j) - G.int(0, n - 1), 0, m - n); q.shut = G.S.tick;          // never only the open ground between two mountains, or there would be nothing to dig free
    q.sum = (q.sum || 0) + 1; for (i = j; i < Math.min(m, j + n); i++) if (q.tiles[i][2] === 1) setTile(q, i, 2);
    fresh(); G.S.towns.forEach(function (t) { inTown(t, function () { G.refreshGrid(); var c = t.camp; G.folk().forEach(function (p) { if (!p.in && G.under(p.x, p.y, t)) { p.x = p.px = c.x + 0.5; p.y = p.py = c.y + 2.5; } }); }); }); if (!quiet) chron(q, BURIED, {}, null, true); G.emit('pass', { pass: q, what: 'shut' }); return true;
  };
  /* When the earth shakes, or a mountain opens: js/22-disasters.js says so. The stronger and the nearer, the more likely it is that something comes down. */
  G.on('woe', function (e) {
    var w = e.woe; if (e.what !== 'strikes' || !w || !/^(tremor|quake|eruption|slide)$/.test(w.k)) return; all().slice().forEach(function (q) { var far = P.dist(w.x, w.y, q.ends[0][0], q.ends[0][1]), r = 70 * (w.force || 1); if (q.done && !q.shut && far < r && G.chance(((w.force || 1) * 0.16 * (1 - far / r) + 0.05) * (w.k === 'tremor' ? 0.35 : 1))) G.buryPass(q, 1 + (w.force || 1)); });
  });
  /* Once a day: does somebody dig it free again, does the mountain move by itself, and does anybody miss a way through? */
  G.passesDaily = function () {
    var S = G.S, l = all(), i, q, t, w; for (i = 0; i < l.length; i++) {
      q = l[i]; if (q.done && q.shut && !left(q)) { delete q.shut; delete q.again; delete q.left; fresh(); }          // closed, and nothing in the way: from the time when a landslide could miss
      if (q.done && !q.shut && !q.used && !q.seen && G.since(q.done) > 0.1 && G.date().season !== 3) lookBehind(q); if (!q.shut) { if (q.done && !q.praised && S.tick - q.done > C.DAY * 3) { q.praised = 1; w = G.workById(q.work); chron(q, G.PASSWORK[q.k].done, { p: q.byName, q: someone(q), the: q.name }, null); } if (q.done && G.rare(q.k === 'pass' ? 0.0025 : 0.001)) G.buryPass(q); continue; }
      if (q.again || q.left || G.since(q.shut) < 0.12) continue; t = G.town(q.town) || G.town(q.to); w = G.workById(q.work); if (!t || !w || G.since(q.shut) > 6) { q.left = S.tick; chron(q, LEFT, {}, null); continue; }
      if (G.rare(0.35 + Math.min(1.2, (q.used || 0) * 0.05))) { q.again = 1; if (G.workAgain && G.workAgain(w, left(q), t)) chron(q, AGAIN, { p: (person(w.heir || w.by) || { name: w.byName }).name }, person(w.heir || w.by)); else { delete q.again; } }
    }
    t = S.towns.filter(function (o) { return !asked[o.id + ':' + G.date().year]; })[0]; if (t) need(t);
  };

  /* ================================================================ why anybody would do such a thing
     The way to a neighbor over bare rock costs days. Whoever has walked it once too often begins to look at the mountain differently. And stone that is used up in the grass is still there in the rock. */
  var asked = {};                                                            // worked out once a year for every town: not saved
  function needOf(t) {
    var S = G.S, best = null, c = campOf(t), stone, v;
    S.towns.filter(function (o) { return o !== t && !(S.ties && G.tie && G.tie(t, o).closed) && !all().some(function (q) { return !q.left && ((q.town === t.id && q.to === o.id) || (q.town === o.id && q.to === t.id)); }); }).map(function (o) { var q = campOf(o); return [P.dist(c.x, c.y, q.x, q.y), o]; }).filter(function (o) { return o[0] < 1200; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 2).forEach(function (o) {
      var g = campOf(o[1]), r = G.roadTo(t, o[1]), now, then, q; if (r && r.k !== 'walk') now = r.len * 0.8 + 120; else now = r ? inTown(t, function () { return G.stepsTo(r.exit.x, r.exit.y); }) + r.len + CLIMB * r.legs.reduce(function (n, l) { return n + rockOn(l.pts); }, 0) : o[0] * 1.6 + 160;          // by ship it is not far, but one has to have a ship
      if (now < o[0] * 1.12 + 30) return; q = placeFor(t, g, null); if (!q) return; then = (q.home ? q.steps : q.steps - 150) + q.len + P.dist(q.b[0], q.b[1], g.x, g.y) * 1.1; if (now - then > 24 && (!best || now - then - q.rock > best.save - best.line.rock)) best = { line: q, save: now - then, to: o[1] };
    });
    stone = G.leftFor ? (G.leftFor(t, 'stone') || {}).open : inTown(t, function () { var n = 0; S.nodes.forEach(function (o) { if (o.have && o.have.stone) n += o.have.stone; }); return n; });
    if (!best && stone < 30 && !(G.minesOf && G.minesOf(t).length)) { v = plan(t, null, null); if (v && v.home) best = { line: v, save: 14, to: null }; }
    if (best) best.stone = stone; return best;
  }
  function need(t) {
    var k = t.id + ':' + G.date().year, v, best; if (asked[k] || t.founding) return; asked[k] = 1; if (!knows(t, 'stone_pick') || inTown(t, grown) < 7) return;
    if ((G.S.works || []).some(function (w) { return w.town === t.id && (w.k === 'pass' || w.k === 'tunnel') && !/done|given/.test(w.state); }) || all().filter(function (q) { return q.town === t.id && !q.left; }).length > 1) return;
    best = needOf(t); if (!best || !G.chance(G.clamp(0.14 + best.save / 420 + (best.stone < 60 ? 0.2 : 0) - best.line.rock * 0.004 - (best.line.home ? 0 : 0.12), 0.06, 0.6))) return;
    v = inTown(t, function () { return G.wanderers(t, 5).concat(G.folk().filter(function (p) { return G.age(p) >= 17 && G.age(p) < 60 && !p.at; })).filter(function (p) { return !G.workOf || !G.workOf(p); })[0]; }); if (!v || !G.wishFromNeed) return;
    G.wishFromNeed(v, best.line.k, { to: best.to ? { town: best.to.id, name: low(best.to.name) } : null, need: { to: best.to ? best.to.id : null, save: Math.round(best.save), stone: best.stone < 60 ? 1 : 0 }, line: best.line }, G.pick(best.to ? WHY : WHYSTONE).replace('{to}', best.to ? low(best.to.name) : '').replace('{d}', count(Math.max(2, Math.round(best.save / P.STEP * 2)))));
  }

  /* ================================================================ words */
  function someone(q) { var t = G.town(q.town), l = G.S.people.filter(function (p) { return t && p.town === t.id && !p.at && !p.guest && G.age(p) > 9 && p.name !== q.byName; }); return l.length ? G.pick(l).name : q.byName; }
  function names(l) { return G.list(l.map(function (p) { return p.name; })); }
  function she(p) { return p && p.sex === 'm' ? 'he' : 'she'; }
  function chron(q, list, o, p, big) {
    if (!list) return; var t = G.town(q.town), w = Object.assign({ name: q.name, Name: G.cap(q.name), town: t ? low(t.name) : 'the town', she: she(p), old: q.byName }, o), text = G.pick(list).replace(/\{(\w+)\}/g, function (m, k) { return w[k] === undefined ? '' : w[k]; }).replace(/(^|[.!?]\u201d? )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
    q.story.push({ t: G.S.tick, text: text }); if (q.story.length > 12) q.story.splice(1, 1); G.log('work', text, { who: p ? [p.id] : [], what: q.k === 'pass' ? 'pass_cut' : 'portal_s', big: !!big }); return text;
  }
  G.passAbout = function (id) { var q = G.byId(all(), id); return q ? G.passWords(q) : ''; };
  G.passLeft = function (id) { var q = G.byId(all(), id); if (q && !q.done) q.left = G.S.tick; else if (q) delete q.again; };                 // nobody goes on with it
  G.digIcon = function (r) { var t = G.town(r.home); return t && knows(t, 'iron_tools') ? 'iron_tools' : t && knows(t, 'bronze_tools') ? 'bronze_tools' : 'stone_pick'; };
  /* One line for the cards. */
  G.passWords = function (q) { var n = q.tiles.length, m = left(q); return (q.shut ? 'Buried since ' + G.stamp(q.shut).replace(/,.*/, '').toLowerCase() + '. ' : '') + (q.done ? G.cap(count(n)) + ' steps through the rock.' + (q.used ? ' ' + (q.used === 1 ? 'One journey has' : G.cap(count(q.used)) + ' journeys have') + ' gone through.' : ' Nobody has used it yet.') : G.cap(count(n - m)) + ' steps into the rock, ' + count(m) + ' to go.') + ' ' + G.cap(count(q.stone)) + ' stones came out of it.' + (q.logs ? ' ' + (q.logs === 1 ? 'One log out of the stores holds' : G.cap(count(q.logs)) + ' logs out of the stores hold') + ' up the roof' + (q.lamps ? q.lamps === 1 ? ', and a lamp burns in there' : ', and ' + count(q.lamps) + ' lamps burn in there' : '') + '.' : ''); };
  var WHY = ['Came home over the mountain from {to}, counted the days, and looked at the rock for a long time.', 'The way to {to} goes over bare rock. That is {d} days, there and back, for nothing but climbing.', 'Everybody who comes from {to} arrives with sore hands. Nobody should need hands to walk.', 'Drew the way to {to} into the sand. It would be short, if there were no mountain in it.', 'Stood in front of the mountain and thought that {to} is right behind it. It is only that the mountain is in front of it.'],
    WHYSTONE = ['There are hardly any stones left in the grass. The mountain is full of them.', 'Went a long way for three stones today, along a mountain made of nothing else.', 'Sat in front of the rock face and thought about how many wells are in there, and how many hearths.', 'The good stones are all built into something by now. Except for one very large one, in the north of every morning.'];
  var BEGUN = {
    pass: ['{p} hit the mountain with a pick. The mountain did not seem to notice.', 'They have begun to dig {name}. In the evening there was a hole in the rock that a goose could have slept in.', 'The first rock of {name} is out. {p} carried it home and put it in front of the door.', 'Somebody has painted a line on the mountain, and {p} has begun to dig along it. It is going to be {name}.', 'There is a notch in the mountain now, as deep as {p} is long. They already call it {name}.'],
    tunnel: ['{p} carries logs into the mountain and stones out of it. That is how {name} begins: one step of dark, and a roof that holds.', 'There is a door in the mountain now, and behind it one step of dark. That is how {name} begins.', '{p} went into the mountain with a pick and a light, and came out gray from head to foot.', 'They have begun with {name}. For now it is a place to stand when it rains.', 'The first rock of {name} is out. The mountain has a great many more.', '{p} was in the mountain today, one step deep, and says that it is warmer in there than one would think.']
  };
  var HALF = ['They are halfway through the mountain. {left} steps of rock to go, if the counting is right.', '{p} put an ear to the rock today. Nothing yet. {name} is half done.', 'Halfway. From here it is as far forward as it is back, and {p} says that this is the longest day of all.', 'Half of {name} is dug. The wind has already found it.', 'If {p} talks loudly at the end of {name}, the mountain now answers. They are halfway.'];
  var BOTH = ['{n} have gone around the mountain, to begin on the other side as well.', '{n} are digging toward the others now, from the far side. They have a string with knots in it, and nobody is allowed to touch it.', 'From {town}, {n} went to where {name} is supposed to come out, and began there. Somebody has to be right about the direction.', '{name} gets a second beginning, at the other end. {p} drew a cross on the rock and hopes that it is the right rock.'];
  var MET = ['In the middle of the mountain somebody knocked, and somebody knocked back. By evening there was a hole, and a hand came through it. {name} is open.', '{p} heard singing through the rock, hit it once more, and fell into the arms of {q}. {name} is open.', 'The last bit of rock fell out by itself. On the other side stood {q}, just as gray, and held out a piece of bread. {name} is open.', '{p} and {q} have shaken hands inside the mountain. Before that, {she} had to find out which of all those hands was which. {name} is open.'];
  var HALVES = ['The two halves of {name} have met. They are a hand\u2019s width apart, which {p} says was the plan.', '{p} fell through the rock into the piece they had dug from the other side. Nothing was hurt but the hat. {name} is open.', 'What they dug from here and what they dug from there is one hole now. {p} put the knotted string away. {name} is open.'];
  var OPEN = ['{p} hit the rock, and light came out of it. {name} is open.', 'The pick went through and nearly did not come back. Behind it was wind, and a country. {name} is open.', 'There was daylight on the wrong side of the rock today. {p} sat down and laughed for a while. {name} is open.', 'The mountain has a hole in it now, all the way through. {p} was the first to put a head out on the other side. {name} is open.', 'It smelled of grass, and then there was grass. {p} has come out on the other side. {name} is open.'];
  var FIRST = ['{n} went through {name}, the first to do so, and counted {len} steps.', '{n} came through {name}, the first who did not have to climb. The shoes are still good.', '{n} went through {name} with one hand on the wall all the way. Nobody had done that before.', 'The first to use {name}: {n}. In the middle {v} stopped to hear what a mountain sounds like from there. It is very quiet.', '{n} walked through {name} and turned around at the end to look at the mountain from behind. It is the same mountain.'];
  var OFTEN = ['{q} came through {name} today and was the {n}. Nobody counts anymore except the one who counts.', 'The {n} journey went through {name}. {q} did not even look up.', 'The floor of {name} has become smooth. {q} was the {n} to walk on it with something to carry.', 'Children in {town} do not know that there was a time before {name}. {q} was the {n} to go through.'];
  var VEIN = ['There was a black seam in the rock of {name}, and then it was not rock but {item}. {p} carried some home in both arms.', '{p} found {item} inside the mountain, where nobody had put it.', 'The rock of {name} has {item} in it, a hand\u2019s width. {p} asked everybody not to run.', 'Something in the wall of {name} did not look like the rest. {p} says that it is {item}.'];
  var BURIED = ['Part of the mountain has come down on {name}. Nobody was in it. One cannot get through anymore.', '{name} is full of rock. It happened at night, and it sounded like somebody moving furniture.', 'The slope above {name} has let go. The way is shut, and the mountain looks as if nothing had happened.', 'There was a long rumble, and then a cloud of dust where {name} had been.', 'The mountain has taken back a piece of {name}. It took about as long as a sneeze.'];
  var AGAIN = ['They are digging {name} free. {p} says that they know this mountain by now.', '{p} stood in front of the heap for a while and then went to get a pick. The others followed. {name} is not lost yet.', 'Nobody had to be asked twice. They are clearing {name}.', 'One stone after the other is carried out of {name}. {p} recognized some of them.'];
  var FREE = ['{name} is open again. It is a little wider now than it was.', 'The wind blows through {name} again. {p} was the first to notice, because of the hat.', '{name} is free. The stones from the heap lie in two long rows, very neat, as if the mountain might want them back.', 'One can walk through {name} again. {p} went back and forth three times, only because it was possible.'];
  var LEFT = ['Nobody has gone to dig {name} free. Grass is coming up on the heap.', '{name} stays shut. Those who used it are going around again, and have stopped complaining about it.', 'There is a young tree growing on what lies in {name}. That is usually an answer.', 'People still say \u201cby {name}\u201d when they tell somebody the way. It has not led anywhere for years.'];

  /* ================================================================ what js/49-works.js has to know about these two kinds of work */
  G.PASSPART = {
    pass_cut: { name: 'Mountain pass', w: 1, h: 1, uses: {}, flat: 0, desc: 'A way between two walls of rock, just wide enough for two who like each other.' },
    portal_w: { name: 'Tunnel mouth', w: 1, h: 1, uses: { log: 4, cord: 1 }, flat: 0, desc: 'A door frame in a mountain. The logs carry more than one would think.' },
    portal_s: { name: 'Tunnel mouth', w: 1, h: 1, uses: { stone: 8, log: 2 }, flat: 0, desc: 'A stone arch in the foot of the mountain, and behind it a very long dark.' },
    dig: { name: 'Step of rock', w: 1, h: 1, uses: {}, flat: 0, desc: 'One step of rock, and one step further.' }
  };
  G.PASSWORK = {
    pass: {
      def: { a: 'a pass through the mountains', the: 'the pass', noun: 'pass', want: 'travel', it: { open: 0.7, peace: 0.2, earth: -0.4 }, like: ['curious', 'hardy'], most: 2, from: 5, ease: 0.3, heavy: 2, slow: 0, ways: [{ m: 's', needs: ['stone_pick', 'basket'] }], sees: ['a door in the mountain, and daylight on the other side', 'a comb as large as the sky, with one tooth missing', 'the mountain stepping aside and asking to be excused', 'a thin line of sky between two walls of stone'] },
      says: ['The mountain is not thick there. It only looks as if it were.', 'Every time somebody comes back from over there, they sit down and take off their shoes first.', 'Water got through. Water does not even have hands.', 'There is something on the other side. There always is.'],
      done: ['One can walk through the mountain now without going up or down. {q} has tried it both ways.', 'The mountain has two halves now, and between them is just enough room for {q} and a goat.', '{the} is dug from end to end. {p} walked it with both arms out, and could touch the walls.', 'Where the rock was there is a way now, and a wind that did not live here before.']
    },
    tunnel: {
      def: { a: 'a tunnel through the mountain', the: 'the tunnel', noun: 'tunnel', want: 'travel', it: { open: 0.7, old: -0.3, earth: -0.2 }, like: ['curious', 'hardy'], most: 2, from: 8, ease: 0.24, heavy: 3, slow: 0, ways: [{ m: 'w', needs: ['stone_pick', 'torch', 'lean_to'] }, { m: 's', needs: ['bronze_tools', 'torch', 'lever'] }], sees: ['a long dark with a small sun at the end of it', 'the inside of the mountain, which was warm and hummed', 'a needle going through thick cloth, again and again', 'two hands meeting in the dark'] },
      says: ['One only has to keep going straight.', 'It is dark in there, yes. It is dark here too, half of the time.', 'Over it takes two days. Through it would take a song or two.', 'A mole does it alone, and nobody tells the mole that it cannot be done.'],
      done: ['One goes in on this side and comes out on the other. {q} did it with closed eyes, which makes no difference in there.', '{the} is dug from end to end, with a lamp at each mouth. The mountain on top of it has not said a word.', '{p} walked through the mountain, from one end to the other, and hummed so as not to be alone.', 'It is done. {q} shouted into it from one side, and the answer came out on the other.']
    }
  };
  /* A note about mountains: 'pass', 'tunnel' or null. text: in small letters, words apart. */
  G.passWish = function (s, meant) {
    if (/\b(mine|mineshaft|quarry|well|cellar|cave)\b/.test(s) && !/\b(through|across|tunnel)\b/.test(s)) return null; s = s.replace(/\btrough\b/g, 'through').replace(/\bmou?n?t[aie]*n(s?)\b/g, 'mountain$1'); var hill = '(mountain|hill|rock|cliff|range|ridge|peak|mountainside)s?\\b', dig = '\\b(dig|cut|carve|hew|blast|break|bore|drill|hack|chop|make|open|clear|build|find|hammer|burrow|create|need|want)\\w*\\b';
    if (meant && /\btunnels?\b/.test(s) && !/\btunnel (vision|of love)\b/.test(s)) return 'tunnel'; if (meant && new RegExp('\\b(mountain|hill|rock|cliff) ?pass(es)?\\b|\\bpass(age|ageway|way)?s? (through|over|across|between|in|into|to) .{0,24}' + hill).test(s)) return 'pass';
    if (new RegExp(dig + '.{0,34}\\b(under|beneath|underneath|inside)\\b.{0,14}' + hill).test(s)) return 'tunnel'; if (new RegExp(dig + '.{0,34}\\b(through|thru|across|over|into)\\b.{0,14}' + hill).test(s)) return 'pass';
    if (new RegExp('\\b(dig|cut|blast|hack|carry|take|move)\\w*\\b.{0,12}' + hill + '.{0,12}\\b(away|down|apart|open|out of the way)\\b').test(s)) return 'pass'; return null;
  };
  G.on('loaded', function () { all(); asked = {}; fresh(); }); G.on('patched', fresh);
  G._passes = { around: around, lineAt: lineAt, mountainOn: mountainOn, plan: plan, placeFor: placeFor, goalsOf: goalsOf, dig: dig, face: face, left: left, fresh: fresh, need: need, needOf: needOf, rockOn: rockOn, tools: tools, setTile: setTile, owner: owner };          // for tests
})();
