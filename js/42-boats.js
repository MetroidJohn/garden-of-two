/* Garden of Two — boats. A river cuts many a town in two, and for ninety years nobody knew what was on the other side of it.

   Whoever sets out for something (js/40-mind.js, the step 'go') and cannot walk there, or would have to walk around half the lake, goes by boat if there is one and if that is faster. Then the errand gets pieces in front of that
   step: to the boat, over the water, and on by foot. Every piece is looked at again when it begins: is the boat still there, is there a bridge by now, has somebody left another boat closer by? One gets out wherever that makes the
   whole way shortest, and there the boat lies until somebody takes it back. Whoever has rowed over to the other side has it for themselves until they are home, together with whoever came along. In the small hours, a boat that
   nobody needs is brought back to where it belongs.
   Nobody is ever left behind. Whoever is over there without a boat waits at the water, and somebody comes for them. If nobody can, two logs and a piece of cord will do.
   The ways themselves are found in js/20-world.js (G.water().path and what stands around it), and js/77-boats-view.js draws all of it. Whoever has no boat pays for nothing in here.

   Saved, all plain data:
     b.lies      [x, y]: the tile of water in which a boat lies while it is not at its own place             b.keep [ids of people]: who has it. They are on their way to it, sit in it, or want to go home with it
     b.ride      {by: who rows, who: [[id, x, y], ...]: everybody in it, and where they got in, way: [x, y, ...] the tiles of water, i: how far they are, x, y, px, py: where it is and was, dir, inn, out: steps of getting in and out, land: [x, y]}
     town.rafts  [{id, k: 'raft', lies, keep, ride, by, made, used}]: two logs, until somebody takes them apart        town.crossed: when the first of them came over
     p.boat      the boat they sit in               p.shore {since, by, raft}: on the other side and without a boat; by: who is coming for them
     The step of an errand is ['row', boat, x, y: where they mean to get out], or ['row', boat, 'round'] for whoever only wants to be out on the water.
     act.boat    the boat somebody has asked for on this errand         act.rows: how often        act.ferry: whom they are fetching        act.far: an errand to the other side */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, NONE = [], STEP = 0.27, INN = 12, OUT = 8;          // STEP: how far somebody walks on grass in one step of theirs; INN, OUT: how many of them it takes to get into a boat and out of it
  /* v: how many tiles it makes while somebody walks one. n: how many fit in. */
  var KIND = { raft: { v: 0.72, n: 2 }, canoe: { v: 1.35, n: 3 }, sailboat: { v: 1.65, n: 5 } };
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  var A = G.boats = {};                                                       // what others ask: G.boats.by(...), and so on
  function water() { return G.water(); }
  function lived() { return !(G.S.flow > 2); }
  function town() { return G.hereTown(); }
  function say(p, icon, n, text) { p.say = { icon: icon, until: G.soon(n), kind: text ? 'say' : 'think', text: text || '' }; }
  function face(p, x, y) { var dx = G.dx(p.x, x), dy = y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }
  function go(x, y, near) { return ['go', Math.floor(x), Math.floor(y), 1, 1, near || 0]; }
  function act(type, label, steps, more) { return G.acts.make(type, label, steps, more); }
  function fill(s, p, o) {
    var f = p.sex === 'f', w = Object.assign({ p: p.name, he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his' }, o); s = s.replace(/\{(\w+)\}/g, function (m, k) { var v = w[k] === undefined ? w[k.charAt(0).toLowerCase() + k.slice(1)] : w[k]; return v === undefined ? '' : /^[A-Z]/.test(k) ? G.cap(String(v)) : v; });
    return G.cap(s);
  }

  /* ================================================================ the boats of a town */
  function none() { var t; return !G.built('sailboat').length && !G.built('canoe').length && !((t = town()) && t.rafts && t.rafts.length); }
  function fleet() { var t = town(), a = G.built('sailboat'), b = G.built('canoe'), r = t && t.rafts; if (b.length) a = a.length ? a.concat(b) : b; return r && r.length ? a.concat(r) : a; }
  function boat(id) { var b = id ? G.byId(G.S.builds, id) : null, t; if (b) return KIND[b.k] ? b : null; t = town(); return id && t && t.rafts ? G.byId(t.rafts, id) : null; }
  function lies(b) { return b.lies || [b.x + (b.w >> 1), b.y + (b.h >> 1)]; }
  /* Where somebody has to walk to who wants to get in, as a step of an errand. */
  function toBoat(b) { return b.lies ? ['go', b.lies[0], b.lies[1], 1, 1, 1] : ['go', b.x, b.y, b.w, b.h, 1]; }
  function near(p, b) { var q = toBoat(b); return Math.abs(G.dx(p.x, q[1] + q[3] / 2)) <= q[3] / 2 + 1.6 && Math.abs(p.y - q[2] - q[4] / 2) <= q[4] / 2 + 1.6; }
  /* On the other side of the water: the number of that piece of land, or 0. */
  function over(p) { return G.across(p.x, p.y); }
  /* It is on a journey, somebody is going around in circles in it for the fun of it, or it leaks. */
  function away(b) {
    var l = G.S.trips, i; if (l) for (i = 0; i < l.length; i++) if (l[i].ship === b.id) return true;
    if (b.state === 1) for (l = G.folk(), i = 0; i < l.length; i++) if (l[i].in === b.id) return true; return !b.lies && !!(b.hurt || b.doomed);
  }
  /* Who has it. Whoever has died, left, or changed their mind before they were in it, has it no longer. */
  function has(b, p) { return !!p && !p.at && p.town === town().id && (p.boat === b.id || (!!p.act && p.act.boat === b.id) || !!over(p)); }
  function keepers(b) {
    var l = b.keep, out, i, p; if (!l) return NONE; for (out = [], i = 0; i < l.length; i++) { p = person(l[i]); if (has(b, p)) out.push(p); }
    if (out.length !== l.length) b.keep = out.length ? out.map(function (p) { return p.id; }) : undefined; return out;
  }
  function hold(b, p) { if (!b.keep) b.keep = [p.id]; else if (b.keep.indexOf(p.id) < 0) b.keep.push(p.id); }
  function letGo(b, p) { if (b.keep) { b.keep = b.keep.filter(function (id) { return id !== p.id; }); if (!b.keep.length) b.keep = undefined; } }
  function free(b, p) { var k; if (b.ride || away(b)) return false; k = keepers(b); return !k.length || k.indexOf(p) >= 0; }
  /* Is it somewhere else than where it belongs, or does somebody need it? js/48-voyage.js and js/49-goals.js look for another one then. */
  A.out = function (b) { return !!(b.ride || b.lies || (b.keep && keepers(b).length)); };
  function rower(p) { return G.age(p) >= 13; }

  /* ================================================================ who goes over, and when */
  /* Is this an hour, a weather and a person to set out for the other side? Whoever wants to come home is not asked. */
  function fit(p) {
    var n = p.need, t = G.date().t; return t > 14 && t < C.DUSK - 70 && G.age(p) >= 14 && G.age(p) < 74 && !p.sick && !p.guest && !p.leaving && !p.armed && !p.ride && !p.seek && !(p.lost && p.lost.why) && !(p.preg && p.preg.due - G.cal() < DAY * 90) && n.food > 32 && n.water > 32 && n.rest > 18 && !waited();
  }
  /* Is somebody standing on the other side, waiting for a boat? Then it is not for anything else. */
  function waits(q) { return !!q.shore; }
  function waited() { return G.folk().some(waits); }
  function rough(b) { return !!G.staysIn && G.staysIn(b.k === 'raft' ? { k: 'canoe', town: town().id } : b); }
  var STIFF = /^(war|fight|hide|woe|shelter|tug|sneak|part|stare|lost|leave)$/;                            // nobody goes looking for a paddle with a band behind them, as long as there is another way
  /* js/40-mind.js has worked out how somebody would walk to where they want to go, or that nobody can (route is null then). Is there a faster way, over the water? Then it stands in front of this step from now on, and the answer is true. */
  A.by = function (p, a, s, route) {
    if (route !== null && route.length < 26) return false; var next = a.steps[a.i + 1], z, c = 1e9, dx, dy, t; if (none()) { if (!route && !p.shore && over(p)) p.shore = { since: G.S.tick }; return false; }          // the bridge has gone behind them, and there has never been a boat
    if ((next && next[0] === 'row') || p.boat || p.ride || a.rows > 6 || (a.beasts && a.beasts.length)) return false;
    if (route) {
      if (p.armed || STIFF.test(a.type) || !rower(p)) return false; c = water().cost(p.x, p.y, route); dx = Math.abs(G.dx(p.x, s[1] + (s[3] || 1) / 2)); dy = Math.abs(s[2] + (s[4] || 1) / 2 - p.y);
      if (c < 1.2 * (Math.max(dx, dy) + 0.41 * Math.min(dx, dy)) + 13) return false; c = c * 0.85 - 2;          // no boat could be so much faster that it would be worth getting in
    } else { z = over(p); if (!z && !a.ferry && !fit(p)) return false; if (a.type === 'lost' && p.lost && p.lost.st !== 'back' && p.lost.st !== 'with') return false; }
    t = fastest(p, s, c, !z && !a.ferry); if (!t) { if (z && !p.shore && lived() && !ownBoat(p)) p.shore = { since: G.S.tick }; return false; }          // nobody can get home from here
    hold(t.b, p); a.boat = t.b.id; a.rows = (a.rows || 0) + 1; a.n = 0; a.steps.splice(a.i, 0, t.to, ['row', t.b.id, t.land[0], t.land[1]]); return true;
  };
  /* The fastest way over the water from where somebody is to where the step s leads: to a boat, in, across, out, and on; in the time it takes to walk so many tiles on grass. Nothing that takes longer than `most`. */
  function fastest(p, s, most, choice) {
    var l = fleet(), goal = { x: s[1], y: s[2], w: s[3] || 1, h: s[4] || 1, near: s[5] || 0 }, px = Math.floor(p.x), py = Math.floor(p.y), top = null, i, b, k, q, to, w, c, r, lead, wait, land;
    for (i = 0; i < l.length; i++) {
      b = l[i]; if (away(b) || (choice && rough(b))) continue; k = keepers(b); lead = null; wait = 0; to = toBoat(b); q = lies(b);
      if (b.ride) {                                                          // it is on the water. Is it coming here?
        r = b.ride.way; q = [r[r.length - 2], r[r.length - 1]]; to = ['go', q[0], q[1], 1, 1, 1]; if (over({ x: b.ride.land[0], y: b.ride.land[1] }) || k.length > b.ride.who.length) continue; if (over(p)) continue; wait = (r.length - b.ride.i) / 2 / KIND[b.k].v + (INN + OUT) * STEP;
      } else if (k.length && k.indexOf(p) < 0) { if (k.length >= KIND[b.k].n || !(lead = sailing(k[0], b)) || over(k[0]) !== over(p)) continue; } else if (!rower(p) && !k.some(rower)) continue;
      if (!rower(p) && !lead && !(k[0] && k[0] !== p && rower(k[0]))) continue; if (!water().beside(p.x, p.y, to[1], to[2], to[3], to[4]) || (G.dist(p.x, p.y, to[1] + to[3] / 2, to[2] + to[4] / 2) + G.dist(q[0], q[1], goal.x + goal.w / 2, goal.y + goal.h / 2) - 4) * 0.6 + (INN + OUT) * STEP > most) continue;
      if (l.length === 1 && most > 1e8) c = wait + INN * STEP;                // no other boat and no other way: nothing to weigh
      else { w = G.path(px, py, { x: to[1], y: to[2], w: to[3], h: to[4], near: 1 }); if (!w) continue; c = Math.max(wait, water().cost(p.x, p.y, w)) + INN * STEP; if (c >= most) continue; }
      r = across(p, b, q, goal, most - c); if (!r) continue; land = r.land; c += r.cost;
      if (lead) {                                                            // somebody is about to row over: whoever comes along gets out where they do
        land = [lead[2], lead[3]]; w = G.path(land[0], land[1], goal); if (!w) continue; w = water().cost(land[0], land[1], w); if (w > r.foot + 16) continue; c += Math.max(0, w - r.foot);
      }
      if (c < most) { most = c; top = { b: b, to: to, land: land, cost: c }; }
    }
    return top;
  }
  /* The way itself, from a boat at q. Whoever has just worked it out before they went to the boat still knows it when they get in, unless something has changed. */
  var known = new Map();
  function across(p, b, q, goal, most) {
    var n = water().count(), k = [b.id, q[0], q[1], goal.x, goal.y, goal.w, goal.h, goal.near, town().id].join(), o = known.get(p.id), r; if (o && o.S === G.S && o.n === n && o.k === k) return o.r.cost < most ? o.r : null;
    r = water().path(q[0], q[1], goal, { v: KIND[b.k].v, out: OUT * STEP, limit: most }); if (r) { if (known.size > 60) known.clear(); known.set(p.id, { S: G.S, n: n, k: k, r: r }); } return r;
  }
  /* Is somebody on their way to this boat, or beside it? The step with which they will get in, or null. */
  function sailing(p, b) { var a = p && p.act, i, s; if (!a || a.boat !== b.id || p.boat) return null; for (i = a.i; i < a.steps.length && i < a.i + 2; i++) { s = a.steps[i]; if (s[0] === 'row' && s[1] === b.id) return s; } return null; }
  function ready(p, b) { var s = p.act && p.act.steps[p.act.i]; return !!s && s[0] === 'row' && s[1] === b.id && near(p, b); }

  /* ---- the step ['row', boat, x, y]: beside the boat, until everybody is in. From then on it is the boat that moves them, whatever comes into their heads on the way ---- */
  A.row = function (p, a, s) {
    var b = boat(s[1]), next = a.steps[a.i + 1], k, o, far, late, q, goal, r, w; p.pose = 'stand'; p.tool = null; a.n++;
    if (!b || away(b)) return 1;                                             // gone. What now? The step that comes after this one looks for another way
    if (b.ride) { r = b.ride.way; if (Math.abs(p.x - r[r.length - 2]) > 4 || Math.abs(p.y - r[r.length - 1]) > 4 || a.n > 420) { letGo(b, p); return 1; } face(p, b.ride.x, b.ride.y); return 0; }          // there it comes
    if (!near(p, b)) { letGo(b, p); return 1; } q = lies(b); face(p, q[0] + 0.5, q[1] + 0.5);
    k = keepers(b); if (k.indexOf(p) < 0) { if (k.length >= KIND[b.k].n) return 1; hold(b, p); k = keepers(b); } far = over(p); o = far ? k.filter(function (c) { return rower(c) && ready(c, b); })[0] : k.filter(rower)[0]; if (!o) { letGo(b, p); return 1; }          // o: who rows. Over there it is whoever stands beside the boat first, and here whoever had the idea
    if (s[2] === 'round') { r = round(p, b, q); if (!r) { letGo(b, p); return 1; } setOff(b, p, [p], r); return 0; }
    if (o !== p) { if (sailing(o, b) && a.n < 400) { face(p, o.x, o.y); return 0; } if (!rower(p)) { letGo(b, p); return 1; } letGo(b, o); return 0; }          // somebody else has the paddle, and is on the way; or has thought better of it
    if (far && a.n === 1) G.folk().forEach(function (q) { if (q.shore && !q.boat && k.length < KIND[b.k].n && k.indexOf(q) < 0 && over(q) === far && G.dist(p.x, p.y, q.x, q.y) < 45) { hold(b, q); k.push(q); } });          // whoever stands on this side and waits for a boat comes along, as long as there is a seat
    if (far && a.n % 50 === 6) k.forEach(function (c) { if (c !== p && !sailing(c, b)) call(p, c, b, a.n > 50); });
    late = k.filter(function (c) { return c !== p && !ready(c, b) && (far || sailing(c, b)); })[0]; if (late && a.n < (far ? 330 : 90)) { if (a.n === 20) say(p, 'ui_talk', 24, late.name + '.'); face(p, late.x, late.y); return 0; }
    goal = next && next[0] === 'go' ? { x: next[1], y: next[2], w: next[3] || 1, h: next[4] || 1, near: next[5] || 0 } : { x: s[2], y: s[3], w: 1, h: 1, near: 0 }; r = across(p, b, q, goal, 1e9);
    if (r) { w = G.path(Math.floor(p.x), Math.floor(p.y), goal); if (w && water().cost(p.x, p.y, w) * 0.85 - 2 <= r.cost) r = null; } if (!r) { letGo(b, p); a.boat = undefined; return 1; }          // there is a bridge by now, or no way at all
    setOff(b, p, k.filter(function (c) { return c === p || ready(c, b); }).slice(0, KIND[b.k].n), r); return 0;
  };
  /* For the fun of it: out on the water, as far as one likes, and back to where one got in. js/49-goals.js */
  function round(p, b, q) {
    var i, x, y, r, far = null, w; for (i = 0; i < 7; i++) { x = Math.floor(G.wrapX(q[0] + G.range(-26, 27))); y = Math.floor(q[1] + G.range(-20, 21)); if (!G.canStand(x, y)) continue; r = water().path(q[0], q[1], { x: x, y: y }, { v: KIND[b.k].v, out: 3 }); if (r && (!far || r.way.length > far.length) && r.way.length < 110) far = r.way; }
    if (!far || far.length < 12) return null; for (w = far.slice(), i = far.length - 4; i >= 0; i -= 2) w.push(far[i], far[i + 1]); return { way: w, land: [Math.floor(p.x), Math.floor(p.y)] };
  }
  /* "We are going." Whoever came along comes home along as well, and at the second call whatever they are doing. */
  function call(p, q, b, again) {
    var c; if (q.boat || (!again && q.act && q.act.busy)) return; G.release(q); c = q.carry; q.pose = 'stand'; say(p, 'ui_talk', 24, q.name + ', we are going.');
    q.act = act(c ? 'deliver' : 'home', 'Going home with ' + p.name, c ? [G.acts.toPile(), ['do', 'drop']] : [go(town().camp.x, town().camp.y, 5)], { boat: b.id }); q.act.steps.unshift(toBoat(b), ['row', b.id, lies(b)[0], lies(b)[1]]);
  }
  function setOff(b, p, crew, r) {
    var x = b.lies ? b.lies[0] + 0.5 : b.x + b.w / 2, y = b.lies ? b.lies[1] + 0.5 : b.y + b.h / 2; b.used = G.S.tick; b.ride = { by: p.id, who: crew.map(function (q) { return [q.id, q.x, q.y]; }), way: r.way, i: 0, x: x, y: y, px: x, py: y, dir: p.dir, inn: 0, out: 0, land: r.land };
    b.keep = b.ride.who.map(function (q) { return q[0]; }).concat((b.keep || NONE).filter(function (id) { return !crew.some(function (q) { return q.id === id; }) && over(person(id) || p) !== over(p); })); crew.forEach(function (q) { q.boat = b.id; q.in = null; q.pose = 'sit'; q.tool = null; });
    if (lived() && G.chance(0.1)) say(p, b.k === 'raft' ? 'log' : b.k, 30, G.pick(SAID.off));
  }

  /* ================================================================ on the water */
  function crewOf(b) { var l = b.ride.who, out = [], i, p; for (i = 0; i < l.length; i++) { p = person(l[i][0]); if (p && p.boat === b.id && !p.at && p.town === town().id) out.push(p); } return out; }
  /* What somebody does who sits in a boat: nothing, or row. The one who rows takes all the others along. js/40-mind.js calls this instead of everything else. */
  A.sit = function (p) {
    var b = boat(p.boat), r = b && b.ride, q; G.feel(p); if (p.say && G.S.tick > p.say.until) p.say = null; if (!r) { p.px = p.x; p.py = p.y; ashore(p); return; }
    if (r.by !== p.id) { q = person(r.by); if (q && q.boat === b.id && !q.at && q.town === p.town) return; if (!rower(p) && crewOf(b).some(rower)) return; r.by = p.id; }          // whoever had the paddle is not there anymore
    row(b, p);
  };
  function row(b, p) {
    var r = b.ride, n = r.way.length, v, dx, dy, d, x, y; r.px = r.x; r.py = r.y;
    if (r.inn < INN) { if (++r.inn === INN) G.fx('splash', r.x, r.y + 0.4); }
    else if (r.i < n) for (v = Math.min(0.8, STEP * KIND[b.k].v * (1 + 0.028 * G.level('travel'))) * (rower(p) ? 1 : 0.6) * (p.need.food < 15 || p.need.rest < 12 ? 0.8 : 1); v > 0 && r.i < n;) {
      x = r.way[r.i] + 0.5; y = r.way[r.i + 1] + 0.5; dx = G.dx(r.x, x); dy = y - r.y; d = Math.sqrt(dx * dx + dy * dy); if (d > 0.05) r.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
      if (d <= v) { r.x = x; r.y = y; v -= d; r.i += 2; G.reveal(r.way[r.i - 2], r.way[r.i - 1], 7); } else { r.x = G.wrapX(r.x + dx / d * v); r.y += dy / d * v; v = 0; }
    } else if (++r.out > OUT) { land(b); return; }
    seats(b, crewOf(b));
  }
  /* Where everybody is: stepping in, sitting one behind the other, stepping out. */
  function seats(b, l) {
    var r = b.ride, n = l.length, i, p, x, y, f, w; for (i = 0; i < n; i++) {
      p = l[i]; x = r.x + (i - (n - 1) / 2) * 0.55; y = r.y; p.pose = 'sit';
      if (r.inn < INN) { w = r.who.filter(function (q) { return q[0] === p.id; })[0]; f = Math.max(0, r.inn - 3) / (INN - 3); x = w[1] + G.dx(w[1], x) * f; y = w[2] + (y - w[2]) * f; if (f > 0.1 && f < 0.9) p.pose = 'walk'; else if (f <= 0.1) p.pose = 'stand'; } else if (r.out) { f = r.out / OUT; x += G.dx(x, r.land[0] + 0.5) * f; y += (r.land[1] + 0.5 - y) * f; p.pose = 'walk'; }
      p.px = p.x; p.py = p.y; p.x = G.wrapX(x); p.y = y; if (r.inn >= INN) p.dir = r.dir;
    }
  }
  function land(b) {
    var S = G.S, t = town(), r = b.ride, n = r.way.length, l = crewOf(b), home = !over({ x: r.land[0], y: r.land[1] }), ids = l.map(function (p) { return p.id; }), others = (b.keep || NONE).filter(function (id) { return ids.indexOf(id) < 0; }), p = l[0];
    b.ride = undefined; b.used = S.tick; b.lies = b.w && r.way[n - 2] >= b.x && r.way[n - 2] < b.x + b.w && r.way[n - 1] >= b.y && r.way[n - 1] < b.y + b.h ? undefined : [r.way[n - 2], r.way[n - 1]]; if (!home) others = ids.concat(others); b.keep = others.length ? others : undefined;
    l.forEach(function (q, i) { var a = q.act, s = a && a.steps[a.i]; q.boat = undefined; q.pose = 'stand'; put(q, r.land[0], r.land[1], i); if (s && s[0] === 'row') { a.i++; a.n = 0; } if (home && a) a.boat = undefined; if (home) q.shore = undefined; });
    if (home || !p || t.crossed) return; t.crossed = S.tick; if (lived()) say(p, 'ui_star', 30, G.pick(SAID.there)); G.log('note', fill(G.pick(FIRST), p, { town: t.name.replace(/^The /, 'the '), names: G.list(l.map(function (q) { return q.name; })), have: l.length > 1 ? 'have' : 'has' }), { who: ids });
  }
  /* On dry land: the first where they stepped out, the others beside them. */
  function put(p, x, y, i) { var k, u, v; for (k = i ? 0 : 9; k < 8; k++) { u = x + [1, -1, 0, 0, 1, -1, 1, -1][(k + i) % 8]; v = y + [0, 0, 1, -1, 1, 1, -1, -1][(k + i) % 8]; if (G.canStand(u, v) && G.tileAt(u, v) !== G.T.SHALLOW) { x = u; y = v; break; } } p.px = p.x; p.py = p.y; p.x = G.wrapX(x + 0.5); p.y = y + 0.5; }
  /* The boat is gone from under them: to the nearest place where one can stand. */
  function ashore(p) { var x = Math.floor(p.x), y = Math.floor(p.y), r, i, j; p.boat = undefined; if (p.act && p.act.steps[p.act.i] && p.act.steps[p.act.i][0] === 'row') { G.release(p); p.pose = 'stand'; } for (r = 0; r < 14; r++) for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && G.canStand(x + i, y + j)) { put(p, x + i, y + j, 0); return; } home(p); }
  /* Nobody is in it anymore. It drifts to the bank it came from, or to the other one. */
  function drift(b) { var r = b.ride, n = r.way.length; b.ride = undefined; b.keep = undefined; b.lies = water().meets(r.way[n - 2], r.way[n - 1]) && !over({ x: r.land[0], y: r.land[1] }) ? [r.way[n - 2], r.way[n - 1]] : b.lies; }

  /* ================================================================ things on the other side
     Only when there is nothing left within a sensible distance, and somebody can go there now. */
  /* js/40-mind.js has looked for something, and node is the nearest on this side, or null. */
  A.far = function (p, item, skip, node) {
    var l, i, b, q, d, r, top, best = null; if (none() || (node && G.dist(p.x, p.y, node.x, node.y) < 28) || !fit(p) || over(p)) return null; top = node ? G.dist(p.x, p.y, node.x, node.y) * 1.25 * 0.8 : 74;
    for (l = fleet(), i = 0; i < l.length; i++) { b = l[i]; if (b.ride || away(b) || rough(b) || !(free(b, p) || (sailing(keepers(b)[0], b) && keepers(b).length < KIND[b.k].n))) continue; q = toBoat(b); if (!water().beside(p.x, p.y, q[1], q[2], q[3], q[4])) continue; d = G.dist(p.x, p.y, q[1], q[2]) * 1.15 + 5; if (d >= top) continue; q = lies(b); r = water().node(item, q[0], q[1], skip); if (r && d + r.d < top) { top = d + r.d; best = r.node; } }
    return best;
  };
  var left = { S: null, by: {} };                                            // it takes a look over the whole land, and some hours later it is still true
  /* Is there any of it over there at all? */
  A.any = function (item) {
    var S = G.S, k, l, i, q; if (none()) return false; if (left.S !== S) left = { S: S, by: {} }; k = town().id + item; q = left.by[k]; if (q && S.tick - q[0] < 200) return q[1]; for (l = fleet(), i = 0; i < l.length; i++) { q = lies(l[i]); if (!(l[i].hurt || l[i].doomed) && water().node(item, q[0], q[1], null, true)) break; }
    left.by[k] = [S.tick, i < l.length]; return i < l.length;
  };
  /* Everything on this side has been looked at: the edge of what is known on the other one, or null. */
  A.edge = function (p) { var l, i, q; if (none() || !fit(p) || over(p)) return null; for (l = fleet(), i = 0; i < l.length; i++) { if (!free(l[i], p) || rough(l[i])) continue; q = toBoat(l[i]); if (!water().beside(p.x, p.y, q[1], q[2], q[3], q[4]) || G.dist(p.x, p.y, q[1], q[2]) > 60) continue; q = lies(l[i]); if ((q = water().edge(q[0], q[1])) && G.dist(q.x, q.y, p.x, p.y) < 90) return q; } return null; };
  A.left = function () { var S = G.S, t = town().id, l, i, q; if (none()) return false; if (left.S !== S) left = { S: S, by: {} }; q = left.by[t]; if (q && S.tick - q[0] < 120) return q[1]; for (l = fleet(), i = 0; i < l.length; i++) { q = lies(l[i]); if (water().edge(q[0], q[1], true)) break; } left.by[t] = [S.tick, i < l.length]; return i < l.length; };
  /* Those two cannot talk to each other: there is a river between them. */
  A.apart = function (p, q) { return !none() && over(p) !== over(q); };
  /* Next to somebody, and on the same bank as they are: where a river is narrow, two steps away from them can be the wrong side of it. */
  function nextTo(q) {
    var x = Math.floor(q.x), y = Math.floor(q.y), z = over(q), i, l = [[1, 0], [-1, 0], [0, 1], [0, -1]]; for (i = 0; i < 4; i++) if (G.canStand(x + l[i][0], y + l[i][1]) && G.across(x + l[i][0], y + l[i][1]) === z) return go(x + l[i][0], y + l[i][1]); return go(x, y);
  }
  /* Somebody wants to walk up to somebody, and there is water in between. Whoever is far from home goes home for that, and whoever is needed over there goes there. */
  A.cross = function (p, a, q) { if (none() || a.rows || q.boat || !(over(p) || a.type === 'care' || a.type === 'heal') || over(p) === over(q)) return false; a.steps.splice(a.i, 0, nextTo(q)); a.n = 0; return true; };

  /* ================================================================ on the other side, and no boat */
  function able(q) { var a = G.age(q); return a >= 15 && a < 70 && !q.sick && !(q.preg && q.preg.due - G.cal() < DAY * 60) && !q.guest && !q.leaving && !q.at && !q.boat && !q.armed && !q.ride && !q.shore && !q.seek && !(q.lost && q.lost.why) && !(q.act && q.act.busy); }
  function kin(p, q) { return p.mate === q.id || p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id; }
  function coming(p) { var q = p.shore && person(p.shore.by); return q && !q.at && q.town === p.town && q.act && q.act.ferry === p.id ? q : null; }
  function feed(n) { if (n.food < 12) n.food = 12; if (n.water < 14) n.water = 14; if (n.warm < 18) n.warm = 18; if (n.rest < 8) n.rest = 8; }          // mussels, a brook, a heap of leaves: nobody dies of having to wait
  /* Called for a town whose turn it is, a few times in an hour. */
  A.tick = function (t) {
    var S = G.S, l, i, p, b, wait = null; if (none()) { if (!t.crossed && !waited()) return; } else for (l = fleet(), i = 0; i < l.length; i++) if (l[i].ride && !crewOf(l[i]).length) drift(l[i]);
    for (l = G.folk(), i = 0; i < l.length; i++) {
      p = l[i]; if (p.boat) { b = boat(p.boat); if (!b || !b.ride) ashore(p); continue; } if (p.in || !over(p)) { if (p.shore) p.shore = undefined; continue; }
      if (!lived()) { if (!ownBoat(p)) home(p); continue; } if (ownBoat(p)) { p.shore = undefined; continue; } if (!p.shore) p.shore = { since: S.tick }; feed(p.need); if (!coming(p)) (wait = wait || []).push(p);
    }
    if (wait) wait.forEach(function (p) { if (S.tick - p.shore.since > 1.6 * DAY) swim(p); else help(p, t); });
  };
  /* Is there a boat on their side that they can take home? */
  function ownBoat(p) { return fleet().some(function (b) { var q = toBoat(b); return (free(b, p) || (b.ride && b.keep && b.keep.indexOf(p.id) >= 0)) && !b.ride && (rower(p) || keepers(b).some(rower)) && water().beside(p.x, p.y, q[1], q[2], q[3], q[4]); }); }
  function help(p, t) {
    var S = G.S, l = fleet(), waited = S.tick - p.shore.since, best = null, bs = -1e9, night = G.date().t > C.NIGHT || G.date().t < 20, z = over(p), beside = l.filter(function (b) { var q = toBoat(b); return !b.ride && !away(b) && keepers(b).length < KIND[b.k].n && keepers(b).some(rower) && water().beside(p.x, p.y, q[1], q[2], q[3], q[4]); })[0];
    if (beside) { hold(beside, p); p.shore = undefined; return; }            // somebody else is over there as well, and there is room
    if (waited > (night ? 45 : 4)) l.forEach(function (b) {
      var r = toBoat(b), at = lies(b); if (b.ride || away(b) || keepers(b).length || !water().meets(at[0], at[1], z) || !water().meets(at[0], at[1])) return;
      G.folk().forEach(function (q) { var s; if (q === p || !able(q) || over(q) || !water().beside(q.x, q.y, r[1], r[2], r[3], r[4])) return; s = (kin(p, q) ? 14 : 0) + (p.bond[q.id] || 0) * 0.12 + q.trait.kind * 8 - G.dist(q.x, q.y, r[1], r[2]) * 0.4 - (q.pose === 'sleep' ? 24 : 0) - (q.carry ? 6 : 0) + KIND[b.k].v * 4; if (s > bs) { bs = s; best = [q, b]; } });
    });
    if (best) { fetch(best[0], p, best[1]); return; }
    if (waited < 50) return; if (!water().launch(p.x, p.y)) { swim(p); return; } if (rower(p) && !p.sick) { p.shore.raft = 1; return; }          // no dry spot to put a raft into the water from: a shoal in the middle of a lake
    best = G.folk().filter(function (q) { return able(q) && !over(q); }).sort(function (a, b) { return (kin(p, b) ? 20 : 0) + (p.bond[b.id] || 0) * 0.2 - (kin(p, a) ? 20 : 0) - (p.bond[a.id] || 0) * 0.2; })[0]; best = best && best.act && best.act.type !== 'raft' && !G.folk().some(function (q) { return q.act && q.act.type === 'raft'; }) && raft(best, 'Building a raft, to fetch ' + p.name) || null;          // a child cannot help itself
  }
  function fetch(q, p, b) {
    G.release(q); q.pose = 'stand'; hold(b, q); p.shore.by = q.id; q.act = act('ferry', 'Going over for ' + p.name, [nextTo(p), ['ferry', 'meet', p.id]], { busy: true, ferry: p.id, boat: b.id });
    if (!p.shore.told) { p.shore.told = 1; G.log('note', fill(G.pick(FETCHED), p, { q: q.name }), { who: [p.id, q.id] }); }
  }
  /* Two logs, side by side. Either they are over there, or they lie about at the water. */
  function raft(p, label) {
    var w = water().launch(p.x, p.y), n, steps = []; if (!w) return null; n = G.nearestNode('log', p.x, p.y, {}); if (n && G.dist(n.x, n.y, p.x, p.y) < 34) steps.push(['go', n.x, n.y, 1, 1, 1], ['craft', 44, 'stick'], ['ferry', 'logs', n.id]); else steps.push(['craft', 30, null], ['ferry', 'logs', 0]);
    G.release(p); p.pose = 'stand'; n = p.carry || undefined; p.carry = null; return (p.act = act('raft', label || 'Building a raft', steps.concat([go(w.x, w.y), ['craft', 66, 'cord'], ['ferry', 'raft', w.wx, w.wy]]), { busy: true, skill: 'build', kept: n }));          // kept: what they had in their arms before
  }
  /* ---- the moments of it: js/40-mind.js calls this for the steps ['ferry', what, ...]. 1 done, 0 goes on, -1 gives up ---- */
  A.ferry = function (p, a, s) {
    var S = G.S, t = town(), q, n, b; a.n++;
    if (s[1] === 'meet') {
      q = person(s[2]); if (!q || q.at || q.town !== p.town || q.boat || !over(q)) { a.steps.push(go(t.camp.x, t.camp.y, 5)); return 1; }          // home already, one way or another
      if (over(p) !== over(q) || G.dist(p.x, p.y, q.x, q.y) > 2.8) { if ((a.after = (a.after || 0) + 1) > 6) return -1; a.steps.splice(a.i, 0, nextTo(q)); a.n = 0; return 0; }
      p.pose = 'talk'; face(p, q.x, q.y); face(q, p.x, p.y); if (a.n === 2) { say(q, 'ui_heart', 26, G.pick(SAID.come)); G.bond(p, q, 6); q.need.company = Math.min(100, q.need.company + 20); } if (a.n < 24) return 0;
      b = boat(a.boat); if (!b) return -1; G.release(q); hold(b, p); hold(b, q); q.shore = undefined; q.pose = 'stand'; q.act = act('home', 'Going home with ' + p.name, [toBoat(b), ['row', b.id, lies(b)[0], lies(b)[1]], go(t.camp.x, t.camp.y, 5)], { boat: b.id, busy: true });
      a.label = 'Bringing ' + q.name + ' home'; a.ferry = undefined; a.steps.push(go(t.camp.x, t.camp.y, 5)); return 1;
    }
    if (s[1] === 'logs') { n = s[2] && G.nodeById(s[2]); if (n && n.have.log >= 1) G.takeFrom(n, 'log', Math.min(2, Math.floor(n.have.log))); p.carry = { id: 'log', n: 2 }; return 1; }
    if (s[1] === 'raft') {
      p.carry = a.kept || null; if (!t.rafts) t.rafts = []; b = { id: G.id(), k: 'raft', lies: [s[2], s[3]], keep: [p.id], ride: undefined, by: p.id, made: S.tick, used: S.tick }; t.rafts.push(b); G.fx('splash', s[2] + 0.5, s[3] + 0.5); if (p.shore) { p.shore = undefined; G.log('note', fill(G.pick(RAFTED), p), { who: [p.id] }); a.steps.push(go(t.camp.x, t.camp.y, 5)); a.boat = b.id; a.label = 'Going home on two logs'; }
      else { b.keep = undefined; q = G.folk().filter(function (c) { return waits(c) && !coming(c); })[0]; if (q) fetch(p, q, b); } return 1;          // built at home, for somebody who cannot do it
    }
    return 1;
  };
  /* A raft carries two. Is there somebody on this side who is building one, and nobody else who waits for the second seat? */
  function seat(p) {
    var z = over(p), n = 0; G.folk().forEach(function (q) { if (over(q) === z && G.dist(p.x, p.y, q.x, q.y) < 45) { if (q.act && q.act.type === 'raft') n++; else if (q.shore) n--; } }); return n >= 0;
  }
  /* What they do until then: drink, eat what grows there, sleep under a tree, stand at the water and call. */
  A.stay = function (p) {
    if (!lived() || !over(p)) return null; var n = p.need, t = G.date().t, q = null, w, c; if (p.carry && !p.carry.parts && n.food < 40 && G.item(p.carry.id) && G.item(p.carry.id).food) { n.food = Math.min(100, n.food + 24); p.carry = null; }
    if (n.water < 40 && (q = G.acts.drink(p))) return q; if (n.food < 40) { ['berry', 'fruit', 'nut', 'mushroom'].some(function (id) { var o = G.nearestNode(id, p.x, p.y, {}); if (o && G.dist(p.x, p.y, o.x, o.y) < 24) { q = [o, id]; return true; } return false; }); if (q) return act('eat', 'Eating what there is over here', [['go', q[0].x, q[0].y, 1, 1, 1], ['pose', 'eat', 24], ['do', 'graze', q[0].id, q[1]]]); }
    c = coming(p); if (p.shore.raft && !c && !seat(p) && (q = raft(p))) return q; if ((t > C.NIGHT + 6 || t < 22) && !c) { q = G.nearestNode('leaf', p.x, p.y, {}); return act('sleep', 'Going to sleep on the other side of the water', (q && G.dist(p.x, p.y, q.x, q.y) < 14 ? [['go', q.x, q.y, 1, 1, 1]] : []).concat([['sleep']])); }
    w = water().launch(p.x, p.y); return act('shore', 'Waiting at the water', (w && G.dist(p.x, p.y, w.x, w.y) > 1.5 ? [go(w.x, w.y)] : []).concat([['ferry', 'call', w ? w.wx : 0, w ? w.wy : 0]]));
  };
  var ferry = A.ferry;
  A.ferry = function (p, a, s) {
    if (s[1] !== 'call') return ferry(p, a, s); a.n++; p.tool = null; p.pose = a.n % 90 < 30 ? 'talk' : 'stand'; if (s[2]) face(p, s[2], s[3]); if (a.n % 90 === 2) say(p, 'ui_talk', 28, coming(p) ? '' : G.pick(SAID.call)); return a.n > 130 || !over(p) ? 1 : 0;
  };
  /* Nothing has helped for more than a day and a half. */
  function swim(p) { home(p); G.log('note', fill(SWAM, p), { who: [p.id] }); }
  function home(p) { var c = town().camp, s = G.acts.spot(c.x, c.y, 5) || c; G.release(p); p.boat = undefined; p.shore = undefined; p.pose = 'stand'; p.x = p.px = s.x + 0.5; p.y = p.py = s.y + 0.5; }

  /* ================================================================ in the small hours */
  G.on('day', function () {
    var S = G.S, back = G.hereTown(); S.towns.forEach(function (t) {
      if (!G.owns(t)) return; G.enterTown(t); if (none()) return; A.tick(t);
      fleet().forEach(function (b) { if (b.ride || keepers(b).length) return; if (b.k !== 'raft') { b.lies = undefined; b.keep = undefined; return; } if (S.tick - b.used < 2.2 * DAY && lived() && !over2(b)) return; t.rafts = t.rafts.filter(function (q) { return q !== b; }); if (!over2(b)) G.addStock('log', 1); });          // brought back to where it belongs; and a raft is firewood after a while
      if (t.rafts && !t.rafts.length) t.rafts = undefined; if (G.lookAgain && A.left()) G.lookAgain();
    }); if (back) G.enterTown(back);
  });
  /* Does it lie at the other bank? */
  function over2(b) { var c = town().camp; return !!b.lies && !water().beside(c.x, c.y, b.lies[0], b.lies[1], 1, 1); }
  G.on('loaded', function () { var S = G.S; if (!S || !S.people) return; S.people.forEach(function (p) { if (p.boat && p.at) p.boat = undefined; }); });

  /* ================================================================ a boat for a town with two halves
     js/50-sim.js asks when it thinks about what to build: a town that a river cuts in two, or that has to walk around a lake for everything, wants a boat as soon as it knows how to build one. */
  A.plan = function (t, can) {
    var k, far; if (!none() || G.S.projects.some(function (q) { return KIND[q.what]; }) || !(can('sailboat') || can('canoe'))) return null; far = water().landAcross() >= 300; if (!far && water().landAround() < 500) return null;
    k = ['sailboat', 'canoe'].filter(function (id) { return can(id) && G.handy(id); })[0] || null; return k && { k: k, why: G.pick(far ? WHY : ROUND) };
  };
  /* Nobody takes apart a boat that somebody has gone away with, and not the last one there is. */
  A.keeps = function (b) { return !!KIND[b.k] && (A.out(b) || (fleet().length < 2 && water().landAcross() > 0)); };

  /* ================================================================ words */
  var SAID = {
    off: ['It floats. More I do not ask of it.', 'Do not stand up.'], there: ['It looks different from over here.'], come: ['I was told there would be a boat.', 'You took your time.'], call: ['Hello? The boat is on your side.', 'I can see the smoke from here.']
  };
  var FIRST = ['{names} came over the water, the first ever from {town}. There is another side, and it has trees on it.', 'All these years there has been another side to the water. {names} {have} been there now, as the first of {town}, and it is dry.'];
  var FETCHED = ['{p} was on the other side of the water, and the boat was not. {q} is going over.', 'Somebody is standing on the wrong bank and waving. It is {p}. {q} has gone to get {him}.'];
  var RAFTED = ['{p} was on the other side without a boat, tied two logs together, and came home standing up.', 'Nobody came, so {p} built {his} own way home out of two logs.'], SWAM = '{p} was on the other side for longer than anybody likes, and swam home in the end. {He} says that it was not cold.';
  var WHY = ['The river has another side, and nobody has ever been there.', 'Half of what one can see is on the wrong side of the water.'], ROUND = ['It is half a day around the water, and a quarter of an hour across.', 'Everybody is tired of walking around the lake.'];
  /* What the card says while somebody is on the way with a boat, or '': js/50-sim.js. */
  A.words = function (p) {
    var a = p.act, b, r, q, s, n; if (p.at) return '';
    if (p.boat) {
      if (a && a.steps[a.i] && a.steps[a.i][2] === 'round') return ''; b = boat(p.boat); r = b && b.ride; if (!r) return ''; q = r.by === p.id ? null : person(r.by); if (r.inn < INN) return 'Getting into ' + the(b); if (r.out) return 'Getting out, one foot after the other';
      s = r.who.filter(function (w) { return w[0] !== p.id; }).map(function (w) { return person(w[0]); }).filter(Boolean); return q ? 'In ' + the(b) + ' with ' + q.name : (b.k === 'raft' ? 'Going across on two logs' : b.k === 'sailboat' ? 'Sailing across' : 'Rowing across') + (s.length ? ' with ' + G.list(s.map(function (o) { return o.name; })) : '');
    }
    s = a && a.steps[a.i]; n = a && a.steps[a.i + 1]; if (s && s[0] === 'go' && n && n[0] === 'row') return over(p) ? 'Walking back to the boat' : 'Walking to the boat';
    if (s && s[0] === 'row') { b = boat(s[1]); q = b && (b.ride ? person(b.ride.by) : keepers(b).filter(function (o) { return o !== p && sailing(o, b) && !ready(o, b); })[0]); return q ? 'Waiting at the water for ' + q.name : 'Getting into ' + (b ? the(b) : 'the boat'); }
    if (p.shore) { q = coming(p); return q ? 'On the other side of the water. ' + q.name + ' is on the way' : a && a.type === 'raft' ? 'Tying two logs together' : p.pose === 'sleep' ? 'Asleep on the other side of the water' : a && a.type === 'shore' ? 'On the wrong side of the water, without a boat' : ''; } return '';
  };
  /* And what the card of a boat says: who has it, and where it lies. '' for everything that is not a boat. */
  A.of = function (b) {
    var l, n, t; if (!KIND[b.k] || !b.w) return ''; t = G.S.trips && G.S.trips.filter(function (t) { return t.ship === b.id && t.st !== 'gather'; })[0]; l = t ? t.crew.map(person).filter(Boolean) : b.ride ? crewOf(b) : keepers(b); n = G.list(l.map(function (p) { return p.name; }));
    if (t) return n + (l.length > 1 ? ' are' : ' is') + ' on a journey with it.'; if (b.ride) return n + (l.length > 1 ? ' are' : ' is') + ' out on the water in it.'; if (l.length && l.some(over)) return 'It lies on the other side of the water, and waits for ' + n + '.';
    return l.length ? n + (l.length > 1 ? ' are' : ' is') + ' about to go out in it.' : b.lies ? 'It lies where somebody has got out. In the morning it will be back where it belongs.' : '';
  };
  function the(b) { return b.k === 'raft' ? 'the raft' : b.k === 'canoe' ? 'the canoe' : 'the boat'; }
  Object.assign(A, { kind: KIND, fleet: fleet, boat: boat, lies: lies, over: over, keepers: keepers, free: free, fastest: fastest, near: near, fit: fit, coming: coming, help: help, raft: raft, away: away, said: [SAID, FIRST, FETCHED, RAFTED, SWAM, WHY, ROUND], fill: fill, INN: INN, OUT: OUT });          // for js/77-boats-view.js and for tests
})();
