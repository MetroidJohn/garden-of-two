/* Garden of Two — shared foundations: constants, the calendar, seeded randomness, events.
   Every file hangs its functions on the one global object, G. Plain scripts, no build step,
   so the same files run in the page and in Node tests. */
var G = globalThis.G || (globalThis.G = {});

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
G.BUILD = 'December 27, 2026'; G.UPDATE = 9;                           // shown in the menu: the day, and which update it is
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
G.id = function () { return G.S.next++; };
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

/* ---- events: the simulation tells, the display and panels listen ---- */
G._ears = {};
G.on = function (type, fn) { (G._ears[type] = G._ears[type] || []).push(fn); };
G.emit = function (type, data) {
  var l = G._ears[type], i;
  if (l) for (i = 0; i < l.length; i++) l[i](data);
};
/* A little visual effect in the world: heart, spark, note, puff, leaf, splash, new, tear, star. */
G.fx = function (type, x, y, extra) { var t = G.hereTown && G.hereTown(); if (t && G.focus !== undefined && t.id !== G.focus) return; G.emit('fx', { type: type, x: x, y: y, extra: extra }); };
