/* Garden of Two — people and wild animals who mean each other harm, in the picture: an animal that threatens, charges, bites, limps and falls; somebody who aims, lets go, strikes, goes down, fends it off; what flies between
   them and sticks in the ground; and a swarm of bees on the way to somebody. js/67-wild-art.js draws the animals, js/62-people-wild.js the people, js/76-wild-sounds.js makes it heard. Nothing here changes the world.
   What is read, and it may all be missing: an animal's mood ('watch', 'charge', 'bite', 'flee', 'dead'), foe (a person's id) and hurt (0 to 1); a hive's angry (until which tick) and after (a person's id); the steps
   ['shoot' or 'stab', animal, weapon]; the event 'shot' {by, k, x0, y0, x1, y1, hit, at}, in tiles. js/70-view.js asks V.wild.beast(r) whether an animal is drawn here. */
(function () {
  'use strict';
  var V = G.view, K = V && V.kit; if (!K || !V.more || !V.more.move || !G._.THREAT) return;                  // no display here
  var T = K.T, clock = K.clock, hash = G.hash, THREAT = G._.THREAT, STRIKE = G._.STRIKE, RUSH = G._.RUSH, TIMES = G._.beastKit.TIMES, TAU = Math.PI * 2, NONE = [], thrown = new Map(), flying = [], swarms = new Map(), hives = [], looked = -1e9, world = null, eyes = [], prey = new Map();
  function at(l, t) { return l[1][Math.min(l[1].length - 1, Math.floor(t / l[0]))]; }          // a list of pictures shown once
  function long(l) { return l[0] * l[1].length; }
  function rec(id) { return K.beast(id) || V.herds && V.herds.find(id) || null; }          // one of G.S.animals (r.p), or one of G.S.beasts (r.b)
  function kind(r) { return r.p ? r.p.k : r.o.k; }
  function begun(r, what) { if (r.wildDoes !== what) { r.wildDoes = what; r.wildSince = clock.life; } return clock.life - r.wildSince; }

  /* ================================================================ the animal */
  /* Which side of it we see: the one from which it looks at whoever it means, or the way it goes. */
  function turned(r, x, y) { var dx = x - r.x, dy = y - r.y; return Math.abs(dy) > Math.abs(dx) * 2 + 4 ? (dy > 0 ? 0 : 1) : dx < 0 ? 2 : 3; }
  function shows(r, a, k, goes) {
    var foe = a.foe && K.folk.get(a.foe), side = r.p ? (a.face === 1 ? 3 : 2) : r.side, t, d = { how: 'stand', f: 0, dir: side }, calm = K.calm(), leg = Math.floor(r.leg * 8) & 7; if (goes) d.dir = !r.p ? r.dir : Math.abs(a.y - a.py) > Math.abs(a.x - a.px) * 2 ? (a.y > a.py ? 0 : 1) : a.x < a.px ? 2 : 3; else if (foe && a.mood !== 'flee' && a.mood !== 'dead') d.dir = turned(r, foe.x, foe.y);
    if (a.mood === 'dead') { t = begun(r, 'dead'); d.how = 'dead'; d.dir = side; d.f = calm || k === 'snake' ? 2 : t < 130 ? 0 : t < 260 ? 1 : 2; return d; }
    if (r.struck && clock.life - r.struck < 380 && !goes) { d.how = 'flinch'; d.f = calm ? 1 : Math.min(3, Math.floor((clock.life - r.struck) / 95)); return d; }
    if (a.mood === 'bite') { t = begun(r, 'bite') % 1150; d.how = STRIKE[k]; if (t < long(TIMES[d.how])) { d.f = calm ? 2 : at(TIMES[d.how], t); return d; } d.how = THREAT[k] === 'rear' ? 'rear' : THREAT[k]; d.f = calm ? 0 : G._.beastNow(k, d.how, t); return d; }
    if (goes) { begun(r, ''); d.how = a.mood === 'charge' ? RUSH[k] || 'charge' : a.mood === 'flee' && !(a.hurt > 0.35) ? (k === 'deer' ? 'bound' : 'run') : a.hurt > 0.35 ? 'limp' : r.how || 'walk'; if (k === 'snake') d.how = a.mood === 'charge' || a.mood === 'flee' ? 'run' : 'walk'; d.f = leg; return d; }
    if (a.mood === 'watch' || a.mood === 'charge') { begun(r, 'watch'); d.how = THREAT[k]; d.f = calm ? 0 : G._.beastNow(k, d.how, clock.life + r.off); return d; }
    d.how = a.hurt > 0.35 && k !== 'snake' ? 'lame' : 'stand'; d.f = calm ? 0 : G._.beastNow(k, d.how, clock.life + r.off); return d;
  }
  var WIDE = { bear: 13, wolf: 8, cougar: 10, boar: 9, snake: 8 };
  function how(r, a, k, goes) {
    if (!THREAT[k] || (!a.mood && !(a.hurt > 0.35) && !(r.struck && clock.life - r.struck < 380))) return null; var d = shows(r, a, k, goes), x = r.x, y = r.y;
    /* the earth flies where the boar scrapes it, and under feet that charge */
    if (clock.pace && !K.calm() && clock.life - (r.dusty || 0) > 300 && (d.how === 'charge' || d.how === 'rush' || d.how === 'bound' || d.how === 'paw' && d.f === 4)) { r.dusty = clock.life; K.burst('dust', x + (d.dir === 2 ? 9 : d.dir === 3 ? -9 : 0), y, 1, 3); }
    return d;
  }
  function beast(r) {
    var a = r.p, k = a.k, d = how(r, a, k, r.goes), img, x, y, w; if (!d) return false; if (r.swims === true) return false;
    if (r.wildAs !== K.season()) { r.wildAs = K.season(); r.wilds = {}; r.look = null; } img = pictured(r, d); x = Math.round(r.x); y = Math.round(r.y); w = Math.max(4, Math.round((WIDE[k] || 8) * (d.dir < 2 ? 0.66 : d.how === 'rear' || d.how === 'swipe' ? 0.7 : 1)));
    r.w = img.w; r.h = img.h; K.put(K.shade(w, w > 7 ? 3 : 2), x - w + 1, y - (w > 7 ? 4 : 3)); K.put(img.img, x - img.ax, y - img.ay); if (img.eyes && K.sky.dark > 0.55) img.eyes.forEach(function (e) { eyes.push(x - img.ax + e[0], y - img.ay + e[1]); });
    return true;
  }
  function pictured(r, d) { var all = r.wilds, key = d.how + d.f + d.dir, a = all[key]; if (a) return a; r.look = r.look || G._.wildLook(r.p, K.season()); return (all[key] = G._.beastArt(r.p.k, Object.assign({}, r.look, { pose: d.how, frame: d.f, dir: d.dir }))); }

  /* ================================================================ the people */
  var near = [];                                    // this moment's animals that mean somebody
  function gather() {
    near.length = 0; [G.S.animals, G.S.beasts].forEach(function (l) { var i, a, r; if (l) for (i = 0; i < l.length; i++) { a = l[i]; if (!a.mood || !a.foe || a.mood === 'dead' || a.mood === 'flee') continue; r = rec(a.id); if (r) near.push(r); } });
    prey.forEach(function (q, id) { if (clock.life - q.seen > 700 || clock.life < q.seen) { prey.delete(id); } });
    near.forEach(function (r) { var a = r.p || r.b, p = K.folk.get(a.foe), q; if (!p) return; if (Math.abs(p.x - r.x) > 30 || Math.abs(p.y - r.y) > 24) { if (a.mood !== 'charge' || Math.abs(p.x - r.x) + Math.abs(p.y - r.y) > 64) return; } q = prey.get(a.foe); if (!q) prey.set(a.foe, q = { since: clock.life, bitten: 0 }); q.seen = clock.life; q.by = r; if (a.mood === 'bite' && !q.bitten) q.bitten = clock.life; });
  }
  var was = G._.moveOf, M = G._.MOVES;
  G._.moveOf = function (p, r, t) {
    var m = r && r.type === 'person' ? does(p, r) : null; return m && M[m] ? m : was(p, r, t);
  };
  function does(p, r) {
    var g = thrown.get(p.id), q = prey.get(p.id), walks = p.pose === 'walk' || p.pose === 'carry', s = p.act && p.act.steps && p.act.steps[p.act.i], k = s && s[0], b, e; r.faces = -1; if (r.stage === 'baby') return null;
    if (g) { if (clock.life - g.at < g.ms && clock.life >= g.at) { if (!walks) { r.since = g.at; r.faces = g.dir; return g.move; } } else thrown.delete(p.id); }
    if (stung(p.id)) return walks ? 'flail' : p.pose === 'sleep' ? null : 'swat'; if (walks) return null;
    if ((k === 'shoot' || k === 'stab') && (b = rec(s[1]))) r.faces = turned(r, b.x, b.y);
    if (q) {
      b = q.by; r.faces = turned(r, b.x, b.y); e = q.bitten ? clock.life - q.bitten : -1;
      if (k === 'shoot' || k === 'stab') return e >= 0 && e % 1150 > 300 && e % 1150 < 760 ? 'fend' : null;          // whoever fights back only flinches
      if (e >= 0 && kind(b) !== 'snake') { r.since = q.bitten; return e < 540 ? 'felled' : 'scramble'; } if (e >= 0 || (b.p || b.b).mood === 'charge') return 'fend';
    }
    if (p.wound && G.S.tick - p.wound < 240 && G.S.tick >= p.wound) { if (p.pose === 'sleep' && !r.bed) return 'downed'; if (p.pose === 'stand' && !p.tool && !p.carry && hash(p.id, Math.floor(clock.life / 6720), 52) < 0.7) return 'clutch'; }
    return null;
  }
  /* Hand to hand: a flash where the blow lands, and the animal starts back. The picture in which it lands, for each movement. */
  var LANDS = { bash: 7, thrust: 7, slash: 7, punch: 2 };
  function blows() {
    var i, r, s, a, b, m, q, n; for (i = 0; i < K.all.length; i++) {
      r = K.all[i]; a = r.p.act; s = a && a.steps && a.steps[a.i]; if (!s || s[0] !== 'stab' || r.p.pose === 'walk' || !r.out) { r.wildBlow = undefined; continue; } m = G._.wildMove(r.p); q = M[m]; b = rec(s[1]); if (!q || !LANDS[m] || !b || Math.abs(b.x - r.x) + Math.abs(b.y - r.y) > 56) continue;
      n = Math.floor(((clock.life + r.off) / q.ms - LANDS[m]) / q.seq.length); if (r.wildBlow !== undefined && n !== r.wildBlow && !prey.has(r.p.id) || r.wildBlow !== undefined && n !== r.wildBlow && hash(n, r.id, 7) < 0.6) lands(b, (b.x * 2 + r.x) / 3, b.y - (kind(b) === 'snake' ? 4 : 11), m); r.wildBlow = n;
    }
  }
  function lands(b, x, y, how) { if (b) b.struck = clock.life; if (!K.calm()) { K.flash(x, y); if (b) K.burst('dust', b.x, b.y, 1, 6); } G.emit('wild:lands', { x: x / T, y: y / T, how: how }); }

  /* ================================================================ what flies. Everything is counted in art pixels and in the time of things that move (clock.life) */
  var KINDS = { sling: 'stone', stone: 'stone', rock: 'stone', throwing_stick: 'stick', stick: 'stick', club: 'stick', bow: 'arrow', arrow: 'arrow', bolas: 'bolas' }, FAST = { stone: 0.3, arrow: 0.36, spear: 0.24, dart: 0.3, stick: 0.19, bolas: 0.17 }, ARC = { stone: 0.12, arrow: 0.1, spear: 0.18, dart: 0.14, stick: 0.14, bolas: 0.16 }, STAYS = 22000;
  function kindOf(k) { return KINDS[k] || (k === 'spear_thrower' || k === 'dart' ? 'dart' : /spear/.test(k || '') ? 'spear' : 'stone'); }
  G.on('shot', function (e) {
    if (!e || typeof e.x0 !== 'number' || typeof e.x1 !== 'number' || !world || e.town !== undefined && e.town !== G.focus) return; var r = e.by !== undefined ? K.folk.get(e.by) : null; if (e.by !== undefined && !r || clock.pace === 0) return;
    var x0 = r ? r.x : e.x0 * T, y0 = r ? r.y : e.y0 * T, x1 = e.x1 * T, y1 = e.y1 * T, k = kindOf(e.k), s = r && r.p.act && r.p.act.steps && r.p.act.steps[r.p.act.i], w = KINDS[e.k] && e.k !== 'arrow' || /spear/.test(e.k) && e.k !== 'spear' ? e.k : s && s[0] === 'shoot' && s[2] || (k === 'arrow' ? 'bow' : k === 'stone' && r && r.p.tool === 'sling' ? 'sling' : e.k), m = G._.shotMove(w), q = M[m], d = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) || 1;
    if (e.k === 'musket') return; if (!e.hit) { x1 += (hash(clock.frame, 1, 5) - 0.5) * 14 + (x1 - x0) / d * 9; y1 += (hash(clock.frame, 2, 5) - 0.5) * 10 + (y1 - y0) / d * 7; }
    if (r && q) thrown.set(r.p.id, { at: clock.life, ms: (q.once ? q.n : q.seq.length) * q.ms, move: m, dir: turned(r, x1, y1) });
    flying.push({ type: 'prop', draw: drawShot, k: k, x0: x0, y0: y0, x1: x1, y1: y1, d: d, t0: clock.life + 90, ms: Math.max(90, d / FAST[k]), high: 3 + d * ARC[k], hit: !!e.hit, aim: e.at, down: 0, x: x0, y: y0, foot: y0, z: 18, v: hash(clock.frame, 3, 5) }); if (flying.length > 50) flying.shift();
  });
  function fly() {
    var i, s, t, j, b, best, d; for (i = flying.length - 1; i >= 0; i--) {
      s = flying[i]; t = (clock.life - s.t0) / s.ms; if (t < 0) { if (t < -3) flying.splice(i, 1); continue; }
      if (t < 1) { s.x = s.x0 + (s.x1 - s.x0) * t; s.y = s.y0 + (s.y1 - s.y0) * t; s.z = 19 + ((s.hit ? 8 : 1) - 19) * t + Math.sin(t * Math.PI) * s.high; s.t = t; s.foot = s.y + 1; if (see(s)) K.add(s); continue; }
      if (!s.down) {
        s.down = clock.life; s.x = s.x1; s.y = s.y1; s.z = 0; s.foot = s.y; s.stuck = (s.y1 - s.y0) / s.d; if (see(s)) {
          if (s.hit) { b = typeof s.aim !== 'object' && s.aim ? rec(s.aim) : null; if (!b) { best = 30; l().forEach(function (q) { d = Math.abs(q.x - s.x) + Math.abs(q.y - s.y); if (d < best) { best = d; b = q; } }); } lands(b, s.x, s.y - 9, s.k); } else { if (!K.calm()) K.burst('dust', s.x, s.y, s.k === 'arrow' ? 1 : 2, 3); G.emit('wild:falls', { x: s.x / T, y: s.y / T, k: s.k }); }
        }
      }
      if (s.hit && s.k !== 'bolas' || clock.life - s.down > STAYS * (/arrow|spear|dart/.test(s.k) ? 1 : 0.4)) { flying.splice(i, 1); continue; } if (see(s)) K.add(s);
    }
    function l() { return (G.S.animals || NONE).concat(G.S.beasts || NONE).map(function (a) { return rec(a.id); }).filter(Boolean); }
  }
  function see(s) { var v = K.see; return s.x > v.x0 - 20 && s.x < v.x1 + 20 && s.y > v.y0 - 40 && s.y < v.y1 + 30; }
  function ink(c) { K.ctx().fillStyle = G.PAL[c]; }
  /* A shaft from its tail to its tip: u, v which way it points; f feathers; dark below, so that it can be seen on grass and on snow. */
  function shaft(x, y, u, v, n, f, tip) { var i, a, b; ink('b'); for (i = 0; i < n; i++) K.dot(Math.round(x - u * i), Math.round(y - v * i) + 1, 1, 1); ink('E'); for (i = 0; i < n; i++) K.dot(Math.round(x - u * i), Math.round(y - v * i), 1, 1); if (tip) { ink('w'); K.dot(Math.round(x), Math.round(y), 1, 1); ink('3'); K.dot(Math.round(x - u), Math.round(y - v), 1, 1); if (tip > 1) { K.dot(Math.round(x - u * 2), Math.round(y - v * 2) + 1, 1, 1); ink('1'); K.dot(Math.round(x - u * 2), Math.round(y - v * 2), 1, 1); } } if (f) for (i = n - 3; i < n; i++) { a = Math.round(x - u * i); b = Math.round(y - v * i); ink('r'); K.dot(a, b - 1, 1, 1); ink('w'); K.dot(a, b + 1, 1, 1); } }
  function ball(x, y) { ink('k'); K.dot(x - 1, y - 2, 3, 4); K.dot(x - 2, y - 1, 5, 2); ink('3'); K.dot(x - 1, y - 1, 3, 2); ink('1'); K.dot(x - 1, y - 1, 2, 1); }
  function drawShot(s) {
    var x = Math.round(s.x), y = Math.round(s.y), t = clock.life - s.t0, a, u, v, n, i, late; if (s.down) { late = clock.life - s.down > STAYS * (/arrow|spear|dart/.test(s.k) ? 1 : 0.4) - 900; if (late) K.ctx().globalAlpha = Math.max(0.1, 1 - (clock.life - s.down - STAYS * (/arrow|spear|dart/.test(s.k) ? 1 : 0.4) + 900) / 900); }
    if (/arrow|spear|dart/.test(s.k)) {
      n = s.k === 'spear' ? 20 : s.k === 'dart' ? 15 : 11; if (s.down) {          /* it stands in the ground, at the slant it came with, and trembles for a moment */
        a = clock.life - s.down; i = a < 420 && !K.calm() ? Math.sin(a / 24) * (1 - a / 420) * 2 : 0; u = (s.x1 - s.x0) / s.d * 0.62; v = 0.78; ink('b'); K.dot(x - 1, y, 3, 1); n -= 3; shaftOut(x, y, u, v, n, s.k !== 'spear', i); K.ctx().globalAlpha = 1; return;
      }
      u = s.x1 - s.x0; v = s.y1 - s.y0 - (Math.cos(s.t * Math.PI) * Math.PI * s.high) + (s.hit ? 11 : 18); a = Math.sqrt(u * u + v * v) || 1; u /= a; v /= a; K.put(K.shade(3, 1), x - 3, y - 1); shaft(x + u * n / 2, y - s.z + v * n / 2, u, v, n, s.k !== 'spear', s.k === 'arrow' ? 1 : 2);
    } else if (s.k === 'stone') { if (!s.down) { K.put(K.shade(2, 1), x - 2, y - 1); ink('2'); u = (s.x1 - s.x0) / s.d; K.ctx().globalAlpha = 0.5; K.dot(x - Math.round(u * 5), y - Math.round(s.z), 3, 1); K.dot(x - Math.round(u * 8), y - Math.round(s.z), 2, 1); K.ctx().globalAlpha = 1; } ball(x, y - Math.round(s.down ? 1 : s.z)); }
    else if (s.k === 'stick') { a = s.down ? s.v * 3 : t / 50; y -= Math.round(s.down ? 1 : s.z); if (!s.down) K.put(K.shade(4, 1), x - 4, Math.round(s.y) - 1); for (i = 0; i < 2; i++) for (n = 0; n < 6; n++) { u = Math.cos(a + i * 2.1); v = Math.sin(a + i * 2.1) * (s.down ? 0.4 : 0.9); ink(i ? 'c' : 'b'); K.dot(Math.round(x + u * n), Math.round(y + v * n) + 1, 2, 1); ink(i ? 'e' : 'd'); K.dot(Math.round(x + u * n), Math.round(y + v * n), 2, 1); } }
    else { a = s.down ? s.v * 6 : t / 70; if (!s.down) K.put(K.shade(5, 1), x - 5, y - 1); y -= Math.round(s.down ? (s.hit ? 3 : 1) : s.z); for (i = 0; i < 3; i++) { u = Math.cos(a + i * TAU / 3) * 8; v = Math.sin(a + i * TAU / 3) * (s.down ? 2.4 : 5); for (n = 1; n < 7; n++) { ink(n & 1 ? 'E' : 'c'); K.dot(Math.round(x + u * n / 7), Math.round(y + v * n / 7), 1, 1); } ball(Math.round(x + u), Math.round(y + v)); } }
    K.ctx().globalAlpha = 1;
  }
  function shaftOut(x, y, u, v, n, f, shake) { var i, a, b; for (i = 0; i < n; i++) { a = Math.round(x - u * i + shake * i / n); b = Math.round(y - v * i); ink('b'); K.dot(a + 1, b, 1, 1); ink(i < 2 ? 'c' : 'E'); K.dot(a, b, 1, 1); if (f && i > n - 4) { ink('r'); K.dot(a - 1, b, 1, 1); ink('w'); K.dot(a + 1, b, 1, 1); } } }

  /* ================================================================ bees. The swarm is a cloud that wants to be somewhere: around its hive, and then around a head */
  function stung(id) { var i; for (i = 0; i < hives.length; i++) if (hives[i].after === id && hives[i].angry > G.S.tick) return true; return false; }
  function bees(dt) {
    var l, i, n, s, e, r, x, y, k; if (clock.now - looked > 400 || clock.now < looked) { looked = clock.now; hives.length = 0; l = G.S.nodes || NONE; for (i = 0; i < l.length; i++) if (l[i].angry && (l[i].angry > G.S.tick || swarms.has(l[i].id))) hives.push(l[i]); }
    for (i = 0; i < hives.length; i++) {
      n = hives[i]; e = K.things.get(n.id); s = swarms.get(n.id); x = e && e.img ? e.px + e.img.width / 2 : (n.x + 0.5) * T; y = e && e.base ? e.base : (n.y + 1) * T; r = n.angry > G.S.tick && n.after ? K.folk.get(n.after) : null; if (r && !r.out) r = null;
      if (!s) { if (!(n.angry > G.S.tick)) continue; swarms.set(n.id, s = { type: 'prop', draw: drawSwarm, id: n.id, x: x, y: y, z: 20, foot: y + 1, full: 0, since: clock.life, wide: 6 }); }
      k = n.angry > G.S.tick ? 1 : 0; s.full += (k - s.full) * Math.min(1, dt / 500); if (!k && s.full < 0.05) { swarms.delete(n.id); continue; } if (clock.life - s.since < 900) r = null;          // first they pour out and circle around the tree
      if (r) { x = r.x; y = r.y; } k = Math.min(1, clock.dt * clock.pace * (r ? 0.0042 : 0.002)); s.x += (x - s.x) * k; s.y += (y - s.y) * k; s.z += ((r ? r.tall - 6 : 22) - s.z) * k; s.wide += ((r ? 11 : 17) - s.wide) * k; s.foot = s.y + (r ? 1.5 : 3); if (Math.abs(x - s.x) + Math.abs(y - s.y) > 400) { s.x = x; s.y = y; }
      if (see(s)) K.add(s);
    }
    if (swarms.size) swarms.forEach(function (s, id) { if (!hives.some(function (n) { return n.id === id; })) swarms.delete(id); });
  }
  /* Each bee has an oval of its own, tilted and never quite the same twice; those with their wings up are lighter. */
  function drawSwarm(s) {
    var i, n = Math.round(34 * s.full), t = K.calm() ? 900 : clock.life + 5000, a, x, y, q, far, buzz; K.ctx().globalAlpha = 0.5 * s.full; K.put(K.shade(Math.round(s.wide * 0.7), 2), s.x - s.wide * 0.7, s.y - 2); K.ctx().globalAlpha = 1;
    for (i = 0; i < n; i++) {
      q = hash(i, 1, 23); far = 0.3 + 0.9 * hash(i, 2, 23); a = t / (120 + q * 160) * (i & 1 ? 1 : -1) + q * TAU; x = Math.round(s.x + Math.cos(a) * s.wide * far + Math.sin(t / 91 + i) * 2); y = Math.round(s.y - s.z + Math.sin(a * 1.3 + q * 9) * s.wide * 0.62 * far + Math.cos(t / 77 + i * 2) * 2); buzz = (Math.floor(t / 45) + i) & 1;
      if (buzz) { ink('w'); K.dot(x, y - 1, 2, 1); } ink('k'); K.dot(x, y, 3, 1); if (i % 3) K.dot(x, y + 1, 2, 1); ink(i % 4 ? 'v' : 'x'); K.dot(x + (i & 1), y, 1, 1);
    }
  }

  /* ================================================================ once for every picture */
  var move = V.more.move; V.more.move = function (dt) {
    move(dt); if (!G.S) return; if (world !== G.S) { world = G.S; thrown.clear(); prey.clear(); swarms.clear(); flying.length = hives.length = 0; looked = -1e9; }
    try { gather(); blows(); fly(); bees(dt); } catch (e) { if (G.fault) G.fault(e, 'wild'); else throw e; }
  };
  var shine = V.woe && V.woe.shine; if (shine) V.woe.shine = function () { shine(); if (!eyes.length) return; ink('X'); for (var i = 0; i < eyes.length; i += 2) K.dot(eyes[i], eyes[i + 1], 1, 1); eyes.length = 0; };
  if (G.on) G.on('loaded', function () { world = null; });
  /* Nobody mutters about the weather with a bear in front of them. */
  var aside = V.aside; if (aside) V.aside = function (r) { var a = r.p && r.p.act, s = a && a.steps && a.steps[a.i]; return prey.has(r.id) || stung(r.id) || s && (s[0] === 'shoot' || s[0] === 'stab') ? null : aside.apply(this, arguments); };
  V.wild = { beast: beast, how: how, probe: function () { return { flying: flying, swarms: swarms, prey: prey, thrown: thrown }; } };          // probe: for tests
})();
