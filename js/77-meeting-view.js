/* Garden of Two — met on the way, as one sees it: on the map of the planet, and from close by. The place where somebody means to wait for an army is marked before they are there. Where both stand across from each
   other their pins face each other, and as long as they fight there is dust, and now and then a flash. Afterwards a sign stands there for some days, with the name the place has from then on, and a click on it tells who was
   there (js/92-meeting-ui.js). From close up one sees them wait, talk, go at each other, and sit down behind the others when they cannot go on.
   js/49-meeting.js knows all of it. Nothing in here changes the world, and nothing in here uses its chance. js/72-far.js and js/70-view.js ask. */
(function () {
  'use strict';
  var F = G.far, V = G.view, K = V && V.kit, P = G.P, Art = G._.societyArt; if (!F || !K || !Art || !G.battlesNow) return;
  var T = K.T, kept = {}, NONE = [];
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function trip(id) { return id ? G.byId(G.S.trips || NONE, id) : null; }
  function pic(k, make) { return kept[k] || (kept[k] = make().canvas()); }
  function side(b, t) { return b.sides.a.trips.indexOf(t.id) >= 0 ? 'a' : 'd'; }
  function up(b, s) { return b.sides[s].ids.filter(function (id) { return b.hp[id] > 0; }).length; }
  /* From one of them to whoever stands across, in tiles. A few steps apart, or on both banks of a river. */
  function across(b, t) { var l = b.sides[side(b, t) === 'a' ? 'd' : 'a'].trips.map(trip).filter(Boolean), o = l[0]; return o ? { x: P.dx(t.x, o.x), y: o.y - t.y } : { x: 5 * (t.face < 0 ? -1 : 1), y: 0 }; }

  /* ================================================================ what stays: a board on a post with two blades across, or a white cloth on a stick where nobody has struck a blow */
  function board() {
    var px = new G.Px(17, 20), i; px.rect(7, 11, 3, 8, 'c').rect(7, 11, 1, 8, 'd').rect(9, 11, 1, 8, 'b').rect(1, 1, 15, 11, 'd').rect(1, 1, 15, 1, 'E').rect(1, 2, 15, 1, 'e').rect(1, 11, 15, 1, 'c').rect(2, 9, 13, 1, 'c').rect(2, 6, 13, 1, 'c');
    for (i = 0; i < 7; i++) { px.set(5 + i, 3 + i, 'w'); px.set(11 - i, 3 + i, 'w'); } px.set(4, 9, 'r').set(5, 10, 'r').set(5, 9, 'q').set(12, 9, 'r').set(11, 10, 'r').set(11, 9, 'q'); return px.outline();
  }
  function cloth(n) {
    var px = new G.Px(17, 20), x, y; px.rect(4, 2, 2, 17, 'c').rect(4, 2, 1, 17, 'd'); for (x = 0; x < 10; x++) { y = 2 + (Math.sin((x + n * 2) / 2.2) > 0 ? 1 : 0); px.rect(6 + x, y, 1, x > 7 ? 6 : 8, x % 5 === 3 ? '1' : 'w'); } return px.outline();
  }
  function signOf(b, n) { return b.round ? pic('board', board) : pic('cloth' + n, function () { return cloth(n); }); }
  function when(b) { var d = Math.floor((G.S.tick - b.over) / G.C.DAY), y = G.dateAt(G.cal(b.over)).year; return G.since(b.over) > 0.5 ? 'year ' + y : d < 1 ? 'today' : d < 2 ? 'yesterday' : G.politics.count(d) + ' days ago'; }

  /* ================================================================ from above */
  function show(cx, c, x, y, k, dpr) { cx.drawImage(c, Math.round((x - c.width * k / 2) * dpr), Math.round((y - c.height * k) * dpr), Math.round(c.width * k * dpr), Math.round(c.height * k * dpr)); }
  function cell(cx, x, y, w, h, c, dpr) { cx.fillStyle = c; cx.fillRect(Math.round(x * dpr), Math.round(y * dpr), Math.round(w * dpr), Math.round(h * dpr)); }
  /* Dust that turns, and a flash here and there. */
  function dust(cx, q, b, dpr) {
    var life = K.calm() ? 0 : K.clock.life || performance.now(), n = Math.floor(life / 90 + b.id * 5) % Art.CLOUD, slot = Math.floor(life / 210), i, a;
    [false, true].forEach(function (front) {
      show(cx, pic('dust' + n + front, function () { return Art.cloud(n, false, front); }), q.x, q.y + 7, 1.25, dpr);
      if (!front && !K.calm()) for (i = 0; i < 2; i++) if (G.hash(slot, b.id, i) < 0.42) { a = life / 210 % 1 > 0.4 ? 1 : 0; show(cx, pic('pow' + a, function () { return Art.pow(a); }), q.x + (G.hash(slot, i, 3) - 0.5) * 40, q.y - 8 - G.hash(slot, i, 4) * 18, 2, dpr); }
    });
  }
  function bubble() { return new G.Px(17, 13).rect(2, 1, 13, 8, 'w').rect(1, 2, 15, 6, 'w').rect(5, 9, 3, 1, 'w').rect(5, 10, 2, 1, 'w').rect(4, 4, 2, 2, 'K').rect(8, 4, 2, 2, 'K').rect(12, 4, 2, 2, 'K').outline(); }
  function flame(n) { return new G.Px(9, 11).rect(1, 9, 7, 1, 'b').rect(2, 8, 5, 1, 'c').rect(2, 5, 5, 3, 'u').rect(3, 4 - n, 3, 3, 'v').rect(n ? 3 : 4, 2 - n + 1, 1, 2, 'v').rect(3, 6, 3, 2, 'x').outline(); }
  function going(b) {
    return function (cx, q, hot, dpr) {
      var now = performance.now(), bob = K.calm() ? 0 : Math.round(Math.abs(Math.sin(now / 430)) * 2); if (b.st === 'blows') { dust(cx, q, b, dpr); return; }
      if (b.st === 'night') { [-21, 21].forEach(function (d, i) { var n = K.calm() ? 0 : Math.floor(now / 190 + i) % 2; show(cx, pic('flame' + n, function () { return flame(n); }), q.x + d * 0.5, q.y + 6, 2, dpr); }); return; }
      show(cx, pic('bubble', bubble), q.x, q.y - 8 - bob, 2, dpr);
    };
  }
  /* Four corners around the place, in the color of those who mean to stand there. */
  function corners(t) {
    return function (cx, q, hot, dpr) {
      var h = town(t.home), l = G.REALM_INK || NONE, r = h && G.realmOf ? G.realmOf(h) : null, c = G.PAL[(l[r ? r.color : h && h.hue >= 0 ? h.hue : 1] || ['s'])[0]], a = (hot ? 13 : 11) + (K.calm() ? 0 : Math.round(Math.sin(performance.now() / 380) * 1.4)), i, x, y;
      for (i = 0; i < 4; i++) { x = i & 1 ? 1 : -1; y = i & 2 ? 1 : -1; cell(cx, q.x + x * a - (x > 0 ? 7 : 1), q.y + y * a - 2, 8, 4, '#1c1326', dpr); cell(cx, q.x + x * a - 2, q.y + y * a - (y > 0 ? 7 : 1), 4, 8, '#1c1326', dpr); }
      for (i = 0; i < 4; i++) { x = i & 1 ? 1 : -1; y = i & 2 ? 1 : -1; cell(cx, q.x + x * a - (x > 0 ? 6 : 0), q.y + y * a - 1, 6, 2, c, dpr); cell(cx, q.x + x * a - 1, q.y + y * a - (y > 0 ? 6 : 0), 2, 6, c, dpr); }
      cell(cx, q.x - 2, q.y - 2, 4, 4, '#1c1326', dpr); cell(cx, q.x - 1, q.y - 1, 2, 2, c, dpr);
    };
  }
  /* Whoever goes out to meet somebody, and has not met them yet. */
  function meets(t) { return t.word && t.word.k === 'meet' && !t.word.done && !t.battle && !t.chase && t.spot && (t.st === 'gather' || t.st === 'out' || t.st === 'stay'); }
  function lines(b) { return (b.st === 'blows' ? 'Fighting ' : b.st === 'night' ? 'Two fires ' : 'Face to face ') + G.battlePlace(b).at; }
  F.signs = function (list) {
    var S = G.S, now = S.battles && S.battles.length ? G.battlesNow() : NONE, by = {}, s = F.eye.s; now.forEach(function (b) { by[b.id] = b; });
    if (now.length) list.forEach(function (p) {                              // room between the two, and for friends one above the other
      var t = p.band || (p.trip && trip(p.trip)), b = t && by[t.battle], i; if (!b || b.st === 'over') return; i = b.sides.d.trips.indexOf(t.id); p.side = t.face > 0 ? -1 : 1; p.push = [p.side * Math.max(0, (72 - Math.abs(across(b, t).x) / s) / 2), i > 0 ? (i & 1 ? -1 : 1) * 34 * Math.ceil(i / 2) : 0];
    });
    (S.trips || NONE).forEach(function (t) {
      if (!meets(t)) return; var name = G.cap(G.MET.place[t.spot.k].the) + ', where ' + low(town(t.home)) + ' means to meet them';
      list.push({ x: t.spot.x, y: t.spot.y, name: name, small: true, quiet: true, tells: t.st !== 'stay' && s <= 1, paint: corners(t), go: function () { F.land(t.spot.x, t.spot.y, { home: true }); } });
    });
    now.forEach(function (b) {
      var on = b.st !== 'over', at = G.battleAt(b); if (!on && (s > 5 || (b.how === 'peace' && !b.round) || !b.name)) return;
      list.push({ x: at.x, y: at.y, name: on ? lines(b) : G.cap(b.name), full: on ? undefined : G.cap(b.name) + ', ' + when(b), small: true, tells: on || G.S.tick - b.over < G.C.DAY * 2, battle: b.id, go: function () { if (G.ui && G.ui.battle) G.ui.battle(b.id); },
        paint: on ? going(b) : function (cx, q, hot, dpr) { cell(cx, q.x - 6, q.y - 1, 12, 2, 'rgba(12,8,30,0.45)', dpr); show(cx, signOf(b, K.calm() ? 0 : Math.floor(performance.now() / 260) % 4), q.x, q.y + 1, hot ? 2 : 1.5, dpr); } });
    });
  };
  function low(t) { return t ? t.name.replace(/^The /, 'the ') : 'somebody'; }
  /* The way there can be seen from the moment it has been decided, while they are still taking their weapons from the wall. */
  var woe = F.woe; F.woe = function (g, q) { if (woe) woe(g, q); if (q.curl <= 0.5 && F.march) (G.S.trips || NONE).forEach(function (t) { if (t.st === 'gather' && meets(t)) F.march(t); }); };

  /* ================================================================ from close by */
  var props = [], used = 0, next = {};
  /* Where the j-th of a band stands, and how. x and y are counted from where the band is, in dots: a line across the way, those who shoot in it, those with spears and swords in the middle between both, and whoever cannot go on
     behind the others. js/70-view.js draws them. */
  V.fieldPose = function (t, j, p) {
    var b = G.battleOf(t.battle), v, tall, f, d, n, row, w, far, k; if (!b || t.camp || b.st === 'over') return null; v = across(b, t); tall = Math.abs(v.y) > Math.abs(v.x); f = (tall ? v.y : v.x) < 0 ? -1 : 1; d = tall ? (f < 0 ? 1 : 0) : f < 0 ? 2 : 3;
    n = Math.min(9, t.crew.length); row = (j - (n - 1) / 2) * (tall ? Math.min(24, 170 / n) : Math.min(18, 126 / n)); function at(pose, on, side, idle) { return { pose: pose, dir: d, idle: idle, x: tall ? side : on * f, y: tall ? on * f : side }; }          // on: toward the others
    if (b.st !== 'blows') return at('stand', -(j % 2) * 15, row); w = (b.arms[p.id] || {}).w; if (!(b.hp[p.id] > 0)) return at('sit', -34 - (j % 3) * 9, row, true); if (w === 'bow' || w === 'musket') return at('work', -(j % 2) * 13, row);
    far = close(b, side(b, t) === 'a' ? 'd' : 'a') ? 0.5 : 0.88; k = at('work', Math.abs(tall ? v.y : v.x) * T * far - (tall ? 12 : 9) - (j % 3) * 4, row * 0.8); if (tall) k.x += v.x * T * far; else k.y += v.y * T * far + (side(b, t) === 'a' ? 2 : 0); return k;
  };
  function put(add, x, y, foot, draw, a, c) { var r = props[used]; if (!r) r = props[used] = { type: 'prop', x: 0, y: 0, foot: 0, draw: null, a: null, b: null }; used++; r.x = x; r.y = y; r.foot = foot; r.draw = draw; r.a = a; r.b = c; add(r); }
  function cloud(r) { var n = K.calm() ? 0 : (Math.floor(K.clock.life / 75) + r.a * 5) % Art.CLOUD, snow = K.season() === 3; if (!r.b) K.put(K.shade(17, 5), r.x - 17, r.y - 6); K.put(pic('cloud' + n + snow + r.b, function () { return Art.cloud(n, snow, r.b); }), r.x - 27, r.y - 33); }
  function flash(r) { var t = K.clock.life / 170 + r.a, slot = Math.floor(t / 3), big = t / 3 % 1 > 0.3 ? 1 : 0; if (t / 3 % 1 > 0.62 || G.hash(slot, r.a, 21) > 0.75 || K.calm()) return; K.put(pic('hit' + big, function () { return Art.pow(big); }), r.x - 6 + (G.hash(slot, r.a, 23) - 0.5) * 16, r.y - 19 + G.hash(slot, r.a, 22) * 6); }
  function stake(r) { K.put(K.shade(7, 3), r.x - 7, r.y - 3); K.put(r.a, r.x - (r.a.width >> 1), r.y - r.a.height + 1); }
  /* Every picture: the dust between them, what flies, and the sign that is left. add puts something among those who walk there. */
  V.field = function (dt, add, roving) {
    var l = G.S.battles, M = K.map(), see = K.see; used = 0; if (!l || !l.length || !M) return;
    G.battlesNow().forEach(function (b) {
      var x = P.dx(P.wrap((M.cx || 0) * P.CW), b.x) * T, y = (b.y - (M.cy || 0) * P.CH) * T, t, f, n, i, m; if (x < see.x0 - 160 || x > see.x1 + 160 || y < see.y0 - 120 || y > see.y1 + 160) return;
      if (b.st === 'over') { if (b.name && (b.round || b.how !== 'peace')) put(add, x + 20, y + 6, y + 6, stake, signOf(b, K.calm() ? 0 : Math.floor(K.clock.life / 260) % 4)); return; }
      t = trip(b.sides.a.trips[0]); if (b.st !== 'blows' || !t || !K.clock.pace) return; f = across(b, t); m = x + f.x * T / 2; y += f.y * T / 2; n = hands(b); if (n) n = Math.min(3, Math.ceil(n / 2));
      for (i = 0; i < n; i++) { t = (i - (n - 1) / 2) * 24; x = m + (Math.abs(f.y) > Math.abs(f.x) ? t * 1.5 : 0); t = y + (Math.abs(f.y) > Math.abs(f.x) ? 0 : t); put(add, x, t, t - 5, cloud, b.id + i * 3, false); put(add, x, t, t + 3, cloud, b.id + i * 3, true); put(add, x, t, t + 3.1, flash, b.id + i * 3); }
      if ((next[b.id] = (next[b.id] || 0) - dt * Math.min(1.5, K.clock.pace)) < 0) { next[b.id] = 520 + G.hash(Math.floor(K.clock.life), b.id, 8) * 900; strike(b, roving, m, y); }
    });
  };
  /* How many of the smaller side stand close enough for a cloud. Bows and muskets raise none. */
  function close(b, s) { return b.sides[s].ids.filter(function (id) { var w = (b.arms[id] || {}).w; return b.hp[id] > 0 && w !== 'bow' && w !== 'musket'; }).length; }
  function hands(b) { return Math.min(close(b, 'a'), close(b, 'd')); }
  /* An arrow, a shot, or only the noise of it. */
  function strike(b, roving, x, y) {
    var S = G.S, s = G.hash(Math.floor(K.clock.life), b.id, 9) < 0.5 ? 'a' : 'd', l = b.sides[s].ids.filter(function (id) { return b.hp[id] > 0; }), o = b.sides[s === 'a' ? 'd' : 'a'].ids.filter(function (id) { return b.hp[id] > 0; }), p, q, w, r, z; if (!l.length || !o.length) return;
    p = l[Math.floor(G.hash(b.id, Math.floor(K.clock.life), 10) * l.length)]; q = o[Math.floor(G.hash(b.id, Math.floor(K.clock.life), 11) * o.length)]; w = (b.arms[p] || {}).w; r = roving.get(p); z = roving.get(q);
    if (r && z && w === 'bow') G.emit('fx', { type: 'arrow', x: r.x / T, y: r.y / T - 1.1, extra: { x: z.x / T, y: z.y / T - 0.9 } }); if (r && w === 'musket') G.emit('fx', { type: 'smoke', x: (r.x + (r.p.dir === 2 ? -10 : 10)) / T, y: r.y / T - 1.2 });
    G.emit('clash', { town: S && G.focus, x: x / T, y: y / T, far: w === 'bow', shot: w === 'musket' });          // js/76-life-sounds.js
  }
  G.on('loaded', function () { next = {}; });
  G._.meetingArt = { sign: signOf };
})();
