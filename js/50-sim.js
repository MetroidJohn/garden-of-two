/* Garden of Two — the turning of the world: days and seasons, weather, fields, homes, dreams, words, and saving. */
(function () {
  'use strict';
  /* Everything on four legs or wheels, as often in a tick as people take a step. For the picture they come from where they were before all of it. */
  function beasts() {
    var n = G._.strides(), far = 6 + n * 1.5, l, k, a, from; if (n < 2) { G.animalsTick(); return; } l = G.S.animals.concat(G.S.beasts || []); from = l.map(function (a) { return [a.x, a.y]; });
    while (n--) G.animalsTick(); for (k = 0; k < l.length; k++) { a = l[k]; if (a.px !== undefined && Math.abs(a.x - from[k][0]) < far) { a.px = from[k][0]; a.py = from[k][1]; } }
  }
  var C = G.C;
  function known(id) { return !!G.S.known[id]; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function has(id) { return G.S.stock[id] || 0; }
  function many(id) { return low(G.nameOf(id, 2)); }

  /* ------------------------------------------------------------ a new world */
  G.newWorld = function (o) {
    o = o || {};
    var seed = (o.seed === undefined ? 1 : o.seed) | 0, S, c, her, him, her2, him2, all, spot, home;
    S = G.S = G.cast('world', {
      v: 1, cal: [[0, 0, 1]], flow: 1, pace: o.pace === undefined ? 1 : o.pace, seed: seed, rng: seed ^ 0x5f3759df, tick: 20, next: 1, map: null, sky: { kind: 'clear', until: C.DAY + 60 },
      nodes: [], animals: [], builds: [], people: [], gone: [], stock: {}, known: {}, projects: [], custom: {}, pool: [], asks: [], trials: [], log: [], talks: [], thoughts: [], faiths: [], sides: [], meets: [], grudges: [], feuds: [], frays: [], idols: [], causes: [], rite: null, towns: [], ships: [], lands: [], trips: [], ties: {}, wars: [], trod: {},
      found: {}, shelved: {}, worn: {}, seasons: {}, nextIdea: Math.round(130 / Math.min(3, C.STEPS)), nextOwn: C.DAY * 3, nextAsk: C.DAY * 6
    });
    G.makeMap(seed); if (G.P) { G.P.home(S.map, S.seed); G.refreshGrid(); }
    c = S.map.camp;
    home = newTown('The Garden', c, S.stock, S.projects); home.map = S.map; home.nodes = S.nodes; home.animals = S.animals; home.cx = home.cy = 0;
    G.enterTown(home);
    if (G.refreshGrid) G.refreshGrid();
    S.builds.push({ id: G.id(), k: 'stock', x: c.x + 2, y: c.y - 2, w: 2, h: 1, tick: 0, by: null, v: 0.5, state: 0, town: home.id });
    her = G.newPerson({ name: o.her || 'Wren', sex: 'f', age: 20 + G.rnd() * 2, x: c.x - 0.5, y: c.y - 0.5, from: 'garden' });
    him = G.newPerson({ name: o.him || 'Ash', sex: 'm', age: 20 + G.rnd() * 3, x: c.x + 1.5, y: c.y - 0.5, from: 'garden' });
    her2 = G.newPerson({ name: o.her2, sex: 'f', age: 20 + G.rnd() * 2, x: c.x - 1.5, y: c.y + 0.5, from: 'garden' });
    him2 = G.newPerson({ name: o.him2, sex: 'm', age: 20 + G.rnd() * 3, x: c.x + 2.5, y: c.y + 0.5, from: 'garden' });
    all = [her, him, her2, him2]; home.founders = all.map(function (p) { return p.id; });
    [[her, him], [her2, him2]].forEach(function (two) { two[0].mate = two[1].id; two[1].mate = two[0].id; two[0].bond[two[1].id] = two[1].bond[two[0].id] = 88; }); G.familyChanged();
    all.forEach(function (p) { fit(p); spot = { x: Math.floor(p.x), y: Math.floor(p.y) }; p.px = p.x; p.py = p.y; });
    [her, her2].forEach(function (p) { p.dir = 3; p.bother = { craft: 10, rest: 8 }; }); [him, him2].forEach(function (p) { p.dir = 2; p.bother = { craft: 12, carry: 6 }; });
    all.forEach(function (p, i) { all.slice(i + 1).forEach(function (q) { if (!p.bond[q.id]) p.bond[q.id] = q.bond[p.id] = 20; }); });
    G.refreshGrid();
    G.reveal(c.x, c.y, 13); G._.firstMorning([[her, him], [her2, him2]]);
    G.log('start', her.name + ' and ' + him.name + ', and ' + her2.name + ' and ' + him2.name + ', woke in the garden with nothing at all.', { who: home.founders.slice(), big: true });
    G.emit('loaded');
    return S;
  };
  function newTown(name, camp, stock, projects) {
    var t = G.cast('town', { id: G.id(), name: name, x: camp.x, y: camp.y, camp: { x: camp.x, y: camp.y }, founded: G.S.tick, founders: [], stock: stock || {}, projects: projects || [] });
    G.S.towns.push(t);
    if (G.focus === undefined || G.S.towns.length === 1) G.focus = t.id;
    return t;
  }
  G.newTown = newTown;
  G.town = function (id) { return G.byId(G.S.towns, id) || G.S.towns[0]; };
  G.townOf = function (p) { return G.town(p.town); };
  G._.townNear = function (x, y) { var best = null, bd = 1e9; G.S.towns.forEach(function (t) { var d = G.dist(x, y, t.x, t.y); if (d < bd) { bd = d; best = t; } }); return best; };
  /* Which town the panels are talking about. */
  G.focusTown = function (id) { var t = G.town(id); if (t.id === G.focus) return; G.focus = t.id; G.enterTown(t); if (G.P) G.P.home(G.S.towns[0].map, G.S.seed, true); G.emit('focus', { town: t }); };
  /* Whatever a person needs that their maker did not give them. */
  function fit(p) {
    if (p.town === undefined) { var mom = p.mom && G.byId(G.S.people, p.mom); p.town = mom ? mom.town : G.S.towns[0].id; G.folkChanged(); }
    if (!G.byId(G.S.towns, p.town)) p.town = G.S.towns[0].id;
    if (p.guest && !(G.trip && G.trip(p.guest))) p.guest = null;
    if (p.at && !(G.trip && G.trip(p.at))) { p.at = null; p.act = null; }
    if (!p.day) p.day = { trips: {}, steps: 0 };
    for (var sk in p.skill) if (!(p.skill[sk] >= 0)) p.skill[sk] = 0;          // older worlds can hold a skill that is not a number
    p.bother = p.bother || {}; p.made = p.made || []; p.bond = p.bond || {}; p.kids = p.kids || [];
    if (p.in === undefined) p.in = null; if (p.head === undefined) p.head = null; if (p.feet === undefined) p.feet = null;
    if (p.dream === undefined) p.dream = null; if (p.act === undefined) p.act = null; if (!p.wear) p.wear = { id: 'leaf', since: G.S.tick };
    if (p.lessons === undefined) p.lessons = 0;
    if (p.faith === undefined) p.faith = null; if (p.wonder === undefined) { p.wonder = 0; p.doubt = 0; }
  }

  /* ------------------------------------------------------------ one tick
     Everybody and everything has its turn, whatever happens to somebody else: what goes wrong in one part, one chore or one person is told to js/05-faults.js, and the next one goes on. */
  function part(f, a, t) { if (f) try { f(a); } catch (e) { G.fault(e, t || 'a part of the day'); G.enterTown(t || G.town(G.focus)); } }          // t: the town whose chore it is
  /* Whoever stumbles drops what they were doing and thinks again. Whoever stumbles for the third time lives simply for a few hours, and longer each time: eating, drinking, sleeping, and otherwise taking it slowly. If even that goes wrong
     they are at home again with empty hands, and at the very last they lie down until tomorrow. {n: how often in their usual life, low: how often in the simple one, at: when it was, until: how long they live simply, still} by id. It is no
     part of the world: whoever opens a saved one begins without it. */
  var falls = new Map(), HOUR = C.DAY / 24; G.on('loaded', function () { falls.clear(); }); G._.falls = falls;
  function step(p, town) {
    var q, plain = false; try {
      if (falls.size && (q = falls.get(p.id))) { if (G.S.tick < q.until) plain = true; else if (G.S.tick - Math.max(q.at, q.until) > C.DAY / 2) falls.delete(p.id); }
      if (!plain) G.live(p); else if (q.still) { p.px = p.x; p.py = p.y; } else { if (!p.act) p.act = G._.plainly(p); G._.plainLive(p); }
    } catch (e) { G.fault(e, p); stumble(p, town, plain); }
  }
  function stumble(p, town, plain) {
    var now = G.S.tick, q = falls.get(p.id); if (!q) falls.set(p.id, q = { n: 0, low: 0, at: now, until: 0, still: false }); q.at = now; G.enterTown(town);
    try { G.release(p); } catch (e) { p.act = null; p.in = null; p.carry = null; p.tool = null; } p.pose = 'stand';
    if (!plain) { q.low = 0; q.still = false; if (++q.n > 2) q.until = now + HOUR * Math.min(12, q.n); return; }
    if (++q.low > 3) { p.boat = p.shore = p.ride = p.lost = p.seek = p.posy = p.hint = undefined; p.carry = p.in = p.say = null; p.x = p.px = town.camp.x + 0.5; p.y = p.py = town.camp.y + 1.5; }
    if (q.low > 6) { q.still = true; q.low = 0; q.until = now + C.DAY; }
  }
  /* A mistake in the game is not a famine. Whoever lives simply does not go hungry for it, and neither does anybody else in a town where so many of them do that the work is left undone. */
  function mercy() {
    var S = G.S, n = {}, i, p, q; falls.forEach(function (f, id) { if (S.tick < f.until && (q = G.byId(S.people, id))) n[q.town] = (n[q.town] || 0) + 1; });
    for (i = 0; i < S.people.length; i++) { p = S.people[i]; if (!p.at && n[p.town] && (n[p.town] > 2 || falls.has(p.id))) { if (p.need.food < 30) p.need.food = 30; if (p.need.water < 30) p.need.water = 30; if (p.need.warm < 30) p.need.warm = 30; } }
  }
  /* In the lists of a world everybody is somebody. A hole in one of them, nobody where somebody should be, would stop whoever goes through it, and a saved world with one could never be opened again. So holes are closed: when a world is
     opened, and whenever a whole moment has gone wrong. How many there were. */
  function solid(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function mend(o) {
    var k, n = 0; function clean(l) { if (!Array.isArray(l) || !l.some(solid)) return; for (var i = l.length - 1; i >= 0; i--) if (!solid(l[i])) { l.splice(i, 1); n++; } }
    for (k in o) clean(o[k]); if (Array.isArray(o.towns)) o.towns.forEach(function (t) { for (var k in t) clean(t[k]); }); return n;
  }
  G.tick = function () { G._.finish(); while (!G._.tickOn()); };
  /* The same in pieces, for the page: with the first moments of a day come the chores of the whole world, and a picture may be drawn between two of them. One piece of a step is done, and true says that the step is over. In which order things
     happen is the same for whoever does it in one go. half: the step that is not over yet. Whoever wants to write the world down or go on with something else calls G._.finish() first. */
  var half = null, halfOf = null;
  G._.tickOn = function () {
    var q; try { if (half && halfOf !== G.S) half = null; if (!half) { if (within()) { between(); return true; } half = moment(); halfOf = G.S; } q = half.next(); if (q.done) half = null; return q.done; }
    catch (e) { half = null; G.fault(e, 'a whole moment'); G.living = 0; if (mend(G.S)) { G.S.people.forEach(fit); G.folkChanged(); G.emit('loaded'); } G.enterTown(G.town(G.focus)); return true; }
  };
  G._.halfway = function () { return !!half && halfOf === G.S; };
  G._.finish = function () { while (G._.halfway()) G._.tickOn(); };
  G.on('loaded', function () { half = null; });
  function* bits(g, who) { for (var q;;) { try { q = g.next(); } catch (e) { G.fault(e, who); return; } if (q.done) return; yield* rest(); } }          // somebody's work in pieces, and what goes wrong in it stays there
  function* rest() { var t = G.hereTown(); G.enterTown(G.town(G.focus)); yield; G.enterTown(t); }          // here a picture may be drawn, and whoever draws finds the town in view
  function within() { var S = G.S, n = G.steps(); if (!(n > 1 && S.tick + 1 / n < Math.floor(S.tick) + 1)) return false; S.tick += 1 / n; return true; }          // one more step, and the clock has not struck yet: js/00-core.js
  function* moment() {
    var S = G.S, M = G.mine, i, j, list, t, town, p, n = G.steps();              // M: only some of the towns, while others live on other cores: js/50-together.js
    S.tick = Math.floor(S.tick) + 1; G.dawning = n > 1 && S.towns.length === 1 && Object.keys(S.known).length < 14;          // the very first things on long days: nobody should have to watch half an hour for the first knife
    t = S.tick % C.DAY;
    if (t === 0) part(G.turnPage);
    if (falls.size && S.tick % HOUR === 0) part(mercy);
    if (G.owns()) part(G.skyTick, t);                                             // what the sun, the moon and the stars are up to: js/39-sky.js
    part(G.thingsTick, t);                                         // js/50-things.js
    if (t < 2 * S.towns.length + 8) { yield* morning(t); yield* rest(); }
    if (G.skies) part(G.skies); else if (S.tick >= S.sky.until) weather();               // a sky of its own for every town: js/21-climate.js
    part(G.voyages);
    part(G.fraysTick);                                            // fights between the houses: js/49-feuds.js
    if (S.meets && S.meets.length) part(G.meetsTick);
    if (t > 40 && t <= 40 + S.towns.length && G._.soundings && G.owns(S.towns[t - 41])) for (i = G._.soundings(S.towns[t - 41]); !i.next().done;) yield* rest();
    part(G.woesTick, t); if (t >= 40 && t <= 41 + S.towns.length) yield* rest();                                           // the ground, the river, the wind: js/22-disasters.js
    list = S.people;
    for (i = 0; i < list.length; i++) if (!list[i].day || list[i].town === undefined) part(fit, list[i]);
    for (j = 0; j < S.towns.length; j++) {
      town = S.towns[j]; if (M && !M.towns[town.id]) continue; if (M && M.begin) M.begin(town);
      G.enterTown(town); part(beasts, undefined, town);
      part(G._.fires, town, town);                                 // every fire burns down, and somebody has to feed it: js/49-fire.js
      if (t === C.DUSK - 14) part(dusk, undefined, town);
      G.living = n; for (i = 0; i < list.length; i++) { p = list[i]; if (p.town === town.id && !p.at) step(p, town); } G.living = 0;
      if (S.tick % 60 === 30) part(pileUp, undefined, town);
      if (G.boats && S.tick % 30 === 10) part(G.boats.tick, town, town);                // is anybody on the other side of the water, and no boat? js/42-boats.js
      if (M && M.end) M.end(town); yield* rest();
    }
    if (S.tick % 7 === 0 && list.length) { p = list[(S.tick / 7) % list.length | 0]; if (!p.at && G.owns(p.town)) { G.enterTown(G.townOf(p)); part(G.maybeIdea, p); } }
    if (S.tick % 60 === 30) part(outings);
    if (S.tick % 10 === 5 && S.trips && S.trips.length) part(roadDreams);
    part(G.minesTick);                                            // who is down there: js/41-digging.js
    G.enterTown(G.town(G.focus));
  }

  /* A step between two ticks of the clock: feet, hands, words, animals, bands, blows and whoever is on the road go on. Nothing grows, nothing is decided for a town, and nobody gets hungrier. */
  function between() {
    var S = G.S, M = G.mine, list = S.people, i, j, town, p;
    part(G.voyages);
    if (S.frays && S.frays.length) part(G.fraysTick);
    if (S.woe && S.woe.length) part(G.woeSteps);
    G.living = G.steps();
    for (j = 0; j < S.towns.length; j++) {
      town = S.towns[j]; if (M && !M.towns[town.id]) continue; if (M && M.begin) M.begin(town);
      G.enterTown(town); part(beasts, undefined, town); for (i = 0; i < list.length; i++) { p = list[i]; if (p.town === town.id && !p.at && p.day) step(p, town); }
      if (M && M.end) M.end(town);
    }
    G.living = 0; G.enterTown(G.town(G.focus));
  }
  G.living = 0;                                                                  // while people live a step: how many of them there are to a tick, otherwise 0

  /* ------------------------------------------------------------ once a day, in the small hours */
  /* The chores of a new day are spread over its first ticks, one step at a time, so that nobody watching feels a jolt. */
  function* morning(n, between) {                                               // between: the chores that belong to no single town, done between two spans of several cores: G.midnight in js/50-together.js
    var S = G.S, d = G.date(), N = S.towns.length, t, now, l, i; if (G.mine && (n < 1 || n > N + 1 || (n <= N && !G.owns(S.towns[n - 1])))) return;
    if (n === 0) {
      if (G.seasonsTurn) part(G.seasonsTurn, d); else if (G.today().newSeason) { S.seasons[d.season] = (S.seasons[d.season] || 0) + 1; G.emit('season', { season: d.season, year: d.year }); }
      G.enterTown(S.towns[0]);
      part(G.peopleDaily);
      G.folkChanged();
      for (l = S.people, N = l.length, i = 0; i < N; i++) { if (i % 12 === 0) yield* rest(); if (i < l.length) one(l[i]); }          // who is born meanwhile has had this day
    } else if (n <= N) {
      t = S.towns[n - 1]; G.enterTown(t); for (l = [G.growNodes, G.growAnimals, G.fadePaths], i = 0; i < l.length; i++) { part(l[i], undefined, t); yield* rest(); }
      part(G.natureDaily, t, t); yield* rest();              // what comes up, grows old and spreads, and the bees: js/26-nature.js
      part(G.knowingDaily, t, t); yield* rest(); part(G.waysDaily, undefined, t); part(reserve, undefined, t);
      if (G.airDaily) { d = G.date(); part(G.airDaily, d, t); }                       // the season of this town, not that of the one in view
      for (l = [fields, spoil, homes, plans, tidyProjects, lights, usedUp, harvestFeast], i = 0; i < l.length; i++) { part(l[i], d, t); yield* rest(); }
      part(G.diggingDaily, t, t);
    } else if (n === N + 1) { if (!between) part(G.brainDaily); yield* rest(); if (!G.mine) part(G.faithDaily); }
    else if (n <= 2 * N + 5) { if (G.voyagesDaily && G.voyagesDaily.ahead) yield* bits(G.voyagesDaily.ahead(n - N - 2), 'a part of the day'); part(G.voyagesDaily, n - N - 2); }
    else if (n === 2 * N + 6) { if (G.lawsDaily && G.lawsDaily.pieces) yield* bits(G.lawsDaily.pieces(), 'a part of the day'); else part(G.lawsDaily); }
    else if (n === 2 * N + 7) {
      part(G.worksDaily);                                        // what somebody has dreamed of building: js/49-works.js
      S.asks = S.asks.filter(function (q) { var p = G.byId(S.people, q.who); return q.answer || (p && S.tick - q.since < C.DAY * 26 && (S.tick - q.since < C.DAY * 5 || (p.bother[q.want] || 0) > 22)); });
      if (S.log.length > 1400) { t = S.log.length - 700; S.log = S.log.filter(function (e, i) { return e.big || i >= t; }); }          // of the older days only what mattered
      now = S.towns.map(G.eraOf).sort(function (a, b) { return b.id - a.id; })[0]; if (S.eraWas !== undefined && now.id !== S.eraWas) G.emit('era', { era: now }); S.eraWas = now.id;          // the age of the town that is furthest ahead
      G.enterTown(G.town(G.focus)); if (!between) yield* G._.dawn(d); return;
    } else return;
    G.enterTown(G.town(G.focus));
    function one(p) { part(fit, p); G.enterTown(G.townOf(p)); part(function () { daily(p, d); }, null, G.townOf(p)); }
  }
  /* Everybody who listens for a new day, one after the other, and whoever has a lot to do in pieces: G._.inPieces in js/05-faults.js. */
  G._.dawn = function* (d) {
    var l = (G._ears.day || []).slice(), i, r; for (i = 0; i < l.length; i++) { try { r = (l[i].pieces || l[i])(d); } catch (e) { r = null; G.fault(e, 'whoever listens to day'); }
      if (l[i].pieces && r) yield* bits(r, 'whoever listens to day'); yield* rest(); }
  };

  G._.choresOn = morning;
  /* What a new day does to one person: yesterday's bothers fade a little, some things nag quietly by themselves. */
  function daily(p, d) {
    var a = G.age(p), S = G.S, k, sick = 0, kids = 0;
    p.day = { trips: {}, steps: 0, ground: 0, cold: 0 };
    p.helped = false;
    for (k in p.bother) p.bother[k] *= 0.9;
    if (a < 10) return;
    S.people.forEach(function (q) { if (q.sick && q.town === p.town && !q.guest) sick++; if (q.mom === p.id || q.dad === p.id) { var b = G.age(q); if (b > 3 && b < 16) kids++; } });
    G.bother(p, 'learn', 3 + 6 * p.trait.curious + Math.min(6, kids * 2));
    G.bother(p, 'joy', p.need.joy < 60 ? 6 + (60 - p.need.joy) * 0.2 : 2.5 * p.trait.playful + 1);
    G.bother(p, 'health', sick * 7 + (p.health < 60 ? 8 : 0) + 1.5 + p.trait.careful);
    G.bother(p, 'gather', 3); G.bother(p, 'craft', 3 + 2 * p.trait.curious); G.bother(p, 'store', 1 + p.trait.careful * 2); G.bother(p, 'travel', 1.5);
    if (!known('campfire')) G.bother(p, 'warmth', 9);
    /* People get used to what they have. What an earlier age could have solved and nobody has yet begins to grate, and an old roof begins to leak. */
    var late = G.overdue(), h = p.home && G.byId(S.builds, p.home), old = h ? (G.since(h.tick || 0) - 6 + (h.low !== undefined ? 8 : 0)) * (G.custom && G.custom('twice', G.townOf(p)) ? 0.6 : 1) : 0;
    for (k in late) G.bother(p, k, Math.min(13, 4 + late[k] * 2.5) * (0.5 + G.rnd() * 0.8));
    if (old > 5) G.bother(p, 'rest', Math.min(9, old * 0.5));
    if (G.wintry) G.bother(p, 'warmth', 5 * G.wintry(p)); else if (d.season === 3) G.bother(p, 'warmth', 5);
    if (p.mate && !known('gold_ring')) G.bother(p, 'joy', 1);
    if (p.faith && a >= 16) G.bother(p, 'wonder', 2 + (p.faith.depth || 0) * 0.07); else if ((p.wonder || 0) > 40) G.bother(p, 'wonder', 2);
  }

  function fields(d) {
    G.built('field').forEach(function (b) {
      b.wet = false;
      if (b.state === 1 || b.state === 2) { b.grow = (b.grow || 0) + (d.season === 1 ? 1.25 : 1) * (G.fieldAir ? G.fieldAir() : 1) * G.share(); if (b.grow >= 3) b.state = 3; else if (b.grow >= 1) b.state = 2; }
      if (d.season === 3 && b.state && G.today().lastOfSeason) { b.state = 0; b.grow = 0; delete b.left; }                // left standing into deep winter, it is lost
    });
  }
  /* Fresh food does not keep. How much is lost depends on how well they store it. */
  function spoil(d) {
    var S = G.S, id, it, n, lost, worst = null, total = 0;
    for (id in S.stock) {
      it = G.item(id);
      if (!it || !it.food) continue;
      n = S.stock[id] * (it.lasts ? 0.03 * G.share() : 0.2) * (G.keeps ? G.keeps() : d.season === 3 ? 0.5 : 1) * (G.custom && G.custom('lid') ? 0.75 : 1) / (1 + 0.16 * G.level('store'));
      lost = Math.floor(n) + (G.chance(n % 1) ? 1 : 0);
      if (!lost) continue;
      total += lost; if (!worst || lost > worst[1]) worst = [id, lost];
      S.stock[id] -= lost; if (S.stock[id] <= 0) delete S.stock[id];
    }
    G.hereTown().spoiled = worst ? { id: worst[0], n: total, tick: S.tick } : null;
    if (total > 1) G.folk().forEach(function (p) { if (G.age(p) >= 12) G.bother(p, 'store', Math.min(22, 4 + total * 2.2) * (0.5 + p.trait.careful)); });
  }
  /* Some things are there to be used up. */
  function usedUp() {
    var pop = G.ownFolk().length;
    if (G._.burnDay) G._.burnDay(G.hereTown());                    // engines, lamps, the bathhouse: what somebody has brought there: js/49-fire.js
    [['candle', pop / 16], ['soap', pop / 20]].forEach(function (u) {
      var n = Math.floor(u[1]) + (G.chance(u[1] % 1) ? 1 : 0); if (n && has(u[0])) G.addStock(u[0], -Math.min(n, has(u[0])));
    });
  }
  /* The last day of autumn: if the stores are full enough, everybody comes to the fire. */
  function harvestFeast(d) {
    var S = G.S, food = 0, id, it;
    var T = G.hereTown(), pop = G.ownFolk().length;
    if (!(G.harvestIn ? G.harvestIn() : d.season === 2 && G.today().lastOfSeason) || pop < 4 || !G.built('campfire').length) return;
    for (id in S.stock) { it = G.item(id); if (it && it.food) food += it.food * S.stock[id]; }
    if (food < pop * 40) return;
    T.feast = d.days; T.feasts = (T.feasts || 0) + 1;
    if (T !== S.towns[0]) return;
    if (T.feasts === 1) G.log('feast', 'The stores are full, and everybody eats and dances around one fire. The first harvest feast.', { big: true });
    else if (T.feasts % 5 === 0) G.log('feast', 'The harvest feast again, for the ' + T.feasts + 'th time. The songs are older than most of the singers.', {});
  }
  /* One basket in ten is kept for bad days. What spoils is used up first, and when people go hungry the door is opened. */
  function reserve() {
    var T = G.hereTown(), r = T.reserve, k, n, got = 0, it; if (!r) return;
    for (k in r) { it = G.item(k); n = it && it.lasts ? 0 : Math.ceil(r[k] * 0.12); if (n) { G.addStock(k, Math.floor(n * 0.7)); r[k] -= n; } if (!(r[k] > 0)) delete r[k]; }
    if (G.comfort().food > 44) return;
    for (k in r) { n = Math.ceil(r[k] * 0.4); r[k] -= n; if (!(r[k] > 0)) delete r[k]; G.addStock(k, n); got += n; }
    if (got > 7 && G.S.tick - (T.opened || -1e9) > C.DAY * 20) { T.opened = G.S.tick; G.log('law', 'The shelves were nearly bare in ' + T.name.replace(/^The /, 'the ') + ', so they opened the town\u2019s reserve. One basket in ten turned out to be a good many baskets.', { who: [] }); }
  }
  /* In the evening: who stays awake tonight, and whether the lamps stay dark. */
  function evenings() {
    var T = G.hereTown(), S = G.S, d = G.date(), key = d.year * 4 + d.season, list;
    if (!T.rule || !T.rule.laws.length) return;
    if (G.law('watch')) { list = G.folk().filter(function (p) { return G.age(p) >= 18 && G.age(p) < 62 && !p.sick && !p.preg && !p.leaving && !p.guest && (!T.watch || p.id !== T.watch.id) && !p.kids.some(function (id) { var q = G.byId(S.people, id); return q && G.age(q) < 2; }); }); if (list.length > 3) T.watch = { id: G.pick(list).id, day: d.days }; }
    if (G.law('lights') && T.darkAt !== key && S.sky.kind === 'clear') { T.dark = d.days; if (T.darkAt === undefined) G.log('law', 'All lamps in ' + T.name.replace(/^The /, 'the ') + ' stayed dark tonight, and everybody came out to look up. Nobody had known there were so many.', { who: [] }); T.darkAt = key; }
  }
  function dusk() { evenings(); if (G._.fireEvening) G._.fireEvening(); }
  function weather() {
    var S = G.S, s = G.date().season, r = G.rnd(), k = r < 0.58 ? 'clear' : r < 0.76 ? 'cloud' : s === 3 ? 'snow' : r < (s === 1 ? 0.84 : 0.94) ? 'rain' : 'cloud';
    S.sky = { kind: k, until: S.tick + G.int(110, k === 'clear' ? 620 : 300) };
    if (k === 'snow' && !S.snowed) { S.snowed = true; G.log('season', 'The first snow fell. Nobody had a word for it yet.', { big: false }); }
    G.emit('sky', S.sky);
  }

  /* ------------------------------------------------------------ homes */
  function homeList() { var t = G.hereTown().id; return G.S.builds.filter(function (b) { var it = b.k !== 'site' && b.town === t && !b.doomed && G.item(b.k); return it && it.beds; }); }
  function bedsOf(b) { return G.item(b.k).beds; }
  function restOf(b) { return G.item(b.k).rest || 0; }
  function sleepers(b) { return G.folk().filter(function (p) { return p.home === b.id; }); }
  /* Families live together; the best homes fill first. Nobody is moved without a reason. */
  function homes() {
    var folk = G.ownFolk(), list = homeList().sort(function (a, b) { return restOf(b) - restOf(a); }), done = {}, kept = {};
    var room = {}; list.forEach(function (b) { room[b.id] = bedsOf(b); });
    folk.forEach(function (p) { if (p.home && !room[p.home] && room[p.home] !== 0) p.home = null; });
    folk.forEach(function (p) { if (p.bed) p.bed = undefined; });
    G.S.people.forEach(function (p) { if (p.bed && room[p.bed] > 0 && (p.at || p.guest)) { room[p.bed]--; kept[p.id] = p.bed; } });          // whoever is on a journey finds their own bed when they come back
    var heads = folk.filter(function (p) { return G.age(p) >= 18; }).sort(function (a, b) { return (b.mate ? 1 : 0) - (a.mate ? 1 : 0) || a.born - b.born; });
    heads.forEach(function (p) {
      if (done[p.id]) return;
      var fam = [p], m = p.mate && G.byId(folk, p.mate), i, b, best = null, cur;
      if (m) fam.push(m);
      folk.forEach(function (k) { if (G.age(k) < 18 && !done[k.id] && (k.mom === p.id || k.dad === p.id || k.foster === p.id || (m && (k.mom === m.id || k.dad === m.id || k.foster === m.id)))) fam.push(k); });
      var need = fam.filter(function (k) { return G.age(k) >= 2; }).length;
      cur = p.home && G.byId(list, p.home);
      for (i = 0; i < list.length; i++) { b = list[i]; if (room[b.id] >= need || (room[b.id] >= Math.min(need, bedsOf(b)) && room[b.id] === bedsOf(b))) { best = b; break; } }
      if (cur && room[cur.id] >= need && (!best || restOf(best) <= restOf(cur) || kept[p.mate] === cur.id)) best = cur;       // happy where they are, or waiting there for somebody
      if (!best) best = list.filter(function (q) { return room[q.id] > 0; })[0] || null;
      fam.forEach(function (k) { if (best && (room[best.id] > 0 || G.age(k) < 2)) { k.home = best.id; if (G.age(k) >= 2) room[best.id]--; } else k.home = null; done[k.id] = 1; });
    });
    folk.forEach(function (p) { if (done[p.id]) return; var b = list.filter(function (q) { return room[q.id] > 0; })[0]; p.home = b ? b.id : null; if (b) room[b.id]--; });
    G.folk().forEach(function (p) { if (!p.guest) return; var b = p.home && room[p.home] > 0 ? p : list.filter(function (q) { return room[q.id] > 0; })[0]; p.home = !b ? null : b === p ? p.home : b.id; if (p.home) room[p.home]--; });          // a guest sleeps in a bed nobody else needs, if there is one
    G.homesChanged = false;
  }
  G.takeDown = function (id) {
    var S = G.S, b = G.byId(S.builds, id);
    if (!b) return;
    S.builds.splice(S.builds.indexOf(b), 1);
    if (b.idol && G.idolDown) G.idolDown(b);
    S.people.forEach(function (p) { if (p.home === id) p.home = null; if (p.in === id) p.in = null; });
    G.fx('puff', b.x + b.w / 2, b.y + b.h - 0.5); G.buildsChanged();
  };

  /* ------------------------------------------------------------ what the village plans to build again */
  function plans() {
    var S = G.S, folk = G.ownFolk(), town = G.hereTown(), all = G.peopleOf(town), pop = all.length, again = S.projects.filter(function (q) { return !q.first && !q.work && !q.small && (q.site || S.tick - Math.max(q.moved || 0, q.since) < C.DAY * 3); }), grown = folk.filter(function (p) { return G.age(p) >= 16; });
    if (G.homesChanged) homes();
    if (!grown.length || S.projects.length > 7 || again.length >= 1 + (pop > 10 ? 1 : 0) + (pop > 24 ? 1 : 0) + (G.law && G.law('tenth') ? 1 : 0)) return;
    function busy(k) { return S.projects.some(function (q) { return q.what === k; }); }
    function can(k) { return known(k) && !busy(k) && (!G.item(k).at || G.built(G.item(k).at).length) && (!G.someCan || G.someCan(k)); }
    function go(k, why, by) {
      if (G.canMake && !(by && G.canMake(by, k))) by = grown.filter(function (p) { return G.canMake(p, k); }).sort(function (a, b) { return (b.skill.build || 0) - (a.skill.build || 0); })[0] || by;          // whoever knows how
      by = by || grown.slice().sort(function (a, b) { return (b.skill.build || 0) - (a.skill.build || 0); })[0];
      S.projects.push({ id: G.id(), what: k, by: by.id, first: false, since: S.tick, moved: S.tick, have: {}, stage: 'gather', site: null, spark: '', why: why, toward: null });
    }
    /* A roof comes first: the best home they can really put up with what is around them, however plain. What they have heard of elsewhere can wait. */
    var list = homeList(), beds = 0, best = home(true) || home(false), worst = null, need = all.filter(function (p) { return G.age(p) >= 1; }).length + all.filter(function (p) { return p.preg; }).length;
    function home(near) { var b = null; [G.INV, S.custom].forEach(function (all) { for (var k in all) if (all[k].beds && known(k) && (!b || all[k].rest > b.rest) && (!G.someCan || G.someCan(k)) && (!near || G.handy(k))) b = all[k]; }); return b; }
    list.forEach(function (b) { beds += bedsOf(b); if (!worst || restOf(b) < restOf(worst)) worst = b; });
    if (best && beds < need * 0.6 && can(best.id)) { go(best.id, beds ? 'There are more people than beds.' : 'Nobody in ' + town.name.replace(/^The /, 'the ') + ' has a roof yet.'); return; }
    /* A young town first needs what every town has: a fire, a kiln, a loom. What the garden invented, the others build after it. */
    if (S.towns.length > 1 && town !== S.towns[0]) for (var u = 0; u < BASICS.length; u++) {
      var bk = BASICS[u][0]; if (pop < BASICS[u][1] || G.built(bk).length || !can(bk) || (OUTDATED[bk] && known(OUTDATED[bk]) && bk !== 'granary')) continue;
      if ((G.item(bk).on === 'coast' || G.item(bk).on === 'sea') && !G.coast()) continue;
      if (again.length < 2) { go(bk, town.name + ' does not have ' + G.an(bk) + ' yet.'); return; }
    }
    /* Paths, roads and pipes are laid once, by those who have heard of them somewhere else. */
    if (G.startKnowing && pop >= 8 && again.length < 2) for (var w in S.known) if (S.known[w].n === 0 && (G.item(w) || {}).kind === 'works' && can(w)) { go(w, town.name + ' does not have ' + G.an(w) + ' yet.'); return; }
    var below = G.digPlan && again.length < 2 ? G.digPlan(town) : null; if (below && can(below.k)) { town.dugAt = S.tick; go(below.k, below.why); return; }          // a new quarry or mine
    var shore = G.boats && pop >= 5 && again.length < 2 ? G.boats.plan(town, can) : null; if (shore) { go(shore.k, shore.why); return; }          // the river has another side: js/42-boats.js
    var danger = S.towns.length > 1 && G.warPlan ? G.warPlan(town) : null; if (danger && can(danger.k) && again.length < 2) { go(danger.k, danger.why); return; }
    if (town.unmarked && town.unmarked.length && can('memorial')) {
      var g = G.person(town.unmarked.shift());
      if (g && G.built('memorial').length < 14) go('memorial', 'The village wants to remember ' + g.name + '.');
    } else if (best && beds < need + 1 && can(best.id)) {
      var owner = grown.filter(function (p) { return !p.home || (G.byId(list, p.home) && restOf(G.byId(list, p.home)) < best.rest); })[0];
      go(best.id, owner && owner.mate && G.person(owner.mate) ? owner.name + ' and ' + G.person(owner.mate).name + ' want a home of their own.' : 'There are more people than beds.', owner);
    } else if (best && worst && restOf(worst) < best.rest && can(best.id) && list.reduce(function (n, b) { return n + (restOf(b) >= best.rest ? bedsOf(b) : 0); }, 0) < need + 2) {
      var from = sleepers(worst)[0];
      go(best.id, (from ? from.name + ' would like' : 'They would like') + ' something better than ' + G.the(worst.k) + '.', from && G.age(from) >= 16 ? from : null);
    } else if (can('field') && G.built('field').length < Math.min(8, Math.ceil(pop / 3.2)) && G.date().season !== 3) go('field', pop + ' people eat a lot of bread.');
    else if (can('pen') && G.built('pen').length < 1 + Math.floor(pop / 16)) go('pen', 'One pen of animals is not enough for ' + pop + ' people.');
    else if (can('car') && G.built('car').length < 1 + Math.floor(pop / 14)) go('car', 'Everybody wants to drive.');
    else if (G.beePlan && can('skep') && (danger = G.beePlan(town, pop))) go('skep', danger.why, danger.by);
    /* once there are enough good beds, the worst old home is in the way */
    if (best && worst && beds - bedsOf(worst) >= need + (restOf(worst) < best.rest ? 1 : 9) && !tooNew(worst)) doom(worst);
    /* and so are workshops and stores that something better has replaced */
    for (var k in OUTDATED) if (known(OUTDATED[k]) && G.chance(0.12)) G.built(k).forEach(doom);
  }
  var BASICS = [['campfire', 1], ['drying_rack', 4], ['field', 5], ['kiln', 5], ['potters_wheel', 6], ['loom', 6], ['pen', 6], ['well', 7], ['oven', 7], ['granary', 8], ['smelter', 8], ['forge', 9], ['shrine', 9], ['harbor', 9], ['school', 11], ['bathhouse', 12], ['ship', 12], ['windmill', 13], ['statue', 14], ['clock_tower', 16], ['library', 16], ['steam_engine', 14], ['generator', 15], ['cinema', 20], ['hospital', 18], ['wind_turbine', 18], ['lighthouse', 14], ['airplane', 22]];
  /* What makes a building outdated. Old stones, painted rocks and graves stay: nobody takes those down. */
  var OUTDATED = { drying_rack: 'granary', story_circle: 'school', well: 'plumbing', water_channel: 'plumbing', canoe: 'sailboat', windmill: 'generator', steam_engine: 'generator', granary: 'refrigerator', fish_trap: 'net' };
  /* Nobody takes apart what has only just been built, or what one of them is having built for them (js/49-trades.js). */
  function tooNew(b) { return G.since(b.tick || 0) < 1.5 || (G.S.deals || []).some(function (d) { return d.what && d.what.b === b.id && (d.state === 'asked' || d.state === 'agreed'); }); }
  function doom(b) {
    if (b.doomed || !known('lever') || b.k === 'site' || (G.boats && G.boats.keeps(b)) || G.S.builds.some(function (q) { return q.doomed && q.town === b.town; })) return;
    b.doomed = G.S.tick; b.wreck = 0;
    G.S.people.forEach(function (p) { if (p.home === b.id) p.home = null; if (p.in === b.id) p.in = null; });
    G.homesChanged = true;
    if (!G.S.tookDown) { G.S.tookDown = true; G.log('note', 'It went up piece by piece, so it can come down piece by piece. They are taking apart their first old building.', { what: b.k }); }
  }
  /* Nowhere left to build: the least useful old thing has to go. */
  G.makeRoom = function (it) {
    if (G.clearIdol && G.clearIdol(G.hereTown())) return;                       // an old figure that nobody knows anymore goes first
    var list = G.S.builds.filter(function (b) { return b.town === G.hereTown().id && !b.doomed && G.item(b.k) && b.w >= it.w && b.h >= it.h && !tooNew(b); }), homesHere = homeList().filter(function (b) { return !tooNew(b); }).sort(function (a, b) { return restOf(a) - restOf(b); });
    var pick = list.filter(function (b) { return OUTDATED[b.k] && known(OUTDATED[b.k]); })[0] || (homesHere.length > 2 && homesHere[0].w >= it.w ? homesHere[0] : null);
    if (pick) doom(pick);
  };
  /* An idea that gets nowhere for a long time is put aside for a while, and its parts go back. */
  function tidyProjects() {
    var S = G.S;
    G.setProjects(S.projects.filter(function (q) {
      var old = S.tick - Math.max(q.moved || q.since, q.since), k;
      if (!G.person(q.by) || G.person(q.by).died !== undefined) { var heir = G.ownFolk().filter(function (p) { return G.age(p) >= 14; })[0]; if (heir) q.by = heir.id; }
      if (q.site || old < C.DAY * (q.first ? 9 : 14)) return true;
      for (k in q.have) G.addStock(G.either(k)[0], q.have[k]);
      if (q.first) { S.shelved[q.what] = S.tick + C.DAY * 10; S.people.forEach(function (p) { if (p.idea === q.id) p.idea = null; }); }
      return false;
    }));
  }

  /* ------------------------------------------------------------ after something new */
  /* How long, on the calendar, until minds are ready for the next big idea. Quick at first, when everything is new; later there is more to learn
     before the next step, and a wiser, larger village only partly makes up for it. */
  G.pace = function () {
    var S = G.S, n = Object.keys(S.known).filter(function (k) { return G.INV[k]; }).length, heads = S.people.filter(function (p) { return p.town === G.hereTown().id && G.age(p) >= 12; }).length;
    return C.DAY * (G.dawning ? 0.3 + n * 0.05 : 1) * (n < 24 ? Math.min(0.14 + n * 0.09, 1.9) : [1, 1.6, 2, 3.4, 6.4, 8.4, 9, 6.4, 4.4][G.era().id]) / (1 + 0.0015 * G.level('learn')) / Math.pow(Math.max(2, heads) / 2, 0.09) * G.range(0.65, 1.35) * G.stretch(n, 24) / (G.readiness ? G.readiness() : 1) * (G.spark ? G.spark() : 1) / (G.rulePace ? G.rulePace('idea') : 1) / (1 + 0.09 * Math.min(3, S.towns.filter(function (t) { return G.law && G.law('books', t); }).length));
  };
  G.afterInvention = function (it, maker, b) {
    var S = G.S;
    if (it.id === 'stone_path') G.pave(46, 'stone');
    if (it.id === 'road') G.pave(90, 'road');
    if (it.id === 'light_bulb') G.built('lamp').forEach(function (l) { l.state = 1; });
    if (it.id === 'lantern' || it.id === 'light_bulb') { lights(); lights(); lights(); }
    if (it.id === 'telegraph') { pole(); pole(); pole(); }
    if (b && (it.id === 'rocket' || it.id === 'airplane' || it.id === 'balloon' || it.id === 'car')) { b.state = 1; b.until = S.tick + 220; }
    if (G.ERAS.some(function (e) { return e.by === it.id && e.id > 1; })) {
      var e = G.ERAS.filter(function (q) { return q.by === it.id; })[0];
      if (G.era().id === e.id && (!G.firstOf || (G.firstOf(it.id) || {}).tick === S.tick)) { G.log('era', ERA[e.id] || e.name + ' begins.', { big: true, what: it.id }); G.emit('era', { era: e }); }
    }
  };
  var ERA = {
    2: 'The Age of Seeds begins. They have stopped only taking from the land and started asking it for more.', 3: 'The Age of Clay begins. The fire now makes stone out of mud.',
    4: 'The Bronze Age begins. Rock can melt, and what pours out is stronger than either of its halves.', 5: 'The Iron Age begins. The commonest red rock turns out to hold the strongest tools yet.',
    6: 'The Age of Gears begins. Things now move that nobody is pushing.', 7: 'The Electric Age begins. Something invisible runs through a thread of copper.', 8: 'The Modern Age begins. Two who once woke in leaves would hardly know the place.'
  };
  function lights() {
    var S = G.S, n = G.built('lamp').length, h;
    if (!known('lantern') && !known('light_bulb')) return;
    if (n >= Math.min(12, 2 + Math.floor(G.ownFolk().length / 3))) return;
    h = homeList(); if (!h.length) return;
    small('lamp', G.pick(h), known('light_bulb') ? 1 : 0);
  }
  function pole() { var h = homeList(); if (h.length && G.built('pole').length < 8) small('pole', G.pick(h), 0); }
  function small(k, by, state) {
    var s = G.freeSpot(1, 1, { on: 'land', near: { x: by.x + G.int(-3, 4), y: by.y + G.int(-1, 4) }, id: k });
    if (s) { G.S.builds.push({ id: G.id(), k: k, x: s.x, y: s.y, w: 1, h: 1, tick: G.S.tick, by: null, v: G.rnd(), state: state, town: G.hereTown().id }); G.buildsChanged(); }
  }
  /* Cars drive out, the balloon goes up, the train runs. Only the state changes here; the display makes it move. */
  function outings() {
    var S = G.S, day = G.darkness() === 0, odds = { car: 0.12, airplane: 0.06, balloon: G.staysIn || S.sky.kind === 'clear' ? 0.07 : 0, steam_train: 0.14, sailboat: 0.08, canoe: 0.06, rocket: 0.004 };
    S.builds.forEach(function (b) {
      if (odds[b.k] === undefined || !G.owns(b.town)) return;
      if (b.state === 1) { if (S.tick >= (b.until || 0)) b.state = 0; } else if (day && G.chance(odds[b.k]) && !(G.staysIn && G.staysIn(b)) && (!G._.canGo || G._.canGo(b))) { b.state = 1; b.until = S.tick + G.int(140, 260); if (G._.wentOff) G._.wentOff(b); }
    });
  }
  function pileUp() {
    var b = G.built('stock')[0], n = 0, k;
    if (!b) return;
    for (k in G.S.stock) n += G.S.stock[k];
    b.state = G.level('store') >= 6 || n > 220 ? 3 : G.level('store') >= 2 || n > 60 ? 2 : n > 14 ? 1 : 0;
  }
  /* Is there room, food and warmth enough for more people? 0 to 1. */
  G.roomToGrow = function (p) {
    var back = G.hereTown(), S = G.S, pop, beds, c, r;
    if (p) G.enterTown(G.townOf(p));
    pop = G.peopleOf(G.hereTown()).length; beds = homeList().reduce(function (a, b) { return a + bedsOf(b); }, 0); c = G.comfort();
    r = G.clamp((G.roomFor(G.hereTown()) - pop) / 12, 0, 1) * G.clamp((G.CROWD * 0.92 - S.people.length) / (G.CROWD * 0.2), 0, 1) * (pop <= 4 ? 1 : beds >= pop + 1 ? 1 : beds >= pop - 1 ? 0.55 : 0.2) * (c.food > 50 ? 1 : c.food > 35 ? 0.5 : 0.15);
    G.enterTown(back);
    return r;
  };
  G.on('death', function (e) {
    var S = G.S, id = e && e.rec && e.rec.id, town = G.town(e && e.rec && e.rec.town);
    if (!id) return;
    (town.unmarked = town.unmarked || []).push(id); G.folkChanged();
    S.people.forEach(function (p) {
      if (p.kids.indexOf(id) >= 0 || p.mom === id || p.dad === id || p.mate === id) { p.need.joy = Math.max(5, p.need.joy - 40); p.grief = S.tick + C.DAY * 4; G.bother(p, 'love', 70); } else if (p.town === town.id) G.bother(p, 'love', 14);
    });
  });
  ['birth', 'arrive'].forEach(function (k) { G.on(k, function (e) { G.folkChanged(); }); });

  /* ------------------------------------------------------------ dreams: little notes from outside */
  var DREAMS = {                                       // words in a note, and the things they may point to, simplest first
    'boat|ship|sail|river|water|float|swim': ['canoe', 'sailboat'], 'house|home|roof|shelter|wall|hut': ['leaf_bed', 'lean_to', 'hut', 'brick_house', 'timber_house', 'modern_house'],
    'fire|burn|flame': ['fire_drill', 'campfire', 'torch'], 'bed|pillow|mattress': ['leaf_bed', 'feather_bed'], 'fly|bird|sky|plane|wings|cloud': ['balloon', 'airplane'], 'moon|star|stars|space|rocket': ['standing_stones', 'star_tower', 'rocket'],
    'music|song|sing|flute|dance': ['bone_flute', 'drum', 'lyre', 'radio'], 'farm|plant|seed|seeds|grow|crops|garden|wheat': ['field', 'hoe', 'water_channel', 'plow'], 'cook|supper|dinner|soup|stew': ['roast', 'pot', 'stew'], 'bread|bake|cake|pie': ['quern', 'flour', 'flatbread', 'oven', 'bread', 'pie'],
    'clothes|coat|cloak|shirt|dress|wear': ['reed_cape', 'hide_coat', 'woven_clothes', 'dyed_clothes', 'wool_cloak', 'modern_clothes'], 'shoes|feet|foot|sandals': ['sandals', 'shoes'], 'wheel|cart|roll|wagon': ['sledge', 'wheel', 'cart'], 'car|drive|road': ['cart', 'car', 'road'],
    'phone|call|voice': ['telegraph', 'telephone', 'smartphone'], 'light|lamp|bright|dark|night': ['campfire', 'torch', 'candle', 'lantern', 'light_bulb'], 'write|book|read|letters|words': ['tally_stick', 'writing', 'book', 'library'], 'school|teach': ['story_circle', 'school'],
    'medicine|heal|sick|ill|doctor': ['herb_remedy', 'soap', 'medicine_chest', 'vaccine', 'hospital'], 'bridge|cross': ['bridge'], 'metal|copper|bronze|iron|steel': ['smelter', 'copper', 'bronze', 'iron', 'steel'], 'train|rail': ['steam_train'], 'computer|internet': ['computer', 'internet'], 'robot': ['robot'],
    'game|games': ['board_game'], 'toy|toys': ['toy'], 'knife|cut|sharp': ['rock_knife', 'bronze_knife'], 'axe|chop|tree|wood': ['hand_axe', 'stone_axe', 'copper_axe'], 'hunt|spear|deer|meat': ['wooden_spear', 'stone_spear', 'bow'], 'sling|pebble|slingshot': ['sling'], 'club|cudgel': ['club'], 'bolas': ['bolas'], 'boomerang|throwing stick': ['throwing_stick'], 'atlatl|spear thrower': ['spear_thrower'], 'bow|arrow|arrows': ['stone_spear', 'bow'], 'weapon|weapons|arm yourself|defend yourself': ['wooden_spear', 'club', 'throwing_stick', 'stone_spear', 'sling', 'bow'], 'fish|fishing': ['wooden_spear', 'fish_hook', 'net', 'fish_trap'],
    'basket|bag|carry': ['basket', 'sledge', 'cart'], 'rope|string|cord|tie': ['cord'], 'pot|clay|jar': ['pot', 'kiln', 'storage_jar'], 'glass|window': ['glass', 'glass_window'], 'paint|draw|picture|art': ['painted_rock', 'camera'], 'animal|animals|sheep|goat|milk|wool': ['pen', 'cheese', 'yarn'], 'clock|time': ['standing_stones', 'clock_tower'],
    'electric|electricity|power': ['wire', 'generator'], 'well|drink|thirsty': ['well', 'plumbing'], 'map|explore': ['hide_map', 'compass'], 'necklace|jewel|ring|gold': ['shell_necklace', 'gold_ring'], 'movie|film|television|tv': ['cinema', 'television'], 'engine|machine|steam': ['gears', 'steam_engine']
  };
  var WANTED = {
    warmth: 'cold warm winter freeze freezing shiver snow wind', rest: 'sleep tired rest sore', food: 'hungry food eat hunger berries', carry: 'carry heavy arms bring trips load', joy: 'bored fun play sing dance happy laugh sad smile', health: 'sick hurt heal clean wash healthy pain',
    learn: 'learn think count know teach why remember', store: 'spoil store keep save rot rotten', travel: 'far walk travel journey cross over explore', craft: 'make tool build sharp hands craft', gather: 'gather chop dig rocks wood stones', love: 'love miss friend together family kind nice hug peace hold'
  };
  var DREAMT = {
    warmth: 'a warm place with the wind shut outside', rest: 'sleeping on something as soft as a cloud', food: 'a table that never ran empty', carry: 'arms that could hold a whole harvest', joy: 'everybody laughing around one fire', health: 'the old and the young all strong again', learn: 'the stars explaining themselves, one by one',
    store: 'fruit that stayed fresh all winter', travel: 'walking until the land ran out, with feet that never tired', craft: 'hands that always had the right tool in them', gather: 'trees that leaned down to give their branches', love: 'somebody holding on and not letting go'
  };
  /* Where there is more than one town, a note can also speak for peace or for a fight. Whoever dreams it speaks up for that for a while. */
  var PEACE = /\b(peace|peaceful|forgive|truce|apologi[sz]e|make up|say sorry|be friends|stop (the )?(war|fight|fighting)|no (more )?(war|fight|fighting)|end the war|talk to them)\b/i, WAR = /\b(war|fight|attack|revenge|raid|conquer|battle|invade)\b/i;
  var HEART = { peace: ['two fires with one circle of people around them', 'a gate that had forgotten how to close', 'a white cloth on a stick, and somebody walking toward it'], war: ['a red sky and a great many feet', 'a drum that would not stop'] };
  function heartOf(text) { return G.S.towns.length < 2 && !(G.S.grudges || []).length ? null : PEACE.test(text) ? 'peace' : WAR.test(text) ? 'war' : null; }
  /* The simulation's own reading of a note: a thing it names, and the want behind it. */
  function readNote(text) {
    var words = ' ' + text.toLowerCase().replace(/[^a-z\u00c0-\u024f ]+/g, ' ').replace(/\s+/g, ' ') + ' ', id = null, want = null, k, best = 0, all = Object.assign({}, G.INV, G.S.custom);
    for (k in all) { var name = ' ' + all[k].name.toLowerCase().replace(/[^a-z ]/g, '') + ' '; if (words.indexOf(name) >= 0 && name.length > best) { best = name.length; id = k; } }
    if (!id) for (k in DREAMS) if (k.split('|').some(function (w) { return words.indexOf(' ' + w + ' ') >= 0 || words.indexOf(' ' + w + 's ') >= 0; })) { id = DREAMS[k].filter(function (x) { return !known(x); })[0] || null; if (id) break; }
    for (k in WANTED) if (WANTED[k].split(' ').some(function (w) { return words.indexOf(' ' + w + ' ') >= 0; })) { want = k; break; }
    if (!want && id) want = G.item(id).want;
    return { id: id, want: want };
  }
  G.sendDream = function (p, text) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 140);
    if (!text || !p) return null;
    var back = G.hereTown(), r; G.enterTown(G.townOf(p)); r = readNote(text); G.enterTown(back);          // what is new to them, not to the town in view
    if (G.hintNext) G.hintNext(p); if (G._.spoken) G._.spoken();          // the voice has not fallen silent: js/49-voice.js
    p.dream = { text: text, state: 'waiting', saw: '', want: r.want, id: r.id, became: null, sent: G.S.tick, heart: heartOf(text) };
    p.dream.hint = G.hintOf ? G.hintOf(text, p) : null; if (p.dream.hint && p.dream.hint.only) { p.dream.heart = null; if (p.dream.hint.want) p.dream.want = p.dream.hint.want; p.dream.id = p.dream.hint.item && G.INV[p.dream.hint.item] && !G.knows(G.townOf(p), p.dream.hint.item) ? p.dream.hint.item : null; }          // something they can simply do: js/44-hints.js
    else if (G.readWish) p.dream.work = G.readWish(text, p); if (p.dream.work && p.dream.work.k) aboutBuilding(p);
    if (p.pose === 'sleep') startDream(p);
    G.emit('dream', { p: p });
    return p.dream;
  };
  /* A note about something to be built: "wall" does not mean a bed of leaves then. Only what nobody can build yet stays a thing to be thought of. */
  function aboutBuilding(p) {
    var d = p.dream, w = d.work, it = w.k === 'more' && w.what && G.INV[w.what], back = G.hereTown(); G.enterTown(G.townOf(p));
    if (it && !known(w.what) && !w.stop) { d.id = w.what; d.want = it.want; } else { d.id = null; if (!w.stop && G.WORKS[w.k]) d.want = G.WORKS[w.k].want === 'safe' ? 'rest' : G.WORKS[w.k].want; }
    G.enterTown(back);
  }
  G.dreamMeans = function (p, m) {
    if (!p.dream || p.dream.state === 'dreamt' || !m) return false;
    if (m.saw) p.dream.saw = String(m.saw).slice(0, 160);
    if (m.want && G.WANTS.indexOf(m.want) >= 0) p.dream.want = m.want;
    if (m.id && G.item(m.id)) p.dream.id = m.id;
    if (m.hint && G.hintSet) G.hintSet(p, m.hint, m.reply);                // Claude has understood something the words alone did not say
    if (m.work && G.WORKS && G.WORKS[m.work] && !(p.dream.work && p.dream.work.k)) { p.dream.work = { k: m.work, big: 0 }; aboutBuilding(p); }          // Claude has seen a building in it
    G.emit('dream', { p: p });
    return true;
  };
  function startDream(p) {
    var d = p.dream, it = d.id && G.item(d.id);
    d.state = 'dreaming'; d.began = G.S.tick;
    p.say = { icon: it && it.era <= G.era().id + 1 ? d.id : d.want ? G.wantIcon(d.want) : 'ui_star', until: G.soon(90), kind: 'think' };
    G.emit('dream', { p: p });
  }
  function endDream(p) {
    var d = p.dream, it = d.id && G.item(d.id), far = it && it.era > G.era().id + 1, st;
    d.state = 'dreamt'; d.woke = G.S.tick;
    if (d.heart) p.heart = { k: d.heart, until: G.S.tick + C.DAY * 12 };
    var simple = !!(d.hint && d.hint.only), cause = !simple && G.readCause && G.age(p) >= 14 && !(G.goalOwn && G.goalOwn(d.text, p)) ? G.readCause(d.text, p) : null;                          // a note about people, not about things: js/49-persuade.js
    if (cause) { d.causeK = cause.k; if (!d.saw) d.saw = G.causeSaw(cause); d.cause = G.takeToHeart(p, cause, d.text) ? 1 : 0; if (d.heart === 'war' && !d.cause) p.heart = null; }
    var aim = !simple && G.goalFromDream ? G.goalFromDream(p, d.text, cause) : null; if (aim) { d.aim = aim.took ? 1 : 0; if (!d.saw) d.saw = aim.saw; }          // a note about their own life: js/49-goals.js
    if (!d.saw && G.hintSaw) d.saw = G.hintSaw(p, d) || '';
    if (!d.saw && d.heart) d.saw = G.pick(HEART[d.heart]);
    if (!d.saw && d.work && G.wishSaw) d.saw = G.wishSaw(p, d.work) || '';
    if (!d.saw) d.saw = it ? (far ? 'something nobody has a name for yet' + (it.does ? ': ' + low(it.does).replace(/\.$/, '') : '') : G.an(d.id)) : d.want ? DREAMT[d.want] : 'a voice from the sky that said something they could not quite understand';
    d.saw = d.saw.replace(/^(he|she|they|\w+) dreamed (of |about )?/i, '').replace(/\.$/, '');
    if (d.work && G.wishDreamt && G.wishDreamt(p, d, it)) { if (G.hintWoke) G.hintWoke(p, d); return; }                // something to build. Nothing is built the next morning, but it has begun: js/49-works.js
    if (d.want) G.bother(p, d.want, 45); else G.bother(p, 'learn', 18);
    if (it && !known(d.id) && G.age(p) >= 12 && !d.cause) {
      p.dreamIdea = { id: d.id, want: d.want || it.want, until: G.S.tick + C.DAY * 6 };
      st = dreamStep(p); if (st) d.became = st;
    }
    if (p.dreamIdea && G._.devoted && G._.devoted(p)) p.dreamIdea.until = G.S.tick + C.DAY * 40;          // they do not let go of it after a week
    if (G.note) G.note(p, 'dream', 'ui_sleep', 'Dreamed of ' + d.saw + (d.became ? ', and woke thinking of ' + G.an(d.became) + '.' : '.'), '', d.became);
    if (G.wonder) G.wonder(p, 'dream', 26);
    G.log('note', p.name + ' dreamed of ' + d.saw + (d.became ? ', and woke with an idea.' : d.cause ? ', and could not shake it off.' : d.cause === 0 ? '. By noon it was forgotten.' : d.heart === 'peace' ? ', and woke wanting peace.' : d.heart === 'war' ? ', and woke with clenched hands.' : '.'), { who: [p.id], what: d.became });
    if (G.hintWoke) G.hintWoke(p, d);                                      // what they say to it, and what they do about it today
    G.emit('dream', { p: p });
  }
  /* What they can start on now because of the dream: the thing itself, a first step toward it, or nothing while another idea keeps them busy. */
  function dreamStep(p) {
    var q = p.dreamIdea, steps;
    if (!q || known(q.id) || G.S.projects.some(function (x) { return (x.first && x.by === p.id) || x.what === q.id; })) return null;
    steps = G.missingFor(q.id).filter(function (x) { return G.feasible(G.item(x)); });
    return steps.length ? (steps.indexOf(q.id) >= 0 ? q.id : steps[0]) : null;
  }
  /* A note is dreamed when sleep comes, wherever it finds them: in a bed, under a tree, on the deck of a ship. And whoever sits still for a while, by the fire, in the shade or
     at a long meeting, nods off when there is something to dream. It stays with them on waking. */
  var DOZE = { warm: 1, fireside: 1, shade: 1, stars: 1, grieve: 1, meet: 1, idle: 1, travel: 1 }, still = new WeakMap();
  function sitsStill(p) { return !!p.act && !!DOZE[p.act.type] && p.pose === 'sit' && !p.carry; }
  function rests(p) {
    var d = p.dream, n;
    if (d.state === 'waiting') {
      if (p.pose === 'sleep') { if (p.act && p.act.n > 10) startDream(p); return; }
      if (!sitsStill(p)) { still.delete(p); return; }
      n = (still.get(p) || 0) + 1; still.set(p, n); if (n > 12) { still.delete(p); d.nod = p.act.type; startDream(p); }
    }
    if (d.state !== 'dreaming') return; if (d.nod && sitsStill(p)) { p.pose = 'sleep'; return; }
    if (d.nod || p.pose !== 'sleep') {
      delete d.nod; if (d.began !== undefined && G.S.tick - d.began < 10) { d.state = 'waiting'; delete d.began; return; }          // woken before it had even begun: it comes back the next time
      endDream(p);
    }
  }
  /* Those who are away sleep beside the road, and sailors take turns. */
  function roadDreams() {
    var S = G.S, back; S.people.forEach(function (p) {
      var d = p.dream, t; if (!d || d.state === 'dreamt' || !G.owns(p.at ? 0 : p.town)) return; if (!p.at) { if (d.road) { delete d.road; if (d.state === 'dreaming') home(p, endDream); } return; } t = G.trip(p.at); if (!t) return;
      if (d.state === 'waiting' && (t.camp || t.wait || (t.sea && G.chance(0.05)))) { d.road = S.tick; startDream(p); }
      else if (d.state === 'dreaming' && S.tick - (d.road || 0) > 70 && !(t.camp && !t.sea && G.darkness() > 0.75)) { delete d.road; home(p, endDream); }
    });
    function home(p, fn) { back = G.hereTown(); G.enterTown(G.homeTown ? G.homeTown(p) : G.townOf(p)); fn(p); G.enterTown(back); }
  }
  var plainLive = G.live;
  G.live = function (p) {
    plainLive(p);
    if (p.dream && p.dream.state !== 'dreamt') rests(p);
    if (p.dreamIdea && (G.S.tick + p.id) % 20 === 0 && p.act && !p.act.busy && !p.in && p.pose !== 'sleep' && G.date().t > C.DAWN && G.date().t < C.NIGHT) {
      var q = p.dreamIdea, st = dreamStep(p);
      if (known(q.id) || G.S.tick > q.until) p.dreamIdea = null;
      else if (st) {
        if (st === q.id || !G._.devoted || !G._.devoted(p) || G.item(q.id).era > G.era().id + 1) p.dreamIdea = null;          // the first two go on from one step to the next
        if (p.dream && p.dream.id === q.id) { p.dream.became = st; p.dream.woke = G.S.tick; G.emit('dream', { p: p }); }
        G.release(p);
        p.act = { type: 'think', label: 'Thinking about a dream', steps: [['pose', 'think', 30], ['do', 'inspired', st, q.want, st === q.id ? null : q.id]], i: 0, n: 0, busy: true };
        p.say = { icon: 'ui_idea', until: G.soon(60), kind: 'think' };
      }
    }
  };

  /* ------------------------------------------------------------ words */
  var MASS = {};
  'cord pitch flour flatbread stew cheese bread leather yarn cloth charcoal brick copper bronze iron steel nails plank glass paper ink concrete plastic soap wire plumbing penicillin glass_window stone_path road standing_stones sandals shoes woven_clothes dyed_clothes modern_clothes spectacles bronze_tools iron_tools gears'.split(' ').forEach(function (k) { MASS[k] = 1; });
  /* "a basket", "an oven", "cord", "the internet" */
  G.an = function (id) {
    var it = G.item(id), n = it ? low(it.name) : String(id);
    if (/^the /.test(n)) return n;
    if (MASS[id] || G.RAW[id] || (!G.INV[id] && /[^s]s$/.test(n))) return n;
    return (/^[aeiou]|^hour/.test(n) ? 'an ' : 'a ') + n;
  };
  G.the = function (id) { var it = G.item(id), n = it ? low(it.name) : String(id); return /^the /.test(n) ? n : 'the ' + n; };

  var FIRST = {
    quarry: '{n} opened the first quarry. It is a hole, and all of it is theirs.', mine: '{n} went down the first mine and came up again, which was the better half of it.', windlass: '{n} turned the first windlass, and a basket came up without anybody under it.', oil_well: '{n} drilled the first oil well.', salted_fish: '{n} packed the first fish in salt.', blasting: '{n} set off the first blast, from a good way off.', mine_pump: '{n} started the first steam pump, and the water went up and out.',
    rock_knife: '{n} struck one rock with another and made the first rock knife.', campfire: '{n} lit the first campfire.', field: '{n} planted the first field.', roast: '{n} cooked the first supper over the fire.', cord: '{n} twisted the first cord.', basket: '{n} wove the first basket.',
    leaf_bed: '{n} piled up the first bed of leaves.', bread: '{n} baked the first bread.', flatbread: '{n} baked the first flatbread on a hot stone.', pot: '{n} drew the first clay pot out of the fire.', hut: '{n} finished the first hut. It has a door.', writing: '{n} pressed the first signs into clay.',
    painted_rock: '{n} painted the first picture.', bone_flute: '{n} played the first tune.', copper: '{n} melted green rock and poured out copper.', bronze: '{n} mixed two metals and got a better one.', iron: '{n} hammered the first iron.', glass: '{n} turned sand into glass.', wheel: '{n} made the first wheel.',
    sailboat: '{n} let the wind do the rowing.', bridge: '{n} crossed the river with dry feet.', clock_tower: '{n} set the first clock going.', printing_press: '{n} printed the first page.', steam_engine: '{n} got the first steam engine turning.', balloon: '{n} went up in the first balloon and saw the whole garden at once.',
    steam_train: '{n} drove the first train.', telegraph: '{n} sent the first message down a wire.', generator: '{n} started the power house.', light_bulb: '{n} switched on the first light bulb.', camera: '{n} took the first photograph.', telephone: '{n} made the first telephone call.', bicycle: '{n} rode the first bicycle, mostly upright.',
    plumbing: '{n} turned a tap, and water came.', car: '{n} drove the first motor car through the village.', airplane: '{n} flew.', radio: '{n} caught a voice out of the air.', cinema: '{n} opened the first movie theater.', television: '{n} switched on the first television.', computer: '{n} built the first computer.',
    robot: '{n} built a helper out of metal. It waved.', internet: '{n} joined everything to everything.', rocket: '{n} sent the first rocket to the stars. It began with one rock striking another.', school: '{n} opened the first school.', library: '{n} opened the first library.', memorial: '{n} set up the first memorial stone.', well: '{n} dug the first well.'
  };
  G.firstLine = function (it, p) {
    if (FIRST[it.id]) return FIRST[it.id].replace('{n}', p.name);
    var verb = it.kind === 'food' ? 'cooked' : it.kind === 'home' || it.kind === 'place' ? 'built' : it.kind === 'wear' ? 'wore' : 'made';
    return p.name + ' ' + verb + ' the first ' + low(it.name).replace(/^the /, '') + '.';
  };

  /* Why an idea came, from what really happened to this person. */
  function count(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  G.because = function (p, want) {
    var S = G.S, n = p.name, id, most = null, d = p.day || { trips: {} }, she = p.sex === 'f' ? 'she' : 'he', her = p.sex === 'f' ? 'her' : 'his', kid, sick, dead, h = G.byId(S.builds, p.home), season = G.date().season;
    if (p.dream && p.dream.became && S.tick - (p.dream.woke || 0) < 260) return n + ' dreamed of ' + p.dream.saw + '.';
    for (id in d.trips) if (!most || d.trips[id] > d.trips[most]) most = id;
    var r = G.hash(p.id, Math.floor(S.tick / 97), 4);
    function one(a) { return a[Math.floor(r * a.length)]; }
    switch (want) {
      case 'carry': return most && d.trips[most] > 1 ? n + ' has carried ' + count(d.trips[most]) + ' armfuls of ' + many(most) + ' home today.' : one([n + ' is tired of walking the same way over and over with full arms.', n + ' dropped half of what ' + she + ' was carrying. Again.']);
      case 'food': return p.need.food < 40 ? n + ' went hungry today.' : one(['The stores are nearly empty, and ' + n + ' knows it.', n + ' is tired of eating the same thing.', 'There are more mouths than ' + n + ' can feed by picking alone.']);
      case 'warmth': return p.day && p.day.cold ? n + ' lay awake shivering last night.' : season === 3 ? 'The winter wind goes right through ' + n + '.' : one(['The nights are cold and very dark, and ' + n + ' is tired of both.', n + ' cannot get ' + her + ' hands warm.']);
      case 'rest': return !h || (p.day && p.day.ground) ? n + ' woke up sore from sleeping on the ground.' : G.since(h.tick || 0) > 8 ? one(['The roof of ' + G.the(h.k) + ' leaks again, and ' + n + ' has moved the bed three times.', 'There are too many of them in ' + G.the(h.k) + ', and all of them snore.', G.cap(G.the(h.k)) + ' has gone crooked with the years, and ' + n + ' lies awake listening to it creak.']) : 'Another short night in ' + G.the(h.k) + ', and ' + n + ' feels every bit of it.';
      case 'gather': return one([n + ' spent half the day on one small load.', n + ' hit the same tree a hundred times today.', 'It takes ' + n + ' forever to bring in what everybody needs.']);
      case 'craft': return one([n + ' has sore hands and nothing that fits the work.', n + ' tore it, bent it and bit it, and it still would not come out right.', n + ' knows there must be a better way to do this.']);
      case 'joy': return one(['The evenings are long, and ' + n + ' is restless.', n + ' has not laughed all day.', n + ' wants to give the others something to smile about.']);
      case 'health': sick = G.folk().filter(function (q) { return q.sick; })[0]; return sick ? (sick === p ? n + ' is ill and tired of it.' : sick.name + ' is ill, and ' + n + ' cannot just sit there.') : n + ' worries about who will fall ill next.';
      case 'learn': kid = S.people.filter(function (q) { return (q.mom === p.id || q.dad === p.id) && G.age(q) > 3 && G.age(q) < 14; })[0]; return kid && r < 0.6 ? kid.name + ' keeps asking ' + n + ' why.' : one([n + ' keeps losing count of the days.', n + ' lies awake wondering how it all fits together.', n + ' forgot something important again.']);
      case 'store': var sp = G.hereTown().spoiled; return sp ? n + ' found ' + (sp.n > 3 ? 'a good part of the ' : 'some of the ') + many(sp.id) + ' spoiled this morning.' : n + ' hates to see good food go bad.';
      case 'travel': return one([n + '\u2019s feet ache from the long walk.', n + ' waded through the cold river again today.', n + ' wonders what lies past the edge of what they know.']);
      case 'wonder': return one([n + ' lay awake asking who lit the stars.', n + ' wants a place to go with the big questions.', n + ' feels there is more to it all than eating and sleeping.']);
      case 'safe': return p.fought ? one([n + ' stood in front of somebody with a spear, and there was nothing in between.', n + ' does not want to be that afraid again.']) : one([n + ' heard all of it through the wall.', 'Nobody in ' + G.townOf(p).name.replace(/^The /, 'the ') + ' has slept well since they came.', n + ' wants the little ones to sleep through the night again.']);
      case 'love': dead = S.gone[S.gone.length - 1]; return dead ? n + ' misses ' + dead.name + '.' : n + ' wants to show somebody how much they matter.';
    }
    return n + ' could not stop thinking about it.';
  };
  G.askText = function (p, want) {
    var n = p.name;
    return {
      carry: n + ' cannot find any way to get more home in one trip.', food: n + ' cannot see how to keep everybody fed.', warmth: n + ' is still cold, whatever they try.', rest: n + ' has not slept well in days and does not know what would help.',
      gather: n + ' is worn out from fetching and can see no easier way.', craft: n + ' needs steadier hands than anyone has, and there is no tool for it.', joy: 'The evenings are long, and ' + n + ' has run out of ways to fill them.', health: 'People keep falling ill, and ' + n + ' does not know how to help.',
      learn: n + ' has a question that nothing here can answer.', store: n + ' cannot find a way to keep the food from going bad.', travel: n + '\u2019s legs give out long before the day does.'
    }[want] || n + ' is stuck and does not know what would help.';
  };

  var BOTHER = {
    carry: 'Too many trips with full arms', food: 'Never quite enough good food', warmth: 'Cold nights', rest: 'Bad sleep', gather: 'Gathering takes forever', craft: 'Sore hands and no right tool', joy: 'Long evenings with nothing to do', health: 'Worry about falling ill', learn: 'Questions nobody can answer',
    safe: 'Afraid of the next time', store: 'Food spoils before it is eaten', travel: 'Aching feet', love: 'Missing someone', wonder: 'Questions about life and death'
  };
  G.bothers = function (p) {
    var out = [], k;
    for (k in p.bother) if (p.bother[k] > 8) out.push({ want: k, text: BOTHER[k], level: Math.round(p.bother[k]) });
    return out.sort(function (a, b) { return b.level - a.level; });
  };
  G.doing = function (p) { var w = (G.boats && G.boats.words(p)) || (G.wayWords && G.wayWords(p)); return w ? w : p.act ? p.act.label : p.pose === 'sleep' ? 'Asleep' : 'Looking around'; };
  G.feeling = function (p) {
    var n = p.need, S = G.S, a = G.age(p);
    if (p.sick) return p.wound && S.tick - p.wound < C.DAY * 9 ? 'Wounded, getting better' : 'Ill'; if (p.pose === 'sleep') return p.dream && p.dream.state === 'dreaming' ? 'Dreaming' : 'Asleep';
    if (p.grief && p.grief > S.tick) return 'Grieving'; if (n.water < 22) return 'Thirsty'; if (n.food < 22) return 'Hungry'; if (n.warm < 28) return 'Cold'; if (n.rest < 16) return 'Worn out';
    if (S.projects.some(function (q) { return q.first && q.by === p.id; })) return 'Inspired'; if (G.stuck(p)) return 'Stuck';
    if (n.company < 20) return 'Lonely'; if (n.joy < 22) return a < 14 ? 'Bored' : 'Restless'; if (p.mate && (p.bond[p.mate] || 0) < 85 && n.joy > 50) return 'In love';
    return n.joy > 72 ? 'Happy' : n.joy > 45 ? 'Content' : 'Getting by';
  };

  var SAY = {
    food: ['My stomach is louder than the river.', 'I could eat the whole berry bush. And the bush.', 'Food first. Then we will see.'], water: ['My tongue feels like bark.', 'Water. Right now.'], rest: ['My eyes keep closing by themselves.', 'I could sleep standing up.'], warm: ['I cannot feel my fingers.', 'The cold finds every gap.'],
    company: ['It is very quiet with nobody to talk to.', 'I wonder where the others are.'], joy: ['Everything is work, work, work.', 'We used to laugh more.'],
    carry: ['If only I had three more arms.', 'I am sure I walked this way five times already.'], gather: ['This tree is winning.', 'There must be a faster way than this.'], craft: ['My hands know what they want to make. They just cannot do it yet.', 'Almost right is not right.'], learn: ['Why does the sun always come up on the same side?', 'I know I forgot something. But what?'],
    store: ['The food goes bad faster than we can eat it.', 'Nothing keeps. Nothing.'], travel: ['What is past those hills?', 'My feet are older than I am.'], health: ['I keep listening for a cough.', 'We should take better care of each other.'], love: ['I still set aside a place for them.', 'I thought I heard their voice this morning.'], wonder: ['Where do they go when they stop breathing?', 'Somebody must have lit the stars.'], warmth: ['The nights here are long and cold.', 'I dream of being warm.'],
    child: ['I found a beetle. It is mine now.', 'I can run faster than anyone. Watch.', 'When I am big I will build something enormous.', 'Why is it called a rock?', 'I am not tired.'], elder: ['I remember when there was nothing here but trees.', 'They do it all differently now. Better, mostly.', 'My knees say rain.', 'We started with nothing, you know.'],
    season: [['Everything smells of new leaves.', 'The garden is waking up.', 'Good day to plant something.'], ['The shade under the old tree is the best place in the world.', 'Long day. Good day.', 'The river is just right today.'], ['The leaves are turning. We should lay in food.', 'I like the smell of this season best.', 'Every night is a little longer.'], ['Snow makes everything quiet.', 'Winter always feels longer than it is.', 'Stay near the fire, everyone.']]
  };
  G.thought = function (p) {
    var S = G.S, r = G.hash(p.id, Math.floor((S.tick + p.id * 37) / 170), 8), pr = S.projects.filter(function (q) { return q.first && q.by === p.id; })[0], b, a = G.age(p), n = p.need, k, list, m = p.mate && G.byId(S.people, p.mate);
    function one(x) { return x[Math.floor(r * x.length)]; }
    if (p.pose === 'sleep') return p.dream && p.dream.state === 'dreaming' ? 'Zzz. A strange light. Somebody is telling me something.' : 'Zzz.';
    if (a < 2) return one(['Ba.', 'Da da da.', 'Oooh.']);
    if (pr && pr.spark && r < 0.8) return pr.spark;
    for (k in { water: 1, food: 1, warm: 1, rest: 1 }) if (n[k] < 24) return one(SAY[k]);
    if (p.dream && p.dream.state === 'dreamt' && S.tick - p.dream.woke < C.DAY && r < 0.6) return 'I keep thinking about that dream.';
    if (a < 12) return one(SAY.child);
    if (G.tradeThought && (k = G.tradeThought(p, r))) return k;            // for somebody else, and what one gets for it
    if (G.goalThought && (k = G.goalThought(p, r))) return k;
    if (p.preg && r < 0.5) return one(['It kicked. I felt it kick.', 'Soon there will be one more of us.']);
    if (m && r < 0.2) return one([m.name + ' makes everything easier.', 'I like the way ' + m.name + ' hums while working.', 'I should bring ' + m.name + ' some flowers.']);
    if (G.moralThought && (k = G.moralThought(p))) return k;               // right and wrong, or what weighs on them
    b = G.bothers(p)[0];
    if (b && b.level > 30 && r < 0.72 && SAY[b.want]) return G.hash(p.id, S.tick >> 8, 3) < 0.5 ? SAY[b.want][0] : SAY[b.want][1] || SAY[b.want][0];
    if (n.company < 30) return one(SAY.company); if (n.joy < 30) return one(SAY.joy);
    if (a > 60 && r < 0.6) return SAY.elder[Math.floor(r / 0.6 * SAY.elder.length)];
    if (G.skyThought && (k = G.skyThought(p, r))) return k;
    list = SAY.season[G.date().season];
    return one(list);
  };

  /* ------------------------------------------------------------ reading the world */
  G.era = function () { var e = G.ERAS[0], i; for (i = 1; i < G.ERAS.length; i++) if (known(G.ERAS[i].by)) e = G.ERAS[i]; return e; };
  G.progress = function (pr) {
    var it = G.item(pr.what), have = 0, need = 0, site = pr.site && G.byId(G.S.builds, pr.site), parts;
    parts = Object.keys(it.uses).map(function (k) { var ids = G.either(k), h = Math.min(it.uses[k], pr.have[k] || 0); have += h; need += it.uses[k]; return { key: k, id: ids.filter(function (x) { return has(x); })[0] || ids[0], have: h, need: it.uses[k] }; });
    return {
      parts: parts, tools: it.with.map(function (t) { return { id: t, ok: has(t) >= 1 || (G.owned && G.owned(t) >= 1) || (G.INV[t] && G.INV[t].tool && Object.keys(G.INV[t].tool).some(function (r) { return G.toolFor(r).power >= G.INV[t].tool[r]; })) }; }),
      place: it.at ? { id: it.at, ok: G.built(it.at).length > 0 && !(G._.coldAt && G._.coldAt(it.at, it)) } : null, share: G.clamp((need ? have / need : 1) * (it.w ? 0.5 : 0.85) + (site ? (site.done || 0) * 0.5 : 0), 0, 1), site: site ? site.done : null
    };
  };
  G.comfort = function () {
    var o = { food: 0, water: 0, rest: 0, warm: 0, company: 0, joy: 0, health: 0 }, n = 0, k;
    G.ownFolk().forEach(function (p) { if (G.age(p) < 2) return; n++; for (k in o) o[k] += k === 'health' ? p.health : p.need[k]; });
    for (k in o) o[k] = n ? Math.round(o[k] / n) : 0;
    return o;
  };
  G.leadsTo = function (id) {
    var out = [], all = [G.INV, G.S.custom];
    all.forEach(function (set) { for (var k in set) { var i = set[k]; if (i.with.indexOf(id) >= 0 || i.at === id || i.needs.indexOf(id) >= 0 || Object.keys(i.uses).some(function (u) { return G.either(u).indexOf(id) >= 0; })) out.push(k); } });
    return out;
  };
  G.log = function (kind, text, o) {
    o = o || {};
    var e = { t: G.S.tick, kind: kind, text: text, who: (o.who || []).slice(), what: o.what || null, big: !!o.big };
    G.S.log.push(e); G.emit('log', e);
    return e;
  };

  /* ------------------------------------------------------------ keeping it: one string that holds the whole world */
  G.pack = function () { var w = G.packing(); while (!w.go(0)); return w.text; };
  /* The same in small steps, so that nobody has to stop for it: go(until) works until that moment and says whether it is done, then text is there. Nothing may
     happen in the world in between; whoever uses it lets the clock wait: js/99-main.js. */
  G.packing = function () { G._.finish();
    var w = { text: null, tick: G.S.tick, world: G.S, go: function (until) { for (;;) { if (work.next().done) return true; if (until && performance.now() > until) return false; } } }, work = packed(w);
    return w;
  };
  function short(k, v) { return typeof v === 'number' && v % 1 ? Math.round(v * 1000) / 1000 : v; }           // three decimals are enough
  var LONG = /\.\d{4}|e-/;
  function* packed(w) {
    var S = G.S, o, i, out = [];
    if (G.packMinds) for (i = 0; i < S.people.length; i += 6) { try { G.packMinds(S.people.slice(i, i + 6)); } catch (e) { G.fault(e, 'saving the world'); } yield; }
    o = Object.assign({}, S);
    delete o.stock; delete o.projects; delete o.nodes; delete o.animals;             // they belong to the towns
    if (G.startKnowing) { delete o.known; delete o.shelved; delete o.nextIdea; delete o.nextOwn; }
    o.towns = [];
    for (i = 0; i < S.towns.length; i++) {
      var t = S.towns[i], q = Object.assign({}, t); G.enterTown(t); q.land = G.packLand(); delete q.nodes;
      q.map = Object.assign({}, t.map, { camp: t.camp }); ['t', 'seen', 'wear'].forEach(function (k) { delete q.map[k]; });
      o.towns.push(q); G.enterTown(G.town(G.focus)); yield;
    }
    delete o.map; o.v = 2; o.focus = G.focus;
    if (G.packHerds && o.beasts) o.beasts = Array.isArray(o.beasts) ? G.packHerds(o.beasts) : [];                 // js/29-herds.js
    yield* write(o, 3, out); w.text = out.join('');
  }
  /* What JSON.stringify would write, piece by piece. Most things hold no long numbers, and then the browser's quick way does it. */
  function* write(v, deep, out) {
    var k, n = 0, long = false, s;
    if (Array.isArray(v)) {
      out.push('[');
      for (k = 0; k < v.length; k++) {
        if (k) out.push(',');
        if (deep > 2 && v[k] && typeof v[k] === 'object') { yield* write(v[k], deep - 1, out); continue; }
        s = long ? undefined : JSON.stringify(v[k]); if (long || (s && LONG.test(s))) { long = true; s = JSON.stringify(v[k], short); }
        out.push(s === undefined ? 'null' : s); if ((k & 7) === 7 || s && s.length > 2000) yield;
      }
      out.push(']'); return;
    }
    out.push('{');
    for (k in v) if (Object.prototype.hasOwnProperty.call(v, k)) {
      if (v[k] === undefined || typeof v[k] === 'function') continue;
      out.push((n++ ? ',' : '') + JSON.stringify(k) + ':');
      if (deep > 1 && v[k] && typeof v[k] === 'object' && (Array.isArray(v[k]) || k === 'land' || deep > 3)) yield* write(v[k], k === 'towns' ? 3 : deep - 1, out);
      else { s = JSON.stringify(v[k]); out.push(LONG.test(s) ? JSON.stringify(v[k], short) : s); yield; }
    }
    out.push('}');
  }
  /* A world from the time when a year had 8 days. All it has lived keeps its dates and ages. What was set for a day to come is written on the calendar now. */
  function adopt(o) {
    var later = function (q, k) { if (q && q[k]) q[k] = G.cal(q[k]); };
    o.cal = G.OLD_CAL.map(function (q) { return q.slice(); }); o.flow = 1;
    ['nextIdea', 'nextOwn'].forEach(function (k) { later(o, k); });
    o.people.forEach(function (p) { later(p.preg, 'due'); });
    if (o.met && o.met.next) o.met.due = G.cal(o.met.next);
    (o.towns || []).forEach(function (t) { if (!t.rule) return; later(t.rule, 'next'); for (var k in t.rule.no) later(t.rule.no, k); });
    for (var k in o.ties) later(o.ties[k], 'asked');
  }
  G.unpack = function (text) {
    var o = JSON.parse(text), before = G.S, holes = o ? mend(o) : 0; if (holes) G.fault(new Error(holes + ' holes in the lists of a saved world'), 'opening a world');
    if (o && o.v === 1 && o.map && o.land && Array.isArray(o.towns) && o.towns.length) {           // a world from the first days of this program, when there was only the garden
      Object.assign(o.towns[0], { map: o.map, land: o.land, animals: o.animals || [], cx: 0, cy: 0 }); o.towns.length = 1; o.v = 2; delete o.land; delete o.map;
    }
    if (!o || o.v !== 2 || !Array.isArray(o.people) || !Array.isArray(o.towns) || !o.towns.length || !o.towns[0].map || !o.towns[0].land) throw new Error('This file does not hold a Garden of Two world.');
    ['builds', 'gone', 'pool', 'asks', 'trials', 'log', 'talks', 'thoughts', 'faiths', 'ships', 'lands', 'trips', 'wars', 'sides', 'meets', 'feuds', 'grudges', 'frays', 'idols', 'causes'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; });
    ['known', 'custom', 'found', 'shelved', 'worn', 'seasons', 'trod', 'ties'].forEach(function (k) { if (!o[k]) o[k] = {}; });
    if (!Array.isArray(o.works)) o.works = [];
    if (G.unpackHerds && Array.isArray(o.beasts)) o.beasts = G.unpackHerds(o.beasts);
    ['woes', 'woe', 'peaks'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; });
    o = G.cast('world', o); o.towns = o.towns.map(function (t) { return G.cast('town', t); }); o.people = o.people.map(function (p) { return G.cast('person', p); });          // js/00-core.js: everybody with the same fields in the same order
    G.S = o; if (!Array.isArray(o.cal) || !o.cal.length) adopt(o);
    try {
      o.towns.forEach(function (t, n) {
        G.useLand(n); o.map = t.map; o.nodes = []; o.animals = t.animals = t.animals || []; o.stock = t.stock; o.projects = t.projects; G.focus = t.id;
        G.unpackLand(t.land); t.land = undefined; t.map = o.map; t.nodes = o.nodes;
        if (n === 0 && G.P) G.P.home(t.map, o.seed);
      });
      o.map = o.towns[0].map; o.nodes = o.towns[0].nodes; o.animals = o.towns[0].animals; o.stock = o.towns[0].stock; o.projects = o.towns[0].projects;
      G.focus = G.byId(o.towns, o.focus) ? o.focus : o.towns[0].id; o.focus = undefined; G.useLand(0);
      o.people.forEach(fit); if (G.adoptKnowing) G.adoptKnowing(o);
    } catch (e) { G.S = before; G.emit('loaded'); throw new Error('This file is damaged and could not be opened.'); }
    G.emit('loaded'); G.enterTown(G.town(G.focus));
    return o;
  };
})();
