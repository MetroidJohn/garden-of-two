/* Garden of Two — what people fight over. Rocks do not grow back, and no place has everything. One day somebody counts the stones that are left, and it does not take
   long. Then a town helps itself, in this order, if it is the kind of town that does: it saves, it digs, it goes looking for other country, it trades, it asks a neighbor
   whether it may dig there. And if all of that is not enough, there is a quarrel, and once in a while a war, and afterward it is written down who may dig where. Whoever has
   a hill full of copper did not do anything for it. Whoever has none did not do anything either.

   Saved, all plain data:
     town.lack   [{item, n: 0..1 how badly, since, words, k: which words, tried: {way: until when, on the calendar}}], worst first, looked at anew every few weeks of the calendar
     town.lackAt when to look again      town.buys {item: until when they would give a lot for it}      town.sells {item: how many they dig for others}      town.seeks {item, since}: what they hope to find elsewhere      town.dry {item: tick of the last of it}
     tie.dig     {by: town id, item, since, until: calendar | null, price: {k: 'none' | 'third' | 'food' | 'goods', item, n}, how: 'asked' | 'won' | 'taken' | 'shared' | 'settled' | 'gift',
                  paid, next: calendar, dug, behind, shut}      a right to dig in the hill of the other one
     tie.nodig   until then nobody argues about hills again, on the calendar      tie.sore {id, n, until}: what they will quarrel about next      tie.brokeDig when a promise about it was broken
     war.goal    {item, by: who wants it, of: who has it, got: what the peace says}, kept in S.wars      S.dealt {item: {t, id}}: who is known for having it      S.wornBy {tool: [how worn, town, how many]}: at its last use
     node.of     whose vein it is after a war, and node.kept what is left in it for them: the people it used to belong to find nothing there
   trip.word.k   'dig' (somebody asks), 'party' (some of them go and dig), 'toll' (what was promised for it), 'night' (nobody was asked)     trip.dug {item: n}

   Everything here is weighed against the calendar, so that it is the same whether years fly by or days are lived one by one. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, YEAR = C.DAY * C.YEAR, K = G.politics, fill = K.fill, count = K.count, NONE = [];
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function pop(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest; }).length; }
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  function names(l) { return G.list(l.map(function (p) { return p.name; })); }
  function other(tie, id) { return town(tie.a === id ? tie.b : tie.a); }
  function law(id, t) { return !!(G.law && G.law(id, t)); }
  function yearOf(cal) { return G.dateAt(cal).year; }
  function has(tie, id) { return tie.pacts.some(function (p) { return p.id === id; }); }
  /* One of several ways to say something, and not the same one as the last time. */
  function one(key, l) { var S = G.S, m = S.saidLast || (S.saidLast = {}), i = Math.floor(G.rnd() * l.length); if (l.length > 1 && m[key] === i) i = (i + 1) % l.length; m[key] = i; return l[i]; }
  function tell(kind, text, who, big) { G.log(kind, G.cap(text.trim()), { who: (who || NONE).filter(Boolean).map(function (p) { return p.id; }), big: !!big }); }

  /* ================================================================ what there is, and how long it will last
     use: how much of it one person uses up in a year. knows: what a town has to know before anybody misses it. much: so much is plenty for others to look at.
     word: what people call it, hill: where it lies. weight: how much it matters to them. */
  var STUFF = {
    stone: { word: 'stone', hill: 'the rocks', use: 0.2, much: 60, weight: 1, knows: ['stone_axe'] },
    copper_ore: { word: 'copper', hill: 'the hill', use: 0.07, much: 24, weight: 1, knows: ['copper'] },
    tin_ore: { word: 'tin', hill: 'the hill', use: 0.02, much: 18, weight: 0.95, knows: ['bronze'] },
    iron_ore: { word: 'iron', hill: 'the hill', use: 0.16, much: 24, weight: 1, knows: ['iron'] },
    coal: { word: 'coal', hill: 'the black hill', use: 0.1, much: 24, weight: 0.9, knows: ['steam_engine', 'steel'] },
    salt: { word: 'salt', hill: 'the salt', use: 0.05, much: 16, weight: 0.7, knows: ['salted_fish', 'salted_meat'] },
    oil: { word: 'oil', hill: 'the black pond', use: 0.03, much: 24, weight: 0.8, knows: ['engine'] },
    gold: { word: 'gold', hill: 'the hill', use: 0.005, much: 8, weight: 0.45, knows: ['gold_ring', 'transistor'] }
  };
  var ITEMS = Object.keys(STUFF), LASTS = 12, REACH = 62;
  G.STUFF = STUFF;
  function real(item) { return !!G.RAW[item]; }
  /* Does anybody there know what it is good for? A thing they have only seen with others counts as well: that is how one begins to want something. */
  function wanted(t, item) { return real(item) && STUFF[item].knows.some(function (k) { return G.knows(t, k) || !!(t.odd && t.odd[k]); }); }
  /* What a town can still get: in the open, as far as people walk, and below, as far as they can see from their tunnels. G.leftFor is in js/24-ground.js; without it, only what lies in the open counts. */
  function open(t) {
    var out = {}, i, n, d, k, w = t.map && t.map.w, seen = t.map && t.map.seen, c = t.camp;
    for (i = 0; i < t.nodes.length; i++) {
      n = t.nodes[i]; d = G.NODE[n.k]; if (!d || !d.once || (seen && !seen[n.y * w + n.x])) continue;
      if (Math.abs(n.x - c.x) > REACH || Math.abs(n.y - c.y) > REACH) continue; for (k in n.have) if (n.have[k] >= 1) out[k] = (out[k] || 0) + Math.floor(n.have[k]);
    }
    return out;
  }
  var book = new WeakMap();                                                  // counted once in a while and kept at hand, never saved
  G.on('loaded', function () { book = new WeakMap(); if (G.WAYS && !G.WAYS.frugal) G.WAYS.frugal = FRUGAL; });          // js/49-ways.js comes later in the alphabet. It has to be there before the first day, or the same world goes another way the second time
  function left(t) {
    var b = book.get(t), S = G.S, o; if (b && b.at <= S.tick && S.tick - b.at < DAY && b.S === S) return b.left; o = open(t); b = { at: S.tick, S: S, left: {} };
    ITEMS.forEach(function (k) { if (!real(k)) return; var q = G.leftFor ? G.leftFor(t, k) : null; b.left[k] = q ? { open: q.open || 0, below: q.below || 0 } : { open: o[k] || 0, below: 0 }; });
    book.set(t, b); return b.left;
  }
  G.leftOf = left;
  function sum(q) { return q ? q.open + q.below : 0; }
  /* What engines eat in a year (js/49-fire.js, PLACE). */
  function burns(t, item) {
    var n = 0; if (item !== 'coal' && item !== 'oil') return 0; G.S.builds.forEach(function (b) { if (b.town !== t.id) return; n += item === 'oil' ? (b.k === 'car' ? 0.5 : b.k === 'airplane' ? 0.3 : b.k === 'rocket' ? 0.1 : 0) : b.k === 'steam_engine' ? 0.6 : b.k === 'generator' ? 0.8 : b.k === 'steam_train' ? 0.4 : b.k === 'mine_pump' ? 0.45 : 0; }); return n * 8;
  }
  function perYear(t, item, folk) { return Math.max(0.05, STUFF[item].use * folk * (law('basket', t) ? 0.75 : 1) * (G.custom && G.custom('frugal', t, item) ? 0.7 : 1) * (law('melt', t) && /_ore$/.test(item) ? 0.7 : 1) + burns(t, item)); }
  /* What a neighbor's hill adds, for as long as they may dig there. */
  function lent(t, item) { var S = G.S, k, q, d, n = 0; for (k in S.ties) { q = S.ties[k]; d = q.dig; if (d && d.by === t.id && d.item === item && !d.shut) n += Math.min(sum(left(other(q, t.id))[item]) + keptFor(other(q, t.id), t, item), 60) * 0.7; } return n; }
  /* What something is being made of just now, and cannot be made of because there is none. */
  function waits(t, item) {
    return t.projects.some(function (p) { var it = G.item(p.what), k; if (it) for (k in it.uses) if (needs(k, item, 0) && !((p.have || {})[k] >= it.uses[k])) return true; return false; }) && !(t.stock[item] > 0);
  }
  var made = {};
  function needs(key, item, deep) {                                          // bronze needs tin, and tin comes out of a hill
    var id = G.either(key)[0], it, k, m = id + '>' + item; if (id === item) return true; if (deep > 5) return false; if (made[m] !== undefined) return made[m];
    it = G.INV[id]; made[m] = false; if (it) for (k in it.uses) if (needs(k, item, deep + 1)) { made[m] = true; break; } return made[m];
  }

  /* k: which of these sentences. They are about one thing only, and stay the same for as long as nothing changes. */
  var WORDS = {
    never: ['There has never been any {x} around here.', 'Nobody has ever found {x} here, and they have looked.', 'The ground here has many things in it, and {x} is not one of them.', 'Whatever is made of {x} here has come from somewhere else.'],
    gone: ['There is no {x} left around here.', 'The last of the {x} is gone.', 'They have used up their {x}, all of it.', 'Where the {x} was, there is a hole now.'],
    thin: ['The {x} will last for {n} more years, if nobody is careless with it.', 'There is {x} for {n} years. Somebody has counted.', 'Whoever wants {x} has to walk far for it by now. It will do for {n} years.', 'They have begun to talk quietly about the {x}. There is enough for {n} years.'],
    lent: ['The {x} here is gone. What they use comes from the hills of others.', 'They live on borrowed {x}.', 'There is {x}, for as long as the neighbors do not mind.', 'Every piece of {x} here has come a long way.']
  };
  function wordsFor(t, item, k, years) { var l = WORDS[k], n = Math.max(1, Math.round(years)); return fill(l[Math.floor(G.hash(t.id, item.length * 7 + item.charCodeAt(0), 5) * l.length)], { x: STUFF[item].word, n: count(n) }).replace('one more years', 'one more year').replace('for one years', 'for one year'); }
  /* A look at everything a town needs, and at what it has. */
  function look(t) {
    book.delete(t); var l = left(t), was = t.lack || NONE, folk = pop(t), out = []; t.dry = t.dry || {};
    ITEMS.forEach(function (item) {
      var s = STUFF[item], old, here, more, years, n, k, e; if (!wanted(t, item)) return;
      here = sum(l[item]) * 1 - l[item].below * 0.3 + (t.stock[item] || 0); more = lent(t, item); years = (here + more) / perYear(t, item, folk);
      n = G.clamp(1 - years / LASTS, 0, 1) * s.weight * Math.min(1, 0.35 + folk / 22); if (n > 0.15 && !here && waits(t, item)) n = Math.min(1, n + 0.15);
      old = was.filter(function (q) { return q.item === item; })[0]; if (n < (old ? 0.18 : 0.26)) return;                       // nobody changes their mind about it every week
      k = more > here && here < 6 ? 'lent' : here >= 3 ? 'thin' : t.dry[item] !== undefined || t.nodes.some(function (q) { var d = G.NODE[q.k]; return d && d.gives[item] && q.out; }) ? 'gone' : 'never';
      e = old || { item: item, n: 0, since: G.S.tick, words: '', k: '', tried: {} }; e.n = Math.round(n * 100) / 100; if (e.k !== k || k === 'thin') e.words = wordsFor(t, item, k, years); if (e.k !== k) { if (e.k && k === 'gone' && !old) e.since = G.S.tick; e.k = k; } out.push(e);
    });
    t.lack = out.sort(function (a, b) { return b.n - a.n; }); sells(t, l, folk); return t.lack;
  }
  /* What a town is running out of: [{item, n: 0..1, since, words}], worst first. */
  G.lackOf = function (t) { if (!t || !t.nodes) return NONE; return t.lack || look(t); };
  function lacks(t, item) { var l = G.lackOf(t), i; for (i = 0; i < l.length; i++) if (l[i].item === item) return l[i].n; return 0; }
  /* What it has more of than it will need for a long time: [{item, n: 0..1}], first what others would like to have most. */
  G._.richOf = function (t) {
    var l, folk, out = []; if (!t || !t.nodes) return NONE; l = left(t); folk = pop(t);
    ITEMS.forEach(function (item) {
      var n = sum(l[item]), y, w = 0; if (!real(item) || n < STUFF[item].much) return; y = n / perYear(t, item, Math.max(8, folk)); if (y < 20) return;
      G.S.towns.forEach(function (o) { if (o !== t) w = Math.max(w, lacks(o, item)); }); out.push({ item: item, n: Math.round(Math.min(1, 0.25 + Math.min(1, y / 90) * 0.25 + w * 0.5) * 100) / 100, for: w > 0.3 });
    });
    return out.sort(function (a, b) { return b.n - a.n; });
  };
  function spare(t, item) { var n = sum(left(t)[item]), y; if (!STUFF[item] || n < STUFF[item].much * 0.5) return 0; y = n / perYear(t, item, Math.max(8, pop(t))); return y < 14 || lacks(t, item) > 0.2 ? 0 : G.clamp(y / 60, 0.25, 1); }

  /* ================================================================ somebody notices */
  var LAST = {
    stone: ['{p} carried home the last good rock from around {t}. Behind it there was only grass. Nobody had thought that grass could be a problem.', 'There is no rock left around {t} that is worth picking up. {p} looked under the bushes as well.', 'For as long as anybody can remember one could simply bend down for a stone in {t}. {p} bent down today, and there was none.',
      '{p} came back to {t} with an empty basket and said that the rocks are used up. Somebody laughed, and then went to look.', 'The place where the rocks were near {t} is a meadow now. The children like it. The people who build walls do not.'],
    vein: ['The {x} near {t} is gone. {p} knocked on the empty rock for a while, as one knocks on a door when there is still light in the window.', '{p} struck the vein near {t}, and it was only gray behind it. That was the last {x}. It had seemed like a great deal once.', '{p} brought home the last basket of {x} from the hill near {t}. It was not even full.',
      'Where there was {x} near {t}, there is a hole now. {p} sat on the edge of it until supper.', 'They had always said in {t} that there would be {x} for the grandchildren. {p} is one of the grandchildren, and has just dug out the last of it.']
  }, COUNTED = ['{p} went around {t} and counted what is left of the {x}. It did not take long.', '{p} has done the sum twice: if they go on like this in {t}, the {x} will be gone before the youngest can lift a pick.', 'In {t} they would give three goats for a good basket of {x} by now, and everybody says that they know somebody who still has some.',
    'In {t} they have begun to lock up the {x}. A year ago nobody would have picked it up.', '{p} said it out loud in {t}, and it was quiet for a moment: there is not enough {x}, and it does not grow back.', 'Whoever drops a piece of {x} in {t} now turns around and looks for it, {p} says. That is new.'];
  var WALKED = {
    stone: ['Walked until noon today for one good stone. Carried it home like a baby.', 'Remembers when the stones lay beside the door.', 'Found a fine flat rock, and somebody was sitting on it.', 'Would build more if there were anything to build with.', 'Turned over a rock to see whether there was a smaller one under it.', 'Counted the stones in the wall, only to know how many that would be.'],
    metal: ['Straightened an old nail today instead of asking for a new one.', 'Has mended the same tool for the fourth time. There is more mending than tool by now.', 'Dreamed of a whole basket of {x}.', 'Walked to the hill to look for {x}, and came home with sore feet and a nice view.', 'Looked at the spoons for a while today, and thought about what else they could be.', 'Lent somebody a good knife, and stood beside them until they were done.', 'Knocked on every rock on the way home. One never knows.'],
    other: ['Dreamed of a whole basket of {x}.', 'Remembers what it was like when there was {x}.', 'Asked a traveler for {x}, and got a long story instead.', 'Knocked on every rock on the way home. One never knows.'],
    fuel: ['Went to bed early. It saves {x}.', 'Shut off the machine at noon and listened to how quiet it was.', 'Swept up the {x} dust by the door, and kept it.', 'Has started to walk again. It is healthy, and there is no {x}.']
  };
  function feels(item) { return item === 'stone' ? 'stone' : item === 'coal' || item === 'oil' ? 'fuel' : /_ore$/.test(item) ? 'metal' : 'other'; }
  function says(o, item) { var s = STUFF[item]; return Object.assign({ x: s.word, hill: s.hill }, o); }
  G.on('drained', function (e) {
    var t = e && e.town, item = e && e.item, p; if (!t || !STUFF[item] || !t.nodes || (t.dry = t.dry || {})[item] !== undefined) return;
    if ((open(t)[item] || 0) >= 1 || G.leftFor && G.leftFor(t, item).below >= 1) return; t.dry[item] = G.S.tick; t.lackAt = 0; book.delete(t);
    p = t.id && G.S.people.filter(function (q) { return q.town === t.id && !q.at && !q.guest && q.act && q.act.gain && q.act.gain.id === item; })[0] || G.pick(K.adults(t)); if (!p || !wanted(t, item)) return;
    tell('short', fill(item === 'stone' ? one('laststone', LAST.stone) : one('lastvein', LAST.vein), says({ p: p.name, t: low(t.name) }, item)), [p], true); G.emit('scarce', { what: 'gone', town: t, item: item });
  });
  function notice(t) {
    var L = t.lack && t.lack[0], p; if (!L || L.n < 0.4) return;
    if (!L.told && L.k !== 'never' && G.rare(0.12)) { L.told = 1; p = K.trusted(t)[0]; if (p) { tell('short', fill(one('counted', COUNTED), says({ p: p.name, t: low(t.name) }, L.item)), [p]); G.emit('scarce', { what: 'counted', town: t, item: L.item }); } }
    if (G.often(0.35 * L.n)) { p = G.pick(K.adults(t)); if (p) { G.noteFeeling(p, 'short', L.item, fill(one('walked' + feels(L.item), WALKED[feels(L.item)]), says({}, L.item))); G.bother(p, L.item === 'stone' ? 'gather' : 'craft', 7); } }      // need is where ideas come from
  }

  /* ================================================================ what a town does about it
     Save, dig, look elsewhere, trade, ask. The order is a habit, not a law: whoever loves the wild saves longer, whoever likes to be at home does not ask, and whoever is used to
     getting their way skips the asking. Every one of them takes its time. */
  var WAYS = {
    save: { first: 5, again: 9, like: { earth: 0.5, new: -0.3, own: -0.2 }, do: save }, dig: { first: 4.2, again: 5, like: { earth: -0.8, new: 0.3 }, do: dig }, look: { first: 3.2, again: 8, like: { new: 0.6, open: 0.4 }, do: seek },
    trade: { others: 1, first: 2.9, again: 6, like: { own: 0.4, open: 0.5, peace: 0.2 }, do: trade }, ask: { others: 1, first: 2.6, again: 4.5, like: { open: 0.6, peace: 0.7 }, do: ask }
  };
  var PATIENCE = 10;                                                         // years in which they only do without. Nobody goes to the neighbors in the first year
  function step(t) {
    var l = (t.lack || NONE).filter(function (q) { return q.n > 0.34; }), L, v, k, w, s, best = null, top = -9; if (!l.length || !t.rule || pop(t) < 7 || G.warOf(t) || !G.rare(0.05 + l[0].n * 0.07)) return;
    L = l[G.chance(0.7) ? 0 : Math.floor(G.rnd() * l.length)]; v = G.spirit(t); L.tried = L.tried || {};
    for (k in WAYS) { w = WAYS[k]; if ((L.tried[k] || 0) > G.cal() || w.others && G.since(L.since) < PATIENCE) continue; s = w.first + G.like(v, w.like) * 5 + G.rnd() * 1.3; if (s > top) { top = s; best = k; } }
    if (!best) return; L.tried[best] = Math.round(G.inYears(WAYS[best].again * G.range(0.8, 1.2))); WAYS[best].do(t, L);
  }

  /* ---- saving: laws ---- */
  Object.assign(G.LAW, {
    basket: { name: 'A basket a day', text: 'Nobody brings home more than one basket of stone or ore a day.', want: 'gather', needs: ['basket'], when: function (t) { return worst(t) > 0.3; }, why: '{p} counted the good stones that were left, and was done sooner than expected.', does: 'People carry home less at a time, and what lies in the ground lasts longer.', way: 'take no more than a basket a day', irks: 'carry' },
    melt: { name: 'Nothing made of metal is thrown away', text: 'What is bent, worn or broken goes back into the fire and comes out as something else.', want: 'craft', needs: ['copper'], when: function (t) { return Math.max(lacks(t, 'copper_ore'), lacks(t, 'tin_ore'), lacks(t, 'iron_ore')) > 0.3; }, why: '{p} found half an axe under the stairs, and asked whose stairs those were.', does: 'When a metal tool is worn out, its metal is used again.', way: 'melt down whatever is broken' },
    ruins: { name: 'Every stone twice', text: 'What comes down goes into the next wall, down to the last stone.', want: 'gather', needs: ['lever'], when: function (t) { return lacks(t, 'stone') > 0.25 || pop(t) > 13 && worst(t) > 0.4; }, why: '{p} walked past the old house every day, and then past the place where there are no stones anymore.', does: 'Hardly anything is lost when an old building comes down.', way: 'use every stone twice' },
    hill: { name: 'The hill belongs to everybody', text: 'What lies under the grass was there before any of them.', want: 'love', not: ['claim'], rule: 2, needs: ['stone_pick'], when: digs, why: '{p} asked who had put it there. Nobody had.', does: 'What is dug up goes to the town, and people quarrel less about it.', way: 'dig for everybody', irks: 'craft' },
    claim: { name: 'Whoever finds it, digs it', text: 'A vein belongs to the one who saw it first, and so does the dust.', want: 'craft', not: ['hill'], rule: 2, needs: ['stone_pick'], when: digs, why: '{p} had knocked on that hill for a whole winter. The others came when it answered.', does: 'People dig faster, and quarrel more about where.', way: 'let whoever finds it dig it', irks: 'love' }
  });
  var SPIRIT = { basket: { own: -0.5, free: -0.5, earth: 0.5 }, melt: { new: -0.3, earth: 0.5 }, ruins: { earth: 0.4, new: 0.3, sky: -0.3 }, hill: { own: -1, free: -0.2 }, claim: { own: 0.9, free: 0.5 } }, spiritOf = G.spiritOf;
  G.spiritOf = function (l) { return (l && SPIRIT[l.own || l.id]) || spiritOf(l); };
  /* And one that only this town could have, about the very thing it is running out of: for js/49-ways.js, which is loaded after this file. */
  var FRUGAL = { want: 'gather store craft', irks: 'craft', make: function (t) {
    var L = (t.lack || NONE).filter(function (q) { return q.n > 0.35 && q.k !== 'never'; })[0], x, n = G.int(2, 4), q; if (!L) return null; x = STUFF[L.item].word;
    q = G.pick([['Ask twice for ' + x, 'Whoever needs ' + x + ' asks two others first whether they really do.', 'ask twice before they take any ' + x], ['The last ' + x + ' is for tools', 'Nobody uses ' + x + ' for anything that only looks good.', 'keep their ' + x + ' for tools'], ['Pick up the ' + x, 'Whoever finds a piece of ' + x + ' on the ground puts it with the others, however small it is.', 'pick up every bit of ' + x], [G.cap(count(n)) + ' hands on it', 'It takes ' + count(n) + ' people to decide about one piece of ' + x + '.', 'let ' + count(n) + ' people decide about every piece of ' + x]]);
    return { x: L.item, title: q[0], text: q[1], does: 'People take less ' + x + ' at a time, and it lasts longer.', way: q[2], why: G.pick(['{p} found three good pieces of ' + x + ' holding up one shelf.', '{p} counted the ' + x + ', and then counted the children.', 'Somebody had thrown ' + x + ' at a cat. {p} went and got it back.']) };
  } };
  SPIRIT.frugal = { own: -0.4, free: -0.4, earth: 0.4 };
  function worst(t) { var l = G.lackOf(t); return l.length ? l[0].n : 0; }
  function digs(t) { return !!(G.minesOf && G.minesOf(t).length) || t.nodes.some(function (n) { var d = G.NODE[n.k]; return d && d.vein && !n.out && Object.keys(d.gives).some(function (k) { return n.have[k] >= 1 && n.have[k] < G.held(n, k) - 1; }); }); }        // a vein somebody has begun
  /* How much one takes at a time from something that does not grow back: js/20-world.js. */
  G.loadOf = function (n, item) { return G.custom && G.custom('frugal', undefined, item) ? Math.min(n, 2) : law('basket') ? Math.min(n, 3) : law('claim') ? Math.ceil(n * 1.3) : n; };
  /* A tool is taken up again: js/40-mind.js. Whether the last stroke was one too many shows only now: it is gone from the stores, and the count of how worn it is has begun again. */
  var MELTS = { copper: 1, bronze: 1, iron: 1, steel: 1 };
  G.toolUsed = function (id) {
    var S = G.S, t = G.hereTown(), b = S.wornBy || (S.wornBy = {}), was = b[id], w = S.worn[id] || 0, o = was && w < was[0] ? town(was[1]) : null, it = o && law('melt', o) && (o.stock[id] || 0) < was[2] && G.item(id), k;
    for (k in (it && it.uses) || {}) if (MELTS[k]) { o.stock[k] = (o.stock[k] || 0) + 1; break; } b[id] = [w, t.id, t.stock[id] || 0];
  };
  /* An old building has come down, and what is usually lost of it is not: js/40-mind.js. */
  G.savedFrom = function (it, got, first) { var k, id, n; if (!it || !law('ruins')) return; for (k in it.uses) { id = G.either(k)[0]; if (!/^(stone|brick|log|plank|nails|steel|glass)$/.test(id)) continue; n = it.uses[k] - (first && first[0] === id ? first[1] : got[id] || 0); if (n > 0) G.addStock(id, Math.ceil(n / 2)); } };
  function save(t, L) {
    var l = (L.item === 'stone' ? ['ruins', 'basket'] : /_ore$/.test(L.item) ? ['melt', 'basket'] : ['basket']).filter(function (id) { return K.open(id, t); }), id = l[0], folk = K.adults(t), by, v, q, n; if (!id) { old(t, L); return; }
    by = folk.slice().sort(function (a, b) { return like(b) - like(a); })[0]; function like(p) { return G.like(G.idealsOf(p), SPIRIT[id]) + p.trait.careful * 0.5 + G.hash(p.id, 3, 3) * 0.2; } if (!by) return;
    v = K.put(t, by, { id: id }, 1, G.LAW[id].want); q = fill(G.LAW[id].why, { p: by.name }) + ' ' + v.how;
    if (v.ok) { n = K.enact(t, { id: id }, by); tell('law', q + 'It is a law in ' + low(t.name) + ' now: ' + K.lawName(n) + '.', [by], true); G.emit('law', { town: t, law: G.lawOf(n), by: by }); G.emit('scarce', { what: 'saves', town: t, item: L.item }); }
    else { t.rule.no = t.rule.no || {}; t.rule.no[id] = G.inYears(5); tell('law', q + 'So everybody goes on as before.', [by]); }
  }
  /* Things nobody needs anymore, and what they are made of. */
  var OLD = ['The cannon in {t} had not been fired for years. {p} looked at it for a long time, and now it is {n} good pieces of bronze, and in spring it will be plows.', '{p} asked what the cannon in {t} was still for. Nobody could say, so they took it apart. A bird had been living in it.',
    'There was enough bronze in the cannon of {t} for all the things they really needed, {p} said. They melted it on a cold evening, and everybody stood close.', 'It took {p} and six others to get the cannon of {t} into the smelter. It had been made to be hard to stop.'];
  function old(t, L) {
    var b = /^(copper|tin)_ore$/.test(L.item) && G.S.builds.filter(function (q) { return q.town === t.id && q.k === 'cannon' && !q.doomed; })[0], p = K.trusted(t)[0]; if (!b || !p || G.threatened(t)) return;
    inTown(t, function () { G.takeDown(b.id); G.addStock('bronze', 4); }); tell('short', fill(one('old', OLD), { t: low(t.name), p: p.name, n: 'four' }), [p], true); G.emit('scarce', { what: 'melts', town: t, item: L.item });
  }

  /* ---- digging: the digging itself is in js/41-digging.js. Here people only begin to think about it, and that is how ideas come ---- */
  function dig(t, L) { K.adults(t).forEach(function (p) { G.bother(p, L.item === 'coal' || L.item === 'oil' ? 'warmth' : 'gather', 4 + p.trait.curious * 6); }); G.emit('scarce', { what: 'digs', town: t, item: L.item }); }

  /* ---- looking for other country ---- */
  var SEEK = ['If there is no {x} here, then it is somewhere else, said {p}. From now on whoever leaves {t} for a walk is told to knock on the rocks.', '{p} has scratched a picture of {x} into a piece of bark, so that whoever walks out of {t} knows what to look for.',
    'Somebody in {t} asks every traveler the same question now: whether they have seen {x} on the way. It is mostly {p}.', '{p} would leave {t} tomorrow for a hill with {x} in it. Some others have asked whether there is room for one more bundle.'];
  function seek(t, L) { var p = K.adults(t).filter(function (q) { return G.age(q) < 55; }).sort(function (a, b) { return b.trait.curious - a.trait.curious; })[0]; if (!p || G.S.towns.length >= G.MOST_TOWNS) return; t.seeks = { item: L.item, since: G.S.tick }; tell('short', fill(one('seek', SEEK), says({ p: p.name, t: low(t.name) }, L.item)), [p]); G.emit('scarce', { what: 'seeks', town: t, item: L.item }); }
  /* What lies in the places explorers have told them about. One a day is enough to think about. */
  function survey() {
    var l = (G.S.sites || NONE).filter(function (s) { return !s.ore; }), s = l[0], o = {}; if (!s || !G.S.towns.some(function (t) { return t.seeks; })) return;
    G.P.piece(s.cx, s.cy).nodes.forEach(function (n) { var d = G.NODE[n.k], k; if (d && d.vein) for (k in d.gives) o[k] = (o[k] || 0) + G.held(n, k); }); s.ore = o;
  }
  /* A town that sends people away to live elsewhere sends them where that is: js/48-voyage.js. For some years nobody wants to leave for less, and after that any good place will do. True: not yet. */
  G.oreFirst = function (t) {
    var s = t.seeks, l = G.S.sites || NONE, i; if (!s || !lacks(t, s.item)) { t.seeks = null; return false; }
    for (i = 0; i < l.length && i < 4; i++) if (l[i].ore && l[i].ore[s.item] >= STUFF[s.item].much * 0.6) { if (i) l.unshift(l.splice(i, 1)[0]); return false; }
    return G.since(s.since) < 3;
  };
  var FOUND = ['There is {x} in the hill behind {n}. That is why they are here, and {t} has not forgotten it: whoever comes from there may dig.', '{n} is a day too far from everywhere, and the wind is terrible. But there is {x}. {t} had sent them for that, and may dig there whenever it likes.', 'They had gone for the {x}, and stayed for the view, they say in {n}. {t} may come for the {x}. The view is not for sale.', 'The first thing they sent from {n} to {t} was not a letter. It was a piece of {x}, as large as a fist.'];
  G.on('town', function (e) {
    var t = e && e.town, h = t && town(t.from), item, tie; if (!h || !h.seeks) return; item = h.seeks.item; if (sum(left(t)[item]) < STUFF[item].much * 0.6 || t.left && t.left.from === h.id) return;
    tie = G.tie(h, t); h.seeks = null; if (tie.dig) return; grant(tie, h, item, 'gift', { k: 'none' }, 20); tell('pact', fill(one('found', FOUND), says({ n: low(t.name), t: low(h.name) }, item)), [], true);
  });

  /* ---- trade: what is rare is worth more ---- */
  var BUYS = ['{t} would give three good pots for a basket of {x} by now. Word gets around.', 'Whoever brings {x} to {t} sleeps in the good bed and is asked to stay for supper.', '{p} has told every trader who came through {t}: next time, bring {x}. {p} has told the donkey as well.', 'In {t} a piece of {x} buys a goat now. The goats have not been told.', 'The traders who come to {t} are asked about {x} before they are asked how they are.'];
  function trade(t, L) {
    var o = haver(t, L.item, 25), tie, p = K.trusted(t)[0]; if (!o || !p) return; tie = G.tie(t, o); tie.next = Math.min(tie.next || 0, G.S.tick + DAY); (t.buys = t.buys || {})[L.item] = Math.round(G.inYears(5)); o.lackAt = 0;
    if (G.chance(0.7)) tell('trade', fill(one('buys', BUYS), says({ t: low(t.name), p: p.name }, L.item)), [p]); G.emit('scarce', { what: 'trades', town: t, item: L.item, from: o });
  }
  /* Somebody who has it, whom they can talk to. The nearest and the friendliest first. */
  function haver(t, item, least, skip) {
    return G.S.towns.map(function (o) { var q = o !== t && (G.S.ties || {})[Math.min(o.id, t.id) + '|' + Math.max(o.id, t.id)]; return q && q.met && !q.closed && !q.war && q.warmth > least && !(skip && skip(q, o)) && !(G.promisedAway && G.promisedAway(o, t, item)) && spare(o, item) ? [q.warmth + spare(o, item) * 20 + (G.sameSide && G.sameSide(o, t) ? 25 : 0) - away(t, o) / 120, o] : null; }).filter(Boolean).sort(function (a, b) { return b[0] - a[0]; }).map(function (q) { return q[1]; })[0] || null;
  }
  function away(a, b) { var P = G.P; return P.dist((a.cx || 0) * P.CW, (a.cy || 0) * P.CH, (b.cx || 0) * P.CW, (b.cy || 0) * P.CH); }
  function buys(t, item) { return !!t.buys && t.buys[item] > G.cal(); }          // the word has gone around that they would give a lot for it. Nobody brings it before that
  /* What a town digs for others: some of what it has plenty of, if somebody it trades with has asked for it, and what it has promised for a right to dig. */
  function sells(t, l, folk) {
    var S = G.S, out = null; if (folk < 7) { t.sells = undefined; return; }
    ITEMS.forEach(function (item) { var n = 0; if (!spare(t, item) || !wanted(t, item) && item !== 'stone') return; S.towns.forEach(function (o) { var q = o !== t && (S.ties || {})[Math.min(o.id, t.id) + '|' + Math.max(o.id, t.id)]; if (q && q.met && !q.closed && !q.war && buys(o, item) && lacks(o, item) > 0.3) n = item === 'stone' ? 8 : 4; if (q && q.dig && q.dig.by === t.id && q.dig.price.item === item) n = Math.max(n, q.dig.price.n); }); if (n) (out = out || {})[item] = n; });
    if (out) t.sells = out; else t.sells = undefined;
  }
  G.forTrade = function (t) { return t.sells || {}; };
  /* What traders take along that is worth the walk, and what is given for it: js/48-voyage.js. */
  G.rareGoods = function (from, to, out) {
    var k, n, best = null, food = 0, it; (to.lack || NONE).slice(0, 3).forEach(function (L) { var h = from.stock[L.item] || 0; if (L.n < 0.3 || h < 2 || !buys(to, L.item) || lacks(from, L.item) > 0.2 || out[L.item]) return; n = Math.min(L.item === 'stone' ? 8 : 5, Math.ceil(h * 0.8)); out[L.item] = n; from.stock[L.item] -= n; if (!(from.stock[L.item] > 0)) delete from.stock[L.item]; });
    if (!to.sells || !(from.lack || NONE).some(function (L) { return to.sells[L.item]; })) return;      // they have come from where that is, and nobody lets them go home with empty hands
    for (k in from.stock) { it = G.item(k); if (it && it.food) { food += it.food * from.stock[k]; if (!best || from.stock[k] * it.food > from.stock[best] * G.item(best).food) best = k; } }
    if (best && food > pop(from) * 150) { n = Math.min(14, Math.floor(from.stock[best] * 0.3)); if (n > 0) { out[best] = (out[best] || 0) + n; from.stock[best] -= n; if (!(from.stock[best] > 0)) delete from.stock[best]; } }
  };
  var KNOWN = ['In {t} they do not say that the {x} has come. They say that {p} has come.', '{p} of {n} is known in {t} by now, as the one with the {x}. The children run ahead and shout it.', '{p} brought {x} to {t} again. Three people wanted to marry {p} that evening, and two of them meant it.', 'Nobody in {t} could say what the head of {n} is called. Everybody knows {p}, who brings the {x}.', '{p} came to {t} with {x}, and sat at the head of the table without having looked for it.'];
  G.on('voyage', function (e) {
    var t = e && e.ship, home, o, item, p, S = G.S, k; if (!t || !t.crew) return;
    if (e.what === 'home' && t.dug) { home = town(t.home); for (k in t.dug) if (home) (function (k) { inTown(home, function () { G.addStock(k, t.dug[k]); }); })(k); home.lackAt = 0; delete t.dug; return; }
    if (e.what !== 'leave' || t.why !== 'trade' || !t.to) return; home = town(t.home); o = town(t.to); if (!home || !o) return; item = (o.lack || NONE).map(function (L) { return L.item; }).filter(function (k) { return t.cargo[k] > 1; })[0]; if (!item) return;
    G.emit('scarce', { what: 'sold', town: home, item: item, from: o, n: t.cargo[item] }); p = crewOf(t)[0]; if (!p) return; S.dealt = S.dealt || {}; k = S.dealt[item]; if (k && G.since(k.t) < 11 || !G.chance(0.6)) return;
    S.dealt[item] = { t: S.tick, id: p.id }; S.people.forEach(function (q) { if (q !== p && (q.town === o.id || q.town === home.id) && G.age(q) >= 10) G.bond(p, q, 5); }); tell('trade', fill(one('dealer', KNOWN), says({ p: p.name, t: low(o.name), n: low(home.name) }, item)), [p], true); p.need.joy = Math.min(100, p.need.joy + 12);
  });

  /* ================================================================ a right to dig in the hill of somebody else */
  function grant(tie, t, item, how, price, years) {
    if (tie.dig && tie.dig.how === 'taken') giveBack(tie);
    tie.dig = { by: t.id, item: item, since: G.S.tick, until: years ? Math.round(G.inYears(years)) : null, price: price || { k: 'none' }, how: how, paid: G.S.tick, next: Math.round(G.inYears(0.2)), dug: 0, behind: 0 };
    t.lackAt = 0; G.emit('scarce', { what: 'right', tie: tie, town: t, item: item, how: how }); return tie.dig;
  }
  /* Who goes: two people who have somebody at home. Whoever is still looking for somebody stays where they can be found, or strangers come to a town that only looks empty. */
  function send(a, b, word) {
    var l = K.adults(a).filter(function (p) { var m = p.mate && person(p.mate), y = G.age(p); return m && !m.at && !m.leaving && y >= 20 && y < 56 && !p.leaving && !p.sick && !p.preg && p.need.food > 25 && !p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 3; }); }).sort(function (p, q) { return (q.skill.gather || 0) + q.trait.hardy * 30 - (p.skill.gather || 0) - p.trait.hardy * 30; }), two = l.slice(0, 1).concat(l.filter(function (p) { return p.mate !== l[0].id && p !== l[0]; }).slice(0, 1));
    return two.length > 1 && G.sendSome ? G.sendSome(a, b, two, word) : G.sendEnvoy(a, b, word);
  }
  function ask(t, L) {
    var o = haver(t, L.item, 34, function (q) { return q.row || q.dig || (q.nodig || 0) > G.cal(); }), m; if (!o) return; m = send(t, o, { k: 'dig', item: L.item }); if (!m) return;
    m.title = names(crewOf(m).slice(0, 2)) + ', to ask for ' + STUFF[L.item].word; G.emit('scarce', { what: 'asks', town: t, item: L.item, from: o });
  }
  var PRICE = { none: ['It costs nothing, and next time they are to bring a cake.', 'Nobody mentioned a price until everybody was on the way home, and then nobody turned around.', 'What it costs? Say hello now and then, said {y}.'], third: ['One basket in three stays in {b}.', 'Of three baskets one is for {b}, and {b} picks which.', '{b} gets every third basket for letting them.'],
    food: ['In return a cart of food goes from {a} to {b} every autumn.', '{b} has enough {x} and not enough bread, so {a} sends some every autumn.', 'They pay for it in autumn, with whatever the fields of {a} have given.'], goods: ['In return {a} sends {o} to {b}, a good basket of it every year.', '{b} has no {o}, and {a} has. That made it simple.', 'For the {x} there is {o}. Each of them thinks that the other one got the worse of it, and both are content.'] };
  var AGREED = ['{x1} walked from {a} to {b} and asked whether they might dig for {x} there. {y} thought about it for as long as it takes to eat a pear. {a} may dig in {b} until year {n}.', '{b} has shown {a} its {x}, and where the ladder stands. Until year {n} people from {a} may dig there.', '\u201cTake it,\u201d said {y} of {b} to {x1} of {a}. \u201cIt has only been lying there.\u201d Until year {n} {a} may come and dig for {x}.',
    '{x1} had prepared a long speech about {x}, all the way from {a}. {y} nodded at the second sentence. {a} may dig in {b} until year {n}.', 'There is a second path to {hill} of {b} now. It comes from {a}, whose people may dig for {x} there until year {n}.', '{x1} of {a} and {y} of {b} broke a piece of {x} in two, and each of them kept one half. {a} may dig there until year {n}.'];
  var REFUSED = ['{x1} asked in {b} whether {a} might dig for {x} there. {y} looked at {hill} for a while and said that it is fine the way it is.', '{b} does not want anybody from {a} in its {x}. {y} said it kindly. It is the same word when it is said kindly.', '\u201cAnd when it is gone?\u201d asked {y} of {b}. {x1} of {a} had no good answer. So nobody from {a} digs for {x} there.', '{a} asked {b} for {x} and got soup. It was good soup.',
    '{x1} came home to {a} from {b} with a no and a blister. There will be no {x} from there.', '{y} said that {hill} of {b} is not for guests. {x1} of {a} said that it is a very large one. Then they talked about the weather.'];
  var WHYNOT = { own: 'They need it themselves, they say in {b}.', earth: 'In {b} they do not like it when somebody opens the ground.', cold: 'In {b} they do not think much of {a} at the moment.', home: 'In {b} they like to know who is standing on their hill.' };
  /* The one who has it decides, as everything is decided there. What speaks for it: a friend, an open door, being hungry for something the others have. */
  function weigh(o, t, tie, item) {
    var v = G.spirit(o), h = K.headOf(o), s = 0.08 + (tie.warmth - 52) / 95 + v.open / 130 - v.own / 260 - Math.max(0, v.earth) / 170 + v.peace / 260 + (K.kind(o) - 0.5) * 0.35 + (G.sameSide && G.sameSide(o, t) ? 0.4 : 0) + (has(tie, 'help') ? 0.2 : 0) + spare(o, item) * 0.12 - lacks(o, item) * 0.8 - (law('shut', o) ? 0.2 : 0) + (law('open', o) ? 0.12 : 0) - (tie.brokeDig !== undefined && G.since(tie.brokeDig) < 15 ? 0.35 : 0);
    if (h && G.standsBehind) s += (G.standsBehind(h, { it: { open: 0.7, own: -0.3, earth: -0.4 }, want: 'store', by: K.headOf(t) }) - 0.45) * 0.6;
    return { yes: G.chance(G.clamp(0.42 + s, 0.05, 0.94)), why: lacks(o, item) > 0.2 || v.own > 14 ? 'own' : v.earth > 16 ? 'earth' : tie.warmth < 48 ? 'cold' : 'home', s: s, v: v };
  }
  function priceFor(o, t, tie, v) {
    var hungry = inTown(o, function () { return G.comfort(); }).food < 55, g = G.lackOf(o).filter(function (L) { return spare(t, L.item); })[0];
    if (tie.warmth > 84 || (G.oneCountry && G.oneCountry(o, t)) || v.own < -16 && tie.warmth > 60) return { k: 'none' }; if (g) return { k: 'goods', item: g.item, n: g.item === 'stone' ? 10 : 6 }; return { k: hungry || G.chance(0.35) ? 'food' : 'third' };
  }
  /* Envoys who have come because of it: js/49-laws.js, G.meetTowns. True if that was all they wanted. */
  G.digWord = function (trip, host, tie) {
    var w = trip.word, home = town(trip.home), who = crewOf(trip)[0], x = w && STUFF[w.item], d = tie.dig, y, v, p, years, o; if (!home || !w || !/^(dig|party|toll|night)$/.test(w.k)) return false;
    if (w.k === 'toll') { if (d && d.by === home.id) { d.paid = G.S.tick; d.behind = 0; } return true; } if (w.k === 'night' || !x) return true; if (w.k === 'party') { party(trip, host, home, tie); return true; }
    if (tie.war || tie.row || tie.closed || d) return true; y = K.headOf(host); v = weigh(host, home, tie, w.item); o = says({ a: low(home.name), b: low(host.name), x1: who ? who.name : 'Somebody', y: y ? y.name : 'somebody' }, w.item);
    if (!v.yes) {
      K.warm(tie, -5); tell('pact', fill(one('refused', REFUSED) + ' ' + WHYNOT[v.why], o), [who, y]); G.emit('scarce', { what: 'refused', tie: tie, town: home, item: w.item, from: host });
      if (G.chance(0.3 + lacks(home, w.item) * 0.35 - G.spirit(home).peace / 140)) sore(tie, pickRow(home, host, w.item, true), row(home, host, w.item)); return true;      // one can be told no and still lie awake over it
    }
    p = priceFor(host, home, tie, v.v); years = G.int(7, 12); d = grant(tie, home, w.item, 'asked', p, years); K.warm(tie, 7); o.n = yearOf(d.until); o.o = p.item ? STUFF[p.item].word : '';
    tell('pact', fill(one('agreed', AGREED) + ' ' + one('price' + p.k, PRICE[p.k]), o), [who, y], true); G.emit('pact', { tie: tie, pact: { id: 'dig', name: 'A right to dig', text: G.digWords(tie) } }); return true;
  };

  /* ---- they come with picks ---- */
  function keptFor(o, t, item) { var n = 0; o.nodes.forEach(function (q) { if (q.of === t.id && q.kept && q.kept[item]) n += q.kept[item]; }); return n; }
  function pickOf(t) { return ['iron_tools', 'copper_pick', 'stone_pick', 'digging_stick'].filter(function (k) { return G.INV[k] && G.knows(t, k); })[0] || 'stick'; }
  var CAME = ['{l} came from {a} to {b} with picks and empty baskets. The baskets were full on the way back.', 'All day one could hear {l} at {hill} of {b}. In the evening they were gray from head to foot, and very pleased.', '{l} of {a} have dug for {x} in {b}, and nobody there minded. Somebody brought them soup.', '{l} went home to {a} from {b}, bent under the {x}, and sang all the same.', '{l} from {a} know every stone on the way to {hill} of {b} by now.'];
  function party(trip, host, home, tie) {
    var d = tie.dig, item = trip.word.item, crew = crewOf(trip), most, l, q, got = 0, share, n, spot = null; if (!d || d.by !== home.id || d.shut || d.item !== item) { tell('pact', fill('{l} came to {b} from {a} with picks, and found the path closed. They stood there for a while, and went home.', { l: names(crew), a: low(home.name), b: low(host.name) }), crew); return; }
    most = Math.max(3, Math.min(crew.length * 6, Math.ceil(perYear(home, item, pop(home)) * 1.6 + 2)));
    l = host.nodes.filter(function (q) { return q.of === home.id ? q.kept && q.kept[item] >= 1 : !q.of && !q.cut && q.have[item] >= 1; }).sort(function (a, b) { return (a.of ? 0 : 1) - (b.of ? 0 : 1) || G.dist(a.x, a.y, host.camp.x, host.camp.y) - G.dist(b.x, b.y, host.camp.x, host.camp.y); });
    inTown(host, function () { for (; l.length && got < most;) { q = l.shift(); spot = spot || { x: q.x, y: q.y }; if (q.of) { n = Math.min(Math.floor(q.kept[item]), most - got); q.kept[item] -= n; got += n; } else got += G.takeFrom(q, item, most - got); } }); book.delete(host);
    if (!got) { spent(tie, host, home, item); return; } share = d.price.k === 'third' ? Math.floor(got / 3) : 0; if (share) inTown(host, function () { G.addStock(item, share); }); (trip.dug = {})[item] = got - share; d.dug += got; host.lackAt = 0;
    if (spot) crew.forEach(function (p, i) { p.act = { type: 'gather', label: 'Digging for ' + STUFF[item].word + ' in ' + STUFF[item].hill + ' of ' + low(host.name), steps: [['go', spot.x, spot.y, 1, 1, 1], ['craft', 150 + i * 20, pickOf(home)], ['pose', 'sit', 40]], i: 0, n: 0, skill: 'gather', busy: true }; });
    if (!d.came || G.rare(0.12)) { d.came = 1; tell('trade', fill(one('came', CAME), says({ l: names(crew), a: low(home.name), b: low(host.name) }, item)), crew); } G.emit('scarce', { what: 'dug', tie: tie, town: home, item: item, n: got - share, from: host });
  }
  var EMPTY = ['{l} came back to {a} from {b} with nothing. The hill there is as empty as the one at home.', 'There is no {x} left in {b} either. {l} brought the news to {a}, and it was the only thing they had to carry.', 'The people of {a} have dug the last {x} out of {hill} of {b}. Both towns stood around the hole for a moment.', 'It is over with the {x} of {b}. {a} said thank you for all of it, which nobody had expected.'];
  function spent(tie, host, home, item) { var d = tie.dig; if (!d) return; if (d.how === 'taken') giveBack(tie); tie.dig = null; host.lackAt = home.lackAt = 0; tell('pact', fill(one('empty', EMPTY), says({ l: names(K.adults(home).slice(0, 2)), a: low(home.name), b: low(host.name) }, item)), []); G.emit('scarce', { what: 'empty', tie: tie, town: home, item: item }); }

  /* ---- every morning, for every right to dig ---- */
  var RENEWED = ['{a} was to dig in {b} until this year. Both of them had forgotten the date, and when somebody remembered it they made it {n}.', '{a} may go on digging for {x} in {b}, until year {n}. The ladder stays where it is.', 'The years for the {x} were over, and {a} asked {b} again. It was a shorter walk this time, somehow. Now it is until year {n}.', 'Nobody in {b} could imagine the hill without the people from {a} anymore. They may stay until year {n}.'];
  var OVER = ['The years are over in which {a} could dig for {x} in {b}. They swept the path before they left.', '{a} has dug its last basket of {x} in {b}. It had been written down like that, and that is how it was.', '{b} has its hill to itself again. The people of {a} took down their ladder and forgot a kettle.', 'It said until this year, and it is this year. Nobody from {a} digs for {x} in {b} anymore. There was a small party, and it was a little stiff.'];
  var PAID = ['{l} brought to {b} what {a} owes for the {x}. {b} counted it, and then was ashamed of having counted.', 'The cart from {a} was in {b} on time, with everything that had been promised for the {x}, and a jar of something that had not.', '{l} came from {a} with what the {x} costs. In {b} they have built a shed for it by now.', '{a} has paid {b} for the {x}, as every year. It is the one day on which they all remember what it costs.'];
  function daily(tie) {
    var S = G.S, d = tie.dig, t, o, m, cargo; if (!d) return; t = town(d.by); o = t && other(tie, t.id); if (!t || !o) { tie.dig = null; return; } if (tie.war || d.shut) return;
    if (d.until && G.cal() >= d.until) {
      if (d.how !== 'won' && lacks(t, d.item) + lent(t, d.item) / 60 > 0.2 && spare(o, d.item) && tie.warmth > 52 && !tie.row && G.chance(0.6 + (tie.warmth - 60) / 100)) { d.until = Math.round(G.inYears(G.int(6, 10))); tell('pact', fill(one('renewed', RENEWED), says({ a: low(t.name), b: low(o.name), n: yearOf(d.until) }, d.item)), []); G.emit('scarce', { what: 'renewed', tie: tie, town: t, item: d.item }); return; }
      tie.dig = null; t.lackAt = 0; tell('pact', fill(one('over', OVER), says({ a: low(t.name), b: low(o.name) }, d.item)), []); G.emit('scarce', { what: 'over', tie: tie, town: t, item: d.item }); return;
    }
    if (tie.closed) return; m = S.trips.some(function (q) { return q.why === 'envoy' && (q.home === t.id && q.to === o.id || q.home === o.id && q.to === t.id); }); if (m) return;
    if ((d.price.k === 'food' || d.price.k === 'goods') && G.since(d.paid) > 0.75 && G.date().season === 2 && !(d.tried > S.tick)) {
      d.tried = S.tick + DAY * 3; cargo = toll(t, d.price); m = cargo && send(t, o, { k: 'toll', item: d.item });
      if (m) { d.paid = S.tick; for (var k in cargo) { t.stock[k] -= cargo[k]; if (!(t.stock[k] > 0)) delete t.stock[k]; m.cargo[k] = cargo[k]; } m.title = names(crewOf(m)) + ' with what the ' + STUFF[d.item].word + ' costs'; if (!d.told || G.rare(0.1)) { d.told = 1; tell('trade', fill(one('paid', PAID), says({ l: names(crewOf(m)), a: low(t.name), b: low(o.name) }, d.item)), crewOf(m)); } G.emit('scarce', { what: 'paid', tie: tie, town: t, item: d.item }); return; }
    }
    if ((d.price.k === 'food' || d.price.k === 'goods') && G.since(d.paid) > 2.4 + d.behind) { d.behind++; if (d.behind > 1 && !tie.row) { broken(tie, t, o, 'pay'); return; } }
    if (!tie.row && d.how !== 'gift' && G.rare(fence(o, tie, d))) { broken(tie, t, o, 'fence'); return; }
    if (G.cal() >= d.next && G.date().season !== 3 && (lacks(t, d.item) > 0.15 || lent(t, d.item)) && (t.stock[d.item] || 0) < 8) { d.next = Math.round(G.inYears(G.range(2, 3))); m = send(t, o, { k: 'party', item: d.item }); if (m) m.title = names(crewOf(m)) + ' with picks'; }
  }
  /* What was promised for it, taken from the stores: not if that would mean going hungry. */
  function toll(t, price) {
    var out = {}, k, it, food = 0, best = null, n; if (price.k === 'goods') { n = Math.min(price.n, Math.floor(t.stock[price.item] || 0)); if (n < Math.ceil(price.n / 3)) { t.lackAt = 0; return null; } out[price.item] = n; return out; }
    for (k in t.stock) { it = G.item(k); if (it && it.food) { food += it.food * t.stock[k]; if (!best || t.stock[k] * it.food > t.stock[best] * G.item(best).food) best = k; } } if (!best || food < pop(t) * 110) return null;
    out[best] = Math.min(16, Math.max(1, Math.floor(t.stock[best] * 0.35))); return out;
  }
  /* How likely it is that the owner of the hill closes it, in one leap of days. */
  function fence(o, tie, d) { var v = G.spirit(o), n = 0.0012 + lacks(o, d.item) * 0.03 + Math.max(0, 40 - tie.warmth) * 0.0012 + Math.max(0, -v.open) * 0.0001 + (o.rule && o.rule.kind === 'strong' ? 0.008 : 0); return d.how === 'won' || d.how === 'taken' ? (d.how === 'taken' ? 0 : n * 0.5) : law('promise', o) ? n * 0.4 : n; }
  function broken(tie, t, o, id) { var d = tie.dig, n = row(t, o, d.item); n.price = d.price.k === 'food' ? 'a cart of food every autumn' : d.price.k === 'goods' ? STUFF[d.price.item].word : 'a share of it'; if (id === 'fence') { if (d.how === 'taken') giveBack(tie); tie.dig = null; } else d.shut = 1; tie.brokeDig = G.S.tick; t.lackAt = 0; K.quarrel(tie, id, n, ROWS[id].deep); G.emit('scarce', { what: 'broken', tie: tie, town: t, item: d.item, how: id }); }
  /* Whose hill it is after a war. What is in it is there for them alone, and nobody it used to belong to finds anything there. */
  function takeHill(o, t, item) { var n = 0; o.nodes.forEach(function (q) { var d = G.NODE[q.k]; if (!d || !d.once || d.below || q.of || !(q.have[item] >= 1)) return; q.of = t.id; q.kept = q.kept || {}; q.kept[item] = q.have[item]; q.have[item] = 0; n += q.kept[item]; }); book.delete(o); o.lackAt = 0; return n; }
  function giveBack(tie) { var d = tie.dig, o = d && other(tie, d.by); if (!o) return; o.nodes.forEach(function (q) { var k; if (q.of !== d.by) return; for (k in q.kept || {}) q.have[k] = (q.have[k] || 0) + q.kept[k]; delete q.of; delete q.kept; }); book.delete(o); o.lackAt = 0; }

  /* ================================================================ quarrels between towns
     In each of them {a} is the one who says it first. deep is low: most of it ends with somebody being allowed to dig, and only what does not end that way comes to blows. row.n: {by: who wants it, of: who has it, item, ore: the word for it}. js/49-laws.js holds the others and does the rest. */
  var ROWS = {
    ore: { deep: 0.13, text: ['There is no {ore} in the ground of {a}. {b} has a hill full of it, and a fence around the hill.', '{a} needs {ore}, and {b} sits on it. On warm evenings one can take that literally: there is a bench up there.', '{a} has asked {b} for {ore} three times. The first time {b} said no. After that it only waved.', 'In {a} they have turned over every stone and found no {ore} under any of them. In {b} they hold doors open with it.', '{b} says that the {ore} belongs to whoever has it in the ground. {a} says that the ground did not ask {b} either.'],
      end: ['{b} took down the fence around the hill. Whoever comes from {a} with a pick may stay until the basket is full.', 'They agreed on it in the end: {a} digs, {b} watches, and at noon both of them eat.', '{a} may dig for {ore} in {b} now. It took one long evening, and nobody could say afterward what the other evenings had been for.', 'Somebody in {b} asked what they were keeping all that {ore} for. So {a} may come and get some.'] },
    stone: { deep: 0.1, text: ['There is not one good stone left around {a}. In {b} they build walls around their pigs with it.', 'The people of {a} have begun to build with mud, and they do not like it. The people of {b} have stone, and like to mention it.', '{a} would like to finish its wall. What is missing lies around in {b}, in the grass, for everybody to see.', 'Somebody from {a} picked up a rock in the country of {b}, and was asked to put it down again. It was not a large rock.', '{a} wants stone from {b}. Those are not stones, says {b}, those are our hills.'],
      end: ['{b} has looked at its hills again and decided that it can spare one side of them. {a} brings its own carts.', 'Whoever comes from {a} may take as many stones as they can carry, said {b}. Since then {a} has been sending its strongest.', '{a} may have the stones from the fields of {b}. The fields are better for it, and neither of them wanted to say so first.'] },
    hill: { deep: 0.17, text: ['There is a hill with {ore} in it between {a} and {b}. On both sides they call it ours, and both have begun to say it louder.', '{a} has put up a post on the hill with the {ore}. {b} has put up a post beside it, a little taller.', 'Nobody wanted that hill until somebody found {ore} in it. Now {a} remembers its grandmothers picking berries there, and so does {b}.', '{b} has drawn a map with the {ore} on its own side of the line. {a} has a map as well.', 'Half of {a} was up on the hill with the {ore} on the same morning as half of {b}. Nobody said good morning.'],
      end: ['They walked around the hill together, {a} one way and {b} the other, and where they met they put a stone. Each of them digs on its own side of it.', '{a} digs in the morning now and {b} in the afternoon. At noon there are two kinds of soup.', 'The hill with the {ore} belongs to both of them now, to {a} and to {b}. It took a whole day to find a name for it, and in the end they called it the hill.'] },
    fence: { deep: 0.18, text: ['The people of {a} had been digging for {ore} in {b}. Now there is a fence around the hill, and a sign, and the sign is not polite.', '{b} has closed its hill. {a} had got used to the {ore}, as one gets used to a chair, and now the chair is gone.', 'There is a gate on the path to the {ore} of {b}. The people of {a} have counted the bars.', '{b} needs its {ore} itself these days, it says. {a} says that one does not take back what one has promised.'],
      end: ['Somebody in {b} took the gate off its hinges. It makes a good table, and people from {a} sit at it.', 'The fence around the hill of {b} has a door in it now, and {a} has a key.', '{b} has opened its hill to {a} again. It was easier than explaining the fence.'] },
    night: { deep: 0.1, text: ['Somebody from {a} has been digging in the hill of {b} at night. In the morning there were footprints, and less {ore}.', 'In {b} they heard hammering in the hill after dark, and went up with a light. They found a warm pick, and it had been made in {a}.', '{b} has counted its {ore} and is four baskets short. {a} says that it slept very well that night, which nobody had asked.', 'Two people from {a} had stayed in {b} as guests. They left before breakfast, and their bundles were very heavy.'],
      end: ['{a} brought back what had been dug at night, and helped to carry it up the hill. {b} did not count it until they were gone.', 'Somebody from {a} said that it had been them, and that it had been cold and not worth it. {b} had expected a longer speech.', '{b} lets {a} dig by day now. It is less work than sitting up.'] },
    price: { deep: 0.04, text: ['{b} asks three baskets of grain for one of {ore}. Last year it was one for one. In {a} they have a word for that, and it is not price.', 'Whoever wants {ore} has to ask {b}, and {b} knows it. The people of {a} say that the scales over there lean a little.', '{a} brought back the {ore} it had bought in {b}. Half of it was only rock, says {a}. Then {a} should have looked, says {b}.', '{b} asks more for its {ore} again. It is a long way from {a}, and somebody walked all of it to hear that.'],
      end: ['{b} sells its {ore} to {a} for what it asks of its own cousins. They are expensive cousins, but it is a beginning.', 'They have hung up a scale halfway between {a} and {b}, where everybody can see it. Since then everybody believes it.', '{a} pays less for {ore} now, and {b} sells more of it. Both of them think that they have won.'] },
    pay: { deep: 0.12, text: ['{a} digs in the hill of {b}, and had promised {price} for it. Nobody in {b} has seen any of that for two years.', '{b} is still waiting for {price}. In {a} they say that it is on its way. It has been on its way since last year.', 'It had all been agreed: {ore} for {a}, and {price} for {b}. The {ore} is in {a}. That is as far as they got.', '{b} has taken away the ladder. When {a} has sent what it promised, {price}, then {a} may have the ladder.'],
      end: ['{a} sent everything it owed, and the cart to go with it. {b} kept the cart.', '{a} has paid, in two halves and with one excuse. {b} took the halves and gave back the excuse.', '{b} let {a} off half of it. The harvest had been bad, and {b} remembers bad harvests.'] },
    dust: { deep: 0.02, text: ['{b} digs, and the stream that comes down to {a} is the color of old tea.', 'There was a hill with trees on it in the country of {b}. The people of {a} liked to look at it. Now they look at a hole.', 'One does not cut the ground open and take out what is in it, they say in {a}. In {b} they asked what the spoons in {a} are made of.', 'The dust from the hill of {b} lies on the beans of {a}. {b} has offered to come and wipe the beans.'],
      end: ['{b} has dug a pond for the brown water, and {a} has its stream back. There are frogs in the pond already.', '{b} plants a tree for every tenth basket now. In spring {a} comes over to count them.', '{b} digs on the far side of the hill now, where {a} cannot see it. {a} knows, and is trying not to.'] },
    back: { deep: 0.32, text: ['The hill with the {ore} used to belong to {a}. {b} took it in the war, and in {a} there is no day on which nobody looks at it.', 'In {a} there is a song about the hill that {b} took. Those who learned it as children are grown now.', '{a} wants its hill back. {b} says that it has got used to it.', 'Somebody in {a} still has the old map, with the {ore} on the right side of the line. It is brought out at every supper, and it is about {b}.'],
      end: ['{b} has given the hill back to {a}. There is less {ore} in it than there was, and there are more paths.', 'The hill belongs to {a} again. {b} asked whether it might keep the bench up there, and it may.', '{b} went home from the hill one morning and left the gate open. {a} understood.'] }
  };
  G.MATTER = ROWS;
  /* The table is shared, and every sentence is one of several: whoever asks for the text gets one of them. */
  Object.keys(ROWS).forEach(function (id) {
    var r = ROWS[id], q = { deep: r.deep, when: function () { return false; } }; Object.defineProperty(q, 'text', { enumerable: true, get: function () { return one('row' + id, r.text); } }); Object.defineProperty(q, 'end', { enumerable: true, get: function () { return one('end' + id, r.end); } }); if (K.rows) K.rows[id] = q;
  });
  function row(t, o, item) { return { a: low(t.name), b: low(o.name), ore: STUFF[item].word, item: item, by: t.id, of: o.id }; }
  /* Which of them it is between these two: t would like to have it, o has it. */
  function pickRow(t, o, item, asked) {
    var tie = G.tie(t, o), l = [], v = G.spirit(o), near = away(t, o) < 1600; function add(id, n) { if (id !== tie.lastRow && n > 0) l.push([n, id]); }      // two towns with an ocean between them do not share a hill
    add(item === 'stone' ? 'stone' : 'ore', asked ? 5 : 3.4); add('hill', !near ? 0 : asked ? 1 : 2.4); if (!asked) { add('price', tie.trades > 1 && item !== 'stone' ? 2.2 : 0); add('fence', tie.trades > 2 && v.open < 6 ? 0.8 : 0); }
    if (!l.length) return item === 'stone' ? 'stone' : 'ore'; var r = G.rnd() * l.reduce(function (n, q) { return n + q[0]; }, 0), i = 0; for (; i < l.length - 1 && (r -= l[i][0]) > 0; ) i++; return l[i][1];
  }
  function sore(tie, id, n) { tie.sore = { id: id, n: n, until: Math.round(G.inYears(4)) }; }
  /* Something is about to come between two towns: is it this? js/49-laws.js asks before it thinks of a goat. {id, n} or null. */
  G.scarceRow = function (tie) {
    var a = town(tie.a), b = town(tie.b), best = null, top = 0, s = tie.sore, d = tie.dig, q, m; if (!a || !b) return null; if (s) { tie.sore = null; if (s.until > G.cal() && !d) return { id: s.id, n: s.n }; }
    if (d && d.how === 'taken' && G.since(d.since) > 3 && G.chance(0.6)) { q = town(d.by); return { id: 'back', n: Object.assign(row(other(tie, d.by), q, d.item), { was: 1 }) }; }
    if ((tie.nodig || 0) > G.cal()) return null;
    [[a, b], [b, a]].forEach(function (p) { G.lackOf(p[0]).forEach(function (L) { var n = L.n > 0.3 && !(d && d.item === L.item) ? L.n * (0.45 + spare(p[1], L.item) * 0.7) * (spare(p[1], L.item) ? 1 : 0) : 0; if (n && n * (m = 0.6 + G.rnd() * 0.4) > top) { top = n * m; best = [p[0], p[1], L.item]; } }); });
    if (best && G.chance(PULL * (0.35 + top))) return { id: pickRow(best[0], best[1], best[2]), n: row(best[0], best[1], best[2]) };
    [[a, b], [b, a]].some(function (p) { var it; if (G.spirit(p[0]).earth < 12 || !digs(p[1]) || away(a, b) > 900 || !G.chance(0.16)) return false; it = G._.richOf(p[1])[0]; best = [p[0], p[1], it ? it.item : 'stone']; top = -1; return true; });
    return top === -1 ? { id: 'dust', n: Object.assign(row(best[0], best[1], best[2]), { by: 0, of: 0 }) } : null;
  };
  var PULL = 0.36;                                                           // how often it is this and not a goat, where somebody lacks what the other one has
  /* It was talked over. What they agreed on holds. */
  G.on('peace', function (e) {
    var tie = e && e.tie, r = tie && ROWS[e.was] && tie.asks4, t, o, d; if (!r) return; tie.asks4 = null; t = town(r.by); o = town(r.of); d = tie.dig;
    if (e.was === 'back') { if (d && d.how === 'taken') { giveBack(tie); tie.dig = null; } return; } if (d && d.shut) { delete d.shut; d.behind = 0; d.paid = G.S.tick; return; } if (!t || !o || d || e.was === 'dust' || e.was === 'price') { tie.nodig = Math.round(G.inYears(3)); return; }
    if (e.was === 'night' && !G.chance(0.4)) return; if (sum(left(o)[r.item]) < 8) return; grant(tie, t, r.item, 'settled', { k: G.chance(0.5) ? 'third' : 'none' }, G.int(5, 9));
  });
  G.on('row', function (e) { var r = e && e.tie && e.tie.row; if (r && ROWS[r.id] && r.n) e.tie.asks4 = { by: r.n.by, of: r.n.of, item: r.n.item }; });

  /* ---- at night, without asking ---- */
  function night(t) {
    var S = G.S, L = (t.lack || NONE)[0], o, v, m; if (!L || L.n < 0.55 || S.noWar && !G.chance(0.5) || G.cal() < (S.nightly || 0) || pop(t) < 9) return; v = G.spirit(t); if (!G.rare(0.004 + Math.max(0, -v.peace) * 0.0002 + Math.max(0, v.free) * 0.0001 + (t.rule && t.rule.kind === 'strong' ? 0.004 : 0))) return;
    o = haver(t, L.item, 18, function (q) { return q.row || q.dig; }); if (!o) return; S.nightly = Math.round(G.inYears(9)); m = send(t, o, { k: 'night', item: L.item }); if (m) m.title = names(crewOf(m)) + ', only passing through';
  }
  var QUIETLY = ['Came home from {b} with sore hands and a heavy bundle, and has not said a word about either.', 'Has a very good piece of {x} from {b}, and says that it was lying on the road.', 'Dreams of a lantern on a hill, and wakes up before anybody asks whose it is.', 'Was in {b}, and says that the nights are quiet there. That is all one hears about it.'];
  function nights() {
    G.S.trips.forEach(function (t) {
      var w = t.word, o, h, tie, item, n = 0, q, l, crew; if (!w || w.k !== 'night' || w.done || t.st !== 'stay' && t.st !== 'pack') return; w.done = 1; o = town(t.to); h = town(t.home); crew = crewOf(t); if (!o || !h || !crew.length) return; tie = G.tie(o, h); item = w.item;
      l = o.nodes.filter(function (q) { return !q.of && !q.cut && q.have[item] >= 1; }); inTown(o, function () { while (l.length && n < 8) { q = l.shift(); n += G.takeFrom(q, item, 8 - n); } }); book.delete(o); if (!n) return; (t.dug = {})[item] = n; G.emit('scarce', { what: 'night', town: h, from: o, item: item });
      if (tie.row || tie.war || !G.chance(law('watch', o) ? 0.95 : 0.62)) { crew.forEach(function (p) { G.noteFeeling(p, 'night', item, fill(one('quietly', QUIETLY), says({ b: low(o.name) }, item))); if (p.guilt !== undefined) p.guilt = Math.min(100, p.guilt + 12); }); return; }
      K.quarrel(tie, 'night', row(h, o, item), ROWS.night.deep);
    });
  }

  /* ================================================================ wars about it, and what peace writes down */
  G.on('war', function (e) {
    var tie = e && e.tie, r = tie && tie.row; if (!e || e.what !== 'begins' || !tie.war || !r || !ROWS[r.id] || !r.n || !r.n.by) return; tie.war.goal = { item: r.n.item, by: r.n.by, of: r.n.of, back: r.id === 'back' ? 1 : undefined }; G.emit('scarce', { what: 'war', tie: tie, item: r.n.item });
  });
  /* Whoever does not have it is the one who goes: js/49-war.js. */
  G.whoMarches = function (tie, t) { var r = tie.row, o = r && ROWS[r.id] && r.n && r.n.by && town(r.id === 'night' || r.id === 'pay' ? r.n.of : r.n.by); return o && G.chance(0.8) ? o : t; };
  var PEACE = {
    taken: ['{hill} with the {x} belongs to {a} now, and that is written down as well.', '{a} has moved the posts. {hill} with the {x} stands on its side of them now.', 'In {b} they may still look at the {x}. It belongs to {a} from now on.', 'From now on the {x} of {b} is the {x} of {a}. Nobody in {b} read that part out loud.'],
    won: ['For ten years {a} may dig for {x} in {b}, and pays nothing for it.', 'It says in the peace that people from {a} may dig in {b} for ten years. It is the longest sentence in it, and the only one about {x}.', '{b} leaves the gate to its {x} open for ten years. That was the price of quiet.', 'Until year {n} the {x} of {b} is there for {a} as well.'],
    shared: ['They share the {x} now: {a} may dig in {b}, and leaves one basket in three.', 'About the {x} it says: {a} digs, {b} gets every third basket, and nobody counts at night.', '{a} may dig for {x} in {b} from now on, and pays with every third basket. It is what somebody had suggested before it all began.', 'In the end they did what they could have done in the first place: {a} digs in {b}, and one basket in three stays there.'],
    held: ['The {x} stays with {b}. {a} has promised not to come near it with a pick for ten years.', '{b} keeps its {x}, all of it. {a} will have to look elsewhere.', 'Nobody from {a} digs in {b}, by day or by night. That is what it says, in those words.', 'Everything stays as it was with the {x}: {b} has it, and {a} does not.'],
    nothing: ['There is hardly any {x} left in the hill they fought over. Neither of them had looked.', 'Nobody has written down whose the {x} is. There is almost none of it left.', 'Whoever goes up to the {x} of {b} now finds a hole, and room for both of them.'],
    back: ['{a} has its hill back, and what is left of the {x}.', 'The hill with the {x} belongs to {a} again.', 'The posts are back where they were before, and the {x} is on the side of {a}.'], kept: ['The hill with the {x} stays with {b}.', '{b} keeps the hill, and {a} keeps the old map.', 'About the hill with the {x} nothing has changed, and both have signed it.']
  };
  var settledGoal = null;
  G.on('war', function (e) { var l = G.S.wars; if (!e || e.what !== 'peace') return; if (e.tie) e.tie.asks4 = null; if (settledGoal && l.length) l[l.length - 1].goal = settledGoal; settledGoal = null; });      // what it was about stays with it in S.wars
  /* js/49-war.js asks this while the peace is being written, and adds the answer to it. */
  G.peaceDigs = function (tie, how, won) {
    var w = tie.war, g = w && w.goal, t = g && town(g.by), o = g && town(g.of), n = { a: 0, b: 0 }, ahead, k, d; settledGoal = g || null; if (!g || !t || !o || !STUFF[g.item]) return ''; if (how === 'hush' || how === 'quiet' && !G.chance(0.5)) return '';
    w.fights.forEach(function (f) { if (f.won === t.id) n.a++; else if (f.won === o.id) n.b++; }); ahead = won ? (won === t ? 9 : -9) : n.a - n.b;
    if (g.back) { k = ahead > 0 || how === 'friend' && G.chance(0.5) ? 'back' : 'kept'; if (k === 'back' && tie.dig && tie.dig.how === 'taken') { giveBack(tie); tie.dig = null; } else tie.nodig = Math.round(G.inYears(12)); }
    else {
      k = ahead > 5 ? 'taken' : ahead > 0 ? 'won' : ahead < 0 ? 'held' : 'shared'; if (sum(left(o)[g.item]) < 5) k = 'nothing';
      if (k === 'held' || k === 'nothing') { if (tie.dig) { if (tie.dig.how === 'taken') giveBack(tie); tie.dig = null; } tie.nodig = Math.round(G.inYears(10)); }
      else { d = grant(tie, t, g.item, k, { k: k === 'shared' ? 'third' : 'none' }, k === 'taken' ? 0 : k === 'won' ? 10 : 8); if (k === 'taken') takeHill(o, t, g.item); tie.nodig = Math.round(G.inYears(6)); }
    }
    g.got = k; G.emit('scarce', { what: 'peace:' + k, tie: tie, town: t, item: g.item }); return fill(one('peace' + k, PEACE[k]), says({ a: low(t.name), b: low(o.name), n: d && d.until ? yearOf(d.until) : '' }, g.item));
  };

  /* ================================================================ two people, and two groups, in one town */
  function dugHere(t) { var l = (t.lack || NONE).filter(function (q) { return q.k !== 'never' && q.n > 0.25; }), i = l.length ? l[Math.floor(G.rnd() * l.length)].item : null; return i || (digs(t) && G.chance(0.35) ? (G._.richOf(t)[0] || {}).item : null) || null; }
  function sharp(t) { return law('hill', t) ? 0.4 : law('claim', t) ? 1.5 : 1; }
  function about(t, p) { var i = G.chance(p * sharp(t)) ? dugHere(t) : null; return i ? { x: STUFF[i].word } : null; }
  var FALL = {
    vein: { why: 'work', w: 1.8, about: 'who saw the {x} first', how: ['{a} found the {x}, and told {b} about it. The next morning {b} was there before breakfast.', '{a} and {b} both say that they saw the {x} first. It had been there the whole time.', '{a} had knocked on that rock for weeks. {b} walked past, knocked once, and there was the {x}.', '{b} says that a vein belongs to the one who digs. {a} says that it belongs to the one who was silly enough to mention it.'], fit: function (a, b, t) { var o = about(t, 0.75); return o && o.x !== 'stone' ? o : null; } },
    share: { why: 'work', w: 1.8, about: 'the second basket', how: ['It had been one basket of {x} each. {b} has a larger basket, says {a}.', '{b} went to get {x} twice that day. {a} counts such things.', '{a} left some {x} for the others. {b} was the others.', '{b} said that there was hardly any {x} left, and closed the door a little too quickly, thinks {a}.'], fit: function (a, b, t) { return about(t, 0.8); } },
    heap: { why: 'work', w: 1.4, about: 'a heap behind a house', how: ['There is a heap of {x} behind the house of {b}. {a} says that half of it belongs to everybody, and the other half to {a}.', '{b} says that it is only a small heap of {x}. {a} has walked around it, and it took a while.', '{a} asked {b} what the {x} behind the house was for. For later, said {b}. It is later now, said {a}.'], fit: function (a, b, t) { return about(t, law('own', t) ? 0.4 : 0.7); } },
    lastrock: { why: 'work', w: 1.4, about: 'one good stone', how: ['There was one good flat stone left, and {a} had been saving it. {b} made a step out of it.', '{a} had sat on that stone every evening. Now it is in the wall of {b}, near the bottom.', '{b} used up the last good stone to hold down a cloth. {a} had plans for it.', '{a} and {b} carried the last large stone home together, and then found out that they were going to two different houses.'], fit: function (a, b, t) { return lacks(t, 'stone') > 0.25 || t.dry && t.dry.stone !== undefined ? { x: 'stone' } : null; } },
    hole: { why: 'words', w: 0.8, about: 'a hole in the ground', how: ['{b} dug for {x} and left the hole open. {a} found it after dark, with one leg.', '{b} digs behind the house of {a}. One day the house of {a} will be in the hole, says {a}.', '{a} had planted beans there. {b} thought that there might be {x} under them.'], fit: function (a, b, t) { return about(t, 0.5); } }
  };
  /* Does the hill belong to everybody or to those who dig, and may one cut it open at all? key: whom it divides. */
  var SIDES = {
    own: ['Who does the {x} in {town} belong to? To the one who digs it out, one hears with {a}. To the ground it came from and everybody who walks on it, one hears with {b}.', '{a} and {b} have stood around the same heap of {x} in {town}, and some of them saw a day of work, and the others saw a town with empty hands.', 'Somebody in {town} has put a lock on the {x}. {a} and {b} do not agree on whether that is a beginning or an end.', 'There is not enough {x} in {town}, and it does not lie in every yard. {a} and {b} have both noticed, and they have drawn different conclusions.'],
    earth: ['There is a hole in the hill near {town} where there used to be flowers. {a} and {b} have both looked into it. Some of them saw the {x}.', 'One should not take out of the ground what one cannot put back, one hears in {town} on one side of the fire. On the other side they are waiting for their {x}. It is {a} against {b}.', '{a} and {b} have begun to argue about the hill near {town}. It is a small hill, with {x} in it, and each day it is a little smaller.', 'Somebody planted a tree on the path to the {x} in {town}, right in the middle. {a} and {b} walk around it on different sides.'],
    free: ['Whether one has to ask before one digs for {x}, and whom: {a} and {b} have talked about that in {town} for so long that nobody has dug anything.', 'There is a list in {town} now of who may dig for {x} and when. {a} and {b} do not agree on who may write lists.', 'In {town} somebody dug for {x} without asking. {a} and {b} cannot agree on whether that is a crime or a hobby.', '{a} would like to know who decides about the {x} in {town}. {b} would like to know why anybody should.']
  };
  if (G.FALLOUT) { Object.assign(G.FALLOUT.over, FALL); Object.keys(SIDES).forEach(function (k) { G.FALLOUT.begins['vein' + k] = SIDES[k]; }); Object.assign(G.FALLOUT.called, { veinown: ['War of the Two Shovels', 'Heap War', 'War of the Locked Shed'], veinearth: ['War of the Open Hill', 'War of the Tree on the Path', 'Hole War'], veinfree: ['War of the List', 'Pick War', 'War of the Unasked Question'] }); }
  function groups(t) {
    var L = (t.lack || NONE).filter(function (q) { return q.k !== 'never'; })[0], item, l, i, j, f, n; if (!G.stir || pop(t) < 12 || !(L && L.n > 0.35) && !digs(t)) return; l = G.sidesIn(t); if (l.length < 2) return; item = L ? L.item : (G._.richOf(t)[0] || { item: 'stone' }).item; n = (L ? 0.7 + L.n * 1.6 : 0.6) * Math.pow(G.share(), 0.8) * sharp(t);
    for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) if (SIDES[l[i].key] && G.opposedSides(l[i].id, l[j].id)) { f = G.stir(t, l[i], l[j], n, { about: 'vein' + l[i].key, x: STUFF[item].word }); if (f && /^vein/.test(f.about) && !f.n.hill) { f.n.hill = 1; f.n.x = STUFF[item].word; f.name = 'the quarrel about the ' + STUFF[item].word; } }
  }

  /* ================================================================ those who have it, and those who do not: js/49-realms.js */
  var PLEDGE = ['{list} have no {x}, and {foe} has a hill of it. They have promised each other to ask for it together from now on, and louder. They call it {b}.', 'One empty basket is a pity, said {x1}. Several empty baskets are a conversation. {list} are {b} now, and {foe} has heard of it.', '{list} have compared what is missing in their stores, and it was the same thing everywhere. Since then there is {b}. It looks toward {foe}, and it is about {x}.', 'If {foe} sells its {x} to all of them or to none of them, it cannot play one against the other. That is the whole idea of {b}, and {list} are proud of it.'],
    HOLD = ['{list} have {x}, and hardly anybody else has. They have agreed on what it costs, and call that {b}. The others have other names for it.', '{list} sat down together and decided how much {x} there will be, and for whom. It is called {b}, and it met in a room with a good lock.', 'The {x} belongs to {list}, and since today to {b}, which is the same people around a larger table. They have promised to look after each other, and after the price.', 'Somebody had asked {list} for {x} on the same day, and each of them had named a different price. That will not happen again. They are {b} now.'];
  function blocs() {
    var S = G.S, R = G.PLEDGING, all, l, foe, i, item, b; if (!R || S.towns.length < 3 || G.cal() < (S.blocNext || 0) || !G.rare(0.022)) return; all = R.sides(); if (all.length < 3) return; item = null;
    ITEMS.forEach(function (k) { var w = all.filter(function (t) { return lacks(t, k) > 0.4; }), h = all.filter(function (t) { return spare(t, k); }); if (!item && w.length && h.length && w.length + h.length > 2) item = [k, w, h]; }); if (!item) return;
    function pairOf(l) { var i, j; for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) if (R.good(l[i], l[j], 48) && !R.bound(l[i], l[j])) return [l[i], l[j]].concat(l.filter(function (t) { return t !== l[i] && t !== l[j] && R.good(t, l[i], 48) && R.good(t, l[j], 48); }).slice(0, 2)); return null; }
    l = pairOf(item[1]); foe = item[2].slice().sort(function (a, b) { return spare(b, item[0]) - spare(a, item[0]); })[0]; if (l && l.length === all.length) l = null; if (!l) { l = pairOf(item[2]); foe = null; } if (!l || foe && l.indexOf(foe) >= 0) return;
    R.words.stuff = (foe ? PLEDGE : HOLD).map(function (s) { return s.replace(/\{x\}/g, STUFF[item[0]].word).replace(/\{x1\}/g, '{x}'); });
    b = R.pledge(l, { k: 'stuff', id: null, item: item[0], names: foe ? ['the Empty Baskets', 'the Seven Shovels', 'the Long Queue'] : ['the Full Cellars', 'the Good Lock', 'the Round Table of the ' + G.cap(STUFF[item[0]].word)] }, foe); if (b) { b.why.words = foe ? 'because they all lack ' + STUFF[item[0]].word + ', and ' + low(foe.name) + ' has it' : 'because they have ' + STUFF[item[0]].word + ', and others do not'; G.emit('scarce', { what: 'bloc', item: item[0], bloc: b }); }
  }
  /* The reason is gone, and so is what it was good for. */
  function thaw() { var R = G.PLEDGING; if (!R) return; (G.S.blocs || NONE).forEach(function (b) { if (b.ended !== undefined || !b.why || b.why.k !== 'stuff' || G.since(b.since) < 3) return; var w = b.who.map(town).filter(Boolean), k = b.why.item, on = b.against ? w.filter(function (t) { return lacks(t, k) > 0.2; }).length > 1 : w.filter(function (t) { return spare(t, k); }).length > 1; if (!on && G.rare(0.05)) R.dissolve(b, b.against ? 'over' : 'faded'); }); }
  /* What draws two towns under one roof: the one has what the other needs. */
  G.stuffPull = function (t, o) { var n = 0; G.lackOf(t).slice(0, 3).forEach(function (L) { if (spare(o, L.item)) n = Math.max(n, L.n); }); G.lackOf(o).slice(0, 3).forEach(function (L) { if (spare(t, L.item)) n = Math.max(n, L.n * 0.7); }); return n * 0.07; };

  /* ================================================================ once a day, at dawn */
  G.on('day', G._.inPieces(function* () {                                       // in pieces: js/05-faults.js
    var S = G.S, k, now, i, l; if (!S || !S.ties) return; now = G.cal();
    for (l = S.towns, i = 0; i < l.length; i++) if (!(now < (l[i].lackAt || 0))) { l[i].lackAt = Math.round(now + DAY * 14); look(l[i]); yield; }
    for (i = 0; i < l.length; i++) { thinks(l[i]); yield; }
    if (S.towns.length > 1) { nights(); for (k in S.ties) daily(S.ties[k]); blocs(); thaw(); } yield; survey();
    function thinks(t) { if (!t.lack || pop(t) < 4) return; notice(t); if (t.rule) { groups(t); step(t); } if (S.towns.length > 1) night(t); }
  }));
  /* A war between two countries ends every agreement they had about it, and a town that is not there anymore digs nowhere. */
  G.on('row', function (e) { var q = e && e.tie, d = q && q.dig; if (d && q.closed && d.how !== 'taken') d.next = Math.max(d.next || 0, Math.round(G.inYears(0.3))); });

  /* ================================================================ words for the panels and for talk */
  /* What two towns have agreed on about digging, in one sentence, or ''. */
  G.digWords = function (tie) {
    var d = tie && tie.dig, t = d && town(d.by), o = t && other(tie, t.id), p; if (!d || !t || !o || !STUFF[d.item]) return ''; p = d.price.k;
    if (d.how === 'taken') return fill('{hill} with the {x} in {b} belongs to {a} since the war.', says({ a: low(t.name), b: low(o.name) }, d.item)).replace(/^./, function (c) { return c.toUpperCase(); });
    return G.cap(fill('{a} may dig for {x} in {b}', says({ a: low(t.name), b: low(o.name) }, d.item))) + (d.until ? ' until year ' + yearOf(d.until) : '') + (p === 'third' ? ', for one basket in three' : p === 'food' ? ', for a cart of food every autumn' : p === 'goods' ? ', for ' + STUFF[d.price.item].word : '') + (d.shut ? '. At the moment the path is closed.' : '.');
  };
  /* What a quarrel or a war is about, in one sentence, or ''. */
  G.aboutStuff = function (tie) {
    var r = tie && (tie.war && tie.war.goal || tie.row && ROWS[tie.row.id] && tie.row.n), o, x; if (!r || !STUFF[r.item]) return ''; o = town(r.of); x = STUFF[r.item].word; if (!o) return 'It is about ' + x + ', and about what digging does to the ground.';
    return r.back || tie.row && tie.row.id === 'back' ? 'It is about a hill with ' + x + ' in it, and about who it used to belong to.' : 'It is about the ' + x + ' of ' + low(o.name) + '.';
  };
  /* For the card of a town: {rich: [{item, word, n}], lack: [{item, word, n, words, since}]}. */
  G.stuffOf = function (t) { return { rich: G._.richOf(t).slice(0, 4).map(function (q) { return { item: q.item, word: STUFF[q.item].word, n: q.n }; }), lack: G.lackOf(t).filter(function (q) { return STUFF[q.item]; }).slice(0, 5).map(function (q) { return { item: q.item, word: STUFF[q.item].word, n: q.n, words: q.words, since: q.since }; }) }; };
  /* Something for js/45-talk.js: {w, topic, slots, after} or null. */
  G.scarceTalk = function (p, q) {
    var t = G.townOf(p), L = t && t.lack && t.lack[0], k, tie, d, l = []; if (!t || !G.chance(0.22)) return null; for (k in G.S.ties || {}) { tie = G.S.ties[k]; d = tie.dig; if (d && (tie.a === t.id || tie.b === t.id) && other(tie, t.id)) l.push(tie); }
    if (l.length && G.chance(0.4)) { tie = G.pick(l); return { w: 6, topic: tie.dig.by === t.id ? 'digthere' : 'dighere', slots: { x: STUFF[tie.dig.item].word, town: low(other(tie, t.id).name) } }; }
    if (L && L.n > 0.35) return { w: 4 + L.n * 5, topic: 'short', slots: { x: STUFF[L.item].word }, after: function () { G.bother(q, 'gather', 3); } }; return null;
  };
  G._scarce = { look: look, step: step, ask: ask, save: save, seek: seek, trade: trade, old: old, daily: daily, grant: grant, broken: broken, party: party, night: night, nights: nights, blocs: blocs, thaw: thaw, survey: survey, groups: groups, notice: notice, takeHill: takeHill, giveBack: giveBack, spare: spare, left: left, open: open, pickRow: pickRow, row: row, rows: ROWS, fall: FALL, texts: { WORDS: WORDS, LAST: LAST, COUNTED: COUNTED, WALKED: WALKED, OLD: OLD, SEEK: SEEK, FOUND: FOUND, BUYS: BUYS, KNOWN: KNOWN, PRICE: PRICE, AGREED: AGREED, REFUSED: REFUSED, WHYNOT: WHYNOT, CAME: CAME, EMPTY: EMPTY, RENEWED: RENEWED, OVER: OVER, PAID: PAID, QUIETLY: QUIETLY, PEACE: PEACE, SIDES: SIDES, PLEDGE: PLEDGE, HOLD: HOLD } };
})();
