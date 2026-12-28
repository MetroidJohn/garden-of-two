/* Garden of Two — met on the way. Whoever sets out to fight somebody is on the road for a day or three, and a road belongs to everybody. A trader sees them, a child on a tower, a rider who was sent out to look,
   somebody who lives in the other town and counts what they take down from the wall. If the news is faster than their feet, those they are marching on can do something with it: wait behind the wall, go out and meet
   them where the ground is good, or send somebody who can talk. Friends may come to the same place, a town may not want them on its land, and whoever carries home what is not theirs can be met as well.
   Where nobody brings the news in time, nobody is met.

   js/49-war.js knows why there is a war, who goes and what it costs, js/49-warpath.js how they take their weapons and come in over the edge of the land, js/48-voyage.js how they walk. The words are in
   js/46-talk-meeting.js, the pictures in js/77-meeting-view.js. As long as days are lived one after the other all of this happens on the road, hour by hour. While years fly by it is decided in one go, by the same
   people with the same numbers.

   Saved, all plain data:
     S.battles    [{id, name, war: its id, what: the name of the war, a: the town that marches, b: the town it marches on, by: the town that has come to meet them, towns: [ids] all who have, x, y: place on the planet, place: {k, v: how good, near: town id},
                    way: 'there' | 'home', chose: 'd' if those who came out were there first, talk: they came with empty hands, bars: it is about their land, st: 'seen' | 'words' | 'night' | 'blows' | 'over', since,
                    next: tick of the next step, round, how: one of W.how in the words, won: 'a' | 'd' | null, over: tick, text, story: [{t, text}], left, gave: {item: n}, down: [ids],
                    sides: {a, d: {n, trips: [ids], ids: [people], names, dead, hurt, held: [names], drop: {item: n}}}, hp: {person: strength}, arms: {person: {w, s, h, p}}}]
     trip.heard   {town id: {at: tick when they know of it there, how: 'eye' | 'tower' | 'watch' | 'town' | 'scout' | 'post' | 'wire' | 'kin', by: name, from: town id, n: how many it was said to be, did}}     trip.eyes  who has looked already
     trip.word    {k: 'meet', war, trip: whom they go to meet, side: for whom, bars, home: on their way home, done}, {k: 'parley', ...} with empty hands, {k: 'scout', war, foe}, {k: 'warn', trip}
     trip.spot    {k, v, x, y} where they mean to wait     trip.due  tick when the others should be there     trip.battle  the one they are in, trip.was the last one     trip.warn  {trip, to: town id}: running there with the news
     trip.hurt, trip.caught  [person ids]     trip.turned  why they go home without having been there     trip.hold  tick until which they stand     trip.run  tick until which they run     trip.calls  [{town, at, spot}] friends who are sent for
     town.tactic  {k: 'road' | 'pass' | 'wall' | 'home', by: person id, name, until}: what somebody there was told in a dream */
(function () {
  'use strict';
  var C = G.C, P = G.P, T = G.T, DAY = C.DAY, K = G.politics, W = G.MET, V = G._voyage, NONE = [];
  var ARMS = ['musket', 'sword', 'bow', 'stone_spear', 'wooden_spear'];
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function trip(id) { return id ? G.byId(G.S.trips || NONE, id) : null; }
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  function low(t) { return String(t.name).replace(/^The /, 'the '); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); if (back) G.enterTown(back); return r; }
  function slow() { return (G.S.flow || 1) <= 2; }
  function all() { return G.S.battles || NONE; }
  function battle(id) { return id ? G.byId(all(), id) : null; }
  function warTie(id) { var l = G.warsNow(), i; for (i = 0; i < l.length; i++) if (l[i].war.id === id) return l[i]; return null; }
  function tieOf(a, b) { return a && b && a !== b ? (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)] || null : null; }
  function campOf(t) { return { x: P.wrap((t.cx || 0) * P.CW + t.camp.x + 0.5), y: (t.cy || 0) * P.CH + t.camp.y + 0.5 }; }
  function gap(a, b) { return P.dist(a.x, a.y, b.x, b.y); }
  function knows(t, id) { return !!G.knows(t, id); }
  function clamp(v, a, b) { return G.clamp(v, a, b); }
  function ids(l) { return l.map(function (p) { return p.id; }); }
  function names(l) { return K.war.namesOf(l); }
  function some(l) { return l.length > 5 ? G.list(l.slice(0, 4)) + ' and ' + K.count(l.length - 4) + ' more' : G.list(l); }
  function avg(l, fn) { return l.length ? l.reduce(function (n, p) { return n + fn(p); }, 0) / l.length : 0; }
  function pause(days, least) { return G.S.tick + Math.round(DAY * Math.max(least, days / (G.tripDays ? G.tripDays() : 1))); }          // as in js/49-war.js: so many days of the calendar, and a moment at least
  function fill(s, o) { return K.fill(s, o).replace(/ +/g, ' ').replace(/([.?] )([a-z])/g, function (m, x, y) { return x + y.toUpperCase(); }).trim(); }
  /* One of several ways to say something, and not the same one as the last time. */
  function one(key, l) { var S = G.S, m = S.saidLast || (S.saidLast = {}), i = Math.floor(G.rnd() * l.length); key = 'm_' + key; if (l.length > 1 && m[key] === i) i = (i + 1) % l.length; m[key] = i; return l[i]; }
  function tell(kind, text, who, big) { text = G.cap(text); G.log(kind, text, { who: who || [], big: !!big }); return text; }
  function emit(what, o) { G.emit('field', Object.assign({ what: what }, o)); }
  function main(t) { return t.why === 'war' && !!t.word && t.word.k === 'war' && !t.word.side && !t.word.hurt; }          // the band a war sends out, and not those who come along
  function coming(t) { return t.st === 'out' ? !t.wait : t.st === 'gather'; }          // not there yet, and perhaps not even gone
  function armsOf(l, t) { return l[0] && l[0].armed ? K.war.plural(l[0].armed.w) : t ? K.war.armsWord(t) : K.war.plural('stick'); }          // t: where they are still taking it from the wall
  function where(k) { var p = W.place[k]; return { at: p.at, At: G.cap(p.at), to: p.to, the: p.the, say: p.say }; }

  /* ================================================================ whose side somebody is on */
  function bound(c, b) { return !!((G.sameSide && G.sameSide(c, b)) || K.has(tieOf(c, b), 'help') || (G.termFor && G.termFor('stand', c, b))); }
  function warmth(a, b) { var q = tieOf(a, b); return !q ? 42 : q.closed || q.war ? Math.min(q.warmth, 25) : q.warmth; }
  /* 1: they would rather help b. -1: rather a. 0: they stay out of it. */
  function leans(c, b, a) {
    var x, y; if (c === b) return 1; if (c === a) return -1; x = bound(c, b); y = bound(c, a); if (x !== y) return x ? 1 : -1; if (x) return 0;
    x = warmth(c, b); y = warmth(c, a); return x > 47 && x > y + 5 ? 1 : 0;
  }
  /* A town that does not want anybody with weapons on its land: its gate is shut, or it has no good word for those who march. */
  function refuses(c, a) { var q = tieOf(c, a); return !bound(c, a) && !!(G.law('shut', c) || (c.gate && c.gate.st === 'shut') || (q && (q.closed || q.row || q.warmth < 30))); }

  /* ================================================================ the way ahead */
  /* Tiles in a tick, by day: on foot, on horseback, or at sea. */
  function speed(t, sea) {
    var v = V.pace({ sea: sea, k: t.k, home: t.home }) * P.WALK * (G.wayPace ? G.wayPace(t) : 1);
    return sea ? v : v * (G.tripRide ? G.tripRide(t) : 1) * (t.to && paved(t.home, t.to) ? PAVED : 1);
  }
  function paved(a, b) { return !!(G.pavedTo && G.pavedTo(a, b)); }
  function stride(c, foe) { return V.pace({ home: c.id }) * P.WALK * LIGHT * (foe && paved(c.id, foe) ? PAVED : 1); }          // foe: they go along the road that leads there
  /* Whoever has news to bring runs, and so does whoever has lost. Somebody who only carries a weapon and a loaf is a little faster than a band that has packed for a week, and nobody is fast with full arms. */
  var RUN = 1.45, FLEE = 1.35, LIGHT = 1.06, LOAD = 0.8, PAVED = 1.25, wayPace = G.wayPace;
  G.wayPace = function (t) {
    var v = wayPace ? wayPace(t) : 1, k = t.word && t.word.k, own = (k === 'meet' || k === 'parley') && !t.word.side && !t.word.bars && !t.sea; if (own && t.foe && paved(t.home, t.foe)) v *= PAVED;          // they have no town to go to, but it is the same road
    return v * (t.warn ? RUN : t.run && G.S.tick < t.run ? FLEE : t.why === 'war' && t.st === 'back' && booty(t) ? LOAD : k === 'meet' ? LIGHT : 1);
  };
  function booty(t) { var k; if (!t.fight || t.fight.won !== 'a') return false; for (k in t.cargo) if (t.cargo[k] >= 1) return true; for (k in t.load) return true; return false; }
  var UP = 7, DOWN = 353;                                                    // walkers sleep at night: js/48-voyage.js, move
  /* The tick at which somebody has walked for n ticks who sets out at this one. */
  function after(at, n) {
    for (var i = 0, h; i < 500; i++) { h = at % DAY; if (h < UP) { at += UP - h; h = UP; } if (h >= DOWN) { at += DAY - h + UP; h = UP; } if (n <= DOWN - h) return at + n; n -= DOWN - h; at += DOWN - h; }
    return at + n;
  }
  /* The rest of their way, step by step: [{x, y, n: tiles from here, at: the tick when they are there, k, i: behind which point of which leg, sea}], one every few tiles. */
  function track(t, step) {
    var out = [], n = 0, base = G.S.tick + (t.st === 'gather' && slow() ? Math.max(5, t.off ? 15 : 12 + ready() - G.S.tick + t.since) : 0), on = 0, k, l, p, i, j, m, d, dx, dy, x = t.x, y = t.y, v;
    for (k = t.leg; k < t.legs.length; k++) {
      l = t.legs[k]; p = l.pts; v = speed(t, l.sea) || 1; if (k > t.leg) { x = p[0]; y = p[1]; }
      for (i = k === t.leg ? t.i * 2 + 2 : 2; i < p.length; i += 2) {
        dx = P.dx(x, p[i]); dy = p[i + 1] - y; d = Math.sqrt(dx * dx + dy * dy); m = Math.max(1, Math.round(d / step));
        for (j = 1; j <= m; j++) { n += d / m; if (l.sea) base += d / m / v; else on += d / m / v; out.push({ x: P.wrap(x + dx * j / m), y: y + dy * j / m, n: n, at: l.sea ? base : after(base, on), k: k, i: i / 2 - 1, sea: !!l.sea }); }
        x = p[i]; y = p[i + 1];
      }
      if (!l.sea) { base = after(base, on); on = 0; }
    }
    return out;
  }
  function lengthOf(p) { for (var i = 2, n = 0; i < p.length; i += 2) n += P.dist(p[i - 2], p[i - 1], p[i], p[i + 1]); return n; }
  function legOf(p) { return { sea: false, pts: p, len: lengthOf(p) }; }
  function turned(p) { var out = [], i; for (i = p.length - 2; i >= 0; i -= 2) out.push(p[i], p[i + 1]); return out; }
  /* The first n tiles of a way. */
  function cut(p, n) {
    var out = [p[0], p[1]], i, d; for (i = 2; i < p.length; i += 2) { d = P.dist(p[i - 2], p[i - 1], p[i], p[i + 1]); if (d >= n) { if (d > 0) out.push(P.wrap(p[i - 2] + P.dx(p[i - 2], p[i]) * n / d), p[i - 1] + (p[i + 1] - p[i - 1]) * n / d); return out; } n -= d; out.push(p[i], p[i + 1]); } return out;
  }
  /* The way home from wherever they are: back over every point they have come by. */
  function wayBack(t) {
    var last = t.legs.length - 1, k = Math.min(t.leg, last), l = t.legs[k], n = l.pts.length / 2 - 1, i = t.leg > last ? n : Math.min(t.i, n), out = [Object.assign(legOf([P.wrap(t.x), t.y].concat(turned(l.pts.slice(0, (i + 1) * 2)))), { sea: l.sea })];
    for (k--; k >= 0; k--) out.push({ sea: t.legs[k].sea, len: t.legs[k].len, pts: turned(t.legs[k].pts) }); return out;
  }
  function goHome(t) { if (t.st !== 'back') { t.legs = wayBack(t); t.leg = 0; t.i = 0; t.st = 'back'; t.sea = !!t.legs[0].sea; } t.wait = false; t.camp = false; t.until = 0; }
  function putAt(t, p) { t.x = p.x; t.y = p.y; t.leg = p.k; t.i = p.i; t.sea = !!p.sea; }          // at a point of their own track

  /* ---- what lies along it ----
     Where a few can stop many, and how good each kind of place is. Whoever comes along the way has to get out of the water, out of the trees or up the slope, and there somebody is standing. */
  var GOOD = { pass: 1, bridge: 0.8, ford: 0.7, hill: 0.6, wood: 0.5, field: 0.05 };
  function wet(p) { return (p.kind === T.SHALLOW || p.kind === T.DEEP) && !P.sea(p.x, p.y); }
  function stony(p) { return p.kind === T.GRAVEL || p.kind === T.CLIFF; }
  function woody(p) { return !!p && (p.kind === T.WOODS || p.kind === T.JUNGLE); }
  function narrow(l, i) {                                                     // rock on both sides
    var a = l[i - 1], b = l[i + 1], dx = P.dx(a.x, b.x), dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, s, r, n = 0; if (G.passAt && G.passAt(l[i].x, l[i].y)) return true;
    for (s = -1; s < 2; s += 2) for (r = 4; r < 15; r += 5) if (P.tile(l[i].x - dy / d * r * s, l[i].y + dx / d * r * s) === T.CLIFF) { n++; break; } return n === 2;
  }
  function places(l, paved) {
    var out = [], i, p, a, b, k, last = -99; l.forEach(function (p) { p.kind = p.sea ? -1 : P.tile(p.x, p.y); });
    for (i = 2; i < l.length - 1; i++) {
      p = l[i]; a = l[i - 1]; b = l[i + 1]; if (p.sea || a.sea || b.sea || wet(p)) continue; k = null;
      if (wet(a)) k = paved ? 'bridge' : 'ford'; else if (woody(a) && woody(l[i - 2]) && !woody(p) && !woody(b)) k = 'wood'; else if (stony(p)) { k = narrow(l, i) ? 'pass' : !stony(a) ? 'hill' : null; if (k === 'pass' && out.length && out[out.length - 1].k === 'pass' && i - last < 5) k = null; }
      if (!k && i - last > 11) k = 'field'; if (k) { out.push({ i: i, k: k, v: GOOD[k] }); last = i; }
    }
    return out;
  }
  /* What it is like at a spot that nobody has chosen. */
  function lieAt(x, y) { var k = { kind: P.tile(x, y) }, i, n; for (i = 0; i < 4; i++) { n = P.tile(x + [5, -5, 0, 0][i], y + [0, 0, 5, -5][i]); if ((n === T.SHALLOW || n === T.DEEP) && !P.sea(x, y)) return 'ford'; } return woody(k) ? 'wood' : stony(k) ? 'hill' : 'field'; }
  /* How long it takes until somebody is on the road who is in a hurry: to the stores, waiting for the others, to the edge of the land. */
  function ready() { return 8 + 130 / (slow() ? G.steps() : 8); }
  /* The places along the track l where people of c can be before the others, the best one first. lag: ticks from now until they hear of it. */
  function options(t, c, lag, l) {
    var now = G.S.tick, end = l[l.length - 1], own = c.id === t.to && t.st !== 'back', at = campOf(c), v = stride(c, own ? t.home : 0), far = own ? 460 : Math.min(460, G.lands.reach(c) + 70), w = tacticOf(c), out = [], i;
    function look(i, k) {
      var p = l[i], d = own ? end.n - p.n : gap(at, p) * 1.2, there; if (p.sea || d > far || (own && d < 14)) return false; there = after(now + lag + ready(), d / v); if (there + 3 > p.at) return false;
      out.push({ k: k, v: GOOD[k], p: { x: p.x, y: p.y, k: p.k, i: p.i }, there: Math.round(there), at: Math.round(p.at), s: GOOD[k] - d / 1000 + (w && w.k === 'pass' && GOOD[k] >= 0.7 ? 0.6 : 0) }); return true;
    }
    places(l, !!t.to && paved(t.home, t.to)).forEach(function (q) { look(q.i, q.k); }); if (!out.length) for (i = 2; i < l.length - 1 && !look(i, 'field'); i++);          // or wherever they can still get to at all
    return out.sort(function (x, y) { return y.s - x.s; });
  }

  /* ================================================================ the news
     Somebody who has seen them turns around, or runs ahead. A town knows of it when that person is there, or the letter, or the wire. */
  var AIR = { fog: 0.35, blizzard: 0.25, snow: 0.6, storm: 0.5, rain: 0.75 }, WIRE = 0.42, KIN = 0.4;          // how far one sees; how likely it is that somebody with a wire notices them on sixty tiles of road, and that somebody at home does not keep it to themselves
  function hear(t, c, how, at, by, from) {
    var h = t.heard || (t.heard = {}), q = h[c.id]; if (q && (q.did || q.at <= at)) return;
    h[c.id] = { at: Math.round(at), how: how, by: by || null, n: Math.max(2, t.crew.length + G.pick([0, 0, 0, 1, -1])) }; if (from) h[c.id].from = from.id;
  }
  function first(t, k) { var e = t.eyes || (t.eyes = {}); if (e[k]) return false; e[k] = 1; return true; }
  function anybody(c) { var l = K.adults(c).filter(function (p) { return !p.sick && !p.leaving; }); return l.length ? G.pick(l) : null; }
  function tower(c) { return inTown(c, function () { return G.built('watchtower').length + G.built('tower_w').length + G.built('tower_s').length > 0; }); }
  /* How far from the camp somebody sees them, in tiles: from a tower, whoever is awake at night, or else those who are out in the fields and in the woods of their land. home: it is about the town they are marching on, and
     there everybody stays close to the houses now. */
  function sight(c, dark, home) { return tower(c) ? 235 : dark && G.law('watch', c) ? 130 : home ? 0 : clamp(G.lands.reach(c) * 0.62, 80, 160); }
  /* Every few steps of a band: who is looking. */
  function eyes(t) {
    var S = G.S, a = town(t.home), b = town(t.to), air = AIR[t.over] || 1, dark = G.darkness() > 0.6, fire = t.camp && t.fire !== 0, see = (dark ? (fire ? 26 : 5) : 18) * air, l = S.trips, i, q; if (!a || !b) return;
    if (t.st === 'out') for (i = 0; i < l.length; i++) {
      q = l[i]; if (q === t || q.warn || q.sea || !/^(trade|envoy|explore)$/.test(q.why) || !(q.st === 'out' || q.st === 'back' || (q.st === 'stay' && !q.to)) || (q.word && /^(parley|warn)$/.test(q.word.k))) continue;
      if (gap(t, q) <= see * (q.word && q.word.k === 'scout' ? 2.7 : 1) && first(t, 't' + q.id)) spotted(q, t, a, b);
    }
    S.towns.forEach(function (c) {
      var k = (t.st === 'back' ? 'b' : '') + c.id, d; if (c === a || (t.eyes && t.eyes[k]) || !G.owns(c)) return; d = gap(t, campOf(c)); if (d > 240 || d > sight(c, dark, c === b && t.st === 'out') * (dark ? (fire ? 0.8 : 0.3) : 1) * air) return;
      first(t, k); if (G.chance(0.9)) passing(c, t, a, b, dark);
    });
    /* From the telegraph on there is a wire along every road, and somebody beside it. */
    if (t.st !== 'out' || !knows(b, 'telegraph') || (t.heard && t.heard[b.id])) return; if (t.mark && P.dist(t.mark[0], t.mark[1], t.x, t.y) < 60) return; if (t.mark && G.chance(WIRE)) hear(t, b, 'wire', S.tick + 16); t.mark = [Math.round(t.x), Math.round(t.y)];
  }
  /* Somebody on a journey stands face to face with them. */
  function spotted(q, t, a, b) {
    var h = town(q.home), p = crewOf(q)[0], scout = q.word && q.word.k === 'scout', to, at; if (!h || !p || h === a || leans(h, b, a) < 0) return; to = q.home !== b.id && q.to === b.id && q.st === 'out' ? b : leans(h, b, a) > 0 ? h : null; if (!to) return;
    q.warn = { trip: t.id, to: to.id }; if (to !== h || q.st === 'back') return; at = q.to && town(q.to); goHome(q); q.title = names(crewOf(q)) + ', running home';
    if (at && !scout) tell('war', fill(one('sees', W.sees), { p: p.name, t: low(at), a: low(a), n: K.count(t.crew.length), arms: armsOf(crewOf(t)) }), q.crew); emit('seen', { trip: t, by: q, town: h });
  }
  /* They walk past a town, or toward the one with the tower. */
  function passing(c, t, a, b, dark) {
    var side = leans(c, b, a), p = anybody(c); if (!p) return;
    if (t.st === 'back') { if (side > 0 && c !== b && bound(c, b) && booty(t)) block(c, t, 'cross'); return; }
    if (c === b) { hear(t, b, tower(c) ? 'tower' : 'watch', G.S.tick + 3, p.name); return; }
    if (side > 0) { passOn(c, t, a, b, p); if (bound(c, b)) block(c, t, 'cross'); } else if (!side && refuses(c, a)) block(c, t, 'bars');
  }
  /* A town has seen them, and tells the one they are marching on. */
  function passOn(c, t, a, b, p) {
    var S = G.S, l, q, m; if (t.heard && t.heard[b.id]) return; if (knows(c, 'telegraph') && knows(b, 'telegraph')) { hear(t, b, 'wire', S.tick + 20, p.name, c); return; }
    l = track(t, 12); if (!l.length || after(S.tick + 12 + 60 / G.steps(), gap(campOf(c), campOf(b)) * 1.15 / (stride(c) * RUN)) + 10 > l[l.length - 1].at) return;          // they could not be there first
    q = G.wanderers(c, 1)[0]; if (!q) return; m = G.sendSome(c, b, [q], { k: 'warn', trip: t.id }); if (!m) return; m.warn = { trip: t.id, to: b.id }; m.title = q.name + ', running';
    tell('war', fill(one('sight', W.sight), { c: low(c), b: low(b), a: low(a), p: q.name, n: K.count(t.crew.length), arms: armsOf(crewOf(t)) }), [q.id]); emit('seen', { trip: t, by: m, town: c });
  }
  /* Whoever ran with it is there. */
  function brought(q, c) {
    var w = q.warn, t = trip(w.trip), p = crewOf(q)[0], h = town(q.home); if (w.to !== c.id) return; delete q.warn; if (!t || !coming(t) || !main(t)) return;
    hear(t, c, q.word && q.word.k === 'scout' ? 'scout' : h !== c ? 'town' : 'eye', G.S.tick, p ? p.name : null, h !== c ? h : null);
  }
  G.on('voyage', function (e) { var q = e && e.ship, h = q && e.what === 'home' && q.warn && town(q.home); if (h) brought(q, h); });
  var metTowns = G.meetTowns; G.meetTowns = function (q, c) { metTowns(q, c); if (q.warn) brought(q, c); };
  /* An ambassador who lives in the town that arms sees it from the window (js/50-diplomacy.js). The letter goes out that same night, with somebody who is faster than ten feet that wait for each other. */
  G.on('war', function (e) {
    var t = e && e.trip; if (!t || !main(t) || !slow()) return; if (e.what === 'muster') fromWindow(t).forEach(function (q) { hear(t, q.c, 'post', G.S.tick + q.lag, q.p.name); });
    if (e.what === 'march' && wired(t) && G.chance(KIN)) hear(t, town(t.to), 'kin', G.S.tick + 14);
  });
  /* Once there are wires, somebody has a sister on the other side, and sends her a line before they are around the corner. */
  function wired(t) { var a = town(t.home), b = town(t.to); return !!a && !!b && knows(a, 'telegraph') && knows(b, 'telegraph'); }
  function fromWindow(t) {
    var a = town(t.home), b = town(t.to), out = []; (G.S.posts || NONE).forEach(function (q) {
      var c = town(q.from), p = person(q.p); if (!c || !p || !b || q.at !== t.home || q.st === 'held' || !p.guest || c === a || (c !== b && (!bound(c, b) || bound(c, a)))) return;
      out.push({ c: c, p: p, lag: knows(a, 'telegraph') && knows(c, 'telegraph') ? 25 : 30 + after(G.S.tick, gap(campOf(a), campOf(c)) * 1.2 / (stride(a) * 1.7)) - G.S.tick });
    }); return out;
  }
  /* A town at war that has horses wants to know it early. Somebody rides out, sits on a hill for a day and looks at the road. */
  G.on('day', function () {
    var S = G.S; if (!slow() || S.noWar) return; G.warsNow().forEach(function (tie) {
      [tie.a, tie.b].forEach(function (id) {
        var c = town(id), foe = town(tie.a === id ? tie.b : tie.a), l, p, road, n, i, t; if (!c || !foe || (tie.war.tired[id] || 0) > 80 || S.trips.some(function (q) { return q.home === id && (q.why === 'war' || (q.word && q.word.k === 'scout')); }) || (G.noMarch && G.noMarch(c, foe)) || horses(c) < 2 || !G.chance(0.62)) return;
        l = able(c); if (l.length < 4) return; p = l.sort(function (x, y) { return (y.skill.explore || 0) + y.trait.curious * 40 - (x.skill.explore || 0) - x.trait.curious * 40; })[0]; road = G.roadTo(foe, c); if (!road || road.k !== 'walk') return;          // the way the others would come
        n = cut(turned(road.legs[0].pts), Math.min(330, road.len * 0.55)); i = n.length - 2; road = V.route(c, n[i], n[i + 1], 1600); if (!road || road.k !== 'walk') return; t = V.start({ why: 'envoy', town: c, to: null, crew: [p], road: road, word: { k: 'scout', war: tie.war.id, foe: foe.id }, goal: { x: n[i], y: n[i + 1] } }); t.title = p.name + ', on the lookout';
        if (tie.war.rode !== id) { tie.war.rode = id; tell('war', fill(one('scout', W.scout), { p: p.name, c: low(c), a: low(foe) }), [p.id]); } emit('scout', { trip: t, town: c });
      });
    });
  });
  function horses(c) { return G.beastsOf && Array.isArray(G.S.beasts) ? G.beastsOf(c).filter(function (b) { return b.k === 'horse' && b.land === c.id && !b.with && !b.sick && b.can >= 1; }).length : 0; }

  /* ================================================================ the council of war
     A town knows that they are coming. The one they are marching on decides, in the way it decides everything else. The others pass it on. */
  function tacticOf(c) { var w = c.tactic; return w && G.S.tick < w.until ? w : null; }
  G._.tacticOf = tacticOf;
  function walls(c) { return inTown(c, function () { return Math.min(6, G.built('palisade').length) + (G.wallOf ? G.wallOf(c) : 0) + G.built('cannon').length * 3; }); }
  function newsOf(t, b, q) {
    var k = q.how, from = town(q.from), p = q.by || (anybody(b) || { name: 'somebody' }).name; if (k === 'town' && !from) k = 'eye';
    return tell('war', fill(one('news' + k, W.news[k]), { p: p, a: low(town(t.home)), b: low(b), c: from ? low(from) : 'the next town', n: K.count(q.n), arms: armsOf(crewOf(t), town(t.home)) }), t.crew);
  }
  function learned(t, c, q) {
    var a = town(t.home), b = town(t.to), p; if (!coming(t) || !a || !b || !crewOf(t).length) { q.did = 'late'; return; }
    if (c === b) { emit('news', { trip: t, town: b, how: q.how, text: newsOf(t, b, q) }); council(t, b, q, 0); return; }
    q.did = 'told'; p = anybody(c); if (p && leans(c, b, a) > 0) { passOn(c, t, a, b, p); if (bound(c, b)) block(c, t, 'cross'); }
  }
  /* lag: ticks from now until they really know, for years that fly by. */
  function council(t, c, q, lag) {
    var tie = warTie(t.word.war), w = tie && tie.war, l = track(t, 3), a = town(t.home), mine, n = q.n, wall, wish = tacticOf(c), h = K.headOf(c), best, x, o, v, crew, m, kind, been;
    if (!w || !l.length) { q.did = 'late'; return; } best = options(t, c, lag, l)[0]; mine = able(c); wall = walls(c); t.awaited = 1;
    o = { a: low(a), b: low(c), c: low(c), who: names(crewOf(t)), h: h ? h.name : 'somebody', n: K.count(n), arms: armsOf(crewOf(t), a), arms2: K.war.armsWord(c) };
    if (!best) { q.did = 'late'; if (slow()) tell('war', fill(one('late', W.late), o)); return; }
    /* Somebody could simply ask them. */
    x = clamp(0.03 + (K.kind(c) - 0.5) * 0.42 + (w.tired[c.id] || 0) / 480 + (G.hearts(c, 'peace') ? 0.4 : 0) + (mine.length < n ? 0.08 : 0) - (G.hearts(c, 'war') ? 0.2 : 0) - (wish ? 0.4 : 0), 0, 0.6) * 0.75;
    if (G.chance(x) && parley(t, c, best, o, q)) { q.did = 'talk'; return; }
    if (mine.length < 3 || mine.length < n * 0.75) { q.did = 'wall'; if (slow()) tell('war', fill(one('few', W.few), o)); emit('wall', { trip: t, town: c }); return; }
    been = w.fights.filter(function (f) { return f.at === c.id && f.won === a.id; }).length;          // they have been here before, and gone home with something
    v = G._realms.ask(c, function (p) {
      return -0.2 + clamp((mine.length / n - 1.4) * 0.3, -0.35, 0.3) + best.v * 0.42 + p.trait.hardy * 0.5 - p.trait.careful * 0.42 - Math.min(0.55, wall * 0.07) + (G.law('arms', c) ? 0.1 : 0) + Math.min(0.2, been * 0.1) + (G.hearts(c, 'war') ? 0.2 : 0)
        + (!wish ? 0 : (wish.k === 'road' ? 0.6 : wish.k === 'pass' ? (best.v >= 0.7 ? 0.7 : 0.15) : wish.k === 'wall' ? -0.9 : 0) + (wish.by === p.id && wish.k !== 'wall' ? 0.6 : 0)) + G.range(-0.24, 0.24);
    });
    crew = v.ok ? pickOut(c, n) : NONE; m = crew.length < 3 ? null : slow() ? send(t, c, crew, best, {}) : best;
    if (!m) { q.did = 'wall'; if (slow()) tell('war', fill(one('wall', W.wall), o), h ? [h.id] : []); emit('wall', { trip: t, town: c }); return; }
    q.did = 'march'; kind = K.ALONE[v.kind] ? 'alone' : v.yes > 1 && v.no > 0 && /^(council|votes|crafts|keepers)$/.test(v.kind) ? 'hands' : 'all'; if (best.k === 'field' && kind !== 'hands') kind = 'field';
    Object.assign(o, where(best.k), { them: names(crew), x: K.count(v.yes), X: G.cap(K.count(v.yes)), y: K.count(v.no) }); if (!slow()) newsOf(t, c, q);
    x = tell('war', fill(one('march' + kind, W.march[kind]), o) + (wish && /^(road|pass)$/.test(wish.k) && wish.name ? ' ' + fill(W.told, { p: wish.name }) : ''), ids(crew), true); emit('out', { trip: slow() ? m : null, foe: t, town: c, text: x });
    if (slow()) callFriends(t, c, best); else atOnce(t, c, crew, best, {});
  }
  /* Who could go out. It is not as far as a war, so a few older ones and younger ones come along as well, but nobody with a child on the arm. */
  function able(c) {
    return G.S.people.filter(function (p) { var a = G.age(p); return p.town === c.id && !p.at && !p.guest && !p.leaving && !p.sick && !p.preg && a >= 17 && a < 58 && p.from !== 'garden' && p.need.food > 15 && !(G.outOfEar && G.outOfEar(p)) && !p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 3; }); });
  }
  /* Of those the hardy, and those who have been in it before, not both parents of small children, and never so many that nobody is left to hold a door. */
  function pickOut(c, n) {
    var l = able(c), most = Math.min(l.length, Math.max(3, Math.floor(K.grown(c).length * 0.45))), want = clamp(n + (G.chance(0.5) ? 1 : 0), 3, most), out = [], going = {};
    l.map(function (p) { return [p.trait.hardy * 30 + (p.skill.hunt || 0) * 0.3 + Math.min(3, (p.fought || NONE).length) * 5 - p.trait.kind * 10 + G.rnd() * 18, p]; }).sort(function (x, y) { return y[0] - x[0]; }).forEach(function (q) {
      var p = q[1]; if (out.length >= want || (p.mate && going[p.mate] && p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 12; }))) return; going[p.id] = 1; out.push(p);
    });
    return out;
  }
  /* Whoever they are marching on goes the same way as they do, only from the other end. Everybody else finds a way of their own. */
  function roadFor(t, c, p) {
    var l = t.legs[t.legs.length - 1].pts, door = t.door, r; if (c.id === t.to && t.st !== 'back' && door && door.x !== undefined && p.k === t.legs.length - 1 && inTown(c, function () { return G.canStand(door.x, door.y) && G.stepsTo(door.x, door.y) < 400; })) {
      l = legOf(turned(l.slice((p.i + 1) * 2)).concat([p.x, p.y])); return { k: 'walk', exit: { x: door.x, y: door.y, w: 1, h: 1 }, legs: [l], len: l.len };
    }
    r = V.route(c, p.x, p.y, 1600); return r && r.k === 'walk' ? r : null;
  }
  function count0(w, c) { [w.tired, w.lost, w.hurt].forEach(function (m) { if (!(m[c.id] > 0)) m[c.id] = 0; }); }
  /* A band goes out to meet them at q. word: for whom, and why. */
  function send(t, c, crew, q, word, road) {
    var m, arms; road = road || roadFor(t, c, q.p); if (!road) return null; count0(warTie(t.word.war).war, c);
    m = V.start({ why: 'war', town: c, to: null, crew: crew, road: road, word: Object.assign({ k: 'meet', war: t.word.war, trip: t.id }, word), goal: { x: q.p.x, y: q.p.y } }); m.foe = t.home; m.spot = { k: q.k, v: q.v, x: q.p.x, y: q.p.y }; m.due = q.at;
    if (!(G.muster && G.muster(m, c))) { arms = K.war.equip(c, crew); crew.forEach(function (p) { p.armed = arms[p.id]; }); } return m;
  }
  /* One or two people with empty hands, and something to give if there is enough of it. */
  function parley(t, c, q, o, news) {
    var l = K.adults(c).filter(function (p) { return G.age(p) >= 20 && !p.leaving && !p.sick && !p.preg && p.need.food > 15; }).sort(function (x, y) { return y.trait.kind - x.trait.kind; }), h = K.headOf(c), crew, road, m, gift, k; if (l.length < 4) return false;
    crew = l.slice(0, G.chance(0.6) ? 2 : 1); if (h && l.indexOf(h) >= 0 && crew.indexOf(h) < 0 && G.chance(0.35)) crew[0] = h; if (slow() && !(road = roadFor(t, c, q.p))) return false;
    gift = present(c); Object.assign(o, where(q.k), { them: names(crew), and: gift ? ' and ' + goods(gift) : '' }); if (!slow()) newsOf(t, c, news); tell('war', fill(one('talk', W.talk), o), ids(crew), true);
    if (gift) for (k in gift) { c.stock[k] -= gift[k]; if (!(c.stock[k] > 0)) delete c.stock[k]; } if (!slow()) { atOnce(t, c, crew, q, { talk: 1, gift: gift }); return true; }
    m = V.start({ why: 'envoy', town: c, to: null, crew: crew, road: road, word: { k: 'parley', war: t.word.war, trip: t.id }, goal: { x: q.p.x, y: q.p.y }, cargo: gift || {} }); m.foe = t.home; m.spot = { k: q.k, v: 0, x: q.p.x, y: q.p.y }; m.due = q.at; m.title = names(crew) + ', with a white cloth';
    emit('talk', { trip: m, foe: t, town: c }); return true;
  }
  function putIn(c, k, n) { inTown(c, function () { G.addStock(k, n); }); }
  function present(c) {                                                      // two things there is enough of
    var l = [], n = 0, k, it, out = {}; for (k in c.stock) { it = G.item(k); if (it && it.food) { n += it.food * c.stock[k]; if (c.stock[k] >= 16) l.push([it.food * c.stock[k], k]); } } if (n < K.pop(c) * 42 || !l.length) return null;
    l.sort(function (x, y) { return y[0] - x[0]; }).slice(0, 2).forEach(function (q) { out[q[1]] = Math.min(7, Math.floor(c.stock[q[1]] * 0.3)); }); return out;
  }
  /* Two baskets of grain, three swords and a shield. */
  function goods(g) {
    var l = Object.keys(g).filter(function (k) { return g[k] >= 1; }).map(function (k) { var n = Math.round(g[k]), it = G.item(k), loose = !!it && (it.kind === 'raw' || !!it.food); return loose ? (n > 1 ? K.count(n) + ' baskets of ' : 'a basket of ') + String(G.nameOf(k, 2)).toLowerCase() : n > 1 ? K.count(n) + ' ' + String(G.nameOf(k, 2)).toLowerCase() : G.an(k); });
    return l.length > 3 ? l.slice(0, 3).join(', ') + ' and some more' : G.list(l);
  }

  /* ---- friends, and others who have a say in it ---- */
  /* Word goes out to whoever has promised to stand by them. If it gets there in time, they come to the same place. */
  function callFriends(t, b, q) {
    var S = G.S, a = town(t.home), now = S.tick; S.towns.forEach(function (c) {
      var lag; if (c === b || c === a || !bound(c, b) || bound(c, a) || (t.calls || NONE).length > 1 || S.trips.some(function (z) { return z.why === 'war' && z.home === c.id; }) || G.warOf(c)) return;
      lag = knows(b, 'telegraph') && knows(c, 'telegraph') ? 20 : 12 + after(now, gap(campOf(b), campOf(c)) * 1.15 / (stride(b) * RUN)) - now; if (after(now + lag + ready(), gap(campOf(c), q.p) * 1.2 / stride(c)) + 4 > q.at) return;
      (t.calls = t.calls || []).push({ town: c.id, at: Math.round(now + lag), spot: q });
    });
  }
  function willing(c, b, more) { var q = tieOf(c, b); return G._realms.ask(c, function (p) { return 0.18 + ((q ? q.warmth : 50) - 55) / 110 - G.idealsOf(p).peace / 240 - (G.law('last', c) ? 0.12 : 0) + more + G.range(-0.25, 0.25); }).ok; }
  function called(t, z) {
    var c = town(z.town), b = town(t.to), l, m; if (!c || !b || !coming(t) || t.battle || !willing(c, b, 0.1)) return; l = K.war.band(c).crew; m = l.length > 2 && send(t, c, l, z.spot, { side: b.id }); if (!m) return;
    helped(warTie(t.word.war).war, b, c); l = tell('war', fill(one('friends', W.friends), { c: low(c), b: low(b), them: names(l), arms2: K.war.armsWord(c) }), ids(l), true); emit('out', { trip: m, foe: t, town: c, friend: true, text: l });
  }
  function helped(w, b, c) { var l = w.with && w.with[b.id]; if (l && !l.some(function (e) { return e.town === c.id && e.how !== 'sorry'; })) l.push({ town: c.id, how: 'band', why: 'help', since: G.S.tick }); }
  /* Would c stand in their way? why: 'cross', it is a friend of those they are marching on. 'bars', it is about its land. {q: where, crew} or null. */
  function stands(c, t, b, why, lag, l) {
    var S = G.S, n = t.crew.length, mine = able(c).length, w = tacticOf(c), more = clamp(mine / n - 1.3, -0.3, 0.25) + (w && w.k !== 'wall' ? 0.4 : 0), q, crew; if (mine < Math.max(3, n * 0.8) || G.warOf(c) || S.trips.some(function (z) { return z.why === 'war' && z.home === c.id; })) return null;
    if (why === 'bars' ? !G._realms.ask(c, function (p) { return -0.3 + p.trait.hardy * 0.45 - p.trait.careful * 0.35 + G.idealsOf(p).own / 320 + more + G.range(-0.25, 0.25); }).ok : !willing(c, b, more - 0.1)) return null;
    q = options(t, c, lag, l)[0]; crew = q && pickOut(c, n); return crew && crew.length > 2 ? { q: q, crew: crew } : null;
  }
  function standing(c, t, a, b, why, z) { return tell('war', fill(one(why, W[why]), Object.assign({ a: low(a), b: low(b), c: low(c), who: names(crewOf(t)), them: names(z.crew), arms: armsOf(crewOf(t)), arms2: K.war.armsWord(c) }, where(z.q.k))), ids(z.crew), true); }
  function block(c, t, why) {
    var tie = warTie(t.word.war), a = town(t.home), b = town(t.to), z = tie && slow() && stands(c, t, b, why, 4, track(t, 3)), m; if (!z) return; m = send(t, c, z.crew, z.q, why === 'bars' ? { bars: 1 } : { side: b.id }); if (!m) return;
    if (why === 'cross') helped(tie.war, b, c); emit('out', { trip: m, foe: t, town: c, friend: true, text: standing(c, t, a, b, why, z) });
  }

  /* ---- after them ----
     They have taken what they could carry, and are on the way home with it. Whoever still stands may go after them: they are lighter, and angry. */
  function pursue(t) {
    var c = town(t.to), a = town(t.home), f = t.fight, n = t.crew.length, w, h, mine, ride, l, i, v, p, crew, q, o; if (!c || !a || !warTie(t.word.war) || !booty(t)) return; w = tacticOf(c); h = K.headOf(c);
    mine = able(c).filter(function (p) { return f.hp[p.id] !== 0; }); if (mine.length < 3 || mine.length < n * 0.7) return; ride = horses(c) * 2 >= Math.min(n, mine.length);
    if (!G._realms.ask(c, function (p) { return -0.3 + clamp((mine.length / n - 1) * 0.35, -0.2, 0.3) + p.trait.hardy * 0.5 - p.trait.careful * 0.3 + (ride ? 0.25 : 0) + (!w ? 0 : w.k === 'home' ? 0.8 : w.k === 'wall' ? -0.4 : 0) - (G.hearts(c, 'peace') ? 0.4 : 0) + G.range(-0.24, 0.24); }).ok) return;
    l = track(t, 4); i = catchUp(l, G.S.tick + ready(), 0, stride(c, t.home) * (ride ? 2 : 1)); if (i < 0) { if (!(w && w.k === 'home')) return; i = Math.floor(l.length * 0.6); } p = l[i]; if (!p || p.sea || p.k !== t.leg) return;          // they would be home before anybody could catch up, but somebody has dreamed of it
    crew = pickOut(c, n).filter(function (p) { return mine.indexOf(p) >= 0; }); if (crew.length < 3) return; q = { k: lieAt(p.x, p.y), v: 0, p: { x: p.x, y: p.y, k: p.k, i: p.i }, at: Math.round(p.at) };
    o = { c: low(c), b: low(c), a: low(a), who: names(crewOf(t)), them: names(crew), h: h ? h.name : 'Somebody' }; if (!slow()) { tell('war', fill(one('chase', W.chase), o), ids(crew)); atOnce(t, c, crew, q, {}); return; }
    v = legOf(t.legs[t.leg].pts.slice(0, (p.i + 1) * 2).concat([p.x, p.y])); q = send(t, c, crew, q, { home: 1 }, { k: 'walk', exit: { x: t.exit.x, y: t.exit.y, w: 1, h: 1 }, legs: [v], len: v.len }); if (q) emit('out', { trip: q, foe: t, town: c, chase: true, text: tell('war', fill(one('chase', W.chase), o), ids(crew), true) });          // the same way as they went
  }

  /* Where along their track somebody has caught up with them, and a little farther, who begins at that tick, is so many tiles behind, and walks so fast. -1: they are home before that. */
  function catchUp(l, from, behind, v) { var i, end = l[l.length - 1]; for (i = 0; i < l.length; i++) if (!l[i].sea && after(from, (behind + l[i].n) / v) <= l[i].at) break; i += 6 + Math.round(i * 0.12); return end && i < l.length && end.n - l[i].n >= 24 ? i : -1; }
  /* They have come to where they thought that they would have caught them, and see nothing but footprints. If it is not too far, they go on. */
  function keepOn(t, q) {
    var l = track(q, 4), was = t.legs[0].pts, pts = q.legs[0].pts, behind = lengthOf(pts.slice(0, (q.i + 1) * 2).concat([q.x, q.y])) - lengthOf(was), i; if (t.legs.length > 1 || q.leg || behind < 0) return false; i = catchUp(l, G.S.tick, behind, speed(t, false)); if (i < 0) return false;
    t.i = was.length / 2 - 2; t.leg = 0; t.legs = [legOf(pts.slice(0, (l[i].i + 1) * 2).concat([l[i].x, l[i].y]))]; t.goal = { x: l[i].x, y: l[i].y }; t.spot = { k: lieAt(l[i].x, l[i].y), v: 0, x: l[i].x, y: l[i].y }; t.due = Math.round(l[i].at); return true;
  }

  /* ================================================================ every step, for every band
     js/49-warpath.js asks. True if there is nothing else for them to do now. */
  G.fieldTick = function (t) {
    var S = G.S, w = t.word, q; if (!w) return false; if (t.battle) { if (battle(t.battle)) return true; delete t.battle; }
    if (t.hold) { if (S.tick < t.hold && slow()) return true; delete t.hold; } if (w.k !== 'meet' || t.inn) return false; q = trip(w.trip);
    if (t.st === 'gather') { if (gone(t, q)) { disband(t); return true; } return false; }
    if (t.st === 'stay') { t.camp = G.darkness() > 0.75; if (w.done || S.tick >= t.until || gone(t, q)) { if (!w.done && !t.vain) t.vain = S.tick < t.until && q ? 'empty' : 'vain'; goHome(t); } return true; }
    if (t.st === 'out' && !t.chase && G.beat() % 40 === t.id % 40) { if (w.done || gone(t, q)) { t.vain = t.vain || 'empty'; goHome(t); } else if (t.home !== q.to && !w.home) lookAgain(t, q); }
    return false;
  };
  /* Is there nobody left to be met? They are where they wanted to go, or on the way home, or it is over. */
  function gone(t, q) { return !q || !warTie(t.word.war) || (t.word.home ? q.st !== 'back' || !!q.inn || !booty(q) : !coming(q)); }
  /* js/49-war.js: a band has come to the end of its way. The place where they mean to wait is one, too. */
  G.atPlace = function (t) {
    var q; if (!t.word || t.word.k !== 'meet') return false; if (t.chase) { delete t.chase; goHome(t); return true; } q = trip(t.word.trip); if (t.word.home && !gone(t, q) && keepOn(t, q)) return true;
    t.st = 'stay'; t.wait = false; t.sat = G.S.tick; t.until = t.word.home ? G.S.tick + DAY * 0.3 : Math.max(G.S.tick + DAY * 0.3, (t.due || 0) + DAY * 0.6); emit('wait', { trip: t, town: town(t.home) }); return true;
  };
  /* Those who come from the side aim at a point ahead of them, and look again now and then whether they still get there first. */
  function lookAgain(t, q) {
    var S = G.S, l = track(q, 4), v = speed(t, false), i, p, w, pts; for (i = 0; i < l.length && gap(l[i], t.goal) > 5; i++); if (i < l.length && after(S.tick, gap(t, t.goal) * 1.1 / v) + 3 < l[i].at) { t.due = Math.round(l[i].at); return; }
    for (i = 0; i < l.length; i++) if (!l[i].sea && after(S.tick, gap(t, l[i]) * 1.15 / v) + 4 < l[i].at) break; p = l[i]; if (!p) { t.word.done = 1; t.vain = 'empty'; goHome(t); return; }
    w = G.wayOver(t.x, t.y, p.x, p.y, false); if (!w) return; pts = t.legs[0].pts.slice(0, (t.i + 1) * 2).concat([P.wrap(t.x), t.y], w.pts.slice(2)); t.legs = [legOf(pts)]; t.leg = 0; t.i++; t.goal = { x: p.x, y: p.y }; t.spot = { k: lieAt(p.x, p.y), v: 0.05, x: p.x, y: p.y }; t.due = Math.round(p.at);
  }
  /* It is too late to go out: they are at the door already, or it is over. Whoever has a weapon in hand keeps it for now. */
  function disband(t) { var h = town(t.home), l = G.S.trips; crewOf(t).forEach(function (p) { if (p.leaving !== t.id) return; p.leaving = null; if (h) inTown(h, function () { G.release(p); }); p.pose = 'stand'; }); l.splice(l.indexOf(t), 1); G.folkChanged(); }

  var voyages = G.voyages; G.voyages = function () { voyages(); var S = G.S; if ((S.trips && S.trips.length) || (S.battles && S.battles.length)) roads(); };
  function roads() {
    var S = G.S, l, i, t; if (!G.owns()) return; for (i = all().length - 1; i >= 0; i--) if (S.battles[i].st !== 'over') goOn(S.battles[i]);
    l = S.trips; for (i = l.length - 1; i >= 0; i--) { t = l[i]; if (!t || !t.word || t.battle) continue; if (main(t)) { if ((coming(t) || t.st === 'back') && !t.inn) marching(t); } else if (t.why === 'envoy' && t.st === 'stay' && !t.to) sits(t); }
  }
  /* js/50-together.js: with several cores at work, the towns that may have to do with this band before the next few hours are over are lived by the one that also looks after the roads. */
  G.fieldTowns = function (t) {
    var out = [], k, S = G.S; if (!t.word || !/^(war|meet|parley|warn|scout)$/.test(t.word.k)) return out; if (t.why === 'war') out.push(t.home); if (t.warn) out.push(t.warn.to); if (!main(t)) return out;
    (t.calls || NONE).forEach(function (q) { out.push(q.town); }); for (k in t.heard) out.push(+k); if (t.st === 'out' || t.st === 'back') S.towns.forEach(function (c) { if (c.id === t.to || gap(t, campOf(c)) < 330) out.push(c.id); }); return out;
  };
  /* A rider on a hill, and those with the white cloth. */
  function sits(t) {
    var S = G.S, w = t.word, q; if (w.k === 'scout' && !t.sat) { t.sat = S.tick; t.until = S.tick + Math.round(DAY * 0.85); } if (w.k !== 'parley') return;
    q = trip(w.trip); if (!t.sat) { t.sat = S.tick; t.until = Math.max(t.until, (t.due || 0) + DAY * 0.4); } if (w.done || gone(t, q)) t.until = S.tick;
  }
  function marching(t) {
    var S = G.S, k, q, c, i; if (!warTie(t.word.war)) return; if (!slow()) { if (t.st !== 'gather') fate(t); return; }
    if (t.st === 'back' && !t.after && G.owns(t.to)) { t.after = 1; if (!t.turned) pursue(t); }
    if (t.st !== 'gather' && G.beat() % 8 === t.id % 8) eyes(t);
    if (t.heard) for (k in t.heard) { q = t.heard[k]; c = town(+k); if (!q.did && S.tick >= q.at && c && G.owns(c)) { q.did = 'known'; learned(t, c, q); } }
    if (t.calls) { for (i = t.calls.length - 1; i >= 0; i--) if (S.tick >= t.calls[i].at && G.owns(t.calls[i].town)) called(t, t.calls.splice(i, 1)[0]); if (!t.calls.length) delete t.calls; }
    if (t.st !== 'gather') contact(t);
  }
  /* Do they see each other now? In the fog and in the dark one can walk past somebody. */
  function meant(q, t) { var w = q.word; return !!w && w.trip === t.id && !w.done && !q.battle && !q.inn && /^(meet|parley)$/.test(w.k) && (q.st === 'out' || q.st === 'stay'); }
  function contact(t) {
    var S = G.S, l = S.trips, v = speed(t, false) / G.steps(), wet = !t.sea && river(t.x, t.y), i, q, why; for (i = 0; i < l.length; i++) {
      q = l[i]; if (!meant(q, t) || gap(t, q) > (wet && q.st === 'stay' && q.spot && /^(ford|bridge)$/.test(q.spot.k) ? 24 : Math.max(7, (v + speed(q, false) / G.steps()) * 1.3))) continue;          // they wait on the other side of the water, and see them as soon as they step into it
      why = t.over === 'fog' ? 'fog' : t.over === 'blizzard' ? 'snow' : G.darkness() > 0.6 ? 'dark' : null;
      if (why && !q.dice) { q.dice = 1; if (G.chance(q.st === 'stay' ? 0.12 : 0.3)) { q.word.done = 1; q.vain = 'missed'; q.how = why; if (q.st === 'out') goHome(q); else q.until = S.tick + 40; continue; } }
      meet(t, l.filter(function (z) { return meant(z, t) && gap(t, z) < (wet ? 27 : 18); })); return;
    }
  }

  /* ================================================================ they stand across from each other */
  function side(l, trips) { return { n: l.length, trips: trips, ids: ids(l), names: l.map(function (p) { return p.name; }), dead: [], hurt: [], held: [], drop: {} }; }
  function make(t, c, k, v, sa, sd) {
    var S = G.S, w = warTie(t.word.war).war, b = town(t.to), i, near = b, bd = 1e9, x, all = [c.id];
    sd.ids.map(person).forEach(function (p) { if (all.indexOf(p.town) < 0) all.push(p.town); });
    S.towns.forEach(function (o) { var d = gap(t, campOf(o)) - (o === b ? 30 : 0); if (d < bd) { bd = d; near = o; } });
    x = { id: G.id(), name: null, war: w.id, what: w.name, a: t.home, b: b.id, by: c.id, towns: all, x: Math.round(t.x * 10) / 10, y: Math.round(t.y * 10) / 10, place: { k: k, v: v, near: near.id }, way: t.st === 'back' ? 'home' : 'there', chose: null, st: 'seen', since: S.tick, next: S.tick + 6, round: 0, how: null, won: null, sides: { a: sa, d: sd }, hp: {}, arms: {} };
    count0(w, c); ['a', 'd'].forEach(function (s) { x.sides[s].ids.forEach(function (id) { arm(x, person(id), null, t); }); });
    (S.battles = S.battles || []).push(x); for (i = 0; S.battles.length > 30 && i < S.battles.length; i++) if (S.battles[i].st === 'over') S.battles.splice(i--, 1); return x;
  }
  function arm(b, p, w, t) { w = b.arms[p.id] = Object.assign({}, w || p.armed || { w: 'stick', s: 0, h: 0, p: 0.5 }); b.hp[p.id] = Math.round((70 + p.trait.hardy * 24 + (w.h ? 10 : 0) + (G.law('arms', town(p.town)) ? 6 : 0)) * (p.sick || (t && (t.hurt || NONE).indexOf(p.id) >= 0) ? 0.45 : 1)); }
  /* Nobody stands in a river to talk, or lies down in it. They go back to the bank they have come from. */
  function river(x, y) { var k = P.tile(x, y); return (k === T.SHALLOW || k === T.DEEP) && !P.sea(x, y); }
  function ashore(t) {
    var l = t.legs[t.leg], p = l && l.pts, x = t.x, y = t.y, left = 18, i, k, d, dx, dy; if (!l || l.sea) return;
    for (i = Math.min(t.i, p.length / 2 - 1); i >= 0; i--) {
      dx = P.dx(x, p[i * 2]); dy = p[i * 2 + 1] - y; d = Math.sqrt(dx * dx + dy * dy); for (k = 1; k <= d; k++) { if (!river(x + dx * k / d, y + dy * k / d)) { k = Math.min(d, k + 1) / d; t.x = P.wrap(x + dx * k); t.y = y + dy * k; t.i = i; return; } if (--left < 0) return; } x = p[i * 2]; y = p[i * 2 + 1];
    }
  }
  function meet(t, ms) {
    var S = G.S, wet = river(t.x, t.y), b = town(t.to), l = crewOf(t), armed = ms.filter(function (q) { return q.why === 'war'; }), lead, c, there, d, f, x, k, u, v; if (armed.length) ms = armed; if (!ms.length || !b || !l.length) return null; d = ms.reduce(function (n, q) { return n.concat(crewOf(q)); }, []); if (!d.length) return null;
    lead = ms.filter(function (q) { return q.home === b.id; })[0] || ms[0]; c = town(lead.home); there = ms.filter(function (q) { return q.st === 'stay' && q.sat !== undefined && S.tick - q.sat > 5 && !q.word.home; })[0];
    k = there ? there.spot.k : lieAt(t.x, t.y); if (wet) ashore(t); x = make(t, c, k, there ? there.spot.v : 0, side(l, [t.id]), side(d, ids(ms))); if (there && armed.length) x.chose = 'd'; if (!armed.length) x.talk = 1; if (lead.word.bars) x.bars = 1;
    if (river(lead.x, lead.y)) ashore(lead); if (gap(t, lead) < 4 || gap(t, lead) > 26) { lead.x = P.wrap(t.x + 5 * (P.dx(t.x, lead.x) < 0 || (t.face < 0 && gap(t, lead) < 1) ? -1 : 1)); lead.y = t.y; }          // a few steps apart, or on both banks with the water between them
    f = P.dx(t.x, lead.x); u = lead.y - t.y; v = Math.abs(u) > Math.abs(f) ? (u < 0 ? -1 : 1) : 0; f = Math.abs(f) > 0.5 ? (f < 0 ? -1 : 1) : t.face || 1; t.face = f; t.up = v; t.battle = x.id;
    ms.forEach(function (q, i) { var z = (i % 2 ? -3 : 3) * Math.ceil(i / 2); q.battle = x.id; q.face = -f; q.up = -v; q.st = 'stay'; q.until = S.tick + DAY * 30; if (q !== lead) { q.x = P.wrap(lead.x + (v ? z * 1.4 : 0)); q.y = lead.y + (v ? 0 : z); } }); camp(x, false);
    k = x.way === 'home' ? 'home' : there ? 'first' : 'road'; say(x, one('met' + k, W.met[k])); emit('met', { battle: x }); return x;
  }
  function sidesOf(b) { return b.sides.a.trips.concat(b.sides.d.trips).map(trip).filter(Boolean); }
  function camp(b, on) { sidesOf(b).forEach(function (q) { q.camp = on; }); }
  function up(b, s) { return b.sides[s].ids.map(person).filter(function (p) { return p && b.hp[p.id] > 0; }); }
  /* What everybody and everything is called in the sentences about it. */
  function slots(b, o) {
    var a = town(b.a), d = town(b.b), c = b.towns.map(town).filter(Boolean).map(low), w = b.arms[b.sides.a.ids[0]], l = b.sides.a.ids.map(person).filter(Boolean), m = b.sides.d.ids.map(person).filter(Boolean);
    return Object.assign(where(b.place.k), { a: a ? low(a) : 'the others', b: d ? low(d) : 'the town', c: G.list(c) || 'the others', n: K.count(b.sides.a.n), m: K.count(b.sides.d.n), who: l.length ? names(l) : some(b.sides.a.names), them: m.length ? names(m) : some(b.sides.d.names), p: b.kin || b.sides.a.names[0], q: b.sides.d.names[0], arms: K.war.plural(w ? w.w : 'stick'), arms1: w && w.w !== 'stick' ? 'the ' + String(G.nameOf(w.w)).toLowerCase() : 'the stick' }, o);
  }
  function say(b, s, o, big, kind) { var text = tell(kind || 'war', fill(s, slots(b, o)), b.sides.a.ids.concat(b.sides.d.ids), big); (b.story = b.story || []).push({ t: G.S.tick, text: text }); return text; }

  /* ================================================================ hour by hour */
  function goOn(b) {
    var S = G.S, t = trip(b.sides.a.trips[0]), i, here = b.sides.d.trips.map(trip).some(function (q) { return q && crewOf(q).length; }); if (!t || !crewOf(t).length || (b.sides.d.trips.length && !here)) { b.st = 'over'; b.over = S.tick; b.how = 'peace'; b.name = christen(b); sidesOf(b).forEach(function (q) { delete q.battle; if (q.word.k !== 'war') { q.word.done = 1; goHome(q); } }); return; }
    if (S.noWar || !warTie(b.war)) { end(b, 'peace'); return; } if (slow()) { if (S.tick >= b.next) step(b); return; } for (i = 0; i < 40 && b.st !== 'over'; i++) step(b);
  }
  function step(b) {
    var S = G.S, dark = slow() && G.darkness() > 0.55, how;
    if (b.st === 'seen') { if (dark) { night(b); return; } b.st = 'words'; b.next = S.tick + G.int(7, 13); emit('words', { battle: b }); return; }
    if (b.st === 'night') {
      if (dark || S.tick % DAY < 28) { b.next = S.tick + 4; return; } camp(b, false); if (b.way === 'there' && !b.talk && !b.round && G.chance(0.14 + clamp(might(b, 'd') / might(b, 'a') - 1, 0, 0.6) * 0.5)) { end(b, 'gone'); return; }          // by morning somebody has thought better of it
      b.st = b.said ? 'blows' : 'words'; b.next = S.tick + G.int(4, 9); emit(b.st, { battle: b }); return;
    }
    if (b.st === 'words') { how = talk(b); b.said = 1; if (how) { end(b, how); return; } if (dark) { night(b); return; } b.st = 'blows'; b.next = S.tick + 4; emit('blows', { battle: b }); return; }
    if (dark) { if (b.round) end(b, 'apart'); else night(b); return; } round(b);
  }
  function night(b) { b.st = 'night'; b.next = G.S.tick + 4; camp(b, true); say(b, one('night', W.night)); emit('night', { battle: b }); }

  /* ---- words first ---- */
  function talk(b) {
    var w = warTie(b.war).war, A = town(b.a), B = town(b.b), a = up(b, 'a'), odds = might(b, 'd') / might(b, 'a'), home = b.way === 'home', tired = w.tired[b.a] || 0, r, x, kin, turned, truce, aside, t = trip(b.sides.d.trips[0]), soft = avg(a, function (p) { return p.trait.kind - p.trait.hardy * 0.5; }), peace = G.hearts(A, 'peace') || G.hearts(B, 'peace');
    function is(p) { return p > 0 && (r -= p) < 0; }
    if (!home && !b.bars && b.by === b.b) { kin = a.filter(function (p) { return p.kids.concat([p.mom, p.dad, p.mate]).some(function (id) { var q = person(id); return q && q.town === b.b; }); })[0]; if (kin && G.chance(0.3)) { b.kin = kin.name; return 'kin'; } }
    turned = clamp(0.05 + (odds - 1) * 0.3 + soft * 0.16 + tired / 520 + (G.hearts(A, 'peace') ? 0.2 : 0) - (G.hearts(A, 'war') ? 0.12 : 0), 0.02, 0.6); truce = home || b.bars ? 0 : clamp((tired + (w.tired[b.b] || 0)) / 850 - 0.03 + (peace ? 0.16 : 0) + (b.talk ? 0.05 : 0), 0, 0.3); aside = clamp((1 / odds - 1.35) * 0.5, 0, 0.6); r = G.rnd(); x = b.gift || (t && t.why !== 'war' && Object.keys(t.cargo).length);
    if (b.talk) return x && is(0.34) ? 'ransom' : is(truce) ? 'truce' : is(0.1 + soft * 0.2 + tired / 700) ? 'turned' : 'refused';
    if (b.bars) return is(0.42) ? 'around' : is(turned * 0.7) ? 'turned' : is(0.12 + aside) ? 'aside' : null;
    return is(truce * 0.5) ? 'truce' : is(turned * (home ? 0.5 : 1)) ? 'turned' : is(aside) ? 'aside' : null;
  }

  /* ---- and then blows ---- */
  /* What one of them is worth: the weapon, the nature, the hunts and the wars before this one, and how much is left of them. */
  function power(b, p) { var w = b.arms[p.id]; return w.w === 'musket' && b.wet ? 0.8 : w.p; }                    // powder that has been rained on
  function worth(b, p) { return (0.7 + power(b, p) * 0.17 + p.trait.hardy * 0.35 + Math.min(0.24, (p.skill.hunt || 0) * 0.003) + Math.min(0.24, (p.fought || NONE).length * 0.08)) * (0.4 + 0.6 * Math.min(1, b.hp[p.id] / 90)); }
  /* What all of them have for or against them: the ground, for whoever was there first, the road in their legs, full arms, horses. */
  function edge(b, s) {
    var e = 1, l = b.sides[s].trips.map(trip).filter(Boolean), n = 0; if (b.chose === s) e += 0.08 + 0.34 * b.place.v; if (s === 'a' && l[0]) { l[0].legs.forEach(function (q) { if (!q.sea) n += q.len; }); e -= b.way === 'home' ? 0.14 : Math.min(0.14, 0.03 + n / 9000); } else if (b.way === 'home') e -= 0.05;
    return l.length ? e + l.reduce(function (n, q) { return n + mounted(b, q) * q.crew.length; }, 0) / l.reduce(function (n, q) { return n + q.crew.length; }, 0.01) : e;
  }
  /* Horses, and those who come on two wheels, for as much as the ground is worth to them: js/29-wheels.js. */
  function mounted(b, q) { var c = G.chariotsOf ? G.chariotsOf(q, { x: b.x, y: b.y }) : null; return c && c.n ? c.force - 1 : G.tripRide && G.tripRide(q) > 1 ? 0.14 : 0; }
  function might(b, s) { return Math.max(0.1, up(b, s).reduce(function (n, p) { return n + worth(b, p); }, 0) * edge(b, s)); }
  function total(b, s) { return b.sides[s].ids.reduce(function (n, id) { return n + Math.max(0, b.hp[id] || 0); }, 0) || 1; }
  function shaken(l) { return avg(l, function (p) { return p.trait.careful - p.trait.hardy; }) * 0.5; }
  function round(b) {
    var t = trip(b.sides.a.trips[0]), sky = t && t.over, rough = sky === 'storm' || sky === 'blizzard' ? 0.7 : 1, e = edge(b, 'a') / edge(b, 'd'), hits = [], a, d, na, nd, ha, hd, ra, rd;
    if (sky === 'rain' || sky === 'storm') b.wet = 1; else delete b.wet; b.round++; b.next = G.S.tick + G.int(13, 19); if (!b.hp0) b.hp0 = [total(b, 'a'), total(b, 'd')];
    ['a', 'd'].forEach(function (s) { var foes = up(b, s === 'a' ? 'd' : 'a'); if (foes.length) up(b, s).forEach(function (p) {
      var q = G.pick(foes), o = b.arms[q.id], k = power(b, p); if (G.chance(clamp((0.24 + k * 0.045 + p.trait.hardy * 0.1 + (p.skill.hunt || 0) * 0.0015 - (o.s ? 0.12 : 0)) * (s === 'a' ? e : 1 / e) * rough, 0.05, 0.8))) hits.push([q, 15 + G.rnd() * 15 + k * 3.5 - (o.h ? 5 : 0), s === 'a' ? 'd' : 'a']);
    }); });
    hits.forEach(function (h) { var q = h[0]; if (!(b.hp[q.id] > 0)) return; b.hp[q.id] = Math.max(0, Math.round(b.hp[q.id] - h[1])); if (!b.hp[q.id]) fall(b, q, h[2]); }); emit('round', { battle: b, hits: hits.length });
    a = up(b, 'a'); d = up(b, 'd'); na = a.length / b.sides.a.n; nd = d.length / b.sides.d.n; ha = total(b, 'a') / b.hp0[0]; hd = total(b, 'd') / b.hp0[1];
    ra = na < 0.5 || (ha < 0.44 && G.chance(0.4 + shaken(a))); rd = nd < 0.45 || (hd < 0.4 && G.chance(0.36 + shaken(d))); if (ra && rd) { if (ha > hd) ra = false; else rd = false; }
    if (ra) end(b, na < 0.5 || G.chance(0.3) ? 'rout' : 'back'); else if (rd) end(b, a.length > 1 && na >= 0.4 ? 'through' : 'broken'); else if (b.round > 8) end(b, 'apart');
  }
  /* Somebody cannot go on. Most of them lie in bed for some days. Not everybody: the measure is that of js/49-war.js. */
  function fall(b, q, s) {
    var w = warTie(b.war).war, x = b.sides[s], home = town(q.town), left = K.grown(home).length; count0(w, home);
    if (G.age(q) >= C.ADULT && q.from !== 'garden' && K.war.fatal(w, home, left, x.dead.length, b.arms[q.id].h)) { strip(q, x.drop); if (G.die(q, 'the fighting ' + W.place[b.place.k].at + ' near ' + low(town(b.place.near) || home))) { w.lost[home.id]++; x.dead.push(q.name); G.folkChanged(); return; } }
    w.hurt[home.id]++; x.hurt.push(q.name); (b.down = b.down || []).push(q.id); q.sick = G.S.tick + G.int(2, 4) * DAY; q.wound = G.S.tick; q.helped = false; q.health = Math.max(18, q.health - 34); q.need.joy = Math.max(8, q.need.joy - 25); if (!q.at && q.act) { inTown(home, function () { G.release(q); }); q.pose = 'stand'; }
  }
  /* What somebody had in hand and on the arm lies in the grass. */
  function strip(p, into) {
    var g = p.gear, w = p.armed && p.armed.w; if (g) ['hand', 'back'].forEach(function (s) { var id = g[s]; if (!id || (s === 'back' ? id !== 'shield' : id !== w && ARMS.indexOf(id) < 0)) return; if (g.of && g.of[s]) { if (g.of[s] === 'loot') p.loot = undefined; delete g.of[s]; if (!Object.keys(g.of).length) delete g.of; } delete g[s]; into[id] = (into[id] || 0) + 1; });
    if (g && !Object.keys(g).length) p.gear = undefined; p.armed = undefined; p.tool = null; G.folkChanged();
  }

  /* Whoever is taken in puts it down, and it hangs in the stores of the others from then on: also js/50-diplomacy.js. */
  G._.layDown = function (p, c) { var d = {}, k; strip(p, d); for (k in d) putIn(c, k, d[k]); };

  /* ================================================================ how it ends */
  var WON = { back: 'd', rout: 'd', through: 'a', broken: 'a' }, ON = { through: 1, aside: 1, refused: 1, around: 1 };          // after these they go on
  function end(b, how) {
    var S = G.S, tie = warTie(b.war), w = tie && tie.war, t = trip(b.sides.a.trips[0]), ms = b.sides.d.trips.map(trip).filter(Boolean), m = ms[0], A = town(b.a), B = town(b.b), D = town(b.by), blows = b.round > 0, home = b.way === 'home', won = blows && WON[how] || null, o = { x: '', r: W.times[clamp(b.round - 1, 1, 6)] }, x, text, l;
    b.st = 'over'; b.over = S.tick; b.how = how; b.won = won; delete b.next; delete b.wet; delete b.hp0;
    /* what changes hands */
    if (how === 'ransom') { x = b.gave = b.gift || (m ? m.cargo : {}); if (m) m.cargo = {}; for (l in x) t.cargo[l] = (t.cargo[l] || 0) + x[l]; o.goods = goods(x); } else if (b.gift) for (l in b.gift) putIn(D, l, b.gift[l]); delete b.gift;
    if (home && t && booty(t) && (won === 'd' || how === 'turned')) { b.gave = giveBack(t, m, D); o.goods = goods(b.gave) || 'everything'; }
    if (won === 'd' && t) prisoners(b, t, m, D);
    ['a', 'd'].forEach(function (s) { var to = won || s, q = to === 'a' ? t : m, k; for (k in b.sides[s].drop) if (q) q.cargo[k] = (q.cargo[k] || 0) + b.sides[s].drop[k]; else putIn(to === 'a' ? A : D, k, b.sides[s].drop[k]); });          // whatever lies in the grass belongs to those who still stand there. If nobody has won, each side picks up its own
    /* what is told about it, and what it is called */
    b.name = christen(b); x = home && W.loot[how] || blows && W.blows[how] || W.words[how] || W.words.peace; text = fill(one('end' + (home ? 'h' : '') + how, x), slots(b, o)); l = kept(b, won); if (l) text += ' ' + l; if (blows) text += ' ' + fill(W.called, { name: b.name });
    b.text = tell(how === 'truce' || how === 'peace' ? 'peace' : 'war', text, b.sides.a.ids.concat(b.sides.d.ids), blows || how !== 'peace'); (b.story = b.story || []).push({ t: S.tick, text: b.text });
    /* the record of the war, and what it does to the towns */
    if (w) {
      l = [b.sides.a.dead.length, b.sides.d.dead.length]; if (blows) { w.fights.push({ tick: S.tick, at: b.b, won: won === 'a' ? b.a : won === 'd' ? b.b : null, dead: l[0] + l[1], field: b.name, battle: b.id }); K.war.tire(w, A, 8 + l[0] * 20 + (won === 'a' ? 0 : 10)); K.war.tire(w, B, D === B ? 8 + l[1] * 20 + (won === 'a' ? 6 : 0) : 3); if (D !== B) K.war.tire(w, D, 8 + l[1] * 24 + (won === 'a' ? 7 : 0)); }
      else { K.war.tire(w, A, ON[how] ? 1 : 6); K.war.tire(w, B, 1); } if (!ON[how] && !home) { w.next = Math.max(w.next, pause(G.range(5, 9), 0.5)); w.turn = B.id; }
      if (blows) b.sides.a.ids.concat(b.sides.d.ids).map(person).forEach(function (p) { if (!p) return; if ((p.fought || NONE).indexOf(w.name) < 0) (p.fought = p.fought || []).push(w.name); p.need.joy = Math.max(6, p.need.joy - 12); G.bother(p, 'rest', 10); if (G.chance(0.3)) G.noteFeeling(p, 'war', 'ui_war', fill(G.pick(W.feels), where(b.place.k))); });
    }
    if (how !== 'peace') b.towns.map(town).forEach(function (c) { if (!c || c === B || c === A) return; K.warm(G.tie(c, A), b.bars ? -8 : -12); if (b.bars) return; K.warm(G.tie(c, B), 7); G.tie(c, B).stood = { by: c.id, tick: S.tick, war: b.what }; });          // who has stood by whom
    /* and where everybody goes now */
    ms.forEach(function (q) { delete q.battle; q.camp = false; q.was = b.id; q.word.done = 1; l = q.crew.filter(function (id) { return (b.down || NONE).indexOf(id) >= 0 && (q.caught || NONE).indexOf(id) < 0; }); if (l.length) q.hurt = l; goHome(q); if (won === 'a') q.run = S.tick + 70; });
    if (t) { delete t.battle; t.camp = false; t.was = b.id; l = t.crew.filter(function (id) { return (b.down || NONE).indexOf(id) >= 0; }); if (l.length) t.hurt = (t.hurt || NONE).concat(l); departs(t, how, blows, won, home, l, ms); }
    emit('over', { battle: b, how: how }); if (how === 'truce' && tie && tie.war) K.war.peace(tie, 'field', null, person(b.sides.a.ids[0]) || person(b.sides.d.ids[0]));
  }
  /* Those who march: on toward the town, or home, and how fast. */
  function departs(t, how, blows, won, home, down, ms) {
    var S = G.S, m = ms.filter(function (q) { return q.why === 'war'; })[0]; if (home) { if (won === 'd') t.run = S.tick + 80; return; }
    if (ON[how]) { if (down.length && !t.ship && t.crew.length - down.length > 1) sendBack(t, down); if (slow()) t.hold = S.tick + (how === 'around' ? 90 : blows ? 24 : 4); return; }
    t.turned = how; goHome(t); if (how === 'rout') { t.run = S.tick + 80; if (m && slow()) chase(m, t, G.range(35, 75)); }
  }
  /* Whoever was hurt goes home from there, and the others go on without them. */
  function sendBack(t, l) {
    var q = { id: G.id(), k: 'walk', why: 'war', home: t.home, to: null, crew: l.slice(), st: 'back', exit: Object.assign({}, t.exit), legs: wayBack(t), leg: 0, i: 0, x: t.x, y: t.y, ship: null, cargo: {}, since: t.since, until: 0, title: '', goal: null, sea: false, face: -t.face || 1, news: [], len: t.len, word: { k: 'war', war: t.word.war, hurt: 1 }, foe: t.to, hurt: l.slice(), was: t.was };
    if (t.gate) q.gate = Object.assign({}, t.gate); q.title = names(crewOf(q)) + ', on the way home'; t.crew = t.crew.filter(function (id) { return l.indexOf(id) < 0; }); t.hurt = t.hurt.filter(function (id) { return l.indexOf(id) < 0; }); if (!t.hurt.length) delete t.hurt; G.S.trips.push(q); crewOf(q).forEach(function (p) { p.at = q.id; });
  }
  /* A little way behind those who run, and then back. */
  function chase(q, t, n) {
    var here = [P.wrap(q.x), q.y], walked = turned(q.legs[0].pts), on = cut(here.concat(t.legs[0].pts), n); if (t.legs[0].sea || q.legs.length > 1) return;
    q.legs = [legOf(walked.concat(on.slice(2)))]; q.leg = 0; q.i = walked.length / 2 - 1; q.st = 'out'; q.chase = 1; q.run = G.S.tick + 80;
  }
  /* What they carried off goes back on other shoulders: the baskets, whatever stands for what somebody believes in, and what they drove off. */
  function giveBack(t, m, c) {
    var out = {}, k; for (k in t.cargo) out[k] = t.cargo[k]; for (k in t.load || {}) out[t.load[k].id] = (out[t.load[k].id] || 0) + t.load[k].n; t.cargo = {}; delete t.load; t.took = [];
    for (k in out) { if (!(out[k] > 0)) { delete out[k]; continue; } if (m) m.cargo[k] = (m.cargo[k] || 0) + out[k]; else putIn(c, k, out[k]); }
    (G.S.idols || NONE).forEach(function (q) { if (q.trip === t.id && q.home === t.to) { q.from = q.town; q.town = q.home; q.trip = m ? m.id : -1; } }); if (G.beastsBack) G.beastsBack(t, m, town(t.to)); return out;          // js/47-idols.js puts it up again when they are home
  }
  /* Whoever lies there when the others run is taken along. */
  function prisoners(b, t, m, c) {
    var l = b.bars || !G._diplo ? NONE : (b.down || NONE).filter(function (id) { return t.crew.indexOf(id) >= 0 && person(id) && G.chance(0.45); }).slice(0, Math.min(2, t.crew.length - 1));
    l.forEach(function (id) { var p = person(id); b.sides.a.held.push(p.name); strip(p, b.sides.a.drop); t.crew = t.crew.filter(function (k) { return k !== id; }); if (m) { m.crew.push(id); p.at = m.id; (m.caught = m.caught || []).push(id); } else { p.at = null; p.town = c.id; p.home = null; p.act = null; p.in = null; p.x = p.px = c.camp.x + 0.5; p.y = p.py = c.camp.y + 1.5; G.folkChanged(); lockUp([p], town(b.a), c, b.what); } });
  }
  function lockUp(l, from, at, war, t) { l.forEach(function (p) { p.armed = undefined; p.took = undefined; G._diplo.stay('captive', p, from, at, { war: war, x: war }, t); }); G.emit('post', { post: null, what: 'captive', town: at }); }
  /* Who, of both sides, and what. */
  function kept(b, won) {
    var out = [], A = low(town(b.a)), D = low(town(b.by)), q, d; function of(k) { var l = []; if (b.sides.a[k].length) l.push(some(b.sides.a[k]) + ' of ' + A); if (b.sides.d[k].length) l.push(some(b.sides.d[k]) + ' of ' + D); return { x: G.list(l), n: b.sides.a[k].length + b.sides.d[k].length }; }
    q = of('dead'); if (q.n) out.push(fill(one('kdead', W.kept.dead), q)); q = of('hurt'); if (q.n) out.push(fill(one(q.n > 1 ? 'khurt' : 'khurt1', q.n > 1 ? W.kept.hurt : W.kept.hurt1), q)); if (b.sides.a.held.length) out.push(fill(one('kheld', W.kept.held), { x: G.list(b.sides.a.held), c: D }));
    d = won ? b.sides[won === 'a' ? 'd' : 'a'].drop : {}; if (Object.keys(d).length) { b.left = Object.assign({}, d); out.push(fill(one('kleft', W.kept.left), { x: goods(d), a: won === 'a' ? D : A, c: won === 'a' ? A : D, at: W.place[b.place.k].at })); } return out.map(G.cap).join(' ');
  }
  function christen(b) {
    var x = b.sides, kind = !b.round ? 'words' : x.a.dead.length + x.d.dead.length || x.a.hurt.length + x.d.hurt.length > 2 ? 'battle' : 'small', near = town(b.place.near) || town(b.b) || town(b.a), q = G.passAt && G.passAt(b.x, b.y), n = 1, a = near ? near.name.replace(/^the /i, '') : 'Lost';
    b.base = q && q.name && kind === 'battle' ? 'the Battle of ' + q.name.replace(/^The /, 'the ') : /(ford|bridge|hills?|woods?|pass|road|path)$/i.test(a) ? W.named[kind] + a : W.names[kind][b.place.k].replace('{A}', a);          // a town that is called after a ford already
    all().forEach(function (z) { if (z !== b && z.base === b.base) n++; }); return n > 1 ? b.base.replace(/^the /, 'the ' + (W.nth[Math.min(n, 6)] || 'Last ')) : b.base;
  }

  /* ================================================================ home again
     js/49-warpath.js: they have come in over the edge of their own land. True if there is no time to hang anything on a wall, because somebody has come to fight there. */
  G.fieldIn = function (t) {
    var S = G.S, h = town(t.home), f, l, foe = town(t.foe), b = battle(t.was); if (!h) return false; l = (t.caught || NONE).map(person).filter(function (p) { return p && t.crew.indexOf(p.id) >= 0; }); delete t.caught;
    if (l.length) { l.forEach(function (p, i) { if (p.at === t.id) G.setFoot(t, p, i + 1); if (t.tail) t.tail = t.tail.filter(function (id) { return id !== p.id; }); }); if (t.tail && !t.tail.length) { delete t.tail; delete t.tailAt; } lockUp(l, foe || h, h, b ? b.what : 'the war', t); tell('war', fill(one(l.length > 1 ? 'held' : 'held1', l.length > 1 ? W.held : W.held1), { x: names(l), c: low(h), a: foe ? low(foe) : 'the others' }), ids(l)); }
    (t.hurt || NONE).map(person).forEach(function (p) { if (p && !(p.sick > S.tick)) { p.sick = S.tick + G.int(1, 3) * DAY; p.wound = p.wound || S.tick; } });          // on the road nobody lies in bed
    f = slow() && t.word && t.word.k === 'meet' ? G.fightIn(h) : null; if (!f || f.why !== 'war' || f.home === t.home || f.fight.over || !f.fight.seen) return false;
    (t.tail || NONE).forEach(function (id, i) { var p = person(id); if (p && p.at === t.id) G.setFoot(t, p, i + 1); }); delete t.tail; delete t.tailAt; t.joins = f.id; t.keep = {}; crewOf(t).forEach(function (p) { t.keep[p.id] = p.armed; }); return true;
  };
  /* js/49-war.js: a band is home, and everything hangs on the wall. True if it is one of ours, or one that never got to where it was going. */
  G.fieldHome = function (t) {
    var w = t.word || {}, b = battle(t.was), h = town(t.home), l = crewOf(t), foe = town(t.foe) || town(t.to), o, k, x, f, mine = w.k === 'meet', robbed = !!b && b.way === 'home' && !!b.gave; if (!mine && !w.hurt && !t.turned && !robbed) return false; if (!l.length || !h) return true;
    o = Object.assign(where(t.spot ? t.spot.k : 'field'), b ? where(b.place.k) : null, { a: mine ? foe ? low(foe) : 'the others' : low(h), b: foe ? low(foe) : 'there', c: low(h), who: mine ? foe ? 'the people of ' + low(foe) : 'the others' : names(l), them: names(l), m: K.count(l.length), why: W.why[t.how] || W.why.dark }); f = t.joins && trip(t.joins); f = f && f.fight;
    if (f && !f.over) {
      inTown(h, function () { l.forEach(function (p) { if (p.sick || f.d.indexOf(p.id) >= 0) return; G.release(p); p.pose = 'stand'; p.armed = f.arms[p.id] = t.keep[p.id] || { w: 'stick', s: 0, h: 0, p: 0.5 }; f.d.push(p.id); f.hp[p.id] = K.war.hearty(h, p); if (f.told) delete f.told[p.id]; }); });
      tell('war', fill(one('behind', W.behind), o), ids(l), true); emit('home', { trip: t, town: h, joins: true });
    } else if (w.hurt) tell('war', fill(one(l.length > 1 ? 'hhurt' : 'hhurt1', l.length > 1 ? W.home.hurt : W.home.hurt1), o), ids(l));
    else {
      if (mine && b && b.sides.d.trips.indexOf(t.id) < 0) b = null; x = b ? (mine ? b.sides.d.dead : b.sides.a.dead.concat(b.sides.a.held)) : []; o.x = G.list(x);
      k = !mine ? (robbed ? 'robbed' : 'turned') : !b ? t.vain || 'vain' : b.won === 'd' || /^(turned|around|gone|kin)$/.test(b.how) ? 'won' : b.won === 'a' ? 'lost' : 'even'; if (x.length && (!mine || b.by === t.home)) k = 'less'; if (k !== 'even' || !mine || b.by === t.home) tell('war', fill(one('h' + k, W.home[k]), o), ids(l));
    }
    G.emit('war', { trip: t, tie: foe && foe !== h ? G.tie(h, foe) : null, what: 'home', friend: mine || !!w.hurt }); return true;
  };
  /* js/49-war.js: they have left, and not to fight a town. It has been told already. */
  G.fieldLeaves = function (t) { if (!t.word || t.word.k !== 'meet') return false; emit('left', { trip: t, town: town(t.home) }); return true; };

  /* ================================================================ while years fly by
     A band is there and back within an hour. So everything is asked in one go, when they set out and when they go home: would somebody have seen them, how early, and what would they have done with it? */
  function fate(t) {
    var S = G.S, a = town(t.home), b = town(t.to), ms = S.trips.filter(function (q) { return q.word && q.word.trip === t.id && !q.word.done && /^(meet|parley)$/.test(q.word.k) && q.st !== 'back' && !q.inn; }), l, q; if (ms.length) { rushed(t, ms); return; } if (!a || !b) return;
    if (t.st === 'back') { if (t.after) return; t.after = 1; if (t.turned || !booty(t)) return; if (G.chance(0.8)) pursue(t); if (!t.was) onTheWay(t, a, b, track(t, 3)); return; }
    if (t.fated) return; t.fated = 1; l = track(t, 3); if (!l.length || (t.heard && t.heard[b.id] && t.heard[b.id].did) || onTheWay(t, a, b, l)) return; q = foresee(t, a, b, l); if (!q) return; (t.heard = t.heard || {})[b.id] = q; q.did = 'known'; council(t, b, q, Math.max(0, q.at - S.tick)); if (q.at > S.tick) q.at = S.tick;
  }
  /* The earliest of all the ways in which they could know of it: {at: when, how, by, n}, or null. */
  function foresee(t, a, b, l) {
    var S = G.S, end = l[l.length - 1], far = Math.min(330, end.n * 0.55), best = null, p = anybody(b), i, n; if (!p) return null;
    function at(n) { for (i = 0; i < l.length; i++) if (l[i].n >= n) return l[i].at; return end.at; }
    function offer(at, how, by, from) { if (at < end.at && (!best || at < best.at)) { best = { at: Math.round(at), how: how, by: by || null, n: Math.max(2, t.crew.length + G.pick([0, 0, 0, 1, -1])) }; if (from) best.from = from.id; } }
    fromWindow(t).forEach(function (q) { if (q.c === b) offer(S.tick + q.lag, 'post', q.p.name); }); if (wired(t) && G.chance(KIN)) offer(S.tick + 14, 'kin'); if (knows(b, 'telegraph')) { for (n = 20; n < l.length && !G.chance(WIRE); n += 20); if (n < l.length) offer(l[n].at + 16, 'wire'); }
    if (horses(b) > 1 && G.chance(0.4)) offer(at(end.n - far) + far / (stride(b) * 2.4), 'scout', p.name); if (tower(b) && G.chance(0.85)) offer(at(end.n - 220), 'tower', p.name); if (G.chance(0.08)) offer(at(end.n * G.range(0.2, 0.7)) + 60, 'eye', p.name);
    S.towns.forEach(function (c) { var i, q; if (c === a || c === b || leans(c, b, a) <= 0) return; i = nearBy(c, l); q = i >= 0 && G.chance(0.8) && anybody(c); if (q) offer(knows(c, 'telegraph') && knows(b, 'telegraph') ? l[i].at + 20 : after(l[i].at + 20, gap(campOf(c), campOf(b)) * 1.15 / (stride(c) * RUN)), 'town', q.name, c); }); return best;
  }
  function nearBy(c, l) { var o = campOf(c), r = sight(c), i; for (i = 0; i < l.length; i += 4) if (gap(l[i], o) < r) return i; return -1; }          // where along the track a town first sees them
  /* A town on their way that would not have let them pass. True if it came to that. */
  function onTheWay(t, a, b, l) {
    return G.S.towns.some(function (c) {
      var side, why, i, z; if (c === a || c === b || !G.owns(c)) return false; side = leans(c, b, a); why = side > 0 && bound(c, b) ? 'cross' : t.st === 'out' && !side && refuses(c, a) ? 'bars' : null; i = why ? nearBy(c, l) : -1; if (i < 0) return false;
      z = stands(c, t, b, why, l[i].at - G.S.tick, l); if (!z) return false; standing(c, t, a, b, why, z); if (why === 'cross') helped(warTie(t.word.war).war, b, c); atOnce(t, c, z.crew, z.q, why === 'bars' ? { bars: 1 } : {}); return true;
    });
  }
  /* All of it in one moment. Whoever goes out to meet them is back at home before anybody has missed them, with everything that has happened to them. o: {talk, gift, bars} */
  function atOnce(t, c, crew, q, o) {
    var w = warTie(t.word.war).war, a = town(t.home), b = town(t.to), arms = o.talk ? {} : fromStores(c, crew), l = crew.slice(), x; putAt(t, q.p);
    if (c === b && q.v >= 0.5 && !o.talk) G.S.towns.some(function (f) { var m; if (f === a || f === b || !bound(f, b) || bound(f, a) || G.warOf(f) || gap(campOf(f), q.p) > 420 || !G.chance(0.45) || !willing(f, b, 0)) return false; m = K.war.band(f).crew.slice(0, 3); if (m.length < 3) return false; Object.assign(arms, fromStores(f, m)); l = l.concat(m); count0(w, f); helped(w, b, f); return true; });          // friends who were near enough
    x = make(t, c, q.k, q.v, side(crewOf(t), [t.id]), side(l, [])); l.forEach(function (p) { arm(x, p, arms[p.id]); }); if (x.way === 'there' && !o.talk) x.chose = 'd'; if (o.talk) x.talk = 1; if (o.gift) x.gift = o.gift; if (o.bars) x.bars = 1; t.battle = x.id; goOn(x);
  }
  /* What they would take from the wall. In the evening it hangs there again. */
  function fromStores(c, l) { var left = {}, s = c.stock.shield || 0, h = c.stock.helmet || 0, out = {}; ARMS.forEach(function (k) { left[k] = c.stock[k] || 0; }); l.forEach(function (p) { var id = ARMS.filter(function (k) { return left[k] >= 1; })[0] || 'stick', it = G.INV[id]; if (left[id]) left[id]--; out[p.id] = { w: id, s: s-- >= 1 ? 1 : 0, h: h-- >= 1 ? 1 : 0, p: (it && it.tool && (it.tool.fight || it.tool.hunt)) || 0.5 }; }); return out; }
  /* Years begin to fly while some are on the way to meet them: then they have met. */
  function rushed(t, ms) {
    var l = track(t, 4), p = null, bd = 60, b; ms = ms.filter(function (q) {
      var i = q.legs[0].pts, d = crewOf(q); if (q.st === 'gather') d.forEach(function (p) { if (p.leaving === q.id) G.depart(p); }); if (q.st === 'gather' || !d.length || q.legs.length > 1) { if (q.st === 'gather' && q.why === 'war') disband(q); q.word.done = 1; return false; }
      q.x = i[i.length - 2]; q.y = i[i.length - 1]; q.leg = 0; q.i = i.length / 2 - 1; q.st = 'stay'; q.sat = q.sat === undefined ? G.S.tick - 9 : q.sat; return true;
    });
    if (ms.length) l.forEach(function (z) { var d = gap(z, ms[0]); if (!z.sea && d < bd) { bd = d; p = z; } }); if (!p) { ms.forEach(function (q) { q.word.done = 1; goHome(q); }); return; } putAt(t, p); b = meet(t, ms); if (b) goOn(b);
  }

  /* ================================================================ when it is over anyway
     The war has ended, or somebody has switched wars off: whoever stands on a road with a spear goes home. */
  function calmed() {
    var S = G.S; all().forEach(function (b) { if (b.st !== 'over' && (S.noWar || !warTie(b.war))) end(b, 'peace'); });
    (S.trips || NONE).slice().forEach(function (t) { var w = t.word; if (!w || !/^(meet|parley|scout)$/.test(w.k) || warTie(w.war) || t.inn) return; w.done = 1; if (t.st === 'gather') { if (w.k === 'meet') disband(t); } else if (t.st === 'out' || (t.st === 'stay' && !t.to)) { t.vain = t.vain || 'vain'; goHome(t); } });
  }
  G.on('war', function (e) { if (e && (e.what === 'peace' || (e.what === 'switch' && G.S.noWar))) calmed(); });
  G.on('loaded', function () { var S = G.S; if (!S) return; if (S.battles && !Array.isArray(S.battles)) S.battles = undefined; (S.trips || NONE).forEach(function (t) { if (t.battle && !battle(t.battle)) delete t.battle; }); });

  /* ================================================================ for the panels and the map */
  G.battleOf = battle;
  /* What one can see on the map: the ones that are going on, and for some days the place where one was. */
  G.battlesNow = function () { var S = G.S; return all().filter(function (b) { return b.st !== 'over' || (S.tick - b.over < DAY * 9 && G.cal() - G.cal(b.over) < DAY * 60); }); };
  G.battleLine = function (b) { return b.st === 'over' ? (b.way === 'home' && (b.won === 'd' || b.how === 'turned') ? W.how.returned : W.how[b.how] || '') : W.how[b.st]; };
  G.battlePlace = function (b) { return W.place[b.place.k]; };
  /* Where to look: in the middle between both, and later where it was. */
  G.battleAt = function (b) { var t = b.st !== 'over' && trip(b.sides.a.trips[0]), o = t && b.sides.d.trips.map(trip).filter(Boolean)[0]; return o ? { x: P.wrap(t.x + P.dx(t.x, o.x) / 2), y: (t.y + o.y) / 2 } : { x: b.x, y: b.y }; };
  /* Those who go out to meet somebody: where, and whether they are there. Where they have met, the sign between them says it. For js/72-far.js. */
  G.meetWords = function (t) { var w = t.word, b = battle(t.battle), p; if (b) return ''; if (!w) return null; if (w.hurt) return ', on the way home, hurt'; if (w.k !== 'meet') return null; p = where(t.spot ? t.spot.k : 'field'); return t.st === 'back' ? ', on the way home' : t.st === 'stay' ? ', waiting ' + p.at : t.chase || w.home ? ', going after them' : ', going out to meet them'; };
  var doing = G.tripDoing; G.tripDoing = function (t) {
    var w = t.word, b = battle(t.battle), h = town(t.home), foe = town(t.foe) || (w && w.foe ? town(w.foe) : null), o, k = null; if (!w || !h || t.inn || t.tail) return doing(t);
    o = Object.assign(where(b ? b.place.k : t.spot ? t.spot.k : 'field'), { foe: foe ? 'the people of ' + low(foe) : 'the others', home: low(h) });
    if (b) { if (main(t) && town(b.by)) o.foe = 'the people of ' + low(town(b.by)); k = b.st === 'blows' ? 'blows' : b.st === 'night' ? 'night' : 'face'; }
    else if (t.warn) { o.t = low(town(t.warn.to) || h); k = 'warn'; } else if (t.chase) k = 'chase'; else if (t.run && G.S.tick < t.run && t.st === 'back') k = 'run'; else if (w.hurt) k = 'hurt'; else if (w.k === 'scout') k = t.st === 'stay' ? 'perch' : t.st === 'out' && !t.camp ? 'scout' : null; else if (w.k === 'parley') k = t.st === 'out' && !t.camp ? 'talk' : t.st === 'stay' ? 'wait' : null;
    else if (w.k === 'meet') { k = t.st === 'gather' ? (w.home ? 'after' : 'gather') : t.camp ? 'night' : t.st === 'out' ? (w.home ? 'after' : 'out') : t.st === 'stay' ? 'wait' : t.st === 'back' ? 'back' : null; if (k === 'night' && t.st !== 'stay') o.at = 'beside the road'; } else if (t.turned && t.st === 'back' && !t.camp) k = 'back';
    return k ? G.cap(fill(W.doing[k], o)) : doing(t);
  };
  /* What people at home say about it for some days: js/45-talk.js puts it among everything else there is to say. */
  G.fieldTalk = function (p) {
    var S = G.S, l = all(), i, b, c; for (i = l.length - 1; i >= 0 && i > l.length - 4; i--) { b = l[i]; if (b.st !== 'over' || b.how === 'peace' || S.tick - b.over > DAY * 7 || G.since(b.over) > 0.4 || (p.town !== b.a && p.town !== b.by && p.town !== b.b)) continue; c = town(p.town === b.a ? b.by : b.a); if (c) return { topic: 'field', w: 9, slots: { place: W.place[b.place.k].at, town: low(c) } }; } return null;
  };

  /* ================================================================ a whisper
     Meet them on the way, stop them at the pass, wait for them behind the wall, go after them when they carry it home. Whoever dreamed it says so to the others, and when it comes to that, somebody remembers. */
  function plain(s) { return ' ' + String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u2018\u2019'`]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  /* Which of the four somebody means, or null. */
  function reads(s) {
    var w = plain(s), foe = / (army|armies|band|bands|soldiers?|troops|raiders?|attackers?|enemy|enemies|invaders?|warriors?|them|they|those) /.test(w); if (/ (law|laws|wall around|build|dig|peace|dont (meet|stop|fight|attack)|no war) /.test(w)) return null;
    if ((foe && / (attack|ambush|catch|chase|follow|intercept|stop|rob|surprise|meet|go after|run after|take it back) /.test(w) && / (way home|way back|back home|go home|going home|return|returning|(the|their) (loot|baskets)) /.test(w)) || / (go|run|chase|ride) after them /.test(w)) return 'home';
    if (foe && / (stop|meet|block|hold|wait|ambush|fight|catch|stand|intercept) /.test(w) && / (at|in|on|by|near) the (mountain |narrow |next |old )?(pass|bridge|ford|gorge|river|gap|crossing) /.test(w)) return 'pass';
    if (/ (wait|stay|hide|defend|hold|stand) /.test(w) && / (behind|inside|at home|within) /.test(w) && (foe || / (wall|walls|palisade|gate|gates|door|doors) /.test(w)) || (foe && / (let them come|(do not|dont) go out) /.test(w))) return 'wall';
    if (foe && (/ (intercept|ambush|waylay|head off|cut off) /.test(w) || (/ (meet|stop|fight|catch|attack|face) /.test(w) && / (on the way|on their way|on the road|halfway|half way|outside|before they (get|come|arrive|reach)|in the open|on the march) /.test(w)))) return 'road'; return null;
  }
  var H = G.HINTS, how0 = 'road'; if (H) (function () {                       // how0: which of them it is about while somebody wakes up
    var hintOf = G.hintOf, hintSaw = G.hintSaw, hintIdeas = G.hintIdeas, hintWoke = G.hintWoke;
    function trouble(t) { var k, q; if (G.warOf(t) || (G.warFor && G.warFor(t)) || (G.threatened && G.threatened(t))) return true; for (k in G.S.ties || {}) { q = G.S.ties[k]; if ((q.a === t.id || q.b === t.id) && (q.closed || q.press)) return true; } return false; }
    H.tactic = { k: 'tactic', only: 1, re: /^$/, ok: function (h) { return !!W.hint.say[h.how]; }, no: function (p) { return G.S.noWar || !trouble(G.homeTown(p)) ? W.hint.no : null; }, did: function (p, h) { return W.hint.did[h.how]; },
      act: function (p) { var f = G.built('campfire')[0] || G.S.map.camp, s = G.acts.spot(f.x, f.y, 3); return G.acts.make('talk', W.hint.label, (s ? [G.acts.goSpot(s)] : []).concat([['whisper', 'talk', 46], ['do', 'whisper']]), { hint: 1 }); },
      o: function (p) { var l = G.ownFolk().filter(function (q) { return q !== p && G.age(q) > 14; }), q = l.length ? l[p.id % l.length] : null; return { t: low(G.homeTown(p)), M: G.cap(K.count(clamp(Math.round(l.length * 0.4), 1, 9))), q: q ? q.name : 'somebody' }; },
      after: function (p, h) { G.homeTown(p).tactic = { k: h.how, by: p.id, name: p.name, until: G.S.tick + DAY * 40 }; emit('told', { town: G.homeTown(p), p: p, k: h.how }); } };
    Object.defineProperty(H.tactic, 'say', { enumerable: true, get: function () { return W.hint.say[how0]; } });
    G.hintOf = function (text, p) { var how = G.S.towns.length > 1 ? reads(text) : null; return how ? { k: 'tactic', how: how, only: true } : hintOf(text, p); };
    G.hintWoke = function (p, d) { if (d && d.hint && d.hint.how) how0 = d.hint.how; return hintWoke(p, d); };
    G.hintSaw = function (p, d) { return d.hint && d.hint.k === 'tactic' ? W.hint.saw[d.hint.how] : hintSaw(p, d); };
    G.hintIdeas = function (p) { var l = hintIdeas(p), t = G.homeTown(p); return G.S.noWar || G.age(p) < 16 || !(G.warOf(t) || (G.warFor && G.warFor(t))) ? l : [W.hint.ideas[Math.floor(G.hash(p.id, G.date().days, 41) * 4)]].concat(l).slice(0, 3); };
  })();
  G._.field = { track: track, after: after, places: places, options: options, council: council, learned: learned, hear: hear, meet: meet, step: step, round: round, talk: talk, end: end, send: send, pursue: pursue, block: block, eyes: eyes, foresee: foresee, wayBack: wayBack, goHome: goHome, might: might, reads: reads, speed: speed, stride: stride, cut: cut, booty: booty, christen: christen, ready: ready, leans: leans, bound: bound, refuses: refuses, lieAt: lieAt, main: main, horses: horses };      // for tests
})();
