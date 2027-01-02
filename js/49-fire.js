/* Garden of Two — whatever burns needs fuel, and somebody has to bring it.

   A campfire eats wood. It burns down with every tick, faster when it rains, and when the last stick is gone there are embers for a while and then cold ash. Somebody takes wood out of the stores, carries it over,
   kneels down and puts it on; if there is none, they go and find some. Embers come back with fresh wood. Cold ash has to be lit again: with a fire drill, with an ember from another fire, later with flint and iron.
   The same holds for everything else that burns or runs: a workshop needs heat for each thing made there, an engine eats coal all day, a lamp burns wax, a car wants oil. What has nothing left to burn is cold, dark
   or stands still, and does nobody any good until it is fed.

   Saved, all plain data, on the building:
     b.fuel     how much there is to burn. Of a campfire: for so many ticks (a day has 480). Of everything else in the measure of PLACE, below
     b.state    of a campfire: 0 it burns, 2 embers, 1 cold ash. Wood on cold ash (fuel > 0) waits for somebody who can light it
     b.glow     of a campfire: how many ticks the embers will live
     b.fed      [who put on something last, what, how many, when]
     b.dim      1: it has nothing left to burn, or no power: a lamp is dark, an engine stands still
     town.hearth {out, lit, night: when the town was last told about it}

   Who asks what: js/40-mind.js the jobs of a town (G._.fireJobs), somebody who decides what to do (G._.fireUrge, G._.inPassing), whoever makes something at a fire (G._.hot), and the steps ['fire', ...] and ['do', 'fire', ...];
   js/50-sim.js every tick (G._.fires), every evening (G._.fireEvening) and every morning (G._.burnDay), and before anything drives or flies (G._.canGo, G._.wentOff). Words for a card: G.fireWords(b). */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, NONE = [];
  function has(id) { return G.S.stock[id] || 0; }
  function known(id) { return !!G.S.known[id]; }
  function build(id) { return id ? G.byId(G.S.builds, id) : null; }
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function cents(v) { return Math.round(v * 100) / 100; }
  function hour() { return G.date().t; }
  function skyOf(t) { return ((t && t.sky) || G.S.sky || {}).kind || 'clear'; }
  function gap(p, b) { return G.dist(p.x, p.y, b.x + (b.w || 1) / 2, b.y + (b.h || 1) / 2); }
  function act(type, label, steps, more) { return G.acts.make(type, label, steps, more); }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  /* ================================================================ what burns, and for how long
     The numbers are ticks of a campfire. A fire holds so much and no more; whoever wants it to last until morning fills it before dark. */
  var GIVES = { stick: 55, log: 180, charcoal: 200, coal: 320 }, MOST = 340, LOW = 60, GLOW = 60, FIRST = 200;
  var AIR = { rain: 1.5, storm: 2, snow: 1.3, blizzard: 1.7, wind: 1.2 };
  /* On a long day people walk, carry and work eight times as often as on a short one (js/00-core.js). So that bringing wood is the same share of their work on both, a stick lasts longer when a day is short or when years fly by. */
  function pace() { var n = G.steps(); return n > 7 ? 1 : n > 3 ? 0.78 : n > 1 ? 0.55 : 0.33; }
  function rate(t) { return pace() * (AIR[skyOf(t)] || 1); }
  function fuelOf(b) { return b.fuel === undefined ? (b.fuel = b.state === 1 ? 0 : FIRST) : b.fuel; }          // a fire that has just been built, or one from a world before all this

  /* ================================================================ burning down */
  G._.fires = function (t) { var l = G.built('campfire'), i, r; if (G.S.tick % DAY === C.NIGHT + 40) carried(); if (!l.length) return; r = rate(t); for (i = 0; i < l.length; i++) if (l[i].state !== 1) burn(l[i], t, r); };
  function burn(b, t, r) {
    if (b.state === 2) { b.glow = cents((b.glow === undefined ? GLOW : b.glow) - r); if (b.glow <= 0) { b.state = 1; delete b.glow; b.fuel = 0; wentCold(b, t); } return; }
    b.fuel = cents(fuelOf(b) - r); if (b.fuel <= 0) { b.fuel = 0; b.state = 2; b.glow = GLOW; }
  }
  /* How much it warms whoever sits close to it: embers a little, small flames more. */
  G._.fireHeat = function (b) { return b.state === 2 ? 15 : b.state ? 0 : fuelOf(b) < LOW * pace() ? 27 : 34; };
  /* What a town can do hangs on what is lit there: js/40-mind.js adds it up again. */
  function flipped() { if (G._.levelsAgain) G._.levelsAgain(); }
  function wentCold(b, t) { flipped(); if (!G.folk().length) return; G.folk().forEach(function (p) { G.bother(p, 'warmth', 3); if (gap(p, b) < 6 && p.pose !== 'sleep' && G.age(p) > 11) feel(p, 'cold', 0.4); }); tell(t, 'out', null); }

  /* ================================================================ how long it should still burn
     In the evening: until there is light again and somebody has had breakfast. By day two sticks at a time: when it is cold as soon as it burns low, and otherwise just before the last of the embers, so that nobody has to light it again. */
  function chilly(t) { return (G.warmth ? G.warmth(t) : 60) < 46; }
  function wish(b, t) {
    var h = hour(), n = h >= 236 ? DAY + 34 - h : h < 14 ? 40 - h : 96; return Math.min(MOST - 10, n * rate(t));
  }
  /* What is the matter with it? {light: cold ash, gap: so much is missing, u: how much it presses, as in the list of jobs}, or null as long as it is all right. */
  function lack(b, t) {
    var h = hour(), w = wish(b, t), f = fuelOf(b), cold = chilly(t), eve = h >= 262 && h < C.NIGHT, night = h >= C.NIGHT || h < 14;
    if (b.state === 1) return { light: true, gap: Math.max(0, w - f), u: eve ? 88 : cold ? 80 : h > 220 || h < 74 ? 70 : 46 };
    if (b.state === 2) { if (!cold && !eve && !night && h >= 74 && b.glow > 44) return null; return { gap: w, u: eve ? 86 : cold || night ? 78 : 56 }; }
    if (eve ? f > w * 0.74 : f > (night ? 15 : cold ? 24 : h < 74 ? 12 : 0)) return null; return { gap: w - f, u: eve ? 58 + 24 * G.clamp((w - f) / (w + 1), 0, 1) + (h - 262) * 0.1 : cold || night ? 74 : 56 };
  }
  function helpers(b) { for (var l = G.folk(), i = 0, n = 0; i < l.length; i++) if (l[i].act && l[i].act.fire === b.id) n++; return n; }

  /* ---- what to put on it ----
     Sticks are best, since they grow back. Coal and charcoal, when there is more of it than the smiths and the engines need. Logs only when there are plenty of them: a felled tree stays felled. If there is nothing else and it is getting dark, whatever burns. */
  function spare(id) {
    var K = G.S.known, n = has(id); if (n < 1) return 0; if (id === 'stick') return n; if (id === 'coal') return n - (K.steam_engine || K.steel || K.generator ? 9 : 2); if (id === 'charcoal') return n - (K.smelter || K.forge ? 8 : 2);
    return G.S.projects.some(function (q) { var it = G.item(q.what); return it && it.uses.log > ((q.have || {}).log || 0); }) ? 0 : n - 9 - Math.floor(G.folk().length / 3);
  }
  function arms(p) { return Math.min(9, 2 + G.carryCap(p)); }          // an armful of sticks is a few more than of anything else
  /* {id: n, ...} for so many ticks, or null if there is nothing in the stores that one may burn. */
  function pickFuel(p, ticks, pressing) {
    var room = arms(p), out = {}, any = false, i, id, n, l = ticks > 150 && spare('log') > 6 ? ['log', 'stick', 'coal', 'charcoal'] : ['stick', 'coal', 'charcoal', 'log'];
    for (i = 0; i < l.length && ticks > 0 && room > 0; i++) { id = l[i]; n = Math.min(spare(id), room, id === 'stick' ? Math.ceil(ticks / GIVES[id]) : Math.max(1, Math.floor(ticks / GIVES[id] + 0.4))); if (n < 1 || (id !== 'stick' && any && ticks < GIVES[id] * 0.5)) continue; out[id] = n; any = true; ticks -= n * GIVES[id]; room -= n; }
    if (!any && pressing) ['charcoal', 'log', 'coal'].some(function (id) { if (has(id) < 1) return false; out[id] = 1; return (any = true); }); return any ? out : null;
  }
  function worth(load) { var k, n = 0; for (k in load) n += (GIVES[k] || 0) * load[k]; return n; }

  /* ================================================================ somebody does something about it */
  var KNEEL = 13;
  function feedLabel(b, night) { return night ? 'Putting something on the fire for the night' : 'Bringing wood to the fire'; }
  function feed(p, b, k) {
    var t = G.hereTown(), g = Math.max(k.gap, GIVES.stick * 0.6), late = hour() > 262 || hour() < 14, load = pickFuel(p, pace() < 0.5 ? MOST - fuelOf(b) : g, false), a;
    if (!load || (worth(load) < Math.min(g * 0.5, 80) && !(hour() >= C.NIGHT))) { a = forest(p, b, g); if (a) return a; load = load || pickFuel(p, g, late || chilly(t)); } if (!load) return null;
    return act('fire', feedLabel(b, late && g > 90), [G.acts.toPile(), ['do', 'fire', 'take', b.id], G.acts.toBuild(b), ['fire', 'put', b.id, KNEEL]], { fire: b.id });
  }
  /* Nothing in the stores: then to the next tree, and straight back to the fire with it. */
  function forest(p, b, g) {
    var n = Math.min(arms(p), Math.max(1, Math.ceil((pace() < 0.5 ? Math.max(g, 110) : g) / GIVES.stick))), a, k; if (hour() > C.NIGHT + 40 || hour() < 6 || !G.gettable('stick')) return null; a = G.acts.job(p, { k: 'gather', id: 'stick', n: n, goal: 'campfire', u: 60 }); if (!a) return null;
    for (k = a.steps.length - 1; k >= 0; k--) if (a.steps[k][0] === 'pick') break; if (k < 0) return a; a.steps.splice(k + 1, 0, G.acts.toBuild(b), ['fire', 'put', b.id, KNEEL]); a.fire = b.id; a.label = 'Fetching firewood'; return a;
  }

  /* ---- lighting it again ----
     The quickest way there is: an ember or a flame from something that burns close by, then flint and iron, then the fire drill. */
  var SOURCES = { oven: 1, kiln: 1, smelter: 1, forge: 1, lamp: 1, torch_post: 1, idol: 1, bathhouse: 1, lighthouse: 1 };
  function flameFor(p, b) {
    var l = G.houses ? G.houses() : NONE, i, q, d, best = null, bd = 34; for (i = 0; i < l.length; i++) { q = l[i]; if (q === b) continue; if (q.k === 'campfire' ? q.state === 1 : !SOURCES[q.k] || !alight(q)) continue; d = G.dist(b.x, b.y, q.x, q.y); if (d < bd) { bd = d; best = q; } } return best;
  }
  /* Is there a flame or an ember in it just now? A workshop is hot for as long as somebody works there, a lamp burns at night. */
  function alight(b) {
    var q; if (b.dim) return false; if (b.k === 'campfire') return b.state !== 1; q = PLACE[b.k]; if (b.k === 'idol') return !!(b.look && b.look.theme === 'flame'); if (!q || (b.k === 'lamp' && b.state)) return false; if (q.night) return (hour() > C.DUSK + 10 || hour() < 20) && full(b) > 0; if (q.day) return full(b) > 0;
    return G.folk().some(function (p) { return p.act && p.act.heat && p.act.heat.b === b.id && p.pose === 'work'; });
  }
  function flints() { return known('iron') && has('flint') >= 1; }
  function drills() { return has('fire_drill') >= 1; }
  function kindle(p, b, k) {
    var src, how, wood = fuelOf(b) >= 30, load = wood ? null : pickFuel(p, Math.max(60, Math.min(k.gap, 160)), true), steps, a; if (G.age(p) < 12) return null;
    if (!wood && !load) { a = forest(p, b, Math.max(80, k.gap)); if (a) a.label = 'Looking for dry sticks'; return a; }
    src = flameFor(p, b); how = src ? 'ember' : flints() ? 'strike' : drills() ? 'spin' : null;
    if (!how) return known('fire_drill') && (!G.canMake || G.canMake(p, 'fire_drill')) && has('stick') >= 2 ? G.acts.job(p, { k: 'make', id: 'fire_drill', u: 70, n: 1 }) : null;          // no drill in the town: then one is made first
    steps = src && !load ? [] : [G.acts.toPile(), ['do', 'fire', 'take', b.id, how]]; if (src) steps.push(G.acts.toBuild(src), ['fire', 'ember', src.id, 9]); steps.push(G.acts.toBuild(b)); if (load) steps.push(['fire', 'put', b.id, KNEEL]); steps.push(['fire', how === 'ember' ? 'blow' : how, b.id]);
    if (how === 'spin') steps.push(G.acts.toPile(), ['do', 'drop']); return act('fire', src ? 'Fetching a flame for the cold fire' : 'Lighting the fire again', steps, { fire: b.id, lights: how, busy: true, skill: 'craft', light: undefined });
  }
  /* js/40-mind.js: a job from the list. */
  G._.fireAct = function (p, j) {
    var b = build(j.build), t = G.hereTown(), k, a; if (!b) return null; if (b.k !== 'campfire') a = j.what === 'lamps' ? rounds(p) : stoke(p, b); else { k = lack(b, t); if (!k || (b.state === 2 && G.steps() > 1 && gap(p, b) > b.glow / rate(t) * 1.3)) return null; a = k.light ? kindle(p, b, k) : feed(p, b, k); }          /* the embers will not wait for whoever is far away */ if (a) j.done = true; return a || null;
  };

  /* ================================================================ who does it */
  /* The list of jobs of a town. need and keep are those of js/40-mind.js. */
  G._.fireJobs = function (t, jobs, need, keep) {
    var l = G.built('campfire'), i, b, k, n, most; for (i = 0; i < l.length; i++) {
      b = l[i]; k = lack(b, t); if (!k) continue; n = helpers(b); most = k.light ? 1 : spare('stick') * GIVES.stick >= k.gap ? 1 : G.clamp(Math.ceil(k.gap / 110), 1, Math.max(1, Math.ceil(G.folk().length / 4))); if (n >= most) continue;
      if (k.light && !drills() && !flints() && known('fire_drill') && !flameFor(null, b)) keep('fire_drill', 1, k.u - 2); jobs.push({ k: 'fire', build: b.id, what: k.light ? 'light' : 'feed', u: k.u - n * 9 });
    }
    others(t, jobs, need);
  };
  /* How many sticks the stores should hold for the fires: a few, and by day what the coming night will take. have: what is there or on its way. */
  G._.firewood = function (t, have) {
    var l = G.built('campfire'), n = 5 + l.length * 2, h = hour(), i, r = rate(t); if (h > 40 && h < C.NIGHT) for (i = 0; i < l.length; i++) n += Math.ceil(G.clamp(Math.min(250, DAY + 34 - Math.max(h, 250)) * r - (l[i].state ? 0 : fuelOf(l[i]) - Math.max(0, 250 - h) * r), 0, MOST) / GIVES.stick);
    return have >= n * 0.6 ? have : n;                                       // nobody goes out for two sticks: when it gets low they bring full arms
  };
  /* And how many of them nobody may use up for something else in the afternoon. */
  G._.woodKept = function (id) { var h, l, i, n = 0, t; if (id !== 'stick') return 0; h = hour(); if (h < 200 || h > C.NIGHT) return 0; l = G.built('campfire'); t = G.hereTown(); for (i = 0; i < l.length; i++) n += Math.max(0, wish(l[i], t) - (l[i].state ? 0 : fuelOf(l[i]))); return Math.min(6, Math.ceil(n / GIVES.stick)); };
  /* After the day's work, at night and in the cold: whoever is there sees to it. {u, act} */
  G._.fireUrge = function (p, evening, night) {
    var l = G.built('campfire'), t, i, b, d, k, best = null, bd = night ? 9 : 30, a = G.age(p), warm = p.need.warm; if (!l.length || a < 9 || p.sick || p.carry || !(evening || night || warm < 45 || keeper(p))) return null; t = G.hereTown();
    for (i = 0; i < l.length; i++) { b = l[i]; d = gap(p, b); if (d >= bd) continue; k = night ? lateLack(b, t) : lack(b, t); if (!k || helpers(b)) continue; bd = d; best = { b: b, k: k }; } if (!best) return null; b = best.b; k = best.k;
    if (k.light && a < 12) return null; if (night && k.light && warm > 34) return null;
    return { u: (night ? 116 : Math.max(k.u, warm < 45 ? (60 - warm) * 1.3 + 26 : 0)) + (keeper(p) ? 14 : 0), act: function (q) { return k.light ? kindle(q, b, k) : feed(q, b, k); } };
  };
  /* The last one up looks whether it will last until morning. */
  function lateLack(b, t) { var k = lack(b, t), w; if (k || b.state) return k; w = wish(b, t); return hour() < C.NIGHT + 50 && fuelOf(b) < w * 0.6 ? { gap: w - fuelOf(b), u: 80 } : null; }
  /* Whoever comes from the stores with their supper brings some wood along, if the fire wants any. */
  G._.inPassing = function (p, a, b) {
    var t, i, w, f; if (!b || b.k !== 'campfire' || b.state === 1 || G.age(p) < 9 || !(has('stick') >= 1)) return a; t = G.hereTown(); w = wish(b, t); f = b.state ? 0 : fuelOf(b); if (w - f < GIVES.stick * 0.7 || (f > w * 0.8) || helpers(b)) return a;
    for (i = 0; i < a.steps.length; i++) if (a.steps[i][0] === 'do' && a.steps[i][1] === 'serve') { a.steps.splice(i + 1, 0, ['do', 'fire', 'take', b.id, 'by'], G.acts.toBuild(b), ['fire', 'put', b.id, 9]); a.fire = b.id; break; } return a;
  };

  /* js/44-hints.js: somebody has been told in a dream to look after the fire. Whatever there is to do for it just now, and if there is nothing, wood for the stores. */
  G._.fireFor = function (p) {
    var t = G.hereTown(), l = G.built('campfire'), b, w; if (!l.length) return null; b = l.slice().sort(function (x, y) { return gap(p, x) - gap(p, y); })[0]; w = wish(b, t); if (b.state === 1) return kindle(p, b, { light: true, gap: Math.max(100, w - fuelOf(b)) });
    if (b.state === 0 && fuelOf(b) > MOST - GIVES.stick) return G.acts.job(p, { k: 'gather', id: 'stick', n: 6, goal: 'campfire', u: 60 }); return feed(p, b, { gap: Math.max(GIVES.stick, w - (b.state ? 0 : fuelOf(b))) });
  };
  function keeper(p) { return p.keeper > G.S.tick; }

  /* ---- whoever sits beside it, or sleeps there, gets up when it burns low ---- */
  var STAYS = { fireside: 1, warm: 1, together: 1, music: 1, feast: 1, eat: 1, game: 1, rest: 1, nap: 1, sleep: 1, shelter: 1, whisper: 1, spare: 1 }, OPEN = { leaf_bed: 1, lean_to: 1 };
  function beside(p, r) { var l = G.built('campfire'), i; for (i = 0; i < l.length; i++) if (gap(p, l[i]) < r) return l[i]; return null; }
  function tend(p, a) {
    var asleep = p.pose === 'sleep', b, k, h = p.in && build(p.in), load, t, back; if (h && !OPEN[h.k]) return; b = beside(p, asleep ? 8 : 5.5); if (!b || (b.state === 0 && fuelOf(b) > 14 * rate(G.hereTown())) || b.state === 1 || p.sick || G.age(p) < 9 || helpers(b)) return;
    if (!keeper(p) && !G.chance(asleep ? 0.25 + p.trait.careful * 0.5 : 0.5 + p.trait.kind * 0.4)) return; t = G.hereTown(); k = { gap: Math.max(wish(b, t), GIVES.stick) }; load = pickFuel(p, k.gap, true);
    if (asleep) { if (!load && hour() > C.NIGHT + 30) return; k = feed(p, b, k); if (!k) return; G.release(p); p.pose = 'stand'; p.act = k; k.label = 'Up in the dark, to put something on the fire'; k.night = 1; return; }
    if (!load) { k = feed(p, b, k); if (k) { G.release(p); p.pose = 'stand'; p.act = k; } return; }
    back = ['go', Math.floor(p.x), Math.floor(p.y), 1, 1, 0]; a.steps.splice(a.i, 0, G.acts.toPile(), ['do', 'fire', 'take', b.id], G.acts.toBuild(b), ['fire', 'put', b.id, KNEEL], ['do', 'fire', 'sit', a.label], back); a.n = 0; a.fire = b.id; a.label = 'Getting up to put something on the fire'; p.pose = 'stand';
  }
  var live = G.live;
  G.live = function (p) { var a = p.act; if (a && !a.fire && STAYS[a.type] && (p.pose === 'sit' || p.pose === 'sleep') && (G.S.tick + p.id * 7) % 11 === 0) tend(p, a); live(p); };

  /* ================================================================ the steps
     ['fire', what, building, how long]. 1: done, 0: goes on, -1: it does not work */
  function face(p, b) { var dx = G.dx(p.x, b.x + (b.w || 1) / 2), dy = b.y + (b.h || 1) / 2 - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; }
  function wet(t) { return { rain: 0.34, storm: 0.14, snow: 0.6, blizzard: 0.16 }[skyOf(t)] || 1; }
  G._.fireStep = function (p, a, s) {
    var what = s[1], b = build(s[2]), t = G.hereTown(), n, f; if (!b) return -1; p.pose = 'work'; p.tool = null; face(p, b); a.n++;
    if (what === 'put') { if (a.n < (s[3] || KNEEL)) return 0; put(p, a, b); return 1; }
    if (what === 'ember') { if (a.n < s[3]) return 0; if (!alight(b)) return -1; a.light = 'torch'; return 1; }
    if (what === 'blow') { p.tool = 'torch'; if (a.n % 9 === 5) G.fx('puff', b.x + 0.5, b.y + 0.4); if (a.n < 26) return 0; a.light = undefined; return lights(p, a, b, t, 0.96 - (1 - wet(t)) * 0.3); }
    if (what === 'strike') { p.tool = 'flint'; if (a.n % 8 === 3) G.fx('spark', b.x + 0.5, b.y + 0.6); if (a.n < long(p, 44)) return 0; return lights(p, a, b, t, 0.86 * (0.4 + 0.6 * wet(t))); }
    /* The drill: it takes a while before anything happens at all. Then it smokes, and then it is a matter of breath. */
    p.tool = 'fire_drill'; f = long(p, 130); n = a.n / f; if (n > 0.45 && a.n % 13 === 4) G.fx('puff', b.x + 0.5, b.y + 0.4); if (a.n < f) return 0;
    return lights(p, a, b, t, (0.5 + (p.skill.craft || 0) * 0.005) * wet(t));
  };
  /* So many steps, fewer for whoever has done it often, and a third of it when a day is short. */
  function long(p, n) { return Math.ceil(n * (G.steps() > 1 ? 1 : 0.34) / (0.75 + (p.skill.craft || 0) * 0.008)); }
  function lights(p, a, b, t, chance) {
    if (b.state !== 1) { drillBack(p, a); return 1; } if (fuelOf(b) < 1) return -1;
    if (!G.chance(chance)) { a.tries = (a.tries || 0) + 1; if (a.tries < 3 && p.need.food > 14 && p.need.water > 14) { a.n = Math.floor(a.n * 0.4); return 0; } feel(p, wet(t) < 0.7 ? 'wet' : 'failed', 0.7); drillBack(p, a); return -1; }
    b.state = 0; b.fed = [p.id, 'light', 1, Math.floor(G.S.tick)]; G.fx('spark', b.x + 0.5, b.y + 0.3); flipped(); p.need.joy = Math.min(100, p.need.joy + 6); learned(p, 'craft', 3); if (a.lights === 'spin' && G.useTool) G.useTool('fire_drill', p); if (a.lights === 'strike' && G.chance(0.08 * pace())) G.addStock('flint', -1);
    feel(p, a.lights === 'spin' ? 'spun' : a.lights === 'strike' ? 'struck' : 'ember', 0.8); tell(t, 'lit', p, a.lights); drillBack(p, a); return 1;
  }
  function learned(p, k, n) { p.skill[k] = Math.min(100, (p.skill[k] || 0) + (100 - (p.skill[k] || 0)) * 0.012 * n * Math.max(0.05, G.share()) * (G.living > 1 ? 0.35 : 1)); }
  /* The drill goes back to the stores: carried there on a long day, and on a short one it simply is there again. */
  function drillBack(p, a) { var c = p.carry; if (!c || !c.parts || !c.parts.fire_drill) return; if (pace() < 0.5) { G.addStock('fire_drill', 1); p.carry = null; a.steps.length = Math.min(a.steps.length, a.i + 1); return; } p.carry = { id: 'fire_drill', n: 1 }; }

  function put(p, a, b) {
    var c = p.carry, l, k, n = 0, id = null, all, mine = a.heat && a.heat.load, before; if (!c) { if (a.open) fill(p, b, {}); return; } l = c.parts || c; all = mine || (l === c ? {} : l); if (l === c) all[c.id] = c.n; before = Object.assign({}, all);          // mine: whoever makes something there has the parts for it in the same arms, and those are not for burning
    if (b.k !== 'campfire') { fill(p, b, all); if (mine) rest(p, all, before); else left(p, a, all); return; }
    for (k in all) while (GIVES[k] && all[k] > 0 && (b.fuel < 1 || fuelOf(b) + GIVES[k] <= MOST + 12)) { b.fuel = cents(fuelOf(b) + GIVES[k]); all[k]--; n++; id = id && GIVES[id] > GIVES[k] ? id : k; }
    if (n) { b.fed = [p.id, id, n, Math.floor(G.S.tick)]; cheer(p, b); if (b.state === 2) { b.state = 0; delete b.glow; flipped(); feel(p, 'embers', 0.25); } if (b.state === 0) G.fx('spark', b.x + 0.5, b.y + 0.2); if (a.night) { feel(p, 'night', 0.5); tell(G.hereTown(), 'night', p); } else if (hour() > C.DUSK && id === 'log') feel(p, 'log', 0.12); }
    if (mine) rest(p, all, before); else left(p, a, all);
  }
  /* It flares up, and everybody who sits there looks into it for a moment. */
  function cheer(p, b) {
    var n = pace() < 0.5 ? 3 : 1, l = G.folk(), i, q; p.need.joy = Math.min(100, p.need.joy + n); p.need.warm = Math.min(100, p.need.warm + 2 * n);
    for (i = 0; i < l.length; i++) { q = l[i]; if (q === p || q.pose === 'sleep' || q.in || gap(q, b) > 4.5) continue; q.need.joy = Math.min(100, q.need.joy + 0.6 * n); q.need.company = Math.min(100, q.need.company + 0.6 * n); }
  }
  /* What was burned is no longer in their arms, and what was too much is back in the stores. The parts of what they are going to make stay where they are. */
  function rest(p, all, before) { var c = p.carry.parts, k; for (k in before) { c[k] -= before[k]; if (!(c[k] > 0)) delete c[k]; if (all[k] > 0) G.addStock(k, all[k]); } p.act.heat.load = undefined; for (k in c) return; p.carry = null; }
  /* What is still in their arms after that goes back to the stores, and whoever has nothing left is done. */
  function left(p, a, all) {
    var k, first = null, n = 0, parts = p.carry.parts, more = a.steps.slice(a.i + 1); for (k in all) { if (!(all[k] > 0)) { delete all[k]; continue; } first = first || k; n += all[k]; }
    p.carry = !n ? null : parts ? { id: first, n: all[first], parts: all } : { id: first, n: all[first] }; if (!n) { if (a.type === 'gather') a.steps.length = a.i + 1; return; }
    if (!parts || a.lights || more.some(function (s) { return s[0] === 'fire'; })) return;                          // the drill, or oil for the next lamp
    for (k in all) if (k !== first || pace() < 0.5) G.addStock(k, all[k]); if (pace() < 0.5) { p.carry = null; return; } p.carry = { id: first, n: all[first] }; if (!more.some(function (s) { return s[1] === 'drop'; })) a.steps.push(G.acts.toPile(), ['do', 'drop']);
  }

  /* ---- what happens in a moment: ['do', 'fire', what, building, more] ---- */
  G._.fireDo = function (p, a, s) {
    var b = build(s[3]), k, load, l, c; if (s[2] === 'sit') { a.label = s[3]; a.fire = undefined; return 1; } if (s[2] === 'spent') return 1; if (!b) return -1;
    if (s[2] === 'take') {                                                   // at the stores: whatever there is by now
      if (b.k !== 'campfire') return takeFor(p, a, b); k = wish(b, G.hereTown()) - (b.state === 2 ? 0 : fuelOf(b)); l = s[4]; load = l && l !== 'by' && fuelOf(b) >= 30 ? {} : pickFuel(p, l === 'by' ? (pace() < 0.5 ? Math.max(k, 150) : Math.min(k, 90)) : pace() < 0.5 ? MOST - fuelOf(b) : l ? Math.max(60, Math.min(k, 160)) : Math.max(k, 24), l !== 'by');
      if (!load) { if (l === 'by') { a.steps.splice(a.i + 1, 2); a.fire = undefined; return 1; } l = forest(p, b, Math.max(k, 40)); G.release(p); p.pose = 'stand'; if (!l) return -1; p.act = l; return 0; }
      if (l === 'spin') { if (!drills()) return -1; load.fire_drill = 1; } take(p, load); return 1;
    }
    if (s[2] === 'load') { l = a.heat; c = p.carry; if (!l || (c && !c.parts)) return -1; load = b.k === 'campfire' ? pickFuel(p, 90, true) : fuelFor(b, Math.max(1, l.n - full(b)), Math.min(PLACE[b.k].most - full(b), Math.max(l.n * 3, 2 * GIVES.stick)), arms(p)); if (!load) return -1; a.heat.load = load;          /* enough for a few things at once, so that not everybody has to */ if (!c) { k = Object.keys(load)[0]; c = p.carry = { id: k, n: load[k], parts: {} }; } for (k in load) { G.addStock(k, -load[k]); c.parts[k] = (c.parts[k] || 0) + load[k]; } return 1; }
    return 1;
  };
  function take(p, load) { var k, first = null, parts = {}; for (k in load) if (load[k] > 0) { G.addStock(k, -load[k]); parts[k] = load[k]; first = first || k; } p.carry = first ? { id: first, n: parts[first], parts: parts } : null; }

  /* ================================================================ everything else that burns or runs
     most: so much it holds, first: so much is in it when it has just been built. What uses it up: heat, each thing that is made there; day, a day; night, a night; year, the running of it, weighed so that a year of it is a year however
     many of its days are lived; trip, each time it goes out. ids: what it burns, best first, in the measure of a campfire; by: a measure of its own, for a lamp in nights. */
  var WOOD = ['stick', 'coal', 'charcoal', 'log'], COAL = ['coal', 'charcoal', 'stick', 'log'], WAX = { wax: 10, oil: 16, candle: 6, meat: 6 }, OIL = { oil: 320 };
  var PLACE = {
    oven: { heat: 26, most: 240, ids: WOOD }, kiln: { heat: 36, most: 280, ids: WOOD }, smelter: { heat: 36, most: 320, ids: COAL }, forge: { heat: 36, most: 320, ids: COAL },
    bathhouse: { day: 52, most: 280, ids: WOOD }, lighthouse: { night: 44, most: 300, ids: WOOD }, idol: { day: 40, most: 160, first: 80, ids: ['stick', 'log'] },
    lamp: { night: 1, most: 5, first: 5, by: WAX }, torch_post: { night: 1, most: 4, first: 4, by: { resin: 8, stick: 2 } },
    steam_engine: { year: 192, most: 1600, first: 320, ids: COAL, eats: 1 }, generator: { year: 256, most: 1600, first: 320, ids: COAL, eats: 1 }, steam_train: { year: 128, most: 1600, first: 320, ids: COAL, eats: 1 }, mine_pump: { year: 144, most: 1600, first: 320, ids: COAL, eats: 1 },
    car: { trip: 160, most: 640, first: 320, by: OIL }, airplane: { trip: 240, most: 960, first: 480, by: OIL }, rocket: { trip: 1280, most: 1280, first: 1280, by: OIL }, balloon: { trip: 80, most: 240, first: 160, ids: ['stick', 'charcoal', 'coal', 'log'] }
  };
  /* Which of these a building is, or null: only an idol with a flame burns, and a lamp with a wire hangs on the power of its town. */
  function placeOf(b) { var q = PLACE[b.k]; return !q || (b.k === 'idol' && !(b.look && b.look.theme === 'flame')) || (b.k === 'lamp' && b.state) ? null : q; }
  function full(b) { var q = PLACE[b.k]; return b.fuel === undefined ? (b.fuel = (q && q.first) || 0) : b.fuel; }
  function top(q) { return q.eats && pace() > 0.5 ? 400 : q.most; }          // on a long day a basket of coal now and then, and when years fly by the bunker is filled to the brim
  function running() { return Math.pow(G.share(), 0.6); }          // on a day that is one of 365 an engine does not eat what it eats in eight weeks
  function uses(q) { return q.day ? q.day * pace() : q.night ? q.night * pace() : q.year ? q.year * running() : q.trip ? q.trip * (q.by ? running() : pace()) : 0; }

  /* Has the town any power? From wind, sun or a dam for nothing, from a power house as long as that has something to burn. A town that has none of these is as well off as before. */
  function power() { var l; if (G.built('wind_turbine').length || G.built('solar_panel').length || G.built('dam').length) return true; l = G.built('generator'); return !l.length || l.some(function (b) { return !b.dim; }); }
  function idleHouse(b) { return b.k === 'generator' && (G.built('wind_turbine').length + G.built('solar_panel').length + G.built('dam').length) > 0; }
  function wires() { var on = power(); G.built('lamp').forEach(function (b) { if (!b.state) return; if (on) { if (b.dim) delete b.dim; } else b.dim = 1; }); }
  /* What helps nobody just now, although this town knows it: js/40-mind.js asks when it adds up what a town can do. */
  var WIRED = {}; 'light_bulb telegraph telephone radio television computer internet refrigerator cinema air_conditioner siren weather_radar'.split(' ').forEach(function (k) { WIRED[k] = 1; });
  var ALWAYS = { campfire: 1, bathhouse: 1, lighthouse: 1, steam_engine: 1, generator: 1, steam_train: 1, mine_pump: 1, car: 1, airplane: 1 };
  G._.still = function (id) { var l; if (WIRED[id]) return !power(); if (!ALWAYS[id]) return false; l = G.built(id); return l.length > 0 && l.every(function (b) { return b.k === 'campfire' ? b.state === 1 : PLACE[id].trip ? full(b) < uses(PLACE[id]) : !!b.dim; }); };

  /* ---- what the stores can give for it ---- */
  function sparing(id, q) {
    var n = has(id), K = G.S.known; if (n < 1) return 0; if (q.eats) return id === 'coal' || id === 'stick' ? n : spare(id); if (id === 'coal' && q.ids === COAL) return n - (K.steam_engine ? 5 : 0); if (id === 'charcoal' && q.ids === COAL) return n - 5;
    return id === 'meat' ? n - G.folk().length : id === 'oil' && q.by === WAX ? n - (K.engine ? 6 : 1) : id === 'wax' || id === 'resin' ? n - 1 : id === 'candle' ? n - 2 : id === 'oil' ? n : spare(id);
  }
  /* So much of it that it comes to `least` at least and `most` at most, in no more than `room` pieces: {id: n}, or null. */
  function fuelFor(b, least, most, room) {
    var q = PLACE[b.k], by = q.by || GIVES, ids = q.ids || Object.keys(by), out = {}, n = 0, i, id, free; room = room || 12;
    for (i = 0; i < ids.length && n < most; i++) { id = ids[i]; free = sparing(id, q); while (free >= 1 && room > 0 && n < most && (n < least || n + by[id] * 0.5 <= most)) { out[id] = (out[id] || 0) + 1; n += by[id]; free--; room--; } } return n > 0 && n >= least ? out : null;
  }

  /* ---- a morning of it: js/50-sim.js ---- */
  G._.burnDay = function (t) {
    var l = G.houses(), i, b, q, n, was, change = false; for (i = 0; i < l.length; i++) {
      b = l[i]; q = placeOf(b); if (!q || q.heat || q.trip || b.doomed) continue; was = !!b.dim; n = idleHouse(b) ? 0 : uses(q); b.fuel = cents(Math.max(0, full(b) - n)); if (n && b.fuel <= 0) b.dim = 1; else if (b.dim) delete b.dim; if (was !== !!b.dim) change = true;
    }
    if (change) { wires(); flipped(); } else if (G.built('generator').length) wires();
  };
  /* What people carry about after dark burns down as well: a torch in the hand of whoever holds it, and a lantern wants wax. */
  function carried() {
    G.folk().forEach(function (p) {
      var id = p.gear && p.gear.hand, u; if (!id || p.pose === 'sleep' || !G.useOfGear || G.useOfGear(id) !== 'light') return; if (id === 'torch') { if (G.chance(0.1 + 0.4 * pace())) G.breaks(p, 'torch'); return; }
      if (!G.chance(0.3 * pace())) return; u = ['wax', 'candle', 'oil', 'meat'].filter(function (k) { return has(k) > (k === 'meat' ? G.folk().length : 0); })[0]; if (u) G.addStock(u, -1); else G.putGear(p, 'hand');
    });
  }
  /* At dusk: a fire leaves ashes, and a cold one a cold evening. */
  G._.fireEvening = function () { G.built('campfire').forEach(function (b) { if (b.state === 0) { if (has('ash') < 8) G.addStock('ash', 1); } else if (b.state === 1) G.folk().forEach(function (p) { G.bother(p, 'warmth', 8); }); }); };

  /* ---- who brings it ---- */
  var LAMPS = { lamp: 1, torch_post: 1 };
  function others(t, jobs, need) {
    var l = G.houses(), h = hour(), i, b, q, n, low = 0, wax = 0, posts = 0, who; for (i = 0; i < l.length; i++) {
      b = l[i]; q = placeOf(b); if (!q || q.heat || b.doomed || idleHouse(b)) continue; n = uses(q);
      if (LAMPS[b.k]) { if (full(b) <= n * 1.1) { low++; if (b.k === 'lamp') wax++; else posts++; } continue; }
      if (full(b) >= n * (q.trip ? 1 : 1.9) && !(b.dim && full(b) < n)) continue; if (helpers(b)) continue;
      if (!fuelFor(b, 1, top(q))) { if (q.by === OIL) need('oil', b.k === 'rocket' ? 4 : 1, 24, 0, b.k); else if (q.eats && G.gettable('coal')) need('coal', 1, 40, 0, b.k); else need('stick', 3, 38, 0, b.k); continue; }
      jobs.push({ k: 'fire', build: b.id, what: 'stock', u: q.eats ? 52 : q.trip ? 28 : b.k === 'idol' ? 36 : 43 });
    }
    if (!low || h < 60) return; if (wax && !fuelFor({ k: 'lamp' }, 1, 5) && G.gettable('wax')) need('wax', Math.ceil(wax / 2), 30, 0, 'lantern'); if (posts && !fuelFor({ k: 'torch_post' }, 1, 5)) need('resin|stick', Math.ceil(posts / 2), 30, 0, 'torch');
    who = G.folk().some(function (p) { return p.act && p.act.lamps; }); if (h > 230 && !who && ((wax && fuelFor({ k: 'lamp' }, 1, 5)) || (posts && fuelFor({ k: 'torch_post' }, 1, 5)))) for (i = 0; i < l.length; i++) if (LAMPS[l[i].k] && placeOf(l[i])) { jobs.push({ k: 'fire', build: l[i].id, what: 'lamps', u: 50 + (h > 280 ? 14 : 0) }); break; }
  }
  var WORDS = { steam_engine: 'the steam engine', generator: 'the power house', steam_train: 'the train', mine_pump: 'the pump', bathhouse: 'the bathhouse', lighthouse: 'the light by the sea', idol: 'the flame', balloon: 'the balloon' };
  function stokeLabel(b, load) { var q = PLACE[b.k]; return q.by === OIL ? (b.k === 'rocket' ? 'Filling the rocket' : 'Filling the tank') : load.coal ? 'Shoveling coal into ' + WORDS[b.k] : 'Bringing ' + (load.charcoal ? 'charcoal' : 'wood') + ' for ' + WORDS[b.k]; }
  function believes(p, b) { var o = (G.S.idols || NONE).filter(function (o) { return o.build === b.id; })[0]; return !!o && !!p.faith && p.faith.id === o.faith; }          // nobody feeds the flame of somebody else's faith
  function stoke(p, b) {
    var q = placeOf(b), load = q && !q.heat && fuelFor(b, 1, top(q) - full(b), arms(p)); if (!load || G.age(p) < 12 || (b.k === 'idol' && !believes(p, b))) return null;
    return act('fire', stokeLabel(b, load), [G.acts.toPile(), ['do', 'fire', 'take', b.id], G.acts.toBuild(b), ['fire', 'put', b.id, KNEEL]], { fire: b.id });
  }
  /* One evening they go around with a light and something to burn, from post to post, the nearest one first. */
  function rounds(p) {
    var l = G.houses().filter(function (b) { var q = LAMPS[b.k] && placeOf(b); return q && !b.doomed && full(b) < q.most * 0.7; }), steps, x = p.x, y = p.y, k, i, b, d, best, n = { lamp: 0, torch_post: 0 }, load = {}, more, most = pace() > 0.5 ? 9 : 3; if (!l.length || G.age(p) < 10) return null;
    steps = [G.acts.toPile(), ['do', 'fire', 'take', l[0].id]]; for (k = 0; k < most && l.length; k++) { for (best = 0, d = 1e9, i = 0; i < l.length; i++) if (G.dist(x, y, l[i].x, l[i].y) < d) { d = G.dist(x, y, l[i].x, l[i].y); best = i; } b = l.splice(best, 1)[0]; if (d > 60) break; n[b.k] += PLACE[b.k].most - full(b); x = b.x; y = b.y; steps.push(G.acts.toBuild(b), ['fire', 'put', b.id, 8]); }
    for (k in n) if (n[k] > 0 && (more = fuelFor({ k: k }, 1, n[k], 8))) for (i in more) load[i] = (load[i] || 0) + more[i]; for (k in load) return act('fire', 'Lighting the lamps', steps, { lamps: load, light: known('lantern') ? 'lantern' : 'torch', open: {} }); return null;
  }
  function takeFor(p, a, b) { var q = PLACE[b.k], load = a.lamps || fuelFor(b, 1, top(q) - full(b), arms(p)), k; if (!load) return -1; if (a.lamps) for (k in load) { load[k] = Math.min(load[k], has(k)); if (load[k] < 1) delete load[k]; } take(p, load); return p.carry ? 1 : -1; }
  /* Into the bunker, the tank or the lamp. A piece of wax is more than one lamp holds: what is left of it goes into the next one. */
  function fill(p, b, all) {
    var q = PLACE[b.k], a = p.act || {}, by = q.by || GIVES, open = a.open, f = full(b), k, x, n = 0, id = null; if (open && open[b.k]) { x = Math.min(open[b.k], q.most - f); f += x; open[b.k] -= x; n = x > 0 ? 1 : 0; }
    for (k in all) while (by[k] && all[k] > 0 && q.most - f > Math.min(q.most, by[k]) * 0.3) { all[k]--; n++; id = id || k; x = Math.min(by[k], q.most - f); f += x; if (open) open[b.k] = (open[b.k] || 0) + by[k] - x; }
    if (!n) return; b.fuel = cents(f); b.fed = [p.id, id || 'wax', n, Math.floor(G.S.tick)]; if (b.dim) { delete b.dim; wires(); flipped(); } G.fx(q.by === OIL ? 'splash' : 'spark', b.x + (b.w || 1) / 2, b.y + (b.h || 1) - 0.4);
  }

  /* ================================================================ nothing is made without heat
     js/40-mind.js, before somebody makes something at a fire or in a workshop: {load: steps at the stores, stoke: steps at the place, more: what the act has to remember}, null if it takes nothing, or {act} if something else comes first (null: it cannot be done now). */
  function heatOf(it) { var q = it && it.at && PLACE[it.at], k; if (!q || !q.heat) return 0; for (k in it.uses) if (/coal|charcoal/.test(k)) return 0; return q.heat; }          // where charcoal is part of the recipe, it is what melts it
  G._.hot = function (p, it, b) {
    var h, f, t = G.hereTown(); if (b.k === 'campfire') {
      if (b.state === 1) return { act: helpers(b) ? null : kindle(p, b, { light: true, gap: Math.max(80, wish(b, t) - fuelOf(b)) }) }; f = b.state ? 0 : fuelOf(b); if (f > 24 * rate(t)) return { more: { hearth: b.id } };
      if (!pickFuel(p, 40, true)) return { act: helpers(b) > 1 ? null : forest(p, b, 80) }; return { load: [['do', 'fire', 'load', b.id]], stoke: [['fire', 'put', b.id, 9]], more: { hearth: b.id, heat: { b: b.id, n: 0 } } };
    }
    h = heatOf(it); if (!h) return null; f = full(b); if (f >= h) return { more: { heat: { b: b.id, n: h } } }; if (!fuelFor(b, h - f, h - f + 1)) return { act: null };
    return { load: [['do', 'fire', 'load', b.id]], stoke: [['fire', 'put', b.id, 9]], more: { heat: { b: b.id, n: h } } };
  };
  /* It is made: that much has burned. */
  G._.spent = function (a) { var b = a.heat && build(a.heat.b); if (b && a.heat.n) b.fuel = cents(Math.max(0, full(b) - a.heat.n)); };
  /* The fire has gone out under the pot. */
  G._.wentOut = function (a) { var b = a.hearth && build(a.hearth); return !!b && b.k === 'campfire' && b.state !== 0; };
  /* How many sticks are missing before one more of this can be made: for the list of jobs. */
  G._.heatNeed = function (it) { var h = heatOf(it), l, i, f = 0; if (!h) return 0; l = G.built(it.at); for (i = 0; i < l.length; i++) f = Math.max(f, full(l[i])); return !l.length || f >= h ? 0 : Math.ceil((h - f) / GIVES.stick); };
  /* Is there a place of this kind where something could be made right now, or with what lies in the stores? */
  G._.coldAt = function (k, it) {
    var l = G.built(k), h, i; if (!l.length) return false; if (k === 'campfire') return l.every(function (b) { return b.state === 1; }) && !((drills() || flints()) && (has('stick') > 1 || l.some(function (b) { return fuelOf(b) >= 30; }))); h = heatOf(it); if (!h) return false; for (i = 0; i < l.length; i++) if (full(l[i]) >= h || fuelFor(l[i], h - full(l[i]), h)) return false; return true;
  };

  /* ---- cars, airplanes, balloons, rockets and trains ---- */
  G._.canGo = function (b) { var q = placeOf(b); return !q || (!b.dim && (!q.trip || full(b) >= uses(q))); };
  G._.wentOff = function (b) { var q = placeOf(b); if (q && q.trip) b.fuel = cents(Math.max(0, full(b) - uses(q))); };
  /* A long way by train or by car, and a steamer across the sea: a load from the stores for the whole of it. Without one they walk, or put up the sails. */
  G._.fuelRide = function (t, k) { var s = t.stock, id = k === 'car' ? 'oil' : s.coal >= 1 ? 'coal' : 'charcoal'; if (!(s[id] >= 1)) return false; s[id]--; if (!(s[id] > 0)) delete s[id]; return true; };
  G.on('voyage', function (e) { var t = e && e.ship, home; if (!t || e.what !== 'leave' || t.k !== 'ship' || !(home = G.byId(G.S.towns, t.home)) || !G.knows(home, 'steam_engine')) return; if (!G._.fuelRide(home, 'ship')) t.sails = 1; });
  /* Whoever goes down into a mine fills the lamp first, if there is anything for it. Every few shifts that is a piece of wax, or of fat. */
  G._.lampFat = function () { var u = ['wax', 'meat', 'candle', 'oil'].filter(function (k) { return has(k) > (k === 'meat' ? G.folk().length * 0.5 : 0); })[0]; if (!u) return false; if (G.chance(0.2 * pace())) G.addStock(u, -1); return true; };

  /* ================================================================ on the road
     Whoever sleeps beside the road would like a fire as well. It takes a drill or a flame, and something to burn: what lies around there, or the few sticks they have with them (trip.wood: for so many nights). On ice, on sand and on bare rock there is
     nothing to pick up, and in a storm nothing burns. Then they lie close together and are cold. trip.fire: 1 while one burns, 0 when there is none, and nothing by day. js/48-voyage.js walks them, js/70-view.js draws it. */
  var BARE = {}; ['ICE', 'SAND', 'GRAVEL', 'CLIFF', 'SHALLOW', 'DEEP', 'SEA'].forEach(function (k) { if (G.T[k] !== undefined) BARE[G.T[k]] = 1; });
  function nightFire(t) {
    var home = G.byId(G.S.towns, t.home), k = G.landAt ? G.landAt(t.x, t.y, 9) : 0, sky = t.over || 'clear', crew = t.crew.map(person).filter(Boolean), flame, around, cold, q; if (!home || !crew.length) return;
    flame = G.knows(home, 'fire_drill') || crew.some(function (p) { return p.gear && p.gear.hand && G.useOfGear && G.useOfGear(p.gear.hand) === 'light'; }); around = !BARE[k] && (k !== G.T.DRY || G.chance(0.6));
    t.fire = flame && (around || t.wood > 0) && !/^(storm|blizzard)$/.test(sky) && !(sky === 'rain' && G.chance(0.4)) ? 1 : 0; if (t.fire && !around) t.wood--; else if (around && k !== G.T.DRY) t.wood = Math.min(2, (t.wood || 0) + 1);          // where there is wood, they take some along for the next night
    if (t.fire) { crew.forEach(function (p) { p.need.warm = Math.max(p.need.warm, 58); }); return; } cold = k === G.T.ICE || /^(snow|blizzard)$/.test(sky) ? 1 : sky === 'clear' ? 0.5 : 0.7;
    crew.forEach(function (p) { p.need.warm = Math.max(6, p.need.warm - 14 - 26 * cold); G.bother(p, 'warmth', 6 + 10 * cold); }); if (!flame || G.S.flow > 2) return; q = G.pick(crew); if (G.age(q) > 11 && G.chance(0.4)) feel(q, 'bare', 1);
  }
  var voyages = G.voyages;
  G.voyages = function () {
    var l, i, t; voyages(); l = G.S.trips; if (l) for (i = 0; i < l.length; i++) { t = l[i]; if (t.camp && !t.sea ? t.fire !== undefined : t.fire === undefined) continue; if (G.mine && !G.owns(G.tripAt(t))) continue; if (t.camp && !t.sea) nightFire(t); else delete t.fire; }
  };
  G.on('voyage', function (e) { var t = e && e.ship, home; if (!t || e.what !== 'leave' || t.st !== 'out' || t.sea || !(home = G.byId(G.S.towns, t.home)) || !(home.stock.stick > 8)) return; home.stock.stick -= 3; t.wood = 1; });

  /* ================================================================ words */
  var LOG = {
    out: ['The fire in {t} went out. Everybody looked at everybody else, and then at the place where the woodpile should have been.', 'The fire in {t} went out. It had always been there when they looked, and nobody had asked what it lived on.', 'In {t} they came back to a heap of gray ash. Somebody had thought that somebody else had put wood on.'],
    spin: ['{p} got the fire in {t} going again, with a stick between two palms, a little smoke and a good deal of breath. Since then somebody counts the wood every evening.', '{p} knelt in front of the ashes in {t} and turned the stick until it smoked. When it burned, everybody was very friendly to it, and went to find wood.'],
    ember: ['{p} carried an ember across {t} on a piece of bark and lit the cold fire with it. It is the same fire as before, {p} says. It has only been away for a while.'],
    strike: ['{p} struck a spark out of a flint with a piece of iron, and the cold fire in {t} was burning before anybody had found the drill.'],
    night: ['{p} got up in the middle of the night, put some wood on the fire and lay down again. In the morning the others thought that it had lasted by itself.', 'Somebody in {t} gets up at night to feed the fire. It was {p}. Now that everybody knows, it is always going to be {p}.']
  }, FEEL = {
    cold: ['Held out both hands to the fire, and it was ash.', 'Poked around in the ashes and found nothing in there that was still awake.', 'The fire is out. It was somebody else\u2019s turn, and {he} knows whose.'],
    spun: ['Turned the stick until it smoked, and then blew until there was a flame. Both palms are sore.', 'Got the fire going. It is mostly a matter of not stopping.', 'Smoke first, then nothing, then smoke, then fire. {He} would not have missed it.'],
    failed: ['Turned the stick until it smoked, and then it stopped smoking.', 'Spent a long time on the fire, and has two blisters to show for it.'], wet: ['Tried to light a fire in the wet. The wet had been there first.', 'The sticks are damp, the drill is damp, and so is {he}.'],
    struck: ['Flint, iron and a handful of dry moss. It caught at the second try.', 'Struck a spark, and it fell where it should for once.'], ember: ['Carried an ember over on a piece of bark, and did not breathe until it had caught.', 'Borrowed a little fire. One can take as much as one likes, and there is no less of it.'],
    embers: ['There was still something red under the ash. A little wood, and it was a fire again.', 'Blew on the embers and got a face full of ash, and then a flame.'], night: ['Got up in the dark and put some wood on. The others went on snoring.', 'Woke because the light had changed. Fed the fire, and watched it for a while.'], log: ['Put a big log on for the night. It looked back at {him} like a bear.', 'A log for the night, and one that will do for morning.'],
    bare: ['No wood for miles. They slept back to back, and everybody said that it was not that cold.', 'A night on bare ground without a fire. The stars were very close, and no help at all.', 'There was nothing to burn out there but the drill.']
  };
  function one(key, l) { var S = G.S, m = S.saidLast || (S.saidLast = {}), i = Math.floor(G.rnd() * l.length); key = 'f_' + key; if (l.length > 1 && m[key] === i) i = (i + 1) % l.length; m[key] = i; return l[i]; }
  function words(s, p, t) { var f = p && p.sex === 'f'; return s.replace(/\{(\w+)\}/g, function (m, k) { return k === 'p' ? p.name : k === 't' ? String(t.name).replace(/^The /, 'the ') : k === 'he' ? (f ? 'she' : 'he') : k === 'He' ? (f ? 'She' : 'He') : k === 'him' ? (f ? 'her' : 'him') : f ? 'her' : 'his'; }); }
  function feel(p, key, chance) { if (G.note && G.chance(chance * Math.max(0.12, Math.min(1, pace())))) G.note(p, 'feeling', 'campfire', words(one('f' + key, FEEL[key]), p), '', null); }
  /* The first time it is news, and after that only now and then. */
  function tell(t, what, p, how) {
    var h = t.hearth || (t.hearth = {}), first = h[what] === undefined, l; if (!first && (G.since(h[what]) < 8 || !G.chance(0.25))) return; if (first && t !== G.S.towns[0] && !G.chance(0.4)) { h[what] = G.S.tick; return; }
    h[what] = G.S.tick; l = LOG[how] || LOG[what] || LOG.spin; G.log('note', words(one('l' + (how || what), l), p, t), { who: p ? [p.id] : [], what: 'campfire', big: first && what === 'lit' });
  }

  /* ---- for the card of a place, in the words of whoever looks at it: js/90-ui.js ---- */
  var COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function num(n) { return COUNT[n] || String(n); }
  function some(n, one_, many) { return n < 1.5 ? 'one more ' + one_ : 'about ' + num(Math.round(n)) + ' more ' + many; }
  /* Until when, by the light: n ticks from now. */
  function until(n) {
    var h = hour() + n, d = h >= DAY; h = h % DAY; if (n >= DAY) return n < DAY * 1.5 ? 'for a whole day' : 'for ' + num(Math.round(n / DAY)) + ' days';
    return n < 16 ? 'for a few more minutes' : n < 36 ? 'for another hour or so' : h < 16 ? 'until first light' : h < 140 ? (d ? 'until tomorrow morning' : 'until the middle of the morning') : h < 215 ? (d ? 'until noon tomorrow' : 'until noon') : h < 290 ? (d ? 'until tomorrow afternoon' : 'until the afternoon') : h < 345 ? (d ? 'until tomorrow evening' : 'until the evening') : h < 385 ? 'until it is dark' : h < 440 ? 'for half the night' : 'for most of the night';
  }
  function lastFed(b) { var f = b.fed, p = f && G.person(f[0]), it; if (!p || G.S.tick - f[3] > DAY) return ''; it = G.item(f[1]); return f[1] === 'light' ? ' ' + p.name + ' lit it.' : it ? ' ' + p.name + ' put on the last of it: ' + (f[2] > 1 ? num(f[2]) + ' ' + low(G.nameOf(f[1], 2)) : G.an(f[1]).replace(/^(coal|charcoal)$/, 'a load of $1')) + '.' : ''; }
  function fireCard(b) {
    var f = fuelOf(b), t = G.hereTown(), how; if (b.state === 0) return f / rate(t) < 16 ? 'It is burning low. It needs wood.' : 'It is burning. The wood will last ' + until(f / rate(t)) + '.' + lastFed(b);
    if (b.state === 2) return 'Only the embers are left. Fresh wood would wake it up again, for another ' + ((b.glow || GLOW) / rate(t) > 34 ? 'hour or two' : 'hour or less') + '.';
    how = flameFor(null, b) ? 'a flame from another fire' : flints() ? 'somebody with a flint and a piece of iron' : drills() || !known('fire_drill') ? 'somebody with a fire drill' : 'a fire drill, and there is none in the stores'; return 'It has gone out. ' + (f >= 30 ? 'There is wood on it, and now it needs ' + how + '.' : 'It needs dry wood and ' + how + '.');
  }
  G.fireWords = function (b) {
    var back = G.hereTown(), t = b && G.byId(G.S.towns, b.town), s = ''; if (!b || !t || b.k === 'site') return ''; G.enterTown(t); try { s = b.k === 'campfire' ? fireCard(b) : placeCard(b); } finally { if (back) G.enterTown(back); } return s;
  };
  function placeCard(b) {
    var q = placeOf(b), n, f; if (b.k === 'lamp' && b.state) return b.dim ? 'It is dark. The power house has nothing left to burn.' : ''; if (!q) return ''; f = full(b); n = uses(q);
    if (q.heat) return f < q.heat ? 'It is cold. Whoever wants to make something here has to bring ' + (q.ids === COAL ? 'charcoal, coal or wood.' : 'wood.') : 'There is fuel in it for ' + some(Math.floor(f / q.heat), 'thing', 'things') + '.';
    if (q.trip) return f < n ? (q.by ? 'The tank is empty. Somebody has to bring oil.' : 'It stays on the ground until somebody brings something to burn.') : 'There is enough in it for ' + some(Math.floor(f / n), 'trip', 'trips') + '.';
    if (idleHouse(b)) return 'It stands still. The power comes for nothing now.'; if (b.dim || f <= 0) return { lamp: 'It is dark. Somebody has to bring wax or oil.', torch_post: 'It is dark. Somebody has to bring resin and sticks.', bathhouse: 'The water is cold. Nobody has brought any wood.', lighthouse: 'It is dark, and the ships have to feel their way.' }[b.k] || 'It stands still. There is nothing left to burn, neither coal nor wood.';
    n = f / Math.max(0.01, n); if (LAMPS[b.k]) return 'It lights the way at night. There is enough in it for ' + some(n, 'night', 'nights') + '.'; return (q.eats ? 'What it has to burn' : 'The wood') + ' will last for ' + some(n, 'day', 'days') + '.';
  }
  /* For whoever draws it. A campfire: 0 a fire, 3 a small one, 2 embers, 1 ash. Everything else as it is, or 9: nothing burns in it, and nobody is working there (use) with a fire of their own. */
  G._.unlit = function (b) { var q = PLACE[b.k]; return !!b.dim || (b.k === 'campfire' ? b.state === 1 : !!q && !!q.heat && b.fuel !== undefined && b.fuel < q.heat); };
  var DARK = { oven: 1, kiln: 1, smelter: 1, forge: 1, bathhouse: 1, lighthouse: 1, torch_post: 1, steam_engine: 1, generator: 1, steam_train: 1, mine_pump: 1 };
  /* How full it is, 0 to 1, for a bar on its card and the label under the pointer; null for whatever needs no fuel. Of a campfire: 1 is as much wood as it can hold. Nothing is changed by asking. */
  G._.fuelLeft = function (b) { var q; if (!b || b.k === 'site') return null; if (b.k === 'campfire') return b.state === 2 || b.state === 1 && !(b.fuel > 0) ? 0 : G.clamp((b.fuel === undefined ? FIRST : b.fuel) / MOST, 0, 1); q = placeOf(b); return !q ? null : G.clamp((b.fuel === undefined ? (q.first || 0) : b.fuel) / q.most, 0, 1); };
  G._.fireLook = function (b, use) { return b.k === 'campfire' ? (b.state ? b.state : b.fuel !== undefined && b.fuel < LOW * pace() ? 3 : 0) : DARK[b.k] && G._.unlit(b) && !(use && !b.dim) ? 9 : b.state || 0; };

  /* An old world: what runs there has run for years, and does not stop at once. */
  G.on('loaded', function () { var S = G.S, i, b, q; if (!S || !S.builds || S.burns) return; S.burns = 1; for (i = 0; i < S.builds.length; i++) { b = S.builds[i]; if (b.fuel !== undefined) continue; q = placeOf(b); if (q) b.fuel = cents(Math.min(q.most * 0.7, 640)); } });
  G._.fire = { GIVES: GIVES, PLACE: PLACE, MOST: MOST, GLOW: GLOW, wish: wish, lack: lack, rate: rate, pace: pace, burn: burn, feed: feed, kindle: kindle, forest: forest, pickFuel: pickFuel, fuelFor: fuelFor, stoke: stoke, rounds: rounds, carried: carried, power: power, uses: uses, full: full, heatOf: heatOf, alight: alight, flameFor: flameFor, tend: tend, wet: wet };
})();
