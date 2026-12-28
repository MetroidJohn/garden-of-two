/* Garden of Two — knowledge of their own. What one town has found out, another may never have heard of. Every town keeps a book of what can be made there
   (town.known), and while a town's people live their tick G.S.known is that book: js/40-mind.js opens it, just as it does with the stores.

   In a town, too, nobody can do a thing only because somebody else can. What is new is known to whoever made it and to those who lent a hand (known[id].who).
   They show it to their children, to friends and to whoever has the same trade, and after some years it is simply what people do. If the last one who can do it
   is gone before that, it is forgotten there. What is standing around stays until it breaks. The first simple things, food, clothes and whatever half of their
   other things rest on are never forgotten: somebody had always watched.

   From town to town it travels as such things do: in the heads of families who leave, with traders who look around and ask, with goods that somebody takes apart
   on a table, along an open road, within one country, and sometimes behind a war band. A town can only learn what it has the parts and the learning for. Not
   everybody likes to tell. And now and then somebody invents what has been standing two valleys away for nine years.

   Saved, all plain data:
     town.known   {id: {tick, by, byName, n: how many were made here, how: 'made' | 'brought' | 'learned' | 'taken', from: town id, who: [person ids] while only few can do it}}
     town.odd     {id: {from: town id | null, tick, how, seen}}     things that are there and that nobody here can make
     town.lost    {id: {tick, by, byName}}                          what was forgotten, and who took it along
     town.shelved, town.nextIdea, town.nextOwn                      ideas put aside, and the two clocks for new ones, on the calendar
     S.firsts     {id: {tick, by, byName, n: how many there were in all, town}}        the first time anywhere
     trip.eye     {id, from, hush, asked}                           what somebody on a journey cannot stop looking at
     p.hails      the town somebody belonged to this morning: this is how it is noticed that they have moved */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY;
  var FEW = 6;                                                                // where so few grown people live, everybody sees what the others do
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function low(t) { return String((t && t.name) || 'somewhere').replace(/^The /, 'the '); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function law(id, t) { return !!(G.law && G.law(id, t)); }
  function custom(own, t, x) { return !!(G.custom && G.custom(own, t, x)); }
  function at(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? '' : o[k]; }).replace(/(^|[.!?\u201d] )the /g, '$1The '); }
  function count(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function span(tick) { var n = G.since(tick); return n < 0.4 ? 'some weeks' : n < 0.85 ? 'some months' : n < 1.6 ? 'a year' : count(Math.round(n)) + ' years'; }
  /* The town somebody belongs to, also while they are on the road or a guest somewhere. */
  function homeOf(p) { var q = (p.at || p.guest) && G.trip ? G.trip(p.at || p.guest) : null; return q ? q.home : p.town; }
  G.homeTown = function (p) { return town(homeOf(p)) || G.S.towns[0]; };
  function ours(t, least) { return G.S.people.filter(function (p) { return homeOf(p) === t.id && G.age(p) >= least; }); }
  function athome(p, t) { return p.town === t.id && !p.at && !p.guest; }

  /* What everybody in a town can do as soon as one of them can: what two hands and a fire can do, what is eaten, what keeps the cold out, and the field that feeds them. */
  var PLAIN = {}; 'field hut pen pot hoe sickle quern net fish_trap flour yarn cloth leather spindle'.split(' ').forEach(function (k) { PLAIN[k] = 1; });
  function plain(it) { return (it.from !== 'them' && (it.era < 2 || it.kind === 'wear')) || it.kind === 'food' || !!PLAIN[it.id]; }
  var HAND = { place: 'build', home: 'build', works: 'build', food: 'cook' };
  function skillOf(it) { return HAND[it.kind] || 'craft'; }
  var USE = { hunt: 'hunt', fish: 'fish', farm: 'farm', reap: 'farm', mine: 'gather', chop: 'gather' }, FOR = { health: 'care', joy: 'art', learn: 'study', food: 'farm', carry: 'gather' };
  /* Whose business a thing is: of those who make it, and of those who live by it. */
  function concerns(it, trade) { var r; if (skillOf(it) === trade || FOR[it.want] === trade) return true; for (r in it.tool) if (USE[r] === trade) return true; return false; }

  /* ================================================================ asking: who knows what */
  G.knows = function (t, id) { var k = (t && t.known) || G.S.known; return !!(k && k[id]); };
  G.firstOf = function (id) { return (G.S.firsts || {})[id] || null; };
  G._.whoKnows = function (id) { return (G.S.towns || []).filter(function (t) { return !!(t.known && t.known[id]); }); };
  G.eraOf = function (t) { var e = G.ERAS[0], i; for (i = 1; i < G.ERAS.length; i++) if (G.knows(t, G.ERAS[i].by)) e = G.ERAS[i]; return e; };
  /* What no other town knows, newest first. As long as there is only one town, there is nobody to compare with. */
  G.onlyHere = function (t) {
    var others = (G.S.towns || []).filter(function (o) { return o !== t && o.known; }), out = [], k; if (!others.length || !t || !t.known) return out;
    for (k in t.known) if (!others.some(function (o) { return o.known[k]; })) out.push(k);
    return out.sort(function (a, b) { return t.known[b].tick - t.known[a].tick; });
  };
  var few = new WeakMap(); G.on('patched', function () { few = new WeakMap(); });                                                   // town -> the things only some there can make. Worked out again whenever that changes
  function fewIn(t) { var l = few.get(t), k; if (!l) { l = []; for (k in t.known) if (t.known[k].who) l.push(k); few.set(t, l); } return l; }
  /* What this person can make and at most two others can, the rarest first. */
  G.skillsOf = function (p) {
    var t = p && p.died === undefined ? town(homeOf(p)) : null, k; if (!t || !t.known) return []; k = t.known;
    return fewIn(t).filter(function (id) { var w = k[id].who; return w && w.length < 4 && w.indexOf(p.id) >= 0; }).sort(function (a, b) { return k[a].who.length - k[b].who.length || k[b].tick - k[a].tick; });
  };
  /* Can this person make one, here and now? A guest can only do what is known at home, too. */
  G.canMake = function (p, id) {
    var e = G.S.known[id], h; if (!e) return false;
    if (p.guest) { h = town(homeOf(p)); e = h && h.known && h.known[id]; if (!e) return false; }
    return !e.who || e.who.indexOf(p.id) >= 0;
  };
  /* Is there anybody at home in the town being looked after who can? */
  G.someCan = function (id) { var e = G.S.known[id]; return !!e && (!e.who || G.folk().some(function (p) { return !p.guest && e.who.indexOf(p.id) >= 0; })); };
  /* One more has been made here. True if it is the first one this town has made itself. */
  G.tally = function (id, n) { var e = G.S.known[id], f = G.firstOf(id), first; if (f) f.n += n; if (!e) return false; first = !e.n; e.n += n; return first; };

  /* Has this town the parts and the learning for it? Asked in the town that would like to know. Gives back the first thing that is missing, or null. */
  function have(id) { return G.RAW[id] ? G.gettable(id) || (G.S.stock[id] || 0) > 0 : !!G.S.known[id]; }
  function lacks(id) {
    var it = G.item(id), k, i, ids; if (!it) return id;
    for (i = 0; i < it.needs.length; i++) if (!have(it.needs[i])) return it.needs[i];
    if (it.at && !have(it.at)) return it.at;
    for (i = 0; i < it.with.length; i++) if (!have(it.with[i]) && !(G.S.stock[it.with[i]] > 0)) return it.with[i];
    for (k in it.uses) { ids = G.either(k); if (!ids.some(have)) return ids[0]; }
    return (it.on === 'coast' || it.on === 'sea') && !(G.coast && G.coast()) ? 'sea' : null;
  }

  /* ================================================================ a book for every town */
  /* The first town of a world begins with what the world knows, which is nothing. One that somebody has founded without telling us knows what its people knew at home. */
  G.startKnowing = function (t) {
    var S = G.S, from; S.firsts = S.firsts || {};
    if (t === S.towns[0] || !S.towns.length) { t.known = S.known || {}; t.shelved = S.shelved || {}; t.nextIdea = S.nextIdea === undefined ? 130 : S.nextIdea; t.nextOwn = S.nextOwn === undefined ? DAY * 3 : S.nextOwn; return; }
    from = town(t.from) || (t.left && town(t.left.from)) || S.towns[0]; if (!from.known) G.startKnowing(from);
    G.takeAlong(t, from, S.people.filter(function (p) { return p.town === t.id; }));
  };
  /* Those who leave to found a town take along what is known at home, except for what nobody among them can do. What only they could do is gone from home. */
  G.takeAlong = function (t, home, crew) {
    var S = G.S, ids = crew.map(function (p) { return p.id; }), k, e, mine, b = crew[0], i = S.towns.indexOf(t); t.known = {}; t.shelved = {}; t.odd = {};
    function goes(id) { return ids.indexOf(id) >= 0; }
    function stays(id) { return ids.indexOf(id) < 0; }
    for (k in home.known) {
      e = home.known[k]; mine = e.who ? e.who.filter(goes) : null; if (mine && !mine.length) continue;
      b = mine ? person(mine[0]) || b : crew[0] || null; t.known[k] = { tick: S.tick, by: b ? b.id : e.by, byName: b ? b.name : e.byName, n: 0, how: 'brought', from: home.id };
      if (mine) t.known[k].who = mine;
    }
    t.nextIdea = Math.round(G.inYears(0.5 + (i % 4) * 0.15)); t.nextOwn = Math.round(G.inYears(0.8 + (i % 3) * 0.2)); crew.forEach(function (p) { p.hails = t.id; }); few.delete(t);
    fewIn(home).slice().forEach(function (k) {
      var e = home.known[k], was = e.who.filter(goes); if (!was.length) return; e.who = e.who.filter(stays);
      if (!e.who.length) leftBehind(home, k, person(was[0]) || crew[0], 'left', ids);
    });
  };
  /* A world from the time when everybody knew everything at once: every town gets the whole book. o: the world that is being opened. */
  G.adoptKnowing = function (o) {
    var all = o.known || {}, k, e; function has(list, id) { return G.byId(list, id); }
    function birthplace(e) { var q = has(o.people, e.by) || has(o.gone, e.by), t = q && has(o.towns, q.town), n = 0; while (t && t.founded > e.tick && n++ < 9) t = has(o.towns, t.from); return t || o.towns[0]; }
    if (!o.firsts) {
      o.firsts = {}; o.towns.forEach(function (t) { for (k in t.known || {}) if (!all[k] || all[k].tick > t.known[k].tick) all[k] = t.known[k]; });
      for (k in all) { e = all[k]; o.firsts[k] = { tick: e.tick, by: e.by, byName: e.byName, n: e.n || 1, town: birthplace(e).id }; }
    }
    o.towns.forEach(function (t, i) {
      var k, e, from, own, late, b = G.byId(o.people.concat(o.gone), (t.founders || [])[0]);
      if (!t.shelved) t.shelved = Object.assign({}, o.shelved);
      if (t.nextIdea === undefined) { t.nextIdea = Math.round((o.nextIdea || G.cal()) + i * 0.2 * DAY * C.YEAR); t.nextOwn = Math.round((o.nextOwn || G.cal()) + i * 0.3 * DAY * C.YEAR); }
      if (t.known) return; t.known = {};
      for (k in all) {
        e = all[k]; from = o.firsts[k].town; own = from === t.id; late = !own && t.founded > e.tick;
        t.known[k] = { tick: late ? t.founded : e.tick, by: late && b ? b.id : e.by, byName: late && b ? b.name : e.byName, n: own || i === 0 ? e.n || 1 : (t.stock[k] || 0) + o.builds.filter(function (q) { return q.town === t.id && q.k === k; }).length, how: own ? 'made' : late ? 'brought' : 'learned' };
        if (!own) t.known[k].from = from; if (!t.known[k].n && (G.item(k) || {}).kind === 'works') t.known[k].n = 1;         // they have walked on it for years
      }
    });
    o.known = o.towns[0].known; o.shelved = o.towns[0].shelved; delete o.nextIdea; delete o.nextOwn;
  };

  /* ================================================================ in one town: from one pair of hands to the next */
  function words(t, id, p, more) {
    var it = G.item(id), f = p && p.sex === 'f', o = town((more || {}).from), w = { h: low(t), p: p ? p.name : 'Somebody', he: f ? 'she' : 'he', his: f ? 'her' : 'his', him: f ? 'her' : 'him', a: G.an(id), the: G.the(id), make: skillOf(it) === 'build' && it.kind !== 'works' ? 'build' : it.kind === 'food' ? 'cook' : 'make' }; w.makes = w.make + 's';
    w.H = G.cap(w.h); w.The = G.cap(w.the); if (o) { w.o = low(o); w.O = G.cap(w.o); w.of = ' from ' + w.o; } else w.of = '';
    return Object.assign(w, more, { from: undefined });
  }
  function common(t, id) { delete t.known[id].who; few.delete(t); }
  var CAN = ['Knows how to {make} {a} now. {q} showed it three times and sighed twice.', 'Can {make} {a} without help now. {q} looked away on purpose.', '{q} let go today, and it held. Knows how to {make} {a} now.'];
  function show(t, p, q, id) {
    var e = t.known[id]; if (!e || !e.who || e.who.indexOf(q.id) >= 0) return; e.who.push(q.id); G.bond(p, q, 1.5);
    if (G.age(q) >= 12 && G.note && G.chance(0.3)) G.note(q, 'feeling', id, fill(G.pick(CAN), words(t, id, q, { q: p.name })), '', null);
  }
  /* Who learns it next: children, friends, whoever has the same trade. not: ids that cannot be meant. */
  function pupil(t, p, id, not) {
    var it = G.item(id), k = skillOf(it), best = null, top = -1e9;
    G.S.people.forEach(function (q) {
      var a, s; if (q === p || homeOf(q) !== t.id || not.indexOf(q.id) >= 0 || (a = G.age(q)) < 12) return;
      s = (p.bond && p.bond[q.id] || 0) * 0.6 + (q.mom === p.id || q.dad === p.id ? 34 : p.mate === q.id ? 24 : 0) + (q.trade && concerns(it, q.trade) ? 24 : 0) + (q.skill[k] || 0) * 0.2 + q.trait.curious * 14 - (a > 60 ? 24 : 0) + G.rnd() * 30;
      if (s > top) { top = s; best = q; }
    });
    return best;
  }
  /* Once a day. Of everything only few can do, somebody may show it to one more; and after some years, or when a good part of them can, nobody remembers that it was ever hard. */
  function teachDay(t) {
    var n = ours(t, 12).length, most = Math.max(3, Math.round(n * 0.3)), pull = (law('school', t) ? 1.3 : 1) * (law('books', t) ? 1.35 : 1) * (custom('teach', t) ? 1.6 : 1) * (law('own', t) ? 0.65 : 1) * (G.built('school').length ? 1.2 : 1) * (G.built('library').length ? 1.15 : 1);
    fewIn(t).slice().forEach(function (id) {
      var e = t.known[id], it = G.item(id), by = person(e.by), proud = by && G.idealsOf && G.idealsOf(by).own > 40, p, q, l;
      e.who = e.who.filter(function (k) { var q = person(k); return q && homeOf(q) === t.id; });
      if (!it || n < FEW || !e.who.length || e.who.length >= most || G.since(e.tick) > (it.from === 'them' ? 9 : 6.5) / pull * (proud ? 1.3 : 1) * (e.who.length < 2 ? 1.6 : 1)) { common(t, id); return; }
      if (!G.rare(0.06 * pull * (custom('teach', t, id) ? 2.5 : 1) * (proud ? 0.6 : 1))) return;
      l = e.who.map(person).filter(function (q) { return athome(q, t) && !q.sick && G.age(q) >= 12; }); p = l.length ? G.pick(l) : null; q = p && pupil(t, p, id, e.who); if (q) show(t, p, q, id);
    });
  }
  /* Whoever lent a hand has seen how it is done. */
  /* A master of the trade needs nobody to be shown: one look inside, and they can do it, too. */
  var APART = ['Took {a} apart on the bench, looked for a long time, and put it back together. Knows how to {make} one now.', 'Turned {a} over and over until it gave up its secret. Can {make} one now.', 'Never made {a} before. Looked at one from below, and said: ah.'];
  G.figuredOut = function (p, id) {
    var t = G.hereTown(), e = t && t.known && t.known[id]; if (!e || !e.who || p.guest || e.who.indexOf(p.id) >= 0) return; e.who.push(p.id); few.delete(t);
    if (G.note) G.note(p, 'feeling', id, fill(G.pick(APART), words(t, id, p, { q: p.name })), '', null);
  };
  G.lentHand = function (id, crew) { var e = G.S.known[id]; if (e && e.who) crew.forEach(function (q) { if (!q.guest && G.age(q) >= 10 && e.who.indexOf(q.id) < 0 && G.chance(0.5)) e.who.push(q.id); }); };
  /* Two of them talk, and one has something to show; or somebody from elsewhere looks at a thing and asks. js/45-talk.js wants to know. */
  G.craftTalk = function (p, q) {
    var t = G.hereTown(), l, id, it, eye, trip; if (!t || !t.known || G.age(p) < 14) return null;
    if (p.guest) {
      trip = G.trip(p.guest); eye = trip && trip.eye; if (!eye || eye.asked || eye.from !== t.id || q.guest || G.age(q) < 14 || !G.item(eye.id)) return null;
      return { topic: eye.hush ? 'hush' : 'how', w: 13, slots: { thing: lower(G.nameOf(eye.id)).replace(/^the /, ''), athing: G.an(eye.id), town: low(t) }, after: function () { eye.asked = p.id; if (!eye.hush) G.bond(p, q, 3); } };
    }
    if (q.guest || G.age(q) < 10 || !G.chance(0.4)) return null;
    l = fewIn(t).filter(function (k) { var w = t.known[k].who; return w && w.indexOf(p.id) >= 0 && w.indexOf(q.id) < 0 && G.item(k).with.length; }); if (!l.length) return null;
    id = G.pick(l); it = G.item(id);
    return { topic: 'teach', w: 6.5, slots: { thing: lower(it.name).replace(/^the /, ''), athing: G.an(id), part: lower(G.nameOf(G.either(Object.keys(it.uses)[0])[0], 2)), tool: lower(G.nameOf(it.with[0])).replace(/^the /, '') }, after: function () { if (G.rare(0.2)) show(t, p, q, id); } };
  };

  /* ---- forgetting ---- */
  function rests(it, id) { return !!it && (it.at === id || it.with.indexOf(id) >= 0 || it.needs.indexOf(id) >= 0 || Object.keys(it.uses).some(function (k) { return G.either(k).indexOf(id) >= 0; })); }
  /* Much of what they have or could have rests on it, or an age began with it: there is always somebody who had watched. */
  function holds(t, id) { var n = 0, all = 0, k, it = G.item(id); if (it.kind === 'works' || (it.opens || []).length || G.ERAS.some(function (e) { return e.by === id; })) return true; for (k in G.INV) if (rests(G.INV[k], id)) { if (++all > 5 || (t.known[k] && ++n > 2)) return true; } return false; }
  var LOST = {
    died: ['{q} was the only one in {h} who knew how to {make} {a}. Somebody had always meant to ask.', 'Nobody in {h} can {make} {a} anymore. {q} could, and had always said that there was plenty of time to learn it.', 'How to {make} {a}: that is gone from {h} now, together with {q}.{rest}', 'They looked through everything that {q} had left behind in {h}, and found no word about how to {make} {a}.'],
    left: ['{q} took it along without meaning to: nobody who stayed in {h} knows how to {make} {a}.', 'Somebody in {h} wished for {a}, and they looked at each other. Only {q} had ever known how, and {q} does not live here anymore.', 'Since {q} left {h}, nobody there knows how to {make} {a}. They had not noticed that it was only {q}.{rest}', '{q} had shown everybody in {h} everything, except how to {make} {a}. Nobody had asked.']
  }, WATCHED = ['Had only ever watched {q} {make} {a}. Did it alone today. It came out crooked, but it came out.', '{q} used to say: watch my hands. Watched them long enough. Can {make} {a} alone now.', 'Somebody has to know how to {make} {a}, now that {q} is not here to do it. Tried until it was dark.'];
  function lose(t, id, q, how) {
    var S = G.S, left, w; delete t.known[id]; (t.lost = t.lost || {})[id] = { tick: S.tick, by: q ? q.id : null, byName: q ? q.name : 'Somebody' }; few.delete(t);
    at(t, function () {
      G.setProjects(S.projects.filter(function (pr) {                          // what they had begun to build stays a heap of parts
        var k, b; if (pr.what !== id || pr.first) return true; for (k in pr.have) G.addStock(G.either(k)[0], pr.have[k]); b = pr.site && G.byId(S.builds, pr.site); if (b) G.takeDown(b.id); return false;
      }));
      left = (S.stock[id] || 0) + G.built(id).length; if (left) (t.odd = t.odd || {})[id] = { from: t.id, tick: S.tick, how: 'lost' }; G.knowledgeChanged();
    });
    w = words(t, id, q, { q: q ? q.name : 'Somebody', rest: left ? (G.item(id).w ? ' What stands there will have to last.' : ' What there is will have to last.') : '' });
    G.log('lost', G.cap(fill(G.pick(LOST[how] || LOST.died), w)), { who: q ? [q.id] : [], what: id, big: !!G.INV[id] }); G.emit('lost', { town: t, id: id, who: q ? q.id : null, how: how });
  }
  /* The last one who could do it is not here anymore. Now and then somebody had watched for long enough. */
  function leftBehind(t, id, p, how, not) {
    var e = t.known[id], q = pupil(t, p, id, not || []); if (!q) { common(t, id); return; }
    if (G.writtenDown && !holds(t, id) && G.writtenDown(t, id, p)) { common(t, id); return; }          // it is in the big book: js/50-things.js
    if (!holds(t, id) && !G.chance(how === 'died' ? 0.15 : 0.4)) { lose(t, id, p, how); return; }
    e.who = [q.id]; if (G.note) G.note(q, 'feeling', id, fill(G.pick(WATCHED), words(t, id, q, { q: p.name })), '', null);
  }
  function goneFrom(t, p, how) {
    fewIn(t).slice().forEach(function (id) { var e = t.known[id]; if (!e || !e.who || e.who.indexOf(p.id) < 0) return; e.who = e.who.filter(function (k) { return k !== p.id; }); if (!e.who.length) leftBehind(t, id, p, how); });
  }
  G.on('death', function (e) { var p = e && e.p, t = p && town(homeOf(p)); if (t && t.known) goneFrom(t, p, 'died'); });

  /* ================================================================ something is made for the first time here */
  var AGAIN = ['In {o} they have known how for {years}. Nobody has told {p}.', '{q} had the same idea in {o}, {years} ago. {p} has never heard of {q}.', '{p} is proud of it, and rightly so. So was {q} in {o}, {years} ago.', '{o} could have told {h} how it is done. Nobody had asked.', 'There is a story in {h} now about how {p} thought of it. In {o} they have had one just like it for {years}.', '{Years} after {q} in {o}, and without knowing it.',
    'It took three tries. {q} in {o} had needed four, {years} ago.', 'Everybody came to look. In {o} nobody has looked twice at one for {years}.'],
    ONCE = ['{p} has worked out again how to {make} {a}. Nobody in {h} had known since {q}.', '{h} had known it once, in the days of {q}. {p} knows how to {make} {a} now, and this time three others are watching.'],
    APART = ['{p} took the last one in {h} apart, very carefully, to see how {q} had done it. They can {make} {a} again.'];
  function first(it, p, t) { return p.name + (it.kind === 'food' ? ' cooked' : it.w ? ' built' : ' made') + ' the first ' + lower(it.name).replace(/^the /, '') + ' in ' + low(t) + '.'; }
  /* Whoever had this idea will soon know whether it helped (js/35-brain.js). */
  function tried(t, id) { G.S.trials.forEach(function (q) { var p = q.id === id && !q.made && person(q.p); if (p && homeOf(p) === t.id) q.made = G.S.tick; }); }
  function unique(l) { return l.filter(function (x, i) { return x !== undefined && l.indexOf(x) === i; }); }
  /* js/40-mind.js: it is finished, and nobody here had known how. Writes it down, and says what there is to say about it, or gives an empty text for the usual words. */
  G.firstHere = function (it, maker, helpers, n) {
    var S = G.S, t = G.hereTown(), f = G.firstOf(it.id), odd = t.odd && t.odd[it.id], lost = t.lost && t.lost[it.id], o, e, w, out = { again: !!f, big: !f, text: '', kind: 'new' };
    e = S.known[it.id] = { tick: S.tick, by: maker.id, byName: maker.name, n: n, how: 'made' };
    if (!plain(it) && ours(t, 12).length >= FEW) { e.who = unique([maker].concat(helpers).filter(function (q) { return G.age(q) >= 10 && !q.guest; }).map(function (q) { return q.id; })); if (!e.who.length) delete e.who; }
    if (f) f.n += n; else (S.firsts = S.firsts || {})[it.id] = { tick: S.tick, by: maker.id, byName: maker.name, n: n, town: t.id };
    few.delete(t); tried(t, it.id); if (odd) delete t.odd[it.id]; if (lost) delete t.lost[it.id]; if (!f) return out;
    o = town(f.town); w = words(t, it.id, maker, { from: f.town, q: f.byName, years: span(f.tick), Years: G.cap(span(f.tick)) });
    if (lost) { w.q = lost.byName; out.text = fill(G.pick(odd && !it.w ? APART : ONCE), w); }
    else if (odd && town(odd.from) && odd.from !== t.id) { e.how = odd.how === 'taken' ? 'taken' : 'learned'; e.from = odd.from; w = words(t, it.id, maker, { from: odd.from, years: span(odd.tick) }); out.text = fill(G.pick(LEARN[odd.how === 'taken' ? 'taken' : 'study']), w); out.kind = 'learn'; out.from = town(odd.from); }
    else out.text = first(it, maker, t) + (o && o !== t && f.by !== maker.id && G.chance(0.6) ? ' ' + fill(G.pick(it.w ? AGAIN : AGAIN.slice(0, -1)), w) : '');
    out.text = G.cap(out.text); return out;
  };

  /* ================================================================ from town to town */
  var LEARN = {
    seen: ['{p} watched somebody in {o} make {a}, and practiced it in the air all the way home. {h} knows how it is done now.', '{p} came back from {o} and asked everybody to sit down. It took until supper, and then {h} knew how to make {a}.', 'In {o} nobody looks twice at {a}. {p} looked for a whole afternoon, and now they know in {h} how it is done.'],
    seenW: ['{p} paced out {the} in {o}, step by step, and nobody there wondered why. {h} could build one now.', '{p} came home from {o} and drew it in the sand, again and again, until the others saw it, too: {a}.', 'There is {a} in {o}. {p} walked around it until somebody asked whether everything was all right. {h} knows how one is built now.'],
    guest: ['The visitors from {o} stayed for supper, and after supper {p} knew how to make {a}.', '{p} asked the guests from {o} so many questions about {a} that in the end one of them got up and simply showed it.', 'Somebody from {o} left {h} with a full stomach, and left something there as well: {p} knows how to make {a} now.'],
    guestW: ['Somebody from {o} explained {a} to {p} with four spoons and a bowl. {h} could build one now.', 'The guests from {o} said that at home they have {a}. {p} did not go to bed before {he} knew how one is built.', '{p} asked somebody from {o} how they build {a} there. By midnight half of {h} was standing around the table.'],
    friend: ['{o} does not keep such things from its friends. Somebody came over and showed {p} how they {make} {a}.', 'It came along the road from {o}, like so much else: how to {make} {a}. {p} was the first in {h} to get it right.', '{p} had asked in {o} how they {make} {a}. The answer was long, and all of it was true.',
      'Word came from {o} of how to {make} {a}. By the time it reached {p}, two steps had gone missing, and {he} found both of them.', '{p} has a friend in {o}, the friend has a brother, and the brother knows how to {make} {a}. Now {h} does, too.', '{h} had very nearly thought of it alone. Then somebody from {o} said how one {makes} {a}, and {p} said: of course.'],
    study: ['{p} took {the}{of} apart to see how that works. One piece was left over, and it works anyway. They can make {a} in {h} now.', '{The}{of} had stood on a shelf in {h} for {years}. {p} understood it at last, on the way to somewhere else.', '{p} has looked at {the}{of} for long enough. {h} knows how to make {a} now.', 'A child in {h} asked what is inside {the}{of}. {p} did not know, and went to look. Now they can make {a} there, too.', '{p} made a bad copy of {the}{of}, then a worse one, and then a good one.', '{The}{of} fell down in {h} one evening. By morning {p} knew how to make {a}.'],
    taken: ['{The}{of} had come home together with the spears. {p} has found out how to make {a}, and nobody has written to say thank you.', '{p} has worked out how they make {a} in {o}. Nobody had asked {o}, neither now nor then.'],
    brought: ['{p} used to live in {o}, and in {o} they know how to {make} {a}. Now they know it in {h} as well.', 'Somebody in {h} wished for {a}. {p}, who comes from {o}, said: oh, that, and rolled up {his} sleeves.'],
    works: ['{p} has seen it in {o}, and now they know in {h} how it is done, too: {a}.', 'In {o} they have {a}. {p} asked how one goes about it, and wrote nothing down, and forgot nothing.', 'Whoever comes home from {o} talks about it: {a}. {p} went to see how it is done, and now {h} knows.']
  };
  var STANDS = ['Asked everybody how one makes {a}. Everybody asked back what it is.', 'Dusted {the}{of} again. It is beautiful, and nobody here could make another.', 'Turned {the}{of} over and over today. One would need {x} for that, and nobody here knows the first thing about it.', 'Turned {the}{of} over and over today. One would need {x} for that, and there is none anywhere near.'];
  /* {id} is known in t from now on, because somebody there has learned it from another town. how: 'brought' | 'learned' | 'taken', by: who understood it, way: which words.
     Gives back the entry, or null when they know it already or could not do anything with it. */
  G.learnFrom = function (t, from, id, how, by, way) {
    var S = G.S, it = G.item(id); if (!it || it.kind === 'raw' || !t) return null; if (!t.known) G.startKnowing(t); if (t.known[id]) return null; from = typeof from === 'object' ? from : town(from);
    return at(t, function () {
      var was = G.eraOf(t).id, e, done; if (lacks(id)) return null; by = by || clever(t, it) || null;
      e = t.known[id] = { tick: S.tick, by: by ? by.id : null, byName: by ? by.name : 'Somebody', n: 0, how: how || 'learned' }; if (from) e.from = from.id;
      if (by && !plain(it) && ours(t, 12).length >= FEW) e.who = [by.id];
      if (!S.firsts[id]) S.firsts[id] = { tick: S.tick, by: e.by, byName: e.byName, n: 0, town: from ? from.id : t.id };
      if (t.odd) delete t.odd[id]; if (t.lost) delete t.lost[id];
      S.projects.forEach(function (pr) { var q; if (pr.what !== id || !pr.first) return; pr.first = false; q = person(pr.by); if (q && q.idea === pr.id) q.idea = null; if (e.who) S.people.forEach(function (k) { if ((k === q || (k.act && k.act.project === pr.id)) && homeOf(k) === t.id && e.who.indexOf(k.id) < 0) e.who.push(k.id); }); });      // somebody was just about to find out alone
      tried(t, id);
      S.asks = S.asks.filter(function (q) { var p = person(q.who); return !p || homeOf(p) !== t.id || q.answer || q.want !== it.want; });
      few.delete(t); G.knowledgeChanged(); done = G.eraOf(t); tell(t, from, id, e.how, by, way, done.id > was ? done : null); if (from && how !== 'brought') heard(from, t, id, how);
      G.emit('learn', { town: t, from: from, id: id, how: e.how, by: by }); return e;
    });
  };
  /* Whoever thought of it hears that others make it now, too. Some are proud of that, and some would rather have been asked. */
  var PROUD = ['They make {a} in {h} now, too. Walked around all day with that, and told nobody in particular.', 'Heard that in {h} they know how to {make} {a} now. Hopes that they are as careful with it.'],
    SORE = ['They make {a} in {h} now. Nobody asked.', 'Has seen what they make in {h}: {a}, or something like it. It was a bad copy, and it cost less.'];
  function heard(from, t, id, how) {
    var e = from && from.known && from.known[id], p = e && e.how === 'made' ? person(e.by) : null, sore; if (!p || !athome(p, from) || G.age(p) < 14) return;
    sore = (G.idealsOf ? G.idealsOf(p).own / 100 : 0) - p.trait.kind + 0.5 + (how === 'taken' ? 0.8 : 0) > 0.1;
    if (sore) { G.bother(p, 'craft', 22); if (G.sway) { G.sway(p, 'own', 4); G.sway(p, 'open', -4); } } else p.need.joy = Math.min(100, p.need.joy + 12);
    if (G.note && G.chance(0.5)) G.note(p, 'feeling', id, fill(G.pick(sore ? SORE : PROUD), words(t, id, p)), '', null);
  }
  /* Most of it is only worth a thought; what stands on its own feet, and what has not happened for a while, goes into the story. */
  var since = null;                                                           // how long the thing had been standing there before somebody understood it
  function tell(t, from, id, how, by, way, era) {
    var S = G.S, it = G.item(id), f = G.firstOf(id), key = it.kind === 'works' ? 'works' : way || (how === 'taken' ? 'taken' : how === 'brought' ? 'brought' : 'friend'), w, text, quiet;
    if (it.w && (key === 'seen' || key === 'guest')) key += 'W'; if (!from) key = 'study';
    w = words(t, id, by, { from: from ? from.id : null, years: since === null ? '' : span(since) }); text = G.cap(fill(G.pick(LEARN[key].filter(function (l) { return since !== null || l.indexOf('{years}') < 0; })), w));
    quiet = !era && (it.from === 'them' || it.era < 2 || G.since(t.told === undefined ? -1e9 : t.told) < (it.w ? 0.35 : 0.9) * Math.max(1, S.towns.length / 2.5));
    if (quiet) { if (by && G.note && G.chance(0.5)) G.note(by, 'feeling', id, 'Knows how to ' + w.make + ' ' + w.a + ' now' + (from ? ', the way they do it in ' + w.o : '') + '.', '', null); return; }
    t.told = S.tick; G.log('learn', text, { who: by ? [by.id] : [], what: id });
    if (era) G.log('era', G.cap(low({ name: era.name })) + ' has reached ' + w.h + (f && town(f.town) && f.town !== t.id ? (G.since(f.tick) < 1 ? ', in the same year as ' + low(town(f.town)) : ', ' + span(f.tick) + ' after ' + low(town(f.town))) : '') + '.', { who: by ? [by.id] : [], what: id });
  }
  /* Whoever has the best chance to understand a thing. */
  function clever(t, it) {
    var best = null, top = -1e9, k = skillOf(it);
    G.S.people.forEach(function (p) { var s; if (!athome(p, t) || p.sick || G.age(p) < 14) return; s = p.trait.curious * 40 + (p.skill[k] || 0) * 0.5 + (p.skill.study || 0) * 0.3 + G.rnd() * 25; if (s > top) { top = s; best = p; } }); return best;
  }

  /* ---- who tells whom ---- */
  function pact(tie, id) { return !!tie && tie.pacts.some(function (p) { return p.id === id; }); }
  function sameRealm(a, b) { var r = G.realmOf && G.realmOf(a), q = r && G.realmOf(b); return !!q && q.id === r.id; }
  function sameBloc(a, b) { var l = (G.blocsOf && G.blocsOf(a)) || [], m = l.length ? G.blocsOf(b) || [] : [], g = G.S.league; return m.some(function (q) { return l.some(function (r) { return r.id === q.id; }); }) || (!!g && g.towns.indexOf(a.id) >= 0 && g.towns.indexOf(b.id) >= 0); }
  /* How readily those of one town show those of another how a thing is made, 0..1. */
  function opens(o, t) {
    var tie = G.tie ? G.tie(o, t) : null, one = sameRealm(o, t), v;
    if (o.under && o.under.to === t.id) return 0.85;                          // whoever decides for a town can also ask it
    if (tie && (tie.war || tie.closed)) return 0;
    v = one ? 0.95 : (0.3 + (tie ? tie.warmth : 50) / 220) * (sameBloc(o, t) ? 1.25 : 1); if (tie && tie.row) v *= 0.4;
    if (law('secret', o)) v *= one ? 0.5 : 0.07; if (law('shut', o) && !one) v *= 0.3; if (law('own', o)) v *= 0.7; if (law('open', o)) v *= 1.15; if (law('guests', o)) v *= 1.1;
    if (G.spirit && !one) v *= 1 - G.clamp(G.spirit(o).own, 0, 60) / 170;      // proud people keep it to themselves
    return Math.min(1, v);
  }
  /* What goes to and fro between two towns without anybody making a journey for it, as a chance in a leap of days. */
  function contact(t, o) {
    var tie = G.tie ? G.tie(o, t) : null, n = (pact(tie, 'trade') ? 0.045 : 0) + (pact(tie, 'road') ? 0.055 : 0) + (sameRealm(t, o) ? 0.13 : 0) + (sameBloc(t, o) ? 0.055 : 0) + (o.under && o.under.to === t.id ? 0.08 : 0);
    function both(id) { return G.knows(t, id) && G.knows(o, id); }
    if (both('telephone')) n += 0.015; if (both('internet')) n += 0.06; return n * (1 + (both('book') ? 0.15 : 0) + (both('telegraph') ? 0.25 : 0) + (both('radio') ? 0.25 : 0));
  }
  /* What one town could learn from another: known there, unknown here, and within reach. Asked in the town that would learn it. */
  function news(o, t) {
    var out = [], k, it, danger = G.threatened && G.S.wars && G.threatened(t);
    for (k in o.known) { if (t.known[k]) continue; it = G.item(k); if (it && it.kind !== 'raw' && !it.more && (!it.war || danger) && !lacks(k)) out.push(k); } return out;
  }
  /* The simplest is seen first. What somebody over there has thought up for themselves is looked at with a smile, and seldom copied: then it is null. */
  function choose(list) {
    var from = 9, sum = 0, w, r, i; if (!list.length) return null; list.forEach(function (k) { from = Math.min(from, G.item(k).era); }); w = list.map(function (k) { var it = G.item(k), n = Math.pow(0.7, it.era - from) * (it.from === 'them' ? 0.25 : 1); sum += n; return n; });
    r = G.rnd() * sum; for (i = 0; i < list.length - 1 && (r -= w[i]) > 0; ) i++; return G.item(list[i]).from === 'them' && G.chance(0.7) ? null : list[i];
  }
  function flowDay(t) {
    G.S.towns.forEach(function (o) {
      var n, id; if (o === t || !o.known) return; n = contact(t, o); if (!n || !G.rare(n * opens(o, t))) return; id = choose(news(o, t)); if (id) G.learnFrom(t, o, id, o.under && o.under.to === t.id ? 'taken' : 'learned', null, 'friend');
    });
  }

  /* ---- things that nobody here can make ---- */
  /* Where something comes from that nobody has said anything about: settlers brought it from home, or it was made where it was thought of. */
  function origin(t, id) { var f = G.firstOf(id), o = G.S.tick - t.founded < DAY * 4 ? town(t.from) : null; return o || (f && f.town !== t.id && town(f.town)) || null; }
  function odd(t, id, from, how) { if (G.RAW[id] || !G.item(id) || !t.known || t.known[id]) return; (t.odd = t.odd || {})[id] = t.odd[id] || { from: from ? from.id : null, tick: G.S.tick, how: how }; }
  function studyDay(t) {
    var S = G.S, l = t.odd = t.odd || {}, k, o, it, p, from, x, news = false, quick = 0.032 * (law('books', t) ? 1.25 : 1) * (law('school', t) ? 1.2 : 1);
    for (k in S.stock) if (!S.known[k] && !l[k] && !G.RAW[k] && S.stock[k] > 0 && G.item(k)) { odd(t, k, origin(t, k), 'learned'); news = true; }
    for (k in l) {
      o = l[k]; it = G.item(k); if (!it || S.known[k] || !(S.stock[k] > 0 || G.built(k).length)) { delete l[k]; news = true; continue; }
      from = town(o.from) || origin(t, k); x = lacks(k);
      if (x) { if (!o.seen && G.rare(0.1) && (p = clever(t, it)) && G.note) { o.seen = 1; G.note(p, 'feeling', k, fill(G.pick(x === 'sea' ? STANDS.slice(0, 2) : G.RAW[x] ? STANDS.slice(0, 2).concat(STANDS[3]) : STANDS.slice(0, 3)), words(t, k, p, { from: from && from !== t ? from.id : null, x: G.an(x) })), '', null); } continue; }
      if (!G.rare(quick * (it.from === 'them' ? 0.5 : 1) * (from && from !== t && law('secret', from) ? 0.35 : 1))) continue; p = clever(t, it); if (!p) continue;
      if (o.how === 'lost') { x = G.firstHere(it, p, [], 0); G.knowledgeChanged(); G.log('learn', x.text || first(it, p, t), { who: [p.id], what: k }); G.emit('new', { id: k, by: p, tick: S.tick, town: t, again: true }); return; }
      since = o.tick; G.learnFrom(t, from, k, o.how, p, o.how === 'taken' ? 'taken' : 'study'); since = null; return;
    }
    if (news) G.knowledgeChanged();
  }
  /* The last of something that nobody here can make has worn out: js/40-mind.js. */
  G.brokeLast = function (id) {
    var t = G.hereTown(), o = t.odd && t.odd[id], from = o && town(o.from), w = words(t, id, null, { from: from && from !== t ? from.id : null }); if (!G.chance(0.6)) return;
    G.log('note', G.cap(fill(G.pick(['{The}{of} broke today. It was the only one in {h}, and nobody there can make another.', '{h} has to do without {the} now. There was only the one{of}, and it has done what it could.']), w)), { what: id });
  };

  /* ---- journeys (js/48-voyage.js) ---- */
  /* Guests have arrived with goods. got: the ids of what they brought. */
  G.guestsAt = function (trip, t, got) {
    var S = G.S, home = town(trip.home), crew = trip.crew.map(person).filter(Boolean), who, l, v, k, rare, id; if (!home || !home.known || !t.known || !crew.length) return;
    (got || []).forEach(function (k) { odd(t, k, home, 'learned'); }); if (trip.why === 'war') return;
    who = crew.slice().sort(function (a, b) { return b.trait.curious - a.trait.curious; })[0]; v = opens(t, home); l = at(home, function () { return news(t, home); });
    if (l.length) { if (G.rare(0.8 * v * (0.6 + who.trait.curious * 0.7))) { id = choose(l); if (id) trip.eye = { id: id, from: t.id }; } else if (v < 0.24 && G.rare(0.6)) trip.eye = { id: G.pick(l), from: t.id, hush: 1 }; }      // somebody looks around, and asks
    if (G.rare(0.5 * opens(home, t))) { id = choose(at(t, function () { return news(home, t); })); if (id) G.learnFrom(t, home, id, 'learned', null, 'guest'); }                                             // and is asked
    rare = law('secret', home) && (got || []).some(function (k) { return !t.known[k] && G._.whoKnows(k).length === 1; });                                                                                    // what nobody else can make has its price
    if (rare) for (k in trip.cargo) if (G.RAW[k] || (G.item(k) || {}).food) { l = Math.min(trip.cargo[k], Math.floor((t.stock[k] || 0) * 0.5)); if (l > 0) { trip.cargo[k] += l; t.stock[k] -= l; if (!(t.stock[k] > 0)) delete t.stock[k]; } }
  };
  G.backHome = function (trip, home) {
    var from = trip.to ? town(trip.to) : null, eye = trip.eye, p, k; if (!home.known) return;
    for (k in trip.cargo) odd(home, k, from, trip.why === 'war' ? 'taken' : 'learned');
    if (!eye || !from) return; p = person(eye.asked) || trip.crew.map(person).filter(Boolean)[0]; if (!p) return;
    if (eye.hush) { if (G.note) G.note(p, 'feeling', eye.id, fill(G.pick(['Asked in {o} how they {make} {a}. Got a chair, something to drink and no answer.', 'In {o} they have {a}, and nobody there remembers how it was made. All of them, at the same time.']), words(home, eye.id, p, { from: from.id })), '', null); return; }
    if (eye.asked || G.chance(0.7)) G.learnFrom(home, from, eye.id, 'learned', p, 'seen');
  };
  /* Somebody has moved for good. What only they could do is missed where they come from, and is good to have where they are now. */
  function moved(p, from, t) {
    var l = [], n = 0, k, e, trade = p.trade; if (!t.known) return;
    if (from && from.known) {
      for (k in from.known) { e = from.known[k]; if (e.who && e.who.indexOf(p.id) < 0) continue; if (!t.known[k] ? e.who || p.made.indexOf(k) >= 0 || concerns(G.item(k) || {}, trade) : t.known[k].who) l.push([(p.made.indexOf(k) >= 0 ? 4 : 0) + (e.who ? 3 : 0) + G.rnd() * 2, k]); }
      goneFrom(from, p, 'left');
    }
    l.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (q) { var e = t.known[q[1]]; if (e) { if (e.who && e.who.indexOf(p.id) < 0) e.who.push(p.id); } else if (n < 3 && G.learnFrom(t, from, q[1], 'brought', p, 'brought')) n++; });
  }

  /* ================================================================ how quickly ideas come
     How much longer a town needs for one than a world with a single town would. Where there are several, each has its own clock: a small town far from everybody thinks more
     slowly, and one with friends is never alone with a question. own: for the things nobody has ever had but them; the more towns there are, the more of those there are to look at. */
  G.spark = function (own, t) {
    var S = G.S, n = 0, heads; t = t || G.hereTown(); if (!t || S.towns.length < 2) return 1;
    heads = S.people.filter(function (p) { return homeOf(p) === t.id && G.age(p) >= 12; }).length;
    S.towns.forEach(function (o) { var tie; if (o === t) return; tie = G.tie ? G.tie(t, o) : null; if (tie && !tie.closed && !tie.war) n += sameRealm(t, o) ? 1 : pact(tie, 'trade') ? 0.7 : tie.warmth > 60 ? 0.3 : 0; });
    return G.clamp(Math.pow(17 / Math.max(3, heads), 0.6), 0.9, 2.8) * (1.3 - 0.3 * Math.min(1, n / 2)) * Math.min(own ? 2.4 : 1.8, 1 + (own ? 0.3 : 0.18) * (S.towns.length - 1));
  };

  G._knowing = { opens: opens, contact: contact, news: news, lacks: lacks };   // for tests
  /* Every morning, for the town that is being looked after: js/50-sim.js. */
  G.knowingDaily = function (t) {
    var S = G.S;
    if (t === S.towns[0]) S.people.slice().forEach(function (p) { var h = homeOf(p), from = p.hails; if (from === h) return; p.hails = h; if (from !== undefined && town(h)) moved(p, town(from), town(h)); });
    teachDay(t); if (S.towns.length > 1) flowDay(t); studyDay(t);
  };
  /* What is on somebody's mind is what is within reach where they live, whichever town the panels are looking at. */
  var mind = G.mind; if (mind) G.mind = function (p) { return G.hereTown && G.hereTown() && G.townOf ? at(G.townOf(p), function () { return mind(p); }) : mind(p); };
  /* A quarrel over something that one town would not tell (js/49-laws.js) ends with telling it. */
  G.on('row', function (e) { var tie = e && e.tie; if (tie && tie.row && tie.row.id === 'secret') tie.asks = { id: tie.row.n.id, to: tie.row.n.to }; });
  G.on('peace', function (e) { var tie = e && e.tie, a = tie && tie.asks, t = a && town(a.to); if (!a) return; delete tie.asks; if (e.was === 'secret' && t) G.learnFrom(t, town(tie.a === a.to ? tie.b : tie.a), a.id, 'learned', null, 'friend'); });
})();
