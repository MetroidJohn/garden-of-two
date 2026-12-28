/* Garden of Two — two small neural networks for every person: one for things, one for people.

   The first one answers one question: "how much would this help me, right now?" It looks at 57 numbers (what is bothering them, their
   character, the season, what a possible thing is: what it is for, what it is made of, whether the parts are at hand; and how things are where they live:
   whether what it is made of has become rare, whether there was a flood or a war lately, how many they are, how cold it gets) and passes them through twelve cells to a single answer between 0 and 1. When someone is worn down enough to have an idea,
   their own network weighs everything they could think of, and the strongest pull becomes the idea.

   Nobody is born knowing much: a newborn mind is half instinct, half chance. It learns in two ways. A few days after an idea is
   made, it looks at whether the bother really went away, and shifts its connections toward or away from ideas like it.
   And people who talk pass on what they have learned. Children get each cell from one parent or the other, with small
   changes, so ways of thinking run in families and drift over the generations.

   The second one is about living with others. It looks at 44 numbers (how life is, their character, what they think is right, what a law or another
   person stands for, how close they are, how angry) and passes them through fourteen cells to three answers: do I stand behind this, do I fight about it,
   do I make up. It learns from how things turned out: a year after a law was made, everybody can say whether life got better. So a town that has gone
   hungry under a law votes differently later, whatever it used to say, and tells its children. See the second half of this file.

   Both of them grow with the world they live in. The first people have twelve cells and fourteen. Where life is more complicated, in a bigger town with laws, councils,
   neighbors and a hundred things to know, a child is now and then born with one cell more than its parents, and passes it on. The young learn fast and the old hold
   on to what they know. And because people learn from those they live with, every town slowly comes to think in its own way.

   What to eat and when to sleep stays with instinct (js/40-mind.js), as it does for everybody.
   Everything here runs on the player's own computer and takes a few thousandths of a millisecond per thought. */
(function () {
  'use strict';
  var WANTS = G.WANTS = ['carry', 'food', 'warmth', 'rest', 'gather', 'craft', 'joy', 'health', 'learn', 'store', 'travel', 'love', 'wonder'];
  var TRAITS = ['curious', 'hardy', 'kind', 'playful', 'careful'];
  var KINDS = ['tool', 'part', 'food', 'wear', 'goods', 'place'];
  var STUFF = ['wood', 'plant', 'stone', 'clay', 'animal', 'metal', 'cloth', 'other'];
  var IN = 57, WAS = 53, CELLS = 48, MOST = 96, SIZE = CELLS * IN + CELLS + CELLS + 1;       // connections in, cell offsets, connections out, final offset
  var iTRAIT = 13, iWINTER = 18, iAGE = 19, iWANT = 20, iKIND = 33, iSTUFF = 39, iMATCH = 47, iHAND = 48, iNEAR = 49, iNEW = 50, iOWN = 51, iCLAUDE = 52, iRARE = 53, iDANGER = 54, iCROWD = 55, iCOLD = 56;
  var live = {};                                      // person id -> Float32Array, unpacked when first needed
  G.on('loaded', function () { live = {}; heart = {}; stuffOf = {}; brains = {}; senses = {}; });
  /* The text from which each mind in here was read, or into which it was written last. Several copies of the world may be at work (js/50-together.js): whoever has learned something somewhere else is read again. */
  var brains = {}, senses = {};
  G.on('patched', function () {
    var k, p; stuffOf = {}; for (k in live) { p = G.byId(G.S.people, +k); if (!p || p.brain !== brains[k]) { delete live[k]; delete brains[k]; } } for (k in heart) { p = G.byId(G.S.people, +k); if (!p || p.sense !== senses[k]) { delete heart[k]; delete senses[k]; } }
  });

  var OF = {
    wood: 'stick log bark plank charcoal', plant: 'leaf fiber reed flax herb flower fruit berry nut root mushroom grain flour resin pitch rubber',
    stone: 'stone flint sand glass coal concrete ash lens brick', clay: 'clay pot', animal: 'hide bone feather wool meat fish egg milk honey wax shell leather',
    metal: 'copper tin_ore iron_ore copper_ore gold bronze iron steel nails gears wire engine', cloth: 'cord yarn cloth paper'
  }, KINDOF = {}, stuffOf = {};
  Object.keys(OF).forEach(function (s) { OF[s].split(' ').forEach(function (id) { KINDOF[id] = s; }); });
  /* What a thing is made of, as shares of the eight kinds of stuff. */
  function stuff(it) {
    if (stuffOf[it.id]) return stuffOf[it.id];
    var v = [0, 0, 0, 0, 0, 0, 0, 0], n = 0, k;
    for (k in it.uses) { v[STUFF.indexOf(KINDOF[G.either(k)[0]] || 'other')] += it.uses[k]; n += it.uses[k]; }
    return (stuffOf[it.id] = v.map(function (x) { return n ? x / n : 0; }));
  }

  /* ---- keeping a mind as text: one byte per connection ---- */
  function pack(w, scale) {
    var s = '', i;
    for (i = 0; i < w.length; i++) s += String.fromCharCode(Math.max(0, Math.min(255, Math.round(w[i] * scale) + 128)));
    return btoa(s);
  }
  function unpack(t, scale) {
    var s = atob(t), w = new Float32Array(s.length), i;
    for (i = 0; i < w.length; i++) w[i] = (s.charCodeAt(i) - 128) / scale;
    return w;
  }
  var SCALE = 30;                                      // connections between -4.2 and 4.2
  /* Is this child born with more cells than its parents? */
  function more(p) { var c = G._.complexity(G.townOf && G.townOf(p)); return (G.chance(0.1 + c * 0.8) ? 1 : 0) + (c > 0.55 && G.chance((c - 0.45) * 0.9) ? 1 : 0); }
  function cellsOf(w) { return Math.round((w.length - 1) / (IN + 2)); }
  /* How much there is to deal with in the place where somebody grows up, 0..1: what is known, how many they are, how things are decided, laws, neighbors, faiths. */
  G._.complexity = function (t) {
    var S = G.S, r = t && t.rule, n, e = G.era ? G.era().id : 0; if (!t) return e / 12;
    n = S.people.filter(function (p) { return p.town === t.id && !p.guest; }).length;
    return G.clamp(e / 8 * 0.42 + Math.min(1, n / 45) * 0.2 + (r ? { circle: 0.1, elders: 0.05, leader: 0.05, house: 0.05, strong: 0.03, keepers: 0.07, crafts: 0.13, council: 0.13, votes: 0.16 }[r.kind] || 0 : 0) + (r ? Math.min(0.12, r.laws.length * 0.012) : 0) + Math.min(0.1, (S.towns.length - 1) * 0.025), 0, 1);
  };
  function mind(p) { if (!live[p.id]) brains[p.id] = p.brain; return live[p.id] || (live[p.id] = p.brain ? grown(wider(unpack(p.brain, SCALE), p), p) : born(p)); }
  /* Somebody from the time of smaller minds: the cells they have stay as they are, with everything learned, and the new ones listen first and hardly say a word until something teaches them. */
  function grown(w, p) {
    var n = cellsOf(w), m = CELLS, v, c, i; if (n >= m || n * (IN + 2) + 1 !== w.length) return w; v = new Float32Array(m * IN + m + m + 1);
    for (c = 0; c < m; c++) {
      if (c < n) { for (i = 0; i < IN; i++) v[c * IN + i] = w[c * IN + i]; v[m * IN + c] = w[n * IN + c]; v[m * IN + m + c] = w[n * IN + n + c]; continue; }
      for (i = 0; i < IN; i++) v[c * IN + i] = (G.hash(p.id, c * 61 + i, 7) + G.hash(p.id, c * 61 + i, 8) - 1) * 0.6; v[m * IN + c] = (G.hash(p.id, c, 9) - 0.5) * 0.5; v[m * IN + m + c] = (G.hash(p.id, c, 10) < 0.5 ? -1 : 1) * 0.034;
    }
    v[v.length - 1] = w[w.length - 1]; return v;
  }
  /* A mind from the time when people could not sense whether something is rare, or whether there was a flood: it gets those connections, and they mean nothing to it yet. */
  function wider(w, p) {
    var n, c, i, v; if (p.bn === IN) return w; n = Math.round((w.length - 1) / (WAS + 2)); if (n * (WAS + 2) + 1 !== w.length) return w; v = new Float32Array(n * IN + n + n + 1);
    for (c = 0; c < n; c++) { for (i = 0; i < WAS; i++) v[c * IN + i] = w[c * WAS + i]; for (; i < IN; i++) v[c * IN + i] = (G.hash(p.id, c, i) - 0.5) * 0.1; v[n * IN + c] = w[n * WAS + c]; v[n * IN + n + c] = w[n * WAS + n + c]; } v[v.length - 1] = w[w.length - 1]; return v;
  }
  /* Called before saving: write back whatever has changed. */
  G.packMinds = function (list) { (list || G.S.people).forEach(function (p) { if (live[p.id]) { p.brain = brains[p.id] = pack(live[p.id], SCALE); p.bn = IN; } if (heart[p.id]) { p.sense = senses[p.id] = pack(heart[p.id], SCALE); p.sn = IN2; } }); };

  function bell() { return (G.rnd() + G.rnd() + G.rnd() + G.rnd() - 2) * 0.87; }          // a rough bell curve around 0
  function born(p) {
    var mom = p.mom && G.byId(G.S.people, p.mom), dad = p.dad && G.byId(G.S.people, p.dad), a = mom && mind(mom), b = dad && mind(dad), w, c, i, from, n, m, na, nb;
    if (a || b) {
      na = a ? cellsOf(a) : 0; nb = b ? cellsOf(b) : 0; n = Math.max(na, nb); n = Math.min(MOST, n + more(p));
      w = new Float32Array(n * IN + n + n + 1);
      for (c = 0; c < n; c++) {
        from = c >= nb ? a : c >= na ? b : G.chance(0.5) ? a : b; m = from ? cellsOf(from) : 0;
        if (!from || c >= m) { for (i = 0; i < IN; i++) w[c * IN + i] = bell() * 0.4; w[n * IN + c] = bell() * 0.3; w[n * IN + n + c] = bell() * 0.35; continue; }        // a cell nobody in the family had before
        for (i = 0; i < IN; i++) w[c * IN + i] = from[c * IN + i] + bell() * (G.chance(0.05) ? 0.7 : 0.1);
        w[n * IN + c] = from[m * IN + c] + bell() * 0.1; w[n * IN + n + c] = from[m * IN + m + c] + bell() * 0.12;
      }
      w[w.length - 1] = (a || b)[(a || b).length - 1];
      return w;
    }
    w = new Float32Array(SIZE);
    for (i = 0; i < SIZE; i++) w[i] = bell() * 0.28;
    /* instincts: first cell, "it helps with what hurts most, and I have the parts"; the others join a trait to what it cares about */
    function wire(cell, out, offset, pairs) { pairs.forEach(function (q) { w[cell * IN + q[0]] += q[1]; }); w[CELLS * IN + cell] = offset; w[CELLS * IN + CELLS + cell] = out; }
    function want(k) { return iWANT + WANTS.indexOf(k); }
    wire(0, 1.7, -1.4, [[iMATCH, 2.3], [iHAND, 0.7], [iNEAR, 0.8]]);
    wire(1, 0.7, -1.3, [[iTRAIT + 3, 1.3], [want('joy'), 1.3]]);
    wire(2, 0.7, -1.3, [[iTRAIT, 1.3], [want('learn'), 1.1], [want('craft'), 0.8], [iNEW, 0.6]]);
    wire(3, 0.9, -1.2, [[iWINTER, 1.4], [want('warmth'), 1.3]]);
    wire(4, 0.7, -1.3, [[iTRAIT + 4, 1.3], [want('store'), 1.1], [want('health'), 0.9]]);
    wire(5, 0.7, -1.3, [[iTRAIT + 1, 1.3], [want('gather'), 1.0], [want('travel'), 0.9], [want('carry'), 0.8]]);
    wire(6, 0.6, -1.3, [[iTRAIT + 2, 1.3], [want('food'), 0.9], [want('health'), 0.8], [want('love'), 1.0], [want('wonder'), 0.8]]);
    w[SIZE - 1] = -0.5;
    return w;
  }

  /* ---- thinking ---- */
  var cells = new Float32Array(MOST + 2);
  function think(w, x) {
    var n = cellsOf(w), c, i, s, out = w[w.length - 1];
    for (c = 0; c < n; c++) {
      s = w[n * IN + c];
      for (i = 0; i < IN; i++) s += w[c * IN + i] * x[i];
      cells[c] = s = Math.tanh(s);
      out += s * w[n * IN + n + c];
    }
    return 1 / (1 + Math.exp(-out));
  }
  /* ---- learning: nudge every connection so that next time the answer is nearer to what really happened ---- */
  function learn(w, x, truth, rate) {
    var err = think(w, x) - truth, n = cellsOf(w), c, i, back, o = n * IN + n; rate *= Math.min(1, Math.sqrt(16 / n));          // many cells learn from the same lesson at once: each of them a little less
    for (c = 0; c < n; c++) {
      back = err * w[o + c] * (1 - cells[c] * cells[c]) * rate;
      w[o + c] -= rate * err * cells[c];
      for (i = 0; i < IN; i++) if (x[i]) w[c * IN + i] -= back * x[i];
      w[n * IN + c] -= back;
    }
    w[w.length - 1] -= rate * err * 0.5;
    return Math.abs(err);
  }

  function whole(x) { var y; if (x.length >= IN) return x; y = new Float32Array(IN); y.set(x); return y; }          // a lesson from before
  /* How things are where they live, worked out once in a while: what has become rare, how frightened they are, how many, how cold. */
  var airs = { S: null, by: {} };
  function around(t) {
    var S = G.S, a, w, n, y, d = 0, c; if (airs.S !== S) airs = { S: S, by: {} }; a = airs.by[t.id]; if (a && S.tick - a.at < 200) return a;
    (S.woes || []).slice(-6).forEach(function (q) { if (q.town === t.id) d = Math.max(d, 1 - G.since(q.until || q.at || 0) / 4); }); if (S.woe && S.woe.some(function (q) { return q.town === t.id; })) d = 1; if (G.warOf && S.ties && G.warOf(t)) d = 1;
    w = {}; if (G.lackOf && t.nodes) (t.lack || []).forEach(function (q) { w[q.item] = q.n; }); n = 0; S.people.forEach(function (p) { if (p.town === t.id && !p.guest) n++; }); c = G.climateOf ? G.climateOf(t).winter || 0 : 0.4;
    return (airs.by[t.id] = { at: S.tick, rare: w, danger: G.clamp(d, 0, 1), crowd: Math.min(1, n / 45), cold: G.clamp(c, 0, 1) });
  }
  /* Everything that goes in, for one person looking at one possible thing. far: how many inventions away it is. */
  function look(p, it, far) {
    var x = new Float32Array(IN), i, k, n = 0, h = 0, st = stuff(it), era = G.era ? G.era().id : 1, w = WANTS.indexOf(it.want);
    for (i = 0; i < 13; i++) x[i] = (p.bother[WANTS[i]] || 0) / 100;
    for (i = 0; i < 5; i++) x[iTRAIT + i] = p.trait[TRAITS[i]];
    x[iWINTER] = [0.3, 0, 0.5, 1][G.date().season]; x[iAGE] = Math.min(1, G.age(p) / 70);
    if (w >= 0) { x[iWANT + w] = 1; x[iMATCH] = x[w]; }
    x[iKIND + Math.max(0, KINDS.indexOf(it.kind === 'home' || it.kind === 'works' ? 'place' : it.kind))] = 1;
    for (i = 0; i < 8; i++) x[iSTUFF + i] = st[i];
    for (k in it.uses) { n += it.uses[k]; h += Math.min(it.uses[k], G.either(k).reduce(function (a, id) { return a + (G.S.stock[id] || 0); }, 0)); }
    x[iHAND] = n ? h / n : 0; x[iNEAR] = 1 / (far || 1); x[iNEW] = it.era >= era ? 1 : 0.3; x[iOWN] = it.from === 'them' ? 1 : 0; x[iCLAUDE] = it.from === 'claude' ? 1 : 0;
    w = G.hereTown && G.hereTown(); if (w) { w = around(w); h = 0; for (k in it.uses) h = Math.max(h, G.either(k).reduce(function (a, id) { return Math.min(a, w.rare[id] || 0); }, 1)); x[iRARE] = h; x[iDANGER] = w.danger; x[iCROWD] = w.crowd; x[iCOLD] = w.cold; }
    return x;
  }

  /* From a list of {it, far, w}, where w is how natural a thought it is, let this mind pick one. */
  G.brainPick = function (p, list) {
    if (!list.length) return null;
    var w = mind(p), heat = 0.75 + p.trait.curious * 0.6, sum = 0, i, r;
    list.forEach(function (c) { c.x = look(p, c.it, c.far); c.score = think(w, c.x); c.pull = Math.pow(c.w, 0.65) * Math.exp(20 * (c.score - 0.5) / heat); sum += c.pull; });
    r = G.rnd() * sum;
    for (i = 0; i < list.length - 1 && r > list[i].pull; i++) r -= list[i].pull;
    return list[i];
  };

  /* The young take things in, the old hold on to what they know. */
  function open(p) { var a = G.age(p); return a < 25 ? 1.35 : a < 45 ? 1 : a < 65 ? 0.8 : 0.55; }
  /* ---- finding out whether it helped ---- */
  function wear(p, want) { return p.bother[want] || 0; }
  G.brainTry = function (p, choice, want) {
    G.S.trials.push({ p: p.id, id: choice.it.id, want: want, before: Math.max(20, wear(p, want)), made: 0, x: pack(choice.x, 100) });
    if (G.S.trials.length > 60) G.S.trials.shift();
  };
  G.on('new', function (e) { G.S.trials.forEach(function (t) { var p = e.town && G.byId(G.S.people, t.p); if (t.id === e.id && (!p || p.town === e.town.id)) t.made = e.tick; }); });          // made where they live, that is
  /* Once a day: ideas made three days ago are judged by how much of the bother is left. */
  G.brainDaily = function () {
    var S = G.S, late = 3 * G.C.DAY;
    S.trials = S.trials.filter(function (t) {
      var p = G.byId(S.people, t.p), truth, w, x, i;
      if (!p) return false; if (!G.owns(p.at ? 0 : p.town)) return true;
      if (!t.made || S.tick - t.made < late) return true;
      truth = G.clamp(1 - wear(p, t.want) / t.before, 0, 1) * 0.85 + 0.1;
      w = mind(p); x = whole(unpack(t.x, 100));
      for (i = 0; i < 6; i++) learn(w, x, truth, 0.22 * open(p));
      p.lessons = (p.lessons || 0) + 1; p.lesson = { x: t.x, y: Math.round(truth * 100) / 100 };
      if (G.noteThen) G.noteThen(t.id, truth > 0.62 ? 'It helped.' : truth > 0.36 ? 'It helped a little.' : 'It did not help much, and ' + (p.sex === 'f' ? 'she' : 'he') + ' will remember that.');
      return false;
    });
    verdicts();
  };
  /* Two people talk: what one found out lately, the other takes to heart a little. */
  G.brainShare = function (p, q) {
    [[p, q], [q, p]].forEach(function (a) { if (a[0].lesson && G.age(a[1]) >= 6) { learn(mind(a[1]), whole(unpack(a[0].lesson.x, 100)), a[0].lesson.y, 0.13 * G.worth() * open(a[1])); if (G.chance(0.3 * G.worth())) a[1].lessons = (a[1].lessons || 0) + 1; }
      if (a[0].verdict && a[0].verdict.v === IN2 && G.age(a[1]) >= 10) learn2(sense(a[1]), unpack(a[0].verdict.x, 60), a[0].verdict.o, a[0].verdict.y, 0.1 * G.worth() * open(a[1])); });
  };

  /* ================================================================ the second network: living with other people */
  var KEYS = ['own', 'open', 'new', 'peace', 'free', 'earth', 'sky'], IN2 = 52, CELLS2 = 14, MOST2 = 24, OUT2 = 3, SIZE2 = CELLS2 * IN2 + CELLS2 + OUT2 * CELLS2 + OUT2;
  var jT = 13, jOWN = 18, jIT = 25, jMATCH = 32, jWANT = 33, jIRK = 34, jBOND = 35, jSIDE = 36, jAGE = 37, jKEEP = 38, jHEAT = 39, jHURT = 40, jKIN = 41, jPOWER = 42, jJOY = 43, jONE = 44, jALL = 45, jSKY = 46, jSIZE = 47, jTRUST = 48, jDANGER = 49, jERA = 50, jLAWS = 51;          // the last eight: what kind of society they live in
  var heart = {}, STAND = 0, FIGHT = 1, AMEND = 2;                              // what the three answers mean
  function sense(p) { if (!heart[p.id]) senses[p.id] = p.sense; return heart[p.id] || (heart[p.id] = p.sense && p.sn === IN2 ? unpack(p.sense, SCALE) : raised(p)); }
  function cellsIn(w) { return Math.round((w.length - OUT2) / (IN2 + 1 + OUT2)); }
  /* Instincts, and what the parents have made of theirs. */
  function raised(p) {
    var mom = p.mom && G.byId(G.S.people, p.mom), dad = p.dad && G.byId(G.S.people, p.dad), a = mom && sense(mom), b = dad && sense(dad), w, c, i, k, from, n, m, na, nb, o = CELLS2 * IN2;
    if (a || b) {
      na = a ? cellsIn(a) : 0; nb = b ? cellsIn(b) : 0; n = Math.max(na, nb); n = Math.min(MOST2, n + more(p));
      w = new Float32Array(n * IN2 + n + OUT2 * n + OUT2); o = n * IN2;
      for (c = 0; c < n; c++) {
        from = c >= nb ? a : c >= na ? b : G.chance(0.5) ? a : b; m = from ? cellsIn(from) : 0; k = m * IN2;
        if (!from || c >= m) { for (i = 0; i < IN2; i++) w[c * IN2 + i] = bell() * 0.35; w[o + c] = bell() * 0.3; for (i = 0; i < OUT2; i++) w[o + n + i * n + c] = bell() * 0.25; continue; }
        for (i = 0; i < IN2; i++) w[c * IN2 + i] = from[c * IN2 + i] + bell() * (G.chance(0.05) ? 0.6 : 0.08);
        w[o + c] = from[k + c] + bell() * 0.08; for (i = 0; i < OUT2; i++) w[o + n + i * n + c] = from[k + m + i * m + c] + bell() * 0.1;
      }
      for (i = 0; i < OUT2; i++) w[w.length - OUT2 + i] = (a || b)[(a || b).length - OUT2 + i]; return w;
    }
    w = new Float32Array(SIZE2);
    for (i = 0; i < SIZE2; i++) w[i] = bell() * 0.16;
    function wire(cell, offset, outs, pairs) { pairs.forEach(function (q) { w[cell * IN2 + q[0]] += q[1]; }); w[o + cell] = offset; outs.forEach(function (v, i) { w[o + CELLS2 + i * CELLS2 + cell] = v; }); }
    wire(0, -0.05, [1.9, 0, 0], [[jMATCH, 2.3], [jSIDE, 0.6]]);                                                  // it goes with what I think is right
    wire(1, -0.25, [1.1, 0, 0], [[jWANT, 1.5], [jIRK, -1.4], [jBOND, 0.9], [jSIDE, 0.5]]);                       // it would help me, and I like who is asking
    wire(2, -1.15, [0, 1.7, -0.5], [[jHEAT, 2.1], [jT + 1, 1.3], [jT + 2, -1.7], [jPOWER, 0.6], [jBOND, -0.8]]);  // angry, strong, not very kind
    wire(3, -0.4, [0, -1.1, 0.5], [[jT + 4, 1.0], [jKIN, 1.1], [jHURT, 0.9], [jHEAT, -0.7]]);                    // careful, or has been hurt before
    wire(4, -1.2, [0, -0.6, 1.8], [[jT + 2, 1.6], [jBOND, 1.7], [jHEAT, -0.8], [11, 0.8], [jKIN, 0.7]]);         // kind, and misses them
    wire(5, -0.3, [0.5, 0, 0], [[jKEEP, 1.2], [jAGE, 0.8], [jT, -1.0]]);                                         // the old and the careful like to leave things as they are
    w[SIZE2 - 3] = 0.12; w[SIZE2 - 2] = -1.0; w[SIZE2 - 1] = -0.4;
    return w;
  }
  var cells2 = new Float32Array(MOST2 + 2);
  function think2(w, x, out) {
    var n = cellsIn(w), c, i, s, o = n * IN2, r = w[w.length - OUT2 + out];
    for (c = 0; c < n; c++) { s = w[o + c]; for (i = 0; i < IN2; i++) s += w[c * IN2 + i] * x[i]; cells2[c] = s = Math.tanh(s); r += s * w[o + n + out * n + c]; }
    return 1 / (1 + Math.exp(-r));
  }
  function learn2(w, x, out, truth, rate) {
    var err = think2(w, x, out) - truth, n = cellsIn(w), c, i, back, o = n * IN2, u = o + n + out * n;
    for (c = 0; c < n; c++) { back = err * w[u + c] * (1 - cells2[c] * cells2[c]) * rate; w[u + c] -= rate * err * cells2[c]; for (i = 0; i < IN2; i++) if (x[i]) w[c * IN2 + i] -= back * x[i]; w[o + c] -= back; }
    w[w.length - OUT2 + out] -= rate * err * 0.12; return Math.abs(err);          // one bad law does not turn somebody against all laws
  }
  /* What kind of society somebody lives in, as eight numbers. Asked often, so what a town is like today is kept at hand. */
  var place = { S: null, day: -1, by: {} };
  function society(p) {
    var S = G.S, d = Math.floor(S.tick / G.C.DAY), t = G.townOf ? G.townOf(p) : null, r = t && t.rule, k; if (!t) return [0, 0, 0, 0.1, 0.5, 0, 0, 0];
    if (place.S !== S || place.day !== d) place = { S: S, day: d, by: {} }; if (place.by[t.id]) return place.by[t.id]; k = r ? r.kind : '';
    return (place.by[t.id] = [k === 'leader' || k === 'house' || k === 'strong' ? 1 : 0, k === 'votes' || k === 'circle' ? 1 : 0, k === 'keepers' ? 1 : 0, Math.min(1, S.people.filter(function (q) { return q.town === t.id; }).length / 50), r ? (r.trust === undefined ? 55 : r.trust) / 100 : 0.5, G.threatened && S.wars && G.threatened(t) ? 1 : 0, (G.era ? G.era().id : 0) / 8, r ? Math.min(1, r.laws.length / 16) : 0]);
  }
  /* A lesson, and a night to sleep on it: what they thought about other things before is gone over once more, so that one bad year under one law does not turn
     somebody against everything. */
  function lesson(w, x, out, truth, times, rate) {
    var keep = [], i, k, o; if (out === STAND) for (k = 0; k < 5; k++) { o = new Float32Array(x); for (i = 0; i < 7; i++) o[jIT + i] = 0; o[jMATCH] = 0; i = Math.floor(G.rnd() * 7); if (k && !x[jIT + i]) { o[jIT + i] = k % 2 ? 1 : -1; o[jMATCH] = o[jIT + i] * x[jOWN + i]; } keep.push([o, think2(w, o, out)]); }
    for (i = 0; i < times; i++) { learn2(w, x, out, truth, rate); keep.forEach(function (q) { learn2(w, q[0], out, q[1], rate * 0.7); }); }
  }
  /* Everything that goes in. o: {it: what it stands for, as ideals -1..1, want, irk: bothers it touches, by: who asks, keep: 1 if it is about something they already have, heat, kin} */
  function regard(p, o) {
    var x = new Float32Array(IN2), i, v = G.idealsOf(p), q = o.by, it = o.it || {};
    for (i = 0; i < 13; i++) x[i] = Math.min(1, (p.bother[WANTS[i]] || 0) / 100); for (i = 0; i < 5; i++) x[jT + i] = p.trait[TRAITS[i]];
    for (i = 0; i < 7; i++) { x[jOWN + i] = v[KEYS[i]] / 100; x[jIT + i] = it[KEYS[i]] || 0; }
    x[jMATCH] = G.like(v, it); x[jWANT] = o.want ? Math.min(1, (p.bother[o.want] || 0) / 70) : 0; x[jIRK] = o.irk ? Math.min(1, (p.bother[o.irk] || 0) / 70) : 0;
    if (q) { x[jBOND] = q === p ? 1 : (p.bond[q.id] || 0) / 100; x[jSIDE] = p.side && q.side ? (p.side === q.side ? 1 : G.opposedSides(p.side, q.side) ? -1 : 0) : 0; x[jPOWER] = p.trait.hardy - q.trait.hardy; }
    x[jAGE] = Math.min(1, G.age(p) / 70); x[jKEEP] = o.keep ? 1 : 0; x[jHEAT] = (o.heat || 0) / 100; x[jHURT] = p.wound ? 1 : 0; x[jKIN] = o.kin ? 1 : 0; x[jJOY] = p.need.joy / 100; q = society(p); for (i = 0; i < 8; i++) x[jONE + i] = q[i];
    return x;
  }
  /* The three questions. Each answer is between 0 and 1. */
  G.standsBehind = function (p, o) { return think2(sense(p), regard(p, o), STAND); };
  G.wouldFight = function (p, o) { return think2(sense(p), regard(p, o), FIGHT); };
  G.wouldMakeUp = function (p, o) { return think2(sense(p), regard(p, o), AMEND); };
  /* Remember this moment, and look back at it later. what: 'law' | 'fight' | 'amend', words: what it was, for the thoughts log. */
  G.lookBack = function (p, o, what, words, more) {
    var S = G.S; S.verdicts = S.verdicts || [];
    S.verdicts.push(Object.assign({ p: p.id, k: what, words: words, t: S.tick, x: pack(regard(p, o), 60), v: IN2, joy: Math.round(p.need.joy), want: o.want || null, w0: Math.round(p.bother[o.want] || 0), irk: o.irk || null, i0: Math.round(p.bother[o.irk] || 0) }, more || {}));
    if (S.verdicts.length > 220) S.verdicts.splice(0, S.verdicts.length - 220);
  };
  /* Once a day: whatever lies far enough back is judged by how things have turned out since. */
  function verdicts() {
    var S = G.S; if (!S.verdicts || !S.verdicts.length) return;
    S.verdicts = S.verdicts.filter(function (v) {
      var p = G.byId(S.people, v.p), y, x, i, w, q, she; if (!p || v.v !== IN2) return false; if (!G.owns(p.at ? 0 : p.town)) return true;
      if (v.k === 'law' ? G.since(v.t) < 0.9 || S.tick - v.t < 4 * G.C.DAY : S.tick - v.t < 5 * G.C.DAY) return true;
      if (v.k === 'law') y = 0.5 + (p.need.joy - v.joy) / 110 + (v.want ? (v.w0 - (p.bother[v.want] || 0)) / 110 : 0) - (v.irk ? ((p.bother[v.irk] || 0) - v.i0 + 8) / 60 : 0);
      else { q = v.who && G.byId(S.people, v.who); y = v.k === 'fight' ? 0.3 + (v.won ? 0.24 : -0.08) - (p.wound && p.wound >= v.t ? 0.18 : 0) + (p.need.joy - v.joy) / 160 : 0.35 + (q ? (p.bond[q.id] || 0) / 130 : 0); }
      y = G.clamp(y, 0.04, 0.96); x = unpack(v.x, 60); w = sense(p); lesson(w, x, v.k === 'law' ? STAND : v.k === 'fight' ? FIGHT : AMEND, y, 5, 0.2 * open(p));
      p.judged = (p.judged || 0) + 1; p.verdict = { x: v.x, o: v.k === 'law' ? STAND : v.k === 'fight' ? FIGHT : AMEND, y: Math.round(y * 100) / 100, v: IN2 };
      if (v.k === 'law') for (i = 0; i < 7; i++) if (x[jIT + i]) G.sway(p, KEYS[i], x[jIT + i] * (y - 0.5) * 22);                          // what was lived through moves what is held to be right
      she = p.sex === 'f' ? 'She' : 'He';
      if (G.chance(v.k === 'law' ? 0.3 : 0.6) && G.note) G.note(p, 'feeling', v.k === 'law' ? 'ui_scroll' : v.k === 'fight' ? 'ui_fist' : 'ui_heart', v.k === 'law' ? (v.way ? 'Thought about how things are decided here: ' + v.words.charAt(0).toLowerCase() + v.words.slice(1) + '. ' : (v.gone ? 'Thinks of a law they no longer have: \u201c' : 'Looks back at the law \u201c') + v.words + '\u201d. ') + (y > 0.6 ? 'Life has been better since.' : y < 0.4 ? 'Life has not been better since.' : 'It has not changed much, for better or worse.') : v.k === 'fight' ? (y > 0.45 ? 'Would do it again, and is not proud of that.' : 'Would not raise a hand against ' + v.words + ' again.') : y > 0.6 ? 'Is glad to have made up with ' + v.words + '.' : 'Made up with ' + v.words + ', and is not sure what it was good for.', v.k === 'law' && Math.abs(y - 0.5) > 0.1 ? she + ' will remember that at the next vote.' : '', null);
      return false;
    });
  }
  /* What experience has taught somebody, beyond what they say they believe: which end of which ideal their mind has come to trust, and which not. For the card of a person. */
  G.learnedOf = function (p) {
    if (!p.judged) return null; var w = sense(p), x = new Float32Array(IN2), out = [], base, i; TRAITS.forEach(function (t, i) { x[jT + i] = p.trait[t]; }); x[jAGE] = 0.5; x[jJOY] = 0.6; x[jBOND] = 0.3; society(p).forEach(function (v, i) { x[jONE + i] = v; }); base = think2(w, x, STAND);
    for (i = 0; i < 7; i++) [1, -1].forEach(function (d) { x[jIT + i] = d; out.push({ k: KEYS[i], dir: d, n: think2(w, x, STAND) - base }); x[jIT + i] = 0; }); out.sort(function (a, b) { return b.n - a.n; });
    return { judged: p.judged, likes: out[0], mistrusts: out[out.length - 1] };
  };


  /* ---- showing a mind ---- */
  var ICON = { carry: 'basket', food: 'ui_food', warmth: 'ui_warmth', rest: 'ui_rest', gather: 'stone_axe', craft: 'rock_knife', joy: 'ui_joy', health: 'ui_health', learn: 'ui_question', store: 'ui_box', travel: 'sandals', love: 'ui_heart', wonder: 'sy_star', safe: 'ui_war' };
  var LIKES = { carry: 'carrying more', food: 'good food', warmth: 'keeping warm', rest: 'sleeping well', gather: 'gathering', craft: 'making things', joy: 'music and play', health: 'staying well', learn: 'understanding things', store: 'saving for later', travel: 'going far', love: 'the people they love', wonder: 'the big questions', safe: 'a quiet night' };
  var FEELS = { wood: 'wood', plant: 'plants', stone: 'stone', clay: 'clay', animal: 'hide and bone', metal: 'metal', cloth: 'cord and cloth' };
  G.wantIcon = function (want) { return ICON[want] || 'ui_question'; };
  /* What a mind favors when nothing in particular is wrong: try each want and each stuff on it and compare. */
  function leans(p) {
    var w = mind(p), x = new Float32Array(IN), best = [], i, base;
    TRAITS.forEach(function (t, i) { x[iTRAIT + i] = p.trait[t]; });
    x[iKIND + 4] = 1; x[iHAND] = 0.5; x[iNEAR] = 0.7; x[iMATCH] = 0.4; x[iWINTER] = 0.4; x[iAGE] = 0.4;
    base = think(w, x);
    for (i = 0; i < 13; i++) { x[iWANT + i] = 1; best.push([think(w, x) - base, LIKES[WANTS[i]], 0]); x[iWANT + i] = 0; }
    for (i = 0; i < 7; i++) { x[iSTUFF + i] = 1; best.push([(think(w, x) - base) * 1.1, FEELS[STUFF[i]], 1]); x[iSTUFF + i] = 0; }
    best.sort(function (a, b) { return b[0] - a[0]; });
    var a = best.filter(function (b) { return b[2]; })[0], c = best.filter(function (b) { return !b[2]; })[0];
    return [a[1], c[1]];
  }
  G.mind = function (p) {
    var w = mind(p), list = G.thoughtsOf ? G.thoughtsOf(p) : [], ideas, n = cellsOf(w), shown = Array(n).fill(0), par = [p.mom, p.dad].map(function (id) { return id && G.person(id); }).filter(Boolean);
    list.forEach(function (c) { c.x = look(p, c.it, c.far); c.score = think(w, c.x); });
    ideas = list.sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
    if (ideas[0]) { think(w, ideas[0].x); shown = Array.prototype.slice.call(cells, 0, n).map(function (v) { return Math.round(v * 100) / 100; }); }
    return {
      inputs: WANTS.map(function (k) { return { want: k, icon: ICON[k], value: (p.bother[k] || 0) / 100 }; }).sort(function (a, b) { return b.value - a.value; }).slice(0, 5),
      cells: shown,
      ideas: ideas.map(function (c) { return { id: c.it.id, name: c.it.name, score: Math.round(c.score * 100) / 100 }; }),
      lessons: p.lessons || 0, from: par.map(function (q) { return q.name; }), leans: leans(p)
    };
  };
  /* ---- how a whole town thinks ----
     What life has taught them, on average: {likes, mistrusts: {k, dir, n}, cells: how big their minds are by now, judged}. Changes slowly, so it is looked at once in five days. */
  var culture = { S: null, by: {} };
  G.cultureOf = function (t) {
    var S = G.S, l, sum = {}, out, n = 0, c = culture.S === S && culture.by[t.id]; if (culture.S !== S) culture = { S: S, by: {} }; if (c && S.tick - c.t < G.C.DAY * 5 && S.tick >= c.t) return c.v;
    l = S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest && G.age(p) >= 16; }); if (!l.length) return null;
    l.forEach(function (p) { var w = sense(p), x = new Float32Array(IN2), base; TRAITS.forEach(function (q, i) { x[jT + i] = p.trait[q]; }); x[jAGE] = 0.5; x[jJOY] = 0.6; x[jBOND] = 0.3; society(p).forEach(function (v, i) { x[jONE + i] = v; }); base = think2(w, x, STAND); KEYS.forEach(function (k, i) { [1, -1].forEach(function (d) { x[jIT + i] = d; sum[k + d] = (sum[k + d] || 0) + think2(w, x, STAND) - base; }); x[jIT + i] = 0; }); n += p.judged || 0; });
    out = Object.keys(sum).map(function (q) { var d = q.slice(-2) === '-1' ? -1 : 1; return { k: q.replace(/-?1$/, ''), dir: d, n: Math.round(sum[q] / l.length * 1000) / 1000 }; }).sort(function (a, b) { return b.n - a.n; });
    c = { likes: out[0], mistrusts: out[out.length - 1], all: out, cells: Math.round(l.reduce(function (m, p) { return m + cellsOf(mind(p)) + cellsIn(sense(p)); }, 0) / l.length * 10) / 10, judged: Math.round(n / l.length * 10) / 10 };
    culture.by[t.id] = { t: S.tick, v: c }; return c;
  };
  /* How differently two towns have come to think, 0..1: the same forty questions, put to both. */
  G.mindsApart = function (a, b) { var x = G.cultureOf(a), y = G.cultureOf(b), d = 0; if (!x || !y) return 0; x.all.forEach(function (q) { var o = y.all.filter(function (r) { return r.k === q.k && r.dir === q.dir; })[0]; d += Math.abs(q.n - (o ? o.n : 0)); }); return Math.min(1, d / x.all.length * 6); };
  G._.sense = { cells: cellsIn, sense: sense, think: think2, learn: learn2, lesson: lesson, regard: regard, IN: IN2, SIZE: SIZE2, pack: pack, unpack: unpack };
  G._.brain = { cellsOf: cellsOf, mind: mind, think: think, learn: learn, look: look, pack: pack, unpack: unpack, IN: IN, SIZE: SIZE, cells: cells };     // for tests
})();
