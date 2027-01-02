/* Garden of Two — the animals that live with people, and people with them, in the picture: herds behind their fence and on the grass, heads that look out of a stable, somebody on a horse, somebody
   with a rope, milking, shearing, brushing, an ox in front of a plow, horses in front of a wagon, and the bare ground where too many of them graze. js/29-herds.js says who they are and what they do
   (design/HERDS.md), js/67-beast-art.js and js/65-builds-herds.js have the pictures, js/79-wheels-view.js puts wagons together. js/70-view.js asks four times: whether somebody is drawn here (V.herds.person), what lies
   under the pointer (at), where an animal is (box), and once for the map of the planet (G._.riderPic). Nothing in this file changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !G._.beastArt || !V.more || !V.more.move) return;                  // no display here
  var T = K.T, see = K.see, clock = K.clock, sky = K.sky, hash = G.hash, o = { Z: 3, speed: 1 }, recs = new Map(), shown = [], hands = new Map(), town = null, stamp = 0, NONE = [];
  var POSES = { stand: 1, walk: 1, run: 1, graze: 1, lie: 1 }, FRONTS = { horse: 1, donkey: 1, cow: 1, aurochs: 1, sheep: 1, goat: 1, pig: 1, boar: 1, dog: 1, wolf: 1 }, BULK = { horse: 12, cow: 13, aurochs: 14, donkey: 10, sheep: 8, goat: 7, pig: 10, boar: 9, dog: 6, wolf: 8, hen: 4 }, LONG_NOSE = { horse: 12, cow: 12, aurochs: 12, donkey: 9, pig: 5, sheep: 3, goat: 3 };
  if (G._.paddock) G._.paddock.live = true;
  function inView(x, y, r) { return x > see.x0 - r && x < see.x1 + r && y > see.y0 - 8 && y < see.y1 + r + 14; }
  function known(id) { return !!(G.S.known && G.S.known[id]); }
  function safe(make) { try { return make(); } catch (e) { if (!safe.told) { safe.told = 1; console.error(e); } return null; } }

  /* ================================================================ one record for each animal: where it is drawn, what it looks like, the pictures it has needed so far */
  function rec(b) {
    var r = recs.get(b.id), l, k; if (!r) { r = { type: 'prop', id: b.id, x: b.x * T, y: b.y * T, foot: 0, draw: drawBeast, arts: {}, o: null, key: '', off: hash(b.id, 6, 12) * 4000, side: hash(b.id, 2, 13) < 0.5 ? 2 : 3, dir: 2, pose: 'stand', how: 'walk', vx: 0, vy: 0, at: -1e9, w: 20, h: 16, still: 0, hid: 0, mark: 0, leg: 0, v: 0, call: null, back: 0 }; recs.set(b.id, r); }
    r.b = b; if (clock.now - r.at < 1100 && r.at <= clock.now) return r;
    r.at = clock.now; l = safe(function () { return G._.beastLook(b); }) || { k: 'dog', coat: {} }; k = [l.k, l.coat.base, l.coat.spots, l.coat.mane, l.sex, l.young, l.bred, l.big, l.wool, l.shorn, l.milk].join(); if (k !== r.key) { r.key = k; r.o = l; r.arts = {}; } return r;
  }
  /* more: 1 with a halter, 2 with all it wears for riding or pulling, 3 asleep, 4 glad to see somebody */
  function pic(r, pose, frame, dir, more) {
    var key = pose + frame + dir + (more | 0), a = r.arts[key]; if (a) return a;
    return (r.arts[key] = safe(function () { return G._.beastArt(r.o.k, Object.assign({}, r.o, { pose: pose, frame: frame, dir: dir, halter: more === 1 || more === 2, sleep: more === 3, wag: more === 4, ridden: more === 2 && r.b.st === 'ridden', tack: more === 2 ? tackOf(r) : r.b.k === 'cow' && r.b.name && r.o.bred > 0 && r.o.sex === 'f' && !r.o.young ? 'bell' : '' })); }) || { img: K.pics().arrow, ax: 5, ay: 5, tx: 5, ty: 5, sx: 5, sy: 5, w: 10, h: 10 });
  }
  function tackOf(r) { return r.b.st === 'pulling' ? 'collar' : r.b.k === 'cow' ? '' : r.b.st === 'ridden' ? known('saddle') ? 'saddle' : known('bridle') || known('woven_clothes') ? 'blanket' : '' : 'bags'; }
  /* What it does when nobody says so: by day it grazes, stands and rests, each for a while, and at night it sleeps. */
  function idle(r) {
    var n = Math.floor((clock.life + r.off * 3) / 7000), q = hash(r.id, n, 71), k = r.b.k; if (sky.dark > 0.62) return q < 0.8 ? 'lie' : 'stand';
    return k === 'dog' ? (q < 0.45 ? 'lie' : q < 0.6 ? 'graze' : 'stand') : q < 0.56 ? 'graze' : q < 0.84 ? 'stand' : 'lie';
  }
  var REACH = { horse: 14, donkey: 11, cow: 14, aurochs: 14, sheep: 9, goat: 9, pig: 10, boar: 11, dog: 6, wolf: 10 };          // how close the water has to be, a little less than their mouth is away
  var PLAYS = { horse: 1, donkey: 1, cow: 1, sheep: 1, goat: 1, pig: 1, dog: 1 }, dogs = [];
  /* And how exactly: the young ones jump about, a dog sits and wags its tail when somebody it knows is near, wolves howl at the night, a horse sleeps on its feet; dogs and wolves have an eye on everything. */
  function mood(r, pose) {
    var k = r.o.k, n = Math.floor((clock.life + r.off * 3) / 6500), q = hash(r.id, n, 79), late = sky.dark > 0.5, w;
    if (pose === 'lie') return late || (q < 0.24 && !r.o.young) ? 'sleep' : 'lie'; if (late) return k === 'wolf' && q < 0.4 ? 'howl' : k === 'dog' && q < 0.7 ? 'sit' : 'stand';
    if (q > 0.38 && REACH[k] && (w = K.shore(r, REACH[k] * (r.o.young ? 0.62 : 1)))) { r.dir = r.side = w; return 'drink'; }          // it stands at the water
    if (r.o.young && PLAYS[k] && q < 0.4) return 'play'; if (k === 'dog' && pose === 'stand' && q < 0.6) return 'sit'; return pose;
  }
  function follow(r, alpha) {
    var called = r.call && r.call.stamp >= stamp - 1 ? r.call : null, b = r.b, had = b.px !== undefined && b.px !== null, px = had ? b.px : b.x, py = had ? b.py : b.y, tx = (px + (b.x - px) * alpha) * T, ty = (py + (b.y - py) * alpha) * T, k = 1, dx, dy, goes, p;
    if (o.speed >= 10 || !had) k = 1 - Math.exp(-clock.dt / (o.speed >= 10 ? 70 : 380)); if (Math.abs(tx - r.x) > 120 || Math.abs(ty - r.y) > 120 || r.mark < stamp - 2) k = 1;
    if (called) { tx = called.x; ty = called.y; } else if (r.call) { r.call = null; r.back = 1; }
    if (called || r.back) {                                                    // somebody has called it, or it goes back to where it was
      dx = tx - r.x; dy = ty - r.y; k = Math.sqrt(dx * dx + dy * dy); r.mark = stamp; if (o.speed === 0) { r.dir = r.side; r.foot = r.y; r.near = k < 2; return; } /* the world stands still */ if (k > 150 || k < 1.2 || o.speed >= 10) { r.x = tx; r.y = ty; r.back = 0; r.pose = 'stand'; if (called) r.side = called.side; } else { k = Math.min(1, clock.dt * 0.045 * Math.max(1, clock.pace) / k); r.x += dx * k; r.y += dy * k; r.pose = o.speed ? 'walk' : 'stand'; r.side = dx < 0 ? 2 : 3; step(r, Math.sqrt(dx * dx + dy * dy) * k, false); }
      r.dir = r.side; r.foot = r.y; r.near = k >= 0 && Math.abs(tx - r.x) + Math.abs(ty - r.y) < 2; return;
    }
    if (b.st === 'led' && b.with && LONG_NOSE[b.k] && (p = K.folk.get(b.with)) && p.out && Math.abs(p.x - tx) < 60 && Math.abs(p.y - ty) < 40) { dx = Math.abs(p.x - tx) < 3 ? (r.side === 2 ? 1 : -1) : tx > p.x ? 1 : -1; if (Math.abs(p.y - ty) < Math.abs(p.x - tx) * 2 + 6) tx += dx * LONG_NOSE[b.k]; k = Math.min(k, 1 - Math.exp(-clock.dt / 120)); if (r.mark < stamp - 2) k = 1; }          // its nose does not walk through whoever leads it
    dx = (tx - r.x) * k; dy = (ty - r.y) * k; r.x += dx; r.y += dy; r.vx += (dx - r.vx) * 0.2; r.vy += (dy - r.vy) * 0.2; goes = had ? Math.abs(b.x - b.px) + Math.abs(b.y - b.py) > 0.004 : Math.abs(dx) + Math.abs(dy) > 0.06;
    if (k === 1 && !had) goes = false; if (o.speed === 0) goes = goes && had;
    if (goes) { r.pose = b.pose === 'run' ? 'run' : 'walk'; step(r, Math.sqrt(dx * dx + dy * dy), r.pose === 'run'); if (Math.abs(r.vx) > 0.02) r.side = r.vx < 0 ? 2 : 3; else if (b.face) r.side = b.face > 0 ? 3 : 2; r.dir = FRONTS[r.o.k] && Math.abs(r.vy) > Math.abs(r.vx) * 1.7 ? (r.vy > 0 ? 0 : 1) : r.side; }
    else { r.v = 0; r.pose = b.pose && b.pose !== 'walk' && b.pose !== 'run' && b.pose in POSES ? b.pose : idle(r); if (b.face && !r.call) r.side = b.face > 0 ? 3 : 2; r.dir = r.side; }
    r.foot = r.y; r.mark = stamp;
  }
  /* Its legs follow the ground it covers, so that no foot slides, and how fast it goes says whether it walks, trots or gallops: G._.beastGait. */
  function step(r, d, run) { var g; if (clock.dt > 0 && d < 60) r.v = r.v ? r.v + (d / clock.dt * 1000 - r.v) * 0.12 : d / clock.dt * 1000; g = G._.beastGait(r.o.k, r.o.young, r.v / Math.max(1, clock.n > 1 ? Math.sqrt(clock.n) : 1), run); r.how = g[0]; r.leg = (r.leg + Math.min(d / g[1], clock.dt / 134)) % 1; }
  function frameOf(r, pose) { if (pose === 'walk' || pose === 'trot' || pose === 'canter' || pose === 'run') return Math.floor(r.leg * 8) & 7; return K.calm() ? 0 : G._.beastNow(r.o.k, pose, clock.life + r.off); }
  function put(a, x, y) { K.put(a.img, x - a.ax, y - a.ay); }
  function mark(r, a, x, y) { r.bx = x - a.ax; r.by = y - a.ay; r.w = a.w; r.h = a.h; shown.push(r); if (a.eyes && sky.dark > 0.55 && !behind(r, r.bx + a.eyes[0][0], r.by + a.eyes[0][1])) a.eyes.forEach(function (e) { eyes.push(r.bx + e[0], r.by + e[1]); }); }
  /* The eyes of the wolves shine in the dark, painted after the night has been laid over everything. Not through a tree, though: asked four times a second. */
  var eyes = [], shine = V.woe.shine;
  function behind(r, x, y) {
    if (clock.now - (r.dimAt || -1e9) < 250) return r.dim; r.dimAt = clock.now; r.dim = false;
    K.things.forEach(function (e) { var i = e.img; if (!r.dim && i && e.foot > r.y && Math.abs(e.px + i.width / 2 - x) < i.width * 0.36 && y > e.py + i.height * 0.14 && y < e.py + i.height) r.dim = true; }); return r.dim;
  }
  V.woe.shine = function () { shine(); K.sheet().cx.fillStyle = G.PAL.X; for (var i = 0; i < eyes.length; i += 2) K.dot(eyes[i], eyes[i + 1], 1, 1); eyes.length = 0; };
  function shadow(r, x, y) { var w = Math.round((BULK[r.o.k] || 7) * (r.o.young ? 0.64 : 1) * (r.dir < 2 ? 0.6 : 1)); K.put(K.shade(w, w > 7 ? 3 : 2), x - w + 1, y - (w > 7 ? 4 : 3)); }
  /* In shallow water it has sunk in by n, as people do: nothing is seen below the surface, and a ring of light goes around what comes out of it. draw(n) paints it so much lower; half: how wide it is to each side. */
  function inWater(n, x, y, half, draw) { var s = K.sheet(), c = s.cx, f = Math.floor(clock.life / 260) & 1, i, a = x - half - f, b = x + half + f; c.save(); c.beginPath(); c.rect(0, 0, s.W, Math.round((y + 1) * s.Z) - s.top); c.clip(); draw(n); c.restore(); c.fillStyle = G.PAL.o; K.dot(a + 2, y, b - a - 3, 1); for (i = a; i <= b; i += 3) { c.fillStyle = G.PAL[(i + f) % 4 ? 'O' : 'w']; K.dot(i, y + (i < a + 2 || i > b - 3 ? 0 : 1), 2, 1); } }
  function deep(r) { return K.wading ? K.wading(r) : 0; }
  function place(r, a, x, y) { var n = deep(r); if (!n) { shadow(r, x, y); put(a, x, y); } else inWater(n, x, y, Math.round((BULK[r.o.k] || 7) * (r.o.young ? 0.6 : 0.9) * (r.dir < 2 ? 0.5 : 1)), function () { put(a, x, y + n); }); return n; }
  function dots(x0, y0, x1, y1, c, sag) { var i, n = Math.max(2, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); K.ctx().fillStyle = G.PAL[c]; for (i = 0; i <= n; i++) K.dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * 3.14) * sag), 1, 1); }

  function drawBeast(r) {
    if (r.hid === stamp) return; if (r.b.k === 'hen') { drawFlock(r); return; }
    if ((r.b.mood || r.struck) && r.still !== stamp && V.wild && wild(r)) return;
    var led = r.b.st === 'led' && r.b.with, moves = r.pose === 'walk' || r.pose === 'run', pose = r.still === stamp ? 'stand' : moves ? r.how : led ? 'stand' : mood(r, r.pose), dir = r.still === stamp ? r.side : r.dir, f = frameOf(r, pose), a, x = Math.round(r.x), y = Math.round(r.y), p, h, glad = 0, late = sky.dark > 0.5, doze;
    if (r.o.k === 'dog' && !moves && (pose === 'sit' || pose === 'stand') && !late && glads(r)) { glad = 4; f = K.calm() ? 0 : G._.beastNow('dog', 'wag', clock.life + r.off); } doze = late && pose === 'stand' && r.still !== stamp && r.b.k !== 'dog'; if (doze && !led) f = f === 1 ? 1 : 0;
    a = pic(r, pose, f, dir, led ? 1 : doze ? 3 : glad);
    if (pose === 'drink' && f < 4) K.sip(x + (dir === 3 ? 2 : -2) + a.tx - a.ax, y, r.off);
    place(r, a, x, y); mark(r, a, x, y);
    if (r.how !== 'walk' && moves && r.pose === 'run' && o.speed > 0 && o.speed < 4 && !K.calm() && hash(r.id, clock.frame, 72) < 0.09) K.burst('dust', x, y - 1, 1, 8);
    if (led && (p = K.folk.get(r.b.with)) && p.out && Math.abs(p.x - x) < 84 && Math.abs(p.y - y) < 60) { h = handOf(p); dots(x - a.ax + a.tx, y - a.ay + a.ty, Math.round(p.x) + h[0], Math.round(p.y) + h[1], 'e', Math.max(1, 5 - Math.abs(p.x - x) / 12)); }
  }
  /* A wild one that threatens somebody, butts, kicks or bolts: js/79-wild-view.js says how. */
  function wild(r) { var d = V.wild.how(r, r.b, r.o.k, r.pose === 'walk' || r.pose === 'run'), a; if (!d) return false; a = pic(r, d.how, d.f, d.dir, 0); place(r, a, Math.round(r.x), Math.round(r.y)); mark(r, a, Math.round(r.x), Math.round(r.y)); return true; }
  /* Is somebody near whom this dog likes? Looked up now and then. */
  function glads(r) { var i, p, l; if (clock.now - (r.gladAt || -1e9) < 900 && clock.now >= r.gladAt) return r.glad; r.gladAt = clock.now; r.glad = false; l = K.all; for (i = 0; i < l.length && !r.glad; i++) { p = l[i]; if (p.out && Math.abs(p.x - r.x) < 34 && Math.abs(p.y - r.y) < 26 && p.p.pose !== 'sleep') r.glad = true; } return r.glad; }
  /* Where the hand with the rope is, from the ground under their feet. */
  function handOf(p) { var walks = p.p.pose === 'walk', s = safe(function () { return G._.handSpot(p.p, { dir: p.p.dir & 3, move: walks && leads(p) ? 'lead' : p.p.pose === 'carry' ? 'carry' : walks ? 'walk' : 'stand', frame: walks ? Math.floor((p.leg || 0) / 4 * 8) % 8 : 0, stage: p.stage }); }); return s ? [s.fx, s.fy] : [0, -12]; }
  function leads(p) { return !p.p.tool && !(p.p.gear && p.p.gear.hand) && !p.p.armed && !p.p.umbrella; }

  /* Hens are counted together, and yet every one of them has somewhere to be: one cock, hens, and chicks at their heels. */
  function drawFlock(r) {
    var n = Math.min(9, r.b.n || 1), i, s, u, x0, y0, x1, y1, x, y, l = [], t, late = sky.dark > 0.6; mark(r, { ax: 14, ay: 14, w: 28, h: 18 }, r.x, r.y);
    for (i = 0; i < n; i++) { t = (clock.life + r.off + i * 911) / 2300; s = Math.floor(t); u = Math.min(1, (t - s) * 1.9); x0 = spot(r.id, i, s, 0); y0 = spot(r.id, i, s, 1); x1 = spot(r.id, i, s + 1, 0); y1 = spot(r.id, i, s + 1, 1); if (late) u = 0, x1 = x0 = spot(r.id, i, 0, 0) * 0.4, y1 = y0 = spot(r.id, i, 0, 1) * 0.4; l.push({ i: i, s: s, u: u, d: Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), x: r.x + x0 + (x1 - x0) * u, y: r.y + y0 + (y1 - y0) * u, walk: u > 0 && u < 1 && o.speed > 0, dir: Math.abs(y1 - y0) > Math.abs(x1 - x0) * 1.6 ? (y1 > y0 ? 0 : 1) : x1 < x0 ? 2 : 3 }); }
    l.sort(function (p, q) { return p.y - q.y; });
    l.forEach(function (q) {
      var i = q.i, cock = i === 0 && n > 2, chick = i > 6, t = clock.life + r.off + i * 700, h = hash(r.id * 7 + i, q.s, 80), pose, f, dir = q.walk ? q.dir : q.dir < 2 ? (h < 0.5 ? 2 : 3) : q.dir, key, a, g = G._.beastGait('hen', chick, 1);
      if (q.walk) { pose = 'walk'; f = Math.floor(q.u * q.d / g[1] * 8) & 7; } else { pose = late ? 'sleep' : cock && (h < 0.3 || sky.dark > 0.2) ? 'crow' : h < 0.7 ? 'graze' : h < 0.76 && !chick ? 'flap' : h < 0.84 ? 'lie' : 'stand'; f = K.calm() ? 0 : G._.beastNow('hen', pose, t); }
      key = 'n' + (cock ? 'm' : chick ? 'y' : 'f') + (i & 3) + pose + f + dir; a = r.arts[key]; if (!a) { a = safe(function () { return G._.beastArt('hen', Object.assign({}, r.o, { sex: cock ? 'm' : 'f', young: chick ? 1 : 0, pose: pose, frame: f, dir: dir, v: i & 3 })); }); if (!a) return; r.arts[key] = a; }
      x = Math.round(q.x); y = Math.round(q.y); K.put(K.shade(chick ? 2 : 4, 1), x - (chick ? 2 : 4), y - 2); put(a, x, y);
    });
  }
  function spot(id, i, s, axis) { return (hash(id * 7 + i, s, 73 + axis) - 0.5) * (axis ? 30 : 66); }

  /* ================================================================ people on and with animals */
  var sat = new Map();
  function kept(key, make) { var c = sat.get(key); if (c) return c; if (sat.size > 700) sat.clear(); c = safe(make) || { img: K.pics().arrow, ax: 5, ay: 5, tx: 5, ty: 5, hx: 5, hy: 5, w: 10, h: 10 }; sat.set(key, c); return c; }
  function flat(px) { var c = { img: px.canvas(), ax: px.fx || 0, ay: px.fy || 0, w: px.w, h: px.h }; return c; }
  function gone(m, r) { var dx = m.lx === undefined ? 0 : r.x - m.lx, dy = m.lx === undefined ? 0 : r.y - m.ly, d = Math.sqrt(dx * dx + dy * dy); m.lx = r.x; m.ly = r.y; return d > 60 ? 0 : d; }          // how far they have come since the last picture
  function moves(r) { return r.p.pose === 'walk' || r.p.pose === 'carry'; }
  /* Somebody rides: one picture of both, with the reins (G._.mountedPic). What they hold in their hand is laid over it. */
  function mounted(r, m, pose, f, d) { var tack = tackOf(m), sit = pose === 'stand' ? 0 : f; return kept(r.id + '|' + r.look + '|' + m.key + tack + pose + f + d, function () { var a = G._.mountedPic(r.p, m.o, { pose: pose, frame: f, dir: d, tack: tack, sit: sit, stage: r.stage, ribbon: r.ribbon }); a.img = a.px.canvas(); a.w = a.img.width; a.h = a.img.height; a.px = null; return a; }); }
  function drawRider(r, m) {
    var p = r.p, d = p.dir & 3, x = Math.round(r.x), y = Math.round(r.y), roams = r.rides !== stamp, far = gone(m, r), run = moves(r) && (roams || m.b.pose === 'run' || (p.px !== undefined && Math.abs(p.x - p.px) + Math.abs(p.y - p.py) > 0.17)), pose, f, a, h, n;
    if (moves(r)) { step(m, far, run); pose = m.how; } else { m.v = 0; pose = 'stand'; } f = frameOf(m, pose); if (pose === 'stand' && (f === 5 || f === 6)) f = 0; a = mounted(r, m, pose, f, d);
    m.x = r.x; m.y = r.y; m.side = d > 1 ? d : m.side; m.dir = d; n = place(m, a, x, y);
    if (p.tool && d !== 1) { h = K.held(p.tool); K.put(d === 2 ? K.mirror(h) : h, x - a.ax + a.hx - (d === 2 ? 9 : 2), y + n - a.ay + a.hy - 9); } if (p.armed && p.armed.s && d) K.put(K.held('shield'), x - a.ax + a.sx + (d === 2 ? -1 : -10), y + n - a.ay + a.sy - 11);
    mark(m, a, x, y); if (!n && pose !== 'walk' && pose !== 'stand' && o.speed > 0 && o.speed < 4 && !K.calm() && hash(r.id, clock.frame, 74) < 0.16) K.burst('dust', x + (d === 2 ? 12 : d === 3 ? -12 : 0), y - 1, 1, 6);
  }
  function has(id) { return !!((G.S.stock && G.S.stock[id] >= 1) || (G.owned && G.owned(id) >= 1)); }
  function plow(iron, right, f) { return kept('plow' + (iron ? 1 : 0) + (right ? 1 : 0) + f, function () { return flat(G._.plowPx(iron, right, f)); }); }
  /* An ox in front of the plow, or horses in front of a wagon with whoever drives it: js/79-wheels-view.js knows how to put a wagon together. */
  function drawTeam(r, l) {
    var p = r.p, d = p.dir & 3, x = Math.round(r.x), y = Math.round(r.y), go = moves(r), type = (p.act || {}).type, a, f, s, k, m = l[0], n = l[1], side = d > 1 ? d : m.side, load = p.carry && p.carry.id, two, far = gone(m, r); if (d > 1) m.side = d;
    if (type === 'farm' && go) { trail(r, m, true); return false; }              // on the way to the field, on a rope
    if (type === 'farm') {                                                       // up and down the field, a few steps at a time
      k = (clock.life + m.off) / 5200; s = k - Math.floor(k); side = Math.floor(k) & 1 ? 3 : 2; x += Math.round((side === 2 ? 0.5 - s : s - 0.5) * 30); go = o.speed > 0; k = side === 2 ? 1 : -1; x += 22 * k; if (go) step(m, clock.dt * 0.0058 * Math.max(1, clock.pace), false); f = go ? frameOf(m, 'walk') : 0;
      if (n) { a = pic(n, go ? 'walk' : 'stand', go ? (f + 3) & 7 : 0, side, 2); n.dir = side; shadow(n, x - 55 * k, y - 6); put(a, x - 55 * k, y - 6); mark(n, a, x - 55 * k, y - 6); } a = pic(m, go ? 'walk' : 'stand', f, side, 2); m.dir = side; shadow(m, x - 51 * k, y - 1); put(a, x - 51 * k, y - 1); mark(m, a, x - 51 * k, y - 1);
      put(plow(known('iron') || known('steel'), side === 3, go ? Math.floor(clock.life / 170) & 3 : 0), x, y); a = kept(r.id + '|' + r.look + '|plows' + side + (go ? f : 'x'), function () { return flat(G._.personPx(p, { dir: side, move: 'push', frame: go ? f : 0, stage: r.stage, ribbon: r.ribbon })); }); K.put(K.shade(7, 2), x - 6, y - 3); put(a, x, y);
      if (go && o.speed < 4 && !K.calm() && hash(clock.frame, r.id, 75) < 0.12) K.burst('dust', x - 28 * k, y - 1, 1, 5); return true;
    }
    two = !(has('wagon') || known('wagon')) || (p.gear && /cart/.test(p.gear.hand || '')); if (!V.wheels) return go; if (!go) { side = m.side; x += side === 2 ? 34 : -34; y -= 2; }                      // they have got off, and the wagon waits beside them
    V.wheels.paint({ k: two ? 'cart' : 'wagon', id: -9e5 - r.id, beasts: l.slice(0, 2).map(function (q) { return q.b; }), people: go ? [p] : [null], x: x, y: y, dir: go ? d : side, go: go && o.speed > 0, how: '', load: load || null, cover: !load && !two && r.rides !== stamp && known('cloth'), mark: function (b, a, u, v) { var q = recs.get(b.id); if (q) { q.x = r.x; q.y = r.y; mark(q, a, u, v); } } }); return go;
  }
  /* What somebody is doing with an animal. The words on what they do say it: Milking Berta, Shearing the sheep, Brushing the horse. The numbers: how far from its middle they sit or stand. */
  var JOBS = { milk: { cow: 16, goat: 13, sheep: 13 }, shear: { sheep: 1, goat: 1 }, brush: { horse: 15, donkey: 13, cow: 17, dog: 13, goat: 13, sheep: 14, pig: 16 } }, said = new Map();
  function jobOf(p) { var a = p.act, t, j; if (!a || p.pose !== 'work' && p.pose !== 'sit' && (p.pose !== 'walk' || a.i > 1)) return null; t = (a.label || '') + '|' + (a.do || a.what || ''); j = said.get(t); if (j === undefined) { j = /milk/i.test(t) ? 'milk' : /shear/i.test(t) ? 'shear' : /brush|comb|groom|looking after the animals/i.test(t) ? 'brush' : null; if (said.size > 300) said.clear(); said.set(t, j); } return p.pose === 'walk' && (j === 'brush' || !a.at) ? null : j; }                // on the way there already, so that the cow comes to meet them
  function whom(r, job) {
    var p = r.p, a = p.act, b = a.beast && G.beast && G.beast(a.beast), l = hands.get(p.id), best = 1e9, i, q, d, at = a.at || 0; if (!b && l) b = l[0].b; if (b && JOBS[job][b.k] && (q = recs.get(b.id)) && q.mark === stamp) return q; b = null;
    if (r.job && r.job.k === job && r.job.m.mark === stamp && !r.job.m.b.with) return r.job.m;                                           // the same one until they are done
    for (i = 0; i < near.length; i++) { q = near[i]; if (!JOBS[job][q.b.k] || q.o.young || q.b.st === 'wild' || q.b.with || (job === 'milk' && q.b.sex !== 'f') || q.busy === stamp) continue; d = Math.abs(q.x - r.x) + Math.abs(q.y - r.y); if (d > (job === 'brush' ? 70 : 150)) continue; if (q.b.name && (a.label || '').indexOf(q.b.name) >= 0) d -= 400; if (at && q.b.pen === at) d -= 40; if (job === 'milk' && /cow/.test(a.label || '') && q.b.k === 'cow') d -= 60; if (d < best) { best = d; b = q; } } return b;
  }
  var near = [];
  function person(r, move, dir, f) { return kept(r.id + '|' + r.look + '|' + move + dir + '.' + f, function () { return flat(G._.personPx(r.p, { move: move, dir: dir, frame: f, stage: r.stage, ribbon: r.ribbon })); }); }
  function drawJob(r) {
    if (!r.job.ready && r.scene !== r.job) return false; var j = r.job, m = j.m, x = Math.round(r.x), y = Math.round(r.y), f, c, k;
    if (!j.ready) { K.put(K.shade(8, 2), x - 6, y - 3); put(person(r, 'stand', j.side, K.calm() ? 0 : Math.floor(clock.life / 900) & 1), x, y); return true; }          // here it comes
    if (j.k === 'milk') { f = o.speed && !K.calm() ? Math.floor(K.beat(130)) & 7 : 0; c = kept(r.id + '|' + r.look + '|milk' + j.side + f, function () { return flat(G._.milkerPx(r.p, { dir: j.side, frame: f, stage: r.stage, ribbon: r.ribbon })); }); K.put(K.shade(9, 2), x - 8, y - 2); put(c, x, y); return true; }
    if (j.k === 'shear') {
      f = o.speed ? Math.floor(clock.life / 170) & 3 : 0; k = Math.min(4, Math.floor((clock.life - j.ready) / (LONG / 5))); c = kept(r.id + '|' + r.look + '|shear' + f + k + m.key, function () { return flat(G._.shearingPx(r.p, Object.assign({}, m.o, { frame: f, part: k / 4, stage: r.stage, shorn: 0 }))); });
      K.put(K.shade(12, 3), x - 11, y - 1); put(c, x, y + 3); mark(m, { ax: 9, ay: 18, w: 18, h: 20 }, x, y + 3); return true;
    }
    return false;
  }
  /* Brushing: long strokes along the back, and now and then a star of light on the coat. */
  var BRUSH = null;
  function drawBrush(r) {
    var j = r.job, x = Math.round(r.x), y = Math.round(r.y), f = o.speed && !K.calm() ? Math.floor(clock.life / 150) & 7 : 0, d = j.side, s = safe(function () { return G._.handSpot(r.p, { move: 'work', dir: d, frame: f, stage: r.stage }); }) || { fx: d === 2 ? -8 : 8, fy: -14 }; if (!BRUSH) BRUSH = new G.Px(9, 6).stamp(1, 1, ['ddddddd'.slice(0, 6), 'dcbcbcb'.slice(0, 6), 'a.a.a.', '.a.a.a']).contour().canvas();
    K.put(K.shade(8, 2), x - 6, y - 3); put(person(r, 'work', d, f), x, y); K.put(BRUSH, x + s.fx - (d === 2 ? 6 : 3), y + s.fy - 2); if (o.speed && !K.calm() && hash(clock.frame, r.id, 76) < 0.03) K.burst('star', x + s.fx, y + s.fy - 3, 1, 6);
  }

  /* ================================================================ fences, doors, bare ground */
  var pens = new Map(), WEIGH = { horse: 1, cow: 1, donkey: 0.8, pig: 0.7, sheep: 0.45, goat: 0.5, dog: 0, hen: 0.05 };
  function showImg(q) { K.put(q.img, q.x, q.y); }
  function penOf(e) {
    var q = pens.get(e.id), b = e.o, s = K.season(), k, n, l, level; if (!q) { q = { back: { type: 'prop', draw: showImg }, key: '', at: -1e9 }; pens.set(e.id, q); }
    if (clock.now - q.at > 1600 || q.at > clock.now) {
      q.at = clock.now; n = 0; l = near; l.forEach(function (r) { if (r.b.pen === b.id || b.beasts && b.beasts.indexOf(r.id) >= 0) n += (WEIGH[r.b.k] || 0.4) * (r.b.n || 1) * (r.o.young ? 0.5 : 1); }); k = town && town.herd && town.herd.fodder !== undefined ? town.herd.fodder : 1;
      level = n < 0.4 ? 0 : Math.min(3, Math.max(n / (b.w * b.h) > 0.45 ? 2 : 1, k < 0.3 ? 3 : k < 0.6 ? 2 : 1)); q.level = level;
      n = [b.w, b.h, s, level].join(); if (n !== q.key) { if (q.key && q.key.split(',').slice(0, 2).join() !== b.w + ',' + b.h) e.code = -1; q.key = n; q.bare = safe(function () { return G._.paddock.bare(b.w, b.h, level, s, b.id % 97).canvas(); }); q.back.img = safe(function () { return G._.paddock.back(b.w, b.h, { season: s, v: b.v || 0, b: b }).canvas(); }); }
    }
    return q;
  }
  function fences() {
    var i, e, q; for (i = 0; i < K.works.length; i++) { e = K.works[i]; if (e.kind !== 'paddock' || e.hid || !inView(e.mid, e.base, e.pw)) continue; q = penOf(e); if (!q.back.img) continue; q.back.x = e.px; q.back.y = e.py; q.back.foot = e.py + 19; K.add(q.back); }
  }
  function ground() { var i, e, q; for (i = 0; i < K.works.length; i++) { e = K.works[i]; if (e.kind !== 'paddock' || e.hid || !inView(e.mid, e.base, e.pw + 40)) continue; q = penOf(e); if (q.bare) K.put(q.bare, e.o.x * T - 32, e.o.y * T - 32); } }
  /* Who is at home looks out of the upper half of the door, one after the other: it comes to the door, looks around, flicks an ear, and goes back to the hay. */
  var heads = [], used = 0;
  function doors(inside) {
    var i, j, e, l, r, q, n, t; used = 0; if (!G._.stableDoors) return;
    for (i = 0; i < K.works.length; i++) {
      e = K.works[i]; if (e.o.k !== 'stable' || e.hid || !inView(e.mid, e.base, e.pw)) continue; l = inside.filter(function (b) { return FRONTS[b.k] && b.k !== 'dog' && (b.pen === e.id || e.o.beasts && e.o.beasts.indexOf(b.id) >= 0); }); if (!l.length) continue;
      for (j = 0; j < G._.stableDoors.length; j++) {
        t = Math.floor((clock.life + j * 3300 + e.id * 700) / 8000); if (l.length <= j || hash(t, e.id, 77 + j) > 0.72) continue; r = rec(l[(t + j) % l.length]); if (r.o.young) continue; q = heads[used] || (heads[used] = { type: 'prop', draw: drawHead }); used++;
        q.r = r; q.x = e.px + G._.stableDoors[j][0]; q.y = e.py + G._.stableDoors[j][1]; q.foot = e.foot + 0.3; n = (clock.life + j * 3300 + e.id * 700) % 8000; q.up = n < 240 || n > 7760 ? 5 : n < 420 || n > 7580 ? 2 : 0; q.f = K.calm() ? 0 : [0, 2, 0, 7, 0, 0, 2, 0][Math.floor(n / 300) % 8]; K.add(q);
      }
    }
  }
  function drawHead(q) { var r = q.r, key = 'face' + q.f, a = r.arts[key] || (r.arts[key] = safe(function () { return G._.beastArt(r.o.k, Object.assign({}, r.o, { only: 'face', dir: 0, frame: q.f })); })), y; if (!a) return; y = Math.round(q.y + 3 - a.h + q.up); K.put(a.img, Math.round(q.x - a.w / 2), y); r.bx = q.x - a.w / 2; r.by = y; r.w = a.w; r.h = a.h; shown.push(r); }

  /* Milking takes as long as it takes. In a world that knows a lot the work itself is over in a second, and nobody would see it: so it is shown to the end, and whoever did it hurries after themselves. */
  var LONG = 2700;
  function scene(r, j) {
    var q = r.scene, b, id, fresh = !q; if (q && (q.m.mark !== stamp || o.speed >= 10 || Math.abs(r.x - q.x) + Math.abs(r.y - q.y) > 300 || (q.ready ? clock.life - q.ready > LONG : clock.life - q.at > 4400))) { r.lag = { x: q.x - r.x, y: q.y - r.y }; r.scene = q = null; }
    if (!q && r.p.pose === 'work' && j !== 'brush' && j && o.speed < 10 && r.seen !== r.p.act && (b = whom(r, j))) { r.seen = r.p.act; q = r.scene = { k: j, m: b, x: r.x, y: r.y, at: clock.life, ready: 0, side: b.x < r.x ? 2 : 3 }; r.lag = null; }
    if (!q) return false; b = q.m; id = q.side === 2 ? 1 : -1; r.job = q; r.x = q.x; r.y = q.y; r.foot = r.y; b.busy = stamp; b.call = q.k === 'shear' ? { stamp: stamp, x: q.x, y: q.y + 3, side: q.side } : { stamp: stamp, x: q.x - JOBS.milk[b.b.k] * id, y: q.y - 2, side: q.side }; if (fresh) atOnce(b);
    if (!q.ready && b.near && b.pose !== 'walk') q.ready = clock.life; if (q.ready) { if (q.k === 'shear') { b.hid = stamp; r.foot = r.y + 4; } else { b.still = stamp; r.foot = b.foot + 2.6; } } return true;
  }
  /* Whoever opens a world that stands still finds them already together. */
  function atOnce(b) { var c = b.call; if (o.speed || Math.abs(b.x - c.x) + Math.abs(b.y - c.y) > 60) return; b.x = c.x; b.y = c.y; b.near = true; b.side = c.side; b.pose = 'stand'; b.foot = b.y; }
  function hurry(r) { var l = r.lag, d = Math.sqrt(l.x * l.x + l.y * l.y), k = clock.dt * 0.12 * Math.max(1, clock.pace); if (d <= k || o.speed >= 10) { r.lag = null; return; } l.x -= l.x / d * k; l.y -= l.y / d * k; r.x += l.x; r.y += l.y; r.foot = r.y; }

  /* ================================================================ once a picture */
  var move = V.more.move, cost = 0;
  function look() {
    var S = G.S, all = S && S.beasts, i, b, r, alpha, id, l, n, inside = [], began = performance.now(), j; shown.length = near.length = 0; hands.clear(); stamp++; town = G.town(G.focus); K.at(o); if (!all || !town) return;
    alpha = ((sky.t || 0) % 1 + 1) % 1;
    for (i = 0; i < all.length; i++) {
      b = all[i]; if (b.with) { l = hands.get(b.with); if (!l) hands.set(b.with, l = []); l.push(b); } if (b.st === 'away' || b.st === 'ridden' || b.st === 'pulling' || (b.land !== undefined ? b.land !== town.id : b.town !== town.id) || !(b.x >= 0)) continue;
      if (b.st === 'stable') { inside.push(b); continue; } r = rec(b); follow(r, alpha); near.push(r); if (inView(r.x, r.y, 34)) K.add(r);
    }
    for (i = 0; i < K.all.length; i++) {                                       // the people here: who rides, who milks
      r = K.all[i]; if (r.herdTall) { r.tall = r.herdTall; r.herdTall = 0; } if (!r.out) continue; l = hands.get(r.p.id); if (l && l[0].st === 'ridden') { r.rides = stamp; r.herdTall = r.tall; r.tall += l[0].k === 'donkey' ? 6 : 10; continue; } if (l && l[0].st === 'pulling') { r.rides = stamp; if ((r.p.act || {}).type !== 'farm') { r.herdTall = r.tall; r.tall += 17; } r.foot += 0.2; continue; }
      j = near.length ? jobOf(r.p) : null; if ((r.scene || j === 'milk' || j === 'shear') && r.p.pose !== 'walk' || r.scene) { if (scene(r, j)) continue; } if (r.lag) hurry(r); b = j ? whom(r, j) : null; if (!b) { r.job = null; continue; }
      n = !r.job; if (!r.job || r.job.k !== j || r.job.m !== b) r.job = { k: j, m: b, at: clock.life, ready: 0, side: b.x < r.x ? 2 : 3 }; b.busy = stamp; id = r.job.side === 2 ? 1 : -1;
      if (j !== 'brush') { r.job.side = b.x < r.x ? 2 : 3; r.job.ready = 0; if (Math.abs(b.x - r.x) + Math.abs(b.y - r.y) < 110) b.call = { stamp: stamp, x: r.x - 19 * id, y: r.y + 1, side: r.job.side }; continue; }          // it comes to meet them
      b.call = { stamp: stamp, x: r.x - JOBS.brush[b.b.k] * id, y: r.y - 4, side: r.job.side }; if (n) atOnce(b); r.job.ready = b.near && b.pose !== 'walk' ? 1 : 0; if (!r.job.ready) continue; b.still = stamp; r.foot = b.foot + 2.6; r.brushes = stamp;
    }
    fences(); doors(inside); cost += (performance.now() - began - cost) * 0.05; V.herds.ms = cost; if (recs.size > 400) recs.forEach(function (q, k) { if (q.mark < stamp - 3000) recs.delete(k); });
  }
  V.more.move = function (dt) { move(dt); look(); };
  /* The cart that is pulled is not pushed as well. */
  var gear = V.more.gear; if (gear) V.more.gear = function (r, pose, dir, frame, x, y, before) {
    var p = r.p, l = hands.get(p.id); if (!l || l[0].st !== 'pulling' || !p.gear || !/cart|wagon|barrow/.test(p.gear.hand || '')) { gear(r, pose, dir, frame, x, y, before); return; }
    r.p = Object.create(p); r.p.gear = Object.assign({}, p.gear, { hand: null }); gear(r, pose, dir, frame, x, y, before); r.p = p;
  };
  var under = V.woe && V.woe.ground; if (V.woe) V.woe.ground = function () { ground(); under(); };
  function byId(id) { var r = recs.get(id); return r && r.by !== undefined && shown.indexOf(r) >= 0 ? r : null; }

  /* Somebody walks ahead with a rope in the hand behind them. */
  function drawLeader(r) { var d = r.p.dir & 3, x = Math.round(r.x), y = Math.round(r.y); if (deep(r)) return false; K.put(K.shade(8, 2), x - 6, y - 3); put(person(r, 'lead', d, o.speed === 0 ? 0 : Math.floor((r.leg || 0) / 4 * 8) % 8), x, y); return true; }
  V.herds = {
    find: function (id) { var r = recs.get(id); return r && r.mark >= stamp - 1 ? r : null; },
    ms: 0, shown: shown, inWater: inWater,
    /* True when this person has been drawn here, with the animal they are with. */
    person: function (r) {
      var l = hands.get(r.p.id), b, m, d, i; if (r.rides === stamp || (!l && !r.job)) { if (r.rides !== stamp) return false; } if (r.job && r.rides !== stamp) { if (r.job.k === 'brush' && r.job.ready && r.brushes === stamp) { drawBrush(r); return true; } if (r.job.k !== 'brush' && drawJob(r)) return true; if (!l) return false; } if (!l) return false; b = l[0]; m = rec(b); if (r.stage === 'baby') return false;
      if (r.p.pose === 'sleep' || r.p.pose === 'sit') { if (r.rides === stamp) return false; m.side = m.dir = 2; i = sky.dark > 0.5; d = pic(m, 'stand', i ? (Math.floor(clock.life / 420) & 3) >> 1 : frameOf(m, 'stand'), 2, i ? 3 : 1); shadow(m, Math.round(r.x) + 32, Math.round(r.y) - 7); put(d, Math.round(r.x) + 32, Math.round(r.y) - 7); return false; }                            // a halt on a journey
      if (b.st === 'ridden' && r.rides !== stamp && r.p.at && !r.wide) { d = G.byId(G.S.trips || NONE, r.p.at); i = d && !d.up && d.crew ? Math.max(0, d.crew.indexOf(r.p.id)) * 28 * (d.face < 0 ? -1 : 1) : 0; if (i) { r.wide = 1; r.x -= i; V.herds.person(r); r.x += i; r.wide = 0; return true; } }          // horses need more room in a row than people do
      if (b.st === 'ridden') { drawRider(r, m); l.slice(1, 3).forEach(function (q, i) { trail(r, rec(q), false, 46 + i * 36); }); return true; } if (b.st === 'pulling') return drawTeam(r, l.map(rec)); if (r.rides !== stamp && K.folk.get(r.p.id) !== r) l.slice(0, 3).forEach(function (q, i) { trail(r, rec(q), false, 32 + i * 36); });
      return b.st === 'led' && r.p.pose === 'walk' && leads(r) && G._.MOVES.lead ? drawLeader(r) : false;
    },
    at: function (x, y, pad) { var i, r, d, best = null, near1 = 1e9; for (i = 0; i < shown.length; i++) { r = shown[i]; d = Math.max(0, r.bx - x, x - r.bx - r.w) + Math.max(0, r.by - y, y - r.by - r.h); if (d <= Math.min(5, pad * 0.6) && d - i * 0.001 < near1) { near1 = d - i * 0.001; best = r; } } return best ? { type: 'beast', id: best.id } : null; },
    box: function (id, box) { var r = byId(id); if (!r) return null; box.x = r.bx; box.y = r.by; box.w = r.w; box.h = r.h; box.name = V.herds.nameOf(r.b); return box; },
    nameOf: function (b) { return b.name || G.cap(G.beastTitle ? G.beastTitle(b) : b.k); }
  };
  /* On a journey: the donkey comes along behind, with a bag on each side. */
  function trail(r, m, plain, dist) { var p = r.p, side = p.dir === 3 ? 3 : p.dir === 2 ? 2 : m.side, k = side === 2 ? 1 : -1, go = moves(r), pose = 'stand', h; m.side = m.dir = side; if (go) { step(m, gone(m, r), false); pose = m.how; } var x = Math.round(r.x) + (dist || 32) * k, y = Math.round(r.y) - 1, a = pic(m, pose, frameOf(m, pose), side, plain ? 1 : 2); h = dist > 40 ? [16 * k, -14] : handOf(r); m.x = x; m.y = y; place(m, a, x, y); dots(x - a.ax + a.tx, y - a.ay + a.ty, Math.round(r.x) + h[0], Math.round(r.y) + h[1], 'e', 2); mark(m, a, x, y); }
  /* For the map of the planet: somebody who rides, as a small picture, or null. js/72-far.js asks for every journey. */
  var riders = {};
  G._.riderPic = function (tripId, now) {
    var t = G.byId(G.S.trips || NONE, tripId), i, b = null, p, l = G.S.beasts || NONE, f, d, key, c, who, rests; if (!t || t.sea || !t.crew) return null; for (i = 0; i < l.length && !b; i++) if (l[i].with && l[i].st === 'ridden' && t.crew.indexOf(l[i].with) >= 0) b = l[i]; if (!b || !(p = G.byId(G.S.people, b.with))) return null;
    rests = t.camp || t.st === 'stay'; f = rests ? 0 : Math.floor(now / 80) & 7; d = t.face < 0 ? 2 : 3; who = rec(b); key = who.key + p.id + p.wear.id + p.head + f + d + (rests ? 'c' : ''); if (riders[key]) return riders[key]; if (Object.keys(riders).length > 90) riders = {};
    c = safe(function () { var a = G._.mountedPic(p, who.o, { pose: rests ? 'stand' : 'run', frame: f, dir: d, tack: known('saddle') ? 'saddle' : 'blanket', sit: rests ? 0 : f }), q = a.px.canvas(); q.far = 1; return q; }); return (riders[key] = c);          // far: it is large enough as it is
  };
  G.on('loaded', function () { recs.clear(); pens.clear(); sat.clear(); hands.clear(); shown.length = 0; riders = {}; });
})();
