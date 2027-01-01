/* Garden of Two — what somebody is good at, and what others give for it. design/TRADES.md is the contract.
   In the beginning two people share everything. When there are eight or ten of them, one is better at something than the others, and somebody else wants just that.
   So they agree on what it is worth: a thing for a thing, a day for a day, later coins. That is how jobs come about, and how a town divides its work, over a life and over generations.

   p.job      {k: id in G.JOBS, level: 0 learning | 1 can do it | 2 good | 3 a master, fame: 0..100, since, from: who taught them, done: n, best: {what, for, t}}, and while they
              learn it with: whom they watch, until: on the calendar, ask: they have not asked yet          p.trained  {job: hours}, what their hands have done so far
   p.own      {item: n} what is really theirs, at most eight things          p.purse  coins          p.fine  {body | feet | head: {id, q: how good, by: id}} what they wear, if somebody good made it for them
   b.fine     how well a house is built, 1 to 3          t.toil  {job: hours} what there is to do in a town, of the last years          t.wish  how close the next deal is
   S.deals    [{id, who, by, town, what: {k, item, n, x, b, pr}, for: {k, item, n, at}, state, since, until, done, paid, words: what is wanted, names, ...}], those going on and the last sixty
   S.trades   {first: when the first deal was made}
   How they act it out: js/40-mind.js asks G.tradeAct when somebody decides what to do next, and tells G.lived when it is done. All words are in js/46-talk-trades.js. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.YEAR, NONE = [], W = G.DEALWORDS, HAND = 25;
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function known(id) { return !!G.S.known[id]; }
  function has(id) { return G.S.stock[id] || 0; }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function low(t) { return String((t && t.name) || 'somewhere').replace(/^The /, 'the '); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function inTown(t, fn) { var back = G.hereTown(), r; if (!t || t === back) return fn(); G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function folkOf(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest; }); }
  function bond(p, q) { return p.bond[q.id] || 0; }
  function kin(p, q) { return p.mate === q.id || p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id || !!(p.mom && p.mom === q.mom) || !!(p.dad && p.dad === q.dad); }
  function law(id, t) { return !!(G.law && G.law(id, t)); }
  function custom(own, t) { return !!(G.custom && G.custom(own, t)); }
  function glad(p, n) { p.need.joy = G.clamp(p.need.joy + n, 6, 100); }
  function bubble(p, icon) { p.say = { icon: icon, until: G.soon(56), kind: 'think' }; }
  /* So many days from now on the calendar, but at least so many lived ones: when years fly by, one lived day is six weeks. */
  function later(days, lived) { return Math.round(G.cal() + DAY * Math.max(days, lived * G.today().passed)); }
  function roll(l) { var s = 0, r, i; l.forEach(function (q) { s += q[0]; }); r = G.rnd() * s; for (i = 0; i < l.length - 1; i++) if ((r -= l[i][0]) < 0) break; return l[i]; }
  function best(l, fn) { var top = null, s = -1e9; l.forEach(function (q) { var v = fn(q); if (v > s) { s = v; top = q; } }); return top; }
  function name(id) { return (G.person(id) || {}).name || 'somebody'; }
  function an(s) { return (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s; }

  /* ================================================================ the jobs
     name: the word for it; later: what it is called once something is known. needs: one of these has to be known. place: where it is done, and other places that will do. does: goes on after "she".
     w: how much an hour of it counts, for what there is seldom. least: how many a town of thirty would like to have, however little there is to do. */
  var J = {
    builder: { name: 'Builder', later: [['modern_house', 'Architect']], skill: 'build', needs: ['lean_to', 'hut'], w: 0.7, least: 0.9 },
    mason: { name: 'Mason', skill: 'build', needs: ['well', 'oven', 'kiln', 'brick_house', 'temple'], place: 'kiln', w: 3, least: 0.5 },
    potter: { name: 'Potter', skill: 'craft', needs: ['pot'], place: 'potters_wheel', alt: ['kiln', 'campfire'], w: 2.2, least: 0.7 },
    weaver: { name: 'Basket maker', later: [['loom', 'Weaver']], skill: 'craft', needs: ['basket', 'loom'], place: 'loom', w: 0.8, least: 0.6 },
    tailor: { name: 'Tailor', skill: 'craft', needs: ['bone_needle'], place: 'loom', w: 1.8, least: 0.6 },
    tanner: { name: 'Tanner', later: [['shoes', 'Shoemaker']], skill: 'craft', needs: ['leather', 'hide_coat'], place: 'drying_rack', w: 2.4, least: 0.5 },
    cook: { name: 'Cook', skill: 'cook', needs: ['roast', 'stew'], place: 'campfire', w: 0.9, least: 0.7 },
    baker: { name: 'Baker', skill: 'cook', needs: ['bread'], place: 'oven', w: 0.45, least: 0.6 },
    farmer: { name: 'Farmer', skill: 'farm', needs: ['field'], place: 'field', w: 0.7, least: 1.2 },
    herder: { name: 'Herder', skill: 'farm', needs: ['pen'], place: 'pen', w: 0.8, least: 0.5 },
    hunter: { name: 'Hunter', skill: 'hunt', needs: ['wooden_spear', 'bow'], w: 1.4, least: 0.6 },
    fisher: { name: 'Fisher', skill: 'fish', needs: ['fish_hook', 'net', 'fish_trap', 'wooden_spear'], place: 'fish_trap', w: 3, least: 0.6 },
    forager: { name: 'Forager', later: [['pen', 'Beekeeper', 'honey'], ['field', 'Gardener']], skill: 'gather', needs: ['basket', 'cord'], w: 0.35, least: 0.4 },
    healer: { name: 'Healer', later: [['medicine_chest', 'Doctor']], skill: 'care', needs: ['herb_remedy'], place: 'hospital', alt: ['bathhouse'], w: 1.7, least: 1 },
    teacher: { name: 'Storyteller', later: [['writing', 'Teacher']], skill: 'study', needs: ['story_circle', 'writing', 'school'], place: 'school', alt: ['story_circle'], w: 3, least: 0.9 },
    toolmaker: { name: 'Toolmaker', later: [['saw', 'Carpenter']], skill: 'craft', needs: ['stone_axe', 'hand_axe'], w: 1.2, least: 0.8 },
    smith: { name: 'Coppersmith', later: [['bronze', 'Smith'], ['forge', 'Blacksmith']], skill: 'craft', needs: ['copper'], place: 'forge', alt: ['smelter'], w: 2, least: 0.9 },
    miner: { name: 'Quarryman', later: [['copper', 'Miner']], skill: 'gather', needs: ['stone_pick'], place: 'mine', alt: ['quarry'], w: 1.8, least: 0.4 },
    shipwright: { name: 'Boat builder', later: [['ship', 'Shipwright']], skill: 'build', needs: ['canoe', 'sailboat'], place: 'harbor', w: 4, least: 0.4 },
    trader: { name: 'Trader', later: [['cart', 'Merchant']], skill: 'study', needs: ['basket'], place: 'stock', w: 2.4, least: 0.4 },
    singer: { name: 'Singer', later: [['lyre', 'Musician']], skill: 'art', needs: ['bone_flute', 'drum', 'lyre'], w: 3, least: 0.6 },
    sculptor: { name: 'Carver', later: [['statue', 'Sculptor']], skill: 'art', needs: ['toy', 'shell_necklace'], w: 1.6, least: 0.5 },
    scribe: { name: 'Record keeper', later: [['writing', 'Scribe'], ['printing_press', 'Printer']], skill: 'study', needs: ['tally_stick', 'writing'], place: 'library', alt: ['printing_press'], w: 3, least: 0.6 },
    engineer: { name: 'Engineer', skill: 'craft', needs: ['gears', 'windmill', 'clock_tower', 'steam_engine'], place: 'steam_engine', alt: ['generator', 'forge'], w: 2, least: 0.9 }
  }, KEYS = Object.keys(J);
  KEYS.forEach(function (k) { var j = J[k]; j.id = k; j.place = j.place || null; j.sign = 'job_' + k; j.does = W.does[k]; j.makes = function (item) { return jobFor(item && item.id ? item.id : item) === k; }; });
  G.JOBS = J;

  /* ---- whose work a thing is ---- */
  var MAKES = {
    potter: 'pot storage_jar kiln potters_wheel brick glass glass_window', weaver: 'cord basket net yarn spindle cloth loom rope hammock', tailor: 'bone_needle reed_cape woven_clothes dyed_clothes wool_cloak modern_clothes sewing_machine feather_bed umbrella',
    tanner: 'leather water_skin sandals shoes hide_coat bellows drying_rack', cook: 'roast stew spiced_stew coffee salted_fish', baker: 'flour flatbread bread pie oven quern windmill', farmer: 'field granary greenhouse', herder: 'pen cheese', fisher: 'fish_trap fish_hook fish_pond',
    healer: 'herb_remedy soap medicine_chest vaccine penicillin hospital bathhouse incense', teacher: 'story_circle school calendar', smith: 'copper bronze iron nails steel wire charcoal smelter forge crucible copper_axe bronze_knife bronze_tools iron_tools sword helmet bell lantern coins gold_pan scales',
    miner: 'quarry mine windlass mine_lamp mine_cart mine_pump gunpowder blasting', shipwright: 'canoe sailboat ship harbor pitch', singer: 'bone_flute drum lyre', sculptor: 'toy shell_necklace gold_ring gem_ring statue painted_rock standing_stones memorial shrine candle seal',
    scribe: 'tally_stick writing hide_map ink paper book printing_press library board_game newspaper law_stone', mason: 'well bridge temple brick_house stone_path cistern dike lighthouse watchtower mortar ice_house storm_cellar town_hall clock_tower star_tower',
    engineer: 'gears steam_engine balloon steam_train generator car airplane battery engine transistor microchip lens microscope spectacles compass telegraph light_bulb camera telephone bicycle radio refrigerator television computer robot smartphone musket cannon plumbing road internet plastic concrete solar_panel wind_turbine rocket water_channel cinema rock_drill oil_well fire_pump thermometer barometer lightning_rod astrolabe level quake_jar',
    builder: 'leaf_bed lean_to hut timber_house modern_house stilt_house palisade campfire crane post_house'
  }, WHO = {}, OF = { clay: 'potter', glass: 'potter', brick: 'mason', stone: 'mason', hide: 'tanner', leather: 'tanner', fiber: 'weaver', reed: 'weaver', yarn: 'weaver', cloth: 'tailor', wool: 'tailor', feather: 'tailor', cotton: 'tailor', copper: 'smith', bronze: 'smith', iron: 'smith', steel: 'smith', bone: 'sculptor', shell: 'sculptor', gold: 'sculptor', wax: 'healer', paper: 'scribe', gears: 'engineer', wire: 'engineer', plastic: 'engineer', stick: 'toolmaker', plank: 'toolmaker', log: 'toolmaker', bark: 'toolmaker', flint: 'toolmaker' };
  Object.keys(MAKES).forEach(function (k) { MAKES[k].split(' ').forEach(function (id) { WHO[id] = k; }); });
  var guess = {};                                      // what somebody in this world has thought up, by what it is made of
  function jobFor(id) {
    var it, m, k; if (WHO[id]) return WHO[id]; if (guess[id]) return guess[id]; it = G.item(id); if (!it || it.kind === 'raw') return null;
    m = it.mat || best(Object.keys(it.uses || {}), function (q) { return it.uses[q]; }) || ''; k = OF[G.either ? G.either(m)[0] : m];
    if (it.kind === 'food') k = 'cook'; else if (it.kind === 'home') k = 'builder'; else if (it.kind === 'wear' && k !== 'tanner') k = 'tailor'; else if (it.era > 6 && k !== 'tailor') k = 'engineer'; else if (it.w && k === 'toolmaker') k = 'builder';
    return guess[id] = k || 'toolmaker';
  }
  var DIGS = { stone: 1, flint: 1, sand: 1, coal: 1, gold: 1, limestone: 1, cinnabar: 1, salt: 1, gem: 1 };
  function rawJob(id) { return id === 'fish' ? 'fisher' : id === 'meat' || id === 'hide' || id === 'bone' ? 'hunter' : id === 'clay' ? 'potter' : DIGS[id] || /_ore$/.test(id) ? 'miner' : id === 'grain' ? 'farmer' : id === 'milk' || id === 'wool' ? 'herder' : id === 'reed' || id === 'flax' ? 'weaver' : 'forager'; }
  /* Whose work something on the job board is (js/40-mind.js). */
  function boardJob(j) {
    var b; if (j.k === 'gather') return rawJob(j.id); if (j.k === 'make') return jobFor(j.id); if (j.k === 'build' || j.k === 'start' || j.k === 'finish') return jobFor(j.goal);
    if (j.k === 'herd') return 'herder';
    if (j.k === 'tend') { b = G.byId(G.S.builds, j.build); return b && b.k !== 'fish_trap' ? 'herder' : 'fisher'; }
    if (j.k === 'delve' || j.k === 'dig') return 'miner';                      // js/41-digging.js, js/25-passes.js
    return j.k === 'sow' || j.k === 'reap' || j.k === 'water' || j.k === 'plant' ? 'farmer' : j.k === 'explore' ? 'trader' : 'builder';
  }
  /* The same for something that has been done. */
  function doneJob(a) {
    var t = a.type, b, pr;
    if (t === 'gather') return a.gain ? rawJob(a.gain.id) : null; if (t === 'make') return a.gain ? jobFor(a.gain.id) : null; if (t === 'hunt') return 'hunter';
    if (t === 'build') { pr = G.byId(G.S.projects, a.project); return pr ? jobFor(pr.what) : 'builder'; }
    if (t === 'tame' || t === 'train' || t === 'hay') return 'herder';
    if (t === 'farm') { b = G.byId(G.S.builds, a.at); return !b || b.k === 'field' ? 'farmer' : b.k === 'pen' || b.k === 'stable' ? 'herder' : 'fisher'; }
    return { water: 'farmer', plant: 'farmer', mend: 'builder', wreck: 'builder', heal: 'healer', care: 'healer', music: 'singer', explore: 'trader', idol: 'sculptor', dig: 'miner' }[t] || null;
  }
  function here(k, t) { return k !== 'trader' || G.S.towns.length > 1 || law('market', t); }
  function open(k, t) { return here(k, t) && J[k].needs.some(function (id) { return G.knows ? G.knows(t, id) : known(id); }); }
  function word(k, t, p) { var n = J[k].name; (J[k].later || NONE).forEach(function (l) { if (G.knows ? G.knows(t, l[0]) : known(l[0])) { if (l[2] && !(p && G.hash(p.id, 5, 71) < 0.35)) return; n = l[1]; } }); return n; }
  function placeOf(k) { var l = [J[k].place].concat(J[k].alt || NONE), i, b; for (i = 0; i < l.length; i++) if (l[i] && (b = G.built(l[i])[0])) return b; return null; }

  /* ================================================================ how a job grows out of what somebody does
     Hours are counted so that a year has as many of them whether eight of its days are lived or all of them. */
  var NEED = [0, 14, 105, 165], TOP = 0.125;             // how many hours it takes to get there, and how many of all grown people are called masters
  function train(p, t, k, n) {
    var j = p.job, l; n *= J[k].w * G.share(); if (!(n > 0)) return; l = p.trained || (p.trained = {}); l[k] = r3((l[k] || 0) + n * (0.7 + 0.3 * G.lean(p, J[k].skill)) * (j && j.k === k && j.with ? 1.25 : 1));
    if (t) { t.toil = t.toil || {}; t.toil[k] = r3((t.toil[k] || 0) + n); if (j && j.k === k) famous(p, n * 0.16); }                 // nobody orders a harvest, but everybody sees who brings it in
  }
  function famous(p, n) { if (p.job) p.job.fame = r3(G.clamp(n > 0 ? p.job.fame + n * (1 - p.job.fame / 112) : p.job.fame + n, 0, 100)); }
  function hours(p) { return (p.job && p.trained && p.trained[p.job.k]) || 0; }
  function level(p) { return p.job ? p.job.level : -1; }
  function at(p, k) { return p.job && p.job.k === k ? p.job.level : -1; }
  var AIM = { heal: 'healer', teach: 'teacher', song: 'singer', play: 'singer', dance: 'singer', house: 'builder', garden: 'farmer', trees: 'farmer', hunger: 'farmer', read: 'scribe', idea: 'engineer', fish: 'fisher', sail: 'shipwright', sea: 'shipwright', tame: 'herder', far: 'trader', town: 'trader', stars: 'scribe' };
  function drawn(p, k) { var g = p.goal; if (!g || g.done !== undefined) return 1; return (g.k === 'best' && g.to === J[k].skill) || AIM[g.k] === k ? 2.4 : 1; }
  /* How many of each there are, among those who are not old yet. */
  function count(all) { var n = {}; all.forEach(function (p) { if (p.job && G.age(p) < 68) n[p.job.k] = (n[p.job.k] || 0) + 1; }); return n; }
  /* How much room there is for one more: as many as the work feeds, and a few whom a town simply wants to have. */
  function room(t, k, n, all) { var could = Math.max(J[k].least * all.length / 30, ((t.toil || {})[k] || 0) / 6 / 15); return Math.min(3, (0.08 + could) / Math.pow(0.4 + (n[k] || 0), 1.4)); }
  /* What it could be for this person. dice: gives a number from 0 to 1 for a job. */
  function choice(p, t, n, all, dice) {
    var a = p.trained || {}, sum = 6, k, l = [], w; for (k in a) sum += a[k];
    KEYS.forEach(function (k) {
      if (!open(k, t)) return; w = room(t, k, n, all) * Math.pow(G.lean(p, J[k].skill), 1.8) * (0.6 + 2 * (a[k] || 0) / sum) * drawn(p, k);
      if ([p.mom, p.dad].some(function (id) { var q = person(id); return q && q.job && q.job.k === k; })) w *= 1.9;
      if (p.made && p.made.some(function (id) { return jobFor(id) === k; })) w *= 1.6;
      l.push([w, k]);
    });
    if (!l.length) return null; if (!dice) return roll(l)[1];
    return best(l, function (q) { return q[0] * (0.45 + dice(q[1])); })[1];
  }
  function begin(p, k, from) {
    var h = ((p.trained || {})[k]) || 0; p.job = { k: k, level: 0, fame: from ? r1(2 + from.job.fame * 0.06) : 0, since: G.S.tick, from: from ? from.id : null, done: 0, best: null }; p.trade = J[k].skill;
    if (!from && h >= NEED[1]) p.job.level = h >= NEED[2] * 1.3 ? 2 : 1;
  }
  /* Somebody whom one could learn it from: who is good at it, has time, and is a friend, or a parent. */
  function teacherOf(p, t, all, n) {
    var l = []; all.forEach(function (q) {
      var j = q.job; if (q === p || !j || j.level < 2 || j.with || G.age(q) < 24 || q.sick || (G.sour && G.sour(p, q) < 0) || all.some(function (o) { return o.job && o.job.with === q.id; })) return;
      l.push([(j.level - 1) * (0.5 + j.fame / 60) * Math.pow(G.lean(p, J[j.k].skill), 2.2) * drawn(p, j.k) * (kin(p, q) ? 3 : 1) * (1 + bond(p, q) / 40) * (0.06 + Math.min(1.6, room(t, j.k, n, all))) * (0.5 + ((p.trained || {})[j.k] || 0) / 12), q]);
    });
    return l.length ? roll(l)[1] : null;
  }
  /* The word on the card (js/30-people.js). Nothing as long as they are only trying. */
  G.jobTitle = function (p) {
    var j = p.job, n; if (!j || !J[j.k] || G.age(p) < 12) return null; n = word(j.k, G.townOf(p), p);
    if (j.level < 1) return j.from ? n + '\u2019s apprentice' : null; return G.age(p) < C.ADULT ? 'Young ' + lower(n) : j.level > 2 ? 'Master ' + lower(n) : n;
  };
  /* What they stand out in goes with the job: js/30-people.js, every dawn. */
  G.jobsHold = function (p) { if (p.job && J[p.job.k]) p.trade = J[p.job.k].skill; };
  /* Added when they choose between kinds of work: what somebody is known for they do more often, and leave other things to others. */
  G.jobPull = function (p, j) {
    var o = p.job, d, s = 0; if (j.project && dealsOn(p).length) { d = houseDeal(j.project); if (d && d.by === p.id && d.state === 'agreed') s += 30; }
    return o ? s + (boardJob(j) === o.k ? (o.level < 1 ? 9 : 7 + o.level * 3) : 0) : s;
  };
  /* A master is faster. skill: what kind of work it is. */
  G.jobSpeed = function (p, skill) { var j = p.job, a; if (!j || j.level < 2 || J[j.k].skill !== skill) return 1; a = p.act; return a && a.type === 'make' && a.gain && jobFor(a.gain.id) !== j.k ? 1 : j.level > 2 ? 1.22 : 1.1; };

  /* Once a day in every town: who takes something up, who has learned it, and who is called a master from now on. */
  function jobsDay(t, all) {
    var passed = G.today().passed / YEAR, f = Math.exp(-passed / 6), k, n, grown, masters, most; for (k in t.toil) { t.toil[k] = r3(t.toil[k] * f); if (t.toil[k] < 0.05) delete t.toil[k]; }
    if (all.length < 8 && !all.some(function (p) { return p.job; })) return;                                  // as long as they are few, everybody does everything
    n = count(all); grown = all.filter(function (p) { return G.age(p) >= 16; }); masters = grown.filter(function (p) { return level(p) > 2; }).length; most = Math.max(1, Math.round(grown.length * TOP));
    all.forEach(function (p) {
      var a = G.age(p), j = p.job, h, m; if (a < 12) return;
      if (!j) {
        if (a < 20 && G.rare(a < 15 ? 0.1 : 0.2) && (m = teacherOf(p, t, all, n))) { begin(p, m.job.k, m); p.job.with = m.id; p.job.ask = 1; p.job.until = Math.round(G.inYears(3 + G.rnd() * 2)); n[m.job.k] = (n[m.job.k] || 0) + 1; return; }
        if (a >= 17 && G.rare(a < 24 ? 0.13 : 0.22) && (k = choice(p, t, n, all))) { begin(p, k, null); n[k] = (n[k] || 0) + 1; }
        return;
      }
      j.fame = r3(Math.max(0, j.fame * Math.exp(-passed * 0.1))); h = hours(p);
      if (j.with) { m = person(j.with); if (!m || m.town !== p.town || G.cal() > j.until || j.level > 1) learned(p, m); }
      if (j.level < 1 && h >= NEED[1] && a >= 15 && !j.ask) { j.level = 1; tell(p, 'able', { job: lower(word(j.k, t, p)) }); G.emit('deal', { p: p, town: t, what: 'job' }); }
      else if (j.level === 1 && h >= NEED[2] && a >= 18) { j.level = 2; tell(p, 'good', { job: lower(word(j.k, t, p)) }); G.emit('deal', { p: p, town: t, what: 'job' }); }
      else if (j.level === 2 && h >= NEED[3] && a >= 24 && j.fame >= 22 && (masters < most || (j.fame > 76 && masters < most * 1.5 + 1))) { masters++; master(p, t, all); }
      else if (j.level < 3 && a < 58 && !j.with && n[j.k] > 1 && G.since(j.since) > 2 && G.rare(0.05)) turn(p, t, n, all);
    });
  }
  /* There are too many who do the same, and something that nobody does yet: a cook begins to bake, somebody who hunts begins to look after goats. What goes with the same skill is half learned already. */
  function turn(p, t, n, all) {
    var was = p.job, l = p.trained || (p.trained = {}), h = l[was.k] || 0, k = best(KEYS.filter(function (k) { return k !== was.k && !n[k] && open(k, t) && (J[k].skill === J[was.k].skill || (l[k] || 0) > h * 0.3); }), function (k) { return room(t, k, n, all) * G.lean(p, J[k].skill) * (0.7 + G.rnd() * 0.6); });
    if (!k || room(t, k, n, all) < room(t, was.k, n, all) * 2.5) return; if (J[k].skill === J[was.k].skill) l[k] = r3((l[k] || 0) + h * 0.45); n[was.k]--; begin(p, k, null); p.job.fame = r1(was.fame * 0.5); p.job.done = was.done; p.job.best = was.best; p.job.from = was.from; if (l[k] >= NEED[1]) p.job.level = Math.max(1, p.job.level); n[k] = 1; tell(p, 'turned', { old: lower(word(was.k, t, p)), job: lower(word(k, t, p)) });
  }
  function learned(p, m) { var j = p.job; delete j.with; delete j.until; delete j.ask; delete j.day; if (m && m.town === p.town) { G.bond(p, m, 6); tell(p, 'free', { b: m.name }); tell(m, 'freed', { b: p.name }); } }
  function master(p, t, all) {
    var j = p.job, o = { a: p.name, job: lower(word(j.k, t, p)), t: low(t), what: j.best ? j.best.what : '' }, first = !G.S.trades.master, from = j.from ? G.person(j.from) : null, other = all.filter(function (q) { return q !== p && at(q, j.k) > 2; })[0]; j.level = 3; j.fame = Math.max(j.fame, 55);
    if (first) G.S.trades.master = G.S.tick; glad(p, 24); if (G.S.tick >= 0) G.log('deal', say(p, first ? 'masterFirst' : 'master', o) + ' ' + say(p, from ? 'taughtBy' : 'selfTaught', { b: from ? from.name : '' }), { who: [p.id].concat(from ? [from.id] : []), big: first });
    G.emit('deal', { p: p, town: t, what: 'master' });
    if (from && from.died === undefined && from.job && from.job.fame < j.fame) { tell(from, 'passed', { b: p.name }); glad(from, from.trait.kind * 20 - 4); }
    if (other) { o.b = other.name; if (bond(p, other) > 34 || kin(p, other)) { G.bond(p, other, 10); G.log('deal', say(p, 'partners', o), { who: [p.id, other.id] }); } else if (G.grudge && G.chance(0.6)) G.grudge(other, p, 16, 'work', { k: 'rivals' }); }
  }

  /* ================================================================ words */
  /* {a} who wants it, {b} who makes it, {w} what it is, {pay} what it costs. {he}, {his}, {him}: the person p. Every sentence begins with a capital, whoever it begins with. */
  function fill(s, p, o) {
    var f = p && p.sex === 'f', w = { he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', p: p ? p.name : '', ajob: o && o.job ? an(o.job) : '', aold: o && o.old ? an(o.old) : '' };
    return s.replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] !== undefined && o[k] !== null ? o[k] : w[k] === undefined ? '' : w[k]; }).replace(/(^|[.!?\u201d] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  /* One of several, and not the same again soon. */
  function pick(key) {
    var l = key.split('.').reduce(function (q, k) { return q && q[k]; }, W), S = G.S, m = S.said = S.said || {}, i; if (!l || !l.length) return '';
    i = Math.floor(G.rnd() * l.length); if (l.length > 1 && i === m['deal ' + key]) i = (i + 1) % l.length; m['deal ' + key] = i; return l[i];
  }
  function say(p, key, o) { return fill(pick(key), p, o); }
  function tell(p, key, o, icon) { if (p && G.note) G.note(p, 'feeling', icon || (p.job ? J[p.job.k].sign : 'ui_deal'), say(p, key, o), '', null); }
  var NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function num(n) { return NUM[n] || String(n); }
  function span(n) { return n === 1 ? 'a day' : n === 7 ? 'a week' : n === 14 ? 'two weeks' : n === 21 ? 'three weeks' : n === 28 ? 'four weeks' : num(n) + ' days'; }
  function sleeps(n) { return n < 2 ? 'one sleep' : n > 20 ? 'one moon' : n > 9 ? 'many sleeps' : num(n) + ' sleeps'; }
  /* "a pair of leather shoes", "a set of woven clothes", "some soap" */
  function thing(id) { var n = lower(G.nameOf(id)); return /(shoes|sandals|skates|skis|mittens|spectacles)$/.test(n) ? 'a pair of ' + n : /clothes$/.test(n) ? 'a set of ' + n : /^(an?|the) /.test(G.an(id)) ? G.an(id) : 'some ' + n; }
  var BRING = { berry: 'a basket of berries', fruit: 'a basket of fruit', nut: 'a bag of nuts', mushroom: 'a hat full of mushrooms', egg: 'six eggs', fish: 'three fish', honey: 'a lot of honey', root: 'an armful of roots', herb: 'an armful of herbs', flower: 'an armful of flowers', bread: 'two loaves of bread', flatbread: 'a stack of flatbread', pie: 'a pie', stew: 'a pot of stew', roast: 'a good roast', cheese: 'a whole cheese', meat: 'a good piece of meat', cord: 'a long cord' };
  function goods(id) { return BRING[id] || thing(id); }
  /* What it costs, in words. lv: how far their language has come, for those who speak in winters and sleeps. */
  function payWords(f, lv, n) {
    n = n === undefined ? f.n : n;
    return f.k === 'days' ? (lv < 2 ? sleeps(n) : span(n)) + ' of ' + AT[f.at].ing : f.k === 'coins' ? num(n) + (n === 1 ? ' coin' : ' coins') : f.k === 'favor' ? 'a favor' : f.k === 'gift' ? 'nothing' : goods(f.item);
  }
  /* What it is without whom it is for: "a clay rattle", not "a clay rattle for Winona", who is not the one who asked. */
  function bare(d) { return d.what.x ? d.words.replace(/ for [^ ]+$/, '') : d.words; }
  function slots(d, p) { return { a: d.names[0], b: d.names[1], w: d.words, w0: bare(d), pay: payWords(d.for, 3), x: d.what.x ? name(d.what.x) : '', t: low(town(d.town)), todo: d.for.at ? AT[d.for.at].todo : '', job: lower(word(d.job || 'toolmaker', town(d.town) || G.hereTown())) }; }

  /* ================================================================ deals: keeping them in order */
  var OPEN = { asked: 1, agreed: 1, made: 1 }, index = { l: null, v: -1, by: {} }, version = 0;
  function touch() { version++; } G.on('patched', function () { touch(); guess = {}; shelf = { t: null, day: -1 }; });
  function all() { return G.S.deals || (G.S.deals = []); }
  function deal(id) { return G.byId(all(), id); }
  /* What somebody has to do with, of what is going on. Asked very often, so it is kept at hand. */
  function dealsOn(p) {
    var l = all(); if (index.l !== l || index.v !== version) { index = { l: l, v: version, by: {} }; l.forEach(function (d) { if (OPEN[d.state]) [d.who, d.by, d.heir].forEach(function (id) { if (id) (index.by[id] = index.by[id] || []).push(d); }); }); }
    return index.by[p.id] || NONE;
  }
  function houseDeal(pr) { var l = all(), i; if (!pr) return null; for (i = 0; i < l.length; i++) if (l[i].what.pr === pr && OPEN[l[i].state]) return l[i]; return null; }
  function busy(p) { return dealsOn(p).filter(function (d) { return d.by === p.id && d.state !== 'made'; }).length; }
  function close(d, state, end) {
    var l = all(), old; d.state = state; d.at = G.S.tick; if (end) d.end = end; delete d.wait; delete d.tries; delete d.slack; delete d.on; touch();
    old = l.filter(function (q) { return !OPEN[q.state]; }); if (old.length > 60) { old.sort(function (a, b) { return a.at - b.at; }); G.S.deals = l.filter(function (q) { return q !== old[0]; }); }
    G.emit('deal', { deal: d, what: state });
  }

  /* ================================================================ what people want for themselves */
  /* What is still missing to make one: true if it could be made right now, false if there is no place for it, or the first thing that is not there. */
  function ready(id) {
    var it = G.item(id), took = {}, k, i, ids, n, h; if (!it || (it.at && (!G.built(it.at).length || (G._.coldAt && G._.coldAt(it.at, it))))) return false;
    for (k in it.uses) { n = it.uses[k]; ids = G.either(k); for (i = 0; i < ids.length && n > 0; i++) { h = Math.min(n, has(ids[i]) - (took[ids[i]] || 0)); if (h > 0) { took[ids[i]] = (took[ids[i]] || 0) + h; n -= h; } } if (n > 0) return ids.filter(G.gettable)[0] || false; }
    return true;
  }
  function possible(id) { var m; if (!known(id) || (G.someCan && !G.someCan(id))) return false; m = ready(id); return m === true || (!!m && (!!G.RAW[m] || ready(m) === true)); }
  function finery(it) { return it ? (it.warm || 0) + (it.joy || 0) + (it.rank || 0) + it.era * 0.1 : 0; }
  function worn(p, slot) { return slot === 'head' ? p.head : slot === 'feet' ? p.feet : p.wear.id; }
  var shelf = { t: null, day: -1, forms: {}, wear: {}, goods: [], n: -1 };              // what there is to be had in a town, looked at once a day
  function look(t) {
    var id, it, s, day = G.date().days; if (shelf.t === t && shelf.day === day && shelf.S === G.S) return shelf; shelf = { S: G.S, t: t, day: day, forms: {}, wear: {}, goods: [] };
    for (id in G.S.known) { it = G.item(id); if (!it) continue; if (it.form) (shelf.forms[it.form] = shelf.forms[it.form] || []).push(id); if (it.kind === 'wear') { s = it.slot || 'body'; (shelf.wear[s] = shelf.wear[s] || []).push(id); } else if (it.kind === 'goods' && !it.war && !it.wheels && !/coins|vaccine|penicillin|herb_remedy|medicine_chest|soap|calendar|seal|scales/.test(id)) shelf.goods.push(id); }
    return shelf;
  }
  var TOOLS = { hunter: ['bow', 'stone_spear', 'wooden_spear'], fisher: ['net', 'fish_hook'], farmer: ['sickle', 'hoe', 'plow'], cook: ['pot', 'bronze_knife'], baker: ['quern', 'pot'], weaver: ['spindle'], tailor: ['bone_needle', 'sewing_machine'], scribe: ['writing', 'ink', 'book'], singer: ['lyre', 'drum', 'bone_flute'], builder: ['saw', 'copper_axe', 'stone_axe'], mason: ['lever', 'stone_pick'], miner: ['stone_pick'], toolmaker: ['bronze_knife', 'rock_knife'], potter: ['basket'], forager: ['basket'], healer: ['storage_jar', 'pot'], trader: ['basket', 'compass'], shipwright: ['saw', 'stone_axe'], tanner: ['rock_knife'], teacher: ['tally_stick', 'book'], herder: ['cord', 'bell'], sculptor: ['bronze_knife', 'rock_knife'], smith: ['bellows'], engineer: ['book', 'compass'] };
  /* Everything somebody could want: [how much, what kind, () => [what, words] or null]. What it is exactly is only worked out for the one that is chosen, since that means looking through the stores. */
  function wishes(p, t, folk) {
    var S = G.S, l = [], s = look(t), a = G.age(p), home = p.home ? G.byId(S.builds, p.home) : null, mate = person(p.mate), kids = p.kids.map(person).filter(function (k) { return k && k.town === p.town && !k.at; }), little = kids.filter(function (k) { return G.age(k) < 6; }), big = kids.filter(function (k) { var y = G.age(k); return y >= 6 && y < 14; });
    var season = G.date().season, near = mate ? null : best(folk.filter(function (q) { return G.couldPair(p, q) && bond(p, q) > 36; }), function (q) { return bond(p, q); }), dead = p.grief && p.grief > S.tick, x, years;
    function want(w, what, words) { if (w > 0) l.push([w, what.k, function () { return [what, words]; }]); }
    function item(w, ids, more, words) {
      if (!ids || !ids.length) return; l.push([w, 'thing', function () {
        var c = ids.filter(function (q) { return !(p.own && p.own[q]); }), id = null, n = 0, i; while (c.length && !id && n++ < 5) { i = Math.floor(G.rnd() * c.length); if (possible(c[i])) id = c[i]; else c.splice(i, 1); }
        return id ? [Object.assign({ k: 'thing', item: id, n: 1 }, more), words ? words.replace('{x}', thing(id)) : thing(id)] : null;
      }]);
    }
    function form(keys) { return keys.split(' ').reduce(function (r, k) { return r.concat(s.forms[k] || NONE); }, []); }
    ['feet', 'body', 'head'].forEach(function (slot) {
      var have = finery(G.item(worn(p, slot))), old = slot === 'body' && G.since(p.wear.since) > 3.6, l = (s.wear[slot] || NONE).filter(function (id) { var v = finery(G.item(id)); return v > have + 0.2 || (old && v >= have); });
      l.sort(function (x, y) { return finery(G.item(y)) - finery(G.item(x)); }); item((slot === 'feet' ? 2.2 : slot === 'body' ? 2 : 0.8) * (season > 1 ? 1.4 : 1), l.slice(0, 2), { slot: slot });
    });
    if (p.preg || (mate && mate.preg)) item(4, form('cradle blanket rattle'));
    if (little.length) item(1.2, form('rattle ball puppet spinning_top kite whistle cradle').concat('toy'), { x: little[0].id }, '{x} for ' + little[0].name);
    if (near) item(3, ['gold_ring', 'gem_ring', 'shell_necklace'].concat(form('bracelet brooch comb')), { x: near.id }, '{x} for ' + near.name);
    else if (mate && G.chance(0.5)) item(1, ['gold_ring', 'shell_necklace'].concat(form('bracelet brooch comb')), { x: mate.id }, '{x} for ' + mate.name);
    if (a > 46) item(2.6, ['spectacles']); if (a > 60) item(1.6, form('walking_stick crutch foot_warmer pillow blanket chair').concat('feather_bed'));
    if (p.job) item(1.3, TOOLS[p.job.k].filter(known).slice(0, 2)); if (p.goal && p.goal.k === 'read') item(2.4, ['book', 'writing']);
    item(1.3, s.goods);
    if (home && G.item(home.k)) { years = G.since(home.mended || home.tick || 0); if (home.hurt || years > 3) want(home.hurt ? 4 : 2, { k: 'mend', b: home.id, n: home.hurt ? 2 : 1 }, G.pick(W.wish.mend)); }
    if (big.length) { x = G.pick(big); if (known('writing') && !(x.taught > 1)) want(2.6, { k: 'teach', x: x.id, n: 3, item: 'writing' }, 'lessons for ' + x.name); else if (!(x.taught > 0)) want(1.8, { k: 'teach', x: x.id, n: 2 }, 'some lessons for ' + x.name); }
    if (known('herb_remedy') && (p.sick || p.health < 66 || (a > 50 && G.chance(0.35)))) want(p.sick ? 4 : 2, { k: 'heal', n: 1 }, p.sick ? G.pick(W.wish.fever) : G.pick(a > 50 ? W.wish.old : W.wish.heal));
    if (known('bone_flute') || known('drum')) { x = dead ? p : mate || near; if (x) want(dead ? 2 : 1.3, { k: 'song', x: x === p ? undefined : x.id, n: 1 }, dead ? G.pick(W.wish.dirge) : 'a song for ' + x.name); }
    if (G.built('field').length && a > 20) want(a > 58 ? 1.8 : 0.9, { k: 'work', n: G.int(1, 3), at: G.pick(['field', 'wood', 'water']) }, G.pick(W.wish.work));
    return l;
  }
  var DOES = { mend: 'builder', heal: 'healer', teach: 'teacher', song: 'singer' };
  function jobOfWish(w) { return w.k === 'thing' || w.k === 'house' ? jobFor(w.item) : DOES[w.k] || null; }
  function skillOf(k) { return k ? J[k].skill : 'farm'; }
  /* Can they do it at all, and are they on speaking terms? */
  function could(q, p, w) {
    var a = G.age(q), k = jobOfWish(w); if (q === p || w.x === q.id || a < 15 || a > 80 || q.leaving || q.at || q.guest || (q.sick && w.k !== 'house') || (G.sour && G.sour(p, q) < 0) || (G.shuns && G.shuns(p, q))) return false;
    if (w.k === 'thing' || w.k === 'house') return !G.canMake || G.canMake(q, w.item) || at(q, k) > 1; if (w.k === 'work') return a < 56 && !q.preg; return at(q, k) >= 0 || (q.skill[skillOf(k)] || 0) > (w.k === 'song' ? 16 : 24);
  }
  function appeal(p, q, w) {
    var k = jobOfWish(w), l = at(q, k); return (l < 0 ? (q.skill[skillOf(k)] || 0) * 0.16 : 26 + l * 22 + q.job.fame * 0.3) + bond(p, q) * 0.17 + (kin(p, q) ? 4 : 0) - busy(q) * 26 + G.rnd() * 18 - (q.greedy > G.S.tick ? 24 : 0);
  }

  /* ================================================================ what it is worth */
  function worth(w) {
    var it = w.item && G.item(w.item), n = 0, k; if (w.k === 'house') return 8 + (it.rest || 1) * 3; if (w.k !== 'thing') return { mend: 1 + w.n, teach: 4, heal: 2, song: 2, work: w.n }[w.k];
    for (k in it.uses) n += it.uses[k]; return G.clamp(0.8 + it.era * 0.35 + n * 0.3 + (it.kind === 'wear' ? 0.8 : 0) + (/ring|lyre|spectacles|book/.test(w.item) ? 2 : 0), 1, 9);
  }
  /* What those can do who pay with days: something that really needs doing. ing: "four days of ...", todo: "wanted somebody ...", raw: what they carry home if nothing else is waiting. */
  var AT = {
    field: { board: { reap: 1, sow: 1, water: 1, tend: 1 }, raw: ['grain', 'root'] }, wood: { raw: ['log', 'stick'] }, clay: { raw: ['clay'] }, stone: { raw: ['stone', 'flint'] }, ore: { raw: ['copper_ore', 'iron_ore', 'coal', 'tin_ore'] },
    reeds: { raw: ['reed', 'fiber', 'flax'] }, berries: { raw: ['berry', 'nut', 'fruit', 'mushroom'] }, herbs: { raw: ['herb', 'flower'] }, fish: { raw: ['fish'] }, water: { board: { water: 1 }, raw: ['stick', 'root'] }, roof: { board: { mend: 1, repair: 1 }, raw: ['leaf', 'stick'] }
  };
  Object.keys(AT).forEach(function (k) { Object.assign(AT[k], W.at[k]); });
  var FOR = { potter: ['clay', 'wood'], smith: ['wood', 'ore'], builder: ['wood', 'stone'], mason: ['stone', 'clay'], shipwright: ['wood'], weaver: ['reeds'], tailor: ['field', 'wood'], tanner: ['wood', 'field'], cook: ['berries', 'wood'], baker: ['wood', 'field'], farmer: ['field'], herder: ['field'], hunter: ['wood', 'roof'], fisher: ['fish', 'wood'], forager: ['berries'], healer: ['herbs', 'wood'], sculptor: ['stone', 'field'], miner: ['stone'], toolmaker: ['wood', 'stone'] };
  function chores(q) {                                 // what somebody who is good at this never gets around to
    var l = ((q.job && FOR[q.job.k]) || ['field', 'wood', 'berries']).concat(['field', 'water', 'roof']).filter(function (k) { return k === 'field' ? G.built('field').length : k === 'roof' ? !!q.home : AT[k].raw.some(function (id) { return G.gettable(id); }); }); return l.length ? (G.chance(0.6) ? l[0] : G.pick(l)) : 'wood';
  }
  /* What somebody could bring: something of their own trade, or what they can find. */
  function brings(p, v) {
    var l = [], k = p.job && p.job.level > 0 ? p.job.k : null, id, it, rich = has('grain') > 40; if (k) for (id in G.S.known) { if (jobFor(id) !== k) continue; it = G.item(id); if ((it.kind === 'goods' || it.kind === 'tool' || it.kind === 'food') && !it.war && !it.w && !it.wheels && (!G.canMake || G.canMake(p, id)) && ready(id) === true && Math.abs(worth({ k: 'thing', item: id }) - v) < 1.8) l.push(id); }
    if (l.length && G.chance(0.6)) return G.pick(l); l = ['berry', 'nut', 'egg', 'fish', 'honey', 'mushroom', 'fruit', 'root'].filter(function (id) { return G.gettable(id) && (id !== 'fish' || G.toolFor('fish').id); }).concat(rich ? ['bread', 'pie', 'flatbread'].filter(function (id) { return known(id) && ready(id) === true; }) : []); return l.length ? G.pick(l) : null;
  }
  function short(w) { var l = G.lackOf ? G.lackOf(G.hereTown()) : NONE, it = w.item && G.item(w.item), top = 0; if (it && l.length) Object.keys(it.uses).forEach(function (k) { G.either(k).forEach(function (id) { l.forEach(function (q) { if (q.item === id && q.n > top) top = q.n; }); }); }); return top; }
  /* The two of them agree on something. p wants it, q does it. first: nobody has ever done this, so it has to be something one can tell. */
  function price(p, q, w, first) {
    var t = G.hereTown(), v = worth(w), own = G.idealsOf ? G.idealsOf(q).own : 0, all = law('common', t) || (!law('own', t) && !!G.spirit && G.spirit(t).own < -20), f = (0.85 + 0.16 * Math.max(0, level(q))) * (1 + Math.min(3, busy(q)) * 0.12) * (1 + short(w) * 0.6) * (1 - bond(p, q) / 260) * (1 + own / 420) * (law('own', t) ? 1.2 : all ? 0.75 : 1) * (0.85 + G.rnd() * 0.35);
    var l = [], days = Math.max(1, Math.round(v * f)), coins = Math.max(1, Math.round(v * f * 1.4)), food, dear = !custom('price', t) && f > 1.45 && own > 20;
    if (custom('price', t)) days = Math.min(days, Math.ceil(v * 1.1)); if (w.k === 'work' && !first) days = 1;
    if (!first && G.chance(p.mate === q.id ? 1 : p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id ? 0.6 : kin(p, q) ? 0.32 : bond(p, q) > 78 ? 0.16 : 0)) return { k: 'gift', n: 0 };
    if (first) return { k: 'days', n: Math.max(4, days), at: chores(q) };
    if (known('coins') && (p.purse || 0) >= coins && !all) l.push([law('own', t) ? 5 : 3.2, { k: 'coins', n: coins }]);
    if (w.k !== 'house' && !all && (food = brings(p, v * f))) l.push([w.k === 'work' ? 5 : 2.4 + (own > 20 ? 0.8 : 0), { k: 'thing', item: food, n: 1 }]);
    if (w.k !== 'work' && G.age(p) < 66) l.push([v > 4.5 ? 4 : 2, { k: 'days', n: days > 21 ? 28 : days > 16 ? 21 : days > 9 ? 14 : days, at: chores(q) }]);
    if (v * f < 3.4 && bond(p, q) > 14) l.push([1.1, { k: 'favor', n: 1 }]); if (w.k !== 'house') l.push([all ? 3 : 0.25 + q.trait.kind * 0.5 + (G.age(p) > 65 ? 1 : 0) - (own > 20 ? 0.2 : 0), { k: 'gift', n: 0 }]);
    if (!l.length) return { k: 'gift', n: 0 }; l = roll(l)[1]; if (dear && (l.k === 'days' || l.k === 'coins')) l.dear = 1; return l;
  }

  /* ================================================================ somebody wants something */
  function make(p, q, w, words, f, t) {
    var k = jobOfWish(w), d = { id: G.id(), who: p.id, by: q.id, town: t.id, what: w, for: f, state: 'asked', since: G.S.tick, until: later(45, 4), done: 0, paid: 0, words: words, names: [p.name, q.name], job: k || (q.job && q.job.k) || 'farmer' };
    if (w.x === undefined) delete w.x; all().push(d); touch(); G.emit('deal', { deal: d, what: 'asked' }); return d;
  }
  /* How many deals there are to be: a village of twenty-five makes one or two in a month. When years fly by, more of what somebody wishes for comes to nothing, so there are more wishes. */
  function wishDay(t, folk) {
    var most = 3 + folk.length / 4, n = 0, i; if (folk.length < 8 && t.deal0 === undefined) return; if (G.fightIn && G.fightIn(t)) return;
    t.wish = r3(Math.min(3 + folk.length / 10, (t.wish || 0) + folk.length * (0.85 + 0.5 * Math.min(1, G.share() * 2)) * (G.today().passed / YEAR) * (law('own', t) ? 1.12 : 1)));
    all().forEach(function (d) { if (d.town === t.id && (d.state === 'asked' || d.state === 'agreed')) n++; });
    while (t.wish >= 1 && n < most) { t.wish = r3(t.wish - 1); for (i = 0; i < 4; i++) if (newDeal(t, folk)) { n++; break; } }
    homeDeals(t, folk);
  }
  function free(p) { return G.age(p) >= 16 && !p.leaving && !dealsOn(p).some(function (d) { return d.who === p.id && d.for.k !== 'favor' && d.what.k !== 'house'; }); }
  function newDeal(t, folk) {
    var S = G.S, x, l = folk.filter(free).map(function (p) { return [0.4 + (100 - p.need.joy) / 100 + (G.age(p) > 60 ? 0.2 : 0), p]; }), p, w, q, first = t.deal0 === undefined, i; if (!l.length) return null;
    p = roll(l)[1]; w = wishes(p, t, folk); if (first) w = w.filter(function (x) { return x[1] === 'thing' || x[1] === 'mend'; }); if (!w.length) return null;
    for (i = 0; i < 6 && w.length; i++) {
      x = roll(w); w.splice(w.indexOf(x), 1); x = x[2](); if (!x) continue; x.unshift(0); l = folk.filter(function (o) { return could(o, p, x[1]); }); q = best(l, function (o) { return appeal(p, o, x[1]); });
      if (q && !(first && (kin(p, q) || G.age(p) < 18 || G.age(q) < 18)) && !(S.trades.first === undefined && G.lean(q, skillOf(jobOfWish(x[1]))) < 0.85)) return make(p, q, x[1], x[2], price(p, q, x[1], first), t);
    }
    return null;
  }
  /* Somebody needs a roof. The town would have built it anyway (js/50-sim.js, plans); now it has somebody who builds it for somebody. */
  function homeDeals(t, folk) {
    var S = G.S; if (folk.length < 8 || t.deal0 === undefined) return;
    S.projects.forEach(function (pr) {
      var it = G.item(pr.what), p, q, w, l, d; if (!it || !it.beds || pr.first || pr.work || pr.site || pr.dealt !== undefined || pr.replace) return; pr.dealt = 0;
      d = all().filter(function (x) { return x.town === t.id && x.what.k === 'house' && !x.what.pr && x.state === 'agreed' && person(x.by); })[0]; if (d) { d.what.pr = pr.id; d.what.item = pr.what; d.words = thing(pr.what); pr.dealt = d.id; pr.by = d.by; return; }
      l = folk.filter(function (o) { return G.age(o) >= 18 && !dealsOn(o).some(function (d) { return d.who === o.id && d.what.k === 'house'; }); });
      p = l.filter(function (o) { return !o.home; }).sort(function (a, b) { return (b.mate ? 1 : 0) - (a.mate ? 1 : 0) || a.born - b.born; })[0] || l.filter(function (o) { return pr.why && pr.why.indexOf(o.name + ' ') === 0; })[0] || best(l, function (o) { var b = o.home && G.byId(S.builds, o.home); return b ? 9 - (G.item(b.k).rest || 0) + (o.mate ? 1 : 0) : 0; }); if (!p) return;
      w = { k: 'house', item: pr.what, n: 1, pr: pr.id }; q = best(folk.filter(function (o) { return could(o, p, w) && o !== p && o.id !== p.mate; }), function (o) { return appeal(p, o, w) + (G.canMake && !G.canMake(o, pr.what) ? -60 : 0); }); if (!q || at(p, jobFor(pr.what)) > level(q)) return;
      d = make(p, q, w, thing(pr.what), price(p, q, w), t); pr.dealt = d.id; d.until = later(120, 5);
    });
  }

  /* ================================================================ one step after the other
     js/40-mind.js asks when somebody decides what to do next. Everything here is an ordinary act made of ordinary steps, with deal: whose it is, and part: which piece of it. */
  function talks(q) { return q && !q.at && q.act && !q.in && q.pose !== 'sleep' && !q.act.busy && !(q.carry && q.carry.parts) && ['sleep', 'drink', 'talk', 'think', 'explore', 'heal', 'care', 'rite', 'meet', 'fight', 'hide', 'leave', 'learn'].indexOf(q.act.type) < 0; }
  function act(type, label, steps, more) { return Object.assign({ type: type, label: label, steps: steps, i: 0, n: 0 }, more || {}); }
  function toBuild(b) { return ['go', b.x, b.y, b.w || 1, b.h || 1, 1]; }
  function pile() { return G.built('stock')[0] || G.S.map.camp; }
  function visit(p, q, label, d, part) { return act('talk', label, [['meet', q.id], ['do', 'greet', q.id], ['speak', q.id], ['do', 'talked', q.id]], { with: q.id, deal: d.id, part: part }); }
  function spotBy(q) { var b = q.home && G.byId(G.S.builds, q.home); if (!b) b = pile(); return toBuild(b); }
  function mark(a, d, part, label) { if (!a) return null; a.deal = d.id; a.part = part; if (label) a.label = label; return a; }
  /* A day of work for somebody else: what needs doing there, or something they carry home for them. */
  function labor(p, d, k, whom, part) {
    var A = AT[k] || AT.wood, jobs = G.jobs(), o = { b: whom.name }, i, j, a = null, raw;
    if (A.board) for (i = 0; i < jobs.length && !a; i++) { j = jobs[i]; if (j.done || !A.board[j.k] || (j.k === 'mend' && whom.home && k === 'roof' && (j = { k: 'mend', build: whom.home, u: 0 }, false))) continue; a = G.actOf(p, j); if (a) return mark(a, d, part, fill(W.job[j.k] ? G.pick(W.job[j.k]) : A.label, p, o)); }
    raw = A.raw.filter(function (id) { return G.gettable(id); }); if (raw.length) a = G.actOf(p, { k: 'gather', id: raw[0], n: G.carryCap(p), u: 0 }) || (raw[1] && G.actOf(p, { k: 'gather', id: raw[1], n: G.carryCap(p), u: 0 }));
    return mark(a || act('mend', '', [spotBy(whom), ['craft', 62, G.toolFor('cut').id || 'stick']], { skill: 'build', small: true }), d, part, fill(A.label, p, o));
  }
  /* The one who makes it. */
  function making(p, d) {
    var w = d.what, who = person(d.who), x = person(w.x), a = null, m, b, o = { a: who.name, w: d.words, x: x ? x.name : '' };
    if (w.k === 'thing') {
      m = ready(w.item); if (m === true && G.figuredOut) G.figuredOut(p, w.item); if (m === true) return mark(G.actOf(p, { k: 'make', id: w.item, u: 0 }), d, 'make', fill('Making {w}' + (x ? '' : ' for {a}'), p, o));
      if (has(w.item) && d.tries > 3) return act('make', fill('Finishing {w}' + (x ? '' : ' for {a}'), p, o), [toBuild(pile()), ['craft', 46, null]], { skill: 'craft', deal: d.id, part: 'make' }); if (!m) return null;         // the parts are used up, but there is one in the stores that only needs a good hand
      a = G.RAW[m] ? G.actOf(p, { k: 'gather', id: m, n: 2, u: 0 }) : ready(m) === true && (!G.canMake || G.canMake(p, m)) ? G.actOf(p, { k: 'make', id: m, u: 0 }) : null; return mark(a, d, 'parts', fill('Getting {m} for {a}', p, { a: who.name, m: lower(G.nameOf(m, 2)) }));
    }
    if (w.k === 'mend') { b = G.byId(G.S.builds, w.b); return b ? act('mend', fill(G.pick(W.job.roof), p, o), [toBuild(b), ['craft', b.hurt ? 92 : 64, G.toolFor('cut').id || 'stick'], ['do', b.hurt ? 'repaired' : 'mended', b.id]], { at: b.id, skill: 'build', deal: d.id, part: 'make' }) : null; }
    if (w.k === 'work') return labor(p, d, w.at, who, 'make');
    if (w.k === 'heal') { b = who.in && G.byId(G.S.builds, who.in); if (!b && !talks(who)) return null; return act('heal', fill(G.pick(W.job.heal), p, o), (has('herb_remedy') ? [toBuild(pile()), ['do', 'takeRemedy']] : []).concat(b ? [toBuild(b)] : [['meet', who.id], ['do', 'trade', 'with', who.id, 56, 'sit', 'Being looked after']], [['craft', 40, null]]), { at: who.id, skill: 'care', deal: d.id, part: 'make' }); }
    if (w.k === 'teach') return x && talks(x) ? act('teach', fill(G.pick(W.job.teach), p, o), [['meet', x.id], ['do', 'trade', 'with', x.id, 74, 'sit', 'Learning with ' + p.name], ['pose', 'talk', 70]], { with: x.id, skill: 'study', deal: d.id, part: 'make' }) : null;
    if (w.k === 'song') { m = ['lyre', 'bone_flute', 'drum'].filter(function (id) { return has(id) || (p.own && p.own[id]); })[0]; x = x && talks(x) ? x : who; return talks(x) ? act('music', fill(G.pick(W.job.song), p, o), [['meet', x.id], ['do', 'trade', 'with', x.id, 78, 'sit', 'Listening to ' + p.name], m ? ['music', 74, m] : ['pose', 'dance', 74]], { with: x.id, deal: d.id, part: 'make' }) : null; }
    return null;
  }
  /* Bringing it over. It is in their hands on the way. */
  function bringing(p, q, id, d, part, label) { return !talks(q) ? null : act('bring', label, [['do', 'trade', 'take', d.id, id], ['meet', q.id], ['do', 'trade', 'with', q.id, 26, 'talk', 'Looking at something'], ['pose', 'talk', 24]], { with: q.id, deal: d.id, part: part }); }
  function paysTo(d) { return person(d.heir || d.by); }
  /* What p could do about this deal right now: {u, act} or null. */
  function todo(p, d, t) {
    var S = G.S, who = person(d.who), by = person(d.by), to, day = G.date().days, f = d.for, late = t > C.DUSK + 8, fast = G.today().passed > 3; if (!who || (d.wait || 0) > S.tick) return null;
    if (d.state === 'asked') return p === who && by && talks(by) ? { u: 63, act: function () { return visit(p, by, 'Asking ' + by.name + ' for ' + d.words, d, 'ask'); } } : null;
    if (d.state === 'agreed') {
      if (p !== by || d.what.k === 'house') return null;
      if (d.done < 1) return (late && d.what.k !== 'song') || (d.what.k === 'song' && t < 190) || (!fast && d.on === day && d.what.k !== 'thing') ? null : { u: 62, act: function () { return making(p, d); } };
      return talks(who) ? { u: 64, act: function () { return bringing(p, who, d.what.item, d, 'hand', 'Bringing ' + d.words + (d.what.x ? '' : ' to ' + who.name)); } } : null;
    }
    to = paysTo(d); if (p === who && to && !d.slack && (f.k === 'days' || f.k === 'thing' || (f.k === 'favor' && d.due))) {
      if (f.k === 'thing' && d.got) return talks(to) ? { u: 63, act: function () { return bringing(p, to, f.item, d, 'pay', 'Bringing ' + to.name + ' ' + goods(f.item)); } } : null;
      if (late || (!fast && d.on === day)) return null;
      if (f.k === 'thing') return { u: 61, act: function () { return getting(p, d, to); } }; return { u: 61, act: function () { var a = labor(p, d, f.at || 'field', to, 'day'); bubble(p, 'ui_deal'); return a; } };
    }
    if (p === to && p === by && d.slack === 1 && !d.told && G.cal() > d.half && talks(who)) return { u: 62, act: function () { return visit(p, who, 'Asking ' + who.name + ' about something', d, 'late'); } };
    return null;
  }
  function getting(p, d, to) { var id = d.for.item, a = G.RAW[id] ? G.actOf(p, { k: 'gather', id: id, n: G.carryCap(p), u: 0 }) : !G.canMake || G.canMake(p, id) ? G.actOf(p, { k: 'make', id: id, u: 0 }) : null; return mark(a || (d.tries > 5 ? labor(p, d, 'wood', to, 'day') : null), d, a ? 'got' : 'day', a ? 'Getting ' + goods(id) + ' for ' + to.name : ''); }
  G.tradeAct = function (p) {
    var l = dealsOn(p), n = p.need, j = p.job, t, i, o, top = null, day; if ((!l.length && !j) || p.sick || p.guest || p.leaving) return null;
    t = G.date().t; if (t < 34 || t > C.NIGHT - 22 || n.food < 41 || n.water < 36 || n.rest < 28 || n.warm < 32 || (law('day') && t > 60 && G.date().days % 7 === 6)) return null;
    for (i = 0; i < l.length; i++) { o = todo(p, l[i], t); if (o && (!top || o.u > top.u)) { top = o; top.d = l[i]; } }
    if (!top && j && j.with && t < C.DUSK) { o = person(j.with); day = G.date().days; if (o && talks(o) && (j.ask || (j.day !== day && G.hash(p.id, day, 67) < 0.4))) return { u: 61, act: function () { return j.ask ? asking(p, o) : watching(p, o); } }; }
    if (!top) return j && j.level > 0 && t > (j.k === 'singer' ? 290 : 185) && t < C.DUSK + 14 && j.hour !== G.date().days && G.hash(p.id, G.date().days, 73) < 0.25 && !pressed(64) ? { u: 59, act: function () { return ownHour(p); } } : null; o = top.act; return { u: top.u - (inventing(p) || pressed(72) ? 13 : 0), act: function () { var d = top.d, a = o(); d.tries = (d.tries || 0) + 1; if (!a) d.wait = G.S.tick + Math.min(240, 30 * d.tries); else if (d.tries > 6) d.wait = G.S.tick + 40; return a; } };
  };
  /* Whoever is making something that has never been there before has no time for shoes. */
  function inventing(p) { return G.S.projects.some(function (q) { return q.first && q.by === p.id; }); }
  /* Somebody young asks whether they may learn it, and later watches. */
  function asking(p, m) { return act('talk', 'Asking ' + m.name + ' something', [['meet', m.id], ['do', 'greet', m.id], ['speak', m.id], ['do', 'talked', m.id]], { with: m.id, learn: 'ask' }); }
  function watching(p, m) { p.job.day = G.date().days; return act('learn', fill(G.pick(W.job.watch), p, { b: m.name }), [['meet', m.id], ['pose', 'think', 34], ['meet', m.id], ['pose', 'work', 30]], { with: m.id, learn: 'watch', skill: J[p.job.k].skill }); }

  /* An hour of their own at what they are known for, once the work is done, on about one day in four: a lesson for whoever is small enough, a tune by the fire, the same pot once more. */
  var rush = { S: null, by: {} };                      // the job board is worked out anew whenever something comes into the stores, so it is not asked every time
  function pressed(u) { var t = G.hereTown(), S = G.S, r, j, i; if (rush.S !== S) rush = { S: S, by: {} }; r = rush.by[t.id]; if (!r || S.tick - r.at > 40 || S.tick < r.at) { r = rush.by[t.id] = { at: S.tick, u: 0 }; j = G.jobs(); for (i = 0; i < j.length; i++) if (!j[i].done) { r.u = j[i].u; break; } } return r.u >= u; }
  function ownHour(p) {
    var k = p.job.k, l = W.hour[k], x, b, m, o = {}; p.job.hour = G.date().days;
    if (k === 'teacher') { x = best(G.folk().filter(function (q) { var a = G.age(q); return a >= 5 && a < 14 && talks(q) && G.dist(p.x, p.y, q.x, q.y) < 30; }), function (q) { return -G.dist(p.x, p.y, q.x, q.y) - (q.skill.study || 0) * 0.1; }); return x ? act('teach', fill(G.pick(l), p, { x: x.name }), [['meet', x.id], ['do', 'trade', 'with', x.id, 62, 'sit', 'Learning with ' + p.name], ['pose', 'talk', 58]], { with: x.id, learn: 'hour', skill: 'study' }) : null; }
    b = k === 'singer' ? G.built('campfire')[0] : placeOf(k) || (p.home && G.byId(G.S.builds, p.home)) || pile(); if (!b) return null; m = k === 'singer' ? ['lyre', 'bone_flute', 'drum'].filter(has)[0] : null;
    return act(k === 'singer' ? 'music' : 'craft', fill(G.pick(l), p, o), [toBuild(b), m ? ['music', 60, m] : ['craft', 50, TOOLS[k].filter(has)[0] || null]], { learn: 'hour', skill: J[k].skill });
  }

  /* js/40-mind.js: something in the middle of an act. */
  G.tradeDo = function (p, a, s) {
    var q, d, id; if (s[2] === 'with') { q = person(s[3]); if (!talks(q)) return -1; G.release(q); q.act = act('talk', s[6], [['pose', s[5], s[4]]], { with: p.id }); turnTo(p, q); turnTo(q, p); return 1; }
    if (s[2] === 'take') { d = deal(s[3]); id = s[4]; if (!d) return -1; if (d.out && has(id)) G.addStock(id, -1); d.out = 1; p.carry = { id: id, n: 1 }; return 1; }
    return 1;
  };
  function turnTo(p, q) { var dx = G.dx(p.x, q.x), dy = q.y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; }

  /* What they say to each other: js/45-talk.js asks. Whoever is standing there because of a deal talks about nothing else. */
  G.tradeTalk = function (p, q) {
    var a = p.act, d, lv, f, topic, o, t; if (!a) return null; lv = G.speech(p, q);
    if (a.learn === 'ask' && q.id === a.with) return { topic: 'learn_ask', w: 999, slots: { job: lower(word(p.job.k, G.hereTown(), p)) } };
    if (a.deal === undefined) return gossip(p, q); d = deal(a.deal); if (!d || q.id !== a.with) return null; f = d.for; o = { wish: d.words, pay: payWords(f, lv), offer: '' };
    if (a.part === 'late') return { topic: 'deal_late', w: 999, slots: o };
    if (a.part !== 'ask') return null; if (a.yes === undefined) { a.no = refuses(q, p, d); a.yes = !a.no; }
    topic = a.no ? 'deal_no' : 'deal_' + f.k; if (f.k === 'days' || f.k === 'coins') o.offer = payWords(f, lv, Math.max(1, Math.round(f.n * 0.6 - 0.2))); else o.offer = lv < 2 ? 'nuts' : G.pick(W.offer); if (o.offer === o.pay) topic = 'deal_yes';
    return { topic: topic, w: 999, slots: o };
  };
  /* "Small. Four days of weeding." What it costs often begins a sentence. */
  var converse = G.converse;
  G.converse = function (p, q) { var r = converse(p, q); if (/^(deal_|learn_)/.test(r.topic)) r.lines = r.lines.map(function (s) { return s.replace(/([.?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }); return r; };
  /* Why somebody would rather not, or null. */
  function refuses(q, p, d) {
    if (all().some(function (o) { return o.who === p.id && o.end === 'unpaid' && G.since(o.at) < 4; }) && !G.chance(0.4)) return 'owes'; if (d.what.k === 'house') return null;
    if (busy(q) > 1 + Math.max(0, level(q)) && G.chance(0.7)) return 'busy'; if (q.trait.kind < 0.35 && bond(p, q) < 12 && G.chance(0.35)) return 'sore'; if ((q.need.rest < 34 || G.age(q) > 68) && G.chance(0.3)) return 'tired'; return G.chance(0.05) ? 'busy' : null;
  }
  /* Two others, and somebody who is good at something. */
  function gossip(p, q) {
    var m, l, j; if (G.age(p) < 14 || G.age(q) < 14 || !G.S.trades || G.S.trades.first === undefined || !G.chance(0.22)) return null;
    l = G.S.people.filter(function (o) { return o !== p && o !== q && o.town === p.town && level(o) > 1 && !o.guest; }); if (!l.length) return null; m = G.pick(l); j = m.job;
    return { topic: 'deal_talk', w: 5, slots: { name: m.name, job: lower(word(j.k, G.hereTown(), m)) }, after: function () { famous(m, 1.5 * Math.min(1, G.share() * 3)); } };
  }

  /* ================================================================ something has been done
     js/40-mind.js tells G.lived whenever an act is over. js/49-goals.js was there first. */
  var lived = G.lived;
  G.lived = function (p, a) { if (lived) lived(p, a); if (p.died === undefined && !p.at) { worked(p, a); if (a.deal !== undefined) step(p, a); else if (a.learn) lesson(p, a); } };
  function worked(p, a) {
    var k = doneJob(a), t, q; if (!k || G.age(p) < 10) return; t = G.townOf(p); train(p, t, k, a.type === 'plant' || a.type === 'water' || a.type === 'care' ? 0.5 : 1);
    if (at(p, k) > 2) {                                // what comes from the hands of a master lasts longer, and works better
      if (a.type === 'heal' && a.at && (q = person(a.at)) && q.sick) q.sick = Math.max(G.S.tick + 30, q.sick - DAY);
      if (a.type === 'make' && a.gain && (G.item(a.gain.id) || {}).kind === 'tool' && G.S.worn) G.S.worn[a.gain.id] = Math.max(-25, (G.S.worn[a.gain.id] || 0) - 25);
      if (a.type === 'make' && a.gain && (G.item(a.gain.id) || {}).food) folkOf(t).forEach(function (o) { if (o !== p && G.dist(o.x, o.y, p.x, p.y) < 6) glad(o, 2); });
    }
  }
  function lesson(p, a) {
    var j = p.job, m = person(a.with), t = G.townOf(p); if (!j) return;
    if (a.learn === 'hour') { train(p, t, j.k, 2.4 / J[j.k].w); glad(p, 9); if (m && a.type === 'teach') { m.skill.study = Math.min(100, r3((m.skill.study || 0) + (100 - (m.skill.study || 0)) * 0.05 * Math.max(0.05, G.share()))); G.bond(p, m, 2); glad(m, 6); } return; }
    if (!m || j.with !== m.id) return;
    if (a.learn === 'ask') { delete j.ask; G.bond(p, m, 6); tell(p, 'begin', { b: m.name, job: lower(word(j.k, t, p)) }); tell(m, 'pupil', { b: p.name }); G.emit('deal', { p: p, by: m, what: 'learns' }); return; }
    train(p, null, j.k, 5 / J[j.k].w); p.skill[J[j.k].skill] = Math.min(100, r3((p.skill[J[j.k].skill] || 0) + (100 - (p.skill[J[j.k].skill] || 0)) * 0.05 * Math.max(0.05, G.share()))); G.bond(p, m, 1.5); m.need.company = Math.min(100, m.need.company + 8); if (G.chance(0.12)) tell(p, 'watch', { b: m.name });
  }
  /* One piece of a deal is behind them. */
  function step(p, a) {
    var d = deal(a.deal), w, per = Math.max(1, G.today().passed), q, it; if (!d || !OPEN[d.state]) return; d.tries = 0; w = d.what;
    if (a.part === 'ask') { if (d.state === 'asked') { if (a.yes) agree(d); else refuse(d, a.no || 'busy'); } return; }
    if (a.part === 'late') { d.told = 1; d.slack = G.chance(0.72) ? 0 : 2; tell(person(d.who), d.slack ? 'shrug' : 'ashamed', slots(d)); d.until = Math.max(d.until, later(40, 2)); return; }
    if (a.part === 'make') {
      if (d.state !== 'agreed') return; d.on = G.date().days;
      if (w.k === 'thing') { if (has(w.item)) G.addStock(w.item, -1); d.done = 1; d.q = quality(p, w); return; }
      d.done = r3(Math.min(1, d.done + (w.k === 'teach' || w.k === 'work' ? per / (w.k === 'teach' ? w.n * 2 : w.n) : 1))); if (w.k === 'teach' && (q = person(w.x))) teach(q, w, p); if (d.done >= 1) { d.q = quality(p, w); delivered(d); } return;
    }
    if (a.part === 'hand') { p.carry = null; delete d.out; if (d.state === 'agreed') delivered(d); return; }
    if (a.part === 'got') { d.got = 1; d.on = G.date().days; it = d.for.item; if (has(it)) G.addStock(it, -1); return; }
    if (a.part === 'pay') { p.carry = null; delete d.out; receive(d); paid(d); return; }
    if (a.part === 'day') { d.on = G.date().days; d.paid = r3(Math.min(1, d.paid + (d.for.k === 'days' ? per / d.for.n : 1))); if (d.paid >= 1) paid(d); else if (G.chance(0.25)) tell(p, 'days', slots(d)); }
  }
  function teach(q, w, p) { var k = w.item === 'writing' ? 'study' : p.job ? J[p.job.k].skill : 'craft'; q.skill[k] = Math.min(100, r3((q.skill[k] || 0) + 6 * Math.max(0.2, Math.sqrt(G.share())))); glad(q, 8); }
  /* How good it has become: 0 to 3. */
  function quality(p, w) { var k = jobOfWish(w), l = at(p, k); return Math.round(G.clamp((l < 0 ? (p.skill[skillOf(k)] || 0) / 60 : l) + (G.chance(0.12) ? -1 : 0) + (G.chance(0.1) ? 1 : 0), 0, 3)); }

  function agree(d) {
    var t = town(d.town), p = person(d.who), q = person(d.by), S = G.S, o = slots(d), pr, first = S.trades.first === undefined; if (!p || !q) return;
    d.state = 'agreed'; d.until = d.what.k === 'house' ? later(3.5 * YEAR, 28) : later(110, 11); d.told = 0; touch();
    if (d.what.pr && (pr = G.byId(S.projects, d.what.pr))) { pr.by = q.id; pr.why = say(null, 'why', o); }
    if (d.for.k === 'gift') tell(p, 'freely', o, 'ui_deal'); else tell(p, 'asked', o, 'ui_deal'); if (d.for.k !== 'gift') tell(q, 'promised', o, 'ui_deal');
    if (d.for.dear) { G.bond(p, q, -4); famous(q, -4); if (G.chance(0.3) && G.grudge) G.grudge(p, q, 14, 'work', { k: 'greedy' }); }
    if (t.deal0 === undefined) { t.deal0 = S.tick; o.word = G.cap(d.words); G.log('deal', say(p, first ? 'first.' + (d.for.k === 'days' ? 'days' : 'other') : 'firstTown', o), { who: [p.id, q.id], what: d.what.item || null, big: first }); if (first) { S.trades.first = S.tick; G.emit('deal', { deal: d, what: 'first' }); } }
    G.emit('deal', { deal: d, what: 'agreed' }); if (d.what.pr && !pr && d.what.b) houseDone(d, q);          // it went up faster than anybody could ask
  }
  function refuse(d, why) {
    var p = person(d.who), q = person(d.by), o = slots(d), other, w; d.why = why; if (p) { tell(p, 'no.' + why, o, 'ui_deal'); glad(p, -4); G.bond(p, q, why === 'sore' ? -4 : -1); }
    if (why === 'busy' && G.grudge && p && G.chance(0.1)) { other = dealsOn(q).filter(function (x) { return x.by === q.id && x !== d; })[0]; w = other && person(other.who); if (w && w !== p) G.grudge(p, w, 12, 'work', { k: 'queue' }); }
    close(d, 'no');
  }
  /* It is done, and in the hands of whoever wanted it. */
  function delivered(d) {
    var p = person(d.who), q = person(d.by), w = d.what, o, x = person(w.x), bad, b, it; if (!p) return; d.done = 1; d.state = 'made'; d.half = later(20, 1.4); d.until = later(d.for.k === 'favor' ? 2.4 * YEAR : Math.max(75, d.for.n * 3), d.for.k === 'favor' ? 6 : 6); touch(); o = slots(d);
    if (w.k === 'thing') {
      it = G.item(w.item); if (w.slot && it && it.kind === 'wear') putOn(p, w, d.q, d.by); else if (x && x !== p && /ring|necklace|bracelet|brooch|comb/.test(w.item)) { mine(x, w.item); G.bond(p, x, 5); glad(x, 16); tell(p, 'gave', o, w.item); } else mine(p, w.item);
    } else if (w.k === 'heal') { p.helped = true; p.health = Math.min(100, p.health + 14 + 5 * d.q); if (p.sick) p.sick = Math.max(G.S.tick + 30, p.sick - DAY * (1 + 0.4 * d.q)); }
    else if (w.k === 'teach' && x) x.taught = (x.taught || 0) + (w.item === 'writing' ? 2 : 1);
    else if (w.k === 'song') { glad(p, 18); p.need.company = Math.min(100, p.need.company + 20); if (p.grief) p.grief -= DAY; } else if (w.k === 'house') { b = G.byId(G.S.builds, w.b); if (b) { if (d.q) b.fine = d.q; moveTo(p, b); } }
    glad(p, 8 + 3 * d.q); bad = G.chance([0.15, 0.06, 0.02, 0.004][d.q]) && w.k !== 'song' && w.k !== 'work' && w.k !== 'teach';
    if (q) {
      if (q.job) { q.job.done++; if (/thing|house|song/.test(w.k) && (!q.job.best || G.chance(0.3) || w.k === 'house')) q.job.best = { what: bare(d), for: p.name, t: G.S.tick }; if (jobOfWish(w) === q.job.k) famous(q, (5 + 3 * d.q) * (w.k === 'house' ? 1.8 : 1)); }
      G.bond(p, q, 1.2 + d.q * 0.5); if (jobOfWish(w)) train(q, null, jobOfWish(w), 2 / J[jobOfWish(w)].w / Math.max(0.02, G.share()));
      if (bad) { d.bad = 1; famous(q, -14); tell(p, 'leaks.' + (w.k === 'house' || w.k === 'mend' ? 'roof' : w.k === 'heal' ? 'heal' : 'thing'), o, 'ui_deal'); if (b && w.k === 'house') { b.hurt = 1; delete b.fine; } if (G.grudge && G.chance(0.4)) G.grudge(p, q, 14, 'work', { k: 'leaks' }); }
      else if (G.chance(w.k === 'house' ? 1 : 0.6)) tell(p, 'got.' + w.k + (w.k === 'thing' && d.q > 2 ? 'Fine' : ''), o, w.item && G.item(w.item) ? w.item : 'ui_deal');
    }
    G.emit('deal', { deal: d, what: 'made' }); if (d.for.k === 'gift') { d.paid = 1; if (q && p !== q) p.thank = p.thank || q.id; if (q && G.deed && !kin(p, q)) G.deed(q, 'helped', p, { quiet: 1 }); paid(d); return; }
    if (d.for.k === 'coins') { if ((p.purse || 0) >= d.for.n && q) { p.purse = r1(p.purse - d.for.n); q.purse = r1(Math.min(99, (q.purse || 0) + d.for.n)); paid(d); return; } d.for = { k: 'days', n: Math.max(1, Math.round(d.for.n / 1.5)), at: q ? chores(q) : 'wood' }; }          // the purse was lighter than it had felt
    if (d.for.k !== 'favor') d.slack = G.chance(slack(p)) ? 1 : 0;
  }
  /* How likely somebody is to forget what they owe. */
  function slack(p) { var m = p.moral || {}; return G.clamp(0.07 + ((m.own || 0) - (m.duty || 0)) / 700 - (p.trait.careful - 0.5) * 0.05, 0.015, 0.16) * (law('promise') ? 0.5 : 1) * (custom('given') ? 0.3 : 1); }
  function putOn(p, w, q, by) { if (w.slot === 'head') p.head = w.item; else if (w.slot === 'feet') p.feet = w.item; else p.wear = { id: w.item, since: G.S.tick }; p.fine = p.fine || {}; if (q > 1) p.fine[w.slot] = { q: q, by: by, id: w.item }; else delete p.fine[w.slot]; G.fx('star', p.x, p.y - 1); }
  function mine(p, id) { var o = p.own || (p.own = {}), k = Object.keys(o); if (!o[id] && k.length > 7) { delete o[k[0]]; G.addStock(k[0], 1); } o[id] = (o[id] || 0) + 1; }
  function moveTo(p, b) { var S = G.S, l = S.people.filter(function (o) { return o === p || o.id === p.mate || ((o.mom === p.id || o.dad === p.id) && G.age(o) < 18 && o.town === p.town); }), it = G.item(b.k); if (S.people.some(function (o) { return o.home === b.id && l.indexOf(o) < 0; })) return; l.slice(0, it.beds).forEach(function (o) { if (!o.at) o.home = b.id; }); }
  function receive(d) { var q = paysTo(d), it = G.item(d.for.item); if (!q || !it) return; if (it.food) { G.addStock(d.for.item, 1); q.need.food = Math.min(100, q.need.food + 8); } else mine(q, d.for.item); if (G.chance((0.03 + ((person(d.who).moral || {}).own || 0) / 2500) * (known('scales') ? 0.4 : 1))) { d.foul = 1; tell(q, 'foul', slots(d), d.for.item); if (G.grudge && G.chance(0.6)) G.grudge(q, person(d.who), 14, 'work', { k: 'badpay' }); } }
  function paid(d) {
    var p = person(d.who), q = paysTo(d), o = slots(d); d.paid = 1; if (p && q) { G.bond(p, q, 1.2); glad(q, 6); if (d.for.k !== 'gift') { o.b = q.name; if (G.chance(0.75)) tell(p, 'paid.' + d.for.k, o, 'ui_deal'); if (G.chance(0.3)) tell(q, 'even', o, 'ui_deal'); if (G.deed && d.for.k !== 'coins') G.deed(p, 'kept', q, { quiet: 1 }); } }
    close(d, 'paid');
  }

  /* ================================================================ when something comes in between */
  function broken(d, end) {
    var p = person(d.who), q = person(d.by), o = slots(d), heirs, h, pr; if (!OPEN[d.state]) return; if (d.what.pr && (pr = G.byId(G.S.projects, d.what.pr))) pr.dealt = 0;
    if (end === 'died' || end === 'gone') {
      if (!q && p && d.state === 'made' && d.for.k !== 'favor') {                          // it is paid all the same, to whoever comes after them
        h = G.person(d.by); heirs = h ? [person(h.mate)].concat((h.kids || NONE).map(person)).filter(function (x) { return x && x !== p && x.town === d.town && G.age(x) >= 12; }) : NONE; if (end === 'died' && heirs[0] && !d.heir) { d.heir = heirs[0].id; o.x = heirs[0].name; tell(p, 'heir', o, 'ui_deal'); touch(); return; }
      }
      if (p) { tell(p, (d.state === 'made' ? 'left.owed' : 'left.' + end), o, 'ui_deal'); glad(p, -5); } else if (q) tell(q, (d.state === 'made' ? 'left.unpaid' : 'left.made'), o, 'ui_deal'); if (d.done === 1 && d.state === 'agreed' && d.what.k === 'thing') inTown(town(d.town), function () { G.addStock(d.what.item, 1); });
    } else if (end === 'unpaid') { if (q) { tell(q, 'unpaid', o, 'ui_deal'); if (p && G.grudge) G.grudge(q, p, 24, 'work', { k: 'unpaid' }); if (p) G.bond(p, q, -10); } if (p && G.deed) G.deed(p, 'broke', q, {}); }
    else { if (p) { tell(p, 'late', o, 'ui_deal'); glad(p, -5); } if (q) { famous(q, -5); if (p) G.bond(p, q, -2); if (G.deed && end === 'late') G.deed(q, 'broke', p, { quiet: 1 }); } }
    close(d, 'broken', end);
  }
  /* Every day: what has taken too long, who is gone, which house stands. */
  function dealsDay() {
    var S = G.S, now = G.cal(); all().slice().forEach(function (d) {
      var p, q, b, away; if (!OPEN[d.state]) return; p = person(d.who); q = person(d.by); if (!p) { broken(d, 'died'); return; } if (!q && d.state !== 'made') { broken(d, 'died'); return; } if (d.state === 'made' && !paysTo(d)) { broken(d, 'died'); return; }
      away = p.at || p.guest || (q && (q.at || q.guest)); if (away) { if (!(d.off > YEAR * 2)) { d.off = (d.off || 0) + G.today().passed; d.until = Math.round(d.until + G.today().passed * DAY); return; } } else if (p.town !== d.town || (q && q.town !== d.town)) { broken(d, 'gone'); return; }
      if (d.what.pr && d.state === 'agreed') { b = G.byId(S.projects, d.what.pr); if (b) { d.done = r3(G.progress(b).share * 0.98); if (b.site) d.what.b = b.site; } else houseDone(d, q); if (d.state !== 'agreed') return; }
      if (d.for.k === 'favor' && d.state === 'made' && !d.due && G.rare(0.09)) d.due = 1;
      if (now <= d.until) return; if (d.state === 'asked') { close(d, 'no', 'missed'); return; } if (d.state === 'agreed') { broken(d, d.what.k === 'house' ? 'stuck' : 'late'); return; }
      if (d.for.k === 'favor') { tell(p, 'forgot', slots(d), 'ui_deal'); d.paid = 1; close(d, 'paid', 'forgot'); return; } if (d.slack === 0 && !d.more) { d.more = 1; d.until = later(60, 4); return; } if (d.heir || (!d.slack && d.paid > 0.5)) { d.paid = 1; close(d, 'paid', 'forgot'); return; } broken(d, 'unpaid');
    });
  }
  function houseDone(d, q) { var b = G.byId(G.S.builds, d.what.b); if (b && b.k === d.what.item) { d.q = Math.max(0, at(q, jobFor(b.k)) < 0 ? 1 : at(q, jobFor(b.k))); inTown(town(d.town), function () { delivered(d); }); } else { d.what.pr = 0; d.done = 0; delete d.what.b; } }          // there was not enough to build with. The next plan will do: homeDeals
  G.on('made', function (e) {                          // a house that somebody is good at building
    var it = e && G.item(e.id), S = G.S, b; if (!it || !it.beds || !S.builds.length) return; b = S.builds.filter(function (q) { return q.k === e.id && q.tick === S.tick; })[0]; if (!b) return; var q = person(b.by), l = q ? at(q, jobFor(e.id)) : -1; if (l > 1) b.fine = l; else delete b.fine;
    all().slice().forEach(function (d) { if ((d.state === 'agreed' || d.state === 'asked') && d.what.pr && !G.byId(S.projects, d.what.pr) && (d.what.b === b.id || !d.what.b) && d.town === b.town) { d.what.b = b.id; if (d.state === 'agreed') houseDone(d, q); } });
  });

  /* ---- somebody dies, and with them what only they knew ---- */
  G.on('death', function (e) {
    var p = e && e.p, j = p && p.job, t = p && town(p.town), S = G.S, l, after, o, heirs, k; if (!p) return; all().slice().forEach(function (d) { if (OPEN[d.state] && (d.who === p.id || d.by === p.id || d.heir === p.id)) { if (d.heir === p.id) { d.paid = 1; close(d, 'paid', 'forgot'); } else broken(d, 'died'); } });
    heirs = [person(p.mate)].concat(p.kids.map(person)).filter(function (q) { return q && q.town === p.town && G.age(q) >= 5; }); if (p.own) { for (k in p.own) if (heirs.length) mine(heirs[G.int(0, heirs.length - 1)], k); else if (t) inTown(t, function () { G.addStock(k, 1); }); } if (p.purse && !G.purseGap && heirs.length) heirs[0].purse = r1(Math.min(99, (heirs[0].purse || 0) + p.purse));
    S.people.forEach(function (q) { if (q.job && q.job.with === p.id) { delete q.job.with; delete q.job.until; delete q.job.ask; tell(q, 'orphan', { b: p.name }); } }); if (!j || j.level < 2 || !t) return;
    l = folkOf(t).filter(function (q) { return q !== p && q.job && q.job.k === j.k; }); after = l.filter(function (q) { return q.job.from === p.id; }).sort(function (a, b) { return b.job.level - a.job.level; })[0]; o = { a: p.name, job: lower(word(j.k, t, p)), t: low(t), can: W.can[j.k] };
    if (after) { o.b = after.name; famous(after, 12); tell(after, 'tools', o); if (j.level > 2) G.log('deal', say(p, 'goesOn', o), { who: [after.id, p.id] }); } else if (!l.some(function (q) { return q.job.level > 0; }) && folkOf(t).length > 5) { (t.miss = t.miss || {})[j.k] = S.tick; G.log('deal', say(p, 'lastOne', o), { who: [p.id], big: j.level > 2 && !(S.trades.lost > S.tick - DAY * 30) }); if (j.level > 2) S.trades.lost = S.tick; G.emit('deal', { p: p, town: t, what: 'lost', k: j.k }); }
  });
  /* The earth has moved, or the wind has been through: a house that somebody took trouble over has a crack where others have a hole. */
  G.on('woe', function (e) {
    var w = e && e.woe, n = 0, by = null; if (!w || e.what !== 'ends' || !/quake|tremor|storm|twister|wave/.test(w.k)) return;
    G.S.builds.forEach(function (b) { if (b.fine && b.hurt && b.hurtBy === w.k && b.tick < w.from) { b.hurt = Math.max(0, b.hurt - (b.fine > 2 ? 2 : 1)); n++; by = by || b; if (!b.hurt) delete b.hurt; } }); if (!by) return;
    var q = G.person(by.by), t = town(by.town); if (q && t && n && !(G.S.trades.held > G.S.tick - DAY * 6)) { G.S.trades.held = G.S.tick; G.log('deal', say(q, 'held', { a: q.name, t: low(t) }), { who: [q.id], what: by.k }); if (q.died === undefined) famous(q, 8); }
  });

  /* ================================================================ wanted elsewhere
     A town that has nobody for something has heard of somebody in another town. They go for a season, show how it is done, and come home with something nobody here has seen. */
  function lacking(t, all) { return ['builder', 'healer', 'smith', 'teacher', 'potter', 'weaver', 'mason', 'shipwright', 'engineer', 'baker'].filter(function (k) { return open(k, t) && !all.some(function (p) { return at(p, k) > 1; }); }); }
  /* js/48-voyage.js: to another town, whichever of its two ways of being asked is the one that counts. */
  function journey(home, p, t) { var P = G.P; return G.sendOut.length < 4 ? G.sendOut(home, [p], { to: t.id }) : G.sendOut(home, [p], P.wrap((t.cx || 0) * P.CW + t.camp.x), (t.cy || 0) * P.CH + t.camp.y, { why: 'trade', to: t.id }); }
  function callsDay() {
    var S = G.S; if (S.towns.length > 1 && G.sendOut) S.towns.forEach(function (t) {
      var folk, l, q, k, trip, home, o; if (S.trips.length > 5 + S.towns.length || folkOf(t).length < 5 || !G.rare(0.05)) return; folk = folkOf(t); if (S.trades.call !== undefined && G.since(S.trades.call) < 1.6) return; l = lacking(t, folk); if (!l.length) return; k = G.pick(l);
      q = best(S.people.filter(function (p) { var h = town(p.town), i; if (!h || h === t || at(p, k) < 2 || p.job.out === t.id || p.at || p.guest || p.leaving || p.sick || p.preg || p.need.food < 26 || G.age(p) > 62 || p.job.fame < 24 || p.kids.some(function (c) { c = person(c); return c && G.age(c) < 3; })) return false; i = G.tie ? G.tie(h, t) : null; return !i || (!i.war && !i.closed && i.warmth > 30); }), function (p) { return p.job.level * 30 + p.job.fame; });
      if (!q) return; home = town(q.town); if (folkOf(home).length < 8 || inTown(home, function () { return G.date().season; }) === 3) return; trip = journey(home, q, t); if (!trip) return;
      trip.call = { k: k, who: q.id }; q.job.out = t.id; trip.title = q.name + ', called to ' + low(t); S.trades.call = S.tick; o = { a: q.name, job: lower(word(k, home, q)), t: low(home), o: low(t), can: W.can[k] }; G.log('deal', say(q, 'called', o), { who: [q.id] }); G.emit('deal', { p: q, town: home, to: t, what: 'called' });
    });
    (S.trips || NONE).forEach(function (trip) { if (trip.call && trip.st === 'stay') { if (!trip.call.on) stay(trip); else if (trip.until - S.tick < DAY * 1.2) wonOver(trip); } });
  }
  function stay(trip) {
    var t = town(trip.to), q = person(trip.call.who), home = town(trip.home), k = trip.call.k, l, p, ids; if (!t || !q || !q.guest) return; trip.call.on = G.S.tick; trip.until = Math.round(G.S.tick + DAY * (G.today().passed > 3 ? 2.1 : 40));
    l = folkOf(t).filter(function (o) { var a = G.age(o); return a >= 13 && a < 40; }); p = best(l, function (o) { return G.lean(o, J[k].skill) * 20 + ((o.trained || {})[k] || 0) * 0.3 + (o.job && o.job.k !== k ? -14 * o.job.level : 0) + G.rnd() * 6; }); q.job.fame = r1(Math.min(100, q.job.fame + 8));
    if (p) { p.trained = p.trained || {}; p.trained[k] = r3((p.trained[k] || 0) + 22); if (!p.job || (p.job.k !== k && p.job.level < 2)) begin(p, k, q); if (p.job.k === k) { p.job.from = q.id; if (p.trained[k] >= NEED[1]) p.job.level = Math.max(1, p.job.level); } trip.call.pupil = p.id; G.bond(p, q, 14); tell(p, 'visitor', { b: q.name, t: low(home) }); }
    ids = Object.keys(home.known || {}).filter(function (id) { return !t.known[id] && jobFor(id) === k; }); if (ids.length && G.learnFrom && !law('secret', home)) G.learnFrom(t, home, G.pick(ids), 'learned', p || null, 'guest');
  }
  /* They have offered a house, and somebody who has nobody waiting at home thinks about it. */
  function wonOver(trip) {
    var c = trip.call, q = person(c.who), t = town(trip.to), home = town(trip.home), g = q && q.goal && q.goal.done === undefined ? q.goal.k : ''; if (!q || !t || !home || trip.ship || c.asked || trip.crew.length > 1 || q.mate || q.kids.some(function (k) { k = person(k); return k && k.town === home.id; }) || folkOf(home).length < 9) return; c.asked = 1;
    if (!G.chance((g === 'far' || g === 'town' || g === 'ends' ? 0.5 : 0.22) + (60 - Math.min(60, q.need.joy)) / 200)) return; trip.crew = []; q.guest = null; q.home = null; G.folkChanged(); G.homesChanged = true;
    G.log('deal', say(q, 'won', { a: q.name, t: low(home), o: low(t), can: W.can[c.k] }), { who: [q.id], big: q.job.level > 2 }); G.emit('deal', { p: q, town: t, from: home, what: 'won' });
  }
  G.on('voyage', function (e) {
    var trip = e && e.ship, c = trip && trip.call, q, t, home, o, ids, l; if (trip && e.what === 'home' && trip.why === 'trade' && !c) { (trip.crew || NONE).forEach(function (id) { var p = person(id); if (p) train(p, town(trip.home), 'trader', 4 / Math.max(0.05, Math.sqrt(G.share()))); }); return; } if (!c || e.what !== 'home') return;
    q = person(c.who); t = town(trip.to); home = town(trip.home); if (!q || !t || !home || !c.on) return; o = { a: q.name, t: low(home), o: low(t), b: c.pupil ? name(c.pupil) : 'somebody' }; ids = Object.keys(t.stock || {}).filter(function (id) { var it = G.item(id); return it && it.kind === 'goods' && !it.wheels && !(home.known || {})[id] && !(home.stock || {})[id]; });
    if (ids.length) { l = G.pick(ids); inTown(home, function () { mine(q, l); }); o.w = thing(l); } G.log('deal', say(q, ids.length ? 'homeWith' : 'home', o), { who: [q.id].concat(c.pupil ? [c.pupil] : []), what: l || null }); famous(q, 8);
  });

  /* ================================================================ every day */
  /* What is better about it: who lives in a house by a master sleeps better, and what a master has sewn is still good after years. */
  function comforts() {
    var S = G.S, fine = {}, day = G.today().passed / YEAR; S.builds.forEach(function (b) { if (b.fine && !b.hurt) fine[b.id] = b.fine; });
    S.people.forEach(function (p) {
      var n = p.home && fine[p.home], k, f = p.fine; if (n) { p.need.rest = Math.min(100, p.need.rest + 3 * n); if (p.bother && p.bother.rest) p.bother.rest *= 1 - 0.12 * n; }
      if (p.own) { k = Object.keys(p.own); if (k.length && p.need.joy < 80) p.need.joy = Math.min(80, p.need.joy + Math.min(3, k.length * 0.6)); if (k.length && G.chance(1 - Math.exp(-0.16 * day * k.length))) { k = G.pick(k); p.own[k]--; if (!(p.own[k] > 0)) delete p.own[k]; } }
      if (!f) return; for (k in f) if (f[k].id !== worn(p, k)) delete f[k]; if (f.feet && p.bother && p.bother.travel) p.bother.travel *= 0.85; if (f.body && G.since(p.wear.since) > 4.6) { p.wear.since = S.tick; tell(p, 'lasts', { w: lower(G.nameOf(p.wear.id)), b: name(f.body.by) }, p.wear.id); delete f.body; }
    });
  }
  G._.tradesDaily = function () {
    var S = G.S; all(); S.trades = S.trades || {}; S.towns.forEach(function (t) { var l = folkOf(t); if (l.length) inTown(t, function () { jobsDay(t, l); wishDay(t, l); }); }); dealsDay(); callsDay(); comforts();
  };
  G.on('day', function () { if (G.S) G._.tradesDaily(); });

  /* A world from the time before this: everybody has the job that fits what they have been doing. Without the dice, so that it is the same world whoever opens it. */
  function before() {
    var S = G.S; S.trades = S.trades || {}; S.towns.forEach(function (t) {
      var all = folkOf(t), grown = all.filter(function (p) { return G.age(p) >= 17; }).sort(function (a, b) { return a.born - b.born; }), n = {}, most; if (all.length < 8 && S.people.length < 12) return;
      inTown(t, function () {
        grown.forEach(function (p) {
          var years = Math.max(0, Math.min(46, G.age(p) - 14)), sum = 0, l = {}, k, h; KEYS.forEach(function (k) { if (!open(k, t)) return; h = Math.pow((p.skill[J[k].skill] || 0) / 100, 1.6) * Math.pow(G.lean(p, J[k].skill), 2) * (0.25 + G.hash(p.id, KEYS.indexOf(k), 91)) * (p.trade === J[k].skill ? 2.2 : 1) + (p.made || NONE).filter(function (id) { return jobFor(id) === k; }).length * 0.8; l[k] = h; sum += h; });
          p.trained = {}; for (k in l) if (l[k] / sum > 0.03) p.trained[k] = r3(l[k] / sum * years * 26); k = choice(p, t, n, all, function (q) { return G.hash(p.id, KEYS.indexOf(q), 92); }); if (!k) return; p.trained[k] = r3((p.trained[k] || 0) + years * 7); n[k] = (n[k] || 0) + 1; begin(p, k, null); p.job.level = Math.min(2, p.trained[k] >= NEED[2] ? 2 : p.trained[k] >= NEED[1] ? 1 : 0); p.job.since = Math.round(G.back ? G.back(Math.max(0, years * 0.8)) : 0); p.job.fame = r1(Math.min(60, years * 0.7 + G.hash(p.id, 3, 93) * 22));
        });
        t.toil = {}; for (var w in n) t.toil[w] = r3(n[w] * 72);                // as if there had always been enough to do for all of them
        most = Math.max(1, Math.round(grown.length * TOP)); grown.filter(function (p) { return p.job && p.job.level > 1 && G.age(p) > 27; }).sort(function (a, b) { return hours(b) * (0.6 + b.job.fame / 60) - hours(a) * (0.6 + a.job.fame / 60); }).slice(0, most).forEach(function (p) { p.job.level = 3; p.job.fame = Math.max(p.job.fame, 58); S.trades.master = S.tick; });
      });
    });
  }
  G.on('loaded', function () { var S = G.S; if (!S) return; ways(); guess = {}; shelf = { t: null, day: -1 }; touch(); if (!Array.isArray(S.deals)) S.deals = []; if (!S.trades) { S.trades = {}; if (S.people.length > 7 && !S.people.some(function (p) { return p.job; })) before(); } });

  /* ================================================================ asking about it: for the cards */
  G._.dealsOf = function (p) { return all().filter(function (d) { return d.who === p.id || d.by === p.id || d.heir === p.id; }); };
  G.masters = function (t) { return G.S.people.filter(function (p) { return level(p) > 2 && (!t || (p.town === t.id && !p.guest)); }).sort(function (a, b) { return b.job.fame - a.job.fame; }); };
  /* Who in a town makes a thing best: a person, or null. */
  G._.bestAt = function (t, item) {
    var k = jobFor(item && item.id ? item.id : item), l = k ? folkOf(t).filter(function (p) { return G.age(p) >= 15 && inTown(t, function () { return !G.canMake || G.canMake(p, item.id || item); }); }) : NONE; return best(l, function (p) { return at(p, k) < 0 ? (p.skill[J[k].skill] || 0) * 0.1 : 20 + at(p, k) * 25 + p.job.fame * 0.2; });
  };
  G._.jobOf = function (p) {
    var j = p && p.job, t; if (!j || !J[j.k]) return null; t = p.died === undefined ? G.townOf(p) : town(p.town) || G.S.towns[0];
    return { k: j.k, name: word(j.k, t, p), level: j.level, how: W.level[j.level], does: J[j.k].does, sign: J[j.k].sign, fame: j.fame, known: W.fame[j.fame > 74 ? 3 : j.fame > 44 ? 2 : j.fame > 18 ? 1 : 0], since: j.since, from: j.from, taught: j.from ? name(j.from) : '', with: j.with || null, done: j.done || 0, best: j.best || null };
  };
  /* One deal in one sentence, from the side of p, or of nobody. */
  G.dealWords = function (d, p) {
    var o = slots(d), k = d.what.k, by = p && d.by === p.id, who = p && d.who === p.id, s = d.state, key; if (d.heir) o.b2 = name(d.heir);
    key = s === 'asked' ? 'asked' : s === 'no' ? (d.end === 'missed' ? 'missed' : 'no') : s === 'broken' ? 'broken.' + (d.end || 'late') : s === 'agreed' ? 'making.' + k : s === 'made' ? 'owes.' + (d.for.k === 'favor' ? 'favor' : d.heir ? 'heir' : 'pay') : 'done.' + (d.for.k === 'gift' ? 'gift' : k === 'thing' || k === 'house' ? 'made' : k);
    key = key.split('.').reduce(function (q, x) { return q && q[x]; }, W.card); return fill(key[by ? 1 : who ? 2 : 0] || key[0], p || null, o);
  };
  /* Everything about the work of one person, in words, for the card: {title, does, how, known, taught, now: [{d, text}], past: [text], own: [ids], purse}. */
  G.workWords = function (p) {
    var j = G._.jobOf(p), l = G._.dealsOf(p), now = l.filter(function (d) { return OPEN[d.state]; }), past = l.filter(function (d) { return !OPEN[d.state] && d.end !== 'missed'; }), o; if (!j && !l.length && !p.own && !p.fine && !(p.purse > 0)) return null; o = j ? { a: p.name, b: j.taught, job: lower(j.name), n: num(Math.min(99, Math.max(1, Math.round(G.since(j.since)))))} : null;
    var fine = [], h = p.home && G.byId(G.S.builds, p.home), k; if (h && h.fine > 1 && h.by !== p.id) fine.push(fill(W.lives, p, { b: name(h.by) })); for (k in p.fine || {}) if (p.fine[k].id === worn(p, k)) fine.push(fill(W.wears, p, { w: thing(p.fine[k].id), b: name(p.fine[k].by) }));
    return { fine: fine, job: j, title: j ? (G.jobTitle(p) || j.name) : '', does: j ? fill(j.does, p) : '', how: j ? fill(j.how, p, o) : '', known: j && j.level > 0 ? fill(j.known, p, o) : '', taught: !j ? '' : j.with ? fill(W.learns, p, { b: name(j.with) }) : j.from ? fill(W.taught, p, o) : j.level > 0 ? fill(W.alone, p, o) : '', best: j && j.best && j.level > 0 ? fill(W.proud, p, { w: j.best.what, b: j.best.for }) : '',
      now: now.map(function (d) { return { d: d, text: G.dealWords(d, p) }; }), past: past.slice(-3).reverse().map(function (d) { return { d: d, text: G.dealWords(d, p) }; }), own: Object.keys(p.own || {}), purse: Math.floor(p.purse || 0) };
  };
  /* The same for a town: who does what, whom they are missing, and what has been agreed on. */
  G.workOfTown = function (t) {
    var folk = folkOf(t), l = {}, S = G.S; folk.forEach(function (p) { if (p.job && (p.job.level > 0 || p.job.with)) (l[p.job.k] = l[p.job.k] || []).push(p); });
    return { jobs: Object.keys(l).map(function (k) { l[k].sort(function (a, b) { return b.job.level - a.job.level || b.job.fame - a.job.fame; }); return { k: k, name: word(k, t), sign: J[k].sign, people: l[k] }; }).sort(function (a, b) { return b.people[0].job.level - a.people[0].job.level || b.people.length - a.people.length; }),
      missing: folk.length < 8 ? [] : lacking(t, folk).filter(function (k) { return !l[k]; }).slice(0, 3).map(function (k) { return { k: k, name: word(k, t), sign: J[k].sign, text: fill(t.miss && t.miss[k] ? W.missed : W.missing, null, { can: W.can[k] }) }; }), deals: all().filter(function (d) { return d.town === t.id && OPEN[d.state]; }), last: all().filter(function (d) { return d.town === t.id && !OPEN[d.state] && d.end !== 'missed' && d.state !== 'no'; }).slice(-4).reverse() };
  };
  /* Whoever is working something off, or for somebody, thinks of it: js/50-sim.js, G.thought. */
  G.tradeThought = function (p, r) { var a = p.act, d = a && a.deal !== undefined ? deal(a.deal) : null, l; if (!d) return null; l = a.part === 'day' || a.part === 'got' ? W.think.pay : a.part === 'make' || a.part === 'parts' ? W.think.make : a.part === 'hand' || a.part === 'pay' ? W.think.bring : null; return l ? fill(l[Math.floor(r * l.length)], p, slots(d)) : null; };

  /* ================================================================ what two people can fall out over because of it, and what a town can agree on (js/49-feuds.js, js/49-ways.js) */
  if (G.FALLOUT) Object.assign(G.FALLOUT.over, W.over);
  var MINE = { price: { own: -0.5, free: -0.3 }, given: { free: -0.4, peace: 0.3 } };
  function ways() {                                    // js/49-ways.js may come after this file, so it is asked when a world opens
    var spirit = G.spiritOf; if (!G.WAYS || G.WAYS.price) return;
    G.WAYS.price = { want: 'craft store joy', irks: 'craft', make: function (t) { var l = all().filter(function (d) { return d.town === t.id && d.what.k === 'thing' && d.for.k === 'days'; }), d = l.length ? G.pick(l) : null; return d ? Object.assign({ x: d.what.item }, fillAll(W.ways.price, { w: bare(d), n: span(Math.ceil(worth(d.what) * 1.1)) })) : null; } };
    G.WAYS.given = { want: 'love craft', irks: 'joy', make: function (t) { return all().some(function (d) { return d.town === t.id && d.end === 'unpaid'; }) ? fillAll(W.ways.given, { n: G.pick(['three', 'five', 'seven']) }) : null; } };
    G.spiritOf = function (l) { return (l && l.own && MINE[l.own]) || spirit(l); };
  }
  function fillAll(w, o) { var r = {}, k; for (k in w) r[k] = w[k].replace(/\{(\w+)\}/g, function (m, i) { return o[i] === undefined ? m : o[i]; }); return r; }
  G._trades = { payWords: payWords, thing: thing, make: make, price: price, wishes: wishes, begin: begin, all: all, deal: deal, agree: agree, refuse: refuse, delivered: delivered, paid: paid, broken: broken, jobFor: jobFor, doneJob: doneJob, open: open, word: word, thing: thing, payWords: payWords, ready: ready, before: before, slots: slots, NEED: NEED, AT: AT, touch: touch, folkOf: folkOf, stay: stay, lacking: lacking, calls: callsDay };          // for tests
})();
