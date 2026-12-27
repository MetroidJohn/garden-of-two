/* Garden of Two — whose land is whose. Runs without a screen.
   A town claims the country around it as far as somebody from there would walk for it: far over meadows, less far through woods and sand, hardly at all over rock and open water,
   and nobody likes to get wet feet. So a land ends by itself where a river, a ridge or a coast lies, and where two towns meet, a place belongs to the one that gets there more easily.
   How far a town reaches grows with its people, its years, its roads and the ways it has dug through the mountains. After a lost war it is less, after a won one it is more.
   All of this comes slowly: nobody wakes up and lives in another country because of a birth. Towns of one country are one land, with its color; a town on its own has a quieter one, for good.

   Kept in the world, because it depends on how many lived there in all the years before:
     town.claim  [day of the calendar, how far it reaches in millionths of a tile over open grass]      town.hue  index into G.REALM_INK, the color of its land and its flag
   Everything else is worked out again whenever somebody asks, always the same: which country lies around a town never changes (js/15-planet.js), so for every town there is one field that says
   how hard each place around it is to get to, on squares of 8 x 8 tiles. Whose a place is only takes a look at the fields of the towns nearby, and one division each.

   G.lands.reach(t)         how far a town reaches now, in tiles over open grass
   G.lands.now()            all of it as it is today, worked out to the end: a map, see below
   G.lands.work(ms, loose)  the same in slices for whoever draws: goes on for so many ms and gives back the newest map that is ready, or null. A border that has moved by less than `loose` tiles can wait. G.lands.busy(): not done yet
   G.lands.ground(ci, cj)   what lies on a square of 8 x 8 tiles, counted from the north pole and the garden
   G.lands.at(x, y)         a place on the planet: {land, town, also: a town that says it is theirs, sure: tiles from there to the next border}, or null if it is nobody's
   A map: {v: number of this version, towns: [{t, id, x, y, far, land: index}], lands: [{key, realm, town, name, color, quiet, towns: [indexes], since}], blocs: [{b, has: [by land]}],
     war(a, b): two lands, by index, foes[a * towns.length + b]: two towns, fill(...): a whole picture of places at once, grids(): on squares of 8 x 8 tiles, list(): every land with its people and its size} */
(function () {
  'use strict';
  var P = G.P, C = G.C, T = G.T, DAY = C.DAY, YEAR = C.YEAR, L = G.lands = { CELL: 8, map: null }, CELL = L.CELL, NX = P.W / CELL, NY = P.H / CELL, BIG = 1e9, NONE = [];
  var LAG = 7, MOST = 520, FIRST = 14, RIVER = 34;                             // years until most of a change has come through, the farthest and the first reach, what a river costs
  var STEP = 1 - Math.exp(-1 / (LAG * YEAR));

  /* ================================================================ how far a town reaches */
  function today() { return Math.floor(G.calDay(Math.floor(G.S.tick / DAY)) + 1e-6); }
  function dayOf(tick) { return G.cal(tick) / DAY; }
  function heads() { var n = {}; G.S.people.forEach(function (p) { if (!p.guest) n[p.town] = (n[p.town] || 0) + 1; }); return n; }
  /* What makes it easier or harder, each as [day it began, how much, years until all of it counts, years until it is forgotten]. */
  function helps(t) {
    var S = G.S, out = [], k, q;
    for (k in S.ties) { q = S.ties[k]; if (q.a !== t.id && q.b !== t.id) continue; (q.pacts || NONE).forEach(function (p) { if (p.id === 'road') out.push([dayOf(p.tick), 0.045, 8]); }); if (q.paved) out.push([dayOf(q.paved), 0.045, 8]); if (q.line && q.line.give) out.push([q.line.give.since, q.line.give.to === t.id ? q.line.give.n : -q.line.give.n, 2]); }          // a strip that has changed hands: js/50-diplomacy.js
    (S.passes || NONE).forEach(function (q) { if (q.done && !q.shut && (q.town === t.id || q.to === t.id)) out.push([dayOf(q.done), 0.03, 8]); });
    (S.wars || NONE).forEach(function (w) { if (w.won && (w.a === t.id || w.b === t.id)) out.push([dayOf(w.until), w.won === t.id ? 0.16 : -0.24, 3, 35]); });
    if (t.under) out.push([dayOf(t.under.since), -0.12, 3]);
    return out;
  }
  /* How far it would reach on that day if it had always been as it is now. */
  function wish(n, born, help, day) {
    var y = Math.max(0, day - born) / YEAR, k = 1, i, h, a;
    if (!n) return 0;
    for (i = 0; i < help.length; i++) { h = help[i]; a = (day - h[0]) / YEAR; if (a > 0) k += h[1] * Math.min(1, a / h[2]) * (h[3] ? Math.max(0, 1 - a / h[3]) : 1); }
    return Math.min(MOST, 38 * Math.pow(n, 0.42) * (1 + 1.1 * (1 - Math.exp(-y / 40))) * G.clamp(k, 0.6, 1.5));
  }
  /* Once a day: every day of the calendar since the last time is gone through one by one, so that it comes out the same however fast the time went. */
  L.daily = function () {
    var S = G.S, to = today(), n = heads();
    S.towns.forEach(function (t) {
      var have = n[t.id] || 0, help = helps(t), born = dayOf(t.founded || 0), d, v;
      hueOf(t);
      if (!t.claim) t.claim = [to, Math.round(1e6 * Math.max(t === S.towns[0] ? FIRST * 2 : FIRST, wish(have, born, help, to) * (1 - Math.exp(-(to - born) / YEAR / LAG))))];
      for (d = t.claim[0], v = t.claim[1]; d < to; d++) v += Math.round((1e6 * wish(have, born, help, d + 1) - v) * STEP);
      t.claim[0] = to; t.claim[1] = v;
    });
    dirty = true;
  };
  L.reach = function (t) { if (!t.claim) L.daily(); return t.claim[1] / 1e6; };
  /* A color of its own that no other town has, as long as there are enough of them. Its flag has the same (js/49-realms.js). */
  function hueOf(t) {
    var S = G.S, INK = G.REALM_INK, k = -1, i, used;
    if (t.hue >= 0 || !INK) return t.hue || 0;
    if (t.flag) INK.forEach(function (c, i) { if (c[1] === t.flag.inks[0]) k = i; });
    if (k < 0) {
      used = S.towns.map(function (o) { return o !== t && o.hue >= 0 ? o.hue : -1; }).concat((S.realms || NONE).map(function (r) { return r.ended === undefined ? r.color : -1; }));
      if (S.towns.length > 6 && G.inkFor) return (t.hue = G.inkFor((t.cx || 0) * P.CW + t.camp.x, (t.cy || 0) * P.CH + t.camp.y, t.id, function (o) { return o === t; }));          // none that looks like the one next to it
      k = Math.floor(G.hash(t.id, 1, 7) * 10); for (i = 0; i < 10 && used.indexOf(k) >= 0; i++) k = (k + 3) % 10;
    }
    return (t.hue = k);
  }

  /* ================================================================ the country: how hard it is to cross, on squares of 8 x 8 tiles
     A square is one number: its kind of ground, and on which side of the next river it lies (16 or 32), and 128 to say that somebody has looked. */
  var EASE = [1, 1, 1.45, 1.8, 2.3, 4.5, 6, 6, 1, 1, 3.2, 1.6, 2], SEA = 64, pages = new Map();
  function square(ci, cj) { var key = (cj >> 5) * 128 + (ci >> 5), p = pages.get(key), i = (cj & 31) << 5 | ci & 31; if (!p) pages.set(key, p = new Uint8Array(1024)); return p[i] || (p[i] = survey(ci, cj)); }
  L.ground = function (ci, cj) { return cj < 0 || cj >= NY ? T.ICE : square(mod(ci, NX), cj) & (SEA | 15); };          // the kind of ground there, and 64 more if it is the sea
  function mod(a, n) { return ((a % n) + n) % n; }
  function survey(ci, cj) {
    var x = (ci + 0.5) * CELL, y = P.TOP + (cj + 0.5) * CELL, hx = x > P.W / 2 ? x - P.W : x, i, k, wet = 0, rock = 0, dry = 0;
    if (hx > -40 && hx < P.CW + 40 && y > -40 && y < P.CH + 40) {              // the garden has a map of its own
      for (i = 0; i < 4; i++) { k = P.tile(x + (i & 1 ? 2 : -2), y + (i & 2 ? 2 : -2)); if (k === T.SHALLOW || k === T.DEEP) wet++; else if (k === T.CLIFF) rock++; else dry = k; }
      return wet > 2 ? 128 | SEA | T.DEEP : 128 | (rock > 1 ? T.CLIFF : dry);
    }
    k = G.landAt(x, y, CELL); if (k === T.SHALLOW || k === T.DEEP) return 128 | SEA | k;
    return 128 | k | (k === T.CLIFF || k === T.ICE ? 0 : P.bank(x, y) > 0 ? 16 : 32);
  }
  /* How much it takes to get from the town to every square around it. The nearest square goes first, then its neighbors: like water that runs over the country, slower where it is steep. */
  function levelOf(far) { return Math.max(0, Math.ceil(Math.log((far + 56) / 60) / Math.log(1.35))); }          // in few steps, so that the same town always has the same field
  function wayOf(q) { return q.done && !q.shut ? Math.floor(10 * Math.min(10, Math.max(0, G.since(q.done)))) : 0; }          // a new way through the rock is used more from year to year
  function keyOf(t, far) {
    var x = (t.cx || 0) * P.CW + t.camp.x, y = (t.cy || 0) * P.CH + t.camp.y, k = [levelOf(far), x, y];
    (G.S.passes || NONE).forEach(function (q) { var w = wayOf(q); if (w && P.dist(x, y, q.ends[0][0], q.ends[0][1]) < 60 * Math.pow(1.35, k[0]) + 60) k.push(q.id + ':' + w); }); return k.join();
  }
  function begin(t, key, far) {
    var most = 60 * Math.pow(1.35, levelOf(far)), half = Math.ceil(most / CELL) + 2, n = half * 2 + 1, N = n * n, x = P.wrap((t.cx || 0) * P.CW + t.camp.x + 0.5), y = (t.cy || 0) * P.CH + t.camp.y + 0.5;
    var f = { key: key, most: most, n: n, ci: Math.floor(x / CELL) - half, cj: Math.floor((y - P.TOP) / CELL) - half, x: x, y: y, c: new Float32Array(N).fill(BIG), k: new Uint8Array(N), ok: new Uint8Array(N), heap: new Int32Array(N + 1), pos: new Int32Array(N), size: 0, ways: null, ready: false }, a, b, d, i;
    f.x0 = f.ci * CELL; f.y0 = P.TOP + f.cj * CELL;
    (G.S.passes || NONE).forEach(function (q) {
      var w = wayOf(q); if (w) q.tiles.forEach(function (c) { var u = Math.floor(P.dx(P.wrap(f.x0), c[0]) / CELL), v = Math.floor((c[1] - f.y0) / CELL); if (u < 0 || v < 0 || u >= n || v >= n) return; if (!f.ways) f.ways = new Map(); f.ways.set(v * n + u, Math.max(w, f.ways.get(v * n + u) || 0)); });
    });
    for (b = -1; b <= 1; b++) for (a = -1; a <= 1; a++) {                      // around the camp the way is straight
      i = (half + b) * n + half + a; d = Math.sqrt(Math.pow(f.x0 + (half + a + 0.5) * CELL - x, 2) + Math.pow(f.y0 + (half + b + 0.5) * CELL - y, 2)); f.c[i] = d * Math.min(1.5, cost(f, i)); push(f, i);
    }
    return f;
  }
  function cost(f, i) {
    var k = f.k[i], j, c, w;
    if (!k) { j = f.cj + (i / f.n | 0); if (j < 0 || j >= NY) return 40; c = f.ci + i % f.n; c = c < 0 ? c + NX : c >= NX ? c - NX : c; k = f.k[i] = square(c, j); }
    w = EASE[k & 15] * (0.8 + 0.42 * P.soft((f.ci + i % f.n) / 7.3, (f.cj + (i / f.n | 0)) / 7.3, 3.7, 991));                // no meadow is as easy as the next one
    if (f.ways && f.ways.has(i)) w = Math.min(w, 1) + (w - Math.min(w, 1)) * (1 - f.ways.get(i) / 100);
    return w;
  }
  function push(f, i) { var h = f.heap, pos = f.pos, c = f.c, p = pos[i] || (pos[i] = ++f.size), q, v = c[i]; while (p > 1 && c[h[q = p >> 1]] > v) { h[p] = h[q]; pos[h[p]] = p; p = q; } h[p] = i; pos[i] = p; }
  function pop(f) {
    var h = f.heap, pos = f.pos, c = f.c, first = h[1], last = h[f.size--], p = 1, q, v = c[last];
    if (f.size) { while ((q = p * 2) <= f.size) { if (q < f.size && c[h[q + 1]] < c[h[q]]) q++; if (c[h[q]] >= v) break; h[p] = h[q]; pos[h[p]] = p; p = q; } h[p] = last; pos[last] = p; }
    return first;
  }
  function over(f, i, j) { return f.ok[j] ? f.c[j] + ((f.k[i] & 48) + (f.k[j] & 48) === 48 && !(f.ways && f.ways.has(i)) ? RIVER : 0) : BIG; }          // 16 on the one side and 32 on the other: a river runs between them
  function flow(f, until) {                                                  // true when it is done
    var n = f.n, i, j, k, x, s, a, b, v, at = 0, AWAY = [1, -1, n, -n];
    while (f.size) {
      if ((++at & 15) === 0 && until !== Infinity && performance.now() > until) return false;
      i = pop(f); if (f.c[i] > f.most) break; f.ok[i] = 1; x = i % n;
      if (x < 1 || x > n - 2 || i < n || i >= n * n - n) continue;
      for (k = 0; k < 4; k++) {
        j = i + AWAY[k]; if (f.ok[j]) continue; x = j % n; s = cost(f, j) * CELL;
        a = Math.min(x ? over(f, j, j - 1) : BIG, x < n - 1 ? over(f, j, j + 1) : BIG); b = Math.min(j >= n ? over(f, j, j - n) : BIG, j < n * n - n ? over(f, j, j + n) : BIG);
        v = Math.abs(a - b) < s ? (a + b + Math.sqrt(2 * s * s - (a - b) * (a - b))) / 2 : Math.min(a, b) + s; if (v < f.c[j]) { f.c[j] = v; push(f, j); }
      }
    }
    f.ready = true; f.heap = f.pos = f.ok = null; return true;
  }

  /* ================================================================ all of them together: a map */
  var fields = {}, dirty = true, job = null, was = null, versions = 0, sign = '';
  function restart() { was = G.S; fields = {}; pages.clear(); job = null; L.map = null; sign = ''; dirty = true; }
  function tieOf(a, b) { return (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)] || null; }
  /* How wide the strip is that both say is theirs, as a part of the way there: only between towns that are not on speaking terms, and it does not come overnight. */
  var ABOUT = { wood: 0.09, fish: 0.09, ore: 0.13, seam: 0.13, belong: 0.16, free: 0.16, cause: 0.1 };
  function strip(q) { var w = 0; if (!q) return 0; if (q.row) w = (ABOUT[q.row.id] || (q.closed ? 0.07 : 0)) * G.clamp(0.35 + G.since(q.row.since) / 2, 0.35, 1); if (q.war) w = Math.max(w, 0.1 + 0.07 * G.clamp(G.since(q.war.since), 0, 1)); if (q.line && q.line.st === 'claimed') w = Math.max(w, 0.1 * G.clamp(0.35 + G.since(q.line.since) / 2, 0.35, 1)); return w; }
  /* Everything but the reach that a map depends on. */
  function signature() {
    var S = G.S, l = [];
    S.towns.forEach(function (t) { var r = G.realmOf ? G.realmOf(t) : null; l.push(t.id, t.name, r ? r.id + r.name + r.color + r.seat : t.hue, t.under ? t.under.to : ''); });
    for (var k in S.ties) if (S.ties[k].war || S.ties[k].row || (S.ties[k].line && S.ties[k].line.st === 'claimed')) l.push(k, S.ties[k].war ? 'w' : '', Math.round(strip(S.ties[k]) * 100));
    (S.blocs || NONE).forEach(function (b) { if (b.ended === undefined) l.push(b.id, b.name, b.towns.join('.')); });
    return l.join('|');
  }
  L.work = function (ms, loose) {
    var S = G.S, until, moved = 0, s, q; if (!S || !S.towns || !S.towns.length || !P.home.map) return null;
    if (was !== S) restart();
    if (!job) {
      if (!dirty) return L.map; dirty = false; if (S.towns.some(function (t) { return !t.claim || !(t.hue >= 0); })) { L.daily(); dirty = false; }
      s = signature(); if (L.map && s === sign) { S.towns.forEach(function (t) { var o = L.map.of[t.id]; moved = Math.max(moved, Math.abs(L.reach(t) - (o ? o.far : 0))); }); if (moved <= (loose || 0)) { if (moved) dirty = true; return L.map; } }
      job = { sign: s, list: S.towns.map(function (t) { var far = L.reach(t); return { t: t, far: far, key: far >= 5 ? keyOf(t, far) : '' }; }).filter(function (o) { return o.key; }), i: 0 };
    }
    until = ms === Infinity ? Infinity : performance.now() + ms;
    for (; job.i < job.list.length; job.i++) {
      q = job.list[job.i]; if (!fields[q.t.id] || fields[q.t.id].key !== q.key) { if (!q.f) q.f = begin(q.t, q.key, q.far); if (!flow(q.f, until)) return L.map; fields[q.t.id] = q.f; }
    }
    if (!job.map) { job.map = draw(job.list); job.map.made = boxes(job.map); job.box = job.row = 0; }
    for (q = job.map; job.box < q.made.length; job.box++, job.row = 0) for (s = q.made[job.box]; job.row < s.h; job.row += 8) {
      if (until !== Infinity && performance.now() > until) return L.map; strips(q, s, job.row, Math.min(8, s.h - job.row));
    }
    sign = job.sign; job = null; return (L.map = q);
  };
  L.busy = function () { return !!job; };                                    // is there something left to do for the next slice?
  L.now = function () { if (was !== G.S) restart(); dirty = true; job = null; return L.work(Infinity, 0); };
  L.at = function (x, y) { var q = L.map && was === G.S ? L.map : L.now(); return q ? q.at(x, y) : null; };
  ['realm', 'bloc', 'war', 'row', 'town', 'townover', 'pact', 'pass'].forEach(function (k) { G.on(k, function () { dirty = true; }); });
  G.on('loaded', function () { was = null; }); G.on('day', function () { L.daily(); });

  function draw(list) {
    var S = G.S, q = { v: ++versions, S: S, of: {}, towns: [], lands: [], blocs: [] }, by = {}, n, i, j, a, b, w;
    list.forEach(function (o) {
      var t = o.t, r = G.realmOf ? G.realmOf(t) : null, key = r ? 'realm' + r.id : 'town' + t.id, l = by[key], f = fields[t.id];
      if (!l) { l = by[key] = { i: q.lands.length, key: key, realm: r, town: r ? G.byId(S.towns, r.seat) || t : t, name: r ? r.name : t.name, color: r ? r.color : hueOf(t), quiet: !r, towns: [], since: r ? r.since : t.founded }; q.lands.push(l); }
      l.towns.push(q.towns.length); q.of[t.id] = { t: t, id: t.id, i: q.towns.length, x: f.x, y: f.y, far: o.far, f: f, land: l.i }; q.towns.push(q.of[t.id]);
    });
    n = q.towns.length; q.row = new Float32Array(n * n); q.atWar = new Uint8Array(q.lands.length * q.lands.length); q.foes = new Uint8Array(n * n); q.under = new Int8Array(n).fill(-1);
    for (i = 0; i < n; i++) {
      a = q.towns[i]; w = a.t.under && q.of[a.t.under.to]; if (w && w.land !== a.land) q.under[i] = w.i;
      for (j = 0; j < n; j++) if (i !== j) { b = q.towns[j]; w = tieOf(a.t, b.t); if (!w) continue; if (a.land !== b.land) q.row[i * n + j] = strip(w); if (w.war) { q.foes[i * n + j] = 1; if (a.land !== b.land) q.atWar[a.land * q.lands.length + b.land] = 1; } }
    }
    (S.blocs || NONE).forEach(function (b) { if (b.ended !== undefined) return; var has = q.lands.map(function (l) { return l.towns.some(function (i) { return b.towns.indexOf(q.towns[i].id) >= 0; }) ? 1 : 0; }); if (has.some(Boolean)) q.blocs.push({ b: b, has: has }); });
    q.war = function (a, b) { return q.atWar[a * q.lands.length + b] === 1; }; q.fill = fill; q.at = at; q.grids = grids; q.list = sizes; return q;
  }

  /* ================================================================ whose is it?
     For a picture of w x h places, r tiles apart, whose upper left corner lies at x0, y0 on the planet:
     own: the town it belongs to, as its index in map.towns + 1, or 0      two: another town that claims it, too      sure: how many tiles of walking it is to the next border of the land (less than 0: beyond the last one)
     sea: 1 where the open sea lies, or, in a finer picture, where one of the squares around has it: water there is not a river. Up close the banks are looked at one by one, so that a border along a river runs in the middle of the water. */
  var space = 0, buf = [], near = [];
  function fill(x0, y0, r, w, h, own, two, sure, sea) {
    var q = this, N = w * h, n = 0, i, j, k, a, f, dx, dy, i0, i1, j0, j1, gx, gy, u, v, c, o, p, m = q.towns.length, inv, d, ex, ey, b1, b2, bo, s1, vk, l, fine = r <= 2, beside = r < CELL ? 0.5 : 0, cc, R;
    if (N > space) { space = N; buf = []; } while (buf.length < m) buf.push(new Float32Array(space));
    near.length = 0; own.fill(0, 0, N); two.fill(0, 0, N); sure.fill(-BIG, 0, N); if (sea) sea.fill(0, 0, N);
    for (k = 0; k < m; k++) {                                                 // the towns that reach this far
      a = q.towns[k]; f = a.f; dx = P.dx(P.wrap(f.x0), P.wrap(x0 + w * r / 2)) - w * r / 2; dy = y0 - f.y0; d = a.far + 3 * CELL; ex = f.x - f.x0; ey = f.y - f.y0;
      if (dx > ex + d || dx + w * r < ex - d || dy > ey + d || dy + h * r < ey - d) continue;
      i0 = Math.max(0, Math.ceil((CELL / 2 - dx) / r - 0.5)); i1 = Math.min(w - 1, Math.floor(((f.n - 0.5) * CELL - dx) / r - 0.501)); j0 = Math.max(0, Math.ceil((CELL / 2 - dy) / r - 0.5)); j1 = Math.min(h - 1, Math.floor(((f.n - 0.5) * CELL - dy) / r - 0.501));
      o = buf[near.length]; o.fill(BIG, 0, N); near.push({ k: k, a: a, f: f, dx: dx, dy: dy }); inv = 1 / a.far; cc = f.c; n = f.n; ex -= dx; ey -= dy;
      for (j = j0; j <= j1; j++) {
        gy = (dy + (j + 0.5) * r) / CELL - 0.5; v = Math.floor(gy); gy -= v; v *= n;
        for (i = i0; i <= i1; i++) {
          gx = (dx + (i + 0.5) * r) / CELL - 0.5; u = Math.floor(gx); gx -= u; p = v + u; c = (cc[p] * (1 - gx) + cc[p + 1] * gx) * (1 - gy) + (cc[p + n] * (1 - gx) + cc[p + n + 1] * gx) * gy;
          if (c < 24) { d = Math.sqrt(((i + 0.5) * r - ex) * ((i + 0.5) * r - ex) + ((j + 0.5) * r - ey) * ((j + 0.5) * r - ey)); if (d < c || d < 6) c = d; }          // the place it stands on is a point, not a square
          o[j * w + i] = c * inv;
        }
      }
    }
    m = near.length; if (!m) return q; if (fine) shore(x0, y0, r, w, h);
    for (p = 0; p < N; p++) {
      judge(p); if (b1 > 2) continue;
      if (fine && Math.min(Math.abs(1 - b1), b2 - b1) * near[s1].a.far < RIVER * 1.6 && banks(q, p, p % w, p / w | 0, x0, y0, r)) judge(p);
      if (sea) { l = near[s1]; k = l.f; gx = Math.floor((l.dx + (p % w + 0.5) * r) / CELL - beside); gy = Math.floor((l.dy + ((p / w | 0) + 0.5) * r) / CELL - beside); if (gx >= 0 && gy >= 0 && gx < k.n - 1 && gy < k.n - 1) { gy = gy * k.n + gx; sea[p] = (beside ? k.k[gy] | k.k[gy + 1] | k.k[gy + k.n] | k.k[gy + k.n + 1] : k.k[gy]) & SEA ? 1 : 0; } }
      if (b1 >= 1) { sure[p] = (1 - b1) * near[s1].a.far; continue; }
      a = near[s1].a; own[p] = a.i + 1; R = Math.min(1, bo) - b1; sure[p] = R * a.far;
      d = q.under[a.i]; if (d >= 0) { two[p] = d + 1; continue; }
      if (m > 1 && bo < 1) for (k = 0, vk = 9; k < m; k++) if (k !== s1 && buf[k][p] < 1 && buf[k][p] - b1 < q.row[a.i * q.towns.length + near[k].k] && buf[k][p] < vk) { vk = buf[k][p]; two[p] = near[k].k + 1; }
    }
    return q;
    function judge(p) {                                                     // b1: the one that gets here most easily, s1; b2: the next town, bo: the next town of another land
      var k, v, l; b1 = b2 = bo = 9; s1 = 0; for (k = 0; k < m; k++) if ((v = buf[k][p]) < b1) { b1 = v; s1 = k; }
      if (m > 1) for (l = near[s1].a.land, k = 0; k < m; k++) if (k !== s1) { v = buf[k][p]; if (v < b2) b2 = v; if (v < bo && near[k].a.land !== l) bo = v; }
    }
  }
  /* On which side of the river? Asked at a few points only, two tiles apart or more, and drawn straight in between. */
  var bank = { x0: 0, y0: 0, gap: 2, n: 0, v: new Float32Array(0) };
  function shore(x0, y0, r, w, h) { var g = Math.max(2, r * 2), n; bank.gap = g; bank.x0 = Math.floor(x0 / g) * g; bank.y0 = Math.floor(y0 / g) * g; bank.n = Math.ceil(w * r / g) + 3; n = bank.n * (Math.ceil(h * r / g) + 3); if (bank.v.length < n) bank.v = new Float32Array(n); bank.v.fill(9, 0, n); }
  function bankOf(i, j) { var k = j * bank.n + i, v = bank.v[k]; return v < 9 ? v : (bank.v[k] = P.bank(bank.x0 + i * bank.gap, bank.y0 + j * bank.gap)); }
  function bankAt(x, y) { var u = (x - bank.x0) / bank.gap, v = (y - bank.y0) / bank.gap, i = Math.floor(u), j = Math.floor(v); u -= i; v -= j; return (bankOf(i, j) * (1 - u) + bankOf(i + 1, j) * u) * (1 - v) + (bankOf(i, j + 1) * (1 - u) + bankOf(i + 1, j + 1) * u) * v; }
  /* Between two squares with a river in between, only the ones on this side of the water count. */
  function banks(q, p, i, j, x0, y0, r) {
    var k, l, f, gx, gy, u, v, n, o, a, b, c, d, side = 0, w, s, any = false;
    for (k = 0; k < near.length; k++) {
      if (buf[k][p] > 3) continue; l = near[k]; f = l.f; n = f.n; gx = (l.dx + (i + 0.5) * r) / CELL - 0.5; gy = (l.dy + (j + 0.5) * r) / CELL - 0.5; u = Math.floor(gx); v = Math.floor(gy); if (u < 0 || v < 0 || u > n - 2 || v > n - 2) continue; o = v * n + u; gx -= u; gy -= v;
      a = f.k[o] & 48; b = f.k[o + 1] & 48; c = f.k[o + n] & 48; d = f.k[o + n + 1] & 48; if (a === b && b === c && c === d || !a || !b || !c || !d) continue;
      if (!side) side = bankAt(x0 + (i + 0.5) * r, y0 + (j + 0.5) * r) > 0 ? 16 : 32;
      w = s = 0; if (a === side) { w += (1 - gx) * (1 - gy); s += f.c[o] * (1 - gx) * (1 - gy); } if (b === side) { w += gx * (1 - gy); s += f.c[o + 1] * gx * (1 - gy); }
      if (c === side) { w += (1 - gx) * gy; s += f.c[o + n] * (1 - gx) * gy; } if (d === side) { w += gx * gy; s += f.c[o + n + 1] * gx * gy; }
      if (w > 0.04) { buf[k][p] = s / w / l.a.far; any = true; }
    }
    return any;
  }
  var one = { own: new Uint8Array(1), two: new Uint8Array(1), sure: new Float32Array(1), sea: new Uint8Array(1) };
  function at(x, y) {
    var q = this, a; q.fill(x - 0.005, y - 0.005, 0.01, 1, 1, one.own, one.two, one.sure, one.sea); if (!one.own[0]) return null;
    if (one.sea[0]) { a = P.tile(x, y); if (a === T.SHALLOW || a === T.DEEP) return null; }          // nobody owns the sea
    a = q.towns[one.own[0] - 1]; return { land: q.lands[a.land], town: a.t, also: one.two[0] ? q.towns[one.two[0] - 1].t : null, sure: one.sure[0] };
  }

  /* On squares of 8 x 8 tiles, for whoever wants to know how large a land is, or where its middle lies: one grid for every group of towns that could meet.
     {x0, y0, w, h, own, two, sure, sea} */
  function grids() { return this.made; }
  function strips(q, o, j, h) { var a = j * o.w, b = a + h * o.w; q.fill(o.x0, o.y0 + j * CELL, CELL, o.w, h, o.own.subarray(a, b), o.two.subarray(a, b), o.sure.subarray(a, b), o.sea.subarray(a, b)); }
  function boxes(q) {
    var left = q.towns.slice(), out = [];
    while (left.length) {
      var g = [left.shift()], i, j, a, b, r, x0 = 0, x1 = 0, y0, y1, o, base = g[0];
      for (i = 0; i < g.length; i++) for (j = left.length - 1; j >= 0; j--) { a = g[i]; b = left[j]; r = a.far + b.far + 6 * CELL; if (Math.abs(P.dx(a.x, b.x)) < r && Math.abs(a.y - b.y) < r) g.push(left.splice(j, 1)[0]); }
      y0 = 1e9; y1 = -1e9; g.forEach(function (a) { var x = P.dx(base.x, a.x), r = a.far + 2 * CELL; x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, a.y - r); y1 = Math.max(y1, a.y + r); });
      o = { x0: Math.floor((base.x + x0) / CELL) * CELL, y0: Math.max(P.TOP, P.TOP + Math.floor((y0 - P.TOP) / CELL) * CELL) }; o.w = Math.min(NX, Math.ceil((base.x + x1 - o.x0) / CELL)); o.h = Math.min(NY - (o.y0 - P.TOP) / CELL, Math.ceil((y1 - o.y0) / CELL));
      o.own = new Uint8Array(o.w * o.h); o.two = new Uint8Array(o.w * o.h); o.sure = new Float32Array(o.w * o.h); o.sea = new Uint8Array(o.w * o.h); out.push(o);
    }
    return out;
  }
  /* Every land: {land, towns: [towns], people, size: squares of dry land}. */
  function sizes() {
    var q = this, n = heads(), size = new Int32Array(q.towns.length);
    q.grids().forEach(function (g) { for (var i = 0; i < g.own.length; i++) if (g.own[i] && !g.sea[i]) size[g.own[i] - 1]++; }); q.size = size;
    return q.lands.map(function (l) { return { land: l, towns: l.towns.map(function (i) { return q.towns[i].t; }), people: l.towns.reduce(function (s, i) { return s + (n[q.towns[i].id] || 0); }, 0), size: l.towns.reduce(function (s, i) { return s + size[i]; }, 0) }; });
  }
})();
