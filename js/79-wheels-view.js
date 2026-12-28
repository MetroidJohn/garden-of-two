/* Garden of Two — chariots, carriages, sleighs and coaches in the picture: beside the stable while nobody needs them, on the way through the town with somebody on the seat and heads in the windows, once around
   the houses in a race, on the road between two towns, beside the fire at night, and as a small picture on the map of the planet. js/29-wheels.js says who drives where (design/WHEELS.md), js/67-wheels-art.js has
   the pictures and knows where everybody sits. js/79-herds-view.js is asked by js/70-view.js for everybody who has to do with an animal, and asks here first. Nothing in this file changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.herds || !V.more || !V.more.move || !G._.teamLayers || !G._.beastArt) return;                  // no display here
  var T = K.T, see = K.see, clock = K.clock, sky = K.sky, o = { Z: 3, speed: 1 }, NONE = [], SHOWN = ['chariot', 'carriage', 'sleigh', 'stagecoach', 'omnibus'], ROLL = { chariot: 1.4, sleigh: 4 }, RUNS = { chariot: 1 };
  function hex(s) { return s.split('').map(function (c) { return G.PAL[c]; }); } var SNOW = hex('wOw');
  function person(id) { return G.byId(G.S.people, id); }
  function safe(make) { try { return make(); } catch (e) { if (!safe.told) { safe.told = 1; console.error(e); } return null; } }
  function cars() { var h = G.S && G.S.herds; return (h && h.wheels && h.wheels.cars) || NONE; }

  /* ================================================================ pictures, made once and kept */
  var kept = new Map(), looks = new Map(), plans = new Map();
  function keep(key, make) { var c = kept.get(key); if (c) return c; if (kept.size > 900) kept.clear(); c = safe(make) || K.pics().arrow; kept.set(key, c); return c; }
  /* A town paints them in the color of its land. */
  function paintOf(k, t) { var l = t && t.hue >= 0 && G.REALM_INK && G.REALM_INK[t.hue]; return l && (k === 'carriage' || k === 'chariot') ? l.join('') : ''; }
  /* how: d the pole lies on the ground, t with a trunk, n its lamps are lit, s there is snow on it, u the springs lift it, c a canvas over it; load: what lies in it */
  function carImg(k, layer, d, f, how, paint, load) {
    return keep('c' + k + layer + d + (k === 'sleigh' ? 0 : f) + how + paint + (load || ''), function () { var h = function (c) { return how.indexOf(c) >= 0; }, p = G._.carPx(k, { dir: d, frame: f, layer: layer, paint: paint, down: h('d'), trunk: h('t'), night: h('n'), up: h('u'), cover: h('c'), load: load }); if (h('s') && layer === 'front') p.snow(1); return p.canvas(); });
  }
  function lookOf(p) { return p.id + (G.stage ? G.stage(p) : '') + p.wear.id + p.head + (p.gear ? p.gear.face || '' : '') + (p.look ? p.look.hair : ''); }
  function who(p, l, move, f, night) { return keep('p' + lookOf(p) + l.how + l.dir + (l.w || '') + (move || '') + (f || 0) + (l.how === 'head' && night ? 'n' : ''), function () { var q = G._.teamPerson(p, l, { move: move, frame: f, stage: G.stage ? G.stage(p) : 'adult', night: night }), c = q.canvas(); c.fx = q.fx; c.fy = q.fy; return c; }); }
  function plan(k, d, n, m, driver) { var key = k + d + n + m + (driver ? 1 : 0), l = plans.get(key); if (!l) plans.set(key, l = G._.teamLayers(k, { dir: d, beasts: n, people: m, driver: driver })); return l; }
  function lookB(b) { var q = looks.get(b.id); if (!q || clock.now - q.at > 1400 || q.at > clock.now) { if (looks.size > 200) looks.clear(); looks.set(b.id, q = { at: clock.now, l: safe(function () { return G._.beastLook(b); }) || { k: 'horse', coat: {} } }); } return q.l; }
  function beastImg(b, d, pose, f, bells, sleeps) { return safe(function () { return G._.beastArt(lookB(b).k, Object.assign({}, lookB(b), { pose: pose, frame: f, dir: d, halter: true, ridden: 1, sleep: sleeps, tack: 'collar' + (bells ? ' bell' : '') })); }); }

  /* ================================================================ one of them, wherever it is */
  /* How far it has come since the last picture: the wheels turn by that, and the legs of the animals go by it. */
  var rolls = new Map();
  function rolled(id, x, y, kind, beast, fast) {
    var m = rolls.get(id), d, w, g; if (!m) { if (rolls.size > 60) rolls.clear(); rolls.set(id, m = { x: x, y: y, w: 0, g: 0, v: 0, how: 'walk', side: 2, frame: -1 }); } if (m.frame === clock.frame) return m; d = Math.sqrt((x - m.x) * (x - m.x) + (y - m.y) * (y - m.y)); m.x = x; m.y = y; m.frame = clock.frame; if (d > 90) d = 0;
    w = ROLL[kind] || 0.93; m.w += Math.min(d / w, clock.dt / 26); if (m.w > 6000) m.w -= 6000; if (clock.dt > 0 && d) m.v = m.v ? m.v + (d / clock.dt * 1000 - m.v) * 0.1 : d / clock.dt * 1000; g = G._.beastGait(beast ? lookB(beast).k : 'horse', 0, m.v / Math.max(1, clock.n > 1 ? Math.sqrt(clock.n) : 1), fast); m.how = g[0]; m.g = (m.g + Math.min(d / g[1], clock.dt / 134)) % 1; m.d = d; return m;
  }
  function dots(x0, y0, x1, y1, c, sag) { var i, n = Math.max(2, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); K.ctx().fillStyle = G.PAL[c]; for (i = 0; i <= n; i++) K.dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * 3.14) * sag), 1, 1); }
  /* q: {k, id, beasts: [animals], people: [the driver first, or null], x, y: the ground under the driver, dir, go, fast, how, paint, load, cover, tools: [what they hold], hit: they strike or shoot, mark(beast, picture, x, y): called for every animal} */
  var lit = [];
  function paint(q) {
    var n = K.wading ? K.wading({ x: q.x, y: q.y }) : 0, w = G._.CARS[q.k], half; if (!n || !V.herds.inWater) { drive(q, 0); return; }          // through a ford: the wheels are half under water
    half = q.dir > 1 ? Math.round(w.w * 0.42) : 17; V.herds.inWater(n, Math.round(q.x) + (q.dir === 3 ? Math.round(w.x - w.w / 2) : q.dir === 2 ? Math.round(w.w / 2 - w.x) : 0), Math.round(q.y), half, function () { drive(q, n); });
  }
  function drive(q, wade) {
    var d = q.dir, x = Math.round(q.x), y = Math.round(q.y) + wade, l = plan(q.k, d, q.beasts.length, q.people.length, !!q.people[0]), m = rolled(q.id, q.x, q.y, q.k, q.beasts[0], q.fast), i, e, a, s, h, w = G._.CARS[q.k], night = sky.dark > 0.45, f = q.go ? Math.floor(m.w) % 6 : 0, hand = null, late = null, pose = q.go ? m.how : 'stand', side = d > 1, t = clock.life + (q.id % 7) * 900;
    var up = q.go && !K.calm() && q.k !== 'sleigh' && [0, 0, 1, 0, 0, 1, 1, 0][Math.floor(m.w / 5) & 7] ? 1 : 0, how = (q.how || '') + (night ? 'n' : '') + (up ? 'u' : '') + (q.cover ? 'c' : ''), nod = q.go ? up : 0;          // the springs give on every bump, and everybody nods
    if (wade) d = q.dir; else if (side) K.put(K.shade(Math.round(w.w * 0.42), 4), x + (d === 3 ? w.x - w.w / 2 : w.w / 2 - w.x) - Math.round(w.w * 0.42) + 2, y - 5); else K.put(K.shade(18, 4), x - 17, y - (d ? 6 : 25));
    for (i = 0; i < l.length; i++) {
      e = l[i];
      if (e.t === 'car') { K.put(carImg(q.k, e.layer, d, f, how, q.paint || '', q.load), x + e.x, y + e.y); continue; }
      if (e.t === 'beast') {
        s = q.go ? (Math.floor(m.g * 8) + e.i * 3) & 7 : K.calm() ? 0 : night ? (Math.floor((t + e.i * 700) / 420) & 3) >> 1 : G._.beastNow('horse', 'stand', t + e.i * 2300); if (s === 5 || s === 6) s = q.go ? s : 0; a = beastImg(q.beasts[e.i], d, pose, s, q.k === 'sleigh'); if (!a) continue;
        if (!wade) K.put(K.shade(side ? 12 : 8, 3), x + e.x - (side ? 11 : 7), y + e.y - 4); K.put(a.img, x + e.x - a.ax, y + e.y - a.ay); if (q.mark) q.mark(q.beasts[e.i], a, x + e.x, y + e.y); if (side && hand) dots(hand[0], hand[1], x + e.x - a.ax + a.tx, y + e.y - a.ay + a.ty, 'V', 3); continue;
      }
      s = q.people[e.i]; if (!s) continue; h = e.how === 'stand' && e.i && q.hit ? 'slash' : e.how === 'stand' ? (e.i ? 'stand' : 'drive1') : ''; a = who(s, e, h === 'drive1' ? 'hold' : h, h === 'slash' ? q.hit * 3 : K.calm() ? 0 : e.how === 'head' || e.how === 'bench' ? [0, 0, 0, 1, 1, 3, 4, 0][Math.floor((t + e.i * 1300) / 700) & 7] : q.go && e.how === 'drive' ? Math.floor(t / 180) & 7 : 0, night); K.put(a, x + e.x - a.fx, y + e.y - a.fy - nod);
      if (!e.i && side) { h = safe(function () { return G._.handSpot(s, { move: e.how === 'stand' ? 'hold' : e.how, dir: d, frame: 0, stage: G.stage ? G.stage(s) : 'adult' }); }); hand = [x + e.x + (h ? h.fx : 0), y + e.y + (h ? h.fy : -8) - nod]; } if (q.tools && q.tools[e.i] && e.how === 'stand') { s = K.held(q.tools[e.i], q.hit === 2 ? 1 : 0); a = [x + e.x, y + e.y - nod]; if (q.hit) late = [s, a]; else K.put(d === 2 ? s : K.mirror(s), a[0] + (d === 2 ? 2 : -12), a[1] - 26); }          // over the shoulder while nothing happens
    }
    if (late && d !== 1) K.put(d === 2 ? K.mirror(late[0]) : late[0], late[1][0] + (d === 2 ? -20 : 8), late[1][1] - 24);          // and past the one who drives, as soon as it does
    if (night && (LAMPS[q.k] || q.cover)) lit.push([x + (d === 2 ? -10 : d === 3 ? 10 : 0), y - (q.k === 'wagon' ? 10 : 32), 40]);
    if (q.go && !wade && o.speed > 0 && o.speed < 4 && !K.calm()) {
      s = G.hash(q.id, clock.frame, 74); if (q.k === 'sleigh') { if (s < 0.6) { a = K.bit(x + (d === 3 ? -34 : d === 2 ? 34 : 0) + (s - 0.25) * 14, y - 1, (d === 3 ? -16 : d === 2 ? 16 : 0) + (s - 0.25) * 30, -14 - s * 22, 70, 460); a.cols = SNOW; a.w = a.h = 1 + (clock.frame & 1); } } else if (s < (q.fast ? 0.34 : 0.09)) K.burst('dust', x + (d === 3 ? w.x - w.w + 12 : d === 2 ? w.w - w.x - 12 : 0) + (s * 100 % 1 - 0.5) * 8, y - 1, 1, 7);
    }
  }
  var LAMPS = { carriage: 1, stagecoach: 1, omnibus: 1, sleigh: 1 };
  var lamps = V.more.lights; V.more.lights = function () { var i; if (lamps) lamps(); for (i = 0; i < lit.length; i++) K.glow(lit[i][0], lit[i][1], lit[i][2], false, false, i); };          // their lanterns light the road at night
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
    var m = K.map(), P = G.P, x = P.dx(P.wrap(((m && m.cx) || 0) * P.CW), t.x) * T, y = (t.y - ((m && m.cy) || 0) * P.CH) * T; horses(c).forEach(function (b, j) { var a = beastImg(b, 3, 'stand', (Math.floor((clock.life + (j + i * 2) * 700) / 420) & 3) >> 1, false, sky.dark > 0.5), u = Math.round(x - 48 - (j + i * 2) * 30), v = Math.round(y - 14 + j * 8); if (a) { K.put(K.shade(12, 3), u - 11, v - 4); K.put(a.img, u - a.ax, v - a.ay); } });
    paint({ k: c.k, id: c.id, beasts: NONE, people: NONE, x: x + 58 + i * 76, y: y - 18 - i * 10, dir: 2, go: false, how: 'd', paint: paintOf(c.k, G.town(c.home)) });
  }
  /* js/79-herds-view.js: is somebody drawn here? True for everybody who sits in something, because one picture has all of them in it. */
  var herdPerson = V.herds.person;
  V.herds.person = function (r) {
    var p = r.p, c, t, l, i, x; if (!cars().length || !(c = G.carOf(p))) return herdPerson(r);
    if (p.at) {
      t = G.trip(p.at); if (!t || c.st !== 'road') return herdPerson(r); l = G.carsOn(t); i = l.indexOf(c);
      if (t.camp || t.wait || t.st === 'stay') { if (c.by === p.id) camp(c, t, Math.max(0, i)); return false; }          // they lie around the fire
      if (c.by !== p.id) return true; i = Math.max(0, i); if (t.up) drawCar(r, c, r.x + (i & 1 ? 38 : -4), r.y - t.up * i * 58); else drawCar(r, c, r.x - (t.face < 0 ? -1 : 1) * i * 104, r.y + (i & 1 ? 10 : 0)); return true;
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
    lit.length = 0; var t = G.town(G.focus), l, i, c, r, m, j, q, began = performance.now(), S = G.S, race; if (!t || !S.herds || !S.herds.wheels) return; K.at(o); l = park(t); for (i = 0; i < l.length; i++) if (inView(l[i])) K.add(l[i]); l = cars();
    for (i = 0; i < l.length; i++) {
      c = l[i]; if (c.st === 'stand' && c.land === t.id) { q = stands.get(c.id) || { type: 'prop', draw: drawStill, id: c.id, k: c.k, item: c.of || c.k, paint: paintOf(c.k, G.town(c.home)) }; stands.set(c.id, q); q.x = c.x * T; q.y = c.y * T; q.foot = q.y; m = rolls.get(c.id); q.dir = m && m.dir > 1 ? m.dir : 2; q.snow = false; if (inView(q)) K.add(q); continue; }
      if (c.land !== t.id && c.st !== 'road' || c.st === 'plan') continue; r = K.folk.get(c.by); if (!r || !r.out || r.p.at) continue; m = G._.CARS[c.k]; r.herdTall = r.herdTall || r.tall; r.tall = m.y - m.sits[0][1] + (m.sits[0][2] === 'stand' ? 31 : 20); r.foot = r.y + 0.3;          // as high as they sit, for whoever clicks on them, and for what they say
      for (j = 0; j < c.who.length; j++) { q = K.folk.get(c.who[j]); if (!q || q.p.at) continue; race = m.sits[j + 1] || m.sits[1]; q.herdTall = q.herdTall || q.tall; q.x = r.x + (race[0] + (race[4] || 0) / 2 - m.x) * (r.p.dir === 3 ? -1 : 1) * (r.p.dir > 1 ? 1 : 0.3); q.y = r.y; q.foot = r.foot - 0.1; q.tall = m.y - race[1] + (race[2] === 'head' ? 3 : race[2] === 'stand' ? 31 : 20); }
    }
    if (stands.size > 30) stands.clear(); race = G.raceIn(t); if (race && race.st !== 'over') line(race); cost += (performance.now() - began - cost) * 0.05; V.wheels.ms = cost;
  }
  var stands = new Map();
  /* Where a race begins and ends: two posts, and a ribbon on each. */
  function line(r) { var l = r.loop, n = l.length, dx = l[2] - l[n - 2], dy = l[3] - l[n - 1], d = Math.sqrt(dx * dx + dy * dy) || 1, w = r.who.length * 0.55 + 0.9, i; for (i = 0; i < 2; i++) { posts[i].x = (l[0] - dy / d * w * (i ? 1 : -1)) * T; posts[i].y = (l[1] + dx / d * w * (i ? 1 : -1)) * T; posts[i].foot = posts[i].y; posts[i].i = i; if (inView(posts[i])) K.add(posts[i]); } }
  function drawPost(q) { var f = K.calm() ? 0 : Math.floor(clock.life / 130 + q.i * 4) & 7; K.put(K.shade(4, 2), Math.round(q.x) - 3, Math.round(q.y) - 3); K.put(keep('post' + f, function () { var P = new G.Px(26, 42), i; for (i = 3; i < 39; i++) P.set(4, i, 'e').set(5, i, 'd').set(6, i, 'b'); for (i = 6; i < 38; i += 7) P.set(4, i, 'w').set(5, i, 'w').set(6, i, '2').set(4, i + 1, 'w').set(5, i + 1, 'w').set(6, i + 1, '2'); P.set(4, 1, 'X').set(5, 1, 'x').set(6, 2, 'v').set(4, 2, 'x').set(5, 2, 'v'); P.contour(); return P.flag(7, 4, 16, 9, f, 8, { a: 'pqrsS', b: '21www' }, ['aaaabbbbaaaabbbb', 'aaaabbbbaaaabbbb', 'aaaabbbbaaaabbbb', 'bbbbaaaabbbbaaaa', 'bbbbaaaabbbbaaaa', 'bbbbaaaabbbbaaaa', 'aaaabbbbaaaabb..', 'aaaabbbbaaaa....', 'aaaabbbbaa......']).canvas(); }), Math.round(q.x) - 5, Math.round(q.y) - 39); }
  V.more.move = function (dt) { move(dt); look(); };

  /* A click on one that stands there says what it is. */
  var herdAt = V.herds.at;
  V.herds.at = function (x, y, pad) {
    var e = herdAt(x, y, pad), l = parked, i, q, w; if (e) return e; for (i = l.length - 1; i >= 0; i--) { q = l[i]; w = G._.CARS[q.k]; if (x > q.x - (q.dir === 3 ? w.w - w.x : w.x) && x < q.x + (q.dir === 3 ? w.x : w.w - w.x) && y > q.y - w.y + 6 && y < q.y + 3) return { type: 'wheels', id: q.item }; } return null;
  };
  G.on('pick', function (q) { if (q && q.type === 'wheels' && G.ui && G.ui.item) G.ui.item(q.id); });

  /* ================================================================ on the map of the planet, and on cards */
  var small = {}, rider = G._.riderPic;
  /* The whole of it as one picture, for the pin of a journey: js/72-far.js. still: it stands. */
  G._.wheelPic = function (t, now, still) {
    var l = G.carsOn(t), c = l[0], d, f, key, people, beasts; if (!c || t.sea) return null; still = still || t.camp || t.st === 'stay' || t.wait; d = still ? 2 : t.face < 0 ? 2 : 3; f = still ? 0 : Math.floor((now || 0) / 90) & 7; people = [person(c.by)].concat(c.who.map(person)).filter(Boolean); beasts = horses(c);
    key = c.id + '|' + c.k + d + f + (still ? 's' : '') + people.map(lookOf).join() + beasts.map(function (b) { return b.id; }).join() + paintOf(c.k, G.town(c.home)); if (small[key]) return small[key]; if (Object.keys(small).length > 80) small = {};
    return (small[key] = safe(function () { var p = G._.teamPx(c.k, { dir: d, wheel: f * 3 % 6, gait: f, pose: still ? 'stand' : c.k === 'chariot' ? 'run' : 'trot', beasts: beasts.map(function (b) { return { k: lookB(b).k, o: lookB(b) }; }), people: people, paint: paintOf(c.k, G.town(c.home)) || undefined, trunk: c.k === 'carriage', stages: people.map(function (q) { return G.stage ? G.stage(q) : 'adult'; }) }), i = p.px.canvas(); i.far = 1; return i; }) || null);          // far: it is large enough as it is
  };
  G._.riderPic = function (tripId, now) { var t = G.byId(G.S.trips || NONE, tripId); return (t && cars().length && G._.wheelPic(t, now)) || (rider ? rider(tripId, now) : null); };
  G.on('loaded', function () { kept.clear(); looks.clear(); rolls.clear(); stands.clear(); small = {}; parked = []; at = -1e9; });

  V.wheels = { ms: 0, paint: paint, parked: function () { return parked; }, probe: function () { return { kept: kept.size, rolls: rolls }; } };
})();
