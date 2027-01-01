/* Garden of Two — the boats of a town on its water: whoever rows sits in the boat and dips the paddle, there is a small wake behind it, and a boat lies on a rope where somebody has got out, and not at its old place.
   js/42-boats.js knows where all of them are. Here they are only drawn, and heard: nothing in here changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, B = G.boats; if (!K || !V.more || !V.more.move || !B) return;                   // no display here
  var T = K.T, clock = K.clock, part = 1, recs = new Map(), pics = new Map(), stamp = 0, rowing = new Map(), draw = V.draw;
  V.draw = function (alpha, now) { part = alpha === undefined ? 1 : alpha; draw(alpha, now); };
  /* rim: the row of the picture at which people disappear behind the side of the boat. seat: how many rows of them do not show, from where they sit. low: how far below the middle of the boat its picture ends, out on the water. water: the row where a paddle goes in.
     at: where they sit, the one with the paddle or at the helm first, bow to the left. */
  var LOOK = { canoe: { rim: 14, seat: 0, water: 25, low: 10, at: [[30], [36, 18], [39, 27, 15]] }, sailboat: { rim: 62, seat: 1, water: 78, low: 13, at: [[51], [51, 21], [52, 24, 13], [54, 24, 13, 43], [55, 24, 13, 44, 34]] }, raft: { rim: 6, seat: 0, water: 20, low: 9, at: [[28], [33, 15]] } };
  function safe(fn) { try { return fn(); } catch (e) { if (G.view.oops) G.view.oops(e); return null; } }
  function kept(key, make) { var c = pics.get(key); if (c !== undefined) return c; if (pics.size > 260) pics.clear(); c = safe(make) || null; pics.set(key, c); return c; }
  function cut(img, x, y, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h); return c; }

  /* Three logs and two ropes, and one hopes for the best. */
  function raftPx(f) {
    var p = new G.Px(48, 24), i, y; for (i = 0; i < 4; i++) { y = 2 + i * 4; p.logs(2 + (i & 1) * 2, y, 42, 4, { seed: 3 + i }).rect(1 + (i & 1) * 2, y, 3, 4, 'd').rect(1 + (i & 1) * 2, y, 3, 1, 'E').set(2 + (i & 1) * 2, y + 2, 'b').rect(1 + (i & 1) * 2, y + 3, 3, 1, 'b'); }
    [9, 36].forEach(function (x) { for (y = 1; y < 19; y++) p.set(x, y, y % 3 ? 'E' : 'd').set(x + 1, y, y % 3 === 1 ? 'c' : 'e').set(x + 2, y, 'b'); }); p.outline(); for (i = 2; i < 46; i++) p.set(i, 20, (i + f * 3) % 11 < 5 ? 'w' : (i + f * 3) % 11 < 8 ? 'O' : 'o'); for (i = 6; i < 42; i++) if ((i + f * 3) % 11 < 6) p.set(i, 21, 'O'); return p;
  }
  /* Pictures of boats are drawn with the bow to the left and the light from the left. One that goes to the right is turned around, and lit anew: brighter toward the stern, darker toward the bow. The sails stay as they are: they are full of wind from behind. */
  var LIT = G._.brush.LIT, SHADE = G._.brush.SHADE, WOOD = 'abcdeE', PAINT = 'pqrsSVWtJuvxXlmnoOfDFH';
  function turned(px, rim, low) { var q = px.flip(), x, y, i, c, n; for (y = 0; y < low; y++) for (x = 0; x < q.w; x++) { c = q.d[y * q.w + x]; if (c === '.' || (WOOD.indexOf(c) < 0 && (y < rim || PAINT.indexOf(c) < 0))) continue; if (y < rim - 12 && x > 12 && x < q.w - 12) continue; n = Math.round((x / q.w - 0.5) * -2.7 + (G._.brush.noise(x / 9, y / 3.4, 7) - 0.5) * 1.5); for (i = 0; i < Math.abs(n); i++) c = (n > 0 ? LIT : SHADE)[c] || c; if (c !== 'k') q.d[y * q.w + x] = c; } return q; }
  function hull(b, f, bare, right) {                                         // bare: under way, the sail is up and the paddle in somebody's hands
    return kept('h' + b.k + (b.k === 'raft' ? '' : Math.floor((b.v || 0) * 4)) + f + (K.sky.dark > 0.5 ? 'n' : '') + (bare ? 'b' : '') + (right ? 'r' : ''), function () { var o; if (b.k === 'raft') return (right ? raftPx(f).flip() : raftPx(f)).canvas(); o = { frame: f, season: 1, night: K.sky.dark > 0.5, state: bare ? 2 : 0, v: b.v || 0 }; return right ? turned(G._.buildPx(b.k, o), LOOK[b.k] ? LOOK[b.k].rim : 74, LOOK[b.k] ? LOOK[b.k].water - 1 : 100).canvas() : G._.buildArt(b.k, o); });
  }
  /* A paddle in its eight pictures of one stroke, to the left: where its blade is, counted from the hands, which lie in the pixel (24, 12): it goes in in front, comes back through the water, and swings forward through the air, dripping. And the pole for a raft. */
  var BLADE = [[-9, 9], [-9, 13], [-3, 15], [4, 14], [9, 11], [9, 6], [2, 6], [-6, 7]];
  function paddle(f, right) {
    return kept('p' + f + (right ? 'r' : ''), function () {
      var p = new G.Px(48, 34), b = BLADE[f], n = Math.hypot(b[0], b[1]), m = right ? -1 : 1, X = right ? 23 : 24, x = b[0] / n * m, y = b[1] / n; p.limb([[X - x * 5, 12 - y * 5], [X + b[0] * m * 0.72, 12 + b[1] * 0.72]], 2, ['E', 'e', 'c']); p.rect(X - Math.round(x * 5) - 1, 12 - Math.round(y * 5) - 1, 3, 2, 'd').limb([[X + b[0] * m * 0.72, 12 + b[1] * 0.72], [X + b[0] * m * 1.2, 12 + b[1] * 1.2]], 4, ['E', 'e', 'c']); p.outline();
      if (f > 4 || f === 0) { x = Math.round(X + b[0] * m * 1.2); y = Math.round(12 + b[1] * 1.2); p.set(x, y + 3 + f % 3, 'O').set(x - m * 2, y + 5 + f % 2, 'o'); } return p.canvas();
    });
  }
  function pole(down, right) { return kept('l' + down + (right ? 'r' : ''), function () { var p = new G.Px(16, 48), m = right ? -1 : 1, X = right ? 15 : 0; p.limb([[X + m * 12, 1], [X + m * (3 + down * 2), 46]], 2, ['E', 'e', 'c']); return p.outline().canvas(); }); }
  function post() { return kept('post', function () { return new G.Px(7, 13).rect(2, 2, 3, 9, 'c').rect(2, 2, 1, 9, 'e').rect(4, 2, 1, 9, 'b').rect(2, 1, 3, 1, 'E').rect(1, 5, 5, 1, 'E').outline().set(1, 11, 'O').set(5, 11, 'O').canvas(); }); }
  function peg() { return kept('peg', function () { return new G.Px(5, 7).rect(1, 1, 2, 5, 'd').set(1, 1, 'E').outline().canvas(); }); }
  /* Somebody in a boat, and of them what one sees over its side: hid rows of them do not show, counted from where they sit or stand. */
  function bust(r, move, dir, frame, hid) {
    return kept(r.id + '|' + r.look + '|' + move + dir + frame + '|' + hid, function () { var p = Object.create(r.p), img, c; p.tool = p.carry = p.umbrella = null; img = G._.personArt(p, { move: move, dir: dir, frame: frame, stage: r.stage, ribbon: r.ribbon }); if (hid === undefined) return img; c = cut(img, 0, 0, img.width, Math.max(1, Math.min(img.height, img.fy - hid))); c.fx = img.fx; c.fy = img.fy; return c; });
  }
  var REST = [0, 0, 1, 1, 0, 0, 1, 3, 3, 3, 0, 1, 1, 0, 2, 0, 1, 4, 4, 4, 0, 0];

  function rec(b) { var r = recs.get(b.id); if (!r) { r = { id: b.id, b: b, x: 0, y: 0, left: true, off: G.hash(b.id, 4, 91) * 5000, fresh: true, crew: [], prop: { type: 'prop', foot: 0, draw: show }, trip: { on: false, x: 0, y: 0, up: 0, right: false, ride: null } }; r.prop.r = r; r.trip.ride = r.prop; recs.set(b.id, r); } r.b = b; return r; }
  /* Foam at the bow, and behind the stern small crests that spread to both sides, grow pale and are gone. a: 1 the bow is on the left */
  function wake(x, y, w, a, big) {
    var cx = K.ctx(), n = big ? 22 : 13, i, k, t, d, s, l; for (i = 0; i < n; i++) { k = clock.life / (big ? 2600 : 1900) + i / n; t = k - Math.floor(k); s = G.hash(i, Math.floor(k), 93); d = w * 0.36 + t * (big ? 72 : 46); l = Math.max(1, Math.round((2 + s * 5) * (1 - t * 0.6))); cx.fillStyle = G.PAL[t < 0.28 ? 'w' : t < 0.62 ? 'O' : 'o']; K.dot(Math.round(x + a * d - l / 2), Math.round(y - 3 + (i & 1 ? 1 : -1) * (0.6 + t * (big ? 9 : 6)) * (0.35 + s * 0.8)), l, 1); }
    cx.fillStyle = G.PAL.w; i = Math.floor(clock.life / 150) & 3; K.dot(Math.round(x - a * w * 0.43) - 1, y - 4 - [0, 2, 3, 1][i], 2, 1); K.dot(Math.round(x - a * w * 0.4) - 2, y - 2, 5, 1); cx.fillStyle = G.PAL.O; K.dot(Math.round(x - a * w * 0.46) - 1, y - 2, 3, 1); if (i > 1) K.dot(Math.round(x - a * w * 0.47), y - 6 - i, 1, 1);
  }
  function show(q) {
    var r = q.r, b = r.b, l = LOOK[b.k], calm = K.calm(), rides = r.moves, right = !r.left, dir = right ? 3 : 2, m = right ? -1 : 1, f = calm ? 0 : Math.floor((rides ? K.beat(170) : clock.life / 330) + r.off / 330) & 3, n = r.crew.length, img = hull(b, f, n > 0, right), w = img.width, at = l.at[Math.min(n, l.at.length) - 1], bob = calm ? 0 : Math.round(Math.sin((clock.life + r.off) / (rides ? 420 : 800)) * (rides ? 1 : 0.7)), x, y, i, p, s, u, h, stroke, sit, cx = K.ctx();
    x = Math.round(r.x - w / 2); y = Math.round(r.y - img.height) + bob; if (r.tie) rope(r, x, y, img, l); if (rides) wake(Math.round(r.x), Math.round(r.y), w, m, false); K.put(img, x, y);
    for (i = n - 1; i >= 0; i--) {                                           // whoever has the paddle sits in front of everybody else
      p = r.crew[i]; u = at[Math.min(i, at.length - 1)]; if (right) u = w - 1 - u; stroke = i === 0 && b.k !== 'sailboat' ? (rides && !calm ? Math.floor(K.beat(150) + r.off / 150) & 7 : 5) : -1; sit = calm ? 0 : REST[Math.floor((clock.life + r.off * (i + 1)) / 330) % REST.length];
      if (b.k === 'raft') { h = stroke >= 0 ? bust(p, 'pull', dir, stroke) : bust(p, 'sit', dir, sit % 5); if (h) K.put(h, x + u - h.fx, y + 13 - h.fy); if (stroke >= 0) { h = pole(stroke < 4 ? 1 : 0, right); K.put(h, x + u + (right ? 3 : -18), y - 26 + (stroke < 4 ? 3 : 0)); } continue; }
      h = stroke >= 0 ? bust(p, 'row', dir, stroke, l.seat) : b.k === 'sailboat' && i === 0 ? bust(p, 'drive', dir, calm ? 0 : Math.floor((clock.life + r.off) / 180) & 7, l.seat) : bust(p, 'bench', dir, sit, l.seat + (p.stage === 'child' ? 0 : 1)); if (h) K.put(h, x + u - h.fx, y + l.rim - h.height);
      if (stroke >= 0) { s = G._.handSpot(p.p, { move: 'row', dir: dir, frame: stroke, stage: p.stage }); if (s) { K.put(paddle(stroke, right), x + u + Math.round(s.fx) - (right ? 23 : 24), y + l.rim + l.seat + Math.round(s.fy) - 12); if (rides && !calm && stroke > 0 && stroke < 5) { u = x + u + Math.round(s.fx + BLADE[stroke][0] * 1.1 * m); cx.fillStyle = G.PAL.w; K.dot(u - 3, y + l.water, 7, 1); cx.fillStyle = G.PAL.O; K.dot(u - 5 - (stroke & 1), y + l.water + 1, 3, 1); K.dot(u + 3, y + l.water + 1, 3 + (stroke & 1), 1); if (stroke === 1) { K.dot(u - 2, y + l.water - 2, 1, 1); K.dot(u + 2, y + l.water - 3, 1, 1); } } } }
      else if (b.k === 'sailboat' && i === 0) { s = G._.handSpot(p.p, { move: 'drive', dir: dir, frame: 0, stage: p.stage }); if (s) { cx.fillStyle = G.PAL.e; for (u = 0; u < 12; u++) K.dot(x + (right ? w - 1 - at[0] : at[0]) + Math.round(s.fx) + m * u, y + l.rim + l.seat + Math.round(s.fy + u * 0.34), 1, 1); cx.fillStyle = G.PAL.c; for (u = 0; u < 12; u++) K.dot(x + (right ? w - 1 - at[0] : at[0]) + Math.round(s.fx) + m * u, y + l.rim + l.seat + Math.round(s.fy + u * 0.34) + 1, 1, 1); } }          // the hand on the helm
      if (p.p.carry && p.p.carry.id && i === 0) { h = K.held(p.p.carry.id); if (h) K.put(h, x + (r.left ? 5 : w - 17), y + l.rim - 9); }
    }
    if (K.sky.dark > 0.4 && b.k === 'sailboat') lamps.push([x + (right ? w - 60 : 60), y + 40, 34]);
  }
  /* The lantern at the stern shines at night. */
  var lamps = [], lights = V.more.lights; V.more.lights = function () { var i; if (lights) lights(); for (i = 0; i < lamps.length; i++) K.glow(lamps[i][0], lamps[i][1], lamps[i][2], false, false, i); lamps.length = 0; };
  /* A great ship at sea: full sails, long flags, sailors on deck (they are in its picture), foam all along it. */
  function sails(q) {
    var t = q.trip, right = t.face > 0, calm = K.calm(), b = { k: t.k, v: G.hash(t.home || 0, 3, 5) }, f = calm ? 0 : Math.floor(K.beat(210) + t.id) & 3, img = hull(b, f, true, right), y = Math.round(q.y - img.height + 4) + (calm ? 0 : Math.round(Math.sin(clock.life / 520 + t.id) * 1.2)), x = Math.round(q.x - img.width / 2); if (!img) return false;
    wake(Math.round(q.x), Math.round(q.y) + 3, img.width, right ? -1 : 1, true); K.put(img, x, y); if (K.sky.dark > 0.4) lamps.push([x + (right ? img.width - 86 : 86), y + 44, 40]); return true;
  }
  /* A rope from the bow to a peg on dry land. */
  function rope(r, x, y, img, l) {
    var t = r.tie, x0 = r.x, y0 = y + l.rim + 2, n = Math.max(2, Math.round(Math.sqrt((t[0] - x0) * (t[0] - x0) + (t[1] - y0) * (t[1] - y0)) / 2)), i, k, cx = K.ctx(); K.put(peg(), Math.round(t[0]) - 2, Math.round(t[1]) - 6);
    cx.fillStyle = G.PAL.d; for (i = 0; i <= n; i++) { k = i / n; K.dot(Math.round(x0 + (t[0] - x0) * k), Math.round(y0 + (t[1] - 4 - y0) * k + Math.sin(k * Math.PI) * 3), 1, 1); }
  }
  function tieOf(b) {
    var i, d, x, y; if (!b.lies) return null; for (i = 0; i < 8; i++) { d = [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]][i]; x = b.lies[0] + d[0]; y = b.lies[1] + d[1]; if (G.canStand(x, y) && G.tileAt(x, y) !== G.T.SHALLOW) return [(x + 0.5 - d[0] * 0.25) * T, (y + 0.7 - d[1] * 0.2) * T]; } return null;
  }

  /* ================================================================ once a picture */
  var move = V.more.move;
  function look(dt) {
    var S = G.S, t = G.hereTown && G.hereTown(), l, i, j, b, r, d, e, x, y, k, low, away, p, was; rowing.clear(); if (!S || !t || t.id !== G.focus) return; l = B.fleet(); if (!l.length) return; stamp++;
    for (i = 0; i < l.length; i++) {
      b = l[i]; r = rec(b); d = b.ride; r.mark = stamp; r.crew.length = 0; r.moves = false; away = !!(d || b.lies); e = b.w ? K.things.get(b.id) : null; was = r.trip.on;
      if (e) { if (e.trip !== r.trip) e.trip = r.trip; r.trip.on = away; } if (!away) { r.fresh = true; r.tie = null; continue; }
      if (d) { x = d.px + G.dx(d.px, d.x) * part; y = d.py + (d.y - d.py) * part; } else { x = b.lies[0] + 0.5; y = b.lies[1] + 0.5; }
      k = b.w ? Math.min(1, G.dist(x, y, b.x + b.w / 2, b.y + b.h / 2) / 1.6) : 1; low = LOOK[b.k].low; low = b.w ? b.h * T / 2 + (low - b.h * T / 2) * k : low; x *= T; y = y * T + low;
      if (r.fresh || Math.abs(x - r.x) + Math.abs(y - r.y) > 60 || !clock.n) { r.x = x; r.y = y; r.fresh = false; } else { k = 1 - Math.exp(-dt / 130 * G.clamp(clock.n, 1, 8)); r.x += (x - r.x) * k; r.y += (y - r.y) * k; }
      if (d) { r.moves = d.inn >= B.INN && !d.out; if (d.dir === 2) r.left = true; else if (d.dir === 3) r.left = false; if (d.inn >= B.INN && !d.out) for (j = 0; j < d.who.length; j++) { p = K.folk.get(d.who[j][0]); if (!p || p.p.boat !== b.id) continue; if (p.id === d.by) r.crew.unshift(p); else r.crew.push(p); rowing.set(p.id, p.id === d.by ? 1 : 2); } r.tie = null; }
      else { if (!r.tie || r.tieOf !== b.lies[0] + ',' + b.lies[1]) { r.tie = tieOf(b); r.tieOf = b.lies[0] + ',' + b.lies[1]; } r.left = r.tie ? r.tie[0] <= r.x : r.left; }
      if (!inView(r.x, r.y)) { if (!e) continue; } r.prop.foot = r.y - 2;
      if (e) { r.trip.x = r.x - e.mid; r.trip.y = r.y - e.base; r.trip.right = !r.left; if (!was) K.add(r.prop); if (inView(e.mid, e.base)) { posts(r, e); } } else K.add(r.prop);
    }
    if (recs.size > 60) recs.forEach(function (q, id) { if (q.mark !== stamp) recs.delete(id); });
  }
  /* ---- journeys (js/48-voyage.js) ---- */
  var voyages = new Map();
  function aboard(p) { var s = G.stage ? G.stage(p) : 'adult'; return { id: p.id, p: p, stage: s, look: [s, p.wear && p.wear.id, p.head, p.feet, p.look && p.look.hair].join('.') }; }
  /* A canoe, a sailboat or a ship on the open water, with everybody who sits in it. js/70-view.js asks before it draws a boat. */
  function voyage(q) {
    var t = q.trip, r; if (t.k === 'ship') return sails(q); if (!LOOK[t.k]) return false; r = voyages.get(t.id); if (!r) { if (voyages.size > 30) voyages.clear(); r = { b: { k: t.k, v: 0.5 }, off: G.hash(t.id, 4, 91) * 5000, crew: [], left: true, tie: null, at: -1 }; voyages.set(t.id, r); }
    if (r.at !== t.crew.length) { r.at = t.crew.length; r.crew = t.crew.map(function (id) { return G.byId(G.S.people, id); }).filter(function (p) { return p && G.age(p) >= 2; }).slice(0, LOOK[t.k].at.length).map(aboard); } r.x = q.x; r.y = q.y + 4; r.moves = true; r.left = t.face < 0; show({ r: r }); return true;
  }
  /* While they walk on, the boat waits where they went ashore. */
  function waiting() {
    var l = G.S.trips, M = K.map(), i, t, r, x, y; if (!l || !M || !G.P) return; for (i = 0; i < l.length; i++) {
      t = l[i]; if (!t.anchor || t.sea || !t.ship || (t.st === 'back' && !t.legs.some(function (g, k) { return g.sea && k >= t.leg; }))) continue; x = G.P.dx(G.P.wrap((M.cx || 0) * G.P.CW), t.anchor.x) * T; y = (t.anchor.y - (M.cy || 0) * G.P.CH) * T; if (!inView(x, y)) continue;
      r = recs.get('t' + t.id); if (!r) { r = { b: { k: t.k, v: 0.5 }, off: G.hash(t.id, 4, 91) * 5000, crew: [], left: true, tie: null, moves: false, prop: { type: 'prop', foot: 0, draw: LOOK[t.k] ? show : great } }; r.prop.r = r; recs.set('t' + t.id, r); } r.mark = stamp; r.x = x; r.y = y + 8; r.prop.foot = r.y; K.add(r.prop);
    }
  }
  function great(q) {
    var r = q.r, dark = K.sky.dark > 0.5, f = K.calm() ? 0 : Math.floor((clock.life + r.off) / 420) & 3, img = kept(r.b.k + f + K.season() + (dark ? 'n' : ''), function () { return G._.buildArt(r.b.k, { frame: f, season: r.b.k === 'airplane' ? K.season() : 1, night: dark, state: 0, v: 0.5 }); }), x, y; if (!img) return;
    x = Math.round(r.x - img.width / 2); y = Math.round(r.y - img.height) + (K.calm() || r.b.k === 'airplane' ? 0 : Math.round(Math.sin((clock.life + r.off) / 900))); K.put(img, x, y); [0, 1].forEach(function (i) { var p = (G.art.builds[r.b.k].parts || [])[i]; if (p) K.put(G._.partArt(r.b.k, i, K.calm() ? 0 : Math.floor(clock.life / p.ms) % p.n, { season: 1, night: dark, state: 0, v: 0.5 }), x + p.x, y + p.y); });          // its flags
  }
  function inView(x, y) { var s = K.see; return x > s.x0 - 40 && x < s.x1 + 40 && y > s.y0 - 10 && y < s.y1 + 66; }
  /* Where it belongs there are two posts, and nothing between them. */
  function posts(r, e) { var q = r.posts || (r.posts = { type: 'prop', foot: 0, draw: drawPosts }); q.e = e; q.foot = e.base - 3; K.add(q); }
  function drawPosts(q) { var e = q.e, w = e.o.w * T; K.put(post(), Math.round(e.mid - w / 2) + 3, e.base - 14); K.put(post(), Math.round(e.mid + w / 2) - 10, e.base - 14); }
  V.more.move = function (dt) { move(dt); look(dt); waiting(); };
  /* js/70-view.js asks before it draws somebody: whoever sits in a boat is drawn with it. */
  V.boats = { person: function (r) { return rowing.has(r.id) && !r.p.at; }, voyage: voyage, recs: recs };

  /* An oar: wood creaks, the blade goes in. The others in the boat are quiet, and a sail does it by itself. */
  var soundOf = G._.soundOf; if (soundOf) G._.soundOf = function (p, beat) { var k, b; if (!p.boat) return soundOf(p, beat); k = rowing.get(p.id); b = k === 1 ? B.boat(p.boat) : null; return b && b.k !== 'sailboat' ? 'row' : null; };
})();
