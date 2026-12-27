/* Garden of Two — people settle the planet. Nobody founds a town because a counter has run out: somebody has a reason. Two families share one room, an explorer cannot stop talking about a valley, the copper has
   run out, a law is too tight, the river has been in the kitchen, or a country would like its flag on an empty hill. Whoever has the reason talks about it, others join, and when a place is known and
   the winter is over, they go: four people with a goat, or thirty with tools. The first years are the hardest. Those at home send help, and still some give up, and then the place stays on the map with its name,
   the roofs fall in, and one day somebody may come and sweep the floor.
   js/48-voyage.js is the road: how a journey goes, what a good place is, and how a camp is set down. This is the why, the who, the where to, and what becomes of it.

   S.partings  [{id, town, k: reason, by, name, with: [ids], n: how many it is to be, since, ready: on the calendar, x: {words for the sentences}, st: 'talk' | 'ready', told}]      one for a town at most
   S.ruins     [{id, name, cx, cy, x, y, from, until: ticks, how, to, last: [names], most: people, builds: [what may still stand], left: [what they took out of the ground, and which trees they felled]}]
   S.stir      [how much people feel like leaving just now, when that was]: a ship, a car or good news from a new town make it more, and it fades over some years
   town.why    {k, by, name, text}      town.sent: when the last ones left      town.care  {d: doubts, 0..100, ...} in the first years      town.over  {how, to, since}: about to be given up
   trip.part   {k, by, name, x}, why these people are on the road

   G.partings(t)          once a day for every town      G.placeFor(town, reason, crew, x)   {goal, road} of the best place they can get to, or null
   G.townName(...)        a name nobody has had          G.endTown(t, how, to)               it is over: everything that belonged to it is let go of
   G.whyTown(t)           why it was founded             G.partWord(p)                       {text, k, lead} if somebody means to leave, for the cards      G.ruinOf(cx, cy), G.careOf(t) */
(function () {
  'use strict';
  var C = G.C, P = G.P, DAY = C.DAY, YEAR = C.YEAR, NONE = [], V = G._voyage, K = G.politics || {};
  function town(id) { return id ? G.byId(G.S.towns, id) : null; }
  function person(id) { return id ? G.byId(G.S.people, id) : null; }
  function low(t) { return String(t.name || t).replace(/^The /, 'the '); }
  function cap(s) { return G.cap(s); }
  function inTown(t, fn) { var back = G.hereTown(), r; G.enterTown(t); r = fn(); G.enterTown(back); return r; }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (all, k) { return o[k] === undefined ? all : o[k]; }); }
  function tidy(s) { s = s.replace(/(^|[.?:] )the (?=[A-Z])/g, function (m, a) { return a + 'The '; }); return s.charAt(0) === '\u201c' ? s : cap(s); }
  function now() { return G.cal(); }
  function years(at) { return (now() - at) / DAY / YEAR; }                    // since a moment on the calendar
  /* Something that happens so many times a year, asked once on every day that is lived. */
  function yearly(n) { return n > 0 && G.rnd() < 1 - Math.exp(-n * G.today().passed / YEAR); }
  function count(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function names(l, most) { l = l.map(function (p) { return p.name; }); most = most || 4; return l.length > most ? l.slice(0, most - 1).join(', ') + ' and ' + count(l.length - most + 1) + ' more' : G.list(l); }
  function folk(t) { return G.S.people.filter(function (p) { return p.town === t.id && !p.at && !p.guest; }); }
  function spotOf(t) { return V.campOf(t); }
  function away(a, b) { var p = spotOf(a), q = b.x !== undefined && b.camp === undefined ? b : spotOf(b); return P.dist(p.x, p.y, q.x, q.y); }
  function tie(a, b) { return (G.S.ties || {})[Math.min(a.id, b.id) + '|' + Math.max(a.id, b.id)] || null; }
  /* The same sentence is not said twice in a row. */
  function one(list) { var S = G.S, said = S.log.slice(-60).map(function (e) { return e.text; }), l = list.filter(function (s) { var m = s.split(/\{\w+\}/).sort(function (a, b) { return b.length - a.length; })[0]; return !said.some(function (t) { return t.indexOf(m) >= 0; }); }); return G.pick(l.length ? l : list); }
  function tell(kind, text, who, big) { G.log(kind, tidy(text), { who: (who || NONE).map(function (p) { return p && p.id || p; }).filter(Boolean), big: !!big }); }
  function he(p, o) { var f = p && p.sex === 'f'; return Object.assign({ p: p ? p.name : 'Somebody', he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his', He: f ? 'She' : 'He' }, o); }

  /* ================================================================ how many there can be, and how much people feel like it */
  function going() { return G.S.trips.filter(function (t) { return t.why === 'settle'; }).length; }
  function full() { return G.S.towns.length + going() >= G.MOST_TOWNS || G.S.people.length > G.CROWD * 0.95; }
  function ease() { return G.clamp((G.MOST_TOWNS - G.S.towns.length - going()) / (G.MOST_TOWNS * 0.25), 0, 1) * G.clamp((G.CROWD * 0.95 - G.S.people.length) / (G.CROWD * 0.12), 0, 1); }
  /* Some worlds are full of people who cannot sit still, and in all of them there are decades of leaving and decades of staying. */
  function mood() {
    var S = G.S, h = function (n) { return G.hash(S.seed, n, 61); }, y = now() / DAY / YEAR, v = 0.5 + 0.38 * Math.sin(6.2832 * (y / (24 + 22 * h(1)) + h(2))) + 0.26 * Math.sin(6.2832 * (y / (58 + 40 * h(3)) + h(4))), s = S.stir;
    return (0.7 + 0.75 * h(5)) * (0.4 + 1.05 * G.clamp(v, 0, 1.1) + (s ? s[0] * Math.exp(-years(s[1]) / 5) : 0));
  }
  function stir(n) { var s = G.S.stir, v = s ? s[0] * Math.exp(-years(s[1]) / 5) : 0; G.S.stir = [Math.round(G.clamp(v + n, -0.4, 1.4) * 100) / 100, Math.round(now())]; }
  var MOVES = { canoe: 0.25, sailboat: 0.4, ship: 0.8, wheel: 0.15, cart: 0.35, wagon: 0.35, hide_map: 0.2, compass: 0.5, steam_train: 0.8, car: 0.6, airplane: 0.5, road: 0.2, saddle: 0.2 };
  G.on('new', function (e) { if (e && !e.again && MOVES[e.id]) stir(MOVES[e.id]); });
  G.townsFull = full; G.wanderMood = mood;

  /* ================================================================ who has been where, and how one says where something is */
  /* js/48-voyage.js asks when somebody at home thinks about a land: whose tale was it? */
  G.whoSaw = function (cx, cy) { var k = cx + ',' + cy, l = G.S.people.filter(function (p) { return p.saw && p.saw.indexOf(k) >= 0; }); return l.length ? l.sort(function (a, b) { return b.trait.curious - a.trait.curious; })[0].id : 0; };
  G.on('voyage', function (e) {
    var t = e && e.ship, l = {}, crew; if (!t || e.what !== 'home' || !t.legs || !/^(explore|trade|dig)$/.test(t.why)) return; crew = (t.crew || NONE).map(person).filter(Boolean); if (!crew.length) return;
    t.legs.forEach(function (g) { for (var i = 0; !g.sea && i < g.pts.length; i += 2) { var c = P.land(g.pts[i], g.pts[i + 1]); l[c.cx + ',' + c.cy] = 1; } }); crew.slice(0, 2).forEach(function (p) { p.saw = (p.saw || NONE).filter(function (k) { return !l[k]; }).concat(Object.keys(l)).slice(-14); });
  });
  var WAYS = ['toward the sunrise', 'to the southeast', 'to the south', 'to the southwest', 'toward the sunset', 'to the northwest', 'to the north', 'to the northeast'];
  function whereTo(t, q, len) {
    var a = spotOf(t), dx = P.dx(a.x, q.x), dy = q.y - a.y, d = Math.max(1, Math.round((len || Math.sqrt(dx * dx + dy * dy)) / P.STEP)), way = WAYS[(Math.round(Math.atan2(dy, dx) / 0.7854) + 8) % 8], near = null, best = 420;
    (G.S.lands || NONE).forEach(function (l) { var e = P.dist(l.x, l.y, q.x, q.y); if (e < best) { best = e; near = l; } }); if (near && G.chance(0.45)) return 'near ' + low(near);
    return (d === 1 ? 'a day' : d < 13 ? count(d) + ' days' : 'weeks') + ' ' + way;
  }

  /* ================================================================ the reasons
     size: how many they are, about      wait: how many years they talk about it      far: 1 likes it far from here, -1 close by      w(v): how strongly it is felt in this town, 0 not at all; it may leave who and which words on v.out */
  var WHY = {
    room: { size: [4, 7], wait: [0.4, 1.4], far: -1 }, seen: { size: [5, 9], wait: [0.5, 1.6], far: 0 }, goal: { size: [5, 9], wait: [0.4, 1.5], far: 0 }, side: { size: [5, 11], wait: [0.6, 1.6], far: 0.6 }, faith: { size: [5, 11], wait: [0.6, 1.6], far: 0.5 },
    ore: { size: [5, 8], wait: [0.4, 1], far: 0 }, bread: { size: [5, 8], wait: [0.2, 0.7], far: 0 }, wood: { size: [5, 8], wait: [0.5, 1.3], far: 0 }, law: { size: [4, 10], wait: [0.3, 1.2], far: 0.8 }, claim: { size: [7, 12], wait: [0.5, 1.2], far: 0 },
    post: { size: [4, 6], wait: [0.4, 1.2], far: 0 }, company: { size: [10, 22], wait: [0.6, 1.4], far: 0.9 }, sea: { size: [6, 10], wait: [0.5, 1.4], far: 0.9 }, far: { size: [4, 8], wait: [0.4, 1.6], far: 0.3 }, grief: { size: [4, 6], wait: [0.4, 1.2], far: -0.3 },
    woe: { size: [4, 10], wait: [0, 0], far: 0.1, flight: 1 }, war: { size: [4, 10], wait: [0, 0.2], far: 1, flight: 1 }, dream: { size: [4, 7], wait: [0, 0], far: 0, flight: 1 }, rule: { size: [4, 10], wait: [0, 0], far: 0.8, flight: 1 }
  };
  G.WHYTOWN = WHY;
  var woods = {};                                                            // how many trees stand near each town, looked at now and then
  G.on('loaded', function () { woods = {}; });
  function trees(t) { var w = woods[t.id]; if (!w || G.S.tick - w.at > DAY * 9 || G.S.tick < w.at) { w = woods[t.id] = { at: G.S.tick, n: 0 }; t.nodes.forEach(function (n) { if ((n.k === 'oak' || n.k === 'pine') && !n.cut && !n.young && G.dist(n.x, n.y, t.camp.x, t.camp.y) < 40) w.n++; }); } return w.n; }
  function able(p, from, to) { var a = G.age(p); return a >= from && a < to && !p.leaving && p.from !== 'garden'; }
  function pairOf(p) { var m = p.mate && person(p.mate); return m && m.town === p.town && !m.at && !m.guest && !m.leaving ? m : null; }
  /* What is going on in a town, looked at once a day. */
  function look(t) {
    var v = { t: t, folk: folk(t), beds: 0, out: {} }, r = t.rule; v.n = v.folk.length; v.grown = v.folk.filter(function (p) { return G.age(p) >= 17; }); v.era = G.eraOf(t).id;
    G.S.builds.forEach(function (b) { var it = b.town === t.id && b.k !== 'site' && !b.doomed && G.item(b.k); if (it && it.beds) v.beds += it.beds; }); v.food = inTown(t, function () { return G.comfort().food; }); v.head = r && person(r.head); return v;
  }
  var FELT = {
    room: function (v) {                                                     // a young couple whose door is somebody else's as well
      var l = [], by = {}; v.folk.forEach(function (p) { if (p.home) (by[p.home] = by[p.home] || []).push(p); });
      v.grown.forEach(function (p) { var m = pairOf(p), o; if (!m || p.id > m.id || !able(p, 17, 38) || !able(m, 17, 38)) return; o = (by[p.home] || NONE).filter(function (q) { return q !== p && q !== m && G.age(q) >= 15 && p.kids.indexOf(q.id) < 0; }); if (!p.home || o.length) l.push([p, m, o]); });
      if (!l.length) return 0; l = G.pick(l); v.out.room = { by: l[0].trait.curious + l[0].trait.hardy > l[1].trait.curious + l[1].trait.hardy ? l[0] : l[1], x: { q: (l[0].trait.curious + l[0].trait.hardy > l[1].trait.curious + l[1].trait.hardy ? l[1] : l[0]).name, o: l[2].length ? l[2][0].name : 'half of the town', b: count(Math.max(1, v.beds)), n: count(v.n) } };
      return 0.45 + 0.5 * G.clamp((v.n - v.beds) / 6 + 0.3, 0, 1);
    },
    seen: function (v) {
      var S = G.S, s = (S.sites || NONE).filter(function (s) { var p = s.by && person(s.by); return p && p.town === v.t.id && !p.at && able(p, 18, 52) && away(v.t, V.goalOf(s)) < 1500; })[0], p; if (!s) return 0; p = person(s.by); v.out.seen = { by: p, x: { w: whereTo(v.t, V.goalOf(s)) }, site: s }; return 0.45 + p.trait.curious * 0.5;
    },
    goal: function (v) { var p = v.grown.filter(function (p) { return p.goal && p.goal.k === 'found' && p.goal.done === undefined && able(p, 18, 52); })[0]; if (!p) return 0; v.out.goal = { by: p, x: {} }; return 1.5; },
    side: function (v) {
      var best = null; (G.sidesIn ? G.sidesIn(v.t) : NONE).forEach(function (s) { var l = v.grown.filter(function (p) { return p.side === s.id && able(p, 18, 58); }); if (l.length < 4 || l.length > v.grown.length * 0.55 || (v.head && v.head.side === s.id)) return; if (!best || l.length > best[1].length) best = [s, l]; });
      if (!best) return 0; v.out.side = { by: best[1].slice().sort(function (a, b) { return Math.abs(G.idealsOf(b)[best[0].key]) + b.trait.hardy * 30 - Math.abs(G.idealsOf(a)[best[0].key]) - a.trait.hardy * 30; })[0], x: { s: best[0].name, i: G.IDEALS[best[0].key][best[0].dir > 0 ? 0 : 1].text.replace(/^./, function (c) { return c.toLowerCase(); }) }, id: best[0].id, name: best[0].name }; return 0.5;
    },
    faith: function (v) {
      var by = {}, best = null, own = K.follows ? K.follows(v.t) : null; own = own && own.id || own; v.grown.forEach(function (p) { var f = p.faith && p.faith.id; if (f && f !== own && able(p, 18, 58)) (by[f] = by[f] || []).push(p); });
      Object.keys(by).forEach(function (f) { if (by[f].length > 2 && by[f].length < v.grown.length * 0.55 && (!best || by[f].length > best.length)) best = by[f]; }); if (!best) return 0; var f = G.byId(G.S.faiths, best[0].faith.id); if (!f) return 0;
      v.out.faith = { by: best.slice().sort(function (a, b) { return (b.faith.depth || 0) - (a.faith.depth || 0); })[0], x: { f: low(f) }, id: f.id, name: f.name }; return 0.35 + (v.t.rule && v.t.rule.kind === 'keepers' ? 0.4 : 0);
    },
    ore: function (v) { var s = v.t.seeks, p; if (!s || !G.STUFF[s.item]) return 0; p = v.grown.filter(function (p) { return able(p, 18, 52); }).sort(function (a, b) { return (b.skill.gather || 0) + b.trait.curious * 20 - (a.skill.gather || 0) - a.trait.curious * 20; })[0]; if (!p) return 0; v.out.ore = { by: p, x: { x: G.STUFF[s.item].word }, item: s.item }; return 1.3; },
    bread: function (v) { if (v.food > 50 || v.n < 12) return 0; var p = v.grown.filter(function (p) { return able(p, 20, 46) && p.kids.length; })[0]; if (!p) return 0; v.out.bread = { by: p, x: { n: count(v.n) } }; return (54 - v.food) / 9; },
    wood: function (v) { if (v.n < 12 || trees(v.t) > 13) return 0; var p = v.grown.filter(function (p) { return able(p, 18, 50); }).sort(function (a, b) { return (b.skill.build || 0) - (a.skill.build || 0); })[0]; if (!p) return 0; v.out.wood = { by: p, x: {} }; return 0.6; },
    law: function (v) {                                                      // a law or a head they cannot bear, or a town far away that tells them what to do
      var t = v.t, u = t.under && town(t.under.to), l = [], i, p; if (!t.rule && !u) return 0; for (i = 0; i < 6 && v.grown.length; i++) { p = G.pick(v.grown); if (l.indexOf(p) < 0 && able(p, 18, 56) && G.approves(p, t) < (u ? 46 : 33)) l.push(p); }
      if (l.length < 2 && !u || !l.length) return 0; p = l.sort(function (a, b) { return b.trait.hardy - a.trait.hardy; })[0]; v.out.law = { by: p, x: { h: u ? low(u) : v.head && v.head !== p ? v.head.name : 'the others', l: t.rule && t.rule.laws.length ? low(G.pick(t.rule.laws.map(G.lawOf).filter(Boolean)) || { name: 'a rule' }) : 'a rule' }, u: u ? 1 : 0 }; return 0.25 * l.length + (u ? 0.8 : 0);
    },
    claim: function (v) {
      var r = G.realmOf && G.realmOf(v.t), h = v.head; if (!r || r.seat !== v.t.id || v.era < 2 || !h) return 0; var p = v.grown.filter(function (p) { return p !== h && able(p, 20, 50); }).sort(function (a, b) { return (b.bond[h.id] || 0) + b.trait.hardy * 30 - (a.bond[h.id] || 0) - a.trait.hardy * 30; })[0]; if (!p) return 0;
      v.out.claim = { by: p, x: { h: h.name, r: r.name }, realm: r.id }; return 0.35 + (v.t.rule.kind === 'strong' ? 0.4 : 0) + 0.12 * r.towns.length;
    },
    post: function (v) {                                                     // a long road that needs a bed in the middle
      var best = null; G.S.towns.forEach(function (o) { var q = o !== v.t && tie(v.t, o), d; if (!q || q.trades < 4 || q.closed || q.war) return; d = away(v.t, o); if (d < 470 || d > 1700) return; if (!best || q.trades > best[1]) best = [o, q.trades, d]; }); if (!best) return 0;
      var p = v.grown.filter(function (p) { return able(p, 20, 54); }).sort(function (a, b) { return b.trait.kind + (b.skill.explore || 0) / 60 - a.trait.kind - (a.skill.explore || 0) / 60; })[0]; if (!p) return 0; v.out.post = { by: p, x: { o: low(best[0]) }, to: best[0].id }; return 0.4;
    },
    company: function (v) { if (v.era < 6 || v.n < 24) return 0; var p = v.grown.filter(function (p) { return able(p, 24, 56); }).sort(function (a, b) { return (b.skill.craft || 0) + (b.skill.build || 0) - (a.skill.craft || 0) - (a.skill.build || 0); })[0]; if (!p) return 0; v.out.company = { by: p, x: {} }; return 1.1; },
    sea: function (v) { if (!V.shipHere(v.t) || !G.knows(v.t, 'ship')) return 0; var p = v.grown.filter(function (p) { return able(p, 18, 50); }).sort(function (a, b) { return b.trait.curious + (b.skill.explore || 0) / 80 - a.trait.curious - (a.skill.explore || 0) / 80; })[0]; if (!p) return 0; v.out.sea = { by: p, x: {} }; return 0.5; },
    grief: function (v) { var l = G.S.gone, g, i, q, p; for (i = l.length - 1; i >= 0 && i > l.length - 12; i--) { g = l[i]; if (G.since(g.died) > 2) break; p = v.grown.filter(function (p) { return able(p, 18, 56) && (p.mate === g.id || p.kids.indexOf(g.id) >= 0 || p.mom === g.id || p.dad === g.id); })[0]; if (p) { q = g; break; } } if (!q) return 0; v.out.grief = { by: p, x: { d: q.name } }; return 0.18; },
    far: function (v) { var p = v.grown.filter(function (p) { return able(p, 18, 46); }).sort(function (a, b) { return b.trait.curious + (b.bother.travel || 0) / 90 - a.trait.curious - (a.bother.travel || 0) / 90; })[0]; if (!p) return 0; v.out.far = { by: p, x: {} }; return 0.12 + 0.25 * p.trait.curious; }
  };

  /* ================================================================ the words */
  var SAY = {
    room: { begin: ['{p} and {q} share a room in {t} with {o}, and have done so for some time. Lately {p} looks at hills.', 'There are {n} people in {t} and {b} beds. {p} counted them twice, and then asked how far one can walk in a week.', '{q} said that a door of their own would be nice. {p} said that there is a whole planet without a single door.', '{p} and {q} whisper at night, because {o} is asleep an arm\u2019s length away. They whisper about leaving {t}.', 'In {t} one steps over three sleepers to get to the water jar. {p} did it once more last night, and has now begun to talk about a place somewhere else.'],
      why: ['{p} and {q} wanted a room that nobody else sleeps in.', 'There were more people in {t} than beds.', '{p} and {q} had shared a room with {o} for long enough.'], card: 'Wants to leave {t}. There is no room of {his} own here.' },
    seen: { begin: ['{p} has seen a place {w}, and cannot stop talking about it. The grass there comes up to here. By now everybody in {t} knows how high here is.', '{p} came home to {t} with a stone from a valley {w}. It is an ordinary stone. {He} keeps it beside the bed.', 'Whoever sits next to {p} in {t} hears about the water {w}, how clear it is, and that nobody lives there. Nobody at all.', '{p} has drawn the bend of a river into the dust behind the house, and where the houses could stand. When it rains {he} draws it again.', 'Ask {p} what is for supper, and the answer begins {w}, where the evening light is better.'],
      why: ['{p} had seen the place, and would not stop talking about it.', '{p} had been there once, and nothing at home was as good afterward.'], card: 'Has seen a good place, and means to live there.' },
    goal: { begin: ['{p} has wanted it for years, and now {he} has said it out loud in {t}: a town of {his} own making. Two people laughed. Three asked when.', '{p} went from door to door in {t} and asked who would come along. It was raining, and still it took all afternoon, because people kept asking {him} in.', '{p} of {t} has the name already, and the place for the well. What is missing is a town around it.', 'It turns out that the small bag around {p}\u2019s neck holds one of every seed. {p} means it.'],
      why: ['{p} had wanted to found a town since before {he} could spell it.', 'It was what {p} had always wanted.'], card: 'Is looking for people who will come along and found a town.' },
    side: { begin: ['{s} in {t} have been a minority at every supper for years. {p} says that a supper can also be held somewhere else.', '{i}, say {s}. In {t} most people do not see it that way. {p} wonders whether one has to live where most people do.', '{p} has stopped trying to convince {t}. It is quicker, {he} says, to build a town where it is already so: {i}.', 'Those who hold with {s} have begun to put things aside in {t}: rope, seeds, a good pot. {p} keeps the list.'],
      why: ['{s} wanted to live their own way, and there was no malice in it: {i}.', 'In {t} they were always the ones who thought differently. Here nobody has to explain it: {i}.'], card: 'Wants to live where it goes the way of {s}.' },
    faith: { begin: ['Those in {t} who hold to {f} would like a morning that belongs to them. {p} has asked the sky about it, and the sky was in favor.', '{p} dreamed of a hill with nobody on it, and says that it is meant for {f}. Several people in {t} have begun to dry fruit.', 'It is not easy to be quiet in {t}. {p} would like a place where {f} is not the thing one does behind the shed.', '{p} says that {f} needs room above it. Some in {t} have looked up, and they agree.'],
      why: ['They wanted a place of their own for {f}.', '{f} was one faith among others in {t}. Here it is the first thing in the morning.'], card: 'Wants to go where {f} has a place of its own.' },
    ore: { begin: ['There is hardly any {x} left in {t}. {p} says that there is some elsewhere, that it will not come by itself, and that somebody would have to live next to it.', '{p} knocked on every rock around {t} and heard only rock. Now {he} is asking who would come along, to where the {x} is.', 'Somebody has to live where the {x} is and send it home, said {p} in {t}. Everybody looked at {p}.'],
      why: ['{t} had run out of {x}, and somebody had to live where it is.', 'They went for the {x}, and send some of it home.'], card: 'Wants to go and live where there is {x}.' },
    bread: { begin: ['{n} people eat from the same valley in {t}, and the valley has begun to say so. {p} thinks that some of them should eat somewhere else.', 'The bowls in {t} have been wiped very clean this year. {p} has started asking what grows behind the hills.', '{p} gave half of supper to the children again, and then said to the others in {t} that there must be a valley nobody has eaten yet.'],
      why: ['There were too many mouths in {t} for one valley.', 'They left {t} because the bowls were half full there.'], card: 'Wants to go where there is enough to eat.' },
    wood: { begin: ['Around {t} there are more stumps than trees. {p} walked for half a day for one straight log, and walked home with an idea.', 'One can see very far from {t} now that the trees are gone. {p} has used it to look for other trees.', '{p} of {t} would like to build something, and there is nothing left to build it from. {He} has begun to ask who else likes the sound of an axe.'],
      why: ['The woods around {t} were gone, and somebody remembered what shade is.', 'They went where the trees are.'], card: 'Wants to go where there are still trees.' },
    law: { begin: ['{p} says that in {t} one cannot even sneeze without {h} having an opinion. {He} would like to sneeze somewhere else.', '{p} counted what one has to do in {t} and what one may not. Then {he} counted the days to the next river.', '\u201cI do not want to talk about it anymore,\u201d said {p} in {t}. \u201cI want to live where nobody asks.\u201d It got quiet, and then somebody asked when.', 'As long as {h} has the last word in {t}, {p} will not get a word in. So {he} has begun to pack one thing a day.'],
      under: ['The carts from {t} go to {h}, and come back empty. {p} would like to live in a place that {h} has never heard of.', '{p} will not carry one more basket to {h}. {He} says it quietly, and to those in {t} who have carried the same basket.'],
      why: ['They had had enough of being told how to live.', 'In {t} somebody else had always had the last word.'], card: 'Can no longer bear how things are decided in {t}, and wants to leave.' },
    claim: { begin: ['{h} has laid a finger on an empty corner of the map and asked in {t} who would like to live there. {p} was the first to put up a hand, and the last to notice what for.', '{r} would like to be larger, and nobody lives where it would like to be larger to. {h} of {t} is looking for people who do not mind wind, and has found {p}.', 'Whoever gets there first may say whose it is, says {h} in {t}. {p} is to get there first, for {r}.'],
      why: ['{h} wanted {r} to reach that far, and somebody had to live there.', '{r} sent them, so that nobody else would come first.'], card: 'Is to found a town for {r}.' },
    post: { begin: ['It is a long way from {t} to {o}, and there is no roof on it. {p} has slept in the rain there once too often, and wants to put one up in the middle.', '{p} says that whoever walks from {t} to {o} deserves a bowl of soup halfway. {He} would stay there and cook it.', 'Everybody who goes to {o} comes back to {t} with the same story about the same ditch. {p} would like to build a house next to it, with beds.'],
      why: ['It lies halfway between {t} and {o}, and the travelers needed a roof.', 'Somebody had to cook soup halfway to {o}.'], card: 'Wants to open a house for travelers, halfway to {o}.' },
    company: { begin: ['{p} has nailed a sheet of paper to the largest door in {t}: hands wanted, for a town that does not exist yet. By evening it was full of names.', 'In {t} {p} has rented a table, bought a stamp, and calls it a company. It is going to build a town, and one can sign up until spring.', '{p} has worked out on paper what a new town costs: so many nails, so much bread, so many people. The paper is hanging in {t}, and people stand in front of it.', 'Tools for thirty, blankets for forty, one piano. {p} says that this time a town will be begun properly. In {t} the crates already reach the ceiling.'],
      why: ['{p} founded a company in {t}, and the company founded a town.', 'They came with crates, tools and a plan with a stamp on it.'], card: 'Has signed up with the company that is going to build a town.' },
    sea: { begin: ['There is land on the other side, says {p}. The ships of {t} turn around there every time, and nobody has ever stayed. {p} would stay.', '{p} sits in the harbor of {t} in the evening and looks at the water like somebody who has forgotten something over there.', 'In {t} the children play that they are sailing away forever. {p} watched them for a while and then began to ask what it costs.'],
      why: ['{p} wanted to know how one lives on the other side of the water.', 'The ships of {t} had always turned around there. These people got off.'], card: 'Wants to live on the other side of the water.' },
    far: { begin: ['{p} has nothing against {t}, {he} says. It is only that {he} knows all of it.', 'It has become so loud in {t} that one can hear the neighbors think. {p} dreams of a place where one hears the grass.', '{p} climbed the hill behind {t} and looked in the other direction for once. {He} came home late, and told two others.', 'Nothing is wrong, says {p}, when somebody in {t} asks. There is only a lot of planet, and all of them are sitting in the same place.', '\u201cSomebody has to be the first there,\u201d said {p} in {t}. \u201cWhere?\u201d asked the others. \u201cThat is what I mean,\u201d said {p}.'],
      why: ['Nothing was wrong at home. They only wanted to see who they are somewhere else.', '{p} already knew all of {t}.', 'There was so much planet, and nobody on it.'], card: 'Wants to begin again somewhere, for no reason in particular.' },
    grief: { begin: ['Since {d} is dead, {p} sets the table in {t} for one too many. {He} would like a table that does not know {d}.', 'Every corner of {t} has {d} in it, says {p}. {He} would like to live where the corners are empty.', '{p} has not been back to the river since {d} died. {He} has begun to ask about other rivers.'],
      why: ['After {d} had died, {p} could not stay in {t}.', 'In {t} there was {d} in every corner.'], card: 'Wants to leave, because everything here is full of {d}.' },
    woe: { begin: ['{p} will not build the same house a third time. {He} is leaving {t}, and is not going alone.'], why: ['They had to leave {t}, because of {x}.', 'They had lost their roofs in {t}. It was {x}.', 'After {x} they no longer wanted to live in {t}.'], card: 'Is leaving {t}.' },
    war: { begin: ['{p} has buried enough people in {t}. {He} is taking the children and going, to where nobody has counted spears yet.', '{t} has lost, and {p} does not want to learn what comes next. Some families are packing by candlelight.'], why: ['They fled from {t} after {x}.', 'They had lost {x}, and did not want to be there when it was explained to them.'], card: 'Is fleeing from {t}.' },
    dream: { begin: ['{p} had a dream, and in the dream there was a chimney where there had never been one.'], why: ['{p} had dreamed of it, and then went and looked whether it was there.', 'It began with a dream of {p}\u2019s.'], card: 'Is leaving to begin somewhere else.' },
    rule: { begin: ['{p} is leaving {t}.'], why: ['They had to leave {t}, because of {x}.'], card: 'Is leaving {t}.' }
  };
  var TALKS = ['{list} have asked {p} in {t} when it is going to begin. It has begun, said {p}.', 'In {t} there is a row of bundles behind the door of {p}. {list} have put theirs next to it.', '{list} want to come along with {p}. {t} will be a good deal quieter without them.', '{p} has found company in {t}: {list}. They have already argued about who carries the pot.', 'In the evening {list} sit with {p} and plan a town. So far it has eleven streets and no well.', '{list} have told the others in {t} that they are going with {p}. Somebody cried, and somebody asked about their beds.'],
    NOPLACE = ['Everybody who wants to leave {t} with {p} is ready. Only nobody knows where to yet.', '{p} asks every traveler who comes to {t} about valleys. A place with water would be enough.', 'The bundles in {t} have been packed for so long that a mouse lives in one of them. {p} is still looking for the right place.'],
    LETBE = ['{p} does not talk about leaving {t} anymore. The bundles have been unpacked, one thing at a time.', 'Nothing has come of the new town that {p} of {t} had in mind. The name for it goes to a goat.', '{p} has stayed in {t} after all. {He} says that somebody has to feed the hens.', 'The people who wanted to leave {t} with {p} have married, planted something or changed their minds. {p} has planted something as well.'],
    LEFT = ['{names} left {t} this morning, {w}. {T} came along as far as the last fence.', 'With {n} people, {c} and a pot, {names} set out from {t} to build a town {w}.', '{names} have gone from {t} to live {w}. One of the dogs could not decide and ran back and forth for a while.', '{names} shouldered their bundles and left {t}, {w}. Those who stayed waved until it began to feel silly.', 'There are {n} fewer people in {t} since this morning. {names} are on their way {w}, to stay there.', '{names} are gone, {w}. In {t} somebody has already asked whether anybody needs their shelf.'],
    LEFTSEA = ['{names} went aboard in {t} with everything they own. The ship sat low in the water, and nobody spoke until the harbor was small.', 'The ship that left {t} today will come back without them: {names} are going to stay on the other side.', '{names} sailed from {t} to live somewhere {w}. The last thing they took aboard was a bag of soil.'],
    FLED = ['{names} left {t} before it was light, with what they could carry. It was because of {x}.', '{names} have gone from {t}, because of {x}. Nobody tried to talk them out of it.'],
    CARRY = ['a goat', 'two goats', 'a hen in a basket', 'seven blankets', 'an old map', 'one good axe', 'a bag of seeds', 'a cat that nobody had asked', 'a ladder', 'a very old dog'];
  var HERE = ['{names} set down their bundles, looked at the water and the trees, and said: here. They call it {x}.', 'They wanted to go on for another hour, but {p} sat down and took off {his} shoes. So that is where {x} is.', '{names} have arrived. For a while nobody said anything, and then they all began to talk about where the well goes. It is called {x}.', 'The first thing in {x} was a fire, and the second was an argument about where the smoke goes. {names} live there now.', '{names} drove a post into the ground {w} of {t}. Around that post there is going to be a town, and its name is {x}.', 'Nobody had ever slept in this valley with a roof in mind. {names} are the first, and they call it {x}.', '{p} poured the last water from home onto the ground, and that was the ceremony. {x} has {n} people.', 'It smells different here, said one of the children. {names} smelled it, too, and stayed. The place is called {x}.', '{names} have found the place. It was exactly as described, except for the mosquitoes. They call it {x}.'],
    HERESEA = ['{names} waded ashore with their shoes in their hands. The first thing they built was a fire, and the second was a name: {x}.', 'The ship waited for a day, in case they changed their minds. {names} stayed on the beach and waved. The place is called {x}.'],
    HERECO = ['By noon there was a street of tents, by evening a sign. {x}, it says, and below it, smaller: mind the crates. {names} have arrived.', '{n} people, sixty crates and a plan. In {x} the first house stood before the soup was warm, and it was the office.'],
    AGAIN = ['{names} pushed open a door in {x} that nobody had opened for {y} years. There was a nest behind it. They swept around the nest.', 'There is smoke over {x} again. {names} found walls up to the knee, a path under the grass, and a name in an old story, and kept all three.', '{names} thought that they were the first, until one of them stumbled over a doorstep. {x} had been empty for {y} years. It is not empty now.'],
    NAMED = { again: ['They have kept the old name.'], see: ['Whoever sees it knows why.', 'Nobody had to think about the name for long.', 'The name was there before the first roof was.'], home: ['They miss {t} a little, and are not going to say so.', 'It is not at all like {t}, but that was the point.'], long: ['The name says what they had come for.', 'The name was {p}\u2019s idea. It says everything.'], who: ['{q} was against the name, and is getting used to it.', 'They drew straws for the name, and {q} lost.'] };
  function saying(k, what) { var s = SAY[k] || SAY.far; return s[what] || SAY.far[what]; }

  /* ================================================================ where to */
  /* How far people go on foot to live somewhere, in tiles: a week at first, and farther with every age. */
  function reach(t) { return [430, 460, 560, 680, 840, 1050, 1400, 2000, 2800][G.eraOf(t).id] + 8 * G.levelIn(t, 'travel'); }
  G.placeFor = function (t, k, crew, x) {
    var S = G.S, w = WHY[k] || WHY.rule, a = spotOf(t), R = reach(t), ship = V.shipHere(t), r = G.realmOf && G.realmOf(t), l, i, q, road, o; x = x || {}; if (full()) return null;
    o = x.to && town(x.to); o = o && spotOf(o);
    l = (S.sites || NONE).map(function (s) {
      var g = V.goalOf(s), d = P.dist(a.x, a.y, g.x, g.y), v, u, old, near = 1e9; if (!V.clear(s.cx, s.cy) || (d > R * 1.25 && !ship) || d > 9500) return null;
      v = s.score * 0.25 - d / R * (w.far < 0 ? 3.2 : 2) + w.far * Math.min(1.6, d / R) * 2.2 + G.rnd();
      S.towns.forEach(function (q) { if (q === t) return; u = P.dist(g.x, g.y, (q.cx || 0) * P.CW + q.camp.x, (q.cy || 0) * P.CH + q.camp.y); if (G.oneCountry && G.oneCountry(q, t)) near = Math.min(near, u); if (u < 400) v -= G.oneCountry && G.oneCountry(q, t) ? 0.1 : 0.8; });
      if (k === 'ore' && x.item) v += s.ore && s.ore[x.item] >= G.STUFF[x.item].much * 0.6 ? 6 : -4;
      if (k === 'claim') v += 1.4 - Math.abs(Math.min(near, d) - 420) / 300;
      if (o) { u = P.dist(o.x, o.y, g.x, g.y); v += 4 - (d + u - P.dist(a.x, a.y, o.x, o.y)) / 70 - Math.abs(d - u) / 260; }
      if (k === 'sea' || k === 'company' || ship) { if (s.coast === undefined) s.coast = V.waterBy(g.x, g.y, 72) ? 1 : 0; v += s.coast * (k === 'sea' ? 2 : 0.7); if (k === 'sea' && d < R * 0.8) v -= 2.5; }
      old = G.ruinOf(s.cx, s.cy); if (old) { u = G.since(old.until); v += (u > 6 ? 0.8 : -2.5) - (old.spent || 0) * 3; }
      if (s.by && crew && crew.some(function (p) { return p && p.id === s.by; })) v += 1; return [v, s, g, d];
    }).filter(Boolean).sort(function (p, q) { return q[0] - p[0]; });
    if (k === 'ore' && l.length && l[0][0] < 1) l = []; if (o && l.length && l[0][0] < 1) l = [];
    for (i = 0; i < l.length && i < 3; i++) { q = l[i]; road = V.route(t, q[2].x, q[2].y, Math.min(2800, Math.max(700, R * 1.3))); if (road && (road.k !== 'walk' || road.len < R * 2)) return { goal: q[2], road: road, site: q[1] }; }
    return w.flight || x.anywhere ? wild(t, w.far, R) : null;
  };
  /* Nobody has told them about a place, and they go all the same, until it is good. */
  function wild(t, far, R) {
    var S = G.S, a = spotOf(t), i, n = 0, c, key, q, g, road, u, d;
    for (i = 0; i < 40 && n < 3; i++) {
      u = G.rnd() * 6.2832; d = G.range(300, Math.max(430, R * (far > 0.5 ? 1 : 0.75))); c = P.land(P.wrap(a.x + Math.cos(u) * d), a.y + Math.sin(u) * d * 0.85); key = c.cx + ',' + c.cy; S.nosite = S.nosite || {};
      if (S.nosite[key] || !V.clear(c.cx, c.cy)) continue; if (Math.abs(P.lat(c.cy * P.CH)) > 1.05 || !V.green(c.cx, c.cy)) { S.nosite[key] = 1; continue; }
      n++; q = V.placeIn(c.cx, c.cy); if (!q) { S.nosite[key] = 1; continue; } g = V.goalOf({ cx: c.cx, cy: c.cy, x: q.x, y: q.y }); road = V.route(t, g.x, g.y); if (road) return { goal: g, road: road, site: null };
    }
    return null;
  }

  /* ================================================================ who goes along */
  function keep(n) { return Math.max(10, Math.ceil(n * 0.64)); }               // so many stay, or there is nobody to put the light out
  /* People go as they live: a couple or somebody alone, with the children who still need them. */
  function units(t, l) {
    var done = {}, out = []; l.filter(function (p) { return G.age(p) >= 17; }).sort(function (a, b) { return a.born - b.born; }).forEach(function (p) {
      var m, u; if (done[p.id]) return; m = p.mate && person(p.mate); if (m && l.indexOf(m) < 0) m = null; u = { p: p, two: m ? [p, m] : [p], all: null, no: p.leaving || (m && m.leaving) || p.from === 'garden' || (m && m.from === 'garden') || p.sick || (m && m.sick) || (!m && p.mate && person(p.mate)) };
      u.all = u.two.concat(l.filter(function (k) { return G.age(k) < 17 && (u.two.indexOf(person(k.mom)) >= 0 || u.two.indexOf(person(k.dad)) >= 0 || u.two.some(function (q) { return k.foster === q.id; })); })).filter(function (k, i, a) { return a.indexOf(k) === i && !done[k.id]; }); if (u.all.some(function (k) { return k.leaving || k.sick; })) u.no = 1;
      u.all.forEach(function (k) { done[k.id] = 1; }); out.push(u);
    }); return out;
  }
  function kin(a, b) { return a.mom && (a.mom === b.mom || a.dad === b.dad) || a.mom === b.id || a.dad === b.id || b.mom === a.id || b.dad === a.id; }
  /* How readily they would go along with somebody, and how much the others would like to have them along. */
  function eager(u, lead, q, t, crew) {
    var s = 0, n = u.two.length, k = q.k, know = 0, w = { m: 0, f: 0 }; u.two.forEach(function (p) {
      var a = G.age(p); s += Math.min(1.3, (p.bond[lead.id] || 0) / 45) + (kin(p, lead) ? 0.7 : 0) + p.trait.curious * 0.7 + p.trait.hardy * 0.5 - (a > 46 ? (a - 46) * 0.12 : 0) + (G.goalPull ? G.goalPull(p, 'settle') * 0.8 : 0) + (p.home ? 0 : 0.6) - (t.rule && t.rule.head === p.id ? 2 : 0);
      if (k === 'side') s += p.side === q.id2 ? 2.2 : -1.6; if (k === 'faith') s += p.faith && p.faith.id === q.id2 ? 2.2 : -1.6; if (k === 'law') s += 0.3 + (50 - G.approves(p, t)) / 18; if (k === 'ore' || k === 'wood') s += (p.skill.gather || 0) / 80;
      if (k === 'company') s += ((p.skill.build || 0) + (p.skill.craft || 0)) / 90; if (k === 'claim') s += 0.5 + (t.rule && t.rule.head ? (p.bond[t.rule.head] || 0) / 60 : 0);
      for (var i in t.known) if (t.known[i].who && t.known[i].who.indexOf(p.id) >= 0 && G.item(i) && G.item(i).era < 4 && !crew.some(function (c) { return t.known[i].who.indexOf(c.id) >= 0; })) know++;
    });
    crew.forEach(function (p) { if (G.age(p) > 15 && G.age(p) < 46) w[p.sex]++; }); if (n < 2) s += (u.p.sex === 'f' ? w.m - w.f : w.f - w.m) * 0.8;       // nobody founds a town with five brothers
    return s / n + Math.min(0.9, know * 0.05) + G.rnd() * 0.8;
  }
  function crewFor(t, q) {
    var l = folk(t), all = units(t, l), lead = person(q.by), out = [], room = l.length - keep(l.length); all.sort(function (a, b) { return (b.two.indexOf(lead) >= 0 ? 1 : 0) - (a.two.indexOf(lead) >= 0 ? 1 : 0); });
    all.forEach(function (u) { if (u.no || !u.two.some(function (p) { return p.id === q.by || q.with.indexOf(p.id) >= 0; }) || out.length + u.all.length > Math.max(room, 4)) return; out = out.concat(u.all); });
    return out.indexOf(lead) >= 0 && lead ? out : [];
  }
  function viable(l) { var f = 0, m = 0, n = 0; l.forEach(function (p) { var a = G.age(p); if (a < 16) return; n++; if (a < 44) { if (p.sex === 'f') f++; else m++; } }); return l.length >= 4 && n >= 3 && f > 0 && m > 0; }

  /* ================================================================ once a day, in every town */
  G.partings = function (t) {
    var S = G.S, l = S.partings || (S.partings = []), q, n, v, w = {}, sum = 0, k, r, f; if (t.over) { closing(t); return; } if (care(t)) return;
    q = l.filter(function (q) { return q.town === t.id; })[0]; if (q) { talk(t, q); return; }
    n = folk(t).length; if (n < 15 || full()) return; f = t.sent !== undefined ? years(t.sent) : G.since(t.founded) - (t === S.towns[0] ? 13 : 6);          // a village has to have grown up itself first
    r = 0.21 * mood() * ease() * G.clamp((n - 12) / 11, 0, 1.4) * G.clamp((f - 1.5) / 8, 0, 1) * (1 + 0.08 * Math.max(0, G.eraOf(t).id - 3)); if (!yearly(r * 2.4)) return;
    v = look(t); if (G.warOf && G.warOf(t)) return; for (k in FELT) { w[k] = FELT[k](v) || 0; sum += w[k]; } if (!sum || G.rnd() > (0.55 + Math.min(1.85, sum * 0.5)) / 2.4) return;
    r = G.rnd() * sum; for (k in w) if (w[k] && (r -= w[k]) <= 0) break; if (v.out[k]) begin(t, k, v.out[k], n);
  };
  function begin(t, k, o, n) {
    var S = G.S, w = WHY[k], p = o.by, q, size = Math.min(Math.round(G.range(w.size[0], w.size[1])), n - keep(n)); if (size < 4 || !p) return null;
    q = { id: G.id(), town: t.id, k: k, by: p.id, name: p.name, with: [], n: size, since: Math.round(now()), ready: Math.round(G.inYears(G.range(w.wait[0], w.wait[1]))), x: o.x || {}, st: 'talk', told: 0 };
    if (o.item) q.item = o.item; if (o.to) q.to = o.to; if (o.id) { q.id2 = o.id; q.name2 = o.name; } if (o.realm) q.realm = o.realm; if (o.u) q.u = 1;
    S.partings.push(q); p.bother.travel = Math.min(100, (p.bother.travel || 0) + 30); tell('leave', fill(one(o.u ? SAY.law.under : saying(k, 'begin')), words(t, q, p)), [p]); G.emit('parting', { what: 'begins', parting: q, town: t }); return q;
  }
  function words(t, q, p) { return he(p || person(q.by) || { name: q.name }, Object.assign({ t: low(t) }, q.x)); }
  function drop(t, q, said) { var S = G.S, i = S.partings.indexOf(q), p = person(q.by); if (i >= 0) S.partings.splice(i, 1); if (said && p) tell('leave', fill(one(LETBE), words(t, q, p)), [p]); t.sent = Math.round(now() - DAY * YEAR * 5); G.emit('parting', { what: 'ends', parting: q, town: t }); }
  /* They talk about it, others join in, and one morning after the winter they go. */
  function talk(t, q) {
    var p = person(q.by), l, all, crew, place, best, n = 0, s; q.with = q.with.filter(function (id) { var o = person(id); return o && o.town === t.id; });
    if (!p || p.town !== t.id && !p.at && !p.guest) { p = q.with.map(person).filter(function (o) { return o && G.age(o) >= 18; })[0]; if (!p) { drop(t, q, false); return; } q.by = p.id; q.name = p.name; q.with = q.with.filter(function (id) { return id !== p.id; }); }
    if (p.at || p.guest || p.leaving) return; if (years(q.since) > 6) { drop(t, q, true); return; }
    l = folk(t); all = units(t, l); crew = crewFor(t, q);
    if (crew.length < q.n && yearly(4)) {
      best = all.filter(function (u) { return !u.no && crew.indexOf(u.p) < 0 && crew.length + u.all.length <= Math.max(q.n + 1, 5) && l.length - crew.length - u.all.length >= keep(l.length) - 1; }).map(function (u) { return [eager(u, p, q, t, crew), u]; }).filter(function (o) { return o[0] > 0.55; }).sort(function (a, b) { return b[0] - a[0]; })[0];
      if (best) { best[1].two.forEach(function (o) { if (o !== p && q.with.indexOf(o.id) < 0) q.with.push(o.id); o.bother.travel = Math.min(100, (o.bother.travel || 0) + 15); }); if (!q.told && q.with.length > 2) { q.told = 1; if (G.chance(0.55)) tell('leave', fill(one(TALKS), words(t, q, p)).replace('{list}', G.cap(names(q.with.map(person).filter(Boolean), 3))), [p].concat(q.with)); } }
    }
    if (now() < q.ready || (q.next || 0) > now() || !viable(crew) || (G.seasonOf ? G.seasonOf(t) : G.date().season) === 3 || (G.warOf && G.warOf(t)) || full()) return;
    if (crew.length < q.n * 0.7 && years(q.ready) < 1) return;
    q.next = Math.round(G.inYears(0.2)); q.st = 'ready'; place = G.placeFor(t, q.k, crew, { item: q.item, to: q.to, anywhere: years(q.ready) > 2.2 });
    if (!place) { if (q.told < 2 && years(q.ready) > 0.8) { q.told = 2; tell('leave', fill(one(NOPLACE), words(t, q, p)), [p]); } return; }
    go(t, q, crew, place);
  }
  /* Of everything there are at least two of, one goes along, and food for the first weeks. A company brings more. */
  function load(t, crew, k) {
    var stock = t.stock, cargo = {}, i, n, it, big = k === 'company' ? 3 : 1, part = G.clamp(crew.length / Math.max(8, folk(t).length) + 0.12, 0.2, 0.5);
    for (i in stock) { it = G.item(i); if (!it || it.kind === 'raw' || it.kind === 'food' || !(stock[i] >= 2)) continue; n = Math.min(2 * big, Math.floor(stock[i] / 2)); cargo[i] = n; stock[i] -= n; }
    for (i in stock) { it = G.item(i); if (!it || !(it.food || /^(stick|stone|fiber|cord|log|leaf|clay|plank|brick|nails|cloth)$/.test(i))) continue; n = Math.min(26 * big, Math.floor(stock[i] * part)); if (n > 0) { cargo[i] = (cargo[i] || 0) + n; stock[i] -= n; } if (!(stock[i] > 0)) delete stock[i]; }
    cargo.berry = Math.max(cargo.berry || 0, 14 + crew.length); cargo.nut = Math.max(cargo.nut || 0, 10 + crew.length); cargo.stick = Math.max(cargo.stick || 0, 10); return cargo;
  }
  function go(t, q, crew, place) {
    var S = G.S, trip = V.start({ why: 'settle', town: t, crew: crew, road: place.road, goal: place.goal, cargo: load(t, crew, q.k) }), i = S.partings.indexOf(q); if (i >= 0) S.partings.splice(i, 1);
    q.x.w = whereTo(t, place.goal, place.road.len); trip.part = { k: q.k, by: q.by, name: q.name, x: q.x }; if (q.realm) trip.part.realm = q.realm; if (q.to) trip.part.to = q.to; if (q.id2) { trip.part.id = q.id2; trip.part.name2 = q.name2; } if (q.item) trip.part.item = q.item; if (q.u) trip.part.u = 1;
    t.sent = Math.round(now()); S.founding = S.tick; if (place.site) S.sites = S.sites.filter(function (s) { return s !== place.site; }); if (!trip.sea && !trip.ship) ride(t, trip); G.emit('parting', { what: 'leaves', parting: q, town: t, trip: trip }); return trip;
  }
  /* In later ages nobody walks for weeks with a wardrobe: they take the train as far as it goes, or the car. */
  function ride(t, trip) { var e = G.eraOf(t).id, far = trip.len > 300; if (!far) return; if (G.knows(t, 'car') && e > 7) trip.ride = 'car'; else if (G.knows(t, 'steam_train') && e > 5) trip.ride = 'train'; }
  var wayPace = G.wayPace; G.wayPace = function (t) { return (wayPace ? wayPace(t) : 1) * (t.ride === 'car' ? 4 : t.ride === 'train' ? 3 : 1); };
  /* js/48-voyage.js: the last bundle is on somebody's back. */
  G.wentOut = function (t, crew, home) {
    var q = t.part, p = person(q.by) || crew[0], grown = crew.filter(function (o) { return G.age(o) >= 14; }), o = words(home, q, p), l = q.k === 'woe' || q.k === 'war' ? FLED : t.sea && G.chance(0.7) ? LEFTSEA : LEFT; o.w = q.x.w || whereTo(home, t.goal, t.len); o.names = names(grown.length ? grown : crew); o.n = crew.length > 12 ? crew.length : count(crew.length); o.c = G.pick(CARRY); o.T = G.cap(o.t); o.x = q.x.x || 'what happened';
    tell('leave', fill(one(l), o).replace(/, near /g, ' and are going to live near '), crew, true);
  };
  /* Somebody would like to look for a place themselves: they are the first to go exploring. */
  var pull = G.goalPull; G.goalPull = function (p, what) { var l = G.S.partings, i; if (what === 'journey' && l) for (i = 0; i < l.length; i++) if (l[i].by === p.id) return (pull ? pull(p, what) : 0) + 30; return pull ? pull(p, what) : 0; };

  /* ================================================================ what it is called
     After what they see there, after what they had come for, after whoever says that they do not want it, or after home. No two alike, not even with towns that are gone. */
  var SEE = {
    sea: ['Gullhaven', 'Saltmeadow', 'Longshore', 'Driftwood Bay', 'Seaholly', 'Foamlight', 'Kelpmouth', 'Shellstrand', 'Whalesong', 'Ebbstead', 'Netmender', 'Saltlantern', 'Anchor Rest', 'Tidewick', 'Pearlhook', 'Barnacle Row', 'Herringlight', 'Crabwalk', 'Ninth Wave', 'Oarsend', 'Mackerel Sky', 'Limpet Stairs', 'Wetrope', 'Lobster Moon', 'Puffin Ledge', 'Seven Gulls', 'Low Tide', 'Windsock', 'Brinewell', 'Sailmaker', 'Cuttlebone', 'Harborless', 'Spindrift'],
    woods: ['Hazelbank', 'Owlwood', 'Mossgate', 'Oakhollow', 'Ferngate', 'Acornstead', 'Badgerholt', 'Pinewhistle', 'Deerleap', 'Elderbough', 'Mushroom Dell', 'Barkhaven', 'Thistlegate', 'Woodlark', 'Squirrel Gate', 'Foxglove', 'Nutshade', 'Antlerwood', 'Birchlight', 'Resin Hill', 'Mothlight', 'Greenceiling', 'Woodpecker Row', 'Brackenfold', 'Hedgehog Hollow', 'Ivy Chair', 'Twigharp', 'Beechmast', 'Cuckoo Corner', 'Moss Stairs', 'Wolfsleep', 'Truffle Bank'],
    water: ['Reedwater', 'Otterbend', 'Willowford', 'Heronsmere', 'Stillpool', 'Duckfall', 'Lilybank', 'Threefords', 'Eelbrook', 'Mistpool', 'Damselfly', 'Pebblebrook', 'Trout Ladder', 'Kingfisher', 'Frogsong', 'Minnow Bend', 'Wet Boots', 'Beaver Lodge', 'Swanlanding', 'Watermint', 'Slowriver', 'Pikemouth', 'Marshlantern', 'Cattail', 'Ferry Bench', 'Newt Pond', 'Skipping Stone', 'Goosewade', 'Rushwhistle', 'Dipper Rock', 'Mudlark', 'Rainbarrel'],
    warm: ['Greenhollow', 'Figgrove', 'Sunfall', 'Amberfield', 'Lizard Rock', 'Datewell', 'Palmshade', 'Cricketsong', 'Honeydune', 'Long Noon', 'Melonfield', 'Goldsand', 'Parrot Tree', 'Firefly', 'Gecko Wall', 'Sweetwell', 'Warmstone', 'Barefoot', 'Jasmine Step', 'Shade of Three', 'Cicada', 'Saffron Hill', 'Tortoise Gate', 'Dustbell', 'Slow Lizard', 'Orangewood', 'Hammock Row', 'Drywhistle', 'Noonbell', 'Pepper Tree'],
    open: ['Highgrass', 'Larkfield', 'Windhollow', 'Farlight', 'Goldmead', 'Newhearth', 'Clovermeet', 'Haywick', 'Quailrun', 'Bellmeadow', 'Wideacre', 'Kitewind', 'Morrowfield', 'Firstlight', 'Poppyfield', 'Lanternfield', 'Evenmead', 'Swallowtail', 'Crossways', 'Beemeadow', 'Tall Sky', 'Hareleap', 'Thistledown', 'Ryewhisper', 'Open Gate', 'Cloudshadow', 'Molehill', 'Haymoon', 'Sundial', 'Grasshopper', 'Dandelion', 'Sevenwinds', 'Mousetrack', 'Buttercup Rise', 'Barleyseat', 'Ploverstep'],
    hill: ['Stonyford', 'Clayhill', 'Graywall', 'Ramstep', 'Flintmoor', 'Goatstep', 'Echo Rock', 'Cairnfold', 'Slatehollow', 'Rookstone', 'Thunderledge', 'Copperfold', 'Boulderwick', 'Marmot Hill', 'Ibex Ledge', 'Upperwell', 'Crow\u2019s Chair', 'Gray Shoulder', 'Snowgate', 'Kestrel Nest', 'Juniper Gap', 'Grindstone', 'Echo Stairs', 'Ravenstep', 'Scree', 'Badger Tooth', 'Lichenwall', 'Two Goats', 'Coldspoon', 'Windbreak', 'Hawkledge', 'Long Climb']
  }, LONG = {
    room: ['Elbowroom', 'Own Door', 'Second Kettle', 'Wide Bed', 'Quiet Nights', 'Four Corners of Our Own'], seen: ['As Promised', 'Told You So', 'Just Behind', 'The Good Valley', 'Over the Hill'], goal: ['First Post', 'Grass Street', 'Someday', 'At Last'], side: ['Plainword', 'Own Way', 'Fair Table', 'Likemind'], faith: ['Candlewait', 'Listening Hill', 'Skywait', 'Quietbell'],
    law: ['Open Hand', 'No Fences', 'Looser Knot', 'Nobody\u2019s Chair', 'Unasked'], rule: ['Open Hand', 'Far Enough', 'Own Fire', 'Unasked'], bread: ['Full Table', 'Second Helping', 'Breadhill', 'Butterside'], wood: ['Talltimber', 'Uncut', 'Shade Again'], woe: ['High and Dry', 'Afterstorm', 'Stillground', 'Both Feet', 'Drydoor'], war: ['Lowvoice', 'Laid-Down Spears', 'Far Enough', 'No Drum'],
    claim: ['Far Post', 'Edgestone', 'Last Fence', 'Outer Gate', 'Flagpole'], post: ['Halfway', 'Longbench', 'Lantern Stop', 'Warm Soup', 'Twelve Stools', 'Midroad'], company: ['Whistle Halt', 'Smokestack', 'Ledgerfield', 'Hundred Crates', 'New Works', 'Signpost'], sea: ['The Other Side', 'Two Tides', 'Morning Shore', 'Beyond the Swell'], far: ['Next Valley', 'Farther On', 'Still Walking', 'Thisfar', 'One More Hill'], grief: ['Evening Lamp', 'Lighter Days', 'Forgetting Hill'], dream: ['Pillow Hill', 'Eyes Shut', 'The Dreamt Hill', 'Halfasleep'],
    stone: ['Quarrystep', 'Good Stone'], copper_ore: ['Copperstep', 'Greenrock'], tin_ore: ['Tinwhistle', 'Tinpot'], iron_ore: ['Rustwater', 'Redhammer'], coal: ['Blackpocket', 'Sootfield'], salt: ['Salt Kettle', 'Whitepan'], oil: ['Slickpond', 'Lampwell'], gold: ['Glimmer Creek', 'Goldtooth']
  }, WHOSE = { sea: ['Landing', 'Oar', 'Lantern'], woods: ['Clearing', 'Axe', 'Shade'], water: ['Ford', 'Bucket', 'Bend'], warm: ['Shade', 'Hammock', 'Well'], open: ['Field', 'Hat', 'Bench'], hill: ['Ledge', 'Stairs', 'Rest'] };
  var FRONT = ['Barley', 'Bramble', 'Brindle', 'Candle', 'Chalk', 'Cinder', 'Cobble', 'Crane', 'Dew', 'Ember', 'Fawn', 'Feather', 'Finch', 'Gorse', 'Heather', 'Kettle', 'Linen', 'Marigold', 'Nettle', 'Oat', 'Onion', 'Plum', 'Quill', 'Rowan', 'Saffron', 'Sloe', 'Sorrel', 'Sparrow', 'Tansy', 'Thimble', 'Thrush', 'Turnip', 'Velvet', 'Walnut', 'Wax', 'Weather', 'Wicker', 'Bracken', 'Button', 'Cuckoo', 'Dapple', 'Fennel'],
    BACK = { sea: ['strand', 'wake', 'tide', 'mast'], woods: ['shade', 'holt', 'bough', 'thicket'], water: ['wade', 'pool', 'bend', 'reed'], warm: ['dune', 'noon', 'well', 'palm'], open: ['lea', 'mead', 'wind', 'gate'], hill: ['step', 'ledge', 'crag', 'fold'] };
  function used() { var S = G.S, u = {}, h = {}; function add(n) { n = String(n).toLowerCase(); u[n] = 1; h[n.replace(/^(the|new|far|little) /, '').slice(0, 4)] = 1; } S.towns.forEach(function (t) { add(t.name); }); (S.ruins || NONE).forEach(function (r) { add(r.name); }); (S.lands || NONE).forEach(function (l) { u[String(l.name).toLowerCase()] = 1; }); (S.realms || NONE).forEach(function (r) { u[String(r.name).toLowerCase()] = 1; }); return { u: u, h: h }; }
  function fresh(l, u, alike) { l = l.filter(function (n) { n = n.toLowerCase(); return !u.u[n] && (alike || !u.h[n.replace(/^(the|new|far|little) /, '').slice(0, 4)]); }); return l.length ? G.pick(l) : null; }
  /* kind: what the land there is like. trip: who comes, and why. Gives {name, how: see | long | who | home | again}. */
  G.townName = function (kind, trip, home, old) {
    var u = used(), q = (trip && trip.part) || {}, k = q.k || (trip && trip.left ? 'rule' : 'far'), r = G.rnd(), crew = trip ? trip.crew.map(person).filter(Boolean) : NONE, p = person(q.by) || crew[0], h = home ? home.name.replace(/^(The|New|Far|Little|Other) /, '') : 'Hearth', n;
    if (old && G.chance(0.7) && !G.S.towns.some(function (t) { return t.name === old.name; })) return { name: old.name, how: 'again' };
    if (r < 0.2 && (n = fresh((LONG[q.item] || NONE).concat(LONG[k] || NONE), u))) return { name: n, how: 'long' };
    if (r > 0.92 && p && p.name && (n = fresh(WHOSE[kind].map(function (w) { return p.name + '\u2019s ' + w; }), u, true))) return { name: n, how: 'who' };
    if (r > 0.83 && home && !/\u2019/.test(h) && (n = fresh(['New ' + h, 'New ' + h, 'Little ' + h, 'Far ' + h, 'Other ' + h], u, true))) return { name: n, how: 'home' };
    n = fresh(SEE[kind], u) || fresh(SEE.open, u) || fresh(FRONT.map(function (f) { return f + G.pick(BACK[kind]); }), u) || fresh(SEE[kind].concat(SEE.open), u, true) || fresh([].concat.apply([], FRONT.map(function (f) { return Object.keys(BACK).reduce(function (a, b) { return a.concat(BACK[b].map(function (e) { return f + e; })); }, []); })), u, true);
    return { name: n || 'New ' + h + ' ' + (G.S.towns.length + 1), how: 'see' };
  };

  /* ================================================================ they are there */
  /* js/48-voyage.js has set the camp down. Why they are here is kept for good, and the rest of it is told. */
  G.began = function (t, home, trip, crew, called, old) {
    var S = G.S, q = trip.part || { k: 'rule', by: (crew[0] || {}).id, name: (crew[0] || {}).name || 'Somebody', x: { x: trip.left ? trip.left.name : 'a quarrel' } }, p = person(q.by) || crew[0], grown = crew.filter(function (o) { return G.age(o) >= 14; }), o = words(home, q, p), other = grown.filter(function (o) { return o !== p; })[0] || p, l, y = old ? Math.max(1, Math.round(G.since(old.until))) : 0, text, k;
    if (p) t.founders = [p.id].concat(grown.filter(function (o) { return o !== p; }).map(function (o) { return o.id; })).slice(0, 4);
    text = q.k === 'law' && q.u ? 'They had had enough of carrying baskets to {h}.' : G.pick(saying(q.k, 'why')); t.why = { k: q.k, by: q.by, name: q.name, text: tidy(fill(text, o)) }; if (called) t.named = called; if (trip.goal) o.w = whereTo(home, trip.goal, trip.len);
    o.names = names(grown.length ? grown : crew); o.x = t.name; o.n = crew.length > 12 ? crew.length : count(crew.length); o.y = y < 13 ? count(y) : y; o.w = String(o.w || 'far away').replace(/^near /, 'not far from ');
    l = old && called === 'again' ? AGAIN : q.k === 'company' ? HERECO : trip.anchor || (trip.legs[0] && trip.legs[0].sea) ? HERESEA : HERE; o.q = other ? other.name : o.p; text = fill(one(l), o).replace(/for one years/g, 'for a year');
    if (called && l !== AGAIN && NAMED[called] && G.chance(0.4)) text += ' ' + tidy(fill(G.pick(NAMED[called]), o));
    tell('town', text, crew, true); stir(0.14); t.care = { d: Math.round(8 + 10 * G.hash(t.id, 2, 7)), n: crew.length, beds: 0 }; crew.forEach(function (c) { c.bother.travel = 0; c.need.joy = Math.min(100, c.need.joy + 12); });
    if (S.partings) S.partings = S.partings.filter(function (w) { return !crew.some(function (c) { return c.id === w.by; }); });
    k = G.tie && G.tie(home, t); if (k && !trip.left) { k.warmth = Math.max(k.warmth, q.k === 'law' ? 56 : 76); k.met = Math.max(k.met || 0, 1); } if (q.k === 'war' && k) k.warmth = 60;
    if (q.to && town(q.to) && G.tie) { k = G.tie(town(q.to), t); k.warmth = Math.max(k.warmth, 70); k.met = Math.max(k.met || 0, 1); }
    if (q.k === 'claim' && q.realm && G.realmOf && (k = G.realmOf(home)) && k.id === q.realm && G._realms) { t.asked = true; G._realms.enter(k, t, 'grown', 74); }
  };
  /* Those who had to go, not because of the others but because of the river or of a war, are not angry with anybody at home. */
  G.partOf = function (who, crew) { var k = who && who.k, p = crew[0]; if (!/^(woe|war|dream)$/.test(k)) return null; return { k: k, by: k === 'dream' && person(who.id) ? who.id : p.id, name: k === 'dream' ? who.name : p.name, x: { x: who.name } }; };

  /* ================================================================ the first years
     Doubts: they come with hunger, with a death, with an empty bed and with a winter, and they go with a roof, a birth and a cart from home. At a hundred somebody says it out loud: we are going back. */
  function grownOf(l) { return l.filter(function (p) { return G.age(p) >= 17; }); }
  function doubt(t, n) { if (t && t.care) t.care.d = Math.round(G.clamp(t.care.d + n, 0, 130) * 10) / 10; }
  var WAVER = ['In {x} somebody has worked out how many days it is back to {h}. Nobody had asked. Everybody listened.', '{p} looked at the empty jars in {x} and said that at home one of them would be full by now. It was quiet for a while after that.', 'One of the children in {x} asked when they are going home. {p} said: this is home. It took {him} a moment.', 'The wind in {x} comes through every wall there is. {p} has begun to say the word {h} in {his} sleep.', '{p} has put the bundle back beside the door in {x}. It is not packed yet. It is only there.'],
    SENDS = ['A cart has left {h} for {x}: food, rope, and a letter that says there is no need to thank anybody.', '{names} are on the way from {h} to {x} with everything that people there forgot to take along, and a cake.', 'They have heard in {h} how it is in {x}. {names} left the same day, with full arms.', '{h} is sending {x} a few things. On top lies something that somebody has knitted.'],
    COMES = ['{names} have followed the others from {h} to {x}. There was a bed free, and a pot that needed stirring.', '{names} came to {x} from {h}, only to have a look, and have unpacked.', '{names} moved from {h} to {x}. Four more hands, said the people of {x}, and counted them twice.', 'There is somebody new in {x}: {names}, from {h}. Until then everybody there had been there from the beginning.'],
    HOLDS = ['{x} has made it through the first years. {n} people live there, and nobody talks about going home anymore. When they say home, they mean {x}.', 'Somebody in {x} planted a tree that will not carry fruit for ten years. So they are staying.', 'In {x} there is a child now who has never been anywhere else, and thinks that this is what the world looks like.'];
  function care(t) {
    var S = G.S, c = t.care, y, all, n, l, d, L, o, p, passed = G.today().passed / YEAR, f; if (t === S.towns[0]) return false;
    y = G.since(t.founded); all = G.peopleOf(t); n = all.length; if (!n) { over(t, 'empty', null); return true; } if (all.every(function (p) { return G.age(p) < 15; })) return fetched(t, all); if (y > 13) { if (c) delete t.care; return dim(t, all); }
    if (!c) { if (y > 1.5) return dim(t, all); c = t.care = { d: 10, n: n, beds: 0 }; }
    l = grownOf(all); f = inTown(t, function () { return G.comfort(); }); L = 0.5 + 1.2 * G.hash(t.id, 5, S.seed); d = y < 5 ? 11 * L : -14;
    if (folk(t).length) { if (f.food < 46) d += (46 - f.food) * 2; if (f.joy < 45) d += 9; } if (l.length < 3) d += 26; if (!pairs(l)) d += 13; o = 0; S.builds.forEach(function (b) { var it = b.town === t.id && b.k !== 'site' && G.item(b.k); if (it && it.beds) o += it.beds; }); if (y > 0.8) d += o < n * 0.5 ? 14 : o >= n ? -9 : 0;
    if (Math.abs(P.lat((t.cy || 0) * P.CH)) > 0.86 && y < 4) d += 8; if (o > c.beds) { doubt(t, -4); c.beds = o; } if (n > c.n) { doubt(t, -5 * (n - c.n)); c.n = n; } doubt(t, d * passed);
    p = l.slice().sort(function (a, b) { return a.trait.hardy - b.trait.hardy; })[0]; o = home(t);
    if (c.d > 56 && !c.said && p && o) { c.said = 1; tell('leave', fill(one(WAVER), he(p, { x: low(t), h: low(o) })), [p]); }
    if (o && yearly(f.food < 44 || c.d > 58 ? 3 : y < 2 ? 0.45 : 0) && (c.help || 0) < now()) send(o, t);
    if (o && y > 0.7 && n < 13 && yearly(l.length < 5 || !pairs(l) ? 0.45 : 0.16)) follow(o, t);
    if (c.d < 100 || y < 0.5) { if (y > 6 && n > 7 && c.d < 30 && !c.holds && yearly(0.5)) { c.holds = 1; stir(0.1); if (G.chance(0.6)) tell('town', fill(one(HOLDS), { x: low(t), n: n > 12 ? n : count(n) }), []); } return false; }
    return quit(t, all);
  }
  /* Only children are left. Nobody waits until morning with that. */
  var FETCH = ['There was nobody left in {x} but {names}. {p} of {h} walked all night, and has brought them home. {x} is empty now.', '{names} were alone in {x}. {p} came from {h} with a cart and two blankets, and did not ask anything until they had eaten.'];
  function fetched(t, all) {
    var o = home(t) || G.S.towns[0], p = grownOf(folk(o)).filter(function (q) { return G.age(q) < 60; }).sort(function (a, b) { return b.trait.kind + (b.mate ? 0.3 : 0) - a.trait.kind - (a.mate ? 0.3 : 0); })[0]; if (!p || o === t) return false; if (all.some(function (c) { return c.at || c.leaving; })) return true;
    all.forEach(function (c) { settleIn(c, o); if (!person(c.mom) && !person(c.dad)) c.foster = p.id; G.bond(p, c, 30); }); G.folkChanged(); G.homesChanged = true; tell('town', fill(one(FETCH), he(p, { x: low(t), h: low(o), names: names(all) })), all.concat(p), true); over(t, 'last', o.id); return true;
  }
  /* Could there be children one day? */
  function pairs(l) { var f = 0, m = 0; l.forEach(function (p) { var a = G.age(p); if (a > 43) return; if (p.sex === 'f') f++; else m++; }); return f > 0 && m > 0; }
  /* The town they came from, or whoever else is a friend and close. */
  function home(t) {
    var h = town(t.from), q = h && tie(h, t); if (h && h !== t && !h.over && !(t.left && t.left.from === h.id && q && q.warmth < 45) && !(q && (q.closed || q.war))) return h;
    return G.S.towns.filter(function (o) { var q = o !== t && !o.over && tie(o, t); return q && !q.closed && !q.war && q.warmth > 45; }).sort(function (a, b) { return away(a, t) - away(b, t); })[0] || null;
  }
  function send(o, t) {
    var S = G.S, trip, n = {}, k, l, m; if (o.over || folk(o).length < 9 || S.trips.some(function (q) { return q.to === t.id && q.word && q.word.k === 'aid'; })) return; trip = G.sendEnvoy(o, t, { k: 'aid', kin: 1 }); if (!trip) return;
    for (k in o.stock) { l = G.item(k); m = l && l.food ? Math.floor(o.stock[k] * 0.22) : /^(stick|log|plank|brick|cord|stone|clay)$/.test(k) ? Math.floor(o.stock[k] * 0.15) : l && l.tool && o.stock[k] > 2 && !(t.stock[k] > 0) ? 1 : 0; if (m > 0) n[k] = Math.min(l && l.food ? 26 : 12, m); }
    for (k in n) { o.stock[k] -= n[k]; if (!(o.stock[k] > 0)) delete o.stock[k]; trip.cargo[k] = (trip.cargo[k] || 0) + n[k]; } l = trip.crew.map(person).filter(Boolean); trip.title = names(l, 2) + ' with a cart for ' + t.name; t.care.help = Math.round(G.inYears(0.8)); if (G.politics.warm && tie(o, t)) G.politics.warm(tie(o, t), 4);
    if (!t.care.sent || G.chance(0.3)) tell('leave', fill(one(SENDS), { h: low(o), x: low(t), names: names(l, 2) }), l); t.care.sent = 1;
  }
  var guestsAt = G.guestsAt; G.guestsAt = function (t, at, got) { if (at && at.care) doubt(at, t.word && t.word.k === 'aid' ? -14 : -3); return guestsAt ? guestsAt.apply(this, arguments) : undefined; };
  /* Somebody at home would rather be there: a friend, a cousin, somebody who has nobody to marry here. */
  function follow(o, t) {
    var S = G.S, l = folk(o), all, there = folk(t), u, road, trip, crew; if (o.over || l.length < 15 || S.trips.some(function (q) { return q.to === t.id && q.why === 'move'; })) return;
    all = units(o, l).filter(function (u) { return !u.no && u.all.length < 5 && G.age(u.p) < 44 && !(o.rule && u.two.some(function (p) { return p.id === o.rule.head; })); }).map(function (u) {
      var s = G.rnd() * 0.6; u.two.forEach(function (p) { there.forEach(function (q) { s += (p.bond[q.id] || 0) / 160 + (kin(p, q) ? 0.35 : 0); if (!p.mate && !q.mate && G.age(q) >= 17 && G.couldPair(p, q)) s += 0.5; }); s += p.trait.curious * 0.3 + (p.home ? 0 : 0.3); }); return [s / u.two.length, u];
    }).sort(function (a, b) { return b[0] - a[0]; }); u = all[0]; if (!u || u[0] < 0.5) return; crew = u[1].all; road = G.roadTo(o, t); if (!road) return; trip = V.start({ why: 'move', town: o, to: t.id, crew: crew, road: road, cargo: {} }); trip.part = { k: 'join' }; G.emit('parting', { what: 'joins', town: o, to: t, trip: trip });
  }
  var movedIn = G.movedIn; G.movedIn = function (t, at, crew) {
    var q = t.part, h = G.town(t.home), l = q && (q.k === 'join' ? COMES : q.k === 'quit' ? (q.back ? BACKHOME : INSTEAD) : null), o; if (!l) return movedIn ? movedIn.apply(this, arguments) : undefined;
    o = he(crew[0], { names: names(grownOf(crew).length ? grownOf(crew) : crew), h: q.from || low(h), x: low(at) }); tell(q.k === 'join' ? 'leave' : 'town', fill(one(l), o).replace('Four more hands', G.cap(count(crew.length * 2)) + ' more hands'), crew, q.k === 'quit');
    folk(at).forEach(function (a) { if (crew.indexOf(a) < 0) crew.forEach(function (c) { if (G.chance(0.4)) G.bond(a, c, 5); }); }); if (at.care) doubt(at, -10);
  };

  /* ================================================================ it did not work, or the last one is gone */
  var QUIT = ['Nobody in {x} wants to be the first to say it, so {p} says it: they are going to {h}. The fire is put out properly, with water.', 'They are giving up {x}. {p} closed every door, although there is nothing left behind them, and wrote the date on the last one.', '{x} was a good idea, says {p}. The soil had not heard about it. They are leaving for {h}.', '{p} let the hens go this morning, and then everybody knew. {x} will be empty by tonight. They are going to {h}.', 'It took them {y} to build {x}, and one evening to decide that it was enough. {p} carries the pot. It is the same pot.', 'The people of {x} have had enough of being brave. {p} said so, and nobody contradicted. They are leaving for {h}.'],
    LAST = ['The last people of {x} are moving to {h}. {p} did not want to go, and then did not want to stay alone, either.', '{p} has locked up {x} and is taking the key along to {h}. There is no reason for it. It is a good key.', 'There are more houses than people in {x}, by far. Those who are left are going to {h}, before the winter.'],
    BACKHOME = ['{names} are back in {x}. Their beds had been given away, and by evening they had new ones. Nobody asked, and everybody wanted to know.', '{names} have come home from {h}, thinner, and with better stories. {x} moved closer together.', '{names} came back to {x} with one bundle fewer than they had left with. Somebody put soup on the table and talked about the weather.'],
    INSTEAD = ['{names} have come to {x} from {h}, which does not exist anymore. They asked for a corner, and got a room.', '{names} from {h} live in {x} now. They still say our town when they mean the other one.', '{x} has taken in {names}. {h} is empty now, and they talk about it as one talks about a cousin.'],
    ENDS = { quit: ['{x} is empty. The swallows were in the first house before evening.', 'Nobody lives in {x} anymore. The path will be there for a few more summers.', 'The door of the last house in {x} bangs in the wind, and nobody gets up to close it.'], last: ['{x} is empty now. It lasted {y}.', 'In {x} the grass has begun on the front steps. It lasted {y}, and there were {n} people once.'], empty: ['Nobody lives in {x} anymore. Travelers found the table set.', '{x} has died out. It lasted {y}. A trader noticed it, because no dog barked.', 'There is no smoke over {x} anymore, and nobody is left who could say when it stopped. It lasted {y}.'] };
  function span(t) { var y = Math.round(G.since(t.founded)); return y < 1 ? 'less than a year' : y === 1 ? 'a year' : (y < 13 ? count(y) : y) + ' years'; }
  /* Everybody in a town goes, home or to whoever will have them. */
  function quit(t, all, last) {
    var S = G.S, o = home(t), road = o && G.roadTo(t, o), p, here = folk(t); if (!road) { S.towns.filter(function (q) { var w = q !== t && !q.over && tie(q, t); return q !== t && q !== o && !q.over && !(w && (w.closed || w.war)); }).sort(function (a, b) { return away(a, t) - away(b, t); }).slice(0, 3).some(function (q) { road = G.roadTo(t, q); if (road) o = q; return road; }); }
    if (!road || !here.length || here.some(function (p) { return p.leaving; })) { doubt(t, -15); return false; } p = here.filter(function (p) { return G.age(p) >= 17; }).sort(function (a, b) { return b.trait.careful - a.trait.careful; })[0] || here[0]; stir(last ? 0 : -0.3);
    tell('town', fill(one(last ? LAST : QUIT), he(p, { x: low(t), h: low(o), y: span(t) })), here, true); over(t, last ? 'last' : 'quit', o.id); leaveAll(t); return true;
  }
  function leaveAll(t) {
    var o = town(t.over.to), l = folk(t).filter(function (p) { return !p.leaving; }), road, trip, cargo = {}, k, it; if (!l.length) return; if (!o || o.over) { o = home(t) || G.S.towns.filter(function (q) { return q !== t && !q.over; }).sort(function (a, b) { return away(a, t) - away(b, t); })[0]; if (!o) return; t.over.to = o.id; }
    road = G.roadTo(t, o); if (!road) { l.forEach(function (p) { settleIn(p, o); }); G.folkChanged(); return; }          // no way on foot, and no ship: somebody fetches them, and that is another story
    for (k in t.stock) { it = G.item(k); if (it && it.kind !== 'raw' && t.stock[k] > 0) { cargo[k] = it.food ? Math.min(20, t.stock[k]) : Math.min(3, t.stock[k]); t.stock[k] -= cargo[k]; if (!(t.stock[k] > 0)) delete t.stock[k]; } }
    trip = V.start({ why: 'move', town: t, to: o.id, crew: l, road: road, cargo: cargo }); trip.part = { k: 'quit', from: low(t), back: o.id === t.from ? 1 : 0 };
  }
  function settleIn(p, o) { p.town = o.id; p.at = p.leaving = p.guest = null; p.home = null; p.act = null; p.in = null; delete p.bed; p.x = p.px = o.camp.x + 0.5 + G.rnd() * 2; p.y = p.py = o.camp.y + 1.5; }
  /* An old town with nobody young in it: the last ones go to where somebody they know lives. */
  function dim(t, all) { var l; if (all.length > 4) return false; l = grownOf(all); if (all.length > l.length || l.some(function (p) { return G.age(p) < 58; }) && l.length > 1 || G.S.towns.length < 2) return false; return yearly(l.length < 3 ? 0.5 : 0.25) ? quit(t, all, true) : false; }
  function over(t, how, to) { t.over = { how: how, to: to, since: G.S.tick }; var l = G.S.partings; if (l) G.S.partings = l.filter(function (q) { return q.town !== t.id; }); }
  /* Nobody is left who lives there. As soon as the guests have gone as well, it is over. */
  function closing(t) {
    var S = G.S, l = folk(t), busy; if (l.length && !l.some(function (p) { return p.leaving; })) { if (t.over.how === 'empty') { delete t.over; return; } leaveAll(t); return; }          // somebody has come after all
    if (S.people.some(function (p) { return p.town === t.id && !p.at; })) return; if (G.fightIn && G.fightIn(t)) return; busy = S.trips.some(function (q) { return (q.to === t.id && (q.st === 'stay' || q.st === 'pack' || q.fight || q.wait)) || (q.home === t.id && (q.st === 'gather' || q.why === 'war')); }); if (busy && S.tick - t.over.since < DAY * 30) return;
    G.endTown(t, t.over.how, t.over.to);
  }
  var LASTING = { mine: 1, quarry: 1, oil_well: 1, well: 1, memorial: 1, standing_stones: 1, bridge: 1 };
  function lasts(b) { var it = G.item(b.k), u, k, n = 0; if (!it || b.doomed || b.idol) return 0; if (LASTING[b.k]) return 60; u = it.uses || {}; if (!it.w) return 0; for (k in u) n = Math.max(n, /stone|brick|glass|steel|concrete/.test(k) ? 45 : /log|plank|timber/.test(k) ? 16 : 0); return n; }
  /* A town does not exist anymore. Everything that counted on it is told, its place is written down, and what may still stand there in fifty years as well. */
  G.endTown = function (t, how, to) {
    var S = G.S, i = S.towns.indexOf(t), o = town(to) || (town(t.from) !== t && town(t.from)) || S.towns[0], r, k, q, a; if (i < 1 || S.towns.length < 2) return null; if (o === t) o = S.towns[0];
    r = { id: t.id, name: t.name, cx: t.cx || 0, cy: t.cy || 0, x: t.camp.x, y: t.camp.y, hue: t.hue, from: t.founded, until: S.tick, how: how, to: how === 'empty' ? null : o.id, toName: o.name, why: t.why || null, last: folkNames(t), most: Math.max(t.peak || 0, (t.care || {}).n || 0), builds: [] };
    q = spent(t); r.left = q.l; r.spent = q.part; r.builds = S.builds.filter(function (b) { return b.town === t.id && lasts(b); }).sort(function (a, b) { return lasts(b) - lasts(a) || a.tick - b.tick; }).slice(0, 14).map(function (b) { b = Object.assign({}, b); delete b.town; return b; });
    /* those who are on the road, or who were on their way here */
    if (G.politics.war) for (k in S.ties) { q = S.ties[k]; if (q.war && (q.a === t.id || q.b === t.id)) G.politics.war.peace(q, 'quiet', null); }
    S.trips.slice().forEach(function (w) {
      if (w.to === t.id) { if (/^(out|stay|pack)$/.test(w.st)) turnBack(w); else { w.crew.map(person).filter(Boolean).forEach(function (p) { p.leaving = null; }); S.trips.splice(S.trips.indexOf(w), 1); } }
      if (w.home === t.id && S.trips.indexOf(w) >= 0) { w.home = o.id; if (w.gate) delete w.gate; } if (w.word && w.word.to === t.id) delete w.word.to; if (w.word && w.word.side === t.id) delete w.word.side;
    });
    S.people.forEach(function (p) { if (p.town === t.id && !p.at) settleIn(p, o); else if (p.town === t.id) p.town = o.id; if (p.hails === t.id) p.hails = o.id; if (p.goal && p.goal.to === t.id) p.goal = null; if (p.hint && p.hint.to === t.id) p.hint = null; if (p.job && p.job.out === t.id) p.job = null; q = p.bed && G.byId(S.builds, p.bed); if (q && q.town === t.id) delete p.bed; });
    if ((q = G.realmOf && G.realmOf(t)) && G._realms) G._realms.out(q, t);
    /* what stood there, and what belonged to it */
    S.builds = S.builds.filter(function (b) { return b.town !== t.id; }); if (Array.isArray(S.beasts)) S.beasts = S.beasts.filter(function (b) { return b.land !== t.id || b.with; });
    for (k in S.ties) { q = S.ties[k]; if (q.a === t.id || q.b === t.id) delete S.ties[k]; else if (q.dig && q.dig.by === t.id) q.dig = null; }
    S.towns.forEach(function (q) { if (q.under && q.under.to === t.id) q.under = null; if (q.from === t.id) q.fromName = r.name; });
    if (S.league) { S.league.towns = S.league.towns.filter(function (id) { return id !== t.id; }); if (S.league.towns.length < 2) S.league = null; } (S.blocs || NONE).forEach(function (b) { if (b.ended !== undefined) return; a = b.towns.indexOf(t.id); if (a >= 0) { b.towns.splice(a, 1); (b.was = b.was || []).push(t.id); if (b.towns.length < 2) b.ended = S.tick; } if (b.against === t.id) b.ended = S.tick; });
    ['feuds', 'frays', 'causes', 'meets', 'cases', 'rites', 'woe', 'galleries'].forEach(function (k) { if (Array.isArray(S[k])) S[k] = S[k].filter(function (q) { return !(q.town === t.id || q.to === t.id || q.home === t.id); }); }); (S.passes || NONE).forEach(function (q) { if (q.town === t.id) q.town = o.id; if (q.to === t.id) q.to = null; });
    (S.deals || NONE).forEach(function (d) { if (d.town === t.id && (d.state === 'asked' || d.state === 'agreed')) d.state = 'off'; }); if (Array.isArray(S.works)) S.works = S.works.filter(function (w) { return w.town !== t.id; }).map(function (w) { if (w.to && w.to.town === t.id) delete w.to; if (w.need && w.need.to === t.id) delete w.need; return w; });
    if (Array.isArray(S.idols)) S.idols = S.idols.filter(function (g) { return g.town !== t.id; }); if (S.rite && S.rite.town === t.id) S.rite = null; if (Array.isArray(S.partings)) S.partings = S.partings.filter(function (q) { return q.town !== t.id && q.to !== t.id; });
    (S.mines || NONE).forEach(function (m) { if (m.town === t.id) { m.town = 0; m.inside = []; } });
    q = G.focus === t.id; S.towns.splice(i, 1); (S.ruins = S.ruins || []).push(r); while (S.ruins.length > 40) S.ruins.shift(); if (q) G.focus = o.id; G.enterTown(o); G.folkChanged(); G.buildsChanged(); G.homesChanged = true; if (q && G.P) G.P.home(S.towns[0].map, S.seed, true);
    if (how !== 'quit' || G.chance(0.6)) tell('town', fill(one(ENDS[how] || ENDS.empty), { x: low(t), y: span(t), n: Math.max(4, r.most) }), [], how !== 'quit'); G.emit('townover', { id: t.id, name: t.name, how: how, years: G.since(t.founded), ruin: r, to: how === 'empty' ? null : o }); if (q) G.emit('focus', { town: o });
    G.enterTown(town(G.focus) || S.towns[0]); return r;
  };
  function folkNames(t) { return G.S.trips.filter(function (w) { return w.home === t.id && w.part && w.part.k === 'quit'; }).reduce(function (l, w) { return l.concat(w.crew); }, []).map(person).filter(Boolean).slice(0, 6).map(function (p) { return p.name; }); }
  /* Somebody was on the way to a town that is not there anymore: they walk back the way they came. */
  function turnBack(w) {
    var l = w.legs[w.leg], legs = [], p, i, n; if (w.st === 'stay' || w.st === 'pack') { w.crew.map(person).filter(Boolean).forEach(function (q) { q.at = w.id; q.guest = null; q.leaving = null; q.in = null; q.act = null; }); w.leg = w.legs.length - 1; l = w.legs[w.leg]; w.i = l.pts.length / 2 - 1; }
    if (l) { p = [w.x, w.y]; for (i = Math.min(w.i, l.pts.length / 2 - 1); i >= 0; i--) p.push(l.pts[i * 2], l.pts[i * 2 + 1]); for (i = 2, n = 0; i < p.length; i += 2) n += P.dist(p[i - 2], p[i - 1], p[i], p[i + 1]); legs.push({ sea: l.sea, pts: p, len: n }); for (i = w.leg - 1; i >= 0; i--) { l = w.legs[i]; for (p = [], n = l.pts.length - 2; n >= 0; n -= 2) p.push(l.pts[n], l.pts[n + 1]); legs.push({ sea: l.sea, pts: p, len: l.len }); } w.legs = legs; }
    w.st = 'back'; w.leg = 0; w.i = 0; w.to = null; w.sea = !!(w.legs[0] && w.legs[0].sea); if (w.why === 'move' || w.why === 'war') w.why = 'trade'; w.wait = 0;
  }
  /* What does not grow back is written down: how much is left of every rock they took from, and which trees they felled. */
  function spent(t) {
    var l = P.piece(t.cx || 0, t.cy || 0), was = {}, out = [], a = 0, b = 0; l.nodes.forEach(function (n) { was[n.x + ',' + n.y] = n; });
    t.nodes.forEach(function (n) { var o = was[n.x + ',' + n.y], d = G.NODE[n.k], k, m = 0, h = 0; if (!o || o.k !== n.k || !d) return; if (n.cut) { out.push([n.x, n.y, -1]); return; } for (k in d.gives) if (!d.gives[k].grow) { m += o.have[k] || 0; h += n.have[k] || 0; } if (!m) return; a += m; b += Math.min(m, h); if (h < m) out.push([n.x, n.y, Math.round(h / m * 100) / 100]); });
    return { l: out.slice(0, 500), part: a ? Math.round((1 - b / a) * 100) / 100 : 0 };
  }
  G.ruinOf = function (cx, cy) { var l = G.S.ruins || NONE, i; for (i = l.length - 1; i >= 0; i--) if (l[i].cx === cx && l[i].cy === cy) return l[i]; return null; };
  /* js/48-voyage.js: somebody settles where others lived before. The rocks are as they were left, trees have come up between the stumps, and some walls still stand. */
  G.oldGround = function (t, r) {
    var S = G.S, y = G.since(r.until), at = {}, n = 0; r.left.forEach(function (q) { at[q[0] + ',' + q[1]] = q[2]; });
    t.nodes = t.nodes.filter(function (o) { var v = at[o.x + ',' + o.y], k, d = G.NODE[o.k]; if (v === undefined) return true; if (v < 0) { if (G.rnd() > Math.min(0.9, y / 45)) o.cut = Math.max(1, r.until); return true; } for (k in o.have) if (d.gives[k] && !d.gives[k].grow) o.have[k] = Math.floor(o.have[k] * v); return v > 0; });
    r.builds.forEach(function (b) { var life = lasts(b) * (0.55 + 0.8 * G.hash(b.id, 3, 9)); if (y > life || !G.item(b.k)) return; b = Object.assign({}, b, { town: t.id }); if (G.item(b.k).beds || G.item(b.k).w > 1) b.hurt = Math.min(6, 1 + Math.round(y / 8)); if (G.byId(S.builds, b.id)) b.id = G.id(); S.builds.push(b); n++; });
    (S.mines || NONE).forEach(function (m) { if (m.town === 0 && m.cx === t.cx && m.cy === t.cy) m.town = S.builds.some(function (b) { return b.id === m.build; }) ? t.id : 0; }); t.again = { name: r.name, until: r.until, walls: n }; S.ruins.splice(S.ruins.indexOf(r), 1); return n;
  };

  /* ================================================================ what else moves people */
  G.on('death', function (e) { var p = e && (e.p || e.rec), t = p && town(p.town); if (t && t.care) doubt(t, G.age(p) < 40 ? 18 : 8); });
  G.on('birth', function (e) { var t = e && e.p && town(e.p.town); if (t && t.care) doubt(t, -10); });
  G.on('woe', function (e) { var w = e && e.woe, t = w && e.what === 'strikes' && town(w.town); if (t && t.care) doubt(t, 8 + 5 * (w.force || 1)); });
  /* A war is lost, and some do not wait for what comes next. */
  G.on('war', function (e) {
    var q = e && e.tie, t, l, r; if (!q || e.what === 'fought') { t = e && e.trip && e.won === 'a' && town(e.trip.to); if (t && t.care) doubt(t, 16); return; } if (e.what !== 'peace' || !e.won) return; t = town(e.won.id === q.a ? q.b : q.a); if (!t || !G.chance(0.6) || full() || folk(t).length < 14) return;
    l = folk(t); r = l.length - keep(l.length); l = units(t, l).filter(function (u) { return !u.no && !(t.rule && u.two.some(function (p) { return p.id === t.rule.head; })); }).map(function (u) { return [u.two.reduce(function (s, p) { return s + p.trait.careful - p.trait.hardy + (p.grief > G.S.tick ? 1 : 0) + G.idealsOf(p).peace / 90; }, 0) / u.two.length + G.rnd() * 0.6 + (u.all.length > u.two.length ? 0.3 : 0), u]; }).sort(function (a, b) { return b[0] - a[0]; });
    var out = []; l.forEach(function (u) { if (out.length < 8 && out.length + u[1].all.length <= r && (out.length < 4 || u[0] > 0.3)) out = out.concat(u[1].all); }); if (viable(out)) G.leaveAs(t, out, { k: 'war', id: 0, name: e.name || 'the war' });
  });

  /* ================================================================ for the panels */
  G.whyTown = function (t) { return t && t.why && t.why.text || null; };
  G.careOf = function (t) { var c = t && t.care, y; if (!c || !c.d && c.d !== 0) return null; y = G.since(t.founded); return { years: y, doubt: c.d, text: c.d > 78 ? 'They are close to giving up.' : c.d > 56 ? 'It is hard, and some of them talk of going home.' : c.d > 30 ? 'The first years are the hardest, and these are the first years.' : y < 2 ? 'Everything here is new, and most of it leaks.' : 'It is going better than anybody had expected.' }; };
  G.partWord = function (p) {
    var l = G.S.partings || NONE, i, q, o; for (i = 0; i < l.length; i++) { q = l[i]; if (q.by !== p.id && q.with.indexOf(p.id) < 0) continue; o = town(q.town); if (!o) continue; return q.by === p.id ? { k: q.k, lead: true, n: q.with.length, text: tidy(fill(saying(q.k, 'card'), words(o, q, p))), town: o } : { k: q.k, lead: false, n: q.with.length, text: 'Means to go along with ' + q.name + ' when they leave ' + low(o) + '.', town: o }; }
    return null;
  };
  G.partsIn = function (t) { return (G.S.partings || NONE).filter(function (q) { return q.town === t.id; }); };
  G.leaveNow = function (t, k) { var v = look(t), o; if (!FELT[k]) return null; FELT[k](v); o = v.out[k]; return o ? begin(t, k, o, folk(t).length) : null; };          // for tests
  G._settling = { begin: begin, talk: talk, go: go, crewFor: crewFor, look: look, felt: FELT, say: SAY, words: words, care: care, quit: quit, closing: closing, doubt: doubt, send: send, follow: follow, home: home, wild: wild, units: units, reach: reach, over: over, whereTo: whereTo, lists: [FETCH, TALKS, NOPLACE, LETBE, LEFT, LEFTSEA, FLED, HERE, HERESEA, HERECO, AGAIN, WAVER, SENDS, COMES, HOLDS, QUIT, LAST, BACKHOME, INSTEAD, ENDS.quit, ENDS.last, ENDS.empty, NAMED.see, NAMED.home, NAMED.long, NAMED.who], see: SEE, long: LONG };
  G.on('loaded', function () { var S = G.S; if (!S) return; if (!Array.isArray(S.partings)) S.partings = []; if (!Array.isArray(S.ruins)) S.ruins = []; });
})();
