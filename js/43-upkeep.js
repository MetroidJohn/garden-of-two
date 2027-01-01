/* Garden of Two — buildings wear out, slowly, and nobody climbs on a roof without a reason. A building is whole on the day it is finished. What rots goes first: leaves and reeds last some years, wood longer, and a
   wall of stone outlives whoever built it. Only when hardly anything of it is left, at 15 in a hundred, somebody fetches what it takes and mends it, and then altogether. Until then people have better things to do.

   Saved on a building:  good  the moment of the calendar (G.cal) at which it was whole, or would have been; without it, the day it was built
                         low   since when (tick) it has been waiting to be mended     mat  1: the material for it is already there     mended  when somebody last finished mending it
   G._.fit(b) 1 whole to 0 about to fall down     G._.keeps(b) is it something that has to be looked after at all     G._.fitWords(b) for its card
   js/40-mind.js asks for the jobs (G._.upkeepJobs), for what somebody does (G._.mendAct) and for the two steps ['do', 'forMending', id] and ['do', 'mended', id, 'all']. */
(function () {
  'use strict';
  var C = G.C, MARK = 0.15, YEAR = C.DAY * C.YEAR;
  /* Years until nothing of it would be left. */
  var LASTS = { leaf: 7, reed: 9, flower: 6, fiber: 7, grain: 6, hide: 10, cloth: 10, paper: 10, basket: 8, cord: 10, stick: 10, clay: 16, log: 20, plank: 22, sand: 16, nails: 24, leather: 16, pitch: 16, wheel: 20, wire: 32, rubber: 24, gears: 32, plastic: 40, iron: 45, steel: 48, copper: 48, bronze: 55, glass: 48, brick: 50, concrete: 50, mortar: 45, limestone: 65, stone: 65 };
  var SOFT = { leaf: 1, reed: 1, fiber: 1, cord: 1, stick: 1, clay: 1, log: 1, plank: 1, cloth: 1, hide: 1, leather: 1, pitch: 1 };          // what has to be replaced. Stone stays where it is
  var NEVER = { site: 1, stock: 1, field: 1, campfire: 1, memorial: 1, painted_rock: 1, law_stone: 1, standing_stones: 1, story_circle: 1, idol: 1, skep: 1, mine: 1, quarry: 1, oil_well: 1 }, life = {};
  G.on('loaded', function () {
    var S = G.S; life = {}; if (!S || S.kept || !S.builds) return; S.kept = 1;
    /* A world from before this: everything has been mended now and then, so some of it is fresh and some of it is not. */
    S.builds.forEach(function (b) { if (!keeps(b) || b.good !== undefined) return; var n = lasts(b), y = Math.max(0, G.since(b.tick || 0)), span = n * (1 - MARK); b.good = Math.round(G.cal() - (y < span ? y : G.hash(b.id, 5, 77) * span) * YEAR); });
  });
  function keeps(b) { var it = b && !NEVER[b.k] && G.item(b.k); return !!it && !(it.on && it.on !== 'land'); }
  function lasts(b) {
    var n = life[b.k], it, k, q, sum = 0, all = 0; if (n === undefined) { it = G.item(b.k) || {}; for (k in it.uses) { q = G.either(k)[0]; all += it.uses[k]; sum += it.uses[k] * (LASTS[q] || 25); } n = life[b.k] = (all ? sum / all : 25) * (it.part ? 1.6 : 1); }
    return n * (0.8 + 0.4 * G.hash(b.id, 3, 41));
  }
  function raw(b) { return 1 - (G.cal() - (b.good === undefined ? G.cal(b.tick || 0) : b.good)) / YEAR / lasts(b); }
  function fit(b) { var v = keeps(b) ? G.clamp(raw(b), 0, 1) : 1; return b.hurt ? Math.min(v, Math.max(0.03, MARK - b.hurt * 0.03)) : v; }
  function forgotten(b) { return !!(G.overgrown && G.overgrown(b) > 1); }          // nobody has lived there for years, and nobody mends it
  /* What it takes: a part of whatever rots. */
  function takes(b) { var it = G.item(b.k), k, l = {}; for (k in it.uses) if (G.either(k).some(function (q) { return SOFT[q]; })) l[k] = Math.max(1, Math.round(it.uses[k] * 0.15)); return l; }
  function goes(b) { var it = G.item(b.k), n = 0, k; for (k in it.uses) n += it.uses[k]; return G.clamp(Math.round((60 + it.w * it.h * 16 + n * 11) / 250), 1, 4); }

  var asked = {}; G.on('loaded', function () { asked = {}; });
  /* The jobs of this town, the worst first. Once a day somebody walks around and looks. need: js/40-mind.js */
  G._.upkeepJobs = function (t, jobs, need, busy) {
    var l = G.houses(), day = Math.floor(G.S.tick / C.DAY), i, b, low = [], m, k, all, f, n = 0;
    if (asked[t.id] !== day) { asked[t.id] = day; for (i = 0; i < l.length; i++) { b = l[i]; if (b.low === undefined && !b.hurt && !b.doomed && keeps(b) && raw(b) <= MARK && !forgotten(b)) b.low = Math.floor(G.S.tick); } }
    for (i = 0; i < l.length; i++) { b = l[i]; if (b.low === undefined || b.hurt || b.doomed || b.wreck) continue; if (busy(b.id)) n++; else low.push(b); }
    if (!low.length) return; low.sort(function (a, b) { return raw(a) - raw(b) || a.id - b.id; });
    for (i = 0; i < low.length && n < 3; i++, n++) {
      b = low[i]; f = raw(b); all = true; if (!b.mat) { m = takes(b); for (k in m) if (!need(k, m[k], 32, 0, null)) all = false; }
      if (all || G.since(b.low) > 0.5) jobs.push({ k: 'mend', build: b.id, u: f < 0.05 ? 46 : 38 });          // who waits too long makes do with what there is
    }
  };
  var WORDS = ['Mending the roof of ', 'Patching the wall of ', 'Mending ', 'Putting new posts under ', 'Closing the holes in '];
  G._.mendAct = function (p, b) {
    var it = b && G.item(b.k); if (!it) return null;
    return G.acts.make('mend', (it.kind === 'home' ? G.pick(WORDS) : 'Mending ') + G.the(b.k), (b.mat ? [] : [G.acts.toPile(), ['do', 'forMending', b.id]]).concat([G.acts.toBuild(b), ['craft', 90, G.toolFor('cut').id || 'stick'], ['do', 'mended', b.id]]), { at: b.id, skill: 'build' });
  };
  G._.forMending = function (p, id) {
    var b = G.byId(G.S.builds, id), m, k, ids, i, n, h, plan = {}, any = null; if (!b || b.low === undefined) return -1; if (b.mat || p.carry) return 1; m = takes(b);
    for (k in m) { n = m[k]; ids = G.either(k); for (i = 0; i < ids.length && n > 0; i++) { h = Math.min(n, Math.floor(G.S.stock[ids[i]] || 0)); if (h > 0) { plan[ids[i]] = (plan[ids[i]] || 0) + h; n -= h; any = any || ids[i]; } } }
    for (k in plan) G.addStock(k, -plan[k]); if (any) p.carry = { id: any, n: 1, parts: plan }; return 1;
  };
  /* Some of it is done, or all of it. True when the building is whole again. */
  G._.mended = function (b, all) {
    var f = all === 'all' ? 1 : Math.min(1, Math.max(0, raw(b)) + 0.86 / goes(b)); if (f > 0.97) { b.good = Math.round(G.cal()); b.mended = G.S.tick; b.low = undefined; b.mat = undefined; return true; }
    b.good = Math.round(G.cal() - (1 - f) * lasts(b) * YEAR); b.mat = 1; return false;
  };
  G._.fitWords = function (b) {
    var f = fit(b), y; if (!keeps(b)) return ''; if (b.low !== undefined && b.mat) return 'Somebody is mending it.'; if (f <= MARK) return forgotten(b) ? 'It is falling apart, and nobody lives here to mind.' : 'It is falling apart. Somebody has to mend it.';
    y = b.mended ? ' Mended in year ' + G.dateAt(G.cal(b.mended)).year + '.' : ''; return (f > 0.75 ? 'In good shape.' : f > 0.45 ? 'A little worn.' : 'Worn. On some nights it drips.') + y;
  };
  G._.fit = fit; G._.keeps = keeps; G._.lasts = lasts;
})();
