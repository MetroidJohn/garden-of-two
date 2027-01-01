/* Garden of Two — taking what belongs to somebody else, because a voice in a dream has said so. Steal from Wren. Steal from the granary. Steal the gold of Goldmead. Most people wash that off in the
   morning, and some do not. It is done at night: up, although everybody is asleep, and out again with something under one arm. In the morning somebody stands in front of an empty shelf. It
   may come out, and it may never come out, and which of the two is worse depends on who has done it.

   p.lured      {k: 'steal', n}: how often they have been told      trip.heist {by: person id, who: from whom, item, raw, sent, st: 'wait' | 'done', got: {item: n}, seen}
   Two people of one town: js/43-gear.js (p.want with how 'steal', p.loot, p.lost) does the rest. */
(function () {
  'use strict';
  var C = G.C, DAY = C.DAY, K = G.politics, H = G.HINTS; if (!H || !H.steal) return;
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function low(s) { return String(s).replace(/^The /, 'the '); }
  function free(q) { return q && !q.at && q.died === undefined; }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function homeOf(p) { return (p.at || p.guest) && G.homeTown ? G.homeTown(p) : G.townOf(p); }
  function tieOf(a, b) { return a && b && a !== b && G.tie ? G.tie(a, b) : null; }
  function sore(p, q) { return !!q && (G.S.grudges || []).some(function (g) { return g.heat > 0 && ((g.a === p.id && g.b === q.id) || (g.a === q.id && g.b === p.id)); }); }
  function word(id, n) { var it = G.item(id), s = low(G.nameOf ? G.nameOf(id, n > 1 ? 2 : 1) : (it || {}).name || id); return s.charAt(0).toLowerCase() + s.slice(1); }
  function lot(got) { return G.list(Object.keys(got).map(function (k) { return got[k] > 1 ? (K && K.count ? K.count(got[k]) : got[k]) + ' ' + word(k, 2) : G.an(k); })); }

  /* ================================================================ whom, what, where */
  var PLACE = { stores: 'stock', store: 'stock', storehouse: 'stock', pantry: 'stock', shelf: 'stock', shelves: 'stock', supplies: 'stock', granary: 'granary', temple: 'temple', church: 'temple', shrine: 'shrine', bakery: 'oven', baker: 'oven', school: 'school', library: 'library', market: 'stock', bank: 'stock', smith: 'forge', forge: 'forge', smithy: 'forge', hall: 'town_hall' };
  function spot(w) { var r = null; w.trim().split(' ').some(function (s) { return PLACE[s] && (r = PLACE[s]); }); return r; }
  /* How likely is it that they do it? Everybody knows that it is wrong. Some know it less, some are hungry, some are angry, and a dream that comes back three times is hard to forget. */
  function willing(p, h) {
    var r = G.rightFor ? G.rightFor(p, 'took') : -p.trait.kind, q = person(h.who), o = h.to && G.town(h.to), tie = tieOf(homeOf(p), o), n = p.lured && p.lured.k === 'steal' ? p.lured.n : 0;
    return G.clamp(0.95 + r * 1.15 + n * 0.22 + (p.need.food < 30 ? 0.25 : 0) + (q && sore(p, q) ? 0.3 : 0) - (q && (p.mate === q.id || p.mom === q.id || p.dad === q.id || (p.kids || []).indexOf(q.id) >= 0) ? 0.5 : 0) + (tie ? (tie.war ? 0.5 : tie.row ? 0.25 : 0) + (tie.warmth < 35 ? 0.15 : 0) : 0), 0.04, 0.95);
  }
  var NOT = {
    who: ['Thought of {q} asleep over there, and stayed where {he} was.', 'Went as far as {q}\u2019s door. There was a light in the window, and {q} was singing. Went home again.', '\u201cFrom {q}?\u201d said {p}. \u201c{q} would give it to me if I asked.\u201d'],
    to: ['Got as far as the last house. Then {he} thought of the people in {t}, and how they would stand there in the morning.', '\u201cWe have shelves of our own,\u201d said {p}.'],
    here: ['Stood in front of the shelf for a while with {his} hands in {his} pockets, and went home again.', 'Took it, looked at it, and put it back. It weighed too much.', 'Got up, thought about it, and swept the floor instead.']
  };
  Object.assign(H.steal, {
    re: / (steal|stole|rob|loot|burgle|swipe|snatch|pickpocket|(take|grab) .* (from|of)|take what is not yours) /, not: / (no more|stop|never|dont|do not|against|forbid|stealing|from the (forest|woods|river|sea|ground|tree|trees)|basket from|water from) /,
    ready: function (h, w, p) {                                              // js/44-hints.js: what else there is to read in the words
      var q = person(h.who), i; h.spot = spot(w); if (q && q.town !== p.town) h.to = q.town; if (!q && !h.to && !h.spot && / (neighbou?r|somebody|someone|anybody|them) /.test(w)) { i = G.S.people.filter(function (x) { return x !== p && x.town === p.town && free(x) && G.age(x) > 15 && x.id !== p.mate; }); if (i.length) h.who = i[(p.id + G.date().days) % i.length].id; }
      return / (take|grab) /.test(w) && !/ (steal|rob|loot) /.test(w) ? !!(h.who || h.to) : true;
    },
    o: function (p, h) { return { q: (person(h.who) || {}).name, t: h.to ? low((G.town(h.to) || {}).name || '') : '', a: h.item ? G.the(h.item) : h.raw ? word(h.raw, 2) : 'something' }; },
    no: function (p, h) {
      var yes = G.age(p) > 13 && G.chance(willing(p, h)); p.lured = { k: 'steal', n: p.lured && p.lured.k === 'steal' ? p.lured.n + 1 : 1 }; if (yes) { p.lured = undefined; return null; }
      return (h.who && !h.to ? NOT.who : h.to ? NOT.to : NOT.here).map(function (s) { return s + (p.lured.n === 2 ? ' But {he} looked back once.' : ''); });
    },
    say: ['\u201cOnly a little,\u201d said {p} to nobody.', '\u201cNobody would even notice,\u201d said {p}.', 'Did not say anything. {He} only looked at the door.'], night: 1, later: 1, act: act, did: function (p, h) { return h.went || ['Has done it, and has been very polite since.']; }, after: function () { }
  });

  /* ================================================================ doing it */
  function act(p, h, night) {
    var q = person(h.who), t = homeOf(p), o = h.to && G.town(h.to), id, r, b, A = G.acts, c;
    if (o) {                                                                   // over the hill
      if (night) return null; c = [p]; r = G.S.people.filter(function (x) { return x.id === p.mate || ((p.bond || {})[x.id] || 0) > 45; }).filter(function (x) { return free(x) && !x.guest && x.town === p.town && !x.sick && !x.preg && !x.leaving && G.age(x) > 16 && G.rightFor(x, 'took') > -0.5; })[0]; if (r && G.chance(0.4)) c.push(r);
      r = G.sendOut ? G.sendOut(t, c, { to: o.id }) : null; if (!r) return null; r.heist = { by: p.id, who: h.who || 0, item: h.item || h.raw || null, sent: (p.dream || {}).sent, st: 'wait' }; r.title = G.list(c.map(function (x) { return x.name; })) + ' on the way to ' + low(o.name) + ', and not to trade';
      say(p, r.heist, 'Has set out for ' + low(o.name) + ' with an empty bag.', 'now'); p.hint = null; return p.act && p.act.steps ? p.act : A.make('whisper', 'Folding an empty bag', [['pose', 'work', 12]]);
    }
    if (!night) return null;                                                   // not while anybody can see it
    if (q && free(q)) {
      id = [h.item].concat(Object.keys(q.own || {}), q.gear ? ['hand', 'belt', 'wrap', 'back', 'face'].map(function (s) { return q.gear[s]; }) : []).filter(function (x) { return x && G.slotOf && G.slotOf(x) && ((q.own && q.own[x]) || (G.holds && G.holds(q, x))); })[0];
      if (id && !p.loot) { h.id = id; b = { x: Math.floor(q.x), y: Math.floor(q.y), w: 1, h: 1 }; c = G.byId(G.S.builds, q.in || q.home); h.went = ['Has ' + G.the(id) + ' of {q} under the bed now. {q} is looking everywhere, and {p} is helping.', 'Went into {q}\u2019s house at night and came out with ' + G.the(id) + '. Nobody has noticed yet.']; return sneak(c || b, [['whisper', 'take', 20], ['do', 'whisper', 'lift']]); }
      b = G.byId(G.S.builds, q.home); h.went = q.purse > 0 ? ['Took ' + (K.count ? K.count(Math.min(q.purse, 3)) : 'three') + ' coins out of {q}\u2019s jar. The jar is very quiet now.'] : ['There was nothing in {q}\u2019s house worth carrying but a pie. {p} ate it on the way home.', 'Took the bread from {q}\u2019s table and left the crumbs, which was a mistake.'];
      return sneak(b || { x: Math.floor(q.x), y: Math.floor(q.y), w: 1, h: 1 }, [['whisper', 'take', 20], ['do', 'whisper', 'from']]);
    }
    b = (h.spot && h.spot !== 'stock' && G.built(h.spot)[0]) || G.built('stock')[0]; return sneak(b || { x: t.camp.x, y: t.camp.y, w: 1, h: 1 }, [['whisper', 'take', 20], ['do', 'whisper', 'shelf']]);
  }
  function sneak(b, steps) { return G.acts.make('sneak', 'Up, although everybody is asleep', [['go', b.x, b.y, b.w || 1, b.h || 1, 1], ['pose', 'think', 14]].concat(steps, [['do', 'whisper']]), { busy: true, set: {} }); }
  /* What is worth it: what somebody has asked for, or whatever shines. */
  function pickFrom(t, p, want, most) {
    var S = t.stock, got = {}, n = 0, l; function val(id) { var it = G.item(id); return id === 'gold' || id === 'gem' ? 9 : id === 'coins' ? 8 : !it ? 0 : it.tool ? 4 + it.era : it.kind === 'goods' ? 4 : /_ore$|copper|bronze|iron|steel|silver/.test(id) ? 4 : it.food ? 1 + it.food / 20 : 0.6; }
    l = want ? [want] : Object.keys(S).filter(function (k) { return S[k] >= 1 && k !== 'stick' && k !== 'leaf' && !(G.item(k) || {}).wheels; }).sort(function (a, b) { return val(b) * Math.min(S[b], 4) - val(a) * Math.min(S[a], 4); }).slice(0, 2);
    l.forEach(function (k) { var it = G.item(k), m = Math.min(Math.floor(S[k] || 0), it && it.tool ? 1 : Math.max(1, most - n)); if (m < 1 || n >= most) return; S[k] -= m; if (!(S[k] > 0)) delete S[k]; got[k] = m; n += m; }); return n ? got : null;
  }
  function seen(p, t, more) { return G.chance(G.clamp(0.34 + (G.law && G.law('watch', t) ? 0.2 : 0) + (G.barks ? G.barks(t) * 0.2 : 0) + (more || 0) - p.trait.careful * 0.2, 0.08, 0.75)); }
  function blame(q, p, n) { if (G.grudge && q && G.age(q) > 13) G.grudge(q, p, n, 'work', {}); G.bond(q, p, -14); if (G.S.people.length > 3) G.noteFeeling && G.noteFeeling(q, 'robbed', 'ui_question', 'Something is missing, and it did not walk away by itself.'); }
  var done = G.hintDo;
  G.hintDo = function (p, a, s) {
    var h = p.hint, t, q, got, w = s && s[2], tell; if (w === 'heist') return takeThere(p); if (w !== 'from' && w !== 'shelf' && w !== 'lift') return done(p, a, s); if (!h) return 1; t = G.hereTown(); q = person(h.who);
    if (w === 'lift') {                                                        // the thing itself, out of a house: js/43-gear.js knows whose it is from now on
      if (!q || !G._gear || G._gear.lifted(p, q, h.id) !== 1) { h.went = ['Stood beside {q}\u2019s bed in the dark, looked at it, and went home without it. It was closer than anybody will ever know.', 'It was not where {he} had thought, and then a board creaked. Went home faster than {he} had come.']; } return 1;
    }
    if (w === 'from') { if (q && q.purse > 0) { got = Math.min(q.purse, 3); q.purse -= got; p.purse = (p.purse || 0) + got; } else { p.need.food = Math.min(100, p.need.food + 34); if (q) q.need.food = Math.max(8, q.need.food - 14); } if (q && seen(p, t)) { h.went = ['{q} was awake. Neither of them has said anything about it yet, and that is the worst part.', 'Was seen going in and seen coming out. {q} has told everybody.']; blame(q, p, 40); } }
    else {
      got = pickFrom(t, p, h.item || h.raw, 3); if (!got) h.went = ['There was nothing on that shelf but the shelf.']; else {
        tell = lot(got); Object.keys(got).forEach(function (k) { var it = G.item(k); if (it && it.food) p.need.food = Math.min(100, p.need.food + 20); else if (G.slotOf && G.slotOf(k)) { p.own = p.own || {}; p.own[k] = (p.own[k] || 0) + 1; } else if (k === 'coins') p.purse = (p.purse || 0) + got[k]; else { h.hid = got; } });
        h.went = ['Took ' + tell + ' at night, and put it where nobody looks.', 'Has ' + tell + ' under the floor now. It is not easy to walk over it as if there were nothing.']; if (seen(p, t, 0.06)) { h.went = ['Was seen with ' + tell + ' under one arm. It is back on the shelf, and {p} is not very popular.']; Object.keys(got).forEach(function (k) { if (!(G.item(k) || {}).food) G.addStock(k, got[k]); if (p.own && p.own[k]) { if (!(--p.own[k] > 0)) delete p.own[k]; } }); q = G.S.people.filter(function (x) { return x !== p && x.town === t.id && free(x) && G.age(x) > 20; })[0]; if (q) blame(q, p, 26); }
      }
    }
    if (G.deed) G.deed(p, 'took', q || null, {}); up(p, -4); return 1;
  };
  function up(p, n) { p.need.joy = G.clamp(p.need.joy + n, 6, 100); }
  /* What the card of that dream says now, also when they are far away. */
  function say(p, z, text, st) { var d = p.dream; if (!d || d.sent !== z.sent) return; d.did = text; d.st = st || d.st; (p.whispers || []).forEach(function (e) { if (e.t === d.sent) { e.did = text; e.st = d.st; } }); G.emit('dream', { p: p }); }

  /* ================================================================ in another town */
  var TEXT = ['Somebody from {a} has been in the stores of {b} at night. {b} says who, and {a} says that this could have been anybody with a hat.', 'Something is missing in {b}, and something new is standing on a shelf in {a}. They look very much alike.', 'The people of {b} have begun to count everything twice whenever somebody from {a} says hello.'],
    END = ['{a} sent it back, wrapped in cloth, with a pie on top. {b} kept the pie as well.', 'They agreed that it had been one person, and not a town. That person had to carry it back, on foot, in daylight.', '{b} has a lock now, and has stopped talking about it.'];
  if (K && K.rows && !K.rows.theft) K.rows.theft = { deep: 0.14, get text() { return G.pick(TEXT); }, get end() { return G.pick(END); } };
  /* Everybody is asleep, but for one. */
  function wake() {
    var S = G.S, d = S.tick % DAY; if (d < C.NIGHT + 22) return; S.people.forEach(function (p) {
      var h = p.hint; if (!h || !G.owns(p.town) || h.k !== 'steal' || h.to || p.at || p.guest || p.sick || p.pose !== 'sleep' || h.up === Math.floor(S.tick / DAY)) return; h.up = Math.floor(S.tick / DAY);
      inTown(G.townOf(p), function () { var a = act(p, h, true); if (!a) return; G.release(p); p.in = null; p.pose = 'stand'; p.act = a; if (p.dream && p.dream.hint && p.dream.hint.k === 'steal') { p.dream.st = 'now'; p.dream.did = a.label + '.'; G.emit('dream', { p: p }); } });
    });
  }
  function trips() { return (G.S.trips || []).filter(function (t) { return t.heist; }); }
  function watch() {
    trips().forEach(function (t) {
      var z = t.heist, p = person(z.by), o = t.to && G.town(t.to), d, b, q; if (o && !G.owns(o)) return; if (!p || !o) { delete t.heist; return; } if (t.st !== 'stay' || z.st !== 'wait' || p.at || p.town !== o.id) return;
      t.cargo = {}; d = G.S.tick % DAY; t.until = Math.max(t.until, G.S.tick + 60); if (d < C.NIGHT + 14 || (p.act && p.act.heist)) return; q = person(z.who); b = inTown(o, function () { return (q && q.town === o.id && G.byId(G.S.builds, q.home)) || G.built('stock')[0] || { x: o.camp.x, y: o.camp.y, w: 1, h: 1 }; });
      inTown(o, function () { G.release(p); p.in = null; p.pose = 'stand'; p.act = G.acts.make('sneak', 'Up, although everybody is asleep', [['go', b.x, b.y, b.w || 1, b.h || 1, 1], ['pose', 'think', 14], ['whisper', 'take', 20], ['do', 'whisper', 'heist']], { busy: true, set: {}, heist: 1 }); });
    });
  }
  function takeThere(p) {
    var o = G.hereTown(), t = trips().filter(function (x) { return x.heist.by === p.id; })[0], z = t && t.heist, home, got, tie, q, text; if (!z || z.st !== 'wait') return 1; z.st = 'done'; home = G.town(t.home); q = person(z.who); tie = tieOf(home, o); t.until = G.S.tick + 14;
    got = pickFrom(o, p, z.item && o.stock[z.item] >= 1 ? z.item : z.item ? null : null, Math.max(3, Math.min(8, G.carryCap ? G.carryCap(p) : 4))); if (G.deed) G.deed(p, 'took', q || null, {});
    if (!got) { say(p, z, 'There was nothing in ' + low(o.name) + ' worth the walk. Is on the way home with an empty bag.', 'now'); return 1; }
    if (seen(p, o, 0.1)) {
      Object.keys(got).forEach(function (k) { o.stock[k] = (o.stock[k] || 0) + got[k]; }); z.seen = 1; text = 'Was caught in ' + low(o.name) + ' with ' + lot(got) + ' in the bag, and had to put it all back while they watched.'; say(p, z, text, 'now');
      if (tie) { tie.warmth = G.clamp(tie.warmth - 16, 0, 100); if (!tie.row && !tie.war && K.quarrel) K.quarrel(tie, 'theft', { a: low(home.name), b: low(o.name), by: home.id }); } G.log('trade', p.name + ' from ' + low(home.name) + ' was found in the stores of ' + low(o.name) + ' at night, with ' + lot(got) + ' in a bag. ' + p.name + ' said that it was not what it looked like.', { who: [p.id], big: true }); return 1;
    }
    z.got = got; Object.keys(got).forEach(function (k) { t.cargo[k] = (t.cargo[k] || 0) + got[k]; }); say(p, z, 'Has ' + lot(got) + ' from ' + low(o.name) + ' in the bag, and is walking home very fast.', 'now');
    G.log('trade', 'In ' + low(o.name) + ' they stood in front of an empty shelf this morning. ' + G.cap(lot(got)) + (Object.keys(got).length > 1 || got[Object.keys(got)[0]] > 1 ? ' are' : ' is') + ' gone.', { big: true }); if (tie) { tie.warmth = G.clamp(tie.warmth - 5, 0, 100); if (G.chance(0.35) && !tie.row && !tie.war && K.quarrel) K.quarrel(tie, 'theft', { a: low(home.name), b: low(o.name), by: home.id }); } return 1;
  }
  G.on('voyage', function (e) {
    var t = e && e.ship, z = t && t.heist, p, o; if (!z || e.what !== 'home') return; p = person(z.by); o = t.to && G.town(t.to); if (p) say(p, z, z.got ? 'Is home again, with ' + lot(z.got) + ' that ' + (o ? low(o.name) : 'another town') + ' is still looking for.' : z.seen ? 'Is home again, without anything, and with a red face.' : 'Is home again, with an empty bag.', 'done'); if (p) p.hint = null; delete t.heist;
  });
  var tick = G.voyages; if (tick) G.voyages = function () { tick(); if (G.S.tick % 10 === 3) { wake(); if (G.S.trips && G.S.trips.length) watch(); } };
  G._heist = { willing: willing, pickFrom: pickFrom, watch: watch };
})();
