/* Garden of Two — a thing helps whoever has it in hand. design/GEAR.md is the contract.
   An axe in the stores fells nothing. Somebody has to go there, take it, carry it to the tree and bring it back, and as long as they have it, nobody else does. Bare arms carry two things, a basket
   on the arm five, a cart in front of somebody ten and more. When there is one axe and two people need it, they wait, make another one, ask, trade, take turns, and on a bad day they pull at it from both ends.

   Saved, all plain data:
     p.gear     {hand, back, belt, face, feet, wrap: id}, one piece in each place, taken out of the stores of their town. feet: snowshoes, skis and skates, under the shoes; wrap: mittens, a scarf.
                of: {place: whose it is: id of a person, or 'loot'}. Without that it belongs to everybody
     p.want     {need: a kind of work ('chop') or a thing ('saw'), id, q: who has it, how: one of WAYS, t, until, job, ready}          p.next  {job, by}: a job they do for somebody else as well, or go back to     p.then  an act that has been agreed on
     p.loot     {id, of: whose it was or 0, t, out}: taken at night, and nobody knows yet          p.lost  {id, t, n}: something that was here yesterday
     town.queue [ids of people who wait]     town.kept  [{id, p, until}] put aside for somebody     town.turns [{id, a, b, k: 'half' | 'days', day}]     town.miss {need: how often somebody went without}
     S.gearWays {way: how often}
   Who is acting: js/40-mind.js lives one person at a time (G.live) and lets them choose (G.choose). Meanwhile G.toolFor(role) and G.carryCap(p) are about this one person: while they choose, what they have or
   could take from the stores now; while they work, what they really have in hand. G.townTool(role) is about the whole town, for the list of jobs. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, NONE = [], EMPTY = {};
  function person(id) { return id && id !== 'loot' ? G.byId(G.S.people, id) : null; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function known(id) { return !!G.S.known[id]; }
  function empty(o) { for (var k in o) return false; return true; }
  function inTown(t, fn) { var back = G.hereTown(), r; if (!t || t === back) return fn(); G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function homeOf(p) { return (p.guest || p.at) && G.homeTown ? G.homeTown(p) : G.town(p.town); }
  function bond(p, q) { return (p.bond && p.bond[q.id]) || 0; }
  function kin(p, q) { return p.mate === q.id || p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id; }
  function law(id, t) { return !!(G.law && G.law(id, t)); }
  function glad(p, n) { p.need.joy = G.clamp(p.need.joy + n, 6, 100); }
  function noon() { return G.date().t >= 190; }

  /* ================================================================ the places
     What can be carried along, and where. Everything else stands in a house, in a workshop or on a hill, and helps everybody. */
  var SLOT = G._.SLOT = {}, PLACES = G._.PLACES = ['hand', 'back', 'belt', 'face', 'feet', 'wrap'], FORM = {}, USE = {}, base = {}, nope = {};
  function all(o, v, ids) { ids.split(' ').forEach(function (id) { o[id] = v; }); }
  all(SLOT, 'hand', 'rock_knife hand_axe digging_stick wooden_spear stone_spear stone_axe stone_pick bone_needle fish_hook bow throwing_stick club sling spear_thrower bolas lever net hoe sickle plow copper_axe bronze_knife bronze_tools saw iron_tools gold_pan sword musket torch basket cart lantern medicine_chest bone_flute drum lyre');
  all(SLOT, 'back', 'sledge shield'); all(SLOT, 'belt', 'water_skin compass hide_map astrolabe'); all(SLOT, 'face', 'spectacles'); all(SLOT, 'feet', 'ice_skates'); all(SLOT, 'wrap', 'umbrella');
  all(FORM, 'hand', 'tray wheelbarrow bucket hammer walking_stick crutch fruit_pole rake shovel'); all(FORM, 'back', 'shoulder_bag yoke backpack'); all(FORM, 'belt', 'pouch'); all(FORM, 'feet', 'snowshoes skis'); all(FORM, 'wrap', 'mittens scarf');
  /* What something is good for that has nothing to do with felling and digging. */
  all(USE, 'read', 'spectacles'); all(USE, 'light', 'lantern torch'); all(USE, 'thirst', 'water_skin'); all(USE, 'way', 'compass hide_map astrolabe'); all(USE, 'heal', 'medicine_chest'); all(USE, 'stick', 'walking_stick crutch'); all(USE, 'snow', 'snowshoes skis'); all(USE, 'warm', 'mittens scarf'); all(USE, 'build', 'hammer'); all(USE, 'rain', 'umbrella');
  Object.keys(SLOT).forEach(function (id) { base[id] = 1; });
  /* What Claude has made up says itself what it is: from what it does, and what it is called. */
  function guess(it) {
    var n = (it.name + ' ' + it.id).toLowerCase(), f = it.fx || EMPTY; if (it.w || /^(wear|food|part|works|place|home|raw)$/.test(it.kind)) return null;
    if (f.carry) return /pouch|pocket|belt|purse/.test(n) ? 'belt' : /cart|barrow|basket|bucket|tray|wagon|trolley|pail/.test(n) ? 'hand' : 'back';
    return it.tool ? 'hand' : /glasses|spectacle|monocle|goggle/.test(n) ? 'face' : /snowshoe|\bskis?\b|skate/.test(n) ? 'feet' : /mitten|glove|scarf|shawl|muff/.test(n) ? 'wrap' : /lantern|walking|staff|\bcane\b/.test(n) ? 'hand' : /compass|\bmap\b|canteen|water ?skin|flask/.test(n) ? 'belt' : null;
  }
  G.slotOf = function (id) {
    if (!id) return null; if (SLOT[id]) return SLOT[id]; if (nope[id]) return null;
    var it = G.item(id), s = !it || G.RAW[id] || G.INV[id] ? null : it.form ? FORM[it.form] : guess(it); if (s) SLOT[id] = s; else if (it) nope[id] = 1; return s || null;
  };
  function useOf(id) {
    if (USE[id] !== undefined) return USE[id]; var it = G.item(id), n; if (!it || !G.slotOf(id)) return null; n = (it.form || it.name).toLowerCase();
    return (USE[id] = it.form ? USE[it.form] || null : G.INV[id] ? null : /glasses|spectacle|monocle|goggle/.test(n) ? 'read' : /lantern/.test(n) ? 'light' : /canteen|water ?skin|flask/.test(n) ? 'thirst' : /compass|\bmap\b/.test(n) ? 'way' : /snowshoe|\bskis?\b/.test(n) ? 'snow' : /mitten|glove|scarf|shawl|muff/.test(n) ? 'warm' : /walking|staff|\bcane\b/.test(n) ? 'stick' : null);
  }
  G.useOfGear = useOf;

  /* ---- what it does for the one who has it, and for nobody else ---- */
  /* A lamp over a workbench shines for all of them, and where the next spring is, everybody knows. The rest is for one. */
  var ALONE = { read: ['learn', 'craft'], stick: ['travel'], snow: ['travel'], warm: ['warmth'] };
  var GIVES = { read: { learn: 6, craft: 4 }, light: { craft: 2 }, warm: { warmth: 4 } };
  G.forOne = function (it, d) { var u; if (!G.slotOf(it.id)) return false; if (d === 'carry') return true; u = useOf(it.id); return !!(u && ALONE[u] && ALONE[u].indexOf(d) >= 0); };
  function mine(p, d) { var g = p.gear, n = 0, i, u; for (i = 0; i < 6; i++) if (g[PLACES[i]] && (u = useOf(g[PLACES[i]])) && GIVES[u] && GIVES[u][d]) n += GIVES[u][d]; return n; }
  G.levelOf = function (p, d) { return G.level(d) + (p.gear ? mine(p, d) : 0); };
  /* Whoever has a water skin on the belt gets thirsty much later. At home one hangs by the door. */
  G.thirst = function (p) { return p.gear && p.gear.belt && useOf(p.gear.belt) === 'thirst' ? 0.06 : known('water_skin') ? 0.08 : 0.1; };
  /* How fast somebody gets along with what they have with them. js/40-mind.js asks at every step. */
  G.gearPace = function (p) {
    var g = p.gear, f = STRIDE(), t, u; if (!g) return f;                      // whoever has thought about walking for that long walks better, also without a stick
    if (g.hand) { u = useOf(g.hand); if (u === 'stick') f *= G.age(p) > 62 ? 1.2 : 1.02; else if (heavy(g.hand)) f *= p.carry ? 0.95 : 0.97; else if (u === 'light' && G.darkness() > 0.5) f *= 1.08; }
    if (g.belt && useOf(g.belt) === 'thirst') f *= 1.03; if (g.feet && useOf(g.feet) === 'snow' && (t = G.hereTown()) && t.air && t.air.snow > 0.15) f *= 1 + 0.3 * Math.min(1, t.air.snow);
    return f;
  };
  var stride = { S: null, t: 0, n: -1, f: 1 }, strides = new WeakMap();
  function STRIDE() {
    var S = G.S, t = G.hereTown(), l, n = 0, i, k, q; if (!t) return 1; if (stride.S === S && stride.t === t.id && stride.at > S.tick - 480 && stride.at <= S.tick) return stride.f;
    l = index(); k = G.knowing(); q = strides.get(t); if (!q || q.l !== l || q.k !== k) { for (i in l.forms) if (USE[i] === 'stick' || USE[i] === 'snow') if (l.forms[i].some(known)) n++; strides.set(t, q = { l: l, k: k, f: 1 + 0.02 * Math.min(3, n) }); }
    stride = { S: S, t: t.id, at: S.tick, f: q.f }; return stride.f;
  }
  function heavy(id) { return id === 'cart' || (G.item(id) || EMPTY).form === 'wheelbarrow'; }

  /* ================================================================ taking and bringing back
     One piece leaves the stores, one piece is in somebody's hand. Nothing in between. */
  var version = 0, OUT = { v: -1, S: null, n: -1, t: {} };
  function touch() { version++; }
  function count() {
    var S = G.S, r = {}, i, j, p, g, o; S.towns.forEach(function (t) { r[t.id] = {}; });
    for (i = 0; i < S.people.length; i++) { p = S.people[i]; g = p.gear; if (!g || p.at) continue; o = r[homeOf(p).id] || EMPTY; for (j = 0; j < 6; j++) if (g[PLACES[j]] && !(g.of && g.of[PLACES[j]])) o[g[PLACES[j]]] = (o[g[PLACES[j]]] || 0) + 1; }
    OUT = { v: version, S: S, n: S.people.length, t: r };
  }
  /* What of the things of a town is in somebody's hands right now: {id: n}. Whoever is on a journey does not count. */
  G.inUse = function (t) { if (OUT.v !== version || OUT.S !== G.S || OUT.n !== G.S.people.length) count(); return OUT.t[t.id] || EMPTY; };
  /* And who has it: [people]. */
  G.whoHas = function (t, id) { return G.S.people.filter(function (p) { return p.gear && PLACES.some(function (s) { return p.gear[s] === id && !(p.gear.of && p.gear.of[s]); }) && homeOf(p) === t; }); };
  var changed = G.folkChanged; G.folkChanged = function () { touch(); changed(); };
  function has(p, id) { var g = p.gear, i; if (g) for (i = 0; i < 6; i++) if (g[PLACES[i]] === id) return PLACES[i]; return null; }
  G.holds = function (p, id) { return !!(p.gear && has(p, id)); };
  G.gearOf = function (p) { var g = p.gear; return !g ? [] : PLACES.filter(function (s) { return g[s]; }).map(function (s) { var o = g.of && g.of[s]; return { slot: s, id: g[s], theirs: o === p.id, of: o || null }; }); };
  /* How many lie on the rack that this one may take: not what is put aside for somebody else, and not when it is the other one's turn. */
  function free(t, id, p) {
    var n = Math.floor(t.stock[id] || 0), k = t.kept, i; if (n < 1) return 0;
    if (k) for (i = 0; i < k.length; i++) if (k[i].id === id && k[i].p !== p.id && k[i].until > G.S.tick) n--; return n > 0 && t.turns && !myTurn(t, id, p) ? 0 : Math.max(0, n);
  }
  function may(p) { return !p.guest && !p.at; }
  function canGet(p, id) { return !!has(p, id) || !!(p.own && p.own[id] > 0) || !!(p.loot && p.loot.id === id) || (may(p) && free(homeOf(p), id, p) > 0); }
  function take(p, id, slot) {
    var g, t, of = 0; if (p.own && p.own[id] > 0) { if (!(--p.own[id] > 0)) delete p.own[id]; if (empty(p.own)) p.own = undefined; of = p.id; }
    else if (p.loot && p.loot.id === id && !p.loot.out) { p.loot.out = 1; of = 'loot'; }
    else { if (!may(p)) return false; t = homeOf(p); if (free(t, id, p) < 1) return false; t.stock[id]--; if (!(t.stock[id] > 0)) delete t.stock[id]; if (t.kept) { t.kept = t.kept.filter(function (k) { return !(k.id === id && k.p === p.id); }); if (!t.kept.length) t.kept = undefined; } }
    hold(p, id, slot, of); G.emit('gear', { p: p, id: id, slot: slot, what: 'took' }); return true;
  }
  function hold(p, id, slot, of) { var g = p.gear || (p.gear = {}); if (g[slot]) put(p, slot); g = p.gear || (p.gear = {}); g[slot] = id; if (of) (g.of = g.of || {})[slot] = of; touch(); }
  /* Out of their hands, without anybody having it yet. */
  function strip(p, slot) { var g = p.gear, id = g[slot], of = (g.of && g.of[slot]) || 0; delete g[slot]; if (of) { delete g.of[slot]; if (empty(g.of)) delete g.of; } if (empty(g)) p.gear = undefined; touch(); return { id: id, of: of }; }
  function put(p, slot) {
    var x, q; if (!p.gear || !p.gear[slot]) return null; x = strip(p, slot); q = x.of === p.id ? p : person(x.of);          // also when they have just died
   
    if (x.of === 'loot' && p.loot) delete p.loot.out; else if (q) belongs(q, x.id); else rack(homeOf(p), x.id);
    G.emit('gear', { p: p, id: x.id, slot: slot, what: 'put' }); return x.id;
  }
  function belongs(q, id) { var o = q.own || (q.own = {}); o[id] = (o[id] || 0) + 1; }
  /* Back on the rack. If somebody is waiting for it, it is put aside for them. */
  function rack(t, id) {
    var i, w, S = G.S; t.stock[id] = (t.stock[id] || 0) + 1; if (!t.queue) return;
    for (i = 0; i < t.queue.length; i++) {
      w = person(t.queue[i]); if (!w || !w.want || w.want.how !== 'wait' || w.town !== t.id) { t.queue.splice(i--, 1); continue; }
      if (fits(id, w.want.need) && !(t.turns && !myTurn(t, id, w))) { t.queue.splice(i, 1); (t.kept = t.kept || []).push({ id: id, p: w.id, until: S.tick + 170 }); w.want.ready = 1; w.want.until = S.tick + 170; break; }
    }
    if (!t.queue.length) t.queue = undefined;
  }
  function putAll(p, but) { PLACES.forEach(function (s) { if (p.gear && p.gear[s] && !(but && but[s])) put(p, s); }); }
  G.putGear = put; G.takeGear = function (p, id) { var s = G.slotOf(id); return !!s && take(p, id, s); };
  /* js/40-mind.js: something breaks, and it breaks in the hand of whoever is using it. */
  G.breaks = function (p, id) { var s = p && has(p, id), x; if (!s) return false; x = strip(p, s); if (x.of === 'loot') p.loot = undefined; if (p.tool === id) p.tool = null; tell(p, 'broke', { id: id }, 0.5); return true; };

  /* ================================================================ what somebody can work with */
  var ROLE = {}; Object.keys(G.INV).forEach(function (id) { var it = G.INV[id], r; if (it.tool && SLOT[id]) for (r in it.tool) (ROLE[r] = ROLE[r] || []).push(id); });
  Object.keys(ROLE).forEach(function (r) { ROLE[r].sort(function (a, b) { return G.INV[b].tool[r] - G.INV[a].tool[r]; }); });
  function power(id, role) { var it = G.INV[id]; return (it && it.tool && it.tool[role]) || 0; }
  function fits(id, need) { var r; if (id === need || power(id, need)) return true; if (G.INV[need] && G.INV[need].tool) for (r in G.INV[need].tool) if (power(id, r) >= G.INV[need].tool[r]) return true; return false; }
  function inHand(p, role) {
    var g = p.gear, a = g ? power(g.hand, role) : 0, b = g ? power(g.belt, role) : 0, q; if (a || b) return a >= b ? { id: g.hand, power: a } : { id: g.belt, power: b };
    if (p.act && p.act.mate && (q = person(p.act.mate)) && !(q.act && q.act.mate) && G.dist(p.x, p.y, q.x, q.y) < 5) return inHand(q, role); return { id: null, power: 0 };          // two at the same tree take turns with one axe
  }
  G._.bestHeld = inHand;
  function reach(p, role) {
    var h = inHand(p, role), l = ROLE[role] || NONE, i, w; if (h.id && !turnKept(p, h.id)) h = { id: null, power: 0 }; if (G.age(p) < 12) return h;
    for (i = 0; i < l.length; i++) { w = power(l[i], role); if (w <= h.power * 1.25) break; if (canGet(p, l[i])) return { id: l[i], power: w }; }          // for a little better nobody walks back
    return h;
  }
  function turnKept(p, id) { var t = homeOf(p); return !t.turns || !!(p.gear.of && p.gear.of[has(p, id)]) || myTurn(t, id, p); }
  var who = null, deciding = false, cap = null, inner = 0;
  G.toolFor = function (role) { return !who ? G.townTool(role) : deciding ? reach(who, role) : inHand(who, role); };
  G._.toolOf = reach;
  G.bareHanded = function (p, role) { return !inHand(p, role).id; };
  /* What is needed to shape something: the first tool of its recipe that somebody has to hold, or null. A better one of the same kind will do. */
  G.shapes = function (it) { return it.with.filter(function (t) { return G.slotOf(t) && G.INV[t] && !G.INV[t].fx.carry; })[0] || null; };
  function usable(p, id) { var r, h, it = G.INV[id]; if (canGet(p, id) && turnFor(p, id)) return id; if (it.tool) for (r in it.tool) { h = reach(p, r); if (h.id && h.power >= it.tool[r]) return h.id; } return null; }
  function turnFor(p, id) { return has(p, id) ? turnKept(p, id) : true; }
  G.shaper = function (p, it) { var n = G.shapes(it), first = it.with[0] || (it.kind === 'food' ? 'stick' : 'stone'); return !n ? first : usable(p, n) || (it.kind === 'food' ? 'stick' : null); };
  /* A builder has a hammer, or whatever comes closest to it. */
  var HAMMERS = ['iron_tools', 'bronze_tools', 'copper_axe', 'stone_axe', 'hand_axe', 'lever'];
  function hammer(p) { var g = p.gear, l, i; if (g && isHammer(g.hand)) return g.hand; if (g && isHammer(g.belt)) return g.belt; l = formsHere('hammer').concat(HAMMERS); for (i = 0; i < l.length; i++) if (canGet(p, l[i])) return l[i]; return null; }
  function isHammer(id) { return !!id && (useOf(id) === 'build' || HAMMERS.indexOf(id) >= 0); }
  G.buildsWith = function (p) { var g = p.gear; return g && isHammer(g.hand) ? g.hand : g && isHammer(g.belt) ? g.belt : 'stone'; };

  /* ---- carrying ---- */
  var CAN = { basket: 3, tray: 2, bucket: 2, wheelbarrow: 6, cart: 9, pouch: 1, shoulder_bag: 2, yoke: 4, backpack: 4, sledge: 4 }, SMALL = { basket: 1, tray: 1, bucket: 1, pouch: 1, shoulder_bag: 1 }, WET = { clay: 1, milk: 1, sand: 1, honey: 1, berry: 1, oil: 1 };
  var stuff = { of: null, forms: {}, carry: [] };                // which of the things people have made up here are of which form
  function index() {
    var S = G.S, k, it, s = G.sorts(); if (stuff.of === s) return stuff; stuff = { of: s, forms: {}, carry: ['cart', 'basket', 'sledge'] };
    for (k in S.custom) { it = S.custom[k]; if (it.form) (stuff.forms[it.form] = stuff.forms[it.form] || []).push(k); if (it.fx && it.fx.carry && G.slotOf(k)) stuff.carry.push(k); } return stuff;
  }
  function formsHere(f) { return index().forms[f] || NONE; }
  function kindOf(id) { return (G.item(id) || EMPTY).form || id; }
  /* How many more things somebody carries with it. A yoke is good for whatever is wet, a sledge for wood and snow, and a cart is no good in snow. */
  function more(id, what) {
    var k = kindOf(id), n = CAN[k], t = G.hereTown(), snow = (t && t.air && t.air.snow) || 0, it; if (!n) { it = G.item(id); n = it && it.fx && it.fx.carry ? G.clamp(it.fx.carry * 2, 1, 8) : 0; if (!n) return 0; }
    if (k === 'sledge') n += (what === 'log' || what === 'stone' ? 1 : 0) + (snow > 0.2 ? 3 : 0); else if (heavy(id) && snow > 0.35) n = Math.ceil(n / 2); else if (k === 'yoke' && WET[what]) n += 2; return n * skilled();
  }
  /* Whoever has learned to weave, to tie and to load does it better with everything: with each way of carrying that a town knows, all of its baskets and carts hold a little more, up to half as much again. */
  var craft = { S: null, t: 0, at: -999, n: 1 };
  function skilled() {
    var t = G.hereTown(), S = G.S, l, i, it, n = 0; if (!t) return 1; if (craft.S === S && craft.t === t.id && S.tick - craft.at < 120 && S.tick >= craft.at) return craft.n;
    l = index().carry; for (i = 0; i < l.length; i++) if (S.known[l[i]] && (it = G.item(l[i])) && it.fx) n += it.fx.carry || 0; craft = { S: S, t: t.id, at: S.tick, n: 1 + 0.5 * G.clamp((n - 2) / 14, 0, 1) }; return craft.n;
  }
  G.carries = more;
  /* js/10-catalog.js: a crane or a lift goes on helping everybody. */
  function armful(p, n) { var a = G.age(p); n = Math.floor(n + 0.01) + (known('basket') ? 3 : 2) + Math.min(20, G.level('carry'));          // two things, and three once they know how to tie a bundle
    return a < 12 ? Math.min(3, n) : a < 18 ? Math.max(2, Math.round(n * 0.75)) : n; }
  function now(p, what) { var g = p.gear, n = 0; if (g) { if (g.hand) n += more(g.hand, what); if (g.back) n += more(g.back, what); if (g.belt) n += more(g.belt, what); } return armful(p, n); }
  /* The things to take along so that n of something can be carried: as few as possible, and no bigger than needed. {hand, back, belt, n: what that comes to}. */
  function aid(p, what, want, tool) {
    var l = index().carry, h = { n: 0 }, b = { n: 0 }, w = { n: 0 }, i, id, s, v, small = G.age(p) < 12, kept = p.gear, need, bare = armful(p, 0), out = { n: 0 }, x = [], y = []; need = want - bare; if (need <= 0) return out;
    for (i = 0; i < l.length; i++) { id = l[i]; if ((small && !SMALL[kindOf(id)]) || !canGet(p, id)) continue; v = more(id, what); s = SLOT[id]; if (s === 'hand') x.push([v + (kept && kept.hand === id ? 0.4 : 0), id]); else if (s === 'back') y.push([v + (kept && kept.back === id ? 0.4 : 0), id]); else if (s === 'belt' && v > w.n) w = { n: v, id: id }; }
    function least(list) { var one = null, top = null, j; for (j = 0; j < list.length; j++) { if (!top || list[j][0] > top[0]) top = list[j]; if (list[j][0] >= need && (!one || list[j][0] < one[0])) one = list[j]; } return one || top; }
    h = least(x); b = least(y); if (h && h[0] >= need && !(b && b[0] >= need && (tool || b[0] < h[0]))) return { hand: h[1], n: Math.floor(h[0]) }; if (b && b[0] >= need) return { back: b[1], n: Math.floor(b[0]) };
    if (h) { out.hand = h[1]; out.n += Math.floor(h[0]); } if (b && !(h && heavy(h[1]) && /^(sledge|yoke)$/.test(kindOf(b[1])))) { out.back = b[1]; out.n += Math.floor(b[0]); } if (w.id && out.n < need && !tool) { out.belt = w.id; out.n += w.n; } return out;
  }
  G.carryCap = function (p) {
    if (!deciding || p !== who) return now(p); if (cap && cap.p === p && cap.t === G.S.tick) return cap.n; var a = aid(p, 'log', 99, true); cap = { p: p, t: G.S.tick, n: Math.max(now(p), armful(p, a.n)) }; return cap.n;
  };

  /* ================================================================ getting ready
     Somebody has decided what to do. What does it take, what of it do they have with them, and is the way to the stores worth it? */
  function pile() { return G.built('stock')[0]; }
  function isPile(s, b) { return s && s[0] === 'go' && b && s[1] === b.x && s[2] === b.y; }
  function toPile() { var b = pile(), c = G.S.map.camp; return b ? ['go', b.x, b.y, b.w, b.h, 1] : ['go', c.x, c.y, 1, 1, 1]; }
  function atStores(p) { var b = pile() || G.S.map.camp; return Math.abs(G.dx(p.x, b.x + (b.w || 1) / 2)) <= 4 && Math.abs(p.y - b.y - 0.5) <= 3.6; }
  function dark() { var t = G.date().t; return t > C.DUSK + 6 || t < 14; }
  function snowy() { var t = G.hereTown(); return !!(t.air && t.air.snow > 0.2); }
  function raining() { return /rain|storm/.test(G.S.sky.kind); }
  function chilly() { var t = G.hereTown(); return t.air && t.air.temp !== undefined ? t.air.temp < 4 : G.date().season === 3; }
  /* Who sees badly: about one in nine from the beginning, and most people sooner or later. */
  function squints(p) { var a = G.age(p); return a >= 8 && a > (G.hash(p.id, 3, 43) < 0.11 ? 8 : 44 + G.hash(p.id, 9, 43) * 26); }
  G._.squints = squints;
  function limps(p) { return G.age(p) > 61 + G.hash(p.id, 5, 47) * 9; }
  function first(p, ids) { for (var i = 0; i < ids.length; i++) if (canGet(p, ids[i])) return ids[i]; return null; }
  var INDOORS = { sleep: 1, eat: 1 }, FAR = { gather: 1, hunt: 1, explore: 1, dig: 1, leave: 1 };
  function needs(p, a, here) {
    var w = {}, st = a.steps, i, s, tool = null, load = null, x, g = p.gear || EMPTY, lit = null;
    for (i = a.i; i < st.length; i++) {
      s = st[i]; x = s[2];
      if (s[0] === 'pick') { if (s[4] && !tool && G.slotOf(s[4])) tool = s[4]; if (!load) load = { id: x, n: s[3], node: s[1] }; }
      else if ((s[0] === 'craft' || s[0] === 'hold' || s[0] === 'music') && x && G.slotOf(x)) { if (canGet(p, x)) tool = tool || x; else s[2] = useOf(x) === 'light' ? 'torch' : s[0] === 'music' ? null : 'stick'; }
      else if ((s[0] === 'raise' || s[0] === 'wreck') && !tool) tool = hammer(p);
      else if (s[0] === 'do' && s[1] === 'reaped') load = { id: 'grain', n: 8 }; else if (s[0] === 'do' && s[1] === 'healed') w.hand = first(p, ['medicine_chest']) || undefined;
    }
    if (load && load.n > armful(p, 0)) { x = aid(p, load.id, load.n, tool); ['hand', 'back', 'belt'].forEach(function (k) { if (x[k]) w[k] = x[k]; }); if (load.node && load.n > armful(p, x.n)) missed(p, 'carry', (load.n - armful(p, x.n)) / load.n); }
    if (tool) { if (w.hand && w.hand !== tool) w.belt = tool; else w.hand = tool; w.tool = tool; }
    /* and what somebody has with them for themselves, if it lies there anyway */
    if (!INDOORS[a.type] || !here) {
      if (squints(p) && (g.face || here)) w.face = g.face || first(p, ['spectacles'].concat(custom('read'))) || undefined;
      if (!w.belt && (FAR[a.type] || useOf(g.belt) === 'thirst') && !INDOORS[a.type] && (g.belt || here)) w.belt = useOf(g.belt) === 'thirst' ? g.belt : first(p, a.type === 'explore' ? ['compass', 'hide_map', 'water_skin'] : ['water_skin'].concat(custom('thirst'))) || undefined;
      if (snowy() && (FAR[a.type] || useOf(g.feet) === 'snow') && (g.feet || here)) w.feet = useOf(g.feet) === 'snow' ? g.feet : first(p, formsHere('skis').concat(formsHere('snowshoes'))) || undefined;
      if (raining() && (useOf(g.wrap) === 'rain' || here) && (x = first(p, ['umbrella'])) && !INDOORS[a.type]) w.wrap = x; else if (chilly() && ((g.wrap && useOf(g.wrap) !== 'rain') || here)) w.wrap = (useOf(g.wrap) !== 'rain' && g.wrap) || first(p, formsHere('mittens').concat(formsHere('scarf'))) || undefined;
      if (!w.hand) { if (limps(p)) w.hand = useOf(g.hand) === 'stick' ? g.hand : here ? first(p, formsHere('walking_stick').concat(formsHere('crutch'), custom('stick'))) || undefined : undefined; if (!w.hand && dark() && here && G.age(p) > 13 && (lit = first(p, ['lantern'].concat(custom('light'), 'torch')))) w.hand = lit; }
    }
    if (G._.wildTake) G._.wildTake(p, a, w, here, canGet);                     /* whoever goes far takes something along: js/29-wild.js */
    if (a.prop === 'ice_skates' && canGet(p, 'ice_skates')) w.feet = 'ice_skates';
    return w;
  }
  function custom(u) { var l = [], k; for (k in G.S.custom) if (!G.S.custom[k].form && G.slotOf(k) && useOf(k) === u) l.push(k); return l; }
  /* What stays with somebody although they do not need it right now. */
  function keeps(p, slot, a) {
    var g = p.gear, id = g[slot], of = g.of && g.of[slot], u = useOf(id), t; if (of === p.id) return true; if (of === 'loot') return false; if (u === 'read') return squints(p); if (u === 'warm') return chilly(); if (u === 'rain') return raining(); if (u === 'stick') return limps(p);
    if (u === 'light') return dark() && !INDOORS[a.type]; if (of) return true; t = homeOf(p);          // what was lent stays until the morning
    return jobTool(p, id) && !turnsOn(t, id) && G.owned(id) > 1 && !waited(t, id);
  }
  var JOBS = { builder: 'hammer iron_tools bronze_tools copper_axe stone_axe', mason: 'lever hammer', miner: 'iron_tools bronze_tools stone_pick', hunter: 'bow spear_thrower sling stone_spear', fisher: 'net fish_hook', farmer: 'hoe sickle', tailor: 'bone_needle', tanner: 'rock_knife bronze_knife', forager: 'basket', potter: 'basket', healer: 'medicine_chest', toolmaker: 'hammer saw rock_knife', smith: 'hammer', trader: 'compass', shipwright: 'saw', singer: 'lyre bone_flute drum', sculptor: 'bronze_knife rock_knife' };
  function jobTool(p, id) { var j = p.job; return !!j && j.level > 0 && !!JOBS[j.k] && JOBS[j.k].split(' ').indexOf(kindOf(id)) >= 0; }
  function waited(t, id) { return !!t.queue && t.queue.some(function (q) { q = person(q); return q && q.want && fits(id, q.want.need); }); }
  function ready(p, a) {
    var g = p.gear, here, w, drop = [], miss = [], b, i, one, must, gone, n; if (a.set || G.age(p) < 5 || p.at || !a.steps.length || p.armed || a.type === 'fight' || a.type === 'hide') return a;
    here = atStores(p) && may(p); w = needs(p, a, here); if (g) for (i = 0; i < 6; i++) { one = PLACES[i]; if (g[one] && w[one] !== g[one] && !(one === 'belt' && g.belt === w.hand || one === 'hand' && g.hand === w.belt) && (w[one] || !keeps(p, one, a))) drop.push(one); }
    for (i = 0; i < 6; i++) { one = PLACES[i]; if (w[one] && !(g && g[one] === w[one])) miss.push(one); } if (!drop.length && !miss.length) return a;
    a.set = w; if (miss.length && miss.every(function (s) { return mineOr(p, w[s]) && (here || !(p.gear && p.gear[s]) || w.hand === p.gear.belt || w.belt === p.gear.hand); })) { arrange(p, w, here ? drop : []); fit(p, a); miss = []; }          // it is in their bag, or already in the other hand
    if (here) { arrange(p, w, drop); fit(p, a); return a; }
    b = pile(); if (!miss.length && !(a.type === 'sleep' && drop.length && G.dist(p.x, p.y, G.S.map.camp.x, G.S.map.camp.y) < 34 && !p.sick)) { if (isPile(a.steps[a.i], b)) a.steps.splice(a.i + 1, 0, ['do', 'gear', 'take']); return a; }
    if (!may(p)) { fit(p, a); return a; }
    for (i = a.i; i < Math.min(a.steps.length, a.i + 2); i++) if (isPile(a.steps[i], b)) { a.steps.splice(i + 1, 0, ['do', 'gear', 'take']); return a; }          // they come past the stores anyway
    must = w.tool && miss.some(function (s) { return w[s] === w.tool; }) && a.steps.some(function (s) { return s[0] === 'pick' ? role(s) : /^(craft|stalk)$/.test(s[0]) && (a.type === 'make' || a.type === 'hunt'); });
    if (!must && !w.wary && a.type !== 'sleep' && !worth(p, a, w, b)) { fit(p, a); return a; }
    a.steps.splice(a.i, 0, toPile(), ['do', 'gear', 'take']); return a;
  }
  function mineOr(p, id) { return !!has(p, id) || !!(p.own && p.own[id] > 0); }
  function role(s) { var n = G.nodeById(s[1]), g = n && G.NODE[n.k].gives[s[2]]; return n && n.k === 'digging' ? 'mine' : (g && g.role) || null; }
  /* Is it worth going back for a basket? As many things as possible for every step. */
  function worth(p, a, w, b) {
    var s, i, n, c = b || G.S.map.camp, d0, d1, d2, n0, n1; for (i = a.i; i < a.steps.length; i++) if (a.steps[i][0] === 'pick') { s = a.steps[i]; break; } if (!s) return G.dist(p.x, p.y, c.x, c.y) < 12; n = G.nodeById(s[1]); if (!n) return false;
    d0 = G.dist(p.x, p.y, n.x, n.y); d1 = G.dist(p.x, p.y, c.x, c.y); d2 = G.dist(c.x, c.y, n.x, n.y); n0 = Math.min(s[3], now(p, s[2])); n1 = s[3]; return n1 / ((d1 + 2 * d2) * 3.6 + 14 * n1) > 1.04 * n0 / ((d0 + d2) * 3.6 + 14 * n0);
  }
  /* At the stores: what is not needed goes back, what is needed comes along. */
  function arrange(p, w, drop) {
    var g; drop.forEach(function (s) { if (p.gear && p.gear[s]) put(p, s); });
    g = p.gear; if (g && ((w.hand && g.belt === w.hand) || (w.belt && g.hand === w.belt))) { var x = strip(p, g.belt && g.belt === w.hand ? 'belt' : 'hand'), y = x.id === w.hand ? 'hand' : 'belt'; hold(p, x.id, y, x.of); }          // from the belt into the hand
    if (w.hand && p.gear && p.gear.back === w.hand && p.gear.hand !== w.hand) { x = strip(p, 'back'); hold(p, x.id, 'hand', x.of); }          // or from the back
    PLACES.forEach(function (s) { if (w[s] && !(p.gear && p.gear[s] === w[s])) { if (p.gear && p.gear[s] && !canGet(p, w[s])) return; if (p.gear && p.gear[s]) put(p, s); take(p, w[s], s); } });
  }
  /* They carry as much as they can with what they really have. */
  function fit(p, a) {
    var i, s, n; for (i = a.i; i < a.steps.length; i++) { s = a.steps[i]; if (s[0] !== 'pick') continue; n = Math.max(1, Math.min(s[3], now(p, s[2]))); if (n < s[3]) { s[3] = n; if (a.gain) a.gain.n = n; } }
    if (!a.mate) for (i = a.i; i < a.steps.length; i++) { s = a.steps[i]; if (s[0] === 'pick' && s[4] && G.slotOf(s[4]) && !has(p, s[4]) && !role(s)) s[4] = null; else if ((s[0] === 'craft' || s[0] === 'hold') && s[2] && G.slotOf(s[2]) && !has(p, s[2])) s[2] = useOf(s[2]) === 'light' ? 'torch' : 'stick'; }          // and nobody holds what is still lying on the rack
  }

  /* ================================================================ when somebody needs a thing and another one has it
     They can wait, make another one, ask, trade for it, agree on something, take it at night, or fight for it. */
  var WAYS = G._.GEARWAYS = ['wait', 'make', 'ask', 'trade', 'agree', 'steal', 'fight'];
  function missed(p, need, n) { var t = homeOf(p), m; if (p.guest || G.age(p) < 12) return; m = t.miss || (t.miss = {}); m[need] = Math.round(Math.min(12, (m[need] || 0) + n) * 100) / 100; }
  function did(way) { var w = G.S.gearWays || (G.S.gearWays = {}); w[way] = (w[way] || 0) + 1; }
  function thing(id) { return low(G.nameOf(id)); }
  /* Who has one? The nearest one who holds it, and otherwise somebody who owns one. */
  function holder(p, need) {
    var best = null, l = G.folk(), i, q, s, d, id, k; for (i = 0; i < l.length; i++) {
      q = l[i]; if (q === p || G.age(q) < 12 || q.guest) continue; id = null; s = null; if (q.gear) for (k in q.gear) if (k !== 'of' && fits(q.gear[k], need)) { id = q.gear[k]; s = k; } if (!id && q.own) for (k in q.own) if (G.INV[k] && fits(k, need)) id = k;
      if (id) { d = G.dist(p.x, p.y, q.x, q.y) + (s ? 0 : 40) + (kin(p, q) ? -6 : 0); if (!best || d < best.d) best = { q: q, id: id, slot: s, d: d }; }
    }
    return best;
  }
  /* js/40-mind.js: they wanted to go, and there is no tool for it left. need: a kind of work, or the tool itself. Returns something to do about it, or null: then they do something else. */
  G.rackEmpty = function (p, need, j) {
    var S = G.S, w = p.want, h, l, how, a; if (j) j.wait = S.tick; if (!need || !may(p)) return null; if (w && w.until > S.tick) { if (w.need === need) missed(p, need, 0.1); return null; }
    missed(p, need, 1); if (inner || G.age(p) < 14 || p.leaving || p.sick || p.preg || (w && S.tick - w.t < 90)) return null; h = holder(p, need); if (!h) { p.want = { need: need, id: need, q: 0, how: 'wait', t: S.tick, until: S.tick + 90, n: 1 }; return null; }          // they are all on the road, or put aside for somebody
    p.want = w = { need: need, id: h.id, q: h.q.id, t: S.tick, until: S.tick + 200, n: ((w && w.need === need && w.n) || 0) + 1 }; if (j) { w.job = { k: j.k, id: j.id, n: j.n || 1, u: 0 }; if (j.goal) w.job.goal = j.goal; if (j.project) w.job.project = j.project; }
    l = weigh(p, h, w); how = roll(l); a = go(p, h, w, how); if (!a && !w.how) { w.how = 'wait'; wait(p, w, h); } return a;
  };
  function roll(l) { var s = 0, k, r; for (k in l) s += Math.max(0, l[k]); r = G.rnd() * s; for (k in l) if (l[k] > 0 && (r -= l[k]) < 0) return k; return 'wait'; }
  function hardship() { var c = G.comfort ? G.comfort() : null, n = c ? G.clamp((62 - c.food) / 40, 0, 1) : 0; return n + (chilly() ? 0.25 : 0); }
  function talks(q) { return q.act && !q.in && !q.at && q.pose !== 'sleep' && !q.act.busy && !(q.carry && q.carry.parts) && ['sleep', 'drink', 'talk', 'think', 'explore', 'heal', 'care', 'rite', 'meet', 'fight', 'hide', 'leave', 'learn'].indexOf(q.act.type) < 0; }
  /* What somebody does comes from who they are, how the two stand with each other, and how much it is needed. */
  function weigh(p, h, w) {
    var q = h.q, m = p.moral || EMPTY, t = p.trait, b = bond(p, q), sour = !!(G.sour && G.sour(p, q) < 0), hard = hardship(), S = G.S, share = Math.pow(G.share(), 0.5), own = m.own || 30, good = (m.duty || 40) + (m.fair || 40), can = talks(q) && !sour && !(G.shuns && G.shuns(p, q)) && G.dist(p.x, p.y, q.x, q.y) < 60, busy = !!(q.act && h.slot && q.act.set && q.act.set.tool === h.id), lax = law('own') || law('common') ? 0.7 : 1, often = Math.min(3, w.n);
    return {
      wait: 3 * (0.5 + t.careful) + (b > 40 ? 0.8 : 0) + (busy ? 0.6 : 0) - (often - 1) * 0.7,
      make: another(p, w.need) ? 1.1 * (0.6 + (p.skill.craft || 0) / 60) + (p.job && p.job.k === 'toolmaker' ? 1.5 : 0) + (often > 1 ? 0.8 : 0) : 0,
      ask: can ? 2.4 * (0.5 + t.kind) + Math.max(0, b) / 35 + (kin(p, q) ? 1.2 : 0) : 0,
      trade: can && !kin(p, q) && S.trades && S.trades.first !== undefined && G._trades ? 0.5 + own / 130 + (p.job && p.job.k === 'trader' ? 1.2 : 0) + (known('coins') ? 0.3 : 0) + (h.slot ? 0 : 1) : 0,
      agree: can && h.slot ? 0.45 + (m.fair || 40) / 90 + t.careful * 0.4 + (often > 1 ? 0.5 : 0) : 0,
      steal: G.age(p) > 15 && m.own !== undefined && !kin(p, q) ? 0.42 * (own / 45) * Math.max(0.05, 1.25 - good / 105) * (1 + hard * 1.5) * lax * (sour ? 1.6 : 1) * (0.4 + 0.6 * share) : 0,
      fight: G.age(p) > 15 && G.age(p) < 56 && !q.preg && !q.sick && G.age(q) > 15 && G.age(q) < 60 && !kin(p, q) && h.slot && G.dist(p.x, p.y, q.x, q.y) < 40 ? (sour ? 0.24 : 0.018) * (0.3 + t.hardy * 1.3 + (1 - t.kind) * 0.9) * (1 + hard) * lax * (often > 1 ? 1.5 : 1) * (0.4 + 0.6 * share) : 0
    };
  }
  /* Could they make one right now, all of it, with what lies in the stores? The best one that is possible. */
  function another(p, need) { var l = ROLE[need] || [need], i, id; for (i = 0; i < l.length; i++) { id = l[i]; if (known(id) && (!G.canMake || G.canMake(p, id)) && parts(id) && G.shaper(p, G.item(id))) return id; } return null; }
  function parts(id) {
    var it = G.item(id), k, n, took = {}; if (!it || !it.uses || (it.at && (!G.built(it.at).length || (G._.coldAt && G._.coldAt(it.at, it))))) return false;
    for (k in it.uses) { n = it.uses[k]; G.either(k).forEach(function (x) { var h = Math.min(n, (G.S.stock[x] || 0) - (took[x] || 0)); if (h > 0) { took[x] = (took[x] || 0) + h; n -= h; } }); if (n > 0) return false; } return true;
  }
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more || {}); }
  function doIt(p, j) { var a; inner++; a = G.actOf(p, Object.assign({}, j)); inner--; return a; }
  function go(p, h, w, how) {
    var q = h.q, a, id; if (how === 'make') { id = another(p, w.need); a = id && doIt(p, { k: 'make', id: id, u: 0 }); if (!a) return null; w.how = how; w.until = G.S.tick + 320; did(how); a.label = 'Making another ' + thing(id); a.gear = { how: how, id: id }; tell(p, 'make', { id: id, q: q }, 0.6); return a; }
    if (how === 'ask' || how === 'trade' || how === 'agree') { w.how = how; w.until = G.S.tick + 260; did(how); return act('talk', (how === 'agree' ? 'Going to have a word with ' : 'Asking ') + q.name + (how === 'agree' ? ' about the ' : ' for the ') + thing(h.id), [['meet', q.id], ['do', 'gear', 'see', q.id], ['do', 'greet', q.id], ['speak', q.id], ['do', 'talked', q.id], ['do', 'gear', 'settle', q.id]], { with: q.id, gear: { how: how, id: h.id, q: q.id } }); }
    if (how === 'steal') { w.how = how; w.until = G.S.tick + DAY; w.night = 1; tell(p, 'plan', { id: h.id, q: q }, 0.5); return null; }
    if (how === 'fight') { w.how = how; w.until = G.S.tick + 300; did(how); return act('tug', 'Going to get the ' + thing(h.id) + ' from ' + q.name, [['meet', q.id], ['do', 'gear', 'tug', q.id, h.id]], { with: q.id, busy: true, job: w.job, gear: { how: how, id: h.id, q: q.id } }); }
    return null;
  }
  function wait(p, w, h) { var t = homeOf(p); did('wait'); if (!t.queue) t.queue = []; if (t.queue.indexOf(p.id) < 0) t.queue.push(p.id); tell(p, 'wait', { id: w.id, q: h && h.q }, 0.35); }

  /* ---- what comes first: a thing that was put aside, a job for two, somebody else's axe at night ---- */
  function onMind(p) {
    var S = G.S, w = p.want, n = p.need, t = G.date().t, night = t >= C.NIGHT + 14 && t < DAY - 60, a = null, q, h; if (p.carry || p.sick || p.leaving || p.guest || n.food < 22 || n.water < 22 || (G.fightIn && G.fightIn(G.hereTown())) || (S.woe && S.woe.length)) return null;
    if (w && w.until < S.tick) { if (!(w.how === 'turn' && w.until > S.tick - DAY)) p.want = undefined; w = null; }
    if (night) { if (w && w.how === 'steal') return sneak(p, w); if (p.loot && p.loot.sorry) return bringBack(p); return null; } if (t > C.DUSK - 30 || t < 14 || n.rest < 16) return null;
    if (p.next) { a = doIt(p, p.next.job); q = person(p.next.by); p.next = undefined; if (a) { if (q) a.label += ', and ' + q.name + '\u2019s share, too'; return a; } }
    if (w && w.how === 'turn' && !w.ready && myTurn(homeOf(p), w.id, p)) { w.ready = 1; w.until = S.tick + 160; }
    if (w && w.ready && w.job) { a = doIt(p, w.job); if (a && a.steps.some(function (s) { return s[4] || s[2]; })) { tell(p, 'mine', { id: w.id, q: person(w.q) }, w.how === 'turn' ? 0.6 : 0.3); p.want = undefined; return a; } if (w.ready++ > 2) p.want = undefined; return null; }
    if (p.lost && p.lost.id && !p.lost.n && t > 40 && t < 170) return search(p); return null;
  }
  var choose = G.choose, live = G.live, actOf = G.actOf;
  G.choose = function (p) { var a = null; cap = null; if (p.then && !p.carry) { a = p.then; p.then = undefined; return a; } if (p.want || p.next || p.lost || p.loot) { deciding = true; a = onMind(p); deciding = false; } if (!a) { deciding = true; a = choose(p); deciding = false; } return a ? ready(p, a) : a; };
  G.live = function (p) {
    var a, t; who = p; deciding = false; if (p.pose === 'sleep' && ((p.want && p.want.night && !p.want.gone) || (p.loot && p.loot.sorry)) && (G.S.tick + p.id * 7) % 40 === 0) {                      // awake, although everybody else is asleep
      t = G.date().t; if (t > C.NIGHT + 24 && t < DAY - 60 && !p.sick && !(p.act && p.act.busy)) { deciding = true; a = onMind(p); deciding = false; if (a) { G.release(p); p.act = a; } }
    }
    live(p); who = null;
  };
  G.actOf = function (p, j) { var a; inner++; a = actOf(p, j); inner--; return a; };
  function acting(p, fn) { var w = who, d = deciding, r; who = p; deciding = true; r = fn(); who = w; deciding = d; return r; }

  /* ---- the moments of it. js/40-mind.js calls this from its steps: 1 done, 0 goes on, -1 gives up ---- */
  G.gearDo = function (p, a, s) { var f = DO[s[2]]; return f ? f(p, a, s) : 1; };
  var DO = {
    /* at the rack */
    take: function (p, a) {
      var w = a.set || EMPTY, g = p.gear, drop = [], r, t, x; if (g) PLACES.forEach(function (s) { if (g[s] && w[s] !== g[s] && !(s === 'belt' && g.belt === w.hand) && !(s === 'hand' && g.hand === w.belt) && (w[s] || !keeps(p, s, a))) drop.push(s); });
      arrange(p, w, drop); if (w.tool && !has(p, w.tool)) {                    // somebody was faster
        x = a.steps.filter(function (s) { return s[0] === 'pick' && role(s); })[0]; r = x ? role(x) : a.type === 'hunt' ? 'hunt' : a.type === 'make' ? w.tool : null; t = !r ? null : G.INV[r] ? usable(p, r) : reach(p, r).id;
        if (t && canGet(p, t)) { x = w.tool; w.tool = t; ['hand', 'belt'].forEach(function (s) { if (w[s] === x) w[s] = t; }); a.steps.forEach(function (s) { if (s[0] === 'pick' && s[4] === x) s[4] = t; else if (s[0] === 'craft' && s[2] === x) s[2] = t; }); if (!has(p, t)) take(p, t, w.hand === t ? 'hand' : 'belt'); }
        else if (r) { x = a.gain ? { k: a.type === 'make' ? 'make' : 'gather', id: a.gain.id, n: a.gain.n, goal: a.goal } : null; G.release(p); r = acting(p, function () { return G.rackEmpty(p, r, x); }); if (r) { p.act = r; return 0; } return -1; }
        else a.steps.forEach(function (s) { if (s[0] === 'craft' && s[2] === w.tool) s[2] = 'stick'; });
      }
      fit(p, a); return 1;
    },
    /* before they talk: what is the other one doing with it right now? */
    see: function (p, a, s) { var q = person(s[3]), g = a.gear, x; if (!q || !g || !talks(q)) return -1; x = q.act; g.busy = working(q, g.id) ? 1 : 0; if (g.busy && x.type === 'gather' && x.gain) { g.work = { k: 'gather', id: x.gain.id, n: x.gain.n, u: 0 }; g.node = x.node; } return 1; },
    beside: function (p, a, s) { var q = person(s[3]); a.wait = (a.wait || 0) + 1; p.pose = 'stand'; return !q || !q.act || (q.act.type !== 'gather' && !q.then) ? -1 : G.dist(p.x, p.y, q.x, q.y) < 4 ? 1 : a.wait > (a.mate ? 130 : 50) ? (a.mate ? -1 : 1) : 0; },          // the two of them begin together
    /* they have talked about it */
    settle: function (p, a, s) { var q = person(s[3]), g = a.gear, f; if (!q || !g || !p.want) return 1; f = SETTLE[g.yes || 'no']; if (f) f(p, q, g, p.want); if (g.work && has(q, g.id) && !q.then) q.next = { job: g.work, by: 0 }; return 1; },          // and the other one goes back to work
    lift: function (p, a, s) { return lifted(p, person(s[3]), s[4]); },
    back: function (p) { var l = p.loot; if (!l) return 1; if (l.out) { var s = has(p, l.id); if (s) put(p, s); } home(l); p.loot = undefined; tell(p, 'sorry', { id: l.id, q: G.person(l.of) }, 1, 'mo_duty'); if (p.guilt) p.guilt = Math.round(p.guilt * 0.4 * 10) / 10; return 1; },
    looked: function (p) { var l = p.lost; if (l) { l.n = 1; tell(p, 'looked', { id: l.id }, 1); glad(p, -6); } return 1; },
    tug: function (p, a, s) { return tug(p, a, person(s[3]), s[4]); }
  };
  function home(l) { var q = person(l.of); if (q) belongs(q, l.id); else inTown(G.hereTown(), function () { rack(G.hereTown(), l.id); }); }

  /* ---- asking, trading, and agreeing on something: what they say is in js/46-talk-gear.js, and here is what it comes to ---- */
  function working(q, id) { return !!(q.act && q.act.set && q.act.set.tool === id && q.act.type !== 'sleep'); }
  G.gearTalk = function (p, q) {
    var g = p.act && p.act.gear, x, m, b, y, s, t, f, lv; if (!g || !g.how || q.id !== g.q || !G.TALK.gear_yes) return null; x = has(q, g.id) || (q.own && q.own[g.id] ? 'own' : null); m = q.moral || EMPTY; b = bond(q, p); s = { id: g.id, tool: thing(g.id), a_tool: G.an(g.id), is: several(g.id) ? 'are' : 'is', it: several(g.id) ? 'them' : 'it' };
    if (g.yes === undefined) {
      if (!x) g.yes = 'gone';
      else if (g.how === 'ask') { y = 0.42 + q.trait.kind * 0.34 + b / 260 + (kin(p, q) ? 0.2 : 0) + (law('share') || law('common') ? 0.12 : 0) - ((m.own || 30) - 30) / 220 - (g.busy ? 0.1 : 0); g.yes = G.rnd() < y ? (g.busy && G.chance(0.6) ? 'soon' : 'now') : 'no'; }
      else if (g.how === 'trade') { t = offer(p, q, g.id, x); y = 0.55 + (m.own || 30) / 260 + b / 400; g.yes = t && G.rnd() < y ? 'deal' : 'no'; if (t) g.pay = t; }
      else { f = [[1, 'half'], [G.owned(g.id) < 2 ? 0.45 : 0.1, 'days'], [p.want && p.want.job && p.want.job.k === 'gather' && g.node ? 1.1 : 0, 'both'], [skill(q, p) > 6 ? 0.8 : 0.1, 'better']]; y = 0.6 + (m.fair || 40) / 260 + b / 300; g.yes = G.rnd() < y ? pickOf(f) : 'no'; }
    }
    if (g.pay) { lv = G.speech(p, q); s.pay = payWords(g.pay, lv); } return { topic: 'gear_' + g.yes, w: 1200, slots: s };
  };
  function pickOf(l) { var s = 0, r, i; l.forEach(function (x) { s += x[0]; }); r = G.rnd() * s; for (i = 0; i < l.length; i++) if ((r -= l[i][0]) < 0) return l[i][1]; return l[0][1]; }
  function skill(q, p) { var k = p.want && p.want.need === 'hunt' ? 'hunt' : p.want && p.want.need === 'fish' ? 'fish' : p.want && p.want.job && p.want.job.k === 'make' ? 'craft' : 'gather'; return (q.skill[k] || 0) - (p.skill[k] || 0); }
  /* From one hand into the other. It stays whose it was. */
  function over(q, p, id) {
    var s = has(q, id), x, d; if (!s) { if (!(q.own && q.own[id] > 0)) return false; if (!(--q.own[id] > 0)) delete q.own[id]; if (empty(q.own)) q.own = undefined; x = { id: id, of: q.id }; } else x = strip(q, s);
    if (x.of === 'loot') { x.of = q.loot ? q.loot.of : 0; q.loot = undefined; } d = G.slotOf(id); if (p.gear && p.gear[d]) put(p, d); hold(p, id, d, x.of); if (q.tool === id) q.tool = null; G.emit('gear', { p: p, id: id, slot: d, what: 'took', from: q }); return true;
  }
  function now2(p, w) { w.ready = 1; w.until = G.S.tick + 170; }
  var SETTLE = {
    gone: function (p, q, g, w) { delete w.until; p.want = undefined; },
    now: function (p, q, g, w) { var own = q.own && q.own[g.id] || (q.gear && q.gear.of && q.gear.of[has(q, g.id)] === q.id); if (!over(q, p, g.id)) return; if (own) p.want.lent = q.id; now2(p, w); G.bond(p, q, 2.5); G.bond(q, p, 1); glad(p, 6); tell(p, 'given', { id: g.id, q: q }, 0.45); if (G.deed && G.chance(0.3)) G.deed(q, 'helped', p, { quiet: 1 }); },
    soon: function (p, q, g, w) { var t = homeOf(p); w.how = 'wait'; w.until = G.S.tick + 330; if (!t.queue) t.queue = []; t.queue = t.queue.filter(function (x) { return x !== p.id; }); t.queue.unshift(p.id); tell(p, 'soon', { id: g.id, q: q }, 0.4); },
    no: function (p, q, g, w) { var n = w.n; G.bond(p, q, -2); glad(p, -4); tell(p, 'refused', { id: g.id, q: q }, 0.6); w.how = 'wait'; w.until = G.S.tick + 150; w.n = n + 1; if (G.chance(0.04 * (1 + n))) quarrel(p, q, 10 + G.rnd() * 10, 'rack', g.id); },
    deal: function (p, q, g, w) { if (strike(p, q, g)) { now2(p, w); G.bond(p, q, 1.5); } },
    half: function (p, q, g, w) { turns(p, q, g, w, 'half'); }, days: function (p, q, g, w) { turns(p, q, g, w, 'days'); },
    both: function (p, q, g, w) {
      var j = w.job, n = g.node && G.nodeById(g.node), s; if (!j || !g.work || !n || n.k === 'digging' || !G.NODE[n.k].gives[j.id]) { SETTLE.soon(p, q, g, w); return; } p.want = undefined; s = q.gear && Object.assign({}, q.gear); if (s) { delete s.of; s.tool = g.id; }
      p.then = act('gather', 'Gathering ' + low(G.nameOf(j.id, 2)) + ' together with ' + q.name, [['go', n.x, n.y, 1, 1, 1], ['do', 'gear', 'beside', q.id], ['pick', n.id, j.id, Math.max(1, Math.min(now(p, j.id), Math.ceil(j.n))), g.id], toPile(), ['do', 'drop']], { gain: { id: j.id, n: 1 }, mate: q.id, skill: 'gather', set: {} });
      q.then = act('gather', 'Gathering ' + low(G.nameOf(g.work.id, 2)) + ' together with ' + p.name, [['go', n.x, n.y, 1, 1, 1], ['do', 'gear', 'beside', p.id], ['pick', n.id, g.work.id, g.work.n, g.id], toPile(), ['do', 'drop']], { gain: { id: g.work.id, n: g.work.n }, node: n.id, skill: 'gather', set: s || {} }); G.bond(p, q, 4); G.bond(q, p, 3); tell(p, 'both', { id: g.id, q: q }, 0.8);
    },
    better: function (p, q, g, w) { if (w.job && w.job.k !== 'finish') q.next = { job: w.job, by: p.id }; p.want = undefined; G.bond(p, q, 1.5); tell(p, 'better', { id: g.id, q: q }, 0.8); }
  };
  /* A thing for a thing, a day of work, coins: js/49-trades.js keeps the book. Whoever owns it sells it; what belongs to everybody can only be had until the evening. */
  function offer(p, q, id, x) {
    var T = G._trades, mineToo = x === 'own' || (q.gear && q.gear.of && q.gear.of[x] === q.id), f, all = law('common'); if (!T) return null;
    if (mineToo) { f = T.price(p, q, { k: 'thing', item: id, n: 1 }, false); return f.k === 'gift' || (f.k === 'thing' && !G.item(f.item)) ? { k: 'days', n: 1, at: 'wood' } : f; }
    f = []; if (known('coins') && (p.purse || 0) >= 2 && !all) f.push([2, { k: 'coins', n: G.int(1, 2) }]); f.push([1.6, { k: 'days', n: 1, at: G.built('field').length ? 'field' : 'wood' }]); if (G.RAW.berry && G.gettable('berry')) f.push([1, { k: 'thing', item: 'berry', n: 1 }]); if (G.gettable('nut')) f.push([0.8, { k: 'thing', item: 'nut', n: 1 }]); f.push([0.7, { k: 'favor', n: 1 }]); return pickOf(f);
  }
  function payWords(f, lv) { var W = G.GEARWORDS; return G._trades && G._trades.payWords ? G._trades.payWords(f, lv) : W ? W.pay[f.k] : f.k; }
  function strike(p, q, g) {
    var T = G._trades, t = homeOf(p), s = has(q, g.id), sold = !s || (q.gear.of && q.gear.of[s] === q.id), d, o = q.own && q.own[g.id]; if (!T || (!s && !o)) return false;
    if (sold) { if (s) strip(q, s); else { if (!(--q.own[g.id] > 0)) delete q.own[g.id]; if (empty(q.own)) q.own = undefined; } } else if (!over(q, p, g.id)) return false;
    d = T.make(p, q, sold ? { k: 'thing', item: g.id, n: 1 } : { k: 'lend', item: g.id, n: 1 }, sold ? T.thing(g.id) : 'the ' + thing(g.id) + ' until evening', g.pay, t); T.agree(d); d.q = 1; d.done = 1; T.delivered(d); return true;          // T.delivered puts it among what is theirs
  }
  /* One in the morning and one after noon, or even days and odd days for good. */
  function turns(p, q, g, w, k) {
    var t = homeOf(p), s = has(q, g.id), d = G.date().days; if (!s || (q.gear.of && q.gear.of[s])) { SETTLE.now(p, q, g, w); return; } t.turns = (t.turns || []).filter(function (x) { return !(x.id === g.id && (x.a === p.id || x.b === p.id || x.a === q.id || x.b === q.id)); });
    t.turns.push(k === 'half' ? { id: g.id, a: noon() ? p.id : q.id, b: noon() ? q.id : p.id, k: k, day: d } : { id: g.id, a: d % 2 ? p.id : q.id, b: d % 2 ? q.id : p.id, k: k, day: d }); if (k === 'half' && noon()) { over(q, p, g.id); now2(p, w); } else { w.how = 'turn'; w.until = G.S.tick + (k === 'half' ? 330 : DAY * 1.6); delete w.ready; }
    G.bond(p, q, 2); G.bond(q, p, 2); tell(p, k, { id: g.id, q: q }, 0.9); if (k === 'days' && G.chance(0.6)) tell(q, k, { id: g.id, q: p }, 1); if (k === 'days' && (t.pactAt === undefined || G.since(t.pactAt) > 6)) { t.pactAt = G.S.tick; log(t, 'pact', { id: g.id, p: p, q: q }); }
  }
  function turnsOn(t, id) { return !!t.turns && t.turns.some(function (x) { return x.id === id; }); }
  /* May this one use it now? Whoever has not agreed to anything is not bound by it, as long as it is not one of the two whose turn it is. */
  function myTurn(t, id, p) {
    var l = t.turns, i, x, d; if (!l) return true; d = G.date().days; for (i = 0; i < l.length; i++) { x = l[i]; if (x.id !== id || (x.a !== p.id && x.b !== p.id)) continue; if (x.k === 'half') { if (x.day !== d) continue; return (noon() ? x.b : x.a) === p.id; } return (d % 2 ? x.b : x.a) === p.id; } return true;
  }

  /* ---- at night ---- */
  function sneak(p, w) {
    var q = person(w.q), t = G.hereTown(), b, from = null, S = G.S; if (w.gone) return null; w.gone = 1; if (q && q.town === t.id && !q.at && (has(q, w.id) || (q.own && q.own[w.id]))) from = q; else if (!(free(t, w.id, p) > 0)) { p.want = undefined; return null; }
    b = from ? G.byId(S.builds, from.in || from.home) : null; b = b || (from ? { x: Math.floor(from.x), y: Math.floor(from.y), w: 1, h: 1 } : pile()); if (!b) return null;
    return act('sneak', 'Up, although everybody is asleep', [['go', b.x, b.y, b.w || 1, b.h || 1, 1], ['pose', 'think', 16], ['do', 'gear', 'lift', from ? from.id : 0, w.id], ['pose', 'stand', 6]], { busy: true, set: {} });
  }
  function lifted(p, q, id) {
    var t = G.hereTown(), M = G._morals, s, of = q ? q.id : 0, x; p.want = undefined; if (p.loot) return -1;
    if (M && M.gives && M.deeds.lifted && M.gives(p, 'lifted', 0.45 + hardship() * 0.3) <= -0.05) { tell(p, 'turned', { id: id, q: q }, 1, 'mo_duty'); if (G.deed) G.deed(p, 'stood', null, { quiet: 1 }); return -1; }
    if (q) { s = has(q, id); if (s) { x = strip(q, s); of = x.of || 0; } else if (q.own && q.own[id]) { if (!(--q.own[id] > 0)) delete q.own[id]; if (empty(q.own)) q.own = undefined; } else return -1; } else { if (!(t.stock[id] >= 1)) return -1; t.stock[id]--; if (!(t.stock[id] > 0)) delete t.stock[id]; }
    did('steal'); p.loot = { id: id, of: typeof of === 'number' ? of : 0, from: q ? q.id : 0, t: G.S.tick }; touch(); G.emit('gear', { p: p, id: id, slot: null, what: 'stole', from: q }); if (q && !(q.lost && q.lost.why)) q.lost = { id: id, t: G.S.tick, by: p.id };          /* why: they are lost themselves, js/47-ways.js */
    tell(p, 'stole', { id: id, q: q }, 1, 'mo_guilt'); if (G.deed) G.deed(p, M && M.deeds.lifted ? 'lifted' : 'took', q, { x: 'the ' + thing(id) }); return 1;
  }
  function bringBack(p) { var q = person(p.loot.of), b = (q && G.byId(G.S.builds, q.home)) || pile(); delete p.loot.sorry; return b ? act('sneak', 'Out once more, with something under one arm', [['go', b.x, b.y, b.w || 1, b.h || 1, 1], ['pose', 'work', 12], ['do', 'gear', 'back']], { busy: true, set: {} }) : null; }
  /* In the morning it is not where it was. */
  function search(p) {
    var h = p.home && G.byId(G.S.builds, p.home), steps = [], c = G.S.map.camp, i, x, y; if (h) steps.push(['go', h.x, h.y, h.w, h.h, 1], ['pose', 'think', 16]); steps.push(toPile(), ['pose', 'think', 14]);
    for (i = 0; i < 9 && steps.length < 8; i++) { x = Math.floor(G.wrapX(c.x + G.range(-9, 10))); y = Math.floor(c.y + G.range(-7, 8)); if (G.canStand(x, y)) steps.push(['go', x, y, 1, 1, 0], ['pose', 'think', 12]); } steps.push(['do', 'gear', 'looked']); return act('search', 'Looking for the ' + thing(p.lost.id), steps, { set: {} });
  }
  /* Every morning after that: somebody sees it, or it weighs on them, or nobody ever finds out. */
  function lootDay(p) {
    var l = p.loot, t = homeOf(p), q = person(l.from), age = (G.S.tick - l.t) / DAY, w, S = G.S, x, s; if (age < 0.4) return; w = G.folk().filter(function (o) { return o !== p && G.age(o) > 9 && !o.guest; });
    if (G.chance(q ? 0.2 : 0.14)) {                                            // somebody knows that axe
      x = q && q.town === p.town && !q.at ? q : G.pick(w); if (!x) return; s = has(p, l.id); if (s) strip(p, s); touch(); p.loot = undefined; home(l); tell(x, 'found', { id: l.id, q: p }, 1, 'mo_guilt'); tell(p, 'caught', { id: l.id, q: x }, 1, 'mo_guilt'); G.bond(x, p, -12); glad(p, -8); if (q && q.lost && q.lost.id) q.lost = undefined;
      if (G.blame) G.blame(p, 8, null); if (q) quarrel(q, p, 26 + G.rnd() * 18, 'lifted', l.id);
      (S.cases || NONE).forEach(function (c) { if (c.who === p.id && c.k === 'lifted' && c.state === 'whispered' && c.saw.indexOf(x.id) < 0) c.saw.push(x.id); }); if (t.theftAt === undefined || G.since(t.theftAt) > 5) { t.theftAt = S.tick; log(t, 'theft', { id: l.id, p: p, q: x }); } return;
    }
    if (G.chance(0.12 + Math.min(0.4, (p.guilt || 0) / 90))) { l.sorry = 1; return; }
    if (age > 7 && G.chance(0.3)) { s = has(p, l.id); if (s) { delete p.gear.of[s]; if (empty(p.gear.of)) delete p.gear.of; (p.gear.of = p.gear.of || {})[s] = p.id; } else belongs(p, l.id); p.loot = undefined; if (q && q.lost && q.lost.id) q.lost = undefined; touch(); }          // by now they believe it themselves
  }

  /* Something comes between two people because of a thing. k: 'rack' | 'lifted' | 'borrowed' (js/49-feuds.js has the reasons, js/46-talk-gear.js the words). */
  function quarrel(a, b, heat, k, id) { var F = G._feuds; if (!F || !F.reasons || !F.reasons[k] || !a || !b || a === b || kin(a, b) || a.town !== b.town || G.age(a) < 16 || G.age(b) < 16) return null; return F.begin(a, b, heat, k, { x: thing(id) }, homeOf(a)); }

  /* ---- pulling at it from both ends ---- */
  function tug(p, a, q, id) {
    var s = q && has(q, id), t = G.hereTown(), pq, w, l, hot, g, F = G._feuds, ring, dx, dy, S = G.S; if (!q || q.at || q.in || !s) return -1; p.pose = 'work'; p.tool = null;
    if (!a.tug) { if (!talks(q) && !(q.act && q.act.type === 'gather')) return -1; a.tug = S.tick; G.release(q); q.act = act('tug', 'Not letting go of the ' + thing(id), [['pose', 'work', 44]], { busy: true, set: {} }); p.say = { icon: id, text: words('shout', {}), until: G.soon(24), kind: 'say' }; }
    dx = G.dx(p.x, q.x); dy = q.y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; q.dir = [1, 0, 3, 2][p.dir]; q.pose = 'work'; if (G.stepsSince(a.tug) === 22) q.say = { icon: 'ui_grudge', text: words('shout', {}), until: G.soon(22), kind: 'say' }; if (G.stepsSince(a.tug) % 9 === 4) G.fx('puff', G.wrapX(p.x + dx / 2), p.y); if (G.stepsSince(a.tug) < 42) return 0;
    pq = might(p) - might(q) * 1.15 + G.range(-0.5, 0.5); w = pq > 0 ? p : q; l = w === p ? q : p; G.bond(p, q, -7); G.bond(q, p, -9); glad(p, -5); glad(q, -7); hot = (l.trait.hardy - l.trait.kind + 0.5) * 0.6 + (G.sour && G.sour(p, q) < 0 ? 0.3 : 0); ring = G.built('wrestling_ring')[0];
    q.act = null; p.want = undefined; if (w === p) { over(q, p, id); p.want = { need: id, id: id, q: q.id, how: 'fight', t: S.tick, until: S.tick + 170, n: 1, ready: 1, job: a.job }; if (!a.job) delete p.want.job; }
    if (ring && !t.bout && G.chance(0.5) && p.sex === q.sex && G.age(p) < 60 && G.age(q) < 60 && (g = quarrel(l, w, 18, 'rack', id))) { t.bout = { a: p.id, b: q.id, g: g.id, from: S.tick, until: S.tick + 260, n: 0, who: [], tool: id }; tell(p, 'ring', { id: id, q: q }, 1, 'ui_fist'); }
    else if (!S.noWar && G.chance(hot * 0.55) && (g = quarrel(l, w, 34 + G.rnd() * 12, 'rack', id))) { if (F.toBlows(g, l, w, t)) g.tool = id; else tell(l, 'shoved', { id: id, q: w }, 1, 'ui_fist'); }
    else { if (G.chance(0.45)) quarrel(l, w, 10 + G.rnd() * 14, 'rack', id); tell(w, 'won', { id: id, q: l }, 1, 'ui_fist'); tell(l, 'shoved', { id: id, q: w }, 0.7, 'ui_fist'); }
    return 1;
  }
  function might(p) { var a = G.age(p); return p.trait.hardy + (p.skill.build || 0) / 200 - Math.abs(a - 30) / 70 + (p.need.rest < 25 ? -0.3 : 0); }
  /* The winner has the axe. After fists (js/49-feuds.js) and after the ring (js/50-things.js). */
  function winner(w, l, id) { if (w && l && w.died === undefined && l.died === undefined && w.town === l.town && !w.at && !l.at && has(l, id) && !has(w, id)) over(l, w, id); }
  G.on('grudge', function (e) { var f, a, b; if (!e || e.what !== 'blows' || !e.grudge || !e.grudge.tool || !e.fray) return; f = e.fray.fight; a = person(f.a[0]); b = person(f.d[0]); if (f.won === 'a') winner(a, b, e.grudge.tool); else if (f.won === 'd') winner(b, a, e.grudge.tool); delete e.grudge.tool; });
  G.boutWon = function (b, w, l) { if (b.tool) winner(w, l, b.tool); };

  /* ================================================================ enough for everybody */
  /* How many of something a town would like to have: as many as before, and one more when somebody had to go without. js/40-mind.js asks for its list of jobs. */
  G.enough = function (t, q, least, grown, r) {
    var m = t.miss, have, u, k, n = least, top; if (!G.slotOf(q.id)) return least; have = G.owned(q.id); top = Math.max(least, Math.ceil(grown * 0.8));
    if (q.fx && q.fx.carry) return m && m.carry >= 1 && have < top && bestCarrier(q) ? Math.max(least, have + 1) : least;
    if (m) { if (q.tool) { for (k in q.tool) if (m[k] >= 1.2 && G.townTool(k).id === q.id) return Math.max(least, Math.min(top, have + 1)); } if (m[q.id] >= 1.2) return Math.max(least, Math.min(top, have + 1)); }
    u = useOf(q.id); if (u === 'read') n = heads(t, squints); else if (u === 'stick' && !(q.form === 'crutch')) n = Math.min(least, heads(t, limps)); else if (u === 'thirst') n = Math.ceil(grown * 0.55); return Math.max(q.form ? 1 : least, n);
  };
  function heads(t, fn) { var k = 'n' + fn.name, d = G.date().days; if (!heads.S || heads.S !== G.S || heads.d !== d) heads = Object.assign(heads, { S: G.S, d: d, by: {} }); k += t.id; if (heads.by[k] === undefined) heads.by[k] = G.folk().filter(fn).length; return heads.by[k]; }
  /* Of all the baskets, bags and carts they know, it is the best one that they make more of, and not too much work for a small town. */
  function bestCarrier(q) { var l = index().carry, i, s = G.slotOf(q.id), v = CAN[kindOf(q.id)] || 1, x; for (i = 0; i < l.length; i++) { x = l[i]; if (x !== q.id && known(x) && G.slotOf(x) === s && (CAN[kindOf(x)] || 1) > v && (!G.someCan || G.someCan(x)) && G.handy(x)) return false; } return true; }
  G.on('made', function (e) { var t = G.hereTown(), m = t && t.miss, it = e && G.item(e.id), k; if (!m || !it) return; if (it.tool) for (k in it.tool) delete m[k]; delete m[e.id]; if (it.fx && it.fx.carry && m.carry) m.carry = Math.max(0, Math.round((m.carry - 1.5) * 100) / 100); if (empty(m)) t.miss = undefined; });

  /* ================================================================ day after day */
  function daily() {
    var S = G.S; S.towns.forEach(function (t) {
      var k, d = G.date().days; if (t.miss) { for (k in t.miss) { t.miss[k] = Math.round(t.miss[k] * 60) / 100; if (t.miss[k] < 0.15) delete t.miss[k]; } if (empty(t.miss)) t.miss = undefined; }
      if (t.kept) { t.kept = t.kept.filter(function (x) { return x.until > S.tick; }); if (!t.kept.length) t.kept = undefined; } if (t.queue) { t.queue = t.queue.filter(function (id) { var q = person(id); return q && q.want && q.want.until > S.tick && q.town === t.id; }); if (!t.queue.length) t.queue = undefined; }
      if (t.turns) { t.turns = t.turns.filter(function (x) { var a = person(x.a), b = person(x.b), n; if (!a || !b || a.town !== t.id || b.town !== t.id || a.at || b.at) return false; if (x.k === 'half') return x.day === d; n = inTown(t, function () { return G.owned(x.id); }); if (n < 1 || d - x.day > 40) return false; if (n > 1) { tell(a, 'enough', { id: x.id, q: b }, 1); return false; } return true; }); if (!t.turns.length) t.turns = undefined; }
    });
    S.people.forEach(function (p) {
      if (p.at || p.guest) return; if (p.loot) inTown(G.town(p.town), function () { lootDay(p); }); if (p.lost && S.tick - p.lost.t > DAY * 2) p.lost = undefined; if (p.want && p.want.until < S.tick) p.want = undefined; p.next = undefined; p.then = undefined;
      if (p.gear && p.gear.of) PLACES.forEach(function (s) { var q = p.gear && p.gear.of && p.gear.of[s]; if (typeof q === 'number' && q !== p.id) lentDay(p, person(q), s); });
    });
  }
  /* Lent things come back, usually. */
  function lentDay(p, q, s) {
    var id = p.gear[s], t; if (!q || q.town !== p.town) { if (!q) { delete p.gear.of[s]; if (empty(p.gear.of)) delete p.gear.of; touch(); } return; } if (G.chance(0.94)) { put(p, s); return; }
    put(p, s); t = homeOf(p); tell(q, 'crooked', { id: id, q: p }, 1); G.bond(q, p, -4); if (G.chance(0.4)) quarrel(q, p, 14 + G.rnd() * 14, 'borrowed', id);
  }
  G.on('day', function () { if (G.S) daily(); });
  /* Whoever dies leaves everything here: what was theirs goes to their family (js/49-trades.js), the rest back on the rack. */
  G.on('death', function (e) { var p = e && e.p, l; if (!p) return; if (p.gear) putAll(p); l = p.loot; if (l) { p.loot = undefined; var q = person(l.of); if (q) belongs(q, l.id); else rack(homeOf(p), l.id); } touch(); });
  /* A journey: something for the road, as far as there is any. Whoever moves away brings their things to the new town, and whoever comes home puts them back. */
  G.on('voyage', function (e) {
    var t = e && e.ship, home, l; if (!t || e.what !== 'leave' || t.st !== 'out') return; home = G.byId(G.S.towns, t.home); if (!home) return; l = t.crew.map(person).filter(function (p) { return p && G.age(p) >= 14; });
    inTown(home, function () { l.forEach(function (p, i) { function pack(ids, slot) { var id; if (p.gear && p.gear[slot]) return; for (var k = 0; k < ids.length; k++) { id = ids[k]; if ((home.stock[id] || 0) > (i ? 1 : 0)) { home.stock[id]--; if (!(home.stock[id] > 0)) delete home.stock[id]; hold(p, id, slot, 0); return; } } } if (t.why !== 'war') { pack(i ? ['water_skin'] : ['compass', 'hide_map', 'water_skin'], 'belt'); pack(formsHere('backpack').concat(formsHere('shoulder_bag')), 'back'); pack(G.age(p) > 55 ? formsHere('walking_stick') : i ? NONE : ['lantern'].concat(formsHere('walking_stick')), 'hand'); } }); }); touch();
  });

  /* js/49-war.js has worked out who fights with what. Now it leaves the stores: the weapon in the hand, the shield on the other arm. Who has one in hand already fights with that. */
  G.armUp = function (t, list, arms) {
    list.forEach(function (p) {
      var a = arms[p.id], h = inHand(p, 'fight'), g; if (!a) return; if (!h.id) h = inHand(p, 'hunt'); function get(id, slot) { if (!(t.stock[id] >= 1)) return false; t.stock[id]--; if (!(t.stock[id] > 0)) delete t.stock[id]; hold(p, id, slot, 0); return true; }
      if (h.id && h.power >= (a.p || 0) * 0.99) { a.w = h.id; a.p = h.power; } else if (a.w && SLOT[a.w] === 'hand' && !get(a.w, 'hand')) { g = h.id || ['stone_spear', 'wooden_spear', 'stone_axe', 'hand_axe'].find(function (id) { return get(id, 'hand'); }); a.w = g || 'stick'; a.p = g ? power(g, 'hunt') || 0.8 : 0.5; }
      if (a.s && has(p, 'shield') !== 'back') a.s = get('shield', 'back') ? 1 : 0;
    });
  };
  /* js/48-voyage.js: how much faster they get there with a compass, a map or an astrolabe along, and with water on the belt. */
  G.wayPace = function (t) { var f = 1, way = 0, wet = 0, i, p, g; if (t.sea && !t.crew) return 1; for (i = 0; i < t.crew.length; i++) { p = person(t.crew[i]); g = p && p.gear; if (!g) continue; if (useOf(g.belt) === 'way' || useOf(g.hand) === 'way') way = 1; if (useOf(g.belt) === 'thirst') wet++; } if (way) f *= 1.08; if (!t.sea && wet) f *= 1 + 0.05 * wet / t.crew.length; return f; };
  /* ================================================================ worlds from before */
  /* Until now one axe was enough for all of them. So that nothing breaks off in the middle, enough pieces for the people there are lie in the stores one morning. */
  function stockUp(t) {
    inTown(t, function () {
      var l = G.folk(), grown = l.filter(function (p) { return G.age(p) >= 12; }).length, r, id, n, S = G.S; if (!grown) return; function least(id, n) { if (id && known(id) && (S.stock[id] || 0) < n) S.stock[id] = n; }
      for (r in ROLE) if (r !== 'fight') { id = G.townTool(r).id; if (id) least(id, Math.ceil(grown / 4)); } ['bone_needle', 'saw'].forEach(function (id) { if (S.stock[id]) least(id, Math.ceil(grown / 8)); });
      ['hand', 'back'].forEach(function (s) { var c = index().carry.filter(function (id) { return known(id) && G.slotOf(id) === s; }).sort(function (a, b) { return (CAN[kindOf(b)] || 1) - (CAN[kindOf(a)] || 1); }), n = c.reduce(function (m, id) { return m + (S.stock[id] || 0); }, 0); if (c.length && n < grown * 0.5) least(c[0], (S.stock[c[0]] || 0) + Math.ceil(grown * 0.5 - n)); });
      if (S.stock.spectacles) least('spectacles', l.filter(squints).length); if (S.stock.water_skin) least('water_skin', Math.ceil(grown * 0.4));
    });
  }
  G.on('loaded', function () {
    var S = G.S, id; touch(); cap = null; stuff = { n: -1, S: null }; for (id in SLOT) if (!base[id]) delete SLOT[id]; for (id in USE) if (!FORM[id] && !base[id]) delete USE[id]; nope = {}; if (!S || !S.towns) return; S.towns.forEach(function (t) { if (t.kept && !Array.isArray(t.kept)) t.kept = undefined; });          // for a while js/50-things.js counted its feasts in the same place
    if (!S.geared) { S.geared = 1; if (S.tick > DAY) S.towns.forEach(stockUp); } for (id in S.custom) G.slotOf(id); more_();
  });
  G.on('patched', function () { touch(); cap = null; nope = {}; for (var id in G.S.custom) G.slotOf(id); });
  /* The other files come later than this one: reasons for a quarrel and for a bad conscience that are about things. */
  function more_() { var W = G.GEARWORDS, F = G._feuds, M = G._morals, D = G.DEALWORDS, k; if (!W) return; if (D && D.got && D.card && !D.got.lend) { D.got.lend = W.lend.got; D.card.making.lend = W.lend.making; D.card.done.lend = W.lend.done; } if (F && F.reasons) for (k in W.reasons) F.reasons[k] = W.reasons[k]; if (M && M.deeds && !M.deeds.lifted) { M.deeds.lifted = { s: [-0.7, -0.4, -0.7, -0.2, -1, -1, 0.25], it: { own: 0.5, free: 0.4 }, want: 'craft', bad: 46, j: 0.36, did: 'Took {x} from {q} at night' }; for (k in W.moral) M.say[k] = W.moral[k].map(function (s) { return s.replace(/'/g, '\u2019'); }); } }

  /* ================================================================ words: js/46-talk-gear.js */
  function several(id) { return /(tools|shears|skis|skates|shoes|mittens|spectacles|glasses)$/.test(thing(id)); }
  function words(key, o) {
    var W = G.GEARWORDS, l = W && W.think[key], S = G.S, said = S.said = S.said || {}, i; if (!l || !l.length) return ''; if (o.q === undefined || !o.q) l = l.filter(function (s) { return s.indexOf('{q}') < 0; }); if (!l.length) return ''; i = Math.floor(G.rnd() * l.length); if (l.length > 1 && i === said['gear ' + key]) i = (i + 1) % l.length; said['gear ' + key] = i; return l[i];
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }).replace(/(^|[.!?]\u201d? )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function tell(p, key, o, chance, icon) {
    var s, f = p.sex === 'f'; if (!G.note || (chance < 1 && !G.chance(chance))) return; s = words(key, o); if (!s) return;
    G.note(p, 'feeling', icon || o.id || 'ui_question', fill(s, { x: thing(o.id), an: G.an(o.id), is: several(o.id) ? 'are' : 'is', it: several(o.id) ? 'them' : 'it', q: o.q ? o.q.name : '', he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his' }), '', null);
  }
  function log(t, key, o) { var W = G.GEARWORDS, l = W && W.log[key]; if (l) G.log('note', fill(G.pick(l), { p: o.p.name, q: o.q ? o.q.name : '', x: thing(o.id), an: G.an(o.id), t: String(t.name).replace(/^The /, 'the ') }), { who: [o.p.id].concat(o.q ? [o.q.id] : []) }); }
  G._.gearCount = function () { return { ways: Object.assign({}, G.S.gearWays), miss: G.S.towns.map(function (t) { return t.miss || {}; }) }; };
  /* For tests: one way, on purpose. */
  G._gear = { go: go, weigh: weigh, holder: holder, over: over, take: take, put: put, putAll: putAll, reach: reach, inHand: inHand, ready: ready, needs: needs, aid: aid, free: free, turns: turns, lootDay: lootDay, daily: daily, stockUp: stockUp, acting: acting, lifted: lifted, might: might, words: words, place: has, now: now, hold: hold, strip: strip };
})();
