/* Garden of Two — when the earth moves. Faults run under the land, a few mountains are not finished yet, rivers remember where they used to run, and on the open plains the
   wind now and then puts down a foot. Where a town stands decides what can happen to it, and most places are quiet most of the time.

   It goes the same way every time. First there are signs, and some people see them and others laugh. Then it happens, and is over within hours (a drought or a mountain takes
   longer). Then they look for each other, dig, carry, mend and share, and give it a name. A town that has been through the same thing three times stops building the way it did.

   S.woes    what is over, the last sixty: {id, k, town: id | null, x, y: on the planet, from, until: ticks, force: 1..5, name, hurt: people, dead: [names], lost: houses that were damaged, peak}
   S.woe     what is going on now: the same, and st: 'signs' | 'on' | 'after', at: the tick when it strikes, dur: how many ticks that takes, plan: [[tick, what, ...]]: everything it
             will do, made up its mind about in the moment it strikes. So it takes the same course after a world has been saved and opened again.
   S.peaks   the volcanoes: {id, name: given by whoever sees it first, x, y, last, next: on the calendar, flows: [{t, force}]}         S.calm: switched off
   S.woeRng  dice of its own. With the switch off, a world goes on exactly as if this file did not exist.
   town.earth  what is left of it in a town: {ash: {n, t}, scars: [{k, t, ...}] in the ground, met: {shake, water, wind, fire: how often}, ways: {thick, stilts, bell, watch, keep}, days: [{name, day, ...}], rich}
   b.hurt    how badly a house is damaged (js/49-war.js), b.hurtBy: by what

   How it is told is in js/23-disaster-words.js, what one sees in js/74-disaster-view.js. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, T = G.T, P = G.P, TAU = Math.PI * 2;
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function build(id) { return G.byId(G.S.builds, id); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function folkOf(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at; }); }
  function near(a, b, v) { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function years(tick) { return G.since(tick); }
  function campOf(t) { return { x: P.wrap((t.cx || 0) * P.CW + t.camp.x), y: (t.cy || 0) * P.CH + t.camp.y }; }
  function earth(t) { return t.earth || (t.earth = { scars: [], met: {}, ways: {}, days: [] }); }
  function ways(t) { return (t.earth && t.earth.ways) || {}; }

  /* Everything in here throws its own dice, which are kept in the world beside the others. */
  var rolling = false;
  function dice(fn) {
    var S = G.S, was = S.rng, r; if (rolling) return fn();
    rolling = true; S.rng = S.woeRng === undefined ? (S.seed ^ 0x2c1b3c6d) | 0 : S.woeRng;
    try { r = fn(); } finally { S.woeRng = S.rng; S.rng = was; rolling = false; }
    return r;
  }

  /* ================================================================ under the ground
     The faults are where a slow noise on the ball crosses its middle, so they are closed lines around large plates. One of them is bent to run not too far from the garden. */
  var ground = null;
  function strain(x, y) {
    var lat = P.lat(y), lon = P.lon(x), c = Math.cos(lat), a = c * Math.cos(lon), b = c * Math.sin(lon), z = Math.sin(lat), f = 0.9, v = 0, k = 1, i, s = (G.S.seed & 0xffff) * 31 + 900;
    for (i = 0; i < 5; i++, f *= 2.1, k *= 0.46) v += (P.soft(a * f + 31.7, b * f + 8.3, z * f + 19.1, s + i) - 0.5) * k;
    return v;
  }
  function deep() {
    var r, a, d; if (ground && ground.S === G.S) return ground;
    r = G.seeded((G.S.seed & 0xffff) * 13 + 5); a = r() * TAU; d = 25 + 560 * Math.pow(r(), 0.85); ground = { S: G.S, x: 72 + Math.cos(a) * d, y: 40 + Math.sin(a) * d };
    ground.v = strain(P.wrap(ground.x), ground.y); return ground;
  }
  function pull(x, y) { return strain(x, y) - deep().v * near(5200, 900, P.dist(72, 40, x, y)); }
  /* How many tiles it is from a place on the planet to the nearest fault, more or less. */
  G._.faultAt = function (x, y) {
    var h = 24, v = pull(x, y), gx = (pull(P.wrap(x + h), y) - pull(P.wrap(x - h), y)) / (2 * h), gy = (pull(x, y + h) - pull(x, y - h)) / (2 * h);
    return Math.min(9999, Math.abs(v) / Math.max(1e-7, Math.sqrt(gx * gx + gy * gy)));
  };

  /* ---- mountains that are not finished ---- */
  function room(x, y) { return !G.S.towns.some(function (t) { var c = campOf(t); return P.dist(c.x, c.y, x, y) < 72; }); }
  function rocky(x, y, r) { for (var j = 0, n = 0, k; j < 8; j++) { k = G.landAt(P.wrap(x + Math.cos(j * 0.785) * r), y + Math.sin(j * 0.785) * r, 8); n += k === T.CLIFF ? 1 : k === T.GRAVEL ? 0.5 : k === T.DEEP || k === T.SHALLOW ? -1 : 0; } return n; }
  /* One in the mountains the river comes from, two more on the same continent, and the others wherever the planet is thin: in ranges, on islands, along coasts. From the seed, so
     that a world has the same ones for ever, also a world that was there before anybody thought of them. */
  function raise() {
    var S = G.S, r = G.seeded((S.seed & 0xffff) * 7 + 77), list = [], best = null, top = -1e9, i, a, d, x, y, k, s, year = G.cal() / DAY / YEAR, all = [], want = 120 + r() * 300;
    function add(x, y, from, spread) { list.push({ id: list.length + 1, name: null, x: Math.round(P.wrap(x)), y: Math.round(y), last: null, next: Math.round((year + from + r() * spread) * DAY * YEAR), flows: [] }); }
    for (i = 0; i < 600; i++) {
      a = r() * TAU; d = 92 + r() * 520; x = 72 + Math.cos(a) * d; y = 40 + Math.sin(a) * d; k = G.landAt(P.wrap(x), y, 8); if ((k !== T.CLIFF && (k !== T.GRAVEL || i < 300)) || !room(x, y)) continue;
      s = rocky(x, y, 11) * 0.45 - Math.abs(d - want) / 110 + r() * 0.8; if (s > top) { top = s; best = { x: x, y: y }; }
    }
    if (best) add(best.x, best.y, year < 10 ? 24 - year : 5, year < 10 ? 34 : 20);
    for (i = 0; i < 1500; i++) {                                               // evenly over the ball
      x = r() * P.W; y = P.TOP + (0.5 - Math.asin(r() * 1.9 - 0.95) / Math.PI) * P.H; k = G.landAt(x, y, 8); s = 0; if (k === T.DEEP || k === T.ICE || k === T.SHALLOW || !room(x, y)) continue;
      if (k === T.CLIFF) s = 0.6; else { for (a = 0, d = 0; a < 8; a++) if (P.sea(P.wrap(x + Math.cos(a * 0.785) * 150), y + Math.sin(a * 0.785) * 150)) d++; if (d < 4) continue; s = d * 0.06; }
      d = G._.faultAt(x, y); s += near(900, 100, d) * 0.8 + r() * 0.5; if (s > 0.8) all.push([s, x, y]);
    }
    all.sort(function (p, q) { return q[0] - p[0]; });
    function free(q, gap) { return list.every(function (o) { return P.dist(o.x, o.y, q[1], q[2]) > gap; }); }
    all.forEach(function (q) { d = P.dist(72, 40, q[1], q[2]); if (list.length < 3 && d > 700 && d < 3400 && free(q, 600)) add(q[1], q[2], 40, 280); });
    all.forEach(function (q) { if (list.length < 12 && free(q, 1500)) add(q[1], q[2], 5, 1100); });
    return list;
  }
  function peaks() { var S = G.S; if (!Array.isArray(S.peaks) || !S.peaks.length) S.peaks = raise(); return S.peaks; }
  G._.volcanoes = peaks;
  function peak(id) { return G.byId(peaks(), id); }
  function nearestPeak(x, y) { var best = null, bd = 1e9; peaks().forEach(function (q) { var d = P.dist(x, y, q.x, q.y); if (d < bd) { bd = d; best = q; } }); return best && { peak: best, d: bd }; }

  /* ================================================================ how a town lies
     Worked out when somebody asks, and again after a while, since towns grow toward the water. */
  var lies = new WeakMap(), rims = new WeakMap();
  G.on('loaded', function () { ground = null; lies = new WeakMap(); rims = new WeakMap(); });
  function at(m, x, y) { return x < 0 || y < 0 || x >= m.w || y >= m.h ? -1 : m.t[y * m.w + x]; }
  function wet(k) { return k === T.SHALLOW || k === T.DEEP; }
  /* The open sea of a town's land, and its other waters without the ponds: {salt, fresh}, a mark for every tile. Rivers are narrow and the sea is not. */
  function waters(t) {
    var m = t.map, n = m.w * m.h, q = rims.get(m), salt, fresh, sum, x, y, i, j, k, stack = [], seen, part, SX = [1, -1, 0, 0], SY = [0, 0, 1, -1];
    if (q) return q;
    salt = new Uint8Array(n); fresh = new Uint8Array(n); seen = new Uint8Array(n); sum = new Int32Array((m.w + 1) * (m.h + 1));
    for (y = 0; y < m.h; y++) for (x = 0; x < m.w; x++) sum[(y + 1) * (m.w + 1) + x + 1] = (wet(m.t[y * m.w + x]) ? 1 : 0) + sum[y * (m.w + 1) + x + 1] + sum[(y + 1) * (m.w + 1) + x] - sum[y * (m.w + 1) + x];
    function open(x, y) { var x0 = Math.max(0, x - 3), y0 = Math.max(0, y - 3), x1 = Math.min(m.w, x + 4), y1 = Math.min(m.h, y + 4), w = m.w + 1; return sum[y1 * w + x1] - sum[y0 * w + x1] - sum[y1 * w + x0] + sum[y0 * w + x0] > (x1 - x0) * (y1 - y0) * 0.72; }
    for (y = 0; y < m.h; y++) for (x = 0; x < m.w; x++) {
      if (x && y && x < m.w - 1 && y < m.h - 1) continue; k = y * m.w + x; if (m.t[k] !== T.DEEP || salt[k] || !open(x, y)) continue;
      if (P.sea(P.wrap((m.cx || 0) * P.CW + x + (x === 0 ? -9 : x === m.w - 1 ? 9 : 0)), (m.cy || 0) * P.CH + y + (y === 0 ? -9 : y === m.h - 1 ? 9 : 0))) { salt[k] = 1; stack.push(k); }
    }
    while (stack.length) { k = stack.pop(); x = k % m.w; y = (k - x) / m.w; for (i = 0; i < 4; i++) { j = (y + SY[i]) * m.w + x + SX[i]; if (wet(at(m, x + SX[i], y + SY[i])) && !salt[j] && open(x + SX[i], y + SY[i])) { salt[j] = 1; stack.push(j); } } }
    for (i = 0; i < 3; i++) { part = salt.slice(); for (k = 0; k < n; k++) if (part[k]) { x = k % m.w; y = (k - x) / m.w; for (j = 0; j < 4; j++) if (wet(at(m, x + SX[j], y + SY[j]))) salt[(y + SY[j]) * m.w + x + SX[j]] = 1; } }          // and the shallows along the shore
    for (k = 0; k < n; k++) {                                                  // a pond does not flood anybody
      if (seen[k] || salt[k] || !wet(m.t[k])) continue; seen[k] = 1; part = [k]; j = false;
      for (i = 0; i < part.length; i++) { x = part[i] % m.w; y = (part[i] - x) / m.w; if (!x || !y || x === m.w - 1 || y === m.h - 1) j = true; [0, 1, 2, 3].forEach(function (d) { var q = (y + SY[d]) * m.w + x + SX[d]; if (wet(at(m, x + SX[d], y + SY[d])) && !seen[q] && !salt[q]) { seen[q] = 1; part.push(q); } }); }
      if (part.length > (j ? 60 : 200)) part.forEach(function (q) { fresh[q] = 1; });
    }
    q = { salt: salt, fresh: fresh, rise: {} }; rims.set(m, q); return q;
  }
  /* How far every tile lies above the water, in tiles that the water has to come: below 0 in the water itself, 99 where it never gets. No two banks are equally high. */
  G.woeField = function (t, sea) {
    var q = waters(t), m = t.map, name = sea ? 'salt' : 'fresh', from = q[name], n = m.w * m.h, d, i, j, k, x, y, a, b, v, heap = [], shelf = [], c;
    if (q.rise[name]) return q.rise[name];
    d = q.rise[name] = new Float32Array(n).fill(99);
    function soft(x, y) { var u = x / 7, w = y / 7, p = Math.floor(u), s = Math.floor(w); u -= p; w -= s; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); p += (m.cx || 0) * 40; s += (m.cy || 0) * 40; return (G.hash(p, s, 61) * (1 - u) + G.hash(p + 1, s, 61) * u) * (1 - w) + (G.hash(p, s + 1, 61) * (1 - u) + G.hash(p + 1, s + 1, 61) * u) * w; }
    for (k = 0; k < n; k++) if (from[k]) { d[k] = 0; x = k % m.w; y = (k - x) / m.w; for (j = 0, c = 0; j < 4; j++) { v = at(m, x + [1, -1, 0, 0][j], y + [0, 0, 1, -1][j]); if (v >= 0 && !wet(v)) c = 1; } if (c) (shelf[0] = shelf[0] || []).push(k); }
    for (i = 0; i < 26 * 8 && i < 4000; i++) for (j = 0; shelf[i] && j < shelf[i].length; j++) {         // a shelf for every eighth of a tile
      k = shelf[i][j]; if (heap[k]) continue; heap[k] = 1; x = k % m.w; y = (k - x) / m.w;
      for (b = -1; b <= 1; b++) for (a = -1; a <= 1; a++) {
        v = at(m, x + a, y + b); if ((!a && !b) || v < 0 || v === T.CLIFF) continue; c = (y + b) * m.w + x + a; if (from[c]) continue;
        v = d[k] + (a && b ? 1.41 : 1) * (0.55 + soft(x + a, y + b) * 0.95 + (v === T.GRAVEL ? 0.5 : v === T.HEDGE ? 1.2 : v === T.SAND ? -0.15 : 0)); if (v < d[c] - 0.01) { d[c] = v; v = Math.min(3999, Math.round(v * 8)); (shelf[v] = shelf[v] || []).push(c); }
      }
    }
    for (i = 1, shelf = []; i < 9; i++) for (k = 0; k < n; k++) if (from[k] && d[k] === 0) { x = k % m.w; y = (k - x) / m.w; for (j = 0; j < 4; j++) { a = at(m, x + [1, -1, 0, 0][j], y + [0, 0, 1, -1][j]); c = (y + [0, 0, 1, -1][j]) * m.w + x + [1, -1, 0, 0][j]; if (a >= 0 && (i === 1 ? !from[c] : from[c] && d[c] === 1 - i)) { shelf.push(k); break; } } if (shelf.length && shelf[shelf.length - 1] === k) d[k] = -i; }
    for (k = 0; k < n; k++) if (from[k] && d[k] === 0) d[k] = -9;
    return d;
  };
  function realHouse(b, t) { return b.town === t.id && b.k !== 'site' && !b.doomed && !!G.item(b.k); }
  function housesOf(t) { return G.S.builds.filter(function (b) { return realHouse(b, t); }); }
  /* The lowest corner of a house. */
  function lowest(b, d, m) { var x, y, v = 99; for (y = b.y; y < b.y + (b.h || 1); y++) for (x = b.x; x < b.x + (b.w || 1); x++) if (x >= 0 && y >= 0 && x < m.w && y < m.h) v = Math.min(v, d[y * m.w + x]); return v; }
  function look(t) {
    var l = lies.get(t), m = t.map, c = t.camp, x, y, k, d, n, p, wide, i, j, homes, near1 = {}; if (l && G.S.tick - l.at < DAY * 30 && G.S.tick >= l.at) return l;
    l = { at: G.S.tick, river: 0, sea: 99, woods: 0, dry: 0, steep: 0, plain: 0, hills: 0, low: 0 }; p = campOf(t); lies.set(t, l);
    if (!m || !m.t) return l;
    l.lat = Math.abs(P.lat(p.y)) / (Math.PI / 2); l.fault = G._.faultAt(p.x, p.y); n = nearestPeak(p.x, p.y); l.peak = n ? n.peak.id : null; l.peakAt = n ? n.d : 9999;
    wide = waters(t); homes = housesOf(t);
    for (y = Math.max(0, c.y - 34); y < Math.min(m.h, c.y + 34); y++) for (x = Math.max(0, c.x - 40); x < Math.min(m.w, c.x + 40); x++) {
      k = m.t[y * m.w + x]; d = Math.sqrt((x - c.x) * (x - c.x) + (y - c.y) * (y - c.y)); i = y * m.w + x;
      if (wide.fresh[i] && d < 17) l.river++; if (wide.salt[i]) l.sea = Math.min(l.sea, d); if (k === T.WOODS || k === T.JUNGLE) { if (d < 32) l.woods++; } else if ((k === T.DRY || k === T.SAND) && d < 40) l.dry++;
    }
    homes.forEach(function (b) {                                               // is there steep rock right above the house?
      if (b.k === 'field') return; for (y = Math.max(0, c.y - 34, Math.floor(b.y) - 8); y < Math.min(m.h, c.y + 34, Math.ceil(b.y) + 9); y++) for (x = Math.max(0, c.x - 40, Math.floor(b.x) - 8); x < Math.min(m.w, c.x + 40, Math.ceil(b.x) + 9); x++)
        if (m.t[y * m.w + x] === T.CLIFF && Math.sqrt((x - c.x) * (x - c.x) + (y - c.y) * (y - c.y)) < 40 && Math.max(Math.abs(b.x - x), Math.abs(b.y - y)) < 8) { near1[b.id] = 1; return; }
    });
    if (homes.length) { d = G.woeField(t, false); homes.forEach(function (b) { if (lowest(b, d, m) < 6) l.low++; }); l.low /= homes.length; }
    for (y = -4; y <= 4; y++) for (x = -5; x <= 5; x++) { k = G.landAt(P.wrap(p.x + x * 26), p.y + y * 22, 8); if (k === T.GRASS || k === T.MEADOW || k === T.DRY || k === T.SAND || k === T.GARDEN) l.plain++; else if (k === T.CLIFF || k === T.GRAVEL) l.hills++; }
    l.plain /= 99; l.hills /= 99; l.steep = Object.keys(near1).length;
    if (l.sea < 60) { for (d = 0, l.deep = 9999, i = 0; i < 24; i++) { x = P.wrap(p.x + Math.cos(i * 0.785) * (90 + (i >> 3) * 190)); y = p.y + Math.sin(i * 0.785) * (90 + (i >> 3) * 190); if (P.sea(x, y)) l.deep = Math.min(l.deep, G._.faultAt(x, y) + 90 + (i >> 3) * 190); } }
    return l;
  }
  /* What look() needs of a town is a lot of work at once: how the water lies and how far the land stands above it. Whoever lives a day in pieces has that worked out before (js/50-sim.js). Nothing depends on it. */
  G._.soundings = function* (t) {
    var l = lies.get(t), m = t && t.map; if (!m || !m.t || G.S.calm || l && G.S.tick - l.at < DAY * 30 && G.S.tick >= l.at || folkOf(t).length < 5) return;
    if (!rims.get(m)) { waters(t); yield; } if (!rims.get(m).rise.fresh && housesOf(t).length) { G.woeField(t, false); yield; }
  };
  function climate(t) { return G.climateOf ? G.climateOf(t) : null; }

  /* ================================================================ what can happen to a town, 0 never to 1 as often as anywhere */
  var KINDS = ['quake', 'tremor', 'eruption', 'twister', 'flood', 'wave', 'storm', 'fire', 'drought', 'blizzard', 'slide'];
  function risks(t) {
    var l = look(t), c = climate(t), z = c && c.zone, o = {}, belt = near(0.1, 0.24, l.lat) * near(0.74, 0.56, l.lat);
    o.quake = o.tremor = near(210, 25, l.fault);
    o.eruption = near(640, 80, l.peakAt);
    o.twister = G.clamp((l.plain - 0.42) / 0.45, 0, 1) * belt * G.clamp(1 - l.hills * 1.6, 0, 1);
    o.flood = G.clamp(l.river / 130, 0, 1) * (0.35 + 0.65 * G.clamp(l.low * 3, 0, 1)); if (l.river < 12) o.flood = 0;
    o.wave = l.sea < 40 && l.deep !== undefined ? near(40, 9, l.sea) * near(1300, 250, l.deep) : 0;
    o.storm = Math.max(near(62, 14, l.sea) * 0.75, z === 'equator' ? 0.9 : near(0.24, 0.06, l.lat) * 0.85, 0.12 * l.plain);
    o.fire = G.clamp((l.woods - 90) / 620, 0, 1) * (0.55 + 0.45 * near(0.62, 0.3, l.lat)) + G.clamp(l.dry / 2600, 0, 0.35) * (l.woods > 60 ? 1 : 0); if (z === 'equator' || z === 'cold') o.fire *= 0.4;
    o.drought = near(0.08, 0.24, l.lat) * near(0.6, 0.36, l.lat) * (0.32 + G.clamp(l.dry / 1500, 0, 0.6)); if (z === 'equator') o.drought *= 0.5;
    o.blizzard = z === 'equator' || z === 'warm' ? 0 : z === 'cold' ? 1 : z === 'cool' ? 0.6 : near(0.4, 0.66, l.lat);
    o.slide = G.clamp(l.steep / 5, 0, 1) * 0.9 + (l.hills > 0.3 ? 0.1 : 0);
    return o;
  }
  /* [{k, n: 0..1, words}], the likeliest first. */
  G.riskOf = function (t) {
    var o = risks(t), out = []; KINDS.forEach(function (k) { if (o[k] > 0.07) out.push({ k: k, n: Math.round(Math.min(1, o[k]) * 100) / 100, words: G.WOE ? G.WOE.risk(k, o[k], t) : k }); });
    return out.sort(function (a, b) { return b.n - a.n; });
  };

  /* ================================================================ what things are made of, and what that is worth
     How readily each material gives way when it shakes, blows, floods, burns, or carries snow and ash. */
  var STUFF = {
    leaf: [0.05, 1, 0.8, 1, 0.9], reed: [0.15, 1, 0.8, 1, 1], stick: [0.25, 0.85, 0.6, 1, 0.8], fiber: [0.1, 0.9, 0.6, 1, 0.8], cord: [0.2, 0.7, 0.4, 0.9, 0.5], cloth: [0.1, 1, 0.4, 1, 0.8], hide: [0.1, 0.9, 0.4, 0.8, 0.6], log: [0.35, 0.35, 0.35, 0.8, 0.3], plank: [0.45, 0.5, 0.45, 0.9, 0.4],
    clay: [0.75, 0.35, 0.9, 0.12, 0.6], brick: [1, 0.2, 0.35, 0.1, 0.4], stone: [0.7, 0.1, 0.2, 0.05, 0.2], glass: [1, 0.7, 0.2, 0.25, 0.6], concrete: [0.3, 0.06, 0.15, 0.04, 0.12], steel: [0.2, 0.12, 0.2, 0.08, 0.1], iron: [0.3, 0.15, 0.3, 0.1, 0.1], pitch: [0.2, 0.3, 0.1, 1, 0.3], paper: [0.2, 1, 1, 1, 0.6]
  }, SIDE = { shake: 0, wind: 1, water: 2, fire: 3, weight: 4 }, PLAIN = [0.4, 0.4, 0.4, 0.4, 0.4];
  var TALL = { clock_tower: 1.4, windmill: 1.5, lighthouse: 1.3, star_tower: 1.4, watchtower: 1.4, wind_turbine: 1.5, tower_w: 1.4, tower_s: 1.4, balloon: 1.4, lean_to: 1.1 };
  var SPARED = { site: 1, stock: 1, campfire: 1, field: 1, lamp: 1, pole: 1, memorial: 1, leaf_bed: 1, story_circle: 1, painted_rock: 1, idol: 1, car: 1, water_channel: 1, standing_stones: 1, sapling: 1, flowerbed: 1, warnbell: 1, lookout: 1, rocket: 1 };
  var AFLOAT = { canoe: 1, sailboat: 1, ship: 1, harbor: 1, fish_trap: 1 };
  function frail(b, how, t) {
    var it = G.item(b.k), n = 0, v = 0, k, id; if (!it || SPARED[b.k] || (G.PART && G.PART[b.k] && G.PART[b.k].flat !== undefined) || /^pave_/.test(b.k)) return 0;
    if (AFLOAT[b.k]) return how === 'wind' ? 0.5 : how === 'fire' ? 0.3 : 0;
    for (k in it.uses) { id = G.either(k)[0]; n += it.uses[k]; v += it.uses[k] * (STUFF[id] || PLAIN)[SIDE[how]]; }
    v = n ? v / n : 0.4; if (how === 'shake' || how === 'wind') v *= TALL[b.k] || 1;
    if (ways(t).thick && how !== 'fire' && how !== 'water') v *= 0.55; if (how === 'water' && b.up) v *= 0.12;
    return v;
  }

  /* ================================================================ how it begins */
  /* How many of these a year a place sees that has as many of them as any, before the seasons are asked. */
  var RATE = { tremor: 0.62, quake: 1 / 21, twister: 1 / 7, flood: 1 / 15, wave: 1 / 60, storm: 1 / 13, fire: 1 / 17, drought: 1 / 21, blizzard: 1 / 11, slide: 1 / 27 };
  var WHEN = { twister: [1.7, 1.9, 0.4, 0], flood: [1.8, 0.5, 1.5, 0.2], storm: [0.8, 0.4, 1.7, 1.1], fire: [0.2, 3, 0.8, 0], drought: [0, 4, 0, 0], blizzard: [0, 0, 0, 4], slide: [1.6, 0.4, 1.4, 0.6] };
  /* At what time of the day, and how long before that one can see it coming. */
  var HOUR = { quake: [50, 465], tremor: [50, 465], eruption: [60, 440], twister: [175, 320], flood: [90, 200], wave: [110, 300], storm: [150, 330], fire: [110, 250], drought: [100, 200], blizzard: [100, 300], slide: [80, 420] };
  var LEAD = { tremor: [0, 0], quake: [150, 430], eruption: [900, 2300], twister: [90, 150], flood: [260, 460], wave: [80, 110], storm: [90, 140], fire: [50, 80], drought: [160, 300], blizzard: [100, 180], slide: [50, 110] };
  function gentle() { return Math.min(5, 1 + Math.floor(G.cal() / DAY / YEAR / 4.5)); }
  function busy(k) { return G.S.woe.some(function (w) { return w.k !== 'drought' || k === 'drought'; }); }
  function fighting(t) { var f = G.fightIn && G.fightIn(t); return !!(f && f.fight && !f.fight.over); }
  /* Something begins. o: {force, hit: a twister that does not pass by, soon: ticks, of: what caused it, cause} */
  function begin(k, t, o) {
    var S = G.S, c = t ? campOf(t) : { x: 0, y: 0 }, w, day, lead, h = HOUR[k]; o = o || {};
    w = { id: G.id(), k: k, town: t ? t.id : null, x: c.x, y: c.y, from: S.tick, until: null, force: o.force || 1, name: null, hurt: 0, dead: [], lost: 0, peak: o.peak || null, st: 'signs', at: 0, dur: 0, plan: [] };
    if (o.of) w.of = o.of; if (o.cause) w.cause = o.cause; if (o.hit !== undefined) w.hit = !!o.hit;
    lead = o.soon !== undefined ? o.soon : G.int(LEAD[k][0], LEAD[k][1]); w.at = S.tick + lead;
    if (o.soon === undefined) { day = Math.floor(w.at / DAY) * DAY; if (w.at > day + h[1]) day += DAY; if (w.at < day + h[0]) w.at = day + G.int(h[0], h[1]); }          // too late for today: tomorrow, then
    if (SHAPE[k]) SHAPE[k](w, t);
    S.woe.push(w); if (k !== 'tremor') S.woeAt = S.tick; if (w.force > 3) S.woeGreat = S.tick; if (t && k !== 'tremor') earth(t).at = S.tick;
    if (t) signs(w, t); G.emit('woe', { woe: w, what: 'signs' }); return w;
  }
  G._.callWoe = function (k, t, o) { return dice(function () { ready(); return begin(k, t, o); }); };          // for tests, and for whoever else wants to shake the world

  /* Animals know first. Some people see it, and others have an explanation. */
  function startle(t, share) {
    var l = t.animals || [], i, a; for (i = l.length - 1; i >= 0; i--) { a = l[i]; if (a.hx === undefined) continue; if (a.k === 'bird' && G.chance(share)) { inTown(t, function () { G.removeAnimal(a.id); }); continue; } if (a.k !== 'butterfly' && G.chance(share)) { a.st = 'flee'; a.run = 0; } }
  }
  function signs(w, t) {
    var l = folkOf(t).filter(function (p) { return G.age(p) >= 14 && !p.guest; }), wise, sure, W = G.WOE; if (w.k !== 'drought' && w.k !== 'tremor') startle(t, 0.75);
    if (!l.length || w.k === 'tremor') return;
    wise = l.slice().sort(function (a, b) { return b.trait.careful + G.age(b) / 160 - a.trait.careful - G.age(a) / 160 + (G.rnd() - 0.5) * 0.4; })[0]; sure = l.filter(function (p) { return p !== wise; }).sort(function (a, b) { return b.trait.playful - b.trait.careful - a.trait.playful + a.trait.careful + (G.rnd() - 0.5) * 0.4; })[0] || wise;
    w.saw = wise.id; w.laughed = sure.id; if (!W) return;
    if (w.force > 1 || w.k === 'eruption') W.tell(w, t, 'signs', { name: wise.name, other: sure.name, who: [wise.id, sure.id] });
    G.noteFeeling(wise, 'woe', W.icon(w.k), W.pick(W.SEES[w.k])); if (sure !== wise && !ways(t).bell) G.noteFeeling(sure, 'woe', 'ui_joy', W.pick(W.LAUGHS));
    if (w.k === 'flood' && w.cause === 'rain') sky('rain', w.at - G.S.tick + 200, t); if (w.k === 'fire' && G.S.sky.kind === 'rain') sky('clear', 400, t);
  }
  /* The weather that goes with it. Where every town has its own (js/21-climate.js), only that of this one. */
  function sky(kind, ticks, t) {
    var S = G.S, q = { kind: kind, until: S.tick + Math.round(ticks) }; if (t && t.sky) { t.sky = q; if (G.hereTown() === t) S.sky = q; G.emit('sky', Object.assign({ town: t }, q)); return; } S.sky = q; G.emit('sky', q);
  }

  /* ================================================================ how it goes
     Whatever has a shape (the way of a twister, how high the water comes) is worked out before it strikes. */
  var SHAPE = {}, PLAN = {};
  function add(w, tick, what, a, b, c) { var e = [Math.round(tick), what]; if (a !== undefined) e.push(a); if (b !== undefined) e.push(b); if (c !== undefined) e.push(c); w.plan.push(e); }
  function spared(t) { return ways(t).bell || ways(t).watch ? 0.45 : 1; }        // where somebody rings a bell in time

  /* Who comes to harm. Never the small, never too many, and never the last ones. */
  function harm(w, t, from, to, share, deadly, only) {
    var all = folkOf(t).filter(function (p) { var a = G.age(p); return a >= 15 && a < 78 && !p.sick && (!only || only.indexOf(p.id) >= 0); }), pop = folkOf(t).length, n, most, l, i, p;
    n = all.length * share * G.range(0.5, 1.5) * spared(t); n = Math.floor(n) + (G.chance(n % 1) ? 1 : 0); l = G.shuffle(all).slice(0, Math.min(n, Math.ceil(pop / 4)));
    l.forEach(function (p) { add(w, G.range(from, to), 'who', p.id); });
    most = Math.floor(pop / 12); if (G.S.people.length < 14) most = 0; if (!deadly || !most) return;
    for (i = 0, n = 0; i < most; i++) if (G.chance(deadly * spared(t) * (i ? 0.35 : 1))) n++; else break;
    l = all.filter(function (p) { return p.from !== 'garden' && !p.preg && G.age(p) >= 20; }).map(function (p) { var a = G.age(p); return [(a > 55 ? 1.1 : 0.4) + G.rnd() - (p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 8; }) ? 0.7 : 0), p]; }).sort(function (a, b) { return b[0] - a[0]; });
    for (i = 0; i < n && l[i]; i++) add(w, G.range(from + (to - from) * 0.4, to), 'die', l[i][1].id);
  }
  /* Damage to houses. s: how hard it hits each of them; when: at which tick. Gives how many it will be. */
  function batter(w, t, how, s, when, list) {
    var n = 0, falls = w.force > 3 && how !== 'weight' ? w.force - 3 : 0, beds = 0; (list || housesOf(t)).forEach(function (b) {
      var v = frail(b, how, t) * s(b) * (0.45 + G.rnd()) * 3.1, h = Math.min(3, Math.round(v)), it = G.item(b.k); if (h < 1 || !(v > 0)) return; n++;
      if (v > 2.4 && falls > 0 && b.w * b.h > 1 && !(it.beds && beds++ > 0) && G.chance(0.5)) { falls--; add(w, when(b), 'fall', b.id); } else add(w, when(b), 'house', b.id, h);
    });
    return n;
  }
  function crack(w, t, tick, n) {                                             // the ground itself
    var c = t.camp, i, j, a, x, y, pts; for (i = 0; i < n; i++) { a = G.rnd() * TAU; x = c.x + Math.cos(a) * G.range(3, 15); y = c.y + Math.sin(a) * G.range(3, 10); a = G.rnd() * TAU; pts = [r1(x), r1(y)]; for (j = G.int(4, 8); j > 0; j--) { a += G.range(-0.8, 0.8); x += Math.cos(a) * G.range(0.8, 1.5); y += Math.sin(a) * G.range(0.6, 1.1); pts.push(r1(x), r1(y)); } add(w, tick + G.rnd() * 40, 'scar', { k: 'crack', p: pts, n: 1 + w.force / 2 }); }
  }

  PLAN.tremor = function (w, t) {
    w.dur = G.int(26, 44); w.shakes = [[w.at, w.dur, 0.1 + w.force * 0.12]]; if (G.chance(0.7)) add(w, w.at + 12, 'pots', 1);
    if (w.force > 1) batter(w, t, 'shake', function () { return 0.13; }, function () { return w.at + G.range(8, w.dur); });
  };
  PLAN.quake = function (w, t) {
    var f = w.force, inside = {}, n = 0, l; w.dur = 66 + f * 13; w.shakes = [[w.at, w.dur, 0.3 + f * 0.14]]; w.rest = 760;
    folkOf(t).forEach(function (p) { if (p.in) (inside[p.in] = inside[p.in] || []).push(p); });
    batter(w, t, 'shake', function () { return f / 5; }, function () { return w.at + G.range(8, w.dur - 4); });
    w.plan.slice().forEach(function (e) {                                      // somebody was in there
      var hard = e[1] === 'fall' ? 0.75 : e[1] === 'house' && e[3] === 3 ? 0.3 : 0; if (!hard) return;
      (inside[e[2]] || []).forEach(function (p) { if (n < 1 + f / 2 && G.age(p) >= 5 && G.chance(hard * spared(t))) { n++; add(w, e[0] + 1, 'under', p.id, e[2]); } });
    });
    harm(w, t, w.at + 14, w.at + w.dur, [0, 0, 0.01, 0.035, 0.07, 0.11][f], [0, 0, 0, 0.05, 0.32, 0.62][f]);
    crack(w, t, w.at + 20, f - 1); for (l = 0; l < f - 1; l++) add(w, w.at + 20 + l * 9, 'pots', f - 1);
    for (l = G.int(1, 3); l > 0; l--) { n = w.at + w.dur + Math.round(G.range(120, 640)); w.shakes.push([n, 22, 0.16 + f * 0.04]); add(w, n, 'again'); }          // the ground is not done yet
    G.S.towns.forEach(function (o) { var c = campOf(o), d = P.dist(w.x, w.y, c.x, c.y); if (o !== t && d < 160 + f * 130) begin('tremor', o, { soon: 3 + Math.round(d / 60), force: d < 130 && f > 3 ? 2 : 1, of: w.id }); });
  };

  SHAPE.twister = function (w, t) {
    var a = G.range(-0.62, 0.62), dir = G.chance(0.82) ? 1 : -1, ux = Math.cos(a) * dir, uy = Math.sin(a), off, sway = 0, s, L = 33, x, y, len = 0; if (w.hit === undefined) w.hit = G.chance(0.34);
    off = w.hit ? G.range(-3.5, 3.5) : (G.chance(0.5) ? 1 : -1) * G.range(15, 27); w.path = [];
    for (s = -L; s <= L; s += 5.5) { sway = G.clamp(sway * 0.55 + G.range(-3.4, 3.4), -5, 5); x = t.camp.x + ux * s - uy * (off + sway); y = t.camp.y + uy * s + ux * (off + sway) * 0.86; if (w.path.length) len += Math.sqrt((x - w.path[w.path.length - 2]) * (x - w.path[w.path.length - 2]) + (y - w.path[w.path.length - 1]) * (y - w.path[w.path.length - 1])); w.path.push(r1(x), r1(y)); }
    w.dur = Math.round(len / 0.3); w.wide = 1 + w.force * 0.42;
  };
  /* Where the foot of the twister is: {x, y, r: how wide, k: 0..1 how much of it there is}, or null. */
  G.woeSpot = function (w, tick) {
    var u, i, n, p = w.path, k, a, b, c, d; if (!p || !w.dur) return null; u = (tick - w.at) / w.dur; if (u < 0 || u > 1) return null; n = p.length / 2 - 1; i = Math.min(n - 1, Math.floor(u * n)); k = u * n - i;
    function on(o) { a = p[Math.max(0, i - 1) * 2 + o]; b = p[i * 2 + o]; c = p[(i + 1) * 2 + o]; d = p[Math.min(n, i + 2) * 2 + o]; return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); }
    k = u * n - i; a = { x: on(0), y: on(1), r: w.wide, k: Math.min(1, u * 9, (1 - u) * 9) }; if (w.fade) a.k *= Math.max(0, 1 - (tick - w.fade) / 60); return a;
  };
  PLAN.twister = function (w, t) {
    var hits = {}, m = t.map, i, q, f = w.force; w.rest = 420;
    function pass(id, x, y, r) { var d = Math.sqrt((x - q.x) * (x - q.x) + (y - q.y) * (y - q.y)) - r; if (!hits[id] || d < hits[id][0]) hits[id] = [d, w.at + i]; }
    var houses = housesOf(t), trees = t.nodes.filter(function (n) { return !n.cut && (n.k === 'oak' || n.k === 'pine' || n.k === 'hazel' || n.k === 'appletree' || n.k === 'figtree'); });
    for (i = 0; i <= w.dur; i += 3) { q = G.woeSpot(w, w.at + i); houses.forEach(function (b) { pass('b' + b.id, b.x + b.w / 2, b.y + b.h / 2, Math.min(b.w, b.h) / 2); }); trees.forEach(function (n) { if (Math.abs(n.x - q.x) < 5 && Math.abs(n.y - q.y) < 5) pass('n' + n.id, n.x + 0.5, n.y + 0.5, 0); }); }
    batter(w, t, 'wind', function (b) { var d = hits['b' + b.id][0]; return d < w.wide ? 0.35 + f * 0.17 : d < w.wide + 1.2 ? 0.12 + f * 0.05 : 0; }, function (b) { return hits['b' + b.id][1]; });
    trees.forEach(function (n) { var h = hits['n' + n.id]; if (h && h[0] < w.wide * 0.8 && G.chance(0.35 + f * 0.12)) add(w, h[1], 'tree', n.id); });
    houses.forEach(function (b) { if (b.k === 'field' && hits['b' + b.id][0] < w.wide + 0.6) add(w, hits['b' + b.id][1], 'crop', b.id); });
    if (w.hit) { harm(w, t, w.at + w.dur * 0.3, w.at + w.dur * 0.7, [0, 0.005, 0.02, 0.04, 0.07, 0.09][f], [0, 0, 0, 0.03, 0.2, 0.4][f]); if (t.animals.some(function (a) { return a.k === 'hen'; })) { add(w, w.at + w.dur * 0.42, 'hen'); add(w, w.at + w.dur * 0.9, 'land'); } add(w, w.at + w.dur * 0.5, 'scar', { k: 'track', p: w.path, n: w.wide }); }
    if (m) sky('cloud', w.dur + 90, t);
  };

  SHAPE.flood = function (w) { var f = w.force; w.high = r1(1.5 + f * 1.32 + G.range(-0.4, 0.5)); w.rise = 150 + f * 14; w.stand = 110 + f * 45; w.fall = 230 + f * 34; w.dur = w.rise + w.stand + w.fall; w.cause = w.cause || (G.date().season === 0 && G.chance(0.6) ? 'snow' : 'rain'); };
  SHAPE.wave = function (w) { w.high = r1(2.6 + w.force * 2.3); w.dur = 330; w.sea = true; };
  /* How far the water comes, in the same measure as G.woeField. */
  G.woeLevel = function (w, tick) {
    var u = tick - w.at, v, k; function soft(a) { return a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a); }
    if (w.k === 'wave') {
      v = u < -90 ? -0.6 : u < 0 ? -0.6 - 5.4 * soft((u + 90) / 50) : u < 26 ? -6 + (w.high + 6) * soft(u / 26) : u < 44 ? w.high : u < 150 ? w.high - (w.high + 3) * soft((u - 44) / 106) : u < 196 ? -3 + (w.high * 0.55 + 3) * soft((u - 150) / 40) : u < 330 ? w.high * 0.55 - (w.high * 0.55 + 0.6) * soft((u - 200) / 120) : -0.6;
    } else if (w.k === 'flood') v = u < 0 ? -0.9 + 0.9 * soft((u + 260) / 260) : u < w.rise ? w.high * soft(u / w.rise) : u < w.rise + w.stand ? w.high + Math.sin(u / 23) * 0.12 : w.high - (w.high + 0.9) * soft((u - w.rise - w.stand) / w.fall); else return -9;
    if (w.fade && v > -0.6) { k = Math.max(0, 1 - (tick - w.fade) / 130); v = -0.6 + (v + 0.6) * k; }
    return v;
  };
  function soaked(w, t, d) {                                                  // which houses get wet, how deep, and when
    var m = t.map, i, now, list = []; housesOf(t).concat(G.S.builds.filter(function (b) { return b.town === t.id && b.k === 'stock'; })).forEach(function (b) { var v = AFLOAT[b.k] ? (w.k === 'wave' ? 0 : 99) : lowest(b, d, m), step = w.k === 'wave' ? 2 : 6; if (v >= w.high - 0.2) return; for (i = 0; i < w.dur; i += step) { now = G.woeLevel(w, w.at + i); if (now > v + 0.3) break; } list.push({ b: b, deep: w.high - v, at: w.at + i }); }); return list;
  }
  PLAN.flood = PLAN.wave = function (w, t) {
    var d = G.woeField(t, w.k === 'wave'), l = soaked(w, t, d), by = {}, f = w.force, big = w.k === 'wave'; w.rest = big ? 420 : 200; w.wet = l.length; l.forEach(function (q) { by[q.b.id] = q; });
    batter(w, t, 'water', function (b) { var q = by[b.id]; return q ? (big ? 0.3 : 0.12) + q.deep * (big ? 0.12 : 0.1) : 0; }, function (b) { return by[b.id].at + G.range(0, big ? 8 : 50); });
    if (big) housesOf(t).forEach(function (b) { if (AFLOAT[b.k] && by[b.id] && G.chance(0.3 + f * 0.1)) add(w, w.at + 26, 'house', b.id, G.int(1, 3)); }); else housesOf(t).forEach(function (b) { if (b.k === 'bridge' && f > 2 && G.chance(0.2 + f * 0.1)) add(w, w.at + w.rise, 'house', b.id, G.int(1, 2)); });
    l.forEach(function (q) { if (q.b.k === 'field') add(w, q.at + 40, 'crop', q.b.id); if (q.b.k === 'stock' && !ways(t).stilts) add(w, q.at + 30, 'food', big ? 0.4 : 0.12 + f * 0.05); });
    if (l.length) harm(w, t, w.at + (big ? 26 : w.rise * 0.6), w.at + (big ? 90 : w.rise + w.stand), [0, 0, 0.012, 0.025, 0.045, 0.07][f] * (big ? 1.5 : 1), [0, 0, 0, 0.02, 0.12, 0.3][f] * (big ? 1.7 : 1));
    if (!big && w.cause === 'rain') sky('rain', w.rise + 60, t); add(w, w.at + (big ? 150 : w.rise + w.stand), 'scar', { k: 'mud', high: w.high, sea: big ? 1 : 0, n: 1 });
  };

  PLAN.storm = function (w, t) {
    var f = w.force, trees = t.nodes.filter(function (n) { return !n.cut && (n.k === 'oak' || n.k === 'pine') && G.dist(n.x, n.y, t.camp.x, t.camp.y) < 30; }), i, n; w.dur = 150 + f * 34; w.rest = 160;
    batter(w, t, 'wind', function () { return G.chance(0.16 + f * 0.1) ? 0.2 + f * 0.11 : 0; }, function () { return w.at + G.range(20, w.dur - 10); });
    G.shuffle(trees).slice(0, f * 2 + 1).forEach(function (n) { add(w, w.at + G.range(20, w.dur), 'tree', n.id); });
    G.S.builds.forEach(function (b) { if (b.town === t.id && b.k === 'field' && G.chance(0.1 + f * 0.09)) add(w, w.at + G.range(40, w.dur), 'crop', b.id); });
    for (i = 0, n = 2 + f; i < n; i++) add(w, w.at + G.range(20, w.dur), 'flash'); harm(w, t, w.at + 40, w.at + w.dur, [0, 0, 0.01, 0.02, 0.035, 0.05][f], [0, 0, 0, 0, 0.05, 0.14][f]);
    sky('rain', w.dur + 40, t);
  };

  /* From tree to tree: worked out in one go, with wind, water in the way, and how many people there are to carry buckets. */
  var BURNS = { oak: 1, pine: 1.35, hazel: 1, figtree: 0.8, appletree: 0.8, berrybush: 0.9, hive: 1, rubbertree: 1, tallgrass: 1.5, wildgrain: 1.5, flaxpatch: 1.4, flowers: 0.8, mushrooms: 0.4, herbs: 0.7, nest: 1, rootpatch: 0.4 };
  function between(m, a, b) { var k = at(m, Math.round((a.x + b.x) / 2), Math.round((a.y + b.y) / 2)); return wet(k) ? 0.04 : k === T.SAND || k === T.GRAVEL ? 0.4 : 1; }
  SHAPE.fire = function (w, t) {
    var c = t.camp, l = t.nodes.filter(function (n) { return !n.cut && BURNS[n.k]; }), best = null, top = -1e9, a = G.rnd() * TAU; w.wind = r1(a);
    l.forEach(function (n) { var d = G.dist(n.x, n.y, c.x, c.y), s, k = 0; if (n.k !== 'oak' && n.k !== 'pine' || d < 11 || d > 38 || G.rnd() < 0.35) return; l.forEach(function (o) { if (Math.abs(o.x - n.x) < 6 && Math.abs(o.y - n.y) < 6) k++; }); s = Math.min(k, 26) * 0.5 - Math.abs(d - 17) * 0.25 + G.rnd() * 7; if (s > top) { top = s; best = n; } });
    if (best) { w.start = best.id; w.fx = best.x; w.fy = best.y; w.wind = r1(Math.atan2(c.y - best.y, c.x - best.x) + G.range(-1.1, 1.1)); }
  };
  PLAN.fire = function (w, t) {
    var m = t.map, f = w.force, l = t.nodes.filter(function (n) { return !n.cut && BURNS[n.k]; }), first = G.byId(l, w.start), q = [], done = {}, i, e, n, hands = folkOf(t).filter(function (p) { var a = G.age(p); return a >= 15 && a < 66 && !p.sick; }).length, most = 7 + f * 10, stop, wx = Math.cos(w.wind), wy = Math.sin(w.wind), last = w.at + 60, burn = [];
    w.rest = 200; w.burns = []; if (!first) first = l.filter(function (n) { return G.dist(n.x, n.y, t.camp.x, t.camp.y) < 40; })[0]; if (!first) { w.dur = 20; return; }
    q.push([w.at, first]); done[first.id] = 1; stop = w.at + 190 + f * 62 - Math.min(70, hands * 2); if (ways(t).watch) stop -= 80;
    while (q.length && burn.length < most) {
      for (e = 0, i = 1; i < q.length; i++) if (q[i][0] < q[e][0]) e = i; e = q.splice(e, 1)[0]; if (e[0] > stop) continue; n = e[1];
      i = Math.round((BURNS[n.k] > 1.3 && !G.NODE[n.k].solid ? 34 : 84) * G.range(0.8, 1.35)); burn.push([Math.round(e[0]), n.id, i]); last = Math.max(last, e[0] + i);
      l.forEach(function (o) {
        var dx, dy, d, p; if (done[o.id]) return; dx = o.x - n.x; dy = o.y - n.y; if (Math.abs(dx) > 3.4 || Math.abs(dy) > 3.4) return; d = Math.sqrt(dx * dx + dy * dy); if (d > 3.4) return;
        p = (0.3 + f * 0.075) * BURNS[o.k] * (1.25 - d * 0.22) * (1 + (dx * wx + dy * wy) / d * 0.55) * between(m, n, o) * (1 - near(w.at + 80, stop, e[0]) * 0.75); if (G.chance(Math.min(0.92, p))) { done[o.id] = 1; q.push([e[0] + G.range(16, 52) / BURNS[o.k], o]); }
      });
    }
    w.burns = burn; w.dur = Math.round(last - w.at) + 10; burn.forEach(function (b) { add(w, b[0] + b[2], 'char', b[1]); });
    housesOf(t).forEach(function (b) {                                         // and from the trees to a roof
      var hot = null; burn.forEach(function (e) { var n = G.byId(l, e[1]); if (n && n.x > b.x - 2.6 && n.x < b.x + b.w + 1.6 && n.y > b.y - 2.6 && n.y < b.y + b.h + 1.6 && (!hot || e[0] < hot[0])) hot = e; }); if (!hot) return;
      if (b.k === 'field') { add(w, hot[0] + 30, 'crop', b.id); return; } if (G.chance(frail(b, 'fire', t) * (0.4 + f * 0.1))) { i = G.int(1, 2) + (f > 3 ? 1 : 0); (w.roofs = w.roofs || []).push([Math.round(hot[0] + 34), b.id, 100]); add(w, hot[0] + 50, 'house', b.id, i); w.dur = Math.max(w.dur, Math.round(hot[0] + 140 - w.at)); }
    });
    harm(w, t, w.at + 60, w.at + w.dur, [0, 0.01, 0.015, 0.03, 0.045, 0.06][f], [0, 0, 0, 0.01, 0.06, 0.16][f]);
    w.end = G.chance(0.45) ? 'rain' : 'river'; if (w.end === 'rain') add(w, w.at + w.dur - 40, 'sky', 'rain', 260); add(w, w.at + w.dur - 6, 'scar', { k: 'burnt', p: burn.reduce(function (o, b) { var n = G.byId(l, b[1]); if (n) o.push(n.x, n.y); return o; }, []), n: 1 });
  };

  SHAPE.drought = function (w) { w.days = Math.round(52 + w.force * 13 + G.range(0, 18)); };
  PLAN.drought = function (w) { w.dur = 1e9; w.over = Math.round(G.cal() + w.days * DAY); w.rest = 60; if (G.S.sky.kind === 'rain') sky('clear', 400, G.town(w.town)); };
  PLAN.blizzard = function (w, t) {
    var f = w.force, l; w.dur = 380 + f * 90; w.rest = 160; batter(w, t, 'weight', function () { return G.chance(0.1 + f * 0.08) ? 0.3 + f * 0.09 : 0; }, function () { return w.at + G.range(120, w.dur); });
    harm(w, t, w.at + 100, w.at + w.dur, [0, 0.01, 0.015, 0.025, 0.04, 0.05][f], [0, 0, 0, 0.02, 0.1, 0.2][f]); add(w, w.at + 60, 'wood', 0.2 + f * 0.05);
    l = folkOf(t).filter(function (p) { return !p.in && G.age(p) >= 12 && G.age(p) < 60; }).sort(function (a, b) { return G.dist(b.x, b.y, t.camp.x, t.camp.y) - G.dist(a.x, a.y, t.camp.x, t.camp.y); })[0]; if (l && G.dist(l.x, l.y, t.camp.x, t.camp.y) > 14) w.astray = l.id;
    sky('snow', w.dur + 30, t);
  };

  /* A slope that lets go: from the foot of the rocks toward the nearest house, or where nobody lives if there is none. */
  SHAPE.slide = function (w, t) {
    var m = t.map, c = t.camp, best = null, top = -1e9, x, y, homes = housesOf(t), len, dx, dy;
    for (y = Math.max(1, c.y - 38); y < Math.min(m.h - 1, c.y + 38); y++) for (x = Math.max(1, c.x - 44); x < Math.min(m.w - 1, c.x + 44); x++) {
      if (m.t[y * m.w + x] !== T.CLIFF || (at(m, x, y + 1) === T.CLIFF && at(m, x + 1, y) === T.CLIFF && at(m, x - 1, y) === T.CLIFF)) continue;
      homes.forEach(function (b) { var d = Math.sqrt((b.x + b.w / 2 - x) * (b.x + b.w / 2 - x) + (b.y + b.h / 2 - y) * (b.y + b.h / 2 - y)), s = -d + G.rnd() * 5; if (s > top) { top = s; best = [x, y, b.x + b.w / 2, b.y + b.h / 2, d]; } });
    }
    if (!best) { w.way = [c.x + 20, c.y - 24, c.x + 18, c.y - 14]; w.wide = 2; return; }
    len = Math.min(best[4] + 2.5, 9 + w.force * 2.4); dx = (best[2] - best[0]) / best[4]; dy = (best[3] - best[1]) / best[4]; w.way = [best[0], best[1], r1(best[0] + dx * len), r1(best[1] + dy * len)]; w.wide = 1.3 + w.force * 0.42;
  };
  /* How far a place lies beside the way of a slide, and how far down it: {off, down: 0..1}. */
  function beside(w, x, y) { var a = w.way, dx = a[2] - a[0], dy = a[3] - a[1], l = dx * dx + dy * dy || 1, u = ((x - a[0]) * dx + (y - a[1]) * dy) / l; return { off: Math.sqrt(Math.pow(x - a[0] - dx * u, 2) + Math.pow(y - a[1] - dy * u, 2)), down: u }; }
  G.woeBeside = beside;
  PLAN.slide = function (w, t) {
    var f = w.force, n = 0; w.dur = 56 + f * 6; w.rest = 420; w.shakes = [[w.at, w.dur, 0.14 + f * 0.05]];
    batter(w, t, 'shake', function (b) { var q = beside(w, b.x + b.w / 2, b.y + b.h / 2); return q.down > -0.05 && q.down < 1.08 && q.off < w.wide + Math.min(b.w, b.h) / 2 ? 0.75 + f * 0.09 : 0; }, function (b) { return w.at + 10 + G.clamp(beside(w, b.x + b.w / 2, b.y + b.h / 2).down, 0, 1) * (w.dur - 16); });
    w.plan.slice().forEach(function (e) { if (e[1] !== 'fall' && e[1] !== 'house') return; folkOf(t).forEach(function (p) { if (p.in === e[2] && n < 2 && G.age(p) >= 5 && G.chance(0.5 * spared(t))) { n++; add(w, e[0] + 1, 'under', p.id, e[2]); } }); });
    t.nodes.forEach(function (o) { var q = beside(w, o.x + 0.5, o.y + 0.5); if (!o.cut && o.k !== 'rocks' && q.down > 0 && q.down < 1 && q.off < w.wide) add(w, w.at + 8 + q.down * (w.dur - 14), 'gone', o.id); });
    harm(w, t, w.at + 20, w.at + w.dur, [0, 0, 0.01, 0.02, 0.04, 0.06][f], w.plan.some(function (e) { return e[1] === 'fall' || e[1] === 'house'; }) ? [0, 0, 0, 0.05, 0.2, 0.35][f] : 0);
    add(w, w.at + w.dur, 'rocks', 2 + f); add(w, w.at + w.dur - 8, 'scar', { k: 'slide', p: w.way, n: r1(w.wide) });
  };

  /* A mountain. What falls on whom depends on how far they are and on the wind. */
  SHAPE.eruption = function (w) {
    var q = peak(w.peak), f = w.force, a = G.rnd() * TAU, best = 0; w.x = q.x; w.y = q.y; w.wind = r1(a); w.falls = {}; w.dur = 460 + f * 120; w.reach = 200 + f * 110;
    G.S.towns.forEach(function (t) { var c = campOf(t), dx = P.dx(q.x, c.x), dy = c.y - q.y, d = Math.sqrt(dx * dx + dy * dy) || 1, lee = (dx * Math.cos(a) + dy * Math.sin(a)) / d, n = G.clamp((1 - d / w.reach) * (0.5 + f * 0.1) * (1 + lee * 0.55), 0, 1); if (n > 0.04) { w.falls[t.id] = Math.round(n * 100) / 100; if (n > best) { best = n; w.town = t.id; } } });
  };
  PLAN.eruption = function (w) {
    var q = peak(w.peak), f = w.force, id; w.rest = 240; w.shakes = []; q.last = Math.round(G.cal()); q.next = Math.round(G.inYears(q.id === 1 ? G.range(55, 110) : q.id < 4 ? G.range(200, 420) : G.range(900, 1500))); q.flows.push({ t: G.S.tick, force: f, id: w.id }); if (q.flows.length > 5) q.flows.shift();
    [0, 0.12, 0.3, 0.46, 0.7].forEach(function (u) { w.shakes.push([Math.round(w.at + u * w.dur), u ? 36 : 80, (u ? 0.12 : 0.24) + f * 0.05]); });
    for (id in w.falls) (function (t, n) {
      if (!t) return; if (n > 0.16) batter(w, t, 'weight', function () { return G.chance(n * 0.8) ? n * 0.6 : 0; }, function () { return w.at + G.range(0.3, 0.95) * w.dur; });
      add(w, w.at + w.dur, 'ash', t.id, n); if (n > 0.22) G.S.builds.forEach(function (b) { if (b.town === t.id && b.k === 'field') add(w, w.at + w.dur * 0.6, 'crop', b.id); });
      if (n > 0.3) harm(w, t, w.at + 60, w.at + w.dur, n * 0.07, f > 3 ? n * 0.3 : 0);
    })(G.byId(G.S.towns, +id), w.falls[id]);
  };

  /* ---- one thing after the other ---- */
  function strike(w) {
    var t = w.town !== null ? G.byId(G.S.towns, w.town) : null, W = G.WOE; w.st = 'on'; w.plan = []; w.rest = 60; if (PLAN[w.k]) PLAN[w.k](w, t); swift(w);
    w.plan.sort(function (a, b) { return a[0] - b[0]; }); w.n = w.plan.reduce(function (n, e) { return n + (e[1] === 'house' || e[1] === 'fall' ? 1 : 0); }, 0); w.end2 = undefined;
    if (t) { startle(t, 1); scatter(w); }
    G.emit('woe', { woe: w, what: 'begins' });
    if (!W) { /* nobody to tell it */ } else if (t) { if (w.k !== 'tremor' || worth(w, t)) W.tell(w, t, w.k === 'twister' && !w.hit ? 'misses' : 'strikes', {}); } else if (w.k === 'eruption') W.far(w, peak(w.peak));
    if (w.force > 1 || w.k === 'eruption') G.emit('woe', { woe: w, what: 'strikes' });
    if (t) { wondering(w, t); cool(w, t); } delete w.end2;
  }
  /* Small tremors are only written down when they are new, or after a long time without any. */
  function worth(w, t) { var e = earth(t), first = e.trembled === undefined, ago = first ? 99 : years(e.trembled); if (w.of || !(first || (ago > 3 && G.chance(0.5)))) return false; e.trembled = G.S.tick; return true; }
  function scatter(w) {                                                       // everybody drops what they are doing
    if (w.k === 'drought' || w.k === 'tremor' || (w.k === 'twister' && !w.hit)) return; var ids = w.falls || {}; ids[w.town] = ids[w.town] || 1;
    G.S.people.forEach(function (p) { if (p.at || !(ids[p.town] > 0.2) || G.age(p) < 2) return; var t = G.town(p.town); if (fighting(t)) return; inTown(t, function () { var home = p.in; G.release(p); if (home && w.k !== 'quake' && w.k !== 'flood' && w.k !== 'wave') p.in = home; p.pose = 'stand'; }); });
  }
  function wondering(w, t) {
    folkOf(t).forEach(function (p) { if (G.wonder) G.wonder(p, 'storm', w.k === 'tremor' ? 3 : 5 + w.force * 3); if (w.k === 'tremor') return; p.need.joy = Math.max(12, p.need.joy - w.force * (w.k === 'twister' && !w.hit ? 1 : 4)); if (w.force > 2 && G.age(p) >= 10) G.bother(p, 'rest', 3 * w.force); });
  }
  /* Whoever has the ground move under them has less time for being angry with the neighbors. Those inside a town look after themselves: js/49-feuds.js listens. */
  function cool(w, t) {
    var S = G.S, k, tie; if (w.force < 3 || (w.k === 'twister' && !w.hit) || !S.ties) return;
    for (k in S.ties) { tie = S.ties[k]; if (tie.a !== t.id && tie.b !== t.id) continue; if (tie.row) { tie.row.heat = Math.max(16, tie.row.heat - w.force * 6); if (tie.closed && !tie.war && tie.row.heat < 58) tie.closed = false; } else tie.warmth = Math.min(100, tie.warmth + w.force); if (tie.war && tie.war.tired) { tie.war.tired[tie.a] = Math.min(130, (tie.war.tired[tie.a] || 0) + w.force * 4); tie.war.tired[tie.b] = Math.min(130, (tie.war.tired[tie.b] || 0) + w.force * 4); } }
  }

  var DO = {
    house: function (w, e) { var b = build(e[2]), n = e[3], k; if (!b || b.doomed || b.k === 'site') return; w.lost++; if (!b.hurt || b.hurt < n) { b.hurt = Math.max(b.hurt || 0, n); b.hurtBy = w.k; } for (k = 0; k <= n; k++) G.fx('puff', b.x + G.rnd() * b.w, b.y + b.h - 0.2 - G.rnd()); G.fx('chip', b.x + b.w / 2, b.y + b.h - 0.4, G.item(b.k).uses.brick || G.item(b.k).uses.stone ? 'stone' : 'log'); G.emit('crash', { town: b.town, x: b.x + b.w / 2, y: b.y + b.h, k: w.k, n: n }); },
    fall: function (w, e) {                                                   // this one is gone, and what is left of it lies where it stood
      var b = build(e[2]), it = b && G.item(b.k), k, n; if (!it || b.k === 'site') return; w.lost++; w.fell = (w.fell || 0) + 1; for (k = 0; k < 5; k++) G.fx('puff', b.x + G.rnd() * b.w, b.y + G.rnd() * b.h); G.emit('crash', { town: b.town, x: b.x + b.w / 2, y: b.y + b.h, k: w.k, n: 4 });
      for (k in it.uses) { n = Math.floor(it.uses[k] * 0.5); if (n > 0 && G.RAW[G.either(k)[0]]) G.addStock(G.either(k)[0], n); } scar(G.town(b.town), { k: 'rubble', x: b.x, y: b.y, w: b.w, h: b.h, n: 1 }); G.takeDown(b.id); G.homesChanged = true;
    },
    tree: function (w, e) { var n = G.nodeById(e[2]), k; if (!n || n.cut) return; n.cut = Math.max(1, G.S.tick); for (k in n.have) n.have[k] = 0; G.addStock('stick', 1); w.trees = (w.trees || 0) + 1; G.fx('leaf', n.x + 0.5, n.y - 0.5); G.fx('puff', n.x + 0.5, n.y + 0.5); },
    'char': function (w, e) { var n = G.nodeById(e[2]), k; if (!n) return; n.cut = Math.max(1, G.S.tick); n.burnt = G.S.tick; for (k in n.have) n.have[k] = 0; w.trees = (w.trees || 0) + (n.k === 'oak' || n.k === 'pine' ? 1 : 0); },
    gone: function (w, e) { var n = G.nodeById(e[2]); if (!n) return; G.fx('puff', n.x + 0.5, n.y + 0.5); G.removeNode(n.id); w.trees = (w.trees || 0) + 1; },
    crop: function (w, e) { var b = build(e[2]); if (!b || b.k !== 'field' || !b.state) return; b.state = 0; b.grow = 0; delete b.left; w.crops = (w.crops || 0) + 1; G.fx('leaf', b.x + 1, b.y + 1); G.emit('ground', { x: b.x, y: b.y }); },
    who: function (w, e) { var p = person(e[2]); if (!p || p.at) return; hurtBy(w, p, 1); },
    die: function (w, e) {
      var p = person(e[2]), t, rec; if (!p || p.at || G.S.people.length < 11) return; t = G.town(p.town); if (w.dead.length >= Math.floor((folkOf(t).length + w.dead.length) / 12)) return;
      G.release(p); rec = G.die(p, G.WOE ? G.WOE.why(w.k) : 'the ' + w.k); if (rec) { w.dead.push(rec.name); G.folkChanged(); } else hurtBy(w, p, 2);
    },
    under: function (w, e) { var p = person(e[2]), b = build(e[3]); if (!p || p.at || p.died !== undefined) return; G.release(p); w.under = w.under || []; w.under.push({ id: p.id, b: b ? b.id : null, x: r1(b ? b.x + b.w / 2 : p.x), y: r1(b ? b.y + b.h : p.y), dug: 0, until: G.S.tick + 340 }); p.in = b ? b.id : null; p.act = { type: 'woe', label: 'Under the beams, knocking', steps: [['woe', 'under', w.id]], i: 0, n: 0, busy: true }; },
    pots: function (w, e) {                                                   // whatever stood too close to the edge of the shelf
      var S = G.S, l = [], k, it, n = e[2]; for (k in S.stock) { it = G.item(k); if (it && it.uses && (it.uses.clay || it.uses.glass) && S.stock[k] > 1 && it.kind !== 'part') l.push(k); } while (n-- > 0 && l.length) { k = G.pick(l); if (!(S.stock[k] > 1)) break; G.addStock(k, -1); w.pots = (w.pots || 0) + 1; w.pot = k; }
    },
    food: function (w, e) { var S = G.S, k, it, n; for (k in S.stock) { it = G.item(k); if (!it || !it.food) continue; n = Math.floor(S.stock[k] * e[2] * (0.6 + G.rnd() * 0.8)); if (n > 0) { G.addStock(k, -Math.min(n, S.stock[k])); w.food = (w.food || 0) + n; } } },
    wood: function (w, e) { ['stick', 'log'].forEach(function (k) { var n = Math.floor((G.S.stock[k] || 0) * e[2]); if (n > 0) G.addStock(k, -n); }); },
    scar: function (w, e, t) { scar(t, e[2]); },
    ash: function (w, e) { var t = G.byId(G.S.towns, e[2]), q; if (!t) return; q = earth(t); q.ash = { n: Math.min(1, Math.round(((q.ash ? q.ash.n : 0) + e[3]) * 100) / 100), t: G.S.tick }; if (e[3] > 0.12) q.rich = Math.round(G.inYears(12)); },
    again: function (w, e, t) { startle(t, 0.5); folkOf(t).forEach(function (p) { if (!p.in && G.chance(0.3)) p.say = { icon: 'ui_question', until: G.soon(30), kind: 'say' }; }); },
    sky: function (w, e, t) { sky(e[2], e[3], t); },
    flash: function (w, e, t) { G.emit('flash', { town: t.id }); },
    rocks: function (w, e, t) {                                               // stones that were up there and are down here now. Never so that anybody is shut in by them
      var i, n = 0, a = w.way, u, x, y, ok, j, k; for (i = 0; i < 60 && n < e[2]; i++) { u = G.range(0.25, 1.05); x = Math.round(a[0] + (a[2] - a[0]) * u + G.range(-w.wide, w.wide)); y = Math.round(a[1] + (a[3] - a[1]) * u + G.range(-w.wide, w.wide)); for (ok = !G.nodeAt(x, y), j = -1; j <= 1 && ok; j++) for (k = -1; k <= 1; k++) if (!G.canStand(x + k, y + j) || G.wearAt(x + k, y + j) > 80) { ok = false; break; } if (ok && G.addNode('rocks', x, y)) n++; }
    },
    hen: function (w, e, t) { var l = t.animals, i, q = G.woeSpot(w, G.S.tick), best = -1, bd = 1e9, d; for (i = 0; i < l.length; i++) if (l[i].k === 'hen') { d = q ? G.dist(l[i].x, l[i].y, q.x, q.y) : 0; if (d < bd) { bd = d; best = i; } } if (best >= 0) w.hen = l.splice(best, 1)[0]; },
    land: function (w, e, t) { var a = w.hen, q; if (!a) return; q = G.woeSpot(w, G.S.tick); if (q && G.canStand(Math.floor(q.x), Math.floor(q.y))) { a.x = a.px = Math.floor(q.x) + 0.5; a.y = a.py = Math.floor(q.y) + 0.5; } a.st = 'stand'; a.run = 0; a.t = G.soon(70); a.calm = G.soon(200); a.tx = a.x; a.ty = a.y; t.animals.push(a); G.fx('leaf', a.x, a.y - 0.6); w.hen = 1; }
  };
  function scar(t, q) { var e = earth(t); q.t = G.S.tick; if (q.k === 'mud' || q.k === 'track') e.scars = e.scars.filter(function (o) { return o.k !== q.k; }); e.scars.push(q); if (e.scars.length > 26) e.scars.shift(); G.emit('scar', { town: t, scar: q }); }
  function hurtBy(w, p, n) { G.release(p); w.hurt++; p.pose = 'stand'; p.sick = G.S.tick + G.int(1, 1 + n) * DAY; p.wound = G.S.tick; p.helped = false; p.health = Math.max(20, p.health - 18 - n * 8); G.fx('tear', p.x, p.y - 1.2); if (G.WOE) G.noteFeeling(p, 'woehurt', G.WOE.icon(w.k), G.WOE.pick(G.WOE.HURT)); }

  /* ================================================================ every tick */
  function ready() { var S = G.S; if (!Array.isArray(S.woe)) S.woe = []; if (!Array.isArray(S.woes)) S.woes = []; if (S.woe.length || !S.calm) peaks(); }
  G.woesTick = function (n) {
    var S = G.S; if (S.calm && !(S.woe && S.woe.length)) return; if (n >= 40 && n <= 41 + S.towns.length && G.owns(S.towns[n - 41])) dice(function () { ready(); daily(n - 40); });
    if (S.woe && S.woe.length) G.each(S.woe, function (w) { if (G.owns(w.town)) go(w); });
  };
  /* What is over in seconds on a real clock (the ground shakes, a slope gives way, a twister passes) also is on a long day: everything between the first blow and the last moves closer together. */
  var SWIFT = { tremor: 1, quake: 1, slide: 1, twister: 1 };
  function swift(w) {
    var k = G.steps(), d = w.dur; if (k < 2 || !SWIFT[w.k]) return; function at(n) { n -= w.at; return w.at + (n <= d ? n / k : d / k + n - d); }
    w.plan.forEach(function (e) { e[0] = at(e[0]); }); (w.shakes || []).forEach(function (q) { q[0] = at(q[0]); q[1] /= k; }); w.dur = d / k;
  }
  G.woeSteps = function () { var l = G.S.woe; if (l) G.each(l, function (w) { if (SWIFT[w.k] && w.st === 'on' && G.owns(w.town)) go(w); }); };          // between two ticks of the clock: js/50-sim.js
  function go(w) {
    var S = G.S, t = w.town !== null ? G.byId(S.towns, w.town) : null, now = S.tick, e;
    if (w.st === 'signs') { if (now < w.at) return; if (t && fighting(t)) { w.at += 90; return; } dice(function () { if (t) inTown(t, function () { strike(w); }); else strike(w); }); return; }
    while (w.plan.length && w.plan[0][0] <= now) { e = w.plan.shift(); if (DO[e[1]]) run(w, e, t); }
    if (w.under && w.under.length) w.under = w.under.filter(function (u) { if (u.dug < 1 && now < u.until) return true; dice(function () { freed(w, u); }); return false; });
    if (w.st === 'on' && (w.k === 'drought' ? G.cal() >= w.over || w.fade : now >= w.at + w.dur)) { w.st = 'after'; w.done = now; if (w.k === 'drought' && t && !w.fade && G.date().season !== 3) dice(function () { inTown(t, function () { sky('rain', 260, t); }); }); }
    if (w.st === 'after' && now >= w.done + w.rest && !(w.under && w.under.length)) dice(function () { if (t) inTown(t, function () { finish(w, t); }); else finish(w, null); });
  }
  function run(w, e, t) {
    var b, o = t; if (e[1] === 'house' || e[1] === 'fall' || e[1] === 'crop') { b = build(e[2]); if (b) o = G.byId(G.S.towns, b.town) || t; } else if (e[1] === 'who' || e[1] === 'die') { b = person(e[2]); if (b) o = G.byId(G.S.towns, b.town) || t; }
    dice(function () { if (o) inTown(o, function () { DO[e[1]](w, e, o); }); else DO[e[1]](w, e, null); });
  }
  function freed(w, u) {                                                      // out into the light
    var p = person(u.id), l; if (!p) return; inTown(G.town(p.town), function () { G.release(p); p.pose = 'stand'; if (G.canStand(Math.floor(u.x), Math.floor(u.y))) { p.x = p.px = Math.floor(u.x) + 0.5; p.y = p.py = Math.floor(u.y) + 0.5; } G.fx('puff', p.x, p.y - 0.3); G.fx('heart', p.x, p.y - 1.2); });
    if (G.chance(0.6)) hurtBy(w, p, 1); l = (u.by || []).map(person).filter(Boolean); l.forEach(function (q) { G.bond(p, q, 16); }); w.dug = (w.dug || 0) + 1; w.dugOut = p.name; if (l[0]) w.dugBy = l[0].name; if (G.WOE) G.noteFeeling(p, 'woedug', G.WOE.icon(w.k), G.WOE.pick(G.WOE.DUG).replace('{q}', l[0] ? l[0].name : 'somebody'));
  }

  /* ================================================================ afterward */
  var FAMILY = { quake: 'shake', slide: 'shake', flood: 'water', wave: 'water', twister: 'wind', storm: 'wind', blizzard: 'wind', fire: 'fire', eruption: 'ash' };
  function finish(w, t) {
    var S = G.S, i = S.woe.indexOf(w), W = G.WOE, e, real = w.k !== 'tremor' && !(w.k === 'twister' && !w.hit), f = FAMILY[w.k], rec; if (i >= 0) S.woe.splice(i, 1); w.until = S.tick;
    if (w.k === 'twister' && !w.hit) w.miss = 1;
    if (real && W && (w.force > 2 || w.dead.length || w.lost > 5) && !w.fade) w.name = W.christen(w, t);
    rec = {}; ['id', 'k', 'town', 'x', 'y', 'from', 'at', 'until', 'force', 'name', 'hurt', 'dead', 'lost', 'peak', 'of', 'miss'].forEach(function (k) { if (w[k] !== undefined) rec[k] = w[k]; }); S.woes.push(rec); w.rec = rec;
    if (S.woes.length > 60) { i = S.woes.findIndex(function (q, i) { return q.k === 'tremor' && i < 50; }); S.woes.splice(i < 0 ? 0 : i, 1); }
    if (t) {
      e = earth(t); if (W && !w.fade && (real || w.lost)) W.tell(w, t, w.dead.length ? 'dead' : 'after', {}); else if (W && w.fade && w.k !== 'tremor') W.tell(w, t, 'calmed', {});
      if (real && !w.fade) {
        if (f && (w.force > 2 || w.lost > 3)) { e.met[f] = (e.met[f] || 0) + 1; if (e.met[f] >= 3 && !e.ways['by_' + f]) e.learn = f; }
        if (w.name && (w.force > 3 || w.dead.length || !e.days.length)) { e.days.push({ id: w.id, k: w.k, name: w.name, day: G.date(w.at).day, since: S.tick, kept: 0 }); if (e.days.length > 4) e.days.shift(); }
        if (w.force > 2 && w.lost > 2) { e.need = { t: S.tick + Math.round(DAY * G.range(0.5, 1.5)), w: rec.id }; if (w.force > 3 || w.dead.length) e.go = { t: S.tick + Math.round(DAY * G.range(3, 9)), name: w.name, id: rec.id }; }
        if (w.k === 'flood' && w.wet) e.rich = Math.max(e.rich || 0, Math.round(G.inYears(3)));
      }
      delete w.rec;
      if (w.k === 'quake' && w.force > 2 && look(t).sea < 40) { i = look(t); if (G.chance(near(40, 9, i.sea) * near(1300, 250, i.deep === undefined ? 9999 : i.deep) * 0.7)) begin('wave', t, { force: Math.max(1, w.force - G.int(1, 2)), soon: 110, of: w.id }); }
    }
    G.emit('woe', { woe: w, what: 'ends' });
  }

  /* Once a day: the mountains first, then one town after the other. */
  function daily(n) {
    var S = G.S, t, year = G.cal() / DAY / YEAR; if (n === 0) {
      if (S.woeSeen === undefined || S.tick - S.woeSeen > DAY * 12) { S.woeSeen = S.tick; peaks().forEach(function (q) { if (!q.name && G.WOE && (P.beenNear(q.x, q.y, 30) || S.towns.some(function (t) { var c = campOf(t); return P.dist(c.x, c.y, q.x, q.y) < 150; }))) q.name = G.WOE.mountain(q); }); }
      if (!S.calm) peaks().forEach(function (q) {
        if (G.cal() < q.next || S.woe.some(function (w) { return w.k === 'eruption'; })) return; var close = S.towns.some(function (t) { var c = campOf(t); return P.dist(c.x, c.y, q.x, q.y) < 700; });
        if (close && (S.people.length < 10 || busy('eruption') || year < 12)) { q.next = Math.round(G.inYears(0.4 + G.rnd())); return; } if (!q.name && close && G.WOE) q.name = G.WOE.mountain(q);
        begin('eruption', null, { peak: q.id, force: Math.min(gentle(), G.pick([2, 3, 3, 3, 4, 4, 5])) });
      }); return;
    }
    t = S.towns[n - 1]; if (!t) return; G.enterTown(t); if (t.earth) heal(t, t.earth); S.woe.forEach(function (w) { if (w.k === 'drought' && w.town === t.id && w.st === 'on') parch(w, t); });
    if (!S.calm) chance(t, year); G.enterTown(G.town(G.focus));
  }
  function chance(t, year) {
    var S = G.S, o, i, k, f, y, s = G.date().season, w = S.woe, dry = w.some(function (q) { return q.k === 'drought' && q.town === t.id && q.st === 'on'; }), last = S.woeAt === undefined ? 99 : years(S.woeAt), own = t.earth && t.earth.at !== undefined ? years(t.earth.at) : 99; if (S.people.length < 10 || year < 2 || folkOf(t).length < 5 || fighting(t)) return;
    o = risks(t); if (G.rare(1 - Math.pow(1 - Math.min(0.9, RATE.tremor * o.tremor * (year < 5 ? 0.5 : 1)), 0.125)) && !busy('tremor') && G.often(0.9)) begin('tremor', t, { soon: G.int(10, 400), force: G.chance(0.16) && year > 5 ? 2 : 1 });
    if (year < 4) return;
    for (i = 0; i < KINDS.length; i++) {
      k = KINDS[i]; if (k === 'tremor' || k === 'eruption' || !(o[k] > 0.05)) continue; y = RATE[k] * o[k] * (WHEN[k] ? WHEN[k][G.wetNow && k === 'flood' && climate(t) && climate(t).zone === 'equator' ? (G.wetNow(t) ? 0 : 3) : s] : 1); if (k === 'fire' && dry) y *= 3; if (year < 12) y *= 0.6;
      if (!(y > 0) || !G.rare(1 - Math.pow(1 - Math.min(0.9, y), 0.125))) continue; if (busy(k) || last < (k === 'twister' ? 0.6 : 1) || own < (k === 'twister' || dry ? 1 : 2.4)) continue;
      f = G.rnd(); f = k === 'quake' ? (f < 0.56 ? 3 : f < 0.88 ? 4 : 5) : k === 'wave' ? (f < 0.6 ? 2 : f < 0.9 ? 3 : 4) : f < 0.2 ? 1 : f < 0.55 ? 2 : f < 0.83 ? 3 : f < 0.95 ? 4 : 5; f = Math.min(f, gentle()); if (f > 3 && S.woeGreat !== undefined && years(S.woeGreat) < 6) f = 3; if (k === 'quake' && f < 3) { k = 'tremor'; f = 2; }
      begin(k, t, { force: f }); return;
    }
  }
  /* What time does: ash is washed away, cracks close, good soil wears out, burnt trees come back green. */
  function heal(t, e) {
    var S = G.S, sh = G.share(), i, l, d, was; if (e.ash) { e.ash.n = Math.round(e.ash.n * Math.pow(0.62, sh) * 1000) / 1000; if (e.ash.n < 0.05) delete e.ash; }
    if (e.scars.length) e.scars = e.scars.filter(function (q) { return years(q.t) < ({ crack: 13, slide: 9, burnt: 3.5, mud: 0.35, track: 1.2, rubble: 2.5 }[q.k] || 2) || S.tick - q.t < DAY * 2; });
    if (S.tick % (DAY * 4) < DAY) t.nodes.forEach(function (n) { if (n.burnt && !n.cut) delete n.burnt; });
    if (e.rich && G.cal() < e.rich) G.built('field').forEach(function (b) { if (b.state === 1 || b.state === 2) b.grow = (b.grow || 0) + 0.3 * sh; });
    if (e.need && S.tick >= e.need.t) { l = e.need; delete e.need; help(t, l); }
    if (e.go && S.tick >= e.go.t) { l = e.go; delete e.go; leave(t, l); }
    if (e.learn && G.chance(0.5)) { l = e.learn; delete e.learn; learn(t, e, l); }
    if (e.days.length && !S.woe.some(function (w) { return w.town === t.id && w.k !== 'drought'; })) {
      d = G.date().day; was = G.date((G.date().days - 1) * DAY).day;                // the calendar may have turned many pages since yesterday
      for (i = 0; i < e.days.length; i++) { l = e.days[i]; if ((was < d ? l.day > was && l.day <= d : l.day > was || l.day <= d) && years(l.since) > 0.4) { remember(t, l); break; } }
    }
  }
  function parch(w, t) {
    var sh = G.share(); w.dry = r1((w.dry || 0) + sh); G.built('field').forEach(function (b) { if (b.state === 1 || b.state === 2) b.grow = Math.max(0, (b.grow || 0) - (b.wet ? 0.2 : 0.75) * sh); if (w.force > 3 && b.state && G.rare(0.35)) { b.state = 0; b.grow = 0; w.crops = (w.crops || 0) + 1; G.emit('ground', { x: b.x, y: b.y }); } });
    t.nodes.forEach(function (n) { var k; if (n.cut || G.NODE[n.k].water) return; for (k in n.have) if (G.RAW[k] && G.RAW[k].food && n.have[k] > 1) n.have[k] = Math.round(n.have[k] * (1 - 0.1 * Math.min(1, sh * 4)) * 100) / 100; });
    G.folk().forEach(function (p) { G.bother(p, 'food', 3 * sh); if (G.WOE && G.age(p) > 12 && G.chance(0.03)) G.noteFeeling(p, 'woe', 'ui_water', G.WOE.pick(G.WOE.DRY)); });
    if (!w.asked && G.callMeeting && G.chance(0.4)) { w.asked = 1; G.callMeeting(t, { kind: 'circle', how: 'sit', label: 'Asking the sky for rain', at: C.DUSK - 60, to: C.DUSK + 40 }); if (G.WOE) G.WOE.tell(w, t, 'asks', {}); }
  }
  G.on('sky', function (e) { var S = G.S, l = S && S.woe, i, w; if (!l || !l.length || !e || e.kind !== 'rain') return; for (i = 0; i < l.length; i++) { w = l[i]; if (w.k === 'drought' && w.st !== 'after' && (!e.town || e.town.id === w.town)) { if (e.town) { if (e.town.sky) e.town.sky.kind = 'cloud'; } else S.sky.kind = 'cloud'; } } });

  /* ---- the neighbors ---- */
  function help(t, q) {
    var S = G.S, w = G.byId(S.woes, q.w), best = null, top = 26, trip, n = {}, k, W = G.WOE; if (!w || !G.sendEnvoy) return;
    S.towns.forEach(function (o) { var tie, s; if (o === t || folkOf(o).length < 7) return; tie = G.tie(t, o); if (tie.war || tie.closed) return; s = tie.warmth + G.rnd() * 20; if (s > top) { top = s; best = o; } }); if (!best) return;
    trip = G.sendEnvoy(best, t, { k: 'aid' }); if (!trip) return; ['grain', 'nut', 'fruit', 'bread', 'cheese', 'log', 'stick', 'plank', 'brick', 'cord'].forEach(function (k) { var m = Math.floor((best.stock[k] || 0) * 0.25); if (m > 1) n[k] = Math.min(30, m); });
    for (k in n) { best.stock[k] -= n[k]; trip.cargo[k] = (trip.cargo[k] || 0) + n[k]; } trip.title = G.list(trip.crew.map(person).filter(Boolean).map(function (p) { return p.name; })) + ' with help'; G.politics.warm(G.tie(t, best), 5 + w.force);
    if (W) W.tell(w, t, 'help', { friend: W.low(best.name), names: G.list(trip.crew.map(person).filter(Boolean).map(function (p) { return p.name; })) || 'Two people', who: trip.crew });
  }
  /* Some have had enough, and nobody blames them. */
  function leave(t, q) {
    var S = G.S, l, who = null, W = G.WOE, trip, names, w = G.byId(S.woes, q.id); if (!w || (S.towns.length < 2 && !G.placeFor) || folkOf(t).length < 14 || !G.chance(0.45)) return;
    l = folkOf(t).filter(function (p) { var a = G.age(p); return a >= 20 && a < 50 && p.mate && !p.leaving && !p.guest && !p.sick && p.from !== 'garden' && !p.preg; }).sort(function (a, b) { return b.trait.careful - b.trait.hardy - a.trait.careful + a.trait.hardy + (G.rnd() - 0.5) * 0.6; }); who = l[0]; if (!who || !person(who.mate)) return;
    q = folkOf(t).length > 17 && G.placeFor && l.filter(function (p) { return p !== who && p.id !== who.mate && person(p.mate); })[0];          // two families can begin somewhere else: js/49-yonder.js
    trip = G.leaveAs ? G.leaveAs(t, [who, person(who.mate)].concat(q && G.chance(0.7) ? [q, person(q.mate)] : []), { k: 'woe', id: w.id, name: w.name || (W ? W.the(w.k) : 'what happened') }) : null; if (!trip) return; names = trip.crew.map(person).filter(Boolean).map(function (p) { return p.name; });
    if (W) W.tell(w, t, 'leave', { names: G.list(names.slice(0, 4)), who: trip.crew });
  }
  /* The third time, they do not simply build everything up again. */
  function learn(t, e, f) {
    var W = G.WOE, way = f === 'water' ? 'stilts' : f === 'shake' ? 'thick' : f === 'wind' ? (e.ways.thick ? 'bell' : 'thick') : f === 'fire' ? 'watch' : 'bell', c = t.camp, b, s; if (e.ways[way]) way = !e.ways.bell ? 'bell' : !e.ways.watch ? 'watch' : 'keep'; e.ways[way] = G.S.tick; e.ways['by_' + f] = way;
    if (way === 'stilts') raiseUp(t); if (way === 'bell' || way === 'watch') { b = way === 'bell' ? 'warnbell' : 'lookout'; s = G.freeSpot(1, 1, way === 'bell' ? { near: { x: c.x + 3, y: c.y + 2 } } : { near: { x: c.x + G.int(-12, 12), y: c.y - G.int(8, 13) }, far: true }); if (s) { G.S.builds.push({ id: G.id(), k: b, x: s.x, y: s.y, w: 1, h: 1, tick: G.S.tick, by: null, v: G.rnd(), state: 0, town: t.id }); G.buildsChanged(); } }
    if (W) W.tell({ k: { water: 'flood', shake: 'quake', wind: 'twister', fire: 'fire', ash: 'eruption' }[f], id: G.S.tick }, t, way, { n: G.politics.count(e.met[f] || 3) }); G.emit('woe', { woe: { k: 'way', town: t.id, way: way }, what: 'learned' });
  }
  /* Homes near the river on posts. */
  function raiseUp(t) { var d = G.woeField(t, false), sea = look(t).sea < 30 ? G.woeField(t, true) : null; housesOf(t).forEach(function (b) { var it = G.item(b.k); if (!it.beds || b.k === 'leaf_bed' || b.up) return; if (lowest(b, d, t.map) < 8 || (sea && lowest(b, sea, t.map) < 11)) b.up = 1; }); }
  G.on('new', later); G.on('made', later);
  function later() { var S = G.S, t = G.hereTown && G.hereTown(); if (S && t && ways(t).stilts) raiseUp(t); }           // and so is every new one
  /* js/20-world.js asks: where does this town not build anymore? [{x, y, w, h}] */
  G.woeKeep = function () {
    var t = G.hereTown(), e = t && t.earth, out = [], d, m, x, y; if (!e || !e.ways.keep) return out; if (keepOf && keepOf.t === t && keepOf.n === G.S.builds.length) return keepOf.l; m = t.map; d = G.woeField(t, false);
    for (y = 0; y < m.h; y += 2) for (x = 0; x < m.w; x += 2) if (d[y * m.w + x] > 0 && d[y * m.w + x] < 7) out.push({ x: x, y: y, w: 2, h: 2 }); keepOf = { t: t, n: G.S.builds.length, l: out }; return out;
  };
  var keepOf = null;
  /* The day comes around again, and somebody old stands up and tells it. It has grown since last year. */
  function remember(t, q) {
    var l = folkOf(t).filter(function (p) { return G.age(p) > 34 && !p.sick && !p.guest && !p.leaving; }).sort(function (a, b) { return G.age(b) - G.age(a); }), p = l[0], W = G.WOE; q.kept++; folkOf(t).forEach(function (p) { p.need.company = Math.min(100, p.need.company + 14); if (p.bother.love) p.bother.love *= 0.6; });
    if (p && G.callMeeting) G.callMeeting(t, { kind: 'speech', how: 'sit', by: p.id, side: null, label: 'Telling how it was', at: C.DUSK - 70, to: C.DUSK + 40 });
    if (W && (q.kept === 1 || q.kept === 5 || q.kept % 10 === 0)) W.tell({ k: q.k, id: q.id, name: q.name, kept: q.kept }, t, 'day', { name: p ? p.name : 'Somebody', nth: q.kept, years: Math.max(1, Math.round(years(q.since))), who: p ? [p.id] : [] });
  }

  /* ================================================================ what people do meanwhile
     js/40-mind.js asks before anything else. Whoever has something better to do gets null. */
  G.woeIn = function (t) {
    var l = G.S.woe, i, w, best = null, bs = -1, s; if (!l || !t) return null;
    for (i = 0; i < l.length; i++) { w = l[i]; if (w.town !== t.id && !(w.falls && w.falls[t.id])) continue; s = (w.k === 'drought' ? 0 : 10) + (w.st === 'on' ? 5 : 0) + w.force; if (s > bs) { bs = s; best = w; } } return best;
  };
  function act(label, steps, more) { return Object.assign({ type: 'woe', label: label, steps: steps, i: 0, n: 0, busy: true }, more); }
  function to(b) { return ['go', b.x, b.y, b.w || 1, b.h || 1, 1]; }
  function spot(s, r) { return ['go', s.x, s.y, 1, 1, r || 0]; }
  function indoors(b) { var it = G.item(b.k); return b.town === G.hereTown().id && b.k !== 'site' && it && !b.doomed && b.k !== 'leaf_bed' && (it.beds || /^(temple|school|library|cinema|hospital|bathhouse|granary|hall_w|hall_s)$/.test(b.k)); }
  /* The house somebody can reach first. ok: which ones will do. */
  function shelter(p, ok) { var best = null, bd = 1e9; G.houses().forEach(function (b) { var d; if (!indoors(b) || (ok && !ok(b))) return; d = G.dist(p.x, p.y, b.x + b.w / 2, b.y + b.h) - (b.id === p.home ? 7 : 0); if (d < bd) { bd = d; best = b; } }); return best; }
  /* Open ground, with nothing near that could fall on somebody. */
  function clear(p, x, y, far) {
    var r, i, a, u, v, l = G.S.builds.filter(function (b) { return b.town === p.town && b.k !== 'field' && b.k !== 'stock'; }); x = x === undefined ? p.x : x; y = y === undefined ? p.y : y;
    for (r = 0; r < 11; r++) for (i = 0; i < 9; i++) { a = (i / 9 + G.hash(p.id, r, 7)) * TAU; u = Math.floor(x + Math.cos(a) * r); v = Math.floor(y + Math.sin(a) * r * 0.8); if (!G.canStand(u, v) || G.nodeAt(u, v) || l.some(function (b) { return u > b.x - (far || 2) - 1 && u < b.x + b.w + (far || 2) && v > b.y - 2 && v < b.y + b.h + (far || 2); })) continue; return { x: u, y: v }; } return null;
  }
  function kidsOf(p, max) { return p.kids.map(person).filter(function (q) { return q && q.town === p.town && !q.at && G.age(q) < max; }); }
  function say(p, icon, n) { p.say = { icon: icon, until: G.soon(n), kind: 'say' }; }
  function able(p) { var a = G.age(p); return a >= 15 && a < 68 && !p.sick && !p.preg; }
  function hungry(p) { return p.need.food < 26 || p.need.water < 26; }
  function digging(p, w) {
    var u, i, n, S = G.S; if (!w.under || !w.under.length || !able(p)) return null; for (i = 0; i < w.under.length; i++) { u = w.under[i]; if (u.id === p.id) continue; n = S.people.filter(function (q) { return q !== p && q.act && q.act.dig === u.id; }).length; if (n > 3) continue; i = person(u.id); return act('Digging ' + (i ? i.name : 'somebody') + ' out', [['go', Math.floor(u.x), Math.floor(u.y), 1, 1, 2], ['woe', 'dig', w.id, u.id]], { dig: u.id }); } return null;
  }
  /* The first thing they do when it is over: count the children. */
  function counting(p, w) {
    var l; if (G.age(p) < 18 || p.sick || p.held === w.id) return null; p.held = w.id; l = kidsOf(p, 11).filter(function (q) { return !(w.under || []).some(function (u) { return u.id === q.id; }); }); if (!l.length) return null;
    l.sort(function (a, b) { return G.dist(b.x, b.y, p.x, p.y) - G.dist(a.x, a.y, p.x, p.y); }); return act('Looking for ' + l[0].name, [['go', Math.floor(l[0].x), Math.floor(l[0].y), 1, 1, 1], ['woe', 'hold', l[0].id]]);
  }
  var ACT = {
    quake: function (p, w) {
      var now = G.S.tick, left = w.at + w.dur - now, s; if (w.st === 'after' || left <= 0) return digging(p, w) || (now < w.at + w.dur + 260 ? counting(p, w) : null);
      if (now < w.at + 12) return act('Holding on', [['woe', 'crouch', 8 + p.id % 7]]); s = clear(p); p.in = null; return act(w.dur - left < 40 ? 'Out of the house' : 'Waiting for it to stop', s ? [spot(s), ['woe', 'crouch', Math.max(6, left + p.id % 9)]] : [['woe', 'crouch', Math.max(6, left)]]);
    },
    twister: function (p, w) {
      var q, b, dx, dy, d, s; if (w.st !== 'on') return digging(p, w) || (w.hit && G.S.tick < w.at + w.dur + 220 ? counting(p, w) : null); q = G.woeSpot(w, G.S.tick); if (!q) return null; if (!w.hit) return p.woe === w.id || G.age(p) < 5 ? null : (p.woe = w.id, act('Watching the sky', [['woe', 'gaze', 60 + p.id % 40, r1(q.x), r1(q.y)]]));
      dx = p.x - q.x; dy = p.y - q.y; d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < 7) { s = clear(p, p.x + dx / d * 9, p.y + dy / d * 8, 1); if (s) return act('Running', [spot(s), ['woe', 'crouch', 14]]); }
      b = shelter(p, function (b) { for (var i = 0; i < w.path.length; i += 2) if (Math.abs(w.path[i] - b.x - b.w / 2) < w.wide + 2 && Math.abs(w.path[i + 1] - b.y - b.h / 2) < w.wide + 2) return false; return true; }); if (b) return act(G.WOE ? G.WOE.pick(G.WOE.INSIDE) : 'Inside', [to(b), ['do', 'enter', b.id], ['woe', 'wait', w.id], ['do', 'leave']]);
      return act('Flat on the ground', [['woe', 'crouch', 30]]);
    },
    storm: function (p, w) { var b; if (w.st !== 'on' || hungry(p) || G.date().t > C.NIGHT) return null; b = shelter(p); return b ? act(G.WOE ? G.WOE.pick(G.WOE.INSIDE) : 'Inside', [to(b), ['do', 'enter', b.id], ['woe', 'wait', w.id, 90], ['do', 'leave']]) : null; },
    slide: function (p, w) { var q, s, a = w.way; if (w.st !== 'on') return digging(p, w) || (G.S.tick < w.at + w.dur + 200 ? counting(p, w) : null); q = beside(w, p.x, p.y); if (q.off > w.wide + 3 || q.down < -0.2 || q.down > 1.4) return null; s = clear(p, p.x - (a[3] - a[1]) * 0.5 * (p.id % 2 ? 1 : -1), p.y + (a[2] - a[0]) * 0.5 * (p.id % 2 ? 1 : -1), 1); p.in = null; return s ? act('Running', [spot(s), ['woe', 'crouch', 16]]) : null; },
    flood: function (p, w) {
      var d, m, b, s, lvl, t = G.hereTown(), i, x, y, r; if (w.st !== 'on') return w.k === 'wave' ? digging(p, w) || (G.S.tick < w.at + w.dur + 200 ? counting(p, w) : null) : null; if (hungry(p) && G.S.tick > w.at + 200) return null; d = G.woeField(t, w.k === 'wave'); m = t.map; lvl = w.high + 1; b = p.home && build(p.home);
      if (b && (b.up || lowest(b, d, m) > lvl) && w.k !== 'wave') { if (G.date().t > C.NIGHT - 20) return null; return p.woe === w.id && G.chance(0.6) ? null : (p.woe = w.id, act('Watching the water from the door', [to(b), ['do', 'enter', b.id], ['woe', 'wait', w.id, 70], ['do', 'leave']])); }
      i = Math.floor(p.y) * m.w + Math.floor(p.x); if (d[i] > lvl + 1 && G.dist(p.x, p.y, t.camp.x, t.camp.y) < 30) return w.k === 'flood' && G.S.tick > w.at + 120 ? null : act(G.WOE ? G.WOE.pick(G.WOE.HILL) : 'On dry ground', [['woe', 'crouch', 50 + p.id % 30]]);
      for (r = 2; r < 34; r++) for (i = 0; i < 12; i++) { x = Math.floor(p.x + Math.cos((i / 12 + p.id * 0.13) * TAU) * r); y = Math.floor(p.y + Math.sin((i / 12 + p.id * 0.13) * TAU) * r * 0.9); if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1 || d[y * m.w + x] < lvl + 1.2 || !G.canStand(x, y)) continue; s = { x: x, y: y }; r = 99; break; }
      return s ? act(kidsOf(p, 9).length ? 'Carrying the little ones uphill' : G.WOE ? G.WOE.pick(G.WOE.UPHILL) : 'Uphill', [spot(s, 1), ['woe', 'crouch', 60 + p.id % 40]]) : null;
    },
    fire: function (p, w) {
      var S = G.S, q, h, s, now = S.tick, e, n, i, c = G.hereTown().camp; if (w.st !== 'on' || p.sick || G.age(p) < 5) return null; for (i = 0; i < w.burns.length; i++) { e = w.burns[i]; if (e[0] <= now && e[0] + e[2] > now && (n = G.nodeById(e[1])) && (!q || G.dist(n.x, n.y, c.x, c.y) < G.dist(q.x, q.y, c.x, c.y) + G.hash(p.id, i, 3) * 6 - 3)) q = n; } if (!q) return null;
      if (!able(p) || p.id % 7 === 0) return p.woe === w.id ? null : (p.woe = w.id, act('Watching from far away', [['woe', 'gaze', 90, q.x, q.y]])); if (p.need.water < 20 || p.need.food < 20) return null;
      h = G.waterNear(q.x, q.y); s = clear(p, q.x + (h ? G.clamp(h.x - q.x, -4, 4) : 0), q.y + (h ? G.clamp(h.y - q.y, -4, 4) : 3), 0); if (!h || !s) return null; return act('Carrying water', [spot(h), ['woe', 'fill', 9], spot(s, 1), ['woe', 'pour', q.x, q.y]]);
    },
    blizzard: function (p, w) {
      var b, S = G.S; if (w.st !== 'on') return null; if (w.astray === p.id && S.tick < w.at + 200) return act('Which way was it', [['woe', 'lost', 30]]); if (hungry(p) || G.date().t > C.NIGHT - 6 || G.date().t < 20 || p.need.warm < 24 && p.in) return null; b = p.home && build(p.home); if (!b || !indoors(b)) b = shelter(p); if (!b) return null;
      return act(G.WOE ? G.WOE.pick(G.WOE.SNOWED) : 'Inside', [to(b), ['do', 'enter', b.id], ['woe', 'wait', w.id, 80 + p.id % 40], ['do', 'leave']]);
    },
    eruption: function (p, w) {
      var n = (w.falls || {})[p.town] || 0, q, c, b; if (w.st !== 'on' || G.age(p) < 5) return null; if (p.woe !== w.id) { p.woe = w.id; q = peak(w.peak); c = campOf(G.hereTown()); return act('Looking at the mountain', [['woe', 'gaze', 50 + p.id % 50, p.x + P.dx(c.x, q.x), p.y + q.y - c.y]]); }
      if (n < 0.3 || hungry(p) || G.date().t > C.NIGHT - 6 || G.date().t < 20 || !G.chance(0.75)) return null; b = shelter(p); return b ? act(G.WOE ? G.WOE.pick(G.WOE.ASHEN) : 'Inside', [to(b), ['do', 'enter', b.id], ['woe', 'wait', w.id, 90], ['do', 'leave']]) : null;
    }
  };
  ACT.wave = ACT.flood; ACT.tremor = function (p, w) { return w.st !== 'on' || p.woe === w.id || p.pose === 'sleep' ? null : (p.woe = w.id, act('Standing very still', [['woe', 'crouch', 16 + p.id % 9]])); };
  G.woeAct = function (p) {
    var w = G.woeIn(G.hereTown()), u, i; if (!w || w.st === 'signs' || !ACT[w.k]) return null;
    for (u = w.under || [], i = 0; i < u.length; i++) if (u[i].id === p.id) { p.in = u[i].b; return act('Under the beams, knocking', [['woe', 'under', w.id]]); }
    if (fighting(G.hereTown())) return null; return dice(function () { return ACT[w.k](p, w); });
  };
  function face(p, x, y) { var dx = G.dx(p.x, x), dy = y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }
  function woe(id) { return G.byId(G.S.woe || [], id); }
  /* One tick of one of these steps: 0 goes on, 1 is done, -1 gives up. */
  var STEP = {
    crouch: function (p, a, s) { p.pose = 'sit'; p.tool = null; return ++a.n >= s[2] ? 1 : 0; },
    wait: function (p, a, s) { var w = woe(s[2]); p.pose = 'sit'; a.n++; return !w || w.st !== 'on' || (s[3] && a.n > s[3]) || p.need.food < 18 || p.need.water < 18 ? 1 : 0; },
    gaze: function (p, a, s) { p.pose = a.n < 12 ? 'think' : 'stand'; p.tool = null; p.in = null; face(p, s[3], s[4]); if (a.n === 8) say(p, 'ui_question', 34); return ++a.n >= s[2] ? 1 : 0; },
    under: function (p, a, s) { var w = woe(s[2]), u = w && (w.under || []).filter(function (q) { return q.id === p.id; })[0]; if (!u) return 1; p.in = u.b; p.pose = 'sit'; if (++a.n % 46 === 10) G.fx('puff', u.x, u.y - 0.4); return 0; },
    dig: function (p, a, s) {
      var w = woe(s[2]), u = w && (w.under || []).filter(function (q) { return q.id === s[3]; })[0]; if (!u) return 1; p.pose = 'work'; p.tool = G.toolFor('dig').id || G.toolFor('mine').id || null; face(p, u.x, u.y); u.dug += 0.0062; u.by = u.by || []; if (u.by.indexOf(p.id) < 0) u.by.push(p.id);
      if (++a.n % 14 === 5) { G.fx('chip', u.x, u.y - 0.3, 'stone'); G.fx('puff', u.x, u.y - 0.2); } return a.n > 220 ? 1 : 0;
    },
    hold: function (p, a, s) { var q = person(s[2]); if (!q) return 1; p.pose = 'talk'; face(p, q.x, q.y); if (a.n === 4) { G.fx('heart', p.x, p.y - 1.1); G.bond(p, q, 6); q.need.company = 100; } return ++a.n >= 26 ? 1 : 0; },
    fill: function (p, a, s) { p.pose = 'work'; p.tool = 'ui_water'; if (a.n === 4) G.fx('splash', p.x, p.y); return ++a.n >= s[2] ? 1 : 0; },
    pour: function (p, a, s) { p.pose = 'work'; p.tool = 'ui_water'; face(p, s[2], s[3]); if (a.n === 5) { G.fx('splash', s[2] + 0.5, s[3] + 0.4); G.fx('puff', s[2] + 0.5, s[3]); } return ++a.n >= 11 ? 1 : 0; },
    lost: function (p, a, s) { p.pose = 'stand'; p.dir = (a.n >> 3) & 3; if (a.n === 2) say(p, 'ui_question', 26); return ++a.n >= s[2] ? 1 : 0; }
  };
  G.woeStep = function (p, a, s) { return STEP[s[1]] ? STEP[s[1]](p, a, s) : 1; };

  /* ================================================================ for the display and the panels */
  /* How much the ground under a town shakes at this tick, 0..1, and how much ash falls. */
  G.woeShake = function (t, tick) {
    var l = G.S.woe, i, j, w, q, u, k, v = 0; if (!l) return 0; for (i = 0; i < l.length; i++) { w = l[i]; if (!w.shakes || (w.town !== t.id && !(w.falls && w.falls[t.id]))) continue; for (j = 0; j < w.shakes.length; j++) { q = w.shakes[j]; u = (tick - q[0]) / q[1]; if (u < 0 || u > 1) continue; k = q[2] * Math.min(1, u * 7) * (1 - Math.max(0, u - 0.45) / 0.55) * (w.falls ? 0.4 + (w.falls[t.id] || 0) : 1) * (w.fade ? 0.3 : 1); v = Math.max(v, k); } } return Math.min(1, v);
  };
  G.ashOn = function (t) { return (t.earth && t.earth.ash && t.earth.ash.n) || 0; };
  /* 0 up to what will have fallen in the end, while a mountain is at work. */
  G.ashFalling = function (t, tick) { var l = G.S.woe, i, w, n; for (i = 0; l && i < l.length; i++) { w = l[i]; if (w.k !== 'eruption' || w.st !== 'on' || !(n = w.falls[t.id])) continue; return { woe: w, n: n, u: G.clamp((tick - w.at) / w.dur, 0, 1) }; } return null; };
  /* js/30-people.js: how somebody's last sentence begins, or null if it was something else. */
  G.woeEnds = function (why) { return G.WOE ? G.WOE.ends(why) : null; };

  /* ================================================================ the switch */
  G.woesAllowed = function () { return !(G.S && G.S.calm); };
  G.allowWoes = function (yes) {
    var S = G.S; S.calm = !yes; ready(); if (!yes) S.woe.forEach(function (w) { if (w.fade) return; w.fade = S.tick; w.plan = w.plan.filter(function (e) { return e[1] === 'land' || (e[1] === 'char' && w.burns && w.burns.some(function (b) { return b[1] === e[2] && b[0] <= S.tick; })); }); if (w.burns) w.burns = w.burns.filter(function (b) { return b[0] <= S.tick; }).map(function (b) { return [b[0], b[1], Math.min(b[2], S.tick - b[0] + 40)]; }); if (w.roofs) w.roofs = [];
      if (w.st === 'signs') { S.woe = S.woe.filter(function (q) { return q !== w; }); return; } if (w.shakes) w.shakes = w.shakes.filter(function (q) { return q[0] <= S.tick; }); if (w.k !== 'drought' && w.st === 'on') w.dur = Math.min(w.dur, S.tick - w.at + (w.k === 'flood' || w.k === 'wave' ? 135 : 60)); w.rest = 20; if (w.k === 'blizzard' || w.k === 'storm') S.sky.until = Math.min(S.sky.until, S.tick + 60); });
    G.emit('woe', { woe: null, what: 'switch' });
  };
  /* Two small things a town may put up when it has had enough: js/65-builds-10.js has the pictures. */
  function parts() {
    var all = G.PART = G.PART || {}; function part(id, name, does) { all[id] = all[id] || { id: id, name: name, kind: 'place', era: 0, want: 'safe', uses: {}, with: [], at: null, needs: [], makes: 1, w: 1, h: 1, on: 'edge', fx: {}, part: true, does: does }; }
    part('warnbell', 'Warning bell', 'Whoever sees it coming pulls the rope. Fewer people get hurt when everybody knows in time.'); part('lookout', 'Lookout', 'Somebody sits up there and looks around, so that nothing comes as a surprise.');
  }
  parts();
  G.on('loaded', function () { var S = G.S; parts(); if (!S) return; if (!Array.isArray(S.woes)) S.woes = []; if (!Array.isArray(S.woe)) S.woe = []; if (!Array.isArray(S.peaks)) S.peaks = []; });
})();
