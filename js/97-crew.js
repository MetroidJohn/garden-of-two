/* Garden of Two — the cores of this computer. When time runs fast in a world with several towns, other cores live some of them: js/helper.js, started here and kept for as long as the page is open.
   What a span is, who lives what and how the world is put together again is in js/50-together.js, and design/CORES.md says why. js/99-main.js asks G.cores for every tick.

   Nothing in here is needed: where a page may not start helpers (opened from a disk, an old browser), with a single core, or after a helper has broken, G.cores.on() is false and everything is as if this file
   did not exist. */
(function () {
  'use strict';
  var KEY = 'garden-cores', lag = 0, want = 0, crew = null, workers = [], trouble = '', refused = false, waited = 0, queue = [], rushed = false, C = G.C;
  try { want = Math.max(0, Math.min(6, Math.floor(+localStorage.getItem(KEY)) || 0)); } catch (e) { /* no storage: fine */ }
  function now() { return performance.now(); }
  function has() { return navigator.hardwareConcurrency || 1; }
  /* Four tenths of the cores there are, at most five and the page: a computer has other things to do as well. */
  function most() { var n = has(); return want ? Math.min(want - 1, Math.max(0, n - 1)) : n < 4 ? 0 : Math.min(5, Math.max(1, Math.floor(n * 0.4))); }
  /* A computer that can share the work out carries a fuller planet. */
  var FEW = [G.MOST_TOWNS, G.CROWD];
  function room() { var much = typeof Worker === 'function' && /^http/.test(location.protocol) && !refused && !trouble && has() >= 8 && want !== 1; G.MOST_TOWNS = much ? 40 : FEW[0]; G.CROWD = much ? 640 : FEW[1]; }
  room();
  function helpers() { var S = G.S; return !S || refused || trouble || typeof Worker !== 'function' || S.towns.length < 3 || S.people.length < 60 ? 0 : Math.min(most(), S.towns.length - 1); }
  function fast() { var g = G.game; return !!g && g.state === 'playing' && (g.speed >= 10 || !!g.trip); }

  /* The logic files, in the order in which the page has loaded them. */
  function files() { return Array.prototype.map.call(document.querySelectorAll('script[src]'), function (s) { return s.src; }).filter(function (s) { return /\/([0-4]\d|50)-[^\/]*\.js(\?|$)/.test(s); }); }
  /* In a frame that is shut off from its own address (a sandbox) a helper may not come from a file, but it may come from a few words that fetch the file. */
  function helper(here) {
    try { return new Worker(here); } catch (e) { if (!/^http/.test(here)) throw e; var u = URL.createObjectURL(new Blob(['importScripts(' + JSON.stringify(here) + ');'], { type: 'text/javascript' })), w = new Worker(u); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); return w; }
  }
  function start(n) {
    var l = files(), here = l.length && l[0].replace(/[^\/]*$/, 'helper.js'), i, mine = null; workers = []; waited = 0; rushed = false;
    try { for (i = 0; i < n; i++) workers.push(helper(here)); } catch (e) { refused = true; end(); return; }          // a page from a disk may not do that
    mine = crew = G.crew(workers.map(function (w) { return function (m) { w.postMessage(m); }; }), { long: function () { var g = G.game; return G.steps() > 1 ? C.DAY / 8 : g.speed >= 30 || g.trip ? C.DAY : C.DAY / 4; }, page: 1.5, check: function () { return mine && mine.round % 25 === 4 ? G._.samenessOn() : 0; }, before: before, hold: function () { return !!(G.game.keeping && G.game.keeping()); } });
    workers.forEach(function (w, i) {
      w.onmessage = function (e) { if (crew !== mine) return; waited = 0; mine.hear(i + 1, e.data); };
      w.onerror = function (e) { if (crew !== mine) return; if (e && e.preventDefault) e.preventDefault(); if (!mine.round) refused = true; mine.broken = String((e && e.message) || 'a helper did not start'); }; w.postMessage({ do: 'logic', files: l });
    });
    G.partTime(now);
  }
  function end() { workers.forEach(function (w) { w.onmessage = w.onerror = null; w.terminate(); }); workers = []; crew = null; if (G.S && G.mine) { G.mine = null; G.idStep = 1; } G.forgetWorld(); }
  /* The world is whole. What has waited for that happens now, and the crew goes to rest when time does not run fast anymore. */
  function before() {
    var l = queue, soon = false; queue = []; rushed = false; l.forEach(function (f) { f(); }); if (!crew) return; if (G.game.dayAhead) soon = G.game.dayAhead();
    if (!crew.more && (crew.odd || crew.round > 30 && helpers() > workers.length)) crew.more = true;          // the world has grown: more hands. Or now and then (check) it turns out that a helper has a slightly different one: then they get a new copy of it
    crew.rest = soon || !fast() || !!crew.more || !helpers();
  }

  /* One step, or as much of it as there is time for: js/50-sim.js. True when it is over. */
  function one(until) { var t = now(), r; do r = G._.tickOn(); while (!r && !(now() > until)); if (crew) crew.lived(now() - t); return r; }

  G.cores = {
    /* Asked in every picture. */
    look: function (dt) {
      if (crew && crew.state === 'wait') { waited += Math.min(dt, 200); if (waited > 8000 && !crew.broken) crew.broken = 'a helper has not said anything for eight seconds'; } else waited = 0;
      if (crew && crew.more && crew.whole) end(); if (!crew && fast() && helpers() && (want || G.game.trip || lag > 0.5)) start(helpers());
    },
    on: function () { return !!crew && (fast() || !crew.whole); },
    /* The page has not got through with what this picture owed. Without that, one core is enough, and the smoother choice: whoever shares work also has to tell each other about it. */
    late: function (y) { lag += ((y ? 1 : 0) - lag) * 0.02; },
    /* One tick more, if there may be one now; false if the page has to wait for the others or has to put the world together, until the next picture. */
    tick: function (until) {
      var st; if (!crew || G._.halfway()) return one(until); st = crew.step(until, now); if (st === 'live') return one(until); if (st === 'alone') return fast() && one(until);
      if (st === 'end') { if (crew.broken && !refused) { trouble = crew.broken; if (typeof console !== 'undefined') console.warn('Garden of Two goes on with one core: ' + trouble); } end(); room(); G.emit('cores'); } return false;
    },
    whole: function () { return !crew || crew.whole; },
    /* As soon as the world is whole: at once, if it is. */
    whenWhole: function (f) { if (!crew || crew.whole) f(); else { queue.push(f); rushed = true; } },
    /* Somebody has paused, slowed down or gone to another town: the page is quick with the rest of its span. */
    hurry: function () { return !!crew && !crew.whole && (rushed || !fast()); },
    /* Nobody should see this: the page lives the towns of a helper that has broken, from the beginning of the span. */
    hidden: function () { return !!crew && crew.back; },
    /* For the menu. */
    has: has, most: function () { return helpers() + 1; }, choice: function () { return want; },
    choose: function (n) { want = n; try { if (n) localStorage.setItem(KEY, n); else localStorage.removeItem(KEY); } catch (e) { /* no storage: fine */ } if (crew) { crew.more = true; } room(); G.emit('cores'); },
    state: function () { return { helpers: crew ? workers.length : 0, busy: !!crew && crew.round > 0 && !crew.rest, trouble: trouble, refused: refused, crew: crew }; }
  };
  G.on('focus', function () { if (crew && !crew.whole && crew.share && !crew.share[0][G.focus]) rushed = true; });
  /* Another world: the helpers have the old one. */
  ['newWorld', 'unpack'].forEach(function (k) { var f = G[k]; G[k] = function () { if (crew) end(); queue = []; return f.apply(this, arguments); }; });
})();
