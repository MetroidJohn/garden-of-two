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

  /* ================================================================ dust
     What many feet stir up: puffs that roll around the place in a ring, one half behind whoever fights there and one half in front, others that rise and shrink, and clods that are thrown up. Twelve pictures are one turn.
     tones: light, plain, shade. small: the same for the map. The ground is at row 34 of 40, or 18 of 22. */
  var TURN = 12, EARTH = 'EQR', SNOW = 'w1o', SPRAY = 'wOo';
  G._.dustCloud = function (n, tones, front, small) {
    var k = small ? 0.55 : 1, px = new G.Px(small ? 30 : 54, small ? 22 : 40), t = n / TURN, l = [], i, a, u, r, h = G.hash, x0 = small ? 15 : 27, y0 = small ? 15 : 28; tones = tones || EARTH;
    for (i = 0; i < 17; i++) { a = (i / 17 + (h(i, 7, 1) - 0.5) * 0.05 + t) * Math.PI * 2; u = Math.sin(a); if (u >= -0.05 !== !!front) continue; r = (3.2 + h(i, 7, 2) * 3.4) * (0.9 + 0.16 * Math.sin((t * 2 + i * 0.37) * Math.PI * 2)); l.push([x0 + Math.cos(a) * (17 + h(i, 7, 3) * 3) * k, y0 + (u * 4.6 - r * 0.6) * k, r * k, u]); }
    for (i = front ? 0 : 1; i < 10; i += 2) { u = (t + i / 10) % 1; r = (u < 0.4 ? 2 + u * 6 : 4.4 * Math.pow((1 - u) / 0.6, 0.7)) * k; l.push([x0 + ((h(i, 9, 1) - 0.5) * 34 + u * 7) * k, y0 - (5 + 21 * Math.pow(u, 0.75)) * k, r, -1 - u]); }          // they rise, drift and shrink, and never fade
    l.sort(function (p, q) { return p[3] - q[3]; }).forEach(function (q) { if (q[2] > 0.5) px.puff(Math.round(q[0] * 2) / 2, Math.round(q[1] * 2) / 2, q[2], tones); });
    if (front) for (i = 0; i < 6; i++) { u = (t * 2 + i / 6) % 1; a = (h(i, 11, 1) - 0.5) * 44 * k; px.set(x0 + a * u, y0 - (3 + 40 * u * (0.95 - u) * (0.6 + h(i, 11, 2))) * k, tones === EARTH ? i % 2 ? 'T' : '@' : tones[2]); } return px;
  };

  /* ================================================================ what stays: a board on a post with two blades across and flowers at its foot, or a white cloth on a stick where nobody has struck a blow */
  function board() {
    var px = new G.Px(21, 25), i; px.post(9, 12, 23, 3).rect(2, 3, 17, 10, 'd').rect(2, 3, 17, 1, 'E').rect(2, 4, 17, 1, 'e').rect(2, 7, 17, 1, 'c').rect(2, 8, 17, 1, 'e').rect(2, 12, 17, 1, 'b').rect(18, 4, 1, 8, 'c');
    for (i = 0; i < 8; i++) { px.set(7 + i, 4 + i, 'b').set(14 - i, 4 + i, 'b'); } for (i = 0; i < 8; i++) px.set(6 + i, 4 + i, i < 6 ? 'w' : 'x').set(15 - i, 4 + i, i < 6 ? 'w' : 'x'); px.set(11, 11, 'v').set(13, 9, 'v').set(10, 11, 'v').set(8, 9, 'v');          // a sword each, points up, their hilts in brass
    px.outline(); [[4, 22, 'r', 's'], [6, 21, 'x', 'w'], [13, 21, 'r', 's'], [15, 22, 'x', 'w']].forEach(function (q) { px.line(q[0], 24, q[0], q[1], 'h').set(q[0], q[1], q[2]).set(q[0] + 1, q[1], q[2]).set(q[0], q[1] - 1, q[3]).set(q[0] - 1, q[1], q[2]); }); return px.rect(8, 23, 5, 2, 'M').set(7, 24, 'M').set(13, 24, 'N');
  }
  function cloth(n) { return new G.Px(20, 25).rect(3, 2, 1, 22, 'd').rect(4, 2, 1, 22, 'b').set(3, 1, 'x').set(4, 1, 'v').flag(5, 4, 13, 9, n, 8, '321ww').outline(); }
  function signOf(b, n) { return b.round ? pic('board', board) : pic('cloth' + n, function () { return cloth(n); }); }
  function when(b) { var d = Math.floor((G.S.tick - b.over) / G.C.DAY), y = G.dateAt(G.cal(b.over)).year; return G.since(b.over) > 0.5 ? 'year ' + y : d < 1 ? 'today' : d < 2 ? 'yesterday' : G.politics.count(d) + ' days ago'; }

  /* ================================================================ from above */
  function show(cx, c, x, y, k, dpr) { cx.drawImage(c, Math.round((x - c.width * k / 2) * dpr), Math.round((y - c.height * k) * dpr), Math.round(c.width * k * dpr), Math.round(c.height * k * dpr)); }
  function cell(cx, x, y, w, h, c, dpr) { cx.fillStyle = c; cx.fillRect(Math.round(x * dpr), Math.round(y * dpr), Math.round(w * dpr), Math.round(h * dpr)); }
  /* Dust that turns, and a flash here and there. */
  function dust(cx, q, b, dpr) {
    var life = K.calm() ? 0 : K.clock.life || performance.now(), n = Math.floor(life / 90 + b.id * 5) % TURN, slot = Math.floor(life / 210), i, a, ink = wet(b.x, b.y) ? SPRAY : EARTH;
    [false, true].forEach(function (front) {
      show(cx, pic('dust' + n + front + ink, function () { return G._.dustCloud(n, ink, front, true); }), q.x, q.y + 8, 2, dpr);
      if (!front && !K.calm()) for (i = 0; i < 2; i++) if (G.hash(slot, b.id, i) < 0.42) { a = life / 210 % 1 > 0.4 ? 1 : 0; show(cx, pic('pow' + a, function () { return Art.pow(a); }), q.x + (G.hash(slot, i, 3) - 0.5) * 40, q.y - 8 - G.hash(slot, i, 4) * 18, 2, dpr); }
    });
  }
  /* They talk: three dots, one after the other a little higher. */
  function bubble(n) { var px = new G.Px(19, 15).rect(3, 1, 13, 9, 'w').rect(2, 2, 15, 7, 'w').rect(1, 3, 17, 5, 'w').rect(4, 9, 11, 1, '1').rect(16, 4, 1, 4, '1').rect(6, 10, 3, 1, 'w').rect(6, 11, 2, 1, 'w').set(6, 12, 'w'), i; for (i = 0; i < 3; i++) px.rect(5 + i * 4, i === n ? 4 : 5, 2, 2, i === n ? 'm' : '4'); return px.outline(); }
  function flame(n) { return new G.Px(13, 13).rect(2, 11, 9, 1, 'b').rect(3, 10, 7, 1, 'c').set(2, 11, 'd').set(10, 11, 'a').fire(3, 10, 7, 8, n * 2, 8, 3); }
  function going(b) {
    return function (cx, q, hot, dpr) {
      var now = performance.now(); if (b.st === 'blows') { dust(cx, q, b, dpr); return; }
      if (b.st === 'night') { [-21, 21].forEach(function (d, i) { var n = K.calm() ? 0 : Math.floor(now / 130 + i * 2) % 4; show(cx, pic('flame' + n, function () { return flame(n); }), q.x + d * 0.6, q.y + 6, 2, dpr); }); return; }
      var n = K.calm() ? -1 : Math.floor(now / 330) % 4; show(cx, pic('bubble' + n, function () { return bubble(n); }), q.x, q.y - 8, 2, dpr);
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
        paint: on ? going(b) : function (cx, q, hot, dpr) { cell(cx, q.x - 6, q.y - 1, 12, 2, 'rgba(12,8,30,0.45)', dpr); show(cx, signOf(b, K.calm() ? 0 : Math.floor(performance.now() / 140) % 8), q.x, q.y + 1 - (hot ? 3 : 0), 2, dpr); } });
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
  /* r.b: 1 the half in front, plus 2 where they stand in water, which does not raise dust */
  function cloud(r) { var n = K.calm() ? 0 : (Math.floor(K.clock.life / 75) + r.a * 5) % TURN, ink = r.b & 2 ? SPRAY : K.season() === 3 ? SNOW : EARTH; if (!r.b) K.put(K.shade(17, 5), r.x - 17, r.y - 6); K.put(pic('cloud' + n + ink + (r.b & 1), function () { return G._.dustCloud(n, ink, r.b & 1); }), r.x - 27, r.y - 33); }
  function wet(x, y) { var k = P.tile(P.wrap(x), y); return k === 5 || k === 6 ? 2 : 0; }
  function flash(r) { var t = K.clock.life / 170 + r.a, slot = Math.floor(t / 3), big = t / 3 % 1 > 0.3 ? 1 : 0; if (t / 3 % 1 > 0.62 || G.hash(slot, r.a, 21) > 0.75 || K.calm()) return; K.put(pic('hit' + big, function () { return Art.pow(big); }), r.x - 6 + (G.hash(slot, r.a, 23) - 0.5) * 16, r.y - 19 + G.hash(slot, r.a, 22) * 6); }
  function stake(r) { K.put(K.shade(7, 3), r.x - 7, r.y - 3); K.put(r.a, r.x - (r.a.width >> 1), r.y - r.a.height + 1); }
  /* Every picture: the dust between them, what flies, and the sign that is left. add puts something among those who walk there. */
  V.field = function (dt, add, roving) {
    var l = G.S.battles, M = K.map(), see = K.see; used = 0; if (!l || !l.length || !M) return;
    G.battlesNow().forEach(function (b) {
      var x = P.dx(P.wrap((M.cx || 0) * P.CW), b.x) * T, y = (b.y - (M.cy || 0) * P.CH) * T, t, f, n, i, m, w; if (x < see.x0 - 160 || x > see.x1 + 160 || y < see.y0 - 120 || y > see.y1 + 160) return;
      if (b.st === 'over') { if (b.name && (b.round || b.how !== 'peace')) put(add, x + 20, y + 6, y + 6, stake, signOf(b, K.calm() ? 0 : Math.floor(K.clock.life / 140) % 8)); return; }
      t = trip(b.sides.a.trips[0]); if (b.st !== 'blows' || !t || !K.clock.pace) return; f = across(b, t); m = x + f.x * T / 2; y += f.y * T / 2; w = wet(b.x + f.x / 2, b.y + f.y / 2); n = hands(b); if (n) n = Math.min(3, Math.ceil(n / 2));
      for (i = 0; i < n; i++) { t = (i - (n - 1) / 2) * 24; x = m + (Math.abs(f.y) > Math.abs(f.x) ? t * 1.5 : 0); t = y + (Math.abs(f.y) > Math.abs(f.x) ? 0 : t); put(add, x, t, t - 5, cloud, b.id + i * 3, w); put(add, x, t, t + 3, cloud, b.id + i * 3, w + 1); put(add, x, t, t + 3.1, flash, b.id + i * 3); }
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
  G._.meetingArt = { sign: signOf, all: function () { var l = [], n; for (n = 0; n < 4; n++) l.push(bubble(n), flame(n)); for (n = 0; n < TURN; n += 2) l.push(G._.dustCloud(n, EARTH, false).blit(G._.dustCloud(n, EARTH, true), 0, 0)); for (n = 0; n < TURN; n += 4) l.push(G._.dustCloud(n, EARTH, false, true).blit(G._.dustCloud(n, EARTH, true, true), 0, 0)); return l; } };          // all: for whoever wants to look at them
})();
