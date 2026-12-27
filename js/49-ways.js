/* Garden of Two — laws of their own. When the world begins there is no law and nobody who could make one. The book in js/49-laws.js holds what people nearly everywhere
   have come to sooner or later. This file is for the rest: laws that only this world could have, put together by somebody out of what is in front of them, their berries,
   their axe, their ducks, the friend they lost. Each pattern below is only a way of thinking; what goes into it, and whether anybody ever thinks of it, is up to them.
   Every one of them does something real, and the place where it does is named beside it.

   In town.rule.laws a law of their own is {id: 'own' + number, tick, by, name, own: pattern, x, n, w, title, text, does, way, irks}; the others are {id, tick, by, name}. */
(function () {
  'use strict';
  var C = G.C, K = G.politics;
  function known(id) { return !!G.S.known[id]; }
  function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function many(id) { return low(G.nameOf(id, 2)); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }); }
  function cap(s) { return s.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  var NTH = { 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth' }, SEASON = ['spring', 'summer', 'autumn', 'winter'];

  /* ================================================================ asking whether a law holds
     G.law(id, town) for the laws everybody knows, G.custom(pattern, town) for their own: the law itself, or null. Both are asked very often, so what holds where is kept at hand. */
  var book = new WeakMap(), NONE = { ids: {}, own: {} };
  function open(t) {
    var l = t && t.rule && t.rule.laws, b; if (!l || !l.length) return NONE;
    b = book.get(t); if (b && b.l === l && b.n === l.length) return b;
    b = { l: l, n: l.length, ids: {}, own: {} }; l.forEach(function (q) { b.ids[q.id] = q; if (q.own) (b.own[q.own] = b.own[q.own] || []).push(q); });
    book.set(t, b); return b;
  }
  G.law = function (id, t) { return !!open(t || G.hereTown()).ids[id]; };
  G.customs = function (own, t) { return open(t || G.hereTown()).own[own] || []; };
  G.custom = function (own, t, x) { var l = G.customs(own, t), i; for (i = 0; i < l.length; i++) if (x === undefined || l[i].x === x) return l[i]; return null; };
  /* Name, words and effect of a law, whoever thought of it. */
  G.lawOf = function (l) { var q = l && !l.own && G.LAW[l.id]; return !l ? null : l.own ? { name: l.title, text: l.text, does: l.does, way: l.way, irks: l.irks } : q || { name: 'An old law', text: 'Nobody remembers the words.', does: '', way: '' }; };

  /* ================================================================ ways of thinking of one
     want: which bothers lead there. make(t, p): fills it in for this town and this person, or null if there is nothing to fill it with. */
  var PLANTS = ['berry', 'fruit', 'nut', 'mushroom', 'root', 'herb', 'flower', 'egg', 'honey', 'fish'], BEAST = { duck: 'ducks', rabbit: 'rabbits', deer: 'deer', goat: 'goats', boar: 'boars' }, TREE = { appletree: 'an apple tree', figtree: 'a fig tree', oak: 'an oak', hazel: 'a hazel' };
  var WHO = { oldest: 'the oldest', youngest: 'the youngest who can chew', sad: 'whoever looks sad', sick: 'whoever is ill', last: 'whoever came here last' };
  function found(id) { return !!G.S.found[id]; }
  /* Berries rest, but honey rests. */
  function num(id) { var p = /[^s]s$/.test(many(id)); return { p: p, s: p ? '' : 's', them: p ? 'them' : 'it', go: p ? 'go' : 'goes', was: p ? 'were' : 'was' }; }
  function dishes() { var S = G.S, out = [], id, it; for (id in S.known) { it = G.item(id); if (it && it.food) out.push(id); } ['berry', 'fruit', 'honey', 'egg'].forEach(function (k) { if (found(k)) out.push(k); }); return out; }
  var WAYS = {
    /* js/20-world.js lets it grow, js/40-mind.js leaves it alone */
    spare: { want: 'gather food wonder', irks: 'food', make: function () {
      var x = G.pick(PLANTS.filter(found)), s = G.int(0, 2), w, n; if (!x) return null; w = many(x); n = num(x);
      return { x: x, n: s, title: 'The ' + w + ' rest' + n.s + ' in ' + SEASON[s], text: G.pick(['Nobody takes ' + w + ' home in ' + SEASON[s] + '.', 'In ' + SEASON[s] + ' the ' + w + (n.p ? ' belong to themselves.' : ' belongs to itself.'), 'Whoever comes home with ' + w + ' in ' + SEASON[s] + ' carries ' + n.them + ' back.']),
        does: 'No ' + w + ' in ' + SEASON[s] + ' unless somebody is really hungry, and more of ' + n.them + ' the rest of the year.', way: 'leave the ' + w + ' alone in ' + SEASON[s], why: '{p} went to the place where there had always been ' + w + (n.p ? ', and there were three.' : ', and there was hardly any.') };
    } },
    /* here, every morning */
    gift: { want: 'love joy health', irks: 'food', make: function (t) {
      var x = G.pick(dishes()), w = G.pick(Object.keys(WHO)), f; if (!x) return null; f = many(x);
      return { x: x, w: w, title: 'The first ' + f + ' of the day', text: G.pick(['The first ' + f + ' of the day ' + num(x).go + ' to ' + WHO[w] + '.', 'Before anybody else eats, ' + WHO[w] + ' gets some ' + f + '.']), does: 'Every morning ' + WHO[w] + ' gets the first ' + f + ', and feels thought of.', way: 'give the first ' + f + ' to ' + WHO[w], why: '{p} saw somebody at the end of the table with nothing in front of them, saying nothing.' };
    } },
    /* js/40-mind.js: useTool */
    care: { want: 'craft gather', make: function () {
      var S = G.S, l = Object.keys(S.known).filter(function (k) { var i = G.INV[k]; return i && i.kind === 'tool' && i.tool && !i.war && (S.stock[k] || 0) > 0; }), x = G.pick(l), n, p; if (!x) return null; n = low(G.INV[x].name); p = /[^s]s$/.test(n);
      return { x: x, title: 'Bring back the ' + n, text: G.pick(['Whoever takes the ' + n + ' brings ' + (p ? 'them' : 'it') + ' back, clean and dry.', 'The ' + n + (p ? ' sleep where they always sleep.' : ' sleeps where it always sleeps.'), 'Whoever lost the ' + n + ' looks for ' + (p ? 'them' : 'it') + '. All the others help.']), does: 'The ' + n + ' last' + (p ? '' : 's') + ' three times as long.', way: 'look after the ' + n, why: '{p} looked for the ' + n + ' all morning. ' + (p ? 'They were' : 'It was') + ' under a bush, and wet.' };
    } },
    /* js/40-mind.js: how many hands a job gets */
    hands: { want: 'rest carry craft', irks: 'rest', make: function () {
      return known('field') && G.chance(0.5) ? { x: 'reap', title: 'All to the harvest', text: 'When the grain is ripe, nobody is busy with anything else.', does: 'Everybody helps to bring in the harvest.', way: 'bring the harvest in together', why: 'It rained on the last field while {p} was still carrying in the first.' }
        : { x: 'build', title: 'Nobody builds alone', text: G.pick(['Whoever builds a house does not build it alone.', 'When a beam goes up, everybody holds it.']), does: 'Many more people lend a hand when something is built.', way: 'build every house together', why: '{p} held up a wall alone for as long as one can hold up a wall.' };
    } },
    /* js/40-mind.js: an evening together */
    evening: { want: 'joy love', irks: 'rest', make: function () {
      var n = G.int(3, 9), l = [['story', 'somebody tells how it was'], ['silence', 'nobody says a word']], q; if (known('bone_flute') || known('drum') || known('lyre')) l.push(['song', 'somebody plays'], ['dance', 'whoever can stand has to dance']); if (known('stew') || known('roast')) l.push(['soup', 'everybody eats from one pot']); q = G.pick(l);
      return { x: q[0], n: n, w: G.int(0, n - 1), title: 'Every ' + NTH[n] + ' evening', text: 'On every ' + NTH[n] + ' evening everybody comes to the fire, and ' + q[1] + '.', does: 'Every ' + NTH[n] + ' evening the whole town is at the fire together.', way: 'spend every ' + NTH[n] + ' evening at the fire', why: '{p} noticed that they had all lived here for years and had not once sat in the same place at the same time.' };
    } },
    /* js/40-mind.js: sleep */
    wake: { want: 'rest', make: function () { var x = G.pick(['fire', 'a birth', 'good news', 'the first snow']); return { x: x, title: 'Let sleepers sleep', text: 'Nobody wakes anybody, except for ' + x + '.', does: 'People wake up better rested.', way: 'never wake a sleeper', why: '{p} was woken three times in one night, once by somebody asking if {p} was asleep.' }; } },
    /* js/40-mind.js: when they go and eat */
    enough: { want: 'store food', irks: 'food', make: function () {
      var x = G.pick(dishes()), n = G.int(2, 4); if (!x) return null;
      return { x: x, n: n, title: G.cap(K.count(n)) + ' are enough', text: 'Nobody takes more than ' + K.count(n) + ' helpings of ' + many(x) + ' a day.', does: 'The stores last longer, and people get up from the table a little hungry.', way: 'stop at ' + K.count(n) + ' helpings', why: '{p} found the shelf empty and crumbs all the way to a certain door.' };
    } },
    /* js/50-sim.js: spoil */
    lid: { want: 'store food', make: function () {
      var x = G.pick(['pot', 'jar', 'basket', 'barrel', 'granary'].filter(known)), n; if (!x) return null; n = low(G.INV[x].name);
      return { x: x, title: x === 'granary' ? 'Close the door' : 'Close the lid', text: 'Whoever opens ' + G.an(x) + ' closes it again.', does: 'Food keeps a quarter longer.', way: 'close whatever they open', why: x === 'granary' ? '{p} opened the ' + n + ', and something with whiskers walked out as if it lived there.' : '{p} lifted a lid that was already half off, and something small looked back.' };
    } },
    /* js/40-mind.js: walk */
    path: { want: 'travel carry', make: function () { var x = G.pick(['stone', 'branch', 'root', 'puddle']); return { x: x, title: x === 'puddle' ? 'Fill one puddle' : 'One ' + x + ' each', text: x === 'puddle' ? 'Whoever steps into a puddle fills it.' : 'Whoever walks along a path takes one ' + x + ' off it.', does: 'The paths are better, and everybody walks a little faster.', way: 'keep their paths clear', why: '{p} fell over the same ' + (x === 'puddle' ? 'puddle, or rather into it,' : x) + ' twice in one day.' }; } },
    /* js/40-mind.js: practice */
    teach: { want: 'learn craft', make: function (t, p) {
      var S = G.S, l = Object.keys(S.known).filter(function (k) { var i = G.item(k); return i && !i.food && i.kind !== 'part' && i.kind !== 'works'; }), x = G.pick(p.made.length && G.chance(0.6) ? p.made.filter(function (k) { return l.indexOf(k) >= 0; }) : l), n = G.int(2, 3); if (!x) return null;
      return { x: x, n: n, title: 'Show ' + K.count(n) + ' others', text: 'Whoever knows how to make ' + G.an(x) + ' shows ' + K.count(n) + ' others.', does: 'People learn from each other faster.', way: 'show each other how things are made', why: '{p} was ill for a week, and in that week nobody knew how to make ' + G.an(x) + '.' };
    } },
    /* js/50-sim.js: how fast a roof grows old */
    twice: { want: 'craft rest', irks: 'craft', make: function () { return { title: 'Look twice', text: 'Whoever wants to build something asks somebody else to look at it first.', does: 'Houses stand longer before anything begins to leak.', way: 'look twice before they build', why: '{p} hung a door, and then noticed on which side the wall was.' }; } },
    /* js/40-mind.js: once a year, an evening that is longer than the others */
    night: { want: 'wonder joy', make: function () {
      var q = G.pick([['winter', 'The longest night', 'On the longest night of the year nobody goes to bed before they have said what they were glad about.', 'the longest night'], ['summer', 'The shortest night', 'On the shortest night of the year everybody waits for the sun together. It does not take long.', 'the shortest night'], ['spring', 'The first evening', 'On the first evening of the year everybody says one thing they will not do again.', 'the first evening of the year']]);
      return { x: q[0], title: q[1], text: q[2], does: 'Once a year, on ' + q[3] + ', everybody stays up together.', way: 'stay up together on ' + q[3], why: '{p} could not sleep, went outside, and found four others standing there for the same reason.' };
    } },
    /* here, on that day of the year */
    remember: { want: 'love', make: function (t) {
      var l = G.S.gone.filter(function (q) { return (q.town === undefined || q.town === t.id) && !G.S.towns.some(function (o) { return G.customs('remember', o).some(function (m) { return m.x === q.id; }); }); }).slice(-5), q = G.pick(l), h; if (!q) return null; h = q.sex === 'f' ? 'she' : 'he';
      return { x: q.id, n: G.date(q.died).day, title: q.name + '\u2019s day', text: 'Once a year, on the day ' + q.name + ' died, ' + G.pick(['everybody cooks what ' + h + ' liked, and it is always too much.', 'nobody sits in the place where ' + h + ' used to sit.', 'nobody says a bad word until it is dark.', 'everybody tells one story about ' + (h === 'she' ? 'her' : 'him') + ', and it does not have to be true.']), does: 'Once a year the whole town thinks of ' + q.name + ' together.', way: 'keep a day for ' + q.name, why: '{p} set out one bowl too many, and nobody took it away.' };
    } },
    /* js/30-people.js: what a child is called */
    names: { want: 'love wonder', make: function (t) { if (G.S.gone.filter(function (q) { return q.town === undefined || q.town === t.id; }).length < 3) return null; return { title: 'Old names for new children', text: 'Whoever is born here gets the name of somebody who is not here anymore.', does: 'Children are named after the dead.', way: 'name their children after the dead', why: '{p} called a name across the yard that nobody had answered to for years, and a child looked up.' }; } },
    /* js/30-people.js: birthdays */
    ask: { want: 'learn', make: function () { var n = G.int(2, 5); return { n: n, title: G.cap(K.count(n)) + ' questions a day', text: 'Every child may ask ' + K.count(n) + ' questions a day, and gets ' + (n === 2 ? 'one answer.' : K.count(n - 1) + ' answers.'), does: 'Children know more than their parents did.', way: 'answer ' + K.count(n) + ' questions a day', why: 'A child asked {p} why the moon follows people home, and {p} said: later.' }; } },
    /* here, every morning */
    morning: { want: 'rest joy', make: function () { var x = G.pick(['breakfast', 'the sun is over the roofs', 'both shoes are on']); return { x: x, title: x === 'breakfast' ? 'Not before breakfast' : 'Not so early', text: 'Nobody asks anybody anything before ' + x + '.', does: 'People begin the day in better spirits.', way: 'leave each other in peace in the morning', why: '{p} was asked four questions with only one eye open.' }; } },
    /* js/40-mind.js: ate */
    table: { want: 'love joy food', irks: 'rest', make: function () { return { title: 'Nobody eats alone', text: G.pick(['Whoever sits down to eat waits until somebody sits down beside them.', 'If there is one bowl on a table, somebody puts down a second one.']), does: 'Every meal is company.', way: 'never let anybody eat alone', why: '{p} saw one light and one bowl in the same window, every evening.' }; } },
    /* js/20-world.js: they are not hunted, and do not run away anymore */
    tame: { want: 'wonder love joy', irks: 'food', make: function () {
      var S = G.S, l = Object.keys(BEAST).filter(function (k) { return S.animals.some(function (a) { return a.k === k; }) && known('wooden_spear'); }), x, b; if (l.length < 2) return null; x = G.pick(l); b = BEAST[x];
      return { x: x, title: 'Nobody hunts ' + b, text: G.pick(['The ' + b + ' were here first.', 'No spear is raised against ' + b + ', whatever anybody is hungry for.', 'Whoever meets ' + b + ' says good morning and walks on.']), does: 'Nobody hunts ' + b + ' anymore, and they have stopped running away.', way: 'leave the ' + b + ' in peace', why: '{p} stood across from one of the ' + b + ' for a long time, and then put the spear down.' };
    } },
    /* here, when a child is born */
    tree: { want: 'wonder love joy', make: function () { var x = G.pick(Object.keys(TREE)); return { x: x, title: 'A tree for every child', text: 'Whoever is born here gets ' + TREE[x] + ' that is as old as they are.', does: 'Whenever a child is born, somebody plants ' + TREE[x] + '.', way: 'plant ' + TREE[x] + ' for every child', why: '{p} leaned on a tree and wondered who had leaned on it first.' }; } },
    /* here, when somebody comes to stay */
    stranger: { want: 'travel love', irks: 'food', make: function () { var x = G.pick(['plate', 'chair', 'blanket']); return { x: x, title: 'The extra ' + x, text: 'There is always one ' + x + ' too many, for whoever comes.', does: 'Whoever comes here to stay has friends from the first evening.', way: 'keep one ' + x + ' too many for whoever comes', why: '{p} still knew how it was to stand in a doorway with a bundle and not know where to put it.' }; } }
  };
  G.WAYS = WAYS;
  var TWICE = { spare: 1, gift: 1, remember: 1, tame: 1, care: 1 };           // a town can have two of these
  /* Somebody puts one together out of what is in front of them. v: what they think is right. */
  function invent(t, p, list, v) {
    var l, k, w, sum, r, i, wt = function (q) { return Math.max(0.12, 1 + G.like(v, G.spiritOf({ own: q })) * 2.4) / (1 + G.S.towns.filter(function (o) { return o !== t && G.customs(q, o).length; }).length * 0.7); };
    list = list.filter(function (q) { return G.customs(q, t).length < (TWICE[q] ? 2 : 1); });
    while (list.length) {
      sum = list.reduce(function (n, q) { return n + wt(q); }, 0); r = G.rnd() * sum; for (i = 0; i < list.length - 1 && (r -= wt(list[i])) > 0; ) i++;
      k = list.splice(i, 1)[0]; w = WAYS[k]; l = w.make(t, p); if (!l || G.custom(k, t, l.x) && l.x !== undefined) continue;
      l.own = k; l.irks = w.irks || null; l.id = 'own' + G.id(); l.title = cap(l.title); l.text = cap(l.text); l.does = cap(l.does); l.why = fill(l.why, { p: p.name }); return l;
    }
    return null;
  }
  /* Somebody in this town has something on their mind that a law could help with, and thinks of one that did not exist until now. {law, by, want} or null. */
  G.thinkOfLaw = function (t, folk) {
    var c = [], i, l, all = Object.keys(WAYS);
    folk.forEach(function (p) { for (var b in p.bother) { var s = p.bother[b] * 0.45 + p.trait.curious * 18 + G.rnd() * 62; if (s > 34) c.push([s, p, b]); } }); c.sort(function (a, b) { return b[0] - a[0]; });
    for (i = 0; i < c.length && i < 10; i++) { l = invent(t, c[i][1], all.filter(function (q) { return WAYS[q].want.split(' ').indexOf(c[i][2]) >= 0; }), G.idealsOf(c[i][1])); if (l) return { law: l, by: c[i][1], want: c[i][2] }; }
    return null;
  };
  /* The same for a group: something that goes with what they stand for. v: that, as ideals. */
  G.lawFor = function (t, p, v) { return invent(t, p, Object.keys(WAYS).filter(function (q) { return G.like(v, G.spiritOf({ own: q })) > 0.4; }), v); };

  /* ================================================================ what they do */
  /* Is this left alone here at the moment? */
  G.spared = function (x) { var l = G.customs('spare'), s, i; if (!l.length) return false; s = G.date().season; for (i = 0; i < l.length; i++) if (l[i].x === x && l[i].n === s) return true; return false; };
  G.tame = function (k) { return !!G.custom('tame', undefined, k); };
  /* Is there an evening at the fire today? The law, or null. */
  G.together = function () {
    var l = G.customs('evening'), d = G.date(), t = G.today(), i, q; for (i = 0; i < l.length; i++) if (d.days % l[i].n === l[i].w) return l[i];
    l = G.customs('night'); if (l.length && t.newSeason) for (i = 0; i < l.length; i++) { q = l[i]; if (G.quarterOf) d.season = G.quarterOf(G.hereTown()); if ((q.x === 'winter' && d.season === 3) || (q.x === 'summer' && d.season === 1) || (q.x === 'spring' && t.newYear)) return q; }
    return null;
  };
  /* Every morning, for the town being looked after: the first bread, and the days of those who are gone. */
  G.waysDaily = function () {
    var S = G.S, t = G.hereTown(), folk = G.ownFolk(), d = G.date(), was;
    if (!t.rule || !t.rule.laws.length || folk.length < 3) return;
    G.customs('gift').forEach(function (l) {
      var list = folk.filter(function (p) { return G.age(p) >= 2; }), who, giver, it = G.item(l.x); if (!it || !(S.stock[l.x] >= 1)) return;
      who = l.w === 'oldest' ? list.sort(function (a, b) { return G.age(b) - G.age(a); })[0] : l.w === 'youngest' ? list.sort(function (a, b) { return G.age(a) - G.age(b); })[0] : l.w === 'sad' ? list.sort(function (a, b) { return a.need.joy - b.need.joy; })[0] : l.w === 'sick' ? list.filter(function (p) { return p.sick; })[0] : list.sort(function (a, b) { return (b.arrived || b.born) - (a.arrived || a.born); })[0];
      if (!who) return; giver = G.pick(folk.filter(function (p) { return p !== who && G.age(p) >= 12; })); if (!giver) return;
      G.addStock(l.x, -1); who.need.food = Math.min(100, who.need.food + it.food * 0.5); who.need.joy = Math.min(100, who.need.joy + 14); who.need.company = Math.min(100, who.need.company + 10); G.bond(who, giver, 3);
    });
    if (G.custom('morning')) folk.forEach(function (p) { if (G.age(p) >= 8 && p.need.joy < 86) p.need.joy += 7; });
    was = G.date((d.days - 1) * C.DAY).day;                                    // the calendar may have turned many pages since yesterday
    G.customs('remember').forEach(function (l) {
      if (!(was < d.day ? l.n > was && l.n <= d.day : l.n > was || l.n <= d.day)) return;
      var q = G.person(l.x); if (!q) return; l.kept = (l.kept || 0) + 1;
      folk.forEach(function (p) { p.need.company = Math.min(100, p.need.company + 20); p.need.joy = Math.min(100, p.need.joy + 6); if (p.bother.love) p.bother.love *= 0.4; if (p.grief && p.grief > S.tick) p.grief -= C.DAY; });
      if (l.kept === 1 || l.kept % 10 === 0) G.log('note', l.kept === 1 ? 'For the first time they kept ' + q.name + '\u2019s day. ' + l.text : 'They keep ' + q.name + '\u2019s day for the ' + l.kept + 'th time. Hardly anybody here still knew ' + (q.sex === 'f' ? 'her' : 'him') + '.', { who: [q.id] });
    });
  };
  G.on('arrive', function (e) { var p = e && e.p, t = p && G.townOf(p); if (!t || !G.custom('stranger', t)) return; G.S.people.forEach(function (q) { if (q !== p && q.town === t.id && G.age(q) >= 10) G.bond(p, q, 14 + G.rnd() * 14); }); p.need.joy = Math.min(100, p.need.joy + 20); });
  /* What a child is called where old names are given to new children: somebody who is gone, and whose name nobody carries now. */
  G.oldName = function (t, sex) {
    var S = G.S, l; if (!t || !G.custom('names', t)) return null;
    l = S.gone.filter(function (q) { return q.sex === sex && (q.town === undefined || q.town === t.id) && !S.people.some(function (p) { return p.name === q.name; }); }); return l.length ? G.pick(l.slice(-8)).name : null;
  };
  G.on('birth', function (e) {
    var p = e && e.p, t = p && G.townOf(p), l = t && G.custom('tree', t), back, b, i, a, x, y; if (!l) return;
    back = G.hereTown(); G.enterTown(t); b = (e.mom && e.mom.home && G.byId(G.S.builds, e.mom.home)) || G.S.map.camp;
    for (i = 0; i < 40; i++) { a = G.rnd() * 6.2832; x = Math.round(b.x + Math.cos(a) * (3 + i * 0.25)); y = Math.round(b.y + Math.sin(a) * (3 + i * 0.2)); if (!G.canStand(x, y) || !G.canStand(x + 1, y) || !G.canStand(x - 1, y) || !G.canStand(x, y + 1) || !G.canStand(x, y - 1) || G.nodeAt(x, y)) continue; G.addNode(l.x, x, y, { young: G.S.tick }); G.fx('leaf', x + 0.5, y); break; }
    G.enterTown(back);
  });

  /* ================================================================ who they have become
     A sentence about how people live in a town, from the laws they made, those first that others do not have. */
  G.waysOf = function (t) {
    var l = t.rule ? t.rule.laws : [], others = G.S.towns.filter(function (o) { return o !== t; }), list, out;
    list = l.map(function (q, i) { var w = G.lawOf(q).way, n = others.filter(function (o) { return o.rule && o.rule.laws.some(function (m) { return m.id === q.id; }); }).length; return [w, (others.length ? 1 - n / others.length : 0) * 3 + (q.own ? 2 : 0) + i * 0.05]; }).filter(function (q) { return q[0]; }).sort(function (a, b) { return b[1] - a[1]; });
    out = list.slice(0, 4).map(function (q) { return q[0]; });
    return out.length ? 'People here ' + G.list(out) + '.' : '';
  };
})();
