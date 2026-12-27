/* Garden of Two — the boats of a town on its water: whoever rows sits in the boat and dips the paddle, there is a small wake behind it, and a boat lies on a rope where somebody has got out, and not at its old place.
   js/42-boats.js knows where all of them are. Here they are only drawn, and heard: nothing in here changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit, B = G._boats; if (!K || !V.more || !V.more.move || !B) return;                   // no display here
  var T = K.T, clock = K.clock, part = 1, recs = new Map(), pics = new Map(), stamp = 0, rowing = new Map(), draw = V.draw;
  V.draw = function (alpha, now) { part = alpha === undefined ? 1 : alpha; draw(alpha, now); };
  /* rim: the row of the picture at which people disappear behind the side of the boat. low: how far below the middle of the boat its picture ends, out on the water. at: where they sit, the one with the paddle first, bow to the left. */
  var LOOK = { canoe: { rim: 13, low: 9, at: [[17], [24, 11], [25, 16, 8]] }, sailboat: { rim: 43, low: 12, at: [[39], [39, 21], [39, 21, 10], [39, 21, 10, 30], [39, 21, 10, 30, 15]] }, raft: { rim: 5, low: 7, at: [[17], [23, 11]] } };
  function safe(fn) { try { return fn(); } catch (e) { if (G.view.oops) G.view.oops(e); return null; } }
  function kept(key, make) { var c = pics.get(key); if (c !== undefined) return c; if (pics.size > 260) pics.clear(); c = safe(make) || null; pics.set(key, c); return c; }
  function cut(img, x, y, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h); return c; }

  /* Three logs and two ropes, and one hopes for the best. */
  function raftPx(f) {
    var p = new G.Px(34, 15), i, y; for (i = 0; i < 3; i++) { y = 1 + i * 3; p.rect(2 + (i & 1), y, 29, 3, 'c').rect(2 + (i & 1), y, 29, 1, i === 0 ? 'E' : 'd').rect(2 + (i & 1), y + 2, 29, 1, 'b').rect(1 + (i & 1), y, 2, 3, 'e').set(1 + (i & 1), y + 1, 'c').rect(12 + i * 4, y + 1, 3, 1, 'b'); }
    p.rect(7, 1, 2, 9, 'E').rect(25, 1, 2, 9, 'E').rect(8, 1, 1, 9, 'c').rect(26, 1, 1, 9, 'c'); p.outline(); for (i = 2; i < 32; i++) p.set(i, 11, (i + f * 3) % 7 < 4 ? 'O' : 'o'); for (i = 5; i < 29; i++) if ((i + f * 2) % 6 < 3) p.set(i, 12, 'm'); return p;
  }
  function hull(b, f, bare) {
    return kept('h' + b.k + (b.k === 'sailboat' ? Math.floor((b.v || 0) * 4) : '') + f + (K.sky.dark > 0.5 ? 'n' : '') + (bare ? 'b' : ''), function () {
      if (b.k === 'raft') return raftPx(f).canvas(); var img = G.buildArt(b.k, { frame: f, season: 1, night: K.sky.dark > 0.5, state: 0, v: b.v || 0 }), c; if (!bare || b.k !== 'canoe') return img;
      c = cut(img, 0, 0, img.width, img.height); c.getContext('2d').clearRect(15, 0, 14, 7); return c;          // the paddle is in somebody's hands
    });
  }
  /* A paddle in the air and in the water, to the left; and the pole for a raft. */
  function paddle(down) { return kept('p' + down, function () { var p = new G.Px(20, 20); if (down) p.line(14, 2, 6, 14, 'e').line(15, 2, 7, 14, 'c').stamp(2, 13, ['..edc', '.Eedc', 'Eedc.', 'edc..']); else p.line(15, 9, 7, 3, 'e').line(15, 10, 7, 4, 'c').stamp(1, 0, ['EEdc..', '.Eedc.', '..eedc', '...ddc']); return p.outline().canvas(); }); }
  function pole(down) { return kept('l' + down, function () { var p = new G.Px(9, 32); p.line(down ? 6 : 4, 1, down ? 2 : 4, 30, 'e').line(down ? 7 : 5, 1, down ? 3 : 5, 30, 'c'); return p.outline().canvas(); }); }
  function post() { return kept('post', function () { return new G.Px(7, 13).rect(2, 2, 3, 9, 'c').rect(2, 2, 1, 9, 'e').rect(4, 2, 1, 9, 'b').rect(2, 1, 3, 1, 'E').rect(1, 5, 5, 1, 'E').outline().set(1, 11, 'O').set(5, 11, 'O').canvas(); }); }
  function peg() { return kept('peg', function () { return new G.Px(5, 7).rect(1, 1, 2, 5, 'd').set(1, 1, 'E').outline().canvas(); }); }
  /* Somebody in a boat, down to the belt. */
  function bust(r, pose, dir, frame, rows) {
    return kept(r.id + '|' + r.look + '|' + pose + dir + frame + '|' + rows, function () { var p = Object.create(r.p), img; p.pose = pose; p.tool = p.carry = p.umbrella = null; img = G.personArt(p, { pose: pose, dir: dir, frame: frame, stage: r.stage, ribbon: r.ribbon }); return rows ? cut(img, 0, 0, img.width, Math.min(img.height, rows)) : img; });
  }

  function rec(b) { var r = recs.get(b.id); if (!r) { r = { id: b.id, b: b, x: 0, y: 0, left: true, off: G.hash(b.id, 4, 91) * 5000, fresh: true, crew: [], prop: { type: 'prop', foot: 0, draw: show }, trip: { on: false, x: 0, y: 0, up: 0, right: false, ride: null } }; r.prop.r = r; r.trip.ride = r.prop; recs.set(b.id, r); } r.b = b; return r; }
  function show(q) {
    var r = q.r, b = r.b, l = LOOK[b.k], calm = K.calm(), f = calm ? 0 : Math.floor((clock.life + r.off) / 900) & 1, rides = r.moves, img = hull(b, rides && b.k === 'sailboat' ? Math.floor(K.beat(420)) & 1 : f, r.crew.length > 0), bob = calm ? 0 : Math.round(Math.sin((clock.life + r.off) / (rides ? 420 : 800)) * (rides ? 1 : 0.7)), x, y, w = img.width, i, n = r.crew.length, at = l.at[Math.min(n, l.at.length) - 1], cx = K.ctx(), a = 1 - 2 * (r.left ? 0 : 1), p, s, stroke, u, h;
    x = Math.round(r.x - w / 2); y = Math.round(r.y - img.height) + bob;
    if (r.tie) rope(r, x, y, img, l);
    if (rides) { cx.fillStyle = G.PAL.O; cx.globalAlpha = 0.75; for (i = 0; i < 5; i++) { h = 3 + i * 2.6; K.dot(r.x + a * (w * 0.36 + i * 6 + (clock.life / 80 + i * 3) % 6) - h / 2, r.y - 5 + (i * 3) % 5, h, 1); } K.dot(r.x - a * w * 0.42 - 2, r.y - 3, 4, 1); cx.globalAlpha = 1; }
    K.put(r.left ? img : K.mirror(img), x, y);
    for (i = n - 1; i >= 0; i--) {                                           // whoever has the paddle sits in front of everybody else
      p = r.crew[i]; u = at[Math.min(i, at.length - 1)]; if (!r.left) u = w - 1 - u; stroke = i === 0 && b.k !== 'sailboat' ? (rides ? (K.beat(620) + r.off / 620) % 1 < 0.45 ? 0 : 1 : 1) : -1; s = p.stage === 'child' ? 1 : 0;
      if (b.k === 'raft') { h = bust(p, stroke >= 0 ? 'work' : 'stand', r.left ? 2 : 3, Math.max(0, stroke), 0); if (h) K.put(h, x + u - 12, y + 6 - 22); if (stroke >= 0) { h = pole(stroke); K.put(r.left ? h : K.mirror(h), x + u + (r.left ? -12 : 4), y - 16 + stroke * 4); } continue; }
      h = bust(p, stroke === 0 ? 'work' : stroke === 1 ? 'work' : 'talk', r.left ? 2 : 3, Math.max(0, stroke), 19); if (h) K.put(h, x + u - 12, y + l.rim - 19 + s);
      if (stroke >= 0) { h = paddle(stroke); K.put(r.left ? h : K.mirror(h), x + u + (r.left ? -17 : -3), y + l.rim - (stroke ? 6 : 19)); if (stroke && rides && !calm) { cx.fillStyle = G.PAL.w; K.dot(x + u + (r.left ? -15 : 11), y + l.rim + 11, 5, 1); } }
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
  function great(q) { var r = q.r, img = kept('ship' + (K.sky.dark > 0.5 ? 'n' : ''), function () { return G.buildArt(r.b.k, { frame: 0, season: 1, night: K.sky.dark > 0.5, state: 0, v: 0.5 }); }); if (img) K.put(img, Math.round(r.x - img.width / 2), Math.round(r.y - img.height) + (K.calm() ? 0 : Math.round(Math.sin((clock.life + r.off) / 900)))); }
  function inView(x, y) { var s = K.see; return x > s.x0 - 40 && x < s.x1 + 40 && y > s.y0 - 10 && y < s.y1 + 66; }
  /* Where it belongs there are two posts, and nothing between them. */
  function posts(r, e) { var q = r.posts || (r.posts = { type: 'prop', foot: 0, draw: drawPosts }); q.e = e; q.foot = e.base - 3; K.add(q); }
  function drawPosts(q) { var e = q.e, w = e.o.w * T; K.put(post(), Math.round(e.mid - w / 2) + 3, e.base - 14); K.put(post(), Math.round(e.mid + w / 2) - 10, e.base - 14); }
  V.more.move = function (dt) { move(dt); look(dt); waiting(); };
  /* js/70-view.js asks before it draws somebody: whoever sits in a boat is drawn with it. */
  V.boats = { person: function (r) { return rowing.has(r.id) && !r.p.at; }, voyage: voyage, recs: recs };

  /* An oar: wood creaks, the blade goes in. The others in the boat are quiet, and a sail does it by itself. */
  var soundOf = G.soundOf; if (soundOf) G.soundOf = function (p, beat) { var k = p.boat ? rowing.get(p.id) : 0; b; if (!p.boat) return soundOf(p, beat); b = k === 1 ? B.boat(p.boat) : null; return b && b.k !== 'sailboat' ? 'row' : null; };
})();
