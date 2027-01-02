/* Garden of Two — starting up, the clock, and keeping the world safe.
   The world only moves while this page is open and in sight. Close it, and everybody stands still until you come back. */
(function () {
  'use strict';
  var C = G.C, cost = 0.35, share = 0.6, skip = 0, meter = { t: 0, cal: 0, rate: 0, S: null }, owed = 0, last = 0, savedAt = 0, saveSoon = 0, size = 0, sizeAt = 0, ready = false;

  function seed() { try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % 99999999 + 1; } catch (e) { return Math.floor(performance.now() * 1000) % 99999999 + 1; } }          // short enough to write down
  /* A number is a seed, and so is any word: the same one always makes the same world. */
  function seedFrom(text) {
    var s = clean(text).toLowerCase(), h = 2166136261, i; if (!s) return 0; if (/^\d{1,10}$/.test(s)) return Math.max(1, +s % 2147483647);
    for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return Math.max(1, (h >>> 0) & 0x7fffffff);
  }
  function names() { var n = G.names || { f: ['Wren'], m: ['Ash'] }, r = G.seeded(seed()); function two(l) { var i = Math.floor(r() * l.length), k = Math.floor(r() * (l.length - 1)); return [l[i], l[(i + 1 + k) % l.length]]; } var f = two(n.f), m = two(n.m); return { her: f[0], him: m[0], her2: f[1], him2: m[1] }; }
  function summary() {
    var d = G.date(), first = G.S.people.filter(function (p) { return p.from === 'garden'; }).concat(G.S.gone.filter(function (p) { return p.from === 'garden'; }));
    return { year: d.year, day: d.day, season: d.season, people: G.S.people.length, inventions: Object.keys(G.S.firsts || G.S.known).length, names: first.length ? first.map(function (p) { return p.name; }) : G.S.people.slice(0, 2).map(function (p) { return p.name; }), bytes: game.bytes() };
  }

  /* How long a day is, in steps for every tick of the clock: js/00-core.js. Kept for this computer. */
  var DAYS = { short: 1, long: 4, full: 8, slow: 16 };
  G._.dayLength = function (k) {
    if (k === undefined) { try { k = localStorage.getItem('garden-day'); } catch (e) { k = null; } return DAYS[k] ? k : 'full'; }
    if (DAYS[k]) { G.C.STEPS = DAYS[k]; try { localStorage.setItem('garden-day', k); } catch (e) { /* no storage: fine */ } G.emit('game'); } return k;
  };
  G.C.STEPS = DAYS[G._.dayLength()];

  var game = G.game = {
    speed: 1, flow: 1, pace: 7, state: 'title', hasSave: null, suggested: names(), savedAt: 0, trip: null,

    /* flow: 1, or 7 for Weeks. On a journey S.flow says how many days of the calendar pass with every day that is lived: js/00-core.js turns the pages at midnight. */
    setSpeed: function (n, flow) {
      if (game.trip) game.stay();
      n = [0, 1, 3, 10, 30].indexOf(n) >= 0 ? n : 1; flow = n ? flow || 1 : game.flow; if (n === game.speed && flow === game.flow) return;
      if (n === 0) saveWhole(); owed = Math.min(owed, 1.5); game.speed = n; game.flow = flow; flows(); G.emit('game');
    },

    /* Off to another year: time runs as fast as this computer can live it, slows down before the end and stops on the first day of that year. Nobody is skipped or put
       to sleep. Everybody lives, thinks and learns on the way: eight days of every year, or every single one of them if whole is true. */
    travel: function (year, whole) {
      var now = G.S && G.date(); year = Math.floor(+year); if (!now || game.state !== 'playing' || !(year > now.year) || year > 9999) return false;
      game.trip = { to: year, at: (year - 1) * C.YEAR, whole: !!whole, run: 0, year: now.year, day: now.day, from: G.calDay(now.days), tick: G.S.tick, people: G.S.people.map(function (p) { return p.id; }), gone: G.S.gone.length, towns: G.S.towns.length, era: G.era().id };
      game.speed = 30; game.flow = 1; owed = 0; G.S.brisk = 1; G.emit('game'); return true;          // brisk: one step a tick, also if every day is lived
    },
    /* Here is fine: back to ordinary time. */
    stay: function (there) { var t = game.trip; if (!t) return; game.trip = null; game.speed = 1; game.flow = 1; owed = 0; G.S.flow = 1; delete G.S.brisk; t.end = G.S.tick; t.there = !!there; saveWhole(); G.emit('game'); G.emit('trip', t); },
    /* How long it would take, in seconds, give or take: this computer knows by now how long a tick takes it. */
    guess: function (year, whole) {
      var c = G.S ? (year - 1) * C.YEAR - G.calShown() : 0, t = game.trip, d = whole ? c : c / C.LEAP + 3, y = c / C.YEAR, g = Math.min(1.1, 0.011 * y), more = g > 0.01 ? (Math.exp(g) - 1) / g : 1;             // more people on the way, and more to do for them
      if (t && t.run > 5000 && meter.rate > 0 && c > C.LEAP * 4) return Math.max(1, (c / meter.rate) * more + 2);                    // on the way it is no guess anymore
      return Math.max(3, d * C.DAY * cost / 1000 / share * more + 3);
    },
    /* How fast the calendar really runs just now, in days a second, measured over the last few seconds; 0 while it stands still or nobody knows yet. */
    rate: function () { return game.state === 'playing' && (game.speed > 0 || game.trip) ? meter.rate : 0; },

    /* Another land behind the title: the one that belongs to this number or word, or any other. Only before a world has begun. */
    reseed: function (text) {
      if (game.state !== 'title' || game.hasSave) return 0; var n = seedFrom(text); if (n && G.S && G.S.seed === n && (G.S.seedName || '') === nameOf(text)) return n;
      backdrop(n); if (n && nameOf(text)) G.S.seedName = nameOf(text); return G.S.seed;
    },
    /* Begin: the land behind the title is the land they get. */
    start: function (o) {
      o = o || {};
      var word = G.S && G.S.seedName; G.newWorld({ seed: G.S ? G.S.seed : seed(), her: clean(o.her) || game.suggested.her, him: clean(o.him) || game.suggested.him, her2: clean(o.her2) || game.suggested.her2, him2: clean(o.him2) || game.suggested.him2 }); if (word) G.S.seedName = word;
      enter();
    },
    /* Continue, or take the world back from another window. */
    resume: function () { if (game.state === 'elsewhere') { game.state = 'title'; look().then(enter); return; } enter(); },
    /* A fresh start. The panels have already asked; the old world is let go here. */
    restart: function () {
      if (G.claude && G.claude.forget) G.claude.forget(); else try { localStorage.removeItem('garden-of-two'); } catch (e) { }
      size = 0; game.trip = null; game.state = 'title'; game.hasSave = false; game.speed = 1; game.flow = 1; game.suggested = names();
      backdrop(); G.emit('game');
    },

    /* At once, as when the page is closed. While everybody goes on living it is written a few milliseconds at a time instead: see keepOn. */
    save: function (packed) {
      if (game.state !== 'playing' || !G.S) return Promise.resolve(false);
      var text, s; try { text = typeof packed === 'string' ? packed : G.pack(); } catch (e) { return Promise.resolve(notKept(e)); } keeping = null; size = text.length; sizeAt = performance.now(); s = summary(); saveSoon = 0; savedAt = performance.now();
      return Promise.resolve(G.claude && G.claude.keep ? G.claude.keep(text, s) : keepHere(text, s)).then(function (r) { game.savedAt = Date.now(); G.emit('saved'); return r; }, function () { return false; });
    },
    /* The same without anybody having to stop for it: done within a few pictures from now. */
    keep: function () { keepSoon(); },
    keeping: function () { return !!keeping; },
    /* js/97-crew.js, when the world is whole between two days: how many days of the calendar the next midnight turns. True if the day that comes is the one where the journey ends: the page lives that one alone. */
    dayAhead: function () { var t = game.trip, left; if (!t) return false; left = leftOf(t); G.S.flow = flowOf(t, left); return left - G.S.flow <= 1e-6 && G.S.tick % C.DAY === C.DAY - 1; },
    exportText: function () { return G.pack(); },
    importText: function (text) {
      try { G.unpack(text); } catch (e) { throw new Error(/does not hold a world/.test(e.message) ? e.message : 'This file could not be read. It may not be a saved garden.'); }
      size = text.length; sizeAt = performance.now(); game.hasSave = summary(); enter();      // the size of this world, not of the one before it
      return true;
    },
    bytes: function () { if (!G.S) return 0; if (!size || performance.now() - sizeAt > 60000) { size = G.pack().length; sizeAt = performance.now(); } return size; }
  };
  /* A large world takes a tenth of a second to write down. So that nobody notices, it is done between two ticks, a little in every picture, and the next tick waits until it is done. */
  var keeping = null;
  function keepOn() {
    if (!keeping) return false; if (keeping.world !== G.S || keeping.tick !== G.S.tick) { keeping = null; return false; }
    try { if (keeping.go(performance.now() + 6)) game.save(keeping.text); } catch (e) { return notKept(e); }
    return true;
  }
  /* It could not be written down: life goes on, and in a minute or two it is tried again, not in every picture. */
  function notKept(e) { keeping = null; saveSoon = 0; savedAt = performance.now(); G.fault(e, 'saving the world'); return false; }
  function keepSoon() { if (G.cores && !G.cores.whole()) { if (!asked) { asked = true; G.cores.whenWhole(function () { asked = false; keepSoon(); }); } return; } try { if (G.packing) keeping = keeping || G.packing(); else game.save(); } catch (e) { notKept(e); } }
  var asked = false;
  function saveWhole() { if (G.cores) G.cores.whenWhole(function () { game.save(); }); else game.save(); }          // with several cores at work: as soon as everybody has told what has happened
  function nameOf(s) { s = clean(s); return /^\d*$/.test(s) ? '' : s; }                 // what they have typed, if it was a word
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function keepHere(text, s) { try { localStorage.setItem('garden-of-two', JSON.stringify({ text: text, summary: s, savedAt: Date.now() })); return true; } catch (e) { return false; } }
  function findHere() { try { return JSON.parse(localStorage.getItem('garden-of-two')) || false; } catch (e) { return false; } }

  /* Weeks (game.flow is 7): no day is passed over, all of them go by game.pace times as fast as at 30x. */
  function flows() { var S = G.S; if (!S) return; S.flow = 1; if (game.flow > 2) S.brisk = 2; else S.brisk = undefined; }
  function speed() { return game.flow > 2 && game.speed ? Math.min(90, game.speed * game.pace / Math.max(1, C.STEPS)) : game.speed; }
  function enter() {
    game.state = 'playing'; owed = 0; if (!game.speed) game.speed = 1; flows();
    if (G.claude) {
      if (G.claude.claim) G.claude.claim();
      if (G.claude.dream && (!G.claude.enabled || G.claude.enabled())) Promise.resolve(G.claude.dream()).catch(function () { });     // straight from the click, once
    }
    if (G.view) G.view.home();
    G.emit('game');
    saveSoon = performance.now() + 4000;
  }

  /* What is seen behind the title: their own world if there is one, otherwise a new garden waiting for them. */
  function backdrop(n) {
    G.newWorld({ seed: n || seed(), her: game.suggested.her, him: game.suggested.him, her2: game.suggested.her2, him2: game.suggested.him2 });
    if (G.view) { var c = G.S.map.camp; G.view.goTo(c.x + 0.5, c.y - 1, { ms: 0 }); }
  }
  function look() {
    var found = G.claude && G.claude.find ? G.claude.find() : Promise.resolve(findHere());
    return Promise.resolve(found).catch(function () { return false; }).then(function (w) {
      if (game.state !== 'title') return;
      if (w && w.text) {
        try { G.unpack(w.text); size = w.text.length; sizeAt = performance.now(); game.hasSave = summary(); game.savedAt = w.savedAt || 0; if (G.view) { var c = G.S.map.camp; G.view.goTo(c.x + 0.5, c.y - 1, { ms: 0 }); } }
        catch (e) { game.hasSave = false; game.broken = true; backdrop(); }
      } else game.hasSave = false;
      G.emit('game');
    });
  }

  /* ---- the clock ---- */
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(200, now - last), until, soon, start, n;
    last = now;
    if (!ready || !G.S) return;
    measure(now); if (G.cores) { try { G.cores.look(dt); if (G.cores.hurry() && !keeping) { hurry(now); return; } } catch (e) { G.fault(e, 'the helpers'); } }
    if (game.state === 'playing' && game.speed > 0 && keepOn()) owed = Math.min(owed + dt / 1000 * C.TPS * Math.min(game.speed, 3), 1.9);
    else if (game.state === 'playing' && game.trip) { travel(dt); if (now - savedAt > 150000 && !G._.halfway()) keepSoon(); }
    else if (game.state === 'playing' && game.speed > 0) {
      owed += dt / 1000 * C.TPS * speed();
      owed = Math.min(owed, most()); start = performance.now(); n = 0; until = start + budget(dt);                          // the speeds keep their word as long as the computer can, and at 30x four fifths of its time go into that; a slow one gets a slower world, never a stuttering one
      n = live(until);
      spent = spent * 0.995 + performance.now() - start; lived = lived * 0.995 + n; if (n > 1) cost = cost * 0.97 + (performance.now() - start) / n * 0.03;
      soon = saveSoon && now > saveSoon;
      if ((soon || now - savedAt > (size > 400000 ? 150000 : 60000)) && (game.speed > 1 || owed < 0.4) && !G._.halfway()) keepSoon();         // right after a tick, so that there is time until the next
    }
    else if (G._.halfway()) for (until = performance.now() + 9; !G._.tickOn() && performance.now() < until;);          // paused in the middle of a step: it is brought to its end, a little in every picture
    if (G.cores && G.cores.hidden()) return;
    if (game.speed >= 30 && dt > 26 && !(skip ^= 1)) return;                           // at the highest speeds every second picture will do, and the time goes to those who live in it
    if (G.view) { start = performance.now(); try { G.view.draw(Math.min(1, owed), now); } catch (e) { G.fault(e, 'the picture'); } drawn += (Math.min(40, performance.now() - start) - drawn) * 0.05; }
  }
  /* How many ms of this picture go into living. Most of the time so much that the average is enough, and a little more: whoever makes up for a hiccup in one go only makes the next one. What is owed waits for a few pictures. Only when so much
     is owed that time would be lost does it take as much as it needs: a slow computer then shows fewer pictures, and the speeds still keep their word. */
  var drawn = 8, spent = 10, lived = 20;                                         // what a picture costs; and the steps of the last few seconds with the ms that went into them: a whole day at Weeks, its busy morning and its quiet night
  function most() { return G.cores && G.cores.on() ? 240 : game.speed >= 30 ? 300 : game.speed >= 10 ? 100 : 60; }
  function budget(dt) {
    if (game.speed < 10) return 9; var full = game.speed >= 30 ? Math.max(24, Math.min(46, dt * 0.8)) : Math.max(13, Math.min(42, dt * 0.7)), need = C.TPS * speed() / 1000 * spent / Math.max(1, lived) * 1.2;
    var calm = Math.min(full, need > 0.75 ? full : Math.max(7, Math.max(16.7, drawn / (1 - need)) * need + 2)); return calm + (full - calm) * G.clamp((owed / most() - 0.5) / 0.4, 0, 1);
  }
  function measure(now) {
    var c = G.calShown(), d; if (meter.S !== G.S || c < meter.cal || meter.mode !== game.speed + '/' + game.flow + '/' + !!game.trip) { meter = { t: now, cal: c, rate: 0, S: G.S, mode: game.speed + '/' + game.flow + '/' + !!game.trip }; return; }
    d = now - meter.t; if (d < 1200) return; meter.rate = meter.rate ? meter.rate * 0.6 + (c - meter.cal) / d * 1000 * 0.4 : (c - meter.cal) / d * 1000; meter.t = now; meter.cal = c;
  }
  /* As many ticks as are owed, as long as there is time. With several cores at work the page may have to wait for the others, or put the world together: then nothing is forgotten, and the next pictures make up for it. */
  function live(until) {
    var n = 0, late = false, many = G.cores && G.cores.on(); while (owed >= 1) { try { if (many) { if (!G.cores.tick(until)) break; } else if (!G._.tickOn()) { if (performance.now() > until) { late = owed >= 2; break; } continue; } } catch (e) { G.fault(e, 'a whole moment'); if (many) { owed = 0; break; } } n++; owed--; if (performance.now() > until) { late = owed >= 1; if (!many && (game.speed < 10 || game.trip)) owed = Math.min(owed, 1.5); break; } } if (G.cores && !many) G.cores.late(late); return n;
  }
  /* Somebody has paused, slowed down or chosen another town in the middle of a span: the page is quick with the rest of it. */
  function hurry(now) { var until = performance.now() + 26; while (G.cores.hurry() && performance.now() < until && G.cores.tick(until)); owed = 0; if (G.view && game.speed >= 10 && !G.cores.hidden()) G.view.draw(1, now); }
  function leftOf(t) { return t.at - G.calDay(Math.floor(G.S.tick / C.DAY)); }
  function flowOf(t, left) { return t.whole ? 1 : left <= 1.5 ? Math.max(1, left) : left > C.LEAP * 2 ? C.LEAP : Math.min(C.LEAP, Math.max(1, Math.round(left * 0.5))); }
  /* One picture's worth of a journey through time. S.flow says how many days of the calendar the next midnight turns: many on the way, fewer and fewer at the end. */
  function travel(dt) {
    var S = G.S, t = game.trip, left = leftOf(t), k, soft, start, until, n = 0;
    if (left <= 1e-6) { game.stay(true); return; }
    if (!G.cores || !G.cores.on()) S.flow = flowOf(t, left);
    t.run += dt; k = Math.min(1, t.run / 2600); soft = Math.min(1, 0.12 + left / (t.whole ? 24 : C.LEAP * 2.4));       // off gently, and gently to a stop
    owed = Math.min(owed + dt / 1000 * C.TPS * (12 + 588 * k * k) * soft, 900); start = performance.now(); until = start + (7 + 16 * k) * (0.4 + 0.6 * soft);
    n = live(until);
    if (n > 3) { cost = cost * 0.94 + (performance.now() - start) / n * 0.06; if (k >= 1 && soft >= 1) share = G.clamp(share * 0.97 + (performance.now() - start) / Math.max(1, dt) * 0.03, 0.2, 0.95); }
  }
  function important() { if (game.state === 'playing' && !saveSoon) saveSoon = performance.now() + (size > 400000 ? 50000 : 12000); }

  /* Nobody has to stop because somebody else has stumbled, and what went wrong is written down: js/05-faults.js. Whoever tests the page hears it loudly, and with ?strict at the end of the address nothing is caught at all. What goes wrong
     behind a click or in a card arrives here as well, if it comes from our own files. */
  G.strict = /[?&]strict\b/.test(location.search); G.faults.loud = location.protocol === 'file:' || /^(localhost|127\.|\[?::1)/.test(location.hostname);
  function outside(e) { if (G.strict || !e || typeof e !== 'object' || told.has(e) || !/(?:\d\d-[\w-]+|helper)\.js/.test(String(e.stack))) return; var loud = G.faults.loud; G.faults.loud = false; G.fault(e, 'behind a click or a card'); G.faults.loud = loud; }
  var told = new WeakSet(), fault = G.fault; G.fault = function (e, who) { if (e && typeof e === 'object') told.add(e); return fault(e, who); };
  window.addEventListener('error', function (e) { outside(e.error); }); window.addEventListener('unhandledrejection', function (e) { outside(e.reason); });

  function boot() {
    var canvas = document.getElementById('world');
    ['new', 'birth', 'death', 'love', 'dream'].forEach(function (e) { G.on(e, important); });
    G.on('elsewhere', function () { if (game.state === 'playing') { game.state = 'elsewhere'; G.emit('game'); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden) game.save(); else last = performance.now(); });
    window.addEventListener('pagehide', function () { game.save(); if (G.claude && G.claude.release) G.claude.release(); });
    if (G.view) G.view.init(canvas);
    if (G.claude && G.claude.init) G.claude.init();
    backdrop();
    if (G.ui) G.ui.init();
    ready = true;
    look();
    requestAnimationFrame(function (now) { last = now; frame(now); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
