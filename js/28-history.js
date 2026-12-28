/* Garden of Two — one thing after the other. Nobody builds a steam engine before anybody has made a cart. Every invention has a date in the real world, and people here come to
   things in about that order: not to the day, and not everybody to everything, but nobody thinks of a wire while hardly anything is known of what is older than wire. And it takes its
   time. An age is as long as it takes to get used to it.

   G.INV[id].old   how many years ago it was first made, in the real world, as far as anybody knows; never older than what it is made from
   S.pace          how fast history goes in this world: 1 is as it comes, 0.4 is quick, 2.5 is slow. Set when a world begins, and later in the settings */
(function () {
  'use strict';
  var C = G.C, NOW = 2026;

  /* ================================================================ when it really was */
  /* Where the first one of all was something else than what is meant here, or where nobody can say. In years ago. */
  var MEANT = {
    fire_drill: 420000, campfire: 400000, leaf_bed: 200000, digging_stick: 300000, cord: 300000, pitch: 200000, basket: 27000, water_skin: 24000, reed_cape: 30000, sandals: 10500, toy: 24000, memorial: 13000, drying_rack: 19000, story_circle: 300000,
    stone_pick: 11000, lever: 9500, shoes: 5500, leather: 7000, herb_remedy: 9000, standing_stones: 6500, shield: 6000, ice_skates: 4000, wrestling_ring: 5000, bow: 20000, quern: 13000, flour: 13000, hut: 14000, woven_clothes: 8000, incense: 5000, palisade: 7500, flatbread: 12000, stew: 13500, pot: 14000, sickle: 13000, net: 10500, canoe: 10000,
    candle: 5000, feather_bed: 3400, scales: 4600, calendar: 5000, hide_map: 4000, tree_nursery: 2200, gold_pan: 6000, skep: 4400, seal: 5500, watchtower: 5500, storage_jar: 8000, bread: 5500, lyre: 4500,
    statue: 5000, school: 4300, ink: 4800, plank: 7000, cart: 5100, wheel: 5200, gold_ring: 5000, mortar: 4500, windlass: 2700, mine_lamp: 3600, mine: 5400, storm_cellar: 2400, salted_fish: 2500, wool_cloak: 3400, bell: 3600, sailboat: 5000, ship: 4000,
    nails: 3000, glass: 3500, timber_house: 2600, astrolabe: 2000, ice_house: 3000, spiced_stew: 2200, gem_ring: 2600, library: 2300, gears: 2200, greenhouse: 1900, fire_pump: 1700, umbrella: 1900, book: 1900, courthouse: 2200, medicine_chest: 900, plumbing: 150, wire: 260, steel: 175, concrete: 177, hospital: 130, modern_house: 100, refrigerator: 113, recycling_yard: 58, spindle: 10000, yarn: 9700, loom: 9000, brick: 7300, wind_turbine: 85, lens: 1000, siren: 120, bicycle: 141, rocket: 69, iron: 3200
  };
  function dated(it) {
    var s = String(it.when || '').replace(/(\d),(\d)/g, '$1$2'), m; if (MEANT[it.id]) return MEANT[it.id];
    if ((m = /([\d.]+) million years ago/.exec(s))) return +m[1] * 1e6; if ((m = /(\d+) to (\d+) years ago/.exec(s))) return (+m[1] + +m[2]) / 2; if ((m = /(\d+) years (ago|old)/.exec(s))) return +m[1];
    if ((m = /(\d+) BC/.exec(s))) return NOW + +m[1]; if ((m = /(\d+) AD|the year (\d+)/.exec(s))) return NOW - +(m[1] || m[2]); if ((m = /\b(1\d\d\d|20\d\d)\b/.exec(s))) return NOW - +m[1]; return null;
  }
  var ERA_OLD = [3e6, 60000, 11000, 6500, 4500, 2600, 700, 150, 70], LIST = [];
  function old(id, seen) {                                                     // nothing is older than what it is made from and with
    var it = G.INV[id], v; if (!it) return 1e9; if (it.old !== undefined) return it.old; if (seen[id]) return 1e9; seen[id] = 1;
    v = dated(it); if (v === null) v = ERA_OLD[it.era] || 1000;
    it.needs.concat(it.with, it.at ? [it.at] : []).forEach(function (r) { v = Math.min(v, old(r, seen) * 0.97); });
    Object.keys(it.uses).forEach(function (k) { var l = G.either(k), top = 0, free = false; l.forEach(function (r) { if (G.INV[r]) top = Math.max(top, old(r, seen)); else free = true; }); if (!free && top) v = Math.min(v, top * 0.97); });
    delete seen[id]; return (it.old = Math.max(1, Math.round(v)));
  }
  function order() {
    var id; LIST = []; for (id in G.INV) old(id, {}); for (id in G.INV) if (plain(G.INV[id])) LIST.push(id); LIST.sort(function (a, b) { return G.INV[b].old - G.INV[a].old || G.INV[a].era - G.INV[b].era; }); LIST.forEach(function (k, i) { G.INV[k].place = i; });
  }
  /* What everybody comes to sooner or later. A sword needs a war, a dike needs a flood, a harbor needs a sea: those come when they come. */
  function plain(it) { return !it.war && !it.dig && !it.more && it.on !== 'coast' && it.on !== 'sea' && it.from !== 'claude'; }
  order(); G._.historyOrder = function () { return LIST.slice(); };
  G._.realDate = function (id) { return dated(G.INV[id]); };                       // before it is made to fit what it needs: tools/tree-check.js

  /* ================================================================ is it time for it
     1: yes. 0: too much that is older is still unknown in this town. In between: now and then somebody is ahead of the others. */
  var seen = { at: -1, town: null, n: -1, sum: null }; G.on('patched', function () { seen.town = null; });
  function count(t) {                                                          // sum[i]: how many of the first i things of the list are known here
    var K = G.S.known, n = 0, i, s; for (i in K) n++; if (seen.town === t && seen.n === n && seen.S === G.S) return seen.sum; s = [0]; for (i = 0; i < LIST.length; i++) s.push(s[i] + (K[LIST[i]] ? 1 : 0)); seen = { town: t, n: n, S: G.S, sum: s }; return s;
  }
  function before(it) { var a = 0, b = LIST.length, m, v = it.old * 1.06; while (a < b) { m = (a + b) >> 1; if (G.INV[LIST[m]].old > v) a = m + 1; else b = m; } return a; }          // how many are older
  G.timeFor = function (it) {
    var t = G.hereTown(), n, s, miss, room; if (!it || it.old === undefined || G.S.pace === 0 || it.era < 2) return 1;          // in the first age whatever is needed most comes first: a basket for tired arms, and not a flute because it is older
    n = before(it); if (n < 20) return 1; s = count(t); miss = n - s[n];
    /* A few gaps are always left: something nobody has missed, something there is no tin for. The more there is, the more of them. After long years without anything new people take the step anyway. */
    room = 3 + n * 0.055 + (t.lastNew !== undefined ? Math.max(0, G.since(t.lastNew) - 7 - 18 * speed()) * 0.7 : 0); return miss <= room * 0.6 ? 1 : miss >= room * 1.25 ? 0 : 1 - (miss - room * 0.6) / (room * 0.65);
  };
  /* How long something has been overdue, 0..1: what is older than most of what they know comes first. */
  G.longDue = function (it) { var s, l; if (!it || it.place === undefined) return 0; s = count(G.hereTown()); l = LIST.length; return (s[l] - s[Math.min(l, it.place + 1)]) / Math.max(12, s[l]); };
  G.on('new', function () { var t = G.hereTown(); if (t) t.lastNew = G.S.tick; });

  /* ================================================================ how long an age is
     About when the so-manieth of the things everybody comes to is there, in years, in a world where history goes as it comes. */
  var YEARS = [[0, 1], [10, 2], [26, 9], [45, 40], [64, 90], [76, 135], [90, 200], [94, 225], [102, 300], [109, 380], [117, 490], [126, 690], [136, 800], [147, 875], [158, 960], [163, 1000]], FREE = 26;
  function yearFor(n) { var i; for (i = 1; i < YEARS.length; i++) if (n <= YEARS[i][0]) return YEARS[i - 1][1] + (YEARS[i][1] - YEARS[i - 1][1]) * (n - YEARS[i - 1][0]) / (YEARS[i][0] - YEARS[i - 1][0]); return YEARS[YEARS.length - 1][1] + (n - YEARS[YEARS.length - 1][0]) * 3; }
  function speed() { var v = G.S.pace; return v === undefined ? 1 : v; }
  /* How ready minds are: 1 on time, more when they are late, less when they are ahead. js/50-sim.js, G.pace. */
  G.readiness = function () {
    var v = speed(), s, n, y, due, F = G.S.firsts || G.S.known, w = 0, i; if (!v) return 1; s = count(G.hereTown()); n = s[s.length - 1]; if (n < FREE) return 1;                       // the first ones come as fast as their hands
    for (i = 0; i < LIST.length; i++) if (F[LIST[i]]) w++; if (n < w - 6) return 1; n = Math.max(n, w);                         // whoever is behind catches up; whoever is in front keeps to the pace of the whole world, however many towns there are
    y = G.cal() / (C.DAY * C.YEAR) + 1 + (G.S.ahead || 0); due = 1 + (yearFor(n + 1) - 1) * v;                                  // the year in which the next one would be on time
    return G.clamp(Math.pow(y / due, y < due ? 7 : 2.4), 0.015, 3);
  };
  /* A world from the time when history ran faster goes on from where it is, and takes its time from now on. */
  function settle() { var S = G.S, s, n; if (!S || S.pace !== undefined) return; S.pace = 1; seen.town = null; s = 0; S.towns.forEach(function (t) { var i, m = 0, K = t.known || S.known; for (i = 0; i < LIST.length; i++) if (K[LIST[i]]) m++; s = Math.max(s, m); }); n = yearFor(s) - (G.cal() / (C.DAY * C.YEAR) + 1); if (n > 5) S.ahead = Math.round(n); }
  G.on('loaded', settle);
  /* Another pace has been chosen in the middle of a world: it goes on from here. */
  G.historyCatch = function () { var v = speed(), s = count(G.hereTown()), n = s[s.length - 1], due = 1 + (yearFor(n) - 1) * v, y = G.cal() / (C.DAY * C.YEAR) + 1; if (due - y > 3) G.S.ahead = Math.round(due - y); };
  /* Ideas that nobody else ever had get rarer, too, when there are already so many of them. js/40-mind.js */
  G.ownPace = function () { var v = speed(); return v < 0.3 ? 1 : 1.7 * G.clamp((G.cal() / (C.DAY * C.YEAR) + (G.S.ahead || 0)) / 60 * v, 1, 9); };
  G._.historyYear = yearFor;
  G.PACES = [{ v: 0.13, word: 'Very quick', say: 'From the first knife to the first computer in about 125 years.' }, { v: 0.35, word: 'Quick', say: 'From the first knife to the first computer in about 340 years.' }, { v: 1, word: 'As it comes', say: 'From the first knife to the first computer in about a thousand years.' }, { v: 2, word: 'Slow', say: 'From the first knife to the first computer in about two thousand years.' }];
})();
