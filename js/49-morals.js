/* Garden of Two — right and wrong.

   Nobody is born with it. Small children know what is allowed and what their parents do. Later it counts what the others would say. From about sixteen on something of
   their own takes shape: out of their nature, the people around them, what they believe, and most of all out of what they did and what came of it. There are seven ways of
   looking at it (G.OUTLOOK). Everybody has something of each, in most people one of them leads, and after something big it can be another one. None is the right one.

   What it does: somebody brings a bowl to a door, fills a hollow for the hedgehogs, throws three bones in the dark, keeps a small promise, hides some nuts. Every few days
   somebody stands before a small choice where the wrong thing would be easier. Then their outlook speaks, their need, their ideals (js/49-ideals.js), and what they have
   learned from living with others (the second network in js/35-brain.js). What feels wrong afterward is guilt: bad sleep, little joy, somebody they cannot look in the eye,
   until it fades, or they tell a friend, or make it good, or pray. And sometimes somebody saw it. Then there is whispering, and now and then those who decide in that town
   (js/49-deciding.js) have to say what is to be done about it, and they are people, too.

   Saved, all plain data:
     p.moral    {care, whole, divine, hidden, duty, fair, own}: 0..100, from the age of five      p.outlook  the one that leads, or null
     p.shaken   when something big happened     p.fever: while they are ill     p.wars: how many they have come home from
     p.guilt    0..100     p.rue {k, to, x, t}: what it is about     p.shy: id of the one whose eyes they avoid
     p.deeds    [{t, k, to, good: -1..1, known, x}], the last six; x is the thing it was about
     p.heed     what they mean to do today {k, to, x, at, end, u, n}     p.word {to, x, until}: a small promise     p.tell {to, until}: a story they could pass on
     p.toil     days of work they owe the town     p.owe: they have been told to make it good     p.shunned: until then nobody talks to them     p.hoard {x, n}
     p.charm {by, t, n}: the last one, and how many     p.charms: how many they have ready
     p.seer     how often a sign has come true     p.foster: who took them in
     town.omen  {k, by, t, end, till}: a sign somebody has read     town.chill {n, s, avg}: how hard the winters are     town.caseAt: when something was last brought before the town
     S.cases    [{id, town, who, to, k, x, t, state: 'whispered' | 'known' | 'judged', verdict, by, saw: [ids]}]
     faith.leans     what kind of faith it is, by its theme */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, K = G.politics;
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function known(id) { return !!G.S.known[id]; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function many(id) { return low(G.nameOf(id, 2)); }
  function placeName(t) { return String(t.name).replace(/^The /, 'the '); }
  function round(v, n) { return Math.round(v * n) / n; }
  function midnight() { return G.S.tick - G.date().t; }
  function inTown(t, fn) { var back = G.hereTown(), r; if (!t || t === back) return fn(); G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function free(p) { return !p.at && !p.guest && !p.leaving && !p.sick; }
  function bestOf(list, fn) { var best = null, top = 0; list.forEach(function (q) { var s = fn(q); if (s > top) { top = s; best = q; } }); return best; }

  /* ================================================================ seven ways of looking at it */
  var OUTLOOK = {
    care: { word: 'Altruistic', text: 'Others first' }, whole: { word: 'Holistic', text: 'Everything belongs together' }, divine: { word: 'Devout', text: 'Something good watches over us' },
    hidden: { word: 'Occult', text: 'There are powers nobody talks about' }, duty: { word: 'Dutiful', text: 'A word is a word' }, fair: { word: 'Fair', text: 'To each their share' },
    own: { word: 'Self-reliant', text: 'Everybody looks after themselves' }
  }, KEYS = Object.keys(OUTLOOK);
  KEYS.forEach(function (k) { OUTLOOK[k].icon = 'mo_' + k; });
  G.OUTLOOK = OUTLOOK;

  /* What somebody leans to before they have ever thought about it. Theirs for life. */
  function nature(p) {
    function f(x) { return ((x === undefined ? 0.5 : x) - 0.5) * 2; }
    var t = p.trait, kind = f(t.kind), care = f(t.careful), cur = f(t.curious), hard = f(t.hardy), play = f(t.playful), i = 0, h = function () { return (G.hash(p.id, 61 + i++ * 13, 29) - 0.5) * 2; }, o = {
      care: 33 + 20 * kind - 6 * hard + 13 * h(), whole: 33 + 7 * kind + 8 * care - 9 * hard + 6 * cur + 15 * h(), divine: 31 + 21 * f(G.hash(p.id, 11, 83) * 0.75 + t.kind * 0.25) + 6 * kind + 9 * h(),
      hidden: 31 + 11 * cur - 7 * care + 7 * play + 17 * h(), duty: 33 + 18 * care - 9 * play + 13 * h(), fair: 35 + 10 * hard + 7 * kind + 4 * care + 16 * h(), own: 33 - 17 * kind + 9 * hard + 13 * h()
    };
    for (i in o) o[i] = G.clamp(32 + (o[i] - 32) * 1.4, 3, 96); return o;
  }
  /* The two in the garden begin with little of it, and so do children. Whoever walks in from far away brings their own. */
  function moralOf(p) {
    var a, n, k, m; if (p.moral) return p.moral; if (p.died !== undefined || !p.trait || (a = G.age(p)) < 5) return null;
    n = nature(p); m = {}; k = a < 16 ? 0.3 + (a - 5) * 0.045 : p.from === 'garden' && G.S.tick < 3 * DAY ? 0.42 : 1;
    KEYS.forEach(function (o) { m[o] = round(n[o] * k, 1000); }); return (p.moral = m);
  }
  function nudge(p, k, n) { var m = moralOf(p); if (m && n) m[k] = round(G.clamp(m[k] + n * (n > 0 ? 1 - m[k] / 118 : 1), 0, 100), 1000); }
  /* How much of a conscience there is by now, 0..1. */
  function ripe(m) { return Math.min(1, KEYS.reduce(function (n, k) { return n + m[k]; }, 0) / 205); }
  function ranked(m) { return KEYS.map(function (k) { return { k: k, n: m[k] }; }).sort(function (a, b) { return b.n - a.n; }); }

  /* A faith leans one way, by what it is about. Those of the moon and of dreams do not tell everybody where they meet. */
  var LEANS = { tree: 'whole', river: 'whole', grain: 'whole', star: 'divine', sun: 'divine', bird: 'divine', moon: 'hidden', dream: 'hidden', hand: 'care', flame: 'care' };
  G.faithLeans = function (f) { return !f ? null : f.leans || (f.leans = LEANS[String(f.symbol).replace('sy_', '')] || 'divine'); };
  function faithOf(p) { return p.faith ? G.byId(G.S.faiths || [], p.faith.id) : null; }
  /* What the laws of a town teach the children without anybody noticing. */
  var TEACHES = {
    share: 'care', healers: 'care', many: 'care', old: 'care', guests: 'care', gift: 'care', table: 'care', stranger: 'care', common: 'care', trees: 'whole', water: 'whole', spring: 'whole', smoke: 'whole', spare: 'whole', tame: 'whole', tree: 'whole',
    holy: 'divine', lights: 'divine', night: 'divine', remember: 'divine', day: 'divine', promise: 'duty', watch: 'duty', arms: 'duty', quiet: 'duty', care: 'duty', lid: 'duty', path: 'duty', twice: 'duty', measure: 'fair', market: 'fair', tenth: 'fair', word: 'fair', terms: 'fair', enough: 'fair', hands: 'fair',
    own: 'own', shut: 'own', trades: 'own', belief: 'own'
  };
  function lessons(t) { var o = {}; KEYS.forEach(function (k) { o[k] = 0; }); if (t.rule) t.rule.laws.forEach(function (l) { var k = TEACHES[l.own || l.id]; if (k) o[k] = Math.min(9, o[k] + 3.5); }); return o; }
  function mean(list) { var o = {}, w = 0; KEYS.forEach(function (k) { o[k] = 0; }); list.forEach(function (q) { w += q[1]; KEYS.forEach(function (k) { o[k] += q[0].moral[k] * q[1]; }); }); if (!w) return null; KEYS.forEach(function (k) { o[k] /= w; }); return o; }

  /* One day of growing: toward what they are, whom they live with and what they believe. The older, the slower. What they do themselves pushes harder than all of this (teach). */
  function grow(p, c) {
    var a = G.age(p), m = moralOf(p), f = G.share(), N = nature(p), L = c.lessons, T = {}, home, near, fa = faithOf(p), v = a >= 14 && G.idealsOf ? G.idealsOf(p) : null, r, k, q, list = [], lean = G.faithLeans(fa);
    home = mean([p.mom, p.dad, p.foster].map(person).filter(function (q) { return q && q.moral; }).map(function (q) { return [q, 1]; })) || N;
    if (a >= 10) for (k in p.bond) if (p.bond[k] > 32 && (q = c.by[k]) && q.moral && G.age(q) >= 14) list.push([q, p.bond[k] - 28]);
    near = mean(list) || c.mean || N;
    KEYS.forEach(function (o) {
      T[o] = a < 10 ? (home[o] * 0.68 + N[o] * 0.2 + L[o] + (o === 'duty' ? 9 : 0)) * (0.5 + a * 0.05) : a < 16 ? home[o] * 0.33 + near[o] * 0.34 + N[o] * 0.33 + L[o] * 0.7 : N[o] * 0.67 + near[o] * 0.22 + home[o] * 0.11 + L[o] * 0.4;
      if (o === lean) T[o] += (4 + p.faith.depth * 0.12) * (a < 16 ? 0.6 : 1); if (fa && o === 'divine') T[o] += p.faith.depth * 0.025;
      if (a >= 16 && c.share[o] > 0.34) T[o] -= (c.share[o] - 0.34) * 46 * (0.3 + 1.4 * G.hash(p.id, 71, 17));                    // where nearly everybody thinks the same, some begin to find it a bit much
    });
    if (v) { T.care += v.peace * 0.06 - v.own * 0.09; T.whole += v.earth * 0.13; T.divine += v.sky * 0.1; T.hidden += v.sky * 0.05; T.duty -= v.free * 0.11; T.own += v.own * 0.13; T.fair -= Math.abs(v.own) * 0.04; }
    r = (a < 10 ? 0.16 : a < 16 ? 0.11 : a < 26 ? 0.07 : a < 55 ? 0.03 : 0.015) * (p.shaken && G.since(p.shaken) < 1 ? 2.5 : 1); r = 1 - Math.pow(1 - r, f);
    KEYS.forEach(function (o) { m[o] = round(G.clamp(m[o] + (T[o] - m[o]) * r, 0, 100), 1000); });
    /* and what they hold to be right about right and wrong pulls a little at their other ideals */
    if (v && G.chance(f)) { G.sway(p, 'own', (m.own - m.care) * 0.009); G.sway(p, 'peace', (m.care - 34) * 0.009); G.sway(p, 'earth', (m.whole - 34) * 0.011); G.sway(p, 'sky', (Math.max(m.divine, m.hidden) - 37) * 0.011); G.sway(p, 'free', (34 - m.duty) * 0.01); }
    if (m.divine > 46) { if (p.grief && p.grief > G.S.tick) p.grief -= DAY * 0.25; if (!p.faith && a >= 17 && G.wonder) G.wonder(p, 'stars', 1.6); }        // it is easier for them to bear, and they are looking for others who feel it, too
    if (m.whole > 46 && p.bother.joy) p.bother.joy *= 0.93;
    if (m.hidden > 46 && a >= 17 && G.wonder) G.wonder(p, 'stars', 1.2);
    leads(p, a);
  }
  /* Does one of them clearly lead? */
  function leads(p, a, silent) {
    var m = p.moral, r = ranked(m), now = p.outlook, was = now; if (a < 15.5) { p.outlook = null; return; }
    if (now && m[now] < 24) p.outlook = null;
    if (!now && r[0].n >= 37 && r[0].n - r[1].n >= 4 && (silent || G.rare(0.18))) p.outlook = r[0].k; else if (now && r[0].k !== now && r[0].n - m[now] >= 7 && (silent || G.rare(0.35))) p.outlook = r[0].k; else return;
    if (silent) return;
    now = p.outlook;
    if (now) { G.note(p, 'feeling', 'mo_' + now, (was ? words('lost_' + was, slots(p)) + ' ' : '') + words('found_' + now, slots(p)), '', null); bubble(p, 'mo_' + now); G.emit('moral', { p: p, what: 'outlook' }); }
    if (now && matters(p) && spare(1.6) && G.chance(0.5)) log(words('town_' + now, slots(p, null, { town: placeName(G.townOf(p)) })), [p.id]);
  }
  function matters(p) { var t = G.townOf(p), n = 0, k; for (k in p.bond) if (p.bond[k] > 40) n++; return n >= 8 || p.made.length > 3 || !!(t && t.rule && (t.rule.head === p.id || t.rule.seats.indexOf(p.id) >= 0)); }
  /* The chronicle hears of these things rarely: not twice within so many years. */
  function spare(years) { return G.S.moralAt === undefined || G.since(G.S.moralAt) > years; }
  function log(text, who, big) { G.S.moralAt = G.S.tick; return G.log('moral', text, { who: who, big: !!big }); }
  function bubble(p, icon, ticks) { p.say = { icon: icon, until: G.soon(ticks || 60), kind: 'think' }; }

  /* Something big has happened. For a year everything is softer, and one thing moves at once: which one depends on who they are. */
  function shake(p, cause, d) {
    var m = moralOf(p), list = SHAKE[cause], sum = 0, r, i; if (!m || G.age(p) < 12 || !list) return;
    list = list.filter(function (q) { return q[1] > 0 || m[q[0]] > 36; }).map(function (q) { var w = q[1] > 0 ? 0.3 + Math.pow(m[q[0]] / 45, 2) : 0.7; sum += w; return [q, w]; });
    r = G.rnd() * sum; for (i = 0; i < list.length - 1 && (r -= list[i][1]) > 0; ) i++; r = list[i][0];
    p.shaken = G.S.tick; nudge(p, r[0], r[1]); if (r[1] < 0) nudge(p, G.pick(['own', 'whole', 'fair']), 8);
    inTown(G.townOf(p), function () { var s = words(r[2], slots(p, d ? { name: d.name } : null)); if (s && G.chance(0.75)) G.note(p, 'feeling', 'mo_' + r[0], s, '', null); });
  }

  /* ================================================================ what people do, and how right it feels
     s: through each outlook, in the order care, whole, divine, hidden, duty, fair, own. bad: how heavily it weighs on whoever finds it wrong, at least in part. j: how grave the others think it is, 0 if it is nobody's
     business. it: the ideals it goes with. did: in short, for the card of a person. */
  var DEED = {
    bring: { s: [1, 0.5, 0.7, 0.3, 0.3, 0.5, -0.1], did: 'Brought {q} some {x}' },
    warm: { s: [1, 0.4, 0.7, 0.3, 0.3, 0.4, -0.1], did: 'Kept {q} warm' },
    sat: { s: [1, 0.5, 0.8, 0.5, 0.4, 0.3, -0.1], did: 'Sat with {q}' },
    carried: { s: [1, 0.3, 0.5, 0.1, 0.6, 0.5, 0], did: 'Did the carrying for {q}' },
    tookin: { s: [1, 0.6, 0.8, 0.4, 0.5, 0.6, 0.1], did: 'Took {q} in' },
    helped: { s: [1, 0.6, 0.8, 0.3, 0.5, 0.7, 0], did: 'Stopped to help {q}' },
    first: { s: [1, 0.5, 0.8, 0.1, 0.1, 0.7, 0], did: 'Was the first to talk to {q} again' },
    half: { s: [1, 0.5, 0.5, 0.2, 0.4, 0.8, -0.3], did: 'Shared with {q}' },
    watered: { s: [0.5, 1, 0.5, 0.6, 0.2, 0.2, -0.1], it: { earth: 1 }, did: 'Put out water for the animals' },
    planted: { s: [0.3, 1, 0.5, 0.5, 0.4, 0.3, 0.2], it: { earth: 1 }, did: 'Planted something back' },
    still: { s: [0, 1, 0.6, 0.7, -0.2, 0, -0.2], it: { earth: 1 }, did: 'Sat very still for a while' },
    left: { s: [0.4, 1, 0.5, 0.4, 0.4, 0.5, -0.4], it: { earth: 1 }, did: 'Left the last {x} for somebody else' },
    freed: { s: [0.5, 1, 0.6, 0.6, 0.1, 0.2, 0], it: { earth: 1 }, did: 'Set something small free' },
    thanks: { s: [0.3, 0.6, 1, 0.4, 0.4, 0.1, -0.2], it: { sky: 1 }, did: 'Gave thanks' },
    forgave: { s: [0.8, 0.7, 1, 0.2, 0.1, -0.1, 0], it: { peace: 1 }, did: 'Forgave {q}' },
    light: { s: [0.6, 0.5, 1, 0.8, 0.4, 0.1, 0], it: { sky: 1 }, did: 'Thought of {q}, and left a light' },
    signs: { s: [0, 0.4, -0.1, 1, -0.3, -0.2, 0], it: { sky: 1 }, did: 'Went out at night and read signs' },
    charm: { s: [0.3, 0.3, -0.1, 1, -0.3, -0.2, 0.3], it: { sky: 1 }, did: 'Made a small charm' },
    asked: { s: [0.1, 0.2, -0.2, 0.8, -0.4, -0.1, 0.1], it: { sky: 1 }, did: 'Asked {q} for a charm' },
    kept: { s: [0.5, 0.4, 0.5, 0.3, 1, 0.8, 0.2], it: { free: -0.5 }, did: 'Kept a promise to {q}' },
    tidied: { s: [0.3, 0.4, 0.2, 0.1, 1, 0.4, 0.2], it: { free: -0.5 }, did: 'Put the tools in order' },
    early: { s: [0.5, 0.3, 0.3, 0, 1, 0.5, 0.2], did: 'Was up before everybody else' },
    obeyed: { s: [0.2, 0.3, 0.4, 0, 1, 0.6, -0.2], it: { free: -1 }, did: 'Kept to a law while nobody looked: {x}' },
    stood: { s: [0.5, 0.4, 0.6, 0.1, 1, 0.8, -0.2], did: 'Stood in front of the stores, and left them alone' },
    pulled: { s: [0.5, 0.2, 0.2, 0, 0.9, 0.7, 0.5], did: 'Worked on with the others' },
    gaveback: { s: [0.7, 0.5, 0.7, 0.2, 1, 1, -0.2], did: 'Found {x}, and gave it back to {q}' },
    owned: { s: [0.7, 0.5, 0.9, 0.1, 1, 0.9, -0.2], did: 'Made something good again' },
    divided: { s: [0.6, 0.5, 0.4, 0.1, 0.6, 1, -0.3], did: 'Divided the {x} evenly' },
    spoke: { s: [0.6, 0.3, 0.4, 0.1, 0.5, 1, -0.1], did: 'Spoke up for {q}' },
    held: { s: [0.8, 0.5, 0.6, 0.2, 0.6, 0.7, 0], did: 'Kept a story about {q} to {him}self' },
    swapped: { s: [0.1, 0.1, 0, 0.1, 0.4, 0.6, 1], it: { own: 1 }, did: 'Helped {q}, for a price' },
    toiled: { s: [0.1, 0, 0.1, 0, 0.6, 0.3, 1], it: { own: 1 }, did: 'Worked hard for {him}self' },
    hid: { s: [-0.4, -0.3, -0.3, 0.4, -0.4, -0.7, 1], it: { own: 1 }, bad: 28, j: 0.24, did: 'Hid some {x}' },
    /* and the other things */
    took: { s: [-0.6, -0.4, -0.7, -0.2, -1, -1, 0.2], it: { own: 0.4, free: 0.5 }, want: 'food', bad: 46, j: 0.32, did: 'Took {x} from the stores at night' },
    keptit: { s: [-0.6, -0.3, -0.6, 0.1, -0.9, -1, 0.35], it: { own: 0.7 }, bad: 44, j: 0.4, did: 'Kept {x} that belongs to {q}' },
    broke: { s: [-0.7, -0.4, -0.5, -0.3, -1, -0.7, 0], it: { free: 0.8 }, want: 'rest', bad: 42, j: 0.27, did: 'Broke a promise to {q}' },
    told: { s: [-0.9, -0.5, -0.7, -0.2, -0.4, -0.6, 0.05], it: { free: 0.5, peace: -0.5 }, want: 'joy', bad: 45, j: 0.33, did: 'Told a story about {q} that hurt' },
    law: { s: [-0.2, -0.3, -0.4, -0.1, -1, -0.6, 0.3], it: { free: 1 }, bad: 36, j: 0.33, did: 'Broke a law: {x}' },
    passed: { s: [-1, -0.5, -0.8, -0.2, -0.4, -0.8, 0.2], it: { own: 0.5 }, want: 'rest', bad: 42, j: 0.16, did: 'Saw that {q} needed help, and walked on' },
    cheated: { s: [-0.7, -0.4, -0.5, 0.1, -0.8, -1, 0.3], it: { own: 0.8 }, want: 'food', bad: 42, j: 0.36, did: 'Divided the {x}, and not evenly' },
    silent: { s: [-0.7, -0.3, -0.4, 0.1, -0.2, -1, 0.15], it: { peace: 0.4 }, bad: 38, j: 0, did: 'Said nothing when {q} was blamed' },
    idle: { s: [-0.1, 0.4, 0, 0.3, -0.9, -0.5, -0.6], it: { free: 1 }, want: 'rest', bad: 28, j: 0.13, did: 'Lay down while the others worked' },
    hunt: { s: [-0.2, -0.9, -0.1, -0.4, 0.1, 0, 0.3], it: { earth: -1 }, bad: 24, j: 0, did: 'Went hunting' },
    hit: { s: [-0.9, -0.6, -0.7, -0.2, -0.5, -0.5, -0.1], it: { peace: -1 }, bad: 38, j: 0, did: 'Raised a hand against {q}' },
    fib: { s: [-0.5, -0.2, -0.5, -0.1, -0.9, -0.8, 0.1], it: { free: 0.5 }, bad: 38, j: 0, did: 'Told a small lie' }
  }, NONE = {};
  function mainly(k) { var s = DEED[k].s, i, b = 0; for (i = 1; i < 7; i++) if (s[i] > s[b]) b = i; return KEYS[b]; }

  /* How right something feels to this person, -1..1. l: the law, if it is about one: whoever does not stand behind it breaks it more easily. */
  G.rightFor = function (p, k, l) {
    var d = DEED[k], m = moralOf(p), s = 0, n = 0, i, w; if (!d || !m) return 0;
    for (i = 0; i < 7; i++) { w = Math.pow(m[KEYS[i]], 3); s += w * d.s[i]; n += w; }
    s = n ? s / n : 0; if (G.age(p) >= 12 && G.like) { s += G.like(G.idealsOf(p), d.it || NONE) * 0.16; if (l) s -= G.like(G.idealsOf(p), G.spiritOf(l)) * 0.4; }
    return round(G.clamp(s, -1, 1), 100);
  };

  /* Somebody has done something. Their conscience answers, they learn from it, and others may have seen it.
     more: {x: the thing it was about, law: the law, eyes: ids of people who know anyway, quiet: not worth remembering} */
  G.deed = function (p, k, to, more) {
    var d = DEED[k], o = more || {}, good, e; if (!d || !p || !moralOf(p)) return 0;
    if (to && typeof to === 'object') to = to.id; good = G.rightFor(p, k, o.law); e = { t: G.S.tick, k: k, to: to || null, good: good, known: false }; if (o.x) e.x = o.x;
    if (o.quiet && (good > -0.42 || !G.chance(0.25) || (p.deeds || []).some(function (q) { return q.k === k; }))) return good;
    p.deeds = (p.deeds || []).concat([e]).slice(-6); teach(p, d, good);
    if (d.bad && good < -0.07) { G.blame(p, (0.5 - good * 1.35) * d.bad * (0.8 + p.trait.careful * 0.4) * ripe(p.moral), e); if (o.quiet) tell(p, k + '_bad', person(to), o.n, 'mo_guilt'); }
    else if (good > 0.1) { p.need.joy = Math.min(100, p.need.joy + 7 * good); if (p.guilt) p.guilt = round(Math.max(0, p.guilt - 2.5 * good), 10); }                  // quietly content
    if (d.j) seen(p, e, o);
    return good;
  };
  /* What one does shapes what one thinks is right, more than anything one is told, and most of all the reason why one did it. In a year that is lived day by day there is much more of it, and each time counts for less. */
  function teach(p, d, good) {
    var m = p.moral, f = G.share() * (G.age(p) < 26 ? 1.3 : 1), top = Math.max.apply(null, KEYS.map(function (o) { return m[o]; })) || 1;
    KEYS.forEach(function (o, i) { var s = d.s[i], w = m[o] / top; if (d.bad && good < -0.07) { if (s < -0.75) nudge(p, o, -s * 1.1 * f); } else if (s > 0.7) nudge(p, o, s * 5 * w * w * f); else if (d.bad && s < -0.75) nudge(p, o, s * 1.8 * f); });
  }
  /* It weighs on them. */
  G.blame = function (p, n, e) {
    if (!(n > 0)) return; p.guilt = round(Math.min(100, (p.guilt || 0) + n), 10);
    if (e && (!p.rue || n > 9)) { p.rue = { k: e.k, to: e.to, t: e.t }; if (e.x) p.rue.x = e.x; if (e.to && e.to !== p.id) p.shy = e.to; }
  };
  /* Nobody goes near somebody whose eyes they avoid, and nobody talks to somebody whom nobody talks to. js/40-mind.js asks. */
  G.shuns = function (p, q) { var t = G.S.tick; return p.shunned > t || q.shunned > t || (p.shy === q.id && p.guilt > 14); };
  /* What somebody would rather do, or not do, when they look for work. js/40-mind.js asks. */
  G.scruple = function (p, j) {
    var o = p.outlook, s = 0, pr; if (!o || !p.moral) return 0;
    if (o === 'whole') s = j.k === 'plant' ? 14 : j.k === 'water' ? 8 : j.k === 'gather' && (j.id === 'meat' || j.id === 'hide' || j.id === 'bone') ? -34 : 0;
    else if (o === 'duty') s = p.promise && j.k === 'gather' && j.id === p.promise.item ? 40 : j.k === 'mend' || j.k === 'repair' ? 8 : 0;
    else if (o === 'care') s = j.k === 'gather' && G.RAW[j.id].food ? 8 : 0;
    else if (o === 'own' && j.project) { pr = G.byId(G.S.projects, j.project); s = pr && pr.by === p.id ? 22 : -5; }
    return s;
  };

  /* ================================================================ what there is to see in a town this morning */
  function look(t) {
    var S = G.S, c = { t: t, by: {}, food: [], mid: midnight(), season: G.date().season, lessons: lessons(t) }, k, it, sum = 0, list;
    c.all = G.folk().filter(function (p) { return !p.guest && !p.leaving; }); c.all.forEach(function (p) { c.by[p.id] = p; });
    c.grown = c.all.filter(function (p) { return G.age(p) >= 16; }); c.kids = c.all.filter(function (p) { var a = G.age(p); return a >= 5 && a < 12; }); c.sick = c.all.filter(function (p) { return p.sick; });
    list = c.grown.filter(function (p) { return p.moral; }); c.mean = list.length > 1 ? mean(list.map(function (p) { return [p, 1]; })) : null;
    c.night = c.grown.filter(function (p) { return p.outlook === 'hidden'; }); c.share = {}; KEYS.forEach(function (o) { c.share[o] = c.grown.length > 6 ? c.grown.filter(function (p) { return p.outlook === o; }).length / c.grown.length : 0; });
    for (k in S.stock) { it = G.item(k); if (!it || !it.food) continue; sum += it.food * S.stock[k]; if (!it.better && S.stock[k] >= 2 && it.food >= 12) c.food.push(k); }
    c.food.sort(function (a, b) { var x = G.item(a), y = G.item(b); return y.food + (y.joy || 0) * 2 - x.food - (x.joy || 0) * 2; }); c.short = sum < c.all.length * 34;
    c.alone = c.all.filter(function (p) { return G.age(p) < 15 && !p.foster && ![p.mom, p.dad].some(function (id) { return id && G.byId(S.people, id); }) && p.from !== 'traveler'; });
    c.hushed = (S.rites || []).filter(function (r) { return r.town === t.id && r.hushed; })[0] || null;
    return c;
  }

  /* ---- short errands: the steps are those of js/40-mind.js ---- */
  function act(label, steps) { return steps.every(Boolean) ? { type: 'heed', label: label, steps: steps, i: 0, n: 0, busy: true } : null; }
  function end(x) { return ['do', 'heed', 'end', x || 0]; }
  function choice() { return ['do', 'heed', 'choice']; }
  function at(b) { return b && ['go', b.x, b.y, b.w || 1, b.h || 1, 1]; }
  function stores() { return at(G.built('stock')[0] || G.S.map.camp); }
  function spot(x, y, r) { for (var i = 0, a, b; i < 18; i++) { a = Math.floor(G.wrapX(x + G.range(-r, r + 1))); b = Math.floor(y + G.range(-r, r + 1)); if (G.canStand(a, b)) return { x: a, y: b }; } return null; }
  function stand(s) { return s && ['go', s.x, s.y, 1, 1, 0]; }
  function house(q) { return q && q.home ? G.byId(G.S.builds, q.home) : null; }
  function around(r) { var c = G.S.map.camp; return spot(c.x, c.y, r || 5); }
  /* Up to somebody, wherever they are: inside a house, or somewhere outside. */
  function to(q) { return q && (q.in ? at(G.byId(G.S.builds, q.in)) : ['meet', q.id]); }
  function together(q, n) { return ['do', 'heed', 'with', q.id, n]; }
  /* Work of the hands, for as long as it takes to be seen: tools get better over the ages, and these moments should not get shorter. */
  function work(n, tool) { return ['craft', Math.round(n * (1 + 0.05 * G.level('craft'))), tool]; }
  function show(id) { return ['do', 'heed', 'hold', id]; }
  function take(id) { return ['do', 'heed', 'take', id]; }
  function visit(q, n, more) { return [to(q), together(q, n)].concat([['pose', 'talk', n]], more || [], [end()]); }
  /* Sitting there with a light, if they know one: from the town it is a small dot between the trees. */
  function lamp(n) { var l = ['lantern', 'candle', 'torch'].filter(known)[0]; return l ? ['hold', n, l] : ['pose', 'sit', n]; }
  /* A place away from the houses, with a tree or water, for whoever does not want to be asked. */
  function quiet(t) {
    var m = G.S.map.camp, i, s, w = null, best = null, top = -1e9, homes = G.S.builds.filter(function (b) { return b.town === t.id; }), n = G.S.nodes.filter(function (q) { return q.k === 'oak' && !q.cut && G.dist(q.x, q.y, m.x, m.y) > 9 && G.dist(q.x, q.y, m.x, m.y) < 22; });
    for (i = 0; i < 6; i++) {
      s = i < 4 && n.length ? G.pick(n) : { x: m.x + G.range(-17, 17), y: m.y + G.range(-13, 13) }; s = spot(s.x, s.y + 1, 2); if (!s || !G.seenAt(s.x, s.y)) continue;
      w = homes.reduce(function (d, b) { return Math.min(d, G.dist(b.x + b.w / 2, b.y + b.h / 2, s.x, s.y)); }, 14) - Math.max(0, G.dist(s.x, s.y, m.x, m.y) - 16) * 0.8; if (w > top) { top = w; best = s; }
    }
    return best || around(8);
  }
  /* The hours of a day: from, to, and how long it can wait. */
  var HOURS = { day: [62, 185, 120, 79], dawn: [27, 36, 90, 79], dusk: [316, 330, 34, 82], late: [342, 352, 26, 106], night: [361, 372, 30, 132] };

  /* ================================================================ what they set out to do of their own accord
     by: how much each outlook moves them to it. hour: when. find: for whom, or with what; null if there is no occasion. act: how. done: what comes of it. */
  function gift(c) { return c.food.length ? c.food[Math.floor(G.rnd() * Math.min(3, c.food.length))] : null; }
  function bond(p, q) { return p.bond[q.id] || 0; }
  function others(p, c) { return c.all.filter(function (q) { return q !== p && !(q.shunned > G.S.tick); }); }
  function warmThing() { var l = [['wool_cloak', 'a wool cloak'], ['hide_coat', 'a hide coat'], ['cloth', 'a piece of cloth'], ['reed_cape', 'a reed cape'], ['hide', 'a hide']].filter(function (q) { return known(q[0]) || (G.S.stock[q[0]] || 0) > 0; }); return l.length ? G.pick(l.slice(0, 2)) : ['leaf', 'an armful of leaves']; }
  var WARM = { wool_cloak: 'a wool cloak', hide_coat: 'a hide coat', cloth: 'a piece of cloth', reed_cape: 'a reed cape', hide: 'a hide', leaf: 'an armful of leaves' };
  var SHARP = ['rock_knife', 'hand_axe', 'stone_axe', 'stone_pick', 'hoe', 'sickle', 'copper_axe', 'bronze_knife', 'saw'];
  var WILL = {
    bring: { by: [1, 0.2, 0.35, 0.05, 0.1, 0.25, 0], hour: 'day',
      find: function (p, c) {
        var x = gift(c), q = x && bestOf(others(p, c), function (q) { var a = G.age(q); return a < 2 ? 0 : 66 - q.need.food + (q.sick ? 45 : 0) + (a > 68 ? 16 : 0) + (q.preg ? 13 : 0) + (q.grief > G.S.tick ? 18 : 0) + bond(p, q) * 0.12 + G.rnd() * 24 - 18; }); return q && { to: q.id, x: x };
      },
      act: function (p, h, q) { return act('Bringing ' + q.name + ' some ' + many(h.x), [stores(), take(h.x)].concat(visit(q, 22))); },
      done: function (p, h, q) { var it = G.item(h.x); q.need.food = Math.min(100, q.need.food + it.food); thank(p, q, 9, 5); } },
    warm: { by: [1, 0.15, 0.3, 0.05, 0.1, 0.15, 0], hour: 'day',
      find: function (p, c) { var q = c.season > 1 || G.chance(0.15) ? bestOf(others(p, c), function (q) { return 70 - q.need.warm + (G.age(q) > 66 ? 14 : 0) + bond(p, q) * 0.1 + G.rnd() * 20 - 8; }) : null; return q && { to: q.id, x: warmThing()[0] }; },
      act: function (p, h, q) { return act('Bringing ' + q.name + ' something warm', [show(h.x)].concat(visit(q, 20))); },
      done: function (p, h, q) { q.need.warm = Math.min(100, q.need.warm + 30); thank(p, q, 8, 5); } },
    sat: { by: [1, 0.2, 0.5, 0.15, 0.15, 0.1, 0], hour: 'day',
      find: function (p, c) {
        var ill = c.sick.length && G.chance(0.8) ? bestOf(c.sick.filter(function (q) { return q !== p; }), function (q) { return 5 + bond(p, q) + G.rnd() * 30; }) : null, q = ill || bestOf(others(p, c), function (q) { var a = G.age(q); return a < 7 ? 0 : (62 - q.need.company) * 0.7 + (70 - q.need.joy) * 0.6 + (a > 66 ? 20 : 0) + (q.grief > G.S.tick ? 50 : 0) + bond(p, q) * 0.1 + G.rnd() * 26 - 6; }); return q && { to: q.id };
      },
      act: function (p, h, q) {
        var b = q.in && G.byId(G.S.builds, q.in); if (q.sick && b) return act('Sitting with ' + q.name + ', who is ill', [at(b), ['do', 'enter', b.id], ['pose', 'sit', 80], ['do', 'leave'], end()]);
        return q.sick ? act('Sitting with ' + q.name + ', who is ill', [stand(spot(q.x, q.y, 1)), ['pose', 'sit', 80], end()]) : act('Keeping ' + q.name + ' company', visit(q, 60));
      },
      done: function (p, h, q) { q.need.company = Math.min(100, q.need.company + 30); q.health = Math.min(100, q.health + (q.sick ? 6 : 0)); if (q.grief > G.S.tick) q.grief -= DAY * 0.5; thank(p, q, 9, 7); },
      say: function (h, q) { return q.sick ? 'sat_ill' : G.age(q) > 66 && G.chance(0.5) ? 'sat_old' : 'sat'; } },
    carried: { by: [0.8, 0.1, 0.2, 0, 0.35, 0.3, 0], hour: 'day',
      find: function (p, c) { var q = bestOf(others(p, c), function (q) { var a = G.age(q); return (a > 64 ? 30 + (a - 64) * 0.5 : q.preg ? 34 : 0) + bond(p, q) * 0.1 + G.rnd() * 20 - 20; }); return q && { to: q.id }; },
      act: function (p, h, q) { var b = house(q); return act('Carrying something for ' + q.name, [stores(), show(G.chance(0.6) ? 'stick' : 'log'), b ? at(b) : to(q), ['pose', 'work', 18], end()]); },
      done: function (p, h, q) { q.need.rest = Math.min(100, q.need.rest + 8); thank(p, q, 6, 5); } },
    tookin: { by: [3, 0.6, 1.2, 0.2, 0.7, 0.8, 0], hour: 'day',
      find: function (p, c) { var a = G.age(p), q = a > 21 && a < 64 ? c.alone[0] : null; return q ? { to: q.id } : null; },
      act: function (p, h, q) { return act('Taking ' + q.name + ' home', visit(q, 44)); },
      done: function (p, h, q) { takeIn(p, q); } },

    watered: { by: [0.1, 1, 0.1, 0.15, 0, 0, 0], hour: 'day',
      find: function (p, c) { var m = G.S.map.camp, l = G.S.animals.filter(function (a) { return a.k !== 'butterfly' && a.k !== 'hen' && G.dist(a.x, a.y, m.x, m.y) < 26; }), a = l.length ? G.pick(l) : null, s = a && spot(m.x + G.dx(m.x, a.x) * 0.7, m.y + (a.y - m.y) * 0.7, 2); return s && { px: s.x, py: s.y }; },
      act: function (p, h) { var w = G.waterNear(p.x, p.y); return w && act('Putting out water for the animals', [stand(w), ['pose', 'work', 10], show(known('pot') ? 'pot' : 'leaf'), ['go', h.px, h.py, 1, 1, 0], ['pose', 'work', 14], end()]); },
      done: function (p) { G.S.animals.forEach(function (a) { if (G.dist(a.x, a.y, p.x, p.y) < 14) a.calm = G.soon(260); }); G.fx('splash', p.x, p.y); } },
    planted: { by: [0, 1, 0.1, 0.1, 0.05, 0, 0.05], hour: 'day',
      find: function (p, c) { var m = G.S.map.camp, l = G.S.nodes.filter(function (n) { return n.cut && G.dist(n.x, n.y, m.x, m.y) < 20; }), n = l.length ? G.pick(l) : null, s = n ? spot(n.x, n.y, 2) : around(8); return c.season < 3 && s && { px: s.x, py: s.y }; },
      act: function (p, h) { return act('Planting something back', [['go', h.px, h.py, 1, 1, 0], work(30, G.toolFor('dig').id), ['do', 'planted'], end()]); },
      done: function () {} },
    still: { by: [0, 1, 0.15, 0.2, 0, 0, 0], hour: 'day',
      find: function () { return {}; },
      act: function (p) { var w = G.chance(0.5) ? G.waterNear(p.x, p.y) : null; return act('Sitting still', [stand(w || quiet(G.hereTown())), ['pose', 'sit', 70], end()]); },
      done: function (p) { p.need.joy = Math.min(100, p.need.joy + 10); p.need.rest = Math.min(100, p.need.rest + 4); } },
    left: { by: [0.05, 0.9, 0.05, 0, 0.05, 0.1, 0], hour: 'day',
      find: function (p) { var x = G.pick(['berry', 'nut', 'mushroom']), n = G.nearestNode(x, p.x, p.y, {}); return n && { x: x, node: n.id }; },
      act: function (p, h) { var n = G.nodeById(h.node); return n && act('Looking at the ' + many(h.x), [at(n), ['pose', 'eat', 14], end()]); },
      done: function (p, h) { var n = G.nodeById(h.node); if (n) n.have[h.x] = Math.min(G.NODE[n.k].gives[h.x].max, (n.have[h.x] || 0) + 1); p.need.food = Math.min(100, p.need.food + 5); } },
    freed: { by: [0.1, 0.8, 0.1, 0.1, 0, 0, 0], hour: 'day',
      find: function () { return {}; },
      act: function (p) { var b = house(p); return act('Helping something small', [b ? at(b) : stand(around(7)), ['pose', 'work', 16], end()]); },
      done: function (p) { G.fx('leaf', p.x, p.y - 0.6); } },

    thanks: { by: [0.02, 0.1, 1, 0.05, 0.05, 0, 0], hour: 'dawn',
      find: function () { return {}; },
      act: function (p) {
        var f = faithOf(p), b = (f && f.place && G.byId(G.S.builds, f.place)) || G.built('shrine')[0] || null; if (b && b.town !== p.town) b = null; return act('Giving thanks', [b ? stand(spot(b.x + b.w / 2, b.y + b.h + 1, 1)) : stand(spot(p.x, p.y, 3)), ['rite', 'sit', 34], end()]);
      },
      done: function (p) { p.need.joy = Math.min(100, p.need.joy + 5); if (p.faith) p.faith.depth = round(Math.min(100, p.faith.depth + 0.6 * Math.max(0.1, G.share())), 10); } },
    forgave: { by: [0.35, 0.2, 1, 0, 0, 0, 0], hour: 'day',
      find: function (p, c) { var q = null, g = G.grudgesOf ? G.grudgesOf(p)[0] : null, x; if (g) q = c.by[typeof g.who === 'object' ? g.who.id : g.who]; if (!q) { x = G.S.cases.filter(function (y) { return y.to === p.id && y.state !== 'over' && c.by[y.who]; })[0]; q = x && c.by[x.who]; } if (!q) q = bestOf(others(p, c), function (q) { return G.age(q) > 13 && q.id !== p.mate ? 24 - bond(p, q) + G.rnd() * 14 - 8 : 0; }); return q && { to: q.id }; },
      act: function (p, h, q) { return act('Going to make peace with ' + q.name, visit(q, 26)); },
      done: function (p, h, q) { G.bond(p, q, 8); (G.S.grudges || []).forEach(function (g) { if ((g.a === p.id && g.b === q.id) || (g.b === p.id && g.a === q.id)) g.heat = Math.max(0, g.heat - 26); }); settle(q, p); if (q.shy === p.id) { q.guilt = round((q.guilt || 0) * 0.4, 10); q.shy = null; } } },
    light: { by: [0.1, 0.1, 0.8, 0.25, 0, 0, 0], hour: 'dusk',
      find: function (p) { var l = G.S.gone.filter(function (d) { return d.kids.indexOf(p.id) >= 0 || p.kids.indexOf(d.id) >= 0 || d.mate === p.id || (p.mom && d.mom === p.mom); }), d = l.length ? G.pick(l.slice(-4)) : null; return d && { gone: d.id }; },
      act: function (p, h) { var b = G.built('memorial'), d = G.person(h.gone); b = b[b.length - 1]; return d && act('Thinking of ' + d.name, [show(known('candle') ? 'candle' : 'flower'), b ? at(b) : stand(quiet(G.hereTown())), ['pose', 'sit', 40], end()]); },
      done: function (p) { if (p.bother.love) p.bother.love *= 0.5; if (p.grief > G.S.tick) p.grief -= DAY * 0.6; } },

    signs: { by: [0, 0, 0, 1.3, 0, 0, 0], hour: 'late',
      find: function (p) { return G.age(p) >= 16 ? {} : null; },
      act: function (p) { return act('Out, although it is getting dark', [stand(quiet(G.hereTown())), lamp(28), ['hold', 24, G.pick(['bone', 'feather', 'shell', 'stone'])], lamp(16), end()]); },
      done: function (p, h) { h.told = read(p, G.hereTown()); },
      say: function (h) { return h.told ? null : 'signs'; } },
    charm: { by: [0, 0, 0, 0.9, 0, 0, 0], hour: 'dusk',
      find: function (p) { return G.age(p) >= 16 && (p.charms || 0) < 4 ? {} : null; },
      act: function (p) { return act('Making something small', [stand(quiet(G.hereTown())), lamp(16), work(40, G.pick(['feather', 'bone', 'cord', 'herb'])), end()]); },
      done: function (p) { p.charms = (p.charms || 0) + 1; } },
    asked: { by: [0.05, 0.1, 0, 0.35, 0, 0, 0.1], hour: 'dusk',
      find: function (p, c) { var q = p.outlook === 'hidden' || p.moral.hidden < 16 ? null : bestOf(c.night, function (q) { return q === p ? 0 : 8 + (q.seer || 0) * 6 + (p.charm && p.charm.by === q.id ? 25 : 0) + bond(p, q) * 0.1 + G.rnd() * 12; }), w = worry(p, c); return q && w && { to: q.id }; },
      act: function (p, h, q) { return act('Asking ' + q.name + ' for something', visit(q, 24)); },
      done: function (p, h, q) { q.charms = Math.max(0, (q.charms || 0) - 1); p.charm = { by: q.id, t: G.S.tick, n: ((p.charm && p.charm.n) || 0) + 1 }; p.bother.rest = (p.bother.rest || 0) * 0.5; p.bother.health = (p.bother.health || 0) * 0.5; p.need.joy = Math.min(100, p.need.joy + 7); G.bond(p, q, 2); },
      say: function (h, q, p) { return p.charm && p.charm.n > 2 && G.chance(0.6) ? 'depends' : 'asked'; } },

    tidied: { by: [0, 0.05, 0, 0, 1, 0.05, 0.05], hour: 'dusk',
      find: function () { var l = SHARP.filter(function (k) { return (G.S.stock[k] || 0) >= 1; }); return l.length ? { x: G.pick(l) } : null; },
      act: function (p, h) { return act('Putting the tools in order', [stores(), work(34, h.x), end()]); },
      done: function (p, h) { var w = G.S.worn || {}; if (w[h.x]) w[h.x] = Math.max(0, w[h.x] - 14); } },
    early: { by: [0.15, 0, 0.05, 0, 0.9, 0.1, 0.05], hour: 'dawn',
      find: function () { return {}; },
      act: function () { return act('Up before everybody else', [stand(around(3)), work(40, 'stick'), end()]); },
      done: function (p) { G.folk().forEach(function (q) { if (q !== p) q.need.joy = Math.min(100, q.need.joy + 1); }); } },
    divided: { by: [0.1, 0.1, 0, 0, 0.1, 1, 0], hour: 'day',
      find: function (p, c) { var x = gift(c), q = x && G.S.stock[x] >= 4 && bestOf(others(p, c), function (q) { return G.age(q) >= 3 ? 80 - q.need.food + (G.age(q) < 14 ? 14 : 0) + G.rnd() * 30 - 14 : 0; }); return q && { to: q.id, x: x }; },
      act: function (p, h) { return act('Dividing the ' + many(h.x), [stores(), work(40, null), end()]); },
      done: function (p, h, q) { q.need.food = Math.min(100, q.need.food + 8); q.need.joy = Math.min(100, q.need.joy + 6); G.bond(p, q, 2); G.folk().forEach(function (o) { if (o.bother.food) o.bother.food *= 0.94; }); } },
    spoke: { by: [0.15, 0, 0.05, 0, 0.1, 1, 0], hour: 'day',
      find: function (p, c) { if (c.all.length < 6) return null; var x = G.S.cases.filter(function (y) { return y.town === c.t.id && y.state === 'known' && y.who !== p.id && c.by[y.who]; })[0], q = x ? c.by[x.who] : bestOf(others(p, c), function (q) { return G.age(q) >= 8 ? 90 - q.need.joy * 0.6 - q.need.company * 0.3 + bond(p, q) * 0.1 + G.rnd() * 26 - 10 : 0; }); return q && { to: q.id }; },
      act: function (p, h, q) { return act('Speaking up for ' + q.name, visit(q, 26)); },
      done: function (p, h, q) { q.need.joy = Math.min(100, q.need.joy + 9); G.bond(p, q, 5); G.S.cases.forEach(function (y) { if (y.who === q.id && y.state === 'known') y.friend = p.id; }); } },

    hid: { by: [0, 0, 0, 0.1, 0, 0, 0.9], hour: 'dusk',
      find: function (p, c) { var l = ['nut', 'honey', 'cheese', 'flatbread', 'bread', 'root'].filter(function (k) { return (G.S.stock[k] || 0) >= 6; }), x = l.length && !c.short ? G.pick(l) : null; if (p.hoard && p.hoard.n > 7) return null; if (p.hoard && x) x = (G.S.stock[p.hoard.x] || 0) >= 4 ? p.hoard.x : null; return x && G.age(p) >= 14 ? { x: x } : null; },
      act: function (p, h) { var b = house(p); return act('Out for a short walk', [stores(), take(h.x), stand(b ? spot(b.x + b.w / 2, b.y + b.h + 1, 2) : quiet(G.hereTown())), ['pose', 'work', 20], end()]); },
      done: function (p, h) { var n = 1; if ((G.S.stock[h.x] || 0) >= 2) { G.addStock(h.x, -1); n = 2; } p.hoard = { x: h.x, n: ((p.hoard && p.hoard.n) || 0) + n }; } },
    swapped: { by: [0, 0, 0, 0, 0.05, 0.25, 1], hour: 'day',
      find: function (p, c) { var x = gift(c), q = x && bestOf(others(p, c), function (q) { return G.age(q) >= 14 ? 12 + G.rnd() * 30 : 0; }); return q && { to: q.id, x: x }; },
      act: function (p, h, q) { var b = house(q); return act('Helping ' + q.name + ', for a price', [b ? at(b) : to(q), work(46, 'hand_axe'), end()]); },
      done: function (p, h, q) { G.bond(p, q, 1.5); if ((G.S.stock[h.x] || 0) >= 1) { G.addStock(h.x, -1); p.need.food = Math.min(100, p.need.food + G.item(h.x).food * 0.6); } q.need.rest = Math.min(100, q.need.rest + 6); } },
    toiled: { by: [0, 0, 0, 0, 0.1, 0.05, 1], hour: 'day',
      find: function () { return {}; },
      act: function (p) { var b = house(p); return act('Working for ' + (p.sex === 'f' ? 'her' : 'him') + 'self', [b ? at(b) : stores(), work(60, 'hand_axe'), end()]); },
      done: function (p) { var b = house(p); if (b && b.low !== undefined) G._.mended(b); } }
  };
  /* Nobody gets more to do only because there are more ways of doing it. */
  (function () { var sum = [0, 0, 0, 0, 0, 0, 0], k; for (k in WILL) if (k !== 'tookin') WILL[k].by.forEach(function (w, i) { sum[i] += w; }); for (k in WILL) WILL[k].by = WILL[k].by.map(function (w, i) { return w * 2.6 / sum[i]; }); })();
  /* What small children do: what is allowed, and what their parents would say. */
  var SMALL = {
    half: { hour: 'day',
      find: function (p, c) { var q = bestOf(c.all, function (q) { var a = G.age(q); return q !== p && a >= 2 && a < 14 ? 10 + bond(p, q) * 0.2 + G.rnd() * 20 : 0; }); return q && { to: q.id }; },
      act: function (p, h, q) { return act('Sharing with ' + q.name, visit(q, 20)); },
      done: function (p, h, q) { G.bond(p, q, 4); q.need.joy = Math.min(100, q.need.joy + 8); } },
    ask: { hour: 'day',
      find: function (p, c) { var m = parent(p), q = bestOf(c.kids, function (q) { return q !== p ? 1 + G.rnd() : 0; }); return m && { to: m.id, q: q ? q.id : null }; },
      act: function (p, h, q) { return act('Asking ' + q.name + ' something', visit(q, 24)); },
      done: function (p, h, q) { nudge(p, 'duty', 1.5 * G.share()); G.bond(p, q, 1); } }
  };
  function parent(p) { var l = [p.mom, p.dad, p.foster].map(person).filter(function (q) { return q && q.town === p.town && !q.at; }); return l.length ? G.pick(l) : null; }
  function thank(p, q, joy, n) { q.need.joy = Math.min(100, q.need.joy + joy); G.bond(p, q, n); if (!q.thank && G.age(q) >= 12 && G.chance(0.45)) q.thank = p.id; G.fx('heart', q.x, q.y - 1.1); }
  function worry(p, c) { return !!(p.preg || p.guilt > 20 || (p.grief && p.grief > G.S.tick) || (p.bother.rest || 0) > 45 || (p.bother.health || 0) > 40 || (p.charm && p.charm.n > 1) || c.sick.some(function (q) { return q.mom === p.id || q.dad === p.id || p.mate === q.id; }) || G.chance(0.12)); }
  function takeIn(p, q) {
    q.foster = p.id; if (p.home) { q.home = p.home; G.homesChanged = true; } G.bond(p, q, 45); q.need.joy = Math.min(100, q.need.joy + 25); if (q.grief > G.S.tick) q.grief -= DAY;
    log(words('log_tookin', slots(p, q)), [q.id, p.id]);
  }

  /* ================================================================ small choices where the wrong thing is easier
     find and act as above, up to the moment of choosing. need: how much they want it, 0..1. bad, well: what they have done then. yes, no: what comes of it. */
  var LOST = {                                                              // things that people lose, from the first days to today
    shell: 'a white shell', feather: 'a blue feather', stone: 'a stone with a hole in it', flint: 'a very good flint', stick: 'a stick with notches in it', bone: 'a polished bone', reed: 'a ring made of reed', nut: 'a nut with a face on it', rock_knife: 'a good knife', bone_needle: 'a bone needle', shell_necklace: 'a shell necklace', toy: 'a carved toy', bone_flute: 'a bone flute', fish_hook: 'a fish hook', sandals: 'a single sandal', tally_stick: 'a tally bone', bronze_knife: 'a bronze knife',
    gold_ring: 'a gold ring', book: 'a book with a name in it', spectacles: 'a pair of spectacles', compass: 'a compass', camera: 'a camera', smartphone: 'a telephone that keeps ringing'
  };
  var WORDS = [['to carry the water'], ['to show the good place for berries'], ['to move the heavy stone'], ['to look after the little one', null, 1], ['to help with the roof', 'hut'], ['to hold the ladder', 'hut'], ['to sharpen the knives', 'rock_knife'], ['to bring back the basket', 'basket'], ['to help with the digging', 'digging_stick'], ['to come and look at the goat', 'pen'],
    ['to come and listen to the new song', 'bone_flute'], ['to help with the weeding', 'field'], ['to keep an eye on the oven', 'oven'], ['to mend the net', 'net'], ['to write a letter', 'writing'], ['to grind the grain', 'quern'], ['to fix the lamp', 'lantern'], ['to have a look at the computer', 'computer']];
  function wordOf(x) { return typeof x === 'number' ? WORDS[x][0] : String(x); }
  var BEAST = { duck: 'the ducks', rabbit: 'the rabbits', deer: 'the deer', goat: 'the goats', boar: 'the boars' };
  var TEMPT = {
    took: { w: 1, bad: 'took', well: 'stood', hour: 'night',
      find: function (p, c) {
        var S = G.S, l = c.short ? c.food : ['honey', 'pie', 'cheese', 'roast', 'stew', 'bread', 'fruit', 'berry'].filter(function (k) { return S.stock[k] >= 1 && S.stock[k] < Math.max(4, c.all.length * 1.3); }), x = l.length ? G.pick(l.slice(0, 3)) : null, q = c.kids.length ? G.pick(c.kids) : null; return x && p.need.food < 84 ? { x: x, q: q && q !== p ? q.id : null, short: c.short } : null;
      },
      need: function (p, h) { return (h.short ? 0.6 : 0.1) + (100 - p.need.food) / 220; },
      act: function () { return act('Up, although everybody is asleep', [stores(), ['pose', 'think', 18], choice()]); },
      yes: function (p, h, q, a) { var it = G.item(h.x), n = Math.min(2, G.S.stock[h.x] || 0); if (n) G.addStock(h.x, -n); p.need.food = Math.min(100, p.need.food + it.food * n); a.steps.push(['pose', 'eat', 20], end(1)); },
      no: function (p, h, q, a) { a.steps.push(end(2)); } },
    found: { w: 1, bad: 'keptit', well: 'gaveback', hour: 'day',
      find: function (p, c) { var q = bestOf(others(p, c), function (q) { return G.age(q) >= 6 ? 1 + G.rnd() : 0; }), l = Object.keys(LOST).filter(function (k) { return G.RAW[k] ? (k !== 'bone' && k !== 'reed') || G.S.found[k] : known(k); }); return q && { to: q.id, x: G.pick(l.slice(-11)) }; },
      need: function (p, h) { return h.x === 'gold_ring' || h.x === 'camera' || h.x === 'smartphone' ? 0.5 : 0.28; },
      act: function (p, h) { return act('Picking something up', [stand(around(8)), ['pose', 'work', 10], ['hold', 24, h.x], choice()]); },
      yes: function (p, h, q, a) { a.steps.push(end(1)); },
      no: function (p, h, q, a) { a.steps.push(show(h.x), to(q), together(q, 22), ['pose', 'talk', 22], end(2)); },
      heals: function (p, q) { thank(p, q, 14, 7); } },
    word: { w: 0, bad: 'broke', well: 'kept', hour: 'day',
      find: function (p, c) { var w = p.word, q = w && c.by[w.to]; return q ? { to: q.id, x: w.x } : null; },
      need: function (p) { return (100 - p.need.rest) / 260 + (p.bother.rest || 0) / 260 + 0.12; },
      act: function (p, h, q) { return act('On the way to ' + q.name, [stand(around(6)), ['pose', 'think', 14], choice()]); },
      yes: function (p, h, q, a) { p.word = null; a.steps.push(stand(around(9)) || ['pose', 'stand', 4], ['pose', 'sit', 26], end(1)); },
      no: function (p, h, q, a) { var b = house(q); p.word = null; a.steps.push(b ? at(b) : to(q), work(50, 'hand_axe'), end(2)); },
      hurts: function (p, q) { G.bond(p, q, -6); },
      heals: function (p, q) { thank(p, q, 8, 7); },
      eyes: function (h) { return [h.to]; } },
    law: { w: 0.95, bad: 'law', well: 'obeyed', hour: 'day',
      find: function (p, c) { var l = c.t.rule ? c.t.rule.laws.filter(function (q) { return SAY['law_' + (q.own || q.id)] && canBreak(q, c); }) : []; l = l.length ? G.pick(l) : null; return l && { law: l.id }; },
      need: function (p, h) { var l = lawById(h.law), i = l && G.lawOf(l).irks; return i ? 0.1 + (p.bother[i] || 0) / 150 : 0.2; },
      act: function (p, h) { var b = house(p); return act('Looking around', [stand(b && G.chance(0.6) ? spot(b.x + b.w / 2, b.y + b.h + 1, 2) : around(8)), ['pose', 'think', 16], choice()]); },
      yes: function (p, h, q, a) {
        var l = lawById(h.law), k = l && l.own, n, s; if (k === 'tame' && G.toolFor('hunt').id) { n = bestOf(G.S.animals, function (b) { var d = b.k === l.x ? G.dist(b.x, b.y, p.x, p.y) : 99; return d < 34 ? 40 - d : 0; }); if (n) { a.steps.push(['stalk', n.id, 130], ['craft', 9, G.toolFor('hunt').id], ['do', 'shoot', n.id], end(1), stores(), ['do', 'drop']); a.label = 'Out in the woods'; return; } }
        if (k === 'spare' && (n = G.nearestNode(l.x, p.x, p.y, {}))) { a.steps.push(at(n), ['pose', 'work', 20], end(1)); return; } s = around(9); a.steps.push(s ? stand(s) : ['pose', 'stand', 4], work(34, null), end(1));
      },
      no: function (p, h, q, a) { a.steps.push(work(20, null), end(2)); } },
    help: { w: 1.2, bad: 'passed', well: 'helped', hour: 'day',
      find: function (p, c) { var q = bestOf(others(p, c), function (q) { var a = G.age(q); return a < 6 ? 0 : 60 - q.need.joy * 0.3 - q.need.company * 0.2 - q.need.rest * 0.2 + (a > 64 ? 16 : 0) + (q.sick ? 20 : 0) + G.rnd() * 36 - bond(p, q) * 0.08; }); return q && { to: q.id }; },
      need: function (p) { return 0.16 + (100 - p.need.rest) / 280; },
      act: function (p, h, q) { return act('Walking past ' + q.name, [stand(spot(q.x, q.y, 4)), ['pose', 'think', 10], choice()]); },
      yes: function (p, h, q, a) { var s = around(9); a.steps.push(s ? stand(s) : ['pose', 'stand', 4], end(1)); },
      no: function (p, h, q, a) { a.steps.push(to(q), together(q, 46), ['pose', 'work', 46], end(2)); },
      hurts: function (p, q) { if (G.chance(0.3)) G.bond(p, q, -3); },
      heals: function (p, q) { q.need.rest = Math.min(100, q.need.rest + 10); thank(p, q, 9, 7); } },
    heap: { w: 0.9, bad: 'cheated', well: 'divided', hour: 'day',
      find: function (p, c) { var x = gift(c), q = x && G.S.stock[x] >= 4 && bestOf(others(p, c), function (q) { return G.age(q) >= 3 ? 1 + G.rnd() : 0; }); return q && { to: q.id, x: x }; },
      need: function (p) { return 0.16 + (100 - p.need.food) / 260; },
      act: function (p, h) { return act('Dividing the ' + many(h.x), [stores(), work(32, null), choice()]); },
      yes: function (p, h, q, a) { G.addStock(h.x, -1); p.need.food = Math.min(100, p.need.food + G.item(h.x).food); a.steps.push(end(1)); },
      no: function (p, h, q, a) { a.steps.push(end(2)); },
      say: 'even',
      heals: function (p, q) { q.need.joy = Math.min(100, q.need.joy + 5); G.bond(p, q, 2); } },
    blame: { w: 1, bad: 'silent', well: 'spoke', hour: 'day',
      find: function (p, c) { if (c.all.length < 6) return null; var r = bestOf(c.grown, function (r) { return r !== p ? 30 - r.trait.kind * 24 + G.rnd() * 14 : 0; }), q = r && bestOf(others(p, c), function (q) { return q !== r && G.age(q) >= 8 && r.mate !== q.id ? 30 - bond(r, q) * 0.3 + bond(p, q) * 0.1 + G.rnd() * 22 : 0; }); return q && { to: q.id, r: r.id }; },
      need: function (p, h) { var t = G.hereTown(), r = person(h.r); return 0.24 + (0.5 - p.trait.hardy) * 0.3 + (t.rule && t.rule.head === h.r ? 0.16 : 0) + (r ? bond(p, r) * 0.002 : 0); },
      act: function (p, h) { var r = person(h.r); return r && act('Listening to ' + r.name, [to(r), ['pose', 'stand', 24], choice()]); },
      yes: function (p, h, q, a) { a.steps.push(end(1)); },
      no: function (p, h, q, a) { a.steps.push(['pose', 'talk', 24], end(2)); },
      say: 'spokeup',
      hurts: function (p, q, h) { var r = person(h.r); if (r) G.bond(r, q, -2); },
      heals: function (p, q, h) { var r = person(h.r); q.need.joy = Math.min(100, q.need.joy + 10); G.bond(p, q, 7); if (r) G.bond(p, r, -2.5); } },
    idle: { w: 0.8, bad: 'idle', well: 'pulled', hour: 'day',
      find: function (p) { return G.age(p) < 68 && !p.preg ? {} : null; },
      need: function (p) { return 0.12 + (100 - p.need.rest) / 200 + (p.bother.rest || 0) / 240 + (p.trait.playful - p.trait.hardy) * 0.14; },
      act: function () { return act('Looking for a good place', [stand(around(7)), ['pose', 'stand', 14], choice()]); },
      yes: function (p, h, q, a) { p.need.rest = Math.min(100, p.need.rest + 14); a.label = 'Doing nothing'; a.steps.push(['pose', 'sit', 90], end(1)); },
      no: function (p, h, q, a) { a.steps.push(stores(), work(56, 'hand_axe'), end(2)); } },
    fib: { w: 0, bad: 'fib', well: 'owned', hour: 'day',
      find: function (p, c) { var m = parent(p), q = bestOf(c.kids, function (q) { return q !== p ? 1 + G.rnd() : 0; }); return m && { to: m.id, q: q ? q.id : null }; },
      need: function () { return 0.3; },
      act: function (p, h, q) { return act('Standing in front of ' + q.name, visit(q, 22).slice(0, -1).concat([choice()])); },
      yes: function (p, h, q, a) { a.steps.push(end(1)); },
      no: function (p, h, q, a) { a.steps.push(end(2)); },
      say: 'truth' }
  };
  function lawById(id) { var t = G.hereTown(), l = t.rule ? t.rule.laws : [], i; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  /* Not every law can be broken on every day. */
  function canBreak(l, c) {
    var k = l.own || l.id, d = G.date(); return k === 'spare' ? l.n === d.season && G.S.found[l.x] : k === 'tame' ? !!G.toolFor('hunt').id : k === 'spring' ? d.season === 0 : k === 'day' ? d.days % 7 === 6 : k === 'watch' ? !!(c.t.watch) : k === 'old' ? c.all.some(function (q) { return G.age(q) > 69; }) : k === 'market' ? d.days % 8 === 3 : k === 'arms' ? d.days % 9 === 4 : k === 'evening' ? d.days % l.n === l.w : k === 'holy' ? (G.S.rites || []).some(function (r) { return r.town === c.t.id; }) : k === 'school' || k === 'ask' || k === 'share' ? c.kids.length > 0 : true;
  }
  /* What the law is about, for the sentence. */
  function lawSlots(l) { var x = l.x, o = {}, p = typeof x === 'string' && G.item(x) && /[^s]s$/.test(l.own === 'care' ? G.nameOf(x) : many(x)); o.it = p ? 'them' : 'it'; o.are = p ? 'they are' : 'it is'; o.was = p ? 'were' : 'was'; if (l.own === 'tame') o.x = BEAST[x]; else if (l.own === 'enough') { o.n = K.count(l.n); o.x = many(x); } else if (l.own === 'care') o.x = low(G.nameOf(x)); else if (typeof x === 'string' && G.item(x)) o.x = many(x); return o; }

  /* The choice itself: how it feels to them, how much they need it, how they stand to the law or the ideal behind it, how careful they are, and a little luck. Above 0 they do it. */
  function gives(p, k, need, l) {
    var s = 0; if (G.standsBehind && G.age(p) >= 12) s = l ? 0.5 - G.standsBehind(p, { it: G.spiritOf(l), irk: G.lawOf(l).irks, keep: 1 }) : G.standsBehind(p, { it: DEED[k].it, want: DEED[k].want }) - 0.5;
    return G.rightFor(p, k, l) * 0.72 + s * 0.7 + need * 0.6 + (0.5 - p.trait.careful) * 0.2 - Math.min(0.22, (p.guilt || 0) / 220) + G.range(-0.26, 0.26) + 0.2;
  }

  /* ================================================================ from the morning to the evening */
  /* What is on for today? Most days nothing. First whatever is owed, then a small choice, or something they do because of who they are. */
  function plan(p, c) {
    var a = G.age(p), m = moralOf(p), r, g = p.guilt || 0; if (!m || !free(p) || (p.act && p.act.type === 'heed') || (G.fightIn && G.fightIn(c.t))) return; p.heed = null;
    if (a < 12) { r = G.rnd(); if (r < 0.03) set(p, SMALL, 'half', c); else if (r < 0.05) set(p, SMALL, 'ask', c); else if (r < 0.074) set(p, TEMPT, 'fib', c); else if (g > 20 && r > 0.8) set(p, MORE, 'owned', c); return; }
    if (p.shunned > G.S.tick) { set(p, MORE, 'alone', c); return; }
    if (p.toil > 0) { if (G.chance(0.75)) set(p, MORE, 'toil', c); return; }
    if (p.owe && set(p, MORE, 'amend', c)) return;
    if (p.word && G.S.tick > p.word.from && set(p, TEMPT, 'word', c)) return;
    if (p.outlook === 'hidden' && c.t.portent && G.S.tick - c.t.portent < DAY * 1.2 && !c.t.omen && G.chance(0.6) && set(p, WILL, 'signs', c)) return;        // something has happened in the sky
    if (g > 17 && ease(p, c, g)) return;
    r = G.rnd() * (a < 16 ? 1.5 : 1);
    if (r < 0.072) pick(p, TEMPT, c, function (k) { return TEMPT[k].w; }); else if (r < 0.082) beg(p, c); else if (r < 0.09 && c.all.length > 4) { r = bestOf(others(p, c), function (q) { return G.age(q) >= 12 && q.id !== p.mate && !G.related(p, q) ? 40 - bond(p, q) * 0.3 + G.rnd() * 30 : 0; }); if (r && !p.tell) p.tell = { to: r.id, until: G.S.tick + DAY * 2.5 }; }
    else if (r < 0.146) pick(p, WILL, c, function (k) { return WILL[k].by.reduce(function (n, w, i) { return n + w * Math.pow(m[KEYS[i]] / 50, 3); }, 0); });
    else if (c.hushed && r > 0.86 && a < 62 && !(p.faith && p.faith.id === c.hushed.faith) && p.trait.curious > 0.45) set(p, MORE, 'peek', c);
    else if (p.hoard && (c.short ? r > 0.6 : c.season === 3 && r > 0.93)) set(p, MORE, m.care > m.own * 0.8 ? 'opened' : 'nibble', c);
  }
  function set(p, from, k, c) {
    var h = from[k].find(p, c), w = HOURS[from[k].hour]; if (!h) return false;
    h.k = k; h.at = h.at || c.mid + G.int(w[0], w[1]); h.end = h.end || h.at + w[2]; h.u = w[3]; h.n = 0; p.heed = h; return true;
  }
  function pick(p, from, c, weigh) {
    var list = Object.keys(from).map(function (k) { return [k, weigh(k)]; }).filter(function (q) { return q[1] > 0; }), tries, sum, r, i;
    for (tries = 0; tries < 4 && list.length; tries++) { sum = list.reduce(function (n, q) { return n + q[1]; }, 0); r = G.rnd() * sum; for (i = 0; i < list.length - 1 && (r -= list[i][1]) > 0; ) i++; if (set(p, from, list[i][0], c)) return true; list.splice(i, 1); }
    return false;
  }
  /* Is there something they mean to do now? {u: how pressing, act} or null. js/40-mind.js asks whenever somebody decides what to do next. */
  function plot(k) { return WILL[k] || TEMPT[k] || SMALL[k] || MORE[k]; }
  G.heedFor = function (p) {
    var h = p.heed, t = G.S.tick; if (!h || t < h.at) return null; if (t > h.end || h.n > 2 || !plot(h.k)) { p.heed = null; return null; }
    if (!free(p) || p.need.water < 15 || (h.u < 100 ? p.need.food < 24 || p.need.water < 24 || p.need.rest < 14 : p.need.rest < 3)) return null;            // eating, drinking and sleeping come first; at night a tired and hungry one still gets up once
    return { u: h.u,
      act: function () { var d = plot(h.k), q = person(h.to), a = null; h.n++; if (!h.to || (q && q.town === p.town && !q.at)) a = d.act(p, h, q); if (!a) p.heed = null; return a; } };
  };
  /* The moments of an errand. js/40-mind.js calls this from its steps. Returns as every step does: 1 goes on, -1 gives up. */
  G.heedDo = function (p, a, s) {
    var h = p.heed, what = s[2], d = h && plot(h.k), q = h && person(h.to), o, l, k, good;
    if (what === 'take') { if (!(G.S.stock[s[3]] >= 1)) { p.heed = null; return -1; } G.addStock(s[3], -1); p.carry = { id: s[3], n: 1, parts: {} }; p.carry.parts[s[3]] = 1; return 1; }           // it goes back to the stores if they are interrupted
    if (what === 'hold') { p.carry = { id: s[3], n: 1, parts: {} }; return 1; }
    if (what === 'with') { o = person(s[3]); if (o) wait(p, o, s[4]); return 1; }
    if (!d) { p.carry = null; return 1; }
    if (what === 'choice') {
        if (h.to && !q) { p.heed = null; return 1; } l = h.law ? lawById(h.law) : null; if (h.law && !l) { p.heed = null; return 1; }
        h.did = gives(p, d.bad, d.need(p, h), l) > 0; bubble(p, h.did ? 'ui_question' : 'mo_' + (p.outlook || 'duty'), 40); (h.did ? d.yes : d.no)(p, h, q, a); return 1;
      }
    /* the end of it */
    p.heed = null; if (p.carry && p.carry.parts) p.carry = null; if (h.to && !q) return 1;
    if (!d.bad) { d.done(p, h, q); if (d.quiet) return 1; k = d.say ? d.say(h, q, p) : h.k; good = DEED[h.k] ? G.deed(p, h.k, h.to || h.gone, { x: h.x }) : 0; bubble(p, 'mo_' + (DEED[h.k] ? mainly(h.k) : 'duty')); if (k) tell(p, k, h.gone ? null : q, more(h, p), 'mo_' + (DEED[h.k] ? mainly(h.k) : 'duty')); return 1; }
    l = h.law ? lawById(h.law) : null; k = s[3] === 1 ? d.bad : d.well; if (s[3] === 1 && d.hurts) d.hurts(p, q, h); if (s[3] !== 1 && d.heals) d.heals(p, q, h);
    good = G.deed(p, k, h.to, { x: l ? K.lawName(l) : h.x, law: l, eyes: s[3] === 1 && d.eyes ? d.eyes(h) : null });
    if (l) tell(p, s[3] === 1 ? 'law_' + (l.own || l.id) : SAY['obey_' + (l.own || l.id)] && G.chance(0.75) ? 'obey_' + (l.own || l.id) : 'obey', null, lawSlots(l), s[3] === 1 ? 'mo_guilt' : 'mo_duty');
    else tell(p, s[3] !== 1 ? d.say || k : good < -0.07 || !SAY[k + '_fine'] ? k + '_bad' : k + '_fine', q, more(h, p), s[3] === 1 ? (good < -0.07 ? 'mo_guilt' : 'mo_own') : 'mo_' + mainly(k));
    return 1;
  };
  function theOne(x) { return x.replace(/^an? /, 'the '); }
  function more(h, p) {
    var o = {}, q; if (h.k === 'word') o.w = wordOf(h.x); else if (h.k === 'found') { o.x = LOST[h.x]; o.the = theOne(o.x); } else if (h.k === 'warm') o.x = WARM[h.x]; else if (h.x && G.item(h.x)) o.x = h.k === 'tidied' ? low(G.nameOf(h.x)) : many(h.x);
    if (h.r && (q = person(h.r))) o.r = q.name; if (h.gone && (q = G.person(h.gone))) o.d = q.name; if (h.k === 'ask' || h.k === 'fib') { q = person(h.to); if (q) o.m = q.name; q = person(h.q); o.q = q ? q.name : undefined; } else if (h.q && (q = person(h.q))) o.q = q.name; if (h.f) o.f = h.f;
    return o;
  }
  /* The other one stops for a moment and turns around, unless they are busy or asleep. */
  function wait(p, q, n) {
    if (!q.act || q.act.busy || q.in || q.pose === 'sleep' || (q.carry && q.carry.parts) || ['sleep', 'think', 'rite', 'meet', 'fight', 'hide', 'heal', 'care'].indexOf(q.act.type) >= 0) return;
    G.release(q); q.act = { type: 'talk', label: 'With ' + p.name, steps: [['pose', 'talk', n || 20]], i: 0, n: 0, with: p.id };
    var dx = G.dx(p.x, q.x), dy = q.y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; q.dir = [1, 0, 3, 2][p.dir];
  }
  /* Somebody asks somebody for a small favor. Whether it will be done is another matter. */
  function beg(q, c) {
    var p = bestOf(c.grown, function (o) { return o !== q && !o.word && !(o.shunned > G.S.tick) ? 6 + bond(q, o) * 0.4 + G.rnd() * 26 : 0; }), kid = q.kids.some(function (id) { var k = c.by[id]; return k && G.age(k) < 7; }), l; if (!p) return;
    l = WORDS.map(function (w, i) { return i; }).filter(function (i) { var w = WORDS[i]; return (!w[1] || known(w[1])) && (!w[2] || kid); }); set(q, { beg: { hour: 'day',
      find: function () { return { to: p.id, x: G.pick(l.slice(-8)) }; } } }, 'beg', c);
  }
  /* The rest: what comes of a bad conscience, of what the town has decided, and of being curious. */
  var MORE = {
    beg: { quiet: 1,
      act: function (p, h, q) { return act('Asking ' + q.name + ' a favor', visit(q, 24)); },
      done: function (p, h, q) {
        var m = moralOf(q), yes = m && 0.55 + (m.care + m.duty * 0.4 - m.own * 0.9) / 90 + bond(p, q) * 0.003; if (!m || !G.chance(yes)) { if (m) tell(q, 'refused', p, { w: wordOf(h.x) }, 'mo_own'); return; }
        q.word = { to: p.id, x: h.x, from: G.S.tick, until: G.S.tick + DAY * 3 }; tell(q, 'promised', p, { w: wordOf(h.x) }, 'mo_duty');
      } },
    /* making it good: with the one it was done to, or for everybody */
    amend: { hour: 'day',
      find: function (p, c) { var r = p.rue, q, x; if (!r) return p.owe ? { x: gift(c) } : null; q = r.to && r.to !== p.id ? c.by[r.to] : null; x = gift(c); return { to: q ? q.id : undefined, x: r.k === 'keptit' && q ? undefined : x || undefined, rue: r.k, thing: r.k === 'keptit' && q ? r.x : undefined }; },
      act: function (p, h, q) {
        if (h.thing) return act('Bringing something back', [show(h.thing), to(q), together(q, 24), ['pose', 'talk', 24], end()]); if (q) { var b = house(q); return act('Going to ' + q.name, (h.x ? [stores(), take(h.x)] : []).concat(b && G.chance(0.4) ? [at(b), ['pose', 'work', 14]] : [to(q), together(q, 30), ['pose', 'talk', 30]], [end()])); }
        var n = G.nearestNode('berry', p.x, p.y, {}) || G.nearestNode('stick', p.x, p.y, {}); return act('Making something good again', (n ? [at(n), ['pose', 'work', 40]] : [stand(around(8))]).concat([stores(), ['pose', 'work', 16], end()]));
      },
      done: function (p, h, q) { amended(p, h, q); },
      quiet: 1 },
    owned: { hour: 'day',
      find: function (p) { var q = parent(p); return q && { to: q.id }; },
      act: function (p, h, q) { return act('Telling ' + q.name + ' something', visit(q, 22)); },
      done: function (p, h, q) { G.deed(p, 'owned', q); lighten(p, 0.15); tell(p, 'truth', null, { m: q.name }, 'mo_duty'); G.bond(p, q, 3); },
      quiet: 1 },
    pray: { hour: 'dusk',
      find: function () { return {}; },
      act: function (p) { var f = faithOf(p), b = f && f.place && G.byId(G.S.builds, f.place); return act('Asking to be forgiven', [b && b.town === p.town ? stand(spot(b.x + b.w / 2, b.y + b.h + 1, 1)) : stand(quiet(G.hereTown())), ['rite', 'sit', 46], end()]); },
      done: function (p) { lighten(p, 0.45); nudge(p, 'divine', 2 * G.share()); tell(p, 'pray', null, null, 'mo_divine'); },
      quiet: 1 },
    bury: { hour: 'late',
      find: function () { return {}; },
      act: function (p) { return act('Out, although it is getting dark', [stand(quiet(G.hereTown())), work(34, 'bone'), end()]); },
      done: function (p) { lighten(p, 0.5); nudge(p, 'hidden', 2 * G.share()); tell(p, 'bury', null, null, 'mo_hidden'); },
      quiet: 1 },
    toil: { hour: 'day',
      find: function () { return {}; },
      act: function (p) { var l = G.S.builds.filter(function (b) { return b.town === p.town && b.k !== 'site' && b.k !== 'stock'; }), b = l.length ? G.pick(l) : null; return act('Working it off', [stores(), show(G.pick(['stick', 'stone', 'log'])), b ? at(b) : stand(around(6)), work(80, 'hand_axe'), end()]); },
      done: function (p) { p.toil--; G.addStock('stick', 2); lighten(p, 0.8); tell(p, p.toil > 0 ? 'toil' : 'toil_last', null, null, 'mo_duty'); if (p.toil <= 0) p.toil = undefined; },
      quiet: 1 },
    alone: { hour: 'day',
      find: function () { return {}; },
      act: function (p) { return act('Sitting alone', [stand(G.waterNear(p.x, p.y) || around(8)), ['pose', 'sit', 80], end()]); },
      done: function (p) { tell(p, 'shunned', null, null, 'mo_guilt'); },
      quiet: 1 },
    first: { hour: 'dusk',
      act: function (p, h, q) { return act('Going over to ' + q.name, visit(q, 30)); },
      done: function (p, h, q) { q.shunned = 0; q.need.company = Math.min(100, q.need.company + 40); q.need.joy = Math.min(100, q.need.joy + 16); G.bond(p, q, 14); G.deed(p, 'first', q); tell(p, 'first', q, null, 'mo_care'); tell(q, 'spoken', p, null, 'mo_care'); nudge(q, 'care', 5); G.fx('heart', q.x, q.y - 1.1); },
      quiet: 1 },
    peek: { find: function (p, c) { var r = c.hushed; return { at: r.from + 14, end: r.until - 4, px: r.x, py: r.y }; }, hour: 'late',
      act: function (p, h) { var i, a, x, y, s = null; for (i = 0; i < 12 && !s; i++) { a = G.rnd() * 6.2832; x = Math.floor(h.px + Math.cos(a) * 6.5); y = Math.floor(h.py + Math.sin(a) * 5); if (G.canStand(x, y)) s = { x: x, y: y }; } return act('Watching from behind a tree', [stand(s), ['pose', 'stand', 40], end()]); },
      done: function (p) { if (G.wonder) G.wonder(p, 'dream', 9); nudge(p, 'hidden', 2 * G.share()); tell(p, 'peek', null, null, 'mo_hidden'); },
      quiet: 1 },
    nibble: { hour: 'night',
      find: function (p) { return p.hoard ? { x: p.hoard.x } : null; },
      act: function (p) { var b = house(p); return act('Out for a short walk', [stand(b ? spot(b.x + b.w / 2, b.y + b.h + 1, 2) : around(8)), ['pose', 'eat', 24], end()]); },
      done: function (p, h) { if (!p.hoard) return; p.need.food = Math.min(100, p.need.food + G.item(h.x).food); if (--p.hoard.n <= 0) p.hoard = null; tell(p, 'nibble', null, { x: many(h.x) }, 'mo_own'); },
      quiet: 1 },
    opened: { hour: 'day',
      find: function (p) { return p.hoard ? { x: p.hoard.x } : null; },
      act: function (p) { var b = house(p); return act('Fetching something from behind the house', [b ? at(b) : stand(around(8)), ['pose', 'work', 20], show(p.hoard.x), stores(), end()]); },
      done: function (p, h) { if (!p.hoard) return; G.addStock(p.hoard.x, p.hoard.n); p.hoard = null; G.deed(p, 'divided', null, { x: h.x }); nudge(p, 'care', 6); tell(p, 'opened', null, { x: many(h.x) }, 'mo_care'); },
      quiet: 1 }
  };

  /* ================================================================ a bad conscience */
  function lighten(p, k) { if (p.guilt) p.guilt = round(p.guilt * k, 10); }
  /* Every morning it is still there, or a little less. */
  function conscience(p) {
    var g = p.guilt || 0, m = p.moral, q; if (!g) return;
    p.need.joy = Math.max(5, p.need.joy - g * 0.13); p.need.rest = Math.max(5, p.need.rest - g * 0.16); G.bother(p, 'rest', g * 0.07);
    g -= 1.5 + g * 0.055 + (m.own > 46 ? 1.6 : 0) - (m.care + m.duty > 92 ? 0.9 : 0);
    if (g > 2) { p.guilt = round(g, 10); if (g > 17 && G.chance(0.17)) { q = p.shy ? person(p.shy) : null; tell(p, 'guilt', q, null, 'mo_guilt'); } return; }
    p.guilt = 0; if (p.rue && G.chance(0.4)) tell(p, 'faded', null, null, 'mo_guilt'); if (p.rue && p.rue.k !== 'hunt') nudge(p, 'duty', -1.2 * G.share()); p.rue = null; p.shy = null;
  }
  /* What to do about it: make it good, pray, bury it under a stone, or wait. A friend is the fourth way (G.moralTalk). */
  function ease(p, c, g) {
    var m = p.moral, r = G.rnd(), good = (m.duty + m.fair + m.care) / 330 * Math.min(1, g / 34), k = p.rue && p.rue.k;
    if (r < good * 0.19 && k !== 'hunt' && k !== 'silent') return set(p, MORE, 'amend', c);
    if (r > 0.94 && (p.faith || m.divine > 40) && p.outlook !== 'hidden') return set(p, MORE, 'pray', c);
    return r > 0.93 && p.outlook === 'hidden' ? set(p, MORE, 'bury', c) : false;
  }
  function amended(p, h, q) {
    var o = slots(p, q, { x: h.thing ? undefined : h.x ? many(h.x) : undefined, the: h.thing ? theOne(LOST[h.thing]) : undefined }), yes = true, kin = q && G.related(p, q), was = p.guilt || 0; p.owe = null;
    if (q) {
      yes = G.chance(G.clamp((G.wouldMakeUp && G.age(q) >= 12 ? G.wouldMakeUp(q, { by: p, heat: 24, kin: kin }) : 0.6) + 0.22, 0.2, 0.96)); G.bond(p, q, yes ? 9 : 2); if (h.x && !h.thing) q.need.food = Math.min(100, q.need.food + G.item(h.x).food); if (yes) { q.need.joy = Math.min(100, q.need.joy + 10); G.fx('heart', q.x, q.y - 1.1); }
      if (G.lookBack) { G.lookBack(p, { by: q, heat: 30, kin: kin }, 'amend', q.name, { who: q.id }); if (G.age(q) >= 12) G.lookBack(q, { by: p, heat: 24, kin: kin }, 'amend', p.name, { who: p.id }); }
      (G.S.grudges || []).forEach(function (g) { if ((g.a === p.id && g.b === q.id) || (g.b === p.id && g.a === q.id)) g.heat = Math.max(0, g.heat - (yes ? 30 : 8)); });
    } else G.addStock(G.S.found.berry ? 'berry' : 'stick', 3);
    lighten(p, yes ? 0.18 : 0.5); if (p.guilt < 8) { p.shy = null; }
    G.note(p, 'feeling', 'mo_' + (yes ? 'duty' : 'guilt'), words(h.thing ? 'amend_back' : q ? (yes ? 'amend' : 'amend_no') : h.rue === 'law' ? 'amend_law' : h.rue === 'took' || h.rue === 'cheated' ? 'amend_stores' : 'amend_work', o), '', null); bubble(p, 'mo_duty');
    G.deed(p, 'owned', q); if (yes) { settle(p, q); if (was > 20) p.rue = null; }
  }

  /* ================================================================ when others know */
  /* Who was awake, near, and looking? Now and then nobody was, and the crumbs are enough. */
  function seen(p, e, o) {
    var S = G.S, t = G.townOf(p), d = DEED[e.k], eyes = (o.eyes || []).map(person).filter(Boolean), w, q = person(e.to); if (G.age(p) < 14 || !S.cases) return;
    G.folk().forEach(function (n) { if (n === p || n === q || n.in || n.pose === 'sleep' || G.age(n) < 7 || eyes.length > 2 || G.dist(n.x, n.y, p.x, p.y) > 7.5) return; if (G.chance(0.1 + n.trait.curious * 0.16)) eyes.push(n); });
    if ((!eyes.length && !G.chance(0.1)) || S.cases.filter(function (x) { return x.town === t.id && x.state !== 'judged'; }).length > 5) return;
    e.known = true; w = eyes[0];
    S.cases.push({ id: G.id(), town: t.id, who: p.id, to: e.to, k: e.k, x: e.x, t: e.t, state: 'whispered', verdict: null, by: null, saw: eyes.slice(0, 3).map(function (n) { return n.id; }) });
    if (w && w !== q) tell(w, e.k === 'took' && G.chance(0.6) ? 'saw_took' : 'saw', p, null, 'mo_guilt');
    if (q && eyes.indexOf(q) >= 0 && G.grudge && G.chance(0.5)) G.grudge(q, p, 7 + d.j * 18, 'work', { k: e.k });
  }
  /* It is over between those two, whoever else has heard of it. */
  function settle(p, q) { G.S.cases = G.S.cases.filter(function (x) { return !(x.who === p.id && x.state === 'whispered' && (!q || x.to === q.id || !x.to)); }); }

  /* Every morning: whispering goes around, dies down, or somebody says it out loud. */
  function whispers(c) {
    var S = G.S, t = c.t;
    S.cases.forEach(function (x) {
      var p, d, age, h, q, by = null, most = 0; if (x.town !== t.id || x.state === 'judged' || x.state === 'over') return;
      p = c.by[x.who]; if (!p) { p = person(x.who); if (!p || p.town !== t.id) x.state = 'over'; return; }
      if (x.state === 'known') { judge(x, c); return; }
      d = DEED[x.k]; age = (S.tick - x.t) / DAY; q = x.to ? c.by[x.to] : null; h = G.pick(c.all);
      if (G.chance(0.5) && x.saw.length < 9 && h !== p && G.age(h) >= 10 && x.saw.indexOf(h.id) < 0) { x.saw.push(h.id); G.bond(h, p, G.rightFor(h, x.k) * 3.5); }
      if (x.saw.length > 3 && G.chance(0.12)) { G.blame(p, 6, null); tell(p, 'sensed', null, null, 'mo_guilt'); }
      /* the one it was done to, or somebody who cannot bear it, brings it before the others */
      x.saw.concat(q ? [q.id] : []).forEach(function (id) {
        var o = c.by[id], n; if (!o || !o.moral || G.age(o) < 16) return;
        n = (o.moral.fair + o.moral.duty * 0.7) / 70 + (o === q ? 0.5 : 0) - bond(o, p) * 0.008 + (o.trait.hardy - 0.5) * 0.6; if (n > most) { most = n; by = o; }
      });
      if (by && age > 0.6 && G.age(p) >= 16 && c.grown.length > 4 && (t.caseAt === undefined || G.since(t.caseAt) > 0.9) && G.often(0.017 * most * d.j / 0.3)) speakUp(x, by, c);
      else if (age > 5 && G.chance(0.22)) x.state = 'over';
    });
    S.cases = S.cases.filter(function (x) { return x.state !== 'over'; });
    if (S.cases.length > 44) S.cases = S.cases.filter(function (x, i) { return x.state !== 'judged' || i >= S.cases.length - 34; });
  }
  /* Tonight they will talk about it. Who sits there depends on how this town decides. */
  function speakUp(x, by, c) {
    var t = c.t, r = t.rule, p = person(x.who), who = judges(t, p), all = !r || r.kind === 'circle' || r.kind === 'votes', ask = {};
    x.state = 'known'; x.by = by.id; t.caseAt = G.S.tick;
    K.adults(t).forEach(function (q) { ask[q.id] = all || who.indexOf(q) >= 0 || q === p || q === by || q.id === x.to ? 1 : 0; });
    G.callMeeting(t, { kind: 'circle', how: 'sit', by: by.id, label: 'Talking about what ' + p.name + ' did', at: C.DUSK - 22, to: C.DUSK + 24, ask: ask });
    tell(by, 'brought', p, null, 'mo_fair'); G.emit('moral', { p: p, what: 'case', case: x });
  }
  /* Whoever decides in this town, except for the one it is about. */
  function judges(t, p) {
    var r = t.rule, k = r && r.kind, all = K.adults(t), l = !r || k === 'circle' || k === 'votes' ? all : K.ALONE[k] && k !== 'keepers' ? [person(r.head)] : r.seats.map(person);
    l = l.filter(function (q) { return q && q !== p && q.town === t.id && !q.at; }); return l.length ? l : all.filter(function (q) { return q !== p; }).slice(0, 7);
  }

  /* How grave each verdict is, and which way each kind of deciding leans. */
  var GRAVE = { forgiven: 0.1, amends: 0.32, work: 0.5, shunned: 0.72, 'sent away': 1 }, LEAN = { elders: -0.06, circle: -0.04, crafts: 0.02, strong: 0.15 };
  /* How grave it is to one of them. They mean to look at what was done, and look at who did it, too. */
  function thinks(j, p, q, x) {
    var m = moralOf(j) || {}, s = DEED[x.k].j + (-G.rightFor(j, x.k) - 0.42) * 0.36 + ((m.duty || 0) + (m.fair || 0) - (m.care || 0) - (m.divine || 0)) * 0.0022;
    s -= (bond(j, p) - 24) * 0.0028; if (q) s += (bond(j, q) - 24) * 0.0018; if (G.related(j, p)) s -= 0.18;
    if (j.side && p.side) s += j.side === p.side ? -0.08 : G.opposedSides(j.side, p.side) ? 0.1 : 0; return s;
  }
  /* The morning after: what they came to. */
  function judge(x, c) {
    var S = G.S, t = c.t, r = t.rule, how = r ? r.kind : 'none', p = c.by[x.who], q = person(x.to), h = r ? person(r.head) : null, who = judges(t, p), away = null, s, v, gap, o, before;
    before = 0.16 * S.cases.filter(function (y) { return y !== x && y.who === p.id && y.state === 'judged' && y.verdict !== 'forgiven'; }).length; x.state = 'judged';
    if (h === p && K.ALONE[how] && G.chance(0.55)) { x.state = 'over'; r.trust = Math.max(0, r.trust - 4); if (person(x.by)) tell(person(x.by), 'untouchable', p, null, 'mo_fair'); return; }       // it is not easy to judge the one who does the judging
    s = who.reduce(function (n, j) { return n + thinks(j, p, q, x) + G.range(-0.12, 0.12); }, 0) / Math.max(1, who.length) + before + (LEAN[how] || 0) + G.range(-0.17, 0.2);                       // an evening has a mood of its own
    if (p.guilt > 40) s -= 0.05; if (x.friend) s -= 0.07;                                                                                // they can see that it weighs on them, or somebody has spoken up for them
    if (how === 'keepers') s += p.faith && p.faith.id === r.faith ? -0.1 : 0.1; if (how === 'strong' && h && bond(h, p) > 45) s -= 0.4;
    v = s < 0.17 ? 'forgiven' : s < 0.4 ? 'amends' : s < 0.56 ? 'work' : 'shunned';
    if (how === 'crafts' && (v === 'shunned' || (v === 'amends' && G.chance(0.4)))) v = 'work';                                           // they know what a pair of hands is worth
    if (how === 'circle' && v === 'work' && G.chance(0.5)) v = 'amends';                                                                 // everybody has to agree to it
    /* the hardest thing they can say, and they say it once in a lifetime: not the first time, not for something small, and not to the old */
    if (s > (before > 0 ? 0.5 : how === 'strong' ? 0.58 : 0.7) && DEED[x.k].j > 0.2 && G.age(p) < 58 && p.from !== 'garden') { away = sendOff(p, t); if (away) v = 'sent away'; }
    x.verdict = v; gap = GRAVE[v] - DEED[x.k].j - before; o = { v: away ? (away.to ? 'sent_away' : 'walk') : v, gap: gap, before: before, h: h === p ? null : h, q: q, who: who };
    sentence(x, p, o); echo(x, p, t, o); report(x, p, t, how, o); G.emit('moral', { p: p, what: 'verdict', case: x });
  }
  /* What it means for the one it is about, and for the one it was done to. */
  function sentence(x, p, o) {
    var was = p.guilt || 0, v = x.verdict, h = o.h, q = o.q; p.shaken = G.S.tick;
    if (v === 'forgiven') { lighten(p, 0.3); nudge(p, G.chance(0.5) ? 'divine' : 'care', 6); if (h) G.bond(p, h, 5); } else if (was < 14) G.blame(p, 8, null);
    if (v === 'amends') { p.owe = 1; p.rue = { k: x.k, to: x.to, t: x.t }; if (x.x) p.rue.x = x.x; } if (v === 'work') p.toil = G.int(2, 4); if (v === 'shunned') p.shunned = G.S.tick + DAY * G.int(3, 5);
    tell(p, 'v_' + o.v, null, null, 'mo_guilt');
    if (o.gap > 0.24) { nudge(p, G.chance(0.5) ? 'own' : 'fair', 9); G.sway(p, 'free', 5); if (G.grudge && h) G.grudge(p, h, 16, 'rule', { k: x.k }); tell(p, 'unfair', null, h ? { h: h.name } : null, 'mo_guilt'); } else nudge(p, 'duty', 4);
    if (o.gap < -0.2 && q) { if (G.grudge) G.grudge(q, p, 14, 'rule', { k: x.k }); nudge(q, 'own', 4); tell(q, 'lenient', p, null, 'mo_fair'); }
  }
  /* Everybody else remembers whether they would have decided it that way. */
  function echo(x, p, t, o) {
    K.adults(t).forEach(function (j) {
      var d; if (j === p || !j.moral) return; d = GRAVE[x.verdict] - thinks(j, p, o.q, x) - o.before;
      if (Math.abs(d) < 0.27) { if (o.h && o.h !== j) G.bond(j, o.h, 0.6); return; }
      if (o.h && o.h !== j) G.bond(j, o.h, -1.6); if (t.rule) t.rule.trust = round(Math.max(0, t.rule.trust - 0.22), 10); G.sway(j, 'free', d > 0 ? 2.2 : -2.2); nudge(j, 'fair', 1.6);
    });
  }
  /* And so it goes into the chronicle: what it was, how they decided, what came of it, and what some thought of that. */
  function report(x, p, t, how, o) {
    var q = x.to ? G.person(x.to) : null, by = person(x.by), r = t.rule, w = { town: placeName(t) }, thing = x.x === undefined ? undefined : x.k === 'keptit' ? LOST[x.x] : G.item(x.x) ? many(x.x) : x.x, f, text;
    f = bestOf(K.adults(t), function (j) { return j !== p && j !== q && j !== by && j !== o.h && o.who.indexOf(j) < 0 && j.moral ? j.moral.fair + G.rnd() * 10 - 30 : 0; });
    if (by) w.b = by.name; if (o.h) w.h = o.h.name; if (r && r.house) w.house = r.house.name; if (f) w.f = f.name; w = slots(p, q, w);
    w.had = low(words('had_' + x.k, thing === undefined ? w : Object.assign({}, w, { x: thing })));
    text = [words('case_open', w)]; if (o.before > 0 && (x.verdict === 'sent away' || G.chance(0.6))) text.push(words('case_again', w));
    text.push(words('case_' + how, w) || words('case_none', w), words('end_' + o.v, w)); if (o.gap > 0.24) text.push(words('case_harsh', w)); else if (o.gap < -0.2) text.push(words('case_mild', w));
    log(text.filter(Boolean).join(' '), [p.id].concat(q ? [q.id] : []), x.verdict === 'sent away');
  }

  /* ---- sent away: to a town where people do not know about it, or, if there is none, out on a long walk ---- */
  function onPlanet(t, x, y) { var P = G.P; return { x: P.wrap((t.cx || 0) * P.CW + x), y: (t.cy || 0) * P.CH + y }; }
  function sendOff(p, t) {
    var S = G.S, m = p.mate ? person(p.mate) : null, crew = [p], to = null, road = null, tr, at; if (!free(p) || !G.P) return null;
    /* whoever cannot be without them goes along, and small children go with whoever they have left */
    if (m && m.town === t.id && free(m) && bond(p, m) > 50 && !(t.rule && t.rule.head === m.id)) crew.push(m);
    p.kids.map(person).forEach(function (k) { var o; if (!k || G.age(k) >= 14 || k.town !== t.id || k.at) return; o = person(k.mom === p.id ? k.dad : k.mom); if (!o || crew.indexOf(o) >= 0 || o.town !== t.id) crew.push(k); });
    function like(o) { var l = K.adults(o); return !l.length ? -1 : l.filter(function (q) { return q.outlook && q.outlook === p.outlook; }).length / l.length + (G.tie ? G.tie(t, o).warmth / 200 : 0); }
    S.towns.filter(function (o) { return o !== t && !(G.tie && (G.tie(t, o).closed || G.tie(t, o).war)); }).sort(function (a, b) { return like(b) - like(a); }).slice(0, 3).some(function (o) { road = G.roadTo(t, o); if (road) to = o; return !!road; });
    if (!road) { crew = [p]; road = longWalk(t); if (!road) return null; }
    at = onPlanet(t, road.exit.x + 0.5, road.exit.y + 0.5);
    tr = { id: G.id(), k: road.k, why: to ? 'away' : 'explore', home: t.id, to: to ? to.id : null, crew: crew.map(function (q) { return q.id; }), st: 'gather', exit: road.exit, legs: road.legs, leg: 0, i: 0, x: at.x, y: at.y, ship: road.ship || null, cargo: {}, since: S.tick, until: 0, title: G.list(crew.slice(0, 2).map(function (q) { return q.name; })) + (to ? ', looking for a new home' : ' alone, on a long walk'), goal: null, sea: false, face: 1, news: [], len: Math.round(road.len), word: { k: 'away', until: S.tick + DAY * 4 } };
    S.trips.push(tr); crew.forEach(function (q) { q.leaving = tr.id; q.heed = null; }); return tr;
  }
  /* Out past the last hill in some direction, and in a few days back again. */
  function longWalk(t) {
    var P = G.P, c = onPlanet(t, t.camp.x, t.camp.y), i, a, x, y, e, from, w;
    for (i = 0; i < 10; i++) {
      a = G.rnd() * 6.2832; x = c.x + Math.cos(a) * 110; y = c.y + Math.sin(a) * 90; if (P.sea(x, y) || y < P.TOP + 200 || y > P.TOP + P.H - 200) continue;
      e = inTown(t, function () { return G.exitTo(P.dx(c.x, x), y - c.y); }); if (!e) continue; from = onPlanet(t, e.x + 0.5, e.y + 0.5);
      w = G.wayOver(from.x, from.y, x, y, false); if (w) return { exit: { x: e.x, y: e.y, w: 1, h: 1 }, legs: [w], len: w.len, k: 'walk' };
    }
    return null;
  }
  /* They have come to the other town, and stay. */
  function arrivals() {
    var S = G.S; (S.trips || []).slice().forEach(function (tr) {
      var b, o; if (!tr.word || tr.word.k !== 'away' || tr.st !== 'stay') return; if (tr.why === 'explore') { tr.until = Math.max(tr.until, tr.word.until); return; }
      b = tr.ship && G.byId(S.builds, tr.ship); if (b) b.state = 0; o = G.town(tr.to); S.trips.splice(S.trips.indexOf(tr), 1); G.homesChanged = true; G.folkChanged();
      tr.crew.map(person).forEach(function (q, i) { if (!q) return; q.guest = null; q.shy = null; q.rue = null; lighten(q, 0.5); if (!i) { nudge(q, G.pick(['care', 'own', 'divine', 'duty']), 10); inTown(o, function () { tell(q, 'newtown', null, { town: placeName(o) }, 'mo_care'); }); } });
    });
  }

  /* ================================================================ powers nobody talks about */
  var OMEN = { winter: 'a hard winter is coming', mild: 'the winter will hardly be one', child: 'somebody small is on the way', stranger: 'somebody is coming who has never been here', rain: 'the weather is about to turn' };
  G.omenOf = function (t) { return t && t.omen ? OMEN[t.omen.k] : null; };
  /* Three bones, a cloud, the water: now and then they say something. */
  function read(p, t) {
    var S = G.S, d = G.date(), k; if (t.omen || !G.chance(d.season === 2 ? 0.75 : 0.4)) return false; k = d.season === 2 && G.chance(0.85) ? (G.chance(0.68) ? 'winter' : 'mild') : S.sky.kind === 'clear' && G.chance(0.4) ? 'rain' : G.chance(0.5) ? 'child' : 'stranger';
    t.omen = { k: k, by: p.id, t: S.tick, end: k === 'rain' ? S.tick + DAY * 1.2 : 0, till: k === 'rain' ? 0 : Math.round(G.inYears(k === 'winter' || k === 'mild' ? 0.7 : 1)) }; tell(p, 'omen', null, { o: OMEN[k] }, 'mo_hidden'); return true;
  }
  /* And sometimes it comes that way. */
  function omenEnds(t, right) {
    var o = t.omen, p = o && person(o.by); t.omen = null; if (!p) return; p.seer = right ? Math.min(9, (p.seer || 0) + 1) : Math.max(0, (p.seer || 0) - 0.5);
    inTown(t, function () {
      tell(p, right ? 'right' : 'wrong', null, null, 'mo_hidden'); if (!right) return; nudge(p, 'hidden', 4 * Math.max(0.2, G.share()));
      G.folk().forEach(function (q) { if (q !== p && q.moral && q.moral.hidden > 34 && G.chance(0.4)) { nudge(q, 'hidden', 1.6 * Math.max(0.2, G.share())); G.bond(p, q, 2.5); } });
      if ((o.k === 'winter' || p.seer >= 3) && spare(2.5) && G.chance(0.6)) log(words('log_' + (o.k === 'winter' ? 'winter' : 'seer'), slots(p, null, { town: placeName(t) })), [p.id]);
    });
  }
  function weatherwise(t, c) {
    var o = t.omen, w, v, hard; if (o && ((o.end && G.S.tick > o.end) || (o.till && G.cal() > o.till))) omenEnds(t, false);
    if (c.season === 3) { w = t.chill || (t.chill = { n: 0, s: 0 }); v = G.comfort(); w.n++; w.s = round(w.s + v.warm * 0.6 + v.food * 0.4, 10); return; }
    w = t.chill; if (!w || !w.n) return; v = w.s / w.n; hard = w.avg !== undefined && v < w.avg - 0.6; o = t.omen;
    if (o && (o.k === 'winter' || o.k === 'mild')) omenEnds(t, o.k === 'winter' ? hard : w.avg !== undefined && v > w.avg + 0.6); w.avg = round(w.avg === undefined ? v : w.avg + (v - w.avg) * 0.3, 100); w.n = 0; w.s = 0;
  }
  function cameTrue(t, k) { if (t && t.omen && t.omen.k === k) omenEnds(t, true); }
  /* Those who lean to the hidden meet a little later than others, in a place where nobody walks by, and do not talk about it. js/47-faith.js asks for every gathering. */
  G.hushed = function (f, r, t) { var s; if (G.faithLeans(f) !== 'hidden') return; r.hushed = true; r.from += 24; r.until += 26; s = G.idolSpot && G.idolSpot(f, t) ? null : quiet(t); if (s) { r.x = s.x + 0.5; r.y = s.y + 0.5; } };
  if (G.faithTalk) { var openly = G.faithTalk; G.faithTalk = function (p, q) { var f = faithOf(p); return f && G.faithLeans(f) === 'hidden' && !(q.faith && q.faith.id === f.id) && bond(p, q) < 40 ? null : openly(p, q); }; }

  /* ================================================================ two people talking about it. js/45-talk.js asks. */
  G.moralTalk = function (p, q) {
    var a = G.age(p), b = G.age(q), m, bo = bond(p, q), f = Math.max(0.05, G.share()), h, x, t = G.townOf(p), o = p.outlook; if (a < 14 || b < 6 || !p.moral) return null; m = p.moral;
    /* something is weighing on them, and this is a friend */
    if (p.guilt > 21 && b >= 14 && p.shy !== q.id && (bo > 34 || p.mate === q.id) && !(p.rue && p.rue.to === q.id) && G.chance(0.1)) return { topic: 'guilt', w: 17, slots: {}, after: function () {
      lighten(p, 0.42); G.bond(p, q, 4); tell(p, 'confessed', q, null, 'mo_guilt'); nudge(q, 'care', 2 * f); if (q.moral && !q.tell && p.id !== q.mate && G.chance(0.1)) q.tell = { to: p.id, until: G.S.tick + DAY * 3 };
    } };
    /* a story that would make a good story */
    if (p.tell && p.tell.to !== q.id && b >= 14 && (x = person(p.tell.to)) && !G.related(q, x) && q.mate !== x.id) {
      if (p.tell.yes === undefined) p.tell.yes = gives(p, 'told', 0.3, null) > 0; if (p.tell.yes) return { topic: 'gossip', w: 13, slots: { name: x.name }, after: function () { p.tell = null; G.bond(q, x, -4); var g = G.deed(p, 'told', x); tell(p, g < -0.07 ? 'told_bad' : 'told_fine', x, null, g < -0.07 ? 'mo_guilt' : 'mo_own'); if (G.grudge && G.chance(0.2)) G.grudge(x, p, 12, 'words', { k: 'told' }); } };
      p.tell = null; G.deed(p, 'held', x); tell(p, 'held', x, null, 'mo_care');
    }
    if (t.omen && t.omen.by === p.id && b >= 8 && (t.omen.told || 0) < 9 && G.chance(0.6)) return { topic: 'omen', w: 11, slots: { omen: OMEN[t.omen.k] }, after: function () { if (t.omen) t.omen.told = (t.omen.told || 0) + 1; if (q.moral && q.moral.hidden > 26) { nudge(q, 'hidden', 1.2 * f); if (t.omen && t.omen.k === 'winter') { G.bother(q, 'store', 7); G.bother(q, 'warmth', 5); } } } };
    if (o !== 'hidden' && q.outlook !== 'hidden' && b >= 14 && G.chance(0.05 + p.trait.curious * 0.06)) {
      h = bestOf(G.folk(), function (n) { return n !== p && n !== q && n.outlook === 'hidden' && (n.deeds || []).some(function (d) { return d.k === 'signs' || d.k === 'charm'; }) ? 1 + G.rnd() : 0; });
      if (h) return { topic: 'whisper', w: 7, slots: { name: h.name }, after: function () { [p, q].forEach(function (n) { if (!n.moral) return; if (n.trait.careful > 0.55 && n.moral.hidden < 36) { G.bond(n, h, -1.4); if (G.chance(0.3)) tell(n, 'eerie', h, null, 'mo_hidden'); } else if (n.trait.curious > 0.5) nudge(n, 'hidden', 1.5 * f); }); } };
    }
    if (!o || !G.chance(b < 16 ? 0.3 : 0.17)) return null;                      // what they hold to be right, told to a friend, or by the old to the young
    return { topic: 'right_' + o, w: 4.5 + (m[o] - 40) / 16 + (a > 54 ? 2 : 0) + (b < 18 ? 2 : 0), slots: {}, after: function () {
      var n = (2.6 + bo * 0.02) * (a > 54 ? 1.5 : 1) * (b < 26 ? 1.7 : 1) * f; if (!q.moral) return; if (q.outlook && q.outlook !== o && b > 25) { if ((o === 'own' && q.outlook === 'care') || (o === 'care' && q.outlook === 'own') || (o === 'hidden' && q.outlook === 'duty') || (o === 'duty' && q.outlook === 'hidden')) { G.bond(p, q, -1.2); return; } n *= 0.6; } nudge(q, o, n); G.bond(p, q, 0.8);
      if (a > 54 && b < 20 && G.chance(0.35)) tell(q, 'elder_' + o, p, null, 'mo_' + o);
    } };
  };

  /* ================================================================ once a day, when the morning's chores are done */
  function daily() {
    var S = G.S, back = G.hereTown(), fresh = S.moralSince === undefined; S.cases = S.cases || []; arrivals(); S.people.forEach(function (p) { if (p.heed && S.tick > p.heed.end && !(p.act && p.act.type === 'heed')) p.heed = null; });
    if (fresh) { S.moralSince = S.tick; if (S.tick > 3 * DAY) S.people.forEach(function (p) { if (p.fought) p.wars = p.fought.length; if (moralOf(p)) leads(p, G.age(p), true); }); }            // an old world: people there have long made up their minds
    S.towns.forEach(function (t) {
      var c; G.enterTown(t); if (!G.ownFolk().length) return; G.folk().forEach(function (p) { if (!p.moral && moralOf(p) && p.from === 'traveler') leads(p, G.age(p), true); });
      c = look(t); c.all.forEach(function (p) {
        if (!moralOf(p)) return; grow(p, c); conscience(p); if (p.sick) p.fever = 1; else if (p.fever) { p.fever = undefined; if (G.chance(0.3)) shake(p, 'ill'); } if ((p.fought || []).length > (p.wars || 0)) { p.wars = p.fought.length; if (G.chance(0.4)) shake(p, 'war'); }
        if (p.tell && S.tick > p.tell.until) p.tell = null; if (p.word && (S.tick > p.word.until || !c.by[p.word.to])) p.word = null; if (p.promise && S.tick >= p.promise.until) forgot(p); if (p.shunned && p.shunned < S.tick) p.shunned = 0;
      });
      whispers(c); weatherwise(t, c); c.all.forEach(function (p) { plan(p, c); }); endSilence(c); if (c.alone.length && G.rare(0.6)) shelter(c);
    });
    G.enterTown(back);
  }
  G.on('day', daily);
  /* The last evening of being shunned: somebody has to be the first. */
  function endSilence(c) {
    c.all.forEach(function (q) { var p; if (!(q.shunned > G.S.tick) || q.shunned - G.S.tick > DAY) return; p = bestOf(c.grown, function (o) { return o !== q && free(o) ? bond(o, q) * 0.5 + (o.moral ? o.moral.care : 0) + G.rnd() * 20 : 0; }); if (p && !(p.heed && p.heed.k === 'first')) { p.heed = { k: 'first', to: q.id, at: c.mid + 290, end: c.mid + 360, u: 96, n: 0 }; } });
  }
  /* A child that nobody has asked home yet. */
  function shelter(c) { var q = c.alone[0], p = bestOf(c.grown, function (o) { var a = G.age(o); return a > 21 && a < 66 && free(o) && o.moral ? o.moral.care + o.moral.divine * 0.3 + bond(o, q) + (o.mate ? 10 : 0) + (G.related(o, q) ? 40 : 0) - o.moral.own * 0.4 : 0; }); if (p) set(p, WILL, 'tookin', c); }
  /* The other kind of promise, to bring somebody reeds for something new (js/45-talk.js): the day is over, and there are no reeds. */
  function forgot(p) { var w = p.promise, pr = G.S.projects.filter(function (x) { return x.what === w.goal && x.first; })[0], q = pr && person(pr.by); p.promise = null; if (!q || q === p || G.age(p) < 12) return; var o = { w: 'to help find ' + many(w.item) }, g = G.deed(p, 'broke', q, { x: o.w, eyes: [q.id] }); tell(p, g < -0.07 ? 'broke_bad' : 'broke_fine', q, o, g < -0.07 ? 'mo_guilt' : 'mo_own'); }
  G.keptWord = function (p, q, item) { G.deed(p, 'kept', q, { x: 'to help find ' + many(item) }); tell(p, 'kept', q, { w: 'to help find ' + many(item) }, 'mo_duty'); };

  /* ---- what happens to people ---- */
  function kinOf(r, p) { return p.kids.indexOf(r.id) >= 0 || p.mom === r.id || p.dad === r.id || p.mate === r.id; }
  G.on('death', function (e) {
    var r = e && e.rec, h = e && e.p && e.p.hoard, t, q; if (!r || !G.S.cases) return; G.S.people.forEach(function (p) { if (p.moral && kinOf(r, p)) shake(p, 'death', r); if (p.shy === r.id) p.shy = null; if (p.foster === r.id) p.foster = undefined; });
    if (!h) return; t = G.town(r.town); q = bestOf(G.S.people, function (p) { return p.town === t.id && !p.at && G.age(p) >= 12 ? (kinOf(r, p) ? 50 : 0) + G.rnd() * 10 : 0; }); inTown(t, function () { G.addStock(h.x, h.n); if (q) tell(q, 'inherited', { name: r.name }, { x: many(h.x) }, 'mo_own'); });
  });
  G.on('birth', function (e) { if (!e || !e.p || !G.S.cases) return; [e.mom, e.dad].forEach(function (q) { q = q && person(q.id); if (q && q.moral && q.kids.length === 1) shake(q, 'birth', e.p); }); cameTrue(G.townOf(e.p), 'child'); });
  G.on('arrive', function (e) { if (e && e.p && G.S.cases) cameTrue(G.townOf(e.p), 'stranger'); });
  G.on('sky', function (s) { var id = s && s.town && (s.town.id || s.town); if (G.S && G.S.cases && s && /^(rain|snow|storm|blizzard)$/.test(s.kind)) G.S.towns.forEach(function (t) { if (!id || id === t.id) cameTrue(t, 'rain'); }); });
  /* Parts that may or may not be there: a comet is a sign for whoever reads signs (js/39-sky.js), the earth has moved (js/22-disasters.js).
     Whoever has hit somebody (js/49-feuds.js) comes by themselves, with G.deed(p, 'hit', who). */
  G.on('heaven', function (e) { if (e && e.what === 'begins' && G.S.cases) G.S.towns.forEach(function (t) { t.portent = G.S.tick; }); });
  G.on('woe', function (e) { var w = e && e.woe; if (!w || e.what !== 'strikes' || !w.town || !G.S.cases) return; G.S.people.forEach(function (p) { if (p.town === w.town && !p.at && G.chance(0.07 + 0.03 * (w.force || 1))) shake(p, 'woe'); }); });
  G.on('faith', function (e) { if (e && e.faith) G.faithLeans(e.faith); });
  G.on('loaded', function () { var S = G.S; if (!S) return; if (!Array.isArray(S.cases)) S.cases = []; (S.faiths || []).forEach(G.faithLeans); });

  /* ================================================================ for the card of a person */
  G.moralsOf = function (p) {
    var a = p.died === undefined ? G.age(p) : 0, m, r, o, s, g = Math.round(p.guilt || 0), w; if (a < 5) return null; m = moralOf(p); if (!m) return null; r = ranked(m); o = p.outlook || null; s = r.filter(function (q) { return q.k !== o; })[0];
    w = p.shunned > G.S.tick ? 'Nobody talks to {him} at the moment' : p.toil > 0 ? 'Is working something off' : g > 50 ? 'Sleeps badly, and knows why' : g > 24 ? 'Has something on {his} mind that does not get smaller' : a < 12 ? 'Knows what is allowed, and tries the rest' : a < 16 && !o ? 'Listens to what the others say about right and wrong' : !o ? 'Has not made up {his} mind about right and wrong'
      : { care: 'Looks after the others first', whole: 'Takes only what is needed', divine: 'Is sure that somebody watches over them, and means well', hidden: 'Knows more than {he} says', duty: 'Keeps {his} word, also when nobody looks', fair: 'Counts twice, and gives away the odd one', own: 'Looks after {him}self, and expects the same of others' }[o];
    return { outlook: o, word: o ? OUTLOOK[o].word : '', text: o ? OUTLOOK[o].text : '', icon: o ? OUTLOOK[o].icon : null, second: o && s && s.n > 34 ? s.k : null, guilt: g, words: fill(w, slots(p)), deeds: (p.deeds || []).slice().reverse().map(function (d) { return deedText(p, d); }) };
  };
  /* What is on their mind right now, now and then: a sentence for the bubble on their card, or null. Only looks, never touches the world's chance. */
  G.moralThought = function (p) {
    var n = G.S.tick >> 8, l = !p.moral || G.age(p) < 12 ? null : p.shunned > G.S.tick ? 'th_shunned' : p.guilt > 24 ? 'th_guilt' : p.outlook ? 'th_' + p.outlook : null; if (!l || G.hash(p.id, n, 5) > (p.guilt > 24 || p.shunned > G.S.tick ? 0.55 : 0.24)) return null;
    return SAY[l][Math.floor(G.hash(p.id, n, 6) * SAY[l].length)];
  };
  function deedText(p, d) { var q = d.to ? G.person(d.to) : null, x = d.x === undefined ? 'something' : d.k === 'keptit' || d.k === 'gaveback' ? LOST[d.x] || 'something' : G.item(d.x) ? many(d.x) : String(d.x); return fill(DEED[d.k].did, slots(p, q || { name: 'somebody' }, { x: x })); }

  /* ================================================================ the words
     Everything here is about one person and goes to the thoughts log, unless it begins with log_, town_, case_ or end_: that is for the chronicle. {q} the other one, {x} the thing, {w} what was promised,
     {r} somebody third, {d} somebody who is gone, {m} a parent, {h} whoever decides, {o} the sign. "[pot] ..." is only said where they know pots, "[!pen] ..." only where there are none, "[many] ..." only where there are more than a handful of them. */
  function lines(s) { return s.replace(/'/g, '\u2019').split('|'); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }).replace(/(^|[.!?]\u201d? )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function slots(p, q, x) { var f = p.sex === 'f', o = { p: p.name, he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him' }, k; if (q) o.q = q.name; for (k in x) o[k] = x[k]; return o; }
  /* One of several ways to say it: one that fits, with every name in it known, and not the same as last time. */
  function words(key, o) {
    var S = G.S, said = S.said = S.said || {}, all = SAY[key], fit, i; if (!all) return '';
    fit = all.filter(function (s) { var m = /^\[(!?)(\w+)\] /.exec(s); return (!m || (m[2] === 'many' ? G.ownFolk().length > 5 : known(m[2])) === !m[1]) && (s.match(/\{(\w+)\}/g) || []).every(function (k) { return o[k.slice(1, -1)] !== undefined; }); }); if (!fit.length) return '';
    i = Math.floor(G.rnd() * fit.length); if (fit.length > 1 && all.indexOf(fit[i]) === said['mo_' + key]) i = (i + 1) % fit.length; said['mo_' + key] = all.indexOf(fit[i]); return fill(fit[i].replace(/^\[!?\w+\] /, ''), o);
  }
  function tell(p, key, q, x, icon) { var s = words(key, slots(p, q, x)); if (s) G.note(p, 'feeling', icon || 'mo_duty', s, '', null); return s; }

  var SAY = {}; function say(o) { for (var k in o) SAY[k] = lines(o[k]); }
  G._morals = { say: SAY, deeds: DEED, will: WILL, tempt: TEMPT, more: MORE, small: SMALL, nature: nature, moralOf: moralOf, gives: gives, daily: daily, judge: judge, sendOff: sendOff, look: look, words: words };     // for tests

  /* ---- growing up, and changing one's mind ---- */
  say({
    found_care: "Has noticed that a meal tastes better when somebody else gets the bigger half.|Cannot eat while somebody is looking hungry. Has stopped trying.|Thinks that one looks after the others first. The rest comes by itself, or it does not.|Gave something away today without noticing, and noticed that.",
    found_whole: "Cut a reed today, and felt that something had been cut. Thinks that it all hangs together.|Thinks that the river, the goat and the neighbor are one thing with different faces.|Has stopped saying my tree. Says the tree.|Pulled at one root and saw the whole meadow move.",
    found_divine: "Is quite sure that somebody is watching over them, and means well.|Something good is looking after all this. It would explain a few things.|Thinks that nobody falls farther than a hand that is already there.|Asked for help into the dark, and does not feel that it went nowhere.",
    found_hidden: "Too many small things have happened in a row. There is more going on than people admit.|Knows that it means something when the wind stops like that. Does not say so at supper.|Some things one only sees from the side. Has begun to look from the side.|Has found out what the old ones mean when they stop in the middle of a sentence.",
    found_duty: "Thinks that a word is a word, also when it rains.|If everybody did what they had said, most of the trouble would be over. Is beginning with {him}self.|Would rather be late for supper than for a promise.|Has decided to say yes less often, and to mean it.",
    found_fair: "Cannot stand it when one gets more than the other. Not even when {he} is the one.|Has begun to count the pieces before anybody takes one.|To each their share. It is not complicated. People only say so.|Asked why some always carry and some always sit. Is still waiting for an answer.",
    found_own: "Has understood that nobody will come and do it for {him}.|Thinks that things would go quite well if everybody looked after their own roof.|Does not ask for anything, and would like to be asked for nothing.|Learned today who is there in the end: whoever was there in the beginning. It was {him}self.",
    lost_care: "Is tired of running after everybody.|Has carried for all of them, and nobody has ever carried {him}.|Said no today, and nothing fell down.", lost_whole: "The woods are only woods. Has said so out loud, for the first time.|Asked the river for years, and it was always only a river.|Has stopped asking the trees.",
    lost_divine: "Does not believe anymore that anybody is watching.|Has looked up for a long time, and nobody has looked down.|Said thank you as always, and noticed that nobody was there.", lost_hidden: "Has given the bones away. They were only bones.|Slept through a night with a ring around the moon, and nothing happened at all.|Has found out how the thing with the feather works. It was the wind.",
    lost_duty: "Broke a rule last year, and the sky did not fall.|Has kept every word for years, and has met very few others who did.|Was on time today, and was the only one, as always.", lost_fair: "Has stopped counting the pieces.|Has divided everything evenly for years, and it never came out even.|Found out that the scales had been crooked the whole time.", lost_own: "Has a full store, and nobody to show it to.|Needed help today. It came, and it did not hurt.|Has looked after {him}self for so long that there is hardly anybody else left.",
    town_care: "Whoever is in trouble in {town} goes to {p} first. Nobody has ever decided that.|In {town} there is always one more plate at the table of {p}, and it is never the same person who eats from it.|{p} has given away three blankets this year. People in {town} have begun to give them back.",
    town_whole: "{p} asks a tree before cutting it. In {town} some have begun to wait for the answer as well.|There is a corner of {town} where nobody mows and nobody builds, because {p} once asked them not to. It is full of things that hum.|People in {town} smile about {p}, who greets the river. A few of them greet it, too, when nobody is around.",
    town_divine: "When {p} says that it will be all right, people in {town} sleep better. Sometimes it even is.|People in {town} bring their worries to {p}, who does not solve a single one, and looks up. They go home lighter.|{p} says thank you before supper. In {town} the others have begun to put down their spoons until it is over.",
    town_hidden: "Some nights there is a light outside {town}, and it is {p}. Nobody talks about it, and everybody knows.|Nobody in {town} believes in the little bags that {p} makes. They are all gone by the evening.|In {town} they do not say the name of {p} after dark. By day they ask {p} about the weather.",
    town_duty: "In {town} they say: as sure as {p}. It means that it will be done.|{p} once said to be there at first light, and was. {town} still talks about it.|When something must not go wrong in {town}, somebody goes and gets {p}.",
    town_fair: "When something has to be divided in {town}, somebody goes and gets {p}.|{p} has sent back half a basket because it was half a basket too much. {town} has not quite recovered from it.|In {town} nobody takes the biggest piece anymore while {p} is looking.",
    town_own: "{p} has the best roof in {town}, and has never asked anybody for a nail.|{p} does not borrow and does not lend. In {town} they call that cold in summer, and clever in winter.|Everybody in {town} knows that {p} has a full cellar. Nobody knows since when."
  });
  /* Something big: [which way it pushes, how hard, the words]. */
  var SHAKE = {
    death: [['divine', 17, 'sh_held'], ['divine', -22, 'sh_silent'], ['hidden', 15, 'sh_cup'], ['care', 14, 'sh_soup'], ['own', 13, 'sh_alone'], ['whole', 14, 'sh_grass'], ['duty', 11, 'sh_word'], ['fair', 11, 'sh_unfair']],
    birth: [['care', 12, 'sh_small'], ['divine', 13, 'sh_gift'], ['whole', 11, 'sh_old'], ['duty', 11, 'sh_door'], ['own', 9, 'sh_mine'], ['hidden', 9, 'sh_looked']],
    ill: [['divine', 14, 'sh_spared'], ['care', 13, 'sh_nursed'], ['hidden', 12, 'sh_dreamt'], ['own', 11, 'sh_through'], ['whole', 11, 'sh_breath']],
    woe: [['divine', 15, 'sh_stayed'], ['divine', -17, 'sh_deaf'], ['care', 13, 'sh_dug'], ['whole', 12, 'sh_ground'], ['hidden', 12, 'sh_birds'], ['duty', 11, 'sh_rope'], ['own', 12, 'sh_first'], ['fair', 11, 'sh_same']],
    war: [['care', 12, 'sh_other'], ['divine', -16, 'sh_where'], ['duty', 11, 'sh_stood'], ['own', 12, 'sh_ran'], ['hidden', 10, 'sh_bag'], ['fair', 12, 'sh_whose']]
  };
  say({
    sh_held: "Somebody is holding {q} now. Is quite sure of it.|Talks to {q} in the evening, and does not feel that nobody is listening.", sh_silent: "Asked why it had to be {q}, out loud, and nobody answered. Has stopped asking.|If somebody is watching over them, where were they when it was {q}?", sh_cup: "A bird sat on the roof the night before {q} died. Thinks about the bird a lot.|{q} had known it. {q} had cleaned up the day before. Does not get over that.",
    sh_soup: "People brought food for a week after {q} died. Still knows which door every bowl came from.|Did not have to carry it alone when {q} died. Will not forget who was there.", sh_alone: "Nobody could help {q}. In the end everybody has to see for themselves.|Has learned to do everything that {q} used to do. Does not want to need anybody like that again.", sh_grass: "{q} is in the ground, the ground is in the grass, and the grass was green this morning. It helps a little.|Went to where {q} is. Something is growing there that {q} would have liked.",
    sh_word: "Had promised {q} something, a long time ago. Is doing it now.|{q} always finished what was begun. Somebody has to.", sh_unfair: "It was not {q}'s turn. There ought to be an order to these things.|Others are allowed to grow old. Counts the years that {q} did not get.",
    sh_small: "{q} weighs nothing, and has moved everything else to the side.|Gets up for {q} five times a night, and has not yet thought of it as work.", sh_gift: "Looked at {q} and said thank you, without knowing to whom.|Nobody could have made up those fingernails. Somebody must have.", sh_old: "{q} has the ears of somebody who died long before {he} was born. It all goes on.|Has understood that {he} is somewhere in the middle of it, not at the end.", sh_door: "Has begun to close the gate, and to check it twice, since {q} was born.|From now on somebody believes every word {he} says. Is being careful with them.",
    sh_mine: "Let the others see how they manage. This one is {his}.|Has begun to put things aside for {q}.", sh_looked: "{q} looked past {him} at something in the corner, and smiled at it. There is nothing in the corner.|{q} was born with one hand closed. Would like to know what was in it.",
    sh_spared: "Was ill and is not anymore. Somebody must have had a reason.|Had already said goodbye, quietly. Somebody said: not yet.", sh_nursed: "Was carried, washed and fed for days. Looks at the others differently now.|Knows now who sits there at night when one opens one's eyes.", sh_dreamt: "Saw something in the fever, and it had known {his} name.|Was somewhere else for three nights. Does not talk about it, and leaves a light on.", sh_through: "Has got through it alone. Then the rest can be done alone, too.|Lay there and thought: if {he} does not get up, nobody will do it for {him}.", sh_breath: "Lay there and listened to the breathing. It was not only {his} own.|Is very glad about ordinary air.",
    sh_other: "Stood in front of somebody who was just as afraid. Has been thinking about that one ever since.|There were people on the other side. Had not been told that so clearly.", sh_where: "Nobody was watching over them out there.|Had asked to be watched over. So had the others, over there.", sh_stood: "Was afraid, and stayed. Knows now that one can do that.|Had said that {he} would stand there, and stood there.", sh_ran: "When it got loud, everybody was alone.|Has seen how quickly the others can run.", sh_bag: "Had a little bag around {his} neck. Has not taken it off since.|Turned around without knowing why, and that was the reason for everything.", sh_whose: "Would like to know who decided that, and where they were standing.|Those who had wanted it stood at the back.",
    sh_stayed: "Everything fell, except for the one wall {he} was leaning on. Has been thinking about that wall.|The roof came down, and the bed was empty. Somebody must have seen to that.", sh_deaf: "Called for help the whole time, upward. The only thing that came was the rest of the roof.|Looked up afterward, and it was a perfectly blue sky.", sh_dug: "Somebody {he} hardly knew dug for {him} with bare hands.|Carried water all night for people whose names {he} had never asked.",
    sh_ground: "The ground did not mean it. It only turned over in its sleep.|Has understood how small the houses are.", sh_birds: "The birds had stopped the evening before. Will listen to the birds from now on.|Had put everything breakable on the floor that morning, without knowing why.", sh_rope: "Held the rope until somebody said that it was over. It had been over for a while.|Went back for the others, because it had been agreed.",
    sh_first: "Was the first one out. Nobody says anything about it, and neither does {he}.|Everybody ran. One sees then how it is.", sh_same: "It took the good roofs and the bad roofs alike. That was the only fair thing about it.|Those with thin walls lost everything, and those with thick ones lost some sleep."
  });

  /* ---- things done of one's own accord ---- */
  say({
    bring: "Brought {q} some {x}. {q} had said that it was not necessary. It was.|Noticed that {q} had not eaten, and put some {x} down there without a word.|Carried some {x} over to {q}, and stayed until there was nothing left.|Gave {q} {his} own share of the {x}, and said that {he} had already eaten.|[hut] Knocked at the door of {q} with some {x}, and said that there was too much left over.|Took some {x} to {q}, and was told to sit down and have half.",
    warm: "Saw {q} shiver, and handed over {x}. Was cold all evening, and in a good mood.|Put {x} around the shoulders of {q}, and went on talking about something else.|{q} was too proud to say that it was cold. Said that {x} was only in the way.|Lent {q} {x}. Does not expect it back before spring.|[campfire] Warmed a stone in the fire for {q}, and carried it over wrapped in leaves.",
    sat_ill: "Sat with {q} until the breathing was even again.|Told {q} everything that has happened lately. {q} slept through most of it.|Stayed with {q} through the worst of it, and talked about fish.|{q} is ill, and in a terrible mood. Stayed anyway.|Held the hand of {q} for a while. It was hot, and then it was less hot.",
    sat: "Sat down next to {q} and did not ask anything. After a while {q} told it anyway.|{q} has been very quiet lately. Went over, and was quiet there, too.|Asked {q} how it was going, and then waited for the real answer.|Listened to {q} for so long that supper went cold. It was worth a cold supper.|{q} was sitting there alone. Now there are two of them.|Did not know what to say to {q}, and stayed.",
    sat_old: "Let {q} tell the story about the river again. It had a new ending.|Took a walk with {q}, very slowly, because that is how {q} walks now.|Asked {q} what it was like here before. Had asked that before, too. {q} likes the question.|{q} says that nobody has time anymore. Took some.",
    carried: "Carried the wood in for {q}. {q} stood beside it and gave advice.|Fetched water for {q}, twice, because the first time there was a beetle in it.|[basket] Took the heavy basket out of the hands of {q}. {q} allowed it, which says a lot.|Did the lifting for {q}, and got a story in return. The story was heavier.|Has decided that {q} does not carry stones anymore. {q} has not been told yet.",
    tookin: "Has taken {q} in. Did not think about it for long, and then lay awake all night.|There is one more to look after now. {q} does not say much yet, and eats for three.|Showed {q} where to sleep. {q} asked for how long. Said: how long is there?",
    watered: "Filled a hollow stone with water, and left it at the edge of the woods. In the morning it was empty.|Carried water to where the animals pass. They watched. They always watch.|Put out water for the birds. A rabbit drank it. That was all right, too.|[pot] Put a bowl of water behind the house for whoever comes by at night. Somebody did.|Filled a hollow for the hedgehogs, sat down a little way off, and was not disappointed.",
    planted: "Took a root out of the ground, and put a seed into the same hole.|Planted something where something was missing. It will be years before anybody notices.|Gave the woods a nut back. The woods said nothing, but they never do.|Put a young plant into the ground, and told it who had stood there before.",
    still: "Sat by the water until it had forgotten that {he} was there.|Listened to the grass for a while. It is not as quiet as one thinks.|Sat so still that a bird made a mistake.|Breathed in, and the woods breathed out. Stayed a little longer.|Did nothing, slowly, until {he} could no longer say where {he} ended.",
    left: "Left the last of the {x} where they were. Somebody with four legs will come along.|Took as many {x} as fit into one hand. One hand was enough.|Stood in front of all those {x}, was not hungry, and went home again.|Counted the {x} that were left, and left them.",
    freed: "[hut] Carried a beetle out of the house on a leaf. It did not say thank you, which is fine.|[hut] Held the door open for a bee until it had made up its mind.|Got a bird out of the reeds. It left without looking back.|Turned a beetle the right way up. It had been waving for some time.|Moved a snail from one side of the path to the other. Hopes it was the right side.",
    thanks: "Stood in the first light and said thank you. Did not add to whom.|Said thank you for the day before it had really started.|Waited a moment before eating. The moment was for somebody else.|Stopped on the way, looked up, and nodded.|Counted what {he} is thankful for, ran out of fingers, and started again.",
    forgave: "Has forgiven {q}. {q} does not know that there was anything to forgive.|Decided not to be cross with {q} anymore, and felt about ten stones lighter.|Went to {q} and said that it was all right. It was not quite, but now it is.|[campfire] Was angry with {q} all day, and let it go with the smoke.",
    light: "Left flowers for {d}, and stayed until the words came.|Told {d} the news. It was mostly good news.|[campfire] Carried a small light out for {d}. The wind left it alone.|Is sure that {d} can see this. Stood up a little straighter.",
    signs: "Went out in the dark and threw three small bones. Two of them agreed.|Asked the water a question. The water was evasive.|Read the clouds in front of the moon until they said something. It was: perhaps.|Found a feather standing upright in the mud, and turned around at once.|Walked around an old tree three times, against the wind. Feels better. Cannot say why.|Listened at a hollow trunk. Somebody was listening from the other side.",
    charm: "Tied a feather, a hair and a thought together. It will do for something.|Made a small bag with something in it. Whoever asks is told that it is only herbs.|[cord] Tied seven knots into a cord. The eighth one tied itself.|Scratched a sign into a pebble, looked at it, and scratched it out again. It is stronger that way.|Boiled something that must not be stirred, and did not stir it. It was very hard.",
    asked: "Asked {q} for one of those small bags. It was for a friend.|Does not believe in any of it. Has asked {q} for a charm all the same, to be on the safe side.|Carries something from {q} under {his} clothes. Nobody has to know what it smells like.|Went to {q} after dark, and looked over {his} shoulder twice on the way.|Slept with the little bag from {q} beside {his} ear. Slept well.",
    depends: "Did not want to begin without asking {q} first. {q} said: not on an even day.|Has three little bags from {q} now, one for each worry. Is worried about losing them.|{q} was not at home today. Did not dare to do anything at all.|Went to {q} again. The last charm has been used up, whatever that means.",
    tidied: "Put every tool back where it belongs. Nobody saw it, and that does not matter.|Sharpened the {x}, although somebody else had used it last.|Counted the tools in the evening. One was missing. Found it before going to bed.|Brought back the {x}, cleaner than it had ever been.",
    early: "Was the first one up again. The day might have begun anyway, but one never knows.|[many] Fetched water for everybody, because it was {his} turn. It was also {his} turn yesterday.|[many] Did the thing of which everybody says that somebody ought to do it.|[campfire] Swept around the fire before anybody was awake. It will not sweep itself.",
    divided: "Divided the {x} into heaps, and let {q} choose first.|[many] Counted the {x}, counted the people, and stayed until it came out even.|Noticed that {q} always gets the small one. Not today.|Cut it in two and let {q} choose. Whoever cuts does not choose.",
    spoke: "[many] Asked why nobody had asked {q}. Nobody had an answer, so they asked {q}.|[many] Said in front of everybody that it is always {q} who does it. Today it was somebody else.|[many] {q} had been waiting for a turn to speak. Said that it was {q}'s turn now.|[many] Somebody made a joke about {q}, and everybody laughed. Did not laugh.",
    hid: "Hid some {x}. Not because of the others. Because of the winter.|Has a small store of {x} that nobody knows about, and sleeps well on it.|Buried some {x}, and marked the place with a stone that looks like every other stone.|Put some {x} aside, behind the thing that nobody ever moves.",
    swapped: "Helped {q} with the heavy work, for some {x}. Each of them thinks they had the better deal.|Did something for {q} today. {q} owes {him} one now, and both of them know it.|Traded an afternoon of work for some {x}. Nobody was being kind, and everybody was content.|Showed {q} how it is done. The first time is free.",
    toiled: "[hut] Mended {his} own roof until it was dark. The rain can look for somebody else.|Worked until late on something that is only {his} own. The hands hurt in a good way.|Got a lot done today. For nobody in particular, except {him}self.|Everybody looks after themselves. Did it very thoroughly today.",
    half: "Gave {q} half. It was the smaller half, but still.|Shared with {q}, because the grown-ups were looking.|Let {q} have the good stick.|Lent {q} the beetle for one whole evening.",
    ask: "Asked {m} whether it counts as lying if nobody asks.|Knows three things that are not allowed, and tells everybody about them.|Asked {m} if it was allowed. It was not. Asked somebody else.|Told {m} what {q} had done. It did not feel as good as expected.|Asked {m} why one has to share. {m} is still thinking about it."
  });

  /* ---- small choices: _bad if it feels wrong afterward, _fine if it does not, and what they did instead ---- */
  say({
    took_bad: "Took the last of the {x} from the stores in the dark. It tasted of nothing.|Ate some {x} behind the stores at night, standing up, without really tasting anything.|[many] Got up at night and went to the stores. In the morning everybody wondered about the {x}, and {he} wondered, too, out loud.|Took some {x}, and pushed the rest around until it looked like more.|[storage_jar] Closed the lid of the jar very, very quietly. The lid has been quiet since. The stomach has not.",
    took_fine: "Helped {him}self to some {x} at night. Whoever works that much may.|Took some {x} from the stores at night. What belongs to everybody belongs to {him}, too.|Had some {x} in the dark. Others would have taken more.|Took some {x} at night. It is not stealing if one is tired and it is dark.",
    stood: "Stood in front of the stores at night with an empty stomach, and went back to bed with it.|Held some {x} in one hand for a while, and put everything back.|Went to see whether the {x} would still be there. Everything was there, and still is.|Was hungry, thought of {q}, who is smaller, and lay down again.",
    keptit_bad: "Found {x} that belongs to {q}. Has not said so yet, and it gets harder every day.|Found {x}, and knows very well whose it is. Has put it away, and keeps looking at where it is.|[many] Heard {q} ask everybody about {the}, and shook {his} head with the others.|[hut] Has {the} of {q} under the bed. It takes up much more room than it should.",
    keptit_fine: "Found {x}. Whoever loses things cannot have needed them much.|Picked up {x}. It lay on the ground, and the ground does not belong to {q}.|Found {x} and kept it. {q} has not even gone looking.|Has {the} of {q}, and thinks that it likes it better here.",
    gaveback: "Found {x} that {q} had lost, and brought it back. {q} had not noticed yet.|Found {x}, and carried it to {q} with two fingers, so that nobody could think anything.|Brought {q} {the} back. {q} had already given it up, and had to sit down.|[many] Went around with {x} until somebody said: mine. It was {q}.",
    promised: "Promised {q} {w}. Said it quickly, before thinking.|Gave {q} {his} word {w}. Now it only has to be done.|Promised {q} {w}. It had sounded small.|{q} asked {him} {w}. Said yes before the question was over.",
    refused: "{q} asked {him} {w}. Said no. It is a whole sentence.|{q} wanted {him} {w}. Has things of {his} own to do.|Told {q} that {he} had no time. That was even true.|Said to {q}: ask somebody who likes doing that.",
    broke_bad: "Had promised {q} {w}. Something came up. Nothing came up.|Told {q} that it had slipped {his} mind. It had not.|Saw {q} waiting, and went the other way around.|Did not do what {he} had promised {q}. Has three good reasons, and keeps counting them.",
    broke_fine: "Did not go to {q} after all. {q} will manage. Everybody manages.|Had told {q} yes because that was quicker than no.|Let {q} wait. It was a small promise, and a long day.|Had promised {q} {w}, and did not. If it had been important, {q} would have asked twice.",
    kept: "Had promised {q} {w}, and did it. It took all morning.|Kept {his} word to {q}. Nobody had doubted it, which was the best part.|Did what {he} had promised {q}: {w}. {q} had forgotten about it.|Had given {q} {his} word. It was harder than it had sounded, and it is done.",
    told_bad: "[many] Said something about {q} today that was not even true. Everybody laughed. It has been sitting in {his} stomach since.|Told a story about {q} that was supposed to stay where it was.|Told it only to one person. For {q}, one person was enough.|Made {q} sound worse than {q} is, because it made a better story.",
    told_fine: "[many] Told the others about {q}. They would have heard it anyway, and worse.|[many] Passed on what people say about {q}. Somebody has to know things.|Talked about {q} today. Most of it was at least half true.|Told a story about {q}. It got better toward the end, and so did the evening.",
    held: "Heard something about {q} today. It ends here.|[many] Knows something about {q} that would make everybody laugh. Talked about the weather instead.|[many] Somebody asked about {q}. Said that it would probably rain.|Bit {his} tongue today, for {q}. Really bit it.",
    passed_bad: "Saw {q} sitting alone, and suddenly had to be somewhere else.|Walked past {q} and looked at the sky. There was nothing in the sky.|{q} could have used two more hands today. Had two, and kept them to {him}self.|Heard {q} call, and decided that it had been a bird.",
    passed_fine: "{q} was struggling with something heavy. That is how one gets strong.|Let {q} get on with it. Nobody helped {him} either, back then.|[many] Saw that {q} needed a hand. There are others with hands.|Saw {q} carry something heavy, and gave {q} some good advice.",
    helped: "Was on the way somewhere else, saw {q}, and never got there.|Stopped to help {q}. It took the whole afternoon, and neither of them mentioned it.|{q} had not called anybody. Went over anyway.|Turned around halfway home, because {q} had looked so tired.",
    cheated_bad: "[many] Divided the {x} for everybody. One heap was a little larger, and that one was {his} own.|Shared out the {x}, and counted {his} own share twice.|[many] Said that the {x} had all been given out. Some had not.|[basket] Filled the baskets, and pressed {his} own down a little.",
    cheated_fine: "[many] Divided the {x}. Whoever divides gets a little more. Everybody knows that, except for the others.|[many] Kept the best of the {x}. The others got the second best, and were happy with it.|Took the bigger heap of {x}. Somebody has to have it.|Shared out the {x} by size. Is rather large {him}self, seen that way.",
    even: "Divided the {x} so evenly that somebody asked whether {he} was feeling well.|Could have had the bigger heap of {x}. Turned the heaps around while nobody was looking.|Shared out the {x}, and gave what was left over to {q}.|[many] Had the {x} all to {him}self for a moment, and then called the others.",
    silent_bad: "{r} said something about {q} that was not fair. Looked into the distance, with all the others.|Could have said something for {q} today. The sentence was ready. It still is.|Knew that it had not been {q}, and waited for somebody else to say so.|Nodded while {r} talked about {q}. Nodding is also saying something.",
    silent_fine: "Stayed out of it when they talked about {q}. It was not about {him}.|Let them talk about {q}. Talk passes, like rain.|Was there when {r} blamed {q}. Has learned not to be a witness.|{r} and {q} will sort it out. It is not {his} river, and not {his} boat.",
    spokeup: "[many] Told {r} in front of everybody that it had not been {q}. It became quiet, and then it became better.|Said out loud what everybody knew: {q} has done nothing wrong.|{r} was unfair to {q}. Said so. {r} has not said anything since.|Stood up for {q} today. The knees shook, and the voice did not.",
    idle_bad: "[many] Slept behind the woodpile while the others carried the wood. Woke up ashamed, with a leaf on {his} face.|Did nothing all day, and was tired from it.|[many] Let the others do the heavy part today, and ate as much as they did.|Said that {his} back hurt. It did not. Now it does.",
    idle_fine: "Lay in the grass and watched one cloud. It did not do anything either.|Did nothing today, very slowly.|Sat in the sun. In the evening the work was still there, and so was {he}.|[many] Let the others get on with it. Somebody has to sit down first.",
    pulled: "Would have liked to lie down today. Carried one more load instead, and then one more.|Found a very good place to sleep behind the woodpile. Went back to work. It will still be there.|[many] Pulled along with the others all day, and complained only twice.|[many] Was tired, and so was everybody. They got it done together.",
    hunt_bad: "[many] Brought the meat home, and did not want to sing with the others.|It looked up, just before. Has not said much since.|Said sorry to the animal, out loud, and felt foolish, and then did not.|They will eat for two days. Is not very hungry.|Would rather dig for roots tomorrow. Roots do not run.|[many] Everybody said well done. Did not feel well done.",
    fib_bad: "[!pen] Said that it was the goat. There is no goat.|Broke it, and put it back so that it looks whole from the front.|Said no when {m} asked. The ears were red.|Blamed {q}. {q} was scolded for it, and now nothing tastes good.|Ate something that was not for {him}. Has a very sticky secret.",
    truth: "Told {m} the truth about it, very fast and all in one word.|Wanted to say that it was the wind, and then did not. There was no wind.|Broke it, stood in front of it for a while, and then went to get {m}.|Said to {m}: it was me. {m} had known that since this morning."
  });

  /* ---- laws, and what it looks like when nobody is looking ---- */
  say({
    obey: "Did it the way the law says, although nobody was looking.|Nobody would have noticed. Noticed it {him}self, and did it properly.|Asked again how the law goes, to be sure, and then did what it says.|It would have been so much quicker without that law. Took the time.",
    law_share: "Kept back a handful of food today, although the law says that children eat first.|Ate before the children did. They were playing, and would not have noticed.", obey_share: "Put the best piece on the common pile, where the law says it belongs.",
    law_trees: "Cut a tree and did not plant one. There are so many.|Said that the new tree was already planted. It was a stick.", obey_trees: "Planted a tree for the one that fell, in the rain. The law does not say anything about rain.",
    law_quiet: "Hammered after dark, very softly. It was not soft enough.|Drummed with two fingers after the stars were out. Half the town heard it.", obey_quiet: "Had a song in {his} head after dark, and left it in there.",
    law_water: "Washed a muddy pot in the well. It was only one pot.|Was in a hurry, and did not go downstream with the washing.", obey_water: "Walked all the way downstream to wash one pot.",
    law_old: "Let somebody past seventy carry the wood. It was only a little wood.|Did not see the old one with the heavy bundle, or so {he} says. It had been a very large bundle.", obey_old: "Took a bucket out of an old hand, as the law says. The old hand did not know the law.",
    law_day: "Worked behind the house on the day of rest, and coughed to cover the noise.|The tools stay on the wall today, says the law. One of them did not.", obey_day: "Itched to finish it on the day of rest. Sat on {his} hands.",
    law_guests: "Ate before the guests did. They were still admiring the view.|Hid the good bread when guests came. The law says that they eat first. It does not say what.", law_measure: "Traded away a basket that was not quite a basket.|Gave short measure, and talked about the weather while doing it.", obey_measure: "Gave full measure, and a little more, so as not to lie awake.",
    law_spring: "Went after rabbits in spring, against the law. Came home with nothing except the feeling.|Looked along an arrow at something small and brown, in spring. Missed it. That does not make it better.", obey_spring: "Met a hare in spring, with a bow over {his} shoulder. Both looked the other way.", law_school: "Let a child stay away from school, because the mushrooms were out.|Kept a child at home today, because four hands are more than two. The law counts differently.",
    law_healers: "Somebody was ill, and {he} said that there were no herbs left. There were three bundles.|Walked past the house of somebody who is ill. The law says: help first. It was late.", law_smoke: "Burned coal on washing day.|The chimney ought to be higher. Looked at it from below, and thought that it looks quite high.", law_lights: "Lit a small lamp on the night when all lamps stay dark. One is enough to be seen from everywhere.|All the others were looking up at the stars. Was looking for {his} shoes, with a lamp.",
    law_common: "Has a knife that is only {his} own. Where everything belongs to everybody, that takes some hiding.|Told the others that the good axe was lost. It is not lost.", obey_common: "Found the good axe under {his} own bed, and hung it back where everybody can reach it.",
    law_own: "Used something that somebody else had made, without asking. Put it back a little to the left.|Traded away something as {his} own work. It was not quite {his} own work.", law_tenth: "Brought home ten baskets, and said nine.|Counted the baskets for the town, and counted one of them twice.", obey_tenth: "Put the tenth basket with those of the town, and it was the good one.",
    law_watch: "Fell asleep on watch. Woke up, said that all was well, and hoped so.|Walked half of the round on watch, and imagined the other half.", law_market: "Took a cracked pot to the market, and stood in front of the crack.|Traded something at the market that {he} had already promised to somebody.", law_shut: "Let a stranger sleep in the shed, although the law says that the town is full. There was room.|Gave a stranger a bowl and a blanket, and told nobody. The law says: we are enough.", obey_shut: "Told a stranger that there was no room. There is a law about that. There was also a room.", law_open: "Told a stranger that there was no room, although the law says that there is.|Did not open when somebody knocked. The law says that the door stays open. It was closed.",
    law_belief: "Asked somebody what they believe, although the law says that it is nobody's business.|Laughed at something that somebody believes. The law does not think that it is funny.", law_holy: "Did not go to the gathering, although it is the law. Sat very still, so that it looked like sleep.|Left the gathering by the back after the first song. The law would have liked {him} to stay.", law_arms: "Went fishing on the morning when everybody practices with spears.|Held the spear the wrong way around on purpose, and was sent home.",
    law_spare: "Picked some {x}, although {are} resting, by law. Ate the evidence.|Knows that nobody touches the {x} at this time of year. Touched {it}.", obey_spare: "Stood in front of the {x} for a while. By law {are} resting. Only looked.",
    law_tame: "Went after {x} with a spear, although nobody here does that. Told nobody.|Everybody here leaves {x} in peace. Did not, today.", obey_tame: "Had a spear in one hand, and there were {x}, quite near. Said good morning.",
    law_enough: "Took one helping too many, with {his} back to the others.|The law says {n}. Says that {he} cannot count that far.", obey_enough: "Stopped at {n} helpings. The hand did not want to.", law_path: "Saw something lying on the path, and stepped over it, although there is a law about that.|Kicked a stone off {his} own doorstep, and onto the path. There is a law about paths.", obey_path: "Cleared the path, as the law says, and then went back for a second stone.",
    law_care: "Left the {x} out in the wet, and put {it} back as if nothing had happened.|Could not find the {x} this evening, and said nothing. The law says that one goes and looks for {it}.", obey_care: "Got up again at night, because the {x} {was} still outside.", law_evening: "Stayed at home on the evening when everybody goes to the fire. Said that it was the knee.|Everybody was at the fire, as the law says. Was at home, and heard them laugh.",
    law_table: "Ate alone, at the back, where nobody could see the one bowl.|Ate quickly, before anybody could sit down there. The law would like it slower.", obey_table: "Sat with a full bowl until somebody came. It got cold. The law does not say anything about cold.", law_lid: "Left it open. Noticed on the way home, and was already so close to home.|Opened it, looked in, forgot why, and left it open.", obey_lid: "Went all the way back to close a lid.",
    law_ask: "A child asked the first question of the day. Said: tomorrow.|Was asked why the sky is blue, and said: because. The law asks for an answer.", obey_ask: "Answered every question of the day, as the law says. There were a great many days in that day.", law_teach: "Somebody asked how it is made. Said that it was complicated.|Showed somebody how it is done, and left out the one thing that matters.", law_wake: "Woke everybody up, and there was no reason that the law would have liked.|Dropped something heavy next to a sleeper. It was not quite an accident.", obey_wake: "Walked past a sleeper on {his} toes, with a bell in {his} hand.",
    law_morning: "Asked somebody something, far too early. There is a law about that.|Talked to somebody before breakfast, against the law and all good sense.", law_hands: "Everybody was holding the beam. Held it mostly with {his} eyes.|Let the others build, and gave advice. The law does not mean advice.", law_gift: "Ate the first {x} of the day, which the law gives to somebody else.|Gave the first {x} of the day to a friend. The law had somebody else in mind.", obey_gift: "Carried the first {x} of the day all the way across town, as the law says, and only sniffed at {it}.", law_twice: "Built it without asking anybody to look at it first. It leans a little.|Somebody looked at it and said: crooked. Built it anyway."
  });

  /* ---- what goes through their heads, on their card ---- */
  say({
    th_care: "Has everybody eaten?|I will just look in on the others first.|It is not heavy. Give it to me.|Somebody ought to sit with them for a while. I have time.", th_whole: "The hazel breathes out, and I breathe in.|I stepped on something small today. I am sorry.|We take and we take. What do we give back?|If I sit still long enough, I am not here anymore, and everything else is.",
    th_divine: "Somebody is watching, and means well.|Thank you for this morning.|It will be all right. I cannot say how I know.|I looked up, and felt looked at.", th_hidden: "The crows are on the wrong side today.|Not out loud. Not here.|It rained in my dream, and I woke with wet feet.|Three times around, and do not look back.",
    th_duty: "I said that I would, so I will.|Is it shut? I shut it. I will look again.|Nobody checks. That is why it matters.|One thing after the other, and none of them left out.", th_fair: "Who got the small one last time?|That was not right, and somebody ought to say so. Me, I suppose.|Half is half.|Why is it always the same ones who carry?",
    th_own: "If I do not do it, nobody will do it for me.|That is mine. I know where every one of them is.|They can manage. I manage.|I do not owe anybody anything. It is a good feeling, most of the time.",
    th_guilt: "Nobody saw it. I did.|I should have said something.|If anybody asks me, I will tell them. Nobody asks.|It was only a small thing. Why is it so heavy?|Tomorrow I will put it right. I said that yesterday.", th_shunned: "They look right through me.|I did not know that it was this quiet here.|I say good morning anyway. Somebody has to begin."
  });

  /* ---- a bad conscience, and ways out of it ---- */
  say({
    guilt: "Woke before anybody else, and knew at once why.|Said good morning to {q}, and looked at {his} own feet.|Took the long way around, so as not to meet {q}.|Nobody knows. That does not help as much as one would think.|Lay awake and explained it to the dark. The dark was not convinced.|Laughed a little too loudly today.|Was asked if something was wrong, and said no, twice.|Cannot enjoy supper. It knows.|Has thought of a better version of it, in which nothing happened.|{q} was friendly today. That made it worse.|Washed {his} hands twice.|Slept badly. Counted something all night, and it did not come out even.|Did three kind things today. It still does not come out even.|Heard a twig break, and stood there like a thief.|Stood in front of {q} and talked about mushrooms.|There is a stone in {his} stomach, and it has a name.|Would like to have the day before back.|[many] Every time somebody laughs, {he} thinks that it is about that.|[many] Somebody said: you are quiet today. Said that it was the weather.|[many] Was very friendly to everybody today. Nobody had asked for it.",
    faded: "Noticed today that it has stopped hurting. Is not sure whether that is good.|Has not thought about it for a whole day. Just did.|It is over, more or less. Time does that, and does not ask.|Slept through the night, for the first time in a while.|Whistled today, and was surprised.|Remembered it today, and it was only something that had happened.",
    amend: "Told {q} everything. {q} was quiet for a while, and then moved over to make room.|Said sorry to {q}. It is a short word, and it took three days.|Brought {q} some {x}, and the truth with it. {q} took both.|[hut] Put some {x} at the door of {q}, knocked, and was around the corner before it opened.|Stood in front of {q} and forgot the whole speech. {q} understood it anyway.",
    amend_no: "Said sorry to {q}. {q} nodded, and went on working.|{q} took the {x}, and said nothing. That is what it costs, apparently.|Tried to explain it to {q}. The explanation was longer than the thing itself, and {q} left in the middle.|Went to {q}. It was too early, or too late.",
    amend_back: "Brought {q} {the} back, and said how long it had lain under {his} pillow. That was the hard part.|[hut] In the morning {the} lay in front of the door of {q}. Nobody knows how it got there. One person does.|Gave {q} {the} back. {q} looked at it, and then at {him}, and then said thank you.|Said that {he} had only just found {the}. {q} said: oh, only just. They left it at that.",
    amend_stores: "Put back twice as much as {he} had taken, by night, the same way as the first time.|Went out, picked as much as {he} could carry, and left it in the stores without saying what for.|Filled the stores a little, and {his} own stomach not at all. It is even now.|Left {his} own share in the stores, three days running, and was hungry on purpose.",
    amend_law: "Cannot undo it. Did something else for everybody instead, and did it properly.|Nobody had noticed. Made it good anyway, and nobody noticed that either.|Has decided to keep that law after all, and to begin with today.|Did twice what the law asks for. It is even now.",
    amend_work: "Worked for two today. One of them was for last week.|Got up before the others, and did their share as well.|Swept the whole square before breakfast, and then the part behind it that nobody sees.|Took the heavy end today, all day long, and did not say why.",
    pray: "Said out loud what {he} had done, to nobody that anybody could see. Walked home lighter.|Told it to the sky. The sky had known already.|Sat there until it was dark, and asked to be forgiven. It was very quiet, and it was a friendly quiet.|Asked for a little patience. Will need it.",
    bury: "Whispered it into a hole in the ground, and closed the hole.|Tied a knot for it, and threw the knot into the water.|Buried it under a stone, with three hairs. It does not grow there.|Wrote it on a leaf, and let the leaf go. The wind took it at once, as if it had been waiting.",
    confessed: "Told {q} about it. {q} had thought that it was something much worse.|Told {q} about it, and slept through the night.|{q} listened, and did not say that it was nothing. That helped.|Told {q}. Now two of them know, and it weighs half.",
    saw: "Saw what {q} did. Has been looking at {q} differently since.|Saw it, and pretended to look for something on the ground. It was {q}.|Knows something about {q} now, and would rather not.|Saw {q} do it. Is still thinking about what to do with that.", saw_took: "Saw {q} at the stores in the middle of the night. Has not told anybody. Yet.|Could not sleep, went outside, and met {q}, with a full mouth.",
    sensed: "They stopped talking when {he} came over.|Somebody knows. It is in the way people say good morning.|Heard {his} own name, and then nobody had said anything.|A child asked {him} if it was true.",
    brought: "Has said it out loud, about {q}. It could not go on like that.|Went and told them what {q} had done. It was right, and it did not feel like anything.|Did not want to whisper about {q} anymore. Tonight they will talk about it.|Said it to {q}'s face, and then to all the others.",
    untouchable: "Everybody knows it about {q}, and nobody says it. It is {q}, after all.|Told them about {q}. They looked at the ground, and somebody began to talk about the weather.",
    v_forgiven: "They had all done something of the kind, it turned out. Listened with great interest.|They forgave {him}. Would almost have preferred to be shouted at.|Was forgiven today, in front of everybody. Looked at {his} feet the whole time.|They said that it was all right. Went outside for a moment.", v_amends: "It is to be put right, by {him}, and soon. Nodded before they had finished.|Is to make it good. Had already wanted to.|They said: put it right, and that is that. Has not slept so well for a week.|Has to go there and make it good. The way has never been so long.",
    v_work: "Owes the town a few days with a bucket. Knows the way to the water quite well by now.|Does the heavy work for everybody now, until they say that it is enough.|Will be carrying a lot of water. It could have been worse. It could have been stones.|Has to work it off. That is something one can do, at least.", v_shunned: "It will be quiet around {him} for a while. Said that it was fair, and nobody answered.|Nobody is to talk to {him} for a while. Had not known how much talking there is in a day.|They will not talk to {him}. One of them forgot, and said good night.|Has to be alone with it now. That was the idea, presumably.", v_walk: "Is to go away until it has blown over. Does not know how far that is.|Has to take a very long walk. Took the good shoes, and did not look around.|Is to go and look at the world for a while. Would have liked to look at supper.", v_sent_away: "Has to leave. Has packed three times, and there was never much in it.|Is to live somewhere else. Looked at everything once more, from the outside.",
    unfair: "It was not right, what they decided. Will not forget it.|Would have understood the half of it.|Looked at {h} the whole time. {h} did not look back.|Others have done the same. They sat there, too, and said nothing.", lenient: "They let {q} go home as if nothing had happened. Something happened.|Everybody knows why {q} got off so lightly. Nobody says it.|Had thought that they would be on {his} side.",
    toil: "Carried wood for the whole town, as they had decided.|Worked off another day of it, and sang a little, so that nobody would think it hurt.|Mended something that {he} had not broken. That was the idea.|Fetched water for every single house. Every single house was very thirsty.", toil_last: "That was the last day of it. Somebody said thank you by mistake.|Has worked it off. Nobody said anything, which was the point.|It is even now. Walked home in the middle of the path.",
    shunned: "Nobody talks to {him}. Said good morning, and only the birds answered.|[pen] Has begun to talk to the goat. The goat is neutral.|Ate alone. One hears oneself chewing.|Sat by the water until it was dark. The water at least makes a sound.", first: "Sat down next to {q} and said that it looked like rain. Somebody had to be the first.|Said good morning to {q} today. It had been long enough.|Gave {q} half of {his} supper, as if nothing had happened. Enough has happened.|Asked {q} what time it was. Knew what time it was.",
    spoken: "{q} said good morning today. Had to turn around for a moment.|{q} has talked to {him} again. It was about the weather, and it was wonderful.|{q} sat down there and handed {him} something to eat. Neither of them said why.", newtown: "Has found a door in {town} that opened. Nobody asked why.|Lives in {town} now. Has told them most of it.|Is the new one in {town}. Gets up early, and helps before anybody asks.",
    nibble: "Ate some of the hidden {x}, alone, and felt clever. Then only full.|Dug up some {x}. It had been a good idea.|Chewed very quietly. The {x} made a noise like a falling tree.", opened: "Dug up what {he} had hidden, and put it in the middle, for everybody. Nobody asked about it.|Has shown the others the place with the {x}. It was a small cheer, but it was one.|Brought out the hidden {x}. Had thought that it would hurt more.",
    inherited: "Found some {x} that {q} had hidden, wrapped in leaves. Had to laugh, and then not.|{q} had a secret store of {x}. It was exactly where {he} would have put it.|Moved a stone that {q} had never let anybody move. Now everybody has some {x}."
  });

  /* ---- signs and night ---- */
  say({
    omen: "The bones fell in a way that {he} does not like. Says that {o}.|Looked into the water for a long time, and says that {o}.|Three birds, all from the wrong side. Says that {o}.|[campfire] The smoke lay flat on the ground this evening. Says that {o}.|Woke with a cold left hand. That means that {o}.",
    right: "It came as {he} had said. Said nothing about it all day, very loudly.|Was right about it. Looked more surprised than anybody.|It happened as the bones had said. Has thanked the bones.|Had known it. People are nodding at {him} in a different way.", wrong: "It did not come as {he} had said. They must have been the wrong bones.|Was wrong about it, and says that it has only been put off.|The sign was right. It was meant for somebody else.|Nobody has mentioned what {he} said would happen. That is almost worse.",
    peek: "Followed the others into the dark to see what they do there. They were humming.|Watched them from behind a tree. They only sat there. That was worse than if they had done something.|Was seen watching, and somebody moved over to make room. Ran home.|Wanted to know what goes on out there at night. Knows it now, and will not say.",
    eerie: "Does not like to meet {q} after dark. It is probably nothing.|Crossed over when {q} came the other way. One never knows.|{q} looked at {him} today as if {q} knew something.|Has hung something over the door, because of {q}. It cannot hurt.",
    log_winter: "In autumn {p} had looked at three small bones and said that a hard winter was coming. It came. In {town} they greet {p} a little more politely now.|{p} had said that it would be a hard winter, and nobody had believed it out loud. Quietly, half of {town} had carried in more wood.|The winter was as hard as {p} had read it out of the water. People in {town} have begun to ask {p} about other things as well.",
    log_seer: "{p} has been right three times now. In {town} nobody believes in such things, and everybody knows the number.|People in {town} laugh about what {p} reads in the clouds. They laugh after they have looked up.",
    log_tookin: "{q} had nobody to go home to. {p} did not make a speech. There is one more place to sleep there now.|Nobody had to decide where {q} would live. {q} was already holding on to {p}'s sleeve.|{p} put a second bowl on the table and said that it had always been meant for {q}."
  });
  /* what the old tell the young, once in a while. {q} is the old one. */
  say({
    elder_care: "{q} told how somebody once gave the last blanket away, and was warm all winter. Does not see how that works. Would like to.|{q} always takes the smallest piece, and says that it is the sweetest. Tried it. It is.", elder_whole: "{q} showed {him} a stump, and counted the rings out loud, and said hello to each of them.|{q} says that one should thank a tree. Did it when nobody was looking.", elder_divine: "{q} says that somebody is always awake. It is a good thing to know at night.|Asked {q} who had made all this. {q} looked very pleased with the question.",
    elder_hidden: "{q} told {him} what lives under the bridge. Goes home the other way now.|{q} knows a word that must not be said twice. Has said it once.", elder_duty: "{q} told how somebody once waited nine days for a friend, because they had said so. The friend came on the tenth.|{q} says that a promise is the only thing one can give and still has to keep.", elder_fair: "{q} cut the pie into seven pieces with a string and a stick. Nobody could complain, and they had wanted to.|{q} says: whoever cuts does not choose. Has been thinking of nothing else.", elder_own: "{q} says that the best helping hand is at the end of one's own arm. Looked. It is.|{q} showed {him} how to do it alone. It took longer, and it was {his} own."
  });

  /* ---- before the whole town ---- */
  say({
    had_took: "had taken {x} from the stores at night", had_keptit: "had kept {x} that belongs to {q}", had_broke: "had broken a promise to {q}|had given {q} a promise, and not kept it", had_told: "had told stories about {q} that were not true|had made {q} the joke of the town, and not one word of it was true", had_law: "had broken a law, and it was this one: {x}", had_passed: "had seen that {q} needed help, and walked on",
    had_cheated: "had divided the {x} for everybody, and taken the biggest heap|had counted out the {x}, and counted {his} own share twice", had_hid: "had a hidden store of {x}|had put {x} aside where nobody would look", had_idle: "had slept while the others worked",
    case_open: "It came out that {p} {had}.|{b} said out loud what the others had only whispered: {p} {had}.|Everybody in {town} had known it for days. {p} {had}.|{b} could not keep it any longer: {p} {had}.|Nobody had wanted to say it, and then {b} did: {p} {had}.|{p} {had}. {b} was the one who asked what they were going to do about it.",
    case_again: "It was not the first time.|There had been something of the kind before.|They had talked about {p} once already.",
    case_elders: "The elders talked it over until the fire was low.|The elders remembered things they had done themselves, and took their time.|The elders asked {p} to sit down with them, and for a long time nobody said anything.", case_circle: "They sat in the circle, and everybody said one thing.|It went around the circle twice, and got a little smaller each time.|They sat in the circle until the moon was up, and {p} sat in it, too.", case_leader: "{h} listened to both sides, and then to the wind.|{h} asked three questions, and thought about the answers overnight.|{h} took a long walk with {p}, and came back with an answer.",
    case_house: "It came before {house}.|The family that decides there talked about it behind a closed door.|{house} has decided such things for a long time, and has its own way of looking at people.", case_keepers: "Those who keep the faith let {p} sit there in silence for a while first.|Those who keep the faith asked the sky, and then {p}.|Those who keep the faith lit a light, and nobody was in a hurry.", case_crafts: "The trades put down their tools for it.|The trades settled it between two blows of a hammer.|The trades looked at it the way they look at a crack in a beam.", case_council: "The council counted hands.|The council talked for a whole evening, and half of it was about something else.|The council heard everybody, and some of them twice.|The council sat down for it, stood up again, and sat down once more.",
    case_votes: "Everybody had a pebble, and dropped it.|They voted on it, and it was close.|Two jars stood there, and everybody pretended not to look.", case_strong: "{h} did not ask {p} anything.|{h} looked at {p} for a while, and that was the hearing.|{h} had decided it before {p} had sat down.", case_none: "There was nobody to decide it, so everybody did.|They sat together and looked at {p}, and {p} looked at the ground.|Nobody there has the last word, so there were a great many of them.",
    end_forgiven: "In the end they forgave {him}, and {p} would almost have preferred something else.|In the end somebody laughed, and then it was over.|Nobody could say that they had never done such a thing. That settled it.|They looked at {p}, and then at each other, and let it be.", end_amends: "{p} is to make it good, and had wanted to all along.|{p} is to put it right, and then nobody will mention it again.|They agreed that {p} makes it good, and went home earlier than expected.|Make it good, they said to {p}, and have something to eat first.",
    end_work: "{p} will carry water for everybody for a while.|{p} is to mend what others have broken, until it is even.|{p} does the heavy work for a time, and somebody else gets a rest.|It will be a few days with a bucket for {p}, and then it is forgotten.", end_shunned: "For a while nobody will speak to {him}. It was the quietest thing they could think of.|Nobody is to talk to {p} until the moon has changed. It is harder on some of the others.|They will not speak to {p} for a time. The children keep forgetting it.|It will be quiet around {p} for a while. Somebody will have to be the first.",
    end_walk: "They told {p} to go and look at the world for a while. The world is said to be large.|{p} is to take a long walk. When {he} comes back, nobody will mention it.|{p} is to go away for a time, and to come back when it has blown over.",
    end_sent_away: "{p} is to live somewhere else. They packed food for the way, and nobody knew where to look.|{p} has to leave. There was more in the bundle than there had to be.|{p} will have to find another place. Nobody said it loudly.",
    case_harsh: "Some thought that it was too much, and said so.|It was quiet afterward, and it was not the good kind of quiet.|{f} said that this was not right, and sat down again. Nobody answered.|Two of them did not eat with the others that evening.", case_mild: "Everybody knows who {p} is friends with.|{q} did not say anything on the way home.|Others have paid more for less, and remember it.|Somebody counted on both hands what others had got for it."
  });
})();
