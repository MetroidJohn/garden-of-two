/* Garden of Two — the boats of a town on its water: whoever rows sits in the boat and dips the paddle, there is a small wake behind it, and a boat lies on a rope where somebody has got out, and not at its old place.
   js/42-boats.js knows where all of them are. Here they are only drawn, and heard: nothing in here changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, B = G.boats; if (!K || !V.more || !V.more.move || !B) return;                   // no display here
  var T = K.T, clock = K.clock, part = 1, recs = new Map(), pics = new Map(), stamp = 0, rowing = new Map(), draw = V.draw;
  V.draw = function (alpha, now) { part = alpha === undefined ? 1 : alpha; draw(alpha, now); };
  /* rim: the row of the picture at which people disappear behind the side of the boat. low: how far below the middle of the boat its picture ends, out on the water. at: where they sit, the one with the paddle first, bow to the left. */
  var LOOK = { canoe: { rim: 14, low: 10, at: [[31], [36, 18], [39, 27, 15]] }, sailboat: { rim: 62, low: 13, at: [[50], [51, 21], [52, 24, 13], [54, 24, 13, 44], [55, 24, 13, 45, 35]] }, raft: { rim: 6, low: 9, at: [[28], [33, 15]] } };
  function safe(fn) { try { return fn(); } catch (e) { if (G.view.oops) G.view.oops(e); return null; } }
  function kept(key, make) { var c = pics.get(key); if (c !== undefined) return c; if (pics.size > 260) pics.clear(); c = safe(make) || null; pics.set(key, c); return c; }
  function cut(img, x, y, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h); return c; }

  /* Three logs and two ropes, and one hopes for the best. */
  function raftPx(f) {
    var p = new G.Px(48, 24), i, y; for (i = 0; i < 4; i++) { y = 2 + i * 4; p.logs(2 + (i & 1) * 2, y, 42, 4, { seed: 3 + i }).rect(1 + (i & 1) * 2, y, 3, 4, 'd').rect(1 + (i & 1) * 2, y, 3, 1, 'E').set(2 + (i & 1) * 2, y + 2, 'b').rect(1 + (i & 1) * 2, y + 3, 3, 1, 'b'); }
    [9, 36].forEach(function (x) { for (y = 1; y < 19; y++) p.set(x, y, y % 3 ? 'E' : 'd').set(x + 1, y, y % 3 === 1 ? 'c' : 'e').set(x + 2, y, 'b'); }); p.outline(); for (i = 2; i < 46; i++) p.set(i, 20, (i + f * 3) % 11 < 5 ? 'w' : (i + f * 3) % 11 < 8 ? 'O' : 'o'); for (i = 6; i < 42; i++) if ((i + f * 3) % 11 < 6) p.set(i, 21, 'O'); return p;
  }
  function hull(b, f, bare) {                                                // bare: under way, the sail is up and the paddle in somebody's hands
    return kept('h' + b.k + (b.k === 'raft' ? '' : Math.floor((b.v || 0) * 4)) + f + (K.sky.dark > 0.5 ? 'n' : '') + (bare ? 'b' : ''), function () { return b.k === 'raft' ? raftPx(f).canvas() : G._.buildArt(b.k, { frame: f, season: 1, night: K.sky.dark > 0.5, state: bare ? 2 : 0, v: b.v || 0 }); });
  }
  /* A paddle in its eight pictures of one stroke, to the left: where its blade is, counted from the hands, which lie in the pixel (24, 12); and the pole for a raft. */
  var BLADE = [[-9, 12], [-12, 11], [-10, 15], [-5, 16], [1, 16], [6, 13], [3, 9], [-4, 8]];
  function paddle(f) { return kept('p' + f, function () { var p = new G.Px(40, 34), b = BLADE[f], n = Math.hypot(b[0], b[1]), x = b[0] / n, y = b[1] / n, w = f > 1 && f < 5; p.line(24 - x * 6, 12 - y * 6, 24 + b[0] * 0.75, 12 + b[1] * 0.75, 'e').line(25 - x * 6, 12 - y * 6, 25 + b[0] * 0.75, 12 + b[1] * 0.75, 'c'); p.limb([[24 + b[0] * 0.7, 12 + b[1] * 0.7], [24 + b[0] * 1.15, 12 + b[1] * 1.15]], 4, 'Edc'); p.outline(); if (w) { b = Math.round(24 + b[0]); p.rect(b - 5, 28, 11, 6, '.').rect(b - 4, 27, 9, 1, 'w').rect(b - 5 - f % 2, 28, 3, 1, 'O').rect(b + 3, 28, 3 + f % 2, 1, 'O'); } return p.canvas(); }); }
  function pole(down) { return kept('l' + down, function () { var p = new G.Px(16, 48); p.line(12, 1, 3 + down * 2, 46, 'e').line(13, 1, 4 + down * 2, 46, 'c'); return p.outline().canvas(); }); }
  function post() { return kept('post', function () { return new G.Px(7, 13).rect(2, 2, 3, 9, 'c').rect(2, 2, 1, 9, 'e').rect(4, 2, 1, 9, 'b').rect(2, 1, 3, 1, 'E').rect(1, 5, 5, 1, 'E').outline().set(1, 11, 'O').set(5, 11, 'O').canvas(); }); }
  function peg() { return kept('peg', function () { return new G.Px(5, 7).rect(1, 1, 2, 5, 'd').set(1, 1, 'E').outline().canvas(); }); }
  /* Somebody in a boat, and of them what one sees over its side: hid rows of them do not show. */
  function bust(r, move, dir, frame, hid) {
    return kept(r.id + '|' + r.look + '|' + move + dir + frame + '|' + hid, function () { var p = Object.create(r.p), img, c; p.tool = p.carry = p.umbrella = null; img = G._.personArt(p, { move: move, dir: dir, frame: frame, stage: r.stage, ribbon: r.ribbon }); if (!hid) return img; c = cut(img, 0, 0, img.width, Math.max(1, Math.min(img.height, img.fy - hid))); c.fx = img.fx; return c; });
  }

  function rec(b) { var r = recs.get(b.id); if (!r) { r = { id: b.id, b: b, x: 0, y: 0, left: true, off: G.hash(b.id, 4, 91) * 5000, fresh: true, crew: [], prop: { type: 'prop', foot: 0, draw: show }, trip: { on: false, x: 0, y: 0, up: 0, right: false, ride: null } }; r.prop.r = r; r.trip.ride = r.prop; recs.set(b.id, r); } r.b = b; return r; }
  function show(q) {
    var r = q.r, b = r.b, l = LOOK[b.k], calm = K.calm(), rides = r.moves, f = calm ? 0 : Math.floor((rides ? K.beat(170) : clock.life / 330) + r.off / 330) & 3, img = hull(b, f, r.crew.length > 0), bob = calm ? 0 : Math.round(Math.sin((clock.life + r.off) / (rides ? 420 : 800)) * (rides ? 1 : 0.7)), x, y, w = img.width, i, n = r.crew.length, at = l.at[Math.min(n, l.at.length) - 1], cx = K.ctx(), a = 1 - 2 * (r.left ? 0 : 1), p, s, stroke, u, h;
    x = Math.round(r.x - w / 2); y = Math.round(r.y - img.height) + bob;
    if (r.tie) rope(r, x, y, img, l);
    if (rides) { cx.fillStyle = G.PAL.O; cx.globalAlpha = 0.75; for (i = 0; i < 5; i++) { h = 3 + i * 2.6; K.dot(r.x + a * (w * 0.36 + i * 6 + (clock.life / 80 + i * 3) % 6) - h / 2, r.y - 5 + (i * 3) % 5, h, 1); } K.dot(r.x - a * w * 0.42 - 2, r.y - 3, 4, 1); cx.globalAlpha = 1; }
    K.put(r.left ? img : K.mirror(img), x, y);
    for (i = n - 1; i >= 0; i--) {                                           // whoever has the paddle sits in front of everybody else
      p = r.crew[i]; u = at[Math.min(i, at.length - 1)]; if (!r.left) u = w - 1 - u; stroke = i === 0 && b.k !== 'sailboat' ? (rides ? Math.floor((K.beat(620) + r.off / 620) * 8) & 7 : 5) : -1; s = calm ? 0 : Math.floor(clock.life / 420 + r.off + i * 3) % 9;
      if (b.k === 'raft') { h = bust(p, stroke >= 0 ? 'pull' : 'sit', r.left ? 2 : 3, stroke >= 0 ? stroke : s, 0); if (h) K.put(h, x + u - h.fx, y + 13 - h.fy); if (stroke >= 0) { h = pole(stroke < 4 ? 1 : 0); K.put(r.left ? h : K.mirror(h), x + u + (r.left ? -18 : 3), y - 26 + (stroke < 4 ? 3 : 0)); } continue; }
      h = bust(p, stroke >= 0 ? 'pull' : 'sit', r.left ? 2 : 3, stroke >= 0 ? stroke : s, stroke >= 0 ? (p.stage === 'child' ? 8 : 13) : 4); if (h) K.put(h, x + u - h.fx, y + l.rim - h.height);
      if (stroke >= 0) { h = paddle(stroke); s = G._.handSpot ? G._.handSpot(p.p, { move: 'pull', dir: r.left ? 2 : 3, frame: stroke, stage: p.stage }) : { fx: r.left ? -9 : 9, fy: -17 }; K.put(r.left ? h : K.mirror(h), x + u + Math.round(s.fx) - (r.left ? 24 : 15), y + l.rim + (p.stage === 'child' ? 8 : 13) + Math.round(s.fy) - 12); }
      if (p.p.carry && p.p.carry.id && i === 0) { h = K.held(p.p.carry.id); if (h) K.put(h, x + (r.left ? 2 : w - 14), y + l.rim - 9); }
    }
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
  /* A canoe or a sailboat on the open water, with everybody who sits in it. js/70-view.js asks before it draws a boat; a ship it draws by itself. */
  function voyage(q) {
    var t = q.trip, r; if (!LOOK[t.k]) return false; r = voyages.get(t.id); if (!r) { if (voyages.size > 30) voyages.clear(); r = { b: { k: t.k, v: 0.5 }, off: G.hash(t.id, 4, 91) * 5000, crew: [], left: true, tie: null, at: -1 }; voyages.set(t.id, r); }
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
    var r = q.r, dark = K.sky.dark > 0.5, f = K.calm() ? 0 : Math.floor((clock.life + r.off) / 420) & 3, img = kept('ship' + f + (dark ? 'n' : ''), function () { return G._.buildArt(r.b.k, { frame: f, season: 1, night: dark, state: 0, v: 0.5 }); }), x, y; if (!img) return;
    x = Math.round(r.x - img.width / 2); y = Math.round(r.y - img.height) + (K.calm() ? 0 : Math.round(Math.sin((clock.life + r.off) / 900))); K.put(img, x, y); [0, 1].forEach(function (i) { var p = (G.art.builds[r.b.k].parts || [])[i]; if (p) K.put(G._.partArt(r.b.k, i, K.calm() ? 0 : Math.floor(clock.life / p.ms) % p.n, { season: 1, night: dark, state: 0, v: 0.5 }), x + p.x, y + p.y); });          // its flags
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
