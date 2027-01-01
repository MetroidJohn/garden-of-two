/* Garden of Two — shared foundations: constants, the calendar, seeded randomness, events.
   Every file hangs its functions on the one global object, G. Plain scripts, no build step,
   so the same files run in the page and in Node tests. */
var G = globalThis.G || (globalThis.G = {});
G._ = G._ || {};                                                                // what only one file and the tests need. G itself has room for about a thousand names, and above that every look at it takes longer: tests/room-test.js

G.C = {
  W: 144, H: 80,       // size of the world in tiles; it is round, so the last column touches the first again. design/PLANET.md says how it grows
  TILE: 16,            // pixels per tile
  TPS: 10,             // simulation ticks per second at normal speed
  DAY: 480,            // ticks in a day (48 seconds at normal speed)
  YEAR: 365,           // days in a year
  LEAP: 365 / 8,       // days of the calendar that go by with every lived day when time flies its fastest: whatever happens "so many times a year" was weighed for this
  DUSK: 320,           // tick of the day when evening begins
  NIGHT: 365,          // tick of the day when it is dark and people turn in
  DAWN: 25,            // tick of the day when it is fully light again
  ADULT: 18,           // years
  SEASONS: ['Spring', 'Summer', 'Autumn', 'Winter']
};

/* The living world. Everything in here is plain data and is what gets saved. */
G.S = null;

/* ---- the calendar ----
   People live one day after the other, and S.tick counts every moment they live. The calendar is a layer on top. At the usual speeds every lived day is
   one day of the year. When time flies, the calendar moves on by many days between an evening and the next morning, like a film with most of the pictures
   left out. So there are two kinds of time in this program:
     what is lived: walking, sleeping, a fever, a journey, a quarrel.      Compare S.tick, count in C.DAY.
     what is written on the calendar: ages, seasons, reigns, truces.       Use G.since(tick) for years gone by, G.inYears(n) and G.cal() for what is to come.
   S.cal: [[d, c, r], ...]: from lived day d on, calendar day c, and r days of the calendar with every lived day. S.flow: the r from the next midnight on.
   In a world from the time when a year had 8 days, r is 365 / 8 for all it has lived so far, and so every age and every date in it stays what it was. */
G.OLD_CAL = [[0, 0, 365 / 8]];
G.calDay = function (d) {                                             // the day of the calendar, from 0, on which a lived day falls
  var c = (G.S && G.S.cal) || G.OLD_CAL, i = c.length - 1, lo, m;
  if (i && d < c[i][0]) { lo = 0; while (i - lo > 1) { m = (lo + i) >> 1; if (d < c[m][0]) i = m; else lo = m; } i = lo; }
  return c[i][1] + (d - c[i][0]) * c[i][2];
};
G.cal = (function () {                                                // a moment on the calendar, in ticks. Without a tick: now, which is asked a hundred times in every tick and worked out once
  var of = null, n = 0, at = -1, v = 0;
  return function (tick) {
    var S = G.S, now = tick === undefined || tick === S.tick, d; if (now) { if (at === S.tick && of === S.cal && of && n === of.length) return v; tick = S.tick; }
    d = Math.floor(tick / G.C.DAY); d = G.calDay(d) * G.C.DAY + tick - d * G.C.DAY; if (now) { of = S.cal; n = of ? of.length : 0; at = tick; v = d; } return d;
  };
})();
G.since = function (tick) { return (G.cal() - G.cal(tick)) / (G.C.DAY * G.C.YEAR); };              // years since a moment that was lived
G.inYears = function (n) { return G.cal() + n * G.C.DAY * G.C.YEAR; };                             // a moment to come: compare it with G.cal()
G.back = function (years) {                                           // the lived moment so many years ago, also from before the world began
  var c = (G.S && G.S.cal) || G.OLD_CAL, to = G.cal() / G.C.DAY - years * G.C.YEAR, i = c.length - 1;
  while (i && to < c[i][1]) i--;
  return Math.round((c[i][0] + (to - c[i][1]) / c[i][2]) * G.C.DAY);
};
/* ---- how long a day is ----
   People walk, work and talk in steps, ten of them in a second at normal speed. The day has C.DAY ticks, and while days are lived one after the other, C.STEPS steps fit into each of them: the clock then moves on by
   a part of a tick with every step (S.tick is no whole number in between), and whatever looks at the clock at whole ticks happens as often in a day as ever. With 8 steps a day takes six and a half minutes, and
   people get done in it what they have to do. While years fly by, and on a journey to another year, one step is one tick. The tests live with one step a tick, unless they say otherwise; js/99-main.js sets it for
   whoever plays. */
G.C.STEPS = 1;
G.steps = function () { var S = G.S; return !S || S.flow > 2 || S.brisk ? 1 : G.C.STEPS; };
/* At "Weeks" a day is over in a second and a half, and whoever took only one step with each tick would seem to crawl through it. So feet and hands go seven times with every tick, seven times as fast as at 30x (that is how the player wants it), of people and of animals, and hunger, sleep and the clock once. Not on a journey
   to another year, where a day stands for a month and nobody is watching. */
G._.lively = 7;                                                                // the player's own dial, 1 to 60: js/90-ui.js. It belongs to the computer and not to the world
G._.strides = function () { var S = G.S; return S && S.flow > 2 && S.flow < 9 && !S.brisk ? G._.lively : 1; };
G.soon = function (n) { return G.S.tick + n / G.steps(); };                        // the moment in n steps: for whatever a person watches happen, such as how long words hang in the air
G.stepsSince = function (since) { return (G.S.tick - since) * G.steps(); };           // how many steps ago that was
G.beat = function () { return Math.round(G.S.tick * G.steps()); };                 // the steps counted, a whole number: for whatever happens every so many steps
/* What a new day brings: how many days of the calendar have passed since yesterday, which share of a leap that is, and what turned with it. */
var today = { day: -1, S: null };
G.today = function () {
  var S = G.S, C = G.C, d = Math.floor(S.tick / C.DAY), a, b, n;
  function quarter(c) { return Math.floor(c * 4 / C.YEAR + 1e-6); }
  if (today.day !== d || today.S !== S || today.n !== S.cal) {
    a = G.calDay(d - 1); b = G.calDay(d);
    today = { S: S, n: S.cal, day: d, at: b, passed: b - a, share: (b - a) / C.LEAP, newYear: Math.floor(a / C.YEAR + 1e-6) !== Math.floor(b / C.YEAR + 1e-6), newSeason: quarter(a) !== quarter(b), lastOfYear: false, lastOfSeason: false };
  }
  n = today.at + (S.flow || 1);
  today.lastOfYear = Math.floor(n / C.YEAR + 1e-6) !== Math.floor(today.at / C.YEAR + 1e-6); today.lastOfSeason = quarter(n) !== quarter(today.at);
  if (G.turnsHere) G.turnsHere(today, n);                          // every town has a year of its own
  return today;
};
G.share = function () { return G.today().share; };
/* How much one lived moment counts for what grows over years: what is learned, whom one knows. When only eight days of a year are lived, each of them has to stand
   for many, and when all of them are, one more talk by the fire is one more talk by the fire. */
G.worth = function () { return Math.max(0.035, Math.pow(G.share(), 0.85)); };
/* The chance that something happens today that would happen with chance p while a whole leap of days goes by. */
G.rare = function (p) { return G.rnd() < 1 - Math.pow(1 - Math.min(0.999, Math.max(0, p)), G.share()); };
/* The same for things that need days to be lived for them to happen at all, such as a quarrel: somewhat more often in a year that is lived day by day. */
G.often = function (p) { return G.rnd() < 1 - Math.pow(1 - Math.min(0.999, Math.max(0, p)), Math.pow(G.share(), 0.8)); };
/* How many days of the calendar stand for one day of what was weighed. When a world is young, much happens in little time: with the first of so many things done,
   a day is a day; with all of them, a year is a year. */
G.stretch = function (done, all) { return Math.max(G.today().passed, 1 + (G.C.LEAP - 1) * Math.min(1, Math.pow(done / all, 1.5))); };
/* The day of the calendar to show, in days and never backward. It turns page by page while years fly by, although for everybody who lives in it the pages only turn at midnight. */
var shown = { S: null, v: 0, tick: 0 };
G.calShown = function () {
  var S = G.S, v = G.today().at + (S.tick % G.C.DAY) / G.C.DAY * (S.flow || 1); if (shown.S !== S || S.tick < shown.tick || v > shown.v || shown.v - v > 60) shown = { S: S, v: v, tick: S.tick }; return shown.v;
};
G.BUILD = 'January 1, 2027'; G.UPDATE = 20;                           // shown in the menu: the day, and which update it is
/* At midnight: turn the page, or many at once. */
G.turnPage = function () {
  var S = G.S, d = Math.floor(S.tick / G.C.DAY), l = S.cal[S.cal.length - 1], r = S.flow || 1;
  if (l[2] !== r && d > l[0]) S.cal.push([d, Math.ceil(G.calDay(d - 1) + r - 1e-6), r]);          // rounded forward: a calendar never runs back
};
G.date = (function () {
  /* The day and the hour are the same for everybody while a tick lasts, and only the season is a matter of where one is: so there are at most four answers, and they are kept. Nobody may write into them. */
  var of = null, len = 0, at = -1, k = 0, y = 0, d = 0, by = [null, null, null, null];
  function read(tick) { var C = G.C, c; d = Math.floor(tick / C.DAY); c = G.calDay(d) + 1e-6; y = Math.floor(c / C.YEAR); k = c - y * C.YEAR; }
  function season() { return G.seasonAt ? G.seasonAt(k) : Math.min(3, Math.floor(k * 4 / G.C.YEAR)); }               // 0 spring, 1 summer, 2 autumn, 3 winter, as it is in the town one is in: js/21-climate.js
  function make(tick, s) {
    return {
      year: y + 1,
      day: Math.floor(k) + 1,
      season: s,
      t: tick - d * G.C.DAY,                                      // tick of the day
      days: d                                                     // how many days have been lived
    };
  }
  return function (tick) {
    var S = G.S, s; if (tick !== undefined && tick !== S.tick) { at = -1; read(tick); return make(tick, season()); }
    if (at !== S.tick || of !== S.cal || !of || len !== of.length) { read(S.tick); at = S.tick; of = S.cal; len = of ? of.length : 0; by = [null, null, null, null]; }
    s = season(); return by[s] || (by[s] = make(at, s));
  };
})();
/* The same for a moment of the calendar, such as the day a child is due. */
G.dateAt = function (cal) { var C = G.C, c = Math.floor(cal / C.DAY), y = Math.floor(c / C.YEAR), k = c - y * C.YEAR; return { year: y + 1, day: k + 1, season: G.seasonAt ? G.seasonAt(k) : Math.min(3, Math.floor(k * 4 / C.YEAR)) }; };
/* "Year 1, Day 3" — the stamp every invention carries. */
G.stamp = function (tick) { var d = G.date(tick); return 'Year ' + d.year + ', Day ' + d.day; };
G.isNight = function (tick) { var t = G.date(tick).t; return t >= G.C.NIGHT || t < 8; };
/* How dark it is, 0 (day) to 1 (deep night). */
G.darkness = function (tick) {
  var t = G.date(tick).t, C = G.C;
  if (t < C.DAWN) return 1 - t / C.DAWN;
  if (t < C.DUSK) return 0;
  if (t < C.NIGHT) return (t - C.DUSK) / (C.NIGHT - C.DUSK);
  return 1;
};

/* ---- randomness: seeded and stored in the world, so a saved world carries on exactly ---- */
G.rnd = function () {
  var S = G.S, a;
  if (!S) return Math.random();
  a = S.rng = (S.rng + 0x6D2B79F5) | 0;
  a = Math.imul(a ^ (a >>> 15), 1 | a);
  a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a;
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
};
G.chance = function (p) { return G.rnd() < p; };
G.range = function (a, b) { return a + G.rnd() * (b - a); };
G.int = function (a, b) { return a + Math.floor(G.rnd() * (b - a + 1)); };      // both ends included
G.pick = function (list) { return list[Math.floor(G.rnd() * list.length)]; };
G.shuffle = function (list) {
  var a = list.slice(), i, j, t;
  for (i = a.length - 1; i > 0; i--) { j = Math.floor(G.rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};
/* A fixed random number 0..1 for a place: never changes, never touches the world's own randomness. */
G.hash = function (x, y, s) {
  var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/* A separate little generator for drawing and map making: var r = G.seeded(7); r() */
G.seeded = function (seed) {
  var a = seed | 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* ---- small helpers ---- */
G.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
/* The world is a globe: going east long enough brings you back from the west. Every distance and direction in x goes the
   short way round. North and south end at the poles. */
G.dx = function (from, to) { var C = G.C, W, d = to - from; if (!C.ROUND) return d; W = C.W; if (d >= W || d <= -W) d %= W; return d > W / 2 ? d - W : d < -W / 2 ? d + W : d; };
G.wrapX = function (x) { var W = G.C.W; return G.C.ROUND ? (x < 0 ? x + W : x >= W ? x - W : x) : x < 0 ? 0 : x > W - 0.01 ? W - 0.01 : x; };
G.dist = function (ax, ay, bx, by) { var dx = G.dx(ax, bx), dy = ay - by; return Math.sqrt(dx * dx + dy * dy); };
G.id = function () { var n = G.S.next; G.S.next = n + G.idStep; return n; };
G.idStep = 1;                                                            // with several copies of the world at work, each of them hands out every so-manieth number: js/50-together.js
/* ---- who lives what: design/CORES.md ----
   Null: everything, as on one core. Otherwise {towns: {id: 1, ...}, world: is this the copy that looks after everything between the towns?}. Whatever runs every tick asks G.owns(town) before
   it touches a town, and G.owns() before it touches anything that belongs to no town. */
G.mine = null;
G.owns = function (t) { var m = G.mine; return !m || (t === undefined || t === null || t === 0 ? !!m.world : !!m.towns[typeof t === 'object' ? t.id : t]); };
/* Whoever is asked for by number usually stands where they stood the last time, and no number is ever given twice: so one row of hints does for all lists. A hint that is wrong costs one more look, and nothing else. */
G.byId = (function () {
  var hint = new Int32Array(16384);
  return function (list, id) {
    var h = id & 16383, i = hint[h], n = list.length, q; if (i < n) { q = list[i]; if (q.id === id) return q; }
    for (i = 0; i < n; i++) if (list[i].id === id) { hint[h] = i; return list[i]; } return null;
  };
})();
G.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
/* "Ada", "Ada and Ben", "Ada, Ben and Cai" */
G.list = function (a) {
  return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
};

/* ---- people, towns and the world itself have a place for everything ----
   The engine finds a field at once in things that all have the same fields in the same order, and has to search for it every single time when each of them has others; and it is asked ten thousand times in every
   tick. So people, towns and the world are poured into a mold that has a place for all that is ever written down about them. A place nobody has used holds undefined, and that is not saved.
   Therefore: p.want = undefined, and never delete p.want. A new field gets its place here as well. Whoever forgets either of them only makes it slower: node tools/cost.js js <save> slow=1 names them. */
G.cast = (function () {
  function Person() { this.id = undefined; this.name = undefined; this.sex = undefined; this.born = undefined; this.from = undefined; this.mom = undefined; this.dad = undefined; this.kids = undefined; this.gen = undefined; this.mate = undefined; this.x = 0.1; this.y = 0.1; this.px = 0.1; this.py = 0.1; this.dir = undefined; this.pose = undefined; this.tool = undefined; this.carry = undefined; this.say = undefined; this.look = undefined; this.trait = undefined; this.need = undefined; this.health = 0.1; this.sick = undefined; this.helped = undefined; this.skill = undefined; this.wear = undefined; this.head = undefined; this.feet = undefined; this.home = undefined; this.in = undefined; this.bond = undefined; this.preg = undefined; this.lastBirth = undefined; this.dream = undefined; this.faith = undefined; this.wonder = undefined; this.doubt = undefined; this.made = undefined; this.bother = undefined; this.day = undefined; this.act = undefined; this.drawn = undefined; this.gift = undefined; this.wish = undefined; this.trade = undefined; this.firstHair = undefined; this.arrived = undefined; this.town = undefined; this.lessons = undefined; this.bc = 0.1; this.brain = undefined; this.hails = undefined; this.trained = undefined; this.mem = undefined; this.moral = undefined; this.snow = undefined; this.job = undefined; this.ideal = undefined; this.heed = undefined; this.outlook = undefined; this.goal = undefined; this.awe = undefined; this.root = undefined; this.leaving = undefined; this.at = undefined; this.thank = undefined; this.guest = undefined; this.goals = undefined; this.idea = undefined; this.lesson = undefined; this.sense = undefined; this.gear = undefined; this.gazed = undefined; this.gazeDay = undefined; this.deeds = undefined; this.hour = undefined; this.judged = undefined; this.verdict = undefined; this.side = undefined; this.tale = undefined; this.stood = undefined; this.sn = undefined; this.purse = undefined; this.market = undefined; this.own = undefined; this.guilt = undefined; this.rue = undefined; this.shy = undefined; this.woe = undefined; this.fires = undefined; this.shaken = undefined; this.wasDown = undefined; this.grief = undefined; this.tell = undefined; this.fine = undefined; this.taught = undefined; this.owe = undefined; this.word = undefined; this.bn = undefined; this.skated = undefined; this.held = undefined; this.left = undefined; this.wound = undefined; this.seer = undefined; this.hoard = undefined; this.dug = undefined; this.bed = undefined; this.napped = undefined; this.charms = undefined; this.fought = undefined; this.cup = undefined; this.wars = undefined; this.drill = undefined; this.want = undefined; this.armed = undefined; this.promise = undefined; this.umbrella = undefined; this.charm = undefined; this.ill = undefined; this.lined = undefined; this.fever = undefined; this.took = undefined; this.shunned = undefined; this.sawNew = undefined; this.posy = undefined; this.seek = undefined; this.lost = undefined; this.then = undefined; this.next = undefined; this.loot = undefined; this.ride = undefined; this.toil = undefined; this.lured = undefined; this.round = undefined; this.shove = undefined; this.foster = undefined; this.beyond = undefined; this.dreamIdea = undefined; this.prom = undefined; this.died = undefined; this.fade = undefined; this.light = undefined; this.boat = undefined; this.shore = undefined; this.keeper = undefined; this.tends = undefined; this.sawBare = undefined; this.toldDay = undefined; }
  function Town() { this.id = undefined; this.name = undefined; this.x = undefined; this.y = undefined; this.camp = undefined; this.founded = undefined; this.founders = undefined; this.stock = undefined; this.projects = undefined; this.map = undefined; this.animals = undefined; this.cy = undefined; this.cx = undefined; this.nodes = undefined; this.shelved = undefined; this.nextIdea = undefined; this.nextOwn = undefined; this.known = undefined; this.sky = undefined; this.air = undefined; this.herd = undefined; this.toil = undefined; this.spoiled = undefined; this.feast = undefined; this.feasts = undefined; this.nextMore = undefined; this.woods = undefined; this.rule = undefined; this.lawAt = undefined; this.dry = undefined; this.odd = undefined; this.sown = undefined; this.finite = undefined; this.nature = undefined; this.dig = undefined; this.lack = undefined; this.rank = undefined; this.flag = undefined; this.lackAt = undefined; this.bout = undefined; this.told = undefined; this.from = undefined; this.wish = undefined; this.hue = undefined; this.claim = undefined; this.cleared = undefined; this.asked = undefined; this.portent = undefined; this.saw = undefined; this.deal0 = undefined; this.chill = undefined; this.unmarked = undefined; this.stir = undefined; this.seeks = undefined; this.figure = undefined; this.earth = undefined; this.dugAt = undefined; this.figured = undefined; this.hot = undefined; this.reviewAt = undefined; this.spat = undefined; this.miss = undefined; this.omen = undefined; this.realm = undefined; this.belong = undefined; this.awake = undefined; this.saidMore = undefined; this.caseAt = undefined; this.truce = undefined; this.panAt = undefined; this.washed = undefined; this.lastNew = undefined; this.bouts = undefined; this.stray = undefined; this.bolts = undefined; this.aid = undefined; this.sideAt = undefined; this.reserve = undefined; this.chest = undefined; this.buys = undefined; this.opened = undefined; this.dark = undefined; this.darkAt = undefined; this.looked = undefined; this.wayOut = undefined; this.lost = undefined; this.heard = undefined; this.apart = undefined; this.theftAt = undefined; this.early = undefined; this.houseAt = undefined; this.queue = undefined; this.led = undefined; this.watch = undefined; this.kept = undefined; this.turns = undefined; this.sells = undefined; this.rafts = undefined; this.crossed = undefined; this.tactic = undefined; this.hearth = undefined; this.tend = undefined; }
  function World() { this.v = undefined; this.seed = undefined; this.voice = undefined; this.rng = 0.1; this.tick = undefined; this.next = undefined; this.sky = undefined; this.builds = undefined; this.people = undefined; this.gone = undefined; this.known = undefined; this.custom = undefined; this.pool = undefined; this.asks = undefined; this.trials = undefined; this.log = undefined; this.talks = undefined; this.thoughts = undefined; this.faiths = undefined; this.rite = undefined; this.towns = undefined; this.ships = undefined; this.lands = undefined; this.trips = undefined; this.ties = undefined; this.wars = undefined; this.trod = undefined; this.found = undefined; this.shelved = undefined; this.worn = undefined; this.seasons = undefined; this.nextAsk = undefined; this.met = undefined; this.said = undefined; this.snowed = undefined; this.tookDown = undefined; this.sides = undefined; this.meets = undefined; this.feuds = undefined; this.grudges = undefined; this.frays = undefined; this.idols = undefined; this.causes = undefined; this.works = undefined; this.woes = undefined; this.woe = undefined; this.peaks = undefined; this.cal = undefined; this.flow = undefined; this.map = undefined; this.nodes = undefined; this.animals = undefined; this.stock = undefined; this.projects = undefined; this.firsts = undefined; this.skies = undefined; this.passes = undefined; this.pace = undefined; this.ahead = undefined; this.sky2 = undefined; this.mines = undefined; this.galleries = undefined; this.geared = undefined; this.feudsOver = undefined; this.cases = undefined; this.realms = undefined; this.blocs = undefined; this.deals = undefined; this.trades = undefined; this.more = undefined; this.beasts = undefined; this.herds = undefined; this.sites = undefined; this.eraWas = undefined; this.wornBy = undefined; this.woeSeen = undefined; this.woeRng = undefined; this.lastGuest = undefined; this.founding = undefined; this.sown = undefined; this.rites = undefined; this.goals = undefined; this.moralSince = undefined; this.farthest = undefined; this.nosite = undefined; this.verdicts = undefined; this.saidLast = undefined; this.gearWays = undefined; this.faithAt = undefined; this.goalAt = undefined; this.woeAt = undefined; this.natureTold = undefined; this.swarmed = undefined; this.moralAt = undefined; this.woeGreat = undefined; this.blocNext = undefined; this.dealt = undefined; this.realmNext = undefined; this.line = undefined; this.nightly = undefined; this.league = undefined; this.tableNext = undefined; this.warEnd = undefined; this.named = undefined; this.focus = undefined; this.battles = undefined; }
  var MOLD = { person: Person, town: Town, world: World }, k; for (k in MOLD) MOLD[k].prototype = Object.prototype;
  var BROKEN = ['x', 'y', 'px', 'py', 'health', 'bc'];                         // these are broken numbers, and the engine likes to know that from the start
  return function (kind, q) { var o = new MOLD[kind](), k; if (kind === 'person') for (k = 0; k < BROKEN.length; k++) if (q[BROKEN[k]] === undefined) o[BROKEN[k]] = undefined; for (k in q) o[k] = q[k]; return o; };
})();

/* ---- events: the simulation tells, the display and panels listen ---- */
G._ears = {};
G.on = function (type, fn) { (G._ears[type] = G._ears[type] || []).push(fn); };
G.emit = function (type, data) {
  var l = G._ears[type], i;
  if (l) for (i = 0; i < l.length; i++) try { l[i](data); } catch (e) { G.fault(e, 'whoever listens to ' + type); }          // a card that cannot be drawn is no reason to stop a wedding: js/05-faults.js
};
/* A little visual effect in the world: heart, spark, note, puff, leaf, splash, new, tear, star. */
G.fx = function (type, x, y, extra) { var t = G.hereTown && G.hereTown(); if (t && G.focus !== undefined && t.id !== G.focus) return; G.emit('fx', { type: type, x: x, y: y, extra: extra }); };
