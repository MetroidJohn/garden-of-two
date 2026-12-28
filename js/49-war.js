/* Garden of Two — war. Nobody plans one. A quarrel goes on for too long, nobody walks over to talk anymore, and one evening somebody says the word
   out loud. Whether it comes to that depends on who decides in that town, on how kind they are, and on who has a sister on the other side.
   Then some people take their spears and walk there, and others stand in front of their doors. It costs both sides people, stores and sleep, and
   both grow tired of it, until somebody ties a white cloth to a stick. What it leaves behind: stones with names on them, walls, swords, a law, a song.

   tie.war: {id, name, by: the town that began it, since, next: tick of the next march, turn: town id, fights: [{tick, at, won, dead, field, battle: what it is called and its id, if they were met on the way: js/49-meeting.js}],
     tired, lost, hurt: {town id: n}, sent}
   S.wars: the wars that are over: {id, name, a, b, by, since, until, fights, lost: {town id: n}, won: town id | null}      S.warEnd: tick of the last peace      S.noWar: switched off
   town.under: {to: town id, since, paid, sour: 0..100}      a beaten town that another one decides for, for a while
   A war band is a trip with why 'war' (js/48-voyage.js). Where it arrives: trip.fight = {since, until, a: [ids], d: [ids], hp: {id: strength}, arms: {id: {w, s, h}}, dead, walls, tower, guns, over, won} */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, K = G.politics;
  /* Rests and waits are counted in days of the calendar, so that a war lasts about as long whether every day is lived or one stands for many. But everybody needs a moment. */
  function many() { return G.tripDays ? G.tripDays() : 1; }
  function pause(days, least) { return G.S.tick + Math.round(DAY * Math.max(least, days / many())); }
  function known(id) { return !!G.S.known[id]; }
  function person(id) { return G.byId(G.S.people, id); }
  function low(name) { return String(name).replace(/^The /, 'the '); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function has(id) { return G.S.stock[id] || 0; }
  function folkOf(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest; }); }
  function sizeOf(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest || p.at && G.trip(p.at) && G.trip(p.at).home === t.id; }).length; }
  function grown(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.guest && G.age(p) >= 16; }); }
  function crewOf(t) { return t.crew.map(person).filter(Boolean); }
  function namesOf(list) { return list.length > 4 ? G.list(list.slice(0, 3).map(nameOf)) + ' and ' + K.count(list.length - 3) + ' more' : G.list(list.map(nameOf)); }
  function nameOf(p) { return p.name; }
  /* How long something took, in the words people use for it. */
  function span(from, to) {
    var d = Math.round((G.cal(to) - G.cal(from)) / DAY), y = Math.round(d / C.YEAR), m = Math.round(d / 30.4), w = Math.round(d / 7);
    return d < 2 ? 'a day' : d < 12 ? K.count(d) + ' days' : d < 60 ? K.count(w) + ' weeks' : d < 330 ? K.count(m) + ' months' : y === 1 ? 'a year' : K.count(y) + ' years';
  }
  function lives(n) { return n === 1 ? 'one life' : K.count(n) + ' lives'; }
  function both(w) { return Object.keys(w.lost).reduce(function (n, k) { return n + w.lost[k]; }, 0); }
  function hasBaby(p) { return p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 3; }); }
  function other(tie, t) { return G.town(tie.a === t.id ? tie.b : tie.a); }
  function wars() { var S = G.S, out = [], k; for (k in S.ties) if (S.ties[k].war) out.push(S.ties[k]); return out; }
  G.atWar = function (a, b) { var q = a && b && a !== b && (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)]; return !!(q && q.war); };          // these two, with each other
  G.warOf = function (t) { return wars().filter(function (tie) { return tie.a === t.id || tie.b === t.id; })[0] || null; };
  G.warsNow = wars;
  K.war = { peace: peace, band: band, equip: equip, tire: tire, volunteers: volunteers, size: sizeOf, armsWord: armsWord, plural: plural, span: span };       // for js/49-realms.js

  /* ================================================================ what it will be called */
  var NAME = {
    goat: 'Goat War', wood: 'Valley War', fish: 'War of the Nets', grain: 'Chaff War', first: 'War of Who Was First', song: 'Song War', road: 'Road War', smoke: 'Smoke War', light: 'Lamp War',
    ore: '{metal} War', hunger: 'Hunger War', faith: 'War of the Two Skies', debt: 'War of the Old Debt', ways: 'War of the Two Ways', cause: 'War of {x}\u2019s Dream', rule: 'War of the Two Chairs', left: 'War of the Long Memory', plight: 'War for the Faithful', call: 'War of the Open Letter', idol: 'War for the Stolen Figure', free: '{a} Rising'
  };
  var AFTER = {
    goat: 'Nobody ever found the goat.', wood: 'The valley has grown back thicker than before.', fish: 'The fish never knew.', grain: 'The grain had been eaten long ago.', first: 'Nobody had ever asked {name}, who thought of it.',
    song: 'The song is still sung, but only the second verse.', road: 'So many feet had gone back and forth that the road was a good one again.', smoke: 'The wind has turned since, as winds do.', light: 'The stars were there the whole time.',
    ore: 'The hill is a little smaller than it was.', hunger: 'Both towns are hungrier than before it began.', faith: 'The sky has not said anything about it.', debt: 'Nobody can say anymore who owed what.', ways: 'Both towns still do it their own way.', cause: 'It had begun with a dream.', rule: 'Both towns still decide things as they did before.', left: 'Nobody has forgotten anything.', plight: 'The sky has not said anything about it.', call: 'The letter is still pinned to a door somewhere.', idol: '', free: ''
  };
  NAME.seam = 'War Under the Hill'; AFTER.seam = 'The chalk line is still there, for whoever holds a lamp to it.';
  NAME.belong = 'War of the Long Arm'; AFTER.belong = 'The border runs where it ran before, give or take a ditch.';
  Object.assign(NAME, { stone: 'Stone War', hill: 'War of the {metal} Hill', fence: 'War of the Long Fence', night: 'War of the Lanterns', price: 'War of the Three Baskets', pay: 'War of the Empty Cart', dust: 'War of the Brown Water', back: 'War for the Old Hill' });
  Object.assign(AFTER, { stone: 'Most of the stone has gone into two walls, one on each side.', hill: 'The hill is still standing where it stood.', fence: 'The fence is gone.', night: 'Nobody has found the lantern.', price: 'It would have bought {ore} for a hundred years.', pay: 'The cart is still standing where the road forks.', dust: 'The water has cleared.', back: 'There is hardly anything left in the hill.' });
  var NTH = ['', '', 'Second ', 'Third ', 'Fourth ', 'Fifth '];
  function christen(tie) {
    var base = K.fill(NAME[tie.row.id] || 'Long Quarrel', { metal: tie.row.n.ore ? G.cap(tie.row.n.ore) : '', a: String(tie.row.n.a).replace(/^the /i, ''), x: tie.row.n.x || '' }), n = 1;
    G.S.wars.forEach(function (w) { if (w.base === base) n++; });
    return { base: base, name: 'the ' + (NTH[Math.min(n, 5)] || '') + base };
  }

  /* ================================================================ deciding */
  /* How somebody feels about going to war, above 0 for it. The kind and the careful speak against it, family on the other side even more so, and most of all those who have been in one. */
  function feels(p, t, o, tie) {
    var s = (tie.row.heat - 66) / 42 + p.trait.hardy * 0.5 - p.trait.kind * 1.05 - p.trait.careful * 0.4 - (tie.warmth - 40) / 220 + G.rnd() * 1 - 0.25, a = G.age(p), kin;
    kin = p.kids.concat([p.mom, p.dad, p.mate]).some(function (id) { var q = id && person(id); return q && q.town === o.id; });
    if (kin) s -= 0.9; if (tie.pacts.length && G.law('promise', t)) s -= 0.5;                                          // they have signed something with these people
    if (p.heart && p.heart.until > G.S.tick) s += p.heart.k === 'war' ? 0.8 : -1.4;                              // a dream can turn somebody around
    kin = tie.cause && G.byId(G.S.causes || [], tie.cause); if (kin && kin.over === undefined) s += kin.by === p.id ? 1.7 : kin.with.indexOf(p.id) >= 0 ? 1 : 0;       // those who have been won over for it: js/49-persuade.js
    s -= G.idealsOf(p).peace / 170; if (tie.row.id === 'faith' || tie.row.id === 'plight' || tie.row.id === 'idol') s += G.idealsOf(p).sky / 260;     // and what they hold to be right
    if (p.fought) s -= 0.3; if (a > 55) s -= 0.12; else if (a < 25) s += 0.12;
    if (G.weighFriends) s += G.weighFriends(t, o);                               // and who would come to help whom
    if (p.kids.some(function (id) { var k = person(id); return k && G.age(k) >= 18 && G.age(k) < 40 && k.town === t.id; })) s -= 0.1;      // theirs would have to go
    return s;
  }
  /* Is there somebody in this town whom a dream has made speak up for peace, or for a fight? */
  G.hearts = function (t, k) { return G.S.people.some(function (p) { return p.town === t.id && p.heart && p.heart.k === k && p.heart.until > G.S.tick && !p.at && !p.guest && G.age(p) >= 14; }); };
  var YES = {
    elders: ['The elders of {a} talked until the fire was out, and then they sent for the {arms}. {a} will fight {b}.', 'Nobody in {a} wanted to be the last one to agree. The elders nodded, one after the other. {a} will fight {b}.'],
    alone: ['Most of {a} was against it. {name} was not, and {name} has the last word. {a} will fight {b}.', '{name} listened to everybody in {a} and then did what hardly anybody had asked for. {a} will fight {b}.'],
    leader: ['Everybody in {a} looked at {name}, and {name} said the word out loud. {a} will fight {b}.', '{name} waited for somebody in {a} to disagree. Nobody did. {a} will fight {b}.'],
    council: ['The council of {a} counted hands: {x} for fighting {b}, {y} against. Nobody looked anybody in the eye.', '{x} hands went up in the council of {a}, and {y} stayed down. {a} will fight {b}.'],
    council0: ['The council of {a} counted hands, and all of them were up. {a} will fight {b}.'], votes0: ['Everybody in {a} put a pebble in a jar, and every single one says fight {b}. That frightened some of them more than the war.'],
    votes: ['Everybody in {a} put a pebble in a jar. {x} say fight {b}, {y} say no. So it is decided.']
  };
  YES.circle = ['{a} sat in a circle until it was light. When nobody was left who said no, somebody said it out loud. {a} will fight {b}.', 'It took the circle of {a} two nights. In the end even the quiet ones nodded, and looked at their hands. {a} will fight {b}.'];
  YES.keepers = ['Those who keep the faith in {a} asked the sky about {b}. It thundered, and they took that for a yes. {a} will fight {b}.'];
  YES.crafts = ['The trades of {a} counted hands: {x} for fighting {b}, {y} against. Then they went back to work, and made other things than before.'];
  var NO = {
    circle: ['They sat in the circle in {a} and talked about fighting {b}. {y} of them could not live with the thought, and that was enough.', 'Somebody in the circle of {a} said the word war. It went around once, and nobody picked it up.'],
    keepers: ['Those who keep the faith in {a} asked the sky about fighting {b}. It began to rain, very softly, and everybody went home.'], crafts: ['The trades of {a} counted hands: {x} for fighting {b}, {y} against. There is too much to do, they said.'],
    elders: ['Somebody in {a} said the word war out loud. The elders let it lie there until everybody had gone home.', 'The young people of {a} wanted to march on {b}. The elders asked them to name one thing that would be better afterward.'],
    leader: ['Half of {a} wanted to march on {b}. {name} asked who would be the one to tell the mothers. Nobody marched.', 'They were already sharpening things in {a}. {name} took the whetstone away. There will be no war with {b}.'],
    council: ['The council of {a} counted hands: {x} for fighting {b}, {y} against. The {arms} stay on the wall.'],
    council0: ['Somebody asked the council of {a} about fighting {b}. Not one hand went up.'], votes0: ['{a} voted on whether to fight {b}. Not one pebble said yes. They looked at each other and laughed a little.'],
    votes: ['{a} voted on whether to fight {b}: {y} pebbles for no, {x} for yes. Everybody went home and slept, if not very well.']
  };
  function decide(t, o, tie) {
    var kind = t.rule ? t.rule.kind : 'elders', all = grown(t).filter(function (p) { return !p.at; }), who, x = 0, y = 0, sum = 0, head = K.headOf(t), yes, line, crowd, more;
    who = kind === 'votes' || kind === 'circle' ? all : K.ALONE[kind] && kind !== 'keepers' ? [head] : (t.rule ? t.rule.seats.map(person) : []).filter(function (p) { return p && p.town === t.id; }); if (!who.length) who = [head];
    who.forEach(function (p) { if (!p) return; var s = feels(p, t, o, tie); sum += s; if (s > 0) x++; else y++; });
    yes = kind === 'elders' ? sum > 0 && y <= who.length / 3 : kind === 'circle' ? y <= who.length * 0.24 : x > y;                                        // elders talk until nobody disagrees anymore
    if (G.law('last', t)) yes = yes && y <= (x + y) * 0.1;
    more = yes && G.houseWar ? G.houseWar(t, o) : null; if (more && !more.ok) return { yes: false, x: more.yes, y: more.no, text: more.text };          // a country that decides together: js/50-diplomacy.js
    if (kind === 'house' || kind === 'strong') kind = 'leader';                    // one voice, whoever it belongs to
    crowd = kind === 'leader' ? all.filter(function (p) { return feels(p, t, o, tie) > 0; }).length > all.length / 2 : true;
    line = G.pick(yes ? YES[kind === 'leader' && !crowd ? 'alone' : !y && YES[kind + '0'] ? kind + '0' : kind] : NO[!x && NO[kind + '0'] ? kind + '0' : kind]);
    return { yes: yes, x: x, y: y, text: K.fill(line, { a: low(t.name), b: low(o.name), x: x, y: y, name: head ? head.name : 'Somebody', arms: armsWord(t) }) + (more ? ' ' + more.text : '') };
  }
  /* What they would carry: the best they have for hunting, until somebody makes something for people. */
  var ARMS = ['musket', 'sword', 'bow', 'stone_spear', 'wooden_spear'];
  function armsOf(t) { return ARMS.filter(function (k) { return G.knows(t, k); }); }          // what they know how to make
  function armsWord(t) { var id = ARMS.filter(function (k) { return (t.stock[k] || 0) > 0; })[0] || armsOf(t).pop() || 'stick'; return plural(id); }
  var MANY = { bow: 'bows and arrows', stick: 'sticks and stones', stone_spear: 'spears', wooden_spear: 'spears', sword: 'swords', musket: 'muskets' };
  function plural(id) { return MANY[id] || lower(G.nameOf(id, 2)); }
  function armed(t) { return G.knows(t, 'wooden_spear') || G.knows(t, 'stone_spear') || G.knows(t, 'bow'); }

  /* A small world has room for one war at a time, and is quiet for some years after it. The more towns there are, the less all of them have to do with each other: with twenty two wars may go on at once, with forty four,
     but nobody is in two of them. */
  G.warRoom = function (a, b, years) {
    var S = G.S, n = S.towns.length, l = wars(); if (l.length >= Math.max(1, Math.floor(n / 10))) return false; if (l.length && G.warFor && (G.warFor(a) || G.warFor(b))) return false;
    return S.warEnd === undefined || G.since(S.warEnd) >= years * Math.min(1, 8 / n);
  };
  /* Every day while two towns are not talking. True if it came to a war. */
  G.mayWar = function (tie) {
    var S = G.S, r = tie.row, a = G.town(tie.a), b = G.town(tie.b), t, o, v;
    if (!r || !tie.closed || tie.war || S.noWar || !armed(a) && !armed(b) || G.cal() < (tie.asked || 0) || !G.warRoom(a, b, 4)) return false;
    if (S.league && S.league.towns.indexOf(a.id) >= 0 && S.league.towns.indexOf(b.id) >= 0) return false;
    if (!G.chance((0.1 + (r.heat - 74) / 160 + (r.deep || 0) * 0.08) * (G.knows(a, 'telephone') && G.knows(b, 'telephone') ? 0.4 : 1))) return false;
    t = K.kind(a) <= K.kind(b) ? a : b; if (G.chance(0.25)) t = t === a ? b : a; if (r.id === 'free') t = G.town(r.n.from);
    if (G.whoMarches) t = G.whoMarches(tie, t);                                  // whoever has none of it: js/49-scarce.js
    o = other(tie, t);
    if (G.keepsPeace && G.keepsPeace(tie)) return false;                         // one country, or a promise to stand together
    if (sizeOf(t) < 8 || sizeOf(o) < 6 || volunteers(t).length < 3) return false;
    tie.asked = G.inYears(2);
    if (!G.roadTo(t, o)) return false;                                          // nobody has ever fought a town they cannot get to
    v = decide(t, o, tie);
    if (!v.yes) { r.heat -= 14; G.log('war', v.text, { who: [], big: true }); G.emit('war', { tie: tie, what: 'no', by: t }); return false; }
    declare(tie, t, o, v.text); return true;
  };
  /* Somebody has talked long enough, and it comes before the town: js/49-persuade.js. alone: they do not ask anybody. Answers 'war', 'no' or 'far'. */
  G.callWar = function (t, o, tie, c, alone) {
    var S = G.S, v, who;
    if (S.noWar || tie.war || wars().length || !armed() || sizeOf(t) < 6 || sizeOf(o) < 4 || (S.league && S.league.towns.indexOf(t.id) >= 0 && S.league.towns.indexOf(o.id) >= 0)) return 'no';
    if (!G.roadTo(t, o)) return 'far';
    who = volunteers(t).filter(function (p) { return p.id === c.by || c.with.indexOf(p.id) >= 0; }); if (alone && who.length < 3) return 'no';
    if (!tie.row) K.quarrel(tie, 'cause', { a: low(t.name), b: low(o.name), x: c.byName }, 0.5); tie.closed = true; tie.row.heat = Math.max(tie.row.heat, 74); tie.cause = c.id;
    if (alone) { declare(tie, t, o, K.fill(G.pick(['{p} did not ask {a}. One morning {n} people were gone, and so were the {arms}. Whether {a} likes it or not, it is at war with {b}.', '{a} had said no. {p} and {n} others had stopped listening by then, and set out for {b}. Now it is a war.']), { p: c.byName, a: low(t.name), b: low(o.name), n: K.count(who.length), arms: armsWord(t) })); return 'war'; }
    v = decide(t, o, tie); tie.asked = G.inYears(1);
    if (v.yes) { declare(tie, t, o, c.byName + ' had been talking about it for ' + span(c.since, S.tick) + ', and ' + K.count(c.with.length) + (c.with.length === 1 ? ' other' : ' others') + ' had come to say the same. ' + v.text); return 'war'; }
    tie.cause = null; if (tie.row.id === 'cause') { tie.closed = false; tie.row.heat = 46; } G.log('war', c.byName + ' brought it before ' + low(t.name) + '. ' + v.text, { who: [c.by], big: true }); G.emit('war', { tie: tie, what: 'no', by: t }); return 'no';
  };
  function declare(tie, t, o, text) {
    var S = G.S, c = christen(tie), w = { id: G.id(), name: c.name, base: c.base, by: t.id, since: S.tick, next: pause(0.7, 0.3), turn: t.id, fights: [], tired: {}, lost: {}, hurt: {}, sent: S.tick };
    [t, o].forEach(function (q) { w.tired[q.id] = 0; w.lost[q.id] = 0; w.hurt[q.id] = 0; });
    tie.war = w; tie.closed = true; K.warm(tie, -20);
    G.log('war', text + ' Later it will be called ' + w.name + '.', { who: [], big: true });
    G.emit('war', { tie: tie, what: 'begins', by: t });
  }

  /* ================================================================ who goes */
  function volunteers(t) {
    return folkOf(t).filter(function (p) { var a = G.age(p); return a >= 18 && a < 50 && !p.leaving && !p.sick && !p.preg && p.from !== 'garden' && !hasBaby(p) && p.need.food > 15; });
  }
  function band(t) {
    var out = [], going = {}, no = null, n = Math.round(G.clamp(grown(t).length * 0.3, 3, 6));
    volunteers(t).map(function (p) { return [p.trait.hardy * 30 + (p.skill.hunt || 0) * 0.35 - p.trait.kind * 14 + G.rnd() * 22, p]; }).sort(function (x, y) { return y[0] - x[0]; }).forEach(function (q) {
      var p = q[1]; if (out.length >= n) return;
      if (p.mate && going[p.mate] && p.kids.some(function (id) { var k = person(id); return k && G.age(k) < 12; })) return;               // one of the two stays with the children
      if (p.trait.kind > 0.66 && G.chance(p.trait.kind - 0.3)) { no = no || p; return; }                                                      // somebody always says no
      going[p.id] = 1; out.push(p);
    });
    return { crew: out, no: no };
  }
  /* What each of them carries, as far as the stores of their town go: {w: weapon, s: shield, h: helmet, p: how much it helps}. */
  function equip(t, list) {
    var out = {}, n = { shield: t.stock.shield || 0, helmet: t.stock.helmet || 0 }, left = {};
    ARMS.forEach(function (k) { left[k] = t.stock[k] || 0; });
    list.forEach(function (p) {
      var id = ARMS.filter(function (k) { return left[k] > 0; })[0] || armsOf(t).pop() || 'stick', it = G.INV[id];
      if (left[id] > 1 || (it && it.war)) left[id]--;                          // there is always one more spear somewhere, but not one more sword
      out[p.id] = { w: id, s: n.shield-- > 0 ? 1 : 0, h: n.helmet-- > 0 ? 1 : 0, p: (it && it.tool && (it.tool.fight || it.tool.hunt)) || 0.5 };
    });
    if (G.armUp) G.armUp(t, list, out);                                        // and they really take it: js/43-gear.js
    return out;
  }
  function march(tie, t, o) {
    var S = G.S, w = tie.war, b = band(t), trip, arms;
    if (b.crew.length < 3) {
      tire(w, t, 9); w.next = pause(3, 0.5);
      if (!w.none) { w.none = true; G.log('war', G.cap(low(t.name)) + ' called for people to march on ' + low(o.name) + '. ' + (b.crew.length ? G.cap(K.count(b.crew.length)) + ' came.' : 'Nobody came.') + (b.no ? ' ' + b.no.name + ' said out loud what the others were thinking.' : ''), { who: b.no ? [b.no.id] : [] }); }
      return null;
    }
    trip = G.sendBand(t, o, b.crew, { k: 'war', war: w.id }); if (!trip) { w.next = pause(4, 0.6); tire(w, t, 5); return null; }
    if (!(G.muster && G.muster(trip, t))) { arms = equip(t, b.crew); b.crew.forEach(function (p) { p.armed = arms[p.id]; }); }          // each of them takes one out of the stores: js/49-warpath.js
    trip.no = b.no ? b.no.name : null; w.next = pause(G.range(6, 11), 0.6);
    return trip;
  }
  /* They have left. js/48-voyage.js tells us. */
  G.marched = function (t) {
    var o = G.town(t.to), h = G.town(t.home), crew = crewOf(t), id = crew[0] && crew[0].armed ? crew[0].armed.w : 'stick';
    if (G.fieldLeaves && G.fieldLeaves(t)) return;                               // they only go to meet somebody on the way: js/49-meeting.js
    if (G.friendsLeave && G.friendsLeave(t)) return;                             // it is not their war: js/49-realms.js
    G.log('war', namesOf(crew) + ' took ' + (id === 'stick' ? '' : 'their ') + plural(id) + ' and left ' + low(h.name) + (t.k === 'walk' ? ' on foot' : ' by ship') + ', to fight ' + low(o.name) + '.' + (t.no ? ' ' + t.no + ' would not go, and said so.' : G.pick([' Nobody waved.', ' They did not talk much.', ' Somebody had packed them bread.', ' The street was full of people and very quiet.', ' One of them looked back.'])), { who: t.crew });
    G.emit('war', { tie: G.tie(h, o), trip: t, what: 'march' });
  };

  /* ================================================================ the fight */
  var FAR = { musket: 7, bow: 6.5, stone_spear: 1.6, wooden_spear: 1.6 };
  /* A war band has come to the end of its way. Nobody attacks what they cannot see: they wait for the light. */
  G.raid = function (t) {
    var S = G.S, town = G.town(t.to), home = G.town(t.home), tie = G.tie(home, town), w = tie.war, crew, list, f, n;
    if (G.atPlace && G.atPlace(t)) return;                                       // the place where they wait for somebody: js/49-meeting.js
    if (G.holdBand && G.holdBand(t)) return;                                     // friends: they wait for the others, or have come to defend
    if (G.siege && G.siege(t)) return;                                         // they go under the wall and not over it: js/42-under.js
    if (w && !t.climb && (G.darkness() > 0.35 || (G.tooLate && G.tooLate()))) { t.wait = true; return; }
    t.wait = false; t.camp = false; t.st = 'stay'; G.landIn(t, town); crew = crewOf(t); crew.forEach(function (p) { if (!p.at) p.guest = t.id; });
    if (t.climb) G.comeUp(t, town);
    if (!w || w.id !== t.word.war) {                                            // it was over before they got there
      t.until = S.tick + Math.round(DAY * 0.45); crew.forEach(disarm);
      G.log('peace', namesOf(crew) + ' came to ' + low(town.name) + ' ready to fight, and found the table set. Nobody had caught up with them to say that it was over.', { who: t.crew }); return;
    }
    t.until = S.tick + DAY * 20; if (G.stopFrays) G.stopFrays(town);             // whatever they were hitting each other about can wait
    f = t.fight = { since: S.tick, until: S.tick + 460, a: crew.map(function (p) { return p.id; }), d: [], hp: {}, arms: {}, dead: [], walls: 0, tower: false, guns: 0, over: 0, won: null };
    if (G.friendsJoin) { crew = crew.concat(G.friendsJoin(t, town)); f.a = crew.map(function (p) { return p.id; }); }      // whoever waited outside goes in with them
    inTown(town, function () {
      f.walls = Math.min(6, G.built('palisade').length); f.tower = G.built('watchtower').length > 0 || G.built('tower_w').length + G.built('tower_s').length > 0; f.watch = !f.tower && G.law('watch', town); f.guns = G.built('cannon').length;
      if (G.wallOf) f.walls = Math.min(8, f.walls + G.wallOf(town));           // a wall all the way around: js/49-works.js
    });
    if (G.comeOver && G.comeOver(t, f, crew)) return;                            // they walk in, somebody sees them, and everybody has a moment to do something about it: js/49-warpath.js
    inTown(town, function () {
      n = crew.length + (f.tower || f.watch ? 2 : 1) + (G.law('arms', town) ? 1 : 0);
      if (G.barks && G.barks(town) > 0.4) n++;                                 // a dog has woken somebody: js/29-herds.js
      if (t.awaited) n++;                                                      // somebody had brought the news
      if (t.climb) n = G.fromBelow(t, f, n);
      list = called(t, town, n);
      f.d = list.map(function (p) { return p.id; }); f.arms = equip(town, list); f.rally = rally(t);
      list.forEach(function (p) { p.armed = f.arms[p.id]; f.hp[p.id] = hearty(town, p); p.say = { icon: 'ui_war', until: G.soon(40), kind: 'say' }; });
      crew.forEach(function (p) { p.armed = f.arms[p.id] = p.armed || { w: 'stick', s: 0, h: 0, p: 0.5 }; f.hp[p.id] = bold(p); });
      G.S.people.forEach(function (p) { if (p.town === town.id && !p.at && G.age(p) >= 2) { G.release(p); p.pose = 'stand'; } });               // everybody drops what they are doing
    });
    if (G.friendsGuard) list = list.concat(G.friendsGuard(t, f));                // and whoever came to stand beside those at home
    if (!list.length) { finish(t, 'none'); return; }                            // only children and old people are at home
    G.emit('war', { tie: tie, trip: t, what: 'fight' });
  };
  /* The n people who get up when somebody calls: those who are close, and the hardy, and only then those with a small child. */
  function called(t, town, n) {
    return folkOf(town).filter(function (p) { var a = G.age(p); return a >= 16 && a < 62 && !p.leaving && !p.sick && !p.preg && !(G.outOfEar && G.outOfEar(p)); })
      .map(function (p) { return [G.dist(p.x, p.y, t.exit.x, t.exit.y) - p.trait.hardy * 14 + (p.from === 'garden' ? 25 : 0) + (hasBaby(p) ? 40 : 0), p]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, n).map(function (q) { return q[1]; });
  }
  function hearty(town, p) { return Math.round(78 + p.trait.hardy * 24 + (p.armed && p.armed.h ? 10 : 0) + (G.law('arms', town) ? 12 : 0)); }
  function bold(p) { return Math.round((70 + p.trait.hardy * 24 + (p.armed && p.armed.h ? 10 : 0)) * (p.sick ? 0.5 : 1)); }          // whoever has been hurt on the way there is not much use
  /* Where the defenders wait: between the houses and the way the others come, behind the palisade if there is one. */
  function rally(t) {
    var c = G.S.map.camp, dx = t.exit.x - c.x, dy = t.exit.y - c.y, d = Math.sqrt(dx * dx + dy * dy) || 1, far = 8, r, i, j, x, y;
    if (G.gateToward && (r = G.gateToward(t.exit))) return r;                   // inside the gate that they will come to
    G.S.builds.forEach(function (b) { if (b.town !== t.to || b.k === 'field' || (G.item(b.k) && G.item(b.k).on && b.k !== 'palisade')) return; var p = ((b.x + b.w / 2 - c.x) * dx + (b.y + b.h / 2 - c.y) * dy) / d, q = Math.abs((b.x + b.w / 2 - c.x) * dy - (b.y + b.h / 2 - c.y) * dx) / d; if (q < 9 && p < 26) far = Math.max(far, b.k === 'palisade' ? p - 4 : p); });
    far = Math.min(far + 2, d * 0.7);
    for (r = 0; r < 9; r++) for (j = -r; j <= r; j++) for (i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; x = Math.floor(c.x + dx / d * far) + i; y = Math.floor(c.y + dy / d * far) + j; if (G.canStand(x, y)) return { x: x, y: y }; }
    return { x: c.x, y: c.y };
  }
  function disarm(p) { p.armed = undefined; }
  function here(townId) { var l = G.S.trips, i; for (i = 0; i < l.length; i++) if (l[i].why === 'war' && l[i].to === townId && l[i].st === 'stay' && l[i].fight) return l[i]; return null; }
  G.fightIn = function (t) { return here(t.id); };
  /* What somebody does in a town that is being fought over: js/40-mind.js asks before anything else. */
  G.warAct = function (p) {
    var t = here(p.town), f, b, e, c, s;
    if (!t) return null;
    f = t.fight; e = t.exit;
    if (f.a.indexOf(p.id) >= 0) {
      if (!f.over && f.hp[p.id] > 0) return act('fight', 'Fighting', [['fight', t.id]]);
      if (f.over && f.won === 'a' && f.hp[p.id] > 0 && !p.took) { p.took = true; c = inTown(G.town(t.to), function () { return G.built('stock')[0]; }); if (c) return act('war', 'Carrying off what they can', [['go', c.x, c.y, c.w, c.h, 1], ['pose', 'work', 26], ['go', e.x, e.y, 1, 1, 2], ['pose', 'stand', 30]]); }
      return act('war', f.hp[p.id] > 0 ? 'Falling back' : 'Wounded', [['go', e.x, e.y, 1, 1, 2], ['pose', 'sit', 40]]);
    }
    if (f.over) return null;
    if (f.hp[p.id] > 0) return act('fight', 'Defending ' + low(G.town(t.to).name), [['fight', t.id]]);
    if (G.fleeBelow && (b = G.fleeBelow(p, t))) return b;                     // a way out that nobody knows of, except for everybody
    b = p.home && G.byId(G.S.builds, p.home);                                 // everybody else is behind a door until it is over
    if (b) return act('hide', f.hp[p.id] === 0 ? 'Wounded, and carried home' : G.pick(['Behind the door', 'Holding the little ones', 'Listening at the wall']), [['go', b.x, b.y, b.w, b.h, 1], ['do', 'enter', b.id], ['hide', t.id], ['do', 'leave']]);
    c = G.S.map.camp; s = { x: Math.round(c.x + (c.x - e.x) * 0.25), y: Math.round(c.y + (c.y - e.y) * 0.25) };
    return act('hide', 'Hiding', [['go', s.x, s.y, 1, 1, 6], ['hide', t.id]]);
  };
  function act(type, label, steps) { return { type: type, label: label, steps: steps, i: 0, n: 0, busy: true }; }

  /* One tick of one fighter. go: walks toward somebody and finds the way around houses. Answers like every step: 1 when it is over. */
  G.clash = function (p, a, go) {
    var t = G.trip(a.steps[a.i][1]), f = t && t.fight, mine, q, d, w, far;
    if (!f || f.over || !(f.hp[p.id] > 0)) return 1;
    mine = f.a.indexOf(p.id) >= 0; a.n++;
    q = a.foe && f.hp[a.foe] > 0 ? person(a.foe) : null;
    if (!q || a.n % 45 === 0) { q = nearest(p, mine ? f.d : f.a, f); a.foe = q ? q.id : null; }
    w = f.arms[p.id] || { w: 'stick', p: 0.5 };
    if (!q) { p.pose = 'stand'; p.tool = w.w; return 0; }
    far = FAR[w.w] || 1.35; d = G.dist(p.x, p.y, q.x, q.y);
    if (!mine && f.rally && d > 11 && G.S.tick - (f.from || f.since) < 330) {               // they do not run out to meet anybody: they stand where the houses begin
      var i = f.d.indexOf(p.id), side = Math.abs(t.exit.x - f.rally.x) > Math.abs(t.exit.y - f.rally.y), at = { x: f.rally.x + (side ? -(i % 2) : (i - (f.d.length - 1) / 2) * 1.4), y: f.rally.y + (side ? (i - (f.d.length - 1) / 2) * 1.2 : -(i % 2)) }, away = G.dist(p.x, p.y, at.x + 0.5, at.y + 0.5);
      if (away > 1.5) { if (!stride(p, { x: at.x + 0.5, y: at.y + 0.5 })) go(at, away); p.tool = w.w; return 0; }
      p.pose = 'stand'; p.tool = w.w; face(p, q); return 0;
    }
    if (d > far) { if (!stride(p, q)) go(q, d); p.tool = w.w; return 0; }
    p.pose = 'work'; p.tool = w.w; face(p, q);
    if ((a.n + p.id * 5) % (w.w === 'musket' ? 26 : 12) === 0) blow(t, f, p, q, mine, w, d);
    return 0;
  };
  function nearest(p, ids, f) { var best = null, bd = 1e9; ids.forEach(function (id) { var q = f.hp[id] > 0 && person(id), d; if (!q || q.town !== p.town || q.at) return; d = G.dist(p.x, p.y, q.x, q.y); if (d < bd) { bd = d; best = q; } }); return best; }
  function face(p, q) { var dx = G.dx(p.x, q.x), dy = q.y - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); }
  /* The last few steps are taken straight at them, if nothing is in the way. */
  function stride(p, q) {
    var dx = G.dx(p.x, q.x), dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1, i, v = 0.25;
    if (d > 7) return false;
    for (i = 1; i < d; i += 0.5) if (!G.canStand(Math.floor(p.x + dx / d * i), Math.floor(p.y + dy / d * i))) return false;
    p.x = G.wrapX(p.x + dx / d * v); p.y += dy / d * v; p.pose = 'walk'; face(p, q); return true;
  }
  function blow(t, f, p, q, mine, w, d) {
    var o = f.arms[q.id] || {}, hit = 0.44 + w.p * 0.05 + p.trait.hardy * 0.1 + (p.skill.hunt || 0) * 0.0015 - (o.s ? 0.15 : 0) - (mine ? f.walls * 0.02 : 0);
    if (w.w === 'musket') G.fx('smoke', p.x + (p.dir === 2 ? -0.9 : p.dir === 3 ? 0.9 : 0), p.y - 0.8); else if (d > 2) G.fx('arrow', p.x, p.y - 0.8, { x: q.x, y: q.y - 0.6 });
    G.emit('clash', { town: t.to, x: q.x, y: q.y, far: d > 2, shot: w.w === 'musket', fist: !!f.fists });
    if (!G.chance(hit)) { if (o.s) G.fx('chip', q.x, q.y - 0.5, 'log'); return; }
    f.hp[q.id] = Math.round(f.hp[q.id] - (12 + G.rnd() * 14 + w.p * 4 - (o.h ? 5 : 0))); G.fx('spark', q.x, q.y - 0.7);
    if (f.hp[q.id] <= 0) { f.hp[q.id] = 0; fall(t, f, q, !mine); }
  }
  /* Is it the end of somebody who cannot go on? Seldom, never for more than one or two of a side in one fight, and not in a town that has lost too many already. left: how many grown people it has. */
  function fatal(w, home, left, here, helm) { return left > 7 && here < (left > 12 ? 2 : 1) && w.lost[home.id] < left / 5 && G.chance(0.3 - (helm ? 0.09 : 0) - Math.min(0.12, G.level('health') * 0.006)); }
  /* Somebody cannot go on. Most are helped away and lie in bed for some days. Not everybody. */
  function fall(t, f, q, attacker) {
    if (t.why === 'fray') { G.frayFall(t, q, attacker ? 'a' : 'd'); return; }      // a fight inside a town, js/49-feuds.js: no war to write it into
    var S = G.S, home = G.town(attacker ? t.home : t.to), town = G.town(t.to), w = G.tie(G.town(t.home), town).war, side = attacker ? 'a' : 'd', left = grown(home).length + (attacker ? crewOf(t).length : 0), here = f.dead.filter(function (d) { return d.side === side; }).length, rec;
    if (G.friendsHome && (rec = G.friendsHome(q))) { home = rec; left = grown(home).length + 3; }      // somebody who came to help is counted, and mourned, where they came from
    G.release(q); q.pose = 'stand'; G.fx('tear', q.x, q.y - 1.2);
    if (w && fatal(w, home, left, here, (f.arms[q.id] || {}).h)) {
      q.town = home.id; rec = G.die(q, 'the fighting at ' + low(town.name));                                         // remembered at home
      if (rec) { w.lost[home.id]++; f.dead.push({ id: q.id, name: q.name, side: side }); G.folkChanged(); return; }
      q.town = town.id;
    }
    if (w) w.hurt[home.id]++;
    q.sick = S.tick + G.int(2, 4) * DAY; q.wound = S.tick; q.helped = false; q.health = Math.max(18, q.health - 34); q.need.joy = Math.max(8, q.need.joy - 25);
  }
  /* Called every tick for every band that is fighting. */
  G.fightTick = function (t) {
    var f = t.fight, S = G.S, a, d, c, q, town;
    if (!f || f.over) return;
    if (S.noWar) { finish(t, null); return; }
    a = standing(f, f.a); d = standing(f, f.d);
    if (!a.length || a.length < f.a.length * 0.4) { finish(t, 'd'); return; }
    if (!d.length || d.length < f.d.length * 0.34) { finish(t, 'a'); return; }
    if (S.tick > f.until) { finish(t, null); return; }
    if (f.guns && Math.round(G.stepsSince(f.since)) % 84 === 40) {                             // the cannon by the gate
      town = G.town(t.to); q = G.pick(a);
      inTown(town, function () { c = G.built('cannon')[Math.floor(G.stepsSince(f.since) / 84) % f.guns] || G.built('cannon')[0]; if (!c) return; c.fired = S.tick; G.fx('puff', c.x + c.w / 2, c.y); G.fx('chip', q.x, q.y, 'stone'); G.emit('clash', { town: t.to, x: c.x, y: c.y, gun: true }); });
      if (c && G.chance(0.6)) { f.hp[q.id] = Math.round(f.hp[q.id] - 45); if (f.hp[q.id] <= 0) { f.hp[q.id] = 0; inTown(town, function () { fall(t, f, q, true); }); } }
    }
  };
  function standing(f, ids) { return ids.map(person).filter(function (p) { return p && f.hp[p.id] > 0 && !p.at; }); }

  /* ================================================================ how a fight ends, and what it does to both towns */
  var AFTERWARD = ['Keeps washing hands that have been clean for hours.', 'Looked at somebody across a spear today, and saw the same fear looking back.', 'It was very loud, and then it was very quiet. The quiet was worse.', 'Would like to know what the one on the other side is called.', 'Everybody says it was brave. It did not feel like anything.'];
  var BEHIND = ['Held the door shut with both hands until it was over.', 'Counted heads tonight. Counted again.', 'The little ones asked what the noise was. Said it was thunder.'];
  function tire(w, t, n) { var r = t.rule ? t.rule.kind : ''; w.tired[t.id] = Math.round(G.clamp((w.tired[t.id] || 0) + n * (0.7 + K.kind(t) * 0.7) * (r === 'votes' ? 1.25 : r === 'council' ? 1.1 : 1), 0, 130) * 10) / 10; }
  function finish(t, who) {
    if (t.why === 'fray') { G.frayOver(t, who); return; }
    var S = G.S, f = t.fight, home = G.town(t.home), town = G.town(t.to), tie = G.tie(home, town), w = tie.war, back = standing(f, f.a), loot = [], broken = null, dead = { a: 0, d: 0 }, down = 0, line, i;
    f.over = S.tick; f.won = who; t.until = G.soon(who === 'a' ? 120 : 45);
    f.dead.forEach(function (d) { dead[d.side]++; }); f.a.concat(f.d).forEach(function (id) { if (f.hp[id] === 0) down++; }); down -= f.dead.length;
    f.d.map(person).filter(Boolean).forEach(function (p) { if (p.act && p.act.type === 'fight') G.release(p); p.pose = 'stand'; if (!(G.keepsArms && G.keepsArms(t, p))) disarm(p); });
    f.a.map(person).filter(Boolean).forEach(function (p) { if (p.act) G.release(p); p.pose = 'stand'; });
    f.a.concat(f.d).map(person).filter(Boolean).forEach(function (p) {
      if (w && !(p.fought || []).some(function (n) { return n === w.name; })) (p.fought = p.fought || []).push(w.name);
      p.need.joy = Math.max(6, p.need.joy - 14); G.bother(p, 'rest', 12); if (G.chance(0.5)) G.noteFeeling(p, 'war', 'ui_war', G.pick(AFTERWARD));
    });
    i = G.pick(folkOf(town).filter(function (p) { return G.age(p) >= 8 && f.d.indexOf(p.id) < 0; })); if (i && !S.noWar) G.noteFeeling(i, 'war', 'ui_war', G.pick(BEHIND));
    if (!w) return;
    if (G.friendsHome && back.some(function (p) { return !G.friendsHome(p); })) back = back.filter(function (p) { return !G.friendsHome(p); });      // friends are named by themselves
    if (who === 'a') { loot = plunder(t, town, home, back.length); broken = damage(t, town); }
    w.fights.push({ tick: S.tick, at: town.id, won: who === 'a' ? home.id : who === 'd' ? town.id : null, dead: f.dead.length });
    tire(w, home, 9 + dead.a * 20 + (who === 'a' ? 0 : who === 'none' ? 0 : 11)); tire(w, town, 11 + dead.d * 20 + (who === 'a' ? 9 : 0) + (broken ? 5 : 0));
    w.next = Math.max(w.next, pause(G.range(5, 9), 0.5)); w.turn = town.id;
    if (who === 'none') {
      tire(w, home, 26); G.log('war', G.cap(K.fill('{who} came over the hill to {b} and found nobody there but children and old people. They stood around for a while. Then they went home.', { b: low(town.name), who: namesOf(back) })), { who: f.a, big: true });
      G.emit('war', { tie: tie, trip: t, what: 'fought', won: who }); return;
    }
    line = (f.tower ? 'From the watchtower they saw them coming. ' : f.watch ? 'Whoever was awake that night had seen their fire. ' : '') + (f.guns ? 'The cannon of {b} spoke first. ' : '') + G.pick(who === 'a' ? ['{who} came down on {b} and broke through.', '{b} was at breakfast when {who} came over the hill.', '{b} heard them too late. {who} were already between the houses.', 'There were more doors in {b} than people to stand in front of them. {who} got through.'] : who === 'd' ? ['{b} stood in front of its own doors and held. {a} went home without what it came for.', 'The people of {a} had thought {b} would run. {b} did not run.', 'They got as far as the first house in {b}, and no farther.', '{b} had more people in front of its doors than {a} had brought.'] : ['They fought outside {b} until nobody could lift an arm. Nobody won, and everybody knew it.']);
    if (who === 'a' && G.date().t > 200) line = line.replace('was at breakfast', 'was at work');
    if (f.below) line = G.holeWords(t, f, who) || line;
    if (who === 'a') line += loot.length ? ' They took ' + G.list(loot.slice(0, 3)) + (broken ? ', and left ' + G.the(broken.k) + ' half in ruins.' : '.') : broken ? ' There was not much to take. They left ' + G.the(broken.k) + ' half in ruins.' : ' There was not much to take.';
    if (down > 0) line += ' ' + G.cap(K.count(down)) + (down === 1 ? ' is hurt.' : ' are hurt.');
    if (G.friendsWords) line += G.friendsWords(t);
    G.log('war', G.cap(K.fill(line, { a: low(home.name), b: low(town.name), who: namesOf(back) })), { who: f.a.concat(f.d), big: true });
    G.emit('war', { tie: tie, trip: t, what: 'fought', won: who });
    inTown(town, function () { think(town, who === 'a' ? 0.75 : 0.5); }); inTown(home, function () { think(home, who === 'd' ? 0.4 : 0.2); });
  }
  G.endFight = finish;
  function plunder(t, town, home, n) {
    var out = [], left = n * 9, food = [], k, it, m, more;
    for (k in town.stock) { it = G.item(k); if (it && it.food) food.push([it.food * (it.lasts ? 1.5 : 1), k]); }
    food.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (q) { m = Math.min(left, 14, Math.floor(town.stock[q[1]] * 0.4)); if (m < 2) return; take(q[1], m); });
    more = G.goodsFor(town, home); for (k in more) { t.cargo[k] = (t.cargo[k] || 0) + more[k]; out.push(lower(G.nameOf(k, 2))); }
    function take(id, m) { town.stock[id] -= m; if (town.stock[id] <= 0) delete town.stock[id]; t.cargo[id] = (t.cargo[id] || 0) + m; left -= m; out.push(lower(G.nameOf(id, 2))); }
    if (G.takeIdol && (/^(faith|idol|plight)$/.test((G.tie(home, town).row || {}).id) || G.chance(0.16)) && (k = G.takeIdol(town, home))) out.unshift(k);      // and what the others believe in: always if that is what it is about
    return out;
  }
  /* The house nearest to where they came in. It stands, but it has to be mended before it is good for anything again. */
  var SPARED = { pen: 1, balloon: 1, airplane: 1, car: 1, rocket: 1, steam_train: 1, wind_turbine: 1, solar_panel: 1, fish_trap: 1, watchtower: 1, campfire: 1, stock: 1, memorial: 1, site: 1, field: 1, lamp: 1, pole: 1, bridge: 1, water_channel: 1, ship: 1, sailboat: 1, canoe: 1, standing_stones: 1, painted_rock: 1, story_circle: 1, cannon: 1, palisade: 1 };
  function damage(t, town) {
    var best = null, bd = 1e9, walls = 0;
    G.S.builds.forEach(function (b) {
      if (b.town !== town.id || b.doomed || b.hurt || !G.item(b.k) || (G.PART && G.PART[b.k])) return;
      if (b.k === 'palisade' && walls < 2 && G.chance(0.6)) { walls++; b.hurt = 2; return; }
      if (SPARED[b.k]) return; var d = G.dist(b.x, b.y, t.exit.x, t.exit.y) * (0.8 + G.rnd() * 0.5); if (d < bd) { bd = d; best = b; }
    });
    if (G.breach && !(t.fight && t.fight.below)) G.breach(t, town);
    if (best) { best.hurt = 3; inTown(town, function () { G.fx('puff', best.x + best.w / 2, best.y + best.h / 2); G.fx('chip', best.x + best.w / 2, best.y + best.h - 0.3); }); }
    return best;
  }
  /* A band is home again. */
  G.bandHome = function (t) {
    var home = G.town(t.home), crew = crewOf(t), f = t.fight, gone = f ? f.dead.filter(function (d) { return d.side === 'a'; }).concat((f.held || []).map(function (n) { return { name: n }; })) : [];          // held: js/50-diplomacy.js
    crew.forEach(function (p) { disarm(p); p.took = undefined; });          // whatever they still had in their hands hangs on the wall by now
    if (G.fieldHome && G.fieldHome(t)) return;                                   // they had gone to meet somebody, or never got to where they were going: js/49-meeting.js
    if (G.friendsBack && G.friendsBack(t)) return;
    if (!crew.length || !f) return;
    G.log('war', namesOf(crew) + ' came home to ' + low(home.name) + (gone.length ? ', without ' + G.list(gone.map(function (d) { return d.name; })) + '.' : f.won === 'none' ? '. When people asked how it had gone, they said the weather had been good.' : f.won === 'a' ? G.pick(['. There was a feast, and not everybody came to it.', '. They were cheered, and did not know where to look.', '. The little ones wanted to hear everything, and were told very little.']) : G.pick(['. All of them, and that was the only good thing anybody could say.', '. Nobody asked how it had been.', '. They hung everything back on the wall and went to bed.'])), { who: t.crew });
    G.emit('war', { trip: t, tie: G.tie(home, G.town(t.to)), what: 'home' });
  };

  /* ================================================================ what war makes people think of */
  var BORN = ['shield', 'palisade', 'watchtower', 'sword', 'helmet', 'gunpowder', 'cannon', 'musket'];
  G._.BORN_OF_WAR = BORN;
  /* Somebody in this town who was there, or listened behind a door, has an idea they would rather not have needed. */
  function think(t, odds) {
    var list, p;
    if (!G.chance(odds)) return;
    list = BORN.filter(function (id) { return G.INV[id] && !known(id) && G.feasible(G.INV[id]) && (id !== 'sword' || G.era().id >= 4); }); if (!list.length) return;
    p = folkOf(t).filter(function (q) { return G.age(q) >= 14 && !q.idea && !q.leaving && !(q.act && q.act.busy && q.act.type !== 'hide'); }).sort(function (a, b) { return b.trait.curious + (b.fought ? 0.3 : 0) - a.trait.curious - (a.fought ? 0.3 : 0); })[0]; if (!p) return;
    G.haveIdea(p, list[0], 'safe', null);
  }
  function threatened(t) { var S = G.S, r = false; if (G.warOf(t) || (G.warFor && G.warFor(t))) return true; if (t.under) return false; S.wars.forEach(function (w) { if ((w.a === t.id || w.b === t.id) && G.since(w.until) < 5) r = true; }); return r; }
  G.threatened = threatened;
  /* Which way the danger is, from the town being looked after: {x, y}, or null. */
  G.dangerFrom = function () {
    var S = G.S, t = G.hereTown(), tie = G.warOf(t), foe = tie && other(tie, t), i, w, P = G.P;
    for (i = (S.wars || []).length - 1; !foe && i >= 0; i--) { w = S.wars[i]; if (w.a === t.id || w.b === t.id) foe = G.byId(S.towns, w.a === t.id ? w.b : w.a); }
    return foe ? { x: P.dx((t.cx || 0) * P.CW + t.camp.x, (foe.cx || 0) * P.CW + foe.camp.x), y: ((foe.cy || 0) - (t.cy || 0)) * P.CH + foe.camp.y - t.camp.y } : null;
  };
  /* What a town in danger keeps ready, for the list of jobs: {id: how many}. */
  G.warNeeds = function (t) {
    var out = {}, n; if (!G.S.wars || !threatened(t)) return out;
    n = Math.max(2, Math.ceil(grown(t).length / 4)); if (!G.warOf(t)) n = Math.ceil(n / 2);
    if (known('musket')) out.musket = n; else if (known('sword')) out.sword = n; if (known('shield')) out.shield = n; if (known('helmet')) out.helmet = n;
    return out;
  };
  /* And what it builds. */
  G.warPlan = function (t) {
    var tie = G.warOf(t), foe = tie && low(other(tie, t).name), w = G.S.wars || [];
    if (!tie && G.warFor && G.warFor(t)) foe = low(G.warFor(t).foe.name);
    if (!threatened(t)) return null;
    if (known('palisade') && G.built('palisade').length < 6 && !(G.wallOf && G.wallOf(t) > 2)) return { k: 'palisade', why: foe ? 'So that nobody from ' + foe + ' can simply walk in.' : 'The war is over. They would like to believe it from behind a fence.' };
    if (known('watchtower') && !G.built('watchtower').length) return { k: 'watchtower', why: 'Next time they want to see them coming.' };
    if (known('cannon') && G.built('cannon').length < 1) return { k: 'cannon', why: 'If it only stands there and is looked at, it has done its work.' };
    return null;
  };

  /* ================================================================ growing tired of it */
  function wins(w, id) { return w.fights.filter(function (f) { return f.won === id; }).length; }
  G.warDaily = function (tie) {
    var S = G.S, w = tie.war, a = G.town(tie.a), b = G.town(tie.b), winter = G.noMarch ? G.noMarch(a, b) : G.date().season === 3, out, t, o, m, busy, n = many(), f = Math.min(4, n);
    [a, b].forEach(function (q) { tire(w, q, (0.55 + (winter ? 0.4 : 0) + (inTown(q, function () { return G.comfort(); }).food < 40 ? 0.7 : 0)) * f); if (G.chance(0.12)) inTown(q, function () { think(q, 1); }); });
    out = S.trips.some(function (q) { return q.why === 'war' && q.word && q.word.war === w.id && q.word.k !== 'guard'; });
    if (out) return;                                                            // some of them are on the road: everybody waits
    if (S.noWar) { peace(tie, 'quiet', null); return; }
    if ((w.tired[a.id] > 95 && w.tired[b.id] > 95) || S.tick - w.since > DAY * Math.max(18, 72 / n) || sizeOf(a) < 5 || sizeOf(b) < 5) { peace(tie, 'quiet', null); return; }
    busy = S.trips.some(function (q) { return q.why === 'envoy' && ((q.home === a.id && q.to === b.id) || (q.home === b.id && q.to === a.id)); }); if (busy) return;
    t = G.hearts(a, 'peace') && !G.hearts(b, 'peace') ? a : G.hearts(b, 'peace') && !G.hearts(a, 'peace') ? b : w.tired[a.id] >= w.tired[b.id] ? a : b; o = t === a ? b : a;
    if ((w.tired[t.id] > 42 && S.tick - w.sent > DAY * Math.max(0.9, 3 / n) && G.chance((w.tired[t.id] - 34) / 210 * f)) || (G.hearts(t, 'peace') && S.tick - w.sent > DAY * Math.max(0.9, 1.5 / n) && G.chance(0.45))) { m = G.sendEnvoy(t, o, { k: 'truce' }); w.sent = S.tick; if (m) { m.title = G.list(crewOf(m).map(nameOf)) + ' with a white cloth'; return; } }
    if (w.fights.length && G.chance(0.03 * f)) { m = S.towns.filter(function (q) { return q !== a && q !== b && G.tie(q, a).warmth > 56 && G.tie(q, b).warmth > 56 && !G.tie(q, a).closed && !G.tie(q, b).closed; })[0]; if (m) { m = G.sendEnvoy(m, o, { k: 'between', tie: tie.a + '|' + tie.b }); if (m) return; } }
    if (S.tick < w.next || winter) return;                                      // nobody marches in the snow
    t = G.town(w.turn); o = other(tie, t); if (!march(tie, t, o)) { t = o; o = other(tie, t); if (G.chance(0.5)) w.turn = t.id; }
  };
  /* Somebody with a white cloth, or a friend of both sides. */
  G.askPeace = function (trip, town, tie) {
    var w = tie.war, home = G.town(trip.home), who = person(trip.crew[0]), ahead; if (!w) return;
    ahead = wins(w, town.id) - wins(w, home.id);
    if (!G.chance(0.06 + w.tired[town.id] / 120 + K.kind(town) * 0.3 + (who ? who.trait.kind * 0.15 : 0) + (G.hearts(town, 'peace') ? 0.3 : 0) + (G.hearts(home, 'peace') ? 0.12 : 0) - ahead * 0.06)) {
      w.tired[home.id] = Math.max(24, w.tired[home.id] - 7); w.tired[town.id] += 4;
      G.log('war', (who ? who.name : 'Somebody') + ' stood outside ' + low(town.name) + ' with a white cloth until it got dark. Nobody came out.', { who: who ? [who.id] : [] }); return;
    }
    if (ahead >= 2 && !(tie.row && tie.row.n.realm && tie.row.n.from === town.id) && K.kind(town) < 0.6 && folkOf(home).length <= folkOf(town).length * 1.15 && !home.under && !town.under && G.chance(0.62)) peace(tie, 'beaten', town, who); else peace(tie, 'truce', null, who);
  };
  G.goBetween = function (trip, town) {
    var S = G.S, tie = S.ties[trip.word.tie], who = person(trip.crew[0]), w = tie && tie.war; if (!w) return;
    tire(w, G.town(tie.a), 11); tire(w, G.town(tie.b), 11);
    G.log('peace', (who ? who.name : 'Somebody') + ' from ' + low(G.town(trip.home).name) + ' walked into ' + low(town.name) + ' with empty hands and asked what it was all about. It took ' + K.count(G.int(3, 5)) + ' people a long time to explain.', { who: who ? [who.id] : [] });
    if (w.tired[tie.a] > 30 && w.tired[tie.b] > 30 && G.chance(0.45)) peace(tie, 'friend', null, who);
  };

  /* ================================================================ peace */
  function peace(tie, how, won, who) {
    var S = G.S, w = tie.war, r = tie.row || { id: '', n: K.names(tie) }, a = G.town(tie.a), b = G.town(tie.b), lost = both(w), o = won && other(tie, won), end, x, after = G.cap(K.fill(AFTER[r.id] || '', r.n)), was;
    x = 'It lasted ' + span(w.since, S.tick) + (!w.fights.length ? ', and nobody ever struck a blow.' : lost ? ' and cost ' + lives(lost) + '.' : ', and all who went came back.') + (after ? ' ' + after : '');
    end = how === 'beaten' ? G.cap(w.name) + ' is over, and ' + low(o.name) + ' has lost it. ' + G.cap(low(won.name)) + ' decides for ' + low(o.name) + ' now, and every autumn a full cart goes from one to the other. ' + x
      : how === 'truce' ? G.cap(w.name) + ' is over. ' + (who ? who.name : 'Somebody') + ' came with a white cloth on a stick, and this time somebody opened the door. ' + x
      : how === 'field' ? G.cap(w.name) + ' is over. It ended beside a road, and ' + (who ? who.name : 'somebody') + ' was the first who put something down. ' + x
      : how === 'friend' ? G.cap(w.name) + ' is over. ' + (who ? who.name : 'A friend of both') + ' sat between them until they had run out of things to shout. ' + x
      : how === 'free' ? G.cap(w.name) + ' is over. ' + x : how === 'hush' ? 'One morning nobody in ' + low(a.name) + ' or ' + low(b.name) + ' could remember how to be angry. ' + G.cap(w.name) + ' is over. ' + x
      : G.cap(w.name) + ' is over. Nobody said so. At some point the ' + armsWord(a) + ' were simply still hanging on the wall. ' + x;
    if (G.peaceDigs && (x = G.peaceDigs(tie, how, won))) end += ' ' + x;         // who may dig where from now on: js/49-scarce.js
    S.wars.push({ id: w.id, name: w.name, base: w.base, a: tie.a, b: tie.b, by: w.by, since: w.since, until: S.tick, fights: w.fights.length, lost: w.lost, won: won ? won.id : null, row: r.id, with: w.with }); if (S.wars.length > 60) S.wars.shift();
    was = won ? null : freed(tie);                                              // a town that rose up and was not beaten is its own again
    tie.war = null; tie.row = null; tie.closed = false; tie.asked = G.inYears(6); S.warEnd = S.tick; tie.warmth = Math.round(G.clamp(tie.warmth, 18, 34)); tie.met = Math.max(1, tie.met);
    S.trips.slice().forEach(function (t) { if (t.why !== 'war' || !t.word || t.word.war !== w.id || t.st !== 'gather') return; crewOf(t).forEach(function (p) { p.leaving = null; p.at = null; disarm(p); }); S.trips.splice(S.trips.indexOf(t), 1); });
    G.log('peace', end + (was ? ' ' + was : ''), { who: who ? [who.id] : [], big: true });
    [a, b].forEach(function (t) { folkOf(t).forEach(function (p) { p.need.joy = Math.min(100, p.need.joy + 22); if (G.age(p) >= 16) G.bother(p, 'love', 6); }); });
    if (how === 'beaten') o.under = { to: won.id, since: S.tick, paid: S.tick, sour: 10 }; else if (how !== 'quiet' && how !== 'hush' && G.chance(0.6)) K.sign(tie, 'peace');
    G.emit('war', { tie: tie, what: 'peace', how: how, won: won, name: w.name });
  }

  /* ================================================================ one town under another */
  function freed(tie) {
    var out = ''; [G.town(tie.a), G.town(tie.b)].forEach(function (t) { if (t.under && (t.under.to === tie.a || t.under.to === tie.b)) { out = G.cap(low(t.name)) + ' decides for itself again.'; t.under = null; } }); return out;
  }
  G.underDaily = function () {
    var S = G.S, d = G.date();
    S.towns.forEach(function (t) {
      var u = t.under, o, tie, k, m, n = 0, trip, r;
      if (!u) return; o = G.byId(S.towns, u.to); if (!o) { t.under = null; return; } tie = G.tie(t, o); if (tie.war || tie.row) return;
      u.sour = G.clamp(u.sour + ((0.55 - K.kind(o)) * 0.9 + 0.45) * G.share(), 0, 100);
      if ((G.quarterOf ? G.quarterOf(t) : d.season) === 2 && G.since(u.paid) > 0.7) {                      // the cart in autumn
        trip = G.sendEnvoy(t, o, { k: 'cart' }); u.paid = S.tick;
        if (trip) { for (k in t.stock) { r = G.item(k); if (!r || !r.food || n >= 3) continue; m = Math.min(18, Math.floor(t.stock[k] * 0.3)); if (m < 3) continue; t.stock[k] -= m; trip.cargo[k] = m; n++; } trip.title = G.list(crewOf(trip).map(nameOf)) + ' with what is owed'; u.sour = Math.min(100, u.sour + 9); }
      }
      if (G.since(u.since) < 2.5) return;
      if (G.rare(0.012 + K.kind(o) * 0.02 + (o.rule && o.rule.kind === 'votes' ? 0.02 : 0))) {                                                    // somebody over there thinks about it
        t.under = null; K.warm(tie, 16); r = K.headOf(o);
        G.log('peace', o.rule && (o.rule.kind === 'votes' || o.rule.kind === 'council') ? G.cap(low(o.name)) + ' asked itself what it was still doing in ' + low(t.name) + ', and found no good answer. ' + G.cap(low(t.name)) + ' decides for itself again.' : (r ? r.name : 'Somebody') + ' said that ' + low(t.name) + ' has carried carts long enough. It decides for itself again.', { who: r ? [r.id] : [], big: true });
        G.emit('war', { tie: tie, what: 'free', town: t }); return;
      }
      if (u.sour > 55 && G.rare((u.sour - 45) / 900)) {
        r = tie.row = { id: 'free', text: G.cap(low(t.name)) + ' has carried enough carts to ' + low(o.name) + '. It wants to decide for itself again.', heat: 78, deep: 0.8, since: S.tick, n: { a: low(t.name), b: low(o.name), from: t.id } }; tie.closed = true; tie.asked = 0; K.warm(tie, -12);
        G.log('row', r.text, { who: [], big: true }); G.emit('row', { tie: tie });
      }
    });
  };
  /* If the quarrel over it is settled by talking, the town is free as well. */
  G.on('peace', function (e) { if (e && e.tie && !e.tie.war) { var line = e.was === 'free' ? freed(e.tie) : ''; if (line) G.log('peace', line, { who: [], big: true }); } });

  /* ================================================================ the switch */
  G.warsAllowed = function () { return !(G.S && G.S.noWar); };
  G.allowWars = function (yes) {
    var S = G.S; S.noWar = !yes; if (yes) { G.emit('war', { what: 'switch' }); return; }
    S.trips.forEach(function (t) { if (t.fight && !t.fight.over) finish(t, null); });
    wars().forEach(function (tie) { peace(tie, 'hush', null); });
    G.emit('war', { what: 'switch' });
  };
  G.on('loaded', function () { var S = G.S; if (!S) return; if (!Array.isArray(S.wars)) S.wars = []; });
  Object.assign(K.war, { decide: decide, declare: declare, NAME: NAME, AFTER: AFTER, called: called, hearty: hearty, bold: bold, rally: rally, namesOf: namesOf, armed: armed, fatal: fatal });       // for js/49-warpath.js and js/49-meeting.js
  G._war = { equip: equip, armed: armed, armsWord: armsWord, span: span };      // js/49-feuds.js fights with the same weapons, and counts time in the same words
})();
