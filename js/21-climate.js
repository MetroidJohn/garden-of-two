/* Garden of Two — climate, weather, and the line around the middle of the planet.

   Where a town lies decides its year. In the band of the garden the four seasons are the quarters of the calendar, as they always were. South of the line they come
   half a year apart. Toward the poles winter takes more and more of the year, toward the line less and less, and around it there is none, only a wet and a dry half.
   The day a year begins is the same for everybody.

   The weather is one great pattern that travels around the planet from west to east. It is worked out from the world's seed for any place and any moment, so nothing of
   it has to be remembered: what one town has today, its neighbor in the east may have tomorrow. What a place makes of it, rain or snow or a storm, is up to its climate.

   G.date().season, G.today() and G.S.sky always answer for the town one is in (js/40-mind.js, G.enterTown calls G.airHere). For any other town: G.seasonOf(t),
   t.sky, G.warmth(t). For any place on the planet: G._.climateAt(x, y), G.skyAt(x, y).
   What a town remembers: t.sky {kind, until}, t.air {at, damp: 0..100 how wet the ground is, snow: 0..1 how deep it lies, white, slow: how well one walks in it}.
   A journey remembers t.over, the sky it is under. */
(function () {
  'use strict';
  var C = G.C, P = G.P, TAU = Math.PI * 2, DEG = 180 / Math.PI, LINE = P.TOP + P.H / 2;       // LINE: the row of the planet where the sun can stand overhead
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function between(list, k) {                                                 // reads a value off a list of [k, value] pairs; values are numbers or rows of numbers
    var i = 1, a, b; while (i < list.length - 1 && k > list[i][0]) i++;
    a = list[i - 1]; b = list[i]; k = G.clamp((k - a[0]) / (b[0] - a[0]), 0, 1);
    return typeof a[1] === 'number' ? a[1] + (b[1] - a[1]) * k : a[1].map(function (v, n) { return v + (b[1][n] - v) * k; });
  }

  /* ================================================================ what kind of place it is */
  /* How hard the winter is, by degrees from the line: none, the garden's, and the kind that has to be survived. */
  var HARD = [[24, 0], [37.9, 0.5], [58, 1]];
  /* How warm it is by day in the middle of spring, summer, autumn and winter, by how hard the winter is. js/40-mind.js counts in these numbers. */
  var DAYS = [[0, [86, 102, 82, 64]], [0.4, [77, 98, 67, 45]], [0.5, [74, 97, 62, 32]], [1, [58, 84, 46, 8]]];
  /* How the sky spends its time, season by season. wet: rain or snow; storm: how much of that is a storm; gale: how much of the snow is a blizzard; gray, wind: shares of the
     time; heat: of the days; fog: of the mornings. At the line there are only two: the rains, and the wait for them. */
  var MIX = {
    wet: [[0.15, [0.11, 0.035, 0.11, 0.19]], [0.5, [0.135, 0.08, 0.145, 0.17]], [0.75, [0.16, 0.14, 0.19, 0.2]], [1, [0.16, 0.15, 0.19, 0.2]]],
    storm: [[0.15, [0.15, 0.6, 0.3, 0.12]], [0.5, [0.16, 0.46, 0.12, 0]], [0.75, [0.1, 0.32, 0.08, 0]], [1, [0.02, 0.1, 0.02, 0]]],
    gray: [[0.15, [0.13, 0.08, 0.13, 0.17]], [0.5, [0.15, 0.2, 0.15, 0.125]], [0.75, [0.17, 0.2, 0.19, 0.15]], [1, [0.18, 0.22, 0.2, 0.15]]],
    wind: [[0.15, [0.04, 0.03, 0.05, 0.06]], [0.5, [0.035, 0.015, 0.06, 0.04]], [0.75, [0.05, 0.03, 0.08, 0.07]], [1, [0.07, 0.05, 0.1, 0.09]]],
    heat: [[0.15, [0.08, 0.42, 0.06, 0]], [0.5, [0, 0.16, 0, 0]], [0.75, [0, 0.05, 0, 0]], [1, [0, 0, 0, 0]]],
    fog: [[0.15, [0.08, 0.02, 0.1, 0.22]], [0.5, [0.14, 0.04, 0.2, 0.12]], [0.75, [0.18, 0.1, 0.28, 0.18]], [1, [0.2, 0.16, 0.26, 0.16]]],
    gale: [[0.15, 0], [0.5, 0.07], [0.75, 0.14], [1, 0.26]]
  };
  var RAINS = { wet: 0.36, storm: 0.18, gray: 0.22, wind: 0.02, heat: 0.06, fog: 0.3, gale: 0 }, WAIT = { wet: 0.04, storm: 0.3, gray: 0.12, wind: 0.07, heat: 0.5, fog: 0.03, gale: 0 };

  /* The climate of a place. near: what lies around it, or null where that does not matter. */
  function climate(y, near) {
    var lat = P.lat(y) * DEG, a = Math.abs(lat), w = a < 24 ? 0 : between(HARD, a), c, long, high, k;
    c = { zone: a < 24 ? 'equator' : a < 35 ? 'warm' : a <= 41 ? 'mild' : a < 53 ? 'cool' : 'cold', south: lat < 0, lat: Math.round(lat * 10) / 10, winter: Math.round(w * 100) / 100, plain: false, ends: null, near: near || { sea: 0, hills: 0, green: 0, dry: 0 } };
    if (c.zone === 'mild') { w = 0.5; c.plain = !c.south; } else if (w) {       // where the seasons begin, as parts of a year that starts with spring in the garden's band
      long = w * 0.5; high = w < 0.5 ? 0.25 + (0.5 - w) * 0.7 : 0.25 - (w - 0.5) * 0.25;
      c.ends = [0.375 - high / 2, 0.375 + high / 2, 0.875 - long / 2, 0.875 + long / 2];
    }
    c.w = w; c.days = between(DAYS, w); c.mix = {}; for (k in MIX) c.mix[k] = between(MIX[k], w);
    c.words = words(c); return c;
  }
  /* What the land around a town does to its weather. The garden is the measure of everything, so there it does nothing. */
  function around(x, y) {
    var n = { sea: 0, hills: 0, green: 0, dry: 0 }, i, r, k, u, v;
    for (i = 0; i < 24; i++) {
      r = [22, 40, 62][i % 3]; u = x + Math.cos(i / 24 * TAU) * r; v = y + Math.sin(i / 24 * TAU) * r; if (P.sea(u, v)) { n.sea++; continue; }
      k = G.landAt(u, v, 8); if (k === 7 || k === 4) n.hills++; else if (k === 2 || k === 12) n.green++; else if (k === 11 || k === 3) n.dry++;
    }
    n.sea = Math.min(1, n.sea / 10); n.hills = Math.min(1, n.hills / 8); n.green /= 24; n.dry /= 24; return n;
  }
  var places = {}, cells = {}, placesOf = null;
  function fresh() { if (placesOf !== G.S) { placesOf = G.S; places = {}; cells = {}; } }
  G.climateOf = function (t) {
    var y, c; t = t || (G.S && G.S.towns[0]); fresh(); c = t && places[t.id]; if (c) return c;
    if (!t || !t.camp) return climate(40, null);
    y = (t.cy || 0) * P.CH + t.camp.y; c = climate(y, t === G.S.towns[0] ? null : around(P.wrap((t.cx || 0) * P.CW + t.camp.x), y));
    return (places[t.id] = c);
  };
  /* Of any place on the planet, near enough for a journey or a glance. */
  G._.climateAt = function (x, y) {
    var a = Math.floor(P.wrap(x) / 160), b = Math.floor(y / 40), key = a + ',' + b, k; fresh(); if (cells[key]) return cells[key];
    k = G.landAt(a * 160 + 80, b * 40 + 20, 24); return (cells[key] = climate(b * 40 + 20, { sea: k === 6 || k === 5 ? 1 : 0, hills: k === 7 || k === 4 ? 1 : 0, green: k === 2 || k === 12 ? 0.6 : 0, dry: k === 11 || k === 3 ? 0.7 : 0 }));
  };
  function words(c) {
    var n = c.near, by = c.zone === 'equator' ? (n.dry > 0.35 ? 'No winter, and hardly any shade. Half the year they wait for rain, and the other half they talk about it.' : 'No winter at all. For half the year it rains, and for the other half they wait for it.')
      : c.zone === 'warm' ? 'Long summers, and a winter that does not really mean it.' : c.zone === 'mild' ? 'Four seasons, each about as long as the others.'
      : c.zone === 'cool' ? 'Short summers, and a winter that takes its time.' : 'Winter for half of the year, and a summer one should not sleep through.';
    if (n.sea >= 0.5) by += ' The sea sends fog and wind.'; else if (n.hills >= 0.5) by += ' The mountains keep the clouds.';
    return by;
  }
  /* For the card of a town: what the year is like there, and how far it is to the line. */
  G.climateWords = function (t) {
    var c = G.climateOf(t), days = Math.round(Math.abs((t.cy || 0) * P.CH + t.camp.y - LINE) / P.STEP), l = G.S.line;
    return c.words + ' ' + (days < 1 ? 'The equator runs right through here' : (days === 1 ? 'One day' : days + ' days') + ' on foot ' + (c.south ? 'south' : 'north') + ' of the equator') + (l ? ', which they call ' + l.name + '.' : '.') + (c.south && c.zone !== 'equator' ? ' When it is summer in the garden, it is winter here.' : '');
  };

  /* ================================================================ the year there */
  function dayOf(tick) { var c = G.calDay(Math.floor((tick === undefined ? G.S.tick : tick) / C.DAY)) + 1e-6; return c - Math.floor(c / C.YEAR) * C.YEAR; }      // days into the year
  function own(c, k) { var u = k / C.YEAR + (c.south ? 0.5 : 0); return u >= 1 ? u - 1 : u; }                                                            // the same as a part of that place's own year
  function quarter(c, k) { return Math.min(3, Math.floor(own(c, k) * 4)); }
  /* 0 spring, 1 summer, 2 autumn, 3 winter. Around the line it is always summer, but for the weeks when the first rain makes everything flower. */
  function seasonIn(c, k) {
    var u, e = c.ends;
    if (c.plain) return Math.min(3, Math.floor(k * 4 / C.YEAR));
    if (c.zone === 'equator') return quarter(c, k) === 1 ? 0 : 1;
    if (!e) return quarter(c, k);
    u = own(c, k); if (u >= e[2] ? u < e[3] : u + 1 < e[3]) return 3;
    return u >= e[2] || u < e[0] ? 0 : u < e[1] ? 1 : 2;
  }
  function wetIn(c, k) { var q; if (c.zone !== 'equator') return false; q = quarter(c, k); return q === 1 || q === 2; }      // the rain follows the sun, and the sun is on their side of the line then
  /* How warm the days are at this time of the year, before the hour and the weather have their say. */
  function warmIn(c, k) {
    var u, e = c.ends, m, i;
    if (c.zone === 'equator') return wetIn(c, k) ? 94 : 103;
    if (!e) return c.days[seasonIn(c, k)];                                    // the garden's seasons are four flat steps, as they always were
    u = own(c, k); m = [(e[0] + e[3] - 1) / 2, 0.375, (e[1] + e[2]) / 2, 0.875]; if (u < m[0]) u += 1; m.push(m[0] + 1);
    for (i = 0; i < 3 && u >= m[i + 1]; i++); u = (u - m[i]) / (m[i + 1] - m[i]); return c.days[i] + (c.days[(i + 1) % 4] - c.days[i]) * u * u * (3 - 2 * u);
  }
  var now = null, mine = null;                                               // the climate of the town one is in, and the sky that G.S.sky was last pointed to
  G.airHere = function (t) { everywhere(); now = G.climateOf(t); mine = G.S.sky = skyOf(t); };
  /* Whoever puts a new sky into G.S.sky means it for the whole planet, as in the days when there was only one: js/39-sky.js clears it when there is something to see up there. */
  function everywhere() {
    var S = G.S, s = S.sky, here = G.hereTown && G.hereTown(); if (!mine || !s || s === mine || !LEAST[s.kind]) return;
    mine = s; S.towns.forEach(function (t) { t.sky = t === here ? s : { kind: s.kind, until: s.until }; });
  }
  G.seasonAt = function (k) { return now ? seasonIn(now, k) : Math.min(3, Math.floor(k * 4 / C.YEAR)); };
  G.seasonOf = function (t, tick) { return seasonIn(G.climateOf(t), dayOf(tick)); };
  /* Which quarter of its own year a place is in, with or without a winter. Feasts and rites that belong to a season are kept by this one. */
  G.quarterOf = function (t, tick) { var c = G.climateOf(t); return c.zone === 'equator' ? quarter(c, dayOf(tick)) : seasonIn(c, dayOf(tick)); };
  G.wetNow = function (t, tick) { return wetIn(G.climateOf(t), dayOf(tick)); };
  G.yearQuarter = function (tick) { return Math.min(3, Math.floor(dayOf(tick) * 4 / C.YEAR)); };                     // the season of the calendar, for the planet as a whole
  G.seasonWord = function (t, tick) { t = t || G.hereTown() || G.S.towns[0]; return G.climateOf(t).zone === 'equator' ? (G.wetNow(t, tick) ? 'Wet months' : 'Dry months') : C.SEASONS[G.seasonOf(t, tick)]; };
  /* js/00-core.js asks this whenever somebody wants to know what turned last night. d.newSeason and d.lastOfSeason are those of the town one is in. */
  G.turnsHere = function (d, next) {
    var c = now, a, b; if (d.all === undefined) d.all = d.newSeason;
    if (!c || c.plain) { d.newSeason = d.all; return; }
    if (c.day !== d.day || c.next !== next || c.of !== d) { a = d.at - d.passed; b = d.at; c.of = d; c.day = d.day; c.next = next; c.turned = turn(c, a, b); c.ending = turn(c, b, next); }
    d.newSeason = c.turned; d.lastOfSeason = c.ending;
  };
  function inYear(c) { c += 1e-6; return c - Math.floor(c / C.YEAR) * C.YEAR; }
  function turn(c, a, b) { a = inYear(a); b = inYear(b); return c.zone === 'equator' ? wetIn(c, a) !== wetIn(c, b) : seasonIn(c, a) !== seasonIn(c, b); }
  /* The day on which the harvest is in: the last of autumn, or, where there is none, the last day of rain. */
  G.harvestIn = function () { var d = G.today(); return !!now && d.lastOfSeason && (now.zone === 'equator' ? G.wetNow(G.hereTown()) : G.date().season === 2); };
  /* At the first moment of a day: every town whose own season has turned hears of it. */
  G.seasonsTurn = function (d) {
    var S = G.S, back = G.hereTown();
    S.towns.forEach(function (t, i) {
      G.enterTown(t); if (!G.today().newSeason) return; var s = G.date().season; if (!i) S.seasons[s] = (S.seasons[s] || 0) + 1;
      if (s !== 3 && skyOf(t)) delete t.air.snowed; G.emit('season', { season: s, year: d.year, town: t, word: G.seasonWord(t) }); if (now.zone === 'equator') halfTurned(t);
    });
    G.enterTown(back);
  };

  /* ================================================================ the weather, for any place and any moment */
  var SPEED = 1.1;                                                           // tiles that a front moves in a tick: some 530 in a day
  /* How foul the sky is, in no unit at all: fronts that travel, smaller showers in them, and slow spells of good and bad weeks that stay where they are. */
  function press(x, y, tick) {
    var s = ((G.S ? G.S.seed : 1) & 0xffff) * 31 + 700, r = P.W / TAU, d = tick / C.DAY, a = P.lon(x + 0.45 * y - SPEED * tick), u = Math.cos(a) * r, v = Math.sin(a) * r;
    return P.soft(u / 480 + 50, v / 480 + 50, y / 640 + d / 4, s) + 0.45 * P.soft(u / 210 + 90, v / 210 + 90, y / 300 + d / 2 + 40, s + 1) + 0.5 * spell(x, y, tick);
  }
  /* The slow part of it, 0..1: a wet week, a dry month; and when time flies, a dry year. */
  function spell(x, y, tick) { var r = P.W / TAU / 3000, b = P.lon(x); return P.soft(Math.cos(b) * r + 20, Math.sin(b) * r + 20, y / 3000 + tick / C.DAY / 5 + 80, ((G.S ? G.S.seed : 1) & 0xffff) * 31 + 702); }
  /* What share of all weather is better than this, 0..1. Learned from a few hundred places and days of this very world, so that a climate can simply say how often it wants rain. */
  var ranks = null, ranksOf = -1;
  function rank(p) {
    var i, a, b, m; if (!ranks || ranksOf !== G.S.seed) { ranks = []; ranksOf = G.S.seed; for (i = 0; i < 1600; i++) ranks.push(press(G.hash(i, 1, 5) * P.W, P.TOP + (0.1 + 0.8 * G.hash(i, 2, 5)) * P.H, G.hash(i, 3, 5) * 400000)); ranks.sort(function (q, r) { return q - r; }); }
    for (a = 0, b = ranks.length; a < b; ) { m = (a + b) >> 1; if (ranks[m] < p) a = m + 1; else b = m; }
    return a / ranks.length;
  }
  function mixOf(c, k) {
    var s, q, out = {}, m, n = c.near; if (c.now === k) return c.mixed;
    if (c.zone === 'equator') { m = wetIn(c, k) ? RAINS : WAIT; for (q in m) out[q] = m[q]; } else { s = seasonIn(c, k); for (q in c.mix) out[q] = typeof c.mix[q] === 'number' ? c.mix[q] : c.mix[q][s]; }
    out.wet *= (1 + 0.15 * n.sea + 0.18 * n.hills + 0.25 * n.green) * (1 - 0.6 * n.dry); out.storm *= 1 + 0.2 * n.hills; out.fog *= (1 + 0.7 * n.sea) * (1 - 0.8 * n.dry); out.wind *= 1 + 0.5 * n.sea; out.heat *= (1 - 0.4 * n.sea) * (1 + 0.5 * n.dry);
    c.now = k; c.mixed = out; return out;
  }
  /* The sky over a place: a kind. x, y on the planet, key: a number of its own, so that not every town has its fog on the same morning. */
  function kindAt(c, x, y, tick, key) {
    var k = dayOf(tick), m = mixOf(c, k), day = Math.floor(tick / C.DAY), t = tick - day * C.DAY, seed = G.S.seed & 0xffff, hot = c.zone === 'equator' ? (wetIn(c, k) ? 0.3 : 0.14) : seasonIn(c, k) === 1 ? 0.08 : 0.02;
    var r = 1 - rank(press(x, y, tick) + hot * Math.cos((t - 300) / C.DAY * TAU)), f;      // r: how many skies are worse. Clouds pile up in the afternoon, and near the line they do it by the clock
    if (r < m.wet) {
      f = warmIn(c, k); f = G.clamp((48 - f) / 10, 0, 1);                      // how likely it is to come down white
      if (f > 0 && (f >= 1 || G.hash(Math.floor(tick / 240), key, seed) < f)) return r < m.wet * m.gale ? 'blizzard' : 'snow';
      return r < m.wet * m.storm ? 'storm' : 'rain';
    }
    if (t < 92 + 60 * G.hash(day, key, seed + 1) && r > m.wet * 1.3 && G.hash(day, key, seed + 2) < m.fog) return 'fog';
    if (r < m.wet + m.gray) return 'cloud';
    if (t > 94 && t < C.DUSK + 4 && G.hash(Math.floor(day / 2), Math.round(y / 300), seed + 3) < m.heat) return 'heat';
    if (rank(press(x + 4000, y - 900, tick)) < m.wind * 1.25) return 'wind';
    return 'clear';
  }
  G.skyAt = function (x, y, tick) { tick = Math.floor((tick === undefined ? G.S.tick : tick) / 40) * 40; return kindAt(G._.climateAt(x, y), P.wrap(x), y, tick, Math.floor(P.wrap(x) / 300) * 97 + Math.floor(y / 300)); };
  function placeOf(t) { return { x: P.wrap((t.cx || 0) * P.CW + t.camp.x), y: (t.cy || 0) * P.CH + t.camp.y }; }
  function townKind(t, tick) { var q = placeOf(t); return kindAt(G.climateOf(t), q.x, q.y, tick, t.id); }
  /* How many ticks until it rains or snows in a town, or -1 if it will not within so many. Old knees know this. */
  G._.wetIn = function (t, most) { for (var n = 40; n <= most; n += 40) if (/^(rain|storm|snow|blizzard)$/.test(townKind(t, G.S.tick + n))) return n; return -1; };

  /* ================================================================ the sky over a town, as it goes on */
  /* No kind of weather is over before one has noticed it, in ticks. */
  var LEAST = { clear: 30, cloud: 30, rain: 60, storm: 110, snow: 70, blizzard: 160, fog: 40, heat: 60, wind: 60 };
  /* What a day of it does to the ground, of 100, and how well one walks in it. */
  var SOAK = { clear: -6, cloud: -2, rain: 48, storm: 66, snow: 15, blizzard: 22, fog: 3, heat: -19, wind: -10 }, PACE = { rain: 0.97, storm: 0.88, blizzard: 0.72, fog: 0.94, heat: 0.95, wind: 0.98 };
  function skyOf(t) {
    if (!t.sky) t.sky = t === G.S.towns[0] && G.S.sky ? G.S.sky : { kind: 'clear', until: G.S.tick + 40 };
    if (!t.air) t.air = { at: G.S.tick, k: t.sky.kind, damp: 50, snow: 0, white: false, slow: 1 };
    return t.sky;
  }
  G.skies = function () {
    var S = G.S, i, t, s, was, k; everywhere();
    for (i = 0; i < S.towns.length; i++) {
      t = S.towns[i]; if (!G.owns(t)) continue; s = skyOf(t);
      if (S.tick >= s.until) {
        soak(t); k = townKind(t, S.tick);
        if (k === s.kind) s.until = S.tick + 20; else t.sky = { kind: k, until: S.tick + LEAST[k] };
      }
      if (t.sky.kind !== t.air.k) { was = t.air.k; soak(t); t.air.k = t.sky.kind; turned(t, was); }       // whoever changed it: js/22-disasters.js may, too
    }
    t = G.hereTown(); if (t && t.sky) mine = S.sky = t.sky;
  };
  /* Somebody else decides about the weather for a while. */
  G._.setSky = function (t, kind, ticks) { if (!LEAST[kind]) return; t.sky = { kind: kind, until: G.S.tick + Math.round(ticks) }; if (t === G.hereTown()) mine = G.S.sky = t.sky; };
  function cents(v) { return Math.round(v * 1000) / 1000; }                   // no more than a saved world keeps
  function soak(t) {
    var a = t.air, c = G.climateOf(t), days = (G.S.tick - a.at) / C.DAY, k = a.k, warm, wet; if (!(days > 0)) return; a.at = G.S.tick;
    warm = warmIn(c, dayOf()); wet = SOAK[k] || 0;                            // the colder it is, the longer everything takes to dry
    a.damp = cents(G.clamp(a.damp + wet * (wet < 0 ? G.clamp(warm / 74, 0.15, 1.4) : 1) * days + (50 - a.damp) * 0.07 * days, 0, 100)); if (G.darkness() > 0.5) warm -= 14;
    a.snow = cents(G.clamp(a.snow + (k === 'snow' ? 1.9 : k === 'blizzard' ? 2.6 : 0) * days - Math.max(0, warm - 22) / 34 * days * (k === 'rain' ? 1.6 : 1), 0, 1));
    settle(t);
  }
  function settle(t) { var a = t.air; a.white = a.white ? a.snow > 0.08 : a.snow > 0.3; a.slow = cents((PACE[t.sky.kind] || 1) * (1 - (G.onIce && G.onIce(t) ? -0.06 : 0.1) * a.snow)); }
  /* The pages of the calendar that were turned at once are long enough for puddles to dry and for snow to go, or for a drought, if it is that kind of year. */
  function overnight(t) {
    var a = t.air, d = G.today().passed, warm = warmIn(G.climateOf(t), dayOf()), q; if (d < 2) return; q = placeOf(t);
    a.damp = cents(G.clamp(a.damp + (50 + (spell(q.x, q.y, G.S.tick) - 0.5) * 165 - a.damp) * (1 - Math.exp(-d / 30)), 0, 100)); a.snow = cents(warm > 44 ? 0 : Math.min(1, a.snow * 0.5 + (warm < 30 ? 0.3 : 0))); a.at = G.S.tick; settle(t);
  }

  /* ================================================================ what it does to them */
  /* How warm it is outside in a town, 0..100. */
  G.warmth = function (t) { t = t || G.hereTown(); skyOf(t); return G.clamp(outside(G.climateOf(t), t.sky.kind), 0, 100); };
  var CHILL = { rain: 10, snow: 8, storm: 13, blizzard: 24, fog: 5, wind: 7, heat: -9 };
  function outside(c, kind) { var k = dayOf(); return warmIn(c, k) - G.darkness() * (c.zone === 'equator' || seasonIn(c, k) === 1 ? 14 : 34) - (CHILL[kind] || 0); }
  /* Called from G.feel, eight times slower than the clock: how warm the air is around somebody, before clothes and fire. b: the house they are in, w: what they wear. */
  G.airOn = function (p, b, w) {
    var k = G.S.sky.kind, warm = outside(now, k), rough = k === 'storm' || k === 'blizzard' || k === 'wind' || k === 'fog';
    if (rough) warm += CHILL[k] * (b ? 0.8 : w && w.warm ? 0.3 : 0);         // walls keep most of it out, and a cape some
    if (k === 'heat' && !b) p.need.water = Math.max(0, p.need.water - 0.32);
    return warm;
  };
  /* What grows: [out in the open, close to the houses, in the water]. In the garden's band the old numbers, a little more after rain and a little less in the dust. */
  G.growing = function () {
    var s = G.date().season, c = now, w = c.w, a = G.hereTown().air, wet = 0.9 + 0.2 * (a ? a.damp : 50) / 100, open, dead;
    if (c.zone === 'equator') { open = (G.wetNow(G.hereTown()) ? 1.25 : 0.95) * wet; return [open, open, a && a.dry ? 0.7 : 1]; }
    dead = w < 0.5 ? 0.25 + (0.5 - w) * 1.1 : 0.25 - (w - 0.5) * 0.2; open = [1, 1.2, 1, dead][s] * (s < 3 ? wet : 1);
    return [open, s === 3 ? 0.7 : open, (s === 3 ? 0.6 : open) * (a && a.dry ? 0.7 : 1)];
  };
  /* How much one gets at the spring: in a long dry spell not quite enough, unless there is a well. */
  G.spring = function () { var a = G.hereTown().air; return a && a.dry && !G.built('well').length && !G.S.known.plumbing ? 78 : 100; };
  /* How a field gets on: with the ground too dry or just right, and in the cold more slowly. */
  G.fieldAir = function () { var a = G.hereTown().air, warm = warmIn(now, dayOf()); return (0.82 + 0.36 * (a ? a.damp : 50) / 100) * (now.zone === 'mild' || warm > 40 ? 1 : 0.7); };
  /* How fast food goes bad. */
  G.keeps = function () { var s = G.date().season; return now.zone === 'equator' ? 1.2 : s === 3 ? 0.5 : s === 1 ? 1 + (0.5 - Math.min(0.5, now.w)) * 0.4 : 1; };
  /* How many days of food a town likes to have put by. */
  G.larder = function () {
    var s = G.date().season, w = now.w; if (now.zone === 'equator') return G.quarterOf(G.hereTown()) === 2 ? 3 : 2.4;
    return [2.2, 2.4, 4.5, 3][s] + (w > 0.5 ? (w - 0.5) * 2 * [1, 2, 2.5, 1.5][s] : (w - 0.5) * 2 * [0, 0, 1.6, 0.7][s]);
  };
  /* How much warm clothes are worth here. Nobody is proud of a wool cloak at the line. */
  G.coat = function () { return !now || now.zone === 'mild' ? 1 : now.zone === 'equator' ? 0.25 : 0.6 + 0.8 * now.w; };
  /* How the time of the year sits in their chests. */
  G.unhealthy = function (s) { var w = now.w; return now.zone === 'equator' ? (G.wetNow(G.hereTown()) ? 1.5 : 0.8) : [1, 0.6, 0.98 + 0.84 * w, 1.65 + 2.7 * w][s]; };
  G.wintry = function (p) { var t = G.townOf(p), c = G.climateOf(t); return G.seasonOf(t) === 3 ? 0.5 + c.w : 0; };        // 1 in the garden's winter
  /* Nobody marches in the snow, and a balloon does not go up in just any weather. */
  G.noMarch = function (a, b) { return G.seasonOf(a) === 3 && G.climateOf(a).w > 0.2 || G.seasonOf(b) === 3 && G.climateOf(b).w > 0.2; };
  var ROUGH = { balloon: /^(cloud|rain|storm|snow|blizzard|fog|wind)$/, airplane: /^(storm|blizzard|fog)$/, sailboat: /^(storm|blizzard|fog)$/, canoe: /^(storm|blizzard|wind)$/, rocket: /^(storm|blizzard|wind)$/, car: /^(storm|blizzard)$/ };
  G.staysIn = function (b) { var t = G.town(b.town); return !!ROUGH[b.k] && ROUGH[b.k].test(skyOf(t).kind); };

  /* How far one gets on a journey, by the sky over that very place: fog makes people walk with their hands, and wind is what a sail is for. */
  var ROAD = { rain: 0.9, storm: 0.5, snow: 0.75, blizzard: 0.2, fog: 0.6, heat: 0.85, wind: 0.95 }, SAIL = { wind: 1.3, storm: 0.75, fog: 0.55, snow: 0.9, blizzard: 0.5, heat: 0.8 }, STEAM = { storm: 0.85, fog: 0.7, blizzard: 0.6 }, AIR = { wind: 0.9, storm: 0.6, fog: 0.8, blizzard: 0.6 };
  G.wayAir = function (t) {
    if (!t.over || (G.S.tick + t.id) % 40 === 0) t.over = G.skyAt(t.x, t.y); if ((G.S.tick + t.id) % 30 === 0) onTheWay(t);
    return ((t.sea ? (t.k === 'airplane' ? AIR : t.k === 'ship' && G.S.known.steam_engine && !t.sails ? STEAM : SAIL) : ROAD)[t.over]) || 1;
  };

  /* ================================================================ what they do about it */
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); if (back) G.enterTown(back); return r; }
  function covered(b) { var it = b && b.k !== 'site' && !b.doomed && G.item(b.k); return !!it && !!it.beds && b.k !== 'leaf_bed'; }
  function roof(p) {
    var b = p.home && G.byId(G.S.builds, p.home), t = G.hereTown(), best = null, bd = 60; if (covered(b)) return b;
    G.S.builds.forEach(function (q) { var d; if (q.town !== t.id || !covered(q)) return; d = G.dist(p.x, p.y, q.x + q.w / 2, q.y + q.h / 2); if (d < bd) { bd = d; best = q; } }); return best;
  }
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more); }
  function openSpot(x, y, r) { for (var i = 0, a, b; i < 14; i++) { a = Math.floor(x + G.range(-r, r + 1)); b = Math.floor(y + G.range(-r, r + 1)); if (G.canStand(a, b)) return { x: a, y: b }; } return null; }
  /* js/40-mind.js asks this before anything else when somebody decides what to do next. Most of the time there is nothing to say. */
  G.weatherAct = function (p) {
    var t = G.hereTown(), k = t.sky.kind, a = G.age(p), n = p.need, d = G.date().t, b, s, tree;
    if (k === 'storm' || k === 'blizzard') {
      if (n.water < 22 || n.food < 22) return null;                            // hunger is worse than thunder
      b = roof(p); if (b) return act('shelter', k === 'storm' ? G.pick(['Waiting out the storm', 'Inside, listening to it', 'Watching the storm from the door']) : G.pick(['Snowed in', 'Inside, until it stops snowing sideways', 'Keeping the fire and each other going']), [['go', b.x, b.y, b.w, b.h, 1], ['do', 'enter', b.id], ['weather', k], ['do', 'leave']]);
      if (k === 'blizzard') { b = G.built('campfire').filter(function (q) { return q.state === 0; })[0]; if (b && (s = openSpot(b.x, b.y, 2))) return act('shelter', 'Sitting very close together', [['go', s.x, s.y, 1, 1, 0], ['weather', k]]); return null; }
      tree = G.nearestNode('leaf', p.x, p.y, {}); return tree && G.dist(p.x, p.y, tree.x, tree.y) < 30 ? act('shelter', 'Under a tree, and getting wet anyway', [['go', tree.x, tree.y, 1, 1, 1], ['weather', k]]) : null;
    }
    if (d > C.DUSK || d < 40 || p.sick || p.carry) return null;
    if (k === 'heat' && d > 118 && d < 226 && a >= 5 && n.water > 40 && n.food > 40 && G.chance(0.3)) {        // too hot for excuses
      tree = G.nearestNode('leaf', p.x, p.y, {}); if (tree && G.dist(p.x, p.y, tree.x, tree.y) < 26) return act('shade', G.pick(['In the shade, doing nothing at all', 'Lying in the shade', 'Waiting for the evening']), [['go', tree.x, tree.y, 1, 1, 1], ['pose', 'sit', 50], ['do', 'enjoyed', 9]]);
    }
    if (a < 13 && a >= 3 && n.food > 35 && n.water > 35) {                      // children have their own opinion of bad weather
      s = t.air.snow > 0.3 ? ['Building a snowman', 'Throwing snow at somebody', 'Lying in the snow to leave a shape'] : k === 'rain' ? ['Jumping in puddles', 'Catching rain with an open mouth'] : k === 'wind' ? ['Running after leaves', 'Leaning on the wind'] : null;
      if (s && G.chance(0.34) && (b = openSpot(t.camp.x, t.camp.y, 7)) && (d = openSpot(b.x, b.y, 3))) return act('play', G.pick(s), [['go', b.x, b.y, 1, 1, 0], ['pose', 'dance', 26], ['go', d.x, d.y, 1, 1, 0], ['pose', 'dance', 26], ['do', 'enjoyed', 30]]);
    }
    return null;
  };
  /* One tick of sitting it out. Whoever is under the same roof is company. */
  G.sitOut = function (p, a, s) {
    var t = G.hereTown(), kind = t.sky.kind, near; p.pose = 'sit'; p.tool = null; a.n++;
    if (a.n === 12 && s[1] === 'count') count(p);
    if (a.n % 24 === 0) {
      near = G.folk().some(function (q) { return q !== p && (p.in ? q.in === p.in : !q.in && G.dist(p.x, p.y, q.x, q.y) < 4); });
      if (near) { p.need.company = Math.min(100, p.need.company + 5); p.need.joy = Math.min(100, p.need.joy + 2.5); }
    }
    if (s[2]) return a.n >= s[2] ? 1 : 0;
    if (p.need.food < 16 || p.need.water < 16) return 1; if (kind === 'storm' || kind === 'blizzard') return 0;
    if (a.dry === undefined) a.dry = G.S.tick + (G.S.flow === 1 ? p.id % 13 * 6 : 0);                       // it is over: one looks out of the door, then the next
    return G.S.tick >= a.dry ? 1 : 0;
  };
  var NUMBER = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  function count(p) {                                                        // between the light and the noise
    var n = G.int(2, 6); p.say = { icon: 'ui_storm', text: G.pick(['One. Two. Three. That was closer.', 'One. Two. ' + G.cap(NUMBER[n + 1]) + '. It is going away.', 'I counted to ' + NUMBER[n] + '. Then it came.']), until: G.soon(44), kind: 'say' };
    if (G.noteFeeling) G.noteFeeling(p, 'storm', 'ui_storm', G.pick(['Counted between the light and the noise. ' + G.cap(NUMBER[n]) + '. The time before, it was ' + NUMBER[n - 1] + '.', 'Lay awake in the storm and counted for the others, so that they could sleep.', 'Counted out loud in the storm. Somewhere next door, somebody else was counting, too.']));
  }
  /* The moment the sky changes over a town. */
  function turned(t, was) {
    var k = t.sky.kind; settle(t); G.emit('sky', { town: t, kind: k, was: was, until: t.sky.until });
    inTown(t, function () {
      var folk = G.folk(), night = G.darkness() > 0.7;
      if (k === 'storm' || k === 'blizzard') folk.forEach(function (p) {
        var y = p.act && p.act.type, b;
        if (G.stage(p) === 'baby') { if (!p.in && (b = roof(p))) { G.release(p); p.act = act('shelter', 'Carried inside', [['do', 'enter', b.id], ['weather', k]]); } return; }       // somebody always thinks of the smallest
        if (p.pose === 'sleep' && y === 'sleep') {
          if (k !== 'storm' || G.age(p) < 3 || !G.chance(0.55)) return;          // some people sleep through anything
          p.need.rest = Math.max(20, p.need.rest - 7); G.bother(p, 'rest', 4); p.act = act('sleep', G.pick(['Awake, counting the seconds', 'Awake, listening', 'Awake, and not alone in it']), [['weather', G.chance(0.3) ? 'count' : k, G.int(26, 64)], ['sleep']]); p.pose = 'sit'; return;
        }
        if (y && !p.in && !p.act.busy && /^(gather|make|build|farm|explore|talk|play|swim|flowers|rest|stroll|music|game|idle|hunt|mend|water|plant|wreck|drill|market|stars|fireside|baby|shade|phone|radio)$/.test(y)) { G.release(p); p.pose = 'stand'; }
      });
      else if (/^(rain|storm|snow|blizzard)$/.test(was) && (k === 'clear' || k === 'heat') && !night) folk.forEach(function (p) { p.need.joy = Math.min(100, p.need.joy + 2); });
      if (k === 'snow' || k === 'blizzard') neverSeen(t, folk);
      tellSky(t, k, was, folk, night);
    });
  }

  /* Every morning, for the town being looked after. */
  G.airDaily = function (d) {
    var t = G.hereTown(), c = now, a, folk = G.folk(), mill, n, S = G.S; skyOf(t); a = t.air; overnight(t);
    /* a day of rain is as good as somebody with a bucket, and it does not get tired */
    if (a.rained) { G.built('field').forEach(function (b) { if (b.state === 1 || b.state === 2) b.grow = (b.grow || 0) + 0.3 * G.share() * Math.min(1, a.rained / 90); }); delete a.rained; }
    if (a.blew > 90 && (mill = G.built('windmill').length) && (S.stock.grain || 0) > folk.length * 3) { n = Math.min(3 * mill, 6); G.addStock('grain', -n); G.addStock('flour', n + mill); }       // the mill has been grinding on its own
    delete a.blew;
    /* who has seen snow, and who only knows it from stories */
    folk.forEach(function (p) { if (p.snow === undefined && (c.w < 0.12 ? true : G.age(p) >= 2)) p.snow = c.w < 0.12 ? 0 : 1; });
    drySpell(t, a, c, folk);
  };
  /* js/50-sim.js, every tick: how long it has rained and blown today. */
  G.on('sky', function (e) {
    var a = e.town && e.town.air, S = G.S; if (!a) return;
    if (e.was === 'rain' || e.was === 'storm') a.rained = (a.rained || 0) + Math.min(C.DAY, S.tick - (a.since || S.tick)); if (e.was === 'wind' || e.was === 'storm') a.blew = (a.blew || 0) + Math.min(C.DAY, S.tick - (a.since || S.tick));
    a.since = S.tick;
  });

  /* ================================================================ what is said about it
     The chronicle hears of the weather when it is the first of its kind, and after that only now and then. */
  function pick(list, folk) { return list.filter(function (l) { return typeof l === 'string' || l[1](folk); }).map(function (l) { return typeof l === 'string' ? l : l[0]; }); }
  function many(n) { return function (folk) { return folk.length >= n; }; }
  function fill(line, w) { return line.replace(/\{(\w+)\}/g, function (m, k) { return w[k] === undefined ? '' : w[k]; }).replace(/(^|[.?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function wordsFor(t, folk) {
    var up = folk.filter(function (p) { return G.age(p) >= 14; }), p = up.length ? G.pick(up) : null, q = up.filter(function (o) { return o !== p; }), kid = folk.filter(function (o) { var a = G.age(o); return a >= 3 && a < 13; }), f = p && p.sex === 'f';
    q = q.length ? G.pick(q) : null; return { town: low(t.name), p: p && p.name, q: q && q.name, child: kid.length ? G.pick(kid).name : undefined, he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', ids: [p, q].filter(Boolean).map(function (o) { return o.id; }) };
  }
  function fits(line, w) { return (line.match(/\{(\w+)\}/g) || []).every(function (m) { return w[m.slice(1, -1)] !== undefined && w[m.slice(1, -1)] !== null; }); }
  function tell(t, key, list, folk, gap, big) {
    var S = G.S, said = t.air.said = t.air.said || {}, all = S.skies = S.skies || {}, w, line, used = all.used = all.used || [], often = G.share() < 0.5 ? 6 : 1; if (!folk.length || (gap && all.at !== undefined && G.since(all.at) * often < 0.7)) return false;      // the weather is not the only thing that happens
    if (gap) { gap /= often; gap *= t.id === G.focus ? 1 : 1 + S.towns.length * 0.4; if ((said[key] !== undefined && G.since(said[key]) < gap) || (said.any !== undefined && G.since(said.any) < Math.min(0.5, gap))) return false; }
    w = wordsFor(t, folk); list = pick(list, folk).filter(function (l) { return fits(l, w) && used.indexOf(l.slice(0, 22)) < 0; }); if (!list.length) return false;
    line = G.pick(list); said[key] = said.any = all.at = S.tick; used.push(line.slice(0, 22)); if (used.length > 9) used.shift(); G.log('sky', fill(line, w), { who: line.indexOf('{p}') >= 0 ? w.ids.slice(0, line.indexOf('{q}') >= 0 ? 2 : 1) : [], what: key, big: !!big }); return true;
  }
  var FIRST = {                                                              // before anybody had a word for it
    storm: [['The sky broke open, and a moment later it made up its mind to be loud about it. {p} and {q} held on to each other until it was over, and neither of them has ever said who started.', function (f) { return f.length === 2; }], 'The first storm. One could see everything for a moment, and then nothing, and then one could hear it. {p} counted in between, because somebody had to do something.'],
    fog: ['One morning the world was gone. {p} walked ten steps, turned around, and the way back was gone, too. By noon somebody had put it all back.', '{p} woke up inside a cloud. It was wet, it was quiet, and it smelled of nothing at all.'],
    blizzard: ['The snow came from the side and did not stop. For a day nobody could see farther than their own hand, so they looked at each other instead.'],
    heat: ['It was so hot that the stones clicked. Nobody did anything until evening, and nobody had a good word to say about it.', 'A day so hot that even the birds walked. {p} spent it in the water up to {his} chin.'],
    wind: ['The wind took everything that was not held down. That is how they found out what was not held down.']
  };
  var SKY = {
    storm: ['{p} counted between the light and the noise. Four. The next time it was six, and everybody in {town} breathed out.', ['A storm stood over {town} for hours. In the morning three people said that they had not been afraid, and nobody had asked them.', many(8)], 'Lightning found the tallest tree behind {town}. The tree is still there. It looks surprised.',
      ['The thunder woke everybody in {town}. Since they were all up anyway, they put more wood on and told each other about worse ones.', many(5)], '{child} wanted to know who was moving the big stones up there. {p} said it was only the sky, and did not sound sure.'],
    blizzard: ['It snowed sideways in {town}. Nobody went out, and by the end of it everybody knew all of {p}\u2019s stories, some of them twice.', '{p} went out to the woodpile in the blizzard and came back from the other side of the house.', 'A blizzard sat down on {town}. When it got up again, they had to dig for the door from the inside.', ['Snowed in. {p} and {q}, who have not agreed on anything for a year, played the same game until it stopped.', many(5)]],
    snow: ['The first snow of the winter. {child} was out in it before anybody had found the shoes.', 'It snowed in the night, and {town} was very quiet in the morning, until the children woke up.', 'It began to snow, and everybody in {town} found a reason to stand at the door for a while.', 'Snow. {p} said {he} had smelled it since yesterday, as {he} does every year.'],
    fog: ['Fog lay on {town} until noon. Two people wished the same goat a good morning.', 'In the fog {p} walked right past {town} and had to be called back.', '{p} and {q} talked all the way to the water and back, only so that each knew where the other one was.', 'The fog took {town} away this morning and brought it back a little damp.'],
    heat: ['Nobody in {town} did anything after noon. It was too hot even for excuses.', 'It has been hot for days. The animals lie in the shade, and they no longer move over for anybody.', '{p} sat in the water up to the chin today and did all {his} thinking there.', '{p} says it was hotter when {he} was young. Nobody had the strength to argue.'],
    wind: ['The wind took an armful of leaves away from {p} and gave it to {q}, who had not asked for it.', 'All day the wind went through {town} as if it were looking for something.', 'It blew so hard that {p} arrived everywhere a little early.'],
    dry: ['It has not rained on {town} for a long time. People have begun to look up in the middle of a sentence.', 'The spring at {town} is down to a thread. They stand in line for it and are very polite.', 'The fields of {town} have the color of bread, and not in the good way.', 'The dust in {town} has settled on everything, and then on the dust.'],
    rain: ['It rained. Everybody in {town} came out and stood in it, and nobody put anything over their head.', 'The rain came back to {town} in the middle of a sentence. Nobody remembers how the sentence was meant to end.', 'The first drops made small round holes in the dust. {p} stood and watched every one of them.'],
    wet: ['The rain has come to {town}. One could hear it walking through the leaves long before anybody got wet.', 'The dry months are over. Everything that was brown yesterday woke up green, and a little proud of it.', 'It rains every day now, always at the same hour. People in {town} say after the rain, and everybody knows when that is.'],
    waits: ['The rain has stopped. It took {town} a whole day to notice why it was so quiet.', 'No rain today, and none yesterday. The dry months have begun, and {p} has turned all the jars the right way up.', 'The last cloud went over {town} without stopping. {p} waved to it.'],
    never: ['{p} had never seen snow. {he} held out a hand, looked at it for a long time, and asked who had made it.', '{p} comes from where there is no winter. This morning {he} stood outside until {he} was white on one side, and did not want to come in.', 'It snowed, and {p}, who had only heard of it, tried to keep some for later.', '{p} saw snow for the first time today. "It is cold and it is nothing," {he} said, and went back out to be sure.']
  };
  function tellSky(t, k, was, folk, night) {
    var S = G.S, seen = S.skies, a = t.air;
    if (!seen) seen = S.skies = {};
    if (k === 'snow' && !S.snowed) { S.snowed = true; seen.snow = S.tick; a.said = a.said || {}; a.said.snow = S.tick; G.log('sky', 'The first snow fell. Nobody had a word for it yet.', { what: 'snow' }); return; }
    if (FIRST[k] && !seen[k]) { seen[k] = S.tick; if (tell(t, k, FIRST[k], folk, 0)) return; }
    if (k === 'rain' || k === 'storm') { if (a.dry) { a.dry = 0; if (tell(t, 'rain', SKY.rain, folk, 0.7)) return; } if (k === 'rain') return; }
    if (k === 'snow') { if (a.snowed) return; a.snowed = 1; }                  // the first snow of a winter comes once a winter
    if (SKY[k]) tell(t, k, SKY[k], folk, { storm: 1.6, blizzard: 1.2, snow: 1.9, fog: 3.2, heat: 2.6, wind: 4 }[k]);
  }
  function drySpell(t, a, c, folk) {
    if (a.damp < 9 && !a.dry) { a.dry = G.S.tick; tell(t, 'dry', SKY.dry, folk, 1.5); folk.forEach(function (p) { G.bother(p, 'food', 5); }); }
    else if (a.damp > 26 && a.dry) a.dry = 0;
  }
  function halfTurned(t) { inTown(t, function () { var wet = G.wetNow(t), folk = G.folk(); if (wet) t.air.damp = Math.max(t.air.damp, 55); tell(t, wet ? 'wet' : 'waits', wet ? SKY.wet : SKY.waits, folk, 1.7); }); }
  /* Somebody who grew up where there is no winter stands in the snow. */
  function neverSeen(t, folk) {
    var list = folk.filter(function (p) { return p.snow === 0 && G.age(p) >= 4; }), p, w; folk.forEach(function (q) { if (!q.in || q.snow) q.snow = 1; }); if (!list.length) return;
    p = list.filter(function (q) { return !q.in; })[0] || list[0]; list.forEach(function (q) { q.snow = 1; q.need.joy = Math.min(100, q.need.joy + 16); if (G.wonder) G.wonder(q, 'winter', 9); if (q !== p && G.noteFeeling) G.noteFeeling(q, 'snow', 'ui_snow', G.pick(['Saw snow for the first time, and tasted it to be sure.', 'Did not know that quiet could fall out of the sky.', 'Had been told about snow. Nobody had said that it would be so small.'])); });
    w = wordsFor(t, [p]); w.p = p.name; p.say = { icon: 'ui_snow', text: G.pick(['What is it? Who is doing that?', 'It is cold and it is nothing.', 'Everybody said white. Nobody said soft.']), until: G.soon(80), kind: 'say' };
    G.log('sky', fill(G.pick(SKY.never), w), { who: [p.id], what: 'snow' });
  }

  /* What somebody thinks when nothing else is on their mind. r: 0..1. js/50-sim.js, G.thought. */
  var THINK = {
    storm: ['One. Two. Three. That was closer than the last one.', 'I am not afraid. I am only standing closer to the door.', 'Somebody up there is moving the furniture.'], blizzard: ['The door is under there somewhere.', 'I know this room very well by now.', 'Whoever invented walls, thank you.'],
    fog: ['I know the trees are still there. I would like to see them say so.', 'Good morning, whoever you are.', 'The whole world is one step wide today.'], heat: ['I would trade my shoes for a cloud.', 'I will do it in the evening. All of it.', 'Even my thoughts are lying down.'],
    wind: ['I put that down here. Where is it now?', 'The wind has been in my hair more than I have.', 'It is pushing me toward the work. I noticed.'], rain: ['The field is drinking. I am only wet.', 'I like the sound of it from under a roof.', 'My feet have made a decision without me.'], snow: ['Somebody has been here before me. A bird.', 'It is so quiet that I walk more softly.', 'I can see my own words.'],
    dry: ['Come on. One cloud. A small one would do.', 'I have forgotten what the ground smells like when it is wet.', 'Even the river is being careful.'], wet: ['It will rain after noon. It always rains after noon.', 'Nothing here is ever quite dry. That includes me.', 'You can hear things grow at night.'], waits: ['The rain knows where we live. It will come back.', 'There is not a day without sun, and I would like one.', 'Everything is yellow now, and waiting.'],
    none: ['They say there are places where water falls slowly and white. I do not believe everything.', 'It is warm. It was warm yesterday. I have hopes for tomorrow.'], long: ['Six months of white. I have counted them twice.', 'In summer I will be warm. I have it in writing.', 'My breath gets everywhere before I do.']
  };
  G.skyThought = function (p, r) {
    var t = G.townOf(p), a = t.air, c = G.climateOf(t), k = skyOf(t).kind, n = Math.floor(G.S.tick / 170), u = G.hash(p.id, n, 21), list;
    if (G.age(p) > 58 && u < 0.3 && k !== 'rain' && G._.wetIn(t, 240) > 0) return 'My knees say rain.';      // and the knees are right
    list = u < 0.55 ? THINK[k] : c.zone === 'equator' ? (u < 0.72 ? THINK[G.wetNow(t) ? 'wet' : 'waits'] : u < 0.8 ? THINK.none : null) : a && a.dry && u < 0.75 ? THINK.dry : c.zone === 'cold' && G.seasonOf(t) === 3 && u < 0.75 ? THINK.long : null;
    return list ? list[Math.floor(G.hash(p.id, n, 22) * list.length)] : null;
  };
  G.seasonTopic = function () { return now && now.zone === 'equator' ? (G.wetNow(G.hereTown()) ? 'wet' : 'dry') : ['spring', 'summer', 'autumn', 'winter'][G.date().season]; };
  /* Something to talk about. [how pressing, topic] pairs for js/45-talk.js. */
  G.airTalk = function (p) {
    var t = G.townOf(p), k = skyOf(t).kind, out = [], c = G.climateOf(t);
    if (k === 'storm' || k === 'blizzard') out.push([7, k]); else if (k === 'fog' || k === 'heat' || k === 'wind') out.push([4, k]); else if (k === 'snow' && G.seasonOf(t) !== 3) out.push([4, 'winter']);
    if (c.zone !== 'equator' && t.air && t.air.dry) out.push([4, 'dry']);
    if (p.lined) out.push([2.6, 'line']);
    return out;
  };

  /* ================================================================ the line
     Nobody can see it. The first people who cross it give it a name, because at noon their shadows are gone. */
  var CROSS = ['The sun stood exactly above them. Nobody had a shadow, and {p} looked for {his} for a while. They call it {line}.', 'At noon {p} put a stick into the ground, and the stick had no shadow. They tried it with a second stick, to be fair to the first. They call the place {line}.',
    'Today {p} stepped on {his} own shadow, all of it, with both feet. The sun was straight above them. They have named it {line}, and nobody at home is going to believe it.', '{p} noticed it first. Yesterday the shadows still pointed one way at noon, today there were none, and nobody had seen them leave. They call it {line}.'];
  var AGAIN = ['Crossed {line} today, and looked at the ground at noon, although everybody had told {him} what {he} would see.', 'Went over {line}. It does not feel like anything. {he} jumped, to be on the safe side.', 'Crossed {line} and turned around twice at noon, looking for {his} shadow.'];
  function crewOf(t) { return t.crew.map(function (id) { return G.byId(G.S.people, id); }).filter(Boolean); }
  /* Somebody on a journey, every now and then. */
  function onTheWay(t) {
    var S = G.S, d = G.date(), south = t.y > LINE, crew;
    if (t.south === undefined) t.south = south; else if (t.south !== south) { t.south = south; if (!t.noon) t.noon = S.tick - d.t + (d.t < 150 ? 172 : C.DAY + 172); }       // it only shows when the sun is at its highest
    if (t.noon && S.tick >= t.noon) { t.noon = 0; crew = crewOf(t); if (crew.length) overhead(t, crew); }
    if (!t.foul && t.news && (t.sea ? t.over === 'storm' : t.over === 'blizzard' || t.over === 'fog')) {      // and something to tell at home
      t.foul = 1; t.news.push(t.sea ? 'a storm that nobody slept through' : t.over === 'fog' ? 'a fog in which they had to hold hands' : 'a blizzard they spent under one blanket');
    }
  }
  function overhead(t, crew) {
    var S = G.S, up = crew.filter(function (p) { return G.age(p) >= 10; }), p = G.pick(up.length ? up : crew), f = p.sex === 'f', w = { p: p.name, he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him' }, land;
    if (!S.line) {
      S.line = { name: G.naming.land('line', [p].concat(crew).map(function (q) { return q.name; }), G.rnd()).name, tick: S.tick, by: crew.map(function (q) { return q.name; }), x: Math.round(t.x), y: LINE }; w.line = S.line.name;
      G.log('sky', fill(G.pick(CROSS), w), { who: [p.id].concat(crew.filter(function (q) { return q !== p; }).map(function (q) { return q.id; })), what: 'line', big: true }); if (t.news) t.news.unshift('a place where nobody has a shadow');
      land = { id: G.id(), name: G.cap(S.line.name), x: S.line.x, y: LINE, tick: S.tick, by: S.line.by.slice(0, 3), kind: 'line' }; if (S.lands) S.lands.push(land); G.emit('discover', { land: land }); G.emit('line', { line: S.line, trip: t });
      crew.forEach(function (q) { if (G.wonder) G.wonder(q, 'stars', 14); });
    } else if (!p.lined && G.note) { w.line = S.line.name; G.note(p, 'feeling', 'ui_sun', fill(G.pick(AGAIN), w), '', null); }
    crew.forEach(function (q) { q.lined = 1; q.need.joy = Math.min(100, q.need.joy + 12); if (G.age(q) >= 10) q.say = { icon: 'ui_sun', text: G.pick(['Where did my shadow go?', 'It is right under me. All of it.', 'Do not laugh. Yours is gone, too.']), until: G.soon(90), kind: 'say' }; });
  }
  G.EQUATOR = LINE;
  /* Where a ship might look for it: once somebody has been far enough south to notice that the shadows get shorter, the question does not go away. Returns a place on
     the far side, or null. js/48-voyage.js asks when a ship is ready and nobody has decided where to. */
  G.towardLine = function (c) {
    var S = G.S, far = LINE - c.y, i, x, y, j; if (S.line || Math.abs(far) > 6200 || !G.chance(0.3)) return null;
    for (i = 0; i < 16; i++) { x = P.wrap(c.x + G.range(-1500, 1500)); for (j = 0; j < 14; j++) { y = LINE + (far > 0 ? 1 : -1) * (60 + j * 90); if (!P.sea(x, y) && P.sea(x, y - (far > 0 ? 90 : -90))) return { x: x, y: y }; } }
    return null;
  };

  /* ================================================================ for the picture
     What the land should look like at a place: 0..3 as the painters know them. The view may be with a ship on the other side of the planet, so it says where it is. */
  function homeOf(x, y) { var t = G.S && (G.town(G.focus) || G.S.towns[0]), q; if (!t || !t.camp) return null; if (x === undefined) return t; q = placeOf(t); return Math.abs(P.dx(q.x, x)) < 190 && Math.abs(y - q.y) < 130 ? t : null; }
  G.lookSeason = function (tick, x, y) {
    var t = homeOf(x, y), c = t ? G.climateOf(t) : G._.climateAt(x, y), k = dayOf(tick), s = seasonIn(c, k), a = t && t.air;
    if (c.plain || c.zone === 'equator') return s;
    if (a && a.white) return 3;                                               // it lies, whatever the calendar says
    return s === 3 && c.w < 0.42 ? 2 : s;                                      // a winter that does not mean it is brown, not white
  };
  G.lookSky = function (x, y) { var t = homeOf(x, y); return t ? skyOf(t).kind : G.skyAt(x, y); };
  /* {wet: the rains, dry: the wait for them, near: 1 at the line .. 0 where winter begins} */
  G.lookAir = function (x, y) { var t = homeOf(x, y), c = t ? G.climateOf(t) : G._.climateAt(x, y), k = dayOf(); return { zone: c.zone, wet: wetIn(c, k), dry: c.zone === 'equator' && !wetIn(c, k), damp: t && t.air ? t.air.damp : 50, snow: t && t.air ? t.air.snow : 0, w: c.w }; };

  /* ================================================================ worlds from before the weather had a mind of its own */
  G.on('loaded', function () {
    var S = G.S, k; placesOf = null; now = mine = null; fresh(); if (!S || !S.towns) return;
    if (!S.skies) { S.skies = {}; if (S.tick > C.DAY * 12) for (k in FIRST) S.skies[k] = 1; }                      // people of sixty do not marvel at their first fog
    S.towns.forEach(skyOf);
  });
  G._.climate = { press: press, rank: rank, kindAt: kindAt, climate: climate, seasonIn: seasonIn, warmIn: warmIn, wetIn: wetIn, mixOf: mixOf, townKind: townKind, crossed: [CROSS, AGAIN] };      // for tests
})();
