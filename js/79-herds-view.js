/* Garden of Two — the animals that live with people, and people with them, in the picture: herds behind their fence and on the grass, heads that look out of a stable, somebody on a horse, somebody
   with a rope, milking, shearing, brushing, an ox in front of a plow, horses in front of a wagon, and the bare ground where too many of them graze. js/29-herds.js says who they are and what they do
   (design/HERDS.md), js/67-beast-art.js and js/65-builds-herds.js have the pictures. js/70-view.js asks four times: whether somebody is drawn here (V.herds.person), what lies under the pointer (at),
   where an animal is (box), and once for the map of the planet (G._.riderPic). Nothing in this file changes the world. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !G._.beastArt || !V.more || !V.more.move) return;                  // no display here
  var T = K.T, see = K.see, clock = K.clock, sky = K.sky, hash = G.hash, o = { Z: 3, speed: 1 }, recs = new Map(), shown = [], hands = new Map(), town = null, stamp = 0, NONE = [];
  var POSES = { stand: 0, walk: 1, run: 2, graze: 3, lie: 4 }, FRAMES = [2, 4, 4, 2, 1], VIEWS = { horse: 1, donkey: 1, cow: 1, aurochs: 1, sheep: 1, goat: 1, pig: 1, dog: 1 }, BULK = { horse: 11, cow: 11, aurochs: 12, donkey: 9, sheep: 7, goat: 7, pig: 8, dog: 5, wolf: 7, hen: 4 }, STRIDE = { horse: 3.4, cow: 2.9, aurochs: 3.1, donkey: 3, sheep: 2.2, goat: 2.4, pig: 2, dog: 2.6, wolf: 3, hen: 1.5 };
  if (G._.paddock) G._.paddock.live = true;
  function inView(x, y, r) { return x > see.x0 - r && x < see.x1 + r && y > see.y0 - 8 && y < see.y1 + r + 14; }
  function known(id) { return !!(G.S.known && G.S.known[id]); }
  function safe(make) { try { return make(); } catch (e) { if (!safe.told) { safe.told = 1; console.error(e); } return null; } }

  /* ================================================================ one record for each animal: where it is drawn, what it looks like, the pictures it has needed so far */
  function rec(b) {
    var r = recs.get(b.id), l, k; if (!r) { r = { type: 'prop', id: b.id, x: b.x * T, y: b.y * T, foot: 0, draw: drawBeast, arts: [], tacked: [], o: null, key: '', off: hash(b.id, 6, 12) * 4000, side: hash(b.id, 2, 13) < 0.5 ? 2 : 3, dir: 2, pose: 'stand', vx: 0, vy: 0, at: -1e9, w: 20, h: 16, still: 0, hid: 0, mark: 0, gait: 0, call: null, back: 0 }; recs.set(b.id, r); }
    r.b = b; if (clock.now - r.at < 1100 && r.at <= clock.now) return r;
    r.at = clock.now; l = safe(function () { return G._.beastLook(b); }) || { k: 'dog', coat: {} }; k = [l.k, l.coat.base, l.coat.spots, l.coat.mane, l.sex, l.young, l.bred, l.big, l.wool, l.shorn, l.milk].join(); if (k !== r.key) { r.key = k; r.o = l; r.arts.length = r.tacked.length = 0; } return r;
  }
  function pic(r, pose, frame, dir, more) {                                    // more: 1 with a halter, 2 with all it wears for riding or pulling, 3 asleep
    var list = more ? r.tacked : r.arts, i = ((POSES[pose] * 4 + frame) * 4 + dir) * 4 + (more | 0), a = list[i];
    return a || (list[i] = safe(function () { return G._.beastArt(r.o.k, Object.assign({}, r.o, { pose: pose, frame: frame, dir: dir, halter: more === 1 || more === 2, sleep: more === 3, ridden: more === 2 && r.b.st === 'ridden', tack: more === 2 ? tackOf(r) : '' })); }) || { img: K.pics().arrow, ax: 5, ay: 5, tx: 5, ty: 5, sx: 5, sy: 5, w: 10, h: 10 });
  }
  function tackOf(r) { return r.b.st === 'pulling' ? 'collar' : r.b.k === 'cow' ? '' : r.b.st === 'ridden' ? known('saddle') ? 'saddle' : known('bridle') || known('woven_clothes') ? 'blanket' : '' : 'bags'; }
  /* What it does when nobody says so: by day it grazes, stands and rests, each for a while, and at night it sleeps. */
  function idle(r) {
    var n = Math.floor((clock.life + r.off * 3) / 7000), q = hash(r.id, n, 71), k = r.b.k; if (sky.dark > 0.62) return q < 0.8 ? 'lie' : 'stand';
    return k === 'dog' ? (q < 0.45 ? 'lie' : q < 0.6 ? 'graze' : 'stand') : q < 0.56 ? 'graze' : q < 0.84 ? 'stand' : 'lie';
  }
  function follow(r, alpha) {
    var called = r.call && r.call.stamp >= stamp - 1 ? r.call : null, b = r.b, had = b.px !== undefined && b.px !== null, px = had ? b.px : b.x, py = had ? b.py : b.y, tx = (px + (b.x - px) * alpha) * T, ty = (py + (b.y - py) * alpha) * T, k = 1, dx, dy, goes;
    if (o.speed >= 10 || !had) k = 1 - Math.exp(-clock.dt / (o.speed >= 10 ? 70 : 380)); if (Math.abs(tx - r.x) > 120 || Math.abs(ty - r.y) > 120 || r.mark < stamp - 2) k = 1;
    if (called) { tx = called.x; ty = called.y; } else if (r.call) { r.call = null; r.back = 1; }
    if (called || r.back) {                                                    // somebody has called it, or it goes back to where it was
      dx = tx - r.x; dy = ty - r.y; k = Math.sqrt(dx * dx + dy * dy); r.mark = stamp; if (o.speed === 0) { r.dir = r.side; r.foot = r.y; r.near = k < 2; return; }          // the world stands still if (k > 150 || k < 1.2 || o.speed >= 10) { r.x = tx; r.y = ty; r.back = 0; r.pose = 'stand'; if (called) r.side = called.side; } else { k = Math.min(1, clock.dt * 0.045 * Math.max(1, clock.pace) / k); r.x += dx * k; r.y += dy * k; r.pose = o.speed ? 'walk' : 'stand'; r.side = dx < 0 ? 2 : 3; step(r, Math.abs(dx * k) + Math.abs(dy * k), false); }
      r.dir = r.side; r.foot = r.y; r.near = k >= 0 && Math.abs(tx - r.x) + Math.abs(ty - r.y) < 2; return;
    }
    dx = (tx - r.x) * k; dy = (ty - r.y) * k; r.x += dx; r.y += dy; r.vx += (dx - r.vx) * 0.2; r.vy += (dy - r.vy) * 0.2; goes = had ? Math.abs(b.x - b.px) + Math.abs(b.y - b.py) > 0.004 : Math.abs(dx) + Math.abs(dy) > 0.06;
    if (k === 1 && !had) goes = false; if (o.speed === 0) goes = goes && had;
    if (goes) { r.pose = b.pose === 'run' ? 'run' : 'walk'; step(r, Math.abs(dx) + Math.abs(dy), r.pose === 'run'); if (Math.abs(r.vx) > 0.02) r.side = r.vx < 0 ? 2 : 3; else if (b.face) r.side = b.face > 0 ? 3 : 2; r.dir = VIEWS[r.o.k] && !r.o.young && Math.abs(r.vy) > Math.abs(r.vx) * 1.7 ? (r.vy > 0 ? 0 : 1) : r.side; }
    else { r.pose = b.pose && b.pose !== 'walk' && b.pose !== 'run' && b.pose in POSES ? b.pose : idle(r); if (b.face) r.side = b.face > 0 ? 3 : 2; r.dir = r.side; }
    r.foot = r.y; r.mark = stamp;
  }
  /* Its legs follow the ground it covers, so that no foot slides. */
  function step(r, d, run) { r.gait += Math.min(d / ((STRIDE[r.o.k] || 2.5) * (r.o.young ? 0.7 : 1) * (run ? 2.6 : 1)), clock.dt / (run ? 70 : 85)); if (r.gait > 4000) r.gait -= 4000; }
  function frameOf(r, pose) {
    var t = clock.life + r.off; if (pose === 'walk' || pose === 'run') return Math.floor(r.gait) & 3;
    if (pose === 'graze') return Math.floor(t / 420) & 1; if (pose === 'stand') return (t % 3400) < 380 || (t % 5300) < 260 ? 1 : 0; return 0;                       // a flick of the tail, now and then
  }
  function put(a, x, y) { K.put(a.img, x - a.ax, y - a.ay); }
  function mark(r, a, x, y) { r.bx = x - a.ax; r.by = y - a.ay; r.w = a.w; r.h = a.h; shown.push(r); }
  function shadow(r, x, y) { var w = Math.round((BULK[r.o.k] || 7) * (r.o.young ? 0.64 : 1) * (r.dir < 2 ? 0.7 : 1)); K.put(K.shade(w, w > 8 ? 3 : 2), x - w, y - (w > 8 ? 4 : 3)); }
  function dots(x0, y0, x1, y1, c, sag) { var i, n = Math.max(2, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); K.ctx().fillStyle = G.PAL[c]; for (i = 0; i <= n; i++) K.dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n + Math.sin(i / n * 3.14) * sag), 1, 1); }

  function drawBeast(r) {
    if (r.hid === stamp) return; if (r.b.k === 'hen') { drawFlock(r); return; }
    var led = r.b.st === 'led' && r.b.with, pose = r.still === stamp ? 'stand' : r.pose, dir = r.still === stamp ? r.side : r.dir, a = pic(r, pose, frameOf(r, pose), dir, led ? 1 : pose === 'lie' && sky.dark > 0.5 ? 3 : 0), x = Math.round(r.x), y = Math.round(r.y), p, h, hx;
    shadow(r, x, y); put(a, x, y); mark(r, a, x, y);
    if (pose === 'run' && o.speed > 0 && o.speed < 4 && !K.calm() && hash(r.id, clock.frame, 72) < 0.09) K.burst('dust', x, y - 1, 1, 8);
    if (led && (p = K.folk.get(r.b.with)) && p.out && Math.abs(p.x - x) < 74 && Math.abs(p.y - y) < 60) { h = handOf(p); hx = Math.round(p.x) - 12 + h.x; dots(x - a.ax + a.tx, y - a.ay + a.ty, hx, Math.round(p.y) - 22 + h.y, 'e', Math.max(1, 5 - Math.abs(p.x - x) / 12)); }
  }
  function handOf(p) { var d = p.p.dir & 3, s = G._.handSpot && G._.handSpot(p.p, { dir: d, pose: p.p.pose === 'walk' ? 'walk' : 'stand', frame: 1, stage: p.stage }); return s || { x: d === 2 ? 6 : d === 3 ? 18 : 16, y: 15 }; }

  /* Hens are counted together, and yet every one of them has somewhere to be. */
  function drawFlock(r) {
    var n = Math.min(9, r.b.n || 1), i, s, u, x0, y0, x1, y1, x, y, walk, l = [], a, look, t; mark(r, { ax: 14, ay: 14, w: 28, h: 18 }, r.x, r.y);
    for (i = 0; i < n; i++) { t = (clock.life + r.off + i * 911) / 2300; s = Math.floor(t); u = Math.min(1, (t - s) * 2.6); x0 = spot(r.id, i, s, 0); y0 = spot(r.id, i, s, 1); x1 = spot(r.id, i, s + 1, 0); y1 = spot(r.id, i, s + 1, 1); if (sky.dark > 0.6) u = 0, x1 = x0 = spot(r.id, i, 0, 0) * 0.4, y1 = y0 = spot(r.id, i, 0, 1) * 0.4; l.push({ i: i, x: r.x + x0 + (x1 - x0) * u, y: r.y + y0 + (y1 - y0) * u, walk: u > 0 && u < 1 && o.speed > 0, dir: x1 < x0 ? 2 : 3 }); }
    l.sort(function (p, q) { return p.y - q.y; });
    l.forEach(function (q) {
      i = q.i; look = i === 0 && n > 2 ? 'm' : 'f'; walk = q.walk; a = r.arts[900 + (look === 'm' ? 0 : i > 6 ? 40 : 20) + (walk ? 1 + (Math.floor(clock.life / 100 + i) & 3) : sky.dark > 0.6 ? 6 : Math.floor(clock.life / 300 + i * 3) % 5 < 2 ? 5 : 0) * 2 + (q.dir === 3 ? 1 : 0)];
      if (!a) { a = safe(function () { return G._.beastArt('hen', Object.assign({}, r.o, { sex: look, young: i > 6 ? 1 : 0, pose: walk ? 'walk' : sky.dark > 0.6 ? 'lie' : Math.floor(clock.life / 300 + i * 3) % 5 < 2 ? 'graze' : 'stand', frame: walk ? Math.floor(clock.life / 100 + i) & 3 : 0, dir: q.dir })); }); if (!a) return; r.arts[900 + (look === 'm' ? 0 : i > 6 ? 40 : 20) + (walk ? 1 + (Math.floor(clock.life / 100 + i) & 3) : sky.dark > 0.6 ? 6 : Math.floor(clock.life / 300 + i * 3) % 5 < 2 ? 5 : 0) * 2 + (q.dir === 3 ? 1 : 0)] = a; }
      x = Math.round(q.x); y = Math.round(q.y); K.put(K.shade(i > 6 ? 2 : 4, 1), x - (i > 6 ? 2 : 4), y - 2); put(a, x, y);
    });
  }
  function spot(id, i, s, axis) { return (hash(id * 7 + i, s, 73 + axis) - 0.5) * (axis ? 30 : 66); }

  /* ================================================================ people on and with animals */
  var sat = new Map();
  function sitter(r, how, dir, frame, fast) {                                  // kept by what can be seen of them
    var key = r.id + '|' + r.look + '|' + how + dir + (fast ? 'f' : '') + frame, c = sat.get(key); if (c) return c; if (sat.size > 260) sat.clear();
    c = safe(function () { return (how === 'milk' ? G._.milkerPx(r.p, { dir: dir, frame: frame, stage: r.stage }) : G._.sitterPx(r.p, { how: how, dir: dir, stage: r.stage, fast: fast })).canvas(); }) || K.pics().arrow; sat.set(key, c); return c;
  }
  function gone(m, r) { var d = m.lx === undefined ? 0 : Math.abs(r.x - m.lx) + Math.abs(r.y - m.ly); m.lx = r.x; m.ly = r.y; return d > 60 ? 0 : d; }          // how far they have come since the last picture
  function moves(r) { return r.p.pose === 'walk' || r.p.pose === 'carry'; }
  function drawRider(r, m) {
    var p = r.p, d = p.dir & 3, x = Math.round(r.x), y = Math.round(r.y), roams = r.rides !== stamp, far = gone(m, r), fast = moves(r) && (roams || m.b.pose === 'run' || (p.px !== undefined && Math.abs(p.x - p.px) + Math.abs(p.y - p.py) > 0.17)), pose = moves(r) ? fast ? 'run' : 'walk' : 'stand', f = (step(m, far, fast), frameOf(m, pose)), a = pic(m, pose, f, d, 2), hx = d === 3 ? 11 : 12, s = sitter(r, 'ride', d, 0, fast), sx = x - a.ax + a.sx - hx, sy = y - a.ay + a.sy - 18, h;
    m.x = r.x; m.y = r.y; m.side = d > 1 ? d : m.side; m.dir = d; shadow(m, x, y);
    if (d === 0) { h = r.b0 && r.b0.key === m.key ? r.b0 : (r.b0 = { key: m.key, a: [] }); h.a[f] = h.a[f] || ['body', 'head'].map(function (q) { return G._.beastArt(m.o.k, Object.assign({}, m.o, { pose: pose, frame: f, dir: 0, only: q, halter: true })); }); put(h.a[f][0], x, y); K.put(s, x - 12, y - h.a[f][0].ay + h.a[f][0].sy - 18); put(h.a[f][1], x, y); }
    else { put(a, x, y); K.put(s, d === 1 ? x - 12 : sx, sy); if (d > 1) dots(sx + (d === 2 ? 5 : 18), sy + (fast ? 15 : 14), x - a.ax + a.tx, y - a.ay + a.ty, 'b', 2); }
    if (p.tool && d !== 1) { h = K.held(p.tool); K.put(d === 2 ? K.mirror(h) : h, d === 2 ? sx - 4 : sx + 16, sy + 3); } if (p.armed && p.armed.s && d) K.put(K.held('shield'), sx + (d === 2 ? 8 : 5), sy + 10);
    mark(m, a, x, y); if (fast && o.speed > 0 && o.speed < 4 && !K.calm() && hash(r.id, clock.frame, 74) < 0.16) K.burst('dust', x + (d === 2 ? 12 : d === 3 ? -12 : 0), y - 1, 1, 6);
  }
  /* The two colors one sees most of in something: js/78-gear-view.js does the same for a basket. */
  var tints = {}; function tint(id) { var n = {}, l; if (tints[id]) return tints[id]; safe(function () { G._.iconPx(id).d.forEach(function (c) { if (c !== '.' && c !== 'k' && c !== 'K') n[c] = (n[c] || 0) + 1; }); }); l = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }); return (tints[id] = (l[0] || 'd') + (l[1] || l[0] || 'c')); }
  var carts = {}; function cart(opt) { var k = [opt.frame, opt.load, opt.cover ? 1 : 0, opt.dir, opt.cart ? 1 : 0].join(); return carts[k] || (carts[k] = G._.wagonPx(opt).canvas()); }
  var plows = {}; function plow(iron, right) { var k = (iron ? 1 : 0) + (right ? 2 : 0), p; if (!plows[k]) { p = G._.plowPx(iron); plows[k] = (right ? p.flip() : p).canvas(); } return plows[k]; }
  function has(id) { return !!((G.S.stock && G.S.stock[id] >= 1) || (G.owned && G.owned(id) >= 1)); }
  function drawTeam(r, l) {
    var p = r.p, d = p.dir & 3, x = Math.round(r.x), y = Math.round(r.y), go = moves(r), type = (p.act || {}).type, a, b, f, w, s, k, m = l[0], n = l[1], side = d > 1 ? d : m.side, load = p.carry && p.carry.id, two, far = gone(m, r); if (d > 1) m.side = d;
    if (type === 'farm' && go) { trail(r, m, true); return false; }              // on the way to the field, on a rope
    if (type === 'farm') {                                                       // up and down the field, a few steps at a time
      k = (clock.life + m.off) / 5200; s = k - Math.floor(k); side = Math.floor(k) & 1 ? 3 : 2; x += Math.round((side === 2 ? 0.5 - s : s - 0.5) * 26); go = o.speed > 0; k = side === 2 ? 1 : -1; if (go) step(m, clock.dt * 0.005, false); f = frameOf(m, 'walk'); a = pic(m, go ? 'walk' : 'stand', go ? f : 0, side, 2);
      shadow(m, x - 30 * k, y); put(a, x - 30 * k, y - 1); if (n) { b = pic(n, go ? 'walk' : 'stand', go ? (f + 2) & 3 : 0, side, 2); shadow(n, x - 33 * k, y + 4); put(b, x - 33 * k, y + 4); mark(n, b, x - 33 * k, y + 4); } w = plow(known('iron') || known('steel'), side === 3); K.put(w, side === 2 ? x - 25 : x - 12, y - 19); mark(m, a, x - 30 * k, y - 1);
      s = safe(function () { return G._.personArt(p, { dir: side, pose: go ? 'work' : 'stand', frame: 1, stage: r.stage }); }); K.put(K.shade(6, 2), x + 13 * k - 6, y - 3); if (s) K.put(s, x + 13 * k - 12, y - 22 - (go && f & 1 ? 1 : 0)); if (go && o.speed < 4 && hash(clock.frame, r.id, 75) < 0.12) K.burst('dust', x - 8 * k, y - 1, 1, 5); return true;
    }
    two = !(has('wagon') || known('wagon')) || (p.gear && /cart/.test(p.gear.hand || '')); if (go) step(m, far, false); f = go ? Math.floor(m.gait * 1.4) & 3 : 0; load = load ? tint(p.carry.id) : null; if (n) n.gait = m.gait + 2;
    if (!go) { side = m.side; x += side === 2 ? 30 : -30; }                      // they have got off, and the wagon waits beside them
    w = cart({ frame: d < 2 && go ? f : side === 3 ? 3 - f : f, load: load, cover: !load && !two && r.rides !== stamp && known('cloth'), dir: d < 2 && go ? d : side, cart: two }); m.x = r.x; m.y = r.y;
    if (d === 0 && go) { K.put(w, x - 15, y - 46); K.put(sitter(r, 'bench', 0, 0), x - 12, y - 52); [n, m].forEach(function (q, i) { if (!q) return; k = n ? (i ? -7 : 7) : 0; a = pic(q, 'walk', frameOf(q, 'walk'), 0, 1); shadow(q, x + k, y + 6); put(a, x + k, y + 6); mark(q, a, x + k, y + 6); }); return true; }
    if (d === 1 && go) { [n, m].forEach(function (q, i) { if (!q) return; k = n ? (i ? -7 : 7) : 0; a = pic(q, 'walk', frameOf(q, 'walk'), 1, 1); shadow(q, x + k, y - 22); put(a, x + k, y - 22); mark(q, a, x + k, y - 22); }); K.put(sitter(r, 'bench', 1, 0), x - 12, y - 42); K.put(w, x - 15, y - 28); return true; }
    k = side === 2 ? 1 : -1; s = go ? 'walk' : 'stand'; K.put(K.shade(two ? 14 : 24, 4), x + 9 * k - (two ? 14 : 24), y - 5);
    if (n) { a = pic(n, s, frameOf(n, s), side, 2); shadow(n, x - 31 * k, y - 5); put(a, x - 31 * k, y - 5); mark(n, a, x - 31 * k, y - 5); }
    K.put(w, side === 2 ? x - 24 : x - 32, y - 34); if (go) K.put(sitter(r, 'bench', side, 0), side === 2 ? x - 21 : x - 3, y - 37); a = pic(m, s, frameOf(m, s), side, 2); shadow(m, x - 35 * k, y); put(a, x - 35 * k, y); mark(m, a, x - 35 * k, y);
    if (go) dots(side === 2 ? x - 13 : x + 12, y - 21, x - 35 * k - a.ax + a.tx, y - a.ay + a.ty, 'b', 3); return go;
  }
  /* What somebody is doing with an animal. The words on what they do say it: Milking Berta, Shearing the sheep, Brushing the horse. */
  var JOBS = { milk: { cow: 7, goat: 4, sheep: 4 }, shear: { sheep: 1, goat: 1 }, brush: { horse: 12, donkey: 10, cow: 12, dog: 9, goat: 10, sheep: 10, pig: 11 } }, said = new Map();
  function jobOf(p) { var a = p.act, t, j; if (!a || p.pose !== 'work' && p.pose !== 'sit' && (p.pose !== 'walk' || a.i > 1)) return null; t = (a.label || '') + '|' + (a.do || a.what || ''); j = said.get(t); if (j === undefined) { j = /milk/i.test(t) ? 'milk' : /shear/i.test(t) ? 'shear' : /brush|comb|groom|looking after the animals/i.test(t) ? 'brush' : null; if (said.size > 300) said.clear(); said.set(t, j); } return p.pose === 'walk' && (j === 'brush' || !a.at) ? null : j; }                // on the way there already, so that the cow comes to meet them
  function whom(r, job) {
    var p = r.p, a = p.act, b = a.beast && G.beast && G.beast(a.beast), l = hands.get(p.id), best = 1e9, i, q, d, at = a.at || 0; if (!b && l) b = l[0].b; if (b && JOBS[job][b.k] && (q = recs.get(b.id)) && q.mark === stamp) return q; b = null;
    if (r.job && r.job.k === job && r.job.m.mark === stamp && !r.job.m.b.with) return r.job.m;                                           // the same one until they are done
    for (i = 0; i < near.length; i++) { q = near[i]; if (!JOBS[job][q.b.k] || q.o.young || q.b.st === 'wild' || q.b.with || (job === 'milk' && q.b.sex !== 'f') || q.busy === stamp) continue; d = Math.abs(q.x - r.x) + Math.abs(q.y - r.y); if (d > (job === 'brush' ? 70 : 150)) continue; if (q.b.name && (a.label || '').indexOf(q.b.name) >= 0) d -= 400; if (at && q.b.pen === at) d -= 40; if (job === 'milk' && /cow/.test(a.label || '') && q.b.k === 'cow') d -= 60; if (d < best) { best = d; b = q; } } return b;
  }
  var near = [], BRUSH = null;
  function drawJob(r) {
    if (!r.job.ready && r.scene !== r.job) return false; var j = r.job, m = j.m, x = Math.round(r.x), y = Math.round(r.y), f, c, k;
    if (!j.ready) { c = safe(function () { return G._.personArt(r.p, { dir: j.side, pose: 'stand', frame: 0, stage: r.stage }); }); K.put(K.shade(6, 2), x - 6, y - 3); if (c) K.put(c, x - (c.width >> 1), y - c.height + 2); return true; }          // here it comes
    if (j.k === 'milk') { f = o.speed ? Math.floor(clock.life / 340) & 1 : 0; c = sitter(r, 'milk', j.side, f); K.put(K.shade(7, 2), x - 7, y - 2); K.put(c, x - (j.side === 3 ? 11 : 12), y - 21); return true; }
    if (j.k === 'shear') {
      f = o.speed ? Math.floor(clock.life / 300) & 1 : 0; k = Math.min(4, Math.floor((clock.life - j.ready) / (LONG / 5))); c = r.look + '|' + f + k + m.key; if (j.key !== c) { j.key = c; j.pics = j.pics || {}; j.img = j.pics[c] || (j.pics[c] = safe(function () { return G._.shearingPx(r.p, Object.assign({}, m.o, { frame: f, part: k / 4, stage: r.stage, shorn: 0 })).canvas(); })); }
      K.put(K.shade(11, 3), x - 11, y + 2); if (j.img) K.put(j.img, x - 14, y - 30); mark(m, { ax: 9, ay: 14, w: 18, h: 20 }, x, y + 6); return true;
    }
    return false;
  }
  function drawBrush(q) { var r = q.r, f = Math.floor(clock.life / 280) & 1, x = Math.round(r.x + (r.sees === 2 ? -9 : 8)), y = Math.round(r.y - (f ? 10 : 13)); if (!BRUSH) BRUSH = G.Px.rows(['ddddd', 'cbcbc', 'a.a.a']).canvas(); K.put(BRUSH, x - 2, y); if (o.speed && !K.calm() && hash(clock.frame, r.id, 76) < 0.03) K.burst('star', x, y - 6, 1, 6); }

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
    var i, e, q; for (i = 0; i < K.works.length; i++) { e = K.works[i]; if (e.kind !== 'paddock' || e.hid || !inView(e.mid, e.base, e.pw)) continue; q = penOf(e); if (!q.back.img) continue; q.back.x = e.px; q.back.y = e.py; q.back.foot = e.py + 13; K.add(q.back); }
  }
  function ground() { var i, e, q; for (i = 0; i < K.works.length; i++) { e = K.works[i]; if (e.kind !== 'paddock' || e.hid || !inView(e.mid, e.base, e.pw + 40)) continue; q = penOf(e); if (q.bare) K.put(q.bare, e.o.x * T - 32, e.o.y * T - 32); } }
  /* Who is at home looks out of the upper half of the door, one after the other. */
  var heads = [], used = 0;
  function doors(inside) {
    var i, j, e, l, r, q, n, t; used = 0; if (!G._.stableDoors) return;
    for (i = 0; i < K.works.length; i++) {
      e = K.works[i]; if (e.o.k !== 'stable' || e.hid || !inView(e.mid, e.base, e.pw)) continue; l = inside.filter(function (b) { return VIEWS[b.k] && (b.pen === e.id || e.o.beasts && e.o.beasts.indexOf(b.id) >= 0); }); if (!l.length) continue;
      for (j = 0; j < G._.stableDoors.length; j++) {
        t = Math.floor((clock.life + j * 3300 + e.id * 700) / 8000); if (l.length <= j || hash(t, e.id, 77 + j) > 0.72) continue; r = rec(l[(t + j) % l.length]); if (r.o.young) continue; q = heads[used] || (heads[used] = { type: 'prop', draw: drawHead }); used++;
        q.r = r; q.x = e.px + G._.stableDoors[j][0]; q.y = e.py + G._.stableDoors[j][1]; q.foot = e.foot + 0.3; n = (clock.life + j * 3300 + e.id * 700) % 8000; q.up = n < 240 || n > 7760 ? 4 : 0; K.add(q);
      }
    }
  }
  function drawHead(q) { var r = q.r, a = r.arts[999] || (r.arts[999] = safe(function () { return G._.beastArt(r.o.k, Object.assign({}, r.o, { only: 'head', dir: 0 })); })); if (!a) return; K.put(a.img, Math.round(q.x - a.w / 2), Math.round(q.y + 4 - a.h + q.up)); r.bx = q.x - a.w / 2; r.by = q.y + 4 - a.h; r.w = a.w; r.h = a.h; shown.push(r); }

  /* Milking takes as long as it takes. In a world that knows a lot the work itself is over in a second, and nobody would see it: so it is shown to the end, and whoever did it hurries after themselves. */
  var LONG = 2700;
  function scene(r, j) {
    var q = r.scene, b, id, fresh = !q; if (q && (q.m.mark !== stamp || o.speed >= 10 || Math.abs(r.x - q.x) + Math.abs(r.y - q.y) > 300 || (q.ready ? clock.life - q.ready > LONG : clock.life - q.at > 4400))) { r.lag = { x: q.x - r.x, y: q.y - r.y }; r.scene = q = null; }
    if (!q && r.p.pose === 'work' && j !== 'brush' && j && o.speed < 10 && r.seen !== r.p.act && (b = whom(r, j))) { r.seen = r.p.act; q = r.scene = { k: j, m: b, x: r.x, y: r.y, at: clock.life, ready: 0, side: b.x < r.x ? 2 : 3 }; r.lag = null; }
    if (!q) return false; b = q.m; id = q.side === 2 ? 1 : -1; r.job = q; r.x = q.x; r.y = q.y; r.foot = r.y; b.busy = stamp; b.call = q.k === 'shear' ? { stamp: stamp, x: q.x, y: q.y + 3, side: q.side } : { stamp: stamp, x: q.x - (JOBS.milk[b.b.k] + 6) * id, y: q.y - 1, side: q.side }; if (fresh) atOnce(b);
    if (!q.ready && b.near && b.pose !== 'walk') q.ready = clock.life; if (q.ready) { if (q.k === 'shear') { b.hid = stamp; r.foot = r.y + 4; } else { b.still = stamp; r.foot = b.foot + 1.6; } } return true;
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
      if (b.st === 'stable') { inside.push(b); continue; } r = rec(b); follow(r, alpha); near.push(r); if (inView(r.x, r.y, 26)) K.add(r);
    }
    for (i = 0; i < K.all.length; i++) {                                       // the people here: who rides, who milks
      r = K.all[i]; if (r.herdTall) { r.tall = r.herdTall; r.herdTall = 0; } if (!r.out) continue; l = hands.get(r.p.id); if (l && l[0].st === 'ridden') { r.rides = stamp; r.herdTall = r.tall; r.tall += 14; continue; } if (l && l[0].st === 'pulling') { r.rides = stamp; r.herdTall = r.tall; r.tall += 12; r.foot += 0.2; continue; }
      j = near.length ? jobOf(r.p) : null; if ((r.scene || j === 'milk' || j === 'shear') && r.p.pose !== 'walk' || r.scene) { if (scene(r, j)) continue; } if (r.lag) hurry(r); b = j ? whom(r, j) : null; if (!b) { r.job = null; continue; }
      n = !r.job; if (!r.job || r.job.k !== j || r.job.m !== b) r.job = { k: j, m: b, at: clock.life, ready: 0, side: b.x < r.x ? 2 : 3 }; b.busy = stamp; id = r.job.side === 2 ? 1 : -1;
      if (j !== 'brush') { r.job.side = b.x < r.x ? 2 : 3; r.job.ready = 0; if (Math.abs(b.x - r.x) + Math.abs(b.y - r.y) < 110) b.call = { stamp: stamp, x: r.x - 17 * id, y: r.y + 1, side: r.job.side }; continue; }          // it comes to meet them
      b.call = { stamp: stamp, x: r.x - (JOBS.brush[b.b.k] + 4) * id, y: r.y - 2, side: r.job.side }; if (n) atOnce(b); r.job.ready = b.near && b.pose !== 'walk' ? 1 : 0; if (!r.job.ready) continue; b.still = stamp; r.foot = b.foot + 1.6; r.sees = r.job.side; l = r.brush || (r.brush = { type: 'prop', draw: drawBrush, r: r }); l.foot = r.foot + 0.1; K.add(l);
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

  V.herds = {
    ms: 0, shown: shown,
    /* True when this person has been drawn here, with the animal they are with. */
    person: function (r) {
      var l = hands.get(r.p.id), b, m, d, i; if (r.rides === stamp || (!l && !r.job)) { if (r.rides !== stamp) return false; } if (r.job && r.rides !== stamp) return drawJob(r); if (!l) return false; b = l[0]; m = rec(b); if (r.stage === 'baby') return false;
      if (r.p.pose === 'sleep' || r.p.pose === 'sit') { if (r.rides === stamp) return false; m.side = 2; d = pic(m, 'stand', frameOf(m, 'stand'), 2, 1); shadow(m, Math.round(r.x) + 24, Math.round(r.y) - 6); put(d, Math.round(r.x) + 24, Math.round(r.y) - 6); return false; }                            // a halt on a journey
      if (b.st === 'ridden' && r.rides !== stamp && r.p.at && !r.wide) { d = G.byId(G.S.trips || NONE, r.p.at); i = d && !d.up && d.crew ? Math.max(0, d.crew.indexOf(r.p.id)) * 24 * (d.face < 0 ? -1 : 1) : 0; if (i) { r.wide = 1; r.x -= i; V.herds.person(r); r.x += i; r.wide = 0; return true; } }          // horses need more room in a row than people do
      if (b.st === 'ridden') { drawRider(r, m); l.slice(1, 3).forEach(function (q, i) { trail(r, rec(q), false, 40 + i * 30); }); return true; } if (b.st === 'pulling') return drawTeam(r, l.map(rec)); if (r.rides !== stamp && K.folk.get(r.p.id) !== r) l.slice(0, 3).forEach(function (q, i) { trail(r, rec(q), false, 26 + i * 30); }); return false;
    },
    at: function (x, y, pad) { var i, r, d, best = null, near1 = 1e9; for (i = 0; i < shown.length; i++) { r = shown[i]; d = Math.max(0, r.bx - x, x - r.bx - r.w) + Math.max(0, r.by - y, y - r.by - r.h); if (d <= Math.min(5, pad * 0.6) && d - i * 0.001 < near1) { near1 = d - i * 0.001; best = r; } } return best ? { type: 'beast', id: best.id } : null; },
    box: function (id, box) { var r = byId(id); if (!r) return null; box.x = r.bx; box.y = r.by; box.w = r.w; box.h = r.h; box.name = V.herds.nameOf(r.b); return box; },
    nameOf: function (b) { return b.name || G.cap(G.beastTitle ? G.beastTitle(b) : b.k); }
  };
  /* On a journey: the donkey comes along behind, with a bag on each side. */
  function trail(r, m, plain, dist) { var p = r.p, side = p.dir === 3 ? 3 : p.dir === 2 ? 2 : m.side, k = side === 2 ? 1 : -1, go = moves(r); m.side = side; if (go) step(m, gone(m, r), false); var x = Math.round(r.x) + (dist || 26) * k, y = Math.round(r.y) - 1, a = pic(m, go ? 'walk' : 'stand', frameOf(m, go ? 'walk' : 'stand'), side, plain ? 1 : 2); shadow(m, x, y); put(a, x, y); dots(x - a.ax + a.tx, y - a.ay + a.ty, Math.round(r.x) + 4 * k, Math.round(r.y) - 7, 'e', 2); mark(m, a, x, y); }
  /* For the map of the planet: somebody who rides, as a small picture, or null. js/72-far.js asks for every journey. */
  var riders = {};
  G._.riderPic = function (tripId, now) {
    var t = G.byId(G.S.trips || NONE, tripId), i, b = null, p, l = G.S.beasts || NONE, f, d, key, c, who; if (!t || t.sea || !t.crew) return null; for (i = 0; i < l.length && !b; i++) if (l[i].with && l[i].st === 'ridden' && t.crew.indexOf(l[i].with) >= 0) b = l[i]; if (!b || !(p = G.byId(G.S.people, b.with))) return null;
    f = t.camp || t.st === 'stay' ? 0 : Math.floor(now / 100) & 3; d = t.face < 0 ? 2 : 3; who = rec(b); key = who.key + p.id + p.wear.id + p.head + f + d + (t.camp ? 'c' : ''); if (riders[key]) return riders[key]; if (Object.keys(riders).length > 60) riders = {};
    c = safe(function () { var a = G._.beastPic(who.o.k, Object.assign({}, who.o, { pose: t.camp || t.st === 'stay' ? 'stand' : 'run', frame: f, dir: d, halter: true })), q = new G.Px(a.px.w + 4, a.px.h + 16), s = G._.sitterPx(p, { how: 'ride', dir: d, fast: !t.camp }); q.blit(a.px, 2, 15); q.blit(s, 2 + a.sx - (d === 3 ? 11 : 12), 15 + a.sy - 18); return q.canvas(); }); return (riders[key] = c);
  };
  G.on('loaded', function () { recs.clear(); pens.clear(); sat.clear(); hands.clear(); shown.length = 0; riders = {}; });
})();
