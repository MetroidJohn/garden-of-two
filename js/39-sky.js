/* Garden of Two — the sky as they see it: a field of stars that never changes, the pictures people find in it, and what happens up there once in a long while.

   First comes the clockwork: where every star, the sun and the moon stand over a town at any moment. js/73-sky-view.js draws what it says.
   Then what people make of it. They see a basket in five stars because the bottom fell out of theirs that morning. They give a comet a name, and the year with it. The day the sun goes out
   some run inside and some run out, and somebody always knows what it means. Nothing in here ever says who is right.

   Saved in G.S.sky2, all plain data:
     signs    [{id, name, shape, stars: [numbers of stars], lines: [[a, b], ...] which of them are joined, by, byName, town, tick, story, root: the first of its kind, if settlers took it along, renamed: 1 if they call it something else}]
     events   [{id, k: 'comet' | 'eclipse' | 'redmoon' | 'shower' | 'lights', from, until: lived ticks, name, by, byName, on, done, ...}], the smaller ones forgotten after a while
     next     {comet, eclipse, redmoon}: the day of the calendar from which on the next one is due
     years    {12: 'the Year of the Long Star'}
   and with a person: p.gazed, how many evenings they have spent looking up, and p.gazeDay, the last of them. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, PI = Math.PI, RAD = PI / 180;
  function person(id) { return G.byId(G.S.people, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function frac(v) { return v - Math.floor(v); }
  function lines(s) { return s.replace(/'/g, '\u2019').split('|'); }
  function townHas(t, k) { return G.S.builds.some(function (b) { return b.town === t.id && b.k === k; }); }

  /* ================================================================ the stars
     A star is a direction: x and y in the plane of the equator, z toward the pole. The brightest come first. Never change how they are worked out: the pictures in saved worlds
     know their stars by number. */
  var STARS = 1300, BRIGHT = 520, field = null;                               // how many there are; the first BRIGHT of them are clear enough to be part of a picture
  function apart(F, n, x, y, z) { var X = F.x, Y = F.y, Z = F.z, best = 9, i, a, b, c; for (i = 0; i < n; i++) { a = X[i] - x; b = Y[i] - y; c = Z[i] - z; a = a * a + b * b + c * c; if (a < best) best = a; } return best; }      // how far from the nearest one
  G.starField = function () {
    var seed = G.S ? G.S.seed | 0 : 1, r, F, X, Y, Z, i, j, n, a, b, c, d, t, top, tilt, turn, x = 0, y = 0, z = 0, u, v, w, bx, by, bz, ax, ay, cX, cY, cZ, knots = [], q;
    if (field && field.seed === seed) return field;
    r = G.seeded(seed ^ 0x3b1f77); X = new Float32Array(STARS); Y = new Float32Array(STARS); Z = new Float32Array(STARS);
    tilt = (22 + r() * 22) * RAD; turn = r() * 2 * PI;                         // the pole of the band of dust that runs once around the sky, and two directions along the band
    bx = Math.cos(tilt) * Math.cos(turn); by = Math.cos(tilt) * Math.sin(turn); bz = Math.sin(tilt); ax = -Math.sin(turn); ay = Math.cos(turn); cX = -bz * ay; cY = bz * ax; cZ = bx * ay - by * ax;
    F = field = { seed: seed, n: STARS, bright: BRIGHT, x: X, y: Y, z: Z, mag: new Uint8Array(STARS), hue: new Uint8Array(STARS), band: [bx, by, bz], along: [ax, ay, 0], across: [cX, cY, cZ] };
    function near() { a = r() * 2 * PI; b = (r() + r() + r() - 1.5) * 0.36; c = Math.cos(b); d = Math.sin(b); t = Math.sin(a) * c; a = Math.cos(a) * c; x = a * ax + t * cX + d * bx; y = a * ay + t * cY + d * by; z = t * cZ + d * bz; }      // on the band, or not far from it
    function any() { z = r() * 2 - 1; a = r() * 2 * PI; c = Math.sqrt(1 - z * z); x = c * Math.cos(a); y = c * Math.sin(a); }
    for (i = 0; i < 6; i++) { near(); knots.push([x, y, z]); }
    for (i = 0; i < STARS; i++) {
      u = v = 0; w = 1; top = -1; n = i < 60 ? 12 : i < BRIGHT ? 4 : 1;        // the bright ones keep their distance from each other
      if (i === 9) { u = 0.014; v = -0.008; } else if (i === 33) { u = 0.02; v = 0.016; w = -1; }          // one light that holds still, at either end
      else if (i >= BRIGHT && i < BRIGHT + 78) { q = knots[i % 6]; u = q[0] + (r() + r() - 1) * 0.045; v = q[1] + (r() + r() - 1) * 0.045; w = q[2] + (r() + r() - 1) * 0.045; }      // six little crowds
      else for (j = 0; j < n; j++) {
        if (r() < (i < BRIGHT ? 0.3 : 0.45)) near(); else any();
        d = n > 1 ? apart(F, i, x, y, z) : 0;
        if (d > top) { top = d; u = x; v = y; w = z; }
      }
      d = Math.sqrt(u * u + v * v + w * w); X[i] = u / d; Y[i] = v / d; Z[i] = w / d;
      F.mag[i] = i < 14 ? 0 : i < 60 ? 1 : i < 190 ? 2 : i < BRIGHT ? 3 : i < 860 ? 4 : 5;
      a = r(); F.hue[i] = a < 0.4 ? 0 : a < 0.68 ? 1 : a < 0.83 ? 2 : a < 0.92 ? 3 : a < 0.97 ? 4 : 5;      // cream, ice, gold, amber, coral, lilac
    }
    return F;
  };

  /* ================================================================ how it all turns
     The nights are short here. So the sky turns slowly while it is dark, about as far as an outstretched hand can follow, and catches up by day, when nobody sees it. The sun and the moon keep to
     the light there is: the sun touches the hills when evening falls, summer and winter. */
  var RISE = 14, SET = 340, MONTH = 29.53, SWEEP = 62 * RAD;       // ticks of the day; days; how far the sky turns in one night
  /* The calendar of the sky turns its page in the morning and not at midnight, so that nothing jumps while it is dark, however fast the years fly by. */
  function skyDay(tick) { var d = Math.floor(tick / DAY), t = tick - d * DAY; return t < 40 && d > 0 ? G.calDay(d - 1) + (t + DAY) / DAY : G.calDay(d) + t / DAY; }
  function turned(t) { if (t < RISE) t += DAY; return t < SET ? mix(SWEEP / 2 - PI, PI - SWEEP / 2, (t - RISE) / (SET - RISE)) : PI - SWEEP / 2 + SWEEP * (t - SET) / (RISE + DAY - SET); }      // 0 at noon
  function latOf(town) { return G.P && town ? G.P.lat((town.cy || 0) * G.P.CH + (town.camp ? town.camp.y : 40)) : 0.66; }
  G.latOf = latOf;
  /* How far north or south of the equator the sun or the moon stands: k is 1 in the middle of summer, for the moon at the other end of the year. High in summer and low in winter, but never so high that one would have to lie down to see it. */
  function wander(lat, k) { var deg = Math.abs(lat) / RAD; return (G.clamp(43 + 13 * k - (deg - 38) * 0.6, 13, 57) - 90 + deg) * RAD * (lat < 0 ? -1 : 1); }
  /* East, north and up, for something that crossed the middle of the sky h ago and stands d north of the equator. */
  function spot(h, d, lat) { var p = Math.cos(d) * Math.cos(h), q = Math.cos(d) * Math.sin(h), z = Math.sin(d), s = Math.sin(lat), c = Math.cos(lat); return [-q, z * c - p * s, z * s + p * c]; }
  /* 0 is a new moon, a half a full one. It always is new when it stands before the sun, and full when it turns red. */
  function phase(tick) {
    var e = event('redmoon', tick, 330, 160);
    if (e) return 0.5; if (event('eclipse', tick, 130, 200)) return 0;
    return frac(skyDay(tick) / MONTH + 0.17);
  }
  /* The sky over a town at a moment: m turns a star into east, north, up; sun and moon as such directions. */
  G.skyOver = function (town, tick, spin) {                                    // spin: how far the stars have turned, if somebody knows better
    if (tick === undefined) tick = G.S.tick;
    var lat = latOf(town), t = tick - Math.floor(tick / DAY) * DAY, y = skyDay(tick) / C.YEAR, d = wander(lat, Math.cos((y - 0.375) * 2 * PI)), half = Math.acos(G.clamp(-Math.tan(lat) * Math.tan(d), -0.9, 0.9)), k = t < RISE ? t + DAY : t,
      h = k < SET ? mix(-half, half, (k - RISE) / (SET - RISE)) : mix(half, 2 * PI - half, (k - SET) / (RISE + DAY - SET)), p = phase(tick), turn = spin === undefined ? y * 2 * PI + 1.9 + turned(t) : spin, s = Math.sin(turn), c = Math.cos(turn), sl = Math.sin(lat), cl = Math.cos(lat),
      o = { lat: lat, t: t, season: y, phase: p, turn: turn, m: [-s, c, 0, -c * sl, -s * sl, cl, c * cl, s * cl, sl], sun: spot(h, d, lat), moon: null, west: null }, e = event('eclipse', tick, 0, 0), v, hm, dm, w;
    hm = turned(t) - PI + 0.75 * PI * (1 - 2 * p); dm = wander(lat, Math.cos((y + p - 0.375) * 2 * PI));
    o.moon = spot(hm, dm, lat); w = spot(hm + 0.02, dm, lat); o.west = [w[0] - o.moon[0], w[1] - o.moon[1], w[2] - o.moon[2]];           // and which way it is going
    if (e) { v = passing(e, tick); w = spot(h + 0.02, d, lat); o.moon = [0, 1, 2].map(function (i) { return o.sun[i] - (w[i] - o.sun[i]) / 0.02 * v * 0.075; }); o.eclipse = v; }
    return o;
  };

  /* ================================================================ what happens up there */
  function own() {                                                           // worlds from before there was anything to see up there get theirs when they are opened
    var S = G.S, H = S.sky2 = S.sky2 || {}, young = G.date().year < 4, now = G.calDay(Math.floor(S.tick / DAY));
    function due(a, b) { return Math.round(now + G.range(a, b) * C.YEAR); }
    ['signs', 'events'].forEach(function (k) { if (!Array.isArray(H[k])) H[k] = []; });
    if (!H.years) H.years = {}; if (!H.next) { H.next = {}; if (!young) H.old = 1; }
    if (H.next.redmoon === undefined) H.next.redmoon = due(0.6, 3.4);
    if (H.next.comet === undefined) H.next.comet = young ? due(2.6, 8) : due(0.8, 13);
    if (H.next.eclipse === undefined) { H.next.eclipse = young ? due(5, 14) : due(1.5, 17); if (Math.abs(H.next.eclipse - H.next.comet) < C.YEAR) H.next.eclipse += Math.round(1.6 * C.YEAR); }
    return H;
  }
  function heaven() { var H = G.S.sky2; return H && H.years && H.next && H.signs && H.events ? H : own(); }
  /* The event of a kind that is on at a moment, give or take. */
  function event(k, tick, before, after) { var l = G.S && G.S.sky2 && G.S.sky2.events, i, e; if (l) for (i = l.length - 1; i >= 0 && i > l.length - 9; i--) { e = l[i]; if (e.k === k && tick >= e.from - before && tick < e.until + after) return e; } return null; }
  function onNow(k, town) { var l = heaven().events, i, e; for (i = l.length - 1; i >= 0 && i > l.length - 9; i--) { e = l[i]; if (e.on && !e.done && e.k === k && (!e.town || !town || e.town === town.id)) return e; } return null; }

  /* The moon passes the sun: -1 is the first touch, 1 the last, and for a good while in between it is 0. */
  function passing(e, tick) { var v = (tick - e.from) / (e.until - e.from) * 2 - 1, a = Math.abs(v); return a >= 1 ? (v < 0 ? -1 : 1) : a < 0.25 ? 0 : (a - 0.25) / 0.75 * (v < 0 ? -1 : 1); }
  function covered(tick) { return dark ? 1 - Math.abs(passing(dark, tick)) : 0; }
  /* While the sun is going out it goes dark for everybody, in the middle of the day. Animals take it for night; people know better, or say so. */
  var dark = null, plainDark = G.darkness, plainNight = G.isNight;
  G.darkness = function (tick) { var d = plainDark(tick), c; if (dark && (c = covered(tick === undefined ? G.S.tick : tick)) > 0.5) d = Math.max(d, 0.94 * Math.pow((c - 0.5) * 2, 1.6)); return d; };
  G.isNight = function (tick) { return plainNight(tick) || (!!dark && covered(tick === undefined ? G.S.tick : tick) > 0.86); };
  G.on('patched', darkAgain); function darkAgain() { dark = null; if (G.S && G.S.sky2 && G.S.sky2.events) G.S.sky2.events.forEach(function (e) { if (e.k === 'eclipse' && !e.done && e.until > G.S.tick) dark = e; }); }
  G.on('loaded', function () { field = null; dark = null; if (G.S) { heaven(); darkAgain(); } });

  /* Three times a year the stars fall, always in the same nights, and always out of the same corner. How strongly tonight, 0 to 1. */
  function showers() { var s = G.S.seed | 0; return [40, 152, 283].map(function (d, i) { return { day: Math.round(d + G.hash(s, i, 61) * 56), dec: (12 + G.hash(s, i, 62) * 40) * RAD, off: (G.hash(s, i, 63) - 0.5) * 0.9 }; }); }
  function fallsToday() {
    var T = G.today(), y = C.YEAR, best = null;
    showers().forEach(function (q, i) {
      var late = ((T.at - q.day) % y + y) % y, k = late < T.passed ? 1 : T.passed < 3 && (late < 2 || late > y - 2) ? 0.35 : 0;      // the night before and after there are a few as well
      if (k && (!best || k > best.k)) best = { i: i, k: k };
    });
    return best;
  }

  /* Clouds make way for what comes once in a long while. */
  function clearUntil(tick) { var S = G.S; if (S.sky.kind === 'clear' && S.sky.until >= tick) return; S.sky = { kind: 'clear', until: tick }; G.emit('sky', S.sky); }
  function start(k, from, long, more) {
    var H = heaven(), e = Object.assign({ id: G.id(), k: k, from: G.S.tick + from, until: G.S.tick + from + long, name: '' }, more), i;
    H.events.push(e);
    for (i = 0; H.events.length > 70 && i < H.events.length - 12; i++) if (!/comet|eclipse/.test(H.events[i].k)) { H.events.splice(i, 1); i--; }
    return e;
  }

  /* Called every tick with the tick of the day. In the morning and in the evening it is settled what happens next. */
  G.skyTick = function (t) {
    var H = heaven(), S = G.S, l, i, e, now; if (H.old) remember();
    if (t === 60) {
      now = G.today().at; aftermath(now);
      if (now >= H.next.eclipse && (S.flow > 4 || newMoon())) {
        e = start('eclipse', 74, 160, {}); dark = e; H.next.eclipse = Math.round(now + G.range(12, 30) * C.YEAR);
        if (G.chance(0.88)) clearUntil(S.tick + 330); else { e.gray = 1; if (S.sky.kind === 'clear') { S.sky = { kind: 'cloud', until: S.tick + 330 }; G.emit('sky', S.sky); } }
      }
    } else if (t === C.DUSK - 20) evening(H, S);
    for (l = H.events, i = l.length - 1; i >= 0 && i > l.length - 9; i--) {
      e = l[i]; if (e.done) continue;
      if (!e.on) { if (S.tick >= e.from) begin(e); } else if (S.tick >= e.until && e.k !== 'comet') end(e); else if (e.k === 'eclipse') dim(e, S.tick - e.from); else if (e.k === 'shower') sparks(e, t);
    }
  };
  function newMoon() { var p = frac((skyDay(G.S.tick) + 0.2) / MONTH + 0.17); return p < 0.02 || p > 0.98; }
  function fullMoon() { return Math.abs(frac((skyDay(G.S.tick) + 0.3) / MONTH + 0.17) - 0.5) < 0.019; }

  function evening(H, S) {
    var now = G.today().at, passed = G.today().passed, e = onNow('comet'), rest = DAY + 20 - (C.DUSK - 20), falls, wide;
    if (e) {                                                                 // a comet stays for weeks, and for three nights at the least when the years fly
      e.u = Math.round((e.u + Math.min(0.32, passed / e.days)) * 1000) / 1000;
      if (e.u >= 1) end(e); else { e.until = S.tick + Math.ceil((1 - e.u) / Math.min(0.32, (S.flow || 1) / e.days)) * DAY; if (S.sky.kind !== 'clear' && (S.flow > 4 || G.chance(0.5))) clearUntil(S.tick + rest); }
    } else if (now >= H.next.comet) {
      wide = G.int(36, 58); e = start('comet', 42, wide * DAY, { u: 0.04, days: wide, way: G.int(0, 2), fan: G.int(0, 2), hue: G.int(0, 2) }); H.next.comet = Math.round(now + G.range(10, 25) * C.YEAR); clearUntil(S.tick + rest); return;
    }
    if (now >= H.next.redmoon && (S.flow > 4 || fullMoon())) { start('redmoon', 66, 112, {}); H.next.redmoon = Math.round(now + G.range(2.6, 7) * C.YEAR); clearUntil(S.tick + rest); return; }
    if ((falls = fallsToday())) {
      wide = falls.k === 1 && G.since(H.storm === undefined ? -1e9 : H.storm) > 12 && G.date().year > 2 && G.rare(0.35);          // once in a long while there are more than anybody can count
      if (wide) H.storm = S.tick;
      if (S.sky.kind !== 'clear' && (wide || (S.flow > 4 ? G.chance(0.35) : G.chance(0.5)))) clearUntil(S.tick + rest);
      if (S.sky.kind === 'clear') { clearUntil(S.tick + rest); start('shower', 46, 160, { i: falls.i, rate: wide ? 1 : falls.k === 1 ? 0.5 : 0.18, storm: wide ? 1 : 0 }); }
      if (wide) return;
    }
    if (G.date().season >= 2 && S.sky.kind === 'clear') S.towns.forEach(function (T) {          // lights in the north, or in the south for those who live down there
      var deg = Math.abs(latOf(T)) / RAD, a = 0.0052 * Math.exp((deg - 38) * 0.21);
      if (deg > 34 && S.people.some(function (p) { return p.town === T.id && !p.at; }) && !H.events.some(function (q) { return q.k === 'lights' && q.town === T.id && S.tick - q.from < DAY * 2; }) && G.rare(Math.min(0.5, a))) start('lights', 44, 170, { town: T.id });
    });
  }

  /* ================================================================ words
     {f} who saw it first, {he} {his} {him}; {q} somebody beside them; {o} somebody old, {ohe}, {age} and {then} how old now and that other time; {k} a child; {n} what they call it, {y} the year named after it;
     {town}, {other} another town, {north} the way the lights stand, {red} something red they know, {num} a number, {thing} something in somebody's hands. */
  var SAY = {
    comet: lines("A star with a long tail stood over {town} tonight. {f} saw it first, and checked twice that it was not a hair in {his} own eye. They call it {n}.|{f} came running out of the dark and pointed up. There was a star with a tail, and it had not been there yesterday. It is {n} now, and this is {y}.|Nobody in {town} went to bed on time. Something bright hangs in the west with its tail up, as if it had stopped to think. {f} named it {n}.|There was one star too many tonight. {f} counted, {q} counted, and then everybody saw which one it was: the one with the tail. They call it {n}.|The goats noticed nothing. {f} noticed, and then all of {town} stood outside with their heads back. {n}, they call it. By the second night there was no other subject."),
    cometAgain: lines("A star with a tail stands over {town} again. {o}, who is {age}, says that it is the same one as when {ohe} was {then}, only shorter. Nobody can say that it is not. The young ones call it {n}.|{o} was {then} the last time and remembers it well: the tail, the neighbors, the cold feet. Now there is another one over {town}, or the same. {f} calls it {n}.|Another star with a tail. {o} looked at it for a long time and said that it had taken its time. The others call it {n}, and this is {y}."),
    cometEnds: lines("{n} is gone. It had grown fainter every night, and tonight {f} looked for it until {his} neck hurt.|Tonight the place where {n} had been was empty. People still look there first.|{n} has left, and nobody saw it go. This is {y}, they say, and it will be until somebody thinks of something better.|There is only sky again where {n} was. {q} says: good. {f} says nothing."),
    bite: lines("A piece is missing from the sun. {f} saw it first, in a puddle.|{f} says that something has taken a bite out of the sun. {q} told {him} not to look, and looked.|The light over {town} went thin and gray without a cloud in the sky. {f} was the first who asked why.|{f} noticed that every gap between the leaves threw a small bitten sun on the ground. Then {he} looked up."),
    biteGray: lines("The light over {town} went thin and brown under the clouds. {f} was the first who asked why.|It is getting dark over {town}, and it is not evening. {f} went outside to see whether somebody was standing in front of the light.|{f} looked up from {his} work because {he} could no longer see it. It was not even noon."),
    eclipse: lines("In the middle of the day the sun went out. The birds stopped, the goats lay down, and stars stood over {town} as if they had been there all along. Then a bead of light came out on one side, and everybody breathed again. They call it {n}.|It was night at noon, for as long as it takes to tie two shoes. {f} counted the stars and got to {num}. {q} held on to a post. When the light came back, nobody finished the sentence they had begun. It is {n} now.|There was a black hole in the sun today, with white fire around the edge, and it was so quiet in {town} that one could hear the water. Then it was morning for the second time. They call it {n}.|The day went dark over {town}, and it got cold. Some ran in, some ran out. {f} stood where {he} was with {thing} in {his} hand and forgot to put it down. They call it {n}, and this is {y}.|Half of {town} cheered when the sun came back, as if somebody had done it on purpose. {n}, they call it. {f} would like to see it again. {q} would not."),
    eclipseGray: lines("It was night at noon today, behind a thick lid of clouds, and nobody could see why. Lamps were lit and put out again. They call it {n}, and everybody has an explanation.|In the middle of a gray day somebody seemed to close the door. It was pitch dark over {town}, the goats lay down, and then it was a gray day again. {f} calls it {n}.|Under the clouds the noon went black and came back. {q} thought that {he2} had gone blind and was too polite to mention it. They call it {n}."),
    eclipseAgain: lines("The sun went out at noon, as it did when {o} was {then}. {o} told everybody to sit down and wait, because it comes back. It came back. They call it {n}.|{o} has seen the sun go out twice now and says that the first time was darker. The rest of {town} thought that this was dark enough. They call it {n}.|It went dark at noon. The children ran to {o}, who had told them for years that it can happen and had never been believed. They call it {n}."),
    redmoon: lines("The full moon went dark from one side tonight and came back the color of {red}. {f} woke the neighbors. They call it {n}.|A red moon stood over {town}. {f} watched it the whole time and says that it never made a sound. They call it {n}.|The moon turned as red as {red} tonight, slowly, as if it had remembered something. The children were carried out to see it and slept through it. {n}, they call it.|{q} says that the moon is ill. {f} says that it is only shy. It was red for as long as it takes to burn three logs, and then white again. They call it {n}.|Tonight the moon went out like a coal, from the edge, and glowed. {f} said that it needed somebody to blow on it. A good many people did. They call it {n}."),
    redmoonAgain: lines("Another red moon. {o} looked at it, said that the last one was redder, and went back to bed. The young ones call it {n}.|The moon was red again tonight. In {town} they stood outside with blankets around them and told each other about the last time. This one is {n}."),
    shower: lines("Stars fell over {town} tonight, one after the other and then three at once. {f} counted to {num} and gave up. In the morning all the old ones were still in their places.|It rained sparks tonight, and not one of them reached the ground. {f} and {q} lay in the grass until they were wet through with dew.|{f} made a wish on a falling star, and then there were so many that {he} ran out of wishes.|So many stars fell tonight that {q} went out in the morning to look for the holes."),
    showerNamed: lines("The falling stars come back every year in the same nights, {cue}. {f} has worked it out on {his} fingers, and nobody believed {him} until tonight. They call it {n}.|{o} said that tonight the stars would fall, because {cue} they always do, and they did. It is {n} from now on, every year.|All of {town} sat outside tonight and waited, because {f} had said so. Waiting for stars makes one feel foolish. Then the first one fell. They call it {n}, and it comes every year, {cue}."),
    storm: lines("The sky came down tonight. Stars fell over {town} like snow, without a sound, hour after hour, and {f} kept saying that there cannot be that many. They call it {n}, and this is {y}.|Nobody in {town} slept. The stars fell in handfuls, and by midnight people had stopped pointing. In the morning {q} counted the ones that were left, and none was missing. They call it {n}.|{f} thought that somebody had thrown embers over the roofs. It was the stars, all of them at once, or so it looked. They call it {n}. Everybody who saw it tells it differently."),
    lights: lines("Green light hung in the {north} over {town} tonight and moved like cloth on a line. {f} whistled at it, and swears that it moved faster. They call it {n}.|The {north} was on fire tonight without any heat. {f} ran to wake everybody, and for once nobody minded. It is {n} now.|Something green and silent went up and down behind the last hill in the {north}. {q} thinks that far people are drying their clothes. {f} has no better idea. They call it {n}.|{town} did not sleep tonight. The {north} was full of light, green below and red above, and it danced. {n}, they call it."),
    lightsAgain: lines("The {north} was green again tonight over {town}. {o} says that it was greener when {ohe} was young. The others call it {n}.|After years of ordinary nights the lights stood in the {north} again. {f} had only ever heard of them. They call it {n}.")
  };
  /* What each is called, and the year after it. */
  var CALL = {
    comet: lines("the Long Star|the Star With Hair|the Broom|the Loose Thread|the White Feather|the Slow Spark|the Guest|the Wandering Star|the Smoke Star|the Goat's Beard|the Torch Nobody Carries|the Late Star|{f}'s Star|the Combed Star|the Bent Light|the Scratch|the Star That Forgot Something|the Long Breath"),
    eclipse: lines("the Noon Night|the Day the Sun Went Out/the Year the Sun Went Out|the Short Night|the Bitten Sun|the Black Noon|the Day With Two Mornings/the Year of the Two Mornings|the Held Breath|the Hole in the Day|the Day the Goats Lay Down/the Year the Goats Lay Down|the Closed Eye|the Dark Between Two Bites|the Long Blink|the Lid on the Day|the Cold Noon"),
    redmoon: lines("the Rust Moon|the Ember Moon|the Fig Moon|the Clay Moon|the Shy Moon|the Moon With a Fever|the Hearth Moon|the Root Moon|the Berry Moon|the Old Coal|the Lamp Turned Down|the Moon That Remembered|the Red Night|the Banked Fire|the Last Apple"),
    shower: lines("the Night of Sparks|the Falling Night|the Shaken Blanket|the Night Nobody Blinks|the Wishing Night|the Sieve|the Night of Loose Stars|the Chimney Night|the Crumbs|the Night of Wet Grass"),
    storm: lines("the Night the Sky Came Down/the Year the Sky Came Down|the Great Falling|the Snow of Stars|the Night of All the Stars/the Year of All the Stars|the Spilled Bowl|the Night the Stars Let Go/the Year the Stars Let Go|the Burst Sack"),
    lights: lines("the Green Night|the Long Curtain|the Dancing Sky|the Green River|the Breath of the {North}|the Washing Line|the Cold Fire|the Night the {North} Burned|the Lit Water|the Slow Dance|the Great Shawl|the Whisper in Green")
  };
  /* What goes on in single heads: somebody delighted, somebody afraid, a child, and somebody who knows what it means. */
  var MIND = {
    comet: {
      glad: lines("Went out to look at {n} again. And again.|Has not slept properly since {n} came, and is in the best of moods.|Thinks that {n} is the best thing that ever happened over {town}.|Would give a good deal to know where {n} was before.|Lay on the ground and followed the tail of {n} with one finger until it was too cold."),
      afraid: lines("Keeps the door shut in the evening, so that {n} cannot look in.|Does not like {n}. A star should stay where it is put.|Asked {q} to come along to the water after dark, because of {n}.|Says that {n} is nothing to worry about. Says it a lot."),
      child: lines("Wants to know who is holding {n}.|Is sure that {n} is on its way here, and has tidied up.|Asked whether {n} gets tired.|Has drawn {n} on a wall with a burned stick. It is a very long wall."),
      sign: lines("Says that {n} points at {other}, and that this is not for nothing.|Says that {n} means that somebody is coming. Somebody usually is.|Puts a cup of water on the sill every evening since {n} came, to be on the safe side.|Says that {n} is a broom, and that something is about to be swept.|Has stopped cutting {his} hair until {n} is gone. Will not say why.")
    },
    eclipse: {
      glad: lines("Saw the stars at noon. Would like to have the day over again.|Held {q} by the hand while it was dark, and forgot to let go.|Says that {he} was not afraid for a moment. {q} says for two.|Has told it four times today, and it gets darker every time.|Did not say a word all evening, and smiled."),
      afraid: lines("Hid behind the stores until the sun was back. Says it was to look for something.|Keeps checking on the sun. So far it is still there.|Thought that this was the end, and was mostly annoyed about the unfinished work.|Will not look up at noon anymore, not without a reason.|Lit a fire at noon and would not let anybody put it out."),
      child: lines("Asked who had blown it out.|Cried when it went dark, and cried when it was over.|Wants it to go dark again, so that supper comes sooner.|Told everybody that {he} had known it would come back. Had not let go of {q} once."),
      sign: lines("Says that a day like this closes one door and opens another. Has not said which.|Says that whoever was standing when it went dark will have a good year. {he} was standing.|Has tied a red thread to the door since the sun went out. Nobody has asked.|Says that the sun turned away because of something somebody did, and looks at people.|Says that it was a wink.")
    },
    redmoon: {
      glad: lines("Sat up with the red moon until it was white again, as one does with somebody ill.|Thinks that {n} suited the moon, and that it should wear it more often.|Saw {n} in a bucket of water and carried the bucket home very slowly."),
      afraid: lines("Does not want to be out under a moon of that color.|Pulled the blanket over the window while {n} was up.|Felt watched by {n} all the way home."),
      child: lines("Wanted to take the moon some soup.|Asked whether the moon had been out in the sun too long.|Slept through {n} and will hear about it for years."),
      sign: lines("Says that whatever is planted under a red moon comes up crooked. Planted nothing today.|Says that a red moon shows you who your friends are. Did not say how.|Turned three times to the left when {n} came up, when nobody was looking. Somebody was.|Says that {n} is the lid coming off something.")
    },
    shower: {
      glad: lines("Saw {num} stars fall, and wished for the same thing every time.|Lay in the wet grass until midnight. It was worth it.|Tried to say a whole wish while one of them fell. They are too quick for anything but a name."),
      afraid: lines("Keeps thinking that sooner or later one of them has to land on something.|Went in after the third one. Three is enough.|Does not like it when things come loose."),
      child: lines("Went out in the morning to look for the stars that fell. Found a snail.|Held out a basket for a while. Nothing.|Asked whether somebody puts them back up."),
      sign: lines("Says that every star that falls is a promise somebody did not keep. Looked at {q} for a while.|Counted an odd number of them, and says that odd is good.|Says that one of them was for {him}. Knows which.")
    },
    lights: {
      glad: lines("Ran up the hill in bare feet, to be a little nearer to the green light.|Danced a little when the sky did. Thinks that nobody saw.|Stood outside in the cold until the last of the green was gone, and then a while longer."),
      afraid: lines("Is certain that the light in the {north} makes a sound, and that it is saying something.|Closed the shutters on the {north} side. Then stood behind them and looked through the crack.|Does not whistle outside anymore. One never knows what answers."),
      child: lines("Asked whether one can dye a shirt in that.|Waved at the lights in the {north} until {his} arm was tired. They waved back.|Wants to know who sleeps there, with a light like that on."),
      sign: lines("Says that those lights are for everybody who is on the road tonight.|Says that the old ones are out dancing, and named three of them.|Says that it is a letter, and that one would only have to know how to read it.")
    }
  };
  /* Later on something happens, as it always does. Whoever wants to may put two and two together. {w} is the one who knew all along, {after} a word such as "not long after". */
  var LATER = {
    death: lines("{d} died {after} {n}. {w} says nothing, and everybody knows what {w} is not saying. People die in other years, too.|{w} had said that {n} meant something, and now there is an empty place at a table in {town}. {q} says that there would have been one anyway."),
    birth: lines("{c} was born {after} {n}. {w} says that this child will go far. {m} says that this child will go to sleep.|{w} looked at {c}, born {after} {n}, and nodded as if it had all been arranged."),
    war: lines("{w} says that {n} announced it. {q} says that people announced it, and loudly.|{w} had pointed at {n} and then at the spears. Nobody had listened, and now everybody says that they did."),
    make: lines("The first {thing} {was} made {after} {n}. {w} is not surprised. {m} is, a little.|{m} made the first {thing} {after} {n}. {w} says that this is what it was for. {m} says that it was the wet feet."),
    arrive: lines("{w} had said that {n} means that somebody is coming, and here is {c}. People have come without it, too.|{c} came to {town} {after} {n}. {w} had put a bowl out already."),
    nothing: lines("It is a year since {n}, and nothing has come of it. {w} says: exactly.|A year ago, at the time of {n}, {w} said that they would see. {q} asked today what it was that they were going to see. {w} said to be patient.|{n} was a year ago. {w} has stopped mentioning it, and {q} has started.")
  };

  function fill(line, w) { return line.replace(/\{(\w+)\}/g, function (m, k) { return w[k]; }).replace(/(^|[.?\u201d] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function asks(line, w) { return (line.match(/\{(\w+)\}/g) || []).every(function (q) { q = w[q.slice(1, -1)]; return q !== undefined && q !== null && q !== ''; }); }
  function tell(list, w) { list = list.filter(function (l) { return asks(l, w); }); return list.length ? fill(G.pick(list), w) : ''; }
  /* A line in the chronicle. e.sky says what it is about, for the picture beside it. */
  function chronicle(k, list, w, p, big) { var t = tell(list, w); if (t) G.log('heaven', t, { who: p ? [p.id] : [], big: !!big }).sky = k; return t; }
  function about(o, pre, p) { var f = p.sex === 'f'; o[pre + 'he'] = f ? 'she' : 'he'; o[pre + 'his'] = f ? 'her' : 'his'; o[pre + 'him'] = f ? 'her' : 'him'; }
  function hand() { return G.pick(['a spoon', 'a wet shirt', 'an armful of sticks', 'half an apple', 'one shoe', 'a bowl of soup', 'a stone'].concat(G.S.known.hand_axe ? ['an axe'] : [], G.S.known.basket ? ['a basket'] : [], G.S.known.bread ? ['a loaf of bread'] : [], G.S.known.bone_needle ? ['a needle and no thread'] : [])); }
  function red() { return G.pick(['a ripe berry', 'an ember', 'autumn leaves'].concat(G.S.known.brick ? ['an old brick'] : [], G.S.known.pot ? ['a clay pot'] : [], G.S.known.copper ? ['a copper pan'] : [], G.S.known.iron ? ['rust'] : [])); }
  function cue() { return ['when the first leaves are out', 'when the nights are warm', 'when the leaves turn', 'when the water freezes'][G.date().season]; }
  /* Who stands in the sentences: the one who saw it, somebody beside them, somebody old, somebody small. */
  function cast(f, town, more) {
    var S = G.S, w = Object.assign({}, more), all = S.people.filter(function (p) { return p.town === town.id && p !== f && !p.at && !p.guest; }), q = G.pick(all.filter(function (p) { return G.age(p) >= 14; }).concat([null]).slice(0, Math.max(1, all.length))), l;
    w.town = low(town.name); w.num = G.pick(['twelve', 'thirty', 'forty', 'fifty-one', 'sixty', 'a hundred and three']); w.thing = w.thing || hand(); w.red = red(); w.cue = cue();
    w.north = latOf(town) < 0 ? 'south' : 'north'; w.North = G.cap(w.north);
    if (f) { w.f = f.name; about(w, '', f); }
    if (q) { w.q = q.name; w.he2 = q.sex === 'f' ? 'she' : 'he'; }
    l = S.towns.filter(function (t) { return t !== town; }); if (l.length) w.other = low(G.pick(l).name);
    return w;
  }
  /* Somebody still alive who has seen one before, and how old they were. */
  function witness(k, town) {
    var H = heaven(), old = H.events.filter(function (e) { return e.k === k && e.done && (!e.town || !town || e.town === town.id); })[0], best = null, a;
    if (!old) return null;
    G.S.people.forEach(function (p) { a = G.age(p) - G.since(old.from); if (a >= 6 && !p.at && (!best || G.age(p) > G.age(best))) best = p; });
    return best && G.since(old.from) > 2 ? { o: best.name, ohe: best.sex === 'f' ? 'she' : 'he', age: Math.floor(G.age(best)), then: Math.floor(G.age(best) - G.since(old.from)), who: best } : null;
  }
  function nameFor(k, w) {
    var H = heaven(), l = CALL[k].map(function (s) { return s.split('/'); }).filter(function (s) { return asks(s[0], w) && !H.events.some(function (e) { return e.name === fill2(s[0], w); }); }), s = l.length ? G.pick(l) : [G.pick(CALL[k]).split('/')[0] + ', Again'];
    return [fill2(s[0], w), s[1] || 'the Year of ' + fill2(s[0], w)];
  }
  function fill2(line, w) { return line.replace(/\{(\w+)\}/g, function (m, k) { return w[k]; }); }

  /* ================================================================ how they take it */
  function outside(p) { return !p.at && !p.in && p.pose !== 'sleep' && G.age(p) >= 5; }
  /* Whoever is outside with their eyes open, the curious first. By night, if everybody is in, somebody who could not sleep. */
  function first(town) {
    var best = null, top = -1;
    G.S.people.forEach(function (p) {
      if (p.at || G.age(p) < 8 || (town && p.town !== town.id)) return;
      var s = (outside(p) ? 3 : 0) + p.trait.curious * 2 + (p.act && p.act.type === 'stars' ? 2 : 0) + Math.min(1, (p.gazed || 0) * 0.04) + G.rnd() * 2; if (s > top) { top = s; best = p; }
    });
    return best;
  }
  /* How much somebody leans toward signs: js/49-morals.js knows better, if it is there. */
  function leans(p) {
    if (G.age(p) < 16) return 0;
    var f = p.faith && G.byId(G.S.faiths || [], p.faith.id), m = p.moral;
    return (p.outlook === 'hidden' ? 1 : 0) + (m ? (m.hidden || 0) / 90 : 0) + (f && (f.leans === 'hidden' || /sy_(star|moon|dream)/.test(f.symbol)) ? p.faith.depth / 160 : 0) + (p.wonder || 0) / 220 + G.hash(p.id, 5, 97) * 0.5 - p.trait.curious * 0.2;
  }
  var STRONG = { comet: 12, eclipse: 20, redmoon: 6, shower: 4, lights: 10 }, ICON = { comet: 'sky_comet', eclipse: 'sky_eclipse', redmoon: 'sky_redmoon', shower: 'sky_shower', lights: 'sky_lights' };
  G.skyIcon = function (k) { k = ICON[k]; return G.art && G.art.icons && G.art.icons[k] ? k : 'ui_star'; };
  function stir(e, share) {
    var S = G.S, M = MIND[e.k], by = {}, n = STRONG[e.k] * (e.storm ? 2 : e.k === 'shower' ? 0.3 : 1) * (e.gray ? 0.6 : 1), seer = null, best = 0.62, yearly = e.k === 'shower' && !e.storm;
    S.people.forEach(function (p) {
      var a = G.age(p), t = p.trait, fear, l;
      if (a < 5 || (e.town && p.town !== e.town) || (e.k !== 'eclipse' && !outside(p) && !p.at && !G.chance(share === undefined ? 0.55 : share))) return;
      G.wonder && G.wonder(p, 'stars', n * (p.at ? 1 : outside(p) ? 1 : 0.6));
      fear = t.careful * 0.6 - t.curious * 0.4 + (a < 11 ? 0.15 : 0) + G.rnd() * 0.5; if (e.k === 'shower') fear -= 0.2;
      if (fear > 0.5) { p.need.joy = Math.max(0, p.need.joy - 9); p.need.company = Math.max(0, p.need.company - 22); } else p.need.joy = Math.min(100, p.need.joy + 14);
      if (p.at) return;
      l = by[p.town] = by[p.town] || { glad: [], afraid: [], child: [] }; l[a < 12 ? 'child' : fear > 0.5 ? 'afraid' : 'glad'].push(p);
      fear = leans(p) + G.rnd() * 0.3; if (fear > best) { best = fear; seer = p; }
    });
    S.towns.forEach(function (T) {
      var l = by[T.id], many = !!l && l.glad.length + l.afraid.length + l.child.length; if (!many) return;
      ['glad', 'afraid', 'child'].forEach(function (m) { var p = l[m].length && G.chance((many > 5 ? 0.8 : 0.5) * (yearly ? 0.25 : 1)) ? G.pick(l[m]) : null; if (p && p !== seer && G.note) say1(p, e, M[m]); });
    });
    /* One of them takes it for a sign. Nobody asks for proof. */
    if (seer && G.note && !e.omen && yearly) { if (G.chance(0.15)) say1(seer, e, M.sign); } else if (seer && G.note && !e.omen) { say1(seer, e, M.sign); e.omen = { by: seer.id, byName: seer.name, town: seer.town }; if (G.sway) G.sway(seer, 'sky', 3); }
  }
  function say1(p, e, list) { var t = tell(list, cast(p, G.town(p.town), { n: e.name })); if (t) G.note(p, 'feeling', G.skyIcon(e.k), t, '', null); }

  function begin(e) {
    var S = G.S, H = heaven(), T = e.town ? G.town(e.town) : null, f = first(T), w, seen, name, list, r, big = true, year = G.date().year;
    e.on = 1; if (!f) return;
    T = T || G.town(f.town); w = cast(f, T, {}); e.by = f.id; e.byName = f.name;
    if (e.k === 'eclipse') { w.n = ''; chronicle(e.k, e.gray ? SAY.biteGray : SAY.bite, w, f); G.emit('heaven', { k: e.k, what: 'begins', event: e }); return; }
    seen = witness(e.k, e.town ? T : null);
    if (e.k === 'shower' && !e.storm) {                                        // most years they are only a good reason to stay out late
      H.falls = H.falls || {}; r = H.falls[e.i] = H.falls[e.i] || { n: 0 };
      if (e.rate > 0.3) r.n++;
      if (r.name) { e.name = r.name; list = null; } else if (e.rate > 0.3 && r.n >= 4 && G.chance(0.6)) { name = nameFor('shower', w); r.name = e.name = name[0]; list = SAY.showerNamed; } else { e.name = ''; list = e.rate > 0.3 && r.n < 2 ? SAY.shower : null; big = false; }
    } else {
      name = nameFor(e.storm ? 'storm' : e.k, w); e.name = name[0];
      list = e.storm ? SAY.storm : seen && (e.k !== 'comet' || G.since(H.events.filter(function (q) { return q.k === 'comet' && q.done; })[0].from) > 9) && G.chance(0.7) ? SAY[e.k + 'Again'] || SAY[e.k] : SAY[e.k];
      big = e.k !== 'redmoon' || !seen;
      if ((e.k === 'comet' || e.storm) && !H.years[year]) w.y = H.years[year] = name[1];
      if (e.k === 'lights') { r = H.events.filter(function (q) { return q !== e && q.k === 'lights' && q.town === e.town && q.name; }).pop(); if (r && G.since(r.from) < 6) { e.name = r.name; list = null; } }      // where they come every winter, one gets used to them
    }
    if (seen) Object.assign(w, seen); w.n = e.name;
    if (list) chronicle(e.k, list, w, f, big);
    if (e.name || list) stir(e); else S.people.forEach(function (p) { if (outside(p) && G.wonder) G.wonder(p, 'stars', 0.8); });
    G.emit('heaven', { k: e.k, what: 'begins', event: e, quiet: !list });
  }
  function end(e) {
    var S = G.S, f = person(e.by) || first(), w; e.done = 1; e.until = Math.min(e.until, S.tick);
    if (e.k === 'eclipse') dark = null;
    if (e.k === 'comet' && f) { w = cast(f, G.town(f.town), { n: e.name, y: heaven().years[G.date(e.from).year] }); chronicle(e.k, SAY.cometEnds, w, f); }
    if (!e.name || (e.k === 'shower' && !e.storm)) heaven().events.splice(heaven().events.indexOf(e), 1);
    G.emit('heaven', { k: e.k, what: 'ends', event: e });
  }

  /* The sun goes out. n: ticks since the first touch. */
  function dim(e, n) {
    var S = G.S, H = heaven(), f, T, w, seen, name, year;
    if (n === 34) hush(e);
    else if (n === 62) {                                                      // it is dark
      f = person(e.by) || first(); if (!f) return;
      T = G.town(f.town); w = cast(f, T, {}); seen = witness('eclipse'); name = nameFor('eclipse', w); year = G.date().year; e.name = name[0]; w.n = e.name; if (!H.years[year]) w.y = H.years[year] = name[1]; if (seen) Object.assign(w, seen);
      chronicle(e.k, e.gray ? SAY.eclipseGray : seen ? SAY.eclipseAgain : SAY.eclipse, w, f, true);
      S.towns.forEach(function (t) { (t.animals || []).forEach(function (a) { a.st = 'stand'; a.run = 0; a.t = S.tick + G.int(40, 70); a.calm = S.tick + 40; }); });
      stir(e, 1);
    } else if (n === 101) S.people.forEach(function (p) { if (outside(p) && G.chance(0.3)) { G.fx('star', p.x, p.y - 1); p.need.company = Math.min(100, p.need.company + 12); } });
  }
  /* Everybody who can puts down what they are doing and looks up. Some would rather be inside. */
  var BUSY = { sleep: 1, fight: 1, hide: 1, care: 1, heal: 1, leave: 1, watch: 1 };
  function hush(e) {
    var S = G.S;
    S.people.forEach(function (p) {
      var a = G.age(p), home; if (a < 3 || !outside(p) || !p.act || BUSY[p.act.type] || p.act.busy) return;
      home = p.home && G.byId(S.builds, p.home);
      if (p.trait.careful > 0.66 && p.trait.curious < 0.55 && home && home.town === p.town && G.dist(p.x, p.y, home.x, home.y) < 16 && G.chance(0.7)) set(p, 'afraid', 'Running inside', [['go', home.x, home.y, home.w, home.h, 1], ['do', 'enter', home.id], ['pose', 'sit', 40], ['do', 'leave']]);
      else set(p, 'stars', e.gray ? 'Looking for the sun' : 'Looking up at the dark sun', [['pose', 'think', 58 + G.int(0, 22)]]);
      if (G.chance(0.3)) p.say = { icon: G.skyIcon('eclipse'), until: S.tick + G.int(26, 50), kind: 'think' };
    });
  }
  function set(p, type, label, steps) { var t = G.hereTown && G.hereTown(), own = G.townOf(p); if (own !== t) G.enterTown(own); G.release(p); p.act = { type: type, label: label, steps: steps, i: 0, n: 0 }; p.dir = G.chance(0.5) ? 1 : p.dir; if (own !== t && t) G.enterTown(t); }

  /* Falling stars, as they are seen from the ground of the town in view: a quick light on the water and across the dark grass. */
  function sparks(e, t) {
    var T, x, y; if ((t > 30 && t < C.DUSK + 30) || G.S.tick % 11 || !G.chance(0.2 + e.rate * 0.7)) return;
    x = G.range(-13, 13); y = G.range(-8, 8); T = G.town(G.focus); if (G.hereTown && G.hereTown() !== T) G.enterTown(T); if (G.S.sky.kind === 'clear') G.fx('shoot', T.camp.x + x, T.camp.y + y);
  }
  /* For whoever sits in the grass and looks up: how likely one falls right now. */
  G.skyFalls = function () { var e = onNow('shower'); return e ? 0.3 + e.rate * 0.6 : 0.05; };
  function daysOf(e) { return (G.S.tick - e.from) / DAY; }
  /* How much somebody wants to sit outside and look up tonight, instead of going to bed; 0 for most people on most evenings. */
  G.skyPull = function (p) {
    var t = G.date().t, day = G.date().days, T, e, odd; if (p.gazeDay === day || p.sick || p.guest || t < C.DUSK + 20 || t > C.NIGHT + 56) return 0;
    T = G.townOf(p); e = onNow('lights', T) || onNow('redmoon') || onNow('shower') || onNow('comet');
    if (!e || (e.k === 'shower' && e.rate < 0.3)) {                          // an ordinary night: now and then somebody curious. Where nothing up there has a name yet, more often
      if (t > C.NIGHT + 24) return 0; odd = G.signsOf(T).length < 2 ? 0.3 : 0.012 + p.trait.curious * 0.05 + (p.wonder > 50 ? 0.02 : 0); return G.age(p) >= 7 && p.need.rest > 20 && G.hash(p.id, day, 71) < odd ? 104 + p.trait.curious * 10 : 0;
    }
    if ((e.k === 'comet' && daysOf(e) > 2.5) || (e.k === 'shower' && !e.storm)) if (G.hash(p.id, day, 73) > 0.1 + p.trait.curious * 0.18) return 0;      // what comes back every night, or every year, does not get everybody out of the house
    return (e.k === 'comet' ? 68 : e.k === 'shower' ? 70 + e.rate * 10 : 78) + p.trait.curious * 26 - p.trait.careful * 8;
  };

  /* ================================================================ what comes after
     Something always does. One of them had said so, and now has something to point at. Only once for every sign, and never without somebody who shrugs. */
  function sinceWord(e) { var d = (G.cal() - G.cal(e.from)) / DAY; return d < 2.5 ? 'right after' : d < 12 ? 'a few days after' : d < 40 ? 'not long after' : d < 100 ? 'a season after' : 'in the year of'; }
  function link(kind, slots, odds, who) {
    if (!G.S || !G.S.sky2 || !G.S.sky2.events) return;
    var l = G.S.sky2.events, i, e, w, o;
    for (i = l.length - 1; i >= 0 && i > l.length - 9; i--) {
      e = l[i]; if (!e.omen || e.after || !e.name || !G.chance(odds) || G.since(e.from) > 0.6) continue;
      o = person(e.omen.by); if (!o || o.id === who) return;
      w = cast(null, G.town(o.town), Object.assign({ n: e.name, w: o.name, after: sinceWord(e) }, slots)); if (w.q === o.name || w.q === slots.m || w.q === slots.c) delete w.q;
      if (chronicle(e.k, LATER[kind], w, o)) e.after = 1; return;
    }
  }
  function aftermath(now) {                                                  // and sometimes nothing does
    heaven().events.forEach(function (e) {
      if (!e.omen || e.after || G.since(e.from) < 1) return; e.after = 1; var o = person(e.omen.by), w; if (!o || G.since(e.from) > 1.5 || !/comet|eclipse/.test(e.k)) return;
      w = cast(null, G.town(o.town), { n: e.name, w: o.name }); if (w.q === o.name) delete w.q; chronicle(e.k, LATER.nothing, w, o);
    });
  }
  G.on('death', function (e) { if (e && e.rec) link('death', { d: e.rec.name }, 0.35, e.rec.id); });
  G.on('birth', function (e) { if (e && e.p && e.mom) link('birth', { c: e.p.name, m: e.mom.name }, 0.3); });
  G.on('war', function (e) { if (e && (e.what === 'declared' || e.what === 'begins' || e.what === 'march')) link('war', {}, 0.6); });
  G.on('new', function (e) { var k = e && e.id && !e.again && G.S.known[e.id], it = k && G.item(e.id); if (k && it) link('make', { thing: G.nameOf(e.id).charAt(0).toLowerCase() + G.nameOf(e.id).slice(1).replace(/^the /, ''), was: /[^s]s$/.test(it.name) ? 'were' : 'was', m: k.byName }, 0.12); });
  G.on('arrive', function (e) { if (e && e.p) link('arrive', { c: e.p.name }, 0.35); });

  /* ================================================================ pictures in the stars
     A figure is a few points and the lines between them, as somebody would draw it with a stick in the ashes: x to the right, y up, the way it stands when it is highest. A star is looked for
     near every point, so the picture is in the sky before it has a name. Nothing here is taken from the pictures people see in our own sky.
     figure(id, points, lines, how often, what it is: ways of calling it, and the things it may be, each with what they must know) */
  var FIGURES = [];
  function figure(id, points, joins, weight, what) {
    var F = { id: id, weight: weight, pts: points.split(' ').map(function (p) { return p.split(',').map(Number); }), lines: joins.split(' ').map(function (l) { return [l.charCodeAt(0) - 97, l.charCodeAt(1) - 97]; }), what: [] };
    what.split('; ').forEach(function (s) { var a = s.split(': '); (a[1] || '-').split(', ').forEach(function (q) { var b = q.split('='); F.what.push({ way: a[0], noun: b[0] === '-' ? '' : b[0], need: b[1] || '' }); }); });
    FIGURES.push(F);
  }
  figure('basket', '0,5 8,5 6.4,0 1.6,0 4,9', 'ab bc cd da ae eb', 1.6, 'holds: Basket=basket, Bucket=~bucket, Backpack=~backpack');
  figure('pot', '1.8,0 6.2,0 8,4.4 5.2,8.4 2.8,8.4 0,4.4', 'ab bc cd de ef fa', 1.1, 'holds: Pot=pot, Jar=storage_jar, Jug=~jug, Barrel=barrel, Water Skin=water_skin');
  figure('bowl', '0,4.6 1.8,0 6.2,0 8,4.6', 'ab bc cd', 0.6, 'bowl: Bowl=pot, Cup=~cup, Bowl=~bowl');
  figure('ladder', '0,0 3,0 .3,4 3.3,4 .6,8 3.6,8', 'ac ce bd df ab cd ef', 1.6, 'climb: Ladder');
  figure('tall_ladder', '0,0 2.8,0 .3,3.2 3.1,3.2 .6,6.4 3.4,6.4 .9,9.6 3.7,9.6', 'ac ce eg bd df fh cd ef', 0.8, 'climb: Ladder');
  figure('boat', '0,4 2.6,0 8.4,0 11,4 5,10', 'ab bc cd da ea ed', 1.3, 'boat: Boat=canoe, Boat=sailboat, Boat=ship');
  figure('hull', '0,4 2.6,0 8.4,0 11,4', 'ab bc cd da', 0.7, 'boat: Boat=canoe, Boat=ship; holds: Trough=pen');
  figure('goat', '0,5 7,5 .2,0 7.4,0 9.6,8 12.2,6.8 8.8,10.8', 'ab ac bd be ef eg', 1.7, 'beast: Goat, Deer, Boar, Rabbit, Ewe=pen');
  figure('goats', '0,3.4 4,3.4 .2,0 5.6,5.6 13,3.4 9,3.4 12.8,0 7.4,5.6', 'ab ac bd ef eg fh', 1.2, 'beasts: Goats, Deer, Rabbits, Rams=pen');
  figure('bird', '0,4 4,6.4 8,3.4 12,6.4 16,4 8,-1', 'ab bc cd de cf', 1.3, 'bird: Duck, Swallow, Heron, Bird; hen: -=pen');
  figure('fish', '0,3 4,6 4,0 9,3 12,5.6 12,.4', 'ab bd dc ca de df ef', 1.1, 'fish: -');
  figure('house', '0,0 7,0 7,5 0,5 3.5,9', 'ab bc cd da de ce', 1.3, 'home: Hut=hut, House=brick_house, House=timber_house, House=modern_house, School=school, Granary=granary');
  figure('axe', '0,0 2.6,5 5,10 1.4,11.6 8,8.4', 'ab bc cd ce', 1.3, 'tool: Axe=hand_axe, Hammer=~hammer, Pick=stone_pick, Hoe=hoe, Shovel=~shovel, Torch=torch');
  figure('spoon', '0,1 3,-1.4 4,2.4 8,4 12,6', 'ab bc ca cd de', 0.9, 'tool: Spoon=pot, Ladle=~ladle, Spoon=~spoon; bowl: Ladle=~ladle');
  figure('spear', '0,0 5,3.4 10,6.8 7.4,7.6 9.2,4', 'ab bc cd ce', 0.9, 'point: Spear=wooden_spear, Arrow=bow, Digging Stick=digging_stick');
  figure('needle', '0,0 5,3 10,6 11.6,8.6 13,6.6', 'ab bc cd de ec', 0.7, 'sew: Needle=bone_needle');
  figure('hook', '3,10 3,5 3.4,1 0,-.6 -2.4,2', 'ab bc cd de', 0.8, 'hook: Hook=fish_hook; tool: Sickle=sickle');
  figure('question', '0,8 3,10 5.4,7.4 3,4.6 2.8,1.6 2.6,-2.4', 'ab bc cd de', 0.6, 'ask: -');
  figure('ring', '2,0 6,0 8,3.5 6,7 2,7 0,3.5', 'ab bc cd de ef fa', 1, 'circle: -; round: Wheel=wheel, Ring=gold_ring; well: -=well');
  figure('wheel', '2,0 6,0 8,3.5 6,7 2,7 0,3.5 4,3.5', 'ab bc cd de ef fa ga gc ge', 0.6, 'round: Wheel=wheel; tool: Shield=shield; circle: -');
  figure('tree', '4,0 4,4.6 0,6 1.6,9.6 6.4,9.6 8,6', 'ab bc bd be bf', 1.2, 'tree: -');
  figure('flame', '3,0 0,3.6 2,6 3.4,10.6 6,4', 'ab bc cd de ea', 1, 'flame: -=campfire');
  figure('hand', '4,0 0,5.4 2.4,8.6 5,9.4 7.6,7.6 9.4,2.6', 'ab ac ad ae af', 1.2, 'hand: -');
  figure('person', '3,11 3,7.6 3,4 -.6,5.4 6.4,10 1,0 5,0', 'ab bc bd be cf cg', 1.5, 'person: -');
  figure('dancer', '3,11 3,7.6 3,4 -1,9.8 7,10 -.4,.8 5.6,1.6', 'ab bc bd be cf cg', 0.7, 'dance: -');
  figure('bent', '6,7.4 2.4,7.8 0,4.6 .6,0 6.4,4 7.4,0', 'ab bc cd be ef', 1.1, 'bent: -');
  figure('sleeper', '0,1.6 3.4,0 7.6,.4 9.8,3.4 12.6,.2', 'ab bc cd de', 1.1, 'sleep: -');
  figure('pair', '0,9 .4,4.4 -1.4,0 8,9 7.6,4.4 9.4,0 4,6', 'ab bc de ef ag dg', 1.2, 'pair: -');
  figure('chair', '0,0 0,4.6 4.8,4.6 4.8,0 -.6,10', 'ab bc cd be', 1, 'seat: Chair=~chair, Stool=~stool, Chair=hut');
  figure('table', '0,5 11,5 1.6,0 9.4,0 5.5,7.4', 'ab ac bd', 0.8, 'table: Table=hut; seat: Bench=~bench');
  figure('bed', '0,4.6 .4,1.8 10,1.8 10,0 .4,0', 'ab bc cd be', 0.8, 'bed: -=leaf_bed');
  figure('road', '0,0 3,2.6 6.4,2 9,5 12.4,4.8 15,8', 'ab bc cd de ef', 1.3, 'road: -');
  figure('row', '0,0 4,.5 8,.9 12,1.4', 'ab bc cd', 0.7, 'row: -');
  figure('long_row', '0,0 3.6,.7 7.2,1 10.8,1.7 14.4,2', 'ab bc cd de', 0.6, 'row: -');
  figure('comb', '0,5 4,5 8,5 .2,0 4.2,0 8.2,0', 'ab bc ad be cf', 1, 'teeth: Comb=~comb, Rake=~rake; gate: -=pen; loom: -=loom; net: -=net; fence: -');
  figure('open_arms', '4,0 4,5 0,5.6 8,5.2 4,11', 'ab be bc bd', 0.8, 'arms: -; scare: -=field');
  figure('mill', '4,4 0,1 7.4,0 8,7.4 .8,8', 'ab ac ad ae', 0.7, 'cross: -; mill: -=windmill');
  figure('kite', '3,10 0,6 3,0 6,6 4.4,-4', 'ab bc cd da ce', 0.9, 'kite: Kite=~kite, Leaf');
  figure('hills', '0,0 3,5.6 5.6,2.4 9,8 12.4,0', 'ab bc cd de', 1, 'hills: -');
  figure('tower', '0,0 4.4,0 3.8,8 .6,8 2.2,11.6', 'ab bc cd da de ce', 0.8, 'tower: Tower=watchtower, Chimney=oven, Tower=clock_tower, Tower=lighthouse');
  figure('bow', '0,0 3,3 4,6.4 3,9.8 0,12.6', 'ab bc cd de', 0.8, 'curve: -; bow: -=bow; bridge: -=bridge');
  figure('lantern', '3,11 3,8 .4,5 5.6,5 1.4,0 4.6,0', 'ab bc bd ce df ef', 0.9, 'lamp: Lantern=lantern, Lamp=candle; bell: -=bell; basketful: -=basket');
  figure('sheaf', '0,0 2,5 4.4,9.4 .2,8.4 5,5.6 7.4,12', 'ab bc cf bd be', 0.9, 'grain: -=field');

  /* What it is called, and the story that goes with it. {N} the thing, {n} the same inside a sentence, {an} with its article; {d} somebody who has died, {dhe} {dhis} {dhim}; {m} whom they live with; {k} a child,
     {khim}; {q} a neighbor; {house} a building that stands there; {one} and {two} the first two people of all; {count} how many stars. A line that asks for somebody who is not there is left out. */
  var WAYS = {
    holds: "the Broken {N}/The bottom had fallen out of {his} best {n} that morning. There it was again, higher up and just as broken.|the Empty {N}/{f} had come home that day with nothing at all. {he} looked up, and somebody else had, too.|the Leaking {N}/{f} had been patching {an} all week. What runs out of this one, {he} says, are the small stars below it.|{f}'s {N}/{f} had lost {an} by the water that summer, and was glad to see where it had got to.|the {N} Nobody Carried Home/It hangs so low over the trees that {f} got up to fetch it.|the Upside-Down {N}/By morning it has turned all the way over. {f} sat up with it once to see whether anything falls out.|the Full {N}/There are more stars in it than anywhere around. {f} says: berries.|the Heavy {N}/It took all night to cross the sky. {f} had carried one just like it, and knew why.|{d}'s {N}/{d} never went anywhere without one. {f} says that this has not changed.",
    bowl: "the Empty {N}/{f} had had a second helping in mind.|the {N} That Is Never Full/The moon went right through it that night and did not stay.|the {N} for Guests/It stands there and nobody touches it. {f} says that somebody is expected.|the Clean {N}/{f} had licked {his} own just like that, and felt watched.",
    climb: "{f}'s {N}/{f} had gone up and down all day with armfuls of thatch. That night there was one more, and {he} did not have to climb it.|the {N} to Nowhere/Its foot stands over {town}, and its top leans on nothing. {f} says that somebody must have had a reason.|the {N} With the Bad Rung/{f} had fallen out of a tree that week, and knew the trouble with this one at a glance.|the Forgotten {N}/{f} says that somebody left it leaning there and will be wanting it back.|the Long {N}/{q} asked who would need one as long as that. {f} said: somebody short.|{d}'s {N}/{f} says that {d} went up it and did not look down once.",
    boat: "the {N} Without Oars/{f} watched it drift over {town} all night. It got to the other side all the same.|the {N} That Came Back Alone/It comes up empty out of the trees. {f} always looks twice, to be sure.|{f}'s {N}/{f} had been promised a place in a boat since spring. Up there, {he} says, nobody can say that it is full.|the Patched {N}/{f} had been at one with resin all day, and it still let the light through.|the {N} on Dry Land/It never gets any closer to the water. {f} knows somebody like that.|{d}'s {N}/{d} always sat at the front. {f} says that you can see it from the way it leans.",
    beast: "the {N} That Got Away/{f} had followed {an} since morning and come home without it. It was standing up there, looking back.|the {N} Looking Back/It walks over {town} from one side to the other every night, and every night, says {f}, it has second thoughts.|the Lame {N}/One of its legs is shorter than the others. {f} took off {his} own shoe and found a stone in it.|the {N} on the Roof/It stands right on top of {house} in the evening. {f} went out twice to chase it down.|the Stubborn {N}/{f} watched it for half the night, to see which of them would give up first. It was {f}.|the Old {N}/It is slow to come up and slow to go down, and it knows the way. {f} says that this is what getting old is for.|the {N} Nobody Owns/Two people had quarreled all day about whose it was. {f} pointed up and told them to have that one.|the {N} in the Garden/{f} had planted something that day and does not want to talk about it.",
    beasts: "the Two {N}/They stand nose to nose, and neither gives way. {f} had spent the day between two just like them.|the Quarreling {N}/On some nights, {f} says, they stand a little closer together. {he} has hopes.|the {N} Who Made Up/They had been at it all evening down here as well, and then it was quiet. {f} looked up to see whether it was quiet everywhere.|the {N} at the Gate/Each of them lets the other go first. {f} says that they will be there until spring.",
    bird: "the Late {N}/The others had flown long ago. {f} heard one more go over in the dark, looked up, and there it was.|the {N} That Stayed/In the cold months all the others leave. This one was still there when {f} went out for wood.|the Tired {N}/It flies all night and never gets past the hill. {f} had walked a long way that day and could tell.|the {N} With One Wing/It goes around in a circle, and now {f} knows why.|the {N} on the Wind/{f} saw it hang there without moving a feather, and stood the same way until {q} asked what was wrong.",
    hen: "the Hen That Could Fly/{f} says that it gives the others something to think about.|the Hen on the Roof/Somebody had left the pen open. {f} found eleven of them that night, and then this one.",
    fish: "the One That Got Away/When {f} tells it, {he} holds {his} hands this far apart. The stars are a little farther apart than that.|the Dry Fish/It has never once been in the water. {f} says that it seems used to it.|the Fish {f} Did Not Catch/{f} will not talk about it. {q} will, if you ask.|the Big Fish/It jumps over {house} once a night. {f} sat very still, so as not to scare it.|the Patient Fish/{f} had stood in the river all day with a sharp stick. Something up there had been watching, and seemed pleased.",
    home: "the {N} With No Door/{f} looked for the door for a long time. {he} thinks that it may be around the back.|the Open {N}/One wall is missing, and {f} says: good, then nobody has to knock.|{d}'s House/{f} says that {d} always wanted one with a view.|the Unfinished {N}/They had run out of wood that day with half a roof to go. {f} lay down beside it and saw that it happens to others.|the {N} Where Nobody Sleeps/There is a light on in it all night. {f} could not sleep either.|the Roof That Never Leaks/It had rained into {his} bed for three nights. Then it cleared, and {f} saw a better one.",
    tool: "the Lost {N}/{f} had looked for {his} {n} for two days. {he} found it the moment {he} lay down, and out of reach.|the Borrowed {N}/{f} says that {q} knows very well whose it is.|the {N} Nobody Gave Back/All of {town} can see it, says {f}, so nobody can say that they do not know where it is.|the Good {N}/There is one in every house, and nobody else may touch it. {f} put this one where it is safe.|the {N} Left Out in the Rain/{f} remembered it in the middle of the night, went out to get it, and did not come back in for hours.|{d}'s {N}/{d} had one and never lent it to anybody. {f} says that {dhe} has not changed.|the Blunt {N}/{f} had been at it since morning with one just like that.",
    point: "the Crooked {N}/{f} held {his} own against it and felt better.|the {N} That Missed/It has been on its way ever since. {f} says that the deer has stopped worrying.|the Long {N}/It points at the place where the sun comes up, a little wrong. {f} says that nobody is perfect.|{d}'s {N}/{f} knew it by the bend in it. {d} always said that the bend was the point.",
    sew: "the Big Needle/It goes in behind one hill and comes out over the other. By morning, says {f}, it has the whole night sewn up.|the Needle in the Dark/{f} had dropped one by the fire and was looking for it on {his} knees. {q} said: look up.|{d}'s Needle/{d} mended everything in {town}. {f} says that somebody has to do the clouds.",
    hook: "the Big Hook/{f} sat under it until late, to see what would bite.|the Bent Hook/{f} had bent {his} own on a stone that day, and there it hung, no better.|the Hook in the Ceiling/{f} says that everything else up there is hanging from it, and that nobody should touch it.",
    ask: "the Question/It is only {count} stars, but {f} says that it keeps asking.|the Listening Ear/{f} said something to it, very quietly. {he} will not tell what, and says that it was a private talk.",
    round: "the Lost {N}/{f} says that it came off somewhere up there, and that nobody has noticed yet.|the {N} That Rolled Away/It goes over {town} every night, and nobody ever runs after it.|the Big {N}/{f} looked through it for a long time. On the other side, {he} says, it is much the same.",
    circle: "the Ones Around the Fire/There are {count} of them in a circle and nothing in the middle. {f} says that the fire has gone out and they have not noticed.|the Long Evening/They had sat in a circle until late, talking. {f} lay down, and up there they were still at it.|the Hole in the Roof/{f} says that this is where the warm air goes.",
    well: "the Deep Well/{f} says that whoever looks into it long enough sees somebody looking back.|the Well at the Top/{f} asked how they get the water down. {q} pointed at the river.",
    tree: "the Bare Tree/{f} saw it through the branches of an old oak, and for a while could not tell which of them was whose.|the Upside-Down Tree/Its roots are on top. {f} says that it depends on where you stand.|{d}'s Tree/They had planted one for {d} that year. {f} says that this is the same one, later.|the Tree Nobody Planted/{f} had put twenty in the ground that spring, and this one came up.",
    flame: "the Fire That Stayed In/The rain had put out every fire in {town}. When it cleared, {f} saw that one was left.|the Little Flame/It flickers when it is cold. {f} held both hands around it.|the First Fire/{one} says that the first one looked just like that, and that it hissed.|the Fire Somebody Left On/{f} wanted to go and put it out before anybody went to bed.",
    lamp: "the Forgotten {N}/{f} says that somebody put it down there to have a hand free, and walked on.|the {N} in the Window/{f} came home late over the hill and walked toward it for a while before {he} noticed.|the {N} on the Hill/It hangs over the hill until everybody is home. {f} was the last one that night.",
    hand: "the Open Hand/{f} held up {his} own against it. It fits.|the Hand That Waves/{f} waved back. {q} saw it and has not said anything.|{d}'s Hand/{d} used to point at things with the whole hand. {f} says that {dhe} still does.|the Hand With the Cold Fingers/{f} had been washing clothes in the river that day, and felt for it.",
    person: "the One Who Waves/{f} waved back, to be polite.|the One Who Forgot Something/It stands there with its arms out, {f} says, like {m} every morning.|the Tall Stranger/It came over the hill without a sound. {f} had put a bowl out before {he} saw how far away it was.|the One Who Would Not Go to Bed/{f} showed it to {k}, who was up far too late, to make a point. It did not work.|{d} Walking/{f} knew {dhim} by the way {dhe} holds {dhis} head.|the Late One/It comes up long after the others. {f} says that it is always the same ones.|the One Who Said No/{f} says that you can tell from the shoulders.",
    dance: "the Dancer/{f} had been asked to dance that evening and had said no. {he} has been sorry since.|{d} Dancing/Nobody ever saw {d} dance but {f}, once, behind {house}. It looked like that.|the One Who Cannot Hold Still/{f} says that it had been {k} all day down here, and that it was somebody else's turn now.",
    bent: "{d} Going for Water/{f} saw {dhim} from behind and knew {dhim} at once.|the Old One With the Stick/It takes all night to get across. {f} says that nobody should hurry it.|the Root Digger/It has been looking at the same spot for hours. {f} says that there must be something down there.|the One Who Picks Things Up/{f} had been bending down since sunrise, and felt for it.",
    sleep: "the Sleeper/It is the only one in {town}, says {f}, who has no trouble with it at all.|{d} Asleep/{f} saw it not long after they had buried {d}. {he} had not been able to sleep, and then {he} could.|the One Who Will Not Get Up/{f} says that it looks like {m}. {m} says that it does not.|the Long Nap/It lies down behind {house}, and is still lying there in the morning. {f} has tried it, too.",
    pair: "the Two Neighbors/{f} would not say whom {he} meant.|{one} and {two}/The first two. {f} says that they are holding hands. {q} says that one of them is holding the other back.|the Long Talk/They were at it when {f} went to bed, and they were at it in the morning.|the Dancers/One of them leads, and {f} says that they do not agree on which.|the Two Who Made Up/{f} and {q} had not spoken for a whole moon. Then they both happened to look up.",
    seat: "the Empty {N}/{f} says that it is not empty. It is kept for somebody.|{d}'s {N}/{d} had a place by the door, and nobody sits there. Up there, says {f}, is the other one.|the Crooked {N}/{f} had sat down on {his} and gone right through it. From the ground {he} had a good view.",
    table: "the {N} for Everybody/{f} counted the places. There was room.|the {N} Nobody Cleared/The small stars on it, says {f}, are crumbs.|the Long {N}/{f} says that it reaches from {town} to wherever the others are.",
    bed: "the Short Bed/{f} is tall, and knows one when {he} sees it.|the Unmade Bed/{f} got up in the middle of the night, saw that nobody up there had made theirs either, and went back to sleep.|the Bed Under the Roof/{f} had slept in the rain for a week and was not choosy.",
    road: "the Long Road/{f} had walked since dawn and lay down, and there was the rest of it.|the Way to {other}/{f} says that whoever keeps right under it will get there. {q} tried it, and did.|the River Above/{f} says that it must come down somewhere. They have looked for the place.|the Goat Path/Nothing about it is straight, and it still gets there.|the Thread/{f} had been mending until the light was gone. {he} looked up, and there was the rest of it.|the Smoke/It goes straight up and then thinks better of it. {f} says that there will be wind.|the Way {f} Did Not Take/{f} says that it is only a path, and looked at it for a long time.",
    row: "the Stepping Stones/{f} had crossed the water that evening, and still had wet feet.|the Ducks in a Row/There are {count} of them, and the last one is a little behind. {f} says that there always is one.|the Fence/A post is missing. {f} knows what that means. It means goats.|the Ones Waiting in Line/Nobody knows for what. {f} says that this has never stopped anyone.|the Loose Beads/A string had broken that evening, and {f} had looked for them everywhere but there.",
    teeth: "the Old {N}/It has lost a tooth or two. {f} says that this happens.|the {N} Against the Wall/{f} had left one standing just like that, and walked into it in the dark.|{f}'s {N}/{f} had spent the whole month on one, and there it was, finished.",
    gate: "the Open Gate/It has always been open, says {f}, and somebody should tell the goats.|the Gate Nobody Shuts/{f} got up twice that night to look at ours.",
    loom: "the Loom in the Dark/Whoever sits at it has been at the same cloth since the beginning. {f} says that it is coming along.|the Unfinished Cloth/{f} had lost the pattern that evening and found it again up there, more or less.",
    net: "the Torn Net/Everything falls through it, says {f}, except those {count}.|the Net Nobody Pulled In/{f} had left one out in the river and remembered it in bed.",
    fence: "the Gap in the Fence/{f} knows what it means. It means goats.|the Three Posts/They had set posts all day, and {f} says that some of those up there are straighter.",
    arms: "the One With Open Arms/{f} says that it is nice to be expected.|the Parting of the Ways/{f} had stood at one that day, and had not been sure about any of them.",
    scare: "the Scarecrow/The birds do not mind it. {f} says that they do not mind ours either.|the Scarecrow at Night/{f} came home over the field and said good evening to the wrong one.",
    cross: "the Crossed Sticks/{f} had laid the fire that night and it would not catch. {he} lay down beside it.|the Meeting Place/Four ways lead to it. {f} says that somebody ought to put up a fire there.|the Spider/{f} had thought that it was on {his} own nose.",
    mill: "the Other Windmill/It goes around once every night. {f} says that it must be very fine flour.",
    kite: "the Loose {N}/{k} had lost something to the wind that day and was not to be comforted. {f} showed {khim} where it was.|the {N} That Never Comes Down/{f} lay under it half the night with one hand out.|the Last {N}/All the others were gone by then. {f} says that it is not stubborn, only high up.",
    hills: "the Bad Teeth/{f} had one that hurt, and was awake anyway.|the Far Hills/Nobody has ever been there. {f} says that this is what is good about them.|the Torn Blanket/{f} had been told to mend one that day, and had gone outside instead.|the Folded Hills/{f} had crossed two that day, and was glad that these are somebody else's.",
    tower: "the {N} Without Stairs/{f} says that whoever built it is still up there.|the Tall {N}/It is the first thing one sees up there on the way home. {f} says that somebody was thinking.|the Leaning {N}/{q} asked how long it would hold. {f} said that it had held until now.",
    curve: "the Lifted Eyebrow/{f} had just said something foolish.|the Bent Branch/Something had been sitting on it a moment ago. {f} says that one can tell.|the Broken Rib/{f} had fallen off a roof that week and knew where it hurts.",
    bow: "the Bow Without a String/Nobody can do any harm with it. {f} says that it is the best one {he} has seen.|the Tired Bow/{f} had shot at a deer all day, and the deer was as well as could be.",
    bridge: "the Old Bridge/It begins behind the trees and ends behind the trees. {f} has not found out what it goes over.|the Bridge for One/{f} met {q} in the middle of ours that day, and neither of them wanted to go back.",
    bell: "the Silent Bell/{f} says that it is ringing all the time, and only very far away.|the Bell for Supper/{f} was hungry.",
    basketful: "the Lantern of Berries/{f} says that something so round has to be good for something.|the Hanging Basket/{f} had hung the food up out of reach of the goats, and somebody else had had the same idea.",
    grain: "the Full Ear/It hangs to one side because it is heavy. {f} says that this is how one knows a good year.|the Last Sheaf/Somebody forgot it in the field. {f} would have gone back for it.|the First Green/It was still winter when {f} saw it. {he} went to look at the field in the morning, just in case."
  };
  /* What somebody who believes in something sees first. */
  var FAITHFUL = lines("{f} belongs to {faith}, and says that it was only a matter of time before it showed.|The others of {faith} came out one by one to look at it, and nobody said that they had told them so.|{f} had been having doubts about {faith} all winter. {he} still has them, but fewer on clear nights."), THEME = { tree: 'tree', star: 'round', moon: 'bowl', sun: 'round', river: 'road', flame: 'flame', hand: 'hand', dream: 'sleep', grain: 'grain', bird: 'bird' };
  /* A second sentence, now and then. */
  var AND = lines("Nobody else saw it until {he} drew it in the ashes.|{q} needed three nights to see it.|{q} still says that it looks like a boot.|Once you have been told, you cannot see anything else.|The children find it first now.|It took {town} a week to agree.|{q} says that one star in it does not belong.|Since then {he} says good night to it.|{q} saw something else entirely, and was too polite to say what.");
  var TOLD = {
    first: lines("{f} lay on {his} back tonight, stopped counting, and saw a picture: {count} stars, as plain as anything. {he} drew it in the ashes until somebody else saw it, too. They call it {n}, and it is the first thing up there that has a name.|There are {count} stars over {town} that belong together. They always did, but nobody had said so before {f}. They are {n} now, and nobody can look up anymore without seeing it."),
    town: lines("{f} has found the first picture that is all {town}'s own: {n}.|The sky over {town} has something in it now that it did not have yesterday. {f} calls it {n}."),
    more: lines("There is a new picture in the stars over {town}. {f} calls it {n}, and {q} needed three nights to see it.|{n} is what {f} calls {count} stars that have always been there.|{f} showed everybody {n} tonight. Now nobody in {town} can look up without seeing it.|{f} says that those {count} stars over {town} are {n}. By the end of the evening nobody argued anymore."),
    glass: lines("{f} went up the star tower to count stars and came down with a name for {count} of them. They are {n} now.")
  };
  var MINE = lines("Saw {n} up there tonight. Cannot stop seeing it now.|Has given {count} stars a name: {n}. They did not object.|Went to bed late and pleased, because of {n}.");
  var CHILD = lines("Showed {k} {n} tonight. {k} says that it is a goat.|Carried {k} outside and pointed at {n}. {k} looked at the finger.|Told {k} who was the first to see {n}. Now {k} wants to find one, too.|Taught {k} to find {n} without pointing. It took until the fire was low.|Told {k} that {n} is there in the daytime, too. {k} has been checking."), OWN = lines("Found {n} tonight without any help.|Knows every picture in the stars by heart, and tells everybody.|Is of the opinion that {n} is a goat.");
  var ROAD = lines("Kept {n} over the left shoulder all night, and came out at the right hill.|Would have walked in a circle without {n}.|Lost the path and found {n}, and after that the path.|Sat down in the middle of nowhere, looked up, and there was {n}, same as at home.");
  /* What settlers say about the pictures they took along. */
  var TOOK = lines("It came along from {home}, where {by} saw it first. It hung over the road the whole way.|On the first evening here everybody looked for it, and there it was, the same as over {home}. {by} was the first who ever saw it.|{by} found it in {home}. {f} says that the best thing about it is that it is here as well.|They brought it along from {home}, and it was the only thing nobody had to carry. {by} saw it first.");
  var RENAMED = lines("In {home} they call it {old}. On the third night here {f} called it something else, and it stayed that way.|The same {count} stars are {old} in {home}. {f} says that from here one sees better what it is.|It came along from {home} as {old}. Nobody here had ever liked the name, and it took a long walk for {f} to say so.|{by} called it {old}, back in {home}. {f} says that one may think again.");
  Object.keys(WAYS).forEach(function (k) { WAYS[k] = lines(WAYS[k]).map(function (s) { s = s.split('/'); return { name: s[0], story: s[1] }; }); });

  G.signsOf = function (town) { return town ? heaven().signs.filter(function (s) { return s.town === town.id; }) : []; };
  G.signOf = function (id) { return G.byId(heaven().signs, id); };
  function knows(need, town) {
    if (!need) return true; var k;
    if (need.charAt(0) === '~') { need = need.slice(1); for (k in G.S.custom) if (G.S.custom[k].form === need && G.S.known[k]) return true; return false; }
    return need === 'pen' || need === 'field' ? townHas(town, need) : !!G.S.known[need];
  }
  /* The people a story may speak of. */
  function lives(p, town, at) {
    var S = G.S, when = at === undefined ? S.tick : at, w = cast(p, town, {}), kin = G.kin ? G.kin(p) : null, d = null, k, l, gone = function (q, n) { return q.died !== undefined && q.died < when && years(q.died, when) < n; }, f = p.faith && G.byId(S.faiths || [], p.faith.id), one = G.person && S.towns[0].founders && G.person(S.towns[0].founders[0]), two = one && G.person(S.towns[0].founders[1]);
    if (kin) { l = kin.parents.concat(kin.grandparents, kin.partner || [], kin.children, kin.siblings).filter(function (q) { return gone(q, 30); }); if (l.length) d = G.pick(l); }
    if (!d) { l = S.gone.filter(function (q) { return q.town === town.id && q.id !== p.id && gone(q, 12); }); if (l.length) d = G.pick(l); }
    if (d) { w.d = d.name; about(w, 'd', d); w.fresh = years(d.died, when) < 1; }
    w.season = G.date(when).season; if (at !== undefined) { l = ageMates(town, at, p); if (l.length) { k = G.pick(l); w.q = k.name; } else delete w.q; delete w.other; if (one && two && p.id !== one.id && p.id !== two.id && !(one.died < at) && !(two.died < at)) { w.one = one.name; w.two = two.name; } return w; }
    k = p.mate && person(p.mate); if (k && k.town === p.town && !k.at) w.m = k.name;
    k = childOf(p); if (k) { w.k = k.name; about(w, 'k', k); }
    l = S.builds.filter(function (b) { return b.town === town.id && G.item(b.k) && b.h > 1 && !/^(field|pen|site|stock)$/.test(b.k); }); if (l.length) w.house = G.the(G.pick(l).k);
    if (one && two && p !== one && p !== two) { w.one = one.name; w.two = two.name; if (one.died !== undefined) w.oneGone = 1; }
    if (f && p.faith.depth > 25) { w.faith = f.name; w.theme = THEME[f.symbol.slice(3)]; }
    return w;
  }
  function years(a, b) { return (G.cal(b) - G.cal(a)) / (DAY * C.YEAR); }
  /* Everybody who lived in a town at some moment of the past and was old enough to look up. */
  function ageMates(town, at, but) { return G.S.people.concat(G.S.gone).filter(function (q) { return q !== but && q.town === town.id && q.born < at && !(q.died < at) && !(q.arrived > at) && years(q.born, at) >= 9; }); }
  function childOf(p) { var l = G.S.people.filter(function (q) { var a = G.age(q); return a >= 3 && a < 13 && q.town === p.town && !q.at && (q.mom === p.id || q.dad === p.id || (p.kids || []).some(function (id) { return id === q.mom || id === q.dad; }) || (G.dist(p.x, p.y, q.x, q.y) < 7 && !q.in)); }); return l.length ? G.pick(l) : null; }
  function article(n) { return (/^[AEIOU]/.test(n) && !/^(Ewe|One|Uni)/.test(n) ? 'an ' : 'a ') + n.toLowerCase(); }
  function taken(name) { return heaven().signs.some(function (s) { return s.name === name; }); }
  /* Every name that this person could give this figure, and one of them. Whatever is closest to them comes first: what they made themselves, whom they miss, what they believe in. */
  function call(p, F, w) {
    var out = [], sum = 0, r, i;
    F.what.forEach(function (q) {
      if (!knows(q.need, G.town(p.town))) return;
      var made = q.need && (p.made || []).indexOf(q.need) >= 0;
      WAYS[q.way].forEach(function (v) {
        var o = Object.assign({}, w, { N: q.noun, n: q.noun.toLowerCase(), an: q.noun && article(q.noun) }), name, k;
        if (!asks(v.name + v.story, o) || (/First Fire/.test(v.name) && w.oneGone) || (/winter|cold months/i.test(v.story) && w.season !== 3)) return;
        name = fill2(v.name, o); if (taken(name)) return;
        k = (made ? 3 : q.need ? 1.5 : 1) * (/\{d\}/.test(v.name) ? (w.fresh ? 9 : 2.2) : 1) * (/\{(one|two)\}/.test(v.name) ? 1.6 : 1) * (w.theme === q.way ? 4 : 1);
        out.push([k, name, v.story, o, q.way]); sum += k;
      });
    });
    if (!out.length) return null;
    for (r = G.rnd() * sum, i = 0; i < out.length - 1 && (r -= out[i][0]) > 0;) i++;
    return { name: out[i][1], story: out[i][2], w: out[i][3], way: out[i][4] };
  }

  /* Looks for stars that lie the way a figure does. One star is taken for one of its corners, the figure is held up at some size and tilt, and every other corner looks for the star nearest to it. The best of many tries. */
  function trace(town, F, used, at) {
    var field = G.starField(), m = G.skyOver(town, at).m, south = latOf(town) < 0 ? -1 : 1, best = null, there = G.signsOf(town).map(function (g) { return middle(g.stars); }), tries, hold, i, j, k, a, c, up, right, d, near, wide = 0, n = F.pts.length, v, t, size, s, tilt, flip, sum, got, x, y, e, dd, cs, sn;
    function free(q, far) { return there.every(function (o) { return q[0] * o[0] + q[1] * o[1] + q[2] * o[2] < far; }); }
    F.pts.forEach(function (p) { F.pts.forEach(function (q) { wide = Math.max(wide, Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]))); }); });
    function height(i) { return m[6] * field.x[i] + m[7] * field.y[i] + m[8] * field.z[i]; }
    for (tries = 0; tries < 46; tries++) {
      a = G.int(0, BRIGHT - 1); if (used[a] || height(a) < 0.34) continue;
      c = [field.x[a], field.y[a], field.z[a]]; d = Math.sqrt(1 - c[2] * c[2]); if (d < 0.12 || !free(c, 0.93)) continue;
      up = [-c[2] * c[0] / d * south, -c[2] * c[1] / d * south, (1 - c[2] * c[2]) / d * south]; right = [c[1] / d * south, -c[0] / d * south, 0];      // up is toward the pole, right is the way the stars go
      for (near = [], i = 0; i < BRIGHT; i++) {
        d = c[0] * field.x[i] + c[1] * field.y[i] + c[2] * field.z[i]; if (d < 0.84 || used[i]) continue;
        k = 2 / (1 + d); near.push([i, k * (field.x[i] * right[0] + field.y[i] * right[1]), k * (field.x[i] * up[0] + field.y[i] * up[1] + field.z[i] * up[2])]);
      }
      for (hold = 0; hold < 60; hold++) {
        size = (13 + G.rnd() * 15) * RAD; s = size / wide; tilt = (G.rnd() - 0.5) * 0.9; cs = Math.cos(tilt) * s; sn = Math.sin(tilt) * s; flip = G.rnd() < 0.5 ? -1 : 1; v = G.int(0, n - 1); sum = 0; got = [];
        for (j = 0; j < n; j++) {
          x = (F.pts[j][0] - F.pts[v][0]) * flip; y = F.pts[j][1] - F.pts[v][1]; t = x * cs - y * sn; y = x * sn + y * cs; x = t;
          for (dd = 9, e = -1, k = 0; k < near.length; k++) { d = (near[k][1] - x) * (near[k][1] - x) + (near[k][2] - y) * (near[k][2] - y); if (d < dd && got.indexOf(near[k][0]) < 0) { dd = d; e = near[k][0]; } }
          dd = Math.sqrt(dd) / size; if (dd > 0.15) break;
          got.push(e); sum += dd * dd + (field.mag[e] === 3 ? 0.0022 : 0) + (field.mag[e] === 0 ? -0.001 : 0);
        }
        if (got.length < n) continue;
        sum /= n; if (height(got[0]) < 0.2) sum += 0.01;
        if ((!best || sum < best.sum) && free(middle(got), 0.9)) best = { sum: sum, stars: got };
      }
    }
    return best;
  }
  function middle(stars) { var F = G.starField(), o = [0, 0, 0], d; stars.forEach(function (i) { o[0] += F.x[i]; o[1] += F.y[i]; o[2] += F.z[i]; }); d = Math.sqrt(o[0] * o[0] + o[1] * o[1] + o[2] * o[2]) || 1; return [o[0] / d, o[1] / d, o[2] / d]; }
  G.signMiddle = middle;

  var COUNT = ['', '', '', '', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  /* Years between one picture and the next: the first comes soon, the twelfth is a long time in coming. */
  var WAIT = [0, 0.3, 0.9, 1.6, 2.2, 3, 3.6, 4.4, 5.5, 7, 9, 12];
  function see(p, town, at) {
    var H = heaven(), S = G.S, mine = G.signsOf(town), used = {}, w, order, F, i, c, t, story, sign, sum, r, tower = townHas(town, 'star_tower');
    mine.forEach(function (g) { g.stars.forEach(function (k) { used[k] = 1; }); }); w = lives(p, town, at);
    for (i = 0; i < 9; i++) {
      order = FIGURES.map(function (f) { var k = f.weight; if (mine.some(function (g) { return g.shape === f.id; })) k *= 0.15; if (w.theme && f.what.some(function (q) { return q.way === w.theme; })) k *= 3; return [k, f]; });
      for (sum = 0, r = 0; r < order.length; r++) sum += order[r][0];
      for (sum *= G.rnd(), r = 0; r < order.length - 1 && (sum -= order[r][0]) > 0;) r++;
      F = order[r][1]; c = call(p, F, w); if (!c) continue;
      t = trace(town, F, used, at); if (!t) continue;
      c.w.count = COUNT[t.stars.length]; story = fill(c.story, c.w);
      if (w.theme === c.way && G.chance(0.6)) story = tell(FAITHFUL, c.w); else if (story.length < 125 && G.chance(0.5)) story += ' ' + tell(AND, c.w);
      sign = { id: G.id(), name: c.name, shape: F.id, stars: t.stars, lines: F.lines.map(function (l) { return l.slice(); }), by: p.id, byName: p.name, town: town.id, tick: at === undefined ? S.tick : at, story: story.trim() };
      H.signs.push(sign); c.w.n = sign.name; if (at !== undefined) return sign;
      if (mine.length < 5 || G.chance(0.4)) chronicle('sign', H.signs.length === 1 ? TOLD.first : mine.length < 1 ? TOLD.town : tower && G.chance(0.4) ? TOLD.glass : TOLD.more, c.w, p, H.signs.length === 1); else if (G.note) G.note(p, 'feeling', G.skyIcon('sign'), tell(MINE, c.w), '', null);
      p.say = { icon: G.skyIcon('sign'), until: S.tick + 70, kind: 'think' }; p.need.joy = Math.min(100, p.need.joy + 18);
      G.emit('sign', { sign: sign, town: town, by: p }); return sign;
    }
    return null;
  }
  ICON.sign = 'sky_sign';

  /* Somebody has sat in the grass and looked up for a while: js/40-mind.js says so when they get up again. */
  G.lookedUp = function (p) {
    var S = G.S, H = heaven(), town = G.townOf(p), day = G.date().days, mine, last, k, s, t;
    if (p.gazeDay !== day) p.gazed = (p.gazed || 0) + 1; p.gazeDay = day;
    if (plainDark() < 0.4 || S.sky.kind !== 'clear') return;
    mine = G.signsOf(town); last = mine.reduce(function (n, g) { return Math.max(n, g.tick); }, -1e9);
    k = WAIT[Math.min(mine.length, WAIT.length - 1)] * (townHas(town, 'star_tower') ? 0.6 : 1);
    if (mine.length < 13 && G.age(p) >= 7 && (last < -1e8 || G.since(last) >= k) && G.chance((mine.length ? 0.1 : 0.45) + p.trait.curious * 0.24 + (p.wonder || 0) / 420 + Math.min(0.2, p.gazed * 0.015)) && see(p, town)) return;
    if (!mine.length || !G.note) return;
    k = childOf(p); s = G.pick(mine);
    if (k && G.age(p) >= 16 && G.often(0.1)) { t = cast(p, town, { k: k.name, n: s.name }); t = tell(CHILD, t); if (t) { G.note(p, 'feeling', G.skyIcon('sign'), t, '', null); G.bond(p, k, 1.5); k.skill.study = Math.min(100, (k.skill.study || 0) + 0.8); if (G.wonder) G.wonder(k, 'stars', 3); } }
    else if (G.age(p) < 13 && G.often(0.08)) G.note(p, 'feeling', G.skyIcon('sign'), tell(OWN, cast(p, town, { n: s.name })), '', null);
  };

  /* A world from the time before this file: they have looked up all along, only nobody had written it down. H.old: what is still to be remembered, one thing a tick, so that nobody feels a jolt. */
  function remember() {
    var S = G.S, H = heaven(), now = S.tick, back = G.hereTown && G.hereTown(), q, t, l;
    if (!Array.isArray(H.old)) {
      H.old = []; S.towns.slice().sort(function (a, b) { return a.founded - b.founded; }).forEach(function (t) {
        var n = Math.min(5, Math.round(years(t.founded, now) / 9)), i, at; if (t.from !== undefined) H.old.push([t.id, t.founded, 1]);
        for (i = 0; i < n; i++) { at = Math.floor((t.founded + (now - t.founded) * (i + 0.3 + G.rnd() * 0.5) / n) / DAY) * DAY + 372 + G.int(0, 60); if (at < now) H.old.push([t.id, at, 0]); }
      });
    } else if ((q = H.old.shift()) && (t = G.byId(S.towns, q[0]))) {
      if (back) G.enterTown(t); if (q[2]) take(t, G.byId(S.towns, t.from), q[1], 3); else { l = ageMates(t, q[1]); if (l.length) see(G.pick(l), t, q[1]); } if (back) G.enterTown(back);
    }
    if (!H.old.length) delete H.old;
  }
  /* Whoever founds a town takes the pictures along. One or two of them have been called something else by the time the first roof is on. */
  function take(town, home, at, most) {
    var l = home ? G.signsOf(home).filter(function (g) { return g.tick <= at; }).slice(-most) : [], folk = at < G.S.tick ? ageMates(town, at + DAY) : G.S.people.filter(function (p) { return p.town === town.id && G.age(p) >= 14; }), again; if (!l.length || !folk.length) return;
    again = G.shuffle(l).slice(0, l.length > 2 ? G.int(1, 2) : G.int(0, 1));
    l.forEach(function (g, i) {
      var p = G.pick(folk), w = lives(p, town, at < G.S.tick ? at : undefined), n = again.indexOf(g) >= 0, F = FIGURES.filter(function (f) { return f.id === g.shape; })[0], c = n && F ? call(p, F, w) : null, s = Object.assign({}, g, { id: G.id(), town: town.id, root: g.root || g.id, stars: g.stars.slice(), lines: g.lines.map(function (q) { return q.slice(); }) });
      Object.assign(w, { home: low(home.name), by: g.byName, old: g.name, count: COUNT[g.stars.length] });
      if (c) { s.name = c.name; s.by = p.id; s.byName = p.name; s.tick = at; s.renamed = 1; s.story = fill(RENAMED[(i + g.id) % RENAMED.length], w); } else s.story = fill(TOOK[(i + town.id) % TOOK.length], w);
      heaven().signs.push(s);
    });
  }
  G.on('town', function (e) { var t = e && e.town, back = G.hereTown && G.hereTown(); if (!t || t.from === undefined) return; if (back) G.enterTown(t); take(t, G.byId(G.S.towns, t.from), G.S.tick, 9); if (back) G.enterTown(back); });

  /* Whoever knows the pictures walks straighter at night. A little: a day in ten, for those who know many. */
  G.starPace = function (trip) { var n, l, id, i; if (!G.S.sky2 || G.S.sky.kind === 'rain' || G.S.sky.kind === 'snow') return 1; for (n = 0, l = heaven().signs, id = G.town(trip.home).id, i = 0; i < l.length; i++) if (l[i].town === id) n++; return 1 + Math.min(0.12, n * 0.02); };
  G.on('voyage', function (e) {
    var t = e && e.ship, l, p, s; if (!t || e.what !== 'home' || !G.note || !G.S.sky2 || !G.chance(0.3)) return;
    l = G.signsOf(G.town(t.home)); p = l.length && person(G.pick(t.crew)); if (!p || G.age(p) < 14) return;
    s = G.pick(l); G.note(p, 'feeling', G.skyIcon('sign'), tell(ROAD, { n: s.name }), '', null);
  });
  /* The other names of a picture: [{name, town}, ...], from the towns that took it along or were left by those who did. */
  G.signElsewhere = function (g) { var r = g.root || g.id; return heaven().signs.filter(function (s) { return s !== g && (s.root || s.id) === r && s.name !== g.name && G.byId(G.S.towns, s.town); }).map(function (s) { return { name: s.name, town: s.town }; }); };

  G._sky = { again: darkAgain, see: see, start: start, evening: evening, figures: FIGURES, ways: WAYS, words: [SAY, CALL, MIND, LATER] };          // for tests

  /* ================================================================ for everybody else */
  /* What is up there now, over this town or the one in view. grow: how bright the comet is tonight, 0..1. */
  G.skyNow = function (town) {
    var S = G.S, T = town || (G.town && G.town(G.focus)), e = onNow('comet'), r = onNow('redmoon'), s = onNow('shower'), l = onNow('lights', T), t = S.tick % DAY, v;
    if (r) { v = (S.tick - r.from) / (r.until - r.from); v = G.clamp(Math.min(v, 1 - v) * 5, 0, 1); }
    return { comet: e ? { name: e.name, grow: Math.round(Math.sin(PI * G.clamp(e.u, 0.08, 0.95)) * 1000) / 1000, u: e.u, event: e } : null, eclipse: covered(S.tick), redmoon: r ? v : 0, shower: s ? s.rate : 0, lights: l ? 1 : 0, moon: phase(S.tick), sunUp: t >= RISE && t < SET, events: [e, dark, r, s, l].filter(Boolean) };
  };
  /* Where the comet stands: it climbs a little from night to night, and turns with the stars. The corner out of which tonight's stars fall is worked out in the same way. */
  G.cometOver = function (town, tick) {
    var e = onNow('comet'), lat = latOf(town), s = lat < 0 ? -1 : 1, t = (tick === undefined ? G.S.tick : tick) % DAY, u; if (!e) return null; u = e.u;
    return spot(turned(t) - PI + mix([1.02, 0.9, 1.12][e.way], [0.34, 0.5, 0.62][e.way], u), s * mix([-0.26, -0.02, -0.14][e.way], [0.04, -0.2, 0.1][e.way], u), lat);
  };
  G.showerOver = function (town, tick) { var e = onNow('shower'), lat = latOf(town), q; if (!e) return null; q = showers()[e.i]; return spot(turned((tick === undefined ? G.S.tick : tick) % DAY) - PI + q.off, (lat < 0 ? -1 : 1) * q.dec, lat); };
  /* What two people would say to each other about it now: {topic, w: how pressing, slots, after} or null. js/45-talk.js asks. */
  G.skyTalk = function (p, q) {
    var S = G.S, l = heaven().events, i, e, d, g, mine; if (!G.TALK || G.age(p) < 7 || G.age(q) < 7) return null;
    for (i = l.length - 1; i >= 0 && i > l.length - 6; i--) {
      e = l[i]; if (!e.on || !e.name || (e.town && e.town !== p.town)) continue; d = (S.tick - e.from) / DAY; if (d > (e.k === 'comet' && !e.done ? 60 : e.k === 'eclipse' ? 4 : 2) || !G.chance(d < 1.2 ? 0.6 : 0.2)) continue;
      return { topic: 'heaven_' + e.k, w: 11, slots: { sign: e.name }, after: function () { if (G.wonder) G.wonder(q, 'stars', 2.5); if (leans(p) > 0.8 && G.sway) G.sway(q, 'sky', 0.6); } };
    }
    if (G.date().t < C.DUSK - 10 || S.sky.kind !== 'clear' || !G.chance(0.16)) return null;
    mine = G.signsOf(G.townOf(p)); g = mine.filter(function (s) { return s.by === p.id; }).pop() || (mine.length && G.pick(mine)); if (!g) return null;
    return { topic: 'sign', w: g.by === p.id ? 8 : 5, slots: { sign: g.name }, after: function () { if (G.wonder) G.wonder(q, 'stars', 1.5); if (G.age(q) < 20 && q.skill) q.skill.study = Math.min(100, (q.skill.study || 0) + 0.4); } };
  };
  /* "the Year of the Long Star", or null. */
  G.yearName = function (y) { var H = G.S && G.S.sky2; return (H && H.years && H.years[y]) || null; };
})();
