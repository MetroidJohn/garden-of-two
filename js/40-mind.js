/* Garden of Two — how people feel, tire, decide, work and get ideas.

   The heart of it: every day wears on people in real, particular ways. Another trip with full arms, a cold night, sleep on
   bare ground, food gone bad. Each of those adds to a "bother" of its own kind. When one grows strong enough, it turns
   into an idea for something that would help, if the know-how for it is there. Then they gather the parts, shape them
   with the right tool, and it is theirs forever.

   A person does one thing at a time, an "act": a short list of steps such as go, work, take, drop. Acts are plain data, so a
   saved world carries on in the middle of a swing. */
(function () {
  'use strict';
  var C = G.C;

  /* Lookups that are never saved, thrown away whenever a world is loaded: X for the whole world, R for the town whose people
     are being thought about right now. */
  var X = {}, RT = {}, T = null, R;
  function freshTown() {
    return { board: null, boardAt: -99, byKind: null, open: {}, openAt: -999, busyNode: {}, unseen: {}, sought: {}, badUntil: {}, thoughts: {}, thoughtsAt: -999, allSeen: false, folk: [], folkAt: -1 };
  }
  function reset() { G.useLand(0); X.paths = {}; X.after = {}; RT = {}; T = null; R = freshTown(); if (G.S && G.S.towns) G.enterTown(G.S.towns[0]); }
  /* Every town has its own stores, plans, homes, jobs and its own book of what it knows (js/38-knowing.js). While a town's people live
     their tick, G.S.stock, G.S.projects, G.S.known and G.S.map.camp are that town's. */
  G.enterTown = function (t) {
    if (T === t || !t) return;
    T = t; R = RT[t.id] || (RT[t.id] = freshTown());
    G.S.stock = t.stock; G.S.projects = t.projects;
    if (G.startKnowing) { if (!t.known) G.startKnowing(t); G.S.known = t.known; G.S.shelved = t.shelved = t.shelved || {}; }
    if (t.map) { G.S.map = t.map; G.S.nodes = t.nodes; G.S.animals = t.animals; }
    if (G.S.map) G.S.map.camp = t.camp;
    G.useLand(Math.max(0, G.S.towns.indexOf(t)));
    if (G.airHere) G.airHere(t);                         // its own season and weather: js/21-climate.js
  };
  G.hereTown = function () { return T; };
  if (!G.knows) { G.knows = function (t, id) { return !!G.S.known[id]; }; G.eraOf = function () { return G.era(); }; }          // without js/38-knowing.js, what one town knows all of them know
  function clock() { return T && T.nextIdea !== undefined ? T : G.S; }        // when the next big idea may come, and the next one of their own
  /* The people of this town who are at home in it (not at sea). */
  function folk() {
    var S = G.S;
    if (R.folkAt !== S.tick || R.folkN !== S.people.length) { var l = S.people, n = l.length, id = T.id, out = [], i, p; for (i = 0; i < n; i++) { p = l[i]; if (p.town === id && !p.at && !(p.guest && G.isFoe && G.isFoe(p))) out.push(p); } R.folk = out; R.folkAt = S.tick; R.folkN = n; }
    return R.folk;
  }
  G.folk = folk;
  /* Those of them who belong here. Whoever is a guest, or has come to fight, is not counted when it is about beds, bread, work or votes. */
  G.ownFolk = function () { var l = folk(), i; if (R.ownOf !== l) { R.ownOf = l; R.own = []; for (i = 0; i < l.length; i++) if (!l[i].guest) R.own.push(l[i]); } return R.own; };
  /* Everybody who belongs to a town, wherever they are right now: at home, on a journey, or a guest somewhere else. */
  G.peopleOf = function (t) { return G.S.people.filter(function (p) { var q = p.guest && G.trip ? G.trip(p.guest) : null; return (q ? q.home : p.town) === t.id; }); };
  G.folkChanged = function () { for (var k in RT) RT[k].folkAt = -1; };
  function setProjects(list) { G.S.projects = T.projects = list; }
  G.setProjects = setProjects;
  reset();
  G.on('loaded', reset);
  /* Other copies of the world have told what they have done (js/50-together.js). What is only looked up is looked up again. What a town had in mind stays, if it was lived here. */
  G.on('patched', function (e) {
    var k, r, p, t = T; for (k in RT) { r = RT[k]; if (!e.mine[k]) { delete RT[k]; continue; } r.folkAt = -1; r.byKind = null; r.boardAt = r.toolsAt = -99; r.openAt = -999; r.levels = r.late = r.kinds = r.skills = null; }
    for (k in X.paths) if (X.paths[k]) { p = G.byId(G.S.people, +k); if (!p || !e.mine[p.town]) delete X.paths[k]; } T = null; G.enterTown(t || G.S.towns[0]);
  });

  /* ------------------------------------------------------------ small lookups */
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function many(id) { return low(G.nameOf(id, 2)); }
  function has(id) { return G.S.stock[id] || 0; }
  function add(id, n) { var s = G.S.stock; s[id] = (s[id] || 0) + n; if (s[id] <= 0) delete s[id]; R.boardAt = -99; if (G.INV[id] && G.INV[id].tool) R.toolsAt = -99; }
  G.addStock = add;
  function known(id) { return !!G.S.known[id]; }
  function byKind() {
    if (!R.byKind) { var l = G.S.builds, i, b; R.byKind = {}; for (i = 0; i < l.length; i++) { b = l[i]; if (b.town === undefined || b.town === T.id) (R.byKind[b.k] = R.byKind[b.k] || []).push(b); } }
    return R.byKind;
  }
  G.built = function (k) { return byKind()[k] || []; };
  /* Whoever puts up, takes down or turns a building into another one says so with G.buildsChanged(): then what is kept about them is worked out again. */
  G.buildsChanged = function () { for (var k in RT) { RT[k].byKind = RT[k].houses = null; RT[k].boardAt = -99; RT[k].openAt = -999; } if (G.refreshGrid) G.refreshGrid(); };
  /* All buildings of a town, or of this one, in the order in which they were put up. */
  G.houses = function (t) {
    var r = !t || t === T ? R : RT[t.id] || (RT[t.id] = freshTown()), id = (t || T).id, l = G.S.builds, i, n = l.length; if (r.houses && r.housesOf === l && r.housesN === n) return r.houses;
    r.houses = []; r.housesOf = l; r.housesN = n; for (i = 0; i < n; i++) if (l[i].town === id) r.houses.push(l[i]); return r.houses;
  };
  function buildById(id) { return id ? G.byId(G.S.builds, id) : null; }
  function person(id) { return G.byId(G.S.people, id); }

  /* All inventions there are in this world: the built-in ones and Claude's. Those that come on a clock of their own (more) are thought of in js/50-things.js. */
  function eachInvention(fn) { var k; for (k in G.INV) if (!G.INV[k].more) fn(G.INV[k]); for (k in G.S.custom) fn(G.S.custom[k]); }

  /* What this town knows, by kind: tools, food, clothes and so on. Kept until it learns or forgets something. */
  var NOTHING = [];
  function knownOf(kind) { if (!R.kinds) { R.kinds = {}; for (var id in G.S.known) { var it = G.item(id), k = it && (it.more && /^(goods|tool)$/.test(it.kind) ? 'small' : it.kind); if (it) (R.kinds[k] = R.kinds[k] || []).push(it); } } return R.kinds[kind] || NOTHING; }

  /* Points in one domain, from everything this town knows. Paths and pipes count once they have been laid here, and things that nobody here can make count for half. */
  G.level = function (domain) {
    if (!R.levels) {
      R.levels = {}; var id, it, d, K = G.S.known, odd = (T && T.odd) || {}, half = {};
      for (id in K) { it = G.item(id); if (it && !(it.kind === 'works' && K[id].n === 0) && !(G._.still && G._.still(id))) for (d in it.fx) if (!(G.forOne && G.forOne(it, d))) R.levels[d] = (R.levels[d] || 0) + it.fx[d]; }
      for (id in odd) { it = !K[id] && G.item(id); if (it) for (d in it.fx) if (!(G.forOne && G.forOne(it, d))) half[d] = (half[d] || 0) + it.fx[d] / 2; }
      for (d in half) R.levels[d] = (R.levels[d] || 0) + Math.floor(half[d]);
    }
    return R.levels[domain] || 0;
  };
  /* The same for a town whose turn it is not. */
  G.levelIn = function (t, domain) { var r = RT[t.id], back = T, n; if (r && r.levels) return r.levels[domain] || 0; G.enterTown(t); n = G.level(domain); G.enterTown(back); return n; };
  /* How many inventions of earlier ages are still missing, by the want they would answer. */
  G.overdue = function () {
    if (!R.late) { var now = G.era().id, id, it; R.late = {}; for (id in G.INV) { it = G.INV[id]; if (it.era < now && !it.war && !it.dig && !known(id) && it.on !== 'coast' && it.on !== 'sea') R.late[it.want] = (R.late[it.want] || 0) + 1; } }
    return R.late;
  };
  G._.levelsAgain = function () { R.levels = null; };                                       // something has gone out, or burns again: js/49-fire.js
  G.lookAgain = function () { R.allSeen = R.homeSeen = false; };                             // there is more to see than they thought
  G.knowledgeChanged = function () { for (var k in RT) { if (G.startKnowing && RT[k] !== R) continue; RT[k].levels = RT[k].late = RT[k].kinds = RT[k].skills = null; RT[k].openAt = -999; RT[k].boardAt = -99; RT[k].thoughts = {}; } };

  /* The best tool they own for a kind of work: {id, power}. */
  G.toolFor = function (role) {
    if (G.S.tick - (R.toolsAt || -99) > 40) { R.tools = {}; R.toolsAt = G.S.tick; }
    if (R.tools[role]) return R.tools[role];
    var best = null, power = 0, id, it, l = toolsFor(role), i, s = G.S.stock;
    for (i = 0; i < l.length; i++) if (s[l[i]] !== undefined) { best = l[i]; power = G.INV[best].tool[role]; break; }          // the strongest comes first
    if (best && i + 1 < l.length && G.INV[l[i + 1]].tool[role] === power) { best = null; power = 0; for (id in s) { it = G.INV[id]; if (it && it.tool && it.tool[role] > power) { power = it.tool[role]; best = id; } } }          // several of the same strength: the one that has been there longest
    if (G.inUse) for (id in G.inUse(T)) { it = G.INV[id]; if (it && it.tool && it.tool[role] > power) { power = it.tool[role]; best = id; } }
    return (R.tools[role] = { id: best, power: power });
  };
  var TOOLS = null;
  function toolsFor(role) { var k, r; if (!TOOLS) { TOOLS = {}; for (k in G.INV) if (G.INV[k].tool) for (r in G.INV[k].tool) if (G.INV[k].tool[r] > 0) (TOOLS[r] = TOOLS[r] || []).push(k); for (r in TOOLS) TOOLS[r].sort(byPower(r)); } return TOOLS[role] || NOTHING; }
  function byPower(r) { return function (a, b) { return G.INV[b].tool[r] - G.INV[a].tool[r]; }; }
  G.on('loaded', function () { TOOLS = null; });
  G.townTool = G.toolFor;                              // js/43-gear.js: G.toolFor is about the one whose turn it is, and this about all of them
  function owned(id) { return has(id) + (G.inUse && T ? G.inUse(T)[id] || 0 : 0); }          // in the stores or in somebody's hands
  G.owned = owned;
  /* Do they have this tool, or a better one that does the same work? */
  var HARD = ['quern', 'hand_axe', 'stone_axe', 'stone_pick'];          // where the last loose stone has been built into something, one bakes and knocks with these
  function haveTool(id) {
    if (owned(id) >= 1 || id === 'stone' && HARD.some(function (k) { return owned(k) >= 1; })) return true;
    var it = G.item(id), r;
    if (it && it.tool) for (r in it.tool) if (G.townTool(r).power >= it.tool[r]) return true;
    return false;
  }
  /* Something to hold on to for whoever keeps things that hang on what this town knows: it is another one as soon as they learn or forget something. */
  G.knowing = function () { knownOf('tool'); return R.kinds; };
  function knowTool(role, power) {
    if (!R.skills) { R.skills = {}; knownOf('tool').forEach(function (it) { for (var r in it.tool) R.skills[r] = Math.max(R.skills[r] || 0, it.tool[r]); }); }
    return (R.skills[role] || 0) >= (power || 0.1);
  }

  var HUNTED = { meat: 1, hide: 1, bone: 1 };
  /* Can this raw material be had at all with what they know? */
  function rawAllowed(id) {
    if (HUNTED[id]) return knowTool('hunt');
    if ((id === 'wool' || id === 'milk') && G.herdGives) return G.herdGives(id);       // from those who live with them: js/29-herds.js
    if (id === 'wool' || id === 'milk') return G.built('pen').length > 0;
    if (id === 'ash') return G.built('campfire').length > 0;
    for (var l = sources(id), i = 0; i < l.length; i++) if (!l[i].role || knowTool(l[i].role, l[i].power)) return true;
    return false;
  }
  /* What it can be got from, by plant and stone: the same in every world. */
  var SOURCES = null;
  function sources(id) { var k, q, g; if (!SOURCES) { SOURCES = {}; for (k in G.NODE) { g = G.NODE[k].gives; for (q in g) if (g[q]) (SOURCES[q] = SOURCES[q] || []).push(g[q]); } } return SOURCES[id] || NOTHING; }
  G.on('loaded', function () { SOURCES = null; });
  /* And have they seen where to find it? Checked now and then, since it means looking over the land. */
  function rawOpen(id) {
    if (G.S.tick - R.openAt > 60) { R.open = {}; R.openAt = G.S.tick; }
    if (R.open[id] === undefined) {
      R.open[id] = rawAllowed(id);
      if (R.open[id] && !HUNTED[id] && id !== 'wool' && id !== 'milk' && id !== 'ash') {
        var seen = seenSomewhere(id);
        if (!seen) { R.open[id] = false; R.unseen[id] = G.S.tick; }
      }
    }
    return R.open[id];
  }
  function seenSomewhere(id) {
    return (G.anyNode ? G.anyNode(id, T.camp.x, T.camp.y) : !!G.nearestNode(id, T.camp.x, T.camp.y, {})) || !!(G.boats && G.boats.any(id));
  }
  function gettable(id) { return G.RAW[id] ? rawOpen(id) : known(id); }
  G.gettable = gettable;
  /* Could this town make it, with what it has and what lies and grows around it, all the way down to the raw materials? */
  G.handy = function (id) {
    var seen = {};
    function can(k) { return G.either(k).some(one); }
    function one(k) {
      if (has(k) > 2) return true; if (G.RAW[k]) return rawOpen(k); if (seen[k] !== undefined) return seen[k];
      var it = G.item(k); seen[k] = false; return (seen[k] = !!it && known(k) && (!it.at || G.built(it.at).length > 0) && Object.keys(it.uses || {}).every(can) && (it.with || []).every(function (t) { return has(t) || can(t); }));
    }
    return one(id);
  };

  G.carryCap = function (p) {
    var a = G.age(p), n = 2 + Math.min(20, G.level('carry'));
    return a < 12 ? Math.min(3, n) : a < 18 ? Math.max(2, Math.round(n * 0.75)) : n;
  };
  function vigor(p) {
    var a = G.age(p);
    return (a < 12 ? 0.6 : a < 18 ? 0.85 : a < 60 ? 1 : 0.75) * (p.sick ? 0.5 : 1) * (p.need.food < 15 || p.need.rest < 12 ? 0.7 : 1);
  }
  /* Practice. In a year that is lived day by day there is much more of it, and each time counts for less. */
  function skillUp(p, k, n) { p.skill[k] = Math.min(100, (p.skill[k] || 0) + (100 - (p.skill[k] || 0)) * 0.012 * (n || 1) * (G.living > 1 ? 0.35 : 1) * Math.max(0.05, G.share()) * (G.law && p.trade === k && G.law('trades') ? 1.35 : 1) * (G.custom && G.custom('teach') ? 1.15 : 1)); }
  function speed(p, domain, skill) { return (1 + 0.05 * (G.levelOf ? G.levelOf(p, domain) : G.level(domain))) * (0.75 + (p.skill[skill] || 0) * 0.008) * vigor(p) * (G.rulePace ? G.rulePace(domain) : 1) * (domain !== 'craft' || !G.law ? 1 : G.law('own') ? 1.12 : G.law('common') ? 0.94 : 1) * (G.jobSpeed ? G.jobSpeed(p, skill) : 1); }
  /* On a long day they walk, carry and work more often than on a short one, and are not worse off for it: each time counts for less. G.living: js/50-sim.js. */
  function bother(p, want, n) { if (n > 0 && G.age(p) >= 10) p.bother[want] = Math.min(100, (p.bother[want] || 0) + (G.living > 1 && !G.dawning ? n * 0.3 : n)); }
  G.bother = bother;
  function say(p, icon, ticks, kind) { p.say = { icon: icon, until: G.soon(ticks), kind: kind || 'say' }; }
  function near(p, x, y, r) { return Math.abs(G.dx(p.x, x)) <= r && Math.abs(p.y - y) <= r; }
  function camp() { return G.S.map.camp; }
  function pile() { return G.built('stock')[0]; }
  /* The fire people go to: one that burns, or one with embers, or at least the place where it was. warm: only one that gives any warmth. js/49-fire.js */
  function fire(warm) { var f = G.built('campfire'), i, e = null; for (i = 0; i < f.length; i++) { if (f[i].state === 0) return f[i]; if (f[i].state === 2 && !e) e = f[i]; } return e || (warm ? null : f[0] || null); }

  /* ------------------------------------------------------------ how the body feels, every tick */
  /* How fast joy wears off is the same for a whole town, until they learn something, or have another law or somebody else to decide. */
  function dulling() {
    var r = T.rule, l = r ? r.laws : null, n = l ? l.length : 0, k = r ? r.kind : null, d = R.dull, a, b, c; if (d && R.levels && d.levels === R.levels && d.laws === l && d.n === n && d.kind === k) return d;
    a = 1 + 0.025 * G.level('joy'); b = G.law && G.law('word') ? 0.94 : 1; c = G.rulePace ? G.rulePace('joy') : 1; return (R.dull = { levels: R.levels, laws: l, n: n, kind: k, awake: 0.05 / a * b * c, asleep: 0.006 / a * b * c });
  }
  G.feel = function (p) {
    var S = G.S, n = p.need, asleep = p.pose === 'sleep', k = asleep ? 0.4 : 1, a; if (S.tick % 1) return;          // nobody gets hungrier between two ticks of the clock, however many steps they take
    n.food = Math.max(0, n.food - 0.082 * k);
    n.water = Math.max(0, n.water - (G.thirst ? G.thirst(p) : known('water_skin') ? 0.075 : 0.1) * k);
    if (!asleep) n.rest = Math.max(0, n.rest - 0.15);
    n.company = Math.max(0, n.company - (asleep ? 0.01 : 0.05));
    n.joy = Math.max(0, n.joy - (asleep ? dulling().asleep : dulling().awake));
    if ((S.tick + p.id) % 8) return;

    a = G.age(p);
    var d = G.date(), dark = G.darkness(), warm = [74, 97, 62, 32][d.season] - dark * (d.season === 1 ? 14 : 34), w = G.item(p.wear.id), b = buildById(p.in), f, i, fires = G.built('campfire');
    if (G.airOn) warm = G.airOn(p, b, w); else if (S.sky.kind === 'rain') warm -= 10; else if (S.sky.kind === 'snow') warm -= 8;
    warm += (w && w.warm ? w.warm * 7 : 0) + (G.levelOf ? G.levelOf(p, 'warmth') : G.level('warmth')) * 1.4 + p.trait.hardy * 8;
    if (b) { f = G.item(b.k); warm += 10 + (f && f.warm ? f.warm * 9 : 0); }
    if (p.fine && p.fine.body && p.fine.body.id === p.wear.id) warm += p.fine.body.q * 3;          // sewn by somebody who knows how: js/49-trades.js
    for (i = 0; i < fires.length; i++) if (fires[i].state !== 1 && near(p, fires[i].x + 0.5, fires[i].y + 0.5, 3.5)) { warm += G._.fireHeat ? G._.fireHeat(fires[i]) : 34; break; }
    n.warm = G.clamp(n.warm + (G.clamp(warm, 0, 100) - n.warm) * 0.08, 0, 100);

    if (a < 12) {                                      // somebody always looks after the young
      if (n.food < 25) n.food = 25; if (n.water < 25) n.water = 25; if (n.warm < 30) n.warm = 30; if (n.rest < 15) n.rest = 15;
    }
    if (n.warm < 48) bother(p, 'warmth', (48 - n.warm) * 0.026);
    if (n.food < 30) bother(p, 'food', 0.35);
    var top = a > 60 ? 100 - (a - 60) * 1.2 : 100, hurt = (n.food < 5 ? 0.4 : 0) + (n.water < 5 ? 0.5 : 0) + (n.warm < 10 ? 0.15 : 0);
    p.health = G.clamp(p.health + (hurt ? -hurt : heals(p)), 4, top);
    if (p.sick && p.health >= 72 && wounded(p) && S.tick - p.wound > C.DAY * 0.4) { p.sick = 0; p.helped = false; }          // well enough
  };

  /* ------------------------------------------------------------ the job board: what the village needs doing now
     Looks at ideas in progress, food, fuel, tools and clothes, and works backwards to things to gather and make. */
  function coming() {                                  // what is already on its way, in somebody's hands or plans
    var c = {}, l = folk(), i, q;
    for (i = 0; i < l.length; i++) { q = l[i].act && l[i].act.gain || l[i].carry; if (q) c[q.id] = (c[q.id] || 0) + q.n; }
    return c;
  }
  var FORAGE = ['fruit', 'berry', 'nut', 'mushroom', 'root', 'egg'], PLACES3 = ['body', 'feet', 'head'], PENS = ['pen', 'fish_trap'], TRAPS = ['fish_trap'], LAID_IN = [['stone', 4], ['stick', 8], ['fiber', 3], ['clay', 3], ['log', 3], ['flint', 2], ['reed', 3]];
  function board() {
    var S = G.S;
    if (R.board && G.stepsSince(R.boardAt) < 14) return R.board;
    R.boardAt = S.tick;
    fillProjects();
    var stock = S.stock, used = new Map(), soon = coming(), gather = {}, jobs = [], makes = {}, tooled = new Map(), held = G.inUse ? G.inUse(T) : {}, here = folk(), own = G.ownFolk(), pop = own.length, grown = 0, season = G.date().season, i, k, n, id, it, l, b;
    for (i = 0; i < pop; i++) if (G.age(own[i]) >= 12) grown++;
    /* who is busy where: at a field, a pen, a roof. Asked for many places, looked up once. */
    var at = new Map(); for (i = 0; i < here.length; i++) { k = here[i].act; if (k && k.at !== undefined && k.at !== null) at.set(k.at, (at.get(k.at) || 0) + 1); }
    function busy(id) { return at.has(id); }
    function onIt(project) { for (var i = 0, n = 0; i < here.length; i++) if (here[i].act && here[i].act.project === project) n++; return n; }
    /* What lies in the stores and has not been set aside for something else yet. */
    function real(id) { var v = used.get(id); return v === undefined ? stock[id] || 0 : v; }

    function source(ids) {                             // which of 'fish|meat' to go for
      var best = null, bs = -1, i, id, s;
      if (ids.length === 1) { id = ids[0]; return !gettable(id) || (R.badUntil[id] || 0) > S.tick ? null : id; }
      for (i = 0; i < ids.length; i++) {
        id = ids[i]; if (!gettable(id) || (R.badUntil[id] || 0) > S.tick) continue;
        s = 1 + G.hash(id.length, S.tick >> 8, id.charCodeAt(0)) - (G.RAW[id] ? 0 : 0.3);
        if (s > bs) { bs = s; best = id; }
      }
      return best;
    }
    /* Set aside n of something. True if it is all here now; otherwise gets the rest under way. */
    function need(key, n, u, depth, goal) {
      var ids = G.either(key), i, id, a, v, g;
      for (i = 0; i < ids.length && n > 0; i++) { id = ids[i]; v = real(id); a = Math.min(v, n); if (a !== 0) { used.set(id, v - a); n -= a; } }
      if (n <= 0) return true;
      for (i = 0; i < ids.length && n > 0; i++) { a = Math.min(soon[ids[i]] || 0, n); if (a !== 0) { soon[ids[i]] -= a; n -= a; } }
      if (n <= 0) return false;
      id = source(ids);
      if (!id) {
        if (G.lacking) G.lacking(T, ids, n, u, goal);                          // nothing of it left anywhere they know of: js/41-digging.js
        for (i = 0; i < ids.length; i++) if (G.RAW[ids[i]] && rawAllowed(ids[i])) { R.unseen[ids[i]] = S.tick; if (goal) R.sought[ids[i]] = S.tick; }
        return false;
      }
      if (G.RAW[id]) {
        g = gather[id] || (gather[id] = { k: 'gather', id: id, n: 0, u: 0, goal: goal });
        g.n += n; if (u > g.u) { g.u = u; g.goal = goal; }
      } else make(id, n, u, depth + 1, goal);
      return false;
    }
    function tools(it, u, depth, goal) {               // the shaping tools of a recipe: are they here?
      var ok = true, w = it.with, i, t, h;
      for (i = 0; i < w.length; i++) {
        t = w[i]; h = tooled.get(t); if (h === undefined) tooled.set(t, h = haveTool(t)); if (h) continue;
        ok = false;
        if (G.RAW[t]) need(t, 1, u, depth, goal); else make(t, 1, u, depth + 1, goal);
      }
      return ok;
    }
    function make(id, n, u, depth, goal) {
      var it, run, ok, k;
      if (depth > 8 || !known(id)) return; it = G.item(id); if (it.at && !G.built(it.at).length) return;
      for (run = 0; run < 4 && n > 0; run++, n -= it.makes) {
        ok = tools(it, u, depth, goal);
        for (k in it.uses) if (!need(k, it.uses[k], u, depth, goal)) ok = false;
        if (it.at && G._.heatNeed && (k = G._.heatNeed(it)) > 0 && !need('stick', k, u, depth, goal)) ok = false;          // and something to burn: js/49-fire.js
        if (!ok) return;
        if ((makes[id] || 0) >= 4) return;
        makes[id] = (makes[id] || 0) + 1;
        jobs.push({ k: 'make', id: id, u: u, goal: goal });
      }
    }
    function keep(id, n, u) { var short = n - ((stock[id] || 0) + (held[id] || 0)) - (soon[id] || 0); if (short > 0) make(id, short, u, 0, null); }

    /* 1. ideas and buildings in progress */
    function project(pr) {
      if (pr.rest || pr.lone) return;                                         // a great work in hard times, or somebody's own at night: js/49-works.js
      var it = G.item(pr.what), u = pr.first && !it.more ? 66 : pr.u || 50, all = true, key, miss, site, hands;
      for (key in it.uses) { miss = it.uses[key] - (pr.have[key] || 0); if (miss > 0) { all = false; need(key, miss + (pr.work ? G.workSpare(G.either(key)[0]) : 0), u, 0, pr.what); } }
      if (!tools(it, u, 0, pr.what)) all = false;
      if (it.at && !G.built(it.at).length) all = false;
      if (!all) return;
      if (it.w && !pr.site) jobs.push({ k: 'start', project: pr.id, u: u + 14, goal: pr.what });
      else if (it.w) { site = buildById(pr.site); hands = onIt(pr.id); all = G.custom && G.custom('hands', T, 'build'); if (site && hands < 1 + site.w + (all ? 4 : 0)) jobs.push({ k: 'build', project: pr.id, u: u + 10 - hands * (all ? 1 : 6), goal: pr.what, many: !!all }); }
      else if (!onIt(pr.id)) jobs.push({ k: 'finish', project: pr.id, u: u + 14, goal: pr.what });
    }
    for (l = S.projects, i = 0; i < l.length; i++) project(l[i]);
    if (G.tunnelNeeds) G.tunnelNeeds(need, keep);                              // logs to hold the roof of a tunnel, and lamps: js/25-passes.js

    /* 2. the fire must not go out */
    if (known('campfire')) { var fuel = has('stick') + (soon.stick || 0); fuel = (G._.firewood ? G._.firewood(T, fuel) : 5 + G.built('campfire').length * 3) - fuel; if (fuel > 0) need('stick', has('stick') + fuel, season >= 2 ? 62 : 48, 0, 'campfire'); }
    if (G._.fireJobs) G._.fireJobs(T, jobs, need, keep);                       // whoever brings wood to the fire, lights it again, and feeds everything else that burns: js/49-fire.js

    if (G.thingJobs) G.thingJobs(T, keep, need);                               // one or two of the smaller things, and coffee: js/50-things.js

    /* 3. food: cook what can be cooked, gather the rest, lay in more for winter */
    var food = 0;
    for (l = G.sorts().food, i = 0; i < l.length; i++) if ((n = stock[l[i]]) && l[i] !== 'grain') food += G.item(l[i]).food * n;          // nobody gets full on raw grain
    for (id in soon) { it = G.item(id); if (it && it.food) food += it.food * soon[id]; }
    var target = pop * 58 * (G.larder ? G.larder() : [2.2, 2.4, 4.5, 3][season]) * (1 + 0.04 * G.level('store'));
    var hunger = G.clamp(1 - food / target, 0, 1), fu = 26 + 52 * hunger, dish = [];
    l = knownOf('food'); if (R.menuOf !== l) { R.menuOf = l; R.menu = l.slice().sort(function (a, b) { return b.food - a.food; }); }          // the best first
    for (l = R.menu, i = 0; i < l.length; i++) if ((!l[i].at || G.built(l[i].at).length) && (!G.canCook || G.canCook(l[i])) && dish.length < 5) dish.push(l[i]);
    for (i = 0; i < dish.length; i++) keep(dish[i].id, Math.ceil(pop * (i ? 0.45 : 0.8)), 30 + 34 * hunger - i * 2);
    if (hunger > 0) for (i = 0; i < FORAGE.length; i++) {
      id = FORAGE[i]; if (!rawOpen(id)) continue;
      n = Math.ceil(target * hunger / (G.RAW[id].food * 3));
      if (n > 0) need(id, real(id) + n, fu - i * 1.5, 0, null);
    }

    /* 4. clothes for everyone, the best they know, from head to foot */
    for (k = 0; k < 3; k++) {
      var slot = PLACES3[k], best = bestWear(slot), bare = 0, good; if (!best) continue;
      for (good = fine(best), i = 0; i < here.length && bare < 2; i++) if (G.age(here[i]) >= 2 && (fine(G.item(wearing(here[i], slot))) < good || (slot === 'body' && G.since(here[i].wear.since) > 5))) bare++;
      if (bare) keep(best.id, bare, (slot === 'body' ? 34 : 24) + (season >= 2 ? 14 : 0));
    }

    /* 5. tools wear out and are made again; more hands need more tools */
    var arms = G.warNeeds ? G.warNeeds(T) : {}, some = Math.max(1, Math.ceil(grown / 5)), r, w; for (id in arms) keep(id, arms[id], 45);
    for (l = knownOf('tool'), i = 0; i < l.length; i++) {
      it = l[i]; if (it.war) continue;
      if (!it.tool) { n = 1 + Math.floor(pop / 14); keep(it.id, G.enough ? G.enough(T, it, n, grown) : n, 28); continue; }
      for (r in it.tool) { w = G.townTool(r).id; if (w === it.id || !w) { keep(it.id, G.enough ? G.enough(T, it, some, grown, r) : some, 31); break; } }
    }

    /* 6. good things to have about the house */
    for (l = knownOf('goods'), n = 1 + Math.floor(pop / 9), i = 0; i < l.length; i++) keep(l[i].id, G.enough ? G.enough(T, l[i], n, grown) : n, 21);
    var sells = G.forTrade ? G.forTrade(T) : {}; for (id in sells) need(id, sells[id], 18, 0, null);                      // what others have none of: js/49-scarce.js

    /* 7. fields and animals */
    var lean = has('grain') < pop * 8 ? 16 : 0;          // little in the store: then the field comes before the berries. Berries fill today, and a field the whole winter
    for (l = G.built('field'), i = 0; i < l.length; i++) {
      b = l[i]; var all = b.state === 3 && G.custom && G.custom('hands', T, 'reap'); if ((at.get(b.id) || 0) >= (b.state === 3 && b.left > 3 ? (all ? 6 : 3) : 1)) continue;       // a great harvest takes many hands
      if (b.state === 3) jobs.push({ k: 'reap', build: b.id, u: 70 + lean / 2, many: !!all });
      /* in years of plenty some fields lie fallow */
      else if (b.state === 0 && season < 2 && !(G.share() < 0.5 && has('grain') > pop * 260)) { if (real('grain') >= 1) { used.set('grain', real('grain') - 1); jobs.push({ k: 'sow', build: b.id, u: 60 + lean }); } else need('grain', 1, 58, 0, 'field'); }
    }
    if (G.herdJobs) jobs.push.apply(jobs, G.herdJobs(T));                      // milk, wool, hay: js/29-herds.js
    for (w = G.herdJobs ? TRAPS : PENS, k = 0; k < w.length; k++) for (l = G.built(w[k]), i = 0; i < l.length; i++) if ((l[i].tended || 0) < G.date().days && !busy(l[i].id)) jobs.push({ k: 'tend', build: l[i].id, u: 44 });
    if (G.beeJobs) G.beeJobs(T, jobs, busy);                                   // honey from the baskets: js/26-nature.js
    if (G.built('steam_engine').length + G.built('generator').length + G.built('steam_train').length) need('coal', has('coal') + Math.max(0, 6 - has('coal') - (soon.coal || 0)), 25, 0, null);          /* a little in reserve; who shovels it: js/49-fire.js */
    if (G.built('car').length + G.built('airplane').length) need('oil', has('oil') + Math.max(0, 4 - has('oil') - (soon.oil || 0)), 24, 0, null);
    var figure = G.idolNeeds ? G.idolNeeds(T) : {}; for (id in figure) need(id, figure[id], 40, 0, null);                  // what somebody needs to finish a figure
    var props = G.digNeeds ? G.digNeeds(T) : {}; for (id in props) need(id, props[id], 43, 0, 'mine');                       // posts, ladders and rails for the tunnels

    /* old buildings that something better has replaced come down, piece by piece */
    var houses = G.houses();
    for (i = 0; i < houses.length; i++) if (houses[i].doomed) { b = houses[i]; for (n = 0, k = 0; k < here.length; k++) if (here[k].act && here[k].act.wreck === b.id) n++; if (n < 2) jobs.push({ k: 'wreck', build: b.id, u: 46 - n * 8 }); }

    /* 8. a few useful things in reserve, and a look over the next hill */
    for (i = 0; i < LAID_IN.length; i++) {
      id = LAID_IN[i][0]; if (S.known[id === 'log' ? 'hand_axe' : 'cord'] && rawOpen(id)) { n = LAID_IN[i][1] + Math.floor(pop / 5) - has(id) - (soon[id] || 0); if (n > 0) need(id, has(id) + n, 16, 0, null); }
    }
    function away(list) { for (var k in list) if (S.tick - list[k] < 200 && !seenSomewhere(k)) return true; return false; }
    var sought = away(R.sought), lost = sought || away(R.unseen), out = 0, small = Math.ceil(grown / 5);
    for (i = 0; i < here.length; i++) if (here[i].act) { if (here[i].act.type === 'explore') out++; if (here[i].act.small) small--; }
    if (out < (sought ? 2 : 1) && !R.allSeen) jobs.push({ k: 'explore', u: sought ? 62 : lost ? 33 : 20 });

    /* 9. looking after what they have: mending, watering, planting */
    for (i = 0; i < houses.length; i++) if (houses[i].hurt && !busy(houses[i].id)) jobs.push({ k: 'repair', build: houses[i].id, u: 49 });      // broken in a fight
    G._.upkeepJobs(T, jobs, need, busy);                                        // and what has worn out: js/43-upkeep.js
    if (small > 0) {
      if (S.sky.kind !== 'rain') for (l = G.built('field'), i = 0; i < l.length; i++) if ((l[i].state === 1 || l[i].state === 2) && !l[i].wet) { jobs.push({ k: 'water', build: l[i].id, u: 36 }); break; }
      if (season < 2 && known('digging_stick')) jobs.push({ k: 'plant', u: 22 });
      var spade = G.replantJob ? G.replantJob(T) : null; if (spade) jobs.push(spade);          // where a tree has been felled: js/27-woods.js
      if (G.rootJob && (spade = G.rootJob(T))) jobs.push(spade);
    }

    for (id in gather) jobs.push(gather[id]);
    if (G.digJobs) G.digJobs(T, jobs);                                          // looking for the next vein
    jobs.sort(function (a, b) { return b.u - a.u; });
    R.board = jobs;
    return jobs;
  }
  G.jobs = board;
  function taken(kind, id) { for (var l = folk(), i = 0; i < l.length; i++) if (l[i].act && l[i].act.at === id) return true; return false; }
  /* The best of what they know, for one of the three places. It stays the best until they learn something; how much warmth is worth is settled by where a town lies. */
  function bestWear(slot) {
    var l = knownOf('wear'), c = G.coat ? G.coat() : 1, b = R.finest, i, q; if (!b || b.of !== l || b.coat !== c) b = R.finest = { of: l, coat: c, body: undefined, feet: undefined, head: undefined };
    if (b[slot] === undefined) { b[slot] = null; for (i = 0; i < l.length; i++) { q = l[i]; if ((q.slot || 'body') === slot && (!b[slot] || fine(q) > fine(b[slot]))) b[slot] = q; } } return b[slot];
  }

  /* Whatever the shared pile holds that an idea is waiting for is set aside for it. */
  function fillProjects() {
    var S = G.S, moved = false, l = S.projects, n = l.length, i, pr, it, key, ids, k, id, most;
    for (i = 0; i < n; i++) {
      pr = l[i]; if (pr.rest) continue; it = G.item(pr.what);
      for (key in it.uses) {
        most = it.uses[key]; if ((pr.have[key] || 0) >= most) continue;
        for (ids = G.either(key), k = 0; k < ids.length; k++) for (id = ids[k]; (pr.have[key] || 0) < most && has(id) >= 1 + (pr.work ? G.workSpare(id, pr) : 0) + (id === 'stick' && G._.woodKept ? G._.woodKept(id) : 0); ) {
          if (it.with.indexOf(id) >= 0 && has(id) < 2 && G.RAW[id]) break;      // keep one rock back to strike with
          S.stock[id]--; if (!S.stock[id]) delete S.stock[id];
          pr.have[key] = (pr.have[key] || 0) + 1; pr.moved = S.tick; moved = true;
        }
      }
    }
    return moved;
  }
  G.fillProjects = fillProjects;

  /* ------------------------------------------------------------ choosing what to do next */
  /* One wish after the other. If one of them goes wrong it is no wish, and the next one counts: js/05-faults.js */
  function weigh(f, p, b, c) { try { return f(p, b, c); } catch (e) { G.fault(e, p); G.enterTown(G.townOf(p)); return null; } }
  G.choose = function (p) {
    var S = G.S, n = p.need, t = G.date().t, a = G.age(p), st = G.stage(p), night = t >= C.NIGHT || t < 14, evening = t >= C.DUSK && !night, opts = [], i, act, idle = false;
    function opt(score, fn) { opts.push([score + G.rnd() * 9, fn]); }
    function helping(q) {
      if (q.need.food < 60 && G.stage(q) === 'baby' && !taken('care', q.id)) opt((p.kids.indexOf(q.id) >= 0 ? 78 : G.law && G.law('many') ? 70 : 40) - q.need.food * 0.2, function () { return actCare(p, q); });
      if (q.sick && !q.helped && has('herb_remedy') && !taken('care', q.id)) opt(58 + p.trait.kind * 14, function () { return actHeal(p, q); });
    }
    if (st === 'baby') return babyAct(p);
    if (p.shore && G.boats && (act = weigh(G.boats.stay, p))) return act;             // on the other side of the water, and no boat
    if (S.woe && S.woe.length && G.woeAct && (act = weigh(G.woeAct, p))) return act;     // the ground is moving, or the river is in the street: js/22-disasters.js
    if (S.trips && S.trips.length && (act = weigh(G.warAct, p))) return act;
    if (G.frayAct && S.frays && S.frays.length && (act = weigh(G.frayAct, p))) return act;          // a fight inside the town: js/49-feuds.js
    if (p.leaving && G.leaveAct && (act = weigh(G.leaveAct, p))) return act;
    if (G.weatherAct && (act = weigh(G.weatherAct, p))) return act;                    // a storm, a blizzard, the heat of noon

    if (p.carry) { act = weigh(actDeliver, p); if (act) return act; p.carry = null; }
    if (G.helpBelow && (act = weigh(G.helpBelow, p))) return act;                     // somebody is shut in down in the mine
    if (n.water < 12) G.noteFeeling(p, 'water', 'ui_water', 'Thirsty, and going to drink before anything else.');
    if (n.food < 12) G.noteFeeling(p, 'food', 'ui_food', 'Hungry enough to drop everything and eat.');
    if (n.warm < 25) G.noteFeeling(p, 'warm', 'ui_warmth', 'Too cold to think of anything but a warm place.');
    if (n.water < 72) opt((100 - n.water) * 0.8 + (n.water < 25 ? 45 : 0), actDrink);
    if (G.custom && (G.custom('enough') || G.law('share')) && a >= 14 && !(n.food < 30) && holdsBack(n.food, t < 60 || evening)) { /* they leave it for somebody else */ }
    else if (n.food < 70 || (n.food < 84 && (t < 60 || evening))) opt((100 - n.food) * 0.85 + (n.food < 25 ? 45 : 0) + (evening || t < 60 ? 8 : 0), actEat);
    if (n.food < 60 && n.water > 14 && a >= 12 && !p.sick && !night && fieldJob(p)) opt((100 - n.food) * 0.85 + (n.food < 25 ? 45 : 0) + 14, actField);          // a ripe field waits, or an empty one in spring, and there is next to nothing in the store
    if (night) opt(74 + (100 - n.rest) * 0.4, actSleep); else if (n.rest < 16) opt(92 - n.rest, actSleep);
    var up = upAgain(p); if (p.sick && !night) opt(up ? (n.rest < 50 ? 40 : 18) : 70, actSleep);
    var wish = p.hint && G.hintAct ? weigh(G.hintAct, p, night) : null; if (wish) opt(wish.u, function () { return wish.act; });      // what they were told in a dream: js/44-hints.js
    var doze = night ? 0 : napPull(p, t, a); if (doze > 0) opt(doze, actNap);
    var pull = G.skyPull && (evening || night) && a >= 4 && S.sky.kind === 'clear' ? weigh(G.skyPull, p) : 0; if (pull) opt(pull, actStars);      // a night to stay up for
    if (n.warm < 42 && fire(1)) opt((60 - n.warm) * 1.3, actWarm);
    var hearth = G._.fireUrge ? weigh(G._.fireUrge, p, evening, night) : null; if (hearth) opt(hearth.u, hearth.act);          // it burns low, or it is cold ash: js/49-fire.js
    if (a < 14 && !night) opt(st === 'child' ? 44 : 22, actPlay);
    opt((100 - n.company) * 0.66 + (evening ? 18 : 0), evening && fire(1) && G.chance(0.6) ? actFireside : actTalk);
    opt((100 - n.joy) * 0.6 + (evening ? 12 : -8), actFun);
    if (up && a >= 7 && !evening && !night) opt(44, actWork); else if (!p.sick && a >= 7) opt(evening ? 14 : night ? -30 : a < 12 ? 32 : a < 18 ? 46 : a < 60 ? 56 : a > 70 && G.law && G.law('old') ? 18 : 42, G.law && G.law('day') && t > 60 && G.date().days % 7 === 6 ? actFun : actWork);
    if (a >= 18 && !night) {
      for (var near = folk(), k = 0; k < near.length; k++) if (near[k] !== p && (near[k].need.food < 60 || near[k].sick)) helping(near[k]);
    }
    if (p.grief && p.grief > S.tick && !night) opt(30, actGrieve);
    var anger = G.soreAct && a >= 16 && !night ? weigh(G.soreAct, p) : null;             // somebody they have to say something to: a few hard words, or that they are sorry
    if (anger) opt(86, function () { return anger; });
    if (evening && t > C.DUSK + 22 && S.sky.kind === 'clear' && a >= 5) opt(20 + p.trait.curious * 22 + (p.wonder || 0) * 0.15, actStars);
    var bees = G.natureAct && a >= 5 && !night ? weigh(G.natureAct, p) : null; if (bees) opt(bees.u, function () { return bees; });          // a swarm in a tree, or honey without smoke: js/26-nature.js
    var figure = G.idolAct && a >= 4 ? weigh(G.idolAct, p) : null; if (figure) opt(figure.u, function () { return figure; });      // making one, leaving something in front of it, raising it again: js/47-idols.js
    var rite = G.riteFor && a >= 3 ? weigh(G.riteFor, p) : null;
    if (rite) opt(night && n.rest > 26 && !p.sick ? 114 : 84, function () { return A('rite', rite.label || 'Going to the gathering', [['go', rite.x, rite.y, 1, 1, 1], ['rite', rite.how || 'sit', 70], ['do', 'atRite']], {}); });
    var talkOf = G.meetingFor && a >= 12 ? weigh(G.meetingFor, p) : null;                // a speech, a circle, a vote, or everybody sitting down
    if (talkOf) opt(talkOf.u, function () { return A('meet', talkOf.label, [['go', talkOf.x, talkOf.y, 1, 1, talkOf.how === 'speak' ? 0 : 1], ['attend', talkOf.id, talkOf.how, talkOf.how === 'count' ? 14 : 160], ['do', 'atMeet', talkOf.id]], {}); });
    var aim = G.goalAct && a >= 12 ? weigh(G.goalAct, p) : null; if (aim) opt(aim.u, aim.act);          // now and then an hour for what they live for: js/49-goals.js
    var deal = G.tradeAct && a >= 12 && !night ? weigh(G.tradeAct, p) : null; if (deal) opt(deal.u, deal.act);          // something for somebody else, and what they get for it: js/49-trades.js
    if (S.towns && T.rule && T.rule.laws.length) {                            // what a law asks of them today
      var day = G.date().days, meet;
      if (evening && a >= 4 && p.fires !== day && t < C.DUSK + 18 && fire() && (meet = G.together())) opt(82, function () { return actTogether(p, meet); });
      if (a >= 8 && !p.sick && t > 70 && t < 190 && day % 8 === 3 && p.market !== day && G.law('market')) opt(76, actMarket);
      if (a >= 16 && a < 62 && !p.sick && !p.preg && t > 64 && t < 160 && day % 9 === 4 && p.drill !== day && G.law('arms')) opt(79, actDrill);
      if (T.watch && T.watch.id === p.id && T.watch.day === day && night && t >= C.NIGHT && !p.sick) opt(128, actWatch);
      if (T.dark === day && a >= 5 && (evening || night) && t > C.DUSK && t < C.NIGHT + 40 && p.fires !== day && S.sky.kind === 'clear') opt(90, function (q) { q.fires = day; return actStars(q); });
    }
    if (wantsClothes(p)) opt(62, actDress);
    var heed = G.heedFor && a >= 5 ? weigh(G.heedFor, p) : null; if (heed) opt(heed.u, heed.act);      // something their heart or their conscience tells them to do today: js/49-morals.js
    if (T.feast === G.date().days && evening && a >= 2) opt(90, actFeast);
    var urge = G.workUrge ? weigh(G.workUrge, p, evening, night) : null; if (urge) opt(urge.u, urge.act);          // something they want to build, or something great that has been built: js/49-works.js
    var beast = G.herdUrge && a >= 5 ? weigh(G.herdUrge, p, evening, night) : null; if (beast) opt(beast.u, beast.act);          // somebody sits with the wild ones, or goes out with a dog: js/29-herds.js
    var wild = G._.wildUrge && a >= 16 ? weigh(G._.wildUrge, p) : null; if (wild) opt(wild.u, wild.act);          // they are going after it together: js/29-wild.js
    var thing = G.thingUrge ? weigh(G.thingUrge, p, evening, night) : null; if (thing) opt(thing.u, thing.act);          // a pond to look after, a ring to step into, ice to fall on: js/50-things.js
    opts.sort(function (x, y) { return y[0] - x[0]; });
    for (i = 0; i < opts.length; i++) {
      if (opts[i][0] < 32 && !idle && G.spare) { idle = true; act = weigh(G.spare, p, evening, night); if (act) return act; }          // nothing presses, and the work is done: js/46-spare.js
      act = weigh(opts[i][1], p); if (act) return act;
    }
    return actIdle(p);
  };
  /* What somebody does who keeps stumbling over the same thing (js/50-sim.js): the simplest life there is, with nothing in it that other files have added. */
  G._.plainly = function (p) {
    var n = p.need, t = G.date().t, l = [], i, act; if (G.stage(p) === 'baby') l.push([200, babyAct]); if (n.water < 60) l.push([100 - n.water, actDrink]); if (n.food < 60) l.push([100 - n.food, actEat]); if (t >= C.NIGHT || t < 14 || n.rest < 25) l.push([80, actSleep]);
    l.sort(function (x, y) { return y[0] - x[0]; }); for (i = 0; i < l.length; i++) { act = weigh(l[i][1], p); if (act) return act; } return A('idle', 'Taking it slowly', [['pose', 'stand', 30]]);
  };

  function A(type, label, steps, extra) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, extra); }
  function toBuild(b, nearBy) { return ['go', b.x, b.y, b.w, b.h, nearBy === undefined ? 1 : nearBy]; }
  function toPile() { var b = pile(); return b ? toBuild(b) : ['go', camp().x, camp().y, 1, 1, 1]; }
  /* What people know how to do, for other files. */
  G.acts = { make: A, toBuild: toBuild, toPile: toPile, spot: spotNear, goSpot: goSpot, free: freeToTalk, eat: actEat, drink: actDrink, nap: actNap, sleep: actSleep, warm: actWarm, fireside: actFireside, stars: actStars, talk: actTalk, fun: actFun, play: actPlay, care: actCare, heal: actHeal, grieve: actGrieve, dress: actDress, job: function (p, j) { return (JOB[j.k] || G.digJob)(p, j); } };
  /* A free tile within r of a place, to stand, sit or dance. */
  function spotNear(x, y, r, tries) {
    for (var i = 0; i < (tries || 14); i++) {
      var tx = Math.floor(G.wrapX(x + G.range(-r, r + 1))), ty = Math.floor(y + G.range(-r, r + 1));
      if (G.canStand(tx, ty)) return { x: tx, y: ty };
    }
    return null;
  }
  function goSpot(s) { return ['go', s.x, s.y, 1, 1, 0]; }

  function actIdle(p) {
    var s = spotNear(p.x, p.y, 3);
    return A('idle', 'Looking around', s ? [goSpot(s), ['pose', 'stand', 20]] : [['pose', 'stand', 25]]);
  }
  function actDeliver(p) { return A('deliver', 'Bringing ' + many(p.carry.id) + ' home', [toPile(), ['do', 'drop']]); }

  function actDrink(p) {
    var w = G.waterNear(p.x, p.y);
    if (!w) return null;
    return A('drink', 'Getting a drink', [goSpot(w), ['pose', 'eat', 14], ['do', 'drank']]);
  }

  /* From the shared pile if there is anything good, straight from the tree if not. */
  function foodValue(id) { var it = G.item(id); return !it || !it.food ? 0 : it.food * (it.better ? 0.5 : 1) + (it.joy || 0) * 2; }
  function pickFood(fresh) {
    var best = null, bv = 7, id, v;
    var eaten = G.sorts().eaten; for (id in G.S.stock) { if (!eaten.has(id)) continue; v = foodValue(id); if (v && id === 'grain') v = 0; if (v) v *= 0.9 + 0.2 * G.rnd(); if (v > bv && !(fresh && fresh[id])) { bv = v; best = id; } }
    return best;
  }
  /* Two laws make people get up from the table early: 'enough', always a little, and 'share', when there is not much left and children are hungry. */
  function holdsBack(food, meal) {
    if (G.custom('enough') && food > (meal ? 68 : 56)) return true;
    if (!G.law('share') || food < 42) return false; var n = 0, l = G.sorts().food, s = G.S.stock, i; for (i = 0; i < l.length; i++) if (s[l[i]] && l[i] !== 'grain') n += G.item(l[i]).food * s[l[i]];
    return n < folk().length * 30 && folk().some(function (q) { return G.age(q) < 14 && q.need.food < 70; });
  }
  function actEat(p) {
    var id = pickFood(), f = fire(), s;
    if (id) {
      s = f ? spotNear(f.x, f.y, 2) : null;
      s = A('eat', 'Eating ' + many(id), [toPile(), ['do', 'serve']].concat(s ? [goSpot(s)] : [], [['pose', 'eat', 26], ['do', 'ate']])); return f && s.steps.length > 4 && G._.inPassing ? G._.inPassing(p, s, f) : s;
    }
    bother(p, 'food', 5);
    var pick = null, bd = 1e9;
    ['fruit', 'berry', 'nut', 'mushroom'].forEach(function (id) {
      var n = G.nearestNode(id, p.x, p.y, { skip: R.busyNode }), d;
      if (n) { d = G.dist(p.x, p.y, n.x, n.y) - (id === 'fruit' ? 4 : 0); if (d < bd) { bd = d; pick = [n, id]; } }
    });
    if (!pick) return null;
    return A('eat', 'Eating ' + many(pick[1]) + (pick[1] === 'fruit' ? ' from the tree' : ''), [['go', pick[0].x, pick[0].y, 1, 1, 1], ['pose', 'eat', 24], ['do', 'graze', pick[0].id, pick[1]]]);
  }

  function actSleep(p) {
    var b = buildById(p.home), it, s, f;
    if (!b) G.built('leaf_bed').concat(G.built('lean_to')).some(function (q) { it = G.item(q.k); if (folk().filter(function (o) { return o.home === q.id || o.in === q.id; }).length < it.beds) { b = q; return true; } return false; });
    if (b) return A('sleep', p.sick ? 'Resting, not well' : 'Going to bed', [toBuild(b), ['do', 'enter', b.id], ['sleep']]);
    f = fire(); s = f ? spotNear(f.x, f.y, 2) : spotNear(camp().x, camp().y - 3, 3);
    return A('sleep', 'Going to sleep under the sky', s && G.dist(p.x, p.y, s.x, s.y) < 40 ? [goSpot(s), ['sleep']] : [['sleep']]);
  }
  /* An hour in the grass after noon: the old, the small and the tired. And whoever has a dream waiting for them has heavy eyes. */
  function napPull(p, t, a) {
    var n = p.need, d = p.dream && p.dream.state === 'waiting' && G.S.tick - (p.dream.sent || 0) > 25; if (a < 2 || p.sick || p.carry || t < 45 || t > C.DUSK - 12 || n.food < 24 || n.water < 24 || /rain|storm|snow|gale|blizzard|hail/.test(G.S.sky.kind)) return 0;
    if (d) return 68; if (p.napped === G.date().days || G.S.flow > 2 || t < 180 || t > 290) return 0; return a < 7 ? 26 + (50 - n.rest) * 0.6 : a > 64 ? 30 + (50 - n.rest) * 0.7 : (54 - n.rest) * 2;
  }
  var NAPS = ['Lying down for a moment', 'Asleep in the grass', 'Dozing under the leaves', 'Only closing the eyes for a moment'];
  function actNap(p) {
    var f = p.need.warm < 45 && fire(1), tree = !f && G.nearestNode('leaf', p.x, p.y, {}), s = f ? spotNear(f.x, f.y, 2) : tree && G.dist(p.x, p.y, tree.x, tree.y) < 14 ? spotNear(tree.x, tree.y, 1) : spotNear(p.x, p.y, 3);
    if (!s || (!f && p.need.warm < 40)) return null; p.napped = G.date().days; return A('nap', f ? 'Asleep by the fire' : G.pick(NAPS), [goSpot(s), ['nap', G.int(44, 70)]]);
  }
  function actWarm(p) { var f = fire(1), s = f && spotNear(f.x, f.y, 2); return s ? A('warm', 'Warming up by the fire', [goSpot(s), ['pose', 'sit', 70]]) : null; }

  /* ---- being together ---- */
  function freeToTalk(q) { return q.act && !q.in && !q.boat && q.pose !== 'sleep' && !q.act.busy && !(q.carry && q.carry.parts) && ['sleep', 'drink', 'talk', 'think', 'explore', 'heal', 'care', 'rite', 'meet', 'fight', 'hide'].indexOf(q.act.type) < 0; }
  function actTalk(p) {
    var best = null, bs = -1e9;
    folk().forEach(function (q) {
      if (q === p || G.stage(q) === 'baby' || !freeToTalk(q)) return;
      var d = G.dist(p.x, p.y, q.x, q.y), s;
      if (d > 26 || (G.boats && G.boats.apart(p, q))) return;
      if (G.shuns && G.shuns(p, q)) return;                                 // a bad conscience, or somebody nobody talks to for a while
      s = 14 - d + (p.bond[q.id] || 0) * 0.12 + (100 - q.need.company) * 0.08 + (p.mate === q.id ? 8 : 0) + (G.couldPair(p, q) ? 12 : 0) + G.rnd() * 6;
      if (G.sour && (s += G.sour(p, q)) < -500) return;                          // those two are not talking to each other
      if (s > bs) { bs = s; best = q; }
    });
    if (!best) return null;
    return A('talk', 'Going to talk with ' + best.name, [['meet', best.id], ['do', 'greet', best.id], ['speak', best.id], ['do', 'talked', best.id]], { with: best.id });
  }
  function actFireside(p) {
    var f = fire(1), s = f && spotNear(f.x, f.y, 3);
    if (s && G.keepsAway) s = G.keepsAway(p, s, function () { return spotNear(f.x, f.y, 4); });
    return s ? A('fireside', 'Sitting by the fire', [goSpot(s), ['pose', 'sit', 60], ['do', 'fireside']]) : null;
  }
  var MUSIC = ['bone_flute', 'drum', 'lyre'];
  function actFun(p) {
    var S = G.S, choices = [], c = camp(), s;
    MUSIC.forEach(function (m) { if (has(m)) choices.push(m); });
    if (has('board_game')) choices.push('game');
    if (has('radio') || has('television')) choices.push('radio', 'radio');
    if (G.built('cinema').length) choices.push('cinema', 'cinema');
    if (has('smartphone') && G.age(p) > 9) choices.push('phone', 'phone');
    if (G.built('car').some(function (c) { return !c.state && (!G._.canGo || G._.canGo(c)); }) && G.age(p) >= 18 && G.darkness() === 0) choices.push('drive', 'drive');
    if (G.date().season === 1 && G.date().t < C.DUSK) choices.push('swim');
    if (p.mate && person(p.mate)) choices.push('stroll', 'stroll');
    choices.push('flowers', 'stretch');
    var pick = G.pick(choices), b, w, n;
    if (MUSIC.indexOf(pick) >= 0) { b = fire(); s = b ? spotNear(b.x, b.y, 3) : spotNear(c.x, c.y, 3); return s && A('music', 'Playing the ' + low(G.nameOf(pick)), [goSpot(s), ['music', 80, pick], ['do', 'enjoyed', 34]]); }
    if (pick === 'game') { s = spotNear(c.x, c.y, 4); return s && A('game', 'Playing a board game', [goSpot(s), ['pose', 'sit', 70], ['do', 'enjoyed', 34]]); }
    if (pick === 'radio') { s = spotNear(c.x, c.y, 4); return s && A('radio', has('television') ? 'Watching television' : 'Listening to the radio', [goSpot(s), ['pose', 'sit', 70], ['do', 'enjoyed', 44]]); }
    if (pick === 'phone') { s = spotNear(p.x, p.y, 3); return s && A('phone', 'Looking at a smartphone', [goSpot(s), ['hold', 60, 'smartphone'], ['do', 'enjoyed', 30]]); }
    if (pick === 'drive') { b = G.built('car').filter(function (x) { return !x.state && (!G._.canGo || G._.canGo(x)); })[0]; return b && A('drive', 'Out for a drive', [toBuild(b), ['do', 'driveOff', b.id], ['pose', 'sit', 130], ['do', 'leave'], ['do', 'enjoyed', 46]]); }
    if (pick === 'cinema') { b = G.pick(G.built('cinema')); return A('cinema', 'At the movies', [toBuild(b), ['do', 'enter', b.id], ['pose', 'sit', 90], ['do', 'leave'], ['do', 'enjoyed', 55]]); }
    if (pick === 'swim') { w = G.waterNear(p.x, p.y); return w && A('swim', 'Splashing in the water', [goSpot(w), ['splash', 50], ['do', 'enjoyed', 36]]); }
    if (pick === 'stroll') { b = person(p.mate); n = G.nearestNode('flower', p.x, p.y, {}); if (!n || !freeToTalk(b) || G.dist(p.x, p.y, b.x, b.y) > 30) return null; return A('stroll', 'Taking a walk with ' + b.name, [['meet', b.id], ['do', 'invite', b.id, n.x, n.y], ['go', n.x, n.y, 1, 1, 1], ['pose', 'talk', 40], ['do', 'talked', b.id], ['do', 'enjoyed', 26]], { with: b.id }); }
    if (pick === 'flowers') { n = G.nearestNode('flower', p.x, p.y, {}); return n && A('flowers', 'Smelling the flowers', [['go', n.x, n.y, 1, 1, 1], ['pose', 'stand', 40], ['do', 'enjoyed', 20]]); }
    s = spotNear(c.x, c.y, 6); return s && A('rest', 'Taking a rest', [goSpot(s), ['pose', 'sit', 50], ['do', 'enjoyed', 16]]);
  }
  function actPlay(p) {
    var wood = G._.woodGame ? G._.woodGame(p) : null; if (wood) return wood;
    var c = camp(), a = spotNear(c.x, c.y, 7), b = spotNear(c.x, c.y, 7), friends = folk().filter(function (q) { return q !== p && G.age(q) < 14 && G.age(q) >= 2 && !q.in && near(q, p.x, p.y, 14); }), f = friends.length ? G.pick(friends) : null;
    if (!a || !b) return null;
    return A('play', f ? 'Playing with ' + f.name : has('toy') ? 'Playing with a carved toy' : 'Playing', f ? [['meet', f.id], ['pose', 'dance', 30], goSpot(a), goSpot(b), ['do', 'enjoyed', 30], ['do', 'talked', f.id]] : [goSpot(a), ['pose', 'dance', 26], goSpot(b), ['do', 'enjoyed', 24]]);
  }
  function babyAct(p) {
    var g = person(p.mom) || person(p.dad) || person(p.foster) || folk().filter(function (q) { return G.age(q) >= 18; })[0], t = G.date().t, night = t >= C.NIGHT - 30 || t < 20, h = buildById(g && g.home), c = camp(), s;
    if (night && h) return A('sleep', 'Asleep', [toBuild(h), ['do', 'enter', h.id], ['sleep']]);
    if (night) return A('sleep', 'Asleep', [['sleep']]);
    if (g && !g.in && G.dist(g.x, g.y, c.x, c.y) < 9) s = spotNear(g.x, g.y, 2); else s = spotNear(c.x, c.y, 4);
    return A('baby', G.pick(['Crawling after a beetle', 'Chewing on a leaf', 'Babbling at the sky', 'Looking at everything']), s && G.chance(0.6) ? [goSpot(s), ['pose', 'sit', 50]] : [['pose', 'sit', 70]]);
  }
  function actCare(p, q) { return A('care', 'Feeding ' + q.name, [['meet', q.id], ['pose', 'talk', 24], ['do', 'cared', q.id]], { at: q.id }); }
  function actHeal(p, q) {
    var b = buildById(q.in);
    return A('heal', 'Bringing a remedy to ' + q.name, [toPile(), ['do', 'takeRemedy'], b ? toBuild(b) : ['go', Math.floor(q.x), Math.floor(q.y), 1, 1, 1], ['pose', 'talk', 24], ['do', 'healed', q.id]], { at: q.id });
  }
  function actGrieve(p) { var m = G.built('memorial'), b = m[m.length - 1]; return b ? A('grieve', 'Remembering someone', [toBuild(b), ['pose', 'sit', 60], ['do', 'enjoyed', 6]]) : null; }
  /* Clothes go in three places: on the body, the head and the feet. How good is one, and what are they wearing there now? */
  function fine(it) { return it ? (it.warm || 0) * (G.coat ? G.coat() : 1) + (it.joy || 0) + (it.rank || 0) + (it.slot ? it.era * 0.1 : 0) : 0; }
  function wearing(p, slot) { return slot === 'head' ? p.head : slot === 'feet' ? p.feet : p.wear.id; }
  function betterClothes(p) {                          // things in the pile that beat what they have on
    var out = {}, l, i, id, slot, stock = G.S.stock, top, v, even = false;
    if (G.age(p) < 2) return out;
    for (l = G.sorts().wear, i = 0; i < l.length; i++) {
      id = l[i]; if (stock[id] === undefined) continue; slot = G.item(id).slot || 'body'; v = fine(G.item(id)); if (!top) top = {};
      if (top[slot] === undefined) top[slot] = fine(G.item(wearing(p, slot))); if (v > top[slot]) { top[slot] = v; out[slot] = id; } else if (v === top[slot] && out[slot]) even = true;
    }
    if (even) out = firstOfThem(p);                    // two are just as good: then it is the one that has been lying there longer
    if (!out.body && G.since(p.wear.since) > 5 && has(p.wear.id)) out.body = p.wear.id;      // worn through: the same again, new
    return out;
  }
  function firstOfThem(p) {
    var out = {}, id, it, slot;
    for (id in G.S.stock) { it = G.item(id); if (!it || it.kind !== 'wear') continue; slot = it.slot || 'body'; if (fine(it) > Math.max(fine(G.item(wearing(p, slot))), out[slot] ? fine(G.item(out[slot])) : 0)) out[slot] = id; }
    return out;
  }
  function actFeast(p) {
    var f = fire(), c = f || camp(), s = spotNear(c.x, c.y, 4), m = MUSIC.filter(has)[0];
    return s ? A('feast', 'At the harvest feast', [goSpot(s), m && p.skill.art > 8 && G.chance(0.5) ? ['music', 60, m] : ['pose', G.chance(0.6) ? 'dance' : 'eat', 60], ['do', 'feasted']]) : null;
  }
  function actStars(p) {
    var c = camp(), s = spotNear(c.x, c.y, 7);
    return s ? A('stars', 'Looking up at the stars', [goSpot(s), ['stars', 80], ['do', 'stargazed']]) : null;
  }
  /* An evening that the law of this town asks for: the whole town at the fire. */
  function actTogether(p, l) {
    var f = fire(), s = f && spotNear(f.x, f.y, 4); p.fires = G.date().days; if (!s) return null;
    return A('together', l.own === 'night' ? l.title : l.x === 'song' || l.x === 'dance' ? 'Singing by the fire' : l.x === 'soup' ? 'Sharing one pot' : l.x === 'silence' ? 'Sitting quietly with everybody' : 'Listening to an old story', [goSpot(s), ['rite', l.x === 'song' || l.x === 'dance' ? 'dance' : 'sit', l.own === 'night' ? 84 : 30], ['do', 'together']]);
  }
  function actMarket(p) { var b = pile(), s = b && spotNear(b.x + 1, b.y + 2, 4); p.market = G.date().days; return s ? A('market', 'At the market', [goSpot(s), ['pose', 'talk', 34], ['do', 'marketed'], ['pose', 'stand', 10]]) : null; }
  /* One morning in nine they stand in a row and hold spears, and most of them hold them wrong. */
  function actDrill(p) { var b = fire() || camp(), s = spotNear(b.x + 3, b.y + 2, 3), w = ['sword', 'stone_spear', 'wooden_spear'].filter(function (k) { return known(k); })[0] || 'stick'; p.drill = G.date().days; return s ? A('drill', 'Practicing with a spear', [goSpot(s), ['hold', 26, w], ['craft', 12, w], ['hold', 16, w], ['craft', 12, w]]) : null; }
  /* The one who stays awake: around the town with a light, from house to house. */
  function actWatch(p) {
    var h = G.S.builds.filter(function (b) { return b.town === T.id && b.k !== 'site'; }), steps = [], i, b, s, light = ['lantern', 'oil_lamp', 'torch'].filter(function (k) { return known(k); })[0] || 'torch';
    for (i = 0; i < 4; i++) { b = G.pick(h) || camp(); s = spotNear(b.x + (b.w || 1) / 2, b.y + (b.h || 1) + 1, 3); if (s) steps.push(goSpot(s), ['hold', 34, light]); }
    return steps.length ? A('watch', 'Awake, so that the others can sleep', steps, { busy: true }) : null;
  }
  function wantsClothes(p) { var b = betterClothes(p); return !!(b.body || b.head || b.feet); }
  function actDress(p) { return A('dress', 'Trying on new clothes', [toPile(), ['do', 'dress'], ['pose', 'dance', 14]]); }

  /* ---- work ---- */
  var LIGHT = { berry: 1, fruit: 1, stick: 1, leaf: 1, flower: 1, shell: 1, reed: 1, fiber: 1, mushroom: 1, egg: 1, herb: 1, nut: 1, feather: 1, flint: 1 };
  var SKILL = { mend: 'build', water: 'farm', plant: 'farm', gather: 'gather', make: 'craft', build: 'build', start: 'build', finish: 'craft', sow: 'farm', reap: 'farm', tend: 'farm', herd: 'farm', explore: 'study', repair: 'build', fire: 'gather' };
  /* Something to eat that only has to be made: everything for it is here. */
  function bakes(p, j) { var it = j.k === 'make' && G.age(p) >= 14 && G.item(j.id); return !!it && (!!it.food || j.id === 'flour') && (!it.at || !!G.built(it.at).length) && able(p, j) && Object.keys(it.uses || {}).every(function (k) { return G.either(k).some(function (id) { return has(id) >= it.uses[k]; }); }); }
  /* Or that only lacks a fire under it. */
  function kindles(p, j) { return (j.k === 'gather' && j.id === 'stick' || j.k === 'fire' && j.what === 'feed') && known('campfire') && has('stick') < 8 && (known('flatbread') ? has('grain') + has('flour') : 0) + has('meat') + has('fish') + has('root') > 10; }
  function order(j) { return j.k === 'reap' ? 4 : j.k === 'make' ? 3 : j.k === 'sow' ? 2 : 1; }
  /* Hunger sends them to the field, and not only to the berries: the harvest first, then the seed. */
  function fieldJob(p) {
    var l = G.built('field'), few = has('grain') < G.ownFolk().length * 8, i, j, best = null, jobs, bake = (known('flatbread') ? has('grain') + has('flour') : 0) + has('meat') + has('fish') + has('root') > 0;
    for (i = 0; i < l.length; i++) if (few && (l[i].state === 3 || l[i].state === 0)) break; if (i >= l.length && !bake) return null;          // nothing of the kind: do not even look
    for (jobs = board(), i = 0; i < jobs.length; i++) { j = jobs[i]; if (j.done || !(j.k === 'reap' && j.u > 70 || j.k === 'sow' && j.u > 70 || bakes(p, j) || kindles(p, j))) continue; if (!best || order(j) > order(best)) best = j; }
    return best;
  }
  function actField(p) { var j = fieldJob(p); return j && JOB[j.k](p, j) || null;
  }
  function actWork(p) {
    var S = G.S, jobs = board(), a = G.age(p), list = [], i, j, k, s, pr, act, late = G.date().t > C.DUSK - 45, sore = !!p.sick;
    for (i = 0; i < jobs.length; i++) {
      j = jobs[i];
      if (j.done || !able(p, j)) continue;
      if (a < 12 && !(j.k === 'gather' && LIGHT[j.id]) && !(j.k === 'fire' && j.what === 'feed' && a >= 9)) continue;
      if (sore && !GENTLE[j.k] && !(j.k === 'gather' && LIGHT[j.id])) continue;          // nothing heavy, and not far from home
      if (late && (j.k === 'explore' || (j.k === 'gather' && !LIGHT[j.id]))) continue;
      s = j.u + (p.skill[skillFor(j)] || 0) * 0.16 + G.rnd() * 10;
      if (j.project || j.goal) for (k = 0; k < S.projects.length; k++) { pr = S.projects[k]; if (pr.id === j.project || pr.what === j.goal) { if (pr.by === p.id) s += pr.first ? 44 : 22; break; } }
      if (p.promise && j.k === 'gather' && j.id === p.promise.item && S.tick < p.promise.until) s += 60;     // gave their word
      if (p.trade && skillFor(j) === p.trade && G.law && G.law('trades')) s += 15;
      if ((j.k === 'make' || j.k === 'start') && (S.known[j.id || j.goal] || {}).who) s += 16;          // hardly anybody else could do it
      if (j.many) s += 14;                                                   // a law says that everybody lends a hand here
      if (j.k === 'explore') s += p.trait.curious * 14 - 6;
      if (G.scruple) s += G.scruple(p, j);                                   // what they would rather do, or not do
      if (a > 60 && (j.k === 'gather' && !LIGHT[j.id] || j.k === 'explore')) s -= 16;
      if (j.k === 'fire' && p.keeper > S.tick) s += 40;                     // whoever looks after the fire these days: js/44-hints.js
      if (G.goalPull) s += G.goalPull(p, j);                                 // whoever wants to be the best at something does it more often
      if (G.jobPull) s += G.jobPull(p, j);                                   // and so does whoever is known for it
      if (p.preg && p.preg.due - G.cal() < C.DAY * 70 && (j.k === 'explore' || j.k === 'build' || (j.k === 'gather' && !LIGHT[j.id]))) s -= 40;
      list.push([s, j]);
    }
    list.sort(function (x, y) { return y[0] - x[0]; });
    var out = 0;                                       // jobs for which there is no tool left on the rack do not count: js/43-gear.js
    for (i = 0; i < Math.min(list.length, 7 + out); i++) {
      j = list[i][1]; act = (JOB[j.k] || G.digJob)(p, j);
      if (act) return act; if (j.wait === S.tick) { out++; continue; }
      if (j.k === 'gather' && !act) R.badUntil[j.id] = S.tick + 90;         // nothing in reach right now
    }
    return null;
  }
  /* Only somebody who knows how a thing is made can make it (js/38-knowing.js). At a building site one of them is enough: the others lend a hand, and learn. */
  function able(p, j) {
    var pr; if (!G.canMake) return true; if (j.k === 'make') return G.canMake(p, j.id); if (j.k !== 'start' && j.k !== 'build' && j.k !== 'finish') return true;
    pr = G.byId(G.S.projects, j.project); if (!pr || pr.first || G.canMake(p, pr.what)) return true;
    return j.k === 'build' && folk().some(function (q) { return q !== p && q.act && q.act.project === pr.id && G.canMake(q, pr.what); });
  }
  function skillFor(j) {
    if (j.k === 'gather') return HUNTED[j.id] ? 'hunt' : j.id === 'fish' ? 'fish' : 'gather';
    if (j.k === 'make' && G.item(j.id).kind === 'food') return 'cook';
    return SKILL[j.k] || 'gather';
  }
  /* How long one unit takes by hand, in ticks. */
  var TIME = { stick: 9, leaf: 8, fruit: 8, berry: 8, nut: 9, flower: 7, fiber: 11, reed: 10, stone: 13, flint: 15, clay: 14, sand: 10, shell: 10, mushroom: 9, herb: 10, egg: 9, feather: 9, flax: 11, grain: 10, root: 15, bark: 18, resin: 18, log: 44, wax: 20, honey: 20, copper_ore: 30, tin_ore: 30, coal: 24, iron_ore: 32, gold: 40, fish: 30, rubber: 18, oil: 20 };
  function gives(id, n) { return G.NODE[n.k].gives[id]; }
  /* What somebody walks past when they look for something: where somebody else is at it, the last old trees (js/26-nature.js), and a patch with only the last few on it (js/49-tending.js). */
  function passBy(p, id) { return id === 'log' && G.spareTrees ? G.spareTrees(R.busyNode) : shunned(p, G._.leaving ? G._.leaving(p, id, R.busyNode) : R.busyNode); }
  function shunned(p, l) { return G._.wildShun ? G._.wildShun(p, l) : l; }          // and where something has bitten somebody: js/29-wild.js
  function forGoal(goal) { var it = goal && G.item(goal); return it ? ' for ' + G.the(goal) : ''; }

  var JOB = {
    gather: function (p, j) {
      if (HUNTED[j.id]) return G.law && G.law('spring') && G.date().season === 0 && has('meat') + has('grain') > 4 ? null : hunt(p, j);
      if (j.id === 'wool' || j.id === 'milk') return null;                  // comes with tending the animals
      if (G.spared && p.need.food > 24 && G.spared(j.id)) return null;      // it is their season to be left alone
      if (j.id === 'ash') return null;                                      // the fire leaves it by itself
      var node = G.nearestNode(j.id, p.x, p.y, { skip: passBy(p, j.id) });
      if (!node && (j.id === 'log' || G._.takesLast && G._.takesLast(p, j.id))) node = G.nearestNode(j.id, p.x, p.y, { skip: R.busyNode });          // the last ones are left standing as long as there are others
      var tree = j.id === 'log' && G._.wrongTree ? G._.wrongTree(p, node) : null; if (tree) { j.done = true; return tree; }          // an apple tree is a tree as well: js/28-orchard.js
      var far = G.boats ? G.boats.far(p, j.id, R.busyNode, node) : null; if (far) node = far;          // nothing within a sensible distance: is there some on the other side of the water, and a boat? js/42-boats.js
      if (!node) return null;
      var n = Math.min(G.carryCap(p), Math.max(1, Math.ceil(j.n))), g = gives(j.id, node), tool = g.role ? G.toolFor(g.role).id : G.RAW[j.id].food ? null : (j.id === 'reed' || j.id === 'grain' || j.id === 'fiber' || j.id === 'flax') ? (G.toolFor('reap').id || G.toolFor('cut').id) : j.id === 'clay' ? G.toolFor('dig').id : j.id === 'stone' ? G.toolFor('mine').id : null;
      if (g.role && !tool) return G.rackEmpty ? G.rackEmpty(p, g.role, j) : null;
      j.n -= n; if (j.n <= 0) j.done = true;
      if (!(G.roomIn && G.roomIn(node))) R.busyNode[node.id] = 1;               // in a mine there is room for more than one
      return A('gather', 'Gathering ' + many(j.id) + forGoal(j.goal), [['go', node.x, node.y, 1, 1, 1], ['pick', node.id, j.id, n, tool], toPile(), ['do', 'drop']], { gain: { id: j.id, n: n }, goal: j.goal || null, node: node.id, skill: skillFor(j), far: far ? 1 : undefined });
    },
    make: function (p, j) {
      var it = G.item(j.id), b = it.at ? nearestBuild(it.at, p) : null, s, c = camp();
      if (it.at && !b) return null;
      var tool = G.shaper ? G.shaper(p, it) : toolIcon(it), hot; if (!tool) return G.rackEmpty(p, G.shapes(it), j);
      hot = b && G._.hot ? G._.hot(p, it, b) : null; if (hot && hot.act !== undefined) return hot.act;          // first there has to be a fire: js/49-fire.js
      j.done = true;
      s = b ? null : spotNear(pile() ? pile().x : c.x, pile() ? pile().y + 1 : c.y, 3) || { x: Math.floor(p.x), y: Math.floor(p.y) };
      return A('make', (it.kind === 'food' ? 'Cooking ' : 'Making ') + G.an(j.id) + (j.goal && j.goal !== j.id ? forGoal(j.goal) : ''), [toPile(), ['do', 'fetch', j.id]].concat((hot && hot.load) || [], [b ? toBuild(b) : goSpot(s)], (hot && hot.stoke) || [], [['craft', workTime(it), tool], ['do', 'made', j.id]]), Object.assign({ gain: { id: j.id, n: it.makes }, skill: skillFor(j) }, hot && hot.more));
    },
    finish: function (p, j) {
      var pr = G.byId(G.S.projects, j.project), it = pr && G.item(pr.what), b, s, c = camp();
      if (!pr) return null;
      b = it.at ? nearestBuild(it.at, p) : null; if (it.at && !b) return null;
      if (pr.first && pr.by !== p.id && person(pr.by) && !person(pr.by).sick && G.S.tick - (pr.moved || 0) < C.DAY) return null;   // the one who thought of it makes the first
      var tool = G.shaper ? G.shaper(p, it) : toolIcon(it), hot; if (!tool) return G.rackEmpty(p, G.shapes(it), j);
      hot = b && G._.hot ? G._.hot(p, it, b) : null; if (hot && hot.act !== undefined) return hot.act;
      j.done = true;
      s = b ? null : spotNear(pile() ? pile().x : c.x, pile() ? pile().y + 1 : c.y, 3) || { x: Math.floor(p.x), y: Math.floor(p.y) };
      return A('make', 'Making ' + (pr.first ? 'the first ' + low(it.name) : G.an(pr.what)), [toPile()].concat((hot && hot.load) || [], [b ? toBuild(b) : goSpot(s)], (hot && hot.stoke) || [], [['craft', workTime(it) * (pr.first ? 1.5 : 1), tool], ['do', 'finish', pr.id]]), Object.assign({ project: pr.id, skill: 'craft', busy: true }, hot && hot.more));
    },
    start: function (p, j) {
      var pr = G.byId(G.S.projects, j.project), it = pr && G.item(pr.what), s;
      if (!pr) return null;
      if (pr.work && G.workStart && (s = G.workStart(p, pr, j)) !== undefined) return s;       // a piece of a great work has its place already
      s = pr.what === 'campfire' && !G.built('campfire').length && G.canStand(camp().x, camp().y) ? { x: camp().x, y: camp().y } : G.freeSpot(it.w, it.h, { on: it.on || 'land', near: camp(), far: FAR[pr.what] || false, id: pr.what });
      if (!it.on) { var old = clearedFor(it); if (old) s = old; }                            // the new goes up where the old came down
      if (!s) { pr.stuck = (pr.stuck || 0) + 1; if (pr.stuck > 2 && G.makeRoom) G.makeRoom(it); return null; }
      j.done = true;
      return A('build', 'Marking out ' + G.the(pr.what), [['go', s.x, s.y, s.w || it.w, s.h || it.h, 1], ['craft', 20, 'stick'], ['do', 'mark', pr.id, s.x, s.y, s.w || it.w, s.h || it.h]], { project: pr.id, skill: 'build' });
    },
    build: function (p, j) {
      var pr = G.byId(G.S.projects, j.project), b = pr && buildById(pr.site);
      if (!b) return null;
      return A('build', 'Building ' + G.the(pr.what), [toBuild(b), ['raise', pr.id, 110]], { project: pr.id, skill: 'build' });
    },
    sow: function (p, j) { var b = buildById(j.build); j.done = true; return b && A('farm', 'Sowing the field', [toPile(), ['do', 'takeSeed'], toBuild(b, 0), ['craft', 46, G.toolFor('farm').id], ['do', 'sown', b.id]], { at: b.id, skill: 'farm' }); },
    reap: function (p, j) { var b = buildById(j.build); j.done = true; return b && A('farm', 'Bringing in the harvest', [toBuild(b, 0), ['craft', 60, G.toolFor('reap').id || G.toolFor('cut').id], ['do', 'reaped', b.id], toPile(), ['do', 'drop']], { at: b.id, skill: 'farm' }); },
    tend: function (p, j) { var b = buildById(j.build); j.done = true; return b && A('farm', b.k !== 'fish_trap' ? (G.tendLabel ? G.tendLabel(b) : 'Looking after the animals') : 'Checking the fish trap', [toBuild(b), ['craft', 44, null], ['do', 'tended', b.id], toPile(), ['do', 'drop']], { at: b.id, skill: 'farm' }); },
    bees: function (p, j) { var b = buildById(j.build); if (G.leavesBees && G.leavesBees(p)) return null; j.done = true; return b && A('farm', 'Looking after the bees', [toBuild(b), ['craft', 40, 'torch'], ['do', 'bees', 'tended', b.id], toPile(), ['do', 'drop']], { at: b.id, skill: 'farm' }); },
    herd: function (p, j) { return G.herdAct ? G.herdAct(p, j) : null; },
    wreck: function (p, j) {
      var b = buildById(j.build);
      return b && A('wreck', 'Taking down ' + G.the(b.k).replace(/^the /, 'the old '), [toBuild(b), ['wreck', b.id, 120]], { wreck: b.id, skill: 'build' });
    },
    mend: function (p, j) { j.done = true; return G._.mendAct(p, buildById(j.build)); },          // js/43-upkeep.js
    repair: function (p, j) {
      var b = buildById(j.build); j.done = true;
      return b && A('mend', 'Putting ' + G.the(b.k) + ' back together', [toBuild(b), ['craft', 90, G.toolFor('cut').id || 'stick'], ['do', 'repaired', b.id]], { at: b.id, skill: 'build' });
    },
    water: function (p, j) {
      var b = buildById(j.build), w = G.waterNear(p.x, p.y); j.done = true;
      return b && w && A('water', 'Watering the field', [goSpot(w), ['pose', 'work', 10], toBuild(b, 0), ['craft', 24, 'ui_water'], ['do', 'watered', b.id]], { at: b.id, skill: 'farm', small: true });
    },
    root: function (p, j) { return G.rootAct(p, j); },
    replant: function (p, j) { return G.replantAct ? G.replantAct(p, j, A) : null; },
    fire: function (p, j) { return G._.fireAct ? G._.fireAct(p, j) : null; },          // wood for the fire, coal for the engine, oil for the lamps: js/49-fire.js
    plant: function (p, j) {
      var h = G.pick(G.S.builds), s = spotNear(h.x + h.w / 2, h.y + h.h, 3); j.done = true;
      return s && A('plant', 'Planting ' + (G.chance(0.72) ? 'flowers' : 'a young tree'), [goSpot(s), ['craft', 34, G.toolFor('dig').id], ['do', 'planted']], { skill: 'farm', small: true });
    },
    explore: function (p, j) {
      if (p.need.food < 45 || p.need.water < 45) return null;
      var over = G.across ? G.across(p.x, p.y) : 0, f = R.homeSeen && !over ? null : G.frontier(p.x, p.y), far = !f && G.boats ? G.boats.edge(p) : null; f = f || far;          // over: somebody is on the other side of the water
      if ((!f || far) && !over) R.homeSeen = true; if (!f) { if (!over) R.allSeen = !(G.boats && G.boats.left()); return null; }
      j.done = true;
      return A('explore', 'Exploring', [['go', f.x, f.y, 1, 1, 0], ['pose', 'think', 24], ['do', 'explored']], { skill: 'study', far: far ? 1 : undefined });
    }
  };
  G.actOf = function (p, j) { return JOB[j.k] ? JOB[j.k](p, j) : null; };          // one piece of work, on purpose: js/49-trades.js
  var FAR = { field: true, pen: true, windmill: true, standing_stones: true, airplane: true, rocket: true, wind_turbine: true, solar_panel: true, steam_train: true, generator: true, water_channel: true, memorial: true };
  function clearedFor(it) {
    var list = T.cleared || [], i, c, x, y, ok;
    for (i = 0; i < list.length; i++) {
      c = list[i]; if (c.w < it.w || c.h < it.h) continue;
      ok = true;
      for (y = 0; y < it.h && ok; y++) for (x = 0; x < it.w; x++) if (!G.canStand(c.x + x, c.y + y)) { ok = false; break; }
      if (ok) { list.splice(i, 1); return { x: c.x, y: c.y }; }
    }
    return null;
  }
  function nearestBuild(k, p) { var best = null, bd = 1e9; G.built(k).forEach(function (b) { var d = G.dist(p.x, p.y, b.x + b.w / 2, b.y + b.h / 2) + (k === 'campfire' && b.state ? 30 * b.state : 0); if (d < bd) { bd = d; best = b; } }); return best; }
  function toolIcon(it) { return it.with[0] || (it.kind === 'food' ? 'stick' : 'stone'); }
  function workTime(it) { return it.kind === 'food' ? 34 : it.kind === 'part' ? 38 : it.kind === 'tool' ? 52 : it.kind === 'wear' ? 64 : 58; }

  function hunt(p, j) {
    var tool = G.toolFor('hunt'), a = tool.id && G.huntable(p.x, p.y);
    if (!tool.id && G.rackEmpty) return G.rackEmpty(p, 'hunt', j);
    if (!a) return null;
    var g = G.GAME[a.k], n = g[j.id] || 1;
    j.n -= n; if (j.n <= 0) j.done = true;
    return A('hunt', 'Hunting ' + { deer: 'a deer', rabbit: 'a rabbit', goat: 'a wild goat', boar: 'a boar', duck: 'a duck' }[a.k] + forGoal(j.goal), [['stalk', a.id, 150], ['craft', 9, tool.id], ['do', 'shoot', a.id], toPile(), ['do', 'drop']], { gain: { id: j.id, n: n }, goal: j.goal || null, skill: 'hunt' });
  }

  /* ------------------------------------------------------------ carrying it out, one step at a time
     Each returns 0 while going on, 1 when done, -1 to give up. */
  var STEP = {
    go: function (p, a, s) { return walk(p, a, s[1], s[2], s[3], s[4], s[5]); },
    row: function (p, a, s) { return G.boats ? G.boats.row(p, a, s) : 1; },                                            // beside a boat, until everybody is in it, and over the water: js/42-boats.js
    ferry: function (p, a, s) { return G.boats ? G.boats.ferry(p, a, s) : 1; },                                      // fetching somebody from the other side
    meet: function (p, a, s) {
      if (s.length > 2) return STEP.attend(p, a, s);                         // from a world saved while the two were one                          // walk up to somebody who may be moving
      var q = person(s[1]);
      if (!q || q.in || ++a.n > 160) return -1;
      if (near(p, q.x, q.y, 1.4)) { face(p, q.x, q.y); X.paths[p.id] = null; return 1; }
      if (a.n % 14 === 1) X.paths[p.id] = null;
      var r = walk(p, a, Math.floor(q.x), Math.floor(q.y), 1, 1, 1); if (r < 0 && G.boats && G.boats.cross(p, a, q)) return 0;
      return r === 1 ? 0 : r;
    },
    stalk: function (p, a, s) {
      var q = G.byId(G.S.animals, s[1]);
      if (!q || ++a.n > s[2]) return -1;
      if (G.dist(p.x, p.y, q.x, q.y) < (G._.wildReach ? G._.wildReach(p, a) : 3.6)) { face(p, q.x, q.y); return 1; }
      if (a.n % 12 === 1) X.paths[p.id] = null;
      var r = walk(p, a, Math.floor(q.x), Math.floor(q.y), 1, 1, 1);
      return r === 1 ? 0 : r;
    },
    pose: function (p, a, s) { p.pose = s[1]; p.tool = null; return ++a.n >= s[2] ? 1 : 0; },
    music: function (p, a, s) {
      p.pose = 'dance'; p.tool = s[2];
      if (a.n % 16 === 0) { G.fx('note', p.x, p.y - 1.2); folk().forEach(function (q) { if (q !== p && near(q, p.x, p.y, 6)) { q.need.joy = Math.min(100, q.need.joy + 2.2); q.need.company = Math.min(100, q.need.company + 1); } }); }
      if (a.n === 0) skillUp(p, 'art', 3);
      return ++a.n >= s[1] ? 1 : 0;
    },
    /* One line after the other, each long enough to read. */
    speak: function (p, a, s) {
      var q = person(s[1]), t = a.talk, i = Math.floor(a.n / LINE), w;
      p.pose = 'talk';
      if (!q || !t || !t.lines.length) return ++a.n >= 26 ? 1 : 0;
      if (a.n % LINE === 0 && t.lines[i]) { w = i % 2 ? q : p; w.say = { icon: i % 2 ? 'ui_talk' : topicPic(t, w), text: t.lines[i], until: G.soon(LINE - 2), kind: 'say' }; }
      return ++a.n >= t.lines.length * LINE ? 1 : 0;
    },
    hold: function (p, a, s) { p.pose = 'think'; p.tool = s[2]; return ++a.n >= s[1] ? 1 : 0; },
    weather: function (p, a, s) { return G.sitOut ? G.sitOut(p, a, s) : 1; },
    stars: function (p, a, s) {
      p.pose = 'sit'; if (a.n === 6) say(p, 'ui_star', 50, 'think');
      if (a.n > 19 && a.n % 20 === 0 && G.chance(G.skyFalls ? G.skyFalls() : 0.05)) { G.fx('shoot', p.x, p.y); a.point = 13; }
      if (a.point > 0) { a.point--; p.pose = 'talk'; }                         // on their feet, one arm out: there
      if (a.n === s[1] - 1 && G.lookedUp) G.lookedUp(p);
      return ++a.n >= s[1] ? 1 : 0;
    },
    /* Speaking to the others, listening, sitting in the circle, putting a pebble in a jar, or simply not getting up. */
    attend: function (p, a, s) {
      var m = G.meeting(s[1]), g, long = s[3] * G.steps(); if (!m || G.S.tick > m.until) return 1; a.n++;          // long: a speech and a circle last as long as the clock says, not as long as somebody's steps
      if (s[2] === 'speak') { p.pose = 'talk'; p.dir = 0; g = G.sideOf(p); if (a.n % 46 === 2) say(p, g ? g.symbol : 'ui_speech', 40); return G.S.tick >= m.until - 6 ? 1 : 0; }
      if (s[2] === 'shout') { p.pose = (a.n + p.id * 9) % 38 < 25 ? 'talk' : 'stand'; face(p, m.x, m.y); g = G.sideOf(p); if ((a.n + p.id * 9) % 38 === 4) say(p, g ? g.symbol : 'ui_speech', 24); if (a.n === 20 && G.atMeeting) G.atMeeting(p, m.id); return a.n >= s[3] ? 1 : 0; }
      if (s[2] === 'count') { p.pose = 'work'; if (a.n === 8) G.fx('chip', p.x, p.y - 0.4, 'stone'); return a.n >= s[3] ? 1 : 0; }
      p.pose = 'sit'; face(p, m.x, m.y); if (a.n === 20 && G.atMeeting) G.atMeeting(p, m.id);                // whoever has sat down for a while has been there
      return a.n >= long || p.need.food < 14 || p.need.water < 14 ? 1 : 0;
    },
    rite: function (p, a, s) { p.pose = s[1] === 'dance' || (s[1] === 'walk' && a.n % 30 < 15) ? 'dance' : 'sit'; if (a.n % 24 === p.id % 24) G.fx(s[1] === 'dance' ? 'note' : 'star', p.x, p.y - 1); return ++a.n >= s[2] * Math.min(4, G.steps()) ? 1 : 0; },
    /* js/49-war.js knows whom they face and what they hold; this only walks them there. */
    fight: function (p, a) { return G.clash(p, a, function (q, d) { if (a.n % (d > 12 ? 30 : 12) === 1) X.paths[p.id] = null; walk(p, a, Math.floor(q.x), Math.floor(q.y), 1, 1, 1); }); },
    /* Standing there and looking at a fight, until it is over or until a certain tick. */
    watch: function (p, a, s) { var t = G.trip(s[1]), f = t && t.fight, q = f && !f.over && person(f.a.indexOf(p.id) >= 0 ? f.d[0] : f.a[0]); p.pose = 'stand'; if (q) face(p, q.x, q.y); return !f || f.over || (s[2] && G.S.tick >= s[2]) ? 1 : 0; },
    hide: function (p, a, s) { var t = G.trip(s[1]); p.pose = 'sit'; return !t || !t.fight || t.fight.over && G.stepsSince(t.fight.over) >= p.id % 11 * 7 ? 1 : 0; },          // the doors open one after the other
    fire: function (p, a, s) { return G._.fireStep ? G._.fireStep(p, a, s) : 1; },                                    // kneeling at a fire, with wood or with a drill: js/49-fire.js
    splash: function (p, a, s) { p.pose = 'dance'; if (a.n % 10 === 0) G.fx('splash', p.x, p.y); return ++a.n >= s[1] ? 1 : 0; },
    /* Somebody and a wild animal: from afar, from close up, and everything around it: js/29-wild.js */
    shoot: function (p, a, s) { return wildly(p, a, s); }, stab: function (p, a, s) { return wildly(p, a, s); }, wild: function (p, a, s) { return wildly(p, a, s); },
    woe: function (p, a, s) { return G.woeStep ? G.woeStep(p, a, s) : 1; },
    war: function (p, a, s) { return G.warStep ? G.warStep(p, a, s) : 1; },                                             // to the stores for a weapon, waiting for the others, and all of it back again: js/49-warpath.js
    under: function (p, a, s) { return G.underStep ? G.underStep(p, a, s) : 1; },                                       // a tunnel out of a cellar: js/42-under.js
    whisper: function (p, a, s) { return G.hintStep ? G.hintStep(p, a, s) : 1; },
    herd: function (p, a, s) { return G.herdStep ? G.herdStep(p, a, s) : 1; },                                       // sitting still with a hand full of grain: js/29-herds.js
    way: function (p, a, s) { return G.wayStep ? G.wayStep(p, a, s) : 1; },                                            // things on the way, and being lost: js/47-ways.js
    nap: function (p, a, s) { p.pose = 'sleep'; p.tool = null; p.need.rest = Math.min(100, p.need.rest + 0.5 / G.steps()); a.n += 1 / G.steps(); if (a.n < s[1] && p.need.food > 12 && p.need.water > 12 && G.date().t < C.NIGHT) return 0; p.pose = 'stand'; p.need.joy = Math.min(100, p.need.joy + 3); return 1; },
    sleep: function (p, a) {
      var b = buildById(p.in), it = b && G.item(b.k), bed = (it && it.rest) || 0, t = G.date().t, day = t >= C.DAWN + (p.id % 9) * 2 && t < C.NIGHT;
      p.pose = 'sleep'; p.tool = null;
      if (a.n === 0) a.label = p.sick ? 'Resting, not well' : 'Asleep'; a.n += 1 / G.steps(); if (G.S.tick % 1) return 0;          // a night is as long as the clock says, however many steps fit into it
      p.need.rest = Math.min(100, p.need.rest + 0.62 + bed * 0.07 + G.level('rest') * 0.02 + (G.law && G.law('quiet') ? 0.1 : 0) + (G.custom && G.custom('wake') ? 0.08 : 0));
      if (p.need.food < 6 || p.need.water < 6) { wake(p, bed); return 1; }
      if ((day && (p.need.rest > 62 || t > 74 + (p.id * 13 + G.date().days * 7) % 64)) || (p.need.rest >= 99 && t < C.DUSK && t > C.DAWN + (p.id * 5 + G.date().days * 3) % 23 * 2)) { if (p.sick && a.n < 260 && !upAgain(p)) return 0; wake(p, bed); return 1; }
      return 0;
    },
    /* Take things one by one from a tree, bush or rock; move on to the next if it runs out. */
    pick: function (p, a, s) {
      var S = G.S, node = G.nodeById(s[1]), id = s[2], want = s[3], tool = s[4], g = node && gives(id, node), r, got, next;
      if (node && node.k === 'digging' && G.digStep) return G.digStep(p, a, s, node);
      if (!node || !g) return p.carry ? 1 : -1;
      if (g.role && G.bareHanded && G.bareHanded(p, g.role)) { if (p.carry) doneGathering(p, a, id); return p.carry ? 1 : -1; }          // no axe in the hand, no felled tree
      p.pose = 'work'; p.tool = tool; face(p, node.x + 0.5, node.y + 0.5);
      r = speed(p, 'gather', a.skill) * (g.role ? Math.max(0.5, G.toolFor(g.role).power) : tool ? 1.35 : 1);
      a.n += r; a.spent = (a.spent || 0) + 1;
      if (a.spent % 13 === 0) G.fx(id === 'log' || id === 'bark' || id === 'stick' ? 'chip' : G.NODE[node.k].solid && !G.RAW[id].food && id !== 'leaf' ? 'spark' : 'leaf', node.x + 0.5, node.y + 0.2);
      if (a.n < (TIME[id] || 14)) return 0;
      a.n = 0;
      got = G.takeFrom(node, id, 1);
      if (got) { p.carry = p.carry && p.carry.id === id ? { id: id, n: p.carry.n + got } : { id: id, n: got }; if (g.role && tool) useTool(tool, p); }
      if (p.carry && p.carry.n >= want) { doneGathering(p, a, id); return 1; }
      if ((node.have[id] || 0) >= 1 + (G._.leaves ? G._.leaves(p, id) : 0)) return 0;          // and whoever has learned it leaves a few: js/49-tending.js
      next = G.nearestNode(id, p.x, p.y, { skip: passBy(p, id) });
      delete R.busyNode[node.id];
      if (next && next !== node && G.dist(p.x, p.y, next.x, next.y) < 9 && (p.need.food > 20 && p.need.water > 20)) {
        R.busyNode[next.id] = 1; a.node = next.id;
        a.steps.splice(a.i + 1, 0, ['go', next.x, next.y, 1, 1, 1], ['pick', next.id, id, want, tool]);
      } else if (p.carry) doneGathering(p, a, id);
      return p.carry || next ? 1 : -1;
    },
    craft: function (p, a, s) {
      p.pose = 'work'; p.tool = s[2]; a.n += speed(p, 'craft', a.skill || 'craft'); a.spent = (a.spent || 0) + 1;
      if (a.spent % 15 === 5) G.fx('spark', p.x + (p.dir === 2 ? -0.5 : 0.5), p.y - 0.4);
      return a.n >= s[1] ? 1 : 0;
    },
    raise: function (p, a, s) {                         // put work into a building site until it stands
      var pr = G.byId(G.S.projects, s[1]), b = pr && buildById(pr.site), it = pr && G.item(pr.what);
      if (!b || !it) return 1;
      p.pose = 'work'; p.tool = G.buildsWith ? G.buildsWith(p) : known('hand_axe') ? 'hand_axe' : 'stone'; face(p, b.x + b.w / 2, b.y + b.h / 2); a.spent = (a.spent || 0) + 1;
      b.done = Math.min(1, b.done + speed(p, 'craft', 'build') / buildTime(it) * (G.buildsWith && p.tool === 'stone' ? 0.85 : 1));
      if (G.helpsBuild) b.done = Math.min(1, b.done + speed(p, 'craft', 'build') / buildTime(it) * G.helpsBuild(pr, it));          // a crane, a level: js/50-things.js
      if (a.spent % 14 === 0) G.fx('puff', b.x + G.rnd() * b.w, b.y + b.h - 0.3);
      if (a.spent % 40 === 0) { skillUp(p, 'build'); bother(p, 'craft', 1); }
      if (b.done >= 1) { DO.finish(p, a, ['do', 'finish', pr.id]); return 1; }
      return a.spent >= s[2] ? 1 : 0;
    },
    /* Taking apart goes faster than putting up. What is still good goes back to the stores, and the ground is free again. */
    wreck: function (p, a, s) {
      var b = buildById(s[1]), it = b && G.item(b.k), k, got = {}, first = null;
      if (!it) return p.carry ? 1 : -1;
      p.pose = 'work'; p.tool = G.buildsWith ? G.buildsWith(p) : has('lever') ? 'lever' : 'hand_axe'; face(p, b.x + b.w / 2, b.y + b.h / 2); a.spent = (a.spent || 0) + 1;
      b.wreck = Math.min(1, (b.wreck || 0) + speed(p, 'craft', 'build') / buildTime(it) * 1.8);
      if (a.spent % 11 === 0) G.fx(a.spent % 22 ? 'puff' : 'chip', b.x + G.rnd() * b.w, b.y + b.h - 0.5 - G.rnd());
      if (b.wreck >= 1) {
        for (k in it.uses) { var id = G.either(k)[0], n = Math.floor(it.uses[k] * (SPOILS[id] === undefined ? 0.5 : SPOILS[id])); if (n > 0) { if (!first) first = [id, n]; else got[id] = n; } }
        if (G.savedFrom) G.savedFrom(it, got, first);                          // where no stone may be lost
        skillUp(p, 'build', 4); (T.cleared = T.cleared || []).push({ x: b.x, y: b.y, w: b.w, h: b.h, tick: G.S.tick }); if (T.cleared.length > 8) T.cleared.shift();
        G.note(p, 'feeling', b.k, 'Took down ' + G.the(b.k).replace(/^the /, 'the old ') + ' and kept what was still good.', '', null);
        G.takeDown(b.id);
        if (first) { p.carry = { id: first[0], n: first[1], also: got }; a.steps.push(toPile(), ['do', 'drop']); }
        return 1;
      }
      return a.spent >= s[2] ? 1 : 0;
    },
    'do': function (p, a, s) { return DO[s[1]](p, a, s); }
  };
  function wildly(p, a, s) { return G._.wildAct ? G._.wildAct(p, a, s, function (x, y) { if (a.n % 14 === 1) X.paths[p.id] = null; return walk(p, a, Math.floor(x), Math.floor(y), 1, 1, 1); }) : 1; }
  var LINE = 25;                                       // ticks per spoken line, two and a half seconds at normal speed
  var TOPIC = { war: 'ui_war', fought: 'ui_war', field: 'ui_war', peace: 'ui_peace', idea: 'ui_idea', help: 'ui_question', stuck: 'ui_question', thanks: 'ui_heart', sweet: 'ui_heart', pair: 'ui_heart', news_birth: 'ui_baby', news_death: 'ui_grave', news_arrive: 'ui_traveler', welcome: 'ui_traveler', dream: 'ui_sleep', kids: 'ui_joy', rain: 'ui_rain', storm: 'ui_storm', blizzard: 'ui_blizzard', fog: 'ui_fog', heat: 'ui_heat', wind: 'ui_wind', wet: 'ui_rain', dry: 'ui_sun', line: 'ui_sun', night: 'ui_moon', spring: 'ui_spring', summer: 'ui_summer', autumn: 'ui_autumn', winter: 'ui_winter', faith: 'sy_star', doubt: 'ui_question', rite: 'sy_flame', story: 'ui_scroll', teach: 'ui_book' };
  var SPOILS = { leaf: 0, reed: 0.2, clay: 0, cord: 0.3, stick: 0.6, log: 0.7, stone: 0.9, brick: 0.75, plank: 0.7, nails: 0.5, glass: 0.5, steel: 0.9, concrete: 0, wire: 0.6, fiber: 0, flower: 0 };      // how much survives being taken apart
  function buildTime(it) { var n = 0, k; for (k in it.uses) n += it.uses[k]; return 60 + it.w * it.h * 16 + n * 11; }
  function doneGathering(p, a, id) {
    delete R.busyNode[a.node];
    skillUp(p, a.skill || 'gather', 1.5);
    bother(p, 'gather', (a.spent || 0) / 16);
    if (!p.tool && !G.RAW[id].food) bother(p, 'craft', 4);
  }
  function useTool(id, p) {                            // tools wear, but the last one is always looked after
    var S = G.S; S.worn = S.worn || {};
    if (G.toolUsed) G.toolUsed(id);                                              // what it was made of may still be good: js/49-scarce.js
    if (G.custom && G.custom('care', undefined, id) && G.chance(0.67)) return;                 // a law about this very tool
    if ((S.worn[id] = Math.round(((S.worn[id] || 0) + Math.max(0.025, G.share())) * 1000) / 1000) > 70) { S.worn[id] = 0; if (owned(id) > 1) { if (!(G.breaks && G.breaks(p, id))) add(id, -1); } else if (!known(id) && owned(id)) { if (!(G.breaks && G.breaks(p, id))) add(id, -1); if (G.brokeLast) G.brokeLast(id); } }          // nobody here can make another
  }
  G.useTool = useTool;
  /* Health, eight ticks at a time. A wound closes by itself, slowly, and sooner for whoever rests, and whom somebody has looked after. A fever first takes something away, until somebody helps. */
  function wounded(p) { return !!p.wound && G.S.tick - p.wound < C.DAY * 9; }
  function heals(p) { var rest = p.pose === 'sleep' ? 0.08 : p.pose === 'sit' ? 0.03 : 0; return !p.sick ? 0.18 : wounded(p) ? 0.1 + rest + (p.helped ? 0.07 : 0) : (p.helped ? 0.05 : -0.07) + rest * 0.5; }
  /* Well enough to lend a hand, although not for everything: nobody lies in bed all day because of a scratch, and least of all when there are only two of them. */
  function upAgain(p) { var few; if (!p.sick || !wounded(p)) return false; few = folk().filter(function (q) { return G.age(q) >= 14; }).length < 4; return p.health >= (few ? 24 : 38); }
  var GENTLE = { make: 1, finish: 1, fire: 1, tend: 1, water: 1, reap: 1, sow: 1, bees: 1 };
  /* For the card: how much it is in a day. */
  G._.mending = function (p) { var n = p.need, bad = n.food < 5 ? 'hungry' : n.water < 5 ? 'thirsty' : n.warm < 10 ? 'cold' : '', top = G.age(p) > 60 ? 100 - (G.age(p) - 60) * 1.2 : 100; return { day: bad ? -20 : (!p.sick ? 0.18 : wounded(p) ? 0.13 + (p.helped ? 0.07 : 0) : p.helped ? 0.07 : -0.05) * C.DAY / 8, bad: bad, top: top, wound: !!p.sick && wounded(p), up: upAgain(p) }; };
  function wake(p, bed) {
    p.in = null; p.pose = 'stand';
    bother(p, 'rest', Math.max(0, 24 - 7 * bed - G.level('rest')));
    if (!bed) p.day.ground = 1;
    if (p.need.warm < 40) { p.day.cold = 1; bother(p, 'warmth', 8); }
  }
  function face(p, x, y) { var dx = G.dx(p.x, x), dy = y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }

  /* Walking: the route is worked out and followed; a new wall on the way means thinking again, and on a long way they look up now and then (r.again, js/47-ways.js) and find the rest of it from where they are by then. */
  function walk(p, a, x, y, w, h, nearBy) {
    var r = X.paths[p.id], cx = Math.floor(p.x), cy = Math.floor(p.y), step, tx, ty, d, gx, gy, m = 1, age;          // ki, kx, ky: for which step of what they do, and to where; r.r: the tiles of the way, r.s: the soft line through them (js/47-ways.js)
    if (!r || r.again || r.ki !== a.i || r.kx !== x || r.ky !== y) {
      var was = r && r.again && r.ki === a.i && r.kx === x && r.ky === y ? r : null;
      var route = G.wayFor ? G.wayFor(p, x, y, w || 1, h || 1, nearBy || 0) : G.path(cx, cy, { x: x, y: y, w: w || 1, h: h || 1, near: nearBy || 0 });
      if (G.boats && a.steps[a.i][0] === 'go' && G.boats.by(p, a, a.steps[a.i], route)) return 0;          // over the water it is faster, or there is no other way: js/42-boats.js has put that in front of this step
      if (!route) return -1;
      r = X.paths[p.id] = { ki: a.i, kx: x, ky: y, r: route, i: 0, s: G.softWay ? G.softWay(p, route) : null, m: 1, wake: -1, n: 0, stop: -1, room: 0, kid: false, pace: 1, k: -1, again: false };
      if (was) { r.m = was.m; r.pace = was.pace; r.n = 1; r.kid = was.kid; if (was.stop > was.i) r.stop = Math.min(was.stop - was.i, Math.max(2, route.length - 4)); }          // the same errand, and whatever is going to come in between still does
    }
    m = r.m; if (G.S.tick >= r.wake && G.onTheWay && !((m = G.onTheWay(p, a, r)) > 0)) return 0;          // they have stopped, or something has come in between
    p.pose = p.carry ? 'carry' : 'walk'; p.tool = a.light || (p.posy && !p.carry ? 'flower' : null);
    step = 0.27 * m * (1 + 0.028 * G.level('travel')) * ((age = G.age(p)) < 6 || age > 65 ? 0.7 : 1) * (p.sick ? 0.6 : 1) * (p.carry && p.carry.n > 3 ? 0.93 : 1) * (G.custom && G.custom('path') ? 1.07 : 1) * (T.air ? T.air.slow : 1) * G.paceAt(cx, cy) * (G.gearPace ? G.gearPace(p) : 1); if (m > 1 && step > 0.7) step = Math.max(0.7, step / m);          // on a good road nobody hurries on top of it
    while (step > 0) {
      if (r.i >= r.r.length) { X.paths[p.id] = null; p.pose = 'stand'; return 1; }
      gx = r.r[r.i]; gy = r.r[r.i + 1]; tx = r.s ? r.s[r.i] : gx + 0.5; ty = r.s ? r.s[r.i + 1] : gy + 0.5;
      if (!G.canStand(gx, gy)) { X.paths[p.id] = null; return ++a.lost > 3 ? -1 : (a.lost = a.lost || 1, 0); }
      d = G.dist(p.x, p.y, tx, ty);
      var dx = G.dx(p.x, tx);
      if (Math.abs(dx) > Math.abs(ty - p.y) * (!r.s ? 1 : p.dir > 1 ? 0.7 : 1.4)) p.dir = dx < 0 ? 2 : 3; else if (d > 0.01) p.dir = ty < p.y ? 1 : 0;          // on a soft line nobody turns the head at every step
      if (d <= step) {
        p.x = tx; p.y = ty; step -= d; r.i += 2;
        G.tread(gx, gy);
        G.reveal(gx, gy, 6);
        p.day.steps++; bother(p, 'travel', G.paceAt(gx, gy) < 0.6 ? 0.5 : 0.035);
      } else { p.x = G.wrapX(p.x + dx / d * step); p.y += (ty - p.y) / d * step; step = 0; }
    }
    return 0;
  }

  /* ---- things that happen at the end of a step ---- */
  function took(p, need, n) { p.need[need] = Math.min(100, p.need[need] + n); }
  var DO = {
    depart: function (p) { G.depart(p); return 1; },
    drop: function (p, a) {
      var S = G.S, c = p.carry, k, cap = G.carryCap(p);
      if (!c) return 1;
      if (!S.found[c.id] && G.RAW[c.id]) { S.found[c.id] = { tick: S.tick, by: p.id, byName: p.name }; G.log('note', p.name + ' brought home the first ' + many(c.id) + '.', { who: [p.id], what: c.id }); }
      var it = G.item(c.id), tenth = 0, i; if (it && it.food && G.law && G.law('tenth')) { for (i = 0; i < c.n; i++) if (G.chance(0.1)) tenth++; if (tenth) { T.reserve = T.reserve || {}; T.reserve[c.id] = (T.reserve[c.id] || 0) + tenth; } }
      add(c.id, c.n - tenth); for (k in c.also) add(k, c.also[k]);
      if (c.n >= Math.min(cap, 2)) {                    // another trip with full arms
        p.day.trips[c.id] = (p.day.trips[c.id] || 0) + 1;
        bother(p, 'carry', 36 / (cap + 1) + Math.min(5, p.day.trips[c.id]));
      }
      if (p.promise && p.promise.item === c.id) {                       // brought what somebody asked for
        var pr = S.projects.filter(function (x) { return x.what === p.promise.goal; })[0], w = pr && person(pr.by);
        if (w && w !== p) { w.thank = p.id; G.bond(p, w, 4); }
        if (w && w !== p && G.keptWord) G.keptWord(p, w, c.id);
        p.promise = null;
      }
      p.carry = null; fillProjects(); skillUp(p, 'gather', 0.5);
      return 1;
    },
    goal: function (p, a, s) { return G.goalDo ? G.goalDo(p, a, s) : 1; },
    spare: function (p, a, s) { return G.spareDo ? G.spareDo(p, a, s) : 1; },
    whisper: function (p, a, s) { return G.hintDo ? G.hintDo(p, a, s) : 1; },
    trade: function (p, a, s) { return G.tradeDo ? G.tradeDo(p, a, s) : 1; },
    herd: function (p, a, s) { return G.herdDo ? G.herdDo(p, a, s) : 1; },
    gear: function (p, a, s) { return G.gearDo ? G.gearDo(p, a, s) : 1; },          // taking something from the stores, asking for it, pulling at it: js/43-gear.js
    drank: function (p) { p.need.water = G.spring ? Math.max(p.need.water, G.spring()) : 100; return 1; },
    serve: function (p, a) {
      a.meal = [];
      var full = p.need.food, had = {}, id;
      while (full < 88 && a.meal.length < 3 && (id = pickFood(had))) { a.meal.push(id); had[id] = 1; full += G.item(id).food * (G.item(id).better ? 0.6 : 1); add(id, -1); }
      if (!a.meal.length) { bother(p, 'food', 8); return -1; }
      p.carry = null; p.tool = a.meal[0];
      return 1;
    },
    ate: function (p, a) {
      (a.meal || []).forEach(function (id) { var it = G.item(id); if (!it) return; took(p, 'food', it.food * (it.better ? 0.6 : 1)); took(p, 'joy', (it.joy || 0) + 1); if (it.better) bother(p, 'food', 4); });
      folk().forEach(function (q) { if (q !== p && q.pose === 'eat' && near(q, p.x, p.y, 4)) { took(p, 'company', 6); G.bond(p, q, 1.2); } }); if (G.custom && G.custom('table')) took(p, 'company', 14);
      if (G.tasted) G.tasted(p, a.meal || []);
      p.tool = null;
      return 1;
    },
    graze: function (p, a, s) {
      var node = G.nodeById(s[2]), got = node ? G.takeFrom(node, s[3], G._.leaves ? G.clamp(Math.floor(node.have[s[3]] || 0) - Math.max(p.tends > 40 ? 1 : 0, G._.leaves(p, s[3])), 1, 3) : 3) : 0;
      if (!got) return -1;
      took(p, 'food', got * G.RAW[s[3]].food); bother(p, 'food', 3);
      return 1;
    },
    enter: function (p, a, s) { if (!buildById(s[2])) return -1; p.in = s[2]; return 1; },
    heed: function (p, a, s) { return G.heedDo ? G.heedDo(p, a, s) : 1; },
    fire: function (p, a, s) { return G._.fireDo ? G._.fireDo(p, a, s) : 1; },
    leave: function (p) { p.in = null; return 1; },
    driveOff: function (p, a, s) { var b = buildById(s[2]); if (!b || b.state || (G._.canGo && !G._.canGo(b))) return -1; if (G._.wentOff) G._.wentOff(b); b.state = 1; b.until = G.S.tick + 130; p.in = b.id; return 1; },
    feasted: function (p) {
      var id = pickFood(); if (id) { took(p, 'food', G.item(id).food); G.addStock(id, -1); }
      took(p, 'joy', 40); took(p, 'company', 45);
      folk().forEach(function (q) { if (q !== p && near(q, p.x, p.y, 6) && G.chance(0.4)) G.bond(p, q, 2.5); });
      return 1;
    },
    greet: function (p, a, s) {
      var q = person(s[2]);
      if (!q || !freeToTalk(q)) return -1;
      face(p, q.x, q.y);
      release(q);
      var talk = G.converse(p, q);
      a.talk = { topic: talk.topic, want: talk.want, lines: talk.lines, slots: talk.slots }; X.after[p.id] = talk.after;
      q.act = A('talk', 'Talking with ' + p.name, [['pose', 'talk', Math.max(26, talk.lines.length * LINE) + 4]], { with: p.id }); face(q, p.x, p.y);
      a.label = 'Talking with ' + q.name;
      if (!talk.lines.length) { say(p, topic(p), 20); say(q, 'ui_talk', 24); }
      return 1;
    },
    invite: function (p, a, s) {
      var q = person(s[2]);
      if (q && freeToTalk(q)) { release(q); q.act = A('stroll', 'Taking a walk with ' + p.name, [['go', s[3], s[4], 1, 1, 1], ['pose', 'talk', 40], ['do', 'enjoyed', 26]], { with: p.id }); }
      return 1;
    },
    talked: function (p, a, s) {
      var q = person(s[2]), k, best, gap;
      if (!q) return 1;
      if (a.talk) { G.keepTalk(p, q, a.talk); G.noteTalk(p, q, a.talk); if (X.after[p.id]) { X.after[p.id](); X.after[p.id] = null; } if (a.talk.topic === 'sweet' || a.talk.topic === 'pair') G.fx('heart', p.x, p.y - 1.2); }
      took(p, 'company', 42); took(q, 'company', 36); took(p, 'joy', 4); took(q, 'joy', 3);
      G.bond(p, q, 2.4 + p.trait.kind * 1.6 + (G.couldPair(p, q) ? 3.2 : 0));
      for (k in p.skill) { gap = (p.skill[k] || 0) - (q.skill[k] || 0); if (!best || Math.abs(gap) > Math.abs(best[1])) best = [k, gap]; }     // each learns from what the other does best
      if (G.brainShare && G.chance(0.35)) G.brainShare(p, q);
      if (best) { k = best[1] > 0 ? q : p; k.skill[best[0]] = Math.min(100, (k.skill[best[0]] || 0) + Math.abs(best[1]) * 0.03 * (1 + 0.05 * G.level('learn')) * Math.max(0.05, G.share())); }
      if ((p.mate === q.id || G.couldPair(p, q)) && (p.bond[q.id] || 0) > 35 && G.chance(0.5)) { G.fx('heart', G.wrapX(p.x + G.dx(p.x, q.x) / 2), p.y - 1.2); say(p, 'ui_heart', 20); }
      return 1;
    },
    fireside: function (p) {
      var S = G.S, by = folk().filter(function (q) { return q !== p && near(q, p.x, p.y, 5) && !q.in; });
      took(p, 'company', 14 + by.length * 9); took(p, 'joy', 10 + G.level('joy') * 0.4);
      by.slice(0, 4).forEach(function (q) { G.bond(p, q, 1); });
      if (by.length && known('story_circle') && G.age(p) > 40) { skillUp(p, 'study'); say(p, 'ui_star', 40); by.forEach(function (q) { took(q, 'joy', 8); if (G.age(q) < 18) skillUp(q, 'study', 2); }); }
      return 1;
    },
    enjoyed: function (p, a, s) { took(p, 'joy', s[2] * (1 + 0.01 * G.level('joy'))); p.need.company = Math.min(100, p.need.company + 4); return 1; },
    cared: function (p, a, s) { var q = person(s[2]); if (q) { ['food', 'water', 'company', 'joy', 'warm'].forEach(function (k) { q.need[k] = 100; }); G.bond(p, q, 6); skillUp(p, 'care', 2); took(p, 'joy', 8); took(p, 'company', 10); G.fx('heart', q.x, q.y - 0.8); } return 1; },
    takeRemedy: function (p) { if (!has('herb_remedy')) return -1; add('herb_remedy', -1); p.carry = { id: 'herb_remedy', n: 1 }; return 1; },
    healed: function (p, a, s) {
      var q = person(s[2]); p.carry = null;
      if (q) { q.helped = true; q.thank = p.id; q.health = Math.min(100, q.health + 25); if (q.sick) q.sick = Math.max(G.S.tick + 30, q.sick - C.DAY); G.bond(p, q, 9); skillUp(p, 'care', 4); G.fx('heart', p.x, p.y - 1.2); }
      return 1;
    },
    dress: function (p) {
      var b = betterClothes(p);
      if (!b.body && !b.head && !b.feet) return -1;
      if (b.body) { add(b.body, -1); p.wear = { id: b.body, since: G.S.tick }; }
      if (b.head) { add(b.head, -1); p.head = b.head; }
      if (b.feet) { add(b.feet, -1); p.feet = b.feet; }
      took(p, 'joy', 14); G.fx('star', p.x, p.y - 1);
      return 1;
    },
    fetch: function (p, a, s) {                         // everything for one go, or leave it
      var it = G.item(s[2]), k, plan = {}, id, i, ids, n;
      for (k in it.uses) { n = it.uses[k]; ids = G.either(k); for (i = 0; i < ids.length && n > 0; i++) { id = ids[i]; var h = Math.min(n, has(id) - (plan[id] || 0)); if (h > 0) { plan[id] = (plan[id] || 0) + h; n -= h; } } if (n > 0) return -1; }
      for (id in plan) add(id, -plan[id]);
      p.carry = { id: Object.keys(plan)[0], n: 1, parts: plan };
      return 1;
    },
    made: function (p, a, s) {
      var it = G.item(s[2]); if (a.hearth && G._.wentOut(a)) return -1; if (a.heat) G._.spent(a);          // the fire went out under it, or it has burned that much
      p.carry = null; p.tool = null; add(it.id, it.makes);
      if (!G.tally) G.S.known[it.id].n += it.makes; else if (G.tally(it.id, it.makes) && G.afterInvention) G.afterInvention(it, p, null);
      it.with.forEach(function (t) { if (G.INV[t]) useTool(t, p); });
      skillUp(p, a.skill || 'craft', 2); bother(p, 'craft', 3); fillProjects();
      G.emit('made', { id: it.id, by: p });
      return 1;
    },
    mark: function (p, a, s) {
      var S = G.S, pr = G.byId(S.projects, s[2]), it = pr && G.item(pr.what), fresh;
      if (!pr || pr.site) return -1;
      fresh = { x: s[3], y: s[4] };
      var b = { id: G.id(), k: 'site', what: pr.what, x: fresh.x, y: fresh.y, w: s[5] || it.w, h: s[6] || it.h, done: 0, tick: S.tick, by: p.id, v: G.rnd(), state: 0, town: T.id };
      S.builds.push(b); pr.site = b.id; pr.stage = 'make'; if (pr.work && G.workMarked) G.workMarked(pr, b);
      clearGround(b); G.buildsChanged();
      return 1;
    },
    finish: function (p, a, s) { var pr = G.byId(G.S.projects, s[2]); if (a.hearth && G._.wentOut(a)) return -1; if (a.heat) G._.spent(a); if (pr) G.complete(pr, p); return 1; },
    takeSeed: function (p) { if (!has('grain')) return -1; add('grain', -1); p.carry = { id: 'grain', n: 1 }; return 1; },
    sown: function (p, a, s) { var b = buildById(s[2]); p.carry = null; if (b) { b.state = 1; b.grow = 0; G.emit('ground', { x: b.x, y: b.y }); } skillUp(p, 'farm', 3); return 1; },
    reaped: function (p, a, s) {
      var b = buildById(s[2]);
      if (!b || b.state !== 3) return -1;
      if (!b.left) b.left = Math.max(1, Math.round(0.5 / G.share()));        // a field gives as many armfuls as it takes to live until the next harvest: 23 when every day of the year is lived, one when time flies
      if (--b.left <= 0) { b.state = 0; b.grow = 0; delete b.left; }
      skillUp(p, 'farm', 4); bother(p, 'carry', 6); bother(p, 'food', 5);
      p.carry = { id: 'grain', n: Math.round(7 * (1 + 0.035 * G.level('food')) * (0.9 + p.skill.farm * 0.003) * (G.fieldGives && b ? G.fieldGives(b) : 1)), also: { fiber: 2 } };
      return 1;
    },
    tended: function (p, a, s) { var b = buildById(s[2]); if (!b) return -1; if (b.k !== 'fish_trap' && G.herdTended) return DO.tendHerd(p, a, b); b.tended = G.date().days; if (b.k === 'fish_trap') { a = G._.trapped ? G._.trapped(b) : 2 + (G.chance(0.5) ? 1 : 0); if (a) p.carry = { id: 'fish', n: a }; skillUp(p, 'fish', 2); return 1; } /* js/28-gone.js */ p.carry = { id: 'milk', n: 2 + Math.floor(G.level('food') / 14), also: { wool: 1 + (G.date().season < 2 ? 1 : 0) } }; skillUp(p, 'farm', 2); skillUp(p, 'care'); return 1; },
    tendHerd: function (p, a, b) { G.herdTended(p, b); skillUp(p, 'farm', 2); skillUp(p, 'care'); return 1; },
    bees: function (p, a, s) { return G.beesDo ? G.beesDo(p, a, s) : -1; },          // stung, watched, a swarm in a basket, honey: js/26-nature.js
    repaired: function (p, a, s) { var b = buildById(s[2]); if (b && b.hurt) { b.hurt--; if (b.hurt <= 0) { delete b.hurt; G._.mended(b, 'all'); } G.fx('chip', b.x + b.w / 2, b.y + b.h - 0.4); } skillUp(p, 'build', 2); return 1; },
    mended: function (p, a, s) { var b = buildById(s[2]); if (p.carry && p.carry.parts) p.carry = null; if (b) { G._.mended(b, s[3]); G.fx('chip', b.x + b.w / 2, b.y + b.h - 0.4); } skillUp(p, 'build', 2); took(p, 'joy', 4); return 1; },
    forMending: function (p, a, s) { return G._.forMending(p, s[2]); },
    watered: function (p, a, s) { var b = buildById(s[2]); if (b) { if (!b.wet || G.share() > 0.5) b.grow = (b.grow || 0) + 0.3 * G.share(); b.wet = true; G.fx('splash', b.x + 1, b.y + 1); } skillUp(p, 'farm'); return 1; },
    moment: function (p, a) { return G._.moment(p, a); },          // js/41-dawn.js
    uproot: function (p, a, s) { var r = G._.uproot(p, s[2]); if (r > 0) { skillUp(p, 'gather', 3); bother(p, 'craft', 1); } return r; },          // js/27-woods.js
    fellfruit: function (p, a, s) { return G._.fellFruit(p, s[2]); },          // js/28-orchard.js
    replanted: function (p, a, s) { if (G.replanted && G.replanted(p, s[2], s[3], s[4])) { skillUp(p, 'farm', 2); took(p, 'joy', 8); } return 1; },
    planted: function (p, a) {                          // the village slowly fills with flowers and trees of its own
      var x = Math.floor(p.x), y = Math.floor(p.y), tree = /tree/.test(a.label), k = tree ? G.pick(['appletree', 'figtree', 'hazel', 'oak']) : G.pick(['flowers', 'flowers', 'herbs', 'berrybush']), solid = G.NODE[k].solid, g = G.tileAt(x, y), i, j, r = tree ? 1 : 0;
      if ((g !== G.T.GRASS && g !== G.T.GARDEN && g !== G.T.MEADOW) || G.wearAt(x, y) > 40) return 1;
      for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) if (solid ? !G.canStand(G.wrapX(x + i), y + j) : false) return 1;      // never plant somebody in
      for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) if (G.nodeAt && G.nodeAt(G.wrapX(x + i), y + j)) return 1;
      if (!G.addNode(k, x, y, { planted: p.id, young: G.S.tick })) return 1;
      if (solid) { p.y = p.py = y + 1.5; }
      G.fx('leaf', x + 0.5, y + 0.5); skillUp(p, 'farm', 2); took(p, 'joy', 12);
      return 1;
    },
    shoot: function (p, a, s) {
      var q = G.byId(G.S.animals, s[2]), t = G.toolFor('hunt'), g, id, also = {};
      if (!q || q.mood) return -1;
      var hit = G.chance(0.42 + t.power * 0.12 + p.skill.hunt * 0.004 + (G.houndHelps && G.houndHelps(p) ? 0.05 : 0)); if (G._.wildShot) G._.wildShot(p, q, t.id, hit);
      if (!hit) {
        if (G._.wildTurns && G._.wildTurns(q, p)) return 1;          /* it was not running away */
        bother(p, 'food', 8); q.st = 'flee'; if (++a.tries > 1 || !G.chance(0.6)) return -1; a.tries = a.tries || 1; a.steps.splice(a.i + 1, 0, ['stalk', q.id, 110], ['craft', 9, t.id], ['do', 'shoot', q.id]); return 1; }
      g = G.GAME[q.k]; G.fx('puff', q.x, q.y); G.removeAnimal(q.id); useTool(t.id, p); skillUp(p, 'hunt', 4);
      for (id in g) if (id !== 'meat') also[id] = g[id];
      p.carry = { id: 'meat', n: g.meat, also: also };
      if (G.deed) G.deed(p, 'hunt', null, { quiet: 1 });                     // some of them cannot forget it
      return 1;
    },
    explored: function (p) { skillUp(p, 'study', 2); took(p, 'joy', 8); bother(p, 'travel', 4); return 1; },
    stargazed: function (p) { took(p, 'joy', 14); if (G.wonder) G.wonder(p, 'stars', 5 + 6 * p.trait.curious); bother(p, 'learn', 3 * p.trait.curious); if (G.chance(0.2)) G.noteFeeling(p, 'stars', 'ui_star', G.pick(['Looked up at the stars and tried to count them.', 'Wondered who lit all those little fires up there.', 'Watched the stars until the fire burned low.'])); return 1; },
    idol: function (p, a, s) { return G.idolDo ? G.idolDo(p, a, s) : 1; },
    together: function (p) {
      var by = folk().filter(function (q) { return q !== p && near(q, p.x, p.y, 6) && !q.in; }); took(p, 'company', 14 + Math.min(6, by.length) * 5); took(p, 'joy', 18); by.slice(0, 5).forEach(function (q) { G.bond(p, q, 1.4); });
      if (G.today().newSeason && G.wonder) G.wonder(p, 'stars', 5); return 1;
    },
    marketed: function (p) { var by = folk().filter(function (q) { return q !== p && near(q, p.x, p.y, 6) && !q.in; }); took(p, 'company', 12 + Math.min(6, by.length) * 4); took(p, 'joy', 9); by.slice(0, 4).forEach(function (q) { G.bond(p, q, 1); }); if (p.bother.store) p.bother.store *= 0.6; return 1; },
    atRite: function (p) { if (G.atRite) G.atRite(p); return 1; },
    work: function (p, a, s) { return G.workDo ? G.workDo(p, a, s) : 1; },
    atMeet: function (p, a, s) { if (G.atMeeting) G.atMeeting(p, s[2]); return 1; },
    thing: function (p, a, s) { return G.thingDo ? G.thingDo(p, a, s) : 1; },
    land: function (p, a, s) { return G._.landDo ? G._.landDo(p, a, s) : 1; },          // before an empty place, and with a handful of seed: js/49-tending.js
    inspired: function (p, a, s) { G.haveIdea(p, s[2], s[3], s[4]); return 1; }
  };
  function clearGround(b) { folk().forEach(function (p) { if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h && !flat(b.what)) { p.y = p.py = b.y + b.h + 0.5; p.act = null; } }); }
  function flat(k) { return (G.PART && G.PART[k] && G.PART[k].flat !== undefined) || k === 'field' || k === 'leaf_bed' || k === 'story_circle' || k === 'bridge' || k === 'water_channel'; }
  /* What people talk about: what is on their mind. */
  /* The small picture in the first bubble: what this is about. */
  var ABOUT = { mood: 'ui_scroll', promise: 'rule_votes', grudge: 'ui_grudge', insult: 'ui_grudge', sorry: 'ui_heart', feud: 'ui_fist', idol: 'ui_idol', guilt: 'ui_question', omen: 'mo_hidden', whisper: 'mo_hidden' };
  function topicPic(t, p) { var k = t.topic, s; if (/^gear_/.test(k) && t.slots && t.slots.id) return t.slots.id; if (k === 'side' && G.sideOf && (s = G.sideOf(p))) return s.symbol; if (k === 'cause' && G.causeOf && (s = G.causeOf(p))) return G.causeIcon(s); return TOPIC[k] || ABOUT[k] || (/^(yes|no)_/.test(k) ? 'ui_ideal' : /^right_/.test(k) ? 'mo_' + k.slice(6) : 'ui_talk'); }
  function topic(p) {
    var S = G.S, pr = S.projects.filter(function (q) { return q.by === p.id && q.first; })[0], b;
    if (pr) return pr.what;
    b = G.bothers(p)[0];
    return b && b.level > 30 && G.chance(0.6) ? { carry: 'basket', food: 'ui_food', warmth: 'ui_warmth', rest: 'ui_rest', joy: 'ui_note', health: 'ui_health', learn: 'ui_question', store: 'ui_box', travel: 'sandals', love: 'ui_grave' }[b.want] || 'ui_talk' : G.pick(['ui_talk', 'ui_talk', 'ui_joy', 'fruit', 'ui_' + ['spring', 'summer', 'autumn', 'winter'][G.date().season]]);
  }

  TOPIC.life = TOPIC.life_yes = TOPIC.life_no = 'ui_star';
  ['days', 'yes', 'thing', 'coins', 'favor', 'gift', 'no', 'late', 'talk'].forEach(function (k) { TOPIC['deal_' + k] = 'ui_deal'; }); TOPIC.learn_ask = 'ui_question';
  /* Let go of whatever was claimed when an act ends early. */
  function release(p) {
    if (p.act && p.act.node) delete R.busyNode[p.act.node];
    if (p.carry && p.carry.parts) { for (var k in p.carry.parts) add(k, p.carry.parts[k]); p.carry = null; }
    p.in = null; p.tool = null; X.paths[p.id] = null; p.act = null;
  }
  G.release = release;

  /* One tick of one person's life. */
  G.live = function (p) {
    if (p.boat && G.boats) { for (var row = G._.strides(); row > 0 && p.boat; row--) G.boats.sit(p); return; }                         // on the water: js/42-boats.js
    p.px = p.x; p.py = p.y;
    G.feel(p);
    if (p.say && G.S.tick > p.say.until) p.say = null;
    if (!p.act) { p.act = G.choose(p); if (!p.act) return; }
    for (var go = 0, again = G._.strides(); go < 4; go++) {
      var a = p.act, s = a.steps[a.i], r;
      if (!s && G.lived) G.lived(p, a);                 // something has been done, whatever it was
      if (!s) { release(p); p.pose = 'stand'; return; }
      r = STEP[s[0]](p, a, s);
      if (p.act !== a) return;                          // something changed their mind on the way
      if (r === 0) { if (--again < 1 || p.boat || p.at || p.in || p.pose === 'sleep') return; go = -1; continue; }
      if (r < 0) { release(p); p.pose = 'stand'; p.act = A('idle', 'Thinking again', [['pose', 'stand', 6]]); return; }
      a.i++; a.n = 0;
    }
  };
  G._.plainLive = G.live;

  /* ------------------------------------------------------------ ideas */
  function satisfied(key) { return G.either(key).some(gettable); }
  /* Everything still missing before a thing could be made: unknown inventions, deepest first. */
  function missing(id, out, trail) {
    out = out || []; trail = trail || {};
    if (trail[id]) return out;
    trail[id] = 1;
    var it = G.item(id);
    function wantInv(x) { if (!known(x) && out.indexOf(x) < 0) missing(x, out, trail); }
    function wantRaw(x) {
      if (rawAllowed(x)) return;
      if (HUNTED[x]) return wantInv('wooden_spear');
      if (x === 'wool' || x === 'milk') return wantInv('pen');
      if (x === 'ash') return wantInv('campfire');
      var best = null, k, g, q;
      for (k in G.NODE) if ((g = G.NODE[k].gives[x]) && g.role) for (q in G.INV) if (G.INV[q].tool && G.INV[q].tool[g.role] >= (g.power || 0.1) && (!best || G.INV[q].era < G.INV[best].era)) best = q;
      if (best) wantInv(best);
    }
    Object.keys(it.uses).forEach(function (key) { if (!satisfied(key)) { var x = G.either(key)[0]; if (G.RAW[x]) wantRaw(x); else wantInv(x); } });
    it.with.forEach(function (x) { if (G.RAW[x]) wantRaw(x); else wantInv(x); });
    if (it.at && !known(it.at)) wantInv(it.at);
    it.needs.forEach(wantInv);
    if (!known(id)) out.push(id);
    return out;
  }
  G.missingFor = missing;
  /* Could somebody think of it now, and make it with what is here? */
  function feasible(it) {
    var S = G.S;
    if (known(it.id) || S.projects.some(function (q) { return q.what === it.id; }) || (S.shelved[it.id] || 0) > S.tick) return false;
    if (it.id === 'memorial' && !S.gone.length) return false;
    if ((it.on === 'coast' || it.on === 'sea') && !(G.coast && G.coast())) return false;      // nobody thinks of a harbor before they have seen the sea
    return Object.keys(it.uses).every(satisfied) && it.with.every(gettable) && (!it.at || G.built(it.at).length > 0) && it.needs.every(known);
  }
  G.feasible = feasible;

  /* Everything anybody could think of right now that would answer one want. Three sources: inventions that are known to
     history (the thing itself, or a first step toward it), ideas Claude has sent, and forms in materials they have (a reed
     hat) that nobody wrote down. Worked out once in a while for the whole village; what each person makes of it is up to
     their own mind. */
  var BAKES = { quern: 1, flatbread: 1 };                  // a store full of grain that nobody can eat makes one think
  function openThoughts(want) {
    var S = G.S, list, seen, key, f, sum = 0, own = 0, made;
    if (S.tick - (R.thoughtsAt || -999) > 240) { R.thoughts = {}; R.thoughtsAt = S.tick; }
    if (R.thoughts[want]) return R.thoughts[want];
    list = R.thoughts[want] = [];
    /* Leaps come late: hardly anybody thinks of iron while half of what can be made of clay is still unknown. */
    var knew = [], there = [], e, now = G.era().id;
    for (key in G.INV) { if (G.INV[key].war || G.INV[key].dig) continue; e = G.INV[key].era; there[e] = (there[e] || 0) + 1; if (known(key)) knew[e] = (knew[e] || 0) + 1; }
    function ripe(era) { var r = era < 2 ? 1 : (knew[era - 1] || 0) / there[era - 1]; return r < 0.6 ? 0 : Math.min(1, 0.3 + (r - 0.6) * 2.5); }
    for (key in G.INV) if (G.INV[key].more) { e = G.INV[key].era; there[e]--; if (known(key)) knew[e]--; }          // these come in between and do not make an age any longer: js/50-things.js
    eachInvention(function (it) {
      if (it.dig && !(G.digWish && G.digWish(it.id) > 0)) return;                // nobody digs while there is enough lying about
      if (it.want !== want || known(it.id) || it.from === 'them' || (it.from !== 'claude' && !(G.timeFor && it.old !== undefined ? G.timeFor(it) : ripe(it.era)))) return;          // js/28-history.js: one thing after the other
      if (it.from === 'claude' && S.asks.some(function (q) { var o = q.answer === it.id && person(q.who); return o && o.town !== T.id; })) return;          // made for somebody in another town, who is still at it
      var gap = missing(it.id), steps = gap.map(G.item).filter(feasible).filter(function (q) { return q === it || !G.timeFor || G.timeFor(q) > 0; }), w;
      if (!steps.length) return;
      w = (it.from === 'claude' ? 2.6 : 1) / Math.pow(gap.length, 1.5) / (1 + 0.3 * it.era) * (G.timeFor && it.old !== undefined ? G.timeFor(it) * (1 + 4 * G.longDue(it)) : ripe(it.era)) * (1 + 0.7 * Math.max(0, now - it.era)) * (G.herdPush ? G.herdPush(it.id) : 1) * (BAKES[it.id] && has('grain') + has('flour') > 14 ? 9 : 1);
      if (gap.length === 1) list.push({ it: it, id: it.id, far: 1, w: w, toward: null });
      else steps.sort(function (a, b) { return a.era - b.era; }).slice(0, 2).forEach(function (st) { list.push({ it: it, id: st.id, far: gap.length, w: w * 0.6, toward: it.id }); });
    });
    list.forEach(function (c) { sum += c.w; });
    seen = {};
    for (key in S.custom) if (S.custom[key].form && (!T.known || known(key))) seen[S.custom[key].form] = (seen[S.custom[key].form] || 0) + 1;
    made = [];
    for (key in G.FORMS || {}) {
      f = G.FORMS[key];
      if (f.want !== want) continue;
      f.mats.forEach(function (m) {
        var old = S.custom['o_' + m + '_' + key]; if (!gettable(m) || (old && (!T.known || known(old.id)))) return;          // it may exist in another town, and nobody here has heard of it
        var it = old || G.formItem(key, m);
        if (!feasible(it)) return;
        if (seen[key] && !old) for (var d in it.fx) it.fx[d] = Math.round(it.fx[d] * 40) / 100;       // a second hat helps less than the first
        made.push({ it: it, id: it.id, far: 1, w: (seen[key] ? 0.25 / seen[key] : 1) / f.mats.length, toward: null });
      });
    }
    made.forEach(function (c) { own += c.w; });
    if (own) made.forEach(function (c) { c.w *= sum ? 0.55 * sum / own : 1; list.push(c); });     // about a third of new ideas are entirely their own
    return list;
  }
  /* What is open to one person, given what is wearing on them. */
  G.thoughtsOf = function (p) {
    var out = [];
    G.bothers(p).slice(0, 4).forEach(function (b) { openThoughts(b.want).forEach(function (c) { out.push(Object.assign({}, c)); }); });
    return out.filter(function (c) { return !known(c.id); });
  };

  /* Called for each person now and then: has something worn on them long enough to spark an idea? */
  G.maybeIdea = function (p) {
    var S = G.S, a = G.age(p), first, grown, bar, b, i, list, c, when = clock(), big = G.cal() >= when.nextIdea, own = G.cal() >= when.nextOwn;
    if (a < 12 || (!big && !own) || p.guest || p.sick || p.in || p.pose === 'sleep' || !p.act || p.act.busy) return false;
    first = S.projects.filter(function (q) { return q.first && !(G.INV[q.what] || {}).more; });
    grown = G.ownFolk().filter(function (q) { return G.age(q) >= 12; }).length;
    if (first.length >= (grown <= 1 ? 1 : grown <= 12 ? 2 : 3) || first.some(function (q) { return q.by === p.id; })) return false;
    if (p.need.food < 18 || p.need.water < 18 || p.need.rest < 12) return false;
    var waited = (G.cal() - Math.min(when.nextIdea, when.nextOwn)) / C.DAY / G.today().passed * (G.dawning ? 4 : 1);
    bar = 58 - p.trait.curious * 22 - Math.min(30, waited * 14) - Math.max(0, 14 - Object.keys(S.known).length * 3);       // the longer nothing new has come, the readier they are
    b = G.bothers(p);
    function open(want) { return openThoughts(want).filter(function (q) { return (q.it.from === 'them' ? own : big) && feasible(G.item(q.id) || q.it); }).map(function (q) { return Object.assign({}, q); }); }
    for (i = 0; i < Math.min(3, b.length); i++) {
      if (b[i].level < bar) break;
      list = open(b[i].want);
      if (!list.length) { if (big && b[i].level > 60) ask(p, b[i].want); if (big && own) p.bother[b[i].want] *= 0.7; continue; }
      c = G.brainPick(p, list);
      if (b[i].level > 82 && c.far >= 4 && G.chance(0.3)) ask(p, b[i].want);                 // what would really help is still far out of reach
      strike(p, c, b[i].want);
      return true;
    }
    if (big && waited > 2.5 && G.chance(0.02 + 0.06 * p.trait.curious)) {                  // nothing hurts, but a curious mind does not need a reason
      list = [];
      G.WANTS.forEach(function (w) { if (w !== 'love') list = list.concat(open(w).filter(function (q) { return q.far === 1; })); });
      if (list.length) { list.forEach(function (q) { q.w = q.w / (1 + q.it.era * q.it.era); }); c = G.brainPick(p, list); strike(p, c, c.it.want); return true; }
    }
    return false;
  };
  function strike(p, c, want) {
    if (c.it.from === 'them' && c.id === c.it.id && !G.S.custom[c.id]) { c.it.spark = G.pick(G.FORMS[c.it.form].sparks); G.S.custom[c.id] = c.it; G.newKind(); }
    release(p);
    p.act = A('think', 'Struck by an idea', [['pose', 'think', 26], ['do', 'inspired', c.id, want, c.toward]], { busy: true });
    say(p, 'ui_idea', 60, 'think');
    if (c.x) G.brainTry(p, c, want);
    if (c.it.from === 'them') clock().nextOwn = Math.round(G.cal() + (G.spark ? G.spark(true) : 1) * (G.ownPace ? G.ownPace() : 1) * C.DAY * G.range(5, 12) / Math.pow(Math.max(2, folk().length) / 4, 0.2) * G.stretch(Object.keys(G.S.known).filter(function (k) { return !G.INV[k]; }).length, 14)); else clock().nextIdea = Math.round(G.cal() + (G.pace ? G.pace() : 60));
  }

  G.haveIdea = function (p, id, want, toward) {
    var S = G.S, it = G.item(id), pr;
    if (!it || known(id) || S.projects.some(function (q) { return q.what === id; })) return;
    pr = { id: G.id(), what: id, by: p.id, first: true, since: S.tick, moved: S.tick, have: {}, stage: 'gather', site: null, spark: it.spark || '', why: G.because(p, want), toward: toward || null };
    S.projects.push(pr);
    p.idea = pr.id; p.bother[want] = (p.bother[want] || 0) * 0.35; skillUp(p, 'study', 4);
    S.pool = S.pool.filter(function (x) { return x !== id; });
    say(p, id, 70, 'think'); G.fx('spark', p.x, p.y - 1.4);
    G.noteIdea(p, pr, want);
    G.log('idea', p.name + ' has an idea: ' + G.an(id) + '.', { who: [p.id], what: id });
    fillProjects(); R.boardAt = -99;
    G.emit('idea', { p: p, project: pr });
  };

  /* Stuck: a need that nothing within reach can solve. It is written down, with a question mark over their head, until
     Claude makes an answer for it or somebody finds one after all. */
  function ask(p, want) {
    var S = G.S, a;
    if (want === 'love' || S.asks.length >= 3 || S.asks.some(function (q) { return q.want === want || q.who === p.id; }) || S.tick < (S.nextAsk || 0)) return;
    a = { id: G.id(), who: p.id, name: p.name, want: want, text: G.askText(p, want), since: S.tick, answer: null };
    S.asks.push(a); S.nextAsk = S.tick + C.DAY * (G.today().passed > 20 ? 6 : 14);
    G.log('note', a.text, { who: [p.id] });
    G.note(p, 'feeling', 'ui_question', 'Stuck: ' + G.meaning[want] + ', and nothing within reach would help.', '', null);
    G.emit('ask', a);
  }
  G.stuck = function (p) { for (var i = 0; i < G.S.asks.length; i++) if (G.S.asks[i].who === p.id) return G.S.asks[i]; return null; };
  /* Claude has made something for them: it comes to them there and then. */
  G.answerAsk = function (a, id) {
    var S = G.S, p = person(a.who), it = G.item(id);
    a = S.asks.filter(function (q) { return q.id === a.id; })[0];
    if (!it || !a) return false;
    if (!p || p.at || p.guest || G.age(p) < 12) p = folk().filter(function (q) { return G.age(q) >= 12 && !q.guest; })[0];
    if (!p) return false;
    a.answer = id; a.who = p.id;
    if (p.in) { p.in = null; }
    strike(p, { it: it, id: id, toward: null }, a.want);
    return true;
  };
  var answer = G.answerAsk;                            // in the town of whoever asked, whichever the panels are looking at
  G.answerAsk = function (a, id) { var p = a && person(a.who), back = T, r; if (p && G.townOf) G.enterTown(G.homeTown ? G.homeTown(p) : G.townOf(p)); r = answer(a, id); G.enterTown(back); return r; };

  /* It is finished: the thing exists. If it is the first in this town, it is known here from now on, at first to those who were there (js/38-knowing.js). */
  G.complete = function (pr, p) {
    var S = G.S, it = G.item(pr.what), maker = person(pr.by), b, i, crew = folk().filter(function (q) { return q === p || (q.act && q.act.project === pr.id); }), news = null; if (!maker || maker.town !== T.id) maker = p;
    setProjects(S.projects.filter(function (q) { return q !== pr; }));
    if (it.w) {
      b = buildById(pr.site); if (b) b.town = T.id;
      if (b) { b.k = it.id; delete b.what; delete b.done; b.tick = S.tick; b.by = maker.id; if (it.beds) G.homesChanged = true; }
      if (pr.replace) G.takeDown(pr.replace);
      G.buildsChanged(); if (it.id === 'skep' && b && G.beesBuilt) G.beesBuilt(b);          // somebody carries the first bees over: js/26-nature.js
    } else if (it.kind !== 'works') add(it.id, it.makes);
    if (!known(it.id)) {
      if (G.firstHere) news = G.firstHere(it, maker, crew, it.w ? 1 : it.makes); else S.known[it.id] = { tick: S.tick, by: maker.id, byName: maker.name, n: it.w ? 1 : it.makes };
      maker.made.push(it.id); if (maker.idea === pr.id) maker.idea = null;
      G.knowledgeChanged();
      took(maker, 'joy', 40); say(maker, it.id, 60);
      folk().forEach(function (q) { took(q, 'joy', 8); }); G.S.people.forEach(function (q) { if (q.town === T.id && q.bother && q.bother[it.want]) q.bother[it.want] *= 0.45; });
      G.log(news ? news.kind : 'new', (news && news.text) || G.firstLine(it, maker), { who: [maker.id], what: it.id, big: !news || news.big });
      var days = Math.round((S.tick - pr.since) / C.DAY); G.noteThen(it.id, (maker.sex === 'f' ? 'She' : 'He') + (it.w ? ' finished it ' : ' made it ') + (days < 1 ? 'the same day.' : days === 1 ? 'a day later.' : days + ' days later.'));
      S.asks = S.asks.filter(function (q) { var o = person(q.who); return q.answer !== it.id && !(q.want === it.want && !q.answer && (!o || o.town === T.id)); });
      R.thoughts = {};
      if (it.from !== 'them') clock().nextIdea = Math.round(Math.max(clock().nextIdea, G.cal() + G.pace() * 0.2));
      G.fx('new', b ? b.x + b.w / 2 : p.x, b ? b.y + b.h - 0.5 : p.y - 0.6);
      if (news && news.from) G.emit('learn', { town: T, from: news.from, id: it.id, how: S.known[it.id].how, by: maker }); else G.emit('new', { id: it.id, by: maker, tick: S.tick, town: T, again: !!(news && news.again) });
      if (G.afterInvention) G.afterInvention(it, maker, b);
    } else {
      if (!G.tally) S.known[it.id].n += it.w ? 1 : it.makes; else { if (G.tally(it.id, it.w ? 1 : it.makes) && G.afterInvention) G.afterInvention(it, maker, b); G.lentHand(it.id, crew); }
      G.emit('made', { id: it.id, by: p });
    }
    skillUp(p, it.w ? 'build' : 'craft', 5); skillUp(maker, 'study', 2);
    R.boardAt = -99;
    for (i = 0; i < folk().length; i++) if (folk()[i].act && folk()[i].act.project === pr.id && folk()[i] !== p) release(folk()[i]);
  };
})();
