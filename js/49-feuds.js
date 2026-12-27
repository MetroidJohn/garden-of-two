/* Garden of Two — quarrels at every size inside a town. Two people stop talking over a borrowed axe, over somebody both of them like, over who lit the stars. Mostly it
   wears off, and one evening one of them walks over. Now and then one of them hits the other, and somebody pulls them apart by the sleeves. Groups fall out as well: those
   who want to share everything and those who do not, two faiths, two families after somebody was hurt, those who stand behind whoever decides and those who have had
   enough. They shout at each other across the fire. Once in a while they bring sticks, and once in a very long while more than that. Whoever loses falls silent, or packs,
   and goes where it is done their way. Every side in here has a point.

   Saved, all plain data:
     S.grudges  [{id, a, b: person ids, a was hurt first, heat: 0..100, why: 'ideal' | 'love' | 'work' | 'faith' | 'blood' | 'rule' | 'words', n: {k: the reason in OVER, how: which words, names for them},
                  since, next: no fists before this tick, fights, state: 'words' | 'fists' | 'duel', plan: 'words' | 'sorry' | 'blows' | 'duel' for today, by: whose plan, at: from which tick on}]
     S.feuds    [{id, town, a, b: {k: 'side' | 'faith' | 'house' | 'rule', id, name}, about, name, heat, since, state: 'words' | 'fists' | 'arms', fights: [{tick, won, hurt, dead}], tired: {a, b}, next, at, lost, n}]
     S.feudsOver  the same, with until and how: 'talked' | 'tired' | 'silent' | 'left' | 'power' | 'war' | 'woe' | 'gone' | 'stays'
     S.frays    fights that are going on right now, see fray()       town.stir {'12|15': heat} what has not become a quarrel yet       town.truce {'12|15': until when, on the calendar}
   The fighting itself is in js/49-war.js. Whether somebody hits, hits back or makes up, their own second network decides (js/35-brain.js). With S.noWar all of it stays words. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, K = G.politics, NONE = [];
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function round(v) { return Math.round(v * 10) / 10; }
  function ids(l) { return l.map(function (p) { return p.id; }); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function put(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined || o[k] === null ? '' : o[k]; }); }
  function fill(s, o) { return put(s, o).replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function namesOf(l) { return l.length > 4 ? l.slice(0, 3).map(function (p) { return p.name; }).join(', ') + ' and ' + K.count(l.length - 3) + ' more' : G.list(l.map(function (p) { return p.name; })); }
  /* One of several ways to say it, but not one that was used lately. */
  function fresh(list, kind) {
    var log = G.S.log, late = [], i, l; for (i = log.length - 1; i >= 0 && late.length < 10; i--) if (log[i].kind === kind) late.push(log[i].text);
    l = list.filter(function (s) { var m = s.split(/\{\w+\}/).sort(function (a, b) { return b.length - a.length; })[0]; return !late.some(function (t) { return t.indexOf(m) >= 0; }); }); return G.pick(l.length ? l : list);
  }
  function span(from) { return G._war ? G._war.span(from, G.S.tick) : 'a long time'; }
  /* Quarrels are lived, but how often they come is written on the calendar: when every day of the year is lived, much less happens on each of them. G.often() is the same for a chance. */
  function pace() { return Math.pow(G.share(), 0.8); }
  /* A few hard words are different: they come more often than that and weigh less, because somebody who watches every day would like to see them. */
  function small() { return Math.pow(G.share(), 0.4); }
  function grown(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest && G.age(p) >= 16; }); }
  function baby(p) { return p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 3; }); }
  /* Nobody who is ill, with child, leaving, too young or too old is asked to fight. */
  function able(p, most) { var a = G.age(p); return a >= 17 && a < (most || 56) && !p.sick && !p.preg && !p.leaving && !p.at && !p.guest && p.health > 35; }
  function glad(p, n) { p.need.joy = G.clamp(p.need.joy + n, 5, 100); }
  /* What the second network gets to see when somebody looks at somebody they are angry with. */
  function sees(p, q, heat) { var v = G.idealsOf(q), it = {}, k; for (k in v) it[k] = v[k] / 100; return { it: it, by: q, heat: heat, kin: G.related(p, q) }; }

  /* ================================================================ what two people fall out over
     {a} is the one who was hurt, {b} the one who did it, or is said to have. why: for the panels, about: what it is about, how: how it began, fit: could it have happened to these two? The names for the words, or null. */
  var LENT = 'rock_knife hand_axe stone_axe copper_axe bronze_knife basket pot storage_jar net sledge hoe sickle plow saw cart barrel lantern drum lyre bone_flute book camera bicycle sewing_machine radio'.split(' ');
  var ABOUT = { own: 'what belongs to whom', open: 'who may stay', new: 'whether things may change', peace: 'whether one hits back', free: 'who may tell whom what to do', earth: 'how many trees are enough', sky: 'whether anybody is up there' };
  var OVER = {
    borrowed: { why: 'work', w: 1.5, about: 'a borrowed {x}', how: ['{b} borrowed a {x} from {a} and brought it back in two pieces. Both of them were clean.', '{a} lent {b} a {x}. It came back crooked, and without a word.', '{b} had borrowed the {x} of {a}, and put it back at night, so that nobody would see what was wrong with it.'],
      fit: function () { var x = G.pick(LENT.filter(known)); return x ? { x: lower(G.INV[x].name) } : null; } },
    joke: { why: 'words', w: 1.4, about: 'a joke about {y}', how: ['{b} asked {a} whether the {x} was finished or had given up. Everybody laughed except {a}.', '{b} walked once around the {x} that {a} had made and asked which side was the front.', '{a} had worked on the {x} for days. {b} called it brave.'],
      fit: function (a, b, t) { var x = G.pick(a.made.concat(G.S.builds.filter(function (q) { return q.by === a.id && q.town === t.id && q.k !== 'site'; }).map(function (q) { return q.k; })).filter(function (k) { return G.item(k) && /^an? /.test(G.an(k)); })); return x && b.trait.playful > 0.35 ? { x: G.the(x).replace(/^the /, ''), y: G.an(x) } : null; } },
    spot: { why: 'work', w: 2, about: 'a dry place to sit', how: ['It rained, and there was one dry corner, and {a} and {b} had both seen it first.', '{b} moved the blanket of {a} half a step to the left. It was the half step where the roof leaks.', '{a} went to look at the rain. When {a} came back, {b} was asleep in the dry spot.'],
      fit: function () { return /rain|storm|snow|blizzard/.test(G.S.sky.kind) ? {} : null; } },
    turn: { why: 'work', w: 1, about: 'whose turn it was', how: ['It was the turn of {b} to carry the water. {a} carried it, and put it down very loudly.', '{a} did the work of {b} for one day, and then for another one, and counted.', '{a} and {b} both say they mended the fence last time. The fence is broken.'],
      fit: function () { return G.built('pen').length + G.built('field').length ? {} : null; } },
    purse: { why: 'work', w: 2.4, about: 'who has how much', how: ['{b} counted coins after supper, and did it slowly. {a} was sitting next to them.', '{a} says that a purse like the one of {b} cannot be filled by work. {b} says that {a} should try it.', '{b} paid for everybody. {a} would have liked to be asked.'],
      fit: function (a, b) { return G.purseGap && G.purseGap(a, b) ? {} : null; } },
    snore: { why: 'words', w: 1.4, about: 'who snores', how: ['{b} snores. {a} sleeps on the other side of a thin wall, or rather does not.', '{a} and {b} share a roof, and have not agreed on anything under it, beginning with the door.', '{a} says that {b} snores. {b} says that {a} only dreams it.'], fit: function (a, b) { return a.home && a.home === b.home ? {} : null; } },
    child: { why: 'words', w: 1.3, about: 'two children and one toy', how: ['The children of {a} and {b} fought over a toy and made up before supper. {a} and {b} are still at it.', '{b} told {a} how one raises children. Nobody had asked.', 'A child of {b} said something to a child of {a} that it can only have heard at home.'],
      fit: function (a, b) { function small(p) { return p.kids.some(function (id) { var k = person(id); return k && G.age(k) > 3 && G.age(k) < 13; }); } return small(a) && small(b) ? {} : null; } },
    said: { why: 'words', w: 1.2, about: 'something that was said', how: ['{b} said something about the cooking of {a}. It was true, and that was the worst part.', '{b} told a story by the fire. It was a good story, and {a} was in it.', '{a} said good morning to {b} twice, and {b} said nothing, twice.', 'Nobody remembers who said the first word. {a} says it was {b}.'], fit: function () { return {}; } },
    love: { why: 'love', w: 4, about: '{x}', how: ['{a} and {b} both walked the long way home, past the door of {x}, and met there.', 'Both {a} and {b} like {x}, and both of them have noticed.', '{x} laughed at something {b} had said. {a} had been saying something, too.'],
      fit: function (a, b, t) { var x = a.mate || b.mate ? null : grown(t).filter(function (q) { return q !== a && q !== b && (a.bond[q.id] || 0) > 24 && (b.bond[q.id] || 0) > 24 && G.couldPair(a, q) && G.couldPair(b, q); })[0]; return x ? { x: x.name } : null; } },
    chosen: { why: 'love', about: '{x}', how: ['{x} chose {b}. {a} says that it does not matter, and says it often.', '{a} had been about to say something to {x} for a long time. {b} simply said it.', '{x} and {b} are together now. {a} wished them luck, and did not come to supper.'] },
    faith: { why: 'faith', w: 2, about: 'what one believes', how: ['{b} made a face while {a} was talking about {f}.', '{a} told {b} about {f}. {b} asked for proof, and went on asking.', 'It was an evening of {f}, and {a} was being quiet. {b} was hammering.'],
      fit: function (a, b, t) { var f = a.faith && G.byId(G.S.faiths, a.faith.id); return f && !(b.faith && b.faith.id === f.id) && (b.faith || G.idealsOf(b).sky < 0) && !(G.law('belief', t) && G.chance(0.8)) ? { f: low(f.name) } : null; } },
    rule: { why: 'rule', w: 2, about: 'who decides', how: ['{a} would like {h} to go. {b} would like {a} to go.', '{b} does whatever {h} says. So does a cart, said {a}.', '{a} and {b} argued about {h} until the fire was out, and then went on in the dark.'],
      fit: function (a, b, t) { var h = t.rule && person(t.rule.head); return h && a !== h && G.approves(a, t) < 42 && (b === h || G.approves(b, t) > 56) ? { h: h.name, k: b === h ? 'head' : 'rule' } : null; } },
    head: { why: 'rule', about: 'who decides', how: ['{b} decides in {town}. {a} has asked why, several times, in front of everybody.', '{a} listened to what {b} had decided, and asked who had asked for it.', '{b} has the last word in {town}. {a} would like to have it once.'] },
    ideal: { why: 'ideal', w: 2, about: '{z}', how: ['{a} says: {s}. {b} says: {r}. By now they have both said it quite often.', '{a} and {b} began to talk about {z}, and then stopped talking at all.', '{a} knows exactly why {b} is wrong about {z}. {b} knows it the other way around.'],
      fit: function (a, b, t, more) {
        var v = G.idealsOf(a), w = G.idealsOf(b), best = more && more.k, top = 34, k; if (!best) for (k in v) if (v[k] * w[k] < 0 && Math.sqrt(-v[k] * w[k]) > top) { top = Math.sqrt(-v[k] * w[k]); best = k; }
        return best ? { z: ABOUT[best], s: lower(G.IDEALS[best][v[best] > 0 ? 0 : 1].text), r: lower(G.IDEALS[best][v[best] > 0 ? 1 : 0].text) } : null;
      } },
    blood: { why: 'blood', about: 'what happened to {x}', how: ['{b} hurt {x}. {a} belongs to {x}, and has not looked at {b} since.', '{x} came home hurt, and it was {b} who had done it. {a} did not say anything, and meant it.', '{a} carried {x} home that day, and has not forgotten whose fault it was.'], fit: function (a, b, t, more) { return more && more.x ? { x: more.x } : null; } },
    /* and what js/49-morals.js has seen somebody do: G.grudge(a, b, n, 'work', {k: the deed}) */
    took: { why: 'work', about: 'something from the stores', how: ['{b} took something from the stores at night. {a} had counted.', '{a} saw {b} come out of the stores in the dark, with something under one arm. {b} says that it was a cold night.'] },
    keptit: { why: 'work', about: 'something that was found', how: ['{b} found something that belongs to {a}, and kept it. {a} found out.', '{a} had looked for it everywhere, except in the house of {b}.'] },
    hid: { why: 'work', about: 'something behind the house', how: ['{b} had hidden something behind the house. {a} tripped over it.', '{b} said that there was nothing left. {a} knew where to look.'] },
    broke: { why: 'work', about: 'a promise', how: ['{b} had promised {a} something. {a} is still waiting.', '{a} waited for {b} until it was dark. {b} had forgotten.'] },
    told: { why: 'words', about: 'a story that was told', how: ['There was a story that only {a} and {b} knew. Now everybody knows it.', '{b} told something about {a} that was true, and that nobody had needed to know.'] },
    cheated: { why: 'work', about: 'an even share', how: ['{b} divided something into two halves, and one of them was larger. {a} got the other one.', '{b} counted out loud, and {a} counted quietly. They did not come to the same number.'] },
    passed: { why: 'words', about: 'a hand that was not held out', how: ['{a} needed help, and {b} saw it, and walked on.', '{a} called. {b} says that it was too windy to hear anything.'] },
    idle: { why: 'work', about: 'who does the work', how: ['{a} carried stones all day. {b} lay in the grass and said that they looked heavy.', '{b} had a sore back until supper. {a} had been watching the back.'] },
    law: { why: 'rule', about: 'a law', how: ['{a} keeps to a law that {b} keeps to only while somebody is looking. {a} was looking.', '{b} says that it is only a small law. {a} says that this is how it begins.'] },
    verdict: { why: 'rule', about: 'what was decided', how: ['{b} decided about something that {a} had done. {a} would have decided it differently.', '{a} had to make up for something in front of everybody, because {b} had said so.'] },
    idol: { why: 'faith', about: 'what lies in the grass', how: ['{b} pushed over something that was dear to {a}. It was only wood, says {b}. It was not, says {a}.', '{a} found it lying in the grass one morning, and knew that it was {b}.'] },
    lenient: { why: 'rule', about: 'what was decided', how: ['{a} thinks that {b} got away with it.', 'It was decided that {b} had meant no harm. Nobody had asked {a}.'] }
  }, FIRST = { ideal: 'ideal', love: 'love', work: 'borrowed', faith: 'faith', blood: 'blood', rule: 'rule', words: 'said' };
  function about(g) { return put(OVER[g.n.k].about, g.n); }
  function how(g) { return fill(OVER[g.n.k].how[g.n.how] || OVER[g.n.k].how[0], g.n); }

  /* Whom somebody is angry with. Asked often, so the list is kept at hand. */
  var book = { l: null, by: {} };
  G.on('loaded', function () { book = { l: null, by: {} }; });
  function touch() { book.l = null; } G.on('patched', touch);
  function sore(p) {
    var l = G.S.grudges || NONE; if (!l.length) return NONE;
    if (book.l !== l) { book = { l: l, by: {} }; l.forEach(function (g) { [g.a, g.b].forEach(function (id) { (book.by[id] = book.by[id] || []).push(g); }); }); }
    return book.by[p.id] || NONE;
  }
  function between(p, q) { var l = sore(p), i; for (i = 0; i < l.length; i++) if (l[i].a === q.id || l[i].b === q.id) return l[i]; return null; }
  function rival(g, p) { return person(g.a === p.id ? g.b : g.a); }
  function warm(g, n) { g.heat = round(G.clamp(g.heat + n, 0, 100)); if (!(g.top >= g.heat)) g.top = g.heat; }
  /* Husband and wife, parents and children: they quarrel too, but not in this file. */
  function near(p, q) { return p.mate === q.id || p.mom === q.id || p.dad === q.id || q.mom === p.id || q.dad === p.id; }
  function may(p, q) { return p !== q && p.died === undefined && q.died === undefined && p.trait && q.trait && G.age(p) >= 16 && G.age(q) >= 16 && !near(p, q); }
  function here(t) { var S = G.S; return S.grudges.filter(function (g) { var p = person(g.a), q = person(g.b); return p && q && p.town === t.id && q.town === t.id; }); }
  /* How much room there is for one more quarrel, 0..1. Whoever is busy not talking to three people has no time for a fourth. */
  function room(t) { return Math.max(0, 1 - here(t).length / (1.8 + grown(t).length / 6)); }

  var ANGRY = ['Is not talking to {b} anymore. {how}', 'Walked around {b} today instead of past. {how}', '{how} That is not forgotten.', 'Did not sit down where {b} was sitting. {how}'];
  var PUZZLED = ['Does not know what {a} is so angry about.', 'Said good morning to {a}. {a} looked at the sky.', 'Thinks that {a} will get over it.', 'Has explained to three people why {a} is wrong. The third one yawned.'];
  /* Whoever has the last word in a town, and the two who were here first: when they fall out with somebody, everybody hears about it. */
  function weighty(p) { var t = G.townOf(p), r = t && t.rule; return p.from === 'garden' || !!(r && r.head === p.id); }
  var SINCE = ['They have not said a word to each other since.', 'Now they do not sit at the same fire.', 'Half of {town} pretends not to notice.', 'Everybody has an opinion about it, and nobody asks them.', 'It would be easy to say sorry, and that is what makes it so hard.'];
  function begin(a, b, heat, k, n, t) {
    var S = G.S, g = between(a, b); if (g) { warm(g, heat * 0.4); return g; }                    // one more reason to be angry is not one more grudge
    if (k === 'rule' && n.k) k = n.k;
    n = Object.assign({}, n, { k: k, how: G.int(0, OVER[k].how.length - 1), a: a.name, b: b.name, town: low(t.name) });
    g = { id: G.id(), a: a.id, b: b.id, heat: 0, why: OVER[k].why, n: n, since: S.tick, next: S.tick + DAY, fights: 0, state: 'words', plan: null, by: null, at: 0 };
    warm(g, heat); S.grudges.push(g); touch(); G.bond(a, b, -8 - heat * 0.25); glad(a, -5);
    tell(a, 'grudge', 'ui_grudge', ANGRY, { b: b.name, how: how(g) }); if (G.chance(0.5)) tell(b, 'grudge', 'ui_grudge', PUZZLED, { a: a.name });
    if ((weighty(a) || weighty(b)) && heat > 30 && (t.spat === undefined || G.since(t.spat) > 7)) { t.spat = S.tick; g.told = 1; G.log('grudge', how(g) + ' ' + fill(fresh(SINCE, 'grudge'), n), { who: [a.id, b.id] }); }
    G.emit('grudge', { a: a, b: b, what: 'begins', grudge: g }); return g;
  }
  /* Something comes between two people, or more of it. n: how much of it. more: names for the words, such as {k: which ideal} or {x: who was hurt}. */
  G.grudge = function (p, q, n, why, more) {
    var t, g, k, m, talk = why === 'ideal' || why === 'words'; if (!p || !q || !(n > 0) || !may(p, q)) return null;
    t = G.townOf(p); g = between(p, q);
    if (g) { if (!talk || G.chance(Math.max(0.1, pace()))) warm(g, n * 0.7); return g; }
    if (why !== 'blood' && !G.chance(talk ? room(t) * Math.max(0.03, pace()) * 0.5 : room(t) + 0.3)) return null;                  // people disagree all the time, and mostly nothing comes of it
    return inTown(t, function () {
      k = !more || !more.k || why === 'ideal' ? null : why !== 'rule' ? more.k : t.rule && t.rule.head === q.id ? 'verdict' : 'lenient'; if (OVER[k]) return begin(p, q, 14 + n, k, {}, t);
      k = FIRST[why] || 'said'; m = OVER[k].fit ? OVER[k].fit(p, q, t, more) : null; return begin(p, q, 14 + n, m ? k : 'said', m || {}, t);
    });
  };
  /* Now and then somebody in a town has had enough of somebody else. */
  function hotAge(p) { var a = G.age(p); return a < 34 ? 0.2 : a > 56 ? -0.25 : 0; }
  function friction(p, q) {
    var s = hotAge(p) + hotAge(q) + (1 - p.trait.kind) * 0.5 + p.trait.hardy * 0.3 + (1 - q.trait.careful) * 0.2 + (p.sex === q.sex ? 0.25 : 0) + (100 - p.need.joy) / 260;
    return s - Math.min(60, p.bond[q.id] || 0) / 110 - sore(p).length * 0.3 + Math.max(0, -K.alike(p, q)) * 0.8 + (G.opposedSides(p.side, q.side) ? 0.4 : 0) + G.rnd() * 0.8;
  }
  function fallOut(t, all) {
    var i, p, q, s, top = 0.35, two = null, list = [], sum = 0, k, m, r;
    if (all.length < 4 || !G.often(0.6 * room(t))) return;
    for (i = 0; i < 18; i++) { p = G.pick(all); q = G.pick(all); if (!may(p, q) || between(p, q)) continue; s = friction(p, q); if (s > top) { top = s; two = [p, q]; } }
    if (!two) return; p = two[0]; q = two[1];
    for (k in OVER) { m = OVER[k].w && OVER[k].fit(p, q, t); if (m) { list.push([OVER[k].w, k, m]); sum += OVER[k].w; } }
    r = G.rnd() * sum; for (i = 0; i < list.length - 1 && (r -= list[i][0]) > 0; ) i++;
    k = list[i][1]; begin(p, q, G.clamp(25 + G.rnd() * 26 + (p.trait.hardy - p.trait.kind) * 14 + (k === 'love' ? 8 : 0), 14, 60), k, list[i][2], t);
  }
  /* Somebody else had been hoping. */
  function hoped(p, x, won) {
    return p !== x && p !== won && p.town === x.town && !p.mate && G.age(p) >= 18 && (p.bond[x.id] || 0) >= 30 && (!p.drawn || p.drawn === x.sex) && (!x.drawn || x.drawn === p.sex) && Math.abs(G.age(p) - G.age(x)) < 14 && !G.related(p, x) && may(p, won) && !between(p, won);
  }
  G.on('love', function (e) {
    if (!e || !e.a || !e.b || !G.S.grudges) return; var old = between(e.a, e.b); if (old) over(old, 'heart');                     // the two who could not stand each other
    [[e.a, e.b], [e.b, e.a]].forEach(function (q) { G.S.people.forEach(function (p) { if (hoped(p, q[0], q[1]) && G.chance(0.45)) begin(p, q[1], 30 + G.rnd() * 22, 'chosen', { x: q[0].name }, G.townOf(p)); }); });
  });

  /* ---------------------------------------------------------------- how it goes on */
  var WAVED = ['Raised a hand against {q} today. {q} just stood there, and it came down again by itself.', 'Stood in front of {q} with both fists closed. {q} walked past.'], STILL = ['Did not hit back today. That was harder than hitting back.', 'Let {q} shout, and went on peeling roots.'];
  var THREW = ['Threw a bowl today. It missed, and {q} swept it up without a word.', 'Told {q} everything, out loud, in front of everybody. It took a while, and then there was nothing left.', 'Shouted at {q} until the birds flew away. Slept well afterward.', 'Went up the hill and shouted the name of {q} at a stone. The stone took it well.'];
  var SHUT = ['Went over to {q} to say sorry. The door stayed shut.', 'Had thought of the right words for {q} all night. {q} did not wait for them.'];
  var AGAIN = ['Is talking to {q} again. It was easier than not talking.', 'Shook hands with {q}. Both hands were cold.', 'Had forgotten how {q} laughs.', 'Sat next to {q} tonight. Neither of them mentioned it.'];
  var QUIET = ['Made up with {b}. It had been about {about}.', 'Went over to {b} and said it. It took one breath.', 'Asked {b} for a bit of bread, and got half. That was all it took.'];
  function tell(p, key, icon, list, o) { G.noteFeeling(p, key, icon, fill(G.pick(list), o)); }
  /* They have said things to each other. */
  function hadWords(g, p, q) {
    var t = G.townOf(p), n = small(); g.plan = null; warm(g, (5 + G.rnd() * 9 + (p.trait.hardy - p.trait.kind) * 5 + (q.trait.hardy - q.trait.kind) * 3) * (1.25 - g.heat / 110) * n); G.bond(p, q, -7 * n); glad(p, -3); glad(q, -5);
    if (g.heat > 54 && G.S.tick > g.next && G.chance(0.2 * n)) toBlows(g, p, q, t);                                      // and one word leads to another
  }
  /* One of them says the word, and the other one takes it, or does not. */
  function sorry(g, p, q) {
    g.plan = null; if (G.chance(0.32 + G.wouldMakeUp(q, sees(q, p, g.heat)) * 0.75 + (heart(q) === 'peace' ? 0.4 : 0))) { over(g, 'shake', null, p); if (G.deed) { G.deed(p, 'owned', q); G.deed(q, 'forgave', p); } return true; }
    warm(g, 3); glad(p, -8); tell(p, 'grudge', 'ui_grudge', SHUT, { q: q.name }); return false;
  }
  /* Between a man and a woman, and within a family, it stays at words. */
  function could(p, q) { return !G.S.noWar && p.sex === q.sex && !G.related(p, q) && able(p) && able(q); }
  /* Does one of them lift a hand, and does the other one hit back? */
  function toBlows(g, p, q, t) {
    var a, b, x, y; if (!could(p, q)) return false;
    a = G.wouldFight(p, sees(p, q, g.heat)); b = G.wouldFight(q, sees(q, p, g.heat)); x = a >= b ? p : q; y = x === p ? q : p;
    if (!G.chance(0.36 + Math.max(a, b) * 0.8 + (G.rightFor ? G.rightFor(x, 'hit') * 0.25 : 0))) return false;                      // js/49-morals.js: how right it feels to them
    if (!G.chance(0.5 + Math.min(a, b) * 0.7)) { warm(g, -7); g.next = G.S.tick + DAY; tell(x, 'grudge', 'ui_fist', WAVED, { q: y.name }); tell(y, 'grudge', 'ui_fist', STILL, { q: x.name }); return false; }
    return !!fray(t, 'fists', [x], [y], { grudge: g.id, about: about(g), title: x.name + ' and ' + y.name, long: 170 + G.dist(p.x, p.y, q.x, q.y) * 4 });
  }
  /* A friend of both, who has had enough of it. */
  function friendOf(p, q, t) {
    function good(c) { return c.trait.kind + Math.min(c.bond[p.id], c.bond[q.id]) / 90; }
    return grown(t).filter(function (c) { return c !== p && c !== q && !c.sick && (c.bond[p.id] || 0) > 26 && (c.bond[q.id] || 0) > 26 && !between(c, p) && !between(c, q); }).sort(function (a, b) { return good(b) - good(a); })[0] || null;
  }
  /* Once a day, for every two people who are angry with each other. f: how much a day counts today. */
  function dayOf(g, f) {
    var S = G.S, p = person(g.a), q = person(g.b), t, a, b, up, feud, c, plan = g.plan, by, dawn = S.tick - G.date().t; if (!p || !q) { over(g, 'gone'); return; }
    if (plan === 'duel') return; g.plan = null;
    if (plan && p.town === q.town && !p.at && !q.at) {                         // they did not run into each other yesterday, but it was in the air all day
      by = g.by === q.id ? q : p; if (plan === 'sorry' && sorry(g, by, by === p ? q : p)) return; if (plan === 'words') { warm(g, (3 + G.rnd() * 4) * small()); G.bond(p, q, -3 * small()); }
    }
    warm(g, -cools(g, p, q) * f); G.bond(p, q, -(0.4 + g.heat / 50) * Math.min(1, f * 3));
    if (p.town !== q.town) { if (!p.at && !q.at && !p.guest && !q.guest && !p.leaving && !q.leaving && G.often(0.09)) over(g, 'far'); return; }
    if (p.at || p.guest || p.leaving || q.at || q.guest || q.leaving) return;
    t = G.town(p.town); feud = feudOver(p, q, t); if (G.opposedSides(p.side, q.side)) warm(g, 0.8 * f); if (feud) warm(g, feud.heat / 45 * f); if (p.need.joy < 42 || q.need.joy < 42) warm(g, 0.6 * f);
    if (heart(p) === 'war' || heart(q) === 'war') warm(g, 3); if (p.sick || q.sick) return;
    function means(what, by) { g.plan = what; g.by = by; g.at = S.tick; g.tries = 0; }
    /* does it end? */
    a = G.wouldMakeUp(p, sees(p, q, g.heat)) + (heart(p) === 'peace' ? 1.6 : 0); b = G.wouldMakeUp(q, sees(q, p, g.heat)) + (heart(q) === 'peace' ? 1.6 : 0); up = Math.max(a, b);
    if (up > 1.5 && G.chance(0.6)) { means('sorry', a >= b ? p.id : q.id); return; }                                  // somebody woke up wanting this to be over
    if (g.heat < 8 && G.often(0.25)) { over(g, 'fade'); return; }
    if (G.often((0.02 + up * 0.24) * (1.05 - g.heat / 100) * (G.related(p, q) ? 1.5 : 1))) { means('sorry', a >= b ? p.id : q.id); return; }
    if (g.heat < 80 && G.often(0.03) && (c = friendOf(p, q, t))) { over(g, 'friend', c); return; }
    if (Math.min(G.age(p), G.age(q)) > 58 && G.often(0.05)) { over(g, 'old'); return; }
    /* or does it get worse? */
    if (g.heat > 66 && !could(p, q) && G.often(0.22)) { warm(g, -16 - G.rnd() * 10); a = G.chance(0.5) ? p : q; tell(a, 'grudge', 'ui_grudge', S.noWar ? THREW.slice(1) : THREW, { q: rival(g, a).name }); return; }       // it has to go somewhere
    if (g.heat > 46 && S.tick > g.next && could(p, q)) {
      if (g.fights && g.heat > 64 && proud(p) && proud(q) && (known('sword') || known('musket')) && G.often(0.08)) { g.plan = 'duel'; g.at = dawn + DAY + 27; return; }
      if (G.often(0.06 + (g.heat - 46) / 120)) { g.plan = 'blows'; g.at = dawn + G.int(80, 290); return; }
    }
    if (G.chance((0.1 + g.heat / 230) * small())) means('words', G.wouldFight(p, sees(p, q, g.heat)) >= G.wouldFight(q, sees(q, p, g.heat)) ? p.id : q.id);
  }
  /* How much of it wears off in a day: faster with kind and careful people, more slowly with hardy and with young ones, and faster with a day's walk in between. */
  function cools(g, p, q) { return (g.heat * (0.05 + (p.trait.kind + q.trait.kind) * 0.025 + (p.trait.careful + q.trait.careful) * 0.015 - (p.trait.hardy + q.trait.hardy) * 0.0225 - (hotAge(p) + hotAge(q)) * 0.05) + 0.4) * (p.town === q.town ? 1 : 2.2); }
  /* A dream can turn somebody around: js/50-sim.js. 'peace' | 'war' | null */
  function heart(p) { return p.heart && p.heart.until > G.S.tick ? p.heart.k : null; }
  function proud(p) { return p.trait.hardy > 0.52 && p.trait.kind < 0.62; }

  /* ---------------------------------------------------------------- how it ends */
  var ENDS = {
    shake: ['{a} went over to {b} with something to eat. They ate it standing up. It had been about {about}, and it had lasted {span}.', 'After {span} {a} and {b} shook hands. {a} says that {b} held out a hand first. {b} says it was {a}.', '{a} said sorry to {b}. {b} asked what for. Then they both laughed, and after {span} that was that.', '{a} and {b} are talking again, after {span}. It was about the weather, and both of them enjoyed it very much.'],
    friend: ['{c} had had enough of it, sat {a} and {b} down on one bench, and stayed in the middle until they had both said it. It had been about {about}.', '{c} likes both {a} and {b}, and was tired of eating every supper twice. After {span} they all had it once.', '{c} carried words back and forth between {a} and {b} until they had worn quite smooth. After {span} the two of them shook hands.'],
    war: ['{a} and {b} stood side by side when it mattered. Afterward neither of them could say what it had been about. It had been about {about}.', '{a} had not spoken to {b} for {span}. Then {b} stood in front of {a} when somebody had to. They have been talking ever since.', 'They needed everybody that day, and so {a} and {b} stood next to each other. Later somebody reminded them of {about}. They looked at each other and shrugged.'],
    woe: ['{a} and {b} found themselves at two ends of the same beam, and carried it. Nobody has mentioned {about} since.', '{a} counted heads afterward, and found that {b} was one of those {a} had been looking for. It had lasted {span}.', 'After that night {a} brought {b} a dry blanket. Neither of them said anything about {about}.'],
    old: ['{o} is {n} and says that there is no time left for being angry. It had lasted {span}, and it had been about {about}.', '{a} and {b} sit on one bench now and disagree about everything, out loud, every day. They would not miss it for anything.', '{a} and {b} have grown old over it. One morning they noticed that nobody else remembers {about}, and that made them the only two.'],
    heart: ['{a} and {b} had not been able to stand each other for {span}. It had been about {about}. Now nobody can get a word in between them.', 'For {span} {a} had known exactly what was wrong with {b}. It turns out that {b} had been paying the same kind of attention.', '{a} and {b} have stopped quarreling about {about}. They have found something better to be stubborn about, and hold hands.', 'Everybody in {town} had seen it coming but {a} and {b}, who had been too busy being angry with each other for {span}.'],
    grave: ['{l} had not spoken to {d} for {span}. That day {l} stood at the back, and stayed longer than anybody else.', '{d} is gone, and {l} is still right about {about}. There is nobody left to be right against.', 'Somebody had put fresh flowers down for {d}. Everybody knows that it was {l}, and nobody has said so.'],
    far: ['There is a long road between {a} and {b} now. It is still about {about}, but one would have to shout.', '{a} and {b} live in two towns now. Each of them has told the new neighbors about {about}, and nobody there understands it.', 'It takes days to walk from {a} to {b} now, and neither of them is angry enough for that.']
  };
  var NICE = { shake: 1, friend: 1, war: 1, old: 1, woe: 1, heart: 1 };
  /* c: the friend who helped. p: who took the first step. */
  function over(g, how, c, p) {
    var S = G.S, a = G.person(g.a), b = G.person(g.b), i = S.grudges.indexOf(g), nice = !!NICE[how], o, l;
    if (i < 0) return; S.grudges.splice(i, 1); touch(); if (!a || !b) return; if (p === b) { l = a; a = b; b = l; }
    if (nice) {
      G.bond(a, b, how === 'war' ? 26 : 14 + G.rnd() * 10); if (how === 'friend' && c) { G.bond(c, a, 5); G.bond(c, b, 5); glad(c, 10); }
      [[a, b], [b, a]].forEach(function (q) { glad(q[0], 12); G.lookBack(q[0], sees(q[0], q[1], g.heat), 'amend', q[1].name, { who: q[1].id }); if (G.chance(0.6)) tell(q[0], 'grudge', 'ui_heart', AGAIN, { q: q[1].name }); });
    }
    /* the chronicle hears of it if they had come to blows, if it had lasted for years, or if everybody had heard of the beginning */
    l = g.fights || g.told || (G.since(g.since) > 5 && g.top > 42 && how !== 'far');
    if (l && ENDS[how]) {
      o = { a: a.name, b: b.name, c: c ? c.name : '', about: about(g), span: span(g.since), town: low(G.townOf(b.died === undefined ? b : a).name) };
      if (how === 'old') { l = G.age(a) >= G.age(b) ? a : b; o.o = l.name; o.n = Math.floor(G.age(l)); }
      if (how === 'grave') { l = a.died !== undefined ? b : a; o.l = l.name; o.d = (l === a ? b : a).name; }
      if (how !== 'grave' || l.died === undefined) G.log('grudge', fill(fresh(ENDS[how], 'grudge'), o), { who: how === 'grave' ? [l.id] : [a.id, b.id] });
    } else if (how === 'shake' && G.chance(0.4)) tell(a, 'grudge2', 'ui_heart', QUIET, { b: b.name, about: about(g) });
    G.emit('grudge', { a: a, b: b, what: 'over', how: how, grudge: g });
  }
  G.on('death', function (e) {
    var r = e && e.rec, S = G.S; if (!r || !S.grudges || !S.grudges.length) return;
    S.grudges.slice().forEach(function (g) { if (g.a === r.id || g.b === r.id) over(g, S.frays.some(function (f) { return f.grudge === g.id; }) ? 'gone' : 'grave'); });
  });

  /* ================================================================ a fight inside a town
     The people in it hit each other with the code of js/49-war.js, which finds a fray through G.trip() as if it were a war band. kind: 'fists' (two people, and somebody pulls them apart), 'duel' (at dawn, with weapons, and most
     of them end before they begin), 'brawl' (two groups, with fists and sticks), 'street' (with weapons, and everybody else behind the door).
     fight: {since, until, hold: until then they stand and look at each other, a, d: [ids], hp, full: hp in the beginning, arms, dead, over, won, watch: [ids], by: who gets in between, part: when, marks: {id: [x, y]}, fists, lower: {id, at}} */
  function frayAt(id) { var l = G.S.frays || NONE, i; for (i = 0; i < l.length; i++) if (l[i].to === id && !l[i].fight.over) return l[i]; return null; }
  G.frayIn = function (t) { return frayAt(t.id); };
  function act(type, label, steps) { return { type: type, label: label, steps: steps, i: 0, n: 0, busy: true }; }
  /* A place to stand near another one. */
  function ground(x, y, most) {
    var r, i, j; x = Math.floor(x); y = Math.floor(y);
    for (r = 0; r < (most || 6); r++) for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && G.canStand(x + i, y + j)) return [x + i, y + j];
    return null;
  }
  function meetingPlace() { var b = G.built('campfire')[0], c = G.S.map.camp; return b ? { x: b.x + 0.5, y: b.y + 0.5 } : { x: c.x + 0.5, y: c.y + 1.5 }; }
  function drop(p) { G.release(p); p.pose = 'stand'; }
  function free(p) { return p.pose !== 'sleep' && !p.in && !p.sick && !p.leaving && !p.at && !(p.act && p.act.busy); }
  var STRENGTH = { fists: 92, brawl: 62, street: 74 };
  /* o: {grudge or feud: id, title, about: words, at: {x, y}, hold and long: ticks, gap: tiles, arms, see: [people who watch]} */
  function fray(t, kind, a, d, o) {
    var S = G.S, f, w, all = a.concat(d), c, hold = S.tick + (o.hold || 0); if (S.noWar || !a.length || !d.length || G.fightIn(t) || frayAt(t.id) || G.warOf(t)) return null;
    return inTown(t, function () {
      c = o.at || { x: G.wrapX(a[0].x + G.dx(a[0].x, d[0].x) / 2), y: (a[0].y + d[0].y) / 2 };
      w = { since: S.tick, until: Math.round(hold + o.long), hold: hold, a: ids(a), d: ids(d), hp: {}, full: {}, arms: o.arms || {}, dead: [], walls: 0, tower: false, guns: 0, over: 0, won: null, fists: kind === 'fists' || kind === 'brawl', watch: [], by: null, part: 0, marks: null };
      f = { id: G.id(), why: 'fray', kind: kind, home: t.id, to: t.id, st: 'stay', exit: { x: Math.floor(c.x), y: Math.floor(c.y), w: 1, h: 1 }, crew: [], title: G.cap(o.title), feud: o.feud || null, grudge: o.grudge || null, until: 0, fight: w }; if (o.about) w.about = o.about;
      all.forEach(function (p) {
        var stick = kind === 'brawl' && G.chance(0.55); w.hp[p.id] = w.full[p.id] = kind === 'duel' ? 6 : Math.round(STRENGTH[kind] + p.trait.hardy * 26);
        if (!w.arms[p.id]) w.arms[p.id] = { w: stick ? 'stick' : null, s: 0, h: 0, p: stick ? 0.4 : 0 };
      });
      if (o.hold) { w.marks = {}; [a, d].forEach(function (l, s) { l.forEach(function (p, i) { var m = ground(c.x + (s ? 1 : -1) * (o.gap || 3), c.y + (i - (l.length - 1) / 2) * 1.5); if (m) w.marks[p.id] = m; }); }); }          // two rows, facing each other
      if (kind === 'street') S.people.forEach(function (p) { if (p.town === t.id && !p.at && G.age(p) >= 2) drop(p); }); else all.forEach(drop);             // everybody drops what they are doing
      crowd(f, t, c, all, o); all.forEach(function (p) { p.say = { icon: w.fists ? 'ui_fist' : 'ui_war', until: S.tick + 40, kind: 'say' }; });
      S.frays.push(f); return f;
    });
  }
  /* Whoever is near stops and stares. Somebody will get in between, if there is anybody who can, and sets out in time. */
  function crowd(f, t, c, all, o) {
    var w = f.fight, l, by, meet; function far(p) { return G.dist(p.x, p.y, c.x, c.y); } if (f.kind === 'street') return;
    l = grown(t).filter(function (p) { return all.indexOf(p) < 0 && free(p); }).sort(function (p, q) { return far(p) - far(q); });
    (o.see || l.filter(function (p) { return far(p) < 14; }).slice(0, 5)).forEach(function (p) { drop(p); w.watch.push(p.id); });
    if (f.kind === 'duel' || (f.kind === 'brawl' && G.chance(0.6))) return;
    by = l.slice(0, 6).sort(function (p, q) { return brave(q) - brave(p); })[0]; if (!by) return;
    meet = G.S.tick + (o.hold || 0) + G.dist(all[0].x, all[0].y, all[all.length - 1].x, all[all.length - 1].y) * 2;
    w.by = by.id; w.part = Math.round(Math.max(meet, meet + 34 + G.rnd() * (f.kind === 'fists' ? 95 : 150) - far(by) * 2.5));
  }
  function brave(p) { return p.trait.kind + p.trait.hardy * 0.6 + (G.age(p) > 70 ? -0.8 : 0) + (p.preg ? -1 : 0); }
  function struck(w) { for (var id in w.hp) if (w.hp[id] < w.full[id]) return true; return false; }
  /* What somebody does in a town where there is a fight right now. js/40-mind.js asks before anything else. */
  var LOOKS = ['Watching with one hand over the eyes', 'Watching, and saying that somebody should do something', 'Holding two coats'];
  G.frayAct = function (p) {
    var t = frayAt(p.town), S = G.S, w, foes, m, b, c, q; if (!t) return null; w = t.fight;
    foes = w.a.indexOf(p.id) >= 0 ? w.d : w.d.indexOf(p.id) >= 0 ? w.a : null;
    if (foes) {
      if (!(w.hp[p.id] > 0)) return null;                                      // lying down is all that is left for today
      m = S.tick < w.hold && w.marks && w.marks[p.id]; q = foes.length === 1 && person(foes[0]);
      return act('fight', q ? (t.kind === 'duel' ? 'Facing ' + q.name + ' at dawn' : 'Fighting with ' + q.name) : t.kind === 'street' ? 'Fighting in the street' : 'In the middle of a brawl', m ? [['go', m[0], m[1], 1, 1, 0], ['watch', t.id, w.hold], ['fight', t.id]] : [['watch', t.id, w.hold], ['fight', t.id]]);
    }
    if (w.by === p.id && S.tick >= w.part) { q = person(w.a[0]) || person(w.d[0]); return q ? act('part', 'Getting in between', [['go', Math.floor(q.x), Math.floor(q.y), 1, 1, 1], ['watch', t.id, S.tick + 14]]) : null; }
    if (w.watch.indexOf(p.id) >= 0) return act('stare', G.pick(LOOKS), [['go', t.exit.x, t.exit.y, 1, 1, 3], ['watch', t.id, 0]]);
    if (t.kind !== 'street') return null;
    b = p.home && G.byId(S.builds, p.home);                                    // everybody else is behind a door until it is over
    if (b) return act('hide', p.sick ? 'Hurt, and carried home' : G.pick(['Behind the door', 'Holding the little ones', 'Listening at the wall']), [['go', b.x, b.y, b.w, b.h, 1], ['do', 'enter', b.id], ['hide', t.id], ['do', 'leave']]);
    c = S.map.camp; return act('hide', 'Hiding', [['go', Math.round(c.x + G.dx(t.exit.x, c.x) * 2 + (p.id % 5) - 2), Math.round(c.y - 9 + p.id % 3), 1, 1, 8], ['hide', t.id]]);
  };
  /* Called every tick. */
  G.fraysTick = function () {
    var S = G.S, l = S.frays, i, t, w, c, q; if (S.tick % 8 === 3) due(); if (!l || !l.length) return;
    for (i = l.length - 1; i >= 0; i--) {
      t = l[i]; if (!G.owns(t.to)) continue; w = t.fight; if (w.over) { if (S.tick > t.until) l.splice(i, 1); continue; }
      if (w.hold && S.tick < w.hold) continue;
      if (w.lower && S.tick >= w.lower.at && !struck(w)) { w.how = 'lower'; G.endFight(t, null); continue; }
      G.fightTick(t); if (w.over || !w.by || S.tick < w.part) continue;
      c = person(w.by); if (!c || c.at || c.town !== t.to || c.sick) { w.by = null; continue; }
      if (!c.act || c.act.type !== 'part') { inTown(G.town(t.to), function () { drop(c); }); continue; }
      if (struck(w) && w.a.concat(w.d).some(function (id) { q = person(id); return q && G.dist(q.x, q.y, c.x, c.y) < 2.3; })) { w.pulled = c.id; G.endFight(t, null); }
    }
  };
  /* A war band is in the town, or the switch in the menu was turned: whatever is going on between the houses is over. */
  G.stopFrays = function (t) { (G.S.frays || NONE).forEach(function (f) { if (!f.fight.over && (!t || f.to === t.id)) { f.fight.how = 'stopped'; G.endFight(f, null); } }); };
  /* js/49-war.js: somebody in a fray cannot go on. side: 'a' | 'd'. Fists cost a day in bed and some pride. In a street with weapons it is not always that little. */
  G.frayFall = function (t, q, side) {
    var S = G.S, w = t.fight, f = t.feud && G.byId(S.feuds, t.feud); drop(q); G.fx('tear', q.x, q.y - 1.2); q.wound = S.tick; q.helped = false;
    if (t.kind === 'duel') { scratched(w, q, side); return; }
    if (t.kind === 'street' && mayLose(t, w, q, side, f) && dies(w, q, side, 'the fighting in ' + low(G.town(t.to).name))) { if (f) f.dead = (f.dead || 0) + 1; return; }
    q.sick = S.tick + Math.round(DAY * (w.fists ? G.range(0.7, 1.7) : G.range(2, 4))); q.health = Math.max(26, q.health - (w.fists ? 14 : 32)); glad(q, w.fists ? -12 : -22);
  };
  function dies(w, q, side, why) { var rec = G.die(q, why); if (!rec) return false; w.dead.push({ id: q.id, name: q.name, side: side }); G.folkChanged(); return true; }
  /* At most one on each side, not many in one quarrel, and never in a town that is too small for it. */
  function mayLose(t, w, q, side, f) {
    return !w.dead.some(function (d) { return d.side === side; }) && grown(G.town(t.to)).length > 9 && !(f && f.dead > 2) && G.chance(0.2 - ((w.arms[q.id] || {}).h ? 0.06 : 0) - Math.min(0.09, G.level('health') * 0.005));
  }
  /* The first cut ends a duel, and nearly always it is a small one. */
  function scratched(w, q, side) {
    var S = G.S; w.how = G.chance(0.1) ? 'bad' : 'scratch'; w.hurt = q.id;
    if (w.how === 'scratch') { q.health = Math.max(40, q.health - 8); q.sick = S.tick + Math.round(DAY * 0.4); return; }
    if (G.chance(0.3) && dies(w, q, side, 'the fighting at dawn')) return; q.sick = S.tick + 5 * DAY; q.health = Math.max(20, q.health - 45); glad(q, -20);
  }
  /* js/49-war.js: it is over. who: 'a' | 'd' | null. */
  G.frayOver = function (t, who) {
    var S = G.S, w = t.fight, town = G.town(t.to); w.over = S.tick; w.won = who; t.until = S.tick + 40;
    inTown(town, function () { S.people.forEach(function (p) { if (p.town === town.id && p.act && /^(fight|part|stare)$/.test(p.act.type) && p.act.steps.some(function (s) { return s[1] === t.id; })) drop(p); }); });
    w.a.concat(w.d).map(person).forEach(function (p) { if (p) { p.pose = 'stand'; p.tool = null; } });
    if (w.how === 'stopped' || (!struck(w) && w.how !== 'lower' && !w.dead.length)) { t.until = S.tick; if (t.feud) afterNothing(t); return; }      // they never got hold of each other
    if (t.grudge) afterFists(t, who); else if (t.feud) afterBrawl(t, who);
  };

  /* ---------------------------------------------------------------- two people have hit each other */
  var BLOWS = {
    pulled: ['{a} and {b} came to blows over {about}. {c} pulled them apart by the sleeves, and got the last one.', '{a} hit {b}, or {b} hit {a}. It depends on whom one asks. It was about {about}. {c} stepped in between.', 'It was about {about}, and it ended in the mud. {c} got hold of {a} and {b} and sent them home in opposite directions.', '{a} and {b} had not talked to each other in {span}. Today they did, about {about}, and then they used their hands. {c} pulled them apart.', '{a} and {b} rolled once around the whole fire before {c} got hold of both of them. It was about {about}.'],
    fell: ['{w} and {l} came to blows over {about}. {l} sat down first. Nobody cheered.', 'It was about {about}. Now {l} has a black eye, and {w} has sore hands and nothing else to show for it.', '{w} knocked {l} down behind the stores, over {about}. Afterward {w} looked more surprised than {l}.', '{l} and {w} went out behind the houses to settle it. It was about {about}, and {l} came back later than {w}.'],
    tired: ['{a} and {b} fought over {about} until neither of them could lift an arm. Then they sat there next to each other and got their breath back.', '{a} and {b} hit each other for a while, over {about}. Nobody came to pull them apart, and that took the fun out of it.', 'Nobody won. {a} and {b} fought over {about} until it was too silly to go on.']
  }, SECOND = ['It was not the first time.', 'Everybody had seen it coming.', 'They had done that before, and it had not helped then either.'];
  var DUEL = {
    lower: ['{a} and {b} met at dawn with {arms}. They stood there for a long time. Then {x} put the {arm} down and said that it was cold.', 'At sunrise {a} and {b} stood across from each other with {arms}, and their friends stood beside them and looked at their feet. {x} was the first to lower the {arm}. It was the bravest thing anybody did that year.', '{a} and {b} wanted to settle it at dawn, with {arms}. It was about {about}. When it was light enough to see each other\u2019s faces, neither of them wanted to anymore.'],
    scratch: ['{a} and {b} settled it at dawn, with {arms}. It was over after one scratch, and the scratch belongs to {y}. Both of them say that it is settled.', 'It was about {about}, and it ended at sunrise with {arms} and a cut no longer than a finger. {a} and {b} looked at it together for a while.', '{y} has a bandage around one arm, and says it was worth it. {x} has none, and does not say so. It was about {about}.'],
    bad: ['{a} and {b} met at dawn with {arms}. It was about {about}. {y} was carried home, and in {town} nobody could eat that day, least of all {x}.', 'They had said they would only show each other how serious they were, {a} and {b}, with {arms}, at dawn. Now {y} is lying in bed, and {x} sits outside the door.'],
    dead: ['{a} and {b} met at dawn with {arms}, over {about}. {y} did not get up again. {x} sat there until somebody came, and for a long time after that.', '{a} and {b} wanted to settle it at dawn, with {arms}. It was about {about}. {x} would give anything to hear {y} say one more word about it.']
  };
  var EYE = ['Has a black eye, and says it was a door.', 'Cannot close the right hand, and holds the cup with the left one.', 'Everybody asks about the eye. Nobody asks about {about}.', 'Found out today that it hurts on both ends of a fist.'];
  function afterFists(t, who) {
    var S = G.S, w = t.fight, g = G.byId(S.grudges, t.grudge), town = G.town(t.to), a = G.person(w.a[0]), b = G.person(w.d[0]), c = w.pulled && person(w.pulled), won = who === 'a' ? a : who === 'd' ? b : null, lost = won && (won === a ? b : a), dead = w.dead.length > 0, o, x, y, words;
    if (!a || !b || (!dead && (a.died !== undefined || b.died !== undefined))) return; o = { a: a.name, b: b.name, c: c ? c.name : '', w: won && won.name, l: lost && lost.name, about: g ? about(g) : w.about || 'something that was said', span: g ? span(g.since) : 'a long time', town: low(town.name) };
    if (t.kind === 'duel') {
      y = w.hurt ? G.person(w.hurt) : null; x = y ? (y === a ? b : a) : person((w.lower || {}).id) || a; o.x = x.name; o.y = y ? y.name : ''; o.arm = w.arms[a.id].w; o.arms = o.arm + 's'; words = fill(fresh(DUEL[dead ? 'dead' : y ? w.how : 'lower'], 'grudge'), o);
    } else words = fill(fresh(BLOWS[c ? 'pulled' : won ? 'fell' : 'tired'], 'grudge'), o) + (g && g.fights && G.chance(0.6) ? ' ' + fresh(SECOND, 'grudge') : '');
    G.log('grudge', words, { who: [a.id, b.id].concat(c ? [c.id] : []), big: t.kind === 'duel' });
    if (g) { g.fights++; g.state = t.kind; g.next = S.tick + Math.round(DAY * G.range(5, 9)); warm(g, t.kind === 'duel' ? -48 : won && lost.trait.hardy - lost.trait.kind > 0.25 ? -8 : -20 - G.rnd() * 14); }
    [[a, b, 'a'], [b, a, 'd']].forEach(function (q) { if (q[0].died === undefined) afterward(q[0], q[1], who === q[2], t, g, o); });
    if (w.hurt) hurtBy(y, x, town, w.how !== 'scratch'); else if (lost) hurtBy(lost, won, town, false);
    if (G.opposedSides(a.side, b.side)) G.stir(town, G.sideOf(a), G.sideOf(b), 8); else if (g && g.why === 'faith' && a.faith && b.faith && a.faith.id !== b.faith.id) G.stir(town, faith(a.faith.id), faith(b.faith.id), 9);
    G.emit('grudge', { a: a, b: b, what: 'blows', grudge: g, fray: t });
  }
  /* What it leaves behind in one of them. In a few days they will know whether it was worth it. */
  function afterward(p, r, won, t, g, o) {
    var w = t.fight, hit = w.hp[r.id] < w.full[r.id], pain = w.full[p.id] - w.hp[p.id]; glad(p, -8); if (r.trait) G.lookBack(p, sees(p, r, g ? g.heat : 50), 'fight', r.name, { who: r.id, won: won });
    if (t.kind === 'fists') { p.health = Math.max(40, p.health - pain * 0.12); G.bother(p, 'health', 6); if (pain > w.full[p.id] * 0.3 && G.chance(0.7)) tell(p, 'fight', 'ui_fist', EYE, o); }
    if (hit && G.deed) G.deed(p, 'hit', r);                                    // js/49-morals.js: and what their conscience says about it
  }
  /* Whoever belongs to somebody who was hurt remembers who did it, and if it was bad, it becomes a matter between two families. */
  function hurtBy(q, by, t, bad) {
    var a, b, w; if (!q || !by || by.died !== undefined) return;
    grown(t).forEach(function (p) {
      var g, kin = p.mate === q.id || (G.related(p, q) && Math.abs(G.age(p) - G.age(q)) < 34); if (!kin || p === by || p.id === q.id || !may(p, by) || G.related(p, by) || !G.chance((bad ? 0.6 : 0.12) + (p.trait.hardy - p.trait.kind) * 0.25)) return;
      g = between(p, by); if (g) warm(g, bad ? 24 : 10); else begin(p, by, (bad ? 46 : 26) + G.rnd() * 14, 'blood', { x: q.name }, t);
    });
    if (G.related(q, by) || !(bad || G.chance(0.12))) return; a = { k: 'house', id: q.id, name: 'the family of ' + q.name }; b = { k: 'house', id: by.id, name: 'the family of ' + by.name };
    w = folks({ a: a, b: b }, t); if (w.a.length > 2 && w.b.length > 2) G.stir(t, a, b, bad ? 46 : 24, { x: q.name, y: by.name });
  }

  /* ================================================================ two groups */
  function faith(id) { return G.byId(G.S.faiths || NONE, id); }
  function side(id) { return G.byId(G.S.sides || NONE, id); }
  /* A group, a faith, a person who stands for their family: whatever it is, as {k, id, name}. */
  function ref(x) {
    return !x ? null : x.k ? x : x.dir && x.key ? { k: 'side', id: x.id, name: low(x.name) } : x.tenets ? { k: 'faith', id: x.id, name: low(x.name) } : x.trait ? { k: 'house', id: x.id, name: 'the family of ' + x.name } : null;
  }
  function belongs(p, r, t) {
    var h, m; if (r.k === 'side') return p.side === r.id; if (r.k === 'faith') return !!p.faith && p.faith.id === r.id;
    if (r.k === 'house') { h = G.person(r.id); m = p.mate && person(p.mate); return !!h && (p.id === h.id || G.related(p, h) || (!!m && (m.id === h.id || G.related(m, h)))); }
    return r.dir > 0 ? p.id === r.id || G.approves(p, t) > 55 : p.id !== r.id && G.approves(p, t) < 45;                      // behind whoever decides, or against them
  }
  /* Who stands where. Whoever belongs to both, or to neither, stays out of it. */
  function folks(f, t) { var a = [], b = []; grown(t).forEach(function (p) { var x = belongs(p, f.a, t), y = belongs(p, f.b, t); if (x && !y) a.push(p); else if (y && !x) b.push(p); }); return { a: a, b: b }; }
  function feudsIn(t) { return (G.S.feuds || NONE).filter(function (f) { return f.town === t.id; }); }
  G.feudIn = function (t) { return feudsIn(t).sort(function (a, b) { return RANK[b.state] * 200 + b.heat - RANK[a.state] * 200 - a.heat; })[0] || null; };
  var RANK = { words: 0, fists: 1, arms: 2 };
  G.feudOf = function (t, id) { return feudsIn(t).filter(function (f) { return f.a.id === id || f.b.id === id; })[0] || null; };
  function key(a, b) { return Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id) + (a.k === 'rule' ? 'r' : ''); }
  function feudBetween(t, a, b) { var k = key(a, b); return feudsIn(t).filter(function (f) { return key(f.a, f.b) === k; })[0] || null; }
  /* The quarrel of their groups that these two are on different sides of, or null. */
  function feudOver(p, q, t) { var l = feudsIn(t), i, f; for (i = 0; i < l.length; i++) { f = l[i]; if ((belongs(p, f.a, t) && belongs(q, f.b, t)) || (belongs(p, f.b, t) && belongs(q, f.a, t))) return f; } return null; }
  function heat(f, n) { f.heat = round(G.clamp(f.heat + n, 0, 100)); }
  /* Something comes between two groups. It takes more than one thing before anybody calls it a quarrel. */
  G.stir = function (t, one, two, n, more) {
    var a = ref(one), b = ref(two), f, k, s; if (!t || !a || !b || a.id === b.id && a.k !== 'rule' || !(n > 0) || !G.S.feuds) return null;
    f = feudBetween(t, a, b); if (f) { heat(f, n); return f; }
    k = key(a, b); if (t.truce && t.truce[k] > G.cal()) n *= 0.3; s = t.stir = t.stir || {}; s[k] = round(Math.min(64, (s[k] || 0) + n));
    return s[k] >= 34 && feudsIn(t).length < 2 && !G.warOf(t) ? open(t, a, b, s[k] + 2, more) : null;
  };
  function kindOf(a, b) { return a.k === 'house' || b.k === 'house' ? 'blood' : a.k === 'rule' ? 'rule' : a.k === 'faith' || b.k === 'faith' ? 'faith' : 'ideal'; }

  var BEGINS = {
    ideal: ['With {a} one hears: {s}. With {b} one hears: {r}. In {town} both have begun to say it louder.', 'In {town} people have begun to look at who else is sitting there before they sit down. There is the bench of {a}, and there is the bench of {b}.', '{a} and {b} cannot sit around one fire anymore. It is about {z}, and in {town} everybody has an opinion about that.'],
    faith: ['Two evenings fell on the same evening in {town}. {a} and {b} sat at two fires, and each sang a little louder, so as not to hear the other.', '{a} and {b} agree that there is more than anybody can see. They do not agree about what it is, and in {town} they have begun to say so out of doors.', 'Somebody in {town} laughed about {a}, and somebody else had been waiting for that for years. Now {a} and {b} do not greet each other anymore.'],
    blood: ['{x} was hurt, and {y} had done it. Now nobody from {a} says good morning to anybody from {b}.', 'What happened between {x} and {y} is not only between {x} and {y} anymore. In {town} {a} and {b} walk around each other.', 'There are two families in {town} who used to share a wall. Since {x} was hurt, they share a silence. {a} is on one side of it, {b} on the other.'],
    rule: ['Half of {town} would follow {h} anywhere. The other half would like {h} to go there alone.', 'There are two ways to say the name of {h} in {town} now, and one can hear from across the yard which one it is.', 'People in {town} have stopped talking about the weather. They talk about {h}, and they do not agree.'],
    idol: ['{i} lay in the grass one morning. Ask {a}, and it was somebody from {b}. Ask {b}, and it was the wind.', 'Somebody has pushed over {i}. In {town} {a} stood around it until dark, and nobody from {b} came to help lift it.', '{i} does not stand anymore, and in {town} two groups of people know exactly why. They know different things.']
  };
  function open(t, a, b, n, more) {
    var S = G.S, o = more || {}, h = t.rule && person(t.rule.head), s = side(a.id), k = s && s.key, w, f, about = o.i ? 'idol' : kindOf(a, b); if (about === 'rule' && !h) return null;
    if (o.about && BEGINS[o.about]) about = o.about;                             // whose hill it is: js/49-scarce.js
    w = folks({ a: a, b: b }, t); if (w.a.length < 3 || w.b.length < 3) return null;
    f = blank(t, a, b, about, h); f.next = S.tick + DAY; f.n.x = o.x || ''; f.n.y = o.y || ''; f.n.i = o.i || '';
    if (k && about === 'ideal') { f.n.k = k; f.n.z = ABOUT[k]; f.n.s = lower(G.IDEALS[k][s.dir > 0 ? 0 : 1].text); f.n.r = lower(G.IDEALS[k][s.dir > 0 ? 1 : 0].text); }
    heat(f, n); S.feuds.push(f); if (t.stir) delete t.stir[key(a, b)];
    G.log('feud', fill(fresh(BEGINS[about], 'feud'), says(f, t)), { who: heads(w), big: true }); G.emit('feud', { feud: f, town: t, what: 'begins' }); return f;
  }
  function blank(t, a, b, about, h) {
    return { id: G.id(), town: t.id, a: a, b: b, about: about, name: about === 'rule' ? 'the quarrel about ' + h.name : 'the quarrel between ' + a.name + ' and ' + b.name, heat: 0, since: G.S.tick, state: 'words', fights: [], tired: { a: 0, b: 0 }, next: 0, at: 0, lost: null, n: { h: h ? h.name : '' } };
  }
  /* {a} is the group itself, {A} the people in it. */
  function those(r) { return r.k === 'rule' ? r.name : 'those of ' + r.name; }
  function says(f, t, more) { return Object.assign({}, f.n, { a: f.a.name, b: f.b.name, A: those(f.a), B: those(f.b), town: low(t.name), name: f.name, span: span(f.since) }, more); }
  function heads(w) { return [w.a[0], w.b[0]].filter(Boolean).map(function (p) { return p.id; }); }
  /* Who speaks for one side: the one the others listen to. */
  function voice(l, r, t) {
    var s = r.k === 'side' && side(r.id), h = s ? G.headOfSide(s, t) : r.k === 'rule' && r.dir > 0 ? person(r.id) : null; if (h && l.indexOf(h) >= 0) return h;
    function loud(p) { return p.trait.hardy + G.age(p) / 90 + (p.need.joy < 45 ? 0.2 : 0); } return l.slice().sort(function (p, q) { return loud(q) - loud(p); })[0] || null;
  }

  /* ---------------------------------------------------------------- what makes it worse, what makes it better */
  function rub(t, all, f) {
    var s = t.stir, k, l = G.sidesIn(t), n = {}, r = t.rule, h = r && person(r.head), x, i, j, up = 0, down = 0;
    if (s) for (k in s) { s[k] = round(s[k] * (1 - 0.035 * f)); if (s[k] < 1) delete s[k]; } if (all.length < 9 || G.warOf(t)) return;
    for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) if (G.opposedSides(l[i].id, l[j].id) && count(all, l[i].id) > 2 && count(all, l[j].id) > 2) G.stir(t, l[i], l[j], 1.6 * f);
    /* two faiths under one sky */
    all.forEach(function (p) { if (p.faith && p.faith.depth > 24) n[p.faith.id] = (n[p.faith.id] || 0) + 1; });
    x = Object.keys(n).filter(function (id) { return n[id] > 2 && faith(+id); }).sort(function (a, b) { return n[b] - n[a]; });
    if (x.length > 1 && !G.law('belief', t)) G.stir(t, faith(+x[0]), faith(+x[1]), (G.law('holy', t) ? 2.2 : 1.4) * f);
    /* somebody decides, and hardly anybody is content */
    if (!h || h.at || r.trust >= 46 || G.since(r.since) < 1.5 || t.under) return;
    all.forEach(function (p) { x = G.approves(p, t); if (p === h || x > 55) up++; else if (x < 45) down++; }); if (up > 2 && down > 2) G.stir(t, behind(h), against(h), (49 - r.trust) * 0.25 * f);
  }
  function count(l, id) { return l.reduce(function (n, p) { return n + (p.side === id ? 1 : 0); }, 0); }
  function behind(h) { return { k: 'rule', id: h.id, name: 'those who stand behind ' + h.name, dir: 1 }; }
  function against(h) { return { k: 'rule', id: h.id, name: 'those who want ' + h.name + ' gone', dir: -1 }; }
  /* One day of a quarrel between two groups. */
  function feudDay(f, t, c) {
    var S = G.S, w = folks(f, t), h = t.rule && person(t.rule.head), m;
    if (f.about === 'rule' && (!h || h.id !== f.a.id)) { closeUp(f, t, 'gone', null, w); return; }
    if (w.a.length < 2 || w.b.length < 2) { f.thin = round((f.thin || 0) + Math.max(0.1, c)); if (f.thin > 5 && !f.at) closeUp(f, t, 'gone', null, w); return; } delete f.thin;                 // some of them may only be on a journey
    heat(f, G.clamp(drift(f, t, w), -4, 5) * c + G.range(-3.2, 3.2) * Math.sqrt(c)); f.tired.a = round(f.tired.a + 0.7 * c); f.tired.b = round(f.tired.b + 0.7 * c); if (f.at) return;                // something is planned already
    if (f.heat < 12 || (f.tired.a > 55 && f.tired.b > 55) || G.since(f.since) > 12) { closeUp(f, t, 'tired', null, w); return; }
    if (f.shouted && G.often((0.03 + K.kind(t) * 0.05) * (1.1 - f.heat / 100)) && (m = trusted(w, t))) { closeUp(f, t, 'talked', m, w); return; }
    if (S.tick < f.next) return;
    if (f.state === 'arms') { plan(f, 78 + G.int(0, 30)); return; }
    if (f.fights.length && f.heat > 64 && w.a.length > 3 && w.b.length > 3 && !S.noWar && G._war && G._war.armed() && G.often(0.2) && !(G.law('last', t) && G.chance(0.7))) { takeArms(f, t, w); return; }
    if (f.heat > 34 && G.often(0.3)) shout(f, t, w);
  }
  /* Does it get worse from here, or better? */
  function drift(f, t, w) {
    var d = 1.5, cross = 0, r = t.rule; w.a.forEach(function (p) { w.b.forEach(function (q) { var x = between(p, q); if (p.mate === q.id) d -= 0.9; else if ((p.bond[q.id] || 0) > 44) cross++; if (x) d += x.heat / 90; }); });
    d -= Math.min(1.8, cross * 0.12) + (K.kind(t) - 0.4) * 3 + (spirit(w.a, 'peace') + spirit(w.b, 'peace')) / 90;                         // marriages and friends across, kind people who decide, and what they all hold to be right
    d -= (G.law('word', t) ? 0.7 : 0) + (G.law('last', t) ? 0.8 : 0) + ((f.about === 'faith' || f.about === 'idol') && G.law('belief', t) ? 2.4 : 0); d += (G.hearts(t, 'war') ? 1.4 : 0) - (G.hearts(t, 'peace') ? 1.8 : 0);
    if (r && r.trust < 45) d += (46 - r.trust) / 12; return d - (f.tired.a + f.tired.b) / 60 - (f.heat - 42) / 14;                         // and nobody can be that angry every day
  }
  function spirit(l, k) { return l.length ? l.reduce(function (n, p) { return n + G.idealsOf(p)[k]; }, 0) / l.length : 0; }
  /* Somebody both sides listen to, and who belongs to neither. */
  function trusted(w, t) {
    var best = null, top = 15; function by(l, p) { return l.reduce(function (n, q) { return n + Math.min(50, p.bond[q.id] || 0); }, 0) / l.length; }
    grown(t).forEach(function (p) { var s; if (w.a.indexOf(p) >= 0 || w.b.indexOf(p) >= 0 || G.age(p) < 24 || p.sick || p.trait.kind < 0.4) return; s = Math.min(by(w.a, p), by(w.b, p)) + p.trait.kind * 14 + G.age(p) * 0.1; if (s > top) { top = s; best = p; } }); return best;
  }
  function plan(f, t) { f.at = G.S.tick - G.date().t + (G.date().t > t - 8 ? DAY : 0) + t; }

  /* ---------------------------------------------------------------- shouting: both sides stand around the fire and nobody listens. js/49-ideals.js holds the meeting, js/40-mind.js walks them there. */
  var SHOUTS = ['{a} and {b} shouted at each other across the fire in {town} until they were hoarse. A child asked what they were singing.', 'They met at the fire in {town} to talk it over, {a} on one side and {b} on the other. Everybody talked. Nobody listened.', 'Tonight in {town} {v} said something about {o} that cannot be taken back. {v} would like to take it back.', '{a} and {b} stood around one fire in {town} for a whole afternoon and proved to each other that nobody can prove anything.'];
  function shout(f, t, w) {
    var m = G.callMeeting(t, { kind: 'shout', how: 'shout', feud: f.id, label: 'Shouting across the fire', at: 222, to: 300 }); if (!m) return false;
    G.S.people.forEach(function (p) { if (p.town === t.id && !p.guest) m.ask[p.id] = 0; }); function meek(p) { return G.idealsOf(p).peace; }
    inTown(t, function () {
      [w.a, w.b].forEach(function (l, s) {
        l.slice().sort(function (p, q) { return meek(p) - meek(q); }).slice(0, 8).forEach(function (p, i) { var k = ground(m.x + (s ? 1 : -1) * (2.4 + (i % 2) * 1.1), m.y + ((i >> 1) - 1) * 1.5 + (i % 2) * 0.6); if (k) { m.ask[p.id] = 1; m.seats[p.id] = [k[0], k[1], 0]; } });
      });
    });
    f.next = G.S.tick + Math.round(DAY * G.range(2, 4)); return true;
  }
  var met = K.met; K.met = function (t, m) { if (m.kind === 'shout') shouted(t, m); else met(t, m); };
  function shouted(t, m) {
    var f = G.byId(G.S.feuds, m.feud), w, there, a, b, v; if (!f || m.who.length < 4) return; w = folks(f, t); there = m.who.map(person).filter(Boolean);
    a = there.filter(function (p) { return w.a.indexOf(p) >= 0; }); b = there.filter(function (p) { return w.b.indexOf(p) >= 0; }); if (!a.length || !b.length) return;
    a.forEach(function (p) { b.forEach(function (q) { G.bond(p, q, -2.5); }); }); heat(f, 3 + G.rnd() * 7); there.forEach(function (p) { glad(p, -5); G.sway(p, 'peace', (G.hash(p.id, 5, 9) - 0.5) * 2); });
    if (G.chance(0.35)) personal(G.pick(a), G.pick(b), t); f.shouted = (f.shouted || 0) + 1;
    var slow = G.share() < 0.5;                                                 // when every day is lived, such an evening is worth more: there are few of them, and people sleep between them
    if (f.heat > (slow ? 39 : 46) && !G.S.noWar && G.chance((f.heat - 28) / (slow ? 55 : 100)) && brawl(f, t, w)) return;
    if (f.shouted === 1 || G.chance(0.22)) { v = G.pick(a.concat(b)); G.log('feud', fill(fresh(SHOUTS, 'feud'), says(f, t, { v: v.name, o: a.indexOf(v) >= 0 ? f.b.name : f.a.name })), { who: [v.id] }); }
  }
  /* Two of them take it personally. */
  function personal(p, q, t) {
    var g = may(p, q) && between(p, q), m; if (g) { warm(g, 12); return; } if (!may(p, q) || room(t) < 0.1) return;
    m = OVER.ideal.fit(p, q, t); begin(p, q, 24 + G.rnd() * 14, m ? 'ideal' : 'said', m || {}, t);
  }

  /* ---------------------------------------------------------------- sticks */
  /* Who of them would really do it? Their own second networks say so. */
  function fighters(l, foe, f, t, most, r) {
    var out, more; function hot(p) { return p.trait.hardy - p.trait.kind * 0.6; }
    function would(p) { return able(p, 60) && (!baby(p) || G.chance(0.4)) && G.wouldFight(p, sees(p, G.pick(foe), Math.max(74, f.heat))) + G.rnd() * 0.5 > 0.3; }      // in a crowd people do what they would not do alone
    function helps(p) { return l.indexOf(p) < 0 && foe.indexOf(p) < 0 && !foe.some(function (o) { return near(p, o); }) && (leans(p, r, t) || out.some(function (q) { return (p.bond[q.id] || 0) > 24 || G.related(p, q); })); }
    out = l.filter(would); if (out.length < 4) { more = grown(t).filter(function (p) { return helps(p) && would(p); }); out = out.concat(more.slice(0, 4 - out.length)); }                              // brothers, good friends and all who think the same do not stand by
    return out.sort(function (p, q) { return hot(q) - hot(p); }).slice(0, most);
  }
  /* Whoever does not belong to a group, but thinks as it does. */
  function leans(p, r, t) { var s = r.k === 'side' && side(r.id), v = r.k === 'rule' && G.approves(p, t); return s ? G.idealsOf(p)[s.key] * s.dir > 16 : r.k === 'rule' ? (r.dir > 0 ? v > 52 : v < 48) : false; }
  function brawl(f, t, w) {
    var x = fighters(w.a, w.b, f, t, 5, f.a), y = fighters(w.b, w.a, f, t, 5, f.b).filter(function (p) { return x.indexOf(p) < 0; }), n = Math.min(x.length, y.length) + 1; if (n < 4) return false;
    return !!fray(t, 'brawl', x.slice(0, n), y.slice(0, n), { feud: f.id, title: f.name, long: 260, at: inTown(t, meetingPlace), hold: 24, gap: 3 });
  }
  var FOUGHT = ['It took one shove. Then {a} and {b} were fighting around the fire in {town}, with fists and with whatever stood there.', 'Somebody from {b} had brought a stick to the fire in {town}, just in case. So had everybody else.', '{x} and {y} began it, and their friends could not stand by and watch. Then half of {town} was in it.', 'In {town} they were still shouting when somebody stopped shouting. {a} and {b} fought until there was nothing left standing that one could trip over.'];
  var RESULT = { a: ['{a} stayed by the fire. {b} went home.', 'In the end {B} were sitting on the ground, and {A} were standing around and did not know what to do next.'], b: ['{b} stayed by the fire. {a} went home.', 'In the end {A} were sitting on the ground, and {B} were standing around and did not know what to do next.'], none: ['Nobody could say who had won, and nobody wanted to ask.', '{c}Everybody lost something, and most of it was a shoe.', '{c}Afterward they all looked at the ground, as if they had been searching for something there.'] };
  function hurt(n, t) { return n < 1 ? '' : ' ' + (n < 2 ? 'One of them walked home with a wet cloth on the head.' : G.pick([G.cap(K.count(n)) + ' of them walked home with a wet cloth on the head.', 'There were ' + K.count(n) + ' black eyes in ' + low(t.name) + ' the next morning.'])); }
  function afterBrawl(t, who) {
    var S = G.S, f = G.byId(S.feuds, t.feud), w = t.fight, all = w.a.concat(w.d), town = G.town(t.to), won = who === 'd' ? 'b' : who, down, o, x = person(w.a[0]), y = person(w.d[0]), c = w.pulled && person(w.pulled), r = 0; if (!f) return;
    down = all.filter(function (id) { return w.hp[id] === 0; }).length - w.dead.length; f.fights.push({ tick: S.tick, won: won || null, hurt: down, dead: w.dead.length });
    o = says(f, town, { x: x ? x.name : 'Somebody', y: y ? y.name : 'somebody', n: K.count(down), c: c ? c.name + ' stood in the middle with both arms out until it stopped. ' : '' });
    all.map(person).filter(Boolean).forEach(function (p) {
      var mine = w.a.indexOf(p.id) >= 0 ? 'a' : 'd', foe = person((mine === 'a' ? w.d : w.a)[0]); glad(p, -9); G.bother(p, 'rest', 8);
      if (foe) G.lookBack(p, sees(p, foe, f.heat), 'fight', foe.name, { who: foe.id, won: mine === who });
    });
    ['a', 'b'].forEach(function (k) { f.tired[k] = round(f.tired[k] + (won && won !== k ? 20 : 10) + w.dead.length * 9); }); f.next = S.tick + Math.round(DAY * (f.state === 'arms' ? G.range(2, 5) : G.range(4, 7)));
    if (f.revolt) { settled(f, town, won, t, o, down); return; } if (t.kind === 'street') { streetOver(f, town, won, t, o, down); return; }
    f.state = 'fists'; heat(f, -12 - G.rnd() * 12); G.log('feud', fill(fresh(FOUGHT, 'feud') + ' ' + fresh(RESULT[won || 'none'], 'feud'), o) + hurt(down, town), { who: w.a.slice(0, 2).concat(w.d.slice(0, 2)), big: true });
    G.emit('feud', { feud: f, town: town, what: 'blows', fray: t }); f.fights.forEach(function (q) { r += q.won === 'a' ? 1 : q.won === 'b' ? -1 : 0; });
    if (Math.abs(r) > 1 && G.chance(0.6)) beaten(f, town, r > 0 ? 'a' : 'b', folks(f, town));
  }
  function wounded(n) { return n ? ' ' + G.cap(K.count(n)) + (n === 1 ? ' is hurt.' : ' are hurt.') : ''; }
  function afterNothing(t) { var f = G.byId(G.S.feuds, t.feud); if (!f) return; f.next = G.S.tick + DAY * 2; if (f.revolt) closeUp(f, G.town(t.to), 'gone', null, folks(f, G.town(t.to))); }

  /* ---------------------------------------------------------------- weapons: a war between houses, with a name of its own */
  var CALLED = {
    own: ['War of the Locked Chest', 'Spoon War', 'War of the Eleven Axes'], open: ['Doorstep War', 'War of the Gate', 'War of the Extra Chair'], new: ['War of the Old Wheel', 'Broom War', 'War of the Worn Step'], peace: ['War about Peace', 'Soft Shoe War', 'War of the Raised Arm'], free: ['Rope War', 'War of the Loose Knot', 'Fence War'],
    earth: ['Stump War', 'War of the Last Oak', 'Hammer War'], sky: ['War of the Two Candles', 'War of the Empty Sky', 'Bell War'], faith: ['War of the Two Songs', 'War of the Two Fires', 'War of the Long Evening'], blood: ['War of the Two Tables', 'Wall War', 'War of the Two Kitchens'], rule: ['War of the Chair', 'War of the Two Doors', 'Bench War'], idol: ['War of the Fallen Stone', 'War of the Long Grass']
  }, NTH = ['', '', 'Second ', 'Third ', 'Fourth ', 'Fifth '];
  var ARMS = ['This morning in {town} everybody stayed behind their doors. {a} and {b} have taken the {arms} down from the wall. Later it will be called {name}.', 'There is a line across {town} now. Nobody drew it, and everybody knows where it is. It runs between {a} and {b}, and both have {arms}. Later it will be called {name}.', 'Shouting had not helped, and sticks had not helped either. {a} and {b} went home for their {arms}. In {town} they will call it {name}.'];
  function christen(f) {
    var S = G.S, l = CALLED[f.about === 'ideal' ? f.n.k : f.about] || CALLED.rule, was = (S.feudsOver || NONE).concat(S.feuds, S.wars || NONE).map(function (q) { return q.base; }), unused = l.filter(function (n) { return was.indexOf(n) < 0; }), b = G.pick(unused.length ? unused : l);
    f.base = b; f.name = 'the ' + NTH[Math.min(5, 1 + was.filter(function (q) { return q === b; }).length)] + b;
  }
  function takeArms(f, t, w) {
    if (G.S.noWar) return; f.state = 'arms'; christen(f); f.arms = { since: G.S.tick, left: G.int(1, 3), a: 0, b: 0 }; plan(f, 78 + G.int(0, 40)); if (f.at < G.S.tick + 40) f.at += DAY;
    G.log('feud', fill(fresh(ARMS, 'feud'), says(f, t, { arms: inTown(t, function () { return G._war.armsWord(t); }) })), { who: heads(w), big: true }); G.emit('feud', { feud: f, town: t, what: 'arms' });
  }
  function street(f, t, x, y) {
    var arms = inTown(t, function () { return G._war.equip(t, x.concat(y)); }), c = inTown(t, meetingPlace);
    return fray(t, 'street', x, y, { feud: f.id, title: G.cap(f.name), long: 330, at: c, hold: 74, gap: 5, arms: arms });
  }
  var STREET = ['{a} and {b} fought between the houses of {town}, and everybody else held the doors shut from inside.', 'It lasted no longer than it takes to boil water. Then it was quiet in {town}, and one could hear the doors open, one after the other.', 'In {town} they fought from the stores to the fire and back again, people who had once built that road together.'];
  var WON = { a: '{a} held the fire.', b: '{b} held the fire.', none: 'Nobody won anything.' };
  function streetOver(f, t, won, fr, o, down) {
    f.arms = f.arms || { since: G.S.tick, left: 1, a: 0, b: 0 }; f.arms.left--; if (won) f.arms[won]++; heat(f, -8);
    G.log('feud', fill(fresh(STREET, 'feud') + ' ' + WON[won || 'none'], o) + wounded(down), { who: fr.fight.a.slice(0, 3).concat(fr.fight.d.slice(0, 3)), big: true }); G.emit('feud', { feud: f, town: t, what: 'blows', fray: fr });
    if (f.arms.left > 0 && f.arms.a < 2 && f.arms.b < 2) return;
    var w = folks(f, t), x = f.arms.a > f.arms.b ? 'a' : f.arms.b > f.arms.a ? 'b' : null; if (x) beaten(f, t, x, w); else closeUp(f, t, 'tired', null, w);
  }

  /* ================================================================ how it ends between two groups */
  var CLOSE = {
    talked: ['{c} walked back and forth between {a} and {b} for so many evenings that there is a path now, and never once said who was right. {name} is over.', '{c} asked {a} what {b} wants, and {b} what {a} wants. Both had it wrong, and after that it went quickly. It had lasted {span}.', '{c} is trusted by both of them, and that is a lonely thing to be. After {span}, {a} and {b} sat down at one table and stayed for supper.'],
    tired: ['{a} and {b} grew tired of it in the same week. Nobody in {town} said anything. People simply began to borrow things from each other again.', '{name} is over. Nobody won it. It had lasted {span}, and one morning in {town} it was too much work.', 'In {town} somebody told a joke about {a} and {b}, and both laughed. After {span} that was the end of it.'],
    worn: ['{name} is over. The {arms} hang on the wall again in {town}, and nobody looks at them.', '{name} is over, and nobody won it. In {town} one can still see where the line was. Children step over it.', '{name} is over. It had lasted {span}. {a} and {b} met at the graves and at the well, and that was where they began to talk.'],
    silent: ['{l} lost in {town}. Nobody forbids them anything. They have only stopped saying it out loud.', '{name} is over. {W} say good morning first now, and {L} answer. That is how one can tell.', 'Nobody in {town} says out loud anymore what {l} used to say. It is quieter now, and not everybody likes the quiet.'],
    left: ['{name} is over, and {l} lost it. Some of them do not want to live where they have lost.', '{l} lost in {town}. A few of them began to pack that same evening, and nobody told them to stop.', 'One can lose and stay, and one can lose and go. In {town} some of {l} have begun to count their bundles.'],
    power: ['{name} is over. {W} have won it, and now they decide what happens in {town}.', '{w} won in {town}. It is easier to be right than to decide, somebody said that evening, and nobody laughed.', '{name} is over. {L} went home, and {W} sat down where things are decided in {town}. The chairs were harder than they had thought.'],
    woe: ['The ground does not ask who belongs to {a} and who to {b}. In {town} they dug side by side, and afterward it was hard to start again.', 'When it was over, {a} and {b} shared the roofs that were left in {town}. {name} is one of the things that nobody has found again.', 'There was too much to mend in {town}. Somebody from {b} held the ladder for somebody from {a}, and that was that.'],
    war: ['There are strangers with weapons outside {town}. {a} and {b} have forgotten that they were enemies. It will come back to them later, and not fit anymore.', 'When it came from outside, {a} and {b} stood in one row. Nobody in {town} has mentioned the old quarrel since.', 'Somebody has come to fight {town}, and whoever wants to fight {town} has to fight {a} and {b} together. That surprised them more than anybody.'],
    gone: ['There is hardly anybody left in {town} to go on with {name}. So nobody does.', '{name} is over, for want of people who remember it.', 'One needs two sides for {name}, and in {town} there are not two anymore.'], moot: ['{h} does not decide in {town} anymore, so there is nothing left to quarrel about. Some people keep looking for something.', 'Now that {h} has gone from that chair, hardly anybody in {town} can say why they had been shouting.', 'It had always been about {h}, and it is not about {h} anymore. In {town} people greet each other again, a little too loudly.']
  };
  /* how: 'talked' (c: by whom), 'tired', 'silent', 'left', 'power', 'war', 'woe', 'gone', 'stays'. won: 'a' | 'b' */
  function closeUp(f, t, how, c, w, won, quiet) {
    var S = G.S, i = S.feuds.indexOf(f), r = won && f[won === 'a' ? 'b' : 'a'], k; if (i < 0) return;
    S.feuds.splice(i, 1); f.until = S.tick; f.how = how; f.at = 0; f.won = won || null; f.lost = r ? { k: r.k, id: r.id, name: r.name } : null; if (c) f.by = c.id;
    S.feudsOver = S.feudsOver || []; S.feudsOver.push(f); if (S.feudsOver.length > 60) S.feudsOver.shift();
    t.truce = t.truce || {}; t.truce[key(f.a, f.b)] = Math.round(G.inYears(how === 'gone' ? 1 : 5)); for (k in t.truce) if (t.truce[k] < G.cal()) delete t.truce[k];
    (S.frays || NONE).forEach(function (q) { if (q.feud === f.id && !q.fight.over) { q.fight.how = 'stopped'; G.endFight(q, null); } });
    if (how === 'talked' || how === 'tired' || how === 'war' || how === 'woe') w.a.forEach(function (p) { w.b.forEach(function (q) { G.bond(p, q, 4); }); });
    if (how === 'talked' && c) { glad(c, 20); w.a.concat(w.b).forEach(function (p) { G.bond(p, c, 4); glad(p, 10); }); }
    if (!quiet && CLOSE[how]) G.log('feud', farewell(f, t, how, c), { who: c ? [c.id] : heads(w), big: how !== 'gone' });
    G.emit('feud', { feud: f, town: t, what: 'over', how: how });
  }
  /* The last sentence about it. A war between houses does not end with a joke. */
  function farewell(f, t, how, c) {
    var l = CLOSE[how === 'gone' && f.about === 'rule' ? 'moot' : how === 'tired' && f.state === 'arms' ? 'worn' : how].filter(function (s) { return f.dead || s.indexOf('graves') < 0; });
    return fill(fresh(l, 'feud'), says(f, t, { c: c ? c.name : '', w: f.won ? f[f.won].name : '', l: f.lost ? f.lost.name : '', W: f.won ? those(f[f.won]) : '', L: f.lost ? those(f.lost) : '', arms: G._war ? inTown(t, function () { return G._war.armsWord(t); }) : 'sticks' })) + (f.dead ? ' It has cost ' + (f.dead === 1 ? 'one life.' : K.count(f.dead) + ' lives.') : '');
  }
  /* One side cannot go on. It falls silent, or the others take over, or some of them leave for good. */
  function beaten(f, t, won, w) {
    var lose = won === 'a' ? 'b' : 'a', l = w[lose], x = w[won], r = t.rule, h = r && person(r.head), v = voice(x, f[won], t), how = 'silent', k, go, hard = f.state === 'arms';
    if (r && !t.under && f.about !== 'blood' && f.about !== 'rule' && x.indexOf(h) < 0 && x.length > 3 && G.chance(hard ? 0.6 : 0.25) && (k = fitting(t, x, f[won]))) how = 'power';
    else if (G.leaveAs && G.chance(hard ? 0.75 : 0.4) && (go = leavers(f, t, lose, l)) && G.leaveAs(t, go, cause(f, lose))) how = 'left';
    closeUp(f, t, how, null, w, won); hush(f[lose], l);
    if (how === 'power') K.begin(t, k, 'revolt', { by: v && k !== 'circle' && k !== 'votes' ? v : null, old: h ? h.name : undefined });
  }
  /* What they will say, later and elsewhere, that they had to leave because of. */
  function cause(f, lose) { var r = f[lose], o = f[lose === 'a' ? 'b' : 'a']; return r.k === 'house' ? { k: 'house', id: r.id, name: 'the quarrel with ' + o.name } : r.k === 'rule' ? { k: 'rule', id: r.id, name: f.n.h } : { k: r.k, id: r.id, name: r.name }; }
  function hush(r, l) {
    var s = r.k === 'side' && side(r.id); if (s) s.lost++;
    l.forEach(function (p) {
      glad(p, -10); if (r.k === 'faith' && p.faith) { p.faith.depth = round(Math.max(6, p.faith.depth - 8)); p.doubt = round(Math.min(100, (p.doubt || 0) + 14)); }
      if (s && p.side === s.id && p.id !== s.founder && G.chance(0.45)) { p.side = null; if (G.chance(0.4)) tell(p, 'side', s.symbol, MUTE, { s: low(s.name) }); }
    });
  }
  var MUTE = ['Still thinks the same. Says less.', 'Does not sit with {s} anymore. It is easier that way.', 'Has put away everything that has to do with {s}, and has not thrown it away.'];
  /* A way of deciding that goes with what these people hold to be right. */
  function fitting(t, l, r) { return inTown(t, function () { return fits(t, l, r); }); }
  function fits(t, l, r) {
    var n = G.S.people.filter(function (p) { return p.town === t.id && !p.guest; }).length, e = G.era().id, best = null, k, s, big = n >= 12;
    var may = { elders: e >= 1, circle: n <= 36, leader: true, council: big && e >= 4 && known('writing'), votes: big && e >= 6 && (known('paper') || known('printing_press')), strong: spirit(l, 'peace') < -28 && spirit(l, 'free') < 0, keepers: r && r.k === 'faith' && G.faithIn(t, 0.36) === faith(r.id) };
    for (k in may) {
      if (!may[k] || (t.rule && t.rule.kind === k)) continue; s = l.reduce(function (n, p) { return n + G.like(G.idealsOf(p), G.RULE[k].ideal); }, 0) / Math.max(1, l.length) * 2.4;
      s += (k === 'strong' ? 0.3 : k === 'keepers' ? 0.8 : G.RULE[k].base) - Math.max(0, n - G.RULE[k].room) * 0.06 + G.rnd() * 0.2; if (!best || s > best[0]) best = [s, k];
    }
    return best && best[1];
  }

  /* ================================================================ those who have had enough
     js/49-deciding.js calls this when they have sat there again and again, and whoever has the last word has looked the other way again and again. */
  var RISE = ['They had sat there {n} times. The next morning the people of {town} did not sit down. They went and stood in front of the door of {h}.', 'Sitting still had not helped, so in {town} they stood up. By the time the sun was over the roofs, most of them were in front of the door of {h}.', 'In {town} somebody said that one can only sit down so many times. Then all of them looked at the door of {h}, and got up.'];
  G.revolt = function (t) {
    var S = G.S, r = t.rule, h = r && person(r.head), f; if (!h || h.at || h.guest || t.under || !S.feuds || feudsIn(t).some(function (q) { return q.revolt; })) return null;
    f = feudBetween(t, behind(h), against(h)); if (!f) { f = blank(t, behind(h), against(h), 'rule', h); f.heat = 74; S.feuds.push(f); G.emit('feud', { feud: f, town: t, what: 'begins' }); }
    f.revolt = r.refused || 2; heat(f, 14); plan(f, 74); return f;
  };
  function rise(f, t) {
    var S = G.S, r = t.rule, h = r && person(r.head), w = folks(f, t), all = grown(t), x, y, fr = null, n = w.b.length / Math.max(1, all.length), text, who, opt; f.at = 0; if (!h || h.id !== f.a.id || h.at) { closeUp(f, t, 'gone', null, w, null, true); return; }
    if (w.a.indexOf(h) < 0) w.a.unshift(h); who = [h.id].concat(ids(w.b.slice(0, 2)));
    text = fill(fresh(RISE, 'feud'), { n: K.count(Math.max(2, f.revolt)), town: low(t.name), h: h.name });
    function anger(p) { return -G.approves(p, t); } y = w.b.filter(function (p) { return able(p, 60) && !baby(p); }).sort(function (p, q) { return anger(q) - anger(p); }).slice(0, 6);
    x = w.a.filter(function (p) { return p !== h && able(p) && !baby(p) && G.wouldFight(p, sees(p, y[0] || h, f.heat)) + G.rnd() * 0.4 > 0.4; }).slice(0, 5); if (able(h)) x.unshift(h);
    if (S.noWar || y.length < 3 || x.length < 3) {                             // nobody fights: they only stand there, and one of the two sides goes home
      words(f, t, h, w, text, n > 0.55 || (n > 0.3 && G.chance(0.25 + n * 0.6 + (h.trait.kind - 0.5) * 0.4 + (x.length < 3 && !S.noWar ? 0.3 : 0)))); return;
    }
    y = y.slice(0, x.length + 1); f.state = r.kind === 'strong' && G._war && inTown(t, G._war.armed) ? 'arms' : 'fists'; opt = { feud: f.id, title: 'In front of the door of ' + h.name, long: 280, at: inTown(t, meetingPlace), hold: 60, gap: 3 };
    fr = f.state === 'arms' ? street(f, t, x, y) : fray(t, 'brawl', x, y, opt); if (!fr) { words(f, t, h, w, text, G.chance(n)); return; }
    G.log('feud', text, { who: who, big: true }); if (f.state === 'arms') G.emit('feud', { feud: f, town: t, what: 'arms' });
  }
  var YIELDS = ['Nobody stood in front of it. {h} came out, looked at all of them, and went for a long walk.', '{h} opened it, counted them, and needed some time for that. Then {h} put the key on the ground.', 'It took a while until the door opened. {h} had a bundle under one arm already, and looked almost glad.'], HOLDS = ['{h} did not come out. They stood there until it rained, and then it was only a door.', 'Some of them had brought bread, and some had to feed the goats, and by noon there were four of them. {h} watered the flowers.', '{h} opened the window, listened to all of them until nobody had anything left to say, and closed it again.'];
  function words(f, t, h, w, text, yes) { G.log('feud', text + ' ' + fill(fresh(yes ? YIELDS : HOLDS, 'feud'), { h: h.name }), { who: [h.id].concat(ids(w.b.slice(0, 2))), big: true }); rule(f, t, h, w, yes); }
  var STAYS = ['{h} is still there. From now on there will be fewer questions, said {h}, and shorter answers.', 'The door of {h} held. In {town} it will be a while before anybody knocks on it again.', '{h} has won, and has not slept well since. It has not made anything easier in {town}.'];
  /* The fight in front of the door is over. */
  function settled(f, t, won, fr, o, down) {
    var r = t.rule, h = (r && person(r.head)) || G.person(f.a.id), yes = won === 'b' || (!won && G.chance(0.5));
    G.log('feud', fill(fresh(yes ? THROUGH : HELD, 'feud'), Object.assign(o, { h: h.name })) + wounded(down), { who: fr.fight.a.slice(0, 2).concat(fr.fight.d.slice(0, 3)), big: true });
    G.emit('feud', { feud: f, town: t, what: 'blows', fray: fr }); rule(f, t, h, folks(f, t), yes);
  }
  var THROUGH = ['They fought in front of the door of {h}, and there were more of those who wanted to get in than of those who wanted to keep them out.', 'Those who stand behind {h} stood in front of {h} today. It was not enough.', 'It was loud in front of the door of {h}, and then the door was open, and nobody knew what to say.'];
  var HELD = ['They fought in front of the door of {h}, and could not get in.', 'There were not as many of them as they had thought, and those who stand behind {h} stood like a wall.', 'They pushed against the door of {h} from outside, and others pushed from inside. In the end everybody was tired, and the door was still a door.'];
  function rule(f, t, h, w, yes) {
    var r = t.rule, k, v, go; if (!r) { closeUp(f, t, 'gone', null, w, null, true); return; }
    if (yes) { k = fitting(t, w.b, null) || 'elders'; v = voice(w.b, f.b, t); closeUp(f, t, 'power', null, w, 'b', true); K.begin(t, k, 'revolt', { by: v && k !== 'circle' && k !== 'votes' && k !== 'elders' ? v : null, old: h.name }); if (t.rule) t.rule.trust = 62; w.b.forEach(function (p) { glad(p, 10); }); return; }
    r.refused = 0; delete r.low; r.trust = Math.max(44, r.trust || 0); r.hard = G.S.tick; G.log('feud', fill(fresh(STAYS, 'feud'), { h: h.name, town: low(t.name) }), { who: [h.id], big: true });
    go = leavers(f, t, 'b', w.b); go = go && G.leaveAs ? G.leaveAs(t, go, cause(f, 'b')) : null; closeUp(f, t, go ? 'left' : 'stays', null, w, 'a', true); w.b.forEach(function (p) { glad(p, -12); });
    if (r.kind !== 'strong' && r.kind !== 'keepers' && h.died === undefined && G.idealsOf(h).peace < 10 && G.chance(0.4)) K.begin(t, 'strong', 'force', { by: h, old: h.name });       // harder than before
  }

  /* ================================================================ leaving for good */
  /* Who would go? Those who mean it most, with their families, and not so many that nobody is left to put the light out. */
  function leavers(f, t, s, l) {
    var all = G.S.people.filter(function (p) { return p.town === t.id && !p.guest; }), most = Math.floor(all.length * 0.42), out = [], got = {}, n = 0, r = f[s], foe = f[s === 'a' ? 'b' : 'a']; if (all.length < 14 || G.warOf(t)) return null;
    function goes(p) { return p && !got[p.id] && p.town === t.id && !p.at && !p.leaving && !p.guest && p.from !== 'garden'; }
    l.map(function (p) { return [mean(p, r, t), p]; }).sort(function (a, b) { return b[0] - a[0]; }).forEach(function (q) {
      var p = q[1], m = p.mate && person(p.mate), fam; if (!goes(p) || G.age(p) < 18 || G.age(p) > 68 || (m && m.town === t.id && belongs(m, foe, t))) return;                          // half of a family does not go
      fam = [p, m].concat(p.kids.concat(m ? m.kids : NONE).map(person).filter(function (k) { return k && G.age(k) < 17; })).filter(function (k, i, a) { return goes(k) && a.indexOf(k) === i; });
      if (n + fam.length > most) return; n += fam.length; fam.forEach(function (k) { got[k.id] = 1; if (G.age(k) >= 17) out.push(k); });
    });
    return out.length > 3 ? out : null;
  }
  /* How much somebody means it, and how easily they would get up and go. */
  function mean(p, r, t) {
    var s = r.k === 'side' && side(r.id), v = s ? Math.abs(G.idealsOf(p)[s.key]) : r.k === 'faith' ? (p.faith ? p.faith.depth : 0) : r.k === 'rule' ? 100 - G.approves(p, t) : 50; return v + p.trait.hardy * 20 + p.trait.curious * 20 - G.age(p) * 0.4;
  }
  /* js/48-voyage.js: they are on their way. t.left: {from, k, id, name}, what they had to leave because of. */
  var WENT = ['{names} left {town} with everything they could carry. It was because of {x}. Nobody had asked them to go, and nobody had asked them to stay.', '{names} have gone from {town}, because of {x}. Somebody waved, a little too late.', '{names} closed their doors in {town} and gave the keys to a neighbor. It was because of {x}. One of them looked back.'];
  G.wentApart = function (t, crew, home) { G.log('voyage', fill(fresh(WENT, 'voyage'), { names: namesOf(crew), town: low(home.name), x: t.left.name }), { who: t.crew, big: true }); };
  /* They have found a place of their own, and there it is done their way from the first evening on. */
  var APART = ['In {town} nobody has to explain why they left {home}. Everybody was there.', '{town} is the opposite of {home}, they say in {town}. It has the same kind of fire, though, and the same songs.', 'The first evening in {town} was very quiet. Then somebody said out loud what they had not been able to say in {home}, and nobody shouted.'];
  G.settledApart = function (town, home, t) {
    var l = grown(town), tie = G.tie(home, town), v = {}, r, kind, k, own; tie.warmth = Math.min(tie.warmth, 30); if (!l.length) return; Object.keys(G.IDEALS).forEach(function (q) { v[q] = spirit(l, q); });
    kind = fitting(town, l, t.left.k === 'faith' ? t.left : null) || 'circle'; inTown(town, function () { K.begin(town, kind, 'first', { by: kind === 'leader' ? voice(l, t.left, town) : null }); }); r = town.rule; if (!r) return;
    /* of the old laws they keep what they like, and there is room for one that they could not have at home */
    r.laws = (home.rule ? home.rule.laws : []).filter(function (q) { return G.like(v, G.spiritOf(q)) > 0.12; }).slice(0, 5).map(function (q) { return Object.assign({}, q, { tick: G.S.tick }); });
    for (k in G.LAW) { own = G.LAW[k]; if (own.needs || own.when || own.war || own.towns || G.like(v, G.spiritOf({ id: k })) < 0.3 || (own.not || NONE).concat([k]).some(function (q) { return r.laws.some(function (m) { return m.id === q; }); }) || G.chance(0.5)) continue; r.laws = r.laws.concat([{ id: k, tick: G.S.tick, by: l[0].id, name: l[0].name }]); break; }
    G.log('feud', fill(fresh(APART, 'feud'), { town: low(town.name), home: low(home.name) }), { who: ids(l.slice(0, 3)) });
  };
  /* There was no place for a town of their own, so they have come to people who think as they do. */
  var CAME = ['{names} came to {town} with all they had and asked whether they could stay. People there think as they do. Somebody had already put another pot on the fire.', '{names} have moved from {home} to {town}, because of {x}. In {town} they only had to say half of it.', 'There are new voices in {town}: {names}, from {home}. They had not been able to live there anymore, because of {x}.'];
  G.movedIn = function (t, town, crew) {
    var home = G.town(t.home), l = grown(town).filter(function (q) { return crew.indexOf(q) < 0; }); function same(p, q) { return (p.side && p.side === q.side) || (p.faith && q.faith && p.faith.id === q.faith.id); }
    G.log('voyage', fill(fresh(CAME, 'voyage'), { names: namesOf(crew), town: low(town.name), home: low(home.name), x: t.left ? t.left.name : 'a quarrel' }), { who: t.crew, big: true });
    crew.forEach(function (p) { glad(p, 20); l.forEach(function (q) { G.bond(p, q, same(p, q) ? 14 : 6); }); }); if (G.tie) K.warm(G.tie(home, town), -5);
  };

  /* ================================================================ talk, and keeping out of each other's way */
  /* js/40-mind.js: how much somebody would like to talk to somebody. Whoever is angry does not, except to say so. */
  G.sour = function (p, q) { var g = sore(p).length && between(p, q); return !g ? 0 : (g.plan === 'words' || g.plan === 'sorry') && g.by === p.id ? 40 : -1000; };
  /* js/40-mind.js: is there somebody they have to see today? To shout at them, or to say sorry. */
  G.soreAct = function (p) {
    var l = sore(p), S = G.S, i, g, q; if (!l.length || p.sick || !G.TALK.insult) return null;
    for (i = 0; i < l.length; i++) {
      g = l[i]; if ((g.plan !== 'words' && g.plan !== 'sorry') || g.by !== p.id || S.tick < g.at + 40 || g.tries > 3) continue;
      q = rival(g, p); if (!q || q.town !== p.town || !free(q) || !q.act || BUSY[q.act.type] || (q.carry && q.carry.parts) || G.dist(p.x, p.y, q.x, q.y) > 45) continue;
      g.tries = (g.tries || 0) + 1;
      return { type: 'talk', label: (g.plan === 'sorry' ? 'Going to make up with ' : 'Going to have words with ') + q.name, steps: [['meet', q.id], ['do', 'greet', q.id], ['speak', q.id], ['do', 'talked', q.id]], i: 0, n: 0, with: q.id };
    }
    return null;
  };
  var BUSY = { drink: 1, talk: 1, think: 1, explore: 1, heal: 1, care: 1, rite: 1, meet: 1 };
  /* js/40-mind.js: not next to somebody they are angry with. Another place by the same fire is found, or the same one, if there is no other. */
  G.keepsAway = function (p, s, again) {
    var l = sore(p), n; if (!l.length || !s) return s;
    function taken(g) { var q = rival(g, p); return q && q.town === p.town && !q.in && G.dist(q.x, q.y, s.x + 0.5, s.y + 0.5) < 3.4; }
    for (n = 0; n < 4 && l.some(taken); n++) s = again() || s; return s;
  };
  /* js/45-talk.js: what a quarrel makes two people say to each other. */
  G.grudgeTalk = function (p, q) {
    var g, l, r, t, f, i; if (G.age(p) < 16 || G.age(q) < 16) return null; g = between(p, q);
    function still(fn) { return function () { if (G.S.grudges.indexOf(g) >= 0) fn(g, p, q); }; }
    if (g) return g.plan === 'sorry' ? { topic: 'sorry', w: 90, slots: { name: q.name }, after: still(sorry) } : { topic: 'insult', w: 90, slots: { name: q.name }, after: still(hadWords) };
    l = sore(p); t = G.townOf(p);
    for (i = 0; i < l.length; i++) {                                           // friends hear about it, and take a side, or try to calm things down
      g = l[i]; r = rival(g, p); if (r && g.heat > 24 && !near(q, r) && G.chance(0.5)) return { topic: 'grudge', w: 5 + g.heat / 16, slots: { name: r.name }, after: still(function (g) { listens(g, p, q, r); }) };
    }
    f = feudsIn(t).filter(function (x) { return x.about !== 'rule' && ((belongs(p, x.a, t) && belongs(q, x.a, t)) || (belongs(p, x.b, t) && belongs(q, x.b, t))); })[0]; if (!f || G.chance(0.4)) return null;
    return { topic: 'feud', w: 6, slots: { side: belongs(p, f.a, t) ? f.b.name : f.a.name }, after: function () { heat(f, 0.8 * Math.max(0.15, pace())); G.bond(p, q, 1.5); } };
  };
  /* It helps once a day, however often it is told. */
  function listens(g, p, q, r) {
    var fond = (q.bond[r.id] || 0) - (p.bond[q.id] || 0) * 0.5, day = G.date().days, n = Math.max(0.05, pace()); glad(p, 5); if (g.heard === day) return; g.heard = day;
    if (fond > 12 && q.trait.kind > 0.4) warm(g, (-1 - q.trait.kind * 3) * n); else { G.bond(q, r, -2 * n); warm(g, 1.5 * n); }
  }
  /* For the card of a person: [{who, heat, words}], the worst first. */
  G.grudgesOf = function (p) {
    return sore(p).map(function (g) {
      var q = rival(g, p), a = about(g), n; if (!q) return null; n = q.name;
      return { who: q, id: q.id, name: n, heat: g.heat, grudge: g, words: (g.heat > 62 ? 'Cannot stand ' + n + '. It is about ' + a : g.heat > 30 ? 'Is not talking to ' + n + ', because of ' + a : 'Is still a little cross with ' + n + ' about ' + a) + '.' };
    }).filter(Boolean).sort(function (a, b) { return b.heat - a.heat; });
  };

  /* ================================================================ when */
  /* Somebody has made up their mind about something, and now is the time. */
  function due() {
    var S = G.S, d = G.date().t;
    (S.grudges || NONE).slice().forEach(function (g) {
      var p, q, t, plan = g.plan; if ((plan !== 'blows' && plan !== 'duel') || S.tick < g.at || S.grudges.indexOf(g) < 0) return; p = person(g.a); q = person(g.b); if (!G.owns(p && !p.at ? p.town : 0)) return; t = p && G.town(p.town);
      if (!p || !q || p.town !== q.town || p.at || q.at || S.noWar || (plan === 'blows' ? d > 340 : S.tick > g.at + 60) || frayAt(t.id) || G.fightIn(t)) { g.plan = null; return; }          // the moment has passed
      if (plan === 'duel') { g.plan = null; inTown(t, function () { duel(g, p, q, t); }); } else if (free(p) && free(q) && G.dist(p.x, p.y, q.x, q.y) < 42) { g.plan = null; toBlows(g, p, q, t); }
    });
    (S.feuds || NONE).slice().forEach(function (f) {
      var t, w, x, y; if (!f.at || S.tick < f.at || S.feuds.indexOf(f) < 0 || !G.owns(f.town)) return; t = G.byId(S.towns, f.town); if (!t || G.fightIn(t) || G.warOf(t)) { f.at = 0; return; } if (frayAt(t.id)) return;
      if (f.revolt) { rise(f, t); return; } f.at = 0; if (f.state !== 'arms' || S.noWar) return;
      w = folks(f, t); f.arms = f.arms || { since: S.tick, left: 1, a: 0, b: 0 }; x = fighters(w.a, w.b, f, t, 6, f.a); y = fighters(w.b, w.a, f, t, 6, f.b).filter(function (p) { return x.indexOf(p) < 0; });
      if (x.length < 2 || y.length < 2) { f.next = S.tick + DAY * 2; if (--f.arms.left < 1) closeUp(f, t, 'tired', null, w); return; }                    // they called, and nobody came
      street(f, t, x.slice(0, y.length + 1), y.slice(0, x.length + 1));
    });
    if (S.tick % 48 === 3) pass();
  }
  /* They run into each other between the houses. It does not take more than that. */
  function pass() {
    var S = G.S, l = S.grudges || NONE, day = G.date().days, f = pace();
    l.forEach(function (g) { var p, q; if (g.saw === day) return; p = person(g.a); q = person(g.b); if (!p || !q || !G.owns(p.town) || p.town !== q.town || !free(p) || !free(q) || G.dist(p.x, p.y, q.x, q.y) > 3) return; g.saw = day; warm(g, 0.8 * f); if (!p.say && g.heat > 20) p.say = { icon: 'ui_grudge', until: S.tick + 26, kind: 'think' }; });
  }
  /* Two proud people, two weapons and a few friends who would rather be in bed. */
  function duel(g, p, q, t) {
    var S = G.S, id = known('musket') && (!known('sword') || G.chance(0.45)) ? 'musket' : known('sword') ? 'sword' : null, tool = id && G.INV[id].tool, arms = {}, see = [], f, a, b, c; if (!id || !able(p) || !able(q)) return;
    [p, q].forEach(function (x) { arms[x.id] = { w: id, s: 0, h: 0, p: (tool && tool.fight) || 3 }; });
    [p, q, p].forEach(function (x) {                                           // everybody brings somebody who holds the coat
      var l = grown(t).filter(function (c) { return c !== p && c !== q && !c.sick && !c.preg && G.age(c) > 17 && (c.bond[x.id] || 0) > 14 && see.indexOf(c) < 0; }).sort(function (m, n) { return n.bond[x.id] - m.bond[x.id]; }); if (l[0]) see.push(l[0]);
    });
    c = ground(S.map.camp.x + (g.id % 2 ? 9 : -9), S.map.camp.y + 6, 9);
    f = fray(t, 'duel', [p], [q], { grudge: g.id, about: about(g), title: p.name + ' and ' + q.name, long: 200, at: c ? { x: c[0] + 0.5, y: c[1] + 0.5 } : null, hold: 74, gap: id === 'musket' ? 3 : 2, arms: arms, see: see }); if (!f) return;
    a = G.wouldFight(p, sees(p, q, g.heat)); b = G.wouldFight(q, sees(q, p, g.heat)); if (G.chance(1.12 - Math.min(a, b) * 0.85)) f.fight.lower = { id: a <= b ? p.id : q.id, at: f.fight.hold + 1 };       // now that they can see each other's faces
  }
  /* Once a day, at dawn: js/49-laws.js. */
  G.feudsDaily = function () {
    var S = G.S, f = pace(); S.grudges = S.grudges || []; S.feuds = S.feuds || [];
    S.grudges.slice().forEach(function (g) { var p = person(g.a); if (S.grudges.indexOf(g) >= 0) inTown(G.town(p ? p.town : S.towns[0].id), function () { dayOf(g, f); }); });
    S.towns.forEach(function (t) { inTown(t, function () { var all = grown(t); fallOut(t, all); rub(t, all, f); feudsIn(t).forEach(function (q) { if (S.feuds.indexOf(q) >= 0) feudDay(q, t, f); }); }); });
  };
  /* Another town is at the door, and everything else can wait. */
  G.on('war', function (e) {
    var S = G.S, l; if (!e || !S.feuds) return;
    if (e.what === 'switch' && S.noWar) { G.stopFrays(); S.feuds.forEach(function (f) { if (f.state === 'words') return; f.state = 'words'; delete f.arms; heat(f, -25); }); return; }
    if (e.what === 'begins' || e.what === 'fight') {
      l = e.what === 'fight' ? [e.trip.to] : [e.tie.a, e.tie.b];
      S.feuds.slice().forEach(function (f) { var t; if (l.indexOf(f.town) < 0) return; t = G.town(f.town); if (e.what === 'fight' || f.heat < 70 || G.chance(0.6)) closeUp(f, t, 'war', null, folks(f, t)); else heat(f, -30); });
    }
    if (e.what !== 'fought' || !e.trip || !e.trip.fight) return;
    [e.trip.fight.a, e.trip.fight.d].forEach(function (m) { S.grudges.slice().forEach(function (g) { if (m.indexOf(g.a) >= 0 && m.indexOf(g.b) >= 0 && person(g.a) && person(g.b) && G.chance(0.75)) over(g, 'war'); }); });      // side by side
  });
  /* The same when the earth moves, or the water comes: js/22-disasters.js. */
  G.on('woe', function (e) {
    var S = G.S, w = e && e.woe, t = w && w.town && G.byId(S.towns, w.town), f = w && w.force || 2; if (!t || e.what !== 'strikes' || !S.feuds) return; G.stopFrays(t);
    feudsIn(t).forEach(function (q) { if (f > 2 || q.heat < 60) closeUp(q, t, 'woe', null, folks(q, t)); else heat(q, -30); });
    here(t).forEach(function (g) { if (G.chance(0.1 + f * 0.07)) over(g, 'woe'); });
  });
  /* An election is a quarrel that everybody has agreed to have on one day. The closer it was, the longer it is talked about. */
  G.on('rule', function (e) {
    var t = e && e.town, l = t && e.how === 'vote' && t.rule && t.rule.last && t.rule.last.votes, w; if (!l || !l.length || !G.S.feuds) return; w = side(l[0][3]);
    if (w) l.slice(1).forEach(function (q) { var s = side(q[3]); if (s && G.opposedSides(w.id, s.id)) G.stir(t, w, s, l[0][2] - q[2] < 3 ? 13 : 8); });
  });
  /* An idol lies in the grass. js/47-idols.js: idol.faith is the faith it belongs to. */
  G.on('idol', function (e) {
    var S = G.S, i = e && e.idol, t, f, by, o; if (!i || e.what !== 'toppled' || !S.feuds) return; t = G.byId(S.towns, i.town); f = faith(i.faith); if (!t || !f) return;
    by = e.by && (e.by.trait ? e.by : person(e.by)); if (by && ((by.faith && by.faith.id === f.id) || by.left === f.id)) return;             // one of their own, who was hurting: that is something else
    o = by && by.faith ? faith(by.faith.id) : by ? G.sideOf(by) : null; if (o && o.dir && (o.key !== 'sky' || o.dir > 0)) o = null; if (!by && G.chance(0.4)) return;             // it may have been the wind, after all
    function many(g) { return grown(t).filter(function (p) { return p.faith && p.faith.id === g.id; }).length; }
    if (!o) o = (S.faiths || NONE).filter(function (g) { return g !== f && many(g) > 2; }).sort(function (a, b) { return many(b) - many(a); })[0] || G.sidesIn(t).filter(function (s) { return s.key === 'sky' && s.dir < 0; })[0];
    if (o) G.stir(t, f, o, 40, { i: i.name || 'the idol' });
    if (by) grown(t).forEach(function (p) { if (p.faith && p.faith.id === f.id && p.faith.depth > 40 && G.chance(0.18)) G.grudge(p, by, 26, 'faith', { k: 'idol' }); });
  });
  G.on('loaded', function () { var S = G.S; if (!S) return; ['grudges', 'feuds', 'feudsOver', 'frays'].forEach(function (k) { if (!Array.isArray(S[k])) S[k] = []; }); });
  G._feuds = { reasons: OVER, begin: begin, open: open, fray: fray, over: over, closeUp: closeUp, beaten: beaten, folks: folks, takeArms: takeArms, shout: shout, brawl: brawl, duel: duel, toBlows: toBlows, leavers: leavers, behind: behind, against: against };      // for tests
  G.FALLOUT = { over: OVER, begins: BEGINS, called: CALLED };                   // js/49-scarce.js has more to fall out over
})();
