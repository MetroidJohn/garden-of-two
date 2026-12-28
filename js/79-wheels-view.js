/* Garden of Two — chariots, carriages, sleighs and coaches in the picture: beside the stable while nobody needs them, on the way through the town with somebody on the seat and heads in the windows, once around
   the houses in a race, on the road between two towns, beside the fire at night, and as a small picture on the map of the planet. js/29-wheels.js says who drives where (design/WHEELS.md), js/67-wheels-art.js has
   the pictures and knows where everybody sits. js/79-herds-view.js is asked by js/70-view.js for everybody who has to do with an animal, and asks here first. Nothing in this file changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.herds || !V.more || !V.more.move || !G._.teamLayers || !G._.beastArt) return;                  // no display here
  var T = K.T, see = K.see, clock = K.clock, sky = K.sky, o = { Z: 3, speed: 1 }, NONE = [], SHOWN = ['chariot', 'carriage', 'sleigh', 'stagecoach', 'omnibus'], ROLL = { chariot: 2.1, sleigh: 4 }, RUNS = { chariot: 1 };
  function hex(s) { return s.split('').map(function (c) { return G.PAL[c]; }); } var SNOW = hex('wOw');
  function person(id) { return G.byId(G.S.people, id); }
  function safe(make) { try { return make(); } catch (e) { if (!safe.told) { safe.told = 1; console.error(e); } return null; } }
  function cars() { var h = G.S && G.S.herds; return (h && h.wheels && h.wheels.cars) || NONE; }

  /* ================================================================ pictures, made once and kept */
  var kept = new Map(), looks = new Map(), plans = new Map();
  function keep(key, make) { var c = kept.get(key); if (c) return c; if (kept.size > 900) kept.clear(); c = safe(make) || K.pics().arrow; kept.set(key, c); return c; }
  /* A town paints them in the color of its land. */
  function paintOf(k, t) { var l = t && t.hue >= 0 && G.REALM_INK && G.REALM_INK[t.hue]; return l && (k === 'carriage' || k === 'chariot') ? l.join('') : ''; }
  function carImg(k, layer, d, f, how, paint) {                                // how: d the pole lies on the ground, t with a trunk, n its lamps are lit, s there is snow on it
    return keep('c' + k + layer + d + (KEEPS[k] ? f : 0) + how + paint, function () { var p = G._.carPx(k, { dir: d, frame: f, layer: layer, paint: paint, down: how.indexOf('d') >= 0, trunk: how.indexOf('t') >= 0, night: how.indexOf('n') >= 0 }); if (how.indexOf('s') >= 0 && layer === 'front') p.snow(1); return p.canvas(); });
  }
  var KEEPS = { chariot: 1, carriage: 1, stagecoach: 1, omnibus: 1, hay: 1 };          // those that have wheels
  function lookOf(p) { return p.id + (G.stage ? G.stage(p) : '') + p.wear.id + p.head + (p.gear ? p.gear.face || '' : '') + (p.look ? p.look.hair : ''); }
  function who(p, l, pose, f) { return keep('p' + lookOf(p) + l.how + l.dir + (l.w || '') + (l.i ? 1 : 0) + (pose || '') + (f || 0), function () { return G._.teamPerson(p, l, { pose: pose, frame: f, stage: G.stage ? G.stage(p) : 'adult' }).canvas(); }); }
  function plan(k, d, n, m, driver) { var key = k + d + n + m + (driver ? 1 : 0), l = plans.get(key); if (!l) plans.set(key, l = G._.teamLayers(k, { dir: d, beasts: n, people: m, driver: driver })); return l; }
  function lookB(b) { var q = looks.get(b.id); if (!q || clock.now - q.at > 1400 || q.at > clock.now) { if (looks.size > 200) looks.clear(); looks.set(b.id, q = { at: clock.now, l: safe(function () { return G._.beastLook(b); }) || { k: 'horse', coat: {} } }); } return q.l; }
  function beastImg(b, d, pose, f, bells) { return safe(function () { return G._.beastArt(lookB(b).k, Object.assign({}, lookB(b), { pose: pose, frame: f, dir: d, halter: true, tack: d > 1 ? 'collar' + (bells ? ' bell' : '') : '' })); }); }

  /* ================================================================ one of them, wherever it is */
  /* How far it has come since the last picture: the wheels turn by that, and the legs of the animals. */
  var rolls = new Map();
  function rolled(id, x, y, kind, fast) {
    var m = rolls.get(id), d, w; if (!m) { if (rolls.size > 60) rolls.clear(); rolls.set(id, m = { x: x, y: y, w: 0, g: 0, side: 2, frame: -1 }); } if (m.frame === clock.frame) return m; d = Math.abs(x - m.x) + Math.abs(y - m.y); m.x = x; m.y = y; m.frame = clock.frame; if (d > 90) d = 0;
    w = ROLL[kind] || 1.5; m.w += Math.min(d / w, clock.dt / 26); m.g += Math.min(d / (fast ? 8.8 : 3.4), clock.dt / (fast ? 70 : 85)); if (m.w > 4000) m.w -= 4000; if (m.g > 4000) m.g -= 4000; m.d = d; return m;
  }
  function dots(x0, y0, x1, y1, c, sag) { var i, n = Math.max(2, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); K.ctx().fillStyle = G.PAL[c]; for (i = 0; i <= n; i++) K.dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * 3.14) * sag), 1, 1); }
  /* q: {k, id, beasts: [animals], people: [the driver first, or null], x, y: the ground under the driver, dir, go, fast, how, paint, tools: [what they hold], hit: they strike or shoot} */
  function paint(q) {
    var d = q.dir, x = Math.round(q.x), y = Math.round(q.y), l = plan(q.k, d, q.beasts.length, q.people.length, !!q.people[0]), m = rolled(q.id, q.x, q.y, q.k, q.fast), i, e, a, s, w = G._.CARS[q.k], f = q.go ? Math.floor(m.w) & 3 : 0, how = q.how + (sky.dark > 0.45 ? 'n' : ''), k = d === 3 ? -1 : 1, hand = null, late = null, pose = q.go ? q.fast ? 'run' : 'walk' : 'stand', up = q.go && (Math.floor(m.w) & 3) === 1 ? 1 : 0;
    if (d > 1) K.put(K.shade(Math.round(w.w * 0.42), 4), x + (d === 3 ? w.x - w.w / 2 : w.w / 2 - w.x) - Math.round(w.w * 0.42), y - 5); else K.put(K.shade(15, 4), x - 15, y - (d ? 6 : 23));
    for (i = 0; i < l.length; i++) {
      e = l[i];
      if (e.t === 'car') { K.put(carImg(q.k, e.layer, d, f, how, q.paint), x + e.x, y + e.y); continue; }
      if (e.t === 'beast') { a = beastImg(q.beasts[e.i], d, pose, q.go ? (Math.floor(m.g) + e.i * 2) & 3 : (clock.life + e.i * 1700) % 3400 < 380 ? 1 : 0, q.k === 'sleigh' && q.go); if (!a) continue; K.put(K.shade(d > 1 ? 11 : 8, 3), x + e.x - (d > 1 ? 11 : 8), y + e.y - 4); K.put(a.img, x + e.x - a.ax, y + e.y - a.ay); if (d > 1 && hand) dots(hand[0], hand[1], x + e.x - a.ax + a.tx, y + e.y - a.ay + a.ty, 'b', 3); continue; }
      s = q.people[e.i]; if (!s) continue; a = G._.teamSpot(e); w = e.how === 'stand' ? up : 0; K.put(who(s, e, e.how === 'stand' && e.i && q.hit ? 'work' : '', e.how === 'stand' && e.i && q.hit ? q.hit - 1 : 0), x + a[0], y + a[1] - w);
      if (!e.i && d > 1) hand = [x + a[0] + (d === 2 ? 6 : 17), y + a[1] + 15 - w]; if (q.tools && q.tools[e.i] && e.how === 'stand') { a = [x + a[0], y + a[1] - w]; s = K.held(q.tools[e.i], q.hit === 2 ? 1 : 0); if (q.hit) late = [s, a]; else K.put(d === 2 ? s : K.mirror(s), d === 2 ? a[0] + 14 : d === 3 ? a[0] - 2 : a[0] + 15, a[1] + 1); }          // over the shoulder while nothing happens
    }
    if (late && d !== 1) K.put(d === 2 ? K.mirror(late[0]) : late[0], d === 2 ? late[1][0] - 9 : late[1][0] + 20, late[1][1] + 1);          // and past the one who drives, as soon as it does
    if (q.go && o.speed > 0 && o.speed < 4 && !K.calm()) {
      s = G.hash(q.id, clock.frame, 74); if (q.k === 'sleigh') { if (s < 0.5) { a = K.bit(x + (d === 3 ? -28 : d === 2 ? 28 : 0) + (s - 0.25) * 12, y - 1, (d === 3 ? -16 : d === 2 ? 16 : 0) + (s - 0.25) * 30, -14 - s * 22, 70, 420); a.cols = SNOW; a.w = a.h = 1 + (clock.frame & 1); } } else if (s < (q.fast ? 0.3 : 0.05)) K.burst('dust', x + (d === 3 ? -20 : d === 2 ? 20 : 0), y - 1, 1, 7);
    }
  }
  function horses(c) { return c.ids.map(G.beast).filter(Boolean).slice(0, 2); }
  /* The one who drives stands for all of it. */
  function drawCar(r, c, x, y) {
    var p = r.p, d = p.dir & 3, go = p.pose === 'walk' || p.pose === 'carry', t = p.at ? G.trip(p.at) : null, l = [person(c.by) || p].concat(c.who.map(person).filter(Boolean)), m, f = p.pose === 'work' ? (Math.floor(clock.life / 280) & 1) + 1 : 0; if (!go && c.who.length && !f) { m = person(c.who[0]); if (m && m.pose === 'work') f = (Math.floor(clock.life / 280) & 1) + 1; }
    m = rolls.get(c.id); if (!go && m && m.dir !== undefined) d = m.dir;
    paint({ k: c.k, id: c.id, beasts: horses(c), people: l, x: x, y: y, dir: d, go: go && o.speed > 0, fast: RUNS[c.k] && (c.why === 'race' ? !(p.act && p.act.steps[p.act.i] && p.act.steps[p.act.i][0] === 'go') : !!t || c.st === 'war') || c.k === 'sleigh' && !!t, how: t && c.k === 'carriage' ? 't' : '', paint: paintOf(c.k, G.town(c.home)), hit: c.st === 'war' ? f : 0, tools: p.armed || c.st === 'war' ? l.map(function (q, i) { return i ? (q.armed && q.armed.w) || q.tool : null; }) : null });
    m = rolls.get(c.id); if (m) m.dir = d;
  }
  /* Unhitched: beside the stable, or where its people have left it. */
  function drawStill(q) { paint({ k: q.k, id: q.id, beasts: NONE, people: NONE, x: q.x, y: q.y, dir: q.dir, go: false, how: 'd' + (q.snow ? 's' : ''), paint: q.paint }); }

  /* At night: it stands beside the fire, and the horses on the other side of it. */
  function camp(c, t, i) {
    var m = K.map(), P = G.P, x = P.dx(P.wrap(((m && m.cx) || 0) * P.CW), t.x) * T, y = (t.y - ((m && m.cy) || 0) * P.CH) * T; horses(c).forEach(function (b, j) { var a = beastImg(b, 3, 'stand', (clock.life + (j + i * 2) * 1700) % 3400 < 380 ? 1 : 0), u = Math.round(x - 40 - (j + i * 2) * 24), v = Math.round(y - 14 + j * 7); if (a) { K.put(K.shade(11, 3), u - 11, v - 4); K.put(a.img, u - a.ax, v - a.ay); } });
    paint({ k: c.k, id: c.id, beasts: NONE, people: NONE, x: x + 52 + i * 62, y: y - 16 - i * 9, dir: 2, go: false, how: 'd', paint: paintOf(c.k, G.town(c.home)) });
  }
  /* js/79-herds-view.js: is somebody drawn here? True for everybody who sits in something, because one picture has all of them in it. */
  var herdPerson = V.herds.person;
  V.herds.person = function (r) {
    var p = r.p, c, t, l, i, x; if (!cars().length || !(c = G.carOf(p))) return herdPerson(r);
    if (p.at) {
      t = G.trip(p.at); if (!t || c.st !== 'road') return herdPerson(r); l = G.carsOn(t); i = l.indexOf(c);
      if (t.camp || t.wait || t.st === 'stay') { if (c.by === p.id) camp(c, t, Math.max(0, i)); return false; }          // they lie around the fire
      if (c.by !== p.id) return true; i = Math.max(0, i); if (t.up) drawCar(r, c, r.x + (i & 1 ? 34 : -4), r.y - t.up * i * 44); else drawCar(r, c, r.x - (t.face < 0 ? -1 : 1) * i * 84, r.y + (i & 1 ? 9 : 0)); return true;
    }
    if (c.st === 'road') { if (c.by !== p.id) return false; }                  // the others are not over the edge yet
    if (c.by !== p.id) return c.who.indexOf(p.id) >= 0; drawCar(r, c, r.x, r.y); return true;
  };

  /* ================================================================ once a picture */
  var move = V.more.move, parked = [], at = -1e9, of = null, cost = 0, posts = [{ type: 'prop', draw: drawPost }, { type: 'prop', draw: drawPost }];
  function park(t) {                                                           // beside the stable: looked up again now and then
    var i, n, s, q, k, S = G.S, snow = G.snowHere(t) > 0.3; if (of === S && clock.now - at < 900 && clock.now >= at) return parked; at = clock.now; of = S; parked = []; if (G.hereTown() !== t) return parked;
    SHOWN.forEach(function (k) { n = Math.min(3, Math.floor((t.stock && t.stock[k]) || 0)); for (i = 0; i < n; i++) { s = G.wheelSpot(t, k, i); if (!s) break; parked.push({ type: 'prop', draw: drawStill, k: k, id: -(SHOWN.indexOf(k) * 4 + i + 1), x: s.x * T, y: s.y * T, foot: s.y * T, dir: 2, snow: snow, paint: paintOf(k, t), item: k }); } }); return parked;
  }
  function inView(q) { return q.x > see.x0 - 70 && q.x < see.x1 + 70 && q.y > see.y0 - 10 && q.y < see.y1 + 64; }
  function look() {
    var t = G.town(G.focus), l, i, c, r, m, j, q, began = performance.now(), S = G.S, race; if (!t || !S.herds || !S.herds.wheels) return; K.at(o); l = park(t); for (i = 0; i < l.length; i++) if (inView(l[i])) K.add(l[i]); l = cars();
    for (i = 0; i < l.length; i++) {
      c = l[i]; if (c.st === 'stand' && c.land === t.id) { q = stands.get(c.id) || { type: 'prop', draw: drawStill, id: c.id, k: c.k, item: c.of || c.k, paint: paintOf(c.k, G.town(c.home)) }; stands.set(c.id, q); q.x = c.x * T; q.y = c.y * T; q.foot = q.y; m = rolls.get(c.id); q.dir = m && m.dir > 1 ? m.dir : 2; q.snow = false; if (inView(q)) K.add(q); continue; }
      if (c.land !== t.id && c.st !== 'road' || c.st === 'plan') continue; r = K.folk.get(c.by); if (!r || !r.out || r.p.at) continue; m = G._.CARS[c.k]; r.herdTall = r.herdTall || r.tall; r.tall = m.y - m.sits[0][1] + (m.sits[0][2] === 'stand' ? 20 : 17); r.foot = r.y + 0.3;          // as high as they sit, for whoever clicks on them, and for what they say
      for (j = 0; j < c.who.length; j++) { q = K.folk.get(c.who[j]); if (!q || q.p.at) continue; race = m.sits[j + 1] || m.sits[1]; q.herdTall = q.herdTall || q.tall; q.x = r.x + (race[0] + (race[4] || 0) / 2 - m.x) * (r.p.dir === 3 ? -1 : 1) * (r.p.dir > 1 ? 1 : 0.3); q.y = r.y; q.foot = r.foot - 0.1; q.tall = m.y - race[1] + (race[2] === 'head' ? 3 : 17); }
    }
    if (stands.size > 30) stands.clear(); race = G.raceIn(t); if (race && race.st !== 'over') line(race); cost += (performance.now() - began - cost) * 0.05; V.wheels.ms = cost;
  }
  var stands = new Map();
  /* Where a race begins and ends: two posts, and a ribbon on each. */
  function line(r) { var l = r.loop, n = l.length, dx = l[2] - l[n - 2], dy = l[3] - l[n - 1], d = Math.sqrt(dx * dx + dy * dy) || 1, w = r.who.length * 0.55 + 0.9, i; for (i = 0; i < 2; i++) { posts[i].x = (l[0] - dy / d * w * (i ? 1 : -1)) * T; posts[i].y = (l[1] + dx / d * w * (i ? 1 : -1)) * T; posts[i].foot = posts[i].y; posts[i].i = i; if (inView(posts[i])) K.add(posts[i]); } }
  function drawPost(q) { var f = K.calm() ? 0 : Math.floor(clock.life / 170 + q.i * 2) & 3; K.put(K.shade(3, 1), Math.round(q.x) - 3, Math.round(q.y) - 2); K.put(keep('post' + f, function () { var P = new G.Px(18, 28), i, y; P.rect(4, 3, 2, 23, 'd').rect(4, 3, 1, 23, 'e').set(4, 2, 'x').set(5, 2, 'v'); for (i = 0; i < 10; i++) { y = 4 + Math.round(Math.sin((i + f * 2.2) / 2.1) * (i > 2 ? 1 : 0.4)); P.rect(6 + i, y, 1, i > 7 ? 3 : 6, i & 2 ? 'w' : 'r'); } return P.outline().canvas(); }), Math.round(q.x) - 5, Math.round(q.y) - 26); }
  V.more.move = function (dt) { move(dt); look(); };

  /* A click on one that stands there says what it is. */
  var herdAt = V.herds.at;
  V.herds.at = function (x, y, pad) {
    var e = herdAt(x, y, pad), l = parked, i, q, w; if (e) return e; for (i = l.length - 1; i >= 0; i--) { q = l[i]; w = G._.CARS[q.k]; if (x > q.x - (q.dir === 3 ? w.w - w.x : w.x) && x < q.x + (q.dir === 3 ? w.x : w.w - w.x) && y > q.y - w.h + 6 && y < q.y + 3) return { type: 'wheels', id: q.item }; } return null;
  };
  G.on('pick', function (q) { if (q && q.type === 'wheels' && G.ui && G.ui.item) G.ui.item(q.id); });

  /* ================================================================ on the map of the planet, and on cards */
  var small = {}, rider = G._.riderPic;
  /* The whole of it as one picture, for the pin of a journey: js/72-far.js. still: it stands. */
  G._.wheelPic = function (t, now, still) {
    var l = G.carsOn(t), c = l[0], d, f, key, people, beasts; if (!c || t.sea) return null; still = still || t.camp || t.st === 'stay' || t.wait; d = still ? 2 : t.face < 0 ? 2 : 3; f = still ? 0 : Math.floor((now || 0) / 110) & 3; people = [person(c.by)].concat(c.who.map(person)).filter(Boolean); beasts = horses(c);
    key = c.id + '|' + c.k + d + f + (still ? 's' : '') + people.map(lookOf).join() + beasts.map(function (b) { return b.id; }).join() + paintOf(c.k, G.town(c.home)); if (small[key]) return small[key]; if (Object.keys(small).length > 80) small = {};
    return (small[key] = safe(function () { var p = G._.teamPx(c.k, { dir: d, wheel: f, gait: f, pose: still ? 'stand' : c.k === 'chariot' ? 'run' : 'walk', beasts: beasts.map(function (b) { return { k: lookB(b).k, o: lookB(b) }; }), people: people, paint: paintOf(c.k, G.town(c.home)) || undefined, trunk: c.k === 'carriage', stages: people.map(function (q) { return G.stage ? G.stage(q) : 'adult'; }) }), i = p.px.canvas(); i.far = 1; return i; }) || null);          // far: it is large enough as it is
  };
  G._.riderPic = function (tripId, now) { var t = G.byId(G.S.trips || NONE, tripId); return (t && cars().length && G._.wheelPic(t, now)) || (rider ? rider(tripId, now) : null); };
  G.on('loaded', function () { kept.clear(); looks.clear(); rolls.clear(); stands.clear(); small = {}; parked = []; at = -1e9; });

  V.wheels = { ms: 0, paint: paint, parked: function () { return parked; }, probe: function () { return { kept: kept.size, rolls: rolls }; } };
})();
