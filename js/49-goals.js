/* Garden of Two — what somebody lives for.

   From about twelve years of age everybody wants something from life: to see the sea, to be the best baker, to hold a grandchild, to be left in peace. It comes
   from their nature, from home, from what they saw as a child, from a friend, from a dream, or simply with the years. It weighs a little on what they do every
   day. Now and then somebody has an hour for it: practices behind the last house, walks to the water in the evening, asks to come along on a journey.
   Some get there, some change their mind, and for some it comes too late. A person has perhaps two to five of these in a life.

   What a goal is measured by is always something that really happens in the world: the sea has been stood at, the child has been born, nobody is better.

   Saved, all plain data:
     p.goal    {k: kind, to: id | null, words: 'to see the sea', since, from: 'nature' | 'home' | 'friend' | 'event' | 'dream' | 'age', why: a sentence, n: 0..1, done: tick | undefined, enough: 1, m: {} what was counted so far, x: a name for the
               sentences, s: the kind inside, and of: whose it was, if it is what a parent began} | null
     p.goals   [{k, words, since, until, how: 'reached' | 'changed' | 'too late', x, y, c, v}]   what they wanted before. Also in the record of the dead
     p.mem     {sea, away, read, ...: tick}: what they have seen and learned, whether they wanted it or not      p.hour: the last day on which they had an hour for it
     S.goals: 1 once this world has been asked what it lives for (old worlds are given a past that fits the facts)
     S.farthest {n, by, name}: how far from home anybody has ever been      town.outAt: when somebody last set out from there for a reason of their own */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY;

  /* ================================================================ small helpers */
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function town(p) { return G.townOf(p); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function known(id, t) { return G.knows && t ? !!G.knows(t, id) : !!G.S.known[id]; }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function folk(t) { return G.S.people.filter(function (q) { return q.town === t.id && !q.at; }); }
  function alive(ids) { return (ids || []).map(person).filter(Boolean); }
  function mem(p) { return p.mem || (p.mem = {}); }
  function bond(p, q) { return p.bond[q.id] || 0; }
  function close(p, q) { return p.mate === q.id || q.mom === p.id || q.dad === p.id || p.mom === q.id || p.dad === q.id; }
  function stock(id) { return G.S.stock[id] || 0; }
  var COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], TEN = { 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'a hundred' };
  function num(n) { return COUNT[n] || TEN[n] || String(n); }
  function tens(n) { return n < 11 ? num(Math.round(n)) : num(Math.min(90, Math.round(n / 10) * 10)); }
  function years(n) { n = Math.max(0, Math.round(n)); return n < 1 ? 'less than a year' : n === 1 ? 'a year' : num(n) + ' years'; }
  function an(s) { return (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s; }
  /* {he}, {his}, {him} and whatever else is in o. Every sentence begins with a capital, whoever it begins with. */
  function fill(s, p, o) {
    var f = p && p.sex === 'f', w = { he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', p: p ? p.name : '' };
    return s.replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] !== undefined && o[k] !== null ? o[k] : w[k] === undefined ? '' : w[k]; }).replace(/(^|[.!?\u201d] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  /* The same one of several every time it is asked, so that a card does not change its mind while somebody reads it. */
  function steady(list, a, b) { return list[Math.floor(G.hash(a, b || 0, 53) * list.length)]; }

  /* How much one hour for it counts. Weighed for a year of which eight days are lived, when somebody has about ten such hours in seven years. When every day is
     lived there are many more of them, and each counts for less; for small things, which are for children, it does not count for quite so little. */
  function often() { return G.steps() > 1 ? 0.9 : 0.22 + 0.14 * (1 - Math.min(1, G.share() * 3)); }          // on a long day there is an hour for it nearly every day
  function hour(small) { return Math.min(1, Math.pow(G.share(), small ? 0.5 : 1) * 0.17 / often()); }

  /* ---- places and things to do ---- */
  function act(label, steps, more) { return Object.assign({ type: 'goal', label: label, steps: steps, i: 0, n: 0 }, more || {}); }
  function go(s, near) { return ['go', s.x, s.y, s.w || 1, s.h || 1, near || 0]; }
  function end(what, x) { return x === undefined ? ['do', 'goal', what] : ['do', 'goal', what, x]; }
  function spot(x, y, r, out) {
    for (var i = 0; i < 18; i++) { var a = G.rnd() * 6.2832, d = (out || 0) + G.rnd() * r, u = Math.floor(G.wrapX(x + Math.cos(a) * d)), v = Math.floor(y + Math.sin(a) * d * 0.8); if (G.canStand(u, v) && G.seenAt(u, v)) return { x: u, y: v }; }
    return null;
  }
  function camp() { return G.S.map.camp; }
  function fire() { var l = G.built('campfire'), i; for (i = 0; i < l.length; i++) if (l[i].state === 0) return l[i]; return null; }
  function byFire() { var f = fire() || camp(); return spot(f.x, f.y, 3, 1); }
  function lonely() { var c = camp(); return spot(c.x, c.y, 6, 12); }
  function homeOf(p) { return p.home ? G.byId(G.S.builds, p.home) : null; }
  function byHome(p) { var b = homeOf(p); return b ? spot(b.x + b.w / 2, b.y + b.h, 3, 1) : byFire(); }
  function pile() { var b = G.built('stock')[0]; return b || Object.assign({ w: 1, h: 1 }, camp()); }
  function water(p) { return G.waterNear(p.x, p.y); }
  function wet(b) { var x = b.x + b.w / 2, y = b.y + b.h, q = G.waterNear(x, y); return q ? G.dist(x, y, q.x, q.y) : 99; }                          // how far it is from a house to the water
  function first(ids, t) { return ids.filter(function (id) { return G.RAW[id] || known(id, t); })[0] || null; }
  function tool(ids) { return ids.filter(function (id) { return stock(id) > 0; })[0] || null; }
  function talks(q) { return q && !q.at && q.act && !q.in && q.pose !== 'sleep' && !q.act.busy && ['sleep', 'drink', 'talk', 'think', 'explore', 'heal', 'care', 'rite', 'meet', 'fight', 'hide', 'leave'].indexOf(q.act.type) < 0; }
  function best(list, score) { var top = null, s = -1e9; list.forEach(function (q) { var v = score(q); if (v > s) { s = v; top = q; } }); return top; }
  function nearBy(p, r) { return function (q) { return q !== p && q.town === p.town && G.dist(p.x, p.y, q.x, q.y) < (r || 30); }; }
  /* Walks up to somebody. talk: with real words, whatever comes up; otherwise they only stand there together for a while. */
  function visit(p, q, label, what, talk) {
    if (!talks(q)) return null;
    return talk ? act(label, [['meet', q.id], ['do', 'greet', q.id], ['speak', q.id], ['do', 'talked', q.id], end(what, q.id)], { type: 'talk', with: q.id }) : act(label, [['meet', q.id], ['pose', 'talk', 44], end(what, q.id)], { with: q.id });
  }
  function sit(s, ticks, label, what, pose) { return s && act(label, [go(s), ['pose', pose || 'sit', ticks], end(what || 'step')]); }
  function make(s, ticks, label, what, id) { return s && act(label, [go(s), ['craft', ticks, id || null], end(what || 'step')]); }
  /* A little practice, as in js/40-mind.js. */
  function practice(p, k, n) { var s = p.skill[k] || 0; p.skill[k] = Math.min(100, s + (100 - s) * 0.012 * n * Math.max(0.05, G.share())); }
  /* Somebody whom they are close to, but who is not family and not the one they live with. */
  function friendOf(p, list) { return best((list || G.S.people).filter(function (q) { return q !== p && p.mate !== q.id && G.age(q) >= 10 && !G.related(p, q); }), function (q) { return bond(p, q); }); }
  function trap(q, a) { return a <= q[0] || a >= q[3] ? 0 : a < q[1] ? (a - q[0]) / (q[1] - q[0]) : a > q[2] ? (q[3] - a) / (q[3] - q[2]) : 1; }

  /* ================================================================ the kinds
     w how common, age [begins, fits, fits until, over], young: something for children, small: it does not take years, need: how many hours it takes, suit: what character goes with it, holds: what ideals,
     can(p, a): is it possible now? null, or {to, x, words...}. n(p, g): how far they are, 1 is there. gone(p, g): it cannot be done anymore. act(p, g, t): an hour for it. did(p, g, a, x): what comes of that hour.
     saw(p, g, a): something they did anyway, which counts. pull: more often at this kind of work. road(p, g): where they would have to go.
     Words: words: fits into "wants {words}". how: what they do for it. far: how far they are. got: the moment itself, for the thoughts log. was: the same, years later. no: they never got there. dream: what a dream about it looks like.
     say: what goes through their head. */
  var K = {};
  G._.GOALS = K;

  /* ---------------------------------------------------------------- love, family, friends */
  K.love = {
    icon: 'ui_heart', w: 2.6, age: [12, 17, 40, 70], young: 0.7, suit: { kind: 0.4, playful: 0.4 }, need: 9,
    can: function (p, a) { var was = !p.mate && G.kin(p).partner; return p.mate || (was && G.since(was.died) < 2.5) ? null : { words: a > 52 ? 'to find somebody to grow old with' : 'to find somebody' }; },
    n: function (p, g) { var q, a; if (p.mate) { q = person(p.mate); g.x = q ? q.name : g.x; return 1; } a = G.age(p) >= 18 ? sweet(p) : null; g.y = a && bond(p, a) > 20 ? a.name : null; return Math.min(0.9, 0.06 + (a ? bond(p, a) / 70 : 0)); },
    gone: function (p) { return G.age(p) > 78; },
    act: function (p) { var q = sweet(p), n; if (q && G.age(p) >= 18 && G.chance(0.3) && G.dist(p.x, p.y, q.x, q.y) < 30) return visit(p, q, 'Going to see ' + q.name, 'step', true); n = G.nearestNode('flower', p.x, p.y, {}); return n && act('Picking flowers, and not saying for whom', [['go', n.x, n.y, 1, 1, 1], ['pose', 'work', 22], ['pose', 'stand', 30], end('step')]); },
    how: ['Sits a little closer to the fire than necessary, and looks up whenever somebody comes.', 'Has begun to comb {his} hair before fetching water.', 'Learns the songs that need two voices.'],
    far: function (p, g) { return g.y ? 'There is ' + g.y + '. They have begun to laugh at the same moment.' : 'Nobody so far, but there are many evenings.'; },
    got: ['Found {x}. Or {x} did the finding. They have agreed to disagree about that.', '{x} stayed. That is the whole story, and it is enough of one.', 'Woke up next to {x} and did not want anything else for a whole morning.'],
    was: ['Found {x} at {n}, and stopped looking up when the door opened.', '{x} came along when {he} was {n}. {he} had nearly stopped looking.', 'At {n} there was {x}, and that was that.'],
    no: ['There was always room next to {him}, and in the end people liked to sit there.', 'Never did. Was asked to every feast and danced at all of them.', 'Nobody came, or nobody stayed. {he} set the table nicely all the same.'],
    dream: ['somebody holding the other end of a long blanket', 'two cups on a wall, both of them still warm'], say: ['I wonder who else is looking at the moon right now.', 'I laughed today, and then I looked around for somebody to tell.']
  };
  /* Whoever they could fall in love with and like best. */
  function sweet(p) { return best(G.S.people.filter(function (q) { return q !== p && G.couldPair(p, q); }), function (q) { return bond(p, q); }); }
  function mother(p) { var m = person(p.mate); return p.sex === 'f' ? p : m && m.sex === 'f' ? m : null; }
  function wished(p) { var m = person(p.mate); return m ? Math.round(((p.wish || 4) + (m.wish || 4)) / 2) : p.wish || 4; }

  K.child = {
    icon: 'ui_baby', w: 1.7, age: [18, 22, 38, 44], suit: { kind: 0.6 }, need: 5,
    can: function (p) { var m = person(p.mate), w = mother(p); return m && m.sex !== p.sex && !p.kids.length && w && G.age(w) < 41 ? { words: 'to have a child' } : null; },
    n: function (p, g) { var c = p.kids.length ? G.person(p.kids[p.kids.length - 1]) : null, w = mother(p); if (c) { g.x = c.name; return 1; } return w && w.preg ? 0.8 : 0.15 + (g.m.c || 0) * 0.3; },
    gone: function (p) { var w = mother(p); return (w && G.age(w) > 43.5) || (!p.mate && G.age(p) > 41); },
    act: function (p) { return make(byFire(), 46, 'Carving something small that rolls', 'step', tool(['rock_knife', 'bronze_knife'])); },
    how: ['Has carved something small that rolls, just in case.', 'Holds other people\u2019s babies a little longer than asked.'],
    far: function (p) { var w = mother(p); return w && w.preg ? 'One is on the way.' : 'Not yet. There is a small blanket that nobody mentions.'; },
    got: ['{x} is here. Everything that was important yesterday can wait.', 'Held {x} all night, although {x} was asleep.', 'Counted ten fingers and ten toes, and then began again at the first finger.'],
    was: ['{x} was born when {he} was {n}. {he} never got over it, in the best way.', 'Had {x} at {n}, and after that was always a little tired and never bored.', 'Then there was {x}, and a small thing that rolls had somebody to roll it.'],
    no: ['It never came to that. Half of the children here had a name of their own for {him}.', 'There was none, and there were always some in the house all the same.'],
    dream: ['very small shoes by the door', 'somebody calling from the next room, in a voice that was not there yet'], say: ['It is very tidy here. Too tidy.']
  };
  K.family = {
    icon: 'ui_people', w: 1.2, age: [18, 22, 34, 43], suit: { kind: 0.5, playful: 0.3 }, holds: { own: -0.3 }, need: 6,
    can: function (p) { var w = mother(p), n = Math.max(wished(p), p.kids.length + 1); return n >= 3 && p.kids.length < n && p.kids.length <= 4 && p.mate && w && G.age(w) < 36 ? { to: Math.min(5, n), words: 'to have a big family' } : null; },
    n: function (p, g) { g.c = p.kids.length; return p.kids.length / g.to; },
    gone: function (p) { var w = mother(p); return (w && G.age(w) > 43.5) || (!p.mate && G.age(p) > 40); },
    act: function () { return make(byFire(), 46, 'Carving one more spoon', 'step', tool(['rock_knife', 'bronze_knife'])); },
    how: ['Keeps every shirt that has become too small. Somebody will fit into it.', 'Has made the table longer, twice.', 'Always cooks for one more than there are.'],
    far: function (p, g) { return !p.kids.length ? 'None so far, but the names are ready.' : G.cap(num(p.kids.length)) + ' so far. There is still room on the bench.'; },
    got: ['Counted the heads at supper and needed the other hand for it.', 'It is never quiet now, and that was the idea.', 'Stepped on something wooden in the dark, and was glad about it by morning.'],
    was: ['{c} children by the age of {n}, and somebody was always looking for a shoe.', 'Had {c} of them, and called each by the names of all the others first.', 'There were {c} in the end. {he} could tell them apart by their feet on the floor.'],
    no: ['The bench was always longer than they needed. On feast days it was full.', 'It stayed a small family. {he} never said a word about it, and always cooked too much.', 'There were not as many as {he} had wanted, and more than {he} had hands for.'],
    dream: ['a row of beds with no end to it', 'somebody laughing in every room of a house at once'], say: ['One more would still fit on the bench.']
  };
  K.grown = {
    icon: 'ui_spring', w: 1.5, age: [22, 27, 46, 62], suit: { careful: 0.5, kind: 0.3 }, need: 8,
    can: function (p) { return alive(p.kids).some(function (q) { return G.age(q) < 11; }) ? { words: 'to see the children grown' } : null; },
    n: function (p, g) { var q = best(alive(p.kids), function (c) { return -G.age(c); }); if (!q) return 1; g.x = q.name; return Math.min(1, G.age(q) / 18); },
    act: function (p) { var q = best(alive(p.kids).filter(function (c) { return G.age(c) >= 4 && G.age(c) < 18 && talks(c) && nearBy(p, 34)(c); }), function () { return G.rnd(); }); return q && visit(p, q, 'Talking with ' + q.name + ' about later', 'step'); },
    how: ['Marks how tall they are on the doorpost, every spring.', 'Gives them the bigger half, and says that it is the smaller one.', 'Lies awake until the last of them is asleep.'],
    far: function (p, g) { var q = best(alive(p.kids), function (c) { return -G.age(c); }), a = q ? Math.floor(G.age(q)) : 0; return !q ? '' : a < 1 ? q.name + ' has only just arrived.' : q.name + ', the youngest, is ' + num(a) + '.'; },
    got: ['All of them are grown. It is so quiet that {he} went out to look for noise.', '{x} is as tall as the door now. Did not notice the day it happened.', 'Nobody needs {him} to tie a shoe anymore. Tied one of {x}\u2019s anyway.'],
    was: ['The last of them was grown when {he} was {n}. The marks on the doorpost are still there.', 'All of them were grown by the time {he} was {n}. {he} went on cooking for too many for years.', 'Saw every one of them grown, and gave each the same advice. None of them took it.'],
    no: ['The others promised to look after the smallest one, and they did.', 'They grew up anyway. They have {his} way of standing in a door.'],
    dream: ['a doorpost with notches all the way to the top', 'small feet running away, and large ones coming back'], say: ['They were that small only yesterday.']
  };
  K.grand = {
    icon: 'ui_baby', w: 2, age: [40, 47, 76, 92], suit: { kind: 0.5 }, need: 7,
    can: function (p) { return alive(p.kids).some(function (q) { return G.age(q) >= 14; }) && !G.kin(p).grandchildren.length ? { words: 'to hold a grandchild' } : null; },
    n: function (p, g) { var q = G.kin(p).grandchildren[0]; if (q) { g.x = q.name; return 1; } return alive(p.kids).some(function (c) { return c.preg || (person(c.mate) || {}).preg; }) ? 0.85 : alive(p.kids).some(function (c) { return c.mate; }) ? 0.5 : 0.2; },
    gone: function (p) { return !alive(p.kids).some(function (q) { return G.age(q) < 46; }); },
    act: function (p) { return make(byHome(p), 50, 'Making something very small', 'step', tool(['bone_needle'])); },
    how: ['Is making something very small and says that it is for a cat.', 'Asks the children about it by not asking, at every meal.', 'Has kept the smallest spoon.'],
    far: function (p, g) { return g.n > 0.8 ? 'One is on the way. Has told only half of the town.' : 'Not yet. The children keep changing the subject.'; },
    got: ['{x} is here. Has told everybody, including those who were there.', 'Was allowed to hold {x}, and did not give {x} back until evening.', 'Looked at {x} and saw {his} own mother looking back. Had to sit down.'],
    was: ['Held {x} at {n}, and told the story to anybody who stood still.', '{x} was born when {he} was {n}. After that {he} had pockets full of nuts and no rules.', 'Became a grandparent at {n}, and gave {x} everything that {his} own children had not been allowed to have.'],
    no: ['They came later, or not at all. The very small thing {he} made would fit any of them.', 'Never did. {he} spoiled everybody else\u2019s.'],
    dream: ['a very small hand around one finger', 'somebody with a familiar chin, learning to walk'], say: ['I am not asking. I am only saying that I have time.']
  };
  K.seegrow = {
    icon: 'ui_summer', w: 1.3, age: [48, 56, 80, 94], suit: { kind: 0.4, hardy: 0.2 }, need: 9,
    can: function (p) { var q = best(alive(G.kin(p).grandchildren.map(function (c) { return c.id; })).filter(function (c) { return G.age(c) < 10; }), function (c) { return G.age(c) + bond(p, c) * 0.05; }); return q ? { to: q.id, x: q.name, words: 'to see ' + q.name + ' grown up' } : null; },
    n: function (p, g) { var q = person(g.to); return q ? Math.min(1, G.age(q) / 16) : 0; }, gone: function (p, g) { return !person(g.to); },
    act: function (p, g) { var q = person(g.to); return q && q.town === p.town && G.age(q) >= 3 && nearBy(p, 40)(q) ? visit(p, q, 'Telling ' + q.name + ' a story', 'step') : null; },
    how: ['Teaches {x} everything that {x}\u2019s parents have no time for.', 'Eats properly and goes to bed early, on account of {x}.', 'Walks a little every day. There is still a wedding to dance at.'],
    far: function (p, g) { var q = person(g.to), a = q ? Math.floor(G.age(q)) : 0; return !q ? '' : a < 2 ? q.name + ' cannot walk yet.' : q.name + ' is ' + num(a) + ' now.'; },
    got: ['{x} is taller than {he} is. Had to look up to say so.', '{x} carried the wood in today without being asked. So that is done.', '{x} is grown up. It went by in one summer, or so it seems.'],
    was: ['Saw {x} grown at {n}, and danced a little, sitting down.', '{x} was grown when {he} was {n}. {he} had only been waiting for that, {he} said, and then lived on for a while out of curiosity.', 'Got to see it. {x} still tells the stories.'],
    no: ['{x} was not grown yet. {x} remembers more than anybody thinks.', '{x} has {his} old hat, and is growing into it.'],
    dream: ['a small one coming down the path, larger with every step'], say: ['I would like to know how that one turns out.']
  };
  K.friend = {
    icon: 'ui_talk', w: 1.4, age: [11, 13, 45, 80], young: 1, suit: { playful: 0.3, kind: 0.3 }, need: 8,
    can: function (p, a) { var q = friendOf(p); return q && bond(p, q) < (a < 18 ? 24 : 28) ? { words: 'to have a true friend' } : null; },
    n: function (p, g) { var q = friendOf(p), to = g.m.to || (g.m.to = G.age(p) < 18 ? 33 : 42); if (!q) return 0; g.x = q.name; return Math.min(1, bond(p, q) / to); },
    act: function (p) { var l = G.folk().filter(function (q) { return nearBy(p)(q) && Math.abs(G.age(q) - G.age(p)) < 16 && G.age(q) >= 10 && !G.related(p, q) && p.mate !== q.id && talks(q); }), q = best(l, function (o) { return bond(p, o) + G.rnd() * 14; }); return q && visit(p, q, 'Walking along with ' + q.name, 'friend', true); },
    did: function (p, g, a, id) { var q = person(id); if (q) G.bond(p, q, 7 * hour()); step(p, g); },
    how: ['Walks along when somebody carries something, even if it is not {his} way.', 'Remembers what people said last week, and asks how it went.', 'Saves the better half for whoever comes by.'],
    far: function (p, g) { return g.n > 0.66 ? 'There is ' + g.x + '. Lately they do not say goodbye at the door but at the corner, and then at the next one.' : 'People like ' + (p.sex === 'f' ? 'her' : 'him') + '. It is not the same thing.'; },
    got: ['Told {x} something nobody else knows. {x} nodded and went on peeling.', 'Did not talk with {x} all evening, and it was not quiet at all.', '{x} was waiting by the door this morning, for no reason.'],
    was: ['Had {x}, from {n} on. They could be silent together for a whole afternoon.', '{x} was the one. {he} was {n}, and never had to explain a joke again.', 'Found one at {n}, and it was {x}. They argued every day and missed it when they did not.'],
    no: ['Everybody knew {him} a little. It was never more than that, and never less.', 'Was good to everybody and close to few.'],
    dream: ['somebody who finished the sentence', 'two people on a wall, kicking their heels and saying nothing'], say: ['I would like to tell somebody this. But whom?']
  };
  K.visit = {
    icon: 'ui_traveler', w: 1.6, age: [12, 18, 74, 88], suit: { kind: 0.4 }, need: 2, seldom: 1,
    can: function (p) { var l = p.kids.concat([p.mom, p.dad], G.kin(p).siblings.map(function (q) { return q.id; })).concat(Object.keys(p.bond).filter(function (id) { return p.bond[id] > 45; }).map(Number)), q = best(alive(l).filter(function (o) { return o.town !== p.town && !o.at && !o.guest; }), function (o) { return bond(p, o) + G.rnd() * 20; }); return q ? { to: q.id, x: q.name, y: low(town(q).name), words: 'to see ' + q.name + ' again' } : null; },
    n: function (p, g) { var q = person(g.to); return !q ? 0 : q.town === p.town && !q.at && !p.at ? 1 : p.at && (G.trip(p.at) || {}).to === q.town ? 0.8 : Math.min(0.6, 0.1 + (g.m.c || 0) * 0.5); },
    gone: function (p, g) { return !person(g.to); }, road: function (p, g) { var q = person(g.to); return q && !q.at ? { to: q.town } : null; },
    act: function (p) { return G.chance(0.5) ? make(byHome(p), 34, 'Packing a bundle', 'step') : sit(edge(), 46, 'Looking down the road', 'step', 'stand'); },
    how: ['Asks every traveler from {y} whether {x} eats enough.', 'Has packed a bundle, unpacked it, and packed it again.', 'Keeps something for {x} in a corner where nobody may touch it.'],
    far: function (p, g) { return p.at && g.n > 0.7 ? 'Is on the way there.' : g.x + ' lives in ' + g.y + '. They send word, but word does not say much.'; },
    got: ['Saw {x} again. Both said that the other had not changed. Both were lying.', 'There was {x}, on the path, as if it had been a week. They talked until the fire was out.', '{x} still laughs the same way. That was the first thing {he} heard, before {he} saw anybody.'],
    was: ['Saw {x} again at {n}. They talked for two days and forgot half of it.', 'It took until {n}, and then {x} was standing there and asked what had taken so long.', 'They met again at {n}. Neither of them had thought to bring anything, and both had been worried about it.'],
    no: ['They never met again. Word went back and forth, and that was something.', '{x} was too far away, and stayed close all the same.'],
    dream: ['a voice {he} would know anywhere, calling from the road', 'a table halfway between two towns, and somebody already sitting there'], say: ['I wonder whether {x} still hums while working.']
  };
  /* The way out of town: where one stands and looks. */
  function edge() { var c = camp(), a = G.rnd() * 6.2832; return spot(c.x + Math.cos(a) * 18, c.y + Math.sin(a) * 12, 5); }
  /* Somebody they fell out with, not too long ago. */
  function foe(p) { var m = p.mem && p.mem.cross, q = m && person(m[0]), l = G.grudgesOf ? G.grudgesOf(p) : []; if (l && l[0] && l[0].heat > 24 && person(l[0].who.id || l[0].who)) q = person(l[0].who.id || l[0].who); else if (m && G.since(m[1]) > 6) q = null; return q && q.town === p.town && !q.guest && G.age(q) >= 14 ? q : null; }
  K.amends = {
    icon: 'ui_peace', w: 1.1, age: [14, 18, 80, 95], suit: { kind: 0.9 }, holds: { peace: 0.5 }, need: 3,
    can: function (p) { var q = foe(p); return q ? { to: q.id, x: q.name, words: 'to make up with ' + q.name } : null; },
    n: function (p, g) { return Math.min(0.9, (g.m.c || 0) * 0.9); }, gone: function (p, g) { var q = person(g.to); return !q || (q.town !== p.town && !p.at && !q.at && !p.guest); },
    act: function (p, g) { var q = person(g.to), b; if (!q || q.town !== p.town) return null; if ((g.m.c || 0) >= 1 && nearBy(p, 40)(q)) return visit(p, q, 'Going over to ' + q.name, 'amend'); b = homeOf(q); return b ? act('Walking past ' + q.name + '\u2019s door', [go(b, 2), ['pose', 'stand', 30], end('step')]) : null; },
    did: function (p, g, a, id) { var q = a === 'amend' && person(id); if (!q) { step(p, g); return; } if (G.chance(0.35 + p.trait.kind * 0.25 + q.trait.kind * 0.35)) { G.bond(p, q, 14); reach(p, g); } else { g.m.c = 0.5; G.noteFeeling(p, 'goal', 'ui_peace', 'Went over to ' + q.name + ' and talked about the weather. They both knew that it was not about the weather.'); } },
    how: ['Walks past {x}\u2019s door more often than the way requires.', 'Practices the first sentence while chopping wood.', 'Has forgiven {x} already. It is only that {x} does not know yet.'],
    far: function (p, g) { return g.n > 0.6 ? 'They nod at each other again. It is a beginning.' : 'Has not said a word to ' + g.x + ' yet. Has thought of several.'; },
    got: ['Said it. {x} said it at the same moment. Then nobody knew how to go on, so they ate something.', '{x} had been waiting for it, too. Each of them behind a door, all that time.', 'Went over with something to eat. The food did most of the talking.'],
    was: ['Made up with {x} at {n}. Neither of them could say what it had been about.', 'Went over to {x} one evening, at {n}, with something to eat.', 'They were friends again when {he} was {n}, and teased each other about it ever after.'],
    no: ['Never said it out loud. {x} knew anyway.', 'Waited too long with it. It was the only thing {he} ever spoke of regretting.'],
    dream: ['a door that had been open the whole time', 'two hands reaching for the same cup, and both letting go'], say: ['I could simply say it. It is only one word.']
  };
  K.even = {
    icon: 'ui_fist', w: 0.8, age: [14, 16, 50, 70], suit: { kind: -1, hardy: 0.4 }, holds: { peace: -0.6 }, need: 3,
    can: function (p) { var q = p.trait.kind < 0.62 ? foe(p) : null; return q && G.age(q) >= 16 ? { to: q.id, x: q.name, words: 'to get even with ' + q.name } : null; },
    n: function (p, g) { return Math.min(0.9, (g.m.c || 0) * 0.9); }, gone: function (p, g) { var q = person(g.to); return !q || (q.town !== p.town && !p.at && !q.at && !p.guest); },
    act: function (p, g) { var q = person(g.to), b = q && q.town === p.town ? homeOf(q) : null; return (g.m.c || 0) >= 1 && b ? act('Up to something', [go(b, 1), ['craft', 24, null], end('even')]) : sit(byFire(), 44, 'Thinking of ' + g.x, 'step'); },
    did: function (p, g, a) { var q = a === 'even' && person(g.to); if (!q) { step(p, g); return; } q.need.joy = Math.max(5, q.need.joy - 14); G.bond(p, q, -5); reach(p, g); p.need.joy = Math.max(10, p.need.joy - 46); },
    how: ['Keeps a list. There is one name on it, underlined.', 'Smiles at {x} in a way that {x} has begun to notice.', 'Has a plan. It gets better every night.'],
    far: function (p, g) { return g.n > 0.6 ? 'Knows by now where ' + g.x + ' keeps the good shoes.' : 'Nothing has happened so far. ' + g.x + ' has not noticed that something should.'; },
    got: ['Put wet clay into {x}\u2019s shoes. {x} laughed louder than anybody. It was not supposed to go like that.', 'Got even with {x} today. Had thought that it would feel like more.', 'Hid everything {x} needed, and then spent half the night helping to look for it.', 'Told everybody the story about {x} and the pond. They liked {x} better afterward.'],
    was: ['Got even at {n}. Said later that it had been a long way to go for a short laugh.', 'Did it at {n}, and was sorry by supper.', 'Got even with {x} at {n}, and then nothing was better than before.'],
    no: ['Never did. {x} never knew that there was anything to be afraid of.', 'Forgot about it, somewhere along the way, and {x} was at the table that evening.'],
    dream: ['{x} with wet feet, and nobody to blame', 'a very long list with only one name on it'], say: ['I am not angry. I am only waiting.']
  };
  K.treefor = {
    icon: 'leaf', w: 0, age: [11, 12, 90, 99], suit: { kind: 0.4 }, need: 1.6, small: 1,
    can: function (p, a, q) { return q ? { to: q.id, x: q.name, words: 'to plant a tree for ' + q.name } : null; },
    n: function (p, g) { return Math.min(0.9, (g.m.c || 0) * 0.9); },
    act: function (p, g) { var c = camp(), s = spot(c.x, c.y, 8, 9); return !s ? null : (g.m.c || 0) >= 1 && G.date().season < 3 ? act('Planting a tree for ' + g.x, [go(s), ['craft', 40, G.toolFor('dig').id], ['do', 'planted'], end('planted')]) : sit(s, 40, 'Looking for the right place', 'step', 'think'); },
    did: function (p, g, a) { if (a === 'planted' && planted(p, g)) reach(p, g); else if (a !== 'planted') step(p, g); },
    how: ['Is looking for the right place. It should have sun in the morning.', 'Carries a seed around, wrapped in a leaf.'], far: function (p, g) { return g.n > 0.8 ? 'Has the place. It only needs the right day.' : 'Has the seed, but not the place.'; },
    got: ['Planted a tree for {x}. It is as high as a knee and already leans the way {x} did.', 'The tree is in the ground. Told it who it is.', 'Pressed the earth down with both hands. {x} would have used a foot.'],
    was: ['Planted it at {n}, and sat down next to it whenever there was something to tell.', 'Planted it at {n}. People sit under it now and do not know why it is there.', 'It stands where the sun comes first.'],
    no: ['The place is still there, between two stones, with sun in the morning.', 'Carried the seed around to the end.'],
    dream: ['a tree that hummed the way {x} used to'], say: ['{x} liked to sit in the shade.']
  };
  /* Did something of theirs really take root? Every plant is counted once. */
  function planted(p, g) { var i, l = G.S.nodes, top = g.m.id || 0, hit = null; for (i = l.length - 1; i >= 0 && i > l.length - 12; i--) if (l[i].planted === p.id && l[i].id > top) { hit = l[i]; g.m.id = l[i].id; break; } return hit; }

  /* ---------------------------------------------------------------- places */
  /* Where people of this town could stand at the sea, if it is not too far to walk in a day. */
  function coast(p) { var c = G.coast(); return c && G.dist(c.x, c.y, camp().x, camp().y) < 95 ? c : null; }
  var seaAt = null, seaSaid = false;                                          // asked by everybody, and for all towns: once a day is enough
  function seaKnown() { var S = G.S, k = S.seed + ':' + Math.floor(S.tick / DAY) + ':' + S.towns.length + ':' + S.lands.length; if (k !== seaAt) { seaAt = k; seaSaid = seaSeen(); } return seaSaid; }
  function seaSeen() { var S = G.S; return S.lands.some(function (l) { return l.kind === 'sea'; }) || S.towns.some(function (t) { return inTown(t, function () { return !!G.coast(); }); }); }
  /* The nearest sea on the planet, seen from a town. It never moves, so it is worked out once. */
  var seas = {};
  G.on('loaded', function () { seas = {}; });
  function seaFrom(t) {
    var P = G.P, d, a, n, x, y, u, v, q; if (!P || t.cx === undefined) return null; if (seas[t.id] !== undefined) return seas[t.id];
    x = t.cx * P.CW + t.camp.x; y = t.cy * P.CH + t.camp.y; q = null;
    for (d = 40; d <= 760 && !q; d += 24) for (a = 0, n = Math.max(8, Math.round(d / 16)); a < n; a++) { u = x + Math.cos(a / n * 6.2832) * d; v = y + Math.sin(a / n * 6.2832) * d; if (P.sea(u, v) && P.sea(u + (u - x) / d * 20, v + (v - y) / d * 20)) { q = { x: P.wrap(x + (u - x) * (1 - 12 / d)), y: y + (v - y) * (1 - 12 / d) }; break; } }
    return (seas[t.id] = q);
  }
  K.sea = {
    icon: 'ui_water', w: 2, age: [11, 13, 60, 84], young: 1, suit: { curious: 0.7 }, need: 4,
    can: function (p) { return mem(p).sea !== undefined ? null : seaKnown() ? { words: 'to see the sea' } : { words: 'to find out where the river ends', x: 'river' }; },
    n: function (p, g) { return mem(p).sea !== undefined ? 1 : p.at ? 0.8 : Math.min(0.7, (g.m.c || 0) * 0.7); }, gone: function (p) { return G.age(p) > 86; },
    act: function (p, g, t) { var c = (g.m.c || 0) >= 1 && coast(p); return c && t < 150 && G.date().season < 3 ? act('Walking to the sea', [go(c, 1), ['pose', 'stand', 84], end('there')]) : t > 200 ? sit(water(p), 62, 'Watching where the water goes', 'step') : null; },
    did: function (p, g, a) { if (a === 'there') { mem(p).sea = G.S.tick; reach(p, g); } else step(p, g); },
    road: function (p) { return coast(p) ? null : seaFrom(town(p)); }, day: 1,
    how: ['Walks down to the water in the evening and looks where it goes.', 'Asks everybody who comes from far away what color it is.', 'Has a shell and holds it to one ear, and then to the other.'],
    far: function (p, g) { return p.at ? 'Is on the road, and thinks that it can be smelled already.' : g.x === 'river' ? (g.n > 0.5 ? 'It gets wider, and it does not come back. That is all anybody knows.' : 'It has to go somewhere. Nobody here has ever asked.') : g.n > 0.5 ? 'Knows the way by now, from five people who have never been there either.' : 'Has only heard about it. Nobody agrees on the color.'; },
    got: ['Saw it. It is louder than anybody had said, and nobody is making it do that.', 'Stood in it up to the knees and tasted it. Once is enough.', 'Said nothing for an hour. Then said: well. There it is.', 'So that is where all the water goes. It does not look full.'],
    was: ['Saw it at {n}, stood there for an hour, and went home happy.', 'Got there at {n}. Took off both shoes and forgot one of them.', 'Was {n}. It was bigger than the word, {he} said, and then for a long time nothing.', 'Stood at the sea at {n}. {he} had meant to say something, and forgot what.'],
    no: ['Never got there. There was a shell by {his} bed that a trader had brought.', 'Never did. In the last years {he} could describe it better than those who had been there.', 'It was always going to be next summer.'],
    dream: ['water without another side', 'a blue line where the land simply stopped, and wet feet'], say: ['Water with no other side. How does it know where to stop?', 'It all flows that way. Somebody should follow it once.'], tell: '{p} stood at the edge of the sea for the first time, after {y} of talking about it. It did not need any help, {he} said.'
  };
  K.far = {
    icon: 'ui_land', w: 0.8, age: [14, 17, 42, 58], suit: { curious: 0.7, hardy: 0.7 }, need: 6, seldom: 1,
    can: function (p) { var f = G.S.farthest; return f && f.by !== p.id && f.n < 560 && p.trait.curious + p.trait.hardy > 1 ? { x: f.name, words: 'to go farther than anybody before' } : null; },
    n: function (p, g) { var f = G.S.farthest, m = mem(p).far || 0; g.x = f ? f.name : g.x; return f && f.by === p.id ? 1 : Math.min(0.9, 0.1 + (g.m.c || 0) * 0.2 + (f ? m / f.n * 0.6 : 0)); }, gone: function (p) { return G.age(p) > 62 || (G.S.farthest || {}).n > 900; },
    act: function () { var c = camp(); return sit(spot(c.x, c.y, 8, 19), 40, 'Walking until the houses are out of sight', 'step', 'think'); },
    road: function (p) { var f = G.S.farthest, P = G.P, t = town(p), i, a, d = f ? f.n * 1.12 + 24 : 0, x, y, q = null; if (!d || d > 640 || !P) return null; for (i = 0; i < 14 && !q; i++) { a = G.rnd() * 6.2832; x = P.wrap(t.cx * P.CW + t.camp.x + Math.cos(a) * d); y = t.cy * P.CH + t.camp.y + Math.sin(a) * d; if (y > P.TOP + 300 && y < P.TOP + P.H - 300 && !P.sea(x, y)) q = { x: x, y: y }; } return q; },
    how: ['Is always the first to ask who is going, and the last to sit down.', 'Breaks in new shoes on the way to the well.', 'Asks {x} about every single day of it.'],
    far: function (p, g) { var f = G.S.farthest; return 'Nobody has gone farther than ' + g.x + ' so far' + (f && !G.alive(f.by) ? ', and that was long ago.' : mem(p).far > 60 ? ', but it is not by as much as before.' : ', and ' + g.x + ' brings it up.'); },
    got: ['Went past the last place anybody had a word for. There was more grass. It was the best grass {he} had ever seen.', 'Turned around where nobody had ever turned around before.', 'Put one stone on top of another out there, so that the next one knows.'],
    was: ['Went farther than anybody, at {n}, and brought home a stone to prove it.', 'Did it at {n}. Asked what was out there, {he} said: more.', 'Was the farthest from home that anybody had ever been, at {n}, and thought of supper.'],
    no: ['Somebody else always went one hill farther. {he} asked them all about it.', 'Got far. It turned out that far has no end.'],
    dream: ['the last hill, and then one more', 'a pair of shoes that knew the way'], say: ['Somebody has to be the first to see what is behind that.'], tell: '{p} has gone farther from home than anybody ever had. Asked what was there, {p} said: more of it.'
  };
  function been(p) { return mem(p).away !== undefined || p.from === 'traveler' || (town(p).founded > 0 && p.born < town(p).founded && p.arrived < town(p).founded); }
  K.town = {
    icon: 'ui_town', w: 1.5, age: [12, 14, 58, 80], young: 0.8, suit: { curious: 0.6 }, holds: { open: 0.4 }, need: 4,
    can: function (p) { var o = !been(p) && best(G.S.towns.filter(function (t) { return t.id !== p.town; }), function (t) { return G.tie(town(p), t).warmth + G.rnd() * 50; }); return o ? { to: o.id, x: low(o.name), words: 'to see ' + low(o.name) } : null; },
    n: function (p, g) { return mem(p).away !== undefined ? 1 : p.at ? 0.8 : Math.min(0.6, (g.m.c || 0) * 0.6); }, gone: function (p, g) { return G.age(p) > 84; },
    act: function () { return sit(edge(), 50, 'Looking down the road', 'step', 'stand'); }, road: function (p, g) { return G.byId(G.S.towns, g.to) ? { to: g.to } : null; },
    how: ['Asks traders what they eat over there, and whether they sleep on the same side.', 'Has traded a perfectly good spoon for a story about {x}.', 'Says some words the way they say them in {x}, or so {he} thinks.'],
    far: function (p, g) { return p.at ? 'Is on the way.' : g.n > 0.4 ? 'Has the shoes, the bundle and the bread. It only needs a day.' : 'Has never been farther than the last field.'; },
    got: ['Was there. They put the door on the wrong side of the house, and it works.', 'Slept in a strange bed and dreamed of home. It was wonderful.', 'They say everything a little differently there. Has begun to say one word their way.'],
    was: ['Went there at {n}, and talked about their bread for years.', 'Saw it at {n}. Came home and moved the table to the other side.', 'Got there at {n}, and was asked eleven times where home was. {he} had never thought about it before.'],
    no: ['Never went. Knew every stone here instead.', 'It was never the right day. The bundle stood by the door for years.'],
    dream: ['a street where nobody knew {his} name, and everybody waved', 'the same moon over other roofs'], say: ['Do they have the same moon over there?']
  };
  K.water = {
    icon: 'reed', w: 1.1, age: [17, 24, 74, 90], suit: { playful: 0.3 }, holds: { earth: 0.4 }, need: 5,
    can: function (p) { var b = homeOf(p); return b && wet(b) >= 7 && homes(p).some(function (h) { return wet(h) <= 5; }) ? { words: 'to live by the water' } : null; },
    n: function (p, g) { var b = homeOf(p); return b && wet(b) <= 5 ? 1 : Math.min(0.9, (g.m.c || 0) * 0.9); }, gone: function (p) { return !homes(p).some(function (h) { return wet(h) <= 5; }); },
    act: function (p, g) { return (g.m.c || 0) >= 1 && homeOf(p) ? make(byHome(p), 40, 'Carrying everything down to the water', 'move') : sit(water(p), 70, 'Listening to the water', 'step'); },
    did: function (p, g, a) { if (a !== 'move') { step(p, g); return; } if (moveDown(p, g)) reach(p, g); else g.m.c = 0.4; },
    how: ['Takes the long way home, because it goes along the water.', 'Has counted the steps from the bed to the water. There are too many.', 'Knows which of the houses down there have a leak, and asks after them.'],
    far: function (p, g) { var b = homeOf(p); return b ? 'Lives ' + num(Math.min(90, Math.round(wet(b) * 3))) + ' steps from it' + (g.n > 0.5 ? ', and has begun to ask whether anybody would like to swap.' : '. ' + G.cap(p.sex === 'f' ? 'she' : 'he') + ' has counted.') : 'Has no house at all at the moment, which makes it easier.'; },
    got: ['Moved. Now the water is the first thing in the morning, and everything is a little damp.', 'Lay awake the whole first night, to listen to it.', 'Lives by the water now. {y} got the drier roof, and is just as happy.'],
    was: ['Moved down to the water at {n} and complained about the frogs ever after, happily.', 'Got the house by the water at {n}, and stopped wanting to be anywhere else.', 'Lived by the water from {n} on. One always knew where to look for {him}.'],
    no: ['Never moved. Carried a bucket of it home every evening, and that was the walk {he} liked best.', 'It was always the house of somebody else. {he} sat on their step a lot.'],
    dream: ['a bed with the sound of a river under it'], say: ['If I am quiet I can hear it from here. Nearly.']
  };
  function homes(p) { return G.S.builds.filter(function (b) { var it = b.town === p.town && b.k !== 'site' && !b.doomed && !b.hurt && G.item(b.k); return it && it.beds; }); }
  function household(b) { return G.S.people.filter(function (q) { return q.home === b.id; }); }
  /* A house down there with room for them, or a family that would rather live where it is dry. */
  function moveDown(p, g) {
    var b = homeOf(p), us = household(b), rest = function (h) { return G.item(h.k).rest || 0; }, list = homes(p).filter(function (h) { return h !== b && wet(h) <= 5 && rest(h) >= rest(b); }), h, them; if (us.length > 9) return false;
    us = us.filter(function (q) { return q === p || close(p, q) || G.related(p, q) || (p.mate && close(person(p.mate) || p, q)); });
    h = list.filter(function (q) { return G.item(q.k).beds - household(q).length >= us.length; })[0];
    if (!h) { h = list.filter(function (q) { var o = household(q); return rest(q) === rest(b) && o.length <= G.item(b.k).beds - (household(b).length - us.length) && us.length <= G.item(q.k).beds && !o.some(function (r) { return G.age(r) > 70 || (r.goal && r.goal.k === 'water'); }); })[0]; if (!h) return false; them = household(h); g.y = (best(them, function (q) { return G.age(q); }) || {}).name || null; them.forEach(function (q) { q.home = b.id; }); }
    us.forEach(function (q) { q.home = h.id; }); return true;
  }
  K.mount = {
    icon: 'stone', w: 0.9, age: [13, 15, 44, 60], suit: { hardy: 0.8, curious: 0.3 }, need: 5, seldom: 1,
    can: function (p) { var l = mem(p).top === undefined && peak(p); return l ? { to: l.id, x: low(l.name), words: 'to stand on top of a mountain' } : null; },
    n: function (p, g) { return mem(p).top !== undefined ? 1 : p.at ? 0.7 : Math.min(0.6, (g.m.c || 0) * 0.6); }, gone: function (p) { return G.age(p) > 64; },
    act: function (p) { var n = G.nearestNode('stone', p.x, p.y, {}); return n && act('Climbing onto the highest rock there is', [['go', n.x, n.y, 1, 1, 1], ['pose', 'work', 20], ['pose', 'stand', 34], end('step')]); }, road: function (p, g) { var l = peak(p); return l ? { x: l.x, y: l.y, top: 1 } : null; },
    how: ['Climbs onto everything that is higher than a table.', 'Walks up the hill twice, once with stones in the bag.', 'Has asked three people what is on top. None of them had looked.'],
    far: function (p, g) { return p.at ? 'Is on the way there.' : 'Has only heard of ' + g.x + '. The hill behind the houses will have to do for now.'; },
    got: ['Stood on top. There was wind, and nobody to tell, so {he} told the wind.', 'From up there, everything {he} had ever worried about fits under one thumb.', 'Ate {his} bread on the top. It was the same bread, and much better.'],
    was: ['Stood on top of {x} at {n}. {he} said that it was cold and that everybody should go.', 'Got up there at {n}, and back down, which was the harder half.', 'Was {n}, and higher than the birds.'],
    no: ['Never got up there. Had a place on the roof, and sat there on clear days.', 'The knees said no before {x} could.'], dream: ['the top of a cloud, seen from above'], say: ['From up there one must be able to see yesterday.'], tell: '{p} has stood on top of {x}. It is higher than it looks, and it already looks high.'
  };
  function peak(p) { var P = G.P, t = town(p); if (!P || t.cx === undefined) return null; return best(G.S.lands.filter(function (l) { return l.kind === 'mountains' && P.dist(l.x, l.y, t.cx * P.CW + t.camp.x, t.cy * P.CH + t.camp.y) < 520; }), function (l) { return -P.dist(l.x, l.y, t.cx * P.CW + t.camp.x, t.cy * P.CH + t.camp.y); }); }
  var ENDS = [['n', 'north', 0, -1], ['e', 'east', 1, 0], ['s', 'south', 0, 1], ['w', 'west', -1, 0]];
  K.ends = {
    icon: 'ui_globe', w: 1.3, age: [11, 13, 40, 68], young: 1, suit: { curious: 0.5, hardy: 0.5 }, need: 4, day: 1,
    can: function (p) { return mem(p).ends === undefined ? { words: 'to walk to all four ends of this land' } : null; }, n: function (p, g) { return Math.min(1, (g.m.d || '').length / 4); }, gone: function (p, g) { return G.age(p) > 74 || (g.m.no || 0) > 9; },
    act: function (p, g, t) { var l = ENDS.filter(function (e) { return (g.m.d || '').indexOf(e[0]) < 0; }), e, x; if (t > 160 || !l.length || G.date().season === 3 || (g.m.t && G.since(g.m.t) < 0.4)) return null; e = G.pick(l); x = G.exitTo(e[2], e[3]); return x && act('Walking to the ' + e[1] + ' end of the land', [go(x, 2), ['pose', 'think', 36], end('end', e[0])]); },
    did: function (p, g, a, d) { if (a !== 'end' || (g.m.d || '').indexOf(d) >= 0) return; g.m.d = (g.m.d || '') + d; g.m.t = G.S.tick; p.need.joy = Math.min(100, p.need.joy + 14); if (g.m.d.length >= 4) { mem(p).ends = 1; g.x = ENDS.filter(function (e) { return e[0] === d; })[0][1]; reach(p, g); } },
    how: ['Sets out in the morning with something to eat, and comes home after dark from the other side.', 'Has drawn the land in the sand, and it still has holes.', 'Never comes home the way {he} went.'],
    far: function (p, g) { var d = g.m.d || '', l = ENDS.filter(function (e) { return d.indexOf(e[0]) >= 0; }).map(function (e) { return e[1]; }); return l.length ? 'Has been to the ' + G.list(l) + ' so far.' : 'Knows the way to the water and back.'; },
    got: ['Has been to all four ends. It goes on behind every one of them. Nobody had mentioned that.', 'The {x} was the last one. Sat down there and ate everything {he} had brought.', 'Knows the whole land now, and which end has the best berries. Will not say.'],
    was: ['Had walked to all four ends by {n}, and could tell which wind came from where by the smell.', 'Did it at {n}. After that nobody could get lost with {him}.', 'Walked all of it by {n}, and liked the way home best each time.'],
    no: ['Got to {c} of the four. The others are still there.', 'Never got around to the last one, and liked knowing that there was one left.'], dream: ['a path that bit its own tail', 'four corners, and a bird sitting on each of them'], say: ['What is behind the thing behind the hill?']
  };
  function craft(ids) { var i, l; for (i = 0; i < ids.length; i++) { l = G.built(ids[i]).filter(function (b) { return !b.state && !(G.boats && G.boats.out(b)) && (!G._.canGo || G._.canGo(b)); }); if (l[0]) return l[0]; } return null; }
  function hasOne(ids) { return ids.some(function (k) { return G.built(k).length > 0; }); }
  function ride(p, b, label) { if (G.boats && G.boats.kind[b.k]) return act(label, [go(b, 1), ['row', b.id, 'round'], end('ride', b.k)], { busy: true, boat: b.id }); return act(label, [go(b, 1), ['do', 'driveOff', b.id], ['pose', 'sit', 130], ['do', 'leave'], end('ride', b.k)], { busy: true }); }
  K.fly = {
    icon: 'balloon', w: 1.7, age: [8, 12, 70, 90], young: 1, suit: { curious: 0.4, playful: 0.5 }, need: 4, small: 1,
    can: function (p) { return mem(p).fly === undefined && hasOne(['balloon', 'airplane']) ? { words: 'to see the land from above' } : null; }, n: function (p, g) { return mem(p).fly !== undefined ? 1 : Math.min(0.9, (g.m.c || 0) * 0.9); }, gone: function () { return !hasOne(['balloon', 'airplane']); },
    act: function (p, g, t) { var b = (g.m.c || 0) >= 1 && t < 270 && craft(['balloon', 'airplane']), c = camp(); return b ? ride(p, b, 'Going up in ' + G.the(b.k)) : t > 200 ? sit(spot(c.x, c.y, 6, 6), 54, 'Watching birds', 'step') : null; }, day: 1,
    did: function (p, g, a, k) { if (a === 'ride') { mem(p).fly = G.S.tick; g.x = k ? lower(G.nameOf(k)) : null; reach(p, g); } else step(p, g); },
    how: ['Watches birds the way others watch a cook.', 'Has asked who looks after it, and brought that person cake.', 'Lies in the grass with both arms out.'],
    far: function (p, g) { return g.n > 0.6 ? 'Has been promised a place. It depends on the wind.' : 'Has stood next to it. From there it looks large, and the sky as well.'; },
    got: ['Went up. The town is so small from there that one could put it into a pocket.', 'Saw {his} own roof from above. It needs mending.', 'Screamed for a while, and then asked whether they could go higher.'],
    was: ['Went up at {n}, and afterward looked at everybody a little from above, but kindly.', 'Saw it all from up there at {n}. It was very green, and somebody waved.', 'Flew, at {n}. {he} never got tired of saying it in one word.'],
    no: ['Never got off the ground. {he} was very good with birds.', 'There was always wind on the wrong day.'], dream: ['the whole town, as small as crumbs on a table'], say: ['A bird never asks the way.']
  };
  K.sail = {
    icon: 'canoe', w: 1, age: [10, 12, 60, 82], young: 1, suit: { playful: 0.5, hardy: 0.3 }, need: 4, small: 1,
    can: function (p) { return mem(p).sail === undefined && hasOne(['canoe', 'sailboat', 'ship']) ? { words: 'to go out on the water in a boat' } : null; }, n: function (p, g) { return mem(p).sail !== undefined ? 1 : Math.min(0.9, (g.m.c || 0) * 0.9); }, gone: function () { return !hasOne(['canoe', 'sailboat', 'ship']); },
    act: function (p, g, t) { var b = (g.m.c || 0) >= 1 && t < 270 && G.date().season < 3 && craft(['sailboat', 'canoe']); return b ? ride(p, b, 'Out on the water in ' + G.the(b.k)) : t > 200 ? sit(water(p), 56, 'Waving at everything that floats', 'step') : null; }, day: 1,
    did: function (p, g, a, k) { if (a === 'ride') { mem(p).sail = G.S.tick; g.x = k ? lower(G.nameOf(k)) : null; reach(p, g); } else step(p, g); },
    how: ['Sits by the water and waves at everything that floats.', 'Can tie eleven knots. Eight of them come undone again.', 'Has sat in it already, on land, with a stick.'],
    far: function (p, g) { return g.n > 0.6 ? 'May come along as soon as the weather is right.' : 'Has touched it once. It moved.'; },
    got: ['Went out. Got wet from below and from above, and sang.', 'Out there it is quiet in a way that the land does not know.', 'Was sick twice and wants to go again.'],
    was: ['Went out at {n}, and walked like a sailor for a week.', 'Was {n}, and the water held. {he} had not been sure that it would.', 'Did it at {n}. {he} said that the best part was the middle.'],
    no: ['The water was always too high, or too low, or too wet.', 'Never did. {he} was the one who caught the rope.'], dream: ['a floor that breathed, and no walls'], say: ['It carries a whole tree. It could carry me.']
  };
  K.woods = {
    icon: 'ui_moon', w: 1.2, age: [11, 12, 16, 21], young: 1, suit: { hardy: 0.7, careful: -0.5 }, need: 2, small: 1,
    can: function (p) { return mem(p).woods === undefined ? { words: 'to sleep in the woods alone' } : null; }, n: function (p, g) { return Math.min(0.9, (g.m.c || 0) * 0.9); }, gone: function (p) { return G.age(p) >= 21; },
    act: function (p, g, t) { var c = camp(), s, warm = G.date().season < 3 && G.S.sky.kind !== 'rain' && G.S.sky.kind !== 'snow' && G.S.sky.kind !== 'storm'; if ((g.m.c || 0) >= 1 && t > 284 && warm) { s = spot(c.x, c.y, 8, 18); return s && act('Going to sleep in the woods, alone', [go(s), ['sleep'], end('woke')]); } s = spot(c.x, c.y, 5, 13); return (g.m.c || 0) < 1 && t > 250 ? sit(s, 44, 'Practicing not being afraid', 'step', 'stand') : null; }, late: 1,
    did: function (p, g, a) { var t = G.date().t; if (a !== 'woke') { step(p, g); return; } if (t < 14 || t > C.NIGHT) { G.noteFeeling(p, 'goal', 'ui_moon', G.pick(['Came home from the woods in the middle of the night. It had only been an owl.', 'Got as far as midnight. Then something breathed.'])); g.m.c = 0.6; return; } mem(p).woods = 1; reach(p, g); },
    how: ['Practices not being afraid, behind the last house, a little longer every evening.', 'Asks what makes which noise, and only in daylight.'],
    far: function (p, g) { return g.n > 0.6 ? 'Has stayed until the first owl.' : 'Has got as far as the last house.'; },
    got: ['Slept in the woods alone. Mostly did not sleep. Something large breathed very close by, and was a bush.', 'Came home with leaves in {his} hair and eleven things {he} had heard.', 'It is not dark out there. It only looks dark from the house.'],
    was: ['Did it at {n}. Later there was a bear in the story. There had been no bear.', 'Slept out there at {n}, and was not afraid of much after that.', 'Was {n}, and came back a little taller.'],
    no: ['Got as far as the last house, many times.', 'There was always an owl.'], dream: ['a great many trees, all of them pretending not to look'], say: ['It is only the wind. It is only the wind that has feet.']
  };
  function tallTree() { var c = camp(), o = G.S.nodes.filter(function (n) { return n.k === 'oldtree' && !n.cut; })[0], l; if (o) return o; l = G.S.nodes.filter(function (n) { return n.k === 'oak' && !n.cut && G.dist(n.x, n.y, c.x, c.y) < 40 && G.seenAt(n.x, n.y); }); return l.length ? best(l, function (n) { return n.v * 10 - G.dist(n.x, n.y, c.x, c.y) * 0.1; }) : null; }
  K.climb = {
    icon: 'stick', w: 1.6, age: [10.5, 12, 15, 20], young: 1, suit: { playful: 0.5, careful: -0.5 }, need: 3, small: 1,
    can: function (p) { var o = mem(p).climb === undefined && tallTree(); return o ? { words: o.k === 'oldtree' ? 'to climb the old tree to the top' : 'to climb the tallest oak' } : null; }, gone: function (p) { return G.age(p) >= 20 || !tallTree(); },
    act: function (p, g, t) { var o = tallTree(); return o && act(o.k === 'oldtree' ? 'Climbing the old tree' : 'Climbing the tallest oak', [['go', o.x, o.y, 1, 1, 1], ['craft', 36, null], end('step')]); }, did: function (p, g) { step(p, g); if (g.m.c >= 1) mem(p).climb = 1; },
    how: ['Has skinned both knees, and one of them twice.', 'Looks up while others look ahead, and walks into things.'], far: function (p, g) { return g.n < 0.3 ? 'Has got as far as the first branch.' : g.n < 0.65 ? 'Has got as far as the third branch, and down again by a way ' + (p.sex === 'f' ? 'she' : 'he') + ' had not planned.' : 'There is one branch left. It is thin.'; },
    got: ['Sat at the very top until somebody called supper, and then for a while longer.', 'Got to the top. There is a nest up there, and its owner had not expected anybody.', 'From the top one can see that all the grown-ups are busy with nothing.'],
    was: ['Got to the top at {n}, and tore something that nobody was allowed to know about.', 'Did it at {n}. Could still say, much later, which branch not to trust.', 'Was {n}, and higher than the roofs. The whole town was looking for {him}.'],
    no: ['Got as far as the third branch. It was a very good branch.', 'Then the knees were older than the wish.'], dream: ['branches like stairs'], say: ['The next branch looks strong. Most of it.']
  };
  K.swim = {
    icon: 'ui_summer', w: 1.2, age: [10.5, 12, 24, 44], young: 1, suit: { hardy: 0.6, playful: 0.4 }, need: 3, small: 1, day: 1,
    can: function (p) { return mem(p).swim === undefined ? { words: 'to swim to the other side and back' } : null; }, n: function (p, g) { return Math.min(0.95, g.m.c || 0); }, gone: function (p) { return G.age(p) > 48; },
    act: function (p, g, t) { var w = water(p); if (!w) return null; return G.date().season === 1 && t < 300 && G.S.sky.kind !== 'storm' ? act((g.m.c || 0) >= 0.7 ? 'Swimming across' : 'Swimming, nearly across', [go(w), ['splash', 64], end('swam')]) : t > 200 ? sit(spot(w.x, w.y, 3), 34, 'Holding one breath for a very long time', 'breath', 'stand') : null; },
    did: function (p, g, a) { if (a === 'swam' && (g.m.c || 0) >= 0.7) { mem(p).swim = 1; reach(p, g); } else step(p, g, a === 'breath' ? 0.5 : 1.3); },
    how: ['Holds one breath all the way to the well, and counts.', 'Lies on the water with folded hands and looks at the sky.'], far: function (p, g) { return g.n > 0.6 ? 'Has got to the middle and back, which is as far as across, if one thinks about it.' : 'Can swim to where one can no longer stand.'; },
    got: ['Swam across. Then had to swim back. Nobody had thought about that part.', 'Got to the other side, touched it, and came back with a handful of it.', 'Came out blue and very pleased. A duck had come along the whole way.'],
    was: ['Swam across and back at {n}, with a duck.', 'Did it at {n}, and shivered until the next morning.', 'Was {n}. {he} said that the other side looks just like this one, only wetter.'],
    no: ['Got to the middle, once. It is a good place, too.', 'The water was always colder than the plan.'], dream: ['walking along the bottom of the river, and not being wet'], say: ['It is not deep. It is only a lot.']
  };

  /* ---------------------------------------------------------------- work, and things made */
  K.idea = {
    icon: 'ui_idea', w: 1.7, age: [13, 17, 60, 80], suit: { curious: 0.9 }, holds: { new: 0.6 }, need: 9,
    can: function (p) { return p.made.length || G.S.projects.some(function (q) { return q.first && q.by === p.id; }) ? null : { words: 'to invent something nobody has thought of' }; },
    n: function (p, g) { var id = p.made.length > (g.m.had || 0) ? p.made[p.made.length - 1] : null; if (id && G.item(id)) { g.x = lower(G.nameOf(id)).replace(/^the /, ''); g.y = G.an(id); return 1; } return p.idea ? 0.8 : Math.min(0.6, 0.1 + (g.m.c || 0) * 0.5); }, gone: function (p) { return G.age(p) > 84; },
    act: function (p) { var id = G.pick(Object.keys(G.S.stock).filter(function (k) { var it = G.INV[k]; return it && !it.wheels && (it.kind === 'tool' || it.kind === 'goods'); })) || 'stone'; return act('Turning something over in both hands', [go(byHome(p) || camp(), 1), ['hold', 56, id], end('tinker')]); },
    did: function (p, g) { step(p, g); G.bother(p, 'craft', 16); G.bother(p, 'learn', 16); },
    how: ['Takes things apart that were working.', 'Stops in the middle of a meal and looks at the spoon.', 'Says \u201cwhat if\u201d so often that people have begun to leave the room.'],
    far: function (p, g) { return p.idea ? 'Is working on something, and holds a hand over it when somebody comes in.' : g.n > 0.4 ? 'Has thought of many things. Somebody else always had, too.' : 'Nothing yet. It is on the tip of the hand.'; },
    got: ['It was {y}. Nobody had ever thought of it, and now nobody can remember how it was without.', 'Thought of {y}. Looked at both hands for a while, as if they had done it alone.', '{y}. It is so simple that everybody is a little cross about it.'],
    was: ['Thought of {y} at {n}. People still use it without knowing whom to thank.', 'It was {y}, and {he} was {n}. {he} had been looking for something else.', 'Gave everybody {y} at {n}, and kept the first one, which did not work.'],
    no: ['Somebody else was always a day earlier. {he} was the first to clap.', 'Never did. Took a great many things apart, and most of them went together again.'], dream: ['something with a handle, and no word for it'], say: ['There is a better way to do this. It is hiding.']
  };
  var CRAFT = { gather: 'forager', craft: 'maker', build: 'builder', farm: 'farmer', hunt: 'hunter', fish: 'fisher', cook: 'cook', care: 'healer', art: 'musician', study: 'thinker' };
  var AT = { gather: ['Looking for what nobody else sees', 'basket'], craft: ['Making the same thing again, better', 'rock_knife'], build: ['Building a very small house', 'hand_axe'], farm: ['Trying out seeds in a row', 'digging_stick'], hunt: ['Practicing, with a stump as the deer', 'wooden_spear'], fish: ['Practicing a throw', 'fish_hook'], cook: ['Trying it with a little more of everything', 'pot'], care: ['Practicing bandages on a chair', 'cord'], art: ['Practicing the hard part', 'bone_flute'], study: ['Going over it once more from the beginning', 'tally_stick'] };
  function rival(p, k) { return best(G.S.people.filter(function (q) { return q !== p && q.town === p.town && G.age(q) >= 16 && !q.guest; }), function (q) { return q.skill[k] || 0; }); }
  K.best = {
    icon: 'ui_star', w: 2.8, age: [13, 16, 48, 68], suit: { careful: 0.4, hardy: 0.4 }, holds: { own: 0.3 }, need: 12,
    can: function (p, a) { var k = G.chance(0.7) && p.trade ? p.trade : p.gift, s = p.skill[k] || 0, r = rival(p, k), c; if (!r || r.skill[k] < s + (s > 60 ? 0 : 4)) return null; c = k === p.trade && a >= 18 ? lower(G.calling(p)) : CRAFT[k]; if (/^(the |one of|elder|leader|head|keeper of|speaker|elected)/.test(c) || !c) c = CRAFT[k]; return { to: k, x: c, y: r.name, words: 'to be the best ' + c + ' here' }; },
    n: function (p, g) { var r = rival(p, g.to), s = p.skill[g.to] || 0, t; if (!r) return 0.5; t = r.skill[g.to] || 1; if (s <= t) g.y = r.name; return s > t && s >= 45 && G.since(g.since) > 1 ? 1 : Math.min(0.97, s / Math.max(45, t) * 0.97); }, gone: function (p) { return G.age(p) > 74; },
    act: function (p, g) { return make(byHome(p), 56, AT[g.to][0], 'practice', known(AT[g.to][1]) ? AT[g.to][1] : 'stick'); }, did: function (p, g) { practice(p, g.to, 9); step(p, g); }, pull: function (p, g, j, s) { return s === g.to ? 13 : 0; },
    how: ['Does everything twice: once for the others, and once to see whether it goes better.', 'Watches {y}\u2019s hands while {y} is talking.', 'Throws away what others would be proud of.'],
    far: function (p, g) { var s = p.skill[g.to] || 0, n = G.S.people.filter(function (q) { return q !== p && q.town === p.town && G.age(q) >= 16 && (q.skill[g.to] || 0) > s; }).length; return n > 1 ? G.cap(num(n)) + ' people here are better. ' + g.y + ' is the best of them.' : n ? 'Only ' + g.y + ' is better.' : 'Nobody here is better. ' + G.cap(p.sex === 'f' ? 'she' : 'he') + ' does not quite believe it yet.'; },
    got: ['Nobody here is better now. {y} said so, which cannot have been easy.', 'Looked for a mistake all morning and did not find one. Looked again.', 'They come and ask {him} now. Does not always know the answer, but knows where the others went wrong.'],
    was: ['From {n} on nobody here was better, and {he} still did everything twice.', 'Was the best {x} here at {n}. {y} taught {him} the last trick after that.', 'Got there at {n}, and noticed that the work was the same as before.'],
    no: ['{y} stayed better to the end. They were friends by then.', 'Was good. {y} was better, and {he} was the first to say so.'], dream: ['hands that knew it by themselves'], say: ['Once more. It can be better than that.'], tell: 'People have begun to say that {p} is the best {x} here. {p} has heard it, and is making the same thing again.'
  };
  /* The best they know how to build. like: a house it is to take the place of, with as many beds. */
  function bestHome(like) { var b = null, all = [G.INV, G.S.custom], i, k, it; for (i = 0; i < 2; i++) for (k in all[i]) { it = all[i][k]; if (it.beds && (!like || (it.beds === like.beds && it.rest >= like.rest)) && known(k) && (!it.at || G.built(it.at).length) && (!b || it.rest > b.rest)) b = it; } return b; }
  K.house = {
    icon: 'hut', w: 2, age: [16, 20, 46, 64], suit: { hardy: 0.6, careful: 0.3 }, holds: { earth: -0.4, own: 0.3 }, need: 5,
    can: function (p) { var h = homeOf(p); return mem(p).house === undefined && h && bestHome(G.item(h.k)) && G.ownFolk().length >= 3 ? { words: 'to build a house from the ground up' } : null; },
    n: function (p, g) { var pr = g.m.pr && G.byId(G.S.projects, g.m.pr), b; if (g.m.w >= 24) { b = G.S.builds.filter(function (q) { return q.by === p.id && q.tick >= g.since && q.k !== 'site' && G.item(q.k) && G.item(q.k).beds; }).pop(); if (b) { g.x = lower(G.nameOf(b.k)); mem(p).house = b.id; return 1; } } return pr ? r3(0.5 + G.progress(pr).share * 0.45) : Math.min(0.45, (g.m.c || 0) * 0.45); }, gone: function (p) { return G.age(p) > 70; },
    act: function (p) { return make(byHome(p), 46, 'Drawing a house in the sand', 'step', 'stick'); }, did: function (p, g) { step(p, g); }, daily: function (p, g) { if ((g.m.c || 0) >= 1 && G.age(p) >= 17 && !(g.m.pr && G.byId(G.S.projects, g.m.pr))) startHouse(p, g); },
    saw: function (p, g, a) { if (a.type === 'build') g.m.w = Math.round((g.m.w || 0) + (a.spent || 0)); }, pull: function (p, g, j) { return g.m.pr && (j.project === g.m.pr) ? 26 : j.k === 'build' ? 8 : 0; },
    how: ['Has drawn it in the sand so often that the neighbors know where the door goes.', 'Picks up flat stones wherever {he} goes.', 'Leans against other people\u2019s walls to see how they hold.'],
    far: function (p, g) { var pr = g.m.pr && G.byId(G.S.projects, g.m.pr); return pr ? (pr.site ? 'The walls are going up.' : 'It has begun. The parts are lying in a heap that ' + (p.sex === 'f' ? 'she' : 'he') + ' calls the kitchen.') : g.n > 0.3 ? 'Knows how it will look. The door faces the morning.' : 'So far it stands in the sand, and the rain has been over it twice.'; },
    got: ['It stands. Went in and out eleven times.', 'Leaned against every wall, one after the other. All of them held.', 'There is one crooked beam. Will never tell anybody which.'],
    was: ['Built it at {n}. There is one crooked beam in it, and everybody knows which.', 'It stood when {he} was {n}. {he} knocked before going in, the first time.', 'Built {his} own at {n}, and never again complained about anybody else\u2019s.'],
    no: ['It stayed a drawing. It was a very good drawing.', 'Never did. Helped with a great many others, and had a good eye for corners.'], dream: ['a door that opened without a sound, because {he} had hung it'], say: ['The window goes there. No. There.'], tell: '{p} has built a house from the ground up, and has been in and out of it eleven times since this morning.'
  };
  /* One such house at a time in every town. It takes the place of the one they live in now, so nobody has to sleep in between. */
  function startHouse(p, g) {
    var S = G.S, t = town(p), old = homeOf(p), it = old && bestHome(G.item(old.k)); if (!it || G.S.people.some(function (q) { return q.home === old.id && q !== p && q.goal && q.goal.m && q.goal.m.pr; }) || p.at || p.guest || (t.houseAt && G.since(t.houseAt) < 2.5) || S.projects.some(function (q) { return q.what === it.id; }) || S.projects.filter(function (q) { return !q.first; }).length > 1 || G.date().season === 3) return;
    var pr = { id: G.id(), what: it.id, by: p.id, first: false, since: S.tick, moved: S.tick, have: {}, stage: 'gather', site: null, spark: '', why: p.name + ' has always wanted to build one from the ground up.', toward: null, replace: old.id };
    S.projects.push(pr); g.m.pr = pr.id; g.m.w = 0; t.houseAt = S.tick;
  }
  var TRY = { gather: 'gathering', make: 'making things', cook: 'cooking', build: 'building', farm: 'the fields', hunt: 'hunting', fish: 'fishing', heal: 'looking after somebody', plant: 'planting', mend: 'mending', explore: 'finding the way', music: 'music', water: 'watering', wreck: 'taking things apart' };
  function kindOfWork(a) { return a.type === 'gather' ? (a.gain && a.gain.id === 'fish' ? 'fish' : 'gather') : a.type === 'make' ? (a.gain && (G.item(a.gain.id) || {}).food ? 'cook' : 'make') : a.type === 'care' ? 'heal' : TRY[a.type] ? a.type : null; }
  K.try = {
    icon: 'ui_question', w: 1.2, age: [11, 13, 20, 32], young: 1, suit: { curious: 0.6, playful: 0.3 }, need: 6,
    can: function () { return G.ownFolk().length >= 6 ? { words: 'to try every kind of work once' } : null; }, n: function (p, g) { return Math.min(1, (g.m.l || []).length / 9); }, gone: function (p) { return G.age(p) > 36; },
    saw: function (p, g, a) { var k = kindOfWork(a), l = g.m.l || (g.m.l = []); if (k && l.indexOf(k) < 0 && l.length < 9 && G.chance(Math.min(1, hour(true) * 1.6))) { l.push(k); g.x = TRY[k]; if (l.length >= 9) reach(p, g); } },
    pull: function (p, g, j, s) { var k = j.k === 'make' ? (s === 'cook' ? 'cook' : 'make') : s === 'hunt' || s === 'fish' ? s : j.k === 'gather' ? 'gather' : /^(sow|reap|tend)$/.test(j.k) ? 'farm' : j.k === 'finish' ? 'make' : j.k; return (g.m.l || []).indexOf(k) < 0 ? 15 : -4; },
    how: ['Asks whether {he} may have a go, whatever it is.', 'Stands in the way of everybody who is good at something.'], far: function (p, g) { var l = (g.m.l || []).map(function (k) { return TRY[k]; }); return !l.length ? 'Has only watched so far.' : l.length < 4 ? 'Has tried ' + G.list(l) + '.' : 'Has tried ' + num(l.length) + ' so far. The last one was ' + l[l.length - 1] + '.'; },
    got: ['Has tried all of it, some of it twice, because the first time did not count.', 'Knows now what everybody here does all day, and has stopped saying that it looks easy.', 'Was bad at most of it, and has never had a better year.'],
    was: ['Had tried everything by {n}, and always knew afterward who was only pretending.', 'Did all of it once by {n}. People were glad when it was over, and a little sorry.', 'Tried it all, and found that every kind of work has one hour that is beautiful.'],
    no: ['Got to {c} of them, and then one of them got {him}.', 'Tried a good many, and stayed with the one that let {him} sit down.'], dream: ['a wall full of tools, and every one of them fitted the hand'], say: ['Let me have a go. Only once.']
  };
  K.trees = {
    icon: 'nut', w: 1, age: [12, 20, 64, 80], suit: { careful: 0.4, kind: 0.2 }, holds: { earth: 0.9 }, need: 8,
    can: function () { return known('digging_stick') ? { words: 'to plant a hundred trees' } : null; }, n: function (p, g) { g.c = Math.min(100, g.m.t || 0); return Math.min(1, (g.m.t || 0) / 100); }, gone: function (p) { return G.age(p) > 86; },
    act: function () { var c = camp(), s = G.date().season < 3 && spot(c.x, c.y, 15, 13); return s && act('Planting a young tree', [go(s), ['craft', 36, G.toolFor('dig').id], ['do', 'planted'], end('planted')]); }, did: function (p, g) { K.trees.saw(p, g, { type: 'plant' }); },
    saw: function (p, g, a) { var n = a.type === 'plant' && planted(p, g); if (!n || !G.NODE[n.k].solid) return; g.m.t = Math.min(100, (g.m.t || 0) + Math.max(1, Math.round(Math.pow(G.today().passed, 0.66) * 0.9))); if (g.m.t >= 100) reach(p, g); }, pull: function (p, g, j) { return j.k === 'plant' ? 20 : 0; }, day: 1,
    how: ['Carries acorns in every pocket.', 'Never walks anywhere without a stick that is good for holes.', 'Looks at an empty slope the way others look at a full plate.'],
    far: function (p, g) { var n = g.m.t || 0; return n < 1 ? 'The first one is still in a pocket.' : n < 11 ? G.cap(num(n)) + ' so far. They are as high as a thumb.' : 'About ' + tens(n) + ' so far. The first ones give shade already.'; },
    got: ['That was number one hundred. Stood next to it for a while. It is as high as a thumb.', 'A hundred. Counted them again on the way home and got a hundred and two.', 'Planted the last one today, and tomorrow one more, because why not.'],
    was: ['The hundredth went into the ground when {he} was {n}. Some of them are taller than the houses now.', 'Got to a hundred at {n}, and did not stop.', 'There is a wood where {he} walked. Children think that it was always there.', 'Planted the last of them at {n}, and was seen talking to the first.'],
    no: ['Got to {c}. Nobody has ever complained about the missing ones.', 'Got to {c}. The children know the place, and have gone on counting.'], dream: ['a wood where every tree said good morning'], say: ['In fifty years somebody will sit here and not know why it is so nice.'], tell: '{p} has planted a hundred trees. The first ones already drop things on people.'
  };
  K.garden = {
    icon: 'flower', w: 1.7, age: [14, 26, 82, 95], suit: { careful: 0.3, kind: 0.4 }, holds: { earth: 0.6 }, need: 7,
    can: function (p) { return homeOf(p) && known('digging_stick') ? { words: 'to tend a garden' } : null; }, n: function (p, g) { return Math.min(1, (g.m.c || 0) * 0.45 + Math.min(0.55, (g.m.f || 0) / 5 * 0.55)); },
    act: function (p, g) { var s = byHome(p), d = G.date().season; if (!s || d === 3) return null; return d < 3 && G.chance(0.62) ? act('Planting flowers by the door', [go(s), ['craft', 34, G.toolFor('dig').id], ['do', 'planted'], end('planted')]) : make(s, 34, 'Watering the flowers by the door', 'step', 'ui_water'); },
    did: function (p, g, a) { if (a === 'planted' && planted(p, g)) g.m.f = (g.m.f || 0) + 1; step(p, g); }, saw: function (p, g, a) { if (a.type === 'plant' && planted(p, g)) g.m.f = (g.m.f || 0) + 1; }, pull: function (p, g, j) { return j.k === 'plant' ? 14 : j.k === 'water' ? 8 : 0; },
    how: ['Is out there before anybody else, talking to something green.', 'Knows what every leaf needs, and tells it.', 'Comes to supper with earth on both knees.'],
    far: function (p, g) { var n = g.m.f || 0; return n < 1 ? 'There is a patch by the door, and it is ready.' : n < 5 ? G.cap(num(n)) + (n === 1 ? ' thing is' : ' things are') + ' growing by the door, and ' + (p.sex === 'f' ? 'she' : 'he') + ' looks at ' + (n === 1 ? 'it' : 'them') + ' every morning.' : 'It is green from the door to the path.'; },
    got: ['Everything is in flower at once. Did nothing all morning but look.', 'Somebody stopped at the garden and asked what that one was called. Did not know, and said a name.', 'There are bees in it. Nobody invited them. That is how one knows.'],
    was: ['Had the garden from {n} on, and gave away more than {he} ate.', 'It was in flower when {he} was {n}, and in most summers after that.', 'People took the longer way in those years, because it went past {his} garden.', 'Had it by {n}. One could smell where {he} lived.', 'Got it to grow at {n}, and never told anybody that half of it had come by itself.'],
    no: ['There was a patch by the door with a few things in it, and all of them were doing well.', 'It never was quite a garden. The birds liked it.'], dream: ['a gate with flowers growing over it, and earth under every fingernail'], say: ['Something is coming up there. I did not plant that. Good.']
  };
  var FINE = ['gold_ring', 'shell_necklace', 'lyre', 'bell', 'glass_window', 'feather_bed', 'spectacles', 'lantern', 'camera', 'bicycle', 'radio', 'telephone', 'smartphone', 'board_game', 'toy'], OF_ALL = { feather_bed: 'to sleep in a feather bed', spectacles: 'to have spectacles, and see properly again', bicycle: 'to have a bicycle', glass_window: 'to have a window made of glass' };
  K.thing = {
    icon: 'gold_ring', w: 1.8, age: [12, 15, 60, 84], young: 0.6, suit: { playful: 0.4 }, holds: { own: 0.7 }, need: 4,
    can: function (p, a) { var l = FINE.filter(function (id) { return known(id) && mem(p).own !== id && (id !== 'spectacles' || a > 46) && (id !== 'toy' || a < 13); }), id = l.length && G.chance(0.85) ? G.pick(l) : null; return id ? { to: id, x: G.an(id), words: OF_ALL[id] || 'to have ' + G.an(id) } : mem(p).own === undefined ? { to: null, x: 'a stone', words: 'to have something beautiful' } : null; },
    n: function (p, g) { return Math.min(0.95, (g.m.c || 0) * 0.95); },
    act: function (p, g) { var id = g.to, b; if (!id) return make(water(p), 52, 'Looking for a stone with a line all the way around it', 'stone'); b = pile(); return (g.m.c || 0) >= 1 && stock(id) >= 1 ? act('Going to get ' + G.an(id), [go(b, 1), ['pose', 'work', 20], end('take')]) : stock(id) >= 1 ? act('Looking at ' + G.an(id), [go(b, 1), ['hold', 44, id], end('step')]) : sit(byFire(), 40, 'Thinking of ' + G.an(id), 'step'); },
    did: function (p, g, a) { if (a === 'take') { if (stock(g.to) < 1) return; G.addStock(g.to, -1); mem(p).own = g.to; reach(p, g); } else { step(p, g); if (a === 'stone' && g.m.c >= 1) { mem(p).own = 'stone'; reach(p, g); } } }, pull: function (p, g, j) { return g.to && j.k === 'make' && j.id === g.to ? 30 : 0; },
    how: ['Puts something aside for it, takes half of it back, and puts it aside again.', 'Goes past the stores a little more often than {he} needs to.', 'Would never say it out loud. Everybody knows.'],
    far: function (p, g) { return !g.to ? (g.n > 0.5 ? 'Has found several that were nearly right.' : 'Has only just begun to look down.') : g.n > 0.6 ? 'Has saved enough. It only has to be there.' : 'Has looked at one, and put it back.'; },
    got: ['It is {his} now. Took it out three times before supper.', 'Showed it to everybody, and then to a duck.', 'Is not doing anything with it. It is simply there, and that is what it is for.'],
    was: ['Got it at {n}, and never got used to it.', 'Had it from {n} on. {he} was careful with it in a way that made others careful, too.', 'Got it at {n}. It was of no use at all, {he} said, and that was what was so nice about it.'],
    no: ['Never had one. Said that looking at other people\u2019s costs nothing.', 'Always gave away what {he} had put aside for it.'], dream: ['something that shone and did not want anything'], say: ['It is of no use at all. That is what is so nice about it.']
  };
  K.fish = {
    icon: 'fish', w: 1.2, age: [11, 13, 74, 90], young: 0.9, suit: { careful: 0.3, playful: 0.4 }, need: 7, small: 1,
    can: function (p) { return G.toolFor('fish').id && mem(p).fish === undefined ? { words: 'to catch the one fish everybody talks about' } : null; }, n: function (p, g) { return Math.min(0.95, (g.m.c || 0) * 0.95); },
    act: function (p) { return act('Waiting for the big one', [go(water(p)), ['hold', 84, G.toolFor('fish').id || 'stick'], end('fish')]); }, did: function (p, g) { step(p, g, 0.7 + (p.skill.fish || 0) / 120); practice(p, 'fish', 3); if (g.m.c >= 1) { mem(p).fish = 1; reach(p, g); } }, saw: function (p, g, a) { if (a.gain && a.gain.id === 'fish') { step(p, g, 0.4); if (g.m.c >= 1) { mem(p).fish = 1; reach(p, g); } } }, pull: function (p, g, j, s) { return s === 'fish' ? 14 : 0; },
    how: ['Sits by the water so still that birds have begun to make plans.', 'Talks to it. It has begun to come closer when it hears that voice.', 'Tells everybody to be quiet, also when they are.'], far: function (p, g) { return g.n > 0.6 ? 'They know each other well by now.' : g.n > 0.25 ? 'Has seen it twice. It has seen ' + (p.sex === 'f' ? 'her' : 'him') + ', too.' : 'Has seen something move that was not a stone.'; },
    got: ['Caught it. It was as long as an arm, and looked at {him}, and {he} let it go again.', 'Caught it. Nobody was there. Has told everybody, and can see that they are only being polite.', 'It took half the morning and tasted of mud. Would not have missed it for anything.'],
    was: ['Caught it at {n}. With every year it grew a little.', 'Got it at {n}, and looked at the water differently afterward, like at a house where somebody has moved out.', 'Caught it at {n} and let it go. {he} said that the water would have been so empty.'],
    no: ['It is still down there.', 'Never did. By the end it would have been like catching a friend.'], dream: ['a very large eye under very still water'], say: ['Do not move. Do not think of anything with bones.']
  };
  K.supper = {
    icon: 'stew', w: 0.8, age: [18, 24, 74, 86], suit: { kind: 0.6, playful: 0.3 }, holds: { own: -0.5, open: 0.3 }, need: 4, day: 1,
    can: function (p) { return G.ownFolk().length >= 8 && G.built('campfire').length && known('roast') && mem(p).supper === undefined ? { words: 'to cook one supper for the whole town' } : null; },
    n: function (p, g) { return Math.min(0.9, (g.m.c || 0) * 0.9); },
    act: function (p, g, t) { var f = fire(), food, id; if (!f) return null; if ((g.m.c || 0) >= 1) { if (t < 110 || t > 230 || (G.S.meets || []).some(function (m) { return m.town === p.town; })) return null; food = 0; for (id in G.S.stock) food += ((G.item(id) || {}).food || 0) * G.S.stock[id]; return food < G.ownFolk().length * 60 ? null : act('Cooking for everybody', [go(pile(), 1), ['pose', 'work', 16], go(f, 1), ['craft', 70, 'stick'], end('cooked')]); } return t > 200 ? make(f && spot(f.x, f.y, 2, 1), 46, 'Trying something out in a pot', 'step', 'stick') : null; },
    did: function (p, g, a) { var f, m, id; if (a !== 'cooked') { step(p, g); return; } f = fire(); if (!f) return; practice(p, 'cook', 5); m = G.callMeeting(town(p), { kind: 'supper', how: 'sit', by: p.id, label: 'Eating what ' + p.name + ' has cooked', at: C.DUSK - 16, to: C.DUSK + 36 }); if (!m) { g.m.c = 0.8; return; } m.ask[p.id] = 1; id = first(['pie', 'stew', 'bread', 'cheese', 'flatbread', 'roast']); g.x = id ? lower(G.nameOf(id)) : 'soup'; g.m.day = G.date().days; g.m.who = 0; },
    daily: function (p, g) { var n = g.m.who || 0, t = town(p), all; if (g.m.day === undefined || g.m.day >= G.date().days) return; delete g.m.day; all = folk(t).filter(function (q) { return G.age(q) >= 14; }).length; g.c = n; if (n >= Math.max(5, all * 0.34)) { mem(p).supper = 1; reach(p, g); } else { g.m.c = 0.6; G.noteFeeling(p, 'goal', 'stew', (n ? G.cap(num(n)) + (n === 1 ? ' person came.' : ' people came.') : 'Nobody came.') + ' There was something else that evening. They ate for three days.'); } },
    how: ['Tastes everything twice, and asks people what their grandmother used to cook.', 'Has borrowed every large pot there is, and knows whose is whose.', 'Counts people in the evening, and then portions.'],
    far: function (p, g) { return g.n > 0.7 ? 'Has the pots, and knows what it will be. It has to be a day without rain.' : 'So far it has been enough for five, with six at the table.'; },
    got: ['{c} people came, which is more than there were bowls. Nobody left before it was dark.', 'Everybody ate, and for a while nobody said anything. That was the best part.', 'Somebody asked how {he} had made it. Does not know. Would like to know, too.'],
    was: ['Did it at {n}. {c} people came, and they still talk about the {x}.', 'Cooked for {c} people at {n}, and ate standing up.', 'Was {n}. There was nothing left at all, and {he} kept the empty pot like that for a day.', '{c} people sat down at one table, and {he} was {n} and for once had nothing to say.', 'Fed {c} people at {n}. Somebody fell asleep at the table, and that was the best compliment.'],
    no: ['Always cooked too much. It was a kind of practice.', 'It was always enough for whoever happened to come by.'], dream: ['a table so long that the other end was in the evening'], say: ['More salt. No. More people.'], tell: '{p} cooked supper for the whole town. {c} people came, and the pot was not washed because there was nothing in it.'
  };
  var PETS = ['Button', 'Crumb', 'Pebble', 'Nettle', 'Acorn', 'Tuft', 'Moss', 'Plum', 'Ember', 'Fig', 'Dot', 'Barley', 'Turnip', 'Old Man', 'Whisper', 'Bramble', 'Puddle', 'Soot', 'Radish', 'Thimble'], BEASTS = { rabbit: 'a wild rabbit', duck: 'a wild duck', goat: 'a wild goat', deer: 'a deer', boar: 'a boar' };
  function wild(p, k) { return best(G.S.animals.filter(function (a) { return a.k === k && !a.pet && G.dist(a.x, a.y, p.x, p.y) < 46 && G.seenAt(Math.floor(a.x), Math.floor(a.y)); }), function (a) { return -G.dist(a.x, a.y, p.x, p.y); }); }
  /* The ones that come to live with people have ways of their own, in js/29-herds.js: this only sees to it that it is this person who sits there. */
  function tamed(g) { return !!(G.tameGoal && G.HERDKINDS[g.to] && !BEASTS[g.to]); }
  G.on('beast', function (e) { var p = e.p, g = p && p.goal; if (e.what !== 'tamed' || !g || g.k !== 'tame' || g.done !== undefined || g.to !== e.b.k) return; g.y = e.b.name || 'the first one'; mem(p).pet = [e.b.id, g.y, e.b.k]; reach(p, g); });
  K.tame = {
    icon: 'feather', w: 1.5, age: [11, 12, 60, 82], young: 1, suit: { kind: 0.6, careful: 0.4 }, holds: { earth: 0.5 }, need: 5, small: 1, day: 1,
    can: function (p) { var one = G.tameWish && G.chance(0.6) ? G.tameWish(p) : null; if (one && !mem(p).pet) return { to: one.k, x: one.x, words: 'to tame ' + one.a };          // a wolf, a horse: js/29-herds.js
      var l = Object.keys(BEASTS).filter(function (k) { return (k !== 'boar' || p.trait.hardy > 0.6) && (k !== 'deer' || !G.tameWish) && wild(p, k); }), k = l.length ? G.pick(l) : null; return k && !mem(p).pet ? { to: k, x: lower(BEASTS[k]).replace(/^a (wild )?/, ''), words: 'to tame ' + BEASTS[k] } : null; },
    n: function (p, g) { var z = tamed(g) && G.tameJob(town(p)); return z ? (z.by === p.id ? Math.min(0.95, 0.1 + z.n * 0.8) : g.n || 0) : Math.min(0.95, (g.m.c || 0) * 0.95); },
    act: function (p, g, t) { if (tamed(g)) { G.tameGoal(p, g.to); return null; } var a = t < 320 && wild(p, g.to); return a ? act('Sitting very still, not far from ' + (g.to === 'deer' ? 'a deer' : 'a ' + g.x), [['stalk', a.id, 150], ['pose', 'sit', 60], end('sat', a.id)]) : null; },
    did: function (p, g, w, id) { var a = G.byId(G.S.animals, id), b, s; step(p, g); if (g.m.c < 1 || !a) return; b = homeOf(p); a.pet = p.id; a.name = G.pick(PETS); a.calm = 1e9; s = b && spot(b.x + b.w / 2, b.y + b.h, 5, 2); if (s) { a.hx = s.x; a.hy = s.y; } g.y = a.name; mem(p).pet = [a.id, a.name, a.k]; reach(p, g); },
    how: ['Sits in the grass with something to eat in an open hand, and does not move.', 'Has learned to walk without a sound, and frightens people with it.', 'Leaves something out every evening, a little closer to the house each time.'],
    far: function (p, g) { return g.n > 0.6 ? 'It takes what is lying next to ' + (p.sex === 'f' ? 'her' : 'him') + ', and stays to eat it.' : g.n > 0.25 ? 'It comes as near as ten steps now.' : 'It runs away, but not as far as before.'; },
    got: ['It came and ate out of {his} hand. Its name is {y}. It does not know that yet.', '{y} walked home behind {him}, as if that had been {y}\u2019s own idea.', 'Named it {y}. It does not answer to that, or to anything, but it stays.'],
    was: ['Had {y} from {n} on, a {x} that was afraid of everybody else.', '{y} followed {him} everywhere after that. {he} was {n}, and never alone on a walk again.', 'Tamed {y} at {n}. Or {y} had been watching, and decided.'],
    no: ['It never came nearer than three steps. {he} left something out for it every evening all the same.', 'They looked at each other for years. It was a kind of friendship.'], dream: ['something warm asleep on both feet'], say: ['If I look away, it looks at me.']
  };
  K.hunger = {
    icon: 'ui_food', w: 1.5, age: [12, 14, 56, 76], young: 0.8, suit: { careful: 0.6 }, holds: { earth: -0.3 }, need: 8,
    can: function (p) { var h = mem(p).hungry; return h !== undefined && G.since(h) < 7 ? { words: 'never to be hungry again' } : null; }, n: function (p, g) { var s = G.since(Math.max(mem(p).hungry || 0, g.since)); return Math.min(1, s / 5); },
    act: function () { return act('Counting the baskets', [go(pile(), 1), ['pose', 'think', 44], end('step')]); }, pull: function (p, g, j, s) { var it = j.id && G.item(j.id); return s === 'farm' || s === 'cook' || (it && it.food) ? 9 : 0; },
    how: ['Always has something to eat in one pocket, and never eats it.', 'Looks at the stores before going to bed, and once more after that.', 'Knows how many baskets there are. Nobody else knows how many baskets there are.'],
    far: function (p, g) { var s = G.since(mem(p).hungry || 0); return s < 1 ? 'Went to bed hungry not long ago.' : 'The last hungry day was ' + years(s) + ' ago. Still counts the baskets.'; },
    got: ['Noticed today that {he} had not counted the baskets for a whole season.', 'Gave away the piece in {his} pocket. It was hard as a stone anyway.', 'The stores are full, and have been full for years. Slept through the night.'],
    was: ['From {n} on the stores were full, and {he} stopped counting.', 'Was {n} when {he} noticed that it had been over for years.', 'Never was again. {he} still ate as if somebody might come.'],
    no: ['Counted the baskets to the end. There was always enough, and {he} never quite believed it.', 'There were lean years, and {he} always gave away the bigger half.'], dream: ['a shelf with no end, and all of it for supper'], say: ['There is enough. I will just look once more.']
  };

  /* ---------------------------------------------------------------- learning and art */
  K.read = {
    icon: 'writing', w: 1.6, age: [11, 13, 50, 78], young: 0.9, suit: { curious: 0.7 }, holds: { new: 0.4 }, need: 7,
    can: function (p) { return known('writing') && mem(p).read === undefined ? { words: 'to learn to read' } : null; }, n: function (p, g) { return mem(p).read !== undefined ? 1 : Math.min(0.97, g.m.c || 0); },
    act: function (p) { return act('Reading, with one finger', [go(byHome(p) || camp(), 1), ['hold', 66, tool(['book', 'writing']) || 'writing'], end('read')]); }, did: function (p, g) { practice(p, 'study', 6); step(p, g, G.built('school').length ? 1.4 : 1); if (g.m.c >= 1) { mem(p).read = G.S.tick; reach(p, g); } },
    how: ['Goes over the same line with one finger, every evening, and moves {his} lips.', 'Asks what it says there, wherever something says something.', 'Has learned the sign for goat, and finds it everywhere.'],
    far: function (p, g) { var n = Math.round(3 + g.n * 24); return n < 20 ? 'Knows ' + num(n) + ' signs, and mixes up two of them.' : 'Can read it out loud, as long as nobody hurries.'; },
    got: ['Read a whole line today, alone. It said that there were twelve goats. It was the best thing {he} had ever read.', 'Can read. Has read everything there is, twice. Most of it says what is in the jar.', 'Read something out to the others tonight, and nobody breathed.'],
    was: ['Learned it at {n}, and after that one always had to wait for {him}, because {he} stopped at every sign.', 'Could read at {n}, and read to anybody who sat still.', 'Was {n} when the signs began to talk. They never stopped again.'],
    no: ['The signs never kept still for {him}. Others read to {him}, and {he} remembered every word.', 'Knew the sign for goat to the end.'], dream: ['marks that spoke in somebody\u2019s voice'], say: ['That one is a goat. And that one is also a goat.']
  };
  function pupils(p) { return G.S.people.filter(function (q) { var a = G.age(q); return q.town === p.town && a >= 4 && a < 14 && q !== p; }); }
  K.teach = {
    icon: 'ui_book', w: 1.6, age: [22, 30, 76, 90], suit: { kind: 0.5, curious: 0.4 }, holds: { new: 0.3 }, need: 8,
    can: function (p) { return pupils(p).length >= 3 ? { words: 'to teach every child something' } : null; }, n: function (p, g) { var l = pupils(p), w = g.m.with || []; if (!l.length) return g.n || 0; g.c = l.filter(function (q) { return w.indexOf(q.id) >= 0; }).length; return w.length < 3 ? Math.min(0.6, g.c / l.length) : g.c / l.length; }, gone: function (p) { return !pupils(p).length; },
    act: function (p, g) { var w = g.m.with || [], q = best(G.folk().filter(function (o) { var a = G.age(o); return a >= 4 && a < 14 && w.indexOf(o.id) < 0 && nearBy(p, 34)(o) && talks(o); }), function (o) { return G.age(o) + G.rnd() * 4; }); return q && visit(p, q, 'Showing ' + q.name + ' how it is done', 'taught'); },
    did: function (p, g, a, id) { K.teach.taught(p, g, id); }, taught: function (p, g, id) { var q = person(id), w = g.m.with || (g.m.with = []); if (!q || G.age(q) >= 14 || w.indexOf(id) >= 0) return; practice(q, p.trade || p.gift, 6); p.need.joy = Math.min(100, p.need.joy + 6); if (!G.chance(Math.min(1, hour(true) * 1.5))) return; w.push(id); g.x = q.name; g.n = r3(K.teach.n(p, g)); if (g.n >= 1) reach(p, g); },
    saw: function (p, g, a) { if (a.type === 'talk' && a.talk && a.talk.topic === 'teach') K.teach.taught(p, g, a.with); },
    how: ['Cannot see a child with empty hands without putting something into them.', 'Answers every question, and then asks one back.', 'Always has two of everything along, one to do it and one to ruin.'],
    far: function (p, g) { var n = pupils(p).length, c = Math.min(n, g.c || 0); return !c ? 'So far they run away.' : G.cap(num(c)) + ' of ' + num(n) + ' so far. The last one was ' + (g.x || 'the quickest') + '.'; },
    got: ['There is no child here now that {he} has not shown something. Mostly knots.', 'The smallest one showed somebody else how to do it today. So that was the last one.', 'They have begun to correct {him}. So that is done.'],
    was: ['By {n} there was no child here that had not learned something from {him}.', 'Taught all of them, {he} was {n} by then, and learned three new words that {he} did not repeat.', 'Whoever ties a shoe here today ties it the way {he} did.'],
    no: ['Did not get to all of them. Those {he} got to are teaching the others.', 'There were always new ones. {he} said that this was the best thing about it.'], dream: ['a great many small hands, all making the same knot'], say: ['They think that I know all this. I only got there first.']
  };
  var MUSIC = ['bone_flute', 'drum', 'lyre'], CALL = { bone_flute: 'flute', drum: 'drum', lyre: 'lyre' }, ODD = { bone_flute: 'a door', drum: 'somebody moving house', lyre: 'a fence in the wind' };
  K.play = {
    icon: 'bone_flute', w: 1.8, age: [11, 12, 46, 72], young: 1, suit: { playful: 0.7 }, need: 6,
    can: function (p) { var l = MUSIC.filter(function (k) { return known(k) && stock(k) >= 1; }), k = l.length ? G.pick(l) : null; return k && mem(p).play === undefined ? { to: k, x: CALL[k], words: 'to play the ' + CALL[k] } : null; }, n: function (p, g) { return Math.min(0.97, g.m.c || 0); }, gone: function (p, g) { return !known(g.to); },
    act: function (p, g) { return stock(g.to) >= 1 ? act('Practicing the ' + g.x + ' where nobody can hear it', [go(lonely() || byFire(), 0), ['music', 60, g.to], end('step')]) : null; }, did: function (p, g) { practice(p, 'art', 7); step(p, g); if (g.m.c >= 1) { mem(p).play = g.to; reach(p, g); } },
    how: ['Practices behind the last house, where only the ducks can hear it.', 'Moves {his} fingers in {his} sleep.', 'Plays the easy part very well, and the hard part very quickly.'],
    far: function (p, g) { return g.n > 0.6 ? 'It sounds like a ' + g.x + ' now.' : g.n > 0.25 ? 'It sounds like ' + ODD[g.to] + ', but like the same one every time.' : 'So far it sounds like ' + ODD[g.to] + '.'; },
    got: ['Played a whole song without stopping. Somebody had been listening behind the wall, and clapped.', 'It came out right, from the first note to the last. Was so surprised that {he} did not play another one.', 'The ducks stayed today.'],
    was: ['Could do it at {n}. From then on one knew by the sound who was coming home.', 'Played it from {n} on, and mostly the sad ones, very cheerfully.', 'Was {n} when it stopped sounding like something else.'],
    no: ['It always sounded a little like something else. {he} played it anyway, and people came to like it.', 'Knew one song. It was a good one.'], dream: ['a tune that knew the way by itself'], say: ['Ta, ta, tum. No. Ta, tum, ta.']
  };
  K.dance = {
    icon: 'ui_note', w: 1.3, age: [14, 17, 60, 78], suit: { playful: 1 }, need: 6, late: 1,
    can: function (p) { var l = MUSIC.filter(function (k) { return known(k) && stock(k) >= 1; }), k = l.indexOf(mem(p).play) >= 0 ? mem(p).play : l[0]; return k && (mem(p).play || p.skill.art > 30) && G.ownFolk().length >= 7 && mem(p).dance === undefined ? { to: k, x: CALL[k], words: 'to play until everybody dances' } : null; }, n: function (p, g) { return Math.min(0.95, (g.m.c || 0) * 0.95); }, gone: function (p, g) { return !known(g.to); },
    act: function (p, g, t) { return t > 262 && stock(g.to) >= 1 ? act('Playing for the others', [go(byFire() || camp(), 1), ['music', 84, g.to], end('played')]) : null; },
    did: function (p, g) { var l = G.folk().filter(function (q) { return nearBy(p, 8)(q) && !q.in && q.pose !== 'sleep' && G.age(q) >= 3; }), n = 0; practice(p, 'art', 5); step(p, g, 0.35 + Math.min(1.1, l.length * 0.2)); if (g.m.c < 1 || l.length < 3) return; l.forEach(function (q) { if (talks(q)) { G.release(q); q.act = act('Dancing', [['pose', 'dance', 54], ['do', 'enjoyed', 24]]); n++; } }); mem(p).dance = 1; g.c = Math.max(3, n); g.y = l[0].name; reach(p, g); },
    how: ['Watches feet while playing. So far one of them has moved.', 'Plays the fast ones slower and the slow ones faster, to see what happens.'], far: function (p, g) { return g.n > 0.6 ? 'Last time two of them got up. To get more wood, but they got up in time to the music.' : 'They listen. Somebody nods.'; },
    got: ['They danced. Even {y} danced, and {y} does not dance.', 'Could not stop playing, because they would not stop dancing. Has a blister and is very happy.', 'First it was one foot. Then it was {c} people. Nearly dropped the {x}.'],
    was: ['They all danced, when {he} was {n}. People still know which song it was.', 'Got them to dance at {n}. {y} says that it was only the cold.', 'Was {n}. Afterward everybody was out of breath, and nobody went home.'],
    no: ['They listened, and some of them looked away for a moment. Nobody ever danced.', 'One foot moved, now and then. {he} always saw it.'], dream: ['a floor full of feet, and every one of them right'], say: ['There. That foot. I saw it.'], tell: '{p} played by the fire until {c} people were dancing who had only come to get warm.'
  };
  K.stars = {
    icon: 'ui_star', w: 1.5, age: [11, 13, 70, 92], young: 0.8, suit: { curious: 0.9, careful: 0.2 }, holds: { sky: 0.2 }, need: 8, late: 1,
    can: function (p) { return mem(p).stars === undefined ? { words: 'to understand the stars' } : null; }, n: function (p, g) { return Math.min(0.97, g.m.c || 0); },
    act: function (p, g, t) { var c = camp(), s = t > 300 && G.S.sky.kind === 'clear' && (G.built('standing_stones')[0] || G.built('star_tower')[0]), q = t > 300 && G.S.sky.kind === 'clear' && (s && !Array.isArray(s) ? spot(s.x + s.w / 2, s.y + s.h, 3, 1) : spot(c.x, c.y, 5, 8)); return q ? act('Learning the stars', [go(q), ['stars', 92], end('stars')]) : null; },
    did: function (p, g) { practice(p, 'study', 5); if (G.wonder) G.wonder(p, 'stars', 6); step(p, g, known('star_tower') ? 1.5 : known('standing_stones') ? 1.2 : 1); if (g.m.c >= 1) { mem(p).stars = 1; reach(p, g); } }, saw: function (p, g, a) { if (a.type === 'stars') { step(p, g, 0.4); if (g.m.c >= 1) { mem(p).stars = 1; reach(p, g); } } },
    how: ['Lies in the grass at night with one eye closed and a stick pointing up.', 'Has given names to the bright ones, and is not sure whether they like it.', 'Goes out once more before going to bed, to see whether they are all still there.'],
    far: function (p, g) { return g.n > 0.66 ? 'Has found out that a few of them wander, and has begun to keep a list.' : g.n > 0.3 ? 'Knows that all of them go around, and one stays.' : 'There are a great many. That much is certain.'; },
    got: ['Knew tonight, an hour before it happened, where that one would come up. It came up there.', 'It is not the stars that turn. Sat down, to be on the safe side.', 'Told the others when the longest night would be. They looked at {him} as if {he} had made it.'],
    was: ['Understood it at {n}, or most of it. {he} said that the rest was the best part.', 'Could tell from {n} on, by looking up, what day it was. Down here it helped nobody.', 'Was {n}. After that {he} was never lost at night, and rarely on time in the morning.', 'Knew them all by {n}, and greeted them in the right order.', 'At {n} {he} stopped asking who had lit them, and began to ask how far.'],
    no: ['Never understood them. Said that this was the best thing about them.', 'Got as far as the one that stays.'], dream: ['the stars explaining themselves, one after the other'], say: ['That one was over there yesterday. Who moves them?']
  };
  var SONGS = ['The Crooked Basket', 'Three Ducks and a Half', 'Not Before Breakfast', 'The River Took My Shoe', 'Who Ate the Last Fig', 'Slow Goat', 'The Moon Came Late', 'My Other Shoe', 'Nobody Knocked', 'The Long Way Home', 'Rain in the Soup', 'Seven Hungry Birds', 'Tell the Hazel Tree', 'The Door That Would Not Close', 'Somebody Has My Spoon', 'Two Hills Over', 'The Wind Has No Manners', 'Grandmother\u2019s Boat'];
  K.song = {
    icon: 'ui_note', w: 1.3, age: [13, 17, 70, 86], suit: { playful: 0.8, curious: 0.2 }, need: 4,
    can: function (p) { var S = G.S, l; if (mem(p).song || G.ownFolk().length < 5) return null; l = SONGS.filter(function (s) { return !S.people.some(function (q) { return (q.goal && q.goal.x === s) || (q.mem && q.mem.song === s); }); }); return { words: 'to make a song that others sing', x: G.pick(l.length ? l : SONGS) }; },
    n: function (p, g) { return (g.m.c || 0) < 1 ? (g.m.c || 0) * 0.4 : Math.min(1, 0.4 + (g.m.with || []).length * 0.15); },
    act: function (p, g) { var w = g.m.with || [], q; if ((g.m.c || 0) < 1) return sit(byHome(p), 50, 'Humming the same four notes', 'step', 'stand'); q = best(G.folk().filter(function (o) { return G.age(o) >= 4 && w.indexOf(o.id) < 0 && nearBy(p, 32)(o) && talks(o); }), function (o) { return bond(p, o) * 0.3 + G.rnd() * 30; }); return q && act('Singing \u201c' + g.x + '\u201d to ' + q.name, [['meet', q.id], ['pose', 'dance', 40], end('sung', q.id)], { with: q.id }); },
    did: function (p, g, a, id) { var q = person(id), w; practice(p, 'art', 5); if (a !== 'sung') { step(p, g); return; } w = g.m.with || (g.m.with = []); if (!q || !G.chance(Math.min(0.95, (0.4 + (p.skill.art || 0) / 150 + q.trait.playful * 0.3) * hour(true) * 1.4))) return; w.push(id); g.c = w.length; g.y = q.name; if (w.length >= 4) { mem(p).song = g.x; reach(p, g); } },
    how: ['Hums the same four notes all day, and shakes {his} head at the third.', 'Asks people to say something, and writes a tune under it.'], far: function (p, g) { var n = (g.m.with || []).length; return (g.m.c || 0) < 1 ? 'The beginning is good. It has a beginning.' : 'It is called \u201c' + g.x + '\u201d. ' + (n ? G.cap(num(n)) + (n === 1 ? ' person hums' : ' people hum') + ' it.' : 'Nobody hums it yet.'); },
    got: ['Heard somebody sing \u201c{x}\u201d on the way to the water, and it was somebody who had no idea who made it.', 'The children sing \u201c{x}\u201d with other words. They are better.', '{y} could not get \u201c{x}\u201d out of {y}\u2019s head and was quite rude about it.'],
    was: ['Made \u201c{x}\u201d at {n}. They still sing it, with the wrong words.', 'It was \u201c{x}\u201d, and {he} was {n}. Everybody here knows the first line.', 'Was {n} when people began to hum \u201c{x}\u201d. {he} pretended not to notice.'],
    no: ['\u201c{x}\u201d was never quite finished. One person here still knows how it goes.', 'It was always missing one line. {he} hummed that part.'], dream: ['a tune with the end first'], say: ['Mm, mm, mm. And then it should go down. Or up.'], tell: '\u201c{x}\u201d is what they hum here now. {p} made it, and denies it.'
  };

  /* ---------------------------------------------------------------- living with the others */
  K.lead = {
    icon: 'rule_leader', w: 1, age: [18, 26, 56, 74], suit: { hardy: 0.5, playful: 0.2 }, holds: { free: -0.4 }, need: 10,
    can: function (p) { var r = town(p).rule; return r && r.kind !== 'circle' && r.head !== p.id && !p.guest ? { words: 'to have the last word one day' } : null; },
    n: function (p, g) { var t = town(p), r = t.rule, l, i, h; if (!r) return 0.1; if (r.head === p.id) return 1; h = person(r.head); g.y = h ? h.name : null; l = G.politics.trusted(t); i = l.indexOf(p); return i < 0 ? 0.1 : r3(0.92 * (1 - Math.min(1, i / Math.min(l.length, 16)))); }, gone: function (p) { return G.age(p) > 77; },
    act: function (p) { var q = best(G.folk().filter(function (o) { return G.age(o) >= 16 && nearBy(p, 30)(o) && talks(o); }), function (o) { return G.rnd() * 20 - bond(p, o); }); return q && visit(p, q, 'Asking ' + q.name + ' how things are', 'friend', true); }, did: function (p, g, a, id) { var q = person(id); if (q) G.bond(p, q, 5 * hour(true)); },
    how: ['Knows who has fallen out with whom, and has been to see both.', 'Listens longer than anybody would like to, and then says one sentence.', 'Stands a little to the side when something is decided, where everybody can see {him}.'],
    far: function (p, g) { return g.n > 0.7 ? 'When ' + (p.sex === 'f' ? 'she' : 'he') + ' says something, people nod before ' + (p.sex === 'f' ? 'she' : 'he') + ' has finished.' : g.n > 0.35 ? 'People ask ' + (p.sex === 'f' ? 'her' : 'him') + ' sometimes.' + (g.y ? ' They ask ' + g.y + ' first.' : '') : 'Nobody has asked so far. The answers are ready.'; },
    got: ['They asked {him}. Said yes, and lay awake all night.', 'Has the last word now. So far it has mostly been about ditches.', 'Everybody looked at {him} today, and waited. It is quieter up there than one thinks.'],
    was: ['Had it at {n}. Said later that it had been mostly listening.', 'Was {n} when they asked. {he} did it well, and slept badly.', 'Got it at {n}, and found out that the last word is the one nobody thanks you for.'],
    no: ['Nobody ever asked. {he} always knew what should have been done, and said so, afterward.', 'It was always somebody else. {he} stood behind them, and that counted, too.'], dream: ['a chair that had been standing empty for a long time, and fitted'], say: ['I would have done that differently. I would have started with the ditch.']
  };
  /* Could this become a law in a town now? The same rules as in js/49-laws.js. */
  var STEP = { elders: 1, circle: 2, leader: 2, house: 2, keepers: 2, strong: 2, crafts: 3, council: 3, votes: 4 };
  function lawOpen(id, t) { var l = G.LAW[id], S = G.S; return !!t.rule && !(G.law(id, t) || (l.towns && S.towns.length < 2) || (l.war && !(S.wars || []).some(function (w) { return (w.a === t.id || w.b === t.id) && w.fights; })) || (l.rule && STEP[t.rule.kind] < l.rule) || (l.needs || []).some(function (q) { return !known(q, t); }) || ((t.rule.no || {})[id] || 0) > G.cal() || (l.not || []).some(function (q) { return G.law(q, t); }) || (l.when && !l.when(t))); }
  K.law = {
    icon: 'ui_scroll', w: 1.2, age: [18, 26, 72, 86], suit: { careful: 0.4, kind: 0.3 }, need: 5,
    can: function (p) { var t = town(p), v = G.idealsOf(p), l, id; if (!t.rule || p.guest || t.rule.laws.length > 15) return null; l = Object.keys(G.LAW).filter(function (k) { return lawOpen(k, t) && G.like(v, G.spiritOf({ id: k })) > 0.16; }); id = l.length ? best(l, function (k) { return G.like(v, G.spiritOf({ id: k })) + G.rnd() * 0.5; }) : null; return id ? { to: id, x: G.politics.lawName({ id: id }), words: 'to see a law made: ' + G.politics.lawName({ id: id }) } : null; },
    n: function (p, g) { return G.law(g.to, town(p)) ? 1 : Math.min(0.9, (g.m.c || 0) * 0.9); }, gone: function (p, g) { return (g.m.no || 0) >= 3 || !town(p).rule; },
    act: function (p, g) { var q = best(G.folk().filter(function (o) { return G.age(o) >= 16 && nearBy(p, 30)(o) && talks(o); }), function () { return G.rnd(); }); return q && visit(p, q, 'Saying it to ' + q.name + ', too', 'step'); },
    /* When enough have heard it, it comes before the town, in place of what somebody else would have asked for that year. */
    daily: function (p, g) { var t = town(p), P = G.politics, v, law; if ((g.m.c || 0) < 1 || p.at || p.guest || !t.rule || !lawOpen(g.to, t) || (t.lawAt && G.since(t.lawAt) < 0.6) || !G.rare(0.4)) return; t.lawAt = G.S.tick; v = P.put(t, p, { id: g.to }, 1, G.LAW[g.to].want, null, folk(t).filter(function (q) { return bond(p, q) > 34; }).map(function (q) { return q.id; }));
      if (v.ok) { law = P.enact(t, { id: g.to }, p); G.log('law', fill('{p} had wanted it for {y}, and brought it before {t}. ', p, { y: years(G.since(g.since)), t: low(t.name) }) + v.how + 'It is a law in ' + low(t.name) + ' now: ' + g.x + '.', { who: [p.id] }); G.emit('law', { town: t, law: G.lawOf(law), by: p }); reach(p, g, 1); } else { g.m.no = (g.m.no || 0) + 1; g.m.c = 0.5; G.log('law', fill('{p} had wanted it for {y}, and brought it before {t}: {x}. ', p, { y: years(G.since(g.since)), t: low(t.name), x: g.x }) + v.how + 'Not this time.', { who: [p.id] }); } },
    how: ['Says it at every fire. People have begun to say it along.', 'Has an answer to every \u201cbut\u201d, and collects new ones.', 'Knows exactly who would raise a hand, and who would only scratch.'],
    far: function (p, g) { return g.m.no ? 'It has come before the others ' + (g.m.no === 1 ? 'once' : 'twice') + '. They said: not now.' : g.n > 0.6 ? 'Quite a few nod by now. It will have to come before the others.' : 'The others say that it is late.'; },
    got: ['It is a law now. Said it once more on the way home, to hear how it sounds.', 'They all have to do it now. Hopes that it was a good idea.', 'It is so, from today on. Nobody made a face. One or two did.'],
    was: ['It became a law when {he} was {n}. People think it was always like that.', 'Got it at {n}, and kept to it more strictly than anybody.', 'It was made at {n}. {he} explained it to every child, whether the child had asked or not.'],
    no: ['They never made it. {he} lived by it alone, and that is also something.', 'Not now, they said. {he} wrote it down for later.'], dream: ['a stone with words on it, and everybody nodding while they read'], say: ['It would be so simple, if everybody did it.']
  };
  K.found = {
    icon: 'ui_town', w: 1, age: [17, 20, 38, 47], suit: { curious: 0.6, hardy: 0.6 }, holds: { free: 0.3, new: 0.3 }, need: 6, seldom: 1,
    can: function (p) { return G.S.towns.length < G.MOST_TOWNS && G.ownFolk().length >= 16 && mem(p).found === undefined ? { words: 'to found a town' } : null; }, n: function (p, g) { var t = p.at && G.trip(p.at); return mem(p).found !== undefined ? 1 : t && t.why === 'settle' ? 0.8 : Math.min(0.5, (g.m.c || 0) * 0.5); }, gone: function (p) { return G.age(p) > 50 || G.S.towns.length >= G.MOST_TOWNS; },
    act: function () { var c = camp(); return sit(spot(c.x, c.y, 8, 16), 52, 'Looking at an empty meadow', 'step', 'stand'); },
    how: ['Looks at every empty meadow as if there were a street in it.', 'Has the name already, and will not tell it.', 'Keeps one of every seed in a small bag, dry.'], far: function (p, g) { return p.at ? 'Has left. The bag with the seeds is around ' + (p.sex === 'f' ? 'her' : 'his') + ' neck.' : g.n > 0.35 ? 'Has asked who would come along. Four people said yes, and one of them meant it.' : 'It has a name already. It has no houses.'; },
    got: ['Put down the bundle and said: here. And then it was a town.', 'The first night there. No roof, no wall, and everybody slept like stones.', 'Drove the first post into the ground. It is not straight, and it stays.'],
    was: ['Was one of those who put down their bundles there, at {n}. {he} knew every house by its first stone.', 'Founded it at {n}, with the others. The name was {his} idea, but {he} never said so.', 'Was {n}, and there was nothing there but grass. {he} never got tired of saying it.'],
    no: ['Never left. There is a corner of the meadow that people call {his} town, and it has one bench.', 'Others went. {he} stood at the edge and waved, and kept the bag with the seeds.'], dream: ['a street of grass, with doors along it'], say: ['The well would go there. And there somebody could bake.']
  };
  K.bring = {
    icon: 'ui_peace', w: 1.1, age: [16, 24, 72, 86], suit: { kind: 0.6 }, holds: { open: 0.6, peace: 0.6 }, need: 5, seldom: 1,
    can: function (p) { var t = town(p), o = best(G.S.towns.filter(function (q) { var i = q !== t && G.tie(t, q); return i && !i.war && (i.warmth < 64 || i.row); }), function (q) { return -G.tie(t, q).warmth + G.rnd() * 20; }); return o && !p.guest ? { to: o.id, x: low(o.name), y: low(t.name), words: 'to bring ' + low(t.name) + ' and ' + low(o.name) + ' together' } : null; },
    n: function (p, g) { var o = G.byId(G.S.towns, g.to), i, a; if (!o || o.id === p.town) return g.n || 0; i = G.tie(town(p), o); if (g.m.w === undefined) { g.m.w = Math.round(i.warmth); g.m.p = i.pacts.length; } a = Math.max(66, g.m.w + 12); return i.war || i.row ? 0.1 : (i.warmth >= a || i.pacts.length > g.m.p) && (g.m.c || 0) > 0.4 ? 1 : G.clamp(0.1 + (i.warmth - g.m.w) / (a - g.m.w) * 0.8, 0.05, 0.95); }, gone: function (p, g) { return !G.byId(G.S.towns, g.to); },
    act: function (p, g) { return G.byId(G.S.towns, g.to) ? sit(byFire(), 52, 'Telling the others about ' + g.x, 'word', 'talk') : null; }, did: function (p, g) { var o = G.byId(G.S.towns, g.to); step(p, g); if (o && o.id !== p.town) G.politics.warm(G.tie(town(p), o), 3 * hour()); },
    road: function (p, g) { var o = G.byId(G.S.towns, g.to); return o ? { to: o.id } : null; },
    how: ['Talks about the people of {x} as if they were cousins who are late.', 'Learns their songs, and sings them here.', 'Has invited somebody from {x} to supper. It is a long way to supper.'], far: function (p, g) { var o = G.byId(G.S.towns, g.to), t = town(p), w = o && o !== t && G.tieWord ? G.tieWord(G.tie(t, o)) : ''; return w ? 'How they stand with each other today: ' + lower(w) + '.' : 'It is a long way.'; },
    got: ['Somebody from {x} sat at the fire tonight, and nobody asked why.', 'They laughed about the same thing today, here and in {x}. It took a day for word of it to arrive.', 'Heard somebody say \u201cour friends in {x}\u201d. It was somebody who used to say something else.'],
    was: ['They were friends by the time {he} was {n}. {he} said that somebody only had to begin.', 'Saw it at {n}. After that there were always two songs at every feast.', 'Had a cup of {his} own in {x} from {n} on.'],
    no: ['They never came quite so close. {he} knew people in both, and that was a kind of bridge.', 'It is still a long way to {x}. {he} walked it more often than anybody.'], dream: ['two fires, one here and one in {x}, answering each other'], say: ['They are just like us. That is what everybody has against them.']
  };
  K.endwar = {
    icon: 'ui_peace', w: 0, age: [12, 14, 90, 99], suit: { kind: 0.4 }, holds: { peace: 0.8 }, need: 6,
    can: function (p) { var i = G.warOf(town(p)), w = i && i.war; return w ? { to: w.id, x: w.name, words: 'to see the war end' } : null; }, n: function (p, g) { var i = G.warOf(town(p)); return i && i.war && i.war.id === g.to ? Math.min(0.9, 0.2 + (i.war.tired[p.town] || 0) / 160) : 1; },
    act: function () { return sit(edge(), 50, 'Listening whether it is quiet', 'peace', 'stand'); }, did: function (p, g) { p.heart = { k: 'peace', until: G.S.tick + DAY * 10 }; step(p, g); },
    how: ['Stands at the edge of town in the evening and listens whether it is quiet.', 'Asks everybody who still wants this to raise a hand.'], far: function (p, g) { return g.n > 0.6 ? 'Everybody is tired of it. That is how it ends, usually.' : 'It is still going on. Nobody can say exactly what about.'; },
    got: ['It is over. Went outside and did nothing there for a long time.', 'It is over. Somebody laughed on the street, and nobody turned around.', 'It is over. Slept until noon, like everybody.'], was: ['It was over when {he} was {n}. {he} kept the white cloth.', 'Saw the end of it at {n}, and never again said a word against a boring evening.', 'It ended. {he} was {n}, and planted beans.'],
    no: ['It was still going on. It ended later, and somebody said {his} name that day.'], dream: ['a gate that had forgotten how to close'], say: ['It is very quiet. Is it that kind of quiet, or the other kind?']
  };
  /* Somebody who is ill, and nobody is on the way yet. */
  function patient(p) { return stock('herb_remedy') >= 1 && best(G.folk().filter(function (o) { return o.sick && !o.helped && o !== p && !G.folk().some(function (r) { return r !== p && r.act && r.act.at === o.id; }); }), function (o) { return -o.health; }) || null; }
  K.heal = {
    icon: 'herb_remedy', w: 1.6, age: [14, 18, 74, 86], suit: { kind: 1 }, holds: { own: -0.3 }, need: 8,
    can: function () { return known('herb_remedy') && G.ownFolk().length >= 10 ? { to: 2, words: 'to heal people' } : null; }, n: function (p, g) { return Math.min(1, (g.m.h || 0) / g.to); },
    act: function (p, g) { var q = patient(p), b, n; if (!q && p.hour === G.date().days) return null; if (q) { b = q.in && G.byId(G.S.builds, q.in); return act('Bringing a remedy to ' + q.name, [go(pile(), 1), ['do', 'takeRemedy'], b ? go(b, 1) : ['go', Math.floor(q.x), Math.floor(q.y), 1, 1, 1], ['pose', 'talk', 24], ['do', 'healed', q.id]], { type: 'heal', at: q.id }); } n = G.nearestNode('herb', p.x, p.y, {}); return n && act('Smelling at every leaf', [['go', n.x, n.y, 1, 1, 1], ['pose', 'work', 36], end('herb')]); },
    did: function (p) { practice(p, 'care', 5); }, saw: function (p, g, a) { var q = a.type === 'heal' && person(a.at); if (!q) return; g.m.h = (g.m.h || 0) + 1; g.x = q.name; if (g.m.h >= g.to) reach(p, g); }, always: patient, pull: function (p, g, j, s) { return j.id === 'herb' ? 14 : j.id === 'herb_remedy' ? 16 : 0; },
    how: ['Smells at every leaf on the way home.', 'Goes in where others stop at the door.', 'Asks people how they are, and waits for the answer.'], far: function (p, g) { var n = g.m.h || 0; return n ? G.cap(num(n)) + (n === 1 ? ' person' : ' people') + ' so far. The last one was ' + g.x + '.' : 'Nobody has needed it so far, which is good, of course.'; },
    got: ['{x} is up again, and nobody talks about it. That is how it should be.', 'Sat with {x} until the fever was gone. Then went home and slept with both shoes on.', '{x} said thank you, and brought eggs. Has stopped counting. People, not eggs.'],
    was: ['Had brought {x} through by {n}, and others before. After that nobody else was asked.', 'Was {n} when people began to send for {him} at night. {he} always went.', 'Healed more people than {he} would admit. {he} was {n} when somebody first called it that.'],
    no: ['Knew every leaf by name. People were healthy, and {he} did not mind.', 'Helped where {he} could. Not everything has a leaf.'], dream: ['a room full of sleeping people, all of them breathing'], say: ['That leaf smells like something. Something useful.']
  };
  var TALES = ['the goose', 'the night on the roof', 'the broken ladder', 'the duck and the hat', 'the winter with the wet wood', 'the bear that was a bush', 'the longest soup', 'the wrong wedding', 'the goat in the boat', 'the flood and the table', 'the borrowed shoes', 'the summer without bread'];
  K.remembered = {
    icon: 'memorial', w: 1.5, age: [44, 56, 88, 99], suit: { playful: 0.4 }, need: 6,
    can: function (p) { return { words: 'to be remembered', x: steady(TALES, p.id, 9) }; }, n: function (p, g) { return Math.min(1, (g.m.with || []).length / 5); },
    act: function (p, g) { var w = g.m.with || [], q = best(G.folk().filter(function (o) { var a = G.age(o); return a >= 5 && a < 30 && w.indexOf(o.id) < 0 && nearBy(p, 34)(o) && talks(o); }), function (o) { return G.rnd() * 20 - G.age(o); }); return q && visit(p, q, 'Telling ' + q.name + ' the one about ' + g.x, 'told'); },
    did: function (p, g, a, id) { var w = g.m.with || (g.m.with = []), q = person(id); if (!q || w.indexOf(id) >= 0 || !G.chance(Math.min(1, hour(true) * 1.5))) return; w.push(id); g.y = q.name; g.c = w.length; if (w.length >= 5) reach(p, g); },
    how: ['Tells the young ones how it was, and leaves out the dull parts.', 'Tells the one about {x} to anybody who sits down.', 'Has scratched {his} name somewhere, and shows it to nobody.'], far: function (p, g) { var n = (g.m.with || []).length; return n ? G.cap(num(n)) + ' young ' + (n === 1 ? 'person' : 'people') + ' can tell the one about ' + g.x + ' by now.' : 'Nobody here can tell the one about ' + g.x + ' yet.'; },
    got: ['Heard a child tell the one about {x}. Half of it was wrong, and it was the better half.', '{y} told {him} the one about {x} today, and did not know whom it was about.', 'They say \u201cas with {x}\u201d now, when something goes wrong in a good way.'],
    was: ['They still tell the one about {x}.', 'Five children could tell the one about {x} when {he} was {n}, each of them differently.', 'Is remembered. Mostly for {x}, but still.'],
    no: ['You are reading this, so it has worked so far.', 'The one about {x} is a little shorter every time somebody tells it. It is still told.'], dream: ['somebody not yet born, laughing about {x}'], say: ['Did I ever tell you about {x}?']
  };

  /* ---------------------------------------------------------------- quiet ones */
  function creed(p) { return p.faith ? G.byId(G.S.faiths || [], p.faith.id) : null; }
  K.faith = {
    icon: 'sy_star', w: 1.6, age: [14, 18, 86, 99], suit: { kind: 0.3 }, holds: { sky: 1 }, need: 7,
    can: function (p) { var f = creed(p); return f && p.faith.depth > 22 ? { to: f.id, x: f.name, words: 'to live up to ' + low(f.name) } : null; }, n: function (p, g) { return Math.min(1, g.m.c || 0); }, gone: function (p, g) { return !p.faith || p.faith.id !== g.to; }, lost: 'changed',
    act: function (p, g) { var f = creed(p), b = f && f.place && G.byId(G.S.builds, f.place), s = b && b.town === p.town ? spot(b.x + b.w / 2, b.y + b.h + 1, 2) : lonely(); return s && act('Sitting there after the others have gone', [go(s), ['rite', 'sit', 74], end('sat')]); }, did: function (p, g) { if (p.faith) p.faith.depth = Math.round(Math.min(100, p.faith.depth + 2.4 * hour(true)) * 10) / 10; step(p, g, (p.doubt || 0) > 60 ? 0.4 : 1); }, saw: function (p, g, a) { if (a.type === 'rite') step(p, g, 0.4); },
    how: ['Sits there longer than the others, after the others have gone.', 'Tries to do it on ordinary days, too, which is harder.', 'Asks one question every evening, and has stopped waiting for the answer.'], far: function (p, g) { return (p.doubt || 0) > 60 ? 'Is full of doubt at the moment. The others say that this is part of it.' : g.n > 0.6 ? 'It has become quieter in there.' : 'Knows all the words. The words are the easy part.'; },
    got: ['Sat there alone this morning and did not ask for anything.', 'It was very quiet, and it was not empty.', 'Stopped looking for it for a moment, and there it was.'], was: ['Found it at {n}, on an ordinary day, while washing a bowl.', 'Was {n}. {he} never talked about it much. One could see it.', 'At {n} it was simply there. {he} went on fetching water.', 'Got there at {n}, and needed fewer words after that.', 'It took until {n}, and then it fitted like an old shoe.'],
    no: ['Was never quite sure. Went every time.', 'Asked to the end, and was not unhappy about it.'], dream: ['a door in the evening sky, a little open'], say: ['I will just sit here a moment longer.']
  };
  K.peace = {
    icon: 'ui_rest', w: 1.1, age: [26, 38, 86, 99], suit: { playful: -0.8, kind: -0.2 }, holds: { free: 0.3 }, need: 4,
    can: function () { return G.ownFolk().length >= 9 ? { words: 'to be left in peace' } : null; }, n: function (p, g) { return Math.min(1, g.m.c || 0); },
    act: function () { return sit(lonely(), 96, 'Sitting where nobody else sits', 'step'); },
    how: ['Has found a place behind the stores where nobody looks.', 'Says \u201cin a moment\u201d, and goes out by the other side.', 'Has hung something on the door that is supposed to mean not now.'], far: function (p, g) { return g.n > 0.5 ? 'Managed nearly a whole evening, last time.' : 'Somebody always knocks. They mean well.'; },
    got: ['Nobody came all evening. After a while went to see where they were.', 'Sat alone until dark. It was exactly as good as {he} had thought.', 'Told everybody to leave {him} in peace, and then had them all over to explain it.'], was: ['Had it at {n}, for a whole season. Then {he} asked the neighbors over.', 'Got it at {n}. {he} said that it is best when one can hear the others from there.', 'Was {n}. After that people knocked more softly.'],
    no: ['Somebody always knocked. {he} always opened.', 'Never had an hour alone. {he} complained about it to a full table.'], dream: ['an island with one chair on it'], say: ['If I do not move, they may think that I am a bush.']
  };
  K.nothing = {
    icon: 'ui_sun', w: 1.3, age: [18, 28, 80, 95], suit: { playful: 0.4, careful: 0.2, hardy: -0.4 }, holds: { earth: 0.5 }, need: 3, day: 1,
    can: function (p) { return mem(p).idle === undefined ? { words: 'to do nothing for a whole day' } : null; }, n: function (p, g) { return Math.min(0.9, (g.m.c || 0) * 0.9); },
    /* First it is put off. Then one morning comes a day on which it might really happen, unless somebody needs something. */
    act: function (p, g, t) { var c = camp(), d = G.date().days, s; if (g.m.day === d) { s = t < C.DUSK - 6 ? spot(c.x, c.y, 7, 7) : null; return s ? sit(s, 70, G.pick(['Lying in the grass', 'Doing nothing', 'Looking at a cloud', 'Doing nothing, thoroughly']), 'rest') : t >= C.DUSK - 6 ? sit(byFire(), 20, 'Doing nothing, thoroughly', 'dusk') : null; } if ((g.m.c || 0) >= 1 && t < 90) { g.m.day = d; g.m.work = 0; return K.nothing.act(p, g, t); } return (g.m.c || 0) < 1 && t > 200 ? sit(byHome(p), 30, 'Thinking about a day with nothing in it', 'step') : null; },
    always: function (p, g) { return g.m.day === G.date().days && !g.m.work; }, did: function (p, g, a) { if (a === 'step') step(p, g); else if (a === 'dusk' && !g.m.work) { mem(p).idle = 1; reach(p, g); } },
    saw: function (p, g, a) { if (g.m.day === G.date().days && !g.m.work && kindOfWork(a)) g.m.work = 1; }, daily: function (p, g) { if (g.m.day !== undefined && g.m.day < G.date().days) { delete g.m.day; if (!g.m.work) { mem(p).idle = 1; reach(p, g); return; } g.m.c = 0.5; G.noteFeeling(p, 'goal', 'ui_sun', G.pick(['Was going to do nothing all day. Then somebody needed a hand, and then the other one.', 'It was a good day for doing nothing, until about noon.', 'Did nothing for as long as anybody can who has neighbors.'])); } },
    how: ['Has put it off until the grain is in. The grain is always coming in.', 'Has chosen the place already. There is shade until noon.', 'Plans it very carefully, which is a lot of work.'], far: function (p, g) { return g.n > 0.6 ? 'It will be the next day on which nothing is the matter.' : 'Has got as far as an afternoon.'; },
    got: ['Did nothing all day, from the first light to the last. It is harder than it looks.', 'Lay in the grass until the sun was gone. Somebody asked whether {he} was ill.', 'Nothing. All day. Would do it again.'], was: ['Managed it at {n}, and talked about that day the way others talk about a journey.', 'Did nothing for a whole day at {n}. A beetle walked over {his} hand, and that was all that happened.', 'Was {n}. Everything was still there the next morning.'],
    no: ['Never got around to it.', 'There was always one more thing. {he} did them all.'], dream: ['a cloud that took all day'], say: ['Tomorrow I will not get up for anybody. Or the day after.']
  };
  K.old = {
    icon: 'ui_autumn', w: 1.7, age: [50, 56, 72, 77], suit: { careful: 0.5, hardy: 0.4 }, need: 9,
    can: function () { return { to: 80, words: 'to grow very old' }; }, n: function (p, g) { var a = G.age(p); if (g.m.a === undefined) g.m.a = r3(a); return a >= g.to ? 1 : (a - g.m.a) / (g.to - g.m.a); },
    act: function () { var c = camp(), l = [], i, s; for (i = 0; i < 3; i++) { s = spot(c.x + Math.cos(i * 2.1) * 9, c.y + Math.sin(i * 2.1) * 7, 3); if (s) l.push(go(s), ['pose', 'stand', 12]); } return l.length ? act('Walking once around the town, for the knees', l.concat([end('walk')])) : null; }, did: function (p) { p.health = Math.min(100, p.health + 2); },
    how: ['Walks once around the town every morning and greets every tree.', 'Eats slowly, sleeps a lot, and does not quarrel about things that will be over by winter.', 'Asks everybody who is older how they did it, and writes down none of it.'], far: function (p, g) { var a = Math.floor(G.age(p)), q = best(G.S.people.filter(function (o) { return o !== p; }), G.age); return 'Is ' + num(a) + '. ' + (q && G.age(q) > a ? 'The oldest one around is ' + q.name + ', at ' + Math.floor(G.age(q)) + '.' : 'Nobody else around is as old.'); },
    got: ['Is eighty. Had planned to be wiser by now.', 'Eighty winters. Remembers most of the summers.', 'Eighty. They brought a cake and asked how one does it. Said: slowly.'], was: ['Got to be eighty, and then one day after the other, which {he} said was the trick.', 'Was eighty, and still knew where everybody\u2019s spoon was.', 'Did it. {he} said that the first fifty years are only for practice.'],
    no: ['It was not quite as many as {he} had wanted. {he} had always said that one should not be greedy.', 'Got far enough to be asked for advice, and not so far as to be asked twice.'], dream: ['a very long table, with every year sitting at it'], say: ['My knees say rain. My knees have been wrong before.']
  };
  K.spring = {
    icon: 'ui_spring', w: 2.4, age: [70, 76, 98, 120], suit: {}, need: 3,
    can: function (p) { return G.date().season >= 2 && !(G.climateOf && G.climateOf(town(p)).zone === 'equator') ? { words: 'to see one more spring' } : null; }, n: function (p, g) { var s = G.date().season; if (g.m.s === undefined) g.m.s = s; if (s === 0 && g.m.s !== 0) return 1; g.m.s = s; return s === 3 ? 0.7 : 0.4; },
    act: function (p) { var o = tallTree(); return o && act('Looking at a bare branch', [['go', o.x, o.y, 1, 1, 2], ['pose', 'stand', 46], end('step')]); }, did: function () { },
    how: ['Looks at the same bare branch every morning.', 'Sits where the sun comes first.'], far: function () { return G.date().season === 3 ? 'There is snow on the branch. There is something under the snow.' : 'The leaves are only just falling.'; },
    got: ['There it is, on the lowest branch: the first green. Said good morning to it.', 'It came. It always does. This time {he} had not been sure.', 'Sat in the sun with a blanket and counted bees.'], was: ['Saw it, at {n}. It was a mild one, with many bees.', 'It came when {he} was {n}. {he} took off both shoes.', 'Got one more, and said that it was the best so far. {he} said so every year.'],
    no: ['The buds were already there.', 'It came a little later. Somebody put the first flower on the stone.'], dream: ['green, everywhere, all at once'], say: ['It smells of snow. But behind that it smells of something else.']
  };
  /* What a parent wanted and never got to. Inside is one of the other kinds. */
  K.parent = { icon: 'ui_heart', w: 0, age: [12, 14, 60, 80] };
  function kind(g) { return K[g.s || g.k] || K.old; }

  /* ================================================================ an hour for it
     js/40-mind.js asks when somebody decides what to do next. Most of what people do is work, eating, talking and sleeping, and stays that way. On about one day
     in six they have an hour of their own, after the work, if nobody is hungry and nothing is urgent. */
  function pressed() { var j = G.jobs(), i; for (i = 0; i < j.length; i++) if (!j[i].done) return j[i].u >= 60; return false; }
  G.goalAct = function (p) {
    var g = p.goal, n = p.need, q, d, a, always; if (!g || g.done !== undefined || p.sick || p.guest || p.leaving) return null;
    d = G.date(); q = kind(g); if (d.t < 30 || d.t > (q.late ? 374 : C.NIGHT - 18) || n.food < 38 || n.water < 34 || n.rest < 26 || n.warm < 32) return null;
    a = G.age(p); always = q.always && q.always(p, g);
    if (!always && (p.hour === d.days || G.hash(p.id, d.days, 61) > often() * (a < 18 || a > 62 ? 1.5 : 1) || (!q.day && d.t < 205 && a >= 16 && a < 62) || pressed())) return null;
    return { u: always ? 70 : 59, act: function () { var o = q.act ? q.act(p, g, d.t) : null; if (!o) return null; p.hour = d.days; o.for = g.since; p.say = { icon: q.icon, until: G.soon(56), kind: 'think' }; return o; } };
  };
  function step(p, g, luck) { var q = kind(g); g.m.c = r3(Math.min(1, (g.m.c || 0) + (luck === undefined ? 1 : luck) * hour(q.small) * (0.75 + G.rnd() * 0.5) / (q.need || 6) / (q.small ? 1.3 : 2.3))); }
  function measure(p, g) { var q = kind(g), n = q.n ? q.n(p, g) : g.m.c || 0; if (g.done !== undefined) return; if (n >= 1) reach(p, g); else g.n = r3(G.clamp(n || 0, 0, 0.99)); }
  /* The hour is over, and something has come of it, or not. */
  G.goalDo = function (p, a, s) {
    var g = p.goal, q; if (!g || g.done !== undefined || (a.for !== undefined && a.for !== g.since)) return 1;
    q = kind(g); if (q.did) q.did(p, g, s[2], s[3]); else step(p, g);
    p.need.joy = Math.min(100, p.need.joy + 7); if (p.goal === g) measure(p, g); return 1;
  };
  /* A number added when they choose between kinds of work, or when it is decided who goes on a journey ('journey') or leaves for good ('settle'). */
  G.goalPull = function (p, what) {
    var g = p.goal, q; if (!g || g.done !== undefined) return 0; q = kind(g);
    if (what === 'journey') return q.road ? 34 : g.k === 'found' ? 14 : 0;
    if (what === 'settle') return g.k === 'found' ? 1.5 : g.k === 'far' || g.k === 'town' ? 0.3 : g.k === 'old' || g.k === 'peace' ? -0.3 : 0;
    return q.pull && typeof what === 'object' ? q.pull(p, g, what, skillFor(what)) : 0;
  };
  var SKILL = { mend: 'build', water: 'farm', plant: 'farm', make: 'craft', build: 'build', start: 'build', finish: 'craft', sow: 'farm', reap: 'farm', tend: 'farm', explore: 'study', repair: 'build' };
  function skillFor(j) { return j.k === 'gather' ? (j.id === 'meat' || j.id === 'hide' || j.id === 'bone' ? 'hunt' : j.id === 'fish' ? 'fish' : 'gather') : j.k === 'make' && (G.item(j.id) || {}).kind === 'food' ? 'cook' : SKILL[j.k] || 'gather'; }

  /* Something they did, whatever for, is done. js/40-mind.js tells us. */
  G.lived = function (p, a) {
    var g = p.goal, t = a.type, q, c, k, host; if (p.at || G.age(p) < 10) return;
    if (p.need.food < 20) mem(p).hungry = G.S.tick;
    if (t === 'talk' && a.talk && a.with) { k = a.talk.topic; q = person(a.with); if (q && (k === 'insult' || (/^no_/.test(k) && G.chance(0.3 * Math.min(1, G.share() * 4))))) { cross(p, q); } else if (q && k === 'sorry') { uncross(p, q); uncross(q, p); } }
    if (t === 'meet') { host = G.S.people.filter(function (o) { return o !== p && o.town === p.town && o.goal && o.goal.k === 'supper' && o.goal.m.day === G.date().days; })[0]; if (host && a.label.indexOf(host.name) >= 0) { host.goal.m.who++; k = tool(['pie', 'stew', 'bread', 'roast', 'cheese', 'flatbread', 'nut', 'fruit', 'berry']); if (k) { G.addStock(k, -1); p.need.food = Math.min(100, p.need.food + 26); } p.need.joy = Math.min(100, p.need.joy + 12); G.bond(p, host, 3); } }
    if ((t === 'gather' || t === 'explore' || t === 'build' || t === 'hunt') && mem(p).sea === undefined) { c = coast(p); if (c && G.dist(p.x, p.y, c.x, c.y) < 8) mem(p).sea = G.S.tick; }
    likes(p, a);
    if (g && g.done === undefined && p.goal === g) { q = kind(g); if (q.saw) { q.saw(p, g, a); if (g.done === undefined) measure(p, g); } }
  };
  function cross(p, q) { if (!p || !q || close(p, q)) return; mem(p).cross = [q.id, G.S.tick]; mem(q).cross = [p.id, G.S.tick]; }
  function uncross(p, q) { var g = p.goal; if (p.mem && p.mem.cross && p.mem.cross[0] === q.id) delete p.mem.cross; if (g && g.done === undefined && g.k === 'amends' && g.to === q.id) reach(p, g); }
  G.on('grudge', function (e) { var a = e && person(e.a && e.a.id ? e.a.id : e.a), b = e && person(e.b && e.b.id ? e.b.id : e.b); if (!a || !b) return; if (e.what === 'over') { uncross(a, b); uncross(b, a); } else cross(a, b); });

  /* What somebody has done three times and liked can become more than a way to pass an evening. */
  var FOND = { music: { play: 2, dance: 1.4, song: 1.4 }, stars: { stars: 3, faith: 0.6 }, plant: { garden: 2, trees: 1.6 }, water: { garden: 1 }, swim: { swim: 2, water: 1.4 }, heal: { heal: 3 }, care: { teach: 1, family: 1, heal: 0.6 }, rite: { faith: 3 }, explore: { ends: 1.4, far: 1.4, sea: 1.2 }, fish: { fish: 3 }, cook: { supper: 0.4, best: 1 }, build: { house: 2 }, sail: { sail: 2, sea: 1 }, stroll: { garden: 0.8 }, flowers: { garden: 1.5, thing: 0.6 } };
  function likes(p, a) {
    var t = a.type === 'gather' && a.gain && a.gain.id === 'fish' ? 'fish' : a.type === 'make' && a.gain && (G.item(a.gain.id) || {}).food ? 'cook' : a.type, l, f, n, k; if (!FOND[t] || p.need.joy < 55 || G.age(p) < 11) return;
    l = mem(p).fond || (mem(p).fond = {}); l[t] = r3(Math.min(3, (l[t] || 0) + Math.min(1, hour(true) * (t === 'cook' || t === 'build' || t === 'water' ? 0.4 : 1)))); if (l[t] < 3) return;
    delete l[t]; f = FOND[t]; n = 0; for (k in f) n += weight(k, p, G.age(p)) / K[k].w; nudge(p, f, 'event', G.pick(WHY.like), 0.16 * Math.min(1, n));
  }

  /* ================================================================ where goals come from */
  var WHY = {
    nature: ['Nobody knows where it came from. It was simply there one morning.', 'It has always been in there somewhere.', 'Nobody in the family ever wanted anything like it.', 'Cannot explain it, and has stopped trying.', 'Some people are like that.', 'It came by itself, on a walk.'],
    age: ['It came with the years.', 'One day other things mattered.', 'At {n}, one begins to think about different things.', 'It was as if somebody had moved the chairs.', 'There is a time for everything, and it turned out to be time for this.'],
    like: ['Did it three times, and each time it was over too soon.', 'Tried it once for no reason, and then twice. Then there was a reason.', 'Did not notice when it became more than a way to pass an evening.'],
    friend: ['{x} would not stop talking about it.', 'Caught it from {x}, like a cough.', '{x} wanted it first. Now there are two of them.', 'It sounded silly when {x} said it. Not the second time.'],
    asked: ['Asked {x} about it once, and never forgot the answer.', '{x} told {him} about it, on a long evening, and did not laugh at all.', '{x} had wanted it, long ago, and still had to smile when talking about it.'],
    did: ['{x} did it, and told the story at every supper.', 'Grew up with it. {x} was just the same.', 'Has it from {x}, who had it long before.'], never: ['{x} always wanted it, and never got there.', '{x} talked about it for years, and then stopped talking about it.', 'It was {x}\u2019s. Somebody has to finish it.'], trade: ['Grew up between {x}\u2019s tools.', 'Watched {x}\u2019s hands for twelve years.', '{x} is good at it, and never says so.'],
    love: ['It began with {x}.', '{x} asked what {he} really wanted. Nobody had ever asked.', '{x} had something to do with it.'], birth: ['It began when {x} was born.', 'With {x} on one arm, a lot of things looked different.', '{x} looked up, and then it was clear.'],
    death: ['It began after {x} died.', '{x} is gone, and there were many quiet evenings to think in.', '{x} would have liked it.'], ill: ['It came after a fever. There is a lot of time to think, lying down.', 'Was ill, and afterward knew what it is all for.', 'Everything looked a little sharper after that illness.'],
    war: ['It began with the fighting. Somebody has to want something better.', 'It was the only thing that made sense after all that shouting.', 'It came in a very quiet week, after a very loud one.'], road: ['Brought it home from a journey.', 'It began on the road, somewhere between two hills.', 'Had a lot of time to think while walking.'],
    faith: ['Found it while sitting quietly with the others.', 'Somebody said something that evening, and it stayed.', 'It began on an evening when nobody spoke.'], town: ['It came with the new town, like the wind on that side.', 'Everything was new here, so why not this.', 'One does not walk that far to go on as before.'], woe: ['It came when everything had shaken, and then stood still again.', 'Afterward it was clear what mattered.', 'One looks at things differently after a day like that.'],
    dream: ['It came in a dream.', 'Dreamed of it, and woke up wanting it.', 'A voice in the night said so, and has not quite left.']
  };
  /* What they saw as a child, as the chronicle has it: [what it says, what may come of it, how that is told]. */
  var SAW = [
    ['discover', /no other side|salt/, { sea: 3, far: 0.5 }, 'Was {n} when {a} came home and told about the sea.'], ['discover', /mountains/, { mount: 3, ends: 1 }, 'Was {n} when {a} came home and told about the mountains.'], ['discover', /./, { ends: 2, far: 1, sea: 1 }, 'Was {n} when {a} came home with a new name for a far place.'],
    ['voyage', /came home|full of stories/, { ends: 1.4, town: 1.6, sea: 1.6, far: 0.8 }, 'Was {n} when {a} came home with dusty shoes and a story.'], ['town', /./, { town: 2, ends: 0.6 }, 'Was {n} when the others left to build a town, and stood there waving.'], ['arrive', /./, { town: 1, ends: 1, friend: 1.4 }, 'Was {n} when {a} walked in from far away and sat down as if it were nothing.'],
    ['death', /./, { heal: 2, read: 0.4, stars: 0.8 }, 'Was {n} when {a} died, and nobody had known what to do.'], ['feast', /./, { play: 1.6, supper: 1, friend: 0.6 }, 'Was {n} at a harvest feast, and was allowed to stay up.'], ['new', /./, { idea: 2, try: 1.4, read: 0.8, thing: 0.6 }, 'Was {n} when {a} made something that had never been there before, and watched.'],
    ['faith', /./, { stars: 1.6, faith: 1 }, 'Was {n} when {a} told everybody about a strange night.'], ['heaven', /./, { stars: 4 }, 'Was {n}, and out in the grass, on the night when the sky did that.'], ['war', /came home|broke through|did not run|held/, { heal: 1.6, friend: 0.8 }, 'Was {n} when they fought, and held a hand over each ear.'], ['law', /./, { read: 0.6 }, 'Was {n}, and under the table, when the grown-ups talked about how it should be.']
  ];
  function fromChildhood(p) {
    var S = G.S, l = [], i, e, a, s, kin = {}, now = G.age(p), who; [p.mom, p.dad].concat(G.kin(p).siblings.map(function (q) { return q.id; }), G.kin(p).grandparents.map(function (q) { return q.id; })).forEach(function (id) { if (id) kin[id] = 1; });
    for (i = S.log.length - 1; i >= 0; i--) { e = S.log[i]; a = now - G.since(e.t); if (a < 4.5) break; if (a > 12.5 || (e.kind === 'new' && !(e.who || []).some(function (id) { return kin[id]; }))) continue; who = e.who && e.who.length ? G.person(e.who[0]) : null; if (who === p || !who && !/feast|town|heaven|war|law/.test(e.kind) || (who && who.town !== p.town && e.kind !== 'town')) continue; s = SAW.filter(function (q) { return q[0] === e.kind && q[1].test(e.text); })[0]; if (s) l.push([(kin[(who || {}).id] ? 5 : 1) * (e.big ? 1.5 : 1), s, who, Math.floor(a)]); }
    if (!l.length) return null; e = roll(l, function (q) { return q[0]; }); return { only: e[1][2], from: 'event', why: fill(e[1][3], p, { a: e[2] ? e[2].name : 'somebody', n: num(e[3]) }) };
  }
  function roll(l, w) { var s = 0, r, i; l.forEach(function (q) { s += w(q); }); r = G.rnd() * s; for (i = 0; i < l.length - 1; i++) if ((r -= w(l[i])) < 0) break; return l[i]; }

  var AGAIN = { visit: 1, amends: 1, thing: 1, seegrow: 1, treefor: 1, spring: 1, best: 1, endwar: 1, friend: 1 };
  var COMMON = { love: 1, child: 1, family: 1, grown: 1, grand: 1, seegrow: 1, friend: 1, read: 1, old: 1, spring: 1, visit: 1, garden: 1 };          // these are for everybody
  /* How well a goal suits somebody: their age, their character, what they hold to be right, and how many here want the same already. */
  function weight(k, p, a) {
    var q = K[k], w = trap(q.age, a), i, v, n = 0, all = 0, had = 0; if (!w || !q.w) return 0;
    if ((p.goals || []).some(function (e) { return e.k === k && (!AGAIN[k] || G.since(e.until) < 6) && (e.how === 'reached' || G.since(e.until) < 14); }) || (p.goal && p.goal.k === k)) return 0;
    for (i in q.suit) w *= Math.max(0.12, 1 + (p.trait[i] - 0.5) * 1.7 * q.suit[i]);
    v = G.idealsOf(p); for (i in q.holds || {}) w *= Math.max(0.2, 1 + (v[i] || 0) / 100 * q.holds[i]);
    if (p.moral) w *= (k === 'heal' || k === 'teach' ? 0.7 + (p.moral.care || 0) / 160 : k === 'garden' || k === 'trees' ? 0.7 + (p.moral.whole || 0) / 160 : k === 'thing' || k === 'even' ? 0.7 + (p.moral.own || 0) / 160 : k === 'faith' ? 0.7 + (p.moral.divine || 0) / 160 : 1);
    for (var l = G.S.people, j = 0, o, s, x; j < l.length; j++) {
      o = l[j]; if (o === p) continue; if (o.goal && o.goal.done === undefined && (o.goal.s || o.goal.k) === k) { all++; if (o.town === p.town) n++; }
      if (o.goals && !COMMON[k]) for (s = o.goals, x = 0; x < s.length; x++) if (s[x].k === k && s[x].how === 'reached') { had++; break; }
    }
    return w * q.w / (1 + n * 0.9 + all * 0.15 + had * 0.22);                 // what half of the town has done already is not much of a dream
  }
  function possible(k, p, a, q) { var c = K[k].can(p, a, q), g, n; if (!c) return null; g = { k: k, to: c.to === undefined ? null : c.to, x: c.x, words: c.words, since: G.S.tick, m: {}, n: 0 }; n = K[k].n ? K[k].n(p, g) : 0; return n < 0.9 ? Object.assign({ k: k }, c) : null; }
  /* o: {only: {kind: weight}, young: only what children want, q: the person it is about, from, why} */
  function choose(p, o) {
    return inTown(town(p), function () {
      var a = G.age(p), l = [], k, w, c, i; for (k in o.only || K) { if (!K[k] || k === 'parent') continue; w = o.only ? (weight(k, p, a) / (K[k].w || 1) + (K[k].w ? 0 : 1)) * o.only[k] : weight(k, p, a); if (o.young && !o.only) w *= K[k].young || 0.05; if (w > 0.01) l.push([w, k]); }
      for (i = 0; i < 16 && l.length; i++) { c = roll(l, function (q) { return q[0]; }); l.splice(l.indexOf(c), 1); c = possible(c[1], p, a, o.q); if (c) return Object.assign(c, { from: o.from, why: o.why }); }
      return null;
    });
  }
  /* What a parent wanted and never got to, if the child could still do it. */
  var PASSED = { sea: 1, far: 1, town: 1, mount: 1, ends: 1, trees: 1, garden: 1, house: 1, read: 1, play: 1, stars: 1, song: 1, idea: 1, found: 1, supper: 1, fly: 1, teach: 1 };
  function inherit(p) {
    var a = G.age(p), l = []; [p.mom, p.dad].forEach(function (id) { var q = id && G.person(id); if (!q) return; (q.goals || []).concat(q.goal && q.goal.done === undefined && G.age(q) > 58 ? [q.goal] : []).forEach(function (e) { var k = e.s || e.k; if (PASSED[k] && e.how !== 'reached' && weight(k, p, Math.max(a, K[k].age[1]))) l.push([q, k]); }); });
    if (!l.length) return null; l = G.pick(l); return inTown(town(p), function () { var c = possible(l[1], p, a); if (!c) return null; c.s = l[1]; c.k = 'parent'; c.of = l[0].name; c.words += ', for ' + l[0].name; c.from = 'home'; c.why = fill(G.pick(WHY.never), p, { x: l[0].name }); return c; });
  }
  function fromHome(p) {
    var c = G.chance(0.6) ? inherit(p) : null, l = [], only = {}, q; if (c) return c; q = G.pick([p.mom, p.dad].map(function (id) { return id && G.person(id); }).filter(Boolean)); if (!q) return null;
    (q.goals || []).concat(q.goal ? [q.goal] : []).forEach(function (e) { var k = e.s || e.k; if (K[k] && K[k].young) { only[k] = 1; l.push(k); } });
    if (l.length && G.chance(0.6)) return choose(p, { only: only, from: 'home', why: fill(G.pick(WHY.did), p, { x: q.name }) });
    if (!q.trade || q.died !== undefined) return null;
    return inTown(town(p), function () { var r = rival(p, q.trade), w = lower(G.calling(q)); if (!r || (p.skill[q.trade] || 0) >= (r.skill[q.trade] || 0)) return null; if (/^(the |one of|elder|leader|head|keeper of|speaker|elected)/.test(w)) w = CRAFT[q.trade]; return { k: 'best', to: q.trade, x: w, y: r.name, words: 'to be the best ' + w + ' here', from: 'home', why: fill(G.pick(WHY.trade), p, { x: q.name }) }; });
  }
  /* What comes next. The first time it is small and dreamy; later it may come from a friend, or simply with the years. */
  function next(p, quiet) {
    var a = G.age(p), was = p.goals && p.goals.length, c = null, r = G.rnd(), q, k, only;
    if (a < 17 && !was) { q = p.mem && p.mem.heard; if (q) { only = {}; only[q[0]] = 1; if (G.chance(0.5)) c = choose(p, { only: only, from: 'friend', why: fill(G.pick(WHY.asked), p, { x: q[1] }) }); delete p.mem.heard; }
      if (c) { /* what somebody old told them */ } else if (r < 0.34) c = fromHome(p); else if (r < 0.62) { q = fromChildhood(p); if (q) c = choose(p, q); } if (!c) c = choose(p, { young: true, from: 'nature', why: G.pick(WHY.nature) }); }
    else if (r < 0.14 && (q = friendOf(p)) && bond(p, q) > 18 && q.goal && q.goal.k !== 'parent' && K[q.goal.k].w) { only = {}; only[q.goal.k] = 1; c = choose(p, { only: only, from: 'friend', why: fill(G.pick(WHY.friend), p, { x: q.name }) }); }
    else if (r < 0.24) c = inherit(p);
    if (!c) { k = was && a > 24 ? 'age' : 'nature'; c = choose(p, { from: k, why: fill(G.pick(WHY[k]), p, { n: num(Math.floor(a)) }) }); }
    if (c) begin(p, c, quiet); return !!c;
  }
  var WANTS = ['Has found out what {he} wants from life: {goal}.', 'Would like, one day, {goal}. Has told nobody so far.', 'Lay awake, and in the morning it was clear: {goal}.', 'Somebody asked what {he} wants. The answer was quicker than the thought: {goal}.', 'It would be something, {he} thinks, {goal}.'];
  var TURNS = ['Wanted {old} for a long time. Now it is something else: {goal}.', 'Does not think about it anymore: {old}. Thinks about something else now: {goal}.', 'Used to want {old}. It has become quieter, and something else has become louder: {goal}.', 'Has put it aside like a coat that has become too small: {old}. There is a new one: {goal}.'];
  function begin(p, c, quiet, old) {
    var g = p.goal = { k: c.k, to: c.to === undefined ? null : c.to, words: c.words, since: G.S.tick, from: c.from || 'nature', n: 0, m: {} }; ['x', 'y', 's', 'of', 'why'].forEach(function (f) { if (c[f] !== undefined && c[f] !== null) g[f] = c[f]; });
    if (/^(trees|garden|treefor)$/.test(g.s || g.k)) g.m.id = G.S.next; inTown(town(p), function () { measure(p, g); });
    if (!quiet) { G.note(p, 'feeling', kind(g).icon, fill(G.pick(old ? TURNS : WANTS), p, { goal: g.words, old: old }), g.why || '', null); if (!p.at) p.say = { icon: kind(g).icon, until: G.soon(70), kind: 'think' }; }
    G.emit('goal', { p: p, what: old ? 'changed' : 'new' }); return g;
  }

  /* ================================================================ how it ends */
  function slots(p, g, a) { return { x: g.x, y: g.y || 'Somebody', c: num(g.c || 0), n: num(Math.floor(a === undefined ? G.age(p) : a)), t: town(p) ? low(town(p).name) : '' }; }
  function keep(p, g, how, list) {
    var e = { k: g.k, words: g.words, since: g.since, until: G.S.tick, how: how, v: G.int(0, Math.max(0, (list || [1]).length - 1)) }; ['x', 'y', 'c', 's', 'of', 'to'].forEach(function (f) { if (g[f] !== undefined && g[f] !== null && f !== 'to') e[f] = g[f]; }); if (how !== 'reached') e.n = g.n;
    p.goals = (p.goals || []).concat([e]); if (p.goals.length > 7) p.goals = p.goals.slice(-7); return e;
  }
  var DONE = ['{p} had wanted {goal} for {y}. Now it has happened.', 'For {y} {p} had wanted {goal}. Today was the day.', '{p} got there, after {y}: {goal}.'], FOR = ['Did it, for {of}. Told the stone about it in the evening.', '{of} would have said that it took long enough.', 'Thought of {of} the whole time, and then, at the end, not at all. That was all right, too.'];
  function reach(p, g, told) {
    var S = G.S, q = kind(g), a = G.age(p), o, text; if (g.done !== undefined) return; g.done = S.tick; g.n = 1; o = slots(p, g); o.of = g.of;
    text = fill(G.pick(q.got), p, o) + (g.of ? ' ' + fill(G.pick(FOR), p, o) : ''); g.v = keep(p, g, 'reached', q.was).v;
    G.note(p, 'feeling', q.icon, text, '', null); g.k === 'even' ? 0 : (p.need.joy = Math.min(100, p.need.joy + 45), p.need.company = Math.min(100, p.need.company + 10));
    g.rest = r3(G.range(1.5, 4.5) * (a > 58 ? 1.5 : a < 20 ? 0.8 : 1)); if (a > 56 && G.chance(0.16 + (a - 56) * 0.022)) g.enough = 1;                                                 // and for some it is enough
    if (!p.at) { p.say = { icon: q.icon, until: G.soon(90), kind: 'say' }; if (!p.guest) inTown(town(p), function () { G.fx('star', p.x, p.y - 1.5); G.fx('heart', p.x, p.y - 1.1); }); }
    o.y = years(G.since(g.since)); o.goal = g.words;
    if (!told && G.since(g.since) > 0.9 && (q.tell || G.chance(0.5)) && (S.goalAt === undefined || G.since(S.goalAt) > 1.1)) { S.goalAt = S.tick; G.log('goal', q.tell && !g.of ? fill(q.tell, p, o) : fill(G.pick(DONE), p, o) + ' ' + text, { who: [p.id], big: G.since(g.since) > 12 }); }
    G.emit('goal', { p: p, what: 'reached' });
  }
  var LATE = ['It is too late for it now: {goal}. Said so out loud, once, and went on peeling.', 'Knows that it will not happen anymore: {goal}. It was a good thing to have wanted.', 'Has stopped waiting for it: {goal}. The evenings are longer now, and not worse.', 'Folded it up and put it away: {goal}.'];
  function tooLate(p, how) { var g = p.goal, q = kind(g); keep(p, g, how || 'too late', q.no); p.goal = null; if ((how || 'too late') === 'too late') { p.need.joy = Math.max(12, p.need.joy - 16); G.note(p, 'feeling', q.icon, fill(G.pick(LATE), p, { goal: g.words }), '', null); G.emit('goal', { p: p, what: 'changed' }); } }
  /* One goal for another. */
  function swap(p, c) { var g = p.goal, old = null; if (g && g.done === undefined) { old = g.words; keep(p, g, 'changed', CHANGED); } begin(p, c, false, old); }

  /* Something has happened. Whether it changes what somebody lives for depends on how long they have wanted the other thing, and how close they are to it. */
  function nudge(p, only, from, why, odds, q) {
    var g = p.goal, a = G.age(p), open = 1, c, held; if (a < 12 || !p.trait) return false;
    if (g && g.done === undefined) { held = G.since(g.since); if (held < 2.5) return false; open = (1 - g.n * 0.95) * Math.min(1, held * held / 100); } else if (g && g.enough) open = 0.4;
    if (!G.chance(odds * open * 0.6)) return false; c = choose(p, { only: only, from: from, why: fill(why, p, { x: q ? q.name : '', n: num(Math.floor(a)) }), q: q }); if (!c) return false; swap(p, c); return true;
  }
  G.on('love', function (e) { [[e.a, e.b], [e.b, e.a]].forEach(function (l) { var g = l[0].goal; if (g && g.k === 'love') return; nudge(l[0], { house: 1.4, family: 1, garden: 1, child: 1, sea: 0.5, water: 0.6, dance: 0.4 }, 'event', G.pick(WHY.love), 0.2, l[1]); }); });
  G.on('birth', function (e) { if (!e || !e.p) return; [e.mom, e.dad].forEach(function (q) { q = q && person(q.id); if (q) nudge(q, { grown: 2, family: 1, house: 1, garden: 0.7, hunger: 0.8, teach: 0.6 }, 'event', G.pick(WHY.birth), 0.16, e.p); }); G.kin(e.p).grandparents.forEach(function (q) { if (q.died === undefined && q.goal && q.goal.k !== 'grand') nudge(q, { seegrow: 3, remembered: 1, old: 0.7, garden: 0.5 }, 'event', G.pick(WHY.birth), 0.2, e.p); }); });
  G.on('death', function (e) {
    var r = e && e.rec; if (!r) return; G.S.people.forEach(function (p) { var kin, b = p.bond[r.id] || (e.p && e.p.bond && e.p.bond[p.id]) || 0; if (G.age(p) < 12) return; kin = r.mom === p.id || r.dad === p.id || p.mom === r.id || p.dad === r.id || r.mate === p.id; if (kin) { if (G.chance(0.3) && (p.mom === r.id || p.dad === r.id) && passOn(p, r)) return; nudge(p, { treefor: 2.4, remembered: 1, visit: 1.4, old: 0.6, peace: 0.5, faith: 0.6, garden: 0.5 }, 'event', G.pick(WHY.death), 0.34, r); } else if (b > 42) nudge(p, { treefor: 1.4, remembered: 0.8, old: 0.6, friend: 0.5 }, 'event', G.pick(WHY.death), 0.16, r); });
    G.S.towns.forEach(function (t) { (t.animals || []).forEach(function (a) { if (a.pet === r.id) { delete a.pet; delete a.name; a.calm = 0; } }); });
  });
  /* A child goes on with what the parent did not get to. */
  function passOn(p, r) { var g = p.goal, c; if (g && g.done === undefined && (g.n > 0.4 || G.since(g.since) < 2)) return false; c = inherit(p); if (!c || c.of !== r.name) return false; swap(p, c); return true; }
  G.on('voyage', function (e) { var t = e && e.ship; if (!t || e.what !== 'home' || t.why === 'war') return; watch(t, true); alive(t.crew).forEach(function (p) { nudge(p, { sea: 1, far: 1.6, mount: 1.2, bring: t.to ? 2 : 0, found: 1.2, garden: 0.6, visit: 0.6, town: 0.6 }, 'event', G.pick(WHY.road), 0.12); }); });
  G.on('town', function (e) { var t = e && e.town, S = G.S; if (!t) return; S.people.forEach(function (p) { if (p.town !== t.id || G.age(p) < 12) return; mem(p).found = S.tick; mem(p).away = S.tick; if (p.goal && p.goal.done === undefined) measure(p, p.goal); nudge(p, { house: 2, garden: 1.4, bring: 1, visit: 1.4, family: 0.8, lead: 0.7 }, 'event', G.pick(WHY.town), 0.3); }); });
  G.on('war', function (e) { var i = e && e.tie; if (!i || !i.war || e.what !== 'begins') return; G.S.people.forEach(function (p) { if (p.town === i.a || p.town === i.b) nudge(p, { endwar: 1 }, 'event', G.pick(WHY.war), 0.12); }); });
  G.on('woe', function (e) { var w = e && e.woe; if (!w || e.what !== 'ends' || !w.town) return; G.S.people.forEach(function (p) { if (p.town === w.town) nudge(p, { house: 1.4, heal: 1.4, hunger: 1, stars: 0.6, faith: 0.8, visit: 0.6 }, 'event', G.pick(WHY.woe), 0.08); }); });

  /* ================================================================ on the road */
  /* What the people of a journey have come past so far. Each point of the way is looked at once. */
  function watch(t, all) {
    var P = G.P, S = G.S, s = t.sees || (t.sees = { n: 0, far: 0 }), h = G.byId(S.towns, t.home), pts = [], i, x, y, d, crew = alive(t.crew), f, o; if (!P || !h || h.cx === undefined || !t.legs) return;
    if (t.st === 'out' && !all) for (i = 0; i <= t.leg && t.legs[i]; i++) pts.push([t.legs[i], i < t.leg ? 1e9 : t.i]); else if (t.st !== 'gather') t.legs.forEach(function (l) { pts.push([l, 1e9]); }); if (s.all) pts = []; if (t.st !== 'out' && t.st !== 'gather') s.all = 1;
    d = 0; pts.forEach(function (q) { for (i = 0; i * 2 + 1 < q[0].pts.length && i <= q[1]; i++, d++) { if (d < s.n && !s.all) continue; x = q[0].pts[i * 2]; y = q[0].pts[i * 2 + 1]; if (q[0].sea) s.sea = 1; if (!s.sea && (P.sea(x + 22, y) || P.sea(x - 22, y) || P.sea(x, y + 20) || P.sea(x, y - 20))) s.sea = 1; if (!s.top && G.landAt(x, y, 9) === 7) s.top = 1; s.far = Math.max(s.far, Math.round(P.dist(h.cx * P.CW + h.camp.x, h.cy * P.CH + h.camp.y, x, y))); } }); if (!s.all) s.n = d;
    crew.forEach(function (p) { var m = mem(p); if (p.at !== t.id && p.guest !== t.id && !all) return; if (s.sea && m.sea === undefined) m.sea = S.tick; if (s.top && m.top === undefined) m.top = S.tick; if (p.guest === t.id || (all && t.to)) m.away = S.tick; if (s.far > (m.far || 0)) m.far = s.far; });
    f = S.farthest; if (s.far > 60 && (!f || s.far > f.n) && crew.length && t.why !== 'settle') { o = crew.filter(function (p) { return p.goal && p.goal.k === 'far'; })[0] || crew[0]; S.farthest = { n: s.far, by: o.id, name: o.name }; }
    crew.forEach(function (p) { if (p.goal && p.goal.done === undefined && kind(p.goal).road) inTown(town(p), function () { measure(p, p.goal); }); });
  }
  /* Whoever has wanted it for long enough goes and looks. They ask somebody to come along. */
  var OFF = ['Set out this morning. Did not sleep, and does not mind.', 'Has asked for some bread, tied both shoes, and gone.', 'Went at first light, before anybody could think of a reason.'];
  function fit(p) { var a = G.age(p); return a >= 17 && a < 66 && !p.sick && !p.preg && !p.leaving && !p.at && !p.guest && p.need.food > 30 && !alive(p.kids).some(function (k) { return G.age(k) < 3; }); }
  function setOut(p, g) {
    var S = G.S, t = town(p), r, m, trip, i; if (!G.sendOut || !fit(p) || G.date().season === 3 || S.trips.length > 6 + S.towns.length / 2 || (t.outAt !== undefined && G.since(t.outAt) < 1.6) || folk(t).filter(function (q) { return G.age(q) >= 16; }).length < 7 || (G.warOf && G.warOf(t)) || !G.rare(0.6)) return;
    r = kind(g).road(p, g); if (!r) { g.m.no = (g.m.no || 0) + 1; return; } if (r.to === t.id) return; if (r.to) { i = G.tie(t, G.town(r.to)); if (i.closed || i.war) return; }
    m = best(folk(t).filter(function (q) { return q !== p && fit(q); }), function (q) { return bond(p, q) + (q.goal && q.goal.done === undefined && kind(q.goal).road ? 40 : 0) + G.rnd() * 12; }); trip = G.sendOut(t, m && (bond(p, m) > 12 || (m.goal && kind(m.goal).road)) ? [p, m] : [p], r); if (!trip) { g.m.no = (g.m.no || 0) + 1; return; }
    t.outAt = S.tick; G.note(p, 'feeling', kind(g).icon, fill(G.pick(OFF), p) + (trip.crew.length > 1 ? ' ' + m.name + ' has come along.' : ''), '', null);
  }

  /* ================================================================ once a day, at the end of the morning's chores */
  var TURN = [19, 31, 47, 63];                                               // about when other things begin to matter
  function live(p) {
    var g = p.goal, a = G.age(p), q, held, y = G.today().passed / C.YEAR;
    if (!g) { if ((p.goals && p.goals.length) || a > 17 ? G.chance(Math.min(0.8, 0.34 * Math.sqrt(G.today().passed))) : a >= 12 + G.hash(p.id, 3, 17) * 1.8) next(p); return; }
    if (g.done !== undefined) { if (g.enough ? G.rare(0.006) : G.since(g.done) > g.rest && G.rare(0.4)) { if (!next(p)) g.rest += 1; } return; }
    q = kind(g); if (q.daily) q.daily(p, g); if (p.goal !== g || g.done !== undefined) return; measure(p, g); if (p.goal !== g || g.done !== undefined) return;
    if (q.gone && q.gone(p, g)) { tooLate(p, q.lost); return; }
    if (q.road && (g.m.c || 0) >= 1 && a >= 17) { setOut(p, g); if (p.leaving) return; }
    /* People grow out of things. Whoever is nearly there does not. */
    held = G.since(g.since); if (held < 2) return; if (a >= q.age[3]) { if (G.rare(0.16)) { tooLate(p); return; } }
    if (G.rare((0.0015 + (held > 15 && g.n < 0.45 ? 0.009 : 0) + (a > q.age[2] ? 0.006 : 0)) * (1.1 - g.n)) || (TURN.some(function (n) { return a >= n && a - y < n; }) && trap(q.age, a) < 0.7 && G.chance(0.32 * (1 - g.n)))) { q = choose(p, { from: 'age', why: fill(G.pick(WHY.age), p, { n: num(Math.floor(a)) }) }); if (q) swap(p, q); }
  }
  G.goalsDaily = function () {
    var S = G.S, back = G.hereTown(), young = S.tick < DAY * 4, first = !S.goals;
    if (first) { S.goals = 1; if (!young) before(); }                         // a world from the time before anybody was asked what they live for
    (S.trips || []).forEach(function (t) { if (t.why !== 'war') watch(t); });
    S.people.slice().forEach(function (p) {
      var a = G.age(p), m; if (a < 12 || p.at || p.died !== undefined) return; G.enterTown(town(p)); if (p.guest) { mem(p).away = S.tick; if (p.goal && p.goal.done === undefined) measure(p, p.goal); return; }
      m = mem(p); if (p.sick) m.ill = 1; else if (m.ill) { delete m.ill; nudge(p, { heal: 1.4, old: 1, peace: 0.6, nothing: 0.8, sea: 0.8, garden: 0.7, visit: 0.8 }, 'event', G.pick(WHY.ill), 0.13); }
      if (m.read === undefined && a < 30 && known('writing') && !(p.goal && (p.goal.s || p.goal.k) === 'read') && G.rare(G.built('school').length ? 0.09 : (alive([p.mom, p.dad])[0] || {}).mem && (alive([p.mom, p.dad])[0].mem.read !== undefined) ? 0.03 : 0.005)) m.read = S.tick;          // most learn it without having dreamed of it
      if (p.faith && p.faith.since !== undefined && S.tick - p.faith.since < DAY * 1.2 && !p.faith.grew && a >= 14) nudge(p, { faith: 1 }, 'event', G.pick(WHY.faith), 0.2);
      if (!young || S.tick > DAY * 1.5) live(p);
    });
    G.enterTown(back);
  };
  G.on('day', function () { if (G.S) G.goalsDaily(); });
  /* Old worlds: what people wanted before is plain to see from what became of them, and what they have seen can be guessed. */
  function before() {
    var S = G.S, P = G.P, f = null, h = S.towns[0]; if (P) S.lands.forEach(function (l) { var d = Math.round(P.dist((h.cx || 0) * P.CW + h.camp.x, (h.cy || 0) * P.CH + h.camp.y, l.x, l.y)), who = S.people.concat(S.gone).filter(function (q) { return (l.by || [])[0] === q.name; })[0]; if (who && (!f || d > f.n)) f = { n: d, by: who.id, name: who.name }; }); if (f && !S.farthest) S.farthest = f;
    S.people.forEach(function (p) {
      var a = G.age(p), m, t = town(p), l = [], at, id, q, kids; if (a < 14) return; m = mem(p);
      if (known('writing', t) && ((p.skill.study || 0) > 30 || a > 40)) m.read = 0; if ((p.skill.explore || 0) > 18) { if (G.hash(p.id, 5, 31) < 0.7) m.sea = 0; if (S.towns.length > 1) m.away = 0; }
      function had(k, words, from, to, o) { var last = l.length ? G.age(p) - G.since(l[l.length - 1].until) + 0.6 : 13; from = Math.max(from, last); if (to > from + 0.4 && to < a) l.push(Object.assign({ k: k, words: words, since: G.back(a - from), until: G.back(a - to), how: 'reached', v: Math.floor(G.hash(p.id, l.length, 71) * K[k].was.length) }, o)); }
      function age(tick) { return a - G.since(tick); }
      kids = p.kids.map(G.person).filter(Boolean); q = p.mate ? G.person(p.mate) : G.kin(p).partner; if (q && kids[0]) had('love', 'to find somebody', 16, Math.max(18.2, age(kids[0].born) - 1.4), { x: q.name });
      id = p.made[0]; q = id && ((S.firsts || {})[id] || S.known[id]); if (q && G.item(id)) { at = age(q.tick); had('idea', K.idea.can({ made: [], id: 0 }).words, at - 4, at, { x: lower(G.nameOf(id)).replace(/^the /, ''), y: G.an(id) }); }
      if (kids.length && kids.every(function (c) { return G.age(c) >= 18 || c.died !== undefined; })) { q = kids[kids.length - 1]; had('grown', 'to see the children grown', age(q.born) + 6, age(q.born) + 18, { x: q.name }); } q = G.kin(p).grandchildren[0]; if (q) had('grand', 'to hold a grandchild', age(q.born) - 5, age(q.born), { x: q.name });
      if (l.length) p.goals = l.slice(-3); next(p, true); if (p.goal && /\bAt /.test(p.goal.why || '')) p.goal.why = WHY.age[0]; if (p.goal) { p.goal.since = Math.max(l.length ? l[l.length - 1].until + 1 : -1e9, G.back(G.hash(p.id, 7, 19) * 4)); }
    });
  }

  /* An animal that somebody has tamed is not hunted. */
  var plainHunt = G.huntable;
  G.huntable = function (x, y) { var S = G.S, all = S.animals, r; if (!all.some(function (a) { return a.pet; })) return plainHunt(x, y); S.animals = all.filter(function (a) { return !a.pet; }); r = plainHunt(x, y); S.animals = all; return r; };

  /* ================================================================ a note about somebody's own life
     "Learn to play the flute", "you should see the sea", "have more children", "take it easy". What is meant is read from the words, also if a letter is wrong. A dream is no order: it takes root or it does not. */
  var NOTE = {
    sea: 'see sea|sea|ocean|beach|seaside|follow river|where river end|see waves|salt water', love: 'fall love|find love|find somebody|find someone|find wife|find husband|get wife|get husband|girlfriend|boyfriend|get married|marry|meet someone|meet somebody|soulmate|true love|find partner|kiss somebody|kiss someone|not be alone|start dating|find girl|find boy|flirt',
    family: 'more children|more kids|more babies|many children|many kids|many babies|big family|large family|have children|have kids|have babies|lots children|lots kids|another child|another baby|another kid|start family|have baby|have child|have kid|become mother|become father|be mother|be father|get pregnant|make babies',
    grown: 'raise children|raise kids|watch children grow|see children grow|see kids grow|good mother|good father|good parent|look after children|look after kids|care children', grand: 'grandchild|grandchildren|grandkids|grandmother|grandfather|grandma|grandpa', friend: 'be friends|make friend|make friends|find friend|find friends|best friend|true friend|real friend|need friend|have friends',
    far: 'go far|go farther|go further|farther anybody|further anybody|explore world|travel world|see world|travel far|big journey|long journey|go adventure|adventure|explorer|discover land|discover world|walk far|wander|set out|leave home|go travel|travel', town: 'see town|visit town|other town|another town|see city|visit city|other city|other village|visit neighbors|see other people', water: 'live water|live river|live lake|live sea|live beach|house sea|house river|house lake|move water|move river|home water|home river', mount: 'climb mountain|mountain|mountains|summit|top hill|mountaintop|reach peak',
    ends: 'explore land|explore|every corner|walk around|look around|end world|four corners|whole land|four ends|find what hill|behind hills', fly: 'fly|fly balloon|balloon ride|see above|bird sky|like bird|sky above', sail: 'go boat|take boat|ride boat|boat trip|go sailing|sail|sail boat|row boat|go water boat|sailor', woods: 'sleep woods|sleep forest|night woods|night forest|sleep outside|be brave|be braver|camp woods|not afraid|dont afraid|alone woods', climb: 'climb tree|climb trees|climb oak|climb', swim: 'swim|learn swim|swim across|dive|go swimming',
    idea: 'invent|inventor|invent something|new idea|have idea|think something new|create something|make something new|discover something|be creative|be genius', best: 'be best|best at|master|work harder|practice|get better|train hard|be expert|become better|perfect craft|study hard', house: 'build own house|own house|own home|build house hands|build house yourself|house yourself|house family|build home|build house|build cabin|build hut',
    try: 'try everything|try new things|try something new|try something different|learn everything|learn new|try different|something new|learn trade|find job|find work|get job', trees: 'plant trees|plant tree|plant forest|grow forest|hundred trees|more trees|grow trees|plant woods', garden: 'garden|gardening|gardener|grow flowers|plant flowers|flowers|grow roses|roses', thing: 'something beautiful|something pretty|beautiful things|jewelry|jewel|jewels|treat yourself|something nice|gold ring|necklace|be rich|get rich|wealth|treasure|own something', fish: 'big fish|catch fish|go fishing|fishing|biggest fish|catch big|fish more',
    supper: 'cook everybody|cook everyone|cook town|cook village|big feast|have feast|throw party|have party|party|invite everybody|invite everyone|feed everybody|feed everyone|make dinner|big dinner|big supper|cook supper|cook dinner', tame: 'tame|get pet|have pet|pet|animal friend|befriend animal|befriend rabbit|get dog|get cat|love animals|tame animal|tame deer|tame rabbit|tame duck', hunger: 'never hungry|not hungry|not starve|eat more|eat enough|enough food|eat well|save food|store food|full stomach|not go hungry|eat better',
    read: 'learn read|read|read books|read book|reading|learn write|learn letters|write book|books', teach: 'teach|teach children|teach kids|teacher|become teacher|show children|teach young|teach others|share knowledge|pass knowledge', play: 'play flute|play drum|play drums|play lyre|play harp|learn flute|learn drum|learn lyre|learn music|play music|make music|play instrument|learn instrument|flute|drum|lyre|musician|music', dance: 'make dance|everybody dance|everyone dance|people dance|play dance|dance|let dance|play others|dance more', stars: 'stars|star|understand stars|watch stars|look stars|night sky|study sky|astronomer|astronomy|count stars|watch sky|moon',
    song: 'write song|make song|song|songs|sing|singer|compose|write poem|poem|poet|sing more', lead: 'lead|leader|be king|be queen|rule|ruler|mayor|boss|in charge|president|take charge|last word|chief', found: 'found town|start town|new town|build town|build city|new village|start village|found village|found city|start new life|new life|settle|move away|start over|new home far|own town|own village|new city', bring: 'bring together|unite towns|friendship between|towns together|build bridges|friends neighbors|bring towns', endwar: 'end war|stop war|stop fighting|war end|no war|no more war',
    heal: 'heal|healer|heal people|heal sick|help sick|doctor|nurse|cure|cure sick|medicine|care sick|look after sick|help people|help others|be kind|save lives|save people', remembered: 'be remembered|remembered|famous|be famous|legacy|tell story|tell stories|leave something behind|never forgotten|not forgotten|history|write history', faith: 'pray|believe|faith|closer god|god|worship|spiritual|meditate|have faith|find meaning|meaning life', peace: 'left alone|be alone|peace quiet|some quiet|quiet life|inner peace|calm down|calm|silence|find peace|be peace|solitude|time yourself|time alone',
    nothing: 'take easy|relax|do nothing|rest|rest more|work less|slow down|take break|be lazy|day off|enjoy life|vacation|holiday|stop working|dont work|chill|enjoy yourself|have fun|be happy|take rest|take nap|have rest|lazy day', old: 'live long|grow old|be healthy|stay healthy|get healthy|long life|take care yourself|look after yourself|get old|live forever|live hundred|not die|dont die|stay alive', spring: 'see spring|one more spring|next spring', parent: 'finish what mother|finish what father|finish what mom|finish what dad|father footsteps|mother footsteps|make mother proud|make father proud|make parents proud|parents proud|like father|like mother|for mother|for father|dream mother|dream father|parents dream', amends: 'make up|forgive|say sorry|apologize|apologise|make peace', even: 'get even|revenge|get back|pay back|prank|trick|payback', visit: 'visit|see again|go see|miss|look for', treefor: 'plant tree for'
  };
  var TRADES = { baker: 'cook', cook: 'cook', chef: 'cook', smith: 'craft', blacksmith: 'craft', maker: 'craft', potter: 'craft', weaver: 'craft', tailor: 'craft', carpenter: 'craft', craftsman: 'craft', crafting: 'craft', builder: 'build', mason: 'build', architect: 'build', farmer: 'farm', farming: 'farm', shepherd: 'farm', hunter: 'hunt', hunting: 'hunt', archer: 'hunt', fisher: 'fish', fisherman: 'fish', painter: 'art', artist: 'art', dancer: 'art', writer: 'art', scholar: 'study', scientist: 'study', thinker: 'study', forager: 'gather', gatherer: 'gather', woodcutter: 'gather', midwife: 'care', caretaker: 'care' };
  var FILLER = 'a an the to of in on at and or but with your you yours their his her my our it its is are was should could would must can will shall may might go be do have get that this these those there please try think about for one day maybe really just very so what how who when time want wants need needs i we they he she him them me us not no dont never more some any own'.split(' '), PLAIN = 'place their there other others white while about after again could every found great house large learn might never place plant right small sound still study table thing think three under water where which world would write young shown stone stand state story sleep night light bread break brown clean clear close cloud cover cross dream drink early earth wall walls carry carried boat boats stop step stone stones wood woods rock rocks roof door floor field fields fence tower tools tool tail tall talk tell told walk warm wash watch wheel wind window winter summer autumn hand hands hard head hear heard heart hold hole hope horse hour cold color come cook corn cough coat cloth clothes paper path picture piece pile pipe pole pull push rain rich ring road rope room round salt sand save school seed seeds ship shoe shoes shop short show side sign sing sister snow soap soft soil song soon soup spoon steel stick store storm street strong sugar sweet table take tame taste tent thin throw tiger time tired today tooth town toys train tree trees true trust turn wake want warn wear well west wide wild wine wise wish wolf woman word work worm yard year baby back bake ball bank barn basket bath bear beard beat beer bell belt bend bird birds bite black blood blow blue bone book bowl brave brick bridge bring broken brother build burn bush busy butter cake call camp care cart carts cat cave chair change cheap child clay climb corner count cousin crow cup cut dark daughter dead deep deer dig dirt dish dog doll down draw dress drive drop drum dry duck dust each east easy empty enemy engine even evening ever eyes face fair fall family far farm fast father feed feel feet fight fill find fine finger fire fish flag flat flies flood flour flower food foot forest fork free friend from frog front fruit full game garden gate gift girl give glad goat gold good grain grand grass gray green grow guest hair half hall hammer hang happy hard harvest hate head heavy help high hill home honey hunt husband idea island jump keep kill kind king knife knock knot know lake lamp land last late laugh lazy leaf lean learn leave left lend letter light like line lion list live load lock long look lose loud luck lunch machine make many market meat meet melt metal milk mill mind mine mirror moon more morning most mother mountain mouse mouth move much music must nail name near neck need nest news next nice nine none noon north nose note nothing number ocean often oil only open other oven owner paint pair party pass past peace pear pen people pepper phone pick pig pillow pink plan plane plate play plow pocket poor pot power press price pull queen quiet race read ready real rest rice ride right ripe rise river rubber rule run sad safe sail same saw scared seat second secret sell send seven shade shake shape share sharp sheep shelf shelter shine shirt shore shoulder shout shovel shut sick silver simple sleep slow smell smile smoke sorry sound south speak spear speed spend spring square stairs star stars start stay steam still stomach stop story straight strange stream strike string sun swim sword tail teach team tear thank thick thief thing thirsty throat thunder tomorrow tongue tool torch touch tower track trade travel trouble truck uncle under until upon useful valley very village visit voice wagon wait wander war water wave weak weather week weight wet what white whole wife will win wing wire with wool world worry wound write wrong yellow young zebra computer internet robot rocket electric power bulb glass copper bronze iron medicine shelter blanket candle lantern kiln plow quern sledge canoe raft'.split(' ');
  function clean(s) { return ' ' + String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['\u2019]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function root(w) { return w.length > 5 ? w.replace(/(ing|ers|er|ed|ies|es|s|ly)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w; }
  /* How many letters are wrong, two that have changed places counting as one. */
  function typos(a, b) { var i, j, d = [], n; for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) { d[i][j] = !i ? j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } } n = d[a.length][b.length]; return n; }
  var LEX = null;
  function lexicon() { var k; if (LEX) return LEX; LEX = { words: {}, list: [] }; FILLER.concat(PLAIN, Object.keys(TRADES)).forEach(function (w) { LEX.words[w] = 1; }); for (k in NOTE) NOTE[k].split('|').forEach(function (s, i) { var t = s.split(' '); t.forEach(function (w) { LEX.words[w] = 1; }); LEX.list.push([k, t.map(root), t, i]); }); return LEX; }
  function same(word, r, raw) { if (word.r === r || word.w === raw) return true; if (word.known || raw.length < 4 || word.w.length < 4) return false; return typos(word.w, raw) <= (raw.length > 7 ? 2 : 1) && (raw.length > 4 || word.w[0] === raw[0]); }
  /* {k, to, x} | null: what a note asks somebody to live for. */
  function understand(text, p) {
    var s = clean(text), L = lexicon(), words = s.trim().split(' ').map(function (w) { return { w: w, r: root(w), known: !!L.words[w] }; }), top = 0, out = null, make = / (build|make|invent|craft|construct|create) /.test(s), t = town(p), name = null, S = G.S, item, k, no = / (dont|do not|stop|forget|give up|no more|never) /.test(s);
    name = S.people.concat(S.gone.slice(-40)).filter(function (q) { var n = clean(q.name); return q !== p && s.indexOf(n) >= 0 && (n.trim().length > 3 || String(text).indexOf(q.name) >= 0); }).sort(function (a, b) { return (b.town === p.town ? 1 : 0) + bond(p, b) / 100 - (a.town === p.town ? 1 : 0) - bond(p, a) / 100; })[0] || null;
    L.list.forEach(function (l) {
      var n = 0, i, j, hit; for (i = 0; i < l[1].length; i++) { hit = false; for (j = 0; j < words.length && !hit; j++) if (same(words[j], l[1][i], l[2][i])) hit = true; if (!hit) return; n += FILLER.indexOf(l[2][i]) >= 0 ? 0.6 : Math.min(8, l[2][i].length); }
      if ((l[0] === 'amends' || l[0] === 'even' || l[0] === 'visit' || l[0] === 'treefor') && !name) { if (l[0] !== 'visit' || !/ (son|daughter|mother|father|sister|brother|family|mom|dad|parents|children|kids) /.test(s)) return; }
      if (make && /^(sail|fly|play|read|supper|stars|swim)$/.test(l[0]) && !/make (music|dinner)|build bridges/.test(l[2].join(' '))) return; if (/^(found|house)$/.test(l[0]) && / (wall|walls|tower|bridge|road|temple|statue|monument|castle|palace) /.test(s)) return;
      n += (l[1].length - 1) * 4 - l[3] * 0.001; if (n > top) { top = n; out = l[0]; }
    });
    for (k in TRADES) if (words.some(function (w) { return same(w, root(k), k); }) && (/ (best|great|good|better|famous|become|be|master|like|learn|proper|skilled) /.test(s)) && 9 > top) { top = 9; out = 'best'; item = TRADES[k]; }
    if (/ (inner peace|peace and quiet|in peace|at peace|find peace|some peace) /.test(s)) out = 'peace';
    if (!out || top < 2.6) return null; if (no && !/^(nothing|hunger|peace|endwar|even|woods|old|remembered)$/.test(out)) return { k: out, not: 1 };
    if (out === 'family') out = p.kids.length ? 'family' : 'child'; if (out === 'play') { item = MUSIC.filter(function (m) { return s.indexOf(CALL[m]) >= 0 || words.some(function (w) { return same(w, CALL[m], CALL[m]); }); })[0]; }
    if (out === 'thing') item = FINE.filter(function (id) { return words.some(function (w) { return same(w, root(lower(G.nameOf(id)).split(' ').pop()), lower(G.nameOf(id)).split(' ').pop()); }); })[0];
    if (out === 'tame') item = Object.keys(BEASTS).filter(function (b) { return words.some(function (w) { return same(w, b, b); }); })[0]; if (out === 'town') item = (S.towns.filter(function (o) { return o !== t && s.indexOf(clean(o.name.replace(/^The /, ''))) >= 0; })[0] || {}).id;
    return { k: out, name: name, item: item };
  }
  /* A note that names somebody they live with is about that person, not about the town over the hill: js/50-sim.js asks before it looks for a cause. */
  G.goalOwn = function (text, p) { var r; if (G.age(p) < 12) return false; r = understand(text, p); return !!(r && ((r.name && /^(amends|even|friend|visit|love|treefor)$/.test(r.k)) || (r.k === 'peace' && !/ (war|fight|fighting|town|towns|village|city|neighbou?rs?|them|others|enemy|enemies) /.test(clean(text)) && !G.S.towns.some(function (t) { return clean(text).indexOf(clean(t.name.replace(/^The /, ''))) >= 0; })) || r.k === 'found')); };
  /* What it would be for this person: the goal as it could begin today, or null if it cannot. */
  function offered(p, r) {
    var a = G.age(p), q = r.name;
    return inTown(town(p), function () {
      var c = null, id, l; if (r.k === 'parent') return inherit(p);
      if (r.k === 'amends') return q && q.died === undefined ? { k: 'amends', to: q.id, x: q.name, words: 'to make up with ' + q.name } : null; if (r.k === 'even') return q && q.died === undefined && G.age(q) >= 14 ? { k: 'even', to: q.id, x: q.name, words: 'to get even with ' + q.name } : null;
      if (r.k === 'treefor' && q && q.died !== undefined) return possible('treefor', p, a, q); if (r.k === 'visit' && q) return q.died === undefined && q.town !== p.town ? { k: 'visit', to: q.id, x: q.name, y: low(G.town(q.town).name), words: 'to see ' + q.name + ' again' } : null;
      if (r.k === 'best' && r.item) { q = rival(p, r.item); if (!q || (q.skill[r.item] || 0) <= (p.skill[r.item] || 0)) return null; id = r.item === p.trade && a >= 18 ? lower(G.calling(p)) : CRAFT[r.item]; if (/^(the |one of|elder|leader|head|keeper of|speaker|elected)/.test(id)) id = CRAFT[r.item]; return { k: 'best', to: r.item, x: id, y: q.name, words: 'to be the best ' + id + ' here' }; }
      if (r.k === 'play' && r.item) return known(r.item) && stock(r.item) >= 1 && mem(p).play !== r.item ? { k: 'play', to: r.item, x: CALL[r.item], words: 'to play the ' + CALL[r.item] } : null; if (r.k === 'thing' && r.item) return known(r.item) && mem(p).own !== r.item ? { k: 'thing', to: r.item, x: G.an(r.item), words: OF_ALL[r.item] || 'to have ' + G.an(r.item) } : null;
      if (r.k === 'tame' && r.item) return wild(p, r.item) ? { k: 'tame', to: r.item, x: lower(BEASTS[r.item]).replace(/^a (wild )?/, ''), words: 'to tame ' + BEASTS[r.item] } : null; if (r.k === 'town' && r.item && !been(p)) return { k: 'town', to: r.item, x: low(G.town(r.item).name), words: 'to see ' + low(G.town(r.item).name) };
      if (r.k === 'old') { return a < 78 ? { k: 'old', to: 80, words: 'to grow very old' } : null; }
      if (r.k === 'family') { l = mother(p); return p.mate && l && G.age(l) < 42 && p.kids.length < 8 ? { k: 'family', to: Math.max(3, p.kids.length + 1), words: p.kids.length > 2 ? 'to have one more child' : 'to have a big family' } : possible('grown', p, a); }
      c = possible(r.k, p, a); for (l = 0; l < 4 && !c && (r.k === 'thing' || r.k === 'best'); l++) c = possible(r.k, p, a); return c;
    });
  }
  var ROOTED = ['{p} woke up wanting something: {goal}.', '{p} was quiet at breakfast, and then said it out loud: {goal}. That would be something.', 'Something has taken root in {p}: {goal}.', '{p} had a dream, and has been looking out of the door ever since. What {he} wants is {goal}.'];
  var SHAKEN = ['Dreamed it, smiled, and got up: {goal}. It is a nice thought for somebody else.', 'Had a dream about it: {goal}. By noon it had shrunk to the size of a pea.', 'Dreamed that it was time {goal}. Thought about it while tying a shoe, and then the shoe was tied.', 'It was a good dream: {goal}. But there is already something else in that place.'], THERE = ['Dreamed of something that has already happened. It was longer in the dream.', 'Dreamed of it once more, the way it really was. Woke up smiling.', 'Had a dream about something {he} already has, and was glad to find it still there in the morning.'], CANNOT = ['Dreamed of something that cannot be, and was a little sad about it until lunch.', 'It was a beautiful dream. It would need another life, or at least another town.', 'Dreamed of it, and laughed. If only.'];
  var LETGO = ['Woke up, and it was gone: {goal}. It is easier to breathe.', 'Dreamed that it was all right not to want it anymore: {goal}. It is.'];
  /* The morning after. Gives {saw: what the dream looked like, took: did it take root, words}, or null if the note was not about this. cause: the note has become a cause already (js/49-persuade.js). */
  G.goalFromDream = function (p, text, cause) {
    var a = G.age(p), g = p.goal, r, c, yes, m, q, o; if (a < 12 || (p.dream && p.dream.work && p.dream.work.k)) return null;
    if (cause) { c = cause.k === 'lead' && cause.to === p.id ? { k: 'lead', words: 'to have the last word one day' } : cause.k === 'law' && G.LAW[cause.to] ? { k: 'law', to: cause.to, x: G.politics.lawName({ id: cause.to }), words: 'to see a law made: ' + G.politics.lawName({ id: cause.to }) } : null; if (!c || !(p.dream && p.dream.cause) || (g && g.k === c.k)) return null; c.from = 'dream'; c.why = quote(text); swap(p, c); return { k: c.k, saw: '', took: true, words: c.words }; }
    r = understand(text, p); if (!r) return null; q = K[r.k];
    if (r.not) { if (!g || g.done !== undefined || (g.s || g.k) !== r.k || !G.chance(0.6)) return null; G.note(p, 'dream', q.icon, fill(G.pick(LETGO), p, { goal: g.words }), '', null); keep(p, g, 'changed', CHANGED); p.goal = null; return { k: r.k, saw: 'putting something heavy down, and walking on', took: true, words: '' }; }
    m = mem(p); if (g && g.done === undefined && (g.s || g.k) === r.k && (!r.name || r.name.id === g.to)) { g.m.c = r3(Math.min(1, (g.m.c || 0) + 0.12)); g.since = Math.min(g.since, G.S.tick - 1); G.note(p, 'dream', q.icon, fill(G.pick(['It was in the dream, too: {goal}. Got up before the others.', 'Dreamed of it again: {goal}. It must mean something.', 'Even at night: {goal}.']), p, { goal: g.words }), '', null); return { k: r.k, saw: look(q, p, g), took: true, words: g.words }; }
    c = offered(p, r); o = c ? { x: c.x, y: c.y } : { x: r.name ? r.name.name : '', y: '' }; m.dreamt = m.dreamt && m.dreamt[0] === r.k ? [r.k, m.dreamt[1] + 1] : [r.k, 1];
    if (!c) { if (/^(thing|play|fly|sail|read|supper|house|heal|dance|found)$/.test(r.k) && !(p.goals || []).some(function (e) { return e.k === r.k && e.how === 'reached'; })) return null; G.note(p, 'dream', q.icon, fill(G.pick((p.goals || []).some(function (e) { return e.k === r.k && e.how === 'reached'; }) || m[{ town: 'away', mount: 'top', nothing: 'idle' }[r.k] || r.k] !== undefined || /^(hunger|love|child|friend|best|lead)$/.test(r.k) ? THERE : CANNOT), p), '', null); return { k: r.k, saw: look(q, p, o), took: false, words: '' }; }
    yes = 0.55 + G.clamp((q.w ? weight(r.k, p, a) / q.w : 0.6) - 0.5, -0.35, 0.8) * 0.4 + (m.dreamt[1] - 1) * 0.26 - (g && g.done === undefined ? g.n * 0.4 + (g.from === 'dream' && G.since(g.since) < 2 ? 0.1 : 0) : 0) + (p.trait.curious - 0.5) * 0.16 + (a < 18 ? 0.08 : a > 66 ? -0.05 : 0) + (G._.sway ? G._.sway(p) * 0.8 : 0);          // whose voice it was: js/49-voice.js
    if (!G.chance(G.clamp(yes, 0.1, 0.93 + (G._.sway ? G._.sway(p) * 0.07 : 0)))) { G.note(p, 'dream', q.icon, fill(G.pick(SHAKEN), p, { goal: c.words }), '', null); return { k: r.k, saw: look(q, p, o), took: false, words: c.words }; }
    delete m.dreamt; c.from = 'dream'; c.why = quote(text); if (r.k === 'family' || r.k === 'child') p.wish = Math.min(7, Math.max(p.wish || 4, p.kids.length + 1)); swap(p, c); G.log('goal', fill(G.pick(ROOTED), p, { goal: c.words }), { who: [p.id] });
    return { k: r.k, saw: look(q, p, c), took: true, words: c.words };
  };
  function look(q, p, o) { return fill(G.pick(q.dream || ['something that seemed very near']), p, { x: o.x || 'somebody', y: o.y || '' }).replace(/^[A-Z]/, function (c) { return c.toLowerCase(); }).replace(/^\u201c/, '\u201c'); }
  function quote(text) { return G.pick(WHY.dream) + ' \u201c' + String(text).replace(/[{}<>\u201c\u201d]/g, '').trim() + '\u201d'; }

  /* ================================================================ telling it */
  var CHANGED = ['Then other things mattered more.', 'Let go of it at {n}, without slamming any doors.', 'Stopped at {n}. It had been a good thing to want.', 'At {n} it was gone, like a tune.', 'Put it down somewhere at {n}, and did not go back for it.', 'It faded, and at {n} {he} noticed.', 'Until {n}. One cannot want everything.', 'By {n} it had become a story about somebody younger.', 'Gave it up at {n}, and slept well.', 'At {n} something else was louder.', 'Then life had another idea.', 'Was {n} when it stopped keeping {him} awake.'], FOLLOW = ['Did it at {n}, for {of}.', 'Got there at {n}, and told the stone about it.', '{of} had wanted it first. It took two lives, and it was worth it, {he} said.'], ASBEFORE = ['{of} had not managed it either. It runs in the family, people said, and they said it kindly.', 'Neither {of} nor {he} got there. Perhaps somebody will.'];
  var ENOUGH = ['That is enough, {he} says.', 'Is not looking for anything new. The evenings are good.', 'Wants nothing more than this.'];
  /* How old somebody was at a certain moment, also if they are gone. */
  function ageAt(p, tick) { return G.age(p) - (p.died !== undefined ? (G.cal(p.died) - G.cal(tick)) / (DAY * C.YEAR) : G.since(tick)); }
  function endOf(p, e) { var q = K[e.s || e.k], l, o; if (!q) return ''; o = { x: e.x, y: e.y || 'Somebody', c: num(e.c || 0), n: num(Math.floor(ageAt(p, e.until))), of: e.of }; l = e.how === 'reached' ? (e.of ? FOLLOW : q.was) : e.how === 'changed' ? CHANGED : e.of ? ASBEFORE : q.no; return fill(l[(e.v || 0) % l.length], p, o); }
  /* What somebody wanted, one after the other, and what became of it: ['Wanted to see the sea. Saw it at 61, stood there for an hour, and went home happy.', ...] */
  G.goalsOf = function (p) { return (p.goals || []).map(function (e) { return { k: e.k, icon: (K[e.s || e.k] || K.old).icon, words: e.words, how: e.how, until: e.until, text: 'Wanted ' + e.words + '. ' + endOf(p, e) }; }); };
  /* For the card of somebody alive. Asks and changes nothing. */
  G.goalOf = function (p) {
    var g = p.goal, q, o, l; if (p.died !== undefined || G.age(p) < 12) return null; l = G.goalsOf(p); if (!g) return l.length ? { words: '', icon: 'ui_question', n: 0, how: '', far: 'Is thinking about what comes next.', since: null, past: l } : null;
    return inTown(town(p), function () {
      q = kind(g); o = slots(p, g); o.of = g.of; if (g.done !== undefined) l = l.slice(0, -1);
      return { k: g.k, words: g.words, icon: q.icon, n: g.n || 0, since: g.since, from: g.from, why: g.why || '', done: g.done !== undefined, enough: !!g.enough, past: l, how: g.done !== undefined ? (g.enough ? fill(steady(ENOUGH, p.id, 5), p) : '') : g.of && !q.how ? '' : fill(steady(q.how, p.id, g.since % 97), p, o),
        far: g.done !== undefined ? fill((g.of ? FOLLOW : q.was)[(g.v || 0) % (g.of ? FOLLOW : q.was).length], p, Object.assign(o, { n: num(Math.floor(ageAt(p, g.done))) })) : fill(q.far ? q.far(p, g) || '' : '', p, o) };
    });
  };
  /* Kept with the record of somebody who has died. What was still open stays open. */
  G.goalsKept = function (p, rec) { var g = p.goal; if (g && g.done === undefined) { g.c = g.c || g.m.t; keep(p, g, g.k === 'remembered' && (p.kids.length || p.made.length) && G.chance(0.7) ? 'reached' : 'too late', kind(g).no); } if (p.goals && p.goals.length) rec.goals = p.goals.map(function (e) { e = Object.assign({}, e); delete e.n; return e; }); };
  /* One sentence in the farewell, not every time. */
  G.goalBye = function (p) {
    var g = p.goal, l = (p.goals || []).filter(function (e) { return e.how === 'reached' && e.k !== 'even' && e.k !== 'spring'; }), e; if (!G.chance(0.45)) return '';
    if (g && g.done === undefined && G.chance(l.length ? 0.35 : 0.8)) return ' ' + fill(G.pick(['{he} had wanted {goal}, and nearly got there.', '{he} had always wanted {goal}. It would have been next year.', 'What {he} still wanted was {goal}.']), p, { goal: g.words });
    e = l.length ? G.pick(l) : null; return e ? ' ' + fill(G.pick(['{he} had wanted {goal}, and did.', '{he} had always wanted {goal}. {he} got there at {n}.', 'All {he} had ever wanted was {goal}, people say, and that is what happened.']), p, { goal: e.words, n: Math.floor(ageAt(p, e.until)) }) : '';
  };
  /* What goes through somebody's head, for the card. r: 0..1, a number that stays the same for a while. */
  G.goalThought = function (p, r) { var g = p.goal, q; if (!g || g.done !== undefined || r > 0.24) return null; q = kind(g); return q.say ? fill(steady(q.say, p.id, Math.floor(r * 100)), p, slots(p, g)) : null; };

  /* ---- talking about it: js/45-talk.js asks ---- */
  G.goalTalk = function (p, q) {
    var g = p.goal, a = G.age(q); if (!g || g.done !== undefined || G.age(p) < 12 || a < 12 || g.k === 'even' && g.to === q.id || g.k === 'peace' || !G.chance(0.3)) return null;
    return { topic: 'life', w: 7, slots: { goal: g.words }, after: function () {
      var only = {}, k = g.s || g.k; G.bond(p, q, 1.6); p.need.joy = Math.min(100, p.need.joy + 4); if (p.goal !== g || !K[k].w || k === 'best' || k === 'law') return;
      only[k] = 1; nudge(q, only, 'friend', G.pick(WHY.friend), (0.1 + bond(p, q) / 260) * Math.min(1, 0.15 + G.share()), p);
    } };
  };
  /* Children ask the old ones whether they got what they wanted, and get an answer. */
  G.goalAsk = function (p, q) {
    var l = (q.goals || []).filter(function (e) { return e.how !== 'changed' && e.k !== 'even'; }), e = l.length ? l[Math.floor(G.rnd() * l.length)] : null, g = q.goal; if (!e && g && g.done === undefined && g.k !== 'even') e = { words: g.words, how: 'too late' }; if (!e || !G.chance(0.4)) return null;
    return { topic: e.how === 'reached' ? 'life_yes' : 'life_no', w: 13, slots: { goal: e.words }, after: function () { G.bond(p, q, 3); q.need.joy = Math.min(100, q.need.joy + 10); if (e.k && K[e.k] && K[e.k].young && K[e.k].w) mem(p).heard = [e.k, q.name]; } };
  };
  G._.goals = { understand: understand, choose: choose, weight: weight, begin: begin, reach: reach, offered: offered, kind: kind, next: next, measure: measure, fill: fill, WHY: WHY, lists: { WANTS: WANTS, TURNS: TURNS, LATE: LATE, DONE: DONE, FOR: FOR, CHANGED: CHANGED, FOLLOW: FOLLOW, ASBEFORE: ASBEFORE, ENOUGH: ENOUGH, ROOTED: ROOTED, SHAKEN: SHAKEN, THERE: THERE, CANNOT: CANNOT, LETGO: LETGO } };          // for tests
})();
