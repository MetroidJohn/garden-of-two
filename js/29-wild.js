/* Garden of Two — what lives out there: bears, wolves, cougars and snakes, which are not afraid, a boar or a wild bull that has had enough, and a tree full of bees.

   Danger lives away from the houses, in the woods and on the far ground, and at night it comes closer. Nearly everything warns first. Whoever is alone and has nothing in their hands backs away or runs,
   whoever is with others shouts and stands, and whoever has a spear, a sling or a bow is glad of it. Towns learn from it, each for itself: they want weapons, take them along, go in pairs, stay away
   from a place, and some morning a few of them go out together. Whatever else is wild would rather run, and only once in a long while lowers its head instead: a stag in autumn, a goat with its back to a rock,
   a bull of the aurochs, a mare with her foal. The tame ones never do.

   G.S.towns[i].animals   the wild ones stand among the others: {id, k: bear | wolf | cougar | snake | boar | deer | goat, ...}, and the same fields are on the wild ones of js/29-herds.js. While something is going on:
     mood    undefined | 'watch': it stands there and threatens | 'charge' | 'bite' (or a butt, or a kick) | 'flee' | 'dead'         foe     the person it is about       hurt   0..1
     next    the tick when it looks for somebody, bluff: only to be seen      goal: whom it is walking toward, way: the tiles on the way          pack   wolves that belong together      n  steps in this mood
   town.wild    {w: how wary they are, 0..6, habit: and how much of that has become a habit, 0..1.3, n: {met, hurt, dead, killed}, come: {kind: when one wanders in, on the calendar}, spots: [[x, y, until]], sore: the kind they are angry at, idea: when the next idea may come, seen: when one of them only looked,
                 hunt: {a, k, ids, until}, bump: when somebody walks into bees, kick: {b, at}: one of the herds of js/29-herds.js that is in a bad mood today, mad: the one it is about, last: {kind: tick}}
   person.scare {t, k, risk: how likely they are to die of it in the coming night}        person.shots {w, n}: what is left in the quiver or the bag
   Hives: angry, the tick until which the swarm is out, and after, whom it follows.

   Everybody at home is lived by the copy of the world that owns the town (js/50-together.js), and all of this belongs to one town. Feet, teeth and hands go by steps; how often it happens goes by the
   calendar. While years fly by, all of it is decided in one moment (moment) with the same hands, the same weapons and the same teeth. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, NONE = [], EMPTY = {};
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function animal(id) { return id ? G.byId(G.S.animals, id) || (G.beast && G.beast(id)) : null; }
  function known(id) { return !!G.S.known[id]; }
  function dist(a, b) { return G.dist(a.x, a.y, b.x, b.y); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function fast() { var S = G.S; return S.flow > 2 || S.brisk === 1; }
  /* How much one lived day counts against one of the eight in a fast year: js/00-core.js, G.often. Whoever lives every day meets more, and more of it ends well. */
  function often(p) { return G.rnd() < 1 - Math.pow(1 - Math.min(0.98, Math.max(0, p)), Math.pow(G.share(), 0.62)); }
  function mercy() { return Math.min(1, Math.pow(Math.max(0.01, G.share()), 0.24)); }
  function night() { return G.darkness() > 0.55; }
  function young() { return G.cal() < DAY * 14; }                              // the first two weeks of the world: everything out there only looks

  /* ================================================================ who they are
     tough: how many good hits with a spear it takes. bite: what one of them costs. bites: how often before it has had enough. run, prowl: tiles in a step (people walk 0.27). warn: steps of standing and threatening.
     charge: how likely it comes after that. fatal: how deadly the worst of it is. most, young, come: how many of them a land carries, a litter in a year, years until one wanders in. rate: how often it goes looking, in a lived day of a fast year.
     mild: it has nothing against anybody, as a rule. turn: how likely it turns around when a hunter has missed it. */
  var K = {
    bear: { name: 'bear', many: 'bears', tough: 3, bite: [22, 40], bites: 2, run: 0.33, prowl: 0.14, brave: 0.5, warn: 64, charge: 0.52, fatal: 0.17, most: 2, young: 0.3, come: [5, 12], rate: 0.036, meat: 6, hide: 2, bone: 3 },
    wolf: { name: 'wolf', many: 'wolves', tough: 1.05, bite: [10, 19], bites: 2, run: 0.37, prowl: 0.19, brave: 0.45, warn: 54, charge: 0.5, fatal: 0.085, most: 4, young: 0.5, come: [4, 9], rate: 0.06, meat: 1, hide: 1, bone: 1 },
    cougar: { name: 'cougar', many: 'cougars', tough: 1.4, bite: [18, 34], bites: 2, run: 0.42, prowl: 0.16, brave: 0.4, warn: 30, charge: 0.58, fatal: 0.14, most: 1, young: 0, come: [6, 13], rate: 0.036, meat: 2, hide: 1, bone: 1 },
    snake: { name: 'snake', many: 'snakes', tough: 0.3, bite: [7, 13], bites: 1, run: 0.05, prowl: 0.02, brave: 0.3, warn: 26, charge: 0.4, fatal: 0.11, most: 3, young: 0.8, come: [2, 6], rate: 0.055, meat: 1, hide: 1, bone: 0 },
    boar: { name: 'wild boar', many: 'wild boars', tough: 1.6, bite: [12, 24], bites: 2, run: 0.31, prowl: 0.1, brave: 0.6, warn: 34, charge: 0.5, fatal: 0.07, turn: 0.34, rate: 0.012, meat: 4, hide: 1, bone: 2 },
    deer: { name: 'stag', many: 'deer', tough: 1.3, bite: [6, 16], bites: 1, run: 0.36, prowl: 0.1, brave: 0.25, warn: 30, charge: 0.4, fatal: 0.01, turn: 0.04, rate: 0.0012, mild: 1, meat: 4, hide: 2, bone: 2 },
    goat: { name: 'wild goat', many: 'wild goats', tough: 1, bite: [4, 10], bites: 1, run: 0.3, prowl: 0.1, brave: 0.3, warn: 26, charge: 0.45, fatal: 0, turn: 0.08, rate: 0.0016, mild: 1, meat: 2, hide: 1, bone: 1 },
    sheep: { name: 'wild ram', many: 'wild sheep', tough: 1, bite: [4, 11], bites: 1, run: 0.28, prowl: 0.1, brave: 0.3, warn: 26, charge: 0.45, fatal: 0, turn: 0.07, kick: 0.7, mild: 1, meat: 2, hide: 1, bone: 2 },
    cow: { name: 'aurochs', many: 'aurochs', tough: 3.2, bite: [14, 30], bites: 1, run: 0.33, prowl: 0.1, brave: 0.7, warn: 40, charge: 0.5, fatal: 0.16, turn: 0.28, kick: 1.5, mild: 1, meat: 7, hide: 3, bone: 2 },
    horse: { name: 'wild horse', many: 'wild horses', tough: 2.6, bite: [7, 18], bites: 1, run: 0.42, prowl: 0.12, brave: 0.3, warn: 22, charge: 0.4, fatal: 0.03, turn: 0.1, kick: 0.8, mild: 1, meat: 6, hide: 2, bone: 2 },
    donkey: { name: 'wild donkey', many: 'wild donkeys', tough: 1.8, bite: [5, 14], bites: 1, run: 0.34, prowl: 0.1, brave: 0.35, warn: 22, charge: 0.45, fatal: 0, turn: 0.1, kick: 0.8, mild: 1, meat: 4, hide: 1, bone: 2 }
  }, HUNTERS = ['bear', 'wolf', 'cougar', 'snake'], HOSTILE = { bear: 1, wolf: 1, cougar: 1, snake: 1 };
  var WHY = { bear: 'a bear', wolf: 'the wolves', cougar: 'a cougar', snake: 'a snake bite', boar: 'a wild boar', cow: 'the horns of an aurochs', horse: 'the kick of a wild horse', deer: 'a stag in autumn', bees: 'bee stings' };

  /* What people have in their hands. reach: tiles. power: 1 is a good hit with a spear that has a stone point. wait: steps from one throw or blow to the next. hit: how often, before distance and practice count.
     n: how many are in the bag or the quiver, found: how many of them one finds again, of: what they are made of, and how much of it a full one takes. */
  var W = {
    fist: { reach: 1.4, power: 0.1, wait: 11, hit: 0.5 }, stick: { reach: 1.6, power: 0.2, wait: 12, hit: 0.52 }, torch: { reach: 1.6, power: 0.14, wait: 12, hit: 0.5 }, club: { reach: 1.5, power: 0.6, wait: 13, hit: 0.64 },
    rock_knife: { reach: 1.3, power: 0.3, wait: 10, hit: 0.5 }, bronze_knife: { reach: 1.3, power: 0.45, wait: 10, hit: 0.55 }, digging_stick: { reach: 1.7, power: 0.3, wait: 14, hit: 0.5 }, hand_axe: { reach: 1.3, power: 0.38, wait: 12, hit: 0.5 }, stone_axe: { reach: 1.6, power: 0.62, wait: 16, hit: 0.52 }, copper_axe: { reach: 1.6, power: 0.7, wait: 15, hit: 0.54 },
    bronze_tools: { reach: 1.5, power: 0.6, wait: 15, hit: 0.5 }, iron_tools: { reach: 1.5, power: 0.68, wait: 15, hit: 0.52 }, wooden_spear: { reach: 2, power: 0.68, wait: 15, hit: 0.58 }, stone_spear: { reach: 2, power: 1, wait: 15, hit: 0.6 }, sword: { reach: 1.5, power: 1.2, wait: 12, hit: 0.64 },
    stone: { reach: 4, power: 0.14, wait: 15, hit: 0.5, far: 1 }, throwing_stick: { reach: 5.5, power: 0.42, wait: 19, hit: 0.56, far: 1, n: 2, found: 0.85, of: {} }, bolas: { reach: 6, power: 0.25, wait: 26, hit: 0.56, far: 1, n: 2, found: 0.8, hold: 46, of: { stone: 0.3 } },
    sling: { reach: 8.5, power: 0.5, wait: 21, hit: 0.5, far: 1, n: 8, found: 0.55, of: { stone: 0.5 } }, spear_thrower: { reach: 8, power: 1, wait: 27, hit: 0.56, far: 1, n: 3, found: 0.7, of: { stick: 0.6, flint: 0.2 } }, bow: { reach: 10, power: 0.85, wait: 17, hit: 0.58, far: 1, n: 7, found: 0.6, of: { stick: 0.5, flint: 0.3 } }, musket: { reach: 12, power: 2.4, wait: 70, hit: 0.66, far: 1 }
  }, LIGHT = { sling: 1, throwing_stick: 1, club: 1, bolas: 1, rock_knife: 1 }, TAKEN = ['musket', 'bow', 'spear_thrower', 'stone_spear', 'sword', 'sling', 'wooden_spear', 'bolas', 'throwing_stick', 'club', 'stone_axe'], OURS = ['club', 'throwing_stick', 'spear_thrower', 'bolas', 'sling'];
  Object.keys(W).forEach(function (k) { W[k].id = k; });

  function book(t) { return t.wild || (t.wild = { w: 0, n: { met: 0, hurt: 0, dead: 0, killed: 0 }, come: {}, spots: [], last: {} }); }
  function here() { return G.hereTown(); }
  function count(t, k) { var n = 0, l = t.animals || NONE, i; for (i = 0; i < l.length; i++) if (l[i].k === k && l[i].mood !== 'dead') n++; return n; }
  G._.wildOf = count;
  function climate(t) { var c = G.climateOf ? G.climateOf(t) : EMPTY; return { w: c.w === undefined ? 0.5 : c.w, hot: c.zone === 'equator' }; }
  function suits(k, c) { return k === 'bear' ? c.w > 0.12 && !c.hot : k === 'wolf' ? c.w > 0.18 && !c.hot : k === 'snake' ? c.w < 0.75 : true; }

  /* ================================================================ words: js/46-talk-wild.js */
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined || o[k] === null ? '' : o[k]; }).replace(/(^|[.!?]\u201d? )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function line(key, o) { var l = G._.WILDWORDS && G._.WILDWORDS[key], S = G.S, said = S.said = S.said || {}, i; if (!l) return ''; if (!o.q) l = l.filter(function (s) { return s.indexOf('{q}') < 0; }); if (!l.length) return ''; i = Math.floor(G.rnd() * l.length); if (l.length > 1 && said['wild ' + key] === i) i = (i + 1) % l.length; said['wild ' + key] = i; return fill(l[i], o); }
  function called(k) { return k === 'wolf' ? ['wolves', 'the wolves'] : [(/^[aeiou]/.test(K[k].name) ? 'an ' : 'a ') + K[k].name, 'the ' + K[k].name]; }
  function slots(t, p, a, more) {
    var f = p && p.sex === 'f', k = a && K[a.k], w = a && a.w && W[a.w] ? a.w : null, c = k ? called(a.k) : ['', '']; return Object.assign({ t: String(t.name).replace(/^The /, 'the '), p: p ? p.name : 'somebody', he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his', a: c[0], the: c[1], ks: k ? k.many : '', x: w ? thing(w) : '' }, more);
  }
  function thing(id) { var s = G.item(id) ? G.nameOf(id) : id; return s.charAt(0).toLowerCase() + s.slice(1); }
  function story(t, key, o, l) { var s = line(key, o); if (s) G.log('note', s, Object.assign({ who: [] }, l)); }
  function feel(p, key, o) { var s = line(key, o); if (s) G.noteFeeling(p, 'wild' + key, 'ui_question', s); }
  function say(p, key, n) { var s = line(key, EMPTY); if (s) p.say = { icon: 'ui_question', text: s, until: G.soon(n || 40), kind: 'say' }; }

  /* ================================================================ what somebody has with them */
  function arms(p) {                                                           // {near, far}: the best of both
    var g = p.gear, n = null, f = null, i, id, w, l = g ? [g.hand, g.belt, g.back] : NONE; for (i = 0; i < l.length; i++) { id = l[i]; w = id && W[id]; if (!w) continue; if (w.far) { if (ammo(p, id) && (!f || w.power / w.wait > W[f].power / W[f].wait)) f = id; } else if (!n || w.power > W[n].power) n = id; } return { near: n, far: f };
  }
  function ready(p) { var a = arms(p); return !!(a.far || (a.near && W[a.near].power >= 0.5)); }
  function ammo(p, id) { var w = W[id]; if (!w.n) return true; if (!p.shots || p.shots.w !== id) load(p, id); return p.shots.n > 0; }
  /* A full bag. Pebbles lie everywhere, but not where one needs them, and an arrow wants a stick and a bit of flint. */
  function load(p, id) {
    var w = W[id], n = w.n, k, s = G.S.stock, back = p.shots && p.shots.w === id ? p.shots : null, miss; if (!n) return; if (back) { miss = n - back.n; if (miss < 1) return; } else miss = n;
    for (k in w.of) if (G.chance(w.of[k] * miss / w.n)) { if ((s[k] || 0) >= 1) G.addStock(k, -1); else n = Math.max(1, Math.ceil(n / 2)); } p.shots = { w: id, n: n };
  }
  function wary(t) { var w = t && t.wild; return !w ? 0 : Math.max(w.w, w.habit || 0); }          // what was last week, and what everybody here has grown up with
  var FAR = { gather: 1, explore: 1, hunt: 1, dig: 1, goal: 1, farm: 1, whisper: 1 };
  function goes(a) { var i, s, n, c = G.S.map.camp; for (i = a.i; i < a.steps.length; i++) { s = a.steps[i]; if (s[0] === 'go') { n = G.dist(s[1], s[2], c.x, c.y); if (n > 9) return n; } else if (s[0] === 'stalk' && (n = animal(s[1]))) return dist(n, c); } return 0; }
  /* js/43-gear.js, when somebody gets ready: a long way off, and there is a weapon on the rack, or one in their hands anyway. */
  G._.wildTake = function (p, a, w, atRack, canGet) {
    var t = here(), g = p.gear || EMPTY, i, id, v = wary(t), c = G.S.map.camp; if (!FAR[a.type] || G.age(p) < 14 || p.guest || goes(a) < 13) return; if (0.15 + v * 0.45 + p.trait.careful * 0.35 + (p.scare ? 0.4 : 0) < 0.1 + 0.9 * G.hash(p.id, G.date().days, 91)) return;
    if ([w.hand, w.belt, w.back].some(function (x) { return x && W[x] && (W[x].far || W[x].power >= 0.5); })) return;
    if (!atRack && v > 0.3 && G.dist(p.x, p.y, c.x, c.y) < 13 && !p.carry) atRack = w.wary = 1;          // it is worth a few steps back
    for (i = 0; i < TAKEN.length; i++) {
      id = TAKEN[i]; if (!(g.hand === id || g.belt === id || g.back === id || (atRack && canGet(p, id)))) continue; if (!w.hand) w.hand = id; else if (LIGHT[id] && !w.belt) w.belt = id; else if (!w.back) w.back = id; else continue; if (atRack && W[id].n) load(p, id); return;
    }
  };
  /* How near a hunter has to get. */
  G._.wildReach = function () { var t = G.toolFor('hunt').id, w = t && W[t]; return w && w.far && w.reach > 6 ? 5.6 : 3.6; };
  /* Somebody has shot at a deer: js/40-mind.js. */
  G._.wildShot = function (p, q, id, hit) { var w = W[id]; if (!w) return; if (fast()) { if (w.of && G.chance(0.02)) spend(id); return; } if (w.far || dist(p, q) > 2.2) seen(p, q, w, hit); else struck(p, q, w, hit); if (w.of && G.chance((1 - w.found) * 0.08)) spend(id); };
  function spend(id) { var l = Object.keys(W[id].of), k = l.length && G.pick(l); if (k && (G.S.stock[k] || 0) > 3) G.addStock(k, -1); }
  function seen(p, q, w, hit) { G.emit('shot', { by: p.id, k: w.id, x0: r2(p.x), y0: r2(p.y - 0.8), x1: r2(q.x + (hit ? 0 : G.range(-1.1, 1.1))), y1: r2(q.y - (hit ? 0.4 : G.range(-0.6, 0.8))), hit: !!hit, at: q.id, town: p.town }); if (w.id === 'musket') G.fx('smoke', p.x, p.y - 0.8); }
  function struck(p, q, w, hit) { G.emit('clash', { town: p.town, x: q.x, y: q.y, far: false, fist: w.power < 0.25, beast: q.k, by: p.id, k: w.id, hit: !!hit }); }

  /* ================================================================ teeth, and what is thrown at them */
  function folkNear(p, r) { var l = G.folk(), out = [], i, q; for (i = 0; i < l.length; i++) { q = l[i]; if (q !== p && !q.in && !q.boat && G.age(q) >= 14 && !(q.act && /^(fight|war|woe|hide)$/.test(q.act.type)) && dist(p, q) <= r) out.push(q); } return out; }
  function dogNear(p, r) { var l = G._.beastsAt ? G._.beastsAt(here()) : NONE, i, b; for (i = 0; i < l.length; i++) { b = l[i]; if (b.k === 'dog' && b.town && (b.with === p.id || dist(b, p) < r)) return b; } return null; }
  function flame(p) { return !!((p.gear && (p.gear.hand === 'torch' || p.gear.belt === 'torch')) || (p.act && p.act.light === 'torch')); }
  function fireNear(x, y, r) { var l = G.built('campfire'), i; for (i = 0; i < l.length; i++) if (!l[i].state && G.dist(x, y, l[i].x + 0.5, l[i].y + 0.5) < r) return true; return false; }

  /* One throw or one blow. Answers whether it was a hit. */
  function strike(p, a, id, d) {
    var w = W[id], k = K[a.k], hit = G.chance(clamp(w.hit + (p.skill.hunt || 0) * 0.0032 - (w.far ? d * 0.018 : 0) - (a.mood === 'charge' ? 0.07 : 0) + (a.held ? 0.2 : 0) - (G.age(p) < 14 ? 0.2 : 0) - (a.k === 'snake' ? 0.1 : 0), 0.08, 0.95)), was = a.hurt || 0;
    if (!fast()) { if (w.far) seen(p, a, w, hit); else struck(p, a, w, hit); } if (w.n && p.shots && p.shots.w === id) { p.shots.n--; if (G.chance(w.found)) p.shots.out = (p.shots.out || 0) + 1; }
    p.skill.hunt = Math.min(100, (p.skill.hunt || 0) + 0.05 * (hit ? 2 : 1) * Math.max(0.3, G.share())); if (G.INV[id] && G.useTool && G.chance(0.4)) G.useTool(id, p);
    if (!hit) return false; a.hurt = r2(Math.min(1, was + w.power * G.range(0.6, 1.3) * (p.trait.hardy * 0.3 + 0.85) * (a.held ? 1.25 : 1) / k.tough)); if (w.hold) a.held = w.hold; if (!fast()) G.fx('spark', a.x, a.y - 0.5);
    if (a.hurt >= 1) dies(a, p, id); else if (a.hurt > k.brave * G.range(0.55, 1.5) || G.chance(w.power < 0.3 ? 0.06 : 0.24)) away(a, true); return true;          // most of them would rather be somewhere else as soon as it hurts
  }
  /* One bite, or one butt, or one kick. Somebody beside them, something in their hands or a shield gets in between. */
  function bite(a, p) {
    var k = K[a.k], m = arms(p), miss = 0.2 + p.trait.hardy * 0.08 + Math.min(0.24, folkNear(p, 4).length * 0.07) + (m.near && W[m.near].power > 0.4 ? 0.14 : 0) + (flame(p) ? 0.12 : 0) + (G.holds && G.holds(p, 'shield') ? 0.15 : 0) + (dogNear(p, 5) ? 0.1 : 0), d, bad;
    a.bites = (a.bites || 0) + 1; G.emit('wild', { what: 'bite', a: a, p: p, town: here(), x: p.x, y: p.y, k: a.k }); if (G.chance(Math.min(0.75, miss))) { G.fx('puff', p.x, p.y - 0.4); return false; }
    d = G.range(k.bite[0], k.bite[1]) * (1 - p.trait.hardy * 0.25) * (G.age(p) < 12 ? 0.7 : 1); bad = !k.mild || d > 13; p.health = Math.max(6, Math.round(p.health - d)); p.need.joy = Math.max(6, p.need.joy - (bad ? 12 : 5)); if (!fast()) { G.fx(bad ? 'tear' : 'star', p.x, p.y - 1.1); G.fx('spark', p.x, p.y - 0.7); }
    if (!p.scare || p.scare.t !== a.met) { p.scare = { t: a.met, k: a.k, risk: 0 }; if (bad) book(here()).n.hurt++; } if (bad) { p.wound = G.S.tick; p.helped = false; p.sick = Math.max(p.sick || 0, G.S.tick + (fast() ? (d > 24 ? 2 : 1) : G.int(1, d > 20 ? 4 : 2)) * DAY);          // a day stands for many when years fly by
      } a.got = p.id; return true;
  }
  /* It lets go of somebody, and now one can see how bad it is. Some do not get up, some lie in bed, and whoever looks after them makes a difference (dawn). */
  function verdict(a, p) {
    var t = here(), w = book(t), k = K[a.k], m = ready(p), n = folkNear(p, 8).length, bad = clamp((100 - p.health) / 72, 0.1, 1.15), risk; if (a.judged === p.id || !p.scare) return false; a.judged = p.id;
    risk = k.fatal * bad * (m ? 0.6 : 1.45) * (n ? 0.7 : 1.4) * (G.age(p) > 58 ? 1.5 : 1) * (1.15 - p.trait.hardy * 0.3) * mercy() / (1 + 0.05 * G.level('health'));
    if (a.k !== 'snake' && G.chance(risk * 0.55) && mayLose(t) && lose(t, w, p, a.k, { ready: m, alone: !n })) return true;
    p.scare.risk = r2(risk * (a.k === 'snake' ? 1 : 0.45)); p.scare.ready = m ? 1 : 0; p.scare.alone = n ? 0 : 1; if (p.health < 14) p.health = 14; if (!p.in && p.act && p.act.type === 'wild') { G.release(p); p.pose = 'stand'; }
    G.emit('wild', { what: k.mild && !(p.wound === G.S.tick) ? 'bruised' : 'hurt', a: a, p: p, town: t, x: p.x, y: p.y, k: a.k, ready: m, alone: !n });
    if (k.mild) { fear(t, a.k, 0.12); feel(p, 'kicked_' + a.k, slots(t, p, a)); tellOnce(t, w, 'kick_' + a.k, 5, slots(t, p, a), [p.id]); return false; }
    w.spots.push([Math.floor(p.x), Math.floor(p.y), Math.round(G.inYears(0.35))]); if (w.spots.length > 5) w.spots.shift(); fear(t, a.k, 0.9); feel(p, a.k === 'snake' ? 'bitten_snake' : 'bitten', slots(t, p, a)); G.bother(p, 'safe', 40);
    tellOnce(t, w, a.k === 'snake' ? 'hurt_snake' : 'hurt_big', 0.6, slots(t, p, a), [p.id]); think(t, p); return false;
  }
  /* No town is emptied by this: after a death they are careful, and so is luck. */
  function mayLose(t) { var n = G.ownFolk().filter(function (q) { return G.age(q) >= C.ADULT; }).length, l = book(t).lost; return n > 5 && (l === undefined || G.since(l) > (n < 12 ? 3 : n < 24 ? 1.3 : 0.5)); }
  function lose(t, w, p, k, o) {
    var s = slots(t, p, { k: k }); if (!G.die(p, WHY[k] || 'an accident in the woods')) return false; G.folkChanged(); w.lost = G.S.tick; w.n.dead++; fear(t, k, 2.2); G.fx('tear', p.x, p.y - 1);
    story(t, k === 'bees' ? 'dead_bees' : k === 'snake' ? 'dead_snake' : o && o.ready ? 'dead_ready' : 'dead', s, { who: [p.id] }); G.folk().forEach(function (q) { if (G.age(q) > 7) G.bother(q, 'safe', 26); }); G.emit('wild', { what: 'killed', p: p, town: t, x: p.x, y: p.y, k: k, ready: !!(o && o.ready), alone: !!(o && o.alone) }); think(t, null); return true;
  }
  function fear(t, k, n) { var w = book(t); w.w = r2(Math.min(6, w.w + n * (fast() ? 1 : 0.8))); w.last[k] = G.S.tick; if (!K[k] || !K[k].mild) w.habit = r2(Math.min(1.3, (w.habit || 0) + n * 0.13)); if (HOSTILE[k] && k !== 'snake' && n > 0.7) w.sore = k; }
  G._.wildFear = fear;
  function tellOnce(t, w, key, years, o, who) { var l = w.told || (w.told = {}), y = Math.round(G.cal()); if (l[key] !== undefined && y - l[key] < years * DAY * C.YEAR) return; l[key] = y; story(t, key, o, { who: who || [] }); }

  /* It lies there. Whoever did it takes what one can use, and the last of them on this land is the last one for years. */
  function dies(a, p, id) {
    var t = here(), w = book(t); put(a, 'dead'); a.foe = a.goal = undefined; a.by = p.id; a.hurt = 1; a.w = id; if (a.met === undefined) a.met = G.S.tick; G.fx('puff', a.x, a.y); if (HOSTILE[a.k]) { w.n.killed++; w.w = r2(Math.max(0, w.w - 0.5)); } if (w.sore === a.k) w.sore = undefined;
    mates(a).forEach(function (b) { if (!b.mood) b.goal = undefined; else if (G.chance(0.7)) away(b, true); });
    if (HOSTILE[a.k] && a.k !== 'snake') { tellOnce(t, w, 'killed_' + a.k, 1, slots(t, p, a), [p.id]); p.need.joy = Math.min(100, p.need.joy + 20); } if (G.deed) G.deed(p, 'hunt', null, { quiet: 1 }); feel(p, 'did', slots(t, p, a)); w.kill = { k: a.k, by: p.id, t: G.S.tick };
    G.emit('wild', { what: 'down', a: a, p: p, town: t, x: a.x, y: a.y, k: a.k }); if (HOSTILE[a.k] && !count(t, a.k)) { w.come[a.k] = Math.round(G.inYears(G.range(K[a.k].come[0], K[a.k].come[1]))); if (a.k !== 'snake') tellOnce(t, w, 'last_' + a.k, 3, slots(t, p, a), [p.id]); }
    if (fast()) skin(a, null);
  }
  function skin(a, p) {
    var k = K[a.k], i, l = { hide: k.hide, bone: k.bone }; if (!k.bone) delete l.bone; if (p && !p.carry) p.carry = { id: 'meat', n: k.meat, also: l }; else { G.addStock('meat', k.meat); for (i in l) G.addStock(i, l[i]); } gone(a);
  }
  function gone(a) { var w = here().wild, i; if (w && w.mad === a.id) delete w.mad; if (a.coat) { if (G.beast(a.id)) G._herds.gone(a, 'gone'); return; } if (!G.removeAnimal(a.id)) { i = G.S.animals.indexOf(a); if (i >= 0) G.S.animals.splice(i, 1); } }

  /* ================================================================ what goes on in its head
     js/20-world.js asks before it lets one of them graze: true if it has had its turn. Those of js/29-herds.js (a.coat) have their own way of standing and walking. */
  function st(a, v) { if (a.coat) a.pose = v === 'walk' ? (a.mood === 'charge' || a.mood === 'flee' ? 'run' : 'walk') : 'stand'; else { a.st = v; if (v === 'stand') a.run = 0; } }
  function put(a, mood) { a.mood = mood; a.n = 0; st(a, 'stand'); a.way = undefined; }
  function calm(a) { var w; a.mood = a.foe = a.goal = a.way = a.n = a.bites = a.got = a.judged = a.held = a.met = a.bluff = a.stops = a.scared = a.w = undefined; if (a.coat) { w = here().wild; if (w && w.mad === a.id) delete w.mad; a.go = null; return; } a.calm = G.S.tick + DAY * G.range(1, 3); G._.beasts.rest(a, 40); }
  function away(a, hurt) { var p = person(a.got); if (p && p.scare && p.scare.t === a.met && a.judged !== p.id) verdict(a, p); if (a.mood === 'dead') return; if (fast()) { calm(a); return; } put(a, 'flee'); a.goal = undefined; a.held = undefined; a.scared = hurt ? 1 : undefined; if (!a.coat) G._.beasts.bolt(a); a.by = a.foe; a.foe = undefined; }
  function look(a, x) { var d = G.dx(a.x, x); if (Math.abs(d) > 0.1) a.face = d < 0 ? -1 : 1; }
  /* Straight at it if there is ground to run on, and otherwise along a way that is looked for now and then. Answers false if there is none. */
  function toward(a, x, y, v) {
    var dx = G.dx(a.x, x), dy = y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, i, nx, ny, free = d < 9; for (i = 1; free && i < d; i++) if (!G.canStand(Math.floor(G.wrapX(a.x + dx / d * i)), Math.floor(a.y + dy / d * i))) free = false;
    if (free) a.way = undefined; else {
      if (!a.way || !a.way.length || (a.n % 50 === 1 && G.dist(a.way[a.way.length - 2], a.way[a.way.length - 1], x, y) > 4)) { a.way = G.path(Math.floor(a.x), Math.floor(a.y), { x: Math.floor(x), y: Math.floor(y), w: 1, h: 1, near: 1 }) || undefined; if (!a.way || !a.way.length) { a.way = undefined; return false; } if (a.way.length > 160) a.way.length = 160; }
      nx = a.way[0] + 0.5; ny = a.way[1] + 0.5; dx = G.dx(a.x, nx); dy = ny - a.y; d = Math.sqrt(dx * dx + dy * dy) || 0.001; if (d <= v) { a.x = nx; a.y = ny; a.way.splice(0, 2); st(a, 'walk'); return true; }
    }
    v = Math.min(v, d); a.x = G.wrapX(a.x + dx / d * v); a.y += dy / d * v; st(a, 'walk'); if (Math.abs(dx) > 0.15) a.face = dx < 0 ? -1 : 1; return true;
  }
  /* One of a herd, off and away from whoever it was. */
  function runs(a) { var p = person(a.by), t = p ? Math.atan2(a.y - p.y, G.dx(p.x, a.x)) : a.id % 6, i, x, y, v = K[a.k].run * 0.8; for (i = 0; i < 5; i++) { x = G.wrapX(a.x + Math.cos(t + (i + 1 >> 1) * (i % 2 ? 0.8 : -0.8)) * v); y = a.y + Math.sin(t + (i + 1 >> 1) * (i % 2 ? 0.8 : -0.8)) * v; if (G.canStand(Math.floor(x), Math.floor(y))) { look(a, x); a.x = x; a.y = y; st(a, 'walk'); return; } } st(a, 'stand'); }
  function reachable(p) { return !!p && p.died === undefined && p.town === here().id && !p.at && !p.in && !p.boat && !p.shore; }
  /* Near the houses by day, near a fire at night, or behind a wall: nothing comes there. One that only wants to look comes a little closer. */
  function house(p, a) { var c = G.S.map.camp, d = G.dist(p.x, p.y, c.x, c.y), dark = night(); return a && a.bluff && a.k !== 'snake' ? !dark && d < 7 : (!dark && d < 12) || (dark && (fireNear(p.x, p.y, 8) || (d < 15 && walls()))); }
  function walls() { return G.built('palisade').length > 2 || !!(G.wallOf && G.wallOf(here()) > 2); }

  G._.wildStep = function (a) {
    var now = G.S.tick, p, s;
    if (a.mood) { act(a); return true; }
    if (a.goal) { stalk(a); return true; }
    if (a.next !== undefined && now >= a.next) { s = a.bluff; a.next = undefined; if (!begin(a) && !fast() && now % DAY < DAY - 90) { a.next = now + 45; a.bluff = s; } return !!(a.mood || a.goal); }          // nobody is out there: later, perhaps
    if ((G.beat() + a.id) % 9 || now < a.calm || K[a.k].mild || fast() || (a.k === 'boar' && (G.date().season !== 0 || !G.chance(0.05)))) return false;
    p = G._.beasts.near(a, a.k === 'snake' ? 1.6 : a.k === 'boar' ? 2.8 : 5); if (!p || !reachable(p) || house(p) || G.age(p) < 3 || (p.act && p.act.type === 'wild')) return false;          // somebody walks right into it
    s = book(here()); a.bluff = young() || !often(0.55) ? 1 : undefined; if (a.bluff && now - (s.seen === undefined ? -DAY : s.seen) < DAY * 0.8) { a.bluff = undefined; a.calm = now + DAY * 0.1; return false; } s.seen = now; a.met = now; watch(a, p); return true;          // not every day
  };
  /* js/29-herds.js, for the one that has lowered its head. */
  G._.wildBeast = function (a) { if (a.town) { calm(a); return; } if (a.mood) act(a); else if (a.goal) stalk(a); else calm(a); };
  /* Looking for somebody. bluff: it only wants to be seen. */
  function begin(a) {
    var p = prey(a), t = here(), s; if (!p) { a.bluff = undefined; return false; } a.met = G.S.tick; if (young()) a.bluff = 1;
    if (fast()) { if (!a.bluff) moment(a, p); else calm(a); return true; } if (a.bluff) book(t).seen = a.met;
    if (a.k === 'snake') { s = G.acts.spot(p.x, p.y, 2); if (!s || G.dist(s.x + 0.5, s.y + 0.5, p.x, p.y) < 0.9) { a.bluff = undefined; return false; } a.x = a.px = s.x + 0.5; a.y = a.py = s.y + 0.5; watch(a, p); return true; }          // it has been lying there all along
    a.goal = p.id; a.n = 0; mates(a).forEach(function (b) { if (!b.mood && dist(a, b) < 24) { b.goal = p.id; b.n = 0; b.met = a.met; b.bluff = a.bluff; } }); return true;
  }
  function mates(a) { return a.pack ? G.S.animals.filter(function (b) { return b !== a && b.pack === a.pack && b.mood !== 'dead'; }) : NONE; }
  /* Somebody far from the houses, or outside at night with no fire: alone rather than together, a child rather than somebody with a spear. */
  function prey(a) {
    var l = G.folk(), best = null, top = -1e9, i, p, g, s, d, c = G.S.map.camp, far = a.k === 'snake' ? 99 : K[a.k].mild || a.k === 'boar' ? 16 : 52, t = here(); for (i = 0; i < l.length; i++) {
      p = l[i]; g = G.age(p); if (!reachable(p) || g < 3 || p.guest || p.leaving || (p.act && (/^(fight|war|woe|hide|wild|think)$/.test(p.act.type) || p.act.dig))) continue; d = dist(a, p); if (d > far || house(p, a)) continue; if (a.k === 'snake' && (night() || G.dist(p.x, p.y, c.x, c.y) < 9)) continue; if (g < 13 && wary(t) > 0.8 && !G.chance(0.3)) continue;          // the little ones have been told
      s = G.rnd() * 16 - d * 0.35; if (a.k !== 'snake') s += (folkNear(p, 7).length ? -7 : 5) + (ready(p) ? -4 : 3) + (g < 13 ? 2 : 0) + (flame(p) ? -6 : 0); if (s > top) { top = s; best = p; }
    }
    return best;
  }
  function stalk(a) {
    var p = person(a.goal), k = K[a.k], d; if (!reachable(p) || ++a.n > 1100 || house(p, a)) { calm(a); return; } d = dist(a, p); if (d < (a.k === 'cougar' ? 4.6 : 6.4)) { if (mates(a).some(function (b) { return b.mood === 'watch' || b.mood === 'charge'; })) { a.foe = p.id; a.goal = undefined; put(a, 'watch'); } else watch(a, p); return; }
    if (!toward(a, p.x, p.y, k.prowl * (d > 14 ? 1.5 : 1))) calm(a);
  }
  /* It stands there, and now everybody knows. */
  function watch(a, p) {
    var t = here(), w = book(t), k = K[a.k]; a.goal = undefined; put(a, 'watch'); a.foe = p.id; if (a.coat) w.mad = a.id; if (a.met === undefined) a.met = G.S.tick; look(a, p.x); w.last[a.k] = G.S.tick; G.emit('wild', { what: 'growl', a: a, p: p, town: t, x: a.x, y: a.y, k: a.k });
    mates(a).forEach(function (b) { if (b.goal === p.id && dist(b, p) < 9) { b.goal = undefined; put(b, 'watch'); b.foe = p.id; look(b, p.x); } }); if (!k.mild) { w.n.met++; if (a.k !== 'boar') tellOnce(t, w, 'first_' + a.k, 99, slots(t, p, a), [p.id]); } react(a, p); if (!k.mild && w.idea === undefined) think(t, p);
  }
  /* How likely is it that it comes? Nobody attacks a crowd with a torch and a dog. */
  function nerve(a, p) {
    var k = K[a.k], n = folkNear(p, 8).length, v; v = k.charge * (n > 3 ? 0.2 : n > 1 ? 0.36 : n ? 0.6 : 1.1) * (a.k !== 'snake' && (flame(p) || fireNear(p.x, p.y, 7)) ? 0.25 : 1) * (a.k !== 'snake' && dogNear(p, 9) ? 0.5 : 1) * (G.age(p) < 13 ? 1.2 : 1) * (p.act && p.act.runs ? (k.mild ? 0.6 : 1.45) : p.act && p.act.backs ? 0.7 : 1) * (night() ? 1.2 : 1);
    if (a.angry) v *= 1.7; if (a.hurt > 0.15) v *= a.k === 'bear' || a.k === 'boar' || a.k === 'cow' ? 1.3 : 0.5; if (a.k === 'wolf') v *= 0.7 + 0.15 * mates(a).length + hungry() * 0.5; return Math.min(0.96, v);
  }
  function hungry() { return G.date().season === 3 ? clamp(climate(here()).w * 1.4, 0, 1) : 0; }

  function act(a) {
    var k = K[a.k], p = person(a.foe), d, l, m = a.mood; a.n++; if (a.held > 0) { a.held--; if (m === 'charge' || m === 'bite') { st(a, 'stand'); return; } }
    if (m === 'dead') { st(a, 'stand'); if (G.S.tick - a.met > DAY * 0.8) gone(a); return; }
    if (m === 'flee') {
      if (a.n > 130) { l = a.scared; calm(a); a.by = undefined; if (l && !a.coat) a.calm += DAY; return; } if (a.coat) { if (a.n < 60) runs(a); else st(a, 'stand'); return; } if (a.st === 'stand') { if (a.n % 6 === 0) G._.beasts.bolt(a); } else G._.beasts.stride(a); return;
    }
    if (!reachable(p)) { away(a); return; } d = dist(a, p); look(a, p.x);
    if (m === 'watch') {
      st(a, 'stand'); if (d > 13) { away(a); return; } if (a.n % 46 === 20) G.emit('wild', { what: 'growl', a: a, p: p, town: here(), x: a.x, y: a.y, k: a.k }); if (a.n < k.warn && !(p.act && p.act.runs && a.n > 14 && d > 7.5)) return; if (house(p, a)) { away(a); return; }
      if (!a.bluff && d < 12 && G.chance(nerve(a, p))) { put(a, 'charge'); mates(a).forEach(function (b) { if (b.mood === 'watch' && b.foe === p.id && G.chance(0.75)) put(b, 'charge'); }); G.emit('wild', { what: 'charge', a: a, p: p, town: here(), x: a.x, y: a.y, k: a.k }); react(a, p); return; }
      left(a, p); mates(a).forEach(function (b) { if (b.mood === 'watch' && b.foe === p.id) away(b); }); away(a); return;
    }
    if (m === 'charge') {
      if (a.k === 'snake') { if (d < 2.6) put(a, 'bite'); else away(a); return; }
      if (d < 1.25) { put(a, 'bite'); a.n = 9; return; } if (a.n > 260 || (house(p) && !night()) || !toward(a, p.x, p.y, k.run)) { away(a); return; } if (a.k === 'bear' && !a.stops && d < 3) { a.stops = 1; if (G.chance(0.3)) { put(a, 'watch'); a.n = k.warn - 24; } } return;          // a bear often stops short
    }
    /* bite */
    st(a, 'stand'); if (d > 1.5 && !(a.k === 'snake' && d < 2.7)) { if (a.k === 'snake' || !toward(a, p.x, p.y, k.run)) away(a); return; } if (a.n % 17 !== 0 && !(a.k === 'snake' && a.n === 2)) return;
    if (p.pose === 'sleep' || !(p.act && p.act.type === 'wild')) react(a, p); bite(a, p); if (a.bites < k.bites && p.health >= 24) return;
    if (a.got === p.id) { verdict(a, p); mates(a).forEach(function (b) { if (b.foe === p.id && (p.health < 24 || p.died !== undefined)) { b.judged = p.id; away(b); } }); } away(a);
  }
  /* Nothing has happened, and nobody will forget it. */
  function left(a, p) {
    var t = here(), n = folkNear(p, 8), m = K[a.k].mild; feel(p, a.k === 'snake' ? 'hiss' : m ? 'stamped' : n.length ? 'stood' : 'backed', slots(t, p, a, { q: n.length ? n[0].name : null })); G.emit('wild', { what: 'left', a: a, p: p, town: t, x: a.x, y: a.y, k: a.k }); if (m) return;
    p.need.joy = Math.max(6, p.need.joy - 4); fear(t, a.k, a.k === 'snake' ? 0.05 : fast() ? 0.22 : 0.1); G.bother(p, 'safe', 12); think(t, p);
  }

  /* ================================================================ and what people do about it */
  function doing(label, steps, more) { return Object.assign({ type: 'wild', label: label, steps: steps, i: 0, n: 0, busy: true }, more); }
  function word(key, a, o) { var c = called(a.k); return line('do_' + key, Object.assign({ the: c[1], a: c[0] }, o)); }
  function give(p, a) { if (p.pose === 'sleep') p.pose = 'stand'; G.release(p); p.act = a; }
  function react(a, p) {
    var l = [p].concat(folkNear(p, a.mood === 'watch' ? 8 : 13)), i, q, m, c, n = l.length, mild = K[a.k].mild; for (i = 0; i < l.length && i < 6; i++) {
      q = l[i]; if (!reachable(q) || (q !== p && (mild || q.sick || (q.act && q.act.busy && q.act.type !== 'wild')))) continue; m = arms(q); c = G.age(q) < 13;
      if (q.act && q.act.type === 'wild' && /^(shoot|stab)$/.test((q.act.steps[q.act.i] || NONE)[0])) continue;
      if (!c && !(mild && a.mood === 'watch') && (m.far || (m.near && W[m.near].power >= 0.3 && a.k !== 'snake'))) { give(q, doing(word('fight', a, { x: thing(m.far || m.near) }), [[m.far ? 'shoot' : 'stab', a.id, m.far || m.near], ['wild', 'after', a.id]], { foe: a.id, stands: 1 })); if (q === p || G.chance(0.4)) say(q, 'shout'); }
      else if (c || (n === 1 && a.mood === 'watch' && G.chance(0.25 + 0.3 * (1 - q.trait.careful)) && a.k !== 'snake')) give(q, home(q, a));
      else if (n > 1 && !mild && a.k !== 'snake') { give(q, doing(word(flame(q) ? 'torch' : 'stand', a), a.mood === 'watch' ? [['wild', 'stand', a.id], ['wild', 'after', a.id]] : [['stab', a.id, flame(q) ? 'torch' : 'stick'], ['wild', 'after', a.id]], { foe: a.id, stands: 1 })); if (G.chance(0.6)) say(q, 'shout'); }
      else if (a.mood === 'watch') give(q, doing(word(a.k === 'snake' ? 'snake' : 'back', a), [['wild', 'back', a.id]], { foe: a.id, backs: 1 })); else if (q === p) give(q, mild ? home(q, a) : doing(word('hold', a), [['stab', a.id, flame(q) ? 'torch' : 'fist']], { foe: a.id, stands: 1 }));
    }
  }
  /* To a house, or at least to where the others are. */
  function home(p, a) { var b = p.home && G.byId(G.S.builds, p.home), c = G.S.map.camp; if (!b) b = G.houses().filter(function (h) { var it = h.k !== 'site' && G.item(h.k); return it && it.beds; })[0]; return doing(word('run', a), b ? [['go', b.x, b.y, b.w, b.h, 1], ['do', 'enter', b.id], ['wild', 'inside', a.id], ['do', 'leave']] : [['go', c.x, c.y, 1, 1, 3], ['wild', 'inside', a.id]], { foe: a.id, runs: 1 }); }
  function face(p, x, y) { var dx = G.dx(p.x, x), dy = y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }
  function over(a) { return !a || !a.mood || a.mood === 'dead' || a.mood === 'flee'; }

  /* js/40-mind.js, the steps shoot, stab and wild. go(x, y): walks there. 0 goes on, 1 done, -1 gives up. */
  G._.wildAct = function (p, act, s, go) { var a = animal(s[0] === 'wild' ? s[2] : s[1]); act.n++; return s[0] !== 'wild' ? fight(p, act, a, s, go) : MODE[s[1]] ? MODE[s[1]](p, act, a, s, go) : 1; };
  function fight(p, act, a, s, go) {
    var w = W[s[2]] || W.stick, d, m; if (!a || a.mood === 'dead') return 1; d = dist(p, a); p.tool = w.id === 'fist' ? null : w.id; if (act.n > 1500 || p.health < 20) return 1;
    if (over(a)) { if (!act.hunt || act.n > 700 || d > 26) return 1; if (d > w.reach * 0.85) { m = go(a.x, a.y); p.tool = w.id; return m < 0 ? 1 : 0; } if (!a.mood && !act.sprung) { act.sprung = 1; spring(a, p); } }          // after it, as long as there is a chance
    if (s[0] === 'shoot' && (d < 1.8 || !ammo(p, w.id))) { act.steps[act.i] = ['stab', a.id, arms(p).near || (w.id !== 'bolas' ? 'stick' : 'fist')]; act.n = act.hunt ? 2 : 0; return 0; }
    if (d > w.reach) { if (a.mood === 'bite' || (a.mood === 'charge' && d < 6) || act.hunt) { m = go(a.x, a.y); p.tool = w.id; return m < 0 ? 1 : 0; } p.pose = 'stand'; face(p, a.x, a.y); return 0; }
    face(p, a.x, a.y); if (s[0] === 'stab' && a.mood === 'watch' && !act.hunt) { p.pose = act.n % 40 < 14 ? 'talk' : 'stand'; return 0; }          // nobody runs at a bear that is only standing there
    p.pose = 'work'; if (act.n % w.wait === w.wait - 1) strike(p, a, w.id, d); return p.act === act ? 0 : 1;
  }
  var MODE = {
    /* slowly, with the eyes on it, toward home */
    back: function (p, act, a) {
      var c = G.S.map.camp, t, h, d, nx, ny, i, v = a && a.k === 'snake' ? 0.1 : 0.05; if (over(a) || act.n > 420) return 1; face(p, a.x, a.y); d = dist(p, a); if (d > 12 || (a.k === 'snake' && d > 3.4)) return 1; p.pose = 'walk'; p.tool = null;
      t = Math.atan2(p.y - a.y, G.dx(a.x, p.x)); h = Math.atan2(c.y - p.y, G.dx(p.x, c.x)); if (Math.cos(h - t) > -0.2) t += Math.sin(h - t) * 0.5; for (i = 0; i < 5; i++) { nx = G.wrapX(p.x + Math.cos(t + (i + 1 >> 1) * (i % 2 ? 0.7 : -0.7)) * v); ny = p.y + Math.sin(t + (i + 1 >> 1) * (i % 2 ? 0.7 : -0.7)) * v; if (G.canStand(Math.floor(nx), Math.floor(ny))) { p.x = nx; p.y = ny; break; } } if (i === 5) p.pose = 'stand'; return 0;
    },
    stand: function (p, act, a) { if (over(a) || act.n > 600) return 1; face(p, a.x, a.y); p.pose = (act.n + p.id * 7) % 36 < 20 ? 'talk' : 'dance'; p.tool = flame(p) ? 'torch' : null; return 0; },
    inside: function (p, act, a) { p.pose = 'sit'; return (over(a) && act.n > 40) || act.n > 300 ? 1 : 0; },
    /* a deep breath, and then what there is to bring home */
    after: function (p, act, a) {
      var q; if (act.n === 1) { gather(p); p.pose = 'stand'; p.tool = null; } if (!a || a.mood !== 'dead') return act.n > 14 ? 1 : 0; q = a.by !== p.id && person(a.by); if (q && q.act && q.act.foe === a.id) return act.n > 20 ? 1 : 0;
      a.by = p.id; act.label = word('skin', a); act.steps.splice(act.i + 1, 0, ['go', Math.floor(a.x), Math.floor(a.y), 1, 1, 1], ['craft', 26, 'rock_knife'], ['wild', 'skin', a.id], G.acts.toPile(), ['do', 'drop']); return 1;
    },
    skin: function (p, act, a) { if (!a || a.mood !== 'dead') return p.carry ? 1 : -1; skin(a, p); return 1; },
    /* at the stores, before they set out */
    arm: function (p) { var i, id, m = arms(p); for (i = 0; i < TAKEN.length; i++) { id = TAKEN[i]; if (m.far === id || m.near === id || (G.takeGear && G.takeGear(p, id))) break; } if (W[id] && W[id].n) load(p, id); if (!fast() && G.chance(0.5)) say(p, 'set_out', 50); return ready(p) ? 1 : -1; },
    track: function (p, act, a, s, go) {
      var r, m; if (!a || a.mood === 'dead') return 1; if (act.n > 1100) return -1; act.hunt = 1; act.foe = a.id; r = go(a.x, a.y); m = arms(p); if (m.far || m.near) p.tool = m.far || m.near; if (r < 0) return -1; if (dist(p, a) > (m.far ? W[m.far].reach * 0.8 : 4.5)) return 0;
      act.steps.splice(act.i + 1, 0, [m.far ? 'shoot' : 'stab', a.id, m.far || m.near || 'stick']); return 1;
    },
    /* beside somebody who would rather not go alone */
    along: function (p, act, a, s, go) {
      var q = person(s[2]), c = G.S.map.camp, m = arms(p); if (!q || q.at || q.town !== p.town || q.in || !q.act || q.act.type === 'wild' || act.n > 3600 || p.need.food < 20 || p.need.water < 20 || (act.n > 120 && !FAR[q.act.type] && dist(q, c) < 14)) return 1;
      if (dist(p, q) > 2.4) { if (go(q.x, q.y) < 0) return 1; } else { p.pose = 'stand'; face(p, q.x + G.dx(c.x, q.x), q.y + (q.y - c.y)); } p.tool = m.far || m.near || null; return 0;
    },
    splash: function (p, act) { p.pose = 'dance'; if (act.n % 10 === 0) G.fx('splash', p.x, p.y); return act.n > 46 ? 1 : 0; }
  };
  /* What has been thrown and lies in the grass. */
  function gather(p) { var s = p.shots, w = s && W[s.w]; if (!s || !s.out) return; s.n = Math.min(w.n, s.n + s.out); delete s.out; }
  /* A hunter has come too close, or has missed. Most of them run. */
  function spring(a, p) { var k = K[a.k]; a.met = G.S.tick; a.foe = p.id; if (a.k !== 'snake' && G.chance(k.charge * (a.k === 'bear' ? 1.3 : 0.9))) { put(a, 'watch'); a.n = Math.max(0, k.warn - 16); } else away(a); }
  function turn(a, p) { a.met = G.S.tick; if (fast()) { moment(a, p, null, true); return false; } a.angry = 1; watch(a, p); a.n = Math.max(0, K[a.k].warn - 18); a.angry = undefined; return true; }
  G._.wildTurns = function (a, p) { var k = K[a.k]; return !!(k && k.turn) && !a.mood && !young() && G.chance(k.turn * (a.k === 'deer' && G.date().season === 2 ? 4 : 1)) && turn(a, p); };
  /* js/20-world.js: it wanted to run, and there was nowhere to run to. */
  G._.wildCorner = function (a, p) { var k = K[a.k]; return !!(k && k.turn) && !fast() && !a.mood && !young() && dist(a, p) < 2.6 && !(p.act && p.act.type === 'wild') && reachable(p) && G.chance(0.03 + k.turn * 0.25) && turn(a, p); };

  /* ================================================================ while years fly by
     The same warning, the same nerve, the same throws and the same teeth, one after the other in one moment. them: who goes out after it together. sure: it has made up its mind. */
  function moment(a, p, them, sure) {
    var k = K[a.k], t = here(), w = book(t), pack = [a].concat(mates(a).filter(function (b) { return dist(a, b) < 30; })).slice(0, 4), l = them || [p].concat(folkNear(p, 8).slice(0, 4)), i, j, r, m, q, n, b; a.met = G.S.tick; if (!k.mild) { w.n.met++; w.last[a.k] = G.S.tick; if (a.k !== 'boar') tellOnce(t, w, 'first_' + a.k, 99, slots(t, p, a), [p.id]); }
    function alive(x) { return x.met !== undefined && x.mood !== undefined && x.mood !== 'dead'; } function one() { for (var z = 0; z < pack.length; z++) if (alive(pack[z])) return pack[z]; return null; } function able1(x) { return x.died === undefined && x.health >= 20 && G.age(x) >= 13 && G.S.people.indexOf(x) >= 0; }
    function volley(steps, d) { l.forEach(function (x) { var m, g, c; if (!able1(x)) return; m = arms(x); if (!m.far || W[m.far].reach < d) return; for (c = Math.floor(steps / W[m.far].wait + G.rnd()); c > 0 && ammo(x, m.far); c--) { if (!(g = one())) return; strike(x, g, m.far, d); } }); }
    pack.forEach(function (x) { x.met = a.met; x.foe = p.id; x.mood = 'watch'; x.bites = x.judged = x.got = undefined; }); if (!k.mild || sure) volley(k.warn * 0.6, 6);
    if (one() && !sure && !(them && G.chance(0.6)) && !G.chance(nerve(a, p))) { left(a, p); pack.forEach(function (x) { if (alive(x)) calm(x); }); l.forEach(gather); return; }
    pack.forEach(function (x) { if (alive(x)) x.mood = 'charge'; }); volley(6 / k.run, 4); pack.forEach(function (x) { if (alive(x)) x.mood = 'bite'; }); b = null;
    for (r = 0; r < k.bites * 2 && one() && !b; r++) {
      for (i = 0; i < l.length; i++) { q = l[i]; if (!able1(q) || (q.sick && q !== p)) continue; m = arms(q); n = m.near || (flame(q) ? 'torch' : i ? 'stick' : 'fist'); for (j = Math.floor(17 / W[n].wait + G.rnd()); j > 0 && one(); j--) strike(q, one(), n, 1); }
      for (i = 0; i < pack.length && !b; i++) { if (!alive(pack[i]) || (pack[i].bites || 0) >= k.bites || p.scare && p.scare.t === a.met && !pack.some(function (x) { return !x.judged; })) continue; bite(pack[i], p); if (p.health < 24) b = pack[i]; }
    }
    if (p.scare && p.scare.t === a.met && G.S.people.indexOf(p) >= 0 && !pack.some(function (x) { return x.judged === p.id; }) && !p.scare.done) { p.scare.done = 1; verdict(b || { k: a.k }, p); } else if (!p.scare || p.scare.t !== a.met) { if (one() || !w.kill || w.kill.t !== a.met) left(a, p); } pack.forEach(function (x) { if (alive(x)) calm(x); }); l.forEach(gather);
  }

  /* ================================================================ day after day, for the town whose turn it is: js/20-world.js, G.growAnimals */
  G._.wildDaily = function (t) {
    var w, c, S = G.S, f = fast(), sh = G.share(), season = G.date().season, pop, pf, i, a, l, k, p, old, fresh; if (!t || !t.animals || !t.camp) return; old = !t.wild; fresh = old && S.tick - (t.founded || 0) < DAY * 3; w = book(t); c = climate(t); pop = G.ownFolk().length; w.w = r2(w.w * Math.pow(0.8, sh)); if (w.habit && G.chance(0.5 * sh)) w.habit = r2(Math.max(0, w.habit - 0.015)); w.spots = w.spots.filter(function (s) { return s[2] > G.cal(); });
    for (i = S.animals.length - 1; i >= 0; i--) { a = S.animals[i]; if (!K[a.k]) continue; if (a.mood === 'dead' && S.tick - (a.met || 0) > DAY * 0.5) { gone(a); continue; } if (a.hurt) { a.hurt = r2(a.hurt - 0.3 * Math.max(0.3, sh)); if (!(a.hurt > 0)) delete a.hurt; } }
    if (w.mad && (!(a = G.beast(w.mad)) || a.land !== t.id || S.tick - (a.met || 0) > DAY * 0.5)) { if (a) { if (a.mood === 'dead') gone(a); else calm(a); } delete w.mad; }
    HUNTERS.forEach(function (k) {
      var q = K[k], n = count(t, k), m; if (!suits(k, c)) return;
      if (fresh) { for (m = k === 'wolf' ? 1 : Math.max(1, q.most - (G.chance(0.5) ? 1 : 0)); m > 0; m--) come(k); return; }          // a land that nobody has lived on is theirs
      if (!n) { if (w.come[k] === undefined) w.come[k] = Math.round(G.inYears(old ? G.range(0.3, 4) : G.range(q.come[0], q.come[1]))); else if (G.cal() >= w.come[k]) { delete w.come[k]; if (come(k) && k !== 'snake') tellOnce(t, w, 'came_' + k, 4, slots(t, null, { k: k })); } }
      else if (n > 1 && n < q.most && season === 0 && G.rare(q.young / 2)) { a = S.animals.filter(function (x) { return x.k === k && !x.mood; })[0]; m = a && G._.beasts.come(k, a); if (m && a.pack) m.pack = a.pack; }
    });
    dawn(t, w); if (pop < 1) return; pf = clamp(pop / 18, 0.3, 1.5); l = {};
    for (i = 0; i < S.animals.length; i++) {
      a = S.animals[i]; k = K[a.k]; if (!k || !k.rate || a.mood || a.goal) continue; if (a.pack) { if (l[a.pack]) continue; l[a.pack] = 1; } a.next = a.bluff = undefined;
      p = k.rate * pf * (a.k === 'bear' ? (season === 3 && c.w > 0.3 ? 0.05 : season === 2 ? 1.3 : 1) : a.k === 'snake' ? (c.hot ? 1 : [0.9, 1.5, 0.6, 0][season]) : a.k === 'wolf' ? 0.7 + 1.5 * hungry() : a.k === 'deer' ? (season === 2 ? 8 : 1) : season === 0 ? 3 : 1);
      if (!young() && often(p)) a.next = when(a.k); else if (!f && !k.mild && k.most && S.tick > DAY && G.chance(a.k === 'snake' ? 0.025 : 0.05) && (season !== 3 || (a.k !== 'bear' && a.k !== 'snake'))) { a.next = when(a.k); a.bluff = 1; }
    }
    if (season < 3 && !young() && often(0.05 * pf)) w.bump = S.tick + G.int(70, C.DUSK - 60); else delete w.bump; if (w.kick && S.tick > w.kick.at + DAY) delete w.kick; grumpy(t, w, pf, season); goOut(t, w);
  };
  /* One of the bands out there has a calf or a foal with it, or a bull that does not like the look of somebody. */
  function grumpy(t, w, pf, season) {
    var l, b; delete w.kick; if (young() || !G._.beastsAt || !often(0.035 * pf * (season === 0 ? 1.7 : 1))) return; l = G._.beastsAt(t).filter(function (x) { return !x.town && x.st === 'wild' && K[x.k] && K[x.k].kick && !x.with && G.since(x.born) > 1; }); if (!l.length) return; b = G.pick(l); if (!G.chance(K[b.k].kick / 1.5)) return; w.kick = { b: b.id, at: G.S.tick + G.int(60, C.DUSK - 30) };
  }
  function when(k) { var b = G.S.tick - G.S.tick % DAY, n = G.rnd(); return Math.round(b + (k === 'snake' ? G.range(70, 290) : k === 'bear' ? G.range(60, 350) : K[k].mild || k === 'boar' ? G.range(60, 330) : n < 0.45 ? G.range(80, C.DUSK - 20) : G.range(C.DUSK - 10, DAY - 40))); }
  function come(k) { var a = G._.beasts.come(k), b, n; if (!a) return null; if (k === 'wolf') { a.pack = a.id; for (n = G.int(1, 3); n > 0; n--) { b = G._.beasts.come(k, a); if (b) b.pack = a.pack; } } return a; }
  /* The night after. Herbs, somebody with a medicine chest, and a bed make the difference. */
  function dawn(t, w) {
    G.folk().slice().forEach(function (p) {
      var s = p.scare, r, S = G.S; if (!s) return; if (!(s.risk > 0)) { if (S.tick - s.t > DAY * 30) p.scare = undefined; return; }
      r = s.risk; s.risk = 0; if ((S.stock.medicine_chest || 0) >= 1 || (S.stock.herb_remedy || 0) >= 1) { r *= 0.35; if (!S.stock.medicine_chest) G.addStock('herb_remedy', -1); p.helped = true; feel(p, 'herbs', slots(t, p, K[s.k] ? s : null)); } else if ((S.stock.herb || 0) >= 2) { r *= 0.6; G.addStock('herb', -2); p.helped = true; }
      if (G.chance(r) && mayLose(t)) lose(t, w, p, s.k, s);
    });
  }

  /* ================================================================ what they learn from it */
  /* Somebody who has been there, or has listened with their mouth open, thinks of something for the next time. The older thing first, and now and then the better one. */
  function think(t, p) {
    var w = book(t), l, q; if (!G.haveIdea || G.eraOf(t).id > 4 || (w.idea !== undefined && G.cal() < w.idea)) return; l = ['wooden_spear', 'stone_spear', 'bow'].concat(OURS).filter(function (id) { return G.INV[id] && !known(id) && G.feasible(G.INV[id]) && (G.INV[id].more || !G.timeFor || G.timeFor(G.INV[id]) > 0.3); });
    if (w.n.hurt + w.n.dead > 2 && !known('palisade') && G.feasible(G.INV.palisade)) l.push('palisade'); if (!l.length || G.S.projects.filter(function (x) { return x.first; }).length > 1 || G.S.projects.some(function (x) { return x.first && OURS.indexOf(x.what) >= 0; })) return; l.sort(function (a, b) { return G.INV[b].old - G.INV[a].old; }); q = p && able(p) ? p : G.folk().filter(able).sort(function (a, b) { return b.trait.curious - a.trait.curious; })[0]; if (!q) return;
    w.idea = Math.round(G.inYears(w.idea === undefined ? 0.06 : G.range(0.3, 0.9))); G.haveIdea(q, l[l.length > 1 && G.chance(0.3) ? 1 : 0], 'safe', null);
  }
  function able(q) { return G.age(q) >= 12 && !q.idea && !q.guest && !q.at && !q.leaving && q.died === undefined && !q.dreamIdea && !(q.dream && q.dream.state !== 'dreamt'); }          // whoever has a dream to think about thinks about that
  /* js/40-mind.js: not there, for some weeks. */
  var shun = { S: null, t: 0, at: -1, n: -1, l: null };
  G._.wildShun = function (p, map) {
    var t = here(), w = t && t.wild, i, n, l, d; if (!w || !w.spots.length || p.trait.careful - p.trait.hardy * 0.3 < 0.25) return map; d = G.date().days; if (shun.S !== G.S || shun.t !== t.id || shun.at !== d || shun.n !== w.spots.length) {
      l = {}; for (i = 0; i < t.nodes.length; i++) { n = t.nodes[i]; if (w.spots.some(function (s) { return Math.abs(s[0] - n.x) < 7 && Math.abs(s[1] - n.y) < 6; })) l[n.id] = 1; } shun = { S: G.S, t: t.id, at: d, n: w.spots.length, l: l };
    } return Object.assign({}, shun.l, map);
  };
  /* A few of them, together, and not with empty hands. */
  function goOut(t, w) {
    var k = w.sore, S = G.S, l, a, n, rack = 0, f = fast(); if (w.hunt && (S.tick > w.hunt.until || !animal(w.hunt.a))) delete w.hunt; if (!k || w.hunt || !K[k] || !(w.w > 0.9 || w.want) || (w.next !== undefined && G.cal() < w.next && !w.want) || (!w.want && !often(0.45))) return;
    a = S.animals.filter(function (x) { return x.k === k && !x.mood && !x.goal; })[0]; if (!a) { w.sore = w.want = undefined; return; } TAKEN.forEach(function (id) { if (W[id].power >= 0.4) rack += Math.floor(S.stock[id] || 0); });
    l = G.ownFolk().filter(function (q) { var g = G.age(q); return g >= 17 && g < 60 && !q.sick && !q.preg && !q.leaving && !q.at && q.health > 60; }).sort(function (x, y) { return (y.skill.hunt || 0) + y.trait.hardy * 30 + (w.want === y.id ? 200 : 0) - (x.skill.hunt || 0) - x.trait.hardy * 30 - (w.want === x.id ? 200 : 0); }); n = Math.min(5, Math.ceil(l.length / 2), rack + l.filter(ready).length); if (n < (w.want ? 1 : 2)) return; l = l.slice(0, n); w.want = undefined; w.next = Math.round(G.inYears(0.35));
    w.hunt = { a: a.id, k: k, ids: l.map(function (q) { return q.id; }), until: S.tick + C.DUSK - 10 }; tellOnce(t, w, 'hunt_' + k, 1, slots(t, l[0], a, { q: G.list(l.slice(1).map(function (q) { return q.name; })) || null }), w.hunt.ids); G.emit('wild', { what: 'hunt', a: a, p: l[0], town: t, k: k });
    if (f) { l.forEach(function (q) { if (!ready(q)) { G.release(q); q.pose = 'stand'; MODE.arm(q); } }); l = l.filter(ready); if (l.length) moment(a, l[0], l); delete w.hunt; l.forEach(function (q) { if (q.died === undefined && q.gear && G._gear) G._gear.putAll(q); }); }
  }
  G._.wildUrge = function (p) {
    var t = here(), w = t && t.wild, h = w && w.hunt, a, d; if (!h || h.ids.indexOf(p.id) < 0 || G.S.tick > h.until || p.sick || p.carry) return null; a = animal(h.a); d = G.date().t; if (!a || a.mood === 'dead' || d < 40 || d > C.DUSK - 40 || (h.gone && h.gone.indexOf(p.id) >= 0)) return null;
    return { u: 110, act: function () { (h.gone = h.gone || []).push(p.id); return doing(word('hunt', a), [G.acts.toPile(), ['wild', 'arm', a.id], ['wild', 'track', a.id], ['wild', 'after', a.id]], { foe: a.id, stands: 1 }); } };
  };
  /* Whoever has to go far while everybody is still afraid asks somebody along. */
  function together(p, a) {
    var t = here(), v = wary(t), l, q, i; if (v < 0.7 || !a || !FAR[a.type] || a.mate || a.with || G.age(p) < 14 || p.guest || !G.chance(0.16 + Math.min(0.3, v * 0.1)) || goes(a) < 17) return a; l = G.folk(); for (i = 0; i < l.length; i++) if (l[i].act && l[i].act.along) v -= 1.2; if (v < 0.5) return a;
    for (i = 0; i < l.length; i++) { q = l[i]; if (q === p || G.age(q) < 15 || q.sick || q.carry || q.in || q.guest || q.preg || q.pose === 'sleep' || q.leaving || q.need.food < 45 || q.need.water < 45 || dist(p, q) > 12 || (q.act && (q.act.busy || !/^(idle|rest|stroll|game|look)$/.test(q.act.type)))) continue; give(q, { type: 'wild', label: line('do_along', { p: p.name }), steps: [['wild', 'along', p.id]], i: 0, n: 0, along: 1 }); G.bond(p, q, 1); return a; } return a;
  }

  /* ================================================================ bees */
  function hives(t) { return (G.beeHomes ? G.beeHomes(t) : NONE).filter(function (h) { return h.bees > 25; }); }
  /* They are out, and they follow somebody. Smoke, and they think of something else. Water helps everybody else. */
  function swarm(t, h, p, why) {
    var w = book(t), l = [p].concat(folkNear(p, 4.5)), c = 0, m = G.S.map.camp; if (!fast()) { h.angry = Math.round(G.soon(260)) + 1; h.after = p.id; w.hive = h.id; } G.emit('wild', { what: 'bees', p: p, town: t, x: p.x, y: p.y, k: 'bees', node: h });
    l.forEach(function (q, i) {
      var s, n, sore; if (flame(q)) { if (i === 0) feel(q, 'smoke', slots(t, q, null)); return; } if (i && !G.chance(0.7)) return; n = G.int(2, i ? 7 : 15); sore = G.hash(q.id, 7, 91) < 0.05; c++; q.stung = G.S.tick; q.health = Math.max(12, Math.round(q.health - n * (sore ? 3.4 : 0.9))); q.need.joy = Math.max(6, q.need.joy - 8); G.fx('puff', q.x, q.y - 0.7); G.bother(q, 'safe', 8);
      if (sore) { w.n.hurt++; q.sick = Math.max(q.sick || 0, G.S.tick + DAY); q.wound = G.S.tick; q.helped = false; q.scare = { t: G.S.tick, k: 'bees', risk: r2(0.2 * mercy()) }; } feel(q, why === 'rob' ? 'robbed' : 'bees', slots(t, q, null, { n: n })); G.emit('wild', { what: sore ? 'hurt' : 'stung', p: q, town: t, x: q.x, y: q.y, k: 'bees', ready: false });
      if (fast()) return; say(q, 'bees_say', 40); s = G.waterNear(q.x, q.y); give(q, doing(line('do_bees', EMPTY), s && G.dist(q.x, q.y, s.x, s.y) < 30 ? [G.acts.goSpot(s), ['wild', 'splash', h.id]] : [['go', m.x, m.y, 1, 1, 3], ['wild', 'inside', h.id]], { runs: 1 }));
    }); fear(t, 'bees', 0.15); return c;
  }
  /* js/20-world.js, before the animals have their turn: nearly always nothing. */
  G._.wildTick = function () {
    var t = here(), w = t && t.wild, h, l, p, i, b = null, q = null, d, top = 9, now = G.S.tick; if (!w || (w.bump === undefined && !w.hive && !w.kick)) return;
    if (w.hive) { h = G.byId(t.nodes, w.hive) || G.byId(G.S.builds, w.hive); if (!h || !(h.angry > now)) { if (h) { delete h.angry; delete h.after; } delete w.hive; } }
    if (w.kick && now >= w.kick.at) {
      b = G.beast(w.kick.b); i = w.kick.at; if (!b || b.town || b.land !== t.id || b.with || w.mad || now > i + 200) delete w.kick; else if ((now - i) % 9 === 0) { if (b.px === undefined) b.px = b.x; q = prey(b); if (q) { delete w.kick; b.met = now; if (fast()) moment(b, q); else { b.goal = q.id; b.n = 0; w.mad = b.id; } } } b = q = null;
    }
    if (w.bump === undefined || now < w.bump) return; delete w.bump; if (w.hive) return; h = hives(t); l = G.folk(); for (i = 0; i < l.length; i++) { p = l[i]; if (!reachable(p) || G.age(p) < 5 || p.sick || (p.act && /^(fight|war|woe|hide|wild)$/.test(p.act.type))) continue; h.forEach(function (x) { d = G.dist(x.x + 0.5, x.y + 0.5, p.x, p.y); if (d < top) { top = d; b = x; q = p; } }); }
    if (b) swarm(t, b, q, 'bump');
  };

  /* ================================================================ fitted into the rest, once everything is there */
  function fitIn() {
    var choose = G.choose, bees = G.beesDo, needs = G.warNeeds, plan = G.warPlan, ends = G.woeEnds; if (!choose) return;
    G.choose = function (p) { var a = choose(p); return wary(here()) > 0.7 ? together(p, a) : a; };
    if (bees) G.beesDo = function (p, a, s) { var r = bees(p, a, s), t, h; if (s[2] !== 'stung') return r; t = here(); h = hives(t).sort(function (x, y) { return G.dist(x.x, x.y, p.x, p.y) - G.dist(y.x, y.y, p.x, p.y); })[0]; if (h) swarm(t, h, p, 'rob'); return r; };
    /* On the list of jobs: as many as a part of them could take along, of the best they can make. */
    G.warNeeds = function (t) { var o = needs ? needs(t) : {}, v = Math.max(wary(t), t.wild && t.wild.n.met ? 0.4 : 0), n, c = 0; if (v < 0.35 || G.eraOf(t).id > 5) return o; n = Math.max(1, Math.min(7, Math.ceil(G.ownFolk().filter(function (q) { return G.age(q) >= 14; }).length / 4 * Math.min(1, 0.25 + v)))); ['bow', 'spear_thrower', 'sling', 'stone_spear', 'bolas', 'wooden_spear', 'throwing_stick', 'club'].forEach(function (id) { if (c < 2 && known(id) && (!G.canCook || G.canCook(G.INV[id]))) { c++; if (!(o[id] >= n)) o[id] = n; } }); return o; };
    G.warPlan = function (t) { var r = plan ? plan(t) : null, w = t.wild; if (r || !w || !(w.w > 2.2) || !known('palisade') || G.built('palisade').length > 2 || G.ownFolk().length < 8) return r; return { k: 'palisade', why: line('fence', EMPTY) }; };
    G.woeEnds = function (why) { var k; for (k in WHY) if (WHY[k] === why && G._.WILDWORDS) return G._.WILDWORDS['end_' + k] || G._.WILDWORDS.end; return ends ? ends(why) : null; };
  }
  var late = false; G.on('loaded', function () { shun.S = null; if (!late) { late = true; fitIn(); } });

  /* For the card of an animal: js/90-ui.js. {name, text, now, gives}. */
  G._.wildWords = function (a) {
    var k = a && K[a.k], l, p, r = G._.WILDWORDS; if (!k || !r || a.town) return null; p = person(a.foe); l = a.mood && r['now_' + a.mood]; if (!l && a.pack && mates(a).length) l = r.now_pack; l = l || (HOSTILE[a.k] ? r['now_' + a.k] : NONE); return { name: G.cap(a.k === 'deer' ? 'deer' : k.name), text: (r['card_' + a.k] || NONE)[0] || '', now: l.length ? fill(l[a.id % l.length], { p: p ? p.name : 'somebody' }) : '', gives: { meat: k.meat, hide: k.hide, bone: k.bone }, danger: HOSTILE[a.k] ? 2 : a.k === 'boar' ? 1 : 0 };
  };
  G._.wild = { K: K, W: W, book: book, arms: arms, ready: ready, moment: moment, begin: begin, watch: watch, prey: prey, nerve: nerve, strike: strike, bite: bite, verdict: verdict, dawn: dawn, come: come, swarm: swarm, think: think, goOut: goOut, load: load, house: house, calm: calm, together: together, lose: lose, mayLose: mayLose, suits: suits, fear: fear, turn: turn, why: WHY, ours: OURS, hives: hives, line: line, slots: slots, hostile: HOSTILE };          // for js/44-hints.js, tests and tuning
})();
