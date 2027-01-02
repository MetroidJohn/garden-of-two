/* Garden of Two — the animals that live with people. design/HERDS.md is the contract.
   Every one of them is somebody: it has a mother and a father, a coat, a temper and often a name. People get to know the wild ones, bring some of them home, keep them through the winter and pair them, and what
   was an aurochs becomes, very slowly, a cow.

   S.beasts   [{id, k, sex, born, mom, dad, coat: [[a, b], [c, d], [e, f]], g: {size, calm, milk, wool, fast}, town, own, land, x, y, st, trust, name, last: {milk, shear, calf}, story, ...}]
              land   the town on whose land it stands, 0 while it is on the road: x and y are places on that land.          town   whose it is, 0 for the wild ones
              band   the band it belongs to, as long as it is wild          pen   the building it sleeps in          n   how many hens there are in a flock: hens are counted together
              can    0 to 1, how well it has learned to pull, to carry, or to put up with a rider          thin   0 to 1, how closely its parents were related          ate   0 to 1, how full it is
              with   the person who leads or rides it right now          young   {due: on the calendar, by: the father, of: what comes from him}          sick   until when, on the calendar
              not saved, only for whoever draws it: px, py (where it was a tick ago), face (-1, 1), pose ('stand', 'graze', 'walk', 'run', 'lie')
   S.herds    {rng, next, first: {kind: {t, by, byName, town}}, bands: [{id, k, land, x, y, lead}], out: [{trip, home, to, ids, who, v, ...}], past: {id: what is left of a mother or a father that is dead}, told}
   t.herd     {fodder: 0..1 how much grass is left around the pens, hay, seen: {kind: tick}, wish: what they breed for, tame: {k, id, band, by, n, st, ...} what somebody is trying right now, lean: a hungry winter}
   Chance comes from a stream of its own (S.herds.rng), so that a world in which nobody ever looks at a sheep is the same as before. All words are in js/46-talk-herds.js. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, T = G.T, NONE = [], EMPTY = {};
  var MOST = 45, ALL = 170, BANDS = 8, ROOM = 9, STALLS = 7, late = false;                  // in one town, in all of them, bands in the wild, in a pen, in a stable

  /* ================================================================ the kinds, in the order in which people came to live with them
     old: how many years ago, as in js/28-history.js. days: how long it carries its young. litter, grown and life in years. take: how many days it takes to win one, visits: and at least how often somebody has to sit there.
     first: how many come along the first time. hay: how much it eats in winter, a cow being 1. milk: beside a goat, lact: for how much of a year after a birth. when: the season for it, 0 spring */
  var K = G.HERDKINDS = {
    dog: { name: 'dog', many: 'dogs', wild: 'wolf', wilds: 'wolves', young: 'puppy', he: 'dog', she: 'dog', old: 17000, days: 63, litter: [2, 3], grown: 1, life: 12, take: 16, visits: 2, first: 1, hay: 0, band: 5, rate: 0.8 },
    goat: { name: 'goat', many: 'goats', wild: 'wild goat', wilds: 'wild goats', young: 'kid', he: 'billy goat', she: 'goat', old: 10500, days: 150, litter: [1, 2], grown: 1.1, life: 13, take: 7, visits: 1, first: 3, hay: 0.35, milk: 1, lact: 0.8, meat: 2, hide: 1, when: 2, herd: 'goat' },
    sheep: { name: 'sheep', many: 'sheep', wild: 'wild sheep', wilds: 'wild sheep', young: 'lamb', he: 'ram', she: 'ewe', old: 10400, days: 150, litter: [1, 2], grown: 1.2, life: 11, take: 9, visits: 1, first: 3, hay: 0.35, milk: 0.55, lact: 0.6, wool: 1, meat: 2, hide: 1, when: 2, band: 6 },
    pig: { name: 'pig', many: 'pigs', wild: 'wild boar', wilds: 'wild boars', young: 'piglet', he: 'boar', she: 'sow', old: 10300, days: 114, litter: [2, 4], grown: 0.9, life: 10, take: 12, visits: 1, first: 2, hay: 0.15, meat: 4, hide: 1, rate: 1.4, herd: 'boar' },
    cow: { name: 'cow', many: 'cattle', wild: 'aurochs', wilds: 'aurochs', young: 'calf', he: 'bull', she: 'cow', old: 10200, days: 282, litter: [1, 1], grown: 2, life: 16, take: 30, visits: 2, first: 2, hay: 1, milk: 2.2, lact: 0.85, meat: 7, hide: 3, when: 1, band: 4 },
    hen: { name: 'hen', many: 'hens', wild: 'jungle hen', wilds: 'jungle hens', young: 'chick', he: 'cock', she: 'hen', old: 8000, days: 21, litter: [3, 6], grown: 0.5, life: 6, take: 5, visits: 1, first: 1, hay: 0, flock: 1, band: 1 },
    donkey: { name: 'donkey', many: 'donkeys', wild: 'wild donkey', wilds: 'wild donkeys', young: 'foal', he: 'donkey', she: 'jenny', old: 6500, days: 365, litter: [1, 1], grown: 3, life: 27, take: 45, visits: 2, first: 1, hay: 0.6, when: 0, band: 4 },
    horse: { name: 'horse', many: 'horses', wild: 'wild horse', wilds: 'wild horses', young: 'foal', he: 'stallion', she: 'mare', old: 5600, days: 335, litter: [1, 1], grown: 3, life: 25, take: 90, visits: 3, first: 1, hay: 1, when: 0, band: 5 }
  }, KEYS = Object.keys(K), GENES = ['size', 'calm', 'milk', 'wool', 'fast'];
  /* What the wild ones are like: size, calm, milk, wool, fast. */
  var WILD = { dog: [0.7, 0.22, 0.2, 0.4, 0.6], goat: [0.42, 0.3, 0.35, 0.2, 0.4], sheep: [0.45, 0.3, 0.28, 0.2, 0.4], pig: [0.55, 0.2, 0.2, 0.1, 0.3], cow: [0.85, 0.15, 0.25, 0.1, 0.35], hen: [0.3, 0.3, 0.3, 0.1, 0.3], donkey: [0.4, 0.35, 0.3, 0.2, 0.35], horse: [0.42, 0.18, 0.3, 0.1, 0.6] };
  /* Coats: three pairs of genes, for the color, the pattern and the mane (or the second color). Of two different ones the lower number shows, so what is rare can sleep in a herd for generations: a white foal can have two
     brown parents. The words are those of js/67-beast-art.js. */
  var COAT = {
    dog: [['gray', 'tan', 'black', 'red', 'white'], ['wild', '', 'mask', 'blaze', 'patches'], ['white', 'smoke', 'brown', 'black']], goat: [['tan', 'brown', 'gray', 'black', 'white'], ['wild', '', 'blaze', 'belt', 'patches'], ['dark', 'black', 'white']],
    sheep: [['brown', 'gray', 'black', 'white'], ['wild', '', 'face', 'patches'], ['dark', 'black', 'white']], pig: [['dark', 'tan', 'black', 'red', 'pink'], ['wild', '', 'belt', 'speckle', 'patches'], ['dark', 'black', 'pink']],
    cow: [['dark', 'brown', 'red', 'black', 'white'], ['wild', '', 'face', 'belt', 'patches'], ['dark', 'black', 'red', 'white']], hen: [['copper', 'brown', 'buff', 'black', 'white'], ['wild', '', 'speckle', 'collar'], ['dark', 'black', 'white']],
    donkey: [['slate', 'brown', 'black', 'white'], ['wild', '', 'patches'], ['dark', 'black', 'white']], horse: [['tan', 'brown', 'black', 'chestnut', 'gray', 'white'], ['wild', '', 'blaze', 'dapple', 'patches'], ['dark', 'black', 'red', 'white']]
  };

  /* ================================================================ small things */
  function book() { var S = G.S; return S.herds || (S.herds = { rng: ((S.seed || 1) ^ 0x3c6ef372) | 0, next: 900001, first: {}, bands: [], out: [], past: {}, told: {} }); }
  function R() { var o = book(), a = o.rng = (o.rng + 0x6D2B79F5) | 0; a = Math.imul(a ^ (a >>> 15), 1 | a); a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a; return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }
  function fresh() { var o = book(), n = o.next; o.next += G.idStep; return n; }          // several copies of the world may be at work: js/50-together.js
  function chance(p) { return R() < p; }
  function range(a, b) { return a + R() * (b - a); }
  function int(a, b) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(l) { return l[Math.floor(R() * l.length)]; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function passed() { return G.today().passed; }                               // days of the calendar since yesterday: 1, or 45 when time flies
  function odds(p) { return chance(1 - Math.pow(1 - Math.min(0.999, Math.max(0, p)), passed() / YEAR)); }          // something that happens with chance p in a year: has it happened since yesterday?
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function known(id) { return !!G.S.known[id]; }
  function low(t) { return String((t && t.name) || 'the village').replace(/^The /, 'the '); }
  function best(l, f) { var b = null, s = -1e9; l.forEach(function (x) { var v = f(x); if (v > s) { s = v; b = x; } }); return b; }
  function inTown(t, fn) { var back = G.hereTown(), r; if (!t || t === back) return fn(); G.enterTown(t); r = fn(); if (back) G.enterTown(back); return r; }
  function up(p, k, n) { p.need[k] = clamp(p.need[k] + n, 6, 100); }
  function herd(t) { return t.herd || (t.herd = { fodder: 1, hay: 0, seen: {}, wish: null }); }
  function cold(t) { var c = G.climateOf ? G.climateOf(t) : { zone: 'mild', w: 0.5 }; return c.zone === 'equator' ? 0 : c.w === undefined ? 0.5 : c.w; }          // how hard the winters are
  function num(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function grownUp(b) { return !!K[b.k].flock || G.since(b.born) >= K[b.k].grown; }
  function age(b) { return Math.max(0, G.since(b.born)); }
  function pal(b) { return K[b.k]; }
  function head(b) { return b.n || 1; }

  /* ---- who is where. Looked up again only when somebody was born, has died or has moved ---- */
  var version = 0, X = { v: -1, S: null, n: -1, by: new Map(), at: {}, of: {}, busy: [] };
  function touch() { version++; } G.on('patched', touch);
  function index() {
    var S = G.S, l = (S && S.beasts) || NONE, i, b; if (X.v === version && X.S === S && X.n === l.length) return X;
    X = { v: version, S: S, n: l.length, by: new Map(), at: {}, of: {}, busy: [] };
    for (i = 0; i < l.length; i++) { b = l[i]; X.by.set(b.id, b); if (b.land) (X.at[b.land] || (X.at[b.land] = [])).push(b); if (b.town) (X.of[b.town] || (X.of[b.town] = [])).push(b); if (b.with) X.busy.push(b); }
    return X;
  }
  G.beast = function (id) { return (id && index().by.get(id)) || null; };
  G.beastsOf = function (t) { return (t && index().of[t.id]) || NONE; };       // all that belong to this town, wherever they are
  G._.beastsAt = function (t) { return (t && index().at[t.id]) || NONE; };       // all that stand on its land right now: its own, the wild ones, and the horses of guests
  G.rides = function (p) { var b = p.ride ? G.beast(p.ride) : null; return b && b.st === 'ridden' && b.with === p.id ? b : null; };
  function mine(t, k) { return G.beastsOf(t).filter(function (b) { return b.k === k; }); }
  function count(t, k) { return mine(t, k).reduce(function (n, b) { return n + head(b); }, 0); }
  function emit(what, b, p, t) { G.emit('beast', { what: what, b: b, p: p || null, town: t || town(b.town) }); }

  /* ---- words: the lists are in js/46-talk-herds.js. The chronicle hears of an animal seldom enough that it stays something ---- */
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { var v = o[k]; if (v === undefined && /^[A-Z]/.test(k)) { v = o[k.toLowerCase()]; if (v) v = G.cap(String(v)); } return v === undefined || v === null ? '' : v; }).replace(/(^|[.?] |\u201c)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function words(key) { return (G.HERDSAY && G.HERDSAY[key]) || ['']; }
  function one(key) { var l = words(key), o = book().told, was = o['i' + key], i = Math.floor(R() * l.length); if (l.length > 1 && i === was) i = (i + 1) % l.length; o['i' + key] = i; return l[i]; }
  function him(p, a, b) { return p.sex === 'f' ? a : b; }
  function slots(t, p, b, more) { return Object.assign({ t: low(t), p: p ? p.name : 'somebody', he: p ? him(p, 'she', 'he') : 'they', him: p ? him(p, 'her', 'him') : 'them', his: p ? him(p, 'her', 'his') : 'their', b: b ? b.name || 'it' : '', a: b ? G.beastTitle(b) : '', kind: b ? b.k : '', id: b ? b.id : 0 }, more); }
  function years() { return r2(G.cal() / DAY / YEAR); }
  function tell(key, o, gap, more) {
    var told = book().told, y = years(), text, e; more = more || {}; if (told[key] !== undefined && y - told[key] < (gap || 0)) return false; if (!more.big && told.last !== undefined && y - told.last < 0.8) return false;
    text = fill(one(key), o); if (!text) return false; told[key] = y; told.last = y; e = G.log('herd', text, { who: more.who || [], what: more.what || (key === 'shorn' ? 'wool' : key === 'plowed' ? 'plow' : o.kind || 'pen'), big: !!more.big }); if (o.id && G.beast(o.id)) e.beast = o.id; return true;
  }
  function note(p, key, icon, o) { if (p && G.noteFeeling) G.noteFeeling(p, 'herd' + key, icon || 'ui_heart', fill(one(key), o)); }
  function storyOf(b, text) { b.story = b.story || []; b.story.push({ t: G.S.tick, text: text }); if (b.story.length > 4) b.story.splice(1, 1); }

  /* ================================================================ what they are made of */
  function genes(k) { var g = {}; GENES.forEach(function (n, i) { g[n] = r2(clamp(WILD[k][i] + (R() + R() - 1) * 0.16, 0.02, 0.98)); }); return g; }
  function allele(l, w) { var i, r = R(); w = w || 0.74; if (r < w) return 0; for (i = 1, r = (r - w) / (1 - w); i < l.length - 1; i++) if ((r -= 0.36) < 0) return i; return l.length - 1; }
  function coat(k, w) { return COAT[k].map(function (l) { return [allele(l, w), allele(l, w)]; }); }          // w: how many of the genes are still those of the wild ones
  /* A child gets one gene of every pair from its mother and one from its father, and lies in between of what they can do, with a little luck. Now and then a gene comes out new,
     and in calm ones it is more often the pattern: nobody knows why, but with the temper come the spots. */
  function half(k, coat, calm) { return coat.map(function (c, i) { return chance(0.012 + (i === 1 ? Math.max(0, calm - 0.45) * 0.08 : 0)) ? int(1, COAT[k][i].length - 1) : c[R() < 0.5 ? 0 : 1]; }); }
  function fromDad(d) { return { g: Object.assign({}, d.g), coat: d.coat.map(function (c) { return c.slice(); }), mom: d.mom || 0, dad: d.dad || 0, thin: d.thin || 0 }; }
  function child(mom, by, of) {
    var g = {}, a = half(mom.k, mom.coat, mom.g.calm), b = half(mom.k, of.coat, of.g.calm), n = kin(mom, Object.assign({ id: by }, of));
    GENES.forEach(function (q) { g[q] = r2(clamp((mom.g[q] + of.g[q]) / 2 + (R() + R() - 1) * 0.13, 0.02, 0.98)); });
    return { g: g, coat: a.map(function (v, i) { return [v, b[i]]; }), thin: r2(clamp(n + 0.4 * ((mom.thin || 0) + (of.thin || 0)) / 2, 0, 0.9)), mom: mom.id, dad: by };
  }
  /* How closely two of them are related: 0.25 for brother and sister, or for a mother and her son. */
  function kin(a, b) {
    var n = 0, i, j, A, B; if (a.id === b.mom || a.id === b.dad || b.id === a.mom || b.id === a.dad) n += 0.25; if (a.mom && a.mom === b.mom) n += 0.125; if (a.dad && a.dad === b.dad) n += 0.125; if (n) return Math.min(0.3, n);
    A = [a.mom, a.dad].map(once); B = [b.mom, b.dad].map(once); for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) if (A[i] && B[j]) { if (A[i].id === B[j].id) n += 0.06; else if ((A[i].mom && A[i].mom === B[j].mom) || (A[i].dad && A[i].dad === B[j].dad)) n += 0.03; } return n;
  }
  /* How strong it is: 1, and less if its parents were too closely related. From about 0.8 down one can see it. */
  function vigor(b) { return 1 - Math.max(0, (b.thin || 0) - 0.12) * 0.9; }
  G._.weakBeast = function (b) { return (b.thin || 0) > 0.22; };
  /* How it will be with somebody: what it was born with, and what it has learned about people. */
  function calm(b) { return clamp(b.g.calm * 0.65 + (b.trust || 0) * 0.45, 0, 1); }
  function make(k, o) {
    var b = { id: fresh(), k: k, sex: R() < 0.5 ? 'f' : 'm', born: G.back(range(1, 5)), mom: 0, dad: 0, coat: null, g: null, town: 0, own: 0, land: 0, x: 0, y: 0, st: 'wild', trust: 0 };
    Object.assign(b, o); if (!b.coat) b.coat = coat(k); if (!b.g) b.g = genes(k); if (!b.thin) delete b.thin; G.S.beasts.push(b); touch(); return b;
  }
  /* What is left of a mother or a father that is dead, for as long as one of its children is alive: enough for a small picture. */
  function once(id) { var b, o; if (!id) return null; b = G.beast(id); if (b) return b; o = book().past[id]; return o ? { id: id, k: o[0], sex: o[1], name: o[2] || '', coat: o[3], g: { size: o[4], calm: o[5], milk: 0.4, wool: 0.4, fast: 0.4 }, mom: o[6], dad: o[7], town: 0, land: 0, st: 'gone', gone: true } : null; }
  G.beastOnce = once;
  function gone(b, what, p) {
    var S = G.S, o = book(), i = S.beasts.indexOf(b), t = town(b.town); if (i < 0) return; if (b.with) free(b); S.beasts.splice(i, 1); touch();
    if (b.town && S.beasts.some(function (c) { return c.mom === b.id || c.dad === b.id; })) o.past[b.id] = [b.k, b.sex, b.name || '', b.coat, b.g.size, b.g.calm, b.mom, b.dad]; if (!b.town) band(b.band, b); emit(what, b, p, t);
  }
  function forget() { var o = book(), need = {}, k; G.S.beasts.forEach(function (b) { need[b.mom] = need[b.dad] = 1; }); for (k in o.past) if (!need[k]) delete o.past[k]; }

  /* ================================================================ the wild ones
     A band has a place where it lives, moves on a little every day, runs from people and has young in spring. Whoever takes too many of them has none left. Where there are none, some come over from the land next door, once in a
     great while. */
  var grounds = new WeakMap();
  function ground(t) { var g = grounds.get(t.map), l, i; if (g) return g; g = []; for (i = 0; i < 14; i++) g.push(0); l = t.map.t; for (i = 0; i < l.length; i++) g[l[i]]++; for (i = 0; i < 14; i++) g[i] /= l.length; grounds.set(t.map, g); return g; }
  function suits(k, t) {
    var g = ground(t), z = G.climateOf ? G.climateOf(t).zone : 'mild', open = g[T.GRASS] + g[T.MEADOW] + g[T.DRY], wood = g[T.WOODS] + g[T.JUNGLE], dry = g[T.DRY] + g[T.SAND];
    return k === 'horse' ? (open > 0.34 && z !== 'equator' ? open : 0) : k === 'cow' ? (wood > 0.04 && open > 0.2 && z !== 'equator' ? 0.7 : 0) : k === 'sheep' ? (z === 'equator' ? 0 : g[T.GRAVEL] + g[T.CLIFF] > 0.05 ? 0.9 : g[T.MEADOW] > 0.05 ? 0.45 : 0)
      : k === 'donkey' ? (dry > 0.06 && z !== 'cold' ? 0.3 + dry : z === 'warm' || z === 'equator' ? 0.25 : 0) : k === 'hen' ? (z === 'equator' || g[T.JUNGLE] > 0.02 ? 1 : z === 'warm' ? 0.55 : 0) : k === 'dog' ? (wood > 0.04 && z !== 'equator' ? 0.8 : 0) : 0;
  }
  function likes(k, g) { return k === 'horse' ? g === T.GRASS || g === T.MEADOW || g === T.DRY : k === 'cow' ? g === T.GRASS || g === T.WOODS || g === T.MEADOW : k === 'sheep' ? g === T.GRAVEL || g === T.MEADOW || g === T.GRASS : k === 'donkey' ? g === T.DRY || g === T.SAND || g === T.GRASS : g === T.WOODS || g === T.JUNGLE || (k === 'hen' && g === T.GRASS); }
  /* A place where a band could live: far enough from the houses, and one can walk there. Asked in the town it is about. */
  function haunt(k, t, from) {
    var c = t.camp, i, x, y, d, tries = 0, l = book().bands; for (i = 0; i < 500 && tries < 5; i++) {
      if (from) { x = Math.floor(G.wrapX(from.x + range(-7, 7))); y = Math.floor(from.y + range(-6, 6)); } else { x = int(3, C.W - 4); y = int(3, C.H - 4); } d = G.dist(x, y, c.x, c.y);
      if (y < 2 || y > C.H - 3 || d < 15 || d > 50 || !likes(k, G.tileAt(x, y)) || !G.canStand(x, y) || !G.canStand(x + 1, y) || !G.canStand(x, y + 1)) continue; if (l.some(function (q) { return q !== from && q.land === t.id && G.dist(q.x, q.y, x, y) < 9; })) continue;
      tries++; if (G.path(c.x, c.y, { x: x, y: y, w: 1, h: 1, near: 1 })) return { x: x, y: y };
    } return null;
  }
  function bandOf(id) { return G.byId(book().bands, id); }
  function members(q) { return G._.beastsAt(town(q.land) || EMPTY).filter(function (b) { return b.band === q.id; }); }
  function band(id, but) { var q = id && bandOf(id), l, n; if (!q) return; l = members(q); if (l.some(function (b) { return b.id === q.lead; })) return; n = best(l, function (b) { return (b.sex === 'f' ? 4 : 0) + age(b); }); if (n) q.lead = n.id; else book().bands.splice(book().bands.indexOf(q), 1); }
  function newBand(k, t) {
    return inTown(t, function () {
      var s = haunt(k, t), q, i, n, b; if (!s) return null; q = { id: fresh(), k: k, land: t.id, x: s.x, y: s.y, lead: 0 }; book().bands.push(q); n = K[k].flock ? 1 : Math.max(3, K[k].band - int(0, 1));
      for (i = 0; i < n; i++) { b = make(k, { sex: i === 0 || (i > 1 && chance(0.65)) ? 'f' : 'm', born: G.back(i === 0 ? range(5, 8) * K[k].life / 20 + 2 : i === 2 ? range(0.2, 0.8) : range(1, 0.6 * K[k].life)), land: t.id, band: q.id, x: r2(s.x + range(-2, 2)), y: r2(s.y + range(-2, 2)) }); if (K[k].flock) b.n = int(6, 9); if (!i) q.lead = b.id; } return q;
    });
  }
  /* Which bands there are around a town that has just been founded, or in a world that has just begun: first of all what people have not got yet, or what lives nowhere else. */
  function people(t, most) {
    var l = KEYS.filter(function (k) { return K[k].band && suits(k, t) > 0; }), i, k, bands = book().bands; function there(q) { return bands.some(function (b) { return b.k === q && b.land === t.id; }); }
    for (i = 0; i < most && bands.length < BANDS; i++) { k = best(l.filter(function (q) { return !there(q); }), function (q) { return suits(q, t) + (bands.some(function (b) { return b.k === q; }) ? 0 : 0.8) + R() * 0.3; }); if (!k) return; if (!newBand(k, t)) l.splice(l.indexOf(k), 1); }
  }
  /* A day in the life of the bands on the land of one town. */
  function roam(t) {
    var o = book(), season = G.quarterOf ? G.quarterOf(t) : G.date().season; o.bands.filter(function (q) { return q.land === t.id; }).forEach(function (q) {
      var l = members(q), s, n; if (!l.length) { o.bands.splice(o.bands.indexOf(q), 1); return; }
      if (!(t.herd && t.herd.tame && t.herd.tame.band === q.id)) { s = haunt(q.k, t, q); if (s && G.dist(s.x, s.y, q.x, q.y) < 9) { q.x = s.x; q.y = s.y; } }          // while somebody sits with them they stay where they are
      if (K[q.k].flock) { l[0].n = Math.min(10, l[0].n + (odds(0.5) ? 1 : 0)); return; }
      l.forEach(function (b) { if (age(b) > span(b) || (age(b) < 1 && odds(0.2)) || odds(0.02)) gone(b, 'gone'); }); l = members(q); n = l.length; if (!n) return;
      if (n === 1 && odds(0.5)) { gone(l[0], 'gone'); return; }                  // nobody stays alone for long: it walks off to look for others
      ['m', 'f'].forEach(function (x) { if (n < K[q.k].band && !l.some(function (b) { return b.sex === x && age(b) > 0.6; }) && odds(0.55)) { n++; l.push(make(q.k, { sex: x, born: G.back(range(1.5, 0.4 * K[q.k].life)), land: t.id, band: q.id, x: l[0].x, y: l[0].y })); } });          // somebody from the next valley joins them
      if (season === 0 || cold(t) < 0.1) l.forEach(function (b) { if (n < K[q.k].band + 1 && b.sex === 'f' && grownUp(b) && l.some(function (m) { return m.sex === 'm' && grownUp(m); }) && chance(1 - Math.pow(0.45, passed() / (cold(t) < 0.1 ? 365 : 91)))) { n++; make(q.k, { born: G.S.tick, land: t.id, band: q.id, x: b.x, y: b.y, mom: b.id }); } });
    });
    if (o.bands.length < BANDS && odds(0.12)) people(t, 1);
  }
  function span(b) { return pal(b).life * (0.78 + 0.5 * G.hash(b.id, 7, 31)) * (0.6 + 0.4 * vigor(b)); }          // how old it will get

  /* ================================================================ the household of a town
     Everything from here to "somebody sits in the grass" is asked in the town it is about (js/40-mind.js, G.enterTown), once a day. */
  function places() { return G.built('pen').concat(G.built('stable')).filter(function (b) { return !b.doomed; }); }
  /* How many of each kind a town of this size would like to have. */
  function wants(t) {
    var n = G.folk().length, z = G.climateOf ? G.climateOf(t).zone : 'mild', hot = z === 'equator', g = ground(t), dry = g[T.DRY] + g[T.SAND] > 0.1;
    return { dog: Math.min(4, Math.ceil(n / 10)), goat: Math.round(1.9 + n * (dry || z === 'warm' ? 0.13 : 0.08)), sheep: hot ? 0 : Math.round(2.8 + n * 0.16), pig: Math.round(1.4 + n * 0.07), cow: Math.round(1.9 + n * (hot ? 0.06 : 0.11)), hen: 1, donkey: n < 8 ? 0 : Math.min(4, Math.round(1 + n * (dry ? 0.07 : 0.03))), horse: n < 8 || hot ? 0 : Math.min(8, Math.round(2 + n * 0.09)) };
  }
  /* Who sleeps where. Big animals into the stable, the others into the pens; dogs sleep by the fire, and whoever has no pen stands around the camp. */
  function house(t) {
    var l = places(), later = []; l.forEach(function (b) { b.beasts = []; }); function most(b) { return b.k === 'stable' ? STALLS : ROOM; } function big(b) { return pal(b).hay >= 0.6; }
    G.beastsOf(t).forEach(function (b) { var q; if (b.k === 'dog') return; q = b.pen && G.byId(l, b.pen); if (q && q.beasts.length < most(q) && (q.k !== 'stable' || big(b))) q.beasts.push(b.id); else later.push(b); });
    later.forEach(function (b) { var q = best(l.filter(function (x) { return x.beasts.length < most(x) && (x.k !== 'stable' || big(b)); }), function (x) { return (x.k === 'stable' ? 20 : 0) - x.beasts.length; }); if (q) { b.pen = q.id; q.beasts.push(b.id); } else delete b.pen; });
  }
  function sleepsIn(b, k) { var q = b.pen && G.byId(G.S.builds, b.pen); return !!q && q.k === k; }
  function appetite(t) { return G.beastsOf(t).reduce(function (n, b) { return n + pal(b).hay * (grownUp(b) ? 1 : 0.5); }, 0); }
  function winterHay(t, eats) { return eats * 9.1 * cold(t) * 1.5; }           // a cow eats one load in ten days, less where winter is mild

  /* Somebody who knows animals. From then on it is no accident anymore who is paired with whom. */
  function knower(t) {
    var p = best(G.folk().filter(function (q) { return G.age(q) >= 15 && !q.guest; }), knack); return p && knack(p) >= 26 ? p : null;
  }
  function knack(p) { return (p.job && p.job.k === 'herder' ? 12 + p.job.level * 12 : 0) + (p.skill.farm || 0) * 0.35 + (p.skill.care || 0) * 0.15 + (p.herds || 0) * 6 + (p.goal && p.goal.k === 'tame' ? 6 : 0); }
  /* What a good one is, kind by kind. A town can have a wish of its own on top of it (t.herd.wish). */
  var AIM = { dog: { calm: 0.7, fast: 0.3 }, goat: { milk: 0.65, calm: 0.35 }, sheep: { wool: 0.7, calm: 0.3 }, pig: { size: 0.7, calm: 0.3 }, cow: { milk: 0.65, calm: 0.35 }, hen: { calm: 1 }, donkey: { size: 0.5, calm: 0.5 }, horse: { fast: 0.55, calm: 0.45 } };
  function score(b, h) { var a = AIM[b.k], s = 0, k; for (k in a) s += a[k] * b.g[k]; if (h.wish && b.g[h.wish] !== undefined) s += 0.6 * b.g[h.wish]; if (h.wish === 'color') s += rare(b) * 0.2; return s + rare(b) * 0.012 - Math.max(0, (b.thin || 0) - 0.15) * 0.2; }
  function rare(b) { return b.coat.reduce(function (n, c) { return n + (c[0] && c[1] ? 1 : 0); }, 0); }

  function births(t) {
    G.beastsOf(t).filter(function (b) { return b.young && G.cal() >= b.young.due; }).forEach(function (b) {
      var y = b.young, q = pal(b), n = int(q.litter[0], q.litter[1]), born = G.back(Math.max(0, (G.cal() - y.due) / DAY / YEAR)), i, c, in_ = sleepsIn(b, 'stable') ? 0.05 : 0; delete b.young; b.last = b.last || {}; b.last.calf = born;
      for (i = 0; i < n; i++) {
        c = child(b, y.by, y.of); if (G.beastsOf(t).length >= MOST || G.S.beasts.length >= ALL + 40 || !chance((0.88 + in_) * (0.35 + 0.65 * vigor(c)) * (b.ate < 0.4 ? 0.7 : 1))) continue;
        c = make(b.k, Object.assign(c, { born: born, town: t.id, land: t.id, x: b.x, y: b.y, st: 'pasture', trust: r2(0.25 + 0.4 * b.trust), last: {} })); if (b.own && (b.k === 'dog' || G.beastsOf(t).filter(function (x) { return x.own === b.own; }).length < 2) && person(b.own)) c.own = b.own;
        christen(t, c); emit('born', c, person(c.own), t); if (!i) newborn(t, c, b);
      }
    });
  }
  function newborn(t, c, mom) {
    var p = person(c.own) || knower(t) || null, o = book(), k = 'born_' + c.k, all = slots(t, p, c, { m: mom.name || G.beastTitle(mom) }), odd = c.coat[0][0] === c.coat[0][1] && c.coat[0][0] > 0 && mom.coat[0][0] !== mom.coat[0][1];
    if (odd && o.told.odd === undefined) { tell('odd', all, 0, { big: false, who: p ? [p.id] : [] }); o.told.odd = years(); } else if (o.told[k] === undefined) tell(k, all, 0, { who: p ? [p.id] : [] });
    if (p && chance(0.3 * Math.sqrt(G.share()) + 0.05)) note(p, 'born', null, all);
  }
  /* A name is given by somebody, and whoever has one is not eaten. */
  function christen(t, b, p) {
    var l, used = {}; if (b.name || pal(b).flock) return; if (!p && !(b.k === 'dog' || b.k === 'horse' || b.k === 'donkey' || chance(b.k === 'cow' && b.sex === 'f' ? 0.4 : b.sex === 'f' ? 0.12 : 0.04))) return;
    G.beastsOf(t).forEach(function (x) { used[x.name] = 1; }); l = words('names_' + b.k).concat(words('names')).filter(function (n) { return n && !used[n]; }); if (l.length) b.name = R() < 0.6 ? l[Math.floor(R() * Math.min(l.length, 14))] : pick(l);
  }

  /* Whoever chooses begins with the best of them, and leaves out the least. */
  function mothers(l, h) { l = l.filter(function (b) { return b.sex === 'f' && grownUp(b); }).sort(function (a, b) { return score(b, h) - score(a, h); }); return l.slice(0, Math.max(2, Math.ceil(l.length * 0.65))); }
  function pairs(t, h, season) {
    var want = wants(t), who = knower(t), total = G.beastsOf(t).length, w = cold(t); h.who = who ? who.id : 0; if (total >= MOST || G.S.beasts.length >= ALL + 30) return;
    KEYS.forEach(function (k) {
      var q = K[k], all = mine(t, k), room, sires; if (q.flock || all.length < 2) return; room = (q.meat ? Math.ceil(want[k] * 1.55) + 1 : want[k] + (k === 'dog' ? 0 : who ? 4 : 2)) - all.filter(function (b) { return age(b) < span(b) * 0.7; }).length - all.filter(function (b) { return b.young; }).length; if (room <= 0) return;
      sires = all.filter(function (b) { return b.sex === 'm' && grownUp(b) && b.land === t.id && !b.sick; }); if (!sires.length) return;
      (who ? mothers(all, h) : all).forEach(function (b) {
        var m, p; if (room <= 0 || b.sex !== 'f' || b.young || !grownUp(b) || b.land !== t.id || b.sick || b.ate < 0.3 || age(b) > span(b) * 0.85 || (b.last && b.last.calf !== undefined && G.since(b.last.calf) < 0.12)) return;
        p = q.when === undefined || w < 0.1 ? 1 - Math.exp(-(q.rate || 0.9) * passed() / YEAR) : season === q.when ? 1 - Math.pow(0.08, passed() / 91) : 0; if (!chance(p)) return;
        m = who ? best(sires, function (x) { return score(x, h) - Math.max(0, kin(b, x) - 0.1) * 0.7 + R() * 0.02; }) : pick(sires); room--;
        b.young = { due: Math.round(G.cal() + q.days * DAY), by: m.id, of: fromDad(m) }; if (who && sires.length > 1) { emit('bred', b, who, t); if (book().told.chose === undefined) tell('chose', slots(t, who, m), 0, { who: [who.id] }); }
      });
    });
  }

  /* Grass, hay and hunger. Where too many of them stand, the ground around the pens is bare earth. */
  function feed(t, h, season) {
    var l = G.beastsOf(t), d = passed(), eats = appetite(t), room = 3 + 3.4 * places().length, press = eats / room, w = cold(t), full, need, win = season === 3 && w > 0.12;
    h.fodder = r2(clamp(h.fodder + (clamp(1.35 - press * 0.55, 0.1, 1) - h.fodder) * Math.min(1, d / 50), 0, 1)); h.need = r2(winterHay(t, eats));
    if (win) { need = eats * d / 10 * w * 1.5; full = need > 0 ? 0.3 + 0.7 * Math.min(1, h.hay / need) : 1; h.hay = r2(Math.max(0, h.hay - need)); if (full < 0.6) h.lean = Math.round(G.cal()); } else full = 0.5 + 0.5 * h.fodder;
    l.forEach(function (b) { if (b.land !== t.id) return; var a = b.ate === undefined ? 1 : b.ate, to = b.k === 'dog' || b.k === 'hen' ? 1 : full; b.ate = r2(a + (to - a) * Math.min(1, d / 25)); if (b.ate >= 0.995) delete b.ate; });
    if (press > 1.1 && !win) bare(t, press); if (h.lean && G.cal() - h.lean > DAY * YEAR * 3) delete h.lean;
  }
  function bare(t, press) {
    G.built('pen').forEach(function (q) {
      var r = press > 1.6 ? 2 : 1, x, y; for (y = q.y - r; y < q.y + q.h + r; y++) for (x = q.x - r; x < q.x + q.w + r; x++) if ((x < q.x || y < q.y || x >= q.x + q.w || y >= q.y + q.h) && G.hash(x, y, q.id) < 0.45 + (press - 1) * 0.6 && G.trample) G.trample(G.wrapX(x), y);
    });
    if (press > 1.35) tell('bare', slots(t), 9);
  }
  /* The last day of autumn. Somebody counts the hay, and then the animals. Whoever has a name stays. */
  function autumn(t, h) {
    var want = wants(t), out = [], who = knower(t), l, barn = G.built('hay_barn').length, eats, meat = 0, hides = 0, i, b, q, short; if (!barn) h.hay = r2(h.hay * 0.82); eats = appetite(t);
    function stays(k, sex) { return mine(t, k).filter(function (x) { return x.sex === sex && out.indexOf(x) < 0 && x.land === t.id; }).length; }
    function may(x) { return pal(x).meat && !x.name && !x.own && !x.with && x.land === t.id && !x.young && out.indexOf(x) < 0 && age(x) > 0.25 && stays(x.k, x.sex) > (x.sex === 'f' ? 2 : want[x.k] > 3 ? 2 : 1); }          // a young ram grows up beside the old one
    /* the first to go: rams before ewes, and then the least of them, if somebody can tell; otherwise whoever happens to stand there */
    l = G.beastsOf(t).filter(may).map(function (x) { return [x, (x.sex === 'm' ? 0.5 : 0) + (who ? -score(x, h) * 2 : R() * 0.8) + (age(x) > span(x) * 0.7 ? 0.4 : 0)]; }).sort(function (a, c) { return c[1] - a[1]; }).map(function (x) { return x[0]; });
    for (i = 0; i < l.length; i++) { b = l[i]; if (!may(b)) continue; short = winterHay(t, eats) > h.hay * 1.25 + 2; if (!short && stays(b.k, 'f') + stays(b.k, 'm') <= want[b.k]) continue; out.push(b); eats -= pal(b).hay * (grownUp(b) ? 1 : 0.5); if (out.length > 8) break; }
    out.forEach(function (x) { q = pal(x); meat += Math.max(1, Math.round(q.meat * (0.6 + 0.8 * x.g.size) * (grownUp(x) ? 1 : 0.6))); hides += q.hide; gone(x, 'died', null); });
    if (out.length) { G.addStock('meat', meat); G.addStock('hide', hides); G.addStock('bone', out.length); tell(short ? 'lean' : 'autumn', slots(t, who, null, { n: num(out.length) }), 5); }
    else if (winterHay(t, eats) > h.hay * 1.4 + 3 && G.beastsOf(t).length > 3) tell('share', slots(t, who), 7);
  }

  /* Nobody eats a horse. What a town has too many of goes over the hills, to people who have none: the best of them stay, if somebody can tell. */
  function giveAway(t, h, want, who) {
    ['horse', 'donkey'].forEach(function (k) {
      var all = mine(t, k).filter(function (b) { return b.land === t.id && !b.with; }), n = all.length - want[k] - 1, l; if (n <= 0) return; l = all.filter(function (b) { return !b.own && !b.young && age(b) > 1.4 && age(b) < span(b) * 0.7; }).map(function (b) { return [who ? score(b, h) : R(), b]; }).sort(function (a, b) { return a[0] - b[0]; });
      l.forEach(function (q) {
        var b = q[1], o; if (n <= 0 || all.filter(function (x) { return x.sex === b.sex && x.town === t.id; }).length < 3) return; n--; o = best(G.S.towns.filter(function (x) { return x !== t && x.camp && mine(x, k).length < 3 && inTown(x, function () { return G.folk().length > 7 && places().length > 0; }); }), function (x) { return -mine(x, k).length; });
        if (!o) { gone(b, 'sold'); return; } storyOf(b, fill(one('bought'), slots(t, null, b, { p: 'traders', P: 'Traders' }))); Object.assign(b, { town: o.id, land: o.id, own: 0, trust: r2(b.trust * 0.85), x: o.camp.x + 1, y: o.camp.y + 2 }); delete b.pen; if (herd(o).seen[k] === undefined) herd(o).seen[k] = G.S.tick; touch(); emit('sold', b, null, o);
      });
    });
  }
  /* A ram that is the father of half of the flock has done his work here. Two towns that know each other exchange theirs, and both of them believe that they have got the better one. */
  function exchange(t, h) {
    if (G.S.towns.length < 2 || !G.tie) return; ['sheep', 'goat', 'cow', 'pig', 'horse'].forEach(function (k) {
      function free1(x) { return x.sex === 'm' && grownUp(x) && !x.own && !x.with && !x.sick && x.land === x.town && age(x) < span(x) * 0.7; } var l = mine(t, k), f = l.filter(function (x) { return x.sex === 'f'; }), m, n = null, o = null; if (f.length < 2 || !chance(0.6)) return;
      function near(x) { return f.reduce(function (s, y) { return s + kin(x, y); }, 0) / f.length; } m = best(l.filter(free1), near); if (!m || near(m) < 0.09) return;
      G.S.towns.forEach(function (x) { var q = x !== t && x.camp && G.tie(t, x), y; if (!q || q.war || q.closed || !(q.met > 0)) return; y = best(mine(x, k).filter(free1), function (z) { return score(z, h) - near(z); }); if (y && (!n || score(y, h) > score(n, h))) { n = y; o = x; } }); if (!n) return;
      [[m, o, t], [n, t, o]].forEach(function (q) { var b = q[0]; storyOf(b, fill(one('bought'), slots(q[2], null, b, { p: 'traders', P: 'Traders' }))); Object.assign(b, { town: q[1].id, land: q[1].id, trust: r2(b.trust * 0.85), x: q[1].camp.x + 1, y: q[1].camp.y + 2 }); delete b.pen; }); touch(); emit('sold', n, null, t); tell('swap', slots(t, null, n, { h: low(o), k: pal(n).he + 's' }), 14);
    });
  }
  /* Wolves in a hard winter, a sickness now and then, hunger, and old age. */
  function trouble(t, h, season) {
    var w = cold(t), here = G.beastsOf(t).filter(function (b) { return b.land === t.id; }), dogs = here.filter(function (b) { return b.k === 'dog' && grownUp(b); }).length, l, v, k, p;
    if (season === 3 && w > 0.3 && here.length > 3 && odds(0.4 * w * (book().bands.some(function (q) { return q.k === 'dog' && q.land === t.id; }) || (G._.wildOf && G._.wildOf(t, 'wolf')) ? 2 : 0.8) * (dogs ? 0.3 : 1))) {
      l = here.filter(function (b) { return (b.k === 'sheep' || b.k === 'goat' || (b.k !== 'dog' && b.k !== 'hen' && !grownUp(b))) && !sleepsIn(b, 'stable') && !b.with; }); v = l.length ? pick(l) : null;
      if (v) { p = person(v.own); tell('wolf', slots(t, p || knower(t), v), 5); if (G._.wildFear) G._.wildFear(t, 'wolf', 0.8); if (p) note(p, 'wolfed', 'ui_heart', slots(t, p, v)); gone(v, 'died', p); } } else if (season === 3 && dogs && w > 0.3 && here.length > 3 && odds(0.12)) { v = pick(here.filter(function (b) { return b.k === 'dog'; })); storyOf(v, fill(one('kept_s'), slots(t, null, v))); tell('kept', slots(t, null, v), 8); }
    if (here.length > 6 && odds(G.S.known.vaccine ? 0.012 : 0.05)) {
      k = pick(here.filter(function (b) { return b.k !== 'dog'; })) || null; if (k) { l = here.filter(function (b) { return b.k === k.k && chance(0.7); }); l.forEach(function (b) { b.sick = Math.round(G.cal() + DAY * range(20, 50)); }); if (l.length > 1) tell('sick', slots(t, knower(t), k, { k: K[k.k].many }), 6); }
    }
    here.forEach(function (b) {
      if (b.sick && G.cal() > b.sick) { delete b.sick; if (chance(0.13 + (1 - vigor(b)) * 0.4) && !head2(b)) farewell(t, b, 'ill'); return; }
      if (b.ate < 0.22 && !b.own && odds(0.6)) { farewell(t, b, 'thin'); return; } if (age(b) > span(b)) farewell(t, b, 'old');
    });
  }
  function head2(b) { return (b.n || 0) > 1 && !!(b.n = Math.ceil(b.n * 0.7)); }          // of a flock only some
  function farewell(t, b, how) {
    var p = person(b.own), o = slots(t, p || knower(t), b, { years: num(Math.round(age(b))) }); if (pal(b).flock && how === 'old') { b.born = G.S.tick; return; }
    if (p && b.name) { note(p, 'lost', 'ui_heart', o); up(p, 'joy', -12); if (how === 'old' && (b.k === 'horse' || b.k === 'dog' || (b.story || NONE).length > 2)) tell('old', o, 8, { who: [p.id] }); } else if (how === 'old' && b.name && (b.story || NONE).length > 1) tell('old', o, 8);
    gone(b, 'died', p);
  }
  /* Whose they are: when somebody is gone, one of the family has them, or everybody. */
  function owners(t) {
    G.beastsOf(t).forEach(function (b) {
      var p = b.own && person(b.own), h; if (!b.own || (p && (p.town === t.id || p.at || p.guest))) return; h = (b.own && G.S.people.filter(function (q) { return q.town === t.id && !q.guest && G.age(q) >= 9 && (q.mom === b.own || q.dad === b.own || q.mate === b.own); })[0]) || null;
      if (h) { b.own = h.id; if (b.name) note(h, 'heir', 'ui_heart', slots(t, h, b)); } else b.own = 0;
    });
  }
  /* The hens of a town are one flock. */
  function hens(t) { mine(t, 'hen').forEach(function (b, i, l) { var to = Math.min(14, Math.round(4 + G.folk().length * 0.3)); if (i) { l[0].n = Math.min(14, l[0].n + b.n); gone(b, 'moved'); return; } if (b.n < to && odds(0.95)) b.n = Math.min(to, b.n + Math.max(1, Math.round(b.n * Math.min(1.5, passed() / 60)))); if (b.n > to + 2) b.n--; }); }

  /* What a town puts up for its animals once it has heard of it. js/50-things.js does the same for the rest. */
  function builds(t, h) {
    var S = G.S, n = G.folk().length, big, k, why, l; if (n < 9 || S.projects.some(function (q) { return !q.first && !q.work; }) || !odds(0.7)) return; big = G.beastsOf(t).filter(function (b) { return pal(b).hay >= 0.6; }).length;
    if (known('stable') && big > 1 && G.built('stable').length < Math.min(2, Math.ceil(big / STALLS))) { k = 'stable'; why = 'They stand out in the rain, all ' + num(big) + ' of them.'; } else if (known('hay_barn') && !G.built('hay_barn').length && h.need > 12) { k = 'hay_barn'; why = 'The hay should be dry when they need it.'; } if (!k || (G.someCan && !G.someCan(k))) return;
    l = G.folk().filter(function (p) { return G.age(p) >= 16 && (!G.canMake || G.canMake(p, k)); }); if (l.length) S.projects.push({ id: G.id(), what: k, by: best(l, function (p) { return p.skill.build || 0; }).id, first: false, since: S.tick, moved: S.tick, have: {}, stage: 'gather', site: null, spark: '', why: why, toward: null, small: 1, u: 40 });
  }

  function day(t) {
    var h, s; if (!t || !t.map || !t.camp) return; if (!Array.isArray(G.S.beasts)) adopt(); roam(t); if (!G.folk().length) { G.beastsOf(t).slice().forEach(function (b) { if (b.land === t.id && !b.with && odds(0.9)) wildAgain(b, t); }); return; } h = herd(t); s = G.date().season;          // where nobody lives anymore they go back to the hills
    if (G.beastsOf(t).length) {
      births(t); owners(t); feed(t, h, s); trouble(t, h, s); pairs(t, h, s); hens(t); if (G.harvestIn ? G.harvestIn() : s === 2 && G.today().lastOfSeason) { autumn(t, h); giveAway(t, h, wants(t), knower(t)); exchange(t, h); }
      G.beastsOf(t).forEach(function (b) { if (b.trust < 0.95) b.trust = r2(Math.min(0.95, b.trust + (0.2 + 0.5 * b.g.calm) * 0.6 * Math.min(0.5, passed() / YEAR))); }); builds(t, h);
    }
    house(t); plans(t, h); if (!places().length && loose(t)) G.folk().forEach(function (p) { if (G.age(p) >= 14) G.bother(p, 'food', 3); });          // it was in the stores again
    if (G.date().days % 5 === 0) forget();
  }
  var grow = G.growAnimals; G.growAnimals = function () { grow(); day(G.hereTown()); };

  /* ================================================================ somebody sits in the grass
     Nobody thinks "horse" on the first day. First somebody watches them. Then somebody sits there with a hand full of grain, a little closer every time. Trust grows, or a loud noise ends it. In the end there is a rope around
     a neck, or a young one simply follows. t.herd.tame = {k, id, band, by, n: how far it trusts them, st: 'watch' | 'sit' | 'rope', since, last, next: not before this tick, tries} */
  function ripe(q, k) { var f, n = 0, i; for (i in G.S.known) if (++n > 13) break; if (n < 14) return false; f = G.timeFor ? G.timeFor({ old: q.old, era: 2 }) : 1; return f > 0.8 || (!!book().first[k] && f > 0.3); }
  /* The one they mean: the calmest of a band, or a goat or a boar somewhere around. */
  function source(t, k) {
    var q = K[k], c = t.camp, l, b; if (q.herd) { l = (t.animals || NONE).filter(function (a) { return a.k === q.herd && !a.pet && G.dist(a.x, a.y, c.x, c.y) < 48 && G.seenAt(Math.floor(a.x), Math.floor(a.y)); }); b = best(l, function (a) { return -G.dist(a.x, a.y, c.x, c.y); }); return b ? { id: b.id, band: 0, x: b.hx === undefined ? b.x : b.hx, y: b.hy === undefined ? b.y : b.hy } : null; }
    b = best(book().bands.filter(function (q) { return q.k === k && q.land === t.id; }), function (q) { return -G.dist(q.x, q.y, c.x, c.y); }); if (!b) return null; l = members(b); return l.length ? { id: best(l, function (x) { return x.g.calm + (grownUp(x) ? 0.2 : 0.3); }).id, band: b.id, x: b.x, y: b.y } : null;
  }
  /* How much a town could do with one of this kind now. 0: not at all, or not yet. */
  function could(t, h, k) {
    var q = K[k], l = mine(t, k), f = 0, m = 0, thin = 0, a; if (!known('cord') || !(wants(t)[k] >= 1) || (k === 'dog' ? !known('campfire') : !places().length && !(q.first > 2 && !loose(t))) || G.beastsOf(t).length > MOST - 4 || G.S.beasts.length > ALL + 20) return 0;
    if (!l.length) return (h.seen[k] !== undefined || ripe(q, k)) && source(t, k) ? (q.milk ? 4 : 2) + (KEYS.length - KEYS.indexOf(k)) * 0.35 : 0; if (q.flock) return 0;
    a = h.again && h.again[k]; if (a && G.cal() < a) return 0; l.forEach(function (b) { if (b.sex === 'f') f++; else m++; thin += b.thin || 0; }); return (l.length < 2 || !f || !m || thin / l.length > (k === 'dog' ? 0.45 : 0.17) || l.length < wants(t)[k] * 0.5) && source(t, k) ? (f && m ? 0.8 : 1.6) : 0;          // one alone, or all of them cousins: fresh blood
  }
  /* The first goats come before the first fence. They stand around the camp and eat hats, until somebody has an idea (js/40-mind.js asks how much more likely it is now). */
  function loose(t) { return G.beastsOf(t).filter(function (b) { return !b.pen && b.k !== 'dog' && b.k !== 'hen'; }).length; }
  G.herdPush = function (id) { var t; if (id !== 'pen') return 1; t = G.hereTown(); return t && !places().length && loose(t) ? 3 : 1; };
  function free(b) { var p = person(b.with); if (p && p.ride === b.id) p.ride = undefined; if (b.with) touch(); delete b.with; if (b.st !== 'wild') b.st = 'pasture'; }
  function fitFor(p, k) { var a = G.age(p); return a >= (k === 'dog' || k === 'hen' ? 9 : 13) && a < 66 && !p.sick && !p.preg && !p.leaving && !p.at && !p.guest; }
  function tamer(t, k, not) { return best(G.folk().filter(function (p) { return fitFor(p, k) && p.id !== not; }), function (p) { return p.trait.kind + p.trait.careful * 0.6 + (p.skill.farm || 0) / 90 + (k === 'horse' ? p.trait.hardy : 0) + (p.goal && p.goal.k === 'tame' && p.goal.done === undefined ? (p.goal.to === k ? 4 : 1) : 0) + (p.job && p.job.k === 'herder' ? 0.6 : 0) - (p.act && p.act.busy ? 1 : 0) + G.hash(p.id, G.date().days, 17) * 0.8; }); }
  function begin(t, k, p) { var h = herd(t), s = source(t, k); if (!s || !p) return null; return (h.tame = { k: k, id: s.id, band: s.band, by: p.id, n: 0, st: 'watch', since: Math.round(G.cal()), next: G.S.tick + 30 }); }
  function plans(t, h) {
    var z = h.tame, l, k, p, bare; if (z) {
      p = person(z.by); if (!p || p.town !== t.id || !fitFor(p, z.k)) { p = tamer(t, z.k); if (p) z.by = p.id; } if ((z.tries || 0) > 7 || G._.since2(z.since) > 3 || !p || !target(t, z)) { delete h.tame; h.next = Math.round(G.inYears(0.3)); } return;
    }
    l = KEYS.map(function (k) { return [could(t, h, k), k]; }).filter(function (x) { return x[0] > 0; }); if (l.length) {
      bare = places().length && !G.beastsOf(t).some(function (b) { return pal(b).milk; }) && l.some(function (x) { return K[x[1]].milk; }); if (!bare && G.cal() < (h.next || 0)) return;
      k = best(l, function (x) { return x[0] + R() * 1.2; })[1]; p = tamer(t, k); if (p && begin(t, k, p)) return;
    }
    if (!h.teach) lesson(t, h);
  }
  G._.since2 = function (cal) { return (G.cal() - cal) / DAY / YEAR; };          // years since a moment on the calendar
  function target(t, z) { var q, a, s; if (z.band) { q = bandOf(z.band); return q && members(q).length ? q : null; } a = G.byId(t.animals || NONE, z.id); if (a && !a.pet) return { x: a.hx === undefined ? a.x : a.hx, y: a.hy === undefined ? a.y : a.hy }; s = source(t, z.k); if (!s) return null; z.id = s.id; return s; }
  /* When to go on: the next day, or, when a day stands for weeks, after a rest. */
  function soon(days) { return passed() > 20 ? G.S.tick + 90 : G.S.tick + DAY * (days || 1) - G.date().t + 45; }
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more || {}); }
  function goTo(s) { return ['go', s.x, s.y, 1, 1, 0]; }
  function toPens(b) { var q = (b && b.pen && G.byId(G.S.builds, b.pen)) || places()[0], c = G.S.map.camp; return q ? ['go', q.x, q.y, q.w, q.h, 1] : ['go', c.x, c.y, 1, 1, 2]; }
  /* Where to look for one of them: not where it stands at this moment, because only in the town in view it really walks around, and nothing may turn out differently just because somebody is looking. */
  function whereabouts(b) { var q = b.tied ? { x: b.tied[0], y: b.tied[1] } : b.band ? bandOf(b.band) : b.pen ? G.byId(G.S.builds, b.pen) : null; return q || G.hereTown().camp; }
  function toBeast(b) { var t = G.hereTown(), s; if (b.tied) return ['go', b.tied[0], b.tied[1], 1, 1, 1]; if (b.band || indoors(t)) return toPens(b); s = spotOf(b, t, Math.floor((G.S.tick + 60 + b.id * 37) / SLOT), false); return G.canStand(Math.floor(s.x), Math.floor(s.y)) ? ['go', Math.floor(s.x), Math.floor(s.y), 1, 1, 1] : toPens(b); }
  /* {k: 'herd', what: 'tame', ...}: who is at it in this town, with what, and how far. Or null. */
  G.tameJob = function (t) { var z = t && t.herd && t.herd.tame; return z ? { k: 'herd', what: 'tame', kind: z.k, id: z.id, by: z.by, n: z.n, st: z.st } : null; };
  function tameAct(p, t, z) {
    var k = z.k, dog = k === 'dog', at, s, key; z.next = G.S.tick + 70; z.tries = (z.tries || 0) + 1; at = dog ? G.built('campfire')[0] || t.camp : target(t, z); if (!at) return null; s = G.acts.spot(at.x, at.y, z.st === 'watch' && !dog ? 6 : 3, 24); if (!s) return null;
    key = fill(one(z.st + (dog ? '_dog' : '')), { k: K[k].wild, ks: K[k].wilds, a: G._.anBeast(K[k].wild) });
    return act('tame', key, z.st === 'watch' ? [goTo(s), ['pose', 'sit', 60], ['do', 'herd', 'watched']] : z.st === 'sit' ? [goTo(s), ['herd', 'sit', 72, dog ? 'bone' : 'grain'], ['do', 'herd', 'sat']] : [goTo(s), ['craft', 20, 'cord'], ['do', 'herd', 'rope']], { skill: 'farm', herd: k });
  }
  G._.anBeast = function (w) { return (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w; };
  function sat(p, t, z) {
    var q = K[z.k], now = G.cal() / DAY, gap = z.last === undefined ? Math.max(1, passed()) : Math.max(passed() > 20 ? passed() / 3 : 0.5, now - z.last), care = 0.5 + 0.5 * p.trait.kind + 0.35 * p.trait.careful + (p.skill.farm || 0) / 220 + (G.S.stock.halter >= 1 ? 0.25 : 0), o = slots(t, p, null, { k: q.wild, ks: q.wilds });
    z.last = r2(now); z.tries = 0; z.next = soon(q.take > 40 ? 2 : 1); if (p.skill) p.skill.farm = Math.min(100, (p.skill.farm || 0) + 0.5 * Math.max(0.05, G.share())); up(p, 'joy', 4);
    if (chance(0.13 - 0.06 * p.trait.careful)) { z.n = r2(Math.max(0, z.n - 0.3)); note(p, 'spook', 'feather', o); startle(t, z); return; }
    z.n = r2(Math.min(1, z.n + Math.min(1 / q.visits, gap / q.take) * care * range(0.85, 1.25))); if (z.n >= 0.96) z.st = 'rope'; else if (chance(0.35)) note(p, 'near', 'feather', o);
  }
  function startle(t, z) { var q = z.band && bandOf(z.band); if (q) q.shy = G.S.tick + 60; else { var a = G.byId(t.animals || NONE, z.id); if (a) a.st = 'flee'; } }
  /* Thrown off, or kicked, or simply dragged through a hedge. */
  function hurt(p, key, o, n) { p.health = Math.max(24, p.health - n); up(p, 'joy', -4); G.fx('puff', p.x, p.y - 0.4); if (n > 8 && chance(0.22)) { p.sick = Math.max(p.sick || 0, G.S.tick + Math.round(DAY * 0.9)); p.wound = G.S.tick; key += '_bad'; } note(p, key, 'ui_heart', o); }
  function roped(p, t, z, a) {
    var q = K[z.k], big = q.hay >= 0.6, o = slots(t, p, null, { k: q.wild, ks: q.wilds }); z.tries = 0;
    if (!chance(0.6 + 0.3 * p.trait.careful + (G.S.stock.halter >= 1 ? 0.15 : 0) - (big ? 0.12 : 0) - (z.k === 'horse' ? 0.13 : 0))) { z.st = 'sit'; z.n = 0.75; z.next = soon(); startle(t, z); if (big) hurt(p, 'kicked', o, int(4, 12)); else note(p, 'slip', 'cord', o); return; }
    bring(p, t, z, a);
  }
  /* It comes along, and a few others with it: whoever has the one they all follow has them all. */
  function bring(p, t, z, a) {
    var h = herd(t), q = K[z.k], fresh = h.seen[z.k] === undefined, have = mine(t, z.k), need = have.length && !have.some(function (b) { return b.sex === 'm'; }) ? 'm' : have.length && !have.some(function (b) { return b.sex === 'f'; }) ? 'f' : null, n = have.length ? Math.max(1, q.first - 1) : q.first, l = [], i, b, all, first = !book().first[z.k], src = z.band && bandOf(z.band), o;
    if (q.herd) {
      G.removeAnimal(z.id); for (i = 0; i < n; i++) l.push(make(z.k, { sex: i === 0 ? need || 'f' : i === 1 && !need ? 'm' : 'f', born: G.back(i === 0 ? range(1.6, 4) : range(0.3, 1.5)), land: t.id }));
    } else if (src) {
      all = members(src); b = G.beast(z.id); all.sort(function (x, y) { return (y.id === z.id ? 9 : 0) + (need && y.sex === need ? 3 : 0) + y.g.calm - (x.id === z.id ? 9 : 0) - (need && x.sex === need ? 3 : 0) - x.g.calm; });
      if (q.flock) { b = all[0]; if (b.n > 5) { b.n -= 4; l.push(make(z.k, { n: 4, sex: 'f', born: G.back(1), land: t.id, coat: b.coat })); } else l.push(b); }
      else { l = all.slice(0, 1); if (need && l[0] && l[0].sex !== need) { b = all.filter(function (x) { return x.sex === need; })[0]; if (b) l = [b]; } for (i = 0; i < all.length && l.length < n; i++) if (l.indexOf(all[i]) < 0 && (l.length > 1 || all[i].sex !== l[0].sex)) l.push(all[i]); }
    }
    delete h.tame; h.next = Math.round(G.inYears(range(0.5, 1.6))); (h.again = h.again || {})[z.k] = Math.round(G.inYears(z.k === 'dog' ? (have.length ? 12 : 3) : have.length ? 5 : 1.5)); if (!l.length) return; p.herds = (p.herds || 0) + 1;
    l.forEach(function (x, i) { var was = x.band; delete x.band; Object.assign(x, { town: t.id, land: t.id, st: 'led', with: p.id, trust: r2(i ? 0.35 : 0.5), last: x.k === 'sheep' ? { shear: G.back(0.7) } : {}, x: r2(p.x), y: r2(p.y) }); if (was) band(was); if (pal(x).milk && x.sex === 'f' && grownUp(x)) x.last.calf = G.back(range(0.02, 0.12)); });
    touch(); b = l[0]; if (z.k !== 'hen' && z.k !== 'pig') b.own = p.id; christen(t, b, p); a.beasts = l.map(function (x) { return x.id; }); o = slots(t, p, b, { k: q.wild, ks: q.wilds, n: num(l.length) }); storyOf(b, fill(one('came'), o));
    if (fresh) h.seen[z.k] = G.S.tick; if (first) { book().first[z.k] = { t: G.S.tick, by: p.id, byName: p.name, town: t.id }; tell('first_' + z.k, o, 0, { big: true, who: [p.id] }); } else if (fresh) tell('here', Object.assign(o, { k: pal(b).many }), 0, { who: [p.id] }); else if (z.k !== 'dog') tell('again', o, 6, { who: [p.id] });
    up(p, 'joy', 26); note(p, 'got', 'ui_joy', o); G.fx('heart', p.x, p.y - 1.4); house(t); emit('tamed', b, p, t); a.steps.push(toPens(b), ['do', 'herd', 'home']);
  }

  /* ================================================================ every day: milk, eggs, wool, hay */
  G.herdJobs = function (t) {
    var jobs = [], d = G.date(), h = t.herd, l, i, b, n; if (!h) return NONE; l = places();
    for (i = 0; i < l.length; i++) { b = l[i]; if ((b.tended || 0) < d.days && b.beasts && b.beasts.length && !G.folk().some(function (p) { return p.act && p.act.at === b.id; })) jobs.push({ k: 'tend', build: b.id, u: 44 }); }
    if ((d.season === 1 || d.season === 2) && h.need > h.hay && h.need > 1) { n = G.folk().filter(function (p) { return p.act && p.act.type === 'hay'; }).length; if (n < (h.need - h.hay > 26 ? 2 : 1)) jobs.push({ k: 'herd', what: 'hay', u: (d.season === 2 ? 66 : 56) + (h.need > h.hay * 2 ? 6 : 0) }); } return jobs;          // in autumn it is high time
  };
  function inside(b) { return (b.beasts || NONE).map(G.beast).filter(function (x) { return x && x.land === b.town; }); }
  function shearing(b) { return inside(b).filter(function (x) { return pal(x).wool && age(x) > 0.8 && !x.sick && (cold(G.hereTown()) < 0.1 || G.date().season === 1 || G.since((x.last || EMPTY).shear || x.born) > 1.2) && G.since((x.last || EMPTY).shear || x.born) > 0.7; }); }
  function milking(b) { return inside(b).filter(function (x) { var q = pal(x), c = x.last && x.last.calf; return q.milk && x.sex === 'f' && !x.sick && c !== undefined && G.since(c) < q.lact; }); }
  G.tendLabel = function (b) { var l = milking(b), k = l.length ? l[Math.floor(G.hash(b.id, G.date().days, 3) * l.length)] : null; return shearing(b).length ? 'Shearing the sheep' : k ? (k.name && G.hash(b.id, G.date().days, 5) < 0.4 ? 'Milking ' + k.name : 'Milking the ' + (k.k === 'cow' ? 'cows' : k.k === 'goat' ? 'goats' : 'sheep')) : G.date().season === 3 ? 'Bringing hay to the animals' : 'Looking after the animals'; };
  /* The end of a round: what there is to carry home. As much as a pen always gave, and more or less of it, depending on who lives there. */
  G.herdTended = function (p, b) {
    var t = G.hereTown(), L = 2 + Math.floor(G.level('food') / 14), l = inside(b), m = 0, n = 0, wool = 0, eggs = 0, also = {}, s = shearing(b), alone = {}; b.tended = G.date().days; p.carry = null; if (!l.length) return;
    l.forEach(function (x) { alone[x.k] = (alone[x.k] || 0) + 1; }); milking(b).forEach(function (x) { m += pal(x).milk * (0.62 + 1.05 * x.g.milk) * vigor(x) * (0.4 + 0.6 * (x.ate === undefined ? 1 : x.ate)) * (alone[x.k] > 1 ? 1 : 0.8); });
    l.forEach(function (x) { if (x.k === 'hen') eggs += x.n * 0.1; x.trust = r2(Math.min(0.98, x.trust + 0.03 * Math.max(0.1, G.share()))); });
    if (s.length) { s.forEach(function (x) { wool += (1.6 + 4.6 * x.g.wool) * vigor(x) * (G.S.stock.shears >= 1 ? 1.33 : 1) * (grownUp(x) ? 1 : 0.6); x.last.shear = G.S.tick; }); wool = Math.max(1, Math.round(wool)); if (s.length > 2) tell('shorn', slots(t, p, s[0], { n: num(s.length) }), 11, { who: [p.id] }); emit('shorn', s[0], p, t); }
    m *= L / 4.4; n = Math.floor(m) + (chance(m % 1) ? 1 : 0); eggs = Math.floor(eggs) + (chance(eggs % 1) ? 1 : 0); if (wool) also.wool = wool; if (eggs) also.egg = eggs; if (n) p.carry = { id: 'milk', n: n, also: also }; else if (wool) { delete also.wool; p.carry = { id: 'wool', n: wool, also: also }; } else if (eggs) p.carry = { id: 'egg', n: eggs };
    if (chance(0.05 * Math.sqrt(G.share()) + 0.01)) { s = pick(l); if (s.name) { note(p, 'tend', 'ui_heart', slots(t, p, s)); up(p, 'joy', 5); } }
  };
  /* js/40-mind.js: can milk or wool be had here? */
  G.herdGives = function (id) { var l = G.beastsOf(G.hereTown()); return l.some(function (b) { return id === 'wool' ? pal(b).wool : pal(b).milk && b.sex === 'f'; }); };
  G.herdAct = function (p, j) {
    var t = G.hereTown(), b, c, s = null, i, q, tool; if (j.what !== 'hay' || G.age(p) < 12) return null; b = places()[0]; c = b || t.camp;
    for (i = 0; i < 14 && !s; i++) { q = G.acts.spot(c.x + 2, c.y + 1, 9, 3); if (q && [T.GRASS, T.MEADOW, T.DRY].indexOf(G.tileAt(q.x, q.y)) >= 0 && G.wearAt(q.x, q.y) < 40) s = q; } if (!s) return null;
    tool = G.toolFor('reap').id || G.toolFor('cut').id || null; j.done = true; q = G.built('hay_barn')[0] || b; return act('hay', G.pick(['Making hay', 'Cutting grass for the winter', 'Turning the hay in the sun']), [goTo(s), ['craft', 62, tool], q ? G.acts.toBuild(q) : G.acts.toPile(), ['do', 'herd', 'hay']], { skill: 'farm' });
  };

  /* ================================================================ learning to work: a rider, a plow, a cart, two bags
     t.herd.teach = {id, by, next}. A horse throws people off, now and then. */
  function able(b) { return grownUp(b) && !b.sick && !b.with && !(G._.wheels && G._.wheels.planned(b)) && /* promised to a carriage */ !(b.young && b.young.due - G.cal() < DAY * 60) && !(b.ate < 0.35); }
  function lesson(t, h) {
    var l = G.beastsOf(t).filter(function (b) { return b.land === t.id && able(b) && !(b.can >= 1) && b.trust > 0.42 && (b.k === 'horse' || b.k === 'donkey' || (b.k === 'cow' && b.sex === 'm' && (known('plow') || known('cart')) && G.beastsOf(t).filter(function (x) { return x.k === 'cow' && x.can > 0; }).length < 2 + G.folk().length / 14)); }), b, p;
    if (!l.length) return; b = best(l, function (x) { return calm(x) + (x.k === 'horse' ? 0.4 : 0) + (x.can || 0); }); p = person(b.own); if (!p || !fitFor(p, b.k) || p.town !== t.id) p = tamer(t, b.k); if (p) h.teach = { id: b.id, by: p.id, next: G.S.tick + 40 };
  }
  function teachAct(p, t, z) { var b = G.beast(z.id); z.next = G.S.tick + 90; z.tries = (z.tries || 0) + 1; if (!b || b.town !== t.id || b.land !== t.id || b.can >= 1 || z.tries > 6 || !able(b)) { delete t.herd.teach; return null; } return act('train', fill(one(b.k === 'horse' ? 'ride_try' : b.k === 'donkey' ? 'bags_try' : 'yoke_try'), { b: b.name || 'it', a: G.beastTitle(b) }), [toPens(b), ['do', 'herd', 'lead', b.id], ['craft', 54, b.k === 'horse' ? 'cord' : null], ['do', 'herd', 'taught', b.id]], { skill: 'farm', herd: b.k }); }
  function taught(p, t, b) {
    var h = herd(t), z = h.teach, horse = b.k === 'horse', gap, o = slots(t, p, b), safe = 0.5 + calm(b) * 0.4 + (G.S.stock.bridle >= 1 ? 0.12 : 0) + (G.S.stock.saddle >= 1 ? 0.12 : 0) + p.trait.hardy * 0.1; if (!z) return; gap = z.last === undefined ? Math.max(1, passed()) : Math.max(0.5, G.cal() / DAY - z.last); z.last = r2(G.cal() / DAY); z.tries = 0; z.next = soon();
    b.trust = r2(Math.min(0.98, b.trust + 0.03)); if (horse && !chance(safe)) { h.fell = 1; hurt(p, 'thrown', o, int(3, 13)); b.can = r2((b.can || 0) + 0.05); return; }
    b.can = r2(Math.min(1, (b.can || 0) + Math.min(0.5, gap / (horse ? 24 : 14)) * (0.6 + calm(b)))); if (b.can < 1) return; delete h.teach; if (horse && !b.own) b.own = p.id; up(p, 'joy', 16); storyOf(b, fill(one(horse ? 'rode' : 'works'), o)); note(p, horse ? 'riding' : 'pulls', 'ui_joy', o);
    if (horse && book().first.ride === undefined) { book().first.ride = { t: G.S.tick, by: p.id, byName: p.name, town: t.id }; tell('first_ride', o, 0, { big: true, who: [p.id] }); emit('ridden', b, p, t); } else if (!horse && b.k === 'cow' && book().first.yoke === undefined) { book().first.yoke = { t: G.S.tick, by: p.id, byName: p.name, town: t.id }; tell('first_yoke', o, 0, { who: [p.id] }); }
  }

  /* js/40-mind.js asks everybody who is thinking about what to do next: {u: how much they want to, act}, or null, as nearly always. */
  G.herdUrge = function (p, evening, night) {
    var t = G.hereTown(), h = t.herd, z, now = G.S.tick, d = G.date().t, b, l; if (!h || night || p.sick || p.carry || p.guest || p.leaving || p.need.food < 28 || p.need.water < 28) return null; z = h.tame;
    if (z && z.by === p.id && now >= (z.next || 0) && p.need.rest > 18 && (z.k === 'dog' ? d > C.DUSK - 40 : d > 40 && d < C.DUSK - 60)) return { u: 97, act: function (q) { return tameAct(q, t, z); } };
    z = h.teach; if (z && z.by === p.id && now >= (z.next || 0) && d > 40 && d < C.DUSK - 60) return { u: 92, act: function (q) { return teachAct(q, t, z); } };
    if (p.need.joy > 74 || evening || G.age(p) < 5 || (p.beastDay || -9) === G.date().days || G.hash(p.id, now >> 5, 61) > 0.3) return null;          // a good moment with one of them, instead of another one
    l = G.beastsOf(t); if (!l.length) return null; b = best(l.filter(function (x) { return x.land === t.id && !x.with && !x.sick && (x.own === p.id || (x.k === 'dog' && !x.busy) || (x.name && x.trust > 0.5)) && G.dist(whereabouts(x).x, whereabouts(x).y, p.x, p.y) < 40; }), function (x) { return (x.own === p.id ? 3 : 0) + (x.k === 'dog' ? 1.2 : 0) + (p.kids && x.own && p.mom === x.own ? 1 : 0) + G.hash(x.id, p.id, G.date().days); });
    return b ? { u: (100 - p.need.joy) * 0.6 - 3, act: function (q) { return withIt(q, t, b); } } : null;
  };
  function withIt(p, t, b) {
    var s, r; p.beastDay = G.date().days; if (b.k === 'horse' && b.can >= 1 && G.age(p) >= 9 && able(b)) { s = whereabouts(b); s = G.acts.spot(s.x, s.y, 16, 20); r = s && G.acts.spot(s.x, s.y, 14, 20); if (r) return act('ride', b.name ? 'Riding out with ' + b.name : 'Riding out', [toBeast(b), ['do', 'herd', 'mount', b.id], goTo(s), ['pose', 'stand', 14], goTo(r), toPens(b), ['do', 'herd', 'off', b.id], ['do', 'enjoyed', 24]]); }
    if (b.k === 'dog') { s = G.acts.spot(p.x, p.y, 7, 12); return s ? act('dog', fill(one('dog_play'), { b: b.name || 'the dog' }), [toBeast(b), ['do', 'herd', 'lead', b.id], goTo(s), ['pose', 'dance', 26], ['pose', 'sit', 30], ['do', 'herd', 'off', b.id], ['do', 'enjoyed', 16]]) : null; }
    return act('pet', fill(one('with'), { b: b.name || G.beastTitle(b) }), [toBeast(b), ['pose', 'talk', 46], ['do', 'enjoyed', 14]]);
  }

  /* ================================================================ an ox in front of the plow, a horse in front of the cart, a dog on the hunt
     Somebody has decided what to do (js/40-mind.js, G.choose). If there is an animal that could help with it, they fetch it first. */
  var HEAVY = { log: 1, stone: 1, clay: 1, sand: 1, coal: 1, copper_ore: 1, tin_ore: 1, iron_ore: 1, limestone: 1, grain: 1 };
  function idle(t, f) { return best(G.beastsOf(t).filter(function (b) { return b.land === t.id && b.can >= 1 && able(b) && f(b); }), function (b) { return calm(b) + b.g.size * 0.3; }); }
  function atStep(a, f) { for (var i = a.i; i < a.steps.length; i++) if (f(a.steps[i])) return i; return -1; }
  function withBeast(p, a) {
    var t = G.hereTown(), S = G.S, b, i, s, far; if (!a || a.beasts || a.hint || a.deal || a.far || !t || !t.herd || p.guest || p.at || p.leaving || G.age(p) < 13 || !(a.type === 'farm' || a.type === 'gather' || a.type === 'explore' || a.type === 'hunt') || !G.beastsOf(t).length) return a;
    if (a.type === 'farm') {
      i = atStep(a, function (s) { return s[0] === 'do' && s[1] === 'sown'; }); if (i < 0 || !(S.stock.plow >= 1 || (G.owned && G.owned('plow') >= 1))) return a;
      b = idle(t, function (x) { return x.k === 'cow' || (x.k === 'horse' && S.stock.horse_collar >= 1); }) || idle(t, function (x) { return x.k === 'horse'; }); if (!b) return a;
      a.steps.splice(i + 1, 0, ['do', 'herd', 'plowed', a.steps[i][2], b.id]); a.steps.splice(Math.max(a.i, i - 2), 0, toPens(b), ['do', 'herd', 'hitch', b.id]); a.label = 'Plowing with ' + (b.name || G.beastTitle(b, 1)); return a;
    }
    if (a.type === 'gather' && a.gain && HEAVY[a.gain.id] && !a.mate) {
      i = atStep(a, function (s) { return s[0] === 'pick'; }); if (i < 0 || a.gain.n < Math.min(6, G.carryCap(p) - 1) || !(wheels('wagon') || wheels('cart'))) return a; b = idle(t, function (x) { return x.k === 'cow' || x.k === 'donkey' || x.k === 'horse'; }); if (!b) return a;
      s = G.nodeById(a.steps[i][1]); far = s ? G.dist(s.x, s.y, t.camp.x, t.camp.y) : 0; if (far < 8 || (s && s.k === 'digging')) return a; a.steps.splice(Math.max(a.i, i - 1), 0, toPens(b), ['do', 'herd', 'hitch', b.id]); a.label += ', with ' + (b.name || G.beastTitle(b, 1)); return a;
    }
    if (a.type === 'explore') { b = idle(t, function (x) { return x.k === 'horse'; }); i = b ? atStep(a, function (s) { return s[0] === 'go'; }) : -1; if (i < 0) return a; a.steps.splice(i, 0, toPens(b), ['do', 'herd', 'mount', b.id]); a.steps.push(toPens(b), ['do', 'herd', 'off', b.id]); a.label = 'Exploring on ' + (b.name || 'horseback'); return a; }
    if (a.type === 'hunt') {
      i = atStep(a, function (s) { return s[0] === 'stalk'; }); if (i < 0) return a; b = wildGame(t); if (b) { G.S.herds.hunted = (G.S.herds.hunted || 0) + 1; a.steps[i] = ['go', Math.floor(whereabouts(b).x), Math.floor(whereabouts(b).y), 1, 1, 3]; s = atStep(a, function (s) { return s[0] === 'do' && s[1] === 'shoot'; }); if (s > 0) a.steps[s] = ['do', 'herd', 'shot', b.id]; a.label = 'Hunting ' + G._.anBeast(K[b.k].wild); if (a.gain) a.gain = { id: 'meat', n: 6 }; }
      b = best(G.beastsOf(t).filter(function (x) { return x.k === 'dog' && x.land === t.id && able(x); }), function (x) { return (x.own === p.id ? 1 : 0) + x.trust; }); if (b && G.dist(whereabouts(b).x, whereabouts(b).y, p.x, p.y) < 34) { a.steps.splice(i, 0, toBeast(b), ['do', 'herd', 'lead', b.id]); }
    }
    return a;
  }
  var TAKES = { log: 44, stone: 13, clay: 14, sand: 10, coal: 24, copper_ore: 30, tin_ore: 30, iron_ore: 32, limestone: 14, grain: 10 };          // ticks for one of them by hand, as in js/40-mind.js: a load has to fit into an afternoon
  function power(id) { var r = id === 'log' ? 'fell' : id === 'grain' ? 'reap' : id === 'clay' || id === 'sand' ? 'dig' : 'mine', k, g; for (k in G.NODE) { g = G.NODE[k].gives[id]; if (g && g.role) { r = g.role; break; } } return G.toolFor(r).power || 0.7; }
  function wheels(id) { return G.S.stock[id] >= 1 || (G.owned && G.owned(id) >= 1); }
  /* Once in a while it is one of the wild ones. Not the band somebody is sitting with. */
  function wildGame(t) {
    var z = t.herd && t.herd.tame, l; if (!chance(0.02)) return null; l = book().bands.filter(function (q) { return q.land === t.id && K[q.k].meat && !(z && z.band === q.id) && G.dist(q.x, q.y, t.camp.x, t.camp.y) < 44; }); if (!l.length) return null; l = members(pick(l)); return l.length > 1 ? pick(l) : null;
  }
  G.houndHelps = function (p) { return !!(p.act && p.act.beasts && p.act.beasts.some(function (id) { var b = G.beast(id); return b && b.k === 'dog'; })); };
  /* How much goes into one load: a cart takes about fifteen, a wagon more. */
  function load(b) { return Math.round((wheels('wagon') ? 20 : 13) * (0.8 + 0.4 * b.g.size) * (b.k === 'donkey' ? 0.7 : b.k === 'horse' && !(G.S.stock.horse_collar >= 1) ? 0.8 : 1)); }
  G._.mounted = function (p) { var b = p.ride && G.beast(p.ride); return b && b.with === p.id ? 1.9 + 0.8 * b.g.fast + (G.S.stock.saddle >= 1 ? 0.15 : 0) : 1; };

  /* ================================================================ the steps
     js/40-mind.js: ['herd', 'sit', how long, with what in the hand] goes on until it returns 1, ['do', 'herd', what, ...] happens at once. */
  G.herdStep = function (p, a, s) {
    if (s[1] !== 'sit') return 1; p.pose = 'sit'; p.tool = s[3]; if (a.n === 8) p.say = { icon: s[3] === 'bone' ? 'bone' : 'grain', until: G.soon(40), kind: 'think' }; return ++a.n >= s[2] ? 1 : 0;
  };
  function lead(b, p, st, a) { b.with = p.id; b.st = st; delete b.tied; (a.beasts = a.beasts || []).push(b.id); if (st === 'ridden') p.ride = b.id; touch(); }
  G.herdDo = function (p, a, s) {
    var t = G.hereTown(), h = herd(t), z = h.tame, w = s[2], b = s[3] ? G.beast(s[3]) : null, i, f, q;
    if (w === 'watched') { if (!z || z.by !== p.id) return 1; z.tries = 0; z.st = 'sit'; z.next = soon(); note(p, 'watched', 'ui_star', slots(t, p, null, { k: K[z.k].wild, ks: K[z.k].wilds })); up(p, 'joy', 6); return 1; }
    if (w === 'sat') { if (z && z.by === p.id) sat(p, t, z); return 1; }
    if (w === 'rope') { if (z && z.by === p.id) roped(p, t, z, a); return 1; }
    if (w === 'home') { (a.beasts || NONE).map(G.beast).forEach(function (x) { if (x) free(x); }); delete a.beasts; return 1; }
    if (w === 'hay') { i = (G.toolFor('reap').id ? 20 : G.toolFor('cut').id ? 15 : 10) * (0.85 + (p.skill.farm || 0) / 250) * (wheels('cart') ? 1.2 : 1); h.hay = r2(h.hay + i); if (p.skill) p.skill.farm = Math.min(100, (p.skill.farm || 0) + 0.6 * Math.max(0.05, G.share())); return 1; }
    if (w === 'taught') { if (b) { taught(p, t, b); if (b.with === p.id) free(b); } return 1; }
    if (w === 'plowed') { f = G.byId(G.S.builds, s[3]); b = G.beast(s[4]); if (b && b.with === p.id && f) { f.ox = b.k === 'horse' && !(G.S.stock.horse_collar >= 1) ? 1.3 : 1.5; free(b); tell('plowed', slots(t, p, b), 13, { who: [p.id] }); } return 1; }
    if (w === 'mount' || w === 'lead' || w === 'hitch') {
      if (!b || b.with || b.land !== t.id || b.town !== t.id || b.sick) return 1; lead(b, p, w === 'mount' ? 'ridden' : w === 'lead' ? 'led' : 'pulling', a);
      if (w === 'hitch' && a.gain) { a.haul = load(b); q = Math.min(a.haul, Math.floor(200 * 1.4 * Math.max(0.6, power(a.gain.id)) / (TAKES[a.gain.id] || 24))); for (i = a.i + 1; i < a.steps.length; i++) if (a.steps[i][0] === 'pick') a.steps[i][3] = Math.max(a.steps[i][3], q); a.gain.n = Math.max(a.gain.n, q); } return 1;
    }
    if (w === 'saddle') { if (b && !b.with && b.land === t.id) lead(b, p, 'ridden', a); return 1; }
    if (w === 'off') { if (b && b.with === p.id) free(b); return 1; }
    if (w === 'gather') { (book().out.filter(function (r) { return r.trip === s[3]; })[0] || { ids: [] }).ids.map(G.beast).forEach(function (x) { if (x && !x.with && x.land === t.id) lead(x, p, 'led', a); }); return 1; }
    if (w === 'shot') { if (!b || b.st !== 'wild' || b.mood) return -1; w = G.chance(0.45 + p.skill.hunt * 0.004 + (G.houndHelps(p) ? 0.1 : 0)); if (G._.wildShot) G._.wildShot(p, b, G.toolFor('hunt').id, w); if (!w) return G._.wildTurns && G._.wildTurns(b, p) ? 1 : -1; q = pal(b); p.carry = { id: 'meat', n: Math.round(q.meat * (0.6 + 0.8 * b.g.size)), also: { hide: q.hide, bone: 2 } }; G.fx('puff', b.x, b.y); gone(b, 'gone', p); return 1; }
    if (w === 'rustle') return rustle(p, t, b);
    return 1;
  };

  /* ================================================================ on the road
     Whoever sets out takes a horse, if there are enough of them: two to three times as fast (js/48-voyage.js). Traders load a donkey or a wagon and carry twice as much. Whoever leaves for good takes along what is theirs, and
     two or four of the others. S.herds.out = [{trip, home, to, ids, crew, who: {person: horse}, v: how much faster, here: the town they are in, 0 on the road, good: they are not coming back, sell, stolen}] */
  function party(id) { var l = (G.S.herds && G.S.herds.out) || NONE, i; for (i = 0; i < l.length; i++) if (l[i].trip === id) return l[i]; return null; }
  G.tripRide = function (t) { var r = party(t.id); return r && r.on ? r.v : 1; };
  /* How much faster n people from a town would be on horseback, if there are horses for them: js/48-voyage.js weighs a ride against a boat. */
  G.mountsFor = function (t, n) { var l = G.beastsOf(t).filter(function (b) { return b.k === 'horse' && b.land === t.id && !b.with && !b.sick && b.can >= 1 && able(b); }); return l.length && l.length * 2 >= n ? pace(t, l.slice(0, n), n) : 1; };
  function fitOut(t) {
    var home = town(t.home), crew = t.crew.map(person).filter(Boolean), walk = t.legs.every(function (l) { return !l.sea; }), here = G.beastsOf(home).filter(function (b) { return b.land === home.id && !b.with && !b.sick && !(b.young && b.young.due - G.cal() < DAY * 40); }), work = here.filter(function (b) { return b.can >= 1 && able(b); }), horses, pull, r, l, i, k;
    r = { trip: t.id, home: home.id, to: t.to || 0, ids: [], crew: t.crew.slice(), who: {}, v: 1, here: home.id };
    if (t.why === 'settle' || t.why === 'move' || t.left) {
      r.good = 1; l = here.filter(function (b) { return b.own && t.crew.indexOf(b.own) >= 0; }).slice(0, 5); if (crew.length > 2) ['goat', 'sheep', 'cow', 'pig', 'dog'].forEach(function (k) { var a = here.filter(function (b) { return b.k === k && !b.own && l.indexOf(b) < 0; }), f, m; if (l.length > 6 || a.length < 4) return; f = a.filter(function (b) { return b.sex === 'f' && grownUp(b); })[0]; m = a.filter(function (b) { return b.sex === 'm'; }).pop(); if (f && m) l.push(f, m); });
      r.ids = l.map(function (b) { return b.id; });
    } else if (walk && crew.length) {
      horses = work.filter(function (b) { return b.k === 'horse'; }).sort(function (a, b) { return b.g.fast - a.g.fast; });
      if (t.why === 'trade') {
        pull = work.filter(function (b) { return b.k === 'cow' || b.k === 'horse'; }); k = inTown(home, function () { return wheels('wagon'); }) && pull.length > 1 ? pull.slice(0, 2) : work.filter(function (b) { return b.k === 'donkey'; }).slice(0, 2);
        if (k.length) { r.ids = k.map(function (b) { return b.id; }); r.pack = k[0].k === 'donkey' ? 'bags' : 'wagon'; r.v = k.every(function (b) { return b.k === 'horse'; }) ? 1.5 : 1.05; for (i in t.cargo) { l = Math.min(t.cargo[i], Math.floor((home.stock[i] || 0) * 0.35)); if (l > 0 && G.item(i) && (G.RAW[i] || G.item(i).food)) { t.cargo[i] += l; home.stock[i] -= l; if (!(home.stock[i] > 0)) delete home.stock[i]; } } }
        l = offer(home, town(t.to)); if (l.length) { r.sell = l.map(function (b) { return b.id; }); r.ids = r.ids.concat(r.sell); r.v = Math.min(r.v, 1); }
      }
      if (!r.ids.length && horses.length * 2 >= crew.length && crew.every(function (p) { return G.age(p) >= 6; })) { horses = horses.slice(0, crew.length); horses.forEach(function (b, i) { r.who[crew[i].id] = b.id; r.ids.push(b.id); }); r.v = pace(home, horses, crew.length); }
    }
    if (walk && G.hitchUp) G.hitchUp(t, r, home, crew, work);                    // in a carriage, a chariot, a sleigh: js/29-wheels.js
    book().out.push(r); return r;
  }
  function pace(home, l, n) { var f = l.reduce(function (s, b) { return s + b.g.fast; }, 0) / l.length, K = home.stock; return r2((1.95 + 0.9 * f + (K.saddle >= 1 ? 0.15 : 0) + (K.bridle >= 1 ? 0.1 : 0)) * (l.length < n ? 0.85 : 1)); }          // two on one horse are slower
  /* js/48-voyage.js, G.leaveAct: first to the horses, and then to the edge of the town. */
  function saddleUp(p, a) {
    var w = G.boardUp ? G.boardUp(p, a) : null; if (w) return w;                 // they have a place in something on wheels: js/29-wheels.js
    var t = G.trip(p.leaving), r, b, i, more; if (!t || t.why === 'fray' || !a.steps.length || a.beasts || !Array.isArray(G.S.beasts)) return a; r = party(t.id) || (t.st === 'gather' ? fitOut(t) : null); if (!r || !r.ids.length || G.age(p) < 6) return a; r.tries = r.tries || {}; if ((r.tries[p.id] = (r.tries[p.id] || 0) + 1) > 2) return a;
    b = r.who[p.id] && G.beast(r.who[p.id]); if (b) { if (b.land !== p.town || (b.with && b.with !== p.id)) return a; if (b.with !== p.id) a.steps.unshift(toBeast(b), ['do', 'herd', 'saddle', b.id]); return a; }
    i = r.crew.map(person).filter(function (q) { return q && !r.who[q.id] && G.age(q) >= 12; })[0]; if (!i || i.id !== p.id) return a; more = r.ids.map(G.beast).filter(function (x) { return x && !x.with && x.land === p.town && x.st !== 'ridden'; }); if (more.length) a.steps.unshift(toBeast(more[0]), ['do', 'herd', 'gather', t.id]); return a;
  }
  /* Where the parties are. Five times in a while is enough. */
  function parties() {
    var l = (G.S.herds && G.S.herds.out) || NONE, i, r, t, crew, p, on; for (i = l.length - 1; i >= 0; i--) {
      r = l[i]; t = G.trip(r.trip); if (G.mine && !G.owns(t ? G.tripAt(t) : 0)) continue; crew = r.crew.map(person).filter(Boolean); if (!t) { l.splice(i, 1); over(r, crew); continue; } if (!crew.length) continue; on = crew.every(function (q) { return q.at === t.id; }); p = crew[0]; if (r.here && !on) r.ids.forEach(function (id) { var b = G.beast(id), q = b && b.land && person(b.with); if (q && q.at === t.id) { b.land = 0; touch(); } });          // they leave with whoever leads them
      if (on && r.here) setOut(r, t, crew); else if (!r.here && !on && !crew.some(function (q) { return q.at === t.id; })) arrive(r, t, crew);
    }
  }
  function setOut(r, t, crew) {
    var from = r.here, n = 0; r.here = 0; r.tries = {};
    r.ids = r.ids.filter(function (id) {
      var b = G.beast(id), p; if (!b) return false; p = person(b.with);
      if (!p || p.at !== t.id) { if (b.with) free(b); if (from === r.home) { dropped(r, id); if (!b.land) home(b); return false; } b.with = crew[0].id; }          // nobody has fetched it, so it stays at home; but nothing is left behind in a strange town
      if (b.st === 'ridden') n++; else b.st = 'away'; b.land = 0; delete b.tied; return true;
    });
    r.on = n ? n * 2 >= crew.length : !!(r.pack && r.ids.length); touch();
  }
  function dropped(r, id) { for (var k in r.who) if (r.who[k] === id) delete r.who[k]; }
  function arrive(r, t, crew) {
    var p = crew[0], o = town(p.town), i = 0; r.here = p.town; r.on = 0; r.ids.map(G.beast).forEach(function (b) { if (!b) return; free(b); b.land = p.town; b.x = r2(p.x + (i % 3) * 0.7 - 0.7); b.y = r2(p.y + 0.6 + (i > 2 ? 0.6 : 0)); b.tied = [Math.floor(p.x), Math.floor(p.y)]; i++; }); touch();
    if (r.sell && o && o.id !== r.home) sold(r, t, o, p);
  }
  /* The journey is over, or nobody is left of those who went on it. */
  function over(r, crew) {
    var p = crew.filter(function (q) { return !q.at; })[0], place = p ? p.town : 0, h = town(r.home) || G.S.towns[0], i = 0; r.ids.map(G.beast).forEach(function (b) {
      var q; if (!b) return; free(b); delete b.tied; if ((r.stolen || NONE).indexOf(b.id) >= 0) { b.town = r.home; b.own = 0; storyOf(b, fill(one('taken'), slots(h, p, b))); emit('stolen', b, p, h); } else if (r.good && place) { b.town = place; }
      q = town(b.town) || h || G.S.towns[0]; b.land = q.id; if (p && place === q.id) { b.x = r2(p.x + (i % 3) * 0.6 - 0.6); b.y = r2(p.y + 0.5); } else { b.x = q.camp.x + 1; b.y = q.camp.y + 2; if (!crew.length && !i) { storyOf(b, fill(one('alone_s'), slots(q, null, b))); tell('alone', slots(q, null, b), 3); } } i++;
    }); touch(); if (r.good && place && i && place !== r.home && !r.told) { r.told = 1; tell('along', slots(town(place), p, G.beast(r.ids[0]), { n: num(i) }), 4); }
  }

  /* ================================================================ from one town to the other
     A ram is worth a great deal to whoever has none. What is spare here and missing there goes along with the traders. */
  function offer(a, b) {
    var l = [], w, h; if (!b || !b.camp || !chance(0.7)) return l; h = herd(b); w = inTown(b, function () { return G.folk().length > 5 ? { n: wants(b), pens: places().length, z: G.climateOf ? G.climateOf(b).zone : 'mild' } : null; }); if (!w) return l;
    KEYS.slice().reverse().some(function (k) {
      var all, there = mine(b, k), f, m, need; if (k === 'hen' || l.length || (k !== 'dog' && !w.pens) || !(w.n[k] >= 1)) return false; all = mine(a, k).filter(function (x) { return x.land === a.id && !x.own && !x.with && !x.young && !x.sick && age(x) > 0.4; }); if (mine(a, k).length < 4 || !all.length) return false;
      f = all.filter(function (x) { return x.sex === 'f'; })[0]; m = all.filter(function (x) { return x.sex === 'm'; })[0]; need = !there.length ? 'both' : !there.some(function (x) { return x.sex === 'm'; }) ? 'm' : !there.some(function (x) { return x.sex === 'f'; }) ? 'f' : there.reduce(function (n, x) { return n + (x.thin || 0); }, 0) / there.length > 0.15 ? 'm' : null;
      if (need === 'both') { if (f) l.push(f); if (m) l.push(m); } else if (need === 'm' && m) l.push(m); else if (need === 'f' && f) l.push(f); return l.length > 0;
    }); return l;
  }
  function sold(r, t, o, p) {
    var h = town(r.home), l = r.sell.map(G.beast).filter(function (b) { return b && r.ids.indexOf(b.id) >= 0; }), k, n, tie; delete r.sell; if (!l.length) return; r.ids = r.ids.filter(function (id) { return !l.some(function (b) { return b.id === id; }); });
    l.forEach(function (b) { b.town = o.id; b.own = 0; delete b.tied; b.trust = r2(b.trust * 0.85); storyOf(b, fill(one('bought'), slots(h, p, b))); var hh = herd(o); if (hh.seen[b.k] === undefined) hh.seen[b.k] = G.S.tick; emit('sold', b, p, o); }); touch(); inTown(o, function () { house(o); });
    k = best(Object.keys(o.stock).filter(function (id) { return G.RAW[id] && o.stock[id] >= 10; }), function (id) { return o.stock[id] / (1 + (h.stock[id] || 0)); }); if (k) { n = Math.min(10, Math.floor(o.stock[k] * 0.3)); o.stock[k] -= n; t.cargo[k] = (t.cargo[k] || 0) + n; }
    tie = G.tie ? G.tie(h, o) : null; if (tie && tie.warmth !== undefined) tie.warmth = clamp(tie.warmth + 2, 0, 100); tell('sold', slots(o, p, l[0], { h: low(h), k: l.length > 1 ? 'two ' + pal(l[0]).many : G.beastTitle(l[0]) }), 4, { who: [p.id] });
  }
  /* A dog barks when somebody comes at night: js/49-thieves.js, js/49-war.js. How much of a watch it is, 0 to 1. */
  G.barks = function (t) { var n = G.beastsOf(t).filter(function (b) { return b.k === 'dog' && b.land === t.id && grownUp(b) && !b.sick; }).length; return Math.min(1, n * 0.5); };
  /* A war that has been won: they drive off one or two. */
  G.on('war', function (e) {
    var t = e && e.trip, r, l, o; if (!t || !t.fight || !Array.isArray(G.S.beasts)) return; r = party(t.id); if (e.what === 'fight' && r) t.crew.forEach(function (id) { if (r.who[id] && t.fight.hp[id] > 0) t.fight.hp[id] += 14; });          // riders are harder to reach
    if (e.what !== 'fought' || e.won !== 'a' || !t.to) return; o = town(t.to); l = G.beastsOf(o).filter(function (b) { return b.land === o.id && !b.with && b.k !== 'dog' && !pal(b).flock; }).sort(function (a, b) { return pal(b).hay - pal(a).hay; }).slice(0, chance(0.5) ? 2 : 1); if (!l.length) return; if (!r) book().out.push(r = { trip: t.id, home: t.home, to: t.to, ids: [], crew: t.crew.slice(), who: {}, v: 1, here: o.id });
    r.stolen = (r.stolen || []).concat(l.map(function (b) { return b.id; })); r.ids = r.ids.concat(r.stolen); r.tries = {}; tell('driven', slots(o, null, l[0], { h: low(town(t.home)), n: num(l.length) }), 0, { big: false });
  });
  /* js/49-meeting.js: whoever drove them off has been caught on the road. They go home with the band m, or are there already. */
  G.beastsBack = function (t, m, h) {
    var r = party(t.id), l, o; if (!r || !r.stolen || !r.stolen.length) return; l = r.stolen.map(G.beast).filter(Boolean); r.ids = r.ids.filter(function (id) { return r.stolen.indexOf(id) < 0; }); delete r.stolen;
    if (m) { o = party(m.id); if (!o) book().out.push(o = { trip: m.id, home: m.home, to: 0, ids: [], crew: m.crew.slice(), who: {}, v: 1, here: 0, on: 0 }); }
    l.forEach(function (b) { if (o) { o.ids.push(b.id); b.with = m.crew[0]; b.st = 'away'; b.land = 0; } else { free(b); b.land = h.id; b.x = h.camp.x + 1; b.y = h.camp.y + 2; } }); touch();
  };
  /* A wedding: somebody gives them a lamb. */
  G.on('love', function (e) { var a = e && e.a, t = a && town(a.town), b; if (!t || !Array.isArray(G.S.beasts) || a.town !== e.b.town || !chance(0.3)) return; b = G.beastsOf(t).filter(function (x) { return !x.own && !x.name && !x.with && x.land === t.id && (x.k === 'sheep' || x.k === 'goat' || x.k === 'cow') && age(x) < 2; })[0]; if (!b || mine(t, b.k).length < 4) return; b.own = a.id; christen(t, b, a); storyOf(b, fill(one('gift_s'), slots(t, a, b, { q: e.b.name }))); tell('gift', slots(t, a, b, { q: e.b.name }), 9, { who: [a.id, e.b.id] }); });

  /* ================================================================ where they stand
     In the town one is looking at they walk, graze and lie down, tick by tick. Everywhere else they are only put where they would be, now and then. Nothing that matters depends on it: chance here comes from the place and the
     hour (G.hash), and not from the stream. */
  var SLOT = 150, TAU = 6.2832;
  function hidden(v) { return { value: v, writable: true, enumerable: false, configurable: true }; }
  function live(b) { if (b.pose === undefined) Object.defineProperties(b, { px: hidden(b.x), py: hidden(b.y), face: hidden(G.hash(b.id, 1, 2) < 0.5 ? -1 : 1), pose: hidden('stand'), go: hidden(null) }); return b; }
  function indoors(t) { return G.isNight() || (G.date().season === 3 && cold(t) > 0.25) || /storm|blizzard/.test(G.S.sky.kind); }
  function sown(s) { return G.built('field').some(function (f) { return s.x > f.x - 0.4 && s.x < f.x + f.w + 0.4 && s.y > f.y - 0.2 && s.y < f.y + f.h + 0.3; }); }          // nobody lets a goat into the grain
  function spotOf(b, t, slot, inn) {
    var q = b.band && bandOf(b.band), pen, x, y, r0, r1, i, a, r; if (b.tied) { x = b.tied[0] + 0.5; y = b.tied[1] + 0.5; r0 = 0.5; r1 = 1.7; } else if (q) { x = q.x + 0.5; y = q.y + 0.5; r0 = 0.3; r1 = b.id === q.lead ? 1.8 : 3.4; }
    else if (b.k === 'dog') { q = G.built('campfire')[0] || t.camp; x = q.x + 0.5; y = q.y + 0.5; r0 = 1; r1 = inn ? 1.9 : 5.5; }
    else {
      pen = b.pen && G.byId(G.S.builds, b.pen); if (!pen) { x = t.camp.x + 0.5; y = t.camp.y + 0.5; r0 = 2.4; r1 = 5; } else if (inn || b.sick) return { x: pen.x + 0.6 + G.hash(b.id, pen.id, 1) * (pen.w - 1.2), y: pen.y + 0.8 + G.hash(b.id, pen.id, 2) * (pen.h - 1.1), pen: pen };
      else { x = pen.x + pen.w / 2; y = pen.y + pen.h / 2; r0 = pen.w * 0.5; r1 = r0 + (b.k === 'hen' ? 1.4 : 3.4); }
    }
    for (i = 0; i < 7; i++) { a = G.hash(b.id, slot, i) * TAU; r = r0 + G.hash(b.id, slot, i + 20) * (r1 - r0); q = { x: G.wrapX(x + Math.cos(a) * r), y: y + Math.sin(a) * r * 0.8, pen: pen }; if (G.canStand(Math.floor(q.x), Math.floor(q.y)) && !sown(q)) return q; } return { x: x, y: pen ? pen.y + pen.h + 0.5 : y, pen: pen };
  }
  function slotOf(b, now) { return Math.floor((now * G.steps() + b.id * 37) / SLOT); }          // for how many steps they stay at one place
  function restful(b, slot, inn) { var h = G.hash(b.id, slot, 77); return inn && !b.band ? (b.k === 'horse' && h < 0.7 ? 'stand' : h < 0.8 ? 'lie' : 'stand') : G.isNight() ? (h < 0.6 ? 'lie' : 'stand') : h < 0.58 ? 'graze' : h < 0.84 ? 'stand' : 'lie'; }
  function put(b, t, now) {
    var p = b.with && person(b.with), s, inn; if (p) { if (!p.at && p.town === t.id) { b.x = r2(p.x); b.y = r2(p.y); } b.px = b.x; b.py = b.y; b.go = null; return; }
    inn = indoors(t); s = spotOf(b, t, slotOf(b, now), inn); b.x = b.px = r2(s.x); b.y = b.py = r2(s.y); b.go = null; b.pose = restful(b, slotOf(b, now), inn); if (!b.band) b.st = inn && s.pen && s.pen.k === 'stable' ? 'stable' : 'pasture';
  }
  function passes(x, y, pen) { x = Math.floor(x); y = Math.floor(y); return G.canStand(x, y) || (pen && x >= pen.x && x < pen.x + pen.w && y >= pen.y && y < pen.y + pen.h); }
  function stride(b, t, now) {
    var p, g, slot, inn, dx, dy, d, v, nx, ny, gap; b.px = b.x; b.py = b.y;
    if (b.with) {
      p = person(b.with); if (!p || p.at || p.town !== t.id) return; dx = G.dx(b.x, p.x); dy = p.y - b.y; d = Math.sqrt(dx * dx + dy * dy); if (Math.abs(dx) > 0.05) b.face = dx < 0 ? -1 : 1; if (b.st === 'ridden') { b.x = r2(p.x); b.y = r2(p.y); if (p.dir === 2) b.face = -1; if (p.dir === 3) b.face = 1; b.pose = d > 0.02 ? 'run' : 'stand'; return; }
      gap = 0.95 + (p.act && p.act.beasts ? Math.max(0, p.act.beasts.indexOf(b.id)) * 0.45 : 0); if (d > 14) { b.x = r2(p.x); b.y = r2(p.y); } else if (d > gap) { v = Math.min(d - gap, 0.6); b.x = r2(G.wrapX(b.x + dx / d * v)); b.y = r2(b.y + dy / d * v); b.pose = 'walk'; } else b.pose = 'stand'; return;
    }
    inn = indoors(t); slot = slotOf(b, now); g = b.go; if (!g || g.slot !== slot || g.inn !== inn) { g = b.go = spotOf(b, t, slot, inn); g.slot = slot; g.inn = inn; if (!b.band) b.st = inn && g.pen && g.pen.k === 'stable' ? 'stable' : 'pasture'; }
    if (b.band && (G.beat() + b.id) % 7 === 0 && !g.run) flee(b, t, g, now);
    if (g.way) { if (g.i >= g.way.length) g.way = null; else { nx = g.way[g.i] + 0.5; ny = g.way[g.i + 1] + 0.5; } } if (!g.way) { nx = g.x; ny = g.y; } dx = G.dx(b.x, nx); dy = ny - b.y; d = Math.sqrt(dx * dx + dy * dy);
    v = g.run ? 0.15 : b.k === 'hen' ? 0.03 : G.dist(b.x, b.y, g.x, g.y) > 6 ? 0.11 : 0.045; if (d <= v + 0.01) { if (g.way) { g.i += 2; return; } if (d > 0) { b.x = r2(nx); b.y = r2(ny); } g.run = 0; b.pose = g.held && b.town ? 'stand' : restful(b, slot, inn); return; }
    dx = dx / d * v; dy = dy / d * v; if (Math.abs(dx) > 0.004) b.face = dx < 0 ? -1 : 1;
    if (!passes(G.wrapX(b.x + dx), b.y + dy, g.pen)) {
      if (passes(G.wrapX(b.x + (dx < 0 ? -v : v)), b.y, g.pen) && Math.abs(G.dx(b.x, nx)) > 0.3) { dy = 0; dx = dx < 0 ? -v : v; } else if (passes(b.x, b.y + (dy < 0 ? -v : v), g.pen) && Math.abs(ny - b.y) > 0.3) { dx = 0; dy = dy < 0 ? -v : v; }
      else if (!g.tried && !b.band) { g.tried = 1; g.way = G.path(Math.floor(b.x), Math.floor(b.y), g.inn && g.pen ? { x: g.pen.x, y: g.pen.y, w: g.pen.w, h: g.pen.h, near: 1 } : { x: Math.floor(g.x), y: Math.floor(g.y), w: 1, h: 1, near: 0 }); g.i = 0; if (!g.way) { b.x = b.px = r2(g.x); b.y = b.py = r2(g.y); } return; } else { if (b.town) { b.x = b.px = r2(g.x); b.y = b.py = r2(g.y); } else { g.x = b.x; g.y = b.y; g.held = 1; } return; }
    }
    b.x = r2(G.wrapX(b.x + dx) + (dx > 0 ? 0.001 : -0.001)); b.y = r2(b.y + dy + (dy > 0 ? 0.001 : -0.001)); b.pose = g.run ? 'run' : 'walk';
  }
  /* The wild ones run from people. Not from the one who sits there every day. */
  function flee(b, t, g, now) {
    var q = bandOf(b.band), z = t.herd && t.herd.tame, l, i, p, d, a, x, y; if (!q) return; l = G.folk(); for (i = 0; i < l.length; i++) { p = l[i]; if (p.in || (z && z.by === p.id && z.band === q.id && !(q.shy > now))) continue; d = G.dist(p.x, p.y, b.x, b.y); if (d < 3.6 || (q.shy > now && d < 9)) break; p = null; } if (!p || i >= l.length) return;
    a = Math.atan2(b.y - p.y, G.dx(p.x, b.x)) + (G.hash(b.id, now, 5) - 0.5); x = G.wrapX(b.x + Math.cos(a) * 5); y = b.y + Math.sin(a) * 4; if (G.canStand(Math.floor(x), Math.floor(y))) { g.x = r2(x); g.y = r2(y); g.run = 1; }
  }
  function holds(b) { var p = person(b.with), r; if (!p) return false; if (G.carHolds && G.carHolds(b)) return true; r = (p.at || p.leaving) && party(p.at || p.leaving); return !!(r && r.ids.indexOf(b.id) >= 0) || !!(p.act && p.act.beasts && p.act.beasts.indexOf(b.id) >= 0); }
  /* Nobody is lost: whoever let go of the rope, for whatever reason, the animal finds its way home. */
  function audit() {
    index().busy.slice().forEach(function (b) { var r, q; if (!G.owns(b.land) || holds(b)) return; if (b.land) { free(b); return; } r = ((G.S.herds && G.S.herds.out) || NONE).filter(function (r) { return r.ids.indexOf(b.id) >= 0; })[0]; q = r && r.crew.map(person).filter(function (p) { return p && p.at === r.trip; })[0]; if (q) { if (b.st === 'ridden') b.st = 'away'; b.with = q.id; touch(); } else if (!r) home(b); });
  }
  function home(b) { var t = town(b.town) || G.S.towns[0]; free(b); delete b.tied; b.town = b.town && t.id; b.land = t.id; b.x = t.camp.x + 1; b.y = t.camp.y + 2; touch(); }
  function herdsTick(t) {
    var S = G.S, now = S.tick, l, i, seen; if (!t || !Array.isArray(S.beasts)) return; if (now % 5 === 2 && t === (G.mine ? G.mine.first : S.towns[0])) { audit(); parties(); if (now % 10 === 2) { if (S.trips && S.trips.length) raiders(); wakers(); } } l = G._.beastsAt(t); if (!l.length) return;
    if (t.wild && t.wild.mad && (i = G.beast(t.wild.mad)) && i.land === t.id) try { live(i); i.px = i.x; i.py = i.y; G._.wildBeast(i); } catch (e) { G.fault(e, i.k); }          // one of the wild ones has lowered its head: js/29-wild.js
    seen = t.id === G.focus; if (!seen && (now + t.id) % 40) return; for (i = 0; i < l.length; i++) try { if (l[i].mood || l[i].goal) continue; live(l[i]); if (seen) stride(l[i], t, now); else put(l[i], t, now); } catch (e) { G.fault(e, l[i].k); }
  }
  var plainTick = G.animalsTick; G.animalsTick = function () { plainTick(); herdsTick(G.hereTown()); };

  /* ================================================================ in a saved world
     Every one of them is written down as one short row, and whatever is not the same for all of them in a small box at its end: two hundred animals in about thirty KB. js/50-sim.js, G.pack and G.unpack. */
  var STATES = ['wild', 'pasture', 'stable', 'led', 'ridden', 'pulling', 'away'], ROW = { id: 1, k: 1, sex: 1, born: 1, mom: 1, dad: 1, coat: 1, g: 1, town: 1, own: 1, land: 1, x: 1, y: 1, st: 1, trust: 1 };
  function two(v) { v = Math.round(v * 100); return (v < 10 ? '0' : '') + v; }
  G.packHerds = function (l) { return l.map(function (b) { try { return row(b); } catch (e) { G.fault(e, 'an animal, written down'); return null; } }).filter(Boolean); };          // one that cannot be written down must not keep the whole world from being saved
  function row(b) {
      var o = {}, v, n = 0; if (Array.isArray(b)) return b; Object.keys(b).sort().forEach(function (k) { v = b[k]; if (ROW[k] || v === undefined || v === null || v === 0 || v === '' || (typeof v === 'object' && !Object.keys(v).length)) return; o[k] = v; n++; });          // always in the same order, so that a world opened and saved again is the same text
      v = [b.id, KEYS.indexOf(b.k), b.sex === 'm' ? 1 : 0, Math.round(b.born), b.mom, b.dad, b.coat.map(function (c) { return c.join(''); }).join(''), GENES.map(function (g) { return two(b.g[g]); }).join(''), b.town, b.own, b.land, r2(b.x), r2(b.y), STATES.indexOf(b.st), b.trust]; if (n) v.push(o); return v;
  }
  G.unpackHerds = function (l) { return l.map(function (a) { try { return beast(a); } catch (e) { G.fault(e, 'an animal, read again'); return null; } }).filter(Boolean); };
  function beast(a) {
      var b, g = {}, i; if (!Array.isArray(a)) return a; for (i = 0; i < 5; i++) g[GENES[i]] = +a[7].substr(i * 2, 2) / 100; b = { id: a[0], k: KEYS[a[1]], sex: a[2] ? 'm' : 'f', born: a[3], mom: a[4], dad: a[5], coat: [0, 2, 4].map(function (i) { return [+a[6][i], +a[6][i + 1]]; }), g: g, town: a[8], own: a[9], land: a[10], x: a[11], y: a[12], st: STATES[a[13]] || 'pasture', trust: a[14] };
      if (b.town) b.last = {}; return Object.assign(b, a[15] || {});
  }

  /* ================================================================ worlds from before, and worlds that have just begun
     Every pen gets two to four animals that fit the climate, with names. A pet that somebody has tamed stays what it is. */
  function adopt() {
    var S = G.S, many = S.towns.length; if (Array.isArray(S.beasts)) return; S.beasts = []; S.herds = undefined; book(); touch(); S.towns.forEach(function (t, i) { if (t.map && t.camp) inTown(t, function () { people(t, i ? (many > 4 ? 1 : 2) : many > 4 ? 3 : 5); }); });
    S.towns.forEach(function (t) { if (t.map && t.camp) inTown(t, function () { fillPens(t); }); });
  }
  function fillPens(t) {
    var pens = G.built('pen'), z = G.climateOf ? G.climateOf(t).zone : 'mild', h = herd(t), order = z === 'equator' ? ['goat', 'cow', 'pig'] : z === 'warm' ? ['goat', 'sheep', 'cow', 'pig'] : z === 'mild' ? ['sheep', 'goat', 'cow', 'pig'] : ['sheep', 'cow', 'goat', 'pig'], n = 0;
    pens.forEach(function (pen, i) {
      var a = order[(i * 2) % order.length], b = order[(i * 2 + 1) % order.length], who = person(pen.by), l = [[a, 'f'], [a, 'm'], [b, 'f'], [b, 'm']].slice(0, i ? int(3, 4) : 4); l.forEach(function (q, j) {
        var x = make(q[0], { sex: q[1], born: G.back(range(1.8, 5)), town: t.id, land: t.id, pen: pen.id, st: 'pasture', trust: r2(range(0.5, 0.75)), coat: coat(q[0], 0.3), last: q[0] === 'sheep' ? { shear: G.back(range(0.3, 0.8)) } : {}, x: pen.x + 1 + j * 0.7, y: pen.y + 1.5 }), g = 0.09; GENES.forEach(function (k) { if (k !== 'size') x.g[k] = r2(Math.min(0.9, x.g[k] + g)); }); x.g.size = r2(Math.max(0.1, x.g.size - g));
        if (q[1] === 'f' && K[q[0]].milk) x.last.calf = G.back(range(0.05, 0.4)); x.name = pick(words('names_' + q[0]).concat(words('names'))); if (h.seen[q[0]] === undefined) h.seen[q[0]] = pen.tick || G.S.tick; if (!book().first[q[0]]) book().first[q[0]] = { t: pen.tick || G.S.tick, by: pen.by || 0, byName: who ? who.name : '', town: t.id }; n++;
      });
    }); if (n) { h.hay = r2(winterHay(t, appetite(t)) * 0.8); h.need = h.hay; house(t); h.next = Math.round(G.inYears(range(0.1, 0.6))); }
  }
  /* A town has been founded: what lives there. */
  G.on('town', function (e) { var t = e && e.town; if (t && t.map && t.camp && Array.isArray(G.S.beasts)) people(t, 2); });
  G.on('death', function (e) { var id = e && ((e.rec && e.rec.id) || (e.p && e.p.id)); if (id && Array.isArray(G.S.beasts)) index().busy.slice().forEach(function (b) { if (b.with === id && b.land) free(b); }); });

  /* ================================================================ taken at night
     From another town: t.rustle = {k, own, by, sent, st} on a journey, js/48-voyage.js. A dog barks, or it does not. */
  function prey(o, k, own, not) { return best(G.beastsOf(o).filter(function (b) { return b.land === o.id && !b.with && !b.sick && !pal(b).flock && (!k || b.k === k) && (!own || b.own === own) && b.own !== not; }), function (b) { return (b.k === 'horse' ? 1 : 0) + b.g.size * 0.3 + b.g.calm + (b.can >= 1 ? 0.5 : 0); }); }
  function heard(p, t) { return chance(clamp(0.3 + G.barks(t) * 0.36 + (G.law && G.law('watch', t) ? 0.18 : 0) - p.trait.careful * 0.2, 0.08, 0.88)); }
  function raiders() {
    G.S.trips.forEach(function (t) {
      var z = t.rustle, p, o, b; if (!z || z.st || !G.owns(t.to)) return; p = person(z.by); o = town(t.to); if (!p || !o) { delete t.rustle; return; } if (t.st !== 'stay' || p.at || p.town !== o.id) return; t.cargo = {}; t.until = Math.max(t.until, G.S.tick + 60);
      if (G.date().t < C.NIGHT + 14 || (p.act && p.act.rustle)) return; b = prey(o, z.k, z.own) || prey(o, z.k); if (!b) { z.st = 'none'; t.until = G.S.tick + 14; answer(p, z.sent, 'There was no ' + (z.k ? K[z.k].name : 'animal') + ' in ' + low(o) + ' to take. Is on the way home on foot.', 'now'); return; }
      inTown(o, function () { G.release(p); p.in = null; p.pose = 'stand'; p.act = act('sneak', 'Up, although everybody is asleep', [toPens(b), ['pose', 'think', 12], ['do', 'herd', 'rustle', b.id]], { busy: true, set: {}, rustle: 1 }); });
    });
  }
  G.on('voyage', function (e) { var t = e && e.ship, z = t && t.rustle, p; if (!z || e.what !== 'home') return; p = person(z.by); if (p) answer(p, z.sent, fill(one(z.got && G.beast(z.got) ? 'st_home' : 'st_empty'), slots(town(t.to), p, G.beast(z.got))), 'done'); });
  /* The same in their own town, when everybody is asleep but for one. js/49-thieves.js does it for bread. */
  function wakers() {
    var S = G.S, d = S.tick % DAY, day = Math.floor(S.tick / DAY); if (d < C.NIGHT + 22) return; S.people.forEach(function (p) {
      var h = p.hint; if (!h || !G.owns(p.town) || h.k !== 'rustle' || h.land || p.at || p.guest || p.sick || p.pose !== 'sleep' || h.up === day) return; h.up = day;
      inTown(G.townOf(p), function () { var a = G.HINTS.rustle.act(p, h, true); if (!a) return; G.release(p); p.in = null; p.pose = 'stand'; p.act = a; if (p.dream) answer(p, p.dream.sent, a.label + '.', 'now'); });
    });
  }
  /* What the card of that dream says, also when they are far away. */
  function answer(p, sent, text, st) { var d = p.dream; if (!d || d.sent !== sent || !text) return; d.did = text; d.st = st || d.st; (p.whispers || []).forEach(function (e) { if (e.t === sent) { e.did = text; e.st = d.st; } }); G.emit('dream', { p: p }); }
  function rustle(p, t, b) {
    var trip = p.guest && G.trip(p.guest), z = trip && trip.rustle, q = b && person(b.own), h, tie, r, o; if (!b || b.with || b.land !== t.id) return 1; o = slots(t, p, b, { q: q ? q.name : low(t) }); if (G.deed) G.deed(p, 'took', q || null, {});
    if (z) {
      z.st = 'done'; trip.until = G.S.tick + 14; h = town(trip.home); tie = G.tie ? G.tie(h, t) : null; o.h = low(h);
      if (heard(p, t)) { tell(G.barks(t) ? 'barked' : 'seen', o, 0, { who: [p.id] }); answer(p, z.sent, fill(one('caught'), o), 'now'); if (tie) { tie.warmth = clamp(tie.warmth - 16, 0, 100); if (!tie.row && !tie.war && G.politics && G.politics.quarrel) G.politics.quarrel(tie, 'theft', { a: low(h), b: low(t), by: h.id }); } return 1; }
      r = party(trip.id); if (!r) book().out.push(r = { trip: trip.id, home: trip.home, to: trip.to, ids: [], crew: trip.crew.slice(), who: {}, v: 1, here: t.id }); r.tries = {}; z.got = b.id; r.stolen = (r.stolen || []).concat(b.id); r.ids.push(b.id); if (b.k === 'horse' && b.can >= 1 && !r.who[p.id]) { r.who[p.id] = b.id; r.v = pace(h, [b], trip.crew.length); }
      tell('missing', o, 0, { who: q ? [q.id] : [] }); if (q) note(q, 'robbed', 'ui_question', o); answer(p, z.sent, fill(one('gotit'), o), 'now'); if (tie) { tie.warmth = clamp(tie.warmth - 6, 0, 100); if (chance(0.5) && !tie.row && !tie.war && G.politics && G.politics.quarrel) G.politics.quarrel(tie, 'theft', { a: low(h), b: low(t), by: h.id }); } return 1;
    }
    if (heard(p, t)) { if (p.hint) p.hint.went = words(G.barks(t) ? 'home_barked' : 'home_seen'); if (q && G.grudge) G.grudge(q, p, 26, 'work', {}); if (q) G.bond(q, p, -14); return 1; }
    b.own = p.id; storyOf(b, fill(one('taken'), o)); emit('stolen', b, p, t); if (p.hint) p.hint.went = words('home_got'); if (q) { note(q, 'robbed', 'ui_question', o); if (G.grudge && chance(0.6)) G.grudge(q, p, 18, 'work', {}); G.bond(q, p, -10); } return 1;
  }

  /* ================================================================ for the pictures, the cards and for talk */
  var looks = new WeakMap(), PLAIN = { tan: 'tan', dark: 'dark brown', slate: 'gray', copper: 'red', buff: 'golden', pink: 'pink', chestnut: 'chestnut' }, SPOTS = { patches: 'spotted ', belt: 'belted ', face: 'white-faced ', speckle: 'speckled ', dapple: 'dappled ', mask: 'masked ', collar: 'ringed ' };
  /* What the pictures are made from: {base, spots, mane}, in the words of js/67-beast-art.js. */
  G.coatOf = function (b) {
    var l, c, n; if (!b || !b.coat) return { base: 'brown', spots: 'wild', mane: 'dark' }; c = looks.get(b); if (c && c.of === b.coat) return c; l = COAT[b.k]; n = b.coat.map(function (q, i) { return l[i][Math.min(q[0], q[1], l[i].length - 1)]; });
    if (n[1] === '' || n[1] === undefined) n[1] = '';  if (n[1] && n[1] !== 'wild' && (n[2] === n[0] || (n[0] === 'black' && n[2] === 'dark'))) n[2] = n[0] === 'white' ? 'dark' : 'white'; if (n[1] === '' && b.k !== 'horse' && b.k !== 'donkey') n[2] = n[0]; c = { base: n[0], spots: n[1], mane: n[2], of: b.coat }; looks.set(b, c); return c;
  };
  /* What one calls it: a ewe, an ox, a wolf, a foal. */
  G._.beastSort = function (b) { var q = pal(b); return !b.town && b.st === 'wild' ? q.wild : q.flock ? (b.n === 1 ? 'hen' : 'hens') : !grownUp(b) ? q.young : b.k === 'cow' && b.sex === 'm' && b.can >= 1 ? 'ox' : b.sex === 'f' ? q.she : q.he; };
  G.beastTitle = function (b, the) { var c, w; if (b.name) return b.name; w = G._.beastSort(b); if (pal(b).flock) return 'the ' + w; if (the) return 'the ' + w; c = G.coatOf(b); return G._.anBeast((SPOTS[c.spots] || '') + (PLAIN[c.base] || c.base) + ' ' + w); };
  function temper(b) { var v = calm(b), s = G.hash(b.id, 4, 4); return b.st === 'wild' ? 'wild' : v > 0.72 ? (s < 0.5 ? 'gentle' : 'calm') : v > 0.56 ? (s < 0.5 ? 'friendly' : 'quiet') : v > 0.42 ? (s < 0.5 ? 'a little shy' : 'stubborn') : s < 0.5 ? 'nervous' : 'quick to kick'; }
  function span2(y) { var m = Math.round(y * 12); return m < 1 ? 'a few days' : m < 23 ? (m === 1 ? 'a month' : num(m) + ' months') : num(Math.floor(y)) + ' years'; }
  /* What there is to say about one of them: a list of sentences, with the single facts on it as well. */
  G.beastWords = function (b) {
    var q = pal(b), w = [], p = person(b.own), t = town(b.town), c = b.last && b.last.calf, milk = q.milk && b.sex === 'f' && c !== undefined && G.since(c) < q.lact, g = b.g, gives = [], y, kids; if (!b.coat) return w; y = age(b); kids = G.S.beasts.filter(function (x) { return x.mom === b.id || x.dad === b.id; });
    if (milk) gives.push(g.milk > 0.7 ? 'a great deal of milk' : g.milk > 0.45 ? 'good milk' : 'a little milk'); if (q.wool && grownUp(b)) gives.push(g.wool > 0.7 ? 'long, thick wool' : g.wool > 0.4 ? 'good wool' : 'short, rough wool'); if (q.flock) gives.push('eggs');
    w.push(q.flock ? G.cap(num(b.n)) + ' ' + (b.town ? 'hens and a cock' : q.wilds) + '.' : G.cap(G._.anBeast(String(G.beastTitle(Object.assign({}, b, { name: '' }))).replace(/^an? /, ''))) + ', ' + (b.st === 'wild' ? (grownUp(b) ? 'grown' : 'still young') : span2(y) + ' old') + '. ' + G.cap(temper(b)) + '.'); if (b.st === 'wild') { w.push('It belongs to nobody.'); }
    if (gives.length) w.push('Gives ' + G.list(gives) + '.'); if (b.can >= 1) w.push(b.k === 'horse' ? (g.fast > 0.75 ? 'Carries a rider faster than anything else on this land.' : 'Can be ridden.') : b.k === 'donkey' ? 'Carries two bags, and an opinion.' : 'Walks in front of a plow or a cart.'); else if (b.can > 0) w.push('Is learning to work with people.'); if (b.k === 'dog' && grownUp(b) && b.town) w.push('Barks when somebody comes at night.');
    if (b.st !== 'wild') w.push(p ? 'Belongs to ' + p.name + '.' : 'Belongs to everybody in ' + low(t) + '.'); if (b.young) w.push('Is expecting ' + G._.anBeast(q.young) + '.'); if (b.sick) w.push('Is not well.'); if (b.ate < 0.4) w.push('Is hungry. There is not enough hay.'); if (G._.weakBeast(b)) w.push('Its parents were too closely related, and one can see it.');
    w.name = b.name || ''; w.title = G.beastTitle(b); w.sort = G._.beastSort(b); w.age = y; w.ageWords = span2(y); w.temper = temper(b); w.gives = gives; w.own = p; w.town = t; w.mom = once(b.mom); w.dad = once(b.dad); w.kids = kids; w.story = b.story || []; w.weak = G._.weakBeast(b); return w;
  };
  /* The animals of a town: sentences, and by: {kind: how many}. */
  G.herdWords = function (t) {
    var l = G.beastsOf(t), w = [], by = {}, n = 0, h = t.herd, k, a, z, p, s, m; l.forEach(function (b) { by[b.k] = (by[b.k] || 0) + head(b); n += head(b); }); w.by = by; w.n = n; w.beasts = l; if (!h) return w;
    a = KEYS.filter(function (k) { return by[k]; }).map(function (k) { return num(by[k]) + ' ' + (by[k] === 1 ? K[k].name : K[k].many); }); w.push(n ? G.cap(num(n)) + (n === 1 ? ' animal lives' : ' animals live') + ' with them: ' + G.list(a) + '.' : 'No animals live with them yet.');
    z = h.tame; p = z && person(z.by); if (z && p) w.push(p.name + (z.st === 'watch' ? ' has begun to watch the ' + K[z.k].wilds + '.' : z.n > 0.6 ? ' sits with the ' + K[z.k].wilds + ', and one of them no longer runs away.' : ' sits in the grass every day, not far from the ' + K[z.k].wilds + '.')); if (!n) return w;
    if (h.need > 2) { s = h.hay / h.need; w.push(h.lean ? 'The last winter was a hungry one.' : s > 0.95 ? 'There is enough hay for the winter.' : s > 0.5 ? 'There is hay, but not enough for a whole winter.' : 'There is hardly any hay.'); } if (h.fodder < 0.45) w.push('They have eaten the land around the pens bare.');
    p = person(h.who); if (p) w.push(p.name + ' knows them best, and chooses who is paired with whom.'); k = best(KEYS.filter(function (k) { return by[k] > 1 && !K[k].flock && AIM[k]; }), function (k) { return change(l, k).n; }); if (k) { m = change(l, k); if (m.n > 0.21) w.push('Since the wild ones, ' + (m.g === 'milk' ? 'the ' + K[k].many + ' have come to give more and more milk' : m.g === 'wool' ? 'the wool of the sheep has grown longer and longer' : m.g === 'fast' ? 'the ' + K[k].many + ' have become faster' : m.g === 'size' ? 'the ' + K[k].many + ' have grown' : 'the ' + K[k].many + ' have become calm') + '.'); }
    w.hay = h.hay; w.need = h.need || 0; return w;
  };
  function mean(l, k, g) { var n = 0, s = 0; l.forEach(function (b) { if (b.k === k) { n++; s += b.g[g]; } }); return n ? s / n : 0; }
  function change(l, k) { var a = AIM[k], g, m = { g: 'calm', n: -1 }, d; for (g in a) { d = mean(l, k, g) - WILD[k][GENES.indexOf(g)]; if (d > m.n) m = { g: g, n: d }; } return m; }

  /* js/45-talk.js: something to say about them, or null. */
  G.on('beast', function (e) { var h = e.town && e.town.herd; if (h && (e.what === 'born' || e.what === 'died' || e.what === 'tamed') && (e.b.name || e.what !== 'died')) h.news = { what: e.what, k: e.b.k, name: e.b.name || '', t: G.S.tick }; });
  G.herdTalk = function (p, q) {
    var t = G.hereTown(), h = t && t.herd, r, n, l, b, z; if (!h) return null; r = R(); z = h.tame; if (z && (z.by === p.id || z.by === q.id) && r < 0.4) return { topic: z.k === 'dog' ? 'beast_wolf' : 'beast_wild', w: 10, slots: {} }; l = G.beastsOf(t); if (!l.length) return null;
    n = h.news; if (n && G.S.tick - n.t < DAY * 2 && r < 0.5) return n.what === 'died' ? { topic: 'beast_lost', w: 9, slots: { beast: n.name } } : { topic: n.what === 'born' ? 'beast_born' : 'beast_new', w: 8, slots: {} }; if (r > 0.42) return null; r = R();
    b = l[Math.floor(R() * l.length)]; if (b.k === 'horse') return { topic: 'beast_horse', w: 6, slots: {} }; if (b.k === 'dog') return { topic: 'beast_dog', w: 6, slots: {} }; if (G.date().season === 2 && h.need > h.hay && r < 0.6) return { topic: 'beast_hay', w: 6, slots: {} }; if (h.who === p.id && r < 0.6) return { topic: 'beast_breed', w: 7, slots: {} }; return { topic: b.k === 'goat' || b.k === 'donkey' ? 'beast_goat' : 'beast_milk', w: 5, slots: {} };
  };

  /* ================================================================ js/49-goals.js: somebody who lives for it. What of the wild ones around could be tamed by this person: {k, a, x} */
  G.tameWish = function (p) { var t = G.hereTown(), l = KEYS.filter(function (k) { return K[k].band && k !== 'hen' && known('cord') && source(t, k) && (herd(t).seen[k] !== undefined || ripe(K[k], k)) && (k === 'dog' || places().length); }), k = l.length ? pick(l) : null; return k ? { k: k, a: G._.anBeast(K[k].wild), x: K[k].wild } : null; };
  G.tameGoal = function (p, k) { var t = G.hereTown(), h = herd(t), z = h.tame; if (!z || (z.k !== k && z.by !== p.id && z.n < 0.3)) z = begin(t, k, p); return z && z.k === k ? (z.by = p.id, z) : null; };

  /* ================================================================ whispers: js/44-hints.js calls this before its own kinds
     "Tame a horse", "Get a dog", "Breed the cows", "Ride to Goldmead", "Give the horse a name", "Let the animals go", "Steal the horse of Arun". Each of them is done, or there is a reason why not. */
  var CALLED = { dog: 'dog dogs puppy puppies wolf wolves hound hounds', goat: 'goat goats', sheep: 'sheep ram rams ewe ewes lamb lambs', pig: 'pig pigs piglet piglets hog hogs sow', cow: 'cow cows cattle bull bulls ox oxen calf calves aurochs', hen: 'hen hens chicken chickens rooster chick chicks', donkey: 'donkey donkeys mule mules', horse: 'horse horses pony ponies foal foals mare mares stallion stallions' }, SAID = {};
  KEYS.forEach(function (k) { CALLED[k].split(' ').forEach(function (w) { SAID[w] = k; }); });
  function kindIn(w) { var k = null; w.trim().split(' ').some(function (s) { return (k = SAID[s] || null); }); return k; }
  var BEASTLY = '(' + Object.keys(SAID).join('|') + '|animal|animals|herd|flock|livestock|pet|beast|beasts)', any = new RegExp(' ' + BEASTLY + ' ');
  G.herdHints = function (kind, X) {
    function here(p) { return G.homeTown && (p.at || p.guest) ? G.homeTown(p) : G.townOf(p); }
    function ok(h, w) { h.beast = kindIn(w); return !!h.beast || any.test(w); }
    function sl(p, h) { var b = h.b && G.beast(h.b), t = here(p); return { a: b ? G.beastTitle(b) : 'it', b: b ? b.name || 'it' : 'it', k: h.beast ? K[h.beast].name : 'animal', ks: h.beast ? K[h.beast].many : 'animals', w: h.beast ? K[h.beast].wild : 'animal', q: h.who ? (person(h.who) || EMPTY).name : '', t: h.land ? low(town(h.land)) : low(t), n: h.name || '', A: G.cap(b ? G.beastTitle(b) : 'it'), B: G.cap(b ? b.name || 'it' : 'it') }; }
    function say(k) { return function (p, h) { return h.went || words(k); }; }
    function own(p, h, f) { return best(G.beastsOf(here(p)).filter(function (b) { return b.land === p.town && (!h.beast || b.k === h.beast) && (!f || f(b)); }), function (b) { return (b.own === p.id ? 3 : 0) + (b.k === 'horse' ? 0.5 : 0) + (b.trust || 0); }); }

    kind('rustle', { only: 1, night: 1, later: 1, re: / (steal|stole|rob|snatch|swipe|take|grab|drive off) /, not: / (no more|stop|never|dont|do not|care|walk|home) /, ready: function (h, w, p) { var q = person(h.who); h.land = q && q.town !== p.town ? q.town : h.to; return ok(h, w) && (/ (steal|stole|rob|snatch|swipe|drive off) /.test(w) || !!(h.who || h.land)); }, o: sl,
      no: function (p, h) { var q = person(h.who), o = h.land ? town(h.land) : null, b, v; if (!G.beastsOf(o || here(p)).some(function (b) { return !h.beast || b.k === h.beast; })) return words('st_none'); b = prey(o || here(p), h.beast, q ? q.id : 0, p.id) || (o ? prey(o, h.beast) : null); if (!b || (!o && !b.own)) return words('st_whose'); v = G._heist ? G._heist.willing(p, h) : 0.5 - p.trait.kind * 0.5; return G.age(p) < 14 || !G.chance(v) ? words('st_no') : (h.b = b.id, null); },
      get say() { return words('st_say'); }, act: function (p, h, night) {
        var o = h.land ? town(h.land) : null, b = G.beast(h.b), r; if (o) { if (night || !G.sendOut) return null; r = G.sendOut(here(p), [p], { to: o.id }); if (!r) return null; r.rustle = { by: p.id, k: h.beast || null, own: h.who || 0, sent: (p.dream || EMPTY).sent }; r.title = p.name + ' on the way to ' + low(o) + ', with a rope'; h.went = words('st_gone'); return X.gone(p); }
        if (!night || !b || b.land !== p.town || b.with) return null; return G.acts.make('sneak', 'Up, although everybody is asleep', [toPens(b), ['pose', 'think', 12], ['do', 'herd', 'rustle', b.id], ['do', 'whisper']], { busy: true, set: {}, hint: 1 }); }, did: say('st_did') });

    kind('nameit', { only: 1, re: / (name|names|call|christen|rename) /, not: / (town|baby|child|son|daughter|star|stars|on|over) /, ready: function (h, w, p) { var m = /(?:[Nn]ame|[Cc]all|[Cc]hristen|[Rr]ename)\w*\s+(?:it|him|her|them|the\s+\w+|your\s+\w+|that\s+\w+)\s+["\u201c'\u2018]?([A-Z][\w'-]{1,13})/.exec((p.dream || EMPTY).text || ''); if (m) h.name = m[1]; return ok(h, w); }, o: sl, no: function (p, h) { var b = own(p, h, function (x) { return !pal(x).flock; }); return b ? (h.b = b.id, null) : words('nm_none'); },
      get say() { return words('nm_say'); }, act: function (p, h) { var b = G.beast(h.b); return b ? act('whisper', 'Thinking of a name for ' + G.beastTitle(b), [toBeast(b), ['whisper', 'think', 40], ['do', 'whisper']], { hint: 1 }) : null; }, did: say('nm_did'), after: function (p, h) { var b = G.beast(h.b), was = b && b.name; if (!b) return; if (h.name) b.name = h.name; else { b.name = ''; christen(here(p), b, p); } h.name = b.name; if (!b.own && b.k !== 'cow') b.own = p.id; storyOf(b, fill(one('named'), slots(here(p), p, b, { o: was || '' }))); up(p, 'joy', 16); } });

    kind('letgo', { only: 1, re: / (free|release|let (it|him|her|them|the \w+|your \w+|all \w+) (go|out|free|run)|let go|set \w+( \w+)? free|open the (gate|pen)) /, ready: function (h, w) { return ok(h, w) || / open the (gate|pen) /.test(w); }, o: sl, no: function (p, h) { var t = here(p), b = own(p, h, function (x) { return x.own === p.id && !pal(x).flock; }); if (!G.beastsOf(t).length) return words('lg_none'); if (!b && herd(t).who === p.id) b = own(p, h, function (x) { return !x.own && !pal(x).flock; }); return b ? (h.b = b.id, null) : words('lg_not'); }, get say() { return words('lg_say'); },
      act: function (p, h) { var b = G.beast(h.b); return b ? act('whisper', 'Opening the gate', [toBeast(b), ['whisper', 'look', 44], ['do', 'whisper']], { hint: 1 }) : null; }, did: say('lg_did'), after: function (p, h) { var b = G.beast(h.b), t = here(p), n = b && b.name; if (!b) return; h.went = null; if (b.k === 'dog' || b.trust > 0.86) { h.went = words('lg_stays'); return; } h.went = words('lg_did').map(function (s) { return s.replace(/\{A\}/g, n || G.cap(G.beastTitle(b, 1))); }); wildAgain(b, t); up(p, 'joy', 8); } });

    kind('ride', { only: 1, re: / (ride|rides|riding|gallop|saddle|horseback|on a horse) /, not: / (bike|bicycle|train|balloon|cart|teach) /, ready: function (h, w) { h.beast = 'horse'; h.land = h.to; return true; }, o: sl, no: function (p, h) { var b = own(p, h, function (x) { return x.can >= 1 && able(x); }) || own(p, h, grownUp); return G.age(p) < 8 ? words('rd_small') : !b ? words('rd_none') : h.land && !(b.can >= 1) ? words('rd_raw') : (h.b = b.id, null); }, get say() { return words('rd_say'); },
      act: function (p, h) { var t = here(p), b = own(p, h, function (x) { return x.can >= 1 && able(x); }) || G.beast(h.b), r, o = h.land && town(h.land); if (!b) return null; h.b = b.id; if (o && o !== t) { r = G.sendOut ? G.sendOut(t, [p], { to: o.id }) : null; if (!r) return null; h.went = words('rd_to'); return X.gone(p); } if (b.can >= 1) { r = withIt(p, t, b); return r ? X.hinted(r) : null; } herd(t).teach = { id: b.id, by: p.id, next: 0 }; r = teachAct(p, t, herd(t).teach); if (r) h.went = words('rd_try'); return r ? X.hinted(r) : null; }, did: say('rd_did') });

    kind('breedit', { only: 1, re: / (breed|breeding|pair|mate|mix|better|best|more milk|longer|thicker|faster|bigger|stronger|calmer|gentler|fatten) /, not: / (you|yourself|hunt|eat|build) /, ready: function (h, w) { h.wish = / milk /.test(w) ? 'milk' : / wool | thicker /.test(w) ? 'wool' : / fast | faster | quick /.test(w) ? 'fast' : / big | bigger | strong | stronger | large /.test(w) ? 'size' : / calm | calmer | gentle | gentler | tame /.test(w) ? 'calm' : / white | black | brown | spotted | color | pretty | beautiful /.test(w) ? 'color' : null; return ok(h, w); }, o: function (p, h) { return Object.assign(sl(p, h), { x: { milk: 'more milk', wool: 'longer wool', fast: 'faster legs', size: 'bigger ones', calm: 'calmer ones', color: 'prettier ones' }[h.wish] || 'better ones' }); },
      no: function (p, h) { var t = here(p), l = G.beastsOf(t).filter(function (b) { return (!h.beast || b.k === h.beast) && !pal(b).flock && grownUp(b); }); return !G.beastsOf(t).length ? words('br_none') : h.beast && !l.length ? words('br_nokind') : !l.some(function (b) { return b.sex === 'f' && l.some(function (m) { return m.k === b.k && m.sex === 'm'; }); }) ? words('br_one') : null; }, get say() { return words('br_say'); },
      act: function (p) { return act('whisper', 'Looking at them, one after the other', [toPens(null), ['whisper', 'think', 56], ['do', 'whisper']], { hint: 1 }); }, did: say('br_did'), after: function (p, h) {
        var t = here(p), H = herd(t), l = G.beastsOf(t).filter(function (b) { return (!h.beast || b.k === h.beast) && !pal(b).flock && grownUp(b) && b.land === t.id && !b.sick; }), f, m; if (h.wish) H.wish = h.wish; p.herds = Math.max(p.herds || 0, 3); H.who = p.id;
        f = best(l.filter(function (b) { return b.sex === 'f' && !b.young && l.some(function (x) { return x.k === b.k && x.sex === 'm'; }); }), function (b) { return score(b, H); }); m = f && best(l.filter(function (b) { return b.sex === 'm' && b.k === f.k; }), function (b) { return score(b, H) - Math.max(0, kin(f, b) - 0.1) * 0.7; }); if (!m) { h.went = words('br_wait'); return; }
        f.young = { due: Math.round(G.cal() + pal(f).days * DAY), by: m.id, of: fromDad(m) }; h.went = words('br_did').map(function (s) { return s.replace('{f}', G.beastTitle(f)).replace('{m}', G.beastTitle(m)); }); if (p.skill) p.skill.farm = Math.min(100, (p.skill.farm || 0) + 3); emit('bred', f, p, t); } });

    kind('tame', { only: 1, night: 1, re: / (tame|taming|domesticate|get|catch|find|have|want|need|keep|raise|adopt|befriend|make friends with|bring|train|teach|capture|feed the wild|lasso|rope|trust) /, not: / (hunt|eat|kill|statue|build|more milk|on a horse) /, ready: function (h, w) { return ok(h, w) && (!!h.beast || / (tame|taming|domesticate|befriend) /.test(w) || / (a|some|an) (animal|animals|pet) /.test(w)); }, o: sl,
      no: function (p, h) { var t = here(p), l, k = h.beast; if (!known('cord')) return words('tm_cord'); if (!fitFor(p, k || 'goat')) return words('tm_small'); l = KEYS.filter(function (q) { return (!k || q === k) && source(t, q) && (q === 'dog' || places().length) && !(K[q].flock && mine(t, q).length); }); if (!l.length) return k && mine(t, k).length ? (h.b = best(mine(t, k), function (b) { return b.trust; }).id, words('tm_have')) : k && k !== 'dog' && !places().length && source(t, k) ? words('tm_pen') : words('tm_none');
        if (!k) h.beast = best(l, function (q) { return (mine(t, q).length ? 0 : 2) + (herd(t).seen[q] === undefined && !ripe(K[q], q) ? -3 : 0) + (p.goal && p.goal.to === q ? 3 : 0) + (KEYS.length - KEYS.indexOf(q)) * 0.1; }); return null; }, get say() { return words('tm_say'); },
      act: function (p, h) { var t = here(p), H = herd(t), z, a, d = G.date().t; z = G.tameGoal(p, h.beast); if (!z) { z = H.tame = null; delete H.tame; z = begin(t, h.beast, p); } if (!z) return null; if (h.beast === 'dog' ? d < C.DUSK - 40 : d < 30 || d > C.DUSK - 40) { h.tries = Math.max(0, h.tries - 1); return null; } h.from = h.from || (p.herds || 0) + 1; a = tameAct(p, t, z); return a ? X.hinted(a, z.st !== 'rope') : null; },
      did: function (p, h) { var z = herd(here(p)).tame, b; if (h.from && (p.herds || 0) >= h.from) { b = G.beastsOf(here(p)).filter(function (x) { return x.own === p.id; }).pop() || G.beastsOf(here(p)).slice(-1)[0]; if (b) h.b = b.id; return words('tm_got'); } return words(!z || z.st === 'watch' ? 'tm_try' : z.st === 'rope' ? 'tm_rope' : 'tm_sit'); } });

    kind('tendit', { only: 1, re: / (feed|milk|shear|hay|look after|take care of|care for|groom|brush|pet|stroke|water|walk|play with) /, not: / (field|plant|drink) /, ready: function (h, w) { return ok(h, w) || / (make|cut|need|more) hay | shear /.test(w); }, o: sl, no: function (p) { return G.beastsOf(here(p)).length ? null : words('td_none'); }, get say() { return words('td_say'); },
      act: function (p, h) { var t = here(p), b, l, a; if (/ hay /.test(' ' + String((p.dream || EMPTY).text || '').toLowerCase().replace(/[^a-z]+/g, ' ') + ' ') && (a = G.herdAct(p, { what: 'hay' }))) { h.went = words('td_hay'); return X.hinted(a); } l = places().filter(function (q) { return q.beasts && q.beasts.length; }); b = own(p, h); if (h.beast !== 'dog' && l.length && G.age(p) >= 10) { a = G.acts.job(p, { k: 'tend', build: (b && b.pen) || l[0].id, u: 60 }); if (a) return X.hinted(a); } a = b && withIt(p, t, b); return a ? X.hinted(a) : null; }, did: say('td_did'), after: function (p) { up(p, 'joy', 14); } });
  };
  /* Back to where it came from: to a band of its kind, if there is one, or off on its own. */
  function wildAgain(b, t) { var q = best(book().bands.filter(function (x) { return x.k === b.k && x.land === t.id; }), function () { return 1; }); emit('gone', b, null, t); b.own = 0; b.town = 0; delete b.pen; delete b.name; b.st = 'wild'; if (q) b.band = q.id; else { G.S.beasts.splice(G.S.beasts.indexOf(b), 1); } touch(); house(t); }
  G.herdIdeas = function (p, add) { var t = G.hereTown(), l = G.beastsOf(t); if (l.some(function (b) { return b.k === 'horse' && b.can >= 1; })) add(1.8, 'Go for a ride'); if (known('cord') && known('campfire') && !mine(t, 'dog').length) add(1.6, 'Get a dog'); else if (places().length && !mine(t, 'horse').length && source(t, 'horse')) add(1.8, 'Tame a horse'); if (l.length > 5) add(1.1, 'Breed the ' + (mine(t, 'cow').length > 1 ? 'cows' : 'sheep')); };

  /* ================================================================ fitted into the rest, once everything is there */
  function fitIn() {
    var choose = G.choose, gearPace = G.gearPace, leaveAct = G.leaveAct, gives = G.fieldGives; if (!choose) return;
    G.choose = function (p) { return withBeast(p, choose(p)); };                 // js/40-mind.js
    G.gearPace = function (p) { var f = gearPace ? gearPace(p) : 1; return p.ride ? f * G._.mounted(p) : f; };
    if (leaveAct) G.leaveAct = function (p) { var a = leaveAct(p); return a ? saddleUp(p, a) : a; };                // js/48-voyage.js
    if (G.wintry) { var wintry = G.wintry; G.wintry = function (p) { return wintry(p) * (1 - Math.min(0.2, G.beastsOf(G.townOf(p)).length * 0.012)); }; }          // js/21-climate.js: a house with a cow next door is a warmer house
    /* js/26-nature.js: what an armful from a field comes to. More where an ox was in front of the plow, and a little more where many animals leave their dung. */
    G.fieldGives = function (b) { var k = gives ? gives(b) : 1, n = G.beastsOf(G.hereTown()).filter(function (x) { return pal(x).hay; }).length; k *= (1 + Math.min(0.05, n * 0.003)) * (b.ox || 1); if (!b.state) delete b.ox; return k; };
  }
  G.on('loaded', function () { if (!late) { late = true; fitIn(); G.on('loaded', function () { touch(); grounds = new WeakMap(); adopt(); }); } });          // the second one is called after everybody else has got ready
  G._herds = { load: load, pace: pace, trouble: trouble, taught: taught, child: child, fromDad: fromDad, kin: kin, make: make, day: day, births: births, pairs: pairs, wants: wants, begin: begin, bring: bring, tameAct: tameAct, sat: sat, roped: roped, bands: function () { return book().bands; }, newBand: newBand, members: members, suits: suits, house: house, places: places, score: score, knower: knower, party: party, fitOut: fitOut, parties: parties, adopt: adopt, autumn: autumn, feed: feed, gone: gone, holds: holds, touch: touch, span: span, words: words, home: home, free: free, teachAct: teachAct, lesson: lesson, offer: offer, prey: prey, genes: genes, mean: mean, vigor: vigor, WILD: WILD, haunt: haunt, book: book };          // for tests
})();
