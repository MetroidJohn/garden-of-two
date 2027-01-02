/* Garden of Two — what animals pull, and who sits in it: chariots, carriages, sleighs, stagecoaches, an omnibus, and the wagon after the harvest. design/WHEELS.md is the contract.
   A vehicle that nobody uses lies in the stores like everything else (town.stock.carriage) and stands beside the stable. Whoever wants to go somewhere in it takes it out, puts one or two animals in front of it that
   have learned to pull, waits until everybody is in, and goes. From then on it has a place in S.herds.wheels.cars, and as soon as it is brought back it lies in the stores again: so none is ever lost, and none there twice.

   S.herds.wheels  {cars, lines, towns, told}
     cars   [{id, k: chariot | carriage | sleigh | stagecoach | omnibus | hay, home: the town it belongs to, land: the town on whose ground it is, 0 on the road, by: who drives, who: [ids of those who sit in it],
              guests: [ids of those who are to come along], ids: [animals], trip: the journey, or 0, why: 'trip' | 'race' | 'parade' | 'ride' | 'sleigh' | 'bus' | 'hay' | 'home', x, y, since: tick, tries, say: what the chronicle hears as soon as they are off,
              st: 'plan' (nobody has touched it yet: it is still in the stores) | 'wait' (the animals are in front of it, and people get in) | 'roll' | 'stand' (without animals, where somebody has left it) | 'road' | 'war'}]
     lines  [{id, a, b: towns, by: who drives, trip, next: on the calendar, n: how often, since}]                     the stagecoach. It belongs to a
     towns  {id: {race, raced: {t, by, name, n}, next: on the calendar, out: the day of the last ride, want: {k, by}, fete: a day on which something is celebrated}}
     race   {id, st: 'call' | 'run' | 'over', at, until, laps, loop: [x, y, ...] a tile apart, who: [{p, c, s: how far, f: how good a day it is for them, lane, end}], seen: [ids of those who have come to look], won}
   p.act.car: the vehicle this errand is about.

   G.carOf(p)                 the vehicle somebody drives or sits in, or null           G.carsOn(trip)      those that are out with a journey        G._.cars(t)     all that belong to a town and are not in the stores
   G.chariotsOf(trip, place)  {n: how many, force: how many times stronger it makes that band in this place, pace: how many times faster than on foot}. place: {x, y} on the planet, {walls: 0 to 8}, or nothing: where they are
   G.wheelSpot(t, k)          where one stands in the town whose turn it is             G.raceIn(t)         the race of today, or null
   Events: race {what: call | starts | won, race, town, p}, wheels {what: ride | sleigh | hay | parade | bus | coach | mail, town, car}. All words are in js/46-talk-wheels.js. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, T = G.T, P = G.P, H = G._herds, NONE = [], version = 1, late = false; if (!H) return;
  /* seats: besides the one who drives. v: how many times faster than on foot, with an ordinary horse on good ground; town: the same between the houses. closed: a roof and a door. line: it goes back and forth, and everybody knows which one is meant. */
  var KIND = G._.WHEELS = {
    chariot: { seats: 1, v: 2.6, town: 2 }, carriage: { seats: 5, v: 1.95, town: 1.5, closed: 1 }, sleigh: { seats: 3, v: 2.6, town: 1.8, snow: 1 }, stagecoach: { seats: 6, v: 2.2, town: 1.5, closed: 1, line: 1 },
    omnibus: { seats: 7, v: 1.6, town: 1.35, closed: 1, line: 1 }, hay: { seats: 4, v: 1.1, town: 0.9 }
  };
  /* How well wheels get along on each kind of ground (grass, meadow, woods, sand, gravel, shallow water, deep water, cliff, hedge, garden, ice, steppe, jungle, sea), and how much a chariot is worth there in a fight. */
  var GROUND = [1, 1, 0.66, 0.7, 0.86, 0.6, 0.5, 0.5, 1, 1, 0.8, 1, 0.5, 1], OPEN = [1, 1, 0.15, 0.6, 0.75, 0, 0, 0, 0.3, 1, 0.5, 1, 0, 0];
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function low(t) { return String((t && t.name) || 'the village').replace(/^The /, 'the '); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function best(l, f) { var b = null, s = -1e9; l.forEach(function (x) { var v = f(x); if (v > s) { s = v; b = x; } }); return b; }
  function inTown(t, fn) { var back = G.hereTown(), r; if (!t || t === back) return fn(); G.enterTown(t); r = fn(); if (back) G.enterTown(back); return r; }
  function flies() { return G.S.flow > 2; }                                     // years go by: then nobody watches anybody drive to the stable
  function up(p, k, n) { p.need[k] = G.clamp(p.need[k] + n, 6, 100); }
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more); }
  function num(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function book() { var o = H.book(); return o.wheels || (o.wheels = { cars: [], lines: [], towns: {}, told: {} }); }
  function cars() { var o = G.S && G.S.herds; return (o && o.wheels && o.wheels.cars) || NONE; }
  function mem(t) { var o = book().towns; return o[t.id] || (o[t.id] = {}); }
  function seen(t) { var o = G.S.herds && G.S.herds.wheels; return (o && t && o.towns[t.id]) || null; }
  function touch() { version++; }
  function item(c) { return c.of || c.k; }                                     // a wagon stays a wagon, also with children on it
  function real(c) { return c.st !== 'plan'; }
  function car(id) { return id ? G.byId(cars(), id) : null; }
  /* ---- words ---- */
  function nth(n) { return ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][n] || n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  function him(p, a, b) { return p && p.sex === 'f' ? a : b; }
  function slots(t, p, more) { return Object.assign({ t: low(t), p: p ? p.name : 'Somebody', he: him(p, 'she', 'he'), him: him(p, 'her', 'him'), his: him(p, 'her', 'his') }, more); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { var v = o[k]; if (v === undefined && /^[A-Z]/.test(k)) { v = o[k.toLowerCase()]; if (v) v = G.cap(String(v)); } return v === undefined || v === null ? '' : v; }).replace(/(^|[.?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function words(key) { return (G.WHEELSAY && G.WHEELSAY[key]) || ['']; }
  function one(key) { var l = words(key), o = book().told, was = o['i' + key], i = Math.floor(G.rnd() * l.length); if (l.length > 1 && i === was) i = (i + 1) % l.length; o['i' + key] = i; return l[i]; }
  /* The chronicle hears of it the first time, and then only when it has not been said there for some years. */
  function tell(key, t, o, gap, more) { var told = book().told, k = key + t.id; if (told[k] !== undefined && G.since(told[k]) < gap) return false; told[k] = G.S.tick; G.log('herd', fill(one(key), o), Object.assign({ who: [] }, more)); return true; }
  function note(p, key, icon, o) { if (p && G.noteFeeling) G.noteFeeling(p, 'wheels' + key, icon, fill(one(key), o)); }

  /* ================================================================ who sits where */
  var seats = { S: null, v: 0, l: null, n: -1, by: null };
  function index() {
    var l = cars(), m; if (seats.S === G.S && seats.v === version && seats.l === l && seats.n === l.length) return seats.by; m = new Map();
    l.forEach(function (c) { if (!real(c) || c.st === 'stand') return; m.set(c.by, c); c.who.forEach(function (id) { m.set(id, c); }); }); seats = { S: G.S, v: version, l: l, n: l.length, by: m }; return m;
  }
  G.on('patched', touch); G.on('loaded', touch);
  G.carOf = function (p) { return p && cars().length ? index().get(p.id) || null : null; };
  G._.cars = function (t) { return cars().filter(function (c) { return c.home === t.id && real(c); }); };
  G.carsOn = function (t) { return t && cars().length ? cars().filter(function (c) { return c.trip === t.id && (c.st === 'road' || c.st === 'war'); }) : NONE; };
  G.raceIn = function (t) { var o = seen(t); return (o && o.race) || null; };
  /* js/29-herds.js: whoever stands in front of a vehicle is held, whatever else the one who drives has in mind. */
  G.carHolds = function (b) { var l = cars(), i, c; for (i = 0; i < l.length; i++) { c = l[i]; if (c.st !== 'plan' && c.st !== 'stand' && c.by === b.with && c.ids.indexOf(b.id) >= 0) return true; } return false; };
  function free(t, k) { var n = Math.floor(t.stock[k] || 0); cars().forEach(function (c) { if (!real(c) && c.home === t.id && item(c) === k) n--; }); return n; }          // in the stores, and nobody has asked for it
  function planned(b) { return cars().some(function (c) { return c.st !== 'stand' && c.ids.indexOf(b.id) >= 0; }); }
  function ready(b) { return b.k !== 'dog' && !pal(b).flock && b.can >= 1 && !b.with && !b.sick && !(b.young && b.young.due - G.cal() < DAY * 60) && !(b.ate < 0.35) && !planned(b); }
  function pal(b) { return G.HERDKINDS[b.k]; }
  function teamOf(t, k, n) { return G.beastsOf(t).filter(function (b) { return b.land === t.id && (b.k === 'horse' || (k === 'hay' && (b.k === 'cow' || b.k === 'donkey'))) && ready(b); }).sort(function (a, b) { return b.g.fast - a.g.fast || a.id - b.id; }).slice(0, n); }
  function saddles(t) { var k = t.known && t.known.saddle; return !!k && ((t.stock.saddle || 0) > 1 || G.since(k.tick || 0) > 10); }          // then they would rather sit on it than stand behind it
  G.snowHere = function (t) { return (t && t.air && t.air.snow) || 0; };

  function add(t, k, by, ids, more) { var c = Object.assign({ id: G.id(), k: k, home: t.id, land: t.id, by: by, who: [], guests: [], ids: ids, trip: 0, why: 'trip', x: 0, y: 0, since: G.S.tick, tries: 0, st: 'plan' }, more); book().cars.push(c); touch(); return c; }
  /* Somebody has wished for this ride, and nothing has come of it: then it is still a wish. */
  function unmet(c) { var t = c.wish && town(c.home); if (t && !c.who.length && !mem(t).want) mem(t).want = c.wish; delete c.wish; }
  function drop(c) { unmet(c); var l = cars(), i = l.indexOf(c), r; if (i >= 0) l.splice(i, 1); touch(); r = c.trip && H.party(c.trip); if (r) { if (r.team) r.ids = r.ids.filter(function (id) { return c.ids.indexOf(id) < 0; }); if (!cars().some(function (q) { return q.trip === c.trip; })) { delete r.car; delete r.team; if (r.pack === 'car') delete r.pack; } } }          // they go on foot after all
  function letGo(c) { c.ids.map(G.beast).forEach(function (b) { if (b && b.with && (b.with === c.by || c.who.indexOf(b.with) >= 0)) H.free(b); }); H.touch(); }
  /* Into the stores again, wherever it is right now, and the animals to where they belong. */
  function back(c) {
    var t = town(c.home) || G.S.towns[0], i = cars().indexOf(c); if (i < 0) return; if (real(c)) { inTown(t, function () { G.addStock(item(c), 1); }); c.ids.map(G.beast).forEach(function (b) { var r; if (!b) return; r = c.trip && H.party(c.trip); if (r) return; if (b.with && b.with !== c.by && c.who.indexOf(b.with) < 0) return; if (b.land !== t.id) H.home(b); else { H.free(b); delete b.tied; } }); H.touch(); }
    cars().splice(i, 1); touch();
  }
  /* It stands where it is, and the animals are let go beside it. */
  function leave(c, t) { letGo(c); if (c.trip || c.land !== c.home) c.ids.map(G.beast).forEach(function (b) { if (b && b.land === c.land) b.tied = [Math.floor(c.x), Math.floor(c.y)]; }); c.who = []; c.st = 'stand'; c.since = G.S.tick; touch(); }

  /* ================================================================ where they stand
     Beside the stable, or beside the pens, or the stores. The same place for the same one, so that js/79-wheels-view.js can draw them there and whoever wants one goes to the right place. */
  var yards = new WeakMap(), PLACE = { chariot: [0, 1, 2], carriage: [3, 6], sleigh: [4], stagecoach: [5], omnibus: [7], wagon: [8] };
  function yard(t) {
    var h = yards.get(t), b, c = t.camp, l = [], i, q, x, y; if (h && G.S.tick >= h.at && G.S.tick - h.at < 90 && h.S === G.S) return h.l;
    b = G.built('stable')[0] || G.built('pen')[0] || G.built('stock')[0] || { x: c.x, y: c.y, w: 1, h: 1 };
    [[b.w + 1.7, b.h - 0.4], [b.w + 5.6, b.h - 0.4], [-4.8, b.h - 0.4], [0.2, b.h + 2.8], [4.8, b.h + 2.8], [-4.6, b.h + 2.8], [b.w + 5.6, b.h + 2.8], [0.2, b.h + 6], [5.4, b.h + 6], [-5.2, b.h + 6], [b.w + 9.8, b.h - 0.4], [-9.4, b.h - 0.4], [b.w + 1.7, -2], [-4.8, -2], [b.w + 6, -2], [-9.8, b.h + 2.8], [b.w + 10.4, b.h + 2.8]].forEach(function (d) {
      x = b.x + d[0]; y = b.y + d[1]; for (i = -1, q = true; i <= 3 && q; i++) q = y > 4 && y < G.S.map.h - 2 && G.canStand(Math.floor(G.wrapX(x + i)), Math.floor(y)) && (i > 2 || G.tileAt(G.wrapX(x + i), y + 0.7) !== T.SHALLOW); if (q && !G.built('field').some(function (f) { return x > f.x - 4 && x < f.x + f.w + 1 && y > f.y - 0.5 && y < f.y + f.h + 1; })) l.push({ x: G.wrapX(x), y: y });          // the one who drives gets in where its front wheels stand, and the rest of it reaches to the right of that
    }); yards.set(t, { at: G.S.tick, l: l, S: G.S }); return l;
  }
  G.on('patched', function () { yards = new WeakMap(); });
  G.wheelSpot = function (t, k, n) { var l = yard(t), i = (PLACE[k] || [0])[n || 0]; return (i !== undefined && l[i]) || (n ? null : l[0]) || { x: t.camp.x + 2.5, y: t.camp.y + 2.5 }; };
  function goTo(s, near) { return ['go', Math.floor(s.x), Math.floor(s.y), 1, 1, near || 0]; }

  /* ================================================================ getting in, driving, getting out. js/40-mind.js: ['herd', what, id, ...] goes on until it returns 1, ['do', 'herd', what, ...] happens at once */
  function hitch(p, a, c) {                                                    // the animals are fetched and put in front of it
    var t = G.hereTown(), l, q; if (!c || c.by !== p.id || c.land !== t.id || c.st === 'road') return 1; if (c.st !== 'plan' && c.st !== 'stand') return 1;
    l = c.ids.map(G.beast).filter(function (b) { return b && b.land === t.id && !b.sick && (!b.with || b.with === p.id); }); if (!l.length && c.st === 'plan') l = teamOf(t, c.k, 1); if (c.st === 'plan' && (!l.length || !(t.stock[item(c)] >= 1)) && c.why === 'parade') mem(t).paraded = undefined; if (c.st === 'plan' && (!l.length || !(t.stock[item(c)] >= 1))) { drop(c); return 1; } if (!l.length) return 1;
    if (l.length < 2 && c.ids.length > 1) { teamOf(t, c.k, 1).forEach(function (b) { l.push(b); }); q = c.trip && H.party(c.trip); if (q) q.ids = q.ids.filter(function (id) { return c.ids.indexOf(id) < 0; }).concat(l.map(function (b) { return b.id; })); if (q && q.team) q.team = q.team.filter(function (id) { return c.ids.indexOf(id) < 0; }).concat(l.map(function (b) { return b.id; })); c.ids = l.map(function (b) { return b.id; }); }          // one of them is in front of a plow by now
    if (c.st === 'plan') G.addStock(item(c), -1); l.forEach(function (b) { b.with = p.id; b.st = 'pulling'; delete b.tied; }); H.touch(); c.st = 'wait'; c.x = r2(p.x); c.y = r2(p.y); c.who = []; c.since = G.S.tick; a.car = c.id; touch(); return 1;
  }
  /* Where somebody sits, seen from the one who drives: a little apart, or js/47-ways.js would think that they stand on each other's feet. */
  var SIT = [[0.34, 0], [-0.34, 0], [0, -0.28], [0.34, -0.28], [-0.34, -0.28], [0.1, 0.28], [0.44, 0.28], [-0.3, 0.28]];
  function along(p, c) { var q = person(c.by), i = Math.max(0, c.who.indexOf(p.id)); if (!q) return; p.x = G.wrapX(q.x + SIT[i % 8][0]); p.y = q.y + SIT[i % 8][1]; p.dir = q.dir; p.pose = 'sit'; p.tool = null; if (!(G.S.tick % 1)) { if (KIND[c.k].closed) up(p, 'warm', 0.3); up(p, 'rest', 0.05); up(p, 'joy', 0.04); } }
  function alight(p, c) { var i = c ? c.who.indexOf(p.id) : -1, s; if (i >= 0) { c.who.splice(i, 1); touch(); } s = G.acts.spot(p.x, p.y, 1, 12); if (s) { p.x = s.x + 0.5; p.y = s.y + 0.5; } p.pose = 'stand'; }
  function allOut(c) { c.who.slice().forEach(function (id) { var q = person(id); if (q) { alight(q, c); pleased(q, c, q.act || {}); } }); touch(); }          // the one who drives puts it away at once, and by then it has to have been good for something
  function near(p, x, y, r) { return Math.abs(G.dx(p.x, x)) <= r && Math.abs(p.y - y) <= r; }
  /* Nobody had time after all: back to the stable with it. */
  function nobody(p, a, c) { delete c.say; unmet(c); a.steps.splice(a.i + 1, 99, goTo(G.wheelSpot(G.hereTown(), item(c)), 1), ['do', 'herd', 'stabled', c.id]); a.label = fill(one('l_none'), { k: name(c) }); }
  var STEP = {
    /* Waiting until everybody is in it who is to come along, but not for ever. */
    load: function (p, a, s) {
      var c = car(s[2]), all; if (!c || c.by !== p.id || c.st === 'stand') return 1; p.pose = 'stand'; p.tool = null; if (c.st === 'war') { c.st = 'wait'; c.who = []; touch(); }
      all = c.guests.every(function (id) { var q = person(id); return !q || c.who.indexOf(id) >= 0 || q.town !== p.town || q.at || q.sick && c.trip; }); if (!all && ++a.n < (s[3] || 150) * Math.min(4, G.steps())) return 0; c.st = 'roll'; touch(); if (c.say) { if (!c.who.length) { nobody(p, a, c); return 1; } tell(c.say.k, G.hereTown(), c.say.o, c.say.gap, { who: c.say.who, what: item(c) }); delete c.say; } return 1;
    },
    /* To whoever is to be fetched, wherever they are by now. */
    fetch: function (p, a, s) {
      var c = car(s[2]), q, b, x, y; if (!c || c.by !== p.id) return 1; q = c.guests.map(person).filter(function (q) { return q && q.town === p.town && !q.at && !q.leaving && !(q.act && q.act.busy); })[0]; if (!q) return 1; b = q.in && G.byId(G.S.builds, q.in); x = b ? b.x + b.w / 2 : q.x; y = b ? b.y + b.h : q.y; a.far = (a.far || 0) + 1;
      if (near(p, x, y, b ? 2.5 + b.w / 2 : 4) || a.far > 6) return 1; b = b ? ['go', b.x, b.y, b.w, b.h, 2] : openNear(q.x, q.y, 3); if (!b) return 1; a.steps.splice(a.i, 0, b.x === undefined ? b : goTo(b, 2)); return 0;
    },
    /* To where it stands, and in, as soon as the animals are in front of it. */
    board: function (p, a, s) {
      var c = car(s[2]), q, x, y; if (!c || c.st === 'road' || c.who.indexOf(p.id) >= 0 || c.by === p.id) return 1; if (c.who.length >= KIND[c.k].seats || ++a.n > (s[3] || 190) * Math.min(4, G.steps())) return 1;
      q = c.st === 'plan' ? G.wheelSpot(G.hereTown(), item(c)) : { x: c.x, y: c.y }; x = Math.floor(q.x); y = Math.floor(q.y); if (!near(p, x + 0.5, y + 0.5, 2.2)) { a.walks = (a.walks || 0) + 1; if (a.walks > 7) return 1; a.steps.splice(a.i, 0, ['go', x, y, 1, 1, c.st === 'plan' ? 2 : 1]); return 0; }
      p.pose = 'stand'; p.tool = null; if (c.st !== 'wait' && c.st !== 'war') return c.st === 'roll' && c.why !== 'bus' ? 1 : 0; c.who.push(p.id); delete c.wish; a.car = c.id; touch(); return 1;
    },
    ride: function (p, a, s) { var c = car(s[2]), q; if (!c || c.who.indexOf(p.id) < 0) return 1; q = person(c.by); if (!q || q.at || c.st === 'stand') { alight(p, c); return 1; } along(p, c); if (c.why === 'bus' && a.off !== undefined && c.stop === a.off && c.st === 'wait') { alight(p, c); return 1; } return 0; },
    /* ---- a race ---- */
    line: function (p, a, s) { var r = G.raceIn(G.hereTown()), q; if (!r || r.id !== s[2]) return -1; p.pose = 'stand'; p.tool = null; q = at(r, 1.5); p.dir = heading(G.dx(p.x, q.x), q.y - p.y); return r.st === 'call' ? 0 : 1; },
    race: function (p, a, s) { var r = G.raceIn(G.hereTown()), e = r && r.id === s[2] && r.who.filter(function (q) { return q.p === p.id; })[0]; return e && r.st === 'run' && !e.end ? gallop(p, r, e) : 1; },
    look: function (p, a, s) {
      var r = G.raceIn(G.hereTown()), e, d = 1e9; if (!r || r.id !== s[2] || r.st === 'over' || p.need.food < 14 || p.need.water < 14) return 1; p.pose = 'stand'; p.tool = null;
      r.who.forEach(function (q) { var o = person(q.p), g = o ? G.dist(o.x, o.y, p.x, p.y) : 1e9; if (g < d) { d = g; e = o; } }); if (e) p.dir = heading(G.dx(p.x, e.x), e.y - p.y); if (r.st === 'run' && d < 9) { p.pose = 'dance'; if (!p.say && (G.beat() + p.id * 31) % 170 === 0) p.say = { icon: 'chariot', until: G.soon(34), kind: 'say' }; } return 0;
    }
  };
  function heading(dx, dy) { return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; }
  var DO = {
    hitchup: function (p, a, s) { return hitch(p, a, car(s[3])); },
    /* Somebody stands in front of a door and calls. Whoever is to come along comes out. */
    call: function (p, a, s) {
      var c = car(s[3]), wide; if (!c || c.by !== p.id) return 1; c.st = 'wait'; touch(); c.x = r2(p.x); c.y = r2(p.y); wide = s[4] || 14;
      c.guests = c.guests.filter(function (id) { var q = person(id); if (!q || q.town !== p.town || q.at || q.guest && !c.trip || q.leaving || (q.act && q.act.busy) || G.dist(q.x, q.y, p.x, p.y) > wide) return false; G.release(q); q.pose = 'stand'; q.act = act('drive', fill(one('in_' + c.why), slots(G.hereTown(), q, { d: p.name })), [['herd', 'board', c.id, 60], ['herd', 'ride', c.id], ['do', 'herd', 'alight', c.id]], { car: c.id, busy: true }); return true; });
      if (!c.guests.length) nobody(p, a, c); else if (!s[4]) a.steps.splice(a.steps.length - 3, 3, goTo({ x: p.x, y: p.y }, 1), a.steps[a.steps.length - 2], a.steps[a.steps.length - 3], a.steps[a.steps.length - 1]); return 1;          // and at the end back to that door, before it goes to the stable
    },
    alight: function (p, a, s) { var c = car(s[3]); if (c && c.who.indexOf(p.id) >= 0) alight(p, c); pleased(p, c, a); return 1; },
    /* The end of a ride: everybody gets out, and it is put away; or it is left standing, in a town that is not theirs. */
    unload: function (p, a, s) { var c = car(s[3]); if (c && c.by === p.id) allOut(c); return 1; },
    stabled: function (p, a, s) { var c = car(s[3]), t = G.hereTown(); if (!c || c.by !== p.id) return 1; allOut(c); if (c.home !== t.id) { leave(c, t); return 1; } c.trip = 0; back(c); if (p.skill) p.skill.farm = Math.min(100, (p.skill.farm || 0) + 0.3 * Math.max(0.05, G.share())); return 1; },
    parked: function (p, a, s) { var c = car(s[3]); if (c && c.by === p.id) { c.x = r2(p.x); c.y = r2(p.y); allOut(c); leave(c, G.hereTown()); } return 1; },
    stop: function (p, a, s) { var c = car(s[3]); if (c && c.by === p.id) { c.st = 'wait'; c.stop = s[4]; c.x = r2(p.x); c.y = r2(p.y); touch(); } return 1; },
    onward: function (p, a, s) { var c = car(s[3]); if (c && c.by === p.id) { c.st = 'roll'; delete c.stop; touch(); } return 1; },
    looked: function (p, a, s) { up(p, 'joy', 18); up(p, 'company', 14); return 1; }
  };
  var herdStep = G.herdStep, herdDo = G.herdDo;
  G.herdStep = function (p, a, s) { var f = STEP[s[1]]; return f ? f(p, a, s) : herdStep(p, a, s); };
  G.herdDo = function (p, a, s) { var f = DO[s[2]]; return f ? f(p, a, s) : herdDo(p, a, s); };
  /* What it was good for. */
  function pleased(p, c, a) {
    var w = c ? c.why : '', old = G.age(p) > 58; if (!w || a.glad) return; a.glad = 1;
    if (w === 'ride') { up(p, 'joy', 24); up(p, 'company', 26); up(p, 'rest', 10); if (p.sick) { p.sick = Math.max(G.S.tick + 30, Math.round(p.sick - DAY * 0.45)); p.health = Math.min(100, p.health + 8); note(p, 'air', 'carriage', slots(G.hereTown(), p)); } else if (old) note(p, 'oldride', 'carriage', slots(G.hereTown(), p)); }
    else if (w === 'sleigh') { up(p, 'joy', 30); up(p, 'warm', 20); up(p, 'company', 18); note(p, 'snowride', 'sleigh', slots(G.hereTown(), p)); } else if (w === 'hay') { up(p, 'joy', 34); up(p, 'company', 24); note(p, 'hayride', 'grain', slots(G.hereTown(), p)); } else if (w === 'bus') { up(p, 'rest', 12); up(p, 'company', 20); up(p, 'joy', 8); mem(G.hereTown()).rode = (mem(G.hereTown()).rode || 0) + 1; } else if (w === 'parade') up(p, 'joy', 20);
  }

  /* ================================================================ how fast */
  /* Between the houses. In a later age people hurry along paved streets anyway, and nobody races through a town: at most a tile and a half with every step. */
  function between(p, c, f) { var v = c.st === 'war' ? 1.35 : KIND[c.k].snow && G.snowHere(G.hereTown()) < 0.15 ? 0.6 : KIND[c.k].town, foot = 0.27 * (1 + 0.028 * G.level('travel')) * G.paceAt(Math.floor(p.x), Math.floor(p.y)) * f * 1.08; return v > 1 ? Math.min(v, Math.max(1, 1.4 / foot)) : v; }
  var cells = new Map(); G.on('loaded', function () { cells.clear(); });
  function landAt(x, y) { return G.landAt(P.wrap(x), y, 8); }
  function under(t) { var k = (t.x >> 3) + ',' + (t.y >> 3), q = cells.get(t.id); if (!q || q.k !== k) { if (cells.size > 90) cells.clear(); cells.set(t.id, q = { k: k, g: landAt(t.x, t.y) }); } return q.g; }
  function snowAt(t) { var l = t.legs && t.legs[t.leg], done = l && l.pts ? (t.i * 2 + 2) / l.pts.length : 0, q = done < 0.5 !== (t.st === 'back') ? town(t.home) : town(t.to); return G.snowHere(q || town(t.home)); }
  function paved(t) { return !!(G.pavedTo && t.to && G.pavedTo(t.home, t.to)); }
  function paceOf(c, t) {                                                      // on the road, compared with somebody on foot
    var K = KIND[c.k], l = c.ids.map(G.beast).filter(Boolean), f = l.length ? l.reduce(function (n, b) { return n + b.g.fast; }, 0) / l.length : 0.5, road = paved(t), snow = snowAt(t), v = (K.v + 0.9 * (f - 0.5)) * (l.length > 1 || c.k === 'hay' ? 1 : 0.86);
    if (K.closed) v += road ? 0.5 : G.knows(town(c.home), 'stone_path') ? 0.1 : 0; v *= K.snow ? (snow > 0.2 ? 1 : 0.42) : 1 - 0.35 * Math.min(1, snow); if (!K.snow && !road) v *= GROUND[under(t)] || 1; if (!K.snow && !road && /^(rain|storm)$/.test(t.over || '')) v *= 0.85; return Math.max(0.6, v);
  }
  /* A band of six with two chariots: whoever has to walk holds on to the rail, and they change places. */
  function party(t, l) {
    var n = 0, v = 9, r = H.party(t.id), all = Math.max(1, t.crew.filter(function (id) { return person(id); }).length), k; l.forEach(function (c) { n += 1 + c.who.length; v = Math.min(v, paceOf(c, t)); }); if (r) for (k in r.who) if (person(+k)) n++; n = Math.min(1, n / all + 0.2); return r2(1 + (v - 1) * n);
  }
  var tripRide = G.tripRide; G.tripRide = function (t) { var l = cars().length ? G.carsOn(t) : NONE; return l.length ? party(t, l) : tripRide ? tripRide(t) : 1; };
  /* For whoever fights in the open: js/49-meeting.js, js/49-war.js. */
  G.chariotsOf = function (t, place) {
    var l = G.carsOn(t).filter(function (c) { return c.k === 'chariot'; }), n = 0, g, all; if (!l.length) return { n: 0, force: 1, pace: G.tripRide(t) };
    l.forEach(function (c) { n += 1 + c.who.length; }); all = Math.max(1, t.crew.filter(function (id) { return person(id); }).length); g = place && place.x === undefined ? 1 : G._.chariotGround(place || t); if (place && place.walls) g *= Math.max(0, 1 - place.walls / 3);
    return { n: l.length, force: r2(1 + Math.min(1, n / all) * (0.58 * g - 0.08)), pace: party(t, l) };
  };
  /* How good a place is for them, 0 to 1: grass and steppe, not woods, not rock, and not after rain. */
  G._.chariotGround = function (q) { var g = OPEN[landAt(q.x, q.y)] || 0, w = G.skyAt ? G.skyAt(q.x, q.y) : ''; return r2(g * (/^(rain|storm)$/.test(w) ? 0.5 : /^(snow|blizzard)$/.test(w) ? 0.6 : 1)); };

  /* ================================================================ on a journey
     js/29-herds.js asks when a party gets ready (fitOut): r is what it has found for them so far, horses to ride or a wagon for the goods. work: the animals that have learned something. */
  var OFFICIAL = /^(half|post|wed|home|pact|join|leave|pupil|truce|row|between|coach|league)$/;
  G.hitchUp = function (t, r, home, crew, work) {
    var w = (t.word && t.word.k) || '', n = crew.filter(function (p) { return G.age(p) >= 3; }).length, heavy = 0, i, it, horses, k, rides, frail, c, by, use; if (r.car || !n || t.heist || t.rustle || t.sea || t.left || r.sell || /^(settle|dig|explore|fray)$/.test(t.why)) return;
    if (!['chariot', 'carriage', 'sleigh', 'stagecoach'].some(function (k) { return free(home, k) > 0; })) return; horses = work.filter(function (b) { return b.k === 'horse' && ready(b); }).sort(function (a, b) { return b.g.fast - a.g.fast || a.id - b.id; });
    if (t.why === 'war') { warCars(t, r, home, crew, horses); return; } if (/^(aid|cart|flee|guard)$/.test(w) || !horses.length) return;
    for (i in t.cargo) { it = G.item(i); heavy += t.cargo[i] * (it && (it.kind === 'raw' || it.kind === 'food') ? 1 : 0.3); } if (heavy > 12 && t.why !== 'coach') return;          // that is what a wagon is for
    k = t.why === 'coach' ? 'stagecoach' : G.snowHere(home) > 0.25 && G.snowHere(town(t.to) || home) > 0.12 && free(home, 'sleigh') > 0 ? 'sleigh' : 'carriage'; if (!(free(home, k) > 0)) k = 'carriage'; if (!(free(home, k) > 0) || n > KIND[k].seats + 1) return;
    rides = Object.keys(r.who).length > 0; frail = crew.some(function (p) { var a = G.age(p); return a < 10 || a > 55 || p.preg || p.sick; }); use = !rides || t.ask || frail || n > 2 || OFFICIAL.test(w) || k !== 'carriage' || G.snowHere(home) > 0.05 || G.warmth(home) < 45 || G.chance(0.35); if (!use) return;          // two young people would rather ride
    by = best(crew.filter(function (p) { return G.age(p) >= 14; }), function (p) { return (p.skill.farm || 0) * 0.3 + (p.job && /herder|trader/.test(p.job.k) ? 20 : 0) + (p.herds || 0) * 4 + (crew.length > 1 && p === crew[0] && OFFICIAL.test(w) && w !== 'coach' ? -60 : 0) + (w === 'coach' && p === crew[0] ? 200 : 0); }); if (!by) return;
    c = add(home, k, by.id, horses.slice(0, 2).map(function (b) { return b.id; }), { trip: t.id, guests: crew.filter(function (p) { return p !== by && G.age(p) >= 3; }).map(function (p) { return p.id; }) }); r.who = {}; r.ids = (r.good ? r.ids : []).concat(c.ids); r.team = c.ids.slice(); r.car = c.id; r.pack = 'car'; r.v = 1;
  };
  /* Two in each of them, and those who are left over ride, if there are horses for them. Whoever has learned to sit on a horse does not stand behind one anymore. */
  function warCars(t, r, home, crew, horses) {
    var n = Math.min(free(home, 'chariot'), Math.ceil(crew.length / 2), horses.length, 4), two = horses.length >= n * 2 ? 2 : 1, l, i, c, team = [], rest; if (n < 1 || saddles(home) || crew.length < 2) return;
    l = crew.slice(1).sort(function (a, b) { return (b.skill.farm || 0) + (b.herds || 0) * 6 - (a.skill.farm || 0) - (a.herds || 0) * 6 || a.id - b.id; }); l.unshift(crew[0]);          // the first of them is always in one: js/29-herds.js would have him lead the horses
    for (i = 0; i < n; i++) { c = add(home, 'chariot', l[i].id, horses.slice(i * two, i * two + two).map(function (b) { return b.id; }), { trip: t.id, guests: l[l.length - 1 - i] && l.length - 1 - i >= n ? [l[l.length - 1 - i].id] : [] }); team = team.concat(c.ids); r.car = r.car || c.id; }
    rest = l.filter(function (p) { return !cars().some(function (c) { return c.trip === t.id && (c.by === p.id || c.guests.indexOf(p.id) >= 0); }); }); r.who = {}; r.ids = team.slice(); horses.slice(n * two, n * two + rest.length).forEach(function (b, i) { r.who[rest[i].id] = b.id; r.ids.push(b.id); }); r.team = team; r.pack = 'car'; r.v = 1;
  }
  /* js/29-herds.js, before anybody goes to a horse: they go to where it stands, get in, and drive to the edge of the land together. Gives the act, or null if they have no place in one. */
  G.boardUp = function (p, a) {
    var t = G.trip(p.leaving), r, c, i, j, out, S = a && a.steps; if (!t || t.why === 'fray' || !S || !S.length || a.car || !Array.isArray(G.S.beasts)) return null; if (!cars().length && !['chariot', 'carriage', 'sleigh', 'stagecoach'].some(function (k) { return G.S.stock[k] >= 1; })) return null;
    r = H.party(t.id) || (t.st === 'gather' ? H.fitOut(t) : null); if (!r || !r.car) return null; c = cars().filter(function (q) { return q.trip === t.id && (q.by === p.id || q.guests.indexOf(p.id) >= 0); })[0]; if (!c || c.st === 'road' || c.land !== p.town) return null;
    if (c.by === p.id && (c.tries = (c.tries || 0) + 1) > 7) { if (c.st === 'plan') drop(c); return null; }
    for (j = S.length - 1; j >= 0 && !(S[j][0] === 'do' && S[j][1] === 'depart'); j--); out = j; if (j >= 0) while (j > 0 && S[j][0] !== 'go') j--;          // j: the way to the edge, if they are leaving now and do not only fetch their spears
    a.car = c.id; a.busy = true;
    if (c.by === p.id) { if (out >= 0) S.splice(j, 0, ['herd', 'load', c.id, 170]); if (c.st === 'plan' || c.st === 'stand') S.unshift(goTo(c.st === 'plan' ? G.wheelSpot(G.hereTown(), item(c), which(c)) : c, c.st === 'plan' ? 1 : 2), ['do', 'herd', 'hitchup', c.id]); if (out >= 0) a.label = fill(one(t.st === 'pack' ? 'l_back' : 'l_out'), { k: name(c) }); }
    else if (out >= 0) { S.splice(j, 0, ['herd', 'board', c.id, 240], ['herd', 'ride', c.id]); a.label = fill(one('l_in'), { k: name(c), d: (person(c.by) || { name: 'somebody' }).name }); }
    return a;
  };
  function which(c) { var l = cars().filter(function (q) { return q.st === 'plan' && item(q) === item(c); }), i = l.indexOf(c); return Math.max(0, Math.min(2, Math.floor(G.S.stock[item(c)] || 1) - 1 - i)); }          // several of a kind: not everybody goes to the same one
  function name(c) { return G.INV[item(c)] ? G.INV[item(c)].name.toLowerCase() : item(c); }

  /* Where they are, five times in a while. After js/29-herds.js has done the same for the animals. */
  function roads() {
    cars().slice().forEach(function (c) {
      var t, r, crew, out; if (!c.trip) return; t = G.trip(c.trip); if (G.mine && !G.owns(t ? G.tripAt(t) : 0)) return; if (!t) { over(c); return; }
      r = H.party(t.id); crew = t.crew.map(person).filter(Boolean); out = crew.filter(function (q) { return q.at === t.id; });
      if (c.st === 'plan') { if (out.length === crew.length || t.st !== 'gather') drop(c); return; }
      if (c.st === 'war' && t.inn && (t.racked || NONE).indexOf(c.by) >= 0) { if (r) r.ids = r.ids.filter(function (id) { return c.ids.indexOf(id) < 0; }); over(c); return; }          // his spear hangs in the stores again
      if (t.why === 'coach' && t.st === 'stay' && !t.mail && crew.length && crew[0].town === t.to) delivered(c, t, crew);          // where years fly by, a coach is there before anybody has looked up
      if (c.st !== 'road') {
        if (!crew.length || out.length < crew.length) return; if (c.st === 'stand' && c.land === c.home) { c.trip = 0; back(c); if (r) { delete r.car; delete r.team; } return; }          // nobody has come for it, and they are gone
        c.st = 'road'; c.land = 0; c.tries = 0; c.x = c.y = 0; c.who = c.guests.filter(function (id) { var q = person(id); return q && q.at === t.id; }); if (!person(c.by) || person(c.by).at !== t.id) c.by = crew[0].id; c.since = G.S.tick; touch(); return;
      }
      if (out.length || !r || !r.here || !crew.length) return; arrived(c, t, r, crew);
    });
  }
  function relead(c, p) { c.ids.map(G.beast).forEach(function (b) { if (!b || b.land !== c.land) return; b.with = p.id; b.st = 'pulling'; delete b.tied; }); H.touch(); }
  /* Over the edge of somebody's land. Those who have come to fight stay in it. Guests drive up to the houses. */
  function arrived(c, t, r, crew) {
    var p = person(c.by), o = town(r.here), s, l; if (!p || p.town !== r.here) p = crew.filter(function (q) { return G.age(q) >= 14; })[0] || crew[0]; c.by = p.id; c.guests = c.guests.filter(function (id) { return id !== p.id && person(id); }); c.land = r.here; c.x = r2(p.x); c.y = r2(p.y); c.who = []; c.since = G.S.tick; c.tries = 0;
    if (KIND[c.k].closed || c.k === 'sleigh') crew.forEach(function (q) { up(q, 'rest', 14); up(q, 'warm', 18); up(q, 'joy', 6); up(q, 'company', 20); }); if (t.why === 'coach') delivered(c, t, crew);
    if (t.why === 'war') { c.st = 'war'; relead(c, p); c.who = r.here === c.home ? [] : c.guests.filter(function (id) { var q = person(id); return q && q.town === r.here && !q.at; }); touch(); return; }
    c.st = 'stand'; touch(); if (flies() || r.here === c.home || (p.act && p.act.busy) || p.sick) return; s = guestSpot(o, p); if (!s) return; l = crew.filter(function (q) { return q !== p && c.guests.indexOf(q.id) >= 0 && !(q.act && q.act.busy); });
    G.release(p); p.act = act('drive', fill(one('l_come'), { o: low(o), k: name(c) }), [['do', 'herd', 'hitchup', c.id], ['herd', 'load', c.id, 26], goTo(s, 1), ['do', 'herd', 'parked', c.id]], { car: c.id, busy: true });
    l.forEach(function (q) { G.release(q); q.act = act('drive', fill(one('l_in'), { k: name(c), d: p.name }), [['herd', 'board', c.id, 40], ['herd', 'ride', c.id], ['do', 'herd', 'alight', c.id]], { car: c.id, busy: true, glad: 1 }); });
  }
  function guestSpot(o, p) { return inTown(o, function () { var l = yard(o), c = o.camp, s = best(l.filter(function (q) { return !cars().some(function (k) { return k.land === o.id && k.st === 'stand' && G.dist(k.x, k.y, q.x, q.y) < 3; }); }), function (q) { return -Math.abs(l.indexOf(q) - 9); }) || G.acts.spot(c.x, c.y, 6, 20); return s && G.dist(s.x, s.y, p.x, p.y) > 5 ? s : null; }); }
  /* The journey is over. Whoever drove brings it back to where it stands, and the others ride along to the houses; or, if nobody can, it is there. */
  function over(c) {
    var p = person(c.by), h = town(c.home), was = c.trip, l; c.trip = 0; if (c.st === 'plan') { drop(c); return; } l = c.guests; c.guests = [];
    if (!h || !p || flies() || G.mine && !G.owns(h) || p.at || p.town !== c.home || p.sick || p.leaving || (p.act && p.act.busy && p.act.car !== c.id) || p.pose === 'sleep' || G.date().t > C.NIGHT + 20) { back(c); return; }
    c.why = 'home'; c.land = h.id; c.st = 'stand'; c.x = r2(p.x); c.y = r2(p.y); c.who = []; c.since = G.S.tick; touch();
    inTown(h, function () {
      c.ids.map(G.beast).forEach(function (b) { if (b && b.land === h.id && b.with) H.free(b); }); G.release(p); p.pose = 'stand'; p.act = act('drive', fill(one('l_home'), { k: name(c) }), [['do', 'herd', 'hitchup', c.id], ['herd', 'load', c.id, 16], goTo(G.wheelSpot(h, item(c)), 1), ['do', 'herd', 'stabled', c.id]], { car: c.id, busy: true });
      l.map(person).forEach(function (q) { if (!q || q.at || q.town !== h.id || q.sick || (q.act && q.act.busy) || q.pose === 'sleep' || !near(q, p.x, p.y, 4)) return; c.guests.push(q.id); G.release(q); q.pose = 'stand'; q.act = act('drive', fill(one('l_in'), { k: name(c), d: p.name }), [['herd', 'board', c.id, 30], ['herd', 'ride', c.id]], { car: c.id, busy: true }); });
    });
  }
  /* Somebody has died. On the road another one takes the reins at once; between the houses the horses stop, and it stands there until it is fetched. */
  G.on('death', function (e) {
    var id = e && e.rec && e.rec.id; if (!id || !cars().length) return; cars().slice().forEach(function (c) {
      var i = c.who.indexOf(id), t, p; c.guests = c.guests.filter(function (x) { return x !== id; }); if (i >= 0) { c.who.splice(i, 1); touch(); } if (c.by !== id) return; if (c.st === 'plan') { drop(c); return; } if (c.st === 'stand') return;
      if (c.st === 'road') { t = G.trip(c.trip); p = best((t ? t.crew : NONE).map(person).filter(function (q) { return q && q.at === t.id; }), function (q) { return (G.age(q) < 14 ? -999 : 0) + (q.skill.farm || 0); }); c.ids.map(G.beast).forEach(function (b) { if (b && b.with === id) { if (p) b.with = p.id; else delete b.with; } }); if (p) { c.by = p.id; c.who = c.who.filter(function (x) { return x !== p.id; }); } H.touch(); touch(); return; }          // and if nobody is left, roads() sees to it
      if (c.st === 'war') { c.ids.map(G.beast).forEach(function (b) { if (b && b.with === id) H.free(b); }); H.touch(); return; } c.who.slice().forEach(function (x) { var q = person(x); if (q) { alight(q, c); if (q.act && q.act.car === c.id) G.release(q); q.pose = 'stand'; } }); c.who = []; c.st = 'stand'; c.since = G.S.tick; c.ids.map(G.beast).forEach(function (b) { if (b && b.with === id) H.free(b); }); H.touch(); touch();
    });
  });
  /* They are off: at once, for a short way is over in a moment when years fly by. And they have moved away for good: the horses and the carriage were only lent, and go home. */
  G.on('voyage', function (e) { var t = e && e.ship, r; if (t && e.what === 'leave' && !t.sea && cars().some(function (c) { return c.trip === t.id; })) { H.parties(); roads(); } if (!t || e.what !== 'home' || t.why !== 'move' || !cars().length) return; cars().slice().forEach(function (c) { if (c.trip !== t.id) return; r = H.party(t.id); if (r) r.ids = r.ids.filter(function (id) { return c.ids.indexOf(id) < 0; }); c.trip = 0; c.ids.map(G.beast).forEach(function (b) { if (b) H.home(b); }); back(c); }); });

  /* ================================================================ every tick, for each town */
  function look(c, t) {
    var p = person(c.by), ok, tr;
    if (c.st === 'plan') { ok = p && p.town === t.id && !p.at && G.S.tick - c.since < 700 && ((p.act && p.act.car === c.id) || (c.trip && p.leaving === c.trip)); if (!ok) drop(c); return; }
    if (c.st === 'stand') { if (!c.trip && G.S.tick - c.since > 100) back(c); return; } if (c.st === 'road') return;
    if (c.st === 'war') { tr = G.trip(c.trip); ok = tr && p && (p.at === c.trip || p.town === t.id && !p.sick && !(tr.fight && !(tr.fight.hp[p.id] > 0))); if (!ok && tr) { p = c.guests.map(person).filter(function (q) { return q && q.town === t.id && !q.sick && !q.at && !(tr.fight && !(tr.fight.hp[q.id] > 0)); })[0]; if (p) { letGo(c); c.by = p.id; c.who = []; c.guests = []; relead(c, p); touch(); ok = 1; } } }
    else ok = p && (p.at === c.trip && c.trip || p.town === t.id && !p.at && p.act && p.act.car === c.id);
    if (!ok) { c.idle = (c.idle || 0) + 1; if (c.idle > (p && c.trip && p.leaving === c.trip && p.town === t.id && !p.sick ? 45 : 5)) { delete c.idle; leave(c, t); } return; } if (c.idle) delete c.idle; if (p.at) return; c.x = r2(p.x); c.y = r2(p.y);          // between two errands nobody has anything in mind for a moment
    if (c.who.length) { ok = c.who.filter(function (id) { var q = person(id); return q && (q.at === c.trip && c.trip || q.town === t.id && !q.at && (c.st === 'war' ? !q.sick : q.act && q.act.car === c.id)); }); if (ok.length < c.who.length) { c.who = ok; touch(); } }
  }
  function tick(t) {
    var S = G.S, now = S.tick, l = cars(), r; if (now % 1 || !t) return; r = G.raceIn(t); if (r) racing(t, r); if (!l.length && !r) { if (now % 10 === 6) outings(t); return; }
    if (now % 5 === 2 && t === (G.mine ? G.mine.first : S.towns[0])) roads(); G.each(l, function (c) { if (c.land === t.id) look(c, t); }, back); if (now % 10 === 6) outings(t);
  }
  var plainTick = G.animalsTick; G.animalsTick = function () { plainTick(); tick(G.hereTown()); };
  /* What the two of them do in a fight: the one with the bow stands where the other one drives. js/49-war.js moves them, this keeps them together. */
  function together(p) {
    var c = G.carOf(p), q, t; if (!c) return; if (c.by === p.id) { q = p.act && p.act.steps && p.act.steps[p.act.i]; if (c.who.length && q && q[0] === 'war') { p.x = p.px; p.y = p.py; } return; }          // nobody steps aside for those who sit behind them
    if (c.st !== 'war') return; q = person(c.by); t = G.trip(c.trip); if (!q || q.at || q.town !== p.town || (t && t.fight && !(t.fight.hp[q.id] > 0))) return; p.x = G.wrapX(q.x + 0.34); p.y = q.y;
  }

  /* ================================================================ in a fight between the houses
     Where there is no wall in the way and the ground is open, whoever stands in a chariot is hard to reach and hits harder. */
  G.on('war', function (e) {
    var t = e && e.trip, f = t && t.fight, l, g; if (e.what !== 'fight' || !f || t.climb || t.hole || !cars().length) return; l = G.carsOn(t).filter(function (c) { return c.k === 'chariot'; }); if (!l.length || f.walls >= 3) return; g = openHere(town(t.to), t.exit) * (1 - f.walls / 3); if (g < 0.2) return;
    l.forEach(function (c) { [c.by].concat(c.who).forEach(function (id) { if (!(f.hp[id] > 0)) return; f.hp[id] += Math.round(22 * g); f.arms[id] = Object.assign({}, f.arms[id] || { w: 'stick', s: 0, h: 0, p: 0.5 }); f.arms[id].p = r2(f.arms[id].p + 1.5 * g); f.arms[id].car = 1; }); });
  });
  function openHere(o, e) { return !o || !e ? 0 : inTown(o, function () { var n = 0, s = 0, x, y, c = o.camp, i; for (i = 0; i < 40; i++) { x = Math.round(e.x + (c.x - e.x) * (i % 8) / 10 + (i % 5 - 2) * 2); y = Math.round(e.y + (c.y - e.y) * (i % 8) / 10 + (Math.floor(i / 8) - 2) * 2); n++; s += G.canStand(x, y) ? OPEN[G.tileAt(x, y)] || 0 : 0; } return s / n; }); }

  /* ================================================================ a race
     Two to four of them, a course around the houses, and everybody who has time stands beside it. */
  function openNear(x, y, r) { var i, j, d; x = Math.floor(x); y = Math.floor(y); for (d = 0; d <= r; d++) for (j = -d; j <= d; j++) for (i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d && y + j > 4 && y + j < G.S.map.h - 4 && x + i > 3 && x + i < G.S.map.w - 3 && G.canStand(x + i, y + j)) return { x: x + i, y: y + j }; return null; }
  /* Around the town and back to where it began: points one tile apart, or null where river and rock leave no room for it. */
  function course(t) {
    var c = t.camp, R, i, k, a, l, q, was, first, way, pts, len, out, n, m, x, y, bad;
    for (R = 19; R > 7; R -= 3) {
      l = []; for (i = 0; i < 12; i++) { a = i / 12 * 6.2832 + 0.3; q = openNear(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R * 0.74, 3); if (q) l.push(q); } if (l.length < 6) continue; pts = []; first = was = l[0]; bad = 0; l.push(first);
      for (i = 1; i < l.length; i++) { q = l[i]; way = q.x === was.x && q.y === was.y ? [] : G.path(was.x, was.y, { x: q.x, y: q.y, w: 1, h: 1, near: 0 }); if (!way || way.length / 2 > G.dist(was.x, was.y, q.x, q.y) * 1.7 + 5) { if (i === l.length - 1) { bad = 9; break; } bad++; continue; } for (k = 0; k < way.length; k += 2) pts.push([way[k] + 0.5, way[k + 1] + 0.5]); was = q; }
      if (bad > 4 || pts.length < 34) continue;
      for (k = 0; k < 5; k++) { n = pts.length; pts = pts.map(function (p, i) { var u = pts[(i + n - 1) % n], v = pts[(i + 1) % n], x = (u[0] + 2 * p[0] + v[0]) / 4, y = (u[1] + 2 * p[1] + v[1]) / 4; return G.canStand(Math.floor(x), Math.floor(y)) ? [x, y] : p; }); }          // nobody drives around a corner
      len = 0; n = pts.length; for (i = 0; i < n; i++) len += G.dist(pts[i][0], pts[i][1], pts[(i + 1) % n][0], pts[(i + 1) % n][1]); m = Math.round(len); out = []; k = 0; a = 0; for (i = 0; i < m; i++) { x = i * len / m; for (;;) { y = G.dist(pts[k][0], pts[k][1], pts[(k + 1) % n][0], pts[(k + 1) % n][1]); if (a + y >= x || k >= n - 1) break; a += y; k++; } y = y > 0 ? Math.min(1, (x - a) / y) : 0; q = pts[(k + 1) % n]; out.push(Math.round((pts[k][0] + (q[0] - pts[k][0]) * y) * 10) / 10, Math.round((pts[k][1] + (q[1] - pts[k][1]) * y) * 10) / 10); }
      /* it begins where there is room for everybody who wants to look */
      n = out.length / 2; bad = -1; first = 0; for (i = 0; i < n; i += 2) { m = 0; for (y = -2; y <= 3; y++) for (x = -5; x <= 5; x++) if (G.canStand(Math.floor(out[i * 2]) + x, Math.floor(out[i * 2 + 1]) + y)) m += G.sides(Math.floor(out[i * 2]) + x, Math.floor(out[i * 2 + 1]) + y) & 16 ? 1.1 : 1; a = (i + 4) % n; k = (i + n - 4) % n; m += G.dist(out[a * 2], out[a * 2 + 1], out[k * 2], out[k * 2 + 1]) * 1.5; if (m > bad) { bad = m; first = i; } }
      return out.slice(first * 2).concat(out.slice(0, first * 2));
    }
    return null;
  }
  function at(r, s) { var l = r.loop, n = l.length / 2, i, j, u; s = ((s % n) + n) % n; i = Math.floor(s); j = (i + 1) % n; u = s - i; return { x: l[i * 2] + (l[j * 2] - l[i * 2]) * u, y: l[i * 2 + 1] + (l[j * 2 + 1] - l[i * 2 + 1]) * u }; }
  function laneAt(r, s, lane) { var q = at(r, s), a = at(r, s - 1), b = at(r, s + 1), dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, o = (lane - (r.who.length - 1) / 2) * 0.95, x = q.x - dy / d * o, y = q.y + dx / d * o; if (!G.canStand(Math.floor(x), Math.floor(y))) { x = q.x; y = q.y; } return { x: x, y: y, dx: dx, dy: dy }; }
  function spareFolk(t, f) { return G.folk().filter(function (p) { var n = p.need; return !p.guest && !p.leaving && !p.sick && !p.at && p.pose !== 'sleep' && !p.carry && !(p.act && p.act.busy) && !(p.lost && p.lost.why) && !p.seek && n.food > 34 && n.water > 34 && n.rest > 26 && f(p); }); }
  function mayRace(t) { return free(t, 'chariot') > 1 && teamOf(t, 'chariot', 2).length > 1; }
  function callRace(t, want) {
    var o = mem(t), S = G.S, l, m, two, horses, loop, r, s; if (o.race || !mayRace(t)) return null; horses = teamOf(t, 'chariot', 8); l = spareFolk(t, function (p) { var a = G.age(p); return a >= 16 && a < 58 && !p.preg; }).map(function (p) { return [(want && p.id === want.by ? 90 : 0) + (p.skill.farm || 0) * 0.3 + (p.herds || 0) * 7 + p.trait.hardy * 24 + p.trait.playful * 10 + G.rnd() * 30, p]; }).sort(function (a, b) { return b[0] - a[0]; });
    m = Math.min(4, free(t, 'chariot'), horses.length, l.length); if (m < 2) return null; two = horses.length >= m * 2 ? 2 : 1; loop = course(t); if (!loop) { o.next = Math.round(G.inYears(2)); return null; }
    r = o.race = { id: G.id(), st: 'call', at: S.tick, until: S.tick + 420, laps: Math.max(1, Math.round((G.steps() > 2 ? 200 : 100) / (loop.length / 2))), loop: loop, who: [], seen: [], won: 0 };
    l.slice(0, m).forEach(function (q, i) {
      var p = q[1], c = add(t, 'chariot', p.id, horses.slice(i * two, i * two + two).map(function (b) { return b.id; }), { why: 'race' }), f = c.ids.reduce(function (n, id) { return n + G.beast(id).g.fast; }, 0) / c.ids.length; r.who.push({ p: p.id, c: c.id, s: -1.1 * (i >> 1) - 0.4, f: r2(0.92 + 0.13 * f + (p.skill.farm || 0) * 0.0006 + 0.05 * p.trait.hardy + 0.07 * G.rnd()), lane: i });
    });
    r.who.forEach(function (e, i) { var p = person(e.p), c = car(e.c); s = laneAt(r, e.s, i); s = openNear(s.x, s.y, 2) || s; G.release(p); p.pose = 'stand'; p.act = act('drive', fill(one('l_race'), {}), [goTo(G.wheelSpot(t, 'chariot', Math.max(0, Math.min(2, Math.floor(t.stock.chariot || 1) - 1 - i))), 1), ['do', 'herd', 'hitchup', c.id], ['do', 'herd', 'onward', c.id], goTo(s), ['herd', 'line', r.id], ['herd', 'race', r.id], goTo(G.wheelSpot(t, 'chariot'), 1), ['do', 'herd', 'stabled', c.id]], { car: c.id, busy: true }); });
    G.emit('race', { what: 'call', race: r, town: t }); return r;
  }
  function runs(e) { var p = person(e.p); return !e.end && p && p.act && p.act.car === e.c ? p : null; }
  /* Once a tick: are all of them at the line, and are all of them in? */
  function racing(t, r) {
    var o = mem(t), S = G.S, l = r.who.filter(runs), n;
    if (r.st === 'call') {
      if (l.length < 2 || S.tick > r.until) { r.st = 'over'; r.end = S.tick; l.forEach(function (e) { var c = car(e.c), p = person(e.p); if (p.act.steps[p.act.i] && p.act.steps[p.act.i][0] === 'herd') p.act.i += 2; }); return; }
      n = l.filter(function (e) { var p = person(e.p), s = p.act.steps[p.act.i]; return s && s[1] === 'line'; }).length; if (n === l.length && S.tick - r.at > (flies() ? 20 : 34) || n > 1 && S.tick - r.at > 170) { r.who.forEach(function (e) { var p = runs(e), s = p && p.act.steps[p.act.i]; if (!s || s[1] !== 'line') e.end = -1; }); r.st = 'run'; r.from = S.tick; r.until = S.tick + 330; G.emit('race', { what: 'starts', race: r, town: t }); } return;
    }
    if (r.st === 'run' && (!l.length || S.tick > r.until)) { r.st = 'over'; r.end = S.tick; } if (r.st === 'over' && S.tick - r.end > 40) { delete o.race; }
  }
  /* One step of one of them. Everybody has good stretches and bad ones, and whoever is behind does not give up. */
  function gallop(p, r, e) {
    var n = r.loop.length / 2, all = n * r.laps, top = 0, v, q, i, x, y, far; for (i = 0; i < r.who.length; i++) if (r.who[i].end !== -1) top = Math.max(top, r.who[i].s);
    v = 0.27 * (flies() ? 9 : 2.9) * e.f * (0.86 + 0.28 * G.hash(r.id, p.id, Math.floor(e.s / 6))) * (1 + Math.min(0.13, Math.max(0, top - e.s) * 0.012)) * (e.s > all - 14 ? 1 + 0.08 * p.trait.hardy : 1); e.s = r2(e.s + v); q = laneAt(r, Math.min(e.s, all + 1.5), e.lane); x = G.dx(p.x, q.x); y = q.y - p.y; far = Math.min(1, (v * 1.4 + 0.1) / (Math.sqrt(x * x + y * y) || 1)); p.x = G.wrapX(p.x + x * far); p.y += y * far; p.dir = heading(q.dx, q.dy); p.pose = 'walk'; p.tool = null;
    if (e.s < all) return 0; e.end = r.who.filter(function (x) { return x.end > 0; }).length + 1; if (!r.won) won(p, r); else { up(p, 'joy', 12); } return 1;
  }
  function won(p, r) {
    var t = G.hereTown(), o = mem(t), l = r.who.filter(function (e) { return e.p !== p.id && e.end !== -1; }).sort(function (a, b) { return b.s - a.s; }), q = l[0] && person(l[0].p), gap = l[0] ? r.loop.length / 2 * r.laps - l[0].s : 9, first = !book().told.raced, c = car(r.who.filter(function (e) { return e.p === p.id; })[0].c), b = c && c.ids.map(G.beast).filter(function (x) { return x && x.name; })[0];
    r.won = p.id; up(p, 'joy', 40); o.wins = o.wins || {}; o.wins[p.id] = (o.wins[p.id] || 0) + 1; o.raced = { t: G.S.tick, by: p.id, name: p.name, n: r.who.length, q: q ? q.name : '' }; if (b) { b.story = b.story || []; b.story.push({ t: G.S.tick, text: fill(one('s_won'), slots(t, p)) }); if (b.story.length > 4) b.story.splice(1, 1); }
    book().told.raced = 1; G.S.people.forEach(function (x) { if (x.town === t.id && x !== p && !x.at && r.seen.indexOf(x.id) >= 0) { up(x, 'joy', 12); G.bond(x, p, 2); } }); tell(first ? 'race1' : gap < 1.6 ? 'race_close' : o.wins[p.id] > 2 ? 'race_again' : 'race', t, slots(t, p, { q: q ? q.name : 'nobody', n: num(r.who.length), w: nth(o.wins[p.id]), b: b ? b.name : 'the horses', k: num(r.seen.length) }), 0, { who: [p.id].concat(q ? [q.id] : []), what: 'chariot', big: first });
    note(p, 'won', 'chariot', slots(t, p, { q: q ? q.name : 'nobody' })); if (q) note(q, 'second', 'chariot', slots(t, q, { q: p.name })); G.fx('star', p.x, p.y - 1.6); G.emit('race', { what: 'won', race: r, town: t, p: p });
  }

  /* ================================================================ through the town
     An outing: somebody hitches up, fetches whoever is to come along, and they go around. stops: places to pass by. wide: from so far away they come running to the stable, and everybody else is fetched at the door. */
  function drive(t, k, why, by, guests, stops, more) {
    var team = teamOf(t, k, k === 'hay' ? 1 : 2), c, S, spot, wide = why === 'sleigh' || why === 'hay' ? Math.min(60, 26 + 6 * G.steps()) : 0; if (!team.length) return null; c = add(t, k, by.id, team.map(function (b) { return b.id; }), Object.assign({ why: why, guests: guests.map(function (p) { return p.id; }) }, more)); spot = G.wheelSpot(t, item(c));
    S = [goTo(spot, 1), ['do', 'herd', 'hitchup', c.id]]; if (guests.length) { if (!wide) S.push(['herd', 'fetch', c.id]); S.push(['do', 'herd', 'call', c.id, wide], ['herd', 'load', c.id, wide ? 130 : 60]); } else S.push(['do', 'herd', 'onward', c.id]);
    stops.forEach(function (s) { S.push(s[0] === 'go' ? s : goTo(s, 2)); }); S.push(goTo(spot, 1), ['do', 'herd', 'unload', c.id], ['do', 'herd', 'stabled', c.id]);
    G.release(by); by.pose = 'stand'; by.act = act('drive', fill(one('l_' + why), { q: guests.length ? G.list(guests.slice(0, 2).map(function (p) { return p.name; })) : 'nobody', k: name(c) }), S, { car: c.id, busy: true }); G.emit('wheels', { what: why, town: t, car: c }); return c;
  }
  /* Places worth a look, once around: what stands there, the water, somebody they know. */
  function sights(t, n, far) { var c = t.camp, l = [], i, a = G.rnd() * 6.2832, q, was = c, way; for (i = 0; i < n + 3 && l.length < n; i++, a += 6.2832 / n) { q = openNear(c.x + Math.cos(a) * far * (0.75 + 0.35 * G.rnd()), c.y + Math.sin(a) * far * 0.72, 3); if (!q) continue; way = G.path(Math.floor(was.x), Math.floor(was.y), { x: q.x, y: q.y, w: 1, h: 1, near: 1 }); if (way && way.length < far * 5) { l.push(q); was = q; } } return l; }
  function driver(t, not) { return best(spareFolk(t, function (p) { var a = G.age(p); return a >= 16 && a < 64 && !p.preg && !(not && not.indexOf(p) >= 0) && !(t.rule && t.rule.head === p.id); }), function (p) { return (p.job && p.job.k === 'herder' ? 30 : 0) + (p.skill.farm || 0) * 0.3 + (p.herds || 0) * 5 + p.need.rest * 0.1 - (p.job && p.job.k !== 'herder' ? 6 : 0); }); }
  function pressed() { var j = G.jobs(), i; for (i = 0; i < j.length; i++) if (!j[i].done) return j[i].u >= 63; return false; }          // there is something to do that cannot wait
  var WET = /^(rain|storm|blizzard|hail)$/;
  /* Ten times in a while: is it time for something today? One outing at a time, and none while there is anything more urgent. */
  function outings(t) {
    var o, S = G.S, d = G.date(), stock = S.stock, l, by, h, k = null, w, snow; if (d.t < 60 || d.t > C.DUSK - 20 || !(stock.chariot || stock.carriage || stock.sleigh || stock.omnibus || stock.wagon || stock.cart) || !t.herd || G.folk().length < 5) return; if (!stock.chariot && !stock.carriage && !stock.sleigh && !stock.omnibus && !(d.season === 2 || d.season === 1)) return;
    o = mem(t); w = o.want; if (o.race || S.woe && S.woe.length && G.woeIn && G.woeIn(t) || (G.fightIn && G.fightIn(t)) || cars().some(function (c) { return c.land === t.id && !c.trip && real(c) && c.why !== 'home'; })) return;
    if (w && w.day !== undefined && d.days > w.day + 2) { delete o.want; w = null; }
    if (WET.test(S.sky.kind) && !(w && w.k !== 'race')) return; snow = G.snowHere(t);
    if (stock.chariot && d.t > 90 && d.t < (G.steps() > 2 ? 250 : 210) && snow < 0.35 && !(G.warOf && G.warOf(t)) && ((w && w.k === 'race') || (d.season !== 3 && o.next !== undefined && G.cal() >= o.next && G.folk().length > 7 && !pressed()))) { if (callRace(t, w)) { delete o.want; o.next = Math.round(G.inYears(flies() ? G.range(0.8, 1.5) : G.range(0.3, 0.6))); } else if (!w) o.next = Math.round(G.inYears(0.04)); if (o.race) return; } else if (o.next === undefined && stock.chariot > 1) o.next = Math.round(G.inYears(G.range(0.01, 0.08)));
    if ((o.fete === d.days || t.feast === d.days) && o.paraded !== d.days && d.t > 150 && (stock.chariot || stock.carriage)) { h = t.rule && person(t.rule.head); if (h && spareFolk(t, function (p) { return p === h; }).length && (by = driver(t, [h]))) { o.paraded = d.days; l = sights(t, 6, 13); k = stock.chariot && !(stock.carriage && G.age(h) > 58) ? 'chariot' : 'carriage'; if (l.length > 2 && drive(t, k, 'parade', by, [h], l, { say: { k: 'parade', o: slots(t, h, { d: by.name, k: G.an(k) }), gap: 5, who: [h.id, by.id] } })) return; k = null; } }
    if (w && w.k === 'ride') { l = spareFolk(t, function (p) { return p.id === w.by; }); by = l.length && driver(t, l); if (by) { k = snow > 0.25 && stock.sleigh && w.car !== 'chariot' ? 'sleigh' : w.car === 'chariot' && stock.chariot || !stock.carriage && stock.chariot ? 'chariot' : stock.carriage ? 'carriage' : null; if (!k) delete o.want; else if (drive(t, k, k === 'sleigh' ? 'sleigh' : 'ride', by, l, sights(t, 5, 14), { wish: w })) delete o.want; } return; }
    if (flies() || o.out === d.days || d.t < 80 || G.hash(t.id, d.days, 97) > 0.62 || pressed()) return;                                // not every day
    [busDay, snowDay, airDay, hayDay].some(function (f, i, l) { return l[(i + d.days + t.id) % 4](t, o, d, snow, stock); });          // another one first on every day
  }
  function snowDay(t, o, d, snow, stock) {
    var l, by; if (!(snow > 0.3) || !stock.sleigh) return false; l = spareFolk(t, function (p) { return G.age(p) >= 4 && p.need.joy < 88; }).sort(function (a, b) { return a.need.joy - b.need.joy; }); by = driver(t, l.slice(0, 1)); if (!by || !l.length) return false; l = kinFirst(l, 3, by); o.out = d.days;
    drive(t, 'sleigh', 'sleigh', by, l, sights(t, 5, 16), { say: { k: 'sleighday', o: slots(t, by, { q: l[0].name }), gap: 6, who: [by.id] } }); return true;
  }
  /* Those who are ill, those who cannot walk far anymore, and now and then whoever has to decide things: with a blanket, and slowly. */
  function airDay(t, o, d, snow, stock) {
    var l, by; if (!stock.carriage || snow > 0.4) return false; l = G.folk().filter(function (p) { return !p.guest && !p.at && !p.leaving && !(p.act && p.act.busy) && !p.carry && (p.sick ? d.t > 110 && !p.wound && p.need.food > 20 : (G.age(p) > 60 || (t.rule && t.rule.head === p.id && G.hash(p.id, d.days, 5) < 0.4)) && p.need.joy < 90 && p.pose !== 'sleep'); });
    if (!l.length) return false; l = [l[Math.floor(G.rnd() * l.length)]]; by = driver(t, l); if (!by) return false; o.out = d.days; drive(t, 'carriage', 'ride', by, l, sights(t, 4, 12), { say: { k: l[0].sick ? 'sickride' : 'oldday', o: slots(t, l[0], { d: by.name }), gap: 9, who: [l[0].id, by.id] } }); return true;
  }
  function hayDay(t, o, d, snow, stock) {
    var l, by; if (!(d.season === 2 || (d.season === 1 && G.hash(t.id, d.days, 98) < 0.3)) || snow || !(stock.wagon >= 1 || stock.cart >= 1) || !(t.herd.hay > 2 || stock.grain > 12)) return false; l = spareFolk(t, function (p) { return G.age(p) >= 3 && G.age(p) < 14; }).sort(function (a, b) { return a.need.joy - b.need.joy; }).slice(0, 4);
    if (l.length < 2 || !(by = driver(t, l))) return false; o.out = d.days; drive(t, 'hay', 'hay', by, l, sights(t, 4, 12), { of: stock.wagon >= 1 ? 'wagon' : 'cart', say: { k: 'hayday', o: slots(t, by, { n: num(l.length) }), gap: 8, who: [by.id] } }); return true;
  }
  function kinFirst(l, n, by) { var a = l[0]; return [a].concat(l.slice(1).filter(function (p) { return p !== by && (p.mate === a.id || p.mom === a.id || p.dad === a.id || a.mom === p.id || a.dad === p.id || (a.bond[p.id] || 0) > 30); }).slice(0, n - 1)); }

  /* ================================================================ once around the town, and it stops for everybody
     stop: at which of the stops it stands right now. Whoever would like to come along goes to one of them and waits: G.herdUrge, below. */
  function busDay(t, o, d, snow, stock) {
    var l, by, c, S, n, i, k, team; if (!stock.omnibus || snow > 0.2) return false; team = teamOf(t, 'omnibus', 2); if ( G.folk().length < 18 || team.length < 2 || d.t > 200 || !(by = driver(t))) return false; n = G.steps() > 2; l = sights(t, n ? 6 : 4, 15); if (l.length < 4) return false; o.out = d.days;          // where a day is short, it goes around once
   
    c = add(t, 'omnibus', by.id, team.map(function (b) { return b.id; }), { why: 'bus', stops: l.map(function (s) { return [s.x, s.y]; }) }); S = [goTo(G.wheelSpot(t, 'omnibus'), 1), ['do', 'herd', 'hitchup', c.id], ['do', 'herd', 'onward', c.id]]; for (k = n ? 3 : 1, n = l.length; k > 0; k--) for (i = 0; i < n; i++) S.push(goTo(l[i], 1), ['do', 'herd', 'stop', c.id, i], ['pose', 'stand', G.steps() > 2 ? 26 : 14], ['do', 'herd', 'onward', c.id]);
    S.push(goTo(G.wheelSpot(t, 'omnibus'), 1), ['do', 'herd', 'unload', c.id], ['do', 'herd', 'stabled', c.id]); G.release(by); by.act = act('drive', fill(one('l_bus'), {}), S, { car: c.id, busy: true }); tell('busday', t, slots(t, by), 12, { who: [by.id], what: 'omnibus' }); G.emit('wheels', { what: 'bus', town: t, car: c }); return true;
  }
  function takesBus(p, t) {
    var l = cars(), i, c, k, s, d, top = 1e9, n; for (i = 0; i < l.length && !(l[i].why === 'bus' && l[i].land === t.id && real(l[i])); i++); c = l[i]; if (!c || !c.stops || c.by === p.id || p.rode === G.date().days || c.who.length > 5 || !(p.need.rest < 66 || p.need.company < 60 || G.age(p) > 56) || G.date().t > C.DUSK - 40) return null;
    c.stops.forEach(function (q, j) { d = G.dist(p.x, p.y, q[0], q[1]); if (d < top) { top = d; k = j; } }); if (top > 14) return null; n = c.stops.length; s = (k + 2 + p.id % 2) % n;
    return { u: 58 + (66 - Math.min(66, p.need.rest)) * 0.5, act: function (q) { mem(t).bused = G.date().days; q.rode = G.date().days; return act('drive', fill(one('w_bus'), {}), [['go', c.stops[k][0], c.stops[k][1], 1, 1, 2], ['herd', 'board', c.id, 150], ['herd', 'ride', c.id], ['do', 'herd', 'alight', c.id]], { off: s, busy: true }); } };
  }
  var herdUrge = G.herdUrge;
  G.herdUrge = function (p, evening, night) {
    var t = G.hereTown(), r, s, u; if (!night && !evening && !p.guest && !p.sick && !p.leaving && cars().length) {
      r = G.raceIn(t); if (r && r.st !== 'over' && (r.st === 'run' || !flies()) && G.age(p) >= 3 && r.seen.length < 40 && r.seen.indexOf(p.id) < 0 && p.need.food > 24 && p.need.water > 24) {
        r.seen.push(p.id); if (G.chance(flies() ? 0.35 : 0.82)) { s = null; for (u = 0; u < 12 && !s; u++) { s = at(r, G.rnd() * 9 - 4.5); s = G.acts.spot(s.x, s.y, 4, 4); if (s && r.loop.some(function (v, i) { return !(i & 1) && Math.abs(v - s.x - 0.5) < 1.5 && Math.abs(r.loop[i + 1] - s.y - 0.5) < 1.3; })) s = null; } if (s) return { u: 88, act: function () { return act('watching', fill(one('l_look'), {}), [goTo(s), ['herd', 'look', r.id], ['do', 'herd', 'looked']]); } }; }
      }
      u = takesBus(p, t); if (u) return u;
    }
    return herdUrge ? herdUrge(p, evening, night) : null;
  };
  /* Something is celebrated: today, or tomorrow if it is late. */
  function fete(t) { var o; if (!t || !t.stock || !(t.stock.chariot >= 1 || t.stock.carriage >= 1)) return; o = mem(t); o.fete = G.date().days + (G.date().t > 200 ? 1 : 0); }
  G.on('rule', function (e) { fete(e && e.town); }); G.on('peace', function (e) { var q = e && e.tie; if (q && e.was !== undefined) { fete(town(q.a)); fete(town(q.b)); } }); G.on('work', function (e) { if (e && e.what === 'done' && e.work) fete(town(e.work.town)); });

  /* ================================================================ the stagecoach
     Between two towns with a post house that are good friends. It leaves every few weeks, takes along whoever has somebody over there, and the letters. */
  function has(t, id) { return !!t && (G.hasThing ? G.hasThing(t, id) : t.stock[id]) >= 1; }
  var FAR = 2600;
  function lines() {
    var S = G.S, W, k, q, a, b, i, l, old, way; if (!S.herds || !S.herds.wheels || S.towns.length < 2) return; W = S.herds.wheels;
    for (i = W.lines.length - 1; i >= 0; i--) {
      l = W.lines[i]; a = town(l.a); b = town(l.b); q = a && b && (S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)]; if (G.trip(l.trip)) continue; l.trip = 0; old = a && b && G.knows(a, 'car') && G.knows(b, 'car');
      if (!q || q.war || q.closed || old || !has(a, 'post_house') || !has(b, 'post_house') || !(a.stock.stagecoach >= 1) && !cars().some(function (c) { return c.home === a.id && c.k === 'stagecoach'; })) { if (a && b && l.n) tell(old ? 'line_old' : 'line_end', a, { a: low(a), b: low(b) }, 3, { what: 'stagecoach' }); W.lines.splice(i, 1); continue; } if (G.cal() >= l.next) depart(l, a, b, q);
    }
    if (W.lines.length >= S.towns.length) return;
    for (k in S.ties || {}) {
      q = S.ties[k]; a = town(q.a); b = town(q.b); if (!a || !b || q.war || q.row || q.closed || !(q.met > 0) || q.warmth < 55 || !has(a, 'post_house') || !has(b, 'post_house') || W.lines.some(function (l) { return l.a === a.id && l.b === b.id || l.a === b.id && l.b === a.id; })) continue;
      if (!(a.stock.stagecoach >= 1 && !W.lines.some(function (l) { return l.a === a.id; }))) { old = a; a = b; b = old; } if (!(a.stock.stagecoach >= 1) || W.lines.some(function (l) { return l.a === a.id; }) || G.knows(a, 'car') && G.knows(b, 'car') || inTown(a, function () { return teamOf(a, 'stagecoach', 2).length < 2; })) continue;
      if (W.told['way' + k] !== undefined && G.since(W.told['way' + k]) < 3) continue; way = G.roadTo(a, b); if (!way || way.k !== 'walk' || way.len > FAR) { W.told['way' + k] = S.tick; continue; }          // over the water, or too far for anybody to sit still: they look again in three years
      W.lines.push({ id: G.id(), a: a.id, b: b.id, by: 0, trip: 0, next: Math.round(G.cal() + DAY * 2), n: 0, since: S.tick }); return;
    }
  }
  function depart(l, a, b, q) {
    var S = G.S, way, crew, by, t, days; l.next = Math.round(G.cal() + DAY * G.range(5, 9)); if (S.trips.length > 8 + S.towns.length || G.snowHere(a) > 0.6 || S.trips.some(function (x) { return x.home === a.id && x.why === 'coach'; })) return;
    crew = inTown(a, function () { var f = G.ownFolk().filter(function (p) { return !p.at && !p.leaving && !p.sick && !p.preg && !p.post && p.need.food > 30 && !(p.act && p.act.busy) && !(p.lost && p.lost.why); }); if (f.length < 7 || teamOf(a, 'stagecoach', 2).length < 2) return null; by = f.filter(function (p) { return p.id === l.by && G.age(p) < 66; })[0] || best(f.filter(function (p) { var y = G.age(p); return y > 19 && y < 60 && !(a.rule && a.rule.head === p.id); }), function (p) { return (p.job && /herder|trader/.test(p.job.k) ? 30 : 0) + (p.skill.farm || 0) * 0.3 + (p.bother.travel || 0) * 0.3 + p.trait.curious * 12; }); return by ? [by].concat(visitors(a, b, f.filter(function (p) { return p !== by; }), flies() ? 1 : Math.min(3, Math.floor(f.length / 6)))) : null; });
    if (!crew) return; way = G.roadTo(a, b); if (!way || way.k !== 'walk' || way.len > FAR) { l.next = Math.round(G.inYears(0.5)); if (!l.n) book().lines.splice(book().lines.indexOf(l), 1); return; } t = G._voyage.start({ why: 'coach', town: a, to: b.id, crew: crew, road: way, word: { k: 'coach', line: l.id } }); t.title = 'The stagecoach from ' + low(a) + ' to ' + low(b);
    days = 14 + way.len / P.STEP * 1.6; l.by = crew[0].id; l.trip = t.id; l.next = flies() ? Math.round(G.inYears(G.range(0.8, 1.2))) : Math.round(G.cal() + DAY * days * G.range(0.9, 1.2)); l.last = l.at;          // while years fly by a lived day stands for six weeks, and nobody sits in a coach for that long
    l.at = Math.round(G.cal()); if (!l.n) tell('line', a, slots(a, crew[0], { a: low(a), b: low(b) }), 0, { who: [crew[0].id], what: 'stagecoach', big: !book().told.line }); book().told.line = 1; l.n++; G.emit('wheels', { what: 'coach', town: a, car: null, line: l });
  }
  /* Whoever has somebody over there, and has not seen them for the longest. */
  function visitors(a, b, f, n) {
    var there = G.S.people.filter(function (p) { return p.town === b.id && !p.guest && !p.at; }); return f.filter(function (p) { var y = G.age(p); return y > 13 && y < 78 && !p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 4; }); }).map(function (p) { var q = friend(p, there); return [q ? (p.bond[q.id] || 0) + (kin(p, q) ? 40 : 0) + G.rnd() * 20 - (p.went !== undefined && G.since(p.went) < 1 ? 60 : 0) : -1, p]; }).filter(function (x) { return x[0] > 14; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, n).map(function (x) { return x[1]; });
  }
  function kin(p, q) { return p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id || (p.mom && p.mom === q.mom) || p.mate === q.id; }
  function friend(p, there) { return best(there.filter(function (q) { return kin(p, q) || (p.bond[q.id] || 0) > 10; }), function (q) { return (p.bond[q.id] || 0) + (kin(p, q) ? 40 : 0); }); }
  /* It has come: letters, a visit, and the two towns think a little better of each other. */
  function delivered(c, t, crew) {
    var a = town(t.home), b = town(t.to), q = a && b && (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)], l = G.byId(book().lines, t.word && t.word.line), there, k, n = 0, first = null; if (!q || !crew.length || crew[0].town !== t.to || crew[0].at || t.mail) return; t.mail = 1; k = G.clamp(l && l.last ? (G.cal() - l.last) / DAY / 20 : 1, 0.6, 2.2); q.warmth = r2(G.clamp(q.warmth + 2.4 * k * G.clamp((100 - q.warmth) / 40, 0.1, 1), 0, 100));          // the best of friends do not become any better ones
    there = G.S.people.filter(function (p) { return p.town === b.id && !p.guest && !p.at; });
    crew.slice(1).forEach(function (p) { var f = friend(p, there); if (!f) return; p.went = G.S.tick; up(p, 'joy', 20); up(p, 'company', 34); up(f, 'joy', 20); up(f, 'company', 30); G.bond(p, f, 9); G.bond(f, p, 9); note(p, 'visit', 'stagecoach', slots(b, p, { q: f.name })); note(f, 'visited', 'stagecoach', slots(b, f, { q: p.name })); first = first || [p, f]; });
    G.S.people.forEach(function (p) { var id, f; if (p.town !== a.id && p.town !== b.id || p.at) return; for (id in p.bond) if (p.bond[id] > 8 && (f = person(+id)) && f.town !== p.town && (f.town === a.id || f.town === b.id)) { p.bond[id] = r2(Math.min(100, p.bond[id] + 2.2 * k)); n++; } });
    if (l) l.letters = (l.letters || 0) + n; if (first) tell('coach', b, slots(b, first[0], { q: first[1].name, a: low(a) }), 6, { who: [first[0].id, first[1].id], what: 'stagecoach' }); G.emit('wheels', { what: 'mail', town: b, car: c });
  }

  /* ================================================================ how many they want
     js/50-things.js keeps one or two of everything. Of these a town makes as many as it has a use for: G.canCook says no there, and here is how many. */
  function wanted(t, k, n) {
    var h = G.beastsOf(t).filter(function (b) { return b.k === 'horse' && b.can >= 1; }).length, war = G.threatened && G.threatened(t); if (!h) return 0;
    return k === 'chariot' ? (saddles(t) ? (n > 13 ? 2 : 0) : Math.min(war ? 4 : n > 24 ? 3 : 2, Math.ceil(h / (war ? 1 : 2)) + 1)) * (G.knows(t, 'car') ? 0 : 1) : k === 'carriage' ? (G.knows(t, 'car') ? 0 : 1 + (n > 22 && h > 3 ? 1 : 0)) : k === 'sleigh' ? (G.climateOf(t).zone !== 'equator' && G.climateOf(t).w > 0.28 ? 1 : 0) : k === 'stagecoach' ? (G.built('post_house').length && G.S.towns.length > 1 && h > 1 && !G.knows(t, 'car') ? 1 : 0) : n > 17 && h > 1 && !G.knows(t, 'car') ? 1 : 0;
  }
  G._.wheelsWanted = wanted;

  /* ================================================================ what the cards say */
  function others(c, p) { return [c.by].concat(c.who).filter(function (id) { return id !== p.id; }).map(person).filter(Boolean).map(function (q) { return q.name; }); }
  function inA(c) { return c.k === 'chariot' ? 'in a chariot' : c.k === 'hay' ? 'on top of the hay' : 'in ' + (KIND[c.k].line ? 'the ' + c.k : G.an(c.k)); }
  G.carWords = function (p) {
    var c = G.carOf(p), t = c && c.st === 'road' ? G.trip(c.trip) : null, l, w; if (!c || (t && (t.camp || t.st === 'stay'))) return null; l = others(c, p); w = (c.by === p.id ? 'Driving ' + (KIND[c.k].line ? 'the ' + c.k : G.an(item(c))) : G.cap(inA(c))) + (l.length ? ' with ' + (l.length > 3 ? l.slice(0, 2).join(', ') + ' and ' + num(l.length - 2) + ' more' : G.list(l)) : ''); if (t) w += t.st === 'back' ? ', on the way back to ' + low(town(t.home)) : t.to ? ', on the way to ' + low(town(t.to)) : ''; return w + '.';
  };
  /* Beside the stable: what there is, and what is on the road. */
  function yardWords(t) {
    var here = [], out = [], many = 0; ['chariot', 'carriage', 'sleigh', 'stagecoach', 'omnibus'].forEach(function (k) {
      var l = cars().filter(function (c) { return c.home === t.id && real(c) && item(c) === k; }), away = l.filter(function (c) { return c.land !== t.id; }).length, n = Math.floor(t.stock[k] || 0) + l.length - away, w = G.INV[k].name.toLowerCase(), all = w + (/ch$|s$/.test(k) ? 'es' : 's'); if (n) here.push(n === 1 ? G.an(k) : num(n) + ' ' + all); if (n > 1 && here.length === 1) many = 1; if (away) out.push(away > 1 ? num(away) + ' ' + all : n ? 'one ' + w : 'the ' + w);
    });
    return (here.length ? 'Beside the stable there ' + (many ? 'are ' : 'is ') + G.list(here) + '.' : '') + (out.length ? (here.length ? ' ' : '') + G.cap(G.list(out)) + (out.length > 1 || /^(two|three|four)/.test(out[0]) ? ' are' : ' is') + ' on the road.' : '');
  }
  var herdWords = G.herdWords; G.herdWords = function (t) { var w = herdWords(t), s = yardWords(t), o = seen(t), l; if (s) w.push(s); if (o && o.raced && G.since(o.raced.t) < 12) w.push(o.raced.name + ' won the last race.'); l = G.S.herds && G.S.herds.wheels && G.S.herds.wheels.lines.filter(function (q) { return (q.a === t.id || q.b === t.id) && q.n; })[0]; if (l) w.push('The stagecoach goes to ' + low(town(l.a === t.id ? l.b : l.a)) + ' and back.'); return w; };

  /* ================================================================ whispers: "Hold a race", "Go to Goldmead by carriage", "Take a ride in the sleigh". Before those of js/29-herds.js, which would look for a horse */
  var RIDE = '(carriage|coach|stagecoach|chariot|chariots|sleigh|omnibus|bus)', herdHints = G.herdHints, herdIdeas = G.herdIdeas;
  G.herdHints = function (kind, X) {
    function here(p) { return G.homeTown && (p.at || p.guest) ? G.homeTown(p) : G.townOf(p); } function say(k) { return function (p, h) { return h.went || words(k); }; }
    kind('race', { only: 1, re: / (race|races|racing|derby) /, not: / (human race|foot race|against time|run a race) /, ready: function () { return true; }, o: function (p) { return { t: low(here(p)) }; }, no: function (p) { var t = here(p), n = free(t, 'chariot') + G._.cars(t).filter(function (c) { return c.k === 'chariot'; }).length; return G.age(p) < 12 ? words('h_small') : !n ? words(t.known.chariot ? 'h_none' : 'h_what') : n < 2 ? words('h_one') : teamOf(t, 'chariot', 2).length < 2 && !G._.cars(t).length ? words('h_horses') : null; }, get say() { return words('h_say'); },
      act: function (p) { return G.acts.make('whisper', 'Telling everybody that there will be a race', [G.acts.toPile(), ['whisper', 'wave', 40], ['do', 'whisper']], { hint: 1 }); }, did: say('h_did'), after: function (p) { mem(here(p)).want = { k: 'race', by: p.id, day: G.date().days }; up(p, 'joy', 10); } });
    kind('bycar', { only: 1, re: new RegExp(' (by|in|with|on|take|use|ride|rides|riding|drive|go) (a |an |the |your |his |her |another |some )?(nice |new |old |fast )?(ride (in|on) (a |an |the |your )?)?' + RIDE + ' '), not: / (build|make|invent|steal|sell) /, ready: function (h, w) { h.land = h.to; h.car = / chariot/.test(w) ? 'chariot' : 'carriage'; return true; }, o: function (p, h) { return { t: h.land ? low(town(h.land)) : low(here(p)) }; },
      no: function (p, h) { var t = here(p); return G.age(p) < 6 ? words('h_small') : !['carriage', 'sleigh', 'chariot', 'stagecoach'].some(function (k) { return t.stock[k] >= 1; }) && !G._.cars(t).length ? words('c_none') : !teamOf(t, 'carriage', 1).length && !G._.cars(t).length ? words('h_horses') : null; }, get say() { return words('c_say'); },
      act: function (p, h) { var t = here(p), o = h.land && town(h.land), r, m = person(p.mate), crew = [p]; if (o && o !== t) { if (!G.sendOut) return null; if (m && m.town === p.town && !m.at && !m.leaving && !m.guest && !m.sick && !m.preg && (p.bond[m.id] || 0) > 40 && !(p.kids || NONE).some(function (id) { var k = person(id); return k && G.age(k) < 4; })) crew.push(m); r = G.sendOut(t, crew, { to: o.id }); if (!r) return null; r.ask = 1; h.went = words('c_to'); return X.gone(p); } return G.acts.make('whisper', 'Asking whether somebody would drive', [G.acts.toPile(), ['whisper', 'look', 34], ['do', 'whisper']], { hint: 1 }); },
      did: say('c_did'), after: function (p, h) { if (!h.land) mem(here(p)).want = { k: 'ride', by: p.id, day: G.date().days, car: h.car }; } });
    if (herdHints) herdHints(kind, X);
  };
  G.herdIdeas = function (p, add) { var t = G.hereTown(), o; if (herdIdeas) herdIdeas(p, add); if (mayRace(t) && !G.raceIn(t)) add(2, 'Hold a race'); else if (G.INV.chariot && G.S.known.bridle && !G.S.known.chariot && !saddles(t)) add(1.7, 'Build a chariot'); if (t.stock.carriage >= 1 && teamOf(t, 'carriage', 1).length) { o = G.S.towns.filter(function (q) { return q !== t; })[p.id % Math.max(1, G.S.towns.length - 1)]; add(1.7, o ? 'Go to ' + low(o) + ' by carriage' : 'Take a ride in the carriage'); } };

  /* ================================================================ fitted into the rest, once everything is there */
  function fitIn() {
    var gearPace = G.gearPace, live = G.live, inUse = G.inUse, whoHas = G.whoHas, canCook = G.canCook, thingJobs = G.thingJobs, doing = G.doing, tripDoing = G.tripDoing, daily = G.voyagesDaily;
    if (gearPace) G.gearPace = function (p) { var f = gearPace(p), c = cars().length ? G.carOf(p) : null; return c && c.by === p.id && (c.st === 'roll' || c.st === 'war' || c.st === 'wait') ? f * between(p, c, f) : f; };
    if (live) G.live = function (p) { live(p); if (cars().length) together(p); };
    if (inUse) G.inUse = function (t) { var o = inUse(t), l = cars(), n = null, i; for (i = 0; i < l.length; i++) if (l[i].home === t.id && real(l[i])) { if (!n) n = Object.assign({}, o); n[item(l[i])] = (n[item(l[i])] || 0) + 1; } return n || o; };          // out, and not missing
    if (whoHas) G.whoHas = function (t, id) { var l = whoHas(t, id); cars().forEach(function (c) { var p; if (c.home === t.id && real(c) && item(c) === id && (p = person(c.by)) && l.indexOf(p) < 0) l.push(p); }); return l; };
    if (canCook) G.canCook = function (q) { return !(q && q.wheels) && canCook(q); };
    if (thingJobs) G.thingJobs = function (t, keep, need) { thingJobs(t, keep, need); var n = G.ownFolk().length; if (n > 5) G.WHEELITEMS.forEach(function (k) { var w, first; if (!G.S.known[k] || (canCook && !canCook(G.INV[k])) || !(w = wanted(t, k, n))) return; first = !((G.S.stock[k] || 0) + G._.cars(t).filter(function (c) { return item(c) === k; }).length >= 1); keep(k, first ? 1 : w, first || (k === 'chariot' && w > 3) ? 29 : 23); }); };          // the first one as soon as there is a hand free: it is made once, and then it is there
    if (doing) G.doing = function (p) { return (cars().length && p.at && G.carWords(p)) || doing(p); };
    if (tripDoing) G.tripDoing = function (t) { var s = tripDoing(t), l = cars().length ? G.carsOn(t) : NONE; if (!l.length || t.st !== 'out' && t.st !== 'back' || t.camp) return s; return s.replace(/\.$/, '') + (l[0].k === 'chariot' ? ', with ' + (l.length > 1 ? num(l.length) + ' chariots' : 'a chariot') : ', in ' + (t.why === 'coach' ? 'the stagecoach' : G.an(l[0].k))) + '.'; };
    if (daily) G.voyagesDaily = function (step) { daily(step); if (step === G.S.towns.length + 3) lines(); }; G.voyagesDaily.ahead = daily.ahead;
  }
  G.on('loaded', function () { if (!late) { late = true; fitIn(); G.on('loaded', function () { yards = new WeakMap(); if (G.S && Array.isArray(G.S.beasts)) book(); touch(); }); } });          // the second one is called after js/29-herds.js has made room for its animals
  G._.wheels = { planned: planned, cars: cars, add: add, back: back, drop: drop, hitch: hitch, course: course, callRace: callRace, racing: racing, drive: drive, lines: lines, depart: depart, wanted: wanted, paceOf: paceOf, party: party, yard: yard, roads: roads, mem: mem, book: book, free: free, teamOf: teamOf, outings: outings, sights: sights, driver: driver, openHere: openHere, saddles: saddles, fete: fete, laneAt: laneAt, busDay: busDay };          // for tests
})();
