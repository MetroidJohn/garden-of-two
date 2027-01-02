/* Garden of Two — chatter: what people say to themselves and in passing. Only for whoever is watching: it reads the world and never changes it. Plan: design/CHATTER.md. The lines are in js/46-chatter-*.js.

   G._.moments(p)           [[weight, context, slots], ...]: everything that is true for somebody just now: what they do, need, feel and see, whom they are with, and what has happened lately to them,
                          to their family and to their town. What is special today weighs more than the weather
   G._.mutter(p, seed)      {text, context, again} or null: one line for it. again: how many lines ago somebody said it last, 0 if that is too long ago to remember
   G._.passing(p, q, seed)  [what p says, what q answers] for two who are close to each other, or null
   G.chatter              the same in two steps for js/78-chatter-view.js: find(p, seed, like) and meet(p, q, seed) look for a line, say(c) remembers that it has been said

   Nothing in here is saved, and nothing in here throws the dice of the world: a world lives the same life with and without anybody muttering. So it never enters a town
   (that would move what js/40-mind.js keeps in mind) and only asks functions that look and do not touch. */
(function () {
  'use strict';
  G._.CHATTER = {};
  G.chat = function (id, l) { var c = G._.CHATTER[id] = G._.CHATTER[id] || { early: [], old: [], late: [] }, k; for (k in c) if (l[k]) c[k] = c[k].concat(l[k]); };

  var C = G.C, DAY = C.DAY, NONE = [], EMPTY = {}, LEVELS = ['early', 'old', 'late'], TONGUE = [0, 1, 2, 2, 3, 3, 4, 4, 5];          // the ages, by how they talk: js/45-talk.js, G.speech
  function low(s) { s = String(s); return s.charAt(0).toLowerCase() + s.slice(1); }
  function called(t) { return String(t && t.name).replace(/^The /, 'the '); }
  function set(words) { var o = {}; words.split(' ').forEach(function (k) { o[k] = 1; }); return o; }
  function bond(p, q) { return (p.bond && p.bond[q.id]) || 0; }
  function far(p, q) { var x = p.x - q.x, y = p.y - q.y; return Math.sqrt(x * x + y * y); }
  /* From somebody to the nearest edge of a building, in tiles. */
  function gap(p, b) { var x = Math.max(b.x - p.x, 0, p.x - b.x - (b.w || 1)), y = Math.max(b.y - p.y, 0, p.y - b.y - (b.h || 1)); return Math.sqrt(x * x + y * y); }
  /* One of a list, the same one for an hour or two, and another one for everybody. */
  function one(list, p, salt) { return list.length < 2 ? list[0] : list[Math.floor(G.hash(p.id, Math.floor(G.S.tick / 190), salt) * list.length)]; }

  /* ================================================================ what was just now
     A world does not write down that somebody has put down a finished pot a moment ago, or that the rain has just stopped. Kept here for as long as it is worth a word, by person or by town. */
  var just = {}, ill = {}, slept = {}, dried = {}, road = {}, towns = {}, grids = {}, names = {};
  function forget() { just = {}; ill = {}; road = {}; slept = {}; dried = {}; towns = {}; grids = {}; names = {}; }
  function now(p, k, w, o, n) { if (!p || !G.S) return; var l = just[p.id] || (just[p.id] = []); l.push({ k: k, w: w, o: o || EMPTY, t: G.S.tick, n: n || 60 }); if (l.length > 4) l.shift(); }
  function done(e, first) { var it = e.id && G.item(e.id); if (!it || !e.by || it.kind === 'food') return; now(e.by, it.w ? 'build_done' : 'make_done', first ? 30 : 22, thing(e.id), first ? 130 : 55); if (first) now(e.by, 'proud_day', 12, null, DAY); }
  G.on('loaded', forget);
  G.on('made', function (e) { done(e); }); G.on('new', function (e) { done(e, true); });
  G.on('love', function (e) { now(e.a, 'love', 20, { x: e.b.name }, DAY); now(e.b, 'love', 20, { x: e.a.name }, DAY); });
  G.on('sky', function (e) { if (e.town && /^(rain|storm)$/.test(e.was) && !/^(rain|storm|snow|blizzard)$/.test(e.kind)) dried[e.town.id] = G.S.tick; });
  G.on('day', function () { G.S.people.forEach(function (p) { if (p.sick) ill[p.id] = G.S.tick; }); });
  var breaks = G.breaks; if (breaks) G.breaks = function (p, id) { var r = breaks.apply(this, arguments); if (r) now(p, 'tool_broken', 26, thing(id), 90); return r; };          // js/43-gear.js: it broke in their hands

  /* ================================================================ words for things */
  /* "bread oven" and "a bread oven". many: something one cannot put "a" before. */
  function thing(id) {
    var n; if (names[id]) return names[id]; if (!id || !(G.item(id) || (G.RAW && G.RAW[id]))) return null;
    n = low(G.nameOf(id)).replace(/^the /, ''); return (names[id] = { thing: n, athing: G.an(id), many: G.an(id) === n || /^the /.test(G.an(id)) });
  }
  function heaps(id) { return id && thing(id) ? { thing: low(G.nameOf(id, 2)).replace(/^the /, ''), many: true } : null; }          // "logs"
  function food(id) { var k = 'f' + id; return names[k] || (names[k] = id && G.item(id) ? { food: low(G.nameOf(id, 2)), many: true } : null); }

  /* ================================================================ what there is to know about a town today
     Worked out for all of its people at once: who is there, once an hour (40 ticks); what they own, know, have decided and have been through, every few hours, and at once when something has happened. */
  var HOT = set('comet redmoon eclipse lights'), MADE = set('tool goods place home');
  ['new', 'learn', 'birth', 'death', 'arrive', 'love', 'law', 'rule', 'war', 'peace', 'realm', 'woe', 'era', 'voyage'].forEach(function (e) { G.on(e, function () { towns = {}; }); });
  function facts(t) {
    var S = G.S, f = towns[t.id], tick = S.tick, n = S.people.length; if (f && f.S === S && f.n === n && tick >= f.at && tick - f.at < 40) return f;
    if (!f || f.S !== S || f.n !== n || tick < f.slow || tick - f.slow > 240) { f = towns[t.id] = { S: S, n: n, t: t, here: called(t), slow: -1, own: new Map() }; }
    f.at = tick; f.day = Math.floor(tick / DAY); who(f, t, S, tick); if (f.slow < 0) { f.slow = tick; what(f, t, S, tick); } return f;
  }
  function who(f, t, S, tick) {
    var use = f.use = {}, i, k, q, o; f.folk = []; f.away = []; f.homes = {}; f.guests = []; f.fresh = []; f.sides = []; f.sore = {}; f.theft = 0;
    for (i = 0; i < S.people.length; i++) {
      q = S.people[i]; if (q.at || q.town !== t.id) { if (q.at && (o = G.trip && G.trip(q.at)) && o.home === t.id) { f.away.push(q); if (o.to && o.to !== t.id && G.byId(S.towns, o.to)) road[q.id] = { t: tick, town: called(G.town(o.to)) }; } continue; }
      f.folk.push(q); if (q.pose === 'sleep') slept[q.id] = tick; if (q.sick) ill[q.id] = tick; if (q.home) (f.homes[q.home] = f.homes[q.home] || []).push(q); if (q.guest) f.guests.push(q);
      if (q.gear) for (k in q.gear) if (k !== 'of') use[q.gear[k]] = 1; if (q.own) for (k in q.own) use[k] = 1; if (q.wear) use[q.wear.id] = 1; if (q.tool) use[q.tool] = 1;
      if (q.from === 'traveler' && tick - (q.arrived || 0) < 8 * DAY && G.since(q.arrived || 0) < 1) f.fresh.push(q); if (q.lost && tick - q.lost.t < 2 * DAY) f.theft = 1;
      if (q.side && G.sideOf && (o = G.sideOf(q)) && f.sides.indexOf(o) < 0) f.sides.push(o);
    }
    (S.grudges || NONE).forEach(function (g) { if (g.heat > 6) { (f.sore[g.a] = f.sore[g.a] || []).push(g); (f.sore[g.b] = f.sore[g.b] || []).push(g); } });
    k = f.away.map(function (q) { return q.id; }).join(); if (k !== f.gone) { f.gone = k; f.own = new Map(); }          // nobody goes on missing somebody who has just come through the gate
    f.left = f.away.filter(function (q) { var x = G.trip(q.at); return x && (/^(settle|ideal|faith|move|fray)$/.test(x.why) || tick - x.since > 1.5 * DAY); });
    f.warm = G.warmth && t.sky && t.air ? G.warmth(t) : 60; f.feast = t.feast === f.day; f.meets = (S.meets || NONE).filter(function (m) { return m.town === t.id; });
  }
  function what(f, t, S, tick) {
    var K = t.known || S.known || EMPTY, i, k, q, b, e, l, o, r, it, n, use = f.use, era = G.eraOf ? G.eraOf(t).id : G.era().id, rich; n = TONGUE[era] || 0; if (!n && Object.keys(K).length > 3) n = 1;
    f.lv = n < 2 ? 0 : n < 4 ? 1 : 2; f.known = K; f.news = []; f.old = []; f.dead = []; f.deals = {}; f.traded = []; f.builds = []; f.kinds = {}; f.plan = {}; f.next = {}; f.ties = [];
    /* ---- the houses ---- */
    for (i = 0; i < S.builds.length; i++) { b = S.builds[i]; if ((b.town !== undefined && b.town !== t.id) || b.doomed) continue; f.builds.push(b); (f.kinds[b.k] = f.kinds[b.k] || []).push(b); for (r = (b.y - 5) >> 3; r <= (b.y + (b.h || 1) + 5) >> 3; r++) for (k = (b.x - 5) >> 3; k <= (b.x + (b.w || 1) + 5) >> 3; k++) { o = r * 4096 + k; (f.plan[o] = f.plan[o] || []).push(b); } }          // plan: which houses one can see from a square of 8 x 8 tiles
    /* ---- what they know: what is new, and what nobody needs anymore ---- */
    for (k in K) {
      e = K[k]; if (e.tick > 30 && tick - e.tick < 4 * DAY) f.news.push([e.tick, k]);
      it = G.INV[k]; if (it && MADE[it.kind] && it.era <= era - 2 && !use[k] && !f.kinds[k] && !((t.stock || EMPTY)[k] >= 1) && G.since(e.tick) > 12) f.old.push(k);
    }
    f.news.sort(function (x, y) { return y[0] - x[0]; }); f.ages = G.cal() / DAY / C.YEAR;
    /* ---- the stores ---- */
    rich = n = 0; for (k in t.stock) { n += t.stock[k]; it = G.item(k); if (it && it.food) rich += t.stock[k]; }
    f.full = f.folk.length > 1 && rich > f.folk.length * 9 && n > f.folk.length * 26; f.lack = (t.lack || NONE).filter(function (l) { return l.n >= 0.5 && thing(l.item); }).map(function (l) { return l.item; });
    /* ---- who decides, and what was decided ---- */
    r = t.rule; f.head = r && G.byId(S.people, r.head); f.laws = r && r.laws ? r.laws : NONE;
    l = f.laws[f.laws.length - 1]; f.newLaw = l && tick - l.tick < 7 * DAY && G.since(l.tick) < 1.6 ? l : null; f.oldLaws = f.laws.filter(function (l) { return G.since(l.tick) > 4; });
    f.voting = r && r.kind === 'votes' && ((r.next && r.next - G.cal() < 30 * DAY) || (r.last && tick - r.last.tick < 3 * DAY));
    /* ---- the other towns ---- */
    S.towns.forEach(function (o) {
      var q = o !== t && S.ties && S.ties[Math.min(o.id, t.id) + '|' + Math.max(o.id, t.id)], x; if (!q || !(q.met || q.trades || q.war || q.row)) return;
      x = { town: called(o), t: o, tie: q, foe: q.war || q.closed || (q.row && q.warmth < 48), friend: !q.war && !q.closed && !q.row && (q.warmth > 74 || (q.pacts || NONE).length > 1) }; f.ties.push(x); if (q.war) f.war = x;
    });
    if (S.wars && S.towns.length > 1) {
      if (!f.war) for (k in S.ties) if (S.ties[k].war && !f.warNear) { q = S.ties[k]; o = f.ties.filter(function (x) { return x.t.id === q.a || x.t.id === q.b; })[0]; if (o) f.warNear = o.town; }
      for (i = S.wars.length - 1; i >= 0 && !f.past; i--) { q = S.wars[i]; if ((q.a === t.id || q.b === t.id) && G.since(q.until) < 3) f.past = q; }
    }
    f.realm = G.realmOf ? G.realmOf(t) : null;
    /* ---- who died, who trades, who has found somebody ---- */
    for (i = S.gone.length - 1; i >= 0 && i > S.gone.length - 30; i--) { q = S.gone[i]; if (tick - q.died > 3 * DAY && G.since(q.died) > 3) break; if (q.town === t.id) f.dead.push(q); }
    for (l = S.deals || NONE, i = l.length - 1; i >= 0 && i > l.length - 50; i--) { q = l[i]; if (q.town !== t.id) continue; if (q.what && q.what.item && f.traded.indexOf(q.what.item) < 0 && f.traded.length < 5) f.traded.push(q.what.item); if (/^(asked|agreed|done|made)$/.test(q.state)) { f.deals[q.who] = f.deals[q.who] || q; f.deals[q.by] = f.deals[q.by] || q; } }
    f.masters = G.masters ? G.masters(t) : NONE; f.feud = (S.feuds || NONE).some(function (q) { return q.town === t.id && q.heat > 20; });
    f.theft2 = 0; for (l = S.cases || NONE, i = l.length - 1; i >= 0 && i > l.length - 6; i--) if (l[i].town === t.id && /^(lifted|took|stole)$/.test(l[i].k) && tick - l[i].t < 3 * DAY) f.theft2 = 1;
    f.wed = null; for (i = S.log.length - 1; i >= 0 && i > S.log.length - 40 && tick - S.log[i].t < 2 * DAY; i--) if (S.log[i].kind === 'love') { q = G.byId(S.people, S.log[i].who[0]); if (q && q.town === t.id && !f.wed) f.wed = S.log[i].who; }
    /* ---- the sky, the ground and the year ---- */
    f.zone = G.climateOf ? G.climateOf(t).zone : 'mild'; f.season = G.seasonOf ? G.seasonOf(t) : G.date().season;
    f.woe = (S.woe || NONE).filter(function (w) { return w.town === t.id; })[0] || null; f.after = null;
    for (l = S.woes || NONE, i = l.length - 1; i >= 0 && i > l.length - 5; i--) if (l[i].town === t.id && tick - l[i].until < 5 * DAY && (l[i].lost || l[i].hurt || l[i].force > 2 || (l[i].dead || NONE).length)) f.after = f.after || l[i];
    f.sign = !!t.omen || (((S.sky2 || EMPTY).events || NONE).slice(-6).some(function (e) { return HOT[e.k] && e.on && !e.done && tick >= e.from && tick - e.from < 4 * DAY && (!e.town || e.town === t.id); }));
    f.idols = (S.idols || NONE).filter(function (d) { return d.town === t.id && d.state === 'stands'; }).map(function (d) { return d.build; }); f.mines = (S.mines || NONE).filter(function (m) { return m.town === t.id; });
  }
  /* Trees, bushes and stones, by squares of 4 x 4 tiles, so that nobody has to look at all of them. */
  function around(t, x, y, r) {
    var g = grids[t.id], S = G.S, l = t.nodes || NONE, i, j, k, c, out = []; if (!g || g.of !== l || g.n !== l.length || S.tick < g.at || S.tick - g.at > 400) {
      g = grids[t.id] = { of: l, n: l.length, at: S.tick, c: {} }; for (i = 0; i < l.length; i++) if (l[i]) { k = (l[i].y >> 2) * 4096 + (l[i].x >> 2); (g.c[k] = g.c[k] || []).push(l[i]); }
    }
    for (j = (y - r) >> 2; j <= (y + r) >> 2; j++) for (i = (x - r) >> 2; i <= (x + r) >> 2; i++) if ((c = g.c[j * 4096 + i])) for (k = 0; k < c.length; k++) if (Math.abs(c[k].x + 0.5 - x) <= r && Math.abs(c[k].y + 0.5 - y) <= r) out.push(c[k]);
    return out;
  }

  /* ================================================================ what they are doing */
  var WOOD = set('log bark'), TWIGS = set('stick resin leaf'), ROCK = set('stone flint limestone'), ORE = set('copper_ore tin_ore iron_ore silver_ore coal gold salt gem cinnabar oil'), SOIL = set('clay sand'), PLANTS = set('flower herb'),
    HEAVY = set('log stone limestone clay coal copper_ore tin_ore iron_ore silver_ore gold sand brick plank steel iron bronze copper concrete glass salt'), BAKED = set('bread flatbread pie'), SEWN = set('cloth yarn leather'), NEEDLE = set('bone_needle sewing_machine spindle loom'),
    HOTMETAL = set('copper bronze iron steel nails wire copper_axe bronze_knife bronze_tools iron_tools sword helmet bell coins gold_ring gem_ring lantern'), DESK = set('paper book ink writing newspaper calendar encyclopedia hide_map'), ENGINES = set('steam_engine generator'),
    ENGINED = set('gears engine battery transistor microchip plastic lens telephone telegraph light_bulb camera radio television computer robot smartphone bicycle refrigerator air_conditioner'),
    CALLS = set('telephone smartphone telegraph'), READS = set('book newspaper encyclopedia writing hide_map'), TUNES = set('bone_flute drum lyre'), NETS = set('net fish_hook'), RESTS = set('rest nap shade'), QUIET = set('idle think visit look whisper goal'), PLAYS = set('play swim skate wrestle dance');
  /* Something a sentence can be made of, or nothing at all. */
  function doing(p, t, f, put, a) {
    var S = G.S, act = p.act, s = act && act.steps ? act.steps[act.i] : null, y = act ? act.type : '', l = act ? String(act.label || '') : '', at = !!s && s[0] !== 'go' && s[0] !== 'meet', tool = p.tool, id, it, b, n, q, o, k = p.job && p.job.k;
    if (p.carry && p.carry.id && !p.carry.parts && !at) {
      id = p.carry.id; if (HEAVY[id] ? p.carry.n > 1 : p.carry.n > 4) put(8, 'carry'); if (y === 'bring' && (o = thing(id))) put(13, 'deliver', o);
    }
    if (s && s[0] === 'fire') { b = G.byId(f.builds, s[2]); if (!b || b.k === 'campfire') put(14, s[1] === 'put' ? 'feed_fire' : 'light_fire'); return; }          // js/49-fire.js
    if ((o = p.gear && p.gear.hand) && p.pose !== 'work' && !p.in && (o === 'cart' || (G.item(o) || EMPTY).form === 'wheelbarrow')) put(4, 'drive', thing(o));
    if (y !== 'woe' && y !== 'water' && /\b(carry|fetch|bring)ing (the |some )?water\b/i.test(l)) return put(12, 'fetch_water');
    if (!at && s) { if (y === 'eat' && p.need.food < 80) put(2, 'hungry'); else if (y === 'drink' && p.need.water < 72) put(2, 'thirsty'); else if (y === 'sleep') put(2, 'tired'); }          // on their way to supper, to the river or to bed
    if (y === 'gather' || y === 'dig') {
      id = s && s[0] === 'pick' ? s[2] : act.gain && act.gain.id; if (!id || !at || s[0] === 'way') return;
      if (y === 'dig' || ORE[id] || /^Deep in/.test(l)) put(12, 'mine'); else if (WOOD[id]) put(12, 'chop'); else if (ROCK[id]) put(12, 'pick_stone'); else if (SOIL[id]) put(12, 'dig'); else if (id === 'stick' || id === 'resin') put(11, 'pick_wood'); else if (PLANTS[id]) put(7, 'flowers'); else if (id === 'wax' || id === 'honey') put(12, 'bees');
      else if (id === 'fish') { put(11, 'fish'); if ((act.spent || 0) > 18 && !p.carry) put(9, 'fish_none'); } else if (id === 'root') { put(6, 'dig'); put(8, 'pick_food', food(id)); } else if (G.RAW[id] && G.RAW[id].food && (o = food(id))) put(12, 'pick_food', o); else if (id === 'grain') put(10, 'harvest');
      return;
    }
    if (y === 'water') return put(at && s[1] !== 'work' ? 12 : 10, at && s[1] !== 'work' ? 'water_field' : 'fetch_water');
    if (y === 'farm') {
      b = act.at && G.byId(f.builds, act.at);
      if (/bee|swarm|honey/i.test(l) || (b && b.k === 'skep')) return at && put(12, 'bees'); if (/^Sow/.test(l)) return at && put(12, 'sow'); if (/harvest/.test(l)) return at && put(12, 'harvest'); if (!at) return;
      if (b && b.k === 'field') return; if ((b && b.k === 'pen') || /goat|animals/.test(l)) put(12, 'tend', { animal: 'goat' }); else put(12, 'fish'); return;
    }
    if (y === 'swarm') return put(12, 'bees');
    if (y === 'plant') return at && put(12, /tree/i.test(l) ? 'plant_tree' : 'flowers');
    if (y === 'build') { o = act.project && G.byId(t.projects || NONE, act.project); id = o ? o.what : act.wreck; o = id && thing(id); if (o && at) put(12, 'build', o); return; }
    if (y === 'wreck') return at && put(12, 'wreck');
    if (y === 'mend') { if (!at && s) return; for (n = act.i; n < act.steps.length && !b; n++) if (/^(mended|repaired)$/.test(act.steps[n][1])) b = G.byId(f.builds, act.steps[n][2]); o = b && b.k !== 'site' && thing(b.k); if (o) put(11, 'mend', o); return; }
    if (y === 'make' || y === 'craft') {
      if (!at || s[0] !== 'craft') return; o = act.project && G.byId(t.projects || NONE, act.project); id = o ? o.what : act.gain && act.gain.id; it = id && G.item(id);
      if (it && it.kind === 'food') { if (BAKED[id]) put(12, 'bake'); else put(12, 'cook', food(id)); return; }
      if (it) { put(9, 'make', thing(id)); if (it.kind === 'wear' || SEWN[id] || (NEEDLE[tool] && it.mat !== 'bone')) put(8, 'sew'); if (HOTMETAL[id] || /^(forge|smelter)$/.test(it.at || '')) put(8, 'smith'); if (id === 'flour') put(14, 'mill'); if (DESK[id]) put(8, 'office'); if (id === 'computer' || id === 'microchip') put(9, 'computer'); if (id === 'camera') put(8, 'photo'); if (ENGINED[id] || ENGINES[it.at]) put(8, 'machine'); }
      else if (y === 'craft' && READS[tool]) put(11, 'read'); else if (y === 'craft') { q = { tailor: 'sew', weaver: 'sew', smith: 'smith', baker: 'bake', engineer: 'machine', scribe: 'office', teacher: 'read', trader: 'office', singer: 'music' }[k]; if (q) put(11, q); if (k === 'cook' && (o = food('stew')) && f.known.stew) put(10, 'cook', o); }
      return;
    }
    if (y === 'eat') { id = (act.meal && act.meal[0]) || (act.steps[act.steps.length - 1] || NONE)[3]; if (at && s[0] === 'pose' && (o = food(id))) put(13, 'eat', o); return; }
    if (y === 'drink') return at && put(12, 'drink');
    if (y === 'hunt') { q = s && /^(stalk)$/.test(s[0]) ? G.byId(t.animals || NONE, s[1]) : null; o = q ? q.k : (/(deer|rabbit|goat|boar|duck)/.exec(l) || NONE)[1]; if (o && !p.carry) put(act.tries ? 5 : 11, 'hunt', { animal: o }); if (act.tries && !p.carry) put(18, 'hunt_miss'); return; }
    if (RESTS[y]) { if (at || !s) { put(9, 'rest'); if (y === 'shade') put(10, 'shade'); } return; }
    if (y === 'market') return at && put(13, 'market'); if (y === 'phone') return at && put(14, 'phone'); if (y === 'radio') return at && put(14, 'radio'); if (y === 'cinema') return at && put(8, 'rest');
    if (y === 'drive') { b = p.in && G.byId(f.builds, p.in); return p.in && put(16, 'drive', thing((b && b.k) || 'car')); }
    if (y === 'music') return at && put(12, 'music'); if (y === 'swim') return at && put(13, 'swim'); if (y === 'stars') return at && (S.tick % DAY > C.DUSK || S.tick % DAY < 20) && put(12, 'stars');
    if (y === 'teach' || y === 'learn') { q = act.with && G.person(act.with); if (q && q.died === undefined) put(13, y, { x: q.name }); return; }
    if (/^(Learning with|Listening to) /.test(l) && act.with && (q = G.person(act.with))) return put(11, 'learn', { x: q.name });
    if (y === 'feast') return at && put(12, 'feast'); if (y === 'together') { if (at) put(9, /Sing|dance/i.test(l) ? 'music' : /story/.test(l) ? 'history' : 'fireside'); return; }
    if (y === 'rite' || y === 'worship') { if (at) { o = faithName(p); if (o) put(12, 'rite', { faith: o }); if (y === 'worship') put(12, 'idol'); } return; }
    if (y === 'watch' || y === 'drill') return put(12, 'guard'); if (y === 'flowers') return at && put(12, 'flowers'); if (y === 'explore') return at && put(5, 'think');
    if (y === 'sneak') return put(8, 'guilty'); if (y === 'skate' || y === 'wrestle') return at && put(5, 'happy'); if (y === 'warm') return at && put(10, 'cold'); if (y === 'shelter') return at && put(5, 'storm'); if (y === 'search') return put(12, 'thief'); if (y === 'grieve') return;
    if (y === 'meet') { if (/pebble|vote|jar/i.test(l) || (s && s[2] === 'count')) put(16, 'vote'); return; }
    if (y === 'goal' || y === 'whisper' || y === 'heed') {                    // what they live for, what they were told in a dream, what their conscience says: the label knows what it is
      if (!at) return;
      if (/flowers/i.test(l)) put(10, 'flowers'); else if (/plant.*tree/i.test(l)) put(12, 'plant_tree'); else if (/big one|\bfish/i.test(l) || NETS[s[2]]) { put(11, 'fish'); put(6, 'fish_none'); } else if (/danc/i.test(l)) put(12, 'dance'); else if (/sing|humming|playing the/i.test(l)) put(11, 'music'); else if (/into the water/i.test(l)) put(11, 'swim'); else if (/book|read/i.test(l)) put(11, 'read'); else if (/digging/i.test(l)) put(10, 'dig');
      if (/^(Looking|Drawing|Thinking|Turning)/.test(l)) put(5, 'think'); if (y === 'goal') put(5, 'wish');
    }
    if (tool && at) { if (CALLS[tool]) put(12, 'phone'); else if (tool === 'camera') put(13, 'photo'); else if (tool === 'computer') put(13, 'computer'); else if (READS[tool]) put(12, 'read'); }
  }
  function waiting(p, t, put) {
    var l = t.projects || NONE, S = G.S, i, k, w = p.want; for (i = 0; i < l.length; i++) if (l[i].first && l[i].by === p.id && (k = thing(l[i].what))) { put(p.act && p.act.type === 'think' ? 24 : 6, 'idea', k); break; }
    if (w && w.how === 'wait' && w.until > S.tick && (G.INV[w.id] || S.custom[w.id]) && (k = thing(w.id))) put(9, 'wait_tool', k);
  }
  function faithName(p) { var f = p.faith && G.byId(G.S.faiths || NONE, p.faith.id); return f && f.ended === undefined ? f.name : null; }

  /* ================================================================ what they need and feel */
  var AWAKE = set('watch stars rite feast war leave sneak woe hide');
  function feeling(p, t, f, put, a, h) {
    var n = p.need, S = G.S, tick = S.tick, y = p.act ? p.act.type : '', works = p.pose === 'work', d;
    if (n.food < 46) put((46 - n.food) / 3.6, 'hungry'); if (n.water < 42) put((42 - n.water) / 3.2, 'thirsty'); if (n.rest < 36 && h > 60) put((36 - n.rest) / 3.4, 'tired'); if (h > C.NIGHT - 14 && y !== 'watch') put(3, 'tired');
    if (p.sick) { if (p.wound && tick - p.wound < 6 * DAY) put(11, 'hurt'); else put(11, 'sick'); } else { if (ill[p.id] && tick - ill[p.id] < 1.6 * DAY && tick - ill[p.id] > 0) put(6, 'well_again'); if (p.stung && tick - p.stung < 0.6 * DAY) put(8, 'hurt'); }
    if (slept[p.id] !== undefined && tick - slept[p.id] < 60 && h < 240) put(6, 'just_up'); if ((h > C.NIGHT + 14 || h < 8) && !AWAKE[y]) put(8, 'cannot_sleep');
    if (n.joy > 80 && !p.sick && !(p.grief > tick)) put(1.8, 'happy'); if (p.grief > tick) put(6, 'sad'); else if (n.joy < 24) put(4, 'sad'); if (n.joy < 40 && !works && a < 60) put(3.6, 'bored'); if (n.company < 32) put((38 - n.company) / 4, 'lonely');
    if (p.guilt > 20 || p.loot) put(3 + Math.min(5, (p.guilt || 0) / 12), 'guilty'); if (a > 61) put(p.sick ? 1 : 2 + (f.warm < 45 ? 1.5 : 0) + (/rain|storm|snow/.test((t.sky || EMPTY).kind) ? 1.5 : 0), 'old_bones');
    if (a >= 14 && a < 19.99) put(3, 'young'); if (a >= 48) put(1.5, 'remember'); if (p.goal && p.goal.done === undefined && a >= 12) put(2.2, 'wish');
    d = p.dream; if (h > 14 && h < 90 && !(d && d.state === 'dreamt' && tick - (d.woke || 0) < 2 * DAY)) put(2.4, 'dream');          // one that was sent has become something, and they talk about that: js/45-talk.js
    d = p.goals && p.goals[p.goals.length - 1]; if (d && d.how === 'reached' && tick - d.until < 3 * DAY) put(8, 'proud_day');
    if (y === 'idle' || y === 'stroll') put(1.4, 'idle'); if (p.pose === 'think' || y === 'think') put(4, 'think'); if (p.pose === 'dance' && (y === 'feast' || y === 'rite' || y === 'together')) put(8, 'dance');
    if (f.war) put(5, 'afraid'); if (f.woe && f.woe.st !== 'after') put(f.woe.st === 'on' ? 24 : 9, 'afraid'); if (y === 'hide') put(30, 'afraid'); if (y === 'wild' && (p.act.backs || p.act.stands || p.act.runs)) put(34, 'beast_near'); else if (p.scare && p.scare.k !== 'bees' && tick - p.scare.t < 4 * DAY) put(7, 'beast_after');
  }

  /* ================================================================ what they see */
  var TREES = set('oak pine hazel appletree figtree oldtree rubbertree'), PORT = set('ship harbor sailboat canoe'), PIT = set('mine quarry'), TOWER = set('watchtower palisade cannon'), CLEVER = set('computer robot'), WET = set('rain storm snow blizzard'), PLAIN = set('site stock lamp pole campfire');
  function seeing(p, t, f, put, a, h, near) {
    var S = G.S, tick = S.tick, y = p.act ? p.act.type : '', sky = (t.sky || S.sky || EMPTY).kind, air = t.air || EMPTY, inside = !!p.in, i, k, dark = h >= C.NIGHT - 14 || h < 10, up;
    /* ---- the hour ---- */
    if (h >= 14 && h < 112) put(h < 60 ? 1.6 : 1, 'morning'); else if (h >= 146 && h < 210) put(1, 'noon'); else if (h >= C.DUSK - 14 && h < C.NIGHT) put(1.2, 'evening'); else if (h >= C.NIGHT || h < 10) put(1.4, 'night');
    /* ---- the weather ---- */
    if (sky === 'storm') put(inside ? 6 : 10, 'storm'); if (!inside) {
      if (sky === 'rain') put(6, 'rain'); else if (sky === 'snow' || sky === 'blizzard') put(7, 'snow'); else if (sky === 'fog' || sky === 'wind') put(5, sky); else if (sky === 'heat') put(6, 'heat'); if (air.white && sky !== 'snow') put(2.2, 'snow');
      if (dried[t.id] !== undefined && tick - dried[t.id] < 110 && tick >= dried[t.id] && !WET[sky]) put(6, 'after_rain'); if (f.warm < 34 || p.need.warm < 32) put(p.need.warm < 32 ? 7 : 2.6, 'cold');
      if (dark && sky === 'clear') { put(2.6, 'stars'); if (f.moonAt === undefined || tick - f.moonAt > 25) { f.moonAt = tick; up = G.skyOver ? G.skyOver(t, tick) : null; f.moon = !!up && !!up.moon && up.moon[2] > 0.12 && up.phase > 0.14 && up.phase < 0.86 ? { phase: Math.abs(up.phase - 0.5) < 0.09 ? 1 : Math.abs(Math.abs(up.phase - 0.5) - 0.25) < 0.08 ? 2 : Math.abs(up.phase - 0.5) > 0.32 ? 4 : 3 } : null; } /* full, half, thin, neither */ if (f.moon) put(3, 'moon', f.moon); }
    } else if (sky === 'rain') put(2, 'rain');
    if (f.zone !== 'equator') put(0.8, ['spring', 'summer', 'fall', 'winter'][f.season]);
    if (inside || !t.map) return; ground(p, t, put); green(p, t, f, put, h, sky); beasts(p, t, f, put, h, sky, y); houses(p, f, put, a, h, dark); if (f.lv === 2 && a > 11) things(p, t, f, put, h, near, y);
    for (i = 0; i < near.length; i++) { k = near[i]; if (k.act && k.act.type === 'make' && k.pose === 'work' && k.act.skill === 'cook' && y !== 'make') { put(5, 'smell_food'); break; } }
    for (i = 0; i < near.length; i++) { k = near[i]; if (k.tool && TUNES[k.tool] && k.pose === 'dance') { put(8, 'music'); break; } }
    if (f.after) put(16 - (tick - f.after.until) / DAY * 2.8, 'after_disaster'); else if (f.woe && f.woe.st === 'after') put(8, 'after_disaster');
  }
  /* The ground, two steps in every direction. */
  function ground(p, t, put) {
    var T = G.T, m = t.map, w = m.w, px = Math.floor(p.x), py = Math.floor(p.y), i, j, n, water = 9, sea = 0, tile;
    for (j = -2; j <= 2; j++) for (i = -2; i <= 2; i++) { tile = px + i < 0 || px + i >= w ? -1 : m.t[(py + j) * w + px + i]; if (tile === T.SHALLOW || tile === T.DEEP || tile === T.SEA) { n = Math.abs(i) > Math.abs(j) ? Math.abs(i) : Math.abs(j); if (n < water) water = n; if (tile === T.SEA) sea = 1; } }
    if (water < 3) put(3, sea ? 'sea' : 'river'); tile = m.t[py * w + px]; if (tile === T.GRAVEL || tile === T.CLIFF) put(3, 'hills'); else if (tile === T.WOODS || tile === T.JUNGLE) put(3, 'woods'); else if (tile === T.MEADOW) put(3, 'meadow'); if (p.pose === 'walk' && m.wear && m.wear[py * w + px] > 110) put(1.2, 'path');
  }
  /* What grows, and what does not anymore. */
  function green(p, t, f, put, h, sky) {
    var l = around(t, p.x, p.y, 2.6), n = 0, best = null, d = 0, i, k; for (i = 0; i < l.length; i++) { k = l[i]; if (TREES[k.k] && !k.cut) n++; if (k.cut && G.NODE[k.k] && G.NODE[k.k].fells && !best) best = k; if (k.k === 'flowers' && !k.cut && f.season !== 3 && !d) { d = 1; put(3, 'flowers'); } }
    if (best) { if (G.S.tick - best.cut < 70) put(20, 'tree_down'); else put(2.6, 'stump'); } if (n && f.season === 1 && h > 120 && h < 230 && p.pose !== 'walk') put(sky === 'heat' ? 6 : 2, 'shade');
  }
  /* Who runs, swims and flies there. */
  function beasts(p, t, f, put, h, sky, y) {
    var best = null, d = 5.2, l = t.animals || NONE, i, k, n; for (i = 0; i < l.length; i++) { k = l[i]; if (Math.abs(k.x - p.x) > 5 || Math.abs(k.y - p.y) > 5) continue; n = far(p, k); if (k.pet) { if (n < 4) put(5, 'dog_goat'); continue; } if (k.k === 'bird') { if (n < 5) put(3, 'birds'); continue; } if (n < d) { d = n; best = k; } }
    if (best && y !== 'hunt') put(best.k === 'butterfly' ? 2 : 4, 'see_animal', { animal: best.k }); if (f.season === 0 && h > 10 && h < 80 && sky === 'clear') put(2, 'birds');
  }
  function houses(p, f, put, a, h, dark) {
    var tick = G.S.tick, l = f.plan[(Math.floor(p.y) >> 3) * 4096 + (Math.floor(p.x) >> 3)] || NONE, best = null, i, b, d, k, n; for (i = 0; i < l.length; i++) {
      b = l[i]; if (b.x - p.x > 5 || p.x - b.x - (b.w || 1) > 5 || b.y - p.y > 5 || p.y - b.y - (b.h || 1) > 5) continue; d = gap(p, b); if (d > 5) continue; k = b.k;
      if (tick - b.tick < 90 && b.tick > 60 && !(PLAIN[k] && k !== 'campfire') && a >= 10 && thing(k)) put(b.by === p.id ? 26 : 12, 'build_done', thing(k));
      if (k === 'campfire' && d < 3.6) { if (p.pose === 'sit' || h > C.DUSK - 20) { n = b.state === 1 ? 'fire_out' : b.state || b.fuel < 34 ? 'fire_low' : 'fireside'; put(p.pose === 'sit' ? (n === 'fireside' ? 8 : 11) : n === 'fireside' ? 3.5 : 6, n); } }
      else if (k === 'pen' && d < 3) put(3, 'dog_goat'); else if (k === 'stock' && d < 4 && f.full) put(4, 'full_store'); else if (k === 'school' && d < 3.5) put(4, 'school'); else if (PORT[k] && d < 4.5) put(4, 'ship'); else if (PIT[k] && d < 4.5) put(4, 'mine_talk'); else if (TOWER[k] && d < 2.5 && a > 15 && (dark || f.war)) put(3, 'guard');
      else if (CLEVER[k]) put(2, 'computer'); if (f.idols.length && f.idols.indexOf(b.id) >= 0) put(6, 'idol'); if (d < 2.6 && !best && !PLAIN[k] && G.INV[k] && (G.INV[k].kind === 'home' || G.INV[k].kind === 'place') && (b.hurt || G.since(b.tick || 0) > 28)) best = b;
    }
    if (best) put(2.4, 'old_house');
  }

  /* Telephones, cameras and the like have no place on the land. Whoever could be using one just now is somebody with their hands free, close to home, or with something in front of them worth a picture. */
  var CLERK = set('scribe engineer trader teacher healer');
  function things(p, t, f, put, h, near, y) {
    var K = f.known, b = p.home && G.byId(f.builds, p.home), home = b && gap(p, b) < 5, idle = p.pose !== 'work' && !p.carry && (home || RESTS[y] || QUIET[y]), j = p.job && p.job.k;
    if (idle && K.telephone) put(home ? 2 : 1, 'phone'); if (idle && (K.radio || K.television) && (h > 240 || h < 90)) put(home ? 2.4 : 1, 'radio'); if (K.computer && idle) put(CLERK[j] ? 3 : 1.2, 'computer'); if (CLERK[j] && idle && (K.paper || K.writing)) put(2.4, 'office');
    if (K.camera && p.pose !== 'work' && !p.carry && near.length && (f.feast || near.length > 3 || near.some(function (q) { return q.id === p.mate || q.mom === p.id || q.dad === p.id; }))) put(1.8, 'photo'); if (j === 'engineer' && (K.steam_engine || K.engine) && idle) put(2, 'machine');
  }

  /* ================================================================ who matters to them */
  function hearts(p, t, f, put, a) {
    var S = G.S, tick = S.tick, m = p.mate && G.person(p.mate), i, q, g, l, r, d, miss = [], late = null, own;
    function gone(q) { return q && q.died === undefined && (q.at ? q.at !== p.at : q.town !== p.town); }
    if (m && m.died === undefined) { if (gone(m)) put(8, 'miss', { x: m.name }); else put(2.8, 'couple', { x: m.name }); }
    for (i = 0; i < (p.kids || NONE).length; i++) { q = G.person(p.kids[i]); if (!q || q.died !== undefined) continue; if (gone(q)) miss.push(q); else if (G.age(q) < 1.3) put(tick - q.born < 3 * DAY ? 24 : 9, 'new_parent', { x: q.name }); }
    [p.mom, p.dad].forEach(function (id) { q = id && G.person(id); if (gone(q)) miss.push(q); }); if (!miss.length && f.away.length) for (i = 0; i < f.away.length; i++) if (bond(p, f.away[i]) > 58) miss.push(f.away[i]);
    if (miss.length) { q = one(miss, p, 31); put(q.at ? 4.5 : 2, 'miss', { x: q.name }); }
    /* Those who are not there anymore. Nobody mourns somebody they never knew. */
    for (i = S.gone.length - 1; i >= 0 && i > S.gone.length - 40 && !late; i--) { q = S.gone[i]; if (G.since(q.died) > 6 && tick - q.died > 6 * DAY) break; if (q.id === p.mom || q.id === p.dad || q.mate === p.id || q.mom === p.id || q.dad === p.id || (p.mom && q.mom === p.mom)) if (G.age(q) >= 5) late = q; }
    if (late) put(tick - late.died < 5 * DAY ? 30 : 3.4, 'mourn', { x: late.name });
    for (l = f.dead, i = 0; i < l.length; i++) if (tick - l[i].died < 2.6 * DAY && l[i] !== late && !p.guest && G.age(l[i]) >= 16) { put(17, 'funeral', { x: l[i].name }); break; }
    if (p.preg) put(5 + (p.preg.due - G.cal() < 40 * DAY ? 4 : 0), 'expecting');
    if (a > 38 && G.kin && p.kids && p.kids.length) { l = G.kin(p).grandchildren.filter(function (q) { return q.died === undefined && q.town === p.town && !q.at && G.age(q) < 12 && G.age(q) > 0.7; }); if (l.length) put(2.4, 'grandparent', { x: one(l, p, 32).name }); }
    q = p.thank && G.byId(f.folk, p.thank); if (q && q !== p) put(3, 'thankful', { x: q.name });
    for (l = f.sore[p.id] || NONE, i = 0; i < l.length; i++) { g = l[i]; q = G.byId(f.folk, g.a === p.id ? g.b : g.a); if (!q) continue; put(3 + g.heat / 13, 'angry', { x: q.name }); if (g.why === 'love') put(5, 'jealous', { x: q.name }); break; }
    if (!p.mate && a >= 17 && a < 60 && !p.guest) for (i = 0; i < f.folk.length; i++) {                    // somebody they think of more often than they would say
      q = f.folk[i]; r = bond(p, q); if (r < 26 || q === p || G.age(q) < 17) continue; if (!q.mate && r > 28 && G.couldPair && G.couldPair(p, q)) { put(6, 'love', { x: q.name }); break; } own = p.drawn || (p.sex === 'f' ? 'm' : 'f'); if (q.mate && r > 40 && q.sex === own && !G.related(p, q) && (d = G.byId(f.folk, q.mate))) { put(2.4, 'jealous', { x: d.name }); break; }
    }
  }

  /* ================================================================ who is standing there, and what is new in their hands */
  function meeting(p, t, f, put, a, near) {
    var tick = G.S.tick, i, q, l, o, k, n, id, close = null, odd = null, people = 0, g = p.gear || EMPTY, act = p.act || EMPTY;
    for (i = 0; i < near.length; i++) { q = near[i]; if (q.pose === 'sleep') continue; people++; if (!close && bond(p, q) > 7 && far(p, q) < 3.4 && G.age(q) >= 4) close = q; if (!odd && (q.guest || f.fresh.indexOf(q) >= 0) && bond(p, q) < 5 && G.age(q) > 13) odd = q; }
    if (close) put(3.2, 'greet', { x: close.name }); if (people > 4) put(3.4, 'busy_street'); if (odd && !p.guest) put(12, 'stranger');
    for (l = f.news, i = 0; i < l.length && i < 12; i++) {
      id = l[i][1]; if (!(p.tool === id || g.hand === id || g.back === id || g.face === id || p.wear.id === id || p.head === id || p.feet === id || (act.meal && act.meal.indexOf(id) >= 0))) continue;
      k = thing(id); if (k && f.known[id].by !== p.id) { put(12 - (tick - l[i][0]) / DAY * 2.6, 'first_use', k); break; }
    }
  }
  /* Somebody from a list who fits, looked for from a different end every time. */
  function anybody(l, p, salt, ok) { for (var n = l.length, i = Math.floor(G.hash(p.id, Math.floor(G.S.tick / 190), salt) * n), j = 0; j < n; j++, i++) if (ok(l[i % n])) return l[i % n]; return null; }
  /* Who lives in the next house: the grown people there. */
  function nextDoor(f, home) {
    var o, i, b, n = 11, k = null, d; if (f.next[home] !== undefined) return f.next[home]; o = G.byId(f.builds, home); if (o) for (i = 0; i < f.builds.length; i++) { b = f.builds[i]; if (b === o || !f.homes[b.id]) continue; d = Math.abs(b.x - o.x) + Math.abs(b.y - o.y); if (d < n) { n = d; k = f.homes[b.id]; } }
    return (f.next[home] = k);
  }

  /* ================================================================ what the town is talking about */
  function town(p, t, f, put, a, h) {
    var S = G.S, tick = S.tick, i, q, l, o, k, n, x, trust, side = G.sideOf && G.sideOf(p), m = t.map;
    if (p.guest) { put(9, 'guest_here'); o = G.homeTown && G.homeTown(p); if (o && o !== t) put(6, 'traveler', { town: called(o) }); return; }
    if (a < 12) return; if (road[p.id] && tick - road[p.id].t < 1.3 * DAY) put(8, 'traveler', { town: road[p.id].town }); else if (p.leaving && G.tripOf && (o = G.tripOf(p)) && o.to && o.to !== t.id && G.byId(S.towns, o.to)) put(8, 'traveler', { town: called(G.town(o.to)) });
    /* ---- new things and old ones ---- */
    for (l = f.news, i = 0; i < l.length; i++) { o = f.known[l[i][1]]; if (o.by === p.id) { k = thing(l[i][1]); if (k) { put(14 - (tick - o.tick) / DAY * 3, 'proud', k); break; } } }
    for (i = 0; i < l.length; i++) { o = f.known[l[i][1]]; if (o.by !== p.id && !G.RAW[l[i][1]] && (k = thing(l[i][1]))) { put(10 - (tick - o.tick) / DAY * 2.8, 'news_thing', k); break; } }
    if (p.made && p.made.length && f.known[p.made[p.made.length - 1]] && (k = thing(p.made[p.made.length - 1]))) put(1, 'proud', k);
    if (a > 26 && f.old.length && (k = thing(one(f.old, p, 33)))) put(1.5, 'old_thing', k); if (f.lack.length && (k = heaps(one(f.lack, p, 34)))) put(1.8, 'scarce', k);
    if ((S.asks || NONE).some(function (q) { return q.who === p.id && !q.answer; })) put(6, 'stuck');
    /* ---- who decides ---- */
    if (a >= 15) {
      if (f.head === p) put(4, 'i_lead'); else if (f.head) { trust = (t.rule.trust === undefined ? 55 : t.rule.trust) + (bond(p, f.head) - 24) * 0.3 + (G.hash(p.id, f.head.id, 35) - 0.5) * 22 + (side && f.head.side ? (f.head.side === p.side ? 9 : -9) : 0); if (trust > 53) put(1.8, 'leader_good', { x: f.head.name }); else if (trust < 49) put(2.4, 'leader_bad', { x: f.head.name }); }
      if (f.newLaw && G.lawOf) put(12 - (tick - f.newLaw.tick) / DAY * 1.6, 'new_law', { law: G.lawOf(f.newLaw).name }); if (f.oldLaws.length && G.lawOf) put(1.3, 'old_law', { law: G.lawOf(one(f.oldLaws, p, 36)).name }); if (!f.laws.length && f.folk.length > 5) put(1.4, 'no_laws'); if (f.voting) put(8, 'vote');
      if (side) put(1.8, 'my_group', { group: called(side) }); if (f.sides.length && (o = anybody(f.sides, p, 37, function (s) { return s !== side; }))) put(f.feud ? 4 : 1.4, 'other_group', { group: called(o) });
    }
    /* ---- the other towns ---- */
    l = f.ties; if (l.length) {
      o = one(l, p, 38); put(1.2, 'town_near', { town: o.town }); if ((k = anybody(l, p, 39, function (o) { return o.friend; }))) put(1.6, 'friends_town', { town: k.town }); if ((k = anybody(l, p, 40, function (o) { return o.foe && !o.tie.war; }))) put(4, 'foe_town', { town: k.town });
      if (m && (p.x < 10 || p.y < 8 || p.x > m.w - 10 || p.y > m.h - 8 || Math.abs(p.x - t.camp.x) + Math.abs(p.y - t.camp.y) > 34)) put(5, 'border', { town: o.town });
    }
    if (f.war) { put(18, 'war_on'); put(5, 'foe_town', { town: f.war.town }); if (p.armed) put(8, 'guard'); } else if (f.warNear) put(5, 'war_near', { town: f.warNear });
    if (f.past && !f.war) { n = G.since(f.past.until); k = tick - f.past.until < 4 * DAY; if (f.past.won && (n < 1.2 || k)) put(k ? 18 : 4, f.past.won === t.id ? 'war_won' : 'war_lost'); put(k ? 12 : 2, 'peace'); }
    if (f.theft || f.theft2) put(p.lost ? 12 : 4, 'thief'); if (f.realm) put(1.2, 'my_country', { country: called(f.realm) });
    /* ---- the people ---- */
    if (f.fresh.length && (q = one(f.fresh, p, 41)) !== p) put(3.4, 'new_here', { x: q.name }); if (f.left.length && (q = one(f.left, p, 42)) && bond(p, q) > 3) put(3.4, 'gone_away', { x: q.name }); else if (S.towns.length > 1 && (q = anybody(S.people, p, 49, function (q) { return q.town !== t.id && !q.at && bond(p, q) > 16; }))) put(1.6, 'gone_away', { x: q.name }); if (f.wed && f.wed.indexOf(p.id) < 0) put(12, 'wedding'); if (f.feast) put(h > C.DUSK - 60 ? 15 : 8, 'feast');
    if (a > 14 && (q = anybody(f.folk, p, 43, function (q) { return bond(p, q) > 5 && far(p, q) > 7 && G.age(q) > 13 && q.mate !== p.id && q.mom !== p.id && q.dad !== p.id && !q.guest && q !== p; }))) put(1.8, 'gossip', { x: q.name });
    if (p.home && (l = nextDoor(f, p.home)) && (q = anybody(l, p, 44, function (q) { return G.age(q) > 13 && !q.guest && !G.related(p, q) && q.died === undefined; }))) put(1.5, 'neighbor', { x: q.name });
    /* ---- work and money ---- */
    if (a > 13 && p.job && p.job.level > 0 && G.jobTitle && (k = G.jobTitle(p))) put(1.7, 'my_job', { job: low(k.replace(/^(Master|Young) /, '')) }); else if (a > 17 && a < 62 && !p.job && f.masters.length) put(1.8, 'no_job');
    q = p.job && p.job.from && G.byId(f.folk, p.job.from); if (!q && f.masters.length) q = anybody(f.masters, p, 48, function (z) { return z !== p && !z.at && z.town === t.id; }); if (q && q !== p) put(p.job && p.job.with === q.id ? 4 : 1.3, 'master', { x: q.name });
    o = f.deals[p.id]; if (o) { put(4, 'deal'); k = o.what && o.what.item && thing(o.what.item); if (k) put(2.4, 'price', k); } else if (f.traded.length && a > 14 && (k = thing(one(f.traded, p, 45)))) put(1.2, 'price', k); if (f.known.coins && a > 13) put(p.purse > 0 ? 1.5 : 1, 'coins');
    /* ---- what somebody believes, and what they were told ---- */
    if (a > 13) { o = faithName(p); if (o && p.faith.depth > 24) put(1.7, 'faith', { faith: o }); if (o && (S.rites || NONE).some(function (r) { return r.faith === p.faith.id && r.town === t.id && tick > r.from - 90 && tick < r.until + 120; })) put(6, 'rite', { faith: o }); if ((o && p.doubt > 45) || (!o && p.wonder > 50)) put(3, 'doubt'); }
    if (f.sign) put(6, 'omen'); else if (p.outlook === 'divine' || p.outlook === 'hidden' || (p.ideal && p.ideal.sky > 45)) put(1.2, 'omen'); if (a < 60 && f.ages > 40) put(1.1, 'history'); if (f.mines.length) put(p.job && p.job.k === 'miner' ? 4 : 1, 'mine_talk'); if (f.kinds.school && (a < 19 || (p.job && p.job.k === 'teacher'))) put(2.4, 'school'); if ((f.kinds.ship || f.kinds.sailboat || f.kinds.harbor) && f.away.length) put(1.2, 'ship');
    n = f.folk.length; if (n < 13 || t.rank === 'camp' || t.rank === 'village') put(1.2, 'small_town'); else if (n > 24 || t.rank === 'city') put(1.4, 'big_town');
  }

  /* ================================================================ all of it */
  G._.moments = function (p) {
    var S = G.S, out = [], t, f, a, h, i, q, near, l, n, y; function put(w, k, o) { if (w > 0.05 && o !== null) out.push([w, k, o || EMPTY]); } function more(w, k, o) { put(w * 5.5, k, o); }
    if (!S || !p || !p.need || p.died !== undefined || p.at || p.pose === 'sleep' || (p.act && p.act.type === 'fight')) return out;          // whoever is on a journey has other things to think about, and whoever is asleep does not talk
    a = G.age(p); if (a < 3) return out; t = G.townOf(p); if (!t || (p.guest && G.isFoe && G.isFoe(p))) return out; f = facts(t); h = S.tick % DAY; y = p.act ? p.act.type : '';
    near = []; for (i = 0; i < f.folk.length; i++) { q = f.folk[i]; if (q !== p && !q.in && !q.at && Math.abs(q.x - p.x) < 7 && Math.abs(q.y - p.y) < 7) near.push(q); }
    if (a < 10) {                                                              // children under ten have only four things on their mind, and all four are important
      n = p.need; put(PLAYS[y] || p.pose === 'dance' ? 10 : 2, 'child_play'); put(near.some(function (q) { return G.age(q) > 15 && far(p, q) < 4.5; }) ? 7 : 3, 'child_ask'); put(y === 'gather' || y === 'farm' || y === 'make' || y === 'plant' || n.joy > 78 ? 5 : 2, 'child_proud'); put(n.joy < 56 || y === 'idle' || y === 'rest' ? 5 : 1, 'child_bored'); return out;
    }
    l = just[p.id]; if (l) for (i = 0; i < l.length; i++) if (S.tick >= l[i].t && S.tick - l[i].t < l[i].n) put(l[i].w, l[i].k, l[i].o);
    doing(p, t, f, more, a); waiting(p, t, put); feeling(p, t, f, put, a, h); seeing(p, t, f, put, a, h, near); meeting(p, t, f, put, a, near);
    q = f.own.get(p.id); if (!q || S.tick - q.at > 90 || S.tick < q.at) { n = out; out = []; hearts(p, t, f, put, a); town(p, t, f, put, a, h); f.own.set(p.id, q = { at: S.tick, l: out }); out = n; }          // whom somebody loves and what the town talks about is good for an hour or two
    l = q.l;
    for (i = 0; i < l.length; i++) out.push(l[i]); return out;
  };

  /* What two who are close to each other could say in passing, p first: [[weight, context], ...]. A parent and an old one begin, and the young ones have the answers; whoever comes to help asks. */
  function pairs(p, q) {
    var S = G.S, out = [], t = G.townOf(p), f, a, b, r, y, z, g, k, sky, kids; function put(w, k) { out.push([w, k, EMPTY]); }
    if (!p.need || !q.need || p.at || q.at || p.town !== q.town || p.pose === 'sleep' || q.pose === 'sleep' || far(p, q) > 4.2) return out; a = G.age(p); b = G.age(q); if (a < 3 || b < 3 || (G.isFoe && (p.guest && G.isFoe(p) || q.guest && G.isFoe(q)))) return out;
    f = facts(t); r = bond(p, q); y = p.act ? p.act.type : ''; z = q.act ? q.act.type : ''; kids = (a < 13) + (b < 13); g = (f.sore[p.id] || NONE).filter(function (g) { return g.a === q.id || g.b === q.id; })[0]; sky = (t.sky || EMPTY).kind;
    if (kids === 2) { put(8, 'x_kids'); return out; }
    if (b < 15 && (q.mom === p.id || q.dad === p.id)) { put(8, 'x_parent'); return out; } if (b < 27 && a > 54) { put(kids ? 8 : 5, 'x_old_young'); if (kids) return out; } if (kids || (a < 27 && b > 54)) return out;
    if (g) { put(8, 'x_rivals'); return out; }
    if (p.mate === q.id) put(6, 'x_couple');
    if (y === 'eat' && z === 'eat' && p.pose === 'eat') put(9, 'x_food'); if (p.pose === 'work' && q.pose === 'work') put(8, 'x_work');
    if ((/^(teach|bring)$/.test(y) && p.act.with === q.id) || (p.act && q.act && p.act.project && p.act.project === q.act.project && ((k = G.byId(t.projects || NONE, p.act.project)) ? k.by !== p.id : true))) put(9, 'x_help');
    if (r > 44 && p.mate !== q.id) put(4, 'x_friends'); if (r > 6 && (p.pose === 'walk' || q.pose === 'walk')) put(4, 'x_greet'); if (r > 14 && a > 15 && b > 15 && f.folk.length > 5) put(3, 'x_gossip');
    if (r < 5 && (q.guest || p.guest || f.fresh.indexOf(p) >= 0 || f.fresh.indexOf(q) >= 0)) put(8, 'x_strangers'); else if (r < 2.5 && f.folk.length > 20) put(2, 'x_strangers');
    k = f.deals[p.id]; if ((k && k === f.deals[q.id]) || y === 'market' || z === 'market') put(7, 'x_trade'); else if ((p.job && p.job.k === 'trader') || (q.job && q.job.k === 'trader')) put(3, 'x_trade');
    if (f.news.length || f.wed || f.newLaw || f.war || f.dead.length && S.tick - f.dead[0].died < 3 * DAY) put(2.6, 'x_news'); if (sky && sky !== 'clear' && sky !== 'cloud') put(4, 'x_weather'); else put(1, 'x_weather');
    return out;
  }

  /* ================================================================ the right line, and not the same one again
     Every line is remembered by a number. What was among the last 500 is not said again as long as there is something else to say. */
  var heard = new Map(), count = 0, used = {}, lastOf = {}, kept = new Map(), MEMORY = 500;
  function dice(a, b) { return G.seeded(Math.floor(G.hash(a, b === undefined ? G.S.tick : b, 77) * 2147483647)); }
  /* A line may speak of something that only comes later: the plan has three ages, and history has a day for everything. So nobody mentions the mailbox before there is mail. Words, and the inventions of which
     one has to be known in this town. */
  var SPEAKS = [
    ['\\bfire', 'campfire'], ['\\bspears?\\b', 'wooden_spear'], ['\\baxes?\\b', 'hand_axe stone_axe'], ['\\bbaskets?\\b', 'basket'], ['\\bdrums?\\b', 'drum'], ['\\bflute', 'bone_flute'], ['\\bdoors?\\b|\\broof', 'hut lean_to'], ['\\bshoes?\\b|\\bboots?\\b|sandal', 'shoes sandals'], ['\\bpots?\\b|\\bjars?\\b|\\bjugs?\\b|\\bbowls?\\b|\\bcups?\\b', 'pot'],
    ['\\bbread|\\bloaf|\\bcrusts?\\b', 'bread flatbread'], ['cheese', 'cheese'], ['\\bpies?\\b|\\bcakes?\\b|dumpling', 'pie bread'], ['\\bsoups?\\b|\\bstews?\\b', 'stew'], ['\\bovens?\\b|baker', 'oven'], ['\\b(the|a|our|new) well\\b', 'well'], ['\\bbridge', 'bridge'], ['\\bmill\\b|miller', 'windmill quern'], ['candle', 'candle'], ['\\bcarts?\\b|\\bwagon', 'cart wheel'], ['\\bwheels?\\b', 'wheel'],
    ['\\bboats?\\b', 'canoe sailboat ship'], ['\\bships?\\b|\\bharbor', 'sailboat ship harbor'], ['\\bbells?\\b', 'bell'], ['\\bcoins?\\b|payday|\\bwallet', 'coins'], ['\\biron\\b', 'iron'], ['copper', 'copper'], ['bronze', 'bronze'], ['\\bnails?\\b', 'nails bone_needle'], ['sweater|\\bwool|\\bknit', 'yarn'], ['\\bwindow', 'glass_window hut'], ['mirror', 'glass'], ['\\bschool|homework', 'school'], ['\\btemple', 'temple'],
    ['\\bcalendar', 'calendar'], ['\\bbarrel', 'barrel'], ['\\bplow', 'plow'], ['\\bforge|\\bsmith', 'forge smelter'], ['\\blamps?\\b|lantern', 'lantern mine_lamp light_bulb candle torch'], ['light bulb|switched (it )?(on|off)', 'light_bulb'], ['\\bbooks?\\b|library|bookshelf', 'book writing'], ['\\bpencil', 'paper'], ['\\bglasses\\b', 'spectacles'], ['\\bclocks?\\b|\\balarm\\b', 'clock_tower'],
    ['coffee', 'coffee'], ['umbrella', 'umbrella'], ['museum', 'library town_hall'], ['\\bpolice|\\bin court\\b', 'courthouse town_hall'], ['newspaper|headline|\\bthe paper (called|had|said)|\\bin (the paper|print)\\b', 'newspaper'], ['mailbox|mailman|postcard|envelope|\\bstamps?\\b|post office|parcel|\\bthe mail\\b', 'post_house telegraph'], ['\\bengines?\\b|\\bmotor\\b', 'steam_engine engine'], ['factory', 'steam_engine generator'],
    ['\\bthe train\\b|railway|\\bstation\\b', 'steam_train'], ['\\bmachines?\\b', 'steam_engine gears'], ['\\bwires?\\b', 'wire'], ['\\blights on\\b', 'light_bulb lantern'], ['\\bpump', 'mine_pump fire_pump plumbing'], ['photo|camera|snapshot', 'camera'], ['\\bphones?\\b|telephone|hung up\\b|\\bit rang\\b', 'telephone smartphone'], ['\\bbikes?\\b|bicycle', 'bicycle'], ['\\btaps?\\b|faucet|\\bshower\\b|\\bsink\\b|toilet|radiator|\\bheating\\b', 'plumbing'], ['\\bcars?\\b|\\bbus\\b|taxi|\\btruck|parking|garage|traffic|\\btram\\b', 'car'], ['airplane|airport|\\bplanes?\\b', 'airplane'],
    ['\\bradio\\b', 'radio'], ['movie|cinema', 'cinema'], ['fridge|freezer|ice cream', 'refrigerator'], ['elevator|escalator|vacuum|toaster|dishwasher|washing machine', 'generator'], ['television|\\bTV\\b', 'television'], ['computer|password|internet|website|\\be-?mails?\\b|\\bonline\\b|keyboard', 'computer'], ['plastic', 'plastic'], ['batter(y|ies)', 'battery'], ['\\brobot', 'robot']
  ].map(function (q) { return [new RegExp(q[0], 'i'), q[1].split(' ')]; });
  /* What has to be there for a line: its number, the words it leaves open, and what one has to know to say it. */
  function read(raw) {
    var m = kept.get(raw), s, h, i; if (m) return m; s = typeof raw === 'string' ? raw : raw.join(' / '); h = 2166136261; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    m = { h: h >>> 0, needs: SPEAKS.filter(function (q) { return q[0].test(s); }).map(function (q) { return q[1]; }), slots: (s.match(/\{\w+\}/g) || NONE).map(function (x) { return x.slice(1, -1); }), one: /\b(an?|one|this|that|another|every|each|it is a?|is) \{(thing|food)\}/i.test(s) || /\{(thing|food)\} (is|was|has|does|goes|wants|knows|looks|makes|smells|tastes|needs|holds|works)\b/.test(s), moon: /\bfull\b|\bround\b/i.test(s) ? 1 : /\bhalf\b/i.test(s) ? 2 : /\bthin\b|sickle/i.test(s) ? 4 : 0, hour: /^(good )?morning\b/i.test(s) ? 1 : /^good night\b/i.test(s) ? 3 : /^(good )?evening\b/i.test(s) ? 2 : 0 };
    kept.set(raw, m); return m;
  }
  function fits(m, o, h, K) {
    for (var j = 0, n; j < m.needs.length; j++) { for (n = m.needs[j].length - 1; n >= 0 && !K[m.needs[j][n]]; n--); if (n < 0) return false; }
    for (var i = 0; i < m.slots.length; i++) if (!o[m.slots[i]]) return false; if (m.one && o.many && m.slots.length) return false; if (o.phase && m.moon && m.moon !== o.phase) return false;
    return !m.hour || (m.hour === 1 ? h < 150 : m.hour === 2 ? h > 270 : h > 300 || h < 10);
  }
  function fill(s, o) {
    s = s.replace(/(^|[.?] |^[\u201c"\u2018'])\{(\w+)\}/g, function (m, a, k) { return a + G.cap(String(o[k])); }).replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); return s.charAt(0).toUpperCase() + s.slice(1);
  }
  /* From everything that is true, one thing by its weight, and for it the line that has been waiting for the longest time. */
  function choose(l, f, r, who, like) {
    var i, j, q, c, w, order = [], pool, o, m, n, best = null, oldest, free, at, lv = f.lv, h = G.S.tick % DAY, here = f.here;
    for (i = 0; i < l.length; i++) {
      q = l[i]; c = G._.CHATTER[q[1]]; if (!c || !c[LEVELS[lv]].length) continue; w = q[0]; n = used[q[1]] === undefined ? 99 : count - used[q[1]]; if (n < 24) w *= 0.1 + 0.9 * n / 24; if (lastOf[who] === q[1]) w *= 0.12; if (like && like.indexOf(q[1]) >= 0) w *= 30; order.push([-Math.log(1 - r()) / w, q, c[LEVELS[lv]]]);
    }
    order.sort(function (a, b) { return a[0] - b[0]; });
    for (i = 0; i < order.length; i++) {
      q = order[i][1]; pool = order[i][2]; o = q[2].here ? q[2] : Object.assign({ here: here }, q[2]); free = []; oldest = null;
      for (j = 0; j < pool.length; j++) { m = read(pool[j]); if (!fits(m, o, h, f.known)) continue; at = heard.get(m.h); if (at === undefined) free.push(pool[j]); else if (!oldest || at < oldest[0]) oldest = [at, pool[j]]; }
      c = free.length ? { raw: free[Math.floor(r() * free.length)], again: 0 } : oldest ? { raw: oldest[1], again: count - oldest[0] + 1 } : null; if (!c) continue; if (c.again > MEMORY) c.again = 0;
      c.context = q[1]; c.o = o; c.who = who; if (!c.again) { best = c; break; } if (!best || c.again > best.again) best = c;
    }
    return best;
  }
  function find(p, seed, like) {
    var l = G._.moments(p), f, c; if (!l.length) return null; f = facts(G.townOf(p)); c = choose(l, f, dice(p.id, seed), p.id, like); if (c) c.text = fill(c.raw, c.o); return c;
  }
  function meet(p, q, seed) {
    var l = pairs(p, q), f, c; if (!l.length) return null; f = facts(G.townOf(p)); c = choose(l, f, dice(p.id * 31 + q.id, seed), p.id, null); if (c) c.text = c.raw.map(function (s) { return fill(s, c.o); }); return c;
  }
  function say(c) { var h = read(c.raw).h; heard.delete(h); heard.set(h, ++count); used[c.context] = count; lastOf[c.who] = c.context; return c; }

  G._.mutter = function (p, seed) { var c = find(p, seed); return c ? { text: say(c).text, context: c.context, again: c.again } : null; };
  G._.passing = function (p, q, seed) { var c = meet(p, q, seed), r; if (!c) return null; say(c); r = [c.text[0], c.text[1]]; r.context = c.context; r.again = c.again; return r; };
  G.chatter = {
    find: find, meet: meet, say: say, pairs: pairs, facts: facts, thing: thing, just: now, forget: forget, MEMORY: MEMORY,
    /* What was said lately, as numbers, the oldest first, and the same back again: whoever closes the game does not hear yesterday's lines today. */
    memory: function () { return Array.from(heard.keys()).slice(-MEMORY); }, recall: function (l) { heard = new Map(); count = 0; used = {}; lastOf = {}; (l || NONE).forEach(function (h) { if (h >>> 0 === h) heard.set(h, ++count); }); }
  };
})();
